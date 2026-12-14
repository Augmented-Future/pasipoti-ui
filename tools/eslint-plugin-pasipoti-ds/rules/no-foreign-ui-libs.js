import { FOREIGN_UI_RE, LUCIDE_RE } from '../patterns.js'
import { handleException } from '../exceptions.js'

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow UI/icon libraries other than @pasipoti/ui (MUI, react-icons, FontAwesome, Heroicons, antd, Chakra, react-bootstrap, direct lucide-react).' },
    schema: [{ type: 'object', properties: { allowLucide: { type: 'boolean' } }, additionalProperties: false }],
    messages: {
      foreign: '"{{src}}" is not allowed. Use components from @pasipoti/ui.',
      lucide: 'Import icons from @pasipoti/ui, not directly from "lucide-react".',
      exceptionNeedsReason: 'ds-exception needs a reason: "// ds-exception: <reason>".',
    },
  },
  create(context) {
    const allowLucide = !!context.options[0]?.allowLucide
    function check(node, src) {
      if (typeof src !== 'string') return
      let id = null
      if (FOREIGN_UI_RE.test(src)) id = 'foreign'
      else if (LUCIDE_RE.test(src) && !allowLucide) id = 'lucide'
      if (!id) return
      if (handleException(context, node, 'no-foreign-ui-libs')) return
      context.report({ node, messageId: id, data: { src } })
    }
    return {
      ImportDeclaration(node) { if (node.importKind !== 'type') check(node, node.source.value) },
      ExportNamedDeclaration(node) { if (node.source) check(node, node.source.value) },
      ExportAllDeclaration(node) { check(node, node.source.value) },
      ImportExpression(node) { if (node.source.type === 'Literal') check(node, node.source.value) },
      CallExpression(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments[0]?.type === 'Literal') check(node, node.arguments[0].value)
      },
    }
  },
}
