# Craft notes: kit backlog items 1 to 9 (2026-12-07)

Why: real app migrations (Calendar, Contacts) rebuilt these by hand. Apps must not own their own versions, so the kit now covers them.

- **Button asChild / href / as:** a link that looks like a Button was copied by hand five times. The child element is rendered, not wrapped, so a router Link keeps its semantics. Disabled links use aria-disabled (anchors have no disabled attribute), leave the tab order and swallow the click.
- **ghost-danger:** "Remove" next to a field must be quiet but unmistakably destructive: red text, no fill, red-tint hover. Not for the final confirm step (that stays `danger`).
- **Calendar:** `onMonthChange` lets apps load a month's events; `today` fixes wrong "today" near midnight in another time zone; `dayTitle` is also in the accessible name so the alternate-calendar information is not mouse-only; `renderDayExtra` is decorative (aria-hidden). Compact keeps 44px cells on touch.
- **Popover:** padding and width were being cancelled with `-m-4` wrappers. Default max width is 32rem (was 24rem) and still clamped to the viewport. `autoFocus={false}` is for previews that must not steal focus (focus is not returned either unless the person moved into the panel).
- **wrapperClassName:** same rule as Input: a width class replaces `w-full`.
- **Combobox multiple:** chips, not a growing text field, so the picked list is visible and each item has a 44px remove target on touch. List stays open so adding five guests is five taps.
- **Checkbox colour:** the colour is data from the caller (a calendar's colour). It goes in a CSS variable, never a class. The tick contrast is computed so a yellow calendar does not get an invisible white tick.
- **FileButton:** compact alternative to the drop zone; on phones a drop zone is the wrong metaphor. It is a Button, so loading keeps colour and label.
- **Table cards:** a phone-only column (Contacts' phone) is real data. Cards show every column; the table layout keeps hiding it.

All strings are props with English defaults. Long-text tests added for Button link, Calendar dayTitle, Combobox chips, Checkbox label, FileButton label and Table card values.
