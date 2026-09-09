import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const generatedPaths = [
  '.cache',
  '.tmp',
  '.turbo',
  '.vite',
  '.vite-plus',
  'coverage',
  'dist',
  'dist-ssr',
  'test-results',
  'playwright-report',
  'junit.xml',
  'tsconfig.tsbuildinfo',
  '.scratch/research',
];

const insideRoot = (target) => target.startsWith(`${root}${path.sep}`);

for (const relativePath of generatedPaths) {
  const target = path.resolve(root, relativePath);
  if (!insideRoot(target)) throw new Error(`Unsafe cleanup target: ${target}`);
  await rm(target, { force: true, recursive: true });
}

const logsDirectory = path.join(root, 'logs');
for (const entry of await readdir(logsDirectory, { withFileTypes: true }).catch(() => [])) {
  if (entry.name === '.gitkeep') continue;
  const target = path.join(logsDirectory, entry.name);
  if (!insideRoot(target)) throw new Error(`Unsafe cleanup target: ${target}`);
  await rm(target, { force: true, recursive: true });
}

const reportsDirectory = path.join(root, '.scratch', 'reports');
for (const report of await readdir(reportsDirectory, { withFileTypes: true }).catch(() => [])) {
  if (!report.isDirectory()) continue;
  const reportDirectory = path.join(reportsDirectory, report.name);
  for (const entry of await readdir(reportDirectory, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory() || !entry.name.startsWith('chrome-')) continue;
    const target = path.join(reportDirectory, entry.name);
    if (!insideRoot(target)) throw new Error(`Unsafe cleanup target: ${target}`);
    await rm(target, { force: true, recursive: true });
  }
}

console.log('Removed generated output, logs, and browser profiles.');
