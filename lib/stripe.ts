import Stripe from 'stripe';

// Allow missing key during build time, but will throw at runtime if actually used
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder';

export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2025-12-15.clover',
  typescript: true,
});

// Runtime check - will throw when stripe is actually used if key is missing
export function ensureStripeConfigured() {
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'sk_test_placeholder') {
    throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
  }
}

// Stripe pricing configuration
export const STRIPE_PLANS = {
  STARTER: {
    name: 'Starter Plan',
    description: 'Full access to all features',
    monthly: {
      priceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID || '',
      amount: 4900, // $49/month in cents
    },
    yearly: {
      priceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID || '',
      amount: 49000, // $490/year in cents (save ~17%)
    },
  },
} as const;

export async function createStripeCustomer(params: {
  email: string;
  name?: string | null;
  orgId: string;
}): Promise<Stripe.Customer> {
  const customer = await stripe.customers.create({
    email: params.email,
    name: params.name || undefined,
    metadata: {
      orgId: params.orgId,
    },
  });

  return customer;
}

export async function createCheckoutSession(params: {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  orgId: string;
}): Promise<Stripe.Checkout.Session> {
  const session = await stripe.checkout.sessions.create({
    customer: params.customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: params.priceId,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: {
      orgId: params.orgId,
    },
  });

  return session;
}

export async function createBillingPortalSession(params: {
  customerId: string;
  returnUrl: string;
}): Promise<Stripe.BillingPortal.Session> {
  const session = await stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  });

  return session;
}

export async function cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  const subscription = await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });

  return subscription;
}

export async function getSubscription(subscriptionId: string): Promise<Stripe.Subscription | null> {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Error retrieving subscription:', error);
    return null;
  }
}
