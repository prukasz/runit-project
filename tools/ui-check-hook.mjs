#!/usr/bin/env node
/**
 * Cross-platform (Windows & Linux/macOS) Claude Code hook enforcing UI kit rules and visual inspection:
 *
 *   --edit (PostToolUse: Edit|Write|MultiEdit):
 *     - Marks the session as needing visual inspection whenever a `.tsx` or `.css` file under
 *       `runit-app/src/` is edited (`<tmpdir>/runit-ui-edit-<session>`).
 *     - Runs `check-ui.mjs` on edited `.tsx` files outside `src/ui/components/` and exits with code 2
 *       on violations so the agent fixes raw markup/classes immediately.
 *
 *   --stop (Stop):
 *     - Blocks finishing the turn once if a UI edit marker exists and `<tmpdir>/runit-shot.png` is
 *       missing or older than the last UI edit, prompting the agent to capture (`npm run shot`) and
 *       visually inspect the PNG. On the second stop (`stop_hook_active`), lets the turn end so an
 *       unreachable desktop app never causes an infinite loop.
 */
import { existsSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkUi, formatFindings, isCheckedUiFile } from '../runit-app/tools/check-ui.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const APP_SRC = resolve(ROOT, 'runit-app', 'src');
const TEMP = tmpdir();
const SHOT = join(TEMP, 'runit-shot.png');

const norm = (p) => (process.platform === 'win32' ? resolve(p).toLowerCase() : resolve(p));
const isUiFile = (file) => {
  if (!file || !/\.(tsx|css)$/i.test(file)) return false;
  const n = norm(file);
  const prefix = norm(APP_SRC) + (process.platform === 'win32' ? '\\' : '/');
  return n.startsWith(prefix);
};

const safeSession = (id) => String(id || 'none').replace(/[^a-zA-Z0-9._-]/g, '_');
const markPath = (session) => join(TEMP, `runit-ui-edit-${safeSession(session)}`);

function readStdin() {
  return new Promise((resolvePromise) => {
    let buf = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      buf += chunk;
    });
    process.stdin.on('end', () => resolvePromise(buf));
  });
}

async function main() {
  const mode = process.argv[2];
  const raw = await readStdin();
  let data = {};
  try {
    data = raw.trim() ? JSON.parse(raw) : {};
  } catch {
    process.exit(0);
  }

  const mark = markPath(data.session_id);

  if (mode === '--edit') {
    const file = data.tool_input?.file_path;
    if (!file) process.exit(0);

    if (isUiFile(file)) {
      writeFileSync(mark, String(Date.now()));
    }

    if (existsSync(file) && isCheckedUiFile(file)) {
      const findings = checkUi([file]);
      if (findings.length) {
        process.stderr.write(
          `Use the shared UI components (runit-app/src/ui/components, see runit-app/AGENTS.md) instead of raw markup:\n${formatFindings(findings)}\nAdd a "ui-raw: <reason>" comment if a line must stay raw.\n`
        );
        process.exit(2);
      }
    }
    process.exit(0);
  }

  if (mode === '--stop') {
    if (!existsSync(mark)) process.exit(0);

    const markTime = statSync(mark).mtimeMs;
    if (existsSync(SHOT) && statSync(SHOT).mtimeMs > markTime) {
      unlinkSync(mark);
      process.exit(0);
    }

    if (data.stop_hook_active) {
      unlinkSync(mark);
      process.exit(0);
    }

    console.log(
      JSON.stringify({
        decision: 'block',
        reason:
          'UI files in runit-app/src (.tsx/.css) were modified without a fresh screenshot. Inspect via remote debugging: ' +
          '(1) in runit-app, run `npm run shot` (uses CDP port 9345); ' +
          '(2) if port 9345 is not open, start the desktop app in background with `npm run app -- --remote-debugging-port=9345`; ' +
          '(3) open each changed screen/state with `npm run shot -- --eval "<js>"` and Read the printed PNG. ' +
          'If the app cannot run here, state plainly that the screen was not visually checked.',
      })
    );
    process.exit(0);
  }
}

main();
