import * as React from 'react';
import { Check, Globe, Loader2, Lock } from '../icons';
import { focusRing } from './focusRing';

export type Visibility = 'public' | 'private';

export interface VisibilityPanelProps {
  /** The current setting. Controlled: the panel never changes it by itself. */
  value: Visibility;
  /** Called with the other option when the person picks it. May be async: the panel shows "Saving" until it settles. */
  onChange: (next: Visibility) => void | Promise<void>;
  /** Heading above the choices. */
  title?: React.ReactNode;
  /** One short line: who can find and open it when it is public. */
  publicHint: React.ReactNode;
  /** One short line: who can find and open it when it is private. */
  privateHint: React.ReactNode;
  /** Names of the two options. Override to translate. */
  publicLabel?: string;
  privateLabel?: string;
  /** Spoken and shown on the selected card. */
  selectedLabel?: string;
  /** Shown beside the spinner while `onChange` is pending. */
  savingLabel?: string;
  /** Shown above the choices when saving fails. The panel sets this itself if `onChange` rejects. */
  error?: string | null;
  /** Message used when `onChange` rejects with something that has no readable message. */
  fallbackError?: string;
  /** Accessible name of the choice group. Defaults to the title when it is a string. */
  'aria-label'?: string;
  disabled?: boolean;
  /** Rendered under the choices only while the value is private: the allow-list, or a pointer to where it lives. */
  privateExtra?: React.ReactNode;
  className?: string;
}

/**
 * Who can see this: Public or Private, as two large cards.
 *
 * Presentational. It holds no data and makes no requests; the app owns saving and
 * passes the allow-list (if any) as `privateExtra`.
 * The selected card is marked three ways at once (tint, thick brand edge, a "Selected"
 * tag with a check) so it never rests on colour alone. A working change keeps the card's
 * colour and shows a spinner and the word "Saving".
 */
export function VisibilityPanel({
  value,
  onChange,
  title = 'Who can see this',
  publicHint,
  privateHint,
  publicLabel = 'Public',
  privateLabel = 'Private',
  selectedLabel = 'Selected',
  savingLabel = 'Saving…',
  error,
  fallbackError = 'Could not change who can see this.',
  disabled = false,
  privateExtra,
  className = '',
  ...rest
}: VisibilityPanelProps) {
  const [pending, setPending] = React.useState<Visibility | null>(null);
  const [ownError, setOwnError] = React.useState<string | null>(null);
  const refs = React.useRef<Record<Visibility, HTMLButtonElement | null>>({ public: null, private: null });
  const headingId = React.useId();
  const mounted = React.useRef(true);
  // Set true in the effect body too: StrictMode runs mount, cleanup, mount, and a cleanup-only
  // effect would leave this false for good and the "Saving" state would never clear.
  React.useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const busy = pending !== null;
  const shownError = ownError ?? error ?? null;

  const choose = async (next: Visibility) => {
    if (next === value || busy || disabled) return;
    setOwnError(null);
    setPending(next);
    try {
      await onChange(next);
    } catch (e) {
      const msg = e instanceof Error && e.message ? e.message : fallbackError;
      if (mounted.current) setOwnError(msg);
    } finally {
      if (mounted.current) setPending(null);
    }
  };

  const order: Visibility[] = ['public', 'private'];
  const onKeyDown = (e: React.KeyboardEvent, v: Visibility) => {
    const i = order.indexOf(v);
    let next: Visibility | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = order[(i + 1) % order.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = order[(i - 1 + order.length) % order.length];
    if (!next) return;
    e.preventDefault();
    refs.current[next]?.focus();
    void choose(next);
  };

  const label = (v: Visibility) => (v === 'public' ? publicLabel : privateLabel);
  const hint = (v: Visibility) => (v === 'public' ? publicHint : privateHint);
  const Icon = (v: Visibility) => (v === 'public' ? Globe : Lock);

  return (
    <section className={`@container min-w-0 rounded-lg border border-stroke bg-surface-raised shadow-card ${className}`}>
      <div className="border-b border-stroke px-4 py-3 sm:px-6">
        <h2 id={headingId} className="text-base font-semibold text-fg">{title}</h2>
      </div>
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        {shownError && (
          <p role="alert" className="rounded-md border border-stroke-danger bg-surface-danger-subtle px-3 py-2 text-sm text-fg-danger">
            {shownError}
          </p>
        )}

        <div
          role="radiogroup"
          aria-labelledby={rest['aria-label'] ? undefined : headingId}
          aria-label={rest['aria-label']}
          aria-busy={busy || undefined}
          className="grid grid-cols-1 gap-3 @md:grid-cols-2"
        >
          {order.map((v) => {
            const selected = v === value;
            const isPending = pending === v;
            const I = Icon(v);
            return (
              <button
                key={v}
                ref={(el) => { refs.current[v] = el; }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                disabled={disabled || (busy && !isPending)}
                aria-disabled={busy || undefined}
                onClick={() => void choose(v)}
                onKeyDown={(e) => onKeyDown(e, v)}
                className={`group relative flex min-h-24 min-w-0 flex-col gap-1.5 rounded-lg border-2 p-4 text-left transition-colors duration-150 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60 ${focusRing} ${
                  selected
                    ? 'border-stroke-brand bg-surface-selected-subtle'
                    : 'border-stroke bg-surface-raised hover:border-stroke-brand hover:bg-surface-neutral'
                }`}
              >
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                      selected ? 'bg-action-primary text-action-on-primary' : 'bg-surface-neutral text-fg-subtle'
                    }`}
                  >
                    <I size={16} />
                  </span>
                  <span className={`min-w-0 flex-1 basis-24 break-words text-base font-semibold ${selected ? 'text-fg-brand' : 'text-fg'}`}>
                    {label(v)}
                  </span>
                  {(selected || isPending) && (
                    <span
                      className={`ml-auto inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-medium ${
                        isPending ? 'bg-surface-info-subtle text-fg-brand border border-stroke-brand' : 'bg-action-primary text-action-on-primary'
                      }`}
                    >
                      {isPending ? (
                        <>
                          <Loader2 size={12} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                          {savingLabel}
                        </>
                      ) : (
                        <>
                          <Check size={12} aria-hidden="true" />
                          {selectedLabel}
                        </>
                      )}
                    </span>
                  )}
                </span>
                <span className="block break-words text-sm text-fg-subtle">{hint(v)}</span>
              </button>
            );
          })}
        </div>

        {value === 'private' && privateExtra}
      </div>
    </section>
  );
}
VisibilityPanel.displayName = 'PasipotiVisibilityPanel';
