/**
 * DEV ONLY: run any Pasipoti web app locally with no Keycloak and no backend.
 *
 *   npm run dev:noauth   (= vite --mode noauth; or VITE_DEV_NO_AUTH=1 vite)
 *
 * What it does (only for `vite serve`, never for `vite build`, never without the env var):
 *  - swaps `@augmented-future/auth-web` for a stub that is always signed in as a fake user;
 *  - answers every backend call with mock data (an app's own handlers in `dev/mocks.ts`, otherwise
 *    a safe generic answer), via an axios adapter and a fetch wrapper.
 *
 * Add to an app's vite.config.ts:
 *   import devNoAuth from '../pasipoti-ui/dev/vite-dev-no-auth.mjs';
 *   plugins: [..., devNoAuth()]
 */
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const VIRTUAL = 'virtual:dev-no-auth';
const RESOLVED = '\0' + VIRTUAL;

export default function devNoAuth(options = {}) {
  let root = process.cwd();
  let active = false;
  const posix = (p) => p.replace(/\\/g, '/');
  return {
    name: 'pasipoti-dev-no-auth',
    enforce: 'pre',
    config(config, env) {
      root = config.root ? resolve(config.root) : process.cwd();
      active = env.command === 'serve' && env.mode !== 'production' && (process.env.VITE_DEV_NO_AUTH === '1' || env.mode === 'noauth');
      if (!active) return;
      return {
        resolve: {
          alias: [{ find: /^@augmented-future\/auth-web$/, replacement: posix(resolve(here, 'auth-web-stub.ts')) }],
          dedupe: ['react', 'react-dom', 'axios'],
        },
        // A separate cache: a normal dev run may already have pre-bundled the REAL auth package, which would bypass the alias.
        cacheDir: resolve(root, 'node_modules/.vite-noauth'),
        optimizeDeps: { exclude: ['@augmented-future/auth-web'] },
        server: { fs: { allow: [root, resolve(here, '..', '..')] } },
        define: { 'import.meta.env.VITE_DEV_NO_AUTH': JSON.stringify('1') },
      };
    },
    configResolved(resolved) {
      if (active) console.log(`  [dev-no-auth] ON for ${resolved.root} (fake user, mock API, cache ${resolved.cacheDir})`);
    },
    resolveId(id) {
      if (id === VIRTUAL) return RESOLVED;
    },
    load(id) {
      if (id !== RESOLVED) return;
      if (!active) return 'export {};';
      const mocks = options.mocks ? resolve(root, options.mocks) : resolve(root, 'dev/mocks.ts');
      const hasMocks = existsSync(mocks);
      const hasAxios = existsSync(resolve(root, 'node_modules/axios/package.json'));
      return [
        `import { setMocks, installAxios, installFetch } from '${posix(resolve(here, 'mock-engine.ts'))}';`,
        hasAxios ? `import axios from 'axios';` : '',
        hasMocks ? `import mocks from '${posix(mocks)}';` : 'const mocks = [];',
        `setMocks(mocks);`,
        hasAxios ? `installAxios(axios);` : '',
        `installFetch();`,
        `console.info('%c[dev] NO-AUTH mode: fake user, mock API', 'background:#fde32a;color:#193059;padding:2px 6px');`,
      ].join('\n');
    },
    transformIndexHtml() {
      if (!active) return;
      return [{ tag: 'script', attrs: { type: 'module', src: '/@id/__x00__' + VIRTUAL }, injectTo: 'head-prepend' }];
    },
  };
}
