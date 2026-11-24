/* The leaderboards hub's Games group (plans/boards.md, "Game boards").

   One row for each game, drawn in src/leaderboards.njk with a
   placeholder where its figures go. This script asks for every game
   board at once (GET /lb/games/hub: signed out without credentials,
   the same public answer for everyone; signed in with them, for your
   own places and your blocks) and writes into each row the game's most
   played board this week (Ciphers' Daily: today): its leader and score,
   its mode, and how many are on it; signed in, your best place in any
   of the game's boards. A game nobody has played yet says so. An older
   service, which does not know the path, leaves each row its name, and
   nothing says anything is wrong. Only the hub view runs it. */

import { GAME_BOARDS } from "../games/game-boards.js";
import { codenameNode } from "../social/rank-tag.js";
import { ordinal, scoreText } from "../lb/game-post.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const games = (() => { try { return JSON.parse(($("lb-games-data") || {}).textContent || "[]"); } catch { return []; } })();
const rows = [...document.querySelectorAll("[data-hub-game]")].map((a) => ({
  a, game: a.dataset.hubGame,
  lead: a.querySelector("[data-hub-lead]"), figs: a.querySelector("[data-hub-figs]"),
  count: a.querySelector("[data-hub-count]"), me: a.querySelector("[data-hub-me]"),
}));
const modeName = (b) => (b.ghost ? speedText(b.ghost, speedUnit()) : b.label);

function span(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}

function namesOnly() {
  for (const r of rows) {
    r.lead.replaceChildren(); r.count.replaceChildren(); r.me.textContent = "";
    r.lead.hidden = r.figs.hidden = true;
  }
}

function fill(data) {
  const by = new Map(data.boards.map((b) => [b.board, b]));
  for (const r of rows) {
    const g = games.find((x) => x.id === r.game);
    if (!g) continue;
    const mine = g.boards.map((b) => ({ b, d: by.get(b.board) })).filter((x) => x.d);
    if (!mine.length) { r.lead.replaceChildren(); r.count.replaceChildren(); r.lead.hidden = r.figs.hidden = true; continue; }
    r.lead.hidden = r.figs.hidden = false;
    /* The most played board, the first mode on a tie. */
    const top = mine.reduce((x, y) => ((Number(y.d.total) || 0) > (Number(x.d.total) || 0) ? y : x));
    const l = top.d.leader;
    r.a.setAttribute("href", `/leaderboards/games/?board=${encodeURIComponent(top.b.board)}`);
    if (l && l.handle) {
      const rank = Number(l.rank) || 1;
      const mark = span(rank <= 3 ? `lb__medal lb__medal--${rank}` : "lb-hub__place", String(rank));
      mark.setAttribute("aria-hidden", "true");
      r.lead.replaceChildren(mark, span("visually-hidden", `${ordinal(rank)}: `), codenameNode(l.handle, l.rankNo, "lb-hub__who"), document.createTextNode(", "),
        span("lb-hub__speed", scoreText(top.b.board, l.score)), document.createTextNode(top.b.only ? "" : `, ${modeName(top.b)}`));
    } else {
      r.lead.replaceChildren(document.createTextNode(GAME_BOARDS[top.b.board].daily ? "No rounds yet today. Be the first." : top.b.board === "chain" ? "No chains yet this week. Be the first." : "No rounds yet this week. Be the first."));
    }
    const n = Number(top.d.total) || 0;
    r.count.textContent = n ? `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}` : "";
    const places = mine.map((x) => x.d.me && Number(x.d.me.rank)).filter((x) => x > 0);
    r.me.textContent = places.length ? `You: ${ordinal(Math.min(...places))}` : "";
    r.figs.hidden = !n && !r.me.textContent;
  }
}

async function load() {
  if (!rows.length) return;
  if (!document.querySelector('meta[name="gt-api"]')) { namesOnly(); return; }
  let signed = false;
  try {
    const account = await import("../account.js");
    await account.bootAccount();
    signed = !!account.getAccount();
  } catch {}
  try {
    const lb = await import("../net/lb-api.js");
    const data = await lb.getGameHub({ anonymous: !signed });
    if (!data || !Array.isArray(data.boards)) { namesOnly(); return; }
    fill(data);
  } catch {
    namesOnly();
  }
}

if (($("lb") || {}).dataset?.view !== "board") load();
