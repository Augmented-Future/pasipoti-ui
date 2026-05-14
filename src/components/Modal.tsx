import * as React from 'react';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: ModalSize;
  footer?: React.ReactNode;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  size = 'md',
  footer,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${SIZE_CLASSES[size]} mx-4 bg-surface-overlay rounded-lg shadow-overlay flex flex-col max-h-[90vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-stroke">
            <h2 className="text-fg text-base font-medium">{title}</h2>
            <button
              onClick={onClose}
              className="text-fg-subtle hover:text-fg transition-colors leading-none text-xl"
              aria-label="Close"
            >
              ×
            </button>
          </div>
        )}
        {!title && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-fg-subtle hover:text-fg transition-colors leading-none text-xl"
            aria-label="Close"
          >
            ×
          </button>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 border-t border-stroke">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

Modal.displayName = 'PasipotiModal';
