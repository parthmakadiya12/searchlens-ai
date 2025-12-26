import { HowItWorksStep } from "@/lib/homepage-content";

interface HowItWorksProps {
  steps: HowItWorksStep[];
  heading?: string;
  subheading?: string;
}

export function HowItWorks({
  steps,
  heading = "How SearchLens AI Tracks Your Brand Visibility",
  subheading = "Our platform monitors your brand presence across major AI platforms in 4 simple steps",
}: HowItWorksProps) {
  return (
    <section
      className="min-h-screen bg-white flex items-center justify-center py-12 sm:py-16 lg:py-20"
      aria-label="How it works"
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

          {/* Steps - Vertical on mobile, Horizontal on desktop */}
          <div className="space-y-8 lg:space-y-0 lg:grid lg:grid-cols-4 lg:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative">
                  {/* Connector Line (desktop only) */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-12 left-1/2 w-full h-0.5 bg-gradient-to-r from-blue-300 to-indigo-300 -z-10" />
                  )}

                  {/* Step Card */}
                  <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 sm:p-8 border border-blue-100 hover:shadow-lg transition">
                    {/* Step Number Badge */}
                    <div className="absolute -top-4 -left-4 bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                      {step.stepNumber}
                    </div>

                    {/* Icon */}
                    <div className="bg-blue-600 w-14 h-14 rounded-lg flex items-center justify-center mb-4 mx-auto lg:mx-0">
                      <Icon className="h-7 w-7 text-white" />
                    </div>

                    {/* Content */}
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 text-center lg:text-left">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed text-center lg:text-left">
                      {step.description}
                    </p>
                  </div>

                  {/* Vertical Connector (mobile only) */}
                  {index < steps.length - 1 && (
                    <div className="lg:hidden flex justify-center my-4">
                      <div className="w-0.5 h-8 bg-gradient-to-b from-blue-300 to-indigo-300" />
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
