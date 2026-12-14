import noRawFormElements from './rules/no-raw-form-elements.js'
import noBannedClasses from './rules/no-banned-classes.js'
import noForeignUiLibs from './rules/no-foreign-ui-libs.js'
export { getExceptions, resetExceptions } from './exceptions.js'

const rules = {
  'no-raw-form-elements': noRawFormElements,
  'no-banned-classes': noBannedClasses,
  'no-foreign-ui-libs': noForeignUiLibs,
}

const plugin = {
  meta: { name: 'eslint-plugin-pasipoti-ds', version: '0.1.0' },
  rules,
  configs: {},
}

// Flat config: import ds from './tools/eslint-plugin-pasipoti-ds/index.js'; export default [ds.configs.recommended]
plugin.configs.recommended = {
  name: 'pasipoti-ds/recommended',
  files: ['**/*.{js,jsx,ts,tsx}'],
  plugins: { 'pasipoti-ds': plugin },
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: {
    'pasipoti-ds/no-raw-form-elements': 'error',
    'pasipoti-ds/no-banned-classes': 'error',
    'pasipoti-ds/no-foreign-ui-libs': 'error',
  },
}

export default plugin
