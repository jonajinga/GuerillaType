# Cursor options

Checked 2026-11-02, for the owner's request of the same day: more cursor shapes, a cursor color, blink choices, thickness and height.

Out by the owner's standing rules: emoji, pictures and brand characters as cursors. In their place the site has its own one-color shape, Spark, a small four-pointed star drawn in the cursor's color.

Nothing below copies code, CSS, wording or images from any other project. Every line was written fresh.

## The map: what the site had, and what it has now

"Had" is main at 3b913d0. "Now" is this branch.

| Option | Had | Now |
|---|---|---|
| Bar | Line, Hairline, Thick | the same, and I-beam, Double bar |
| Filled cell | Block | the same, and Half block |
| Empty box | Outline, Box | the same, and Brackets |
| Underline | Underline | the same |
| Dot | Dot (under) | the same, and Wedge |
| The letter in the cursor's color | none | **Color the next character**, a switch that works with every shape (so High is None with it on, H-Under is Underline with it on, H-Dot is Dot with it on) |
| No cursor | none | **None** |
| A fun shape | none | **Spark**, one color, drawn by the site; no pictures, by rule |
| Soft light behind the letter | none | **Soft glow** |
| Cursor color | the accent | **Cursor color**: accent, text, error, or my own color, checked against the page (3:1) and over a picture, moved toward the text color where it falls short, with a line in Settings that says so |
| Mistake in the cursor | none | **Show a mistake in the cursor**: the error color while the word being typed holds a mistake |
| Blink | one blink, which kept blinking while you typed | **Cursor blink**: normal, slow, fast, fade, off; still while you type, blinking again a second after the last key; no blink with reduced motion |
| Thickness | three bar shapes | **Cursor thickness**: as the style draws it, 1, 2, 3, 4 or 6 pixels, for every shape with a stroke |
| Height | one height | **Cursor height**: text, full line, letter |
| Smooth motion | on, off, and fast, medium, slow | the same |
| Trail | none | **Cursor trail**: a faint copy left at each move, fading out; none with reduced motion |
| Tape stop | fixed at 30 percent | **Cursor place on the tape**: 10 to 90 percent, 30 by default; the words start there, from the first paint |
| Pace cursor | seven targets and Repeat | the same |
| Pace cursor shape | one look | **Pace cursor style**: line, thick, block, outline, underline, dot |
| Pace cursor color | a faint color | the same: it is not a setting, and a faint color of its own keeps it from being taken for yours |
| High contrast mode | the cursor vanished (a background color, which high contrast drops) | the cursor keeps its shape in the system's highlight color; a filled cell becomes an outline; the pace cursor takes the system's gray |

Not taken:

- Cursor effects that are many and decorative (rainbow, sand, stardust, bubbles, lightning, flames, fireflies, petals). The site offers what a visitor can use for free, and its rule is no perks behind money; Cursor trail covers the plain case.
- Effects on each typed letter beyond Typed letters (fade, glow). The word-effect request (Burn, Explode and the rest, on a finished word) is a separate setting on this branch.
- An "off" style for the pace cursor: Pace cursor Off already hides it.

## Where each one lives

- Settings > Look > Cursor: Cursor style, Cursor color, My cursor color (only while My own color is chosen), Cursor blink, Smooth cursor motion, Cursor glide speed; under More settings, Cursor thickness, Cursor height, Color the next character, Show a mistake in the cursor, Cursor trail, Cursor place on the tape.
- Settings > While you type > Pace cursor: Pace cursor style.
- Code: `src/assets/js/util/cursor-look.js` (the values, the tokens, the colors), `engine/renderer.js` (the blink pause, the next character, the mistake, the trail, the tape stop), `engine/pace-caret.js`, the cursor section of `components/typing-surface.css`, the first paint in `partials/practice/typing-shell.njk`, and `pages/settings-cursor.js`.
- Gate: `scripts/check-cursor-options.mjs` (`npm run cursor-options`).
