# Kit backlog (gaps found by real app migrations)

Rule: apps never grow their own version of these. They are fixed here, then the apps adopt the fix. Source in brackets. Updated 2026-12-07 (0.3.7 round).

## Open

Truly unfinished (not in 0.3.7). New gaps from migrations go here.

| What | Source | Note |
|---|---|---|
| Toast: `undoLast()` and several actions on one toast | Mail (keeps a bridge) | `undo` and `update` exist; the rest is not built |
| Docked non-modal panel (compose-style, bottom-right) | Mail compose | needs a focus and stacking design (not a Modal, not a Drawer) |
| Hover card | Mail settings | needs a touch answer first: hover does not exist on a phone |
| Class-based colour swatches (no inline colour) | Mail settings | Checkbox/ColorInput take a CSS colour; a class-token swatch set is still missing |
| Picture-tile radio (image in the tile) | Mail settings | `Radio variant="card"` exists, with no picture slot yet |
| DangerZone that holds content (a form inside) | Mail settings | DangerZone takes actions only |
| Row primitive with hover actions | Mail rows | `ListRow` has `action`; hover-reveal needs a touch-safe answer (always visible on touch) |
| Combobox free-text value (not just "create") | Admin | |
| `Section` as a card / anchor container | Schools | |
| PageHeader `eyebrow` | Schools | **Owner decision:** eyebrow labels are listed as an anti-pattern in DESIGN_PRINCIPLES. Proposal: decline. |

## Done in 0.3.7

| # | What was added | API |
|---|---|---|
| 1 | PromptDialog (replaces `window.prompt`) | `<PromptDialog open title label initialValue placeholder hint validate onSubmit onClose confirmLabel cancelLabel closeLabel requiredText errorText />`. Modal + Input, focus and selection in the field, Enter submits, Esc cancels, error under the field (kept text, `aria-invalid`), `onSubmit` may return a promise (button shows loading, a failure keeps the dialog open). Imperative, no provider, works outside React: `const answer = await prompt({ title, label, ... })` resolves the text or `null`. `usePrompt()` returns the same function. |
| 2 | Vertical Tabs, selectable ListRow | `<Tabs orientation="vertical">` (Up/Down/Home/End, `aria-orientation`, a bar on the right edge plus a tint plus bold for the selected tab, long labels wrap). `<ListRow selected onClick />` renders a 44px button for the text area (action stays separate), `asChild` takes one child (router `Link`) as the clickable area; `aria-current` plus a visible bar, tint and tick plus spoken "Selected" (`selectedLabel`), `disabled`. |
| 3 | Table detail rows, total row, print | `renderExpanded(row, i)`, `expandedKeys`, `onToggleExpand(key, expanded, row)` (uncontrolled when `expandedKeys` is omitted), toggle button per row with `aria-expanded` and `aria-controls`, `expandLabel`/`collapseLabel`/`expandColumnLabel`. `footer={{ [columnKey]: node }}` renders a `tfoot` row (tabular figures, semibold, heavier top rule; cards layout shows only filled cells). Column `printHidden` adds `print:hidden` to header, cells and footer. Works with `selectable`, `hideBelow`, `mobileLayout="cards"`. |
| 4 | Button inverse, align, tenant secondary | `variant="inverse"` (light fill, dark text, light focus ring without the navy offset gap; links and disabled covered). `align="start"` left-aligns the label (full-width list buttons). `accentColor` on `variant="secondary"` colours border and text; `accentTextColor` overrides the text. |
| 5 | ColorInput | `<ColorInput label value defaultValue onChange alpha live hint error pickerLabel invalidText previewLabel />`: preview swatch (checker behind, so transparency shows), browser picker, hex text field. Accepts `#rgb`/`#rrggbb`; with `alpha` also `#rgba`/`#rrggbbaa`/`rgb()`/`rgba()`. `onChange` only gets valid colours; invalid text stays and is explained. Picker fires once when finished, or on every move with `live`. The picker keeps existing alpha. `parseColor(text, alpha)` is exported. `ColorSwatchPicker custom` (and `customAlpha`) adds it under the swatches. |
| 6 | MentionTextarea | `<MentionTextarea label mentions={[{value,label,description}]} onMentionSelect onMentionQuery loading trigger insertText listboxLabel resultsLabel emptyText loadingText />`. Textarea with `role="combobox"`, popup uses Combobox's listbox (`aria-activedescendant`), Up/Down, Enter or Tab insert, Esc closes only the list, e-mail addresses do not open it. Async: `onMentionQuery(text)` and pass results back in `mentions` (then no local filtering). Controlled or uncontrolled (the text goes in through a real input event). `findMention` exported. |
| 7 | ContextMenu from code | `ref.current.openAt(x, y)` / `.close()` (type `ContextMenuHandle`), or controlled `position={{x,y}|null}` with `onPositionClose`. Right-click, long-press and the keyboard keys still work. |
| 8 | AppHeader badges and partner nav | Link `badge` (number; 0 hides; 99+ cap) or `true` (dot), `badgeLabel` override; spoken as the link name "Inbox, 3 unread" (`unreadLabel(n)`, `newLabel` on the header for other languages). Groups and "More" show a dot when a child has a badge. `partnerNav` (own landmark, divider, never folded into More, own heading in the phone menu, `partnerNavLabel`) and `navExtra` node after the nav. |
| 9 | Avatar, SegmentedControl, Breadcrumbs, Select, FileUpload, Slider | Avatar: `shape="square"` (rounded square), size `2xl` (128px), `objectPosition`. SegmentedControl: option `count` (pill, spoken "Open, 3"; 0 shown). Breadcrumbs: `linkAs` (receives `to`). Select: `searchable` (type to filter, combobox/listbox, `noResultsText`, hidden input for `name`; `ref` is the text input in this mode; groups flat) and `autoFocus` (also native). FileUpload: omit `files` and it keeps its own list with remove buttons (single mode replaces). Slider: `hideLabel` (screen-reader-only label, value hidden unless `showValue`). |

## Done earlier (items 1 to 9 of the first round, 2026-12-07)

| # | What was added | API |
|---|---|---|
| 1 | Button as a link | `<Button asChild><Link to="/x">Open</Link></Button>` (single child keeps its own props, gets the Button classes, icons and spinner go inside it; refs and className merged), or `href` (renders an `<a>`), or `as={Component}`. No role="button". Disabled or loading links are `aria-disabled`, out of the tab order, click blocked. Works with every variant/size incl. `size="icon"` (needs aria-label) and the pointer-coarse sizes. |
| 2 | Calendar | `onMonthChange(month)` (gets `yyyy-mm-01`), `hideNav`, `compact` (32px cells; 44px on touch), `renderDayExtra(iso, {selected, disabled, today})` marker under the number, `dayTitle(iso)` tooltip (also part of the day's accessible name), `today` (ISO date, timezone-aware "today") |
| 3 | Popover | `padding` ('none' | 'sm' | 'md', default md), `width`, `maxWidth` (number = px or CSS length, always clamped to the screen), default max width now 32rem, `autoFocus` (default true; false does not move or steal focus) |
| 4 | Ghost danger | `<Button variant="ghost-danger">`: red text, transparent, red-tint hover, same focus ring, disabled state |
| 5 | wrapperClassName | DatePicker, DateRangePicker, TimePicker, TimezoneSelect, via `fieldWrapperClasses` (a width class replaces `w-full`). `className` still lands on the wrapper as before. |
| 6 | Combobox multi-add | `multiple`, `values`, `onValuesChange(values, options)`, `allowCreate` (Enter or the Add row adds the typed text as a value), `onInputChange` async search, chips are the kit Chip (removable, truncating), Backspace on empty removes the last, chosen options leave the list, screen-reader announcement (`addedLabel`/`removedLabel`), `removeLabel`, `chipsLabel`. Works controlled or uncontrolled. |
| 7 | Checkbox colour | `color` (any CSS colour, set as the `--cb-color` variable, no colour class). Tick turns dark on light fills and white on dark ones; an unreadable value (`var()`, name) gets a white tick with a dark outline. |
| 8 | FileButton | `import { FileButton } from '@pasipoti/ui'` (needs the line in index.ts): `accept`, `multiple`, `onFiles(File[])`, `onReject(File[])` (files not matching `accept`), `loading`, `capture`, all Button props (variants, sizes, icon with aria-label). Hidden input inside; value reset so the same file can be re-chosen. |
| 9 | Table cards | In `mobileLayout="cards"`, columns with `hideBelow` show below 640px as label/value lines (label from `mobileLabel` or a string header); between 640px and the breakpoint the table layout still hides them. |

Items 17, 18, 19, 21 to 24 and 30 to 35 of the later migration reports: the ones in the table above are done in 0.3.7; 17 and 19 were done in 0.3.5 (AppHeader single centre instance, `icon-sm`); 18 (`undoLast`, multi-action), 21, 22 and the DangerZone content part are in Open.
| 36 | **Searchable menu** with detail lines and groups (command-palette style, for assignee/macro/status pickers); **Kbd** (keyboard key hint); **ErrorState link action** | Helpdesk | Helpdesk |
| 37 | **On-media tone** for Toolbar/Button (white controls over video); **Stepper**; **Radio card grid layout** (`columns`); **Avatar src null** accepted; AppHeader height option (56px) | Show | Show |
| 38 | **Card ref** (forwardRef); **Table row-level selection disabling**; **Modal/Drawer `description`**; **Tabs count** | CRM | CRM |
| 39 | **Table client-side sort** helper/prop; **open-row highlight**; **Checkbox className to wrapper**; **ColorInput clearable**; **Select data-testid forwarding**; **chart series tokens** (`--pds-chart-1..8`, colour-blind-safe) in the root token files | NetView | NetView |
| 40 | **RadioGroup clear choice** option; **single date-time picker** (date + time in one field); progress for non-question steps | Forms | Forms |

## Done in 0.3.1
Button `link` variant and `size="icon"`, `wrapperClassName` on Input/Select/Textarea/Combobox/ChipInput, Select `emptyLabel`/optgroups, Switch aria props, Modal `size`/`zIndex`, Popover `anchorPoint`, Toast `undo`/`update`, AppHeader `leading` and `center`, DangerZone, ErrorState offline variant.

## Done in 0.3.3
`Radio variant="card"`, `FileUpload capture`, `Chip count`, icons Pause/Volume2/Flag/Maximize2/Minimize2/EyeOff, `Button accentColor`/`accentTextColor` (tenant brand colour, readable label chosen automatically), `PasswordInput` (show/hide toggle) with `Input trailingSlot`, `@pasipoti/ui/icons` (the full lucide set re-exported from the kit).

## Done in 0.3.4
`Section`, `List`/`ListRow`, `StatCard`, `FocusPanel`, `FilterBar` (controlled, router-agnostic), `ProgressBar` (labelled in words), `Accordion`, `Modal closeDisabled`, `Button fullWidth`, `Avatar xl`. New playground tab: Patterns.

## Done in 0.3.5
`AppHeader` centre slot renders ONE instance (fixes duplicate input ids and the "/" shortcut hitting a hidden copy), `Accordion` controlled (`open`/`onOpenChange`), `FileButton openerRef` (`open()` from another control), `Button size="icon-sm"` (28px visible, 44px tap area), `EmptyState actions` (any elements), imperative `toast` (callable outside React once a `ToastProvider` is mounted).

## Done in 0.3.6
`Slider` (labelled native range, value always shown, 24/32px thumb), `ProgressBar` is named by its visible label (aria-labelledby). NOTE: 0.3.4 shipped WITHOUT `toast` (imperative) and `EmptyState actions` (both 0.3.5) and without `Slider` (0.3.6): apps on older tarballs keep workarounds until the final sweep moves every app to the newest kit.

## Done in 0.3.8 (bug fixes found by app migrations)
- **Icon-font bug:** Table sort arrows and swipe hint, Breadcrumbs separators and EmptyState string icons used Material Symbols ligatures although the kit never loads that font (they would render as words like `arrow_upward`). They are now the kit's own SVG icons; EmptyState maps old Material names to SVG icons (unknown names fall back to an inbox). Apps on 0.3.7 or older that added a Material Symbols font link as a workaround can remove it.
- **PromptDialog:** a thrown `Error`'s message is shown as the reason ("A folder named Reports already exists") and the dialog now closes itself when `onSubmit` succeeds, as documented.

## Open (from Vault, as of 0.3.8)
Table row-level props (drag, double-click), Card as a button that can hold other buttons, docked non-modal side panel.

## Open (final sweep, 2026-12-10)

Gaps reported by the last migrations (Wave 4 and the final sweep). Apps keep a `// kit-gap:` comment at each place until the kit has it.

| What | Source | Note |
|---|---|---|
| Table client-side sort (helper or prop) | NetView, others | already listed as item 39; still open |
| Chart series tokens `--pds-chart-1..8` (colour-blind-safe) in the root token files | NetView | apps keep fixed palettes |
| Dropdown menu entry with `href` (a real link item) | final sweep | apps wrap links by hand |
| Picture-tile radio (image card choice) | final sweep | `Radio variant="card"` has no image slot |
| Searchable action menu with detail lines and groups | Helpdesk | item 36 |
| `Kbd` (keyboard key hint) | Helpdesk | item 36 |
| Imperative `confirm()` (promise-based, like `prompt()`) | final sweep | needed outside React components |
| Extra-large Button | landing pages | hero CTA beyond `h-12` |
| Second mention trigger (`+`, matching e-mail) | Mail | |
| Page-level progress bar (top of page, route loading) | final sweep | |
| Phone bottom tab bar | People | People dropped its tab bar and folded items into the AppHeader menu |
| Avatar portrait sizes | final sweep | |
| Button on-media tone (white controls over video/images) | Show | item 37 |
| Stepper | Show | item 37 |
| Mail label palette: 27 raw status classes in `labelColors.ts` | Mail | owner decision pending: accept as a kit gap or collapse onto 6 semantic tones |
| StatCard link/tone, AppHeader group titles, Table row groups/colspan | People | |

## Pending release 0.3.9 (found in the browser pass, 2026-12-10)
- **StatCard**: long amounts ("RWF 7,050,000") broke in the middle of the number at narrow card widths (seen in CRM and Admin). Source fixed in `src/components/StatCard.tsx` (long values step down to text-h3, no mid-number break). NOT yet packed: needs a 0.3.9 tarball and each app re-vendored.
- **Dev kit** (`dev/`): not part of the published package; apps import it by relative path.
