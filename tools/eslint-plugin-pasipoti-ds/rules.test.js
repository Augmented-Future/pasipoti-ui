import { RuleTester } from 'eslint'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import plugin, { getExceptions, resetExceptions } from './index.js'

const tester = new RuleTester({ languageOptions: { ecmaVersion: 2022, sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } } })
const { rules } = plugin

test('no-raw-form-elements', () => {
  tester.run('no-raw-form-elements', rules['no-raw-form-elements'], {
    valid: [
      'const a = <Button>Hi</Button>',
      'const a = <Input name="x" />',
      '// ds-exception: native file picker\nconst a = <input type="file" />',
      'const a = (\n  <div>\n    {/* ds-exception: hidden CSRF field */}\n    <input type="hidden" />\n  </div>\n)',
    ],
    invalid: [
      { code: 'const a = <button>x</button>', errors: [{ messageId: 'raw' }] },
      { code: 'const a = <input type="text" />', errors: [{ messageId: 'raw' }] },
      { code: 'const a = <select></select>', errors: [{ messageId: 'raw' }] },
      { code: 'const a = <textarea />', errors: [{ messageId: 'raw' }] },
      { code: '// ds-exception:\nconst a = <input type="checkbox" />', errors: [{ messageId: 'exceptionNeedsReason' }] },
      { code: '// ds-exception: stale\n\nconst a = <input type="checkbox" />', errors: [{ messageId: 'raw' }] },
    ],
  })
})

test('no-banned-classes', () => {
  tester.run('no-banned-classes', rules['no-banned-classes'], {
    valid: [
      'const a = <div className="bg-action-primary text-fg shadow-card rounded-lg" />',
      'const a = <span className="rounded-full px-2" />',
      'const a = <Button className="rounded-md" />',
      'const a = <div className="hover:bg-surface-neutral" />',
      '// ds-exception: third party embed\nconst a = <div className="bg-[#fff]" />',
    ],
    invalid: [
      { code: 'const a = <div className="bg-[#193059]" />', errors: [{ messageId: 'banned' }] },
      { code: 'const a = <p className="text-gray-500" />', errors: [{ messageId: 'banned' }] },
      { code: 'const a = <p className="hover:bg-blue-600" />', errors: [{ messageId: 'banned' }] },
      { code: 'const a = <p className="shadow-lg" />', errors: [{ messageId: 'banned' }] },
      { code: 'const a = <p className="rounded-2xl" />', errors: [{ messageId: 'banned' }] },
      { code: 'const a = <div className={`p-2 ${x} shadow-md`} />', errors: [{ messageId: 'banned' }] },
      { code: 'const s = "var(--pal-navy-700)"', errors: [{ messageId: 'banned' }] },
      { code: 'const a = <button className="rounded-full">x</button>', errors: [{ messageId: 'roundedButton' }] },
      { code: 'const a = <Button className="rounded-full" />', errors: [{ messageId: 'roundedButton' }] },
      { code: 'const a = <div onClick={f} className="rounded-full" />', errors: [{ messageId: 'roundedButton' }] },
    ],
  })
})

test('no-foreign-ui-libs', () => {
  tester.run('no-foreign-ui-libs', rules['no-foreign-ui-libs'], {
    valid: [
      "import { Button, Search } from '@pasipoti/ui'",
      "import React from 'react'",
      { code: "import { A } from 'lucide-react'", options: [{ allowLucide: true }] },
      "// ds-exception: legacy chart lib\nimport { Chart } from '@mui/x-charts'",
    ],
    invalid: [
      { code: "import { Button } from '@mui/material'", errors: [{ messageId: 'foreign' }] },
      { code: "import { FaBeer } from 'react-icons/fa'", errors: [{ messageId: 'foreign' }] },
      { code: "import { x } from '@fortawesome/react-fontawesome'", errors: [{ messageId: 'foreign' }] },
      { code: "import { x } from '@heroicons/react/24/solid'", errors: [{ messageId: 'foreign' }] },
      { code: "import { Button } from 'antd'", errors: [{ messageId: 'foreign' }] },
      { code: "import { Box } from '@chakra-ui/react'", errors: [{ messageId: 'foreign' }] },
      { code: "import { Modal } from 'react-bootstrap'", errors: [{ messageId: 'foreign' }] },
      { code: "import { Search } from 'lucide-react'", errors: [{ messageId: 'lucide' }] },
      { code: "const m = require('@mui/material')", errors: [{ messageId: 'foreign' }] },
    ],
  })
})

test('ds-exception comments are counted', () => {
  resetExceptions()
  tester.run('no-raw-form-elements', rules['no-raw-form-elements'], {
    valid: ['// ds-exception: reason one\nconst a = <input type="hidden" />'],
    invalid: [],
  })
  assert.ok(getExceptions().length >= 1)
  assert.equal(getExceptions()[0].reason, 'reason one')
})

test('recommended config shape', () => {
  const c = plugin.configs.recommended
  assert.equal(c.rules['pasipoti-ds/no-raw-form-elements'], 'error')
  assert.ok(c.plugins['pasipoti-ds'].rules['no-banned-classes'])
})
