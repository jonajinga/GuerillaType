/* What the camp at the foot of the page fetches (assets/js/foot/camp.js;
   plans/footer.md), written by the build into /assets/foot/:

     parts.json    the mark's own paths, read from lib/og/picture.js, so
                   that the gorilla by the fire is never a second drawing
     lines-N.json  the lines to type, [text, author], in sets of
                   LINES_EACH: one a day in turn, from the site's own short
                   quotes, chosen by hand (src/data/foot-lines.json holds
                   their ids, and quotes.json their words)

   A line is typed with plain keys, so the build stops at one that holds
   anything a plain keyboard has not, or whose quote is gone. */
import { readFileSync } from "node:fs";
import { BANDANAS, MARK_HEAD, MARK_BANDANA, MARK_KEYBOARD, MARK_KEYS, faceParts, farEyeParts } from "./og/picture.js";
import { DEFAULT_PICTURE_BANDS } from "../src/assets/js/util/default-picture.js";

export const LINES_EACH = 31;
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), "utf8"));
const FACES = ["calm", "sleepy", "wink"];

export function footLines() {
  const by = new Map(read("quotes.json").map((q) => [q.id, q]));
  return read("foot-lines.json").map((id) => {
    const q = by.get(id);
    if (!q) throw new Error(`foot-lines.json: no quote has the id ${id}`);
    if (!/^[A-Za-z0-9 .,;:!?'"\u2018\u2019\u201c\u201d-]{12,60}$/.test(q.text)) throw new Error(`foot-lines.json: ${id} cannot be typed on one line with plain keys: ${q.text}`);
    return [q.text, q.author];
  });
}
export function footLineSets() { return { each: LINES_EACH, sets: Math.ceil(footLines().length / LINES_EACH) }; }

export function footParts() {
  const body = MARK_HEAD[0][2];
  return {
    body, outer: body.slice(0, body.indexOf("Z") + 1), ear: MARK_HEAD[1][2],
    band: MARK_BANDANA.map(([, c, d]) => [c, d]),
    faces: Object.fromEntries(FACES.map((id) => [id, [...faceParts(id), ...farEyeParts(id)].map(([, c, d]) => [c, d])])),
    /* The bandana of a picture nobody has chosen yet (util/default-picture.js). */
    bands: Object.fromEntries(BANDANAS.filter((b) => DEFAULT_PICTURE_BANDS.includes(b.id)).map((b) => [b.id, b.color])),
    boardMark: MARK_KEYBOARD[0][2], keys: MARK_KEYS,
  };
}

export function footFiles() {
  const lines = footLines(), files = { parts: footParts() };
  for (let i = 0; i * LINES_EACH < lines.length; i++) files[`lines-${i}`] = lines.slice(i * LINES_EACH, (i + 1) * LINES_EACH);
  return files;
}
