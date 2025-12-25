import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/sources - List all citations for the organization
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const citations = await prisma.citation.findMany({
      where: {
        result: {
          run: {
            prompt: {
              project: {
                orgId: session.user.orgId, // Org-scoped access
              },
            },
          },
        },
      },
      include: {
        result: {
          select: {
            id: true,
            brandMentioned: true,
            run: {
              select: {
                id: true,
                aiModel: true,
                prompt: {
                  select: {
                    id: true,
                    text: true,
                    project: {
                      select: {
                        id: true,
                        name: true,
                      },
                    },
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
    });

    return NextResponse.json({ citations });
  } catch (error) {
    console.error('Error fetching citations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch citations' },
      { status: 500 }
    );
  }
}
