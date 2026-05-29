import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { ilike, or } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();

    if (!q || q.length < 1) {
      return NextResponse.json({ error: 'Query parameter q is required' }, { status: 400 });
    }

    const pattern = `%${q}%`;

    const [projects, tasks, users] = await Promise.all([
      db
        .select()
        .from(schema.projects)
        .where(
          or(
            ilike(schema.projects.name, pattern),
            ilike(schema.projects.description ?? schema.projects.name, pattern)
          )
        )
        .limit(10),

      db
        .select()
        .from(schema.tasks)
        .where(
          or(
            ilike(schema.tasks.title, pattern),
            ilike(schema.tasks.description ?? schema.tasks.title, pattern)
          )
        )
        .limit(10),

      db
        .select()
        .from(schema.users)
        .where(
          or(ilike(schema.users.name, pattern), ilike(schema.users.email, pattern))
        )
        .limit(10),
    ]);

    return NextResponse.json({
      query: q,
      results: {
        projects: projects.map((p) => ({ ...p, type: 'project' })),
        tasks: tasks.map((t) => ({ ...t, type: 'task' })),
        users: users.map((u) => ({ ...u, type: 'user' })),
      },
      total: projects.length + tasks.length + users.length,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
