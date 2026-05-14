import * as React from 'react';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: EmptyStateAction;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="py-16 text-center">
    {icon && (
      <span className="material-symbols-outlined text-4xl text-fg-subtlest block mb-4">
        {icon}
      </span>
    )}
    <p className="text-fg text-sm font-medium mb-1">{title}</p>
    {description && (
      <p className="text-fg-subtle text-sm mb-4">{description}</p>
    )}
    {action && (
      <button
        onClick={action.onClick}
        className="inline-flex items-center justify-center h-10 px-4 rounded-md text-sm font-medium bg-action-primary text-action-on-primary hover:bg-action-primary-hover transition-colors"
      >
        {action.label}
      </button>
    )}
  </div>
);

EmptyState.displayName = 'PasipotiEmptyState';
