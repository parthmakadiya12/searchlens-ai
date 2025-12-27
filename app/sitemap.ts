import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  // Always use production URL for production builds
  const baseUrl =
    process.env.NODE_ENV === "production"
      ? "https://searchlens.tech"
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const currentDate = new Date();

  // Blog posts - In production, fetch from your CMS or database
  const blogPosts = [
    {
      slug: "what-is-geo-generative-engine-optimization",
      lastModified: "2025-12-20",
    },
    {
      slug: "how-to-track-brand-mentions-ai-search",
      lastModified: "2025-12-18",
    },
    {
      slug: "ai-citation-optimization-complete-guide",
      lastModified: "2025-12-15",
    },
    {
      slug: "chatgpt-vs-claude-vs-perplexity-comparison",
      lastModified: "2025-12-12",
    },
    {
      slug: "10-ways-improve-ai-search-visibility",
      lastModified: "2025-12-10",
    },
    {
      slug: "measuring-ai-search-roi",
      lastModified: "2025-12-08",
    },
  ];

  const blogPostsUrls: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.lastModified),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...blogPostsUrls,
  ];
}
