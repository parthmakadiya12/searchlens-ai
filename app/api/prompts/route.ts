import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { AiProvider, PromptFrequency } from '@prisma/client';

const createPromptSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  text: z.string().min(1, 'Prompt text is required'),
  tags: z.array(z.string()).default([]),
  aiModels: z.array(z.nativeEnum(AiProvider)).min(1, 'At least one AI model is required'),
  frequency: z.nativeEnum(PromptFrequency).default('MANUAL'),
  isActive: z.boolean().default(true),
  region: z.string().optional(),
  enableWebSearch: z.boolean().default(false),
});

// GET /api/prompts - List all prompts for the organization
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    // Validate pagination params
    const validPage = Math.max(1, page);
    const validLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
    const skip = (validPage - 1) * validLimit;

    // Build query with org-based access control
    const whereClause: any = {
      project: {
        orgId: session.user.orgId, // Ensure org-scoped access
      },
    };

    // Optional project filter
    if (projectId) {
      whereClause.projectId = projectId;
    }

    // Get total count for pagination
    const totalCount = await prisma.prompt.count({
      where: whereClause,
    });

    const prompts = await prisma.prompt.findMany({
      where: whereClause,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            runs: true,
          },
        },
        runs: {
          take: 5, // Get last 5 runs per prompt
          orderBy: {
            createdAt: 'desc',
          },
          include: {
            results: {
              include: {
                citations: {
                  orderBy: {
                    position: 'asc',
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: validLimit,
    });

    return NextResponse.json({
      prompts,
      pagination: {
        page: validPage,
        limit: validLimit,
        totalCount,
        totalPages: Math.ceil(totalCount / validLimit),
      },
    });
  } catch (error) {
    console.error('Error fetching prompts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    );
  }
}

// POST /api/prompts - Create a new prompt
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = createPromptSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { projectId, text, tags, aiModels, frequency, isActive, region, enableWebSearch } = validation.data;

    // Verify the project belongs to the user's organization
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        orgId: session.user.orgId,
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      );
    }

    const prompt = await prisma.prompt.create({
      data: {
        projectId,
        text,
        tags,
        aiModels,
        frequency,
        isActive,
        region,
        enableWebSearch,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      { prompt, message: 'Prompt created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating prompt:', error);
    return NextResponse.json(
      { error: 'Failed to create prompt' },
      { status: 500 }
    );
  }
}
