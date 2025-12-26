import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const days = parseInt(searchParams.get('days') || '30', 10);

    // Calculate date range for comparison
    const currentPeriodStart = new Date();
    currentPeriodStart.setDate(currentPeriodStart.getDate() - days);

    const previousPeriodStart = new Date(currentPeriodStart);
    previousPeriodStart.setDate(previousPeriodStart.getDate() - days);

    const previousPeriodEnd = currentPeriodStart;

    // Build query with org-based access control
    const whereClause: any = {
      orgId: session.user.orgId,
    };

    if (projectId) {
      whereClause.id = projectId;
    }

    // Get all projects for the org
    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        competitors: {
          where: { isActive: true },
          include: {
            mentions: {
              include: {
                result: {
                  include: {
                    run: {
                      select: {
                        createdAt: true,
                        aiModel: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        prompts: {
          include: {
            runs: {
              include: {
                results: {
                  select: {
                    id: true,
                    brandMentioned: true,
                    brandPosition: true,
                    createdAt: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    console.log(`[Analytics] Found ${projects.length} projects for org ${session.user.orgId}`);
    console.log(`[Analytics] Period: ${days} days, from ${currentPeriodStart.toISOString()}`);

    // Debug: log project details
    projects.forEach(project => {
      const totalPrompts = project.prompts.length;
      const totalRuns = project.prompts.flatMap(p => p.runs).length;
      const totalResults = project.prompts.flatMap(p => p.runs.flatMap(r => r.results)).length;
      const totalCompetitors = project.competitors.length;
      console.log(`[Analytics] Project "${project.name}": ${totalPrompts} prompts, ${totalRuns} runs, ${totalResults} results, ${totalCompetitors} competitors`);
    });

    const comparisonData = projects.flatMap((project) => {
      // Calculate brand stats for current period
      const brandCurrentResults = project.prompts.flatMap(p =>
        p.runs.flatMap(r =>
          r.results.filter(res => res.createdAt >= currentPeriodStart)
        )
      );

      const brandPreviousResults = project.prompts.flatMap(p =>
        p.runs.flatMap(r =>
          r.results.filter(res =>
            res.createdAt >= previousPeriodStart && res.createdAt < previousPeriodEnd
          )
        )
      );

      const brandCurrentMentions = brandCurrentResults.filter(r => r.brandMentioned).length;
      const brandCurrentTotal = brandCurrentResults.length;
      const brandCurrentRate = brandCurrentTotal > 0
        ? (brandCurrentMentions / brandCurrentTotal) * 100
        : 0;

      console.log(`[Analytics] Brand "${project.name}": ${brandCurrentTotal} tests, ${brandCurrentMentions} mentions (${brandCurrentRate.toFixed(1)}%)`);

      const brandPreviousMentions = brandPreviousResults.filter(r => r.brandMentioned).length;
      const brandPreviousTotal = brandPreviousResults.length;
      const brandPreviousRate = brandPreviousTotal > 0
        ? (brandPreviousMentions / brandPreviousTotal) * 100
        : 0;

      const brandTrend = brandPreviousRate > 0
        ? ((brandCurrentRate - brandPreviousRate) / brandPreviousRate) * 100
        : (brandCurrentRate > 0 ? 100 : 0);

      // Calculate average position for brand (current period)
      const brandCurrentMentionedWithPosition = brandCurrentResults.filter(
        r => r.brandMentioned && r.brandPosition !== null
      );
      const brandAvgPosition = brandCurrentMentionedWithPosition.length > 0
        ? brandCurrentMentionedWithPosition.reduce((sum, r) => sum + (r.brandPosition || 0), 0) / brandCurrentMentionedWithPosition.length
        : null;

      // Brand entry
      const brandEntry = {
        id: `brand-${project.id}`,
        name: project.name,
        type: 'brand' as const,
        projectId: project.id,
        projectName: project.name,
        currentPeriod: {
          mentionCount: brandCurrentMentions,
          totalTests: brandCurrentTotal,
          mentionRate: Math.round(brandCurrentRate * 10) / 10,
          avgPosition: brandAvgPosition !== null ? Math.round((1 - brandAvgPosition) * 100) : null,
        },
        previousPeriod: {
          mentionCount: brandPreviousMentions,
          totalTests: brandPreviousTotal,
          mentionRate: Math.round(brandPreviousRate * 10) / 10,
        },
        trend: {
          direction: brandTrend > 0 ? 'up' as const : brandTrend < 0 ? 'down' as const : 'stable' as const,
          percentage: Math.round(Math.abs(brandTrend) * 10) / 10,
        },
      };

      // Calculate competitor stats
      const competitorEntries = project.competitors.map((competitor) => {
        const currentMentions = competitor.mentions.filter(
          m => m.result.run.createdAt >= currentPeriodStart
        );
        const previousMentions = competitor.mentions.filter(
          m => m.result.run.createdAt >= previousPeriodStart &&
               m.result.run.createdAt < previousPeriodEnd
        );

        const currentMentionCount = currentMentions.filter(m => m.mentioned).length;
        const currentTotal = currentMentions.length;
        const currentRate = currentTotal > 0
          ? (currentMentionCount / currentTotal) * 100
          : 0;

        const previousMentionCount = previousMentions.filter(m => m.mentioned).length;
        const previousTotal = previousMentions.length;
        const previousRate = previousTotal > 0
          ? (previousMentionCount / previousTotal) * 100
          : 0;

        const trend = previousRate > 0
          ? ((currentRate - previousRate) / previousRate) * 100
          : (currentRate > 0 ? 100 : 0);

        // Calculate average position for competitor (current period)
        const currentMentionedWithPosition = currentMentions.filter(
          m => m.mentioned && m.position !== null
        );
        const avgPosition = currentMentionedWithPosition.length > 0
          ? currentMentionedWithPosition.reduce((sum, m) => sum + (m.position || 0), 0) / currentMentionedWithPosition.length
          : null;

        return {
          id: competitor.id,
          name: competitor.name,
          type: 'competitor' as const,
          projectId: project.id,
          projectName: project.name,
          domain: competitor.domain,
          currentPeriod: {
            mentionCount: currentMentionCount,
            totalTests: currentTotal,
            mentionRate: Math.round(currentRate * 10) / 10,
            avgPosition: avgPosition !== null ? Math.round((1 - avgPosition) * 100) : null,
          },
          previousPeriod: {
            mentionCount: previousMentionCount,
            totalTests: previousTotal,
            mentionRate: Math.round(previousRate * 10) / 10,
          },
          trend: {
            direction: trend > 0 ? 'up' as const : trend < 0 ? 'down' as const : 'stable' as const,
            percentage: Math.round(Math.abs(trend) * 10) / 10,
          },
        };
      });

      return [brandEntry, ...competitorEntries];
    });

    // Sort by mention rate (descending)
    comparisonData.sort((a, b) => b.currentPeriod.mentionRate - a.currentPeriod.mentionRate);

    console.log(`[Analytics] Returning ${comparisonData.length} entries total`);
    console.log(`[Analytics] Entries:`, comparisonData.map(e => ({
      name: e.name,
      type: e.type,
      tests: e.currentPeriod.totalTests,
      mentions: e.currentPeriod.mentionCount,
      rate: e.currentPeriod.mentionRate,
    })));

    return NextResponse.json({
      data: comparisonData,
      period: {
        days,
        currentStart: currentPeriodStart.toISOString(),
        currentEnd: new Date().toISOString(),
        previousStart: previousPeriodStart.toISOString(),
        previousEnd: previousPeriodEnd.toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching brand comparison analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
