'use client';

import { useSession } from 'next-auth/react';
import { AlertCircle, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export function TrialBanner() {
  const { data: session } = useSession();
  const [dismissed, setDismissed] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    if (session?.user?.subscriptionStatus === 'TRIAL' && session?.user?.trialEndsAt) {
      const trialEnd = new Date(session.user.trialEndsAt);
      const now = new Date();
      const diffTime = trialEnd.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setDaysLeft(diffDays);
    }
  }, [session]);

  // Don't show banner if:
  // - User dismissed it
  // - User has an active subscription
  // - User is not on trial
  // - Trial has expired (middleware will redirect)
  if (
    dismissed ||
    session?.user?.subscriptionStatus !== 'TRIAL' ||
    daysLeft === null ||
    daysLeft <= 0
  ) {
    return null;
  }

  // Determine urgency level
  const isUrgent = daysLeft <= 3;
  const isWarning = daysLeft <= 7;

  const bgColor = isUrgent
    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
    : isWarning
    ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
    : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';

  const textColor = isUrgent
    ? 'text-red-900 dark:text-red-100'
    : isWarning
    ? 'text-yellow-900 dark:text-yellow-100'
    : 'text-blue-900 dark:text-blue-100';

  const iconColor = isUrgent
    ? 'text-red-600 dark:text-red-400'
    : isWarning
    ? 'text-yellow-600 dark:text-yellow-400'
    : 'text-blue-600 dark:text-blue-400';

  return (
    <div className={`border rounded-lg p-4 mb-6 ${bgColor}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start flex-1">
          <AlertCircle className={`h-5 w-5 ${iconColor} mt-0.5 mr-3 flex-shrink-0`} />
          <div className="flex-1">
            <p className={`font-semibold ${textColor}`}>
              {daysLeft === 1
                ? 'Your trial ends tomorrow'
                : `${daysLeft} days left in your trial`}
            </p>
            <p className={`text-sm mt-1 ${textColor} opacity-90`}>
              Upgrade now to continue tracking your brand presence and competitor insights
              without interruption.
            </p>
            <Link
              href="/dashboard/upgrade"
              className={`inline-block mt-3 px-4 py-2 rounded-md font-medium transition-colors ${
                isUrgent
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : isWarning
                  ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              Upgrade Now
            </Link>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className={`ml-4 p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 ${textColor}`}
          aria-label="Dismiss banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
