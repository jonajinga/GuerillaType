# Motion: smooth transitions, and what draws them

Written December 11, 2026, on `task/motion-plan`. Since then all three of its releases have shipped: the Motion switch (release 427), one feel (release 441) and the page change (release 442, without the reading on a real phone that section 1 asks for). `plans/motion-2.md` (December 22, 2026) judges every motion as it now stands. What follows is kept as it was written. The board with recordings and working prototypes is a private page; its link is in the day's handoff.

The owner's request (December 11, 2026): "Should we incorporate Motion into the website for smooth transitions? I feel it would be a nice addition." Motion is an animation library, MIT licensed, the successor of Framer Motion for plain JavaScript.

## The owner's answers (December 11, 2026)

Given through the coordinating session after the board was shown. They override the recommendations below where they differ.

1. **The browser alone, with the library's feel.** In the owner's words: "I actually like the smoother less jolty transitions of the motion library, can we get that effect with the browser only build?" Yes. The library's spring is a curve, and CSS follows any curve with `linear()`. The spring of the recorded prototype (bounce 0.2, 350 ms) is sampled from the library's own code into 26 points and becomes the token `--ease-spring`; every opening rides it, and every closing is the 130 ms fade the prototype used. The board plays the library and the browser build side by side at the same speeds, with the two curves drawn over each other.
2. **The page change is a soft cross-fade**, as recommended.
3. **The switch** is Settings, Accessibility, "Motion", starting on. Off, or the device asking for less motion, stills everything, the pictures included.
4. The rest is settled on the recommendations: no slide on boards, no sections that slide open, the values tuned to the spring, the count-up's library noted in TODO.md, the typing speed failures treated as load.

The tokens, as decided (they replace the table in section 2):

| Token | Value | For |
|---|---|---|
| `--t-fast` (kept) | 150 ms | a state changing in place |
| `--t-enter` | 350 ms, on `--ease-spring` | something arriving: a menu, a panel, a dialog, a sheet, a toast, the results card |
| `--t-exit` | 130 ms, `ease-out` | the same thing leaving, a plain fade |
| `--t-page` | 180 ms, `--ease` | a page change, a cross-fade |
| `--ease-spring` | `linear(0, 0.053, 0.176, 0.324, 0.474, 0.609, 0.723, 0.815, 0.884, 0.934, 0.969, 0.991, 1.005, 1.012, 1.015, 1.015, 1.014, 1.012, 1.009, 1.007, 1.005, 1.004, 1.002, 1.001, 1.001, 1)` | the library's spring, bounce 0.2 |

A browser without `linear()` (before Chrome 113, Safari 17.2 and Firefox 112) drops the declaration, so each rule names `--ease` first and the spring after it.

### Where the work stopped (December 11, 2026)

The owner asked, near the week's usage limit, that release 431 be finished and reported and that the work then stop. Releases 2 and 3 wait.

- **Release 1, the Motion switch,** is on `task/motion-switch` as release 431, order 459, both placeholders until it ships. Its state is in `notes/handoff-2026-12-11-motion.md` on that branch.
- **Release 2, one feel,** is not begun. Start from the tokens in the table above and `notes/boards/motion/shared.css`, which still holds the first values and must take the spring.
- **Release 3, the page change,** is not begun and waits on a reading from a real phone. The hosting project builds no previews of branches, so the meter (`notes/boards/motion/meter/`, six files) is uploaded by hand by the owner, if they choose, as a small project of its own. No session is to change anything at the host for this work.
- A mistake to learn from: a hosting command run from `workers/api` deployed a copy of the account service and took its address for 42 seconds before it was put back. Never run that tool from `workers/api` for anything but that service.

## The short answer

Yes to smooth transitions. No to the library. The browser now does the one thing the site lacks, a smooth change from page to page, with no script at all, and the rest of the site's motion is already drawn in CSS. The work is to give that motion one feel, add the closings it lacks, add the page change, and put one switch in Settings over all of it.

One thing must be measured on a real phone before the page change ships (section 1, "The page change, measured"). The board carries a meter for it.

## What the site has today

Counted in `src/assets/css` and `src/assets/js` on `origin/main` at release 407.

- 80 keyframe animations, 116 `animation` declarations and 156 `transition` declarations, in 55 stylesheets.
- Three duration tokens (`--t-fast` 150 ms, `--t-med` 250 ms, `--t-slow` 400 ms) and two easing tokens (`--ease`, `--ease-elastic`) in `tokens.css`. `--t-fast` is used 97 times, `--t-med` 6 times and `--t-slow` 3 times. Beside them stand about thirty durations written by hand (110, 120, 140, 150, 160, 200, 220, 250, 320, 400 and 420 ms among the interface's), and five easings beside the token (`ease-out` 61 times, `ease-in-out` 30, `linear` 23, `ease` 17, and four curves written by hand).
- Openings are drawn, closings mostly are not. The picture menu opens in 220 ms and closes in 160 ms (release 370). A section's panel opens in 150 ms; the wide panels roll up in 220 ms. Search opens in 150 ms and closes at once. A sheet or a dialog rises in 150 ms and closes at once. The results card arrives in 320 ms with a rise of 8 px. A toast fades and slides in 250 ms.
- A page change has no motion: the old page is replaced by the new one. `prefetch.js` fetches a link on hover or touch, so the change is quick.
- Reduced motion: `reset.css` and `base.css` both shorten every animation and transition to 0.01 ms under `prefers-reduced-motion: reduce`, 66 places in the stylesheets refine that, and 32 scripts ask the browser the same question, each in its own words.
- There is no site-wide motion setting. One setting comes near: `pref-keyboardStill` (release 304), which stills the on-screen keyboard alone.
- One animation library is already served from the site: anime.js 4.5.0 (12.7 KB compressed), loaded only by Star Shooter, Skyline and the count-up of numbers (`fx/count-up.js`).
- Pictures that move are a different matter from the interface: the quarters' scenes (`q-*`), the pets (`p-*`), the keyboard's lights, the hand guide, the games and the fireworks for a personal best. They have their own rules and gates (`check-flash`, `check-quarters-perf`). This plan gives them the switch and nothing else.

## 1. The options, measured

All figures were taken in this container on December 11, 2026, from the build with accounts, with Chromium 158. Sizes are of one bundle made with esbuild, minified.

### Weight

| What | Script, gzip | Stylesheet | Loaded |
|---|---|---|---|
| CSS transitions and keyframes | 0 | about 0.4 KB for the tokens and closings | with `global.css`, as now |
| View Transitions, cross-document | 0 | about 0.4 KB | with `global.css` |
| Motion 15.0.2, `animate` from `motion/mini` | 3.3 KB (3.0 KB brotli) | 0 | every page, if it draws page changes |
| Motion mini with `spring` and `stagger` | 5.7 KB | 0 | every page |
| Motion, `animateView` (its wrapper over View Transitions) | 6.7 KB | 0 | every page |
| Motion, the full `animate` | 30.2 KB | 0 | every page |
| Motion, `animateLayout` (lists that reorder) | 37.7 KB | 0 | where a list reorders |
| anime.js 4.5.0, already on the site | 12.7 KB | 0 | three places, on demand |

The mini build is a thin wrapper over the browser's own `element.animate`. It adds a pleasant way to write an animation and springs; it draws nothing the browser cannot.

### The page change, measured

One tap on the bottom bar, from `/lessons/` to `/library/`, at 390 px, nine runs each, the median shown. "First paint" is the time from the tap to the new page's first contentful paint. "Still" is the time from the tap until nothing moves.

| Option | First paint | Still | First paint, CPU four times slower | Still, CPU four times slower |
|---|---|---|---|---|
| Today | 54 ms | 54 ms | 109 ms | 109 ms |
| A. CSS alone: the content fades in on arrival | 73 ms | 228 ms | 148 ms | 437 ms |
| B. View Transitions | 381 ms | 577 ms | 469 ms | 706 ms |
| C. Motion: fade out, go, fade in | 216 ms | 492 ms | 247 ms | 694 ms |

What the numbers say:

- **C delays every tap by its fade.** A library cannot hold the old page while the new one loads, so it can only fade the old page out before it leaves. The 144 ms before navigation begins is the fade, and it is paid on every link, by design. On arrival the content is invisible until the script runs; if the script fails, the page stays blank. That is a flash the site does not have today.
- **A cannot draw a change, only an arrival.** The old page goes at once and the new content fades up from nothing, on every load, the first visit and a reload included. It makes the gap between pages more visible, not less.
- **B's 327 ms is not the site.** With View Transitions on, the new page's first frame came a constant 313 to 361 ms later than without, whatever I changed: two pages of one line each gave the same wait as the site's pages; a screen of 200 by 200 px gave the same as one of 2,560 by 1,600; a CPU four times slower added only what it adds to today's page; a window on a virtual screen gave the same as no window. A same-document transition in the same browser was ready in 3 ms, and the same cross-document change inside a frame added 17 ms (16 ms without, 33 ms with, twelve changes each), where at the top level of a tab it added 299 ms (18 and 317). A wait that ignores the work, and that a frame does not pay, is a wait inside this browser build, which draws without a graphics card, and not a cost of the pages. I could not prove that here, and I will not guess the figure for a real phone. Published field reports I recall put the cost on phones at some tens of milliseconds; I could not reach a primary source from this container to cite one.

So the page change has a precondition: **measure it on a real phone and a real computer, at the top level of a tab, before release 3**. The meter is written (two small pages that change into each other twelve times without the transition and twelve times with it, and show the median time to the first frame). The board runs it, but a board runs inside a frame, which is the fast path even here; the figure that decides is the top-level one, and it needs the meter served as a page of its own. The coordinating session is asked how (a preview build of a branch, opened on the owner's phone, is the plain way). If a real phone shows more than 50 ms added, the page change is not built, and the rest of the plan stands without it.

### Typing speed and layout shift, with the prototype's stylesheet in place

`check-typing-perf` against today's build: 40 passed, 3 failed. Against the same build with option B's stylesheet appended: 42 passed, 1 failed. Every failure is a quote with the on-screen keyboard on, at a keydown p99 of 4.6 to 6.7 ms against the budget of 4; the same cases fail on `origin/main` unchanged, here, so they are this container's load and not the prototype. The other cases are level: the long passage with the keyboard off is p50 0.20, p99 0.90 ms in both.

`check-cls` against today's build: 84 passed. With option B's stylesheet appended: all 42 measures of layout shift passed, each at 0.0000, as today. (The run reports two failures, both "the page of You is there": the small server I wrote to append the stylesheet does not answer `/you/`, which has no file in `_site`. Seen on the way: against `python3 -m http.server` that check passes on a directory listing, so it proves less than it says.) A cross-fade moves nothing, and the transition draws over the page without changing its layout.

### Support, as of December 2026

| | Same document (`document.startViewTransition`) | Cross-document (`@view-transition { navigation: auto }`) |
|---|---|---|
| Chrome, Edge | since 111 (March 2023) | since 126 (June 2024) |
| Safari | since 18.0 (September 2024) | since 18.2 (December 2024) |
| Firefox | since 144 (October 2025) | reported in 162 (December 8, 2026) by two articles; I could not reach Mozilla's release notes from this container to confirm it |

Where it is missing, nothing happens: the page changes as it does today. There is no fallback script and none is wanted. Both pages must opt in, the change must be same-origin, and the browser gives up on its own if the new page takes too long.

### Upkeep and the quiet look

- CSS is read by gates as text and by the browser without a script. A library is one more vendored folder to keep current (`scripts/vendor-libs.mjs`), one more license notice, and a second animation library beside anime.js.
- The library's best-known gift is the spring. The quiet standard (plans/quiet.md, decision 1) asks for small purposeful motion; a spring that overshoots reads as play, and the site keeps play for the games and the pictures. One curve that eases out, and one that eases in for leaving, are enough.
- Motion's `animateView` and `animateLayout` are wrappers over what the browser does. They cost 6.7 and 37.7 KB to save a few lines of CSS.

### Recommendation

**The browser alone: CSS for everything inside a page, cross-document View Transitions for the page change, and the browser's own `element.animate` in one small helper of our own where a script must start a motion.** No Motion library. If a later feature truly needs a spring or a timeline, anime.js is already on the site and loads only where it is used.

Reasons, in order: it adds no script to any page; it cannot delay a tap, where a library must; it fails safe, since a browser without it shows today's site; and it is the least to keep up.

## 2. Where motion earns its place

### The tokens: one feel

Five durations, two curves, two distances. They replace the hand-written values in the interface; pictures that move keep their own.

| Token | Value | For |
|---|---|---|
| `--t-fast` (kept) | 150 ms | a state changing in place: hover, press, a switch, a tab's mark, a chevron |
| `--t-enter` | 200 ms | something arriving: a menu, a panel, a dialog, a toast |
| `--t-exit` | 130 ms | the same thing leaving, always shorter than it came |
| `--t-page` | 180 ms | a page change |
| `--t-large` | 320 ms | one large thing arriving: the results card, a full-height sheet on a phone |
| `--ease` (kept) | `cubic-bezier(.22, 1, .36, 1)` | arriving and moving |
| `--ease-exit` | `cubic-bezier(.4, 0, 1, 1)` | leaving |
| `--move-near` | 4 px | a small thing's travel |
| `--move-far` | 8 px | a large thing's travel; a sheet travels its own height |

`--t-med` and `--t-slow` are retired; their nine uses move to the tokens above. `--ease-elastic` stays for the pictures and games that use it and is not used by the interface.

Rules: opacity and transform only, never a property that moves the layout; nothing loops in the interface; nothing waits on a motion, so a press acts at once and the motion follows; an exit never blocks the next action.

### Place by place

| Place | Today | Proposed |
|---|---|---|
| Page change | none | a cross-fade of the content in 180 ms; the header and the bottom bar hold still. Skipped on the first key or press, so a person who starts typing on arrival is never behind a fade |
| Header panels | open 150 ms; wide ones roll up 220 ms | open `--t-enter`, close `--t-exit`, the same path back |
| Picture menu | 220 in, 160 out | `--t-enter` in, `--t-exit` out; the drag unchanged |
| Search panel | opens 150 ms, closes at once | opens `--t-enter` with a 4 px drop, closes `--t-exit`; its dimming fades with it |
| Search results | nothing moves (by design, `site-search.css`) | nothing. A list that answers each key must answer at once |
| Sheets and dialogs | rise 150 ms, close at once | rise `--t-enter` (`--t-large` for a full-height sheet), close `--t-exit` |
| Results card | 320 ms, 8 px rise | the same, on the tokens. No stagger of its parts |
| Tabs and segmented controls | the fill changes in 150 ms | the same; the content under a tab changes at once |
| Toasts | 250 ms | `--t-enter` in with an 8 px rise, `--t-exit` out |
| Counts | `fx/count-up.js` on the results card and coins | kept, capped at 600 ms, digits in tabular figures so nothing shifts. Never on a readout while typing |
| Lists reordering | none | none for a sort or a filter: the answer is at once. Open question 6 covers the one case that may earn it, a single row that moves on a board |
| Sections that open in place (`<details>`) | the chevron turns | the same. Open question 7 |
| The quarters | the scenes move; the windows over them use the shared sheet | the windows take the tokens with every other sheet. The scenes are pictures and keep their own motion, under the switch |

### Where motion must not go

- **Never during a typing run.** While `body[data-running]` is set, nothing in the interface starts a transition or an animation. What exists stays and is listed by name in the gate: the cursor's blink and glide, the letter effects a person chose, the on-screen keyboard and hand guide, the readouts, and the header's fade.
- **Never on the typing text or cursor** beyond what exists.
- **Never before input.** No motion delays a key, a tap or the focus. A view transition lets presses through (`::view-transition { pointer-events: none }`) and is skipped on the first key.
- **Never on a list that answers typing** (search, filters).
- **Never over a flash.** A transition must not hide a page that paints late, and must not add a blank frame. The quality audit on `task/qa-audit` comes first on any page it finds; a page whose content arrives after first paint gets its fix there, and the transition is not made to wait for it.
- **Never a start-up animation.** A page that loads cold shows itself complete.

## 3. Respect

**The system's setting.** With `prefers-reduced-motion: reduce`, everything in section 2 is instant, as the two reset rules already make it. The page change is not declared at all.

**The switch.** Settings, Accessibility, a new group "Motion" with one switch, "Motion", on from the start (the owner's rule of 23 November 2026). Off, it removes all of it: the page change, every opening and closing, the count-up, and the pictures' loops, exactly as the system's setting does. It is kept on this device, as the theme is, and read by a line in the page's head before first paint, which sets `data-motion="off"` on the root. The privacy page's list of what can be turned off gains the line.

- `reset.css` gains the same rule for `:root[data-motion="off"]` that it has for the system's setting, and the copy in `base.css` goes. That one rule covers every stylesheet.
- A new `util/motion.js` exports `motionAllowed()`, true only when the system and the switch both allow it. The 32 scripts that ask the browser each in their own words ask it instead. This also finishes item 14 of plans/accessibility.md, "reduced motion is not honored in scripts", in one place.
- The page change is declared in a small style element in the head whose `media` the head script sets to `not all` when the switch is off.
- `pref-keyboardStill` stays: it stills the keyboard alone. With Motion off, the keyboard is still as well.
- When the system asks for less motion, the switch shows off and says why, and cannot be turned on (open question 4).

**Screen readers and the keyboard.**

- Focus moves at once. A dialog takes focus when it opens, not when its motion ends; on closing, focus returns to the control that opened it before the leaving motion starts, and what is leaving is inert.
- Nothing is announced twice. A toast's text is set once; a count's final value is the text a screen reader gets, and the changing digits are hidden from it; a page change announces the new page as it does today, since the browser draws the cross-fade above the document and not in it.
- Nothing flashes: no motion here changes brightness sharply, and `check-flash` keeps its rule over the keyboard.

## 4. Proof

A new gate, `scripts/check-motion.mjs`, `npm run motion`, in both builds, at 390 and 1440 px, in both themes.

- **A. One feel, read from the stylesheets.** Every `transition` and `animation` in the interface's stylesheets takes its duration and curve from the tokens. The pictures' files are listed as exempt by name. No interface rule animates a property that moves the layout.
- **B. Nothing moves during a run.** A test is typed at 12 keys a second for 60 keys in each kind of test. From the first key to the last, every `transitionrun` and `animationstart` on the page is recorded with its element and property. Any that is not on the named list of what exists fails, and no view transition is active.
- **C. A page change is within its budget.** With the CPU four times slower, at 390 px, five changes between main pages. The new page's first frame with motion on comes no later than with motion off plus the allowance measured on a real device (section 1); the transition ends within 250 ms of that frame; a key pressed in the first frame reaches the typing test and ends the transition.
- **D. Off means off.** With the system's reduced motion, and again with the switch off, every place in section 2 is opened and closed: no animation or transition runs longer than 1 ms, no view transition starts, and each thing still opens, closes and takes focus.
- **E. Focus and announcements.** For each dialog, sheet, menu and panel: focus is inside within one frame of opening and back on its opener within one frame of closing; a toast's live region changes once.
- **F. Nothing worsens.** The gate runs `check-cls`'s measure on the pages it visits with motion on and holds them to the same 0.02. `typing-perf`, `cls`, `combinations` and `calm` run beside it for every release here.

Recordings for the board: the same four scenes (a page change there and back, search opening and closing, the picture menu, the results card arriving) in each option, at 390 and 1440 px, in both themes, with a quarter-speed switch. Each release adds its own before and after.

## 5. Releases, in order

Each has its What's new entry and CHANGELOG entry, and runs its gates in both builds. Numbers are given at ship.

1. **The switch, and one question asked one way.** Settings, Accessibility, Motion; the head's line; `util/motion.js` and the 32 scripts; the reset rule; the privacy page's line; `check-motion` parts B, D and E over the motion that exists today. Gates: `motion`, `settings-extras`, `anchors`, `calm` (the Settings page gains one control and a few words: a raise, asked for with the measured numbers), `voice`, `changelog`, `screen-reader`, `flash`, `typing-perf`, `public-clean`. It touches the layout's head, so by the standing rule it wants the whole release run.
2. **One feel.** The tokens; every interface duration and curve moved onto them; the closings for search, sheets, dialogs and panels. Gates: `motion` with part A, `picture-menu`, `header-panels`, `info-sheets`, `share-sheet`, `swipe`, `contents`, `cls`, `combinations`, `typing-perf`, `calm`, `look` on a machine that reaches the fonts.
3. **The page change.** Only after the real-device measurement. The declaration, the still header and bar, the skip on the first key, `check-motion` part C. Gates: the whole release run, since it reaches every page, with `upgrade` last.
4. **What the owner asks for after living with it.** A row that moves on a board, or sections that open with a slide, if questions 6 and 7 are answered yes.

## Open questions, each with a recommendation

1. **The library or the browser?** Recommended: the browser alone. It adds no script, cannot delay a tap, and fails safe. The board shows the three side by side.
2. **How should a page change look?** Recommended: a plain cross-fade of the content in 180 ms, with the header and the bottom bar holding still. A slide suggests a direction the site's pages do not have, and it is the louder choice.
3. **Where does the switch live, and what is it called?** Recommended: Settings, Accessibility, "Motion", with a link to it from Look, since every setting lives in one place.
4. **May a person whose device asks for less motion turn the site's motion on?** Recommended: no. The device's setting is the stronger statement, and one rule is easier to keep true than two.
5. **Does the switch still the pictures too (the quarters' scenes, the pets, the keyboard's lights)?** Recommended: yes, as the system's setting does today. The brief says that off removes all of it, and a switch that leaves some motion would not be believed.
6. **Should a row slide when it moves on a board?** Recommended: not now. A sort or a filter should answer at once. The one case with meaning is your own row changing place, and it can wait until the rest is lived with.
7. **Should a section that opens in place slide open?** Recommended: no. Growing a box moves the layout on every frame, which is the one kind of motion this plan forbids, and only one browser family can do it without a script today.
8. **The values.** Recommended as in the table: 150, 200, 130, 180 and 320 ms. The board plays them; the quarter-speed switch shows the curve.
9. **The count-up's library.** Not part of this work, but seen while measuring: `fx/count-up.js` loads anime.js (12.7 KB) to count a number up, which the browser can do in a few lines. Recommended: note it in TODO.md for a later release.
10. **The typing speed gate fails here on main.** Three cases of a quote with the on-screen keyboard on exceeded 4 ms at p99 on an unchanged build in this container. Recommended: treat it as load until a run alone says otherwise, and tell the session that owns the keyboard.

## Files

- `src/assets/css/partials/tokens.css`, `reset.css`, `base.css`; the interface's component stylesheets (`components/sheet.css`, `panel.css`, `site-search.css`, `toast.css`, `navigation.css`, `pages/results-card.css`).
- `src/_includes/layouts/base.njk` (the head's line and the style element); `src/_includes/partials/settings/accessibility.njk`; `util/settings-copy.js`, `util/settings-meta.js`; the privacy page.
- `src/assets/js/util/motion.js` (new) and the 32 scripts that ask about reduced motion.
- `scripts/check-motion.mjs` (new), its npm script, and its place in `scripts/release-check.mjs`.
- No file is added to `src/assets/vendor/`.
