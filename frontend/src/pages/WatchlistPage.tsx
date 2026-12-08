import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Bookmark, Plus, Trash2, Wallet, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_STOCKS } from '../data/marketData';
import { DemoBadge } from '../components/common/DemoBadge';
import { formatINR, formatMarketCapCr, formatSignedPercent } from '../utils/formatters';

const LINE_COLORS = ['#2457D6', '#1C9A85', '#E09F3E', '#7C6EE6', '#C4373B'];

export const WatchlistPage: React.FC = () => {
  const { watchlist, toggleWatchlist, openStockDetail, tradeStock, setActivePage } = useApp();
  const [addSymbol, setAddSymbol] = useState<string>('');

  const savedStocks = useMemo(
    () => DEMO_STOCKS.filter((s) => watchlist.includes(s.symbol)),
    [watchlist]
  );

  const availableToAdd = useMemo(
    () => DEMO_STOCKS.filter((s) => !watchlist.includes(s.symbol)),
    [watchlist]
  );

  // Build normalized % performance comparison over 6M across up to 5 saved stocks
  const comparisonData = useMemo(() => {
    const targetStocks = savedStocks.slice(0, 5);
    if (targetStocks.length === 0) return [];
    const months = targetStocks[0].series['6M'].map((pt) => pt.label);
    return months.map((label, idx) => {
      const row: Record<string, string | number> = { label };
      targetStocks.forEach((s) => {
        const base = s.series['6M'][0]?.price || s.price;
        const val = s.series['6M'][idx]?.price || s.price;
        row[s.symbol] = Number((((val - base) / base) * 100).toFixed(2));
      });
      return row;
    });
  }, [savedStocks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DemoBadge label="Sample Watchlist" />
            <span className="text-xs text-[var(--text-muted)]">Saved in browser localStorage</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">My Watchlist</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Track saved Indian stocks, compare 6-month sample performance, and open research profiles.
          </p>
        </div>

        {availableToAdd.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              aria-label="Select stock to add to watchlist"
              value={addSymbol}
              onChange={(e) => setAddSymbol(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium"
            >
              <option value="">Add NSE stock...</option>
              {availableToAdd.map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.symbol} — {s.name}
                </option>
              ))}
            </select>
            <button
              disabled={!addSymbol}
              onClick={() => {
                if (!addSymbol) return;
                toggleWatchlist(addSymbol);
                setAddSymbol('');
              }}
              className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-[#2457D6] disabled:opacity-45 text-white text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        )}
      </div>

      {savedStocks.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center space-y-3">
          <Bookmark className="h-8 w-8 text-[var(--text-muted)] mx-auto" />
          <h2 className="text-base font-bold">Your Watchlist is Empty</h2>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            Add companies using the selector above or browse Market Explorer to bookmark stocks you want to study.
          </p>
          <button
            onClick={() => setActivePage('explorer')}
            className="px-4 py-2 rounded-lg bg-[#2457D6] text-white text-xs font-semibold"
          >
            Browse Market Explorer
          </button>
        </div>
      ) : (
        <>
          {/* Watchlist Table */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-3 px-5">Company</th>
                    <th className="py-3 px-3">Sector</th>
                    <th className="py-3 px-3 text-right">Demo Price</th>
                    <th className="py-3 px-3 text-right">1D Change</th>
                    <th className="py-3 px-3 text-right hidden md:table-cell">P/E</th>
                    <th className="py-3 px-3 text-right hidden lg:table-cell">Market Cap</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] tabular-nums">
                  {savedStocks.map((s) => {
                    const up = s.changePercent >= 0;
                    return (
                      <tr
                        key={s.symbol}
                        onClick={() => openStockDetail(s.symbol)}
                        className="hover:bg-[var(--bg-subtle)]/70 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-bold flex items-center gap-1">
                            {s.symbol} <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">{s.name}</div>
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)]">
                          {s.sector}
                        </td>
                        <td className="py-3.5 px-3 text-right font-semibold">{formatINR(s.price)}</td>
                        <td className="py-3.5 px-3 text-right">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold ${
                              up
                                ? 'bg-[var(--positive-bg)] text-[var(--positive)]'
                                : 'bg-[var(--negative-bg)] text-[var(--negative)]'
                            }`}
                          >
                            {formatSignedPercent(s.changePercent)}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right text-xs hidden md:table-cell">
                          {s.peRatio.toFixed(1)}x
                        </td>
                        <td className="py-3.5 px-3 text-right text-xs hidden lg:table-cell">
                          {formatMarketCapCr(s.marketCapCr)}
                        </td>
                        <td
                          className="py-3.5 px-5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => tradeStock(s.symbol)}
                              className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--brand-blue)] text-[var(--brand-blue)]"
                              title="Simulate paper trade"
                            >
                              <Wallet className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => toggleWatchlist(s.symbol)}
                              className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--negative)] text-[var(--text-muted)] hover:text-[var(--negative)]"
                              title="Remove from watchlist"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Normalized Performance Comparison Chart */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-base font-bold">
                  6-Month Sample Performance Comparison (% Return)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Normalized relative trajectory across your saved stocks (up to 5)
                </p>
              </div>
              <DemoBadge />
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    tickFormatter={(v: number) => `${v}%`}
                    width={46}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                    formatter={(val: number) => [`${val}%`, 'Sample 6M Return']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {savedStocks.slice(0, 5).map((s, idx) => (
                    <Line
                      key={s.symbol}
                      type="monotone"
                      dataKey={s.symbol}
                      stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
