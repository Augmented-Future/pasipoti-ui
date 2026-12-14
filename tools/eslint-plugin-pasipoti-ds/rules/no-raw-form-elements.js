import { RAW_ELEMENTS, DS_REPLACEMENT } from '../patterns.js'
import { handleException } from '../exceptions.js'

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow raw <button>, <input>, <select>, <textarea>; use the @pasipoti/ui components.' },
    schema: [],
    messages: {
      raw: 'Raw <{{tag}}>. Use <{{ds}}> from @pasipoti/ui, or add a "// ds-exception: <reason>" comment on the previous line.',
      exceptionNeedsReason: 'ds-exception needs a reason: "// ds-exception: <reason>".',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return
        const tag = node.name.name
        if (!RAW_ELEMENTS.includes(tag)) return
        if (handleException(context, node, 'no-raw-form-elements')) return
        context.report({ node, messageId: 'raw', data: { tag, ds: DS_REPLACEMENT[tag] } })
      },
    }
  },
}
