// Fast scheduling and result-contract checks. Group results here are synthetic.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { groups } from './HandoffTestGroups.mjs';
import { enterSyntheticSuite } from './SyntheticTestRuntime.mjs';
import { runBatch } from './Test-DirectHandoffBatch.mjs';

const runtime = await enterSyntheticSuite(import.meta.url);
const allNames = groups.flatMap(g => g.names);
const lockGroup = 'authorization-and-locks';
const parallel = groups.filter(g => g.id !== lockGroup).map(g => g.id);
async function exercise(scenario) {
  const artifacts = path.join(runtime.artifacts, scenario);
  fs.mkdirSync(artifacts);
  let remainingMs = 90000, active = 0, peak = 0;
  const visited = [], budgets = [], overlaps = [];
  let lockActive = false;
  const fake = {
    artifacts, remaining: () => remainingMs,
    async runNode([, mode, id], { timeoutMs, onStdout }) {
      budgets.push(timeoutMs);
      remainingMs -= 100;
      const result = { status: 0, signal: null, evidence: artifacts };
      if (mode === '--list-cases') {
        const names = scenario === 'bad-listing' ? allNames.slice(1) : allNames;
        if (scenario === 'deadline') remainingMs = 1000;
        return { ...result, stdout: names.map(n => 'CASE: ' + n).join('\r\n') };
      }
      assert.equal(mode, '--group');
      assert.ok(!visited.includes(id));
      visited.push(id);
      if (lockActive || (id === lockGroup && active)) overlaps.push(id);
      if (id === lockGroup) lockActive = true;
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setImmediate(resolve));
      active--;
      if (id === lockGroup) {
        lockActive = false;
        if (scenario === 'lock-timeout') result.error = 'Owned command deadline exceeded';
      }
      let names = groups.find(g => g.id === id).names;
      if (id === groups[0].id) {
        if (scenario === 'failed-exit') result.status = 1;
        if (scenario === 'partial') names = names.slice(1);
        if (scenario === 'timed-out') result.error = 'Owned command deadline exceeded';
      }
      const stdout = names.map(n => 'START: ' + n + '\nPASS: ' + n).join('\n') + '\n';
      onStdout(Buffer.from(stdout.slice(0, 3)));
      onStdout(Buffer.from(stdout.slice(3)));
      return { ...result, stdout };
    }
  };
  const updates = [];
  if (scenario === 'success') {
    await runBatch(fake, update => updates.push(update));
    assert.equal(updates[0].completed, 0);
    assert.ok(updates.some(update => update.waiting.includes(allNames[0])));
    assert.ok(updates.every((update, i) => update.total === allNames.length && (!i || update.completed >= updates[i-1].completed)));
    assert.equal(updates.at(-1).completed, allNames.length);
    assert.equal(updates.at(-1).waiting, '');
  }
  else {
    await assert.rejects(runBatch(fake, update => updates.push(update)));
    if (scenario === 'failed-exit' || scenario === 'timed-out') {
      assert.equal(updates.at(-1).completed, allNames.length);
      assert.match(updates.at(-1).countLabel, /整批另行核验/);
    }
  }
  const report = JSON.parse(fs.readFileSync(path.join(artifacts, 'direct-handoff.json')));
  assert.ok(budgets.every((ms, i) => ms > 0 && (i === 0 || ms < budgets[i - 1])));
  if (scenario === 'bad-listing' || scenario === 'deadline') {
    assert.deepEqual(visited, []);
    assert.ok(report.groups.every(row => row.state === 'NOT_RUN'));
  } else {
    assert.deepEqual(visited, [lockGroup, ...parallel]);
    assert.deepEqual(overlaps, []);
    assert.equal(peak, Math.min(3, parallel.length));
    assert.deepEqual(report.groups.map(g => g.id), groups.map(g => g.id));
    const failed = scenario === 'success' ? null : scenario === 'lock-timeout' ? lockGroup : groups[0].id;
    for (const row of report.groups) assert.equal(row.state, row.id === failed ? 'FAIL' : 'PASS');
  }
}
for (const scenario of ['success', 'failed-exit', 'partial', 'timed-out', 'lock-timeout', 'deadline', 'bad-listing']) await exercise(scenario);
console.log('Direct handoff coordinator contract: PASS (7 synthetic scenarios)');

// Exercise the same Windows process-tree timeout as a group supervisor.
if (process.platform === 'win32') {
  const grandchild = "console.log('GRANDCHILD '+process.pid);setTimeout(()=>{},8000)";
  const parent = `console.log('PARENT '+process.pid);require('node:child_process').spawn(process.execPath,['-e',${JSON.stringify(grandchild)}],{stdio:'inherit',windowsHide:true});`;
  const result = await runtime.runNode(['-e', parent], { timeoutMs: 2000 });
  assert.match(result.error || '', /deadline exceeded/);
  for (const label of ['PARENT', 'GRANDCHILD']) {
    const match = result.stdout.match(new RegExp('^' + label + ' ([0-9]+)\\r?$', 'm'));
    assert.ok(match, label + ' must have actually started');
    assert.throws(() => process.kill(Number(match[1]), 0), { code: 'ESRCH' });
  }
  console.log('Direct handoff Windows supervisor: PASS (real timeout, both recorded PIDs exited)');
}
