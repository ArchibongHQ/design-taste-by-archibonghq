# 04 Tokens and typography

One design system file is the source of truth, plus machine-readable tokens in JSON or CSS custom properties. Governance is stated: who owns tokens, how components are proposed, how the system is versioned. DESIGN.md is written from repository or URL evidence: trace evidence, decide what belongs, write, validate, report. Never promote accidental implementation patterns into design decisions. Do not modify product source while documenting it.

## Colour

Roles: primary, secondary, background, surface, error, text primary, text secondary. Dark values designed, light variant designed, never automatic inversion. Every pair computed to WCAG 2.1 AA in both themes. Glass checked against worst-case background. Token values resolve to literal values in shipped CSS.

One accent job: plain two-colour base at 85 to 90 percent of pixels, one vivid accent at 5 to 10 percent, reserved for primary action, selected state, focus and one highlighted plan. A premium micro-accent at 2 percent or less is allowed only quieter and text-labelled. Never two equal highlights. Text on the accent reaches 4.5 to 1. Keep a real brand colour; without one, take the accent from the world of the product. No house accent colour ships as a default in this skill; the accent comes from tokens or the job record.

Starting ramps, re-decided per project. Dark graphite: page #141415, card #19191B, raised #232325, primary text #EDEDED, secondary #A1A1A6. Dark warm: page #161513, card #1C1A18, raised #262421, primary #EFE9DE, secondary #AAA398. Dark ink: page #0B1120, card #111827, raised #1A1E28, primary #EEF0F5, secondary #A3A9B8. Light graphite: page #FAFAFA, card #FFFFFF, primary #171717, secondary #525252. Light warm: page #F7F4EE, card #FDFBF7, primary #1F1B16, secondary #5E554A. Muted text is for meta and captions only and stays near 4.5 to 1 on its surface.

## Typography

Chosen voice, never framework defaults left unchosen. Display face with character, contrasting body face, mono only where digits must line up: prices, codes, timestamps, short labels. Mono never sets a sentence. At most 2 families, at most 3 body sizes, a 4th only for a dense dashboard the brief requests and declares. Weights 400 and 500, 600 rare. Body measure 45 to 75ch. Display tracking around minus 0.01em to minus 0.03em first. Headline readable at 390px and 200 percent zoom, no clipped descenders. Text wrap balance only on short headings, pretty for body. Default solid headline colour; gradient-clipped headline only for a brand reason, worst stop passes contrast, solid fallback ships first. Variable fonts, weights cut, subset, wire bytes measured against a stated budget before publish. Licence checked before any font ships.

## Spacing, radius, icons, depth

Spacing on a 4px or 8px base: 4, 8, 16, 24, 32, 48, 64, 96. Space inside a group is smaller than space between groups. Radius collapsed to one scale: controls 8 to 10, cards 12 to 16, panels 14 to 20, nested radius inner equals outer minus padding, never below 4. Drift in radius, shadow and easing is a defect fixed in tokens, not per component. Accidental hand-typed values are bugs until named in tokens or removed. One icon family, one stroke width, 16 or 18px, text-role colour. Emoji is never an icon. Depth from layered cards and real shadows, not decorative blobs. Token ramps are designed for dark and light, with right-to-left checks where the product needs them.
