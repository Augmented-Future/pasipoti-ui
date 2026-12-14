import * as React from 'react';
import { createPortal } from 'react-dom';
import { CloseButton, DialogHeader, DIALOG_FOOTER, SCRIM, useDialogBehavior } from './Modal';
import { enter } from './motion';

export type DrawerSide = 'left' | 'right';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  side?: DrawerSide;
  size?: DrawerSize;
  footer?: React.ReactNode;
  closeLabel?: string;
  'aria-label'?: string;
  closeOnBackdrop?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Extra classes for the panel. */
  className?: string;
  /** Stacking level (number or CSS value). Default is the kit's modal layer (z-modal, 400). */
  zIndex?: number | string;
}

const SIZES: Record<DrawerSize, string> = { sm: 'max-w-xs', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-none' };

export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
  ({ open, onClose, title, children, side = 'right', size = 'md', footer, closeLabel = 'Close', closeOnBackdrop = true, initialFocusRef, className = '', zIndex, ...rest }, ref) => {
    const panelRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => panelRef.current as HTMLDivElement);
    const titleId = React.useId();
    useDialogBehavior(open, onClose, panelRef, initialFocusRef);

    React.useEffect(() => {
      if (!open) return;
      const a = enter(panelRef.current, side === 'right' ? 'slide-right' : 'slide-left');
      return () => a?.cancel();
    }, [open, side]);

    if (!open || typeof document === 'undefined') return null;

    return createPortal(
      <div
        className={`fixed inset-0 z-modal ${SCRIM}`}
        style={zIndex !== undefined ? { zIndex } : undefined}
        onMouseDown={(e) => {
          if (closeOnBackdrop && e.target === e.currentTarget) onClose();
        }}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : rest['aria-label']}
          tabIndex={-1}
          data-side={side}
          data-size={size}
          className={`absolute inset-y-0 ${side === 'right' ? 'right-0' : 'left-0'} flex w-full ${SIZES[size]} flex-col bg-surface-overlay shadow-overlay focus:outline-none ${className}`}
        >
          {title ? (
            <DialogHeader id={titleId} title={title} onClose={onClose} closeLabel={closeLabel} />
          ) : (
            <CloseButton onClick={onClose} label={closeLabel} className="absolute right-3 top-3" />
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
          {footer && <div className={DIALOG_FOOTER}>{footer}</div>}
        </div>
      </div>,
      document.body,
    );
  },
);
Drawer.displayName = 'PasipotiDrawer';
