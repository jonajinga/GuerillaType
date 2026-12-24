# Art for the guerrilla theme

Approved drawings, kept here so the builds that wire them into the site have them (plans/guerrilla-theme.md). Nothing here is served as it stands; each release copies what it needs into src/ and lib/.

- `ranks/`: the twelve rank insignia and their patches, brass #A27A0C (approved 22 November 2026).
- `depot/`: the Supply Depot's items (frames, bandanas, headgear, gear, backgrounds, cursors, nameplates, effects, holiday sets), the GuerillaCoin mark and the grade marks; `draw.mjs` writes `items/`.
- `primates/`: the female gorilla, orangutan, chimpanzee and mandrill heads in the mark's layout.
- `owner/beret.svg`: the owner's picture.
- `word-fx-*.png`: frame strips of six Finished words effects (Balloon, Firecracker, Gravity, Ice, Sand, Ink stamp), drawn from the site's own CSS and engine/word-effects.js with every animation held at a set time: each word, then each letter, in the light and the dark theme (24 November 2026). Records of the design, not served.
- `mental-math-board.png`: the design board of mental math (release math): its form, a problem in progress and its card, at 390 and 1280 px, light and dark, drawn from a mock with the site's CSS.

- `more-modes/`: the design board and plan for More modes in the typing test (24 November 2026): `more-modes-board-a.png` to `-k.png`, drawn by `draw.cjs` from built pages with a mock in the site's tokens, and `plan.md` with the numbered decisions. Records of the design, not served; the PNGs stay in the owner's gallery, and `draw.cjs` redraws them.

- `films/`: the scripts that film the introduction video and the short films from a local build, with their captions and the words for their posts (22 December 2026). No video file is kept here; `films/README.md` says how to run them.

- `trials/sky/`: the playable trial of new stages for Skyline Guard and Star Shooter (`plans/games-art.md`, step 2). `build.mjs` makes the page into `.cache/sky-trial/`, and `measure.mjs` times its keys, counts its flashes, and measures its sound. Nothing here is in the site until the owner has played it.

All drawn fresh for the site; the site's own work is dedicated to the public domain.
