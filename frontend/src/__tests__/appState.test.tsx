import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../context/AppContext';
import { AIAnalystPage } from '../pages/AIAnalystPage';
import { OverviewPage } from '../pages/OverviewPage';
import { getLocalGreeting } from '../utils/formatters';

function StateHarness() {
  const {
    activePage,
    setActivePage,
    unreadCount,
    markAllNotificationsRead,
    savedScreens,
    saveScreen,
    watchlist,
    toggleWatchlist,
    portfolio,
    executePaperTrade,
    completedChapters,
    completeChapter,
    resetAllDemoProgress,
  } = useApp();

  return (
    <div>
      <div data-testid="page">{activePage}</div>
      <div data-testid="unread">{unreadCount}</div>
      <div data-testid="screens">{savedScreens.map((s) => s.name).join(',')}</div>
      <div data-testid="watchlist">{watchlist.join(',')}</div>
      <div data-testid="cash">{portfolio.cashBalance}</div>
      <div data-testid="chapters">{completedChapters.join(',')}</div>
      <button onClick={() => setActivePage('overview')}>Go Overview</button>
      <button onClick={() => setActivePage('analyst')}>Go Analyst</button>
      <button onClick={markAllNotificationsRead}>Read All Notifs</button>
      <button
        onClick={() =>
          saveScreen('Custom Test', {
            sector: 'All',
            marketCapTier: 'All',
            maxPe: 25,
            minRevenueGrowth: 0,
            minProfitGrowth: 0,
            maxDebtToEquity: 2,
            minDividendYield: 0,
          })
        }
      >
        Save Screen
      </button>
      <button onClick={() => toggleWatchlist('INFY')}>Toggle INFY</button>
      <button onClick={() => executePaperTrade('RELIANCE', 'BUY', 1)}>Buy 1 Reliance</button>
      <button onClick={() => completeChapter('ch-2', 100)}>Finish Ch2</button>
      <button onClick={resetAllDemoProgress}>Reset All</button>
    </div>
  );
}

function NavigationAnalystWrapper() {
  const { activePage, setActivePage } = useApp();
  return (
    <div>
      <button onClick={() => setActivePage('overview')}>Nav Overview</button>
      <button onClick={() => setActivePage('analyst')}>Nav Analyst</button>
      {activePage === 'analyst' ? <AIAnalystPage /> : <div>Other Page View</div>}
    </div>
  );
}

describe('Application State, Persistence, Reset & AI History', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('recovers gracefully from invalid, wrong-type, or missing localStorage entries', () => {
    localStorage.setItem('stockwise_paper_portfolio_v1', '{invalid-json');
    localStorage.setItem('stockwise_watchlist_v1', JSON.stringify({ bad: true }));
    localStorage.setItem('stockwise_completed_chapters_v1', '123');
    localStorage.setItem('stockwise_saved_screens_v1', '{bad');
    localStorage.setItem('stockwise_ai_messages_v1', 'null');

    render(
      <AppProvider>
        <StateHarness />
      </AppProvider>
    );

    expect(screen.getByTestId('cash').textContent).toBe('100000');
    expect(screen.getByTestId('watchlist').textContent).toBe('RELIANCE,TCS,HDFCBANK');
    expect(screen.getByTestId('chapters').textContent).toBe('ch-1');
    expect(screen.getByTestId('screens').textContent).toBe('Low-Debt Quality Leaders');
  });

  it('resets learning progress, watchlist, portfolio, saved screens, notifications, and AI chat', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'stockwise_ai_messages_v1',
      JSON.stringify([
        { id: 'u-1', role: 'user', text: 'Hello AI', timestamp: '2026-12-09T05:00:00.000Z' },
      ])
    );

    render(
      <AppProvider>
        <StateHarness />
      </AppProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Read All Notifs' }));
    await user.click(screen.getByRole('button', { name: 'Save Screen' }));
    await user.click(screen.getByRole('button', { name: 'Toggle INFY' }));
    await user.click(screen.getByRole('button', { name: 'Buy 1 Reliance' }));
    await user.click(screen.getByRole('button', { name: 'Finish Ch2' }));

    expect(screen.getByTestId('unread').textContent).toBe('0');
    expect(screen.getByTestId('screens').textContent).toContain('Custom Test');

    await user.click(screen.getByRole('button', { name: 'Reset All' }));

    expect(screen.getByTestId('unread').textContent).toBe('3');
    expect(screen.getByTestId('screens').textContent).toBe('Low-Debt Quality Leaders');
    expect(screen.getByTestId('watchlist').textContent).toBe('RELIANCE,TCS,HDFCBANK');
    expect(screen.getByTestId('cash').textContent).toBe('100000');
    expect(screen.getByTestId('chapters').textContent).toBe('ch-1');
    expect(JSON.parse(localStorage.getItem('stockwise_ai_messages_v1') || '[]')).toEqual([]);
  });

  it('preserves AI Analyst conversation history across page navigation and reload', () => {
    vi.useFakeTimers();

    const { unmount } = render(
      <AppProvider>
        <NavigationAnalystWrapper />
      </AppProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Nav Analyst' }));
    fireEvent.click(screen.getByRole('button', { name: /Why do stock prices rise or fall\?/i }));

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByText('What Causes Stock Prices to Rise or Fall?')).toBeInTheDocument();

    // Navigate away (unmounts AIAnalystPage) and back
    fireEvent.click(screen.getByRole('button', { name: 'Nav Overview' }));
    expect(screen.getByText('Other Page View')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nav Analyst' }));
    expect(screen.getByText('What Causes Stock Prices to Rise or Fall?')).toBeInTheDocument();
    unmount();

    // Reload fresh provider & verify persistence from localStorage
    render(
      <AppProvider>
        <AIAnalystPage />
      </AppProvider>
    );
    expect(screen.getByText('What Causes Stock Prices to Rise or Fall?')).toBeInTheDocument();
  });

  it('computes local-time greetings for morning, afternoon, and evening', () => {
    expect(getLocalGreeting(new Date(2026, 11, 9, 8, 30))).toBe('Good morning');
    expect(getLocalGreeting(new Date(2026, 11, 9, 14, 15))).toBe('Good afternoon');
    expect(getLocalGreeting(new Date(2026, 11, 9, 20, 0))).toBe('Good evening');

    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 9, 15));
    render(
      <AppProvider>
        <OverviewPage />
      </AppProvider>
    );
    expect(screen.getByText(/Good morning! Ready to understand the market\?/i)).toBeInTheDocument();
  });
});
