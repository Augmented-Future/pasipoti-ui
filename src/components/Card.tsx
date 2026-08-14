import React from 'react';

type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  hoverable?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const baseClasses = 'bg-surface-raised border border-stroke rounded-lg shadow-card';

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const hoverableClasses = 'transition-shadow duration-[150ms] hover:shadow-raised hover:border-stroke-brand cursor-pointer';

export const Card: React.FC<CardProps> = ({ padding = 'md', hoverable = false, className = '', children, ...props }) => {
  const classes = [baseClasses, paddingClasses[padding], hoverable ? hoverableClasses : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

Card.displayName = 'Card';
