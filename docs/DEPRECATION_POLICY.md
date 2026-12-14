# Deprecation policy

Goal: nobody is surprised by a removal, and old code does not live forever. Notice is about six months.

## Stages

1. **Announce**: changelog entry, GitHub issue, and message to product champions. State what replaces it and how to migrate. Mark with `@deprecated` JSDoc.
2. **Console warning**: next minor release logs a one-time `console.warn` in development builds naming the replacement. Production stays silent.
3. **Lint rule**: after about three months, an ESLint rule (in `eslint-plugin-pasipoti-ds`) flags the usage as an error in CI. `ds-exception` with a reason may defer it, with an end date.
4. **Removal**: deleted in the next major release, about six months after the announcement. No compatibility shim is kept ("retire = delete").

## Rules

- Never remove in a minor or patch release.
- Token renames keep the old name as an alias until removal.
- Security and accessibility fixes may shorten the timeline; the owner announces why.
- Products can pin a version; pinning does not extend the removal date for new releases.
- Record every deprecation in the changelog with date announced and planned removal version.
