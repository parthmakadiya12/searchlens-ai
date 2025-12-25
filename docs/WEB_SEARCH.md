# Web Search & Citations Feature

## Overview
EchoLens AI supports web search functionality to get real-time, up-to-date information in AI responses. Different AI providers have varying levels of web search support.

## Provider Support

### ✅ **Perplexity AI** (Recommended for Web Search)
- **Native Web Search**: Yes
- **Citations**: Yes, automatically included
- **Models**: `sonar-pro` (advanced search), `sonar` (lightweight)
- **How it works**: Perplexity's search models have built-in web search. Citations are returned as URLs.
- **Best for**: Real-time information, current events, fact-checking

### ⚠️ **OpenAI (GPT-4)**
- **Native Web Search**: No
- **Citations**: No
- **Workaround**: Enhanced system prompt to encourage current information
- **Limitation**: GPT-4's knowledge cutoff is April 2023. Web search checkbox adds instructions but doesn't actually search the web.
- **Best for**: General knowledge, reasoning, creative tasks (without web search)

### ⚠️ **Anthropic (Claude Sonnet 4)**
- **Native Web Search**: No
- **Citations**: No
- **Workaround**: Enhanced system prompt to encourage current information
- **Limitation**: Claude's knowledge cutoff is early 2024. Web search checkbox adds instructions but doesn't actually search the web.
- **Best for**: Analysis, writing, coding tasks (without web search)

### ⚠️ **Google Gemini**
- **Native Web Search**: No (in API)
- **Citations**: No
- **Workaround**: Enhanced prompt context
- **Limitation**: Gemini can access Google Search in Google AI Studio UI, but not via API currently.
- **Best for**: Multimodal tasks, general knowledge (without web search)

## How to Use Web Search

### 1. Enable Web Search on Prompts
When creating or editing a prompt:
1. Check the "Enable Web Search" checkbox
2. This is most effective with **Perplexity AI**

### 2. Using Perplexity for Citations
For best results with citations and web search:
1. Add a Perplexity API key in Connectors
2. Select Perplexity as an AI model for your prompt
3. Enable web search
4. Test the prompt

### 3. Viewing Citations
After running a prompt with web search:
- Citations appear in the test results
- View all sources at `/dashboard/sources`
- Citations include URL, title (if available), and snippet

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

## Debugging Web Search

Check the server logs when testing prompts to see:
- Whether citations were detected
- How many citations were saved
- Any errors in citation parsing

Example log output:
```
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
