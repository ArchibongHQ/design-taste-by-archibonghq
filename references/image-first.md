# Image-first — the full method (v2.1.0)

The image-first route (SKILL.md §2a) is for Persuade and Experience jobs
where the request is mainly about visual quality. The images are the
art direction: generate them first, analyse them exactly, record what
was extracted, then build to them. User-supplied reference images are
accepted in all four modes — a screenshot handed over to rebuild an
existing page is an input, not a mode change.

## The five stages

### 1. Infer the sections

From the brief, decide how many sections the page needs and name each
one. Section packs are planning aids, not quotas:

- **4 sections:** hero → features → social proof → CTA.
- **8 sections:** hero → trust bar → features → product showcase →
  benefits/use cases → testimonials → pricing → CTA.
- **12 sections:** hero → trust bar → feature grid → product preview →
  problem/solution → benefits → workflow → metrics/proof →
  testimonials → pricing → FAQ → CTA, with the footer as part of the
  CTA entry, not a separate section — the pack is 12 sections including
  footer-in-CTA, never 13.

In an image-first job each pack entry becomes one section image. The
planned sections are written down in `job.json` (a `sections` array)
before any image is generated, so the checker can count against them.

### 2. Generate one reference image per section, before any code

Each image is a full, readable comp of that one section — large enough
that its text, buttons, spacing and type are legible in the image
itself. One image per section, never one compressed board for the whole
site. Cap: one image per section, max 12 sections. If a section's text
or components are too small to read in its image, generate an extra
detail image for that section (named `detail-*`); detail images never
count as sections and never stand in for a section image.

Generation is tool-agnostic: whatever image tool the agent has. If no
image tool is available, use a supplied image where there is one;
otherwise take the research-first route (SKILL.md §2).

### 3. Analyse every image against a fixed list

Treat the image as the design specification. Analyse each image for:

- **Text:** every readable word — headline, subheadline, CTA labels,
  section headings, pricing, feature names, names/roles, nav and footer
  labels. Text too small to read means a closer image, not a guess.
- **Typography:** size and weight relationships, line count and
  wrapping, line-height and tracking feel, serif vs sans, display vs
  body contrast, heading rhythm, CTA scale, calm vs aggressive type.
- **Spacing:** headline-to-subheadline distance, text-to-button gaps,
  card gaps, section top/bottom, gutters, card padding, image-to-text
  distance, nav spacing, overall cadence. The goal is faithful spacing
  logic, not pixel-perfect measurement.
- **Colour:** background, panels, accents, button fills, text hierarchy,
  border logic, shadow mood, image grade, gradient restraint. Preserve
  the palette; never swap it for default web colours.
- **Components:** button size/shape/radius, fill vs outline, icons,
  hover mood, primary vs secondary hierarchy, card structure, badges,
  dividers, shadows, borders, pill logic, inputs if present.
- **Layout:** grid logic, section order and density, visual rhythm,
  repeated motifs that define the language.

Anything still unclear triggers a fresh image, not a guess. Analyse
calmly and exactly; the analysis is the specification the build is
judged against.

### 4. Record the extracted design system

The text, type scale, spacing rhythm, colours, components and layout
logic pulled from the images are written down as the job's analysis
record — `analysis.json`, one entry per section with `text`, `type`,
`spacing` and `colour` (the spelling `color` is accepted), plus an
`images` list per section giving each image file and its provenance.
The images plus this record are the source of truth for the build.
Keep `job.json`, `analysis.json` and the images at the top level of
the job directory so the gate can check them.

### 5. Implement to match the references

Copy the layout logic, spacing rhythm, section order, text/image
balance, type mood and component style as closely as reasonably
possible. Do not drift into a different design while coding, and do
not "improve" the references into a generic layout.

## Image rules (the load-bearing ones)

- **Enough images, not too few.** More images beats fewer whenever
  more would improve readability or extraction. Never cut image count
  for convenience. Cap: one image per section, max 12 sections.
- **Never crop an old image for a new need.** Cropping destroys
  spacing, type relationships, margins and button clarity. When a
  section or detail needs its own view, generate a fresh standalone
  image in the same visual language (same palette, type mood, button
  style, radius logic, image treatment).
- **Regenerate unclear sections fresh.** Same language, larger text,
  clearer spacing, cleaner composition. A re-generation is the same
  design rendered more analysably, not a new design.
- **Images must be buildable references.** Every section image must
  communicate layout, hierarchy, spacing, type scale, CTA priority,
  component styling and image treatment clearly enough that a builder
  could implement from it. Vague abstract artwork is not a reference.
- **One coherent visual world across images.** Multi-image sites keep
  the same brand world, type logic, spacing discipline, CTA styling,
  icon mood, image treatment and component family in every image.
- **Images inside the page sit in a system too.** Fixed-aspect media
  blocks, repeatable framing, consistent radius and proportions across
  similar modules; no random sizes, no uncontrolled collage unless the
  brief asks for it.

## Provenance — every image states where it came from

Each image in the analysis record carries a provenance of exactly one
of three values:

- `generated` — generated fresh for this job, in the job's visual language.
- `supplied` — supplied by the user (a screenshot, a photo, a comp).
- `detail` — a detail image made because a section's text or components
  were too small to read in its section image.

A crop is never a valid provenance. A cropped image is not a fresh
image, not a supplied image and not a detail image — it is a damaged
one, and the checker fails it. If a provenance note is missing, the
checker fails that too: an image with no stated origin cannot be
trusted as a reference.

## Variation — commit to one combination

Before generating, pick one coherent option per axis and hold it across
every image:

- **Theme paradigm:** light / dark / bold solid / quiet neutral.
- **Background character:** technical grid / solid with depth /
  full-bleed imagery / textured.
- **Type character:** grotesk / expressive display / editorial
  serif+sans / Swiss rational / compressed statement.
- **Hero shape:** centred minimal / asymmetric split / scattered frames /
  typography-led / editorial offset / image-first.
- **Section system:** bento / editorial blocks / poster stack / gallery /
  Swiss grid / asymmetric flow.
- **Signature components (pick four, from a fixed menu):** masonry,
  card deck, accordion slices, bento grid, marquee, polaroid arc,
  rhythm lines, off-grid editorial, UI panel stack, testimonial wall,
  layered crop frames.
- **Motion cues (pick two):** scrub reveal / pinned narrative /
  staggered float / parallax drift / accordion / fade-through.

The picks are direction cues the images must imply, not code. They live
inside the five-line direction (SKILL.md §3), reconciled with the
existing components and the motion budget — Persuade-only moves stay
Persuade-only (no parallax on text, no scroll-jacking, ever).

## Hero rules

One strong opening scene, one focal point, one action. Headline 1–3
lines (1 ideal); shorten the words rather than wrapping to 4+ lines.
Supporting copy concise. No pills, fake stats, badges, tiny logos,
micro-labels or pseudo-system text on the first screen. The first
screen must read cleanly on a small laptop: headline, supporting text,
CTA and focal visual all visible, nothing overfilled.

## Anti-drift (implementation discipline)

The finished page must still feel like the same site as the reference
images. Do not simplify distinctive sections into generic rows, do not
compress generous spacing into dense layout, do not flatten strong type
into plain hierarchy, do not remove the page's visual identity for
convenience, do not merge section logic into repetitive patterns that
were not in the images, do not reintroduce nested-box complexity that
was removed.

When a detail is still unclear, the resolution order is:

1. Preserve the visible language.
2. Layout and spacing logic.
3. Component family.
4. Mood and polish.
5. Generate a detail image.
6. Regenerate the section fresh.
7. Only then choose the most faithful buildable version.

Never fill ambiguity with generic defaults first.

## The gate wins over the references

The extracted design system must still pass the token gate (one accent,
4px grid, type budgets). If the references violate the token system,
the analysis record says so and the implementation follows the tokens —
the gate wins, recorded as a waiver only with a written reason.

## Clarity check (before finalising)

Twenty-one questions, answered from the images and the build. If any
answer is no, refine before output:

1. Were the images generated first, before any code?
2. Was every image analysed against the fixed list?
3. Is the text readable in every image (else detail images made)?
4. Are there enough images — was the count never cut for convenience?
5. Were unclear sections regenerated, never cropped?
6. Is the hierarchy obvious in every section image?
7. Is the hero clean — one scene, one focal point, one action?
8. Is the type extracted properly (relationships, rhythm, scale)?
9. Is the spacing extracted properly (gaps, cadence, section rhythm)?
10. Are the buttons extracted properly (size, shape, hierarchy)?
11. Are the colours extracted properly (palette preserved, not swapped)?
12. Is the page visually distinctive — would swapping the product name
    for another product's still fit? (If yes, push the direction harder.)
13. Is the page free of obvious AI tells (fake pills, fake stats,
    invented claims, generic rows)?
14. Could someone code faithfully from the images plus the record?
15. Do multiple images belong together — one coherent visual world?
16. Were nested boxes removed, not reintroduced?
17. Is the first screen clean on a small laptop?
18. Are pills, labels and fake microcopy reduced?
19. Does the finished page still feel like the same site as the images?
20. Does the analysis record list text, type, spacing and colour per section?
21. Does every image carry a provenance note (generated, supplied, detail)?

## Slop allowance (v2.1.1)

Eyebrows, uppercase tracked labels and decorative step numbering are
what the slop gate bans — and they are also standard Persuade craft
when they carry real information. The image-first method generates
them, so an image-first Persuade/Experience job may keep them under a
defined, recorded allowance — never by silently weakening the gate.

The allowance is a top-level `slopAllowance` object in `analysis.json`:

```json
"slopAllowance": {
  "devices": ["eyebrow", "uppercase-label", "numbering"],
  "source": "reference images",
  "note": "Eyebrows, uppercase tracked labels and step numbers appear in the hero and outline reference images and carry real information: the course identity and duration, and the week order of the four steps."
}
```

Rules:

- `devices` is a non-empty array drawn from exactly three names:
  `eyebrow` (allows `S-KICKER`), `uppercase-label` (allows
  `S-UPPERCASE`), `numbering` (allows `S-NUMBERING`). No other device
  can be allowed; any other name makes the record malformed and the
  gate fails loudly (`S-JOBDIR` CANNOT-CHECK).
- `source` must be exactly `"reference images"` — generated and
  user-supplied reference images are both reference images.
- `note` is a non-empty string saying what information the devices
  carry. A device that carries no information is not craft and does
  not get the allowance.
- The allowance applies only when the job records are real
  (`job.json` with sections, `analysis.json` with a per-section
  record) and `job.json` `mode` is `Persuade` or `Experience`.
  Operate/Read never get it, even with a record present. A Persuade
  page with no image-first records, and a job with no `slopAllowance`,
  still fail these rules exactly as before.
- The checker reports each allowed finding as `ALLOWED` with the
  reason in the detail — it never deletes findings, so a pass shows
  why it passed. The honest downside stands: this softens the slop
  gate on the pages most prone to template looks; the mitigation is
  the visual check plus this record.

## The `--job-dir` flag (v2.1.1, F7)

The gate learns where the job records live from `--job-dir <dir>`:
an explicit flag wins; otherwise the target root when it holds
`job.json`; otherwise exactly one immediate subdirectory of the
target holding `job.json`; otherwise none. A sibling job dir must be
passed explicitly. A `--job-dir` that does not exist or holds no
`job.json`, and more than one subdirectory candidate, both fail
loudly (`G-JOBDIR` CANNOT-CHECK) so a job can never silently get zero
image-first coverage because of a subdirectory/sibling layout.

## Checker contract

`scripts/image-first.mjs` judges presence, count, cap and records —
never visual fidelity. Fidelity stays judge-only (the visual check).
Rules: `IF-COUNT` (one image per planned section, each file covering at
most one section), `IF-CAP` (≤12 sections; detail images do not count),
`IF-ANALYSIS` (record exists and lists text, type, spacing and colour per
section, each at least 3 characters after trimming; record entries for
sections outside `job.json` fail), `IF-CROP` (provenance per image, keyed
on the exact filename; any crop value or conflicting notes fail),
`IF-IMAGE` (a candidate file must be a non-empty PNG, JPEG or WebP by
magic bytes, or it counts as no image), `IF-SUPPLIED` (supplied images
not stored here cannot have per-section coverage checked — the gate
excludes it from the open list, and the analysis record is still judged),
`IF-EMPTY` (neither record exists is CANNOT-CHECK, never PASS). Detail
images are classified by the record's provenance `detail` where a note
exists for the file, with the `detail-` filename prefix only as the
fallback — so a section literally named `detail-*` can still be covered
and `detail.png` counts as an ordinary section image when its note says
so. It runs as
part of the gate over the job directory; a target that is not an
image-first job reports `IF-EMPTY` and does not block the verdict.
