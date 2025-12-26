import Link from 'next/link';
import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo-config";

export const metadata: Metadata = constructMetadata({
  title: "Terms of Service - SearchLens AI",
  description: "Read SearchLens AI's terms of service to understand the rules and guidelines for using our AI search analytics platform.",
  canonicalUrl: "/terms",
  keywords: ["terms of service", "terms and conditions", "user agreement"],
});

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-4xl font-bold mb-6">Terms of Service</h1>
        <p className="text-sm text-gray-600 mb-8">
          Last updated: December 26, 2025
        </p>

        <div className="space-y-8 text-gray-700">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="mb-4">
              By accessing or using SearchLens AI (&quot;the Service&quot;), you agree to be bound by these
              Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, please do not use
              the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
            <p className="mb-4">
              SearchLens AI provides an AI-powered search analytics platform that helps businesses track
              their brand visibility, positioning, and sentiment across various AI search platforms including
              ChatGPT, Perplexity, Claude, and others.
            </p>
            <p className="mb-4">The Service includes:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Brand mention tracking across AI platforms</li>
              <li>Sentiment analysis and positioning insights</li>
              <li>Competitor analysis and comparison</li>
              <li>Analytics dashboards and reporting</li>
              <li>API integrations with third-party AI services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">3.1 Account Creation</h3>
            <p className="mb-4">
              To use certain features of the Service, you must create an account. You agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Provide accurate, current, and complete information</li>
              <li>Maintain and update your information to keep it accurate</li>
              <li>Maintain the security of your password</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Notify us immediately of any unauthorized access</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">3.2 Account Eligibility</h3>
            <p className="mb-4">
              You must be at least 18 years old and capable of forming a binding contract to use this Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Use of AI Services</h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">4.1 Third-Party AI Platforms</h3>
            <p className="mb-4">
              Our Service integrates with third-party AI platforms (OpenAI, Anthropic, Google, etc.). By
              using our Service, you acknowledge that:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Your data may be processed by these third-party AI services</li>
              <li>These services have their own terms of service and privacy policies</li>
              <li>We are not responsible for the accuracy or reliability of third-party AI outputs</li>
              <li>AI-generated insights are provided as-is and should not be the sole basis for business decisions</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">4.2 Data Accuracy</h3>
            <p className="mb-4">
              While we strive for accuracy, AI-generated analytics and insights may contain errors or
              inaccuracies. You are responsible for verifying any critical information before acting on it.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Acceptable Use Policy</h2>
            <p className="mb-4">You agree NOT to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Use the Service for any unlawful purpose</li>
              <li>Attempt to gain unauthorized access to any portion of the Service</li>
              <li>Use the Service to transmit viruses, malware, or harmful code</li>
              <li>Scrape, crawl, or use automated means to access the Service excessively</li>
              <li>Reverse engineer, decompile, or disassemble any part of the Service</li>
              <li>Resell or redistribute the Service without authorization</li>
              <li>Use the Service to harass, abuse, or harm others</li>
              <li>Violate any applicable laws or regulations</li>
              <li>Interfere with or disrupt the Service or servers</li>
              <li>Impersonate any person or entity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Intellectual Property</h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">6.1 Our Rights</h3>
            <p className="mb-4">
              The Service, including its software, design, text, graphics, and other content, is owned by
              SearchLens AI and is protected by copyright, trademark, and other intellectual property laws.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">6.2 Your Rights</h3>
            <p className="mb-4">
              You retain all rights to the data you input into the Service. By using the Service, you grant
              us a limited license to process your data solely for the purpose of providing the Service to you.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">6.3 Feedback</h3>
            <p className="mb-4">
              If you provide feedback or suggestions about the Service, we may use them without any
              obligation to you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Payment and Billing</h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">7.1 Subscription Plans</h3>
            <p className="mb-4">
              Certain features of the Service may require payment. By subscribing to a paid plan, you agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Pay all applicable fees as described in your plan</li>
              <li>Provide accurate and complete billing information</li>
              <li>Authorize us to charge your payment method</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">7.2 Billing Cycle</h3>
            <p className="mb-4">
              Subscriptions are billed on a recurring basis (monthly or annually) until cancelled.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">7.3 Cancellation and Refunds</h3>
            <p className="mb-4">
              You may cancel your subscription at any time. Cancellations take effect at the end of the
              current billing period. We do not provide refunds for partial months or years.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">7.4 Price Changes</h3>
            <p className="mb-4">
              We reserve the right to change our pricing with 30 days&apos; notice. Continued use of the
              Service after a price change constitutes acceptance of the new pricing.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Data Privacy and Security</h2>
            <p className="mb-4">
              Your use of the Service is also governed by our{' '}
              <Link href="/privacy-policy" className="text-blue-600 hover:underline">
                Privacy Policy
              </Link>
              , which describes how we collect, use, and protect your personal information.
            </p>
            <p className="mb-4">
              We implement reasonable security measures, but cannot guarantee absolute security. You are
              responsible for maintaining the confidentiality of your account credentials.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Service Availability</h2>
            <p className="mb-4">
              We strive to maintain high availability, but we do not guarantee that the Service will be
              uninterrupted or error-free. We reserve the right to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Modify or discontinue the Service at any time</li>
              <li>Perform maintenance with or without notice</li>
              <li>Limit access to certain features or regions</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Disclaimer of Warranties</h2>
            <p className="mb-4 uppercase font-semibold">
              The Service is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind,
              either express or implied, including but not limited to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Merchantability</li>
              <li>Fitness for a particular purpose</li>
              <li>Non-infringement</li>
              <li>Accuracy or reliability of results</li>
              <li>Uninterrupted or error-free operation</li>
            </ul>
            <p className="mb-4">
              AI-generated insights and analytics are provided for informational purposes only and should
              not be relied upon as the sole basis for any business decision.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Limitation of Liability</h2>
            <p className="mb-4 uppercase font-semibold">
              To the maximum extent permitted by law, SearchLens AI shall not be liable for any indirect,
              incidental, special, consequential, or punitive damages, including but not limited to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Loss of profits, revenue, or data</li>
              <li>Business interruption</li>
              <li>Loss of goodwill or reputation</li>
              <li>Cost of substitute services</li>
            </ul>
            <p className="mb-4">
              Our total liability for any claims arising from your use of the Service shall not exceed
              the amount you paid us in the 12 months preceding the claim.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Indemnification</h2>
            <p className="mb-4">
              You agree to indemnify and hold harmless SearchLens AI, its affiliates, and their respective
              officers, directors, employees, and agents from any claims, damages, losses, liabilities,
              and expenses (including attorneys&apos; fees) arising from:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Your use of the Service</li>
              <li>Your violation of these Terms</li>
              <li>Your violation of any rights of another party</li>
              <li>Your data or content submitted to the Service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Termination</h2>
            <p className="mb-4">
              We reserve the right to suspend or terminate your access to the Service at any time, with
              or without cause or notice, including for:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Violation of these Terms</li>
              <li>Fraudulent or illegal activity</li>
              <li>Extended periods of inactivity</li>
              <li>Non-payment of fees</li>
            </ul>
            <p className="mb-4">
              Upon termination, your right to use the Service will cease immediately. We may delete your
              data in accordance with our data retention policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. GDPR Compliance</h2>
            <p className="mb-4">
              For users in the European Economic Area, we process personal data in accordance with the GDPR.
              You have specific rights regarding your data as outlined in our{' '}
              <Link href="/privacy-policy" className="text-blue-600 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">15. Dispute Resolution</h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">15.1 Governing Law</h3>
            <p className="mb-4">
              These Terms shall be governed by and construed in accordance with the laws of [Your Jurisdiction],
              without regard to its conflict of law provisions.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">15.2 Arbitration</h3>
            <p className="mb-4">
              Any dispute arising from these Terms shall be resolved through binding arbitration, except
              where prohibited by law.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">15.3 Exceptions</h3>
            <p className="mb-4">
              Either party may seek injunctive relief in court for intellectual property infringement or
              unauthorized access to the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">16. Changes to Terms</h2>
            <p className="mb-4">
              We may update these Terms from time to time. We will notify you of material changes by:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Posting the updated Terms on this page</li>
              <li>Updating the &quot;Last updated&quot; date</li>
              <li>Sending you an email notification</li>
            </ul>
            <p className="mb-4">
              Your continued use of the Service after changes become effective constitutes acceptance of
              the updated Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">17. Miscellaneous</h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">17.1 Entire Agreement</h3>
            <p className="mb-4">
              These Terms, together with our Privacy Policy, constitute the entire agreement between you
              and SearchLens AI.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">17.2 Severability</h3>
            <p className="mb-4">
              If any provision of these Terms is found to be unenforceable, the remaining provisions will
              remain in full effect.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">17.3 Waiver</h3>
            <p className="mb-4">
              Our failure to enforce any right or provision of these Terms shall not constitute a waiver
              of that right or provision.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">17.4 Assignment</h3>
            <p className="mb-4">
              You may not assign or transfer these Terms without our prior written consent. We may assign
              these Terms at any time without notice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">18. Contact Information</h2>
            <p className="mb-4">
              If you have any questions about these Terms, please contact us at:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li><strong>Email:</strong> legal@searchlens.ai</li>
              <li><strong>Address:</strong> [Your Company Address]</li>
            </ul>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t text-center">
          <Link href="/" className="text-blue-600 hover:underline mr-6">
            Return to Home
          </Link>
          <Link href="/privacy-policy" className="text-blue-600 hover:underline">
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
