/* World by World (/practice/world-by-world/): the game is games/worlds.js, run
   by the shared game shell (games/shell.js). This script also draws the worlds
   under the start screen, in groups; the one a story
   was just told in is open. Pressing a world starts it. ?world=mars in the address
   chooses one. */
import { runGame } from "../games/shell.js";
import game, { ORDER, GROUPS, nameOf, inLine, foundNow, world, worldOf, fetchWorld, choose, onWorld } from "../games/worlds.js";
import { COUNTS } from "../games/worlds-index.js";
import { drawWorld } from "../games/worlds-chart.js";
import { speedText } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const asked = new URLSearchParams(location.search).get("world"); if (asked) choose(asked.toLowerCase());
runGame(game);

const root = $("gx"), start = $("game-start"), word = start.lastChild, list = $("wbw-list");
const short = (figures, said) => `<span aria-hidden="true">${figures}</span><span class="visually-hidden">${said}</span>`;
list.innerHTML = GROUPS.map(([name, ids]) => `<details class="wbw__group"><summary><h3>${name}</h3><small></small></summary><ul class="wbw__list">${ids.map((id) => `<li><button type="button" data-world="${id}"><canvas width="1" height="1" aria-hidden="true"></canvas><span>${nameOf(id)}</span><small></small></button></li>`).join("")}</ul></details>`).join("");
const groups = [...list.children];
const cells = [...list.querySelectorAll("[data-world]")]; let seen = false, turn = 0; const drawn = new Map();
/* The pictures: a dark ball at once for one not found, and those found as
   their files come. */
async function draw() {
  if (!seen || !list.offsetParent) return; const mine = ++turn, found = foundNow(), dpr = Math.min(2, devicePixelRatio || 1);
  for (const b of cells) {
    const id = b.dataset.world, c = b.firstElementChild, size = c.clientWidth; if (!size) continue; const key = `${size},${dpr},${!!found[id]}`; if (drawn.get(id) === key) continue;
    if (found[id] && !await fetchWorld(id)) continue; if (mine !== turn) return;
    await drawWorld(c, { size, dpr, ringed: id === "saturn", way: id === "outward", world: found[id] ? worldOf(id) : null, still: () => mine !== turn }); if (mine !== turn) return; drawn.set(id, key);
  }
}
function fresh(told) {
  const found = foundNow(), n = Object.keys(found).length; word.textContent = `Start with ${inLine(world())}`;
  $("wbw-found").innerHTML = short(`${n}/${ORDER.length}`, `${n} of ${ORDER.length} worlds found`);
  for (const b of cells) { const id = b.dataset.world, f = found[id]; b.lastElementChild.innerHTML = f ? `${short(`${f.c}/${COUNTS[id]}`, `${f.c} of ${COUNTS[id]} lines clear`)}<b>${speedText(f.w)}</b>` : `<span class="visually-hidden">${COUNTS[id]} lines, not found yet</span>`; }
  groups.forEach((d, i) => { const ids = GROUPS[i][1], f = ids.filter((id) => found[id]).length; d.querySelector("summary small").innerHTML = short(`${f}/${ids.length}`, `${f} of ${ids.length} found`); if (told && told.done) d.open = ids.includes(told.id); });
  requestAnimationFrame(draw);
}
onWorld(fresh); fresh();
list.addEventListener("click", (e) => { const b = e.target.closest("[data-world]"); if (b) { choose(b.dataset.world); start.click(); } });
if (window.IntersectionObserver) new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { seen = true; io.disconnect(); draw(); } }, { rootMargin: "300px" }).observe(list); else { seen = true; draw(); }
for (const d of groups) d.addEventListener("toggle", () => requestAnimationFrame(draw));
new ResizeObserver(() => draw()).observe(list);
/* Back from a round, and another profile: the worlds are what it found. */
new MutationObserver(() => { if (/^(start|end)$/.test(root.dataset.state)) fresh(); }).observe(root, { attributes: true, attributeFilter: ["data-state"] });
for (const e of ["gt:profiles-saved", "gt:synced"]) addEventListener(e, () => { if (list.offsetParent) fresh(); });
