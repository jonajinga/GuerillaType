/* /ranked/: the Ranked runs page (src/ranked.njk; plans/quiet.md,
   section 7, answer 3). The rows are in the markup and work without
   this script; it writes what each row shows at its right.

   - Every run but the text of the year's is typed in the language last
     chosen in the leaderboards' Filters (tt:lb-lang; release 31: every
     test has a board in every language), and a row names the language
     when it is not English. The daily row's second line says when its
     board resets, by this device's clock: the reset is midnight UTC,
     and nothing has to be asked to know it.
   - Signed in, each row's value is your best on that board and your
     place, "92 wpm, 3rd": this week's for a test, as its board opens on
     this week, or "Not entered". The five boards are asked for once,
     when the page opens. An account service from before release 31
     has no weeks, and its all-time board is shown instead.
   - Signed out, nothing is asked of the account service (account.js
     answers "signed out" from this browser's own storage), the values
     stay empty, and one line under the list says a ranked run needs an
     account. */

import { BOARD_ORDER, boardName, boardLanguage, ordinal, resetText, todayUtc } from "../lb/boards.js";
import { boardFor, boardSpec, periodOf } from "../engine/ranked.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

const DAY_MS = 86400000;
const rows = new Map([...document.querySelectorAll("[data-ranked-row]")].map((r) => [r.dataset.rankedRow, r]));
const signedOutLine = document.getElementById("ranked-signed-out");
const UNIT = speedUnit();
let account = null;
let skew = 0;       // the service's clock minus this device's, in ms, once a board has answered

/* A row's board in the language last chosen. */
function resolve(b) {
  if (b === "year") return b;
  let l = null;
  try { l = localStorage.getItem("tt:lb-lang"); } catch {}
  return boardFor(b, l);
}

function set(el, text) {
  if (!el) return;
  el.textContent = text || "";
  el.hidden = !text;
}

/* Each row's run, board and name follow the language. */
function paintLanguage() {
  for (const [id, row] of rows) {
    const b = resolve(id);
    if (b === id) continue;
    row.querySelector(".ranked__run").setAttribute("href", `/practice/?ranked=${encodeURIComponent(b)}`);
    row.querySelector(".ranked__board").setAttribute("href", `/leaderboards/?board=${encodeURIComponent(b)}`);
    for (const n of row.querySelectorAll("[data-ranked-name]")) n.textContent = `${boardName(b, "short")}, ${boardLanguage(b)}`;
  }
}

function paintReset() {
  const row = rows.get("daily");
  if (!row) return;
  const now = Date.now() + skew;
  set(row.querySelector("[data-ranked-reset]"), resetText(Date.parse(`${todayUtc(now)}T00:00:00Z`) + DAY_MS - now));
}

const handle = () => {
  const a = account && account.getAccount();
  return a && a.user ? a.user.handle : null;
};

async function paintPlaces() {
  const who = handle();
  if (signedOutLine) signedOutLine.hidden = !!who;
  for (const r of rows.values()) set(r.querySelector("[data-ranked-value]"), "");
  if (!who) return;
  const lb = await import("../net/lb-api.js");
  await Promise.all(BOARD_ORDER.map(async (id) => {
    try {
      const b = resolve(id);
      const week = boardSpec(b).windowed ? periodOf("week", Date.now() + skew) : undefined;
      let d;
      try { d = await lb.getBoard(b, { period: week }); } catch (err) {
        if (!week || !err || err.code !== "bad_period") throw err;
        d = await lb.getBoard(b);
      }
      if (handle() !== who) return;
      const t = Date.parse(d.now);
      if (Number.isFinite(t)) skew = t - Date.now();
      const m = d.me;
      set(rows.get(id).querySelector("[data-ranked-value]"), m ? `${speedText(m.wpm, UNIT)}, ${ordinal(m.rank)}` : "Not entered");
    } catch { /* a board that could not be read shows no value */ }
  }));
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
