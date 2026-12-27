// validate-tokens.mjs - check a project CSS file or token JSON file
// against the unified design spec tokens in ../tokens.json, the
// machine-readable twin of references/21-unified-design-spec.md.
// Node standard library only. No network, no eval, read-only: it
// never writes to the files it checks.
//
// Usage:
//   node scripts/validate-tokens.mjs <file.css|file.json> [--tokens <tokens.json>] [--json]
//
// Checks, where a value is stated in a measurable form:
//   spacing  margin, padding and gap values on the one spacing scale
//   radius   border-radius values on the one radius ladder
//   type     font-size values on the one type ladder, 11px floor
//   target   height, min-height, width and min-width on interactive
//            selectors against the 44px floor (48px preferred)
//   motion   transition and animation durations against the duration
//            ladder; the ladder is provisional in reference 21, so an
//            off-ladder duration warns and never hard-fails
// A value this script cannot resolve (var(), calc(), a percentage or
// a context unit such as em where the context is not stated) is
// reported CANNOT-CHECK, never passed silently.
//
// Exit codes:
//   0  clean (warnings may be present; a warning is not a violation)
//   1  violations found (wins over cannot-check when both are present)
//   2  cannot-check findings present and no violations, or usage error
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHECKER = 'validate-tokens';
const findings = [];
function add(level, rule, location, detail) {
  findings.push({ level, rule, location, detail: String(detail).replace(/\s+/g, ' ').trim() });
}

function loadTokens(path) {
  const t = JSON.parse(readFileSync(path, 'utf8'));
  return {
    spacing: t.spacing.steps.map((s) => s.value),
    negativeMin: t.spacing.negativeMin,
    radii: t.radius.steps.map((s) => s.value),
    typeSizes: [...new Set(t.typography.roles.map((r) => r.size))].sort((a, b) => a - b),
    typeFloor: t.typography.floor,
    targetFloor: t.targets.floor,
    targetPreferred: t.targets.preferred,
    targetAbsolute: t.targets.absoluteFloor,
    durations: [...new Set(t.motion.durations.map((d) => d.valueMs))].sort((a, b) => a - b),
    motionProvisional: t.motion.provisional === true,
  };
}

// One stated length in px, or a reason it cannot be checked. A bare
// number in JSON is pixels. In CSS a bare 0 is pixels and any other
// bare number is not a length.
function statedPx(raw, fromJson) {
  if (typeof raw === 'number') return { px: raw };
  const v = String(raw).trim().toLowerCase().replace(/!important$/, '').trim();
  if (v === '0') return { px: 0 };
  if (/^(var|calc|min|max|clamp)\(/.test(v)) return { cannot: `${raw} cannot be resolved from this file alone` };
  if (v.endsWith('%')) return { cannot: `${raw} is a percentage and its context size is not stated` };
  const m = v.match(/^(-?[\d.]+)(px|rem)$/);
  if (m) return { px: m[2] === 'rem' ? Number(m[1]) * 16 : Number(m[1]) };
  if (/^-?[\d.]+(em|vw|vh|vmin|vmax|ch|ex|pt|cm|mm|in)$/.test(v)) {
    return { cannot: `${raw} depends on context this file does not state` };
  }
  if (fromJson && /^-?[\d.]+$/.test(v)) return { px: Number(v) };
  return { cannot: `${raw} is not a stated pixel or rem length` };
}

function checkSpacing(tok, loc, prop, raw, fromJson) {
  const parts = typeof raw === 'string' && !raw.includes('(') ? raw.trim().split(/\s+/) : [raw];
  for (const part of parts) {
    if (part === 'auto') continue;
    const s = statedPx(part, fromJson);
    if (s.cannot) { add('CANNOT-CHECK', 'spacing', loc, `${prop}: ${s.cannot}`); continue; }
    const ok = tok.spacing.includes(Math.abs(s.px)) && s.px >= tok.negativeMin;
    if (!ok) {
      add('FAIL', 'spacing', loc, `${prop}: ${part} is off the one spacing scale; allowed spacing values are ${tok.spacing.join(', ')}px, negative at most ${tok.negativeMin}px`);
    }
  }
}
function checkRadius(tok, loc, prop, raw, fromJson) {
  const parts = typeof raw === 'string' ? raw.trim().split(/[\s/]+/) : [raw];
  for (const part of parts) {
    const s = statedPx(part, fromJson);
    if (s.cannot) { add('CANNOT-CHECK', 'radius', loc, `${prop}: ${s.cannot}`); continue; }
    if (!tok.radii.includes(s.px)) {
      add('FAIL', 'radius', loc, `${prop}: ${part} is off the one radius ladder; allowed radius values are ${tok.radii.join(', ')}px`);
    }
  }
}
function checkType(tok, loc, prop, raw, fromJson) {
  const s = statedPx(raw, fromJson);
  if (s.cannot) { add('CANNOT-CHECK', 'type', loc, `${prop}: ${s.cannot}`); return; }
  if (s.px < tok.typeFloor) {
    add('FAIL', 'type', loc, `${prop}: ${raw} is below the ${tok.typeFloor}px floor; no text on any surface is smaller than ${tok.typeFloor}px`);
  } else if (!tok.typeSizes.includes(s.px)) {
    add('FAIL', 'type', loc, `${prop}: ${raw} is off the one type ladder; allowed font-size values are ${tok.typeSizes.join(', ')}px`);
  } else if (s.px === tok.typeFloor) {
    add('WARN', 'type', loc, `${prop}: ${raw} is allowed for non-essential metadata only, never instructions, errors, labels or body copy`);
  }
}
function checkTarget(tok, loc, prop, raw, fromJson) {
  const s = statedPx(raw, fromJson);
  if (s.cannot) { add('CANNOT-CHECK', 'target', loc, `${prop}: ${s.cannot}, so the target floor is not proven for this control`); return; }
  if (s.px < tok.targetAbsolute) {
    add('FAIL', 'target', loc, `${prop}: ${raw} is below the absolute ${tok.targetAbsolute}px floor; nothing interactive is smaller than ${tok.targetAbsolute} by ${tok.targetAbsolute}px`);
  } else if (s.px < tok.targetFloor) {
    add('FAIL', 'target', loc, `${prop}: ${raw} is below the ${tok.targetFloor}px standard floor (${tok.targetPreferred}px preferred); the compact and dense exceptions in reference 21 section 5 need every condition declared and recorded`);
  }
}
function checkMotion(tok, loc, prop, raw) {
  for (const m of String(raw).matchAll(/([\d.]+)(ms|s)\b/g)) {
    const ms = m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1]);
    if (!tok.durations.includes(ms)) {
      const level = tok.motionProvisional ? 'WARN' : 'FAIL';
      const label = tok.motionProvisional ? 'provisional-motion' : 'motion';
      add(level, label, loc, `${prop}: ${m[0]} is off the motion duration ladder (${tok.durations.join(', ')}ms); the ladder is provisional in reference 21, so this warns and never hard-fails`);
    }
  }
}

const SPACING_PROPS = new Set(['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'gap', 'row-gap', 'column-gap']);
const TARGET_PROPS = new Set(['height', 'min-height', 'width', 'min-width']);
const MOTION_PROPS = new Set(['transition', 'transition-duration', 'animation', 'animation-duration']);

function isInteractive(selector) {
  return selector.toLowerCase().split(',').some((part) => {
    const tokens = part.split(/[^a-z0-9_-]+/).filter(Boolean);
    return /(^|[\s>+~])(button|a|input|select|textarea|summary)(?=[\s>+~:.#[\]]|$)/.test(part.trim())
      || tokens.some((t) => /^(btn|button|cta)([-_]|$)/.test(t))
      || /\[role\s*=\s*["']?button["']?\]/.test(part);
  });
}

function checkCss(tok, file, text) {
  // Blank comments but keep line numbers honest.
  const css = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const lineAt = (index) => css.slice(0, index).split('\n').length;
  // Walk rule blocks; nested at-rules recurse through the same scan
  // because declarations are matched with their nearest selector.
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let matched = false;
  for (const block of css.matchAll(blockRe)) {
    matched = true;
    const selector = block[1].trim().split(';').pop().trim();
    if (selector.startsWith('@')) continue;
    const bodyStart = block.index + block[0].indexOf('{') + 1;
    for (const decl of block[2].matchAll(/([a-z-]+|--[\w-]+)\s*:\s*([^;]+);?/gi)) {
      const prop = decl[1].toLowerCase();
      const raw = decl[2].trim();
      const loc = `${file}:${lineAt(bodyStart + decl.index)}`;
      if (SPACING_PROPS.has(prop)) checkSpacing(tok, loc, prop, raw, false);
      else if (prop === 'border-radius' || /^border-(top|bottom)-(left|right)-radius$/.test(prop)) checkRadius(tok, loc, prop, raw, false);
      else if (prop === 'font-size') checkType(tok, loc, prop, raw, false);
      else if (TARGET_PROPS.has(prop) && isInteractive(selector)) checkTarget(tok, loc, prop, raw, false);
      else if (MOTION_PROPS.has(prop)) checkMotion(tok, loc, prop, raw);
    }
  }
  if (!matched && css.trim()) {
    add('CANNOT-CHECK', 'parse', `${file}:1`, 'no CSS rule blocks could be parsed from this file');
  }
}

function checkJson(tok, file, text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    add('CANNOT-CHECK', 'parse', `${file}:1`, `JSON could not be parsed: ${e.message}`);
    return;
  }
  const lines = text.split('\n');
  const lineFor = (key) => {
    const i = lines.findIndex((l) => l.includes(`"${key}"`));
    return i === -1 ? 1 : i + 1;
  };
  const walk = (node, path) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      const here = path ? `${path}.${key}` : key;
      if (value && typeof value === 'object') { walk(value, here); continue; }
      const k = key.toLowerCase().replace(/[-_]/g, '');
      const p = here.toLowerCase();
      const loc = `${file}:${lineFor(key)}`;
      if (/(spacing|space|margin|padding|gap)/.test(p) && !/(radius|fontsize|font)/.test(p)) checkSpacing(tok, loc, here, value, true);
      else if (/radius/.test(p)) checkRadius(tok, loc, here, value, true);
      else if (/(fontsize|textsize|typesize)/.test(k) || /(fontsize|textsize|typesize)/.test(p.replace(/[-_]/g, '')) || (/(font|type|text)/.test(p) && k === 'size')) checkType(tok, loc, here, value, true);
      else if (['height', 'minheight', 'width', 'minwidth'].includes(k) && /(button|btn|cta|target|control|input|select|textarea|link)/.test(p)) checkTarget(tok, loc, here, value, true);
      else if (/(duration|motion)/.test(p)) checkMotion(tok, loc, here, value);
    }
  };
  walk(data, '');
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const tokensFlag = args.indexOf('--tokens');
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const tokensPath = tokensFlag !== -1 ? args[tokensFlag + 1] : join(root, 'tokens.json');
  const inputs = args.filter((a, i) => a !== '--json' && a !== '--tokens' && (tokensFlag === -1 || i !== tokensFlag + 1));
  if (inputs.length !== 1 || (tokensFlag !== -1 && !tokensPath)) {
    console.error('usage: node scripts/validate-tokens.mjs <file.css|file.json> [--tokens <tokens.json>] [--json]');
    console.error('exit codes: 0 clean, 1 violations, 2 cannot-check present or usage error');
    process.exit(2);
  }
  let tok;
  try {
    tok = loadTokens(resolve(tokensPath));
  } catch (e) {
    console.error(`cannot read tokens file ${tokensPath}: ${e.message}`);
    process.exit(2);
  }
  const file = inputs[0];
  let text;
  try {
    text = readFileSync(resolve(file), 'utf8');
  } catch (e) {
    console.error(`cannot read input file ${file}: ${e.message}`);
    process.exit(2);
  }
  if (/\.json$/i.test(file)) checkJson(tok, file, text);
  else if (/\.css$/i.test(file)) checkCss(tok, file, text);
  else {
    console.error(`unsupported input ${file}: pass a .css file or a token .json file`);
    process.exit(2);
  }
  let result = 'PASS';
  let exit = 0;
  if (findings.some((f) => f.level === 'FAIL')) { result = 'FAIL'; exit = 1; }
  else if (findings.some((f) => f.level === 'CANNOT-CHECK')) { result = 'CANNOT-CHECK'; exit = 2; }
  if (json) {
    console.log(JSON.stringify({ checker: CHECKER, result, findings }, null, 2));
  } else {
    console.log('CHECK ' + CHECKER);
    for (const f of findings) console.log(`${f.level} ${f.rule} ${f.location} ${f.detail}`);
    if (!findings.length) console.log('PASS validate-tokens all stated values sit on the unified spec tokens');
    console.log('RESULT: ' + result);
  }
  process.exit(exit);
}

main();
