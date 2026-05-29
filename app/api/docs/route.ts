import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, sql } from 'drizzle-orm';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL || 'postgresql://localhost:5432/taskflow_io';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();
    const category = searchParams.get('category')?.trim();

    // Full-text search
    if (q && q.length > 0) {
      const client = postgres(connectionString);
      const results = await client`
        SELECT id, title, slug, category, excerpt, "order", created_at, updated_at
        FROM docs
        WHERE search_vector @@ plainto_tsquery('english', ${q})
        ORDER BY ts_rank(search_vector, plainto_tsquery('english', ${q})) DESC
        LIMIT 20
      `;
      await client.end();
      return NextResponse.json(results);
    }

    // Category filter
    if (category) {
      const docs = await db
        .select()
        .from(schema.docs)
        .where(eq(schema.docs.category, category))
        .orderBy(schema.docs.order);
      return NextResponse.json(docs);
    }

    // All docs
    const docs = await db
      .select()
      .from(schema.docs)
      .orderBy(schema.docs.category, schema.docs.order);
    return NextResponse.json(docs);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
