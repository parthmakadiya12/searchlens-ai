import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { encryptApiKey } from '@/lib/ai-providers';
import { z } from 'zod';

// Validation schema for creating a connector
const createConnectorSchema = z.object({
  provider: z.enum(['OPENAI', 'ANTHROPIC', 'GEMINI', 'PERPLEXITY']),
  apiKey: z.string().min(1, 'API key is required'),
  name: z.string().optional(),
  selectedModels: z.array(z.string()).min(1, 'At least one model must be selected'),
});

// GET /api/connectors - List all connectors for the authenticated user's organization
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const connectors = await prisma.apiKey.findMany({
      where: {
        orgId: session.user.orgId,
      },
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        selectedModels: true,
        createdAt: true,
        updatedAt: true,
        // Don't return the encrypted key for security
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ connectors });
  } catch (error) {
    console.error('Error fetching connectors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch connectors' },
      { status: 500 }
    );
  }
}

// POST /api/connectors - Create a new connector
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = createConnectorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { provider, apiKey, name, selectedModels } = validation.data;

    // Check if a connector for this provider already exists in the organization
    const existingConnector = await prisma.apiKey.findUnique({
      where: {
        orgId_provider: {
          orgId: session.user.orgId,
          provider,
        },
      },
    });

    if (existingConnector) {
      return NextResponse.json(
        { error: `A connector for ${provider} already exists in your organization. Please update or delete the existing one.` },
        { status: 409 }
      );
    }

    // Encrypt the API key before storing
    const encryptedKey = encryptApiKey(apiKey);

    // Create the connector
    const connector = await prisma.apiKey.create({
      data: {
        orgId: session.user.orgId,
        provider,
        encryptedKey,
        name: name || `${provider} Connector`,
        isActive: true,
        selectedModels,
      },
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        selectedModels: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      { connector, message: 'Connector created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating connector:', error);
    return NextResponse.json(
      { error: 'Failed to create connector' },
      { status: 500 }
    );
  }
}
