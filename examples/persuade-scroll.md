# Worked example — a Persuade page built on the scroll machinery (Persuade)

**Mode:** Persuade. This example states the decisions the skill drives for a flagship landing page built with SKILL.md §7b — the first Persuade example in the skill that actually uses scroll-driven motion instead of describing it in a mode the skill forbade.

## Direction (five lines)
- **Product:** One product, shown working, for a buyer who has to believe it before they buy it.
- **Character:** precise, cinematic, a little warm.
- **World:** a workshop bench in daylight — the real object, real materials, no metaphor.
- **Moments:** (1) the pinned canvas sequence — the product rotating open as you scroll; (2) the peak moment — the blur that performs "focus", leaving only the one thing that matters clear.
- **Signature:** the monospaced instrument layer beside the huge headline — live figures, set like a panel.

## Opening — the film
Narrative arc: Reveal (0–20%) → Features (20–70%) → Details (70–90%) → Action. Hero is 100 vh: one product, one tagline, one action. The hero is never text-only — the product sits in a real device frame, centred, at a slight angle so the edge shows.

## The pinned sequence (Act Two)
- One pinned scene: parent 300 vh, sticky 100 vh stage. The canvas sequence is 150 WebP frames at 1200 px wide, declared on the canvas as `data-frames="150" data-format="webp" data-travel-vh="3" data-still="frame-150.webp" data-scrub="0.5"`.
- Scroll down and it plays forward; scroll up and it plays in reverse, frame by frame. The scrollbar is the timeline, never a timer.
- One pinned object, many chapters: the product stays on screen while the copy beside it changes in discrete steps — one chapter per claim, never continuous copy.
- Travel is the speed control: if the motion feels rushed, raise `data-travel-vh` before adding frames.
- Parallax: background layer at 0.4×, product at 1.0×, transform-only (`translate3d`), never on text.

## The peak moment
At most two per page — this page has one: the blur-focus reveal. The section scrolls into a line of type; the blur covers everything except the words that carry the claim, and only those stay clear. The visual performs the claim; the copy does not repeat it. Declared with `data-peak` so the gate counts it (SC-PEAK).

## Theme morph
One theme change, at a section boundary, marking the change of argument: the page gets lighter as the arguments get more concrete (dark = promise, light = proof). Declared with `data-theme-morph`. Never mid-section.

## Proof
Live numbers beat slogans: the first proof is a working figure (a holdings-style card, a benchmark chart, a cost calculator) — a figure that looks live, not one in a slide. Emotion first, proof second: the logo grid arrives immediately after the cinematic intro, never before it.

## Reduced motion (full alternative)
With `prefers-reduced-motion: reduce`: the sequence shows `frame-150.webp` as a still, downloads only that one frame, removes the extra scroll height, never scrubs; the canvas carries a text alternative describing the product; all reveals render in their final state instantly. Declared with `data-still` so the gate checks it (SC-REDUCED).

## Performance
Frame-sequence payload ≤ 2 MB; no frame wider than 1200 px desktop / 800 px mobile; LCP ≤ 2.5 s measured in a real browser; zero external requests; 60 fps during scrub on a mid-range phone, tested with fast reverse scroll in both directions. A loader, if any, resolves within 2 s and can be skipped.

## Gates applied
`scroll.mjs` (SC-SCENE, SC-SCRUB, SC-TRAVEL, SC-SMOOTH, SC-PARALLAX, SC-PEAK, SC-THEME, SC-REDUCED), `persuade.mjs` (hero visual, offer CTA, FAQ coverage, invented claims), `motion.mjs` (reveals ≤300ms, M-REVEAL), `perf.mjs` (image weight, font budget), plus the full seven gates. The gate output is recorded in the job report; no delivery on `GATE: OPEN`.
