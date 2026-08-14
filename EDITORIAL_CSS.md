# Editorial CSS

`@pasipoti/ui` ships no CSS build (see `package.json` — only `dist/index.js` + `dist/index.d.ts`
are published), so the CSS the `Editorial` components (`src/components/Editorial.tsx`) depend on
can't travel through the package the way its JS does. This mirrors how each consuming app already
keeps its own local font `@theme` override rather than the shared token package doing it.

Any app that uses `Band`, `Frame`, `Display`, `Lede`, `Eyebrow`, `QuarterDisc`, `Marker`, `Arrow`,
`ActionLink`, or `ActionLabel` from `@pasipoti/ui` must paste the block below into its own global
CSS (the same file that already does `@import "@pasipoti/tokens/tokens.css"` /
`@import "@pasipoti/tokens/theme.css"`), after those imports.

This is copied verbatim from `learnershood-landing/src/assets/css/index.css`, the source of truth
on pasipoti.com. Don't merge `--font-editorial` into an app's existing `--font-display` token —
it's deliberately separate and additive: the marketing/editorial type scale (`--t-hero`, `--t-h1`,
etc.) is set at sizes no in-product screen ever needs, and `.editorial` (`font-stretch: 108%`) is
intentionally wider than the plain-Archivo heading treatment product UI uses elsewhere in the same
app.

Requires the Archivo font (with variable width axis) and Poppins to be loaded — the three
consuming apps already load Poppins; confirm Archivo is present (the `@import url(...)` line below
pulls the Google Fonts version used by learnershood-landing, or swap in a self-hosted/`next/font`
equivalent that includes the `wdth` axis).

```css
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Archivo:wdth,wght@100..125,400..700&display=swap');

/* ============================================================ */
/* Editorial layer — pasipoti.com only                           */
/* ------------------------------------------------------------ */
/* The marketing site sets type at sizes no product screen ever  */
/* needs, so the display face and the fluid scale live here      */
/* rather than in @pasipoti/tokens. Poppins stays the body and   */
/* UI face across every app; Archivo is used for headlines only. */
/* Held slightly wide (font-stretch 108%) to echo the generous   */
/* counters of the Pasipoti wordmark.                            */
/* ============================================================ */
:root {
  --font-editorial: 'Archivo', 'Poppins', system-ui, sans-serif;

  --t-hero: clamp(2.5rem, 6.4vw, 5.75rem);
  --t-h1:   clamp(2.125rem, 4.4vw, 3.5rem);
  --t-h2:   clamp(1.625rem, 2.9vw, 2.375rem);
  --t-h3:   clamp(1.125rem, 1.6vw, 1.375rem);
  /* Fixed, not fluid — card/dialog/section-subhead titles don't need
     viewport-responsive sizing the way a marketing headline does. */
  --t-h4:   1.125rem;
  --t-lede: clamp(1.0625rem, 1.35vw, 1.3125rem);
  /* Small uppercase label above a heading ("COURSES", "GETTING STARTED").
     Values match Creators' independently-built `.t-eyebrow`. */
  --t-eyebrow: 0.6875rem;

  /* Vertical rhythm. Bands vary between these three deliberately —
     uniform section padding is what makes a long page read as a form. */
  --band-sm: clamp(3.5rem, 6vw, 5rem);
  --band-md: clamp(5rem, 9vw, 7.5rem);
  --band-lg: clamp(6.5rem, 12vw, 10rem);
}

.editorial {
  font-family: var(--font-editorial);
  font-stretch: 108%;
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.04;
  text-wrap: balance;
}

/* Long-form measure. 66ch keeps essay paragraphs at a readable line length
   regardless of the fluid body size. */
.prose-measure { max-width: 66ch; }

.prose-body p     { font-size: 1.0625rem; line-height: 1.72; }
.prose-body p + p { margin-top: 1.4em; }
@media (min-width: 768px) {
  .prose-body p { font-size: 1.125rem; }
}

/* The lede sets the first paragraph a step larger than the body it opens. */
.prose-body .lede { font-size: var(--t-lede); line-height: 1.6; }

/* Link underline that grows from the left rather than appearing all at once. */
.link-rule {
  background-image: linear-gradient(currentColor, currentColor);
  background-repeat: no-repeat;
  background-position: 0 100%;
  background-size: 0% 1px;
  transition: background-size 260ms cubic-bezier(0.2, 0.7, 0.2, 1);
  padding-bottom: 2px;
}
.link-rule:hover,
.link-rule:focus-visible { background-size: 100% 1px; }

/* One page-load sequence, used on the hero only. */
@keyframes rise {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
}
.rise {
  animation: rise 720ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  animation-delay: var(--rise-delay, 0ms);
}

@media (prefers-reduced-motion: reduce) {
  .rise { animation: none; }
  .link-rule { transition: none; }
  html { scroll-behavior: auto; }
}
```

## Not included

Only the rules the `Editorial` components (and the `.editorial`/`.prose-*`/`.link-rule`/`.rise`
classes they or their callers reference) actually depend on are above. `index.css` in
`learnershood-landing` also has app-specific rules (`.scrollbar::-webkit-scrollbar*`,
`.slideLeft`/`.delay-left-*` slide-in utilities, the global `html`/`body` height reset, `[dir]`
RTL rules) that are unrelated to this component set and were deliberately left out — copy those
separately if a consuming app wants that specific behavior too.
