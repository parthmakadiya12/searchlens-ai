import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Target, FileText, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    return null;
  }

  // Get organization's projects count
  const projectsCount = await prisma.project.count({
    where: { orgId: session.user.orgId },
  });

  // Get organization's prompts count
  const promptsCount = await prisma.prompt.count({
    where: {
      project: {
        orgId: session.user.orgId,
      },
    },
  });

  // Get recent runs count
  const runsCount = await prisma.promptRun.count({
    where: {
      prompt: {
        project: {
          orgId: session.user.orgId,
        },
      },
    },
  });

  // Calculate visibility (brand mention rate)
  const totalResults = await prisma.promptResult.count({
    where: {
      run: {
        prompt: {
          project: {
            orgId: session.user.orgId,
          },
        },
      },
    },
  });

  const brandMentionedResults = await prisma.promptResult.count({
    where: {
      brandMentioned: true,
      run: {
        prompt: {
          project: {
            orgId: session.user.orgId,
          },
        },
      },
    },
  });

  const visibilityPercentage =
    totalResults > 0 ? Math.round((brandMentionedResults / totalResults) * 100) : null;

  // Get recent prompt runs
  const recentRuns = await prisma.promptRun.findMany({
    where: {
      prompt: {
        project: {
          orgId: session.user.orgId,
        },
      },
    },
    include: {
      prompt: {
        include: {
          project: true,
        },
      },
      results: {
        select: {
          brandMentioned: true,
          sentiment: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 10,
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {session.user.name || session.user.email}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projects</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projectsCount}</div>
            <p className="text-xs text-muted-foreground">
              Active brand workspaces
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prompts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{promptsCount}</div>
            <p className="text-xs text-muted-foreground">
              Questions being tracked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Runs</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{runsCount}</div>
            <p className="text-xs text-muted-foreground">
              AI model executions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visibility</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visibilityPercentage !== null ? `${visibilityPercentage}%` : "--"}
            </div>
            <p className="text-xs text-muted-foreground">
              Average across models
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Getting Started */}
      {projectsCount === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Get Started with SearchLens AI</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold">1. Set up your API keys</h3>
              <p className="text-sm text-muted-foreground">
                Add your OpenAI, Anthropic, Gemini, or Perplexity API keys in{' '}
                <a href="/dashboard/connectors" className="text-blue-600 hover:underline">
                  Connectors
                </a>{' '}
                to start tracking.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">2. Create a project</h3>
              <p className="text-sm text-muted-foreground">
                Set up a project for your brand with keywords to track.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">3. Add prompts</h3>
              <p className="text-sm text-muted-foreground">
                Create questions that people might ask AI about your industry or
                product.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">4. Monitor results</h3>
              <p className="text-sm text-muted-foreground">
                Track your brand&apos;s visibility, positioning, and sentiment over
                time.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentRuns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No activity yet. Create a project and add prompts to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {recentRuns.map((run) => {
                const getStatusIcon = () => {
                  switch (run.status) {
                    case 'COMPLETED':
                      return <CheckCircle2 className="h-4 w-4 text-green-600" />;
                    case 'FAILED':
                      return <XCircle className="h-4 w-4 text-red-600" />;
                    case 'RUNNING':
                      return <Clock className="h-4 w-4 text-blue-600 animate-spin" />;
                    default:
                      return <AlertCircle className="h-4 w-4 text-gray-400" />;
                  }
                };

                const getStatusColor = () => {
                  switch (run.status) {
                    case 'COMPLETED':
                      return 'text-green-600';
                    case 'FAILED':
                      return 'text-red-600';
                    case 'RUNNING':
                      return 'text-blue-600';
                    default:
                      return 'text-gray-600';
                  }
                };

                const brandMentioned = run.results.some(r => r.brandMentioned);

                return (
                  <div
                    key={run.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <div className="mt-0.5">{getStatusIcon()}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {run.prompt.text}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <span>{run.prompt.project.name}</span>
                            <span>•</span>
                            <span className="capitalize">{run.aiModel.toLowerCase()}</span>
                            <span>•</span>
                            <span className={getStatusColor()}>
                              {run.status.toLowerCase()}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 text-xs text-gray-500">
                          <span>{formatDistanceToNow(new Date(run.createdAt), { addSuffix: true })}</span>
                          {run.status === 'COMPLETED' && (
                            <span className={brandMentioned ? 'text-green-600 font-medium' : 'text-gray-400'}>
                              {brandMentioned ? '✓ Brand mentioned' : 'Not mentioned'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
