/* The live scene: node art/quarters/iso/scene/scene-page.mjs -> scene/scene.html (scene.mjs runs it last).

   One self-contained page: the room and the house's outside as inline SVG, one shared <style> with every
   token for both themes and the three times, anime.js 4.5.0 (MIT, its notice kept) inlined, and a small
   script that moves things, flips the switches and makes the sounds. Everything that moves is an anime.js
   animation kept in one set, so reduced motion can stop them all and the check can count them. */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildInside, gorillaSvg, dogSvg, K_MARK, K_DOG } from "./inside.mjs";
import { paintInside, STATE_CSS, SWITCHES } from "./paint.mjs";
import { buildOutside, paintOutside } from "./outside.mjs";
import { tokens, cssDecl, usedNames, PAGES } from "./lib.mjs";
import { POSES } from "./figures.mjs";
import { switchPoses } from "./switches.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const S = 64, OS = 40, f = S / K_MARK, fd = S / K_DOG;
const ANIME = "/home/user/GuerillaType/src/assets/vendor/animejs-4.5.0";

/* the <g> that opens at index i, through its matching close */
function gAt(s, i) {
  let d = 0, j = i;
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = i;
  for (let m; (m = re.exec(s)); ) { d += m[0] === "</g>" ? -1 : 1; if (d === 0) { j = m.index + 4; break; } }
  return [i, j];
}
const findG = (s, attr) => gAt(s, s.indexOf(`<g ${attr}`));
const replaceG = (s, attr, fn) => { const [a, b] = findG(s, attr); return s.slice(0, a) + fn(s.slice(a, b)) + s.slice(b); };
const inner = (g) => g.slice(g.indexOf(">") + 1, -4);

/* ---- the room, with what moves put in ---- */
const sc = buildInside({ S, pre: "i" });
const base = paintInside(sc);
let room = base.body;
// the door: a flipbook, one frame each 7.5 degrees
const frames = [];
for (let a = 0; a <= 90; a += 7.5) {
  const b = paintInside(buildInside({ S, pre: "i", door: a })).body;
  frames.push(`<g class="df" data-a="${a}"${a ? ' visibility="hidden"' : ""}>${inner(b.slice(...findG(b, 'data-id="door"')))}</g>`);
}
room = replaceG(room, 'data-id="door"', (g) => g.slice(0, g.indexOf(">") + 1) + frames.join("") + "</g>");
// the gorilla at the desk: its typing frames (the near hand down, the far hand down) and, at night, a sleepy face
const G = sc.G, tap = (i, dy) => ({ ...G.pose, hands: G.pose.hands.map((h, k) => (k === i ? { ...h, at: [h.at[0], h.at[1] + dy] } : h)) });
const deskG = [
  `<g class="tap tap0 not-night">${gorillaSvg(G.pose, "focused", G.sx, G.sy, G.f, G.hip)}</g>`,
  `<g class="tap tap1 not-night" visibility="hidden">${gorillaSvg(tap(0, 5), "focused", G.sx, G.sy, G.f, G.hip)}</g>`,
  `<g class="tap tap2 not-night" visibility="hidden">${gorillaSvg(tap(1, 5), "focused", G.sx, G.sy, G.f, G.hip)}</g>`,
  `<g class="only-night">${gorillaSvg(G.pose, "sleepy", G.sx, G.sy, G.f, G.hip)}</g>`,
];
room = replaceG(room, 'data-id="gorilla"', (g) => g.slice(0, g.indexOf(">") + 1).replace("<g ", '<g id="deskGor" ') + deskG.join("") + "</g>");
room = room.replace('<g data-id="dog"', '<g id="bedDog" data-id="dog"');
// the cursor on the screen: a bar at the end of the last line of text, blinking
{
  const m = room.match(/<path class="screen" d="([^"]*)" fill="none"/);
  const pts = m ? [...m[1].matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((q) => [+q[1], +q[2]]) : [[0, 0]];
  const [x, y] = pts[pts.length - 1];
  room = room.replace(m[0], `<path id="cursor" d="M${(x + 1.6).toFixed(1)} ${(y - 4.2).toFixed(1)}l2.1 1.2v4.3l-2.1 -1.2Z" fill="var(--sx-screen-ink)"/>` + m[0]);
}
// the figures that move: each pose drawn at its ground point (0, 0), shown one at a time; a shadow under it
const shadowE = (rx, ry) => `<ellipse cx="${(0.06 * S).toFixed(1)}" cy="${(0.02 * S).toFixed(1)}" rx="${(rx * S).toFixed(1)}" ry="${(ry * S).toFixed(1)}" fill="var(--sx-shadow)" fill-opacity=".34" filter="url(#ib1)"/>`;
// the rim light sits on one group that is never mirrored (the filter's offsets are in screen px), so a figure
// facing left is lit from the same side as one facing right
const gPose = (pn, face) => gorillaSvg(POSES[pn], face, 0, 0, f, [POSES[pn].hip[0], 450], false, "gorilla", false);
const gPoseOf = (pose, face = "plain") => gorillaSvg(pose, face, 0, 0, f, [pose.hip[0], 450], false, "gorilla", false);

const { REACH, SWITCH_CFG } = switchPoses(sc, f);

const mGor = `<g id="mGor" data-id="gorilla-floor" style="display:none" transform="translate(0 0)">${shadowE(0.5, 0.2)}<g class="rimwrap" filter="url(#mrim)"><g class="mir">`
  + ["idle", "walk1", "walk2", "stretch"].map((pn) => `<g class="gp" data-p="${pn}"${pn === "idle" ? "" : ' visibility="hidden"'}>${gPose(pn, "plain")}</g>`).join("")
  + Object.entries(REACH).map(([id, ps]) => ps.map((p, i) => `<g class="gp" data-p="r-${id}-${i}" visibility="hidden">${gPoseOf(p, "plain")}</g>`).join("")).join("")
  + `<g class="gp" data-p="greet" visibility="hidden">${gPose("idle", "surprised")}</g></g></g></g>`;
const RUNS = ["runA", "runC", "runB", "runD"];
const mDog = `<g id="mDog" data-id="dog-floor" style="display:none" transform="translate(0 0)">${shadowE(0.36, 0.13)}<g class="rimwrap" filter="url(#mrim)"><g class="mir">`
  + ["sit", ...RUNS].map((pn, i) => `<g class="dp" data-p="${pn}"${i ? ' visibility="hidden"' : ""}>${dogSvg(pn, 0, 0, fd, false, "dog", false)}</g>`).join("") + `</g></g></g>`;
room = replaceG(room, 'class="l-things"', (g) => g.slice(0, -4) + mGor + mDog + "</g>");

/* ---- the outside (summer), with falling leaves over the trees ---- */
const osc = buildOutside({ S: OS, season: "summer", pre: "o" });
const out = paintOutside(osc);
let outside = out.body;
{
  let lv = "";
  const tops = [[7.9, 5.6, 2.0], [-4.2, 5.9, 2.3]];
  tops.forEach(([x, y, k], t) => { const [ax, ay] = osc.R.pj(x, y, 0); for (let i = 0; i < 3; i++) lv += `<ellipse class="leaf" data-x="${(ax + (i - 1) * 0.5 * OS).toFixed(1)}" data-y="${(ay - k * 1.05 * OS).toFixed(1)}" data-g="${ay.toFixed(1)}" cx="0" cy="0" rx="${(0.11 * OS).toFixed(1)}" ry="${(0.055 * OS).toFixed(1)}" fill="var(--vb-leaf${i === 1 ? "-hi" : ""})" stroke="var(--sx-edge)" stroke-width=".6" visibility="hidden"/>`; });
  outside = outside.replace('<g class="l-weather">', `<g class="l-leaves">${lv}</g><g class="l-weather">`);
}

/* ---- one style for both: every token, per theme and time ---- */
const used = usedNames(room + outside);
let css = "";
for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) { const tk = tokens(m, t); css += `.sx.m-${m}.t-${t}{${cssDecl(tk, used.filter((n) => tk[n] != null))}}`; }
css += STATE_CSS;

const anime = fs.readFileSync(path.join(ANIME, "anime.js"), "utf8").replace(/export\s*\{\s*(\w+)\s+as\s+animate\s*\}\s*;?/, "window.anime={animate:$1};");
const license = fs.readFileSync(path.join(ANIME, "LICENSE"), "utf8").trim();
const svgOpen = (vb, id, label) => `<svg id="${id}" class="sx m-light t-day" viewBox="${vb.join(" ")}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">`;

const btn = (id, label, extra = "") => `<button type="button" id="${id}"${extra}>${label}</button>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The quarters scene, live</title>
<style>
:root{color-scheme:light dark}
body{margin:0;font:15px/1.45 Inter,system-ui,sans-serif;background:${PAGES.light};color:#2b2219}
body.dark{background:${PAGES.dark};color:#eee6d8}
main{max-width:1180px;margin:0 auto;padding:16px}
h1{font-size:20px;margin:0 0 4px}
p{margin:0 0 10px;max-width:60ch}
.bar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;align-items:center}
.bar span{font-weight:600;margin-right:4px}
button{font:inherit;padding:6px 12px;border-radius:8px;border:1.5px solid currentColor;background:transparent;color:inherit;cursor:pointer;white-space:normal}
button[aria-pressed="true"]{background:#2b2219;color:#f4f1ea}
body.dark button[aria-pressed="true"]{background:#eee6d8;color:#1d1c1a}
button:focus-visible{outline:3px solid #c8372d;outline-offset:2px}
svg{display:block;width:100%;height:auto}
.pane{position:relative}
.ghost{position:absolute;left:0;top:0;pointer-events:none}
.views{display:grid;grid-template-columns:1fr;gap:12px}
@media (min-width:900px){.views{grid-template-columns:1.1fr 1fr;align-items:center}}
${css}
</style></head><body>
<main>
<h1>The quarters, live</h1>
<p>The Bungalow's main room and its outside. Press a button to move things; sound starts only after a press, and the Mute button silences it.</p>
<div class="bar" role="group" aria-label="Moves"><span>Moves</span>${btn("walk", "Walk")}${btn("stretch", "Stretch")}${btn("door", "Open the door", ' aria-pressed="false"')}${btn("greet", "The pet greets you")}</div>
<div class="bar" role="group" aria-label="Time"><span>Time</span>${btn("t-day", "Day", ' aria-pressed="true"')}${btn("t-dusk", "Dusk", ' aria-pressed="false"')}${btn("t-night", "Night", ' aria-pressed="false"')}</div>
<div class="bar" role="group" aria-label="Switches"><span>Switches</span>${btn("s-lamp", "Lamp", ' aria-pressed="false"')}${btn("s-radio", "Radio", ' aria-pressed="false"')}${btn("s-fire", "Fireplace", ' aria-pressed="false"')}${btn("s-lights", "Lights", ' aria-pressed="false"')}</div>
<div class="bar" role="group" aria-label="Page"><span>Page</span>${btn("mute", "Mute", ' aria-pressed="false"')}${btn("reduce", "Reduce motion", ' aria-pressed="false"')}${btn("theme", "Dark page", ' aria-pressed="false"')}</div>
<div class="views">
<div class="pane">${svgOpen(base.vb, "room", "The main room: a gorilla types at a desk, a dog sleeps in its bed by the stove")}${room}</svg></div>
<div class="pane">${svgOpen(out.vb, "yard", "The house from outside in summer, with a garden, a path, a fence and a flag")}${outside}</svg></div>
</div>
</main>
<script>
/* anime.js 4.5.0, inlined. Its license:
${license.replace(/\*\//g, "* /")}
*/
${anime}
</script>
<script>
${fs.readFileSync(path.join(here, "scene-live.js"), "utf8").replace("__S__", S).replace("__OS__", OS).replace("__CFG__", JSON.stringify({ seat: [Math.round((G.u + 0.1) * 100) / 100, Math.round((G.v + 0.5) * 100) / 100], sw: SWITCH_CFG }))}
</script>
</body></html>`;
fs.writeFileSync(path.join(here, "scene.html"), html);
console.log("scene.html", Math.round(html.length / 1024) + " KB");
