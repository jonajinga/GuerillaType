/* The camp's card (plans/games.md, section 4): under the end card of
   Typing Golf's daily course, how each member of a camp the player is in
   did on today's nine holes, each having played when they liked. No
   clock, no room and no waiting.

   A member's total is their entry on the day's board (workers/api/src/
   lb/games.ts, golfCamps), so a round that was not posted has no card
   here, whatever the reason, and the row says only that: "No card yet".
   The fewest strokes come first. Someone in several camps chooses which
   to see.

   It is drawn below the buttons, once the round has gone to the board,
   so nothing a person is about to press moves. Signed out, in no camp,
   or with the service away, nothing is shown. */

import { overText } from "../games/golf-rules.js";
import { codenameBits } from "./rank-tag.js";

export const NO_CARD = "No card yet";
export const TITLE = "Today's course in your camp";

const make = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

function rowOf(m) {
  const li = make("li", "gx-camp__row" + (m.me ? " is-me" : ""));
  const who = make("span", "gx-camp__who");
  who.append(m.me ? "You" : codenameBits(m.handle, m.rankNo));
  const has = Number.isFinite(m.over);
  li.append(who, make("span", "gx-camp__over" + (has ? "" : " is-none"), has ? overText(m.over) : NO_CARD));
  return li;
}

/* The card for `camps`, as the service lists them. */
export function campCard(camps) {
  const box = make("section", "gx-camp");
  box.setAttribute("aria-labelledby", "gx-camp-title");
  const head = make("div", "gx-camp__head");
  const title = make("h3", "gx-camp__title", TITLE);
  title.id = "gx-camp-title";
  const list = make("ul", "gx-camp__list");
  const show = (c) => list.replaceChildren(...c.members.map(rowOf));
  head.append(title);
  if (camps.length > 1) {
    const pick = make("select", "lib-select gx-camp__pick");
    pick.setAttribute("aria-label", "Camp");
    camps.forEach((c, i) => { const o = make("option", "", c.name); o.value = String(i); pick.append(o); });
    pick.addEventListener("change", () => show(camps[Number(pick.value)]));
    head.append(pick);
  } else head.append(make("span", "", camps[0].name));
  show(camps[0]);
  box.append(head, list);
  return box;
}

/* Resolves once the round's line on the end card says it was posted or
   was not (lb/game-post.js keeps it in the line's data-state), or after
   eight seconds, so today's own total is in the answer. */
const DONE = ["posted", "refused", "off"];
function settled(root) {
  const line = root.querySelector("#gx-end-board");
  return new Promise((resolve) => {
    const ok = () => !root.hidden && line && DONE.includes(line.dataset.state);
    if (!line || ok()) { resolve(); return; }
    const end = () => { watch.disconnect(); clearTimeout(timer); resolve(); };
    const watch = new MutationObserver(() => { if (ok()) end(); });
    const timer = setTimeout(end, 8000);
    watch.observe(root, { attributes: true, attributeFilter: ["hidden"] });
    watch.observe(line, { attributes: true, attributeFilter: ["data-state"] });
  });
}

/* A new round started meanwhile hides the end card, and this one's camp
   card is dropped. */
let latest = 0;
export async function showCampCard(root) {
  const mine = ++latest;
  const { signedIn } = await import("../lb/game-post.js");
  if (!(await signedIn())) return;
  await settled(root);
  let res = null;
  try { res = await (await import("../net/lb-api.js")).getGolfCamps(); } catch { return; }
  const camps = (res && Array.isArray(res.camps) ? res.camps : []).filter((c) => c && Array.isArray(c.members) && c.members.length);
  if (mine !== latest || root.hidden || !camps.length) return;
  const old = root.querySelector(".gx-camp");
  if (old) old.remove();
  root.append(campCard(camps));
}

export default { campCard, showCampCard };
