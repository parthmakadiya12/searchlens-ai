import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { encryptApiKey } from '@/lib/ai-providers';
import { z } from 'zod';

// Validation schema for updating a connector
const updateConnectorSchema = z.object({
  apiKey: z.string().min(1).optional(),
  name: z.string().optional(),
  isActive: z.boolean().optional(),
});

// GET /api/connectors/[id] - Get a specific connector
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const connector = await prisma.apiKey.findFirst({
      where: {
        id,
        orgId: session.user.orgId,
      },
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!connector) {
      return NextResponse.json(
        { error: 'Connector not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ connector });
  } catch (error) {
    console.error('Error fetching connector:', error);
    return NextResponse.json(
      { error: 'Failed to fetch connector' },
      { status: 500 }
    );
  }
}

// PATCH /api/connectors/[id] - Update a connector
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const validation = updateConnectorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      );
    }

    // Verify the connector exists and belongs to the organization
    const existingConnector = await prisma.apiKey.findFirst({
      where: {
        id,
        orgId: session.user.orgId,
      },
    });

    if (!existingConnector) {
      return NextResponse.json(
        { error: 'Connector not found' },
        { status: 404 }
      );
    }

    const { apiKey, name, isActive } = validation.data;

    // Prepare update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (apiKey) {
      updateData.encryptedKey = encryptApiKey(apiKey);
    }

    // Update the connector
    const connector = await prisma.apiKey.update({
      where: {
        id,
      },
      data: updateData,
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      { connector, message: 'Connector updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating connector:', error);
    return NextResponse.json(
      { error: 'Failed to update connector' },
      { status: 500 }
    );
  }
}

// DELETE /api/connectors/[id] - Delete a connector
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the connector exists and belongs to the organization
    const existingConnector = await prisma.apiKey.findFirst({
      where: {
        id,
        orgId: session.user.orgId,
      },
    });

    if (!existingConnector) {
      return NextResponse.json(
        { error: 'Connector not found' },
        { status: 404 }
      );
    }

    // Delete the connector
    await prisma.apiKey.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      { message: 'Connector deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting connector:', error);
    return NextResponse.json(
      { error: 'Failed to delete connector' },
      { status: 500 }
    );
  }
}
