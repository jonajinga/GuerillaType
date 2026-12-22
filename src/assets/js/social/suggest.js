/* Suggest to a friend (release 57; plans/social.md, section 6, and
   plans/boards.md, "Releases 57 and 58").

   Two ways in, one place each:

   - From the item: a row "Suggest to a friend" on a book's details, a
     poem's More, a quote's More in the reader, a shelf's Filters, the
     test's More, and Settings' Theme group. Any control marked
     data-suggest opens the sheet (main.js listens for it, in a build
     with accounts): data-suggest-item holds the item as JSON
     (social/suggest-item.js) and data-suggest-name what the sheet calls
     it (a book's title, a shelf's name; anything else is "this quote",
   "this test"); data-suggest-live="theme" means the theme in use. The rows are
     data-signed-in-only, so nobody signed out sees them.
   - From a friend: "Suggest something" in the sheet behind their three
     dots on People opens the Library, choosing for them (57.4, A): a bar
     says so, and pressing a book sends it. Who it is for is kept in this
     tab only (sessionStorage), never in the address.

   The sheet lists every friend; one who has not turned on Suggestions
   from friends is greyed, "Not taking suggestions" (57.2, A). Choose a
   friend, then Send; the sheet closes and the page says "Sent to
   <handle>." (57.5, A). Under Send, how many of today's five are left
   (57.1, A). An account service from before release 57 answers 404: the
   sheet says suggestions are not ready, and nothing else happens.

   A sheet never opens over another (plans/quiet.md, standard 6): the
   dialog or menu the row was in is closed first. */

import { discNode } from "./person.js";
import { cleanItem } from "./suggest-item.js";
import { icon } from "../util/icons.js";
import { toast } from "../util/dom.js";

const FOR_KEY = "gt:suggest-for";
const api = () => import("../net/inbox-api.js");

let sheet = null;
function build() {
  const d = document.createElement("dialog");
  d.className = "dialog suggest";
  d.id = "suggest-sheet";
  d.setAttribute("aria-labelledby", "suggest-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="suggest-title"></h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset">
        <ul class="glist__rows" id="suggest-list" aria-labelledby="suggest-title"></ul>
      </div>
      <button type="button" class="btn btn--primary suggest__send" id="suggest-send" disabled>Send</button>
      <p class="glist__footnote suggest__left" id="suggest-status" role="status"></p>
    </div>`;
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d);
  return d;
}

/* The theme in use, when it is one of the site's themes: its item and
   name, from the list Settings draws (/data/themes.json). */
async function themeNow() {
  const id = document.documentElement.getAttribute("data-theme") || "";
  try {
    const list = await (await fetch("/data/themes.json")).json();
    const t = Array.isArray(list) ? list.find((x) => x && x.id === id) : null;
    return t ? { item: { kind: "theme", id }, name: `the theme ${t.name}` } : null;
  } catch { return null; }
}

/* What the control suggests: { item, name }, or null. */
async function itemOf(btn) {
  if (btn.dataset.suggestLive === "theme") return themeNow();
  let raw = null;
  try { raw = JSON.parse(btn.dataset.suggestItem || "null"); } catch {}
  const item = cleanItem(raw);
  if (!item) return null;
  const named = btn.dataset.suggestName || "";
  const name = item.kind === "book" && named ? named
    : item.kind === "shelf" && named ? `the shelf ${named}`
    : `this ${item.kind}`;
  return { item, name };
}

/* Where focus goes back when the sheet closes: the control, or, when it
   sat in a menu or a dialog that has closed, the button that opened it. */
function returnPoint(btn) {
  const menu = btn.closest(".more-menu, [role='menu']");
  const dlg = btn.closest("dialog");
  const owner = menu && menu.id ? document.querySelector(`[aria-controls="${menu.id}"]`)
    : dlg && dlg.id ? document.querySelector(`[data-opens="${dlg.id}"], [aria-controls="${dlg.id}"]`) : null;
  return () => {
    const to = btn.getClientRects().length ? btn : owner;
    try { if (to) to.focus({ preventScroll: true }); } catch {}
  };
}

export async function openSuggest(btn) {
  const back = returnPoint(btn);
  const host = btn.closest("dialog");
  if (host && host.open) host.close();
  const what = await itemOf(btn);
  if (!what) { toast("This cannot be suggested.", "bad"); return; }

  sheet ||= build();
  const list = sheet.querySelector("#suggest-list");
  const send = sheet.querySelector("#suggest-send");
  const status = sheet.querySelector("#suggest-status");
  const title = sheet.querySelector("#suggest-title");
  const say = (msg) => { status.textContent = msg || ""; };
  /* "Suggest Walden to": a book's title in italics. */
  title.textContent = "";
  if (what.item.kind === "book" && what.name !== "this book") {
    const i = document.createElement("i");
    i.textContent = what.name;
    title.append("Suggest ", i, " to");
  } else title.textContent = `Suggest ${what.name} to`;
  list.textContent = "";
  send.hidden = true;
  send.disabled = true;
  send.textContent = "Send";
  say("Finding your friends…");
  sheet.addEventListener("close", back, { once: true });
  if (!sheet.open) sheet.showModal();

  const m = await api();
  let r;
  try {
    r = await m.getSuggest();
  } catch (e) {
    say(m.notReady(e) ? "Suggestions are not ready yet. Try again later." : m.inboxErrorText(e));
    return;
  }
  const friends = Array.isArray(r && r.friends) ? r.friends : [];
  if (!friends.length) { say("You have no friends here yet. A friend is someone you follow who follows you back."); return; }
  const cap = Number(r.cap) || 5;
  let left = Math.max(0, Number(r.left) || 0);
  let chosen = null;
  const paint = () => {
    send.hidden = false;
    send.disabled = !chosen || !left;
    send.textContent = chosen && left ? `Send to ${chosen}` : "Send";
    say(left ? `${left} of ${cap} left today.` : `You have sent all ${cap} suggestions for today. You can send more tomorrow.`);
  };
  for (const f of friends) {
    if (!f || typeof f.handle !== "string") continue;
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row person suggest__friend";
    b.dataset.handle = f.handle;
    const name = document.createElement("span");
    name.className = "glist__label";
    name.textContent = f.handle;
    b.append(discNode(f.handle, "", f.pic), name);
    if (f.open) {
      b.setAttribute("aria-pressed", "false");
      const tick = document.createElement("span");
      tick.className = "suggest__tick";
      tick.innerHTML = icon("check");
      b.append(tick);
      b.addEventListener("click", () => {
        chosen = f.handle;
        for (const o of list.querySelectorAll("[aria-pressed]")) o.setAttribute("aria-pressed", String(o === b));
        paint();
      });
    } else {
      b.disabled = true;
      const v = document.createElement("span");
      v.className = "glist__value";
      v.textContent = "Not taking suggestions";
      b.append(v);
    }
    li.append(b);
    list.append(li);
  }
  paint();
  send.onclick = async () => {
    if (!chosen || !left) return;
    const to = chosen;
    send.disabled = true;
    try {
      const done = await m.suggestTo(to, what.item);
      left = Math.max(0, Number(done && done.left) || 0);
      sheet.close();
      toast(`Sent to ${to}.`);
    } catch (e) {
      if (e && e.code === "suggest_limit") left = 0;
      paint();
      say(e && e.code === "off" ? `${to} is not taking suggestions.` : m.inboxErrorText(e));
    }
  };
}

/* ---- choosing for a friend, in the Library (57.4, A) ---- */

export function startChoosing(handle) {
  try { sessionStorage.setItem(FOR_KEY, handle); } catch { return false; }
  location.assign("/library/");
  return true;
}

const choosingFor = () => { try { return sessionStorage.getItem(FOR_KEY) || ""; } catch { return ""; } };
const stopChoosing = () => { try { sessionStorage.removeItem(FOR_KEY); } catch {} };
const BOOK_PATH = /^\/library\/([a-z0-9][a-z0-9-]{0,119})\/$/;

/* On a page of the Library, while a friend is being chosen for: the bar,
   and a press on a book sends it. */
export function mountChoosing() {
  const handle = choosingFor();
  const main = document.getElementById("main");
  if (!handle || !main || main.querySelector(".suggest-choosing")) return;
  const bar = document.createElement("div");
  bar.className = "suggest-choosing";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Choosing for a friend");
  const text = document.createElement("p");
  text.className = "suggest-choosing__text";
  text.textContent = `Choosing for ${handle}. Press a book to suggest it.`;
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "btn btn--small";
  cancel.textContent = "Cancel";
  bar.append(text, cancel);
  main.prepend(bar);
  const end = () => { stopChoosing(); bar.remove(); document.removeEventListener("click", onClick, true); };
  cancel.addEventListener("click", end);
  let busy = false;
  async function onClick(e) {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let u;
    try { u = new URL(a.href, location.href); } catch { return; }
    const hit = u.origin === location.origin && u.pathname.match(BOOK_PATH);
    if (!hit) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    const m = await api();
    try {
      await m.suggestTo(handle, { kind: "book", id: hit[1] });
      end();
      toast(`Sent to ${handle}.`);
    } catch (err) {
      const msg = m.notReady(err) ? "Suggestions are not ready yet. Try again later."
        : err && err.code === "off" ? `${handle} is not taking suggestions.` : m.inboxErrorText(err);
      if (m.notReady(err) || (err && (err.code === "off" || err.code === "not_friend" || err.code === "suggest_limit"))) end();
      toast(msg, "bad");
    } finally {
      busy = false;
    }
  }
  document.addEventListener("click", onClick, true);
}

export default { openSuggest, startChoosing, mountChoosing };
