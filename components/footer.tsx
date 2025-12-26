import Link from 'next/link';
import { Search } from 'lucide-react';
import { CookieSettingsButton } from './cookie-settings-button';

export function Footer() {
  return (
    <footer className="container mx-auto px-4 py-8 mt-20 border-t border-gray-200">
      <div className="grid md:grid-cols-4 gap-8 mb-6">
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-5 w-5 text-blue-600" />
            <span className="font-semibold text-gray-900">SearchLens AI</span>
          </div>
          <p className="text-sm text-gray-600">
            Track your brand visibility and positioning across AI search platforms.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Resources</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/blog" className="text-sm text-gray-600 hover:text-gray-900">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/blog/what-is-geo-generative-engine-optimization" className="text-sm text-gray-600 hover:text-gray-900">
                What is GEO?
              </Link>
            </li>
            <li>
              <Link href="/blog/how-to-track-brand-mentions-ai-search" className="text-sm text-gray-600 hover:text-gray-900">
                Brand Tracking Guide
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Legal</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/privacy-policy" className="text-sm text-gray-600 hover:text-gray-900">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-sm text-gray-600 hover:text-gray-900">
                Terms of Service
              </Link>
            </li>
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Contact</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>support@searchlens.ai</li>
            <li>privacy@searchlens.ai</li>
          </ul>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-gray-600 text-sm">
        <div>
          © {new Date().getFullYear()} SearchLens AI. All rights reserved.
        </div>
        <div className="mt-2 sm:mt-0">
          GDPR Compliant | AI-Powered Analytics
        </div>
      </div>
    </footer>
  );
}
