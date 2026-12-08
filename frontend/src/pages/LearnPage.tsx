import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACADEMY_CHAPTERS } from '../data/academyData';
import { InteractiveDiagram } from '../components/academy/InteractiveDiagrams';
import { Chapter, LearningLevel } from '../types';

const LEVELS: LearningLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const LearnPage: React.FC = () => {
  const {
    selectedChapterId,
    setSelectedChapterId,
    completedChapters,
    quizScores,
    streakDays,
    currentLearningLevel,
    badges,
    completeChapter,
  } = useApp();

  const [levelFilter, setLevelFilter] = useState<'All' | LearningLevel>('All');

  const activeChapter = useMemo(
    () => ACADEMY_CHAPTERS.find((c) => c.id === selectedChapterId) ?? null,
    [selectedChapterId]
  );

  const progressPct = Math.round((completedChapters.length / ACADEMY_CHAPTERS.length) * 100);

  if (activeChapter) {
    return (
      <ChapterReader
        chapter={activeChapter}
        onBackToCatalog={() => setSelectedChapterId(null)}
        onSelectChapter={(id) => setSelectedChapterId(id)}
        completedChapters={completedChapters}
        quizScores={quizScores}
        onComplete={(score) => completeChapter(activeChapter.id, score)}
      />
    );
  }

  const visibleLevels = levelFilter === 'All' ? LEVELS : [levelFilter];

  return (
    <div className="space-y-6">
      {/* Academy Header */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand-teal)]">
              <BookOpen className="h-3.5 w-3.5" /> Interactive Stock Market Academy
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Build Lasting Market Conviction, Step by Step
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5">
              15 structured chapters across Beginner, Intermediate, and Advanced paths — complete
              with interactive financial sandboxes, Indian market examples, and instant quizzes.
            </p>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] min-w-[140px]">
              <div className="text-[11px] text-[var(--text-muted)]">Overall Progress</div>
              <div className="text-xl font-bold tabular-nums mt-0.5">
                {completedChapters.length}/{ACADEMY_CHAPTERS.length}{' '}
                <span className="text-xs font-semibold text-[var(--brand-teal)]">({progressPct}%)</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)] mt-2 overflow-hidden">
                <div
                  className="h-full bg-[var(--brand-teal)] rounded-full transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div className="text-[11px] text-[var(--text-muted)]">Learning Streak</div>
              <div className="text-xl font-bold tabular-nums mt-0.5 flex items-center gap-1.5">
                <Flame className="h-5 w-5 text-amber-500" /> {streakDays} Days
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                Level: <strong>{currentLearningLevel}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Badges Row */}
        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">Badges:</span>
            {badges.map((b) => (
              <span
                key={b.id}
                title={b.description}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${
                  b.earned
                    ? 'border-[var(--brand-teal)]/40 bg-[var(--brand-teal)]/10 text-[var(--text-primary)] font-semibold'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] opacity-60'
                }`}
              >
                <Award className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                {b.label}
              </span>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
            {(['All', ...LEVELS] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  levelFilter === lvl
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-blue)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum Paths */}
      <div className="space-y-8">
        {visibleLevels.map((lvl) => {
          const chapters = ACADEMY_CHAPTERS.filter((c) => c.level === lvl);
          const doneInLevel = chapters.filter((c) => completedChapters.includes(c.id)).length;
          return (
            <section key={lvl} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">{lvl} Path</h2>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] tabular-nums">
                    {doneInLevel}/{chapters.length} completed
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {chapters.map((ch) => {
                  const done = completedChapters.includes(ch.id);
                  const score = quizScores[ch.id];
                  return (
                    <button
                      key={ch.id}
                      onClick={() => setSelectedChapterId(ch.id)}
                      className={`text-left rounded-xl border bg-[var(--bg-surface)] p-5 transition-all hover:border-[var(--brand-blue)] flex flex-col justify-between ${
                        done ? 'border-[var(--brand-teal)]/45' : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="text-xs font-bold text-[var(--brand-blue)]">
                            Chapter {ch.number}
                          </span>
                          <div className="flex items-center gap-2">
                            {ch.interactiveWidget !== 'none' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#2457D6]/10 text-[var(--brand-blue)]">
                                <Sparkles className="h-3 w-3" /> Interactive
                              </span>
                            )}
                            {done && (
                              <CheckCircle2 className="h-4 w-4 text-[var(--brand-teal)]" />
                            )}
                          </div>
                        </div>

                        <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                          {ch.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                          {ch.summary}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {ch.readingMinutes} min read
                        </span>
                        <span className="font-semibold text-[var(--brand-blue)]">
                          {typeof score === 'number'
                            ? `Quiz: ${score}%`
                            : done
                            ? 'Completed'
                            : 'Start Lesson →'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

interface ChapterReaderProps {
  chapter: Chapter;
  onBackToCatalog: () => void;
  onSelectChapter: (id: string) => void;
  completedChapters: string[];
  quizScores: Record<string, number>;
  onComplete: (scorePct?: number) => void;
}

const ChapterReader: React.FC<ChapterReaderProps> = ({
  chapter,
  onBackToCatalog,
  onSelectChapter,
  completedChapters,
  quizScores,
  onComplete,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter.id]);

  const idx = ACADEMY_CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prevChapter = idx > 0 ? ACADEMY_CHAPTERS[idx - 1] : null;
  const nextChapter = idx < ACADEMY_CHAPTERS.length - 1 ? ACADEMY_CHAPTERS[idx + 1] : null;

  const isCompleted = completedChapters.includes(chapter.id);

  const handleSubmitQuiz = () => {
    const total = chapter.quiz.length;
    const correct = chapter.quiz.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex
    ).length;
    const pct = Math.round((correct / total) * 100);
    setSubmitted(true);
    onComplete(pct);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Navigation Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:sticky lg:top-22">
        <button
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-blue)] hover:underline mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Academy Overview
        </button>

        <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
          All 15 Chapters ({completedChapters.length}/15)
        </div>

        <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
          {ACADEMY_CHAPTERS.map((ch) => {
            const active = ch.id === chapter.id;
            const done = completedChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                onClick={() => onSelectChapter(ch.id)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                  active
                    ? 'bg-[#2457D6]/10 text-[var(--brand-blue)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <span className="truncate">
                  {ch.number}. {ch.title}
                </span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand-teal)]" />}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Focused Lesson Area */}
      <article className="lg:col-span-8 xl:col-span-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
        <header className="border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2457D6]/10 text-[var(--brand-blue)]">
              {chapter.level}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              Chapter {chapter.number} of 15 • {chapter.readingMinutes} min read
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-teal)]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                {typeof quizScores[chapter.id] === 'number' ? ` (${quizScores[chapter.id]}%)` : ''}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{chapter.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
            {chapter.summary}
          </p>
        </header>

        {/* Lesson Sections */}
        <div className="space-y-6">
          {chapter.sections.map((sec, idx) => (
            <section key={idx} className="space-y-2.5">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{sec.heading}</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{sec.body}</p>
              {sec.bullets && (
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5 pt-1">
                  {sec.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {sec.callout && (
                <div className="mt-3 p-4 rounded-xl border-l-4 border-[var(--brand-teal)] bg-[var(--bg-canvas)]">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-teal)]">
                    {sec.callout.title}
                  </div>
                  <p className="text-sm text-[var(--text-primary)] mt-1">{sec.callout.text}</p>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Interactive Diagram */}
        <InteractiveDiagram type={chapter.interactiveWidget} />

        {/* Real / Fictional Example */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-blue)] mb-1">
            Illustrative Example
          </div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">{chapter.exampleTitle}</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
            {chapter.exampleBody}
          </p>
        </section>

        {/* Key Takeaways */}
        <section className="rounded-xl border border-[var(--border-subtle)] p-5 space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Key Takeaways
          </h3>
          <ul className="space-y-2">
            {chapter.keyTakeaways.map((tk, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                <CheckCircle2 className="h-4 w-4 text-[var(--brand-teal)] shrink-0 mt-0.5" />
                <span>{tk}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Knowledge Check Quiz */}
        <section className="rounded-xl border border-[var(--brand-blue)]/30 bg-[var(--bg-canvas)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[var(--brand-blue)]" /> Knowledge Check
            </h3>
            {submitted && (
              <span className="text-xs font-bold text-[var(--brand-teal)]">
                Score:{' '}
                {Math.round(
                  (chapter.quiz.filter((q) => selectedAnswers[q.id] === q.correctIndex).length /
                    chapter.quiz.length) *
                    100
                )}
                %
              </span>
            )}
          </div>

          <div className="space-y-5">
            {chapter.quiz.map((q, qIndex) => {
              const chosen = selectedAnswers[q.id];
              return (
                <div key={q.id} className="space-y-2">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {qIndex + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = chosen === optIdx;
                      const isCorrect = optIdx === q.correctIndex;
                      let stateClass =
                        'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-blue)]';
                      if (submitted) {
                        if (isCorrect) {
                          stateClass =
                            'border-[var(--positive)] bg-[var(--positive-bg)] text-[var(--text-primary)] font-medium';
                        } else if (isChosen && !isCorrect) {
                          stateClass =
                            'border-[var(--negative)] bg-[var(--negative-bg)] text-[var(--text-primary)]';
                        }
                      } else if (isChosen) {
                        stateClass =
                          'border-[var(--brand-blue)] bg-[#2457D6]/10 font-medium text-[var(--brand-blue)]';
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={submitted}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${stateClass}`}
                        >
                          <span>{opt}</span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-[var(--positive)] shrink-0" />
                          )}
                          {submitted && isChosen && !isCorrect && (
                            <XCircle className="h-4 w-4 text-[var(--negative)] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] px-3 py-2 rounded-lg border border-[var(--border-subtle)]">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 pt-2 flex-wrap">
            {!submitted ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(selectedAnswers).length < chapter.quiz.length}
                className="px-4 py-2 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
              >
                Check Answers &amp; Complete Chapter
              </button>
            ) : (
              <button
                onClick={() => {
                  setSelectedAnswers({});
                  setSubmitted(false);
                }}
                className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
              >
                Retake Quiz
              </button>
            )}

            {!isCompleted && !submitted && (
              <button
                onClick={() => onComplete()}
                className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Mark Chapter Read
              </button>
            )}
          </div>
        </section>

        {/* Previous / Next Navigation */}
        <footer className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
          {prevChapter ? (
            <button
              onClick={() => onSelectChapter(prevChapter.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ch. {prevChapter.number}: {prevChapter.title}</span>
              <span className="sm:hidden">Previous</span>
            </button>
          ) : (
            <div />
          )}

          {nextChapter && (
            <button
              onClick={() => onSelectChapter(nextChapter.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] text-white text-xs font-semibold"
            >
              <span className="hidden sm:inline">Next: Ch. {nextChapter.number}: {nextChapter.title}</span>
              <span className="sm:hidden">Next Chapter</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </footer>
      </article>
    </div>
  );
};
