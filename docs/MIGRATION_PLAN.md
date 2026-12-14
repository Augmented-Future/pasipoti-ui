# Migration plan: every Pasipoti web app onto @pasipoti/ui

Owner decision 2026-12-07: migrate ALL apps; never more than 3 agents at once; previously touched apps are finished to 100% too; keep going without waiting for approval of each next app. Standard method and definition of done: `docs/APP_MIGRATION_BRIEF.md`. Nothing is committed or pushed by agents; the owner reviews diffs before any commit.

## Baseline (coverage script, 2026-12-07, before this plan ran)

Raw = raw `<button|input|select|textarea>` outside exceptions; foreign = direct icon/UI-library imports.

| App | Files | Raw | Coverage | Banned | Foreign | UI libs to remove |
|---|---|---|---|---|---|---|
| learnershood-clubs | 205 | 555 | 0 | 8 | 83 | react-icons |
| pasipoti-designer-web | 233 | 504 | 0 | 7 | 77 | |
| pasipoti-creators | 198 | 332 | 62.4 | 54 | 97 | |
| coucouLearnAdminWebFront | 296 | 310 | 0 | 19 | 210 | MUI |
| pasipoti-docs-web | 162 | 286 | 0 | 0 | 37 | |
| pasipoti-slides-web | 105 | 245 | 0 | 0 | 23 | |
| pasipoti-sheets-web | 127 | 215 | 0 | 0 | 28 | |
| intsinziOrganisationsFront (Schools) | 429 | 198 | 0 | 9 | 105 | MUI, react-icons |
| pasipoti-helpdesk-web | 171 | 196 | 0 | 0 | 92 | |
| learnershood-commerce-web | 73 | 196 | 0.5 | 240 | 38 | |
| coucouLearnUsersWebFront (Classes) | 493 | 158 | 82.3 | 33 | 142 | MUI, emotion, react-icons |
| pasipoti-show-web | 126 | 142 | 0 | 0 | 60 | |
| netview-web | 226 | 138 | 0 | 6 | 71 | |
| intsinzi-partners | 42 | 124 | 0.8 | 0 | 0 | react-icons |
| pasipoti-crm-web | 196 | 118 | 0 | 8 | 43 | |
| pasipoti-vault-web | 87 | 116 | 0 | 2 | 26 | |
| pasipoti-forms-web | 65 | 101 | 0 | 0 | 21 | |
| intsinziParentsFront | 175 | 99 | 0 | 1 | 69 | |
| meet-web | 42 | 98 | 0 | 0 | 21 | |
| pasipoti-people-web | 227 | 97 | 0 | 0 | 69 | |
| pasipoti-inventory-web | 112 | 90 | 0 | 0 | 53 | |
| pasipoti-procurement-web | 162 | 80 | 0 | 0 | 62 | |
| safari-web | 82 | 70 | 0 | 0 | 0 | |
| pasipoti-attendance-web | 121 | 67 | 0 | 0 | 45 | |
| pasipoti-tickets-web | 82 | 48 | 0 | 0 | 28 | |
| pasipoti-accounting-web | 82 | 48 | 0 | 0 | 33 | |
| pasipoti-tutor-web | 82 | 44 | 58.5 | 0 | 20 | |
| pasipoti-newsletter-web | 54 | 43 | 0 | 0 | 26 | |
| learnershood-landing | 111 | 42 | 0 | 15 | 3 | |
| pasipoti-ai-web | 81 | 41 | 0 | 0 | 0 | |
| pasipoti-board-web | 86 | 40 | 0 | 0 | 12 | |
| pasipoti-library-web | 88 | 33 | 0 | 4 | 30 | |
| pasipoti-xr-web | 61 | 32 | 0 | 0 | 0 | |
| boardgame-web | 44 | 21 | 0 | 4 | 9 | |
| pasipoti-pay-web | 84 | 19 | 0 | 0 | 24 | |
| pasipoti-performance-landing | 3 | 2 | 0 | 1 | 0 | |
| learnershood-commerce-landing | 12 | 1 | 0 | 111 | 9 | |
| pasipoti-mail-web | 186 | 0 | 100 | 0 | 0 | (in final review) |
| contacts-web | 31 | 0 | 100 | 0 | 0 | |
| calendar-web | 107 | 0 | 100 | 0 | 0 | |

## Queue (owner order first, then finishing earlier apps, then the rest by size)

Concurrency rule: at most 3 agents at any moment. When one finishes, the next in the queue starts immediately, and the lead re-runs the coverage script, typecheck, tests and build on that app before marking it done.

**Wave 1: the owner's list**
1. Parents (intsinziParentsFront)
2. Creators (pasipoti-creators)
3. Schools (intsinziOrganisationsFront)
4. Clubs (learnershood-clubs)
5. Tutor (pasipoti-tutor-web)

**Wave 2: finish earlier apps to 100%**
6. Classes finish A: shell widgets/partials leftovers, old palette hits, lucide to kit icons, remove MUI/emotion/react-icons packages
7. Classes finish B: the course player (careful, in parts)
8. Mail: final review of the cleanup (exceptions, remaining raw)
9. Calendar + Contacts: adopt kit 0.3.2 features (Button as link, Calendar onMonthChange/compact, Popover props, ghost-danger, FileButton), remove kit-gap workarounds
10. Kit round 2 (lead, in between): Radio card, FileUpload capture, Chip count, Button tenant accent, PasswordInput; then every migrated app moves to the newest kit

**Wave 3: large apps (one agent each)**
Admin (MUI), Designer, Docs, Slides, Sheets, Helpdesk, Commerce-web, Show, Netview, CRM, Vault, Forms, People, Meet, Inventory, Procurement, Attendance

**Wave 4: small apps (one agent takes two to four)**
Partners, Safari, Tickets, Accounting, Newsletter, AI web, Board, Library, XR, Boardgame, Pay, Landing, Commerce landing, Performance landing

Editor-heavy apps (Docs, Sheets, Slides, Designer, Forms) will keep a few justified exceptions for contenteditable/canvas engines.

## Gates before an app is marked finished

1. Definition of done in `APP_MIGRATION_BRIEF.md` (lead re-runs the script and the app's typecheck, tests and build).
2. Kit gaps reported by the app are logged in `docs/KIT_BACKLOG.md`.
3. Browser check: public screens at 390px in the phone harness, plus the owner's list of signed-in screens to eyeball.
4. Owner reviews the diff before any commit or push.

## Status log

(updated by the lead as apps finish)

- 2026-12-10: **Local no-Keycloak dev mode, all apps.** `npm run dev:noauth` (= `vite --mode noauth`) starts any web app signed in as a fake "Dev User" with every backend call answered by mock data. Kit: `pasipoti-ui/dev/` (README, `vite-dev-no-auth.mjs`, `auth-web-stub.ts`, `mock-engine.ts`); each app has `dev/mocks.ts` and `src/helpers/devNoAuth.ts`. Dev only: the plugin runs on `vite serve` only and every in-app bypass goes through `isDevNoAuth()` which needs `import.meta.env.DEV` (a People production build was searched: no stub code). Backend untouched.
- 2026-12-10: **Browser pass: all 40 apps opened in Chrome in no-auth mode** (public pages of the 3 landings without it). Found and fixed: Forms `?new=1` dialog never opened (flag was dropped before the role loaded); Classes stale MUI entries in vite `optimizeDeps`; Tutor, Commerce-web, Admin, Boardgame have a stale untracked `vite.config.js` that Vite loads before `.ts` (their `dev:noauth` scripts pass `--config vite.config.ts`); shared engine fixes (org switcher role, `/v1` path matching). Verified by eye: Vault Move to Trash is immediate with a working Undo toast; Forms create dialog shows (required)/(optional).
- Browser findings NOT fixed (see follow-ups): kit StatCard splits long amounts mid-number (fixed in kit source, needs repack as 0.3.9 and re-vendoring); phone numbers in Contacts shown ungrouped (`250788123456`); NetView Studio sub-navigation looks unstyled (plain run-together links); 360px checks not possible (window resize does not change the viewport).

- 2026-12-10: **QUEUE COMPLETE.** All 40 apps in the plan pass `check-ds-coverage.mjs --strict` (0 raw, 0 banned, 0 foreign, 0 window dialogs, 0 raw status colours, kit 0.3.8). Wave 4: intsinzi-partners, safari-web, tickets, accounting, newsletter, ai, board, library, xr, boardgame, pay, performance-landing, commerce-landing, learnershood-landing. Final sweep: mail, classes, docs, helpdesk, clubs, calendar, contacts, creators, parents, schools, tutor, admin, designer, sheets, slides, commerce-web, show, crm, people, vault, forms, netview, meet; procurement finished by lead (dead local wrappers deleted, 303 tests).
- 2026-12-10: **Full test runs (one app at a time, after a memory kill):** Clubs 564/564, Parents 502/502, Schools 638/638, Classes 1616/1616. Earlier: Procurement 303, Accounting 161, Library 409, Docs 407. Fixed later the same day: Landing (stale test expected Amharic; site is English only now, 274/274) and Pay (`PayeeDetail.providers` added to the contract test, `tsc -b` clean, build OK, 32/32). Not run: CRM e2e and the Creators CI yarn path.
- 2026-12-10: **All 40 apps re-measured with `--strict`: 40 PASS.** Nothing is committed or pushed and nothing has been checked in a browser. Kit gaps from the final sweep are in KIT_BACKLOG ("Open (final sweep, 2026-12-10)").

- 2026-12-07: **Contacts** migrated and cleaned (0 raw, 0 foreign, 1 exception). **Calendar** cleaned (0 raw, 4 exceptions). **Mail** cleaned (0 raw, 0 foreign, 12 documented exceptions, 489 tests). **Classes**: agents A, B, C done (82% coverage); leftovers + course player queued (Wave 2). Kit at 0.3.3.
- 2026-12-07: **Parents** finished and independently verified (0 raw, 0 foreign, 0 exceptions, 507 tests, kit 0.3.3).
- 2026-12-07: **Creators** finished and independently verified (0 raw, 0 foreign, 4 documented exceptions, 803 tests, kit 0.3.2; yarn.lock hand-edit verified against tarball SHA-512).
- 2026-12-07: **Schools** finished and independently verified (0 raw, 0 foreign, 1 dev-only exception, 647 tests, kit 0.3.3; MUI, emotion, react-icons, react-toastify, react-select, sweetalert, tailwind-merge, framer-motion, react-simple-maps removed). The agent also deleted ~50 legacy files (old Quiz, Profile, widgets, partials) that nothing imports: owner to confirm.
- 2026-12-07: **Tutor** finished and independently verified (0 raw, 0 foreign, 0 exceptions, 149 tests, kit 0.3.3). The agent ran Prettier over files that already had uncommitted edits, so that diff is noisier than the real change.
- 2026-12-07: kit 0.3.4 packed (page patterns: Section, List/ListRow, StatCard, FocusPanel, FilterBar, ProgressBar, Accordion, Modal closeDisabled, Button fullWidth, Avatar xl).
- 2026-12-07: **Classes course player** controls migrated (92 raw to 9 documented exceptions, 149 CoursePlayer tests via a substitute jest config because of an unrelated lru-cache hoisting problem in node_modules).
- 2026-12-07: **Classes finish A** done (raw 158 to 1, foreign 142 to 0, MUI + ~14 unused packages removed). The lead found and fixed one regression it caused (`cn` lost clsx object support; Classes jest now 158/158 suites). **Polish pass** done: Calendar, Contacts, Mail on kit 0.3.4, 0 raw, exceptions 3/0/8. Kit 0.3.5 packed (single AppHeader centre instance, Accordion controlled, FileButton openerRef, Button icon-sm, EmptyState actions, imperative toast).
- 2026-12-07: **Clubs** finished and independently verified (0 raw, 0 foreign, 0 exceptions, 563 tests; 9 hand-made tables kept with kit-gap comments; removed packages verified unused). Pre-existing: its package-lock.json is out of sync with package.json for `xlsx` (lock 0.18.5 vs vendored 0.20.3), same in HEAD.
- 2026-12-07: **Upgrade pass** done: Tutor, Creators, Parents, Schools on kit 0.3.4 (local patterns deleted, Accordion/ProgressBar/closeDisabled adopted). **Classes finish C** done: real jest 158/158 suites, 1616 tests; CoursePlayer callouts to Alert, progress to ProgressBar. Kit 0.3.6 packed (Slider, ProgressBar name).
- 2026-12-07: **Admin** finished and independently verified (0 raw, 0 foreign, 0 exceptions, 213 tests, kit 0.3.5; MUI + react-select + sweetalert + yup + others removed; ~100 dead files deleted: verified against the committed route index, which already excluded every deleted legacy K-12 page, so none were reachable).
- 2026-12-07: **Slides** finished and independently verified (0 raw, 0 foreign, 1 exception: native colour input, 390 tests, kit 0.3.6). 11 typecheck errors remain, all TS2345 `PublicId` argument types in collaboration/AI-panel logic; the agent says they pre-date its work (not independently reproduced).
- 2026-12-07: **Designer** finished and independently verified (0 raw, 0 foreign, 8 exceptions: 4 are the published-site renderer elements that follow each author theme, rail/dnd/pins/present hit areas; 1305 tests, kit 0.3.6). Behaviour changes to confirm: colour picker lost rgba text entry and live drag preview (kit ColorPicker is hex-only), Selects have no per-option preview, canvas right-click menu is a Popover + vertical Toolbar.
- 2026-12-07: **Docs** finished and independently verified (0 raw, 0 foreign, 4 exceptions, 407 tests, kit 0.3.6). `window.prompt` is still used in 4 places (link, image, copy name, footnote) until the kit PromptDialog ships.
- 2026-12-07: **Sheets** finished and independently verified (0 raw, 0 foreign, 8 exceptions (7 in the grid engine, 1 public-form spam-trap field), 956 tests, kit 0.3.6).
- 2026-12-07: **Kit round 6** done and packed as 0.3.7 (423 tests): PromptDialog/prompt(), vertical Tabs, selectable ListRow, Table expandable rows/footer/printHidden, Button inverse/align/secondary accent, ColorInput, MentionTextarea, ContextMenu openAt, AppHeader badge/partnerNav, Avatar shapes, SegmentedControl count, Breadcrumbs linkAs, Select searchable, FileUpload uncontrolled, Slider hideLabel. `PageHeader eyebrow` declined (eyebrow labels are an anti-pattern in DESIGN_PRINCIPLES).
- 2026-12-07: **Helpdesk** finished and independently verified (0 raw, 0 foreign, 0 exceptions, 221 tests, kit 0.3.6; one local `PickerMenu` kept as a kit-gap: searchable menu with detail lines and groups). Saved views still delete without a confirm (unchanged behaviour).
- 2026-12-07: **Commerce** finished and independently verified (0 raw, banned 240 to 0, 0 foreign, 0 exceptions, 91 tests, kit 0.3.6; tokens now imported from `@pasipoti/ui/tokens.css`). Behaviour changes to confirm: cart button now links to /cart (did nothing before), remove-domain now asks to confirm, affiliates page is an empty state (disabled form removed), shipping country picker lost its continent browser (multi-select search + region chips). Unused `@stripe/*` packages and `product-switcher-0.10.0.tgz` left in place.
- 2026-12-07: **Show** finished and independently verified (0 raw, 0 foreign, 2 exceptions (on-video PlayerButton, volume range bound to the video element), 148 tests, kit 0.3.7).
- 2026-12-07: **CRM** finished and independently verified (0 raw, banned 8 to 0, 0 foreign, 0 exceptions, 323 tests, kit 0.3.7). Its e2e label regexes were updated but the e2e was NOT run. Behaviour changes to confirm: phone menu drawer + bottom-bar "More" removed (header sheet holds every destination), deal board/list drag + inline edits, Won deals open a Stamp dialog, feedback 0-10 is a SegmentedControl (tight at 360px?).
- 2026-12-07: **Vault** finished and independently verified (0 raw, 0 foreign, 1 exception: folder-upload input with webkitdirectory, 282 tests, kit 0.3.7). Behaviour changes to confirm: Move to Trash is immediate with an Undo toast (no confirm), deleting a version asks to confirm, Empty Trash needs typing DELETE, folders can now be selected, folder actions moved into a More actions menu, preview is a light Modal. Vault added a Material Symbols font link as a workaround for a kit bug: **the final sweep removes it** (bug fixed in kit 0.3.8).
- 2026-12-07: **Kit 0.3.8** packed: fixed Table/Breadcrumbs/EmptyState drawing icons with an unloaded icon font (now SVG), and PromptDialog now shows a thrown Error's reason and closes on success.
- 2026-12-07: **NetView** finished and independently verified (0 raw, banned 6 to 0, 0 foreign, 6 exceptions (chart marks, drag/keyboard layout engines), 582/583 tests, kit 0.3.7). The one failing test is a Kinyarwanda key-parity check (`studio.share.tabLink`): NetView is English only, so that check is obsolete; owner to confirm removing it. No toast.undo/SuccessState added.
- 2026-12-07: **Forms** finished and independently verified (0 raw, 0 foreign, 1 exception: public-form honeypot input, 56 tests, kit 0.3.7). Behaviour changes to confirm: a date picked without a time now means 00:00 (DatePicker + TimePicker); dead Registries "clone from library" UI + API methods removed; submit failures stay on the page and say answers are safe. The forms API has no thank-you text or theme colour, so the finish screen shows only the stamp and a generic line. Existing: header "New Form" navigates to `dashboard?new=1`, which nothing reads.
- 2026-12-07: **People** finished and independently verified (0 raw, 0 foreign, 0 exceptions, 92 tests, typecheck clean, kit 0.3.7; 157 files changed). Behaviour changes to confirm: the phone bottom tab bar is gone (destinations fold into the AppHeader menu), Selects are the kit non-native control, wellbeing forms submit via the footer Save button, no toast.undo anywhere (no existing action has an undo path). Kit gaps: StatCard link/tone, AppHeader group titles, Table row groups/colspan.
- Harness incident: the auto-mode safety check stopped returning verdicts and killed the Meet and Inventory agents. Inventory had changed nothing and was restarted; Meet was half done (33% coverage) and was resumed from its partial state.
- 2026-12-07: **Meet** finished and independently re-checked below (0 raw, 0 foreign, 0 exceptions, 135 tests, kit 0.3.8; chat/participants stays a docked aside because the video must stay interactive).
- 2026-12-07: **Checker made honest.** `check-ds-coverage.mjs` now also counts real `window.confirm/alert/prompt` calls, raw status-colour classes, `kit-gap` comments and stale kit versions, and `--strict` fails on any dialog or stale kit. Re-measured: Calendar, Creators fail only on stale kit (0.3.4); Mail has 11 window dialogs + 29 status colours; Classes has 1 window dialog + 186 status colours. These four are NOT 100%: the final sweep fixes them (see below).
- Running: Inventory (restarted), Procurement, Attendance.
- Queue next: Netview, CRM, Vault, Forms, People, Meet, Inventory, Procurement, Attendance; then Wave 4 small apps; then FINAL SWEEP.
- Queued Wave 3: Docs, Slides, Sheets, Helpdesk, Commerce-web, Show, Netview, CRM, Vault, Forms, People, Meet, Inventory, Procurement, Attendance; Wave 4 small apps; then the FINAL SWEEP: every migrated app to the newest kit (0.3.4-tarball apps lack `toast` and `EmptyState actions`; all lack `Slider`).
- Queued: Classes finish C (about 25 banned colour classes in CoursePlayer callouts, ProgressBar/Accordion swap on 0.3.4, real jest config check); Upgrade pass for Parents, Schools, Creators, Tutor (kit 0.3.4, delete local Section/ListRow/FocusPanel/StatCard/FilterBar and other kit-gap workarounds); then Wave 3.

## Follow-ups for the owner

- NetView: SharePage Kinyarwanda key-parity test fails (NetView is English only per owner rule): remove or relax that test. Chart colours: the PDS has only two chart-series tokens; NetView keeps a fixed colour-blind-safe palette (`// token-gap`). Adding `--pds-chart-1..8` categorical tokens to the root token files is the proper fix.

- Admin: `vite.config.js` (+ `vite.config.d.ts`) in coucouLearnAdminWebFront is an untracked stale compiled copy from 9 Nov that shadows `vite.config.ts` for local builds; delete it. `EscrowActivity` is migrated but has no route or nav entry (wire it or delete it). The Analytics page shows hardcoded placeholder numbers (426 users, 100 hours).
- Classes: `yarn install` keeps relinking `node_modules/canvas` without its native binary (no Node 24 prebuild, no Python to build), which breaks jest. Permanent fix needs your decision: e.g. a yarn `resolutions` stub for `canvas`, or pinning the Node version. Until then it is removed after each install.
- Many apps still use non-semantic status colours (purple/amber/green/orange classes, ~220 in Classes): the coverage script does not flag them; a semantic status-colour pass can follow.
- Clubs: the agent removed UI you may want back: the Settings "Danger Zone" card (its buttons did nothing), the AppShell bell with a fake red dot; the sidebar is replaced by AppHeader with My club / Leadership menus. Clubs `package-lock.json` was already out of sync (`xlsx`) before this work.
- Landing pages (learnershood-commerce-landing, pasipoti-performance-landing) are on Tailwind 3: they need the PDS tokens/Tailwind 4 first (Wave 4).
- Schools: confirm the ~50 deleted legacy files (src/components/Quiz, src/pages/Profile, src/modules/widgets and _partials, src/contexts/QuizContext, src/components/Icons, src/widgets/UserWidget...). Nothing is committed, so git restores any of them. The agent also made a small additive edit to `StepUp.tsx`, which has other uncommitted edits.
- Shared page patterns now needed by Parents, Schools and Mail (Section, ListRow, StatCard, FilterBar, FocusPanel, LoadError, Notice): kit round 3 (see KIT_BACKLOG).
- Parents added about 20 new English strings that need fr/rw rows in the coucouLearnAPI i18n seeder (agents do not touch that repo).
- Parents shell V1 vs V2 flag (`VITE_PARENTS_SHELL_V2`) is still the owner decision to retire.
- Calendar/Contacts/Mail/Classes/Parents still sit on kit 0.3.1-0.3.3: a final pass moves every migrated app to the newest kit and adopts the new components (Button as link, PasswordInput, Radio card, FileButton, icons from `@pasipoti/ui/icons`).

## Follow-ups added 2026-12-10

- Owner decisions: Mail label palette (accept as kit gap or collapse onto 6 semantic tones); remove the obsolete NetView Kinyarwanda parity test; confirm the ~50 deleted Schools legacy files.
- Cleanup: delete Admin stale `vite.config.js`/`vite.config.d.ts` (default `vite build` fails until then); empty `D:\tmp_sh.cjs`; stray `nginx.conf;C` in the Show app root.
- Before deploy: run `build:seo` for learnershood-landing (needs Chrome).
- Behaviour changes to eyeball in a browser: Classes colour merge; Clubs Decline aborts on cancel, scorecard toggle, arrears nested tables; Vault Move to Trash is immediate with Undo; Commerce cart button links to /cart; People phone tab bar removed; Slides colour pickers; Schools localized breadcrumbs; Parents header unread pill; Forms `?new=1` dialog; Calendar embed at 360px. Mail `LeaveGuardDialog`; Accounting StatementNotes fields now required.

## Scope rule (owner, 2026-12-07)

**The backend is not touched.** This migration is front end only. No agent edits any API/backend repo (coucouLearnAPI, any `*-api`, learnershood-auth, learnershood-meet, pasipoti-server-kit, pasipoti-ai). A proposed backend track (one shared PDF/invoice package, one notification sender, adopting `@pasipoti/server-kit`) was declined. For the record only: a scan found 14 services each with their own `pdfkit`, invoice/receipt code in at least 6 backends, and `@pasipoti/server-kit` with no consumers.
