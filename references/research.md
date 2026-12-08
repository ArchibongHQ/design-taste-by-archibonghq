# Research corpus — Design Taste by ArchibongHQ (seeded, v2.0.0)

Seeded 7 Dec 2026 from `reference-research.md` (the rebuild's fresh research pass). This is the starting point for the §2 lookup, not a substitute: every job still does its own lookup for its own subject and records it in the job's research log, in this same format (verbatim URL + what transfers, one line per transfer).

Access honesty: where a source was paywalled or bot-walled, that is recorded. Never quote a like/appreciation count that was not openly readable. Dribbble per-shot like counts were not openly readable — none is quoted here. Behance counts below are appreciation counts as returned in search snippets; individual project pages were not opened.

## Apple product pages — scroll-driven storytelling

- A pinned scene is a tall parent (150–400 vh) + a sticky 100 vh stage; the scrollbar is the timeline, never a timer. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- Scrub with a canvas image sequence (100–200 WebP frames), never a scrubbed MP4. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- One idea per full-bleed section; the narrative arc is Reveal → Features → Details → Action. — https://github.com/deerpfy/adhub/blob/HEAD/docs/research/03-luxury-product-styling.md
- Light-first; dark is one purposeful moment, never the default. — https://github.com/davetrdbot/dave-ai/blob/HEAD/.claude/skills/apple-design-web/SKILL.md
- Motion IS the substance on a flagship page: continuous damped scroll-progress transforms are the #1 differentiator; a page with only static one-shot fades is a dead template. — https://github.com/davetrdbot/dave-ai/blob/HEAD/.claude/skills/apple-design-web/SKILL.md
- Cross-section theme morph (light ↔ dark) marks a change of chapter. — https://github.com/davetrdbot/dave-ai/blob/HEAD/.claude/skills/apple-design-web/SKILL.md
- Ambient float keeps the page breathing when scrolling stops. — https://github.com/davetrdbot/dave-ai/blob/HEAD/.claude/skills/apple-design-web/SKILL.md
- If the motion feels rushed, add scroll travel before adding frames. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- Scrub smoothing: GSAP `scrub: 0.5` catches up to the scrollbar over half a second and smooths jumpy mouse wheels. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- Smooth-scroll libraries (Lenis, Locomotive) are optional; native scrolling is often the better experience, and overriding it can make pages feel sluggish and harder to use. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- Reduced motion: show the final frame as a still, download only that one frame, remove the extra scroll height, never scrub; give the canvas a text alternative. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- Fast reverse scrolling is the real stress test, not a slow scroll down. — https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react

## Awwwards Site of the Day winners, 2026

- One continuous camera move per page, and the scene change IS the topic change (United Carriers, SOTD Sept 2026, Bearplus). — https://thebranx.com/blog/best-tech-startup-websites
- Show the physical work happening (container crane stacking boxes as you scroll) instead of describing the service (United Carriers). — https://thebranx.com/blog/best-tech-startup-websites
- Spectacle earns its place only inside a restrained palette (black/white + one accent) (United Carriers). — https://thebranx.com/blog/best-tech-startup-websites
- One pinned object carrying many chapters; the object stays, the copy changes (SharpLink, SOTD Aug 2026, Studio Freight). — https://thebranx.com/blog/best-tech-startup-websites
- Background lightness tracks argument concreteness (dark = promise, light = proof) (SharpLink). — https://thebranx.com/blog/best-tech-startup-websites
- Live numbers beat slogans — a working figure is more credible than one in a slide (SharpLink holdings card). — https://thebranx.com/blog/best-tech-startup-websites
- Show the product's point of view — the switch from photoreal footage to machine-vision wireframe explains what the AI does without a single diagram (Terminal Industries, SOTD Sept 2025; 2026 Webby nomination). — https://thebranx.com/blog/best-tech-startup-websites
- Emotion first, proof second — logo grid immediately after the cinematic intro, never before it (Terminal Industries). — https://thebranx.com/blog/best-tech-startup-websites
- A scroll effect that performs the claim (blur = focus) is worth more than a claim written in copy (Neutomni, SOTD + Developer Award, 13 Oct 2026). — https://www.digitalgravity.ae/blog/15-award-winning-landing-page-designs-in-june-2026/
- Earn the spectacle — the first three sections are deliberately ordinary so the later scenes land (Neutomni). — https://www.digitalgravity.ae/blog/15-award-winning-landing-page-designs-in-june-2026/
- The loader states the process — the first thing a visitor sees is how the work is done (LPAS, SOTD + Developer Award, 10 Oct 2026). — https://www.digitalgravity.ae/blog/15-award-winning-landing-page-designs-in-june-2026/
- One horizontal chapter (five panels) inside an otherwise vertical page, then a clean switch back to vertical (LPAS). — https://www.digitalgravity.ae/blog/15-award-winning-landing-page-designs-in-june-2026/
- Let the visitor do the job the product does — interaction as the demo, not a video of the demo (Heron AI, SOTD + Developer Award, 12 Oct 2026). — https://www.digitalgravity.ae/blog/15-award-winning-landing-page-designs-in-june-2026/
- Cross-winner patterns: the real thing in 3D (the product itself is the explanation); scroll as a film (pinned scenes, camera moves, text in sync — works when every scene carries an argument); huge type with a monospaced layer beside it; product shown as live data. — https://thebranx.com/blog/best-tech-startup-websites

## Dribbble — top shots, 2026 (Dribbble Select, "Best Shots of the Year")

- The product model is the homepage — interaction with the thing replaces explanation of the thing (CargoKite, Bearplus). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots
- Microinteractions guide movement; they never pull focus from the product (CargoKite). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots
- One feature per structured section, each led by a product visual, in the order a buyer decides (Smart Water Bottle, Dtail Studio). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots
- Every AI claim is paired with a concrete outcome (discovery, conversions) on the same screen (Reelup, Dstudio). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots
- On a brand-led page, the first screen is the brand — function waits below the fold (Elegant, Bato). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots
- Personalisation is a guided journey with decisions surfaced in order, not a form (Aura, six2eight). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots
- Motion and rhythm can carry the page's flow so copy blocks can shrink (Nexus). — https://dribbble.com/resources/agencies/web-development-companies-best-shots-of-the-year
- Operate-side contrast: density is controlled by hierarchy, not by decoration — and motion is absent from the praise entirely (Haulix Dashboard, Phenomenon Studio). — https://dribbble.com/resources/agencies/ultimate-dribbble-select-best-shots

## Behance — featured landing / brand work, 2026

Counts are appreciation counts from search snippets; individual project pages were not opened (sign-in wall).

- A data product's landing page earns the most appreciation when the data itself is the visual — the market, not a metaphor for it (Quantix, crypto market analysis, 1,574 appreciations, 19,372 views). — https://www.behance.net/search/projects/dark%20design%20landing%20page
- One product, one mood, full-bleed — luxury pages win on restraint and scale, not on section count (Trémoille, men's perfume, 578 appreciations, 11,104 views). — https://www.behance.net/search/projects/dark%20design%20landing%20page
- High-price offers lead with the asset in full colour and full frame; proof (location, scale) sits beside the image, not below it (Vellaro luxury real estate, 733 appreciations, 17,145 views). — https://www.behance.net/search/projects/lifestyle%20website%20design?locale=en_US
- Fintech landing pages that win are structured and calm — hierarchy and legibility over decoration (Financial Fintech Website Design, 622 appreciations, 17,089 views). — https://www.behance.net/search/assets/Fintech%20web%20design%20landing%20page
- A strong brand identity system (type, colour, motif) carried consistently across the page beats more sections (Kurogane gaming landing, 416 appreciations, 16,920 views). — https://www.behance.net/search/projects/dark%20design%20landing%20page

## Mobbin — mobile web / app flows

- On a landing page, length is not the defect — an unearned ask is (1,460-flow study, 986 apps; average onboarding 25 screens). — https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows
- Get to value fast — the first interactive moment within a minute of arrival. — https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows
- Every ask is preceded by a reason stated in plain language; permissions are asked exactly when needed, never upfront. — https://www.appetiteui.com/blog/mobile-onboarding-screen-patterns
- One question per screen; more than 3–4 choices on one screen can cut completion by up to 60%. — https://bloxks.app/blog/successful-app-onboarding-guide-2026
- Reward before you ask — let the visitor do something real before any account or payment ask. — https://bloxks.app/blog/successful-app-onboarding-guide-2026
- Always offer a visible way out (Skip / Maybe later); a flow with no exit reads as a trap. — https://www.appetiteui.com/blog/mobile-onboarding-screen-patterns
- A Persuade page must be built thumb-first — the scroll story is written for a phone, then scaled up. — https://www.digitalgravity.ae/blog/15-award-winning-landing-page-designs-in-june-2026/

## The bar this skill is judged against

- figma.com and x.ai as the bar for layout craft; the 327-site study behind "one section per screen" (hero alone on 78% of company sites) — carried from TasteSkill's `layout-v4.md` as the evidence base for the rule, which v1 kept as a rule and dropped as evidence (audit §3). The study itself was not re-read in the rebuild; the bar is recorded here so the next audit can verify it rather than inherit it.
