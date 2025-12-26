import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo-config";

export const metadata: Metadata = constructMetadata({
  title: "Sign Up for SearchLens AI - Start Free Trial",
  description: "Create your SearchLens AI account and start tracking your brand's visibility across AI search platforms. Free trial available. No credit card required.",
  canonicalUrl: "/signup",
  keywords: [
    "AI analytics signup",
    "AI search tracking trial",
    "brand monitoring free trial",
  ],
});

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
