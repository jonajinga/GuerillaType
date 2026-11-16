/* The owner's desk, /desk/ (release 46; plans/boards.md, 46.5 A).

   Asks the account service for the messages (GET /desk/messages), which
   answers only the account in OWNER_ACCOUNT and 404 to anyone else. So
   the page first asks, then: the list, newest first, with Filters (status
   and kind); or, signed in with another account, that account's number,
   which is what OWNER_ACCOUNT holds; or, signed out, the account
   service's own sign-in, which comes back here.

   A message opens in place (#<id>): what the sender wrote, labeled as
   the form labeled it, a signed-in sender's handle, the thread, the
   reply box while the thread has room, Publish for a review or a note
   whose sender allowed it, and More: Close the thread and Delete. The
   sender's words are shown with textContent only. */

import * as msgs from "../messages/api.js";
import { TOPICS, DESK_STATUS, shownFields } from "../messages/fields.js";
import { entryBox, fieldsBox } from "../messages/view.js";
import { confirmModal } from "../util/modal.js";
import { icon } from "../util/icons.js";

const root = document.querySelector("[data-desk]");
if (root) mount();

function mount() {
  const $ = (id) => document.getElementById(id);
  const title = $("desk-title"), back = $("desk-back"), moreOpen = $("desk-more-open");
  const out = $("desk-out"), other = $("desk-other"), listView = $("desk-list-view"), threadView = $("desk-thread");
  const list = $("desk-list"), showing = $("desk-showing"), status = $("desk-status");
  const meta = $("desk-meta"), entries = $("desk-entries");
  const publishRow = $("desk-publish-row"), publishBtn = $("desk-publish"), publishNote = $("desk-publish-note");
  const replyForm = $("desk-reply"), replyText = $("desk-reply-text"), left = $("desk-left");
  const filter = $("desk-filter"), more = $("desk-more");
  const say = (m) => { status.textContent = m || ""; };
  let current = null;

  for (const a of root.querySelectorAll("[data-desk-signin]")) {
    a.href = `${msgs.apiBase()}/auth/login?provider=${a.dataset.deskSignin}&redirect=${encodeURIComponent("/desk/")}`;
  }

  const sections = [out, other, listView, threadView];
  const only = (s) => { for (const x of sections) x.hidden = x !== s; };

  const pick = (name) => (filter.querySelector(`input[name="${name}"]:checked`) || {}).value || "all";
  const describe = () => {
    const st = pick("desk-status"), tp = pick("desk-topic");
    const kind = tp === "all" ? "Every kind" : filter.querySelector(`input[name="desk-topic"][value="${tp}"]`).closest("label").textContent.trim();
    const sts = filter.querySelector(`input[name="desk-status"][value="${st}"]`).closest("label").textContent.trim();
    return `${kind}. ${sts}, newest first.`;
  };

  function row(m) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "glist__row";
    a.href = "#" + m.id;
    const label = document.createElement("span");
    label.className = "glist__label";
    const t = document.createElement("span");
    t.className = "msg-row__title";
    t.textContent = m.title || "Message";
    const sub = document.createElement("span");
    sub.className = "glist__sub";
    sub.textContent = [(TOPICS[m.topic] || {}).name || "Message", m.ref, msgs.dateText(m.updated), m.handle].filter(Boolean).join(", ");
    label.append(t, sub);
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = DESK_STATUS[m.status] || "";
    const ch = document.createElement("span");
    ch.className = "glist__chevron";
    ch.setAttribute("aria-hidden", "true");
    ch.innerHTML = icon("chevron-right");
    a.append(label, v, ch);
    li.append(a);
    return li;
  }

  /* Who is asking, when the desk said no. */
  async function whoIsHere() {
    try {
      const me = await msgs.whoAmI();
      const id = me && me.user && me.user.id;
      other.textContent = id ? `This account cannot open the desk. Its number is ${id}.` : "This account cannot open the desk.";
      only(other);
    } catch {
      only(out);
    }
  }

  async function showList() {
    current = null;
    title.textContent = "Desk";
    back.hidden = true;
    moreOpen.hidden = true;
    say("");
    try {
      const r = await msgs.deskList(pick("desk-topic"), pick("desk-status"));
      only(listView);
      showing.textContent = describe();
      list.textContent = "";
      for (const m of r.messages) list.append(row(m));
      if (!r.messages.length) {
        const li = document.createElement("li");
        li.className = "glist__row";
        li.textContent = "Nothing here.";
        list.append(li);
      }
    } catch (e) {
      if (e.status === 404) return whoIsHere();
      only(null);
      say(e.message);
    }
  }

  function render(m) {
    current = m;
    /* Which message the thread shows: a change of address keeps the last
       one on screen until the next arrives (check-messages waits for it). */
    threadView.dataset.id = m.id || "";
    title.textContent = (TOPICS[m.topic] || {}).name || "Message";
    back.hidden = false;
    moreOpen.hidden = false;
    only(threadView);
    meta.textContent = [`${m.ref}, sent ${msgs.dateText(m.at)}. ${DESK_STATUS[m.status] || ""}.`, m.handle ? `From ${m.handle}.` : "Sent signed out."].join(" ");
    entries.textContent = "";
    entries.append(fieldsBox(shownFields(m.topic, m.fields)));
    for (const p of m.posts || []) entries.append(entryBox(`${p.by === "owner" ? "Your reply" : "Their answer"}, ${msgs.dateText(p.at)}`, p.body, p.by === "owner"));
    publishRow.hidden = !m.canPublish;
    publishBtn.textContent = m.published ? "Take it down" : m.topic === "review" ? "Publish on the reviews page" : "Publish on the thanks wall";
    publishNote.hidden = !m.canPublish;
    publishNote.textContent = m.published ? "Published, with the name above." : `Only the ${m.topic === "review" ? "review" : "note"} and the name above are published.`;
    const open = m.status !== "closed" && m.left > 0;
    replyForm.hidden = !open;
    left.textContent = `${m.left} of six left in this thread.`;
  }

  async function openThread(id) {
    say("");
    try {
      render((await msgs.deskGet(id)).message);
    } catch (e) {
      if (e.status === 404) {
        /* The message is gone, or this is not the owner: the list says which. */
        history.replaceState(null, "", location.pathname);
        await showList();
        if (!listView.hidden) say(e.message);
        return;
      }
      say(e.message);
    }
  }

  back.addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", location.pathname); showList(); });
  filter.addEventListener("change", () => showList());

  replyForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!current) return;
    const text = replyText.value.trim();
    if (!text) { replyText.focus(); return; }
    try {
      render((await msgs.deskReply(current.id, text)).message);
      replyText.value = "";
      say("Sent.");
    } catch (err) { say(err.message); }
  });

  publishBtn.addEventListener("click", async () => {
    if (!current) return;
    try {
      render((await msgs.deskPublish(current.id, !current.published)).message);
      say(current.published ? "Published." : "Taken down.");
    } catch (err) { say(err.message); }
  });

  $("desk-close").addEventListener("click", async () => {
    more.close();
    if (!current) return;
    try { render((await msgs.deskClose(current.id)).message); say("Closed."); } catch (err) { say(err.message); }
  });

  $("desk-delete").addEventListener("click", async () => {
    more.close();
    if (!current) return;
    const ok = await confirmModal({
      title: "Delete this message?",
      message: "It is deleted at once, with its thread and anything published from it.",
      confirmLabel: "Delete",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    try {
      await msgs.deskDelete(current.id);
      history.replaceState(null, "", location.pathname);
      await showList();
      say("Deleted.");
    } catch (err) { say(err.message); }
  });

  function route() {
    const id = location.hash.slice(1);
    if (/^[A-Za-z0-9_-]{8,40}$/.test(id)) openThread(id);
    else showList();
  }
  window.addEventListener("hashchange", route);
  route();
}
