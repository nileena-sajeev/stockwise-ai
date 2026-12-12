import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../context/AppContext';
import { PaperTradingPage } from '../pages/PaperTradingPage';
import { formatDateTimeIN } from '../utils/formatters';

function TradingHarness() {
  const { portfolio, executePaperTrade } = useApp();
  return (
    <div>
      <button onClick={() => executePaperTrade('NOPE', 'BUY', 1)}>Buy Invalid</button>
      <button onClick={() => executePaperTrade('RELIANCE', 'BUY', 0)}>Buy Zero</button>
      <div data-testid="cash">{portfolio.cashBalance}</div>
      <div data-testid="realized">{portfolio.realizedPnl ?? 0}</div>
      <div data-testid="avg-reliance">{portfolio.holdings.RELIANCE?.avgPrice ?? 'none'}</div>
    </div>
  );
}

describe('Paper Trading Business Logic & UI', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('buys a stock, deducts virtual cash, creates holding, and records dated transaction history', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <PaperTradingPage />
      </AppProvider>
    );

    // Default stock is RELIANCE (₹1,294.50) and qty is 5 -> order total ₹6,472.50
    await user.click(screen.getByRole('button', { name: /Review Simulated BUY Order/i }));
    await user.click(screen.getByRole('button', { name: /Confirm BUY/i }));

    expect(screen.getByText(/Bought 5 RELIANCE shares/i)).toBeInTheDocument();
    expect(screen.getByText('₹93,527.50')).toBeInTheDocument();
    expect(screen.getByText(/Virtual Holdings \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated Transaction History \(1\)/i)).toBeInTheDocument();

    // Complete date and time formatted (contains year 4 digits and am/pm or time)
    const historyHeading = screen.getByText(/Simulated Transaction History \(1\)/i);
    const historySection = historyHeading.closest('section')!;
    const rows = within(historySection).getAllByRole('row');
    expect(rows.length).toBe(2); // header + 1 transaction
    expect(rows[1].textContent).toMatch(/\d{2}\s\w{3}\s\d{4}/);
  });

  it('prevents buying when virtual cash is insufficient', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <PaperTradingPage />
      </AppProvider>
    );

    const qtyInput = screen.getByRole('spinbutton');
    await user.clear(qtyInput);
    await user.type(qtyInput, '100'); // 100 * 1294.50 = ₹1,29,450 > ₹1,00,000

    await user.click(screen.getByRole('button', { name: /Review Simulated BUY Order/i }));
    await user.click(screen.getByRole('button', { name: /Confirm BUY/i }));

    expect(screen.getByText(/Insufficient virtual cash/i)).toBeInTheDocument();
    expect(screen.getAllByText('₹1,00,000.00').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Virtual Holdings \(0\)/i)).toBeInTheDocument();
  });

  it('prevents selling more shares than owned', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'stockwise_paper_portfolio_v1',
      JSON.stringify({
        cashBalance: 97411,
        realizedPnl: 0,
        holdings: {
          RELIANCE: { symbol: 'RELIANCE', quantity: 2, avgPrice: 1294.5 },
        },
        transactions: [],
      })
    );

    render(
      <AppProvider>
        <PaperTradingPage />
      </AppProvider>
    );

    await user.click(screen.getByRole('button', { name: /SELL \(Simulate\)/i }));
    const qtyInput = screen.getByRole('spinbutton');
    await user.clear(qtyInput);
    await user.type(qtyInput, '5');

    await user.click(screen.getByRole('button', { name: /Review Simulated SELL Order/i }));
    await user.click(screen.getByRole('button', { name: /Confirm SELL/i }));

    expect(screen.getByText(/Insufficient demo shares\. You hold 2 RELIANCE\./i)).toBeInTheDocument();
    expect(screen.getByText(/Virtual Holdings \(1\)/i)).toBeInTheDocument();
  });

  it('computes weighted average purchase price accurately on additional BUYs and preserves it on partial SELL', async () => {
    const user = userEvent.setup();
    // Seed 2 shares of RELIANCE at avgPrice ₹1,000.00
    localStorage.setItem(
      'stockwise_paper_portfolio_v1',
      JSON.stringify({
        cashBalance: 98000,
        realizedPnl: 0,
        holdings: {
          RELIANCE: { symbol: 'RELIANCE', quantity: 2, avgPrice: 1000 },
        },
        transactions: [],
      })
    );

    render(
      <AppProvider>
        <PaperTradingPage />
        <TradingHarness />
      </AppProvider>
    );

    // Buy 2 more shares at ₹1,294.50 -> weighted avg = (2*1000 + 2*1294.50) / 4 = 1147.25
    const qtyInput = screen.getByRole('spinbutton');
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /Review Simulated BUY Order/i }));
    await user.click(screen.getByRole('button', { name: /Confirm BUY/i }));

    expect(screen.getByTestId('avg-reliance').textContent).toBe('1147.25');

    // Partial sell of 1 share keeps weighted avg at 1147.25
    await user.click(screen.getByRole('button', { name: /SELL \(Simulate\)/i }));
    await user.clear(qtyInput);
    await user.type(qtyInput, '1');
    await user.click(screen.getByRole('button', { name: /Review Simulated SELL Order/i }));
    await user.click(screen.getByRole('button', { name: /Confirm SELL/i }));

    expect(screen.getByTestId('avg-reliance').textContent).toBe('1147.25');
  });

  it('tracks realized P&L separately from unrealized P&L on SELL transactions and totals portfolio valuation', async () => {
    const user = userEvent.setup();
    // Seed 3 RELIANCE @ ₹1,000 and 2 TCS @ ₹4,000 (TCS demo price is ₹4,186.20)
    localStorage.setItem(
      'stockwise_paper_portfolio_v1',
      JSON.stringify({
        cashBalance: 89000,
        realizedPnl: 0,
        holdings: {
          RELIANCE: { symbol: 'RELIANCE', quantity: 3, avgPrice: 1000 },
          TCS: { symbol: 'TCS', quantity: 2, avgPrice: 4000 },
        },
        transactions: [],
      })
    );

    render(
      <AppProvider>
        <PaperTradingPage />
        <TradingHarness />
      </AppProvider>
    );

    // Sell 2 RELIANCE at ₹1,294.50 -> Realized P&L = (1294.50 - 1000) * 2 = +₹589.00
    // Remaining open holdings: 1 RELIANCE (unrealized +294.50) + 2 TCS (unrealized +372.40) = +₹666.90
    // Cash = 89000 + 2589 = 91589; Holdings = 1294.50 + 8372.40 = 9666.90; Total = 101255.90
    await user.click(screen.getByRole('button', { name: /SELL \(Simulate\)/i }));
    const qtyInput = screen.getByRole('spinbutton');
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /Review Simulated SELL Order/i }));
    await user.click(screen.getByRole('button', { name: /Confirm SELL/i }));

    expect(screen.getByTestId('realized').textContent).toBe('589');
    expect(screen.getByText('+₹589.00', { selector: 'div' })).toBeInTheDocument();
    expect(screen.getByText('+₹666.90')).toBeInTheDocument();
    expect(screen.getByText('₹1,01,255.90')).toBeInTheDocument();
  });

  it('handles missing or invalid stock symbols gracefully without crashing', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'stockwise_paper_portfolio_v1',
      JSON.stringify({
        cashBalance: 90000,
        holdings: {
          FAKECORP: { symbol: 'FAKECORP', quantity: 4, avgPrice: 500 },
        },
        transactions: [
          {
            id: 'tx-legacy',
            symbol: 'FAKECORP',
            name: 'Fake Corp',
            side: 'BUY',
            quantity: 4,
            price: 500,
            total: 2000,
            timestamp: '10:15 am',
          },
        ],
      })
    );

    render(
      <AppProvider>
        <PaperTradingPage />
        <TradingHarness />
      </AppProvider>
    );

    expect(screen.getAllByText('FAKECORP').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Unavailable in demo feed/i)).toBeInTheDocument();
    // Legacy timestamp renders without "Invalid Date"
    expect(screen.getByText('10:15 am')).toBeInTheDocument();

    // Invalid symbol / zero quantity calls do not mutate cash
    await user.click(screen.getByRole('button', { name: 'Buy Invalid' }));
    await user.click(screen.getByRole('button', { name: 'Buy Zero' }));
    expect(screen.getByTestId('cash').textContent).toBe('90000');
  });

  it('formats ISO timestamps with full date & time while preserving legacy time strings', () => {
    const formattedIso = formatDateTimeIN('2026-12-09T05:15:00.000Z');
    expect(formattedIso).toMatch(/2026/);
    expect(formattedIso).toMatch(/Dec/);
    expect(formatDateTimeIN('09:42 pm')).toBe('09:42 pm');
  });
});
