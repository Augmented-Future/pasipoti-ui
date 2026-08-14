import React from 'react';

type SkeletonRounded = 'sm' | 'md' | 'lg' | 'pill';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: SkeletonRounded;
  className?: string;
}

const baseClasses = 'animate-pulse bg-surface-neutral';

const roundedClasses: Record<SkeletonRounded, string> = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  pill: 'rounded-pill',
};

export const Skeleton: React.FC<SkeletonProps> = ({ rounded = 'md', className = '', ...props }) => {
  const classes = [baseClasses, roundedClasses[rounded], className].filter(Boolean).join(' ');

  return <div className={classes} {...props} />;
};

Skeleton.displayName = 'Skeleton';

export interface SkeletonRowProps extends React.HTMLAttributes<HTMLDivElement> {
  avatar?: boolean;
  lines?: number;
  className?: string;
}

export const SkeletonRow: React.FC<SkeletonRowProps> = ({ avatar = false, lines = 2, className = '', ...props }) => {
  const classes = ['flex items-center gap-3 px-4 py-4', className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      {avatar && <Skeleton className="h-9 w-9 shrink-0" rounded="md" />}
      <div className="flex-1 min-w-0 flex flex-col">
        <Skeleton className="h-3 w-1/3" />
        {Array.from({ length: Math.max(0, lines - 1) }).map((_, i) => (
          <Skeleton key={i} className="mt-2 h-2.5 w-1/2 opacity-60" />
        ))}
      </div>
    </div>
  );
};

SkeletonRow.displayName = 'SkeletonRow';

export interface SkeletonListProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number;
  avatar?: boolean;
  lines?: number;
  className?: string;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 5,
  avatar = false,
  lines = 2,
  className = '',
  ...props
}) => {
  const classes = ['divide-y divide-stroke', className].filter(Boolean).join(' ');

  return (
    <div className={classes} aria-busy="true" aria-label="Loading" {...props}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} avatar={avatar} lines={lines} />
      ))}
    </div>
  );
};

SkeletonList.displayName = 'SkeletonList';
