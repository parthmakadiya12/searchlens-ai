import { WhyAISearchMattersContent } from "@/lib/homepage-content";
import Link from "next/link";

interface WhyAISearchMattersProps extends WhyAISearchMattersContent {}

export function WhyAISearchMatters({
  heading,
  subheading,
  paragraphs,
  statistics,
}: WhyAISearchMattersProps) {
  return (
    <section
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 sm:py-16 lg:py-20"
      aria-label="Why AI search matters"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {heading}
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              {subheading}
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Main Content - 2 columns on desktop */}
            <div className="lg:col-span-2 space-y-6">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base sm:text-lg text-gray-700 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}

              {/* CTA Link */}
              <div className="pt-4">
                <Link
                  href="/blog/what-is-geo-generative-engine-optimization"
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold transition"
                >
                  <span>Learn more about GEO optimization</span>
                  <svg
                    className="ml-2 h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Statistics Sidebar - 1 column on desktop */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border border-blue-100 sticky top-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
                  Key Statistics
                </h3>
                <div className="space-y-6">
                  {statistics.map((stat, index) => (
                    <div
                      key={index}
                      className="pb-6 border-b border-gray-200 last:border-0 last:pb-0"
                    >
                      <div className="text-3xl sm:text-4xl font-bold text-blue-600 mb-2">
                        {stat.value}
                      </div>
                      <div className="text-sm sm:text-base font-medium text-gray-900 mb-1">
                        {stat.label}
                      </div>
                      {stat.source && (
                        <div className="text-xs text-gray-500">
                          {stat.source}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
