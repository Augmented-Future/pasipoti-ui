/**
 * DEV ONLY mock API. Answers every call an app makes to its backend, so screens open with data
 * and no running API. Installed by vite-dev-no-auth.mjs, only on `vite serve` with VITE_DEV_NO_AUTH=1.
 *
 * An app adds its own handlers in `dev/mocks.ts` (see `defineMocks`). Anything with no handler gets a
 * safe generic answer: GET -> an empty list, POST/PUT/PATCH -> the request body echoed back with an id,
 * DELETE -> ok. Success body shape is the Pasipoti envelope `{ status: 'success', data }`.
 */
export type MockCtx = {
  method: string;
  url: URL;
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
  body: any;
};
export type MockHandler = {
  method: string; // GET, POST, ... or '*'
  path: string | RegExp; // '/vault/files/:id' or a RegExp tested against the path
  respond: (c: MockCtx) => unknown | { __status: number; body: unknown } | { __raw: unknown };
};
export const defineMocks = (list: MockHandler[]) => list;

let handlers: MockHandler[] = [];
export const setMocks = (l: MockHandler[]) => {
  handlers = l;
};
const LATENCY = 120;

function match(h: MockHandler, method: string, path: string): Record<string, string> | null {
  if (h.method !== '*' && h.method.toUpperCase() !== method) return null;
  if (h.path instanceof RegExp) {
    const m = h.path.exec(path);
    return m ? { ...(m.groups ?? {}) } : null;
  }
  const names: string[] = [];
  const re = new RegExp(
    '^' + h.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:([A-Za-z_]\w*)/g, (_, n) => (names.push(n), '([^/]+)')).replace(/\*/g, '.*') + '/?$',
  );
  const m = re.exec(path);
  if (!m) return null;
  return Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1])]));
}

export function shouldMock(rawUrl: string): boolean {
  let u: URL;
  try {
    u = new URL(rawUrl, location.href);
  } catch {
    return false;
  }
  if (u.origin === location.origin) return u.pathname.startsWith('/api');
  return /^https?:$/.test(u.protocol) && !/fonts\.(googleapis|gstatic)\.com|cdn\./.test(u.host);
}

export function answer(method: string, rawUrl: string, body: unknown): { status: number; body: any } {
  const url = new URL(rawUrl, location.href);
  const m = method.toUpperCase();
  let parsed: any = body;
  if (typeof body === 'string') {
    try {
      parsed = JSON.parse(body);
    } catch {
      parsed = body;
    }
  }
  // strip a leading /api and /api/v1 so handlers can use short paths, but also try the full path
  const full = url.pathname;
  const short = full.replace(/^\/api(\/v\d+)?/, '') || '/';
  const query = Object.fromEntries(url.searchParams.entries());
  for (const h of handlers) {
    for (const path of [short, full.replace(/^\/api(?=\/)/, ''), full]) {
      const params = match(h, m, path);
      if (!params) continue;
      const out: any = h.respond({ method: m, url, path, params, query, body: parsed });
      if (m === 'GET' && /\/orgs$/.test(path) && out && Array.isArray(out.orgs)) {
        // the org/product switcher needs a role to treat an org as accessible
        out.orgs = out.orgs.map((o: any) => ({ role: 'owner', isOrgAdmin: true, ...o }));
      }
      if (out && typeof out === 'object' && '__raw' in out) return { status: 200, body: out.__raw };
      if (out && typeof out === 'object' && '__status' in out) return { status: out.__status, body: out.body };
      return { status: 200, body: { status: 'success', data: out } };
    }
  }
  if (m === 'GET' && /\/orgs$/.test(full)) {
    return { status: 200, body: { status: 'success', data: { orgs: [{ orgId: 'dev-org-1', orgName: 'Kigali Learning Club', orgKind: 'club', role: 'owner', isOrgAdmin: true }] } } };
  }
  console.debug('[dev-mock] no handler, generic answer:', m, full);
  if (m === 'GET' || m === 'HEAD') return { status: 200, body: { status: 'success', data: [] } };
  if (m === 'DELETE') return { status: 200, body: { status: 'success', data: { ok: true } } };
  const echo = parsed && typeof parsed === 'object' ? parsed : {};
  return { status: 200, body: { status: 'success', data: { id: 'dev-' + Math.random().toString(36).slice(2, 8), ...echo } } };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// To look at the other states of a page, set one of these in the browser and reload; each is a pattern for the path:
// localStorage.devMockSlow = 'engagement/friends' (never answers), localStorage.devMockFail = 'engagement/friends' (answers 500).
const flagged = (key: string, path: string) => {
  const pattern = localStorage.getItem(key);
  return Boolean(pattern && new RegExp(pattern).test(path));
};
const reply = async (method: string, url: string, body: unknown): Promise<{ status: number; body: any }> => {
  const path = new URL(url, location.href).pathname;
  await (flagged('devMockSlow', path) ? new Promise(() => {}) : sleep(LATENCY));
  if (flagged('devMockFail', path)) return { status: 500, body: { status: 'error', message: 'Internal server error' } };
  return answer(method, url, body);
};

/** axios adapter: set as axios.defaults.adapter before any instance is created. */
export function installAxios(axios: any) {
  const real = axios.defaults.adapter;
  axios.defaults.adapter = async (config: any) => {
    const base = config.baseURL || '';
    const u = /^https?:/.test(config.url || '') ? config.url : base.replace(/\/$/, '') + '/' + String(config.url || '').replace(/^\//, '');
    const full = new URL(u, location.href);
    if (config.params) for (const [k, v] of Object.entries(config.params)) if (v != null) full.searchParams.set(k, String(v));
    if (!shouldMock(full.href)) return typeof real === 'function' ? real(config) : axios.getAdapter(real)(config);
    // Without internet there is no answer at all, so that the offline states can be looked at.
    if (!navigator.onLine && axios.AxiosError) throw new axios.AxiosError('Network Error', 'ERR_NETWORK', config, {});
    const r = await reply(config.method || 'get', full.href, config.data);
    const response = { data: r.body, status: r.status, statusText: 'OK', headers: { 'content-type': 'application/json' }, config, request: {} };
    // axios rejects these itself with a real server; an adapter has to do it
    if (r.status >= 400 && axios.AxiosError) throw new axios.AxiosError(`Request failed with status code ${r.status}`, 'ERR_BAD_RESPONSE', config, {}, response);
    return response;
  };
}

export function installFetch() {
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!shouldMock(url)) return real(input as any, init);
    if (!navigator.onLine) throw new TypeError('Failed to fetch');
    const method = init?.method || (typeof input === 'object' && 'method' in input ? (input as Request).method : 'GET');
    const r = await reply(method, url, init?.body);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  };
}
