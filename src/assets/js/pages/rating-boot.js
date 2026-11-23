/* /rating/: the Rating page (src/rating.njk; release 37, plans/boards.md,
   Q6 to Q10). Built only with accounts.

   - Signed in, the first group is your own rating, tier and texts for
     this season (GET /rating/me), seen by you alone, and whether Show my
     rating is on; its row opens Your public page, where the switch is.
   - For everyone, the season's list (GET /rating): only the people who
     have Show my rating on (it starts on), ranked by rating.
   - Signed out, nothing personal is asked for, and one line says a
     rating needs an account.

   The rules live in engine/rating.js, shared with the account service;
   every number here is the service's own. */

import { ordinal } from "../lb/boards.js";
import { codenameBits } from "../social/rank-tag.js";

const $ = (id) => document.getElementById(id);
const mine = $("rating-mine");
const list = $("rating-entries");
const status = $("rating-status");
const signedOut = $("rating-signed-out");
let account = null;

const points = (n) => `${Number(n).toFixed(1).replace(/\.0$/, "")} points`;
const set = (el, text) => { if (el) el.textContent = text; };

const handle = () => {
  const a = account && account.getAccount();
  return a && a.user ? a.user.handle : null;
};

async function paintMine(lb) {
  const who = handle();
  if (signedOut) signedOut.hidden = !!who;
  if (mine) mine.hidden = true;
  if (!who) return;
  let d;
  try { d = await lb.getMyRating(); } catch { return; }
  /* The figure large, its unit small (the Apple way, family E). */
  const big = $("rating-points");
  if (big) {
    const n = document.createElement("span");
    n.textContent = Number(d.points).toFixed(1).replace(/\.0$/, "");
    const u = document.createElement("span");
    u.className = "cp-hero__unit";
    u.textContent = " points";
    big.replaceChildren(n, u);
  }
  set($("rating-tier"), d.tier ? d.tier.name : "None yet");
  set($("rating-texts"), `${d.texts} of ${d.full}`);
  const nextRow = $("rating-next-row");
  if (nextRow) nextRow.hidden = !d.next;
  if (d.next) set($("rating-next"), `${d.next.name} at ${points(d.next.points)}`);
  set($("rating-shown"), d.public ? "On" : "Off");
  const priv = $("rating-private");
  if (priv) priv.hidden = !!d.public;
  if (mine) mine.hidden = false;
}

async function paintBoard(lb) {
  let d;
  try {
    d = await lb.getRatingBoard();
  } catch {
    set(status, "The season could not be loaded. Try again later.");
    return;
  }
  list.replaceChildren(...d.entries.map((e) => {
    const li = document.createElement("li");
    const row = document.createElement("div");
    row.className = "glist__row";
    const label = document.createElement("span");
    label.className = "glist__label";
    label.append(`${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo));
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = `${points(e.points)}, ${e.tier ? e.tier.name : ""}`.replace(/, $/, "");
    row.append(label, value);
    li.append(row);
    return li;
  }));
  if (d.entries.length) {
    status.hidden = true;
  } else {
    status.hidden = false;
    set(status, "Nobody shows a rating this season yet.");
  }
}

async function boot() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  const lb = await import("../net/lb-api.js");
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = handle();
    account.onAccountChange(() => {
      if (handle() === who) return;
      who = handle();
      paintMine(lb);
    });
  } catch {
    account = null;
  }
  paintMine(lb);
  paintBoard(lb);
}

boot();
