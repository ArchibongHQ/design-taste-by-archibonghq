// tokens-agreement.mjs - tokens.json must agree with reference 21.
// Parses named values from the reference tables and decision text and
// compares them with the machine-readable tokens file. A disagreement
// in either direction fails, so the two cannot drift apart silently.
// Usage: node tests/tokens-agreement.mjs [tokens.json] [reference.md]
// Defaults: ../tokens.json and ../references/21-unified-design-spec.md
// relative to this file. Exit 0 agree, 1 disagree or unreadable.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensPath = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, 'tokens.json');
const refPath = process.argv[3] ? resolve(process.argv[3]) : join(ROOT, 'references', '21-unified-design-spec.md');

let tokens;
let ref;
try {
  tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));
  ref = readFileSync(refPath, 'utf8');
} catch (e) {
  console.log(`FAIL tokens-agreement cannot read input: ${e.message}`);
  process.exit(1);
}

const problems = [];
function check(label, actual, expected) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) problems.push(`${label}: tokens.json has ${a}, reference 21 has ${b}`);
}
function tableRows(pattern) {
  // Rows like: | `--dt-space-8` | 8px | ... |
  const out = [];
  for (const m of ref.matchAll(pattern)) out.push(m.slice(1));
  return out;
}

// Version: reference 21 says Added in version 3.1.0.
const version = ref.match(/Added in version ([\d.]+)/);
check('version', tokens.version, version && version[1]);

// Spacing steps from the section 1 table.
const refSpacing = tableRows(/\|\s*`(--dt-space-\d+)`\s*\|\s*(\d+)px\s*\|/g)
  .map(([name, v]) => [name, Number(v)]);
check('spacing steps', (tokens.spacing?.steps || []).map((s) => [s.name, s.value]), refSpacing);
check('spacing base', tokens.spacing?.base, 4);

// Type ladder from the section 2 table: size and line height.
const refType = tableRows(/\|\s*`(--dt-text-[a-z-]+)`\s*\|\s*(\d+)px \/ (\d+)px\s*\|/g)
  .map(([name, size, line]) => [name, Number(size), Number(line)]);
check('type ladder', (tokens.typography?.roles || []).map((r) => [r.name, r.size, r.lineHeight]), refType);
check('type floor', tokens.typography?.floor, 11);
check('essential type floor', tokens.typography?.essentialFloor, 12);
check('Read size', tokens.typography?.roles?.find((r) => r.name === '--dt-text-read')?.size, 17);
check('interface size', tokens.typography?.roles?.find((r) => r.name === '--dt-text-ui')?.size, 16);
check('Operate size', tokens.typography?.roles?.find((r) => r.name === '--dt-text-operate')?.size, 14);

// Breakpoint bands from the section 4 table.
const refBands = [];
for (const m of ref.matchAll(/\|\s*(Compact|Medium|Expanded|Large|Extra-large)\s*\|\s*(\d+)(?: to (\d+)px|px and wider)\s*\|\s*(\d+)[^|]*\|\s*Margin (\d+), gutter (\d+)/g)) {
  refBands.push([m[1].toLowerCase(), Number(m[2]), m[3] ? Number(m[3]) : null, Number(m[4]), Number(m[5]), Number(m[6])]);
}
check('breakpoint bands',
  (tokens.breakpoints?.bands || []).map((b) => [b.name, b.min, b.max, b.columns, b.margin, b.gutter]),
  refBands);
check('proof widths', tokens.breakpoints?.proofWidths, [390, 768, 1440]);
check('grid columns', tokens.grid?.columns, 12);
check('dashboard subdivision', tokens.grid?.dashboardSubdivision, 24);

// Targets from the section 5 tier table.
const tier = (label) => {
  const m = ref.match(new RegExp(`\\|\\s*${label}\\s*\\|\\s*(\\d+) by (\\d+)px`));
  return m ? Number(m[1]) : null;
};
check('target preferred', tokens.targets?.preferred, tier('Preferred'));
check('target floor', tokens.targets?.floor, tier('Standard floor'));
check('target absolute floor', tokens.targets?.absoluteFloor, tier('Absolute floor'));

// Contrast floors from the section 6 decision paragraph.
check('contrast standard', tokens.contrast?.standard, /at least 4\.5 to 1/.test(ref) ? 4.5 : null);
check('contrast large and interface', tokens.contrast?.large, /need at least 3 to 1/.test(ref) ? 3 : null);
check('contrast high contrast essential', tokens.contrast?.highContrastEssential, /targets 7 to 1/.test(ref) ? 7 : null);

// Radius ladder from the section 7 table.
const refRadius = tableRows(/\|\s*`(--dt-radius-(?:\d+|full))`\s*\|\s*(\d+)px\s*\|/g)
  .map(([name, v]) => [name, Number(v)]);
check('radius steps', (tokens.radius?.steps || []).map((s) => [s.name, s.value]), refRadius);

// Motion durations and easing from the section 8 tables.
const refDurations = tableRows(/\|\s*`(--dt-motion-[a-z-]+)`\s*\|\s*(\d+)ms\s*\|/g)
  .map(([name, v]) => [name, Number(v)]);
check('motion durations', (tokens.motion?.durations || []).map((d) => [d.name, d.valueMs]), refDurations);
const refEasing = tableRows(/\|\s*`(--dt-ease-[a-z-]+)`\s*\|\s*(cubic-bezier\([^)]+\))\s*\|/g);
check('motion easing', (tokens.motion?.easing || []).map((e) => [e.name, e.curve]), refEasing);

if (problems.length) {
  for (const p of problems) console.log(`FAIL tokens-agreement ${p}`);
  console.log(`RESULT: FAIL (${problems.length} disagreements)`);
  process.exit(1);
}
console.log('PASS tokens-agreement tokens.json agrees with reference 21 on spacing, type, breakpoints, grid, targets, contrast, radius and motion');
console.log('RESULT: PASS');
