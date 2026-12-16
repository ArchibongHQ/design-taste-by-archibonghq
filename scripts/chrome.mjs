// chrome.mjs - shared Chrome/Chromium resolution for browser checkers.
// Order: env override (DESIGN_TASTE_CHROME, CHROME_PATH, CHROME_BIN),
// then common install locations, then the Playwright cache (newest
// chromium build first). Returns null when nothing exists; callers
// report CANNOT-CHECK, never a pass. An override that is set but
// missing returns null too: no silent fallthrough to another browser.
// Node stdlib only.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const COMMON = [
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/opt/google/chrome/chrome',
  '/snap/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
];

function cacheCandidates(home) {
  const base = join(home, '.cache', 'ms-playwright');
  let entries = [];
  try { entries = readdirSync(base); } catch { return []; }
  return entries
    .filter((e) => e.startsWith('chromium-'))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .flatMap((e) => [
      join(base, e, 'chrome-linux64', 'chrome'),
      join(base, e, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
    ]);
}

export function resolveChrome({ env = process.env, exists = existsSync, listCache = null } = {}) {
  const override = env.DESIGN_TASTE_CHROME || env.CHROME_PATH || env.CHROME_BIN;
  if (override) return exists(override) ? override : null;
  for (const p of COMMON) if (exists(p)) return p;
  const cache = listCache ? listCache() : cacheCandidates(env.HOME || '');
  const sorted = [...cache].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  for (const p of sorted) if (exists(p)) return p;
  return null;
}

export function chromeNotFoundDetail(env = process.env) {
  const override = env.DESIGN_TASTE_CHROME || env.CHROME_PATH || env.CHROME_BIN;
  if (override) return 'chrome not found at env override ' + override;
  return 'chrome not found (looked in common install locations and the Playwright cache; set DESIGN_TASTE_CHROME)';
}
