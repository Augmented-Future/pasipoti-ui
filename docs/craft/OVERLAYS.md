# Craft pass 2: overlays, messages, menus

Group: Modal, Drawer, Popover, Tooltip, ConfirmDialog, Toast, Alert, DropdownMenu/ContextMenu (Menu), SegmentedControl, Toolbar.
Person for all of them: a learner, teacher or parent on a mid-range Android phone, one-handed, in sunlight, in English, French or Kinyarwanda (about 30% longer).

## Shared decisions

- **Phones get sheets.** Below 640px a Modal and a Menu panel become bottom sheets: full width, rounded top corners, slide up, visible handle. Principle: touch first, thumb reach. Desktop is unchanged (centred, pop).
- **Entrances via `motion.ts`** (`pop`, `slide-up`, `slide-left/right`); reduced motion plays none. Leaving is instant.
- **Navy scrim** (`bg-surface-brand/50`) instead of black; shadows only via `shadow-raised/overlay`.
- **Stacking by token**: Modal and Drawer use `z-modal` (400); Popover, Tooltip, Menu and Toast use `z-toast` (500) so a menu opened inside a modal is not hidden behind it. Modal/Drawer/ConfirmDialog take `zIndex` to stack deliberately.
- **Long text** wraps (`min-w-0 break-words`) and keeps the full text in a `title`. Nothing important is truncated with an ellipsis.
- **Touch targets** 44px on `pointer-coarse:` for every close, dismiss, menu item, segment and toolbar button.
- **Nothing faint**: Alert and Toast descriptions are `text-fg` (were `text-fg-subtle` on a tinted fill); selected segment and toggle show a brand ring plus brand text, not only a lighter fill.

## Per component

**Modal** Bottom sheet on phones, `size` sm/md/lg/xl/full (no more `max-w-xl!`), `className` for the panel, `zIndex`, long titles wrap with tooltip, footer buttons stack full width on phones with the primary on top, safe-area padding, `100dvh` limits. Exports shared `DialogHeader`, `SCRIM`, `isPhoneWidth`. Deferred: drag-to-dismiss on the sheet (the handle is visual only; gestures must never be the only way to close, so Close and Esc stay).

**Drawer** Same sizes, `zIndex`, `slide-left/right` entrance matching its side, wrapped titles, shared header and footer.

**Popover** `anchorPoint={{x,y}}` for event popovers (anchorRef now optional); flips above/below and clamps inside the viewport so it never leaves a 360px screen; focus returns to the previous element in point mode. Deferred: arrow pointing to the anchor.

**Tooltip** Text is now 14px (was 12px), wraps, is clamped inside the screen, enters with `pop`. Position and entrance sit on separate elements so the centring transform is not overwritten. Deferred: long-press tooltips on touch (focus-triggered only).

**ConfirmDialog** New props `itemName`, `closeLabel`, `reversible`, `confirmText`, `confirmTextLabel`, `errorText`, `zIndex`. `title` is now optional: danger + `itemName` gives "Delete {itemName}?" with a message saying it is removed and whether it can be undone (default: cannot). `confirmText` is the DangerZone pattern: type the exact text to enable Confirm (Enter confirms; 16px field on phones). A failing `onConfirm` keeps the dialog open with a plain message and nothing lost (it used to leave an unhandled rejection). Principle: calm and forgiving, words that help. Guidance: for reversible deletes prefer `toast.undo` over this dialog.

**Toast** New `toast.undo({title,onUndo,duration,undoLabel})` returning the id, `toast.update(id,patch)`, `id` option on every call that replaces the toast in place and restarts its timer (repeated actions do not stack), `dismiss(id)` as before. Phones: full width along the bottom, safe-area aware, slide-up. Success toasts carry the signature detail below. Error copy guidance: say what happened and how to fix it ("Could not save your answer. You are offline; it will send when you are back online"), never "Something went wrong". Deferred: swipe to dismiss, stacking collapse.

**Alert** Wraps long text, readable body colour, wrapping action row, 44px dismiss on touch.

**Menu** Bottom sheet with navy scrim and handle on phones (submenus stack as a second sheet), `pop` on desktop, items 40px (48px on touch, 48px and 16px text in sheets) that wrap long labels and keep a `title`, pressed state, shortcut hints hidden on touch and no longer faint. Deferred: swipe-down to close the sheet.

**SegmentedControl** Concentric radii (outer 10px, 4px padding, inner 6px), selected = raised + brand text + brand ring, hover and pressed states, labels wrap, `max-w-full`, 44px segments on touch.

**Toolbar** Roving tabindex is now React state with a registry, so items added after mount join the order and removing the active item falls back to the first. Buttons are 44px on touch; toggles show a ring when pressed.

## The one distinctive Pasipoti detail

Two, each earning its place:

1. **Stamp-tick in the success Toast.** A small tilted (-6deg) ring and tick that draw themselves in about 350ms, the toast-sized sibling of the big Stamp. It is the only celebratory motion in this group; every other overlay is quiet. Reduced motion: drawn already.
2. **Undo toast with a countdown bar.** The bar shrinks over the undo window and pauses while hovered or focused, so people can see exactly how long they have. Replaces "Are you sure?" for reversible actions.

## Owner decisions

- Confirm that `z-toast` for menus/popovers/tooltips (so they work inside modals) is acceptable versus adding a `z-popover` token above `z-modal` in the tokens file.
- Default danger message says "cannot be undone"; confirm that is the safest default.
