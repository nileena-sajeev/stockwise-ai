export type NavPage =
  | 'overview'
  | 'learn'
  | 'explorer'
  | 'analyst'
  | 'news'
  | 'screener'
  | 'paper-trading'
  | 'watchlist';

export type Timeframe = '1D' | '1W' | '1M' | '6M' | '1Y';

export interface PricePoint {
  label: string;
  price: number;
  volume?: number;
}

export interface MarketIndex {
  id: string;
  name: string;
  exchange: 'NSE' | 'BSE';
  value: number;
  change: number;
  changePercent: number;
  sparkline: number[];
  series: Record<Timeframe, PricePoint[]>;
}

export interface AnnualFinancial {
  year: string;
  revenueCr: number;
  profitCr: number;
  marginPct: number;
}

export interface Stock {
  symbol: string;
  name: string;
  exchange: 'NSE' | 'BSE';
  sector:
    | 'Energy & Conglomerate'
    | 'Information Technology'
    | 'Banking & Finance'
    | 'Consumer Goods (FMCG)'
    | 'Telecom'
    | 'Automotive'
    | 'Pharmaceuticals'
    | 'Infrastructure';
  price: number;
  change: number;
  changePercent: number;
  marketCapCr: number;
  marketCapTier: 'Large Cap' | 'Mid Cap';
  peRatio: number;
  eps: number;
  dividendYieldPct: number;
  debtToEquity: number;
  roePct: number;
  revenueGrowthPct: number;
  profitGrowthPct: number;
  high52W: number;
  low52W: number;
  volumeLakhs: number;
  overview: string;
  strengths: string[];
  risks: string[];
  annualFinancials: AnnualFinancial[];
  series: Record<Timeframe, PricePoint[]>;
}

export interface SectorPerformance {
  sector: string;
  changePercent: number;
  leaders: string[];
}

export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type InteractiveWidgetType =
  | 'stock-purchase-flow'
  | 'supply-demand-simulator'
  | 'investing-vs-trading'
  | 'candlestick-explorer'
  | 'pe-valuation-sandbox'
  | 'rsi-macd-visualizer'
  | 'diversification-mixer'
  | 'none';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterSection {
  heading: string;
  body: string;
  bullets?: string[];
  callout?: {
    title: string;
    text: string;
  };
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  level: LearningLevel;
  readingMinutes: number;
  summary: string;
  sections: ChapterSection[];
  interactiveWidget: InteractiveWidgetType;
  exampleTitle: string;
  exampleBody: string;
  keyTakeaways: string[];
  quiz: QuizQuestion[];
}

export type NewsCategory =
  | 'Latest'
  | 'Company Announcements'
  | 'Economy & Policy'
  | 'Sector News';

export type Sentiment = 'Positive' | 'Negative' | 'Neutral';

export interface NewsArticle {
  id: string;
  title: string;
  category: Exclude<NewsCategory, 'Latest'>;
  publishedLabel: string;
  readMinutes: number;
  sentiment: Sentiment;
  aiSummary: string;
  body: string;
  relatedSymbols: string[];
  featured?: boolean;
}

export interface KeyTermHighlight {
  term: string;
  definition: string;
}

export interface AIResponseStructured {
  headline: string;
  summary: string;
  observedFacts: string[];
  sampleDataContext?: string[];
  possibleExplanations: string[];
  assumptions: string[];
  keyTerms: KeyTermHighlight[];
  references: string[];
  followUpQuestions: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  structured?: AIResponseStructured;
  timestamp: string;
}

export interface ScreenerCriteria {
  sector: string;
  marketCapTier: 'All' | 'Large Cap' | 'Mid Cap';
  maxPe: number;
  minRevenueGrowth: number;
  minProfitGrowth: number;
  maxDebtToEquity: number;
  minDividendYield: number;
}

export interface SavedScreen {
  id: string;
  name: string;
  criteria: ScreenerCriteria;
  createdAt: string;
}

export interface PaperHolding {
  symbol: string;
  quantity: number;
  avgPrice: number;
}

export interface PaperTransaction {
  id: string;
  symbol: string;
  name: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  realizedPnl?: number;
  timestamp: string;
}

export interface PaperPortfolio {
  cashBalance: number;
  realizedPnl?: number;
  holdings: Record<string, PaperHolding>;
  transactions: PaperTransaction[];
}

export interface LearningActivity {
  lastActiveDate: string | null;
  activeDates: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetPage?: NavPage;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'error';
}
