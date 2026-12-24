/* Star by Star (/practice/star-by-star/): the game is games/constellations.js,
   run by the shared game shell (games/shell.js). This script also draws the
   chart under it: two maps, and a list of the constellations that can be
   typed. Pressing one of the list starts it. ?figure=Leo in the address
   chooses one. */
import { runGame } from "../games/shell.js";
import game, { ORDER, nameOf, inLine, foundNow, figure, dayFigure, choose, onFigure } from "../games/constellations.js";
import { FIGURES } from "../games/constellation-field.js";
import { COUNTS as lines } from "../games/constellations-index.js";
import { fetchFigure, pictureOf } from "../games/constellations-figures.js";
import { drawChart } from "../games/constellations-chart.js";
import { speedText } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const asked = new URLSearchParams(location.search).get("figure");
if (asked) choose(ORDER.find((c) => c.toLowerCase() === asked.toLowerCase()) || null);
runGame(game);

const root = $("gx"), start = $("game-start"), box = $("sbs"), maps = $("sbs-maps"), said = $("sbs-said"), list = $("sbs-list"), all = $("sbs-all");
const word = start.lastChild;
/* A constellation of its own is the first tab's; a night chooses its own. */
const modes = [...document.querySelectorAll("[data-gx-mode]")], single = modes[0];
const alone = () => single.getAttribute("aria-pressed") === "true";
const today = () => !!document.querySelector('[data-gx-mode="daily"][aria-pressed="true"]');
const play = (con) => { if (!alone()) single.click(); choose(con); start.click(); };

/* The page may be any theme, a person's own too, so the chart asks the
   ground itself whether it is dark. */
const dark = () => { const c = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [255, 255, 255]).map(Number); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] < 128; };
let seen = false, drawn = "", sides = [], coming = false;
/* The pictures of the constellations found come after the chart is up, a few
   at a time, and it is drawn again when the last of them is here. */
async function pictures(found) {
  const need = Object.keys(found).filter((c) => !pictureOf(c)); if (!need.length || coming) return; coming = true;
  await Promise.all(Array.from({ length: 6 }, async () => { for (let c; (c = need.shift());) await fetchFigure(c); }));
  coming = false; requestAnimationFrame(draw);
}
function draw() {
  if (!seen || !box.offsetParent) return;
  const found = foundNow(), room = maps.querySelector("figure").clientWidth, size = Math.floor(Math.min(room, 640)), had = Object.keys(found).filter(pictureOf).length, key = JSON.stringify([size, dark(), found, had]);
  if (!size || key === drawn) return; drawn = key;
  sides = [["sbs-north", 1], ["sbs-south", -1]].map(([id, side]) => drawChart($(id), { size, side, dark: dark(), found, next: ORDER, dpr: Math.min(2, devicePixelRatio || 1) }));
  pictures(found);
}
/* A count as figures, and in words for a screen reader. */
const short = (figures, said) => `<span aria-hidden="true">${figures}</span><span class="visually-hidden">${said}</span>`;
let whole = false;
function words() {
  const found = foundNow(), n = Object.keys(found).length;
  word.textContent = alone() ? `Start with ${inLine(figure())}` : today() ? `Start with ${inLine(dayFigure())}` : "Start";
  $("sbs-found").innerHTML = short(`${n}/${FIGURES.length}`, `${n} of ${FIGURES.length} constellations found`);
  /* The list holds the next three and up to six of those found, the ones
     with a star in haze first, so that the page does not grow with the sky.
     The rest are on the chart, and All opens them here for whoever cannot
     use a picture. */
  const near = ORDER.filter((c) => !found[c]).slice(0, 3), hazy = (c) => found[c].c < lines[c], mine = ORDER.filter((c) => found[c]).sort((a, b) => hazy(b) - hazy(a)).slice(0, 6), rows = whole ? ORDER : ORDER.filter((c) => mine.includes(c) || near.includes(c));
  list.innerHTML = rows.map((c) => { const f = found[c]; return `<li><button type="button" data-con="${c}"><span>${nameOf(c)}</span><small>${f ? `${short(`${f.c}/${lines[c]}`, `${f.c} of ${lines[c]} stars clear`)}<b>${speedText(f.w)}</b>` : short(`0/${lines[c]}`, `${lines[c]} stars, not found yet`)}</small></button></li>`; }).join("");
  all.hidden = rows.length === ORDER.length;
}
function fresh() { words(); requestAnimationFrame(draw); }
onFigure(fresh); fresh();
all.addEventListener("click", () => {
  const had = new Set([...list.querySelectorAll("[data-con]")].map((b) => b.dataset.con)); whole = true; words();
  const first = [...list.querySelectorAll("[data-con]")].find((b) => !had.has(b.dataset.con)); if (first) first.focus();
});
list.addEventListener("click", (e) => { const b = e.target.closest("[data-con]"); if (b) play(b.dataset.con); });
["sbs-north", "sbs-south"].forEach((id, i) => $(id).addEventListener("click", (e) => {
  const f = sides[i] && sides[i].at(e.offsetX, e.offsetY); if (!f) return;
  said.textContent = "";
  if (lines[f.con]) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = `Type ${inLine(f.con)}`; b.onclick = () => play(f.con); said.append(b); }
  else said.textContent = `${f.name}. Its story is not here yet.`;
}));
if (window.IntersectionObserver) new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { seen = true; io.disconnect(); draw(); } }, { rootMargin: "300px" }).observe(maps); else { seen = true; draw(); }
new ResizeObserver(() => draw()).observe(maps);
new MutationObserver(() => requestAnimationFrame(draw)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
/* Back from a round, and another profile: the chart is what that profile found. */
new MutationObserver(() => { if (/^(start|end)$/.test(root.dataset.state)) fresh(); }).observe(root, { attributes: true, attributeFilter: ["data-state"] });
{ const o = new MutationObserver(words); for (const b of modes) o.observe(b, { attributes: true, attributeFilter: ["aria-pressed"] }); }
for (const e of ["gt:profiles-saved", "gt:synced"]) addEventListener(e, () => { if (!box.offsetParent) return; fresh(); });
