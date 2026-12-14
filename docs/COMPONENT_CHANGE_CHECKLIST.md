# Component change checklist

Paste into every DS change issue or PR. Platforms: React web (`@pasipoti/ui`) and Flutter (students, creators, parents). For a web-only change write "web only, reason" next to the Flutter items.

## Design assessment
- [ ] Request: problem statement, proposed solution, examples from the requesting product
- [ ] DS owner accepts: needed and feasible
- [ ] Audit: the component compared across every app and both platforms; misalignments documented with screenshots
- [ ] Spec: anatomy, variants, sizes, states, behaviours; accessibility reviewed (contrast, ARIA, keyboard, touch target)
- [ ] Proposal shared with affected product champions; comments gathered in one place

## Handoff
- [ ] Proposal shared with developers before the meeting
- [ ] Handoff held, questions answered

## Technical assessment
- [ ] Properties (props) draft written and reviewed by web and Flutter implementers
- [ ] States, edge cases, platform specifics agreed
- [ ] Estimate per platform

## Kickoff
- [ ] Properties approved and merged
- [ ] Release targets set; breaking changes announced (see `DEPRECATION_POLICY.md`)

## Development
- [ ] React web implemented with tokens only; tests added
- [ ] Flutter implemented (or a ticket linked with date)
- [ ] Docs drafted: properties, guidance, dos and don'ts
- [ ] Figma library updated (when the library exists)
- [ ] Lint rules and `check-ds-coverage` still pass on the playground

## Design review
- [ ] Implementation compared with spec on each platform (playground / Flutter test app)
- [ ] Accessibility check done (keyboard, screen reader label, focus order)

## Release
- [ ] Semver bump and package published
- [ ] Docs and README component list updated
- [ ] Changelog shared, breaking changes highlighted
- [ ] Product champions notified; upgrade PRs opened
