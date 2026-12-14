import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { parseTokens, resolveTheme, parseColor, toPx } from './lib/css-tokens.mjs';
import { generateDart } from './gen-dart-tokens.mjs';
import { generateDtcg, countTokens } from './gen-figma-variables.mjs';
import { sync, diffSummary } from './sync-tokens.mjs';

const CSS = `
/* c */
:root { --pal-navy-700: #193059; --pal-slate-0: #fff; --pal-slate-900:#0F172A;
  --pds-text: var(--pal-navy-700); --pds-text-brand: var(--pds-text);
  --pds-surface: var(--pal-slate-0); --pds-overlay: rgba(15, 23, 42, 0.5);
  --pds-space-4: 16px; --pds-radius-md: 10px; --pds-text-sm: 0.875rem; --pds-weight-medium: 500;
  --pds-font-brand: 'Archivo', system-ui, sans-serif; --pds-duration-fast: 100ms;
  --pds-shadow-card: 0 1px 3px rgba(15, 23, 42, 0.08); }
@media (prefers-reduced-motion: reduce) { :root { --pds-duration-fast: 0ms; } }
[data-theme="dark"] { --pds-surface: var(--pal-slate-900); }
`;

test('parser resolves var chains and ignores nested at-rules', () => {
  const t = resolveTheme(parseTokens(CSS), 'light');
  assert.equal(t.get('--pds-text-brand'), '#193059');
  assert.equal(t.get('--pds-duration-fast'), '100ms');
  assert.equal(resolveTheme(parseTokens(CSS), 'dark').get('--pds-surface'), '#0F172A');
  assert.deepEqual(parseColor('rgba(15, 23, 42, 0.5)'), { r: 15, g: 23, b: 42, a: 0.5 });
  assert.equal(toPx('0.875rem'), 14);
});

test('dart output has colours, scale and dark overrides', () => {
  const d = generateDart(parseTokens(CSS));
  assert.match(d, /static const Color textBrand = Color\(0xFF193059\)/);
  assert.match(d, /static const Color overlay = Color\(0x800F172A\)/);
  assert.match(d, /static const double space4 = 16\.0/);
  assert.match(d, /static const double radiusMd = 10\.0/);
  assert.match(d, /static const double fontSizeSm = 14\.0/);
  assert.match(d, /FontWeight fontWeightMedium = FontWeight\.w500/);
  assert.match(d, /fontFamily = 'Archivo'/);
  const dark = d.split('PasipotiTokensDark')[1];
  assert.match(dark, /Color surface = Color\(0xFF0F172A\)/);
  assert.doesNotMatch(dark, /textBrand/);
});

test('dtcg output has primitive/semantic collections with aliases and dark mode', () => {
  const j = generateDtcg(parseTokens(CSS));
  assert.deepEqual(Object.keys(j).filter((k) => !k.startsWith('$')), ['primitive', 'semantic']);
  assert.equal(j.primitive.color.navy['700'].$value, '#193059');
  assert.equal(j.primitive.space['4'].$value, '16px');
  assert.equal(j.primitive.shadow.card.$type, 'shadow');
  // `text` is both a leaf and a group -> DEFAULT
  assert.equal(j.semantic.color.text.DEFAULT.$value, '{primitive.color.navy.700}');
  assert.equal(j.semantic.color.text.brand.$value, '#193059');
  assert.equal(j.semantic.color.surface.$extensions.mode.dark, '{primitive.color.slate.900}');
  assert.ok(countTokens(j.primitive) > 5);
});

test('generators run on the real token file without errors', () => {
  const real = readFileSync(new URL('../tokens/pasipoti-tokens.css', import.meta.url), 'utf8');
  const p = parseTokens(real);
  const dart = generateDart(p);
  const light = dart.split('PasipotiTokensDark')[0];
  const names = [...light.matchAll(/static const \w+ (\w+)/g)].map((m) => m[1]);
  assert.equal(new Set(names).size, names.length, 'duplicate Dart identifiers');
  assert.ok(names.length > 150);
  assert.ok(countTokens(generateDtcg(p).semantic) > 50);
});

test('sync copies and --check reports drift', () => {
  const root = mkdtempSync(join(tmpdir(), 'pds-root-'));
  const out = join(mkdtempSync(join(tmpdir(), 'pds-out-')), 'tokens');
  writeFileSync(join(root, 'pasipoti-tokens.css'), ':root{--a:1;}\n');
  writeFileSync(join(root, 'pasipoti-theme.css'), '@theme{--b:2;}\n');
  assert.ok(sync({ check: true, rootDir: root, outDir: out })[0].includes('missing'));
  assert.deepEqual(sync({ rootDir: root, outDir: out }), []);
  assert.deepEqual(sync({ check: true, rootDir: root, outDir: out }), []);
  writeFileSync(join(root, 'pasipoti-tokens.css'), ':root{--a:1;--c:3;}\n');
  const probs = sync({ check: true, rootDir: root, outDir: out });
  assert.equal(probs.length, 1);
  assert.match(probs[0], /out of date \(\+1 \/ -1 lines/);
  assert.deepEqual(diffSummary('a\nb', 'a\nc'), { removed: ['b'], added: ['c'] });
});
