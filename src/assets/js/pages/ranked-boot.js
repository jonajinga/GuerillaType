/* /ranked/: the Ranked runs page (src/ranked.njk; plans/quiet.md,
   section 7, answer 3, and the owner's "More ranked runs" of 14
   November 2026). The rows are in the markup and work without this
   script; it writes what each row shows at its right.

   - Every run with a board in each language is typed in the language
     last chosen in the leaderboards' Filters (tt:lb-lang; release 31:
     every test has a board in every language), and its row names the
     language when it is not English. Quotes, code and the text of the
     year are English.
   - The daily and weekly rows' second line says when their boards
     reset, by this device's clock until the service has answered:
     midnight UTC, and Monday's for the week.
   - Signed in, each row's value is your best and your place, "92 wpm,
     3rd", in the period its board opens on (this week for a test,
     today for the daily run), or "Not entered". One request asks for
     them all (GET /lb/mine). An account service from before release
     31 has no such request; the five boards it has are asked for one by
     one, all time.
   - Signed out, nothing is asked of the account service (account.js
     answers "signed out" from this browser's own storage), the values
     stay empty, and one line under the list says a ranked run needs an
     account. */

import { BOARD_ORDER, boardName, boardLanguage, ordinal, resetText } from "../lb/boards.js";
import { boardFor, periodEnd, periodOf } from "../engine/ranked.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

const rows = new Map([...document.querySelectorAll("[data-ranked-row]")].map((r) => [r.dataset.rankedRow, r]));
const signedOutLine = document.getElementById("ranked-signed-out");
const UNIT = speedUnit();
const OLD = ["time-15", "time-60", "words-50", "daily", "year"];
let account = null;
let skew = 0;       // the service's clock minus this device's, in ms, once it has answered

/* A row's board in the language last chosen. */
function resolve(b) {
  let l = null;
  try { l = localStorage.getItem("tt:lb-lang"); } catch {}
  return boardFor(b, l);
}

function set(el, text) {
  if (!el) return;
  el.textContent = text || "";
  el.hidden = !text;
}

/* Each row's run and name follow the language. */
function paintLanguage() {
  for (const [id, row] of rows) {
    const b = resolve(id);
    if (b === id) continue;
    row.setAttribute("href", `/practice/?ranked=${encodeURIComponent(b)}`);
    for (const n of row.querySelectorAll("[data-ranked-name]")) n.textContent = `${boardName(b, "short")}, ${boardLanguage(b)}`;
  }
}

function paintReset() {
  const now = Date.now() + skew;
  for (const [id, win] of [["daily", "day"], ["weekly", "week"]]) {
    const row = rows.get(id);
    if (row) set(row.querySelector("[data-ranked-reset]"), resetText(periodEnd(periodOf(win, now)) - now));
  }
  paintHero();
}

/* The large card (the Apple way, family E): today's text, from the
   Daily's own row, so the two always agree: its run in the language
   chosen, when it resets and, signed in, your best on it today. */
const hero = {
  name: document.getElementById("ranked-hero-name"),
  reset: document.getElementById("ranked-hero-reset"),
  mine: document.getElementById("ranked-hero-mine"),
  go: document.getElementById("ranked-hero-go"),
};
function paintHero() {
  const row = rows.get("daily");
  if (!row || !hero.go) return;
  const b = resolve("daily");
  hero.go.setAttribute("href", row.getAttribute("href"));
  if (hero.name) hero.name.textContent = b === "daily" ? "Daily 50 words" : `Daily 50 words, ${boardLanguage(b)}`;
  const reset = row.querySelector("[data-ranked-reset]");
  set(hero.reset, reset ? reset.textContent : "");
  const value = row.querySelector("[data-ranked-value]");
  const v = value && !value.hidden ? value.textContent : "";
  set(hero.mine, !v ? "" : v === "Not entered" ? "You have not typed it today." : `Your best today: ${v}.`);
}

const handle = () => {
  const a = account && account.getAccount();
  return a && a.user ? a.user.handle : null;
};

/* { <board>: { wpm, rank } } for the boards you are on. */
async function places() {
  const lb = await import("../net/lb-api.js");
  try {
    const d = await lb.getMine();
    const t = Date.parse(d.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    return { all: false, got: Object.fromEntries((d.entries || []).map((e) => [e.board, e])) };
  } catch (err) {
    if (!err || (err.code !== "no_board" && err.status !== 404)) throw err;
  }
  const got = {};
  await Promise.all(OLD.map(async (id) => {
    try {
      const b = resolve(id);
      const d = await lb.getBoard(b);
      if (d.me) got[b] = d.me;
    } catch { /* a board that could not be read shows no value */ }
  }));
  return { all: true, got };
}

async function paintPlaces() {
  const who = handle();
  if (signedOutLine) signedOutLine.hidden = !!who;
  for (const r of rows.values()) set(r.querySelector("[data-ranked-value]"), "");
  paintHero();
  if (!who) return;
  let res;
  try { res = await places(); } catch { return; }
  if (handle() !== who) return;
  for (const id of BOARD_ORDER) {
    const row = rows.get(id);
    if (!row || (res.all && !OLD.includes(id))) continue;
    const m = res.got[resolve(id)];
    set(row.querySelector("[data-ranked-value]"), m ? `${speedText(m.wpm, UNIT)}, ${ordinal(m.rank)}` : "Not entered");
  }
  paintReset();
}

async function boot() {
  paintLanguage();
  paintReset();
  setInterval(() => { if (!document.hidden) paintReset(); }, 60000);
  if (!document.querySelector('meta[name="gt-api"]')) return;
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = handle();
    account.onAccountChange(() => {
      if (handle() === who) return;
      who = handle();
      paintPlaces();
    });
  } catch {
    account = null;
  }
  paintPlaces();
}

boot();
