import * as React from 'react';
import { fieldFocus, fieldFocusError, fieldTransition } from './focusRing';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';
import { Popover } from './Popover';

const FALLBACK_ZONES = [
  'UTC',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'Africa/Kigali',
  'Africa/Lagos',
  'Africa/Nairobi',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/New_York',
  'America/Sao_Paulo',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/Berlin',
  'Europe/London',
  'Europe/Paris',
];

/** Every IANA zone the runtime knows, or a short fallback list when `Intl.supportedValuesOf` is missing. */
export function listTimeZones(): string[] {
  try {
    const fn = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
    const zones = fn ? fn('timeZone') : [];
    if (zones.length) return zones.includes('UTC') ? zones : ['UTC', ...zones];
  } catch {
    /* fall through */
  }
  return FALLBACK_ZONES;
}

export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** "GMT+2", "GMT+5:30", "GMT-3". Empty string when the runtime cannot say. */
export function timeZoneOffsetLabel(tz: string, at: Date = new Date()): string {
  for (const style of ['longOffset', 'shortOffset'] as const) {
    try {
      const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: style })
        .formatToParts(at)
        .find((p) => p.type === 'timeZoneName')?.value;
      if (!name) continue;
      const m = /^(?:GMT|UTC)(?:([+−-])(\d{1,2})(?::?(\d{2}))?)?$/.exec(name);
      if (!m) continue;
      if (!m[1]) return 'GMT';
      const sign = m[1] === '+' ? '+' : '-';
      const h = String(Number(m[2]));
      return `GMT${sign}${h}${m[3] && m[3] !== '00' ? `:${m[3]}` : ''}`;
    } catch {
      /* try next style */
    }
  }
  return '';
}

/** "Africa/Kigali (GMT+2)". */
export function timeZoneLabel(tz: string, at?: Date): string {
  const off = timeZoneOffsetLabel(tz, at);
  const name = tz.replace(/_/g, ' ');
  return off ? `${name} (${off})` : name;
}

export interface TimezoneSelectLabels {
  /** Search box name and placeholder. Default "Search time zones". */
  search?: string;
  noResults?: string;
  /** Heading of the pinned group (current value + browser zone). */
  pinned?: string;
  all?: string;
  /** Text for the empty trigger. */
  placeholder?: string;
}

export interface TimezoneSelectProps {
  /** IANA zone id such as "Africa/Kigali". */
  value?: string;
  onChange?: (zone: string) => void;
  /** Restrict the list (defaults to every supported zone). */
  zones?: string[];
  /** Moment used to compute offsets (DST aware). Default now. */
  at?: Date;
  labels?: TimezoneSelectLabels;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  disabled?: boolean;
  /** `md` = 40px (default), `sm` = 32px. */
  size?: 'sm' | 'md';
  id?: string;
  /** Class for the outer wrapper (width, margin). Full width unless it sets a width (w-48, max-w-sm). `className` also lands on the wrapper, as before. */
  wrapperClassName?: string;
  className?: string;
  'aria-label'?: string;
}

const heightFor = { sm: 'h-8 pointer-coarse:h-11', md: 'h-10 pointer-coarse:h-11' } as const;

interface Opt {
  zone: string;
  label: string;
  group: 'pinned' | 'all';
}

export function TimezoneSelect({
  value,
  onChange,
  zones,
  at,
  labels,
  label,
  hint,
  error,
  required,
  optional,
  requiredText,
  optionalText,
  disabled,
  size = 'md',
  id,
  className = '',
  wrapperClassName = '',
  'aria-label': ariaLabel,
}: TimezoneSelectProps) {
  const L = { search: 'Search time zones', noResults: 'No time zones found', pinned: 'Current and local time zone', all: 'All time zones', placeholder: 'Select time zone', ...labels };
  const autoId = React.useId();
  const triggerId = id ?? autoId;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const descId = error || hint ? `${triggerId}-desc` : undefined;

  const all = React.useMemo(() => {
    const base = zones ?? listTimeZones();
    return base.map((zone) => ({ zone, label: timeZoneLabel(zone, at) }));
  }, [zones, at]);

  const options = React.useMemo<Opt[]>(() => {
    const q = query.trim().toLowerCase().replace(/[\s_]+/g, ' ');
    const match = (o: { zone: string; label: string }) =>
      !q || o.label.toLowerCase().includes(q) || o.zone.toLowerCase().replace(/_/g, ' ').includes(q);
    const pinnedIds = [value, browserTimeZone()].filter((z, i, a): z is string => !!z && a.indexOf(z) === i);
    const pinned: Opt[] = pinnedIds
      .map((zone) => all.find((o) => o.zone === zone) ?? { zone, label: timeZoneLabel(zone, at) })
      .filter(match)
      .map((o) => ({ ...o, group: 'pinned' as const }));
    const rest: Opt[] = all.filter((o) => !pinnedIds.includes(o.zone) && match(o)).map((o) => ({ ...o, group: 'all' as const }));
    return [...pinned, ...rest];
  }, [all, query, value, at]);

  React.useEffect(() => {
    if (!open) return;
    setQuery('');
  }, [open]);
  React.useEffect(() => {
    const i = options.findIndex((o) => o.zone === value);
    setActive(query ? 0 : Math.max(0, i));
  }, [options, value, query]);
  React.useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [active, open]);

  const pick = (zone: string) => {
    onChange?.(zone);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const last = options.length - 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(last, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      setActive((i) => Math.min(last, Math.max(0, i + (e.key === 'PageDown' ? 8 : -8))));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (options[active]) pick(options[active].zone);
    } else if ((e.key === 'Home' || e.key === 'End') && e.ctrlKey) {
      e.preventDefault();
      setActive(e.key === 'Home' ? 0 : last);
    }
  };

  const optionId = (i: number) => `${triggerId}-opt-${i}`;
  const triggerClasses = [
    'w-full flex items-center justify-between gap-2 pl-3 pr-3 rounded-md border bg-surface-raised text-base sm:text-sm text-left disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed ' + fieldTransition,
    heightFor[size],
    error ? `border-stroke-danger ${fieldFocusError}` : `border-stroke-input ${fieldFocus}`,
    value ? 'text-fg' : 'text-fg-subtlest',
  ].join(' ');

  const renderOption = (o: Opt, i: number) => (
    <div
      key={`${o.group}-${o.zone}`}
      id={optionId(i)}
      data-i={i}
      role="option"
      aria-selected={o.zone === value}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => pick(o.zone)}
      onMouseEnter={() => setActive(i)}
      title={o.label}
      className={`flex min-h-9 pointer-coarse:min-h-11 cursor-pointer items-center px-3 text-sm ${
        o.zone === value ? 'bg-surface-selected-subtle text-fg-brand font-medium' : i === active ? 'bg-surface-neutral text-fg' : 'text-fg'
      }`}
    >
      <span className="truncate">{o.label}</span>
    </div>
  );

  const pinnedOpts = options.filter((o) => o.group === 'pinned');
  const restOpts = options.filter((o) => o.group === 'all');

  return (
    <div className={fieldWrapperClasses(`${wrapperClassName} ${className}`.trim())}>
      {label && (
        <FieldLabel htmlFor={triggerId} required={required} optional={optional && !required} requiredText={requiredText} optionalText={optionalText}>
          {label}
        </FieldLabel>
      )}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label ? undefined : ariaLabel ?? L.placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={descId}
        onClick={() => setOpen((o) => !o)}
        className={triggerClasses}
      >
        <span className="truncate">{value ? timeZoneLabel(value, at) : L.placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false" className={`shrink-0 ${disabled ? 'text-fg-disabled' : 'text-fg-subtle'}`}>
          <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <FieldMessage id={descId} error={error} hint={hint} />
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} aria-label={label ?? L.search} className="w-80 max-w-none! p-2!">
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${triggerId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={options[active] ? optionId(active) : undefined}
          aria-label={L.search}
          placeholder={L.search}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          className={`h-9 pointer-coarse:h-11 w-full px-3 rounded-md border border-stroke-input bg-surface-raised text-fg text-base sm:text-sm placeholder:text-fg-subtlest ${fieldFocus}`}
        />
        <div ref={listRef} id={`${triggerId}-list`} role="listbox" aria-label={L.search} className="mt-2 max-h-64 overflow-y-auto">
          {pinnedOpts.length > 0 && (
            <div role="group" aria-label={L.pinned}>
              <div aria-hidden="true" className="px-3 pb-1 pt-1 text-sm font-medium text-fg-subtle">
                {L.pinned}
              </div>
              {pinnedOpts.map((o) => renderOption(o, options.indexOf(o)))}
            </div>
          )}
          {restOpts.length > 0 && (
            <div role="group" aria-label={L.all} className={pinnedOpts.length ? 'mt-1 border-t border-stroke pt-1' : ''}>
              <div aria-hidden="true" className="px-3 pb-1 pt-1 text-sm font-medium text-fg-subtle">
                {L.all}
              </div>
              {restOpts.map((o) => renderOption(o, options.indexOf(o)))}
            </div>
          )}
          {options.length === 0 && (
            <p role="status" className="px-3 py-2 text-sm text-fg-subtle">
              {L.noResults}
            </p>
          )}
        </div>
      </Popover>
    </div>
  );
}
TimezoneSelect.displayName = 'PasipotiTimezoneSelect';
