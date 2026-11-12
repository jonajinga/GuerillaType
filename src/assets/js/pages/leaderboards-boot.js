/* /leaderboards/: the boards, painted from GET /lb/:board.

   Who asks for what, which is the part of this page that matters most:

   - A signed-out visitor asks for nothing until they press "Show the
     boards". The page exists only in builds with accounts, the account
     code is loaded here as on every page of such a build, and with no
     session cached it answers "signed out" without a request (account.js,
     promise 1). The promise that an anonymous visit never calls the
     account service then holds on this page too, up to the moment the
     visitor asks, and the gate says in plain words what the request is.
     Once asked, the boards are the public, cached ones: no cookie exists
     to send, and the answer is the same for everyone.

   - A signed-in person's board loads at once. Their browser already
     talks to the service (sync), and their board is personal: their own
     row and rank even outside the top 100, the people they blocked left
     out, and a friends filter.

   Nothing on the page is free text from anyone: a row is a generated
   handle, numbers and a date. Report has three fixed reasons and no box
   to type in, Block takes one press. Every action that changes anything
   is a request the person made by pressing its button. */

import { BOARD_ORDER, boardName, isBoard, todayUtc, FIRST_DAY, errorText, watchUrl } from "../lb/boards.js";
import { confirmModal } from "../util/modal.js";
import { speedUnit, preciseValue, preciseText, fillUnitLabels } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const el = {
  tabs: document.querySelectorAll(".lb__tabs [data-board]"),
  play: $("lb-play"),
  day: $("lb-day"),
  today: $("lb-today"),
  date: $("lb-date"),
  filters: $("lb-filters"),
  friends: $("lb-friends"),
  gate: $("lb-gate"),
  show: $("lb-show"),
  status: $("lb-status"),
  boardBox: $("lb-board"),
  heading: $("lb-heading"),
  me: $("lb-me"),
  rows: $("lb-rows"),
  empty: $("lb-empty"),
  mine: $("lb-mine"),
  remove: $("lb-remove"),
  report: $("lb-report"),
  reportWho: $("lb-report-who"),
};

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const params = new URLSearchParams(location.search);
let board = isBoard(params.get("board")) ? params.get("board") : BOARD_ORDER[0];
/* null means "today": the server's today, which is the UTC day. */
let day = validDay(params.get("day"));
let friends = false;
let asked = false;          // signed out: has the visitor pressed Show
let account = null;         // the account module
let api = null;             // net/lb-api.js
let seq = 0;                // the newest board request; older answers are dropped
let current = null;         // the board on screen, as the server sent it

function validDay(v) {
  if (!v || !DAY_RE.test(v)) return null;
  if (v < FIRST_DAY || v > todayUtc()) return null;
  return v === todayUtc() ? null : v;
}

const signedIn = () => !!(account && account.getAccount());
const myHandle = () => (signedIn() ? account.getAccount().user.handle : null);

function say(text) {
  el.status.textContent = text || "";
  el.status.hidden = !text;
}

const fmt1 = (n) => (Math.round(Number(n) * 10) / 10).toFixed(1);
/* Each reader sees the boards in their own speed unit
   (util/speed-unit.js), to one more place than elsewhere so that ties
   show, as the boards' one decimal of wpm always did. The boards keep
   wpm. */
const UNIT = speedUnit();
fillUnitLabels(document, UNIT);

function fmtDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  try { return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  catch { return iso.slice(0, 10); }
}

/* The address says which board and day is on screen, so a link to a
   board opens that board. replaceState, not pushState: switching tabs
   is not a navigation worth a Back press each. */
function writeAddress() {
  const q = new URLSearchParams();
  q.set("board", board);
  if (board === "daily" && day) q.set("day", day);
  try { history.replaceState(history.state, "", `${location.pathname}?${q}`); } catch {}
}

function paintControls() {
  for (const b of el.tabs) b.setAttribute("aria-pressed", String(b.dataset.board === board));
  el.play.setAttribute("href", `/practice/?ranked=${encodeURIComponent(board)}`);
  el.play.textContent = board === "daily" ? "Play today's daily run" : `Play ranked: ${boardName(board, "short")}`;
  el.day.hidden = board !== "daily";
  el.date.max = todayUtc();
  el.date.value = day || todayUtc();
  el.filters.hidden = !signedIn();
  el.friends.checked = friends;
  el.mine.hidden = !signedIn();
  el.gate.hidden = signedIn() || asked;
}

async function loadApi() {
  if (!api) api = await import("../net/lb-api.js");
  return api;
}

async function load() {
  const mine = ++seq;
  say("Loading the board…");
  try {
    const lb = await loadApi();
    const data = await lb.getBoard(board, {
      period: board === "daily" ? (day || undefined) : undefined,
      friends: signedIn() && friends,
    });
    if (mine !== seq) return;
    current = data;
    say("");
    render(data);
  } catch (err) {
    if (mine !== seq) return;
    el.boardBox.hidden = true;
    say(errorText(err));
  }
}

function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const daily = data.board === "daily";
  const isToday = daily && data.period === todayUtc();
  el.heading.textContent = daily
    ? `${boardName("daily")}, ${data.period}${isToday ? " (today)" : ""}`
    : boardName(data.board);
  if (friends) el.heading.textContent += ": you and your friends";

  const me = myHandle();
  if (signedIn()) {
    const m = data.me;
    el.me.hidden = false;
    el.me.textContent = m
      ? `Your entry: rank ${m.rank}${friends ? " among your friends" : ""}, ${preciseText(m.wpm, UNIT)} at ${fmt1(m.acc)}% accuracy.`
      : (daily && !isToday ? "You have no entry on this day's board." : "You are not on this board yet.");
  } else {
    el.me.hidden = true;
  }

  el.rows.textContent = "";
  for (const e of entries) el.rows.appendChild(row(e, me));
  el.empty.hidden = entries.length > 0;
  el.empty.textContent = friends
    ? "Nobody you follow, who follows you back, is on this board yet."
    : daily && !isToday
      ? "Nobody is on this day's board."
      : "Nobody is on this board yet. Be the first: play a ranked run and submit it.";
  el.boardBox.hidden = false;
}

function cell(text, cls) {
  const td = document.createElement("td");
  if (cls) td.className = cls;
  td.textContent = text;
  return td;
}

function button(label, cls, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `btn btn--small btn--ghost ${cls}`;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

function row(e, me) {
  const tr = document.createElement("tr");
  tr.dataset.handle = e.handle;
  tr.dataset.rank = String(e.rank);
  const mine = me && e.handle === me;
  if (mine) tr.classList.add("is-me");

  tr.appendChild(cell(String(e.rank), "lb__rank"));
  const who = document.createElement("td");
  who.className = "lb__who";
  /* A handle links to its owner's public profile only when they chose
     to have one; otherwise it is plain text, and nothing tells a
     visitor whether a profile exists. */
  if (e.public) {
    const a = document.createElement("a");
    a.href = `/u/${encodeURIComponent(e.handle)}`;
    a.textContent = e.handle;
    who.appendChild(a);
  } else {
    who.appendChild(document.createTextNode(e.handle));
  }
  if (mine) {
    const you = document.createElement("span");
    you.className = "lb__you";
    you.textContent = " (you)";
    who.appendChild(you);
  }
  tr.appendChild(who);
  tr.appendChild(cell(preciseValue(e.wpm, UNIT), "lb__num lb__wpm"));
  tr.appendChild(cell(`${fmt1(e.acc)}%`, "lb__num lb__acc"));
  tr.appendChild(cell(fmt1(e.raw), "lb__num lb__wide"));
  tr.appendChild(cell(fmtDate(e.at), "lb__wide"));

  const act = document.createElement("td");
  act.className = "lb__actions";
  if (e.proof) act.appendChild(button("Watch", "lb__watch", (ev) => watch(e, ev.currentTarget)));
  if (signedIn() && !mine) {
    act.appendChild(button("Report", "lb__report", () => report(e)));
    act.appendChild(button("Block", "lb__block", () => block(e)));
  }
  tr.appendChild(act);
  return tr;
}

/* Watch: fetch the proof and open it on /r/, built the way a shared run
   is (lb/boards.js watchUrl), so the /r/ page plays it with nothing
   new. The proof is public, which is why it may go in a link. */
async function watch(e, btn) {
  if (!current) return;
  btn.disabled = true;
  btn.textContent = "Opening…";
  try {
    const lb = await loadApi();
    const proof = await lb.getProof(current.board, e.handle, current.period);
    const url = await watchUrl(proof, location.origin);
    btn.dataset.url = url;
    location.assign(url);
  } catch (err) {
    say(errorText(err));
    btn.disabled = false;
    btn.textContent = "Watch";
  }
}

function report(e) {
  if (!current || !el.report || typeof el.report.showModal !== "function") return;
  const period = current.period;
  const boardId = current.board;
  el.reportWho.textContent = `${e.handle}, rank ${e.rank}, ${preciseText(e.wpm, UNIT)} on the ${boardName(boardId).toLowerCase()} board.`;
  const form = el.report.querySelector("form");
  form.reset();
  el.report.returnValue = "";
  el.report.addEventListener("close", async function onClose() {
    el.report.removeEventListener("close", onClose);
    if (el.report.returnValue !== "send") return;
    const reason = (form.querySelector("input[name=reason]:checked") || {}).value || "other";
    try {
      const lb = await loadApi();
      await lb.reportEntry({ board: boardId, period, handle: e.handle, reason });
      say(`Thank you. The report about ${e.handle} is with the site's owner.`);
    } catch (err) {
      say(errorText(err));
    }
  });
  el.report.showModal();
}

async function block(e) {
  const ok = await confirmModal({
    title: `Block ${e.handle}?`,
    message: "Their entries disappear from every board you look at, and any follow between you ends, both ways. They are not told. Your entries stay where they are.",
    confirmLabel: "Block",
    danger: true,
  });
  if (!ok) return;
  try {
    const lb = await loadApi();
    await lb.blockHandle(e.handle);
    say(`${e.handle} is blocked.`);
    await load();
    say(`${e.handle} is blocked.`);
  } catch (err) {
    say(errorText(err));
  }
}

async function removeMine() {
  const ok = await confirmModal({
    title: "Remove your entries?",
    message: "Every entry and every replay of yours comes off every board, now. Your runs in this browser are not touched. A run you submit later goes on the board again.",
    confirmLabel: "Remove my entries",
    danger: true,
    typed: "remove",
  });
  if (!ok) return;
  try {
    const lb = await loadApi();
    const res = await lb.removeMyEntries();
    const n = (res && res.removed) || 0;
    await load();
    say(n === 1 ? "Removed 1 entry." : `Removed ${n} entries.`);
  } catch (err) {
    say(errorText(err));
  }
}

function wire() {
  for (const b of el.tabs) {
    b.addEventListener("click", () => {
      if (b.dataset.board === board) return;
      board = b.dataset.board;
      writeAddress();
      paintControls();
      if (signedIn() || asked) load();
    });
  }
  el.today.addEventListener("click", () => {
    day = null;
    writeAddress();
    paintControls();
    if (signedIn() || asked) load();
  });
  el.date.addEventListener("change", () => {
    const v = validDay(el.date.value);
    day = v;
    writeAddress();
    paintControls();
    if (signedIn() || asked) load();
  });
  el.friends.addEventListener("change", () => {
    friends = el.friends.checked && signedIn();
    load();
  });
  el.show.addEventListener("click", () => {
    asked = true;
    paintControls();
    load();
  });
  el.remove.addEventListener("click", removeMine);
}

async function boot() {
  wire();
  paintControls();
  if (!document.querySelector('meta[name="gt-api"]')) {
    // Not reachable in a real build (the page is only built with
    // accounts), but a page with no service must not offer to ask it.
    el.gate.hidden = true;
    say("Leaderboards are not available on this version of the site.");
    return;
  }
  try {
    account = await import("../account.js");
    await account.bootAccount();
    /* Signing in or out in another tab: follow it. Signed out, the
       board stays on screen only if this visitor had asked for it. */
    let who = myHandle();
    account.onAccountChange(() => {
      // The same person confirmed again (a background check) is not a change.
      if (myHandle() === who) return;
      who = myHandle();
      if (!signedIn()) friends = false;
      paintControls();
      if (signedIn() || asked) load();
      else el.boardBox.hidden = true;
    });
  } catch {
    account = null;
  }
  paintControls();
  if (signedIn()) load();
}

boot();
