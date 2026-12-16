// check.mjs - Thin wrapper: runs gate.mjs with the same arguments and
// relays its output and exit code unchanged. No logic of its own.
// Node stdlib only. Read-only: never writes to the target or the files
// it checks.
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const gatePath = join(dirname(fileURLToPath(import.meta.url)), 'gate.mjs');
const args = process.argv.slice(2);
// The gate now runs browser-based checkers (rows, inner-overflow via
// headless Chrome), so the whole-gate timeout is generous, not 30s.
const SPAWN_TIMEOUT_MS = 360000; // 16 checkers, browser ones bounded per checker in gate.mjs
const SPAWN_MAX_BUFFER = 8 * 1024 * 1024;

let run;
try {
  run = spawnSync(process.execPath, [gatePath, ...args], {
    encoding: 'utf8',
    timeout: SPAWN_TIMEOUT_MS,
    maxBuffer: SPAWN_MAX_BUFFER,
  });
} catch (e) {
  run = null;
}

if (!run || run.error || run.status === null) {
  const reason =
    (run && run.error && run.error.code === 'ETIMEDOUT'
      ? 'gate.mjs timed out after ' + SPAWN_TIMEOUT_MS / 1000 + 's'
      : run && run.error && /maxBuffer/i.test(run.error.message || '')
        ? 'gate.mjs output exceeded ' + SPAWN_MAX_BUFFER / 1024 / 1024 + ' MB'
        : (run && run.error && run.error.message) || 'gate.mjs could not be run');
  console.log('CHECK check');
  console.log('CANNOT-CHECK G-RUNNER gate.mjs could not be run: ' + reason);
  console.log('RESULT: CANNOT-CHECK');
  process.exit(2);
}

if (run.stdout) process.stdout.write(run.stdout);
if (run.stderr) process.stderr.write(run.stderr);
process.exit(run.status);
