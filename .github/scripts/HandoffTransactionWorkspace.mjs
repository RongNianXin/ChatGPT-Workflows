// A versioned, read-only projection of the four validated control write targets.
// No temporary rollback, arbitrary exclusions, or acceptance of unrelated drift.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { byteDigest as hash, resolveSource, controlPaths } from './HandoffControl.mjs';
import { canonicalJson } from './HandoffSeal.mjs';
import { FULL_WORKSPACE_ALGORITHM, collectScopedWorkspaceBaseline } from './HandoffWorkspaceScope.mjs';
import { validateWorkspaceAmendment } from './HandoffWorkspaceAmendment.mjs';
import { inspectTracking } from './Inspect-WorkspaceTracking.mjs';

const assert = (condition, message) => { if (!condition) throw new Error(`workspace changed during transaction: ${message}`); };
const digest = value => hash(Buffer.from(JSON.stringify(value)));
function run(root, args) {
  const admission = inspectTracking({ projectRoot: root });
  assert(admission.result === 'PASS' && admission.complete, `Git admission blocked: ${admission.error?.code ?? admission.result}`);
  assert(admission.observation_scope.unobserved_gitlinks.length === 0, 'Git admission blocked: INCOMPLETE_GIT_SCOPE');
  const command = args[0] === 'diff' ? ['diff', '--no-ext-diff', '--no-textconv', ...args.slice(1)] : args;
  const result = spawnSync('git', ['--no-pager', '--no-optional-locks', '-c', 'core.fsmonitor=false',
    '-c', 'core.untrackedCache=false', '-c', 'status.submoduleSummary=false', '-C', root, ...command],
  { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024, timeout: 30000, shell: false, windowsHide: true,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' } });
  assert(result.status === 0, `cannot read Git ${args[0]}`);
  return result.stdout;
}
function refsFor(plan, options) {
  const root = fs.realpathSync(options.sourceRoot);
  return plan.map(item => path.relative(root, resolveSource(item, options)).replaceAll('\\', '/'))
    .filter(ref => ref !== '..' && !ref.startsWith('../') && !path.isAbsolute(ref));
}
function strip(full, parts) {
  let result = Buffer.from(full);
  for (const part of parts) {
    const bytes = Buffer.from(part, 'base64');
    if (!bytes.length) continue;
    const at = result.indexOf(bytes);
    assert(at >= 0 && result.indexOf(bytes, at + bytes.length) < 0, 'ambiguous control diff; preserve the candidate and use an explicitly scoped baseline');
    result = Buffer.concat([result.subarray(0, at), result.subarray(at + bytes.length)]);
  }
  return hash(result);
}
function observe(workspace, plan, options) {
  const root = options.sourceRoot, refs = refsFor(plan, options), required = workspace.required_untracked?.map(item => item.path_ref) ?? [];
  const controlModes = plan.map(item => {
    const stat = fs.lstatSync(resolveSource(item, options));
    assert(stat.isFile() && !stat.isSymbolicLink(), 'control target must remain an ordinary file');
    return process.platform === 'win32' ? 'FILE' : stat.mode & 0o777;
  });
  const index = run(root, ['ls-files', '--stage', '-z']).toString('base64');
  if (workspace.inflight_scope) {
    const scoped = collectScopedWorkspaceBaseline(root, required, workspace.inflight_scope, true);
    // The existing scope decides which index entries are protected.
    return { refs, controlModes, scoped: true, ...scoped.evidence };
  }
  const tokens = run(root, ['status', '--porcelain=v1', '-z']).toString('utf8').split('\0').filter(Boolean), statuses = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]; statuses.push(token);
    if (/[RC]/.test(token.slice(0, 2))) {
      const old = tokens[++i];
      assert(!refs.includes(token.slice(3)) && !refs.includes(old), 'control rename or copy is outside the write plan');
      statuses.push(old);
    }
  }
  const untrackedRefs = new Set(run(root, ['ls-files', '-z', '--others', '--exclude-standard']).toString('utf8').split('\0').filter(Boolean));
  for (const ref of required) untrackedRefs.add(ref);
  const untracked = [...untrackedRefs].sort().map(ref => {
    const file = path.resolve(root, ref), rel = path.relative(fs.realpathSync(root), fs.realpathSync(file));
    assert(rel && rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel), 'untracked evidence escapes root');
    return { path_ref: ref, sha256: hash(fs.readFileSync(file)) };
  });
  const diffArgs = ['diff', '--binary', 'HEAD', '--'];
  const diff = run(root, diffArgs).toString('base64');
  const paths = refs.map(ref => `:(literal)${ref}`);
  // Recheck all targets together in a clean tree. If any changed, keep Git's
  // individual patch bytes (including its per-path rename handling).
  const stillClean = !diff && paths.length > 1 && !run(root, [...diffArgs, ...paths]).length;
  const controlDiffs = stillClean ? paths.map(() => '') :
    paths.map(ref => run(root, [...diffArgs, ref]).toString('base64'));
  return { refs, controlModes, scoped: false, index, statuses, untracked, diff, controlDiffs };
}
function protectedEvidence(evidence) {
  const refs = new Set(evidence.refs), status = evidence.statuses.filter(token => !refs.has(token.slice(3)));
  if (evidence.scoped) return { controlModes: evidence.controlModes, index: digest(evidence.protectedIndex), statuses: status,
    worktree: evidence.worktree.filter(item => !refs.has(item.path_ref)), untracked: evidence.strictUntracked.filter(item => !refs.has(item.path_ref)) };
  return { controlModes: evidence.controlModes, index: evidence.index, statuses: status, diff: strip(Buffer.from(evidence.diff, 'base64'), evidence.controlDiffs), untracked: evidence.untracked.filter(item => !refs.has(item.path_ref)) };
}
function projectAuthorityJournal(live, before, journal, previous, options, intent) {
  const tx = intent.transaction, unsigned = { ...intent }; delete unsigned.recovery_digest;
  assert(intent.record_type === 'handoff-authority-recovery-intent' &&
    hash(Buffer.from(canonicalJson(unsigned))) === intent.recovery_digest &&
    intent.event_id === options.eventId &&
    canonicalJson(tx.workspace_projection) === canonicalJson(journal.workspace_projection) &&
    canonicalJson(tx.plan) === canonicalJson(journal.plan) &&
    canonicalJson(tx.observation) === canonicalJson(previous), 'authority journal projection binding changed');
  const intentRef = path.relative(fs.realpathSync(options.sourceRoot),
    path.join(fs.realpathSync(options.sealDirectory), `handoff-authority-recovery.${intent.previous_sequence}.${intent.recovery_digest}.json`)).replaceAll('\\', '/');
  assert(canonicalJson(JSON.parse(fs.readFileSync(resolveSource({ path_ref: intentRef }, options)))) === canonicalJson(intent),
    'authority journal projection requires the original immutable intent');
  const file = controlPaths(previous, options).journal, stat = fs.lstatSync(file);
  assert(stat.isFile() && !stat.isSymbolicLink(), 'authority journal must remain an ordinary file');
  const expected = { protocol_version: 2, record_type: 'handoff-authority-recovery-transaction',
    status: 'PREPARED', event_id: intent.event_id, intent_digest: intent.recovery_digest,
    intent_source: { root_ref: 'source_root', path_ref: intentRef } };
  assert(fs.readFileSync(file).equals(Buffer.from(`${JSON.stringify(expected, null, 2)}\n`)),
    'authority journal differs from exact own PREPARED bytes');
  const ref = path.relative(fs.realpathSync(options.sourceRoot), fs.realpathSync(file)).replaceAll('\\', '/');
  // Only this event's exact journal transition is projected; the immutable
  // before proof and every unrelated file/index entry remain unchanged.
  // Scoped evidence protects required files in both arrays.
  const projected = { ...live };
  for (const field of live.scoped ? ['strictUntracked', 'worktree'] : ['untracked']) {
    const old = before[field].filter(item => item.path_ref === ref);
    if (!old.length) continue;
    assert(old.length === 1 && typeof tx.prior_journal === 'string' &&
      old[0].sha256 === hash(Buffer.from(tx.prior_journal, 'base64')),
      'authority prior journal is not the protected original bytes');
    const current = live[field].filter(item => item.path_ref === ref);
    assert(current.length === 1 && current[0].sha256 === hash(fs.readFileSync(file)),
      'authority journal evidence path changed');
    projected[field] = live[field].map(item => item.path_ref === ref ? { ...item, sha256: old[0].sha256 } : item);
  }
  return projected;
}
function validateBefore(evidence, previous, plan, options) {
  assert(JSON.stringify(evidence.refs) === JSON.stringify(refsFor(plan, options)), 'write scope changed');
  const fp = previous.workspace.worktree_fingerprint;
  if (evidence.scoped) {
    assert(digest(evidence.worktree) === fp.tracked_diff_sha256 && digest(evidence.strictUntracked) === fp.untracked_digest && digest(evidence.protectedIndex) === fp.index_sha256, 'before evidence does not match sealed scoped workspace');
  } else {
    assert(hash(Buffer.from(evidence.diff, 'base64')) === fp.tracked_diff_sha256 && digest(evidence.untracked) === fp.untracked_digest, 'before evidence does not match sealed workspace');
    if (fp.algorithm === FULL_WORKSPACE_ALGORITHM) assert(hash(Buffer.from(evidence.index, 'base64')) === fp.index_sha256, 'before index does not match sealed workspace');
  }
  protectedEvidence(evidence); // Reject ambiguous projections before mutation.
}
export function captureTransactionWorkspace(previous, plan, options) {
  const effective = validateWorkspaceAmendment(previous, options);
  const evidence = observe(effective.workspace, plan, options);
  validateBefore(evidence, effective, plan, options);
  return options.workspaceAmendment ? { version: 3, amendment: structuredClone(options.workspaceAmendment), before: evidence } : { version: 2, before: evidence };
}
export function verifyTransactionWorkspace(journal, previous, options, authorityIntent = null) {
  const proof = journal.workspace_projection;
  assert([2, 3].includes(proof?.version), 'unknown projection version');
  const effective = proof.version === 3 ? validateWorkspaceAmendment(previous, { ...options, workspaceAmendment: proof.amendment }, false) : previous;
  if (proof.version === 3) for (const ref of proof.amendment.deletions) {
    const file = path.join(options.sourceRoot, ref);
    let exists = true; try { fs.lstatSync(file); } catch (error) { if (error.code === 'ENOENT') exists = false; else throw error; }
    assert(!exists, 'deleted original reappeared');
  }
  validateBefore(proof.before, effective, journal.plan, options);
  for (const item of journal.plan) assert([item.before_sha256, item.after_sha256].includes(hash(fs.readFileSync(resolveSource(item, options)))), 'control byte conflict');
  for (const field of ['head', 'tree']) {
    const live = run(options.sourceRoot, ['rev-parse', field === 'tree' ? 'HEAD^{tree}' : 'HEAD']).toString('utf8').trim();
    assert(live === previous.workspace[field], `${field} changed`);
  }
  const branch = spawnSync('git', ['-C', options.sourceRoot, 'symbolic-ref', '--short', '-q', 'HEAD'], { encoding: 'utf8' });
  assert([0, 1].includes(branch.status) && (branch.stdout.trim() || 'HEAD') === previous.workspace.branch, 'branch changed');
  let live = observe(effective.workspace, journal.plan, options);
  if (authorityIntent) live = projectAuthorityJournal(live, proof.before, journal, previous, options, authorityIntent);
  assert(JSON.stringify(protectedEvidence(live)) === JSON.stringify(protectedEvidence(proof.before)), 'unrelated worktree or index changed');
}
