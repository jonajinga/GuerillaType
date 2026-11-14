/* /ranked/: the Ranked runs page (src/ranked.njk; plans/quiet.md,
   section 7, answer 3). The rows are in the markup and work without
   this script; it writes what each row shows at its right.

   - The daily row is the daily run in the language last chosen on the
     leaderboards page (tt:lb-lang), as Compete's rows and the
     leaderboards' Daily tab read it. Its second line says when its
     board resets, by this device's clock: the reset is midnight UTC,
     and nothing has to be asked to know it.
   - Signed in, each row's value is your best on that board and your
     place, "92 wpm, 3rd", or "Not entered". The five boards are asked
     for once, when the page opens.
   - Signed out, nothing is asked of the account service (account.js
     answers "signed out" from this browser's own storage), the values
     stay empty, and one line under the list says a ranked run needs an
     account. */

import { BOARD_ORDER, boardName, ordinal, resetText, todayUtc, dailyLanguage } from "../lb/boards.js";
import { dailyBoardFor } from "../engine/ranked.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

const DAY_MS = 86400000;
const rows = new Map([...document.querySelectorAll("[data-ranked-row]")].map((r) => [r.dataset.rankedRow, r]));
const signedOutLine = document.getElementById("ranked-signed-out");
const UNIT = speedUnit();
let account = null;
let skew = 0;       // the service's clock minus this device's, in ms, once a board has answered

/* "daily" is the daily board in the language last chosen. */
function resolve(b) {
  if (b !== "daily") return b;
  let l = null;
  try { l = localStorage.getItem("tt:lb-lang"); } catch {}
  return dailyBoardFor(l);
}

function set(el, text) {
  if (!el) return;
  el.textContent = text || "";
  el.hidden = !text;
}

/* The daily row's run, board and name follow its language. */
function paintDaily() {
  const row = rows.get("daily");
  if (!row) return;
  const b = resolve("daily");
  if (b === "daily") return;
  row.querySelector(".ranked__run").setAttribute("href", `/practice/?ranked=${encodeURIComponent(b)}`);
  row.querySelector(".ranked__board").setAttribute("href", `/leaderboards/?board=${encodeURIComponent(b)}`);
  for (const n of row.querySelectorAll("[data-ranked-name]")) n.textContent = `${boardName(b, "short")}, ${dailyLanguage(b)}`;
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
      const d = await lb.getBoard(resolve(id));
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
  paintDaily();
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
