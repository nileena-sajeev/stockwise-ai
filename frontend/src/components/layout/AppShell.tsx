import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Sparkles,
  Newspaper,
  SlidersHorizontal,
  Wallet,
  Bookmark,
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  Award,
  Flame,
  RotateCcw,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavPage } from '../../types';
import { DEMO_STOCKS } from '../../data/marketData';
import { ACADEMY_CHAPTERS } from '../../data/academyData';
import { formatINR, formatSignedPercent } from '../../utils/formatters';

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'explorer', label: 'Market Explorer', icon: Compass },
  { id: 'analyst', label: 'AI Analyst', icon: Sparkles },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'screener', label: 'Stock Screener', icon: SlidersHorizontal },
  { id: 'paper-trading', label: 'Paper Trading', icon: Wallet },
  { id: 'watchlist', label: 'Watchlist', icon: Bookmark },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    setSelectedStockSymbol,
    openStockDetail,
    openChapter,
    askAI,
    theme,
    toggleTheme,
    completedChapters,
    streakDays,
    currentLearningLevel,
    badges,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationRead,
    resetAllDemoProgress,
  } = useApp();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { stocks: [], chapters: [] };
    const stocks = DEMO_STOCKS.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q)
    ).slice(0, 5);
    const chapters = ACADEMY_CHAPTERS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q)
    ).slice(0, 3);
    return { stocks, chapters };
  }, [searchQuery]);

  const handleNavClick = (page: NavPage) => {
    if (page === 'explorer') {
      setSelectedStockSymbol(null);
    }
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const progressPct = Math.round((completedChapters.length / ACADEMY_CHAPTERS.length) * 100);

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-subtle)]">
          <button
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <div className="h-9 w-9 shrink-0 rounded-lg bg-[#2457D6] flex items-center justify-center text-white shadow-xs">
              <TrendingUp className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  StockWise AI
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Learn with confidence
                </div>
              </div>
            )}
          </button>
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all relative ${
                  active
                    ? 'bg-[#2457D6]/10 text-[var(--brand-blue)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--brand-blue)]" />
                )}
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Academy Mini Status */}
        {!sidebarCollapsed && (
          <div className="p-3 m-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-[var(--text-primary)]">{currentLearningLevel} Track</span>
              <span className="tabular-nums text-[var(--brand-blue)]">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--brand-teal)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>
                {completedChapters.length}/{ACADEMY_CHAPTERS.length} chapters
              </span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                <Flame className="h-3 w-3" /> {streakDays}d
              </span>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] bg-[var(--bg-surface)] h-full flex flex-col border-r border-[var(--border-subtle)] shadow-xl">
            <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-[#2457D6] flex items-center justify-center text-white">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <span className="font-bold text-[15px]">StockWise AI</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? 'bg-[#2457D6]/10 text-[var(--brand-blue)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Global Search */}
            <div ref={searchWrapperRef} className="relative flex-1">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    if (searchResults.stocks.length === 1) {
                      openStockDetail(searchResults.stocks[0].symbol);
                    } else {
                      askAI(searchQuery.trim());
                    }
                    setSearchFocused(false);
                    setSearchQuery('');
                  }
                }}
                placeholder="Search stocks, companies, or ask AI..."
                className="w-full h-9 pl-9 pr-14 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-blue)] transition-colors"
              />
              <kbd className="hidden sm:inline-flex items-center gap-0.5 absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded">
                ⌘K
              </kbd>

              {/* Search Dropdown */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden z-50">
                  {searchResults.stocks.length > 0 && (
                    <div className="p-2 border-b border-[var(--border-subtle)]">
                      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Sample NSE Stocks
                      </div>
                      {searchResults.stocks.map((stock) => (
                        <button
                          key={stock.symbol}
                          onClick={() => {
                            openStockDetail(stock.symbol);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[var(--bg-subtle)] text-left transition-colors"
                        >
                          <div>
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {stock.symbol}
                            </span>
                            <span className="ml-2 text-xs text-[var(--text-secondary)]">
                              {stock.name}
                            </span>
                          </div>
                          <div className="text-right tabular-nums">
                            <span className="text-xs font-semibold">{formatINR(stock.price)}</span>
                            <span
                              className={`ml-2 text-xs font-medium ${
                                stock.changePercent >= 0
                                  ? 'text-[var(--positive)]'
                                  : 'text-[var(--negative)]'
                              }`}
                            >
                              {formatSignedPercent(stock.changePercent)}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.chapters.length > 0 && (
                    <div className="p-2 border-b border-[var(--border-subtle)]">
                      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Academy Chapters
                      </div>
                      {searchResults.chapters.map((ch) => (
                        <button
                          key={ch.id}
                          onClick={() => {
                            openChapter(ch.id);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[var(--bg-subtle)] text-left"
                        >
                          <span className="text-xs font-medium text-[var(--text-primary)]">
                            Ch. {ch.number}: {ch.title}
                          </span>
                          <span className="text-[11px] text-[var(--brand-blue)]">{ch.level}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      askAI(searchQuery.trim());
                      setSearchFocused(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-left transition-colors"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-[var(--brand-blue)]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask AI Analyst: &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Theme Switch */}
            <button
              onClick={toggleTheme}
              className="h-9 w-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] transition-colors"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative h-9 w-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--brand-blue)]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Notifications
                    </span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-[var(--brand-blue)] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.targetPage) handleNavClick(n.targetPage);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[var(--bg-subtle)] transition-colors ${
                          n.read ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {n.title}
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)]">{n.time}</span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{n.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] transition-colors"
                aria-label="User profile menu"
              >
                <div className="h-6 w-6 rounded-md bg-[#2457D6] text-white text-xs font-bold flex items-center justify-center">
                  AR
                </div>
                <span className="hidden sm:inline text-xs font-medium text-[var(--text-primary)]">
                  Aarav
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl z-50 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <div>
                      <div className="text-sm font-semibold">Aarav Sharma</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {currentLearningLevel} Learner • {streakDays}-day streak
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--brand-teal)]/15 text-[var(--brand-teal)]">
                      {completedChapters.length}/{ACADEMY_CHAPTERS.length} Ch
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      Earned Badges
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {badges.map((b) => (
                        <div
                          key={b.id}
                          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[11px] ${
                            b.earned
                              ? 'border-[var(--brand-teal)]/40 bg-[var(--brand-teal)]/10 text-[var(--text-primary)] font-medium'
                              : 'border-[var(--border-subtle)] text-[var(--text-muted)] opacity-60'
                          }`}
                        >
                          <Award className="h-3.5 w-3.5 shrink-0 text-[var(--brand-teal)]" />
                          <span className="truncate">{b.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      resetAllDemoProgress();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Progress & Cash
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Educational Boundary Footer */}
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 lg:px-8 py-3 text-xs text-[var(--text-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span>
            <strong className="text-[var(--text-secondary)]">StockWise AI</strong> — Educational &amp;
            research platform. All prices, indices, news, and AI insights are{' '}
            <strong className="text-[var(--text-secondary)]">sample/demo data</strong> for learning.
          </span>
          <span>No live broker connection • No real-money execution • Not investment advice</span>
        </footer>
      </div>
    </div>
  );
};
