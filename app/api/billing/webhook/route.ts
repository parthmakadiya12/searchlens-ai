import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = (await headers()).get('stripe-signature');

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET is not set');
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(session);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log(`[Webhook] Processing ${event.type}, subscription: ${subscription.id}, cancel_at_period_end: ${subscription.cancel_at_period_end}`);
        await handleSubscriptionUpdate(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log(`[Webhook] Processing customer.subscription.deleted, subscription: ${subscription.id}`);
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log(`[Webhook] Processing invoice.payment_succeeded`);
        await handleInvoicePaymentSucceeded(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log(`[Webhook] Processing invoice.payment_failed`);
        await handleInvoicePaymentFailed(invoice);
        break;
      }

      default:
        console.log(`[Webhook] Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const orgId = session.metadata?.orgId;

  if (!orgId) {
    console.error('No orgId in checkout session metadata');
    return;
  }

  const subscriptionId = session.subscription as string;
  const customerId = session.customer as string;

  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const currentPeriodEnd = (subscription as any).current_period_end;

    await prisma.organization.update({
      where: { id: orgId },
      data: {
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        stripePriceId: subscription.items.data[0].price.id,
        subscriptionStatus: 'ACTIVE',
        subscriptionTier: 'STARTER',
        currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd * 1000) : null,
      },
    });

    console.log(`Subscription activated for organization: ${orgId}`);
  }
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const organization = await prisma.organization.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`);
    return;
  }

  const status = subscription.status;
  const cancelAtPeriodEnd = subscription.cancel_at_period_end;
  const cancelAt = subscription.cancel_at; // Unix timestamp when subscription will be cancelled
  let subscriptionStatus: 'ACTIVE' | 'CANCELLED' | 'PAST_DUE' | 'EXPIRED' | 'TRIAL' = 'TRIAL';

  // Handle graceful cancellation (cancel at period end OR cancel_at is set)
  if (status === 'active' && (cancelAtPeriodEnd || cancelAt)) {
    // User cancelled but still has access until currentPeriodEnd or cancel_at date
    subscriptionStatus = 'CANCELLED';
    console.log(`Subscription set to cancel at ${cancelAt ? new Date(cancelAt * 1000).toISOString() : 'period end'} for organization: ${organization.id}`);
  } else if (status === 'active') {
    subscriptionStatus = 'ACTIVE';
  } else if (status === 'canceled' || status === 'unpaid') {
    subscriptionStatus = 'EXPIRED';
  } else if (status === 'past_due') {
    subscriptionStatus = 'PAST_DUE';
  }

  const currentPeriodEnd = (subscription as any).current_period_end;

  await prisma.organization.update({
    where: { id: organization.id },
    data: {
      stripeSubscriptionId: subscription.id,
      stripePriceId: subscription.items.data[0].price.id,
      subscriptionStatus,
      subscriptionTier: (subscriptionStatus === 'ACTIVE' || subscriptionStatus === 'CANCELLED') ? 'STARTER' : organization.subscriptionTier,
      currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd * 1000) : null,
    },
  });

  console.log(`Subscription updated for organization: ${organization.id}, status: ${subscriptionStatus}, cancel_at_period_end: ${cancelAtPeriodEnd}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const organization = await prisma.organization.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`);
    return;
  }

  await prisma.organization.update({
    where: { id: organization.id },
    data: {
      subscriptionStatus: 'EXPIRED',
      subscriptionTier: 'TRIAL',
      currentPeriodEnd: null,
    },
  });

  console.log(`Subscription cancelled for organization: ${organization.id}`);
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;
  const subscriptionId = (invoice as any).subscription as string | null;

  if (!subscriptionId) return;

  const organization = await prisma.organization.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`);
    return;
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const currentPeriodEnd = (subscription as any).current_period_end;

  await prisma.organization.update({
    where: { id: organization.id },
    data: {
      subscriptionStatus: 'ACTIVE',
      currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd * 1000) : null,
    },
  });

  console.log(`Payment succeeded for organization: ${organization.id}`);
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const organization = await prisma.organization.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`);
    return;
  }

  await prisma.organization.update({
    where: { id: organization.id },
    data: {
      subscriptionStatus: 'PAST_DUE',
    },
  });

  console.log(`Payment failed for organization: ${organization.id}`);
}
