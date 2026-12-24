/* /leaderboards/games/: the game boards (src/leaderboards-games.njk;
   plans/boards.md, "Game boards"). Built only with accounts.

   - The board on screen (GET /lb/games/:board?window=): the top 100 by
     score, a place, a generated handle and a score each. Signed out the
     request goes without a cookie: the public board, the same for
     everyone. Signed in it carries the session, for your own place and
     the people you blocked.
   - Signed in, your place first and large, with your score; not on the
     board, one line says so and Play starts a round.
   - Board and Window choose the board; the address carries it.
   - An account service that does not know the game boards answers 404:
     one line says the boards are not ready, and nothing else shows.

   Every number is the service's own. */

import { GAME_BOARDS, gameBoard, currentBoard } from "../games/game-boards.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import { ordinal, scoreText } from "../lb/game-post.js";
import { speedUnit, speedText, ruleText } from "../util/speed-unit.js";
import { wholeAccuracy } from "../util/number-look.js";
import { mountFindField, matchIndex } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const el = {
  heading: $("lbg-heading"), sub: $("lbg-sub"), play: $("lbg-play"), board: $("lbg-board"), window: $("lbg-window"),
  status: $("lbg-status"), mine: $("lbg-mine"), big: $("lbg-big"), line: $("lbg-line"),
  list: $("lbg-list"), entries: $("lbg-entries"), empty: $("lbg-empty"), how: $("lbg-how"),
};
const games = (() => { try { return JSON.parse(($("lbg-data") || {}).textContent || "[]"); } catch { return []; } })();
const UNIT = speedUnit();

/* What the service checks, by the board's kind (games/game-check.js). */
const HOW = {
  replay: "The server draws each round again from its ticket and plays its keys on the game's rules, so every score here is its own.",
  race: "The server works out each speed again from the times of the keys, and takes only a win over the ghost.",
  bounds: "The server checks that each score is one its keys could earn, typed at a person's speed, in the time the mode allows. It cannot play the round again, since where the words fell is not kept.",
  chain: "The server draws each chain's first letter again from its ticket and types its keys again into words, each checked against the same dictionary, so every count here is its own.",
  ladder: "The server draws the day's ladder again and types each ladder's keys again into steps, each checked against the same words, so every count here is its own. Of two ladders as short, the quicker is higher.",
};
const WINDOW_NAMES = { week: "This week", day: "Today", all: "All time" };

const find = (id) => {
  for (const g of games) for (const b of g.boards) if (b.board === id) return { g, b };
  return null;
};
const modeName = (b) => (b.ghost ? ruleText(b.ghost, UNIT) : b.label);
/* "Ciphers, Sprint"; a game's one board (Word chain, Word ladder) by the game alone. */
const boardName = (f) => (f.b.only ? f.g.title : `${f.g.title}, ${modeName(f.b)}`);

let board = (() => { const b = currentBoard(new URLSearchParams(location.search).get("board")); return gameBoard(b) && find(b) ? b : (games[0] && games[0].boards[0].board) || "ciphers-classic"; })();
let win = (() => { const w = new URLSearchParams(location.search).get("window"); return (gameBoard(board).windows || []).includes(w) ? w : gameBoard(board).windows[0]; })();
let account = null;
let seq = 0;

const signedIn = () => !!(account && account.getAccount());
function say(text) { el.status.textContent = text || ""; el.status.hidden = !text; }

function paintControls() {
  const f = find(board);
  if (!f) return;
  /* A race's mode is its ghost's speed, in the reader's unit. */
  for (const o of el.board.options) {
    const x = find(o.value);
    if (x && x.b.ghost) o.textContent = `${x.g.title}, ${modeName(x.b)}`;
  }
  el.board.value = board;
  const windows = GAME_BOARDS[board].windows;
  el.window.replaceChildren(...windows.map((w) => { const o = document.createElement("option"); o.value = w; o.textContent = WINDOW_NAMES[w]; return o; }));
  el.window.value = win;
  el.heading.textContent = boardName(f);
  el.sub.textContent = WINDOW_NAMES[win];
  /* A game's first mode is its page with no mode in the address. */
  el.play.href = f.g.url + (f.b.length ? `?mode=${encodeURIComponent(f.b.mode)}&length=${f.b.length}` : f.b.mode === f.g.boards[0].mode ? "" : `?mode=${encodeURIComponent(f.b.mode)}`);
  el.play.hidden = !!f.b.closed;
  el.how.textContent = f.b.closed ? `${modeName(f.b)} is no longer played. The scores on its board stay.` : HOW[GAME_BOARDS[board].check] || "";
  try { history.replaceState(history.state, "", `${location.pathname}?board=${encodeURIComponent(board)}${win !== windows[0] ? `&window=${win}` : ""}`); } catch {}
}

const myHandle = () => (signedIn() ? account.getAccount().user.handle : null);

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

/* A place on the board; yours is marked. */
function place(e) {
  const li = row([`${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo, PROVEN)], scoreText(board, e.score, e.ms));
  li.dataset.handle = e.handle;
  if (myHandle() && e.handle === myHandle()) li.classList.add("is-me");
  return li;
}

function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  el.entries.replaceChildren(...entries.map(place));
  el.empty.textContent = win === "all" ? "Nobody is on this board yet." : win === "day" ? "Nobody is on today's board yet. Be the first." : "Nobody is on this week's board yet. Be the first.";
  el.empty.hidden = entries.length > 0;
  el.list.hidden = false;
  const n = Number(data.total) || 0;
  el.sub.textContent = `${WINDOW_NAMES[win]}${n ? `, ${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}` : ""}`;
  if (signedIn() && "me" in data) {
    el.mine.hidden = false;
    if (data.me) {
      el.big.textContent = ordinal(data.me.rank);
      el.line.textContent = `${scoreText(board, data.me.score, data.me.ms)}, ${wholeAccuracy(Number(data.me.acc) || 0)}% accuracy`;
    } else {
      el.big.textContent = "None yet";
      el.line.textContent = (find(board) || { b: {} }).b.closed ? "You have no score on this board." : "A round you play while signed in posts itself here when it ends.";
    }
  } else el.mine.hidden = true;
}

async function load() {
  const mine = ++seq;
  paintControls();
  if (!document.querySelector('meta[name="gt-api"]')) return;
  say("Loading the board…");
  try {
    const lb = await import("../net/lb-api.js");
    const data = await lb.getGameBoard(board, { window: win, anonymous: !signedIn() });
    if (mine !== seq) return;
    say("");
    render(data || {});
  } catch (err) {
    if (mine !== seq) return;
    el.list.hidden = true;
    el.mine.hidden = true;
    say(err && (err.status === 404 || err.code === "no_board")
      ? "The game boards are not open yet. Try again later."
      : err && err.offline
        ? "The board could not be reached. Check the connection and try again."
        : err && err.code === "rate_limited"
          ? "Too many requests just now. Wait a minute and try again."
          : "The board could not be loaded. Try again in a minute.");
  }
}

/* Find a codename (lb/find-field.js). */
function mountFind() {
  mountFindField({
    host: $("lbg-find"),
    watch: el.entries,
    mine: () => el.entries.querySelector(".is-me"),
    find: async (name) => {
      const lb = await import("../net/lb-api.js");
      return lb.find(`game:${board}`, name, { period: win, anonymous: !signedIn() });
    },
    draw: (d, into) => {
      const ol = document.createElement("ol");
      ol.className = "glist__rows";
      ol.setAttribute("aria-label", "Found codename and the places around it");
      const rows = d.entries.map(place);
      ol.append(...rows);
      into.append(ol);
      return rows[matchIndex(d.entries, d.handle)] || null;
    },
  });
}

async function boot() {
  mountFind();
  el.board.addEventListener("change", () => {
    if (!gameBoard(el.board.value)) return;
    board = el.board.value;
    win = GAME_BOARDS[board].windows.includes(win) ? win : GAME_BOARDS[board].windows[0];
    load();
  });
  el.window.addEventListener("change", () => {
    if (!GAME_BOARDS[board].windows.includes(el.window.value)) return;
    win = el.window.value;
    load();
  });
  if (document.querySelector('meta[name="gt-api"]')) {
    try {
      account = await import("../account.js");
      await account.bootAccount();
    } catch { account = null; }
  }
  load();
}

boot();
