// chrome-resolution.mjs - unit tests for scripts/chrome.mjs resolution order.
// Run directly (node tests/chrome-resolution.mjs) and from tests/run.mjs.
import assert from 'node:assert';
import { resolveChrome } from '../scripts/chrome.mjs';

const none = () => false;
const only = (...paths) => (p) => paths.includes(p);
const noCache = () => [];

// 1. Env override wins over common locations and cache.
assert.equal(
  resolveChrome({ env: { DESIGN_TASTE_CHROME: '/opt/custom/chrome', HOME: '/home/x' },
    exists: only('/opt/custom/chrome', '/usr/bin/google-chrome'), listCache: () => ['/home/x/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'] }),
  '/opt/custom/chrome');
// 2. CHROME_PATH and CHROME_BIN are honoured too.
assert.equal(resolveChrome({ env: { CHROME_PATH: '/a/chrome', HOME: '/home/x' }, exists: only('/a/chrome'), listCache: noCache }), '/a/chrome');
assert.equal(resolveChrome({ env: { CHROME_BIN: '/b/chrome', HOME: '/home/x' }, exists: only('/b/chrome'), listCache: noCache }), '/b/chrome');
// 3. Invalid override is honest: null, no silent fallthrough to another browser.
assert.equal(
  resolveChrome({ env: { DESIGN_TASTE_CHROME: '/missing/chrome', HOME: '/home/x' },
    exists: only('/usr/bin/google-chrome'), listCache: noCache }),
  null);
// 4. Common install locations beat the Playwright cache.
assert.equal(
  resolveChrome({ env: { HOME: '/home/x' }, exists: only('/usr/bin/chromium'),
    listCache: () => ['/home/x/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'] }),
  '/usr/bin/chromium');
// 5. Playwright cache: newest chromium build first.
assert.equal(
  resolveChrome({ env: { HOME: '/home/x' },
    exists: only('/home/x/.cache/ms-playwright/chromium-1140/chrome-linux64/chrome', '/home/x/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
    listCache: () => [
      '/home/x/.cache/ms-playwright/chromium-1140/chrome-linux64/chrome',
      '/home/x/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'] }),
  '/home/x/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
// 6. Nothing anywhere: null (callers report CANNOT-CHECK, never pass).
assert.equal(resolveChrome({ env: { HOME: '/home/x' }, exists: none, listCache: noCache }), null);

console.log('chrome-resolution: 6/6 passed');
