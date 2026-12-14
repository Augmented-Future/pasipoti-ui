import { EXCEPTION_RE, EXCEPTION_ANY_RE } from './patterns.js'

/** Registry so tooling can count how many ds-exception comments suppressed a report. */
const used = []
export function getExceptions() { return used.slice() }
export function resetExceptions() { used.length = 0 }

/**
 * Looks for a `ds-exception: reason` comment on the line directly above `node`
 * (or on the same line). Returns { reason } | { missingReason: true } | null.
 */
export function findException(context, node) {
  const sc = context.sourceCode ?? context.getSourceCode()
  const line = node.loc.start.line
  for (const c of sc.getAllComments()) {
    const end = c.loc.end.line
    if (end !== line - 1 && end !== line) continue
    if (end === line && c.loc.start.column > node.loc.start.column) continue
    if (!EXCEPTION_ANY_RE.test(c.value)) continue
    const m = EXCEPTION_RE.exec(c.value.trim())
    if (!m) return { missingReason: true }
    return { reason: m[1] }
  }
  return null
}

/** Returns true when the report must be suppressed. Reports missing reason itself. */
export function handleException(context, node, ruleId) {
  const ex = findException(context, node)
  if (!ex) return false
  if (ex.missingReason) {
    context.report({ node, messageId: 'exceptionNeedsReason' })
    return true
  }
  used.push({ rule: ruleId, reason: ex.reason, file: context.filename ?? context.getFilename?.(), line: node.loc.start.line })
  return true
}
