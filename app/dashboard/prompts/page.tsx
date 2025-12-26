'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Trash2,
  Loader2,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  History,
} from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { AI_MODELS, Provider, getModelInfo } from '@/lib/ai-models';

type AiProvider = 'OPENAI' | 'ANTHROPIC' | 'GEMINI' | 'PERPLEXITY';
type PromptFrequency = 'DAILY' | 'WEEKLY' | 'MANUAL';

interface Project {
  id: string;
  name: string;
}

interface AvailableModel {
  id: string;
  name: string;
  description: string;
  provider: Provider;
  providerName: string;
}

interface Connector {
  id: string;
  provider: Provider;
  selectedModels: string[];
  isActive: boolean;
}

interface PromptRun {
  id: string;
  aiModel: string;
  status: string;
  createdAt: string;
  results?: {
    id: string;
    responseText: string;
    summary: string | null;
    brandMentioned: boolean;
    brandPosition: number | null;
    responseLength: number;
    modelVersion: string | null;
    citations: Array<{
      id: string;
      url: string;
      domain: string;
      title: string | null;
      snippet: string | null;
      position: number;
    }>;
  }[];
}

interface Prompt {
  id: string;
  projectId: string;
  text: string;
  tags: string[];
  aiModels: AiProvider[];
  frequency: PromptFrequency;
  isActive: boolean;
  region?: string | null;
  enableWebSearch: boolean;
  createdAt: string;
  project: {
    id: string;
    name: string;
  };
  _count?: {
    runs: number;
  };
  runs?: PromptRun[];
}

interface TestResult {
  aiModel: AiProvider;
  responseText: string;
  modelVersion?: string;
  citations: Array<{
    url: string;
    title?: string;
    snippet?: string;
  }>;
  brandMentioned: boolean;
  brandPosition: number | null;
  responseLength: number;
  executionTime: number;
  promptText: string;
  projectName: string;
  brandKeywords: string[];
}

const AI_PROVIDERS: AiProvider[] = ['OPENAI', 'ANTHROPIC', 'GEMINI', 'PERPLEXITY'];

const PROVIDER_NAMES: Record<AiProvider, string> = {
  OPENAI: 'OpenAI (GPT-4)',
  ANTHROPIC: 'Anthropic (Claude)',
  GEMINI: 'Google Gemini',
  PERPLEXITY: 'Perplexity AI',
};

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [availableModels, setAvailableModels] = useState<AvailableModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [addingProject, setAddingProject] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [expandedPrompts, setExpandedPrompts] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  const [formData, setFormData] = useState({
    projectId: '',
    text: '',
    tags: '',
    aiModels: [] as string[], // Changed to string[] to store model IDs
    frequency: 'MANUAL' as PromptFrequency,
    region: '',
    enableWebSearch: false,
  });

  const [projectForm, setProjectForm] = useState({
    name: '',
    domain: '',
    brandKeywords: '',
  });

  useEffect(() => {
    fetchProjects();
    fetchConnectors();
    fetchPrompts();
  }, [currentPage]);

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

  const fetchConnectors = async () => {
    try {
      const response = await fetch('/api/connectors');
      if (response.ok) {
        const data = await response.json();
        setConnectors(data.connectors);

        // Build list of available models from connectors
        const models: AvailableModel[] = [];
        data.connectors.forEach((connector: Connector) => {
          if (connector.isActive && connector.selectedModels.length > 0) {
            connector.selectedModels.forEach((modelId: string) => {
              const modelInfo = getModelInfo(connector.provider, modelId);
              if (modelInfo) {
                models.push({
                  id: modelId,
                  name: modelInfo.name,
                  description: modelInfo.description,
                  provider: connector.provider,
                  providerName: AI_MODELS[connector.provider].name,
                });
              }
            });
          }
        });
        setAvailableModels(models);
      }
    } catch (err) {
      console.error('Failed to fetch connectors:', err);
    }
  };

  const fetchPrompts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/prompts?page=${currentPage}&limit=${itemsPerPage}`);
      if (response.ok) {
        const data = await response.json();
        setPrompts(data.prompts);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.totalCount);
      }
    } catch (err) {
      console.error('Failed to fetch prompts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async () => {
    if (!projectForm.name || !projectForm.brandKeywords) {
      setError('Please fill in project name and at least one brand keyword');
      return;
    }

    setError(null);
    setSuccess(null);
    setCreatingProject(true);

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectForm.name,
          domain: projectForm.domain || undefined,
          brandKeywords: projectForm.brandKeywords.split(',').map(k => k.trim()).filter(Boolean),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Project created successfully!');
        setAddingProject(false);
        setProjectForm({ name: '', domain: '', brandKeywords: '' });
        fetchProjects();
      } else {
        // Handle validation errors from zod
        if (data.details && Array.isArray(data.details)) {
          const errorMessages = data.details.map((err: any) => err.message).join(', ');
          setError(errorMessages);
        } else {
          setError(data.error || 'Failed to create project');
        }
      }
    } catch (err) {
      console.error('Error creating project:', err);
      setError('Failed to create project. Please try again.');
    } finally {
      setCreatingProject(false);
    }
  };

  const handleAddPrompt = async () => {
    if (!formData.projectId || !formData.text || formData.aiModels.length === 0) {
      setError('Please fill in all required fields');
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: formData.projectId,
          text: formData.text,
          tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
          aiModels: formData.aiModels,
          frequency: formData.frequency,
          region: formData.region || undefined,
          enableWebSearch: formData.enableWebSearch,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Prompt created successfully!');
        setAdding(false);
        setFormData({
          projectId: '',
          text: '',
          tags: '',
          aiModels: [],
          frequency: 'MANUAL',
          region: '',
          enableWebSearch: false,
        });
        fetchPrompts();
      } else {
        setError(data.error || 'Failed to create prompt');
      }
    } catch (err) {
      setError('Failed to create prompt');
    }
  };

  const handleTestPrompt = async (promptId: string, aiModel: AiProvider) => {
    setTesting(promptId);
    setError(null);
    setTestResult(null);

    try {
      const response = await fetch(`/api/prompts/${promptId}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aiModel }),
      });

      const data = await response.json();

      if (response.ok) {
        setTestResult(data.result);
        setSuccess('Prompt tested successfully!');
      } else {
        if (data.missingProvider) {
          const providerName = PROVIDER_NAMES[data.missingProvider as AiProvider] || data.missingProvider;
          setError(
            `${data.error} Please configure the ${providerName} connector first.`
          );
        } else {
          setError(data.error || 'Failed to test prompt');
        }
      }
    } catch (err) {
      setError('Failed to test prompt');
    } finally {
      setTesting(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this prompt?')) return;

    try {
      const response = await fetch(`/api/prompts/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Prompt deleted successfully');
        fetchPrompts();
      } else {
        setError('Failed to delete prompt');
      }
    } catch (err) {
      setError('Failed to delete prompt');
    }
  };

  const toggleAiModel = (modelId: string) => {
    setFormData({
      ...formData,
      aiModels: formData.aiModels.includes(modelId)
        ? formData.aiModels.filter(m => m !== modelId)
        : [...formData.aiModels, modelId],
    });
  };

  const togglePromptExpanded = (promptId: string) => {
    setExpandedPrompts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(promptId)) {
        newSet.delete(promptId);
      } else {
        newSet.add(promptId);
      }
      return newSet;
    });
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Prompts</h1>
          <p className="text-gray-500 mt-1">
            Create and test prompts across different AI models
          </p>
        </div>
        <div className="flex gap-2">
          {projects.length === 0 ? (
            <Button onClick={() => setAddingProject(!addingProject)}>
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => setAddingProject(!addingProject)}>
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
              <Button onClick={() => setAdding(!adding)}>
                <Plus className="h-4 w-4 mr-2" />
                New Prompt
              </Button>
            </>
          )}
        </div>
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

      {/* Add New Project Form */}
      {addingProject && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Project</CardTitle>
            <CardDescription>
              Projects help you organize prompts for different brands or products
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="projectName">Project Name *</Label>
              <Input
                id="projectName"
                value={projectForm.name}
                onChange={(e) => {
                  setProjectForm({ ...projectForm, name: e.target.value });
                  setError(null);
                }}
                placeholder="e.g., My SaaS Product"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Website Domain (optional)</Label>
              <Input
                id="domain"
                value={projectForm.domain}
                onChange={(e) => {
                  setProjectForm({ ...projectForm, domain: e.target.value });
                  setError(null);
                }}
                placeholder="e.g., https://example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandKeywords">Brand Keywords * (comma-separated)</Label>
              <Input
                id="brandKeywords"
                value={projectForm.brandKeywords}
                onChange={(e) => {
                  setProjectForm({ ...projectForm, brandKeywords: e.target.value });
                  setError(null);
                }}
                placeholder="e.g., MyBrand, MyProduct, MyCompany"
              />
              <p className="text-xs text-gray-500">
                These keywords will be used to detect brand mentions in AI responses
              </p>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddProject} disabled={creatingProject}>
                {creatingProject ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Project'
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setAddingProject(false);
                  setProjectForm({ name: '', domain: '', brandKeywords: '' });
                  setError(null);
                }}
                disabled={creatingProject}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add New Prompt Form */}
      {adding && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Prompt</CardTitle>
            <CardDescription>
              Add a prompt to test across AI models
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
                <div className="space-y-2">
                  <p className="text-xs text-gray-500">
                    No projects found. Create a project first to organize your prompts.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAdding(false);
                      setAddingProject(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Project
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="text">Prompt Text *</Label>
              <Textarea
                id="text"
                value={formData.text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                placeholder="e.g., What are the best AI code editors?"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input
                id="tags"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="e.g., awareness, product, developers"
              />
            </div>

            <div className="space-y-3">
              <Label>AI Models to Test *</Label>
              {availableModels.length === 0 ? (
                <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded border border-amber-200">
                  No models available. Please configure at least one connector with enabled models first.
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-500">Select which models to test this prompt with</p>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {availableModels.map((model) => (
                      <div
                        key={model.id}
                        className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Checkbox
                          id={`model-${model.id}`}
                          checked={formData.aiModels.includes(model.id)}
                          onCheckedChange={() => toggleAiModel(model.id)}
                          className="mt-1"
                        />
                        <div className="flex-1 space-y-1">
                          <label
                            htmlFor={`model-${model.id}`}
                            className="text-sm font-medium leading-none cursor-pointer"
                          >
                            {model.name}
                          </label>
                          <p className="text-xs text-gray-500">{model.providerName}</p>
                          <p className="text-xs text-gray-400">{model.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {formData.aiModels.length > 0 && (
                    <p className="text-sm text-green-600">
                      {formData.aiModels.length} model{formData.aiModels.length !== 1 ? 's' : ''} selected
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency</Label>
                <Select
                  value={formData.frequency}
                  onValueChange={(value: PromptFrequency) =>
                    setFormData({ ...formData, frequency: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MANUAL">Manual</SelectItem>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="region">Target Region (optional)</Label>
                <Select
                  value={formData.region || "GLOBAL"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, region: value === "GLOBAL" ? "" : value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Global" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GLOBAL">Global</SelectItem>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="Australia">Australia</SelectItem>
                    <SelectItem value="Germany">Germany</SelectItem>
                    <SelectItem value="France">France</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                    <SelectItem value="Japan">Japan</SelectItem>
                    <SelectItem value="Singapore">Singapore</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="enableWebSearch"
                checked={formData.enableWebSearch}
                onChange={(e) =>
                  setFormData({ ...formData, enableWebSearch: e.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="enableWebSearch" className="cursor-pointer">
                Enable Web Search (for real-time, current information)
              </Label>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddPrompt}>Create Prompt</Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setAdding(false);
                  setFormData({
                    projectId: '',
                    text: '',
                    tags: '',
                    aiModels: [],
                    frequency: 'MANUAL',
                    region: '',
                    enableWebSearch: false,
                  });
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Result Display */}
      {testResult && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Test Result</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setTestResult(null)}>
                Close
              </Button>
            </div>
            <CardDescription>
              {testResult.projectName} - {PROVIDER_NAMES[testResult.aiModel]}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-gray-600">Brand Mentioned</p>
                <div className="flex items-center gap-2">
                  {testResult.brandMentioned ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="font-semibold">
                    {testResult.brandMentioned ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
              {testResult.brandPosition !== null && (
                <div className="space-y-1">
                  <p className="text-xs text-gray-600">Brand Position</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    <span className="font-semibold">
                      {Math.round((1 - testResult.brandPosition) * 100)}%
                    </span>
                  </div>
                </div>
              )}
              <div className="space-y-1">
                <p className="text-xs text-gray-600">Response Length</p>
                <p className="font-semibold">{testResult.responseLength} chars</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-600">Execution Time</p>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-gray-600" />
                  <span className="font-semibold">{testResult.executionTime}ms</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Prompt</Label>
              <p className="text-sm bg-white p-3 rounded border">{testResult.promptText}</p>
            </div>

            <div className="space-y-2">
              <Label>Response</Label>
              <div className="text-sm bg-white p-3 rounded border max-h-96 overflow-y-auto whitespace-pre-wrap">
                {testResult.responseText}
              </div>
            </div>

            {testResult.citations.length > 0 && (
              <div className="space-y-2">
                <Label>Sources & Citations ({testResult.citations.length})</Label>
                <div className="space-y-2">
                  {testResult.citations.map((citation, idx) => (
                    <div
                      key={idx}
                      className="bg-white p-3 rounded border hover:border-blue-300 transition-colors"
                    >
                      <a
                        href={citation.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <span className="text-xs text-gray-500">#{idx + 1}</span>
                        {citation.title || citation.url}
                        <ExternalLink className="h-3 w-3 flex-shrink-0" />
                      </a>
                      {citation.snippet && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                          {citation.snippet}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {new URL(citation.url).hostname}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {testResult.modelVersion && (
              <div className="text-xs text-gray-500">
                Model: {testResult.modelVersion}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Existing Prompts */}
      <div className="space-y-4">
        {totalCount === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">
                No prompts yet. Create your first prompt to get started!
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {prompts.map((prompt) => (
            <Card key={prompt.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <CardTitle className="text-lg">{prompt.project.name}</CardTitle>
                      <Badge variant={prompt.isActive ? 'default' : 'secondary'}>
                        {prompt.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">{prompt.frequency}</Badge>
                      {prompt.region && (
                        <Badge variant="secondary">📍 {prompt.region}</Badge>
                      )}
                      {prompt.enableWebSearch && (
                        <Badge variant="secondary">🌐 Web Search</Badge>
                      )}
                    </div>
                    <CardDescription className="line-clamp-2">
                      {prompt.text}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(prompt.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {prompt.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {prompt.tags.map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div>
                  <Label className="text-xs text-gray-600 mb-2 block">
                    Test with AI Models:
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {prompt.aiModels.map((modelId) => {
                      // Find the model info from available models
                      const modelInfo = availableModels.find(m => m.id === modelId);
                      const displayName = modelInfo ? modelInfo.name : modelId;

                      return (
                        <Button
                          key={modelId}
                          size="sm"
                          variant="outline"
                          onClick={() => handleTestPrompt(prompt.id, modelId as AiProvider)}
                          disabled={testing === prompt.id}
                        >
                          {testing === prompt.id ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Testing...
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4 mr-2" />
                              {displayName}
                            </>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {prompt._count && prompt._count.runs > 0 && (
                  <div className="border-t pt-3 mt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePromptExpanded(prompt.id)}
                      className="w-full flex items-center justify-between text-gray-600 hover:text-gray-900"
                    >
                      <div className="flex items-center gap-2">
                        <History className="h-4 w-4" />
                        <span className="text-xs font-medium">
                          {prompt._count.runs} test run{prompt._count.runs !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {expandedPrompts.has(prompt.id) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>

                    {expandedPrompts.has(prompt.id) && prompt.runs && (
                      <div className="mt-3 space-y-3">
                        {prompt.runs.map((run) => (
                          <div
                            key={run.id}
                            className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">
                                  {PROVIDER_NAMES[run.aiModel as AiProvider] || run.aiModel}
                                </Badge>
                                <Badge
                                  variant={run.status === 'COMPLETED' ? 'default' : 'destructive'}
                                  className="text-xs"
                                >
                                  {run.status}
                                </Badge>
                              </div>
                              <span className="text-xs text-gray-500">
                                {new Date(run.createdAt).toLocaleString()}
                              </span>
                            </div>

                            {run.results && run.results[0] && (
                              <div className="space-y-2">
                                {run.results[0].summary && (
                                  <p className="text-xs text-gray-700 bg-white p-2 rounded border">
                                    {run.results[0].summary}
                                  </p>
                                )}

                                <div className="flex items-center gap-4 text-xs">
                                  <div className="flex items-center gap-1">
                                    {run.results[0].brandMentioned ? (
                                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                                    ) : (
                                      <XCircle className="h-3 w-3 text-red-600" />
                                    )}
                                    <span className="text-gray-600">
                                      Brand {run.results[0].brandMentioned ? 'Mentioned' : 'Not Mentioned'}
                                    </span>
                                  </div>
                                  {run.results[0].brandPosition !== null && (
                                    <div className="flex items-center gap-1">
                                      <TrendingUp className="h-3 w-3 text-blue-600" />
                                      <span className="text-gray-600">
                                        Position: {Math.round((1 - run.results[0].brandPosition) * 100)}%
                                      </span>
                                    </div>
                                  )}
                                  <span className="text-gray-500">
                                    {run.results[0].responseLength} chars
                                  </span>
                                </div>

                                <details className="text-xs">
                                  <summary className="cursor-pointer text-gray-600 hover:text-gray-900 font-medium">
                                    View Response
                                  </summary>
                                  <div className="mt-2 p-2 bg-white rounded border text-gray-700 max-h-40 overflow-y-auto whitespace-pre-wrap">
                                    {run.results[0].responseText}
                                  </div>
                                </details>

                                {run.results[0].citations.length > 0 && (
                                  <div className="space-y-1">
                                    <div className="text-xs font-medium text-gray-700">
                                      Sources ({run.results[0].citations.length})
                                    </div>
                                    {run.results[0].citations.slice(0, 3).map((citation) => (
                                      <a
                                        key={citation.id}
                                        href={citation.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block text-xs text-blue-600 hover:underline truncate"
                                      >
                                        {citation.title || citation.url}
                                      </a>
                                    ))}
                                    {run.results[0].citations.length > 3 && (
                                      <p className="text-xs text-gray-500">
                                        +{run.results[0].citations.length - 3} more sources
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
            ))}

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
    </div>
  );
}
