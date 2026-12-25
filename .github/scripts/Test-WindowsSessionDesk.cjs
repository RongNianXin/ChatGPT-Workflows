// Only synthetic fixtures are used by this regression. No dependencies are installed.
module.exports=(async()=>{
// Resolve the installed dependency before the supervisor removes NODE_PATH.
process.env.SYNTHETIC_BROWSER_PLAYWRIGHT_ENTRY ||= require.resolve('playwright');
const {enterSyntheticSuite}=await import('./SyntheticTestRuntime.mjs');
await enterSyntheticSuite(require('node:url').pathToFileURL(__filename).href,{timeoutMs:240000});
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{chromium}=require(process.env.SYNTHETIC_BROWSER_PLAYWRIGHT_ENTRY);
const {requestJson,stopOwnedServer,finishCleanup}=require('./SessionDeskTestLifecycle.cjs');
const root=path.resolve(__dirname,'../..'),moduleDir=process.argv[2]?path.resolve(process.argv[2]):path.join(root,'实用小工具/Codex会话交接评估/windows-local');
if(!moduleDir.startsWith(root+path.sep))throw Error('Module must be inside workspace');
const evidenceRoot=path.join(root,'.planning/windows-session-desk-tests');
fs.mkdirSync(evidenceRoot,{recursive:true});
const out=fs.mkdtempSync(path.join(evidenceRoot,'run-'));
const ps=path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),instance='test-'+Date.now(),data=path.join(moduleDir,'.local',instance),original=fs.readFileSync(path.join(moduleDir,'../check-codex-session.ps1'));
const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0'),delay=ms=>new Promise(r=>setTimeout(r,ms)),checks=[],allowedBases=new Set();let server,base,token,browser,synthetic=true;
const args=()=>['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(moduleDir,'Start-SessionDesk.ps1'),'-NoBrowser','-Instance',instance,...(synthetic?['-Synthetic']:[])];
async function start(guarded=false){server=cp.spawn(ps,guarded?[...args(),'-Supervise']:args(),{windowsHide:true,stdio:'ignore',env:{...process.env,CODEX_HOME:path.join(data,'fixtures/.codex')}});for(let i=0;i<100;i++){const p=path.join(data,'connection.json');if(fs.existsSync(p)){const c=JSON.parse(fs.readFileSync(p));if(c.pid===server.pid||(guarded&&c.mode==='isolated-synthetic'&&c.recovered===false)){[base,token]=c.url.split('#');allowedBases.add(base);return;}}if(server.exitCode!==null)throw Error(fs.readFileSync(path.join(data,'startup-error.txt'),'utf8'));await delay(100);}throw Error('Start timeout');}
async function api(route,body,headers={}){return requestJson(base+route,{body,headers:{'X-SessionDesk':token,...headers}});}
async function stop(shutdownAlreadyRequested=false){return stopOwnedServer(server,shutdownAlreadyRequested?async()=>{}:()=>api('api/shutdown',{}));}
async function checkPageExit(page) {
  const ready=p=>p.waitForFunction(()=>pageSocket?.readyState===1&&!loadingHistory,null,{timeout:7000});
  const open=async()=>{const p=await page.context().newPage();await p.goto(base+'#'+token);await ready(p);return p;};
  const exited=async()=>{
    for(let i=0;i<120&&server.exitCode===null;i++)await delay(100);
    assert.equal(server.exitCode,0,'Service did not exit cleanly');
    assert.equal(fs.existsSync(path.join(data,'connection.json')),false);
  };
  // A browser can tear down its network stack without firing pagehide.
  // Stop only the dedicated fixture browser, never an existing user session.
  const abruptClose=async p=>{
    await p.evaluate(()=>addEventListener('pagehide',e=>e.stopImmediatePropagation(),{capture:true}));
    await browser.close();
  };
  await page.reload();await ready(page);
  const other=await open();
  await other.bringToFront();
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Page.setWebLifecycleState',{state:'frozen'});
  await other.close();await delay(5900);
  assert.equal((await api('api/health')).status,200);
  await cdp.send('Page.setWebLifecycleState',{state:'active'});
  await ready(page);
  checks.push('reload, tab switch, frozen remaining page survives beyond grace');
  await page.close();await delay(3900);
  assert.equal((await api('api/health',undefined,{'X-Desk-Reopen':'1'})).status,200);
  await delay(2000); // browser startup crosses the original five-second deadline
  const again=await browser.newPage();
  await again.goto(base+'#'+token);await ready(again);
  await delay(5200);assert.equal(server.exitCode,null);
  await abruptClose(again);await delay(6100);
  assert.equal(server.exitCode,null,'Unexpected disconnect must allow recovery');
  await stop();
  browser=await chromium.launch({channel:'msedge',headless:true});
  checks.push('late launcher reopen cancels exit, browser disconnect without pagehide enters recovery');
  await start();
  const tab=await browser.newPage();await tab.goto(base+'#'+token);await ready(tab);
  const wrapper=path.join(data,'runtime/Invoke-IsolatedAnalyzer.ps1');
  const prefix='param([string]$TaskId,[string]$ReportPath,[string]$Language,[string]$MetadataPath,[string]$CodexHome)\n';
  fs.writeFileSync(wrapper,prefix+'Start-Sleep -Seconds 7\n[IO.File]::WriteAllText($ReportPath,"saved after close")\nWrite-Output "completed"');
  const job=await api('api/query',{id:id(1),language:'zh-CN'});
  assert.equal(job.data.state,'running');
  await tab.close();
  await delay(5700);assert.equal(server.exitCode,null);
  await exited();await start();
  const history=async()=>(await api('api/history?id='+id(1))).data.items;
  const items=await history();
  assert.ok(items.some(x=>x.run===job.data.run&&x.reportText==='saved after close'));
  checks.push('last page closes during query, waits beyond grace, saves exact run across restart');
  const last=await browser.newPage();await last.goto(base+'#'+token);await ready(last);
  fs.writeFileSync(wrapper,prefix+'Start-Sleep -Seconds 1\nexit 1');
  assert.equal((await api('api/query',{id:id(1),language:'zh-CN'})).data.state,'running');
  await last.close();await exited();await start();
  assert.deepEqual(await history(),items);
  checks.push('failed query after close preserves prior history');

  await stop();synthetic=true;await start(true);
  const live=await browser.newPage();await live.goto(base+'#'+token);await ready(live);
  const current=()=>JSON.parse(fs.readFileSync(path.join(data,'connection.json'),'utf8'));
  const first=current();
  await live.context().setOffline(true);
  await live.evaluate(()=>pageSocket.close(4001,'isolated loss'));
  await delay(7200);
  assert.equal(server.exitCode,null);
  await live.context().setOffline(false);await ready(live);
  assert.equal(current().pid,first.pid);
  assert.equal(await live.evaluate(async()=>(await api('/api/tasks')).tasks.length),20);
  checks.push('open tab reconnects after transport loss longer than five seconds');

  const runQuery=async()=>{
    const {data:job}=await api('api/query',{id:id(1),language:'zh-CN'});
    assert.equal(job.state,'running');
    for(let i=0;i<150;i++){
      const result=(await api('api/job?id='+id(1))).data;
      if(result.state==='done'){assert.equal(result.run,job.run);return job.run;}
      assert.equal(result.state,'running');await delay(100);
    }
    throw Error('Guarded query timeout');
  };
  const savedRun=await runQuery(),savedItems=await history();
  assert.ok(savedItems.some(x=>x.run===savedRun));
  // Delay only the analyzer copy of this isolated worker, after ownership is established.
  const analyzer=path.join(data,'runtime/isolated-analyzer.ps1');
  const wrapperText=fs.readFileSync(wrapper,'utf8');
  assert.ok(fs.existsSync(analyzer)&&wrapperText.includes('$output = . $script'));
  fs.writeFileSync(wrapper,wrapperText.replace('$output = . $script','Start-Sleep -Seconds 40\n    $output = . $script'));
  assert.equal((await api('api/query',{id:id(1),language:'zh-CN'})).data.state,'running');
  // Limit the fault injection to this synthetic launcher's direct worker.
  assert.equal(first.mode,'isolated-synthetic');
  assert.ok(Number.isSafeInteger(first.pid)&&first.pid>0&&server.exitCode===null);
  const owner=cp.spawnSync(ps,['-NoProfile','-Command',
    "$p=Get-CimInstance Win32_Process -Filter 'ProcessId="+first.pid+"';"+
    "if($p.ParentProcessId -ne "+server.pid+" -or $p.Name -ne 'powershell.exe' -or !$p.CommandLine.Contains('-Managed -Instance "+instance+" -Synthetic -NoBrowser')){exit 1};"+
    "$q=@(Get-CimInstance Win32_Process -Filter 'ParentProcessId="+first.pid+"' | Where-Object Name -eq powershell.exe);"+
    "if($q.Count -ne 1 -or !$q[0].CommandLine.Contains('Invoke-IsolatedAnalyzer.ps1')){exit 2};"+
    "$handle=Get-Process -Id $q[0].ProcessId;[void]$handle.Handle;"+
    "Stop-Process -Id $p.ProcessId -ErrorAction Stop;if(!$handle.WaitForExit(6000)){exit 3}"],{windowsHide:true,timeout:10000});
  assert.equal(owner.status,0);
  for(let i=0;i<150&&!current().recovered;i++)await delay(100);
  assert.ok(current().recovered&&current().pid!==first.pid&&current().url===first.url);
  await ready(live);
  assert.deepEqual(await history(),savedItems);
  const freshRun=await runQuery();
  assert.notEqual(freshRun,savedRun);
  assert.ok((await history()).some(x=>x.run===freshRun));
  assert.equal(await live.evaluate(async()=>(await api('/api/tasks')).tasks.length),20);
  await live.close();await exited();
  checks.push('worker loss stops old query, restores same tab and history, permits fresh query and clean exit');
}
async function checkListActions(page) {
  for(const n of [18,1]) assert.equal((await api('api/tasks',{action:'add',id:id(n)})).status,200);
  await page.waitForFunction(()=>tasks.length===3&&!metadataBusy);
  const row=n=>page.locator('[data-id="'+id(n)+'"]');
  const stale=path.join(data,'tasks.json.pending');
  fs.mkdirSync(stale);
  const saved=()=>JSON.parse(fs.readFileSync(path.join(data,'tasks.json'),'utf8')).tasks.map(t=>t.id);
  const expectOrder=async ns=>{
    const ids=ns.map(id);
    await page.waitForFunction(ids=>!orderBusy&&JSON.stringify(tasks.map(t=>t.id))===JSON.stringify(ids),ids,{timeout:6000});
    assert.deepEqual(saved(),ids);
  };
  // Hold the mouse down across a real background list response.
  const up=row(18).locator('[data-move=up]');
  await up.hover();
  const poll=page.waitForResponse(r=>r.url().endsWith('/api/tasks')&&r.request().method()==='GET');
  await page.mouse.down();
  await poll;
  await page.waitForFunction(()=>!metadataBusy);
  await page.mouse.up();
  await expectOrder([18,20,1]);
  // Complete a different row's query while the down button is pressed.
  await row(18).locator('[data-move=down]').hover();
  await page.mouse.down();
  await page.evaluate(taskId=>queryTask(taskId,true,false),id(1));
  await page.waitForFunction(taskId=>!pending.has(taskId)&&jobs.get(taskId)?.state==='done',id(1));
  await page.mouse.up();
  await expectOrder([20,18,1]);
  await row(1).locator('[data-top]').click();
  await expectOrder([1,20,18]);
  const snapshot=path.join(data,'snapshots',id(18)+'.json');
  fs.writeFileSync(snapshot,'{"fixture":"keep until list is saved"}');
  const listFile=path.join(data,'tasks.json');
  const setReadOnly=flag=>assert.equal(cp.spawnSync('attrib.exe',[flag,listFile],{windowsHide:true}).status,0);
  setReadOnly('+R');
  try {
    for (const button of [row(20).locator('[data-move=up]'),row(20).locator('[data-move=down]'),
      row(20).locator('[data-top]'),row(18).getByText('删除',{exact:true})]) {
      const response=page.waitForResponse(r=>r.url().endsWith('/api/tasks')&&r.request().method()==='POST');
      await button.click();
      assert.equal((await response).status(),400);
      await page.waitForFunction(()=>!orderBusy&&document.querySelector('#notice.error'));
      assert.match(await page.locator('#toast').textContent(),/清单未保存/);
      await expectOrder([1,20,18]);
    }
    assert.equal(fs.readFileSync(snapshot,'utf8'),'{"fixture":"keep until list is saved"}');
  } finally { setReadOnly('-R'); }
  fs.mkdirSync(snapshot+'.pending');
  await row(18).getByText('删除',{exact:true}).click();
  await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('已恢复原清单'));
  await expectOrder([1,20,18]);
  fs.rmdirSync(snapshot+'.pending');
  for(const n of [18,1]){
    await row(n).getByText('删除',{exact:true}).click();
    await expectOrder(n===18?[1,20]:[20]);
  }
  assert.deepEqual(JSON.parse(fs.readFileSync(snapshot,'utf8')).items,[]);
  assert.ok(fs.statSync(stale).isDirectory());
  fs.rmdirSync(stale);
  await page.reload();
  await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('开发测试'));
  await expectOrder([20]);
  checks.push('click across polling, down, top, failed delete preserves history, successful delete persists');
}
function rename(name,project){const home=path.join(data,'fixtures/.codex');const rows=[1,2].map(n=>JSON.stringify({id:id(n),thread_name:n===1?name:'虚构会话 2'}));fs.writeFileSync(path.join(home,'session_index.jsonl'),rows.join('\n')+'\n');const p=path.join(home,'.codex-global-state.json');const s=JSON.parse(fs.readFileSync(p));s['local-projects']['fixture-project'].name=project;fs.writeFileSync(p,JSON.stringify(s));}
return (async()=>{let result,primaryError;try{
fs.mkdirSync(data,{recursive:true});const legacy=JSON.stringify({schema:1,tasks:[{id:id(20),name:'历史手填名称'}]});fs.writeFileSync(path.join(data,'tasks.json'),legacy);await start();checks.push('PowerShell 5.1 startup and schema migration');
const backup=fs.readdirSync(data).find(x=>/^tasks.schema1.*\.bak$/.test(x));assert.equal(fs.readFileSync(path.join(data,backup),'utf8'),legacy);checks.push('exact pre-migration backup retained');
assert.equal((await api('api/tasks',undefined,{'X-SessionDesk':'bad'})).status,403);assert.equal((await api('api/tasks',undefined,{Origin:'https://untrusted.invalid'})).status,403);checks.push('token and origin restrictions');
const connectionBefore=fs.readFileSync(path.join(data,'connection.json'),'utf8');const duplicate=cp.spawnSync(ps,args(),{windowsHide:true,encoding:'utf8',timeout:10000});assert.equal(duplicate.status,0);assert.match(duplicate.stdout,/already running/);assert.equal(fs.readFileSync(path.join(data,'connection.json'),'utf8'),connectionBefore);assert.equal(server.exitCode,null);checks.push('single writer; repeated launch keeps existing service identity');
browser=await chromium.launch({channel:'msedge',headless:true});const context=await browser.newContext();const page=await context.newPage();let external=0;const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&![...allowedBases].some(b=>r.url().startsWith(b)))external++;});
await page.goto(base+'#'+token);await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('开发测试'));assert.equal(await page.locator('#form input').count(),1);assert.equal(await page.locator('#newTask').count(),0);checks.push('ID-only input without redundant reset button');
await checkListActions(page);
for(let n=1;n<20;n++){assert.equal((await api('api/tasks',{action:'add',id:id(n)})).status,200);}await page.waitForFunction(()=>document.querySelectorAll('.task').length===20);assert.equal((await api('api/tasks',{action:'add',id:id(1),name:'must not replace'})).status,400);assert.equal((await api('api/tasks',{action:'edit',id:id(1),name:'must not edit'})).status,400);checks.push('20 saved tasks; duplicates and manual metadata editing rejected');assert.equal(await page.locator('[data-query="'+id(3)+'"]').locator('..').getByText('查看结果',{exact:true}).isDisabled(),true);
const listTools=await page.evaluate(()=>['sort','urgencySort','refresh'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.x,y:r.y,right:r.right}}));for(let i=1;i<listTools.length;i++)assert.ok(listTools[i].y>listTools[i-1].y||listTools[i-1].right<=listTools[i].x);assert.equal(await page.evaluate(()=>active),null);
await page.evaluate(()=>{window.__maxRefreshPending=0;window.__refreshMonitor=setInterval(()=>window.__maxRefreshPending=Math.max(window.__maxRefreshPending,pending.size),10);});await page.locator('#refresh').click();await page.waitForFunction(()=>refreshBusy);assert.equal(await page.locator('#sort').isDisabled(),true);assert.equal(await page.locator('#urgencySort').isDisabled(),true);assert.equal(await page.locator('#save').isDisabled(),true);assert.equal(await page.locator('[data-id="'+id(1)+'"] [data-query]').locator('..').getByText('查看结果',{exact:true}).isDisabled(),true);await page.waitForFunction(()=>!refreshBusy,{},{timeout:40000});const firstRefresh=await page.evaluate(()=>{clearInterval(window.__refreshMonitor);return{max:window.__maxRefreshPending,active,status:document.getElementById('status').textContent,selectedId:document.getElementById('selectedId').textContent,output:document.getElementById('output').textContent,notice:document.getElementById('notice').textContent};});assert.ok(firstRefresh.max>0&&firstRefresh.max<=2);assert.equal(firstRefresh.active,null);assert.equal(firstRefresh.selectedId,'');assert.equal(firstRefresh.status,'尚未查询');assert.match(firstRefresh.output,/先保存任务/);assert.equal(firstRefresh.notice,'刷新完成：成功 2 个，失败 18 个。');checks.push('side-by-side sort and refresh; empty selection preserved; refresh concurrency capped at two with context-changing controls disabled');
let tasks=(await api('api/tasks')).data.tasks;assert.equal(tasks.find(x=>x.id===id(1)).name,'虚构会话 1');assert.equal(tasks.find(x=>x.id===id(1)).project,'虚构项目');checks.push('name and explicit project assignment auto-resolved');
await page.locator('#search').fill('虚构项目');assert.equal(await page.locator('.task').count(),2);await page.locator('#search').fill('');checks.push('search detected metadata');
await page.locator(`[data-query="${id(1)}"]`).click();const run=(await api('api/query',{id:id(1)})).data.run;assert.equal((await api('api/query',{id:id(1)})).data.run,run);assert.equal(await page.locator('[data-lang="en-US"]').isDisabled(),true);checks.push('running query deduplication and language guard');assert.equal(await page.locator('[data-query="'+id(1)+'"]').locator('..').getByText('查看结果',{exact:true}).isDisabled(),true);
rename('虚构会话一改名','虚构项目改名');await page.waitForFunction(()=>document.getElementById('status').textContent==='查询完成',{},{timeout:20000});await page.waitForFunction(()=>document.getElementById('output').textContent.includes('虚构项目改名'));assert.match(await page.locator('#selected').textContent(),/虚构会话一改名/);checks.push('rename during query reflected in list and output');
await page.locator('#reportButton').click();await page.waitForFunction(()=>!document.getElementById('reportPanel').hidden);rename('再次改名','项目大小写Changed');await page.waitForFunction(()=>document.getElementById('report').textContent.includes('项目大小写Changed'));assert.match(await page.locator('#report').textContent(),/再次改名/);assert.equal((await api('api/job?id='+id(1))).data.run,run);checks.push('live title and project refresh updates open report without reanalysis');
const raw=(await api('api/job?id='+id(1))).data.output;const rendered=await page.locator('#output').textContent();const withoutName=x=>x.split(/\r?\n/).filter(l=>!/^(归属项目：|任务名称：|对话窗口名称：)/.test(l)).join('\n');assert.equal(withoutName(rendered),withoutName(raw));checks.push('metadata overlay leaves statistics unchanged');
await page.locator(`[data-query="${id(2)}"]`).click();await page.waitForFunction(()=>document.getElementById('status').textContent==='查询完成',{},{timeout:20000});assert.equal(await page.locator('#selectedId').textContent(),id(2));assert.match(await page.locator('#output').textContent(),/虚构会话 2/);const handoffRow=page.locator('[data-id="'+id(2)+'"]');assert.equal((await api('api/job?id='+id(2))).data.level,'recommended');assert.equal((await api('api/job?id='+id(2))).data.score,3);assert.equal(await handoffRow.locator('.handoff-badge').textContent(),'建议交接');assert.ok((await handoffRow.getAttribute('class')).includes('handoff'));assert.equal(await handoffRow.locator('.scorebar .seg').count(),10);assert.equal(await handoffRow.locator('.scorebar .seg.on').count(),3);assert.equal(await handoffRow.locator('.scorebar .seg.tick').count(),2);assert.match(await handoffRow.locator('.scorebar').getAttribute('aria-label'),/交接评分 3\/10.*3分建议、8分必须/);assert.notEqual(await handoffRow.evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(255, 255, 255)');assert.equal((await api('api/job?id='+id(2))).data.assessmentVersion,'handoff-score-v6-traditional');assert.match(await handoffRow.locator('.score-note').textContent(),/3\/10/);checks.push('original numeric score, three/eight markers, orange and full basis tooltip');
const inputResult=(await api('api/job?id='+id(2))).data;assert.equal(inputResult.contextInputTokens,500);assert.ok(inputResult.contextObservedAt);assert.match(await handoffRow.locator('.input-note').textContent(),/最近请求输入：500 Token/);assert.doesNotMatch(await handoffRow.locator('.score-note').textContent(),/传统评分|文件大小|压缩次数/);checks.push('latest single-request input reaches card without algorithm clutter');
await page.locator('[data-lang="en-US"]').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete',{},{timeout:20000});assert.match(await page.locator('#output').textContent(),/^Project:/);assert.doesNotMatch(await page.locator('#output').textContent(),/一、基本信息/);await page.locator('#reportButton').click();await page.waitForFunction(()=>!document.getElementById('reportPanel').hidden);assert.match(await page.locator('#report').textContent(),/Conversation name:/);assert.equal(await page.locator('#reportButton').textContent(),'Close detailed report');assert.equal(await page.locator('#reportButton').getAttribute('aria-expanded'),'true');const reportText=await page.locator('#report').textContent();await page.locator('#reportButton').click();assert.equal(await page.locator('#reportPanel').isVisible(),false);assert.equal(await page.locator('#reportButton').textContent(),'View detailed report');assert.equal(await page.locator('#reportButton').getAttribute('aria-expanded'),'false');await page.locator('#reportButton').click();assert.equal(await page.locator('#report').textContent(),reportText);assert.equal(await page.locator('#reportPanel').getAttribute('aria-labelledby'),'detailHeading');assert.equal(await page.locator('.report-section').evaluate(x=>getComputedStyle(x).borderTopWidth),'1px');checks.push('English report toggle, preserved text, divider and accessible state');
const englishRun=(await api('api/job?id='+id(2))).data.run;
await page.locator('[data-lang="zh-CN"]').click();await page.waitForFunction(()=>document.documentElement.lang==='zh-CN');
assert.equal(await page.locator('[data-query="'+id(1)+'"]').locator('..').getByText('查看结果',{exact:true}).isEnabled(),true);
assert.equal((await api('api/job?id='+id(2))).data.run,englishRun);assert.match(await page.locator('#output').textContent(),/一、基本信息/);
await page.locator('[data-query="'+id(1)+'"]').locator('..').getByText('查看结果',{exact:true}).click();assert.equal(await page.locator('#selectedId').textContent(),id(1));assert.match(await page.locator('#output').textContent(),/再次改名/);
await page.locator('#reportButton').click();assert.match(await page.locator('#report').textContent(),/再次改名/);
assert.equal(await page.locator('#reportButton').textContent(),'关闭详细报告');await page.locator('#reportButton').click();assert.equal(await page.locator('#reportPanel').isVisible(),false);assert.equal(await page.locator('#reportButton').textContent(),'查看详细报告');await page.locator('#reportButton').click();checks.push('Chinese close and reopen detailed report');const aligned=await page.locator('#output').textContent();const nameLine=aligned.split(/\r?\n/).find(x=>x.startsWith('对话窗口名称：'));assert.equal([...nameLine.slice(0,nameLine.indexOf('再次改名'))].reduce((n,c)=>n+(c.charCodeAt(0)>127?2:1),0),24);
const positions=await page.evaluate(()=>[...document.querySelectorAll('.task')].slice(0,3).map(x=>x.querySelector('.task-heading').getBoundingClientRect().x));assert.ok(positions.every(x=>x===positions[0]));checks.push('language round-trip retains both tasks, cached report, and aligned selection');
await page.locator('#refresh').click();await page.waitForFunction(()=>refreshBusy);await page.waitForFunction(()=>!refreshBusy,{},{timeout:40000});assert.equal(await page.evaluate(()=>active),id(1));assert.equal(await page.locator('#selectedId').textContent(),id(1));assert.match(await page.locator('#output').textContent(),/再次改名/);assert.equal(await page.locator('[data-id="'+id(1)+'"] [data-query]').locator('..').getByText('查看结果',{exact:true}).isEnabled(),true);assert.equal(await page.locator('[data-id="'+id(3)+'"] [data-query]').locator('..').getByText('查看结果',{exact:true}).isDisabled(),true);checks.push('refresh preserves selected task and successful caches while isolating failed tasks');
await page.locator('[data-query="'+id(2)+'"]').locator('..').getByText('查看结果',{exact:true}).click();await page.locator('[data-lang="en-US"]').click();await page.waitForFunction(()=>document.documentElement.lang==='en-US');const job=await page.evaluate(taskId=>jobs.get(taskId),id(2));assert.equal(job.run,englishRun);
const direct=cp.spawnSync(ps,['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(data,'runtime/Invoke-IsolatedAnalyzer.ps1'),'-TaskId',id(2),'-ReportPath',path.join(data,'reports',id(2)+'.md'),'-Language','en-US','-CodexHome',path.join(data,'fixtures','.codex')],{windowsHide:true,encoding:'utf8',timeout:20000});assert.equal(direct.status,0,direct.stderr);assert.equal(direct.stdout,job.output);checks.push('raw English result equals direct analyzer');
await page.locator(`[data-query="${id(3)}"]`).click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query failed',{},{timeout:20000});assert.equal(await page.locator('#reportButton').isDisabled(),true);assert.doesNotMatch(await page.locator('#output').textContent(),/虚构会话 2/);checks.push('missing logs clear old result and report');assert.equal(await page.locator('[data-query="'+id(3)+'"]').locator('..').getByText('View result',{exact:true}).isDisabled(),true);checks.push('view result disabled for missing cache, running and failed queries');
const groupPath=path.join(data,'fixtures/.codex/.codex-global-state.json');const groupState=JSON.parse(fs.readFileSync(groupPath));groupState['local-projects'].second={id:'second',name:'项目 B'};for(const n of [3,4,5])groupState['thread-project-assignments'][id(n)]={projectKind:'local',projectId:'second'};fs.writeFileSync(groupPath,JSON.stringify(groupState));
for(const n of [5,1,3,4,2]){let list=(await api('api/tasks')).data.tasks;while(list[0].id!==id(n)){const r=await api('api/tasks',{action:'move',id:id(n),direction:'up'});assert.equal(r.status,200);list=r.data.tasks;}}
await page.waitForFunction(()=>document.querySelector('.task').dataset.id==='00000000-0000-0000-0000-000000000002');
assert.equal(await page.locator('.task').first().locator('[data-move="up"]').isDisabled(),true);
await page.locator('.task').first().locator('[data-move="down"]').click();await page.waitForFunction(()=>document.querySelector('.task').dataset.id==='00000000-0000-0000-0000-000000000004');
await page.locator('[data-id="'+id(2)+'"] [data-move="up"]').click();await page.waitForFunction(()=>document.querySelector('.task').dataset.id==='00000000-0000-0000-0000-000000000002');
await page.locator('#sort').hover();assert.equal(await page.locator('#sortTip').isVisible(),true);assert.match(await page.locator('#sortTip').textContent(),/first-appearance/);await page.locator('#search').hover();assert.equal(await page.locator('#sortTip').isVisible(),false);
const runBeforeSort=(await api('api/job?id='+id(2))).data.run;await page.locator('#search').fill('项目 B');await page.locator('#sort').click();await page.waitForFunction(()=>document.getElementById('notice').textContent==='List order saved.');await page.locator('#search').fill('');assert.equal((await api('api/job?id='+id(2))).data.run,runBeforeSort);
const ordered=(await api('api/tasks')).data.tasks.map(t=>t.id);assert.deepEqual(ordered.slice(0,5),[2,1,4,3,5].map(id));assert.equal(new Set(ordered).size,20);assert.deepEqual((await api('api/tasks',{action:'group'})).data.tasks.map(t=>t.id),ordered);
assert.equal((await api('api/tasks',{action:'move',id:id(1),direction:'invalid'})).status,400);assert.deepEqual((await api('api/tasks')).data.tasks.map(t=>t.id),ordered);checks.push('persistent arrow order, stable full-list grouping, idempotence and invalid action protection');
await page.locator('[data-lang="zh-CN"]').click();await page.waitForFunction(()=>document.documentElement.lang==='zh-CN');await page.waitForFunction(()=>document.getElementById('status').textContent!=='查询中');await page.locator('#sort').hover();assert.match(await page.locator('#sortTip').textContent(),/首次出现/);await page.locator('#refresh').hover();assert.match(await page.locator('#refreshTip').textContent(),/最多同时查询两个/);await page.locator('#search').hover();await page.locator('[data-lang="en-US"]').click();await page.waitForFunction(()=>document.documentElement.lang==='en-US');await page.waitForFunction(()=>document.getElementById('status').textContent!=='Querying');checks.push('Chinese and English sort and refresh help');
await page.waitForFunction(()=>pending.size===0);await page.locator('[data-query="'+id(2)+'"]').locator('..').getByText('View result',{exact:true}).click();
await page.locator('#reportButton').click();await page.screenshot({path:path.join(out,'dev7-ui.png'),fullPage:true});
const globalPath=path.join(data,'fixtures/.codex/.codex-global-state.json');fs.writeFileSync(globalPath,'{');let unavailable=(await api('api/tasks')).data.tasks.find(x=>x.id===id(1));assert.equal(unavailable.projectFound,false);assert.equal(unavailable.project,'项目大小写Changed');checks.push('corrupt desktop metadata marks last-known project unavailable');
const indexPath=path.join(data,'fixtures/.codex/session_index.jsonl');fs.appendFileSync(indexPath,'{"id":"'+id(1)+'","thread_name":');unavailable=(await api('api/tasks')).data.tasks.find(x=>x.id===id(1));assert.equal(unavailable.nameFound,false);checks.push('truncated matching index record does not claim fresh name');
assert.equal((await api('api/query',{id:id(19)},{'Accept-Language':'en-US'})).status,400);assert.equal((await api('api/tasks',{action:'add',id:'x; calc'})).status,400);assert.equal((await api('api/report?id=../../tasks.json')).status,404);checks.push('synthetic isolation and path injection restrictions');
await page.waitForFunction(()=>pending.size===0);
const historical=(await api('api/history?id='+id(2))).data.items;assert.ok(historical.every(x=>x.contextInputTokens===500&&x.contextObservedAt));assert.ok(historical.some(x=>x.language==='en-US'));assert.ok(historical.some(x=>x.language==='zh-CN'));assert.ok(historical.every(x=>x.reportText&&x.finished&&x.level==='recommended'&&x.score===3&&x.assessmentVersion==='handoff-score-v6-traditional'));
await page.reload();await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('Development test'));await page.locator('[data-query="'+id(2)+'"]').locator('..').getByText('View result',{exact:true}).click();assert.match(await page.locator('#time').textContent(),/historical snapshot/);assert.equal(await page.evaluate(taskId=>jobs.get(taskId).run,id(2)),englishRun);checks.push('page reload restores both language snapshots without requery');
// Second warning line: a stored 8/10 snapshot drives the required tier without a 100 MiB fixture.
const requiredSnapshotPath=path.join(data,'snapshots',id(4)+'.json');
const snapshotTemplate=JSON.parse(fs.readFileSync(path.join(data,'snapshots',id(2)+'.json')));
const requiredItem=Object.assign({},snapshotTemplate.items.find(x=>x.language==='en-US'),{id:id(4),run:'required-tier-fixture',level:'required',score:8,contextPercent:96});
delete requiredItem.assessmentVersion;fs.writeFileSync(requiredSnapshotPath,JSON.stringify({schema:1,id:id(4),source:snapshotTemplate.source,items:[requiredItem]}));
await page.reload();await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('Development test'));
const requiredRow=page.locator('[data-id="'+id(4)+'"]');
assert.ok((await requiredRow.getAttribute('class')).includes('required'));
assert.equal(await requiredRow.locator('.required-badge').textContent(),'Handoff required');
assert.equal(await requiredRow.locator('.handoff-badge').count(),0);
assert.equal(await requiredRow.locator('.scorebar .seg').count(),10);
assert.equal(await requiredRow.locator('.scorebar .seg.on').count(),8);
assert.equal(await requiredRow.locator('.scorebar .seg.tick').count(),2);
assert.equal(await requiredRow.locator('.scorebar').getAttribute('aria-label'),'Historical score 8/10, Handoff required (legacy rule)');
assert.equal(await requiredRow.locator('.context-note').count(),0);
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));
assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.scorebar')].every(b=>b.getBoundingClientRect().right<=innerWidth)));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.setViewportSize({width:1280,height:720});
await requiredRow.locator('.scorebar').hover();
assert.equal(await page.locator('#scoreTip').isVisible(),true);
assert.equal(await page.locator('#scoreTip').textContent(),'Historical score 8/10, Handoff required (legacy rule)');
assert.equal(await page.evaluate(()=>{const tip=document.getElementById('scoreTip'),r=tip.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return hit===tip||tip.contains(hit);}),true);
await page.locator('#search').hover();assert.equal(await page.locator('#scoreTip').isVisible(),false);
checks.push('second warning line: 8/10 renders required tier, slider and ticks with an unobscured tooltip and no context prompt');
const scoreBands=await page.evaluate(()=>Array.from({length:11},(_,score)=>{const row=document.createElement('div'),level=score>=8?'required':score>=3?'recommended':'continue';appendScorebar(row,level,score,{assessmentVersion:'handoff-score-v6-traditional',contextPercent:99});return {on:row.querySelectorAll('.seg.on').length,ticks:row.querySelectorAll('.seg.tick').length,orange:row.querySelector('.scorebar').classList.contains('advice'),red:row.querySelector('.scorebar').classList.contains('required'),label:row.querySelector('.scorebar').getAttribute('aria-label')};}));
for(let score=0;score<=10;score++){assert.equal(scoreBands[score].on,score);assert.equal(scoreBands[score].ticks,2);assert.equal(scoreBands[score].orange,score>=3&&score<8);assert.equal(scoreBands[score].red,score>=8);assert.match(scoreBands[score].label,new RegExp('score '+score+'/10'));}
const oldRatio=await page.evaluate(()=>{const row=document.createElement('div');appendScorebar(row,'recommended',null,{assessmentVersion:'context-observation-v2',contextPercent:65});return {bars:row.querySelectorAll('.scorebar').length,text:row.textContent};});assert.equal(oldRatio.bars,1);assert.match(oldRatio.text,/65% \(not a score\)/);
checks.push('all eleven scores preserve three/eight colors; earlier percentage snapshot cannot become a score');

const more=page.locator('#more summary');
assert.equal(await more.textContent(),'More');
assert.equal(await page.locator('#shutdown').isVisible(),false);
assert.equal(await page.locator('#exitReminder').count(),0);
await more.click();
assert.match(await page.locator('#exitTip').innerText(),/not Codex conversations/);
await page.keyboard.press('Escape');
assert.equal(await page.locator('#exitTip').isVisible(),false);
await page.locator('[data-lang="zh-CN"]').click();await page.waitForFunction(()=>document.documentElement.lang==='zh-CN');assert.equal(await more.textContent(),'更多');await more.click();assert.match(await page.locator('#exitTip').textContent(),/不会停止 Codex/);await page.locator('#search').hover();await page.locator('[data-lang="en-US"]').click();await page.waitForFunction(()=>document.documentElement.lang==='en-US');checks.push('bilingual manual exit under More without persistent reminder');
const zh=await page.evaluate(()=>{for(const p of Object.values(messages))if(p.length!==2||p.some(x=>!x))throw Error('Translation missing');return JSON.stringify(Object.entries(messages).map(([k,v])=>[k,v[0]]));});assert.equal(fs.readFileSync(path.join(moduleDir,'desk.html'),'utf8').match(/I18N-SOURCE-SHA256: ([a-f0-9]{64})/)[1],crypto.createHash('sha256').update(zh).digest('hex'));checks.push('bilingual source fingerprint');
const legacyRecommendationPath=path.join(data,'snapshots',id(1)+'.json');const legacyRecommendation=JSON.parse(fs.readFileSync(legacyRecommendationPath));for(const item of legacyRecommendation.items){delete item.level;delete item.score;delete item.contextPercent;delete item.assessmentVersion;}fs.writeFileSync(legacyRecommendationPath,JSON.stringify(legacyRecommendation));await stop();await start();assert.equal((await api('api/tasks')).data.tasks.length,20);assert.equal((await api('api/tasks')).data.language,'en-US');assert.deepEqual((await api('api/tasks')).data.tasks.map(t=>t.id),ordered);assert.deepEqual((await api('api/history?id='+id(2))).data.items,historical);assert.ok((await api('api/history?id='+id(1))).data.items.every(x=>x.level==='unknown'));await page.goto(base+'#'+token);await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('Development test'));assert.equal(await page.locator('[data-id="'+id(1)+'"] .handoff-badge').count(),0);assert.equal(await page.locator('[data-id="'+id(1)+'"] .required-badge').count(),0);assert.equal(await page.locator('[data-id="'+id(1)+'"] .score-note').textContent(),'No reliable score data');assert.equal(await page.locator('[data-id="'+id(2)+'"] .handoff-badge').count(),1);await page.locator('[data-query="'+id(2)+'"]').locator('..').getByText('View result',{exact:true}).click();await page.locator('#reportButton').click();assert.match(await page.locator('#report').textContent(),/Conversation name:/);assert.equal((await api('api/job?id='+id(2))).status,404);checks.push('service restart restores state; legacy snapshots without recommendation remain compatible and unmarked');
const session2Path=path.join(data,'fixtures/.codex/sessions','fictional-'+id(2)+'.jsonl'),session2Original=fs.readFileSync(session2Path,'utf8'),session2Held=session2Path+'.held';fs.renameSync(session2Path,session2Held);await page.locator('[data-query="'+id(2)+'"]').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query failed',{},{timeout:20000});assert.equal(await page.locator('[data-id="'+id(2)+'"] .handoff-badge').count(),1);fs.renameSync(session2Held,session2Path);fs.writeFileSync(session2Path,session2Original.split(/\r?\n/).filter(Boolean).filter(line=>JSON.parse(line).type!=='compacted').map(line=>{const r=JSON.parse(line);if(r.payload?.info?.last_token_usage)r.payload.info.last_token_usage.input_tokens=10+Math.floor(r.payload.info.total_token_usage.total_tokens/1000);return JSON.stringify(r);}).join('\n'));await page.locator('[data-query="'+id(2)+'"]').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete',{},{timeout:20000});assert.equal((await api('api/job?id='+id(2))).data.level,'continue');assert.equal((await api('api/job?id='+id(2))).data.score,0);assert.equal(await page.locator('[data-id="'+id(2)+'"] .handoff-badge').count(),0);fs.writeFileSync(session2Path,session2Original);checks.push('failed manual refresh retains latest successful handoff marker; newer continue result clears it');
const runtimeWrapper=path.join(data,'runtime/Invoke-IsolatedAnalyzer.ps1'),runtimeOriginal=fs.readFileSync(runtimeWrapper,'utf8');fs.writeFileSync(runtimeWrapper,"[CmdletBinding()]\nparam([string]$TaskId,[string]$ReportPath,[string]$Language,[string]$MetadataPath,[string]$CodexHome)\n[IO.File]::WriteAllText($ReportPath,'synthetic report')\n[Console]::Out.Write('synthetic successful output')\n");await page.locator('[data-query="'+id(1)+'"]').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete',{},{timeout:20000});assert.equal((await api('api/job?id='+id(1))).data.level,'unknown');assert.equal((await api('api/job?id='+id(1))).data.score,null);fs.writeFileSync(runtimeWrapper,runtimeOriginal);await stop();await start();assert.ok((await api('api/history?id='+id(1))).data.items.some(x=>x.level==='unknown'));await page.goto(base+'#'+token);await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('Development test'));assert.equal(await page.locator('[data-id="'+id(1)+'"] .handoff-badge').count(),0);checks.push('missing analyzer metadata persists an unknown recommendation that remains readable and unmarked after restart');
const snapshotPath=path.join(data,'snapshots',id(1)+'.json');const savedSnapshot=fs.readFileSync(snapshotPath);fs.writeFileSync(snapshotPath,'{broken');assert.equal((await api('api/history?id='+id(1))).data.unavailable,true);assert.equal((await api('api/history?id='+id(2))).data.items.length,2);fs.writeFileSync(snapshotPath,savedSnapshot);assert.equal((await api('api/history?id=../../tasks')).status,404);checks.push('corrupt snapshot isolation and history path restriction');
// Algorithm bytes may change; the mode and exact data root must remain strict.
const history2Path=path.join(data,'snapshots',id(2)+'.json'),history2Saved=fs.readFileSync(history2Path),stale=JSON.parse(history2Saved);
const changeHash=value=>value.slice(0,value.lastIndexOf('|')+1)+Array(32).fill('AB').join('-');
stale.source=changeHash(stale.source);for(const item of stale.items)item.sourceFingerprint=changeHash(item.sourceFingerprint||stale.source);
fs.writeFileSync(history2Path,JSON.stringify(stale));const staleItems=(await api('api/history?id='+id(2))).data.items;assert.equal(staleItems.length,2);assert.ok(staleItems.every(x=>x.sourceChanged&&x.score===JSON.parse(history2Saved).items.find(y=>y.language===x.language).score));
await page.reload();await page.waitForFunction(()=>document.querySelector('[data-id="'+CSS.escape('00000000-0000-0000-0000-000000000002')+'"] .score-note')?.textContent.includes('Historical score'));checks.push('changed analyzer fingerprint preserves and labels historical scores');
const otherRoot=JSON.parse(JSON.stringify(stale));otherRoot.source=otherRoot.source.replace('|','|different-root');fs.writeFileSync(history2Path,JSON.stringify(otherRoot));assert.equal((await api('api/history?id='+id(2))).data.unavailable,true);checks.push('different data root still rejects history');
const invalid=JSON.parse(history2Saved);for(const item of invalid.items){item.score=null;item.level='required';}fs.writeFileSync(history2Path,JSON.stringify(invalid));assert.ok((await api('api/history?id='+id(2))).data.items.every(x=>x.score===null&&x.level==='unknown'));fs.writeFileSync(history2Path,history2Saved);checks.push('invalid historical score cannot retain a red level');
// One completed turn exercises parser -> wrapper -> service -> actual DOM, without a growth baseline.
const oneTurn=(percent,omit)=>[
{type:'session_meta',payload:{id:id(2),model_provider:'fixture'}},
{type:'turn_context',payload:{turn_id:'only-turn',model:'fixture-model'}},
{type:'event_msg',payload:{type:'token_count',info:{last_token_usage:{input_tokens:Math.round(percent*100),cached_input_tokens:Math.floor(percent*60)},model_context_window:10000,total_token_usage:{total_tokens:20000}}}},
{type:'event_msg',payload:{type:'task_complete',turn_id:'only-turn'}}
].map((r,n)=>{if(r.payload?.info&&omit)delete r.payload.info[omit];return JSON.stringify({timestamp:'2025-01-01T00:00:0'+n+'Z',...r})}).join('\n');
await page.reload();await page.waitForFunction(()=>document.querySelectorAll('.task').length===20);
for(const percent of [0,63.83,64,99]){
const score=0;
fs.writeFileSync(session2Path,oneTurn(percent));await page.locator('[data-query="'+id(2)+'"]').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete',{},{timeout:20000});
const result=(await api('api/job?id='+id(2))).data;assert.equal(result.score,score);assert.equal(result.scoreBasis,'traditional');assert.equal(result.contextInputTokens,Math.round(percent*100));assert.equal(result.metadataWarning,false);assert.equal(await page.locator('[data-id="'+id(2)+'"] .scorebar .seg.on').count(),score);assert.equal(await page.locator('[data-id="'+id(2)+'"] .handoff-badge').count(),0);assert.equal(await page.locator('[data-id="'+id(2)+'"] .required-badge').count(),0);
}
for(const omit of ['model_context_window','total_token_usage']){
fs.writeFileSync(session2Path,oneTurn(63.83,omit));await page.locator('[data-query="'+id(2)+'"]').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete',{},{timeout:20000});const partial=(await api('api/job?id='+id(2))).data;assert.equal(partial.contextInputTokens,6383);assert.equal(partial.contextPercent,null);assert.equal(partial.score,0);assert.match(await page.locator('[data-id="'+id(2)+'"] .input-note').textContent(),/6,383/);
}
checks.push('raw request input survives missing window or cumulative counters without adding cached tokens');
fs.writeFileSync(session2Path,session2Original);checks.push('one-turn context changes never alter the traditional score through the full pipeline');

// Exercise the real-mode path using only a synthetic CODEX_HOME, never the user's directory.
await stop();synthetic=false;await start();assert.equal((await api('api/tasks')).data.mode,'local-readonly');assert.equal((await api('api/history?id='+id(2))).data.unavailable,true);checks.push('changed source mode rejects old history');await page.goto(base+'#'+token);await page.waitForFunction(()=>document.getElementById('notice').textContent.length>0);assert.equal(await page.locator('#fixtures').isVisible(),false);await page.locator(`[data-query="${id(1)}"]`).click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete',{},{timeout:20000});checks.push('real-mode branch honors explicit synthetic CODEX_HOME');
const bottoms=await page.evaluate(()=>[...document.querySelectorAll('.layout>section')].map(s=>s.lastElementChild.getBoundingClientRect().bottom));assert.ok(Math.abs(bottoms[0]-bottoms[1])<2);await page.locator('#reportButton').click();const expandedBottoms=await page.evaluate(()=>[...document.querySelectorAll('.layout>section')].map(s=>s.lastElementChild.getBoundingClientRect().bottom));assert.ok(Math.abs(expandedBottoms[0]-expandedBottoms[1])<2);await page.locator('#reportButton').click();checks.push('desktop columns align with details closed and open');await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,'dev8-layout.png'),fullPage:true});
const moveRow=page.locator(`.task[data-id="${id(3)}"]`);await moveRow.locator('[data-move="up"]').click();await page.waitForFunction(id=>document.querySelector('.task.selected')?.dataset.id===id,id(3));assert.equal(await page.locator('#selectedId').textContent(),id(3));await moveRow.locator('[data-move="down"]').click();await page.waitForFunction(()=>!orderBusy);assert.equal(await page.locator('.task.selected').getAttribute('data-id'),id(3));await page.waitForTimeout(3200);assert.equal(await page.locator('.task.selected').getAttribute('data-id'),id(3));await page.locator(`[data-query="${id(1)}"]`).locator('..').getByText('View result',{exact:true}).click();checks.push('moved task stays selected across repeated moves and metadata polling');
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,'dev10-narrow.png'),fullPage:true});checks.push('narrow viewport without horizontal overflow');
assert.ok(fs.readFileSync(path.join(moduleDir,'../check-codex-session.ps1')).equals(original));assert.deepEqual(errors,[]);assert.equal(external,0);checks.push('original unchanged, zero page errors, zero external requests');
await more.click();await page.locator('#shutdown').click();await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('Tool exited'));await stop(true);assert.equal(server.exitCode,0);assert.match(await page.locator('#notice').textContent(),/You can now close this page/);assert.equal(await page.locator('#notice').getAttribute('class'),'exit-notice');assert.equal(await page.evaluate(()=>scrollY),0);await page.screenshot({path:path.join(out,'dev7-exit.png'),fullPage:false});checks.push('UI shutdown stops service and prominently permits closing page');await start();assert.equal((await api('api/history?id='+id(1))).data.items.length,1);await page.goto(base+'#'+token);await page.waitForFunction(()=>document.getElementById('notice').textContent.length>0);assert.match(await page.locator('#time').textContent(),/historical snapshot/);checks.push('UI exit then relaunch restores last successful result');
const blockedWrite=path.join(data,'snapshots',id(1)+'.json.pending');fs.mkdirSync(blockedWrite);await page.evaluate(()=>queryTask('00000000-0000-0000-0000-000000000001',true));await page.waitForFunction(()=>document.getElementById('status').textContent==='Query complete');assert.equal((await api('api/job?id='+id(1))).data.historySaved,false);assert.match(await page.locator('#time').textContent(),/saving history failed/);fs.rmdirSync(blockedWrite);checks.push('snapshot write failure is visible and does not claim durable success');
// Only the isolated test runtime is replaced with a deliberately slow query.
const beforeInterrupted=(await api('api/history?id='+id(1))).data.items;fs.writeFileSync(path.join(data,'runtime/Invoke-IsolatedAnalyzer.ps1'),"[CmdletBinding()]\nparam([string]$TaskId,[string]$ReportPath,[string]$Language,[string]$MetadataPath,[string]$CodexHome)\nStart-Sleep -Seconds 20");await page.locator('[data-query="'+id(1)+'"]').click();await page.waitForFunction(()=>pending.has('00000000-0000-0000-0000-000000000001'));
const childList=cp.spawnSync(ps,['-NoProfile','-NonInteractive','-Command',"@(Get-CimInstance Win32_Process -Filter 'ParentProcessId = "+server.pid+"' | Select-Object -ExpandProperty ProcessId) | ConvertTo-Json -Compress"],{windowsHide:true,encoding:'utf8'});assert.equal(childList.status,0);const childIds=[JSON.parse(childList.stdout)].flat();assert.ok(childIds.length>0);
await more.click();await page.locator('#shutdown').click();await page.waitForFunction(()=>document.getElementById('notice').textContent.includes('Tool exited'));await stop(true);assert.equal(server.exitCode,0);assert.equal(server.signalCode,null);for(const childId of childIds){assert.throws(()=>process.kill(childId,0));}checks.push('exit during slow synthetic query stops only owned query children');await start();assert.deepEqual((await api('api/history?id='+id(1))).data.items,beforeInterrupted);checks.push('interrupted refresh preserves previous successful history across exit');
const roleHome=path.join(data,'fixtures/.codex'),roleStatePath=path.join(roleHome,'.codex-global-state.json');const roleState=JSON.parse(fs.readFileSync(roleStatePath));roleState['local-projects'].second={id:'second',name:'项目 B'};for(const n of [3,4,5,6])roleState['thread-project-assignments'][id(n)]={projectKind:'local',projectId:'second'};fs.writeFileSync(roleStatePath,JSON.stringify(roleState));fs.appendFileSync(path.join(roleHome,'session_index.jsonl'),'\n'+[[3,'普通 A'],[4,'【虚构协调】专项审查者1号'],[5,'【虚构协调】专项执行者1号'],[6,'总指挥1号']].map(([n,name])=>JSON.stringify({id:id(n),thread_name:name})).join('\n')+'\n');await api('api/tasks');const roleOrder=(await api('api/tasks',{action:'group'})).data.tasks;assert.deepEqual(roleOrder.filter(t=>t.project==='项目 B').map(t=>t.id),[6,3,4,5].map(id));await stop();await start();assert.deepEqual((await api('api/tasks')).data.tasks.map(t=>t.id),roleOrder.map(t=>t.id));checks.push('project commander and specialist pairing through API persist across service restart');
// Only synthetic saved results are used for urgency, including stale and invalid scores.
const beforeUrgency=(await api('api/tasks')).data.tasks.map(t=>t.id);
const urgencyTemplate=JSON.parse(fs.readFileSync(path.join(data,'snapshots',id(1)+'.json'),'utf8'));
const urgencyScores=new Map([[id(7),3],[id(8),8],[id(9),10],[id(10),8],[id(11),2],[id(12),null],[id(13),10],[id(14),10],[id(15),1.5]]);
for(const taskId of beforeUrgency){const doc=JSON.parse(JSON.stringify(urgencyTemplate));doc.id=taskId;const item={...doc.items[0],id:taskId,score:urgencyScores.get(taskId)??null,finished:'2099-01-01T00:00:00Z',assessmentVersion:'handoff-score-v6-traditional',run:'urgency-fixture-'+taskId};if(taskId===id(13))item.assessmentVersion='old-rule';if(taskId===id(14))item.sourceFingerprint=doc.source.slice(0,-1)+(doc.source.endsWith('A')?'B':'A');doc.items=[item];fs.writeFileSync(path.join(data,'snapshots',taskId+'.json'),JSON.stringify(doc));}
const eligible=t=>[id(7),id(8),id(9),id(10)].includes(t);
const expectedUrgency=[...beforeUrgency.filter(eligible).sort((a,b)=>urgencyScores.get(b)-urgencyScores.get(a)),...beforeUrgency.filter(t=>!eligible(t))];
const urgencyResponse=await api('api/tasks',{action:'urgency',scores:{[id(11)]:10}});assert.equal(urgencyResponse.status,200,JSON.stringify(urgencyResponse.data));assert.deepEqual(urgencyResponse.data.tasks.map(t=>t.id),expectedUrgency);assert.deepEqual((await api('api/tasks',{action:'urgency'})).data.tasks.map(t=>t.id),expectedUrgency);checks.push('urgency three-plus descending, stable ties and remainder, unknown invalid old and stale excluded, client scores ignored, idempotent');
await stop();await start();assert.deepEqual((await api('api/tasks')).data.tasks.map(t=>t.id),expectedUrgency);await page.goto(base+'#'+token);await page.waitForFunction(()=>tasks.length===20&&recommendations.size===20);assert.equal(await page.locator('#sort').textContent(),'Sort by project');assert.equal(await page.locator('#urgencySort').textContent(),'Sort by handoff urgency');await page.locator('#search').fill('项目 B');await page.locator('#urgencySort').click();await page.waitForFunction(()=>!orderBusy);await page.locator('#search').fill('');assert.deepEqual((await api('api/tasks')).data.tasks.map(t=>t.id),expectedUrgency);assert.equal(await page.evaluate(()=>pending.size),0);await page.locator('#sort').click();await page.waitForFunction(()=>!orderBusy);const regrouped=(await api('api/tasks')).data.tasks.map(t=>t.id);assert.deepEqual((await api('api/tasks',{action:'group'})).data.tasks.map(t=>t.id),regrouped);await page.locator('[data-lang="zh-CN"]').click();await page.waitForFunction(()=>document.documentElement.lang==='zh-CN');assert.equal(await page.locator('#sort').textContent(),'按项目排序');assert.equal(await page.locator('#urgencySort').textContent(),'按交接紧急度排序');await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks.push('both bilingual buttons, filtered full-list sorting, independent project order and restart persistence');

await checkPageExit(page);
const contextProbe=cp.spawnSync(ps,['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(root,'.github/scripts/Test-SessionContextObservation.ps1')],{windowsHide:true,encoding:'utf8',timeout:20000});assert.equal(contextProbe.status,0,contextProbe.stderr);assert.match(contextProbe.stdout,/Context observation regression: PASS/);checks.push('context observation and boundary regression through analyzer functions');
result={count:checks.length,checks,errors,external,browser:browser.version(),mode:'synthetic-only-regression'};
}catch(error){
primaryError=error;
// Persist the original failure before cleanup can consume the supervisor deadline.
console.error(error);
try{fs.writeFileSync(path.join(out,'primary-failure.json'),JSON.stringify({
error:error.stack||String(error),checks,evidence_directory:path.relative(root,out)
},null,2));}catch(saveError){console.error(saveError);}
console.error('Evidence directory: '+path.relative(root,out));
}finally{await finishCleanup(primaryError,[async()=>{if(browser)await browser.close();},()=>stop()]);}
fs.writeFileSync(path.join(out,'result-dev7.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({...result,evidence_directory:path.relative(root,out)}));
})().catch(error=>{
  try {
    fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({
      checks,error:error.stack,cause:error.cause?.stack,
      errors:error instanceof AggregateError?error.errors.map(item=>item.stack||String(item)):[],
      server_exit:server?.exitCode,server_signal:server?.signalCode,evidence_directory:path.relative(root,out)
    },null,2));
  } catch(saveError) {
    console.error(new AggregateError([error,saveError],error.message,{cause:error}));
    process.exitCode=1;
    return;
  }
  console.error(error);
  process.exitCode=1;
});
})().catch(error=>{console.error(error);process.exitCode=1;});
