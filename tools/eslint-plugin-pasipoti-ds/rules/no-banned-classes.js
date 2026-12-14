import { findBannedClasses, ROUNDED_FULL_RE } from '../patterns.js'
import { handleException } from '../exceptions.js'

const BUTTONISH_TAGS = new Set(['button', 'Button', 'IconButton'])

function attrName(a) { return a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' ? a.name.name : null }

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow banned styling classes (raw hex, gray/blue palette, ad-hoc shadows, oversize radius, rounded-full buttons, --pal-* vars).' },
    schema: [],
    messages: {
      banned: '{{msg}} (found "{{match}}")',
      roundedButton: 'rounded-full is only for badges, chips and avatars, never buttons. Use rounded-md.',
      exceptionNeedsReason: 'ds-exception needs a reason: "// ds-exception: <reason>".',
    },
  },
  create(context) {
    function check(node, text) {
      const hits = findBannedClasses(text)
      if (!hits.length) return
      if (handleException(context, node, 'no-banned-classes')) return
      for (const h of hits) context.report({ node, messageId: 'banned', data: { msg: h.msg, match: h.match } })
    }
    return {
      Literal(node) { if (typeof node.value === 'string') check(node, node.value) },
      TemplateElement(node) { check(node, node.value.cooked ?? node.value.raw) },
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return
        const tag = node.name.name
        const attrs = node.attributes
        const cls = attrs.find(a => ['className', 'class'].includes(attrName(a)))
        if (!cls || !cls.value) return
        const src = context.sourceCode.getText(cls.value)
        if (!ROUNDED_FULL_RE.test(src)) return
        const typeAttr = attrs.find(a => attrName(a) === 'type')
        const typeVal = typeAttr && typeAttr.value && typeAttr.value.type === 'Literal' ? typeAttr.value.value : null
        const buttonLike = BUTTONISH_TAGS.has(tag) || attrs.some(a => attrName(a) === 'onClick') ||
          (tag === 'input' && ['button', 'submit'].includes(typeVal)) || attrs.some(a => attrName(a) === 'role' && a.value?.value === 'button')
        if (!buttonLike) return
        if (handleException(context, node, 'no-banned-classes')) return
        context.report({ node: cls, messageId: 'roundedButton' })
      },
    }
  },
}
