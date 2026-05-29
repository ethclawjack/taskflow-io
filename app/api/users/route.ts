import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['admin', 'member', 'viewer']).optional().default('member'),
});

export async function GET() {
  try {
    const users = await db.select().from(schema.users);
    return NextResponse.json(users);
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

    // Check email uniqueness
    const [existing] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, parsed.data.email));
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
    }

    const id = `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const [user] = await db.insert(schema.users).values({
      id,
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role ?? 'member',
      status: 'invited',
      invitedAt: new Date(),
      avatarUrl: null,
    }).returning();

    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
