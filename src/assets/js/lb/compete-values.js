/* The values at the right of the rows of Compete's page
   (/menu/compete/, src/menu.njk, builds with accounts only; Play's page
   and group pages from release 119 to release 124, Compete's again
   since release 125;
   plans/quiet.md, decision 3: a row shows its name and its value).

   What a row shows is read from where the row leads, so the list of
   rows stays in src/_data/navigation.js and nothing is named twice:

   - on the Today page (T5), the row marked for the duel of the day:
     "To type", "Won", "Lost", "Tied" or "Nobody yet" (GET
     /duels/daily?peek=1, which chooses no opponent);
   - a row to one board (/leaderboards/?board=<id>): your place on it,
     "41st", on a daily board "14th/64" (spoken "14th of 64"), or "Not entered";
   - the row to the leaderboards as a whole (/leaderboards/): your best
     place and its board, "14th, Daily", or nothing;
   - the row to a daily ranked run (/practice/?ranked=daily): how long
     the daily board has left, "Resets in 4 h 12 min".

   - the row to the weekly hour (/weekly-hour/, release 63): "Opens in
     2 d 4 h" or "Open now", from the clock alone, for everyone.
   - signed in, the row to your rival (/you/rival/, release 60): with a
     rival, the owner standing in among them, "Practiced today" or "Not
     yet today" (GET /rival), and the day this browser typed goes to the
     service as the Rival page sends it (social/rival-day.js); with the
     switch on and no rival, "Sparring rival" (23 November 2026); with
     the switch off, nothing;
   - signed in, the row to the teams (/teams/, release 65): "Gold, 1st
     this week", or "Choose a team" (GET /teams, social/teams.js).
   The last three became real menu rows in release 76 (M.3), in place
   of the groups Compete's page used to draw for them.

   Signed out, every other value stays empty and nothing is asked of the
   account service: the promise that an anonymous visit never calls it
   holds here as on every page. Signed in, the boards a row needs are
   asked for once and kept for a minute in this tab, so going back and
   forth does not ask again. */

import { BOARD_ORDER, boardName, isBoard, ordinal, resetText, todayUtc } from "./boards.js";
import { boardFor, boardSpec } from "../engine/ranked.js";
import { rowText } from "./hour.js";
import { todayIso } from "../util/format.js";
import { setCount } from "../util/count.js";
import { SPAR_NAME, practicedToday } from "../social/rival.js";
import { teamRowText } from "../social/teams.js";

const slots = [...document.querySelectorAll("[data-compete-value]")];
const KEEP_KEY = "tt:compete-values";
const KEEP_MS = 60000;
const DAY_MS = 86400000;
let account = null;
let skew = 0;       // the service's clock minus this device's, in ms
let timer = 0;

const isDaily = (b) => !!(boardSpec(b) && boardSpec(b).daily);
/* A board in an address means that board in the language last chosen
   in the leaderboards' Filters (release 31: every test has a board in
   every language; "daily" is the daily board). */
function resolve(b) {
  if (b === "year" || !boardSpec(b) || boardSpec(b).lang) return b;
  let l = null;
  try { l = localStorage.getItem("tt:lb-lang"); } catch {}
  return boardFor(boardSpec(b).daily ? "daily" : b, l);
}

/* What a row asks for, from its address. */
function wants(slot) {
  /* The Today page's row for the duel of the day says so itself; the
     Duels row of Compete's page, to the same address, shows nothing. */
  if (slot.dataset.competeValue === "daily-duel") return { kind: "duel" };
  const a = slot.closest("a[href]");
  if (!a) return null;
  let u;
  try { u = new URL(a.getAttribute("href"), location.origin); } catch { return null; }
  if (u.pathname === "/leaderboards/") {
    const b = u.searchParams.get("board");
    return isBoard(b) ? { kind: "place", board: resolve(b) } : { kind: "best" };
  }
  if (u.pathname === "/practice/" && isDaily(u.searchParams.get("ranked"))) return { kind: "reset" };
  if (u.pathname === "/weekly-hour/") return { kind: "hour" };
  if (u.pathname === "/you/rival/") return { kind: "rival" };
  if (u.pathname === "/teams/") return { kind: "team" };
  return null;
}

/* Your rival's row: whether they practiced today, by their device's
   date against this one's, as the Rival page says it; with the switch
   on and no rival, the sparring rival the Rival page shows. The switch
   off, an older service or no answer leave it empty. */
async function paintRival(list, who) {
  let box = null;
  try { box = await (await import("../net/rival-api.js")).getRival(); } catch { box = null; }
  if (handle() !== who) return;
  const a = account && account.getAccount();
  const uid = a && a.user ? a.user.id : null;
  if (uid && box) import("../social/rival-day.js").then((m) => m.rememberRival(uid, box)).catch(() => {});
  const r = box && box.rival;
  const text = r ? (practicedToday(r.day, todayIso()) ? "Practiced today" : "Not yet today") : box && box.on ? SPAR_NAME : "";
  for (const slot of list) set(slot, text);
}

/* Today's duel, on the Today page (T5; today/everyone.js): To type,
   Won, Lost, Tied or Nobody yet, from a peek that chooses no opponent. */
async function paintDuel(list, who) {
  let d = null;
  try { d = await (await import("../net/inbox-api.js")).peekDailyDuel(); } catch { d = null; }
  if (handle() !== who) return;
  const { duelState } = await import("../today/everyone.js");
  for (const slot of list) set(slot, duelState(d));
}

/* The Teams row: your team and where it stands this week. */
async function paintTeam(list, who) {
  let box = null;
  try { box = await (await import("../net/teams-api.js")).getTeams(); } catch { box = null; }
  if (handle() !== who) return;
  for (const slot of list) set(slot, teamRowText(box));
}

/* The weekly hour's row (release 63): "Opens in 2 d 4 h", or "Open
   now", worked out from the clock alone (engine/hour.js), so it shows
   signed out too and asks the account service for nothing. */
function paintHour(list) {
  const text = rowText(Date.now() + skew);
  for (const slot of list) set(slot, text);
}

function set(slot, text, words) {
  if (text && words) setCount(slot, text, words); else slot.textContent = text || "";
  slot.hidden = !text;
}

const handle = () => {
  const a = account && account.getAccount();
  return a && a.user ? a.user.handle : null;
};

function kept(who) {
  try {
    const k = JSON.parse(sessionStorage.getItem(KEEP_KEY) || "null");
    if (k && k.who === who && Date.now() - k.at < KEEP_MS) return k;
  } catch {}
  return null;
}

/* { <board>: { rank, total } | { rank: null } }, for the boards asked:
   one request for every board you are on (GET /lb/mine, release 31),
   in the period each board opens on. An account service from before
   release 31 has no such request, and the boards it has are asked for
   one by one. */
const OLD = new Set(["time-15", "time-60", "words-50", "year"]);
async function places(who, boards) {
  const k = kept(who);
  if (k && boards.every((b) => k.boards[b])) { skew = k.skew || 0; return k.boards; }
  const lb = await import("../net/lb-api.js");
  const out = {};
  try {
    const d = await lb.getMine();
    const t = Date.parse(d.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    const mine = Object.fromEntries((d.entries || []).map((e) => [e.board, e]));
    for (const b of boards) out[b] = mine[b] ? { rank: mine[b].rank, total: Number(mine[b].total) || 0 } : { rank: null };
  } catch (err) {
    if (!err || (err.code !== "no_board" && err.status !== 404)) return out;
    await Promise.all(boards.filter((b) => OLD.has(b) || isDaily(b)).map(async (b) => {
      try {
        const d = await lb.getBoard(b);
        out[b] = d.me ? { rank: d.me.rank, total: Number(d.total) || 0 } : { rank: null };
      } catch { /* a board that could not be read shows no value */ }
    }));
  }
  try { sessionStorage.setItem(KEEP_KEY, JSON.stringify({ who, at: Date.now(), skew, boards: out })); } catch {}
  return out;
}

function paintReset(list) {
  const now = Date.now() + skew;
  const left = Date.parse(`${todayUtc(now)}T00:00:00Z`) + DAY_MS - now;
  for (const slot of list) set(slot, resetText(left));
}

async function paint() {
  clearInterval(timer);
  const who = handle();
  const rows = slots.map((slot) => ({ slot, w: wants(slot) })).filter((r) => r.w);
  const hours = rows.filter((r) => r.w.kind === "hour").map((r) => r.slot);
  if (hours.length) {
    paintHour(hours);
    timer = setInterval(() => { if (!document.hidden) paintHour(hours); }, 60000);
  }
  if (!who) { for (const slot of slots) if (!hours.includes(slot)) set(slot, ""); return; }
  const rivals = rows.filter((r) => r.w.kind === "rival").map((r) => r.slot);
  const teams = rows.filter((r) => r.w.kind === "team").map((r) => r.slot);
  const duels = rows.filter((r) => r.w.kind === "duel").map((r) => r.slot);
  if (duels.length) paintDuel(duels, who);
  if (rivals.length) paintRival(rivals, who);
  if (teams.length) paintTeam(teams, who);
  const need = new Set();
  for (const { w } of rows) {
    if (w.kind === "place") need.add(w.board);
    if (w.kind === "best") for (const b of BOARD_ORDER) need.add(resolve(b));
  }
  const got = need.size ? await places(who, [...need]) : {};
  if (handle() !== who) return;
  for (const { slot, w } of rows) {
    if (w.kind === "place") {
      const p = got[w.board];
      if (p && p.rank != null && isDaily(w.board) && p.total) {
        const total = p.total.toLocaleString("en-US");
        set(slot, `${ordinal(p.rank)}/${total}`, `${ordinal(p.rank)} of ${total}`);
      } else {
        set(slot, !p ? "" : p.rank == null ? "Not entered" : ordinal(p.rank));
      }
    } else if (w.kind === "best") {
      let best = null;
      for (const b of BOARD_ORDER.map(resolve)) {
        const p = got[b];
        if (p && p.rank != null && (!best || p.rank < best.rank)) best = { rank: p.rank, board: b };
      }
      set(slot, best ? `${ordinal(best.rank)}, ${boardName(best.board, "short")}` : "");
    }
  }
  const resets = rows.filter((r) => r.w.kind === "reset").map((r) => r.slot);
  if (resets.length) {
    paintReset(resets);
    clearInterval(timer);
    timer = setInterval(() => { if (!document.hidden) { paintReset(resets); if (hours.length) paintHour(hours); } }, 60000);
  }
}

async function boot() {
  if (!slots.length || !document.querySelector('meta[name="gt-api"]')) return;
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = handle();
    account.onAccountChange(() => {
      if (handle() === who) return;
      who = handle();
      paint();
    });
  } catch {
    account = null;
  }
  paint();
}

boot();
