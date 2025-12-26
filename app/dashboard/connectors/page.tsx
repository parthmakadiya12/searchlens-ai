'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, CheckCircle2, XCircle, Loader2, Key, ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { AI_MODELS, Provider, getDefaultModels } from '@/lib/ai-models';

interface Connector {
  id: string;
  provider: Provider;
  name: string;
  isActive: boolean;
  selectedModels: string[];
  createdAt: string;
  updatedAt: string;
}

export default function ConnectorsPage() {
  const { data: session } = useSession();
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingProvider, setAddingProvider] = useState<Provider | null>(null);
  const [formData, setFormData] = useState({ apiKey: '', name: '', selectedModels: [] as string[] });
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [expandedConnectors, setExpandedConnectors] = useState<Set<string>>(new Set());
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    fetchConnectors();
  }, []);

  const fetchConnectors = async () => {
    try {
      const response = await fetch('/api/connectors');
      if (response.ok) {
        const data = await response.json();
        setConnectors(data.connectors);
      }
    } catch (err) {
      console.error('Failed to fetch connectors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddConnector = (provider: Provider) => {
    setAddingProvider(provider);
    setFormData({
      apiKey: '',
      name: AI_MODELS[provider].name,
      selectedModels: getDefaultModels(provider)
    });
    setError(null);
    setSuccess(null);
  };

  const toggleModel = (modelId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedModels: prev.selectedModels.includes(modelId)
        ? prev.selectedModels.filter(id => id !== modelId)
        : [...prev.selectedModels, modelId]
    }));
  };

  const handleValidate = async () => {
    if (!addingProvider || !formData.apiKey) return;

    setValidating(true);
    setError(null);

    try {
      const response = await fetch('/api/connectors/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: addingProvider,
          apiKey: formData.apiKey,
        }),
      });

      const data = await response.json();

      if (data.valid) {
        setSuccess('API key is valid!');
      } else {
        setError(data.message || 'API key validation failed');
      }
    } catch (err) {
      setError('Failed to validate API key');
    } finally {
      setValidating(false);
    }
  };

  const handleSave = async () => {
    if (!addingProvider || !formData.apiKey) return;

    if (formData.selectedModels.length === 0) {
      setError('Please select at least one model');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch('/api/connectors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: addingProvider,
          apiKey: formData.apiKey,
          name: formData.name,
          selectedModels: formData.selectedModels,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Connector added successfully!');
        setAddingProvider(null);
        setFormData({ apiKey: '', name: '', selectedModels: [] });
        fetchConnectors();
      } else {
        setError(data.error || 'Failed to add connector');
      }
    } catch (err) {
      setError('Failed to add connector');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this connector?')) return;

    try {
      const response = await fetch(`/api/connectors/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Connector deleted successfully');
        fetchConnectors();
      } else {
        setError('Failed to delete connector');
      }
    } catch (err) {
      setError('Failed to delete connector');
    }
  };

  const availableProviders = (['OPENAI', 'ANTHROPIC', 'GEMINI', 'PERPLEXITY'] as Provider[]).filter(
    (provider) => !connectors.some((c) => c.provider === provider)
  );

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
        <h1 className="text-3xl font-bold text-gray-900">AI Model Connectors</h1>
        <p className="text-gray-500 mt-1">
          Manage your API keys for different AI providers
        </p>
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

      {/* Existing Connectors */}
      <div className="grid gap-4 md:grid-cols-2">
        {connectors.map((connector) => {
          const isExpanded = expandedConnectors.has(connector.id);
          const providerInfo = AI_MODELS[connector.provider];

          return (
            <Card key={connector.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div className="flex-1">
                  <CardTitle className="text-lg">
                    {providerInfo.name}
                  </CardTitle>
                  <CardDescription>
                    {connector.selectedModels.length} model{connector.selectedModels.length !== 1 ? 's' : ''} enabled
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(connector.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  {connector.isActive ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-600">
                    {connector.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between"
                  onClick={() => {
                    const newExpanded = new Set(expandedConnectors);
                    if (isExpanded) {
                      newExpanded.delete(connector.id);
                    } else {
                      newExpanded.add(connector.id);
                    }
                    setExpandedConnectors(newExpanded);
                  }}
                >
                  <span className="text-sm">View enabled models</span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>

                {isExpanded && (
                  <div className="space-y-2 pt-2 border-t">
                    {connector.selectedModels.length > 0 ? (
                      connector.selectedModels.map((modelId) => {
                        const modelInfo = providerInfo.models.find(m => m.id === modelId);
                        return (
                          <div key={modelId} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium">{modelInfo?.name || modelId}</div>
                              {modelInfo?.description && (
                                <div className="text-xs text-gray-500">{modelInfo.description}</div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-sm text-gray-500 p-2">No models selected</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add New Connector */}
      {addingProvider ? (
        <Card>
          <CardHeader>
            <CardTitle>
              Add {AI_MODELS[addingProvider].name} Connector
            </CardTitle>
            <CardDescription>
              {AI_MODELS[addingProvider].description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name (optional)</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={AI_MODELS[addingProvider].name}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key</Label>
              <div className="relative">
                <Input
                  id="apiKey"
                  type={showApiKey ? "text" : "password"}
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  placeholder={AI_MODELS[addingProvider].placeholder}
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showApiKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Get your API key from{' '}
                <a
                  href={AI_MODELS[addingProvider].docLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {AI_MODELS[addingProvider].name}
                </a>
              </p>
            </div>

            <div className="space-y-3">
              <Label>Select Models</Label>
              <p className="text-sm text-gray-500">Choose which models to enable for this connector</p>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {AI_MODELS[addingProvider].models.map((model) => (
                  <div
                    key={model.id}
                    className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Checkbox
                      id={model.id}
                      checked={formData.selectedModels.includes(model.id)}
                      onCheckedChange={() => toggleModel(model.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-1">
                      <label
                        htmlFor={model.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {model.name}
                      </label>
                      <p className="text-sm text-gray-500">{model.description}</p>
                      {(model.contextWindow || model.cost) && (
                        <div className="flex gap-3 text-xs text-gray-400 pt-1">
                          {model.contextWindow && <span>Context: {model.contextWindow}</span>}
                          {model.cost && <span>Cost: {model.cost}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {formData.selectedModels.length > 0 && (
                <p className="text-sm text-green-600">
                  {formData.selectedModels.length} model{formData.selectedModels.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleValidate}
                disabled={!formData.apiKey || validating}
                variant="outline"
              >
                {validating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  'Validate Key'
                )}
              </Button>
              <Button
                onClick={handleSave}
                disabled={!formData.apiKey || saving || formData.selectedModels.length === 0}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Connector'
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setAddingProvider(null);
                  setFormData({ apiKey: '', name: '', selectedModels: [] });
                  setError(null);
                  setSuccess(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Add New Connector</CardTitle>
            <CardDescription>
              Choose an AI provider to add
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              {availableProviders.map((provider) => (
                <Button
                  key={provider}
                  variant="outline"
                  className="justify-start h-auto p-4"
                  onClick={() => handleAddConnector(provider)}
                >
                  <div className="flex items-start gap-3">
                    <Key className="h-5 w-5 mt-0.5" />
                    <div className="text-left">
                      <div className="font-semibold">
                        {AI_MODELS[provider].name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {AI_MODELS[provider].models.length} models available
                      </div>
                    </div>
                  </div>
                </Button>
              ))}
              {availableProviders.length === 0 && (
                <p className="text-sm text-gray-500 col-span-2">
                  All available providers have been added
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
