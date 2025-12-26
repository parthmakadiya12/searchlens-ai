import { MetadataRoute } from "next";

// Helper to get validated base URL
const getBaseUrl = () => {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!envUrl || envUrl.trim() === '' || envUrl.trim() === 'https://') {
    return "https://searchlens.tech";
  }
  const cleaned = envUrl.trim().replace(/^["']|["']$/g, '');
  try {
    new URL(cleaned);
    return cleaned;
  } catch {
    return "https://searchlens.tech";
  }
};

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/login",
          "/signup",
          "/privacy-policy",
          "/terms",
          "/blog",
          "/blog/*",
        ],
        disallow: ["/dashboard/*", "/api/*", "/_next/*"],
      },
      {
        userAgent: "GPTBot", // OpenAI's crawler
        allow: ["/", "/blog", "/blog/*", "/privacy-policy", "/terms"],
        disallow: ["/dashboard/*", "/api/*", "/login", "/signup"],
      },
      {
        userAgent: "ChatGPT-User", // ChatGPT browsing
        allow: ["/", "/blog", "/blog/*", "/privacy-policy", "/terms"],
        disallow: ["/dashboard/*", "/api/*", "/login", "/signup"],
      },
      {
        userAgent: "Claude-Web", // Anthropic's crawler
        allow: ["/", "/blog", "/blog/*", "/privacy-policy", "/terms"],
        disallow: ["/dashboard/*", "/api/*", "/login", "/signup"],
      },
      {
        userAgent: "PerplexityBot", // Perplexity AI crawler
        allow: ["/", "/blog", "/blog/*", "/privacy-policy", "/terms"],
        disallow: ["/dashboard/*", "/api/*", "/login", "/signup"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
