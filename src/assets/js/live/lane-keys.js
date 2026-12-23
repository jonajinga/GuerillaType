/* A racer's own keyboard beside their lane (plans/keyboards-free.md, release 9):
   its form, small, in the colors of its caps and case, with the keys going down
   as they type. The build is the one on their public page. With no page, with
   Show my keyboard off, or with no answer, there is no keyboard, and the lane is
   as it was.

   laneKeys(form, layout, colors) -> { el, at(i, text), rest() }   at: how many
   letters are typed. Only the last key is down. Positions come between messages, so a lane
   moves the keys of the text and not what was mistyped. One attribute changes
   at a key and nothing is measured, so it is cheap in a frame. */
import { boardCaps } from "../viz/board-forms.js";
import { keyCellFor, getLayout } from "../engine/layouts.js";
import { checked, wearOf } from "../keyboards/showcase.js";
import { skinOfValues } from "../keyboards/skin.js";
import { getPublicProfile } from "../net/api.js";
import { getActive } from "../profiles.js";
import { wornFor } from "../keyboards/parts.js";
import { resolveBuild } from "../keyboards/build.js";
import { buildsNow } from "../social/my-keyboard.js";
import { drawnLayout } from "../viz/keyboard-geometry.js";

const NS = "http://www.w3.org/2000/svg", U = 10, V = 9, G = 1.4;
const el = (t, a) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); return e; };
export function laneKeys(form, layout, vars = {}) {
  const lay = getLayout(layout) ? layout : "qwerty", got = boardCaps(form, lay), svg = el("svg", { class: "lane-keys", "aria-hidden": "true", focusable: "false" }), by = new Map();
  for (const [k, v] of Object.entries(vars)) svg.style.setProperty(k, v);
  let x0 = 0, y0 = 0, x1 = got.width * U, y1 = got.height * V; const all = [];
  for (const c of got.caps) {
    const r = el("rect", { x: c.x * U, y: c.y * V, width: Math.max(1, c.w * U - G), height: Math.max(1, c.h * V - G), rx: 1.2, class: `lane-keys__${c.kind === "space" ? "s" : c.kind === "mod" && !c.pad ? "m" : "a"}` });
    if (c.rot) { const px = (c.px / 70) * U, py = ((c.py || 0) / 62) * V, a = (c.rot * Math.PI) / 180; r.setAttribute("transform", `rotate(${c.rot} ${px} ${py})`); for (const [x, y] of [[c.x * U, c.y * V], [(c.x + c.w) * U, c.y * V], [c.x * U, (c.y + c.h) * V], [(c.x + c.w) * U, (c.y + c.h) * V]]) { const X = px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), Y = py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a); x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); } }
    all.push(r); if (c.code && !by.has(c.code)) by.set(c.code, r);
  }
  svg.setAttribute("viewBox", `${x0 - 4} ${y0 - 4} ${x1 - x0 + 8 - G} ${y1 - y0 + 8 - G}`);
  svg.append(el("rect", { x: x0 - 3.5, y: y0 - 3.5, width: x1 - x0 + 7 - G, height: y1 - y0 + 7 - G, rx: 4, class: "lane-keys__case" }), ...all);
  let last = -1, down = null;
  return {
    el: svg,
    at(i, text) {
      const n = Math.floor(i); if (n === last) return; last = n;
      if (down) down.removeAttribute("data-down");
      const ch = n > 0 ? text[n - 1] : "", cell = ch && keyCellFor(ch, lay); down = ch === " " ? by.get("Space") || null : (cell && by.get(cell.code)) || null;
      if (down) down.setAttribute("data-down", "");
    },
    rest() { if (down) down.removeAttribute("data-down"); down = null; },
  };
}
const ofValues = async (worn, r, layout) => { const skin = await skinOfValues({ ...worn.values, board: r.keycaps === "ink" ? "" : worn.values.board }); return laneKeys(worn.form || r.form || "60", layout, (skin && skin.vars) || {}); };
/* Your own, from this browser. */
export async function myKeys() {
  try { const p = getActive() || {}, prefs = p.preferences || {}, k = buildsNow(p), b = k.builds.find((x) => x.id === k.active) || k.builds[0], worn = wornFor(p); return await ofValues(worn, resolveBuild(prefs, b, worn), drawnLayout(prefs, (p.settings || {}).layout || "qwerty")); } catch { return null; }
}
/* The keyboard of the person with this codename, or null. */
export async function keysOf(handle) {
  try {
    const p = await getPublicProfile(handle), s = p && p.summary, pub = s && s.show && s.show.keyboard ? checked(s.build) : null; if (!pub) return null;
    const { worn, r } = wearOf(pub);
    return await ofValues(worn, r, s.fav && typeof s.fav.layout === "string" ? s.fav.layout : "qwerty");
  } catch { return null; }
}
