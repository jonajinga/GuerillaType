/* A look on every surface: the round picture, the person's own body, and
   the figure of the games (plans/avatar-engine.md, section 7).

   look.js draws the round picture and is light, since every page that
   shows a person loads it. This file has the same call and draws the
   other two as well, handing each to the module that draws it today
   (body-figure.js, figure.js), and loads them.

     drawLook(artOf, look, { surface, size, flag, ...the surface's own options })

   surface: "picture" (the default), "body", or "figure".
   It returns { svg, box, points }: the box is [x, y, width, height] in the
   drawing's own units and the points are the head, the hand, and the
   feet; both are null for a picture. With no mark for a picture, or a
   surface it does not know, it returns null. The body's own options:
   dark; the figure's: view, pose, turn, crop, lean, lit.

   Plain ESM and nothing of the browser. */
import { drawLook as drawPicture, lookParts } from "./look.js";
import { outfitSvgWith } from "./outfit-core.js";
import { bodyFigureSvgWith } from "./body-figure.js";
import { figureSvgWith } from "./figure.js";
import { parseBody } from "./body-record.js";

export function drawLook(artOf, look, opts = {}) {
  const { surface = "picture", flag = false, ...rest } = opts;
  if (surface === "picture") return drawPicture(artOf, look, opts);
  const d = lookParts(look, flag);
  if (!d) return null;
  const headOf = (o) => outfitSvgWith(artOf, o);
  if (surface === "body") return bodyFigureSvgWith(headOf, { ...rest, ...d.mark, worn: d.worn, body: d.look.body ? parseBody(d.look.body) || undefined : undefined });
  if (surface === "figure") return figureSvgWith(headOf, { ...rest, ...d.mark, worn: d.worn });
  return null;
}
