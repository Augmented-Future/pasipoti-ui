#!/usr/bin/env node
// Generates tokens/dist/pasipoti.tokens.json (W3C DTCG) from pasipoti-tokens.css.
// Collections: "primitive" (palette + scale) and "semantic" (aliases to primitives, with dark mode).
// Node built-ins only.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { distDir, parseColor, readTokens, resolveTheme, resolveValue, toHex, toPx } from './lib/css-tokens.mjs';

function setToken(root, path, token) {
  let node = root;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    if (node[key] && '$value' in node[key]) node[key] = { DEFAULT: node[key] };
    node = node[key] ??= {};
  }
  const leaf = path[path.length - 1];
  if (node[leaf] && !('$value' in node[leaf])) node[leaf].DEFAULT = token;
  else node[leaf] = token;
}

const colorValue = (v) => {
  const c = parseColor(v);
  if (!c) return null;
  return c.a === 1 ? toHex(c) : `${toHex(c)}${Math.round(c.a * 255).toString(16).padStart(2, '0')}`;
};

/** `var(--pal-navy-700)` (nothing else) -> DTCG alias to the primitive token, else null. */
function aliasOf(raw) {
  const m = /^var\(\s*--pal-([a-z]+)-([\w]+)\s*\)$/.exec(raw.trim());
  return m ? `{primitive.color.${m[1]}.${m[2]}}` : null;
}

export function generateDtcg(parsed) {
  const light = resolveTheme(parsed, 'light');
  const dark = resolveTheme(parsed, 'dark');
  const primitive = {};
  const semantic = {};

  for (const [k, v] of light) {
    if (k.startsWith('--pal-')) {
      const [group, ...rest] = k.slice(6).split('-');
      const hex = colorValue(v);
      if (hex) setToken(primitive, ['color', group, rest.join('-')], { $value: hex, $type: 'color' });
      continue;
    }
    if (!k.startsWith('--pds-')) continue;
    const name = k.slice(6);
    let m;
    if ((m = /^space-(\d+)$/.exec(name))) setToken(primitive, ['space', m[1]], { $value: `${toPx(v)}px`, $type: 'dimension' });
    else if ((m = /^radius-(\w+)$/.exec(name))) setToken(primitive, ['radius', m[1]], { $value: `${toPx(v)}px`, $type: 'dimension' });
    else if ((m = /^text-(xs|sm|base|lg|xl|[2-5]xl)$/.exec(name))) setToken(primitive, ['fontSize', m[1]], { $value: `${toPx(v)}px`, $type: 'dimension' });
    else if ((m = /^weight-(\w+)$/.exec(name))) setToken(primitive, ['fontWeight', m[1]], { $value: Number(v), $type: 'fontWeight' });
    else if ((m = /^leading-(\w+)$/.exec(name))) setToken(primitive, ['lineHeight', m[1]], { $value: Number(v), $type: 'number' });
    else if ((m = /^font-(\w+)$/.exec(name))) setToken(primitive, ['fontFamily', m[1]], { $value: v.split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')), $type: 'fontFamily' });
    else if ((m = /^duration-(\w+)$/.exec(name))) setToken(primitive, ['duration', m[1]], { $value: v, $type: 'duration' });
    else if ((m = /^shadow-(card|raised|overlay)$/.exec(name))) {
      const s = /^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+(rgba?\([^)]*\))$/.exec(v);
      const c = s && colorValue(s[4]);
      if (c) setToken(primitive, ['shadow', m[1]], { $type: 'shadow', $value: { color: c, offsetX: `${s[1]}px`, offsetY: `${s[2]}px`, blur: `${s[3]}px`, spread: '0px' } });
    } else {
      // semantic colour (anything left that resolves to a colour literal)
      const hex = colorValue(v);
      if (!hex) continue;
      const rawLight = parsed.light.get(k);
      const token = { $value: aliasOf(rawLight) ?? hex, $type: 'color' };
      const dv = dark.get(k);
      if (dv !== undefined && dv !== v) {
        const rawDark = parsed.dark.get(k);
        token.$extensions = { mode: { light: token.$value, dark: (rawDark && aliasOf(rawDark)) ?? colorValue(dv) } };
      }
      setToken(semantic, ['color', ...name.split('-')], token);
    }
  }
  return { $description: 'Pasipoti design tokens (generated from pasipoti-tokens.css; do not edit).', primitive, semantic };
}

export function countTokens(node) {
  if (node && typeof node === 'object') {
    if ('$value' in node) return 1;
    return Object.entries(node).reduce((n, [k, v]) => n + (k.startsWith('$') ? 0 : countTokens(v)), 0);
  }
  return 0;
}

function main() {
  const json = generateDtcg(readTokens());
  mkdirSync(distDir, { recursive: true });
  const file = resolve(distDir, 'pasipoti.tokens.json');
  writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  console.log(`wrote ${file} (primitive ${countTokens(json.primitive)}, semantic ${countTokens(json.semantic)})`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
