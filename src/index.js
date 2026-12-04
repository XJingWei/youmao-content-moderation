const decisions = new Set(['review', 'block'])
const maxTextLength = 20_000

export function normalizeText(text) {
  return text.normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF]/gu, '').toLowerCase()
}

function hostName(input) {
  if (typeof input !== 'string' || !input.trim() || /[\s:/@?#]/u.test(input)) {
    throw new TypeError('trustedDomains must contain host names')
  }
  const host = new URL('https://' + input).hostname.replace(/\.$/u, '')
  if (!host.includes('.')) throw new TypeError('trusted domain must contain a dot')
  return host
}

export function createModerator({ terms = [], trustedDomains = [], reviewLinkThreshold = 2 } = {}) {
  if (!Array.isArray(terms) || !Array.isArray(trustedDomains)) {
    throw new TypeError('terms and trustedDomains must be arrays')
  }
  if (!Number.isInteger(reviewLinkThreshold) || reviewLinkThreshold < 1) {
    throw new TypeError('reviewLinkThreshold must be a positive integer')
  }

  const ids = new Set()
  const rules = terms.map(rule => {
    if (typeof rule?.id !== 'string' || !rule.id.trim() || ids.has(rule.id) ||
        typeof rule.term !== 'string' || !decisions.has(rule.decision)) {
      throw new TypeError('each term requires a unique id, a term and a review or block decision')
    }
    const term = normalizeText(rule.term).trim()
    if (!term) throw new TypeError('term cannot be blank')
    ids.add(rule.id)
    return { id: rule.id, term, decision: rule.decision }
  })
  const trusted = trustedDomains.map(hostName)

  return function moderate(text) {
    if (typeof text !== 'string' || text.length > maxTextLength) {
      throw new TypeError('text must be a string of at most 20000 UTF-16 code units')
    }
    const normalized = normalizeText(text)
    const reasons = rules.filter(rule => normalized.includes(rule.term))
      .map(({ id, decision }) => ({ type: 'term', id, decision }))

    const urls = new Set()
    for (const [candidate] of normalized.matchAll(/https?:\/\/[^\s<>"'，、。；！？（）【】]+/gu)) {
      let url
      try {
        url = new URL(candidate.replace(/[.,;:!?]+$/u, ''))
      } catch {
        continue
      }
      const host = url.hostname.replace(/\.$/u, '')
      if (trusted.some(domain => host === domain || host.endsWith('.' + domain))) continue
      url.hash = ''
      urls.add(url.href)
    }
    if (urls.size >= reviewLinkThreshold) {
      reasons.push({ type: 'external-links', decision: 'review', count: urls.size })
    }

    const decision = reasons.some(reason => reason.decision === 'block')
      ? 'block'
      : reasons.length ? 'review' : 'allow'
    return { decision, reasons }
  }
}
