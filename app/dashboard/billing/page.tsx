'use client';

import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, CreditCard, Calendar, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function BillingPage() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);

  const handleManageBilling = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to open billing portal');
      }

      // Redirect to Stripe Customer Portal
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Billing portal error:', error);
      alert('Failed to open billing portal. Please try again.');
      setIsLoading(false);
    }
  };

  const isTrialActive = session?.user?.subscriptionStatus === 'TRIAL';
  const isSubscriptionActive = session?.user?.subscriptionStatus === 'ACTIVE';
  const hasExpired =
    session?.user?.subscriptionStatus === 'EXPIRED' ||
    session?.user?.subscriptionStatus === 'PAST_DUE';

  let daysLeft = 0;
  if (isTrialActive && session?.user?.trialEndsAt) {
    const trialEnd = new Date(session.user.trialEndsAt);
    const now = new Date();
    const diffTime = trialEnd.getTime() - now.getTime();
    daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Billing & Subscription</h1>

      <div className="space-y-6">
        {/* Current Plan Card */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">Current Plan</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Manage your subscription and billing information
              </p>
            </div>
            <CreditCard className="h-8 w-8 text-gray-400" />
          </div>

          <div className="space-y-4">
            {isTrialActive && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start">
                  <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-blue-900 dark:text-blue-100">
                      Free Trial
                    </p>
                    <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                      {daysLeft > 0
                        ? `${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining`
                        : 'Trial expired'}
                    </p>
                  </div>
                  <Link href="/dashboard/upgrade">
                    <Button variant="default" size="sm">
                      Upgrade Now
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {isSubscriptionActive && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-start">
                  <CreditCard className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900 dark:text-green-100">
                      Starter Plan - Active
                    </p>
                    <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                      Your subscription is active and all features are available
                    </p>
                  </div>
                </div>
              </div>
            )}

            {hasExpired && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-red-900 dark:text-red-100">
                      Subscription Expired
                    </p>
                    <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                      Upgrade to restore access to all features
                    </p>
                  </div>
                  <Link href="/dashboard/upgrade">
                    <Button variant="destructive" size="sm">
                      Renew Now
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Manage Subscription Card */}
        {isSubscriptionActive && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Manage Subscription</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Update your payment method, view invoices, or cancel your subscription
            </p>

            <Button
              onClick={handleManageBilling}
              disabled={isLoading}
              variant="outline"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                'Open Billing Portal'
              )}
            </Button>

            <p className="text-sm text-gray-500 dark:text-gray-500 mt-4">
              You&apos;ll be redirected to our secure billing portal powered by Stripe
            </p>
          </Card>
        )}

        {/* Features Card */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Plan Features</h2>
          <ul className="space-y-3">
            {[
              'Unlimited AI-powered brand tracking',
              'Track multiple competitors',
              'Real-time analytics and insights',
              'Automated prompt scheduling',
              'Multiple AI model support (OpenAI, Anthropic, Perplexity, Gemini)',
              'Citation and source tracking',
              'Email notifications',
              'Priority support',
            ].map((feature) => (
              <li key={feature} className="flex items-start">
                <span className="text-green-600 dark:text-green-400 mr-2">✓</span>
                <span className="text-gray-700 dark:text-gray-300">{feature}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Pricing Card */}
        {(isTrialActive || hasExpired) && (
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
            <h2 className="text-xl font-semibold mb-4">Ready to Upgrade?</h2>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Monthly</p>
                <p className="text-3xl font-bold mt-1">$49</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">per month</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg relative">
                <div className="absolute -top-2 -right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                  Save 17%
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Yearly</p>
                <p className="text-3xl font-bold mt-1">$490</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">per year</p>
              </div>
            </div>
            <Link href="/dashboard/upgrade">
              <Button className="w-full" size="lg">
                Upgrade Now
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}
