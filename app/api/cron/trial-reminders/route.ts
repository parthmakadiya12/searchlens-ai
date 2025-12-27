import { NextResponse } from 'next/server';
import { sendTrialReminders, markExpiredTrials, expireCancelledSubscriptions } from '@/lib/trial-reminder';

export async function GET(req: Request) {
  try {
    // Verify the request is coming from a trusted source
    // In production, use Vercel Cron secret or similar
    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Run all subscription management jobs
    await Promise.all([
      sendTrialReminders(),
      markExpiredTrials(),
      expireCancelledSubscriptions(),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Subscription management jobs completed successfully',
    });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { error: 'Failed to run subscription management jobs' },
      { status: 500 }
    );
  }
}
