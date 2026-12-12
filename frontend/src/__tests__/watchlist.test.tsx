import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../context/AppContext';
import { WatchlistPage } from '../pages/WatchlistPage';

function WatchlistProbe() {
  const { watchlist, toggleWatchlist } = useApp();
  return (
    <div>
      <div data-testid="wl-list">{watchlist.join(',')}</div>
      <button onClick={() => toggleWatchlist('INFY')}>Toggle INFY</button>
    </div>
  );
}

describe('Watchlist Management & Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds a stock, prevents duplicate selection in dropdown, and removes stocks', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <WatchlistPage />
      </AppProvider>
    );

    // Default watchlist has RELIANCE, TCS, HDFCBANK
    expect(screen.getByText('RELIANCE')).toBeInTheDocument();

    const select = screen.getByLabelText(/Select stock to add to watchlist/i);
    // RELIANCE is already in watchlist so it must not be offered in add dropdown
    expect(within(select).queryByRole('option', { name: /RELIANCE/i })).not.toBeInTheDocument();

    await user.selectOptions(select, 'INFY');
    await user.click(screen.getByRole('button', { name: /^Add$/i }));

    expect(screen.getByText('INFY')).toBeInTheDocument();
    expect(within(select).queryByRole('option', { name: /INFY/i })).not.toBeInTheDocument();

    // Remove all 4 stocks to verify removal & empty state
    const removeButtons = screen.getAllByTitle('Remove from watchlist');
    expect(removeButtons).toHaveLength(4);
    for (let i = 0; i < 4; i++) {
      const btn = screen.getAllByTitle('Remove from watchlist')[0];
      await user.click(btn);
    }

    expect(screen.getByText(/Your Watchlist is Empty/i)).toBeInTheDocument();
  });

  it('persists watchlist changes across unmount/reload and prevents duplicates when toggling', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <AppProvider>
        <WatchlistProbe />
      </AppProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Toggle INFY' }));
    expect(screen.getByTestId('wl-list').textContent).toBe('RELIANCE,TCS,HDFCBANK,INFY');

    // Calling toggle again removes rather than duplicating INFY
    await user.click(screen.getByRole('button', { name: 'Toggle INFY' }));
    expect(screen.getByTestId('wl-list').textContent).toBe('RELIANCE,TCS,HDFCBANK');

    // Add INFY back and simulate reload
    await user.click(screen.getByRole('button', { name: 'Toggle INFY' }));
    unmount();

    render(
      <AppProvider>
        <WatchlistPage />
      </AppProvider>
    );

    expect(screen.getByText('INFY')).toBeInTheDocument();
  });

  it('deduplicates duplicate watchlist entries loaded from localStorage', () => {
    localStorage.setItem(
      'stockwise_watchlist_v1',
      JSON.stringify(['RELIANCE', 'RELIANCE', 'TCS', 'TCS'])
    );

    render(
      <AppProvider>
        <WatchlistProbe />
      </AppProvider>
    );

    expect(screen.getByTestId('wl-list').textContent).toBe('RELIANCE,TCS');
  });
});
