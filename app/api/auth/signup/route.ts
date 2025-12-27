import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateVerificationToken, getTokenExpiry } from "@/lib/email-verification";
import { sendVerificationEmail } from "@/lib/email";

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required").optional(),
  organizationName: z.string().optional(),
  invitationToken: z.string().optional(), // For joining existing org
});

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name, organizationName, invitationToken } = signupSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Check for valid invitation token
    let invitation = null;
    if (invitationToken) {
      invitation = await prisma.invitation.findUnique({
        where: { token: invitationToken },
        include: { organization: true },
      });

      if (!invitation) {
        return NextResponse.json(
          { error: "Invalid invitation token" },
          { status: 400 }
        );
      }

      if (invitation.expiresAt < new Date()) {
        return NextResponse.json(
          { error: "Invitation has expired" },
          { status: 400 }
        );
      }

      if (invitation.acceptedAt) {
        return NextResponse.json(
          { error: "Invitation has already been accepted" },
          { status: 400 }
        );
      }

      if (invitation.email.toLowerCase() !== email.toLowerCase()) {
        return NextResponse.json(
          { error: "Invitation email does not match signup email" },
          { status: 400 }
        );
      }
    }

    // Hash password
    const passwordHash = await hash(password, 10);

    // Generate verification token
    const verificationToken = generateVerificationToken();
    const verificationTokenExpiry = getTokenExpiry();

    // Create organization and user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      let organization;

      if (invitation) {
        // Joining existing organization via invitation
        organization = invitation.organization;

        // Mark invitation as accepted
        await tx.invitation.update({
          where: { id: invitation.id },
          data: { acceptedAt: new Date() },
        });
      } else {
        // Creating new organization (no invitation)
        const orgName = organizationName || name || email.split('@')[0];
        let slug = generateSlug(orgName);

        // Ensure unique slug
        let slugSuffix = 0;
        let finalSlug = slug;
        while (await tx.organization.findUnique({ where: { slug: finalSlug } })) {
          slugSuffix++;
          finalSlug = `${slug}-${slugSuffix}`;
        }

        // Set trial expiration to 30 days from now
        const trialStartedAt = new Date();
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 30);

        // Create new organization with trial
        organization = await tx.organization.create({
          data: {
            name: orgName,
            slug: finalSlug,
            subscriptionTier: "TRIAL",
            subscriptionStatus: "TRIAL",
            trialStartedAt,
            trialEndsAt,
          },
        });
      }

      // Create user (OWNER for new org, invited role for existing org)
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name,
          orgId: organization.id,
          role: invitation ? invitation.role : "OWNER",
          emailVerified: false,
          verificationToken,
          verificationTokenExpiry,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
              subscriptionTier: true,
            },
          },
        },
      });

      return { user, organization };
    });

    // Send verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;

    try {
      await sendVerificationEmail({
        to: email,
        name: name || email.split('@')[0],
        verificationUrl,
      });
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Don't fail the signup if email fails - user can resend later
    }

    return NextResponse.json(
      {
        user: result.user,
        organization: result.organization,
        message: "User created successfully. Please check your email to verify your account.",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
