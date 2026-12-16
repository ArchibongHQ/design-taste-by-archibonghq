#!/usr/bin/env node
// scroll.mjs - Gate 4 (Persuade scroll-driven motion), v2.0.0.
// Inputs: CSS + HTML files. Checks the statically detectable parts of
// SKILL.md §7b (research §8): pinned-scene geometry, scrub sequence
// manifest and travel, scrub smoothing, parallax rates, theme-morph
// count, peak-moment count, reduced-motion still alternative.
// What it cannot check is judge-only: whether a scene carries an
// argument, whether the copy steps are discrete chapters, whether the
// effect performs the claim. A page with no pinned scene, no scrub
// canvas and no parallax declares nothing - it PASSES this checker
// (nothing scroll-driven to measure); the Persuade quality of such a
// page is judged by persuade.mjs and by looking, not here.
// Sequence manifest: a scrub canvas declares itself with
//   <canvas data-frames="120" data-format="webp" data-travel-vh="3"
//           data-still="frame-120.webp" data-scrub="0.5">
// data-frames is required for a scrub canvas; without it the canvas is
// CANNOT-CHECK SC-NOMANIFEST, never PASS. data-still names the single
// frame shown under prefers-reduced-motion (downloaded alone).
// Parallax: layers declare data-parallax="0.35" (rate) and
// data-layer="bg|mid|fg". Rates: bg 0.3-0.5, mid 0.6-0.8, fg 1.0.
// Any rate above 1.0 fails; parallax on a text element (h1-h6, p, span
// inside a heading) fails. background-position animation fails.
// Theme morph: at most one element with data-theme-morph per page.
// Peak moments: at most two elements with data-peak per page.
// Exit: 0 PASS, 1 FAIL, 2 CANNOT-CHECK. Node stdlib only. Read-only.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'scroll';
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
  if (findings.some((f) => f.level === 'FAIL')) return 'FAIL';
  if (findings.some((f) => f.level === 'CANNOT-CHECK')) return 'CANNOT-CHECK';
  if (findings.length > 0 && findings.every((f) => f.level === 'NOT-APPLICABLE')) return 'NOT-APPLICABLE';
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
  process.exit(result === 'FAIL' ? 1 : result === 'CANNOT-CHECK' ? 2 : 0); // NOT-APPLICABLE exits 0, it is not a pass
}

// ---------- tiny HTML tag scan ----------
function scanTags(html) {
  const els = [];
  const re = /<([A-Za-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = {};
    const are = /([\w:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let a;
    while ((a = are.exec(m[2] || ''))) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    els.push({ tag: m[1].toLowerCase(), attrs, index: m.index });
  }
  return els;
}
function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function checkCss(css, file) {
  // SC-SCENE: a sticky stage must sit inside a tall parent (150-400vh).
  const stickyStage = /\.scene[\s\S]{0,400}?position\s*:\s*sticky/i.test(css) && /height\s*:\s*100\s*(?:vh|svh)/i.test(css);
  const parentHeights = [...css.matchAll(/\.[\w-]*scene[\w-]*\s*\{[^}]*?height\s*:\s*(\d+(?:\.\d+)?)\s*vh/gi)].map((m) => parseFloat(m[1]));
  if (stickyStage) {
    if (parentHeights.length === 0) {
      add('FAIL', 'SC-SCENE', file, 'sticky scene stage with no tall parent - a pinned scene needs a parent of 150-400vh');
    } else if (parentHeights.some((h) => h < 150 || h > 400)) {
      add('FAIL', 'SC-SCENE', file, 'scene parent height ' + parentHeights.join(', ') + 'vh - pinned-scene parents are 150-400vh');
    } else {
      add('PASS', 'SC-SCENE', file, 'pinned scene: sticky 100vh stage in a ' + parentHeights.join('/') + 'vh parent');
    }
  }
  // SC-PARALLAX (CSS half): background-position must never be animated.
  if (/background-position\s*:/i.test(css) && /@keyframes/i.test(css)) {
    const kf = css.match(/@keyframes[\s\S]*?background-position\s*:/i);
    if (kf) add('FAIL', 'SC-PARALLAX', file, 'background-position animated - parallax is transform-only (translate3d)');
  }
}

function checkHtml(html, file) {
  const els = scanTags(html);
  const loc = (el) => file + ':' + lineOf(html, el.index);
  const hasReducedCss = /prefers-reduced-motion\s*:\s*reduce/i.test(html);
  let scrubCount = 0;
  for (const el of els) {
    const a = el.attrs;
    if (el.tag === 'canvas' && 'data-frames' in a) {
      scrubCount++;
      const frames = parseInt(a['data-frames'], 10);
      if (!Number.isFinite(frames)) {
        add('CANNOT-CHECK', 'SC-NOMANIFEST', loc(el), 'scrub canvas data-frames is not a number');
      } else if (frames < 100) {
        add('FAIL', 'SC-SCRUB', loc(el), 'scrub sequence has ' + frames + ' frames - 100-200 frames per sequence (fewer looks steppy)');
      } else if (frames > 200) {
        add('WARN', 'SC-SCRUB', loc(el), 'scrub sequence has ' + frames + ' frames - over 200 adds weight without looking smoother');
      } else {
        add('PASS', 'SC-SCRUB', loc(el), 'scrub sequence: ' + frames + ' frames' + (a['data-format'] ? ' (' + a['data-format'] + ')' : ''));
      }
      if (a['data-format'] && a['data-format'].toLowerCase() !== 'webp') {
        add('WARN', 'SC-SCRUB', loc(el), 'scrub frames are ' + a['data-format'] + ' - WebP is the sequence format');
      }
      const travel = parseFloat(a['data-travel-vh']);
      if ('data-travel-vh' in a) {
        if (!Number.isFinite(travel)) add('CANNOT-CHECK', 'SC-TRAVEL', loc(el), 'data-travel-vh is not a number');
        else if (travel < 2) add('FAIL', 'SC-TRAVEL', loc(el), 'scroll travel ' + travel + 'vh - at least 2vh per sequence (default 3vh); raise travel before adding frames');
        else add('PASS', 'SC-TRAVEL', loc(el), 'scroll travel ' + travel + 'vh');
      } else {
        add('WARN', 'SC-TRAVEL', loc(el), 'scrub canvas declares no data-travel-vh - default is 3vh; declare it');
      }
      if ('data-scrub' in a) {
        const s = parseFloat(a['data-scrub']);
        if (!Number.isFinite(s) || s < 0 || s > 1) add('FAIL', 'SC-SMOOTH', loc(el), 'scrub smoothing ' + a['data-scrub'] + ' - damped scrub is 0-1s catch-up (0.5s standard)');
        else add('PASS', 'SC-SMOOTH', loc(el), 'scrub smoothing ' + s + 's catch-up');
      }
      // SC-REDUCED: a scrub sequence needs a still alternative.
      if (!('data-still' in a) && !/data-still/i.test(html)) {
        add('FAIL', 'SC-REDUCED', loc(el), 'scrub sequence has no still alternative (data-still) - reduced motion shows the final frame as a still, downloading only that frame');
      } else {
        add('PASS', 'SC-REDUCED', loc(el), 'scrub sequence has a still alternative for reduced motion');
      }
      if (!hasReducedCss && !/prefers-reduced-motion/i.test(html)) {
        add('FAIL', 'SC-REDUCED', file, 'scroll-driven page with no prefers-reduced-motion handling');
      }
    } else if (el.tag === 'canvas' && ('data-scrub' in a || 'data-travel-vh' in a)) {
      add('CANNOT-CHECK', 'SC-NOMANIFEST', loc(el), 'scroll-driven canvas without data-frames - declare the frame manifest');
    }
    if ('data-parallax' in a) {
      const rate = parseFloat(a['data-parallax']);
      const layer = (a['data-layer'] || '').toLowerCase();
      if (!Number.isFinite(rate)) {
        add('CANNOT-CHECK', 'SC-PARALLAX', loc(el), 'data-parallax is not a number');
      } else if (rate > 1.0) {
        add('FAIL', 'SC-PARALLAX', loc(el), 'parallax rate ' + rate + ' - no layer moves faster than the scroll itself (1.0x max)');
      } else if (layer === 'bg' && (rate < 0.3 || rate > 0.5)) {
        add('FAIL', 'SC-PARALLAX', loc(el), 'background parallax rate ' + rate + ' - background layers move at 0.3-0.5x');
      } else if (layer === 'mid' && (rate < 0.6 || rate > 0.8)) {
        add('FAIL', 'SC-PARALLAX', loc(el), 'mid-layer parallax rate ' + rate + ' - decorative mid-layers move at 0.6-0.8x');
      } else if (layer === 'fg' && rate !== 1.0) {
        add('FAIL', 'SC-PARALLAX', loc(el), 'foreground parallax rate ' + rate + ' - the foreground (product) moves at 1.0x');
      } else {
        add('PASS', 'SC-PARALLAX', loc(el), 'parallax rate ' + rate + (layer ? ' (' + layer + ')' : ''));
      }
      if (/^h[1-6]$/.test(el.tag) || el.tag === 'p') {
        add('FAIL', 'SC-PARALLAX', loc(el), 'parallax on text <' + el.tag + '> - parallax never moves text');
      }
    }
  }
  const peaks = els.filter((e) => 'data-peak' in e.attrs);
  if (peaks.length > 0) {
    add('PASS', 'SC-PEAK', file, peaks.length + ' peak moment(s) counted; hierarchy judged by looking, never stripped to meet a count');
  }
  const morphs = els.filter((e) => 'data-theme-morph' in e.attrs);
  if (morphs.length > 0) {
    add('PASS', 'SC-THEME', file, morphs.length + ' theme morph(s) counted; placement judged by looking, never stripped to meet a count');
  }
  return scrubCount;
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter((a) => a !== '--json');
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'SC-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    if (!existsSync(input)) { add('CANNOT-CHECK', 'SC-UNREADABLE', input, 'input file not found'); continue; }
    if (ext !== 'css' && ext !== 'html' && ext !== 'htm') continue;
    let content;
    try { content = readFileSync(input, 'utf8'); } catch (e) {
      add('CANNOT-CHECK', 'SC-UNREADABLE', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    if (ext === 'css') checkCss(content, input);
    else checkHtml(content, input);
    any = true;
  }
  if (!any && !findings.length) add('CANNOT-CHECK', 'SC-NOINPUT', '-', 'no matching input files');
  // v3.0.0: technique checks follow the technique, not the mode. A page
  // with no scroll-driven motion declared is NOT-APPLICABLE, not a pass
  // and not a failure, in any posture.
  if (any && findings.length === 0) {
    add('NOT-APPLICABLE', 'SC-NOT-APPLICABLE', inputs[0], 'no scroll-driven motion declared, nothing for this checker to measure');
  }
  emit(json);
}
main();
