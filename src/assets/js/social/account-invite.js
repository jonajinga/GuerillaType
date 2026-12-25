/* What an account adds, said once after a good run (release 106).

   A quiet card under the results, and not in them (December 22, 2026), so
   the results stay as short as they are without it: a heading with its
   tip and two links, Create an account and Not now. It shows only in the
   build with accounts, only signed out, never on a person's first run of
   all, only after a finished run of at least 10 wpm at 90% accuracy or
   better, and at most once a week. It goes when the results do. Not now puts it
   away for good, on this browser. Nothing is sent anywhere: the two keys
   it keeps stay in this browser (tt:account-invite). */

import { tipButton } from "../util/tip-button.js";

const KEY = "tt:account-invite";
const WEEK = 7 * 24 * 60 * 60 * 1000;

function read() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
function write(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}

/* Whether the card may show for this run, at this moment. Exported for
   check-account-invite. */
export function inviteDue(r, { now = Date.now(), state = read(), accounts, signedIn, runs = 2 } = {}) {
  const on = accounts ?? !!document.querySelector('meta[name="gt-api"]');
  const inNow = signedIn ?? document.documentElement.hasAttribute("data-signed-in");
  if (!on || inNow || !r || r.failed || runs < 2) return false;
  if (!(Number(r.wpm) >= 10 && Number(r.accuracy) >= 90)) return false;
  if (state.dismissed) return false;
  if (Number(state.last) > 0 && now - Number(state.last) < WEEK) return false;
  return true;
}

export function offerAccount(resultsEl, r, { runs } = {}) {
  if (!resultsEl) return;
  const was = document.getElementById("tt-account-invite");
  if (was) was.remove();
  if (!inviteDue(r, { runs })) return;
  const here = location.pathname + location.search;
  const card = document.createElement("aside");
  card.className = "account-invite";
  card.id = "tt-account-invite";
  card.setAttribute("aria-labelledby", "account-invite-title");
  card.innerHTML = `
    <div class="account-invite__head"><h3 class="account-invite__title" id="account-invite-title">Keep your runs</h3>${tipButton("An account keeps them on every device. It is free, with no password.", "More about an account")}</div>
    <div class="account-invite__actions">
      <a class="btn btn--primary btn--small" href="/you/account/?new=1&from=${encodeURIComponent(here)}">Create an account</a>
      <button type="button" class="btn btn--small" data-invite-dismiss>Not now</button>
    </div>`;
  const state = read();
  write({ ...state, last: Date.now() });
  card.querySelector("[data-invite-dismiss]").addEventListener("click", () => {
    write({ ...read(), dismissed: true });
    card.remove();
    resultsEl.focus({ preventScroll: true });
  });
  resultsEl.after(card);
}
