import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import crypto from 'crypto';

const createSchema = z.object({
  taskId: z.string().min(1),
  userId: z.string().min(1),
  content: z.string().min(1),
});

export async function GET(req: NextRequest) {
  try {
    const taskId = req.nextUrl.searchParams.get('taskId');
    if (!taskId) {
      return NextResponse.json({ error: 'taskId query parameter is required' }, { status: 400 });
    }

    const comments = await db
      .select({
        id: schema.comments.id,
        taskId: schema.comments.taskId,
        userId: schema.comments.userId,
        content: schema.comments.content,
        createdAt: schema.comments.createdAt,
        userName: schema.users.name,
      })
      .from(schema.comments)
      .leftJoin(schema.users, eq(schema.comments.userId, schema.users.id))
      .where(eq(schema.comments.taskId, taskId));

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

    const { taskId, userId, content } = parsed.data;

    const [task] = await db.select().from(schema.tasks).where(eq(schema.tasks.id, taskId));
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const id = `cmt_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

    const [comment] = await db
      .insert(schema.comments)
      .values({ id, taskId, userId, content })
      .returning();

    return NextResponse.json(comment, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
