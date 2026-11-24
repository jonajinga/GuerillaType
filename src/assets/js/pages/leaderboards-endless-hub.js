/* The leaderboards hub's Endless runs group (plans/boards.md, "Endless
   runs"), as its Games group is filled (pages/leaderboards-games-hub.js).

   One row for each group of runs, drawn in src/leaderboards.njk with a
   placeholder where its figures go. One request for every endless board
   (GET /lb/sequences/hub: signed out without credentials, signed in
   with them) writes into each row the group's most played board this
   week, its leader and how far, and how many are on it; signed in, your
   best place in the group. On Pi Day, by UTC, the service says so and
   the Pi Day row shows, with today's board. An older service leaves
   each row its name. Only the hub view runs it. */

import { SEQUENCES, seqBoard, boardName } from "../sequences/sequences.js";
import { bestText } from "../sequences/seq-text.js";
import { codenameNode } from "../social/rank-tag.js";
import { ordinal } from "../lb/game-post.js";

const rows = [...document.querySelectorAll("[data-hub-endless]")].map((a) => ({
  a, group: a.dataset.hubEndless,
  lead: a.querySelector("[data-hub-lead]"), figs: a.querySelector("[data-hub-figs]"),
  count: a.querySelector("[data-hub-count]"), me: a.querySelector("[data-hub-me]"),
}));
const piRow = document.querySelector("[data-hub-piday]");

function span(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}
function namesOnly() {
  for (const r of rows) { r.lead.replaceChildren(); r.count.replaceChildren(); r.me.textContent = ""; r.lead.hidden = r.figs.hidden = true; }
}
const groupOf = (board) => { const b = seqBoard(board); return b ? (b.piDay ? "pi-day" : SEQUENCES[b.seq].group) : ""; };
const figure = (board, l) => bestText(SEQUENCES[seqBoard(board).seq], { items: l.score, ms: l.ms });

function fill(data) {
  if (piRow) piRow.hidden = !data.piDay;
  for (const r of rows) {
    const mine = data.boards.filter((b) => groupOf(b.board) === r.group);
    if (!mine.length) { r.lead.replaceChildren(); r.count.replaceChildren(); r.lead.hidden = r.figs.hidden = true; continue; }
    r.lead.hidden = r.figs.hidden = false;
    const top = mine.reduce((x, y) => ((Number(y.total) || 0) > (Number(x.total) || 0) ? y : x));
    r.a.setAttribute("href", `/leaderboards/endless/?board=${encodeURIComponent(top.board)}`);
    const l = top.leader;
    if (l && l.handle) {
      const rank = Number(l.rank) || 1;
      const mark = span(rank <= 3 ? `lb__medal lb__medal--${rank}` : "lb-hub__place", String(rank));
      mark.setAttribute("aria-hidden", "true");
      r.lead.replaceChildren(mark, span("visually-hidden", `${ordinal(rank)}: `), codenameNode(l.handle, l.rankNo, "lb-hub__who"), document.createTextNode(", "),
        span("lb-hub__speed", figure(top.board, l)), document.createTextNode(r.group === "pi-day" ? "" : `, ${boardName(top.board)}`));
    } else {
      r.lead.replaceChildren(document.createTextNode(r.group === "pi-day" ? "No runs yet today. Be the first." : "No runs yet this week. Be the first."));
    }
    const n = Number(top.total) || 0;
    r.count.textContent = n ? `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}` : "";
    const places = mine.map((x) => x.me && Number(x.me.rank)).filter((x) => x > 0);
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
    const data = await lb.getSeqHub({ anonymous: !signed });
    if (!data || !Array.isArray(data.boards)) { namesOnly(); return; }
    fill(data);
  } catch {
    namesOnly();
  }
}

if ((document.getElementById("lb") || {}).dataset?.view !== "board") load();
