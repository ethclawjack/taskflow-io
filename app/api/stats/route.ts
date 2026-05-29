import { NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { desc, eq, sql } from 'drizzle-orm';

export async function GET() {
  try {
    const [projectCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.projects);

    const [taskCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.tasks);

    const [userCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.users);

    const [activeUserCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.users)
      .where(eq(schema.users.status, 'active'));

    // Tasks by status
    const tasksByStatus = await db
      .select({
        status: schema.tasks.status,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.tasks)
      .groupBy(schema.tasks.status);

    // Tasks by priority
    const tasksByPriority = await db
      .select({
        priority: schema.tasks.priority,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.tasks)
      .groupBy(schema.tasks.priority);

    // Projects by status
    const projectsByStatus = await db
      .select({
        status: schema.projects.status,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.projects)
      .groupBy(schema.projects.status);

    const total = taskCount.count ?? 0;
    const doneEntry = tasksByStatus.find((t) => t.status === 'done');
    const done = doneEntry?.count ?? 0;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    // Recent tasks (last 5 updated)
    const recentActivity = await db
      .select({
        id: schema.tasks.id,
        title: schema.tasks.title,
        status: schema.tasks.status,
        priority: schema.tasks.priority,
        updatedAt: schema.tasks.updatedAt,
        projectId: schema.tasks.projectId,
      })
      .from(schema.tasks)
      .orderBy(desc(schema.tasks.updatedAt))
      .limit(5);

    return NextResponse.json({
      projects: projectCount.count,
      tasks: taskCount.count,
      users: userCount.count,
      activeUsers: activeUserCount.count,
      completionRate,
      tasksByStatus: Object.fromEntries(tasksByStatus.map((t) => [t.status, t.count])),
      tasksByPriority: Object.fromEntries(tasksByPriority.map((t) => [t.priority, t.count])),
      projectsByStatus: Object.fromEntries(projectsByStatus.map((p) => [p.status, p.count])),
      recentActivity,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
