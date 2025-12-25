import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateCompetitorSchema = z.object({
  name: z.string().min(1).optional(),
  domain: z.string().optional(),
  keywords: z.array(z.string()).min(1).optional(),
  isActive: z.boolean().optional(),
});

// GET /api/competitors/[id] - Get a single competitor
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const competitor = await prisma.competitor.findFirst({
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
          },
        },
        _count: {
          select: {
            mentions: true,
          },
        },
        mentions: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
          include: {
            result: {
              include: {
                run: {
                  select: {
                    aiModel: true,
                    createdAt: true,
                    prompt: {
                      select: {
                        text: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!competitor) {
      return NextResponse.json(
        { error: 'Competitor not found or access denied' },
        { status: 404 }
      );
    }

    return NextResponse.json({ competitor });
  } catch (error) {
    console.error('Error fetching competitor:', error);
    return NextResponse.json(
      { error: 'Failed to fetch competitor' },
      { status: 500 }
    );
  }
}

// PATCH /api/competitors/[id] - Update a competitor
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the competitor belongs to the user's organization
    const existingCompetitor = await prisma.competitor.findFirst({
      where: {
        id,
        project: {
          orgId: session.user.orgId,
        },
      },
    });

    if (!existingCompetitor) {
      return NextResponse.json(
        { error: 'Competitor not found or access denied' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const validation = updateCompetitorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const competitor = await prisma.competitor.update({
      where: { id },
      data: validation.data,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      competitor,
      message: 'Competitor updated successfully',
    });
  } catch (error) {
    console.error('Error updating competitor:', error);
    return NextResponse.json(
      { error: 'Failed to update competitor' },
      { status: 500 }
    );
  }
}

// DELETE /api/competitors/[id] - Delete a competitor
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the competitor belongs to the user's organization
    const competitor = await prisma.competitor.findFirst({
      where: {
        id,
        project: {
          orgId: session.user.orgId,
        },
      },
    });

    if (!competitor) {
      return NextResponse.json(
        { error: 'Competitor not found or access denied' },
        { status: 404 }
      );
    }

    await prisma.competitor.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Competitor deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting competitor:', error);
    return NextResponse.json(
      { error: 'Failed to delete competitor' },
      { status: 500 }
    );
  }
}
