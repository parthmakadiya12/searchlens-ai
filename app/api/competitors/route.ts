import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createCompetitorSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  name: z.string().min(1, 'Competitor name is required'),
  domain: z.string().optional(),
  keywords: z.array(z.string()).min(1, 'At least one keyword is required'),
  isActive: z.boolean().default(true),
});

// GET /api/competitors - List all competitors for the organization
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');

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

    const competitors = await prisma.competitor.findMany({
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
            mentions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ competitors });
  } catch (error) {
    console.error('Error fetching competitors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch competitors' },
      { status: 500 }
    );
  }
}

// POST /api/competitors - Create a new competitor
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = createCompetitorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { projectId, name, domain, keywords, isActive } = validation.data;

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

    const competitor = await prisma.competitor.create({
      data: {
        projectId,
        name,
        domain,
        keywords,
        isActive,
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
      { competitor, message: 'Competitor created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating competitor:', error);
    return NextResponse.json(
      { error: 'Failed to create competitor' },
      { status: 500 }
    );
  }
}
