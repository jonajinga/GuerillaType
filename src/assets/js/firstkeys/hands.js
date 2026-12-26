/* The two hands of First keys (plans/young-children.md, release Y3), drawn
   from above as they lie on the keys: a child's round hand, four fingers
   and a thumb that lies low and inward, toward the long key. Our own
   drawing, in the page's ink and paper as the pointing hand is.

   A finger that should press is brass. Nothing here says that a finger
   was wrong: the page cannot know, and it never says so.

   hand("L" | "R", finger) gives one hand, 240 wide and 214 high (its
   thumb reaches 40 to the inside), its fingertips at the top. `finger` is "index", "middle", "ring", "pinky",
   "thumb", or nothing. The four fingertips stand at x 47, 87, 127, and
   165 of the right hand (mirrored for the left), so that a page can set
   each under its key. */

/* Each finger of the right hand: where it starts, how wide, and how high it reaches. The middle finger is the longest and the little finger the shortest, as on a real hand. */
const FINGERS = { index: [30, 34, 34], middle: [70, 34, 12], ring: [110, 34, 28], pinky: [149, 31, 62] };
export const FINGERTIPS = Object.fromEntries(Object.entries(FINGERS).map(([f, [x, w]]) => [f, x + w / 2]));
const INK = "var(--fg-0)", PAPER = "var(--bg-0)", BRASS = "var(--key, #E2A52B)";

/* How far each finger leans from upright, in degrees: a hand at rest fans a little. */
const LEAN = { index: -5, middle: -1, ring: 4, pinky: 10 };

export function hand(side = "R", finger = "") {
  const fill = (f) => (f === finger ? BRASS : PAPER);
  const fingers = Object.entries(FINGERS).map(([f, [x, w, top]]) => `<g transform="rotate(${LEAN[f]} ${x + w / 2} 150)"><path class="fkh-f" data-f="${f}" fill="${fill(f)}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" d="M${x} 156V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V156Z"/><path d="M${x + 9} ${top + w / 2 + 30}q${w / 2 - 9} 6 ${w - 18} 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".4"/></g>`).join("");
  /* The thumb lies low and inward, toward the long key: a finger of its own, shorter and broader, leaning well over. */
  const thumb = `<g transform="translate(40 168) rotate(-58)"><path class="fkh-f" data-f="thumb" fill="${fill("thumb")}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" d="M-18 12V-56a18 18 0 0 1 36 0V12Z"/><path d="M-9 -40q9 6 18 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".4"/></g>`;
  return `<svg class="fkh fkh--${side}" viewBox="-40 0 240 214" aria-hidden="true"${side === "L" ? ' style="transform:scaleX(-1)"' : ""}>
    ${thumb}${fingers}
    <path fill="${PAPER}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" d="M26 138C26 126 40 124 60 124H150C170 124 186 128 186 142V160C186 192 162 208 130 208H86C52 208 26 190 26 160Z"/>
    <path fill="${PAPER}" d="M32 130H180V150H32Z"/>
    <path d="M66 134v10M106 134v12M146 134v10" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".4"/></svg>`;
}
