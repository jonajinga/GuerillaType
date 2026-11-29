/* A picture's name, for the Your picture row and the picture page:
   "Grin, teal" for the mark (lib/og/picture.js markLabel), a background
   picture's title, or a book cover's book. */

import { parseServedPicture, markLabel } from "../og/picture.js";

export async function pictureName(id) {
  const p = parseServedPicture(id);
  if (!p) return "None";
  /* The owner's beret, from an answer cached before release 205 (lib/og/picture.js). */
  if (p.kind === "owner") return p.base ? `The beret, ${markLabel(p.base).replace(/^./, (c) => c.toLowerCase())}` : "The beret";
  if (p.kind === "mark") return markLabel(p);
  try {
    const B = await import("../engine/backgrounds.js");
    if (B.isCoverBackground(p.id)) {
      const { loadCoverChoices } = await import("../engine/cover-backgrounds.js");
      const c = (await loadCoverChoices()).choices.find((x) => x.id === p.id);
      return c ? c.title : "A book cover";
    }
    const b = B.backgroundById(p.id);
    return b ? b.title : "None";
  } catch {
    return "A picture";
  }
}
