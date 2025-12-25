import { Queue, QueueOptions } from 'bullmq';
import Redis from 'ioredis';

// Redis connection configuration
const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Queue options
const queueOptions: QueueOptions = {
  connection: redisConnection,
};

// Prompt execution queue
export const promptQueue = new Queue('prompt-execution', queueOptions);

// Job types
export interface PromptJobData {
  promptRunId: string;
  promptId: string;
  promptText: string;
  aiModel: string;
  orgId: string;
  projectId: string;
  brandKeywords: string[];
}
