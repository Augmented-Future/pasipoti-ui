// Shared banned-pattern definitions. Used by the ESLint rules and by tools/check-ds-coverage.mjs.
// Mirrors scripts/check-design-tokens.mjs (hex, gray, shadow, rounded) and adds blue, palette vars and foreign UI libs.

const V = '(?:[a-z0-9-]+:)*'

/** Class-string rules. Each pattern is non-global; use matchAll helper below. */
export const BANNED_CLASS_RULES = [
  { id: 'raw-hex-class', re: new RegExp(`(?<![\\w-])${V}(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|shadow)-\\[#[0-9a-fA-F]{3,8}\\]`), msg: 'Raw hex colour class. Use a semantic class (bg-action-primary, text-fg-brand, ...).' },
  { id: 'gray-class', re: new RegExp(`(?<![\\w-])${V}(?:bg|text|border|ring|divide|placeholder|from|to|via)-gray-\\d{2,3}(?![\\w-])`), msg: 'text-gray-*/bg-gray-* is banned. Use text-fg-subtle, bg-surface-neutral, border-stroke.' },
  { id: 'blue-class', re: new RegExp(`(?<![\\w-])${V}(?:bg|text|border|ring|divide|from|to|via)-blue-\\d{2,3}(?![\\w-])`), msg: 'text-blue-*/bg-blue-* is banned. Use text-fg-brand, bg-action-primary.' },
  { id: 'banned-shadow', re: new RegExp(`(?<![\\w-])${V}shadow-(?:sm|md|lg|xl|2xl)(?![\\w-])`), msg: 'Use shadow-card, shadow-raised or shadow-overlay.' },
  { id: 'banned-rounded', re: new RegExp(`(?<![\\w-])${V}rounded-(?:2xl|3xl)(?![\\w-])`), msg: 'Use rounded-lg or rounded-xl at most.' },
  { id: 'pal-var', re: /--pal-[a-z0-9-]+/, msg: 'Palette variables (--pal-*) must not be used in components. Use --pds-* semantic tokens or Tailwind semantic classes.' },
]

export const ROUNDED_FULL_RE = new RegExp(`(?<![\\w-])${V}rounded-full(?![\\w-])`)

/** Returns [{rule, match}] for banned classes found in a string. */
export function findBannedClasses(str) {
  const out = []
  for (const r of BANNED_CLASS_RULES) {
    const m = r.re.exec(str)
    if (m) out.push({ id: r.id, msg: r.msg, match: m[0] })
  }
  return out
}

export const RAW_ELEMENTS = ['button', 'input', 'select', 'textarea']
export const DS_REPLACEMENT = { button: 'Button', input: 'Input', select: 'Select', textarea: 'Textarea' }

/** Module specifiers that are foreign UI libraries. 'lucide-react' only counts in app code. */
export const FOREIGN_UI_RE = /^(?:@mui\/.+|react-icons(?:\/.*)?|@fortawesome\/.+|@heroicons\/.+|antd(?:\/.*)?|@ant-design\/.+|@chakra-ui\/.+|react-bootstrap(?:\/.*)?)$/
export const LUCIDE_RE = /^lucide-react(?:\/.*)?$/

export function isForeignUiSource(src) {
  return FOREIGN_UI_RE.test(src) || LUCIDE_RE.test(src)
}

export const EXCEPTION_RE = /ds-exception:\s*(\S.*?)\s*(?:\*\/)?$/
export const EXCEPTION_ANY_RE = /ds-exception\b/
