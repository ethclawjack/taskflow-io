import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

const createSchema = z.object({
  taskId: z.string().min(1),
  userId: z.string().min(1),
  content: z.string().min(1),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get('taskId');
    const userId = searchParams.get('userId');

    const conditions = [];
    if (taskId) conditions.push(eq(schema.comments.taskId, taskId));
    if (userId) conditions.push(eq(schema.comments.userId, userId));

    const comments =
      conditions.length > 0
        ? await db
            .select()
            .from(schema.comments)
            .where(and(...conditions))
        : await db.select().from(schema.comments);

    return NextResponse.json(comments);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    // Verify task exists
    const [task] = await db
      .select()
      .from(schema.tasks)
      .where(eq(schema.tasks.id, parsed.data.taskId));
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 400 });
    }

    // Verify user exists
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, parsed.data.userId));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 400 });
    }

    const id = `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date();

    const [comment] = await db.insert(schema.comments).values({
      id,
      taskId: parsed.data.taskId,
      userId: parsed.data.userId,
      content: parsed.data.content,
      createdAt: now,
    }).returning();

    return NextResponse.json(comment, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
