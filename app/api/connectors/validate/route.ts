import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  executeOpenAIPrompt,
  executeAnthropicPrompt,
  executeGeminiPrompt,
  executePerplexityPrompt,
} from '@/lib/ai-providers';
import { z } from 'zod';

const validateConnectorSchema = z.object({
  provider: z.enum(['OPENAI', 'ANTHROPIC', 'GEMINI', 'PERPLEXITY']),
  apiKey: z.string().min(1, 'API key is required'),
});

// POST /api/connectors/validate - Validate an API key
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = validateConnectorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { provider, apiKey } = validation.data;

    // Test the API key with a simple prompt
    const testPrompt = 'Say "Hello" in one word.';

    try {
      let response;

      switch (provider) {
        case 'OPENAI':
          response = await executeOpenAIPrompt(apiKey, testPrompt);
          break;
        case 'ANTHROPIC':
          response = await executeAnthropicPrompt(apiKey, testPrompt);
          break;
        case 'GEMINI':
          response = await executeGeminiPrompt(apiKey, testPrompt);
          break;
        case 'PERPLEXITY':
          response = await executePerplexityPrompt(apiKey, testPrompt);
          break;
        default:
          return NextResponse.json(
            { error: 'Unsupported provider' },
            { status: 400 }
          );
      }

      // If we got a response, the API key is valid
      if (response.text) {
        return NextResponse.json({
          valid: true,
          message: 'API key is valid',
          modelVersion: response.modelVersion,
        });
      } else {
        return NextResponse.json(
          { valid: false, message: 'API key validation failed: No response received' },
          { status: 400 }
        );
      }
    } catch (error: any) {
      // API key is invalid or there's an error with the request
      console.error('API key validation error:', error);

      let errorMessage = 'API key validation failed';

      if (error.message) {
        errorMessage = error.message;
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }

      return NextResponse.json(
        { valid: false, message: errorMessage },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error validating connector:', error);
    return NextResponse.json(
      { error: 'Failed to validate connector' },
      { status: 500 }
    );
  }
}
