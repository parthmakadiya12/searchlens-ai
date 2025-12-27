'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, Loader2 } from 'lucide-react';

interface Organization {
  subscriptionStatus: string;
  trialEndsAt: string | null;
}

export default function UpgradePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedInterval, setSelectedInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loadingOrg, setLoadingOrg] = useState(true);

  useEffect(() => {
    const fetchOrganization = async () => {
      try {
        const response = await fetch('/api/user/profile', {
          cache: 'no-store',
        });
        const data = await response.json();
        setOrganization(data.user.organization);
      } catch (error) {
        console.error('Error fetching organization:', error);
      } finally {
        setLoadingOrg(false);
      }
    };

    fetchOrganization();
  }, []);

  const isTrialExpired = organization?.trialEndsAt
    ? new Date(organization.trialEndsAt) < new Date()
    : false;

  const handleUpgrade = async () => {
    setIsLoading(true);

    try {
      const priceId =
        selectedInterval === 'monthly'
          ? process.env.NEXT_PUBLIC_STRIPE_STARTER_MONTHLY_PRICE_ID
          : process.env.NEXT_PUBLIC_STRIPE_STARTER_YEARLY_PRICE_ID;

      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId,
          billingInterval: selectedInterval,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      alert('Failed to start checkout. Please try again.');
      setIsLoading(false);
    }
  };

  if (loadingOrg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <Card className="max-w-2xl w-full p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {isTrialExpired ? 'Your trial has expired' : 'Upgrade to Starter Plan'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isTrialExpired
              ? 'Upgrade to continue tracking your brand presence and analyzing competitor insights'
              : 'Unlock unlimited features and take your brand tracking to the next level'}
          </p>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Starter Plan Features</h2>
          <ul className="space-y-3">
            {[
              'Unlimited AI-powered brand tracking',
              'Track multiple competitors',
              'Real-time analytics and insights',
              'Automated prompt scheduling',
              'Multiple AI model support',
              'Citation tracking',
              'Email notifications',
              'Priority support',
            ].map((feature) => (
              <li key={feature} className="flex items-start">
                <Check className="h-5 w-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-6">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setSelectedInterval('monthly')}
              className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                selectedInterval === 'monthly'
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="text-lg font-semibold">Monthly</div>
              <div className="text-2xl font-bold mt-1">$49</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">per month</div>
            </button>

            <button
              onClick={() => setSelectedInterval('yearly')}
              className={`flex-1 p-4 rounded-lg border-2 transition-all relative ${
                selectedInterval === 'yearly'
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="absolute -top-3 right-4 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                Save 17%
              </div>
              <div className="text-lg font-semibold">Yearly</div>
              <div className="text-2xl font-bold mt-1">$490</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">per year</div>
            </button>
          </div>

          <Button
            onClick={handleUpgrade}
            disabled={isLoading}
            className="w-full h-12 text-lg"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading...
              </>
            ) : (
              `Upgrade to ${selectedInterval === 'monthly' ? 'Monthly' : 'Yearly'} Plan`
            )}
          </Button>
        </div>

        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Secure payment powered by Stripe</p>
          <p className="mt-2">Cancel anytime, no questions asked</p>
        </div>
      </Card>
    </div>
  );
}
