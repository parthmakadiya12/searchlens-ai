'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, CheckCircle2, XCircle, Loader2, Key } from 'lucide-react';
import { useSession } from 'next-auth/react';

type Provider = 'OPENAI' | 'ANTHROPIC' | 'GEMINI' | 'PERPLEXITY';

interface Connector {
  id: string;
  provider: Provider;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const PROVIDER_INFO = {
  OPENAI: {
    name: 'OpenAI',
    description: 'GPT models (GPT-4, GPT-4 Turbo)',
    placeholder: 'sk-...',
    docLink: 'https://platform.openai.com/api-keys',
  },
  ANTHROPIC: {
    name: 'Anthropic',
    description: 'Claude models (Claude Sonnet 4)',
    placeholder: 'sk-ant-...',
    docLink: 'https://console.anthropic.com/settings/keys',
  },
  GEMINI: {
    name: 'Google Gemini',
    description: 'Gemini models (Gemini 1.5 Pro)',
    placeholder: 'AI...',
    docLink: 'https://aistudio.google.com/app/apikey',
  },
  PERPLEXITY: {
    name: 'Perplexity',
    description: 'Perplexity AI models (Sonar) - Native web search with citations',
    placeholder: 'pplx-...',
    docLink: 'https://www.perplexity.ai/settings/api',
  },
};

export default function ConnectorsPage() {
  const { data: session } = useSession();
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingProvider, setAddingProvider] = useState<Provider | null>(null);
  const [formData, setFormData] = useState({ apiKey: '', name: '' });
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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
    setFormData({ apiKey: '', name: PROVIDER_INFO[provider].name });
    setError(null);
    setSuccess(null);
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
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Connector added successfully!');
        setAddingProvider(null);
        setFormData({ apiKey: '', name: '' });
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
        {connectors.map((connector) => (
          <Card key={connector.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-lg">
                  {PROVIDER_INFO[connector.provider].name}
                </CardTitle>
                <CardDescription>
                  {PROVIDER_INFO[connector.provider].description}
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
            <CardContent>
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
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add New Connector */}
      {addingProvider ? (
        <Card>
          <CardHeader>
            <CardTitle>
              Add {PROVIDER_INFO[addingProvider].name} Connector
            </CardTitle>
            <CardDescription>
              {PROVIDER_INFO[addingProvider].description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name (optional)</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={PROVIDER_INFO[addingProvider].name}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder={PROVIDER_INFO[addingProvider].placeholder}
              />
              <p className="text-xs text-gray-500">
                Get your API key from{' '}
                <a
                  href={PROVIDER_INFO[addingProvider].docLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {PROVIDER_INFO[addingProvider].name}
                </a>
              </p>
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
                disabled={!formData.apiKey || saving}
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
                  setFormData({ apiKey: '', name: '' });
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
                        {PROVIDER_INFO[provider].name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {PROVIDER_INFO[provider].description}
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
