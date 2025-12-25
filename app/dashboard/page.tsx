import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Target, FileText } from "lucide-react";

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
            <div className="text-2xl font-bold">--</div>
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
            <CardTitle>Get Started with echoLens</CardTitle>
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

      {/* Recent Activity placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            {runsCount === 0
              ? "No activity yet. Create a project and add prompts to get started."
              : "Recent prompt executions will appear here."}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
