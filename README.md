# @pasipoti/ui

React component library for every Pasipoti web product: one set of buttons, inputs, search, header, dialogs and states, built on the Pasipoti Design System (PDS) tokens. Only the accent colour may differ per product.

## Install

```bash
npm install ./pasipoti-ui-<version>.tgz     # registry package once published
yarn install                                # intsinzi apps: keep yarn.lock in sync
```
Peer dependencies: `react >= 18`, `@pasipoti/brand`. Tailwind v4 is expected in the host app.

## Tokens

Import both token files at the top of the app's main CSS file, right after Tailwind:
```css
@import "tailwindcss";
@import "../../pasipoti-tokens.css";   /* CSS variables in :root */
@import "../../pasipoti-theme.css";    /* Tailwind v4 @theme mappings */
```
Use semantic classes only (`bg-action-primary`, `text-fg`, `border-stroke`, `shadow-card`). Never use palette variables (`--pal-*`), raw hex, `gray-*`/`blue-*` classes, or `shadow-sm/md/lg`.

## Usage

```tsx
import { Button, Input, Select, Modal, SearchInput, Search } from '@pasipoti/ui'

<Button variant="primary">Save</Button>
```
Icons come from `@pasipoti/ui` too (do not import `lucide-react` directly in apps).

## Components

Primitives: Button, Input, Textarea, Select, Checkbox, Radio / RadioGroup, Switch, VisibilityPanel (public/private choice), SearchInput, FormField (FieldLabel, FieldMessage), Badge, Avatar / AvatarGroup, Spinner, Skeleton (SkeletonRow, SkeletonList), Icon.

Overlays and feedback: Modal, Drawer, Popover, Tooltip, ConfirmDialog, ToastProvider / useToast, Alert, EmptyState, ErrorState.

Navigation and layout: AppHeader, TopNav, Tabs, Breadcrumbs, PageHeader, Pagination, Card, PlanShowcase / PlanSteps / PlanCompare (the one way every product shows its paid plans; see the Plans page of the playground).

Documents: PagePreview, ThumbnailCard (recent-documents card), TemplateTile / BlankMark ("start a new" row), CommandPalette ("search the menus"), Ruler (page ruler with draggable margins), GridPicker (hover "how big a table" grid), groupIntoSubmenus and flattenMenuEntries (turn a long menu into Google-style submenus, and a menu tree into palette items).

Data: Table (sortable columns), Pagination.

Editorial (marketing-style): Band, Frame, Display, Lede, Eyebrow, QuarterDisc, Marker, Arrow, ActionLink, ActionLabel.

Helpers: `focusRing`, `fieldFocus`, `fieldFocusError`, `pageRange`, `initialsOf`, `iconSizes`.

The exact list is whatever `src/index.ts` and `src/groups/*.ts` export.

## Documented exceptions

- **SearchInput is a pill** (`rounded-pill`). The PDS limits pills to badges and chips; the search bar is an approved exception. Text inputs stay `rounded-md`.
- **Button `lg` is 48px high with 16px text** (`text-base font-medium`), not `text-lg font-semibold`. Sizes: sm 32, md 40, lg 48.

## Enforcement

- ESLint plugin `tools/eslint-plugin-pasipoti-ds` (no raw form elements, no banned classes, no foreign UI libs). Bypass only with `// ds-exception: <reason>` on the previous line.
- `tools/check-ds-coverage.mjs <appDir>` reports DS coverage and fails CI over thresholds.
- `scripts/check-design-tokens.mjs` in the monorepo root checks token violations.

## Develop

```bash
npm run build       # tsc
npm run typecheck
npm test            # vitest
```

## Docs

- [Governance](docs/GOVERNANCE.md) and [Contributing](docs/CONTRIBUTING.md)
- [RFC template](docs/RFC_TEMPLATE.md), [Component change checklist](docs/COMPONENT_CHANGE_CHECKLIST.md)
- [Deprecation policy](docs/DEPRECATION_POLICY.md)
- [Adoption guide](docs/ADOPTION_GUIDE.md), [CI template](docs/templates/design-system-ci.yml)
- [Metrics](docs/METRICS.md), [Coverage baseline](docs/coverage-baseline.md)
