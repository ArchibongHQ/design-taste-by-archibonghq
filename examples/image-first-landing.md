# Worked example — an 8-section landing page run through the image-first route (Persuade)

**Mode:** Persuade. This example is a record of one run through SKILL.md
§2a: an 8-section landing page for a fictional product (Daymark, a
daily-planning app for shift workers), built image-first. It states what
was generated, what was extracted, what the build kept, and the one
anti-drift decision — it is a record of a run, not a template to copy.

## Direction (five lines)

- **Product:** A daily planner for shift workers, showing the day as one
  honest timeline instead of a list of tasks.
- **Character:** steady, plain-spoken, a little warm.
- **World:** a night-shift break room at 4 a.m. — lamplight, a paper
  roster on the wall, coffee going cold.
- **Moments:** (1) the hero timeline — the whole day as one horizontal
  line with the night shift lit; (2) the pricing card — one plan, no
  tiers, set like a roster.
- **Signature:** the shift line — a single horizontal rule with a lit
  segment for "on shift", used in the hero, the showcase and the footer.

## Variation picks (held across all eight images)

Theme: quiet neutral. Background: solid with depth. Type: Swiss
rational. Hero shape: asymmetric split. Section system: editorial
blocks. Signature components: card deck, UI panel stack, testimonial
wall, rhythm lines. Motion cues: scrub reveal, staggered float. The
picks went into the direction before any image was generated, and no
image was allowed to break them.

## The run — sections, images, extraction

Eight planned sections (`job.json`), eight section images, one detail
image. Every image was generated before any code; every image was
analysed against the fixed list before the build started.

| # | Section | Image | What was extracted | What the build kept |
|---|---|---|---|---|
| 1 | Hero | `hero.png` | Headline "Your whole day on one line." (2 lines, display sans, tight tracking); supporting copy 18 words; one action, "See your day", 48 tall, filled amber; timeline graphic, night segment lit, day segment muted; generous top padding, headline-to-copy one step, copy-to-button two steps. | The asymmetric split (copy left, timeline right), the lit night segment, the 2-line headline exactly as written. |
| 2 | Trust bar | `trust-bar.png` | Five short employer names in small caps, one line, muted ink, wide letter spacing; no logos, no numbers. | Names only, muted, one line — no invented logos, no fake counts. |
| 3 | Features | `features.png` | Three cards, 24 padding, 16 radius, one icon each (16 px, 1.5 stroke); card titles name the thing ("Shift swap", "Sleep window", "Handover notes"). | Card deck with the same padding and radius; titles kept verbatim. |
| 4 | Product showcase | `showcase.png` | The planner open on a phone frame, timeline mid-scroll; caption-free; the shift line repeated under the frame. | Phone frame at the same angle, shift line under it, no caption. |
| 5 | Benefits / use cases | `benefits.png` | Two use cases, editorial blocks, alternating sides; each with one plain sentence and one figure from the product ("3 fewer missed handovers"). | Alternating blocks kept; the figure kept only because it came from the product's own data, not invented. |
| 6 | Testimonials | `testimonials.png` | Three quotes, wall layout, name + role under each ("Mara, night nurse"); no stars, no ratings. | The wall, names and roles verbatim, no stars added. |
| 7 | Pricing | `pricing.png` | One plan, one price, roster-style card; no tier table, no "most popular" badge. | One card, one price, no badge invented to decorate it. |
| 8 | CTA | `cta.png` | Same headline shape as the hero, shorter ("Start tonight."); same button, same wording as the hero action. | The same action wording in nav, hero and close, per §4. |

Detail image: `detail-hero.png` — the hero headline was too small to
read in `hero.png`, so a fresh detail image of the headline block was
generated (provenance `detail`), not a crop of the hero image. The
analysis record lists all eight sections with text, type, spacing and
colour, and a provenance note per image (`generated` for the eight
section images, `detail` for the detail image).

## The anti-drift decision

The pricing image showed a single roster-style card. Halfway through
the build, the obvious move was to turn it into a three-tier table —
every landing page has one, and the layout would have been easier to
fill. That would have broken the reference: the single plan was the
product's argument (one price, no tiers), and the image's restraint was
the design. The decision, recorded in the analysis record: keep one
card, keep the roster styling, let the section be short. The page is
shorter for it, and it still feels like the same site as the images.

## What the gate said

`image-first.mjs`: 8 sections, 8 images, complete analysis record,
provenance on all 9 images — PASS. The token gate still applied on top:
the images' amber accent matched the house accent, so no waiver was
needed; the 4px spacing grid held (the images' generous padding mapped
to 32/48 steps, not invented values). `persuade.mjs` (hero visual,
offer CTA, invented claims), `motion.mjs` (reveals ≤300ms), `perf.mjs`
(image weight, font budget), plus the full seven gates. The gate output
is recorded in the job report; no delivery on `GATE: OPEN`.

## Clarity check (21 questions)

Answered from the images and the build before finalising: images
generated first (yes), all analysed (yes), text readable (yes — after
the detail image), enough images (yes — 8 + 1 detail), unclear sections
regenerated never cropped (yes), hierarchy obvious (yes), hero clean
(yes), type/spacing/buttons/colours extracted (yes), distinctive (yes —
the shift line survives a product-name swap test), free of AI tells
(yes — no fake stats, no pills), codable from images plus record (yes),
one visual world (yes), nested boxes removed (yes), first screen clean
on a small laptop (yes), pills/labels/fake microcopy reduced (yes),
same site as the images (yes), record complete per section (yes),
provenance on every image (yes). No "no" answers; nothing to refine.
