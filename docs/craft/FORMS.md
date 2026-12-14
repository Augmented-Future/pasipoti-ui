# Craft pass 1: forms and inputs

Scope: Button, Input, Textarea, Select, SearchInput, Checkbox, Radio, Switch, FormField, Combobox, Chip, ChipInput, FileUpload, Badge. All existing 0.3.0 props still work. No raw hex, no new dependencies, motion only 150ms ease-out (`motion.ts` family), every transition is off under reduced motion.

## The one Pasipoti detail for this group: the tick that draws itself

Checkbox (and the on-state of Switch) answer a tap the way a person ticks a box on paper: the Checkbox tick is drawn in 150ms (stroke-dashoffset, `pathLength=1`), after the box fills (75ms delay). Unchecking is instant, nobody waits to un-tick. It sits next to the Stamp: the stamp is the ceremony for finishing something, the tick is the quiet "recorded" for a small choice. It earns its place because it is the visible confirmation of the most common form action, and it costs one CSS transition. Reduced motion: it simply appears. The Radio dot grows from the ring with the same timing, and the Switch thumb stretches 3px under a finger. Same family, three controls, nothing decorative. Fields keep the existing yellow highlighter halo.

## Shared fixes (every field)

- **Touch:** field text 16px on `pointer-coarse:` (was missing on Textarea, Select, Combobox, ChipInput); heights 48px; checkbox/radio 24px; switch 48x28; every small control (clear, remove, file remove, chip remove, bare checkbox, link) gets a 44px tap area through an `::after`, so layout does not change.
- **Long text (Kinyarwanda/French):** labels `leading-5 break-words` (were `leading-none`, which collapses wrapped lines); errors/hints `items-start` with the icon pinned to the first line; wrappers `min-w-0`; Button heights are `min-h-*` plus padding (they grow to two lines instead of clipping); Chip, FileUpload names, Combobox options, Select value truncate with `title`.
- **Wrapper width:** new `wrapperClassName` on Input, Select, Textarea, Combobox, ChipInput. `fieldWrapperClasses()` (in FormField.tsx) drops `w-full` when you pass a width class, so `w-48` is not swallowed.
- **Motion/states:** all hover/focus/press use the 150ms ease-out family; hover darkens borders (`fieldHover`), pressed has its own colour (Button `-press` tokens, checkbox, switch, radio).

## By component

**Button.** New `variant="link"`: inline text, `text-fg-brand`, underline fades in on hover, no height, 44px tap area on touch via `::after`, ordinary line height in a sentence. New `size="icon"`: square 40px, 44px on touch, dev warning when no accessible name. Loading no longer jumps: spinner replaces the leading (or trailing) icon, or sits in the left padding with the label shifted by half its footprint; same colour, same label, never greyed out. Pressed colours for primary/secondary/ghost/accent/link. Principles: visible and obvious (loading), language-proof (min-h), touch first. Deferred: danger has no `-press` token (reuses hover); an `fullWidth` prop.

**Input.** `leadingIcon` (16px, `text-icon-subtle`, turns `icon-brand` on focus, disabled-muted, field padding adjusted), `wrapperClassName`, tabular numbers for number/tel. Deferred: a `success` state; trailing slot.

**Textarea.** 16px on touch, hover border, shared transition, counter in tabular numbers that turns warning at 90% and danger at the limit (never colour alone: the numbers are the message). `wrapperClassName`.

**Select.** `emptyLabel` (real option, value `''`, wins over `placeholder`), optgroups via `option.group`, `title`, `aria-required` (also derived from `required`), `wrapperClassName`, 16px on touch, truncated value, muted text only for a bare placeholder, chevron uses icon tokens. Deferred: custom-styled popup (native select kept on purpose: best on cheap Androids).

**SearchInput.** `loading` (spinner replaces the magnifier, announced as "Searching…", `loadingText` prop), clear button 44px tap area, shared focus ring and press state.

**Checkbox.** Self-drawing tick, hover/pressed/checked-hover colours, 24px on touch, bare mode 44px hit area, wrap-safe label and description, error message icon on first line. **Radio.** Dot grows from ring, 24px on touch, disabled-checked now muted, wrap-safe. **Switch.** Soft physical thumb (stretches when pressed), tick in the thumb when on (state is not colour alone), off thumb is dark so it reads against the track, disabled is muted not faded, 48x28 on touch with 44px hit area, label is a real `<label for>`, `aria-labelledby` and `aria-describedby` accepted from outside (merged with its own description). Fixed an asymmetry: on-position thumb had 0px right gap versus 2px left.

**FormField.** 20px label line, wrap-safe, error icon pinned to the first line, `fieldWrapperClasses` helper.

**Combobox.** 16px on touch, hover + shared transition, 44px option rows on touch, truncated options with tooltips, popup enters with the `pop` motion, spinner in the field while loading (not only inside the popup).

**Chip.** Remove button: 44px tap area, hover wash uses the chip's own colour (the old neutral wash made the X invisible on selected chips), small chips become 32px/14px on touch, selected filter chip shows a tick, label truncates with tooltip, `min-w-0`.

**ChipInput.** `commitOnSpace` (default off), `editable` (default on): double-click or Enter on a focused chip edits it in place (Enter/blur saves, Escape cancels, empty removes, duplicate merges), Delete/Backspace on a focused chip removes it, `editLabel` string prop; invalid chips carry an icon, not red alone; same highlighter focus as every field (it had a heavy 2px ring); 16px on touch.

**FileUpload.** Drag line hidden on touch (the button leads), hint/error/progress text 14px, "Uploading… 40%" in words (`uploadingText` prop), thicker progress bar, tick on done files, file names truncate with tooltip, 44px remove tap area.

**Badge.** 12px floor (was 11px), wraps instead of overflowing, tabular numbers.

## Words
Defaults kept plain: "Browse files", "Searching…", "Uploading… 40%", "Remove <name>", "Clear search", "No results", "Edit <value>". Error text is the caller's; guidance for them: say what happened and how to fix it ("Enter a number that starts with 250, without +").

## Deferred / needs owner
- `Button size="icon"` is 44px on touch per brief; other sizes go to 48px.
- Not browser-checked (lead reviews): Button no-icon loading shift on `sm`, Switch pressed thumb offsets on touch, link `::after` tap area inside long paragraphs.
- Radio and Checkbox error borders are red plus message plus icon; no shake or other motion on error by choice.
