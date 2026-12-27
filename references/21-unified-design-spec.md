# 21 Unified design spec

One consistent spec for spacing, grid, typography, responsive behaviour, targets, contrast, colour roles, states, focus, radius, elevation, icons, motion and density. Added in version 3.1.0, 27 Dec 2026. The owner decision behind this file, 27 Dec 2026: pull spacing, grid, typography and responsive rules from the acquired design systems into one consistent spec, do not mix spacing scales, use Apple Human Interface Guidelines as the base, prioritise usability and accessibility, and use real design rules with numbers because vague adjectives do not work.

The machine-readable twin of this spec is `tokens.json` at the skill root. It carries the same named values as data, with the source system per group and provisional values marked, and a test fails if this file and that file disagree. Validate a project CSS file or token JSON file against it with `scripts/validate-tokens.mjs`.

Per-system provenance summary lives in `references/provenance.md`, in the section headed Design systems acquired 27 Dec 2026. That placement is the recorded choice for this release. The sources and licence table below stays in this file so the rule and its licence limit are read together.

## How to read this spec

Every rule gives four things: the value, where it applies, the source system it came from, and the conflict it resolves with the reason for the choice. A value marked house decision was decided here because the sources disagreed or stayed silent, and it must not be credited to a source system. A value marked provisional rests on a secondary source or a search snippet, and it must not become a hard checker rule until it is rechecked on an official page. Owner decisions already recorded in Design Taste win every conflict, and each place where that happens says so in plain words.

Posture names in this spec are descriptive only. Persuade means a page that sells or converts. Operate means a dashboard, tool or table where a person does work. Read means a document, report or explainer. Experience means a portfolio, story or brand piece. A posture sets density and emphasis. A posture never blocks a technique, never reroutes a task, and never sets a motion ceiling.

Token names in this spec start with the prefix dt, short for Design Taste, so a token from this spec can be told apart from a token copied from another system at a glance. Contrast floors refer to WCAG, the Web Content Accessibility Guidelines, at level AA, the middle conformance level and the legal baseline in most places.

Units: values are CSS pixels unless a rule says rem, percent or characters. One rem equals 16 pixels at the default root size. Type sizes are set in rem in code so browser zoom and reader font settings still work. Spacing tokens may be set in rem or pixels, and the pixel value in the table is the value at the default root size.

## Sources and licence notes

This spec uses its own token names and its own wording throughout. No guideline prose, image, font, icon or brand identity is copied from any source. A source system is credited beside each rule so a reader can check the number, and credit is not a claim that the source endorses this spec.

| System | What was taken | Licence position recorded at acquisition |
| --- | --- | --- |
| Apple Human Interface Guidelines | The base for usability and accessibility: target size, contrast floors, text enlargement, minimum text size, control padding, safe areas, reduced motion behaviour and material layering. Apple publishes no named spacing scale, no web grid and no motion duration table on the pages read, so those numbers come from other systems or from house decisions and are never credited to Apple. | No licence for reuse of guideline text, images, fonts or icons was found. Facts and numbers are restated in new words with a source address in the extract. Nothing Apple branded ships. |
| Microsoft Fluent 2 | The 4 pixel base unit and spacing ramp shape, the two layer token model, the compact 14 pixel body size, the 44 pixel web target, the 12 column grid reasoning and the shadow ramp shape. | No licence statement for the guideline site text was found. The code repository is reported as MIT with separate font and icon asset terms. Numbers are restated with credit. No Microsoft colour, font, icon or identity ships. |
| Ant Design | The 24 column subdivision for dense dashboards, gutter arithmetic, vertical spacing formats, control heights as density evidence, tabular figures and exit motion running faster than entry. | Organisation projects are MIT licensed. Brand identity is not included in that licence. Numbers are restated with credit and the MIT notice duty applies only if code is ever copied, which this spec does not do. |
| Google Material 3 | Window size behaviour and pane counts, fixed pane widths, state layer opacities, the 48 pixel preferred target, density steps of 4 pixels, colour roles in intended pairs and the 40 to 60 character line guidance for interface text. | The get started page states that content, guidelines, imagery and resources are available under Apache 2.0 or CC BY 4.0, without saying which part each licence covers. This spec restates numbers with credit and copies no prose, imagery, icons or brand marks. |
| Atlassian Design System | Numbers and method only: spacing range thinking, fixed wide and fixed narrow container widths, focus ring offset and radius arithmetic, motion duration ladder shape, easing roles and token pairing discipline. Token names, values as a shipped theme, assets and identity are not taken. | The design system licence limits use to products that work with or integrate with Atlassian software, and it bars modification, derivative works and distribution outside that use. That restriction is why this spec takes numbers and method only, under its own names, and ships no Atlassian theme. |
| IBM Carbon | The merged single spacing scale precedent, productive and expressive body sizes, table row heights, icon and type pairing, layering by surface tone and motion duration shape. | The code licence position was read from a secondary summary, not from an official page in this pass, so it is provisional: code packages reported as Apache 2.0, no right to IBM trade names or trademarks, and the typeface under a separate open font licence with a reserved name. This spec restates numbers with credit and ships no IBM name, logo or font. |
| Rome at rome.ai | Nothing. The site is a stealth artificial intelligence lab, formerly a trucking load board, and it publishes no spacing tokens, grid rules, type scale, colour tokens or motion rules. It is excluded from this spec with that evidence recorded. If a different Rome product was meant, it needs its own acquisition pass under its correct address before any rule is taken from it. | No design material is published, so there is nothing to license, copy or adapt. |

Evidence for every number in this spec sits in the seven extract files acquired on 27 Dec 2026, one per system, each with page addresses and a licence note. The extract paths are listed at the end of this file.

## 1. One spacing scale

### The decision

There is one spacing scale. The base unit is 4 pixels. The 8 pixel rhythm that most systems describe is a subset of this scale, not a second scale. Token names carry the value, so the name and the number can never drift apart.

| Token | Value | Rem | Job |
| --- | ---: | ---: | --- |
| `--dt-space-0` | 0px | 0 | No space, joined parts, full bleed inside a container |
| `--dt-space-2` | 2px | 0.125 | Micro spacing: icon optical nudge, badge padding, hairline separation |
| `--dt-space-4` | 4px | 0.25 | Micro spacing: gap between an icon and its label at small size, chip inner gap |
| `--dt-space-6` | 6px | 0.375 | Micro spacing: padding inside a small badge or tag, gap in a tight button group |
| `--dt-space-8` | 8px | 0.5 | Component spacing: icon to label gap, small control padding, dense cell padding |
| `--dt-space-12` | 12px | 0.75 | Component spacing: control side padding at compact size, card inner gap, table cell padding |
| `--dt-space-16` | 16px | 1 | Component spacing: standard control side padding, card padding, page margin at compact width |
| `--dt-space-20` | 20px | 1.25 | Component spacing: large control side padding, gap between a large icon or avatar and its text |
| `--dt-space-24` | 24px | 1.5 | Layout rhythm: gap between groups, card padding at large size, pane spacer, gutter at wide widths |
| `--dt-space-32` | 32px | 2 | Layout rhythm: section inner gap, page margin at large width, gap between major groups |
| `--dt-space-40` | 40px | 2.5 | Layout rhythm: section padding at compact width |
| `--dt-space-48` | 48px | 3 | Layout rhythm: section padding, gap between page regions |
| `--dt-space-64` | 64px | 4 | Layout rhythm: large section separation |
| `--dt-space-80` | 80px | 5 | Layout rhythm: hero and page top separation at wide widths |
| `--dt-space-96` | 96px | 6 | Layout rhythm: largest section separation on Persuade and Experience pages |

Source systems: Fluent 2 publishes a 4 pixel base unit with steps that include 2, 6 and 10 as special steps. Atlassian publishes an 8 pixel base with 2, 4 and 6 sub steps and a ladder of 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64 and 80. Material 3 publishes an 8 pixel base with 2, 4, 6, 10 and 14 nested steps and a ladder up to 72. Carbon publishes one merged scale of 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96 and 160. Ant Design layout guidance speaks in multiples of 8 with 8, 16 and 24 as named vertical formats, while its token layer runs on a 4 pixel unit. Apple publishes no named spacing scale.

Conflict resolved: five systems describe the same ground with different base units. The ladder above is the shared ground. Every step in it appears in at least two systems, and the existing Design Taste spacing steps of 4, 8, 16, 24, 32, 48, 64 and 96 are a subset of it, so adopting this scale breaks nothing already shipped and only adds the micro steps that were missing. The 96 step comes from Carbon and from existing Design Taste practice. Steps of 10, 14, 28, 36, 52, 56 and 72 are rejected. They sit between two kept steps, they force a coin toss at every use, and no job in this spec needs them. A 10 pixel icon padding need is met by the optical adjustment exception below, declared in the open, instead of by a permanent extra step.

### Layout rhythm against component micro spacing

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Layout rhythm steps are multiples of 8: 8, 16, 24, 32, 40, 48, 64, 80 and 96 | Page margins, gutters, section padding, card padding, gaps between groups and regions | Ant Design vertical formats of 8, 16 and 24 and its rule that vertical gaps run 8 plus 8 times n. Atlassian large range of 32 to 80 for layout. Carbon merged scale. | Ant Design and Atlassian both anchor layout to multiples of 8. Keeping layout on multiples of 8 preserves that rhythm inside the one scale, so the 8 pixel habit survives without a second scale existing. |
| Micro steps are 2, 4 and 6, and component steps are 8, 12, 16, 20 and 24 | Padding inside components, gaps inside a group, icon to label gaps, cell padding | Fluent 2 special steps of 2 and 6. Atlassian small range of 0 to 8 for compact parts and medium range of 12 to 24 for larger parts. Material nested steps of 2, 4 and 6. | Systems that claim an 8 pixel base still publish 2, 4 and 6 for work inside components. Naming the ranges stops a builder from using a micro step for section padding or a layout step inside a badge. |
| Space inside a group is smaller than space between groups, and the gap between groups is at least twice the gap inside a group, with 24 pixels as the default group separation before any divider line is considered | Every page and component | Existing Design Taste layout rule, kept. Fluent 2, Atlassian and Carbon all state that close items read as related and wider gaps weaken the link. | The owner rule already in Design Taste wins. The acquired systems agree with it, so nothing changes except that the numbers now sit on named tokens. |
| Off scale values are banned | All margin, padding and gap values in shipped CSS | Carbon states that values outside the scale are rare exceptions. Atlassian states that a space token replaces a raw pixel or rem value. | A scale with silent exceptions is two scales. The ban is what makes the one scale real and checkable. |
| Named exceptions to the ban: a 1 pixel border or divider, a focus ring of 2 pixels with a 2 pixel offset, a declared optical adjustment of at most 2 pixels with the reason written beside it in code, and percentage widths used to divide a page or set a minimum or maximum width | Borders, dividers, focus rings, icon optical alignment, fluid column shares | Carbon allows percentages for dividing a page and for minimum and maximum widths. Atlassian allows optical adjustment when visual weight makes standard spacing look unbalanced. Border and focus values are set in section 7 of this spec. | Each exception is a different kind of measurement from spacing, so none of them reopens the scale. An optical adjustment without a written reason is an off scale value and fails review. |
| Negative space uses the same ladder with a negative sign, at most minus 32, and only to break out of container padding or to overlap by design, declared in code | Bleed elements, overlapping badges and avatars | Atlassian negative steps from minus 2 to minus 32 for breaking out of container padding or for overlap, taken as numbers and method only. | One ladder in both directions keeps the scale single. The minus 32 cap stops negative margins from becoming a layout system of their own. |
| Spacing tokens do not change value with screen size. At a breakpoint a layout may jump one or more steps, for example section padding from 48 at large width to 32 at compact width | Responsive layouts | Carbon states that tokens keep their value and a designer jumps steps at a breakpoint. | Changing token values per breakpoint would hide two scales inside one name. Jumping steps keeps every value visible in the markup. |
| A stack or cluster layout owns the gap between its items. Components do not carry their own outer margins | Lists, card groups, button groups, form fields | Carbon stack layout applies the scale as equal gaps so components carry no margins of their own. | Margins on components collapse, double up and drift off scale. One owner per gap keeps the rhythm measurable. |

## 2. One type scale

### The decision

There is one type scale with named roles. Body size differs by job, not by brand: long reading text is larger, dense work text is smaller, and both sit on the same ladder. At most three body sizes appear on one surface, and a fourth is allowed only on a dense Operate surface that the brief requests and declares. That limit is the existing Design Taste rule, kept.

| Token | Size and line height | Weight | Job |
| --- | --- | --- | --- |
| `--dt-text-micro` | 11px / 16px | 500 | Non essential metadata only: timestamps, counts, badge text. Never instructions, errors, labels or body copy |
| `--dt-text-caption` | 12px / 16px | 400, or 500 for a label | Captions, helper text, field labels, table secondary text, legal copy |
| `--dt-text-operate` | 14px / 20px | 400 | Operate body text: dashboards, tables, forms, toolbars, menus |
| `--dt-text-operate-compact` | 14px / 18px | 400 | Short Operate text of four lines or fewer inside a component or table cell |
| `--dt-text-ui` | 16px / 24px | 400 | Default interface body text, Persuade body text, form input text, button text at large size |
| `--dt-text-read` | 17px / 26px | 400 | Read body text: articles, reports, explainers and any long passage a person reads start to finish |
| `--dt-text-title-small` | 16px / 24px | 600 | Card titles and component headings |
| `--dt-text-title` | 20px / 28px | 600 | Subsection headings, modal titles, large component headings |
| `--dt-text-heading-small` | 24px / 32px | 600 | Section headings |
| `--dt-text-heading` | 28px / 36px | 600 | Page headings at compact width, large section headings |
| `--dt-text-heading-large` | 32px / 40px | 700 | Page headings at expanded width and wider |
| `--dt-text-display-small` | 40px / 48px | 700 | Hero headings at compact width |
| `--dt-text-display` | 48px / 56px | 700 | Hero headings at medium width |
| `--dt-text-display-large` | 64px / 72px | 700 | Hero headings at expanded width and wider, Persuade and Experience only |
| `--dt-text-code` | 13px / 20px | 400 | Inline code and code blocks, in the mono face |
| `--dt-text-metric` | 28px / 32px | 700 | Large numbers on Operate surfaces, with tabular figures |

Source systems: Apple sets a default size of 17 points and a minimum of 11 points on its touch platforms, with body leading of 22 points at the default size. Fluent 2 sets web body text at 14 pixels on a 20 pixel line, with captions at 10 and 12 pixels. Ant Design sets a base of 14 pixels on a 22 pixel line. Atlassian sets long form body text at 16 pixels on a 24 pixel line, component body text at 14 on 20, and small body text at 12 on 16. Carbon sets productive body text at 14 on 20, productive compact text at 14 on 18, and expressive body text at 16 on 24. Material 3 role sizes of 16 on 24 for body large and 14 on 20 for body medium are secondary sourced, so they support the choice but do not carry it.

Conflicts resolved, with reasons:

1. Read body size. Apple says 17, Atlassian and Carbon say 16 for long form, and the web systems cluster at 16. Apple is the base system for this spec and reading comfort is the job, so Read body text is 17 pixels. The line height is a house decision of 26 pixels: Apple leading of 22 is tight for long web passages, the 1.5 ratio that Atlassian, Carbon and Material use at 16 pixels gives 25.5 at 17 pixels, and 26 is that value rounded to a whole pixel. Interface body text stays at 16 pixels, which also satisfies the existing Design Taste rule that form input text is at least 16 pixels so phones do not zoom on focus.
2. Operate body size. Fluent 2, Atlassian and Carbon agree on 14 pixels on a 20 pixel line. Ant Design pairs 14 with a 22 pixel line. The 20 pixel line wins because three systems agree on it and because 20 sits on the spacing scale, so table rows and form fields align to the same rhythm. Ant Design line height of size plus 8 is recorded as the losing option, not blended in.
3. Minimum size floor. Apple sets an 11 point minimum. Fluent 2 captions go down to 10 pixels. The Apple floor wins because Apple is the base and because 10 pixel text fails reading comfort: no text on any surface is smaller than 11 pixels, essential text is never smaller than 12 pixels, and 11 pixel text carries non essential metadata only. The Fluent 2 caption 2 size of 10 pixels is rejected.
4. Heading ladder. The ladder uses sizes that appear across systems: 20, 24, 28 and 32 appear in Atlassian, Carbon and Fluent 2 heading sets, and 40, 48 and 64 extend the same ladder for display use. The Ant Design heading ladder of 38, 30, 24, 20, 16, 14 and 12 is secondary sourced and its 38 and 30 steps sit between kept steps, so it is not adopted. The Material display sizes are secondary sourced, so no Material display number is a hard rule here.
5. Code size. Atlassian sets code at 12 pixels and Carbon sets productive code at 12 and expressive code at 14. The house value is 13 pixels on a 20 pixel line, between the two, because mono faces read smaller than text faces at the same size and because 13 keeps code blocks on the 20 pixel line rhythm of Operate text. This is a house decision.

### Type rules

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| At most 2 type families on a surface, one display or heading voice and one body voice, with a mono face only where digits must line up | Every surface | Existing Design Taste rule, kept. Apple states that mixing many faces hides hierarchy. Ant Design keeps chosen sizes to between 3 and 5 types outside display pages. | Owner rule wins and the systems agree. A third family needs a written reason in the job record. |
| At most 5 type sizes from the ladder on one surface outside display headings, and at most 3 body sizes | Every surface | Ant Design restraint of 3 to 5 sizes. Existing Design Taste body size limit, kept. | A ladder is a menu, not a shopping list. The cap is what keeps hierarchy readable. |
| Weights are 400 for body, 500 for labels and text beside icons, 600 for headings up to 28 pixels and for emphasis, and 700 for headings at 32 pixels and larger and for metrics. Weights below 400 are banned below 32 pixels and allowed only as a display choice at 32 pixels and larger. Weight 800 and heavier needs a written brand reason | Every surface | Apple prefers regular, medium, semibold and bold and warns against light weights at small sizes. Atlassian weights are 400, 500, 600 and 700, with medium as the weight that aligns with icon stroke. Carbon recommends 300, 400 and 600. Ant Design uses 400 and 500 with 600 for bold words. | Carbon light weight at 300 conflicts with the Apple warning. Apple wins as base: light weight never carries body or interface text. The earlier Design Taste practice of 400 and 500 with 600 rare is widened to a stated ladder because headings need a rule, not a habit. |
| Line height ratios: Read text about 1.53, interface and Operate body text 1.5 and about 1.43, headings 1.25 to 1.4, display text about 1.12 to 1.2 | Every surface | Atlassian heading line height about 1.2 and body about 1.5, rounded to a multiple of 4. Carbon body ratios of 1.5 expressive and about 1.43 productive. Apple body ratio of about 1.29. | Apple tight leading suits app rows, not long web reading. The looser web ratios win for Read and interface text, and heading ratios tighten as size grows, which every system does. |
| Line length: Read passages target 65 characters per line and stay inside 55 to 75 characters. Interface text blocks stay inside 40 to 60 characters. No line of body text exceeds 80 characters at any width | Read and interface text | Atlassian ideal line length of 60 to 80 characters for English. Material guidance to hold 40 to 60 characters across breakpoints. The earlier Design Taste body measure of 45 to 75 characters, kept and narrowed. | The three ranges overlap between 55 and 75 for reading. Material 40 to 60 is kept for interface blocks where text sits beside controls. The 80 character cap is the Atlassian top end and stops fixed wide containers from producing unreadable lines. |
| Numbers that line up in columns use tabular figures. Prices, codes, timestamps and metrics use tabular figures or the mono face. Mono never sets a sentence | Tables, metrics, prices, codes | Ant Design recommends tabular figures where numbers line up. Existing Design Taste mono rule, kept. | Proportional digits make columns wobble and totals hard to compare. The rule is measurable in computed style. |
| Letter spacing: body text 0, caption and label text plus 0.01em, uppercase labels plus 0.04em, display headings minus 0.01em to minus 0.03em. One letter spacing value at every size is banned | Every surface | Apple tracking is positive at small sizes, zero near 12 points and negative through middle sizes. Carbon label tracking of 0.32 pixels at 12 pixels is about 0.027em. Existing Design Taste display tracking range, kept. | Tracking that helps a caption hurts a headline. The size dependent rule replaces any single global value. |
| Sentence case for headings, buttons and labels. All caps only for acronyms and short tracked eyebrow labels that carry information | Copy on every surface | Fluent 2 sentence case rule. Atlassian avoids all caps except acronyms. | All caps text reads slower and localises badly. Eyebrow labels stay under the existing Design Taste slop allowance rule. |
| One h1 per page. Heading levels descend in order without skipping. A heading is never smaller than the body text it heads. Heading size steps down by one ladder step per level in the same region | Every page | Atlassian heading order rules and its rule against headings smaller than body size. Existing Design Taste accessibility rule, kept. | Visual size and document order must agree, or screen reader navigation and visual scanning tell different stories. |
| Text enlarges to at least 200 percent without loss of content or function, and layout reflows without horizontal scrolling at 320 pixels wide | Every surface | Apple text enlargement of at least 200 percent. Fluent 2 reflow at zoom up to 400 percent down to a 320 pixel breakpoint and text zoom to 200 percent without clipping. Existing Design Taste zoom and overflow rules, kept. | This is the Apple base applied to the web. A layout that clips at 200 percent fails even if it looks right at 100 percent. |
| Truncation needs a way to read the full text: expansion, a tooltip that works by keyboard and touch, or a detail view. Silent truncation of names, errors and instructions is banned | Tables, cards, lists | Atlassian never truncate without another way to read the full text. Apple keeps truncation to a minimum at large text sizes. | Truncated essential text is missing content with extra steps. |
| Long text is left aligned in left to right languages and right aligned in right to left languages. Centred text is for short headings, empty states and single actions only, never for passages | Every surface | Fluent 2 alignment rules. Carbon body text left aligned. | Centred passages break the return sweep of the eye at every line. |


## 3. One grid

### The decision

The page grid is 12 columns at expanded width and wider, 8 columns at medium width and 4 columns at compact width. Inside an Operate dashboard at large width and wider, each of the 12 columns may split in half to give 24 half columns for widget placement. The 24 half column subdivision is a dashboard tool, not a second page grid.

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Base grid is 12 columns | Page shell, Persuade, Read, Experience and standard Operate layouts at expanded width and wider | Fluent 2 states that 12 columns divide cleanly into halves, thirds, fourths and sixths. Atlassian desktop grid is 12 columns, taken as method. Ant Design builds its 24 on the older 12 column idea. | Carbon 16 columns is rejected as the base because 16 does not divide into thirds, and thirds are the most common editorial and card split. Carbon 16 stays recorded as the losing option for data dense shells, and a project that truly needs 16 must record that as a written deviation, not mix 12 and 16 on one page. |
| Column counts by band: 4 at compact, 8 at medium, 12 at expanded, large and extra-large | Every page | Material column counts are secondary sourced and disagree at expanded width, 8 against 12. Carbon columns double from 4 to 8 to 16. Atlassian columns are 2, then 6, then 12, taken as method. | The 4, 8, 12 counts are a house decision built from the shared pattern that column count grows with width. Atlassian 2 columns at phone width is rejected as too coarse for card layouts, and Carbon 16 is rejected for the thirds reason above. Because the Material counts are secondary, this rule is credited as house, not as Material. |
| The 24 half column subdivision applies only inside the content area of an Operate dashboard at large width and wider. A span in half columns is twice the span in base columns, so half spans stay even unless a widget truly needs a quarter width. At most 4 widget boxes sit across a row by default, and 1 at minimum | Operate dashboards, data dense tools | Ant Design divides the design area into 24 sections for business screens that store a lot of information, suggests four boxes across at most, and warns against following the grid rigidly. | Ant Design density is real and useful, and making 24 the page grid everywhere would invite fussy alignment on marketing and reading pages. Fencing the subdivision to dashboards keeps one page grid and one named tool inside it. |
| Only top level containers align to the grid: cards, images, text blocks, tables and forms. Buttons, icons and content inside a container use spacing tokens. Overlays sit outside the grid | Every page | Atlassian grid method: small elements do not align to the grid, only the top level container aligns, and overlays sit outside the grid. Taken as method only. | Forcing every button onto a column produces stretched controls and broken padding. The container aligns, the inside breathes on tokens. |
| Content spans whole columns. A row whose spans add up past the column count wraps the overflowing item to a new line as a whole. Offsets move by whole columns | Every grid row | Ant Design span, offset and wrap behaviour. | Whole column arithmetic is what makes the grid checkable. Half column offsets outside the dashboard subdivision are off grid values. |
| Gutter and margin by band: compact margin 16 and gutter 16. Medium margin 24 and gutter 16. Expanded margin 24 and gutter 24. Large margin 32 and gutter 24. Extra-large margin 32 and gutter 24, with the container cap centring the content so side space grows past 32 on very wide screens | Every page | Material margins of 24 and pane spacer of 24 at expanded width and wider are official. Atlassian gutters of 12 then 16 and margins of 16 then 32 are method. Carbon column padding of 16 gives a 32 gutter between boxes. Ant Design recommended gutters run 16, 24, 32 and upward. Apple layout margins of 16 compact and 20 regular are snippet sourced and provisional. | Gutter values below 16 crowd cards at phone width, and the Carbon 32 gutter wastes dashboard width. The chosen gutters are spacing tokens, they grow once at expanded width, and the compact margin of 16 honours the Apple starting point without resting a hard rule on a snippet. |
| Fixed wide container maximum is 1296 pixels including margins, centred. It is the default for Persuade pages, directories, search results and standard Operate screens | Page container | Atlassian fixed wide maximum of 1296 including margins, taken as a number and method only. Ant Design works to a 1440 canvas with a 1168 content area in its example. Carbon widest breakpoint of 1584 acts as a practical maximum in older pages, secondary sourced. | A cap stops lines and card rows from stretching past readability on wide monitors. 1296 inside a 1440 proof width leaves honest side space and matches the strongest stated default. The Carbon 1584 figure is secondary and wider than reading or scanning comfort, so it loses. |
| Fixed narrow container maximum is 864 pixels including margins, centred. It is for Read pages: articles, documentation, reports and long form explainers. The prose measure inside it still obeys the character limits in section 2 | Read pages | Atlassian fixed narrow maximum of 864 including margins for long form reading, taken as a number and method only. | The container cap and the character cap do different jobs. The container bounds the page, the measure bounds the line, and both are needed because 864 pixels of 17 pixel text is wider than 75 characters. |
| Fluid layout with no container maximum is a named exception, allowed only where content expands sideways with no natural maximum: kanban boards, whiteboards, maps, canvases and full bleed data grids. The exception is declared in the job record, and text measure and target rules still apply inside it | Named Operate surfaces only | Atlassian fluid grid warning, taken as method: fluid only where content has no natural maximum, used sparingly because lines grow too long and relationships break down. | Fluid by default is how wide screens produce unreadable pages. Naming the exception keeps the cap as the rule. |
| When the available width is smaller than the container maximum, the fixed container behaves as fluid and fills the width inside the margins | Every page below the cap | Atlassian fixed grid behaviour, taken as method. | One container rule covers phone to desktop with no special case. |
| Safe areas: interactive content and text stay inside device safe area insets, backgrounds may extend to the edges, and fixed bars pad for the insets with CSS safe area environment values | Phones, tablets, installed web apps | Apple safe area guidance, snippet sourced for the layout page and therefore provisional as an Apple citation. Existing Design Taste mobile rule on safe areas, kept. | The rule stands on existing Design Taste practice and on platform behaviour, not on the snippet. The Apple citation stays provisional until the layout page is rechecked. |
| Box aspect ratios come from a short list: 1 to 1, 2 to 1, 2 to 3, 3 to 2, 4 to 3 and 16 to 9. Height follows the ratio or the spacing scale, never a hand typed pixel height | Media, tiles, cards | Carbon approved aspect ratios. | A short ratio list stops every card inventing its own shape. A ratio outside the list needs a written reason. |

## 4. One breakpoint set with window size behaviour

### The decision

Breakpoints follow the available window width, never a named device, because the same device changes band when it rotates, folds or shares the screen. There are five bands. Proof widths already used in Design Taste map onto the bands without moving: 390 sits in compact, 768 sits in medium and 1440 sits in large.

| Band | Window width | Columns | Margin and gutter | Panes | Navigation |
| --- | --- | ---: | --- | --- | --- |
| Compact | 320 to 599px | 4 | Margin 16, gutter 16 | 1 pane | Bottom navigation bar with 3 to 5 destinations, or a top bar. No sidebar |
| Medium | 600 to 839px | 8 | Margin 24, gutter 16 | 1 pane by default, 2 panes allowed for low density content with clear actions | Navigation bar, top bar or collapsed rail |
| Expanded | 840 to 1199px | 12 | Margin 24, gutter 24 | 2 panes by default, 1 allowed | Rail or sidebar |
| Large | 1200 to 1599px | 12, with the 24 half column dashboard subdivision | Margin 32, gutter 24 | 2 panes | Sidebar |
| Extra-large | 1600px and wider | 12, with the 24 half column dashboard subdivision | Margin 32, gutter 24, container capped and centred | 2 panes by default, 3 allowed | Sidebar, with an optional third pane such as a detail or inspector panel |

Source systems: Material 3 window bands are compact under 600, medium 600 to 839, expanded 840 to 1199, large 1200 to 1599 and extra-large 1600 and wider, with pane counts of 1, then 1 or 2, then 2, then 2, then 2 or 3, and a rule of at most 3 panes with at least one flexible pane. Fluent 2 bands start at 320, 480, 640, 1024, 1366 and 1920. Atlassian bands start at 320, 480, 768, 1024, 1440 and 1768, based on viewport width rather than content area width. Carbon bands start at 320, 672, 1056, 1312 and 1584. Ant Design thresholds of 576, 768, 992, 1200, 1600 and 1920 are secondary sourced. Apple designs for compact and regular size classes rather than named devices, snippet sourced for the layout page.

Conflicts resolved, with reasons:

1. One set wins. The Material bands win because they are the only set that ships with pane behaviour, fixed pane widths and navigation guidance attached to each band, and because designing for window width rather than device matches the Apple size class spirit. Fluent 2, Atlassian and Carbon bands are recorded as losing options. Ant Design thresholds are secondary sourced, so they cannot carry a hard rule.
2. Proof widths keep their meaning. Design Taste already proves work at 390, 768 and 1440, and slow and cold proof runs at 390 and 1440. Under this set, 390 proves compact, 768 proves medium and 1440 proves large. The 768 proof no longer claims to be a tablet breakpoint edge. It proves the middle of the medium band, which is where two pane temptation and navigation switching mistakes show up. No proof width moves, so past evidence stays comparable.
3. The 320 floor stands. Fluent 2, Atlassian and Carbon all start at 320, and existing Design Taste rules ban horizontal overflow at 320 and 390. Layouts must reflow without horizontal scrolling at 320 pixels, which also covers 400 percent zoom on a 1280 pixel window.
4. Breakpoints read the viewport, not the content area. Showing or hiding a sidebar does not change the band. That is the Atlassian method, and it stops layout loops where a panel opening triggers the band that closes it.

### Window size behaviour rules

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| At most 3 visible panes, and at least one pane is flexible so its width grows and shrinks with the window | App shells, dashboards, list and detail layouts | Material pane rules | More panes than three turns a window into a filing cabinet. The flexible pane is what absorbs resizing. |
| A fixed pane is 360 pixels wide at expanded width and 412 pixels wide at large and extra-large width. A side sheet used as an overlay third pane is at most 400 pixels wide | Split layouts, side sheets | Material fixed pane widths of 360 and 412, and a side sheet maximum of 400 | The 412 fixed pane and the 400 side sheet look like a conflict and are not: one is a permanent pane, the other is a temporary overlay, so each keeps its own number and its own job. |
| The spacer between panes is 24 pixels, and in a split layout each pane takes 50 percent of the window by default. With a navigation rail present, navigation plus the first pane together take 50 percent | Split layouts | Material pane spacer and split rules | A stated default split stops every product inventing a ratio. A different ratio needs a content reason recorded in the job record. |
| Resizable panes snap to 360, to 412, or to the centred split | Draggable split layouts at expanded width and wider | Material snap widths | Snap points keep dragged layouts on the same numbers as fixed layouts. |
| When a window crosses a band, each element is revealed, divided, resized, repositioned or swapped for an equivalent that does the same job. A bottom navigation bar at compact width may become a rail at medium width and wider | Responsive behaviour | Material breakpoint crossing rules. Fluent 2 names reposition, resize, reflow, show or hide and re-architect. | The two lists describe the same moves. The Material list wins because it adds the rule that a swapped element must do the same job, which stops features vanishing at phone width. |
| A navigation bar holds 3 to 5 destinations, each with an icon and a text label of one or two words. Labels are never removed, wrapped, truncated or shrunk to fit. A navigation bar is not used for fewer than 3 destinations, more than 5, or on desktop layouts | Compact and medium navigation | Material navigation bar guidance. Apple tab bar guidance: navigation between top level sections, not actions, a label on every tab, and a default list of five or fewer tabs | Apple and Material agree on labelled destinations with a five item ceiling. Icon only navigation at phone width is banned by both, so it is banned here. |
| One primary action per view stands out by style, not by size. At most 2 prominent buttons per view, and 1 primary button per page region | Every view | Apple prominent button guidance. Fluent 2, Ant Design and Carbon each state one primary button per layout, section or page. | Four systems agree. Size based emphasis would break the target and density ladders, so style carries the emphasis. |
| Layout survives rotation, window resizing and split screen states, and content order stays the same at every size and text scale | Every surface | Apple layout and typography guidance, layout values snippet sourced and provisional as citation. Material window width principle. | The rule is kept on usability grounds. The Apple citation is marked provisional and the rule does not depend on it. |

## 5. Target floor and preference

### The decision

The preferred target is 48 by 48 pixels. The standard floor is 44 by 44 pixels, and it is the existing Design Taste rule, kept. Smaller targets exist only inside a fenced dense Operate exception with conditions, and 24 by 24 pixels is the absolute floor below which nothing interactive may fall.

| Tier | Value | Where it applies | Conditions |
| --- | --- | --- | --- |
| Preferred | 48 by 48px hit area | Primary actions, navigation destinations, icon buttons, touch first surfaces | Default choice when space allows. The visible element may be smaller than the hit area |
| Standard floor | 44 by 44px hit area | Every interactive element on a touch capable surface | The floor, not the goal. A design that lands everything exactly on 44 has no margin for error |
| Compact exception | 28 to 43px hit area, with 40px as the usual visual control height and hit area expanded toward 44 | Secondary controls in a toolbar or card where 44 truly does not fit | Written reason in the job record. Never a primary action, never destructive, never navigation, never a form submit. Adjacent hit areas keep at least 8 pixels clear between them |
| Dense Operate exception | 32px control height, hit area at least 32 by 24px | Data tables, toolbars and filter bars on Operate surfaces | All conditions in the rule table below must hold at once |
| Absolute floor | 24 by 24px | Inline dense icon actions inside a data grid only | Mouse and keyboard surface, spacing condition holds, and the action is also reachable another way. Nothing interactive is smaller than 24 by 24 |

Source systems: Apple default control size is 44 by 44 points with a minimum of 28 by 28 on touch platforms, and a button hit region of at least 44 by 44. Material default target is at least 48 by 48 CSS pixels, kept even when the visible icon is smaller, and density must not push icon button targets below 48. Fluent 2 minimum touch room is 44 by 44 on web. Carbon interactive icons need a touch target of 44 or larger, reached with padding in code. Atlassian minimum pressable area is 24 by 24. Ant Design control heights are 24 small, 32 default and 40 large. Existing Design Taste sets touch targets at least 44 pixels.

Conflicts resolved, with reasons:

1. Preference against floor. Material 48 and Apple 44 are not in conflict once one is named the preference and the other the floor. Designing to 48 where space allows gives error margin, and 44 remains the checkable floor that existing Design Taste proof already uses. The owner rule of 44 stands.
2. Dense desktop heights. Ant Design 32 and 24 pixel controls and the Carbon size ladder steps of 24 and 32 sit below the touch floor because those systems assume a mouse. They are density evidence for Operate surfaces, not a target floor. Copying them onto a touch surface would break the Apple base, so they live inside the fenced exception below.
3. The 24 pixel minimum. Atlassian 24 is the WCAG level AA target size minimum. It is an absolute floor for dense grids, never a comfortable default, and the extract itself says so.

### Target rules

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Hit area may be larger than the visible element. Padding in code is the stated way to grow a small icon or control to its hit area, and the hit area is what gets measured | Icon buttons, small controls, table actions | Material target kept at 48 even when the visible element is smaller. Carbon padding in code to reach 44. Apple padding around controls. | Measuring the visible glyph instead of the hit area fails good designs and passes bad ones. The hit area is the honest measurement. |
| Clear space around targets: at least 8 pixels between adjacent hit areas, about 12 pixels of padding around elements with a visible border, and hit area expansion so borderless elements still reach the floor | Toolbars, button groups, icon rows | Apple padding guidance of about 12 points around bordered elements and about 24 points around borderless edges. House translation: the 24 point borderless guidance becomes a 44 pixel hit area around the visible glyph, because the hit area is the measurable form of that padding. | Apple padding numbers describe room around a control, and room that is not clickable does not help a finger. Turning borderless padding into hit area keeps the intent and makes it checkable. The 8 pixel clear gap is a house value on the spacing scale. |
| Dense Operate exception conditions, all required at once: the surface is Operate posture, the input is a fine pointer with hover, the person has opted in to density or the job record declares a dense tool, adjacent targets keep at least 8 pixels clear, and the control is not a primary action, not destructive, not a confirmation, not navigation and not a form submit. On a coarse pointer the exception switches off and the 44 floor returns | Tables, toolbars, filter bars, data grids | Material density rules: people opt in to dense layouts, density is not applied by default where it breaks the target, density does not change on its own across breakpoints, and focused task interfaces and dialogs never get denser. Ant Design and Carbon heights as density evidence. | Density is a tool for expert work with a mouse. Each condition closes one way density leaks onto touch surfaces or onto actions where a miss costs the person something. |
| Density controls themselves keep a target of at least 44 by 44, and 48 where space allows | Density switchers, view toggles | Material rule that controls adjusting density keep the full target, restated at the house floor | A person who needs larger targets must be able to reach the control that makes targets larger. |
| A gesture always has an onscreen alternative, such as a button beside swipe to delete. Frequent actions use the simplest gesture, and custom multi finger gestures are banned for core tasks | Touch interfaces | Apple accessibility guidance on gestures | A gesture with no visible alternative is a hidden feature, and hidden features fail people with motor differences first. |
| Feedback starts at once on press, with a visible press state on every custom button, and changed values flash once and announce | Every control | Apple press state guidance. Existing Design Taste microinteraction rule, kept. | Delayed feedback reads as a broken control and invites double taps. |

## 6. Contrast floors

### The decision

Standard text needs at least 4.5 to 1 contrast against its background. Large text, interface parts and essential graphics need at least 3 to 1. Large text means at least 24 pixels at regular weight, or at least 19 pixels at semibold weight 600 or heavier. High contrast work targets 7 to 1 for essential text. Contrast is computed for every pair in every theme, never asserted.

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Standard text contrast floor | 4.5 to 1 | Body text, labels, captions, button text, link text, placeholder text, error text | Apple, Fluent 2, Material, Atlassian and Carbon all state 4.5 to 1 for standard text. Existing Design Taste rule, kept. | Five systems and the owner rule agree. Placeholder text is included by house decision because placeholder text is instructions, and Carbon placeholder text at 40 percent opacity is rejected as too faint to read. |
| Large text contrast floor | 3 to 1, where large means 24px or larger at weight 400, or 19px or larger at weight 600 or heavier | Headings, display text, large metrics | Material large text definition of 18 point regular or 14 point bold. Fluent 2 large text above 24 pixels regular or above 18.5 pixels bold. Carbon large text at least 24 pixels regular or at least 19 pixels semibold. Atlassian text at 24 pixels or larger at 3 to 1, with everything smaller at 4.5 to 1. | The definitions differ at the bold edge. Carbon 19 pixels at semibold is the clearest pixel form of the WCAG large text definition, so it wins. Atlassian stricter reading, where bold text under 24 pixels still needs 4.5 to 1, is recorded as the safer option for Operate text, and Operate headings at 20 pixels should aim for 4.5 to 1 where the palette allows. |
| Apple bold tension resolved | Bold text below 19px still needs 4.5 to 1 | Small bold labels, badges, table headers | Apple table allows 3 to 1 for bold text at all sizes, while WCAG level AA allows 3 to 1 only for large text. The Apple extract flags this tension itself. | The stricter WCAG reading wins on the web. Apple is the base for usability, and the stricter floor is the more usable one. A 12 pixel bold label at 3 to 1 is hard to read whatever a table permits. |
| Interface parts and essential graphics floor | 3 to 1 against neighbouring colours | Input borders, control boundaries, focus indicators, chart marks, essential icons, selected state boundaries | Fluent 2, Material, Atlassian and Carbon state 3 to 1 for interface parts and graphics. Existing Design Taste input border rule, kept. | Decorative dividers and separators are exempt because they carry no information. The moment a line defines a target or a state, the 3 to 1 floor applies. |
| Icons paired with text take the text colour, so they meet the text floor. Standalone essential icons meet at least 3 to 1 and aim for 4.5 to 1 | Icons | Carbon icons at 4.5 to 1, matching neighbouring text colour. Fluent 2 and Material icons at 3 to 1. | Carbon stricter icon rule is kept as the aim because an icon with no label carries the whole meaning. The hard floor stays 3 to 1 so a checker has one clear line. |
| High contrast target | 7 to 1 for essential text in the increased contrast theme, on Read body text, and on essential Operate text where the palette allows | Increased contrast theme, Read pages, essential Operate text | Material high contrast level uses 7 to 1 for essential elements. Ant Design states a 7 to 1 target for body text and titles. Apple requires a higher contrast scheme when the system increase contrast setting is on. | A blanket 7 to 1 rule for every element would flatten hierarchy and ban most brand accents. Scoping 7 to 1 to essential text and to the increased contrast theme keeps the benefit without the flattening. |
| Brand accent text and text on accent fills meet 4.5 to 1 at standard sizes. An accent that cannot reach 4.5 to 1 is darkened or lightened through the token, never used as small text anyway | Accent colour, primary buttons, links | Ant Design extract warning that its own primary blue falls below 4.5 to 1 for small text, with darkening through the theme as the stated fix. Existing Design Taste rule that text on the accent reaches 4.5 to 1, kept. | A stated 7 to 1 target beside a primary colour that fails 4.5 to 1 is the warning this rule exists for. The token changes, the floor does not. |
| Disabled elements are exempt from contrast floors, and disabled state never rests on colour alone. A disabled submit action explains why it is disabled | Disabled controls | Fluent 2, Material and Carbon disabled exemptions. Fixing Accessibility rule on disabled submit explanations. | Exemption from contrast is not exemption from communication. The person still needs to know the control exists and why it will not work. |
| Colour alone never carries meaning, state, interactivity or essential information. State pairs colour with a label, icon, shape, underline, border or position change | Every surface | Apple, Fluent 2, Material, Atlassian, Ant Design and Carbon all state this rule. | Six systems agree, so there is no conflict to resolve. The rule is stated once here and applies to selection, status, errors, charts and links. |
| Contrast is checked in light theme, dark theme and increased contrast theme, and text over glass, gradients or images is checked against the worst case background behind it | Every theme and layered surface | Apple contrast checks in both appearances with an increased contrast scheme. Carbon text over gradients and images must meet the ratio at every point. Existing Design Taste glass rule, kept. | A pair that passes on a flat background can fail over a photograph. Worst case checking is the only honest form of the rule for layered surfaces. |


## 7. Colour roles, states, focus, radius, elevation and icons

### Colour role tokens

Tokens have two layers. Global tokens hold raw values with no context. Alias tokens give a value a job name, and the same alias points to a different global value in light, dark and increased contrast themes. Components use alias tokens only, never raw hex values and never raw pixel values where a token exists.

Source systems: Fluent 2 publishes two token layers, global and alias, with components using alias tokens. Ant Design publishes three layers, seed, map and alias, with component tokens beside them. Material colour is organised by role in intended pairs. Atlassian colour tokens name property, role, emphasis and state, taken as method only. Carbon role tokens keep the same name across themes while the value changes. Apple semantic colours separate label levels, background levels, separator and link, and warn against redefining a semantic colour or hard coding system values.

Conflict resolved: Fluent 2 two layers win over Ant Design three layers for this spec, because two layers cover every rule below and the third layer adds derivation machinery that a skill reference cannot maintain honestly. Component level overrides stay local choices recorded in the job record, not a published third layer.

| Token | Job | Pairing rule |
| --- | --- | --- |
| `--dt-color-bg` | Page background | Text tokens sit on it |
| `--dt-color-bg-grouped` | Grouped background behind cards and lists | Cards use surface on top of it |
| `--dt-color-surface` | Default card and panel surface | Pairs with text and text secondary |
| `--dt-color-surface-raised` | Raised card surface, one tone step from surface | Always pairs with the raised shadow token |
| `--dt-color-surface-overlay` | Menu, popover, dialog and sheet surface | Always pairs with the overlay shadow token |
| `--dt-color-surface-sunken` | Well or backdrop that holds other content, such as a board column | Sits on bg only, never on raised or overlay |
| `--dt-color-text` | Primary text and essential icons | Meets 4.5 to 1 on bg, surface, raised and overlay |
| `--dt-color-text-secondary` | Secondary text that still carries information | Meets 4.5 to 1 on its surface |
| `--dt-color-text-muted` | Meta text and captions only | Stays near 4.5 to 1 on its surface, never carries instructions or errors |
| `--dt-color-text-inverse` | Text on inverse and accent fills | Meets 4.5 to 1 on its fill at standard sizes |
| `--dt-color-border` | Decorative divider and card edge | Exempt from contrast floors only while it carries no information |
| `--dt-color-border-strong` | Input borders and boundaries that define a target | Meets 3 to 1 against neighbouring colours |
| `--dt-color-separator` | Hairline separation inside lists and tables | Never used as a text colour, never defines a target alone |
| `--dt-color-accent` | Primary action fill, selected state, focus companion, one highlighted plan | Pairs with text inverse on the fill. One accent job per surface |
| `--dt-color-accent-hover` and `--dt-color-accent-active` | Accent state fills | Text on each state still meets 4.5 to 1 |
| `--dt-color-accent-container` and `--dt-color-on-accent-container` | Weak selection and highlighted region fills, with their text colour | The pair is used together or not at all |
| `--dt-color-link` | Link text | Meets 4.5 to 1 and carries an underline or another non colour cue in body text |
| `--dt-color-focus` | Focus ring only | Never used to show selection. Meets 3 to 1 against adjacent colours on both sides of the ring |
| `--dt-color-success`, `--dt-color-warning`, `--dt-color-danger`, `--dt-color-info` | Status meaning, each with a container and on container partner | Status always pairs colour with an icon or text label |
| `--dt-color-scrim` | Dim layer behind modal surfaces | Opacity set in the elevation rules below |

Colour rules:

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| One accent job: plain base colour covers 85 to 90 percent of pixels, one vivid accent covers 5 to 10 percent and is reserved for primary action, selected state, focus and one highlighted plan. A quieter micro accent at 2 percent or less is allowed only with a text label. Never two equal highlights | Every surface | Existing Design Taste colour rule, kept. Apple reserves colour for status and primary actions and warns against colouring many control backgrounds at once. Fluent 2 brand colour marks actions and selected states and does not cover large surfaces. | Owner rule wins and the systems agree in direction. The percentages make the rule checkable in a screenshot audit. |
| One colour carries one meaning across the interface. If the accent marks interactive elements, the same or a similar colour never marks non interactive text | Every surface | Apple colour meaning rule | A colour that means two things means nothing, and people learn the wrong lesson fast. |
| Every colour token has light, dark and increased contrast values, designed per theme. Automatic inversion of a light theme to make a dark theme is banned | Every theme | Apple light, dark and increased contrast variants for every custom colour. Existing Design Taste dark and light design rule, kept. Carbon themes keep token names and change values. | Inversion breaks contrast pairs and elevation tone steps. Each theme is designed and computed on its own. |
| Role pairs are used as pairs. A container colour never sets text, and an on container colour never fills a region | Every component | Material colour roles in intended pairs, where using a colour outside its pair can break contrast. Atlassian token pairing discipline, taken as method. | Pair discipline is what keeps computed contrast true after a theme change. |
| The same surface role mapping holds across breakpoints for the same region | Responsive layouts | Material surface role mapping rule | A region that changes role at a breakpoint changes meaning at that breakpoint. |
| No house accent colour ships as a default. The accent comes from the project brand or from the world of the product, recorded in tokens | Every project | Existing Design Taste rule, kept. Fluent 2 and Ant Design brand blues are recorded in the extracts as evidence and are not adopted. | Adopting another system brand blue would import identity this spec has no right to ship. |

### State layers and state steps

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Interaction state shows as a state layer: a translucent overlay in the content colour at 8 percent opacity on hover, 10 percent on focus, 10 percent on pressed and 16 percent on dragged. Only one state layer applies at a time | Buttons, list items, cards, menu items, table rows | Material state layer opacities. Carbon state colours use gray at fixed opacities of 12 percent hover, 20 percent selected, 32 percent selected hover and 50 percent active. | Material content colour layers win because they work on any fill colour, including accent fills, where a gray overlay would muddy the colour. Carbon higher opacities are recorded as the losing option. Selected state is not a state layer: it keeps a persistent indicator under the next rule. |
| Selected state keeps a persistent indicator beyond colour: a checkmark, underline, 2 pixel selected border, shape change or position change. The indicator survives hover and press | Tabs, list selection, chips, table row selection, navigation | Atlassian selected colour paired with another visual cue and kept recognisable during hover and press, taken as method. Ant Design state shown with colour plus assisting shapes. | Hover colour vanishes when the pointer leaves. Selection must still be visible after that. |
| Disabled content sits at 38 percent opacity, takes no hover and no focus, and keeps its label readable as a label | Disabled controls | Material disabled state layer value of 38 percent. Carbon disabled elements take no hover or focus. | One opacity value stops every component inventing its own fade. |
| Focus does not change the control fill colour. Focus adds the focus ring in section 7 and the 10 percent state layer | Keyboard focus | Fluent 2 focus thickens the container stroke without changing control colour. Material keyboard focus ring guidance, snippet sourced and provisional as citation. | A fill change on focus hides selection state. The ring carries focus, the fill keeps carrying meaning. |

### Focus ring

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Focus ring is 2 pixels solid in the focus token, offset 2 pixels from the element bounding box, with ring corner radius equal to element radius plus 2 pixels | Every interactive element | Atlassian border width focused of 2 pixels, focus ring 2 pixels from the bounding box and focus radius as element radius plus 2, taken as numbers and method only. Carbon focus border of 2 pixels at 3 to 1 contrast. Ant Design focus line width of 3. Fluent 2 focus outline of 2 pixels with 2 pixel offset is secondary sourced. | Two official systems agree on 2 pixels, and the offset plus radius arithmetic keeps the ring concentric with the element, which matches the Apple concentric radius rule. Ant Design 3 pixel width is recorded as the losing option: visible, but heavy on dense Operate surfaces. |
| The ring meets 3 to 1 contrast against the surface outside it and against the element edge inside it. Where one colour cannot do both, a contrasting inset line is added | Focus on accent fills, images and coloured surfaces | Carbon focus contrast with a contrasting inset border so the 3 to 1 holds. | A ring that disappears on one side is half a ring. Checking both sides is the honest form of the rule. |
| Focus feedback appears at once with no animation, focus is never removed without a visible replacement, and focus order follows reading order: header, main navigation, content navigation, then content left to right and top to bottom, then footer | Keyboard navigation | Atlassian instant focus feedback and no animation on focus indicators, taken as method. Carbon logical focus order. Fluent 2 focus follows a z pattern and is not lost when a dialog closes. Fixing Accessibility focus rules. | Animated focus makes keyboard users wait to know where they are. Focus that vanishes after a dialog closes strands the person at the top of the page. |
| Dialogs trap focus while open, set initial focus inside, close on Escape, and return focus to the trigger on close. A modal floating pane takes focus to its first element | Dialogs, sheets, menus | Fixing Accessibility dialog rules. Material pane focus rules. Existing Design Taste modal rule, kept. | Focus management is the difference between a dialog and a trap with no door. |

### Radius scale

There is one radius scale. Token names carry the value.

| Token | Value | Job |
| --- | ---: | --- |
| `--dt-radius-0` | 0px | Full bleed bars, joined parts, table outer corners where the table meets a panel edge |
| `--dt-radius-2` | 2px | Badges, checkboxes, avatar labels, keyboard shortcut chips |
| `--dt-radius-4` | 4px | Tags, chips, small contained elements, tooltip containers |
| `--dt-radius-6` | 6px | Dense controls: small buttons, small inputs, selects at compact density |
| `--dt-radius-8` | 8px | Standard buttons, inputs, text areas, navigation items |
| `--dt-radius-12` | 12px | Cards, menus, dropdown panels, in page containers |
| `--dt-radius-16` | 16px | Panels, modals, sheets, large containers |
| `--dt-radius-20` | 20px | Large media containers and hero panels |
| `--dt-radius-full` | 999px | Pills, avatars, circular icon buttons, tracks and tags that are fully round |

Source systems: Atlassian radius values of 2, 4, 6, 8, 12 and 16 with full at 999 on the radius page and 9999 in the token list, taken as numbers and method only. Ant Design radius values of 4 small, 6 base and 8 large. Fluent 2 shapes page values of 0, 2, 4, 8 and 12, with a secondary code scale that inserts 6 and moves 8. Material baseline shape values of 0, 4, 8, 12, 16 and 28 are snippet sourced, with 20, 32 and 48 added in the expressive update. Carbon square corners at 0 are secondary sourced. Apple states concentric radius with the container and publishes no general radius scale on the pages read. The earlier Design Taste radius ranges were controls 8 to 10, cards 12 to 16 and panels 14 to 20, with nested radius as outer minus padding and never below 4, before this spec replaced them.

Conflicts resolved, with reasons:

1. One ladder with value names ends the naming conflict where large means 8 in one source and 6 or 12 in another. The ladder keeps every step that two or more systems use and drops 28, 32 and 48, which belong to expressive shape styling rather than to component corners in this spec.
2. Standard controls sit at 8, the low end of the existing Design Taste control range, because Material small shape and Fluent 2 large shape and Atlassian large radius all land on 8. Dense controls sit at 6, where Ant Design base radius and Atlassian medium radius agree. Cards sit at 12 and panels at 16, inside the existing Design Taste ranges.
3. Full radius is 999 pixels as a house value. The Atlassian sources disagree between 999 and 9999, and both produce a full round shape, so the smaller value is kept and the conflict is recorded instead of copied.
4. Nested radius is concentric: inner radius equals outer radius minus the padding between them, with a floor of 2 pixels. Where padding equals or exceeds the outer radius, the inner radius is 4 pixels. This replaces the existing Design Taste floor of 4 with a floor of 2 only for the smallest nested elements, such as a badge inside a card, where 4 pixels on a 16 pixel badge reads as a blob. The change is stated here so the checker update is deliberate, not drift.
5. Square corners at 0 are a named choice for full bleed and joined parts, not a house style. Carbon square corner identity does not ship.

### Elevation levels

Elevation is shown by surface tone step first and shadow second, so separation survives in dark themes where shadows fade. There are five levels.

| Level | Surface | Shadow token value | Job |
| --- | --- | --- | --- |
| 0 sunken | `--dt-color-surface-sunken` | None | Wells and board columns that hold other content |
| 1 default | `--dt-color-surface` with a border where separation is needed | None | Page content, flat cards |
| 2 raised | `--dt-color-surface-raised` | `0 1px 2px rgb(0 0 0 / 0.06), 0 1px 3px rgb(0 0 0 / 0.04)` | Cards that can be moved, one focal section that needs emphasis |
| 3 overlay | `--dt-color-surface-overlay` | `0 4px 12px rgb(0 0 0 / 0.10), 0 2px 4px rgb(0 0 0 / 0.06)` | Menus, dropdowns, popovers, hover cards, tooltips |
| 4 modal | `--dt-color-surface-overlay` over a scrim | `0 12px 32px rgb(0 0 0 / 0.16), 0 4px 8px rgb(0 0 0 / 0.08)` | Dialogs, sheets, drawers, command palettes |

Source systems: Atlassian elevation levels of sunken, default, raised and overlay with surface and shadow token pairing, taken as method, with no shadow numbers published on the page read. Material six elevation levels with resting elements on levels 0 to 3 and interacted states on levels 4 and 5, tone difference as the default separation, and a scrim at 32 percent opacity. Fluent 2 six shadow types named by blur from 2 to 64 with key and ambient layers. Ant Design four layers from no shadow to independent dialogs, with two working shadow values. Carbon layering by alternating background colours with no shadow scale on the pages read. Apple material layering reserves translucent glass for the control and navigation layer and keeps content on standard materials.

Conflicts resolved, with reasons:

1. Five levels merge the Atlassian four with a separate modal level, because a menu and a modal need different shadows and different stacking. Material levels 4 and 5 for hover and dragged states are handled by state layers and by lifting a dragged item to level 3, so no extra resting level is needed.
2. Shadow values are house decisions. No source publishes a complete shadow scale that this spec may copy: Atlassian publishes none on the page read, Material shadow values were not returned, and Fluent 2 and Ant Design values belong to their own identity. The house shadows follow the shared shape every system describes, a sharp key shadow plus a soft ambient shadow, growing blur and opacity with level. In dark themes the surface gets one tone step lighter per level and shadow opacity rises by about half, because shadows are harder to see on dark surfaces.
3. Scrim opacity is 56 percent black in light theme and 64 percent black in dark theme, inside the existing Design Taste modal dim ranges of 0.50 to 0.60 light and 0.60 to 0.70 dark, which are kept as the owner rule. Material scrim at 32 percent is rejected as too light to isolate a modal, and Carbon modal overlay at 60 percent supports the kept range.
4. Translucent blur material is reserved for the navigation and control layer: sticky headers, toolbars, floating action bars and transient controls. Content cards sit on solid surfaces. Clear glass over bright media takes a dimming layer of about 35 percent black behind it, and text over glass is contrast checked against the worst case background. Source: Apple materials guidance, with the 35 percent dimming value read on an official page. Glass everywhere is a performance cost and a contrast risk, so the layer rule fences it.
5. Stacking order is a house scale: base 0, sticky bars 100, navigation 200, dropdowns and popovers 300, drawers 400, scrim 500, modals 510, toasts and flags 600, tooltips 800. The shape follows the Atlassian stacking numbers as method, under house names. One scale stops z-index values being invented per component.
6. Raised elevation is reserved for movable cards and one focal section. Grouping content with a border or whitespace beats raising it, because raised surfaces everywhere create visual noise. Source: Atlassian elevation method. Existing Design Taste layout rule already caps cards at two depth levels, and that cap is kept: level 1 and level 2 inside a page, with levels 3 and 4 only for floating surfaces.

### Icon sizes paired to type

| Icon size | Paired text | Job |
| ---: | --- | --- |
| 12px | Caption 12px | Chevrons, field validation marks, marks inside tags and badges. Used sparingly |
| 16px | Operate text 14px | Default component icon: buttons, menus, table actions, form fields |
| 20px | Interface text 16px and Read text 17px | Large buttons, navigation at medium width and wider, list leading icons |
| 24px | Heading small 24px, or standalone | Navigation destinations, toolbar primary actions, empty state marks |
| 32px | Display text | Feature marks and section symbols |
| 40px and 48px | Display text only | Hero and empty state illustration marks, never controls |

Source systems: Carbon icon artboards of 16, 20, 24 and 32, with 16 paired to 14 pixel type and 20 paired to 16 pixel type, and the ratio never altered. Atlassian system icons drawn in a 16 pixel box, 16 as the default, 12 used sparingly, stroke width 1.5 pixels, taken as numbers and method only. Material optical sizes of 20, 24, 40 and 48 and a 24 symbol in a 48 target are snippet sourced and provisional. The earlier Design Taste rule set one icon family, one stroke width, and 16 or 18 pixel icons in text role colour, before this spec retired the 18 pixel size.

Conflicts resolved, with reasons: the Carbon pairing wins because it is official, numeric and tied to the body sizes this spec already chose. The existing Design Taste 18 pixel icon size is retired, because 18 sits between the 16 and 20 pairings and breaks the ratio rule. Stroke width is 1.5 pixels at 16 pixel size and 2 pixels at 24 pixel size and larger, as a house value built from the Atlassian 1.5 stroke. Icons centre align against neighbouring text and never baseline align, per Carbon. One icon family per product, emoji is never an icon, decorative icons are hidden from assistive tech, and every icon only control carries an accessible name. Those last rules are existing Design Taste and Fixing Accessibility practice, kept.

## 8. Motion tokens inside the motion-rich default

### The owner rule that governs this section

Motion-rich default is an owner global rule dated 16 Dec 2026, and it wins every conflict in this section. All designs default motion-rich in every posture. Prior animations, effects and moving items are restored and enhanced in a redesign, never stripped or calmed without the owner explicit say for that project. Guardrails shape how motion runs. Guardrails do not minimise motion, and no posture sets a motion ceiling. Systems that advise restraint, including Apple motion guidance to add motion with a purpose and Ant Design advice to avoid over fancy animation, are read as purpose tests for each animation, never as a licence to strip a design calm. Apple motion values in the extract are snippet sourced, so they carry no hard rule here in any case.

### Duration ladder

| Token | Value | Job |
| --- | ---: | --- |
| `--dt-motion-instant` | 0ms | Focus indicators, error and confirmation appearance, focus and announcement moves |
| `--dt-motion-hover` | 50ms | Hover state layer on list items and rows |
| `--dt-motion-press` | 100ms | Pressed state, selected state change, value change flash midpoint |
| `--dt-motion-exit-small` | 100ms | Popup, menu and tooltip exit |
| `--dt-motion-enter-small` | 150ms | Popup, menu and tooltip entrance, small expansion, short distance movement |
| `--dt-motion-exit` | 200ms | Modal, sheet, flag and toast exit |
| `--dt-motion-standard` | 200ms | Standard state transitions, accordion, meter and toggle travel |
| `--dt-motion-enter` | 250ms | Modal, sheet, flag and toast entrance |
| `--dt-motion-drawer` | 300ms | Drawer and side panel travel |
| `--dt-motion-large` | 400ms | Page level transition, large expansion, important system notification |
| `--dt-motion-full` | 600ms | Onboarding steps and full screen overlays, the ceiling for interface motion |
| Narrative reveals | 400 to 800ms | Story reveals on Persuade and Experience pages, never gating content |
| Card and ambient loops | 2.5 to 4s per cycle | Ambient loops inside the guardrails below |

Source systems: Atlassian duration ladder of 0, 50, 100, 150, 200, 250, 400 and 600 milliseconds with named jobs, taken as numbers and method only, marked early access in the extract so coverage may change. Carbon duration tokens of 70, 110, 150, 240, 400 and 700 milliseconds. Ant Design medium duration of 0.2 seconds and slow duration of 0.3 seconds on an official page, with a fast duration of 0.1 seconds secondary sourced. Fluent 2 duration tokens from 50 to 500 milliseconds are secondary sourced. Material older duration tokens from 50 to 600 milliseconds are secondary sourced and from a system Material says springs are replacing. Existing Design Taste durations are 100 to 200 milliseconds for state changes, 200 to 400 for transitions, 400 to 800 for narrative reveals, 200 to 300 for sheets and accordions, a 150 millisecond value flash, and card loops of 2.5 to 4 seconds.

Conflicts resolved, with reasons: the Atlassian ladder shape wins for interface motion because it is official, complete and already separates entry from exit, and every value in it sits inside or beside the existing Design Taste bands. Carbon 70 and 110 millisecond micro values are rejected because they sit between kept steps and no job needs the difference. The existing Design Taste narrative band of 400 to 800 milliseconds and loop band of 2.5 to 4 seconds are kept as owner practice for Persuade and Experience work, above the 600 millisecond interface ceiling, because story motion and interface motion are different jobs. Secondary duration sets from Fluent 2, Ant Design fast and Material older tokens support the ladder shape and carry no hard rule.

### Easing roles

| Token | Curve | Job |
| --- | --- | --- |
| `--dt-ease-enter` | cubic-bezier(0.22, 1, 0.36, 1) | Elements entering: fade and rise, popover scale from trigger |
| `--dt-ease-enter-strong` | cubic-bezier(0.23, 1, 0.32, 1) | Strong interface entrances that must feel immediate |
| `--dt-ease-move` | cubic-bezier(0.77, 0, 0.175, 1) | Elements travelling on screen from one place to another |
| `--dt-ease-drawer` | cubic-bezier(0.32, 0.72, 0, 1) | Drawers and sheets |
| `--dt-ease-exit` | cubic-bezier(0.6, 0, 0.8, 0.6) | Elements leaving for good, accelerating away |
| `--dt-ease-linear` | cubic-bezier(0, 0, 1, 1) | Constant rate motion only: progress bars, marquees, tickers |

Source systems: existing Design Taste easing tokens for enter, strong enter, move and drawer, kept. Atlassian easing roles state that entering elements use ease out, exiting elements use ease in and transforming elements use ease in out, with an ease in practical curve of cubic-bezier(0.6, 0, 0.8, 0.6) for exits, taken as numbers and method only. Carbon standard, entrance and exit curves in productive and expressive forms. Fluent 2 easing tokens are secondary sourced. Material spring schemes, expressive with overshoot and standard with minimal bounce, publish no numeric stiffness or damping values in the extract.

Conflicts resolved, with reasons: one easing set only. The existing Design Taste curves are kept because shipped work already uses them and they match the shared role pattern. The exit curve is the one addition, taken from the Atlassian practical exit value, because existing Design Taste text both bans ease in on interface motion and assigns ease in to exiting, and that contradiction needed a decision: an accelerate curve is allowed only for an element leaving for good, never for an entrance and never for feedback a person is waiting on. An element that leaves but stays nearby, ready to return, uses the move curve instead, per Carbon. Springs are descriptive only in this spec: a spring with slight overshoot may carry one signature moment on a Persuade or Experience page, and bounce never carries frequent transitions, Operate data changes or anything a person triggers dozens of times a day. No spring number is a hard rule because no source published one in this acquisition.

### Motion rules

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Exit runs faster than entry by 50 to 100 milliseconds, with no stagger delay between exiting list items, so items leave together as one unit | Popups, modals, flags, lists | Atlassian exit rule with the flag pair of 250 entrance and 200 exit, taken as method. Ant Design disappearing animation gets less attention and runs faster with no delay between list items. | Two systems agree and the ladder above already encodes the pairs. Waiting for things to leave is dead time. |
| Motion a person triggers dozens of times a day stays under 150 milliseconds. Longer and more expressive motion belongs to low frequency moments | Hover, press, row expansion, tab switching | Atlassian frequency rule, taken as method. Carbon productive motion is fast and quiet for task screens. | Frequency, not posture, sets the duration ceiling for a single interaction. This rule shapes motion inside the motion-rich default and never strips it. |
| Animate transform and opacity only, plus clip-path and measured accordion height. Colour transitions are allowed for hover and state changes. Animating width, height, top, left or max-height in a loop is banned | Every animation | Atlassian transform and opacity rule, taken as method. Existing Design Taste transform discipline, kept. | Layout property animation forces layout work every frame and janks on phones. Composite properties keep the frame budget. |
| Frame budget is 16.7 milliseconds at 60 frames per second and 8 milliseconds at 120 hertz. Composite only properties, motion off a busy main thread, no animation through framework state, will-change used sparingly and removed after use | Every animation | Existing Design Taste frame budget, kept. Apple game frame rate guidance of 30 to 60 frames per second is snippet sourced and not used. | The budget is measurable in a performance trace. A smooth claim without a trace is an adjective. |
| Content is visible by default in markup and CSS. Reveal animation enhances what is already readable, a load time fallback shows everything within about one second whether or not scroll triggers, observers or scripts run, and screenshot proof is taken at rest state after animations settle | Scroll reveals, entrances, heroes | Existing Design Taste entrance rule from the 16 Dec 2026 eval lesson, kept as owner practice. Material skeleton loaders keep layouts stable instead of content popping in. | Reveal gated content is a defect class with a dated lesson behind it. Motion-rich never means content hostage to motion. |
| Moving content has a pause control that defaults to playing, plus pause on hover, touch hold and keyboard focus where a loop carries reading matter. Offscreen loops pause. Loops are counted and reported, and a loop budget binds only where the job record sets one | Tickers, marquees, carousels, ambient loops, video | Owner motion-rich rule and existing Design Taste guardrails, kept. Apple playback control guidance and Carbon autoplay warnings support the pause duty. | Pause default playing is the owner settlement between motion-rich and accessibility. A loop with no pause fails, and a stripped loop with no owner say also fails. |
| Stagger is about 40 milliseconds per item, inside a 30 to 80 millisecond range, at most 6 items staggered, and the whole sequence stays inside 500 milliseconds by adjusting delay to item count | List and card entrances | Existing Design Taste stagger rule, kept. Carbon stagger example of 20 milliseconds per item inside a 500 millisecond total. | The owner stagger value stands, and the Carbon total cap is adopted because six items at 80 milliseconds plus duration would otherwise run past a second. |
| Entrance order runs shell and navigation first, then headers and written content, then dynamic content, then the primary action, then animated content such as charts. One clear focal point leads, and competing animations do not run at the same time | Page entrances | Carbon entrance sequence and Atlassian single focal point method | Order teaches the page structure while it animates. Everything moving at once teaches nothing. |
| Scale entrances start at 0.9 to 0.97 scale plus opacity, never from scale zero. Small scale in runs from 95 percent to 100 percent for modals. Popovers scale from their trigger. Combine one or two properties per transition, never many at once | Entrances, modals, popovers | Existing Design Taste scale rule, kept. Atlassian small scale values of 95 to 100 percent, taken as numbers and method only. | Scale from zero reads as a pop from nowhere and loses the spatial story. The 95 percent modal value sits inside the kept range. |
| Motion starts at once on interaction with no perceptible lag, a person can interrupt or cancel motion and act before it finishes, and focus plus screen reader announcements move at the start of the animation, not after it ends | Every interaction | Atlassian immediate start and announcement timing, taken as method. Apple cancel motion guidance is snippet sourced and provisional as citation. | Motion that blocks action is a loading screen with better branding. |
| Reduced motion is a per project owner decision, asked and recorded, never assumed from a past project. The house default is gentler, not zero, and never a global kill switch: strong sliding and scaling become subtle fades, parallax and shape morphing turn off, springs tighten to cut bounce, axis transitions become fades, and decorative loops pause. Ordered full animation even with Reduce Motion on is a stated exception with plain disclosure and a manual pause control default playing, and compliance is never claimed for it | Every project | Owner rule in existing Design Taste, kept and winning. Material reduced animation behaviour, Apple reduce motion behaviour and Atlassian reduced motion behaviour describe the gentler form. | This is the sharpest conflict in the acquisition: source systems say respect the setting by reducing or removing motion, and the owner rule says gentler by default with a recorded per project decision. The owner decision wins inside Design Taste, the gentler form is borrowed from the systems, and any full animation exception is disclosed as an exception. Nothing in this section claims compliance that was not achieved. |
| Flashing content is banned. Fast moving and blinking animation that can distract, cause dizziness or trigger seizures never ships, and people can opt out of flashing lights in video | Video, ambient effects, alerts | Apple flashing and opt out guidance. Atlassian never use motion that flashes or rapidly oscillates, taken as method. Carbon avoid flashing animation. | Safety beats signature. No waiver turns flashing content into a pass. |
| Motion is proved on mobile: narrow viewport, touch input, and a real phone where animation matters. An effect the owner cannot see on a phone is not implemented | Every motion delivery | Owner rule in existing Design Taste, kept. | Desktop proof of motion has repeatedly hidden mobile failure. The phone is the proof surface. |
| A motion inventory runs before any redesign or motion change: every animation, effect, loop, ticker and moving item listed with trigger, duration, purpose and surface, marked restore, enhance, keep, or remove only with the owner explicit say recorded beside the item | Redesigns, motion changes | Existing Design Taste motion inventory checklist, kept as owner practice. | Without an inventory, stripped motion is invisible until the owner notices. The inventory makes removal a decision instead of an accident. |

## 9. One density ladder

Density is one ladder shared by controls, rows, toolbars and pagination, so one density choice keeps a whole region aligned. Text size does not shrink as density rises. Density is chosen by the person or declared in the job record, never switched automatically by breakpoint or orientation.

| Density | Control height | Table row height | Cell and control padding | Body text | Target position |
| --- | ---: | ---: | --- | --- | --- |
| Comfortable | 48px | 56px | 16px | Interface 16px or Read 17px | Preferred 48 target met by the control itself |
| Standard | 44px | 48px | 12 to 16px | Operate 14px or Interface 16px | Standard 44 floor met by the control itself. The default density |
| Compact | 40px visual height | 40px | 12px | Operate 14px | Hit area expanded to 44 where the layout allows. Compact exception conditions apply where it cannot |
| Dense | 32px | 32px | 8 to 12px | Operate 14px | Dense Operate exception conditions in section 5, all required |
| Micro | No form controls at this density | 24px | 8px | Operate 14px, caption 12px for secondary columns | Absolute 24 floor. Data grids only, mouse and keyboard, never forms, navigation or primary actions |

Source systems: Carbon table row heights of 24, 32, 40, 48 and 64 with header and pagination heights matching row height, toolbar heights of 24, 32 and 48, and size pairing where small buttons pair with 32 pixel fields and medium buttons pair with 40 pixel fields. Ant Design control heights of 24, 32 and 40. Material density steps reduce height by 4 pixels per step from default, text size does not change, and people opt in to dense layouts. Atlassian density through spacing ranges, small 0 to 8 for compact parts and medium 12 to 24 for larger parts, taken as method. Fluent 2 compact web density with 14 pixel body text is official, while its button heights of 24, 32 and 40 are secondary sourced.

Conflicts resolved, with reasons:

1. Row heights and control heights share one ladder. Carbon row heights and Ant Design control heights already agree at 24, 32 and 40, so the ladder extends that agreement upward to the 44 floor and the 48 preference instead of running two ladders that drift apart.
2. Comfortable row height of 56 and standard row height of 48 are house values. Carbon large row height is 48 and extra large is 64 for two line content, so 56 sits between them for a one line comfortable row with 48 pixel controls and breathing room. Two line rows use 64 pixels with 16 pixels top padding instead of centred text, per Carbon.
3. Material density steps of 4 pixels explain the ladder shape: 48, 44, 40, then a jump to 32 for dense work where the exception conditions take over. A 36 pixel step is rejected because no source uses it and it would blur the line between compact and dense.
4. Compact algorithm values from Ant Design were not published on the pages read, so no compact number is credited to Ant Design. Density names in this spec are house names.

Density rules:

| Rule | Value | Applies to | Source | Conflict resolved and why |
| --- | --- | --- | --- | --- |
| Header row height matches body row height, and pagination height matches row height, at every density | Tables | Carbon data table specifications | Mismatched heights break the rhythm the ladder exists to create. |
| Column padding is 16 pixels at standard density and wider, 12 at compact and 8 to 12 at dense and micro. Tables use horizontal row rules only, with columns separated by padding | Tables | Carbon column padding of 16 and header side padding of 16. Existing Design Taste table rule, kept. | Vertical rules in every cell turn a table into a cage. Padding separates columns with less ink. |
| Focused task interfaces, dialogs, menus being chosen from, snackbars and alerts never use dense or micro density, whatever the surrounding surface uses | Dialogs, menus, alerts, checkout and confirmation flows | Material density exclusions | The moment of decision is the worst moment to shrink targets. |
| Density does not change on its own across breakpoints or orientation. A density change is a person choice or a declared job record value, and it persists | Every surface | Material density stability rule | Layout that densifies itself when a window narrows punishes the person for resizing. |
| Sizes are never mixed inside one button group, and grouped buttons share one width set by the longest label, with 16 pixels between fixed buttons | Button groups | Carbon button size and group rules. Ant Design grouping into a dropdown past three operations. | Mixed sizes in a group read as a mistake, and shared width keeps the group scannable. |
| Button label padding: standard buttons take 16 pixels side padding, compact buttons 12, dense buttons 8 to 12, and the gap between a button icon and its label is 8 pixels. Padding values are spacing tokens, and a 1 pixel border is counted inside the padding target so the total stays on scale | Buttons | Carbon fixed button padding and ghost button gap. Ant Design button padding of 15 with a 1 pixel border making up the 16 step, and an 8 pixel icon to label gap. | Ant Design border arithmetic is adopted as method because it keeps the total on scale. The Carbon 64 pixel right padding for label only buttons is rejected as identity styling that wastes toolbar width. |

## 10. Inconsistency review rule

Every design delivery includes a review against this spec. The review names inconsistencies and lack, and proposes improvements grounded in these systems. A delivery without the review is incomplete, however good the design looks.

The review covers every page and component in the delivery, at proof widths 390, 768 and 1440, plus 320 for reflow, in light theme, dark theme and increased contrast theme where the product ships them. It checks, in this order: spacing values on scale, type roles and sizes on the ladder, grid columns, gutters, margins and container caps, breakpoint and pane behaviour, target tiers and exception conditions, computed contrast for every pair, colour role pairing, state layers and selected indicators, focus ring width, offset and visibility, radius steps and nested radius arithmetic, elevation levels and shadow pairing, icon size pairing, motion durations, easing roles, exit speed, pause control, offscreen pause and content visible by default, and density ladder position with its target guard.

Each finding is written in this form, in full sentences:

1. Location: the page, component and proof width where the finding was seen.
2. Rule: the section of this spec and the value it requires.
3. Seen: the value actually shipped, measured, not described with an adjective.
4. Source: the system behind the rule, or house decision where the rule is a house value.
5. Proposed improvement: the change that brings the delivery onto the spec, or a grounded enhancement from these systems that goes past the spec, with its cost and risk stated beside it.
6. Decision: fix now, waive in writing with reason, decider and date, or record as a proposed spec change for owner decision.

Findings use the existing Design Taste levels: FAIL, WARN, ALLOWED, WAIVED, CANNOT-CHECK, NOT-APPLICABLE and PASS. Hard lines report at full strength and are never hidden or reported as a pass. CANNOT-CHECK is never a pass and names what would prove the rule. A waived finding prints with its reason, decider and date, is never deleted, never counted as a pass and never reused silently on the next project. Taste findings waive cleanly. Hard line findings waive only as an owner decision with plain disclosure. Truth and licence lines do not waive into a claim.

The review also names lack: rules in this spec that the delivery does not use yet where using them would improve the work, such as a missing increased contrast theme, a missing density choice on an Operate surface, state layers missing on hover, tabular figures missing in a data column, or a signature motion missing where the posture invites one. Lack is reported as proposed improvement with cost and risk, not as failure, unless the missing item is a hard line.


## 11. Provisional values and house decisions

Provisional values rest on secondary sources or search snippets. They support decisions in this spec and must not become hard checker rules until rechecked on an official page.

| Provisional value | Source position | How this spec uses it |
| --- | --- | --- |
| Apple layout margins of 16 compact and 20 regular, safe area wording, size class wording and motion principles | Layout and motion pages failed to return readable text, so values rest on search snippets | Compact margin of 16 adopted as a starting point inside a house gutter and margin table. Motion principles read as purpose tests. No hard checker rule cites Apple for these values |
| Apple iOS type ramp sizes and leading | Specification tables lost platform headings in fetched text, ramp corroborated by secondary sources and agreeing with the official 17 default and 11 minimum | Default 17 and minimum 11 are hard rules. Ramp steps support the heading ladder shape only |
| Fluent 2 motion durations and easing curves, numeric font weights, button heights, focus outline and resolved hex values | Secondary token summaries, official pages print no numbers for these | Ladder shape support only. No Fluent duration, weight number or hex value is a hard rule |
| Fluent 2 radius code scale with a 6 step | Secondary code summary conflicting with the official shapes page | Resolved by value named radius tokens. The 6 step is kept on Ant Design and Atlassian official evidence, not on this summary |
| Ant Design breakpoint thresholds of 576, 768, 992, 1200, 1600 and 1920 | Secondary, not printed on the opened official grid page | Recorded as a losing option. No rule depends on them |
| Ant Design heading ladder of 38, 30, 24, 20, 16, 14 and 12, spacing token ladder and fast motion duration of 0.1 seconds | Secondary restatements, base pair of 14 and 22 official | Recorded and not adopted as hard rules. Control heights, radius values and medium and slow durations are official and do carry rules |
| Ant Design compact algorithm numeric effect | Not published on opened pages | No value claimed. Density ladder values come from Carbon, Material and house decisions |
| Material type scale table, grid column counts, compact and medium margins, elevation dp values, baseline shape scale and icon optical sizes | Secondary or snippet sourced, official token page returned not found | Role shape and pairing support only. Column counts and margins in this spec are house decisions |
| Material spring stiffness and damping numbers | Not returned in fetched official text | Springs are descriptive only. No spring number is a rule |
| Atlassian radius full value, 999 against 9999, and motion token coverage | Sources disagree, motion marked early access | House value of 999. Motion ladder adopted with the early access note recorded |
| Carbon full button height ladder, square corner radius note and code licence summary | Secondary sources, official page confirms size names and 32 and 40 field pairings | Heights agree with Ant Design official values at 24, 32 and 40, so the ladder stands on official evidence. Square corners and licence summary carry no hard rule |

House decisions in this spec, decided here and credited to no source system: the spacing ladder composition and the rejection of 10, 14, 28, 36, 52, 56 and 72 steps; Read line height of 26 pixels; code text at 13 pixels; line length bands of 55 to 75 characters for Read text and 40 to 60 for interface blocks with an 80 character cap; column counts of 4, 8 and 12; gutter and margin table values; target tier boundaries and the 8 pixel clear gap between hit areas; placeholder text inside the 4.5 to 1 floor; state layer choice over state steps; radius ladder composition, full radius at 999 and the nested radius floor of 2; elevation shadow values, scrim opacities inside the owner ranges and the stacking scale; icon stroke widths; motion duration ladder composition and the exit curve addition; density names, comfortable row height of 56 and standard row height of 48; and every token name in this file.

## 12. Reconciliation record for the other references

These reconciliations were applied in version 3.1.0 so the other references were edited deliberately instead of drifting. This section is the record of what changed and why. Where another reference and this spec disagree, this spec wins and the disagreement is a defect to fix in the other reference.

1. Reference 04 tokens and typography: spacing on a 4px or 8px base becomes the one scale in section 1. Radius ranges become the value named ladder in section 7, with the nested radius floor change stated there. Icon size of 18 pixels is retired in favour of the 16 and 20 pairings. Body measure of 45 to 75 characters becomes the banded line length rule in section 2. Weight practice of 400 and 500 with 600 rare becomes the stated weight ladder.
2. Reference 09 layout and components: calm default, one idea per viewport, bento limits, glass limits, border rules, table rules and modal dim ranges are kept. Grid, container, breakpoint and pane rules from sections 3 and 4 are added. The 24 pixel group separation rule now names its token.
3. Reference 11 accessibility and performance: WCAG 2.1 AA minimum, computed contrast, keyboard path, visible focus, 44 pixel targets, 320 and 390 overflow bans, 200 percent zoom, pause default playing and mobile proof are kept. Contrast floors gain the large text definition and the high contrast target from section 6. Target rules gain the preference tier and the fenced dense exception from section 5. Focus rules gain ring width, offset and radius arithmetic from section 7.
4. Reference 07 motion budget: the motion-rich default, guardrails, inventory, stagger, scale and frame budget rules are kept in full. Duration bands gain the named ladder in section 8, and the ease in contradiction is resolved by the exit only curve rule.
5. SKILL.md standing rules: tokens and type, layout, motion, microinteractions and accessibility lines point at this spec. Posture descriptions stay descriptive and gain no motion ceiling.

## Evidence and provenance

The seven systems were acquired on 27 Dec 2026, one extract per system, each with pages visited, a source address for every value and a licence note. The per-system summary, page counts and licence position for each system are recorded in `references/provenance.md`. The conflict each rule resolves is recorded beside the rule in sections 1 to 9, with the winning value, the losing value and the reason. A value marked provisional in section 11 must not become a hard checker rule until it is rechecked on an official page.
