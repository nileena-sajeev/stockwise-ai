import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Bookmark,
  Check,
  GitCompare,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_STOCKS } from '../data/marketData';
import { DEMO_NEWS } from '../data/newsData';
import { Stock, Timeframe } from '../types';
import { DemoBadge } from '../components/common/DemoBadge';
import {
  formatINR,
  formatMarketCapCr,
  formatSignedPercent,
} from '../utils/formatters';

type SortKey = 'marketCapCr' | 'price' | 'changePercent' | 'peRatio';
const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '6M', '1Y'];

export const MarketExplorerPage: React.FC = () => {
  const {
    selectedStockSymbol,
    setSelectedStockSymbol,
    isInWatchlist,
    toggleWatchlist,
    tradeStock,
    askAI,
    setActivePage,
  } = useApp();

  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortKey>('marketCapCr');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [compareSymbols, setCompareSymbols] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(DEMO_STOCKS.map((s) => s.sector)))],
    []
  );

  const filteredStocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEMO_STOCKS.filter((s) => {
      const matchesQuery =
        !q ||
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q);
      const matchesSector = sectorFilter === 'All' || s.sector === sectorFilter;
      return matchesQuery && matchesSector;
    }).sort((a, b) => {
      const diff = a[sortBy] - b[sortBy];
      return sortDir === 'desc' ? -diff : diff;
    });
  }, [query, sectorFilter, sortBy, sortDir]);

  const selectedStock = useMemo(
    () => DEMO_STOCKS.find((s) => s.symbol === selectedStockSymbol) ?? null,
    [selectedStockSymbol]
  );

  const toggleCompare = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompareSymbols((prev) => {
      if (prev.includes(symbol)) return prev.filter((s) => s !== symbol);
      if (prev.length >= 3) return [...prev.slice(1), symbol];
      return [...prev, symbol];
    });
  };

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(key);
      setSortDir('desc');
    }
  };

  if (selectedStock) {
    return (
      <StockDetailView
        stock={selectedStock}
        onBack={() => setSelectedStockSymbol(null)}
        inWatchlist={isInWatchlist(selectedStock.symbol)}
        onToggleWatchlist={() => toggleWatchlist(selectedStock.symbol)}
        onTrade={() => tradeStock(selectedStock.symbol)}
        onAskAI={() => askAI(`Explain ${selectedStock.name} (${selectedStock.symbol}) in simple terms.`)}
        onOpenNews={() => setActivePage('news')}
      />
    );
  }

  const comparedStocks = DEMO_STOCKS.filter((s) => compareSymbols.includes(s.symbol));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DemoBadge label="Sample NSE Dataset" />
            <span className="text-xs text-[var(--text-muted)]">14 Companies • Research Workspace</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Market Explorer</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Search Indian businesses, filter by sector, compare fundamentals, or inspect company research briefs.
          </p>
        </div>

        {compareSymbols.length > 0 && (
          <button
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2457D6] text-white text-xs font-semibold shadow-xs hover:bg-[#1d47b5] transition-colors self-start"
          >
            <GitCompare className="h-4 w-4" />
            Compare Selected ({compareSymbols.length}/3)
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by symbol, company name, or sector..."
            className="w-full h-10 pl-9 pr-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-[var(--brand-blue)]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by sector"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
          >
            {sectors.map((sec) => (
              <option key={sec} value={sec}>
                Sector: {sec}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort stocks"
            value={`${sortBy}-${sortDir}`}
            onChange={(e) => {
              const [k, d] = e.target.value.split('-') as [SortKey, 'asc' | 'desc'];
              setSortBy(k);
              setSortDir(d);
            }}
            className="h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="marketCapCr-desc">Sort: Market Cap (High → Low)</option>
            <option value="marketCapCr-asc">Sort: Market Cap (Low → High)</option>
            <option value="changePercent-desc">Sort: % Change (Top Gainers)</option>
            <option value="changePercent-asc">Sort: % Change (Top Losers)</option>
            <option value="price-desc">Sort: Price (High → Low)</option>
            <option value="price-asc">Sort: Price (Low → High)</option>
            <option value="peRatio-asc">Sort: P/E Ratio (Low → High)</option>
          </select>
        </div>
      </div>

      {/* Sortable Financial Table */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        {filteredStocks.length === 0 ? (
          <div className="py-14 text-center px-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              No matching demo companies found
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Try clearing your search or selecting &ldquo;All&rdquo; sectors.
            </p>
            <button
              onClick={() => {
                setQuery('');
                setSectorFilter('All');
              }}
              className="mt-4 px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-3 px-4">Compare</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-3">Sector</th>
                  <th
                    onClick={() => handleSort('price')}
                    className="py-3 px-3 text-right cursor-pointer hover:text-[var(--text-primary)]"
                  >
                    Demo Price {sortBy === 'price' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </th>
                  <th
                    onClick={() => handleSort('changePercent')}
                    className="py-3 px-3 text-right cursor-pointer hover:text-[var(--text-primary)]"
                  >
                    1D % {sortBy === 'changePercent' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </th>
                  <th
                    onClick={() => handleSort('marketCapCr')}
                    className="py-3 px-3 text-right cursor-pointer hover:text-[var(--text-primary)]"
                  >
                    Market Cap {sortBy === 'marketCapCr' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </th>
                  <th
                    onClick={() => handleSort('peRatio')}
                    className="py-3 px-3 text-right cursor-pointer hover:text-[var(--text-primary)] hidden md:table-cell"
                  >
                    P/E {sortBy === 'peRatio' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </th>
                  <th className="py-3 px-4 text-right">Watchlist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {filteredStocks.map((stock) => {
                  const up = stock.changePercent >= 0;
                  const saved = isInWatchlist(stock.symbol);
                  const compared = compareSymbols.includes(stock.symbol);

                  return (
                    <tr
                      key={stock.symbol}
                      onClick={() => setSelectedStockSymbol(stock.symbol)}
                      className="hover:bg-[var(--bg-subtle)]/70 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4" onClick={(e) => toggleCompare(stock.symbol, e)}>
                        <button
                          type="button"
                          aria-label={`Compare ${stock.symbol}`}
                          className={`h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                            compared
                              ? 'bg-[#2457D6] border-[#2457D6] text-white'
                              : 'border-[var(--border-strong)] hover:border-[var(--brand-blue)]'
                          }`}
                        >
                          {compared && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[var(--text-primary)]">{stock.symbol}</div>
                        <div className="text-xs text-[var(--text-muted)]">{stock.name}</div>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)]">
                        {stock.sector}
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold tabular-nums">
                        {formatINR(stock.price)}
                      </td>
                      <td className="py-3.5 px-3 text-right tabular-nums">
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
                      <td className="py-3.5 px-3 text-right text-xs font-medium tabular-nums">
                        {formatMarketCapCr(stock.marketCapCr)}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs tabular-nums hidden md:table-cell">
                        {stock.peRatio.toFixed(1)}x
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => toggleWatchlist(stock.symbol)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            saved
                              ? 'border-[var(--brand-blue)] bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                          aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
                        >
                          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Compact Comparison Modal */}
      {showCompareModal && comparedStocks.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]">
          <div className="w-full max-w-3xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Side-by-Side Sample Comparison</h3>
                <DemoBadge />
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                    <th className="pb-3">Metric</th>
                    {comparedStocks.map((s) => (
                      <th key={s.symbol} className="pb-3 font-bold text-[var(--text-primary)]">
                        {s.symbol}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] tabular-nums">
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">Demo Price</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5 font-semibold">
                        {formatINR(s.price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">Market Cap</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5">
                        {formatMarketCapCr(s.marketCapCr)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">P/E Ratio</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5">
                        {s.peRatio.toFixed(1)}x
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">ROE %</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5">
                        {s.roePct.toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">Debt / Equity</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5">
                        {s.debtToEquity.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">Revenue Growth</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5">
                        +{s.revenueGrowthPct.toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[var(--text-secondary)]">Dividend Yield</td>
                    {comparedStocks.map((s) => (
                      <td key={s.symbol} className="py-2.5">
                        {s.dividendYieldPct.toFixed(2)}%
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface StockDetailProps {
  stock: Stock;
  onBack: () => void;
  inWatchlist: boolean;
  onToggleWatchlist: () => void;
  onTrade: () => void;
  onAskAI: () => void;
  onOpenNews: () => void;
}

const StockDetailView: React.FC<StockDetailProps> = ({
  stock,
  onBack,
  inWatchlist,
  onToggleWatchlist,
  onTrade,
  onAskAI,
  onOpenNews,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('6M');
  const series = stock.series[timeframe];
  const up = stock.changePercent >= 0;
  const relatedNews = useMemo(
    () => DEMO_NEWS.filter((n) => n.relatedSymbols.includes(stock.symbol)),
    [stock.symbol]
  );

  return (
    <div className="space-y-6">
      {/* Top Back & Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-blue)] hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Market Explorer
          </button>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">{stock.name}</h1>
            <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-xs font-bold">
              {stock.exchange}: {stock.symbol}
            </span>
            <DemoBadge label="DEMO RESEARCH DATA" />
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {stock.sector} • {stock.marketCapTier} • Educational Company Profile
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onToggleWatchlist}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              inWatchlist
                ? 'border-[var(--brand-blue)] bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${inWatchlist ? 'fill-current' : ''}`} />
            {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
          </button>

          <button
            onClick={onAskAI}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand-blue)]" /> Ask AI
          </button>

          <button
            onClick={onTrade}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] text-white text-xs font-semibold"
          >
            <Wallet className="h-3.5 w-3.5" /> Simulate Paper Trade
          </button>
        </div>
      </div>

      {/* Price Chart + Grouped Valuation Sheet */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Sample Price</div>
              <div className="flex items-baseline gap-3 mt-0.5">
                <span className="text-3xl font-bold tabular-nums">{formatINR(stock.price)}</span>
                <span
                  className={`inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${
                    up ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                  }`}
                >
                  {up ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {stock.change >= 0 ? '+' : ''}
                  {stock.change.toFixed(2)} ({formatSignedPercent(stock.changePercent)})
                </span>
              </div>
            </div>

            <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1 self-start">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    timeframe === tf
                      ? 'bg-[var(--bg-surface)] text-[var(--brand-blue)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[270px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="stockDetailGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={up ? '#117a53' : '#c4373b'} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={up ? '#117a53' : '#c4373b'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                  tickFormatter={(v: number) => `₹${Math.round(v)}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(v: number) => [formatINR(v), `${stock.symbol} (Demo)`]}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={up ? '#117a53' : '#c4373b'}
                  strokeWidth={2}
                  fill="url(#stockDetailGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Coherent Grouped Financial Metrics Panel */}
        <section className="xl:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
            <h2 className="text-sm font-bold">Key Financial Snapshot</h2>
            <DemoBadge />
          </div>

          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs tabular-nums">
            <div>
              <div className="text-[var(--text-muted)]">Market Cap</div>
              <div className="font-bold text-sm mt-0.5">{formatMarketCapCr(stock.marketCapCr)}</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">P/E Ratio</div>
              <div className="font-bold text-sm mt-0.5">{stock.peRatio.toFixed(1)}x</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">EPS (TTM)</div>
              <div className="font-bold text-sm mt-0.5">₹{stock.eps.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">ROE</div>
              <div className="font-bold text-sm mt-0.5">{stock.roePct.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Debt / Equity</div>
              <div className="font-bold text-sm mt-0.5">{stock.debtToEquity.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Dividend Yield</div>
              <div className="font-bold text-sm mt-0.5">{stock.dividendYieldPct.toFixed(2)}%</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Revenue Growth</div>
              <div className="font-bold text-sm mt-0.5 text-[var(--positive)]">
                +{stock.revenueGrowthPct.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Profit Growth</div>
              <div className="font-bold text-sm mt-0.5 text-[var(--positive)]">
                +{stock.profitGrowthPct.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] text-xs">
            <div className="flex justify-between text-[var(--text-muted)] mb-1.5">
              <span>52W Low: {formatINR(stock.low52W)}</span>
              <span>52W High: {formatINR(stock.high52W)}</span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] relative overflow-hidden">
              <div
                className="h-full bg-[var(--brand-blue)] rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      5,
                      ((stock.price - stock.low52W) / (stock.high52W - stock.low52W)) * 100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Company Overview + Revenue/Profit Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="text-base font-bold">Business Overview</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{stock.overview}</p>

          <div className="space-y-3 pt-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--positive)] mb-1.5">
                Key Strengths
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                {stock.strengths.map((str, i) => (
                  <li key={i}>{str}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--negative)] mb-1.5">
                Key Risks to Monitor
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                {stock.risks.map((risk, i) => (
                  <li key={i}>{risk}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold">Revenue &amp; Net Profit Trend (₹ Crore)</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Illustrative annual trajectory (FY22–FY25E)
              </p>
            </div>
            <DemoBadge />
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stock.annualFinancials}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={65} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenueCr" name="Revenue (₹ Cr)" fill="#2457D6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profitCr" name="Net Profit (₹ Cr)" fill="#1C9A85" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Related Sample News */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold">Related Sample News</h2>
            <DemoBadge label="Demo Content" />
          </div>
          <button
            onClick={onOpenNews}
            className="text-xs font-semibold text-[var(--brand-blue)] hover:underline"
          >
            View all news →
          </button>
        </div>
        {relatedNews.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No specific sample headline tagged for {stock.symbol} right now. Explore News Intelligence for sector briefings.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {relatedNews.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-semibold text-[var(--brand-blue)]">{item.category}</span>
                  <span className="text-[var(--text-muted)]">{item.publishedLabel}</span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{item.aiSummary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
