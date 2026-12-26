/* The games page's loops (src/games.njk): a few seconds of real play over
   each tile's picture, silent, and one at a time.

   With a pointer that hovers, a tile's loop plays while it is pointed at,
   or while the keyboard is on it, and stops as it is left. On a phone the
   row nearest the middle of the screen plays: each of its two tiles once
   through, one and then the other, five seconds and no more for each (WCAG
   2.2.2). The row rests on its pictures until it has left the middle and
   come back. In a row that scrolls sideways, as the welcome's does
   (src/welcome.njk), the tiles in view are the row.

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
/* The row in the middle, and how many of its tiles have played. */
let row = [], turn = 0;
/* A phone's narrow columns have pictures and loops of their own. */
const narrow = matchMedia("(max-width: 599.98px)");
const loopOf = (tile) => (narrow.matches ? tile.dataset.loopSquare : tile.dataset.loop);
/* A tile whose loop did not come is not asked again on this visit: taking
   the loop from under a still pointer would count as pointing anew. */
const failed = new Set();

function stop() {
  clearTimeout(wait);
  const v = video;
  now = video = null;
  if (!v) return;
  v.classList.remove("is-on");
  setTimeout(() => { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); }, 160);
}

function play(tile, { after = 0, then = null } = {}) {
  if (tile === now) return;
  stop();
  if (!tile || failed.has(tile) || !allowed()) return;
  now = tile;
  /* A pointer on its way across the page asks for nothing. */
  wait = setTimeout(() => {
    const v = document.createElement("video");
    v.muted = v.defaultMuted = v.playsInline = true;
    v.loop = !then;
    v.tabIndex = -1;
    v.disablePictureInPicture = true;
    v.setAttribute("aria-hidden", "true");
    const mine = () => video === v;
    v.addEventListener("playing", () => { if (mine()) v.classList.add("is-on"); }, { once: true });
    const lost = () => { if (mine()) { failed.add(tile); stop(); if (then) then(); } };
    v.addEventListener("error", lost);
    v.addEventListener("ended", () => { if (mine()) { stop(); then(); } });
    v.src = loopOf(tile);
    video = v;
    tile.querySelector(".game-tile__pic").append(v);
    v.play().catch(lost);
  }, after);
}

const tileOf = (e) => e.target.closest(".game-tile");
grid.addEventListener("pointerover", (e) => { if (hovers.matches && e.pointerType !== "touch" && tileOf(e)) play(tileOf(e), { after: 90 }); });
grid.addEventListener("pointerout", (e) => { if (hovers.matches && now && now.contains(e.target) && !now.contains(e.relatedTarget) && !now.matches(":focus-visible")) stop(); });
grid.addEventListener("focusin", (e) => { if (hovers.matches && e.target.matches(":focus-visible") && tileOf(e)) play(tileOf(e), { after: 90 }); });
grid.addEventListener("focusout", (e) => { if (hovers.matches && now === tileOf(e) && !now?.matches(":hover")) stop(); });

/* With no pointer to say which: the row whose pictures are nearest the
   middle, once the page has come to rest. */
function next() {
  while (turn < row.length && failed.has(row[turn])) turn++;
  if (turn < row.length) play(row[turn], { then: () => { turn++; next(); } });
}
function nearest() {
  if (hovers.matches) return;
  const seen = [...grid.querySelectorAll(".game-tile")].map((tile) => {
    const r = tile.querySelector(".game-tile__pic").getBoundingClientRect();
    return { tile, far: Math.abs((r.top + r.bottom) / 2 - innerHeight / 2), whole: r.height > 0 && Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) >= r.height * 0.75 && Math.min(r.right, innerWidth) - Math.max(r.left, 0) >= r.width * 0.75 };
  }).filter((x) => x.whole).sort((a, b) => a.far - b.far);
  const best = seen.filter((x) => x.far < seen[0].far + 8).map((x) => x.tile);
  if (best[0] === row[0] && best.length === row.length) { if (!now) next(); return; }
  stop();
  row = best;
  turn = 0;
  next();
}
let settle = 0;
const soon = () => { clearTimeout(settle); settle = setTimeout(nearest, 140); };
/* Heard on its way down, so that a row's own scroll is heard too. */
addEventListener("scroll", soon, { passive: true, capture: true });
addEventListener("resize", soon);
for (const q of [hovers, narrow]) q.addEventListener("change", () => { stop(); row = []; soon(); });
onMotionChange((ok) => { if (ok) soon(); else stop(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else soon(); });
addEventListener("pagehide", stop);
if (document.readyState === "complete") soon(); else addEventListener("load", soon, { once: true });
