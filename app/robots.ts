import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Always use production URL for production builds
  const baseUrl =
    process.env.NODE_ENV === "production"
      ? "https://searchlens.tech"
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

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
