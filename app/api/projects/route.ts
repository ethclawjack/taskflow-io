import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  color: z.string().optional().default('#7C3AED'),
  ownerId: z.string().optional(),
});

export async function GET() {
  try {
    const projects = await db.select().from(schema.projects);

    const result = await Promise.all(
      projects.map(async (p) => {
        const taskCountResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(schema.tasks)
          .where(eq(schema.tasks.projectId, p.id));

        const completedCountResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(schema.tasks)
          .where(and(eq(schema.tasks.projectId, p.id), eq(schema.tasks.status, 'done')));

        const memberCountResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(schema.projectMembers)
          .where(eq(schema.projectMembers.projectId, p.id));

        return {
          ...p,
          taskCount: taskCountResult[0]?.count ?? 0,
          completedCount: completedCountResult[0]?.count ?? 0,
          memberCount: memberCountResult[0]?.count ?? 0,
        };
      })
    );

    return NextResponse.json(result);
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

    const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date();

    const [project] = await db.insert(schema.projects).values({
      id,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      color: parsed.data.color ?? '#7C3AED',
      ownerId: parsed.data.ownerId ?? null,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    }).returning();

    return NextResponse.json(project, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
