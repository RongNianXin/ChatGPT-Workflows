import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { inspectTracking, parseArguments } from './Inspect-WorkspaceTracking.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const script = path.join(root, '.github', 'scripts', 'Inspect-WorkspaceTracking.mjs');
const fixtureBase = path.join(root, '.codex-manual-cache', 'tests');
fs.mkdirSync(fixtureBase, { recursive: true });
const fixture = fs.mkdtempSync(path.join(fixtureBase, 'tracking-test-'));
const cleanEnv = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(fixture, 'empty.gitconfig') };
fs.writeFileSync(cleanEnv.GIT_CONFIG_GLOBAL, '');
try {
  const git = args => execFileSync('git', args, {cwd:fixture,encoding:'utf8',env:cleanEnv});
  git(['init','-q']);
  fs.mkdirSync(path.join(fixture, '.git', 'info'), { recursive: true });
  fs.appendFileSync(path.join(fixture, '.git', 'info', 'exclude'), '\nempty.gitconfig\n');
  fs.writeFileSync(path.join(fixture,'result.md'),'ordinary result');
  fs.writeFileSync(path.join(fixture,'private.md'),'private');
  fs.writeFileSync(path.join(fixture,'.env'),'secret');
  fs.mkdirSync(path.join(fixture,'sub'));
  const invoke = (args=[],cwd=fixture,env=cleanEnv) => spawnSync(process.execPath,[script,...args],{cwd,encoding:'utf8',env,timeout:15000});
  let outcome=invoke([],path.join(fixture,'sub'));
  assert.equal(outcome.status,0);
  const result=JSON.parse(outcome.stdout);
  assert.equal(result.mode,'CLASSIFY_ONLY');
  assert.deepEqual(result.safe_candidates,['result.md']);
  assert.equal(result.review_required[0].path,'private.md');
  assert.equal(result.protected[0].path,'.env');
  assert.equal(git(['diff','--cached','--name-only']).trim(),'');
  const foreign = path.join(fixture, 'foreign');
  fs.mkdirSync(foreign);
  execFileSync('git', ['init', '-q'], { cwd: foreign });
  outcome = invoke([`--project-root=${fixture}`], foreign);
  assert.equal(outcome.status, 0, outcome.stderr);
  assert.equal(fs.realpathSync(JSON.parse(outcome.stdout).root), fs.realpathSync(fixture), 'explicit root must bind before the first Git call');
  assert.notEqual(invoke(['--stage-safe']).status,0);
  assert.notEqual(invoke(['--stage-safe','--reviewed-path=.env']).status,0);
  assert.notEqual(invoke(['--stage-safe','--reviewed-path=private.md']).status,0);
  assert.notEqual(invoke(['--stage-safe','--reviewed-path=../outside.md']).status,0);
  fs.appendFileSync(path.join(fixture, '.git', 'info', 'exclude'), '/foreign/\n');
  outcome=invoke(['--stage-safe','--reviewed-path=result.md']);
  assert.equal(outcome.status,0,outcome.stderr);
  assert.equal(git(['diff','--cached','--name-only']).trim(),'result.md');
  const blocked = (args, code, cwd = fixture, env = cleanEnv) => {
    const value = invoke(args, cwd, env);
    assert.equal(value.status, 1, value.stderr);
    const body = JSON.parse(value.stdout);
    assert.equal(body.result, 'BLOCKED');
    assert.equal(body.error.code, code);
    assert.equal(body.complete, false);
    return body;
  };
  blocked(['--unknown'], 'UNKNOWN_ARGUMENT');
  blocked(['--project-root='], 'EMPTY_ARGUMENT');
  blocked([`--project-root=${fixture}`, `--project-root=${foreign}`], 'DUPLICATE_ARGUMENT');
  blocked([`--project-root=${path.join(fixture, 'sub')}`], 'EXPLICIT_ROOT_MISMATCH');
  blocked([`--project-root=${path.join(fixture, 'absent')}`], 'ROOT_UNAVAILABLE');
  blocked([], 'GIT_UNAVAILABLE', fixture, { ...cleanEnv, PATH: '' });
  blocked([], 'GIT_ENVIRONMENT_OVERRIDE', fixture, { ...cleanEnv, GIT_INDEX_FILE: 'do-not-use' });
  blocked([], 'GIT_ENVIRONMENT_OVERRIDE', fixture, { ...cleanEnv, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'anything', GIT_CONFIG_VALUE_0: 'never-print-this' });
  blocked([], 'GIT_ENVIRONMENT_OVERRIDE', fixture, { ...cleanEnv, GIT_TRACE: path.join(fixture, 'trace-must-not-exist') });
  assert(!fs.existsSync(path.join(fixture, 'trace-must-not-exist')));

  const redirects = ['GIT_REDIRECT_STDIN', 'GIT_REDIRECT_STDOUT', 'GIT_REDIRECT_STDERR'];
  for (const name of [...redirects, 'git_redirect_stdout', 'Git_Redirect_Stderr', 'GIT_REDIRECT_FUTURE']) {
    let spawned = false;
    const value = inspectTracking({ projectRoot: fixture, env: { [name]: 'never-disclose-this-target' },
      spawn: () => { spawned = true; return { status: 0, stdout: fixture + '\n' }; } });
    assert.equal(spawned, false, `${name} must be rejected before the first Git process`);
    assert.equal(value.error.code, 'GIT_ENVIRONMENT_OVERRIDE');
    assert.deepEqual(value.error.variables, [name]);
    assert(!JSON.stringify(value).includes('never-disclose-this-target'));
  }
  for (const name of redirects) {
    const target = path.join(fixture, '.git', `${name}-target`);
    const value = blocked([], 'GIT_ENVIRONMENT_OVERRIDE', fixture, { ...cleanEnv, [name]: target });
    assert.deepEqual(value.error.variables, [name]);
    assert(!JSON.stringify(value).includes(target));
    assert(!fs.existsSync(target), `${name} must not create a redirection target`);
    fs.writeFileSync(target, 'preserve-existing-target');
    blocked([], 'GIT_ENVIRONMENT_OVERRIDE', fixture, { ...cleanEnv, [name]: target });
    assert.equal(fs.readFileSync(target, 'utf8'), 'preserve-existing-target');
  }
  console.log('Git redirection preflight: PASS (no spawn, case-insensitive, no disclosed values, CLI targets untouched)');

  const trap = path.join(fixture, '.git', 'external-helper.cjs');
  const marker = path.join(fixture, '.git', 'helper-ran');
  fs.writeFileSync(trap, `require('fs').writeFileSync(${JSON.stringify(marker)}, 'unexpected');`);
  const trapCommand = `"${process.execPath.replaceAll('\\', '/')}" "${trap.replaceAll('\\', '/')}"`;
  const metadata = () => {
    const value = invoke(['--metadata-only']);
    assert.equal(value.status, 2, value.stdout || value.stderr);
    const body = JSON.parse(value.stdout);
    assert.equal(body.result, 'PARTIAL');
    assert.equal(body.complete, false);
    assert.equal(body.mode, 'PATH_INVENTORY_ONLY');
    for (const key of ['safe_candidates', 'tracked_changes', 'staged_paths']) assert(!(key in body));
    return body;
  };
  fs.writeFileSync(path.join(fixture, '.gitattributes'), '*.md filter=test\n');
  for (const type of ['clean', 'process']) {
    git(['config', `filter.test.${type}`, trapCommand]);
    const failure = blocked([], 'EXECUTABLE_GIT_FILTER');
    const stageFailure = blocked(['--stage-safe', '--reviewed-path=not-created.md'], 'EXECUTABLE_GIT_FILTER');
    assert.equal(stageFailure.write_state, 'NOT_STARTED');
    assert(!JSON.stringify(failure).includes(trapCommand));
    assert(!fs.existsSync(marker));
    const beforeMetadata = fs.readFileSync(path.join(fixture, '.git', 'index'));
    assert(metadata().index_entries.some(entry => entry.path === 'result.md'));
    assert(!fs.existsSync(marker), 'path inventory must not execute an applicable filter');
    assert.deepEqual(fs.readFileSync(path.join(fixture, '.git', 'index')), beforeMetadata);
    fs.writeFileSync(path.join(fixture, '.gitattributes'), '*.unmatched-fixture-extension filter=test\n');
    assert.equal(invoke().status, 0, 'registered but inapplicable filters permit read-only classification');
    assert(!fs.existsSync(marker));
    const candidate = `admission-${type}.md`;
    const content = Buffer.from('reviewed fixture\r\nsecond line\r\n');
    fs.writeFileSync(path.join(fixture, candidate), content);
    fs.appendFileSync(path.join(fixture, '.gitattributes'), '*.md text eol=lf\n');
    const entriesBefore = git(['ls-files', '--stage', '-z']).split('\0').filter(Boolean);
    const expectedOid = execFileSync('git', ['hash-object', '--stdin'], {
      cwd: fixture, env: cleanEnv, encoding: 'utf8', input: Buffer.from('reviewed fixture\nsecond line\n')
    }).trim();
    const admittedStage = invoke(['--stage-safe', `--reviewed-path=${candidate}`]);
    assert.equal(admittedStage.status, 0, admittedStage.stdout || admittedStage.stderr);
    assert.deepEqual(JSON.parse(admittedStage.stdout).staged_paths, [candidate]);
    const entriesAfter = git(['ls-files', '--stage', '-z']).split('\0').filter(Boolean);
    assert.deepEqual(entriesAfter.filter(entry => !entry.endsWith(`\t${candidate}`)), entriesBefore);
    assert.equal(git(['rev-parse', `:${candidate}`]).trim(), expectedOid);
    assert.deepEqual(fs.readFileSync(path.join(fixture, candidate)), content);
    assert(!fs.existsSync(marker), 'inapplicable clean/process must never execute during staging');
    const trackedRejection = blocked(['--stage-safe', `--reviewed-path=${candidate}`], 'INELIGIBLE_REVIEWED_PATH');
    assert.equal(trackedRejection.write_state, 'NOT_STARTED');
    fs.writeFileSync(path.join(fixture, '.gitattributes'), '*.md filter=test\n');
    git(['config', '--unset', `filter.test.${type}`]);
  }
  fs.unlinkSync(path.join(fixture, '.gitattributes'));
  git(['config', 'core.fsmonitor', trapCommand]);
  assert.equal(invoke().status, 0);
  assert(!fs.existsSync(marker));
  git(['config', '--unset', 'core.fsmonitor']);

  git(['config', 'filter.test.clean', trapCommand]);
  const attributesFile = path.join(fixture, '.gitattributes');
  const safeAttributes = '*.unmatched-fixture-extension filter=test\n';
  fs.writeFileSync(attributesFile, safeAttributes);
  const c2Index = fs.readFileSync(path.join(fixture, '.git', 'index'));
  assert.equal(invoke().status, 0);
  fs.mkdirSync(path.join(fixture, 'nested'), { recursive: true });
  fs.writeFileSync(path.join(fixture, 'nested', '.gitattributes'), '*.md filter=test\n');
  fs.writeFileSync(path.join(fixture, 'nested', 'data.md'), 'fixture');
  blocked([], 'EXECUTABLE_GIT_FILTER');
  fs.unlinkSync(path.join(fixture, 'nested', '.gitattributes'));
  fs.unlinkSync(path.join(fixture, 'nested', 'data.md'));
  fs.rmdirSync(path.join(fixture, 'nested'));
  for (const value of ['filter', 'filter=unknown', 'filter=false', 'filter=']) {
    fs.writeFileSync(attributesFile, `*.md ${value}\n`);
    assert.equal(invoke().status, 1, value);
  }
  fs.writeFileSync(attributesFile, '*.md -filter\n');
  assert.equal(invoke().status, 0, 'explicitly unset filter is safe');
  fs.writeFileSync(attributesFile, safeAttributes);
  const externalAttributes = path.join(fixture, '.git', 'fixture-attributes');
  fs.writeFileSync(externalAttributes, '*.md filter=test\n');
  git(['config', 'core.attributesFile', externalAttributes]);
  blocked([], 'EXECUTABLE_GIT_FILTER');
  git(['config', '--unset', 'core.attributesFile']);
  fs.writeFileSync(path.join(fixture, '.git', 'info', 'attributes'), '*.md filter=test\n');
  blocked([], 'EXECUTABLE_GIT_FILTER');
  fs.unlinkSync(path.join(fixture, '.git', 'info', 'attributes'));
  for (const key of ['diff.external', 'diff.fixture.command', 'diff.fixture.textconv']) {
    git(['config', key, trapCommand]);
    if (key !== 'diff.external') {
      assert.equal(invoke().status, 0, 'inapplicable named diff helpers are not a global block');
      fs.writeFileSync(attributesFile, safeAttributes + '*.md diff=unregistered-unknown\n');
      blocked([], 'EXECUTABLE_GIT_HELPER');
      fs.writeFileSync(attributesFile, safeAttributes + '*.md diff=fixture\n');
    }
    blocked([], 'EXECUTABLE_GIT_HELPER');
    fs.writeFileSync(attributesFile, safeAttributes);
    git(['config', '--unset', key]);
  }
  for (const name of ['unspecified', 'unset']) {
    for (const kind of ['filter', 'diff']) {
      const key = `${kind}.${name}.${kind === 'filter' ? 'clean' : 'textconv'}`;
      git(['config', key, trapCommand]);
      fs.writeFileSync(attributesFile, `*.md ${kind}=${name}\n`);
      blocked([], 'AMBIGUOUS_ATTRIBUTE_DRIVER');
      assert(!fs.existsSync(marker));
      git(['config', '--unset', key]);
    }
  }
  fs.writeFileSync(attributesFile, safeAttributes);
  const localConfig = path.join(fixture, '.git', 'config');
  const configBeforeInclude = fs.readFileSync(localConfig);
  const includedConfig = path.join(fixture, '.git', 'included-config');
  fs.writeFileSync(includedConfig, `[diff "conditional"]\n textconv = ${JSON.stringify(trapCommand)}\n`);
  const currentBranch = git(['symbolic-ref', '--short', 'HEAD']).trim();
  fs.appendFileSync(localConfig, `\n[includeIf "onbranch:${currentBranch}"]\n path = ${JSON.stringify(includedConfig.replaceAll('\\', '/'))}\n`);
  assert(git(['config', '--includes', '--get', 'diff.conditional.textconv']).trim(), 'conditional include must actually apply');
  fs.writeFileSync(attributesFile, safeAttributes + '*.md diff=conditional\n');
  blocked([], 'EXECUTABLE_GIT_HELPER');
  fs.writeFileSync(attributesFile, safeAttributes);
  fs.writeFileSync(localConfig, configBeforeInclude);
  for (const name of ['GIT_EXTERNAL_DIFF', 'GIT_DIFF_OPTS', 'GIT_EXEC_PATH']) {
    blocked([], 'GIT_ENVIRONMENT_OVERRIDE', fixture, { ...cleanEnv, [name]: trapCommand });
  }
  const lock = path.join(fixture, '.git', 'index.lock');
  fs.writeFileSync(lock, 'owned fixture lock');
  blocked([], 'STABLE_MAINTENANCE_REQUIRED');
  fs.unlinkSync(lock);
  for (const malformed of ['', 'missing\0filter\0unspecified\0']) {
    const value = inspectTracking({ projectRoot: fixture, env: cleanEnv,
      spawn: (file, args, options) => args.includes('check-attr')
        ? { status: 0, stdout: Buffer.from(malformed), stderr: Buffer.alloc(0) } : spawnSync(file, args, options) });
    assert.equal(value.result, 'BLOCKED');
    assert.equal(value.error.code, 'INVALID_ATTRIBUTES');
  }
  let changed = false;
  const attributeDrift = inspectTracking({ projectRoot: fixture, env: cleanEnv,
    spawn: (file, args, options) => {
      const value = spawnSync(file, args, options);
      if (!changed && args.includes('status')) {
        changed = true;
        fs.writeFileSync(attributesFile, '*.md filter=test\n');
      }
      return value;
    } });
  assert.equal(attributeDrift.result, 'BLOCKED');
  assert.equal(changed, true);
  fs.writeFileSync(attributesFile, safeAttributes);
  changed = false;
  const rangeDrift = inspectTracking({ projectRoot: fixture, env: cleanEnv,
    spawn: (file, args, options) => {
      const value = spawnSync(file, args, options);
      if (!changed && args.includes('status')) {
        changed = true;
        fs.writeFileSync(path.join(fixture, 'later.unmatched-fixture-extension'), 'fixture');
      }
      return value;
    } });
  assert.equal(rangeDrift.result, 'BLOCKED');
  fs.unlinkSync(path.join(fixture, 'later.unmatched-fixture-extension'));
  assert(!fs.existsSync(marker), 'all conditional admission counterexamples must leave the helper unexecuted');
  assert.deepEqual(fs.readFileSync(path.join(fixture, '.git', 'index')), c2Index);
  git(['config', '--unset', 'filter.test.clean']);
  fs.writeFileSync(attributesFile, '*.md filter=test\n');
  git(['add', '--', '.gitattributes']);
  fs.unlinkSync(attributesFile);
  git(['config', 'filter.test.clean', trapCommand]);
  blocked([], 'EXECUTABLE_GIT_FILTER');
  assert(!fs.existsSync(marker), 'deleted worktree attributes must use the unsafe index fallback without running the filter');
  git(['config', '--unset', 'filter.test.clean']);
  git(['reset', '-q', '--', '.gitattributes']);
  console.log('Conditional read-only admission: PASS (inapplicable/unset, nested/external/info/cached fallback, unknown attributes, helpers, locks, environment and mid-sampling drift; marker untouched)');

  const staging = path.join(fixture, '.git', 'c3-staging');
  fs.mkdirSync(staging);
  const stageGit = (args, extra = {}) => execFileSync('git', args, {
    cwd: staging, env: cleanEnv, encoding: 'utf8', ...extra
  });
  stageGit(['init', '-q']);
  const stageAttrs = path.join(staging, '.gitattributes');
  const inactiveAttrs = '*.unused-c3 filter=c3\n';
  fs.writeFileSync(stageAttrs, inactiveAttrs);
  fs.writeFileSync(path.join(staging, 'tracked.md'), 'existing fixture');
  stageGit(['add', '--', '.gitattributes', 'tracked.md']);
  stageGit(['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'staging fixture']);
  for (const name of ['reviewed.md', 'unreviewed.md', 'private.md', '.env']) {
    fs.writeFileSync(path.join(staging, name), 'fixture data');
  }
  stageGit(['config', 'filter.c3.clean', trapCommand]);
  stageGit(['config', 'filter.c3.process', trapCommand]);
  const stageIndex = () => fs.readFileSync(path.join(staging, '.git', 'index'));
  const denyStage = (code, extra = {}) => {
    const before = stageIndex();
    let addCalled = false;
    const adapter = extra.spawn ?? spawnSync;
    const value = inspectTracking({ projectRoot: staging, env: cleanEnv, stageSafe: true,
      reviewedPaths: ['reviewed.md'], ...extra,
      spawn: (file, args, options) => {
        if (args.includes('add')) addCalled = true;
        return adapter(file, args, options);
      } });
    assert.equal(value.result, 'BLOCKED', JSON.stringify(value));
    assert.equal(value.error.code, code, JSON.stringify(value));
    assert.equal(value.write_state, 'NOT_STARTED');
    assert.equal(addCalled, false);
    assert.deepEqual(stageIndex(), before);
    assert(!fs.existsSync(marker));
    return value;
  };
  for (const attrs of ['unreviewed.md filter=c3\n', '*.md filter\n',
    '*.md filter=unknown\n', '*.md filter=false\n', '*.md filter=\n']) {
    fs.writeFileSync(stageAttrs, attrs);
    denyStage(attrs === '*.md filter=\n' ? 'INVALID_INVENTORY' : 'EXECUTABLE_GIT_FILTER');
  }
  fs.writeFileSync(stageAttrs, inactiveAttrs);
  for (const name of ['unspecified', 'unset']) {
    for (const kind of ['filter', 'diff']) {
      const key = `${kind}.${name}.${kind === 'filter' ? 'clean' : 'textconv'}`;
      stageGit(['config', key, trapCommand]);
      denyStage('AMBIGUOUS_ATTRIBUTE_DRIVER');
      stageGit(['config', '--unset', key]);
    }
  }
  const stageInfoAttrs = path.join(staging, '.git', 'info', 'attributes');
  fs.writeFileSync(stageInfoAttrs, 'unreviewed.md filter=c3\n');
  denyStage('EXECUTABLE_GIT_FILTER');
  fs.unlinkSync(stageInfoAttrs);
  const stageExternalAttrs = path.join(staging, '.git', 'external-attributes');
  fs.writeFileSync(stageExternalAttrs, 'unreviewed.md filter=c3\n');
  stageGit(['config', 'core.attributesFile', stageExternalAttrs]);
  denyStage('EXECUTABLE_GIT_FILTER');
  stageGit(['config', '--unset', 'core.attributesFile']);
  fs.writeFileSync(stageAttrs, 'unreviewed.md filter=c3\n');
  stageGit(['add', '--', '.gitattributes']);
  fs.writeFileSync(stageAttrs, inactiveAttrs);
  denyStage('EXECUTABLE_GIT_FILTER');
  fs.unlinkSync(stageAttrs);
  denyStage('EXECUTABLE_GIT_FILTER');
  fs.writeFileSync(stageAttrs, inactiveAttrs);
  stageGit(['add', '--', '.gitattributes']);
  for (const malformed of ['', 'reviewed.md\0filter\0unspecified\0']) {
    denyStage('INVALID_ATTRIBUTES', { spawn: (file, args, options) => args.includes('check-attr')
      ? { status: 0, stdout: Buffer.from(malformed), stderr: Buffer.alloc(0) } : spawnSync(file, args, options) });
  }
  denyStage('GIT_INVENTORY_WARNING', { spawn: (file, args, options) => {
    const value = spawnSync(file, args, options);
    if (args.includes('check-attr')) value.stderr = Buffer.from('fixture attribute warning');
    return value;
  } });
  denyStage('INCOMPLETE_GIT_SCOPE', { spawn: (file, args, options) => args.includes('--others')
    ? { status: 0, stdout: Buffer.from('reviewed.md\0unexpanded/\0'), stderr: Buffer.alloc(0) } : spawnSync(file, args, options) });
  stageGit(['config', 'core.sparseCheckout', 'true']);
  denyStage('INCOMPLETE_GIT_SCOPE');
  stageGit(['config', '--unset', 'core.sparseCheckout']);
  for (const key of ['diff.external', 'diff.c3.command', 'diff.c3.textconv']) {
    stageGit(['config', key, trapCommand]);
    if (key !== 'diff.external') fs.writeFileSync(stageAttrs, inactiveAttrs + '*.md diff=c3\n');
    denyStage('EXECUTABLE_GIT_HELPER');
    fs.writeFileSync(stageAttrs, inactiveAttrs);
    stageGit(['config', '--unset', key]);
  }
  for (const [key, value] of [['hook.fixture.event', 'post-index-change'],
    ['hook.fixture.command', trapCommand], ['hook.fixture.enabled', 'false']]) {
    stageGit(['config', key, value]);
    denyStage('EXECUTABLE_GIT_HOOK');
    stageGit(['config', '--unset', key]);
  }
  stageGit(['config', 'hook.fixture.event', 'post-index-change']);
  stageGit(['config', 'hook.fixture.command', trapCommand]);
  denyStage('EXECUTABLE_GIT_HOOK');
  stageGit(['config', '--unset', 'hook.fixture.event']);
  stageGit(['config', '--unset', 'hook.fixture.command']);
  for (const change of ['attributes', 'scope']) {
    let observations = 0, injected = false;
    denyStage(change === 'attributes' ? 'EXECUTABLE_GIT_FILTER' : 'OBSERVATION_CHANGED', {
      spawn: (file, args, options) => {
        if (args.includes('config') && ++observations === 5) {
          injected = true;
          if (change === 'attributes') fs.writeFileSync(stageAttrs, 'unreviewed.md filter=c3\n');
          else fs.writeFileSync(path.join(staging, 'late.md'), 'changed scope');
        }
        return spawnSync(file, args, options);
      }
    });
    assert(injected, 'staging must recheck complete admission after reviewed-path eligibility');
    fs.writeFileSync(stageAttrs, inactiveAttrs);
    if (change === 'scope') fs.unlinkSync(path.join(staging, 'late.md'));
  }
  let stagingObservations = 0, injectedIndex, stageAddCalled = false;
  const indexDrift = inspectTracking({ projectRoot: staging, env: cleanEnv, stageSafe: true,
    reviewedPaths: ['reviewed.md'], spawn: (file, args, options) => {
      if (args.includes('config') && ++stagingObservations === 5) {
        stageGit(['add', '--', 'unreviewed.md']);
        injectedIndex = stageIndex();
      }
      if (args.includes('add')) stageAddCalled = true;
      return spawnSync(file, args, options);
    } });
  assert(injectedIndex);
  assert.equal(indexDrift.error.code, 'OBSERVATION_CHANGED');
  assert.equal(indexDrift.write_state, 'NOT_STARTED');
  assert.equal(stageAddCalled, false);
  assert.deepEqual(stageIndex(), injectedIndex, 'a third-party index change must be preserved');
  stageGit(['reset', '-q', 'HEAD', '--', 'unreviewed.md']);
  const junctionTarget = path.join(staging, '.git', 'junction-target');
  fs.mkdirSync(junctionTarget);
  fs.writeFileSync(path.join(junctionTarget, 'entry.md'), 'linked fixture');
  const junction = path.join(staging, 'linked');
  fs.symlinkSync(junctionTarget, junction, process.platform === 'win32' ? 'junction' : 'dir');
  const linkedFailure = denyStage('INELIGIBLE_REVIEWED_PATH', { reviewedPaths: ['linked/entry.md'] });
  assert.equal(linkedFailure.complete, false);
  denyStage('INELIGIBLE_REVIEWED_PATH', { reviewedPaths: ['reviewed.md', 'linked/entry.md'] });
  denyStage('INELIGIBLE_REVIEWED_PATH', { reviewedPaths: ['linked'] });
  fs.unlinkSync(junction);
  const nestedDirectory = path.join(staging, 'ordinary', 'deeper');
  fs.mkdirSync(nestedDirectory, { recursive: true });
  const deepJunction = path.join(nestedDirectory, 'linked');
  fs.symlinkSync(junctionTarget, deepJunction, process.platform === 'win32' ? 'junction' : 'dir');
  denyStage('INELIGIBLE_REVIEWED_PATH', { reviewedPaths: ['ordinary/deeper/linked/entry.md'] });
  fs.unlinkSync(deepJunction);
  fs.writeFileSync(path.join(nestedDirectory, 'plain.md'), 'ordinary nested fixture');
  fs.writeFileSync(stageAttrs, inactiveAttrs + '*.md -filter\n');
  const hookRoot = path.join(staging, '.git', 'configured-hooks');
  fs.mkdirSync(hookRoot);
  const hookText = `#!/bin/sh\n"${process.execPath.replaceAll('\\', '/')}" "${trap.replaceAll('\\', '/')}"\n`;
  for (const configured of [false, true]) {
    const directory = configured ? hookRoot : path.join(staging, '.git', 'hooks');
    fs.writeFileSync(path.join(directory, 'post-index-change'), hookText, { mode: 0o755 });
    if (configured) stageGit(['config', 'core.hooksPath', directory]);
    const name = `hook-safe-${configured}.md`;
    fs.writeFileSync(path.join(staging, name), 'hook fixture');
    const config = fs.readFileSync(path.join(staging, '.git', 'config'));
    const value = inspectTracking({ projectRoot: staging, env: cleanEnv, stageSafe: true, reviewedPaths: [name] });
    assert.equal(value.result, 'PASS', JSON.stringify(value));
    assert(!fs.existsSync(marker), 'post-index-change must be disabled for this staging call');
    assert.deepEqual(fs.readFileSync(path.join(staging, '.git', 'config')), config);
    fs.unlinkSync(path.join(directory, 'post-index-change'));
    stageGit(['reset', '-q', 'HEAD', '--', name]);
  }
  let addAttempts = 0;
  const failedWrite = inspectTracking({ projectRoot: staging, env: cleanEnv, stageSafe: true,
    reviewedPaths: ['reviewed.md'], spawn: (file, args, options) => {
      const result = spawnSync(file, args, options);
      if (args.includes('add')) {
        addAttempts++;
        assert.equal(result.status, 0);
        return { ...result, status: 128 };
      }
      return result;
    } });
  assert.equal(failedWrite.result, 'BLOCKED');
  assert.equal(failedWrite.write_state, 'UNKNOWN_REQUIRES_READBACK');
  assert.equal(addAttempts, 1, 'an uncertain write must not be replayed');
  assert.equal(stageGit(['diff', '--cached', '--name-only', '-z']), 'reviewed.md\0');
  stageGit(['reset', '-q', 'HEAD', '--', 'reviewed.md']);
  const unsetResult = inspectTracking({ projectRoot: staging, env: cleanEnv, stageSafe: true,
    reviewedPaths: ['reviewed.md', 'ordinary/deeper/plain.md'] });
  assert.equal(unsetResult.result, 'PASS', JSON.stringify(unsetResult));
  assert.deepEqual(unsetResult.staged_paths, ['reviewed.md', 'ordinary/deeper/plain.md']);
  assert.equal(stageGit(['diff', '--cached', '--name-only', '-z']), 'ordinary/deeper/plain.md\0reviewed.md\0');
  assert(!fs.existsSync(marker));
  console.log('Conditional staging admission: PASS (inapplicable clean/process, exact paths and normalized blob OID, unset/nested; applicable/unknown/cached/ambiguous/incomplete/helper/link/warning/final-recheck and index drift rejected before write; hooks disabled per call; markers untouched)');

  for (const args of [['--metadata-only', '--stage-safe'], ['--metadata-only', '--reviewed-path=result.md'],
    ['--metadata-only', '--stage-safe', '--reviewed-path=result.md']]) blocked(args, 'INCOMPATIBLE_MODES');
  for (const options of [{ stageSafe: true }, { reviewedPaths: ['result.md'] }]) {
    let spawned = false;
    const body = inspectTracking({ projectRoot: fixture, metadataOnly: true, ...options,
      spawn: () => { spawned = true; } });
    assert.equal(body.error.code, 'INCOMPATIBLE_MODES');
    assert.equal(spawned, false);
  }
  const excludedNames = ['其他资料/inside.md', 'nest/全局提示词（严禁AI自动修改）/inside.md',
    'nest/中间自用文档.docx', '.CoDeX-MaNuAl-CaChE/inside.md', 'nest/.ENV.local', 'nest/secret.PEM'];
  for (const name of excludedNames) {
    fs.mkdirSync(path.dirname(path.join(fixture, name)), { recursive: true });
    fs.writeFileSync(path.join(fixture, name), 'fixture only');
  }
  assert(!JSON.stringify(metadata()).includes('inside.md'));
  for (const name of excludedNames) git(['add', '--', name]);
  const excludedInventory = metadata();
  for (const name of excludedNames) {
    assert(!excludedInventory.index_entries.some(entry => entry.path === name));
    assert(!excludedInventory.untracked_paths.includes(name));
  }
  git(['reset', '-q', '--', ...excludedNames]);
  const unusual = process.platform === 'win32' ? 'space & [a] 中文 🧪.md' : 'tab\tline\n[a] 中文 🧪.md';
  fs.writeFileSync(path.join(fixture, unusual), 'fixture');
  assert(metadata().untracked_paths.includes(unusual));
  const unicodeNames = ['literal-\ufffd.md', '\ufeffleading-bom.md', '中文 space.md'];
  for (const name of unicodeNames) fs.writeFileSync(path.join(fixture, name), 'UTF8 fixture');
  for (const name of unicodeNames) assert(metadata().untracked_paths.includes(name));
  git(['add', '--', ...unicodeNames]);
  for (const name of unicodeNames) assert(metadata().index_entries.some(entry => entry.path === name));
  // An unborn repository is valid: no HEAD or blob comparison is needed.
  assert(metadata().index_entries.some(entry => entry.path === 'result.md' && entry.stage === 0));

  const identity = ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid'];
  git([...identity, 'commit', '-qm', 'fixture']);
  const snapshot = () => ['index', 'HEAD', 'config'].map(name => fs.readFileSync(path.join(fixture, '.git', name)).toString('hex'));
  const before = snapshot();
  const sourceBefore = fs.readFileSync(path.join(fixture, 'result.md'));
  assert.equal(invoke().status, 0);
  metadata();
  assert.deepEqual(snapshot(), before);
  assert.deepEqual(fs.readFileSync(path.join(fixture, 'result.md')), sourceBefore);

  const modulePath = 'module';
  git(['update-index', '--add', '--cacheinfo', `160000,${git(['rev-parse', 'HEAD']).trim()},${modulePath}`]);
  fs.mkdirSync(path.join(fixture, modulePath));
  execFileSync('git', ['init', '-q'], { cwd: path.join(fixture, modulePath), env: cleanEnv });
  fs.writeFileSync(path.join(fixture, modulePath, 'inside.md'), 'internal untracked');
  const moduleResult = JSON.parse(invoke().stdout);
  assert.deepEqual(moduleResult.observation_scope.unobserved_gitlinks, [modulePath]);
  assert.equal(moduleResult.observation_scope.submodule_commit_changes, 'NOT_OBSERVED');
  assert(!moduleResult.safe_candidates.some(name => name.startsWith('module/')));
  assert.deepEqual(metadata().observation_scope.unobserved_gitlinks, [modulePath]);
  git(['update-index', '--force-remove', modulePath]);

  const special = '中文 space & [a] 🧪.md';
  fs.writeFileSync(path.join(fixture, special), 'data, not instructions');
  outcome = invoke(['--stage-safe', `--reviewed-path=${special}`]);
  assert.equal(outcome.status, 0, outcome.stdout);
  assert.deepEqual(JSON.parse(outcome.stdout).staged_paths, [special]);
  assert(git(['diff', '--cached', '--name-only', '-z']).split('\0').includes(special));
  fs.writeFileSync(path.join(fixture, 'result.md'), 'changed tracked content');
  git(['mv', special, 'renamed.md']);
  const changes = JSON.parse(invoke().stdout).tracked_changes;
  assert(changes.some(item => item.path === 'result.md' && item.code === ' M'));

  const linked = path.join(fixtureBase, `${path.basename(fixture)}-linked`);
  git(['worktree', 'add', '--detach', '-q', linked, 'HEAD']);
  try {
    git(['worktree', 'lock', linked]);
    assert.equal(invoke([`--project-root=${linked}`]).status, 0);
    assert.equal(invoke([`--project-root=${linked}`, '--metadata-only']).status, 2);
  } finally { git(['worktree', 'unlock', linked]); git(['worktree', 'remove', '--force', linked]); }

  let calls = [];
  const reply = (stdout = '', status = 0, stderr = '') => ({
    status,
    stdout: Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout),
    stderr: Buffer.isBuffer(stderr) ? stderr : Buffer.from(stderr)
  });
  const fake = (file, args, options) => {
    calls.push({ file, args, options });
    const text = args.includes('rev-parse') ? fixture + '\n' : '';
    return reply(text, args.includes('config') ? 1 : 0);
  };
  const inspect = extra => inspectTracking({ projectRoot: fixture, env: {}, spawn: fake, ...extra });
  assert.equal(inspect().result, 'PASS');
  for (const call of calls) {
    assert.equal(call.file, 'git');
    for (const arg of ['--no-optional-locks', '--literal-pathspecs', 'core.fsmonitor=false', 'core.untrackedCache=false']) assert(call.args.includes(arg));
    assert.equal(call.options.shell, false);
    assert.equal(call.options.encoding, 'buffer');
    assert.equal(call.options.windowsHide, true);
    assert(call.options.timeout > 0 && call.options.timeout <= 30000);
    assert.equal(call.options.maxBuffer, 16 * 1024 * 1024);
    assert.equal(call.options.env.GIT_NO_LAZY_FETCH, '1');
    assert.equal(call.options.env.GIT_TERMINAL_PROMPT, '0');
  }
  calls = [];
  assert.equal(inspect({ metadataOnly: true }).result, 'PARTIAL');
  assert.equal(calls.length, 5);
  for (const call of calls.filter(call => call.args.includes('ls-files'))) {
    assert(!call.args.includes('--literal-pathspecs'));
    assert(call.args.some(arg => arg.startsWith(':(top,exclude,glob,icase)')));
    assert(!call.args.some(arg => ['status', 'diff', 'add', '--modified', '--eol'].includes(arg)));
    if (call.args.includes('--stage')) assert(call.args.includes('--sparse'));
    else assert(call.args.some(arg => arg.startsWith('--exclude=')));
  }
  let inventoryReads = 0;
  const changedInventory = inspect({ metadataOnly: true, spawn: (file, args, options) => args.includes('--others')
    ? reply(inventoryReads++ ? 'later.md\0' : '') : fake(file, args, options) });
  assert.equal(changedInventory.error.code, 'OBSERVATION_CHANGED');
  assert(!('index_entries' in changedInventory));
  const syntheticOid = 'a'.repeat(40);
  for (const raw of ['truncated', '100644 invalid 0\tfile\0', '\0', 'bad\ufffd\0',
    `100644 ${syntheticOid} 4\tfile\0`, `100644 ${syntheticOid} 0\t\0`,
    `100644 ${syntheticOid} 0\t../outside\0`, `100644 ${syntheticOid} 0\t/absolute\0`,
    `100644 ${syntheticOid} 0\tfile\0\0`]) {
    assert.equal(inspect({ metadataOnly: true, spawn: (file, args, options) => args.includes('--stage')
      ? reply(raw) : fake(file, args, options) }).error.code, 'INVALID_INVENTORY');
  }
  const byteNames = ['\ufeffleading.md', 'literal-\ufffd.md', '中文 space.md', 'tab\tline\n.md'];
  const inventories = args => args.includes('--stage')
    ? byteNames.map(name => `100644 ${syntheticOid} 0\t${name}\0`).join('')
    : byteNames.map(name => `${name}\0`).join('');
  const exactInventory = inspect({ metadataOnly: true, spawn: (file, args, options) => args.includes('ls-files')
    ? reply(inventories(args)) : fake(file, args, options) });
  assert.equal(exactInventory.result, 'PARTIAL');
  assert.equal(exactInventory.complete, false);
  assert.equal(exactInventory.write_state, 'NOT_STARTED');
  assert.deepEqual(exactInventory.index_entries.map(entry => entry.path), byteNames);
  assert.deepEqual(exactInventory.untracked_paths, byteNames);
  const exactStatus = inspect({ spawn: (file, args, options) => args.includes('status')
    ? reply(byteNames.map(name => `?? ${name}\0`).join('')) : fake(file, args, options) });
  assert.equal(exactStatus.result, 'PASS');
  assert.deepEqual(exactStatus.safe_candidates, byteNames);
  assert.deepEqual(exactStatus.staged_paths, []);
  for (const invalid of [Buffer.from([0xff]), Buffer.from([0xc0, 0xaf]),
    Buffer.from([0xe2, 0x82]), Buffer.from([0xed, 0xa0, 0x80])]) {
    for (const operation of ['--stage', '--others', 'status', 'config']) {
      const failed = inspect({ metadataOnly: operation.startsWith('--'), spawn: (file, args, options) => args.includes(operation)
        ? reply(Buffer.concat([Buffer.from(operation === '--stage' ? `100644 ${syntheticOid} 0\t` : operation === 'status' ? '?? ' : ''),
          invalid, Buffer.from('\0')])) : fake(file, args, options) });
      assert.equal(failed.result, 'BLOCKED');
      assert.equal(failed.error.code, 'INVALID_UTF8');
      assert.equal(failed.write_state, 'NOT_STARTED');
      assert(!('index_entries' in failed));
    }
  }
  for (const field of ['stdout', 'stderr']) {
    const lossyString = inspect({ metadataOnly: true, spawn: (file, args, options) => ({
      ...fake(file, args, options), [field]: field === 'stdout' ? fixture + '\n' : ''
    }) });
    assert.equal(lossyString.error.code, 'INVALID_GIT_OUTPUT', 'decoded strings cannot stand in for original bytes');
    const malformed = inspect({ metadataOnly: true, spawn: (file, args, options) => ({
      ...fake(file, args, options), [field]: Buffer.from([0xff])
    }) });
    assert.equal(malformed.error.code, 'INVALID_UTF8');
    assert(!JSON.stringify(malformed).includes('private directory'));
  }
  console.log('UTF8 byte boundary: PASS (literal U+FFFD/BOM and exact names preserved; malformed bytes and lossy string adapters rejected)');
  const oid = git(['rev-parse', 'HEAD:result.md']).trim();
  execFileSync('git', ['update-index', '--index-info'], { cwd: fixture, env: cleanEnv,
    input: [1, 2, 3].map(stage => `100644 ${oid} ${stage}\tconflict.md\n`).join('') });
  assert.deepEqual(metadata().index_entries.filter(entry => entry.path === 'conflict.md').map(entry => entry.stage), [1, 2, 3]);
  git(['update-index', '--force-remove', 'conflict.md']);

  const sparse = path.join(fixture, 'sparse-fixture');
  fs.mkdirSync(sparse);
  const sparseGit = args => execFileSync('git', args, { cwd: sparse, env: cleanEnv, encoding: 'utf8' });
  sparseGit(['init', '-q']);
  for (const directory of ['keep', 'folded']) {
    fs.mkdirSync(path.join(sparse, directory));
    fs.writeFileSync(path.join(sparse, directory, 'file.md'), directory);
  }
  sparseGit(['add', '--', 'keep/file.md', 'folded/file.md']);
  sparseGit([...identity, 'commit', '-qm', 'sparse fixture']);
  sparseGit(['sparse-checkout', 'init', '--cone', '--sparse-index']);
  sparseGit(['sparse-checkout', 'set', 'keep']);
  const sparseIndex = fs.readFileSync(path.join(sparse, '.git', 'index'));
  outcome = invoke(['--metadata-only'], sparse);
  assert.equal(outcome.status, 2, outcome.stdout);
  const sparseResult = JSON.parse(outcome.stdout);
  assert.deepEqual(sparseResult.observation_scope.unexpanded_sparse_directories, ['folded/']);
  assert(!sparseResult.index_entries.some(entry => entry.path === 'folded/file.md'));
  assert.deepEqual(fs.readFileSync(path.join(sparse, '.git', 'index')), sparseIndex);
  sparseGit(['config', 'filter.fixture.clean', trapCommand]);
  const sparseFull = invoke([], sparse);
  assert.equal(sparseFull.status, 1);
  assert.equal(JSON.parse(sparseFull.stdout).error.code, 'INCOMPLETE_GIT_SCOPE');
  assert(!fs.existsSync(marker));
  for (const [code, expected] of [['ETIMEDOUT', 'GIT_TIMEOUT'], ['ENOBUFS', 'GIT_OUTPUT_LIMIT'], ['EACCES', 'GIT_PERMISSION_DENIED']]) {
    const value = inspect({ spawn: () => ({ error: { code }, status: null }) });
    assert.equal(value.error.code, expected);
    assert.equal(value.complete, false);
    const partialFailure = inspect({ metadataOnly: true, spawn: () => ({ error: { code }, status: null }) });
    assert.equal(partialFailure.error.code, expected);
    assert.equal(partialFailure.result, 'BLOCKED');
  }
  const unsupportedSparse = inspect({ metadataOnly: true, spawn: (file, args, options) => args.includes('--sparse')
    ? reply('', 129, 'unsupported') : fake(file, args, options) });
  assert.equal(unsupportedSparse.result, 'BLOCKED');
  assert.equal(unsupportedSparse.error.code, 'GIT_FAILED');
  for (const warningCall of [1, 2, 3, 4]) {
    let metadataCalls = 0;
    const warning = inspect({ metadataOnly: true, spawn: (file, args, options) => {
      const value = fake(file, args, options);
      if (args.includes('ls-files') && ++metadataCalls === warningCall) value.stderr = Buffer.from('warning: private directory could not open: Permission denied');
      return value;
    } });
    assert.equal(warning.result, 'BLOCKED');
    assert.equal(warning.error.code, 'GIT_INVENTORY_WARNING');
    assert(!JSON.stringify(warning).includes('private directory'));
    assert(!('index_entries' in warning));
  }
  for (const stderr of ['', ' \r\n\t']) {
    assert.equal(inspect({ metadataOnly: true, spawn: (file, args, options) => ({ ...fake(file, args, options), stderr: Buffer.from(stderr) }) }).result, 'PARTIAL');
  }
  let elapsed = 0;
  assert.equal(inspect({ now: () => (elapsed += 100), totalTimeoutMs: 50 }).error.code, 'TOTAL_BUDGET_EXCEEDED');
  let observations = 0;
  assert.equal(inspect({ spawn: (file, args, options) => args.includes('status')
    ? reply(observations++ ? '?? later.md\0' : '')
    : fake(file, args, options) }).error.code, 'OBSERVATION_CHANGED');
  assert.equal(inspect({ spawn: (file, args, options) => args.includes('status')
    ? reply('truncated status') : fake(file, args, options) }).error.code, 'INVALID_STATUS');
  assert.equal(inspect({ spawn: () => ({ status: 128, stdout: '', stderr: 'do not disclose' }) }).error.code, 'GIT_FAILED');
  calls = [];
  assert.equal(inspect({ stageSafe: true, reviewedPaths: ['result.md'], spawn: (file, args, options) => args.includes('config')
    ? reply('filter.unset.clean\nsecret-command\0')
    : fake(file, args, options) }).error.code, 'AMBIGUOUS_ATTRIBUTE_DRIVER');
  assert(!calls.some(call => call.args.includes('status')));
  assert.throws(() => parseArguments(['--stage-safe', '--stage-safe']));
  const stagedBeforeRejection = git(['diff','--cached','--name-only']);
  fs.writeFileSync(path.join(fixture,'unreviewed.md'),'left untouched');
  assert.equal(invoke(['--stage-safe','--reviewed-path=unreviewed.md','--reviewed-path=.env']).status,1);
  assert.equal(git(['diff','--cached','--name-only']),stagedBeforeRejection);
  console.log('Workspace tracking hardening: PASS (real CLI roots, environment, filters, fsmonitor, literal names, worktree, source bytes; simulated budgets/limits/drift)');
  console.log('Workspace tracking scanner: PASS (default read-only, repository root, protected paths, explicit reviewed paths, atomic rejection)');
  console.log('Partial inventory: PASS (applicable filters never run, exclusions, unborn HEAD, conflicts, sparse index unchanged, gitlinks, linked worktree, NUL names, drift/parse rejection, CLI exit 2)');
} finally {
  const relative = path.relative(fs.realpathSync(fixtureBase), fs.realpathSync(fixture));
  assert(relative && !relative.startsWith('..') && !path.isAbsolute(relative));
  fs.rmSync(fixture,{recursive:true,force:true});
}
