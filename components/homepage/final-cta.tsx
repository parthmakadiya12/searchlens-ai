import { FinalCTAContent } from "@/lib/homepage-content";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FinalCTAProps extends FinalCTAContent {}

export function FinalCTA({
  heading,
  subheading,
  description,
  primaryCTA,
  secondaryCTA,
  features,
}: FinalCTAProps) {
  return (
    <section
      className="bg-gradient-to-br from-blue-600 to-indigo-600 py-16 sm:py-20 lg:py-24"
      aria-label="Get started"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Heading */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            {heading}
          </h2>

          {/* Subheading */}
          <p className="text-lg sm:text-xl text-blue-100 mb-8 leading-relaxed">
            {subheading}
          </p>

          {/* Description */}
          <p className="text-base sm:text-lg text-blue-50 mb-8 max-w-3xl mx-auto leading-relaxed">
            {description}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              href={primaryCTA.href}
              className="inline-flex items-center justify-center bg-white text-blue-600 px-8 sm:px-10 py-4 rounded-lg hover:bg-gray-50 transition shadow-lg hover:shadow-xl text-base sm:text-lg font-semibold w-full sm:w-auto"
            >
              <span>{primaryCTA.text}</span>
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>

            {secondaryCTA && (
              <Link
                href={secondaryCTA.href}
                className="inline-flex items-center justify-center bg-transparent text-white px-8 sm:px-10 py-4 rounded-lg hover:bg-white/10 transition border-2 border-white text-base sm:text-lg font-semibold w-full sm:w-auto"
              >
                <span>{secondaryCTA.text}</span>
              </Link>
            )}
          </div>

          {/* Features Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-white justify-center sm:justify-start"
              >
                <svg
                  className="h-5 w-5 text-green-300 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm sm:text-base">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
