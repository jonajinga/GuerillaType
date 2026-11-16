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
   whose sender allowed it, and More: Close the thread, Mark as about
   security or privacy, and Delete. The sender's words are shown with
   textContent only.

   The board (release 47; plans/boards.md, "Release 47"), by the address:
     #board            every post, newest first, and Write a post;
     #publish=<id>     a post from that message: my words, or the
                       sender's when they ticked the box; never for a
                       message about security or privacy;
     #new              a post of my own;
     #post=<n>         a post to edit, with its dated updates, Open on the
                       board, and Take it down.
   A message's thread says which post was made from it. The service holds
   every rule (workers/api/src/board/routes.ts); this only asks. */

import * as msgs from "../messages/api.js";
import { TOPICS, DESK_STATUS, shownFields } from "../messages/fields.js";
import { entryBox, fieldsBox } from "../messages/view.js";
import { BOARDS, STATUSES, BOARD_OF_TOPIC, MAX_LABELS, SIZES, senderWords, estimateFor, estimateLine } from "../board/fields.js";
import { confirmModal } from "../util/modal.js";
import { icon } from "../util/icons.js";

const root = document.querySelector("[data-desk]");
if (root) mount();

function mount() {
  const $ = (id) => document.getElementById(id);
  const title = $("desk-title"), back = $("desk-back"), moreOpen = $("desk-more-open");
  const out = $("desk-out"), other = $("desk-other"), listView = $("desk-list-view"), threadView = $("desk-thread");
  const boardView = $("desk-board-view"), postView = $("desk-post-view");
  const list = $("desk-list"), showing = $("desk-showing"), status = $("desk-status");
  const meta = $("desk-meta"), entries = $("desk-entries");
  const publishRow = $("desk-publish-row"), publishBtn = $("desk-publish"), publishNote = $("desk-publish-note");
  const replyForm = $("desk-reply"), replyText = $("desk-reply-text"), left = $("desk-left");
  const filter = $("desk-filter"), more = $("desk-more"), securityBtn = $("desk-security");
  const boardLine = $("desk-board-line"), boardRow = $("desk-board-row"), boardPublish = $("desk-board-publish");
  const boardList = $("desk-board-list");
  const postFrom = $("desk-post-from"), postForm = $("desk-post-form"), postSave = $("desk-post-save");
  const pBoard = $("desk-post-board"), pTitle = $("desk-post-title"), pSummary = $("desk-post-summary");
  const pWordsRow = $("desk-post-words-row"), pWords = $("desk-post-words"), pStatus = $("desk-post-status");
  const pResponse = $("desk-post-response"), pChangelogRow = $("desk-post-changelog-row"), pChangelog = $("desk-post-changelog");
  const updateForm = $("desk-update"), updateText = $("desk-update-text");
  const postActions = $("desk-post-actions"), postOpen = $("desk-post-open"), postDelete = $("desk-post-delete");
  const people = $("desk-post-people"), tally = $("desk-post-tally"), askList = $("desk-post-asks");
  const askForm = $("desk-ask-form"), askRef = $("desk-ask-ref"), mergeForm = $("desk-merge-form"), mergeInto = $("desk-merge-into");
  const sortRow = $("desk-board-sort-row"), sortSel = $("desk-board-sort");
  const planForm = $("desk-plan-form"), planDue = $("desk-plan-due"), planEstimate = $("desk-plan-estimate");
  const planSize = $("desk-plan-size"), planNotes = $("desk-plan-notes");
  const labelBoxes = () => [...postForm.querySelectorAll('input[name="desk-post-label"]')];
  const say = (m) => { status.textContent = m || ""; };
  let current = null;
  /* The post on screen: { n } to edit, or { message, words } to publish. */
  let editing = null;

  for (const a of root.querySelectorAll("[data-desk-signin]")) {
    a.href = `${msgs.apiBase()}/auth/login?provider=${a.dataset.deskSignin}&redirect=${encodeURIComponent("/desk/")}`;
  }

  const sections = [out, other, listView, threadView, boardView, postView];
  const only = (s) => { for (const x of sections) x.hidden = x !== s; };
  /* The title's way back: to the list (""), or to an address. */
  const backTo = (label, hash) => {
    back.hidden = false;
    back.querySelector("span").textContent = label;
    back.dataset.to = hash;
    back.href = hash || "#";
  };

  const pick = (name) => (filter.querySelector(`input[name="${name}"]:checked`) || {}).value || "all";
  const describe = () => {
    const st = pick("desk-status"), tp = pick("desk-topic");
    const kind = tp === "all" ? "Every kind" : filter.querySelector(`input[name="desk-topic"][value="${tp}"]`).closest("label").textContent.trim();
    const sts = filter.querySelector(`input[name="desk-status"][value="${st}"]`).closest("label").textContent.trim();
    return `${kind}. ${sts}, newest first.`;
  };

  function row(href, titleText, subText, value) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "glist__row";
    a.href = href;
    const label = document.createElement("span");
    label.className = "glist__label";
    const t = document.createElement("span");
    t.className = "msg-row__title";
    t.textContent = titleText;
    const sub = document.createElement("span");
    sub.className = "glist__sub";
    sub.textContent = subText;
    label.append(t, sub);
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = value;
    const ch = document.createElement("span");
    ch.className = "glist__chevron";
    ch.setAttribute("aria-hidden", "true");
    ch.innerHTML = icon("chevron-right");
    a.append(label, v, ch);
    li.append(a);
    return li;
  }
  const messageRow = (m) => row("#" + m.id, m.title || "Message",
    [(TOPICS[m.topic] || {}).name || "Message", m.ref, msgs.dateText(m.updated), m.handle].filter(Boolean).join(", "), DESK_STATUS[m.status] || "");
  const nothing = (ul) => {
    const li = document.createElement("li");
    li.className = "glist__row";
    li.textContent = "Nothing here.";
    ul.append(li);
  };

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
  /* A failure: the desk's 404 means this is not the owner. */
  const failed = (e) => (e.status === 404 && e.code === "not_found" ? whoIsHere() : (only(null), say(e.message)));

  async function showList() {
    current = null;
    editing = null;
    title.textContent = "Desk";
    back.hidden = true;
    moreOpen.hidden = true;
    say("");
    try {
      const r = await msgs.deskList(pick("desk-topic"), pick("desk-status"));
      only(listView);
      showing.textContent = describe();
      list.textContent = "";
      for (const m of r.messages) list.append(messageRow(m));
      if (!r.messages.length) nothing(list);
    } catch (e) {
      if (e.status === 404) return whoIsHere();
      only(null);
      say(e.message);
    }
  }

  function render(m) {
    current = m;
    editing = null;
    /* Which message the thread shows: a change of address keeps the last
       one on screen until the next arrives (check-messages waits for it). */
    threadView.dataset.id = m.id || "";
    title.textContent = (TOPICS[m.topic] || {}).name || "Message";
    backTo("Desk", "");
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
    /* The board: the post made from it, or why there can be none. An
       account service older than the board sends neither. */
    boardLine.textContent = "";
    if (m.security) {
      boardLine.textContent = "About security or privacy: it is never published.";
    } else if (m.post) {
      const a = document.createElement("a");
      a.href = `#post=${m.post.n}`;
      a.textContent = m.post.title;
      boardLine.append("On the board as ", a, `: ${STATUSES[m.post.status] || ""}.`);
    }
    boardLine.hidden = !boardLine.textContent;
    const canBoard = "security" in m && !m.security && !m.post && m.topic !== "review" && m.topic !== "thanks";
    boardRow.hidden = !canBoard;
    boardPublish.href = `#publish=${m.id}`;
    securityBtn.hidden = !("security" in m) || !!m.security;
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

  /* ---- the board ---- */

  async function showBoard() {
    current = null;
    editing = null;
    title.textContent = "Board";
    backTo("Desk", "");
    moreOpen.hidden = true;
    say("");
    try {
      boardPosts = (await msgs.deskBoard()).posts;
      only(boardView);
      drawBoard();
    } catch (e) { failed(e); }
  }

  /* My priorities (release 50): the posts in the order chosen, each with
     its votes, asks, age and size when the service sends them, and a
     mark when its estimate has passed (50.5 A). */
  let boardPosts = [];
  const SIZE_ORDER = { small: 0, medium: 1, large: 2 };
  const days = (iso) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000));
  const plural = (n, one) => `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;
  function drawBoard() {
    const ranked = boardPosts.some((p) => Number.isInteger(p.votes));
    sortRow.hidden = !ranked;
    const by = ranked ? sortSel.value : "new";
    const time = (p) => Date.parse(p.at) || 0;
    const order = {
      new: (a, b) => time(b) - time(a) || b.n - a.n,
      votes: (a, b) => b.votes - a.votes || time(b) - time(a),
      asks: (a, b) => b.asks - a.asks || time(b) - time(a),
      age: (a, b) => time(a) - time(b) || a.n - b.n,
      size: (a, b) => (SIZE_ORDER[a.size] ?? 3) - (SIZE_ORDER[b.size] ?? 3) || time(b) - time(a),
    }[by] || ((a, b) => time(b) - time(a));
    boardList.textContent = "";
    for (const p of [...boardPosts].sort(order)) {
      const parts = [BOARDS[p.board] || "", p.message ? p.message.ref : "Your own", msgs.dateText(p.at)];
      if (ranked) {
        parts.push(plural(p.votes, "vote"), plural(p.asks, "ask"), plural(days(p.at), "day"), SIZES[p.size] ? SIZES[p.size].toLowerCase() : "no size yet");
        if (p.estimatePassed) parts.push("estimate passed");
      }
      boardList.append(row(`#post=${p.n}`, p.title, parts.filter(Boolean).join(", "), STATUSES[p.status] || ""));
    }
    if (!boardPosts.length) nothing(boardList);
  }
  sortSel.addEventListener("change", drawBoard);

  /* The estimate's choices: none, this month, this quarter, and the one
     set, in words, when it is neither. */
  function renderPlan(p) {
    planForm.hidden = !(p.plan && typeof p.plan === "object");
    if (planForm.hidden) return;
    const now = new Date();
    const choices = [["", "None"], [estimateFor("month", now), "This month"], [estimateFor("quarter", now), "By the end of this quarter"]];
    const seen = new Set();
    planEstimate.textContent = "";
    const set = p.plan.estimate;
    if (set && !choices.some((c) => c[0] === set)) {
      const words = estimateLine({ estimate: set, status: "planned" }, now);
      choices.splice(1, 0, [set, words ? words.replace(/^Expected /, "").replace(/\.$/, "") : `${set}, passed`]);
    }
    for (const [v, t] of choices) {
      if (seen.has(v)) continue;
      seen.add(v);
      const o = document.createElement("option");
      o.value = v;
      o.textContent = t;
      planEstimate.append(o);
    }
    planEstimate.value = set || "";
    planDue.hidden = !p.plan.estimatePassed;
    planSize.value = p.plan.size || "";
    planNotes.value = p.plan.notes || "";
  }
  planForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editing || !editing.n) return;
    try {
      renderPost((await msgs.deskBoardPlan(editing.n, { estimate: planEstimate.value || null, size: planSize.value || null, notes: planNotes.value })).post);
      say("Saved.");
    } catch (err) { say(err.message); }
  });

  function fillForm(p) {
    pBoard.value = p.board || "ideas";
    pTitle.value = p.title || "";
    pSummary.value = p.summary || "";
    pStatus.value = p.status || "review";
    const on = new Set(p.labels || []);
    for (const b of labelBoxes()) b.checked = on.has(b.value);
    pResponse.value = p.response || "";
    pChangelog.value = p.changelog || "";
    pChangelogRow.hidden = pStatus.value !== "live";
  }

  /* #publish=<id>: a post from a message. */
  async function showPublish(id) {
    say("");
    moreOpen.hidden = true;
    try {
      const m = (await msgs.deskGet(id)).message;
      if (m.security || m.post) return openThread(id);
      editing = { message: m.id, words: senderWords(m.topic, m.fields), allowed: !!m.boardWords };
      title.textContent = "Publish to board";
      backTo(m.ref, "#" + m.id);
      only(postView);
      postFrom.textContent = `From ${m.ref}. The post never shows who sent it.`;
      fillForm({ board: BOARD_OF_TOPIC[m.topic] || "ideas", title: "", summary: "", status: "review", labels: [] });
      pWordsRow.hidden = !editing.allowed || !editing.words;
      pWords.checked = false;
      postSave.textContent = "Publish";
      updateForm.hidden = true;
      postActions.hidden = true;
      people.hidden = true;
      planForm.hidden = true;
    } catch (e) { failed(e); }
  }

  /* #new: a post of my own. */
  function showNew() {
    current = null;
    editing = { message: null, words: "", allowed: false };
    title.textContent = "Write a post";
    backTo("Board", "#board");
    moreOpen.hidden = true;
    say("");
    only(postView);
    postFrom.textContent = "A post of your own, for work you plan.";
    fillForm({ board: "ideas", status: "planned", labels: [] });
    pWordsRow.hidden = true;
    pWords.checked = false;
    postSave.textContent = "Publish";
    updateForm.hidden = true;
    postActions.hidden = true;
    people.hidden = true;
    planForm.hidden = true;
  }

  function renderPost(p) {
    editing = { n: p.n };
    title.textContent = "A post";
    backTo("Board", "#board");
    moreOpen.hidden = true;
    only(postView);
    postView.dataset.n = String(p.n);
    postFrom.textContent = (p.message ? `From ${p.message.ref}${p.fromSender ? ", in the sender's words" : ""}.` : "A post of your own.") + ` Published ${msgs.dateText(p.at)}.`;
    fillForm(p);
    pWordsRow.hidden = true;
    postSave.textContent = "Save";
    updateForm.hidden = false;
    postActions.hidden = false;
    postOpen.href = `/board/${p.n}/`;
    renderPlan(p);
    renderPeople(p);
  }

  /* Release 48: the exact counts, which only the owner sees, the
     messages asking for the post, and Merge. An account service older
     than votes sends no followers, and none of this shows. */
  async function renderPeople(p) {
    people.hidden = !(Number.isInteger(p.followers) && Array.isArray(p.askMessages));
    if (people.hidden) return;
    editing.title = p.title;
    tally.textContent = `Votes: ${p.votes}. Followers: ${p.followers}. Messages asking for it: ${p.askMessages.length}.`;
    askList.textContent = "";
    for (const m of p.askMessages) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${encodeURIComponent(m.id)}`;
      a.textContent = m.ref;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn";
      rm.textContent = "Remove";
      rm.setAttribute("aria-label", `Remove ${m.ref}`);
      rm.addEventListener("click", async () => {
        try { await msgs.deskBoardUnask(p.n, m.id); renderPost((await msgs.deskBoardGet(p.n)).post); say("Removed."); } catch (err) { say(err.message); }
      });
      li.append(a, " ", rm);
      askList.append(li);
    }
    askList.hidden = !p.askMessages.length;
    mergeInto.textContent = "";
    try {
      const all = (await msgs.deskBoard()).posts.filter((x) => x.n !== p.n);
      for (const x of all) {
        const o = document.createElement("option");
        o.value = String(x.n);
        o.textContent = `${x.title} (${STATUSES[x.status] || ""})`;
        mergeInto.append(o);
      }
      mergeForm.hidden = !all.length;
    } catch { mergeForm.hidden = true; }
  }

  askForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editing || !editing.n) return;
    const ref = askRef.value.trim();
    if (!ref) { askRef.focus(); return; }
    try {
      await msgs.deskBoardAsk(editing.n, ref);
      askRef.value = "";
      renderPost((await msgs.deskBoardGet(editing.n)).post);
      say("Added.");
    } catch (err) { say(err.message); }
  });

  mergeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editing || !editing.n || !mergeInto.value) return;
    const into = Number(mergeInto.value);
    const name = mergeInto.selectedOptions[0] ? mergeInto.selectedOptions[0].textContent : "the other post";
    /* Final, after one plain confirm (48.5 A). */
    const ok = await confirmModal({
      title: "Merge this post?",
      message: `Its votes and followers move to ${name}, each account counted once, and its address leads there. Its sender and followers hear of the merge. It cannot be undone.`,
      confirmLabel: "Merge",
    });
    if (!ok) return;
    try {
      await msgs.deskBoardMerge(editing.n, into);
      location.hash = `#post=${into}`;
      say("Merged.");
    } catch (err) { say(err.message); }
  });

  /* #post=<n>: a post to edit. */
  async function showPost(n) {
    current = null;
    say("");
    try { renderPost((await msgs.deskBoardGet(n)).post); } catch (e) {
      if (e.code === "no_post") { location.hash = "#board"; say(e.message); return; }
      failed(e);
    }
  }

  pStatus.addEventListener("change", () => { pChangelogRow.hidden = pStatus.value !== "live"; });
  pWords.addEventListener("change", () => {
    if (pWords.checked && editing && editing.words) pSummary.value = editing.words;
  });
  postForm.addEventListener("change", (e) => {
    if (e.target.name !== "desk-post-label") return;
    if (labelBoxes().filter((b) => b.checked).length > MAX_LABELS) { e.target.checked = false; say("At most four labels."); }
  });

  postForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editing) return;
    if (!postForm.checkValidity()) { postForm.reportValidity(); return; }
    const post = {
      board: pBoard.value,
      title: pTitle.value,
      summary: pSummary.value,
      status: pStatus.value,
      labels: labelBoxes().filter((b) => b.checked).map((b) => b.value),
      response: pResponse.value,
      ...(pStatus.value === "live" ? { changelog: pChangelog.value } : {}),
    };
    postSave.disabled = true;
    try {
      if (editing.n) {
        renderPost((await msgs.deskBoardEdit(editing.n, post)).post);
        say("Saved.");
      } else {
        const made = (await msgs.deskBoardCreate({ ...post, ...(editing.message ? { message: editing.message, fromSender: pWords.checked } : {}) })).post;
        history.replaceState(null, "", `#post=${made.n}`);
        renderPost(made);
        say("Published.");
      }
    } catch (err) { say(err.message); } finally { postSave.disabled = false; }
  });

  updateForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editing || !editing.n) return;
    const text = updateText.value.trim();
    if (!text) { updateText.focus(); return; }
    try {
      renderPost((await msgs.deskBoardUpdate(editing.n, text)).post);
      updateText.value = "";
      say("Added.");
    } catch (err) { say(err.message); }
  });

  postDelete.addEventListener("click", async () => {
    if (!editing || !editing.n) return;
    const ok = await confirmModal({
      title: "Take this post down?",
      message: "It is deleted from the board at once, with its updates. The message it came from stays.",
      confirmLabel: "Take it down",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    try {
      await msgs.deskBoardDelete(editing.n);
      location.hash = "#board";
      say("Taken down.");
    } catch (err) { say(err.message); }
  });

  /* ---- the thread ---- */

  back.addEventListener("click", (e) => {
    e.preventDefault();
    const to = back.dataset.to || "";
    if (to) { location.hash = to; return; }
    history.replaceState(null, "", location.pathname);
    showList();
  });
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

  securityBtn.addEventListener("click", async () => {
    more.close();
    if (!current) return;
    const ok = await confirmModal({
      title: "Mark as about security or privacy?",
      message: "It can never be published, and the mark cannot be taken off. Anything published from it is taken down at once.",
      confirmLabel: "Mark it",
    });
    if (!ok) return;
    try { render((await msgs.deskSecurity(current.id)).message); say("Marked. It is never published."); } catch (err) { say(err.message); }
  });

  $("desk-delete").addEventListener("click", async () => {
    more.close();
    if (!current) return;
    const ok = await confirmModal({
      title: "Delete this message?",
      message: "It is deleted at once, with its thread and anything published in the sender's words.",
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
    const h = location.hash.slice(1);
    let m;
    if (h === "board") showBoard();
    else if (h === "new") showNew();
    else if ((m = /^publish=([A-Za-z0-9_-]{8,40})$/.exec(h))) showPublish(m[1]);
    else if ((m = /^post=([1-9]\d{0,8})$/.exec(h))) showPost(m[1]);
    else if (/^[A-Za-z0-9_-]{8,40}$/.test(h)) openThread(h);
    else showList();
  }
  window.addEventListener("hashchange", route);
  route();
}
