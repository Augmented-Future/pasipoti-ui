/*
 * Focus, the Pasipoti way.
 *
 * Buttons and other non-text controls: a navy 2px ring set 2px off the edge, shown for
 * keyboard focus only (`focus-visible`). Solid navy keeps 3:1+ contrast on every surface.
 *
 * Text fields: the border turns navy and a soft highlighter-yellow halo (3px) sits around it,
 * like a marker stroke around the field you are writing in. The navy border carries the
 * contrast (WCAG 2.4.11); the yellow halo carries the brand. It replaces a heavy 2px navy
 * block that read as a different product on every form.
 */
export const focusRing =
  'focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-stroke-focused focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

export const fieldFocus =
  'focus:outline-none! focus:border-stroke-focused focus:ring-[3px] focus:ring-focus-halo/70';
export const fieldFocusError =
  'focus:outline-none! focus:border-stroke-danger focus:ring-[3px] focus:ring-stroke-danger/25';

/* Same rule for a wrapper that owns the border (search pill, chip input): focus-within. */
export const fieldFocusWithin =
  'focus-within:border-stroke-focused focus-within:ring-[3px] focus-within:ring-focus-halo/70';

/* Rest/hover for any bordered field: the border darkens a step on hover. */
export const fieldHover = 'hover:border-fg-subtle';

/* One easing and duration for every state change, so nothing feels like a different hand made it. */
export const fieldTransition = 'transition-[border-color,box-shadow,background-color] duration-150 ease-out motion-reduce:transition-none';
