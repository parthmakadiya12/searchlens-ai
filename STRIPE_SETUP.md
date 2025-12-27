# Stripe Payment Integration Setup Guide

This guide will walk you through setting up Stripe payments for your EchoLens AI platform.

## Overview

The platform includes:

- **30-day free trial** for all new signups
- **Trial expiration** with automatic feature blocking
- **Stripe checkout** for subscription payments
- **Automated email reminders** 3 days before trial expiry
- **Subscription management** via Stripe Customer Portal
- **Webhook integration** for real-time subscription updates

## 1. Create a Stripe Account

1. Go to [https://stripe.com](https://stripe.com) and sign up
2. Complete your business profile
3. You'll start in **Test Mode** (recommended for development)

## 2. Get Your API Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Copy your **Publishable key** (starts with `pk_test_...`)
3. Copy your **Secret key** (starts with `sk_test_...`)
4. Add them to your `.env` file:

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
```

## 3. Create Your Products and Prices

### Option A: Using Stripe Dashboard (Recommended)

1. Go to [Products](https://dashboard.stripe.com/products) in your Stripe Dashboard
2. Click "Add product"
3. Fill in:

   - **Name**: "SearchLens AI - Starter Plan"
   - **Description**: "Full access to all features"
   - **Pricing model**: Select "Recurring"

4. Create **Monthly price**:

   - **Price**: $49
   - **Billing period**: Monthly
   - Click "Add price"
   - Copy the Price ID (starts with `price_...`)

5. Click "Add another price" for the same product
6. Create **Yearly price**:

   - **Price**: $490 (17% discount)
   - **Billing period**: Yearly
   - Click "Add price"
   - Copy the Price ID (starts with `price_...`)

7. Add both Price IDs to your `.env`:

```env
NEXT_PUBLIC_STRIPE_STARTER_MONTHLY_PRICE_ID="price_1234..."
STRIPE_STARTER_MONTHLY_PRICE_ID="price_1234..."
NEXT_PUBLIC_STRIPE_STARTER_YEARLY_PRICE_ID="price_5678..."
STRIPE_STARTER_YEARLY_PRICE_ID="price_5678..."
```

### Option B: Using Stripe CLI (Advanced)

```bash
# Create the product
stripe products create \
  --name "EchoLens AI - Starter Plan" \
  --description "Full access to all features"

# Create monthly price (replace prod_xxx with your product ID)
stripe prices create \
  --product prod_xxx \
  --unit-amount 4900 \
  --currency usd \
  --recurring[interval]=month

# Create yearly price
stripe prices create \
  --product prod_xxx \
  --unit-amount 49000 \
  --currency usd \
  --recurring[interval]=year
```

## 4. Set Up Webhooks

Webhooks allow Stripe to notify your application when subscription events occur (payment succeeded, subscription cancelled, etc.).

### For Local Development:

1. Install [Stripe CLI](https://stripe.com/docs/stripe-cli):

   ```bash
   brew install stripe/stripe-cli/stripe
   ```

2. Login to Stripe CLI:

   ```bash
   stripe login
   ```

3. Forward webhooks to your local server:

   ```bash
   stripe listen --forward-to localhost:3000/api/billing/webhook
   ```

4. Copy the webhook signing secret (starts with `whsec_...`) and add to `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET="whsec_..."
   ```

### For Production:

1. Go to [Webhooks](https://dashboard.stripe.com/webhooks) in Stripe Dashboard
2. Click "Add endpoint"
3. Set **Endpoint URL**: `https://yourdomain.com/api/billing/webhook`
4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Click "Add endpoint"
6. Copy the **Signing secret** and add to your production environment variables

## 5. Configure Email Reminders

The platform automatically sends email reminders 3 days before trial expiry.

### Set Up Cron Job:

**Option A: Vercel Cron (Recommended for Vercel deployments)**

Create `vercel.json` in your project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/trial-reminders",
      "schedule": "0 10 * * *"
    }
  ]
}
```

This runs daily at 10:00 AM UTC.

**Option B: External Cron Service**

Use a service like [cron-job.org](https://cron-job.org) or [EasyCron](https://www.easycron.com):

1. Create a cron job to call: `https://yourdomain.com/api/cron/trial-reminders`
2. Set schedule: Daily at 10:00 AM
3. Add an `Authorization` header: `Bearer YOUR_CRON_SECRET`

Generate a cron secret:

```bash
openssl rand -base64 32
```

Add to `.env`:

```env
CRON_SECRET="your-generated-secret"
```

## 6. Test the Integration

### Test Checkout Flow:

1. Start your application
2. Sign up for a new account
3. Wait for trial to be created (30 days by default)
4. Navigate to `/dashboard/upgrade`
5. Click "Upgrade to Monthly Plan"
6. Use Stripe test card: `4242 4242 4242 4242`
   - Expiry: Any future date
   - CVC: Any 3 digits
   - ZIP: Any 5 digits

### Test Webhooks:

1. Complete a test checkout
2. Check your application logs for webhook events
3. Verify in database that organization's `subscriptionStatus` changed to `ACTIVE`

### Test Trial Expiration:

1. Manually update a test organization's `trialEndsAt` to yesterday:

   ```sql
   UPDATE "Organization"
   SET "trialEndsAt" = NOW() - INTERVAL '1 day'
   WHERE id = 'your-org-id';
   ```

2. Try to access dashboard - should redirect to `/dashboard/upgrade`

## 7. Go Live

When ready for production:

1. **Switch to Live Mode** in Stripe Dashboard
2. Get your **live API keys** (start with `pk_live_...` and `sk_live_...`)
3. Update your production environment variables with live keys
4. Set up production webhook endpoint
5. Test with real payment methods

## 8. Customer Portal (Optional but Recommended)

Enable Stripe Customer Portal for self-service subscription management:

1. Go to [Customer Portal settings](https://dashboard.stripe.com/settings/billing/portal)
2. Activate the portal
3. Configure allowed operations:
   - Update payment method
   - Cancel subscription
   - View invoices

Customers can access this via the billing management route we created:

```
POST /api/billing/portal
```

## Environment Variables Summary

Here's a complete list of required environment variables:

```env
# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_STARTER_MONTHLY_PRICE_ID="price_..."
STRIPE_STARTER_MONTHLY_PRICE_ID="price_..."
NEXT_PUBLIC_STRIPE_STARTER_YEARLY_PRICE_ID="price_..."
STRIPE_STARTER_YEARLY_PRICE_ID="price_..."

# Cron
CRON_SECRET="your-cron-secret"

# Email (already configured)
MAILTRAP_API_TOKEN="..."
MAILTRAP_FROM_EMAIL="noreply@yourdomain.com"
```

## Pricing Customization

To change pricing, update the values in:

- Stripe Dashboard (create new prices)
- `/lib/stripe.ts` (update `STRIPE_PLANS` object)
- `/app/dashboard/upgrade/page.tsx` (update UI display prices)

## Trial Period Customization

To change the trial period from 30 days:

1. Open `/app/api/auth/signup/route.ts`
2. Find this line:
   ```typescript
   trialEndsAt.setDate(trialEndsAt.getDate() + 30);
   ```
3. Change `30` to your desired number of days

To change when reminder emails are sent:

1. Open `/lib/trial-reminder.ts`
2. Find this section:
   ```typescript
   threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
   ```
3. Change `3` to your desired number of days before expiry

## Troubleshooting

### Webhooks not working:

- Check that `STRIPE_WEBHOOK_SECRET` is set correctly
- Verify webhook endpoint is publicly accessible
- Check application logs for webhook errors
- Test webhook with Stripe CLI: `stripe trigger checkout.session.completed`

### Trial not expiring:

- Verify `trialEndsAt` is set in database
- Check middleware is protecting routes correctly
- Ensure user session includes `subscriptionStatus` and `trialEndsAt`

### Emails not sending:

- Verify Mailtrap credentials are correct
- Check that cron job is running
- Test manually: `curl -X GET https://yourdomain.com/api/cron/trial-reminders -H "Authorization: Bearer YOUR_CRON_SECRET"`

## Support

For Stripe-specific issues, consult:

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Support](https://support.stripe.com)

For application issues, check the application logs and database state.
