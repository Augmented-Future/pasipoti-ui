# Local dev with no Keycloak and no backend

`npm run dev:noauth` (= `vite --mode noauth`) starts an app signed in as a fake user ("Dev User"), with every
backend call answered by mock data. Dev only: the plugin runs on `vite serve` and never on `vite build`.

Per app:
1. `vite.config.ts`: `import devNoAuth from '../pasipoti-ui/dev/vite-dev-no-auth.mjs'` and add `devNoAuth()` to `plugins`.
2. `package.json`: `"dev:noauth": "vite --mode noauth"`.
3. `dev/mocks.ts`: `export default defineMocks([...])` (see `mock-engine.ts`). Calls with no handler get a generic answer
   (GET -> empty list, POST/PUT/PATCH -> body echoed with an id, DELETE -> ok) and a `[dev-mock] no handler` console line:
   use those lines to find what to add next.

`auth-web-stub.ts` replaces `@augmented-future/auth-web` (always signed in, 2FA satisfied, all roles).

Gotchas: (1) an app with BOTH vite.config.js and vite.config.ts loads the .js first: use `--config vite.config.ts` (Admin, Boardgame, Tutor, Commerce-web).
(2) the plugin uses its own cache folder (node_modules/.vite-noauth) so an earlier normal dev run cannot bypass the stub.
(3) start-up prints "[dev-no-auth] ON for <app>": if you do not see it, the plugin is not active.
(4) the engine tries each call as /api/v1/x, /v1/x and /x, so a handler can use any of those.
