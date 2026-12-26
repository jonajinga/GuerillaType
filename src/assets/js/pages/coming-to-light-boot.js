/* Coming to Light (/practice/coming-to-light/): the game is games/light.js,
   run by the shared game shell (games/shell.js). This script also paints the
   three ways a picture can take shape, and the pictures under the start
   screen, pale until their story has been typed. Pressing one starts it.
   ?picture=<id> in the address chooses one; ?mode=daily is the shell's. */
import { runGame } from "../games/shell.js";
import game, { ORDER, COUNTS, foundNow, picture, dayPicture, choose, onPicture, wayNow, blurNow, WAYS } from "../games/light.js";
import { nameOf } from "../games/light-day.js";
import { writePreference } from "../util/pref-write.js";
import { speedText } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const asked = new URLSearchParams(location.search).get("picture");
if (asked) choose(ORDER.includes(asked) ? asked : null);
runGame(game);

const root = $("gx"), start = $("game-start"), list = $("ctl-list"), word = start.lastChild;
const modes = [...document.querySelectorAll("[data-gx-mode]")], single = modes[0];
const alone = () => single.getAttribute("aria-pressed") === "true";
if (asked && ORDER.includes(asked) && !alone()) single.click();

/* The way it takes shape: a look, kept with the profile. */
const ways = [...document.querySelectorAll("[data-gx-way]")], name = document.querySelector("#gx-waynow b");
function paintWays() { const now = wayNow(); for (const b of ways) { const on = b.dataset.gxWay === now; b.setAttribute("aria-pressed", String(on)); if (on) name.textContent = b.getAttribute("aria-label"); } }
for (const b of ways) b.addEventListener("click", () => { if (WAYS.includes(b.dataset.gxWay)) writePreference("lightWay", b.dataset.gxWay, { quiet: true }); paintWays(); });

/* Whether a mistake stays blurred at the end, to be gone back to. */
const blur = $("gx-blur"), paintBlur = () => blur.setAttribute("aria-checked", String(blurNow()));
blur.addEventListener("click", () => { writePreference("lightBlur", !blurNow(), { quiet: true }); paintBlur(); });

const short = (figures, said) => `<span aria-hidden="true">${figures}</span><span class="visually-hidden">${said}</span>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function words() {
  const found = foundNow(), n = Object.keys(found).length;
  if ($("ctl-all") && ORDER.slice(FIRST).some((id) => found[id])) showAll();
  word.textContent = `Start with ${nameOf(alone() ? picture() : dayPicture())}`;
  $("ctl-found").innerHTML = short(`${n}/${ORDER.length}`, `${n} of ${ORDER.length} pictures typed`);
  for (const b of list.querySelectorAll("[data-id]")) {
    const f = found[b.dataset.id]; b.toggleAttribute("data-found", !!f);
    b.querySelector("small").innerHTML = f ? `${short(`${f.c}/${COUNTS[b.dataset.id]}`, `${f.c} of ${COUNTS[b.dataset.id]} lines clear`)} <b>${speedText(f.w)}</b>` : "";
  }
}
/* The first of them, and in the last place a press that shows the rest, so
   the page is no longer than it was with twenty. The rest are on a sheet of
   their own (scripts/light-pictures.mjs), which is fetched when they show. */
const SHEET = 20, FIRST = SHEET - 1;
const at = (i) => { const k = i < SHEET ? i : i - SHEET, rows = i < SHEET ? SHEET / 5 : Math.ceil((ORDER.length - SHEET) / 5); return `${(k % 5) * 25}% ${rows > 1 ? (Math.floor(k / 5) / (rows - 1)) * 100 : 0}%`; };
list.innerHTML = ORDER.map((id, i) => `<li${i < FIRST ? "" : " hidden"}><button type="button" data-id="${id}"><i class="ctl__thumb${i < SHEET ? "" : " ctl__thumb--more"}" style="background-position:${at(i)}" aria-hidden="true"></i><span>${esc(nameOf(id))}</span><small></small></button></li>`).join("") + '<li><button type="button" class="ctl__all" id="ctl-all">Show all</button></li>';
function showAll() { for (const li of list.children) li.hidden = false; $("ctl-all").parentNode.remove(); }
$("ctl-all").addEventListener("click", () => { showAll(); list.children[FIRST].firstChild.focus(); });
list.addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (!b) return; if (!alone()) single.click(); choose(b.dataset.id); start.click(); });
const fresh = () => { words(); paintWays(); paintBlur(); };
onPicture(fresh); fresh();
new MutationObserver(() => { if (/^(start|end)$/.test(root.dataset.state)) fresh(); }).observe(root, { attributes: true, attributeFilter: ["data-state"] });
{ const o = new MutationObserver(words); for (const b of modes) o.observe(b, { attributes: true, attributeFilter: ["aria-pressed"] }); }
for (const e of ["gt:profiles-saved", "gt:synced"]) addEventListener(e, () => { if (!$("ctl").offsetParent) return; fresh(); });
