"use client";

import { FAQItem } from "@/lib/homepage-content";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface FAQSectionProps {
  faqs: FAQItem[];
  heading?: string;
  subheading?: string;
  showAll?: boolean;
}

export function FAQSection({
  faqs,
  heading = "Frequently Asked Questions About AI Search Analytics",
  subheading = "Everything you need to know about tracking your brand in AI search results",
  showAll = true,
}: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First FAQ open by default

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 sm:py-16 lg:py-20"
      aria-label="Frequently asked questions"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {heading}
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              {subheading}
            </p>
          </div>

          {/* FAQ Accordion - 2 column on desktop */}
          <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border border-blue-100 overflow-hidden hover:shadow-lg transition"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-blue-50 transition"
                  aria-expanded={openIndex === index}
                  aria-controls={`faq-answer-${index}`}
                >
                  <span className="font-semibold text-gray-900 text-base sm:text-lg flex-1">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-blue-600 flex-shrink-0 transition-transform duration-300 mt-1 ${
                      openIndex === index ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  id={`faq-answer-${index}`}
                  className={`overflow-hidden transition-all duration-300 ${
                    openIndex === index
                      ? "max-h-[500px] opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-6 pb-5 text-sm sm:text-base text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Optional: Category Filter or Additional CTA */}
          <div className="mt-12 text-center">
            <p className="text-base text-gray-600 mb-4">
              Still have questions? We&apos;re here to help.
            </p>
            <a
              href="/signup"
              className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold transition"
            >
              <span>Start your free trial</span>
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
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
