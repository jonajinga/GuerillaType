# Art for the guerrilla theme

Approved drawings, kept here so the builds that wire them into the site have them (plans/guerrilla-theme.md). Nothing here is served as it stands; each release copies what it needs into src/ and lib/.

- `ranks/`: the twelve rank insignia and their patches, brass #A27A0C (approved 22 November 2026).
- `depot/`: the Supply Depot's items (frames, bandanas, headgear, gear, backgrounds, cursors, nameplates, effects, holiday sets), the GuerillaCoin mark and the grade marks; `draw.mjs` writes `items/`.
- `primates/`: the female gorilla, orangutan, chimpanzee and mandrill heads in the mark's layout.
- `owner/beret.svg`: the owner's picture.
- `word-fx-*.png`: frame strips of six Finished words effects (Balloon, Firecracker, Gravity, Ice, Sand, Ink stamp), drawn from the site's own CSS and engine/word-effects.js with every animation held at a set time: each word, then each letter, in the light and the dark theme (24 November 2026). Records of the design, not served.
- `mental-math-board.png`: the design board of mental math (release math): its form, a problem in progress and its card, at 390 and 1280 px, light and dark, drawn from a mock with the site's CSS.
- `vector-best/`: a sample, not approved: the best of the vector style beside the pixel pass (24 November 2026). The gorilla refined to a written shape language, its expressions, the orangutan with cheek pads to the same standard, one quarters room and one camp ground with their motions, and both on page mocks. `node art/vector-best/board.mjs` writes `vector-best-a.png` to `-f.png` and the SVG sources in `svg/`. The second pass, after the owner chose vector the same day: `node art/vector-best/motion.mjs` runs every motion with the site's anime.js and writes the strips, GIFs, stills and checks to `motion/`; then `board2.mjs` writes `vector-best-2a.png` to `-2h.png` (and `svg2/`), and `board3.mjs` the named sheets `vector-best-2-<name>.png` (the default face, two eyes, the keyboard, the whole body, the small mark, stances, the body in motion, the wordmark, the logo, seasonal logos); `board3.mjs 3-original` writes `vector-best-3-original.png`, the return to the original face.
- `quarters/`: phase 5, quarters board 2 drawn to the standard (D2, E5): `kit.mjs` (tokens and shared parts), `items.mjs` (every furnishing and thing), `room.mjs` (the room and its places), `kinds.mjs` (every kind in five steps and the styles). `node art/quarters/build.mjs` writes one SVG per drawing (`items/`, `scenes/`, `styles/`, `rooms/`), runs the checks (`node art/check.mjs --quarters`) and writes the review board, `board-2/board.html` and `board-2/board.png`. Not approved yet.

All drawn fresh for the site; the site's own work is dedicated to the public domain.
