import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import crypto from 'crypto';

const inviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['MEMBER', 'ADMIN']).default('MEMBER'),
});

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only OWNER and ADMIN can invite
    if (session.user.role !== 'OWNER' && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only organization owners and admins can invite team members' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { email, role } = inviteSchema.parse(body);

    // Check if user already exists in the organization
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase(),
        orgId: session.user.orgId,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User is already a member of this organization' },
        { status: 400 }
      );
    }

    // Check if there's already a pending invitation
    const existingInvitation = await prisma.invitation.findFirst({
      where: {
        orgId: session.user.orgId,
        email: email.toLowerCase(),
        acceptedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    if (existingInvitation) {
      return NextResponse.json(
        { error: 'An invitation has already been sent to this email' },
        { status: 400 }
      );
    }

    // Generate invitation token
    const token = crypto.randomBytes(32).toString('hex');

    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Create invitation
    const invitation = await prisma.invitation.create({
      data: {
        orgId: session.user.orgId,
        email: email.toLowerCase(),
        role,
        token,
        expiresAt,
        invitedBy: session.user.id,
      },
      include: {
        organization: {
          select: {
            name: true,
          },
        },
      },
    });

    // TODO: Send invitation email
    // await sendInvitationEmail({
    //   to: email,
    //   inviterName: session.user.name || session.user.email,
    //   organizationName: invitation.organization.name,
    //   inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL}/signup?token=${token}`,
    // });

    return NextResponse.json({
      success: true,
      invitation: {
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/signup?token=${token}`,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }

    console.error('Invitation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Get pending invitations for the organization
export async function GET(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only OWNER and ADMIN can view invitations
    if (session.user.role !== 'OWNER' && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only organization owners and admins can view invitations' },
        { status: 403 }
      );
    }

    const invitations = await prisma.invitation.findMany({
      where: {
        orgId: session.user.orgId,
        acceptedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        email: true,
        role: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ invitations });
  } catch (error) {
    console.error('Get invitations error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
