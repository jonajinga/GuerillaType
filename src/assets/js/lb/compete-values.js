/* The values at the right of the Compete page's rows (/menu/compete/,
   src/menu.njk; plans/quiet.md, decision 3: a row shows its name and
   its value).

   What a row shows is read from where the row leads, so the list of
   rows stays in src/_data/navigation.js and nothing is named twice:

   - a row to one board (/leaderboards/?board=<id>): your place on it,
     "41st", on a daily board "14th of 64", or "Not entered";
   - the row to the leaderboards as a whole (/leaderboards/): your best
     place and its board, "14th, Daily", or nothing;
   - the row to a daily ranked run (/practice/?ranked=daily): how long
     the daily board has left, "Resets in 4 h 12 min".

   - the row to the weekly hour (/weekly-hour/, release 63): "Opens in
     2 d 4 h" or "Open now", from the clock alone, for everyone.

   Signed out, every other value stays empty and nothing is asked of the
   account service: the promise that an anonymous visit never calls it
   holds here as on every page. Signed in, the boards a row needs are
   asked for once and kept for a minute in this tab, so going back and
   forth does not ask again. */

import { BOARD_ORDER, boardName, isBoard, ordinal, resetText, todayUtc } from "./boards.js";
import { boardFor, boardSpec } from "../engine/ranked.js";
import { rowText } from "./hour.js";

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
  return null;
}

/* The weekly hour's row (release 63): "Opens in 2 d 4 h", or "Open
   now", worked out from the clock alone (engine/hour.js), so it shows
   signed out too and asks the account service for nothing. */
function paintHour(list) {
  const text = rowText(Date.now() + skew);
  for (const slot of list) set(slot, text);
}

function set(slot, text) {
  slot.textContent = text || "";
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
      set(slot, !p ? "" : p.rank == null ? "Not entered" : isDaily(w.board) && p.total ? `${ordinal(p.rank)} of ${p.total.toLocaleString("en-US")}` : ordinal(p.rank));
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
