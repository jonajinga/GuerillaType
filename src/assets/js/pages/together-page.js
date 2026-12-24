/* Books together, /you/books/ (release 39; plans/boards.md, F10).

   Builds with accounts only (src/you-books.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /together, then a row for each book typed with a
   friend: its title from the library's list (a book the library no
   longer has is left out), the friend, and both chapters. An invitation
   has Join and No; one's own ask waiting has Take back; a book being
   typed has Leave. Start a book together opens a list of every book of
   the library, the books this profile has typed in first
   (social/together.js, fillBookPick), then its friends, one sheet after
   the other. Each row's chapters are what the account service holds
   once this browser has sent its own (sendProgress, then withSent). */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { discNode } from "../social/person.js";
import { rememberBooks, sendProgress, withSent, togetherText, libraryTitles as loadLib, chapterCount, fillBookPick, LIST_FAILED } from "../social/together.js";
import { $ } from "../util/dom.js";
import { barsHtml } from "../util/figures.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

export function mountTogether() {
  const list = $("#together-list");
  const status = $("#together-status");
  const start = $("#together-start");
  const bookSheet = $("#together-books");
  const bookPick = $("#together-book-pick");
  const bookNext = $("#together-book-next");
  const bookNote = $("#together-book-note");
  const friendSheet = $("#together-friends");
  const friendList = $("#together-friend-list");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const fail = async (e) => say((await loadApi()).groupErrorText(e));
  let chosen = null;

  function btn(label, action, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn--small";
    b.dataset.action = action;
    b.textContent = label;
    b.addEventListener("click", async () => { b.disabled = true; try { await onClick(); } finally { b.disabled = false; } });
    return b;
  }

  function row(b, title) {
    const li = document.createElement("li");
    li.className = "glist__row together__row person";
    li.dataset.id = b.id;
    /* The friend's picture, always (release 41b). */
    li.append(discNode(b.with, "", b.pic, b.withRankNo));
    /* The title alone is the link, then the words, then a bar for each of
       you, by chapters of the whole. */
    const what = document.createElement("span");
    what.className = "glist__label";
    const t = document.createElement("a");
    t.className = "together__title";
    t.href = `/library/${encodeURIComponent(b.book)}/`;
    t.append(Object.assign(document.createElement("i"), { textContent: title }));
    what.append(t);
    const sub = document.createElement("span");
    sub.className = "glist__sub";
    sub.textContent = b.joined ? `With ${b.with}. ${togetherText(b)}`
      : b.asked ? `You asked ${b.with}. It begins when they join.`
      : `${b.with} asks you to type it together.`;
    what.append(sub);
    li.append(what);
    if (b.joined) chapterCount(b.book).then((n) => {
      if (!n) return;
      const at = (ch) => (ch == null ? 0 : ch + 1), rows = [[b.with, at(b.them)], ["You", at(b.me)]];
      li.insertAdjacentHTML("beforeend", barsHtml(rows.map(([name, v]) => ({ name, v, text: `${v}/${n}` })), { top: n }).replace('class="fig ', 'aria-hidden="true" class="fig together__bars '));
      sub.replaceChildren(`With ${b.with}.`, Object.assign(document.createElement("span"), { className: "visually-hidden", textContent: ` ${togetherText(b)}` }));
    });
    if (!b.joined && !b.asked) {
      li.append(btn("Join", "join", async () => {
        try { await (await loadApi()).joinTogether(b.id); say(`You and ${b.with} are typing it together.`); load(getAccount()); } catch (e) { fail(e); }
      }));
      li.append(btn("No", "decline", async () => {
        try { await (await loadApi()).leaveTogether(b.id); say(""); load(getAccount()); } catch (e) { fail(e); }
      }));
    } else {
      li.append(btn(b.joined ? "Leave" : "Take back", "leave", async () => {
        try { await (await loadApi()).leaveTogether(b.id); say(b.joined ? `You left. It is deleted for ${b.with} too.` : ""); load(getAccount()); } catch (e) { fail(e); }
      }));
    }
    return li;
  }

  /* A friend in the sheet: their disc, then their handle. */
  function sheetRow(ul, label, onClick, handle, pic) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row person";
    b.append(discNode(handle, "", pic));
    const l = document.createElement("span");
    l.className = "glist__label";
    l.textContent = label;
    b.append(l);
    b.addEventListener("click", onClick);
    li.append(b);
    ul.append(li);
  }
  function sheetEmpty(ul, text) {
    const li = document.createElement("li");
    li.className = "glist__row feed__empty";
    li.textContent = text;
    ul.append(li);
  }

  /* Start: any book of the library, then Choose a friend. */
  start.addEventListener("click", async () => {
    const n = await fillBookPick(bookPick);
    bookNext.disabled = !n;
    bookNote.textContent = n ? "" : LIST_FAILED;
    bookNote.hidden = !!n;
    bookSheet.showModal();
  });
  bookNext.addEventListener("click", () => {
    chosen = bookPick.value || null;
    if (!chosen) return;
    bookSheet.close();
    pickFriend();
  });

  async function pickFriend() {
    friendList.textContent = "";
    let friends = [];
    try {
      const { following = [] } = await (await import("../net/social-api.js")).getFriends();
      friends = following.filter((f) => f.mutual);
    } catch (e) { fail(e); return; }
    for (const f of friends) {
      sheetRow(friendList, f.handle, async () => {
        friendSheet.close();
        if (!chosen) return;
        try {
          await (await loadApi()).askTogether(chosen, f.handle);
          say(`Asked ${f.handle}. It begins when they join.`);
          load(getAccount());
        } catch (e) { fail(e); }
      }, f.handle, f.pic);
    }
    if (!friends.length) sheetEmpty(friendList, "No friends yet. A friend is someone you follow who follows you back.");
    friendSheet.showModal();
  }

  let seq = 0;
  async function load(session) {
    const mine = ++seq;
    list.textContent = "";
    if (!session) return;
    list.setAttribute("aria-busy", "true");
    let box;
    try {
      box = await (await loadApi()).getTogether();
    } catch (e) {
      if (mine !== seq) return;
      list.removeAttribute("aria-busy");
      start.hidden = true;
      const m = await loadApi();
      say(m.notReady(e) ? "Books together is not ready yet. Try again later." : m.groupErrorText(e));
      return;
    }
    const titles = await loadLib();
    if (mine !== seq) return;
    const books = ((box && Array.isArray(box.books) && box.books) || []).filter((b) => titles.has(b.book));
    /* Which books to send chapters for after a run, and what this
       profile has typed in them now, sent before the rows are drawn so
       that the rows say it. */
    rememberBooks(books);
    await sendProgress();
    if (mine !== seq) return;
    list.removeAttribute("aria-busy");
    start.hidden = false;
    for (const b of withSent(books)) list.append(row(b, titles.get(b.book)));
    if (!books.length) {
      const li = document.createElement("li");
      li.className = "glist__row feed__empty";
      li.textContent = "No books together yet.";
      list.append(li);
    }
  }

  bootAccount().then(() => load(getAccount()));
  onAccountChange((s) => load(s));
}

export default { mountTogether };
