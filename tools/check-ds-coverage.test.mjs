import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scanSource, scanApp, evaluate, toMarkdown, main } from './check-ds-coverage.mjs'

test('scanSource counts DS usages, raw elements, banned classes, foreign imports, exceptions', () => {
  const code = [
    "import { Button, Input as Field, type ButtonProps } from '@pasipoti/ui'",
    "import { Box } from '@mui/material'",
    "import { Search } from 'lucide-react'",
    'export const A = () => (',
    '  <div className="bg-gray-100 shadow-lg">',
    '    <Button>a</Button><Button>b</Button><Field />',
    '    <button className="x">raw</button>',
    '    {/* ds-exception: native file picker */}',
    '    <input type="file" />',
    '    <button className="rounded-full">pill</button>',
    '  </div>',
    ')',
  ].join('\n')
  const r = scanSource(code, 'A.tsx')
  assert.equal(r.dsUsages, 3)
  assert.equal(r.raw, 2)
  assert.equal(r.exceptions, 1)
  assert.equal(r.foreign.length, 2)
  assert.deepEqual(r.banned.map(b => b.id).sort(), ['banned-shadow', 'gray-class', 'rounded-full-button'].sort())
})

test('scanApp aggregates, computes coverage and thresholds', () => {
  const d = mkdtempSync(join(tmpdir(), 'dscov-'))
  try {
    mkdirSync(join(d, 'src'))
    writeFileSync(join(d, 'src', 'a.tsx'), "import { Button } from '@pasipoti/ui'\nexport const A = () => <><Button/><Button/><Button/><input/></>\n")
    writeFileSync(join(d, 'src', 'b.tsx'), 'export const B = () => <div className="text-blue-500"/>\n')
    writeFileSync(join(d, 'src', 'c.css'), '.x { color: var(--pal-navy-700); }\n')
    const r = scanApp(d)
    assert.equal(r.filesScanned, 3)
    assert.equal(r.dsUsages, 3)
    assert.equal(r.raw, 1)
    assert.equal(r.coveragePct, 75)
    assert.equal(r.bannedCount, 2)
    assert.equal(r.tokenCompliancePct, 33.3)
    assert.deepEqual(evaluate(r, { maxRaw: 0 }).length, 1)
    assert.deepEqual(evaluate(r, { maxRaw: 5, minCoverage: 70, maxBanned: 5 }), [])
    assert.match(toMarkdown(r), /75/)
    assert.equal(main([d, '--json', '--max-raw', '0']), 1)
    assert.equal(main([d, '--json', '--max-raw', '9']), 0)
    assert.equal(main([]), 2)
  } finally { rmSync(d, { recursive: true, force: true }) }
})


test('counts multi-line raw elements', () => {
  const r = scanSource('const a = (\n  <button\n    type="button"\n    onClick={x}\n  >\n    Go\n  </button>\n)', 'a.tsx')
  assert.equal(r.raw, 1)
})

test('honours a ds-exception written as a JSX comment', () => {
  const r = scanSource('<div>\n  {/* ds-exception: hidden file input */}\n  <input type="file" />\n</div>', 'a.tsx')
  assert.equal(r.raw, 0)
  assert.equal(r.exceptions, 1)
})

test('a ds-exception without a reason does not count as an exception', () => {
  const r = scanSource('// ds-exception:\n<input />', 'a.tsx')
  assert.equal(r.raw, 1)
})

test('icons imported from the kit are not design-system component usage', () => {
  const icons = new Set(['Search'])
  const r = scanSource("import { Button, Search } from '@pasipoti/ui'\n<Button><Search /></Button>", 'a.tsx', { icons })
  assert.equal(r.dsUsages, 1)
})

test('counts real window dialogs (not comments), raw status colours and kit-gap comments', () => {
  const r = scanSource(
    [
      "// Replaces window.prompt('x') (a comment: not counted)",
      "const a = window.confirm('Delete?')",
      "const b = window.prompt('Name', '')",
      "const c = <span className=\"text-green-700 bg-amber-100 text-fg\" />",
      "// kit-gap: needs a Slider",
    ].join('\n'),
    'a.tsx',
  )
  assert.equal(r.dialogs, 2)
  assert.equal(r.statusColours, 2)
  assert.equal(r.kitGaps, 1)
})

test('--strict fails an app that still has dialogs or a stale kit', () => {
  const report = { raw: 0, bannedCount: 0, foreignCount: 0, dialogs: 3, coveragePct: 100, statusColours: 0, kitStale: true, kitVersion: '0.3.4', kitLatest: '0.3.8' }
  const fails = evaluate(report, { maxRaw: 0, maxBanned: 0, maxForeign: 0, maxDialogs: 0, requireLatestKit: true })
  assert.ok(fails.some((f) => f.includes('window.confirm/alert/prompt')))
  assert.ok(fails.some((f) => f.includes('not the latest')))
})
