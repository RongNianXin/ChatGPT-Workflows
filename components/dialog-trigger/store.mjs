// A separate ledger for one trusted local project. No discovery, network or migration.
import { createHash, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { lstatSync, mkdirSync, readFileSync, realpathSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fields, label, localDay, requireThat as guard, validateRules } from './policy.mjs'

export const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex')
const schema = [
  'CREATE TABLE settings (config TEXT NOT NULL, digest TEXT NOT NULL, history TEXT NOT NULL) STRICT',
  'CREATE TABLE log (token TEXT PRIMARY KEY, id TEXT NOT NULL, actor TEXT NOT NULL, turn TEXT NOT NULL,' +
  ' turnKey TEXT NOT NULL, stamp TEXT NOT NULL, event TEXT NOT NULL, reserved INTEGER NOT NULL, checked INTEGER,' +
  " state TEXT NOT NULL CHECK(state IN ('pending','sent','released')), visible INTEGER, evidence TEXT," +
  " UNIQUE(id, turn), CHECK((state='sent') = (visible IS NOT NULL))) STRICT",
  "CREATE UNIQUE INDEX active ON log(id) WHERE state='pending'",
  "CREATE UNIQUE INDEX delivered ON log(id,event) WHERE state='sent'",
  'CREATE INDEX latest ON log(id,visible)',
  'CREATE INDEX conversations ON log(turn)'
]
// Hash all fields, including evidence, in stable token order inside the transaction.
// This detects accidental damage, not a privileged writer replacing both copies.
function historyDigest(db) {
  const digest = createHash('sha256')
  const rows = db.prepare('SELECT json_array(token,id,actor,turn,turnKey,stamp,event,reserved,' +
    'checked,state,visible,evidence) AS data FROM log ORDER BY token')
  for (const row of rows.iterate()) digest.update(row.data).update('\n')
  return digest.digest('hex')
}
function regular(path) {
  const stat = lstatSync(path)
  guard(stat.isFile() && stat.nlink === 1 && realpathSync(path) === path, 'Unsafe local record')
}
function location(root) {
  const path = resolve(label(root, 4096))
  guard(realpathSync(path) === path && lstatSync(path).isDirectory(), 'Use the real project directory')
  const dir = join(path, '.dialog-trigger.local')
  return { dir, dbPath: join(dir, 'state.sqlite'), marker: join(dir, 'instance'), binding: hash(path) }
}

export function save(db, config) {
  db.prepare('UPDATE settings SET config=?,digest=?').run(JSON.stringify(config), hash(config))
}

export function initialize(root, input) {
  fields(input, ['confirm', 'project', 'zone', 'expected', 'rules'])
  guard(input.confirm === 'verified-new', 'Only explicitly verified new projects can initialize')
  const { project, zone, expected, rules } = input
  label(project); localDay(Date.now(), zone); validateRules(expected, rules)
  const { dir, dbPath, marker, binding } = location(root)
  const instance = randomUUID()
  const config = { format: 2, project, instance, binding, zone, version: 1, enabled: true, expected, rules }
  // Never fill in a half-created or previously used directory.
  mkdirSync(dir, { mode: 0o700 })
  const opts = { flag: 'wx', mode: 0o600 }
  writeFileSync(join(dir, '.gitignore'), '*\n', opts)
  writeFileSync(dbPath, '', opts)
  const db = new DatabaseSync(dbPath)
  try {
    db.exec('BEGIN IMMEDIATE')
    for (const sql of schema) db.exec(sql)
    db.prepare('INSERT INTO settings VALUES(?,?,?)').run(JSON.stringify(config), hash(config), historyDigest(db))
    db.exec('COMMIT')
  } finally { db.close() }
  writeFileSync(marker, instance + '\n', opts)
  return { project, instance, version: 1 }
}

export function transaction(root, instance, write, action) {
  const { dir, dbPath, marker, binding } = location(root)
  guard(lstatSync(dir).isDirectory() && realpathSync(dir) === dir, 'Unsafe state directory')
  const permitted = ['instance', '.gitignore', 'state.sqlite', 'state.sqlite-journal']
  for (const name of readdirSync(dir)) {
    guard(permitted.includes(name), 'Unexpected file in the private state directory')
    if (name === 'state.sqlite-journal') {
      try { regular(join(dir, name)) } catch (e) {
        if (e.code !== 'ENOENT') throw e // another window just committed
      }
    }
  }
  regular(dbPath); regular(marker); regular(join(dir, '.gitignore'))
  guard(readFileSync(join(dir, '.gitignore'), 'utf8') === '*\n', 'Missing privacy guard')
  guard(readFileSync(marker, 'utf8').trim() === label(instance), 'Wrong instance')
  const db = new DatabaseSync(dbPath, { readOnly: !write })
  try {
    db.exec('PRAGMA busy_timeout=3000; PRAGMA trusted_schema=OFF')
    db.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN')
    const definitions = db.prepare('SELECT sql FROM sqlite_schema WHERE sql IS NOT NULL').all()
    guard(definitions.length === schema.length && schema.every(sql =>
      definitions.some(row => row.sql === sql)), 'Incompatible ledger schema')
    const rows = db.prepare('SELECT * FROM settings').all()
    guard(rows.length === 1, 'Missing settings')
    const config = JSON.parse(rows[0].config)
    guard(config.format === 2 && config.instance === instance && config.binding === binding &&
      hash(config) === rows[0].digest, 'Unverified configuration or project location')
    guard(rows[0].history === historyDigest(db), 'Damaged or incomplete history')
    validateRules(config.expected, config.rules)
    const result = action(db, config)
    if (write) db.prepare('UPDATE settings SET history=?').run(historyDigest(db))
    db.exec('COMMIT')
    return result
  } finally { db.close() } // Rolls back any failed transaction.
}
