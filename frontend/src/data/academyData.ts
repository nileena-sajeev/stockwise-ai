import { Chapter } from '../types';

export const ACADEMY_CHAPTERS: Chapter[] = [
  // BEGINNER 1-5
  {
    id: 'ch-1',
    number: 1,
    title: 'What is the Stock Market?',
    level: 'Beginner',
    readingMinutes: 4,
    summary:
      'Discover why companies invite the public to become co-owners and how stock exchanges create a transparent marketplace.',
    interactiveWidget: 'stock-purchase-flow',
    sections: [
      {
        heading: 'Why Companies Raise Money from the Public',
        body: 'Imagine you built a successful chain of South Indian filter coffee cafés and want to expand to 500 cities. Borrowing all that money from a bank creates heavy monthly interest payments. Instead, you can sell tiny ownership slices of your company to thousands of investors through an Initial Public Offering (IPO).',
        bullets: [
          'Primary Market: Where a company issues new shares directly to investors for the first time (IPO).',
          'Secondary Market: Where investors trade already-issued shares with one another on exchanges like NSE and BSE.',
        ],
      },
      {
        heading: 'How a Stock Exchange Works',
        body: 'An exchange is a regulated digital marketplace — not a casino. It matches buyers and sellers transparently, enforces settlement rules (currently T+1 in India), and ensures you actually receive the shares you pay for in your Demat account.',
        callout: {
          title: 'Key Rule of Thumb',
          text: 'When you buy a stock on NSE, you are buying it from another investor who wants to sell — not directly from the company.',
        },
      },
    ],
    exampleTitle: 'Fictional Example: Deccan Roasters Ltd. IPO',
    exampleBody:
      'Deccan Roasters needs ₹200 Crore to open new roasting hubs. It sells 20 lakh shares at ₹1,000 each in an IPO. Once listed on NSE, early investors can sell their shares to new buyers based on how well the cafés grow over the next decade.',
    keyTakeaways: [
      'The stock market connects growing businesses with long-term capital.',
      'Exchanges like NSE & BSE match buyers and sellers securely with T+1 settlement.',
      'Shareholders participate in a company’s long-term profits and risks.',
    ],
    quiz: [
      {
        id: 'q1-1',
        question: 'When you buy Reliance shares on the NSE today, where do those shares usually come from?',
        options: [
          'Directly printed by Reliance Industries',
          'Another investor selling their existing shares in the secondary market',
          'The Reserve Bank of India (RBI)',
        ],
        correctIndex: 1,
        explanation:
          'Daily exchange trading takes place in the secondary market, where existing shareholders trade with new buyers.',
      },
      {
        id: 'q1-2',
        question: 'What is the main purpose of an IPO?',
        options: [
          'To let a private company raise capital from public investors for the first time',
          'To guarantee fixed monthly returns to investors',
          'To convert bank loans into taxes',
        ],
        correctIndex: 0,
        explanation:
          'An Initial Public Offering (IPO) lets a company raise equity capital from the public in the primary market.',
      },
    ],
  },
  {
    id: 'ch-2',
    number: 2,
    title: 'Understanding Shares and Ownership',
    level: 'Beginner',
    readingMinutes: 4,
    summary:
      'Learn what owning 1 share actually entitles you to — voting rights, dividends, and residual claim on profits.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'Equity Means Fractional Ownership',
        body: 'If a company is divided into 1,00,000 equal shares and you own 1,000 shares, you legally own 1% of the business. Even owning a single share makes you a part-owner.',
        bullets: [
          'Capital Appreciation: If the business grows profits, buyers may pay more for your share later.',
          'Dividends: Boards can distribute surplus cash profits directly to shareholders (e.g., ITC or TCS).',
          'Voting Rights: Common shareholders vote on board directors and major corporate resolutions.',
        ],
      },
      {
        heading: 'Limited Liability Protects You',
        body: 'As a public shareholder, the maximum you can ever lose is the money you paid for your shares. Creditors cannot chase your personal bank account if a listed company struggles.',
      },
    ],
    exampleTitle: 'Illustrative Dividend & Growth Example',
    exampleBody:
      'Suppose an investor holds 100 demo shares of ITC at ₹478.60 (value ₹47,860). If ITC declares an annual dividend of ₹13.75 per share, the investor receives ₹1,375 in cash dividends alongside any change in share price.',
    keyTakeaways: [
      'A share represents fractional ownership in a real operating business.',
      'Returns come from two sources: share price appreciation and dividends.',
      'Shareholders have limited liability — losses cannot exceed your invested amount.',
    ],
    quiz: [
      {
        id: 'q2-1',
        question: 'Which two ways can an equity shareholder earn a return?',
        options: [
          'Guaranteed interest and government subsidies',
          'Capital appreciation and dividends',
          'Brokerage rebates and tax refunds',
        ],
        correctIndex: 1,
        explanation:
          'Stock returns come from price appreciation over time plus any cash dividends distributed by the company.',
      },
      {
        id: 'q2-2',
        question: 'What does "limited liability" mean for a shareholder?',
        options: [
          'Your maximum loss is capped at the amount you invested in the shares',
          'You cannot lose more than 10% in a year',
          'The company promises to buy back shares at cost',
        ],
        correctIndex: 0,
        explanation:
          'Limited liability shields personal assets; at worst, a share price can fall to zero.',
      },
    ],
  },
  {
    id: 'ch-3',
    number: 3,
    title: 'NSE, BSE, NIFTY and SENSEX',
    level: 'Beginner',
    readingMinutes: 5,
    summary:
      'Understand India’s two premier exchanges and how benchmark indices act like a thermometer for the broader market.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'NSE vs BSE: The Marketplaces',
        body: 'India has two primary nationwide stock exchanges regulated by SEBI (Securities and Exchange Board of India):',
        bullets: [
          'BSE (Bombay Stock Exchange): Founded in 1875 — Asia’s oldest stock exchange, with over 5,000 listed companies.',
          'NSE (National Stock Exchange): Launched in 1992 — introduced screen-based electronic trading and holds the largest equity & derivatives volume in India.',
        ],
      },
      {
        heading: 'NIFTY 50 & SENSEX: The Market Thermometers',
        body: 'Instead of checking 5,000 stocks individually every day, investors track benchmark indices built from India’s largest, most liquid companies weighted by free-float market capitalization.',
        bullets: [
          'NIFTY 50: Tracks 50 leading large-cap companies on NSE across 13+ sectors.',
          'SENSEX: Tracks 30 bellwether companies on BSE.',
          'BANK NIFTY: Tracks India’s 12 most liquid banking stocks.',
        ],
      },
    ],
    exampleTitle: 'Demo Index Snapshot',
    exampleBody:
      'If NIFTY 50 rises +0.76% to 24,385.40 in our demo market data while BANK NIFTY dips -0.32%, it tells you immediately that non-banking sectors like IT and Energy lifted the broader index.',
    keyTakeaways: [
      'NSE and BSE are regulated exchanges overseen by SEBI.',
      'NIFTY 50 (50 stocks) and SENSEX (30 stocks) summarize broad market direction.',
      'Large companies with higher free-float market cap carry greater weight in the index.',
    ],
    quiz: [
      {
        id: 'q3-1',
        question: 'How many companies make up the NIFTY 50 index?',
        options: ['30', '50', '100'],
        correctIndex: 1,
        explanation: 'NIFTY 50 tracks 50 large, liquid Indian companies listed on the NSE.',
      },
      {
        id: 'q3-2',
        question: 'Who regulates stock exchanges and investor protection in India?',
        options: ['SEBI', 'TRAI', 'IRDAI'],
        correctIndex: 0,
        explanation: 'SEBI (Securities and Exchange Board of India) is the capital markets regulator.',
      },
    ],
  },
  {
    id: 'ch-4',
    number: 4,
    title: 'How Stock Prices Change',
    level: 'Beginner',
    readingMinutes: 5,
    summary:
      'Explore how live order books, buyer demand, seller supply, earnings surprises, and news shift share prices second by second.',
    interactiveWidget: 'supply-demand-simulator',
    sections: [
      {
        heading: 'Supply and Demand in the Order Book',
        body: 'At every moment during market hours (9:15 AM – 3:30 PM IST), buyers place "Bid" prices (what they are willing to pay) and sellers place "Ask" prices (what they demand). When buyers eagerly lift higher Ask prices, the stock rises.',
        bullets: [
          'More aggressive buyers than sellers → Price moves up until more sellers appear.',
          'More aggressive sellers than buyers → Price moves down until buyers find value.',
        ],
      },
      {
        heading: 'What Moves Buyer & Seller Conviction?',
        body: 'Short-term prices react to headlines, quarterly earnings vs expectations, RBI rate commentary, and global flows. Over 5–10 years, however, stock prices closely follow a company’s earnings and cash flow growth.',
      },
    ],
    exampleTitle: 'Interactive Concept: Earnings Surprise',
    exampleBody:
      'If analysts expected a software firm to grow profits by 10%, and it reports 18% growth with strong guidance, buyers rush in above the previous price — pushing bids higher immediately.',
    keyTakeaways: [
      'Immediate price ticks are driven by order-book supply and demand.',
      'News and expectations create short-term volatility.',
      'Long-term wealth follows sustained earnings and free cash flow growth.',
    ],
    quiz: [
      {
        id: 'q4-1',
        question: 'If a company reports 12% profit growth, why might its stock still fall that day?',
        options: [
          'Because the market was already expecting 20% growth (earnings missed expectations)',
          'Because profitable companies always fall on Fridays',
          'Because exchanges lower prices automatically after profit reports',
        ],
        correctIndex: 0,
        explanation:
          'Prices reflect future expectations. If reality falls short of what buyers priced in, sellers outnumber buyers.',
      },
    ],
  },
  {
    id: 'ch-5',
    number: 5,
    title: 'Investing vs Trading',
    level: 'Beginner',
    readingMinutes: 5,
    summary:
      'Compare time horizons, analysis styles, tax/cost impact, and emotional demands of long-term investing versus active trading.',
    interactiveWidget: 'investing-vs-trading',
    sections: [
      {
        heading: 'Two Very Different Disciplines',
        body: 'Many beginners confuse investing with trading. Both happen on the same stock exchange, yet they require completely different mindsets, holding periods, and risk rules.',
        bullets: [
          'Investing: Holding quality businesses for years (3–10+ years) to compound with business growth and dividends.',
          'Trading: Capturing shorter price swings (intraday, days, or weeks) using charts, momentum, and strict stop-losses.',
        ],
      },
      {
        heading: 'Why Beginners Often Start with Investing',
        body: 'Frequent trading increases brokerage, STT (Securities Transaction Tax), and emotional mistakes. Long-term investing gives business compounding time to work in your favor.',
      },
    ],
    exampleTitle: 'Compounding Comparison',
    exampleBody:
      'Investing ₹1,00,000 at a hypothetical 14% annual CAGR for 15 years compounds to ₹7.13 Lakh without daily screen stress — whereas erratic short-term trading without risk rules often erodes capital through fees and overtrading.',
    keyTakeaways: [
      'Investors analyze business fundamentals; traders analyze price action and liquidity.',
      'Time horizon determines which tools and risks matter most.',
      'Never turn a failed short-term trade into an unplanned "long-term investment".',
    ],
    quiz: [
      {
        id: 'q5-1',
        question: 'Which approach relies primarily on business earnings durability over 5+ years?',
        options: ['Intraday scalping', 'Long-term investing', 'Momentum day trading'],
        correctIndex: 1,
        explanation: 'Long-term investors anchor decisions in multi-year business fundamentals and compounding.',
      },
    ],
  },

  // INTERMEDIATE 6-10
  {
    id: 'ch-6',
    number: 6,
    title: 'Understanding Candlestick Charts',
    level: 'Intermediate',
    readingMinutes: 6,
    summary:
      'Read Open, High, Low, Close (OHLC) candlesticks intuitively and spot buyer-seller battle footprints.',
    interactiveWidget: 'candlestick-explorer',
    sections: [
      {
        heading: 'Anatomy of a Single Candlestick',
        body: 'Originated in 18th-century Japanese rice trading, every candlestick encodes four prices for a chosen timeframe (e.g., 1 day or 1 hour): Open, High, Low, and Close.',
        bullets: [
          'Real Body: The thick rectangle between Open and Close.',
          'Green (Bullish) Candle: Close > Open — buyers ended the session higher than it started.',
          'Red (Bearish) Candle: Close < Open — sellers pushed the close below the open.',
          'Wicks (Shadows): Thin lines showing the highest and lowest price tested during the period.',
        ],
      },
      {
        heading: 'What Long Wicks Tell You',
        body: 'A long lower wick shows sellers pushed prices down sharply, but buyers stepped in forcefully to reject the lows before close — a potential sign of demand.',
      },
    ],
    exampleTitle: 'Reading a Reversal Hammer',
    exampleBody:
      'After a 5-day decline, a stock opens at ₹1,000, drops to ₹955 intraday, and rallies back to close at ₹1,005. The tiny body at the top and long lower wick show buyers absorbed selling pressure.',
    keyTakeaways: [
      'Candlesticks pack Open, High, Low, and Close into one visual glyph.',
      'Wicks reveal intraday rejection and liquidity traps.',
      'Single candles mean much more when read at key support/resistance levels.',
    ],
    quiz: [
      {
        id: 'q6-1',
        question: 'If a daily candle is green, what must be true?',
        options: [
          'The closing price is higher than the opening price',
          'The stock hit a new all-time high',
          'Volume was zero',
        ],
        correctIndex: 0,
        explanation: 'A bullish (green) candle simply means Close > Open for that timeframe.',
      },
    ],
  },
  {
    id: 'ch-7',
    number: 7,
    title: 'Fundamental Analysis',
    level: 'Intermediate',
    readingMinutes: 6,
    summary:
      'Evaluate a business beyond its ticker symbol: moats, revenue consistency, ROE, debt safety, and management execution.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'Qualitative + Quantitative Pillars',
        body: 'Fundamental analysis asks two core questions: "Is this a great business?" (qualitative) and "Is it available at a sensible price?" (quantitative).',
        bullets: [
          'Economic Moat: Brand trust (ITC), network scale (Jio/Airtel), or switching costs (TCS).',
          'Profitability: Return on Equity (ROE) and operating margins vs industry peers.',
          'Balance Sheet Safety: Low Debt-to-Equity ensures survival during recessions.',
        ],
      },
      {
        heading: 'Consistency Matters More Than One Good Quarter',
        body: 'Look across 3 to 5 financial years. Steady compounding in revenue and net profit with healthy cash conversion separates durable leaders from one-season wonders.',
      },
    ],
    exampleTitle: 'Comparing Two Sample Profiles',
    exampleBody:
      'In our demo data, TCS shows 51.4% ROE and 0.08 Debt/Equity — an asset-light cash generator. Capital-heavy infra firms like L&T carry higher debt (1.32) because projects require upfront working capital, so they must be judged against peers in their own sector.',
    keyTakeaways: [
      'Always compare financial metrics against peers in the same industry.',
      'Strong ROE + manageable debt indicates efficient capital allocation.',
      'Qualitative moats protect margins when competitors attack.',
    ],
    quiz: [
      {
        id: 'q7-1',
        question: 'Why should you avoid comparing a bank’s Debt-to-Equity ratio to an IT company’s?',
        options: [
          'Customer deposits count as liabilities in banking, making sector structures fundamentally different',
          'Banks do not report financial statements',
          'IT companies are not allowed to take loans',
        ],
        correctIndex: 0,
        explanation: 'Banks use deposits as raw material; therefore, financial ratios must always be compared within the same sector.',
      },
    ],
  },
  {
    id: 'ch-8',
    number: 8,
    title: 'P/E Ratio, EPS and Market Capitalization',
    level: 'Intermediate',
    readingMinutes: 6,
    summary:
      'Master the valuation trio so you never confuse a "cheap share price" with a "cheap company".',
    interactiveWidget: 'pe-valuation-sandbox',
    sections: [
      {
        heading: 'Why Share Price Alone Misleads Beginners',
        body: 'A ₹500 stock is NOT necessarily cheaper than a ₹4,000 stock. You must know how many shares exist (Market Cap) and how much profit each share earns (EPS).',
        bullets: [
          'Market Cap = Share Price × Total Outstanding Shares (measures total company size).',
          'EPS (Earnings Per Share) = Net Profit ÷ Total Shares.',
          'P/E Ratio = Share Price ÷ EPS (how many rupees you pay for ₹1 of annual profit).',
        ],
      },
      {
        heading: 'High P/E vs Low P/E',
        body: 'A high P/E ratio (like 45x) doesn’t automatically mean "overvalued" — investors may expect fast future profit growth. Conversely, a low P/E (9x) might reflect cyclical peak earnings or slow growth.',
      },
    ],
    exampleTitle: 'Interactive Sandbox Below',
    exampleBody:
      'Use the interactive valuation calculator below to adjust fictional Share Price and EPS and watch how P/E Ratio and Market Cap respond immediately.',
    keyTakeaways: [
      'Market Cap measures total company size; share price alone does not.',
      'P/E = Price / EPS tells you how many years of current profit you pay for.',
      'Evaluate P/E alongside profit growth rate and ROE.',
    ],
    quiz: [
      {
        id: 'q8-1',
        question: 'Company A trades at ₹2,000 with EPS of ₹100. Company B trades at ₹400 with EPS of ₹10. Which has the lower P/E ratio?',
        options: ['Company A (P/E = 20)', 'Company B (P/E = 40)', 'Both are equal'],
        correctIndex: 0,
        explanation: 'Company A P/E = 2000/100 = 20x. Company B P/E = 400/10 = 40x — Company A is actually cheaper relative to earnings!',
      },
    ],
  },
  {
    id: 'ch-9',
    number: 9,
    title: 'Technical Indicators — RSI, MACD and Moving Averages',
    level: 'Intermediate',
    readingMinutes: 6,
    summary:
      'Understand trend-following moving averages and momentum oscillators like RSI and MACD without blindly trusting signals.',
    interactiveWidget: 'rsi-macd-visualizer',
    sections: [
      {
        heading: 'Moving Averages Smooth Out Noise',
        body: 'A 50-day or 200-day Simple Moving Average (SMA) calculates the average closing price over the past 50 or 200 sessions. Price staying above a rising 200-day SMA signals a healthy primary uptrend.',
      },
      {
        heading: 'RSI & MACD: Gauging Momentum',
        body: 'Oscillators measure speed and exhaustion of price moves:',
        bullets: [
          'RSI (Relative Strength Index, 0–100): Readings above 70 suggest stretched buying ("overbought"); below 30 suggest heavy selling ("oversold").',
          'MACD: Tracks convergence/divergence between 12-day and 26-day EMAs to spot momentum shifts.',
        ],
      },
    ],
    exampleTitle: 'Why Indicators Are Secondary Tools',
    exampleBody:
      'During a strong bull run, RSI can remain above 70 for weeks while the stock keeps climbing. Indicators describe past price math — they work best as confirmation alongside trend structure.',
    keyTakeaways: [
      'Moving averages identify trend direction and dynamic support.',
      'RSI measures momentum extremes (30 / 70 zones), not guaranteed reversals.',
      'Combine price structure + volume before acting on indicator crossovers.',
    ],
    quiz: [
      {
        id: 'q9-1',
        question: 'In standard settings, an RSI reading below 30 typically indicates what condition?',
        options: ['Oversold momentum after heavy recent selling', 'Guaranteed bankruptcy', 'Company declared a stock split'],
        correctIndex: 0,
        explanation: 'RSI < 30 reflects sharp downward momentum relative to recent sessions, often watched for mean-reversion stabilization.',
      },
    ],
  },
  {
    id: 'ch-10',
    number: 10,
    title: 'Risk Management and Diversification',
    level: 'Intermediate',
    readingMinutes: 5,
    summary:
      'Learn position sizing, why losing 50% requires a 100% gain to recover, and how diversification protects against surprises.',
    interactiveWidget: 'diversification-mixer',
    sections: [
      {
        heading: 'The Asymmetry of Losses',
        body: 'Protecting downside is mathematically more important than chasing maximum upside. A 20% drawdown requires +25% to break even, while a 50% drawdown requires +100% just to return to ₹0 gain.',
      },
      {
        heading: 'Smart Diversification Across Unrelated Sectors',
        body: 'Owning five different private banks is NOT diversification — one RBI regulation affects all five. True diversification spreads capital across uncorrelated drivers like IT, Healthcare, Banking, FMCG, and Energy.',
      },
    ],
    exampleTitle: 'Interactive Portfolio Risk Mixer',
    exampleBody:
      'Test concentrated vs balanced sector allocations in the interactive widget below to observe how single-sector shocks affect total portfolio drawdown.',
    keyTakeaways: [
      'Position sizing caps how much damage any single wrong thesis can cause.',
      'Diversify across different economic sectors, not just different ticker symbols.',
      'Keep an emergency cash buffer outside equities so you are never forced to sell in a crash.',
    ],
    quiz: [
      {
        id: 'q10-1',
        question: 'If a ₹1,00,000 portfolio drops by 50% to ₹50,000, what percentage gain is needed to get back to ₹1,00,000?',
        options: ['50%', '75%', '100%'],
        correctIndex: 2,
        explanation: 'Growing ₹50,000 back to ₹1,00,000 requires gaining ₹50,000 on a ₹50,000 base — a 100% gain.',
      },
    ],
  },

  // ADVANCED 11-15
  {
    id: 'ch-11',
    number: 11,
    title: 'Advanced Technical Analysis',
    level: 'Advanced',
    readingMinutes: 7,
    summary:
      'Connect multi-timeframe trend structure, volume confirmation, liquidity zones, and false breakout traps.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'Multi-Timeframe Alignment',
        body: 'Professional analysts inspect the Weekly chart for primary trend context before zooming into the Daily chart for entry zones. Counter-trend trades against a strong weekly trend carry lower odds.',
      },
      {
        heading: 'Volume Confirms Institutional Participation',
        body: 'Retail traders cannot easily move a ₹5 Lakh Crore company; institutional funds leave footprints via above-average volume surges on breakouts from multi-month consolidation bases.',
        bullets: [
          'High-volume breakout + tight follow-through = strong conviction.',
          'Low-volume breakout that immediately slips back into range = bull trap / failed breakout.',
        ],
      },
    ],
    exampleTitle: 'Structure + Volume Filter',
    exampleBody:
      'Imagine a stock consolidating between ₹1,500 and ₹1,620 for 12 weeks. A breakout above ₹1,620 on 2.5× average volume carries far stronger odds than a sluggish drift above ₹1,620 on half volume.',
    keyTakeaways: [
      'Align daily setups with weekly primary trend direction.',
      'Volume validates whether institutions support a price move.',
      'Define invalidation levels (where your thesis is wrong) before entering.',
    ],
    quiz: [
      {
        id: 'q11-1',
        question: 'What differentiates a high-conviction breakout from a likely failed breakout?',
        options: [
          'Strong volume expansion and sustained closes above resistance',
          'Falling volume and immediate reversal below resistance',
          'A catchy news headline alone',
        ],
        correctIndex: 0,
        explanation: 'Expanding volume shows broad institutional participation supporting the new price level.',
      },
    ],
  },
  {
    id: 'ch-12',
    number: 12,
    title: 'Financial Statement Analysis',
    level: 'Advanced',
    readingMinutes: 7,
    summary:
      'Read the Income Statement, Balance Sheet, and Cash Flow Statement together to spot quality earnings vs accounting illusions.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'The Three Financial Statements',
        body: 'Profits on paper mean little if cash never hits the bank account. Analyzing all three statements together reveals business health:',
        bullets: [
          'Income Statement (P&L): Revenue, Operating Profit (EBITDA), Net Profit (PAT).',
          'Balance Sheet: Assets, Debt, Shareholders’ Equity, Working Capital.',
          'Cash Flow Statement: Cash Flow from Operations (CFO) — the ultimate truth teller.',
        ],
      },
      {
        heading: 'The CFO / PAT Check',
        body: 'Over a 3–5 year stretch, cumulative Cash Flow from Operations (CFO) should track close to or exceed Net Profit (PAT). If profit grows while CFO stays negative, receivables or inventory may be piling up.',
      },
    ],
    exampleTitle: 'Free Cash Flow Lens',
    exampleBody:
      'Free Cash Flow (FCF) = Cash Flow from Operations minus Capital Expenditure (Capex). Asset-light software firms convert most operating cash into FCF, while telecom or manufacturing firms reinvest heavily in equipment before FCF inflects upward.',
    keyTakeaways: [
      'Profit is an accounting opinion; Operating Cash Flow is a fact.',
      'Monitor working capital days (receivables + inventory) for hidden stress.',
      'Free Cash Flow funds dividends, buybacks, and debt reduction.',
    ],
    quiz: [
      {
        id: 'q12-1',
        question: 'Which financial statement shows whether reported accounting profits actually turned into real cash?',
        options: ['Cash Flow Statement', 'Dividend Calendar', 'Shareholding Pattern'],
        correctIndex: 0,
        explanation: 'The Cash Flow Statement reconciles net profit with actual operating cash inflows and outflows.',
      },
    ],
  },
  {
    id: 'ch-13',
    number: 13,
    title: 'Portfolio Risk and Asset Allocation',
    level: 'Advanced',
    readingMinutes: 6,
    summary:
      'Design core-and-satellite portfolios, balance equities with debt/gold, and rebalance systematically.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'Asset Allocation Drives Majority of Portfolio Variance',
        body: 'Choosing between 80% Equity / 20% Debt versus 50% Equity / 50% Debt impacts your portfolio volatility far more than picking between two similar large-cap stocks.',
        bullets: [
          'Core Portfolio (60–75%): Broad index funds or resilient large-cap compounders.',
          'Satellite Portfolio (25–40%): High-conviction mid-caps or thematic sector plays.',
          'Stability Sleeve: Liquid funds, bonds, or sovereign gold to dampen equity drawdowns.',
        ],
      },
      {
        heading: 'Systematic Rebalancing',
        body: 'If equities surge from 70% to 82% of your net worth, trimming back to 70% automatically locks in gains and restores target risk discipline.',
      },
    ],
    exampleTitle: 'Core-Satellite Illustration',
    exampleBody:
      'An investor allocates 70% to NIFTY 50 & blue-chip leaders and 30% to high-growth mid-caps. Even if a mid-cap position underperforms, the core engine stabilizes overall compounding.',
    keyTakeaways: [
      'Match equity allocation to your financial horizon and emotional drawdown tolerance.',
      'Core-satellite structure blends stability with selective upside.',
      'Annual rebalancing enforces "buy low, trim high" mechanically.',
    ],
    quiz: [
      {
        id: 'q13-1',
        question: 'What does periodic portfolio rebalancing accomplish?',
        options: [
          'Restores target asset weights by trimming outperformed assets and adding to underweighted ones',
          'Guarantees zero taxes',
          'Eliminates all market risk',
        ],
        correctIndex: 0,
        explanation: 'Rebalancing keeps portfolio risk aligned with your target allocation over time.',
      },
    ],
  },
  {
    id: 'ch-14',
    number: 14,
    title: 'Trading Strategies and Backtesting',
    level: 'Advanced',
    readingMinutes: 7,
    summary:
      'Separate genuine statistical edge from curve-fitting, survivorship bias, and unrealistic slippage assumptions.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'What Makes a Strategy Testable?',
        body: 'A rules-based strategy defines exact entry triggers, position sizing, stop-loss rules, and profit-taking rules so it can be tested objectively on historical data before risking capital.',
      },
      {
        heading: 'Common Backtesting Traps',
        body: 'Many strategies look extraordinary on paper only because of testing errors:',
        bullets: [
          'Overfitting: Tweaking parameters endlessly until they memorize past noise.',
          'Look-Ahead Bias: Accidentally using future data (like day’s high/close) before the signal timestamp.',
          'Ignoring Transaction Costs: Brokerage, STT, exchange fees, and bid-ask slippage eat thin edges.',
        ],
      },
    ],
    exampleTitle: 'Expectancy Formula',
    exampleBody:
      'Expectancy = (Win% × Avg Win) − (Loss% × Avg Loss). Even a 40% win-rate system is profitable if average wins are 2.5× average losses — proving win rate alone means nothing without payoff ratio.',
    keyTakeaways: [
      'Always test strategies out-of-sample on unseen historical periods.',
      'Include realistic brokerage, taxes, and slippage in every simulation.',
      'Expectancy combines win rate and reward-to-risk ratio.',
    ],
    quiz: [
      {
        id: 'q14-1',
        question: 'What is "overfitting" in strategy backtesting?',
        options: [
          'Tuning rules too tightly to past historical noise so the strategy fails on future data',
          'Using too little historical data',
          'Trading only large-cap stocks',
        ],
        correctIndex: 0,
        explanation: 'Overfitted models memorize historical quirks rather than capturing repeatable market behavior.',
      },
    ],
  },
  {
    id: 'ch-15',
    number: 15,
    title: 'Market Psychology',
    level: 'Advanced',
    readingMinutes: 6,
    summary:
      'Recognize FOMO, loss aversion, anchoring, and herd behavior — and build checklists that outsmart emotional bias.',
    interactiveWidget: 'none',
    sections: [
      {
        heading: 'Why Smart People Make Poor Market Decisions',
        body: 'Information is widely available today, yet behavioral biases repeatedly derail returns:',
        bullets: [
          'FOMO (Fear of Missing Out): Chasing stocks after a 60% rally because everyone else is talking about them.',
          'Loss Aversion: Selling winners too early to lock small gains while holding losers hoping to "just break even".',
          'Anchoring: Fixating on an old 52-week high price instead of updated business fundamentals.',
        ],
      },
      {
        heading: 'Pre-Commitment Checklists',
        body: 'Write down your thesis and exit criteria BEFORE buying a stock. Reviewing your written journal during volatile days replaces panic with structured judgment.',
      },
    ],
    exampleTitle: 'Beating Anchoring Bias',
    exampleBody:
      'If a stock drops from ₹1,200 to ₹800 because its earnings power permanently shrank, asking "Will it return to ₹1,200?" is anchoring. Instead ask: "Would I buy this business fresh today at ₹800?"',
    keyTakeaways: [
      'Behavioral discipline often outweighs complex mathematical models.',
      'Loss aversion causes investors to cut winners early and ride losers down.',
      'An investment journal turns emotional reactions into repeatable process.',
    ],
    quiz: [
      {
        id: 'q15-1',
        question: 'Holding a deteriorating stock solely because you refuse to sell below your purchase price illustrates which bias?',
        options: ['Anchoring & Loss Aversion', 'Diversification', 'Efficient Market Hypothesis'],
        correctIndex: 0,
        explanation: 'Fixating on your purchase price (anchoring) and hating to realize a loss (loss aversion) clouds objective reassessment.',
      },
    ],
  },
];
