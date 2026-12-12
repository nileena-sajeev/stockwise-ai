import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  BookOpen,
  Compass,
  Sparkles,
  Wallet,
  Flame,
  Eye,
  Lightbulb,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEMO_INDICES,
  DEMO_STOCKS,
  SAMPLE_AI_INSIGHT_OF_DAY,
  SECTOR_PERFORMANCE,
} from '../data/marketData';
import { ACADEMY_CHAPTERS } from '../data/academyData';
import { Timeframe } from '../types';
import { DemoBadge } from '../components/common/DemoBadge';
import {
  formatINR,
  formatMarketCapCr,
  formatNumberIN,
  formatSignedPercent,
  getLocalGreeting,
} from '../utils/formatters';

type SnapshotTab = 'gainers' | 'losers' | 'active' | 'sectors';

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '6M', '1Y'];

export const OverviewPage: React.FC = () => {
  const {
    completedChapters,
    currentLearningLevel,
    streakDays,
    openChapter,
    openStockDetail,
    setActivePage,
    askAI,
  } = useApp();

  const [selectedInstrument, setSelectedInstrument] = useState<string>('NIFTY50');
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [snapshotTab, setSnapshotTab] = useState<SnapshotTab>('gainers');

  const nextChapter = useMemo(() => {
    return (
      ACADEMY_CHAPTERS.find((c) => !completedChapters.includes(c.id)) ??
      ACADEMY_CHAPTERS[ACADEMY_CHAPTERS.length - 1]
    );
  }, [completedChapters]);

  const progressPct = Math.round((completedChapters.length / ACADEMY_CHAPTERS.length) * 100);
  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  const chartOptions = useMemo(
    () => [
      ...DEMO_INDICES.map((idx) => ({
        id: idx.id,
        label: idx.name,
        sublabel: idx.exchange,
        value: idx.value,
        isCurrency: false,
        changePercent: idx.changePercent,
        series: idx.series,
      })),
      ...DEMO_STOCKS.slice(0, 5).map((s) => ({
        id: s.symbol,
        label: s.symbol,
        sublabel: s.name,
        value: s.price,
        isCurrency: true,
        changePercent: s.changePercent,
        series: s.series,
      })),
    ],
    []
  );

  const activeInstrument =
    chartOptions.find((o) => o.id === selectedInstrument) ?? chartOptions[0];
  const activeSeries = activeInstrument.series[timeframe];
  const firstPoint = activeSeries[0]?.price ?? activeInstrument.value;
  const lastPoint = activeSeries[activeSeries.length - 1]?.price ?? activeInstrument.value;
  const periodChangePct =
    timeframe === '1D'
      ? activeInstrument.changePercent
      : ((lastPoint - firstPoint) / firstPoint) * 100;
  const isPositiveChart = periodChangePct >= 0;

  const topGainers = useMemo(
    () => [...DEMO_STOCKS].sort((a, b) => b.changePercent - a.changePercent).slice(0, 5),
    []
  );
  const topLosers = useMemo(
    () => [...DEMO_STOCKS].sort((a, b) => a.changePercent - b.changePercent).slice(0, 5),
    []
  );
  const mostActive = useMemo(
    () => [...DEMO_STOCKS].sort((a, b) => b.volumeLakhs - a.volumeLakhs).slice(0, 5),
    []
  );

  const tableStocks =
    snapshotTab === 'gainers'
      ? topGainers
      : snapshotTab === 'losers'
      ? topLosers
      : mostActive;

  return (
    <div className="space-y-6">
      {/* A. Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <DemoBadge label="Sample Market Data" />
            <span className="text-xs text-[var(--text-muted)]">NSE / BSE Educational Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
            {getLocalGreeting()}! Ready to understand the market?
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
            Explore Indian market benchmarks with clearly labeled demo figures, build lasting
            conviction in the Academy, or practice risk-free with ₹1,00,000 in virtual capital.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => openChapter(nextChapter.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            Continue Learning
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* B. Market Overview — Horizontal Benchmark Strip */}
      <section aria-label="Sample Market Overview">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Benchmark Indices (Demo Data)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Click any index to inspect its trend below
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEMO_INDICES.map((idx) => {
            const up = idx.changePercent >= 0;
            const sparkData = idx.sparkline.map((v, i) => ({ i, v }));
            const selected = selectedInstrument === idx.id;

            return (
              <button
                key={idx.id}
                onClick={() => setSelectedInstrument(idx.id)}
                className={`text-left rounded-xl border bg-[var(--bg-surface)] p-4 transition-all hover:border-[var(--border-strong)] ${
                  selected
                    ? 'border-[var(--brand-blue)] ring-1 ring-[var(--brand-blue)]/25'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                        {idx.name}
                      </span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                        {idx.exchange} • DEMO
                      </span>
                    </div>
                    <div className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-[var(--text-primary)]">
                      {formatNumberIN(idx.value)}
                    </div>
                    <div
                      className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                        up ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                      }`}
                    >
                      {up ? (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      )}
                      {idx.change >= 0 ? '+' : ''}
                      {formatNumberIN(idx.change)} ({formatSignedPercent(idx.changePercent)})
                    </div>
                  </div>

                  {/* Mini Sparkline */}
                  <div className="w-24 h-14 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sparkData}>
                        <Line
                          type="monotone"
                          dataKey="v"
                          stroke={up ? '#117a53' : '#c4373b'}
                          strokeWidth={2}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Editorial Grid: Analytics Anchor (Left 8 cols) + Learning & Quick Actions (Right 4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Main Chart + Market Snapshot Table */}
        <div className="xl:col-span-8 space-y-6">
          {/* C. Main Analytics Chart */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    aria-label="Select chart instrument"
                    value={selectedInstrument}
                    onChange={(e) => setSelectedInstrument(e.target.value)}
                    className="text-base font-bold bg-transparent text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1 focus:outline-none focus:border-[var(--brand-blue)]"
                  >
                    {chartOptions.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-[var(--bg-surface)]">
                        {opt.label} ({opt.sublabel})
                      </option>
                    ))}
                  </select>
                  <DemoBadge />
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-2xl font-bold tabular-nums">
                    {activeInstrument.isCurrency
                      ? formatINR(activeInstrument.value)
                      : formatNumberIN(activeInstrument.value)}
                  </span>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isPositiveChart ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                    }`}
                  >
                    {formatSignedPercent(periodChangePct)} ({timeframe})
                  </span>
                </div>
              </div>

              {/* Timeframe Selector */}
              <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1 self-start">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      timeframe === tf
                        ? 'bg-[var(--bg-surface)] text-[var(--brand-blue)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[270px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activeSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="overviewChartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isPositiveChart ? '#117a53' : '#c4373b'}
                        stopOpacity={0.18}
                      />
                      <stop
                        offset="100%"
                        stopColor={isPositiveChart ? '#117a53' : '#c4373b'}
                        stopOpacity={0.0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                    tickFormatter={(v: number) =>
                      activeInstrument.isCurrency ? `₹${Math.round(v)}` : formatNumberIN(v, 0)
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                    }}
                    formatter={(val: number) => [
                      activeInstrument.isCurrency ? formatINR(val) : formatNumberIN(val),
                      `${activeInstrument.label} (Demo)`,
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke={isPositiveChart ? '#117a53' : '#c4373b'}
                    strokeWidth={2}
                    fill="url(#overviewChartGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* D. Market Activity — Compact Editorial Table */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    Market Snapshot
                  </h2>
                  <DemoBadge label="Sample Quotes" />
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Click any stock to open full company research &amp; financials
                </p>
              </div>

              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 self-start">
                {(
                  [
                    { id: 'gainers', label: 'Top Gainers' },
                    { id: 'losers', label: 'Top Losers' },
                    { id: 'active', label: 'Most Active' },
                    { id: 'sectors', label: 'Sectors' },
                  ] as { id: SnapshotTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSnapshotTab(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      snapshotTab === tab.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {snapshotTab !== 'sectors' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-canvas)]/60">
                      <th className="py-2.5 px-5">Company</th>
                      <th className="py-2.5 px-3">Sector</th>
                      <th className="py-2.5 px-3 text-right">Demo Price</th>
                      <th className="py-2.5 px-3 text-right">Change</th>
                      <th className="py-2.5 px-5 text-right hidden sm:table-cell">Market Cap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                    {tableStocks.map((stock) => {
                      const up = stock.changePercent >= 0;
                      return (
                        <tr
                          key={stock.symbol}
                          onClick={() => openStockDetail(stock.symbol)}
                          className="hover:bg-[var(--bg-subtle)]/70 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-5">
                            <div className="font-semibold text-[var(--text-primary)]">
                              {stock.symbol}
                            </div>
                            <div className="text-xs text-[var(--text-muted)] truncate max-w-[190px]">
                              {stock.name}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-xs text-[var(--text-secondary)]">
                            {stock.sector}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold tabular-nums">
                            {formatINR(stock.price)}
                          </td>
                          <td className="py-3 px-3 text-right tabular-nums">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${
                                up
                                  ? 'bg-[var(--positive-bg)] text-[var(--positive)]'
                                  : 'bg-[var(--negative-bg)] text-[var(--negative)]'
                              }`}
                            >
                              {formatSignedPercent(stock.changePercent)}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right text-xs text-[var(--text-secondary)] tabular-nums hidden sm:table-cell">
                            {formatMarketCapCr(stock.marketCapCr)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SECTOR_PERFORMANCE.map((sec) => {
                  const up = sec.changePercent >= 0;
                  return (
                    <button
                      key={sec.sector}
                      onClick={() => openStockDetail(sec.leaders[0])}
                      className="flex items-center justify-between p-3 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-canvas)]/50 text-left transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {sec.sector}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">
                          Sample leaders: {sec.leaders.join(', ')}
                        </div>
                      </div>
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          up ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                        }`}
                      >
                        {formatSignedPercent(sec.changePercent)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Columns: Learning Progress, AI Insight, Quick Actions */}
        <div className="xl:col-span-4 space-y-6">
          {/* E. Learning Progress — Distinct Visual Treatment */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-teal)]">
                  Stock Market Academy
                </span>
                <h2 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                  Your Learning Progress
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                <Flame className="h-3.5 w-3.5" /> {streakDays}d streak
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* SVG Progress Ring */}
              <div className="relative h-20 w-20 shrink-0">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--border-subtle)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--brand-teal)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-bold tabular-nums">{progressPct}%</span>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs text-[var(--text-muted)]">Current Level</div>
                <div className="text-base font-bold text-[var(--text-primary)]">
                  {currentLearningLevel}
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
                  {completedChapters.length} of {ACADEMY_CHAPTERS.length} chapters completed
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
              <div className="text-xs text-[var(--text-muted)] mb-2">
                Up next: <strong className="text-[var(--text-primary)]">Ch. {nextChapter.number}: {nextChapter.title}</strong>
              </div>
              <button
                onClick={() => openChapter(nextChapter.id)}
                className="w-full py-2.5 px-4 rounded-lg bg-[var(--brand-teal)] hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-opacity"
              >
                Continue Learning <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>

          {/* F. AI Insight of the Day */}
          <section className="rounded-xl border border-[#2457D6]/25 bg-[var(--bg-surface)] p-5 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2457D6] to-[#1C9A85]" />
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-blue)]">
                <Sparkles className="h-3.5 w-3.5" /> AI Insight of the Day
              </span>
              <DemoBadge label="Sample Insight" />
            </div>

            <h3 className="text-[15px] font-bold text-[var(--text-primary)] leading-snug">
              {SAMPLE_AI_INSIGHT_OF_DAY.title}
            </h3>

            <div className="mt-3 space-y-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mb-1">
                  <Eye className="h-3.5 w-3.5 text-[var(--brand-blue)]" /> Observed Information
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {SAMPLE_AI_INSIGHT_OF_DAY.observed[0]}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mb-1">
                  <Lightbulb className="h-3.5 w-3.5 text-[var(--brand-teal)]" /> Possible Explanation
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {SAMPLE_AI_INSIGHT_OF_DAY.possibleExplanation[0]}
                </p>
              </div>

              <p className="text-[var(--text-secondary)] leading-relaxed">
                <strong className="text-[var(--text-primary)]">What to learn:</strong>{' '}
                {SAMPLE_AI_INSIGHT_OF_DAY.whatToLearn}
              </p>
            </div>

            <button
              onClick={() => askAI('Why do stock prices rise or fall?')}
              className="mt-3 w-full py-2 px-3 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--brand-blue)] flex items-center justify-center gap-1.5 transition-colors"
            >
              Discuss with AI Analyst <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>

          {/* G. Quick Actions */}
          <section>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setActivePage('explorer')}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-blue)] text-left transition-colors"
              >
                <Compass className="h-4 w-4 text-[var(--brand-blue)] mb-2" />
                <div className="text-xs font-bold text-[var(--text-primary)]">Explore Stocks</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">14 NSE profiles</div>
              </button>

              <button
                onClick={() => setActivePage('analyst')}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-blue)] text-left transition-colors"
              >
                <Sparkles className="h-4 w-4 text-[var(--brand-blue)] mb-2" />
                <div className="text-xs font-bold text-[var(--text-primary)]">Ask AI</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Guided analysis</div>
              </button>

              <button
                onClick={() => setActivePage('paper-trading')}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-teal)] text-left transition-colors"
              >
                <Wallet className="h-4 w-4 text-[var(--brand-teal)] mb-2" />
                <div className="text-xs font-bold text-[var(--text-primary)]">Paper Trading</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">₹1L virtual cash</div>
              </button>

              <button
                onClick={() => setActivePage('learn')}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-teal)] text-left transition-colors"
              >
                <BookOpen className="h-4 w-4 text-[var(--brand-teal)] mb-2" />
                <div className="text-xs font-bold text-[var(--text-primary)]">Academy</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">15 guided lessons</div>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
