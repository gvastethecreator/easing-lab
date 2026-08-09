import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const checks = [
  { name: 'format:check', command: 'vp', args: ['fmt', '--check', '.'] },
  { name: 'lint', command: 'vp', args: ['lint', '.'] },
  { name: 'typecheck', command: 'tsc', args: ['--noEmit'] },
  { name: 'unused', command: 'knip', args: ['--production'] },
  { name: 'test', command: 'vitest', args: ['run'] },
  { name: 'build', command: 'vite', args: ['build'] },
  { name: 'metrics', command: 'node', args: ['scripts/collect-metrics.mjs'] },
];
const startedAt = new Date();
const results = [];

for (const check of checks) {
  console.log(`\n[verify] ${check.name}`);
  const logName = check.name.replaceAll(':', '-');
  const result = spawnSync(
    process.execPath,
    ['scripts/run-with-log.mjs', logName, check.command, ...check.args],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      shell: false,
    }
  );

  process.stdout.write(result.stdout ?? '');
  process.stderr.write(result.stderr ?? '');
  results.push({ check: check.name, exitCode: result.status ?? 1 });

  if (result.status !== 0) break;
}

const failed = results.find((result) => result.exitCode !== 0);
const report = {
  startedAt: startedAt.toISOString(),
  finishedAt: new Date().toISOString(),
  status: failed ? 'failed' : 'passed',
  results,
};

mkdirSync(resolve(process.cwd(), 'logs'), { recursive: true });
writeFileSync(resolve(process.cwd(), 'logs/verify.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(`\n[verify] ${report.status.toUpperCase()} — logs/verify.json`);
process.exit(failed?.exitCode ?? 0);
