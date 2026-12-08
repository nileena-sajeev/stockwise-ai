import { AIResponseStructured } from '../types';
import { DEMO_STOCKS } from './marketData';
import { formatINR, formatMarketCapCr, formatSignedPercent } from '../utils/formatters';

export const SUGGESTED_ANALYST_PROMPTS = [
  'Why do stock prices rise or fall?',
  'Explain Reliance Industries in simple terms.',
  'What does a high P/E ratio mean?',
  'Teach me how to read a candlestick chart.',
  'Explain the difference between investing and trading.',
  'What should a beginner research before investing?',
];

export function generateMockAIResponse(rawQuery: string): AIResponseStructured {
  const q = rawQuery.trim().toLowerCase();

  // Check if user asked about any specific stock in our demo catalog
  const matchedStock = DEMO_STOCKS.find(
    (s) =>
      q.includes(s.symbol.toLowerCase()) ||
      q.includes(s.name.toLowerCase().replace(' ltd.', '').replace(' industries', '').trim()) ||
      (s.symbol === 'RELIANCE' && q.includes('reliance')) ||
      (s.symbol === 'HDFCBANK' && q.includes('hdfc')) ||
      (s.symbol === 'ICICIBANK' && q.includes('icici')) ||
      (s.symbol === 'TATAMOTORS' && q.includes('tata motors')) ||
      (s.symbol === 'SUNPHARMA' && q.includes('sun pharma')) ||
      (s.symbol === 'BAJFINANCE' && q.includes('bajaj')) ||
      (s.symbol === 'BHARTIARTL' && q.includes('airtel')) ||
      (s.symbol === 'LT' && (q.includes('l&t') || q.includes('larsen')))
  );

  if (matchedStock) {
    return {
      headline: `${matchedStock.name} (${matchedStock.symbol}) — Educational Overview`,
      summary: `${matchedStock.overview} Below is an educational breakdown separating factual business structure from our clearly labeled sample market metrics.`,
      observedFacts: [
        `Operates on ${matchedStock.exchange} within the ${matchedStock.sector} sector (${matchedStock.marketCapTier}).`,
        `Core strengths include: ${matchedStock.strengths[0]}`,
        `Key risk factors monitored by analysts: ${matchedStock.risks[0]}`,
      ],
      sampleDataContext: [
        `Sample Price: ${formatINR(matchedStock.price)} (${formatSignedPercent(matchedStock.changePercent)} demo move) • Sample Market Cap: ${formatMarketCapCr(matchedStock.marketCapCr)}.`,
        `Sample Valuation & Growth: P/E ${matchedStock.peRatio}x, EPS ₹${matchedStock.eps.toFixed(2)}, ROE ${matchedStock.roePct}%, Debt/Equity ${matchedStock.debtToEquity}.`,
        `Sample Revenue Growth: ${matchedStock.revenueGrowthPct}% | Sample Profit Growth: ${matchedStock.profitGrowthPct}%.`,
      ],
      possibleExplanations: [
        matchedStock.changePercent >= 0
          ? `In our sample snapshot, ${matchedStock.symbol} trades higher by ${formatSignedPercent(matchedStock.changePercent)}, reflecting steady institutional interest in ${matchedStock.sector}.`
          : `In our sample snapshot, ${matchedStock.symbol} trades lower by ${formatSignedPercent(matchedStock.changePercent)}, illustrating normal sector-level profit booking or valuation sensitivity.`,
        `Comparing P/E (${matchedStock.peRatio}x) against ROE (${matchedStock.roePct}%) and profit growth (${matchedStock.profitGrowthPct}%) helps evaluate whether the market expects durable compounding.`,
      ],
      assumptions: [
        'All prices, P/E multiples, and growth percentages above are sample/demo figures for learning only — not live NSE/BSE quotes.',
        'Educational analysis does not constitute a buy or sell recommendation.',
      ],
      keyTerms: [
        { term: 'P/E Ratio', definition: 'Share price divided by annual Earnings Per Share (EPS).' },
        { term: 'ROE', definition: 'Return on Equity — net profit generated per rupee of shareholders’ equity.' },
      ],
      references: ['Market Explorer: Company Profile', 'Chapter 7: Fundamental Analysis'],
      followUpQuestions: [
        `What are the main risks for ${matchedStock.symbol}?`,
        'What does a high P/E ratio mean?',
        'What should a beginner research before investing?',
      ],
    };
  }

  if (q.includes('rise') || q.includes('fall') || q.includes('why do stock prices') || q.includes('price might fall')) {
    return {
      headline: 'What Causes Stock Prices to Rise or Fall?',
      summary:
        'Stock prices move continuously because exchanges match real-time buyer bids against seller asks. Over short periods sentiment dominates; over multi-year horizons earnings growth dominates.',
      observedFacts: [
        'Exchange prices are set at the intersection of active buy orders (Bids) and sell orders (Asks).',
        'Every trade requires both a willing buyer and a willing seller at that exact price.',
        'Long-term equity index compounding historically tracks corporate earnings growth plus dividends.',
      ],
      sampleDataContext: [
        'In our sample Market Snapshot, BHARTIARTL (+2.59%) rose while TATAMOTORS (-2.27%) fell on the same session — showing how sector-specific expectations diverge.',
      ],
      possibleExplanations: [
        'Earnings Surprises: If quarterly profit beats expectations, buyers revise fair value upward; if guidance disappoints, sellers lower ask prices.',
        'Macro Shifts: RBI interest rate expectations, inflation prints, or crude oil swings alter profit margins unevenly across industries.',
        'Liquidity & Positioning: Mutual fund inflows, FII flows, or profit-booking after sharp rallies temporarily tilt supply and demand.',
      ],
      assumptions: [
        'Short-term explanations are illustrative frameworks; exact intraday attribution without live order-flow data cannot be proven.',
      ],
      keyTerms: [
        { term: 'Bid / Ask Spread', definition: 'The gap between the highest price a buyer offers and lowest price a seller accepts.' },
        { term: 'Earnings Expectations', definition: 'Consensus profit forecasts already reflected ("priced in") before results.' },
      ],
      references: ['Chapter 4: How Stock Prices Change', 'News Intelligence (Sample Stories)'],
      followUpQuestions: [
        'Why might a company report lower profits?',
        'What does a high P/E ratio mean?',
        'Explain Reliance Industries in simple terms.',
      ],
    };
  }

  if (q.includes('p/e') || q.includes('pe ratio') || q.includes('valuation')) {
    return {
      headline: 'Understanding the Price-to-Earnings (P/E) Ratio',
      summary:
        'The P/E ratio measures how many rupees investors are currently willing to pay for ₹1 of a company’s annual net earnings per share.',
      observedFacts: [
        'Formula: P/E Ratio = Current Share Price ÷ Earnings Per Share (EPS).',
        'A higher P/E means the market pays more upfront per rupee of current profit.',
        'P/E ratios vary widely across industries (e.g., consumer tech or pharma often trade at higher P/Es than cyclical autos or PSU banks).',
      ],
      sampleDataContext: [
        'Demo Comparison: TCS trades at a sample P/E of 31.2x (ROE 51.4%), whereas SBIN trades at 11.2x and TATAMOTORS at 9.8x in our demo dataset.',
      ],
      possibleExplanations: [
        'High P/E Can Signal High Growth Expectations: Investors pay 30x–50x when they expect earnings to compound rapidly and predictably.',
        'High P/E Can Also Signal Over-Optimism: If growth slows unexpectedly, high-P/E stocks often experience sharp valuation compression.',
        'Temporarily depressed earnings (a bad year) can also make P/E look artificially high even if the business is recovering.',
      ],
      assumptions: [
        'P/E alone ignores debt levels and cash conversion — always pair it with Debt-to-Equity, ROE, and peer comparison.',
      ],
      keyTerms: [
        { term: 'EPS', definition: 'Net Profit divided by total number of shares.' },
        { term: 'Multiple Compression', definition: 'When a stock price drops because investors pay a lower P/E multiple, even if profits don’t fall.' },
      ],
      references: ['Chapter 8: P/E Ratio, EPS and Market Capitalization', 'Stock Screener'],
      followUpQuestions: [
        'Explain the difference between investing and trading.',
        'Explain TCS in simple terms.',
        'What should a beginner research before investing?',
      ],
    };
  }

  if (q.includes('candlestick') || q.includes('chart')) {
    return {
      headline: 'How to Read a Candlestick Chart',
      summary:
        'A candlestick summarizes four prices for a single time period — Open, High, Low, and Close — letting you see who controlled the session.',
      observedFacts: [
        'Each candle has a rectangular "Real Body" (between Open and Close) and thin "Wicks/Shadows" (High and Low extremes).',
        'A green (bullish) candle means Close > Open; a red (bearish) candle means Close < Open.',
      ],
      possibleExplanations: [
        'Long Green Body: Strong buying conviction from open to close.',
        'Long Lower Wick: Sellers pushed prices down early, but buyers stepped in decisively to push price back up before close.',
        'Tiny Body (Doji): Near-equal Open and Close, reflecting buyer-seller indecision.',
      ],
      assumptions: [
        'Individual candlestick shapes are descriptive, not predictive guarantees — context from trend and volume is essential.',
      ],
      keyTerms: [
        { term: 'OHLC', definition: 'Open, High, Low, and Close prices for a chosen timeframe.' },
        { term: 'Support / Resistance', definition: 'Price zones where buying or selling pressure historically clustered.' },
      ],
      references: ['Chapter 6: Understanding Candlestick Charts', 'Chapter 11: Advanced Technical Analysis'],
      followUpQuestions: [
        'Explain the difference between investing and trading.',
        'Why do stock prices rise or fall?',
        'What is RSI and MACD?',
      ],
    };
  }

  if (q.includes('investing') && q.includes('trading')) {
    return {
      headline: 'Investing vs. Trading: Choosing the Right Approach',
      summary:
        'Both happen on stock exchanges, yet investing builds wealth with business compounding over years while trading seeks shorter price swings with strict risk rules.',
      observedFacts: [
        'Investing typically involves holding periods of 3–10+ years anchored in revenue, profits, moats, and valuation.',
        'Trading focuses on days, weeks, or intraday moves using technical trends, liquidity, and stop-losses.',
        'Frequent trading incurs higher cumulative brokerage, STT, and short-term capital gains tax compared to long-term holding.',
      ],
      possibleExplanations: [
        'Why Beginners Favor Investing First: Long-term holding leaves room for learning, reduces screen anxiety, and lets compounding absorb short-term noise.',
        'Can You Practice Both Safely? Yes — using a virtual Paper Trading Simulator lets you test discipline before committing real savings.',
      ],
      assumptions: [
        'Suitable approach depends on your financial goals, available time, and risk tolerance.',
      ],
      keyTerms: [
        { term: 'Compounding', definition: 'Reinvesting returns so gains themselves begin generating future gains.' },
        { term: 'Stop-Loss', definition: 'A pre-defined price level where a trader exits to cap downside loss.' },
      ],
      references: ['Chapter 5: Investing vs Trading', 'Paper Trading Simulator'],
      followUpQuestions: [
        'What should a beginner research before investing?',
        'How does diversification protect my portfolio?',
        'Explain ITC in simple terms.',
      ],
    };
  }

  if (q.includes('lower profit') || q.includes('profits')) {
    return {
      headline: 'Why Might a Company Report Lower Profits?',
      summary:
        'A dip in quarterly or annual net profit does not automatically mean a broken business — understanding the exact driver separates temporary cycles from structural decline.',
      observedFacts: [
        'Net Profit (PAT) = Revenue − Operating Costs − Interest − Depreciation − Taxes.',
        'Profit drops when revenue slows OR when costs/interest rise faster than revenue.',
      ],
      possibleExplanations: [
        'Input Cost Inflation: Rising raw material prices (steel, crude, cocoa) squeeze operating margins if companies cannot immediately raise customer prices.',
        'Strategic Reinvestment: Heavy upfront spending on new plants, 5G networks, or R&D raises depreciation and interest before new revenue arrives.',
        'Demand Slowdown or One-Time Charges: Cyclical export slowdowns or one-off legal/restructuring write-downs temporarily reduce reported PAT.',
      ],
      assumptions: [
        'Always check Operating Cash Flow and management commentary to see if the slowdown is one-off or recurring.',
      ],
      keyTerms: [
        { term: 'Operating Margin', definition: 'Operating profit as a percentage of revenue; measures core pricing power.' },
        { term: 'One-Off Expense', definition: 'A non-recurring charge that distorts a single quarter’s profit.' },
      ],
      references: ['Chapter 12: Financial Statement Analysis', 'Chapter 7: Fundamental Analysis'],
      followUpQuestions: [
        'Why do stock prices rise or fall?',
        'Explain Tata Motors in simple terms.',
        'What does a high P/E ratio mean?',
      ],
    };
  }

  if (q.includes('beginner') || q.includes('research') || q.includes('before investing')) {
    return {
      headline: 'A Beginner’s 5-Point Stock Research Checklist',
      summary:
        'Before investing in any company, focus on understanding how it earns money, whether its balance sheet is safe, and whether the valuation makes sense.',
      observedFacts: [
        '1. Business Model: Can you explain in two sentences what the company sells and why customers stay loyal?',
        '2. 5-Year Revenue & Profit Consistency: Are sales and net profits trending upward across cycles?',
        '3. Balance Sheet Health: Check Debt-to-Equity and Return on Equity (ROE).',
        '4. Valuation Check: Compare P/E Ratio against industry peers and historical averages.',
        '5. Key Risks: Identify what could disrupt margins or demand.',
      ],
      sampleDataContext: [
        'Try practicing this checklist in StockWise AI’s Market Explorer and Stock Screener using our sample NSE company profiles.',
      ],
      possibleExplanations: [
        'Using a repeatable checklist prevents impulsive buying triggered solely by social media tips or a single green day.',
      ],
      assumptions: [
        'This framework is educational; personal asset allocation should always account for your emergency fund and time horizon.',
      ],
      keyTerms: [
        { term: 'Moat', definition: 'Durable competitive advantage that protects a company’s market share.' },
        { term: 'Debt-to-Equity', definition: 'Total debt divided by shareholders’ equity; measures leverage risk.' },
      ],
      references: ['Market Explorer', 'Stock Screener', 'Chapter 7: Fundamental Analysis'],
      followUpQuestions: [
        'Explain HDFC Bank in simple terms.',
        'What does a high P/E ratio mean?',
        'Explain the difference between investing and trading.',
      ],
    };
  }

  if (q.includes('rsi') || q.includes('macd') || q.includes('moving average') || q.includes('diversif')) {
    return {
      headline: 'Technical Momentum & Portfolio Risk Concepts',
      summary:
        'Combining trend/momentum indicators with disciplined diversification helps manage both entry timing and overall portfolio drawdowns.',
      observedFacts: [
        'Moving Averages (50-day / 200-day) track the average closing price to visualize trend direction.',
        'RSI (0–100) highlights stretched momentum (<30 oversold, >70 overbought); MACD tracks momentum crossovers.',
        'Diversification across unrelated sectors prevents any single industry shock from derailing your portfolio.',
      ],
      possibleExplanations: [
        'Indicators work best as supporting confirmation alongside price structure rather than standalone buy/sell triggers.',
        'In our Paper Trading Simulator, you can observe sector allocation directly in the portfolio chart as you add positions.',
      ],
      assumptions: [
        'Historical indicator behavior does not guarantee future price reactions.',
      ],
      keyTerms: [
        { term: 'RSI', definition: 'Relative Strength Index — momentum oscillator scaled from 0 to 100.' },
        { term: 'Sector Concentration', definition: 'Over-exposure to companies driven by the same economic variable.' },
      ],
      references: ['Chapter 9: Technical Indicators', 'Chapter 10: Risk Management and Diversification'],
      followUpQuestions: [
        'Teach me how to read a candlestick chart.',
        'Explain Infosys in simple terms.',
        'What should a beginner research before investing?',
      ],
    };
  }

  // Fallback intelligent educational response
  return {
    headline: `Educational Breakdown: "${rawQuery.trim()}"`,
    summary:
      'Here is a structured research framework based on StockWise AI’s educational curriculum and sample NSE market dataset (no live market feeds or current breaking events are invented).',
    observedFacts: [
      'Sound market decisions separate verifiable company fundamentals (revenue, cash flow, debt) from short-term price noise.',
      'StockWise AI includes 14 sample NSE profiles (such as RELIANCE, TCS, HDFCBANK, INFY, ITC, and TATAMOTORS) for hands-on comparison.',
    ],
    possibleExplanations: [
      'If you are researching a specific company, type its name or ticker (e.g., "Explain TCS" or "Analyse HDFCBANK") to inspect its sample valuation, growth, and risks.',
      'If you are exploring a market concept, ask about P/E ratios, candlesticks, investing vs trading, RSI/MACD, or why stock prices move.',
    ],
    assumptions: [
      'Initial AI Analyst runs on structured educational templates without live internet news lookup.',
      'Always verify real-world company filings (NSE/BSE announcements and annual reports) before making real financial decisions.',
    ],
    keyTerms: [
      { term: 'Sample Data Boundary', definition: 'All StockWise AI prices and ratios are demo figures designed purely for learning.' },
    ],
    references: ['Stock Market Academy (15 Chapters)', 'Market Explorer'],
    followUpQuestions: [
      'Why do stock prices rise or fall?',
      'Explain Reliance Industries in simple terms.',
      'What does a high P/E ratio mean?',
      'What should a beginner research before investing?',
    ],
  };
}
