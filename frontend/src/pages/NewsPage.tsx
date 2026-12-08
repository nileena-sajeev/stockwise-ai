import React, { useMemo, useState } from 'react';
import { Newspaper, Search, Sparkles, Tag } from 'lucide-react';
import { DEMO_NEWS } from '../data/newsData';
import { NewsCategory, Sentiment } from '../types';
import { useApp } from '../context/AppContext';
import { DemoBadge } from '../components/common/DemoBadge';

const CATEGORIES: NewsCategory[] = [
  'Latest',
  'Company Announcements',
  'Economy & Policy',
  'Sector News',
];

function sentimentStyle(sentiment: Sentiment): string {
  if (sentiment === 'Positive') {
    return 'bg-[var(--positive-bg)] text-[var(--positive)]';
  }
  if (sentiment === 'Negative') {
    return 'bg-[var(--negative-bg)] text-[var(--negative)]';
  }
  return 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
}

export const NewsPage: React.FC = () => {
  const { openStockDetail } = useApp();
  const [category, setCategory] = useState<NewsCategory>('Latest');
  const [sentimentFilter, setSentimentFilter] = useState<'All' | Sentiment>('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const featured = DEMO_NEWS.find((n) => n.featured) ?? DEMO_NEWS[0];

  const filteredNews = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEMO_NEWS.filter((item) => {
      const matchCat = category === 'Latest' || item.category === category;
      const matchSent = sentimentFilter === 'All' || item.sentiment === sentimentFilter;
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.aiSummary.toLowerCase().includes(q) ||
        item.relatedSymbols.some((sym) => sym.toLowerCase().includes(q));
      return matchCat && matchSent && matchQ;
    });
  }, [category, sentimentFilter, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DemoBadge label="Sample Editorial Content" />
            <span className="text-xs text-[var(--text-muted)]">
              Illustrative briefings — not live breaking news
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">News Intelligence</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Sample market stories paired with AI summaries, sentiment labels, and linked NSE tickers.
          </p>
        </div>
      </div>

      {/* Featured Story */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-blue)]">
              <Newspaper className="h-3.5 w-3.5" /> Featured Briefing
            </span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${sentimentStyle(featured.sentiment)}`}>
              {featured.sentiment} Sentiment
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {featured.publishedLabel} • {featured.readMinutes} min read
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold leading-snug">{featured.title}</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{featured.body}</p>
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {featured.relatedSymbols.map((sym) => (
              <button
                key={sym}
                onClick={() => openStockDetail(sym)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-blue)] text-xs font-semibold text-[var(--brand-blue)]"
              >
                <Tag className="h-3 w-3" /> {sym}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[#2457D6]/20 bg-[var(--bg-canvas)] p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-blue)]">
            <Sparkles className="h-3.5 w-3.5" /> AI Brief Summary
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {featured.aiSummary}
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex items-center gap-1.5 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                category === cat
                  ? 'bg-[#2457D6] text-white border-[#2457D6]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headlines or tickers..."
              className="h-9 pl-8 pr-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs focus:outline-none focus:border-[var(--brand-blue)]"
            />
          </div>
          <select
            aria-label="Filter by sentiment"
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value as 'All' | Sentiment)}
            className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium"
          >
            <option value="All">All Sentiments</option>
            <option value="Positive">Positive</option>
            <option value="Neutral">Neutral</option>
            <option value="Negative">Negative</option>
          </select>
        </div>
      </div>

      {/* News Feed */}
      {filteredNews.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-sm font-semibold">No sample news stories match your filters.</p>
          <button
            onClick={() => {
              setCategory('Latest');
              setSentimentFilter('All');
              setQuery('');
            }}
            className="mt-3 px-4 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            Reset News Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNews.map((item) => {
            const expanded = expandedId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                    <span className="font-semibold text-[var(--brand-blue)]">{item.category}</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold text-[11px] ${sentimentStyle(
                          item.sentiment
                        )}`}
                      >
                        {item.sentiment}
                      </span>
                      <span className="text-[var(--text-muted)]">{item.publishedLabel}</span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold leading-snug text-[var(--text-primary)]">
                    {item.title}
                  </h3>

                  <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                    <div className="text-[11px] font-semibold text-[var(--brand-teal)] flex items-center gap-1 mb-0.5">
                      <Sparkles className="h-3 w-3" /> AI Summary
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {item.aiSummary}
                    </p>
                  </div>

                  {expanded && (
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                      {item.body}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {item.relatedSymbols.map((sym) => (
                      <button
                        key={sym}
                        onClick={() => openStockDetail(sym)}
                        className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] hover:text-[var(--brand-blue)] text-[11px] font-semibold"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    className="text-xs font-semibold text-[var(--brand-blue)] hover:underline"
                  >
                    {expanded ? 'Show less' : 'Read full brief →'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
