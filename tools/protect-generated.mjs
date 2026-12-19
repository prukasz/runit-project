#!/usr/bin/env node
/**
 * Cross-platform (Windows & Linux/macOS) Claude Code PreToolUse hook (Edit|Write|MultiEdit):
 * Blocks direct edits to generated, build and vendored paths and prints the command to regenerate them.
 */
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const PROTECTED = [
  {
    match: (p) => p === 'runit-esp/components/core/errors/errors.json',
    hint: 'Edit the module *_errors.h / errors_<module>.json and run tools/descriptors/sync.ps1 (or sync.sh) in runit-esp/.',
  },
  {
    match: (p) => p.startsWith('runit-esp/dist/'),
    hint: 'Generated descriptor bundle: run tools/descriptors/sync.ps1 (or sync.sh) in runit-esp/.',
  },
  {
    match: (p) => p.startsWith('runit-app/generated/'),
    hint: 'Generated from firmware descriptors: run `npm run sync` in runit-app/.',
  },
  {
    match: (p) => p.startsWith('runit-app/dist/'),
    hint: 'Generated build output: run `npm run build` in runit-app/.',
  },
  {
    match: (p) => /^runit-esp\/build(_esp32|_host)?\//.test(p),
    hint: 'Generated build directory: rebuild via tools/idf.ps1 (or idf.sh) / tests/host/run.py.',
  },
  {
    match: (p) => p.startsWith('runit-esp/managed_components/') || p.startsWith('runit-app/node_modules/'),
    hint: 'Third-party managed dependency: never edit directly.',
  },
  {
    match: (p) => p.startsWith('runit-esp/tests/host/vendor/'),
    hint: 'Vendored test dependency (Unity / fake-freertos): kept unmodified.',
  },
];

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(raw).tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!file) process.exit(0);

  const rel = relative(ROOT, resolve(file)).replaceAll('\\', '/');
  const key = process.platform === 'win32' ? rel.toLowerCase() : rel;
  const hit = PROTECTED.find((rule) => rule.match(key));
  if (!hit) process.exit(0);

  process.stderr.write(`Blocked edit to generated/vendored path '${rel}'. ${hit.hint}\n`);
  process.exit(2);
});
