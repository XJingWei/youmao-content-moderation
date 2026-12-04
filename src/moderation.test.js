import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createModerator, normalizeText } from './index.js'

test('normalizes full-width characters and prioritizes block over review', () => {
  const moderate = createModerator({ terms: [
    { id: 'a', term: 'promo', decision: 'review' },
    { id: 'b', term: '示例码', decision: 'block' }
  ] })
  assert.equal(normalizeText('ＰＲＯ\u200BＭＯ'), 'promo')
  const result = moderate('ＰＲＯＭＯ 使用示例码')
  assert.equal(result.decision, 'block')
  assert.deepEqual(result.reasons.map(reason => reason.id), ['a', 'b'])
})

test('counts distinct external links and accepts exactly the trusted domain or a subdomain', () => {
  const moderate = createModerator({ trustedDomains: ['example.org'], reviewLinkThreshold: 2 })
  assert.equal(moderate('https://docs.example.org/ https://outside.example/ https://outside.example/#dup').decision, 'allow')
  assert.deepEqual(moderate('https://notexample.org/ https://example.org.example/').reasons, [
    { type: 'external-links', decision: 'review', count: 2 }
  ])
})

test('rejects invalid policies and oversized input', () => {
  assert.throws(() => createModerator({ reviewLinkThreshold: 0 }), TypeError)
  assert.throws(() => createModerator({ terms: [{ id: 'empty', term: '', decision: 'review' }] }), TypeError)
  assert.throws(() => createModerator()('x'.repeat(20_001)), TypeError)
})

test('JSONL CLI reports malformed rows and continues with valid rows', () => {
  const run = spawnSync(process.execPath, ['src/cli.js', 'examples/policy.json', '-'], {
    input: '{"id":"a","text":"正常"}\ninvalid\n{"id":"b","text":"演示返佣码"}\n',
    encoding: 'utf8'
  })
  assert.equal(run.status, 2)
  const [allowed, invalid, blocked] = run.stdout.trim().split('\n').map(JSON.parse)
  assert.equal(allowed.decision, 'allow')
  assert.equal(invalid.line, 2)
  assert.equal(blocked.decision, 'block')
})
