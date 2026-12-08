import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-lg transition-all"
        >
          {toast.variant === 'success' && (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--positive)] mt-0.5" />
          )}
          {toast.variant === 'info' && (
            <Info className="h-5 w-5 shrink-0 text-[var(--brand-blue)] mt-0.5" />
          )}
          {toast.variant === 'error' && (
            <AlertCircle className="h-5 w-5 shrink-0 text-[var(--negative)] mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--text-primary)]">{toast.title}</p>
            {toast.description && (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{toast.description}</p>
            )}
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
