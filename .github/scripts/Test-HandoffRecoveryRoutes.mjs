// End-to-end regressions for stopped handoff recovery and adoption attempts.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { availableParallelism } from 'node:os';
import { enterSyntheticSuite, runRecoveryRoutes, runTimedCase } from './SyntheticTestRuntime.mjs';

const runtime = await enterSyntheticSuite(import.meta.url, { timeoutMs: 1800000 });
const { fixture } = await import('./Test-Receiver-State-Adoption.mjs');
const { takeoverHandoff, rollbackTakeover, recoverTakeover } = await import('./Takeover-Handoff.mjs');
const { appendSeal, readChain, verifyChain } = await import('./HandoffSeal.mjs');
const { planAuthorityRecovery, recoverCommanderAuthority } = await import('./Recover-CommanderAuthority.mjs');
const adoptionModule = await import('./Receiver-State-Adoption.mjs');
const { deriveReceiverAdoption, adoptReceiverState } = adoptionModule;
const { byteDigest, controlPaths } = await import('./HandoffControl.mjs');
const { readGitWorkspaceBaseline } = await import('./Prepare-Handoff.mjs');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cases = new Map();
function check(name, run) {
  assert.ok(!cases.has(name), 'Duplicate route: ' + name);
  cases.set(name, run);
}
function sample(flags) {
  const value = fixture(flags);
  const target = path.join(value.sourceRoot, '.control/seals');
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(value.sealDirectory)) {
    fs.copyFileSync(path.join(value.sealDirectory, name), path.join(target, name));
  }
  return { ...value, sealDirectory: target };
}
const fileHash = file => fs.existsSync(file) ? byteDigest(fs.readFileSync(file)) : null;
const sourceFiles = f => [...new Set(Object.values(f.material.sources).map(item =>
  path.join(item.root_ref === 'external_control_plane' ? f.externalControlPlaneRoot : f.sourceRoot, item.path_ref)))];
const snapshot = files => files.map(file => [file, fileHash(file)]);
function recoveryOptions(f, protocol = 4) {
  const confirmation = {
    protocol_version: protocol, origin: 'CURRENT_OPERATOR_MESSAGE',
    evidence_ref: `synthetic-fresh-recovery-${protocol}`, confirmed_at: new Date().toISOString(),
    project_key: f.recipient.projectKey, previous_seal_digest: f.material.seal_digest,
    observed_generation: f.material.generation, observed_writer_id: f.material.writer_id,
    observed_platform_id: '00000000-0000-4000-8000-000000000001',
    old_writer_status: 'STOPPED_DISPATCH', recipient_writer_id: f.recipient.writerId,
    recipient_platform_id: f.recipient.platformTaskId,
    scope: protocol === 2 ? 'CONTROL_ONLY_TAKEOVER' : protocol === 3
      ? 'FAULT_CONTROL_ONLY_TAKEOVER' : 'STOPPED_MATERIAL_TAKEOVER',
    transfer_confirmed: true, unique_writer_confirmed: true,
    historical_workspace: 'ACKNOWLEDGED_NOT_CERTIFIED'
  };
  const observation = structuredClone(f.material), stamp = new Date().toISOString();
  Object.assign(observation, { schema_version: 4, restrictions: observation.restrictions ?? [],
    fact_cutoff: stamp, sealed_at: stamp });
  for (const item of Object.values(observation.sources)) {
    item.digest = fileHash(path.join(item.root_ref === 'external_control_plane'
      ? f.externalControlPlaneRoot : f.sourceRoot, item.path_ref));
    item.fact_cutoff = stamp;
  }
  const refs = f.material.workspace.required_untracked.map(item => item.path_ref);
  observation.workspace = { ...observation.workspace,
    ...readGitWorkspaceBaseline(f.sourceRoot, refs),
    required_untracked: f.material.workspace.required_untracked.map(item =>
      ({ ...item, sha256: fileHash(path.join(f.sourceRoot, item.path_ref)) })) };
  return { ...f, eventId: `${f.eventId}:fresh:${protocol}`, confirmation, observation };
}
function interruptOrdinary(f) {
  assert.throws(() => takeoverHandoff({ ...f, fault: point => {
    if (point === 'after-write-1') throw Error('synthetic interrupted ordinary transfer');
  } }), /synthetic interrupted/);
}
function changedRules(f) {
  const repository = path.join(path.dirname(f.sourceRoot), 'rules');
  const workflowRoot = path.join(repository, '总指挥工作流/第二代总指挥的工作模式');
  const manifest = JSON.parse(fs.readFileSync(f.manifestPath, 'utf8'));
  for (const item of manifest.rules) {
    const fromRepository = manifest.repository_root_prefixes.some(prefix => item.path_ref.startsWith(prefix));
    const from = path.resolve(fromRepository ? root : f.workflowRoot, item.path_ref);
    const relative = fromRepository ? item.path_ref
      : path.join('总指挥工作流/第二代总指挥的工作模式', item.path_ref);
    const target = path.join(repository, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true }); fs.copyFileSync(from, target);
  }
  manifest.rule_version += '.synthetic-rebuild';
  const manifestPath = path.join(workflowRoot, '规则刷新manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  for (const args of [['init', '--quiet'], ['add', '--',
    '.github/scripts/HandoffSeal.mjs', '.github/scripts/Prepare-Handoff.mjs']]) {
    const result = runtime.runSync('git', ['-C', repository, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
  return { workflowRoot, manifestPath };
}
function currentLoading(f, completed, rules) {
  return { status: 'INDEPENDENTLY_LOADED', project_key: f.recipient.projectKey,
    writer_id: f.recipient.writerId, platform_task_id: f.recipient.platformTaskId,
    event_id: completed.event_id, completed_seal_digest: completed.seal_digest,
    rule_version: JSON.parse(fs.readFileSync(rules.manifestPath)).rule_version,
    manifest_sha256: fileHash(rules.manifestPath), loaded_at: new Date().toISOString() };
}
function interruptedAdoption() {
  const f = sample();
  const result = takeoverHandoff({ ...f, fault: point => {
    if (point === 'after-adoption-write-4') throw Error('all five targets interrupted');
  } });
  assert.equal(result.control_handoff, 'COMPLETED');
  assert.equal(result.receiver_adoption.status, 'BLOCKED');
  const completed = readChain(f.sealDirectory).records.at(-1);
  const rules = changedRules(f), adoption = deriveReceiverAdoption(f, completed);
  const file = path.join(f.sourceRoot, adoption.directory, 'receiver-state-adoption.json');
  const bytes = fs.readFileSync(file);
  adoption.rule_loading = currentLoading(f, completed, rules);
  const options = { ...f, ...rules, adoption,
    adoptionRebuild: { expected_journal_sha256: byteDigest(bytes) } };
  return { f, completed, rules, adoption, file, bytes, options };
}

check('ordinary withdrawal settles immutable intent and completes exactly one fresh transfer', () => {
  const f = sample(), before = snapshot(sourceFiles(f));
  interruptOrdinary(f);
  const originalIntent = readChain(f.sealDirectory).intents[0];
  const rolled = rollbackTakeover(f);
  assert.equal(rolled.status, 'ROLLED_BACK_STOPPED');
  const stopped = readChain(f.sealDirectory);
  assert.equal(stopped.pending_intents.length, 0);
  assert.equal(stopped.transition_withdrawals.length, 1);
  assert.deepEqual(stopped.intents[0], originalIntent);
  assert.deepEqual(snapshot(sourceFiles(f)), before);
  assert.equal(verifyChain(f.sealDirectory, f).control_status, 'BLOCKED');
  assert.throws(() => recoverTakeover(f), /withdrawn|stopped/);
  const journalBefore = fs.readFileSync(controlPaths(f.material, f).journal);
  assert.equal(rollbackTakeover(f).writes, 0);
  assert.deepEqual(fs.readFileSync(controlPaths(f.material, f).journal), journalBefore);
  const options = recoveryOptions(f);
  assert.doesNotThrow(() => planAuthorityRecovery(options));
  const result = recoverCommanderAuthority(options);
  assert.equal(result.control_handoff, 'COMPLETED');
  assert.equal(result.receiver_adoption.status, 'COMPLETED');
  assert.equal(result.generation, 2);
  const history = readChain(f.sealDirectory);
  assert.deepEqual(Buffer.from(history.authority_intents[0].transaction.prior_journal, 'base64'), journalBefore);
  assert.equal(history.records.filter(item => item.handoff_phase === 'AUTHORITY_RECOVERY_COMPLETED').length, 1);
  assert.equal(recoverCommanderAuthority(options).receiver_adoption.writes, 0);
  assert.throws(() => rollbackTakeover(f), /rollback|journal|mismatch/);
  assert.equal(verifyChain(f.sealDirectory, f).status, 'PASS');
});

check('stopped material drift uses its own route while old protocols stay strict', () => {
  const f = sample();
  fs.appendFileSync(path.join(f.sourceRoot, 'progress.md'), '\nRetained work and original budget.\n');
  assert.throws(() => planAuthorityRecovery(recoveryOptions(f, 2)), /sealed source changed/);
  assert.throws(() => planAuthorityRecovery(recoveryOptions(f, 3)), /completed predecessor/);
  const original = fs.readFileSync(path.join(f.sourceRoot, 'progress.md'), 'utf8');
  const result = recoverCommanderAuthority(recoveryOptions(f));
  assert.equal(result.protocol, 'STOPPED_MATERIAL_V1');
  assert.equal(result.business_resume_allowed, false);
  assert.equal(result.receiver_adoption.status, 'COMPLETED');
  assert.ok(result.restrictions.includes('HISTORICAL_SOURCE_PRESERVATION_UNVERIFIED'));
  assert.ok(fs.readFileSync(path.join(f.sourceRoot, 'progress.md'), 'utf8').includes(original.trim().split('\n').at(-1)));
  assert.equal(verifyChain(f.sealDirectory, f).control_status, 'READY');
});

check('stopped material route rejects frozen snapshot drift and changed source ownership', () => {
  const f = sample({ historicalLoading: true });
  fs.appendFileSync(path.join(f.sourceRoot, '.control/historical-loading.json'), ' ');
  assert.throws(() => planAuthorityRecovery(recoveryOptions(f)), /frozen|snapshot|protected/);
  const clean = sample(), options = recoveryOptions(clean);
  options.observation.sources.progress.owner = 'different-owner';
  assert.throws(() => planAuthorityRecovery(options), /owner|binding/);
});

check('fault takeover preserves a shared historical plan and loading record', () => {
  const f = fixture({ faultPredecessor: true, jsonContract: true, independentPlan: true });
  assert.equal(takeoverHandoff(f).receiver_adoption.status, 'COMPLETED');
  const attestation = structuredClone(readChain(f.sealDirectory).records.at(-1));
  attestation.event_id = 'synthetic-shared-plan-attestation';
  attestation.sources.loading_record = { ...attestation.sources.task_plan, owner: 'old-loading-record' };
  const previous = appendSeal(f.sealDirectory, attestation, f);
  const historicalFile = path.join(f.sourceRoot, previous.sources.task_plan.path_ref);
  const historicalBytes = fs.readFileSync(historicalFile);
  const sealedFile = path.join(f.sealDirectory, `handoff-state.${previous.seal_sequence}.${previous.seal_digest}.json`);
  const sealedBytes = fs.readFileSync(sealedFile);
  const recipient = { ...f.recipient, writerId: 'SYNTHETIC-FAULT-RECEIVER',
    platformTaskId: '55555555-5555-4555-8555-555555555555' };
  const options = recoveryOptions({ ...f, material: previous, recipient }, 3);
  options.confirmation.observed_platform_id = f.recipient.platformTaskId;
  Object.assign(options.observation, { handoff_phase: 'MATERIAL_PREPARED', switch_status: 'READY' });
  assert.throws(() => planAuthorityRecovery(options), /projection aliases protected source: loading_record/);

  const ref = '.control/receiver-fault-plan.md';
  const file = path.join(f.sourceRoot, ref);
  fs.writeFileSync(file, historicalBytes);
  const repaired = structuredClone(options.observation);
  repaired.sources.receiver_task_plan = { ...repaired.sources.task_plan, path_ref: ref };
  const snapshotRefs = repaired.workspace.required_untracked.map(item => item.path_ref);
  repaired.workspace = { ...repaired.workspace,
    ...readGitWorkspaceBaseline(f.sourceRoot, [...snapshotRefs, ref]),
    required_untracked: [...repaired.workspace.required_untracked,
      { path_ref: ref, sha256: byteDigest(historicalBytes), reason: 'independent receiver plan' }] };

  const missingBinding = structuredClone(repaired);
  missingBinding.workspace.required_untracked.pop();
  assert.throws(() => planAuthorityRecovery({ ...options, observation: missingBinding }), /receiver plan.*required/i);
  const changedArchive = structuredClone(repaired);
  changedArchive.sources.loading_record.digest = '1'.repeat(64);
  assert.throws(() => planAuthorityRecovery({ ...options, observation: changedArchive }), /historical shared plan/i);
  const changedCopy = structuredClone(repaired);
  changedCopy.sources.receiver_task_plan.digest = '1'.repeat(64);
  assert.throws(() => planAuthorityRecovery({ ...options, observation: changedCopy }), /byte-identical/i);
  const sharedTarget = structuredClone(repaired);
  sharedTarget.sources.receiver_task_plan.path_ref = sharedTarget.sources.loading_record.path_ref;
  assert.throws(() => planAuthorityRecovery({ ...options, observation: sharedTarget }), /receiver plan.*distinct/i);
  assert.equal(readChain(f.sealDirectory).records.at(-1).seal_digest, previous.seal_digest);

  const ready = { ...options, observation: repaired };
  assert.doesNotThrow(() => planAuthorityRecovery(ready));
  const result = recoverCommanderAuthority(ready);
  assert.equal(result.generation, previous.generation + 1);
  assert.equal(result.receiver_adoption.coordination_status, 'ACTIVE');
  assert.deepEqual(fs.readFileSync(historicalFile), historicalBytes);
  assert.deepEqual(fs.readFileSync(sealedFile), sealedBytes);
  const latest = readChain(f.sealDirectory).records.at(-1);
  for (const name of ['loading_record', 'task_plan']) {
    assert.equal(latest.sources[name].path_ref, previous.sources[name].path_ref);
    assert.equal(latest.sources[name].digest, previous.sources[name].digest);
  }
  assert.equal(latest.sources.receiver_task_plan.path_ref, ref);
  assert.equal(latest.sources.receiver_task_plan.digest, fileHash(file));
  assert.equal(latest.workspace.required_untracked.find(item => item.path_ref === ref)?.sha256, fileHash(file));
  assert.equal(verifyChain(f.sealDirectory, f).control_status, 'READY');
  assert.equal(recoverCommanderAuthority(ready).receiver_adoption.writes, 0);
});

check('current-rule adoption rebuild retires old attempt and preserves completed authority', () => {
  const f = sample(), result = takeoverHandoff({ ...f, fault: point => {
    if (point === 'after-adoption-write-4') throw Error('all five targets interrupted');
  } });
  assert.equal(result.control_handoff, 'COMPLETED');
  assert.equal(result.receiver_adoption.status, 'BLOCKED');
  const completed = readChain(f.sealDirectory).records.at(-1), rules = changedRules(f);
  const adoption = deriveReceiverAdoption(f, completed);
  const journalFile = path.join(f.sourceRoot, adoption.directory, 'receiver-state-adoption.json');
  const originalJournal = fs.readFileSync(journalFile), journal = JSON.parse(originalJournal);
  for (const item of journal.plan) assert.equal(fileHash(path.join(f.sourceRoot, item.path_ref)), item.before_sha256);
  adoption.rule_loading = currentLoading(f, completed, rules);
  const options = { ...f, ...rules, adoption };
  const blocked = takeoverHandoff(options);
  assert.equal(blocked.receiver_adoption.retry_mode, 'CONTROLLED_REBUILD_REQUIRED');
  assert.equal(blocked.receiver_adoption.retryable, false);
  assert.equal(typeof adoptionModule.rebuildReceiverAdoption, 'function');
  const rebuilt = adoptionModule.rebuildReceiverAdoption({ ...options,
    adoptionRebuild: { expected_journal_sha256: byteDigest(originalJournal) } });
  assert.equal(rebuilt.status, 'REBUILD_READY');
  assert.notEqual(rebuilt.adoption.directory, adoption.directory);
  assert.equal(JSON.parse(fs.readFileSync(journalFile)).status, 'SUPERSEDED');
  assert.deepEqual(fs.readFileSync(path.join(f.sourceRoot, rebuilt.previous_journal_archive)), originalJournal);
  assert.throws(() => adoptReceiverState(options), /retired|superseded|active adoption/i);
  const freshOptions = { ...options, adoption: rebuilt.adoption };
  assert.equal(takeoverHandoff(freshOptions).receiver_adoption.status, 'COMPLETED');
  assert.equal(takeoverHandoff(freshOptions).receiver_adoption.writes, 0);
  assert.equal(readChain(f.sealDirectory).records.at(-1).generation, 2);
  assert.equal(verifyChain(f.sealDirectory, f).status, 'PASS');
});

check('ordinary withdrawal rejects stale confirmation even if the mutable journal is missing', () => {
  const f = sample(); interruptOrdinary(f); rollbackTakeover(f);
  const history = readChain(f.sealDirectory), withdrawal = history.transition_withdrawals[0];
  const file = controlPaths(f.material, f).journal, bytes = fs.readFileSync(file);
  const options = recoveryOptions(f);
  options.confirmation.confirmed_at = withdrawal.withdrawn_at;
  assert.throws(() => planAuthorityRecovery(options), /withdrawal|fresh|new current/);
  fs.unlinkSync(file);
  assert.throws(() => planAuthorityRecovery(options), /withdrawal|journal|fresh|stopped/);
  assert.equal(readChain(f.sealDirectory).pending_intents.length, 0);
  assert.equal(readChain(f.sealDirectory).transition_withdrawals.length, 1);
  fs.writeFileSync(file, bytes);
  const restored = recoveryOptions(f);
  restored.confirmation.evidence_ref = withdrawal.confirmation.evidence_ref;
  assert.throws(() => planAuthorityRecovery(restored), /withdrawal|new current/);
});

check('ordinary rollback preserves conflicting control bytes and cannot settle them', () => {
  const f = sample(); interruptOrdinary(f);
  const file = path.join(f.sourceRoot, f.material.sources.status_index.path_ref);
  fs.appendFileSync(file, '\nThird-party control bytes.\n');
  const before = fs.readFileSync(file);
  assert.throws(() => rollbackTakeover(f), /third|conflict|bytes/i);
  assert.deepEqual(fs.readFileSync(file), before);
  assert.equal(readChain(f.sealDirectory).pending_intents.length, 1);
  assert.equal(readChain(f.sealDirectory).transition_withdrawals.length, 0);
});

check('stopped material route preserves authorization, scope and current observation gates', () => {
  const f = sample();
  for (const alter of [
    value => { value.confirmation.old_writer_status = 'IDLE'; },
    value => { value.confirmation.transfer_confirmed = false; },
    value => { value.confirmation.unique_writer_confirmed = false; },
    value => { value.confirmation.recipient_writer_id = 'WRONG'; },
    value => { value.observation.objective.breakpoint = 'replaced'; },
    value => { value.observation.sources.progress.path_ref = 'another-progress.md'; },
    value => { value.observation.fact_cutoff = '2026-01-01T00:00:00.000Z'; }
  ]) {
    const options = recoveryOptions(f); alter(options);
    assert.throws(() => planAuthorityRecovery(options));
    assert.equal(readChain(f.sealDirectory).authority_intents.length, 0);
  }
  const pending = sample(); interruptOrdinary(pending);
  assert.throws(() => planAuthorityRecovery(recoveryOptions(pending)), /pending|unsettled|unresolved|journal/i);
});

check('stopped material transfer accepts current rules without rewriting historical snapshots', () => {
  const f = sample({ historicalLoading: true });
  const oldLoading = fs.readFileSync(path.join(f.sourceRoot, '.control/historical-loading.json'));
  fs.appendFileSync(path.join(f.sourceRoot, 'progress.md'), '\nCurrent retained progress.\n');
  const rules = changedRules(f), options = { ...recoveryOptions(f), ...rules };
  options.observation.rule_baseline = {
    rule_version: JSON.parse(fs.readFileSync(rules.manifestPath)).rule_version,
    manifest_sha256: fileHash(rules.manifestPath)
  };
  const result = recoverCommanderAuthority(options);
  assert.equal(result.receiver_adoption.status, 'COMPLETED');
  const history = readChain(f.sealDirectory);
  assert.equal(history.records.at(-1).generation, 2);
  for (const value of ['HISTORICAL_SOURCE_PRESERVATION_UNVERIFIED',
    'HISTORICAL_WORKSPACE_PRESERVATION_UNVERIFIED']) {
    assert.ok(history.records.at(-1).restrictions.includes(value));
  }
  assert.deepEqual(fs.readFileSync(path.join(f.sourceRoot, '.control/historical-loading.json')), oldLoading);
});

for (const boundary of ['after-rebuild-archive', 'after-rebuild-retirement',
  'after-rebuild-new-journal', 'after-rebuild-activation']) {
  check(`adoption rebuild resumes the same frozen retirement at ${boundary}`, () => {
    const { f, options, bytes, file } = interruptedAdoption();
    assert.throws(() => adoptionModule.rebuildReceiverAdoption({ ...options, fault: point => {
      if (point === boundary) throw Error('synthetic rebuild interruption');
    } }), /synthetic rebuild interruption/);
    assert.throws(() => adoptReceiverState({ ...f, adoption: {
      ...options.adoption, rule_loading: undefined
    } }),
      /retired|superseded|rebuild.*pending|active adoption/i);
    const rebuilt = adoptionModule.rebuildReceiverAdoption(options);
    assert.deepEqual(fs.readFileSync(path.join(f.sourceRoot, rebuilt.previous_journal_archive)), bytes);
    assert.equal(JSON.parse(fs.readFileSync(file)).status, 'SUPERSEDED');
    assert.equal(adoptionModule.rebuildReceiverAdoption(options).writes, 0);
    const fresh = { ...options, adoption: rebuilt.adoption };
    assert.equal(takeoverHandoff(fresh).receiver_adoption.status, 'COMPLETED');
    assert.equal(takeoverHandoff(fresh).receiver_adoption.writes, 0);
    assert.equal(readChain(f.sealDirectory).records.at(-1).generation, 2);
  });
}

check('adoption rebuild rejects competing directories, wrong identity and third bytes', () => {
  const { f, options, file } = interruptedAdoption();
  const competingDirectory = options.adoption.directory + '-competitor';
  assert.throws(() => adoptReceiverState({ ...options, adoption: {
    ...options.adoption, directory: competingDirectory,
    loading_record: { path_ref: `${competingDirectory}/loading-record.json`, create_if_missing: true }
  } }), /retired|active adoption/i);
  assert.throws(() => adoptionModule.rebuildReceiverAdoption({ ...options,
    recipient: { ...options.recipient, writerId: 'ANOTHER-RECEIVER' } }), /identity/);
  assert.throws(() => adoptionModule.rebuildReceiverAdoption({ ...options,
    adoptionRebuild: { ...options.adoptionRebuild, next_directory: '../escape' }
  }), /safe|path|directory/);
  const journal = JSON.parse(fs.readFileSync(file));
  const target = path.join(f.sourceRoot, journal.plan.find(item => item.before_sha256).path_ref);
  fs.appendFileSync(target, '\nConflicting adopted target.\n');
  const original = fs.readFileSync(target);
  assert.throws(() => adoptionModule.rebuildReceiverAdoption(options), /third|drift|bytes|mismatch|outside its transaction/i);
  assert.deepEqual(fs.readFileSync(target), original);
  assert.equal(JSON.parse(fs.readFileSync(file)).status, journal.status);
});

check('reviewer regression: missing new adoption journal cannot create an unrelated attempt', () => {
  const { f, options } = interruptedAdoption();
  const rebuilt = adoptionModule.rebuildReceiverAdoption(options);
  const file = path.join(f.sourceRoot, rebuilt.adoption.directory, 'receiver-state-adoption.json');
  const frozen = fs.readFileSync(file);
  const fresh = { ...options, adoption: rebuilt.adoption };
  fs.unlinkSync(file);
  const before = snapshot(sourceFiles(f));
  assert.throws(() => adoptReceiverState(fresh), /REBUILD_JOURNAL_MISSING/);
  assert.equal(fs.existsSync(file), false);
  assert.deepEqual(snapshot(sourceFiles(f)), before);
  const recovered = adoptionModule.rebuildReceiverAdoption(options);
  assert.equal(recovered.writes, 1);
  assert.deepEqual(fs.readFileSync(file), frozen);
  assert.equal(takeoverHandoff(fresh).receiver_adoption.status, 'COMPLETED');
  assert.equal(takeoverHandoff(fresh).receiver_adoption.writes, 0);
  assert.equal(readChain(f.sealDirectory).records.at(-1).generation, 2);
});

check('reviewer regression: occupied rebuild destinations leave the old attempt intact', () => {
  const { f, options, file } = interruptedAdoption();
  const registry = `${controlPaths(f.material, f).index}.receiver-adoption.${options.adoption.expected_completed_seal_digest}.json`;
  const protectedFiles = [...sourceFiles(f), file, registry];
  const before = snapshot(protectedFiles), history = readChain(f.sealDirectory);
  for (const kind of ['other-event', 'different-same-event', 'ordinary-file']) {
    const directory = options.adoption.directory + '-' + kind, target = path.join(f.sourceRoot, directory);
    if (kind === 'ordinary-file') fs.writeFileSync(target, 'occupied file');
    else {
      fs.mkdirSync(target, { recursive: true });
      fs.writeFileSync(path.join(target, 'receiver-state-adoption.json'), JSON.stringify({
        event_id: kind === 'other-event' ? 'another-event' : options.adoption.expected_event_id,
        conflicting_bytes: true
      }));
    }
    assert.throws(() => adoptionModule.rebuildReceiverAdoption({ ...options,
      adoptionRebuild: { ...options.adoptionRebuild, next_directory: directory } }));
    assert.deepEqual(snapshot(protectedFiles), before);
    assert.deepEqual(readChain(f.sealDirectory), history);
  }
});

check('known legacy adoption without attempt registry is registered before controlled rebuild', () => {
  const { f, options } = interruptedAdoption();
  const registry = `${controlPaths(f.material, f).index}.receiver-adoption.${options.adoption.expected_completed_seal_digest}.json`;
  fs.unlinkSync(registry);
  const rebuilt = adoptionModule.rebuildReceiverAdoption(options);
  assert.equal(JSON.parse(fs.readFileSync(registry)).active_directory, rebuilt.adoption.directory);
  assert.equal(takeoverHandoff({ ...options, adoption: rebuilt.adoption }).receiver_adoption.status, 'COMPLETED');
});

const args = process.argv.slice(2), names = [...cases.keys()];
assert.equal(names.length, 17, 'Update the route inventory when changing cases');
if (args.length === 1 && args[0] === '--list') {
  console.log(JSON.stringify(names));
} else if (args.length === 2 && args[0] === '--only-check') {
  const name = args[1];
  assert.ok(cases.has(name), 'Unknown exact route');
  runTimedCase(name, cases.get(name));
  console.log('ROUTE_OK ' + name);
} else {
  let outcomes;
  // Windows owns the worker tree. Elsewhere keep the original in-process
  // route execution so an outer timeout cannot orphan detached process groups.
  if (!args.length && process.platform === 'win32') {
    outcomes = await runRecoveryRoutes(names, availableParallelism(), name => runtime.runExactCase(import.meta.url, name),
      (completed, name) => {
        console.log('PASS ' + name);
        process.send?.({type:'test-progress', label:'交接恢复', completed, total:names.length});
      });
  } else {
    if (args.length) assert.ok(args.length === 1 && args[0].startsWith('--case=') &&
      args[0].slice(7).trim(), 'Expected --case=<fragment>');
    const selected = args.length ? names.filter(name => name.includes(args[0].slice(7))) : names;
    assert.ok(selected.length, 'No matching route');
    outcomes = selected.map(name => {
      try { runTimedCase(name, cases.get(name)); console.log('PASS ' + name); return {name, status:'PASS'}; }
      catch (error) { return {name, status:'FAIL', error:error.message}; }
    });
  }
  console.log(JSON.stringify({ suite: 'handoff-recovery-routes', outcomes }, null, 2));
  if (outcomes.some(item => item.status !== 'PASS')) process.exitCode = 1;
}
