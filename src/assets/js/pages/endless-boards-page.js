/* /leaderboards/endless/: the endless runs' boards (src/leaderboards-
   endless.njk; plans/boards.md, "Endless runs"). Built only with
   accounts. Drawn as the game boards are (pages/game-boards-page.js):
   the board on screen (GET /lb/sequences/:board), signed out without a
   cookie, signed in with it for your place and your blocks; Board, Rules
   and Window choose it, and the address carries it. Pi Day is a board a
   year at a time, from 2026. Every number is the service's own. */

import { SEQUENCES, sequenceOf, seqBoard, boardOf, boardName } from "../sequences/sequences.js";
import { codenameBits } from "../social/rank-tag.js";
import { ordinal } from "../lb/game-post.js";
import { bestText } from "../sequences/seq-text.js";
import { seqAddress } from "../sequences/seq-modes.js";

const $ = (id) => document.getElementById(id);
const el = {
  heading: $("lbs-heading"), sub: $("lbs-sub"), play: $("lbs-play"), board: $("lbs-board"), rule: $("lbs-rule"), ruleRow: $("lbs-rule-row"),
  window: $("lbs-window"), status: $("lbs-status"), mine: $("lbs-mine"), big: $("lbs-big"), line: $("lbs-line"),
  list: $("lbs-list"), entries: $("lbs-entries"), empty: $("lbs-empty"),
};
const FIRST_PI_DAY = 2026;
const thisYear = () => new Date().getUTCFullYear();
const latestPiDay = () => { const d = new Date(); return d.getUTCMonth() > 2 || (d.getUTCMonth() === 2 && d.getUTCDate() >= 14) ? d.getUTCFullYear() : d.getUTCFullYear() - 1; };

const q = new URLSearchParams(location.search);
let board = seqBoard(q.get("board")) ? q.get("board") : "pi";
let win = q.get("window") === "all" ? "all" : "week";
let year = /^\d{4}$/.test(q.get("year") || "") ? Number(q.get("year")) : latestPiDay();
let account = null, seqN = 0;

const signedIn = () => !!(account && account.getAccount());
const say = (t) => { el.status.textContent = t || ""; el.status.hidden = !t; };
const specOf = () => seqBoard(board);
/* A row's figure: "314 digits, 2:41", a sprint's finish "12.4 seconds". */
const figure = (e) => bestText(SEQUENCES[specOf().seq], { items: e.score, ms: e.ms }, true);

function paintControls() {
  const b = specOf();
  el.board.value = b.piDay ? "pi-day" : b.seq;
  el.rule.value = b.rule;
  el.ruleRow.hidden = !!b.piDay;
  if (b.piDay) {
    const years = [];
    for (let y = latestPiDay(); y >= FIRST_PI_DAY; y--) years.push(y);
    if (!years.length) years.push(thisYear());
    el.window.replaceChildren(...years.map((y) => { const o = document.createElement("option"); o.value = String(y); o.textContent = `March 14, ${y}`; return o; }));
    el.window.value = String(year);
  } else {
    el.window.replaceChildren(...[["week", "This week"], ["all", "All time"]].map(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; return o; }));
    el.window.value = win;
  }
  el.heading.textContent = boardName(board, b.piDay ? String(year) : "");
  el.sub.textContent = b.piDay ? `March 14, ${year}` : win === "all" ? "All time" : "This week";
  el.play.href = seqAddress(b.seq, b.rule);
  try { history.replaceState(history.state, "", `${location.pathname}?board=${encodeURIComponent(board)}${b.piDay ? `&year=${year}` : win === "all" ? "&window=all" : ""}`); } catch {}
}

function row(label, value) {
  const li = document.createElement("li");
  const r = document.createElement("div");
  r.className = "glist__row";
  const l = document.createElement("span");
  l.className = "glist__label";
  l.append(...label);
  const v = document.createElement("span");
  v.className = "glist__value";
  v.textContent = value;
  r.append(l, v);
  li.append(r);
  return li;
}

function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  el.entries.replaceChildren(...entries.map((e) => row([`${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo)], figure(e))));
  el.empty.textContent = specOf().piDay || win === "all" ? "Nobody is on this board yet." : "Nobody is on this week's board yet. Be the first.";
  el.empty.hidden = entries.length > 0;
  el.list.hidden = false;
  const n = Number(data.total) || 0;
  if (n) el.sub.textContent += `, ${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}`;
  if (signedIn() && "me" in data) {
    el.mine.hidden = false;
    if (data.me) { el.big.textContent = ordinal(data.me.rank); el.line.textContent = figure(data.me); }
    else { el.big.textContent = "None yet"; el.line.textContent = "A run you type while signed in posts itself here when it ends."; }
  } else el.mine.hidden = true;
}

async function load() {
  const mine = ++seqN;
  paintControls();
  if (!document.querySelector('meta[name="gt-api"]')) return;
  say("Loading the board…");
  try {
    const lb = await import("../net/lb-api.js");
    const data = await lb.getSeqBoard(board, specOf().piDay ? { year, anonymous: !signedIn() } : { window: win, anonymous: !signedIn() });
    if (mine !== seqN) return;
    say("");
    render(data || {});
  } catch (err) {
    if (mine !== seqN) return;
    el.list.hidden = true;
    el.mine.hidden = true;
    say(err && (err.status === 404 || err.code === "no_board") ? "The endless boards are not open yet. Try again later."
      : err && err.offline ? "The board could not be reached. Check the connection and try again."
        : err && err.code === "rate_limited" ? "Too many requests just now. Wait a minute and try again."
          : "The board could not be loaded. Try again in a minute.");
  }
}

async function boot() {
  const pickBoard = () => {
    const v = el.board.value;
    board = v === "pi-day" ? "pi-day" : boardOf(v, el.rule.value, "qwerty") || v;
    load();
  };
  el.board.addEventListener("change", pickBoard);
  el.rule.addEventListener("change", pickBoard);
  el.window.addEventListener("change", () => {
    if (specOf().piDay) year = Number(el.window.value) || year; else win = el.window.value === "all" ? "all" : "week";
    load();
  });
  if (!sequenceOf(specOf().seq)) board = "pi";
  if (document.querySelector('meta[name="gt-api"]')) {
    try { account = await import("../account.js"); await account.bootAccount(); } catch { account = null; }
  }
  load();
}

boot();
