/* The end of a round in a golf match, over the game's own end card and on
   the page behind the link: the ninth green with everybody on it, one line,
   the card, and one button (plans/golf-match.md, section 8).

   Somebody signed in has their card sent at once. A guest's is sent when
   they press Send my card, and until then it is this browser's alone. */
import { keptOf, keep } from "./golf-kept.js";
import { cardHtml, standing, withMarks } from "./golf-card.js";
import { signedInHandle } from "../social/add-friend.js";
import { pageOf, why } from "./golf-match.js";
import { reasonLine } from "../lb/game-post.js";

const sum = (l) => l.reduce((a, b) => a + b, 0);

/* The place for it, made once, at the top of `root`. */
function boxIn(root) {
  let box = root.querySelector(".gm-end");
  if (box) return box;
  box = document.createElement("div");
  box.className = "gm-end";
  box.innerHTML = `<canvas class="gm-end__green" aria-hidden="true"></canvas><h2 class="gm-end__line" tabindex="-1"></h2><div class="gm-end__card"></div>
    <p class="gm-end__say" role="status"></p><div class="gm-end__acts"><button type="button" class="btn btn--primary btn--big" data-gm-go></button></div>`;
  root.prepend(box);
  return box;
}

async function paint(box, rows) {
  const { ownFigure, playerFigure } = await import("./own-figure.js"), { paintGreen } = await import("./course/green.js");
  const done = rows.filter((r) => r.done).slice(0, 4), at = done.findIndex((r) => r.you);
  const people = await Promise.all(done.map(async (r) => ({ id: r.you ? "own" : r.handle, best: r.place === 1 && done.length > 1, figureOf: r.you ? await ownFigure() : await playerFigure(r.pic, r.handle) })));
  if (at < 0 && !people.length) return;
  const go = () => { const c = box.querySelector("canvas"); if (c && c.isConnected) paintGreen(c, people); };
  /* The figures' pictures come a moment after the course. */
  go(); [250, 800, 1600].forEach((ms) => setTimeout(go, ms));
  new ResizeObserver(() => go()).observe(box.querySelector("canvas"));
}

/* How the match stands, for somebody who may see it. */
export function showStanding(root, code, match, go) {
  const box = boxIn(root), rows = withMarks(match.rows || []), over = !match.open || match.full;
  box.querySelector(".gm-end__line").textContent = standing(rows, over);
  box.querySelector(".gm-end__card").innerHTML = cardHtml(rows);
  paint(box, rows).catch(() => {});
  const b = box.querySelector("[data-gm-go]"), many = rows.filter((r) => r.done).length > 1;
  b.textContent = many || over ? "Again" : "Share the link";
  b.onclick = () => (many || over ? again(code, box) : go ? go() : share(code, box));
  return box;
}

/* A round as it stands on this device alone. */
export async function showEnd(root, code, others = []) {
  const box = boxIn(root), k = keptOf(code), b = box.querySelector("[data-gm-go]"), say = box.querySelector(".gm-end__say");
  const holes = k.card.holes, rows = [{ you: true, handle: "", done: true, holes, over: sum(holes) }, ...others.map((o) => ({ ...o, done: true, over: sum(o.holes) }))].sort((x, y) => x.over - y.over);
  rows.forEach((r) => { r.place = 1 + rows.filter((x) => x.over < r.over).length; });
  const marked = withMarks(rows);
  box.querySelector(".gm-end__line").textContent = standing(marked, false);
  box.querySelector(".gm-end__card").innerHTML = cardHtml(marked);
  paint(box, marked).catch(() => {});
  const send = async () => {
    b.disabled = true;
    say.textContent = "";
    try {
      const res = await (await import("../net/golf-api.js")).sendCard(code, { log: k.card.log, claimed: k.card.claimed, ...(k.token ? { token: k.token, note: k.note } : {}) });
      if (!res.accepted) { say.textContent = reasonLine(res.reason); b.hidden = true; return; }
      keep(code, { card: undefined });
      showStanding(root, code, res.match);
    } catch (e) { say.textContent = why(e); b.textContent = "Send my card"; }
    b.disabled = false;
    b.focus({ preventScroll: true });
  };
  b.textContent = "Send my card";
  b.onclick = send;
  if (signedInHandle()) await send();
  else { say.textContent = `The match will show your strokes and your codename, ${k.handle}.`; b.focus({ preventScroll: true }); }
}

async function share(code, box) {
  const { duelUrl } = await import("../social/open-duels.js"), url = duelUrl(code, location.origin), say = box.querySelector(".gm-end__say");
  if (navigator.share) { try { await navigator.share({ title: "Typing Golf", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); say.textContent = "Link copied."; } catch { location.assign(pageOf(code)); }
}
/* Nine other holes, for the same people. */
async function again(code, box) {
  const say = box.querySelector(".gm-end__say");
  await makeAndGo((t) => { say.textContent = t; }, signedInHandle() ? { again: code } : {});
}

/* Make a match: one press makes it, copies its link in that same press,
   since a browser lets a page copy only then, and goes to its page. */
export async function makeAndGo(say, body = {}) {
  let made;
  try {
    const api = await import("../net/golf-api.js"), box = document.querySelector("[data-comp-check]");
    const ask = (check) => api.makeMatch({ ...body, ...(check ? { check } : {}) });
    made = signedInHandle() ? await ask() : await (await import("../lb/comp-guest.js")).withCheck(ask, box, box ? box.dataset.turnstile : "", say);
    if (made.token) keep(made.code, { token: made.token, handle: made.handle });
  } catch (e) { say(why(e)); return false; }
  try {
    const { duelUrl } = await import("../social/open-duels.js"), { COPIED_KEY } = await import("../pages/competition-view.js");
    await navigator.clipboard.writeText(duelUrl(made.code, location.origin)); sessionStorage.setItem(COPIED_KEY, made.code);
  } catch { /* its page has Copy the link */ }
  location.assign(pageOf(made.code));
  return true;
}
