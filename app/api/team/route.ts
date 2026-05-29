import { NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { and, eq, sql } from 'drizzle-orm';

export async function GET() {
  try {
    const users = await db.select().from(schema.users);

    const result = await Promise.all(
      users.map(async (user) => {
        const taskCountResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(schema.tasks)
          .where(eq(schema.tasks.assigneeId, user.id));

        const inProgressResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(schema.tasks)
          .where(and(eq(schema.tasks.assigneeId, user.id), eq(schema.tasks.status, 'in_progress')));

        const doneResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(schema.tasks)
          .where(and(eq(schema.tasks.assigneeId, user.id), eq(schema.tasks.status, 'done')));

        const memberships = await db
          .select({
            projectId: schema.projectMembers.projectId,
            role: schema.projectMembers.role,
            projectName: schema.projects.name,
            projectColor: schema.projects.color,
          })
          .from(schema.projectMembers)
          .leftJoin(schema.projects, eq(schema.projectMembers.projectId, schema.projects.id))
          .where(eq(schema.projectMembers.userId, user.id));

        return {
          ...user,
          taskCount: taskCountResult[0]?.count ?? 0,
          inProgressCount: inProgressResult[0]?.count ?? 0,
          doneCount: doneResult[0]?.count ?? 0,
          projects: memberships,
        };
      })
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
