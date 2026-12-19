#!/usr/bin/env node
/**
 * Cross-platform (Windows & Linux/macOS) MCP launcher for cclsp (clangd + TypeScript LSP).
 */
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const child = spawn(npx, ['-y', 'cclsp@0.7.0'], {
  cwd: ROOT,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    CCLSP_CONFIG_PATH: resolve(ROOT, '.claude', 'cclsp.json'),
  },
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
