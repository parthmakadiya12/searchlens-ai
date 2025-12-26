import Link from "next/link";
import { ArrowRight, BarChart3, Search, TrendingUp } from "lucide-react";
import { Footer } from "@/components/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Search className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <span className="text-lg sm:text-2xl font-bold text-gray-900">SearchLens AI</span>
          </div>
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

      {/* Section 1: Hero - Track Your Brand */}
      <section className="min-h-[calc(100vh-88px)] flex items-center justify-center px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Track Your Brand in
              <span className="text-blue-600"> AI Search</span>
            </h1>
            <p className="text-lg sm:text-xl md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Monitor your visibility, positioning, and sentiment across ChatGPT,
              Claude, Perplexity, and other AI platforms. Optimize your presence
              in the age of AI-powered search.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center bg-blue-600 text-white px-8 sm:px-10 py-4 rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl text-base sm:text-lg font-semibold"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 2: Features & Stats */}
      <section id="features" className="min-h-screen bg-white flex items-center justify-center py-12 sm:py-16">
        <div className="container mx-auto px-4">
          {/* Features Grid */}
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 text-center mb-8 sm:mb-12">
              Everything You Need to Monitor AI Visibility
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-12 sm:mb-16">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 sm:p-8 rounded-xl border border-blue-100 hover:shadow-lg transition">
                <div className="bg-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">
                  Prompt Tracking
                </h3>
                <p className="text-sm sm:text-base text-gray-600">
                  Track how AI models respond to questions about your brand. Monitor
                  visibility across multiple AI platforms daily.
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
                  Discover which sources AI models trust and cite. Identify content
                  gaps and citation opportunities.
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

            {/* Stats */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 sm:p-12">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">3+</div>
                  <div className="text-sm sm:text-base text-blue-100">AI Models Supported</div>
                </div>
                <div className="text-center border-t sm:border-t-0 sm:border-l sm:border-r border-blue-400 pt-8 sm:pt-0">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">Daily</div>
                  <div className="text-sm sm:text-base text-blue-100">Automated Tracking</div>
                </div>
                <div className="text-center border-t sm:border-t-0 border-blue-400 pt-8 sm:pt-0">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">100%</div>
                  <div className="text-sm sm:text-base text-blue-100">Data Ownership</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Footer */}

      <Footer />
    </div>
  );
}
