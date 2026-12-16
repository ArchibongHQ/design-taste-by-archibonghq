// image-first.mjs - Gate 6: the image-first reference set is present,
// counted, capped and recorded. Judges presence, count, cap and
// records - NOT visual fidelity. Fidelity stays judge-only (the visual
// check looks; this checker counts).
//
// Input: one job directory holding the reference images plus the two
// records, all at the top level of the directory:
//   job.json      - {"sections": ["hero", "features", ...]} plus an
//                   optional "suppliedImages": true note (the user
//                   supplied reference images that are not stored here).
//   analysis.json - {"sections": {"hero": {"text", "type", "spacing",
//                   "colour", "images": [{"file", "provenance"}]}, ...}}
//                   ("color" is accepted as a spelling of "colour").
//   <section>.png/.jpg/.webp - one reference image per planned section.
//   detail images - extra images for a section whose text is too small
//                   to read; they do not count as sections and never
//                   stand in for a section image.
// A section image is a file whose name (minus extension) equals the
// section name, or starts with the section name followed by "-".
// Provenance per image is one of "generated" (fresh), "supplied" (by
// the user) or "detail"; anything else - including "crop"/"cropped" -
// is never a valid provenance. A crop is never a substitute for a
// fresh image.
//
// Semantics fixed by the v2.1.0 image-first review (8 Dec 2026):
// - IF-EMPTY ("not an image-first job") fires ONLY when NEITHER
//   job.json NOR analysis.json exists. A directory with images but no
//   records is not a job; a job.json with planned sections but zero
//   images is a broken image-first job and FAILs IF-COUNT per section.
//   A missing job.json means "not a job"; an unreadable one means
//   "broken job" - the two are reported distinctly (see readJsonFile).
// - Every candidate image is validated before it counts as coverage:
//   it must exist, be a regular file, be non-empty, and carry PNG,
//   JPEG or WebP magic bytes. A candidate failing validation counts
//   as no image for its section (IF-COUNT) and gets its own FAIL
//   finding (IF-IMAGE). A 0-byte file, a text file named .png and a
//   broken symlink all fail.
// - Provenance notes are keyed on the EXACT filename as written in
//   the record, never on the basename: "subdir/hero.png" does not
//   satisfy a local "hero.png". ALL notes for a file are judged, not
//   just the last: ANY "crop"/"cropped" value fails the file even
//   alongside a "generated" note, and conflicting values for one file
//   fail it. Identical repeats are tolerated - the record format lists
//   images both top-level and per-section, so the same note twice with
//   the same value is one note, not a conflict.
// - Each image file covers AT MOST ONE section. Exact-stem matches
//   are preferred; a prefix match ("pricing-tier.png" for "pricing")
//   is used only for a file no earlier section has taken. A later
//   section whose only candidate is already used FAILs IF-COUNT.
// - Section slugs are normalised to lowercase (and deduped
//   case-insensitively) once, for IF-CAP, IF-COUNT, IF-ANALYSIS and
//   the analysis-record lookup alike. Planned sections are judged for
//   at most the first 100 after dedupe; the cap fails above 12
//   regardless.
// - Analysis fields must be more than trivially non-empty: each of
//   text, type, spacing and colour must hold at least MIN_FIELD_LEN
//   (3) characters after trimming - a one-letter "a" is not an
//   extraction. Components and layout (part of the method's
//   extraction list) are NOT machine-checked: the checker contract is
//   the four fields, and judging components/layout stays judge-only.
// - Analysis entries for sections not in job.json FAIL IF-ANALYSIS:
//   extra record entries are judged, not ignored.
// - Detail images are classified by the analysis record's provenance
//   "detail" where a note exists for the file; the "detail-" filename
//   prefix is only the fallback when no note exists. So a section
//   literally named "detail-*" CAN be covered (its image carries a
//   "generated" note), and "detail.png" counts as an ordinary section
//   image when its note says so. There is no "detail-*" slug
//   restriction.
// - Input caps (a pathological job directory must not push --json
//   output past the gate's 8 MB spawn buffer): at most MAX_DIR_ENTRIES
//   directory entries are read, JSON files are capped at
//   MAX_JSON_BYTES, finding details are truncated to MAX_DETAIL_LEN,
//   and PASS findings are dropped past MAX_FINDINGS (FAIL and
//   CANNOT-CHECK findings are always kept).
// - Invocation errors (more than one positional argument, or an
//   unknown flag) are CANNOT-CHECK, exit 2.
// - "location" is whitespace-collapsed and control-character-stripped
//   exactly like "detail", so a slug or filename carrying a newline
//   cannot inject forged lines into text-mode output.
//
// Rules:
//   IF-COUNT    - one reference image per planned section (FAIL if a
//                 section has none).
//   IF-CAP      - section count <= 12 (FAIL above; detail images do
//                 not count as sections).
//   IF-ANALYSIS - an analysis record exists and lists, per section,
//                 extracted text, type, spacing and colour, each at
//                 least MIN_FIELD_LEN characters (FAIL if missing or
//                 trivial; CANNOT-CHECK if the record is unreadable;
//                 FAIL for record entries outside job.json).
//   IF-CROP     - the record states a provenance per image (FAIL on a
//                 missing note, an empty note, a crop value anywhere
//                 in the file's notes, conflicting notes, or a value
//                 that is not generated / supplied / detail).
//   IF-IMAGE    - a candidate image file that is missing, empty, not
//                 a regular file, or not PNG/JPEG/WebP by magic bytes
//                 (FAIL; it counts as no image for its section).
//   IF-SUPPLIED - the job's images were supplied by the user and are
//                 not stored here, so per-section coverage cannot be
//                 checked (CANNOT-CHECK; the gate excludes it from
//                 the open list, like IF-EMPTY - the analysis record
//                 is still judged and still blocks via IF-ANALYSIS).
//   IF-EMPTY    - a job directory with neither job.json nor
//                 analysis.json is CANNOT-CHECK (not an image-first
//                 job), never PASS, and nothing further is judged.
// Node stdlib only. Read-only: never writes to the files it checks.
import { readFileSync, statSync, openSync, readSync, closeSync, opendirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const CHECKER = 'image-first';
const MAX_SECTIONS = 12;
const MAX_PLANNED_SECTIONS = 100;
const MAX_DIR_ENTRIES = 5000;
const MAX_JSON_BYTES = 1024 * 1024;
const MAX_DETAIL_LEN = 500;
const MAX_LOCATION_LEN = 500;
const MAX_FINDINGS = 2000;
const MIN_FIELD_LEN = 3;
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const PROVENANCE_VALUES = new Set(['generated', 'supplied', 'detail']);
const CROP_VALUES = new Set(['crop', 'cropped']);
const ANALYSIS_FIELDS = ['text', 'type', 'spacing', 'colour'];
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const findings = [];
const seen = new Set();
function clean(s) {
  return String(s).replace(/[\s\x00-\x1f\x7f]+/g, ' ').trim();
}
function add(level, rule, location, detail) {
  const loc = clean(location).slice(0, MAX_LOCATION_LEN);
  let d = clean(detail);
  if (d.length > MAX_DETAIL_LEN) d = d.slice(0, MAX_DETAIL_LEN - 1) + '…';
  const key = level + '|' + rule + '|' + loc + '|' + d;
  if (seen.has(key)) return;
  // Output bound: PASS findings are dropped past the cap; FAIL and
  // CANNOT-CHECK findings are always kept, so a failure can never be
  // crowded out of the report by passes.
  if (level === 'PASS' && findings.length >= MAX_FINDINGS) return;
  seen.add(key);
  findings.push({ level, rule, location: loc, detail: d, hard: level === 'FAIL' && /^(IF-CROP|IF-ANALYSIS)$/.test(rule) });
}
function computeResult() {
  if (findings.some(f => f.level === 'FAIL')) return 'FAIL';
  if (findings.some(f => f.level === 'CANNOT-CHECK')) return 'CANNOT-CHECK';
  if (findings.length > 0 && findings.every(f => f.level === 'NOT-APPLICABLE')) return 'NOT-APPLICABLE';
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

// ---- reading the job directory ----
function isImageFile(name) {
  return IMAGE_EXTS.has(extname(name).toLowerCase());
}
function isDetailFile(name) {
  return basename(name).toLowerCase().startsWith('detail-');
}
function readDirEntries(dir) {
  // Returns {status: 'ok', names, truncated} | {status: 'unreadable', error}.
  // Reads at most MAX_DIR_ENTRIES + 1 entries so a pathological
  // directory cannot blow up the run; names are sorted for determinism.
  let handle;
  try {
    handle = opendirSync(dir);
  } catch (e) {
    return { status: 'unreadable', error: e.message };
  }
  const names = [];
  let truncated = false;
  try {
    let ent;
    while ((ent = handle.readSync()) !== null) {
      if (names.length >= MAX_DIR_ENTRIES) { truncated = true; break; }
      names.push(ent.name);
    }
  } catch (e) {
    try { handle.closeSync(); } catch { /* already closed */ }
    return { status: 'unreadable', error: e.message };
  }
  try { handle.closeSync(); } catch { /* already closed */ }
  return { status: 'ok', names: names.sort(), truncated };
}
function readJsonFile(path) {
  // Returns {status: 'ok', value} | {status: 'missing'} |
  // {status: 'unreadable', error}. Missing (ENOENT) and unreadable
  // (any other failure, oversize, or invalid JSON) are distinct:
  // a missing record means "not a job", an unreadable one means
  // "broken job". The error carries the errno/kind where one exists.
  let st;
  try {
    st = statSync(path);
  } catch (e) {
    if (e && e.code === 'ENOENT') return { status: 'missing' };
    return { status: 'unreadable', error: 'cannot stat ' + basename(path) + ': ' + (e.code || e.message) };
  }
  if (!st.isFile()) return { status: 'unreadable', error: basename(path) + ' is not a regular file' };
  if (st.size > MAX_JSON_BYTES) return { status: 'unreadable', error: basename(path) + ' exceeds the ' + MAX_JSON_BYTES + '-byte read cap' };
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (e) {
    return { status: 'unreadable', error: 'cannot read ' + basename(path) + ': ' + (e.code || e.message) };
  }
  try {
    return { status: 'ok', value: JSON.parse(raw) };
  } catch (e) {
    return { status: 'unreadable', error: basename(path) + ' is not valid JSON: ' + e.message };
  }
}
function validateImage(path) {
  // Returns {ok: true} | {ok: false, reason}. A candidate counts as
  // coverage only if it exists, is a regular file, is non-empty, and
  // carries PNG, JPEG or WebP magic bytes. statSync follows symlinks,
  // so a broken symlink fails here as unreadable.
  let st;
  try {
    st = statSync(path);
  } catch (e) {
    return { ok: false, reason: 'unreadable: ' + (e.code || e.message) };
  }
  if (!st.isFile()) return { ok: false, reason: 'not a regular file' };
  if (st.size === 0) return { ok: false, reason: 'empty file (0 bytes)' };
  let fd;
  try {
    fd = openSync(path, 'r');
    const buf = Buffer.alloc(12);
    const n = readSync(fd, buf, 0, 12, 0);
    if (n >= 8 && buf.subarray(0, 8).equals(PNG_MAGIC)) return { ok: true };
    if (n >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ok: true };
    if (n >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return { ok: true };
    return { ok: false, reason: 'not a PNG, JPEG or WebP file (magic bytes do not match)' };
  } catch (e) {
    return { ok: false, reason: 'unreadable: ' + (e.code || e.message) };
  } finally {
    if (fd !== undefined) { try { closeSync(fd); } catch { /* already closed */ } }
  }
}
function plannedSections(job) {
  // Slugs normalised to lowercase and deduped case-insensitively,
  // once, for every check that judges sections. Judged at most the
  // first MAX_PLANNED_SECTIONS; the cap fails above 12 regardless.
  if (!job || typeof job !== 'object' || Array.isArray(job)) return null;
  if (!Array.isArray(job.sections)) return null;
  const seenSlugs = new Set();
  const sections = [];
  for (const s of job.sections) {
    if (typeof s !== 'string') continue;
    const slug = s.trim().toLowerCase();
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    if (sections.length < MAX_PLANNED_SECTIONS) sections.push(slug);
  }
  return sections.length ? sections : null;
}
function recordMap(analysis) {
  // Analysis sections keyed by lowercased section name (first entry
  // wins on a case-variant duplicate); null when there is no record.
  if (!analysis || typeof analysis !== 'object' || Array.isArray(analysis)) return null;
  const secs = analysis.sections;
  if (!secs || typeof secs !== 'object' || Array.isArray(secs)) return null;
  const m = new Map();
  for (const [k, v] of Object.entries(secs)) {
    const key = String(k).trim().toLowerCase();
    if (!key || m.has(key)) continue;
    m.set(key, v);
  }
  return m;
}
function collectNotes(analysis) {
  // Provenance notes, ALL of them, keyed on the EXACT filename as
  // written in the record - never on the basename. Returns
  // Map<exact filename, string[]> in record order.
  const notes = new Map();
  const collect = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.file !== 'string' || item.file.trim() === '') continue;
      const file = item.file.trim();
      const prov = typeof item.provenance === 'string' ? item.provenance.trim() : '';
      if (!notes.has(file)) notes.set(file, []);
      notes.get(file).push(prov);
    }
  };
  if (analysis && typeof analysis === 'object' && !Array.isArray(analysis)) {
    if (Array.isArray(analysis.images)) collect(analysis.images);
    if (analysis.sections && typeof analysis.sections === 'object' && !Array.isArray(analysis.sections)) {
      for (const entry of Object.values(analysis.sections)) {
        if (entry && typeof entry === 'object' && Array.isArray(entry.images)) collect(entry.images);
      }
    }
  }
  return notes;
}
function provenanceProblem(vals) {
  // Returns a detail string when a file's provenance notes are bad,
  // null when they are a single valid provenance. ANY crop value fails
  // the file, even alongside a generated note; conflicting values fail
  // it; identical repeats are one note, not a conflict.
  const lowered = vals.map((v) => String(v).toLowerCase());
  if (lowered.some((v) => v === '')) return 'provenance note is empty - state generated, supplied or detail';
  if (lowered.some((v) => CROP_VALUES.has(v))) return 'provenance includes a crop - a crop is never a valid provenance, even alongside a generated note';
  if (new Set(lowered).size > 1) return 'conflicting provenance notes: ' + [...new Set(vals)].join(', ');
  if (!PROVENANCE_VALUES.has(lowered[0])) return "provenance '" + vals[0] + "' is not generated, supplied or detail - a crop is never a valid provenance";
  return null;
}
function isDetailImage(file, notes) {
  // Record-based where a note exists: a file is a detail image when
  // its provenance says "detail". The "detail-" filename prefix is
  // only the fallback when the record says nothing about the file.
  const vals = notes.get(file);
  if (vals && vals.length) return vals.some((v) => String(v).toLowerCase() === 'detail');
  return isDetailFile(file);
}
function sectionImageFor(slug, candidates, used) {
  // Each file covers at most one section. Exact-stem matches are
  // preferred; a prefix match (stem starts with slug + "-") is used
  // only for a file no earlier section has taken.
  for (const pass of ['exact', 'prefix']) {
    for (const f of candidates) {
      if (used.has(f)) continue;
      const stem = basename(f, extname(f)).toLowerCase();
      if (pass === 'exact' && stem === slug) return f;
      if (pass === 'prefix' && stem.startsWith(slug + '-')) return f;
    }
  }
  return null;
}

// ---- main ----
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const positionals = [];
  let badFlag = null;
  for (const a of args) {
    if (a === '--json') continue;
    else if (a.startsWith('-')) { badFlag = a; break; }
    else positionals.push(a);
  }
  if (badFlag !== null) {
    add('CANNOT-CHECK', 'IF-EMPTY', '-', 'unknown flag: ' + badFlag + ' - usage: image-first.mjs [--json] <job-dir>');
    emit(json);
    return;
  }
  if (positionals.length > 1) {
    add('CANNOT-CHECK', 'IF-EMPTY', '-', 'more than one job directory given - usage: image-first.mjs [--json] <job-dir>');
    emit(json);
    return;
  }
  const dir = positionals[0] || null;

  if (!dir) {
    add('CANNOT-CHECK', 'IF-EMPTY', '-', 'no job directory given');
    emit(json);
    return;
  }
  let st;
  try {
    st = statSync(dir);
  } catch {
    st = null;
  }
  if (!st || !st.isDirectory()) {
    add('CANNOT-CHECK', 'IF-EMPTY', dir, 'job directory not found or unreadable: ' + dir);
    emit(json);
    return;
  }

  const dirRead = readDirEntries(dir);
  if (dirRead.status !== 'ok') {
    add('CANNOT-CHECK', 'IF-EMPTY', dir, 'job directory is unreadable: ' + dirRead.error);
    emit(json);
    return;
  }
  const names = dirRead.names;
  const imageFiles = names.filter((n) => isImageFile(n));

  const jobPath = join(dir, 'job.json');
  const jobRead = readJsonFile(jobPath);
  const job = jobRead.status === 'ok' ? jobRead.value : null;
  const suppliedNote = !!(job && job.suppliedImages === true);
  const sections = plannedSections(job);

  const analysisPath = join(dir, 'analysis.json');
  const analysisRead = readJsonFile(analysisPath);
  const analysis = analysisRead.status === 'ok' ? analysisRead.value : null;

  // IF-EMPTY: "not an image-first job" = NEITHER record exists. Only
  // then is nothing further judged, and only IF-EMPTY is emitted -
  // regardless of any images present. A record that exists but is
  // unreadable is a broken job, not an empty one, so it proceeds.
  if (jobRead.status === 'missing' && analysisRead.status === 'missing') {
    add('NOT-APPLICABLE', 'IF-EMPTY', dir, 'no job.json and no analysis.json, image-first route not declared, nothing for this checker to measure');
    emit(json);
    return;
  }
  if (dirRead.truncated) {
    add('CANNOT-CHECK', 'IF-COUNT', dir, 'directory has more than ' + MAX_DIR_ENTRIES + ' entries - only the first ' + MAX_DIR_ENTRIES + ' were read');
  }

  // IF-IMAGE: validate every candidate image before it can count as
  // coverage. An invalid candidate counts as no image for its section.
  const validImages = [];
  for (const f of imageFiles) {
    const v = validateImage(join(dir, f));
    if (v.ok) validImages.push(f);
    else add('FAIL', 'IF-IMAGE', join(dir, f), f + ' is not a usable reference image: ' + v.reason);
  }

  // Provenance notes (all of them, exact filenames) and the analysis
  // record keyed by lowercased section name. Both are collected once,
  // before any check that needs them.
  const notes = analysisRead.status === 'ok' ? collectNotes(analysis) : new Map();
  const record = analysisRead.status === 'ok' ? recordMap(analysis) : null;
  const sectionImages = validImages.filter((f) => !isDetailImage(f, notes));

  // IF-CAP: the section cap, on the deduped planned sections.
  // Detail images never count as sections.
  if (sections && sections.length > MAX_SECTIONS) {
    add('FAIL', 'IF-CAP', dir, sections.length + ' planned sections - cap is ' + MAX_SECTIONS + ' (one image per section, max 12)');
  }

  // IF-COUNT: one reference image per planned section. Each file
  // covers at most one section (see sectionImageFor).
  if (!sections) {
    const why = jobRead.status === 'missing'
      ? 'job.json missing - planned sections unknown'
      : jobRead.status === 'unreadable'
        ? 'job.json unreadable: ' + (jobRead.error || 'unknown error') + ' - planned sections unknown'
        : 'job.json lists no sections - planned sections unknown';
    add('CANNOT-CHECK', 'IF-COUNT', dir, why);
  } else if (suppliedNote && validImages.length === 0) {
    add('CANNOT-CHECK', 'IF-SUPPLIED', dir, 'reference images were supplied by the user and are not stored in the job directory - per-section coverage cannot be checked');
  } else {
    const used = new Set();
    for (const slug of sections) {
      const file = sectionImageFor(slug, sectionImages, used);
      if (!file) {
        add('FAIL', 'IF-COUNT', slug, 'no reference image for section ' + slug);
      } else {
        used.add(file);
        add('PASS', 'IF-COUNT', join(dir, file), file + ' covers section ' + slug);
      }
    }
  }

  // IF-ANALYSIS: the extracted design system, per section.
  // The sections to judge are the planned ones when known, otherwise
  // every section the record itself lists.
  if (analysisRead.status === 'missing') {
    add('FAIL', 'IF-ANALYSIS', analysisPath, 'analysis.json missing - no extracted design system on record');
  } else if (analysisRead.status === 'unreadable') {
    add('CANNOT-CHECK', 'IF-ANALYSIS', analysisPath, 'analysis.json is unreadable: ' + analysisRead.error);
  } else if (!record) {
    add('FAIL', 'IF-ANALYSIS', analysisPath, 'analysis.json has no sections record');
  } else {
    const toJudge = sections || [...record.keys()].sort();
    for (const slug of toJudge) {
      const entry = record.get(slug);
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        add('FAIL', 'IF-ANALYSIS', slug, 'no analysis entry for section ' + slug);
        continue;
      }
      const missing = [];
      const short = [];
      for (const f of ANALYSIS_FIELDS) {
        let val = entry[f];
        if (f === 'colour' && typeof entry.color === 'string' && entry.color.trim() !== '') val = entry.color;
        if (typeof val !== 'string' || val.trim() === '') missing.push(f);
        else if (val.trim().length < MIN_FIELD_LEN) short.push(f);
      }
      if (missing.length || short.length) {
        const parts = [];
        if (missing.length) parts.push('missing: ' + missing.join(', '));
        if (short.length) parts.push('too short (under ' + MIN_FIELD_LEN + ' characters): ' + short.join(', '));
        add('FAIL', 'IF-ANALYSIS', slug, 'analysis for section ' + slug + ' is ' + parts.join('; '));
      } else {
        add('PASS', 'IF-ANALYSIS', slug, 'analysis for section ' + slug + ' lists text, type, spacing and colour');
      }
    }
    // Extra record entries - sections the record lists that job.json
    // does not plan - are judged, not ignored.
    if (sections) {
      const planned = new Set(sections);
      for (const key of [...record.keys()].sort()) {
        if (!planned.has(key)) {
          add('FAIL', 'IF-ANALYSIS', key, 'analysis lists section ' + key + ', which is not in job.json - extra sections are not judged as planned work');
        }
      }
    }
  }

  // IF-CROP: a provenance note per image. Skipped when the analysis
  // record itself is missing or unreadable - IF-ANALYSIS already
  // reports that. Only valid images are judged here; an invalid file
  // is IF-IMAGE's finding, not a second IF-CROP one. A crop is never
  // a valid provenance, even alongside a generated note.
  if (analysisRead.status === 'ok') {
    for (const file of validImages) {
      const vals = notes.get(file);
      if (!vals || vals.length === 0) {
        add('FAIL', 'IF-CROP', join(dir, file), 'no provenance note for ' + file + ' - state generated, supplied or detail');
        continue;
      }
      const problem = provenanceProblem(vals);
      if (problem) {
        add('FAIL', 'IF-CROP', join(dir, file), 'provenance for ' + file + ': ' + problem);
      } else {
        add('PASS', 'IF-CROP', join(dir, file), file + ' provenance: ' + String(vals[0]).toLowerCase());
      }
    }
    // Provenance notes that name no valid local image are still judged
    // on their value: a bad value is a bad note even if the file is
    // gone. A note naming a file that exists locally but failed
    // validation is covered by IF-IMAGE and is not double-reported.
    for (const [file, vals] of [...notes.entries()].sort()) {
      if (validImages.includes(file)) continue;
      if (imageFiles.includes(file)) continue;
      const problem = provenanceProblem(vals);
      if (problem) {
        add('FAIL', 'IF-CROP', file, 'provenance note for ' + file + ': ' + problem);
      }
    }
  }

  emit(json);
}
main();
