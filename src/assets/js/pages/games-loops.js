/* The games page's loops (src/games.njk): a few seconds of real play over
   each tile's picture, silent, and one at a time.

   With a pointer that hovers, a tile's loop plays while it is pointed at,
   or while the keyboard is on it, and stops as it is left. On a phone the
   tile nearest the middle of the screen plays, once through, five seconds
   and no more (WCAG 2.2.2), and rests on its picture until it has left the
   middle and come back.

   A loop is asked for only as it is about to play. None is with motion off,
   on a device that asks for less, or with the phone's data saver on. If it
   does not come, or may not play, the picture is there as it was: nothing
   on the page waits for a loop or is told of one. It is decoration, so it
   is hidden from a screen reader, takes no press, and the whole tile is
   one link to its game. */
import { motionAllowed, onMotionChange } from "../util/motion.js";

const grid = document.querySelector(".game-grid");
const hovers = matchMedia("(hover: hover) and (pointer: fine)");
const allowed = () => motionAllowed() && !(navigator.connection && navigator.connection.saveData) && !document.hidden;

let now = null, video = null, wait = 0;
/* The tile that has played through and is still in the middle. */
let rested = null;
/* A tile whose loop did not come is not asked again on this visit: taking
   the loop from under a still pointer would count as pointing anew. */
const failed = new Set();

function stop() {
  clearTimeout(wait);
  const v = video;
  now = video = null;
  if (!v) return;
  v.classList.remove("is-on");
  setTimeout(() => { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); }, 260);
}

function play(tile, { after = 0, once = false } = {}) {
  if (tile === now) return;
  stop();
  if (!tile || !tile.dataset.loop || failed.has(tile) || !allowed()) return;
  now = tile;
  /* A pointer on its way across the page asks for nothing. */
  wait = setTimeout(() => {
    const v = document.createElement("video");
    v.muted = v.defaultMuted = v.playsInline = true;
    v.loop = !once;
    v.tabIndex = -1;
    v.disablePictureInPicture = true;
    v.setAttribute("aria-hidden", "true");
    const mine = () => video === v;
    v.addEventListener("playing", () => { if (mine()) v.classList.add("is-on"); }, { once: true });
    v.addEventListener("error", () => { if (mine()) { failed.add(tile); stop(); } });
    v.addEventListener("ended", () => { if (mine()) { rested = tile; stop(); } });
    v.src = tile.dataset.loop;
    video = v;
    tile.querySelector(".game-tile__pic").append(v);
    v.play().catch(() => { if (mine()) { failed.add(tile); stop(); } });
  }, after);
}

const tileOf = (e) => e.target.closest(".game-tile");
grid.addEventListener("pointerover", (e) => { if (hovers.matches && e.pointerType !== "touch" && tileOf(e)) play(tileOf(e), { after: 90 }); });
grid.addEventListener("pointerout", (e) => { if (hovers.matches && now && now.contains(e.target) && !now.contains(e.relatedTarget) && !now.matches(":focus-visible")) stop(); });
grid.addEventListener("focusin", (e) => { if (hovers.matches && e.target.matches(":focus-visible") && tileOf(e)) play(tileOf(e), { after: 90 }); });
grid.addEventListener("focusout", (e) => { if (hovers.matches && now === tileOf(e) && !now?.matches(":hover")) stop(); });

/* With no pointer to say which: the tile whose picture is nearest the
   middle, once the page has come to rest. */
function nearest() {
  if (hovers.matches) return;
  let best = null, far = Infinity;
  for (const t of grid.querySelectorAll("[data-loop]")) {
    const r = t.querySelector(".game-tile__pic").getBoundingClientRect();
    const d = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2);
    if (r.height && Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) >= r.height * 0.75 && d < far - 1) { far = d; best = t; }
  }
  if (best !== rested) rested = null;
  if (!best) stop(); else if (best !== rested) play(best, { once: true });
}
let settle = 0;
const soon = () => { clearTimeout(settle); settle = setTimeout(nearest, 140); };
addEventListener("scroll", soon, { passive: true });
addEventListener("resize", soon);
hovers.addEventListener("change", () => { stop(); soon(); });
onMotionChange((ok) => { if (ok) soon(); else stop(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else soon(); });
addEventListener("pagehide", stop);
if (document.readyState === "complete") soon(); else addEventListener("load", soon, { once: true });
