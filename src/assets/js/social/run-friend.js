/* On a friend's run, the page's More (release 41b; plans/boards.md, 41b.3,
   and the board's run-friend screen).

   Loaded by social/run-by.js only when the viewer is signed in and a
   mutual friend of the person the run names. Two rows in More, so the
   page keeps one primary action, Type this test:

     - Send a phrase: the site's phrases (social/phrases.js), one row
       each, in a sheet of its own, as behind a friend's three dots on
       People. It arrives if they have reactions turned on.
     - Duel on this text: only for a run of a quote that a duel can type
       again exactly, a quote with a board of its own (lb/quote-board.js);
       hidden for every other run. The account service checks both again:
       only a friend, and only such a quote.

   Nothing here is offered to anyone who is not a friend, and nothing is
   sent until a row is pressed. */

import { PHRASES } from "./phrases.js";

const X = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

let sheet = null;
function phraseSheet() {
  if (sheet) return sheet;
  const d = document.createElement("dialog");
  d.className = "dialog";
  d.id = "run-phrase";
  d.setAttribute("aria-labelledby", "run-phrase-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="run-phrase-title">Send a phrase</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${X}</button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset">
        <div class="glist__rows" id="run-phrases"></div>
      </div>
    </div>`;
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d);
  sheet = d;
  return d;
}

/* The quote's own board, when this run is of a quote a duel can type
   again; else null. */
async function duelBoard(model) {
  const src = model && model.src;
  if (!src || src.prefix !== "q" || !src.id) return null;
  const [{ loadQuoteBoards }, { isQuoteBoard }] = await Promise.all([import("../lb/quote-board.js"), import("../engine/ranked.js")]);
  if (!(await loadQuoteBoards())) return null;
  return isQuoteBoard(src.id) ? src.id : null;
}

export function mountRunFriend({ handle, model, note } = {}) {
  const more = document.getElementById("tt-shared-more");
  const say = (msg) => { if (note) { note.textContent = msg || ""; note.hidden = !msg; } };
  const back = () => { try { (more || document.body).focus({ preventScroll: true }); } catch { /* gone */ } };

  const phrase = document.getElementById("tt-send-phrase");
  if (phrase) {
    phrase.hidden = false;
    phrase.addEventListener("click", () => {
      const d = phraseSheet();
      const rows = d.querySelector("#run-phrases");
      rows.replaceChildren();
      PHRASES.forEach((p, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "glist__row";
        b.dataset.phrase = String(i);
        const label = document.createElement("span");
        label.className = "glist__label";
        label.textContent = p;
        b.append(label);
        b.addEventListener("click", async () => {
          d.close();
          const m = await import("../net/inbox-api.js");
          try {
            await m.sendPhrase(handle, i);
            say(`Sent to ${handle}.`);
          } catch (e) {
            say(e && e.code === "off" ? `${handle} has reactions turned off.` : m.inboxErrorText(e));
          }
        });
        rows.append(b);
      });
      d.addEventListener("close", back, { once: true });
      d.showModal();
    });
  }

  const duel = document.getElementById("tt-duel-this");
  if (duel) {
    duelBoard(model).then((board) => {
      if (!board) return;
      duel.hidden = false;
      duel.addEventListener("click", async () => {
        const m = await import("../net/inbox-api.js");
        try {
          const d = await m.startDuel(handle, board);
          location.assign(`/practice/?duel=${encodeURIComponent(d.id)}`);
        } catch (e) {
          say(e && e.code === "open" ? `You already have a duel open with ${handle}.`
            : e && e.code === "off" ? `${handle} has duels turned off.`
            : m.inboxErrorText(e));
          back();
        }
      });
    }).catch(() => {});
  }
}
