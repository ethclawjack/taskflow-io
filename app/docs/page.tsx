'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, BookOpen, Zap, Code2, Users, HelpCircle, ChevronRight } from 'lucide-react';

interface Doc {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  order: number;
}

const CATEGORIES = [
  { id: 'all', label: 'All Docs', icon: BookOpen },
  { id: 'getting-started', label: 'Getting Started', icon: BookOpen },
  { id: 'user-guide', label: 'User Guide', icon: Users },
  { id: 'api-reference', label: 'API Reference', icon: Code2 },
  { id: 'ziggie', label: 'Ziggie', icon: Zap },
  { id: 'faq', label: 'FAQ', icon: HelpCircle },
];

const CATEGORY_COLORS: Record<string, string> = {
  'getting-started': 'bg-green-100 text-green-700',
  'user-guide': 'bg-blue-100 text-blue-700',
  'api-reference': 'bg-orange-100 text-orange-700',
  'ziggie': 'bg-violet-100 text-violet-700',
  'faq': 'bg-slate-100 text-slate-700',
};

export default function DocsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [filteredDocs, setFilteredDocs] = useState<Doc[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchDocs();
  }, []);

  async function fetchDocs(category?: string) {
    const url = category && category !== 'all'
      ? `/api/docs?category=${encodeURIComponent(category)}`
      : '/api/docs';
    const res = await fetch(url);
    const data = await res.json();
    setDocs(data);
    setFilteredDocs(data);
  }

  async function handleSearch(q: string) {
    setSearchQuery(q);
    if (!q.trim()) {
      fetchDocs(activeCategory);
      return;
    }
    setIsSearching(true);
    const res = await fetch(`/api/docs?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setFilteredDocs(data);
    setIsSearching(false);
  }

  async function handleCategory(cat: string) {
    setActiveCategory(cat);
    setSearchQuery('');
    fetchDocs(cat);
  }

  const groupedDocs = filteredDocs.reduce<Record<string, Doc[]>>((acc, doc) => {
    if (!acc[doc.category]) acc[doc.category] = [];
    acc[doc.category].push(doc);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">TaskFlow</span>
            </Link>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="text-slate-600 font-medium">Docs</span>
          </div>
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-800">
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 mb-3">Documentation</h1>
          <p className="text-slate-500 max-w-md mx-auto">
            Guides, API references, and Ziggie integration docs for TaskFlow.
          </p>
          <div className="mt-5 max-w-md mx-auto relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white"
            />
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-52 flex-shrink-0">
            <nav className="space-y-1">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategory(cat.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      activeCategory === cat.id && !searchQuery
                        ? 'bg-violet-100 text-violet-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {cat.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1">
            {isSearching ? (
              <p className="text-slate-400 text-sm">Searching...</p>
            ) : filteredDocs.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No articles found</p>
              </div>
            ) : searchQuery ? (
              // Search results (flat list)
              <div>
                <p className="text-sm text-slate-500 mb-4">
                  {filteredDocs.length} result{filteredDocs.length !== 1 ? 's' : ''} for &ldquo;{searchQuery}&rdquo;
                </p>
                <div className="space-y-3">
                  {filteredDocs.map((doc) => (
                    <Link
                      key={doc.id}
                      href={`/docs/${doc.slug}`}
                      className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-violet-300 hover:shadow-sm transition"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <h3 className="text-sm font-semibold text-slate-900">{doc.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[doc.category] ?? 'bg-slate-100 text-slate-600'}`}>
                          {doc.category.replace(/-/g, ' ')}
                        </span>
                      </div>
                      {doc.excerpt && (
                        <p className="text-sm text-slate-500 line-clamp-2">{doc.excerpt}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              // Category view
              <div className="space-y-8">
                {Object.entries(groupedDocs).map(([category, catDocs]) => {
                  const catInfo = CATEGORIES.find((c) => c.id === category);
                  const Icon = catInfo?.icon ?? BookOpen;
                  return (
                    <div key={category}>
                      <div className="flex items-center gap-2 mb-3">
                        <Icon className="w-4 h-4 text-slate-400" />
                        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                          {category.replace(/-/g, ' ')}
                        </h2>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {catDocs.map((doc) => (
                          <Link
                            key={doc.id}
                            href={`/docs/${doc.slug}`}
                            className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-violet-300 hover:shadow-sm transition"
                          >
                            <h3 className="text-sm font-semibold text-slate-900 mb-1">{doc.title}</h3>
                            {doc.excerpt && (
                              <p className="text-xs text-slate-500 line-clamp-2">{doc.excerpt}</p>
                            )}
                            <span className="mt-2 inline-block text-xs text-violet-600 font-medium">
                              Read article →
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
