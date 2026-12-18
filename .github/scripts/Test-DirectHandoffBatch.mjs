import fs from 'node:fs';
import { StringDecoder } from 'node:string_decoder';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { groups, assertInventory, assertGroupResult } from './HandoffTestGroups.mjs';
import { enterSyntheticSuite } from './SyntheticTestRuntime.mjs';

const hour = 60 * 60 * 1000;
const cleanupReserve = 10000;
const suite = fileURLToPath(new URL('./Test-Takeover-Handoff.mjs', import.meta.url));

function records(output, prefix) {
  return output.split(/\r?\n/).filter(line => line.startsWith(prefix)).map(line => line.slice(prefix.length));
}

function requireSuccess(result) {
  if (result.error || result.status !== 0 || result.signal) {
    throw new Error(`${result.error || result.signal || 'exit ' + result.status}; evidence: ${result.evidence}`);
  }
}

// The runtime clock covers listing, queueing and all three worker lanes.
// Leave time for child-tree termination and the final evidence report.
export async function runBatch(runtime, notify = message => process.send?.(message)) {
  const report = { inventory: { state: 'NOT_RUN' }, groups: groups.map(({ id }) => ({ id, state: 'NOT_RUN' })) };
  const reportFile = path.join(runtime.artifacts, 'direct-handoff.json');
  const save = () => fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
  const budget = () => {
    const ms = runtime.remaining(hour) - cleanupReserve;
    if (ms <= 0) throw new Error('Shared direct-handoff deadline reached');
    return ms;
  };
  save();
  console.log('Direct handoff batch evidence: ' + reportFile);
  try {
    const listing = await runtime.runNode([suite, '--list-cases'], { timeoutMs: budget() });
    report.inventory.evidence = listing.evidence;
    requireSuccess(listing);
    assertInventory(records(listing.stdout, 'CASE: '));
    report.inventory.state = 'PASS';
  } catch (error) {
    report.inventory.state = 'FAIL';
    report.inventory.error = error.message;
    throw error;
  } finally { save(); }

  const completed = new Set(), active = new Map();
  const total = groups.reduce((sum, group) => sum + group.names.length, 0);
  function progress() {
    notify({ type: 'test-progress', label: '直接接管', countLabel: '用例已回报（整批另行核验） ', completed: completed.size, total,
      waiting: [...active.values()].join('、') });
  }
  // The real CLI lock contest has a fixed 60-second command deadline.
  // Keep it out of contention without resetting the shared batch clock.
  const exclusive = groups.findIndex(g => g.id === 'authorization-and-locks');
  if (exclusive < 0) throw Error('Missing exclusive lock group');
  const pending = groups.map((_, i) => i).filter(i => i !== exclusive);
  async function lane(queue) {
    while (queue.length) {
      const index = queue.shift();
      const group = groups[index], row = report.groups[index];
      try {
        const timeoutMs = budget();
        const groupArtifacts = path.join(runtime.artifacts, group.id);
        fs.mkdirSync(groupArtifacts);
        row.state = 'RUNNING';
        row.artifacts = groupArtifacts;
        row.startedAt = new Date().toISOString();
        save();
        console.log(`Starting handoff group ${group.id} (${group.names.length} cases); evidence: ${groupArtifacts}`);
        active.set(group.id, group.id);
        const decoder = new StringDecoder('utf8');
        progress();
        let tail = '';
        const result = await runtime.runNode([suite, '--group', group.id], {
          // Live output is for progress only. Verdicts use each group's
          // separately captured stdout, never the interleaved console stream.
          timeoutMs, liveOutput: true,
          onStdout(buffer) {
            const lines = (tail + decoder.write(buffer)).split(/\r?\n/);
            tail = lines.pop();
            for (const line of lines) {
              if (line.startsWith('START: ') && group.names.includes(line.slice(7))) {
                active.set(group.id, line.slice(7));
                progress();
              }
              if (!line.startsWith('PASS: ')) continue;
              const name = line.slice(6);
              if (group.names.includes(name) && !completed.has(name)) {
                completed.add(name);
                active.set(group.id, group.id);
                progress();
              }
            }
          }, envExtra: { SYNTHETIC_TEST_ARTIFACT_ROOT: groupArtifacts }
        });
        row.evidence = result.evidence;
        row.passed = records(result.stdout, 'PASS: ');
        requireSuccess(result);
        assertGroupResult(group, row.passed);
        row.state = 'PASS';
      } catch (error) {
        if (row.state === 'RUNNING') row.state = 'FAIL';
        row.error = error.message;
      } finally {
        save();
        active.delete(group.id);
        progress();
        console.log(`Handoff group ${group.id}: ${row.state}${row.error ? '; ' + row.error : ''}`);
      }
    }
  }
  await lane([exclusive]);
  await Promise.all(Array.from({ length: Math.min(3, pending.length) }, () => lane(pending)));
  if (report.groups.some(row => row.state !== 'PASS')) throw new Error('Direct handoff batch incomplete; evidence: ' + reportFile);
  console.log(`Direct handoff batch: PASS (${groups.length} groups, ${groups.reduce((n, g) => n + g.names.length, 0)} cases)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 2) throw new Error('The full batch accepts no case filters or resume options');
  const runtime = await enterSyntheticSuite(import.meta.url, { timeoutMs: hour });
  await runBatch(runtime);
}
