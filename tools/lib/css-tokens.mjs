// Shared CSS custom-property parser for the Pasipoti token generators. Node built-ins only.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const packageRoot = resolve(here, '..', '..');
export const rootTokensPath = resolve(packageRoot, '..', 'pasipoti-tokens.css');
export const rootThemePath = resolve(packageRoot, '..', 'pasipoti-theme.css');
export const localTokensPath = resolve(packageRoot, 'tokens', 'pasipoti-tokens.css');
export const distDir = resolve(packageRoot, 'tokens', 'dist');

/** Pick the token source: package-local vendored copy first, else the repo root file. */
export function defaultTokensPath() {
  try { readFileSync(localTokensPath); return localTokensPath; } catch { return rootTokensPath; }
}

/**
 * Parse top-level `:root {}` and `[data-theme="dark"] {}` blocks.
 * @returns {{ light: Map<string,string>, dark: Map<string,string> }}
 */
export function parseTokens(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const light = new Map();
  const dark = new Map();
  let depth = 0;
  let start = 0;
  let selector = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      if (depth === 0) selector = src.slice(start, i).trim();
      depth++;
      if (depth === 1) start = i + 1;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        const body = src.slice(start, i);
        const target = selector === ':root' ? light : selector === '[data-theme="dark"]' ? dark : null;
        if (target) {
          for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) target.set(m[1], m[2].trim());
        }
        start = i + 1;
      }
    }
  }
  return { light, dark };
}

/** Resolve var() chains against a token map (with optional fallbacks). */
export function resolveValue(value, map, seen = new Set()) {
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g, (_, name, fallback) => {
    if (seen.has(name)) throw new Error(`Circular var() chain at ${name}`);
    const v = map.get(name);
    if (v === undefined) {
      if (fallback !== undefined) return fallback.trim();
      throw new Error(`Unresolved var(${name})`);
    }
    return resolveValue(v, map, new Set([...seen, name]));
  });
}

/** Resolve every token of a theme. Dark inherits light, then overrides. */
export function resolveTheme(parsed, theme) {
  const merged = new Map(parsed.light);
  if (theme === 'dark') for (const [k, v] of parsed.dark) merged.set(k, v);
  const out = new Map();
  for (const [k, v] of merged) {
    try { out.set(k, resolveValue(v, merged)); } catch { /* unresolvable (e.g. runtime var) */ }
  }
  return out;
}

/** Colour literal -> {r,g,b,a} (0-255, a 0-1) or null. Supports #rgb[a], #rrggbb[aa], rgb()/rgba(). */
export function parseColor(v) {
  let m = /^#([0-9a-f]{3,8})$/i.exec(v.trim());
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return {
      r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? Math.round((parseInt(h.slice(6, 8), 16) / 255) * 1000) / 1000 : 1,
    };
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i.exec(v.trim());
  if (m) {
    let a = 1;
    if (m[4] !== undefined) a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  return null;
}

export const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');
export function toHex({ r, g, b }) { return `#${hex2(r)}${hex2(g)}${hex2(b)}`; }

/** Length literal -> px number (px, rem) or null. */
export function toPx(v) {
  const m = /^(-?[\d.]+)(px|rem)?$/.exec(v.trim());
  if (!m) return null;
  return m[2] === 'rem' ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
}
export function readTokens(path = defaultTokensPath()) {
  return parseTokens(readFileSync(path, 'utf8'));
}
