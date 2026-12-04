// Immutable handoff-seal chain helper. It does not stop processes that bypass it.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FULL_WORKSPACE_ALGORITHM, LEGACY_WORKSPACE_ALGORITHM, validWorkspaceFingerprint, validateScopedWorkspaceSources } from './HandoffWorkspaceScope.mjs';
import { assertControlReady, withControlLock, resolveSource, controlPaths } from './HandoffControl.mjs';

const HEX = /^[0-9a-f]{64}$/;
const TOP_LEVEL_KEYS = new Set(['schema_version', 'record_type', 'generation', 'writer_id', 'old_writer_status', 'seal_sequence', 'previous_seal_digest', 'fact_cutoff', 'sealed_at', 'event_id', 'sources', 'source_digest_status', 'rule_baseline', 'objective', 'prohibitions', 'communications', 'workspace', 'remote', 'control_handoff_confidence', 'candidate_verification_status', 'switch_status', 'handoff_phase', 'runtime_acceptance_status', 'professional_acceptance_status', 'transition', 'migration', 'invalidation_conditions', 'seal_digest', 'restrictions', 'authority_recovery']);
const exactKeys = (value, allowed) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => allowed.includes(key));
const relativeRef = value => typeof value === 'string' && value.length > 0 && !path.isAbsolute(value) && !path.win32.isAbsolute(value) && !value.split(/[\\/]+/).includes('..');
const iso = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && !Number.isNaN(Date.parse(value));
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const insideRoot = (root, candidate) => {
  const relative = path.relative(path.resolve(root), path.resolve(candidate));
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
};
const sorted = value => {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])]));
  return value;
};
export const canonicalJson = value => JSON.stringify(sorted(value));
export const sealDigest = seal => digest(canonicalJson(Object.fromEntries(Object.entries(seal).filter(([key]) => key !== 'seal_digest'))));
export const transitionDigest = intent => digest(canonicalJson(Object.fromEntries(Object.entries(intent).filter(([key]) => key !== 'transition_digest'))));
export const recoveryDigest = recovery => digest(canonicalJson(Object.fromEntries(Object.entries(recovery).filter(([key]) => key !== 'recovery_digest'))));

const fail = (errors, message) => errors.push(message);
const RULE_BASELINE_KEYS = ['rule_version', 'manifest_sha256', 'mode', 'source_role', 'snapshot_ref', 'snapshot_sha256', 'observed_live_rule_version', 'observed_live_manifest_sha256', 'compatibility', 'action'];
function validateRuleBaseline(value, errors) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !exactKeys(value, RULE_BASELINE_KEYS) || typeof value.rule_version !== 'string' || !value.rule_version || !HEX.test(value.manifest_sha256 || '')) {
    fail(errors, 'invalid rule baseline');
    return;
  }
  if (value.mode !== undefined && !['LIVE', 'PINNED_SNAPSHOT'].includes(value.mode)) fail(errors, 'invalid rule baseline mode');
  if (value.source_role !== undefined && !['PUBLIC_RULE_SOURCE', 'CANDIDATE_PINNED_BASELINE', 'PROJECT_ADOPTION_RECORD'].includes(value.source_role)) fail(errors, 'invalid rule baseline source_role');
  if (value.snapshot_ref !== undefined && !relativeRef(value.snapshot_ref)) fail(errors, 'invalid rule baseline snapshot_ref');
  if (value.snapshot_sha256 !== undefined && !HEX.test(value.snapshot_sha256 || '')) fail(errors, 'invalid rule baseline snapshot_sha256');
  if (value.observed_live_rule_version !== undefined && (typeof value.observed_live_rule_version !== 'string' || !value.observed_live_rule_version)) fail(errors, 'invalid observed live rule version');
  if (value.observed_live_manifest_sha256 !== undefined && !HEX.test(value.observed_live_manifest_sha256 || '')) fail(errors, 'invalid observed live manifest digest');
  if (value.compatibility !== undefined && !['SAME', 'NEWER_COMPATIBLE', 'AFFECTED_RECHECK', 'INCOMPATIBLE', 'UNAVAILABLE'].includes(value.compatibility)) fail(errors, 'invalid rule compatibility');
  if (value.action !== undefined && !['CONTINUE', 'REBASE', 'STOP_AFFECTED'].includes(value.action)) fail(errors, 'invalid rule action');
  if (value.mode === 'PINNED_SNAPSHOT' && value.source_role !== 'CANDIDATE_PINNED_BASELINE') fail(errors, 'pinned rule baseline must identify candidate source role');
  if (value.mode === 'PINNED_SNAPSHOT' && (!value.snapshot_ref || !value.snapshot_sha256)) fail(errors, 'pinned rule baseline requires snapshot reference and digest');
}
export function verifySourceFiles(seal, sourceRoot, externalControlPlaneRoot) {
  if (!sourceRoot) return ['INPUT_REQUIRED: provide <source-root> to verify the code source'];
  let internalRoot;
  try { internalRoot = fs.realpathSync(path.resolve(sourceRoot)); } catch (error) { return [`source root verification failed: ${error.message}`]; }
  let externalRoot = null;
  if (externalControlPlaneRoot) {
    try { externalRoot = fs.realpathSync(path.resolve(externalControlPlaneRoot)); } catch (error) { return [`external control-plane root verification failed: ${error.message}`]; }
  }
  const errors = [];
  for (const [name, source] of Object.entries(seal.sources ?? {})) {
    try {
      const root = source.root_ref === 'external_control_plane' ? externalRoot : internalRoot;
      if (!root) throw new Error(`INPUT_REQUIRED: missing ${source.root_ref === 'external_control_plane' ? 'external control-plane root; rerun with --external-control-plane-root=<root>' : 'source root'}`);
      const resolved = fs.realpathSync(path.resolve(root, source.path_ref));
      if (!insideRoot(root, resolved)) throw new Error('source path escapes root');
      if (digest(fs.readFileSync(resolved)) !== source.digest) throw new Error('source digest mismatch');
      if (name === 'control_plane_registry') {
        const registry = JSON.parse(fs.readFileSync(resolved, 'utf8'));
        const statusSource = seal.sources?.status_index;
        const registrySource = seal.sources?.control_plane_registry;
        const registryRoot = registrySource?.root_ref === 'external_control_plane' ? externalRoot : internalRoot;
        const registryErrors = validateControlPlaneRegistry(registry, registryRoot, statusSource?.path_ref);
        if (registryErrors.length) throw new Error(registryErrors.join('; '));
      }
    } catch (error) { errors.push(`source verification failed: ${name}: ${error.message}`); }
  }
  const baseline = seal.rule_baseline;
  if (baseline?.mode === 'PINNED_SNAPSHOT') {
    try {
      const snapshot = fs.realpathSync(path.resolve(internalRoot, baseline.snapshot_ref));
      if (!insideRoot(internalRoot, snapshot)) throw new Error('snapshot path escapes source root');
      if (digest(fs.readFileSync(snapshot)) !== baseline.snapshot_sha256) throw new Error('snapshot digest mismatch');
    } catch (error) { errors.push(`rule snapshot verification failed: ${error.message}`); }
  }
  errors.push(...validateScopedWorkspaceSources(seal.workspace, seal.sources, { sourceRoot: internalRoot, externalControlPlaneRoot: externalRoot, ruleBaseline: seal.rule_baseline, workflowRepositoryRoot: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..') }));
  return errors;
}

export function validateControlPlaneRegistry(registry, sourceRoot, canonicalStatusIndexRef) {
  // Legacy current_* copies are not a second identity authority. The registry's
  // path/history contract and (when sealed) all of its bytes remain verified.
  const errors = [];
  if (!registry || typeof registry !== 'object' || Array.isArray(registry)) return ['registry must be an object'];
  if (registry.schema_version !== 1) errors.push('registry schema_version must be 1');
  if (registry.canonical_index !== canonicalStatusIndexRef) errors.push('registry canonical index mismatch');
  if (!Array.isArray(registry.legacy_indexes)) errors.push('registry legacy_indexes must be an array');
  const seen = new Set([canonicalStatusIndexRef]);
  for (const item of registry.legacy_indexes ?? []) {
    if (!item || typeof item.path !== 'string' || item.status !== 'HISTORICAL_ONLY' || !HEX.test(item.sha256 || '') || typeof item.reason !== 'string' || !item.reason) { errors.push('invalid historical control-plane entry'); continue; }
    if (seen.has(item.path)) { errors.push(`duplicate control-plane path: ${item.path}`); continue; }
    seen.add(item.path);
    try {
      const resolved = fs.realpathSync(path.resolve(sourceRoot, item.path));
      if (!insideRoot(sourceRoot, resolved) || resolved === fs.realpathSync(path.resolve(sourceRoot))) throw new Error('path escapes source root');
      if (digest(fs.readFileSync(resolved)) !== item.sha256) throw new Error('digest mismatch');
      const content = fs.readFileSync(resolved, 'utf8');
      if (!content.includes('<!-- CURRENT:BEGIN -->')) throw new Error('historical entry is not a CURRENT control-plane record');
    } catch (error) { errors.push(`historical control-plane verification failed: ${item.path}: ${error.message}`); }
  }
  return errors;
}
export const CONTROL_IDENTITY_SOURCES = ['status_index', 'central_work_items', 'current_view', 'central_entry', 'workflow_enablement'];

// Live identity evidence is separate from immutable history and byte integrity.
export function verifyControlIdentity(seal, { sourceRoot, externalControlPlaneRoot } = {}) {
  if (!CONTROL_IDENTITY_SOURCES.every(name => seal?.sources?.[name])) return observeControlIdentity(seal, { sourceRoot, externalControlPlaneRoot });
  try { assertControlReady(seal, { sourceRoot, externalControlPlaneRoot }); }
  catch (error) { return { status: error.message.includes('INPUT_REQUIRED:') ? 'NOT_CHECKED' : 'FAIL', errors: [error.message], platform_mapping_status: 'NOT_CHECKED' }; }
  return observeControlIdentity(seal, { sourceRoot, externalControlPlaneRoot });
}
// Evidence-only observation is usable during a stopped recovery; it grants no READY.
export function observeControlIdentity(seal, { sourceRoot, externalControlPlaneRoot } = {}) {
  if (!CONTROL_IDENTITY_SOURCES.every(name => seal?.sources?.[name])) {
    return { status: 'NOT_CHECKED', errors: ['CONTROL_IDENTITY_REQUIRED: missing canonical identity/navigation sources'] };
  }
  const errors = [];
  const bodies = {};
  let platformMappingStatus = 'NOT_CHECKED';
  let canonicalIdentity = null;
  for (const name of CONTROL_IDENTITY_SOURCES) {
    try {
      const source = seal.sources[name];
      const root = source.root_ref === 'external_control_plane' ? externalControlPlaneRoot : sourceRoot;
      if (!root) throw new Error('INPUT_REQUIRED: missing identity source root');
      const realRoot = fs.realpathSync(root);
      const file = fs.realpathSync(path.resolve(realRoot, source.path_ref));
      if (!insideRoot(realRoot, file)) throw new Error('identity source escapes root');
      const content = fs.readFileSync(file, 'utf8');
      const begin = '<!-- CURRENT:BEGIN -->', end = '<!-- CURRENT:END -->';
      if (name === 'workflow_enablement' && !content.includes(begin) && !content.includes(end)) bodies[name] = content;
      else {
        if (content.split(begin).length !== 2 || content.split(end).length !== 2 || content.indexOf(begin) >= content.indexOf(end)) throw new Error('invalid CURRENT boundary');
        bodies[name] = content.slice(content.indexOf(begin) + begin.length, content.indexOf(end));
      }
    } catch (error) { errors.push(`${name}: ${error.message}`); }
  }
  const marker = (name, tag) => {
    const matches = [...(bodies[name] ?? '').matchAll(new RegExp(`<!-- ${tag}: ([\\s\\S]*?) -->`, 'g'))];
    if (matches.length !== 1) throw new Error(`${name}: requires exactly one ${tag} marker`);
    return JSON.parse(matches[0][1]);
  };
  try {
    const identity = marker('status_index', 'CONTROL_IDENTITY');
    if (!exactKeys(identity, ['generation', 'writer_id', 'platform_task_id']) || !Number.isInteger(identity.generation) || identity.generation < 1 || !/^[A-Za-z0-9._-]+$/.test(identity.writer_id ?? '') || !(identity.platform_task_id === 'UNKNOWN' || /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(identity.platform_task_id ?? ''))) throw new Error('invalid canonical identity mapping');
    canonicalIdentity = identity;
    platformMappingStatus = identity.platform_task_id === 'UNKNOWN' ? 'UNKNOWN' : 'RECORDED_NOT_PLATFORM_VERIFIED';
    if (identity.generation !== seal.generation || identity.writer_id !== seal.writer_id) throw new Error('CONTROL_IDENTITY_CONFLICT: canonical identity does not match seal');
    for (const name of CONTROL_IDENTITY_SOURCES) {
      if (name !== 'status_index') {
        const navigation = marker(name, 'CONTROL_NAVIGATION');
        if (!exactKeys(navigation, name === 'workflow_enablement' ? ['status_index', 'root_ref', 'central_entry', 'central_entry_root_ref'] : ['status_index', 'root_ref']) || navigation.status_index !== seal.sources.status_index.path_ref || navigation.root_ref !== (seal.sources.status_index.root_ref ?? 'source_root')) throw new Error(`CONTROL_PLANE_MIGRATION_REQUIRED: ${name}: canonical navigation mismatch`);
        if (name === 'workflow_enablement') {
          const states = [...bodies[name].matchAll(/^[\t ]*(?:状态|state)[\t ]*[:：=][\t ]*([^\r\n]*)$/gm)];
          if (states.length !== 1 || !/^(?:enabled|`enabled`)$/.test(states[0][1].trim())) throw new Error('workflow_enablement: requires an explicit enabled state');
          if (navigation.central_entry !== seal.sources.central_entry.path_ref || navigation.central_entry_root_ref !== (seal.sources.central_entry.root_ref ?? 'source_root')) throw new Error('workflow_enablement: declared central entry mismatch');
        }
        if ((bodies[name] ?? '').includes('<!-- CONTROL_IDENTITY:')) throw new Error(`${name}: identity belongs only in status_index`);
      }
      // Recognized current declarations are checked; historical text is excluded.
      const fields = [
        [/(?:当前唯一中央写者|唯一当前写者绑定|中央登记唯一写者|唯一中央写者|唯一写者|当前写者|writer_id)\s*[:：=]\s*`?([A-Za-z0-9._-]+)/g, identity.writer_id],
        [/(?:当前总指挥世代|控制面世代|generation)\s*[:：=]\s*`?(?:commander-)?(\d+)/g, String(identity.generation)],
        [/(?:当前任务\s*ID|平台任务\s*ID|当前平台任务|platform_task_id)\s*[:：=]\s*`?([A-Za-z0-9-]+)/g, identity.platform_task_id]
      ];
      for (const [pattern, expected] of fields) {
        for (const match of (bodies[name] ?? '').matchAll(pattern)) if (match[1] !== expected) throw new Error(`${name === 'status_index' ? 'CONTROL_IDENTITY_CONFLICT' : 'CONTROL_PLANE_MIGRATION_REQUIRED'}: ${name}: conflicting current identity declaration`);
      }
    }
  } catch (error) { errors.push(error.message); }
  return { status: errors.length ? errors.some(error => error.includes('INPUT_REQUIRED:')) ? 'NOT_CHECKED' : 'FAIL' : 'PASS', errors, platform_mapping_status: platformMappingStatus, identity: errors.length ? null : canonicalIdentity };
}
export function validateSeal(seal, { checkDigest = true, requireExtensions = false } = {}) {
  const errors = [];
  if (!seal || typeof seal !== 'object' || Array.isArray(seal)) return ['seal must be an object'];
  for (const key of Object.keys(seal)) if (!TOP_LEVEL_KEYS.has(key)) fail(errors, `unknown top-level field: ${key}`);
  if (![1, 2, 3, 4, 5].includes(seal.schema_version)) fail(errors, 'schema_version must be 1, 2, 3, 4, or 5');
  if (seal.schema_version < 4 && Object.hasOwn(seal, 'restrictions')) fail(errors, 'legacy seal cannot contain v4 restrictions');
  if (seal.schema_version >= 4 && (!Array.isArray(seal.restrictions) || seal.restrictions.some(value => !['REMOTE_UNOBSERVED', HISTORICAL_WORKSPACE_RESTRICTION, HISTORICAL_SOURCE_RESTRICTION].includes(value)) || new Set(seal.restrictions).size !== seal.restrictions.length || (seal.remote?.status === 'UNKNOWN') !== seal.restrictions.includes('REMOTE_UNOBSERVED'))) fail(errors, 'invalid v4 dependency restrictions');
  const authorityRecovery = seal.schema_version === 5 && seal.handoff_phase === 'AUTHORITY_RECOVERY_COMPLETED';
  if (seal.schema_version === 5 && !authorityRecovery) fail(errors, 'schema 5 is reserved for explicit authority recovery');
  if (authorityRecovery) {
    if (!exactKeys(seal.authority_recovery, ['intent_digest', 'previous_seal_digest', 'prepared_at']) || !HEX.test(seal.authority_recovery?.intent_digest || '') || !HEX.test(seal.authority_recovery?.previous_seal_digest || '') || !iso(seal.authority_recovery?.prepared_at)) fail(errors, 'invalid authority recovery reference');
    if (seal.switch_status !== 'COMPLETED' || seal.transition !== null || seal.migration !== null) fail(errors, 'authority recovery requires a separate completed record without a normal transition');
  } else if (Object.hasOwn(seal, 'authority_recovery')) fail(errors, 'ordinary seal cannot contain authority recovery evidence');
  if (seal.record_type !== 'handoff-seal') fail(errors, 'record_type must be handoff-seal');
  if (!Number.isInteger(seal.generation) || seal.generation < 1) fail(errors, 'generation must be a positive integer');
  if (!/^[A-Za-z0-9._-]+$/.test(seal.writer_id || '')) fail(errors, 'writer_id is not a portable logical id');
  if (!['IDLE', 'STOPPED_DISPATCH', 'ARCHIVED', 'UNKNOWN'].includes(seal.old_writer_status)) fail(errors, 'invalid old_writer_status');
  if (!Number.isInteger(seal.seal_sequence) || seal.seal_sequence < 1) fail(errors, 'seal_sequence must be positive');
  if (seal.previous_seal_digest !== null && !HEX.test(seal.previous_seal_digest || '')) fail(errors, 'invalid previous_seal_digest');
  for (const key of ['fact_cutoff', 'sealed_at']) if (!iso(seal[key])) fail(errors, `${key} must be an ISO timestamp`);
  if (seal.schema_version >= 3 && iso(seal.fact_cutoff) && iso(seal.sealed_at) && Date.parse(seal.sealed_at) < Date.parse(seal.fact_cutoff)) fail(errors, 'sealed_at must not precede fact_cutoff');
  if (!/^[A-Za-z0-9._:-]+$/.test(seal.event_id || '')) fail(errors, 'event_id is not a portable logical id');
  if (!seal.sources || typeof seal.sources !== 'object' || Array.isArray(seal.sources) || !Object.keys(seal.sources).length) fail(errors, 'sources must be non-empty');
  else for (const [name, source] of Object.entries(seal.sources)) {
    const sourceKeys = seal.schema_version >= 3 ? ['owner', 'path_ref', 'digest', 'fact_cutoff', 'root_ref'] : ['owner', 'path_ref', 'digest', 'fact_cutoff'];
    if (!exactKeys(source, sourceKeys) || typeof source.owner !== 'string' || !source.owner || !relativeRef(source.path_ref) || !HEX.test(source.digest || '') || !iso(source.fact_cutoff)) fail(errors, `invalid source: ${name}`);
    if (!relativeRef(source.path_ref)) fail(errors, `unsafe source path: ${name}`);
    if (seal.schema_version >= 3 && source.root_ref !== undefined && !['source_root', 'external_control_plane'].includes(source.root_ref)) fail(errors, `invalid source root_ref: ${name}`);
    if (seal.schema_version >= 3 && source.root_ref === 'external_control_plane' && name !== 'control_plane_registry' && !CONTROL_IDENTITY_SOURCES.includes(name)) fail(errors, `external root is only allowed for control-plane sources: ${name}`);
    if (Date.parse(source.fact_cutoff) > Date.parse(seal.fact_cutoff)) fail(errors, `source fact_cutoff is after seal fact_cutoff: ${name}`);
  }
  if (!['PASS', 'UNKNOWN', 'FAIL'].includes(seal.source_digest_status)) fail(errors, 'invalid source_digest_status');
  const rules = seal.rule_baseline;
  if (!rules && !requireExtensions) {
    // v3 records written before the rule-baseline extension remain readable history.
  } else validateRuleBaseline(rules, errors);
  if (!exactKeys(seal.objective, ['summary', 'breakpoint']) || typeof seal.objective.summary !== 'string' || typeof seal.objective.breakpoint !== 'string') fail(errors, 'objective summary/breakpoint required');
  if (!Array.isArray(seal.prohibitions) || seal.prohibitions.some(value => typeof value !== 'string')) fail(errors, 'prohibitions must be an array of strings');
  if (!exactKeys(seal.communications, ['status']) || !['NONE', 'AUTHORIZED', 'PENDING_CONFIRMATION', 'BLOCKED'].includes(seal.communications.status)) fail(errors, 'invalid communications status');
  const w = seal.workspace;
  const workspaceKeys = ['root_ref', 'branch', 'head', 'tree', 'staged_count', 'tracked_modified_count', 'untracked_count', 'required_untracked'];
  if (!w || typeof w !== 'object' || Array.isArray(w)) fail(errors, 'workspace baseline must be an object');
  else {
    const legacyWorkspace = !Object.hasOwn(w, 'worktree_fingerprint');
    const allowedWorkspaceKeys = [...workspaceKeys, 'worktree_fingerprint', 'inflight_scope'];
    const unexpectedWorkspaceKeys = Object.keys(w).filter(key => !allowedWorkspaceKeys.includes(key));
    const requiredWorkspaceKeys = [...workspaceKeys, ...(legacyWorkspace && !requireExtensions ? [] : ['worktree_fingerprint'])];
    const missingWorkspaceKeys = requiredWorkspaceKeys.filter(key => !Object.hasOwn(w, key));
    if (unexpectedWorkspaceKeys.length) fail(errors, `workspace baseline unexpected field(s): ${unexpectedWorkspaceKeys.join(', ')}`);
    if (missingWorkspaceKeys.length) fail(errors, `workspace baseline missing field(s): ${missingWorkspaceKeys.join(', ')}`);
    if (!unexpectedWorkspaceKeys.length && !missingWorkspaceKeys.length) {
      if (typeof w.root_ref !== 'string' || !w.root_ref || typeof w.branch !== 'string' || !w.branch || !/^[0-9a-f]{40,64}$/.test(w.head || '') || !/^[0-9a-f]{40,64}$/.test(w.tree || '') || !Number.isInteger(w.staged_count) || w.staged_count < 0 || !Number.isInteger(w.tracked_modified_count) || w.tracked_modified_count < 0 || !Number.isInteger(w.untracked_count) || w.untracked_count < 0 || !Array.isArray(w.required_untracked)) fail(errors, 'invalid workspace baseline scalar fields');
      else if (!legacyWorkspace && !validWorkspaceFingerprint(w, seal.sources, { ruleBaseline: seal.rule_baseline })) fail(errors, 'invalid workspace fingerprint');
      else for (const item of w.required_untracked) if (!exactKeys(item, ['path_ref', 'sha256', 'reason']) || !relativeRef(item.path_ref) || !HEX.test(item.sha256 || '') || typeof item.reason !== 'string' || !item.reason) fail(errors, 'invalid required_untracked item');
    }
  }
  const r = seal.remote;
  if (!exactKeys(r, ['status', 'default_ref', 'head', 'observed_at']) || !['PASS', 'UNKNOWN', 'FAIL', 'NOT_APPLICABLE'].includes(r.status) || typeof r.default_ref !== 'string' || !r.default_ref || (r.head !== null && !/^[0-9a-f]{40,64}$/.test(r.head || '')) || (r.observed_at !== null && !iso(r.observed_at))) fail(errors, 'invalid remote baseline');
  if (!['HIGH', 'MEDIUM', 'LOW'].includes(seal.control_handoff_confidence)) fail(errors, 'invalid control_handoff_confidence');
  if (!['READY', 'READY_WITH_RESTRICTIONS', 'BLOCKED', 'COMPLETED'].includes(seal.switch_status)) fail(errors, 'invalid switch_status');
  if (seal.schema_version >= 2) {
    if (!['NOT_RUN', 'PASS', 'PASS_WITH_RESTRICTIONS', 'FAIL'].includes(seal.candidate_verification_status)) fail(errors, 'invalid candidate_verification_status');
    if (!['MATERIAL_PREPARED', 'TAKEOVER_COMPLETED', 'CURRENT_MIGRATION', 'CURRENT_ATTESTATION'].includes(seal.handoff_phase) && !authorityRecovery) fail(errors, 'invalid handoff_phase');
    if (seal.handoff_phase === 'MATERIAL_PREPARED' && seal.switch_status === 'COMPLETED') fail(errors, 'material preparation cannot be COMPLETED');
    if (seal.handoff_phase === 'TAKEOVER_COMPLETED' && seal.switch_status !== 'COMPLETED') fail(errors, 'takeover phase requires COMPLETED');
    if (seal.handoff_phase === 'CURRENT_MIGRATION') {
      if (seal.switch_status !== 'COMPLETED' || seal.seal_sequence !== 1 || seal.previous_seal_digest !== null || seal.transition !== null) fail(errors, 'current migration must be the first completed seal without a transition');
      if (!exactKeys(seal.migration, ['legacy_latest_seal_digest', 'legacy_generation', 'legacy_writer_id', 'migrated_at', 'basis']) || !HEX.test(seal.migration?.legacy_latest_seal_digest || '') || !Number.isInteger(seal.migration?.legacy_generation) || seal.migration?.legacy_generation < 1 || !/^[A-Za-z0-9._-]+$/.test(seal.migration?.legacy_writer_id || '') || !iso(seal.migration?.migrated_at) || seal.migration?.basis !== 'CURRENT_ONLY_NO_RETROACTIVE_TRANSITION') fail(errors, 'invalid current migration evidence');
    } else if (seal.migration !== null) fail(errors, 'non-migration seal must not contain migration evidence');
    if (seal.handoff_phase === 'CURRENT_ATTESTATION' && (!['BLOCKED', 'COMPLETED'].includes(seal.switch_status) || seal.transition !== null || seal.migration !== null)) fail(errors, 'current attestation must be blocked or completed without transition or migration evidence');
  }
  for (const key of ['runtime_acceptance_status', 'professional_acceptance_status']) if (!['PASS', 'FAIL', 'NOT_RUN', 'UNKNOWN', 'NOT_APPLICABLE'].includes(seal[key])) fail(errors, `invalid ${key}`);
  if (!Array.isArray(seal.invalidation_conditions) || seal.invalidation_conditions.length === 0 || seal.invalidation_conditions.some(value => typeof value !== 'string')) fail(errors, 'invalidation_conditions must be a non-empty string array');
  const requiresReadyEvidence = seal.control_handoff_confidence === 'HIGH' || ['READY', 'READY_WITH_RESTRICTIONS', 'COMPLETED'].includes(seal.switch_status);
  if (requiresReadyEvidence && !['central_work_items', 'current_view', 'status_index'].every(key => seal.sources?.[key])) fail(errors, 'control handoff requires all canonical sources');
  if (requiresReadyEvidence && r?.observed_at !== null && Date.parse(r.observed_at) > Date.parse(seal.fact_cutoff)) fail(errors, 'remote observed_at must not be after fact_cutoff');
  if (seal.control_handoff_confidence === 'HIGH' && ((r?.status !== 'PASS' && !(seal.schema_version >= 4 && r?.status === 'UNKNOWN' && seal.restrictions?.includes('REMOTE_UNOBSERVED'))) || seal.source_digest_status !== 'PASS')) fail(errors, 'HIGH control handoff requires remote PASS and source digest PASS');
  // A restricted candidate may be handed off when the remote is temporarily
  // unobservable, provided all local/control-plane evidence is current.  A
  // v3 READY/COMPLETED still requires a live remote baseline; v4 may use
  // UNKNOWN with the explicit REMOTE_UNOBSERVED restriction below.
  if (['READY', 'COMPLETED'].includes(seal.switch_status) && ((r?.status !== 'PASS' && !(seal.schema_version >= 4 && r?.status === 'UNKNOWN' && seal.restrictions?.includes('REMOTE_UNOBSERVED'))) || seal.source_digest_status !== 'PASS')) fail(errors, 'READY status requires remote PASS and source digest PASS');
  // Legacy restricted UNKNOWN remains readable; known conflict and unsupported
  // offline readiness must not be laundered through any preparation entry.
  if (seal.switch_status === 'READY_WITH_RESTRICTIONS' && (seal.source_digest_status !== 'PASS' || ['FAIL', 'NOT_APPLICABLE'].includes(r?.status))) fail(errors, 'READY_WITH_RESTRICTIONS requires source digest PASS and remote PASS or UNKNOWN');
  // READY describes candidate material readiness, not a transfer of authority.
  if (seal.switch_status === 'COMPLETED' && !['STOPPED_DISPATCH', 'ARCHIVED'].includes(seal.old_writer_status)) fail(errors, 'COMPLETED requires old writer stopped or archived');
  if (seal.switch_status === 'COMPLETED' && seal.control_handoff_confidence !== 'HIGH') fail(errors, 'COMPLETED requires control_handoff_confidence HIGH');
  if (seal.schema_version >= 2 && seal.switch_status === 'COMPLETED') {
    if (!['PASS', 'PASS_WITH_RESTRICTIONS'].includes(seal.candidate_verification_status)) fail(errors, 'COMPLETED requires candidate verification');
    if (!authorityRecovery && !['CURRENT_MIGRATION', 'CURRENT_ATTESTATION'].includes(seal.handoff_phase) && (!exactKeys(seal.transition, ['intent_digest', 'previous_seal_digest', 'prepared_at']) || !HEX.test(seal.transition?.intent_digest || '') || !HEX.test(seal.transition?.previous_seal_digest || '') || !iso(seal.transition?.prepared_at))) fail(errors, 'COMPLETED requires a valid transition intent');
  }
  if (!HEX.test(seal.seal_digest || '')) fail(errors, 'invalid seal_digest');
  if (checkDigest && seal.seal_digest !== sealDigest(seal)) fail(errors, 'seal_digest mismatch');
  return errors;
}

// Validate a draft with the same extension requirements used by appendSeal.
// Drafts are not numbered or digested until append, so use append-safe
// placeholders for those two fields while preserving every other value.
export function validateSealDraftForAppend(draft) {
  const candidate = structuredClone(draft);
  if (!Number.isInteger(candidate.seal_sequence) || candidate.seal_sequence < 1) candidate.seal_sequence = 1;
  if (candidate.previous_seal_digest === undefined) candidate.previous_seal_digest = null;
  candidate.seal_digest = sealDigest(candidate);
  return validateSeal(candidate, { requireExtensions: true });
}

function sealFiles(dir) {
  return fs.readdirSync(dir).filter(name => /^handoff-state\.\d+\.[0-9a-f]{64}\.json$/.test(name)).sort((a, b) => Number(a.split('.')[1]) - Number(b.split('.')[1]));
}
const AUTHORITY_PHASE = 'AUTHORITY_RECOVERY_COMPLETED';
export const HISTORICAL_WORKSPACE_RESTRICTION = 'HISTORICAL_WORKSPACE_PRESERVATION_UNVERIFIED';
export const HISTORICAL_SOURCE_RESTRICTION = 'HISTORICAL_SOURCE_PRESERVATION_UNVERIFIED';
// A restricted schema-5 recovery is historical evidence after the control
// plane has moved on.  It may be inspected, but it is never a current
// readiness proof by itself.
export const HISTORICAL_UNVERIFIED = 'HISTORICAL_UNVERIFIED';
const STRICT_WORKSPACE_ALGORITHM = FULL_WORKSPACE_ALGORITHM;
const EXPECTED_HISTORICAL_RESTRICTION_ERRORS = new Set(['control-only historical scoped workspace requires strict current re-observation']);
export const isFaultTakeover = confirmation => confirmation?.protocol_version === 3 && confirmation.scope === 'FAULT_CONTROL_ONLY_TAKEOVER';
export const isStoppedMaterialTakeover = confirmation => confirmation?.protocol_version === 4 && confirmation.scope === 'STOPPED_MATERIAL_TAKEOVER';
export const isControlOnly = confirmation => (confirmation?.protocol_version === 2 && confirmation.scope === 'CONTROL_ONLY_TAKEOVER') || isFaultTakeover(confirmation) || isStoppedMaterialTakeover(confirmation);
export const authorityRenderVersion = confirmation => isStoppedMaterialTakeover(confirmation) ? 10 : isFaultTakeover(confirmation) ? 8 : isControlOnly(confirmation) ? 7 : 6;
export const authorityRestrictions = transaction => [...new Set([...transaction.observation.restrictions, ...(isControlOnly(transaction.confirmation) ? [HISTORICAL_WORKSPACE_RESTRICTION] : []), ...(isFaultTakeover(transaction.confirmation) || isStoppedMaterialTakeover(transaction.confirmation) ? [HISTORICAL_SOURCE_RESTRICTION] : [])])];
export function authorityRequiredFiles(transaction) {
  const index = transaction.observation.sources.status_index;
  const journal = index.root_ref !== 'external_control_plane' ? `${index.path_ref}.handoff-transaction.json` : null;
  // A completion journal refers to the completion seal itself. Preserve its
  // original bytes in the intent; verify its live completion by that binding.
  return transaction.observation.workspace.required_untracked.filter(file => file.path_ref !== journal).map(file => {
    const change = isControlOnly(transaction.confirmation) && transaction.plan.find(item => item.root_ref === 'source_root' && item.path_ref === file.path_ref);
    return change ? { ...file, sha256: change.after_sha256 } : file;
  });
}
export const FAULT_PROJECTION_SOURCES = ['task_contract', 'task_plan', 'progress', 'receiver_task_plan'];
const frozenMaterialSources = new Set([...CONTROL_IDENTITY_SOURCES, 'control_plane_registry',
  'loading_record', 'handoff_inventory', 'workspace_preservation']);
export function controlOnlyContinuityErrors(previous, observation, confirmation, { allowLegacyHistory = false } = {}) {
  const errors = [];
  if (isStoppedMaterialTakeover(confirmation)) {
    if (previous?.handoff_phase !== 'MATERIAL_PREPARED' || previous.schema_version < 3) errors.push('stopped material takeover requires an original MATERIAL_PREPARED predecessor');
    if (previous.workspace?.inflight_scope || observation.workspace?.inflight_scope ||
        observation.workspace?.worktree_fingerprint?.algorithm !== FULL_WORKSPACE_ALGORITHM) errors.push('stopped material takeover requires a full strict V2 current workspace');
    if (canonicalJson(Object.keys(previous?.sources ?? {}).sort()) !== canonicalJson(Object.keys(observation.sources ?? {}).sort())) errors.push('stopped material source set changed');
    for (const [name, source] of Object.entries(previous?.sources ?? {})) {
      const observed = observation.sources?.[name];
      for (const field of ['path_ref', 'root_ref', 'owner']) if (source[field] !== observed?.[field]) errors.push(`stopped material source binding changed: ${name}.${field}`);
      if (frozenMaterialSources.has(name) && source.digest !== observed?.digest) errors.push(`stopped material frozen source changed: ${name}`);
    }
    for (const field of ['objective', 'prohibitions', 'invalidation_conditions']) if (canonicalJson(previous?.[field]) !== canonicalJson(observation[field])) errors.push(`stopped material cannot replace historical ${field}`);
    for (const field of ['root_ref', 'branch']) if (previous.workspace?.[field] !== observation.workspace?.[field]) errors.push(`stopped material workspace ${field} changed`);
    if (previous.remote?.default_ref !== observation.remote?.default_ref) errors.push('stopped material remote target changed');
    const oldFiles = previous.workspace?.required_untracked ?? [], files = observation.workspace?.required_untracked ?? [];
    if (canonicalJson(oldFiles.map(item => item.path_ref).sort()) !== canonicalJson(files.map(item => item.path_ref).sort())) errors.push('stopped material protected file scope changed');
    const mutable = new Set(Object.entries(previous.sources ?? {}).filter(([name]) => !frozenMaterialSources.has(name))
      .filter(([, source]) => (source.root_ref ?? 'source_root') === 'source_root').map(([, source]) => source.path_ref));
    const journalRef = previous.sources?.status_index?.root_ref !== 'external_control_plane'
      ? `${previous.sources?.status_index?.path_ref}.handoff-transaction.json` : null;
    for (const item of oldFiles) {
      if (!mutable.has(item.path_ref) && item.path_ref !== journalRef &&
          files.find(file => file.path_ref === item.path_ref)?.sha256 !== item.sha256) errors.push(`stopped material protected snapshot changed: ${item.path_ref}`);
    }
    if (Date.parse(confirmation.confirmed_at) < Date.parse(previous.sealed_at) ||
        Date.parse(observation.fact_cutoff) < Date.parse(confirmation.confirmed_at)) errors.push('stopped material requires a current observation after direct confirmation');
    return errors;
  }
  if (isFaultTakeover(confirmation)) {
    if (!['TAKEOVER_COMPLETED', 'AUTHORITY_RECOVERY_COMPLETED', 'CURRENT_ATTESTATION'].includes(previous?.handoff_phase)
      || previous.switch_status !== 'COMPLETED') errors.push('fault takeover requires a settled completed predecessor');
    if (observation.workspace?.inflight_scope || observation.workspace?.worktree_fingerprint?.algorithm !== FULL_WORKSPACE_ALGORITHM) errors.push('fault takeover requires a full index-bound strict V2 observation');
    const oldNames = Object.keys(previous?.sources ?? {}), newNames = Object.keys(observation.sources ?? {});
    if (oldNames.some(name => !newNames.includes(name)) || newNames.some(name => !oldNames.includes(name) && !FAULT_PROJECTION_SOURCES.includes(name))
      || !['task_contract', 'progress'].every(name => newNames.includes(name))) errors.push('fault takeover source set is outside the permitted projections');
    for (const [name, source] of Object.entries(previous?.sources ?? {})) {
      for (const field of ['path_ref', 'root_ref', 'owner']) if (source[field] !== observation.sources?.[name]?.[field]) errors.push(`fault takeover changed historical source binding: ${name}.${field}`);
    }
    for (const name of FAULT_PROJECTION_SOURCES.filter(name => observation.sources?.[name])) {
      const source = observation.sources?.[name];
      if (source?.root_ref !== 'source_root' || !relativeRef(source?.path_ref) || source.path_ref.split(/[\\/]+/).includes('.git')) errors.push(`fault takeover requires an existing source-root ${name}`);
    }
    for (const field of ['objective', 'prohibitions', 'invalidation_conditions']) if (canonicalJson(previous?.[field]) !== canonicalJson(observation[field])) errors.push(`fault takeover cannot replace historical ${field}`);
    if (previous?.workspace?.root_ref !== observation.workspace?.root_ref || previous?.remote?.default_ref !== observation.remote?.default_ref) errors.push('fault takeover cannot move the workspace or remote target');
    const currentFiles = new Map(observation.workspace?.required_untracked?.map(item => [item.path_ref, item]));
    const receiverPlan = observation.sources?.receiver_task_plan;
    if (receiverPlan) {
      const historicalPlan = previous?.sources?.task_plan, historicalLoading = previous?.sources?.loading_record;
      if (!historicalPlan || !historicalLoading || historicalPlan.path_ref !== historicalLoading.path_ref ||
          historicalPlan.root_ref !== historicalLoading.root_ref || historicalPlan.digest !== historicalLoading.digest ||
          observation.sources?.task_plan?.digest !== historicalPlan.digest ||
          observation.sources?.loading_record?.digest !== historicalLoading.digest) {
        errors.push('fault receiver plan requires an unchanged historical shared plan and loading record');
      }
      if (!previous?.sources?.receiver_task_plan && receiverPlan.digest !== historicalPlan?.digest) {
        errors.push('fault receiver plan must initially be a byte-identical copy of the historical plan');
      }
      if (Object.entries(previous?.sources ?? {}).some(([name, source]) =>
        name !== 'receiver_task_plan' && source.path_ref === receiverPlan.path_ref)) errors.push('fault receiver plan must be distinct from historical sources');
      if (currentFiles.get(receiverPlan.path_ref)?.sha256 !== receiverPlan.digest) errors.push('fault receiver plan must be a digested required workspace file');
    }
    if ((previous.workspace?.required_untracked ?? []).some(item => !currentFiles.has(item.path_ref))) errors.push('fault takeover cannot drop protected historical file references');
    const allowedExtra = new Set(FAULT_PROJECTION_SOURCES.map(name => observation.sources?.[name]?.path_ref));
    if ([...currentFiles.keys()].some(ref => !(previous.workspace?.required_untracked ?? []).some(item => item.path_ref === ref) && !allowedExtra.has(ref))) errors.push('fault takeover cannot expand protected file reads beyond the explicit task/plan/progress sources');
    return errors;
  }
  // A CURRENT_MIGRATION seal is already a settled current-only baseline. A
  // receiver may therefore perform the same-generation control-only handoff
  // after independently refreshing it into a new strict MATERIAL_PREPARED
  // observation; requiring the old pre-migration phase here deadlocks the
  // first handoff after a safe legacy migration.
  const algorithm = observation.workspace?.worktree_fingerprint?.algorithm;
  const fullWorkspace = algorithm === STRICT_WORKSPACE_ALGORITHM || (allowLegacyHistory && algorithm === LEGACY_WORKSPACE_ALGORITHM);
  if (!['MATERIAL_PREPARED', 'CURRENT_MIGRATION'].includes(previous?.handoff_phase) || (!observation.workspace?.inflight_scope && !fullWorkspace)) errors.push('control-only requires settled material and a full strict current workspace, without exclusions');
  if (previous.workspace?.inflight_scope || observation.workspace?.inflight_scope) errors.push('control-only historical scoped workspace requires strict current re-observation');
  if (canonicalJson(Object.keys(previous?.sources ?? {}).sort()) !== canonicalJson(Object.keys(observation.sources ?? {}).sort())) errors.push('control-only source set changed');
  for (const [name, source] of Object.entries(previous?.sources ?? {})) {
    const observed = observation.sources?.[name];
    for (const field of ['path_ref', 'root_ref', 'owner', 'digest']) if (source[field] !== observed?.[field]) errors.push(`control-only sealed source changed: ${name}.${field}`);
  }
  for (const field of ['objective', 'prohibitions', 'invalidation_conditions']) if (canonicalJson(previous?.[field]) !== canonicalJson(observation[field])) errors.push(`control-only cannot replace historical ${field}`);
  for (const field of ['root_ref', 'branch']) if (previous?.workspace?.[field] !== observation.workspace?.[field]) errors.push(`control-only workspace ${field} changed`);
  if (previous?.remote?.default_ref !== observation.remote?.default_ref) errors.push('control-only remote target changed');
  const refs = value => value?.workspace?.required_untracked?.map(item => item.path_ref).sort();
  if (canonicalJson(refs(previous)) !== canonicalJson(refs(observation))) errors.push('control-only required evidence scope changed');
  return errors;
}
function preservationRestrictionErrors(seal, previous) {
  const inherited = [HISTORICAL_WORKSPACE_RESTRICTION, HISTORICAL_SOURCE_RESTRICTION].filter(value => previous?.restrictions?.includes(value));
  if (!inherited.length) return [];
  return inherited.some(value => !seal.restrictions?.includes(value)) || seal.runtime_acceptance_status !== 'NOT_RUN' || seal.professional_acceptance_status !== 'NOT_RUN'
    ? ['historical workspace restriction cannot be cleared or converted to business acceptance by an ordinary seal'] : [];
}
const authorityHash = record => digest(canonicalJson(Object.fromEntries(Object.entries(record).filter(([key]) => key !== 'recovery_digest'))));
const controlNames = ['status_index', 'central_work_items', 'current_view', 'central_entry'];

// Like the direct entry, these are evidence bindings, not authentication of a human.
export function validateAuthorityConfirmation(value, observation, recipient, previous) {
  const controlOnly = isControlOnly(value);
  const keys = ['protocol_version', 'origin', 'evidence_ref', 'confirmed_at', 'project_key', 'previous_seal_digest', 'observed_generation', 'observed_writer_id', 'observed_platform_id', 'old_writer_status', 'recipient_writer_id', 'recipient_platform_id', 'scope', 'transfer_confirmed', 'unique_writer_confirmed', controlOnly ? 'historical_workspace' : 'unproved_transition'];
  if (!exactKeys(value, keys) || keys.some(key => !Object.hasOwn(value, key))) return ['authority recovery confirmation fields required'];
  const errors = [];
  if ((!controlOnly && (value.protocol_version !== 1 || value.scope !== 'AUTHORITY_RECOVERY_ONLY' || value.unproved_transition !== 'ACKNOWLEDGED_NOT_CERTIFIED')) || (controlOnly && value.historical_workspace !== 'ACKNOWLEDGED_NOT_CERTIFIED') || value.origin !== 'CURRENT_OPERATOR_MESSAGE' || !value.evidence_ref?.trim() || !iso(value.confirmed_at) || value.transfer_confirmed !== true || value.unique_writer_confirmed !== true) errors.push('current direct operator recovery authorization required');
  if (!previous || previous.schema_version < 3 || value.previous_seal_digest !== previous.seal_digest || observation?.generation !== previous.generation + (controlOnly ? 0 : 1) || (controlOnly ? observation.writer_id !== previous.writer_id : observation.writer_id === previous.writer_id) || value.observed_generation !== observation.generation || value.observed_writer_id !== observation.writer_id) errors.push(controlOnly ? 'control-only requires the unchanged sealed current generation and writer' : 'authority recovery requires exactly one observed unsealed generation');
  if (!['STOPPED_DISPATCH', 'ARCHIVED'].includes(value.old_writer_status)) errors.push('observed predecessor must remain stopped');
  if (!recipient || !/^[A-Za-z0-9._-]+$/.test(recipient.writerId || '') || [previous?.writer_id, observation?.writer_id].includes(recipient.writerId) || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(recipient.platformTaskId || '') || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value.observed_platform_id || '') || recipient.platformTaskId === value.observed_platform_id || typeof recipient.projectKey !== 'string' || !recipient.projectKey.trim() || value.project_key !== recipient.projectKey || value.recipient_writer_id !== recipient.writerId || value.recipient_platform_id !== recipient.platformTaskId) errors.push('authority recipient, platform or project mismatch');
  return errors;
}

export function validateAuthorityObservation(observation, confirmation, preparedAt) {
  const errors = validateSeal(observation, { requireExtensions: true });
  if (observation?.schema_version !== 4 || observation.handoff_phase !== 'MATERIAL_PREPARED' || !['READY', 'READY_WITH_RESTRICTIONS'].includes(observation.switch_status) || observation.transition !== null || observation.migration !== null) errors.push('authority observation must be a fresh v4 material baseline, not a signature by the observed writer');
  if (!iso(preparedAt) || Date.parse(preparedAt) < Date.parse(observation?.sealed_at) || Date.parse(preparedAt) < Date.parse(confirmation?.confirmed_at)) errors.push('authority preparation time rollback');
  return errors;
}

// Withdrawal history, not the replaceable canonical journal, gates a new attempt.
export function validateFreshAuthorityAttempt(history, transaction, preparedAt = null) {
  const errors = [];
  for (const withdrawal of history.transition_withdrawals ?? []) {
    const prior = history.intents.find(item => item.transition_digest === withdrawal.intent_digest);
    if (!prior || (preparedAt && Date.parse(prior.prepared_at) >= Date.parse(preparedAt))) continue;
    if (transaction.confirmation.evidence_ref === withdrawal.confirmation.evidence_ref ||
        Date.parse(transaction.confirmation.confirmed_at) <= Date.parse(withdrawal.withdrawn_at) ||
        Date.parse(transaction.observation.fact_cutoff) <= Date.parse(withdrawal.withdrawn_at)) errors.push('ordinary withdrawal requires new current operator authorization and fresh observation');
  }
  for (const withdrawal of history.authority_withdrawals ?? []) {
    const prior = history.authority_intents.find(item => item.recovery_digest === withdrawal.intent_digest);
    if (!prior || (preparedAt && Date.parse(prior.prepared_at) >= Date.parse(preparedAt))) continue;
    if (transaction.confirmation.evidence_ref === prior.transaction.confirmation.evidence_ref || Date.parse(transaction.confirmation.confirmed_at) <= Date.parse(withdrawal.withdrawn_at) || Date.parse(transaction.observation.fact_cutoff) <= Date.parse(withdrawal.withdrawn_at)) errors.push('withdrawn recovery requires new current operator authorization and fresh observation');
  }
  return errors;
}
export function validateAuthorityEventAvailability(history, eventId) {
  const reserved = new Set([...history.records, ...history.intents, ...history.recoveries, ...history.authority_intents, ...history.authority_withdrawals, ...(history.transition_withdrawals ?? [])].map(item => item.event_id));
  for (const intent of [...history.authority_intents, ...history.intents]) reserved.add(`${intent.event_id}:withdrawal`);
  return [eventId, `${eventId}:withdrawal`].some(value => reserved.has(value)) ? ['authority recovery event or reserved withdrawal event already exists'] : [];
}

function validateAuthorityIntent(intent) {
  const keys = ['record_type', 'event_id', 'previous_seal_digest', 'previous_sequence', 'previous_generation', 'previous_writer_id', 'prepared_at', 'transaction', 'recovery_digest'];
  if (!exactKeys(intent, keys) || keys.some(key => !Object.hasOwn(intent, key)) || intent.record_type !== 'handoff-authority-recovery-intent' || !HEX.test(intent.recovery_digest || '') || intent.recovery_digest !== authorityHash(intent)) return ['invalid immutable authority recovery intent'];
  const errors = [], tx = intent.transaction;
  if (!exactKeys(tx, ['observation', 'recipient', 'confirmation', 'plan', 'workspace_projection', 'prior_journal']) || !tx) return ['invalid authority transaction evidence'];
  const o = tx.observation;
  errors.push(...validateAuthorityObservation(o, tx.confirmation, intent.prepared_at));
  if (!iso(intent.prepared_at) || !/^[A-Za-z0-9._:-]+$/.test(intent.event_id || '') || !HEX.test(intent.previous_seal_digest || '') || !Number.isInteger(intent.previous_sequence) || intent.previous_sequence < 1 || !Number.isInteger(intent.previous_generation) || !/^[A-Za-z0-9._-]+$/.test(intent.previous_writer_id || '')) errors.push('invalid authority predecessor or event');
  errors.push(...validateAuthorityConfirmation(tx.confirmation, o, tx.recipient, { schema_version: 4, seal_digest: intent.previous_seal_digest, generation: intent.previous_generation, writer_id: intent.previous_writer_id }));
  if (!Array.isArray(tx.plan) || !tx.plan.length || tx.plan.length > 4 || tx.plan.flatMap(item => item.names ?? []).sort().join(',') !== [...controlNames].sort().join(',')) return [...errors, 'authority write scope must be exactly the four canonical targets'];
  for (const item of tx.plan) {
    if (!exactKeys(item, ['names', 'root_ref', 'path_ref', 'before', 'after', 'before_sha256', 'after_sha256']) || !relativeRef(item.path_ref) || !['source_root', 'external_control_plane'].includes(item.root_ref) || typeof item.before !== 'string' || typeof item.after !== 'string' || digest(Buffer.from(item.before, 'base64')) !== item.before_sha256 || digest(Buffer.from(item.after, 'base64')) !== item.after_sha256) { errors.push('invalid authority before/after evidence'); continue; }
    for (const name of item.names) {
      const source = o.sources?.[name];
      if (source?.path_ref !== item.path_ref || (source.root_ref || 'source_root') !== item.root_ref || source.digest !== item.before_sha256) errors.push('authority plan does not match observed sources');
    }
  }
  if (tx.workspace_projection?.version !== 2) errors.push('authority recovery requires an unamended frozen workspace projection');
  if (tx.prior_journal !== null) {
    try { const prior = JSON.parse(Buffer.from(tx.prior_journal, 'base64')); if (!((prior.protocol_version === 1 && ['COMPLETED', 'ROLLED_BACK_STOPPED'].includes(prior.status)) || (prior.protocol_version === 2 && prior.record_type === 'handoff-authority-recovery-transaction' && ['COMPLETED', 'ROLLED_BACK_STOPPED'].includes(prior.status)))) errors.push('only settled original journals may be archived'); }
    catch { errors.push('invalid prior completed journal backup'); }
  }
  return errors;
}
export function readAuthorityIntent(file) {
  const intent = JSON.parse(fs.readFileSync(file, 'utf8')), errors = validateAuthorityIntent(intent);
  if (path.basename(file) !== `handoff-authority-recovery.${intent.previous_sequence}.${intent.recovery_digest}.json`) errors.push('authority intent filename mismatch');
  if (errors.length) throw new Error(errors.join('; '));
  return intent;
}
function authorityLinkErrors(seal, previous, intent, historyOptions) {
  if (!previous || !intent) return ['authority recovery requires its immutable intent and strict predecessor'];
  const tx = intent.transaction, o = tx.observation, errors = [], controlOnly = isControlOnly(tx.confirmation);
  if (controlOnly) errors.push(...controlOnlyContinuityErrors(previous, o, tx.confirmation, historyOptions));
  if (intent.previous_seal_digest !== previous.seal_digest || intent.previous_sequence !== previous.seal_sequence || intent.previous_generation !== previous.generation || intent.previous_writer_id !== previous.writer_id || o.generation !== previous.generation + (controlOnly ? 0 : 1) || seal.generation !== o.generation + 1 || seal.writer_id !== tx.recipient.writerId || seal.event_id !== intent.event_id || seal.old_writer_status !== tx.confirmation.old_writer_status || seal.authority_recovery?.previous_seal_digest !== previous.seal_digest || seal.authority_recovery?.prepared_at !== intent.prepared_at || Date.parse(seal.sealed_at) < Date.parse(intent.prepared_at) || Date.parse(o.fact_cutoff) < Date.parse(previous.fact_cutoff)) errors.push('authority recovery three-anchor or time mismatch');
  if ((!isFaultTakeover(tx.confirmation) && Object.keys(previous.sources).sort().join(',') !== Object.keys(o.sources).sort().join(',')) || Object.keys(o.sources).sort().join(',') !== Object.keys(seal.sources).sort().join(',')) errors.push('authority recovery cannot change the source set');
  for (const [name, source] of Object.entries(o.sources)) {
    const historical = previous.sources[name], target = seal.sources[name], change = tx.plan.find(item => item.names.includes(name));
    const addition = isFaultTakeover(tx.confirmation) && !historical && FAULT_PROJECTION_SOURCES.includes(name);
    if ((!historical && !addition) || !target || (historical && (historical.path_ref !== source.path_ref || (historical.root_ref || 'source_root') !== (source.root_ref || 'source_root'))) || target.path_ref !== source.path_ref || target.root_ref !== source.root_ref || target.owner !== source.owner || target.digest !== (change ? change.after_sha256 : source.digest)) errors.push(`authority recovery source binding mismatch: ${name}`);
  }
  for (const key of ['objective', 'prohibitions', 'rule_baseline', 'invalidation_conditions', 'remote']) if (canonicalJson(seal[key]) !== canonicalJson(o[key])) errors.push(`authority recovery changed frozen ${key}`);
  if (canonicalJson(seal.restrictions) !== canonicalJson(authorityRestrictions(tx))) errors.push('authority recovery changed frozen restrictions');
  for (const key of ['root_ref', 'head', 'tree', 'branch', 'inflight_scope']) if (canonicalJson(seal.workspace?.[key]) !== canonicalJson(o.workspace?.[key])) errors.push(`authority recovery changed protected workspace ${key}`);
  if (canonicalJson(seal.workspace?.required_untracked) !== canonicalJson(authorityRequiredFiles(tx))) errors.push('authority recovery changed protected workspace required_untracked');
  if (seal.communications?.status !== 'NONE' || seal.runtime_acceptance_status !== 'NOT_RUN' || seal.professional_acceptance_status !== 'NOT_RUN') errors.push('authority recovery cannot inherit business acceptance or communication authority');
  return errors;
}
const transitionWithdrawalDigest = record => digest(canonicalJson(Object.fromEntries(
  Object.entries(record).filter(([key]) => key !== 'withdrawal_digest'))));
const restoredOrdinaryControl = previous => controlNames.map(name => ({
  name, path_ref: previous.sources[name].path_ref, root_ref: previous.sources[name].root_ref ?? 'source_root',
  sha256: previous.sources[name].digest
}));
function transitionWithdrawalErrors(value, intent, previous) {
  const fields = ['record_type', 'intent_digest', 'previous_seal_digest', 'previous_sequence',
    'event_id', 'withdrawn_at', 'confirmation', 'restored_control', 'journal', 'journal_sha256', 'withdrawal_digest'];
  if (!exactKeys(value, fields) || fields.some(field => !Object.hasOwn(value, field)) ||
      value.record_type !== 'handoff-transition-withdrawal' || !intent || !previous ||
      value.withdrawal_digest !== transitionWithdrawalDigest(value) ||
      !HEX.test(value.journal_sha256 ?? '') || typeof value.journal !== 'string' ||
      digest(Buffer.from(value.journal, 'base64')) !== value.journal_sha256 || !iso(value.withdrawn_at) ||
      value.intent_digest !== intent.transition_digest || value.event_id !== `${intent.event_id}:withdrawal` ||
      value.previous_seal_digest !== intent.previous_seal_digest || value.previous_sequence !== intent.previous_sequence ||
      previous.seal_digest !== intent.previous_seal_digest ||
      canonicalJson(value.restored_control) !== canonicalJson(restoredOrdinaryControl(previous)) ||
      Date.parse(value.withdrawn_at) < Date.parse(intent.prepared_at) ||
      Date.parse(value.withdrawn_at) < Date.parse(previous.sealed_at)) return ['invalid immutable ordinary withdrawal'];
  const errors = validateDirectConfirmation(value.confirmation, {
    writerId: intent.next_writer_id, platformTaskId: value.confirmation?.recipient_platform_id,
    projectKey: value.confirmation?.project_key
  }, previous);
  try {
    const journal = JSON.parse(Buffer.from(value.journal, 'base64'));
    if (journal.protocol_version !== 1 || journal.status !== 'ROLLED_BACK_STOPPED' ||
        journal.event_id !== intent.event_id || journal.intent_digest !== intent.transition_digest ||
        journal.previous_seal_digest !== previous.seal_digest || journal.rolled_back_at !== value.withdrawn_at ||
        canonicalJson(journal.confirmation) !== canonicalJson(value.confirmation)) errors.push('ordinary withdrawal frozen journal mismatch');
  } catch { errors.push('ordinary withdrawal frozen journal is unreadable'); }
  if (intent.authorization && canonicalJson(value.confirmation) !== canonicalJson(intent.authorization)) errors.push('ordinary withdrawal authorization differs from the immutable intent');
  return errors;
}
function ordinaryPriorJournalErrors(history, transaction, previousDigest) {
  const withdrawal = history.transition_withdrawals?.find(item => item.previous_seal_digest === previousDigest);
  if (!withdrawal) return [];
  return isStoppedMaterialTakeover(transaction.confirmation) && transaction.prior_journal === withdrawal.journal
    ? [] : ['ordinary withdrawal requires its archived stopped journal and the stopped-material protocol'];
}
export function readChain(dir, { ignoreOwnLock = false } = {}) {
  const errors = [];
  if (!fs.existsSync(dir)) return { records: [], errors: ['seal directory missing'] };
  const leftovers = fs.readdirSync(dir).filter(name => (name === '.handoff.lock' && !ignoreOwnLock) || name.includes('.tmp') || (!/^handoff-state\.\d+\.[0-9a-f]{64}\.json$/.test(name) && !/^handoff-transition\.\d+\.[0-9a-f]{64}\.json$/.test(name) && !/^handoff-transition-(?:recovery|withdrawal)\.\d+\.[0-9a-f]{64}\.json$/.test(name) && !/^handoff-authority-(?:recovery|withdrawal)\.\d+\.[0-9a-f]{64}\.json$/.test(name) && name !== '.handoff.lock'));
  leftovers.forEach(name => fail(errors, `recovery artifact present: ${name}`));
  const records = [];
  for (const file of sealFiles(dir)) {
    try {
      const seal = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      const match = /^handoff-state\.(\d+)\.([0-9a-f]{64})\.json$/.exec(file);
      if (match && (Number(match[1]) !== seal.seal_sequence || match[2] !== seal.seal_digest)) fail(errors, `${file}: filename does not match seal fields`);
      const itemErrors = validateSeal(seal); itemErrors.forEach(e => fail(errors, `${file}: ${e}`)); records.push(seal);
    }
    catch (error) { fail(errors, `${file}: ${error.message}`); }
  }
  const transitionPredecessors = new Set();
  const intents = new Map();
  for (const file of fs.readdirSync(dir).filter(name => /^handoff-transition\.\d+\.[0-9a-f]{64}\.json$/.test(name))) {
    try {
      const intent = readTransitionIntent(path.join(dir, file));
      if (transitionPredecessors.has(intent.previous_seal_digest)) fail(errors, `duplicate transition intent for ${intent.previous_seal_digest}`);
      transitionPredecessors.add(intent.previous_seal_digest);
      intents.set(intent.transition_digest, intent);
    } catch (error) { fail(errors, `${file}: ${error.message}`); }
  }
  const recoveries = new Map();
  for (const file of fs.readdirSync(dir).filter(name => /^handoff-transition-recovery\.\d+\.[0-9a-f]{64}\.json$/.test(name))) {
    try {
      const recovery = readTransitionRecovery(path.join(dir, file));
      const intent = intents.get(recovery.intent_digest);
      if (!intent) throw new Error('recovery references a missing transition intent');
      if (recoveries.has(recovery.intent_digest)) throw new Error('transition intent has more than one recovery');
      if (recovery.previous_seal_digest !== intent.previous_seal_digest || recovery.previous_sequence !== intent.previous_sequence || recovery.generation !== intent.previous_generation || recovery.writer_id !== intent.previous_writer_id || Date.parse(recovery.recovered_at) < Date.parse(intent.prepared_at)) throw new Error('recovery does not match transition predecessor or time');
      recoveries.set(recovery.intent_digest, recovery);
    } catch (error) { fail(errors, `${file}: ${error.message}`); }
  }
  const seen = new Set();
  const seenEventIds = new Set();
  const transitionWithdrawals = new Map();
  for (const file of fs.readdirSync(dir).filter(name => /^handoff-transition-withdrawal\./.test(name))) {
    try {
      const value = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      const intent = intents.get(value.intent_digest), previous = records.find(record => record.seal_digest === intent?.previous_seal_digest);
      const issues = transitionWithdrawalErrors(value, intent, previous);
      if (issues.length || transitionWithdrawals.has(value.intent_digest) ||
          file !== `handoff-transition-withdrawal.${value.previous_sequence}.${value.withdrawal_digest}.json`) throw new Error(issues.join('; ') || 'duplicate or misnamed ordinary withdrawal');
      transitionWithdrawals.set(value.intent_digest, value);
    } catch (error) { fail(errors, `${file}: ${error.message}`); }
  }
  const authorityIntents = new Map(), authorityWithdrawals = new Map();
  for (const file of fs.readdirSync(dir).filter(name => /^handoff-authority-recovery\./.test(name))) {
    try { const intent = readAuthorityIntent(path.join(dir, file)); authorityIntents.set(intent.recovery_digest, intent); }
    catch (error) { fail(errors, `${file}: ${error.message}`); }
  }
  for (const file of fs.readdirSync(dir).filter(name => /^handoff-authority-withdrawal\./.test(name))) {
    try {
      const value = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')), intent = authorityIntents.get(value.intent_digest);
      if (!exactKeys(value, ['record_type', 'intent_digest', 'event_id', 'withdrawn_at', 'restored_control', 'recovery_digest']) || value.record_type !== 'handoff-authority-withdrawal' || value.recovery_digest !== authorityHash(value) || !iso(value.withdrawn_at) || !intent || value.event_id !== `${intent.event_id}:withdrawal` || Date.parse(value.withdrawn_at) < Date.parse(intent.prepared_at) || canonicalJson(value.restored_control) !== canonicalJson(intent.transaction.plan.map(item => ({ path_ref: item.path_ref, root_ref: item.root_ref, sha256: item.before_sha256 }))) || file !== `handoff-authority-withdrawal.${intent.previous_sequence}.${value.recovery_digest}.json` || authorityWithdrawals.has(value.intent_digest)) throw new Error('invalid or duplicate authority withdrawal');
      authorityWithdrawals.set(value.intent_digest, value);
    } catch (error) { fail(errors, `${file}: ${error.message}`); }
  }
  let hasLegacyRecords = false;
  let seenStrictV3 = false;
  records.sort((a, b) => a.seal_sequence - b.seal_sequence);
  records.forEach((seal, index) => {
    if (seal.schema_version < 3) hasLegacyRecords = true;
    if (seal.schema_version < 3 && seenStrictV3) fail(errors, `legacy schema record appears after v3 at sequence ${seal.seal_sequence}`);
    if (seal.schema_version >= 3) seenStrictV3 = true;
    if (seen.has(seal.seal_sequence)) fail(errors, `duplicate seal_sequence: ${seal.seal_sequence}`); seen.add(seal.seal_sequence);
    const previous = records[index - 1];
    if (!previous && seal.seal_sequence !== 1) fail(errors, 'first seal must have sequence 1');
    if (!previous && seal.previous_seal_digest !== null) fail(errors, 'first seal must have null previous_seal_digest');
    if (previous && (seal.seal_sequence !== previous.seal_sequence + 1 || seal.previous_seal_digest !== previous.seal_digest)) fail(errors, `chain break at sequence ${seal.seal_sequence}`);
    if (previous && seal.generation < previous.generation) fail(errors, `generation rollback at sequence ${seal.seal_sequence}`);
    if (previous && seal.generation === previous.generation && seal.writer_id !== previous.writer_id) fail(errors, `writer change without generation transition at sequence ${seal.seal_sequence}`);
    if (seal.handoff_phase === AUTHORITY_PHASE && seal.schema_version === 5) authorityLinkErrors(seal, previous, authorityIntents.get(seal.authority_recovery?.intent_digest), { allowLegacyHistory: true }).forEach(error => fail(errors, error));
    else if (previous && seal.generation > previous.generation && (seal.generation !== previous.generation + 1 || seal.writer_id === previous.writer_id || !['STOPPED_DISPATCH', 'ARCHIVED'].includes(seal.old_writer_status))) fail(errors, `unsafe generation transition at sequence ${seal.seal_sequence}`);
    preservationRestrictionErrors(seal, previous).forEach(error => fail(errors, error));
    if (seal.schema_version >= 3 && seenEventIds.has(seal.event_id)) fail(errors, `duplicate event_id at sequence ${seal.seal_sequence}: ${seal.event_id}`);
    if (seal.schema_version >= 3 && previous && Date.parse(seal.fact_cutoff) < Date.parse(previous.fact_cutoff)) fail(errors, `fact_cutoff rollback at sequence ${seal.seal_sequence}`);
    if (seal.schema_version >= 3 && previous && Date.parse(seal.sealed_at) < Date.parse(previous.sealed_at)) fail(errors, `sealed_at rollback at sequence ${seal.seal_sequence}`);
    if (seal.handoff_phase === 'CURRENT_ATTESTATION' && (!previous || seal.generation !== previous.generation || seal.writer_id !== previous.writer_id || seal.transition !== null || seal.migration !== null)) fail(errors, `invalid current attestation at sequence ${seal.seal_sequence}`);
    if (seal.schema_version >= 3 && seal.handoff_phase === 'CURRENT_ATTESTATION' && previous) {
      const names = new Set([...Object.keys(previous.sources ?? {}), ...Object.keys(seal.sources ?? {})]);
      if (![...names].some(name => previous.sources?.[name]?.digest !== seal.sources?.[name]?.digest)) fail(errors, `current attestation has no source change at sequence ${seal.seal_sequence}`);
    }
    if (seal.transition !== null && seal.transition !== undefined) {
      const intent = intents.get(seal.transition.intent_digest);
      if (!intent) fail(errors, `missing transition intent at sequence ${seal.seal_sequence}`);
      else if (!previous || intent.previous_seal_digest !== previous.seal_digest || intent.previous_sequence !== previous.seal_sequence || intent.previous_generation !== previous.generation || intent.previous_writer_id !== previous.writer_id || intent.next_generation !== seal.generation || intent.next_writer_id !== seal.writer_id || intent.event_id !== seal.event_id || seal.transition.previous_seal_digest !== intent.previous_seal_digest || seal.transition.prepared_at !== intent.prepared_at) fail(errors, `transition intent mismatch at sequence ${seal.seal_sequence}`);
      if (intent?.record_type === 'handoff-direct-transition-intent' && seal.schema_version !== 4) fail(errors, 'direct recipient evidence cannot be consumed by a legacy seal');
      if (seal.schema_version >= 3 && previous && Date.parse(seal.transition.prepared_at) < Date.parse(previous.sealed_at)) fail(errors, `transition prepared_at precedes predecessor seal at sequence ${seal.seal_sequence}`);
      if (seal.schema_version >= 3 && Date.parse(seal.transition.prepared_at) > Date.parse(seal.sealed_at)) fail(errors, `transition prepared_at follows takeover seal at sequence ${seal.seal_sequence}`);
    }
    seenEventIds.add(seal.event_id);
  });
  const consumed = new Map();
  for (const seal of records) if (seal.transition?.intent_digest) consumed.set(seal.transition.intent_digest, (consumed.get(seal.transition.intent_digest) ?? 0) + 1);
  for (const [intentDigest, count] of consumed) if (count > 1) fail(errors, `transition intent consumed more than once: ${intentDigest}`);
  for (const [intentDigest, recovery] of recoveries) {
    if (transitionWithdrawals.has(intentDigest)) fail(errors, `withdrawn transition cannot be recovered: ${intentDigest}`);
    if (consumed.has(intentDigest)) fail(errors, `recovered transition intent was consumed: ${intentDigest}`);
    if (seenEventIds.has(recovery.event_id) || [...intents.values()].some(intent => intent.event_id === recovery.event_id) || [...recoveries.values()].filter(other => other.event_id === recovery.event_id).length !== 1) fail(errors, `recovery event_id already exists: ${recovery.event_id}`);
    const predecessor = records.find(record => record.seal_digest === recovery.previous_seal_digest);
    if (!predecessor || predecessor.seal_sequence !== recovery.previous_sequence || predecessor.generation !== recovery.generation || predecessor.writer_id !== recovery.writer_id || Date.parse(recovery.recovered_at) < Date.parse(predecessor.sealed_at)) fail(errors, `recovery predecessor mismatch: ${intentDigest}`);
    const successor = records.find(record => record.seal_sequence === recovery.previous_sequence + 1);
    if (successor && (successor.handoff_phase !== 'CURRENT_ATTESTATION' || successor.generation !== recovery.generation || successor.writer_id !== recovery.writer_id || Date.parse(successor.sealed_at) < Date.parse(recovery.recovered_at))) fail(errors, `recovered intent must be followed by same-writer current attestation: ${intentDigest}`);
  }
  for (const [intentDigest, withdrawal] of transitionWithdrawals) {
    if (consumed.has(intentDigest)) fail(errors, `withdrawn transition was consumed: ${intentDigest}`);
    if ([...records, ...intents.values(), ...recoveries.values(), ...authorityIntents.values(), ...authorityWithdrawals.values()]
      .some(item => item.event_id === withdrawal.event_id) ||
        [...transitionWithdrawals.values()].filter(item => item.event_id === withdrawal.event_id).length !== 1) fail(errors, 'ordinary withdrawal event reused');
  }
  const pendingIntents = [...intents.values()].filter(intent => !consumed.has(intent.transition_digest) && !recoveries.has(intent.transition_digest) && !transitionWithdrawals.has(intent.transition_digest));
  const latest = records.at(-1);
  for (const intent of pendingIntents) if (!latest || intent.previous_seal_digest !== latest.seal_digest || intent.previous_sequence !== latest.seal_sequence || intent.previous_generation !== latest.generation || intent.previous_writer_id !== latest.writer_id) fail(errors, `stale unconsumed transition intent: ${intent.transition_digest}`);
  const pendingAuthority = [];
  const authorityEvents = new Set();
  for (const intent of authorityIntents.values()) {
    ordinaryPriorJournalErrors({ transition_withdrawals: [...transitionWithdrawals.values()] },
      intent.transaction, intent.previous_seal_digest).forEach(error => fail(errors, error));
    validateFreshAuthorityAttempt({ intents: [...intents.values()], transition_withdrawals: [...transitionWithdrawals.values()],
      authority_intents: [...authorityIntents.values()], authority_withdrawals: [...authorityWithdrawals.values()] }, intent.transaction, intent.prepared_at).forEach(error => fail(errors, error));
    const predecessor = records.find(record => record.seal_digest === intent.previous_seal_digest);
    if (!predecessor || predecessor.schema_version < 3 || predecessor.seal_sequence !== intent.previous_sequence || predecessor.generation !== intent.previous_generation || predecessor.writer_id !== intent.previous_writer_id || Date.parse(intent.prepared_at) < Date.parse(predecessor.sealed_at)) fail(errors, 'authority recovery predecessor missing, mismatched or time rollback');
    if (authorityEvents.has(intent.event_id) || [...intents.values(), ...recoveries.values()].some(record => record.event_id === intent.event_id)) fail(errors, 'authority recovery event reused');
    if ([...records, ...intents.values(), ...recoveries.values(), ...authorityIntents.values()].some(record => record.event_id === `${intent.event_id}:withdrawal`)) fail(errors, 'authority reserved withdrawal event reused');
    authorityEvents.add(intent.event_id);
    const completed = records.filter(record => record.authority_recovery?.intent_digest === intent.recovery_digest);
    if (completed.length > 1 || (completed.length && authorityWithdrawals.has(intent.recovery_digest))) fail(errors, 'authority intent cannot be completed twice or both completed and withdrawn');
    if (records.some(record => record.event_id === intent.event_id && record.authority_recovery?.intent_digest !== intent.recovery_digest)) fail(errors, 'authority recovery event conflicts with ordinary seal');
    if (!completed.length && !authorityWithdrawals.has(intent.recovery_digest)) {
      pendingAuthority.push(intent);
      if (latest?.seal_digest !== intent.previous_seal_digest) fail(errors, 'stale pending authority recovery');
    }
  }
  if (pendingAuthority.length > 1 || (pendingAuthority.length && pendingIntents.length)) fail(errors, 'competing authority/normal recovery intents');
  const withdrawalEvents = new Set();
  for (const withdrawal of authorityWithdrawals.values()) {
    if (withdrawalEvents.has(withdrawal.event_id) || [...records, ...intents.values(), ...recoveries.values(), ...authorityIntents.values()].some(record => record.event_id === withdrawal.event_id)) fail(errors, 'authority withdrawal event reused');
    withdrawalEvents.add(withdrawal.event_id);
  }
  return { records, intents: [...intents.values()], recoveries: [...recoveries.values()], transition_withdrawals: [...transitionWithdrawals.values()], pending_intents: pendingIntents, authority_intents: [...authorityIntents.values()], authority_withdrawals: [...authorityWithdrawals.values()], pending_authority_recoveries: pendingAuthority, historical_assurance: hasLegacyRecords ? 'LEGACY_UNVERIFIED' : 'STRICT_V3', errors };
}

// Read-only inspection for the old control-only recovery layout.  This does
// not read live source files and deliberately cannot return READY.
export function inspectHistoricalRestrictedRecovery(dir, { ignoreOwnLock = false } = {}) {
  const history = readChain(dir, { ignoreOwnLock });
  const latest = history.records.at(-1) ?? null;
  const recognized = latest?.schema_version === 5
    && latest.handoff_phase === AUTHORITY_PHASE
    && latest.restrictions?.includes(HISTORICAL_WORKSPACE_RESTRICTION);
  if (!recognized) return {
    status: 'BLOCKED', current_ready: false, historical_assurance: 'NONE',
    historical_chain_status: 'BLOCKED', source_status: 'NOT_CHECKED', records: history.records.length,
    errors: [...history.errors, 'no recognized restricted schema-5 authority recovery']
  };
  return {
    status: HISTORICAL_UNVERIFIED, current_ready: false, historical_assurance: HISTORICAL_UNVERIFIED,
    historical_chain_status: history.errors.some(error => !EXPECTED_HISTORICAL_RESTRICTION_ERRORS.has(error)) ? 'BLOCKED' : 'PASS', source_status: 'NOT_CHECKED',
    records: history.records.length, errors: [...history.errors],
    expected_historical_restrictions: history.errors.filter(error => EXPECTED_HISTORICAL_RESTRICTION_ERRORS.has(error)),
    latest: Object.fromEntries(['seal_digest', 'seal_sequence', 'generation', 'writer_id', 'sealed_at', 'handoff_phase', 'restrictions'].map(key => [key, latest[key]])),
    workspace_algorithm: latest.workspace?.worktree_fingerprint?.algorithm ?? null
  };
}

function emptySealDirectory(dir) {
  if (!fs.existsSync(dir)) return true;
  if (!fs.statSync(dir).isDirectory()) return false;
  return fs.readdirSync(dir).length === 0;
}

// Resolve the nearest existing ancestor before checking a target that may not
// exist yet. This prevents a symlink/junction parent from escaping sourceRoot.
function physicalTarget(target) {
  const suffix = [];
  let cursor = path.resolve(target);
  while (!fs.existsSync(cursor)) {
    const parent = path.dirname(cursor);
    if (parent === cursor) throw new Error(`cannot resolve an existing ancestor for: ${target}`);
    suffix.unshift(path.basename(cursor));
    cursor = parent;
  }
  return path.join(fs.realpathSync(cursor), ...suffix);
}

function assertIgnoredSealDirectory(dir, sourceRoot) {
  const relative = path.relative(path.resolve(sourceRoot), path.resolve(dir));
  if (!relative || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error('current migration target seal directory must stay inside sourceRoot');
  }
  const result = spawnSync('git', ['-C', path.resolve(sourceRoot), 'check-ignore', '-q', '--', relative.replaceAll(path.sep, '/')], { stdio: 'ignore' });
  if (result.status !== 0) throw new Error('current migration target seal directory must be excluded by the source repository .gitignore');
}

export function normalizeCurrentMigrationDraft(draft) {
  const current = structuredClone(draft);
  current.schema_version = 4;
  current.candidate_verification_status = 'PASS_WITH_RESTRICTIONS';
  current.restrictions = [...new Set([...(current.restrictions ?? []), HISTORICAL_WORKSPACE_RESTRICTION])];
  current.restrictions = current.restrictions.filter(value => value !== 'REMOTE_UNOBSERVED');
  if (current.remote?.status === 'UNKNOWN') current.restrictions.push('REMOTE_UNOBSERVED');
  current.runtime_acceptance_status = 'NOT_RUN';
  current.professional_acceptance_status = 'NOT_RUN';
  return current;
}

// Create the first strict current-only migration seal in a separate empty
// directory.  The old restricted chain is read-only evidence and is never
// appended to, amended, or treated as a current chain predecessor.
export function appendCurrentMigrationSeal(dir, draft, { legacySealDirectory, sourceRoot, externalControlPlaneRoot } = {}) {
  if (!legacySealDirectory) throw new Error('legacy seal directory is required for current migration');
  if (!sourceRoot) throw new Error('sourceRoot is required for current migration');
  const legacyPath = path.resolve(legacySealDirectory), targetPath = path.resolve(dir);
  const legacyReal = fs.realpathSync(legacyPath);
  const targetComparable = fs.existsSync(targetPath) ? fs.realpathSync(targetPath) : physicalTarget(targetPath);
  const sourceReal = fs.realpathSync(path.resolve(sourceRoot || ''));
  if (!insideRoot(sourceReal, legacyReal) || !insideRoot(sourceReal, targetComparable)) throw new Error('current migration seal directories must stay inside sourceRoot');
  if (insideRoot(legacyReal, targetComparable) || insideRoot(targetComparable, legacyReal)) throw new Error('current migration requires separate, non-nested seal directories');
  assertIgnoredSealDirectory(targetComparable, sourceReal);
  if (!emptySealDirectory(targetPath)) throw new Error('current migration target seal directory must be empty');
  const historical = inspectHistoricalRestrictedRecovery(legacyReal);
  if (historical.status !== HISTORICAL_UNVERIFIED || historical.historical_chain_status !== 'PASS') throw new Error(`historical restricted chain is not migratable: ${historical.errors.join('; ') || historical.historical_chain_status}`);
  if (!draft || ![3, 4].includes(draft.schema_version) || draft.handoff_phase !== 'CURRENT_MIGRATION') throw new Error('current migration requires a schema v3/v4 CURRENT_MIGRATION draft');
  if (draft.workspace?.inflight_scope || draft.workspace?.worktree_fingerprint?.algorithm !== STRICT_WORKSPACE_ALGORITHM) throw new Error('current migration requires a full strict V2 workspace without an in-flight scope');
  if (draft.seal_sequence !== undefined && draft.seal_sequence !== 1) throw new Error('current migration must be the first seal in the new directory');
  if (draft.previous_seal_digest !== undefined && draft.previous_seal_digest !== null) throw new Error('current migration must have no predecessor in the new directory');
  const migration = draft.migration;
  if (!migration || migration.legacy_latest_seal_digest !== historical.latest.seal_digest || migration.legacy_generation !== historical.latest.generation || migration.legacy_writer_id !== historical.latest.writer_id || migration.basis !== 'CURRENT_ONLY_NO_RETROACTIVE_TRANSITION' || !iso(migration.migrated_at) || Date.parse(migration.migrated_at) < Date.parse(historical.latest.sealed_at)) throw new Error('current migration does not bind the inspected historical seal');
  const rechecked = inspectHistoricalRestrictedRecovery(legacyReal);
  if (rechecked.status !== HISTORICAL_UNVERIFIED || rechecked.historical_chain_status !== 'PASS' || rechecked.latest?.seal_digest !== historical.latest.seal_digest) throw new Error('historical restricted chain changed during migration preparation; retry from the new current record');
  const current = normalizeCurrentMigrationDraft(draft);
  const seal = appendSeal(targetPath, current, { sourceRoot, externalControlPlaneRoot, expectedPreviousDigest: null });
  const verified = verifyChain(targetPath, { sourceRoot, externalControlPlaneRoot });
  if (verified.status !== 'PASS' || !verified.handoff_ready || verified.latest?.seal_digest !== seal.seal_digest) throw new Error(`current migration readback failed: ${verified.errors.join('; ')}`);
  return { seal, historical, verified };
}

export function verifyChain(dir, options = {}) {
  const result = readChain(dir, options);
  const latest = result.records.at(-1) ?? null;
  if (!latest) result.errors.push('no immutable seal record');
  if (latest?.sources?.status_index && options.verifyLatestSources !== false) { try { assertControlReady(latest, options, result.records.find(record => record.schema_version === 5 && record.generation === latest.generation)); } catch (error) { result.errors.push(error.message); } }
  const requiresLiveSources = options.verifyLatestSources !== false && latest && latest.source_digest_status === 'PASS' && latest.sources;
  const sourceVerificationErrors = requiresLiveSources
    ? verifySourceFiles(latest, options.sourceRoot, options.externalControlPlaneRoot)
    : [];
  sourceVerificationErrors.forEach(error => result.errors.push(error));
  if (latest && latest.switch_status === 'COMPLETED' && latest.control_handoff_confidence !== 'HIGH') result.errors.push('COMPLETED requires control_handoff_confidence HIGH');
  if (latest && latest.schema_version < 4 && latest.control_handoff_confidence === 'HIGH' && latest.remote.status === 'UNKNOWN') result.errors.push('HIGH control handoff cannot hide unknown remote baseline');
  const latestSourceStatus = requiresLiveSources
    ? sourceVerificationErrors.length === 0
      ? 'PASS'
      : sourceVerificationErrors.some(error => error.includes('INPUT_REQUIRED:')) ? 'NOT_CHECKED' : 'FAIL'
    : 'NOT_CHECKED';
  const identity = requiresLiveSources && sourceVerificationErrors.length === 0
    ? verifyControlIdentity(latest, options) : { status: 'NOT_CHECKED', errors: [] };
  if (identity.status === 'FAIL') result.errors.push(...identity.errors);
  const awaitingRecoveryAttestation = result.recoveries?.some(recovery => recovery.previous_seal_digest === latest?.seal_digest);
  const awaitingWithdrawalRestart = result.transition_withdrawals?.some(item => item.previous_seal_digest === latest?.seal_digest);
  const controlStatus = result.errors.length || result.pending_authority_recoveries?.length || awaitingRecoveryAttestation || awaitingWithdrawalRestart || latest?.switch_status === 'BLOCKED' || latestSourceStatus !== 'PASS' || identity.status !== 'PASS' ? 'BLOCKED' : 'READY';
  const handoffReady = controlStatus === 'READY' && latest && ['READY', 'READY_WITH_RESTRICTIONS', 'COMPLETED'].includes(latest.switch_status);
  return { ...result, latest, latest_source_status: latestSourceStatus, control_identity_status: identity.status, control_identity_errors: identity.errors, control_status: controlStatus, handoff_ready: Boolean(handoffReady), transition_status: result.pending_intents?.length ? 'PENDING' : 'SETTLED', recovery_status: awaitingRecoveryAttestation ? 'AWAITING_ATTESTATION' : 'SETTLED', status: result.errors.length ? 'BLOCKED' : 'PASS' };
}

function validateTransitionIntent(intent) {
  const errors = [];
  if (!exactKeys(intent, ['record_type', 'previous_seal_digest', 'previous_sequence', 'previous_generation', 'previous_writer_id', 'next_generation', 'next_writer_id', 'event_id', 'prepared_at', 'previous_source_status', 'transition_digest', ...(intent.record_type === 'handoff-direct-transition-intent' ? ['authorization', 'workspace_projection_sha256'] : [])])) return ['invalid transition intent fields'];
  if (Object.hasOwn(intent, 'workspace_projection_sha256') && !HEX.test(intent.workspace_projection_sha256 || '')) fail(errors, 'invalid transaction workspace anchor');
  if (intent.record_type === 'handoff-direct-transition-intent') {
    errors.push(...validateDirectConfirmation(intent.authorization, { writerId: intent.next_writer_id, platformTaskId: intent.authorization?.recipient_platform_id, projectKey: intent.authorization?.project_key }, { seal_digest: intent.previous_seal_digest, generation: intent.previous_generation, writer_id: intent.previous_writer_id }));
    if (Date.parse(intent.authorization?.confirmed_at) > Date.parse(intent.prepared_at)) fail(errors, 'direct preparation precedes operator confirmation');
  }
  if (!['handoff-transition-intent', 'handoff-direct-transition-intent'].includes(intent.record_type)) fail(errors, 'invalid transition record_type');
  if (!HEX.test(intent.previous_seal_digest || '') || !Number.isInteger(intent.previous_sequence) || intent.previous_sequence < 1) fail(errors, 'invalid transition predecessor');
  if (!Number.isInteger(intent.previous_generation) || !Number.isInteger(intent.next_generation) || intent.previous_generation < 1 || intent.next_generation < 1) fail(errors, 'invalid transition generation');
  if (!/^[A-Za-z0-9._-]+$/.test(intent.previous_writer_id || '') || !/^[A-Za-z0-9._-]+$/.test(intent.next_writer_id || '')) fail(errors, 'invalid transition writer');
  if (!/^[A-Za-z0-9._:-]+$/.test(intent.event_id || '') || !iso(intent.prepared_at) || intent.previous_source_status !== 'PASS') fail(errors, 'invalid transition evidence');
  if (!HEX.test(intent.transition_digest || '') || intent.transition_digest !== transitionDigest(intent)) fail(errors, 'transition digest mismatch');
  return errors;
}

function readTransitionIntent(ticketPath) {
  const intent = JSON.parse(fs.readFileSync(ticketPath, 'utf8'));
  const errors = validateTransitionIntent(intent);
  if (errors.length) throw new Error(errors.join('; '));
  const filename = path.basename(ticketPath);
  const match = /^handoff-transition\.(\d+)\.([0-9a-f]{64})\.json$/.exec(filename);
  if (!match || Number(match[1]) !== intent.previous_sequence || match[2] !== intent.transition_digest) throw new Error('transition filename does not match intent');
  return intent;
}

function validateTransitionRecovery(recovery) {
  const errors = [];
  if (!exactKeys(recovery, ['record_type', 'intent_digest', 'previous_seal_digest', 'previous_sequence', 'generation', 'writer_id', 'reason', 'event_id', 'recovered_at', 'previous_source_status', 'drifted_sources', 'recovery_digest'])) return ['invalid transition recovery fields'];
  if (recovery.record_type !== 'handoff-transition-recovery' || recovery.reason !== 'RULE_REBASE' || !['PASS', 'DRIFTED_NONCONTROL'].includes(recovery.previous_source_status)) fail(errors, 'invalid transition recovery evidence');
  if (!Array.isArray(recovery.drifted_sources) || recovery.drifted_sources.some(item => !exactKeys(item, ['name', 'actual_digest']) || !/^[a-z][a-z0-9_]*$/.test(item.name || '') || !HEX.test(item.actual_digest || '')) || new Set(recovery.drifted_sources.map(item => item.name)).size !== recovery.drifted_sources.length || recovery.drifted_sources.some((item, index) => index > 0 && item.name <= recovery.drifted_sources[index - 1].name) || (recovery.previous_source_status === 'PASS') !== (recovery.drifted_sources.length === 0)) fail(errors, 'invalid transition recovery drift inventory');
  if (!HEX.test(recovery.intent_digest || '') || !HEX.test(recovery.previous_seal_digest || '') || !Number.isInteger(recovery.previous_sequence) || recovery.previous_sequence < 1 || !Number.isInteger(recovery.generation) || recovery.generation < 1 || !/^[A-Za-z0-9._-]+$/.test(recovery.writer_id || '')) fail(errors, 'invalid transition recovery predecessor');
  if (!/^[A-Za-z0-9._:-]+$/.test(recovery.event_id || '') || !iso(recovery.recovered_at)) fail(errors, 'invalid transition recovery event or time');
  if (!HEX.test(recovery.recovery_digest || '') || recovery.recovery_digest !== recoveryDigest(recovery)) fail(errors, 'transition recovery digest mismatch');
  return errors;
}
function readTransitionRecovery(recoveryPath) {
  const recovery = JSON.parse(fs.readFileSync(recoveryPath, 'utf8'));
  const errors = validateTransitionRecovery(recovery);
  if (errors.length) throw new Error(errors.join('; '));
  const match = /^handoff-transition-recovery\.(\d+)\.([0-9a-f]{64})\.json$/.exec(path.basename(recoveryPath));
  if (!match || Number(match[1]) !== recovery.previous_sequence || match[2] !== recovery.recovery_digest) throw new Error('transition recovery filename does not match record');
  return recovery;
}
function recoverTransitionLocked(dir, { sourceRoot, externalControlPlaneRoot, expectedPreviousDigest, expectedIntentDigest, eventId, recoveredAt = new Date().toISOString() } = {}) {
  const lock = path.join(dir, '.handoff.lock');
  const fd = fs.openSync(lock, 'wx');
  try {
    const current = verifyChain(dir, { ignoreOwnLock: true, sourceRoot, externalControlPlaneRoot, verifyLatestSources: false });
    if (current.status !== 'PASS') throw new Error(`current seal history is invalid: ${current.errors.join('; ')}`);
    const predecessor = current.latest;
    if (predecessor.seal_digest !== expectedPreviousDigest) throw new Error('expected previous digest mismatch');
    if (current.pending_intents.length !== 1 || current.pending_intents[0].transition_digest !== expectedIntentDigest) throw new Error('expected unique pending transition intent mismatch');
    if (validateAuthorityEventAvailability(current, eventId).length) throw new Error('event_id already exists in the handoff chain');
    const intent = current.pending_intents[0];
    if (Date.parse(recoveredAt) < Date.parse(intent.prepared_at) || Date.parse(recoveredAt) < Date.parse(predecessor.sealed_at)) throw new Error('recovery time precedes the intent or predecessor');
    const protectedSources = new Set([...CONTROL_IDENTITY_SOURCES, 'control_plane_registry']);
    const audit = () => {
      const errors = verifySourceFiles(predecessor, sourceRoot, externalControlPlaneRoot);
      const drifted = [];
      for (const error of errors) {
        const match = /^source verification failed: ([a-z][a-z0-9_]*): source digest mismatch$/.exec(error);
        if (!match || protectedSources.has(match[1])) throw new Error(`recovery cannot bypass control or unreadable source: ${error}`);
        const name = match[1];
        const source = predecessor.sources[name];
        const root = source.root_ref === 'external_control_plane' ? externalControlPlaneRoot : sourceRoot;
        const resolved = fs.realpathSync(path.resolve(root, source.path_ref));
        if (!insideRoot(root, resolved)) throw new Error(`recovery source escapes root: ${name}`);
        drifted.push({ name, actual_digest: digest(fs.readFileSync(resolved)) });
      }
      const identity = verifyControlIdentity(predecessor, { sourceRoot, externalControlPlaneRoot });
      if (identity.status !== 'PASS') throw new Error(`recovery control identity is not verified: ${identity.errors.join('; ')}`);
      return drifted.sort((a, b) => a.name.localeCompare(b.name));
    };
    const driftedSources = audit();
    if (canonicalJson(driftedSources) !== canonicalJson(audit())) throw new Error('recovery source changed during observation');
    const recovery = { record_type: 'handoff-transition-recovery', intent_digest: intent.transition_digest, previous_seal_digest: predecessor.seal_digest, previous_sequence: predecessor.seal_sequence, generation: predecessor.generation, writer_id: predecessor.writer_id, reason: 'RULE_REBASE', event_id: eventId, recovered_at: recoveredAt, previous_source_status: driftedSources.length ? 'DRIFTED_NONCONTROL' : 'PASS', drifted_sources: driftedSources, recovery_digest: '' };
    recovery.recovery_digest = recoveryDigest(recovery);
    const errors = validateTransitionRecovery(recovery);
    if (errors.length) throw new Error(errors.join('; '));
    const finalPath = path.join(dir, `handoff-transition-recovery.${recovery.previous_sequence}.${recovery.recovery_digest}.json`);
    const tempPath = `${finalPath}.${process.pid}.tmp`;
    const out = fs.openSync(tempPath, 'wx');
    try { fs.writeFileSync(out, `${JSON.stringify(recovery, null, 2)}\n`, 'utf8'); fs.fsyncSync(out); } finally { fs.closeSync(out); }
    fs.renameSync(tempPath, finalPath);
    return { recovery, path: finalPath };
  } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}
function prepareTransitionLocked(dir, { sourceRoot, externalControlPlaneRoot, expectedPreviousDigest, nextGeneration, nextWriterId, eventId, preparedAt = new Date().toISOString(), authorization, workspace_projection_sha256 } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, '.handoff.lock');
  const fd = fs.openSync(lock, 'wx');
  try {
    const current = verifyChain(dir, { ignoreOwnLock: true, sourceRoot, externalControlPlaneRoot });
    if (current.status !== 'PASS') throw new Error(`current seal is not live-valid: ${current.errors.join('; ')}`);
    const previous = current.latest;
    if (expectedPreviousDigest !== undefined && expectedPreviousDigest !== previous.seal_digest) throw new Error('expected previous digest mismatch');
    const generationTransition = nextGeneration === previous.generation + 1 && nextWriterId !== previous.writer_id;
    if (!generationTransition) throw new Error('transition intent requires the next generation and a different writer');
    if (current.pending_intents.length || current.pending_authority_recoveries?.length) throw new Error('an unconsumed transition intent or authority recovery intent already exists');
    if (current.recoveries.some(recovery => recovery.previous_seal_digest === previous.seal_digest)) throw new Error('recovered intent requires a new current attestation before preparing another transition');
    if (current.transition_withdrawals.some(item => item.previous_seal_digest === previous.seal_digest)) throw new Error('STOPPED_MATERIAL_RECOVERY_REQUIRED: ordinary withdrawal requires a fresh restricted receiver event');
    if (validateAuthorityEventAvailability(current, eventId).length) throw new Error('event_id already exists or is reserved by a withdrawal in the handoff chain');
    if (Date.parse(preparedAt) < Date.parse(previous.sealed_at)) throw new Error('transition prepared_at precedes predecessor seal');
    const intent = {
      record_type: authorization ? 'handoff-direct-transition-intent' : 'handoff-transition-intent', previous_seal_digest: previous.seal_digest, previous_sequence: previous.seal_sequence,
      previous_generation: previous.generation, previous_writer_id: previous.writer_id, next_generation: nextGeneration,
      next_writer_id: nextWriterId, event_id: eventId, prepared_at: preparedAt, previous_source_status: 'PASS', transition_digest: '',
      ...(authorization ? { authorization: structuredClone(authorization) } : {}),
      ...(workspace_projection_sha256 !== undefined ? { workspace_projection_sha256 } : {})
    };
    intent.transition_digest = transitionDigest(intent);
    const intentErrors = validateTransitionIntent(intent);
    if (intentErrors.length) throw new Error(`transition intent invalid: ${intentErrors.join('; ')}`);
    const finalObservation = verifyChain(dir, { ignoreOwnLock: true, sourceRoot, externalControlPlaneRoot });
    if (finalObservation.status !== 'PASS' || finalObservation.latest?.seal_digest !== previous.seal_digest || finalObservation.pending_intents.length) throw new Error('transition source changed before preparation');
    const finalPath = path.join(dir, `handoff-transition.${intent.previous_sequence}.${intent.transition_digest}.json`);
    const tempPath = `${finalPath}.${process.pid}.tmp`;
    const out = fs.openSync(tempPath, 'wx');
    try { fs.writeFileSync(out, `${JSON.stringify(intent, null, 2)}\n`, 'utf8'); fs.fsyncSync(out); } finally { fs.closeSync(out); }
    fs.renameSync(tempPath, finalPath);
    return { intent, path: finalPath };
  } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}

// The public plan is read-only. Only the private locked writer may ignore its own chain lock.
function writeAuthorityRecord(dir, create) {
  const lock = path.join(dir, '.handoff.lock'), fd = fs.openSync(lock, 'wx');
  try {
    const { record, filename } = create(readChain(dir, { ignoreOwnLock: true }));
    const file = path.join(dir, filename), bytes = `${JSON.stringify(record, null, 2)}\n`;
    if (fs.existsSync(file)) { if (fs.readFileSync(file, 'utf8') !== bytes) throw new Error('immutable authority record conflict'); return { record, file }; }
    const temp = `${file}.${process.pid}.tmp`, out = fs.openSync(temp, 'wx');
    try { fs.writeFileSync(out, bytes); fs.fsyncSync(out); } finally { fs.closeSync(out); }
    fs.renameSync(temp, file);
    return { record, file };
  } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}
export function withdrawTransition(dir, journal, options) {
  const initial = readChain(dir), anchor = initial.records.find(record => record.seal_digest === journal.previous_seal_digest);
  if (!anchor) throw new Error('ordinary withdrawal predecessor is missing');
  return withControlLock(anchor, options, () => writeAuthorityRecord(dir, history => {
    const previous = history.records.at(-1);
    const intent = history.intents.find(item => item.transition_digest === journal.intent_digest);
    if (history.errors.length || !intent || previous?.seal_digest !== journal.previous_seal_digest ||
        intent.event_id !== journal.event_id || history.records.some(record => record.transition?.intent_digest === intent.transition_digest) ||
        history.recoveries.some(record => record.intent_digest === intent.transition_digest)) throw new Error('ordinary withdrawal forbidden after completion or history change');
    const paths = controlPaths(previous, options), bytes = fs.readFileSync(paths.journal);
    if (journal.status !== 'ROLLED_BACK_STOPPED' || canonicalJson(JSON.parse(bytes)) !== canonicalJson(journal)) throw new Error('ordinary withdrawal requires its exact stopped canonical journal');
    for (const source of restoredOrdinaryControl(previous)) {
      if (digest(fs.readFileSync(resolveSource(source, options))) !== source.sha256) throw new Error('ordinary withdrawal requires every control target restored to before bytes');
    }
    const identity = observeControlIdentity(previous, options);
    if (identity.status !== 'PASS') throw new Error('ordinary withdrawal stopped identity is not verified');
    let record = history.transition_withdrawals.find(item => item.intent_digest === intent.transition_digest);
    if (record && record.journal_sha256 !== digest(bytes)) throw new Error('ordinary withdrawal journal changed after settlement');
    if (!record) {
      if (validateAuthorityEventAvailability({ ...history, intents: history.intents.filter(item => item !== intent) }, `${intent.event_id}:withdrawal`).length) throw new Error('ordinary withdrawal event already exists');
      record = { record_type: 'handoff-transition-withdrawal', intent_digest: intent.transition_digest,
        previous_seal_digest: previous.seal_digest, previous_sequence: previous.seal_sequence,
        event_id: `${intent.event_id}:withdrawal`, withdrawn_at: journal.rolled_back_at,
        confirmation: structuredClone(journal.confirmation), restored_control: restoredOrdinaryControl(previous),
        journal: bytes.toString('base64'), journal_sha256: digest(bytes), withdrawal_digest: '' };
      record.withdrawal_digest = transitionWithdrawalDigest(record);
    }
    const issues = transitionWithdrawalErrors(record, intent, previous);
    if (issues.length) throw new Error(issues.join('; '));
    return { record, filename: `handoff-transition-withdrawal.${previous.seal_sequence}.${record.withdrawal_digest}.json` };
  }));
}
export function prepareAuthorityRecovery(dir, transaction, options) {
  return withControlLock(transaction.observation, options, () => writeAuthorityRecord(dir, history => {
    if (history.errors.length || history.pending_intents.length || history.pending_authority_recoveries.length) throw new Error('authority recovery requires intact, settled original history');
    const previous = history.records.at(-1);
    if (!previous || previous.seal_digest !== options.expectedPreviousDigest) throw new Error('authority recovery predecessor changed');
    if (history.recoveries.some(item => item.previous_seal_digest === previous.seal_digest)) throw new Error('original recovery still awaits attestation');
    const eventErrors = validateAuthorityEventAvailability(history, options.eventId);
    if (eventErrors.length) throw new Error(eventErrors.join('; '));
    const record = { record_type: 'handoff-authority-recovery-intent', event_id: options.eventId, previous_seal_digest: previous.seal_digest, previous_sequence: previous.seal_sequence, previous_generation: previous.generation, previous_writer_id: previous.writer_id, prepared_at: options.preparedAt || new Date().toISOString(), transaction: structuredClone(transaction), recovery_digest: '' };
    if (Date.parse(record.prepared_at) < Date.parse(previous.sealed_at)) throw new Error('authority prepared_at precedes predecessor seal');
    record.recovery_digest = authorityHash(record);
    const errors = validateAuthorityIntent(record);
    errors.push(...ordinaryPriorJournalErrors(history, transaction, previous.seal_digest));
    errors.push(...validateFreshAuthorityAttempt(history, transaction));
    const observation = transaction.observation;
    errors.push(...validateAuthorityConfirmation(transaction.confirmation, observation, transaction.recipient, previous));
    if (isControlOnly(transaction.confirmation)) errors.push(...controlOnlyContinuityErrors(previous, observation, transaction.confirmation));
    errors.push(...verifySourceFiles(observation, options.sourceRoot, options.externalControlPlaneRoot));
    const identity = observeControlIdentity(observation, options);
    if (identity.status !== 'PASS' || identity.identity?.platform_task_id !== transaction.confirmation.observed_platform_id) errors.push('observed authority identity is not live-valid');
    if (errors.length) throw new Error(errors.join('; '));
    return { record, filename: `handoff-authority-recovery.${previous.seal_sequence}.${record.recovery_digest}.json` };
  }));
}
export function authorityWithdrawalTime(history, intent) {
  const existing = history.authority_withdrawals.find(item => item.intent_digest === intent.recovery_digest);
  if (existing) return existing.withdrawn_at;
  const now = new Date().toISOString(), previous = history.records.find(item => item.seal_digest === intent.previous_seal_digest);
  if (!previous || Date.parse(now) < Date.parse(intent.prepared_at) || Date.parse(now) < Date.parse(previous.sealed_at)) throw new Error('authority withdrawal clock precedes immutable intent or predecessor; preserve transaction');
  return now;
}
export function withdrawAuthorityRecovery(dir, intent, options) {
  return withControlLock(intent.transaction.observation, options, () => writeAuthorityRecord(dir, history => {
    if (history.errors.length || history.records.at(-1)?.seal_digest !== intent.previous_seal_digest || history.records.some(item => item.authority_recovery?.intent_digest === intent.recovery_digest)) throw new Error('authority withdrawal forbidden after completion or history change');
    const stored = history.authority_intents.find(item => item.recovery_digest === intent.recovery_digest);
    if (!stored || canonicalJson(stored) !== canonicalJson(intent)) throw new Error('authority withdrawal intent missing');
    for (const item of intent.transaction.plan) if (digest(fs.readFileSync(resolveSource(item, options))) !== item.before_sha256) throw new Error('authority withdrawal requires all observed control bytes restored');
    let record = history.authority_withdrawals.find(item => item.intent_digest === intent.recovery_digest);
    if (!record) {
      if ([...history.records, ...history.intents, ...history.recoveries, ...history.authority_intents, ...history.authority_withdrawals].some(item => item.event_id === `${intent.event_id}:withdrawal`)) throw new Error('authority withdrawal event already exists');
      record = { record_type: 'handoff-authority-withdrawal', intent_digest: intent.recovery_digest, event_id: `${intent.event_id}:withdrawal`, withdrawn_at: authorityWithdrawalTime(history, intent), restored_control: intent.transaction.plan.map(item => ({ path_ref: item.path_ref, root_ref: item.root_ref, sha256: item.before_sha256 })), recovery_digest: '' };
      record.recovery_digest = authorityHash(record);
    }
    return { record, filename: `handoff-authority-withdrawal.${intent.previous_sequence}.${record.recovery_digest}.json` };
  }));
}

export function planSealAppend(dir, draft, { expectedPreviousDigest, sourceRoot, externalControlPlaneRoot, transitionTicket, authorityTicket, allowReuse = false } = {}) {
  const current = verifyChain(dir, { sourceRoot, externalControlPlaneRoot, verifyLatestSources: false });
  return planSealAppendFromState(dir, draft, { expectedPreviousDigest, sourceRoot, externalControlPlaneRoot, transitionTicket, authorityTicket, allowReuse }, current);
}

function planSealAppendFromState(dir, draft, { expectedPreviousDigest, sourceRoot, externalControlPlaneRoot, transitionTicket, authorityTicket, allowReuse = false }, state) {
  const current = { ...state, pending_intents: state.pending_intents ?? [], intents: state.intents ?? [], recoveries: state.recoveries ?? [] };
  const emptyChainErrors = current.records.length === 0 && current.errors.every(error => error === 'no immutable seal record' || (error === 'seal directory missing' && !fs.existsSync(dir)));
  if (current.errors.length && !emptyChainErrors) throw new Error(`existing chain invalid: ${current.errors.join('; ')}`);
  const previous = current.latest;
  const actualPreviousDigest = previous?.seal_digest ?? null;
  const anchor = previous || draft;
  assertControlReady(anchor, { sourceRoot, externalControlPlaneRoot }, current.records.find(record => record.schema_version === 5 && record.generation === anchor.generation));
  if (previous && resolveSource(previous.sources.status_index, { sourceRoot, externalControlPlaneRoot }) !== resolveSource(draft.sources.status_index, { sourceRoot, externalControlPlaneRoot })) throw new Error('canonical index change requires explicit migration');
  const reusable = allowReuse && previous && previous.event_id === draft.event_id
    && previous.generation === draft.generation && previous.writer_id === draft.writer_id
    && previous.handoff_phase === draft.handoff_phase
    && previous.seal_digest === sealDigest({ ...draft, seal_sequence: previous.seal_sequence, previous_seal_digest: previous.previous_seal_digest });
  if (reusable) {
    if (expectedPreviousDigest !== undefined && expectedPreviousDigest !== previous.previous_seal_digest && expectedPreviousDigest !== previous.seal_digest) throw new Error('expected previous digest mismatch');
    if (current.pending_intents.length || transitionTicket || current.pending_authority_recoveries?.length) throw new Error('an unconsumed transition intent must be consumed or explicitly recovered before appending');
    if (current.recoveries.some(item => item.previous_seal_digest === previous.seal_digest)) throw new Error('recovered intent requires a later same-writer current attestation');
    const errors = validateSeal(previous, { requireExtensions: true });
    errors.push(...verifySourceFiles(previous, sourceRoot, externalControlPlaneRoot));
    if (errors.length) throw new Error(errors.join('; '));
    if (previous.sources.central_entry || previous.sources.workflow_enablement) {
      const identity = verifyControlIdentity(previous, { sourceRoot, externalControlPlaneRoot });
      if (identity.status !== 'PASS') throw new Error('control identity verification failed: ' + identity.errors.join('; '));
    }
    return { action: 'REUSE', seal: structuredClone(previous) };
  }
  if (draft.workspace?.worktree_fingerprint?.algorithm === LEGACY_WORKSPACE_ALGORITHM) throw new Error('WORKSPACE_REBASE_REQUIRED: new seals require an independently bound index; preserve historical V1 and collect a strict V2 baseline');
  if (expectedPreviousDigest !== undefined && expectedPreviousDigest !== actualPreviousDigest) throw new Error('expected previous digest mismatch');
  if (current.pending_authority_recoveries?.length && !authorityTicket) throw new Error('AUTHORITY_RECOVERY_PENDING: ordinary writes cannot consume a recovery intent');
  if (current.pending_intents.length && !transitionTicket) throw new Error('an unconsumed transition intent must be consumed or explicitly recovered before appending');
  const seal = structuredClone(draft);
  const limitationErrors = preservationRestrictionErrors(seal, previous);
  if (limitationErrors.length) throw new Error(limitationErrors.join('; '));
  let authority = null;
  if (authorityTicket) {
    if (path.dirname(fs.realpathSync(authorityTicket)) !== fs.realpathSync(dir) || transitionTicket) throw new Error('authority ticket must be in the existing chain, without a normal transition ticket');
    authority = readAuthorityIntent(authorityTicket);
    if (current.pending_authority_recoveries?.length !== 1 || current.pending_authority_recoveries[0].recovery_digest !== authority.recovery_digest || current.pending_intents.length || current.authority_withdrawals?.some(item => item.intent_digest === authority.recovery_digest)) throw new Error('authority recovery intent is not uniquely pending');
    const errors = authorityLinkErrors(seal, previous, authority);
    if (seal.schema_version !== 5 || seal.handoff_phase !== AUTHORITY_PHASE || seal.authority_recovery?.intent_digest !== authority.recovery_digest || errors.length) throw new Error(`invalid authority recovery append: ${errors.join('; ')}`);
    const body = fs.readFileSync(resolveSource(seal.sources.status_index, { sourceRoot, externalControlPlaneRoot }), 'utf8').split('<!-- CURRENT:BEGIN -->')[1]?.split('<!-- CURRENT:END -->')[0];
    const mapping = JSON.parse(body?.match(/<!-- CONTROL_IDENTITY: (.*?) -->/)?.[1] || 'null');
    if (mapping?.platform_task_id !== authority.transaction.recipient.platformTaskId || body?.match(/^项目键：([^\r\n]+)$/m)?.[1]?.trim() !== authority.transaction.recipient.projectKey) throw new Error('authority recovery recipient platform or project mismatch');
  } else if (seal.schema_version === 5 || seal.handoff_phase === AUTHORITY_PHASE) throw new Error('authority recovery requires its separate immutable intent');
  const recovery = current.recoveries.find(item => item.previous_seal_digest === previous?.seal_digest);
  if (recovery && (seal.handoff_phase !== 'CURRENT_ATTESTATION' || Date.parse(seal.sealed_at) < Date.parse(recovery.recovered_at))) throw new Error('recovered intent requires a later same-writer current attestation');
  if (![3, 4, 5].includes(seal.schema_version)) throw new Error('new seal writes require schema_version 3 or 4 (or explicit recovery schema 5); schema 1/2 records are read-only legacy history');
  if (!authority && !transitionTicket && previous && seal.generation === previous.generation + 1 && seal.writer_id !== previous.writer_id && seal.handoff_phase === 'MATERIAL_PREPARED' && verifyControlIdentity(seal, { sourceRoot, externalControlPlaneRoot }).status === 'PASS') {
    const error = new Error('AUTHORITY_RECOVERY_REQUIRED: current registered authority differs from the formal predecessor; generation transition requires a pre-update intent or a separately authorized recovery, never an old writer signature');
    error.code = 'AUTHORITY_RECOVERY_REQUIRED'; throw error;
  }
  if (previous && seal.generation < previous.generation) throw new Error('generation rollback');
  if (previous && seal.generation === previous.generation && seal.writer_id !== previous.writer_id) throw new Error('writer change without generation transition');
  if (!authority && previous && seal.generation > previous.generation && (seal.generation !== previous.generation + 1 || seal.writer_id === previous.writer_id || !['STOPPED_DISPATCH', 'ARCHIVED'].includes(seal.old_writer_status))) throw new Error('unsafe generation transition');
  const previousSourceErrors = previous ? verifySourceFiles(previous, sourceRoot, externalControlPlaneRoot) : [];
  let intent = null;
  if (transitionTicket) {
    const resolvedTicket = fs.realpathSync(path.resolve(transitionTicket));
    const resolvedDir = fs.realpathSync(path.resolve(dir));
    if (path.dirname(resolvedTicket) !== resolvedDir) throw new Error('transition ticket must be stored in the seal directory');
    intent = readTransitionIntent(transitionTicket);
    if (!previous || intent.previous_seal_digest !== previous.seal_digest || intent.previous_sequence !== previous.seal_sequence || intent.previous_generation !== previous.generation || intent.previous_writer_id !== previous.writer_id || intent.next_generation !== seal.generation || intent.next_writer_id !== seal.writer_id || intent.event_id !== seal.event_id) throw new Error('transition intent does not match append');
    if (intent.record_type === 'handoff-direct-transition-intent' && seal.schema_version !== 4) throw new Error('direct recipient evidence requires schema_version 4');
    if (intent.record_type === 'handoff-direct-transition-intent') {
      const body = fs.readFileSync(resolveSource(seal.sources.status_index, { sourceRoot, externalControlPlaneRoot }), 'utf8').split('<!-- CURRENT:BEGIN -->')[1]?.split('<!-- CURRENT:END -->')[0];
      const mapping = JSON.parse(body?.match(/<!-- CONTROL_IDENTITY: (.*?) -->/)?.[1] || 'null');
      if (mapping?.platform_task_id !== intent.authorization.recipient_platform_id || body?.match(/^项目键：([^\r\n]+)$/m)?.[1]?.trim() !== intent.authorization.project_key) throw new Error('direct intent recipient platform or project does not match new CURRENT');
    }
    seal.transition = { intent_digest: intent.transition_digest, previous_seal_digest: intent.previous_seal_digest, prepared_at: intent.prepared_at };
  }
  if (previous && seal.generation > previous.generation && !intent && !authority) {
    const identity = verifyControlIdentity(seal, { sourceRoot, externalControlPlaneRoot });
    const error = new Error(`${identity.status === 'PASS' ? 'AUTHORITY_RECOVERY_REQUIRED: registered authority changed outside the formal chain; use explicit current-operator recovery, not an old writer signature; ' : ''}generation transition requires a pre-update intent`);
    if (identity.status === 'PASS') error.code = 'AUTHORITY_RECOVERY_REQUIRED';
    throw error;
  }
  if (intent && (!previous || seal.generation === previous.generation)) throw new Error('transition intent may only be consumed by a generation transition');
  if (previous && seal.generation > previous.generation && seal.switch_status !== 'COMPLETED') throw new Error('generation transition requires a completed seal');
  if (seal.handoff_phase === 'CURRENT_ATTESTATION' && (!previous || seal.generation !== previous.generation || seal.writer_id !== previous.writer_id || transitionTicket)) throw new Error('current attestation requires an existing seal with the same generation and writer');
  seal.seal_sequence = (previous?.seal_sequence ?? 0) + 1;
  seal.previous_seal_digest = previous?.seal_digest ?? null;
  if (current.transition_withdrawals?.some(record => record.event_id === seal.event_id || record.intent_digest === intent?.transition_digest) || current.intents.some(record => `${record.event_id}:withdrawal` === seal.event_id) || current.authority_withdrawals?.some(record => record.event_id === seal.event_id) || current.authority_intents?.some(record => `${record.event_id}:withdrawal` === seal.event_id) || current.records.some(record => record.event_id === seal.event_id) || current.intents.some(previousIntent => previousIntent.event_id === seal.event_id && previousIntent.transition_digest !== intent?.transition_digest) || current.recoveries.some(recovery => recovery.event_id === seal.event_id) || current.authority_intents?.some(record => record.event_id === seal.event_id && record.recovery_digest !== authority?.recovery_digest)) throw new Error('event_id already exists in the handoff chain');
  if (previous && Date.parse(seal.fact_cutoff) < Date.parse(previous.fact_cutoff)) throw new Error('fact_cutoff rollback');
  if (previous && Date.parse(seal.sealed_at) < Date.parse(previous.sealed_at)) throw new Error('sealed_at rollback');
  if (intent && Date.parse(intent.prepared_at) > Date.parse(seal.sealed_at)) throw new Error('transition prepared_at follows takeover seal');
  if (seal.handoff_phase === 'CURRENT_ATTESTATION' && previous) {
    const names = new Set([...Object.keys(previous.sources ?? {}), ...Object.keys(seal.sources ?? {})]);
    if (![...names].some(name => previous.sources?.[name]?.digest !== seal.sources?.[name]?.digest)) throw new Error('current attestation requires at least one changed source digest');
  }
  seal.seal_digest = sealDigest(seal);
  const errors = validateSeal(seal, { requireExtensions: true });
  if (errors.length) throw new Error(`draft invalid: ${errors.join('; ')}`);
  let currentIdentityVerified = false;
  if (seal.control_handoff_confidence === 'HIGH' || ['READY', 'READY_WITH_RESTRICTIONS', 'COMPLETED'].includes(seal.switch_status)) {
    const sourceErrors = verifySourceFiles(seal, sourceRoot, externalControlPlaneRoot);
    if (sourceErrors.length) throw new Error(sourceErrors.join('; '));
    if (seal.sources.central_entry || seal.sources.workflow_enablement) {
      const identity = verifyControlIdentity(seal, { sourceRoot, externalControlPlaneRoot });
      if (identity.status !== 'PASS') throw new Error(`control identity verification failed: ${identity.errors.join('; ')}`);
      currentIdentityVerified = true;
    }
  }
  if (!intent && !authority && previousSourceErrors.length && seal.handoff_phase !== 'CURRENT_ATTESTATION') {
    const error = new Error(previousSourceErrors.join('; '));
    if (seal.handoff_phase === 'MATERIAL_PREPARED' && previous?.generation === seal.generation
      && previous.writer_id === seal.writer_id && currentIdentityVerified
      && previousSourceErrors.every(message => /^source verification failed: [A-Za-z0-9_]+: source digest mismatch$/.test(message))) {
      error.code = 'CURRENT_ATTESTATION_REQUIRED';
      error.message = 'CURRENT_ATTESTATION_REQUIRED: current writer must reverify and attest current sources before freezing a new candidate; ' + error.message;
    }
    throw error;
  }
  return { action: 'APPEND', seal };
}

function appendSealLocked(dir, draft, { expectedPreviousDigest, sourceRoot, externalControlPlaneRoot, transitionTicket, authorityTicket } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, '.handoff.lock');
  const fd = fs.openSync(lock, 'wx');
  try {
    const current = verifyChain(dir, { ignoreOwnLock: true, sourceRoot, externalControlPlaneRoot, verifyLatestSources: false });
    const { seal } = planSealAppendFromState(dir, draft, { expectedPreviousDigest, sourceRoot, externalControlPlaneRoot, transitionTicket, authorityTicket }, current);
    const finalName = `handoff-state.${seal.seal_sequence}.${seal.seal_digest}.json`;
    const tempName = `${finalName}.${process.pid}.tmp`;
    const tempPath = path.join(dir, tempName);
    const finalPath = path.join(dir, finalName);
    const out = fs.openSync(tempPath, 'wx');
    try { fs.writeFileSync(out, `${JSON.stringify(seal, null, 2)}\n`, 'utf8'); fs.fsyncSync(out); } finally { fs.closeSync(out); }
    fs.renameSync(tempPath, finalPath);
    return seal;
  } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}


// Every supported writer uses the same canonical index lock, then the chain lock.
export function prepareTransition(dir, options = {}) {
  if (options.authorization) throw new Error('direct confirmation requires the versioned direct entry');
  const previous = readChain(dir, { ignoreOwnLock: true }).records.at(-1);
  return withControlLock(previous, options, () => { assertControlReady(previous, options); return prepareTransitionLocked(dir, options); });
}
// Structural evidence checks cannot authenticate a caller. The receiving agent must
// first resolve evidence_ref to the actual current operator message, not an attachment.
export function validateDirectConfirmation(value, recipient, previous) {
  const keys = ['protocol_version', 'origin', 'evidence_ref', 'confirmed_at', 'project_key', 'previous_seal_digest', 'old_generation', 'old_writer_id', 'old_writer_status', 'recipient_writer_id', 'recipient_platform_id', 'scope', 'transfer_confirmed'];
  if (!exactKeys(value, keys) || keys.some(key => !Object.hasOwn(value, key))) return ['direct confirmation fields required'];
  const errors = [];
  if (value.protocol_version !== 1 || value.origin !== 'CURRENT_OPERATOR_MESSAGE' || value.scope !== 'HANDOFF_PREPARE_COMMIT_ONLY' || value.transfer_confirmed !== true || typeof value.evidence_ref !== 'string' || !value.evidence_ref.trim() || !iso(value.confirmed_at)) errors.push('direct operator confirmation and original evidence required');
  if (!['STOPPED_DISPATCH', 'ARCHIVED'].includes(value.old_writer_status)) errors.push('old writer must be explicitly stopped');
  if (value.previous_seal_digest !== previous?.seal_digest || value.old_generation !== previous?.generation || value.old_writer_id !== previous?.writer_id) errors.push('confirmation predecessor mismatch');
  if (!recipient || value.recipient_writer_id !== recipient.writerId || value.recipient_platform_id !== recipient.platformTaskId || value.project_key !== recipient.projectKey || !/^[A-Za-z0-9._-]+$/.test(recipient.writerId || '') || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(recipient.platformTaskId || '') || typeof recipient.projectKey !== 'string' || !recipient.projectKey.trim()) errors.push('confirmation recipient or project mismatch');
  if (value.recipient_writer_id === previous?.writer_id) errors.push('confirmation requires a different recipient writer');
  return errors;
}
export function prepareDirectTransition(dir, options) {
  const previous = readChain(dir, { ignoreOwnLock: true }).records.at(-1);
  const errors = validateDirectConfirmation(options.confirmation, options.recipient, previous);
  if (errors.length) throw new Error(errors.join('; '));
  return withControlLock(previous, options, () => {
    assertControlReady(previous, options);
    return prepareTransitionLocked(dir, { ...options, expectedPreviousDigest: previous.seal_digest, nextGeneration: previous.generation + 1, nextWriterId: options.recipient.writerId, authorization: options.confirmation });
  });
}
export function recoverTransition(dir, options = {}) {
  const previous = readChain(dir, { ignoreOwnLock: true }).records.at(-1);
  return withControlLock(previous, options, () => { assertControlReady(previous, options); return recoverTransitionLocked(dir, options); });
}
export function appendSeal(dir, draft, options = {}) {
  const previous = readChain(dir, { ignoreOwnLock: true }).records.at(-1);
  const anchor = previous || draft;
  return withControlLock(anchor, options, () => {
    assertControlReady(anchor, options);
    if (previous && resolveSource(previous.sources.status_index, options) !== resolveSource(draft.sources.status_index, options)) throw new Error('canonical index change requires explicit migration');
    return appendSealLocked(dir, draft, options);
  });
}

export function summarizeChain(result) {
  const latest = result.latest;
  return {
    status: result.status, control_status: result.control_status, handoff_ready: result.handoff_ready,
    latest_source_status: result.latest_source_status, transition_status: result.transition_status,
    record_count: result.records?.length ?? 0, pending_intent_count: result.pending_intents?.length ?? 0,
    latest: latest ? Object.fromEntries(['schema_version', 'generation', 'writer_id', 'seal_sequence', 'seal_digest', 'event_id', 'handoff_phase', 'switch_status', 'runtime_acceptance_status', 'professional_acceptance_status', 'restrictions'].filter(key => Object.hasOwn(latest, key)).map(key => [key, latest[key]])) : null,
    errors: result.errors
  };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [command, target, sourceRoot, ...rest] = process.argv.slice(2);
  if (command === 'verify' && target) { const historicalOnly = rest.includes('--history-only'); const externalControlPlaneRoot = rest.find(value => value.startsWith('--external-control-plane-root='))?.slice('--external-control-plane-root='.length); const result = verifyChain(path.resolve(target), { sourceRoot, externalControlPlaneRoot, verifyLatestSources: !historicalOnly }); console.log(JSON.stringify(rest.includes('--summary') ? summarizeChain(result) : result, null, 2)); process.exitCode = result.status === 'PASS' ? 0 : 1; }
  else if (command === 'inspect-history' && target) { const result = inspectHistoricalRestrictedRecovery(path.resolve(target)); console.log(JSON.stringify(result, null, 2)); process.exitCode = result.status === HISTORICAL_UNVERIFIED && result.historical_chain_status === 'PASS' ? 0 : 1; }
  else if (command === 'prepare' && target && sourceRoot && rest.length >= 3) { const [nextGeneration, nextWriterId, eventId] = rest; const externalControlPlaneRoot = rest.find(value => value.startsWith('--external-control-plane-root='))?.slice('--external-control-plane-root='.length); const result = prepareTransition(path.resolve(target), { sourceRoot, externalControlPlaneRoot, nextGeneration: Number(nextGeneration), nextWriterId, eventId }); console.log(JSON.stringify(result, null, 2)); }
  else if (command === 'recover' && target && sourceRoot && rest.length >= 3) { const [previousDigest, intentDigest, eventId] = rest; const externalControlPlaneRoot = rest.find(value => value.startsWith('--external-control-plane-root='))?.slice('--external-control-plane-root='.length); const result = recoverTransition(path.resolve(target), { sourceRoot, externalControlPlaneRoot, expectedPreviousDigest: previousDigest, expectedIntentDigest: intentDigest, eventId }); console.log(JSON.stringify(result, null, 2)); }
  else if (command === 'append' && target && sourceRoot && rest.length >= 1) { const [draftPath, transitionTicket] = rest; const externalControlPlaneRoot = rest.find(value => value.startsWith('--external-control-plane-root='))?.slice('--external-control-plane-root='.length); const draft = JSON.parse(fs.readFileSync(draftPath, 'utf8')); const result = appendSeal(path.resolve(target), draft, { sourceRoot, externalControlPlaneRoot, transitionTicket }); console.log(JSON.stringify(result, null, 2)); }
  else { console.error('usage: node HandoffSeal.mjs verify <seal-directory> <source-root> [--external-control-plane-root=<root>] [--history-only] [--summary] | inspect-history <seal-directory> | prepare <seal-directory> <source-root> <next-generation> <next-writer-id> <event-id> [--external-control-plane-root=<root>] | recover <seal-directory> <source-root> <previous-digest> <intent-digest> <recovery-event-id> [--external-control-plane-root=<root>] | append <seal-directory> <source-root> <draft-json> [transition-ticket] [--external-control-plane-root=<root>]'); process.exitCode = 2; }
}
