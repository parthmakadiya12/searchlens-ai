# Email Verification Setup Guide

This guide will help you set up email verification for new user accounts using SendGrid.

## Overview

The email verification feature:
- Sends a verification email when users sign up
- Blocks login until email is verified
- Provides a 24-hour expiry for verification tokens
- Allows users to resend verification emails if needed

## Setup Steps

### 1. Get a SendGrid API Key

1. Go to [SendGrid](https://sendgrid.com) and create a free account
2. The free tier includes 3,000 emails per month
3. Navigate to **Settings** > **API Keys**
4. Click **Create API Key**
5. Give it a name (e.g., "EchoLens Verification Emails")
6. Select **Full Access** or **Restricted Access** with Mail Send permissions
7. Copy the API key (you won't be able to see it again)

### 2. Verify Your Sender Email

SendGrid requires you to verify the email address you'll send from:

1. Go to **Settings** > **Sender Authentication**
2. Choose **Single Sender Verification** (easier) or **Domain Authentication** (more professional)
3. For Single Sender Verification:
   - Enter your email address
   - Fill in the required information
   - Verify the email by clicking the link sent to your inbox
4. For Domain Authentication:
   - Follow SendGrid's instructions to add DNS records to your domain
   - This allows you to send from any email at your domain

### 3. Configure Environment Variables

Add these variables to your `.env` file:

```bash
# SendGrid Configuration
SENDGRID_API_KEY="SG.your-api-key-here"
SENDGRID_FROM_EMAIL="noreply@yourdomain.com"

# App URL (used in verification links)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Production Setup:**
- For production, set `NEXT_PUBLIC_APP_URL` to your actual domain (e.g., `https://echolens.ai`)
- Make sure `SENDGRID_FROM_EMAIL` matches your verified sender

### 4. Test the Feature

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Go to the signup page and create a new account

3. Check your email inbox for the verification email

4. Click the verification link or copy it to your browser

5. Try logging in - it should work after verification

## How It Works

### User Flow

1. **Signup**: User creates an account
   - Account is created with `emailVerified: false`
   - Verification token is generated and stored
   - Verification email is sent

2. **Email Verification**: User clicks link in email
   - Token is validated
   - If valid and not expired, `emailVerified` is set to `true`
   - User can now log in

3. **Login**: User attempts to log in
   - Credentials are checked
   - If `emailVerified` is `false`, login is blocked
   - User can request a new verification email

### API Endpoints

- `POST /api/auth/signup` - Creates user and sends verification email
- `GET /api/auth/verify-email?token=xxx` - Verifies email with token
- `POST /api/auth/resend-verification` - Resends verification email

### Database Schema

New fields added to the `User` model:
```prisma
emailVerified Boolean @default(false)
verificationToken String? @unique
verificationTokenExpiry DateTime?
```

## Customization

### Email Template

To customize the verification email, edit the HTML template in:
`/lib/email.ts`

The current template includes:
- Branded header with gradient
- Clear call-to-action button
- Fallback URL for copy-paste
- Expiry warning

### Token Expiry

To change the 24-hour expiry period, edit:
`/lib/email-verification.ts`

```typescript
export function getTokenExpiry(): Date {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + 24); // Change this number
  return expiry;
}
```

### Verification Page

To customize the verification success/error pages, edit:
`/app/(auth)/verify-email/page.tsx`

## Troubleshooting

### Emails not sending

1. **Check API key**: Ensure `SENDGRID_API_KEY` is set correctly
2. **Verify sender**: Make sure your sender email is verified in SendGrid
3. **Check logs**: Look for errors in the server console
4. **SendGrid dashboard**: Check the SendGrid Activity Feed for delivery status

### Verification link not working

1. **Check URL**: Ensure `NEXT_PUBLIC_APP_URL` is set correctly
2. **Token expiry**: Tokens expire after 24 hours - request a new one
3. **Browser cache**: Try in an incognito window

### Cannot login after verification

1. **Check database**: Verify `emailVerified` is set to `true` in the database
2. **Clear session**: Sign out and clear cookies, then try again
3. **Token validation**: Make sure the verification endpoint returned success

## Security Considerations

- Tokens are cryptographically secure (32 random bytes)
- Tokens are single-use and expire after 24 hours
- Verification emails don't reveal if an account exists
- Failed login attempts don't specify if email is unverified vs wrong password
- Tokens are invalidated after successful verification

## Future Enhancements

Potential improvements you could add:

1. **Rate limiting** on verification email requests
2. **Email change verification** when users update their email
3. **Welcome email** after successful verification
4. **Admin panel** to manually verify users
5. **Batch verification** for imported users
6. **Two-factor authentication** building on this foundation

## Support

If you encounter issues:
- Check SendGrid's [documentation](https://docs.sendgrid.com)
- Review the [NextAuth.js docs](https://next-auth.js.org)
- Check application logs for detailed error messages
