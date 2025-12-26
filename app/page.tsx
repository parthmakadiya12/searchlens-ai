import Link from "next/link";
import { ArrowRight, BarChart3, Search, TrendingUp } from "lucide-react";
import { Footer } from "@/components/footer";
import { constructMetadata, generateFAQSchema } from "@/lib/seo-config";
import { Metadata } from "next";
import Script from "next/script";
import { WhyAISearchMatters } from "@/components/homepage/why-ai-search-matters";
import { HowItWorks } from "@/components/homepage/how-it-works";
import { UseCases } from "@/components/homepage/use-cases";
import { PlatformComparison } from "@/components/homepage/platform-comparison";
import { FAQSection } from "@/components/homepage/faq-section";
import { FinalCTA } from "@/components/homepage/final-cta";
import { homepageContent } from "@/lib/homepage-content";

export const metadata: Metadata = constructMetadata({
  title: "AI Search Analytics & Brand Tracking Platform | SearchLens AI",
  description:
    "Track your brand visibility across ChatGPT, Claude, Perplexity & AI platforms. Monitor citations, analyze competitors, optimize GEO strategy. Start free trial today.",
  canonicalUrl: "/",
  keywords: [
    "AI search console",
    "AI search analytics",
    "brand tracking AI platforms",
    "GEO optimization",
    "generative engine optimization",
    "ChatGPT analytics",
    "ChatGPT brand tracking",
    "Claude AI tracking",
    "Perplexity analytics",
    "AI brand monitoring",
    "AI citation tracking",
    "AI search visibility",
    "competitive intelligence AI",
    "AI reputation monitoring",
    "how to track brand in ChatGPT",
    "monitor AI search results",
    "optimize for AI search",
    "AI search optimization tools",
  ],
});

export default function HomePage() {
  // FAQ Schema for SEO (expanded to 12 items)
  const faqSchema = generateFAQSchema(homepageContent.faqs);

  // Product Schema for SEO
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SearchLens AI",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "AI search analytics platform for tracking brand visibility across ChatGPT, Claude, Perplexity, and other AI platforms.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free trial available",
    },
    featureList: [
      "AI search tracking across ChatGPT, Claude, Perplexity",
      "Brand visibility analytics",
      "Citation source analysis",
      "Competitive intelligence",
      "Automated daily monitoring",
      "GEO optimization insights",
    ],
  };

  // HowTo Schema for SEO
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Track Your Brand in AI Search Results",
    description:
      "Step-by-step guide to monitoring your brand visibility across AI platforms using SearchLens AI",
    step: homepageContent.howItWorksSteps.map((step) => ({
      "@type": "HowToStep",
      name: step.title,
      text: step.description,
    })),
  };

  return (
    <>
      {/* Structured Data Schemas */}
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />
      <Script
        id="product-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema),
        }}
      />
      <Script
        id="howto-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(howToSchema),
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="container mx-auto px-4 py-6">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Search className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              <span className="text-lg sm:text-2xl font-bold text-gray-900">
                SearchLens AI
              </span>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Link
                href="/blog"
                className="text-sm sm:text-base text-gray-700 hover:text-gray-900 transition"
              >
                Blog
              </Link>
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
        <section
          className="min-h-[calc(100vh-88px)] flex items-center justify-center px-4"
          aria-label="Hero section"
        >
          <div className="container mx-auto">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl sm:text-5xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                AI Search Analytics &amp; Brand Tracking for
                <span className="text-blue-600">
                  {" "}
                  ChatGPT, Claude &amp; Perplexity
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                Monitor your brand visibility, positioning, and sentiment across
                AI search platforms. The Google Search Console for AI. Track
                citations, analyze competitor mentions, and optimize your
                Generative Engine Optimization (GEO) strategy.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center bg-blue-600 text-white px-8 sm:px-10 py-4 rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl text-base sm:text-lg font-semibold w-full sm:w-auto"
                >
                  <span>Start Free Trial</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  href="/blog/what-is-geo-generative-engine-optimization"
                  className="inline-flex items-center justify-center bg-white text-blue-600 px-8 sm:px-10 py-4 rounded-lg hover:bg-gray-50 transition shadow-md text-base sm:text-lg font-semibold border-2 border-blue-600 w-full sm:w-auto"
                >
                  <span>Learn About GEO</span>
                </Link>
              </div>
              <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5 text-green-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Free Trial</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5 text-green-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Setup in 5 min</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* NEW SECTIONS */}

      {/* Why AI Search Matters */}
      <WhyAISearchMatters {...homepageContent.whyAISearchMatters} />

      {/* Features Grid (Relocated) */}
      <section
        id="features"
        className="bg-white py-12 sm:py-16 lg:py-20"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 text-center mb-8 sm:mb-12">
              Everything You Need to Monitor AI Visibility
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 sm:p-8 rounded-xl border border-blue-100 hover:shadow-lg transition">
                <div className="bg-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">
                  Prompt Tracking
                </h3>
                <p className="text-sm sm:text-base text-gray-600">
                  Track how AI models respond to questions about your brand.
                  Monitor visibility across multiple AI platforms daily.
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 sm:p-8 rounded-xl border border-blue-100 hover:shadow-lg transition">
                <div className="bg-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">
                  Citation Analysis
                </h3>
                <p className="text-sm sm:text-base text-gray-600">
                  Discover which sources AI models trust and cite. Identify
                  content gaps and citation opportunities.
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 sm:p-8 rounded-xl border border-blue-100 hover:shadow-lg transition sm:col-span-2 lg:col-span-1">
                <div className="bg-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">
                  Competitive Intelligence
                </h3>
                <p className="text-sm sm:text-base text-gray-600">
                  Benchmark against competitors. Track their visibility and
                  positioning in AI-generated responses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks steps={homepageContent.howItWorksSteps} />

      {/* Use Cases */}
      <UseCases useCases={homepageContent.useCases} />

      {/* Stats Section (Relocated) */}
      <section className="bg-white py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 sm:p-12">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                    3+
                  </div>
                  <div className="text-sm sm:text-base text-blue-100">
                    AI Models Supported
                  </div>
                </div>
                <div className="text-center border-t sm:border-t-0 sm:border-l sm:border-r border-blue-400 pt-8 sm:pt-0">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                    Daily
                  </div>
                  <div className="text-sm sm:text-base text-blue-100">
                    Automated Tracking
                  </div>
                </div>
                <div className="text-center border-t sm:border-t-0 border-blue-400 pt-8 sm:pt-0">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                    100%
                  </div>
                  <div className="text-sm sm:text-base text-blue-100">
                    Data Ownership
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Comparison */}
      <PlatformComparison {...homepageContent.platformComparison} />

      {/* Extended FAQ Section */}
      <FAQSection faqs={homepageContent.faqs} />

      {/* Final CTA */}
      <FinalCTA {...homepageContent.finalCTA} />

      {/* Footer */}
      <Footer />
    </>
  );
}
