import React, { useMemo, useState } from 'react';
import { BookmarkPlus, CheckCircle2, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { DEMO_STOCKS } from '../data/marketData';
import { ScreenerCriteria } from '../types';
import { useApp } from '../context/AppContext';
import { DemoBadge } from '../components/common/DemoBadge';
import { formatINR, formatMarketCapCr, formatSignedPercent } from '../utils/formatters';

const DEFAULT_CRITERIA: ScreenerCriteria = {
  sector: 'All',
  marketCapTier: 'All',
  maxPe: 60,
  minRevenueGrowth: 0,
  minProfitGrowth: 0,
  maxDebtToEquity: 4,
  minDividendYield: 0,
};

export const ScreenerPage: React.FC = () => {
  const { openStockDetail, savedScreens, saveScreen, deleteScreen } = useApp();
  const [criteria, setCriteria] = useState<ScreenerCriteria>(DEFAULT_CRITERIA);
  const [screenName, setScreenName] = useState('');
  const [sortBy, setSortBy] = useState<'peRatio' | 'roePct' | 'revenueGrowthPct' | 'marketCapCr'>(
    'marketCapCr'
  );

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(DEMO_STOCKS.map((s) => s.sector)))],
    []
  );

  const matchedStocks = useMemo(() => {
    return DEMO_STOCKS.filter((s) => {
      if (criteria.sector !== 'All' && s.sector !== criteria.sector) return false;
      if (criteria.marketCapTier !== 'All' && s.marketCapTier !== criteria.marketCapTier)
        return false;
      if (s.peRatio > criteria.maxPe) return false;
      if (s.revenueGrowthPct < criteria.minRevenueGrowth) return false;
      if (s.profitGrowthPct < criteria.minProfitGrowth) return false;
      if (s.debtToEquity > criteria.maxDebtToEquity) return false;
      if (s.dividendYieldPct < criteria.minDividendYield) return false;
      return true;
    }).sort((a, b) =>
      sortBy === 'peRatio' ? a.peRatio - b.peRatio : b[sortBy] - a[sortBy]
    );
  }, [criteria, sortBy]);

  const explainMatch = (s: (typeof DEMO_STOCKS)[number]): string[] => {
    const reasons: string[] = [];
    reasons.push(`P/E ${s.peRatio.toFixed(1)}x ≤ ${criteria.maxPe}x`);
    reasons.push(`Rev +${s.revenueGrowthPct}%`);
    reasons.push(`Profit +${s.profitGrowthPct}%`);
    reasons.push(`D/E ${s.debtToEquity.toFixed(2)}`);
    if (criteria.minDividendYield > 0) {
      reasons.push(`Div ${s.dividendYieldPct.toFixed(2)}%`);
    }
    return reasons;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DemoBadge label="Sample Screener Data" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Stock Screener</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Filter sample NSE companies by valuation, growth, leverage, and dividend criteria — and save custom screens.
          </p>
        </div>

        <button
          onClick={() => setCriteria(DEFAULT_CRITERIA)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)] self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Criteria
        </button>
      </div>

      {/* Saved Screens Bar */}
      {savedScreens.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Saved Screens:</span>
          {savedScreens.map((sc) => (
            <div
              key={sc.id}
              className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
            >
              <button
                onClick={() => setCriteria(sc.criteria)}
                className="px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)] text-[var(--brand-blue)]"
              >
                {sc.name}
              </button>
              <button
                onClick={() => deleteScreen(sc.id)}
                className="px-2 py-1.5 text-[var(--text-muted)] hover:text-[var(--negative)] border-l border-[var(--border-subtle)]"
                aria-label={`Delete ${sc.name}`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Filter Controls Grid */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <SlidersHorizontal className="h-4 w-4 text-[var(--brand-blue)]" /> Filter Parameters
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={screenName}
              onChange={(e) => setScreenName(e.target.value)}
              placeholder="Name this screen..."
              className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs focus:outline-none focus:border-[var(--brand-blue)]"
            />
            <button
              onClick={() => {
                if (!screenName.trim()) return;
                saveScreen(screenName, criteria);
                setScreenName('');
              }}
              disabled={!screenName.trim()}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#2457D6] disabled:opacity-45 text-white text-xs font-semibold"
            >
              <BookmarkPlus className="h-3.5 w-3.5" /> Save Filter
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Sector</span>
            <select
              value={criteria.sector}
              onChange={(e) => setCriteria((c) => ({ ...c, sector: e.target.value }))}
              className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            >
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Market Cap Tier</span>
            <select
              value={criteria.marketCapTier}
              onChange={(e) =>
                setCriteria((c) => ({
                  ...c,
                  marketCapTier: e.target.value as ScreenerCriteria['marketCapTier'],
                }))
              }
              className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            >
              <option value="All">All Tiers</option>
              <option value="Large Cap">Large Cap</option>
              <option value="Mid Cap">Mid Cap</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">
              Max P/E Ratio: <strong className="tabular-nums">{criteria.maxPe}x</strong>
            </span>
            <input
              type="range"
              min={10}
              max={60}
              step={2}
              value={criteria.maxPe}
              onChange={(e) => setCriteria((c) => ({ ...c, maxPe: Number(e.target.value) }))}
              className="w-full accent-[#2457D6]"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">
              Max Debt/Equity: <strong className="tabular-nums">{criteria.maxDebtToEquity.toFixed(1)}</strong>
            </span>
            <input
              type="range"
              min={0.1}
              max={4}
              step={0.1}
              value={criteria.maxDebtToEquity}
              onChange={(e) =>
                setCriteria((c) => ({ ...c, maxDebtToEquity: Number(e.target.value) }))
              }
              className="w-full accent-[#2457D6]"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">
              Min Revenue Growth: <strong className="tabular-nums">{criteria.minRevenueGrowth}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={criteria.minRevenueGrowth}
              onChange={(e) =>
                setCriteria((c) => ({ ...c, minRevenueGrowth: Number(e.target.value) }))
              }
              className="w-full accent-[#1C9A85]"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">
              Min Profit Growth: <strong className="tabular-nums">{criteria.minProfitGrowth}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={criteria.minProfitGrowth}
              onChange={(e) =>
                setCriteria((c) => ({ ...c, minProfitGrowth: Number(e.target.value) }))
              }
              className="w-full accent-[#1C9A85]"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">
              Min Dividend Yield: <strong className="tabular-nums">{criteria.minDividendYield.toFixed(1)}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={3}
              step={0.2}
              value={criteria.minDividendYield}
              onChange={(e) =>
                setCriteria((c) => ({ ...c, minDividendYield: Number(e.target.value) }))
              }
              className="w-full accent-[#1C9A85]"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[var(--text-secondary)]">Sort Matches By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            >
              <option value="marketCapCr">Market Cap (High → Low)</option>
              <option value="peRatio">P/E Ratio (Low → High)</option>
              <option value="roePct">ROE % (High → Low)</option>
              <option value="revenueGrowthPct">Revenue Growth (High → Low)</option>
            </select>
          </label>
        </div>
      </section>

      {/* Results Table */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-sm font-bold">
            Matching Companies ({matchedStocks.length} of {DEMO_STOCKS.length})
          </span>
          <span className="text-xs text-[var(--text-muted)]">Click any row to open full research</span>
        </div>

        {matchedStocks.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold">No sample stocks match every filter simultaneously.</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Try relaxing Max P/E or Minimum Dividend Yield.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-5">Company</th>
                  <th className="py-2.5 px-3 text-right">Demo Price</th>
                  <th className="py-2.5 px-3 text-right">Market Cap</th>
                  <th className="py-2.5 px-3 text-right">P/E</th>
                  <th className="py-2.5 px-3 text-right">ROE</th>
                  <th className="py-2.5 px-5">Why It Matches</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {matchedStocks.map((s) => (
                  <tr
                    key={s.symbol}
                    onClick={() => openStockDetail(s.symbol)}
                    className="hover:bg-[var(--bg-subtle)]/70 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-5">
                      <div className="font-bold">{s.symbol}</div>
                      <div className="text-xs text-[var(--text-muted)]">{s.sector}</div>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      <div className="font-semibold">{formatINR(s.price)}</div>
                      <div
                        className={`text-[11px] font-medium ${
                          s.changePercent >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                        }`}
                      >
                        {formatSignedPercent(s.changePercent)}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right text-xs tabular-nums">
                      {formatMarketCapCr(s.marketCapCr)}
                    </td>
                    <td className="py-3 px-3 text-right text-xs font-semibold tabular-nums">
                      {s.peRatio.toFixed(1)}x
                    </td>
                    <td className="py-3 px-3 text-right text-xs tabular-nums">
                      {s.roePct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex flex-wrap gap-1.5">
                        {explainMatch(s).map((reason) => (
                          <span
                            key={reason}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--brand-teal)]/10 text-[var(--brand-teal)] text-[11px] font-medium"
                          >
                            <CheckCircle2 className="h-3 w-3" /> {reason}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
