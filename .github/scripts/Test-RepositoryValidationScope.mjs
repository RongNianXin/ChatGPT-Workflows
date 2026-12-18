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
write('.github/scripts/Test-Repository.ps1',entry.replace('$validationSelection = @{ profile',stubFunctions+'\n$validationSelection = @{ profile'));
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
