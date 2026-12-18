// No I/O. Dates are ISO calendar days in the project's zone, never elapsed 24h blocks.
export function requireThat(ok, message) {
  if (!ok) throw new Error(message)
}
export function fields(value, names) {
  requireThat(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every(k => names.includes(k)), 'Expected an object with known fields only')
}
export function label(s, length = 160) {
  requireThat(typeof s === 'string' && s.length <= length && s.trim() === s && s &&
    !/[\u0000-\u001f\u007f]/.test(s), 'Invalid or missing text')
  return s
}
function day(d) {
  requireThat(typeof d === 'string' && /^[1-9]\d{3}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d), 'Invalid calendar day')
  return d
}
const weekday = d => new Date(d).getUTCDay() || 7
function add(d, n) {
  const next = new Date(Date.parse(d) + n * 86400000)
  return next.getUTCFullYear() > 9999 ? null : next.toISOString().slice(0, 10)
}

export function localDay(ms, zone) {
  label(zone, 80)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(ms)
  const { year, month, day: date } = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return day([year, month, date].join('-'))
}

const extras = new Map([
  ['once', []], ['interval', ['days']], ['weekly', []],
  ['version', ['baseline']], ['milestone', []]
])
export function validateRules(expected, rules, previous = []) {
  requireThat(Array.isArray(rules) && rules.length > 0 && rules.length <= 500 &&
    Array.isArray(expected) && expected.length === rules.length &&
    new Set(expected).size === expected.length, 'Incomplete or duplicate inventory')
  const seen = new Map()
  for (const r of rules) {
    requireThat(extras.has(r?.type), 'Unknown rule type')
    fields(r, ['id', 'source', 'owner', 'prompt', 'state', 'start', 'skip', 'type', ...extras.get(r.type)])
    requireThat(/^[a-z][a-z0-9_-]{0,63}$/.test(label(r.id)) &&
      expected.includes(r.id) && !seen.has(r.id), 'Unexpected or duplicate id')
    seen.set(r.id, r)
    label(r.source); label(r.owner); label(r.prompt, 500); day(r.start)
    requireThat(['active', 'paused', 'done'].includes(r.state), 'Invalid state')
    if (r.type === 'interval') requireThat(Number.isInteger(r.days) &&
      r.days >= 1 && r.days <= 3660, 'Invalid interval')
    if (r.type === 'version') label(r.baseline)
    if (r.skip !== undefined) requireThat(Array.isArray(r.skip) && r.skip.length < 7 &&
      new Set(r.skip).size === r.skip.length && r.skip.every(n => Number.isInteger(n) &&
        n >= 1 && n <= 7), 'Invalid skipped weekdays')
  }
  for (const old of previous) {
    const r = seen.get(old.id)
    requireThat(r && r.type === old.type && r.source === old.source &&
      r.baseline === old.baseline && (old.state !== 'done' || r.state === 'done'),
    'Do not drop, reopen or repurpose an id')
  }
}

// "seen" refers to the current version, including non-consecutive repeats.
// Call on validated rules. Missing facts cannot prove that an event occurred.
export function decide(rule, today, { last = null, seen = false } = {}, fact) {
  day(today)
  if (rule.state !== 'active') return { status: rule.state }
  if (last && day(last) > today) return { status: 'review-clock' }
  if (last && ['once', 'milestone'].includes(rule.type)) return { status: 'done' }
  let due = rule.start
  if (last && ['interval', 'weekly'].includes(rule.type)) {
    const next = add(last, rule.type === 'weekly' ? 8 - weekday(last) : rule.days)
    if (!next) return { status: 'review-date' }
    if (next > due) due = next
  }
  const skipped = d => rule.skip?.includes(weekday(d))
  if (today > due && skipped(today)) due = today
  while (skipped(due)) {
    due = add(due, 1)
    if (!due) return { status: 'review-date' }
  }
  if (today < due) return { status: 'waiting', due }
  if (rule.type === 'version') {
    try { label(fact) } catch { return { status: 'unknown' } }
    if (rule.baseline === fact || seen) return { status: 'unchanged' }
  }
  if (rule.type === 'milestone') {
    if (typeof fact !== 'boolean') return { status: 'unknown' }
    if (!fact) return { status: 'waiting' }
  }
  return { status: 'due', due }
}
