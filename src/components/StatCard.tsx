import React from 'react';
import { ArrowDown, ArrowUp } from '../icons/icons';
import { Card } from './Card';

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  /** Change since the last period. The arrow and the word direction are both shown, never colour alone. */
  delta?: { value: string; direction?: 'up' | 'down' | 'flat'; srLabel?: string };
  hint?: string;
  className?: string;
}

/** One figure with its label. Amounts and counts use tabular figures so a row of cards lines up. */
export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, delta, hint, className = '' }) => {
  const dir = delta?.direction ?? 'flat';
  // A long amount ("RWF 7,050,000") steps down a size instead of breaking in the middle of the number.
  // Every amount with a currency does, so that "RWF 0" is not larger than "RWF 317,035" next to it.
  const long = typeof value === 'string' && (value.length > 9 || /^-?[A-Z]{3}\s/.test(value));
  const tone = dir === 'up' ? 'text-fg-success' : dir === 'down' ? 'text-fg-danger' : 'text-fg-subtle';
  return (
    <Card padding="md" className={className}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-small font-medium text-fg-subtle">{label}</p>
          <p className={`mt-2 ${long ? 'text-h3' : 'text-h2'} tabular-nums text-fg [overflow-wrap:normal]`}>{value}</p>
        </div>
        {icon && (
          <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-selected-subtle text-fg-brand">
            {icon}
          </div>
        )}
      </div>
      {(delta || hint) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-small">
          {delta ? (
            <span className={`inline-flex items-center gap-1 font-medium tabular-nums ${tone}`}>
              {dir === 'up' && <ArrowUp width={14} height={14} aria-hidden="true" />}
              {dir === 'down' && <ArrowDown width={14} height={14} aria-hidden="true" />}
              <span>{delta.value}</span>
              <span className="sr-only">{delta.srLabel ?? (dir === 'up' ? 'up' : dir === 'down' ? 'down' : 'unchanged')}</span>
            </span>
          ) : (
            <span />
          )}
          {hint && <span className="text-fg-subtle">{hint}</span>}
        </div>
      )}
    </Card>
  );
};
StatCard.displayName = 'PasipotiStatCard';
