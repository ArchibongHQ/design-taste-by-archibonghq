// rows.mjs - Gate checker: table-row visibility (sticky-header cover).
// Staged enforcement pack (text-audit 2026-12-04): ports the row-visibility
// probe from ablation/scripts/overflow.mjs into a permanent gate checker.
// A table row whose centre point is covered by an element that is neither
// the row itself nor one of its descendants/ancestors is FAIL - the pilot
// and T1-A-r2 / T1-B-r3 defect (sticky thead covering SR-1041, judge
// ship-blocker, 7/15 both). Node stdlib only + headless Chrome via CDP
// (same pattern as overflow.mjs). Read-only: never writes to the files
// it checks. Usage: node rows.mjs [--json] [--width N] <html-file>...
// Exit: 0 PASS, 1 FAIL, 2 CANNOT-CHECK.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolve } from 'node:path';

const CHECKER = 'rows';
const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const loc = String(location).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + loc + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location: loc, detail: d });
}

// Browser probe with an ephemeral DevTools port (port 0 plus a private
// user-data-dir, port read from DevToolsActivePort). Fixed ports collide
// when suites run in parallel: a probe then talks to another run's
// Chrome or hangs with no timeout, which flaked whole-gate waiver
// cases under load. Every wait here is bounded, Chrome is killed and
// waited for, and one retry with a fresh browser covers a transient
// startup failure. A second failure is CANNOT-CHECK, never a pass.
async function probeOnce(file, width) {
  if (!existsSync(CHROME)) return { error: 'chrome not found at ' + CHROME };
  const profile = mkdtempSync(join(tmpdir(), 'design-taste-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let ws = null;
  try {
    let port = null;
    for (let i = 0; i < 60 && !port; i++) {
      try { port = parseInt(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(String.fromCharCode(10))[0], 10) || null; } catch { await sleep(200); }
    }
    if (!port) return { error: 'chrome devtools did not come up' };
    let targets = null;
    for (let i = 0; i < 25 && !targets; i++) {
      try {
        // Loopback only: this talks to the Chrome this process just started,
        // on its ephemeral DevTools port. No other host is ever fetched.
        const r = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(3000) });
        targets = await r.json();
      } catch { await sleep(200); }
    }
    if (!targets) return { error: 'chrome devtools did not come up' };
    const page = targets.find((t) => t.type === 'page');
    if (!page) return { error: 'no debuggable page target' };
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('devtools websocket open timed out')), 5000);
      ws.onopen = () => { clearTimeout(t); res(); };
      ws.onerror = () => { clearTimeout(t); rej(new Error('devtools websocket failed')); };
    });
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    };
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const mid = ++id;
        const t = setTimeout(() => { pending.delete(mid); reject(new Error('devtools ' + method + ' timed out')); }, 5000);
        pending.set(mid, (msg) => { clearTimeout(t); resolve(msg); });
        ws.send(JSON.stringify({ id: mid, method, params }));
      });
    }
    await send('Page.enable');
    await send('Page.navigate', { url: 'file://' + file });
    await sleep(1500);
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
    await sleep(500);
const evaled = await send('Runtime.evaluate', {
    expression: `JSON.stringify({
      rowCount: document.querySelectorAll('tr').length,
      rowsCovered: [...document.querySelectorAll('tr')].filter(tr => { const r = tr.getBoundingClientRect(); if (r.height <= 0) return false; const cx = r.x + r.width / 2, cy = r.y + Math.min(r.height / 2, 8); const hit = document.elementFromPoint(cx, cy); return hit && hit !== tr && !tr.contains(hit) && !hit.contains(tr); }).slice(0, 10).map(tr => { const r = tr.getBoundingClientRect(); const cx = r.x + r.width / 2, cy = r.y + Math.min(r.height / 2, 8); const hit = document.elementFromPoint(cx, cy); const cls = (hit.className && typeof hit.className === 'string' && hit.className.trim()) ? '.' + hit.className.trim().split(/\s+/)[0] : ''; return { text: tr.textContent.trim().slice(0, 40), cover: hit.tagName.toLowerCase() + (hit.id ? '#' + hit.id : cls) }; })
    })`,
    returnByValue: true,
  });
    if (!evaled?.result?.result?.value) return { error: 'probe evaluation returned no value' };
    return JSON.parse(evaled.result.result.value);
  } finally {
    try { if (ws) ws.close(); } catch { /* already closed */ }
    chrome.kill();
    await Promise.race([
      new Promise((res) => chrome.once('exit', res)),
      sleep(3000).then(() => { try { chrome.kill('SIGKILL'); } catch { /* gone */ } }),
    ]);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* temp dir */ }
  }
}

async function probe(file, width) {
  const first = await probeOnce(file, width).catch((e) => ({ error: 'probe failed: ' + (e?.message || e) }));
  if (!first.error) return first;
  return probeOnce(file, width);
}

async function main() {
  const argv = process.argv.slice(2);
  const json = argv.includes('--json');
  let width = 1440;
  const wi = argv.indexOf('--width');
  if (wi !== -1 && argv[wi + 1]) width = parseInt(argv[wi + 1], 10) || 1440;
  const inputs = argv.filter((a) => a !== '--json' && a !== '--width' && (wi === -1 || argv.indexOf(a) !== wi + 1));
  const files = [];
  for (const f of inputs) {
    if (existsSync(f)) files.push(resolve(f));
    else add('CANNOT-CHECK', 'R-NOFILE', f, 'input file not found');
  }
  if (files.length === 0) {
    add('CANNOT-CHECK', 'R-NOFILE', '-', 'no input files found');
    return finish(json);
  }
  for (const file of files) {
    let m;
    try {
      m = await probe(file, width);
    } catch (e) {
      add('CANNOT-CHECK', 'R-NOCHROME', file, 'probe failed: ' + (e?.message || e));
      continue;
    }
    if (m.error) {
      add('CANNOT-CHECK', 'R-NOCHROME', file, m.error);
      continue;
    }
    if (m.rowCount === 0) {
      add('PASS', 'R-NO-ROWS', file, 'no table rows to cover');
      continue;
    }
    if (m.rowsCovered.length === 0) {
      add('PASS', 'R-ROWS-VISIBLE', file, `${m.rowCount} table row(s) visible at ${width}px`);
      continue;
    }
    for (const row of m.rowsCovered) {
      add('FAIL', 'R-ROW-COVERED', file, `row "${row.text}" covered by <${row.cover}> at ${width}px - sticky header covers the first data row`);
    }
  }
  finish(json);
}

function finish(json) {
  let result = 'PASS';
  if (findings.some((f) => f.level === 'FAIL')) result = 'FAIL';
  else if (findings.some((f) => f.level === 'CANNOT-CHECK')) result = 'CANNOT-CHECK';
  if (json) {
    console.log(JSON.stringify({ checker: CHECKER, result, findings }, null, 2));
  } else {
    console.log('CHECK ' + CHECKER);
    for (const f of findings) console.log(`${f.level} ${f.rule} ${f.location} ${f.detail}`);
    console.log('RESULT: ' + result);
  }
  process.exit(result === 'PASS' ? 0 : result === 'FAIL' ? 1 : 2);
}

main();
