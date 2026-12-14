#!/usr/bin/env node
/**
 * Pasipoti DS adoption / coverage checker for ONE app (Node built-ins only).
 *
 *   node tools/check-ds-coverage.mjs <appDir> [--json] [--md out.md]
 *        [--max-raw N] [--min-coverage PCT] [--max-banned N] [--max-foreign N] [--allow-lucide]
 *
 * Scans <appDir>/src for tsx/ts/jsx/js/css and reports:
 *   - DS components imported from @pasipoti/ui and their JSX usages
 *   - raw <button>/<input>/<select>/<textarea> counts
 *   - banned-class hits (same rules as the ESLint plugin), foreign UI lib imports
 *   - ds-exception comment count
 *   - coverage % = DS usages / (DS usages + raw usages)
 *   - token compliance % = files with zero banned-class hits / files scanned
 * Exit 0 = ok, 1 = a threshold was exceeded, 2 = bad usage.
 */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs'
import { join, extname, resolve, relative, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findBannedClasses, ROUNDED_FULL_RE, FOREIGN_UI_RE, LUCIDE_RE, RAW_ELEMENTS, EXCEPTION_RE, EXCEPTION_ANY_RE } from './eslint-plugin-pasipoti-ds/patterns.js'

const CODE_EXT = new Set(['.tsx', '.ts', '.jsx', '.js'])
const ALL_EXT = new Set([...CODE_EXT, '.css'])
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '__snapshots__', 'public', '.turbo'])
const SKIP_FILE_RE = /\.(test|spec|stories)\.[tj]sx?$|\.d\.ts$/
const DIALOG_RE = /\bwindow\.(confirm|alert|prompt)\s*\(/
const STATUS_COLOUR_RE = /\b(?:text|bg|border|ring|from|to|via|fill|stroke|divide|outline|decoration|accent|caret)-(?:red|green|amber|orange|purple|emerald|yellow|teal|pink|indigo|violet|sky|rose|lime|cyan|fuchsia|blue|gray|slate|zinc|neutral|stone)-\d{2,3}\b/g
const GAP_RE = /kit-gap|token-gap/
const RAW_RE = new RegExp(`<(${RAW_ELEMENTS.join('|')})(?=[\\s/>])`, 'g')

/** Icon names exported by the DS are not "components" for coverage purposes (best effort). */
function loadIconNames() {
  const p = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'icons', 'index.ts')
  const names = new Set()
  if (!existsSync(p)) return names
  for (const m of readFileSync(p, 'utf8').matchAll(/\b([A-Z][A-Za-z0-9]+)\b/g)) names.add(m[1])
  return names
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) walk(full, out)
    else if (ALL_EXT.has(extname(name)) && !SKIP_FILE_RE.test(name)) out.push(full)
  }
  return out
}

function isCommentLine(line) { return /^\s*(\/\/|\/\*|\*|\{\/\*)/.test(line) && !EXCEPTION_ANY_RE.test(line) }

function exceptionAbove(lines, i) {
  for (const j of [i - 1, i]) {
    if (j >= 0 && /ds-exception:s*[^s*}]/.test(lines[j])) return true
  }
  return false
}

export function scanSource(text, file, opts = {}) {
  const r = { dsImports: [], dsUsages: 0, raw: 0, rawByTag: {}, banned: [], foreign: [], exceptions: 0, dialogs: 0, statusColours: 0, kitGaps: 0 }
  const lines = text.split(/\r?\n/)
  const icons = opts.icons ?? new Set()
  const isCss = extname(file) === '.css'

  // DS imports
  if (!isCss) {
    for (const m of text.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]@pasipoti\/ui['"]/g)) {
      if (/^import\s+type/.test(m[0])) continue
      for (const part of m[1].split(',')) {
        const spec = part.trim()
        if (!spec || spec.startsWith('type ')) continue
        const [orig, alias] = spec.split(/\s+as\s+/)
        const local = (alias ?? orig).trim()
        if (/^[A-Z]/.test(local) && !icons.has(orig.trim())) r.dsImports.push({ name: orig.trim(), local })
      }
    }
    for (const { local } of r.dsImports) {
      const n = (text.match(new RegExp(`<${local}(?=[\\s/>.])`, 'g')) ?? []).length
      r.dsUsages += n
    }
  }

  if (!isCss) {
    const starts = [0]
    for (let k = 0; k < text.length; k++) if (text.charCodeAt(k) === 10) starts.push(k + 1)
    const lineOf = idx => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= idx) lo = mid; else hi = mid - 1 } return lo }
    for (const m of text.matchAll(RAW_RE)) {
      const li = lineOf(m.index)
      if (isCommentLine(lines[li] ?? '')) continue
      if (exceptionAbove(lines, li)) { r.exceptions++; continue }
      r.raw++
      r.rawByTag[m[1]] = (r.rawByTag[m[1]] ?? 0) + 1
    }
  }

  lines.forEach((line, i) => {
    if (GAP_RE.test(line)) r.kitGaps++
    if (isCommentLine(line)) return
    if (!isCss && DIALOG_RE.test(line)) r.dialogs++
    if (!isCss) r.statusColours += (line.match(STATUS_COLOUR_RE) ?? []).length
    const exc = !isCss && exceptionAbove(lines, i)
    if (!isCss) {
      const imp = /(?:from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/.exec(line)
      if (imp && (FOREIGN_UI_RE.test(imp[1]) || (LUCIDE_RE.test(imp[1]) && !opts.allowLucide)) && !/^\s*import\s+type\b/.test(line)) {
        if (exc) r.exceptions++
        else r.foreign.push({ file, line: i + 1, src: imp[1] })
      }
    }
    const hits = findBannedClasses(line)
    if (!isCss && /<(button|Button)\b/.test(line) && ROUNDED_FULL_RE.test(line)) hits.push({ id: 'rounded-full-button', match: 'rounded-full' })
    for (const h of hits) {
      if (exc) { r.exceptions++; continue }
      r.banned.push({ file, line: i + 1, id: h.id, match: h.match })
    }
  })
  return r
}

/** Which kit the app has vendored vs the newest kit next to this script. */
function kitVersionInfo(root) {
  const out = { kitVersion: null, kitLatest: null, kitStale: false }
  try {
    const toolsDir = dirname(fileURLToPath(import.meta.url))
    out.kitLatest = JSON.parse(readFileSync(join(toolsDir, '..', 'package.json'), 'utf8')).version
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
    const dep = { ...pkg.dependencies, ...pkg.devDependencies }['@pasipoti/ui'] ?? ''
    const m = /pasipoti-ui-(\d+\.\d+\.\d+)/.exec(dep) ?? /(\d+\.\d+\.\d+)/.exec(dep)
    out.kitVersion = m ? m[1] : null
    out.kitStale = !!(out.kitVersion && out.kitVersion !== out.kitLatest)
  } catch { /* app without a package.json: leave nulls */ }
  return out
}

export function scanApp(appDir, opts = {}) {
  const root = resolve(appDir)
  const src = existsSync(join(root, 'src')) ? join(root, 'src') : root
  const icons = loadIconNames()
  const files = walk(src)
  const agg = { app: basename(root), filesScanned: files.length, filesWithBanned: 0, dsComponents: {}, dsUsages: 0, raw: 0, rawByTag: {}, banned: [], bannedById: {}, foreign: [], exceptions: 0, filesUsingDs: 0, dialogs: 0, statusColours: 0, kitGaps: 0 }
  for (const f of files) {
    const rel = relative(root, f).replace(/\\/g, '/')
    const r = scanSource(readFileSync(f, 'utf8'), rel, { icons, allowLucide: opts.allowLucide })
    if (r.dsImports.length) agg.filesUsingDs++
    for (const d of r.dsImports) agg.dsComponents[d.name] = (agg.dsComponents[d.name] ?? 0) + 1
    agg.dsUsages += r.dsUsages
    agg.raw += r.raw
    for (const [k, v] of Object.entries(r.rawByTag)) agg.rawByTag[k] = (agg.rawByTag[k] ?? 0) + v
    if (r.banned.length) agg.filesWithBanned++
    for (const b of r.banned) agg.bannedById[b.id] = (agg.bannedById[b.id] ?? 0) + 1
    agg.banned.push(...r.banned)
    agg.foreign.push(...r.foreign)
    agg.exceptions += r.exceptions
    agg.dialogs += r.dialogs
    agg.statusColours += r.statusColours
    agg.kitGaps += r.kitGaps
  }
  const denom = agg.dsUsages + agg.raw
  agg.coveragePct = denom === 0 ? 100 : round1((agg.dsUsages / denom) * 100)
  agg.tokenCompliancePct = agg.filesScanned === 0 ? 100 : round1(((agg.filesScanned - agg.filesWithBanned) / agg.filesScanned) * 100)
  agg.bannedCount = agg.banned.length
  agg.foreignCount = agg.foreign.length
  Object.assign(agg, kitVersionInfo(root))
  return agg
}

const round1 = n => Math.round(n * 10) / 10

export function evaluate(report, t = {}) {
  const fails = []
  if (t.maxRaw != null && report.raw > t.maxRaw) fails.push(`raw elements ${report.raw} > ${t.maxRaw}`)
  if (t.minCoverage != null && report.coveragePct < t.minCoverage) fails.push(`coverage ${report.coveragePct}% < ${t.minCoverage}%`)
  if (t.maxBanned != null && report.bannedCount > t.maxBanned) fails.push(`banned-class hits ${report.bannedCount} > ${t.maxBanned}`)
  if (t.maxDialogs != null && report.dialogs > t.maxDialogs) fails.push(`window.confirm/alert/prompt calls ${report.dialogs} > ${t.maxDialogs}`)
  if (t.maxStatusColours != null && report.statusColours > t.maxStatusColours) fails.push(`raw status-colour classes ${report.statusColours} > ${t.maxStatusColours}`)
  if (t.requireLatestKit && report.kitStale) fails.push(`kit ${report.kitVersion} is not the latest (${report.kitLatest})`)
  if (t.maxForeign != null && report.foreignCount > t.maxForeign) fails.push(`foreign UI imports ${report.foreignCount} > ${t.maxForeign}`)
  return fails
}

export function toMarkdown(reports) {
  const list = Array.isArray(reports) ? reports : [reports]
  const head = '| App | Files | DS usages | Raw elements | Coverage % | Banned-class hits | Foreign UI imports | Exceptions | Token compliance % |\n|---|---|---|---|---|---|---|---|---|\n'
  return head + list.map(r => `| ${r.app} | ${r.filesScanned} | ${r.dsUsages} | ${r.raw} | ${r.coveragePct} | ${r.bannedCount} | ${r.foreignCount} | ${r.exceptions} | ${r.tokenCompliancePct} |`).join('\n') + '\n'
}

function parseArgs(argv) {
  const o = { dirs: [], json: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--json') o.json = true
    else if (a === '--allow-lucide') o.allowLucide = true
    else if (a === '--md') o.md = argv[++i]
    else if (a === '--max-raw') o.maxRaw = Number(argv[++i])
    else if (a === '--min-coverage') o.minCoverage = Number(argv[++i])
    else if (a === '--max-banned') o.maxBanned = Number(argv[++i])
    else if (a === '--max-foreign') o.maxForeign = Number(argv[++i])
    else if (a === '--max-dialogs') o.maxDialogs = Number(argv[++i])
    else if (a === '--max-status-colours') o.maxStatusColours = Number(argv[++i])
    else if (a === '--require-latest-kit') o.requireLatestKit = true
    else if (a === '--strict') { o.maxRaw = 0; o.maxBanned = 0; o.maxForeign = 0; o.maxDialogs = 0; o.requireLatestKit = true }
    else if (a.startsWith('--')) return null
    else o.dirs.push(a)
  }
  return o
}

export function main(argv) {
  const o = parseArgs(argv)
  if (!o || o.dirs.length === 0 || o.dirs.some(d => !existsSync(d))) {
    console.error('Usage: node tools/check-ds-coverage.mjs <appDir>... [--json] [--md out.md] [--max-raw N] [--min-coverage PCT] [--max-banned N] [--max-foreign N] [--max-dialogs N] [--max-status-colours N] [--require-latest-kit] [--strict] [--allow-lucide]')
    return 2
  }
  const reports = o.dirs.map(d => scanApp(d, o))
  let code = 0
  for (const r of reports) {
    r.failures = evaluate(r, o)
    if (r.failures.length) code = 1
  }
  if (o.md) writeFileSync(o.md, toMarkdown(reports))
  if (o.json) {
    console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, (k, v) => (k === 'banned' || k === 'foreign') ? v.slice(0, 200) : v, 2))
  } else {
    for (const r of reports) {
      console.log(`\n${r.app}: ${r.filesScanned} files`)
      console.log(`  DS usages ${r.dsUsages} in ${r.filesUsingDs} files | raw elements ${r.raw} ${JSON.stringify(r.rawByTag)} | coverage ${r.coveragePct}%`)
      console.log(`  banned-class hits ${r.bannedCount} ${JSON.stringify(r.bannedById)} | token compliance ${r.tokenCompliancePct}%`)
      console.log(`  foreign UI imports ${r.foreignCount} | ds-exceptions ${r.exceptions}`)
      console.log(`  window dialogs ${r.dialogs} | raw status colours ${r.statusColours} | kit-gap comments ${r.kitGaps} | kit ${r.kitVersion ?? '?'}${r.kitStale ? ` (STALE, latest ${r.kitLatest})` : ''}`)
      for (const f of r.failures) console.log(`  FAIL: ${f}`)
    }
  }
  return code
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))
