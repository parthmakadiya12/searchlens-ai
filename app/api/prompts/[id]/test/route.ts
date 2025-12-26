import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { AiProvider } from '@prisma/client';
import { executeAIPrompt, decryptApiKey } from '@/lib/ai-providers';

// Map model IDs to their providers
function getProviderFromModelId(modelId: string): AiProvider | null {
  const modelProviderMap: Record<string, AiProvider> = {
    // OpenAI models
    'gpt-4o': 'OPENAI',
    'gpt-4o-mini': 'OPENAI',
    'gpt-4-turbo': 'OPENAI',
    'gpt-4': 'OPENAI',
    'gpt-3.5-turbo': 'OPENAI',
    // Anthropic models
    'claude-opus-4-5': 'ANTHROPIC',
    'claude-sonnet-4-5': 'ANTHROPIC',
    'claude-sonnet-4': 'ANTHROPIC',
    'claude-haiku-4': 'ANTHROPIC',
    'claude-3-5-sonnet': 'ANTHROPIC',
    // Gemini models
    'gemini-2.0-flash-exp': 'GEMINI',
    'gemini-1.5-pro': 'GEMINI',
    'gemini-1.5-flash': 'GEMINI',
    'gemini-1.0-pro': 'GEMINI',
    // Perplexity models
    'sonar-pro': 'PERPLEXITY',
    'sonar': 'PERPLEXITY',
    'sonar-reasoning': 'PERPLEXITY',
  };

  return modelProviderMap[modelId] || null;
}

const testPromptSchema = z.object({
  aiModel: z.string().min(1, 'AI model is required'),
});

// POST /api/prompts/[id]/test - Test a prompt with a specific AI model
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the prompt belongs to the user's organization
    const prompt = await prisma.prompt.findFirst({
      where: {
        id,
        project: {
          orgId: session.user.orgId,
        },
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            brandKeywords: true,
            competitors: {
              where: {
                isActive: true,
              },
              select: {
                id: true,
                name: true,
                keywords: true,
              },
            },
          },
        },
      },
    });

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt not found or access denied' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const validation = testPromptSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { aiModel: modelId } = validation.data;

    // Get the provider for this model ID
    const provider = getProviderFromModelId(modelId);

    if (!provider) {
      return NextResponse.json(
        {
          error: `Unknown model: ${modelId}. Please select a valid model.`,
        },
        { status: 400 }
      );
    }

    // Get the API key for the specified AI provider
    const apiKey = await prisma.apiKey.findUnique({
      where: {
        orgId_provider: {
          orgId: session.user.orgId,
          provider: provider,
        },
        isActive: true,
      },
    });

    if (!apiKey) {
      return NextResponse.json(
        {
          error: `No active API key found for ${provider}. Please add one in the Connectors page.`,
          missingProvider: provider,
        },
        { status: 400 }
      );
    }

    // Decrypt the API key
    const decryptedKey = decryptApiKey(apiKey.encryptedKey);

    // Build the enhanced prompt with region context if specified
    let enhancedPrompt = prompt.text;
    if (prompt.region) {
      enhancedPrompt = `[Context: User is in ${prompt.region}]\n\n${prompt.text}`;
    }

    // Execute the prompt
    const startTime = Date.now();
    let aiResponse;
    let error = null;

    try {
      aiResponse = await executeAIPrompt(provider, decryptedKey, enhancedPrompt, prompt.enableWebSearch);
      console.log(`AI Response from ${modelId} (${provider}):`, {
        textLength: aiResponse?.text?.length,
        citationsCount: aiResponse?.citations?.length || 0,
        citations: aiResponse?.citations,
      });
    } catch (err: any) {
      error = err.message || 'Failed to execute prompt';
      console.error(`Error executing ${modelId} (${provider}) prompt:`, err);
    }

    const executionTime = Date.now() - startTime;

    if (error) {
      // Save failed run to database
      await prisma.promptRun.create({
        data: {
          promptId: id,
          aiModel: modelId,
          status: 'FAILED',
          startedAt: new Date(startTime),
          completedAt: new Date(),
          errorMessage: error,
        },
      });

      return NextResponse.json(
        {
          error,
          executionTime,
        },
        { status: 500 }
      );
    }

    // Analyze the response for brand mentions
    const brandKeywords = prompt.project.brandKeywords;
    const responseText = aiResponse?.text || '';
    const responseLower = responseText.toLowerCase();

    const brandMentioned = brandKeywords.some(keyword =>
      responseLower.includes(keyword.toLowerCase())
    );

    // Calculate brand position (0-1 scale, 0 = top)
    let brandPosition: number | null = null;
    if (brandMentioned && responseText.length > 0) {
      const firstMentionIndex = brandKeywords.reduce((minIndex, keyword) => {
        const index = responseLower.indexOf(keyword.toLowerCase());
        if (index === -1) return minIndex;
        return minIndex === -1 ? index : Math.min(minIndex, index);
      }, -1);

      if (firstMentionIndex !== -1) {
        brandPosition = firstMentionIndex / responseText.length;
      }
    }

    // Generate summary for trend analysis
    const citationCount = aiResponse?.citations?.length || 0;
    const positionPercent = brandPosition !== null ? Math.round((1 - brandPosition) * 100) : 0;
    const summary = brandMentioned
      ? `Brand mentioned at ${positionPercent}% position. Response: ${responseText.length} chars with ${citationCount} source${citationCount !== 1 ? 's' : ''}.`
      : `Brand not mentioned. Response: ${responseText.length} chars with ${citationCount} source${citationCount !== 1 ? 's' : ''}.`;

    // Save test results to database
    const promptRun = await prisma.promptRun.create({
      data: {
        promptId: id,
        aiModel: modelId,
        status: 'COMPLETED',
        startedAt: new Date(startTime),
        completedAt: new Date(),
      },
    });

    const promptResult = await prisma.promptResult.create({
      data: {
        runId: promptRun.id,
        responseText,
        summary,
        brandMentioned,
        brandPosition,
        responseLength: responseText.length,
        modelVersion: aiResponse?.modelVersion,
      },
    });

    // Save citations if any
    if (aiResponse?.citations && aiResponse.citations.length > 0) {
      console.log(`Saving ${aiResponse.citations.length} citations for result ${promptResult.id}`);
      try {
        const citationsData = aiResponse.citations.map((citation, index) => {
          try {
            return {
              resultId: promptResult.id,
              url: citation.url,
              domain: new URL(citation.url).hostname,
              title: citation.title || null,
              snippet: citation.snippet || null,
              position: index,
            };
          } catch (urlError) {
            console.error('Error parsing citation URL:', citation.url, urlError);
            return null;
          }
        }).filter(Boolean);

        if (citationsData.length > 0) {
          await prisma.citation.createMany({
            data: citationsData as any,
          });
          console.log(`Successfully saved ${citationsData.length} citations`);
        }
      } catch (citationError) {
        console.error('Error saving citations:', citationError);
        // Don't fail the entire request if citations fail
      }
    } else {
      console.log('No citations to save');
    }

    // Track competitor mentions
    const competitors = prompt.project.competitors || [];
    console.log(`[Tracking] Found ${competitors.length} competitors for project ${prompt.project.name}`);

    if (competitors.length > 0) {
      const competitorMentions = competitors.map((competitor) => {
        const competitorMentioned = competitor.keywords.some(keyword =>
          responseLower.includes(keyword.toLowerCase())
        );

        let competitorPosition: number | null = null;
        if (competitorMentioned && responseText.length > 0) {
          const firstMentionIndex = competitor.keywords.reduce((minIndex, keyword) => {
            const index = responseLower.indexOf(keyword.toLowerCase());
            if (index === -1) return minIndex;
            return minIndex === -1 ? index : Math.min(minIndex, index);
          }, -1);

          if (firstMentionIndex !== -1) {
            competitorPosition = firstMentionIndex / responseText.length;
          }
        }

        console.log(`[Tracking] Competitor "${competitor.name}": mentioned=${competitorMentioned}, position=${competitorPosition}`);

        return {
          resultId: promptResult.id,
          competitorId: competitor.id,
          mentioned: competitorMentioned,
          position: competitorPosition,
        };
      });

      await prisma.competitorMention.createMany({
        data: competitorMentions,
      });
      console.log(`[Tracking] Saved ${competitorMentions.length} competitor mentions`);
    }

    // Return test results
    return NextResponse.json({
      success: true,
      result: {
        aiModel: modelId,
        responseText,
        modelVersion: aiResponse?.modelVersion,
        citations: aiResponse?.citations || [],
        brandMentioned,
        brandPosition,
        responseLength: responseText.length,
        executionTime,
        promptText: prompt.text,
        projectName: prompt.project.name,
        brandKeywords,
      },
    });
  } catch (error) {
    console.error('Error testing prompt:', error);
    return NextResponse.json(
      { error: 'Failed to test prompt' },
      { status: 500 }
    );
  }
}
