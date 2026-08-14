import React from 'react';

/**
 * The editorial system pasipoti.com is built from.
 *
 * Ported verbatim from `learnershood-landing/src/components/editorial.tsx`, where this
 * is the real, deliberate marketing/editorial design language live on pasipoti.com — not
 * a generic card-grid. See `EDITORIAL_CSS.md` at the package root for the CSS (fonts,
 * `--font-editorial`, the fluid type/band scales, `.editorial`, `.prose-measure`,
 * `.prose-body`, `.link-rule`, `.rise`) that a consuming app must paste into its own
 * global CSS for these components to render correctly — this package ships no CSS build.
 *
 * Two rules decide almost everything here:
 *
 * 1. Sections are separated by a change of ground, never by a line. Bands alternate
 *    white / navy tint / navy, full-bleed, and carry their own vertical rhythm. The
 *    hairline rules and drop-shadowed card grids the site used before are what made a
 *    page of genuinely specific writing read like a template.
 *
 * 2. There is one decorative shape, and it comes from the logo: the square whose
 *    bottom-left corner is cut to a quarter-disc that the Pasipoti P stands on. It is the
 *    dimension swatch, the section marker and the hero's single graphic. Nothing else
 *    decorates anything.
 *
 * Headlines set in Archivo (`editorial` in EDITORIAL_CSS.md); body copy stays Poppins,
 * which is the body face in every other Pasipoti app.
 */

/* ────────────────────────────────────────────────────────────────────────────
 * Ground
 * ──────────────────────────────────────────────────────────────────────────── */

export type BandTone = 'paper' | 'tint' | 'ink' | 'ink-deep' | 'accent';

const bandTone: Record<BandTone, string> = {
  paper: 'bg-surface-raised text-fg',
  tint: 'bg-surface-brand-subtle text-fg',
  ink: 'bg-surface-brand text-fg-inverse',
  'ink-deep': 'bg-navy-900 text-fg-inverse',
  /**
   * A full-bleed yellow field. Loud by design and rationed accordingly: at most one per
   * page, and never next to another `accent` band. Text on it is navy — the yellow is
   * too light to carry white at any weight.
   */
  accent: 'bg-action-accent text-action-on-accent',
};

/**
 * `sm` is for a band that supports the one before it, `lg` for a band that has to
 * carry the page on its own. Varying this is what stops a long page reading as a form.
 */
const bandSize = {
  sm: 'py-[var(--band-sm)]',
  md: 'py-[var(--band-md)]',
  lg: 'py-[var(--band-lg)]',
} as const;

interface BandProps {
  tone?: BandTone;
  size?: keyof typeof bandSize;
  /**
   * Replaces `size` when a band needs different space above and below — a hero that
   * opens high and closes tight, for instance. Pass the padding utilities in full.
   */
  pad?: string;
  id?: string;
  /** Names the section for screen readers when its heading is not the whole story. */
  label?: string;
  className?: string;
  children: React.ReactNode;
}

export const Band = ({
  tone = 'paper',
  size = 'md',
  pad,
  id,
  label,
  className = '',
  children,
}: BandProps) => (
  <section
    id={id}
    aria-label={label}
    className={`${bandTone[tone]} ${pad ?? bandSize[size]} ${
      id ? 'scroll-mt-[72px]' : ''
    } ${className}`}
  >
    {children}
  </section>
);

/**
 * `text` is a reading measure, `wide` is the page grid. Both share the same gutter so
 * a heading in one lines up with a heading in the other.
 */
const frameWidth = {
  text: 'max-w-[46rem]',
  wide: 'max-w-[74rem]',
} as const;

export const Frame = ({
  width = 'wide',
  className = '',
  children,
}: {
  width?: keyof typeof frameWidth;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={`${frameWidth[width]} mx-auto px-6 sm:px-8 ${className}`}>{children}</div>
);

/* ────────────────────────────────────────────────────────────────────────────
 * Type
 * ──────────────────────────────────────────────────────────────────────────── */

export const displaySize = {
  hero: 'text-[length:var(--t-hero)]',
  h1: 'text-[length:var(--t-h1)]',
  h2: 'text-[length:var(--t-h2)]',
  h3: 'text-[length:var(--t-h3)] leading-[1.25]',
  /**
   * Card/dialog/section-subhead titles — one step below `h3` and fixed rather than
   * fluid: a dialog title doesn't need to respond to viewport width the way a marketing
   * headline does. `font-semibold` (600) is deliberate, not `.editorial`'s default 500 —
   * every app that needed this weight had already reached for 600 (Creators' own
   * `.t-h3`) or `font-bold` (Tutor's modal titles) on its own. Appending the utility
   * class here is what lets it win over `.editorial`'s `font-weight: 500` — the same
   * mechanism `h3` already relies on to override `.editorial`'s line-height above.
   */
  h4: 'text-[length:var(--t-h4)] leading-[1.35] font-semibold',
} as const;

export const Display = ({
  as: Tag = 'h2',
  size = 'h2',
  className = '',
  children,
  ...rest
}: {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
  size?: keyof typeof displaySize;
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) => (
  <Tag className={`editorial ${displaySize[size]} ${className}`} {...rest}>
    {children}
  </Tag>
);

/**
 * The lede paragraph under a headline. One step up from body copy, and the only place
 * body text is allowed to be large.
 */
export const Lede = ({
  className = '',
  children,
  ...rest
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={`text-[length:var(--t-lede)] leading-[1.6] ${className}`} {...rest}>
    {children}
  </p>
);

/**
 * A small uppercase label above a heading — "COURSES", "GETTING STARTED". Not part of
 * the original pasipoti.com editorial system: `Marker`'s doc comment explains why the
 * marketing site deliberately dropped this pattern there (an eyebrow that only restates
 * the heading beneath it is decoration wearing the costume of structure). Product UI has
 * a different job for it though — labelling a card, dialog or section by *kind* rather
 * than restating its title — and three apps had each quietly reinvented it rather than
 * go without, worst of all Creators' own `.t-eyebrow`, which this is lifted from
 * verbatim. Plain body face (no `.editorial`), `text-fg-subtle` rather than a hardcoded
 * gray so it tracks the PDS token.
 */
export const Eyebrow = ({
  as: Tag = 'p',
  className = '',
  children,
  ...rest
}: {
  as?: 'p' | 'span';
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) => (
  <Tag
    className={`text-[length:var(--t-eyebrow)] font-semibold tracking-[0.11em] uppercase text-fg-subtle ${className}`}
    {...rest}
  >
    {children}
  </Tag>
);

/* ────────────────────────────────────────────────────────────────────────────
 * The signature
 * ──────────────────────────────────────────────────────────────────────────── */

/** Which corner keeps the curve. `bl` is the logo's own orientation. */
export type DiscCorner = 'bl' | 'br' | 'tl' | 'tr';

const discRadius: Record<DiscCorner, string> = {
  bl: '0 0 0 100%',
  br: '0 0 100% 0',
  tl: '100% 0 0 0',
  tr: '0 100% 0 0',
};

/**
 * The quarter-disc the Pasipoti P stands on, at any size and in any of the four
 * orientations. Used as the dimension swatch and, once per page, as a large graphic.
 * Always decorative — never the only carrier of meaning.
 *
 * `size` sets both edges. The shape has to stay square: a `100%` corner radius on an
 * oblong gives a quarter-*ellipse*, which reads as an arbitrary blob rather than as the
 * logo's geometry. Pass a CSS length for a fluid size.
 */
export const QuarterDisc = ({
  size = 16,
  corner = 'bl',
  className = '',
  style,
}: {
  size?: number | string;
  corner?: DiscCorner;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <span
    aria-hidden="true"
    className={`block shrink-0 ${className}`}
    style={{
      width: size,
      height: size,
      aspectRatio: '1 / 1',
      borderRadius: discRadius[corner],
      ...style,
    }}
  />
);

/**
 * The section marker: a short yellow bar above a heading.
 *
 * It replaces the uppercase letter-spaced eyebrow that sat above every heading on this
 * site. An eyebrow that only ever restates the heading beneath it is decoration wearing
 * the costume of structure — this says the same nothing, in less space, in the brand's
 * own colour.
 */
export const Marker = ({ className = '' }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`block h-[3px] w-10 bg-action-accent ${className}`}
  />
);

/* ────────────────────────────────────────────────────────────────────────────
 * Actions
 * ──────────────────────────────────────────────────────────────────────────── */

/**
 * A flat-terminalled arrow, cut to match the wordmark rather than borrowed from an icon
 * set. Small enough that the difference only registers as "someone drew this".
 */
export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg
    viewBox="0 0 16 12"
    width="16"
    height="12"
    fill="none"
    aria-hidden="true"
    focusable="false"
    className={`shrink-0 ${className}`}
  >
    <path d="M0 6h13.4M9.2 1.2 14.6 6l-5.4 4.8" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

/**
 * The site's default next-step control: a text link that draws its own rule on hover.
 *
 * Most of what a marketing page calls a button is a link to another page on the same
 * site, and rendering forty of those as filled rectangles is what gives a page the
 * look of a wireframe. Filled buttons are kept for the two places something actually
 * begins — signing in, and getting started.
 */
export const ActionLink = ({
  className = '',
  children,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    className={`group inline-flex items-center gap-2 text-[0.9375rem] font-medium ${className}`}
    {...rest}
  >
    <span className="link-rule">{children}</span>
    <Arrow className="transition-transform duration-300 group-hover:translate-x-1" />
  </a>
);

/** Same treatment, for anything rendering its own anchor (react-router `Link`). */
export const actionLinkClass = 'group inline-flex items-center gap-2 text-[0.9375rem] font-medium';

export const ActionLabel = ({ children }: { children: React.ReactNode }) => (
  <>
    <span className="link-rule">{children}</span>
    <Arrow className="transition-transform duration-300 group-hover:translate-x-1" />
  </>
);
