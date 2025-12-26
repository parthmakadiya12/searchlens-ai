import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const addExistingUserSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER']).default('MEMBER'),
});

// POST /api/admin/users/add-existing - Add existing user to organization
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.orgId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin or owner
    if (session.user.role !== 'ADMIN' && session.user.role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validation = addExistingUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { userId, role } = validation.data;

    // Only OWNER can assign OWNER role
    if (role === 'OWNER' && session.user.role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Only organization owners can assign owner role' },
        { status: 403 }
      );
    }

    // Check if user exists and is not already in the organization
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        orgId: true,
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    if (targetUser.orgId === session.user.orgId) {
      return NextResponse.json(
        { error: 'User is already in your organization' },
        { status: 400 }
      );
    }

    // Update user's organization and role
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        orgId: session.user.orgId,
        role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        user,
        message: 'User added successfully. The user must log out and log back in to access the new organization.',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error adding existing user:', error);
    return NextResponse.json(
      { error: 'Failed to add user to organization' },
      { status: 500 }
    );
  }
}
