import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isAuthenticated = !!req.auth;
  const user = req.auth?.user;

  if (!isAuthenticated) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Allow access to billing and pricing pages regardless of trial status
  if (req.nextUrl.pathname.startsWith('/dashboard/billing') ||
      req.nextUrl.pathname.startsWith('/pricing')) {
    return NextResponse.next();
  }

  // Check trial expiration
  if (user?.subscriptionStatus === 'TRIAL' && user?.trialEndsAt) {
    const trialEndDate = new Date(user.trialEndsAt);
    const now = new Date();

    if (now > trialEndDate) {
      // Trial has expired - redirect to upgrade page
      if (!req.nextUrl.pathname.startsWith('/dashboard/upgrade')) {
        return NextResponse.redirect(new URL("/dashboard/upgrade", req.url));
      }
    }
  }

  // Check if subscription is cancelled - allow access until period ends
  if (user?.subscriptionStatus === 'CANCELLED') {
    // User cancelled but may still have access until currentPeriodEnd
    // This will be checked by the cron job and updated to EXPIRED when period ends
    // For now, allow access since they paid for this period
  }

  // Check if subscription is expired or past due
  if (user?.subscriptionStatus === 'EXPIRED' || user?.subscriptionStatus === 'PAST_DUE') {
    if (!req.nextUrl.pathname.startsWith('/dashboard/upgrade')) {
      return NextResponse.redirect(new URL("/dashboard/upgrade", req.url));
    }
  }

  return NextResponse.next();
});

// Protect all dashboard routes
export const config = {
  matcher: ["/dashboard/:path*", "/api/prompts/:path*", "/api/projects/:path*"],
};
