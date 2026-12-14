import * as React from 'react';
import { createPortal } from 'react-dom';
import { enter } from './motion';

export type PopoverPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export type PopoverPadding = 'none' | 'sm' | 'md';

const paddingClasses: Record<PopoverPadding, string> = { none: 'p-0', sm: 'p-2', md: 'p-4' };

const cssSize = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);

export interface PopoverProps {
  open: boolean;
  onClose: () => void;
  /** The element the popover is anchored to (the trigger). Give this or `anchorPoint`. */
  anchorRef?: React.RefObject<HTMLElement | null>;
  /** Anchor to a screen coordinate instead (viewport pixels), e.g. a click on a calendar event. */
  anchorPoint?: { x: number; y: number } | null;
  children: React.ReactNode;
  placement?: PopoverPlacement;
  /** Accessible name for the popover panel. */
  'aria-label'?: string;
  className?: string;
  /** Inner padding of the panel: `md` (16px, default), `sm` (8px), `none` (the content brings its own, e.g. a list or calendar). */
  padding?: PopoverPadding;
  /** Fixed width (number = px, or any CSS length). By default the panel is as wide as its content. */
  width?: number | string;
  /** Upper limit for the width. Default 32rem; always clamped to the screen so a 360px phone never overflows. */
  maxWidth?: number | string;
  /** Move focus into the panel when it opens (default true). Turn off for hover-style previews that must not steal focus. */
  autoFocus?: boolean;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const MARGIN = 8;

export const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(
  ({ open, onClose, anchorRef, anchorPoint, children, placement = 'bottom-start', className = '', padding = 'md', width, maxWidth, autoFocus = true, ...rest }, ref) => {
    const panelRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => panelRef.current as HTMLDivElement);
    const [pos, setPos] = React.useState<React.CSSProperties>({ position: 'fixed', top: 0, left: 0, visibility: 'hidden' });
    const closeRef = React.useRef(onClose);
    closeRef.current = onClose;
    const px = anchorPoint?.x;
    const py = anchorPoint?.y;

    const reposition = React.useCallback(() => {
      const box = anchorRef?.current
        ? anchorRef.current.getBoundingClientRect()
        : px !== undefined && py !== undefined
          ? { left: px, right: px, top: py, bottom: py }
          : null;
      if (!box) return;
      const size = panelRef.current?.getBoundingClientRect();
      const w = size?.width ?? 0;
      const h = size?.height ?? 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const [v, hz] = placement.split('-') as ['top' | 'bottom', 'start' | 'end'];
      // Flip to the side with room, then clamp so the panel never leaves the screen (360px phones).
      let side = v;
      if (v === 'bottom' && box.bottom + 8 + h > vh - MARGIN && box.top - 8 - h >= MARGIN) side = 'top';
      else if (v === 'top' && box.top - 8 - h < MARGIN && box.bottom + 8 + h <= vh - MARGIN) side = 'bottom';
      const top = side === 'bottom' ? box.bottom + 8 : box.top - 8 - h;
      let left = hz === 'start' ? box.left : box.right - w;
      left = Math.max(MARGIN, Math.min(left, vw - w - MARGIN));
      setPos({ position: 'fixed', left, top: Math.max(MARGIN, Math.min(top, vh - h - MARGIN)) });
    }, [anchorRef, placement, px, py]);

    React.useLayoutEffect(() => {
      if (!open) return;
      reposition();
      window.addEventListener('resize', reposition);
      window.addEventListener('scroll', reposition, true);
      return () => {
        window.removeEventListener('resize', reposition);
        window.removeEventListener('scroll', reposition, true);
      };
    }, [open, reposition]);

    React.useEffect(() => {
      if (!open) return;
      const a = enter(panelRef.current, 'pop');
      return () => a?.cancel();
    }, [open]);

    React.useEffect(() => {
      if (!open) return;
      const returnTo = anchorRef?.current ?? (document.activeElement as HTMLElement | null);
      const panel = panelRef.current;
      if (autoFocus) (panel?.querySelector<HTMLElement>(FOCUSABLE) ?? panel)?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          closeRef.current();
        }
      };
      const onDown = (e: MouseEvent) => {
        const t = e.target as Node;
        if (panelRef.current?.contains(t) || anchorRef?.current?.contains(t)) return;
        closeRef.current();
      };
      document.addEventListener('keydown', onKey);
      document.addEventListener('mousedown', onDown);
      return () => {
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('mousedown', onDown);
        // Only give focus back when the popover took it (or the person moved it inside).
        const hadFocus = autoFocus || !!panel?.contains(document.activeElement);
        if (hadFocus && returnTo && document.contains(returnTo)) returnTo.focus();
      };
    }, [open, anchorRef, autoFocus]);

    if (!open || typeof document === 'undefined') return null;
    return createPortal(
      <div
        ref={panelRef}
        role="dialog"
        tabIndex={-1}
        aria-label={rest['aria-label']}
        style={{
          ...pos,
          ...(width !== undefined ? { width: cssSize(width) } : {}),
          ...(maxWidth !== undefined ? { maxWidth: `min(${cssSize(maxWidth)}, calc(100vw - 1rem))` } : {}),
        }}
        className={`z-toast w-max min-w-48 max-w-[min(32rem,calc(100vw-1rem))] break-words rounded-lg border border-stroke bg-surface-overlay ${paddingClasses[padding]} text-sm text-fg shadow-overlay focus:outline-none ${className}`}
      >
        {children}
      </div>,
      document.body,
    );
  },
);
Popover.displayName = 'PasipotiPopover';
