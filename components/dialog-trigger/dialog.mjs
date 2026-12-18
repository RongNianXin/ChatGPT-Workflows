import { randomUUID } from 'node:crypto'
import { decide, fields, label, localDay, requireThat as guard, validateRules } from './policy.mjs'
import { hash, initialize, save, transaction } from './store.mjs'

const context = ['instance', 'kind', 'actor', 'turn', 'access', 'facts']
const options = {
  inspect: ['instance'],
  receipt: ['instance', 'token'],
  configure: ['instance', 'version', 'enabled', 'rules', 'expected'],
  scan: context, claim: [...context, 'id', 'stamp'], check: [...context, 'token'],
  ack: ['instance', 'token', 'evidence', 'visibleAt'],
  release: ['instance', 'token', 'evidence', 'confirmedUnsent']
}
function pending(db, token) {
  const row = db.prepare("SELECT * FROM log WHERE token=? AND state='pending'").get(label(token))
  guard(row, 'No matching pending item')
  return row
}

function inspect(db, c) {
  const unresolved = db.prepare("SELECT id,actor,turn,token,reserved,checked FROM log WHERE state='pending'").all()
  return { project: c.project, version: c.version, zone: c.zone, enabled: c.enabled,
    expected: c.expected, rules: c.rules, pending: unresolved }
}
function configure(db, c, input) {
  guard(input.version === c.version, 'Stale edit: inspect the current version first')
  const { enabled, expected, rules } = input
  guard(typeof enabled === 'boolean', 'Specify enabled explicitly')
  validateRules(expected, rules, c.rules)
  const version = c.version + 1
  save(db, { ...c, enabled, expected, rules, version })
  return { version, enabled }
}

function settle(db, action, input, now) {
  const row = pending(db, input.token)
  const evidence = label(input.evidence, 300)
  let visible = null
  if (action === 'ack') {
    const value = label(input.visibleAt)
    visible = Date.parse(value)
    guard(Number.isFinite(visible) && new Date(visible).toISOString() === value &&
      row.checked !== null && visible >= row.checked && visible <= now,
    'Expected the actual UTC display time between check and now')
  } else guard(input.confirmedUnsent === true, 'Prove non-delivery before releasing')
  const state = action === 'ack' ? 'sent' : 'released'
  db.prepare('UPDATE log SET state=?,visible=?,evidence=? WHERE token=?')
    .run(state, visible, evidence, row.token)
  return { id: row.id, state, visible }
}

function evaluate(db, c, rule, day, fact, turn, reserved = false) {
  const id = rule.id
  if (!reserved) {
    if (db.prepare("SELECT 1 FROM log WHERE id=? AND state='pending'").get(id)) return { id, status: 'pending' }
    if (db.prepare('SELECT 1 FROM log WHERE id=? AND turn=?').get(id, turn)) return { id, status: 'handled' }
  }
  const latest = db.prepare('SELECT MAX(visible) t FROM log WHERE id=?').get(id).t
  const last = latest === null ? null : localDay(latest, c.zone)
  const event = rule.type === 'version' ? hash(typeof fact === 'string' ? fact : null)
    : ['once', 'milestone'].includes(rule.type) ? 'once' : day
  const seen = Boolean(db.prepare("SELECT 1 FROM log WHERE id=? AND event=? AND state='sent'").get(id, event))
  const result = decide(rule, day, { last, seen }, fact)
  const stamp = hash([c.instance, c.version, id, day, turn, event, latest])
  return { id, ...result, last, ...(result.status === 'due' ? { stamp, event } : {}) }
}

function onMessage(db, c, action, msg, now) {
  const { kind, access, actor, turn, facts = {} } = msg
  const allowed = c.enabled && kind === 'user' && (access === 'present' || access === 'preview')
  if (action === 'scan' && !allowed) return { skipped: true, rows: [] }
  guard(allowed && (action === 'scan' || access === 'present'), 'Not an eligible presentation')
  label(turn); label(actor)
  fields(facts, c.rules.filter(r => ['version','milestone'].includes(r.type)).map(r => r.id))
  const today = localDay(now, c.zone)
  // No write on preview. The first reservation binds the batch to its actor and facts.
  const turnKey = hash([actor, today, c.version, Object.keys(facts).sort().map(k => [k, facts[k]])])
  const prior = db.prepare('SELECT turnKey FROM log WHERE turn=? LIMIT 1').get(turn)
  if (action !== 'check' && prior && prior.turnKey !== turnKey) {
    guard(action === 'scan', 'Turn already handled with a different context')
    const open = new Set(db.prepare("SELECT id FROM log WHERE state='pending'").all().map(r => r.id))
    return { today, version: c.version,
      rows: c.rules.map(({id}) => ({id, status: open.has(id) ? 'pending' : 'handled'})) }
  }
  const view = (r, reserved) => evaluate(db, c, r, today, Object.hasOwn(facts, r.id) ? facts[r.id] : undefined,
    turn, reserved)
  if (action === 'scan') return { today, version: c.version, rows: c.rules.map(r => view(r, false)) }
  const row = action === 'check' ? pending(db, msg.token) : null
  const rule = c.rules.find(r => r.id === (row?.id ?? msg.id))
  guard(rule, 'Unknown rule')
  const result = view(rule, Boolean(row))
  guard(result.status === 'due' && result.stamp === (row?.stamp ?? msg.stamp),
    'Not due, already handled or stale input')
  if (row) {
    guard(row.actor === actor && row.turn === turn && now >= row.reserved && row.checked === null,
      'Wrong window, clock or repeated check')
    db.prepare('UPDATE log SET checked=? WHERE token=?').run(now, row.token)
    // Prompt text is data. Only the host can show a message and confirm it later.
    return { id: rule.id, prompt: rule.prompt, source: rule.source, owner: rule.owner }
  }
  const token = randomUUID()
  db.prepare("INSERT INTO log(token,id,actor,turn,turnKey,stamp,event,reserved,state) VALUES(?,?,?,?,?,?,?,?,'pending')")
    .run(token, rule.id, actor, turn, turnKey, result.stamp, result.event, now)
  return { id: rule.id, token }
}

// The trusted caller authenticates the window, permissions, event and evidence.
// The injectable clock is for isolated tests. The CLI only uses system time.
export function run(root, action, input, clock = Date.now) {
  if (action === 'init') return initialize(root, input)
  guard(Object.hasOwn(options, action), 'Unknown command')
  fields(input, options[action])
  return transaction(root, input.instance, !['scan', 'inspect', 'receipt'].includes(action), (db, config) => {
    if (action === 'inspect') return inspect(db, config)
    if (action === 'receipt') {
      const record = db.prepare('SELECT id,turn,actor,state,reserved,checked,visible,evidence FROM log WHERE token=?')
        .get(label(input.token))
      guard(record, 'Unknown receipt')
      return record
    }
    if (action === 'configure') return configure(db, config, input)
    const now = clock()
    if (action === 'ack' || action === 'release') return settle(db, action, input, now)
    return onMessage(db, config, action, input, now)
  })
}

// JSON.parse silently keeps the last duplicate field. In particular, never let
// an earlier cancellation disappear behind a second "state" in the same rule.
function parseInput(text) {
  const value = JSON.parse(text)
  const objects = []
  for (const match of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
    const token = match[0]
    if (token === '{') objects.push(new Set())
    else if (token === '}') objects.pop()
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0, -1))
      guard(!objects.at(-1).has(key), 'Duplicate JSON field')
      objects.at(-1).add(key)
    }
  }
  return value
}

if (import.meta.main) {
  try {
    const [, , action, root] = process.argv
    guard(process.argv.length === 4 && !process.stdin.isTTY,
      'Usage: node dialog.mjs ACTION PROJECT_DIRECTORY < input.json')
    const chunks = []
    let size = 0
    for await (const chunk of process.stdin) {
      size += chunk.length
      guard(size <= 2_000_000, 'Oversized input')
      chunks.push(chunk)
    }
    const input = parseInput(new TextDecoder('utf8', { fatal: true }).decode(Buffer.concat(chunks)))
    console.log(JSON.stringify(run(root, action, input)))
  } catch (error) {
    console.error(JSON.stringify({ error: error instanceof SyntaxError ? 'Invalid JSON' : error.message }))
    process.exitCode = 1
  }
}
