import React from 'react';

interface DemoBadgeProps {
  label?: string;
  className?: string;
}

export const DemoBadge: React.FC<DemoBadgeProps> = ({
  label = 'DEMO DATA',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] ${className}`}
      title="Illustrative sample market figures for educational use only — not live exchange data"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-teal)]" />
      {label}
    </span>
  );
};
