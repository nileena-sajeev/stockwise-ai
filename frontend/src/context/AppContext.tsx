import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ChatMessage,
  LearningActivity,
  LearningLevel,
  NavPage,
  NotificationItem,
  PaperPortfolio,
  SavedScreen,
  ScreenerCriteria,
  ToastMessage,
} from '../types';
import { ACADEMY_CHAPTERS } from '../data/academyData';
import { generateMockAIResponse } from '../data/aiAnalystEngine';
import { DEMO_STOCKS } from '../data/marketData';
import { formatINR, getLocalDateKey, getPreviousLocalDateKey } from '../utils/formatters';

const STORAGE_KEYS = {
  theme: 'stockwise_theme_v1',
  completedChapters: 'stockwise_completed_chapters_v1',
  quizScores: 'stockwise_quiz_scores_v1',
  streak: 'stockwise_streak_v1',
  learningActivity: 'stockwise_learning_activity_v1',
  watchlist: 'stockwise_watchlist_v1',
  portfolio: 'stockwise_paper_portfolio_v1',
  savedScreens: 'stockwise_saved_screens_v1',
  aiMessages: 'stockwise_ai_messages_v1',
};

const INITIAL_PORTFOLIO: PaperPortfolio = {
  cashBalance: 100000,
  realizedPnl: 0,
  holdings: {},
  transactions: [],
};

const INITIAL_SAVED_SCREENS: SavedScreen[] = [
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
];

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
  aiMessages: ChatMessage[];
  aiThinking: boolean;
  sendAIQuery: (query: string) => void;
  clearAIConversation: () => void;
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

function readStringArray(key: string, fallback: string[], deduplicate = false): string[] {
  const parsed = readStorage<unknown>(key, fallback);
  if (!Array.isArray(parsed)) return fallback;
  const strings = parsed.filter((item): item is string => typeof item === 'string');
  return deduplicate ? Array.from(new Set(strings)) : strings;
}

function readQuizScores(
  key: string,
  fallback: Record<string, number>
): Record<string, number> {
  const parsed = readStorage<unknown>(key, fallback);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      result[k] = v;
    }
  }
  return result;
}

function readArray<T>(key: string, fallback: T[]): T[] {
  const parsed = readStorage<unknown>(key, fallback);
  return Array.isArray(parsed) ? (parsed as T[]) : fallback;
}

function normalizePortfolio(raw: Partial<PaperPortfolio> | null | undefined): PaperPortfolio {
  if (!raw || typeof raw !== 'object') return INITIAL_PORTFOLIO;
  return {
    cashBalance:
      typeof raw.cashBalance === 'number' && Number.isFinite(raw.cashBalance)
        ? raw.cashBalance
        : INITIAL_PORTFOLIO.cashBalance,
    realizedPnl:
      typeof raw.realizedPnl === 'number' && Number.isFinite(raw.realizedPnl)
        ? raw.realizedPnl
        : 0,
    holdings: raw.holdings && typeof raw.holdings === 'object' ? raw.holdings : {},
    transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
  };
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
    readStringArray(STORAGE_KEYS.completedChapters, ['ch-1'], true)
  );
  const [quizScores, setQuizScores] = useState<Record<string, number>>(() =>
    readQuizScores(STORAGE_KEYS.quizScores, { 'ch-1': 100 })
  );
  const [streakDays, setStreakDays] = useState<number>(() => {
    const savedStreak = readStorage<number>(STORAGE_KEYS.streak, 1);
    const savedActivity = readStorage<LearningActivity | null>(STORAGE_KEYS.learningActivity, null);
    if (savedActivity?.lastActiveDate) {
      const todayKey = getLocalDateKey();
      const yesterdayKey = getPreviousLocalDateKey();
      if (
        savedActivity.lastActiveDate !== todayKey &&
        savedActivity.lastActiveDate !== yesterdayKey
      ) {
        return 0;
      }
    }
    return typeof savedStreak === 'number' && Number.isFinite(savedStreak) ? savedStreak : 1;
  });

  const [learningActivity, setLearningActivity] = useState<LearningActivity>(() => {
    const saved = readStorage<LearningActivity | null>(STORAGE_KEYS.learningActivity, null);
    if (saved && Array.isArray(saved.activeDates)) {
      return saved;
    }
    const todayKey = getLocalDateKey();
    const hasLegacyStreak = readStorage<number>(STORAGE_KEYS.streak, 1) > 0;
    return hasLegacyStreak
      ? { lastActiveDate: todayKey, activeDates: [todayKey] }
      : { lastActiveDate: null, activeDates: [] };
  });

  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStringArray(STORAGE_KEYS.watchlist, ['RELIANCE', 'TCS', 'HDFCBANK'], true)
  );
  const [portfolio, setPortfolio] = useState<PaperPortfolio>(() =>
    normalizePortfolio(readStorage<Partial<PaperPortfolio>>(STORAGE_KEYS.portfolio, INITIAL_PORTFOLIO))
  );
  const [savedScreens, setSavedScreens] = useState<SavedScreen[]>(() =>
    readArray<SavedScreen>(STORAGE_KEYS.savedScreens, INITIAL_SAVED_SCREENS)
  );
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>(() =>
    readArray<ChatMessage>(STORAGE_KEYS.aiMessages, [])
  );
  const [aiThinking, setAiThinking] = useState(false);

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
    localStorage.setItem(STORAGE_KEYS.learningActivity, JSON.stringify(learningActivity));
  }, [learningActivity]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.portfolio, JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.savedScreens, JSON.stringify(savedScreens));
  }, [savedScreens]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.aiMessages, JSON.stringify(aiMessages));
  }, [aiMessages]);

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

  const sendAIQuery = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || aiThinking) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
      };

      setAiMessages((prev) => [...prev, userMsg]);
      setAiThinking(true);

      setTimeout(() => {
        const structured = generateMockAIResponse(trimmed);
        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          structured,
          timestamp: new Date().toISOString(),
        };
        setAiMessages((prev) => [...prev, aiMsg]);
        setAiThinking(false);
      }, 450);
    },
    [aiThinking]
  );

  const clearAIConversation = useCallback(() => {
    setAiMessages([]);
    setAiThinking(false);
  }, []);

  const tradeStock = useCallback((symbol: string) => {
    setPreselectedTradeSymbol(symbol);
    setActivePage('paper-trading');
  }, []);

  const recordLearningActivity = useCallback(() => {
    const todayKey = getLocalDateKey();
    const yesterdayKey = getPreviousLocalDateKey();

    if (learningActivity.lastActiveDate === todayKey) {
      // Already logged learning activity today — do not inflate streak for extra chapters.
      return;
    }

    if (learningActivity.lastActiveDate === yesterdayKey) {
      setStreakDays((s) => Math.max(1, s + 1));
    } else {
      setStreakDays(1);
    }

    setLearningActivity((prev) => ({
      lastActiveDate: todayKey,
      activeDates: prev.activeDates.includes(todayKey)
        ? prev.activeDates
        : [...prev.activeDates, todayKey],
    }));
  }, [learningActivity.lastActiveDate]);

  const completeChapter = useCallback(
    (chapterId: string, quizScorePct?: number) => {
      const alreadyCompleted = completedChapters.includes(chapterId);
      if (!alreadyCompleted) {
        setCompletedChapters((prev) => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
      }
      recordLearningActivity();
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
    [completedChapters, pushToast, recordLearningActivity]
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
      const normalizedSymbol = symbol.trim().toUpperCase();
      if (!normalizedSymbol) {
        return { ok: false, message: 'Select a valid demo stock symbol.' };
      }
      const stock = DEMO_STOCKS.find((s) => s.symbol === normalizedSymbol);
      if (!stock) {
        return {
          ok: false,
          message: `Demo stock "${normalizedSymbol}" was not found in the market dataset.`,
        };
      }
      if (!Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, message: 'Enter a valid whole number quantity greater than 0.' };
      }

      const orderValue = Number((stock.price * quantity).toFixed(2));
      const nowIso = new Date().toISOString();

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
          const existing = prev.holdings[normalizedSymbol];
          const prevQty = existing?.quantity ?? 0;
          const prevCost = existing ? existing.quantity * existing.avgPrice : 0;
          const newQty = prevQty + quantity;
          const newAvg = Number(((prevCost + orderValue) / newQty).toFixed(4));

          return {
            cashBalance: Number((prev.cashBalance - orderValue).toFixed(2)),
            realizedPnl: prev.realizedPnl ?? 0,
            holdings: {
              ...prev.holdings,
              [normalizedSymbol]: { symbol: normalizedSymbol, quantity: newQty, avgPrice: newAvg },
            },
            transactions: [
              {
                id: `tx-${Date.now()}`,
                symbol: normalizedSymbol,
                name: stock.name,
                side: 'BUY',
                quantity,
                price: stock.price,
                total: orderValue,
                timestamp: nowIso,
              },
              ...prev.transactions,
            ],
          };
        });

        pushToast(
          `Simulated BUY Executed`,
          `Bought ${quantity} ${normalizedSymbol} @ ${formatINR(stock.price)} (Demo)`,
          'success'
        );
        return { ok: true, message: `Bought ${quantity} ${normalizedSymbol} shares.` };
      } else {
        const existing = portfolio.holdings[normalizedSymbol];
        if (!existing || existing.quantity < quantity) {
          return {
            ok: false,
            message: `Insufficient demo shares. You hold ${existing?.quantity ?? 0} ${normalizedSymbol}.`,
          };
        }

        const costBasisSold = Number((existing.avgPrice * quantity).toFixed(2));
        const tradeRealizedPnl = Number((orderValue - costBasisSold).toFixed(2));

        setPortfolio((prev) => {
          const currentHolding = prev.holdings[normalizedSymbol];
          if (!currentHolding || currentHolding.quantity < quantity) {
            return prev;
          }
          const remainingQty = currentHolding.quantity - quantity;
          const nextHoldings = { ...prev.holdings };
          if (remainingQty <= 0) {
            delete nextHoldings[normalizedSymbol];
          } else {
            nextHoldings[normalizedSymbol] = { ...currentHolding, quantity: remainingQty };
          }

          return {
            cashBalance: Number((prev.cashBalance + orderValue).toFixed(2)),
            realizedPnl: Number(((prev.realizedPnl ?? 0) + tradeRealizedPnl).toFixed(2)),
            holdings: nextHoldings,
            transactions: [
              {
                id: `tx-${Date.now()}`,
                symbol: normalizedSymbol,
                name: stock.name,
                side: 'SELL',
                quantity,
                price: stock.price,
                total: orderValue,
                realizedPnl: tradeRealizedPnl,
                timestamp: nowIso,
              },
              ...prev.transactions,
            ],
          };
        });

        pushToast(
          `Simulated SELL Executed`,
          `Sold ${quantity} ${normalizedSymbol} @ ${formatINR(stock.price)} (Demo)`,
          'success'
        );
        return { ok: true, message: `Sold ${quantity} ${normalizedSymbol} shares.` };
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
    setStreakDays(0);
    setLearningActivity({ lastActiveDate: null, activeDates: [] });
    setWatchlist(['RELIANCE', 'TCS', 'HDFCBANK']);
    setPortfolio(INITIAL_PORTFOLIO);
    setSavedScreens(INITIAL_SAVED_SCREENS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAiMessages([]);
    setAiThinking(false);
    pushToast(
      'Demo State Reset',
      'Learning progress, watchlist, saved screens, notifications, AI chat, and virtual portfolio reset.',
      'info'
    );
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
        aiMessages,
        aiThinking,
        sendAIQuery,
        clearAIConversation,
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
