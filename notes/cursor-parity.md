# Cursor parity with three other typing sites

Checked 2026-11-02, for the owner's request of the same day: more cursor shapes, a cursor color, blink choices, thickness and height, and parity with three other typing sites: a highly configurable typing test (open source under the GPL), called the configurable test below; a site for typing books, the book site; and a competitive quote-typing site, the quote site.

How each site was read:

- **The configurable test**: its live settings page (v26.43.0 in the footer), loaded signed out in headless Chromium, with the caret section's names, descriptions and buttons read off the page; the test page, to watch the caret idle, while typing and after a pause; the list of allowed values in its public config schema (`packages/schemas/src/configs.ts`, read on raw.githubusercontent.com); and its stylesheet, only to learn what three caret names draw. The configurable test is GPL-3.0: nothing below copies its code, CSS, wording or images.
- **The book site**: the settings panel of its typing console, on a book's first chapter, free tier, signed out. I chose each cursor in turn and took a picture of the first line, opened the Cursor Effects and Typing Effects lists, and watched the cursor idle, while typing and after a pause.
- **The quote site**: its solo page, signed out. Its settings page needs a sign-in, so the settings and their descriptions were read from the strings in its page script (the settings form and its defaults), and the cursor was watched on the solo page while typing a wrong key and fixing it.

Out by the owner's standing rules: emoji, pictures and brand characters as cursors (the configurable test's carrot, banana and monkey). In their place the site has its own one-color shape, Spark, a small four-pointed star drawn in the cursor's color.

## What each site offers

### The configurable test (settings page, caret section, and the theme)

| Option | What it does | Choices (default) | Source |
|---|---|---|---|
| smooth caret | The caret glides between letters. | off, slow, medium, fast (medium) | settings page |
| caret style | The caret's shape, or none. | off, default (a bar), block, outline, underline (default). The schema also allows carrot, banana and monkey, which draw pictures (`/images/caret/*.png`); the settings page does not offer them. | settings page; schema; stylesheet |
| pace caret | A second caret at a steady speed. | off, average (last 10), pb, tag pb, last, custom, daily (off) | settings page |
| repeated pace | Repeat races the try just finished, once. | off, on | settings page |
| pace caret style | The pace caret's shape. | off, default, block, outline, underline (default) | settings page |
| tape margin | Where the caret sits on the tape, from the left. | 10 to 90 percent (50) | settings page; schema |
| caret color | A theme color, "caret", set in the custom theme editor; each preset theme has its own. | any color | settings page, theme section; the page's `--caret-color` |
| blink | No setting. Idle, the caret fades in and out about once a second; it holds still from the first key, and was still holding still 1.8 seconds into a pause. | none | watched on the test page |
| thickness, height | No setting. | none | settings page |

### The book site (typing console settings, free tier)

| Option | What it does | Choices (default) | Source |
|---|---|---|---|
| Cursor | The cursor's shape. | Box (a filled cell behind the letter, the default), Line, Under (underline), Dot (a dot above the letter), High (the letter itself in the accent color, no mark), E-Box (an empty box), H-Under (accent letter and an underline), H-Dot (accent letter and a dot), None | settings panel, each one tried |
| Smooth Cursor | The cursor glides (a 0.1 second move). | on, off (on) | settings panel; watched |
| Cursor Effects | A trail behind the cursor. | No Effect, Afterimage; and, for subscribers only, Rainbow, Sand, Stardust, Bubbles, Lightning, Flame Trail, Fireflies, Petals | settings panel |
| Typing Effects | An effect on each typed letter. | No Effect, Typewriter, Embers, Glow; and, for subscribers only, Crunch, Explode, Fireworks, Shatter, Sparkle, Burn, Shock, Float, Ink, Corrupt, Pixelate | settings panel |
| Stop Cursor After Mistype | Holds the cursor at a wrong key. | on, off (off) | settings panel |
| color | The theme's accent; themes are for subscribers. | none for free | watched |
| blink | No setting. The cursor blinks before the first key and holds still from then on, pauses included. | none | watched |
| thickness, height | No setting. | none | settings panel |

### The quote site (settings form in its page script; solo page)

| Option | What it does | Choices (default) | Source |
|---|---|---|---|
| Smooth Caret | "Animate caret movement between characters." A 0.1 second glide. | on, off (on) | page script; watched |
| Fading Blink Animation | "Caret fades in and out when idle." Off, it blinks on and off. It holds still while typing. | on, off (on) | page script; watched |
| caret style | In the settings data, not in the settings form I could read. | line, block, box, underline (line) | page script |
| caret color | No setting. The caret is the theme's color, and turns red after a wrong key until the mistake is fixed. | none | watched: blue, red after "zq", blue again after two backspaces |
| Ghost Caret, Replay Ghost | Your best run as a ghost, with or without its caret. | on, off (on, on) | page script |
| Tape Mode, Smooth Tape Scroll | One line that slides; animated or not. | on, off | page script |
| thickness, height | No setting. | none | page script |

## The map: what they have, what this site had, what it has now

"Had" is main at 3b913d0. "Now" is this branch.

| Option | Configurable test | Book site | Quote site | Had | Now |
|---|---|---|---|---|---|
| Bar | default | Line | line | Line, Hairline, Thick | the same, and I-beam, Double bar |
| Filled cell | block | Box | block | Block | the same, and Half block |
| Empty box | outline | E-Box | box | Outline, Box | the same, and Brackets |
| Underline | underline | Under | underline | Underline | the same |
| Dot | none | Dot (above) | none | Dot (under) | the same, and Wedge |
| The letter in the cursor's color | none | High | none | none | **Color the next character**, a switch that works with every shape (so High is None with it on, H-Under is Underline with it on, H-Dot is Dot with it on) |
| No cursor | off | None | none | none | **None** |
| A fun shape | carrot, banana, monkey (pictures; not on the settings page) | none | none | none | **Spark**, one color, drawn by the site; no pictures, by rule |
| Soft light behind the letter | none | none | none | none | **Soft glow** |
| Cursor color | a theme color | the theme's accent | the theme's color | the accent | **Cursor color**: accent, text, error, or my own color, checked against the page (3:1) and over a picture, moved toward the text color where it falls short, with a line in Settings that says so |
| Mistake in the cursor | none | none | red after a wrong key | none | **Show a mistake in the cursor**: the error color while the word being typed holds a mistake |
| Blink | fades while idle, still while typing | blinks before the first key | fades while idle (or blinks), still while typing | one blink, which kept blinking while you typed | **Cursor blink**: normal, slow, fast, fade, off; still while you type, blinking again a second after the last key; no blink with reduced motion |
| Thickness | none | none | none | three bar shapes | **Cursor thickness**: as the style draws it, 1, 2, 3, 4 or 6 pixels, for every shape with a stroke |
| Height | none | none | none | one height | **Cursor height**: text, full line, letter |
| Smooth motion | off, slow, medium, fast | on, off | on, off | on, off, and fast, medium, slow | the same |
| Trail | none | Afterimage (more for subscribers) | none | none | **Cursor trail**: a faint copy left at each move, fading out; none with reduced motion |
| Tape stop | 10 to 90 percent | none | none | fixed at 30 percent | **Cursor place on the tape**: 10 to 90 percent, 30 by default; the words start there, from the first paint |
| Pace cursor | seven targets | none | a ghost of your best | seven targets and Repeat | the same |
| Pace cursor shape | default, block, outline, underline | none | none | one look | **Pace cursor style**: line, thick, block, outline, underline, dot |
| Pace cursor color | not a setting (the theme's faint color, half see-through) | none | not a setting (gray) | a faint color | the same: no site lets you choose it, and a faint color of its own keeps it from being taken for yours |
| High contrast mode | not checked | not checked | not checked | the cursor vanished (a background color, which high contrast drops) | the cursor keeps its shape in the system's highlight color; a filled cell becomes an outline; the pace cursor takes the system's gray |

Not taken:

- The book site's subscriber-only cursor effects (Rainbow, Sand, Stardust, Bubbles, Lightning, Flame Trail, Fireflies, Petals). Parity is with what a visitor gets for free, and the site's rule is no perks behind money; the free Afterimage is matched by Cursor trail.
- The book site's Typing Effects are per letter; the site's Typed letters (fade, glow) covers the free ones but Typewriter and Embers. The owner's word-effect request (Burn, Explode and the rest, on a finished word) is a separate setting on this branch.
- The configurable test's "off" pace caret style: Pace cursor Off already hides it.

## Where each one lives

- Settings > Look > Cursor: Cursor style, Cursor color, My cursor color (only while My own color is chosen), Cursor blink, Smooth cursor motion, Cursor glide speed; under More settings, Cursor thickness, Cursor height, Color the next character, Show a mistake in the cursor, Cursor trail, Cursor place on the tape.
- Settings > While you type > Pace cursor: Pace cursor style.
- Code: `src/assets/js/util/cursor-look.js` (the values, the tokens, the colors), `engine/renderer.js` (the blink pause, the next character, the mistake, the trail, the tape stop), `engine/pace-caret.js`, the cursor section of `components/typing-surface.css`, the first paint in `partials/practice/typing-shell.njk`, and `pages/settings-cursor.js`.
- Gate: `scripts/check-cursor-options.mjs` (`npm run cursor-options`).
