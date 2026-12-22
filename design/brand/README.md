# Brand source files

Working files for the gorilla mark. Nothing here is published with the site.

- `source/first-picture.png`: the picture the mark began as. It was made by a machine, an image generator, and the mark was then drawn over it. No page uses it, so it is kept here and not on the site (it stood in `src/assets/img/` until December 22, 2026).
- `gorilla-mark.svg`: a vector tracing of the whole mark (the gorilla carrying the keyboard G), one color, made on 9 November 2026 from `design/brand/source/first-picture.png`. The source picture was enlarged four times, smoothed and thresholded, then traced with Potrace (`trace.py`). It matches the original closely and scales to any size, but it is a tracing, not a redraw: the keys and corners keep the small irregularities of the original. A clean redraw is still to do before the mark is used for printed goods (see TODO.md).
- `avatars.cjs`: the prototype that makes avatars from the mark: the head and whole-mark cuts, six expressions (original, determined, surprised, wink, calm, grin), the bandana as a third color, and contact sheets. Run `node design/brand/avatars.cjs <output folder>` from the repository root after `npm install`.
- `trace.py`: the tracing script. Needs Python with `numpy`, `pillow` and `potracer` (`pip install potracer`).
- `expressions-more.cjs`: ten more expressions drafted on 9 November 2026 for the owner to choose from (laughing, sleepy, focused, skeptical, proud, shocked, whistling, tongue out, worried, tired). It reuses `avatars.cjs`. Run `node design/brand/expressions-more.cjs <output folder>`.
- `emoji.cjs`: a mockup of a custom emoji set made from the head (sixteen faces, some with a colored bandana, and the whole mark walking), each with a thin outline in the face color so it shows on light and dark chat backgrounds, plus a sample chat in both. Run `node design/brand/emoji.cjs <output folder>`.
