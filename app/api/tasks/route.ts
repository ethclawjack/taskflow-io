import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(1),
  projectId: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'in_review', 'done', 'blocked']).optional().default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().default('medium'),
  assigneeId: z.string().optional(),
  dueDate: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const assigneeId = searchParams.get('assigneeId');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');

    const conditions = [];
    if (projectId) conditions.push(eq(schema.tasks.projectId, projectId));
    if (assigneeId) conditions.push(eq(schema.tasks.assigneeId, assigneeId));
    if (status) conditions.push(eq(schema.tasks.status, status));
    if (priority) conditions.push(eq(schema.tasks.priority, priority));

    const tasks =
      conditions.length > 0
        ? await db
            .select()
            .from(schema.tasks)
            .where(and(...conditions))
        : await db.select().from(schema.tasks);

    return NextResponse.json(tasks);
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

    // Verify project exists
    const [project] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, parsed.data.projectId));
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 400 });
    }

    const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date();

    const [task] = await db.insert(schema.tasks).values({
      id,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      status: parsed.data.status ?? 'todo',
      priority: parsed.data.priority ?? 'medium',
      projectId: parsed.data.projectId,
      assigneeId: parsed.data.assigneeId ?? null,
      dueDate: parsed.data.dueDate ?? null,
      tags: parsed.data.tags ?? null,
      createdAt: now,
      updatedAt: now,
    }).returning();

    return NextResponse.json(task, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
