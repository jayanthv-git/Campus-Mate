# Design verification report

GATE: OPEN 17 (rounds used up). Five explicit waivers; nine nonblocking warnings.

The general design-skill rubric expects an in-flow, multi-section marketing page and its own animation library. CampusMate intentionally follows the user’s full-screen persistent 3D brief. Production browser inspection confirmed rendered glass/hand at desktop, tablet and mobile sizes, readable overlay copy, no checked horizontal overflow, working controls and no production console errors. This is not an automated design-gate pass.

## Open findings

- **shader-lint** — deps/@react-three_drei.js "common": a shader uses "common" as a name (line 8: #include <common>): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **shader-lint** — deps/@react-three_drei.js "half": a shader uses "half" as a name (line 432: #define FxaaHalf half): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **shader-lint** — deps/@react-three_drei.js "sample": a shader uses "sample" as a name (line 38: vec3 sample;): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **shader-lint** — deps/@react-three_drei.js "sampler3D": a shader uses "sampler3D" as a name (line 3: precision mediump sampler3D;): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **empty-area** — main#main-content > section.hero.wrap "Your entire campus. At your fingertips.": 68% of the section is empty: 176px above its first content, 96px under its last (button:nth-of-type(1)), 39% beside content that covers under half the container, in its 900px of rows (WARN over 35%, FAIL over 50%)
- **hero-enter** — main#main-content > section.hero.wrap: the hero does not enter on load: no data-enter on the hero and no head line setting html.m-enter (motion.md, The hero's entrance)
- **moment-none** — (the page): a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
- **hero-screen** — div#root > div.interface > footer.footer "Your Campus. Your Community. Your Compan": 75px of the next section shows on the first screen (from 825px on a 900px screen): nothing below the hero shows at load (SR-1)
- **section-height** — div#root > div.interface > footer.footer "Your Campus. Your Community. Your Compan": the section is 75px tall (0.1 screens), 825px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- **one-section** — div#root > div.interface > footer.footer "Your Campus. Your Community. Your Compan": the screen at scroll 0px (stride 0) shows 75px of section 2 beside section 1: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- **container-edges** — div#root > div.interface > header.header "CampusMateThe experienceExplore modules ": the nav's content runs 63px from the left and 63px from the right (read from its outermost blocks: no .wrap): the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** — div#root > div.interface > footer.footer "Your Campus. Your Community. Your Compan": the content of section 2 runs 63px from the left and 63px from the right (read from its outermost blocks: no .wrap): the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** — div#root "Skip to contentCampusMateThe experienceE": a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
- **container-edges** — main#main-content > section.hero.wrap "A NEW DIMENSION OF CAMPUS LIFEYour entir": the section needs exactly one in-flow child .wrap (it has 0 in-flow children, 0 .wrap) (SR-6)
- **container-edges** — main#main-content > section.hero.wrap > div.scene-caption "POINT. EXPLORE. CONNECT.": a child of section 1 beside its .wrap is no valid background layer: not img, picture, video or canvas; does not span the screen from 0 to 1440px; z-index auto, not 0; a hero layer with neither alt nor aria-hidden="true" (and 1 more like it: "Your Campus. Your Commun") (SR-6)
- **container-edges** — main#main-content > section.hero.wrap > div.scene-caption > span:nth-of-type(2) "POINT. EXPLORE. CONNECT.": 1 text block starts on a left line at x 1152, 1088px from the container's left: text starts on the container's left, or on one split line (x 621, 732, 843) (SR-6)
- **neighbour** — section.hero.wrap section.hero.wrap "A NEW DIMENSION OF CAMPUS LIFEYo": framed, 75px of the footer shows

## Waivers

- **no-visual** — main#main-content > section.hero.wrap: The persistent sibling WebGL canvas is the primary visual and occupies the right half of the desktop view; the checker counts only descendants.
- **overlap-text** — div.scene > div > div > canvas: The transparent canvas intentionally spans the viewport behind the DOM copy at negative z-index; production screenshots verify the text is readable.
- **overlap-text** — div#root > div.atmosphere: This is a noninteractive background at z-index -2, intentionally behind all foreground text, not a foreground overlap.
- **copy-stock-phrase** — copy "At your fingertips": The exact hero headline was explicitly required by the user's CampusMate brief.
- **copy-stock-phrase** — copy "at your fingertips": The document title repeats the user's explicitly required CampusMate headline.

## Design choices and checks

Software; user-specified obsidian, midnight, violet, ice and pearl palette; Manrope; original glass orbit and rigged hand instead of the skill’s dealt stock sections. Copy is the user-specified hero and original concise module descriptions. No invented users, prices, outcomes or testimonials. No photo placeholders, remote media or canonical production domain was supplied. Visual reference parity remains unverified.

Fixed during checks: mobile horizontal overflow, undersized primary navigation controls, reduced-motion hidden content, low-contrast small labels, mobile headline spacing, preview text/scene spacing, tablet camera framing. The remaining shader-lint findings inspect Drei library shader variants/macros; they did not produce GPU compilation errors in the tested production browser. The footer, placement and animation-marker findings are structural rubric differences. No library files were modified.
