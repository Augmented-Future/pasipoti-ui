#!/usr/bin/env node
// Vendors the two root CSS token files into tokens/. `--check` fails (exit 1) with a diff summary if they differ.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = resolve(here, '..');

export function pairs(rootDir = resolve(pkg, '..'), outDir = resolve(pkg, 'tokens')) {
  return ['pasipoti-tokens.css', 'pasipoti-theme.css'].map((f) => ({ name: f, src: resolve(rootDir, f), dest: resolve(outDir, f) }));
}

/** Line-level diff summary (multiset based; enough to tell what drifted). */
export function diffSummary(a, b) {
  const count = (t) => t.split(/\r?\n/).reduce((m, l) => m.set(l, (m.get(l) ?? 0) + 1), new Map());
  const ca = count(a), cb = count(b);
  const removed = [], added = [];
  for (const [l, n] of ca) for (let i = 0; i < n - (cb.get(l) ?? 0); i++) removed.push(l);
  for (const [l, n] of cb) for (let i = 0; i < n - (ca.get(l) ?? 0); i++) added.push(l);
  return { removed, added };
}

export function sync({ check = false, rootDir, outDir } = {}) {
  const problems = [];
  for (const p of pairs(rootDir, outDir)) {
    if (!existsSync(p.src)) { problems.push(`${p.name}: source missing at ${p.src}`); continue; }
    if (check) {
      if (!existsSync(p.dest)) { problems.push(`${p.name}: vendored copy missing (run sync-tokens)`); continue; }
      const s = readFileSync(p.src, 'utf8'), d = readFileSync(p.dest, 'utf8');
      if (s !== d) {
        const { removed, added } = diffSummary(d, s);
        problems.push(`${p.name}: out of date (+${added.length} / -${removed.length} lines vs root)\n` +
          [...added.slice(0, 5).map((l) => `  + ${l.trim()}`), ...removed.slice(0, 5).map((l) => `  - ${l.trim()}`)].join('\n'));
      }
    } else {
      mkdirSync(dirname(p.dest), { recursive: true });
      copyFileSync(p.src, p.dest);
    }
  }
  return problems;
}

function main() {
  const check = process.argv.includes('--check');
  const problems = sync({ check });
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log(check ? 'tokens in sync' : 'synced pasipoti-tokens.css + pasipoti-theme.css into tokens/');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
