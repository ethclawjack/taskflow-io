import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Zap } from 'lucide-react';
import { remark } from 'remark';
import remarkHtml from 'remark-html';

interface Doc {
  id: string;
  title: string;
  slug: string;
  category: string;
  content: string;
  excerpt: string | null;
  order: number;
}

async function getDoc(slug: string): Promise<Doc | null> {
  try {
    const res = await fetch(`http://localhost:3000/api/docs/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

async function markdownToHtml(content: string): Promise<string> {
  const result = await remark().use(remarkHtml, { sanitize: false }).process(content);
  return result.toString();
}

const CATEGORY_LABELS: Record<string, string> = {
  'getting-started': 'Getting Started',
  'user-guide': 'User Guide',
  'api-reference': 'API Reference',
  'ziggie': 'Ziggie',
  'faq': 'FAQ',
};

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = await getDoc(slug);
  if (!doc) notFound();

  const htmlContent = await markdownToHtml(doc.content);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">TaskFlow</span>
            </Link>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <Link href="/docs" className="text-slate-600 hover:text-slate-900 font-medium text-sm">Docs</Link>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="text-slate-400 text-sm">{CATEGORY_LABELS[doc.category] ?? doc.category}</span>
          </div>
          <Link href="/docs" className="text-sm text-slate-500 hover:text-slate-800">
            ← All docs
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Category badge */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-violet-600 uppercase tracking-wider">
            {CATEGORY_LABELS[doc.category] ?? doc.category}
          </span>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-3">{doc.title}</h1>

        {doc.excerpt && (
          <p className="text-lg text-slate-500 mb-8 leading-relaxed">{doc.excerpt}</p>
        )}

        {/* Article content */}
        <div
          className="prose prose-slate max-w-none
            prose-headings:font-bold prose-headings:text-slate-900
            prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
            prose-p:text-slate-700 prose-p:leading-7
            prose-a:text-violet-600 prose-a:no-underline hover:prose-a:underline
            prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:text-slate-800 prose-code:font-mono
            prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:rounded-xl prose-pre:p-4
            prose-blockquote:border-l-violet-300 prose-blockquote:text-slate-500
            prose-table:text-sm
            prose-th:bg-slate-100 prose-th:text-slate-700 prose-th:font-semibold
            prose-td:text-slate-600
            prose-li:text-slate-700
            prose-strong:text-slate-900"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        {/* Footer nav */}
        <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-center">
          <Link href="/docs" className="text-sm text-slate-500 hover:text-violet-600 transition">
            ← Back to docs
          </Link>
          <Link href="/" className="text-sm text-slate-500 hover:text-violet-600 transition">
            Dashboard →
          </Link>
        </div>
      </div>
    </div>
  );
}
