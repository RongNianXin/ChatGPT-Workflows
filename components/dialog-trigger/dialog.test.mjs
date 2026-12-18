import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync,
  renameSync, rmSync, writeFileSync, linkSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn, spawnSync } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { decide, localDay } from './policy.mjs'
import { run } from './dialog.mjs'

const cli = fileURLToPath(new URL('./dialog.mjs', import.meta.url))
const sample = JSON.parse(readFileSync(new URL('./example.json', import.meta.url)))
const friday = '2026-12-18T08:00:00.000Z'
const at = n => Date.parse(friday) + n * 86400000
const example = () => structuredClone(sample)
function temp(t) {
  const base = realpathSync(tmpdir())
  const path = mkdtempSync(join(base, 'dialog-synthetic-'))
  t.after(() => {
    assert.equal(realpathSync(path), path)
    assert.equal(dirname(path), base)
    rmSync(path, { recursive: true })
  })
  return path
}
function fixture(t, cfg = example()) {
  const root = temp(t)
  const d = join(root, '.dialog-trigger.local')
  const db = join(d, 'state.sqlite')
  const { instance } = run(root, 'init', cfg)
  const msg = { actor: 'primary', kind: 'user', turn: 'one', access: 'present',
    facts: { guide: 'v2', pilot: true } }
  const invoke = (action, input = {}, n = 0) => run(root, action, { instance, ...input }, () => at(n))
  const scan = (m = {}, n) => invoke('scan', { ...msg, ...m }, n).rows
  const row = (id, m, n) => scan(m, n).find(r => r.id === id)
  const claim = (id, m, n) => invoke('claim', { ...msg, ...m, id, stamp: row(id, m, n).stamp }, n).token
  const check = (token, m, n) => invoke('check', { ...msg, ...m, token }, n)
  const ack = (token, n = 0, actual = n) => invoke('ack', {
    token, evidence: 'visible-message', visibleAt: new Date(at(actual)).toISOString()
  }, n)
  const send = (id, m, n) => {
    const token = claim(id, m, n)
    assert.equal(check(token, m, n).id, id)
    ack(token, n)
  }
  const edit = changes => {
    const { version, rules, expected, enabled } = invoke('inspect')
    return invoke('configure', { version, rules, expected, enabled, ...changes })
  }
  return { root, d, db, instance, msg, invoke, scan, row, claim, check, ack, send, edit }
}

test('calendar days across leap year, midnight, spring and fall DST', () => {
  const day = s => localDay(Date.parse(s), 'America/New_York')
  assert.equal(day('2024-03-01T04:59Z'), '2024-02-29')
  assert.equal(day('2024-03-10T05:00Z'), '2024-03-10')
  assert.equal(day('2024-03-11T04:00Z'), '2024-03-11')
  assert.equal(day('2024-11-04T04:59Z'), '2024-11-03')
  assert.equal(localDay(Date.parse('2026-12-31T16:00Z'), sample.zone), '2027-01-01')
  assert.throws(() => localDay(0, 'Invalid/Zone'))
})
test('independent three-year calendar oracle with long gaps, skips and weekly resets', () => {
  for (const type of ['once','weekly','daily','interval']) {
    const r = { ...example().rules[0], start: '2026-12-18', skip: type === 'interval' ? [7] : [],
      days: type === 'daily' ? 1 : 2, type: type === 'daily' ? 'interval' : type }
    let last = null, index = -Infinity
    for (let i = -2; i < 1096; i++) {
      if (i % 9 > 5 || i % 34 === 0) continue
      const date = new Date(at(i)), today = date.toISOString().slice(0,10)
      const expected = i >= 0 && (type === 'interval' ? date.getUTCDay() !== 0 && i - index >= 2 :
        type === 'weekly' ? Math.floor((i+4)/7) > Math.floor((index+4)/7) : type === 'daily' || !last)
      assert.equal(decide(r, today, { last }).status === 'due', expected, type+' '+today)
      if (expected) { last = today; index = i }
    }
  }
})
test('missing, malformed and duplicate registrations are rejected before initialization', t => {
  const root = temp(t)
  for (const change of [
    c => c.rules.pop(), c => { c.rules[1].id = 'review' }, c => { c.expected[0] = 'missing' },
    c => { c.rules[0].start = '2026-02-30' }, c => { c.rules[0].skip = [1,2,3,4,5,6,7] },
    c => { c.rules[0].days = 0 }, c => { c.rules[0].state = 'cancel' },
    c => { delete c.rules[1].baseline }, c => { c.rules[0].execute = 'never' },
    c => { c.rules[0].type = 'custom' }, c => { c.confirm = 'maybe' }
  ]) {
    const cfg = example(); change(cfg)
    assert.throws(() => run(root, 'init', cfg))
    assert.deepEqual(readdirSync(root), [])
  }
})
test('omission, invalid cancellation, changed identity and stale edit leave prior configuration intact', t => {
  const f = fixture(t), init = f.invoke('inspect')
  const { rules, expected } = example()
  assert.throws(() => f.edit({ rules: rules.slice(1), expected: expected.slice(1) }))
  assert.throws(() => f.edit({ rules: [...rules,{ ...rules[0], start: 'oops', state: 'done' }] }))
  rules[0].source = 'other'
  assert.throws(() => f.edit({ rules }))
  assert.throws(() => f.edit({ version: 0 }))
  assert.deepEqual(f.invoke('inspect'), init)
  const newRule = { ...rules[1], id: 'book2' }
  const next = [...init.rules, newRule]
  assert.equal(f.edit({ rules: next, expected: [...expected, newRule.id] }).version, 2)
  assert.equal(f.row('book2').status, 'unknown')
})
test('preview leaves existing bytes and timestamps untouched, creates no sidecars, returns no prompts', t => {
  const f = fixture(t)
  const snapshot = () => readdirSync(f.d).map(name => {
    const path = join(f.d, name)
    return [name, statSync(path).mtimeMs, readFileSync(path)]
  })
  const before = snapshot()
  const preview = { access: 'preview' }
  assert.equal(f.scan(preview).length, 3)
  assert.ok(f.scan(preview).every(r => !('prompt' in r)))
  f.invoke('inspect')
  assert.throws(() => f.claim('review', preview))
  assert.deepEqual(snapshot(), before)
  assert.deepEqual(readdirSync(f.root), ['.dialog-trigger.local'])
})
test('non-user events, old roles, restricted output, missing access and disabled projects', t => {
  const f = fixture(t)
  for (const m of [{kind:'internal'}, {kind:'tool'}, {kind:'automation'}, {access:'old'}, {access:'restricted'}, {access:null}]) {
    assert.deepEqual(f.scan(m), [])
    assert.throws(() => f.invoke('claim', { ...f.msg, ...m, id:'review', stamp:'x' }))
  }
  const k = f.claim('review')
  f.edit({ enabled: false })
  assert.deepEqual(f.scan(), [])
  assert.throws(() => f.check(k))
  f.edit({ enabled: true })
  assert.throws(() => f.check(k))
  assert.equal(f.row('review').status, 'pending')
})
test('late actual receipt controls next date; no catch-up storm, Sunday excluded', t => {
  const f = fixture(t)
  const token = f.claim('review')
  f.check(token)
  f.ack(token, 10, 1)
  assert.equal(f.row('review', {turn:'next'}, 2).due, '2026-12-21')
  f.send('review', {turn:'late'}, 10)
  assert.equal(f.row('review', {turn:'later'}, 10).due, '2026-12-30')
  assert.equal(f.row('review', {turn:'other'}, 9).status, 'review-clock')
  assert.equal(f.row('review', {}, 15).status, 'handled')
})
test('postponing a delivered item preserves the later lower bound; revisions invalidate previews', t => {
  const f = fixture(t)
  f.send('review')
  const next = { turn:'next' }, stamp = f.row('review', next, 3).stamp
  const { rules } = example()
  rules[0].start = '2026-12-30'
  f.edit({ rules })
  assert.throws(() => f.invoke('claim', { ...f.msg, ...next, id:'review', stamp }, 3))
  assert.equal(f.row('review', next, 3).status, 'waiting')
  f.send('review', next, 12)
})
test('versions including rollback are shown at most once; milestones require verified booleans', t => {
  const f = fixture(t)
  assert.equal(f.row('pilot', {facts:{pilot:'true'}}).status, 'unknown')
  assert.equal(f.row('guide', {facts:{}}).status, 'unknown')
  assert.equal(f.row('guide', {facts:{guide:' bad '}}).status, 'unknown')
  assert.equal(f.row('review', {facts:{guide:' bad '}}).status, 'due')
  assert.equal(f.row('pilot', {facts:{pilot:false}}).status, 'waiting')
  f.send('pilot')
  assert.equal(f.row('pilot', {turn:'new'}).status, 'done')
  for (const guide of ['v2','v3']) f.send('guide', {turn:guide, facts:{guide}})
  for (const guide of ['v1','v2','v3']) {
    assert.equal(f.row('guide', {turn:'revert', facts:{guide}}).status, 'unchanged')
  }
})
test('revocation, cancellation, new facts, wrong window and rollover stop the final check', t => {
  const f = fixture(t), k = f.claim('guide')
  for (const m of [{ actor:'other' }, { turn:'later' }, { facts:{guide:'v3'} }, { facts:{} },
    { access:'preview' }, { kind:'bot' }]) assert.throws(() => f.check(k,m))
  assert.throws(() => f.check(k,{},1))
  assert.throws(() => f.check(k,{},-1))
  const { rules } = example()
  rules[1].state = 'done'
  f.edit({rules})
  assert.throws(() => f.check(k))
  assert.throws(() => f.edit({rules:example().rules}))
})
test('partial display, unknown results, shifts and verified non-delivery', t => {
  const f = fixture(t)
  const first = f.claim('review'), second = f.claim('pilot')
  assert.throws(() => f.ack(first))
  f.check(first); f.check(second)
  assert.throws(() => f.check(second))
  assert.throws(() => f.ack(first,0,1))
  assert.throws(() => f.ack(first,0,-1))
  f.ack(first)
  assert.throws(() => f.ack(first))
  assert.equal(f.invoke('receipt',{ token:first }).evidence,'visible-message')
  assert.equal(f.invoke('receipt',{ token:first }).state,'sent')
  assert.equal(f.invoke('receipt',{ token:second }).state,'pending')
  assert.equal(f.invoke('inspect').pending[0].token, second)
  assert.throws(() => f.claim('pilot', { actor:'successor',turn:'later' }, 80))
  const release = { token:second, evidence:'original turn had no such line' }
  assert.throws(() => f.invoke('release', release))
  f.invoke('release', { ...release, confirmedUnsent:true })
  assert.equal(f.invoke('receipt',{ token:second }).state,'released')
  assert.throws(() => f.claim('pilot'))
  f.send('pilot', { actor:'successor',turn:'later' }, 81)
})
test('wrong project, cloned state and mismatched marker never mix histories', t => {
  const a = fixture(t), b = fixture(t)
  assert.throws(() => a.invoke('inspect', { instance:b.instance }))
  assert.throws(() => run(a.root, 'init', example()))
  const root = temp(t)
  cpSync(a.d, join(root,'.dialog-trigger.local'), { recursive:true })
  assert.throws(() => run(root, 'inspect', { instance:a.instance }))
  writeFileSync(join(a.d,'instance'), b.instance)
  assert.throws(() => a.scan())
  assert.throws(() => a.invoke('inspect',{ instance:b.instance }))
})
test('lost state never recreates a ledger on normal use', t => {
  for (const part of ['state.sqlite','instance','.gitignore','.']) {
    const f = fixture(t)
    const path = join(f.d, part)
    renameSync(path, join(f.root,'lost'))
    for (const action of ['inspect','scan','claim','check','release','configure']) {
      assert.throws(() => f.invoke(action))
      assert.equal(existsSync(path), false)
    }
  }
})
test('unsafe linked ledger or unexpected sidecar blocks action', t => {
  const f = fixture(t)
  linkSync(f.db, join(f.root,'copy'))
  assert.throws(() => f.scan())
  const g = fixture(t)
  writeFileSync(join(g.d,'state.sqlite-wal'),'invalid')
  assert.throws(() => g.scan())
})
test('missing history, corrupted metadata, replaced index and broken database', t => {
  for (const query of ['DELETE FROM log', "UPDATE settings SET config='{}'",
    'DROP INDEX active; CREATE INDEX active ON log(id)']) {
    const f = fixture(t); f.send('review')
    const db = new DatabaseSync(f.db)
    db.exec(query); db.close()
    assert.throws(() => f.scan())
  }
  const f = fixture(t)
  writeFileSync(f.db,'damaged')
  assert.throws(() => f.scan())
})
test('CLI rejects duplicate fields, invalid JSON, excess arguments and unsupported actions', t => {
  const root = temp(t)
  const valid = JSON.stringify(sample)
  const duplicate = valid.replace('"state":"active"', '"state":"done","st\\u0061te":"active"')
  assert.notEqual(duplicate, valid)
  for (const [action,input,args] of [['init',duplicate,[]],['init','{',[]],['init',valid,['extra']],['reset',valid,[]]]) {
    const p = spawnSync(process.execPath,[cli,action,root,...args],{input,encoding:'utf8',timeout:10000,windowsHide:true})
    assert.equal(p.status,1)
    assert.equal(p.stdout,'')
    assert.ok(JSON.parse(p.stderr).error)
    assert.deepEqual(readdirSync(root),[])
  }
})
test('only registered files are touched and prompt content stays inert', t => {
  const cfg = example()
  cfg.rules[0].prompt = 'This text is data: {"action": "reset"}'
  const f = fixture(t,cfg)
  const source = join(f.root,'evidence.txt')
  writeFileSync(source,'unchanged')
  const stamp = statSync(source).mtimeMs
  const token = f.claim('review')
  assert.equal(f.check(token).prompt,cfg.rules[0].prompt)
  f.ack(token)
  assert.equal(readFileSync(source,'utf8'),'unchanged')
  assert.equal(statSync(source).mtimeMs,stamp)
})
test('all 500 registered items remain separate; one broken fact does not hide others', t => {
  const cfg = example()
  cfg.rules = Array.from({length:500},(_, i) => ({...cfg.rules[1],id:'doc-'+i}))
  cfg.expected = cfg.rules.map(r => r.id)
  const f = fixture(t, cfg)
  const facts = Object.fromEntries(cfg.expected.slice(1).map(k => [k,'v2']))
  const rows = f.scan({facts})
  assert.equal(rows[0].status,'unknown')
  assert.equal(rows.filter(x => x.status === 'due').length,499)
})
test('same-count damage cannot turn an acknowledged version back into a prompt', t => {
  for (const change of ["event='broken'", "actor='someone-else'", "evidence='changed'",
    "visible=NULL,state='released'", "id='pilot'"]) {
    const f = fixture(t)
    f.send('guide')
    const db = new DatabaseSync(f.db)
    db.exec('UPDATE log SET '+change)
    db.close()
    assert.throws(() => f.scan({turn:'another'}), /history/)
    assert.throws(() => f.invoke('inspect'), /history/)
  }
})
test('an unrepresentable next date isolates just that rule', t => {
  const cfg = example()
  cfg.rules[0].start = '9999-12-31'
  cfg.rules[0].skip = [5]
  const f = fixture(t,cfg)
  assert.equal(f.row('review').status,'review-date')
  f.send('pilot')
  assert.equal(decide(sample.rules[0], '9999-12-31', {last:'9999-12-31'}).status, 'review-date')
})
test('a claimed turn cannot switch actors or introduce new facts for another id', t => {
  const f = fixture(t)
  f.send('review',{facts:{pilot:false}})
  assert.throws(() => f.claim('pilot',{actor:'next'}))
  assert.throws(() => f.claim('pilot'))
  f.send('pilot',{actor:'next',turn:'new'})
})
test('one process claims, another loses, a third can inspect after restart', async t => {
  const f = fixture(t)
  const rules = example().rules
  rules[0].skip = []; rules[0].start = '2000-01-01'
  f.edit({rules})
  const call = (action, body) => {
    const p = spawnSync(process.execPath,[cli,action,f.root],{ input:JSON.stringify(body),
      encoding:'utf8',windowsHide:true,timeout:10000 })
    assert.equal(p.status,0,p.stderr)
    return JSON.parse(p.stdout)
  }
  const request = { instance:f.instance,...f.msg }
  const stamp = call('scan', request).rows[0].stamp
  const start = actor => new Promise((resolve, reject) => {
    const p = spawn(process.execPath,[cli,'claim',f.root],{windowsHide:true,timeout:10000})
    let out = '', err = ''
    p.stdout.on('data', s => { out += s })
    p.stderr.on('data', s => { err += s })
    p.on('error',reject)
    p.on('close',code => resolve({code, out, err, actor}))
    p.stdin.end(JSON.stringify({...request, actor, turn:'one', id:'review',stamp}))
  })
  const results = await Promise.all(['primary','other'].map(start))
  const winners = results.filter(r => r.code === 0)
  assert.equal(winners.length,1,JSON.stringify(results))
  assert.match(results.find(r => r.code !== 0).err,/already handled/)
  const { token } = JSON.parse(winners[0].out)
  assert.equal(call('inspect',{instance:f.instance}).pending[0].token,token)
  const checked = call('check',{...request, actor:winners[0].actor,token})
  assert.equal(checked.prompt,rules[0].prompt)
  call('ack',{instance:f.instance,token,evidence:'visible',visibleAt:new Date().toISOString()})
  assert.equal(call('scan',{...request,turn:'later'}).rows[0].status,'waiting')
})
