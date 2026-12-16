#!/usr/bin/env node
// perf.mjs - Gate 2 (performance budget, static part).
// Inputs: one HTML file. Static weight ≤ 350 KiB (358,400 bytes), zero
// external requests on load, WebGL context count. First paint <1s is NOT
// measured here (the agent measures it in a real browser). External <a href>
// links are NOT load requests. A referenced local asset that cannot be
// resolved makes the weight uncomputable (P-MISSING), never zero weight.
// A path starting with `/` cannot be resolved without a web root, so it is
// also P-MISSING. Node stdlib only.
import { readFileSync, existsSync, statSync, realpathSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const CHECKER = 'perf';
let WEIGHT_LIMIT = 358400; // 350 KiB exactly, default house budget, waivable. A job record may set --budget-kib.
let BUDGET_LABEL = 'house budget 350 KiB';
const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + location + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location, detail: d });
}
function computeResult() {
  if (findings.some(f => f.level === 'FAIL')) return 'FAIL';
  if (findings.some(f => f.level === 'CANNOT-CHECK')) return 'CANNOT-CHECK';
  return 'PASS';
}
function emit(json) {
  const result = computeResult();
  if (json) {
    process.stdout.write(JSON.stringify({ checker: CHECKER, result, findings }, null, 2) + '\n');
  } else {
    const lines = ['CHECK ' + CHECKER];
    for (const f of findings) lines.push(f.level + ' ' + f.rule + ' ' + f.location + ' ' + f.detail);
    lines.push('RESULT: ' + result);
    process.stdout.write(lines.join('\n') + '\n');
  }
  process.exit(result === 'FAIL' ? 1 : result === 'CANNOT-CHECK' ? 2 : 0);
}

// ---- HTML scanner (hand-rolled; tag soup with quoted/bare attributes) ----
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
function scanHtml(html) {
  const starts = [0];
  for (let i = 0; i < html.length; i++) if (html[i] === '\n') starts.push(i + 1);
  const L = off => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; } return lo + 1; };
  const elements = [];
  const tagRe = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([A-Za-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi;
  let m;
  function parseAttrs(s) {
    const attrs = {};
    const re = /([\w:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let a;
    while ((a = re.exec(s))) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    return attrs;
  }
  while ((m = tagRe.exec(html))) {
    if (m[0].startsWith('<!--') || m[0].toLowerCase().startsWith('<!doctype')) continue;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (closing) continue;
    const el = { tag, attrs: parseAttrs(m[3] || ''), line: L(m.index), rawText: '', rawLine: 0 };
    elements.push(el);
    if (tag === 'script' || tag === 'style') {
      const closeRe = new RegExp('</' + tag + '\\s*>', 'i');
      const rest = html.slice(tagRe.lastIndex);
      const cm = closeRe.exec(rest);
      if (cm) {
        el.rawText = rest.slice(0, cm.index);
        el.rawLine = L(tagRe.lastIndex);
        tagRe.lastIndex = tagRe.lastIndex + cm.index + cm[0].length;
      }
    }
  }
  return elements;
}
function isExternal(url) {
  return /^(https?:)?\/\//i.test(url.trim());
}
function cleanRef(url) {
  return url.trim().split('#')[0].split('?')[0];
}

// ---- Perf checks ----
function checkPerf(html, file) {
  const elements = scanHtml(html);
  const base = dirname(resolve(file));
  let weight = statSync(file).size;
  const counted = new Set();
  let weightKnown = true;
  const localRefs = []; // {ref, line} - counted toward the weight
  const existRefs = []; // {ref, line} - existence-checked only, never weighed
  const externalRefs = []; // {url, line}
  let webglCount = 0, webglLoc = file;
  function noteRef(ref, line, countForWeight) {
    if (!ref || !ref.trim()) return;
    const url = ref.trim();
    if (/^(data|mailto|tel|javascript):/i.test(url)) return;
    if (isExternal(url)) { externalRefs.push({ url, line }); return; }
    (countForWeight ? localRefs : existRefs).push({ ref: url, line });
  }
  for (const el of elements) {
    const loc = file + ':' + el.line;
    const a = el.attrs;
    if (el.tag === 'link' && a.href) noteRef(a.href, el.line, true);
    if (el.tag === 'script' && a.src) {
      noteRef(a.src, el.line, true);
      if (/three|babylon/i.test(a.src)) { webglCount++; if (webglLoc === file) webglLoc = loc; }
    }
    if (el.tag === 'img' && a.src) noteRef(a.src, el.line, true);
    if (el.tag === 'img' && a.srcset) for (const part of a.srcset.split(',')) noteRef(part.trim().split(/\s+/)[0], el.line, false);
    if (el.tag === 'source' && a.src) noteRef(a.src, el.line, true);
    if (el.tag === 'video') { if (a.src) noteRef(a.src, el.line, true); if (a.poster) noteRef(a.poster, el.line, true); }
    if (el.tag === 'audio' && a.src) noteRef(a.src, el.line, false);
    if (el.tag === 'iframe' && a.src) noteRef(a.src, el.line, false);
    if (el.tag === 'style' && el.rawText) {
      for (const m of el.rawText.matchAll(/@import\s+(?:url\(\s*)?['"]?([^'")\s;]+)['"]?\s*\)?/gi)) noteRef(m[1], el.rawLine, false);
      for (const m of el.rawText.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) noteRef(m[1], el.rawLine, true);
    }
    if (el.tag === 'script' && el.rawText) {
      const calls = el.rawText.match(/getContext\(\s*['"](webgl2?|experimental-webgl)['"]/gi);
      if (calls) { webglCount += calls.length; if (webglLoc === file) webglLoc = loc; }
    }
  }
  for (const { ref, line } of localRefs) {
    const cleaned = cleanRef(ref);
    if (!cleaned) continue;
    if (cleaned.startsWith('/')) {
      add('CANNOT-CHECK', 'P-MISSING', file + ':' + line, 'local asset not found: ' + ref + ' (root-relative paths cannot be resolved without a web root)');
      weightKnown = false;
      continue;
    }
    const abs = resolve(base, cleaned);
    let st;
    try { st = statSync(abs); } catch { st = null; }
    if (!st) {
      add('CANNOT-CHECK', 'P-MISSING', file + ':' + line, 'local asset not found: ' + ref);
      weightKnown = false;
      continue;
    }
    if (st.isDirectory()) {
      add('CANNOT-CHECK', 'P-MISSING', file + ':' + line, 'local asset is a directory, not a file: ' + ref);
      weightKnown = false;
      continue;
    }
    // Canonicalise before counting: two spellings of the same file
    // (./a.css, sub/../a.css, symlinks) must count once.
    let canon = abs;
    try { canon = realpathSync(abs); } catch { /* keep abs */ }
    if (counted.has(canon)) continue;
    counted.add(canon);
    weight += st.size;
  }
  // Existence-only refs (srcset, audio, iframe, @import): a missing or
  // directory ref is P-MISSING, but the asset is never added to the
  // weight. Any unresolvable local ref makes the weight uncomputable.
  for (const { ref, line } of existRefs) {
    const cleaned = cleanRef(ref);
    if (!cleaned) continue;
    if (cleaned.startsWith('/')) {
      add('CANNOT-CHECK', 'P-MISSING', file + ':' + line, 'local asset not found: ' + ref + ' (root-relative paths cannot be resolved without a web root)');
      weightKnown = false;
      continue;
    }
    const abs = resolve(base, cleaned);
    let st;
    try { st = statSync(abs); } catch { st = null; }
    if (!st) {
      add('CANNOT-CHECK', 'P-MISSING', file + ':' + line, 'local asset not found: ' + ref);
      weightKnown = false;
      continue;
    }
    if (st.isDirectory()) {
      add('CANNOT-CHECK', 'P-MISSING', file + ':' + line, 'local asset is a directory, not a file: ' + ref);
      weightKnown = false;
    }
  }
  for (const { url, line } of externalRefs) add('FAIL', 'P-EXTERNAL', file + ':' + line, 'external request on load: ' + url);
  // P-IMAGE / P-FONT (v2.0.0): weigh local image and font assets that
  // were resolved above. Only files actually referenced from this HTML
  // file are weighed; a missing file already fired P-MISSING above.
  let fontBytes = 0, fontCount = 0;
  for (const canon of counted) {
    let st;
    try { st = statSync(canon); } catch { continue; }
    const lower = canon.toLowerCase();
    const isFont = /\.(woff2?|ttf|otf|eot)$/.test(lower);
    const isImage = /\.(png|jpe?g|webp|avif|gif|svg)$/.test(lower);
    if (isFont) { fontCount++; fontBytes += st.size; }
    if (isImage) {
      const hero = /hero/i.test(canon);
      const limit = hero ? 409600 : 256000;
      if (st.size > limit) add('FAIL', 'P-IMAGE', file, 'image ' + canon.split('/').pop() + ' is ' + (st.size / 1024).toFixed(0) + ' KB - ' + (hero ? 'hero images stay under 400 KB' : 'images stay under 250 KB'));
    }
  }
  if (fontCount > 6 || fontBytes > 327680) add('FAIL', 'P-FONT', file, fontCount + ' font file(s), ' + (fontBytes / 1024).toFixed(0) + ' KB total - at most 6 files / 320 KB');
  else if (fontCount > 0) add('PASS', 'P-FONT', file, fontCount + ' font file(s), ' + (fontBytes / 1024).toFixed(0) + ' KB total within budget');
  if (weightKnown) {
    if (weight > WEIGHT_LIMIT) add('FAIL', 'P-WEIGHT', file, 'static weight ' + (weight / 1024).toFixed(1) + ' KiB exceeds the ' + BUDGET_LABEL + ' (waivable in writing). LCP, INP and CLS not run, never inferred from weight');
    else add('PASS', 'P-WEIGHT', file, 'static weight ' + (weight / 1024).toFixed(1) + ' KiB within the ' + BUDGET_LABEL + '. LCP, INP and CLS not run');
  }
  if (webglCount > 4) add('FAIL', 'P-WEBGL', webglLoc, webglCount + ' WebGL contexts, over the house budget of 4, record the performance budget and fallback');
  else if (webglCount > 0) add('WARN', 'P-WEBGL', webglLoc, webglCount + ' WebGL context(s), confirm the recorded budget, static fallback and device check');
}

// ---- main ----
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const bi = args.indexOf('--budget-kib');
  if (bi !== -1 && Number.isFinite(parseFloat(args[bi + 1])) && parseFloat(args[bi + 1]) > 0) {
    WEIGHT_LIMIT = Math.round(parseFloat(args[bi + 1]) * 1024);
    BUDGET_LABEL = 'job budget ' + args[bi + 1] + ' KiB';
  }
  const inputs = args.filter((a, i) => a !== '--json' && a !== '--budget-kib' && (bi === -1 || i !== bi + 1));
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'P-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    if (!existsSync(input)) { add('CANNOT-CHECK', 'P-MISSING', input, 'input file not found'); continue; }
    // Non-HTML files are referenced assets, not direct inputs: skip them.
    // If no HTML input remains, the P-NOINPUT CANNOT-CHECK below fires.
    if (ext !== 'html' && ext !== 'htm') { continue; }
    let content;
    try {
      content = readFileSync(input, 'utf8');
    } catch (e) {
      add('CANNOT-CHECK', 'P-MISSING', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    checkPerf(content, input);
    any = true;
  }
  if (!any && !findings.length) add('CANNOT-CHECK', 'P-NOINPUT', '-', 'no matching input files');
  emit(json);
}
main();
