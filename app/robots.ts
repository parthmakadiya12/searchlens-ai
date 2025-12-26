import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://searchlens.ai'

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/login',
          '/signup',
          '/privacy-policy',
          '/terms',
          '/blog',
          '/blog/*',
        ],
        disallow: [
          '/dashboard/*',
          '/api/*',
          '/_next/*',
        ],
      },
      {
        userAgent: 'GPTBot', // OpenAI's crawler
        allow: [
          '/',
          '/blog',
          '/blog/*',
          '/privacy-policy',
          '/terms',
        ],
        disallow: [
          '/dashboard/*',
          '/api/*',
          '/login',
          '/signup',
        ],
      },
      {
        userAgent: 'ChatGPT-User', // ChatGPT browsing
        allow: [
          '/',
          '/blog',
          '/blog/*',
          '/privacy-policy',
          '/terms',
        ],
        disallow: [
          '/dashboard/*',
          '/api/*',
          '/login',
          '/signup',
        ],
      },
      {
        userAgent: 'Claude-Web', // Anthropic's crawler
        allow: [
          '/',
          '/blog',
          '/blog/*',
          '/privacy-policy',
          '/terms',
        ],
        disallow: [
          '/dashboard/*',
          '/api/*',
          '/login',
          '/signup',
        ],
      },
      {
        userAgent: 'PerplexityBot', // Perplexity AI crawler
        allow: [
          '/',
          '/blog',
          '/blog/*',
          '/privacy-policy',
          '/terms',
        ],
        disallow: [
          '/dashboard/*',
          '/api/*',
          '/login',
          '/signup',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
