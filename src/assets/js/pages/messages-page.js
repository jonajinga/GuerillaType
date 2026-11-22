/* Messages, /you/messages/ (release 46; plans/board.md, release 46, and
   plans/boards.md, "Release 46"). In both builds.

   The list: the messages this browser holds keys for (POST
   /messages/read), and with accounts, signed in, the account's (GET
   /messages), newest first, each with its reference and the sender's
   word for its status: Sent, Answered or Closed (46.4). A message that
   is gone is forgotten here. While any lives only in this browser, one
   line says clearing the browser loses it; signed in, Add this
   browser's messages joins them to the account.

   A thread (#<id>) opens in place: the message as sent, each reply and
   answer beside it, and the answer box while the thread is open and has
   room (it holds six, 46.2). More holds the private link, while this
   browser has its key, and Delete, which asks for the word delete.

   A private link (#m=<id>.<key>) keeps its key in this browser and opens
   the thread; the key leaves the address at once. Everything shown is
   built with DOM calls and textContent: a message holds a person's own
   words. */

import * as msgs from "../messages/api.js";
import { TOPICS, SENDER_STATUS, shownFields } from "../messages/fields.js";
import { entryBox, fieldsBox } from "../messages/view.js";
import { STATUSES } from "../board/fields.js";
import { confirmModal } from "../util/modal.js";
import { icon } from "../util/icons.js";

const root = document.querySelector('[data-you-page="messages"]');
if (root) mount();

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function mount() {
  const ACCOUNTS = root.hasAttribute("data-accounts");
  const signedIn = () => ACCOUNTS && document.documentElement.hasAttribute("data-signed-in");
  const $ = (id) => document.getElementById(id);
  const listView = $("messages-list-view"), threadView = $("messages-thread-view");
  const list = $("messages-list"), status = $("messages-status"), deviceNote = $("messages-device-note");
  const claimBtn = $("messages-claim");
  const title = $("you-title");
  const back = root.querySelector(".page-title__back");
  const actions = root.querySelector(".page-title__actions");
  const infoBtn = actions && actions.querySelector(".info-btn");
  const meta = $("msg-meta"), entries = $("msg-entries"), answerForm = $("msg-answer"), answerText = $("msg-answer-text");
  const left = $("msg-left"), ended = $("msg-ended"), threadStatus = $("msg-status");
  const more = $("msg-more"), copyBtn = $("msg-copy"), deleteBtn = $("msg-delete");
  const published = $("msg-published"), publishedLink = $("msg-published-link"), publishedStatus = $("msg-published-status");

  /* More, beside the title while a thread is open. */
  const moreBtn = document.createElement("button");
  moreBtn.type = "button";
  moreBtn.className = "info-btn";
  moreBtn.setAttribute("aria-label", "More: private link, delete");
  moreBtn.setAttribute("aria-haspopup", "dialog");
  moreBtn.dataset.opens = "msg-more";
  moreBtn.innerHTML = icon("ellipsis");
  moreBtn.hidden = true;
  if (actions) actions.append(moreBtn);

  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const sayThread = (msg) => { threadStatus.textContent = msg || ""; };
  let current = null;

  /* A private link: keep its key, then drop it from the address. */
  function takeLink() {
    const m = /^#m=([A-Za-z0-9_-]{8,40})\.([A-Za-z0-9_-]{20,64})$/.exec(location.hash);
    if (!m) return;
    msgs.keep({ id: m[1], key: m[2], ref: "" });
    history.replaceState(null, "", location.pathname + "#" + m[1]);
  }

  function showList() {
    current = null;
    threadView.hidden = true;
    listView.hidden = false;
    title.textContent = "Dispatches";
    back.href = "/menu/you/";
    back.querySelector("span").textContent = "You";
    if (infoBtn) infoBtn.hidden = false;
    moreBtn.hidden = true;
    loadList();
  }

  function row(m) {
    const li = el("li");
    const a = el("a", "glist__row");
    a.href = "#" + m.id;
    const label = el("span", "glist__label");
    label.append(el("span", "msg-row__title", m.title || (TOPICS[m.topic] || {}).title || "Message"),
      el("span", "glist__sub", `${(TOPICS[m.topic] || {}).name || "Message"}, ${m.ref}`));
    const chevron = el("span", "glist__chevron");
    chevron.setAttribute("aria-hidden", "true");
    chevron.innerHTML = icon("chevron-right");
    a.append(label, el("span", "glist__value", SENDER_STATUS[m.status] || ""), chevron);
    li.append(a);
    return li;
  }

  async function loadList() {
    list.setAttribute("aria-busy", "true");
    say("");
    const kept = msgs.keptHere();
    const jobs = [];
    let inAccount = false;
    if (signedIn()) {
      jobs.push(msgs.mine().then((r) => { inAccount = true; return r.messages; }, (e) => { if (e.status === 401) return []; throw e; }));
    }
    if (kept.length) {
      jobs.push(msgs.readKept(kept.map((k) => ({ id: k.id, key: k.key }))).then((r) => {
        if (r.gone && r.gone.length) msgs.forget(r.gone);
        return r.messages;
      }));
    }
    let rows = [];
    try {
      const byId = new Map();
      for (const part of await Promise.all(jobs)) for (const m of part) byId.set(m.id, { ...byId.get(m.id), ...m });
      rows = [...byId.values()].sort((a, b) => (a.updated < b.updated ? 1 : -1));
    } catch (e) {
      say(e && e.message ? e.message : "Your messages could not be loaded. Try again.");
    }
    list.textContent = "";
    if (rows.length) for (const m of rows) list.append(row(m));
    else list.append(Object.assign(el("li"), { className: "glist__row glist__empty", textContent: "No messages yet." }));
    list.removeAttribute("aria-busy");
    const hereOnly = rows.filter((m) => m.account === false);
    deviceNote.hidden = !hereOnly.length || signedIn();
    if (claimBtn) claimBtn.hidden = !(inAccount && hereOnly.length);
  }

  if (claimBtn) {
    claimBtn.addEventListener("click", async () => {
      claimBtn.disabled = true;
      try {
        const r = await msgs.claim(msgs.keptHere().map((k) => ({ id: k.id, key: k.key })));
        say(r.claimed === 1 ? "One message added to your account." : `${r.claimed} messages added to your account.`);
      } catch (e) {
        say(e.message);
      } finally {
        claimBtn.disabled = false;
        loadList();
      }
    });
  }

  function render(m, key) {
    current = { m, key };
    const t = TOPICS[m.topic] || { title: "Your message" };
    title.textContent = t.title;
    meta.textContent = `${m.ref}, sent ${msgs.dateText(m.at)}. ${SENDER_STATUS[m.status] || ""}.`;
    entries.textContent = "";
    entries.append(fieldsBox(shownFields(m.topic, m.fields)));
    for (const p of m.posts || []) {
      entries.append(entryBox(`${p.by === "owner" ? "Reply" : "Your answer"}, ${msgs.dateText(p.at)}`, p.body, p.by === "owner"));
    }
    /* The board (release 47): the post made from this message, with its
       status, and every change since, newest first. An older account
       service sends no `post`, and nothing shows. */
    published.hidden = !m.post;
    if (m.post) {
      publishedLink.href = `/board/${encodeURIComponent(m.post.n)}/`;
      publishedLink.textContent = m.post.title;
      publishedStatus.textContent = STATUSES[m.post.status] || "";
      const changes = (m.post.updates || []).map((u) => `${msgs.dateText(u.at)}: ${u.body || `${STATUSES[u.status] || ""}.`}`);
      if (changes.length) entries.append(entryBox("Changes on the board", changes.join("\n"), true));
    }
    const open = m.status !== "closed" && m.left > 0;
    answerForm.hidden = !open;
    left.textContent = `A thread holds six messages. ${m.left === 1 ? "One is" : `${m.left} are`} left.`;
    ended.hidden = open;
    ended.textContent = m.status === "closed"
      ? "This thread is closed. To write again, send a new message."
      : "This thread is full. To write again, send a new message.";
    copyBtn.hidden = !key;
  }

  async function openThread(id) {
    listView.hidden = true;
    threadView.hidden = false;
    back.href = "#";
    back.querySelector("span").textContent = "Dispatches";
    if (infoBtn) infoBtn.hidden = true;
    moreBtn.hidden = false;
    entries.textContent = "";
    meta.textContent = "";
    published.hidden = true;
    answerForm.hidden = true;
    ended.hidden = true;
    sayThread("");
    const key = msgs.keyFor(id);
    try {
      const r = await msgs.openThread(id, key);
      render(r.message, key);
    } catch (e) {
      if (e.status === 404) msgs.forget([id]);
      title.textContent = "Dispatches";
      moreBtn.hidden = true;
      sayThread(e.message);
    }
  }

  answerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!current) return;
    const text = answerText.value.trim();
    if (!text) { answerText.focus(); return; }
    const btn = answerForm.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const r = await msgs.answer(current.m.id, current.key, text);
      answerText.value = "";
      render(r.message, current.key);
      sayThread("Sent.");
    } catch (err) {
      sayThread(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  copyBtn.addEventListener("click", async () => {
    more.close();
    if (!current || !current.key) return;
    try {
      await navigator.clipboard.writeText(msgs.privateLink({ id: current.m.id, key: current.key }));
      sayThread("Copied.");
    } catch {
      sayThread("It could not be copied. Try again.");
    }
  });

  deleteBtn.addEventListener("click", async () => {
    more.close();
    if (!current) return;
    const ok = await confirmModal({
      title: "Delete this message?",
      message: "It is deleted at once, with every reply, and cannot be brought back.",
      confirmLabel: "Delete",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    try {
      await msgs.deleteThread(current.m.id, current.key);
      msgs.forget([current.m.id]);
      history.replaceState(null, "", location.pathname);
      showList();
      say("Deleted.");
    } catch (e) {
      sayThread(e.message);
    }
  });

  function route() {
    const id = location.hash.slice(1);
    if (/^[A-Za-z0-9_-]{8,40}$/.test(id)) openThread(id);
    else showList();
  }
  window.addEventListener("hashchange", () => { takeLink(); route(); });
  takeLink();
  route();
}
