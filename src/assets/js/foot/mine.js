/* What is a person's own at the camp (foot/camp.js; plans/footer.md): the
   keyboard in use, on the crate, with the parts of the person's build, as on
   the desk in their quarters (pages/quarters-page.js); the beret and the medal they wear; the
   flag they fly beside their codename; and up to two friends at the fire.
   It reads this browser alone (the open profile, and foot/mates.js), and
   loads only for somebody who has one of them. A child's place has no
   friends, flag, or beret, and a build without accounts no friends or flag.
   For anyone else the camp is whole without any of it. */
import { ownFlag, flagSvg } from "../og/flags.js";
import { markSvg, parseServedPicture, OWNER_BERET } from "../og/picture.js";
import { matesKept } from "./mates.js";

/* The four berets, by the thing worn. The red one keeps its red and gold. */
const BERETS = { "head-beret-owner": ["#b8282e", "#e2b227"], "head-beret-olive": ["#5f6b3a"], "head-beret-navy": ["#27365a"], "head-beret-sand": ["#c2a878"] };

/* { keyboard, medal, beret, flag, mates }: each a drawing, or "". */
export async function drawMine(profile) {
  const prefs = (profile && profile.preferences) || {}, worn = Array.isArray(prefs.outfit) ? prefs.outfit : [];
  const built = !!prefs.keyboard, id = ((prefs.quarters || {}).places || {}).keyboard || (built ? "plain" : ""), colors = BERETS[worn.find((w) => BERETS[w])];
  let keyboard = "";
  if (id) try { keyboard = await (await import("../keyboards/draw.js")).portraitSvg(id, 96, built ? (await import("../keyboards/parts.js")).wornFor(profile).values : null); } catch { /* the mug stands there instead */ }
  /* A child's place has no friends, flag, or beret, and a build without
     accounts has no friends and no flag (plans/footer.md). */
  const kids = document.documentElement.hasAttribute("data-child"), others = !kids && !!document.querySelector('meta[name="gt-api"]'), cc = others ? ownFlag(profile) : "";
  /* The mark's own head is cut close above for a disc; here it has its room. */
  const room = (svg) => svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, 'viewBox="262 52 176 176" width="112" height="112"');
  const head = (pic) => { const p = parseServedPicture(pic); if (!p || p.kind !== "mark") return "";
    const svg = markSvg({ cut: "head", face: p.face, band: p.band, who: p.who, size: 112, disc: false, ink: "var(--ink)", paper: "var(--paper)" });
    return p.who === "gorilla" ? room(svg) : svg;
  };
  return {
    keyboard, medal: worn.some((w) => /^neck-medal-/.test(w)),
    beret: colors && !kids ? OWNER_BERET.filter(([, k]) => k !== "gold" || colors[1]).map(([, k, d]) => `<path d="${d}" fill="${k === "gold" ? colors[1] : colors[0]}"/>`).join("") : "",
    flag: cc ? flagSvg(cc, { w: 108, h: 72 }) : "",
    mates: !others ? [] : matesKept().map(head).filter(Boolean),
  };
}
