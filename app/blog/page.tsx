import Link from "next/link";
import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo-config";
import { Search, Calendar, ArrowRight, TrendingUp, BarChart3, Lightbulb } from "lucide-react";
import { Footer } from "@/components/footer";

export const metadata: Metadata = constructMetadata({
  title: "Blog - AI Search Analytics Insights & Best Practices",
  description: "Learn about AI search optimization, brand tracking, and how to improve your visibility across ChatGPT, Claude, Perplexity, and other AI platforms.",
  canonicalUrl: "/blog",
  keywords: [
    "AI search optimization blog",
    "GEO best practices",
    "AI brand tracking tips",
    "ChatGPT SEO",
    "AI search trends",
  ],
});

// Sample blog posts - In production, these would come from a CMS or database
const blogPosts = [
  {
    id: "what-is-geo-generative-engine-optimization",
    title: "What is GEO (Generative Engine Optimization)? The Future of Search",
    excerpt: "Learn how Generative Engine Optimization (GEO) is transforming search and why it's critical for your brand's visibility in AI-powered search platforms.",
    date: "2025-12-20",
    category: "AI Search Trends",
    readTime: "8 min read",
    image: "/blog/geo-optimization.jpg",
    icon: TrendingUp,
  },
  {
    id: "how-to-track-brand-mentions-ai-search",
    title: "How to Track Your Brand Mentions in AI Search Results",
    excerpt: "A comprehensive guide to monitoring your brand's visibility across ChatGPT, Claude, Perplexity, and other AI search platforms.",
    date: "2025-12-18",
    category: "Brand Tracking",
    readTime: "10 min read",
    image: "/blog/brand-tracking.jpg",
    icon: Search,
  },
  {
    id: "ai-citation-optimization-complete-guide",
    title: "AI Citation Optimization: Complete Guide for 2025",
    excerpt: "Discover how to optimize your content to be cited by AI models. Learn the strategies that get your brand mentioned in AI-generated responses.",
    date: "2025-12-15",
    category: "Optimization",
    readTime: "12 min read",
    image: "/blog/citation-optimization.jpg",
    icon: BarChart3,
  },
  {
    id: "chatgpt-vs-claude-vs-perplexity-comparison",
    title: "ChatGPT vs Claude vs Perplexity: Which AI Search Platform to Track?",
    excerpt: "Compare the major AI search platforms and learn which ones matter most for your brand tracking strategy.",
    date: "2025-12-12",
    category: "Platform Comparison",
    readTime: "7 min read",
    image: "/blog/platform-comparison.jpg",
    icon: TrendingUp,
  },
  {
    id: "10-ways-improve-ai-search-visibility",
    title: "10 Proven Ways to Improve Your AI Search Visibility",
    excerpt: "Actionable strategies to increase your brand's presence in AI-generated search results and responses.",
    date: "2025-12-10",
    category: "Best Practices",
    readTime: "9 min read",
    image: "/blog/improve-visibility.jpg",
    icon: Lightbulb,
  },
  {
    id: "measuring-ai-search-roi",
    title: "How to Measure ROI from AI Search Optimization",
    excerpt: "Learn how to track and measure the business impact of your AI search optimization efforts with key metrics and KPIs.",
    date: "2025-12-08",
    category: "Analytics",
    readTime: "11 min read",
    image: "/blog/measure-roi.jpg",
    icon: BarChart3,
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition">
            <Search className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <span className="text-lg sm:text-2xl font-bold text-gray-900">SearchLens AI</span>
          </Link>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <Link
              href="/login"
              className="text-sm sm:text-base text-gray-700 hover:text-gray-900 transition"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="bg-blue-600 text-white px-3 py-2 sm:px-4 text-sm sm:text-base rounded-lg hover:bg-blue-700 transition"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            AI Search Analytics
            <span className="text-blue-600"> Insights & Resources</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Learn how to optimize your brand for AI search platforms, track your visibility,
            and stay ahead in the age of generative AI.
          </p>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="container mx-auto px-4 pb-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {blogPosts.map((post) => {
              const IconComponent = post.icon;
              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.id}`}
                  className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  {/* Category Badge */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <div className="bg-blue-100 p-2 rounded-lg">
                          <IconComponent className="h-5 w-5 text-blue-600" />
                        </div>
                        <span className="text-sm font-medium text-blue-600">
                          {post.category}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {post.title}
                    </h2>

                    {/* Excerpt */}
                    <p className="text-gray-600 mb-4 line-clamp-3 text-sm">
                      {post.excerpt}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <span>{post.readTime}</span>
                    </div>

                    {/* Read More */}
                    <div className="mt-4 flex items-center text-blue-600 font-medium group-hover:gap-2 transition-all">
                      <span>Read More</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Newsletter CTA */}
          <div className="mt-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 sm:p-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Stay Updated on AI Search Trends
            </h2>
            <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
              Get the latest insights on AI search optimization, brand tracking strategies,
              and industry trends delivered to your inbox.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center bg-white text-blue-600 px-8 py-4 rounded-lg hover:bg-gray-100 transition shadow-lg font-semibold"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
