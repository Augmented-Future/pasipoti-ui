import * as React from 'react';
import { createPortal } from 'react-dom';
import { focusRing } from './focusRing';
import { enter } from './motion';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: ModalSize;
  footer?: React.ReactNode;
  /** Accessible label for the close button. */
  closeLabel?: string;
  /** Block every way of closing (Escape, backdrop, close button) while something must finish, e.g. saving. */
  closeDisabled?: boolean;
  /** Accessible name when no `title` is given. */
  'aria-label'?: string;
  /** Element to focus on open (defaults to first focusable, else the panel). */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Close when the backdrop is clicked. Default true. */
  closeOnBackdrop?: boolean;
  /** Extra classes for the panel. */
  className?: string;
  /** Stacking level (number or CSS value). Default is the kit's modal layer (z-modal, 400). */
  zIndex?: number | string;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-none sm:h-[calc(100dvh-2rem)] sm:max-w-[calc(100vw-2rem)]',
};

/** True on phones: dialogs become bottom sheets. Read once per open. */
export function isPhoneWidth(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 639px)').matches;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

let scrollLocks = 0;
let prevOverflow = '';

/** Shared by Modal and Drawer: scroll lock, Esc, focus trap, focus restore. */
export function useDialogBehavior(
  open: boolean,
  onClose: () => void,
  panelRef: React.RefObject<HTMLElement | null>,
  initialFocusRef?: React.RefObject<HTMLElement | null>,
) {
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;

  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    if (scrollLocks++ === 0) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    const panel = panelRef.current;
    const target =
      initialFocusRef?.current ??
      (panel?.querySelector<HTMLElement>('[data-autofocus]') ||
        panel?.querySelector<HTMLElement>(FOCUSABLE)) ??
      panel;
    target?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        panelRef.current.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (!panelRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (--scrollLocks === 0) document.body.style.overflow = prevOverflow;
      if (previous && document.contains(previous)) previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

export const CloseButton: React.FC<{ onClick: () => void; label: string; className?: string }> = ({
  onClick,
  label,
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`inline-flex h-10 w-10 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md text-fg-subtle hover:bg-surface-neutral hover:text-fg active:bg-surface-selected-subtle transition-colors duration-150 motion-reduce:transition-none ${focusRing} ${className}`}
  >
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  </button>
);

/** Shared header: the title wraps (Kinyarwanda and French run long) and keeps its full text in a tooltip. */
export const DialogHeader: React.FC<{ id: string; title: string; onClose: () => void; closeLabel: string }> = ({ id, title, onClose, closeLabel }) => (
  <div className="flex items-start justify-between gap-3 border-b border-stroke py-2.5 pl-5 pr-2.5 sm:pl-6">
    <h2 id={id} title={title} className="min-w-0 flex-1 break-words py-2 text-base font-medium leading-snug text-fg">{title}</h2>
    <CloseButton onClick={onClose} label={closeLabel} />
  </div>
);

export const DIALOG_FOOTER =
  'flex flex-col-reverse gap-2 border-t border-stroke px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-6 sm:pb-4 max-sm:[&>*]:w-full';

/** The scrim is navy, not black, so it sits in the palette. */
export const SCRIM = 'bg-surface-brand/50';

/*
 * On phones (<640px) the modal is a bottom sheet: full width, rounded top corners, slides up,
 * thumb-reachable, with a visible handle. On desktop it stays centred and pops in.
 */
export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  size = 'md',
  footer,
  closeLabel = 'Close',
  closeDisabled = false,
  initialFocusRef,
  closeOnBackdrop = true,
  className = '',
  zIndex,
  ...rest
}) => {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const requestClose = closeDisabled ? () => {} : onClose;
  useDialogBehavior(open, requestClose, panelRef, initialFocusRef);

  React.useEffect(() => {
    if (!open) return;
    const a = enter(panelRef.current, isPhoneWidth() ? 'slide-up' : 'pop');
    return () => a?.cancel();
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-modal flex items-end justify-center sm:items-center sm:p-4 ${SCRIM}`}
      style={zIndex !== undefined ? { zIndex } : undefined}
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : rest['aria-label']}
        tabIndex={-1}
        data-size={size}
        className={`relative flex max-h-[92dvh] w-full ${SIZE_CLASSES[size]} flex-col rounded-t-xl bg-surface-overlay shadow-overlay focus:outline-none sm:max-h-[90dvh] sm:rounded-lg ${className}`}
      >
        <span aria-hidden="true" data-sheet-handle="" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-pill bg-stroke-input sm:hidden" />
        {title ? (
          <DialogHeader id={titleId} title={title} onClose={requestClose} closeLabel={closeLabel} />
        ) : (
          <CloseButton onClick={requestClose} label={closeLabel} className="absolute right-3 top-3" />
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
        {footer && <div className={DIALOG_FOOTER}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
};

Modal.displayName = 'PasipotiModal';
