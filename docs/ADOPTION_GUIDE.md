# Adoption guide

How a product app moves onto `@pasipoti/ui`. Approach (LinkedIn style): visual layer first (colour, type, radius, icons), then components, then patterns, behind a switch, measured at each step.

## 1. Install

```bash
npm install ./pasipoti-ui-<version>.tgz     # or the registry package once published
yarn install                                # keep yarn.lock in sync (CI uses yarn)
```
Peer dependencies: `react >= 18`, `@pasipoti/brand`.

## 2. Tokens

First lines of the main CSS file, after `@import "tailwindcss"`:
```css
@import "../../pasipoti-tokens.css";
@import "../../pasipoti-theme.css";
```
Copy the two lines from an existing app. Use semantic classes only.

## 3. Lint

Add the plugin to `eslint.config.js`:
```js
import ds from './tools/eslint-plugin-pasipoti-ds/index.js'
export default [ds.configs.recommended]
```
Rules: `no-raw-form-elements`, `no-banned-classes`, `no-foreign-ui-libs`. Start with the rules as `warn` if the app has many hits, then raise to `error` per directory as it is cleaned.

## 4. Measure the baseline

```bash
node tools/check-ds-coverage.mjs . --md docs/ds-coverage.md
node scripts/check-design-tokens.mjs --strict-dir .
```
Commit the numbers; they are your "before".

## 5. Migrate behind a flag

- Add `VITE_DS_V2` (or a server flag) read in one helper.
- Step A, visual layer: tokens, icons from `@pasipoti/ui`, radius and colour fixes. No layout change.
- Step B, primitives: replace raw `<button>`, `<input>`, `<select>`, `<textarea>` with `Button`, `Input`, `Select`, `Textarea`; start with the most visible pages (shell, lists, forms).
- Step C, patterns: AppHeader, Table, Pagination, ConfirmDialog, Toast, ErrorState, EmptyState.
- Roll out to staff first, then everyone; delete the flag and the old code when stable.

## 6. Lock it in

Add `templates/design-system-ci.yml` to the repo so regressions fail CI. Set the coverage threshold to the current value and raise it every release.

## 7. Exceptions

Use `// ds-exception: <reason>` sparingly; see `GOVERNANCE.md`.

## Reuse first (owner rule, 2026-12-07)

When an app migrates, it creates as little as possible.

1. **Use the kit component directly.** Import `Button`, `Input`, `Select`, `Modal`, `SearchInput`, `Toast`, `Table` and the rest from `@pasipoti/ui`. Do not create local `ui/Button`-style wrappers or adapters. A temporary adapter is allowed only during a migration step and must be deleted before the app is called migrated.
2. **If the kit lacks something, the kit gets it.** Open a design-system issue (what, which product needs it, what the best systems do) and add it to `@pasipoti/ui`. The app does not grow its own version. A product-only component stays in the product only when the logic is truly specific to that product (for example Calendar's recurrence picker).
3. **Check before you create.** Search the kit's exports and the playground first. Compose existing pieces (for example `DropdownMenu` + `Button` + `Avatar`) before proposing a new one.
4. **No style forks.** No local helpers that re-implement kit classes (such as splitting field classes), no copies of tokens, no app-level overrides of kit look with `!important` classes. If a width, size or slot is missing, that is a kit gap: report it.
5. **Review rule:** a migration pull request that adds a new generic component, wrapper or style helper is sent back unless it names the kit gap it could not fill and links the kit issue.

## Touch targets and small text (0.3.10)

- Header icon buttons (menu, close) are 44px below `md` and on coarse pointers, 40px with a mouse. The account switcher, product switcher and WhatsApp triggers do the same in their own packages. Anything an app puts in `AppHeader` `actions` (for example a notification bell) is the app's own button: give it `h-11 w-11 md:h-10 md:w-10 pointer-coarse:h-11 pointer-coarse:w-11` (hit area only, the icon stays the same size).
- `Badge` is 12px by default (the hint token is unchanged). Use `size="md"` where the badge is a status a person must read on a phone: 14px below `md`, 12px from tablet up.
- `SuccessState` takes `stampBrand` for the stamp's upper arc (default "Pasipoti"). `Stamp` is exported from `@pasipoti/ui`.

## Pricing pages (owner, 29 December 2026)

Every product shows its paid plans with `PlanShowcase`, `PlanSteps` and `PlanCompare`. No local pricing layout. See the Plans page of the playground.

- **One plan stands out.** Pass `recommended` and a `reason`. Let the person say what they need (`SegmentedControl`) and recommend for that. Never "most popular" without figures that prove it.
- **Say what changes, not only what is in it:** "15 practice sets a day", `instead: 'Free has 3'`.
- **The button says what happens:** "Try Plus free for 7 days", not "Choose".
- **Price in full,** with the currency and the period, and in a size people know (`priceNote`: a day, or for each person). Round up, never down.
- **Free days step by step** with `PlanSteps`, only when each step is really true.
- **The full table is folded** in `PlanCompare`.
- Names, prices and limits come from the product's own price list, never from page text. A child never sees a price.
