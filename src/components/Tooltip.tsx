import * as React from 'react';
import { createPortal } from 'react-dom';
import { enter } from './motion';

export type TooltipSide = 'top' | 'bottom';

export interface TooltipProps {
  /** Plain text only: tooltips never contain interactive content. */
  content: string;
  children: React.ReactElement;
  side?: TooltipSide;
  /** Delay before showing, ms. Default 150. */
  delay?: number;
  className?: string;
}

const MAX_W = 320;
const EDGE = 8;

export const Tooltip: React.FC<TooltipProps> = ({ content, children, side = 'top', delay = 150, className = '' }) => {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [style, setStyle] = React.useState<React.CSSProperties>({});
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const bubbleRef = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();

  const show = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const el = triggerRef.current;
      if (el) {
        const r = el.getBoundingClientRect();
        // Centre on the trigger, but keep the whole bubble on a 360px screen.
        const half = Math.min(MAX_W, window.innerWidth - EDGE * 2) / 2;
        const centre = Math.max(EDGE + half, Math.min(r.left + r.width / 2, window.innerWidth - EDGE - half));
        setStyle({
          position: 'fixed',
          left: centre,
          transform: 'translateX(-50%)',
          width: 'max-content',
          maxWidth: `min(${MAX_W}px, calc(100vw - ${EDGE * 2}px))`,
          ...(side === 'top' ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
        });
      }
      setOpen(true);
    }, delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (!open) return;
    const a = enter(bubbleRef.current, 'pop');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('keydown', onKey);
    return () => { a?.cancel(); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const child = children as React.ReactElement<any> & { ref?: React.Ref<HTMLElement> };
  const p = child.props;
  const trigger = React.cloneElement(child, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
      const r = child.ref;
      if (typeof r === 'function') r(node);
      else if (r) (r as React.MutableRefObject<HTMLElement | null>).current = node;
    },
    'aria-describedby': open ? id : p['aria-describedby'],
    onMouseEnter: (e: React.MouseEvent) => { p.onMouseEnter?.(e); show(); },
    onMouseLeave: (e: React.MouseEvent) => { p.onMouseLeave?.(e); hide(); },
    onFocus: (e: React.FocusEvent) => { p.onFocus?.(e); show(); },
    onBlur: (e: React.FocusEvent) => { p.onBlur?.(e); hide(); },
  } as any);

  // The outer element positions (it uses a transform to centre); the inner one plays the entrance.
  return (
    <>
      {trigger}
      {open && typeof document !== 'undefined' &&
        createPortal(
          <div id={id} role="tooltip" style={style} className="pointer-events-none z-toast">
            <div
              ref={bubbleRef}
              className={`break-words rounded-sm bg-surface-brand px-2.5 py-1.5 text-sm font-medium leading-snug text-fg-inverse shadow-raised ${className}`}
            >
              {content}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
Tooltip.displayName = 'PasipotiTooltip';
