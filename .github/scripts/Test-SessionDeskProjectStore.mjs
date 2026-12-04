import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { enterSyntheticSuite } from './SyntheticTestRuntime.mjs';

const suite = await enterSyntheticSuite(import.meta.url);
const folder = fs.mkdtempSync(path.join(suite.artifacts, '项目-'));
const reader = fileURLToPath(new URL('../../实用小工具/Codex会话交接评估/windows-local/Read-DeskMetadata.ps1', import.meta.url));
const id = '00000000-0000-0000-0000-000000000001';
const assignment = { [id]: { projectKind: 'local', projectId: 'p' } };
const projects = name => ({ p: { id: 'p', name } });
const powershell = path.join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
const probe = `
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
. $env:TEST_DESK_READER
$result=Get-DeskMetadata $env:TEST_DESK_HOME @($env:TEST_DESK_ID)
$result[$env:TEST_DESK_ID] | ConvertTo-Json -Compress
`;
function check(expected) {
  const run = suite.runSync(powershell, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
    '-EncodedCommand', Buffer.from(probe, 'utf16le').toString('base64')], {
    encoding: 'utf8', envExtra: { TEST_DESK_READER: reader, TEST_DESK_HOME: folder, TEST_DESK_ID: id }
  });
  assert.equal(run.status, 0, String(run.stderr));
  const metadata = JSON.parse(run.stdout);
  assert.equal(metadata.name, '样本');
  assert.equal(metadata.projectFound, Boolean(expected));
  assert.equal(metadata.project, expected);
  assert.equal(metadata.projectKey, expected ? 'p' : '');
}

fs.writeFileSync(path.join(folder, 'session_index.jsonl'), JSON.stringify({ id, thread_name: '样本' }));
fs.writeFileSync(path.join(folder, '.codex-global-state.json'), JSON.stringify({
  'thread-project-assignments': assignment, 'local-projects': projects('旧项目')
}));
check('旧项目');

const dbPath = path.join(folder, '.codex-global-state.sqlite');
const db = new DatabaseSync(dbPath);
try {
  db.exec('PRAGMA journal_mode=WAL; CREATE TABLE settings(scope TEXT, key TEXT, value TEXT, PRIMARY KEY(scope,key))');
  const put = db.prepare('INSERT OR REPLACE INTO settings VALUES(?,?,?)');
  put.run('global', 'local-projects', JSON.stringify(projects('当前项目')));
  put.run('global', 'thread-project-assignments', JSON.stringify(assignment));
  put.run('other', 'local-projects', JSON.stringify(projects('其他范围')));
  check('当前项目');
  put.run('global', 'local-projects', JSON.stringify(projects('项目已改名')));
  check('项目已改名');
  put.run('global', 'thread-project-assignments', '{}');
  check('');
  put.run('global', 'thread-project-assignments', JSON.stringify({ [id]: { projectKind: 'remote', projectId: 'p' } }));
  check('');
} finally {
  db.close();
}
fs.writeFileSync(dbPath, 'Invalid synthetic database');
check('');
console.log('PASS: legacy JSON, current SQLite over stale JSON, live WAL rename, removed assignment, remote assignment, damaged SQLite');
