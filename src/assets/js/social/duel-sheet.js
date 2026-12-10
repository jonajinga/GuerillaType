/* Duel, on the results card (plans/duels-and-live-races.md, D1).

   One sheet, opened by the Duel button of a plain test's card: the test
   it would be ("25 words"), then Anyone with the link, then up to five
   friends, most recent first, and All friends. Choosing a row makes the
   duel and goes to its text at once, on the practice page, as Next test
   would:

     Anyone with the link   POST /duels/open { board }  -> /practice/?open=<code>
     a friend               POST /duels { to, board }   -> /practice/?duel=<id>

   The board is the length of the test just typed when a duel can be that
   long (10, 25, 50 or 100 words), and 25 words otherwise. Signed out,
   the sheet says what a duel needs and offers Sign in; nothing is asked
   of the account service. Built in script, with the site's dialog and
   grouped list (components/dialog.css, grouped-list.css), and closed by
   its Close button, Escape or a press on the page behind. */

import { discNode } from "./person.js";
import { setCodename } from "./rank-tag.js";
import { signedInHandle } from "./add-friend.js";
import { icon } from "../util/icons.js";

export const DUEL_LENGTHS = [10, 25, 50, 100];
const MAX_FRIENDS = 5;
const api = () => import("../net/inbox-api.js");

/* "words-<n>" for a length a duel can be, else words-25. */
export const boardForWords = (words) => `words-${DUEL_LENGTHS.includes(Number(words)) ? Number(words) : 25}`;
const wordsOf = (board) => Number(board.slice(6));

export function openDuelSheet({ words } = {}) {
  const board = boardForWords(words);
  const opener = document.activeElement;
  const d = document.createElement("dialog");
  d.className = "dialog duel-sheet";
  d.id = "duel-sheet";
  d.setAttribute("aria-labelledby", "duel-sheet-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="duel-sheet-title">Duel</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <p class="duel-sheet__test" id="duel-sheet-test"></p>
      <div class="glist glist--inset" id="duel-sheet-groups"></div>
      <p class="glist__footnote" id="duel-sheet-status" role="status"></p>
    </div>`;
  d.querySelector("#duel-sheet-test").textContent = `${wordsOf(board)} words`;
  const groups = d.querySelector("#duel-sheet-groups");
  const status = d.querySelector("#duel-sheet-status");
  const say = (t) => { status.textContent = t || ""; };
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    d.remove();
    try { if (opener && opener.focus) opener.focus({ preventScroll: true }); } catch { /* the page keeps its place */ }
  });
  document.body.append(d);

  const group = (title) => {
    const g = document.createElement("section");
    g.className = "glist__group";
    if (title) {
      const h = document.createElement("h3");
      h.className = "glist__title";
      h.textContent = title;
      g.append(h);
    }
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    g.append(ul);
    groups.append(g);
    return ul;
  };
  const li = (child) => { const x = document.createElement("li"); x.append(child); return x; };
  const busy = (on) => { for (const b of d.querySelectorAll("button.glist__row")) b.disabled = on; };

  /* Make the duel, then go to its text. */
  async function choose(make, where) {
    busy(true);
    say("Making your duel…");
    try {
      const m = await api();
      const made = await make(m);
      location.assign(where(made));
    } catch (e) {
      busy(false);
      say((await api()).inboxErrorText(e));
    }
  }

  d.showModal();

  if (!signedInHandle()) {
    groups.innerHTML = `<p class="duel-sheet__needs">A duel needs an account, so the site knows who is who.</p>
      <a class="btn btn--primary" href="/you/account/">Sign in</a>`;
    return d;
  }

  const link = document.createElement("button");
  link.type = "button";
  link.className = "glist__row";
  link.id = "duel-anyone";
  link.innerHTML = `<span class="glist__icon">${icon("link")}</span><span class="glist__label">Anyone with the link</span>`;
  link.addEventListener("click", () => choose((m) => m.makeOpenDuel(board), (r) => `/practice/?open=${encodeURIComponent(r.code)}`));
  group("").append(li(link));

  /* Friends: people who follow you back, the latest first. A list that
     does not load leaves the group out and says why. */
  (async () => {
    let friends = [];
    try {
      const r = await (await import("../net/social-api.js")).getFriends();
      friends = (r && Array.isArray(r.following) ? r.following : []).filter((x) => x && x.mutual && x.handle).reverse().slice(0, MAX_FRIENDS);
    } catch (e) {
      say((await api()).inboxErrorText(e));
      return;
    }
    if (!friends.length || !d.isConnected) return;
    const ul = group("Friends");
    for (const f of friends) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row person";
      b.dataset.handle = f.handle;
      const name = document.createElement("span");
      name.className = "glist__label";
      setCodename(name, f.handle, undefined);
      b.append(discNode(f.handle, "", f.pic), name);
      b.addEventListener("click", () => choose((m) => m.startDuel(f.handle, board), (r) => `/practice/?duel=${encodeURIComponent(r.id)}`));
      ul.append(li(b));
    }
    const all = document.createElement("a");
    all.className = "glist__row";
    all.href = "/you/friends/";
    all.innerHTML = `<span class="glist__label">All friends</span><span class="glist__chevron">${icon("chevron-right")}</span>`;
    ul.append(li(all));
  })();
  return d;
}

export default { openDuelSheet, boardForWords, DUEL_LENGTHS };
