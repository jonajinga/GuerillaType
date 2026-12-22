/* The games page's places (plans/boards.md, "Game boards"): a
   signed-in person's best place on each game's boards, on the game's
   tile, when there is one. Builds with accounts only (src/games.njk
   loads this file only there).

   One request, GET /lb/games/hub, with the session: every game board
   in the period it opens on (this week; Ciphers' Daily today), and
   your place on each. A tile shows the best of its game's places, its
   mode named, as a link to that board. Nothing shows signed out, with
   no place, or when the service does not answer. */

import { GAME_BOARDS } from "../games/game-boards.js";
import { ordinal } from "../lb/game-post.js";
import { speedUnit, speedText, ruleText } from "../util/speed-unit.js";

const slots = [...document.querySelectorAll("[data-game-place]")];
/* Each board's mode, as its tab names it: a race's by its ghost's speed. */
const labels = {};
try {
  for (const g of JSON.parse((document.getElementById("games-boards") || {}).textContent || "[]")) {
    for (const b of g.boards) labels[b.board] = b.ghost ? ruleText(b.ghost, speedUnit()) : b.label;
  }
} catch {}

async function paint() {
  if (!slots.length || !document.querySelector('meta[name="gt-api"]')) return;
  let data = null;
  try {
    const account = await import("../account.js");
    await account.bootAccount();
    if (!account.getAccount()) return;
    const lb = await import("../net/lb-api.js");
    data = await lb.getGameHub();
  } catch { return; }
  const best = {};
  for (const b of (data && Array.isArray(data.boards) ? data.boards : [])) {
    const spec = GAME_BOARDS[b.board];
    const rank = b.me && Number(b.me.rank);
    if (!spec || !(rank > 0)) continue;
    if (!best[spec.game] || rank < best[spec.game].rank) best[spec.game] = { rank, board: b.board, daily: !!spec.daily };
  }
  for (const el of slots) {
    const p = best[el.dataset.gamePlace];
    if (!p) { el.hidden = true; continue; }
    const a = document.createElement("a");
    a.href = `/leaderboards/games/?board=${encodeURIComponent(p.board)}`;
    const mode = labels[p.board] || "";
    a.textContent = `${ordinal(p.rank)} ${p.daily ? "today" : "this week"}${mode ? `, ${mode}` : ""}`;
    el.replaceChildren(document.createTextNode("Your place: "), a);
    el.hidden = false;
  }
}

paint();
