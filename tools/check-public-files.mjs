#!/usr/bin/env node
// Stops private data before it becomes public (GitHub keeps every push in its history).
//   node tools/check-public-files.mjs              all tracked files as committed (HEAD)
//   node tools/check-public-files.mjs --push       git pre-push hook: only files changed by the push
//   node tools/check-public-files.mjs --install    install that hook in this clone
// Found values are never printed, only file, line and kind.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 30 });
const SECRETS = [
  ['Google/Gemini key', /AIza[0-9A-Za-z_-]{35}/], ['Google key', /\bAQ\.Ab[0-9A-Za-z_-]{30,}/],
  ['OpenAI/Anthropic key', /\bsk-(?:proj-|svcacct-|ant-)[A-Za-z0-9_-]{24,}|\bsk-[A-Za-z0-9]{40,}/],
  ['ElevenLabs key', /\bsk_[0-9a-f]{40,}/], ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['AWS key', /\bAKIA[0-9A-Z]{16}\b/], ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY/],
  ['key or token in code', /(?:api_?key|token|secret|openaip_key)["']?\s*[:=]\s*["'][0-9a-f]{32,64}["']/i],
  ['webhook address', /https:\/\/hook\.[a-z0-9.]*make\.com\/[a-z0-9]{16,}/]
];
// Placeholder names that may appear in paths of examples and tests.
const SAFE_USERS = new Set(['pilot', 'x', 'me', 'deinname', 'user', 'name', 'runner', 'public', 'test', 'tester', 'example']);
const PRIVATE_FILES = /(^|\/)(\.claude|\.codex|\.wrangler|node_modules)\/|(^|\/)(sim-test\.js|private-values|key\.env[^/]*|\.env(?!\.example)[^/]*|tracker-config\.json|\.DS_Store|desktop-settings\.json)$|^analysis\/local-backups\//;
const BINARY = /\.(png|jpe?g|webp|gif|ico|mp3|m4a|wav|aiff|zip|gz|exe|bin|ttf|woff2?|dds|ktx2|pdf|wasm)$/i;

// Invented PINs of tests and examples. A PIN in code that is not listed here stops the push.
const EXAMPLE_PINS = new Set(['0000', '0003', '0004', '1000', '1111', '1234', '123456', '1357', '190210', '2000', '2222', '2468', '3333', '4321', '4444', '4711', '5555', '654321', '6666', '8642', '90210', '9999']);
// Real PINs and similar, one value per line in .git/private-values: local only, never committed.
function localPrivateValues() {
  try {
    const dir = git('rev-parse', '--git-common-dir').toString().trim();
    return fs.readFileSync(path.join(dir, 'private-values'), 'utf8').split('\n').map((value) => value.trim()).filter(Boolean);
  } catch (_) { return []; }
}
const PRIVATE_VALUES = localPrivateValues();

export function findings(file, text, privateValues = PRIVATE_VALUES) {
  const values = privateValues.map((value) => new RegExp(`(?<![A-Za-z0-9])${value.replace(/[^A-Za-z0-9]/g, '\\$&')}(?![A-Za-z0-9])`));
  const result = [];
  if (PRIVATE_FILES.test(file)) result.push({ file, line: 1, kind: 'private file' });
  text.split('\n').forEach((line, index) => {
    if (line.length < 2000) for (const match of line.matchAll(/pin["']?\s*[:=,]\s*["'`](\d{4,8})["'`]/gi)) {
      if (!EXAMPLE_PINS.has(match[1])) { result.push({ file, line: index + 1, kind: 'PIN in code (real? invented ones belong in EXAMPLE_PINS)' }); break; }
    }
    // Very long lines are data files (airports, cities), where such numbers are elevations or counts.
    if (line.length < 2000 && /pin|pilot|sync_?id|relay/i.test(line) && values.some((pattern) => pattern.test(line))) result.push({ file, line: index + 1, kind: 'private PIN or value' });
    for (const [kind, pattern] of SECRETS) if (pattern.test(line)) result.push({ file, line: index + 1, kind });
    for (const match of line.matchAll(/(?:\/Users\/|[A-Za-z]:(?:\\+|\/)Users(?:\\+|\/))([A-Za-z0-9._-]+)/g)) {
      if (!SAFE_USERS.has(match[1].toLowerCase())) { result.push({ file, line: index + 1, kind: 'user folder path' }); break; }
    }
    if (/[A-Za-z0-9._%+-]+@(?:icloud|me|gmail|gmx|web|outlook|hotmail|privaterelay\.appleid)\.(?:com|de|net)\b/i.test(line) && !/OFL\.txt$/.test(file)) {
      result.push({ file, line: index + 1, kind: 'private mail address' });
    }
  });
  return result;
}

function check(revision, files) {
  const found = [];
  for (const file of files) {
    if (!file) continue;
    if (BINARY.test(file)) { if (PRIVATE_FILES.test(file)) found.push({ file, line: 1, kind: 'private file' }); continue; }
    let content;
    try { content = git('show', `${revision}:${file}`); } catch (_) { continue; }
    if (content.subarray(0, 4000).includes(0)) continue;
    found.push(...findings(file, content.toString('utf8')));
  }
  return found;
}
function report(found) {
  for (const item of found.slice(0, 40)) console.error(`PRIVATE  ${item.file}:${item.line}  ${item.kind}`);
  if (found.length) console.error(`\n${found.length} finding(s). Remove them and amend the commits before pushing. The values must not reach GitHub, deleting later is too late.`);
  return found.length ? 1 : 0;
}
// Every commit of the push counts: a key added and removed again would still be public.
function checkPush() {
  const found = [];
  const remote = process.argv[process.argv.indexOf('--push') + 1] || 'origin';
  for (const line of fs.readFileSync(0, 'utf8').split('\n')) {
    const [, local, , remoteSha] = line.split(' ');
    if (!local || /^0+$/.test(local)) continue;
    let range = [local, '--not', `--remotes=${remote}`];
    if (remoteSha && !/^0+$/.test(remoteSha)) { try { git('cat-file', '-e', remoteSha); range = [`${remoteSha}..${local}`, '--not', '--remotes']; } catch (_) { /* unknown here */ } }
    for (const commit of git('rev-list', ...range).toString().split('\n').filter(Boolean)) {
      found.push(...findings(`commit message ${commit.slice(0, 9)}`, git('log', '-1', '--format=%B', commit).toString()));
      const files = git('diff-tree', '--root', '--no-commit-id', '--name-only', '-r', '-z', '--diff-filter=AM', commit).toString().split('\0');
      found.push(...check(commit, files));
    }
  }
  return report(found);
}
function install() {
  const hook = path.join(git('rev-parse', '--git-common-dir').toString().trim(), 'hooks', 'pre-push');
  if (fs.existsSync(hook)) { console.error('A pre-push hook already exists, nothing changed.'); return 1; }
  // Old worktrees do not have this file yet; they must still be able to push.
  fs.writeFileSync(hook, '#!/bin/sh\nroot="$(git rev-parse --show-toplevel)"\n[ -f "$root/tools/check-public-files.mjs" ] || exit 0\nexec node "$root/tools/check-public-files.mjs" --push "$1"\n', { mode: 0o755 });
  console.log(`Installed ${hook}`);
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--install')) process.exitCode = install();
  else if (process.argv.includes('--push')) process.exitCode = checkPush();
  else {
    const files = git('ls-tree', '-r', '-z', '--name-only', 'HEAD').toString().split('\0').filter((file) => !file.startsWith('obstacles/tiles') && !/^obstacles\/.*-tiles\//.test(file));
    process.exitCode = report(check('HEAD', files));
    if (!process.exitCode) console.log(`ok, ${files.length} files`);
  }
}
