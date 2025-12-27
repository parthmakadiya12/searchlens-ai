# Quick Start Checklist - Stripe Integration

Use this checklist to get your payment system up and running.

## Prerequisites ✅

- [x] Stripe packages installed
- [x] Database schema updated
- [x] Code implementation complete
- [x] Build passing

## Setup Steps

### 1. Create Stripe Account

- [ ] Go to [stripe.com](https://stripe.com) and sign up
- [ ] Verify your email
- [ ] Complete business profile (can skip for testing)
- [ ] Stay in **Test Mode** for now

### 2. Get API Keys

- [ ] Go to [Dashboard → API Keys](https://dashboard.stripe.com/apikeys)
- [ ] Copy **Publishable key** (pk*test*...)
- [ ] Click "Reveal test key" and copy **Secret key** (sk*test*...)
- [ ] Add to your `.env` file:
  ```env
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
  STRIPE_SECRET_KEY="sk_test_..."
  ```

### 3. Create Products & Prices

- [ ] Go to [Dashboard → Products](https://dashboard.stripe.com/products)
- [ ] Click "Add product"
- [ ] Name: "SearchLens AI - Starter Plan"
- [ ] Create **Monthly price**: $49
- [ ] Copy Price ID → add to `.env` as `NEXT_PUBLIC_STRIPE_STARTER_MONTHLY_PRICE_ID` and `STRIPE_STARTER_MONTHLY_PRICE_ID`
- [ ] Click "Add another price"
- [ ] Create **Yearly price**: $490
- [ ] Copy Price ID → add to `.env` as `NEXT_PUBLIC_STRIPE_STARTER_YEARLY_PRICE_ID` and `STRIPE_STARTER_YEARLY_PRICE_ID`

### 4. Set Up Webhooks (Local Development)

- [ ] Install Stripe CLI: `brew install stripe/stripe-cli/stripe`
- [ ] Login: `stripe login`
- [ ] Start webhook forwarding: `stripe listen --forward-to localhost:3000/api/billing/webhook`
- [ ] Copy the webhook signing secret (whsec\_...)
- [ ] Add to `.env`: `STRIPE_WEBHOOK_SECRET="whsec_..."`
- [ ] Keep this terminal running while testing

### 5. Configure Other Environment Variables

- [ ] Generate cron secret: `openssl rand -base64 32`
- [ ] Add to `.env`: `CRON_SECRET="your-generated-secret"`
- [ ] Verify all other vars are set (DATABASE_URL, NEXTAUTH_SECRET, etc.)

### 6. Test Locally

- [ ] Start your app: `npm run dev`
- [ ] Sign up for a new account
- [ ] Check database: verify `trialEndsAt` is 30 days from now
- [ ] Go to `/dashboard/upgrade`
- [ ] Click "Upgrade to Monthly Plan"
- [ ] Use test card: `4242 4242 4242 4242`, any future date, any CVC
- [ ] Complete checkout
- [ ] Verify redirect back to dashboard
- [ ] Check database: `subscriptionStatus` should be `ACTIVE`
- [ ] Check webhook terminal: should see `checkout.session.completed` event

### 7. Test Trial Expiration

- [ ] In database, manually set `trialEndsAt` to yesterday:
  ```sql
  UPDATE "Organization"
  SET "trialEndsAt" = NOW() - INTERVAL '1 day'
  WHERE id = 'your-org-id';
  ```
- [ ] Refresh dashboard
- [ ] Should redirect to `/dashboard/upgrade`
- [ ] Complete payment to restore access

### 8. Test Email Reminders (Optional)

- [ ] Set `trialEndsAt` to 3 days from now in database
- [ ] Call cron endpoint:
  ```bash
  curl -X GET http://localhost:3000/api/cron/trial-reminders \
    -H "Authorization: Bearer YOUR_CRON_SECRET"
  ```
- [ ] Check email inbox (Mailtrap) for reminder email

## Production Deployment

### 1. Switch to Live Mode

- [ ] In Stripe Dashboard, toggle from Test to **Live**
- [ ] Get live API keys (pk*live*..., sk*live*...)
- [ ] Create live products/prices (same as test)
- [ ] Update production env vars with live keys

### 2. Set Up Production Webhooks

- [ ] Go to [Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
- [ ] Click "Add endpoint"
- [ ] URL: `https://yourdomain.com/api/billing/webhook`
- [ ] Select events:
  - [ ] `checkout.session.completed`
  - [ ] `customer.subscription.created`
  - [ ] `customer.subscription.updated`
  - [ ] `customer.subscription.deleted`
  - [ ] `invoice.payment_succeeded`
  - [ ] `invoice.payment_failed`
- [ ] Copy webhook signing secret
- [ ] Add to production env vars: `STRIPE_WEBHOOK_SECRET`

### 3. Set Up Cron Jobs

**Option A: Vercel Cron (if deploying to Vercel)**

- [ ] Create `vercel.json` in project root:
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

**Option B: External Cron Service**

- [ ] Sign up for [cron-job.org](https://cron-job.org) or similar
- [ ] Create cron job:
  - URL: `https://yourdomain.com/api/cron/trial-reminders`
  - Schedule: Daily at 10:00 AM
  - Header: `Authorization: Bearer YOUR_CRON_SECRET`

### 4. Final Production Test

- [ ] Create test account in production
- [ ] Verify trial dates
- [ ] Complete real purchase (then refund if testing)
- [ ] Verify webhooks working
- [ ] Wait 1 day, verify cron job ran (check logs)

## Environment Variables Checklist

Make sure all these are set:

```env
# App
NEXT_PUBLIC_APP_URL="https://yourdomain.com"

# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="..."

# Email
MAILTRAP_HOST="live.smtp.mailtrap.io"
MAILTRAP_PORT="587"
MAILTRAP_API_TOKEN="..."
MAILTRAP_FROM_EMAIL="noreply@yourdomain.com"

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_STARTER_MONTHLY_PRICE_ID="price_..."
STRIPE_STARTER_MONTHLY_PRICE_ID="price_..."
NEXT_PUBLIC_STRIPE_STARTER_YEARLY_PRICE_ID="price_..."
STRIPE_STARTER_YEARLY_PRICE_ID="price_..."

# Cron
CRON_SECRET="..."

# Other
REDIS_URL="redis://..."
ENCRYPTION_KEY="..."
TAVILY_API_KEY="..."
```

## Troubleshooting

### Build failing

- Make sure `STRIPE_SECRET_KEY` can be missing during build (code handles this)
- Check TypeScript errors: `npx tsc --noEmit`

### Webhooks not working

- Verify webhook secret is correct
- Check Stripe Dashboard → Webhooks for errors
- Review application logs
- Test with Stripe CLI: `stripe trigger checkout.session.completed`

### Trial not expiring

- Check `trialEndsAt` in database
- Verify middleware is running
- Check session includes `subscriptionStatus`

### Email not sending

- Verify Mailtrap credentials
- Test cron endpoint manually
- Check application logs

## Success Indicators

You'll know it's working when:

- ✅ New users automatically get 30-day trial
- ✅ Trial banner shows days remaining
- ✅ Expired trials redirect to upgrade page
- ✅ Stripe checkout completes successfully
- ✅ Subscription status updates after payment
- ✅ Email reminders send 3 days before expiry
- ✅ Users can manage billing via Stripe portal

## Next Steps

Once basic integration is working:

1. Monitor conversion rate (trial → paid)
2. Test cancellation flow
3. Set up analytics/tracking
4. Consider adding more pricing tiers
5. Implement coupon codes (optional)
6. Add team seats (optional)

## Support Resources

- [Stripe Setup Guide](STRIPE_SETUP.md) - Detailed setup instructions
- [Implementation Summary](IMPLEMENTATION_SUMMARY.md) - What was built
- [Stripe Docs](https://stripe.com/docs) - Official documentation
- [Stripe Dashboard](https://dashboard.stripe.com) - Monitor payments

---

Good luck! 🚀
