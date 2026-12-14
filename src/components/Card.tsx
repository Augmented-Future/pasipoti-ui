import React from 'react';
import { focusRing } from './focusRing';
import { transitionAll } from './motion';

type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  /** Lifts and outlines on hover. With `onClick` the card also becomes a keyboard button. */
  hoverable?: boolean;
  /** Visible selected state: navy border and an inset marker, not colour alone. */
  selected?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const baseClasses = 'bg-surface-raised border border-stroke rounded-lg shadow-card min-w-0 break-words';

/* Padding steps down on phones so content gets the width. */
const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-5 sm:p-8',
};

const hoverableClasses = `${transitionAll} hover:shadow-raised hover:border-stroke-brand cursor-pointer active:translate-y-px`;
const selectedClasses = 'border-stroke-brand shadow-[inset_3px_0_0_0_var(--color-stroke-brand)]';

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  hoverable = false,
  selected = false,
  className = '',
  children,
  onClick,
  onKeyDown,
  ...props
}) => {
  const interactive = hoverable && !!onClick;
  const classes = [
    baseClasses,
    paddingClasses[padding],
    hoverable ? hoverableClasses : '',
    interactive ? focusRing : '',
    selected ? selectedClasses : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (interactive && !e.defaultPrevented && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick?.(e as unknown as React.MouseEvent<HTMLDivElement>);
    }
  };

  return (
    <div
      className={classes}
      onClick={onClick}
      onKeyDown={interactive ? handleKey : onKeyDown}
      {...(interactive ? { role: 'button', tabIndex: 0 } : {})}
      aria-pressed={interactive && selected ? true : undefined}
      {...props}
    >
      {children}
    </div>
  );
};

Card.displayName = 'Card';
