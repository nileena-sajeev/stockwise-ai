import React, { useEffect, useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_STOCKS } from '../data/marketData';
import { DemoBadge } from '../components/common/DemoBadge';
import {
  formatDateTimeIN,
  formatINR,
  formatSignedINR,
  formatSignedPercent,
} from '../utils/formatters';

const ALLOCATION_COLORS = ['#2457D6', '#1C9A85', '#4F7DF3', '#E09F3E', '#7C6EE6', '#94A3B8'];

export const PaperTradingPage: React.FC = () => {
  const {
    portfolio,
    preselectedTradeSymbol,
    executePaperTrade,
    resetPaperPortfolio,
    openStockDetail,
  } = useApp();

  const [selectedSymbol, setSelectedSymbol] = useState<string>(preselectedTradeSymbol);
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [qtyInput, setQtyInput] = useState<string>('5');
  const [confirming, setConfirming] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setSelectedSymbol(preselectedTradeSymbol);
  }, [preselectedTradeSymbol]);

  const selectedStock = useMemo(
    () => DEMO_STOCKS.find((s) => s.symbol === selectedSymbol) ?? null,
    [selectedSymbol]
  );

  const quantity = Math.max(0, Math.floor(Number(qtyInput) || 0));
  const orderTotal = selectedStock ? Number((selectedStock.price * quantity).toFixed(2)) : 0;
  const currentHoldingQty = selectedStock
    ? (portfolio.holdings[selectedStock.symbol]?.quantity ?? 0)
    : 0;

  const holdingsList = useMemo(() => {
    return Object.values(portfolio.holdings).map((h) => {
      const stock = DEMO_STOCKS.find((s) => s.symbol === h.symbol);
      const isMissingSymbol = !stock;
      const cmp = stock ? stock.price : h.avgPrice;
      const invested = h.quantity * h.avgPrice;
      const currentValue = h.quantity * cmp;
      const pnl = isMissingSymbol ? 0 : currentValue - invested;
      const pnlPct = !isMissingSymbol && invested > 0 ? (pnl / invested) * 100 : 0;
      return {
        ...h,
        name: stock ? stock.name : `${h.symbol} (Unavailable Demo Symbol)`,
        sector: stock ? stock.sector : 'Unavailable',
        cmp,
        invested,
        currentValue,
        pnl,
        pnlPct,
        isMissingSymbol,
      };
    });
  }, [portfolio.holdings]);

  const totalInvested = holdingsList.reduce((acc, h) => acc + h.invested, 0);
  const totalHoldingsValue = holdingsList.reduce((acc, h) => acc + h.currentValue, 0);
  const totalPortfolioValue = portfolio.cashBalance + totalHoldingsValue;
  const totalUnrealizedPnl = totalHoldingsValue - totalInvested;
  const totalUnrealizedPct = totalInvested > 0 ? (totalUnrealizedPnl / totalInvested) * 100 : 0;
  const totalRealizedPnl = portfolio.realizedPnl ?? 0;

  const allocationData = useMemo(() => {
    const slices = holdingsList.map((h) => ({
      name: h.symbol,
      value: Number(h.currentValue.toFixed(2)),
    }));
    slices.push({
      name: 'Virtual Cash',
      value: Number(portfolio.cashBalance.toFixed(2)),
    });
    return slices.filter((s) => s.value > 0);
  }, [holdingsList, portfolio.cashBalance]);

  const handleConfirmOrder = () => {
    if (!selectedStock) {
      setFeedback({ ok: false, msg: `Demo stock "${selectedSymbol}" is unavailable.` });
      setConfirming(false);
      return;
    }
    const result = executePaperTrade(selectedStock.symbol, side, quantity);
    setFeedback({ ok: result.ok, msg: result.message });
    setConfirming(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DemoBadge label="Simulated Paper Trading" />
            <span className="text-xs text-[var(--text-muted)]">
              Virtual ₹1,00,000 balance • Persisted locally
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Paper Trading Simulator</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Practice position sizing and order execution using sample NSE prices without risking real capital.
          </p>
        </div>

        <button
          onClick={() => {
            resetPaperPortfolio();
            setFeedback(null);
            setConfirming(false);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-semibold self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Virtual Portfolio
        </button>
      </div>

      {/* Top Portfolio Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Total Portfolio Value</div>
          <div className="text-xl font-bold mt-1">{formatINR(totalPortfolioValue)}</div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-1">
            Base starting cash: ₹1,00,000.00
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Virtual Cash Available</div>
          <div className="text-xl font-bold text-[var(--brand-blue)] mt-1">
            {formatINR(portfolio.cashBalance)}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-1">Ready for simulated buys</div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Current Holdings Value</div>
          <div className="text-xl font-bold mt-1">{formatINR(totalHoldingsValue)}</div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-1">
            Invested: {formatINR(totalInvested)}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Unrealized P&amp;L</div>
          <div
            className={`text-xl font-bold mt-1 ${
              totalUnrealizedPnl >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
            }`}
          >
            {formatSignedINR(totalUnrealizedPnl)}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-1">
            {formatSignedPercent(totalUnrealizedPct)} on open cost
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Realized P&amp;L</div>
          <div
            className={`text-xl font-bold mt-1 ${
              totalRealizedPnl >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
            }`}
          >
            {formatSignedINR(totalRealizedPnl)}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-1">
            Closed SELL positions
          </div>
        </div>
      </section>

      {/* Main Grid: Order Ticket (Left 5) + Allocation & Holdings (Right 7) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Order Ticket */}
        <section className="xl:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[var(--brand-blue)]" /> Simulate Order
            </h2>
            <DemoBadge label="NO REAL MONEY" />
          </div>

          <div className="space-y-3 text-sm">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Select Demo Stock
              </span>
              <select
                value={selectedSymbol}
                onChange={(e) => {
                  setSelectedSymbol(e.target.value);
                  setConfirming(false);
                  setFeedback(null);
                }}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold"
              >
                {DEMO_STOCKS.map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol} — {formatINR(s.price)} ({s.name})
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs tabular-nums">
              <span>
                Demo Price:{' '}
                <strong>{selectedStock ? formatINR(selectedStock.price) : 'Unavailable'}</strong>
              </span>
              <span>
                You Hold: <strong>{currentHoldingQty} shares</strong>
              </span>
            </div>

            {!selectedStock && (
              <div className="p-3 rounded-lg bg-[var(--negative-bg)] text-[var(--negative)] text-xs flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Stock symbol &ldquo;{selectedSymbol}&rdquo; is not available in the demo dataset.
                  Select a valid stock above.
                </span>
              </div>
            )}

            {/* Buy / Sell Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setSide('BUY');
                  setConfirming(false);
                }}
                className={`py-2 rounded-md text-xs font-bold transition-colors ${
                  side === 'BUY'
                    ? 'bg-[var(--positive)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                BUY (Simulate)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSide('SELL');
                  setConfirming(false);
                }}
                className={`py-2 rounded-md text-xs font-bold transition-colors ${
                  side === 'SELL'
                    ? 'bg-[var(--negative)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                SELL (Simulate)
              </button>
            </div>

            {/* Quantity Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">Quantity (Shares)</span>
                <div className="flex gap-1.5">
                  {[1, 5, 10, 25].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setQtyInput(String(n));
                        setConfirming(false);
                      }}
                      className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-blue)] text-[11px] font-semibold"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                min={1}
                step={1}
                value={qtyInput}
                onChange={(e) => {
                  setQtyInput(e.target.value);
                  setConfirming(false);
                }}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold tabular-nums focus:outline-none focus:border-[var(--brand-blue)]"
              />
            </div>

            {/* Order Summary */}
            <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-1 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Estimated Order Value</span>
                <span className="font-bold text-sm">{formatINR(orderTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Virtual Cash After Order</span>
                <span>
                  {side === 'BUY'
                    ? formatINR(portfolio.cashBalance - orderTotal)
                    : formatINR(portfolio.cashBalance + orderTotal)}
                </span>
              </div>
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                  feedback.ok
                    ? 'bg-[var(--positive-bg)] text-[var(--positive)]'
                    : 'bg-[var(--negative-bg)] text-[var(--negative)]'
                }`}
              >
                {feedback.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.msg}</span>
              </div>
            )}

            {!confirming ? (
              <button
                type="button"
                disabled={!selectedStock || quantity <= 0}
                onClick={() => setConfirming(true)}
                className="w-full py-2.5 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] disabled:opacity-45 text-white text-sm font-semibold transition-colors"
              >
                Review Simulated {side} Order
              </button>
            ) : selectedStock ? (
              <div className="p-3.5 rounded-xl border border-[var(--brand-blue)]/40 bg-[#2457D6]/5 space-y-2.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Confirm simulated {side} of {quantity} {selectedStock.symbol} @{' '}
                  {formatINR(selectedStock.price)} ({formatINR(orderTotal)})?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    className="py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    className={`py-2 rounded-lg text-white text-xs font-bold ${
                      side === 'BUY' ? 'bg-[var(--positive)]' : 'bg-[var(--negative)]'
                    }`}
                  >
                    Confirm {side}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Allocation Chart + Holdings */}
        <div className="xl:col-span-7 space-y-6">
          {/* Allocation Chart */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold mb-1">Portfolio Allocation</h2>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Virtual holdings vs cash reserve
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {allocationData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: number) => formatINR(val)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 text-xs tabular-nums">
                {allocationData.map((slice, idx) => {
                  const pct = ((slice.value / totalPortfolioValue) * 100).toFixed(1);
                  return (
                    <div key={slice.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-medium">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
                          }}
                        />
                        {slice.name}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {formatINR(slice.value)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Holdings Table */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-base font-bold">Virtual Holdings ({holdingsList.length})</h2>
            </div>

            {holdingsList.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold">No virtual positions yet</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Use the Simulate Order ticket on the left to buy your first demo shares.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="py-2.5 px-4">Stock</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                      <th className="py-2.5 px-3 text-right">Avg Buy</th>
                      <th className="py-2.5 px-3 text-right">Demo CMP</th>
                      <th className="py-2.5 px-3 text-right">Value</th>
                      <th className="py-2.5 px-4 text-right">Unrealized P&amp;L</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] tabular-nums">
                    {holdingsList.map((h) => {
                      const up = h.pnl >= 0;
                      return (
                        <tr
                          key={h.symbol}
                          onClick={() => {
                            if (!h.isMissingSymbol) openStockDetail(h.symbol);
                          }}
                          className={
                            h.isMissingSymbol
                              ? 'opacity-75'
                              : 'hover:bg-[var(--bg-subtle)]/70 cursor-pointer'
                          }
                        >
                          <td className="py-3 px-4">
                            <div className="font-bold">{h.symbol}</div>
                            {h.isMissingSymbol && (
                              <div className="text-[10px] text-[var(--negative)]">
                                Unavailable in demo feed
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">{h.quantity}</td>
                          <td className="py-3 px-3 text-right text-xs">{formatINR(h.avgPrice)}</td>
                          <td className="py-3 px-3 text-right text-xs">
                            {h.isMissingSymbol ? '—' : formatINR(h.cmp)}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold">
                            {formatINR(h.currentValue)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {h.isMissingSymbol ? (
                              <span className="text-xs text-[var(--text-muted)]">—</span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-bold ${
                                  up ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                                }`}
                              >
                                {up ? (
                                  <TrendingUp className="h-3.5 w-3.5" />
                                ) : (
                                  <TrendingDown className="h-3.5 w-3.5" />
                                )}
                                {formatSignedINR(h.pnl)} ({formatSignedPercent(h.pnlPct)})
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Transaction History */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <h2 className="text-base font-bold">
            Simulated Transaction History ({portfolio.transactions.length})
          </h2>
        </div>
        {portfolio.transactions.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            No simulated transactions executed yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-5">Date &amp; Time</th>
                  <th className="py-2.5 px-3">Side</th>
                  <th className="py-2.5 px-3">Stock</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-5 text-right">Realized P&amp;L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {portfolio.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 px-5 text-[var(--text-muted)] whitespace-nowrap">
                      {formatDateTimeIN(tx.timestamp)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          tx.side === 'BUY'
                            ? 'bg-[var(--positive-bg)] text-[var(--positive)]'
                            : 'bg-[var(--negative-bg)] text-[var(--negative)]'
                        }`}
                      >
                        {tx.side}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold">
                      {tx.symbol} <span className="text-[var(--text-muted)]">({tx.name})</span>
                    </td>
                    <td className="py-2.5 px-3 text-right">{tx.quantity}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(tx.price)}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{formatINR(tx.total)}</td>
                    <td className="py-2.5 px-5 text-right font-semibold">
                      {tx.side === 'SELL' && typeof tx.realizedPnl === 'number' ? (
                        <span
                          className={
                            tx.realizedPnl >= 0
                              ? 'text-[var(--positive)]'
                              : 'text-[var(--negative)]'
                          }
                        >
                          {formatSignedINR(tx.realizedPnl)}
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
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
