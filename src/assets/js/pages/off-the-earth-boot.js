/* Off the Earth (/practice/off-the-earth/): the game is games/off-the-earth.js,
   run by the shared game shell (games/shell.js). This script also draws the
   chapters under the start screen; pressing one starts it, and the one that
   Start begins is in heavier type. ?chapter=moon in
   the address chooses one. */
import { runGame } from "../games/shell.js";
import game, { ORDER, NAMES, COUNTS, foundNow, chapterNow, choose, onChapter } from "../games/off-the-earth.js";
import { pictureOf } from "../games/off-the-earth-sky.js";
import { speedText } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id), asked = new URLSearchParams(location.search).get("chapter"); if (asked) choose(asked.toLowerCase());
runGame(game);

const root = $("gx"), start = $("game-start"), list = $("oe-list");
const short = (figures, said) => `<span aria-hidden="true">${figures}</span><span class="visually-hidden">${said}</span>`;
list.innerHTML = ORDER.map((id) => `<li><button type="button" data-chapter="${id}"><img src="${pictureOf(`cover-${id}`)}" alt="" width="480" height="300" loading="lazy" decoding="async"><span>${NAMES[id]}</span><small></small></button></li>`).join("");
function fresh() {
  const found = foundNow(), next = chapterNow();
  for (const b of list.querySelectorAll("[data-chapter]")) { const id = b.dataset.chapter, f = found[id], of = COUNTS[id] - 1; if (id === next) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); b.lastElementChild.innerHTML = f ? `${short(`${f.c}/${of}`, `${f.c} of ${of} lines clear`)}<b>${speedText(f.w)}</b>` : ""; }
}
onChapter(fresh); fresh();
list.addEventListener("click", (e) => { const b = e.target.closest("[data-chapter]"); if (b) { choose(b.dataset.chapter); start.click(); } });
/* Back from a round, and another profile: the chapters are what it told. */
new MutationObserver(() => { if (/^(start|end)$/.test(root.dataset.state)) fresh(); }).observe(root, { attributes: true, attributeFilter: ["data-state"] });
for (const e of ["gt:profiles-saved", "gt:synced"]) addEventListener(e, fresh);
