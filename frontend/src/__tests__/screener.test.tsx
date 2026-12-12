import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../context/AppContext';
import { ScreenerPage } from '../pages/ScreenerPage';

describe('Stock Screener Filters, Sorting & Saved Screens', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('filters by individual and combined criteria, explains matches, and resets filters', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <ScreenerPage />
      </AppProvider>
    );

    expect(screen.getByText(/Matching Companies \(14 of 14\)/i)).toBeInTheDocument();

    // Filter by Mid Cap tier -> only KPITTECH
    await user.selectOptions(screen.getByLabelText(/Market Cap Tier/i), 'Mid Cap');
    expect(screen.getByText(/Matching Companies \(1 of 14\)/i)).toBeInTheDocument();
    expect(screen.getByText('KPITTECH')).toBeInTheDocument();

    // Reset criteria
    await user.click(screen.getByRole('button', { name: /Reset Criteria/i }));
    expect(screen.getByText(/Matching Companies \(14 of 14\)/i)).toBeInTheDocument();

    // Combine Sector = Information Technology + Max P/E = 30 + Min Dividend Yield = 2.0%
    await user.selectOptions(screen.getByLabelText(/^Sector$/i), 'Information Technology');
    fireEvent.change(screen.getByLabelText(/Max P\/E Ratio/i), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(/Min Dividend Yield/i), { target: { value: '2' } });

    expect(screen.getByText(/Matching Companies \(2 of 14\)/i)).toBeInTheDocument();
    expect(screen.getByText('INFY')).toBeInTheDocument();
    expect(screen.getByText('HCLTECH')).toBeInTheDocument();
    expect(screen.queryByText('TCS')).not.toBeInTheDocument(); // TCS P/E is 31.2 > 30
    expect(screen.getByText(/Div 2\.04%/i)).toBeInTheDocument();
  });

  it('sorts matching companies and saves/restores custom screener presets across reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <AppProvider>
        <ScreenerPage />
      </AppProvider>
    );

    // Sort by P/E ascending -> TATAMOTORS (9.8x) comes first
    await user.selectOptions(screen.getByLabelText(/Sort Matches By/i), 'peRatio');
    const rows = screen.getAllByRole('row');
    expect(rows[1].textContent).toContain('TATAMOTORS');

    // Filter to Telecom & save custom screen
    await user.selectOptions(screen.getByLabelText(/^Sector$/i), 'Telecom');
    expect(screen.getByText(/Matching Companies \(1 of 14\)/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/Name this screen/i), 'Telecom Leaders');
    await user.click(screen.getByRole('button', { name: /Save Filter/i }));

    await user.click(screen.getByRole('button', { name: /Reset Criteria/i }));
    expect(screen.getByText(/Matching Companies \(14 of 14\)/i)).toBeInTheDocument();

    // Unmount & remount to confirm saved screen persists in localStorage
    unmount();
    render(
      <AppProvider>
        <ScreenerPage />
      </AppProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Telecom Leaders' }));
    expect(screen.getByText(/Matching Companies \(1 of 14\)/i)).toBeInTheDocument();
    expect(screen.getByText('BHARTIARTL')).toBeInTheDocument();
  });
});
