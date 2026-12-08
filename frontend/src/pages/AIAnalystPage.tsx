import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Database,
  Lightbulb,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChatMessage } from '../types';
import {
  generateMockAIResponse,
  SUGGESTED_ANALYST_PROMPTS,
} from '../data/aiAnalystEngine';
import { DemoBadge } from '../components/common/DemoBadge';

export const AIAnalystPage: React.FC = () => {
  const { pendingAIQuery, clearPendingAIQuery } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const submitQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      const structured = generateMockAIResponse(trimmed);
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        structured,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);
    }, 520);
  };

  useEffect(() => {
    if (pendingAIQuery) {
      const q = pendingAIQuery;
      clearPendingAIQuery();
      submitQuery(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAIQuery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Bar when in conversation */}
      {messages.length > 0 && (
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--brand-blue)]" />
            <h1 className="text-base font-bold">AI Market Analyst Workspace</h1>
            <DemoBadge label="Educational Mock AI" />
          </div>
          <button
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> New Research Thread
          </button>
        </div>
      )}

      {/* Empty State: Editorial Research Workspace */}
      {messages.length === 0 ? (
        <section className="py-6 sm:py-10 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--brand-blue)]">
              <Sparkles className="h-3.5 w-3.5" /> StockWise AI Research Assistant • Educational Mode
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Understand what moves the market.
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              Ask about Indian NSE companies, valuation multiples, chart patterns, or market
              mechanics. Every answer separates verified principles, sample data, and assumptions.
            </p>
          </div>

          {/* Large Conversational Search Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(input);
            }}
            className="max-w-3xl mx-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 shadow-sm focus-within:border-[var(--brand-blue)] transition-colors"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submitQuery(input);
                }
              }}
              placeholder="Ask e.g., 'Explain Reliance Industries in simple terms' or 'Why might a stock price fall?'"
              className="w-full resize-none bg-transparent text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none px-2 py-1"
            />
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] mt-2 px-1">
              <span className="text-[11px] text-[var(--text-muted)]">
                Mock educational engine • Never invents live breaking events or investment advice
              </span>
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
              >
                Analyze <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>

          {/* Thoughtful Prompt Cards */}
          <div className="max-w-3xl mx-auto">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Suggested Research Prompts
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SUGGESTED_ANALYST_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => submitQuery(prompt)}
                  className="text-left p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-blue)] hover:bg-[var(--bg-subtle)]/40 transition-all text-sm font-medium text-[var(--text-primary)] flex items-center justify-between gap-2"
                >
                  <span>{prompt}</span>
                  <Send className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        /* Active Conversation Workspace */
        <div className="space-y-6">
          <div className="space-y-5">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-xl rounded-2xl rounded-br-sm bg-[#2457D6] text-white px-4 py-3 text-sm shadow-xs">
                      <p>{msg.text}</p>
                      <div className="text-[10px] opacity-75 text-right mt-1">{msg.timestamp}</div>
                    </div>
                  </div>
                );
              }

              const res = msg.structured!;
              return (
                <div
                  key={msg.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-blue)] mb-1">
                        <Sparkles className="h-3.5 w-3.5" /> StockWise Analyst Brief
                      </div>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">
                        {res.headline}
                      </h2>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                      {msg.timestamp}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {res.summary}
                  </p>

                  {/* Structured Epistemic Sections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--positive)]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified Principles &amp; Facts
                      </div>
                      <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                        {res.observedFacts.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand-blue)]">
                        <Lightbulb className="h-3.5 w-3.5" /> Possible Explanations
                      </div>
                      <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                        {res.possibleExplanations.map((ex, i) => (
                          <li key={i}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {res.sampleDataContext && res.sampleDataContext.length > 0 && (
                    <div className="p-4 rounded-xl bg-[var(--brand-teal)]/8 border border-[var(--brand-teal)]/25 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand-teal)]">
                        <Database className="h-3.5 w-3.5" /> Sample Demo Data Context
                      </div>
                      <ul className="space-y-1 text-xs text-[var(--text-primary)] list-disc pl-4">
                        {res.sampleDataContext.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Highlighted Terms + Assumptions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    {res.keyTerms.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Key Financial Terms
                        </div>
                        <div className="space-y-1.5">
                          {res.keyTerms.map((kt) => (
                            <div
                              key={kt.term}
                              className="text-xs px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                            >
                              <strong className="text-[var(--brand-blue)]">{kt.term}:</strong>{' '}
                              <span className="text-[var(--text-secondary)]">{kt.definition}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="h-3.5 w-3.5" /> Assumptions &amp; Boundaries
                      </div>
                      <ul className="space-y-1 text-xs text-[var(--text-muted)] list-disc pl-4">
                        {res.assumptions.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                      <div className="pt-1 flex items-center gap-1.5 flex-wrap">
                        <BookMarked className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        {res.references.map((ref) => (
                          <span
                            key={ref}
                            className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                          >
                            {ref}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Follow-up Prompts */}
                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <div className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
                      Continue exploring:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {res.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          onClick={() => submitQuery(fq)}
                          className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-blue)] text-xs font-medium text-[var(--text-primary)] transition-colors"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            {isThinking && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                <div className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-[var(--brand-blue)] animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-[var(--brand-blue)] animate-bounce [animation-delay:120ms]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--brand-blue)] animate-bounce [animation-delay:240ms]" />
                </div>
                Structuring facts, sample metrics, and educational context...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Sticky Reply Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(input);
            }}
            className="sticky bottom-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 shadow-lg flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a follow-up question or enter an NSE stock symbol..."
              className="flex-1 bg-transparent px-3 py-1.5 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2457D6] hover:bg-[#1d47b5] disabled:opacity-45 text-white text-xs font-semibold"
            >
              Send <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
