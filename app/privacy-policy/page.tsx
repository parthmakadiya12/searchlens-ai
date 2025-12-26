import Link from "next/link";
import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo-config";

export const metadata: Metadata = constructMetadata({
  title: "Privacy Policy - SearchLens AI",
  description: "Read SearchLens AI's privacy policy to understand how we collect, use, and protect your data. GDPR and CCPA compliant.",
  canonicalUrl: "/privacy-policy",
  keywords: ["privacy policy", "data protection", "GDPR", "CCPA"],
});

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-4xl font-bold mb-6">Privacy Policy</h1>
        <p className="text-sm text-gray-600 mb-8">
          Last updated: December 26, 2025
        </p>

        <div className="space-y-8 text-gray-700">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p className="mb-4">
              Welcome to SearchLens AI (&quot;we&quot;, &quot;our&quot;, or
              &quot;us&quot;). We are committed to protecting your personal data
              and respecting your privacy. This Privacy Policy explains how we
              collect, use, disclose, and safeguard your information when you
              use our AI-powered search analytics platform.
            </p>
            <p className="mb-4">
              This policy complies with the EU General Data Protection
              Regulation (GDPR), the California Consumer Privacy Act (CCPA), and
              other applicable data protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Data Controller</h2>
            <p className="mb-4">
              For the purposes of the GDPR, the data controller is SearchLens
              AI. If you have any questions about this privacy policy or our
              data practices, please contact us at:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Email: privacy@searchlens.ai</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              3. Information We Collect
            </h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              3.1 Personal Information
            </h3>
            <p className="mb-4">
              We collect the following personal information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                <strong>Account Information:</strong> Name, email address,
                password (encrypted)
              </li>
              <li>
                <strong>Profile Information:</strong> Company name, job title,
                preferences
              </li>
              <li>
                <strong>Usage Data:</strong> IP address, browser type, device
                information, pages visited
              </li>
              <li>
                <strong>Communication Data:</strong> Support tickets, emails,
                feedback
              </li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              3.2 Analytics Data
            </h3>
            <p className="mb-4">
              When you use our service to track brand mentions and analytics:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Search queries you configure</li>
              <li>Brand names and competitor information you provide</li>
              <li>AI-generated search results and analysis</li>
              <li>Project settings and configurations</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              3.3 Cookies and Tracking Technologies
            </h3>
            <p className="mb-4">We use the following types of cookies:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>
                <strong>Strictly Necessary:</strong> Required for authentication
                and core functionality
              </li>
              <li>
                <strong>Functional:</strong> Remember your preferences and
                settings
              </li>
              <li>
                <strong>Analytics:</strong> Help us understand how you use our
                service
              </li>
              <li>
                <strong>Marketing:</strong> Track effectiveness of our marketing
                campaigns
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              4. AI Data Processing
            </h2>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              4.1 How We Use AI
            </h3>
            <p className="mb-4">
              Our platform uses artificial intelligence to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                Analyze search results from AI platforms (ChatGPT, Perplexity,
                Claude, etc.)
              </li>
              <li>Extract brand mentions, sentiment, and positioning data</li>
              <li>Generate analytics insights and recommendations</li>
              <li>Process and categorize competitor information</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              4.2 Third-Party AI Services
            </h3>
            <p className="mb-4">
              We use the following third-party AI services, each with their own
              privacy policies:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                <strong>OpenAI (GPT models):</strong> For natural language
                processing and analysis
              </li>
              <li>
                <strong>Anthropic (Claude):</strong> For advanced text analysis
                and insights
              </li>
              <li>
                <strong>Google (Gemini):</strong> For search result analysis
              </li>
              <li>
                <strong>Tavily API:</strong> For search result aggregation
              </li>
            </ul>
            <p className="mb-4">
              Your data may be processed by these AI providers in accordance
              with their privacy policies. We have data processing agreements in
              place to ensure GDPR compliance.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              4.3 Automated Decision-Making
            </h3>
            <p className="mb-4">
              We use automated systems to analyze search results and generate
              insights. You have the right to request human review of any
              automated decisions that significantly affect you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              5. Legal Basis for Processing (GDPR)
            </h2>
            <p className="mb-4">
              We process your personal data under the following legal bases:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>
                <strong>Contract Performance:</strong> To provide our services
                to you
              </li>
              <li>
                <strong>Consent:</strong> For marketing communications and
                optional cookies
              </li>
              <li>
                <strong>Legitimate Interests:</strong> To improve our service
                and prevent fraud
              </li>
              <li>
                <strong>Legal Obligation:</strong> To comply with applicable
                laws and regulations
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              6. How We Use Your Information
            </h2>
            <p className="mb-4">We use your information to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Provide, maintain, and improve our services</li>
              <li>Process your search analytics requests</li>
              <li>Send you technical notices and support messages</li>
              <li>Respond to your comments and questions</li>
              <li>Analyze usage patterns and trends</li>
              <li>Detect and prevent fraud or abuse</li>
              <li>Comply with legal obligations</li>
              <li>Send marketing communications (with your consent)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              7. Data Sharing and Disclosure
            </h2>
            <p className="mb-4">We may share your information with:</p>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              7.1 Service Providers
            </h3>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Cloud hosting providers (e.g., AWS, Railway)</li>
              <li>AI service providers (OpenAI, Anthropic, Google)</li>
              <li>Analytics providers</li>
              <li>Email service providers</li>
              <li>Payment processors</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              7.2 Legal Requirements
            </h3>
            <p className="mb-4">
              We may disclose your information if required by law or in response
              to valid requests by public authorities.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-4">
              7.3 Business Transfers
            </h3>
            <p className="mb-4">
              In the event of a merger, acquisition, or sale of assets, your
              data may be transferred to the acquiring entity.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              8. International Data Transfers
            </h2>
            <p className="mb-4">
              Your data may be transferred to and processed in countries outside
              your country of residence, including the United States. We ensure
              appropriate safeguards are in place through:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>
                Standard Contractual Clauses (SCCs) approved by the European
                Commission
              </li>
              <li>Data Processing Agreements with third-party processors</li>
              <li>Adequacy decisions where applicable</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Data Retention</h2>
            <p className="mb-4">
              We retain your personal data for as long as necessary to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Provide our services to you</li>
              <li>
                Comply with legal obligations (typically 7 years for financial
                records)
              </li>
              <li>Resolve disputes and enforce our agreements</li>
            </ul>
            <p className="mb-4">
              When you delete your account, we will delete or anonymize your
              personal data within 30 days, except where we are legally required
              to retain it.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              10. Your Rights Under GDPR
            </h2>
            <p className="mb-4">
              If you are in the European Economic Area, you have the following
              rights:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                <strong>Right to Access:</strong> Request a copy of your
                personal data
              </li>
              <li>
                <strong>Right to Rectification:</strong> Correct inaccurate or
                incomplete data
              </li>
              <li>
                <strong>Right to Erasure:</strong> Request deletion of your data
                (&quot;right to be forgotten&quot;)
              </li>
              <li>
                <strong>Right to Restriction:</strong> Limit how we use your
                data
              </li>
              <li>
                <strong>Right to Data Portability:</strong> Receive your data in
                a portable format
              </li>
              <li>
                <strong>Right to Object:</strong> Object to processing based on
                legitimate interests
              </li>
              <li>
                <strong>Right to Withdraw Consent:</strong> Withdraw consent at
                any time
              </li>
              <li>
                <strong>Right to Lodge a Complaint:</strong> File a complaint
                with your supervisory authority
              </li>
            </ul>
            <p className="mb-4">
              To exercise these rights, please contact us at
              privacy@searchlens.ai. We will respond within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              11. Your California Privacy Rights (CCPA)
            </h2>
            <p className="mb-4">
              If you are a California resident, you have additional rights under
              the CCPA:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                Right to know what personal information is collected, used,
                shared, or sold
              </li>
              <li>Right to delete personal information</li>
              <li>
                Right to opt-out of the sale of personal information (we do not
                sell your data)
              </li>
              <li>Right to non-discrimination for exercising your rights</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Data Security</h2>
            <p className="mb-4">
              We implement appropriate technical and organizational measures to
              protect your data:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Encryption of data in transit (TLS/SSL) and at rest</li>
              <li>Regular security audits and vulnerability assessments</li>
              <li>Access controls and authentication mechanisms</li>
              <li>Employee training on data protection</li>
              <li>Incident response procedures</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              13. Children&apos;s Privacy
            </h2>
            <p className="mb-4">
              Our service is not intended for children under 16 years of age. We
              do not knowingly collect personal information from children. If
              you believe we have collected information from a child, please
              contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              14. Cookie Management
            </h2>
            <p className="mb-4">
              You can manage your cookie preferences at any time by:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                Clicking the &quot;Cookie Settings&quot; link in the footer
              </li>
              <li>
                Adjusting your browser settings to block or delete cookies
              </li>
              <li>Using browser extensions that block tracking</li>
            </ul>
            <p className="mb-4">
              Note that disabling certain cookies may affect the functionality
              of our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              15. Changes to This Policy
            </h2>
            <p className="mb-4">
              We may update this Privacy Policy from time to time. We will
              notify you of any material changes by:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Posting the new policy on this page</li>
              <li>Updating the &quot;Last updated&quot; date</li>
              <li>
                Sending you an email notification (for significant changes)
              </li>
            </ul>
            <p className="mb-4">
              Your continued use of our service after changes become effective
              constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">16. Contact Us</h2>
            <p className="mb-4">
              If you have any questions about this Privacy Policy or our data
              practices, please contact:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>
                <strong>Email:</strong> privacy@searchlens.ai
              </li>
              <li>
                <strong>Data Protection Officer:</strong> dpo@searchlens.ai
              </li>
            </ul>
            <p className="mb-4">
              For EU residents, you can also contact your local data protection
              authority.
            </p>
          </section>

          <section className="border-t pt-6 mt-8">
            <h2 className="text-2xl font-semibold mb-4">
              Supervisory Authority
            </h2>
            <p className="mb-4">
              If you are located in the European Economic Area and believe we
              have not addressed your concerns, you have the right to lodge a
              complaint with your local supervisory authority.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t text-center">
          <Link href="/" className="text-blue-600 hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
