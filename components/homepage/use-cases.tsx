import { UseCase } from "@/lib/homepage-content";
import { Check } from "lucide-react";

interface UseCasesProps {
  useCases: UseCase[];
  heading?: string;
  subheading?: string;
}

export function UseCases({
  useCases,
  heading = "Who Benefits from AI Search Analytics?",
  subheading = "SearchLens AI helps businesses across industries track and optimize their AI search presence",
}: UseCasesProps) {
  return (
    <section
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 sm:py-16 lg:py-20"
      aria-label="Use cases"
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

          {/* Use Cases Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {useCases.map((useCase, index) => {
              const Icon = useCase.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 sm:p-8 border border-blue-100 hover:shadow-xl transition"
                >
                  {/* Icon */}
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-600 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-7 w-7 text-white" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                    {useCase.title}
                  </h3>

                  {/* Industry Label */}
                  <div className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-4">
                    {useCase.industry}
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                    {useCase.description}
                  </p>

                  {/* Benefits List */}
                  <div className="space-y-3 mb-6">
                    {useCase.benefits.map((benefit, benefitIndex) => (
                      <div
                        key={benefitIndex}
                        className="flex items-start gap-2"
                      >
                        <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{benefit}</span>
                      </div>
                    ))}
                  </div>

                  {/* Metrics */}
                  {useCase.metrics && (
                    <div className="pt-6 border-t border-gray-200">
                      <div className="text-center">
                        {useCase.metrics.value && (
                          <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1">
                            {useCase.metrics.value}
                          </div>
                        )}
                        <div className="text-xs sm:text-sm text-gray-600">
                          {useCase.metrics.label}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
