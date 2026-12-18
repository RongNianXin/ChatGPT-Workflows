// A self-contained simulation. No live messages, credentials or project paths.
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { run } from './dialog.mjs'

if (import.meta.main) {
  const base = realpathSync(tmpdir())
  const root = mkdtempSync(join(base, 'dialog-demo-'))
  try {
    const config = JSON.parse(readFileSync(new URL('./example.json', import.meta.url)))
    const { instance } = run(root, 'init', config)
    const clock = () => Date.parse('2026-12-18T08:00:00.000Z')
    const request = (action, data) => run(root, action, { instance, ...data }, clock)
    const msg = { kind: 'user', actor: 'window-a', turn: 'turn-1', access: 'present',
      facts: { guide: 'v2', pilot: true } }
    const { rows } = request('scan', msg)
    console.log('模拟首条对话 / first eligible turn')
    for (const { id, status, stamp } of rows) {
      if (status !== 'due') continue
      const { token } = request('claim', { ...msg, id, stamp })
      const { prompt } = request('check', { ...msg, token })
      console.log('-', id, prompt)
      // Only the demo simulates a receipt. A live caller must verify display first.
      request('ack', { token, visibleAt: new Date(clock()).toISOString(), evidence: 'demo-line-' + id })
    }
    const next = request('scan', { ...msg, actor: 'window-b', turn: 'turn-2' })
    console.log('模拟换窗后的新增提示 / due after handover:', next.rows.filter(row => row.status === 'due').length)
  } finally {
    if (realpathSync(root) !== root || dirname(root) !== base) throw Error('Temporary directory changed')
    rmSync(root, { recursive: true })
  }
}
