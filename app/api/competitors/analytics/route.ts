import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/competitors/analytics - Get competitor analytics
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
        orgId: session.user.orgId,
      },
    };

    if (projectId) {
      whereClause.projectId = projectId;
    }

    // Get all competitors with their mentions
    const competitors = await prisma.competitor.findMany({
      where: whereClause,
      include: {
        project: {
          select: {
            id: true,
            name: true,
            brandKeywords: true,
          },
        },
        mentions: {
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

    // Calculate analytics for each competitor
    const analytics = competitors.map((competitor) => {
      const totalTests = competitor.mentions.length;
      const mentionCount = competitor.mentions.filter(m => m.mentioned).length;
      const mentionRate = totalTests > 0 ? (mentionCount / totalTests) * 100 : 0;

      // Calculate average position (only for mentioned)
      const mentionedWithPosition = competitor.mentions.filter(
        m => m.mentioned && m.position !== null
      );
      const avgPosition = mentionedWithPosition.length > 0
        ? mentionedWithPosition.reduce((sum, m) => sum + (m.position || 0), 0) / mentionedWithPosition.length
        : null;

      // Group by AI model
      const byModel: Record<string, { total: number; mentioned: number }> = {};
      competitor.mentions.forEach((mention) => {
        const model = mention.result.run.aiModel;
        if (!byModel[model]) {
          byModel[model] = { total: 0, mentioned: 0 };
        }
        byModel[model].total++;
        if (mention.mentioned) {
          byModel[model].mentioned++;
        }
      });

      // Recent mentions (last 5)
      const recentMentions = competitor.mentions
        .filter(m => m.mentioned)
        .slice(0, 5)
        .map(m => ({
          id: m.id,
          aiModel: m.result.run.aiModel,
          position: m.position,
          createdAt: m.createdAt,
          prompt: m.result.run.prompt.text,
        }));

      return {
        id: competitor.id,
        name: competitor.name,
        domain: competitor.domain,
        project: competitor.project,
        stats: {
          totalTests,
          mentionCount,
          mentionRate: Math.round(mentionRate * 10) / 10,
          avgPosition: avgPosition !== null ? Math.round((1 - avgPosition) * 100) : null,
          byModel,
        },
        recentMentions,
      };
    });

    // Sort by mention rate (descending)
    analytics.sort((a, b) => b.stats.mentionRate - a.stats.mentionRate);

    return NextResponse.json({ analytics });
  } catch (error) {
    console.error('Error fetching competitor analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
