import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { PrismaClient } from '@prisma/client';
import { PromptJobData } from '../lib/queue';
import { executeAIPrompt, decryptApiKey } from '../lib/ai-providers';
import {
  analyzeBrandMention,
  analyzeCompetitorMentions,
  parseCitations,
} from '../lib/analytics';

const prisma = new PrismaClient();

// Redis connection
const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Process prompt execution jobs
async function processPromptJob(job: Job<PromptJobData>) {
  const { promptRunId, promptText, aiModel, userId, projectId, brandKeywords } =
    job.data;

  console.log(
    `[Worker] Processing job ${job.id} - Prompt Run ${promptRunId} with ${aiModel}`
  );

  try {
    // Update run status to RUNNING
    await prisma.promptRun.update({
      where: { id: promptRunId },
      data: {
        status: 'RUNNING',
        startedAt: new Date(),
      },
    });

    // Get organization's API key for this provider
    const apiKeyRecord = await prisma.apiKey.findFirst({
      where: {
        orgId,
        provider: aiModel as any,
        isActive: true,
      },
    });

    if (!apiKeyRecord) {
      throw new Error(`No active API key found for provider ${aiModel}`);
    }

    // Decrypt API key
    const apiKey = decryptApiKey(apiKeyRecord.encryptedKey);

    // Execute the prompt with the AI provider
    const response = await executeAIPrompt(aiModel, apiKey, promptText);

    // Analyze the response
    const brandAnalysis = analyzeBrandMention(response.text, brandKeywords);

    // Get competitors for this project
    const competitors = await prisma.competitor.findMany({
      where: {
        projectId,
        isActive: true,
      },
      select: {
        id: true,
        keywords: true,
      },
    });

    const competitorAnalyses = analyzeCompetitorMentions(response.text, competitors);

    // Parse citations
    const citations = parseCitations(response.text, response.citations);

    // Create prompt result
    const promptResult = await prisma.promptResult.create({
      data: {
        runId: promptRunId,
        responseText: response.text,
        brandMentioned: brandAnalysis.brandMentioned,
        brandPosition: brandAnalysis.brandPosition,
        sentiment: brandAnalysis.sentiment,
        responseLength: response.text.length,
        modelVersion: response.modelVersion,
      },
    });

    // Create citations
    if (citations.length > 0) {
      await prisma.citation.createMany({
        data: citations.map(citation => ({
          resultId: promptResult.id,
          url: citation.url,
          domain: citation.domain,
          title: citation.title,
          position: citation.position,
          snippet: citation.snippet,
        })),
      });
    }

    // Create competitor mentions
    if (competitorAnalyses.length > 0) {
      await prisma.competitorMention.createMany({
        data: competitorAnalyses.map(analysis => ({
          resultId: promptResult.id,
          competitorId: analysis.competitorId,
          mentioned: analysis.mentioned,
          position: analysis.position,
          sentiment: analysis.sentiment,
        })),
      });
    }

    // Update run status to COMPLETED
    await prisma.promptRun.update({
      where: { id: promptRunId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    console.log(`[Worker] Job ${job.id} completed successfully`);
  } catch (error) {
    console.error(`[Worker] Job ${job.id} failed:`, error);

    // Update run status to FAILED
    await prisma.promptRun.update({
      where: { id: promptRunId },
      data: {
        status: 'FAILED',
        completedAt: new Date(),
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      },
    });

    throw error; // Re-throw to let BullMQ handle retry logic
  }
}

// Create the worker
const worker = new Worker('prompt-execution', processPromptJob, {
  connection: redisConnection,
  concurrency: 5, // Process up to 5 jobs concurrently
  limiter: {
    max: 10, // Max 10 jobs
    duration: 60000, // per 60 seconds (to respect API rate limits)
  },
});

// Worker event handlers
worker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} has completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} has failed with error:`, err);
});

worker.on('error', (err) => {
  console.error('[Worker] Worker error:', err);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[Worker] SIGTERM received, closing worker...');
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Worker] SIGINT received, closing worker...');
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});

console.log('[Worker] Prompt execution worker started, waiting for jobs...');
