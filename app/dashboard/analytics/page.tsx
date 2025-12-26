'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Filter,
  Calendar,
} from 'lucide-react';

interface PeriodStats {
  mentionCount: number;
  totalTests: number;
  mentionRate: number;
  avgPosition: number | null;
}

interface ComparisonEntry {
  id: string;
  name: string;
  type: 'brand' | 'competitor';
  projectId: string;
  projectName: string;
  domain?: string;
  currentPeriod: PeriodStats;
  previousPeriod: PeriodStats;
  trend: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
  };
}

interface Project {
  id: string;
  name: string;
}

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const [comparisonData, setComparisonData] = useState<ComparisonEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProject, setFilterProject] = useState<string>('');
  const [periodDays, setPeriodDays] = useState<number>(30);

  useEffect(() => {
    if (session?.user) {
      fetchProjects();
      fetchAnalytics();
    }
  }, [session, filterProject, periodDays]);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterProject) params.append('projectId', filterProject);
      params.append('days', periodDays.toString());

      const response = await fetch(`/api/analytics/brand-comparison?${params}`);
      const result = await response.json();
      setComparisonData(result.data || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (direction: 'up' | 'down' | 'stable') => {
    switch (direction) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'stable':
        return <Minus className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTrendColor = (direction: 'up' | 'down' | 'stable') => {
    switch (direction) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      case 'stable':
        return 'text-gray-600';
    }
  };

  const getTypeColor = (type: 'brand' | 'competitor') => {
    return type === 'brand' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="h-8 w-8 text-gray-900" />
            <h1 className="text-3xl font-bold text-gray-900">
              Brand vs Competitor Analytics
            </h1>
          </div>
          <p className="text-gray-600">
            Track your brand&apos;s visibility compared to competitors across AI models
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-4">
            {/* Project Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Filter className="inline h-4 w-4 mr-1" />
                Project
              </label>
              <select
                value={filterProject}
                onChange={(e) => setFilterProject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Time Period Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="inline h-4 w-4 mr-1" />
                Time Period
              </label>
              <select
                value={periodDays}
                onChange={(e) => setPeriodDays(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mention Rate
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Position
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tests
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {comparisonData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <BarChart3 className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                      <p className="text-lg font-medium">No data available</p>
                      <p className="text-sm mt-1">
                        Run some prompt tests with web search enabled to see analytics
                      </p>
                    </td>
                  </tr>
                ) : (
                  comparisonData.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <div className="text-sm font-medium text-gray-900">
                            {entry.name}
                          </div>
                          {entry.domain && (
                            <div className="text-xs text-gray-500">{entry.domain}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor(
                            entry.type
                          )}`}
                        >
                          {entry.type === 'brand' ? 'Brand' : 'Competitor'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {entry.projectName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="text-sm font-semibold text-gray-900">
                          {entry.currentPeriod.mentionRate}%
                        </div>
                        <div className="text-xs text-gray-500">
                          {entry.currentPeriod.mentionCount}/{entry.currentPeriod.totalTests}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {entry.currentPeriod.avgPosition !== null ? (
                          <div className="text-sm font-semibold text-gray-900">
                            {entry.currentPeriod.avgPosition}%
                          </div>
                        ) : (
                          <div className="text-sm text-gray-400">-</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-600">
                        {entry.currentPeriod.totalTests}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-2">
                          {getTrendIcon(entry.trend.direction)}
                          <span
                            className={`text-sm font-semibold ${getTrendColor(
                              entry.trend.direction
                            )}`}
                          >
                            {entry.trend.direction !== 'stable' &&
                              `${entry.trend.percentage}%`}
                            {entry.trend.direction === 'stable' && 'No change'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Stats */}
        {comparisonData.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-700">Total Entities</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{comparisonData.length}</p>
              <p className="text-xs text-gray-500 mt-1">
                {comparisonData.filter(e => e.type === 'brand').length} brand
                {comparisonData.filter(e => e.type === 'brand').length !== 1 ? 's' : ''},{' '}
                {comparisonData.filter(e => e.type === 'competitor').length} competitor
                {comparisonData.filter(e => e.type === 'competitor').length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-700">Improving</h3>
              </div>
              <p className="text-2xl font-bold text-green-600">
                {comparisonData.filter(e => e.trend.direction === 'up').length}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Entities with increased mentions
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-700">Declining</h3>
              </div>
              <p className="text-2xl font-bold text-red-600">
                {comparisonData.filter(e => e.trend.direction === 'down').length}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Entities with decreased mentions
              </p>
            </div>
          </div>
        )}

        {/* Help Text */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-2">
            Understanding the Analytics
          </h3>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>
              <strong>Mention Rate:</strong> Percentage of tests where the brand/competitor was mentioned
            </li>
            <li>
              <strong>Avg Position:</strong> Average position in response (0% = beginning, 100% = end)
            </li>
            <li>
              <strong>Trend:</strong> Comparison with previous period of same length
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
