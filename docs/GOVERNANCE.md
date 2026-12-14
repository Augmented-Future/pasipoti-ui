# Governance

Model: hybrid. A small core owns the system; every product can propose and contribute.

## Roles

- **DS owner** (one person to start): owns tokens, primitives, patterns, releases and the changelog; accepts or declines RFCs; is the tie-breaker.
- **Product champion** (one per product): first reader of upgrade notes, raises needs from their product, reviews RFCs that touch their screens, and owns that product's migration plan and exception list.
- **Contributors**: anyone. Follow `CONTRIBUTING.md`.

## Layers

| Layer | Lives in | Owner |
|---|---|---|
| Core (tokens, primitives) | `@pasipoti/ui` and the token files | DS owner |
| Platform (patterns reused across products) | `@pasipoti/ui` groups / patterns | DS owner with champions |
| App (product-only components) | the product repo | the product |

## Promotion rule

A component built inside a product moves into the DS when a second product needs it. The second product opens an RFC; the first product's owner helps port it. Product-specific components stay in the product.

## Change flow

1. Open a DS issue using `RFC_TEMPLATE.md` (small fixes: a normal PR with `COMPONENT_CHANGE_CHECKLIST.md`).
2. **First response within 10 working days** from the DS owner: accepted, needs more info, or declined with reasons.
3. Accepted RFCs follow the checklist: assessment, spec, accessibility review, implementation (React web, then Flutter), docs, review, release.
4. Release with semver and a changelog; breaking changes follow `DEPRECATION_POLICY.md`.
5. Renovate or a manual PR proposes the upgrade to each product; champions merge.

## Exceptions (`ds-exception`)

A product may bypass a lint rule only with a comment on the previous line:

```tsx
// ds-exception: native file picker, no DS equivalent yet
<input type="file" />
```

Rules:
- A reason is mandatory; the lint rule rejects an empty one.
- Exceptions are counted per app (`check-ds-coverage`) and reported in METRICS.md. Target: under 2% of form elements.
- An exception for a missing component is a request: file an RFC within the same sprint.
- Champions review the exception list each quarter; stale ones are removed.

## Documented design exceptions

- `SearchInput` is a pill (`rounded-pill`), an approved exception to "pills only for badges and chips".
- Button `lg` is 48px high with 16px text (`text-base font-medium`).

## Decisions on record (2026-12-06)

- **DS owner:** the product owner (Jean). Tie-breaker on every RFC.
- **Product champions:** one per product, assigned when that product's migration starts. Pilot: Calendar, Mail, Contacts.
- **Icons:** `lucide-react` is a required peer dependency of `@pasipoti/ui`. Direct `lucide-react` imports in apps are a warning during migration and become an error once the pilot apps are done; apps import icons from `@pasipoti/ui`.
- **Round controls:** Radio circles and the Switch use `rounded-pill` because a circle needs it. Search input is a pill by decision. Text inputs and buttons stay `rounded-md`.
- **Default decision rule:** where this document is silent, the DS owner's delegate (the engineer doing the work) decides in favour of what the strongest benchmark systems do, and records the choice here.
