#!/usr/bin/env node
/**
 * Cross-platform (Windows & Linux/macOS) checker for active task checklists in `tasks/<branch-slug>.md`.
 *
 * Modes:
 *   node tools/check-tasks.mjs                       list active task files and unchecked counts
 *   node tools/check-tasks.mjs --branch <branch>     git hook mode: fail if matching task file has unchecked `- [ ]`
 *                                                    items (or if committing on dev/main with a finished task file)
 *   node tools/check-tasks.mjs --stop                Claude Code Stop hook: block once if active branch's task file
 *                                                    still has `- [ ]` items or is 100% `[x]` and was not deleted
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TASKS_DIR = join(ROOT, 'tasks');

function slugOf(branch) {
  return branch.replaceAll('/', '-').replaceAll('\\', '-');
}

function findTaskFileForBranch(branch) {
  if (!branch || branch === 'HEAD' || !existsSync(TASKS_DIR)) return null;
  const candidates = [
    join(TASKS_DIR, `${slugOf(branch)}.md`),
    join(TASKS_DIR, `${branch}.md`),
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return null;
}

function parseChecklist(filePath) {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
  const unchecked = [];
  let checked = 0;
  lines.forEach((line, idx) => {
    if (/^\s*[-*]\s+\[\s\]\s+/.test(line)) {
      unchecked.push({ line: idx + 1, text: line.trim() });
    } else if (/^\s*[-*]\s+\[[xX]\]\s+/.test(line)) {
      checked += 1;
    }
  });
  return { unchecked, checked };
}

function activeBranches() {
  const repos = [ROOT, join(ROOT, 'runit-esp'), join(ROOT, 'runit-app')];
  const branches = new Set();
  for (const repo of repos) {
    if (!existsSync(repo)) continue;
    try {
      const b = execFileSync('git', ['-C', repo, 'symbolic-ref', '--short', 'HEAD'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      if (b) branches.add(b);
    } catch {
      // detached or not a repo
    }
  }
  return [...branches];
}

function readStdin() {
  return new Promise((res) => {
    let buf = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => {
      buf += c;
    });
    process.stdin.on('end', () => res(buf));
  });
}

async function main() {
  const args = process.argv.slice(2);

  if (args[0] === '--branch') {
    const branch = args[1] ?? '';
    const file = findTaskFileForBranch(branch);
    if (!file) process.exit(0);

    const rel = `tasks/${slugOf(branch)}.md`;
    const { unchecked, checked } = parseChecklist(file);
    if (unchecked.length > 0) {
      console.error(`[tasks] ERROR: ${rel} still has ${unchecked.length} unchecked item(s):`);
      for (const u of unchecked.slice(0, 8)) {
        console.error(`  L${u.line}: ${u.text}`);
      }
      console.error('[tasks] Finish and verify all items before committing (then delete the task file once done).');
      process.exit(1);
    }
    if (checked > 0) {
      console.error(
        `[tasks] ERROR: All ${checked} items in ${rel} are checked [x], but the file still exists. ` +
          'Delete the completed task file so stale plans do not stay in the repo.'
      );
      process.exit(1);
    }
    process.exit(0);
  }

  if (args[0] === '--stop') {
    const raw = await readStdin();
    let data = {};
    try {
      data = raw.trim() ? JSON.parse(raw) : {};
    } catch {
      process.exit(0);
    }
    if (data.stop_hook_active) process.exit(0);

    const problems = [];
    for (const branch of activeBranches()) {
      const file = findTaskFileForBranch(branch);
      if (!file) continue;
      const rel = `tasks/${slugOf(branch)}.md`;
      const { unchecked, checked } = parseChecklist(file);
      if (unchecked.length > 0) {
        problems.push(
          `${rel} still has ${unchecked.length} unchecked item(s) (e.g. "${unchecked[0].text}"). ` +
            'Finish and verify them, or explicitly report the remaining items for handoff.'
        );
      } else if (checked > 0) {
        problems.push(
          `${rel} has all ${checked} items checked [x] — delete the completed task file before finishing.`
        );
      }
    }
    if (problems.length > 0) {
      console.log(JSON.stringify({ decision: 'block', reason: problems.join(' ') }));
    }
    process.exit(0);
  }

  // Default CLI summary
  if (!existsSync(TASKS_DIR)) {
    console.log('No tasks/ directory.');
    process.exit(0);
  }
  const files = readdirSync(TASKS_DIR).filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md');
  if (!files.length) {
    console.log('No active task files.');
    process.exit(0);
  }
  for (const f of files) {
    const { unchecked, checked } = parseChecklist(join(TASKS_DIR, f));
    console.log(`tasks/${f}: ${checked} done, ${unchecked.length} remaining`);
  }
}

main();
