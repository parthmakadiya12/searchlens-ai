// Analytics utilities for analyzing AI responses

export interface BrandAnalysis {
  brandMentioned: boolean;
  brandPosition: number | null; // 0-1 scale, 0 = top
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | null;
}

export interface CompetitorAnalysis {
  competitorId: string;
  mentioned: boolean;
  position: number | null;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | null;
}

// Analyze if and where brand is mentioned
export function analyzeBrandMention(
  responseText: string,
  brandKeywords: string[]
): BrandAnalysis {
  const lowerResponse = responseText.toLowerCase();

  // Check if any brand keyword is mentioned
  let firstMentionIndex = -1;
  let mentionedKeyword = '';

  for (const keyword of brandKeywords) {
    const index = lowerResponse.indexOf(keyword.toLowerCase());
    if (index !== -1 && (firstMentionIndex === -1 || index < firstMentionIndex)) {
      firstMentionIndex = index;
      mentionedKeyword = keyword;
    }
  }

  const brandMentioned = firstMentionIndex !== -1;

  // Calculate position (0 = top, 1 = bottom)
  const brandPosition = brandMentioned
    ? firstMentionIndex / responseText.length
    : null;

  // Analyze sentiment around the mention
  const sentiment = brandMentioned
    ? analyzeSentiment(responseText, firstMentionIndex, mentionedKeyword)
    : null;

  return {
    brandMentioned,
    brandPosition,
    sentiment,
  };
}

// Analyze competitor mentions
export function analyzeCompetitorMentions(
  responseText: string,
  competitors: Array<{ id: string; keywords: string[] }>
): CompetitorAnalysis[] {
  const lowerResponse = responseText.toLowerCase();

  return competitors.map(competitor => {
    let firstMentionIndex = -1;
    let mentionedKeyword = '';

    for (const keyword of competitor.keywords) {
      const index = lowerResponse.indexOf(keyword.toLowerCase());
      if (index !== -1 && (firstMentionIndex === -1 || index < firstMentionIndex)) {
        firstMentionIndex = index;
        mentionedKeyword = keyword;
      }
    }

    const mentioned = firstMentionIndex !== -1;
    const position = mentioned ? firstMentionIndex / responseText.length : null;
    const sentiment = mentioned
      ? analyzeSentiment(responseText, firstMentionIndex, mentionedKeyword)
      : null;

    return {
      competitorId: competitor.id,
      mentioned,
      position,
      sentiment,
    };
  });
}

// Simple sentiment analysis based on context around keyword
function analyzeSentiment(
  text: string,
  keywordIndex: number,
  keyword: string
): 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' {
  // Extract context around the keyword (100 chars before and after)
  const contextStart = Math.max(0, keywordIndex - 100);
  const contextEnd = Math.min(text.length, keywordIndex + keyword.length + 100);
  const context = text.slice(contextStart, contextEnd).toLowerCase();

  // Positive indicators
  const positiveWords = [
    'best', 'great', 'excellent', 'outstanding', 'top', 'leading',
    'superior', 'innovative', 'recommended', 'popular', 'trusted',
    'reliable', 'quality', 'effective', 'powerful', 'amazing'
  ];

  // Negative indicators
  const negativeWords = [
    'worst', 'bad', 'poor', 'inferior', 'lacking', 'limited',
    'weak', 'disappointing', 'problematic', 'issues', 'concerns',
    'criticized', 'flawed', 'inadequate', 'struggling'
  ];

  let positiveScore = 0;
  let negativeScore = 0;

  for (const word of positiveWords) {
    if (context.includes(word)) positiveScore++;
  }

  for (const word of negativeWords) {
    if (context.includes(word)) negativeScore++;
  }

  if (positiveScore > negativeScore) return 'POSITIVE';
  if (negativeScore > positiveScore) return 'NEGATIVE';
  return 'NEUTRAL';
}

// Parse citations from response
export function parseCitations(
  responseText: string,
  citationsFromAPI?: Array<{ url: string; title?: string; snippet?: string }>
): Array<{
  url: string;
  domain: string;
  title: string | null;
  position: number;
  snippet: string | null;
}> {
  // If API provides citations, use those
  if (citationsFromAPI && citationsFromAPI.length > 0) {
    return citationsFromAPI.map((citation, index) => {
      const url = new URL(citation.url);
      return {
        url: citation.url,
        domain: url.hostname,
        title: citation.title || null,
        position: index,
        snippet: citation.snippet || null,
      };
    });
  }

  // Otherwise, try to extract URLs from the response text
  const urlRegex = /https?:\/\/[^\s<>"]+/g;
  const urls = responseText.match(urlRegex) || [];

  return urls.map((url, index) => {
    try {
      const urlObj = new URL(url);
      return {
        url,
        domain: urlObj.hostname,
        title: null,
        position: index,
        snippet: null,
      };
    } catch {
      return null;
    }
  }).filter(Boolean) as Array<{
    url: string;
    domain: string;
    title: string | null;
    position: number;
    snippet: string | null;
  }>;
}
