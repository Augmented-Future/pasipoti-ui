# Metrics

Collected per app with `tools/check-ds-coverage.mjs --json` (CI) and, later, shown on the NetView adoption dashboard.

| Metric | Definition | Target |
|---|---|---|
| DS coverage | DS component usages / (DS usages + raw form elements) | 80% per app, then 95% |
| Duplication | Product-local components that duplicate a DS primitive (files) / total component files | under 5% |
| Token compliance | Files with zero banned-class hits / files scanned | 100% |
| Foreign UI imports | Imports from MUI, react-icons, FontAwesome, Heroicons, antd, Chakra, react-bootstrap, direct lucide-react | 0 |
| Exception rate | `ds-exception` comments / (raw elements + exceptions) | under 2% |
| Release adoption | Apps on the latest minor within 30 days of release | 80% of apps |
| DS version lag | Releases behind latest, per app | at most 1 |
| RFC response time | Working days to first response | 10 or fewer |

Baseline: `coverage-baseline.md`. Review monthly with product champions; publish the table with every release.
