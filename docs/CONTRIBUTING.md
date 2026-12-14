# Contributing to @pasipoti/ui

## Before you start

- Check the component list in the README and the `src/components` folder. Do not rebuild what exists.
- A need that exists in one product only stays in that product. When a second product needs it, it is promoted (see `GOVERNANCE.md`).
- Substantial additions need an RFC (`RFC_TEMPLATE.md`). Bug fixes and small variants can go straight to a PR.

## Rules for every component

- Tokens only, through semantic classes (`bg-action-primary`, `text-fg`, `shadow-card`). No raw hex, no `--pal-*`, no gray/blue palette classes, no `shadow-sm/md/lg`, no `rounded-2xl`.
- Buttons are `rounded-md`, never `rounded-full`. Pills only for badges, chips, avatars (and the documented SearchInput).
- Keyboard accessible, visible focus ring (`focusRing` helpers), correct ARIA, contrast checked.
- English only in the library. Text arrives through props.
- A test next to the component (`Name.test.tsx`, Vitest + Testing Library).
- Export from `src/index.ts` or the relevant `src/groups/*.ts`, including prop types.

## Workflow

1. Branch from `develop`.
2. Work through `COMPONENT_CHANGE_CHECKLIST.md`.
3. Run `npm run typecheck`, `npm test`, `npm run lint` and `npm run test:tools`.
4. Open the PR with the checklist filled in. A reviewer other than the author must approve; the DS owner merges.
5. Breaking changes: follow `DEPRECATION_POLICY.md` and add a changelog entry.
