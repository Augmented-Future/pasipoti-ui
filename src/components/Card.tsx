import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg';
}

const PADDING: Record<string, string> = { sm: 'p-4', md: 'p-6', lg: 'p-8' };

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ padding = 'md', className = '', children, ...props }, ref) => (
    <div
      ref={ref}
      className={`bg-surface-raised border border-stroke rounded-lg shadow-card ${PADDING[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
);
Card.displayName = 'PasipotiCard';
