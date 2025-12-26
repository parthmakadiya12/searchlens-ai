import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import crypto from 'crypto';
import { performWebSearch, formatSearchResults, extractCitations } from './search';

// Encryption/Decryption utilities
const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY || '', 'base64');

export function decryptApiKey(encryptedKey: string): string {
  const parts = encryptedKey.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = Buffer.from(parts[1], 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

export function encryptApiKey(apiKey: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(apiKey);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

// AI Provider response interface
export interface AIResponse {
  text: string;
  modelVersion?: string;
  citations?: Array<{
    url: string;
    title?: string;
    snippet?: string;
  }>;
}

// OpenAI integration
export async function executeOpenAIPrompt(
  apiKey: string,
  prompt: string,
  enableWebSearch: boolean = false
): Promise<AIResponse> {
  const client = new OpenAI({ apiKey });

  let citations: Array<{ url: string; title?: string; snippet?: string }> = [];
  let enhancedPrompt = prompt;

  // Perform web search if enabled
  if (enableWebSearch) {
    try {
      console.log('Performing web search for OpenAI...');
      const searchResults = await performWebSearch(prompt);
      const searchContext = formatSearchResults(searchResults);
      citations = extractCitations(searchResults);

      enhancedPrompt = `${searchContext}\n\nUser Question: ${prompt}`;
      console.log(`Web search completed. Found ${citations.length} sources.`);
    } catch (error) {
      console.error('Web search failed for OpenAI, proceeding without search:', error);
      // Continue without search if it fails
    }
  }

  const systemMessage = 'You are a helpful assistant. When web search results are provided, use them to give accurate, current information and cite sources using [1], [2], etc.';

  const response = await client.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: enhancedPrompt }
    ],
    temperature: 0.7,
  });

  return {
    text: response.choices[0]?.message?.content || '',
    modelVersion: response.model,
    citations,
  };
}

// Anthropic (Claude) integration
export async function executeAnthropicPrompt(
  apiKey: string,
  prompt: string,
  enableWebSearch: boolean = false
): Promise<AIResponse> {
  const client = new Anthropic({ apiKey });

  let citations: Array<{ url: string; title?: string; snippet?: string }> = [];
  let enhancedPrompt = prompt;

  // Perform web search if enabled
  if (enableWebSearch) {
    try {
      console.log('Performing web search for Anthropic...');
      const searchResults = await performWebSearch(prompt);
      const searchContext = formatSearchResults(searchResults);
      citations = extractCitations(searchResults);

      enhancedPrompt = `${searchContext}\n\nUser Question: ${prompt}`;
      console.log(`Web search completed. Found ${citations.length} sources.`);
    } catch (error) {
      console.error('Web search failed for Anthropic, proceeding without search:', error);
      // Continue without search if it fails
    }
  }

  const systemPrompt = 'You are Claude, an AI assistant. When web search results are provided, use them to give accurate, current information and cite sources using [1], [2], etc.';

  const messages: any[] = [{ role: 'user', content: enhancedPrompt }];

  const requestParams: any = {
    model: 'claude-sonnet-4-20250514',
    max_tokens: 8192,
    messages,
    system: systemPrompt,
  };

  const response = await client.messages.create(requestParams);

  const textContent = response.content.find(c => c.type === 'text');

  return {
    text: textContent && textContent.type === 'text' ? textContent.text : '',
    modelVersion: response.model,
    citations,
  };
}

// Perplexity integration (using OpenAI-compatible API)
export async function executePerplexityPrompt(
  apiKey: string,
  prompt: string,
  enableWebSearch: boolean = false
): Promise<AIResponse> {
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.perplexity.ai',
  });

  // Perplexity has built-in web search capabilities
  // Use sonar-pro for advanced search, or sonar for lightweight queries
  const model = enableWebSearch || true // Perplexity is designed for web search
    ? 'sonar-pro'
    : 'sonar';

  const response = await client.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
  });

  // Extract citations if available
  // Perplexity returns citations as an array of URLs
  const rawResponse = response as any;
  console.log('Perplexity raw response:', JSON.stringify(rawResponse, null, 2));

  let citations: Array<{ url: string; title?: string; snippet?: string }> = [];

  if (rawResponse.citations && Array.isArray(rawResponse.citations)) {
    citations = rawResponse.citations.map((url: string) => ({
      url,
      title: undefined,
      snippet: undefined,
    }));
  }

  // Also check for citations in the message metadata
  if (response.choices[0]?.message && (response.choices[0].message as any).citations) {
    const msgCitations = (response.choices[0].message as any).citations;
    if (Array.isArray(msgCitations)) {
      citations = msgCitations.map((url: string) => ({
        url,
        title: undefined,
        snippet: undefined,
      }));
    }
  }

  console.log('Extracted citations:', citations);

  return {
    text: response.choices[0]?.message?.content || '',
    modelVersion: response.model,
    citations,
  };
}

// Gemini integration
export async function executeGeminiPrompt(
  apiKey: string,
  prompt: string,
  enableWebSearch: boolean = false
): Promise<AIResponse> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  let citations: Array<{ url: string; title?: string; snippet?: string }> = [];
  let enhancedPrompt = prompt;

  // Perform web search if enabled
  if (enableWebSearch) {
    try {
      console.log('Performing web search for Gemini...');
      const searchResults = await performWebSearch(prompt);
      const searchContext = formatSearchResults(searchResults);
      citations = extractCitations(searchResults);

      enhancedPrompt = `${searchContext}\n\nUser Question: ${prompt}\n\nPlease use the web search results above to provide accurate, current information and cite sources using [1], [2], etc.`;
      console.log(`Web search completed. Found ${citations.length} sources.`);
    } catch (error) {
      console.error('Web search failed for Gemini, proceeding without search:', error);
      // Continue without search if it fails
    }
  }

  const result = await model.generateContent(enhancedPrompt);
  const response = result.response;
  const text = response.text();

  return {
    text,
    modelVersion: 'gemini-1.5-pro',
    citations,
  };
}

// Main execution function
export async function executeAIPrompt(
  provider: string,
  apiKey: string,
  prompt: string,
  enableWebSearch: boolean = false
): Promise<AIResponse> {
  switch (provider) {
    case 'OPENAI':
      return executeOpenAIPrompt(apiKey, prompt, enableWebSearch);
    case 'ANTHROPIC':
      return executeAnthropicPrompt(apiKey, prompt, enableWebSearch);
    case 'PERPLEXITY':
      return executePerplexityPrompt(apiKey, prompt, enableWebSearch);
    case 'GEMINI':
      return executeGeminiPrompt(apiKey, prompt, enableWebSearch);
    default:
      throw new Error(`Unsupported AI provider: ${provider}`);
  }
}
