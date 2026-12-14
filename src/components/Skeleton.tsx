import React from 'react';
import { Spinner } from './Spinner';

type SkeletonRounded = 'sm' | 'md' | 'lg' | 'pill';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: SkeletonRounded;
  className?: string;
}

/* Visible on white AND on tinted surfaces: slate-600 at 20% (about slate-300), pulsing. Quiet skeletons are invisible skeletons. */
const baseClasses = 'animate-pulse motion-reduce:animate-none bg-fg-subtle/25';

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
          <Skeleton key={i} className="mt-2 h-2.5 w-1/2" />
        ))}
      </div>
    </div>
  );
};

SkeletonRow.displayName = 'SkeletonRow';

export interface SkeletonListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visible words saying WHAT is loading, e.g. "Loading your courses". Shown with a spinner above the rows. */
  label?: string;
  count?: number;
  avatar?: boolean;
  lines?: number;
  className?: string;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  label,
  count = 5,
  avatar = false,
  lines = 2,
  className = '',
  ...props
}) => {
  const classes = ['divide-y divide-stroke', className].filter(Boolean).join(' ');

  return (
    <div className={classes} role={label ? undefined : 'status'} aria-busy="true" aria-label={label ? undefined : 'Loading'} {...props}>
      {label && (
        <div className="px-4 py-3">
          <Spinner size="sm" label={label} />
        </div>
      )}
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} avatar={avatar} lines={lines} />
      ))}
    </div>
  );
};

SkeletonList.displayName = 'SkeletonList';
