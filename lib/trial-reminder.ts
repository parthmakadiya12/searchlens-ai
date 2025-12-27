import { prisma } from '@/lib/prisma';
import { sendTrialReminderEmail } from '@/lib/email';

/**
 * Check for trials ending in 3 days and send reminder emails
 * This should be run daily via a cron job or background worker
 */
export async function sendTrialReminders(): Promise<void> {
  const now = new Date();
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  const fourDaysFromNow = new Date();
  fourDaysFromNow.setDate(fourDaysFromNow.getDate() + 4);

  try {
    // Find organizations with trials ending in ~3 days (between 3-4 days from now)
    const organizationsEndingSoon = await prisma.organization.findMany({
      where: {
        subscriptionStatus: 'TRIAL',
        trialEndsAt: {
          gte: threeDaysFromNow,
          lt: fourDaysFromNow,
        },
      },
      include: {
        users: {
          where: {
            role: 'OWNER', // Only email the owner
            emailVerified: true,
          },
          take: 1,
        },
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    for (const org of organizationsEndingSoon) {
      const owner = org.users[0];

      if (!owner || !org.trialEndsAt) {
        continue;
      }

      const daysLeft = Math.ceil(
        (org.trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      try {
        await sendTrialReminderEmail({
          to: owner.email,
          name: owner.name || owner.email.split('@')[0],
          daysLeft,
          upgradeUrl: `${appUrl}/dashboard/upgrade`,
        });

        console.log(`Trial reminder sent to ${owner.email} for org ${org.id}`);
      } catch (emailError) {
        console.error(`Failed to send trial reminder to ${owner.email}:`, emailError);
        // Continue to next organization even if one email fails
      }
    }

    console.log(`Trial reminder job completed. Sent ${organizationsEndingSoon.length} emails.`);
  } catch (error) {
    console.error('Error in trial reminder job:', error);
    throw error;
  }
}

/**
 * Mark expired trials as EXPIRED
 * This should be run daily via a cron job or background worker
 */
export async function markExpiredTrials(): Promise<void> {
  const now = new Date();

  try {
    const result = await prisma.organization.updateMany({
      where: {
        subscriptionStatus: 'TRIAL',
        trialEndsAt: {
          lt: now,
        },
      },
      data: {
        subscriptionStatus: 'EXPIRED',
      },
    });

    console.log(`Marked ${result.count} expired trials as EXPIRED`);
  } catch (error) {
    console.error('Error marking expired trials:', error);
    throw error;
  }
}

/**
 * Mark cancelled subscriptions as EXPIRED when their period ends
 * This should be run daily via a cron job or background worker
 */
export async function expireCancelledSubscriptions(): Promise<void> {
  const now = new Date();

  try {
    const result = await prisma.organization.updateMany({
      where: {
        subscriptionStatus: 'CANCELLED',
        currentPeriodEnd: {
          lt: now,
        },
      },
      data: {
        subscriptionStatus: 'EXPIRED',
        subscriptionTier: 'TRIAL',
        currentPeriodEnd: null,
      },
    });

    console.log(`Expired ${result.count} cancelled subscriptions that reached period end`);
  } catch (error) {
    console.error('Error expiring cancelled subscriptions:', error);
    throw error;
  }
}
