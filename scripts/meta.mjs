#!/usr/bin/env node
// meta.mjs - Head/metadata checker (cross-gate), v2.0.0.
// From fixing-metadata and TasteSkill's page-meta / share-meta basics.
// Inputs: HTML files. FAILs are the two that break the page itself:
//   M-TITLE  every page has a non-empty <title>
//   M-LANG   <html> carries a lang attribute
// WARNs are the ones a page ships without only knowingly:
//   M-DESCRIPTION  meta description
//   M-CANONICAL    canonical URL
//   M-OG           Open Graph / Twitter card (og:title + og:image)
//   M-FAVICON      favicon + apple-touch-icon
//   M-THEME-COLOR  theme-color
// JSON-LD is checked only for presence of invented content it cannot
// verify: a JSON-LD block with ratings/reviews/prices and no matching
// visible text is a WARN (never invent ratings, reviews, or prices).
// Exit: 0 PASS, 1 FAIL, 2 CANNOT-CHECK. Node stdlib only. Read-only.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const CHECKER = 'meta';
const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + location + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location, detail: d, hard: level === 'FAIL' });
}
function computeResult() {
  if (findings.some((f) => f.level === 'FAIL')) return 'FAIL';
  if (findings.some((f) => f.level === 'CANNOT-CHECK')) return 'CANNOT-CHECK';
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

function checkMeta(html, file) {
  const head = (html.match(/<head[\s\S]*?<\/head>/i) || [''])[0];
  const title = (head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  if (!title || !title.trim()) add('FAIL', 'M-TITLE', file, 'no non-empty <title>');
  else add('PASS', 'M-TITLE', file, 'title: "' + title.trim().slice(0, 60) + '"');
  if (!/<html[^>]*\blang\s*=/i.test(html)) add('FAIL', 'M-LANG', file, '<html> has no lang attribute');
  if (!/<meta[^>]*\bname\s*=\s*["']description["']/i.test(head)) add('WARN', 'M-DESCRIPTION', file, 'no meta description');
  if (!/<link[^>]*\brel\s*=\s*["']canonical["']/i.test(head)) add('WARN', 'M-CANONICAL', file, 'no canonical link');
  const hasOgTitle = /<meta[^>]*\bproperty\s*=\s*["']og:title["']/i.test(head);
  const hasOgImage = /<meta[^>]*\bproperty\s*=\s*["']og:image["']/i.test(head);
  if (!hasOgTitle || !hasOgImage) add('WARN', 'M-OG', file, 'incomplete Open Graph card (needs og:title and og:image, absolute URLs)');
  if (!/<link[^>]*\brel\s*=\s*["'](?:shortcut )?icon["']/i.test(head)) add('WARN', 'M-FAVICON', file, 'no favicon link');
  if (!/<meta[^>]*\bname\s*=\s*["']theme-color["']/i.test(head)) add('WARN', 'M-THEME-COLOR', file, 'no theme-color meta');
  // v3.0.0 head_check contract: placeholder canonical, email and
  // analytics values are hard-line FAIL. Schema facts are checked
  // against visible page text. Hero, pricing and FAQ facts must be in
  // raw HTML where those surfaces are declared. llms.txt presence is
  // reported without a lift claim.
  const canonical = (head.match(/<link[^>]*rel\s*=\s*["']canonical["'][^>]*href\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
  if (/example\.(com|org|net)|your-domain/i.test(canonical)) {
    add('FAIL', 'M-PLACEHOLDER', file, 'placeholder canonical "' + canonical + '" shipped as real');
  }
  const placeholderHit = html.match(/[\w.+-]+@example\.(com|org|net)|\bG-X{4,}\b|\bUA-X{4,}\b|\bGTM-X{4,}\b/i);
  if (placeholderHit) {
    add('FAIL', 'M-PLACEHOLDER', file, 'placeholder email or analytics value "' + placeholderHit[0] + '" shipped as real');
  }
  const bodyText = html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  for (const surface of ['hero', 'pricing', 'faq']) {
    const re = new RegExp('<section[^>]*(?:id|class)\s*=\s*["\'][^"\']*\\b' + surface + '\\b[^"\']*["\'][^>]*>([\\s\\S]*?)<\\/section>', 'i');
    const m = html.match(re);
    if (m) {
      const visible = m[1].replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      if (visible.length < 10) {
        add('FAIL', 'M-RAW-FACTS', file, surface + ' surface declared but its facts are not in raw HTML');
      }
    }
  }
  // Ticker/marquee items must be in raw HTML. Script may duplicate the
  // track and animate it; script never creates the sole copy. An empty
  // ticker region in raw HTML (items built by script only) is invisible
  // to machines and no-script readers.
  const tickerOpen = html.match(/<(?:div|section|aside|ul)[^>]*(?:id|class|aria-label)\s*=\s*["'][^"']*\b(?:ticker|marquee)\b[^"']*["'][^>]*>/i);
  if (tickerOpen) {
    const region = html.slice(tickerOpen.index, tickerOpen.index + 4000)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ');
    const visible = region.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (visible.length < 10) {
      add('FAIL', 'M-RAW-TICKER', file, 'ticker or marquee declared but its items are not in raw HTML (script-built items are invisible to machines and no-script readers)');
    } else {
      add('PASS', 'M-RAW-TICKER', file, 'ticker items present in raw HTML');
    }
  }
  const llmsPath = join(dirname(file), 'llms.txt');
  if (existsSync(llmsPath)) {
    add('PASS', 'M-LLMS', file, 'llms.txt present beside the page, presence reported only, no lift claim');
  } else {
    add('NOT-APPLICABLE', 'M-LLMS', file, 'no llms.txt beside the page, presence reported only, no lift claim');
  }
  const ld = head.match(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
  if (ld) {
    try {
      const data = JSON.parse(ld[1]);
      const facts = [];
      (function collect(o) {
        if (!o || typeof o !== 'object') return;
        for (const [k, v] of Object.entries(o)) {
          if (['name', 'price', 'ratingValue', 'reviewCount'].includes(k) && (typeof v === 'string' || typeof v === 'number')) facts.push([k, String(v)]);
          else collect(v);
        }
      })(data);
      for (const [k, v] of facts) {
        if (v && !bodyText.toLowerCase().includes(v.toLowerCase())) {
          add('FAIL', 'M-SCHEMA-FACT', file, 'schema ' + k + ' "' + v + '" is not visible on the page, schema carries true facts only');
        }
      }
    } catch {
      add('WARN', 'M-JSONLD', file, 'JSON-LD block is not valid JSON');
    }
  }
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter((a) => a !== '--json');
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'M-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    if (!existsSync(input)) { add('CANNOT-CHECK', 'M-UNREADABLE', input, 'input file not found'); continue; }
    if (ext !== 'html' && ext !== 'htm') continue;
    let content;
    try { content = readFileSync(input, 'utf8'); } catch (e) {
      add('CANNOT-CHECK', 'M-UNREADABLE', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    checkMeta(content, input);
    any = true;
  }
  if (!any && !findings.length) add('CANNOT-CHECK', 'M-NOINPUT', '-', 'no matching input files');
  emit(json);
}
main();
