import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../context/AppContext';
import { LearnPage } from '../pages/LearnPage';

function AcademyProbe() {
  const {
    completedChapters,
    quizScores,
    streakDays,
    currentLearningLevel,
    badges,
    completeChapter,
  } = useApp();
  return (
    <div>
      <div data-testid="completed">{completedChapters.join(',')}</div>
      <div data-testid="level">{currentLearningLevel}</div>
      <div data-testid="streak">{streakDays}</div>
      <div data-testid="ch2-score">{quizScores['ch-2'] ?? 'none'}</div>
      <div data-testid="earned-badges">
        {badges
          .filter((b) => b.earned)
          .map((b) => b.label)
          .join(',')}
      </div>
      <button onClick={() => completeChapter('ch-2', 50)}>Complete Ch2 50%</button>
      <button onClick={() => completeChapter('ch-2', 100)}>Complete Ch2 100%</button>
      <button onClick={() => completeChapter('ch-3', 100)}>Complete Ch3</button>
      <button
        onClick={() => {
          completeChapter('ch-2', 100);
          completeChapter('ch-3', 100);
          completeChapter('ch-4', 100);
          completeChapter('ch-5', 100);
        }}
      >
        Complete Beginner
      </button>
      <button
        onClick={() => {
          completeChapter('ch-6', 100);
          completeChapter('ch-7', 100);
          completeChapter('ch-8', 100);
          completeChapter('ch-9', 100);
          completeChapter('ch-10', 100);
        }}
      >
        Complete Intermediate
      </button>
    </div>
  );
}

describe('Learning Academy Progress, Quizzes & Calendar-Day Streaks', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('completes a chapter via interactive quiz, scores answers, and updates progress percentage', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <LearnPage />
      </AppProvider>
    );

    // Initially 1/15 (7%)
    expect(screen.getByText(/1\/15/i)).toBeInTheDocument();
    expect(screen.getByText(/\(7%\)/)).toBeInTheDocument();

    // Open Chapter 8 ("P/E Ratio, EPS and Market Capitalization")
    await user.click(screen.getByText(/P\/E Ratio, EPS and Market Capitalization/i));
    await user.click(screen.getByRole('button', { name: /Company A \(P\/E = 20\)/i }));
    await user.click(screen.getByRole('button', { name: /Check Answers & Complete Chapter/i }));

    expect(screen.getByText(/Score: 100%/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Academy Overview/i }));

    // Progress updated to 2/15 (13%) and Quiz: 100% badge shown (Ch.1 + Ch.8)
    expect(screen.getByText(/2\/15/i)).toBeInTheDocument();
    expect(screen.getByText(/\(13%\)/)).toBeInTheDocument();
    expect(screen.getAllByText('Quiz: 100%').length).toBeGreaterThanOrEqual(2);
  });

  it('keeps the highest quiz score on retake and advances learning levels & badges', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <AcademyProbe />
      </AppProvider>
    );

    expect(screen.getByTestId('level').textContent).toBe('Beginner');

    await user.click(screen.getByRole('button', { name: 'Complete Ch2 100%' }));
    expect(screen.getByTestId('ch2-score').textContent).toBe('100');

    // Lower retake score does not overwrite 100%
    await user.click(screen.getByRole('button', { name: 'Complete Ch2 50%' }));
    expect(screen.getByTestId('ch2-score').textContent).toBe('100');

    await user.click(screen.getByRole('button', { name: 'Complete Beginner' }));
    expect(screen.getByTestId('level').textContent).toBe('Intermediate');
    expect(screen.getByTestId('earned-badges').textContent).toContain('Market Foundations');

    await user.click(screen.getByRole('button', { name: 'Complete Intermediate' }));
    expect(screen.getByTestId('level').textContent).toBe('Advanced');
  });

  it('tracks calendar-day learning activity without inflating streak on same-day completions', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0, 0));

    const { unmount } = render(
      <AppProvider>
        <AcademyProbe />
      </AppProvider>
    );

    expect(screen.getByTestId('streak').textContent).toBe('1');

    // Completing Ch2 and Ch3 on the SAME calendar day keeps streak at 1
    fireEvent.click(screen.getByRole('button', { name: 'Complete Ch2 100%' }));
    fireEvent.click(screen.getByRole('button', { name: 'Complete Ch3' }));
    expect(screen.getByTestId('streak').textContent).toBe('1');
    unmount();

    // Advance to the NEXT calendar day (Dec 10) -> completing a chapter increments streak to 2
    vi.setSystemTime(new Date(2026, 11, 10, 11, 0, 0));
    const day2 = render(
      <AppProvider>
        <AcademyProbe />
      </AppProvider>
    );
    expect(day2.getByTestId('streak').textContent).toBe('1');
    fireEvent.click(day2.getByRole('button', { name: 'Complete Ch2 100%' }));
    expect(day2.getByTestId('streak').textContent).toBe('2');
    day2.unmount();

    // Skip Dec 11 and open on Dec 12 -> streak resets to 0 on load, then becomes 1 on activity
    vi.setSystemTime(new Date(2026, 11, 12, 9, 30, 0));
    const day4 = render(
      <AppProvider>
        <AcademyProbe />
      </AppProvider>
    );
    expect(day4.getByTestId('streak').textContent).toBe('0');
    fireEvent.click(day4.getByRole('button', { name: 'Complete Ch2 100%' }));
    expect(day4.getByTestId('streak').textContent).toBe('1');
  });
});
