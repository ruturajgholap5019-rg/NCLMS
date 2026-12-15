import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = resolve(apiRoot, '../..');
const envPath = resolve(repositoryRoot, '.env');

let localEnv;
try {
  localEnv = Object.fromEntries(
    readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => /^(DATABASE_URL|DIRECT_URL)=/.test(line))
      .map((line) => {
        const separator = line.indexOf('=');
        return [line.slice(0, separator), line.slice(separator + 1)];
      }),
  );
} catch {
  throw new Error('Database integration requires a local root .env file.');
}

// Local development commonly uses one loopback PostgreSQL URL for pooled and direct access.
// Keep the explicit target checks below for either URL before passing them to Prisma.
if (!localEnv.DIRECT_URL && localEnv.DATABASE_URL) {
  localEnv.DIRECT_URL = localEnv.DATABASE_URL;
}

for (const key of ['DATABASE_URL', 'DIRECT_URL']) {
  if (!localEnv[key]) throw new Error(`Database integration requires ${key} in root .env.`);
  const target = new URL(localEnv[key]);
  if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname)) {
    throw new Error(`${key} must target loopback for integration tests.`);
  }
  if (target.pathname !== '/nclms_dev') {
    throw new Error(`${key} must target the disposable nclms_dev database.`);
  }
}

const isWindows = process.platform === 'win32';
const jestArgs = [
  'pnpm',
  'exec',
  'jest',
  '--runInBand',
  '--config',
  'jest.config.js',
  '--runTestsByPath',
  'src/integration/database.integration.spec.ts',
  'src/integration/authentication.integration.spec.ts',
];
function runJest(cwd, args) {
  const result = spawnSync(
    isWindows ? process.env.ComSpec || 'cmd.exe' : 'corepack',
    isWindows ? ['/d', '/s', '/c', `corepack ${args.join(' ')}`] : args,
    {
      cwd,
      env: { ...process.env, ...localEnv, NCLMS_DB_INTEGRATION: '1' },
      stdio: 'inherit',
    },
  );
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const apiStatus = runJest(apiRoot, jestArgs);
if (apiStatus !== 0) {
  process.exitCode = apiStatus;
} else {
  const workerRoot = resolve(repositoryRoot, 'apps/worker');
  process.exitCode = runJest(workerRoot, [
    'pnpm',
    'exec',
    'jest',
    '--runInBand',
    '--config',
    'jest.config.js',
    '--runTestsByPath',
    'src/outbox-processor.integration.spec.ts',
  ]);
}
