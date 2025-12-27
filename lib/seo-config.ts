import { Metadata } from "next";

// For production builds on Railway, always use the production URL
// For local development, allow override via NEXT_PUBLIC_APP_URL
const getBaseUrl = (): string => {
  const nodeEnv = process.env.NODE_ENV;
  const publicUrl = process.env.NEXT_PUBLIC_APP_URL;

  console.log(`[SEO Config Init] NODE_ENV="${nodeEnv}", NEXT_PUBLIC_APP_URL="${publicUrl}"`);

  if (nodeEnv === "production") {
    console.log(`[SEO Config Init] Using production URL: https://searchlens.tech`);
    return "https://searchlens.tech";
  }

  const url = publicUrl || "http://localhost:3000";
  console.log(`[SEO Config Init] Using development URL: ${url}`);
  return url;
};

export const baseUrl = getBaseUrl();
console.log(`[SEO Config] Final baseUrl: "${baseUrl}"`);

export const siteConfig = {
  name: "SearchLens AI",
  title: "SearchLens AI - AI Search Analytics & Brand Tracking",
  description:
    "Track your brand visibility, positioning, and sentiment across AI search platforms like ChatGPT, Claude, and Perplexity. The Google Search Console for AI.",
  url: baseUrl,
  ogImage: `${baseUrl}/og-image.svg`,
  logo: `${baseUrl}/icon.svg`,
  twitterHandle: "@searchlensai", // Update with your actual Twitter handle
  keywords: [
    "AI search analytics",
    "brand tracking",
    "AI visibility",
    "ChatGPT analytics",
    "Claude AI tracking",
    "Perplexity analytics",
    "AI search console",
    "AI brand monitoring",
    "generative AI analytics",
    "LLM analytics",
    "AI citation tracking",
    "AI search optimization",
    "ASO - AI Search Optimization",
    "GEO - Generative Engine Optimization",
    "AI brand awareness",
    "competitor AI tracking",
  ],
  authors: [
    {
      name: "SearchLens AI",
      url: baseUrl,
    },
  ],
  creator: "SearchLens AI",
  publisher: "SearchLens AI",
  category: "SaaS",
};

export function constructMetadata({
  title = siteConfig.title,
  description = siteConfig.description,
  image = siteConfig.ogImage,
  icons = {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.svg", type: "image/svg+xml" }
    ],
    apple: "/icon.svg",
  },
  noIndex = false,
  keywords,
  canonicalUrl,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
}: {
  title?: string;
  description?: string;
  image?: string;
  icons?: any;
  noIndex?: boolean;
  keywords?: string[];
  canonicalUrl?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
} = {}): Metadata {
  // Ensure baseUrl is valid before creating URL object
  const safeBaseUrl = baseUrl || "https://searchlens.tech";
  let metadataBase: URL;
  try {
    metadataBase = new URL(safeBaseUrl);
  } catch (error) {
    console.error(`Invalid baseUrl: "${safeBaseUrl}", using fallback`);
    metadataBase = new URL("https://searchlens.tech");
  }
  const fullTitle =
    title === siteConfig.title ? title : `${title} | ${siteConfig.name}`;
  const allKeywords = keywords
    ? [...siteConfig.keywords, ...keywords]
    : siteConfig.keywords;

  const metadata: Metadata = {
    metadataBase,
    title: fullTitle,
    description,
    keywords: allKeywords,
    authors: authors
      ? authors.map((author) => ({ name: author }))
      : siteConfig.authors,
    creator: siteConfig.creator,
    publisher: siteConfig.publisher,
    category: siteConfig.category,
    openGraph: {
      type,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
      locale: "en_US",
      url: canonicalUrl || baseUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    icons,
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };

  // Add canonical URL if provided
  if (canonicalUrl) {
    metadata.alternates = {
      canonical: canonicalUrl,
    };
  }

  // Add article-specific metadata for blog posts
  if (type === "article" && (publishedTime || modifiedTime)) {
    metadata.openGraph = {
      ...metadata.openGraph,
      type: "article",
      publishedTime,
      modifiedTime,
      authors: authors || [siteConfig.creator],
    };
  }

  return metadata;
}

// JSON-LD Structured Data Generators
export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    applicationCategory: "BusinessApplication",
    description: siteConfig.description,
    url: baseUrl,
    logo: siteConfig.logo,
    sameAs: [
      // Add your social media URLs here
      // 'https://twitter.com/searchlensai',
      // 'https://linkedin.com/company/searchlensai',
    ],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free trial available",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5",
      ratingCount: "1",
    },
  };
}

export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: baseUrl,
    description: siteConfig.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/blog?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${baseUrl}${item.url}`,
    })),
  };
}

export function generateArticleSchema({
  title,
  description,
  image,
  datePublished,
  dateModified,
  authorName = siteConfig.creator,
  url,
}: {
  title: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image,
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      "@type": "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: siteConfig.logo,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };
}

export function generateFAQSchema(
  faqs: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
