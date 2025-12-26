import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo-config";

export const metadata: Metadata = constructMetadata({
  title: "Login to SearchLens AI",
  description: "Sign in to your SearchLens AI account to track your brand visibility across ChatGPT, Claude, Perplexity, and other AI search platforms.",
  canonicalUrl: "/login",
  noIndex: true, // Don't index login pages
});

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
