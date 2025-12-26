import { PlatformComparisonContent } from "@/lib/homepage-content";
import { Check, X } from "lucide-react";

interface PlatformComparisonProps extends PlatformComparisonContent {}

export function PlatformComparison({
  heading,
  subheading,
  introduction,
  features,
  platforms,
  footer,
}: PlatformComparisonProps) {
  return (
    <section
      className="bg-white py-12 sm:py-16 lg:py-20"
      aria-label="Platform comparison"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {heading}
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto mb-6">
              {subheading}
            </p>
            <p className="text-base sm:text-lg text-gray-700 max-w-4xl mx-auto">
              {introduction}
            </p>
          </div>

          {/* Comparison Table - Responsive */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-600 to-indigo-600">
                    <th className="text-left py-4 px-4 sm:px-6 text-white font-semibold text-sm sm:text-base sticky left-0 bg-blue-600 z-10">
                      Feature
                    </th>
                    {platforms.map((platform, index) => (
                      <th
                        key={index}
                        className="text-center py-4 px-4 sm:px-6 text-white font-semibold text-sm sm:text-base min-w-[120px]"
                      >
                        {platform.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature, featureIndex) => (
                    <tr
                      key={featureIndex}
                      className="border-b border-blue-100 last:border-0 hover:bg-white/50 transition"
                    >
                      <td className="py-4 px-4 sm:px-6 font-medium text-gray-900 text-sm sm:text-base sticky left-0 bg-gradient-to-r from-blue-50 to-indigo-50 z-10">
                        <div>
                          <div className="font-semibold">{feature.name}</div>
                          <div className="text-xs sm:text-sm text-gray-600 mt-1 hidden sm:block">
                            {feature.description}
                          </div>
                        </div>
                      </td>
                      {platforms.map((platform, platformIndex) => {
                        const value = platform.features[feature.name];
                        return (
                          <td
                            key={platformIndex}
                            className="py-4 px-4 sm:px-6 text-center min-w-[120px]"
                          >
                            {typeof value === "boolean" ? (
                              value ? (
                                <div className="flex justify-center">
                                  <div className="bg-green-100 rounded-full p-1">
                                    <Check className="h-5 w-5 text-green-600" />
                                  </div>
                                </div>
                              ) : (
                                <div className="flex justify-center">
                                  <div className="bg-gray-100 rounded-full p-1">
                                    <X className="h-5 w-5 text-gray-400" />
                                  </div>
                                </div>
                              )
                            ) : (
                              <span className="text-sm sm:text-base font-semibold text-blue-600">
                                {value}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Note */}
          <div className="mt-8 text-center">
            <p className="text-sm sm:text-base text-gray-600 max-w-4xl mx-auto">
              {footer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
