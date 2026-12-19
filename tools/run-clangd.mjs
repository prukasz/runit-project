#!/usr/bin/env node
/**
 * Cross-platform (Windows & Linux/macOS) clangd launcher.
 * Finds ESP-IDF's esp-clangd (under IDF_TOOLS_PATH, C:\Espressif\tools or ~/.espressif/tools)
 * or falls back to `clangd` on PATH. Extra CLI arguments are forwarded (e.g. --version).
 */
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const isWin = process.platform === 'win32';
const exeName = isWin ? 'clangd.exe' : 'clangd';

function findEspClangd() {
  const roots = [
    process.env.IDF_TOOLS_PATH,
    isWin ? 'C:\\Espressif\\tools' : join(homedir(), '.espressif', 'tools'),
  ].filter(Boolean);

  for (const root of roots) {
    for (const toolDir of ['esp-clangd', 'esp-clang']) {
      const base = join(root, toolDir);
      if (!existsSync(base)) continue;
      const versions = readdirSync(base).sort().reverse();
      for (const ver of versions) {
        const candidate = join(base, ver, toolDir, 'bin', exeName);
        if (existsSync(candidate)) return candidate;
      }
    }
  }
  return exeName;
}

const clangd = process.env.RUNIT_CLANGD || findEspClangd();
const userArgs = process.argv.slice(2);
const args = userArgs.length
  ? userArgs
  : [
      '--background-index',
      '--query-driver=**/xtensa-esp*-elf-*,**/riscv32-esp-elf-*,**/gcc*',
      '--header-insertion=never',
      '--log=error',
    ];

const child = spawn(clangd, args, { stdio: 'inherit' });
child.on('error', (err) => {
  console.error(`[run-clangd] Failed to launch '${clangd}': ${err.message}`);
  process.exit(1);
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
