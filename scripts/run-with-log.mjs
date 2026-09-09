import { createWriteStream, existsSync, mkdirSync } from 'node:fs';
import { delimiter, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const [logName, command, ...args] = process.argv.slice(2);

if (!logName || !command) {
  console.error('Usage: node scripts/run-with-log.mjs <log> <command> [...args]');
  process.exit(1);
}

if (!/^[a-z0-9-]+$/i.test(logName)) {
  console.error(`Invalid log name: ${logName}`);
  process.exit(1);
}

const logsDirectory = resolve(process.cwd(), 'logs');
mkdirSync(logsDirectory, { recursive: true });

const logPath = resolve(logsDirectory, `${logName}.log`);
const log = createWriteStream(logPath, { flags: 'a' });
const startedAt = Date.now();
const heading = `\n=== ${new Date(startedAt).toISOString()} | ${command} ${args.join(' ')} ===\n`;

process.stdout.write(heading);
log.write(heading);

const env = {
  ...process.env,
  PATH: `${resolve(process.cwd(), 'node_modules', '.bin')}${delimiter}${process.env.PATH || ''}`,
};

const commandEntrypoints = {
  knip: 'node_modules/knip/bin/knip.js',
  tsc: 'node_modules/typescript/bin/tsc',
  vite: 'node_modules/vite/bin/vite.js',
  vitest: 'node_modules/vitest/vitest.mjs',
  vp: 'node_modules/vite-plus/bin/vp',
};

const entrypoint = command === 'node' ? null : commandEntrypoints[command];
if (command !== 'node' && (!entrypoint || !existsSync(resolve(process.cwd(), entrypoint)))) {
  console.error(`Command is not allowed or installed: ${command}`);
  log.end();
  process.exit(1);
}

const executable = process.execPath;
const spawnArgs = entrypoint ? [resolve(process.cwd(), entrypoint), ...args] : args;

const child = spawn(executable, spawnArgs, {
  cwd: process.cwd(),
  env,
  shell: false,
  stdio: ['inherit', 'pipe', 'pipe'],
});

const mirror = (stream, destination) => {
  stream.on('data', (chunk) => {
    destination.write(chunk);
    log.write(chunk);
  });
};

mirror(child.stdout, process.stdout);
mirror(child.stderr, process.stderr);

child.on('error', (error) => {
  const message = `\nERROR: ${error.stack ?? error.message}\n`;
  process.stderr.write(message);
  log.end(message);
  process.exitCode = 1;
});

child.on('close', (code) => {
  const durationMs = Date.now() - startedAt;
  const footer = `\n=== ${new Date().toISOString()} | exit ${code ?? 1} | ${durationMs} ms ===\n`;
  process.stdout.write(footer);
  log.end(footer, () => process.exit(code ?? 1));
});
