import { SocialProofStat } from "@/lib/homepage-content";

interface SocialProofBarProps {
  stats: SocialProofStat[];
}

export function SocialProofBar({ stats }: SocialProofBarProps) {
  return (
    <section
      className="bg-white py-12 sm:py-16"
      aria-label="Social proof statistics"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-4 sm:p-6 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100"
              >
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-blue-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm sm:text-base font-medium text-gray-900">
                  {stat.label}
                </div>
                {stat.description && (
                  <div className="text-xs sm:text-sm text-gray-600 mt-1">
                    {stat.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
