# Craft pass 3: data, page patterns, pickers, shell

Gate applied to every component: states visible, 44px touch, long text, 360px phone, concentric radii and tabular numbers, motion from `motion.ts`, words, accessibility. Nothing here adds a dependency or a raw hex.

## The one distinctive detail: state art from the logo's quarter discs
EmptyState and ErrorState (exported `StateArt`) draw two quarter discs, the geometry the P is cut from: navy bottom-left, yellow top-right, with the state's icon on a white disc between them. Error and server use the danger colour for the navy disc; not-found, forbidden and offline stay brand (they are not emergencies). Serves: human touch, "empty and error screens are designed". Avatar colours are the second detail: `tone="auto"` picks a palette colour from the name (contrast-checked pairs), so the same person is the same colour in every app and people feel recognised.

## Per component
- **Table**: sorted column header turns brand colour with a brand arrow; selected row has a tint plus a 3px inset bar (not colour alone). `hideBelow: 'sm'|'md'|'lg'` per column, `truncate` (title attr) and `mobileLabel`. `mobileLayout="scroll"` (default): first column pinned on phones, scroll region is keyboard reachable, and a visible "Swipe sideways" hint shows while columns are cut off. `mobileLayout="cards"`: below 640px each row is a stacked label/value card (explicit ARIA roles keep table semantics). Loading shows a labelled spinner bar (`loadingLabel`) above the skeleton rows. Default empty copy is specific. Headers 14px, rows 56px / 44px dense on touch, `tabular-nums`, headers wrap. Serves: visible and obvious, touch, language-proof.
- **Pagination**: current page is a filled navy button (was a faint tint). Below 640px it collapses to Previous, "Page x of y", Next. 44px on touch, chevrons on prev/next, `pageAriaLabel` / `pageOfLabel` for translation, field focus and hover shared with Select.
- **Tabs**: 44px, selected is semibold with a 3px bar, hover has a background, long labels truncate with a title, strip scrolls and keeps the selected tab in view.
- **Avatar / AvatarGroup**: `tone="auto"`, `avatarToneIndex`, `AVATAR_TONES`. Default look unchanged. "+N" bubble now full-contrast.
- **Breadcrumbs**: truncating crumbs with titles; trails longer than three collapse to Home, ..., parent, current on phones with a button to expand; 44px targets on touch; chevrons no longer faint.
- **PageHeader**: title steps down on phones, wraps long words, actions wrap.
- **ErrorState**: new `offline` variant (polite status, not alert). Plain copy per variant: "We can't find that page", "You don't have access to this", "We hit a problem on our side / Your work is safe", "You're offline. Your work is saved here and will sync when you're back." Each says what to do. `icon` accepts a node. 44px buttons.
- **EmptyState**: `icon` is a Material Symbols name or any node; `art={false}` for tight places; title is a heading size, wraps; buttons 44px on touch.
- **Card**: `selected` (border + inset bar), hoverable + `onClick` becomes a keyboard button with focus ring and 1px press; padding steps down on phones.
- **Skeleton / SkeletonList / Spinner**: skeleton slightly stronger (25%); `SkeletonList label` shows a spinner with words; Spinner track is solid grey so the whole ring reads, `tone` brand / inverse / current for dark surfaces, stops for reduced motion.
- **AppHeader**: `leading` slot before the logo, `center` slot (max-w-md on desktop, search icon button opening a full-width panel on phones, Escape closes), shared `focusRing` everywhere (old faint ring removed), current link has tint plus 3px bar, 44px touch, tighter 360px gaps, dropdown and sheet enter via `motion.ts`.
- **TopNav**: shared motion, inset focus ring, bottom border, tighter phone padding, active item semibold brand.
- **Calendar**: 44px day and nav cells on touch (7 x 44 = 308px fits 360), months stack on phones, weekday headers 14px, range reads as one continuous band with rounded ends, today has a 2px ring.
- **DatePicker / DateRangePicker**: field focus uses the highlighter style (`fieldFocusWithin`), 16px text on phones, 44px controls on touch, presets stack on phones.
- **TimePicker / TimezoneSelect**: 44px fields and options on touch, 16px text on phones, 14px hints and group labels, full zone name in `title`.
- **ColorSwatchPicker**: 44px hit area on touch, stronger selected ring, darker swatch border, hex field 40-44px.
- **DangerZone** (new, `src/components/DangerZone.tsx`): labelled section, left bar, danger heading and one danger button. **Alert** gains `tone` as alias of `variant` for inline notices.

## Deferred
- Table: virtualised rows, column resize, row-level swipe actions.
- Pagination: jump-to-page input.
- Calendar: "Today" shortcut button, week numbers.
- Avatar xs initials stay 12px (decorative, name is the accessible label).
- AppHeader dropdown uses its own panel; moving it to the shared Popover (agent 2) is a follow-up.
- Illustrations are one geometry; per-variant scenes need design time.
- No browser check was done (lead reviews visually); 360px behaviour is class-level and unit-tested only.
