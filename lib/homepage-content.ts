import {
  Target,
  Clock,
  BarChart3,
  Lightbulb,
  Building2,
  PenTool,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

// Type definitions
export interface SocialProofStat {
  value: string;
  label: string;
  description?: string;
}

export interface WhyAISearchMattersContent {
  heading: string;
  subheading: string;
  paragraphs: string[];
  statistics: Array<{
    value: string;
    label: string;
    source?: string;
  }>;
}

export interface HowItWorksStep {
  stepNumber: number;
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface UseCase {
  industry: string;
  icon: LucideIcon;
  title: string;
  description: string;
  benefits: string[];
  metrics?: {
    value?: string;
    label: string;
  };
}

export interface PlatformFeature {
  name: string;
  description: string;
}

export interface Platform {
  name: string;
  features: Record<string, boolean | string>;
}

export interface PlatformComparisonContent {
  heading: string;
  subheading: string;
  introduction: string;
  features: PlatformFeature[];
  platforms: Platform[];
  footer: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category?: string;
}

export interface FinalCTAContent {
  heading: string;
  subheading: string;
  description: string;
  primaryCTA: {
    text: string;
    href: string;
  };
  secondaryCTA?: {
    text: string;
    href: string;
  };
  features: string[];
}

// Social Proof Bar Content
export const socialProofStats: SocialProofStat[] = [
  {
    value: "500+ brands",
    label: "Trust SearchLens AI",
    description: "Growing community of brands",
  },
  {
    value: "156%",
    label: "Increase in AI Visibility",
    description: "Average improvement",
  },
  {
    value: "10M+",
    label: "Queries Tracked Monthly",
    description: "Across all AI platforms",
  },
  {
    value: "Trusted by",
    label: "B2B SaaS Leaders",
    description: "Industry recognition",
  },
];

// Why AI Search Matters Content
export const whyAISearchMatters: WhyAISearchMattersContent = {
  heading: "Why AI Search Visibility Matters for Your Brand",
  subheading:
    "The shift from traditional search to AI-powered answers is transforming how consumers discover and evaluate brands",
  paragraphs: [
    "The search landscape is undergoing its biggest transformation in decades. ChatGPT, Claude, Perplexity, and other AI platforms are fundamentally changing how people discover information, research products, and make decisions. Unlike traditional search engines that provide a list of links, AI platforms synthesize information and provide direct answers — often mentioning only a handful of brands. This shift from Search Engine Optimization (SEO) to Generative Engine Optimization (GEO) represents a critical evolution in digital marketing strategy.",
    "Consumer behavior is shifting rapidly toward AI-powered search. 44% of searches are now happening on AI platforms instead of traditional search engines. 2.5B daily ChatGPT users ask questions about products, services, and brands. 90% of B2B decision-makers report using AI tools during their research process. For brands, this means that visibility in AI-generated responses is no longer optional — it's essential. AI platforms have become the new front door for customer acquisition.",
    "The competitive implications are stark. Brands that appear prominently in AI responses gain 65% higher trust from potential customers compared to brands that are absent. Being cited by AI models signals authority and relevance. Meanwhile, brands invisible in AI search results are effectively missing from the conversation with their target audience. Early movers in GEO optimization are establishing dominant positions that will be difficult for competitors to overcome. The question isn't whether to optimize for AI search, but how quickly you can start.",
  ],
  statistics: [
    {
      value: "44%",
      label: "Of searches moving to AI platforms",
      source: "McKinsey AI Search Survey 2025",
    },
    {
      value: "2.5B",
      label: "Daily ChatGPT users",
      source: "OpenAI Usage Report 2025",
    },
    {
      value: "90%",
      label: "B2B buyers use AI for research",
      source: "Superprompt Study 2025",
    },
    {
      value: "65%",
      label: "Higher trust for cited sources",
      source: "AI Trust Report 2025",
    },
  ],
};

// How It Works Steps
export const howItWorksSteps: HowItWorksStep[] = [
  {
    stepNumber: 1,
    icon: Target,
    title: "Define Your Brand & Competitors",
    description:
      "Add your brand name, products, and competitors to the platform. Configure the specific queries you want to track — from direct brand searches to category-level questions where you want your brand to appear. Set up custom prompts that mirror how your target audience actually searches.",
  },
  {
    stepNumber: 2,
    icon: Clock,
    title: "Automated Daily Monitoring",
    description:
      "SearchLens AI automatically queries ChatGPT, Claude, Perplexity, and other AI platforms daily. We track how, when, and where your brand appears in AI-generated responses. Our system monitors visibility trends, citation patterns, and competitive positioning without any manual effort from your team.",
  },
  {
    stepNumber: 3,
    icon: BarChart3,
    title: "Comprehensive Analytics Dashboard",
    description:
      "View detailed visibility trends, citation source analysis and competitive positioning metrics. Identify which content sources AI models trust and cite for your industry. Track your brand mention frequency, positioning in responses, and share of voice compared to competitors.",
  },
  {
    stepNumber: 4,
    icon: Lightbulb,
    title: "Optimize Your GEO Strategy",
    description:
      "Get actionable recommendations to improve your AI search presence based on data-driven insights. Track the impact of your content updates and SEO efforts on AI platform visibility. Implement targeted optimizations to increase citation frequency, improve positioning, and strengthen your brand presence in AI responses.",
  },
];

// Use Cases Content
export const useCases: UseCase[] = [
  {
    industry: "B2B SaaS & Technology",
    icon: Building2,
    title: "B2B SaaS & Technology Companies",
    description:
      "Monitor how AI platforms recommend your software when prospects ask for solutions. Track competitive positioning against alternatives, identify gaps in AI understanding of your product, and optimize your content strategy to improve citations and brand mentions in relevant queries.",
    benefits: [
      "Track product mentions vs. competitors",
      "Identify feature gaps in AI responses",
      "Monitor category leadership positioning",
      "Measure content ROI in AI visibility",
      "Optimize technical documentation for AI citations",
    ],
    metrics: {
      label: "Increase in AI recommendations",
    },
  },
  {
    industry: "Content Marketing",
    icon: PenTool,
    title: "Content Marketing & SEO Teams",
    description:
      "Understand which content pieces earn citations from AI models. Discover content gaps where competitors are being cited instead of your brand. Optimize your content strategy for both traditional search engines and AI-powered discovery. Track thought leadership positioning and content authority across AI platforms.",
    benefits: [
      "Identify high-performing content for AI citations",
      "Discover competitor content strategies",
      "Track thought leadership positioning",
      "Measure content authority by AI platforms",
      "Optimize content for GEO and traditional SEO",
    ],
    metrics: {
      label: "More citations after optimization",
    },
  },
  {
    industry: "E-commerce & Consumer Brands",
    icon: ShoppingCart,
    title: "E-commerce & Consumer Brands",
    description:
      "Monitor product recommendations when shoppers ask AI for buying advice. Track brand sentiment and product positioning against competitors. Optimize product descriptions, reviews, and content for AI visibility. Understand how AI platforms recommend products in your category and improve your presence in AI shopping assistance.",
    benefits: [
      "Monitor product recommendation frequency",
      "Track brand sentiment in AI responses",
      "Analyze competitor product positioning",
      "Optimize for AI shopping assistants",
      "Improve product visibility in AI recommendations",
    ],
    metrics: {
      label: "Improvement in product mentions",
    },
  },
];

// Platform Comparison Content
export const platformComparison: PlatformComparisonContent = {
  heading: "Track Your Brand Across All Major AI Platforms",
  subheading:
    "SearchLens AI provides comprehensive monitoring across ChatGPT, Claude, Perplexity, and emerging AI search platforms",
  introduction:
    "Different AI platforms have different strengths, user bases, and citation patterns. ChatGPT dominates conversational AI, Claude excels at detailed analysis, and Perplexity specializes in research-focused queries. Your brand needs visibility across all of them. SearchLens AI tracks them all from a single dashboard.",
  features: [
    {
      name: "Daily Automated Tracking",
      description: "Automated daily queries across all platforms",
    },
    {
      name: "Citation Source Analysis",
      description: "Track which sources AI models cite",
    },
    {
      name: "Competitive Benchmarking",
      description: "Compare your visibility against competitors",
    },
    {
      name: "Historical Trend Analysis",
      description: "Track visibility changes over time",
    },
    {
      name: "Custom Prompt Tracking",
      description: "Monitor specific queries relevant to your business",
    },
    {
      name: "API Access",
      description: "Integrate data into your existing workflows",
    },
    {
      name: "User Base",
      description: "Platform reach and audience size",
    },
  ],
  platforms: [
    {
      name: "ChatGPT",
      features: {
        "Daily Automated Tracking": true,
        "Citation Source Analysis": true,
        "Competitive Benchmarking": true,
        "Historical Trend Analysis": true,
        "Custom Prompt Tracking": true,
        "API Access": true,
        "User Base": "200M+",
      },
    },
    {
      name: "Claude",
      features: {
        "Daily Automated Tracking": true,
        "Citation Source Analysis": true,
        "Competitive Benchmarking": true,
        "Historical Trend Analysis": true,
        "Custom Prompt Tracking": true,
        "API Access": true,
        "User Base": "200M+",
      },
    },
    {
      name: "Perplexity",
      features: {
        "Daily Automated Tracking": true,
        "Citation Source Analysis": true,
        "Competitive Benchmarking": true,
        "Historical Trend Analysis": true,
        "Custom Prompt Tracking": true,
        "API Access": true,
        "User Base": "200M+",
      },
    },
    {
      name: "Gemini",
      features: {
        "Daily Automated Tracking": true,
        "Citation Source Analysis": true,
        "Competitive Benchmarking": true,
        "Historical Trend Analysis": true,
        "Custom Prompt Tracking": true,
        "API Access": true,
        "User Base": "200M+",
      },
    },
  ],
  footer:
    "Each platform uses different training data, citation preferences, and response patterns. Comprehensive tracking across all platforms ensures you don't miss opportunities or competitive threats in any major AI search channel.",
};

// Extended FAQ Content (12 questions)
export const faqs: FAQItem[] = [
  {
    question: "What is SearchLens AI?",
    answer:
      "SearchLens AI is an AI search analytics platform that tracks your brand visibility, positioning, and sentiment across ChatGPT, Claude, Perplexity, and other AI platforms — like Google Search Console for AI search. We help you understand how AI models mention your brand and provide insights to optimize your presence.",
    category: "General",
  },
  {
    question: "Which AI platforms does SearchLens AI support?",
    answer:
      "We currently support ChatGPT, Claude, Perplexity, Google Gemini, and other major AI search platforms. We continuously add support for new AI models as they emerge and gain market share. Our platform is designed to scale with the evolving AI search landscape.",
    category: "General",
  },
  {
    question: "How does AI search tracking work?",
    answer:
      "SearchLens AI monitors how AI models respond to questions about your brand, products, and industry. We run automated queries across supported platforms, analyze responses for brand mentions, track citation sources, measure sentiment, and provide analytics to optimize your Generative Engine Optimization (GEO) strategy.",
    category: "Features",
  },
  {
    question: "Can I track my competitors on AI platforms?",
    answer:
      "Yes! SearchLens AI provides competitive intelligence features that let you benchmark your brand against competitors. Track their visibility in AI-generated responses, analyze their citation patterns, and identify opportunities where your brand can gain ground in AI search results.",
    category: "Features",
  },
  {
    question: "How often is brand tracking data updated?",
    answer:
      "We run automated tracking queries daily across all supported AI platforms. This ensures you have fresh data on your brand visibility, competitive positioning, and citation trends. Enterprise plans can access real-time tracking and custom scheduling for specific high-priority queries.",
    category: "Features",
  },
  {
    question: "What is GEO (Generative Engine Optimization)?",
    answer:
      "GEO is the practice of optimizing your content and online presence to improve visibility in AI-generated responses. It's the evolution of SEO for AI-powered search platforms like ChatGPT, Claude, and Perplexity. GEO focuses on creating citation-worthy content, earning authoritative backlinks, and structuring information for AI comprehension.",
    category: "Strategy",
  },
  {
    question: "How do I improve my brand's AI search visibility?",
    answer:
      "Focus on creating authoritative, citation-worthy content, earning quality backlinks from trusted sources, optimizing for structured data, and monitoring AI responses to understand how models interpret your industry. SearchLens AI provides specific, data-driven recommendations based on your analytics and competitive insights.",
    category: "Strategy",
  },
  {
    question: "Is there a free trial available?",
    answer:
      "Yes! We offer a free trial so you can explore the platform, set up your brand tracking, configure prompts, and see your initial visibility analytics before committing to a paid plan. No credit card required to start your trial.",
    category: "Pricing",
  },
  {
    question: "What metrics does SearchLens AI track?",
    answer:
      "We track brand mention frequency, citation sources and domains, sentiment analysis (positive, neutral, negative), competitive positioning, brand position in responses, prompt response rates, visibility trends over time, category leadership metrics, and share of voice across all AI platforms.",
    category: "Features",
  },
  {
    question: "How is this different from traditional SEO tools?",
    answer:
      "Traditional SEO tools track Google rankings and search traffic. SearchLens AI tracks how AI models respond to natural language queries — the future of search behavior. AI platforms don't show rankings; they synthesize information and mention specific brands in responses. We measure your presence in that new paradigm.",
    category: "General",
  },
  {
    question: "Can I export my tracking data?",
    answer:
      "Yes! All plans include data export capabilities in CSV and JSON formats for integration with your existing analytics and reporting tools. Enterprise plans get full API access for custom integrations, automated reporting, and programmatic data access.",
    category: "Features",
  },
  {
    question: "Do you offer enterprise plans?",
    answer:
      "Yes! Enterprise plans include custom tracking volumes, dedicated support, full API access, team collaboration features, advanced competitive intelligence, white-label reporting, and custom integrations. Contact our sales team for enterprise pricing and feature details.",
    category: "Pricing",
  },
];

// Final CTA Content
export const finalCTA: FinalCTAContent = {
  heading: "Start Tracking Your AI Search Visibility Today",
  subheading:
    "Join 500+ brands using SearchLens AI to monitor and optimize their presence across AI search platforms",
  description:
    "Don't let your competitors dominate AI-powered search results. Get complete visibility into how ChatGPT, Claude, Perplexity, and other AI platforms mention your brand. Start your free trial today and discover where you stand in the new era of AI search.",
  primaryCTA: {
    text: "Start Free Trial",
    href: "/signup",
  },
  secondaryCTA: {
    text: "Schedule Demo",
    href: "/signup",
  },
  features: [
    "Free trial — no credit card required",
    "Setup in under 5 minutes",
    "Track 4+ AI platforms",
    "Daily automated monitoring",
    "Competitive intelligence included",
    "Cancel anytime",
  ],
};

// Centralized export
export const homepageContent = {
  socialProofStats,
  whyAISearchMatters,
  howItWorksSteps,
  useCases,
  platformComparison,
  faqs,
  finalCTA,
};
