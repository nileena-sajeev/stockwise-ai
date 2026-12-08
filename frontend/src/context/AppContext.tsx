import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  LearningLevel,
  NavPage,
  NotificationItem,
  PaperPortfolio,
  SavedScreen,
  ScreenerCriteria,
  ToastMessage,
} from '../types';
import { ACADEMY_CHAPTERS } from '../data/academyData';
import { DEMO_STOCKS } from '../data/marketData';
import { formatINR } from '../utils/formatters';

const STORAGE_KEYS = {
  theme: 'stockwise_theme_v1',
  completedChapters: 'stockwise_completed_chapters_v1',
  quizScores: 'stockwise_quiz_scores_v1',
  streak: 'stockwise_streak_v1',
  watchlist: 'stockwise_watchlist_v1',
  portfolio: 'stockwise_paper_portfolio_v1',
  savedScreens: 'stockwise_saved_screens_v1',
};

const INITIAL_PORTFOLIO: PaperPortfolio = {
  cashBalance: 100000,
  holdings: {},
  transactions: [],
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Sample AI Insight Ready',
    detail: 'Explore why IT stocks and Banking often diverge on rate expectations.',
    time: 'Today',
    read: false,
    targetPage: 'overview',
  },
  {
    id: 'n2',
    title: 'Continue Your Academy Streak',
    detail: 'Interactive Candlestick & P/E sandboxes are waiting in Chapters 6 & 8.',
    time: 'Academy',
    read: false,
    targetPage: 'learn',
  },
  {
    id: 'n3',
    title: '₹1,00,000 Virtual Cash Available',
    detail: 'Test your first simulated NSE trade risk-free in Paper Trading.',
    time: 'Simulator',
    read: false,
    targetPage: 'paper-trading',
  },
];

interface BadgeInfo {
  id: string;
  label: string;
  description: string;
  earned: boolean;
}

interface AppContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  selectedStockSymbol: string | null;
  setSelectedStockSymbol: (symbol: string | null) => void;
  openStockDetail: (symbol: string) => void;
  selectedChapterId: string | null;
  setSelectedChapterId: (id: string | null) => void;
  openChapter: (id: string) => void;
  pendingAIQuery: string | null;
  clearPendingAIQuery: () => void;
  askAI: (query: string) => void;
  preselectedTradeSymbol: string;
  tradeStock: (symbol: string) => void;

  theme: 'light' | 'dark';
  toggleTheme: () => void;

  completedChapters: string[];
  quizScores: Record<string, number>;
  streakDays: number;
  currentLearningLevel: LearningLevel;
  badges: BadgeInfo[];
  completeChapter: (chapterId: string, quizScorePct?: number) => void;

  watchlist: string[];
  isInWatchlist: (symbol: string) => boolean;
  toggleWatchlist: (symbol: string) => void;

  portfolio: PaperPortfolio;
  executePaperTrade: (
    symbol: string,
    side: 'BUY' | 'SELL',
    quantity: number
  ) => { ok: boolean; message: string };
  resetPaperPortfolio: () => void;

  savedScreens: SavedScreen[];
  saveScreen: (name: string, criteria: ScreenerCriteria) => void;
  deleteScreen: (id: string) => void;

  notifications: NotificationItem[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;

  resetAllDemoProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [selectedStockSymbol, setSelectedStockSymbol] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [pendingAIQuery, setPendingAIQuery] = useState<string | null>(null);
  const [preselectedTradeSymbol, setPreselectedTradeSymbol] = useState<string>('RELIANCE');

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [completedChapters, setCompletedChapters] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.completedChapters, ['ch-1'])
  );
  const [quizScores, setQuizScores] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.quizScores, { 'ch-1': 100 })
  );
  const [streakDays, setStreakDays] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.streak, 3)
  );
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.watchlist, ['RELIANCE', 'TCS', 'HDFCBANK'])
  );
  const [portfolio, setPortfolio] = useState<PaperPortfolio>(() =>
    readStorage<PaperPortfolio>(STORAGE_KEYS.portfolio, INITIAL_PORTFOLIO)
  );
  const [savedScreens, setSavedScreens] = useState<SavedScreen[]>(() =>
    readStorage<SavedScreen[]>(STORAGE_KEYS.savedScreens, [
      {
        id: 'screen-default-1',
        name: 'Low-Debt Quality Leaders',
        criteria: {
          sector: 'All',
          marketCapTier: 'Large Cap',
          maxPe: 35,
          minRevenueGrowth: 8,
          minProfitGrowth: 10,
          maxDebtToEquity: 0.5,
          minDividendYield: 0.5,
        },
        createdAt: 'Saved Preset',
      },
    ])
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.completedChapters, JSON.stringify(completedChapters));
  }, [completedChapters]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.quizScores, JSON.stringify(quizScores));
  }, [quizScores]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.streak, JSON.stringify(streakDays));
  }, [streakDays]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.portfolio, JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.savedScreens, JSON.stringify(savedScreens));
  }, [savedScreens]);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const openStockDetail = useCallback((symbol: string) => {
    setSelectedStockSymbol(symbol);
    setActivePage('explorer');
  }, []);

  const openChapter = useCallback((id: string) => {
    setSelectedChapterId(id);
    setActivePage('learn');
  }, []);

  const askAI = useCallback((query: string) => {
    setPendingAIQuery(query);
    setActivePage('analyst');
  }, []);

  const clearPendingAIQuery = useCallback(() => {
    setPendingAIQuery(null);
  }, []);

  const tradeStock = useCallback((symbol: string) => {
    setPreselectedTradeSymbol(symbol);
    setActivePage('paper-trading');
  }, []);

  const completeChapter = useCallback(
    (chapterId: string, quizScorePct?: number) => {
      const alreadyCompleted = completedChapters.includes(chapterId);
      if (!alreadyCompleted) {
        setCompletedChapters((prev) => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
        setStreakDays((s) => s + 1);
      }
      if (typeof quizScorePct === 'number') {
        setQuizScores((prev) => ({
          ...prev,
          [chapterId]: Math.max(prev[chapterId] ?? 0, quizScorePct),
        }));
      }
      const chapter = ACADEMY_CHAPTERS.find((c) => c.id === chapterId);
      pushToast(
        'Chapter Progress Saved',
        chapter ? `Completed Ch. ${chapter.number}: ${chapter.title}` : undefined,
        'success'
      );
    },
    [completedChapters, pushToast]
  );

  const isInWatchlist = useCallback(
    (symbol: string) => watchlist.includes(symbol),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    (symbol: string) => {
      const exists = watchlist.includes(symbol);
      setWatchlist((prev) =>
        exists ? prev.filter((s) => s !== symbol) : prev.includes(symbol) ? prev : [...prev, symbol]
      );
      pushToast(
        exists ? 'Removed from Watchlist' : 'Added to Watchlist',
        `${symbol} ${exists ? 'removed from' : 'saved to'} your watchlist.`,
        'info'
      );
    },
    [watchlist, pushToast]
  );

  const executePaperTrade = useCallback(
    (symbol: string, side: 'BUY' | 'SELL', quantity: number) => {
      const stock = DEMO_STOCKS.find((s) => s.symbol === symbol);
      if (!stock) return { ok: false, message: 'Demo stock not found.' };
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, message: 'Enter a valid whole number quantity.' };
      }

      const orderValue = Number((stock.price * quantity).toFixed(2));

      if (side === 'BUY') {
        if (orderValue > portfolio.cashBalance) {
          return {
            ok: false,
            message: `Insufficient virtual cash. Need ${formatINR(orderValue)}, available ${formatINR(
              portfolio.cashBalance
            )}.`,
          };
        }

        setPortfolio((prev) => {
          const existing = prev.holdings[symbol];
          const prevQty = existing?.quantity ?? 0;
          const prevCost = existing ? existing.quantity * existing.avgPrice : 0;
          const newQty = prevQty + quantity;
          const newAvg = Number(((prevCost + orderValue) / newQty).toFixed(2));

          return {
            cashBalance: Number((prev.cashBalance - orderValue).toFixed(2)),
            holdings: {
              ...prev.holdings,
              [symbol]: { symbol, quantity: newQty, avgPrice: newAvg },
            },
            transactions: [
              {
                id: `tx-${Date.now()}`,
                symbol,
                name: stock.name,
                side: 'BUY',
                quantity,
                price: stock.price,
                total: orderValue,
                timestamp: new Date().toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.transactions,
            ],
          };
        });

        pushToast(
          `Simulated BUY Executed`,
          `Bought ${quantity} ${symbol} @ ${formatINR(stock.price)} (Demo)`,
          'success'
        );
        return { ok: true, message: `Bought ${quantity} ${symbol} shares.` };
      } else {
        const existing = portfolio.holdings[symbol];
        if (!existing || existing.quantity < quantity) {
          return {
            ok: false,
            message: `Insufficient demo shares. You hold ${existing?.quantity ?? 0} ${symbol}.`,
          };
        }

        setPortfolio((prev) => {
          const currentHolding = prev.holdings[symbol];
          const remainingQty = currentHolding.quantity - quantity;
          const nextHoldings = { ...prev.holdings };
          if (remainingQty <= 0) {
            delete nextHoldings[symbol];
          } else {
            nextHoldings[symbol] = { ...currentHolding, quantity: remainingQty };
          }

          return {
            cashBalance: Number((prev.cashBalance + orderValue).toFixed(2)),
            holdings: nextHoldings,
            transactions: [
              {
                id: `tx-${Date.now()}`,
                symbol,
                name: stock.name,
                side: 'SELL',
                quantity,
                price: stock.price,
                total: orderValue,
                timestamp: new Date().toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.transactions,
            ],
          };
        });

        pushToast(
          `Simulated SELL Executed`,
          `Sold ${quantity} ${symbol} @ ${formatINR(stock.price)} (Demo)`,
          'success'
        );
        return { ok: true, message: `Sold ${quantity} ${symbol} shares.` };
      }
    },
    [portfolio.cashBalance, portfolio.holdings, pushToast]
  );

  const resetPaperPortfolio = useCallback(() => {
    setPortfolio(INITIAL_PORTFOLIO);
    pushToast('Paper Portfolio Reset', 'Virtual balance restored to ₹1,00,000.00.', 'info');
  }, [pushToast]);

  const saveScreen = useCallback(
    (name: string, criteria: ScreenerCriteria) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newScreen: SavedScreen = {
        id: `screen-${Date.now()}`,
        name: trimmed,
        criteria,
        createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      };
      setSavedScreens((prev) => [newScreen, ...prev]);
      pushToast('Screener Filter Saved', `"${trimmed}" added to your saved screens.`, 'success');
    },
    [pushToast]
  );

  const deleteScreen = useCallback((id: string) => {
    setSavedScreens((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const resetAllDemoProgress = useCallback(() => {
    setCompletedChapters(['ch-1']);
    setQuizScores({ 'ch-1': 100 });
    setStreakDays(1);
    setWatchlist(['RELIANCE', 'TCS', 'HDFCBANK']);
    setPortfolio(INITIAL_PORTFOLIO);
    pushToast('Demo State Reset', 'Learning progress, watchlist, and virtual portfolio reset.', 'info');
  }, [pushToast]);

  const currentLearningLevel: LearningLevel = useMemo(() => {
    const beginnerDone = ACADEMY_CHAPTERS.filter((c) => c.level === 'Beginner').every((c) =>
      completedChapters.includes(c.id)
    );
    const interDone = ACADEMY_CHAPTERS.filter((c) => c.level === 'Intermediate').every((c) =>
      completedChapters.includes(c.id)
    );
    if (beginnerDone && interDone) return 'Advanced';
    if (beginnerDone) return 'Intermediate';
    return 'Beginner';
  }, [completedChapters]);

  const badges: BadgeInfo[] = useMemo(() => {
    const beginnerDone = ACADEMY_CHAPTERS.filter((c) => c.level === 'Beginner').every((c) =>
      completedChapters.includes(c.id)
    );
    const perfectQuiz = Object.values(quizScores).some((score) => score === 100);
    const tradedOnce = portfolio.transactions.length > 0;
    return [
      {
        id: 'b-first',
        label: 'First Step',
        description: 'Completed your first Academy chapter',
        earned: completedChapters.length >= 1,
      },
      {
        id: 'b-beginner',
        label: 'Market Foundations',
        description: 'Completed all 5 Beginner chapters',
        earned: beginnerDone,
      },
      {
        id: 'b-quiz',
        label: 'Sharp Analyst',
        description: 'Scored 100% on a chapter quiz',
        earned: perfectQuiz,
      },
      {
        id: 'b-paper',
        label: 'Paper Trader',
        description: 'Executed a simulated paper order',
        earned: tradedOnce,
      },
    ];
  }, [completedChapters, quizScores, portfolio.transactions.length]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        selectedStockSymbol,
        setSelectedStockSymbol,
        openStockDetail,
        selectedChapterId,
        setSelectedChapterId,
        openChapter,
        pendingAIQuery,
        clearPendingAIQuery,
        askAI,
        preselectedTradeSymbol,
        tradeStock,
        theme,
        toggleTheme,
        completedChapters,
        quizScores,
        streakDays,
        currentLearningLevel,
        badges,
        completeChapter,
        watchlist,
        isInWatchlist,
        toggleWatchlist,
        portfolio,
        executePaperTrade,
        resetPaperPortfolio,
        savedScreens,
        saveScreen,
        deleteScreen,
        notifications,
        unreadCount,
        markAllNotificationsRead,
        markNotificationRead,
        toasts,
        pushToast,
        dismissToast,
        resetAllDemoProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
