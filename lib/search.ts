import { tavily } from '@tavily/core';

export interface SearchResult {
  url: string;
  title: string;
  content: string;
  score: number;
}

export interface SearchResponse {
  results: SearchResult[];
  query: string;
}

/**
 * Perform web search using Tavily API
 * Tavily is optimized for LLM applications with high-quality, structured results
 */
export async function performWebSearch(
  query: string,
  apiKey?: string
): Promise<SearchResponse> {
  // Use environment variable if no API key provided
  const searchApiKey = apiKey || process.env.TAVILY_API_KEY;

  if (!searchApiKey) {
    throw new Error('Tavily API key not configured. Add TAVILY_API_KEY to environment or configure in connectors.');
  }

  try {
    const tvly = tavily({ apiKey: searchApiKey });

    const response = await tvly.search(query, {
      maxResults: 5,
      searchDepth: 'advanced',
      includeAnswer: false,
      includeRawContent: false,
    });

    const results: SearchResult[] = response.results.map((result: any) => ({
      url: result.url,
      title: result.title,
      content: result.content,
      score: result.score,
    }));

    return {
      results,
      query,
    };
  } catch (error: any) {
    console.error('Tavily search error:', error);
    throw new Error(`Web search failed: ${error.message}`);
  }
}

/**
 * Format search results for LLM context
 */
export function formatSearchResults(searchResponse: SearchResponse): string {
  const { results, query } = searchResponse;

  if (results.length === 0) {
    return `No web search results found for: "${query}"`;
  }

  let formatted = `Web Search Results for: "${query}"\n\n`;

  results.forEach((result, index) => {
    formatted += `[${index + 1}] ${result.title}\n`;
    formatted += `URL: ${result.url}\n`;
    formatted += `${result.content}\n\n`;
  });

  formatted += 'Please use these current web search results to provide an accurate, up-to-date answer. Cite sources using [1], [2], etc.';

  return formatted;
}

/**
 * Extract citations from search results
 */
export function extractCitations(searchResponse: SearchResponse): Array<{
  url: string;
  title: string;
  snippet: string;
}> {
  return searchResponse.results.map((result) => ({
    url: result.url,
    title: result.title,
    snippet: result.content.substring(0, 200), // First 200 chars as snippet
  }));
}
