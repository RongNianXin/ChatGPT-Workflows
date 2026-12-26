import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ruleRoot = '总指挥工作流/第二代总指挥的工作模式/';
export const manualPath = ruleRoot + '01-操作者操作手册.md';
export const metadataPath = ruleRoot + 'templates/OPERATOR_MANUAL_REFERENCES.json';
export const manifestPath = ruleRoot + '规则刷新manifest.json';
export const navigationRecord = '- 补齐或调整操作手册目录；正文、场景编号、提示词和权限不变。验证范围及未验项见本次交付记录。';
export const recordPaths = ['CHANGELOG.md', ruleRoot + '06-复盘与优化规则.md'];
export const versionPaths = ['00-第二代工作流总览.md', '02-总指挥核心规则.md',
  '09-自动化授权与风险分级.md', '10-自动状态索引规范.md', '总指挥轻量交接启动配置.md'].map(p => ruleRoot + p);
const allowed = new Set([manualPath, metadataPath, manifestPath, ...versionPaths, ...recordPaths]);
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const full = reason => ({ profile: 'Full', reason });
const normalizeVersion = text => text.replace(/^版本：\d{4}-\d{2}-\d{2}\.\d+\r?$/m, 'VERSION');
const json = bytes => JSON.parse(bytes.toString('utf8'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// This classifier grants no write/publish rights; unknown content retains full validation.
export function classifyNavigationChanges(changes, readCurrent) {
  try {
    if (!changes.length || !changes.some(c => c.path === manualPath)) return full('No manual navigation change');
    if (changes.some(c => !allowed.has(c.path) || !c.before || !c.after || c.mode !== '100644')) return full('Non-navigation path, deletion, addition or file mode');
    for (const change of changes) {
      const before = change.before.toString('utf8'), after = change.after.toString('utf8');
      if (!Buffer.from(before).equals(change.before) || !Buffer.from(after).equals(change.after)) return full('Invalid UTF-8');
      if (change.path === manualPath) {
        const split = text => {
          if (text.split('## 目录\n').length !== 2 || text.split('## 快速上手\n').length !== 2) throw Error('Ambiguous outline');
          const start = text.indexOf('## 目录\n'), end = text.indexOf('## 快速上手\n');
          if (end <= start) throw Error('Invalid outline');
          return { prefix: text.slice(0, start), toc: text.slice(start + '## 目录\n'.length, end), body: text.slice(end) };
        };
        const old = split(before), current = split(after);
        if (old.prefix !== current.prefix || old.body !== current.body) return full('Manual content outside directory changed');
        // Only ordinary internal link list items and blank lines, no HTML or instructions.
        if (current.toc.split('\n').some(line => line && !/^ *(?:\d+\.|-) \[[^\[\]<>\r\n]+\]\(#[a-z0-9\u3400-\u9fff_-]+\) *$/iu.test(line))) return full('Directory contains other content');
      } else if (recordPaths.includes(change.path)) {
        const insertion = after.slice(before.indexOf('\n') + 1, after.length - (before.length - before.indexOf('\n') - 1));
        if (!/^\n## \d{4}-\d{2}-\d{2}：操作手册导航维护\n\n/.test(insertion) ||
            insertion !== '\n' + insertion.split('\n')[1] + '\n\n' + navigationRecord + '\n' ||
            after !== before.slice(0, before.indexOf('\n') + 1) + insertion + before.slice(before.indexOf('\n') + 1)) return full('Record is not the fixed navigation entry');
      } else if (versionPaths.includes(change.path)) {
        if (normalizeVersion(before) !== normalizeVersion(after) || normalizeVersion(before) === before || normalizeVersion(after) === after) return full('Rule text changed beyond version');
      } else if (change.path === metadataPath) {
        const old = json(change.before), current = json(change.after);
        if (current.manual_sha256 !== hash(readCurrent(manualPath))) return full('Manual metadata digest mismatch');
        delete old.manual_sha256; delete current.manual_sha256;
        if (!same(old, current)) return full('Manual metadata structure changed');
      } else if (change.path === manifestPath) {
        const old = json(change.before), current = json(change.after);
        const permitted = new Set(changes.filter(c => c.path !== manifestPath).map(c => c.path));
        if (!Array.isArray(old.rules) || !Array.isArray(current.rules) || old.rules.length !== current.rules.length) return full('Manifest membership changed');
        const seen = new Set();
        for (let i = 0; i < old.rules.length; i++) {
          const previous = old.rules[i], present = current.rules[i];
          const p = present.path_ref?.startsWith('.github/') || present.path_ref?.startsWith('引用的外部工具/') ? present.path_ref : ruleRoot + present.path_ref;
          if (seen.has(p)) return full('Duplicate manifest member');
          seen.add(p);
          if (!same({ ...previous, sha256: null }, { ...present, sha256: null })) return full('Manifest entry changed');
          if (previous.sha256 !== present.sha256 && (!permitted.has(p) || present.sha256?.toLowerCase() !== hash(readCurrent(p)))) return full('Unrelated or incorrect manifest digest');
        }
        delete old.rule_version; delete current.rule_version;
        old.rules = old.rules.map(r => ({ ...r, sha256: null }));
        current.rules = current.rules.map(r => ({ ...r, sha256: null }));
        if (!same(old, current)) return full('Manifest policy changed');
      }
    }
    return { profile: 'Navigation', reason: 'Only manual directory and bound version/digest metadata changed' };
  } catch { return full('Navigation boundaries or metadata could not be verified'); }
}


const deskRoot = '实用小工具/Codex会话交接评估/';
const deskFiles = new Set([
  'Start-SessionDesk.cmd', 'check-codex-session.ps1', 'windows-local/Start-SessionDesk.cmd',
  'windows-local/Start-SessionDesk.ps1', 'windows-local/Invoke-IsolatedAnalyzer.ps1',
  'windows-local/Read-DeskMetadata.ps1', 'windows-local/desk.html'
].map(p => deskRoot + p));
const kbRoot = '故障排查与解决经验/';
const kbIndex = [kbRoot + 'README.md', kbRoot + 'README.en.md'];
// Only a canonical, indexed case article can enter as a new file.
// A matching extension or an existing ID alone is insufficient.
function caseArticle(p) {
  const m = /^故障排查与解决经验\/0[1-9]-[\p{L}\d、-]+\/(TRB-\d{3})-[\p{L}\d、-]+\/(?:(?:SYS|HTTP-\d{3})-)?\1-[\p{L}\d、-]+\.md$/u.exec(p);
  return m?.[1];
}
// Only opt-in publication areas. These documents have no runtime or rule-loader
// role. A path match only makes a change eligible for digest-bound explicit review.
function referencePath(p) {
  const parts = p.split('/');
  if (parts[0] === '其他 Codex 技巧性提示词' && parts[1] === '非隐私类个性化定制') parts.splice(0,2);
  else if (['公开说明','vibeCoding相关经验总结'].includes(parts[0])) parts.shift();
  else return false;
  if (parts.length > 2 || !parts.at(-1).endsWith('.md')) return false;
  const stem = parts.pop().slice(0,-3);
  return [...parts,stem].every(s => /^[\p{L}\p{N}][\p{L}\p{N}_、（） -]{0,99}$/u.test(s) &&
    s === s.trim() && s.normalize('NFC') === s && !/[Ａ-Ｚａ-ｚ０-９]/u.test(s) &&
    !/^(?:agents?|claude|gemini|skill|instructions|system|rules|prompt|readme|copilot-instructions)$/i.test(s) &&
    !/自用|私密|提示词|权限|配置|脚本|工作流|接管|自动化|密钥|规则/.test(s));
}

function plainReference(text) {
  if (!text.trim() || text.length > 65536 || /[\p{Cf}\p{Cs}\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u2028\u2029]/u.test(text)) return false;
  if (text.includes('\r') && /\r(?!\n)|(?<!\r)\n/.test(text)) return false;
  // Reject markup that embeds code, links, directives or executable content.
  if (/[<\\]|!\[|\]\s*[(\[]|^[ \t]*\[.*\]:|^[ >\t]*(?:---|\+\+\+)|^ {4}|^\t|~~~|```/mu.test(text)) return false;
  if (/(?:javascript|data|file|https?):|(?:^|\s)(?:pwsh|powershell|cmd|curl|wget|sudo|bash|node|python|git)\s|(?:执行|运行)(?:以下|下列|此)?(?:脚本|命令)|(?:绕过|跳过|取消|无需)(?:人工)?(?:授权|审批|验证|全检)|(?:自动|直接)(?:推送|接管|提权)|凭据|私钥|密码|令牌/i.test(text)) return false;
  return true;
}

function reviewableAddition(p) {
  return caseArticle(p) || referencePath(p);
}

// Preserve both raw hashes. Only tolerate the normal Windows checkout mapping
// for reviewed prose, never a filter rewrite, mixed endings or invalid UTF-8.
function matchesCheckout(p, blob, disk) {
  if (blob.equals(disk)) return true;
  if (!referencePath(p) || blob.includes(13) || !disk.includes(13)) return false;
  const text = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(disk);
  return plainReference(text) && Buffer.from(text.replaceAll('\r\n','\n')).equals(blob);
}

function indexedArticle(p, readCurrent) {
  const id = caseArticle(p);
  return id && kbIndex.every(index => {
    const rows = readCurrent(index).toString('utf8').split(/\r?\n/).filter(row => row.startsWith('| `' + id + '` |'));
    return rows.length === 1 && rows[0].endsWith('](<' + p.slice(kbRoot.length) + '>) |');
  });
}

const contractTests = [
  '.github/scripts/Test-OperatorManualReferences.mjs',
  '.github/scripts/Test-OperatorManualExternalEntries.mjs',
  '.github/scripts/Test-WorkflowRefreshContract.mjs'
];
const entryPath = '.github/scripts/Test-Repository.ps1';
const contracts = new Set([...allowed, ...contractTests, entryPath,
  'README.md', 'README.en.md', 'SHOWCASE.md', 'AGENTS.md', ...kbIndex,
  ...['README.md','README.en.md','windows-local/README.md','windows-local/README.en.md'].map(p => deskRoot + p),
  '其他 Codex 技巧性提示词/【图片编辑】蒙版局部生成.md',
  '其他 Codex 技巧性提示词/【图片编辑】通用最高质量生图模板.md',
  '其他 Codex 技巧性提示词/【万能咒语】第一性原理和对抗式审查.md',
  '其他 Codex 技巧性提示词/【万能咒语】通用复杂任务.md',
  '引用的外部工具/外部工具自动对接规范.md', '引用的外部工具/外部工具目录.md',
  ...['03-专项任务卡模板.md','04-状态、目标变更与交接规范.md','05-模型选择与资源策略.md',
    '07-总指挥交接记录模板.md','08-旧版兼容与迁移规范.md','11-操作者协作画像规范.md',
    '规则刷新广播包.md','规则刷新接收回执模板.md','docs/EXECUTION_AND_INDEPENDENT_REVIEW.md',
    'docs/AUTOMATED_TESTING_LESSONS.md','docs/DOCUMENT_REVIEW_STANDARD.md'].map(p => ruleRoot + p)
]);

function onlyModelAssertions(before, after) {
  // Only replace literal, nonempty assertions. Never admit new statements,
  // interpolation, a different loop, fewer checks or other entry changes.
  const pattern = /^    foreach \(\$phrase in @\('[^'\r\n]+'(?:, '[^'\r\n]+'){4}\)\) \{\r?$(?=\n        if \(-not \$strategy\.Contains\(\$phrase\)\))/gm;
  const strip = text => {
    const hits = text.match(pattern);
    const terms = [...(hits?.[0] || '').matchAll(/'([^']+)'/g)].map(m => m[1].trim());
    if (hits?.length !== 1 || new Set(terms).size !== 5 ||
        terms.some(term => !/^[\u4e00-\u9fffA-Za-z0-9 ，、：]+$/u.test(term)))
      throw Error('Unexpected model assertions');
    return text.replace(pattern, '');
  };
  return strip(before) === strip(after);
}

export function classifyContractChanges(changes, readCurrent) {
  try {
    if (!changes.length) return full('No contract delta');
    const changed = new Set(changes.map(c => c.path));
    const review = [];
    const desk = changes.some(({path:p}) => deskFiles.has(p));
    const kb = changes.some(({path:p}) => p.startsWith(kbRoot));
    for (const {path: p, before, after, mode} of changes) {
      const article = caseArticle(p), reference = referencePath(p);
      if ((!contracts.has(p) && !deskFiles.has(p) && !article && !reference) || mode !== '100644' ||
          !after?.length || after.includes(0) || (before === null ? !article && !reference :
            !before?.length || before.includes(0) || before.equals(after))) return full('Unknown, empty, binary or mode-only delta');
      const text = b => new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(b);
      const old = before === null ? '' : text(before), next = text(after);
      if (article && !indexedArticle(p,readCurrent)) return full('Unverified troubleshooting article');
      if (reference && (!plainReference(next) || (before !== null && !plainReference(old)))) return full('Unverified reference content');
      if (reference || deskFiles.has(p) || before === null) review.push(p);
      if (p === entryPath && !onlyModelAssertions(old, next)) return full('Validation entry changed');
      const sensitiveRule = (p.startsWith(ruleRoot) && /^(?:02|03|04|09|10|11)-/.test(p.slice(ruleRoot.length))) ||
        p === '引用的外部工具/外部工具自动对接规范.md';
      if (p === entryPath || p === 'AGENTS.md' || contractTests.includes(p) ||
          (sensitiveRule && normalizeVersion(old) !== normalizeVersion(next))) review.push(p);
      if (p === manifestPath) {
        const prev = json(before), curr = json(after);
        const shape = m => ({...m, rule_version:null, rules:m.rules.map(r => ({...r, sha256:null}))});
        if (!same(shape(prev), shape(curr)) || !curr.rules.length || !curr.rule_version) return full('Manifest structure changed');
        const seen = new Set();
        for (const [i, item] of curr.rules.entries()) {
          const ref = item.path_ref;
          const file = ref.startsWith('.github/') || ref.startsWith('引用的外部工具/') ? ref : ruleRoot + ref;
          if (seen.has(file)) return full('Duplicate rule');
          seen.add(file);
          if (prev.rules[i].sha256 !== item.sha256 &&
              (!changed.has(file) || !contracts.has(file) || hash(readCurrent(file)) !== item.sha256.toLowerCase()))
            return full('Unbound manifest change');
        }
      }
    }
    // A reference cannot confer its own risk assessment on neighboring inputs.
    const reviewPaths = changes.some(c => referencePath(c.path)) ? [...changed] : review;
    return {profile:desk ? 'SessionDesk' : 'Contracts', review_paths:reviewPaths, troubleshooting:kb,
      reason:desk ? 'Contracts plus isolated Session Desk and browser checks' : 'Known contract inputs only'};
  } catch { return full('Unproven contract coverage'); }
}

export function selectCandidate(selection, reviewSha) {
  if (!['Contracts','SessionDesk'].includes(selection.profile) || !selection.review_paths.length) return selection;
  if (/^[0-9a-f]{64}$/.test(reviewSha) && selection.candidate_sha256 === reviewSha) return selection;
  return {...selection, ...full('Review listed diffs before using the scoped checks'), review_required:true, review_profile:selection.profile};
}

// Bound the number of Git launches without reusing observations across requests.
// Only ordinary tracked contract files reach this point. Parse object bodies
// by byte count, not lines (content can include any protocol-looking text).
function batchSources(git, head, paths) {
  const records = (args, pattern) => {
    const rows = new TextDecoder('utf8', {fatal:true}).decode(git(args)).split('\0');
    if (rows.pop() !== '' || rows.length !== paths.size) throw Error('Incomplete path list');
    const refs = new Map();
    for (const row of rows) {
      const hit = pattern.exec(row);
      if (!hit || !paths.has(hit[2]) || refs.has(hit[2])) throw Error('Unexpected entry');
      refs.set(hit[2],hit[1]);
    }
    return refs;
  };
  const base = records(['ls-tree','-r','-z',head,'--',...paths], /^100644 blob ([0-9a-f]{40}|[0-9a-f]{64})\t(.+)$/u);
  const index = records(['ls-files','--stage','-z','--',...paths], /^100644 ([0-9a-f]{40}|[0-9a-f]{64}) 0\t(.+)$/u);
  const ids = [...new Set([...base.values(), ...index.values()])];
  const bytes = git(['cat-file','--batch'], ids.join('\n') + '\n');
  const blobs = new Map();
  let pos = 0;
  for (const id of ids) {
    const eol = bytes.indexOf(10,pos);
    if (eol < 0) throw Error('Missing header');
    const match = /^([0-9a-f]+) blob (\d+)$/u.exec(bytes.toString('utf8',pos,eol));
    if (!match || match[1] !== id) throw Error('Wrong object');
    const end = eol + 1 + Number(match[2]);
    if (bytes[end] !== 10) throw Error('Bad blob size');
    blobs.set(id,bytes.subarray(eol + 1,end));
    pos = end + 1;
  }
  if (pos !== bytes.length) throw Error('Extra data');
  return p => ({before:blobs.get(base.get(p)),staged:blobs.get(index.get(p))});
}

export const unsafeGitEnvironment = () => Object.keys(process.env).some(k => /^GIT_(?!TERMINAL_PROMPT$|OPTIONAL_LOCKS$|PAGER$)/i.test(k));

// Bind full-suite receipts to HEAD, the exact index and the files tested.
// Untracked files enter only through the separately approved additional list.
export function fullSnapshot(root, extras = []) {
  if (unsafeGitEnvironment()) throw Error('Unsafe Git environment for snapshot');
  const git = args => execFileSync('git', ['--no-pager','-C',root,...args],
    {windowsHide:true,timeout:15000,maxBuffer:8*1024*1024});
  if (fs.realpathSync(root) !== fs.realpathSync(git(['rev-parse','--show-toplevel']).toString('utf8').trim()))
    throw Error('Repository root mismatch');
  if (git(['ls-files','-v','-z']).toString('utf8').split('\0').some(row => row && !row.startsWith('H ')))
    throw Error('Index flags may hide working changes');
  const index = git(['ls-files','--stage','-z']);
  const rows = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(index).split('\0');
  if (rows.pop() !== '') throw Error('Incomplete index');
  const names = rows.map(row => {
    const match = /^100(?:644|755) [a-f0-9]{40,64} 0\t(.+)$/u.exec(row);
    if (!match) throw Error('Unsupported or unmerged index entry');
    return match[1];
  });
  const files = [...names,...extras].map((name,i) => {
    const parts = name.split('/');
    if (parts.some(p => !p || p === '.' || p === '..' || /[:\\]/.test(p)) ||
        /^(其他资料|全局提示词（严禁AI自动修改）|\.git)$/i.test(parts[0]) ||
        /自用.*\.docx$/i.test(parts.at(-1))) throw Error('Invalid full validation path');
    let p = root;
    for (const part of parts) {
      p = path.join(p,part);
      const stat = fs.lstatSync(p,{throwIfNoEntry:false});
      if (!stat && i < names.length) return [name,null];
      if (!stat || stat.isSymbolicLink()) throw Error('Linked or missing input');
    }
    const stat = fs.statSync(p);
    if (!stat.isFile()) throw Error('Expected regular file');
    return [name,stat.mode,hash(fs.readFileSync(p))];
  });
  return hash(JSON.stringify([git(['rev-parse','--verify','HEAD']).toString().trim(),hash(index),files]));
}

export function inspectRepositoryValidationScope(root, { additionalPaths = [], reviewSha } = {}) {
  const git = (args, input) => execFileSync('git', ['--no-pager', '--literal-pathspecs', '-C', root, ...args], { input, windowsHide: true, timeout: 15000, maxBuffer: 8 * 1024 * 1024 });
  try {
    if (unsafeGitEnvironment()) return full('Git environment overrides require full validation');
    if (fs.realpathSync(root) !== fs.realpathSync(git(['rev-parse', '--show-toplevel']).toString('utf8').trim())) return full('Repository root mismatch');
    const head = git(['rev-parse', '--verify', 'HEAD^{commit}']).toString('utf8').trim();
    const hiddenIndexFlags = git(['ls-files', '-v', '-z']).toString('utf8').split('\0').filter(Boolean).some(line => !line.startsWith('H '));
    const paths = new Set();
    const layers = [];
    for (const args of [['diff', 'HEAD'], ['diff', '--cached', 'HEAD'], ['diff']]) {
      const entries = git([...args, '--no-ext-diff', '--no-textconv', '--no-renames', '--name-only', '-z', '--']).toString('utf8').split('\0').filter(Boolean);
      layers.push(entries);
      for (const p of entries) paths.add(p);
    }
    if (layers[1].length && layers[2].length) return { profile: 'Blocked', reason: 'Index and worktree differ; tests cannot certify a different staged candidate' };
    if (hiddenIndexFlags) return { profile: 'Blocked', reason: 'Index flags may hide working changes; candidate consistency cannot be certified' };
    const untracked = new Set(git(['ls-files','--others','--exclude-standard','-z']).toString('utf8').split('\0').filter(Boolean));
    const extras = new Set(additionalPaths);
    if (extras.size !== additionalPaths.length) return full('Duplicate extra input');
    for (const p of extras) {
      if (!reviewableAddition(p) || !untracked.has(p) || paths.has(p)) return full('Unproven extra input');
      paths.add(p);
    }
    const untrackedExcluded = untracked.size - extras.size;
    if (!paths.size) return {profile:'NoTrackedChanges', head, untracked_excluded:untrackedExcluded,
      reason:'No tracked changes. Check untracked files and unpushed commits separately. No checks certified.'};
    const outside = [...paths].filter(p => !contracts.has(p) && !deskFiles.has(p) && !reviewableAddition(p));
    if (outside.length) return { ...full('Changed path outside contract scope'), full_paths:outside, untracked_excluded:untrackedExcluded };
    const diff = ['diff','--no-ext-diff','--no-textconv','--no-renames','HEAD'];
    if (git([...diff,'--summary','--diff-filter=a','--']).length)
      return full('Removal, type or file mode change');
    const additions = new Set(git([...diff,'--name-only','--diff-filter=A','-z','--']).toString('utf8').split('\0').filter(Boolean));
    if ([...additions].some(p => !reviewableAddition(p))) return full('Unverified addition');
    const readCurrent = p => {
      let current = root;
      for (const part of p.split('/')) {
        current = path.join(current, part);
        if (fs.lstatSync(current).isSymbolicLink()) throw Error('Linked path');
      }
      if (!fs.statSync(current).isFile()) throw Error('Non-file');
      return fs.readFileSync(current);
    };
    const changes = [];
    const existing = new Set([...paths].filter(p => !extras.has(p) && !additions.has(p)));
    const sources = existing.size ? batchSources(git, head, existing) : null;
    for (const p of paths) {
      const after = readCurrent(p), mode = '100644';
      if (extras.has(p) || additions.has(p)) {
        if (fs.statSync(path.join(root,p)).mode & 0o111) return full('Executable extra input');
        const staged = additions.has(p);
        let stagedHash = null;
        if (staged) {
          const row = git(['ls-files','--stage','-z','--',p]).toString('utf8');
          if (!/^100644 [a-f0-9]{40,64} 0\t/.test(row) || !row.endsWith('\t'+p+'\0')) return full('Unsupported added file mode');
          const blob = git(['cat-file','blob',':'+p]);
          stagedHash = hash(blob);
          if (!matchesCheckout(p,blob,after)) return {profile:'Blocked',reason:'Added file does not match staged bytes'};
        }
        changes.push({path:p, before:null, after, mode, staged_sha256:stagedHash});
        continue;
      }
      const {before,staged} = sources(p);
      if (!staged.equals(before) && !matchesCheckout(p,staged,after)) return {profile:'Blocked',reason:'Staged and working changes disagree'};
      if (before.equals(after) && !staged.equals(before)) return {profile:'Blocked',reason:'Staged changes hidden by worktree'};
      changes.push({ path: p, before, after, mode, staged_sha256: hash(staged) });
    }
    const navigation = classifyNavigationChanges(changes, readCurrent);
    const selection = navigation.profile === 'Navigation' ? navigation : classifyContractChanges(changes, readCurrent);
    const fingerprints = [...allowed].filter(p => fs.existsSync(path.join(root, p))).map(p => [p, hash(readCurrent(p))]);
    return selectCandidate({ ...selection, head, changed_count: paths.size, untracked_excluded: untrackedExcluded,
      candidate_sha256: hash(JSON.stringify({ head, changes: changes.map(c => [c.path, c.before && hash(c.before), hash(c.after), c.staged_sha256]), fingerprints })),
      coverage:'HEAD, index, working changes and named extras only. No staging or publication rights.' }, reviewSha);
  } catch {
    return fs.existsSync(root) ? {profile:'Blocked',reason:'Cannot verify repository state. Check Git reads and the index before retrying.'}
      : full('Repository evidence unavailable or ambiguous');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const flags = process.argv.slice(2);
  const review = flags.find(a => /^--review=[0-9a-f]{64}$/.test(a));
  if (flags[0] === '--snapshot') console.log(fullSnapshot(root,flags.slice(1)));
  else if (flags.some(a => a !== '--additional-files' && !a.startsWith('--extra=') && a !== review)) { console.error('usage: node Inspect-RepositoryValidationScope.mjs [--extra=PATH ...] [--review=SHA256]'); process.exitCode = 2; }
  else console.log(JSON.stringify(inspectRepositoryValidationScope(root, {
    additionalPaths: flags.includes('--additional-files') ? ['explicit'] : flags.filter(a => a.startsWith('--extra=')).map(a => a.slice(8)), reviewSha:review?.slice(9)
  })));
}
