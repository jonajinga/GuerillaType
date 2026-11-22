// The Supply Depot's face and body details, and glasses and headphones,
// on the other characters (../primates/). Each detail moves with that
// head's eye, cheek or mouth, as the mark's faces do.
import { CHARACTERS, picture as charBase } from "../primates/draw.mjs";
import { details, FRAMES, HEADGEAR, GEAR, RANKS } from "./draw.mjs";
import { patchSvg } from "../ranks/draw.mjs";

const f = (n) => +(+n).toFixed(2);
const C = { cx: 338, cy: 158, r: 88 };
export { CHARACTERS };

export function anchorsFor(who) {
  const ch = CHARACTERS[who];
  const eye = ch.eyes ? [f(ch.eyes.cx - 389), f(ch.eyes.cy - 155), 1] : ch.eyeAt;
  // the mandrill's mouth is drawn small under its snout; hair there stays near full size
  const mouth = [ch.mouthAt[0], ch.mouthAt[1], Math.max(0.78, ch.mouthAt[2])];
  const cheek = [f((eye[0] + mouth[0]) / 2), f((eye[1] + mouth[1]) / 2), 1];
  return { eye, mouth, cheek, body: [0, 0, 1] };
}
const moveTo = ([x0, y0], [dx, dy, s]) => `translate(${f(x0 + dx)} ${f(y0 + dy)}) scale(${s}) translate(${-x0} ${-y0})`;
let uid = 0;

/* o: who, face, band (a color), frame, hat (headphones only fit the
   gorilla heads, whose ear is the mark's), gear (glasses), details,
   rank, size, list. */
export function charPicture(o = {}) {
  const who = o.who || "gorilla";
  const seed = (o.seed || "c") + ++uid;
  const A = anchorsFor(who);
  let base = charBase({ who, face: o.face, band: o.band, warm: o.warm, size: 10, seed });
  base = base.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const open = base.indexOf('<g clip-path="url(#clip-');
  const openEnd = base.indexOf(">", open) + 1;
  const under = o.hat && HEADGEAR[o.hat].under ? HEADGEAR[o.hat].under() : "";
  const last = base.lastIndexOf("</g>");
  base = base.slice(0, openEnd) + under + base.slice(openEnd, last) + details(o.details, A) + base.slice(last);
  let s = base;
  const fr = o.frame && FRAMES[o.frame];
  if (fr) s = s.replace("</defs>", (fr.defs ? fr.defs(seed) : "") + "</defs>") + fr.draw(seed);
  const gear = o.list ? [] : (o.gear || []);
  for (const g of gear) {
    const d = GEAR[g];
    const at = d.layer === "face" && /aviators|round|monocle/.test(g) ? A.eye : [0, 0, 1];
    s += `<g transform="${moveTo([389, 155], at)}">${d.draw(seed)}</g>`;
  }
  if (o.hat) s += HEADGEAR[o.hat].draw();
  if (o.rank) {
    const pw = 62;
    s += patchSvg(RANKS.find((r) => r.id === o.rank), { width: pw, inline: true }).replace('class="halo"', 'class="halo-r"')
      .replace("<svg ", `<svg x="${C.cx - C.r - 16}" y="${C.cy + C.r + 18 - f(pw * 34 / 30)}" `);
  }
  const size = o.size || 120;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="204 20 268 268" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
}
