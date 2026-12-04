// The receiving agent verifies the actual operator message before constructing
// confirmation. This tool validates bindings and persistence, not human identity.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readChain, verifyChain, verifyControlIdentity, validateDirectConfirmation, prepareDirectTransition, withdrawTransition, appendSeal, sealDigest, canonicalJson } from './HandoffSeal.mjs';
import { verifyHandoffCandidate } from './Verify-Handoff-Candidate.mjs';
import { byteDigest, resolveSource, controlPaths, withControlLock, withControlTransaction, assertControlReady, assertPrivateControlStorage, writeAtomic, writeJournal } from './HandoffControl.mjs';
import { verifyRuleManifest, verifyWorkspaceBaseline, readGitWorkspaceBaseline, readLiveRemoteBaseline } from './Prepare-Handoff.mjs';
import { captureTransactionWorkspace, verifyTransactionWorkspace } from './HandoffTransactionWorkspace.mjs';
import { validateWorkspaceAmendment } from './HandoffWorkspaceAmendment.mjs';
import { adoptReceiverState, deriveReceiverAdoption, readCommittedReceiverAdoption, preflightReceiverAdoption, receiverAdoptionFailure } from './Receiver-State-Adoption.mjs';

const assert = (condition, message) => { if (!condition) throw new Error(message); };
function privateControlStorage(previous, options) {
  assertPrivateControlStorage(previous, options);
}
function confirmed(options, previous) {
  const errors = validateDirectConfirmation(options.confirmation, options.recipient, previous);
  assert(!errors.length, errors.join('; '));
  assert(/^[A-Za-z0-9._:-]+$/.test(options.eventId || ''), 'takeover event required');
  const index = fs.readFileSync(resolveSource(previous.sources.status_index, options), 'utf8');
  const current = index.split('<!-- CURRENT:BEGIN -->')[1]?.split('<!-- CURRENT:END -->')[0];
  assert(current?.match(/^项目键：([^\r\n]+)$/m)?.[1]?.trim() === options.recipient.projectKey, 'confirmation project does not match canonical CURRENT');
}
function attachReceiverAdoption(result, options) {
  try {
    options.fault?.('before-receiver-adoption');
    const history = readChain(options.sealDirectory);
    const latest = history.records.at(-1);
    const attested = latest?.handoff_phase === 'CURRENT_ATTESTATION' && latest.event_id === `${options.eventId}:receiver-adoption`;
    const completed = attested ? history.records.at(-2) : latest;
    const adoption = options.adoption || deriveReceiverAdoption(options, completed);
    const receiverOptions = { ...options, adoption };
    let adopted;
    try { adopted = attested ? readCommittedReceiverAdoption(receiverOptions) : adoptReceiverState(receiverOptions); }
    catch (error) {
      if (!attested || error.code !== 'ADOPTION_JOURNAL_PENDING') throw error;
      adopted = adoptReceiverState(receiverOptions);
    }
    return { ...result, control_handoff: 'COMPLETED', receiver_adoption: adopted };
  } catch (error) {
    return {
      ...result,
      control_handoff: 'COMPLETED',
      receiver_adoption: receiverAdoptionFailure(error)
    };
  }
}
function assertCompletedReceiverIdentity(history, options) {
  const latest = history.records.at(-1);
  const completed = history.records.at(-2);
  const previous = history.records.at(-3);
  assert(latest?.handoff_phase === 'CURRENT_ATTESTATION' && completed && previous, 'completed receiver attestation history is incomplete');
  confirmed(options, previous);
  assert(completed.generation === previous.generation + 1 && completed.writer_id === options.recipient.writerId, 'completed takeover recipient mismatch');
  const identity = verifyControlIdentity(latest, options);
  assert(identity.status === 'PASS'
    && identity.identity?.generation === latest.generation
    && identity.identity?.writer_id === options.recipient.writerId
    && identity.identity?.platform_task_id === options.recipient.platformTaskId,
  `completed receiver identity mismatch: ${identity.errors.join('; ')}`);
}
function replaceCurrent(bytes, previous, recipient) {
  const text = bytes.toString('utf8'), start = text.indexOf('<!-- CURRENT:BEGIN -->') + '<!-- CURRENT:BEGIN -->'.length, end = text.indexOf('<!-- CURRENT:END -->');
  assert(start >= '<!-- CURRENT:BEGIN -->'.length && end > start, 'canonical CURRENT boundaries required');
  const old = text.slice(start, end);
  let current = old.replace(/<!-- CONTROL_IDENTITY: ([\s\S]*?) -->/g, (_, json) => {
    const id = JSON.parse(json);
    assert(id.generation === previous.generation && id.writer_id === previous.writer_id, 'identity changed before plan');
    return `<!-- CONTROL_IDENTITY: ${JSON.stringify({ generation: previous.generation + 1, writer_id: recipient.writerId, platform_task_id: recipient.platformTaskId })} -->`;
  });
  current = current.replace(/((?:当前唯一中央写者|唯一当前写者绑定|中央登记唯一写者|唯一中央写者|当前写者|writer_id)\s*[:：=]\s*)`?[A-Za-z0-9._-]+`?/g, `$1${recipient.writerId}`)
    .replace(/((?:当前总指挥世代|generation)\s*[:：=]\s*)`?\d+`?/g, `$1${previous.generation + 1}`)
    .replace(/((?:当前任务\s*ID|平台任务\s*ID|platform_task_id)\s*[:：=]\s*)`?[A-Za-z0-9-]+`?/g, `$1${recipient.platformTaskId}`)
    .replace(/^本轮权限：[^\r\n]*/gm, '本轮权限：仅本次交接准备、提交与完成回读；旧授权不继承，业务、远端和通信另核当前有效授权')
    .replace(/^旧授权继承：[^\r\n]*/gm, '旧授权继承：NONE');
  current += `\n接管协议：DIRECT_OPERATOR_V1；TAKEOVER_COMPLETED（仅在规范事务日志COMPLETED且回读一致时生效）\n旧总指挥：世代${previous.generation} STOPPED_DISPATCH；保留历史，不恢复旧授权\n`;
  const historical = old.replaceAll('<!-- CONTROL_IDENTITY:', '<!-- ARCHIVED_CONTROL_IDENTITY:').replaceAll('<!-- CONTROL_NAVIGATION:', '<!-- ARCHIVED_CONTROL_NAVIGATION:');
  let after = text.slice(0, start) + current + text.slice(end);
  if (after.includes('<!-- HISTORY:BEGIN -->')) after = after.replace('<!-- HISTORY:BEGIN -->', `<!-- HISTORY:BEGIN -->\n\n## Previous commander (HISTORICAL_ONLY)\n${historical}\n`);
  else after += `\n<!-- HISTORY:BEGIN -->\n## Previous commander (HISTORICAL_ONLY)\n${historical}\n`;
  return Buffer.from(after);
}
function projectSourceFields(current) {
  const aliases = [
    ['当前唯一下一动作', '来源唯一下一动作'],
    ['当前调度阻断', '来源调度阻断'],
    ['当前工作项', '来源当前工作项'],
    ['规则加载记录', '来源规则加载记录'],
    ['当前权限', '来源权限'],
    ['切换状态', '来源切换状态'],
    ['当前下一动作', '来源下一动作']
  ];
  let projected = current;
  for (const [from, to] of aliases) projected = projected.replace(new RegExp(`^${from}：`, 'gm'), `${to}：`);
  const marker = '来源当前内容：以下未被重命名的队列表格和业务字段保留为来源历史投影，不代表接收方当前状态';
  if (!projected.includes(marker)) {
    const status = projected.search(/^状态：/m);
    projected = status >= 0 ? `${projected.slice(0, status)}${marker}\n${projected.slice(status)}` : `${projected}${marker}\n`;
  }
  return projected;
}
export function assertRenderedCurrentIdentity(bytes, recipient, generation, requireMarker = false) {
  const text = bytes.toString('utf8');
  const begin = '<!-- CURRENT:BEGIN -->', end = '<!-- CURRENT:END -->';
  const start = text.indexOf(begin), finish = text.indexOf(end);
  assert(start >= 0 && finish > start, 'rendered CURRENT boundaries required');
  const current = text.slice(start + begin.length, finish);
  const marker = current.match(/<!-- CONTROL_IDENTITY: ([\s\S]*?) -->/);
  if (requireMarker) {
    assert(marker, 'rendered CURRENT identity marker required');
    const identity = JSON.parse(marker[1]);
    assert(identity.generation === generation && identity.writer_id === recipient.writerId && identity.platform_task_id === recipient.platformTaskId, 'rendered CURRENT identity does not match takeover target');
  }
  const fields = [
    [/(?:当前唯一中央写者|唯一当前写者绑定|中央登记唯一写者|唯一中央写者|唯一写者|当前写者|writer_id)\s*[:：=]\s*`?([A-Za-z0-9._-]+)/g, recipient.writerId],
    [/(?:当前总指挥世代|控制面世代|generation)\s*[:：=]\s*`?(?:commander-)?(\d+)/g, String(generation)],
    [/(?:当前任务\s*ID|平台任务\s*ID|当前平台任务|platform_task_id)\s*[:：=]\s*`?([A-Za-z0-9-]+)/g, recipient.platformTaskId]
  ];
  for (const [pattern, expected] of fields) {
    for (const match of current.matchAll(pattern)) assert(match[1] === expected, 'rendered CURRENT contains a conflicting identity declaration');
  }
}
function renderCurrentV5(bytes, previous, recipient, eventId, automaticAdoption = false) {
  const text = bytes.toString('utf8'), begin = '<!-- CURRENT:BEGIN -->', end = '<!-- CURRENT:END -->';
  assert(text.split(begin).length === 2 && text.split(end).length === 2, 'canonical CURRENT boundaries required');
  const start = text.indexOf(begin) + begin.length, finish = text.indexOf(end);
  assert(finish > start, 'canonical CURRENT boundaries required');
  const old = text.slice(start, finish);
  const identities = [...old.matchAll(/<!-- CONTROL_IDENTITY: ([\s\S]*?) -->/g)];
  const navigations = [...old.matchAll(/<!-- CONTROL_NAVIGATION: ([\s\S]*?) -->/g)];
  assert(identities.length + navigations.length === 1, 'CURRENT requires one identity or navigation marker');
  let marker;
  if (identities.length) {
    const identity = JSON.parse(identities[0][1]);
    assert(identity.generation === previous.generation && identity.writer_id === previous.writer_id, 'identity changed before plan');
    marker = `<!-- CONTROL_IDENTITY: ${JSON.stringify({ generation: previous.generation + 1, writer_id: recipient.writerId, platform_task_id: recipient.platformTaskId })} -->`;
  } else marker = navigations[0][0];
  const line = value => String(value).replace(/[\r\n]/g, ' ').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const anchor = `handoff-source-${eventId}`;
  const current = [
    '', marker, '# 当前接管登记', `项目键：${recipient.projectKey}`,
    `当前总指挥世代：${previous.generation + 1}`, `当前唯一中央写者：${recipient.writerId}`, `当前平台任务：${recipient.platformTaskId}`,
    `规则版本：${line(previous.rule_baseline.rule_version)}`, `规则清单摘要：${previous.rule_baseline.manifest_sha256}`,
    `来源目标：${line(previous.objective.summary)}`, `来源精确断点：${line(previous.objective.breakpoint)}`,
    `来源历史入口：[移交时的完整状态、队列与文件指针](#${anchor})；仅作来源事实，不继承已读、权限或调度`,
    `来源事件：${previous.event_id}`, `完成事件：${eventId}`,
    '状态：TAKEOVER_COMPLETED（仅规范事务日志COMPLETED且完成回读一致后生效）',
    '接管协议：DIRECT_OPERATOR_V1', automaticAdoption
      ? '本任务加载记录：由1D接收方状态采用自动建立，不继承来源已读'
      : '本任务加载记录：待接收方独立建立，不继承来源已读',
    '本轮权限：仅本次交接准备、提交与完成回读；旧授权不继承，业务、远端和通信另核当前有效授权',
    '旧授权继承：NONE', `旧总指挥：世代${previous.generation} STOPPED_DISPATCH；保留历史，不恢复旧授权`,
    '接续门禁：来源目标、断点和队列保留；业务授权、依赖、预算及停止条件逐项重核',
    '下一行动方：接收方完成回读后核验原队列，继续当前有效授权范围内动作', ''
  ].join('\n');
  const historical = old.replaceAll('<!-- CONTROL_IDENTITY:', '<!-- ARCHIVED_CONTROL_IDENTITY:').replaceAll('<!-- CONTROL_NAVIGATION:', '<!-- ARCHIVED_CONTROL_NAVIGATION:');
  const block = `\n\n<a id="${anchor}"></a>\n## Previous commander (HISTORICAL_ONLY)\n${historical}\n`;
  let after = text.slice(0, start) + current + text.slice(finish);
  if (after.includes('<!-- HISTORY:BEGIN -->')) after = after.replace('<!-- HISTORY:BEGIN -->', `<!-- HISTORY:BEGIN -->${block}`);
  else after += `\n<!-- HISTORY:BEGIN -->${block}`;
  return Buffer.from(after);
}
// Versions 1..5 are frozen: historical journals keep their original byte
// transformation for recovery, rollback and completed readback.
export function renderCurrent(bytes, previous, recipient, version, eventId) {
  assert([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].includes(version), 'unsupported CURRENT render version');
  if (version === 10) {
    const rendered = renderCurrentV5(bytes, previous, recipient, eventId, true).toString('utf8');
    return Buffer.from(rendered.replace(/(<!-- CURRENT:BEGIN -->)([\s\S]*?)(<!-- CURRENT:END -->)/, (_, begin, current, end) =>
      `${begin}${current.replace('接管协议：DIRECT_OPERATOR_V1', '接管协议：STOPPED_MATERIAL_V1').replace('状态：TAKEOVER_COMPLETED', '状态：STOPPED_MATERIAL_COMPLETED')}历史保全：HISTORICAL_WORKSPACE_PRESERVATION_UNVERIFIED；HISTORICAL_SOURCE_PRESERVATION_UNVERIFIED\n来源材料：保留原封条；本次只确认接收方当前观察，不追认漂移前历史字节、队列或成果完整性\n业务恢复：NOT_AUTHORIZED_BY_THIS_TRANSFER；原队列预算保留，产品、Goal、自动化、远端及通信另核授权\n${end}`));
  }
  if (version === 9) return renderCurrentV5(bytes, previous, recipient, eventId, true);
  if (version === 8) {
    const rendered = renderCurrentV5(bytes, previous, recipient, eventId, true).toString('utf8');
    return Buffer.from(rendered.replace(/(<!-- CURRENT:BEGIN -->)([\s\S]*?)(<!-- CURRENT:END -->)/, (_, begin, current, end) =>
      `${begin}${current.replace('接管协议：DIRECT_OPERATOR_V1', '接管协议：FAULT_CONTROL_ONLY_V1').replace('状态：TAKEOVER_COMPLETED', '状态：FAULT_CONTROL_ONLY_COMPLETED')}历史保全：HISTORICAL_WORKSPACE_PRESERVATION_UNVERIFIED；HISTORICAL_SOURCE_PRESERVATION_UNVERIFIED\n来源inventory：HISTORICAL_NOT_CERTIFIED；本次当前观察不补签旧交接材料或历史成果\n业务恢复：NOT_AUTHORIZED_BY_THIS_TRANSFER；旧Goal、自动化、预算、产品和远端动作不因转权恢复\n${end}`));
  }
  if (version === 7) {
    const rendered = renderCurrentV5(bytes, previous, recipient, eventId, true).toString('utf8');
    return Buffer.from(rendered.replace(/(<!-- CURRENT:BEGIN -->)([\s\S]*?)(<!-- CURRENT:END -->)/, (_, begin, current, end) => `${begin}${current.replace('接管协议：DIRECT_OPERATOR_V1', '接管协议：CONTROL_ONLY_V1').replace('状态：TAKEOVER_COMPLETED', '状态：CONTROL_ONLY_COMPLETED').replace('下一行动方：接收方完成回读后核验原队列，继续当前有效授权范围内动作', '下一行动方：接收方核账并保留未完事项；依赖历史成果完整性的业务恢复须另核证据和当前授权')}历史保全：HISTORICAL_WORKSPACE_PRESERVATION_UNVERIFIED；旧V1未获验证，本次当前观察不代签历史保全\n业务恢复：NOT_AUTHORIZED_BY_THIS_TRANSFER；不恢复产品、旧Goal、自动化、预算、远端或泛化通信\n${end}`));
  }
  if (version === 6) {
    const rendered = renderCurrentV5(bytes, previous, recipient, eventId, true).toString('utf8');
    return Buffer.from(rendered.replace(/(<!-- CURRENT:BEGIN -->)([\s\S]*?)(<!-- CURRENT:END -->)/, (_, begin, current, end) => `${begin}${current.replace('接管协议：DIRECT_OPERATOR_V1', '接管协议：AUTHORITY_RECOVERY_V1').replace('状态：TAKEOVER_COMPLETED', '状态：AUTHORITY_RECOVERY_COMPLETED')}历史边界：此前未封存换任的规范转权未获证明；本次只确认接收方当前恢复，不补造旧签认\n${end}`));
  }
  if (version === 5) return renderCurrentV5(bytes, previous, recipient, eventId);
  const legacy = replaceCurrent(bytes, previous, recipient);
  if (version === 1) return legacy;
  return Buffer.from(legacy.toString('utf8').replace(/(<!-- CURRENT:BEGIN -->)([\s\S]*?)(<!-- CURRENT:END -->)/, (_, begin, old, end) => {
    let current = old
      .replace(/^# 当前交接准备\s*$/gm, '# 当前接管登记')
      .replace(/^(?:状态|候选事件|完成事件|本任务加载记录|接续门禁|下一行动方)：[^\r\n]*\r?\n?/gm, '')
      .replace(/^加载记录：/gm, '来源加载记录：')
      .replace(/^任务契约与工具限定放行：/gm, '来源任务契约与工具限定放行：')
      .replace(/^当前目标：/gm, '来源目标：')
      .replace(/^精确断点：/gm, '来源精确断点：')
      .replace(/^事实截点：/gm, '来源事实截点：');
    if (version >= 3) current = projectSourceFields(current);
    if (version >= 4) current = current.replace(/^(当前平台任务\s*[:：=]\s*)`?[A-Za-z0-9-]+`?/gm, `$1${recipient.platformTaskId}`);
    return `${begin}${current}\n状态：TAKEOVER_COMPLETED（仅规范事务日志COMPLETED且完成回读一致后生效）\n完成事件：${eventId}\n本任务加载记录：待接收方独立建立，不继承来源已读\n接续门禁：来源目标、断点和队列保留；业务授权、依赖、预算及停止条件逐项重核\n下一行动方：接收方完成回读后核验原队列，继续当前有效授权范围内动作\n${end}`;
  }));
}
export function buildControlPlan(previous, options, renderVersion = 9) {
  // Enablement is a navigation source, outside the four central write targets.
  // Older accepted documents may redundantly state the writer here. Detect that
  // compatibility limit before preparing an intent or touching central bytes.
  const enablement = fs.readFileSync(resolveSource(previous.sources.workflow_enablement, options), 'utf8').split('<!-- CURRENT:BEGIN -->')[1]?.split('<!-- CURRENT:END -->')[0] || '';
  assert(!/(?:当前唯一中央写者|唯一当前写者绑定|中央登记唯一写者|唯一中央写者|唯一写者|当前写者|writer_id|当前总指挥世代|控制面世代|generation|当前任务\s*ID|平台任务\s*ID|当前平台任务|platform_task_id)\s*[:：=]\s*`?[A-Za-z0-9._-]+/.test(enablement), 'INPUT_REQUIRED: static workflow_enablement contains writer identity outside the authorized central plan; keep canonical identity in status_index and navigation in enablement');
  const files = new Map();
  for (const name of ['status_index', 'central_work_items', 'current_view', 'central_entry']) {
    const source = previous.sources[name], file = resolveSource(source, options);
    if (files.has(file)) { files.get(file).names.push(name); continue; }
    const before = fs.readFileSync(file);
    assert(byteDigest(before) === source.digest, 'source changed before transaction plan');
    const after = renderCurrent(before, previous, options.recipient, renderVersion, options.eventId);
    assertRenderedCurrentIdentity(after, options.recipient, previous.generation + 1, name === 'status_index');
    files.set(file, { names: [name], root_ref: source.root_ref || 'source_root', path_ref: source.path_ref, before: before.toString('base64'), after: after.toString('base64'), before_sha256: byteDigest(before), after_sha256: byteDigest(after) });
  }
  return [...files.values()];
}
function completedRequiredFiles(previous, plan, projection) {
  const required = previous.workspace.required_untracked;
  if (projection?.completion_required_mode === undefined) return required;
  assert(projection.completion_required_mode === 'PLANNED_TARGETS_V1', 'unsupported completion required-file projection');
  return required.map(item => {
    const change = plan.find(target => target.root_ref === 'source_root' && target.path_ref === item.path_ref);
    return change ? { ...item, sha256: change.after_sha256 } : item;
  });
}
function checkJournal(journal, options, history) {
  assert(journal.protocol_version === 1 && journal.event_id === options.eventId && Array.isArray(journal.plan) && journal.plan.length > 0 && journal.plan.length <= 4, 'transaction journal mismatch');
  const renderVersion = Object.hasOwn(journal, 'current_render_version') ? journal.current_render_version : 1;
  assert([1, 2, 3, 4, 5, 9].includes(renderVersion), 'unsupported CURRENT render version');
  const previous = history.records.find(item => item.seal_digest === journal.previous_seal_digest);
  assert(previous, 'journal predecessor absent from immutable history');
  confirmed(options, previous);
  assert(JSON.stringify(journal.confirmation) === JSON.stringify(options.confirmation), 'journal confirmation changed');
  const intent = history.intents.find(item => item.transition_digest === journal.intent_digest);
  assert(intent && journal.intent_path === `handoff-transition.${intent.previous_sequence}.${intent.transition_digest}.json`, 'journal immutable intent evidence missing or changed');
  assert(intent.previous_seal_digest === previous.seal_digest && intent.previous_sequence === previous.seal_sequence && intent.previous_generation === previous.generation && intent.previous_writer_id === previous.writer_id && intent.next_generation === previous.generation + 1 && intent.next_writer_id === options.recipient.writerId && intent.event_id === options.eventId, 'journal intent target mismatch');
  if (intent.record_type === 'handoff-direct-transition-intent') assert(JSON.stringify(intent.authorization) === JSON.stringify(options.confirmation), 'journal direct intent confirmation mismatch');
  if (Object.hasOwn(intent, 'workspace_projection_sha256')) assert(journal.workspace_projection && byteDigest(Buffer.from(JSON.stringify(journal.workspace_projection))) === intent.workspace_projection_sha256, 'workspace projection immutable anchor mismatch');
  else assert(!Object.hasOwn(journal, 'workspace_projection'), 'unanchored workspace projection is not valid legacy evidence');
  const names = journal.plan.flatMap(item => item.names);
  assert(names.length === 4 && ['status_index', 'central_work_items', 'current_view', 'central_entry'].every(name => names.includes(name)), 'journal control write scope mismatch');
  for (const item of journal.plan) {
    const original = previous.sources[item.names[0]];
    assert(item.path_ref === original.path_ref && item.root_ref === (original.root_ref || 'source_root'), 'journal path does not match sealed source');
    assert(byteDigest(Buffer.from(item.before, 'base64')) === original.digest && item.before_sha256 === original.digest, 'journal old byte evidence mismatch');
    assert(byteDigest(Buffer.from(item.after, 'base64')) === item.after_sha256, 'journal new byte evidence mismatch');
    assert(Buffer.from(item.after, 'base64').equals(renderCurrent(Buffer.from(item.before, 'base64'), previous, options.recipient, renderVersion, options.eventId)), 'journal target bytes changed');
    for (const name of item.names) assert(resolveSource(previous.sources[name], options) === resolveSource(original, options), 'journal alias mismatch');
  }
  const draft = journal.draft;
  const amendment = journal.workspace_projection?.version === 3 ? journal.workspace_projection.amendment : undefined;
  assert(JSON.stringify(amendment) === JSON.stringify(options.workspaceAmendment), 'journal repair authorization changed');
  const effective = amendment ? validateWorkspaceAmendment(previous, options, false) : previous;
  if (Object.hasOwn(journal, 'workspace_projection')) {
    assert([2, 3].includes(journal.workspace_projection?.version), 'unsupported workspace projection version');
    for (const key of ['root_ref', 'inflight_scope']) assert(JSON.stringify(draft.workspace?.[key]) === JSON.stringify(effective.workspace?.[key]), `journal changed protected workspace ${key}`);
    assert(JSON.stringify(draft.workspace?.required_untracked) === JSON.stringify(completedRequiredFiles(effective, journal.plan, journal.workspace_projection)), 'journal changed protected workspace required_untracked');
  } else assert(JSON.stringify(draft?.workspace) === JSON.stringify(previous.workspace), 'journal changed protected workspace');
  for (const key of ['objective', 'prohibitions', 'rule_baseline', 'invalidation_conditions', 'runtime_acceptance_status', 'professional_acceptance_status']) assert(JSON.stringify(draft?.[key]) === JSON.stringify(effective[key]), `journal changed protected ${key}`);
  assert(draft?.schema_version === 4 && draft.generation === previous.generation + 1 && draft.writer_id === options.recipient.writerId && draft.event_id === options.eventId && draft.handoff_phase === 'TAKEOVER_COMPLETED' && draft.switch_status === 'COMPLETED' && draft.communications?.status === 'NONE', 'journal completion target mismatch');
  assert(Object.keys(draft.sources).sort().join(',') === Object.keys(previous.sources).sort().join(','), 'journal source set mismatch');
  for (const [name, source] of Object.entries(previous.sources)) {
    const target = draft.sources[name], change = journal.plan.find(item => item.names.includes(name));
    assert(target.path_ref === source.path_ref && target.root_ref === source.root_ref && target.owner === source.owner && target.digest === (change ? change.after_sha256 : source.digest), 'journal source evidence mismatch');
  }
  return previous;
}

// Read-only completion check used by the receiver's post-commit readback.
// This reuses the same immutable journal contract as takeover/recovery instead
// of treating a CURRENT marker alone as proof that the transaction completed.
export function verifyCompletedTakeoverJournal(journal, options, history) {
  assert(journal?.status === 'COMPLETED', 'TAKEOVER_INCOMPLETE: takeover journal is not completed');
  const previous = checkJournal(journal, options, history);
  const completed = history.records.find(record => record.event_id === journal.event_id);
  assert(completed?.handoff_phase === 'TAKEOVER_COMPLETED' && completed.switch_status === 'COMPLETED',
    'TAKEOVER_INCOMPLETE: takeover completion seal is missing');
  assert(completed.generation === previous.generation + 1 &&
    completed.writer_id === options.recipient.writerId &&
    completed.transition?.intent_digest === journal.intent_digest,
  'TAKEOVER_INCOMPLETE: takeover completion does not match the journal');
  if (journal.completed_seal_digest !== undefined) assert(journal.completed_seal_digest === completed.seal_digest, 'TAKEOVER_INCOMPLETE: saved completion digest differs from immutable history');
  const expected = { ...journal.draft, seal_sequence: completed.seal_sequence,
    previous_seal_digest: previous.seal_digest, transition: completed.transition, seal_digest: '' };
  expected.seal_digest = sealDigest(expected);
  assert(canonicalJson(expected) === canonicalJson(completed), 'TAKEOVER_INCOMPLETE: completed seal differs from the frozen journal draft');
  return completed;
}
export function recheckDependencies(journal, options, previous, authorityIntent = null) {
  const workflowRoot = options.workflowRoot || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../总指挥工作流/第二代总指挥的工作模式');
  const manifestPath = options.manifestPath || path.join(workflowRoot, '规则刷新manifest.json');
  const manifest = verifyRuleManifest(workflowRoot, manifestPath);
  assert(manifest.rule_version === journal.draft.rule_baseline.rule_version && byteDigest(fs.readFileSync(manifestPath)) === journal.draft.rule_baseline.manifest_sha256, 'RULE_REBASE_PENDING: rules changed during transaction');
  const errors = journal.workspace_projection ? (verifyTransactionWorkspace(journal, previous, options, authorityIntent), []) : verifyWorkspaceBaseline(options.sourceRoot, journal.draft.workspace, journal.draft.sources, { externalControlPlaneRoot: options.externalControlPlaneRoot, ruleBaseline: journal.draft.rule_baseline, workflowRepositoryRoot: path.resolve(workflowRoot, '../..') });
  assert(!errors.length, `workspace changed during transaction: ${errors.join('; ')}`);
  if (options.remoteRequired || journal.draft.remote.status === 'PASS') {
    let remote;
    try { remote = readLiveRemoteBaseline(options.sourceRoot, journal.draft.remote.default_ref); }
    catch (error) { throw new Error(`REMOTE_RECHECK_REQUIRED: ${error.message}`); }
    assert(remote.head === journal.draft.remote.head, 'remote changed during transaction');
  }
}
function commitJournal(journal, paths, options) {
  assert(['PREPARED', 'COMPLETED'].includes(journal.status), 'withdrawn transaction cannot resume dispatch or forward recovery');
  const history = readChain(options.sealDirectory), previous = checkJournal(journal, options, history);
  assert(!history.errors.length, `seal history invalid: ${history.errors.join('; ')}`);
  // A reproducible legacy transformation may still describe inconsistent
  // current identity. Refuse forward writes, while exact rollback stays usable.
  for (const item of journal.plan) assertRenderedCurrentIdentity(Buffer.from(item.after, 'base64'), options.recipient, previous.generation + 1, item.names.includes('status_index'));
  // First inspect ALL files. Recovery never overwrites a third kind of bytes.
  for (const item of journal.plan) {
    const actual = byteDigest(fs.readFileSync(resolveSource(item, options)));
    assert([item.before_sha256, item.after_sha256].includes(actual), 'control byte conflict during recovery');
  }
  recheckDependencies(journal, options, previous);
  const committed = history.records.find(record => record.event_id === journal.event_id);
  if (committed) assert(committed.generation === previous.generation + 1 && committed.writer_id === options.recipient.writerId && committed.previous_seal_digest === previous.seal_digest && committed.transition?.intent_digest === journal.intent_digest, 'completed event conflicts with journal');
  else assert(history.latest === undefined || history.records.at(-1)?.seal_digest === previous.seal_digest, 'predecessor changed during transaction');
  for (let index = 0; index < journal.plan.length; index++) {
    const item = journal.plan[index], file = resolveSource(item, options);
    const actual = byteDigest(fs.readFileSync(file));
    assert([item.before_sha256, item.after_sha256].includes(actual), 'control bytes changed before write');
    if (actual === item.before_sha256) writeAtomic(file, Buffer.from(item.after, 'base64'));
    options.fault?.(`after-write-${index}`);
  }
  recheckDependencies(journal, options, previous);
  if (journal.workspace_projection) {
    const effective = journal.workspace_projection.version === 3 ? validateWorkspaceAmendment(previous, options, false) : previous;
    const workspace = { ...effective.workspace,
      ...readGitWorkspaceBaseline(options.sourceRoot, effective.workspace.required_untracked?.map(item => item.path_ref) ?? [], effective.workspace.inflight_scope ?? null),
      required_untracked: completedRequiredFiles(effective, journal.plan, journal.workspace_projection) };
    recheckDependencies(journal, options, previous);
    if (committed) assert(JSON.stringify(committed.workspace) === JSON.stringify(workspace), 'completed workspace conflicts with transaction evidence');
    journal.draft.workspace = workspace;
    writeJournal(paths.journal, journal);
  }
  options.fault?.('before-seal');
  if (!committed) appendSeal(options.sealDirectory, journal.draft, { ...options, expectedPreviousDigest: previous.seal_digest, transitionTicket: journal.intent_path ? path.join(options.sealDirectory, journal.intent_path) : undefined });
  options.fault?.('after-seal');
  const live = verifyChain(options.sealDirectory, options);
  assert(live.status === 'PASS' && live.control_status === 'READY' && live.latest.event_id === journal.event_id, `completed readback failed: ${live.errors.join('; ')}`);
  journal.status = 'COMPLETED'; journal.completed_seal_digest = live.latest.seal_digest; journal.completed_at = new Date().toISOString(); writeJournal(paths.journal, journal);
  return { status: 'COMPLETED', generation: live.latest.generation, writer_id: live.latest.writer_id, restrictions: live.latest.restrictions || [], old_authorization_inherited: false };
}
export function takeoverHandoff(options) {
  const history = readChain(options.sealDirectory);
  assert(!history.errors.length, `candidate history invalid: ${history.errors.join('; ')}`);
  const latest = history.records.at(-1); assert(latest, 'candidate material missing');
  assert(!history.transition_withdrawals.some(item => item.previous_seal_digest === latest.seal_digest),
    'STOPPED_MATERIAL_RECOVERY_REQUIRED: ordinary withdrawal requires a new restricted receiver event, not an old confirmation or intent');
  privateControlStorage(latest, options);
  if (latest.handoff_phase === 'CURRENT_ATTESTATION' && latest.event_id === `${options.eventId}:receiver-adoption`) {
    assertCompletedReceiverIdentity(history, options);
    return attachReceiverAdoption({ status: 'COMPLETED', generation: latest.generation, writer_id: latest.writer_id, restrictions: latest.restrictions || [], old_authorization_inherited: false }, options);
  }
  if (latest.event_id === options.eventId && latest.handoff_phase === 'TAKEOVER_COMPLETED') {
    const previous = history.records.at(-2); confirmed(options, previous);
    const result = withControlLock(latest, options, paths => {
      assertControlReady(latest, options);
      const journal = JSON.parse(fs.readFileSync(paths.journal, 'utf8'));
      verifyCompletedTakeoverJournal(journal, options, history);
      const identity = verifyControlIdentity(latest, options);
      assert(identity.status === 'PASS' && identity.identity.platform_task_id === options.recipient.platformTaskId, 'completed takeover receiver identity changed');
      // Receiver adoption checks its frozen before/after state before reading
      // live source digests, so its own interrupted writes remain recoverable.
      return { status: 'COMPLETED', generation: latest.generation, writer_id: latest.writer_id, restrictions: latest.restrictions || [], old_authorization_inherited: false };
    });
    return attachReceiverAdoption(result, options);
  }
  confirmed(options, latest);
  assert(latest.workspace.worktree_fingerprint?.algorithm !== 'git-diff-binary+untracked-content-sha256-v1', 'WORKSPACE_REBASE_REQUIRED: collect an index-bound baseline before changing authority');
  const result = withControlLock(latest, options, paths => {
    assertControlReady(latest, options);
    const result = verifyHandoffCandidate({ ...options, nextGeneration: latest.generation + 1, nextWriterId: options.recipient.writerId, eventId: options.eventId });
    assert(['READY', 'READY_WITH_RESTRICTIONS'].includes(result.status) && !result.errors.length, `candidate verification failed: ${result.errors.join('; ')}`);
    const plan = buildControlPlan(latest, options);
    const preview = structuredClone(latest);
    Object.assign(preview, { generation: latest.generation + 1, writer_id: options.recipient.writerId, event_id: options.eventId });
    for (const item of plan) for (const name of item.names) preview.sources[name].digest = item.after_sha256;
    if (!history.pending_intents.length) {
      assert(options.adoption === undefined, 'receiver readiness: explicit adoption is only supported for a frozen or completed event; new takeover requires automatic binding');
      preflightReceiverAdoption(options, preview, plan);
    }
    let workspaceProjection = { ...captureTransactionWorkspace(latest, plan, options), completion_required_mode: 'PLANNED_TARGETS_V1' };
    let intent;
    if (history.pending_intents.length) {
      assert(history.pending_intents.length === 1 && result.rotation.status === 'MATCHED', 'existing pending intent target mismatch');
      intent = history.pending_intents[0];
      if (intent.record_type === 'handoff-direct-transition-intent') assert(JSON.stringify(intent.authorization) === JSON.stringify(options.confirmation), 'pending direct confirmation mismatch');
      if (Object.hasOwn(intent, 'workspace_projection_sha256')) {
        if (byteDigest(Buffer.from(JSON.stringify(workspaceProjection))) !== intent.workspace_projection_sha256) {
          const legacy = { ...workspaceProjection };
          delete legacy.completion_required_mode;
          assert(byteDigest(Buffer.from(JSON.stringify(legacy))) === intent.workspace_projection_sha256, 'pending workspace projection immutable anchor mismatch');
          workspaceProjection = legacy;
        }
      }
      else workspaceProjection = undefined; // Preserve old intent bytes and strict old recovery semantics.
    } else intent = prepareDirectTransition(options.sealDirectory, { ...options, expectedPreviousDigest: latest.seal_digest, workspace_projection_sha256: byteDigest(Buffer.from(JSON.stringify(workspaceProjection))) }).intent;
    const stamp = new Date().toISOString();
    const draft = structuredClone(validateWorkspaceAmendment(latest, options));
    draft.workspace.required_untracked = completedRequiredFiles(draft, plan, workspaceProjection);
    delete draft.authority_recovery;
    Object.assign(draft, { schema_version: 4, generation: latest.generation + 1, writer_id: options.recipient.writerId, old_writer_status: options.confirmation.old_writer_status, event_id: options.eventId, fact_cutoff: stamp, sealed_at: stamp, switch_status: 'COMPLETED', handoff_phase: 'TAKEOVER_COMPLETED', candidate_verification_status: result.status === 'READY' ? 'PASS' : 'PASS_WITH_RESTRICTIONS', control_handoff_confidence: 'HIGH', communications: { status: 'NONE' }, restrictions: result.remote.status === 'UNKNOWN' ? ['REMOTE_UNOBSERVED'] : [], remote: { ...draft.remote, status: result.remote.status, head: result.remote.head || null, observed_at: result.remote.observed_at || null }, transition: null, migration: null, seal_digest: '' });
    for (const item of plan) for (const name of item.names) { draft.sources[name].digest = item.after_sha256; draft.sources[name].fact_cutoff = stamp; }
    const journal = { protocol_version: 1, current_render_version: 9, ...(workspaceProjection ? { workspace_projection: workspaceProjection } : {}), status: 'PREPARED', event_id: options.eventId, previous_seal_digest: latest.seal_digest, confirmation: structuredClone(options.confirmation), intent_digest: intent.transition_digest, intent_path: `handoff-transition.${intent.previous_sequence}.${intent.transition_digest}.json`, plan, draft, prepared_at: stamp };
    // Durable evidence precedes the first central file mutation.
    writeJournal(paths.journal, journal); options.fault?.('after-journal');
    return withControlTransaction(latest, options, () => commitJournal(journal, paths, options));
  });
  return attachReceiverAdoption(result, options);
}
export function recoverTakeover(options) {
  const history = readChain(options.sealDirectory), latest = history.records.at(-1); assert(latest, 'recovery material missing');
  assert(!history.transition_withdrawals.some(item => item.event_id === `${options.eventId}:withdrawal`),
    'withdrawn transaction cannot resume dispatch or forward recovery');
  privateControlStorage(latest, options);
  if (latest.handoff_phase === 'CURRENT_ATTESTATION' && latest.event_id === `${options.eventId}:receiver-adoption`) {
    assertCompletedReceiverIdentity(history, options);
    return attachReceiverAdoption({ status: 'COMPLETED', generation: latest.generation, writer_id: latest.writer_id, restrictions: latest.restrictions || [], old_authorization_inherited: false }, options);
  }
  const result = withControlTransaction(latest, options, paths => {
    const journal = JSON.parse(fs.readFileSync(paths.journal, 'utf8'));
    return commitJournal(journal, paths, options);
  });
  return attachReceiverAdoption(result, options);
}

// A failed transaction may be safely withdrawn before its immutable completion
// seal exists. Withdrawal preserves the stopped state; it never revives dispatch.
export function rollbackTakeover(options) {
  const initial = readChain(options.sealDirectory), latest = initial.records.at(-1);
  assert(latest && !initial.errors.length, 'rollback history invalid or missing');
  privateControlStorage(latest, options);
  return withControlTransaction(latest, options, paths => {
    const history = readChain(options.sealDirectory);
    assert(!history.errors.length, 'rollback history changed or invalid');
    const withdrawal = history.transition_withdrawals.find(item => item.event_id === `${options.eventId}:withdrawal`);
    const bytes = fs.existsSync(paths.journal) ? fs.readFileSync(paths.journal)
      : withdrawal ? Buffer.from(withdrawal.journal, 'base64') : null;
    assert(bytes, 'rollback journal missing; preserve evidence');
    if (withdrawal) assert(byteDigest(bytes) === withdrawal.journal_sha256, 'rollback journal changed after immutable withdrawal');
    const journal = JSON.parse(bytes);
    const previous = checkJournal(journal, options, history);
    assert(history.records.at(-1).seal_digest === previous.seal_digest && !history.records.some(record => record.event_id === journal.event_id), 'rollback forbidden after completion seal or another chain event');
    for (const item of journal.plan) {
      const actual = byteDigest(fs.readFileSync(resolveSource(item, options)));
      assert([item.before_sha256, item.after_sha256].includes(actual), 'control byte conflict during rollback');
    }
    // New rule/workspace evidence may invalidate forward recovery; it does not
    // authorize altering any bytes beyond this exact, previously recorded plan.
    if (withdrawal) {
      assert(journal.plan.every(item => byteDigest(fs.readFileSync(resolveSource(item, options))) === item.before_sha256), 'withdrawal control bytes changed');
      return { status: 'ROLLED_BACK_STOPPED', dispatch_allowed: false, writes: 0, withdrawal_digest: withdrawal.withdrawal_digest };
    }
    let writes = 0;
    if (journal.status !== 'ROLLED_BACK_STOPPED') {
      journal.status = 'ROLLING_BACK_STOPPED'; writeJournal(paths.journal, journal); writes++;
    }
    for (const [index, item] of journal.plan.entries()) {
      const file = resolveSource(item, options), actual = byteDigest(fs.readFileSync(file));
      assert([item.before_sha256, item.after_sha256].includes(actual), 'control bytes changed before rollback');
      if (actual === item.after_sha256) { writeAtomic(file, Buffer.from(item.before, 'base64')); writes++; }
      options.fault?.(`after-rollback-write-${index}`);
    }
    assert(journal.plan.every(item => byteDigest(fs.readFileSync(resolveSource(item, options))) === item.before_sha256), 'rollback readback failed');
    if (journal.status !== 'ROLLED_BACK_STOPPED') {
      journal.status = 'ROLLED_BACK_STOPPED'; journal.rolled_back_at = new Date().toISOString(); writeJournal(paths.journal, journal); writes++;
    }
    options.fault?.('after-rollback-journal');
    const settled = withdrawTransition(options.sealDirectory, journal, options);
    options.fault?.('after-withdrawal');
    const readback = readChain(options.sealDirectory);
    assert(!readback.errors.length && !readback.pending_intents.some(item => item.transition_digest === journal.intent_digest), 'ordinary withdrawal settlement readback failed');
    return { status: 'ROLLED_BACK_STOPPED', dispatch_allowed: false, writes: writes + 1,
      withdrawal_digest: settled.record.withdrawal_digest,
      next: '双方保持停止；原意图与日志已保全结算。取得撤回后的直接确认和完整当前观察后，用新事件执行STOPPED_MATERIAL_TAKEOVER，不恢复旧事件或旧调度。' };
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [mode, configPath] = process.argv.slice(2);
  try {
    assert(['commit', 'recover', 'rollback'].includes(mode) && configPath, 'usage: node Takeover-Handoff.mjs commit|recover|rollback <receiving-agent-config.json>');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8')), base = path.dirname(path.resolve(configPath));
    for (const name of ['sourceRoot', 'externalControlPlaneRoot', 'sealDirectory', 'workflowRoot', 'manifestPath']) if (config[name]) config[name] = path.resolve(base, config[name]);
    const action = mode === 'recover' ? recoverTakeover : mode === 'rollback' ? rollbackTakeover : takeoverHandoff;
    const result = action(config);
    console.log(JSON.stringify(result, null, 2));
    if (result.receiver_adoption?.status === 'BLOCKED') process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
