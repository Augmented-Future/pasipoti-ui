import * as React from 'react';
import { createPortal } from 'react-dom';
import { TONE_STYLES, ToneIcon } from './Alert';
import type { AlertVariant } from './Alert';
import { focusRing } from './focusRing';
import { enter, prefersReducedMotion } from './motion';

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

export interface ToastOptions {
  /** Pass an id to replace the toast that already has it (repeated actions do not stack). */
  id?: string;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  /** ms before auto-dismiss. 0 = persist. Defaults: 5000, errors 8000, undo 7000. */
  duration?: number;
}

export interface UndoToastOptions extends Omit<ToastOptions, 'action'> {
  /** Called when the person taps Undo. The toast closes. */
  onUndo: () => void;
  /** Label of the Undo button. Default "Undo". */
  undoLabel?: string;
}

export interface ToastItem extends ToastOptions {
  id: string;
  tone: ToastTone;
  /** Present on undo toasts. */
  undo?: { onUndo: () => void; label?: string };
  /** Bumped when the toast is replaced or updated, restarting its timer. */
  rev: number;
}

export interface ToastApi {
  success: (o: ToastOptions) => string;
  error: (o: ToastOptions) => string;
  info: (o: ToastOptions) => string;
  warning: (o: ToastOptions) => string;
  /** A reversible action just happened: shows an Undo button and a countdown bar. Returns the id. */
  undo: (o: UndoToastOptions) => string;
  /** Change a toast that is on screen (text, tone, duration). Restarts its timer. */
  update: (id: string, patch: Partial<ToastOptions> & { tone?: ToastTone }) => void;
  dismiss: (id: string) => void;
}

export interface ToastProviderProps {
  children: React.ReactNode;
  maxVisible?: number;
  dismissLabel?: string;
  /** Default label for undo toasts. */
  undoLabel?: string;
  regionLabel?: string;
}

const ToastContext = React.createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

const TONE_TO_VARIANT: Record<ToastTone, AlertVariant> = {
  success: 'success', error: 'danger', info: 'info', warning: 'warning',
};

/*
 * Pasipoti detail: a success toast carries a tiny stamp-tick. It is tilted like the big Stamp
 * and the ring and tick draw themselves in ~350ms, so even a small "Saved" feels pressed, not
 * printed. Reduced motion: it just appears, already drawn.
 */
const StampTick: React.FC = () => {
  const ring = React.useRef<SVGCircleElement>(null);
  const tick = React.useRef<SVGPathElement>(null);
  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const draw = (el: SVGElement | null, delay: number, duration: number) =>
      (el as unknown as Element | null)?.animate?.([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration, delay, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
    const a = draw(ring.current, 0, 220);
    const b = draw(tick.current, 160, 200);
    return () => { a?.cancel(); b?.cancel(); };
  }, []);
  return (
    <svg
      data-stamp-tick=""
      width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className="mt-0.5 shrink-0 -rotate-6 text-fg-success"
    >
      <circle ref={ring} cx="12" cy="12" r="9" pathLength={1} strokeDasharray={1} />
      <path ref={tick} d="M8 12.5l3 3 5-6" pathLength={1} strokeDasharray={1} />
    </svg>
  );
};

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const ToastView: React.FC<{ item: ToastItem; onDismiss: (id: string) => void; dismissLabel: string; undoLabel: string }> = ({ item, onDismiss, dismissLabel, undoLabel }) => {
  const variant = TONE_TO_VARIANT[item.tone];
  const t = TONE_STYLES[variant];
  const duration = item.duration ?? (item.undo ? 7000 : item.tone === 'error' ? 8000 : 5000);
  const remaining = React.useRef(duration);
  const started = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();
  const barRef = React.useRef<HTMLDivElement>(null);
  const barAnim = React.useRef<Animation | undefined>();
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const a = enter(rootRef.current, 'slide-up');
    return () => a?.cancel();
  }, []);

  const start = React.useCallback(() => {
    if (!duration) return;
    started.current = Date.now();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onDismiss(item.id), remaining.current);
    barAnim.current?.play();
  }, [duration, item.id, onDismiss]);
  const pause = () => {
    if (!duration || !timer.current) return;
    clearTimeout(timer.current);
    remaining.current -= Date.now() - started.current;
    barAnim.current?.pause();
  };
  // (Re)start whenever the toast is replaced or updated.
  React.useEffect(() => {
    remaining.current = duration;
    barAnim.current?.cancel();
    const bar = barRef.current;
    barAnim.current = item.undo && duration && bar?.animate
      ? bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration, easing: 'linear', fill: 'forwards' })
      : undefined;
    start();
    return () => { clearTimeout(timer.current); barAnim.current?.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.rev, duration]);

  const isError = item.tone === 'error';
  return (
    <div
      ref={rootRef}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      data-tone={item.tone}
      onMouseEnter={pause}
      onMouseLeave={start}
      onFocus={pause}
      onBlur={start}
      className={`pointer-events-auto relative flex w-full min-w-0 gap-3 overflow-hidden rounded-md border px-4 py-3 text-fg shadow-raised ${t.surface} ${t.border}`}
    >
      {item.tone === 'success' ? <StampTick /> : <ToneIcon tone={variant} className="mt-0.5" />}
      <div className="min-w-0 flex-1 break-words">
        <p className="text-sm font-semibold">{item.title}</p>
        {item.description && <div className="text-sm text-fg">{item.description}</div>}
        {item.action && <div className="mt-2 flex flex-wrap gap-2">{item.action}</div>}
      </div>
      {item.undo && (
        <button
          type="button"
          onClick={() => { item.undo!.onUndo(); onDismiss(item.id); }}
          className={`-my-1 inline-flex h-10 pointer-coarse:h-11 shrink-0 items-center self-center rounded-md border border-stroke-brand bg-surface-raised px-3 text-sm font-medium text-fg-brand hover:bg-surface-selected-subtle active:translate-y-px transition-colors duration-150 motion-reduce:transition-none ${focusRing}`}
        >
          {item.undo.label ?? undoLabel}
        </button>
      )}
      <button
        type="button"
        aria-label={dismissLabel}
        onClick={() => onDismiss(item.id)}
        className={`-my-1 -mr-2 inline-flex h-10 w-10 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md text-fg-subtle hover:bg-surface-neutral hover:text-fg active:bg-surface-selected-subtle transition-colors duration-150 motion-reduce:transition-none ${focusRing}`}
      >
        <CloseIcon />
      </button>
      {item.undo && !!duration && (
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-surface-neutral">
          <div ref={barRef} data-countdown="" className="h-full origin-left bg-action-primary" />
        </div>
      )}
    </div>
  );
};

let bridge: ToastApi | null = null;

/**
 * The same toasts, callable from anywhere (outside React too): `toast.success({ title })`, `toast.undo({...})`.
 * Needs a mounted `<ToastProvider>`; without one the call logs a warning in development and does nothing.
 */
export const toast: ToastApi = new Proxy({} as ToastApi, {
  get:
    (_t, prop: string) =>
    (...args: unknown[]) => {
      if (bridge) return (bridge as unknown as Record<string, (...a: unknown[]) => unknown>)[prop](...args);
      if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.warn('toast.' + prop + '() was called but no <ToastProvider> is mounted.');
      }
      return '';
    },
});

export const ToastProvider: React.FC<ToastProviderProps> = ({ children, maxVisible = 3, dismissLabel = 'Dismiss', undoLabel = 'Undo', regionLabel = 'Notifications' }) => {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const counter = React.useRef(0);

  const dismiss = React.useCallback((id: string) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const push = React.useCallback((tone: ToastTone, o: ToastOptions, undo?: ToastItem['undo']) => {
    const id = o.id ?? `toast-${++counter.current}`;
    setItems((l) => {
      const at = l.findIndex((x) => x.id === id);
      if (at < 0) return [...l, { ...o, id, tone, undo, rev: 0 }];
      const next = l.slice();
      next[at] = { ...o, id, tone, undo, rev: l[at].rev + 1 };
      return next;
    });
    return id;
  }, []);
  const update = React.useCallback((id: string, patch: Partial<ToastOptions> & { tone?: ToastTone }) => {
    setItems((l) => l.map((x) => (x.id === id ? { ...x, ...patch, id, rev: x.rev + 1 } : x)));
  }, []);

  const api = React.useMemo<ToastApi>(() => ({
    success: (o) => push('success', o),
    error: (o) => push('error', o),
    info: (o) => push('info', o),
    warning: (o) => push('warning', o),
    undo: ({ onUndo, undoLabel: label, ...o }) => push('info', o, { onUndo, label }),
    update,
    dismiss,
  }), [push, update, dismiss]);

  // Register as the target of the imperative `toast` so non-React code (undo buses, hooks, API clients) can call it.
  React.useEffect(() => {
    bridge = api;
    return () => {
      if (bridge === api) bridge = null;
    };
  }, [api]);

  const visible = items.slice(-maxVisible);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          // Phones: full width along the bottom edge (thumb zone, clear of the home bar). Desktop: a 24rem column at the right.
          <div
            role="region"
            aria-label={regionLabel}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-toast flex flex-col items-stretch gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-0 sm:w-96 sm:p-4"
          >
            {visible.map((item) => (
              <ToastView key={item.id} item={item} onDismiss={dismiss} dismissLabel={dismissLabel} undoLabel={undoLabel} />
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
};
ToastProvider.displayName = 'PasipotiToastProvider';
