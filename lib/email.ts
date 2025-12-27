import nodemailer from 'nodemailer';

// Create Mailtrap transporter
const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST || 'live.smtp.mailtrap.io',
  port: parseInt(process.env.MAILTRAP_PORT || '587'),
  auth: {
    user: process.env.MAILTRAP_USER || 'api',
    pass: process.env.MAILTRAP_API_TOKEN,
  },
});

interface SendVerificationEmailParams {
  to: string;
  name: string;
  verificationUrl: string;
}

interface SendTrialReminderEmailParams {
  to: string;
  name: string;
  daysLeft: number;
  upgradeUrl: string;
}

/**
 * Send verification email to user
 */
export async function sendVerificationEmail({
  to,
  name,
  verificationUrl,
}: SendVerificationEmailParams): Promise<void> {
  if (!process.env.MAILTRAP_API_TOKEN) {
    throw new Error('MAILTRAP_API_TOKEN is not configured');
  }

  if (!process.env.MAILTRAP_FROM_EMAIL) {
    throw new Error('MAILTRAP_FROM_EMAIL is not configured');
  }

  const mailOptions = {
    from: process.env.MAILTRAP_FROM_EMAIL,
    to,
    subject: 'Verify your email address',
    text: `Hello ${name},\n\nPlease verify your email address by clicking the link below:\n\n${verificationUrl}\n\nThis link will expire in 24 hours.\n\nIf you didn't create an account, please ignore this email.`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Verify Your Email</h1>
          </div>

          <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hello ${name},</p>

            <p style="font-size: 16px; margin-bottom: 30px;">
              Thank you for signing up! Please verify your email address by clicking the button below:
            </p>

            <div style="text-align: center; margin: 40px 0;">
              <a href="${verificationUrl}"
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 14px 40px;
                        text-decoration: none;
                        border-radius: 6px;
                        font-weight: 600;
                        font-size: 16px;
                        display: inline-block;">
                Verify Email Address
              </a>
            </div>

            <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
              Or copy and paste this link into your browser:
            </p>
            <p style="font-size: 14px; color: #667eea; word-break: break-all;">
              ${verificationUrl}
            </p>

            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 14px; color: #6b7280; margin: 0;">
                This link will expire in 24 hours. If you didn't create an account, please ignore this email.
              </p>
            </div>
          </div>

          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p style="margin: 0;">© ${new Date().getFullYear()} EchoLens AI. All rights reserved.</p>
          </div>
        </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Failed to send verification email');
  }
}

/**
 * Send trial reminder email to user
 */
export async function sendTrialReminderEmail({
  to,
  name,
  daysLeft,
  upgradeUrl,
}: SendTrialReminderEmailParams): Promise<void> {
  if (!process.env.MAILTRAP_API_TOKEN) {
    throw new Error('MAILTRAP_API_TOKEN is not configured');
  }

  if (!process.env.MAILTRAP_FROM_EMAIL) {
    throw new Error('MAILTRAP_FROM_EMAIL is not configured');
  }

  const subject = daysLeft === 1
    ? 'Your trial ends tomorrow!'
    : `Only ${daysLeft} days left in your trial`;

  const mailOptions = {
    from: process.env.MAILTRAP_FROM_EMAIL,
    to,
    subject,
    text: `Hello ${name},\n\nYour EchoLens AI trial ends in ${daysLeft} day${daysLeft > 1 ? 's' : ''}.\n\nUpgrade now to continue tracking your brand presence and competitor insights:\n${upgradeUrl}\n\nDon't lose access to:\n- Unlimited AI-powered brand tracking\n- Competitor analysis\n- Real-time analytics and insights\n- Automated prompt scheduling\n\nUpgrade today and keep your competitive edge!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Trial Ending Soon</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">⏰ Trial Ending Soon</h1>
          </div>

          <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hello ${name},</p>

            <p style="font-size: 18px; font-weight: 600; color: #ef4444; margin-bottom: 20px;">
              Your trial ends in ${daysLeft} day${daysLeft > 1 ? 's' : ''}!
            </p>

            <p style="font-size: 16px; margin-bottom: 30px;">
              Don't lose access to your brand tracking and competitive insights. Upgrade now to continue:
            </p>

            <ul style="font-size: 15px; margin-bottom: 30px; padding-left: 20px;">
              <li style="margin-bottom: 10px;">✓ Unlimited AI-powered brand tracking</li>
              <li style="margin-bottom: 10px;">✓ Track multiple competitors</li>
              <li style="margin-bottom: 10px;">✓ Real-time analytics and insights</li>
              <li style="margin-bottom: 10px;">✓ Automated prompt scheduling</li>
              <li style="margin-bottom: 10px;">✓ Multiple AI model support</li>
              <li style="margin-bottom: 10px;">✓ Priority support</li>
            </ul>

            <div style="text-align: center; margin: 40px 0;">
              <a href="${upgradeUrl}"
                 style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
                        color: white;
                        padding: 14px 40px;
                        text-decoration: none;
                        border-radius: 6px;
                        font-weight: 600;
                        font-size: 16px;
                        display: inline-block;">
                Upgrade Now
              </a>
            </div>

            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin-top: 30px;">
              <p style="font-size: 14px; color: #92400e; margin: 0;">
                <strong>Special Offer:</strong> Upgrade to yearly billing and save 17%!
              </p>
            </div>

            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 14px; color: #6b7280; margin: 0;">
                Questions? We're here to help. Just reply to this email.
              </p>
            </div>
          </div>

          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p style="margin: 0;">© ${new Date().getFullYear()} EchoLens AI. All rights reserved.</p>
          </div>
        </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending trial reminder email:', error);
    throw new Error('Failed to send trial reminder email');
  }
}
