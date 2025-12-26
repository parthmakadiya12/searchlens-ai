# Web Search & Citations Feature

## Overview
EchoLens AI supports web search functionality to get real-time, up-to-date information in AI responses. Different AI providers have varying levels of web search support.

## Provider Support

### ✅ **Perplexity AI** (Native Web Search)
- **Native Web Search**: Yes
- **Citations**: Yes, automatically included
- **Models**: `sonar-pro` (advanced search), `sonar` (lightweight)
- **How it works**: Perplexity's search models have built-in web search. Citations are returned as URLs.
- **Best for**: Real-time information, current events, fact-checking

### ✅ **OpenAI (GPT-4)** - Web Search via Tavily
- **Native Web Search**: No
- **Citations**: Yes, via Tavily Search API
- **How it works**: Performs web search using Tavily API, then provides search results to GPT-4 as context
- **Requirements**: Tavily API key (free tier: 1000 searches/month)
- **Best for**: Analysis of current events with GPT-4's reasoning

### ✅ **Anthropic (Claude Sonnet 4)** - Web Search via Tavily
- **Native Web Search**: No
- **Citations**: Yes, via Tavily Search API
- **How it works**: Performs web search using Tavily API, then provides search results to Claude as context
- **Requirements**: Tavily API key (free tier: 1000 searches/month)
- **Best for**: Deep analysis of current information with Claude's reasoning

### ✅ **Google Gemini** - Web Search via Tavily
- **Native Web Search**: No (in API)
- **Citations**: Yes, via Tavily Search API
- **How it works**: Performs web search using Tavily API, then provides search results to Gemini as context
- **Requirements**: Tavily API key (free tier: 1000 searches/month)
- **Best for**: Multimodal analysis with current information

## Setup Requirements

### 1. Get a Tavily API Key (Required for OpenAI/Claude/Gemini)
1. Visit [tavily.com](https://tavily.com)
2. Sign up for a free account
3. Get your API key (free tier: 1000 searches/month)
4. Add to your `.env` file:
   ```bash
   TAVILY_API_KEY="tvly-your-key-here"
   ```

### 2. Perplexity API Key (Optional, for native search)
Perplexity has built-in search and doesn't require Tavily.

## How to Use Web Search

### Method 1: Using Any Provider (OpenAI, Claude, Gemini, Perplexity)
When creating or editing a prompt:
1. Check the "Enable Web Search" checkbox
2. Select any AI model
3. For OpenAI/Claude/Gemini: Requires Tavily API key in environment
4. For Perplexity: Uses native search (no Tavily needed)

### Method 2: Best Practices
- **Perplexity**: Best for speed, native citations, no additional API needed
- **GPT-4 + Tavily**: Best for complex reasoning on current events
- **Claude + Tavily**: Best for detailed analysis of current information
- **Gemini + Tavily**: Best for multimodal tasks with current data

### 3. Viewing Citations
After running a prompt with web search:
- Citations appear in the test results
- View all sources at `/dashboard/sources`
- Citations include URL, title, and snippet

## Technical Details

### Citation Data Structure
```typescript
{
  url: string;           // The source URL
  domain: string;        // Extracted domain (e.g., "example.com")
  title: string | null;  // Page title (Perplexity doesn't provide this yet)
  snippet: string | null; // Text snippet (Perplexity doesn't provide this yet)
  position: number;      // Order in citation list (0-indexed)
}
```

### API Response Format

**Perplexity Response:**
```json
{
  "choices": [{
    "message": {
      "content": "Response text with citations [1][2]"
    }
  }],
  "citations": [
    "https://example.com/article1",
    "https://example.com/article2"
  ]
}
```

## How It Works Technically

### Tavily Search Flow (OpenAI/Claude/Gemini)
1. User enables web search on prompt
2. System performs Tavily search with the prompt text
3. Tavily returns 5 high-quality search results with:
   - URL
   - Title
   - Content snippet
   - Relevance score
4. Results are formatted and injected into LLM context
5. LLM responds using the search results
6. Citations are extracted and saved to database

### Perplexity Native Flow
1. User enables web search on prompt
2. Perplexity's online model performs web search internally
3. Returns response with citations as URLs
4. Citations are saved to database

## Debugging Web Search

Check the server logs when testing prompts to see:

### For Tavily-powered search (OpenAI/Claude/Gemini):
```
Performing web search for OpenAI...
Web search completed. Found 5 sources.
AI Response from OPENAI: {
  textLength: 1234,
  citationsCount: 5,
  citations: [{ url: '...', title: '...', snippet: '...' }, ...]
}
Saving 5 citations for result abc123
Successfully saved 5 citations
```

### For Perplexity:
```
Perplexity raw response: { ... }
Extracted citations: [ { url: '...' }, ... ]
AI Response from PERPLEXITY: {
  textLength: 1234,
  citationsCount: 5,
  citations: [{ url: '...' }, ...]
}
Saving 5 citations for result abc123
Successfully saved 5 citations
```

## Future Enhancements

Potential improvements:
1. **OpenAI + Bing**: Integrate with Bing Search API for GPT-4
2. **Anthropic + Brave**: Use Brave Search API with Claude
3. **Web Scraping**: Fetch titles and snippets for citations
4. **Citation Quality**: Rank citations by relevance
5. **Real-time Updates**: Live web search during generation

## Troubleshooting

### Citations not appearing?
1. **Check provider**: Only Perplexity provides citations currently
2. **Check logs**: Look for "Saving X citations" in server logs
3. **Verify API key**: Ensure Perplexity connector is active
4. **Check model**: Uses `sonar-pro` when web search enabled, `sonar` otherwise

### Empty sources page?
1. Run at least one test with Perplexity + web search enabled
2. Wait for test to complete
3. Refresh the sources page
4. Check database: `SELECT * FROM "Citation";`

## Best Practices

1. **Use Perplexity for current events**: News, recent developments, real-time data
2. **Use GPT-4/Claude for analysis**: Deep reasoning on known information
3. **Enable web search selectively**: Only when you need current information
4. **Review citations**: Check source quality and relevance
5. **Combine models**: Test same prompt across models to compare

## Examples

### Good Web Search Use Cases
- "What are the latest developments in AI regulation in 2024?"
- "Who won the recent elections in [country]?"
- "What is the current stock price of [company]?"
- "Latest research papers on [topic]"

### Poor Web Search Use Cases (use regular models)
- "Explain how photosynthesis works" (timeless knowledge)
- "Write a creative story about..." (doesn't need web search)
- "Debug this Python code" (doesn't need current info)
- "Analyze this text for sentiment" (internal task)
