# 19 Image-first

Image-first is an optional route for any posture. It is a route, not a replacement, and no job needs generated images to proceed. When a job does not declare image-first, the checker reports NOT-APPLICABLE and never fails a job for choosing another route.

## Method

1. Infer the sections from the brief and name each one. Section packs are planning aids, not quotas.
2. Generate or supply one reference image per section before code. Each image is a full readable comp of that one section. Cap of 12 section images is a house cap, waivable in writing. Detail images, named detail-*, never stand in for a section image. Never crop an old image for a new need; generate a fresh standalone image in the same visual language.
3. Analyse every image against a fixed list: text, typography, spacing, colour, components, layout. Anything unclear triggers a fresh image, not a guess.
4. Record the extracted design system in `analysis.json`, one entry per section with text, type, spacing, colour and provenance per image (generated, supplied, or detail). Planned sections live in `job.json`. Keep records and images at the top level of the job directory so the checker can judge them. Supplied images are recorded as supplied.
5. Implement to match. Copy layout logic, spacing rhythm, section order, text and image balance, type mood and component style. Anti-drift: do not simplify distinctive sections into generic rows or compress generous spacing. Resolution order for unclear details: visible language, layout logic, component family, mood, detail image, regenerate fresh, then the most faithful buildable version.

Hero rules: one strong opening scene, one focal point, one action, headline 1 to 3 lines, supporting copy concise, no pills, fake stats or badges on the first screen. One coherent visual world across images. Images must be buildable references, not vague artwork.

A reference, a token budget and a checker finding are three inputs. The builder records which won and why. Hard lines still win over a reference; taste budgets do not auto-win. Reference images are direction, not assets: nothing in them is copied into the deliverable without a licence check.

## Slop allowance

Eyebrow labels, uppercase tracked labels and decorative numbering become ALLOWED when the job record (`analysis.json` or the job log) names the devices, the source (reference images, supplied design, recorded direction, or owner order) and one line on what information each device carries, as `slopAllowance` with devices, source and note. Allowed findings print as ALLOWED with the reason, never deleted. Unrecorded devices stay findings with the waiver path open. No mode label is read.

## Checker contract

The image-first checker judges presence, count, cap and records, never visual fidelity. Declared route with missing records is FAIL for provenance gaps and CANNOT-CHECK for unreadable records. Fidelity stays judge-only: check by looking, desktop and mobile, and run the clarity questions from the images and the build before finalising.
