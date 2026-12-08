import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { InteractiveWidgetType } from '../../types';
import { formatINR } from '../../utils/formatters';

export const InteractiveDiagram: React.FC<{ type: InteractiveWidgetType }> = ({ type }) => {
  if (type === 'none') return null;
  switch (type) {
    case 'stock-purchase-flow':
      return <StockPurchaseFlowWidget />;
    case 'supply-demand-simulator':
      return <SupplyDemandWidget />;
    case 'investing-vs-trading':
      return <InvestingVsTradingWidget />;
    case 'candlestick-explorer':
      return <CandlestickExplorerWidget />;
    case 'pe-valuation-sandbox':
      return <PeValuationSandbox />;
    case 'rsi-macd-visualizer':
      return <RsiTrendVisualizer />;
    case 'diversification-mixer':
      return <DiversificationMixer />;
    default:
      return null;
  }
};

const StockPurchaseFlowWidget: React.FC = () => {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: '1. Place Order',
      detail: 'You request to buy 10 shares of TCS at ₹4,186 via your trading interface.',
    },
    {
      title: '2. NSE Matching Engine',
      detail: 'NSE’s electronic order book matches your Buy Bid with a willing Seller’s Ask in milliseconds.',
    },
    {
      title: '3. Clearing & Funds',
      detail: 'The clearing corporation verifies funds from your bank and guarantees settlement safety.',
    },
    {
      title: '4. T+1 Demat Credit',
      detail: 'Within 1 business day (T+1), the 10 shares appear in your Demat account under your legal name.',
    },
  ];

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
            Interactive Diagram
          </span>
          <h4 className="text-sm font-bold">How a Stock Purchase Works in India</h4>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStep((s) => (s + 1) % steps.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2457D6] text-white text-xs font-semibold hover:bg-[#1d47b5]"
          >
            <Play className="h-3 w-3" /> Next Step
          </button>
          <button
            onClick={() => setStep(0)}
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Reset flow"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        {steps.map((item, i) => {
          const active = i === step;
          const passed = i < step;
          return (
            <button
              key={item.title}
              onClick={() => setStep(i)}
              className={`text-left p-3 rounded-lg border transition-all ${
                active
                  ? 'border-[var(--brand-blue)] bg-[var(--bg-surface)] shadow-xs'
                  : passed
                  ? 'border-[var(--brand-teal)]/50 bg-[var(--brand-teal)]/5'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-65'
              }`}
            >
              <div className="text-xs font-bold text-[var(--text-primary)] flex items-center justify-between">
                <span>{item.title}</span>
                {i < 3 && <ArrowRight className="h-3 w-3 text-[var(--text-muted)] hidden sm:inline" />}
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                {item.detail}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SupplyDemandWidget: React.FC = () => {
  const [buyerPressure, setBuyerPressure] = useState(65);
  const price = Math.round(1000 + (buyerPressure - 50) * 3.4);
  const sentiment =
    buyerPressure > 60
      ? 'Buyers are lifting higher Ask prices — upward momentum.'
      : buyerPressure < 40
      ? 'Sellers outnumber buyers — price adjusts downward to find bids.'
      : 'Balanced order book — tight sideways consolidation.';

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-3">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
          Interactive Simulator
        </span>
        <h4 className="text-sm font-bold">Supply &amp; Demand Price Discovery</h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        <div className="sm:col-span-2 space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-[var(--negative)]">Seller Pressure ({100 - buyerPressure}%)</span>
            <span className="text-[var(--positive)]">Buyer Demand ({buyerPressure}%)</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            value={buyerPressure}
            onChange={(e) => setBuyerPressure(Number(e.target.value))}
            className="w-full accent-[#2457D6]"
            aria-label="Buyer demand vs seller supply slider"
          />
          <p className="text-xs text-[var(--text-secondary)]">{sentiment}</p>
        </div>

        <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
          <div className="text-[11px] text-[var(--text-muted)]">Simulated Clearing Price</div>
          <div className="text-2xl font-bold tabular-nums mt-0.5">{formatINR(price, 0)}</div>
          <div
            className={`text-xs font-semibold tabular-nums ${
              price >= 1000 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
            }`}
          >
            {price >= 1000 ? '+' : ''}
            {(((price - 1000) / 1000) * 100).toFixed(1)}% vs base ₹1,000
          </div>
        </div>
      </div>
    </div>
  );
};

const InvestingVsTradingWidget: React.FC = () => {
  const [years, setYears] = useState(10);
  const [capital, setCapital] = useState(100000);

  const chartData = useMemo(() => {
    const rows = [];
    for (let y = 0; y <= years; y++) {
      rows.push({
        year: `Y${y}`,
        investing: Math.round(capital * Math.pow(1.13, y)),
        feeDrag: Math.round(capital * Math.pow(1.06, y)),
      });
    }
    return rows;
  }, [years, capital]);

  const finalVal = chartData[chartData.length - 1]?.investing ?? capital;

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
            Interactive Visualizer
          </span>
          <h4 className="text-sm font-bold">Time Horizon &amp; Compounding Effect (Hypothetical)</h4>
        </div>
        <div className="text-xs font-semibold tabular-nums text-[var(--brand-teal)]">
          Projected Value @ 13% CAGR: {formatINR(finalVal, 0)}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">
            Starting Capital: {formatINR(capital, 0)}
          </span>
          <input
            type="range"
            min={25000}
            max={500000}
            step={25000}
            value={capital}
            onChange={(e) => setCapital(Number(e.target.value))}
            className="w-full accent-[#2457D6]"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">
            Holding Horizon: {years} Years
          </span>
          <input
            type="range"
            min={3}
            max={20}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full accent-[#1C9A85]"
          />
        </label>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
              width={56}
            />
            <Tooltip
              formatter={(v: number) => formatINR(v, 0)}
              contentStyle={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="investing"
              name="Patient Investing (13% CAGR)"
              stroke="#1C9A85"
              fill="#1C9A85"
              fillOpacity={0.16}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="feeDrag"
              name="Overtrading / Fee Drag (6%)"
              stroke="#2457D6"
              fill="#2457D6"
              fillOpacity={0.08}
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const CandlestickExplorerWidget: React.FC = () => {
  const [open, setOpen] = useState(100);
  const [close, setClose] = useState(118);
  const [high, setHigh] = useState(125);
  const [low, setLow] = useState(92);

  const safeHigh = Math.max(high, open, close);
  const safeLow = Math.min(low, open, close);
  const minScale = 75;
  const maxScale = 140;
  const toY = (val: number) => 160 - ((val - minScale) / (maxScale - minScale)) * 140;

  const bullish = close >= open;
  const color = bullish ? '#117a53' : '#c4373b';
  const bodyTop = toY(Math.max(open, close));
  const bodyBottom = toY(Math.min(open, close));
  const bodyHeight = Math.max(4, bodyBottom - bodyTop);

  const applyPreset = (o: number, h: number, l: number, c: number) => {
    setOpen(o);
    setHigh(h);
    setLow(l);
    setClose(c);
  };

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
            Interactive Candlestick Lab
          </span>
          <h4 className="text-sm font-bold">Adjust OHLC Prices or Try Classic Candle Patterns</h4>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => applyPreset(96, 128, 94, 124)}
            className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium hover:border-[var(--brand-blue)]"
          >
            Bullish Marubozu
          </button>
          <button
            onClick={() => applyPreset(115, 122, 85, 119)}
            className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium hover:border-[var(--brand-blue)]"
          >
            Hammer Reversal
          </button>
          <button
            onClick={() => applyPreset(122, 127, 94, 98)}
            className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium hover:border-[var(--brand-blue)]"
          >
            Bearish Candle
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-4 flex justify-center bg-[var(--bg-surface)] rounded-lg border border-[var(--border-subtle)] p-3">
          <svg width="160" height="175" viewBox="0 0 160 175">
            <line x1="80" y1={toY(safeHigh)} x2="80" y2={toY(safeLow)} stroke={color} strokeWidth="3" />
            <rect x="58" y={bodyTop} width="44" height={bodyHeight} rx="3" fill={color} />
            <text x="110" y={toY(safeHigh) + 4} fontSize="10" fill="var(--text-muted)">
              High ₹{safeHigh}
            </text>
            <text x="110" y={toY(safeLow) + 4} fontSize="10" fill="var(--text-muted)">
              Low ₹{safeLow}
            </text>
            <text x="6" y={toY(open) + 4} fontSize="10" fill="var(--text-primary)">
              O ₹{open}
            </text>
            <text x="6" y={toY(close) + 4} fontSize="10" fontWeight="bold" fill={color}>
              C ₹{close}
            </text>
          </svg>
        </div>

        <div className="sm:col-span-8 space-y-2.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="text-[var(--text-secondary)]">Open: ₹{open}</span>
              <input
                type="range"
                min={85}
                max={130}
                value={open}
                onChange={(e) => setOpen(Number(e.target.value))}
                className="w-full accent-[#2457D6]"
              />
            </label>
            <label>
              <span className="text-[var(--text-secondary)]">Close: ₹{close}</span>
              <input
                type="range"
                min={85}
                max={130}
                value={close}
                onChange={(e) => setClose(Number(e.target.value))}
                className="w-full accent-[#2457D6]"
              />
            </label>
            <label>
              <span className="text-[var(--text-secondary)]">Intraday High: ₹{safeHigh}</span>
              <input
                type="range"
                min={90}
                max={135}
                value={high}
                onChange={(e) => setHigh(Number(e.target.value))}
                className="w-full accent-[#1C9A85]"
              />
            </label>
            <label>
              <span className="text-[var(--text-secondary)]">Intraday Low: ₹{safeLow}</span>
              <input
                type="range"
                min={80}
                max={125}
                value={low}
                onChange={(e) => setLow(Number(e.target.value))}
                className="w-full accent-[#1C9A85]"
              />
            </label>
          </div>
          <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <strong className={bullish ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}>
              {bullish ? 'Bullish Session:' : 'Bearish Session:'}
            </strong>{' '}
            {bullish
              ? 'Buyers pushed the closing price above the opening price.'
              : 'Sellers pushed the closing price below the opening price.'}{' '}
            Lower shadow length: ₹{Math.min(open, close) - safeLow}.
          </div>
        </div>
      </div>
    </div>
  );
};

const PeValuationSandbox: React.FC = () => {
  const [price, setPrice] = useState(1200);
  const [eps, setEps] = useState(40);
  const [sharesCr, setSharesCr] = useState(50);

  const pe = Number((price / eps).toFixed(1));
  const marketCapCr = Math.round(price * sharesCr);

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
          Interactive Valuation Sandbox
        </span>
        <h4 className="text-sm font-bold">Adjust Fictional Price &amp; Earnings to See P/E &amp; Market Cap</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Share Price: ₹{price}</span>
          <input
            type="range"
            min={200}
            max={3000}
            step={50}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full accent-[#2457D6]"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Annual EPS: ₹{eps}</span>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={eps}
            onChange={(e) => setEps(Number(e.target.value))}
            className="w-full accent-[#1C9A85]"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Shares: {sharesCr} Cr</span>
          <input
            type="range"
            min={10}
            max={200}
            step={10}
            value={sharesCr}
            onChange={(e) => setSharesCr(Number(e.target.value))}
            className="w-full accent-[#2457D6]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <div className="text-[11px] text-[var(--text-muted)]">P/E Ratio (Price ÷ EPS)</div>
          <div className="text-xl font-bold text-[var(--brand-blue)] mt-0.5">{pe}x</div>
        </div>
        <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <div className="text-[11px] text-[var(--text-muted)]">Market Cap</div>
          <div className="text-xl font-bold mt-0.5">₹{marketCapCr.toLocaleString('en-IN')} Cr</div>
        </div>
        <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-center">
          {pe > 35
            ? 'High multiple: investors expect fast future profit growth.'
            : pe < 15
            ? 'Low multiple: value territory or slower/cyclical earnings.'
            : 'Moderate multiple: balanced valuation relative to current earnings.'}
        </div>
      </div>
    </div>
  );
};

const RsiTrendVisualizer: React.FC = () => {
  const [regime, setRegime] = useState<'uptrend' | 'oversold'>('uptrend');
  const data =
    regime === 'uptrend'
      ? [
          { d: 'D1', p: 100, sma: 98, rsi: 54 },
          { d: 'D2', p: 104, sma: 99, rsi: 60 },
          { d: 'D3', p: 103, sma: 100, rsi: 57 },
          { d: 'D4', p: 109, sma: 102, rsi: 66 },
          { d: 'D5', p: 114, sma: 105, rsi: 72 },
          { d: 'D6', p: 112, sma: 107, rsi: 64 },
        ]
      : [
          { d: 'D1', p: 115, sma: 114, rsi: 48 },
          { d: 'D2', p: 108, sma: 112, rsi: 39 },
          { d: 'D3', p: 101, sma: 109, rsi: 31 },
          { d: 'D4', p: 95, sma: 106, rsi: 24 },
          { d: 'D5', p: 97, sma: 104, rsi: 29 },
          { d: 'D6', p: 102, sma: 103, rsi: 41 },
        ];

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
            Interactive Indicator Explorer
          </span>
          <h4 className="text-sm font-bold">Price vs Moving Average &amp; RSI Momentum</h4>
        </div>
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
          <button
            onClick={() => setRegime('uptrend')}
            className={`px-2.5 py-1 rounded text-xs font-semibold ${
              regime === 'uptrend' ? 'bg-[#2457D6] text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Healthy Uptrend
          </button>
          <button
            onClick={() => setRegime('oversold')}
            className={`px-2.5 py-1 rounded text-xs font-semibold ${
              regime === 'oversold' ? 'bg-[#2457D6] text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Oversold Bounce
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey="d" tick={{ fontSize: 10 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} width={35} />
            <Tooltip />
            <Line type="monotone" dataKey="p" name="Price" stroke="#2457D6" strokeWidth={2} />
            <Line type="monotone" dataKey="sma" name="SMA" stroke="#1C9A85" strokeDasharray="4 4" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey="d" tick={{ fontSize: 10 }} />
            <YAxis domain={[15, 85]} tick={{ fontSize: 10 }} width={35} />
            <Tooltip />
            <ReferenceLine y={70} stroke="#c4373b" strokeDasharray="3 3" />
            <ReferenceLine y={30} stroke="#117a53" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="rsi" name="RSI (14)" stroke="#2457D6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const DiversificationMixer: React.FC = () => {
  const [itWeight, setItWeight] = useState(25);
  const bankWeight = 25;
  const fmcgWeight = Math.max(0, 50 - itWeight);
  const autoWeight = 25;

  // Simulated scenario: Auto & IT take a -20% sector shock while FMCG/Banking stay flat
  const concentratedImpact = -20;
  const diversifiedImpact = Number(
    ((itWeight * -0.2 + autoWeight * -0.2 + bankWeight * 0.04 + fmcgWeight * 0.05)).toFixed(1)
  );

  return (
    <div className="rounded-xl border border-[var(--brand-blue)]/25 bg-[var(--bg-canvas)] p-4 space-y-3">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-blue)]">
          Interactive Risk Lab
        </span>
        <h4 className="text-sm font-bold">Concentrated vs Diversified Drawdown Under a Sector Shock</h4>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="space-y-2 text-xs">
          <label className="block">
            <span className="text-[var(--text-secondary)]">
              IT Allocation: {itWeight}% | FMCG Defensive: {fmcgWeight}% | Banking: 25% | Auto: 25%
            </span>
            <input
              type="range"
              min={5}
              max={45}
              step={5}
              value={itWeight}
              onChange={(e) => setItWeight(Number(e.target.value))}
              className="w-full accent-[#2457D6] mt-1"
            />
          </label>
          <p className="text-[var(--text-muted)]">
            Simulated stress test: Global export shock hits IT &amp; Auto by -20%.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 tabular-nums text-center">
          <div className="p-3 rounded-lg bg-[var(--negative-bg)] border border-[var(--negative)]/20">
            <div className="text-[11px] text-[var(--text-secondary)]">100% Single-Sector</div>
            <div className="text-lg font-bold text-[var(--negative)]">{concentratedImpact}%</div>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <div className="text-[11px] text-[var(--text-secondary)]">Diversified Mix</div>
            <div className="text-lg font-bold text-[var(--brand-blue)]">{diversifiedImpact}%</div>
          </div>
        </div>
      </div>
    </div>
  );
};
