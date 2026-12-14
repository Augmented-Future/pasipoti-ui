# DS coverage baseline ("before" numbers)

Measured 2026-12-06 with `node tools/check-ds-coverage.mjs <app> --md`. Apps were not modified. Re-run after each migration step and compare against this table.

| App | Files | DS usages | Raw elements | Coverage % | Banned-class hits | Foreign UI imports | Exceptions | Token compliance % |
|---|---|---|---|---|---|---|---|---|
| calendar-web | 118 | 0 | 12 | 0 | 24 | 33 | 0 | 99.2 |
| pasipoti-mail-web | 204 | 0 | 140 | 0 | 1 | 74 | 0 | 99.5 |
| contacts-web | 38 | 0 | 6 | 0 | 0 | 12 | 0 | 100 |
| pasipoti-crm-web | 196 | 0 | 34 | 0 | 8 | 43 | 0 | 99.5 |
| pasipoti-pay-web | 84 | 0 | 0 | 100 (vacuous) | 0 | 24 | 0 | 100 |
| pasipoti-creators | 198 | 551 | 43 | 92.8 | 54 | 97 | 0 | 89.9 |
| intsinziParentsFront | 175 | 0 | 32 | 0 | 1 | 69 | 0 | 99.4 |

Definitions: coverage = DS component usages / (DS usages + raw `<button|input|select|textarea>`); token compliance = share of files with zero banned-class hits. Icons exported by `@pasipoti/ui` are not counted as components.

## Reading the numbers

- Calendar, Mail, Contacts, CRM, Pay and Parents do not import `@pasipoti/ui` at all (no dependency in their package.json). Pay shows 100% only because it has no raw elements and no DS usages; treat it as "unmeasured", not "done".
- Creators is the only app already on the DS (92.8%); its remaining work is 43 raw elements and icons.
- "Foreign UI imports" is dominated by direct `lucide-react` imports (the rule requires icons through `@pasipoti/ui`). MUI/react-icons are not present in these seven apps.
- `pal-var` hits (Calendar 24, CRM 8, Creators 54) are `--pal-*` references in app code. Calendar's are in a documented colour helper (`src/helpers/colors.ts`); decide per case whether to move to semantic tokens or add `ds-exception`.
- Mail has 140 raw elements (108 buttons), the largest migration.
