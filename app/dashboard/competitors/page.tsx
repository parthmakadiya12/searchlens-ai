'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Trash2,
  Loader2,
  Edit,
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Project {
  id: string;
  name: string;
}

interface Competitor {
  id: string;
  projectId: string;
  name: string;
  domain: string | null;
  keywords: string[];
  isActive: boolean;
  createdAt: string;
  project: {
    id: string;
    name: string;
  };
  _count?: {
    mentions: number;
  };
}

export default function CompetitorsPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filterProject, setFilterProject] = useState<string>('');

  const [formData, setFormData] = useState({
    projectId: '',
    name: '',
    domain: '',
    keywords: '',
    isActive: true,
  });

  useEffect(() => {
    fetchProjects();
    fetchCompetitors();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  };

  const fetchCompetitors = async () => {
    try {
      const response = await fetch('/api/competitors');
      if (response.ok) {
        const data = await response.json();
        setCompetitors(data.competitors);
      }
    } catch (err) {
      console.error('Failed to fetch competitors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!formData.projectId || !formData.name || !formData.keywords) {
      setError('Please fill in all required fields');
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: formData.projectId,
          name: formData.name,
          domain: formData.domain || undefined,
          keywords: formData.keywords.split(',').map(k => k.trim()).filter(Boolean),
          isActive: formData.isActive,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Competitor added successfully!');
        setAdding(false);
        setFormData({
          projectId: '',
          name: '',
          domain: '',
          keywords: '',
          isActive: true,
        });
        fetchCompetitors();
      } else {
        setError(data.error || 'Failed to add competitor');
      }
    } catch (err) {
      setError('Failed to add competitor');
    }
  };

  const handleUpdate = async (id: string) => {
    if (!formData.name || !formData.keywords) {
      setError('Please fill in all required fields');
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/competitors/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          domain: formData.domain || undefined,
          keywords: formData.keywords.split(',').map(k => k.trim()).filter(Boolean),
          isActive: formData.isActive,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Competitor updated successfully!');
        setEditing(null);
        setFormData({
          projectId: '',
          name: '',
          domain: '',
          keywords: '',
          isActive: true,
        });
        fetchCompetitors();
      } else {
        setError(data.error || 'Failed to update competitor');
      }
    } catch (err) {
      setError('Failed to update competitor');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this competitor?')) return;

    try {
      const response = await fetch(`/api/competitors/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Competitor deleted successfully');
        fetchCompetitors();
      } else {
        setError('Failed to delete competitor');
      }
    } catch (err) {
      setError('Failed to delete competitor');
    }
  };

  const startEdit = (competitor: Competitor) => {
    setEditing(competitor.id);
    setFormData({
      projectId: competitor.projectId,
      name: competitor.name,
      domain: competitor.domain || '',
      keywords: competitor.keywords.join(', '),
      isActive: competitor.isActive,
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    setFormData({
      projectId: '',
      name: '',
      domain: '',
      keywords: '',
      isActive: true,
    });
  };

  // Filter competitors
  const filteredCompetitors = competitors.filter((competitor) => {
    if (filterProject && competitor.projectId !== filterProject) {
      return false;
    }
    return true;
  });

  // Calculate stats
  const totalCompetitors = competitors.length;
  const activeCompetitors = competitors.filter(c => c.isActive).length;
  const totalMentions = competitors.reduce((sum, c) => sum + (c._count?.mentions || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Competitors</h1>
          <p className="text-gray-500 mt-1">
            Track and analyze competitor mentions in AI responses
          </p>
        </div>
        <Button onClick={() => setAdding(!adding)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Competitor
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Competitors</CardDescription>
            <CardTitle className="text-3xl">{totalCompetitors}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Tracking</CardDescription>
            <CardTitle className="text-3xl">{activeCompetitors}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Mentions</CardDescription>
            <CardTitle className="text-3xl">{totalMentions}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Add/Edit Form */}
      {(adding || editing) && (
        <Card>
          <CardHeader>
            <CardTitle>{editing ? 'Edit Competitor' : 'Add New Competitor'}</CardTitle>
            <CardDescription>
              Track competitor mentions in AI responses
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!editing && (
              <div className="space-y-2">
                <Label htmlFor="project">Project *</Label>
                <Select
                  value={formData.projectId}
                  onValueChange={(value) => setFormData({ ...formData, projectId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {projects.length === 0 && (
                  <p className="text-xs text-red-600">
                    No projects found. Please create a project first before adding competitors.
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Competitor Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Competitor Inc"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Website (optional)</Label>
              <Input
                id="domain"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                placeholder="e.g., https://competitor.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="keywords">Keywords * (comma-separated)</Label>
              <Input
                id="keywords"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                placeholder="e.g., CompetitorName, Competitor Inc, CompetitorCo"
              />
              <p className="text-xs text-gray-500">
                These keywords will be used to detect competitor mentions
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Active tracking
              </Label>
            </div>

            <div className="flex gap-2">
              {editing ? (
                <>
                  <Button onClick={() => handleUpdate(editing)}>Update Competitor</Button>
                  <Button variant="ghost" onClick={cancelEdit}>Cancel</Button>
                </>
              ) : (
                <>
                  <Button onClick={handleAdd}>Add Competitor</Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setAdding(false);
                      setFormData({
                        projectId: '',
                        name: '',
                        domain: '',
                        keywords: '',
                        isActive: true,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter */}
      {projects.length > 1 && (
        <div className="flex gap-4">
          <div className="w-64">
            <Label htmlFor="filterProject">Filter by Project</Label>
            <Select
              value={filterProject || "ALL_PROJECTS"}
              onValueChange={(value) => setFilterProject(value === "ALL_PROJECTS" ? "" : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All projects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL_PROJECTS">All projects</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Competitors List */}
      <div className="space-y-4">
        {filteredCompetitors.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">
                {competitors.length === 0
                  ? 'No competitors yet. Add your first competitor to start tracking.'
                  : 'No competitors match your filters.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredCompetitors.map((competitor) => (
            <Card key={competitor.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg">{competitor.name}</CardTitle>
                      <Badge variant={competitor.isActive ? 'default' : 'secondary'}>
                        {competitor.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">{competitor.project.name}</Badge>
                    </div>
                    {competitor.domain && (
                      <a
                        href={competitor.domain}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {competitor.domain}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => startEdit(competitor)}
                    >
                      <Edit className="h-4 w-4 text-gray-500" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(competitor.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">Tracking Keywords</Label>
                  <div className="flex flex-wrap gap-1">
                    {competitor.keywords.map((keyword, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>

                {competitor._count && competitor._count.mentions > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="h-4 w-4 text-orange-600" />
                    <span className="text-gray-700">
                      {competitor._count.mentions} mention{competitor._count.mentions !== 1 ? 's' : ''} detected
                    </span>
                  </div>
                )}

                {competitor._count && competitor._count.mentions === 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Minus className="h-4 w-4" />
                    <span>No mentions yet</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
