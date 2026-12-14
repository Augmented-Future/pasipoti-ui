# Standard brief for migrating one app onto @pasipoti/ui

Read first, in order: `docs/DESIGN_PRINCIPLES.md` (binding), `docs/ADOPTION_GUIDE.md` (reuse first), `docs/craft/FORMS.md`, `OVERLAYS.md`, `DATA.md`, `docs/KIT_BACKLOG.md`, `README.md`, and the playground sections in `playground/sections/*.tsx` as usage examples (SignatureSection: Stamp, SuccessState, Perforation).

## Definition of done ("100%")

An app is finished only when ALL of these hold. The lead re-checks them independently.

1. **Kit current.** Latest kit tarball in `vendor/`, old tarballs deleted, `package.json` and lockfile(s) in sync, kit CSS `@source` line present, `ToastProvider` mounted, token CSS copies refreshed from the monorepo root files if the app vendors them.
2. **Coverage script clean under `--strict`.** Run `node D:\learnershood\repos\pasipoti-ui\tools\check-ds-coverage.mjs <app> --strict`: it must exit 0 (raw 0, banned 0, foreign 0, no `window.confirm/alert/prompt` calls, kit tarball is the NEWEST kit). It also reports raw status colours and `kit-gap` comments: drive status colours to 0 with semantic classes (surface-success-subtle/fg-success, warning, danger, info) and remove every `kit-gap` workaround the newest kit now covers.
   Older wording: `node D:\learnershood\repos\pasipoti-ui\tools\check-ds-coverage.mjs <app>`: raw elements 0, banned classes 0, foreign UI imports 0, coverage 100%. Every `ds-exception` is specific and truly necessary (hidden file inputs, canvas/contenteditable engines, third-party embeds); target under 10 per app, never a blanket excuse.
3. **Icons.** Import icons from `@pasipoti/ui` (curated set) or `@pasipoti/ui/icons` (the full lucide set re-exported by the kit). No direct `lucide-react`, `react-icons`, `@mui/icons-material` imports.
4. **No leftovers.** No local `ui/Button|Input|Select|Modal|Card|...` wrappers, adapters or style helpers; no dead components; unused UI libraries (MUI, emotion, react-icons, radix/shadcn primitives, react-select, headless UI, toast libs, etc.) removed from `package.json` once their import count is zero. No `!`-important overrides of kit styling, no raw hex/gray/blue classes, no `window.confirm/alert`.
5. **Kit used the kit's way.** AppHeader for the top bar (slots: leading, center, actions, orgSwitcher, productSwitcher, userMenu) where the app has one; SearchInput for search; Table/Pagination/Tabs/DropdownMenu/Modal/ConfirmDialog/Toast/Alert/EmptyState/ErrorState/SkeletonList instead of hand-made equivalents; toast.undo for reversible actions, ConfirmDialog with `itemName` for permanent ones.
6. **Human-centred checks.** Finished enrol/pay/submit/complete moments use `SuccessState` (Stamp) with plain words; loading states labelled and visible; errors say what happened and how to fix; nothing important faint; touch targets/phone layout inherited from the kit and not overridden.
7. **Green.** App typecheck, unit tests and production build pass. Tests are updated to the kit's roles/labels, never deleted to pass.
8. **Honest report.** Coverage before/after, what was deleted, kit gaps, behaviour to verify in a browser.

## Method

- Work in stages and keep the build green after each stage: (1) install kit, (2) delete wrappers and replace imports, (3) shell/header/search, (4) forms and controls by frequency, (5) overlays/messages/tables, (6) icons, (7) dead code and dependency removal, (8) tests/build.
- Preserve ALL behaviour, routing, i18n keys and API calls. Where an app has its own i18n mechanism keep it; pass translated strings into kit props.
- A kit gap is NEVER filled by building a generic component in the app. List it in the report (what, where) and keep the smallest local workaround with a `// kit-gap: <what>` comment so it can be removed later; the lead feeds `docs/KIT_BACKLOG.md`.
- Do not modify `D:\learnershood\repos\pasipoti-ui`. No git write commands (the owner reviews diffs before any commit). No dev servers, no Chrome tools; the lead verifies visually.
- Other agents work on other apps concurrently (never more than 3 agents in total): only edit your own app directory.
- If installing fails because of a private registry token, extract the tarball into `node_modules/@pasipoti/ui` for local verification and say so; never print token values.
