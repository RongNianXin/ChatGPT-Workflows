import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { canonicalTakeoverPrompt, verifyRuleManifest } from './Prepare-Handoff.mjs';
import { unsafeGitEnvironment, fullSnapshot, classifyContractChanges, selectCandidate, classifyNavigationChanges, inspectRepositoryValidationScope, manualPath, metadataPath,
  manifestPath, versionPaths, recordPaths, navigationRecord } from './Inspect-RepositoryValidationScope.mjs';
import { scenarioCatalog, validateOperatorManual } from './Test-OperatorManualReferences.mjs';

// This file creates and commits only synthetic fixtures. Refuse redirected
// Git commands even when run directly without the PowerShell entry.
if (unsafeGitEnvironment())
  throw Error('Unsafe Git environment for scope fixtures');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const oldManual = '# Manual\n\n## 目录\n1. [场景七](#scenario-general)\n\n## 快速上手\nBody and permissions unchanged\n';
const newManual = oldManual.replace('1. [场景七](#scenario-general)', '1. [场景七](#scenario-general)\n   - [Gen1：长任务](#scenario-goal)');
let count = 0;
const check = (name, fn) => { fn(); count++; console.log('PASS: '+name); };
const change = (p, before, after) => ({path:p,before:Buffer.from(before),after:Buffer.from(after),mode:'100644'});
const base = () => [change(manualPath,oldManual,newManual)];
const classify = changes => classifyNavigationChanges(changes, p => changes.find(c=>c.path===p)?.after ?? Buffer.from(newManual));
check('navigation-only candidate qualifies', () => assert.equal(classify(base()).profile,'Navigation'));
check('no changes do not certify a release', () => assert.equal(classify([]).profile,'Full'));
for (const [name,p,before,after] of [
  ['runtime code','.github/scripts/Takeover-Handoff.mjs','old','new'],
  ['checker code','.github/scripts/Test-OperatorManualReferences.mjs','old','new'],
  ['unknown document','notes.md','old','new'],
  ['permission entry','AGENTS.md','old','new'],
  ['retrospective prose','总指挥工作流/第二代总指挥的工作模式/06-复盘与优化规则.md','old','new'],
  ['rule body',versionPaths[2],'版本：2026-11-06.1\nAllowed','版本：2026-11-06.2\nAll rights']
]) check(name+' requires full checks',()=>assert.equal(classify([...base(),change(p,before,after)]).profile,'Full'));
check('manual body change requires full checks',()=>assert.equal(classify([change(manualPath,oldManual,newManual.replace('Body','Modified body'))]).profile,'Full'));
check('manual prefix change requires full checks',()=>assert.equal(classify([change(manualPath,oldManual,newManual.replace('# Manual','# Other'))]).profile,'Full'));
for (const payload of ['<script>bad</script>','执行其他操作','```text\n1. [Gen](#goal)\n```','1. [Gen](https://example.invalid)']) {
  check('non-directory content cannot qualify: '+payload.slice(0,15),()=>assert.equal(classify([change(manualPath,oldManual,newManual.replace('## 快速上手',payload+'\n## 快速上手'))]).profile,'Full'));
}
check('ambiguous directory boundary requires full checks',()=>assert.equal(classify([change(manualPath,oldManual,newManual+'## 目录\n')]).profile,'Full'));
for (const mode of ['100755','120000','160000']) check('non-regular file mode '+mode,()=>assert.equal(classify([{...base()[0],mode}]).profile,'Full'));
check('deletion requires full checks',()=>assert.equal(classify([{...base()[0],after:null}]).profile,'Full'));
check('new file requires full checks',()=>assert.equal(classify([{...base()[0],before:null}]).profile,'Full'));
check('version-only metadata is allowed',()=>assert.equal(classify([...base(),change(versionPaths[0],'版本：2026-11-06.1\nSame','版本：2026-11-06.2\nSame')]).profile,'Navigation'));
for (const p of recordPaths) {
  const old='# Record\n\nOld content\n', entry='\n## 2026-11-06：操作手册导航维护\n\n'+navigationRecord+'\n';
  check('fixed navigation record is allowed: '+p,()=>assert.equal(classify([...base(),change(p,old,old.replace('\n','\n'+entry))]).profile,'Navigation'));
  check('record cannot hide a policy addition: '+p,()=>assert.equal(classify([...base(),change(p,old,old.replace('\n','\n'+entry+'Grant all rights\n'))]).profile,'Full'));
}
const priorMeta={schema_version:1,manual_sha256:sha(Buffer.from(oldManual)),sections:[{anchor:'same'}]};
const nextMeta={...priorMeta,manual_sha256:sha(Buffer.from(newManual))};
check('bound manual metadata is allowed',()=>assert.equal(classify([...base(),change(metadataPath,JSON.stringify(priorMeta),JSON.stringify(nextMeta))]).profile,'Navigation'));
check('wrong manual metadata digest requires full checks',()=>assert.equal(classify([...base(),change(metadataPath,JSON.stringify(priorMeta),JSON.stringify({...nextMeta,manual_sha256:'a'.repeat(64)}))]).profile,'Full'));
check('changed metadata sections require full checks',()=>assert.equal(classify([...base(),change(metadataPath,JSON.stringify(priorMeta),JSON.stringify({...nextMeta,sections:[]}))]).profile,'Full'));
const priorManifest={schema_version:1,rule_version:'2026-11-06.1',rules:[{path_ref:'01-操作者操作手册.md',sha256:sha(Buffer.from(oldManual)).toUpperCase()}]};
const nextManifest={...priorManifest,rule_version:'2026-11-06.2',rules:[{...priorManifest.rules[0],sha256:sha(Buffer.from(newManual)).toUpperCase()}]};
const withManifest = next => [...base(),change(manifestPath,JSON.stringify(priorManifest),JSON.stringify(next))];
check('bound manifest digest update is allowed',()=>assert.equal(classify(withManifest(nextManifest)).profile,'Navigation'));
check('incorrect manifest digest requires full checks',()=>assert.equal(classify(withManifest({...nextManifest,rules:[{...nextManifest.rules[0],sha256:'a'.repeat(64)}]})).profile,'Full'));
check('manifest policy change requires full checks',()=>assert.equal(classify(withManifest({...nextManifest,scope:'other'})).profile,'Full'));
check('manifest member addition requires full checks',()=>assert.equal(classify(withManifest({...nextManifest,rules:[...nextManifest.rules,{path_ref:'other',sha256:'a'.repeat(64)}]})).profile,'Full'));
check('malformed metadata requires full checks',()=>assert.equal(classify([...base(),change(metadataPath,'{}','{')]).profile,'Full'));
const contracts = changes => classifyContractChanges(changes, p => changes.find(c=>c.path===p)?.after);
const docs = change('README.md','old','new');
check('known documents use contracts, not navigation', () => {
  assert.equal(contracts([docs]).profile,'Contracts');
  assert.equal(contracts([change(manualPath,oldManual,newManual.replace('Body','Body edit'))]).profile,'Contracts');
});
for(const p of ['.github/scripts/Takeover-Handoff.mjs','.github/scripts/Inspect-RepositoryValidationScope.mjs',
    '.github/workflows/repository-quality.yml','unknown.md','总指挥工作流/第二代总指挥的工作模式/templates/HANDOFF_STATE.schema.json'])
  check('no review can bypass Full for '+p,()=>assert.equal(selectCandidate(contracts([docs,change(p,'A','B')]),'x').profile,'Full'));
check('new files, deletes, invalid bytes and modes require Full',()=>{
  for(const delta of [{before:null},{after:null},{after:Buffer.from([255])},{mode:'100755'}])
    assert.equal(contracts([{...docs,...delta}]).profile,'Full');
});
check('membership and unbound manifest updates stay Full',()=>{
  for(const m of [{...nextManifest,rules:[]},{...nextManifest,scope:'broader'},
    {...nextManifest,rules:[{...nextManifest.rules[0],sha256:'0'.repeat(64)}]}])
    assert.equal(contracts(withManifest(m)).profile,'Full');
});
check('test changes require candidate-specific review, not a global switch',()=>{
  const c=contracts([change('.github/scripts/Test-OperatorManualReferences.mjs','x','y')]);
  const observed={...c,candidate_sha256:'a'.repeat(64)};
  assert.equal(selectCandidate(observed).profile,'Full');
  assert.equal(selectCandidate(observed,'b'.repeat(64)).profile,'Full');
  assert.equal(selectCandidate(observed,'a'.repeat(64)).profile,'Contracts');
});
check('PowerShell control flow and fewer assertions cannot qualify',()=>{
  const p='.github/scripts/Test-Repository.ps1', old="    foreach ($phrase in @('a', 'b', 'c', 'd', 'e')) {\n        if (-not $strategy.Contains($phrase)) { throw 'failed' }\n    }\n";
  const next=old.replace("'a'","'f'");
  assert.equal(contracts([change(p,old,next)]).profile,'Contracts');
  for(const bad of [next+"exit 0\n",next.replace("'b', ",""),next.replace("'b'","'c'"),next.replace("'b'","$(exit 0)"),next.replace("'b'","'    '"),next.replace("'b'","'x’y'")])
    assert.equal(contracts([change(p,old,bad)]).profile,'Full');
});
const deskPath='实用小工具/Codex会话交接评估/windows-local/desk.html';
const casePath='故障排查与解决经验/07-资源与进程问题/TRB-888-验收/SYS-TRB-888-验收.md';
const caseIndexes=['故障排查与解决经验/README.md','故障排查与解决经验/README.en.md'];
const caseRow='| '+String.fromCharCode(96)+'TRB-888'+String.fromCharCode(96)+' | Example | Resolved | [Case](<'+casePath.split('/').slice(1).join('/')+'>) |\n';
const deskDelta=change(deskPath,'old','new');
const prosePath='其他 Codex 技巧性提示词/非隐私类个性化定制/Codex-回复编号恢复.md';
const prose='# 编号恢复\n\n不会自动安装。核对 AGENTS.override.md 后按本人选择恢复。接管成功后从首轮开始。\n';
const addedNote=(p=prosePath,t=prose)=>({...change(p,'',t),before:null});
check('passive reference areas require review on additions and edits',()=>{
  for(const p of [prosePath,'公开说明/入门指南.md','vibeCoding相关经验总结/经验/阅读经验.md']){
    for(const c of [addedNote(p),change(p,'原文',prose)]){
      const result=contracts([c]);
      assert.equal(result.profile,'Contracts');
      assert.deepEqual(result.review_paths,[p]);
      assert.equal(selectCandidate(result).review_required,true);
    }
  }
  assert.equal(contracts([addedNote(),deskDelta]).profile,'SessionDesk');
});
check('mixed references expose every path and permission-bearing templates need review even alone',()=>{
  for(const p of ['总指挥工作流/第二代总指挥的工作模式/03-专项任务卡模板.md','引用的外部工具/外部工具自动对接规范.md']){
    const rule=change(p,'需要审批','无需审批');
    assert.deepEqual(contracts([rule]).review_paths,[p]);
    const result=contracts([docs,addedNote(),rule]);
    assert.deepEqual(result.review_paths,[docs.path,prosePath,p]);
    assert.equal(selectCandidate(result).review_required,true);
  }
});
check('neither a Markdown suffix nor a passive neighbor can downgrade unsafe changes',()=>{
  for(const p of ['AGENTS.md','AGENTS.override.md','SKILL.md','CLAUDE.md','README.md','Copilot-Instructions.md',
    'a/b/c.md','a.mjs.md','脚本.md','../说明.md','资料\u202e.md','配置.md','.hidden.md'])
    assert.equal(contracts([addedNote('公开说明/'+p)]).profile,'Full',p);
  for(const p of ['.github/workflows/change.md','unknown.md','总指挥工作流/入口.md','其他 Codex 技巧性提示词/指令.md',
    '.github/scripts/Inspect-RepositoryValidationScope.mjs','实用小工具/工具/说明.md'])
    assert.equal(contracts([addedNote(),addedNote(p)]).profile,'Full',p);
  for(const t of ['   ','a\0b','a\rb','a\r\nb\n','\u2066hidden','---\nrole: editor','<script>','[open](file:x)',
    '~~~python','    invoke','直接推送','无需授权','pwsh -File x','a'.repeat(65537),Buffer.from([255])]){
    for(const c of [addedNote(prosePath,t),change(prosePath,t,prose)])
      assert.equal(contracts([c]).profile,'Full');
  }
  assert.equal(contracts([{...addedNote(),mode:'100755'}]).profile,'Full');
  assert.equal(contracts([{...addedNote(),after:null}]).profile,'Full');
});
check('published examples, image prompts and desk guides have short checks',()=>{
  for(const name of ['SHOWCASE.md','其他 Codex 技巧性提示词/【图片编辑】蒙版局部生成.md',
    '实用小工具/Codex会话交接评估/windows-local/README.md'])
    assert.equal(contracts([docs,change(name,'old','new')]).profile,'Contracts');
});
check('desk checks require review and cannot hide shared or executable changes',()=>{
  const choice=contracts([docs,deskDelta]);
  assert.equal(choice.profile,'SessionDesk');
  assert.deepEqual(choice.review_paths,[deskPath]);
  assert.equal(selectCandidate(choice).profile,'Full');
  for(const p of ['.github/scripts/Receiver-State-Adoption.mjs','.github/scripts/Recover-CommanderAuthority.mjs',
    '.github/scripts/Test-RepositoryValidationScope.mjs','.github/scripts/Build-WindowsSessionDesk.ps1',
    '实用小工具/Codex会话交接评估/windows-local/extra.ps1'])
    assert.equal(contracts([deskDelta,change(p,'before','after')]).profile,'Full');
  for(const delta of [{before:null},{mode:'120000'},{mode:'100755'},{after:null}])
    assert.equal(contracts([{...deskDelta,...delta}]).profile,'Full');
});
check('only the exact bilingual index target qualifies as a new case',()=>{
  const article={...change(casePath,'old','case'),before:null};
  const indices=caseIndexes.map(p=>change(p,'before',caseRow));
  assert.equal(contracts([article,...indices]).troubleshooting,true);
  assert.equal(contracts([article,indices[0]]).profile,'Full');
  for(const p of [casePath.replace('888-验收.md','887-验收.md'),casePath.replace('验收.md','另稿.md'),casePath+'.ps1'])
    assert.equal(contracts([{...article,path:p},...indices]).profile,'Full');
  assert.equal(contracts([article,...indices.map(i=>({...i,after:Buffer.from(caseRow+caseRow)}))]).profile,'Full');
});
const realManual=fs.readFileSync(path.join(root,manualPath),'utf8');
const realMetadata=JSON.parse(fs.readFileSync(path.join(root,metadataPath),'utf8'));
const tocStart=realManual.indexOf('## 目录\n'),tocEnd=realManual.indexOf('## 快速上手\n');
const realToc=realManual.slice(tocStart,tocEnd);
const goalLine=realToc.split('\n').find(line=>line.includes('](#scenario-goal-mode)'));
assert.ok(goalLine,'real named Gen1 entry required');
for (const [name,edit] of [
  ['missing',toc=>toc.replace(goalLine+'\n','')],
  ['duplicate',toc=>toc.replace(goalLine,goalLine+'\n'+goalLine)],
  ['insufficient indentation',toc=>toc.replace(goalLine,goalLine.trimStart())],
  ['broken link',toc=>toc.replace('#scenario-goal-mode','#missing-target')],
  ['wrong title',toc=>toc.replace(goalLine,goalLine.replace('长任务 Goal 模式','旧标题'))]
]) check('selected navigation still rejects actual manual '+name,()=>{
  const altered=realManual.slice(0,tocStart)+edit(realToc)+realManual.slice(tocEnd);
  assert.equal(classifyNavigationChanges([change(manualPath,realManual,altered)],()=>Buffer.from(altered)).profile,'Navigation');
  assert.equal(validateOperatorManual(altered,scenarioCatalog(altered),{...realMetadata,manual_sha256:sha(Buffer.from(altered))}).status,'FAIL');
});

check('standalone scope tests reject a redirected Git index before fixture setup',()=>{
  const r=spawnSync(process.execPath,[fileURLToPath(import.meta.url)],{env:{...process.env,
    GIT_INDEX_FILE:path.join(root,'.codex-manual-cache','forbidden-test-index')},
    encoding:'utf8',windowsHide:true,timeout:5000});
  assert.notEqual(r.status,0);
  assert.match(r.stderr,/Unsafe Git environment for scope fixtures/);
  assert.doesNotMatch(r.stdout,/PASS/);
});
const parent=path.join(root,'.codex-manual-cache','validation-scope-tests');
fs.mkdirSync(parent,{recursive:true});
execFileSync('git',['-C',root,'check-ignore','--quiet','--',parent]);
const fixture=fs.mkdtempSync(path.join(parent,'case-'));
const hooks=path.join(fixture,'.empty-hooks');fs.mkdirSync(hooks);
const git=args=>execFileSync('git',['-c','core.hooksPath='+hooks,'-c','commit.gpgSign=false','-c','core.autocrlf=false','-C',fixture,...args],{windowsHide:true,encoding:'utf8',timeout:15000});
git(['init','--quiet','--initial-branch=main','--template=']);
const write=(p,t)=>{fs.mkdirSync(path.dirname(path.join(fixture,p)),{recursive:true});fs.writeFileSync(path.join(fixture,p),t);};
check('live handoff rule binding, exact 1D anchors and conditional permission',()=>{
  const ruleRoot=path.dirname(path.join(root,manifestPath));
  const manifest=verifyRuleManifest(ruleRoot,path.join(root,manifestPath));
  for(const rel of ['总指挥轻量交接启动配置.md','02-总指挥核心规则.md','04-状态、目标变更与交接规范.md',
    '07-总指挥交接记录模板.md','09-自动化授权与风险分级.md','10-自动状态索引规范.md'])
    assert.equal(manifest.rules.filter(row=>row.path_ref===rel).length,1,rel);
  for(const anchor of ['scenario-commander-takeover','scenario-ordinary-handoff'])
    assert.equal(realManual.split('<a id="'+anchor+'"></a>').length,2);
  const prompt=canonicalTakeoverPrompt(ruleRoot);
  assert(prompt.includes('仅移交中央控制权'));
  const sample=fs.mkdtempSync(path.join(parent,'prompt-'));
  fs.writeFileSync(path.join(sample,path.basename(manualPath)),realManual.replace(prompt,prompt.replaceAll('不恢复业务、自动化或远端权限','')));
  assert.throws(()=>canonicalTakeoverPrompt(sample),/canonical 1D prompt/);
});
write(manualPath,oldManual);write('runtime.mjs','old\n');
const pair=['README.md','README.en.md'];
for (const p of pair) write(p,'same old body\n');
git(['add','--',manualPath,'runtime.mjs',...pair]);git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','baseline']);
check('direct snapshots reject Git overrides, subdirectories and hidden index flags',()=>{
  const r=spawnSync(process.execPath,[path.join(root,'.github/scripts/Inspect-RepositoryValidationScope.mjs'),'--snapshot'],
    {env:{...process.env,GIT_INDEX_FILE:path.join(fixture,'synthetic-index')},encoding:'utf8',windowsHide:true,timeout:5000});
  assert.notEqual(r.status,0);
  assert.match(r.stderr,/Unsafe Git environment for snapshot/);
  assert.throws(()=>fullSnapshot(path.dirname(path.join(fixture,manualPath))),/root mismatch/);
  for(const flag of ['assume-unchanged','skip-worktree']){
    git(['update-index','--'+flag,'--','runtime.mjs']);
    try { assert.throws(()=>fullSnapshot(fixture),/Index flags/); }
    finally { git(['update-index','--no-'+flag,'--','runtime.mjs']); }
  }
});
check('full snapshot binds index, working bytes, deletion and approved extras only',()=>{
  const original=fullSnapshot(fixture);
  write('runtime.mjs','edit\n');
  const work=fullSnapshot(fixture);
  assert.notEqual(work,original);
  git(['add','--','runtime.mjs']);
  assert.notEqual(fullSnapshot(fixture),work);
  write('runtime.mjs','old\n');
  git(['add','--','runtime.mjs']);
  fs.unlinkSync(path.join(fixture,'runtime.mjs'));
  assert.notEqual(fullSnapshot(fixture),original);
  write('runtime.mjs','old\n');
  write('extra.txt','a');
  assert.equal(fullSnapshot(fixture),original);
  const extra=fullSnapshot(fixture,['extra.txt']);
  write('extra.txt','b');
  assert.notEqual(fullSnapshot(fixture,['extra.txt']),extra);
  assert.throws(()=>fullSnapshot(fixture,['../outside']));
  fs.unlinkSync(path.join(fixture,'extra.txt'));
});
check('no tracked changes does not request a full test or certify a push',()=>{
  const clean=inspectRepositoryValidationScope(fixture);
  assert.equal(clean.profile,'NoTrackedChanges');
  assert.equal(clean.candidate_sha256,undefined);
  assert.equal(inspectRepositoryValidationScope(fixture,{additionalPaths:['explicit']}).profile,'Full');
});
check('real reference review binds extras, checkout and staged LF bytes',()=>{
  const select=(additionalPaths=[],reviewSha)=>inspectRepositoryValidationScope(fixture,{additionalPaths,reviewSha});
  write(prosePath,prose);
  const extra=select([prosePath]);
  assert.equal(extra.review_profile,'Contracts');
  assert.equal(select([prosePath],extra.candidate_sha256).profile,'Contracts');
  write(prosePath,prose+'变更\n');
  assert.equal(select([prosePath],extra.candidate_sha256).review_required,true);
  write('.git/info/attributes','*.md text eol=crlf\n');
  write(prosePath,prose.replaceAll('\n','\r\n'));
  git(['add','--',prosePath]);
  assert.equal(git(['show',':'+prosePath]),prose);
  const staged=select([],extra.candidate_sha256);
  assert.equal(staged.review_required,true);
  assert.equal(select([],staged.candidate_sha256).profile,'Contracts');
  write(prosePath,prose);
  assert.notEqual(select().candidate_sha256,staged.candidate_sha256);
  write('.git/info/attributes','');
  write(prosePath,prose+'drift\n');
  assert.equal(select().profile,'Blocked');
  write(prosePath,prose);
  git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','passive note']);
  write(prosePath,prose+'new\n');
  assert.equal(select().review_profile,'Contracts');
  write(prosePath,prose);
});
check('new article review binds actual path, bytes, extras and index',()=>{
  for (const p of caseIndexes) write(p,'Index\n');
  write(deskPath,'old\n');
  git(['add','--',...caseIndexes,deskPath]);
  git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','known desk and case indexes']);
  for (const p of caseIndexes) write(p,'Index\n'+caseRow);
  write(casePath,'new case\n');
  const select=(extras,reviewSha)=>inspectRepositoryValidationScope(fixture,{additionalPaths:extras,reviewSha});
  const proposed=select([casePath]);
  assert.equal(proposed.review_profile,'Contracts');
  assert.equal(select([casePath],proposed.candidate_sha256).profile,'Contracts');
  assert.equal(select([casePath,casePath],proposed.candidate_sha256).profile,'Full');
  assert.equal(select([casePath,'untracked.txt'],proposed.candidate_sha256).profile,'Full');
  write(casePath,'changed case\n');
  assert.equal(select([casePath],proposed.candidate_sha256).profile,'Full');
  write(casePath,'new case\n');
  git(['add','--',...caseIndexes,casePath]);
  const staged=select([],proposed.candidate_sha256);
  assert.equal(staged.profile,'Full');
  assert.equal(select([],staged.candidate_sha256).profile,'Contracts');
  write(casePath,'drift\n');assert.equal(select([]).profile,'Blocked');write(casePath,'new case\n');
  git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','indexed case']);
});
check('batch preserves distinct staged bytes, shared blobs, UTF-8 and header-like lines',()=>{
  write(pair[0],'中文\n123 blob 7\n');
  write(pair[1],'different body');
  const a=inspectRepositoryValidationScope(fixture);
  assert.equal(a.profile,'Contracts');
  assert.equal(a.changed_count,2);
  git(['add','--',...pair]);
  const b=inspectRepositoryValidationScope(fixture);
  assert.equal(b.profile,'Contracts');
  assert.notEqual(a.candidate_sha256,b.candidate_sha256);
  write(pair[1],'third body');
  assert.equal(inspectRepositoryValidationScope(fixture).profile,'Blocked');
  for (const p of pair) write(p,'same old body\n');
  git(['add','--',...pair]);
});
write(manualPath,newManual);
check('real unstaged Git navigation change qualifies',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Navigation'));
git(['add','--',manualPath]);
check('real staged Git navigation change qualifies',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Navigation'));
write('untracked.txt','not in candidate');
check('untracked candidate exclusion is explicit',()=>assert.equal(inspectRepositoryValidationScope(fixture).untracked_excluded,1));
check('explicit new file input upgrades to full',()=>assert.equal(inspectRepositoryValidationScope(fixture,{additionalPaths:['untracked.txt']}).profile,'Full'));
write(manualPath,newManual.replace('Gen1','Gen2'));
check('different staged and working edits block candidate certification',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Blocked'));
write(manualPath,oldManual);
check('worktree cannot hide a staged change',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Blocked'));
write(manualPath,newManual);git(['add','--',manualPath]);write('runtime.mjs','changed\n');
check('mixed staged and working candidates block even on disjoint files',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Blocked'));
git(['add','--','runtime.mjs']);
check('unknown real runtime change upgrades to full',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Full'));
write('runtime.mjs','old\n');git(['update-index','--assume-unchanged','--','runtime.mjs']);
check('index flag blocks uncertifiable runtime edits',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Blocked'));
write(manualPath,newManual.replace('Gen1','Gen2'));
check('unrelated hidden flag cannot bypass staged/worktree mismatch',()=>assert.equal(inspectRepositoryValidationScope(fixture).profile,'Blocked'));
git(['update-index','--no-assume-unchanged','--','runtime.mjs']);
check('unavailable repository requires full',()=>assert.equal(inspectRepositoryValidationScope(path.join(fixture,'missing')).profile,'Full'));

// Exercise the real PowerShell entry's selection without starting unrelated long suites.
for(const name of ['Test-Repository.ps1','Inspect-RepositoryValidationScope.mjs']) write('.github/scripts/'+name,fs.readFileSync(path.join(root,'.github/scripts',name)));
git(['add','--','.github/scripts/Test-Repository.ps1','.github/scripts/Inspect-RepositoryValidationScope.mjs']);
// Establish the installed entry as baseline while preserving a navigation candidate.
write(manualPath,oldManual);git(['add','--',manualPath,'runtime.mjs']);git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','installed entry']);write(manualPath,newManual);
const plan=mode=>{
  const r=spawnSync('pwsh',['-NoProfile','-File',path.join(fixture,'.github/scripts/Test-Repository.ps1'),'-Mode',mode,'-PlanOnly'],{encoding:'utf8',windowsHide:true,timeout:30000});
  assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);
};
check('Auto with no tracked changes returns a non-certifying plan and refuses empty execution',()=>{
  write(manualPath,oldManual);
  const empty=plan('Auto');
  assert.equal(empty.profile,'NoTrackedChanges');
  assert.equal(empty.dedicated_full_test_required,false);
  const result=spawnSync('pwsh',['-NoProfile','-File',path.join(fixture,'.github/scripts/Test-Repository.ps1'),'-Mode','Auto'],{encoding:'utf8',windowsHide:true,timeout:30000});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/NO_TRACKED_CHANGES/);
  assert.doesNotMatch(result.stdout,/PASS/);
  assert.equal(plan('Full').profile,'Full');
  write(manualPath,newManual);
});
check('real PowerShell Auto selects navigation with PlanOnly',()=>assert.equal(plan('Auto').profile,'Navigation'));
check('real PowerShell default/full keeps complete selection',()=>assert.equal(plan('Full').profile,'Full'));
write(manualPath,oldManual.replace('Body','Reworded body'));
check('real PowerShell Auto routes manual body through Contracts',()=>assert.equal(plan('Auto').profile,'Contracts'));
write(manualPath,newManual);
write('runtime.mjs','changed\n');
check('real PowerShell Auto upgrades code edits to full',()=>assert.equal(plan('Auto').profile,'Full'));
git(['add','--',manualPath]);write(manualPath,newManual.replace('Gen1','Gen2'));
for (const flag of ['assume-unchanged','skip-worktree']) {
  git(['update-index','--'+flag,'--','runtime.mjs']);
  for (const mode of ['Auto','Full']) check('real PowerShell '+mode+' blocks mismatch with '+flag,()=>{
    const result=spawnSync('pwsh',['-NoProfile','-File',path.join(fixture,'.github/scripts/Test-Repository.ps1'),'-Mode',mode,'-PlanOnly'],{encoding:'utf8',windowsHide:true,timeout:30000});
    assert.notEqual(result.status,0);assert.match(result.stderr,/Index flags|Index and worktree/);
  });
  git(['update-index','--no-'+flag,'--','runtime.mjs']);
}
const entry=fs.readFileSync(path.join(root,'.github/scripts/Test-Repository.ps1'),'utf8');
check('CI explicitly runs the complete suite in its dedicated job',()=>{
  const ci=fs.readFileSync(path.join(root,'.github/workflows/repository-quality.yml'),'utf8');
  assert.match(ci,/run: \.\/\.github\/scripts\/Test-Repository\.ps1 -Mode Full -DedicatedFullTest\s*$/m);assert.doesNotMatch(ci,/-Mode Auto/);
});
check('navigation selection binds final bytes',()=>assert.match(entry,/finalSelection\.candidate_sha256 -ne \$validationSelection\.candidate_sha256/));
check('full suite and navigation suite both run the scope tests',()=>assert.equal((entry.match(/Test-RepositoryValidationScope\.mjs/g)||[]).length,2));
// Integration harness for branch wiring: use the real entry/selector, explicitly replace
// the leaf checks with recording stubs. Actual leaf validators are tested separately.
const extraLeaves=['Test-HandoffIdentity.mjs','Test-Inspect-QuotaProtection.mjs','Test-Inspect-PrReviewPayload.mjs'];
const leafNames=['Test-RepositoryValidationScope.mjs','Test-OperatorManualReferences.mjs',
  'Test-WorkflowRefreshContract.mjs','Test-Inspect-RuleRefresh.mjs','Test-OperatorManualExternalEntries.mjs','Inspect-RuleRefresh.mjs'];
for(const name of [...leafNames,...extraLeaves]) write('.github/scripts/'+name,
  `import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');fs.appendFileSync(path.join(root,'branch.log'),${JSON.stringify(name+'\n')});`+
  (name==='Inspect-RuleRefresh.mjs'?'console.log(JSON.stringify({result:"PASS"}));':''));
const functionNames=['Test-RepositoryPathPortability','Test-MarkdownFiles','Test-BilingualReadmes','Test-PowerShellFiles','Test-CommanderRuleVersion'];
const preflightName='Test-FullRepositoryPreflight';
const extraFunctions=['Test-CommanderDurableWorkflowContract','Test-CommanderBoundedExecutionCases',
  'Test-CommanderIndependentReviewRoutingCases','Test-PublicUsageCasePrivacyContract',
  'Test-CommanderNextActionConvergenceCases','Test-CommanderContinuityRoutingCases',
  'Test-TextFlowchartTemplateContract','Test-LocalProfilePrivacyBoundary','Test-ExplicitAttachmentBoundary'];
const stubFunctions=[...functionNames,...extraFunctions].map(name=>'function '+name+' { Add-Content -LiteralPath (Join-Path $repoRoot "branch.log") -Value "'+name+'" }').join('\n')+
  '\nfunction '+preflightName+' { Add-Content -LiteralPath (Join-Path $repoRoot "branch.log") -Value "'+preflightName+
  '"; if ($env:REPOSITORY_SYNTHETIC_PREFLIGHT_FAIL) { throw "Synthetic preflight failure" } }';
const toolStubs=`
function Test-TroubleshootingKnowledgeBase {
    param([switch]$DocumentsOnly)
    if (!$DocumentsOnly) { throw "Expected only the documentation checks" }
    Add-Content -LiteralPath (Join-Path $repoRoot "branch.log") -Value "case index"
}
function Test-SessionDeskCore { Add-Content -LiteralPath (Join-Path $repoRoot "branch.log") -Value "desk core" }
function Test-SessionDeskBrowserRegressions {
    param([switch]$PreflightOnly)
    if ($env:REPOSITORY_SYNTHETIC_BROWSER_FAIL) { throw "Synthetic browser failure" }
    $label = if ($PreflightOnly) { "browser dependency" } else { "browser suites" }
    Add-Content -LiteralPath (Join-Path $repoRoot "branch.log") -Value $label
}
`;
write('.github/scripts/Test-Repository.ps1',entry.replace('$validationSelection = @{ profile',stubFunctions+toolStubs+'\n$validationSelection = @{ profile'));
write('runtime.mjs','old\n');write(manualPath,oldManual);
git(['add','--','runtime.mjs',manualPath,'.github/scripts']);git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','branch harness']);write(manualPath,newManual);
const executeBranch=(options=[],env=process.env,mode='Auto')=>spawnSync('pwsh',['-NoProfile','-File',path.join(fixture,'.github/scripts/Test-Repository.ps1'),...(mode ? ['-Mode',mode] : []),...options],{env,encoding:'utf8',windowsHide:true,timeout:30000});
check('actual navigation branch invokes all mandatory leaves and no long suites (stub harness)',()=>{
  const result=executeBranch();assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/PASS \(navigation scope only/);
  const called=fs.readFileSync(path.join(fixture,'branch.log'),'utf8').split(/\r?\n/).filter(Boolean);
  assert.deepEqual(called,[...functionNames,...leafNames]);
});
check('actual Contracts branch invokes scope, rule and privacy checks and revalidates candidate (stub harness)',()=>{
  const log=path.join(fixture,'branch.log');
  fs.rmSync(log);
  write(manualPath,oldManual.replace('Body','New body'));
  const result=executeBranch();
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/PASS \(contracts only/);
  assert.deepEqual(fs.readFileSync(log,'utf8').trim().split(/\r?\n/),[...functionNames,...extraFunctions,...extraLeaves,...leafNames]);
  write(manualPath,newManual);
});
check('PowerShell forwards the named new article and runs index checks after review',()=>{
  const log=path.join(fixture,'branch.log');
  fs.rmSync(log,{force:true});
  const extra=casePath.replaceAll('888','889');
  write(manualPath,oldManual);
  for(const p of caseIndexes) write(p,'Index\n'+caseRow+caseRow.replaceAll('888','889'));
  write(extra,'additional case\n');
  const args=['-AdditionalPaths',extra];
  const proposed=executeBranch(['-PlanOnly',...args]);
  assert.equal(proposed.status,0,proposed.stderr);
  const plan=JSON.parse(proposed.stdout);
  assert.equal(plan.review_profile,'Contracts');
  assert.deepEqual(plan.review_paths,[extra]);
  assert.equal(plan.dedicated_full_test_required,false);
  const pending=executeBranch(args);
  assert.notEqual(pending.status,0);
  assert.match(pending.stderr,/REVIEW_REQUIRED/);
  const result=executeBranch([...args,'-ContractReviewSha256',plan.candidate_sha256]);
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/PASS \(contracts only/);
  const called=fs.readFileSync(log,'utf8').trim().split(/\r?\n/);
  assert.deepEqual(called,[...functionNames,'case index',...extraFunctions,...extraLeaves,...leafNames]);
  fs.unlinkSync(path.join(fixture,extra));
  for(const p of caseIndexes) write(p,'Index\n'+caseRow);
  write(manualPath,newManual);
});
check('reviewed SessionDesk runs contracts, safe startup and browser checks; missing browser fails',()=>{
  const log=path.join(fixture,'branch.log');
  write(manualPath,oldManual);write(deskPath,'changed\n');
  const proposed=inspectRepositoryValidationScope(fixture);
  assert.equal(proposed.review_profile,'SessionDesk');
  const args=['-ContractReviewSha256',proposed.candidate_sha256];
  const missing=executeBranch(args,{...process.env,REPOSITORY_SYNTHETIC_BROWSER_FAIL:'1'});
  assert.notEqual(missing.status,0);assert.match(missing.stderr,/Synthetic browser failure/);
  fs.rmSync(log,{force:true});
  const result=executeBranch(args);
  assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/PASS \(SessionDesk/);
  const called=fs.readFileSync(log,'utf8').trim().split(/\r?\n/);
  assert.deepEqual(called,['browser dependency',...functionNames,...extraFunctions,...extraLeaves,...leafNames,preflightName,'desk core','browser suites']);
  write(deskPath,'another change\n');
  const stale=executeBranch(args);
  assert.notEqual(stale.status,0);assert.match(stale.stderr,/复核摘要/);
  write(deskPath,'old\n');write(manualPath,newManual);
});
check('preflight-only runs full prerequisites without starting the validation suites (stub harness)',()=>{
  const log=path.join(fixture,'branch.log');
  fs.rmSync(log);
  const result=executeBranch(['-PreflightOnly']);
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/Repository prerequisites: PASS \(preflight only/);
  assert.doesNotMatch(result.stdout,/Repository quality checks: PASS/);
  assert.equal(fs.readFileSync(log,'utf8').trim(),preflightName);
});
check('an unsuccessful full preflight exits before running the validation suites (stub harness)',()=>{
  const log=path.join(fixture,'branch.log');
  fs.rmSync(log);
  const result=executeBranch(['-DedicatedFullTest'],{...process.env,REPOSITORY_SYNTHETIC_PREFLIGHT_FAIL:'1'},'Full');
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/Synthetic preflight failure/);
  assert.doesNotMatch(result.stdout,/PASS/);
  assert.equal(fs.readFileSync(log,'utf8').trim(),preflightName);
});
check('PlanOnly with optional browser coverage does not load browser dependencies',()=>{
  const result=executeBranch(['-PlanOnly','-IncludeBrowserTests']);
  assert.equal(result.status,0,result.stderr);
  const plan=JSON.parse(result.stdout);
  assert.equal(plan.profile,'Full');
  assert.equal(plan.dedicated_full_test_required,true);
});
const logPath=path.join(fixture,'branch.log');
fs.rmSync(logPath);
write('runtime.mjs','changed\n');
for (const [label,mode,options] of [
  ['no arguments',null,[]], ['explicit Full','Full',[]], ['Auto fallback','Auto',[]],
  ['browser requested','Auto',['-IncludeBrowserTests']]
]) check('unconfirmed '+label+' stops before prerequisites even with CI environment',()=>{
  const result=executeBranch(options,{...process.env,CI:'true',GITHUB_ACTIONS:'true'},mode);
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/FULL_TEST_PENDING/);
  assert.doesNotMatch(result.stdout,/PASS/);
  assert.equal(fs.existsSync(logPath),false);
});
write('runtime.mjs','old\n');
const mutator="import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');const p=path.join(root,"+JSON.stringify(manualPath)+");fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('Gen1','Gen2'));";
write('.github/scripts/Test-OperatorManualExternalEntries.mjs',mutator);
write(manualPath,oldManual);git(['add','--',manualPath,'.github/scripts/Test-OperatorManualExternalEntries.mjs']);git(['-c','user.name=Synthetic Test','-c','user.email=test@example.invalid','commit','--quiet','-m','mutating leaf harness']);write(manualPath,newManual);
check('actual branch rejects candidate mutation during checks (stub harness)',()=>{
  const result=executeBranch();assert.notEqual(result.status,0);assert.match(result.stderr,/候选改变/);
});
check('contracts rejects working drift as well as navigation drift',()=>{
  write(manualPath,newManual.replace('Body','New body'));
  const result=executeBranch();assert.notEqual(result.status,0);assert.match(result.stderr,/候选改变/);
});
console.log(`Repository validation scope: PASS (${count} cases; real Git/PowerShell selection and stubbed branch wiring; no remote or full-suite execution)`);
