#!/usr/bin/env node
import { createReadStream } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { createModerator } from './index.js'

async function run([policyPath, inputPath, ...extra]) {
  if (!policyPath || !inputPath || extra.length) {
    console.error('Usage: youmao-moderate <policy.json> <input.jsonl|->')
    return 2
  }
  const moderate = createModerator(JSON.parse(await readFile(policyPath, 'utf8')))
  const input = inputPath === '-' ? process.stdin : createReadStream(inputPath, 'utf8')
  // Check the file is readable before wiring it into readline.
  if (inputPath !== '-') await new Promise((resolve, reject) => {
    input.once('open', resolve)
    input.once('error', reject)
  })
  const lines = createInterface({ input, crlfDelay: Infinity })
  let line = 0
  let exitCode = 0
  for await (const record of lines) {
    line += 1
    if (!record.trim()) continue
    try {
      const { id, text } = JSON.parse(record)
      if (typeof id !== 'string' || !id.trim()) throw new TypeError('id must be a non-empty string')
      console.log(JSON.stringify({ id, ...moderate(text) }))
    } catch (error) {
      console.log(JSON.stringify({ line, error: error.message }))
      exitCode = 2
    }
  }
  return exitCode
}

try {
  process.exitCode = await run(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
