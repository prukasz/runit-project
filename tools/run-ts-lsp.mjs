#!/usr/bin/env node
/**
 * Cross-platform (Windows & Linux/macOS) TypeScript Language Server launcher for cclsp.
 */
import { spawn } from 'node:child_process';

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const extraArgs = process.argv.slice(2);
const args = ['-y', '-p', 'typescript', '-p', 'typescript-language-server', 'typescript-language-server', '--stdio', ...extraArgs];

const child = spawn(npx, args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

child.on('error', (err) => {
  console.error(`[run-ts-lsp] Failed to launch typescript-language-server: ${err.message}`);
  process.exit(1);
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
