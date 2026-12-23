# The header as keys: three boards

The owner asked on December 23, 2026, whether the buttons of the header on larger screens could look like keys, as the phone's bar does, and then asked for all three versions to be drawn. The owner chose the first the same day, and it is in `navigation.css` and `nav.js`, held by the gate `header-keys`. What is here is the record of the boards, drawn over the header as it was before: `check.mjs` and `make-demo.mjs` want a build of that time (5bde8a1ae).

1. **Keys when touched** (recommended, and chosen). The header rests as it is. A button comes up as a key under the pointer or the focus, goes down on the press, and the current part stays pressed.
2. **The buttons at the right as keys.** Search and your picture are always keys; the names stay words.
3. **A full row of keys.** Every button is a key on a plate, and the current part is held down and lit.

`review.webp` shows each one in six states, light and dark: at rest, pointed at, pressed, focused, with a message waiting, and on a page of yours.

## The files

- `shared.css` is the key itself for the buttons at the right; `names.css` is the same for the names; `one.css`, `two.css`, and `three.css` say what each state looks like. Boards 1 and 3 use both of the first two, board 2 only `shared.css`.
- `check.mjs` measures all of it on a served build: the bytes, the header's height, that nothing in the layout moves when a key does, that no word is cut and no button overlaps from 768 to 1920 px, that the way down is at once, that motion off means no movement, and the contrast in every theme.
- `make-demo.mjs`, `demo.js`, and `keys.js` make the page the owner tries them on.

## What is shared with the phone's bar

The colors (`--key-cap`, `--key-side`, `--key-plate`, `--key-on-side`), the time a key takes (`--t-key`), and the press. On the site, `wireKeys` in `nav.js` should take the row as an argument and be called twice, not be copied. The bar's shape rules cannot be shared as they stand, since a bar's key is the whole button and a header's key is drawn inside a 44 px button, so that the target stays as large and the header as tall.

## What was known before building

- A menu opens under the pointer, so a key whose menu opened that way stays up; one opened by a press stays down.
- Words on a dark key need `--key-word`. The bar's own ink on its own cap falls under 4.5 to 1 in three dark themes. The bar holds only icons, which need 3 to 1.
- The focus ring reaches 3 to 1 on the page in every theme, but in a few it fell short on the header's tinted row and on board 3's plate, down to 2.4. The branch task/focus-ring mends that in the themes themselves.
- The stylesheet every page loads is held under 44 KB compressed. Boards 1 and 3 fit, with little to spare.
