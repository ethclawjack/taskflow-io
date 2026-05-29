import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  role: z.enum(['admin', 'member', 'viewer']).optional(),
  status: z.enum(['active', 'invited', 'suspended']).optional(),
  avatarUrl: z.string().nullable().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const tasks = await db
      .select()
      .from(schema.tasks)
      .where(eq(schema.tasks.assigneeId, id));

    const memberships = await db
      .select({
        projectId: schema.projectMembers.projectId,
        role: schema.projectMembers.role,
        projectName: schema.projects.name,
        projectStatus: schema.projects.status,
        projectColor: schema.projects.color,
      })
      .from(schema.projectMembers)
      .leftJoin(schema.projects, eq(schema.projectMembers.projectId, schema.projects.id))
      .where(eq(schema.projectMembers.userId, id));

    return NextResponse.json({ ...user, tasks, projects: memberships });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const [existing] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const [updated] = await db
      .update(schema.users)
      .set(parsed.data)
      .where(eq(schema.users.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [existing] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Null out task assignments
    await db
      .update(schema.tasks)
      .set({ assigneeId: null })
      .where(eq(schema.tasks.assigneeId, id));

    await db.delete(schema.users).where(eq(schema.users.id, id));
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
