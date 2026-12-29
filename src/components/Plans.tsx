import * as React from 'react';
import { Button } from './Button';
import { Check } from '../icons';
import { focusRing } from './focusRing';

/*
 * How every Pasipoti product shows its paid plans.
 *
 * Design gate. Person: a student, parent or teacher on a phone who asks "is it worth it for me?". Best of the best: Khan
 * Academy keeps free apart from paid, Claude says "everything in the plan before, and", Stripe shows exact money before the
 * press. Ours: the recommended plan is a travel pass, with the price on the stub behind the tear line, and it is recommended
 * for a reason the person gave, never "most popular" without proof. States: recommended, chosen, own plan, long text, 360px.
 * Words: every string comes from the product, each gain says what changes ("15 a day", "Free has 3").
 */
export interface PlanGain {
  text: string;
  /** What the person has without it: "Free has 3". Only true, checked figures. */
  instead?: string;
}

export interface PlanOffer {
  id: string;
  name: string;
  /** Who it is for, in one line. */
  line: string;
  /** Written out by the product, with its currency: "2,800 RWF". */
  price: string;
  /** "a month", "per teammate a month". */
  period: string;
  /** The same price in a size people know: "About 94 RWF a day". */
  priceNote?: string;
  /** Heading of the gains, for example "Everything in Plus, and". */
  gainsTitle?: string;
  gains: PlanGain[];
  /** What the press does: "Try Plus free for 7 days". Never only "Choose". */
  action: string;
  /** Small calm line under the button. */
  actionNote?: string;
  /** A short state, for example "Your plan". */
  tag?: string;
}

export interface PlanShowcaseProps {
  offers: PlanOffer[];
  /** The one that stands out. Without it the first offer does. */
  recommended?: string;
  /** "We recommend". */
  recommendedLabel: string;
  /** Why this one, in one honest sentence. */
  reason?: string;
  /** The plan that was pressed. */
  chosen?: string | null;
  onChoose: (id: string) => void;
  /** Heading level of the plan names. Default 2. */
  level?: 2 | 3;
  className?: string;
}

const Gains: React.FC<{ offer: PlanOffer; dark?: boolean; wide?: boolean }> = ({ offer, dark, wide }) => (
  <div>
    {offer.gainsTitle && <p className={`mb-3 text-base font-semibold ${dark ? 'text-fg-inverse' : 'text-fg'}`}>{offer.gainsTitle}</p>}
    <ul className={`grid gap-x-8 gap-y-3 ${wide ? 'sm:grid-cols-2' : ''}`}>
      {offer.gains.map((g) => (
        <li key={g.text} className="flex min-w-0 items-start gap-2.5">
          <Check aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 ${dark ? 'text-action-accent' : 'text-fg-success'}`} />
          <span className="min-w-0 break-words text-base">
            <span className={`font-medium ${dark ? 'text-fg-inverse' : 'text-fg'}`}>{g.text}</span>
            {g.instead && <span className={`block text-sm ${dark ? 'text-fg-inverse/80' : 'text-fg-subtle'}`}>{g.instead}</span>}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

/** The recommended plan as a pass, the others as quiet cards after it. The order on screen is the order of the keyboard. */
export const PlanShowcase: React.FC<PlanShowcaseProps> = ({ offers, recommended, recommendedLabel, reason, chosen, onChoose, level = 2, className = '' }) => {
  const Name = `h${level}` as 'h2' | 'h3';
  const pass = offers.find((o) => o.id === recommended) ?? offers[0];
  if (!pass) return null;
  const others = offers.filter((o) => o !== pass);
  const press = (o: PlanOffer, variant: 'accent' | 'secondary') => (
    <Button variant={variant} size="lg" fullWidth aria-pressed={chosen === o.id} onClick={() => onChoose(o.id)}>{o.action}</Button>
  );
  return (
    <div className={`space-y-5 ${className}`.trim()}>
      <article
        aria-label={`${recommendedLabel}: ${pass.name}`}
        data-plan={pass.id}
        className="relative grid overflow-hidden rounded-xl bg-surface-brand text-fg-inverse md:grid-cols-[minmax(0,1fr)_19rem]"
      >
        <div className="min-w-0 p-6 pb-8 sm:p-8">
          <p className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-pill bg-action-accent px-3 py-1 text-sm font-semibold text-action-on-accent">{recommendedLabel}</span>
            {pass.tag && <span className="inline-flex items-center rounded-pill border border-fg-inverse/60 px-3 py-1 text-sm font-medium">{pass.tag}</span>}
          </p>
          <Name className="mt-4 break-words text-h1 text-fg-inverse">{pass.name}</Name>
          <p className="mt-2 max-w-prose text-lg text-fg-inverse/90" aria-live="polite">{reason ?? pass.line}</p>
          <div className="mt-6"><Gains offer={pass} dark wide /></div>
        </div>
        <div className="relative flex min-w-0 flex-col justify-center border-t-2 border-dotted border-fg-inverse/50 p-6 pt-8 sm:p-8 md:border-l-2 md:border-t-0">
          {/* The two holes at the ends of the tear line: the page shows through. */}
          <span aria-hidden="true" className="absolute -left-3 -top-3 h-6 w-6 rounded-pill bg-surface" />
          <span aria-hidden="true" className="absolute -right-3 -top-3 h-6 w-6 rounded-pill bg-surface md:-left-3 md:right-auto md:-bottom-3 md:top-auto" />
          <p>
            <span className="block break-words text-h1 tabular-nums">{pass.price}</span>
            <span className="block text-base text-fg-inverse/90">{pass.period}</span>
            {pass.priceNote && <span className="mt-1 block text-base font-medium text-action-accent">{pass.priceNote}</span>}
          </p>
          <div className="mt-5">{press(pass, 'accent')}</div>
          {pass.actionNote && <p className="mt-3 text-sm text-fg-inverse/90">{pass.actionNote}</p>}
        </div>
      </article>

      {others.length > 0 && (
        <div className={`grid gap-5 ${others.length > 1 ? 'md:grid-cols-2' : ''} ${others.length > 2 ? 'lg:grid-cols-3' : ''}`}>
          {others.map((o) => (
            <article key={o.id} aria-label={o.name} data-plan={o.id} className={`flex min-w-0 flex-col rounded-lg border bg-surface-raised p-5 sm:p-6 ${chosen === o.id ? 'border-stroke-brand' : 'border-stroke'}`}>
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <Name className="break-words text-h3 text-fg">{o.name}</Name>
                  {o.tag && <span className="mt-2 inline-flex rounded-pill border border-stroke-brand px-2.5 py-0.5 text-sm font-medium text-fg-brand">{o.tag}</span>}
                </div>
                <p className="sm:text-right">
                  <span className="block text-xl font-semibold tabular-nums text-fg">{o.price}</span>
                  <span className="block text-sm text-fg-subtle">{o.period}</span>
                </p>
              </div>
              <p className="mt-2 text-base text-fg-subtle">{o.line}</p>
              {o.priceNote && <p className="mt-1 text-base font-medium text-fg">{o.priceNote}</p>}
              <div className="mb-6 mt-5"><Gains offer={o} /></div>
              <div className="mt-auto">{press(o, 'secondary')}</div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
PlanShowcase.displayName = 'PasipotiPlanShowcase';

export interface PlanStep { when: string; title: string; body?: string }

/** What happens after the press, day by day. Only for something that really goes in steps, such as free days. */
export const PlanSteps: React.FC<{ title: string; steps: PlanStep[]; className?: string }> = ({ title, steps, className = '' }) => {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="text-h3 text-fg">{title}</h2>
      <ol className="mt-5 grid sm:auto-cols-fr sm:grid-flow-col">
        {steps.map((s, i) => (
          <li key={s.when} className="relative min-w-0 pb-6 pl-8 last:pb-0 sm:pb-0 sm:pl-0 sm:pr-6 sm:pt-8">
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[7px] top-2 border-l-2 border-stroke-brand sm:bottom-auto sm:left-0 sm:right-0 sm:top-[7px] sm:border-l-0 sm:border-t-2" />}
            <span aria-hidden="true" className="absolute left-0 top-1 h-4 w-4 rounded-pill border-2 border-stroke-brand bg-action-accent sm:top-0" />
            <p className="text-sm font-medium text-fg-subtle">{s.when}</p>
            <p className="mt-0.5 text-base font-semibold text-fg">{s.title}</p>
            {s.body && <p className="mt-1 text-base text-fg-subtle">{s.body}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
};
PlanSteps.displayName = 'PasipotiPlanSteps';

export interface PlanCompareRow {
  key: string;
  label: string;
  hint?: string;
  /** One value for each column, in the same order. `has: false` is said quietly, `yes` adds a tick. */
  values: { text: string; has: boolean; yes?: boolean }[];
}
export interface PlanCompareProps {
  /** The line people press to open the table: "Compare everything". */
  title: string;
  columns: { id: string; name: string; price: string; note?: string }[];
  rows: PlanCompareRow[];
  /** The column that stands out. */
  highlight?: string | null;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Every line of every plan, folded until somebody asks. On a phone each line keeps its own full width and puts the plans
 * under it, each value with the name of its plan, so nothing scrolls sideways. The roles are written out because a grid
 * takes them away from a table.
 */
export const PlanCompare: React.FC<PlanCompareProps> = ({ title, columns, rows, highlight, defaultOpen = false, className = '' }) => {
  const row = 'grid grid-cols-[repeat(var(--plans),minmax(4.5rem,1fr))] md:grid-cols-[minmax(11rem,1.4fr)_repeat(var(--plans),minmax(7rem,1fr))]';
  const mark = (id: string) => (id === highlight ? 'bg-surface-selected-subtle' : '');
  return (
    <details open={defaultOpen || undefined} className={`group rounded-lg border border-stroke bg-surface-raised ${className}`.trim()}>
      <summary className={`flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-5 py-3 text-base font-semibold text-fg-brand [&::-webkit-details-marker]:hidden ${focusRing}`}>
        {title}
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 7.5l5 5 5-5" /></svg>
      </summary>
      <div className="overflow-x-auto border-t border-stroke px-3 pb-2 sm:px-5">
        <table role="table" aria-label={title} style={{ '--plans': columns.length } as React.CSSProperties} className="block w-full text-left">
          <thead role="rowgroup" className="block">
            <tr role="row" className={row}>
              <td role="cell" className="hidden md:block" />
              {columns.map((c) => (
                <th key={c.id} role="columnheader" scope="col" className={`min-w-0 px-1.5 py-4 font-normal md:px-4 ${mark(c.id)}`}>
                  <span className="block break-words text-base font-semibold text-fg">{c.name}</span>
                  <span className="block text-sm tabular-nums text-fg">{c.price}</span>
                  {c.note && <span className="block text-sm text-fg-subtle">{c.note}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block">
            {rows.map((r) => (
              <tr key={r.key} role="row" className={`${row} border-t border-stroke`}>
                <th role="rowheader" scope="row" className="col-span-full px-1.5 pt-3 font-normal md:col-span-1 md:py-3 md:pr-4">
                  <span className="block text-base font-medium text-fg">{r.label}</span>
                  {r.hint && <span className="block text-sm text-fg-subtle">{r.hint}</span>}
                </th>
                {columns.map((c, i) => {
                  const v = r.values[i];
                  return (
                    <td key={c.id} role="cell" className={`min-w-0 px-1.5 pb-3 pt-1 md:px-4 md:py-3 ${mark(c.id)}`}>
                      <span aria-hidden="true" className="block break-words text-sm text-fg-subtle md:hidden">{c.name}</span>
                      <span className={`flex items-start gap-1 text-base tabular-nums ${v?.has ? 'font-semibold text-fg' : 'text-fg-subtle'}`}>
                        {v?.yes && <Check className="mt-1 hidden h-4 w-4 shrink-0 text-fg-success md:block" aria-hidden="true" />}
                        {v?.text}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
};
PlanCompare.displayName = 'PasipotiPlanCompare';
