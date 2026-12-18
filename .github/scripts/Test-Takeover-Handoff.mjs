// Synthetic journey regression: one receiving window, no return to the old writer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { appendSeal, prepareTransition, readChain, verifyChain, verifyControlIdentity, validateSeal } from './HandoffSeal.mjs';
import { readGitWorkspaceBaseline } from './Prepare-Handoff.mjs';
import { takeoverHandoff, recoverTakeover, rollbackTakeover, renderCurrent } from './Takeover-Handoff.mjs';
import { controlPaths, withControlLock, withControlTransaction } from './HandoffControl.mjs';
import { verifyHandoffCandidate } from './Verify-Handoff-Candidate.mjs';
import { createWorkspaceAmendment, validateWorkspaceAmendment } from './HandoffWorkspaceAmendment.mjs';
import { enterSyntheticSuite, runTimedCase } from './SyntheticTestRuntime.mjs';
import { groups } from './HandoffTestGroups.mjs';
const args = process.argv.slice(2);
const listing = args.includes('--list-cases');
const grouped = args.includes('--group');
const group = grouped ? groups.find(item => item.id === args[1]) : null;
if (grouped) assert.ok(args.length === 2 && args[0] === '--group' && group, 'invalid handoff group');
if (listing) assert.equal(args.length, 1);
const synthetic = await enterSyntheticSuite(import.meta.url, { timeoutMs: grouped ? 3600000 : 1200000 });

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cache = path.join(root, '.codex-manual-cache');
assert.equal(synthetic.runSync('git', ['-C', root, 'check-ignore', '--quiet', '--', '.codex-manual-cache/direct-probe']).status, 0, 'synthetic cache must be Git-ignored');
fs.mkdirSync(cache, { recursive: true });
const temp = fs.mkdtempSync(path.join(cache, 'direct-'));
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const workflowRoot = path.join(root, '总指挥工作流/第二代总指挥的工作模式');
const manifestPath = path.join(workflowRoot, '规则刷新manifest.json');
const recipient = { writerId: 'SYNTHETIC-NEW', platformTaskId: '11111111-1111-4111-8111-111111111111', projectKey: 'SYNTHETIC' };
let count = 0;
function fixture(external = false, overrides = {}, englishDeclarations = false, preparationFields = '', layout = '', scoped = false, existingChange = false, requiredOriginal = false, localManifest = false) {
  const base = path.join(temp, String(++count)); fs.mkdirSync(base);
  const sourceRoot = path.join(base, 'source'); fs.mkdirSync(sourceRoot);
  const externalControlPlaneRoot = external ? path.join(base, 'external') : undefined;
  if (external) fs.mkdirSync(externalControlPlaneRoot);
  const git = args => { const r = synthetic.runSync('git', ['-C', sourceRoot, ...args], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  git(['init', '--quiet', '--initial-branch=main']);
  fs.writeFileSync(path.join(sourceRoot, '.gitignore'), '.control/\n.codex-private/receiver-state-adoption/\n');
  fs.writeFileSync(path.join(sourceRoot, 'probe.txt'), 'base\n');
  const localManifestRef = '总指挥工作流/第二代总指挥的工作模式/规则刷新manifest.json';
  if (localManifest) { fs.mkdirSync(path.dirname(path.join(sourceRoot, localManifestRef)), { recursive: true }); fs.copyFileSync(manifestPath, path.join(sourceRoot, localManifestRef)); }
  git(['add', '--', '.gitignore', 'probe.txt']);
  if (localManifest) git(['add', '--', localManifestRef]);
  git(['-c', 'user.name=Synthetic Test', '-c', 'user.email=test@example.invalid', 'commit', '--quiet', '-m', 'synthetic']);
  git(['remote', 'add', 'origin', sourceRoot]);
  fs.writeFileSync(path.join(sourceRoot, 'task_plan.md'), '<a id="current-plan"></a>\n# 总指挥研发计划与续接入口\n');
  fs.writeFileSync(path.join(sourceRoot, 'progress.md'), '# Progress Log\n');
  const stamp = '2026-01-01T00:00:00.000Z', sources = {};
  for (const name of ['status_index', 'central_work_items', 'current_view', 'central_entry', 'workflow_enablement']) {
    const rootRef = external ? 'external_control_plane' : 'source_root';
    const metadata = name === 'status_index' ? { generation: 1, writer_id: 'SYNTHETIC-OLD', platform_task_id: 'UNKNOWN' }
      : { status_index: '.control/status_index.md', root_ref: rootRef, ...(name === 'workflow_enablement' ? { central_entry: '.control/central_entry.md', central_entry_root_ref: rootRef } : {}) };
    const body = `<!-- CURRENT:BEGIN -->\n<!-- ${name === 'status_index' ? 'CONTROL_IDENTITY' : 'CONTROL_NAVIGATION'}: ${JSON.stringify(metadata)} -->\n${name === 'status_index' ? '项目键：SYNTHETIC\n' : ''}${name === 'workflow_enablement' ? '状态：enabled\n' : ''}${englishDeclarations && (name !== 'workflow_enablement' || englishDeclarations === 'all') ? 'writer_id: SYNTHETIC-OLD\ngeneration=1\nplatform_task_id: UNKNOWN\n' : ''}<!-- CURRENT:END -->\n<!-- HISTORY:BEGIN -->\nPreserved synthetic history\n`;
    const pathRef = `.control/${layout === 'shared' && name === 'central_work_items' ? 'central_entry' : name}.md`, file = path.join(externalControlPlaneRoot || sourceRoot, pathRef);
    // Fixture declarations describe the outgoing CURRENT identity. The receiver's
    // fresh platform ID is introduced only by the takeover renderer under test.
    const declarations = preparationFields;
    const preparedBody = name === 'workflow_enablement' ? body : body.replace('<!-- CURRENT:END -->', `${declarations}<!-- CURRENT:END -->`);
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, preparedBody);
    sources[name] = { owner: 'synthetic', path_ref: pathRef, root_ref: rootRef, digest: hash(Buffer.from(preparedBody)), fact_cutoff: stamp };
  }
  for (const [name, pathRef] of [['task_contract', 'task_plan.md'], ['progress', 'progress.md']]) {
    const bytes = fs.readFileSync(path.join(sourceRoot, pathRef));
    sources[name] = { owner: 'synthetic', path_ref: pathRef, root_ref: 'source_root', digest: hash(bytes), fact_cutoff: stamp };
  }
  if (layout === 'untracked-entry') fs.writeFileSync(path.join(sourceRoot, '.gitignore'), '.control/*\n!.control/central_entry.md\n.codex-private/receiver-state-adoption/\n');
  else if (layout) {
    git(['add', '-f', '--', `.control/${layout === 'index' ? 'status_index' : 'central_entry'}.md`]);
    git(['-c', 'user.name=Synthetic Test', '-c', 'user.email=test@example.invalid', 'commit', '--quiet', '-m', 'synthetic layout']);
  }
  const sealDirectory = path.join(base, 'seals');
  if (existingChange) fs.appendFileSync(path.join(sourceRoot, 'probe.txt'), 'original accepted change\n');
  const required = requiredOriginal ? [{ path_ref: 'original.txt', sha256: hash(Buffer.from('original untracked\n')), reason: 'synthetic original' }] : [];
  if (requiredOriginal) fs.writeFileSync(path.join(sourceRoot, 'original.txt'), 'original untracked\n');
  let inflightScope = null;
  if (scoped) {
    fs.mkdirSync(path.join(sourceRoot, 'business'));
    fs.writeFileSync(path.join(sourceRoot, 'business/probe.txt'), 'independent activity');
    const ownershipRef = '.control/ownership.json', ownership = Buffer.from('{"owner":"synthetic-worker"}\n');
    fs.writeFileSync(path.join(sourceRoot, ownershipRef), ownership);
    sources.ownership = { owner: 'synthetic', path_ref: ownershipRef, digest: hash(ownership), fact_cutoff: stamp };
    inflightScope = { excluded_roots: [{ path_ref: 'business', owner: 'synthetic-worker', reason: 'independent activity', ownership_source_ref: ownershipRef }] };
  }
  const draft = { schema_version: 3, record_type: 'handoff-seal', generation: 1, writer_id: 'SYNTHETIC-OLD', old_writer_status: 'UNKNOWN', fact_cutoff: stamp, sealed_at: stamp, event_id: 'synthetic-material', sources, source_digest_status: 'PASS', rule_baseline: { rule_version: JSON.parse(fs.readFileSync(manifestPath)).rule_version, manifest_sha256: hash(fs.readFileSync(manifestPath)) }, objective: { summary: 'synthetic', breakpoint: 'read-only' }, prohibitions: ['remote-write'], communications: { status: 'NONE' }, workspace: { root_ref: '<PROJECT_ROOT>', ...readGitWorkspaceBaseline(sourceRoot), required_untracked: [] }, remote: { status: 'PASS', default_ref: 'refs/heads/main', head: git(['rev-parse', 'HEAD']), observed_at: stamp }, control_handoff_confidence: 'HIGH', candidate_verification_status: 'PASS', switch_status: 'READY', handoff_phase: 'MATERIAL_PREPARED', runtime_acceptance_status: 'NOT_RUN', professional_acceptance_status: 'NOT_APPLICABLE', transition: null, migration: null, invalidation_conditions: ['source drift'], seal_digest: '' };
  Object.assign(draft, overrides);
  if (requiredOriginal) draft.workspace = { ...draft.workspace, ...readGitWorkspaceBaseline(sourceRoot, required.map(f => f.path_ref)), required_untracked: required };
  if (scoped) draft.workspace = { root_ref: '<PROJECT_ROOT>', ...readGitWorkspaceBaseline(sourceRoot, [], inflightScope), required_untracked: [] };
  const material = appendSeal(sealDirectory, draft, { sourceRoot, externalControlPlaneRoot });
  const confirmation = { protocol_version: 1, origin: 'CURRENT_OPERATOR_MESSAGE', evidence_ref: 'synthetic-direct-confirmation', confirmed_at: new Date().toISOString(), project_key: 'SYNTHETIC', previous_seal_digest: material.seal_digest, old_generation: 1, old_writer_id: 'SYNTHETIC-OLD', old_writer_status: 'STOPPED_DISPATCH', recipient_writer_id: recipient.writerId, recipient_platform_id: recipient.platformTaskId, scope: 'HANDOFF_PREPARE_COMMIT_ONLY', transfer_confirmed: true };
  return { sourceRoot, externalControlPlaneRoot, sealDirectory, workflowRoot, manifestPath: localManifest ? path.join(sourceRoot, localManifestRef) : manifestPath, recipient, confirmation, eventId: 'synthetic-takeover', material, git };
}
const versionsOnly = process.argv.includes('--versions-only');
let passed = 0;
function recordPass(name) {
  passed++;
  console.log('PASS: ' + name);
  // The group's own watchdog cannot observe the outer batch's progress.
  process.send?.({ type: 'test-milestone' });
}
const resumeAt = process.argv.indexOf('--from-check');
const resumeName = resumeAt < 0 ? null : process.argv[resumeAt + 1];
assert.ok(resumeAt < 0 || resumeName, 'missing --from-check name');
let resumeReached = resumeAt < 0;
function check(name, fn, versionCase = false) {
  if (listing) { console.log('CASE: ' + name); return; }
  if (group && !group.names.includes(name)) return;
  if (versionsOnly && !versionCase) return;
  if (!resumeReached) { if (name !== resumeName) return; resumeReached = true; }
  if (process.argv.includes('--repair-only') && !/repair/i.test(name)) return;
  runTimedCase(name, fn); recordPass(name);
}

check('repair preserves frozen version5 bytes and version6 through version9 golden bytes', () => {
  const previous = { generation: 1, writer_id: 'SYNTHETIC-OLD', event_id: 'synthetic-material',
    rule_baseline: { rule_version: 'synthetic-rules', manifest_sha256: 'a'.repeat(64) },
    objective: { summary: 'synthetic', breakpoint: 'read-only' } };
  const before = Buffer.from('<!-- CURRENT:BEGIN -->\n<!-- CONTROL_IDENTITY: {"generation":1,"writer_id":"SYNTHETIC-OLD","platform_task_id":"22222222-2222-4222-8222-222222222222"} -->\nold queue\n<!-- CURRENT:END -->\n<!-- HISTORY:BEGIN -->\n');
  const expected = {
    5: '19209bbb83aedc4b4c388d22738018694e3e24d9d6a4a2e38e6ba0fe63545190',
    6: '6c424f8ed1064807cccfc1b6593532c72a8ba4b5cd515581b84ed2f610d4cf22',
    7: '17cf7a16d67d4c44c84ea6fd29da528f5591435bacbbc937ab96a1c70d456199',
    8: 'f04d286640f09e9dab559c42a063ce4c8ce8806480db93a941bdd17bebc66887',
    9: 'dd3d1d57ce663cc2eb3d6ea1a945f1100487fb3ccf13b09bb09c5b4596169b92'
  };
  for (const [version, digest] of Object.entries(expected)) {
    assert.equal(hash(renderCurrent(before, previous, recipient, Number(version), 'synthetic-event')), digest);
  }
});

const one = listing || versionsOnly || (group && !group.names.includes('one receiving call completes without a separately delivered ticket')) ? undefined : fixture();
check('preflight refuses a tracked private index before recommending stop', () => {
  const f = fixture(false, {}, false, '', 'index');
  const result = verifyHandoffCandidate(f);
  assert.equal(result.status, 'BLOCKED'); assert.equal(result.rotation.can_stop_old, false);
  assert.match(result.errors.join(';'), /CONTROL_STORAGE|ignored and untracked/);
  assert.match(result.actions.join(';'), /未停旧时不得建议停旧/);
  assert.match(result.actions.join(';'), /已停旧时不得恢复旧调度/);
  assert.equal(verifyChain(f.sealDirectory, f).records.length, 1);
});
check('tracked central entry completes without treating its own writes as drift', () => {
  const f = fixture(false, {}, false, '', 'entry');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  const live = verifyChain(f.sealDirectory, f);
  assert.equal(live.status, 'PASS', live.errors.join(';'));
  const requiredRefs = live.latest.workspace.required_untracked.map(item => item.path_ref);
  assert.deepEqual(live.latest.workspace.worktree_fingerprint, readGitWorkspaceBaseline(f.sourceRoot, requiredRefs).worktree_fingerprint);
});
check('untracked central entry completes and records its new content baseline', () => {
  const f = fixture(false, {}, false, '', 'untracked-entry');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  assert.equal(verifyChain(f.sealDirectory, f).status, 'PASS');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
});
for (const stage of ['after-journal', 'after-write-3', 'before-seal', 'after-seal']) {
  check(`tracked entry recovers interruption at ${stage}`, () => {
    const f = fixture(false, {}, false, '', 'entry');
    assert.throws(() => takeoverHandoff({ ...f, fault: point => { if (point === stage) throw new Error('tracked interruption'); } }), /tracked interruption/);
    assert.equal(recoverTakeover(f).status, 'COMPLETED');
    assert.equal(verifyChain(f.sealDirectory, f).status, 'PASS');
  });
}
check('tracked entry rollback preserves unrelated drift and exact originals', () => {
  const f = fixture(false, {}, false, '', 'entry');
  assert.throws(() => takeoverHandoff({ ...f, fault: point => { if (point === 'before-seal') throw new Error('tracked interruption'); } }));
  fs.appendFileSync(path.join(f.sourceRoot, 'probe.txt'), 'unrelated drift');
  assert.throws(() => recoverTakeover(f), /workspace changed/);
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
  assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, '.control/central_entry.md'))), f.material.sources.central_entry.digest);
  assert.match(fs.readFileSync(path.join(f.sourceRoot, 'probe.txt'), 'utf8'), /unrelated drift/);
});
check('same-count staging OID changes cannot hide behind unchanged worktree', () => {
  const f = fixture(false, {}, false, '', 'entry');
  assert.throws(() => takeoverHandoff({ ...f, fault: point => { if (point === 'after-journal') throw new Error('index interruption'); } }));
  f.git(['add', '--', 'probe.txt']);
  const staged = synthetic.runSync('git', ['-C', f.sourceRoot, 'hash-object', '-w', '--stdin'], { input: 'different index-only bytes\n', encoding: 'utf8' });
  assert.equal(staged.status, 0);
  f.git(['update-index', '--cacheinfo', `100644,${staged.stdout.trim()},probe.txt`]);
  assert.equal(fs.readFileSync(path.join(f.sourceRoot, 'probe.txt'), 'utf8'), 'base\n');
  assert.throws(() => recoverTakeover(f), /worktree or index changed/);
});
for (const field of ['controlDiffs', 'index', 'controlModes', 'remove']) check(`immutable intent rejects forged workspace ${field} before any writes`, () => {
  // Seal an existing unrelated change, then interrupt before the first central write.
  const f = fixture(false, {}, false, '', 'entry', false, true);
  assert.throws(() => takeoverHandoff({ ...f, fault: point => { if (point === 'after-journal') throw new Error('anchor interruption'); } }), /anchor interruption/);
  const journalPath = controlPaths(f.material, f).journal, journal = JSON.parse(fs.readFileSync(journalPath));
  if (field === 'controlDiffs') {
    const diff = synthetic.runSync('git', ['-C', f.sourceRoot, 'diff', '--binary', 'HEAD', '--', 'probe.txt']);
    journal.workspace_projection.before.controlDiffs.push(diff.stdout.toString('base64'));
    fs.writeFileSync(path.join(f.sourceRoot, 'probe.txt'), 'base\n');
  } else if (field === 'index') {
    f.git(['add', '--', 'probe.txt']);
    journal.workspace_projection.before.index = synthetic.runSync('git', ['-C', f.sourceRoot, 'ls-files', '--stage', '-z']).stdout.toString('base64');
  } else if (field === 'controlModes') journal.workspace_projection.before.controlModes[0] = 'FORGED';
  else delete journal.workspace_projection;
  fs.writeFileSync(journalPath, JSON.stringify(journal));
  assert.throws(() => recoverTakeover(f), /immutable anchor mismatch/);
  for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);
});
check('scoped tracked control entry preserves the original independent activity boundary', () => {
  const f = fixture(false, {}, false, '', 'entry', true);
  assert.equal(takeoverHandoff({ ...f, fault: point => { if (point === 'after-write-1') fs.appendFileSync(path.join(f.sourceRoot, 'business/probe.txt'), 'continued'); } }).status, 'COMPLETED');
  const live = verifyChain(f.sealDirectory, f);
  assert.equal(live.status, 'PASS', live.errors.join(';'));
  assert.deepEqual(live.latest.workspace.inflight_scope, f.material.workspace.inflight_scope);
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
});
check('one receiving call completes without a separately delivered ticket', () => {
  const result = takeoverHandoff(one); assert.equal(result.status, 'COMPLETED');
  const live = verifyChain(one.sealDirectory, one); assert.equal(live.status, 'PASS', live.errors.join('; '));
  assert.equal(live.latest.generation, 2); assert.equal(live.latest.writer_id, recipient.writerId);
  assert.equal(live.latest.schema_version, 4); assert.equal(live.pending_intents.length, 0);
  assert.equal(live.records[0].seal_digest, one.material.seal_digest);
});
check('same event retry is idempotent', () => { assert.equal(takeoverHandoff(one).status, 'COMPLETED'); assert.equal(verifyChain(one.sealDirectory, one).records.length, 3); });
check('new CURRENT retires preparation fields without inheriting loading or business authority', () => {
  const f = fixture(false, {}, false, '# 当前交接准备\n状态：ACTIVE_FROZEN_NOT_STOPPED；MATERIAL_PREPARED\n候选事件：old-candidate\n加载记录：old-loading.json\n任务契约与工具限定放行：old-contract.md\n精确断点：preserve-business-breakpoint\n非终态：8\n禁止项：remote-write\n下一行动方：return-to-old-writer\n');
  const material = f.material;
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  for (const name of ['status_index', 'central_work_items', 'current_view', 'central_entry']) {
    const source = material.sources[name];
    const body = fs.readFileSync(path.join(f.sourceRoot, source.path_ref), 'utf8');
    const current = body.split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
    assert.doesNotMatch(current, /ACTIVE_FROZEN_NOT_STOPPED|MATERIAL_PREPARED|候选事件：|return-to-old-writer|# 当前交接准备/);
    assert.match(current, /完成事件：synthetic-takeover/);
    assert.match(current, /来源历史入口：.*#handoff-source-synthetic-takeover/);
     assert.match(current, /本任务加载记录：由1D接收方状态采用自动建立/);
    const history = body.split('<!-- HISTORY:BEGIN -->')[1];
    assert.match(history, /加载记录：old-loading.json/);
    assert.match(history, /preserve-business-breakpoint/);
    assert.match(history, /非终态：8/); assert.match(history, /禁止项：remote-write/);
    assert.match(history, /ACTIVE_FROZEN_NOT_STOPPED/);
  }
});
check('new CURRENT links the complete source-owned fields and queue in history', () => {
  const f = fixture(false, {}, false, '# 当前交接准备\n状态：ACTIVE_FROZEN_NOT_STOPPED；MATERIAL_PREPARED\n规则加载记录：old-rule-loading.json\n当前权限：old-scope\n切换状态：MATERIAL_PREPARED\n当前唯一下一动作：return-to-old-writer\n当前调度阻断：old-blocker\n| 稳定 ID | 状态 |\n|---|---|\n| old | pending |\n');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  const source = f.material.sources.status_index;
  const body = fs.readFileSync(path.join(f.sourceRoot, source.path_ref), 'utf8');
  const current = body.split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
  assert.match(current, /来源历史入口：.*#handoff-source-synthetic-takeover/);
  const history = body.split('<!-- HISTORY:BEGIN -->')[1];
  assert.match(history, /id="handoff-source-synthetic-takeover"/);
  assert.match(history, /规则加载记录：old-rule-loading\.json/);
  assert.match(history, /当前权限：old-scope/);
  assert.match(history, /切换状态：MATERIAL_PREPARED/);
  assert.match(history, /当前唯一下一动作：return-to-old-writer/);
  assert.match(history, /当前调度阻断：old-blocker/);
  assert.match(history, /\| 稳定 ID \| 状态 \|/);
  assert.doesNotMatch(current, /old-scope|return-to-old-writer|old-blocker/);
  assert.match(current, /状态：TAKEOVER_COMPLETED/);
});
check('all four transactional CURRENT targets keep one semantic identity', () => {
  const f = fixture(false, {}, true); assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  for (const name of ['status_index', 'central_work_items', 'current_view', 'central_entry']) {
    const source = f.material.sources[name];
    const current = fs.readFileSync(path.join(f.sourceRoot, source.path_ref), 'utf8').split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
    if (name === 'status_index') {
      assert.match(current, /CONTROL_IDENTITY: \{"generation":2,"writer_id":"SYNTHETIC-NEW","platform_task_id":"11111111-1111-4111-8111-111111111111"\}/);
    }
    assert.match(current, /当前唯一中央写者：SYNTHETIC-NEW/);
    assert.match(current, /当前总指挥世代：2/);
    assert.match(current, /当前平台任务：11111111-1111-4111-8111-111111111111/);
  }
});
check('Chinese identity aliases and old next owner cannot survive as current after takeover', () => {
  const oldFields = '# 第1代当前收口\n控制面世代：commander-1\n唯一写者：SYNTHETIC-OLD\n当前任务 ID：UNKNOWN\n接管依据：登记 SYNTHETIC-OLD\n下一步：SYNTHETIC-OLD 从旧快照继续\n| preserved-queue | pending |\n';
  const f = fixture(false, {}, false, oldFields);
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  for (const name of ['status_index', 'central_work_items', 'current_view', 'central_entry']) {
    const body = fs.readFileSync(path.join(f.sourceRoot, f.material.sources[name].path_ref), 'utf8');
    const current = body.split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
    assert.doesNotMatch(current, /commander-1|唯一写者：SYNTHETIC-OLD|登记 SYNTHETIC-OLD|下一步：SYNTHETIC-OLD|# 第1代/);
    assert.match(current, /当前总指挥世代：2/);
    assert.match(current, /当前唯一中央写者：SYNTHETIC-NEW/);
    assert.match(current, /来源历史入口：/);
    assert.ok(body.split('<!-- HISTORY:BEGIN -->')[1].includes(oldFields));
    assert.equal(verifyControlIdentity(verifyChain(f.sealDirectory, f).latest, f).status, 'PASS');
  }
});
check('repair renders a shared central path once with one navigation marker', () => {
  const f = fixture(false, {}, false, '下一步：SYNTHETIC-OLD 继续\n', 'shared');
  const result = takeoverHandoff(f);
  assert.equal(result.status, 'COMPLETED');
  assert.equal(result.receiver_adoption.status, 'COMPLETED', JSON.stringify(result.receiver_adoption));
  const verified = verifyChain(f.sealDirectory, f);
  assert.equal(verified.status, 'PASS', verified.errors.join('; '));
  assert.equal(verified.latest.sources.central_entry.digest, verified.latest.sources.central_work_items.digest);
  assert.equal(takeoverHandoff(f).receiver_adoption.writes, 0);
  const journal = JSON.parse(fs.readFileSync(controlPaths(f.material, f).journal));
  assert.equal(journal.plan.length, 3);
  const shared = journal.plan.find(item => item.names.includes('central_entry'));
  assert.ok(shared.names.includes('central_work_items'));
  const current = Buffer.from(shared.after, 'base64').toString().split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
  assert.equal(current.split('<!-- CONTROL_NAVIGATION:').length, 2);
  assert.doesNotMatch(current, /SYNTHETIC-OLD 继续/);
});
// Frozen pre-version fixture bytes, independent of the production renderer.
function legacyJournal(f) {
  prepareTransition(f.sealDirectory, { ...f, nextGeneration: 2, nextWriterId: recipient.writerId });
  assert.throws(() => takeoverHandoff({ ...f, fault: stage => { if (stage === 'after-journal') throw new Error('legacy-fixture'); } }), /legacy-fixture/);
  const journalPath = controlPaths(f.material, f).journal;
  const journal = JSON.parse(fs.readFileSync(journalPath));
  delete journal.current_render_version;
  delete journal.workspace_projection;
  for (const item of journal.plan) {
    const before = Buffer.from(item.before, 'base64').toString('utf8');
    const old = before.split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
    const current = old.replace(/<!-- CONTROL_IDENTITY: .*? -->/, `<!-- CONTROL_IDENTITY: ${JSON.stringify({ generation: 2, writer_id: recipient.writerId, platform_task_id: recipient.platformTaskId })} -->`)
      + '\n接管协议：DIRECT_OPERATOR_V1；TAKEOVER_COMPLETED（仅在规范事务日志COMPLETED且回读一致时生效）\n旧总指挥：世代1 STOPPED_DISPATCH；保留历史，不恢复旧授权\n';
    const historical = old.replaceAll('<!-- CONTROL_IDENTITY:', '<!-- ARCHIVED_CONTROL_IDENTITY:').replaceAll('<!-- CONTROL_NAVIGATION:', '<!-- ARCHIVED_CONTROL_NAVIGATION:');
    const after = before.replace(`<!-- CURRENT:BEGIN -->${old}<!-- CURRENT:END -->`, `<!-- CURRENT:BEGIN -->${current}<!-- CURRENT:END -->`)
      .replace('<!-- HISTORY:BEGIN -->', `<!-- HISTORY:BEGIN -->\n\n## Previous commander (HISTORICAL_ONLY)\n${historical}\n`);
    item.after = Buffer.from(after).toString('base64'); item.after_sha256 = hash(Buffer.from(after));
    for (const name of item.names) journal.draft.sources[name].digest = item.after_sha256;
  }
  fs.writeFileSync(journalPath, JSON.stringify(journal));
  return journal;
}
check('unversioned historical PREPARED journal recovers and COMPLETED retry stays idempotent', () => {
  const f = fixture(false, {}, false, '# 当前交接准备\n状态：ACTIVE_FROZEN_NOT_STOPPED；MATERIAL_PREPARED\n加载记录：old-loading.json\n');
  legacyJournal(f);
  assert.equal(recoverTakeover(f).status, 'COMPLETED');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  assert.equal(recoverTakeover(f).status, 'COMPLETED');
  assert.equal(verifyChain(f.sealDirectory, f).records.length, 2);
});
check('unversioned historical partial journal rolls back exact bytes and keeps stopped state', () => {
  const f = fixture(), journal = legacyJournal(f);
  fs.writeFileSync(path.join(f.sourceRoot, journal.plan[0].path_ref), Buffer.from(journal.plan[0].after, 'base64'));
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
  for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);
});
// Independently frozen v4 fixture, built from the earlier v1 fixture rather
// than relabelling bytes produced by the current renderer.
function frozenV4Journal(f) {
  const journal = legacyJournal(f);
  journal.current_render_version = 4;
  for (const item of journal.plan) {
    const v1 = Buffer.from(item.after, 'base64').toString('utf8');
    const after = v1.replace(/(<!-- CURRENT:BEGIN -->)([\s\S]*?)(<!-- CURRENT:END -->)/, (_, begin, old, end) => {
      let current = old.replace(/^# 当前交接准备\s*$/gm, '# 当前接管登记')
        .replace(/^(?:状态|候选事件|完成事件|本任务加载记录|接续门禁|下一行动方)：[^\r\n]*\r?\n?/gm, '')
        .replace(/^加载记录：/gm, '来源加载记录：').replace(/^任务契约与工具限定放行：/gm, '来源任务契约与工具限定放行：')
        .replace(/^当前目标：/gm, '来源目标：').replace(/^精确断点：/gm, '来源精确断点：').replace(/^事实截点：/gm, '来源事实截点：');
      const marker = '来源当前内容：以下未被重命名的队列表格和业务字段保留为来源历史投影，不代表接收方当前状态';
      const status = current.search(/^状态：/m);
      current = status >= 0 ? `${current.slice(0, status)}${marker}\n${current.slice(status)}` : `${current}${marker}\n`;
      return `${begin}${current}\n状态：TAKEOVER_COMPLETED（仅规范事务日志COMPLETED且完成回读一致后生效）\n完成事件：${f.eventId}\n本任务加载记录：待接收方独立建立，不继承来源已读\n接续门禁：来源目标、断点和队列保留；业务授权、依赖、预算及停止条件逐项重核\n下一行动方：接收方完成回读后核验原队列，继续当前有效授权范围内动作\n${end}`;
    });
    item.after = Buffer.from(after).toString('base64'); item.after_sha256 = hash(Buffer.from(after));
    for (const name of item.names) journal.draft.sources[name].digest = item.after_sha256;
  }
  fs.writeFileSync(controlPaths(f.material, f).journal, JSON.stringify(journal));
  return journal;
}
check('frozen version4 journal recovers unchanged and completed retry is idempotent', () => {
  const f = fixture(false, {}, false, '# 当前交接准备\n状态：ACTIVE_FROZEN_NOT_STOPPED；MATERIAL_PREPARED\n加载记录：old-loading.json\n');
  const journal = frozenV4Journal(f);
  assert.equal(recoverTakeover(f).status, 'COMPLETED');
  for (const item of journal.plan) assert.ok(fs.readFileSync(path.join(f.sourceRoot, item.path_ref)).equals(Buffer.from(item.after, 'base64')));
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  assert.equal(recoverTakeover(f).status, 'COMPLETED');
});
check('frozen version4 partial journal rolls back unchanged without restarting dispatch', () => {
  const f = fixture(), journal = frozenV4Journal(f);
  fs.writeFileSync(path.join(f.sourceRoot, journal.plan[0].path_ref), Buffer.from(journal.plan[0].after, 'base64'));
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
  for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);
});
check('repair blocks inconsistent frozen version4 identity before writes but keeps rollback available', () => {
  const f = fixture(false, {}, false, '控制面世代：commander-1\n唯一写者：SYNTHETIC-OLD\n下一步：SYNTHETIC-OLD 继续\n');
  const journal = frozenV4Journal(f);
  assert.throws(() => recoverTakeover(f), /conflicting identity declaration/);
  for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
});
// Each rejection starts from the same interrupted transaction, including its Git files.
function treeDigest(root) {
  const digest = crypto.createHash('sha256');
  function visit(relative) {
    for (const name of fs.readdirSync(path.join(root, relative)).sort()) {
      const ref = path.join(relative, name), file = path.join(root, ref);
      const stat = fs.lstatSync(file);
      assert.ok(stat.isFile() || stat.isDirectory(), 'unexpected fixture entry: ' + ref);
      digest.update(JSON.stringify([ref, stat.isDirectory() ? null : hash(fs.readFileSync(file))]));
      if (stat.isDirectory()) visit(ref);
    }
  }
  visit('');
  return digest.digest('hex');
}

let versionTemplate;
const completedVersionCopies = new Map();
for (const version of [1, 2, 3, 4, 5, 0, 6, 7, 8, '2', null]) {
  check(`changed CURRENT renderer version ${JSON.stringify(version)} is rejected before writes`, () => {
    if (!versionTemplate) {
      const f = fixture();
      assert.throws(() => takeoverHandoff({ ...f, fault: stage => {
        if (stage === 'after-journal') throw new Error('interrupt');
      } }), /interrupt/);
      const base = path.dirname(f.sourceRoot);
      // The git closure targets the template; copies must never inherit it.
      const { git, ...options } = f;
      versionTemplate = { base, options, digest: treeDigest(base) };
    }
    const { base, options, digest } = versionTemplate;
    const copy = path.join(temp, 'version-' + completedVersionCopies.size);
    fs.cpSync(base, copy, { recursive: true, force: false, errorOnExist: true });
    assert.equal(treeDigest(copy), digest, 'copy must begin at the pristine baseline');
    const f = { ...structuredClone(options), sourceRoot: path.join(copy, 'source'), sealDirectory: path.join(copy, 'seals') };
    const journalPath = controlPaths(f.material, f).journal;
    const journal = JSON.parse(fs.readFileSync(journalPath));
    assert.equal(journal.current_render_version, 9);
    journal.current_render_version = version;
    fs.writeFileSync(journalPath, JSON.stringify(journal));
    assert.throws(() => recoverTakeover(f), /render version|target bytes changed/);
    for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);

    assert.equal(treeDigest(base), digest, 'template changed');
    for (const [dir, expected] of completedVersionCopies) {
      assert.equal(treeDigest(dir), expected, 'another case changed an earlier copy');
    }
    completedVersionCopies.set(copy, treeDigest(copy));
  }, true);
}
check('repair rejects downgrading an alias-bearing version9 plan to version3', () => {
  const f = fixture(false, {}, false, '当前平台任务：UNKNOWN\n');
  assert.throws(() => takeoverHandoff({ ...f, fault: point => { if (point === 'after-journal') throw new Error('interrupt'); } }));
  const file = controlPaths(f.material, f).journal, journal = JSON.parse(fs.readFileSync(file));
  journal.current_render_version = 3; fs.writeFileSync(file, JSON.stringify(journal));
  assert.throws(() => recoverTakeover(f), /target bytes changed/);
});
check('supported English identity declarations follow the new canonical identity', () => {
  const f = fixture(false, {}, true); assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  assert.equal(verifyControlIdentity(verifyChain(f.sealDirectory, f).latest, f).status, 'PASS');
});
check('redundant identity in static enablement is refused before any intent or central write', () => {
  const f = fixture(false, {}, 'all'); assert.throws(() => takeoverHandoff(f), /INPUT_REQUIRED.*static workflow_enablement/);
  assert.equal(verifyChain(f.sealDirectory, f).latest.generation, 1);
  assert.equal(verifyChain(f.sealDirectory, f).pending_intents.length, 0);
  assert.equal(fs.existsSync(controlPaths(f.material, f).journal), false);
});
check('v4 material permits a later distinct takeover and completed journal replacement', () => {
  const f = fixture(); takeoverHandoff(f);
  const latest = verifyChain(f.sealDirectory, f).latest;
  const material = appendSeal(f.sealDirectory, { ...latest, event_id: 'synthetic-next-material', handoff_phase: 'MATERIAL_PREPARED', switch_status: 'READY', old_writer_status: 'UNKNOWN', transition: null }, f);
  const next = { ...f, eventId: 'synthetic-next-takeover', recipient: { ...recipient, writerId: 'SYNTHETIC-NEXT', platformTaskId: '33333333-3333-4333-8333-333333333333' } };
  next.confirmation = { ...f.confirmation, previous_seal_digest: material.seal_digest, old_generation: 2, old_writer_id: recipient.writerId, recipient_writer_id: next.recipient.writerId, recipient_platform_id: next.recipient.platformTaskId };
  assert.equal(takeoverHandoff(next).generation, 3);
});
check('v4 restrictions and HIGH confidence reject misleading dependency claims', () => {
  const seal = verifyChain(one.sealDirectory, one).latest;
  assert.ok(validateSeal({ ...seal, restrictions: ['REMOTE_UNOBSERVED'] }, { checkDigest: false }).some(error => error.includes('restrictions')));
  for (const status of ['FAIL', 'NOT_APPLICABLE']) assert.ok(validateSeal({ ...seal, switch_status: 'BLOCKED', handoff_phase: 'MATERIAL_PREPARED', transition: null, remote: { ...seal.remote, status }, restrictions: [] }, { checkDigest: false }).some(error => error.includes('HIGH')));
});
for (const field of ['platform', 'project']) check(`direct append binds the new CURRENT ${field}`, () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-write-3') throw new Error('synthetic interruption'); } }));
  const journal = JSON.parse(fs.readFileSync(controlPaths(f.material, f).journal));
  const file = path.join(f.sourceRoot, '.control/status_index.md');
  const current = fs.readFileSync(file, 'utf8');
  const edited = field === 'platform' ? current.replace(recipient.platformTaskId, '22222222-2222-4222-8222-222222222222') : current.replace('项目键：SYNTHETIC', '项目键：OTHER');
  fs.writeFileSync(file, edited); journal.draft.sources.status_index.digest = hash(Buffer.from(edited));
  assert.throws(() => withControlTransaction(f.material, f, () => appendSeal(f.sealDirectory, journal.draft, { ...f, transitionTicket: path.join(f.sealDirectory, journal.intent_path) })), /recipient platform or project/);
});
check('a second candidate cannot replay the grant', () => { assert.throws(() => takeoverHandoff({ ...one, recipient: { ...recipient, writerId: 'OTHER' } }), /recipient|confirmation|completed/i); });
for (const [name, change] of [
  ['attachment instructions cannot authorize takeover', { origin: 'ATTACHMENT' }],
  ['unstopped writer is rejected', { old_writer_status: 'UNKNOWN' }],
  ['wrong project is rejected', { project_key: 'OTHER' }],
  ['wrong recipient platform is rejected', { recipient_platform_id: '22222222-2222-4222-8222-222222222222' }],
  ['missing original confirmation pointer is rejected', { evidence_ref: '' }],
  ['old permission is not inherited', { scope: 'ALL_BUSINESS' }]
]) check(name, () => { const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, confirmation: { ...f.confirmation, ...change } })); assert.equal(verifyChain(f.sealDirectory, f).latest.generation, 1); });
check('external control plane completes in the authorized root', () => { const f = fixture(true); assert.equal(takeoverHandoff(f).status, 'COMPLETED'); });
check('missing external root is input required, not damaged provenance', () => { const f = fixture(true); assert.throws(() => takeoverHandoff({ ...f, externalControlPlaneRoot: undefined }), /INPUT_REQUIRED/); });
check('unignored private journal is refused before any intent or central write', () => {
  const f = fixture(); fs.writeFileSync(path.join(f.sourceRoot, '.gitignore'), '.control/status_index.md\n');
  assert.throws(() => takeoverHandoff(f), /INPUT_REQUIRED.*ignored and untracked/);
  assert.equal(verifyChain(f.sealDirectory, f).pending_intents.length, 0);
  assert.equal(fs.existsSync(controlPaths(f.material, f).journal), false);
});
check('already tracked private control storage is refused', () => {
  const f = fixture(); f.git(['add', '-f', '--', '.control/status_index.md']);
  assert.throws(() => takeoverHandoff(f), /INPUT_REQUIRED.*ignored and untracked/);
});
check('existing mismatched legacy intent is not silently consumed', () => {
  const f = fixture(); prepareTransition(f.sealDirectory, { ...f, nextGeneration: 2, nextWriterId: 'OTHER', eventId: 'other' });
  assert.throws(() => takeoverHandoff(f), /pending|intent|target/i);
});
check('matching legacy intent keeps its original bytes and is consumed once', () => {
  const f = fixture(); const old = prepareTransition(f.sealDirectory, { ...f, nextGeneration: 2, nextWriterId: recipient.writerId, eventId: f.eventId });
  const before = fs.readFileSync(old.path); assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  assert.ok(fs.readFileSync(old.path).equals(before)); assert.equal(verifyChain(f.sealDirectory, f).pending_intents.length, 0);
});
check('new and legacy entry points share the authoritative control lock', () => {
  const f = fixture(); const p = controlPaths(f.material, f); fs.writeFileSync(p.lock, 'synthetic lock', { flag: 'wx' });
  try { assert.throws(() => prepareTransition(f.sealDirectory, { ...f, nextGeneration: 2, nextWriterId: 'OTHER', eventId: 'other' }), /lock|EEXIST/); assert.throws(() => takeoverHandoff(f), /lock|EEXIST/); } finally { fs.unlinkSync(p.lock); }
});
check('different seal directories targeting one CURRENT resolve one lock', () => {
  const f = fixture(); const other = path.join(path.dirname(f.sealDirectory), 'seals-other'); appendSeal(other, { ...f.material, event_id: 'other-material' }, f);
  assert.equal(controlPaths(f.material, f).lock, controlPaths(verifyChain(other, f).latest, f).lock);
});
for (const point of ['after-journal', 'after-write-0', 'after-write-1', 'after-write-2', 'after-write-3', 'before-seal', 'after-seal']) check(`interruption at ${point} is recoverable and never exposes ACTIVE`, () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === point) throw new Error('synthetic interruption'); } }), /synthetic interruption/);
  assert.notEqual(verifyControlIdentity(verifyChain(f.sealDirectory, { ...f, verifyLatestSources: false }).latest, f).status, 'PASS');
  assert.equal(recoverTakeover(f).status, 'COMPLETED'); assert.equal(verifyChain(f.sealDirectory, f).latest.generation, 2);
});
check('unfinished journal fences legacy prepare and append', () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-journal') throw new Error('synthetic interruption'); } }));
  assert.throws(() => prepareTransition(f.sealDirectory, { ...f, nextGeneration: 2, nextWriterId: recipient.writerId, eventId: f.eventId }), /TAKEOVER_INCOMPLETE/);
  assert.throws(() => appendSeal(f.sealDirectory, { ...f.material, event_id: 'other' }, f), /TAKEOVER_INCOMPLETE/);
});
check('changed recovery plan cannot change required preserved evidence', () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-journal') throw new Error('synthetic interruption'); } }));
  const file = controlPaths(f.material, f).journal, journal = JSON.parse(fs.readFileSync(file)); journal.draft.objective.breakpoint = 'unapproved'; fs.writeFileSync(file, JSON.stringify(journal));
  assert.throws(() => recoverTakeover(f), /protected objective/);
});
for (const field of ['intent_digest', 'intent_path']) check(`damaged ${field} is rejected before recovery changes central bytes`, () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-journal') throw new Error('synthetic interruption'); } }));
  const file = controlPaths(f.material, f).journal, journal = JSON.parse(fs.readFileSync(file));
  journal[field] = field === 'intent_digest' ? 'e'.repeat(64) : '../other-intent.json'; fs.writeFileSync(file, JSON.stringify(journal));
  assert.throws(() => recoverTakeover(f), /intent evidence/);
  assert.throws(() => rollbackTakeover(f), /intent evidence/);
  for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);
});
check('rule drift cannot retain the old ready authorization', () => {
  const f = fixture(false, { rule_baseline: { rule_version: '2025-01-01.1', manifest_sha256: 'e'.repeat(64) } });
  assert.throws(() => takeoverHandoff(f), /RULE_REBASE_PENDING/); assert.equal(verifyChain(f.sealDirectory, f).latest.generation, 1);
});
check('optional remote outage completes v4 with an explicit restriction', () => {
  const f = fixture(); f.git(['remote', 'set-url', 'origin', path.join(temp, 'nonexistent-remote')]);
  const result = takeoverHandoff(f); assert.equal(result.status, 'COMPLETED'); assert.deepEqual(result.restrictions, ['REMOTE_UNOBSERVED']);
  assert.equal(verifyChain(f.sealDirectory, f).latest.remote.status, 'UNKNOWN');
});
check('required remote outage blocks only that dependent takeover', () => {
  const f = fixture(); f.git(['remote', 'set-url', 'origin', path.join(temp, 'nonexistent-remote')]);
  assert.throws(() => takeoverHandoff({ ...f, remoteRequired: true }), /REMOTE_REQUIRED/); assert.equal(verifyChain(f.sealDirectory, f).latest.generation, 1);
});
check('recovery rejects third-party bytes without overwriting them', () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-write-0') throw new Error('synthetic interruption'); } }));
  const file = path.join(f.sourceRoot, f.material.sources.status_index.path_ref); fs.appendFileSync(file, 'third-party'); const before = fs.readFileSync(file);
  assert.throws(() => recoverTakeover(f), /conflict|changed|bytes/i); assert.ok(fs.readFileSync(file).equals(before));
});
check('workspace drift after a partial write permits exact rollback without dispatch', () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-write-1') throw new Error('synthetic interruption'); } }));
  fs.appendFileSync(path.join(f.sourceRoot, 'probe.txt'), 'new evidence');
  assert.throws(() => recoverTakeover(f), /workspace changed/);
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
  const journal = JSON.parse(fs.readFileSync(controlPaths(f.material, f).journal));
  for (const item of journal.plan) assert.equal(hash(fs.readFileSync(path.join(f.sourceRoot, item.path_ref))), item.before_sha256);
  assert.ok(fs.readFileSync(path.join(f.sourceRoot, 'probe.txt'), 'utf8').includes('new evidence'));
  assert.notEqual(verifyControlIdentity(f.material, f).status, 'PASS');
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
  assert.throws(() => recoverTakeover(f), /withdrawn transaction/);
});
check('rollback preserves all files if any control target has third-party bytes', () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-write-1') throw new Error('synthetic interruption'); } }));
  const file = path.join(f.sourceRoot, '.control/current_view.md'); fs.appendFileSync(file, 'third party');
  const journal = JSON.parse(fs.readFileSync(controlPaths(f.material, f).journal));
  const before = journal.plan.map(item => fs.readFileSync(path.join(f.sourceRoot, item.path_ref)));
  assert.throws(() => rollbackTakeover(f), /control byte conflict/);
  journal.plan.forEach((item, i) => assert.ok(fs.readFileSync(path.join(f.sourceRoot, item.path_ref)).equals(before[i])));
});
check('completion seal forbids rollback', () => {
  const f = fixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-seal') throw new Error('synthetic interruption'); } }));
  assert.throws(() => rollbackTakeover(f), /rollback forbidden/); assert.equal(recoverTakeover(f).status, 'COMPLETED');
});
check('source drift before prepare is rejected', () => { const f = fixture(); fs.appendFileSync(path.join(f.sourceRoot, '.control/current_view.md'), 'drift'); assert.throws(() => takeoverHandoff(f), /source|candidate/i); });
check('candidate source drift cannot be reused after material preparation', () => {
  const f = fixture();
  const candidateDigest = f.material.seal_digest;
  fs.appendFileSync(path.join(f.sourceRoot, '.control/current_view.md'), 'post-material drift');
  assert.throws(() => takeoverHandoff(f), /source|candidate|digest/i);
  const live = verifyChain(f.sealDirectory, f);
  assert.equal(live.latest.seal_digest, candidateDigest);
  assert.equal(live.latest.handoff_phase, 'MATERIAL_PREPARED');
  assert.equal(live.latest.switch_status, 'READY');
});
check('post-takeover source drift preserves completed event without reviving old writer', () => {
  const f = fixture();
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  const completed = verifyChain(f.sealDirectory, f);
  const completedHandoff = completed.records.find(record => record.event_id === f.eventId && record.handoff_phase === 'TAKEOVER_COMPLETED');
  assert.ok(completedHandoff);
  assert.equal(completedHandoff.switch_status, 'COMPLETED');
  fs.appendFileSync(path.join(f.sourceRoot, '.control/current_view.md'), 'post-takeover progress');
  const drifted = verifyChain(f.sealDirectory, f);
  const driftedHandoff = drifted.records.find(record => record.event_id === f.eventId && record.handoff_phase === 'TAKEOVER_COMPLETED');
  assert.ok(driftedHandoff);
  assert.equal(driftedHandoff.switch_status, 'COMPLETED');
  assert.equal(driftedHandoff.writer_id, recipient.writerId);
  assert.equal(drifted.latest_source_status, 'FAIL');
  assert.equal(drifted.control_status, 'BLOCKED');
  assert.match(drifted.errors.join('; '), /source|digest|drift/i);
});
check('required workspace change is preserved and blocks takeover', () => { const f = fixture(); fs.appendFileSync(path.join(f.sourceRoot, 'probe.txt'), 'change'); assert.throws(() => takeoverHandoff(f), /workspace|candidate/i); assert.ok(fs.readFileSync(path.join(f.sourceRoot, 'probe.txt'), 'utf8').includes('change')); });
function amendedFixture() {
  const f = fixture(false, {}, false, '', 'entry', false, false, true);
  assert.equal(f.material.workspace.worktree_fingerprint.algorithm, 'git-diff-index-untracked-sha256-v2');
  fs.unlinkSync(path.join(f.sourceRoot, 'probe.txt')); fs.unlinkSync(path.join(f.sourceRoot, 'original.txt'));
  f.workspaceAmendment = createWorkspaceAmendment(f.material, f, { evidence_ref: 'synthetic-operator-confirmed-deletions', deletions: ['probe.txt', 'original.txt'], maintenance: [] });
  return f;
}
check('repair binds the V2 index in both live and frozen validation', () => {
  const f = amendedFixture();
  for (const live of [true, false]) for (const field of ['index', 'index_sha256', 'missing-index', 'missing-digest', 'algorithm']) {
    const amendment = structuredClone(f.workspaceAmendment);
    if (field === 'index') amendment.evidence.index = Buffer.from('changed index').toString('base64');
    else if (field === 'index_sha256') amendment.evidence.workspace.worktree_fingerprint.index_sha256 = '0'.repeat(64);
    else if (field === 'missing-index') delete amendment.evidence.index;
    else if (field === 'missing-digest') delete amendment.evidence.workspace.worktree_fingerprint.index_sha256;
    else amendment.evidence.workspace.worktree_fingerprint.algorithm = 'git-diff-binary+untracked-content-sha256-v1';
    assert.throws(() => validateWorkspaceAmendment(f.material, { ...f, workspaceAmendment: amendment }, live), /index|fingerprint/);
  }
});
check('repair keeps synthetic legacy evidence on its original algorithm', () => {
  const f = amendedFixture();
  const previous = structuredClone(f.material);
  previous.workspace.worktree_fingerprint.algorithm = 'git-diff-binary+untracked-content-sha256-v1';
  delete previous.workspace.worktree_fingerprint.index_sha256;
  const original = JSON.stringify(previous);
  const amendment = createWorkspaceAmendment(previous, f, {
    evidence_ref: 'synthetic-legacy-repair-validation-only', deletions: ['probe.txt', 'original.txt'], maintenance: []
  });
  assert.equal(amendment.evidence.workspace.worktree_fingerprint.algorithm, 'git-diff-binary+untracked-content-sha256-v1');
  assert.equal(Object.hasOwn(amendment.evidence.workspace.worktree_fingerprint, 'index_sha256'), false);
  validateWorkspaceAmendment(previous, { ...f, workspaceAmendment: amendment }, false);
  assert.equal(JSON.stringify(previous), original);
  amendment.evidence.workspace.worktree_fingerprint.algorithm = 'git-diff-index-untracked-sha256-v2';
  assert.throws(() => validateWorkspaceAmendment(previous, { ...f, workspaceAmendment: amendment }, false), /fingerprint/);
});
check('v5 replaces the actual Chinese platform-task alias with a normalized current field', () => {
  const f = fixture(false, {}, false, '当前平台任务：UNKNOWN\n');
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  for (const name of ['status_index', 'central_work_items', 'current_view', 'central_entry']) {
    const current = fs.readFileSync(path.join(f.sourceRoot, f.material.sources[name].path_ref), 'utf8').split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
    assert.ok(current.includes(`当前平台任务：${recipient.platformTaskId}`)); assert.ok(!current.includes('当前平台任务：UNKNOWN'));
  }
});
check('receiving repair bridges exact tracked and required-untracked deletions without old-writer seals', () => {
  const f = amendedFixture();
  assert.equal(verifyHandoffCandidate(f).workspace.status, 'PASS');
  const completed = takeoverHandoff(f);
  assert.equal(completed.status, 'COMPLETED');
  assert.equal(completed.receiver_adoption?.status, 'COMPLETED', JSON.stringify(completed.receiver_adoption));
  assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  const live = verifyChain(f.sealDirectory, f); assert.equal(live.status, 'PASS');
  assert.equal(live.records.length, 3); assert.equal(live.latest.generation, 2);
  assert.equal(live.latest.workspace.required_untracked.length, 5);
  assert.ok(live.latest.workspace.required_untracked.every(item => item.reason === 'Receiver adoption state'));
  assert.equal(fs.existsSync(path.join(f.sourceRoot, 'probe.txt')), false);
});
check('repair receiver adoption resumes from the completed baseline after interruption', () => {
  const f = amendedFixture();
  const stopped = takeoverHandoff({ ...f, fault: point => {
    if (point === 'after-adoption-write-0') throw new Error('repair receiver interruption');
  } });
  assert.equal(stopped.control_handoff, 'COMPLETED');
  assert.equal(stopped.receiver_adoption?.status, 'BLOCKED');
  assert.match(stopped.receiver_adoption.error, /repair receiver interruption/);
  assert.equal(readChain(f.sealDirectory).records.length, 2);
  const resumed = takeoverHandoff(f);
  assert.equal(resumed.receiver_adoption?.status, 'COMPLETED', JSON.stringify(resumed.receiver_adoption));
  assert.equal(readChain(f.sealDirectory).records.length, 3);
  const repeated = takeoverHandoff(f);
  assert.equal(repeated.receiver_adoption?.status, 'COMPLETED');
  assert.equal(repeated.receiver_adoption.writes, 0);
  assert.equal(readChain(f.sealDirectory).records.length, 3);
  assert.equal(verifyChain(f.sealDirectory, f).status, 'PASS');
});
for (const field of ['version', 'previous_seal_digest', 'recipient_writer_id', 'recipient_platform_id', 'scope']) {
  check(`repair rejects tampered ${field}`, () => { const f = amendedFixture(); f.workspaceAmendment[field] = 'tampered'; assert.throws(() => takeoverHandoff(f), /AMENDMENT|candidate/); });
}
check('repair refuses an extra deletion or unrelated file change', () => {
  const f = amendedFixture(); fs.appendFileSync(path.join(f.sourceRoot, '.gitignore'), '#extra\n');
  assert.throws(() => takeoverHandoff(f), /AMENDMENT|candidate/);
});
check('repair refuses removed original reappearing and path traversal', () => {
  const f = amendedFixture(); fs.writeFileSync(path.join(f.sourceRoot, 'original.txt'), 'reappeared');
  assert.throws(() => takeoverHandoff(f), /AMENDMENT|candidate/);
  f.workspaceAmendment.deletions.push('../outside'); assert.throws(() => validateWorkspaceAmendment(f.material, f), /unsafe exact path/);
});
for (const stage of ['after-journal', 'after-write-3', 'after-seal']) {
  check(`repair recovers interruption at ${stage}`, () => {
    const f = amendedFixture(); assert.throws(() => takeoverHandoff({ ...f, fault: point => { if (point === stage) throw new Error('repair interruption'); } }), /repair interruption/);
    assert.equal(recoverTakeover(f).status, 'COMPLETED'); assert.equal(verifyChain(f.sealDirectory, f).status, 'PASS');
  });
}
check('repair rollback preserves deliberate deletions and rejects changed repair grant', () => {
  const f = amendedFixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-journal') throw new Error('repair interruption'); } }));
  const altered = structuredClone(f.workspaceAmendment); altered.evidence_ref = 'different-grant';
  assert.throws(() => recoverTakeover({ ...f, workspaceAmendment: altered }), /authorization changed/);
  assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED'); assert.equal(fs.existsSync(path.join(f.sourceRoot, 'original.txt')), false);
});
check('repair immutable anchor rejects journal amendment tampering', () => {
  const f = amendedFixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-journal') throw new Error('repair interruption'); } }));
  const file = controlPaths(f.material, f).journal, j = JSON.parse(fs.readFileSync(file));
  j.workspace_projection.amendment.evidence_ref = 'tampered'; fs.writeFileSync(file, JSON.stringify(j));
  assert.throws(() => recoverTakeover(f), /anchor mismatch/);
});
check('repair detects index or workspace drift after journal', () => {
  const f = amendedFixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-journal') throw new Error('repair interruption'); } }));
  fs.appendFileSync(path.join(f.sourceRoot, '.gitignore'), '#later\n'); f.git(['add', '--', '.gitignore']);
  assert.throws(() => recoverTakeover(f), /worktree or index changed/);
});
function maintainedFixture() {
  const f = fixture(false, {}, false, '', 'entry', false, false, true, true);
  const ref = '总指挥工作流/第二代总指挥的工作模式/规则刷新manifest.json';
  const before = fs.readFileSync(f.manifestPath).toString('base64');
  fs.appendFileSync(f.manifestPath, '\n');
  const script = '.github/scripts/synthetic-repair.mjs'; fs.mkdirSync(path.join(f.sourceRoot, '.github/scripts'), { recursive: true }); fs.writeFileSync(path.join(f.sourceRoot, script), '// synthetic maintenance\n');
  fs.unlinkSync(path.join(f.sourceRoot, 'probe.txt')); fs.unlinkSync(path.join(f.sourceRoot, 'original.txt'));
  const grant = { evidence_ref: 'synthetic-operator-scoped-maintenance', deletions: ['probe.txt', 'original.txt'], maintenance: [{ path_ref: ref, before_base64: before, before_diff: '' }, { path_ref: script, before_base64: null, before_diff: '' }] };
  f.workspaceAmendment = createWorkspaceAmendment(f.material, f, grant); f.repairGrant = grant;
  return f;
}
check('repair bridges maintenance and rule manifest into the new completion baseline', () => {
  const f = maintainedFixture(); assert.equal(takeoverHandoff(f).status, 'COMPLETED');
  const latest = verifyChain(f.sealDirectory, f).latest;
  assert.equal(latest.rule_baseline.manifest_sha256, hash(fs.readFileSync(f.manifestPath)));
  assert.notEqual(latest.rule_baseline.manifest_sha256, f.material.rule_baseline.manifest_sha256);
});
for (const invalid of ['version', 'entry']) {
  check(`repair rejects unapproved manifest ${invalid}`, () => {
    const f = maintainedFixture(), m = JSON.parse(fs.readFileSync(f.manifestPath));
    if (invalid === 'version') m.rule_version += '-unapproved'; else m.rules.pop();
    fs.writeFileSync(f.manifestPath, JSON.stringify(m));
    assert.throws(() => createWorkspaceAmendment(f.material, f, f.repairGrant), /rule contract|rule entry removed/);
  });
}
check('repair rejects maintenance or manifest changes after proof creation', () => {
  const f = maintainedFixture(); fs.appendFileSync(path.join(f.sourceRoot, '.github/scripts/synthetic-repair.mjs'), 'changed');
  assert.throws(() => takeoverHandoff(f), /maintenance file changed/);
  const g = maintainedFixture(); fs.appendFileSync(g.manifestPath, ' '); assert.throws(() => takeoverHandoff(g), /maintenance file changed/);
});
for (const invalid of ['missing', 'invalid', 'advanced']) {
  check(`repair permits exact rollback after live manifest becomes ${invalid}`, () => {
    const f = maintainedFixture(); assert.throws(() => takeoverHandoff({ ...f, fault: p => { if (p === 'after-write-1') throw new Error('repair interruption'); } }), /repair interruption/);
    if (invalid === 'missing') fs.unlinkSync(f.manifestPath); else fs.writeFileSync(f.manifestPath, invalid === 'invalid' ? 'broken json' : JSON.stringify({ ...JSON.parse(fs.readFileSync(f.manifestPath)), rule_version: 'future-version' }));
    assert.throws(() => recoverTakeover(f)); assert.equal(rollbackTakeover(f).status, 'ROLLED_BACK_STOPPED');
    assert.equal(fs.existsSync(path.join(f.sourceRoot, 'original.txt')), false);
    assert.equal(fs.existsSync(path.join(f.sourceRoot, '.github/scripts/synthetic-repair.mjs')), true);
  });
}
const competitionNames = ["held authoritative lock rejects a real receiving process with EEXIST and zero writes","a deliberately late receiver is rejected without changing the completed winner"];
async function compete() {
  const f = fixture(), second = path.join(path.dirname(f.sealDirectory), 'second-chain');
  appendSeal(second, { ...f.material }, f);
  const first = { ...f }, other = { ...f, sealDirectory: second, eventId: 'synthetic-other', recipient: { ...recipient, writerId: 'SYNTHETIC-OTHER', platformTaskId: '22222222-2222-4222-8222-222222222222' } };
  other.confirmation = { ...f.confirmation, recipient_writer_id: other.recipient.writerId, recipient_platform_id: other.recipient.platformTaskId };
  const config = (options, suffix) => {
    const file = path.join(temp, 'competitor-' + suffix + '.json');
    fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(options).filter(([key]) => !['material', 'git'].includes(key)))));
    return file;
  };
  const entry = path.join(root, '.github/scripts/Takeover-Handoff.mjs');
  const firstConfig = config(first, 'one'), otherConfig = config(other, 'two');
  const index = path.join(f.sourceRoot, '.control/status_index.md');
  const before = fs.readFileSync(index);
  // The real cooperative lock stays held throughout this child invocation.
  // A failed candidate or an unrelated error is not accepted as lock contention.
  withControlLock(f.material, f, () => {
    const blocked = synthetic.runSync(process.execPath, [entry, 'commit', otherConfig], { cwd: root, encoding: 'utf8', timeoutMs: 60000 });
    assert.equal(blocked.error, undefined, blocked.error?.message);
    assert.notEqual(blocked.status, 0);
    assert.match(blocked.stderr, /EEXIST/);
    assert.ok(fs.readFileSync(index).equals(before));
    assert.equal(readChain(f.sealDirectory).records.length, 1);
    assert.equal(readChain(second).records.length, 1);
  });
  recordPass(competitionNames[0]);
  const winner = await synthetic.runNode([entry, 'commit', firstConfig], { cwd: root, timeoutMs: 60000 });
  assert.equal(winner.error, null, winner.error);
  assert.equal(winner.status, 0, winner.stderr);
  const completed = JSON.parse(winner.stdout);
  assert.equal(completed.status, 'COMPLETED');
  assert.equal(completed.control_handoff, 'COMPLETED');
  assert.equal(completed.receiver_adoption?.status, 'COMPLETED');
  const after = fs.readFileSync(index);
  const late = await synthetic.runNode([entry, 'commit', otherConfig], { cwd: root, timeoutMs: 60000 });
  assert.equal(late.error, null, late.error);
  assert.notEqual(late.status, 0);
  assert.doesNotMatch(late.stderr, /EEXIST/);
  assert.match(late.stderr, /candidate verification failed|TAKEOVER_INCOMPLETE|source.*(?:changed|digest|drift)|identity|authority/i);
  assert.ok(fs.readFileSync(index).equals(after));
  const current = after.toString().split('<!-- CURRENT:BEGIN -->')[1].split('<!-- CURRENT:END -->')[0];
  const identity = JSON.parse(current.match(/<!-- CONTROL_IDENTITY: (.*) -->/)[1]);
  assert.equal(identity.generation, 2); assert.equal(identity.writer_id, first.recipient.writerId);
  assert.equal(identity.platform_task_id, first.recipient.platformTaskId);
  assert.equal(readChain(second).records.length, 1);
  recordPass(competitionNames[1]);
}
assert.ok(resumeReached, 'unknown --from-check name');
if (listing) { for (const name of competitionNames) console.log('CASE: ' + name); }
else if (!versionsOnly && !args.includes('--repair-only') && (!group || group.names.includes(competitionNames[0]))) await compete();
console.log(`Direct handoff journey: ${passed} PASS. Synthetic fixtures retained under ignored cache.`);
