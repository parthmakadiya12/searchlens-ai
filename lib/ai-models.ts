// AI Model definitions for each provider

export interface ModelInfo {
  id: string;
  name: string;
  description: string;
  contextWindow?: string;
  cost?: string;
}

export interface ProviderInfo {
  name: string;
  description: string;
  placeholder: string;
  docLink: string;
  models: ModelInfo[];
}

export const AI_MODELS: Record<string, ProviderInfo> = {
  OPENAI: {
    name: 'OpenAI',
    description: 'GPT models for various use cases',
    placeholder: 'sk-...',
    docLink: 'https://platform.openai.com/api-keys',
    models: [
      {
        id: 'gpt-4o',
        name: 'GPT-4o',
        description: 'Most advanced multimodal model, great for complex tasks',
        contextWindow: '128K',
        cost: 'High',
      },
      {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini',
        description: 'Faster and cheaper version of GPT-4o',
        contextWindow: '128K',
        cost: 'Low',
      },
      {
        id: 'gpt-4-turbo',
        name: 'GPT-4 Turbo',
        description: 'Previous generation flagship model',
        contextWindow: '128K',
        cost: 'High',
      },
      {
        id: 'gpt-4',
        name: 'GPT-4',
        description: 'Original GPT-4 model',
        contextWindow: '8K',
        cost: 'High',
      },
      {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        description: 'Fast and efficient for simple tasks',
        contextWindow: '16K',
        cost: 'Very Low',
      },
    ],
  },
  ANTHROPIC: {
    name: 'Anthropic',
    description: 'Claude models with advanced reasoning',
    placeholder: 'sk-ant-...',
    docLink: 'https://console.anthropic.com/settings/keys',
    models: [
      {
        id: 'claude-opus-4-5',
        name: 'Claude Opus 4.5',
        description: 'Most powerful Claude model for complex analysis',
        contextWindow: '200K',
        cost: 'High',
      },
      {
        id: 'claude-sonnet-4-5',
        name: 'Claude Sonnet 4.5',
        description: 'Balanced performance and speed',
        contextWindow: '200K',
        cost: 'Medium',
      },
      {
        id: 'claude-sonnet-4',
        name: 'Claude Sonnet 4',
        description: 'Previous generation Sonnet',
        contextWindow: '200K',
        cost: 'Medium',
      },
      {
        id: 'claude-haiku-4',
        name: 'Claude Haiku 4',
        description: 'Fastest Claude model for quick responses',
        contextWindow: '200K',
        cost: 'Low',
      },
      {
        id: 'claude-3-5-sonnet',
        name: 'Claude 3.5 Sonnet',
        description: 'Claude 3.5 generation',
        contextWindow: '200K',
        cost: 'Medium',
      },
    ],
  },
  GEMINI: {
    name: 'Google Gemini',
    description: 'Google\'s multimodal AI models',
    placeholder: 'AI...',
    docLink: 'https://aistudio.google.com/app/apikey',
    models: [
      {
        id: 'gemini-2.0-flash-exp',
        name: 'Gemini 2.0 Flash',
        description: 'Latest experimental flash model',
        contextWindow: '1M',
        cost: 'Low',
      },
      {
        id: 'gemini-1.5-pro',
        name: 'Gemini 1.5 Pro',
        description: 'Advanced reasoning with large context',
        contextWindow: '2M',
        cost: 'Medium',
      },
      {
        id: 'gemini-1.5-flash',
        name: 'Gemini 1.5 Flash',
        description: 'Fast and efficient for most tasks',
        contextWindow: '1M',
        cost: 'Low',
      },
      {
        id: 'gemini-1.0-pro',
        name: 'Gemini 1.0 Pro',
        description: 'Earlier generation model',
        contextWindow: '32K',
        cost: 'Low',
      },
    ],
  },
  PERPLEXITY: {
    name: 'Perplexity',
    description: 'AI models with native web search and citations',
    placeholder: 'pplx-...',
    docLink: 'https://www.perplexity.ai/settings/api',
    models: [
      {
        id: 'sonar-pro',
        name: 'Sonar Pro',
        description: 'Advanced web search with comprehensive citations',
        contextWindow: '200K',
        cost: 'High',
      },
      {
        id: 'sonar',
        name: 'Sonar',
        description: 'Standard web search with real-time information',
        contextWindow: '127K',
        cost: 'Medium',
      },
      {
        id: 'sonar-reasoning',
        name: 'Sonar Reasoning',
        description: 'Enhanced reasoning capabilities with web search',
        contextWindow: '127K',
        cost: 'High',
      },
    ],
  },
};

export type Provider = 'OPENAI' | 'ANTHROPIC' | 'GEMINI' | 'PERPLEXITY';

// Get all model IDs for a provider
export function getProviderModels(provider: Provider): string[] {
  return AI_MODELS[provider]?.models.map((m) => m.id) || [];
}

// Get model info by ID
export function getModelInfo(provider: Provider, modelId: string): ModelInfo | undefined {
  return AI_MODELS[provider]?.models.find((m) => m.id === modelId);
}

// Get default models for a provider (select the most commonly used ones)
export function getDefaultModels(provider: Provider): string[] {
  const defaults: Record<Provider, string[]> = {
    OPENAI: ['gpt-4o', 'gpt-4o-mini'],
    ANTHROPIC: ['claude-sonnet-4-5', 'claude-haiku-4'],
    GEMINI: ['gemini-1.5-pro', 'gemini-1.5-flash'],
    PERPLEXITY: ['sonar', 'sonar-pro'],
  };
  return defaults[provider] || [];
}
