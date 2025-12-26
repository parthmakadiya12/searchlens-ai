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

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const searchTerm = searchParams.get('search') || '';
    const filterDomain = searchParams.get('domain') || '';
    const filterModel = searchParams.get('model') || '';

    // Validate pagination params
    const validPage = Math.max(1, page);
    const validLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
    const skip = (validPage - 1) * validLimit;

    // Build where clause
    const whereClause: any = {
      result: {
        run: {
          prompt: {
            project: {
              orgId: session.user.orgId, // Org-scoped access
            },
          },
        },
      },
    };

    // Add search filter
    if (searchTerm) {
      whereClause.OR = [
        { url: { contains: searchTerm, mode: 'insensitive' } },
        { domain: { contains: searchTerm, mode: 'insensitive' } },
        { title: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    // Add domain filter
    if (filterDomain) {
      whereClause.domain = filterDomain;
    }

    // Add model filter
    if (filterModel) {
      whereClause.result = {
        ...whereClause.result,
        run: {
          ...whereClause.result.run,
          aiModel: filterModel,
        },
      };
    }

    // Get total count for pagination
    const totalCount = await prisma.citation.count({
      where: whereClause,
    });

    const citations = await prisma.citation.findMany({
      where: whereClause,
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
      skip,
      take: validLimit,
    });

    return NextResponse.json({
      citations,
      pagination: {
        page: validPage,
        limit: validLimit,
        totalCount,
        totalPages: Math.ceil(totalCount / validLimit),
      },
    });
  } catch (error) {
    console.error('Error fetching citations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch citations' },
      { status: 500 }
    );
  }
}
