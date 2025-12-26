'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ExternalLink, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Pagination } from '@/components/ui/pagination';

interface Citation {
  id: string;
  url: string;
  domain: string;
  title: string | null;
  snippet: string | null;
  position: number;
  createdAt: string;
  result: {
    id: string;
    brandMentioned: boolean;
    run: {
      id: string;
      aiModel: string;
      prompt: {
        id: string;
        text: string;
        project: {
          id: string;
          name: string;
        };
      };
    };
  };
}

interface DomainStats {
  domain: string;
  count: number;
  citations: Citation[];
}

export default function SourcesPage() {
  const [citations, setCitations] = useState<Citation[]>([]);
  const [allCitations, setAllCitations] = useState<Citation[]>([]); // For filters/stats
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDomain, setFilterDomain] = useState<string>('');
  const [filterModel, setFilterModel] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'domains'>('list');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  // Fetch all citations once for filters/stats
  useEffect(() => {
    fetchAllCitations();
  }, []);

  // Fetch paginated citations when page or filters change
  useEffect(() => {
    fetchCitations();
  }, [currentPage, searchTerm, filterDomain, filterModel]);

  const fetchAllCitations = async () => {
    try {
      // Fetch all citations for filters/stats (no pagination)
      const response = await fetch('/api/sources?limit=10000');
      if (response.ok) {
        const data = await response.json();
        setAllCitations(data.citations);
      }
    } catch (err) {
      console.error('Failed to fetch all citations:', err);
    }
  };

  const fetchCitations = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      });

      if (searchTerm) params.append('search', searchTerm);
      if (filterDomain) params.append('domain', filterDomain);
      if (filterModel) params.append('model', filterModel);

      const response = await fetch(`/api/sources?${params}`);
      if (response.ok) {
        const data = await response.json();
        setCitations(data.citations);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.totalCount);
      }
    } catch (err) {
      console.error('Failed to fetch citations:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get unique domains and their counts from all citations
  const domainStats: DomainStats[] = Object.values(
    citations.reduce((acc, citation) => {
      if (!acc[citation.domain]) {
        acc[citation.domain] = {
          domain: citation.domain,
          count: 0,
          citations: [],
        };
      }
      acc[citation.domain].count++;
      acc[citation.domain].citations.push(citation);
      return acc;
    }, {} as Record<string, DomainStats>)
  ).sort((a, b) => b.count - a.count);

  // Use allCitations for filter dropdowns to show all available options
  const uniqueDomains = [...new Set(allCitations.map((c) => c.domain))].sort();
  const uniqueModels = [...new Set(allCitations.map((c) => c.result.run.aiModel))].sort();

  // Reset to page 1 when filters or view mode change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterDomain, filterModel, viewMode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sources</h1>
        <p className="text-gray-500 mt-1">
          All sources and citations from AI responses across your organization
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Citations</CardDescription>
            <CardTitle className="text-3xl">{allCitations.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Unique Domains</CardDescription>
            <CardTitle className="text-3xl">{uniqueDomains.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>AI Models Used</CardDescription>
            <CardTitle className="text-3xl">{uniqueModels.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            <CardTitle>Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by URL, domain, or prompt..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Domain</Label>
              <Select
                value={filterDomain || "ALL_DOMAINS"}
                onValueChange={(value) => setFilterDomain(value === "ALL_DOMAINS" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All domains" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL_DOMAINS">All domains</SelectItem>
                  {uniqueDomains.map((domain) => (
                    <SelectItem key={domain} value={domain}>
                      {domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">AI Model</Label>
              <Select
                value={filterModel || "ALL_MODELS"}
                onValueChange={(value) => setFilterModel(value === "ALL_MODELS" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All models" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL_MODELS">All models</SelectItem>
                  {uniqueModels.map((model) => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Badge
              variant={viewMode === 'list' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setViewMode('list')}
            >
              List View
            </Badge>
            <Badge
              variant={viewMode === 'domains' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setViewMode('domains')}
            >
              By Domain
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {totalCount === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              {allCitations.length === 0
                ? 'No sources yet. Test prompts with web search enabled to collect citations.'
                : 'No sources match your filters.'}
            </p>
          </CardContent>
        </Card>
      ) : viewMode === 'list' ? (
        <>
          <div className="space-y-4">
            {citations.map((citation) => (
              <Card key={citation.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <a
                      href={citation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:underline group"
                    >
                      <CardTitle className="text-lg line-clamp-1">
                        {citation.title || citation.url}
                      </CardTitle>
                      <ExternalLink className="h-4 w-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                    <CardDescription className="mt-1">
                      {citation.domain}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col gap-2 items-end flex-shrink-0">
                    <Badge variant="secondary">{citation.result.run.aiModel}</Badge>
                    {citation.result.brandMentioned && (
                      <Badge variant="default">Brand Mentioned</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {citation.snippet && (
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded border">
                    {citation.snippet}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div>
                    <span className="font-medium">Project:</span>{' '}
                    {citation.result.run.prompt.project.name}
                  </div>
                  <div>
                    <span className="font-medium">Position:</span> #{citation.position + 1}
                  </div>
                  <div>
                    {new Date(citation.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <details className="text-sm">
                  <summary className="cursor-pointer text-gray-600 hover:text-gray-900">
                    Show prompt
                  </summary>
                  <p className="mt-2 p-3 bg-gray-50 rounded border text-gray-700">
                    {citation.result.run.prompt.text}
                  </p>
                </details>
              </CardContent>
            </Card>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={totalCount}
          />
        </>
      ) : (
        <>
          <div className="space-y-4">
            {domainStats.map((stat) => (
            <Card key={stat.domain}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{stat.domain}</CardTitle>
                    <CardDescription>{stat.count} citations</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stat.citations.slice(0, 5).map((citation) => (
                    <div
                      key={citation.id}
                      className="flex items-start justify-between p-2 bg-gray-50 rounded border"
                    >
                      <a
                        href={citation.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline flex-1 line-clamp-1"
                      >
                        {citation.title || citation.url}
                      </a>
                      <Badge variant="secondary" className="ml-2 flex-shrink-0">
                        {citation.result.run.aiModel}
                      </Badge>
                    </div>
                  ))}
                  {stat.count > 5 && (
                    <p className="text-xs text-gray-500 text-center pt-2">
                      + {stat.count - 5} more citations from this domain
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={totalCount}
          />
        </>
      )}
    </div>
  );
}
