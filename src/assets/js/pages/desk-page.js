/* The owner's desk, /desk/ (release 46; plans/boards.md, 46.5 A), designed
   again in release 77 (plans/boards.md, "Release 77, the desk designed
   again", D.1 A to D.7 A and the owner's notes).

   Asks the account service for the messages (GET /desk/messages), which
   answers only the account in OWNER_ACCOUNT and 404 to anyone else. So
   the page first asks, then: the desk; or, signed in with another
   account, that account's number, which is what OWNER_ACCOUNT holds; or,
   signed out, the account service's own sign-in, which comes back here.

   The shape (D.1 A): three columns on a computer, the places, the list
   and the open item; on a phone one screen at a time, which the root's
   data-screen says ("list" or "item"), and the CSS shows. By the address:
     (none)            the messages, by status chip and Kind;
     #<id>             a message's thread: read, reply, Publish to board,
                       publish a review or a note, Archive, and the ⋯
                       sheet (Close, Archive, Mark as about security or
                       privacy, Delete);
     #board            the posts, Current or Archived, sorted by a chip;
     #publish=<id>     a post from that message, in my words or the
                       sender's when they ticked the box;
     #new              Write a post, with the board's card as it is typed;
     #stats            Stats (release 109): the accounts in counts, new
                       accounts a day as bars, the totals, and the 50
                       newest handles, from GET /desk/insights;
     #planner[=<day>]  Planner (release 126): the draft posts of a week,
                       from today or from <day>, each with its theme, its
                       title and body to edit and Save, Copy, and Mark
                       posted, from GET /desk/planner;
     #post=<n>         a post's page in sections, with its four figures,
                       one Save at the foot, and the ⋯ sheet (Archive,
                       Merge, Take it down).
   The sender's words are shown with textContent only. The service holds
   every rule (workers/api/src/messages/routes.ts and board/routes.ts);
   this only asks. */

import * as msgs from "../messages/api.js";
import { TOPICS, DESK_STATUS, shownFields } from "../messages/fields.js";
import { entryBox, fieldsBox } from "../messages/view.js";
import { BOARDS, STATUSES, BOARD_OF_TOPIC, MAX_LABELS, SIZES, COUNT_FLOOR, senderWords, estimateFor, estimateLine } from "../board/fields.js";
import { confirmModal } from "../util/modal.js";
import { niceScale } from "../stats/line-chart.js";

const root = document.querySelector("[data-desk]");
if (root) mount();

function mount() {
  const $ = (id) => document.getElementById(id);
  const say = (m) => { $("desk-status").textContent = m || ""; };
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  const out = $("desk-out"), other = $("desk-other"), cols = $("desk-cols");
  const listView = $("desk-list-view"), boardView = $("desk-board-view"), statsView = $("desk-stats-view"), plannerView = $("desk-planner-view");
  const threadView = $("desk-thread"), postView = $("desk-post-view"), empty = $("desk-empty");
  const itemHead = $("desk-item-head"), itemTitle = $("desk-item-title"), back = $("desk-back"), moreOpen = $("desk-more-open");
  const list = $("desk-list"), showing = $("desk-showing"), boardList = $("desk-board-list");
  const filter = $("desk-filter"), more = $("desk-more"), postMore = $("desk-post-more"), mergeSheet = $("desk-merge");

  for (const a of root.querySelectorAll("[data-desk-signin]")) {
    a.href = `${msgs.apiBase()}/auth/login?provider=${a.dataset.deskSignin}&redirect=${encodeURIComponent("/desk/")}`;
  }

  /* ---- the frame ---- */

  /* Which gate shows: the sign-in, another account's number, or the desk. */
  const gate = (which) => {
    out.hidden = which !== out;
    other.hidden = which !== other;
    cols.hidden = which !== cols;
    if (which !== cols) listView.hidden = boardView.hidden = statsView.hidden = plannerView.hidden = true;
  };
  /* The place (Messages, Board, Write a post, Stats or Planner), and which
     screen a phone shows. */
  function frame(place, screen) {
    gate(cols);
    root.dataset.place = place;
    root.dataset.screen = screen;
    listView.hidden = place !== "messages";
    boardView.hidden = place !== "board";
    statsView.hidden = place !== "stats";
    plannerView.hidden = place !== "planner";
    for (const a of root.querySelectorAll(".desk-place")) {
      if (a.dataset.place === place) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    }
  }
  /* The open item: none, the thread or the post. */
  function item(which, titleText, backLabel, backHash) {
    threadView.hidden = which !== threadView;
    postView.hidden = which !== postView;
    empty.hidden = !!which;
    itemHead.hidden = !which;
    itemTitle.textContent = titleText || "";
    back.querySelector("span").textContent = backLabel || "Messages";
    back.href = backHash || "#";
    moreOpen.hidden = true;
    moreOpen.removeAttribute("data-opens");
  }
  const showMore = (sheetId, label) => {
    moreOpen.hidden = false;
    moreOpen.dataset.opens = sheetId;
    moreOpen.setAttribute("aria-label", label);
  };

  /* Who is asking, when the desk said no. */
  async function whoIsHere() {
    try {
      const me = await msgs.whoAmI();
      const id = me && me.user && me.user.id;
      other.textContent = id ? `This account cannot open the desk. Its number is ${id}.` : "This account cannot open the desk.";
      gate(other);
    } catch {
      gate(out);
    }
  }
  /* A failure: the desk's 404 means this is not the owner. */
  const failed = (e) => (e.status === 404 && e.code === "not_found" ? whoIsHere() : say(e.message));

  /* A row of a list: an optional leading figure, the title (bold while
     new), a line under it, and the status at the end. */
  function row(href, o) {
    const li = el("li");
    const a = el("a", "desk-row" + (o.unread ? " desk-row--new" : ""));
    a.href = href;
    if (o.current) a.setAttribute("aria-current", "true");
    if (o.lead != null) {
      const lead = el("span", "desk-row__lead", o.lead);
      if (o.leadSr) lead.append(el("span", "visually-hidden", ` ${o.leadSr}`));
      a.append(lead);
    } else {
      const dot = el("span", "desk-row__dot");
      dot.setAttribute("aria-hidden", "true");
      a.append(dot);
    }
    const main = el("span", "desk-row__main");
    const t = el("span", "desk-row__title", o.title);
    if (o.unread) t.append(el("span", "visually-hidden", ", new"));
    main.append(t, el("span", "desk-row__sub", o.sub));
    a.append(main);
    const end = el("span", "desk-row__end");
    if (o.late) end.append(el("span", "desk-pill desk-pill--late", "Late"));
    if (o.status) end.append(el("span", "desk-pill", o.status));
    if (o.age) end.append(el("span", "desk-row__age", o.age));
    a.append(end);
    li.append(a);
    return li;
  }
  const nothing = (ul, text) => { ul.append(el("li", "desk-rows__none", text || "Nothing here.")); };

  /* "2 h", "5 d", "3 w", "4 mo": how long ago, short. */
  function ago(iso) {
    const ms = Date.now() - Date.parse(iso);
    if (!Number.isFinite(ms)) return "";
    const h = Math.max(0, Math.floor(ms / 3600000));
    if (h < 1) return "now";
    if (h < 24) return `${h} h`;
    const d = Math.floor(h / 24);
    if (d < 14) return `${d} d`;
    if (d < 60) return `${Math.floor(d / 7)} w`;
    return `${Math.floor(d / 30)} mo`;
  }
  /* "3 weeks", in words, for a post's Age. */
  function ageWords(iso) {
    const d = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000));
    const n = (v, one) => `${v} ${one}${v === 1 ? "" : "s"}`;
    if (d < 14) return n(d, "day");
    if (d < 60) return n(Math.floor(d / 7), "week");
    if (d < 730) return n(Math.floor(d / 30), "month");
    return n(Math.floor(d / 365), "year");
  }
  /* The board's floor (D.4 A): under 10 is "under 10", as on the board. */
  const floor = (v) => (Number.isInteger(v) && v >= COUNT_FLOOR ? v.toLocaleString("en-US") : "under 10");
  const monthName = (est) => {
    const [y, m] = String(est).split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  };

  /* ---- the messages ---- */

  const statusChips = $("desk-status-chips");
  let status = "open";
  let current = null;
  const topic = () => (filter.querySelector('input[name="desk-topic"]:checked') || {}).value || "all";
  const topicName = () => {
    const r = filter.querySelector('input[name="desk-topic"]:checked');
    return r ? r.closest("label").textContent.trim() : "Every kind";
  };

  async function loadMessages() {
    const r = await msgs.deskList(topic(), status);
    $("desk-kind-name").textContent = topicName();
    for (const b of statusChips.querySelectorAll("[data-status]")) {
      b.setAttribute("aria-pressed", String(b.dataset.status === status));
      const n = r.counts ? r.counts[b.dataset.status] : null;
      b.querySelector("[data-n]").textContent = Number.isInteger(n) && n > 0 ? String(n) : "";
    }
    const name = statusChips.querySelector(`[data-status="${status}"] span`).textContent;
    showing.textContent = `${topicName()}. ${name}, newest first.`;
    list.textContent = "";
    for (const m of r.messages) {
      list.append(row("#" + m.id, {
        title: m.title || "Message",
        sub: [(TOPICS[m.topic] || {}).name || "Message", m.ref, m.handle].filter(Boolean).join(", "),
        status: status === "archived" ? DESK_STATUS[m.status] || "" : "",
        age: ago(m.updated),
        unread: !!m.unread,
        current: current && current.id === m.id,
      }));
    }
    if (!r.messages.length) nothing(list);
    refreshCount();
  }

  /* The places' counts: the new messages, and the posts. */
  async function refreshCount() {
    try {
      const c = await msgs.deskCount();
      $("desk-count-messages").textContent = c.unread > 0 ? `${c.unread} new` : "";
    } catch { $("desk-count-messages").textContent = ""; }
  }

  async function showList(keepItem) {
    try {
      if (!keepItem) { current = null; editing = null; item(null); }
      /* The list shows once it is loaded, so it is never seen empty. */
      await loadMessages();
      frame("messages", "list");
    } catch (e) { failed(e); }
  }

  function render(m) {
    current = m;
    editing = null;
    /* Which message the thread shows: a change of address keeps the last
       one on screen until the next arrives (check-messages waits for it). */
    threadView.dataset.id = m.id || "";
    item(threadView, `${m.ref}, ${(TOPICS[m.topic] || {}).name || "Message"}`, "Messages", "#");
    showMore("desk-more", "More: close, archive, mark as about security, delete");
    $("desk-meta").textContent = [`Sent ${msgs.dateText(m.at)}. ${DESK_STATUS[m.status] || ""}${m.archived ? ", archived" : ""}.`, m.handle ? `From ${m.handle}.` : "Sent signed out."].join(" ");
    const entries = $("desk-entries");
    entries.textContent = "";
    entries.append(fieldsBox(shownFields(m.topic, m.fields)));
    for (const p of m.posts || []) entries.append(entryBox(`${p.by === "owner" ? "Your reply" : "Their answer"}, ${msgs.dateText(p.at)}`, p.body, p.by === "owner"));
    const publishBtn = $("desk-publish"), publishNote = $("desk-publish-note");
    publishBtn.hidden = !m.canPublish;
    publishBtn.textContent = m.published ? "Take it off the page" : m.topic === "review" ? "Publish on the reviews page" : "Publish on the thanks wall";
    publishNote.hidden = !m.canPublish;
    publishNote.textContent = m.published ? "Published, with the name above." : `Only the ${m.topic === "review" ? "review" : "note"} and the name above are published.`;
    /* The board: the post made from it, or why there can be none. */
    const boardLine = $("desk-board-line");
    boardLine.textContent = "";
    if (m.security) {
      boardLine.textContent = "About security or privacy: it is never published.";
    } else if (m.post) {
      const a = el("a", null, m.post.title);
      a.href = `#post=${m.post.n}`;
      boardLine.append("On the board as ", a, `: ${STATUSES[m.post.status] || ""}.`);
    }
    boardLine.hidden = !boardLine.textContent;
    const canBoard = "security" in m && !m.security && !m.post && m.topic !== "review" && m.topic !== "thanks";
    $("desk-board-publish").hidden = !canBoard;
    $("desk-board-publish").href = `#publish=${m.id}`;
    $("desk-security").hidden = !("security" in m) || !!m.security;
    $("desk-close").hidden = m.status === "closed";
    /* The owner's note: Archive, on the thread and in its ⋯ sheet. An
       account service older than release 77 sends no `archived`. */
    const canArchive = "archived" in m;
    for (const b of [$("desk-archive"), $("desk-archive-btn")]) {
      b.hidden = !canArchive;
      (b.querySelector(".glist__label") || b).textContent = m.archived ? "Unarchive" : "Archive";
    }
    const open = m.status !== "closed" && m.left > 0;
    $("desk-reply").hidden = !open;
    $("desk-left").textContent = `${m.left} of six left in this thread.`;
    for (const a of list.querySelectorAll(".desk-row")) {
      if (a.getAttribute("href") === "#" + m.id) { a.setAttribute("aria-current", "true"); a.classList.remove("desk-row--new"); } else a.removeAttribute("aria-current");
    }
  }

  async function openThread(id) {
    say("");
    try {
      const m = (await msgs.deskGet(id)).message;
      frame("messages", "item");
      render(m);
      /* The list beside it, on a computer; the thread is now read. */
      loadMessages().catch(() => {});
    } catch (e) {
      if (e.status === 404) {
        /* The message is gone, or this is not the owner: the list says which. */
        history.replaceState(null, "", location.pathname);
        await showList();
        if (!cols.hidden) say(e.message);
        return;
      }
      say(e.message);
    }
  }

  statusChips.addEventListener("click", (e) => {
    const b = e.target.closest("[data-status]");
    if (!b) return;
    status = b.dataset.status;
    showList(true);
  });
  filter.addEventListener("change", () => { filter.close(); showList(true); });

  $("desk-reply").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!current) return;
    const text = $("desk-reply-text").value.trim();
    if (!text) { $("desk-reply-text").focus(); return; }
    try {
      render((await msgs.deskReply(current.id, text)).message);
      $("desk-reply-text").value = "";
      say("Sent.");
      loadMessages().catch(() => {});
    } catch (err) { say(err.message); }
  });

  $("desk-publish").addEventListener("click", async () => {
    if (!current) return;
    try {
      render((await msgs.deskPublish(current.id, !current.published)).message);
      say(current.published ? "Published." : "Taken off the page.");
    } catch (err) { say(err.message); }
  });

  $("desk-close").addEventListener("click", async () => {
    more.close();
    if (!current) return;
    try { render((await msgs.deskClose(current.id)).message); say("Closed."); loadMessages().catch(() => {}); } catch (err) { say(err.message); }
  });

  async function archiveMessage() {
    more.close();
    if (!current) return;
    const on = !current.archived;
    try {
      render((await msgs.deskArchive(current.id, on)).message);
      say(on ? "Archived. Find it under Archived." : "Unarchived.");
      loadMessages().catch(() => {});
    } catch (err) { say(err.message); }
  }
  $("desk-archive").addEventListener("click", archiveMessage);
  $("desk-archive-btn").addEventListener("click", archiveMessage);

  $("desk-security").addEventListener("click", async () => {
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
      message: "It is deleted at once, with its thread and anything published in the sender's words. This cannot be undone.",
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

  /* ---- the board ---- */

  let boardPosts = [];
  let sort = "new";
  let show = "current";
  const SIZE_ORDER = { small: 0, medium: 1, large: 2 };
  const time = (p) => Date.parse(p.at) || 0;
  const ORDER = {
    new: (a, b) => time(b) - time(a) || b.n - a.n,
    votes: (a, b) => b.votes - a.votes || time(b) - time(a),
    asks: (a, b) => b.asks - a.asks || time(b) - time(a),
    age: (a, b) => time(a) - time(b) || a.n - b.n,
    size: (a, b) => (SIZE_ORDER[a.size] ?? 3) - (SIZE_ORDER[b.size] ?? 3) || time(b) - time(a),
  };
  /* D.6 A: each row puts first the figure it is sorted by. */
  function lead(p, ranked) {
    if (!ranked || sort === "new") return [new Date(p.at).toLocaleDateString("en-US", { month: "short", day: "numeric" }), "published"];
    if (sort === "votes") return [floor(p.votes), "votes"];
    if (sort === "asks") return [floor(p.asks), "asks"];
    if (sort === "age") return [ago(p.at), "old"];
    return [SIZES[p.size] || "No size", "size"];
  }

  async function loadBoard() {
    boardPosts = (await msgs.deskBoard()).posts;
    drawBoard();
  }
  function drawBoard() {
    const ranked = boardPosts.some((p) => Number.isInteger(p.votes));
    $("desk-board-sort-row").hidden = !ranked;
    if (!ranked) sort = "new";
    for (const b of $("desk-board-sort").querySelectorAll("[data-sort]")) b.setAttribute("aria-pressed", String(b.dataset.sort === sort));
    const archivedCount = boardPosts.filter((p) => p.archived).length;
    const showRow = $("desk-board-show");
    for (const b of showRow.querySelectorAll("[data-show]")) b.setAttribute("aria-pressed", String(b.dataset.show === show));
    showRow.querySelector("[data-n]").textContent = archivedCount ? String(archivedCount) : "";
    showRow.closest(".desk-chiprow").hidden = !boardPosts.some((p) => "archived" in p);
    const shown = boardPosts.filter((p) => !!p.archived === (show === "archived"));
    $("desk-count-board").textContent = String(boardPosts.filter((p) => !p.archived).length);
    boardList.textContent = "";
    for (const p of [...shown].sort(ORDER[sort] || ORDER.new)) {
      const [figure, sr] = lead(p, ranked);
      const sub = [BOARDS[p.board] || "", p.message ? p.message.ref : "Your own"];
      if (ranked && sort !== "asks") sub.push(`${floor(p.asks)} asks`);
      if (ranked && sort === "asks") sub.push(`${floor(p.votes)} votes`);
      boardList.append(row(`#post=${p.n}`, {
        lead: figure, leadSr: sr, title: p.title, sub: sub.filter(Boolean).join(", "),
        status: STATUSES[p.status] || "", late: !!p.estimatePassed, current: editing && editing.n === p.n,
      }));
    }
    if (!shown.length) nothing(boardList, show === "archived" ? "No archived posts." : "Nothing here.");
  }
  $("desk-board-sort").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sort]");
    if (!b) return;
    sort = b.dataset.sort;
    drawBoard();
  });
  $("desk-board-show").addEventListener("click", (e) => {
    const b = e.target.closest("[data-show]");
    if (!b) return;
    show = b.dataset.show;
    drawBoard();
  });

  async function showBoard() {
    current = null;
    editing = null;
    say("");
    try {
      item(null);
      await loadBoard();
      frame("board", "list");
    } catch (e) { failed(e); }
  }

  /* ---- a post's page ---- */

  const form = $("desk-post-form");
  const f = {
    board: $("desk-post-board"), title: $("desk-post-title"), summary: $("desk-post-summary"), status: $("desk-post-status"),
    response: $("desk-post-response"), changelog: $("desk-post-changelog"), update: $("desk-update-text"),
    estimate: $("desk-plan-estimate"), size: $("desk-plan-size"), notes: $("desk-plan-notes"),
  };
  const words = $("desk-post-words");
  const labelBoxes = () => [...form.querySelectorAll('input[name="desk-post-label"]')];
  const labelsNow = () => labelBoxes().filter((b) => b.checked).map((b) => b.value);
  /* The post on screen: { n, post } to edit, or { message, words } to publish. */
  let editing = null;
  /* What was loaded, to count what changed (D.2 A). */
  let saved = {};
  /* Linked messages to add and remove on Save. */
  let addAsks = [], dropAsks = [];

  const values = () => ({
    board: f.board.value, title: f.title.value, summary: f.summary.value, status: f.status.value,
    labels: labelsNow().join(","), response: f.response.value,
    changelog: f.status.value === "live" ? f.changelog.value : saved.changelog,
    update: f.update.value.trim(), estimate: f.estimate.value, size: f.size.value, notes: f.notes.value,
  });
  const PLAN_KEYS = ["estimate", "size", "notes"];
  const POST_KEYS = ["board", "title", "summary", "status", "labels", "response", "changelog"];
  function changes() {
    if (!editing || !editing.n) return 0;
    const v = values();
    const keys = [...POST_KEYS, ...($("desk-plan").hidden ? [] : PLAN_KEYS)];
    return keys.filter((k) => v[k] !== saved[k]).length + (v.update ? 1 : 0) + addAsks.length + dropAsks.length;
  }
  function paintBar() {
    const save = $("desk-post-save"), discard = $("desk-discard"), line = $("desk-unsaved");
    if (editing && !editing.n) {
      save.textContent = "Publish";
      line.textContent = "Not published.";
      discard.disabled = false;
      save.disabled = false;
      return;
    }
    const n = changes();
    save.textContent = "Save";
    line.textContent = n ? `${n} ${n === 1 ? "change" : "changes"}, not saved.` : "Everything is saved.";
    save.disabled = !n;
    discard.disabled = !n;
  }

  /* D.3 A: the hint under a field turns into the error, in place. */
  const hintOf = (input) => document.getElementById((input.getAttribute("aria-describedby") || "").split(" ")[0]);
  function setError(input, message) {
    const h = hintOf(input);
    input.setAttribute("aria-invalid", "true");
    if (h) { h.textContent = message; h.classList.add("desk-hint--error"); }
  }
  function clearError(input) {
    if (input.getAttribute("aria-invalid") !== "true") return;
    input.removeAttribute("aria-invalid");
    const h = hintOf(input);
    if (h) { h.textContent = h.dataset.hint || ""; h.classList.remove("desk-hint--error"); }
  }
  const clearAll = () => { for (const x of form.querySelectorAll("[aria-invalid]")) clearError(x); clearError($("desk-ask-ref")); clearError(form.querySelector("fieldset")); };
  function check() {
    clearAll();
    const bad = [];
    if (!f.title.value.trim()) bad.push([f.title, "Write a title."]);
    if (!f.summary.value.trim()) bad.push([f.summary, "Write a summary."]);
    if (f.status.value === "not_planned" && !f.response.value.trim()) bad.push([f.response, "Not planned needs a reason. Write one here."]);
    if (f.status.value === "live" && !f.changelog.value) bad.push([f.changelog, "Live needs its entry in What's new. Choose one."]);
    for (const [input, m] of bad) setError(input, m);
    if (bad.length) bad[0][0].focus();
    return !bad.length;
  }

  function fillForm(p) {
    f.board.value = p.board || "ideas";
    f.title.value = p.title || "";
    f.summary.value = p.summary || "";
    f.status.value = p.status || "review";
    const on = new Set(p.labels || []);
    for (const b of labelBoxes()) b.checked = on.has(b.value);
    f.response.value = p.response || "";
    f.changelog.value = p.changelog || "";
    f.update.value = "";
    $("desk-post-changelog-row").hidden = f.status.value !== "live";
    clearAll();
  }

  /* The estimate's choices: none, this month, this quarter, and the one
     set, in words, when it is neither. */
  function fillPlan(p) {
    const has = !!(p.plan && typeof p.plan === "object");
    $("desk-plan").hidden = !has;
    if (!has) return;
    const now = new Date();
    const choices = [["", "None"], [estimateFor("month", now), "This month"], [estimateFor("quarter", now), "By the end of this quarter"]];
    const set = p.plan.estimate;
    if (set && !choices.some((c) => c[0] === set)) {
      const w = estimateLine({ estimate: set, status: "planned" }, now);
      choices.splice(1, 0, [set, w ? w.replace(/^Expected /, "").replace(/\.$/, "") : `${monthName(set)}, passed`]);
    }
    const seen = new Set();
    f.estimate.textContent = "";
    for (const [v, t] of choices) {
      if (seen.has(v)) continue;
      seen.add(v);
      const o = el("option", null, t);
      o.value = v;
      f.estimate.append(o);
    }
    f.estimate.value = set || "";
    const h = $("desk-plan-estimate-hint");
    h.dataset.hint = p.plan.estimatePassed ? "The estimate has passed. Choose a new one, or none." : "Shows on the board and the roadmap.";
    h.textContent = h.dataset.hint;
    f.size.value = p.plan.size || "";
    f.notes.value = p.plan.notes || "";
  }

  /* D.4 A: Votes, Asks, Age and Estimate at the top. */
  function figures(p) {
    const has = Number.isInteger(p.votes) && Number.isInteger(p.asks);
    $("desk-figures").hidden = !has;
    if (!has) return;
    $("desk-fig-votes").textContent = floor(p.votes);
    $("desk-fig-asks").textContent = floor(p.asks);
    $("desk-fig-age").textContent = ageWords(p.at);
    const est = p.plan && p.plan.estimate;
    $("desk-fig-estimate").textContent = est ? `${monthName(est)}${p.plan.estimatePassed ? ", late" : ""}` : "None";
  }

  /* D.4 A: History, newest first, at the end. */
  function historyOf(p) {
    const ol = $("desk-history");
    ol.textContent = "";
    const entries = (p.updates || []).map((u) => [u.at, u.body ? `Update: ${u.body}` : `Status: ${STATUSES[u.status] || ""}`]);
    entries.push([p.at, p.message ? `Published from ${p.message.ref}${p.fromSender ? ", in the sender's words" : ""}.` : "Published, a post of your own."]);
    entries.sort((a, b) => Date.parse(b[0]) - Date.parse(a[0]));
    for (const [at, text] of entries) {
      const li = el("li");
      li.append(el("span", "desk-history__at", msgs.dateText(at)), el("span", "desk-history__text", text));
      ol.append(li);
    }
    $("desk-history-block").hidden = false;
  }

  /* Linked messages (release 48): those asking for it, with Remove, and
     those to add, all saved with Save. */
  function drawAsks() {
    const ul = $("desk-post-asks");
    ul.textContent = "";
    const linked = (editing.post.askMessages || []).filter((m) => !dropAsks.includes(m.id));
    for (const m of linked) {
      const li = el("li", "desk-ask");
      const a = el("a", null, m.ref);
      a.href = `#${encodeURIComponent(m.id)}`;
      const rm = el("button", "btn", "Remove");
      rm.type = "button";
      rm.setAttribute("aria-label", `Remove ${m.ref}`);
      rm.addEventListener("click", () => { dropAsks.push(m.id); drawAsks(); paintBar(); });
      li.append(a, rm);
      ul.append(li);
    }
    for (const ref of addAsks) {
      const li = el("li", "desk-ask");
      li.append(el("span", null, `${ref}, linked on Save`));
      const rm = el("button", "btn", "Remove");
      rm.type = "button";
      rm.setAttribute("aria-label", `Remove ${ref}`);
      rm.addEventListener("click", () => { addAsks = addAsks.filter((r) => r !== ref); drawAsks(); paintBar(); });
      li.append(rm);
      ul.append(li);
    }
    if (!ul.children.length) ul.append(el("li", "desk-rows__none", "No message is linked."));
  }
  $("desk-ask-add").addEventListener("click", () => {
    const input = $("desk-ask-ref");
    const ref = input.value.trim().toUpperCase();
    clearError(input);
    if (!/^M-[A-Z0-9]{4,8}$/.test(ref)) { setError(input, "A reference is M- and its digits, such as M-4821."); input.focus(); return; }
    if (!addAsks.includes(ref)) addAsks.push(ref);
    input.value = "";
    drawAsks();
    paintBar();
  });
  $("desk-ask-ref").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("desk-ask-add").click(); } });

  /* D.7 A: the board's card for the post, as it is typed. */
  function drawCard() {
    const names = new Map(labelBoxes().map((b) => [b.value, b.closest("label").textContent.trim()]));
    $("desk-card-title").textContent = f.title.value.trim() || "Its title";
    $("desk-card-sub").textContent = [BOARDS[f.board.value] || "", ...labelsNow().map((id) => names.get(id) || id)].filter(Boolean).join(", ");
    const s = f.summary.value.trim();
    $("desk-card-summary").textContent = s.length > 160 ? s.slice(0, 157).trimEnd() + "..." : s;
    $("desk-card-status").textContent = STATUSES[f.status.value] || "";
  }

  function openPostPage(titleText, backLabel, backHash) {
    frame("board", "item");
    item(postView, titleText, backLabel, backHash);
    addAsks = [];
    dropAsks = [];
  }

  /* #publish=<id>: a post from a message. */
  async function showPublish(id) {
    say("");
    try {
      const m = (await msgs.deskGet(id)).message;
      if (m.security || m.post) return openThread(id);
      current = null;
      editing = { message: m.id, words: senderWords(m.topic, m.fields), allowed: !!m.boardWords };
      openPostPage("Publish to board", m.ref, "#" + m.id);
      $("desk-post-from").textContent = `From ${m.ref}. The post never shows who sent it.`;
      newPage({ board: BOARD_OF_TOPIC[m.topic] || "ideas", title: "", summary: "", status: "review", labels: [] });
      $("desk-post-words-row").hidden = !editing.allowed || !editing.words;
      loadBoard().catch(() => {});
    } catch (e) { failed(e); }
  }

  /* #new: a post of my own. */
  function showNew() {
    current = null;
    say("");
    editing = { message: null, words: "", allowed: false };
    openPostPage("Write a post", "Board", "#board");
    $("desk-post-from").textContent = "A post of your own, for work you plan.";
    newPage({ board: "ideas", status: "planned", labels: [] });
    root.dataset.place = "new";
    for (const a of root.querySelectorAll(".desk-place")) {
      if (a.dataset.place === "new") a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    }
    loadBoard().catch(() => {});
  }

  /* The page for a post not yet published: the post's fields and the
     card, with Publish in the bar. */
  function newPage(p) {
    delete postView.dataset.n;
    $("desk-post-open").hidden = true;
    fillForm(p);
    words.checked = false;
    $("desk-post-words-row").hidden = true;
    $("desk-figures").hidden = true;
    $("desk-update-row").hidden = true;
    $("desk-plan").hidden = true;
    $("desk-post-people").hidden = true;
    $("desk-history-block").hidden = true;
    $("desk-preview").hidden = false;
    saved = values();
    drawCard();
    paintBar();
  }

  function renderPost(p) {
    editing = { n: p.n, post: p };
    current = null;
    openPostPage(p.title, "Board", "#board");
    showMore("desk-post-more", "More: archive, merge, take it down");
    postView.dataset.n = String(p.n);
    $("desk-post-open").hidden = false;
    $("desk-post-open").href = `/board/${p.n}/`;
    $("desk-post-from").textContent = p.archived ? "Archived on the desk. The board shows it as before." : "";
    fillForm(p);
    $("desk-post-words-row").hidden = true;
    $("desk-update-row").hidden = false;
    $("desk-preview").hidden = true;
    fillPlan(p);
    figures(p);
    historyOf(p);
    const people = Number.isInteger(p.followers) && Array.isArray(p.askMessages);
    $("desk-post-people").hidden = !people;
    if (people) drawAsks();
    const arch = $("desk-post-archive");
    arch.hidden = !("archived" in p);
    arch.querySelector(".glist__label").textContent = p.archived ? "Unarchive" : "Archive";
    saved = values();
    saved.update = "";
    paintBar();
    for (const a of boardList.querySelectorAll(".desk-row")) {
      if (a.getAttribute("href") === `#post=${p.n}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    }
  }

  /* #post=<n>: a post to edit. */
  async function showPost(n) {
    say("");
    try {
      renderPost((await msgs.deskBoardGet(n)).post);
      loadBoard().catch(() => {});
    } catch (e) {
      if (e.code === "no_post") { location.hash = "#board"; say(e.message); return; }
      failed(e);
    }
  }

  form.addEventListener("input", (e) => {
    if (e.target.matches("[aria-invalid]")) clearError(e.target);
    if (!$("desk-preview").hidden) drawCard();
    paintBar();
  });
  form.addEventListener("change", (e) => {
    if (e.target === f.status) $("desk-post-changelog-row").hidden = f.status.value !== "live";
    if (e.target === words && words.checked && editing && editing.words) f.summary.value = editing.words;
    if (e.target.name === "desk-post-label") {
      const fs = form.querySelector("fieldset");
      if (labelsNow().length > MAX_LABELS) { e.target.checked = false; setError(fs, "At most four. Untick one first."); } else clearError(fs);
    }
    if (!$("desk-preview").hidden) drawCard();
    paintBar();
  });

  $("desk-discard").addEventListener("click", async () => {
    if (editing && editing.n) {
      try { renderPost((await msgs.deskBoardGet(editing.n)).post); say("Discarded."); } catch (err) { say(err.message); }
    } else {
      history.back();
    }
  });

  /* D.2 A: one Save sends everything changed, in an order that can be
     sent again after a failure: the post, the priorities, the linked
     messages, then the update. What is sent counts as saved at once, so
     after a failure the bar counts only what is left. */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editing) return;
    if (!check()) { say("Some fields need a change. Each says what."); return; }
    const save = $("desk-post-save");
    const v = values();
    const post = {
      board: v.board, title: v.title, summary: v.summary, status: v.status,
      labels: labelsNow(), response: v.response, ...(v.status === "live" ? { changelog: f.changelog.value } : {}),
    };
    save.disabled = true;
    try {
      if (!editing.n) {
        const made = (await msgs.deskBoardCreate({ ...post, ...(editing.message ? { message: editing.message, fromSender: words.checked } : {}) })).post;
        history.replaceState(null, "", `#post=${made.n}`);
        lastHash = location.hash;
        renderPost(made);
        loadBoard().catch(() => {});
        say("Published.");
        return;
      }
      const n = editing.n;
      if (POST_KEYS.some((k) => v[k] !== saved[k])) {
        await msgs.deskBoardEdit(n, post);
        for (const k of POST_KEYS) saved[k] = v[k];
      }
      if (!$("desk-plan").hidden && PLAN_KEYS.some((k) => v[k] !== saved[k])) {
        await msgs.deskBoardPlan(n, { estimate: v.estimate || null, size: v.size || null, notes: v.notes });
        for (const k of PLAN_KEYS) saved[k] = v[k];
      }
      while (dropAsks.length) { await msgs.deskBoardUnask(n, dropAsks[0]); dropAsks.shift(); }
      while (addAsks.length) {
        try { await msgs.deskBoardAsk(n, addAsks[0]); } catch (err) {
          setError($("desk-ask-ref"), `${addAsks[0]}: ${err.message}`);
          throw err;
        }
        addAsks.shift();
      }
      if (v.update) {
        await msgs.deskBoardUpdate(n, v.update);
        f.update.value = "";
      }
      renderPost((await msgs.deskBoardGet(n)).post);
      loadBoard().catch(() => {});
      say("Saved.");
    } catch (err) {
      say(err.message);
      if (editing && editing.n) drawAsks();
    } finally {
      paintBar();
    }
  });

  /* The post's ⋯ sheet. */
  $("desk-post-archive").addEventListener("click", async () => {
    postMore.close();
    if (!editing || !editing.n) return;
    const on = !editing.post.archived;
    try {
      renderPost((await msgs.deskBoardArchive(editing.n, on)).post);
      await loadBoard();
      say(on ? "Archived on the desk. The board shows it as before." : "Unarchived.");
    } catch (err) { say(err.message); }
  });

  $("desk-merge-open").addEventListener("click", async () => {
    postMore.close();
    if (!editing || !editing.n) return;
    const into = $("desk-merge-into");
    into.textContent = "";
    for (const x of boardPosts.filter((x) => x.n !== editing.n)) {
      const o = el("option", null, `${x.title} (${STATUSES[x.status] || ""})`);
      o.value = String(x.n);
      into.append(o);
    }
    if (!into.options.length) { say("There is no other post to merge into."); return; }
    mergeSheet.showModal();
  });
  $("desk-merge-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const into = $("desk-merge-into");
    if (!editing || !editing.n || !into.value) return;
    mergeSheet.close();
    const name = into.selectedOptions[0] ? into.selectedOptions[0].textContent : "the other post";
    /* Final, after one plain confirm (48.5 A). */
    const ok = await confirmModal({
      title: "Merge this post?",
      message: `Its votes and followers move to ${name}, each account counted once, and its address leads there. Its sender and followers hear of the merge. It cannot be undone.`,
      confirmLabel: "Merge",
    });
    if (!ok) return;
    try {
      await msgs.deskBoardMerge(editing.n, Number(into.value));
      location.hash = `#post=${into.value}`;
      say("Merged.");
    } catch (err) { say(err.message); }
  });

  /* D.5 A: last in the sheet, in red, with a typed word. */
  $("desk-post-delete").addEventListener("click", async () => {
    postMore.close();
    if (!editing || !editing.n) return;
    const p = editing.post;
    const votes = Number.isInteger(p.votes) && p.votes > 0 ? `, with its ${floor(p.votes)} votes` : "";
    const ok = await confirmModal({
      title: `Take down "${p.title}"?`,
      message: `It leaves the board and the roadmap at once${votes}, and its updates go with it. The message it came from stays. This cannot be undone.`,
      confirmLabel: "Take it down",
      cancelLabel: "Keep it",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    try {
      await msgs.deskBoardDelete(editing.n);
      editing = null;
      location.hash = "#board";
      say("Taken down.");
    } catch (err) { say(err.message); }
  });

  /* ---- stats (release 109) ---- */

  const num = (v) => Number(v).toLocaleString("en-US");
  const dayText = (d, opts) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
  /* Each total the service sends, in the order shown. One it leaves out
     is not shown. */
  const TOTALS = [
    ["runs", "Ranked runs, this week and the four before"],
    ["duels", "Duels, last 30 days"],
    ["openDuels", "Open duels, last 30 days"],
    ["groups", "Groups"],
    ["invitesUsed", "Friends who used an invite code, on the codes held now"],
    ["pushDevices", "Devices with notifications on"],
    ["boardVotes", "Votes on board posts"],
  ];
  const SWITCHES = [
    ["race", "Race notices"], ["duels", "Duels"], ["runs", "Runs from friends"], ["reactions", "Reactions"],
    ["suggestions", "Suggestions from friends"], ["posts", "Posts you follow"], ["boards", "Starred boards reset"],
  ];

  /* New accounts a day: one bar a day, drawn at the chart's width as the
     stats page's bar charts are, ink on paper, each bar named by its
     <title> for a pointer and by the line under it for a screen reader. */
  function joinedChart(svg, days) {
    const W = Math.round(Math.max(260, Math.min(1000, svg.clientWidth || svg.parentElement.clientWidth || 640)));
    const H = 160, L = 34, R = 4, T = 8, B = 24;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const { lo, hi, ticks } = niceScale(0, Math.max(1, ...days.map((d) => d.n)), true);
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const f = (n) => n.toFixed(1);
    const step = (W - L - R) / days.length;
    const bw = Math.max(2, step - 2);
    const NS = "http://www.w3.org/2000/svg";
    const make = (tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
      if (text != null) e.textContent = text;
      return e;
    };
    svg.textContent = "";
    for (const t of ticks.filter((t) => Number.isInteger(t))) {
      svg.append(make("line", { class: "desk-bars__grid", x1: L, x2: W - R, y1: f(y(t)), y2: f(y(t)) }));
      svg.append(make("text", { class: "desk-bars__tick", x: L - 8, y: f(y(t) + 4), "text-anchor": "end" }, String(t)));
    }
    days.forEach((d, i) => {
      const x = L + i * step + (step - bw) / 2;
      const g = make("g", {});
      /* A hit area the height of the plot, so a day of none can be hovered. */
      g.append(make("rect", { class: "desk-bars__hit", x: f(L + i * step), y: T, width: f(step), height: H - T - B }));
      if (d.n > 0) g.append(make("rect", { class: "desk-bars__bar", x: f(x), y: f(y(d.n)), width: f(bw), height: f(Math.max(0, y(lo) - y(d.n))), rx: 1.5 }));
      g.append(make("title", {}, `${dayText(d.day, { month: "long", day: "numeric" })}: ${num(d.n)} new`));
      svg.append(g);
      if (i % 7 === (days.length - 1) % 7) {
        const last = i === days.length - 1;
        svg.append(make("text", { class: "desk-bars__tick", x: f(last ? W - R : L + i * step + step / 2), y: H - 6, "text-anchor": last ? "end" : "middle" }, dayText(d.day, { month: "short", day: "numeric" })));
      }
    });
  }

  function drawStats(r) {
    $("desk-stats-at").textContent = `As of ${new Date(r.at).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}.`;
    $("desk-ins-accounts").textContent = num(r.accounts);
    $("desk-ins-day").textContent = num(r.active.day);
    $("desk-ins-week").textContent = num(r.active.week);
    $("desk-ins-month").textContent = num(r.active.month);

    const days = r.joined || [];
    const sum = days.reduce((s, d) => s + d.n, 0);
    const most = days.reduce((m, d) => (d.n > m.n ? d : m), { n: 0 });
    $("desk-joined-sum").textContent = `${num(sum)} new in the last 30 days${most.n ? `, the most ${num(most.n)} on ${dayText(most.day, { month: "long", day: "numeric" })}` : ""}.`;
    joinedChart($("desk-joined-chart"), days);

    const dl = $("desk-totals");
    dl.textContent = "";
    const put = (label, v) => {
      const d = el("div");
      d.append(el("dt", null, label), el("dd", null, num(v)));
      dl.append(d);
    };
    const t = r.totals || {};
    for (const [k, label] of TOTALS) if (Number.isFinite(t[k])) put(label, t[k]);
    if (t.inbox) for (const [k, label] of SWITCHES) if (Number.isFinite(t.inbox[k])) put(`Inbox switch on: ${label}`, t.inbox[k]);

    const ul = $("desk-newest");
    ul.textContent = "";
    for (const a of r.newest || []) {
      const li = el("li", "desk-person");
      li.append(
        el("span", "desk-person__handle", a.handle),
        el("span", "desk-person__sub", `Joined ${dayText(a.joined, { month: "long", day: "numeric", year: "numeric" })}. ${a.synced ? `Last synced ${ago(a.synced) === "now" ? "just now" : `${ago(a.synced)} ago`}.` : "Never synced."}`),
      );
      ul.append(li);
    }
    if (!ul.children.length) nothing(ul, "No accounts yet.");
  }

  async function showStats() {
    current = null;
    editing = null;
    say("");
    try {
      item(null);
      const r = await msgs.deskInsights();
      frame("stats", "list");
      drawStats(r);
    } catch (e) {
      /* An account service older than release 109 answers 404 to the
         owner too: the desk's count, which it does answer, says which. */
      if (e.status === 404) {
        try { await msgs.deskCount(); } catch { failed(e); return; }
        frame("stats", "list");
        statsView.hidden = true;
        say("The account service cannot send these stats yet. It needs its version from release 109.");
        return;
      }
      failed(e);
    }
  }

  /* ---- planner (release 126) ---- */

  /* A draft post for each day of the year, for the community, a week at
     a time. The drafts come from the service (GET /desk/planner), which
     answers the owner alone; the owner's edits and posted days are kept
     there too. Copy puts "title, a blank line, body" on the clipboard,
     ready to paste. */
  const THEMES = {
    challenge: "Challenge", tip: "Tip", text: "Text of the day", know: "Did you know",
    new: "What's new", thread: "Community thread", hour: "Weekly hour", poll: "Poll",
  };
  const WEEK = 7;
  const plan = { from: null, first: null, last: null, today: null, dirty: new Set() };
  const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
  const longDay = (d) => dayText(d, { weekday: "long", month: "long", day: "numeric" });
  const fullDay = (d) => dayText(d, { month: "long", day: "numeric", year: "numeric" });

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Without the clipboard (an older browser, or a page not in focus),
         a hidden box and the old command. */
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.append(t);
      t.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch {}
      t.remove();
      return ok;
    }
  }

  function planDay(d) {
    const li = el("li", "desk-plan-day");
    li.dataset.day = d.day;
    const id = `desk-plan-${d.day}`;
    const head = el("h3", "desk-plan-day__head");
    head.id = `${id}-h`;
    head.append(el("span", "desk-plan-day__date", longDay(d.day)));
    const tags = el("span", "desk-plan-day__tags");
    tags.append(el("span", "desk-pill", THEMES[d.theme] || d.theme));
    if (d.day === plan.today) tags.append(el("span", "desk-pill desk-pill--today", "Today"));
    const postedPill = el("span", "desk-pill desk-pill--posted", "Posted");
    postedPill.hidden = !d.posted;
    tags.append(postedPill);
    head.append(tags);
    li.setAttribute("aria-labelledby", head.id);
    li.append(head);
    if (d.accounts) li.append(el("p", "desk-note", "This one needs accounts. Post it once accounts are live."));

    const field = (labelText, ctl, hintText) => {
      const f = el("div", "desk-field");
      const l = el("label", null, labelText);
      l.htmlFor = ctl.id;
      f.append(l, ctl);
      if (hintText) {
        const hint = el("p", "desk-hint", hintText);
        hint.id = `${ctl.id}-hint`;
        ctl.setAttribute("aria-describedby", hint.id);
        f.append(hint);
      }
      return f;
    };
    const title = el("input");
    title.type = "text";
    title.id = `${id}-title`;
    title.maxLength = 300;
    title.value = d.title;
    const text = el("textarea");
    text.id = `${id}-body`;
    text.rows = 10;
    text.maxLength = 10000;
    text.value = d.body;
    li.append(field("Title", title), field("Post", text, "The words, then the link, then the question."));

    const status = el("p", "desk-line desk-plan-day__status");
    status.setAttribute("role", "status");
    const actions = el("div", "desk-actions");
    const save = el("button", "btn btn--primary", "Save");
    save.type = "button";
    const copy = el("button", "btn", "Copy");
    copy.type = "button";
    const posted = el("button", "btn", d.posted ? "Mark not posted" : "Mark posted");
    posted.type = "button";
    const reset = el("button", "btn", "Put back the draft");
    reset.type = "button";
    actions.append(save, copy, posted, reset);
    li.append(actions, status);

    let cur = d;
    const changed = () => title.value.trim() !== cur.title || text.value.replace(/\r\n?/g, "\n").trim() !== cur.body;
    const sync = () => {
      const c = changed();
      save.disabled = !c;
      reset.hidden = !c && !cur.edited;
      if (c) plan.dirty.add(d.day); else plan.dirty.delete(d.day);
    };
    const took = (next) => {
      cur = next;
      title.value = next.title;
      text.value = next.body;
      postedPill.hidden = !next.posted;
      posted.textContent = next.posted ? "Mark not posted" : "Mark posted";
      sync();
    };
    title.addEventListener("input", sync);
    text.addEventListener("input", sync);
    save.addEventListener("click", async () => {
      status.textContent = "";
      try {
        took((await msgs.deskPlannerSave(d.day, title.value, text.value)).draft);
        status.textContent = "Saved.";
      } catch (e) { status.textContent = e.message; }
    });
    copy.addEventListener("click", async () => {
      const ok = await copyText(`${title.value.trim()}\n\n${text.value.trim()}`);
      status.textContent = ok ? "Copied the title and the post." : "This browser could not copy. Select the post and copy it by hand.";
    });
    posted.addEventListener("click", async () => {
      status.textContent = "";
      try {
        took((await msgs.deskPlannerPosted(d.day, !cur.posted)).draft);
        status.textContent = cur.posted ? `Marked posted on ${fullDay(cur.posted.slice(0, 10))}.` : "Marked not posted.";
      } catch (e) { status.textContent = e.message; }
    });
    reset.addEventListener("click", async () => {
      status.textContent = "";
      try {
        took((await msgs.deskPlannerSave(d.day, cur.draft.title, cur.draft.body)).draft);
        status.textContent = "The draft is back.";
      } catch (e) { status.textContent = e.message; }
    });
    took(cur);
    return li;
  }

  function drawPlanner(r) {
    plan.from = r.from;
    plan.first = r.first;
    plan.last = r.last;
    plan.today = r.today;
    plan.dirty.clear();
    const to = addDays(r.from, r.days - 1);
    const shown = r.drafts || [];
    $("desk-plan-range").textContent = shown.length
      ? `${fullDay(shown[0].day)} to ${fullDay(shown[shown.length - 1].day)}.`
      : `No drafts from ${fullDay(r.from)} to ${fullDay(to)}. The planner runs from ${fullDay(r.first)} to ${fullDay(r.last)}.`;
    const prev = $("desk-plan-prev"), next = $("desk-plan-next");
    const set = (a, day, on) => {
      a.href = `#planner=${day}`;
      if (on) a.removeAttribute("aria-disabled"); else a.setAttribute("aria-disabled", "true");
    };
    set(prev, addDays(r.from, -WEEK), !!r.first && r.from > r.first);
    set(next, addDays(r.from, WEEK), !!r.last && to < r.last);
    const ol = $("desk-plan-days");
    ol.textContent = "";
    for (const d of shown) ol.append(planDay(d));
  }

  async function showPlanner(day) {
    current = null;
    editing = null;
    say("");
    try {
      item(null);
      let r = await msgs.deskPlanner(day || new Date().toISOString().slice(0, 10), WEEK);
      /* With no day asked for, a date outside the year opens its nearest
         week: the first before it starts, the last after it ends. */
      if (!day && !r.drafts.length && r.first && r.last) {
        r = await msgs.deskPlanner(r.today < r.first ? r.first : addDays(r.last, 1 - WEEK), WEEK);
      }
      frame("planner", "list");
      drawPlanner(r);
    } catch (e) {
      /* An account service older than release 126 answers 404 to the
         owner too: the desk's count, which it does answer, says which. */
      if (e.status === 404 && e.code === "not_found") {
        try { await msgs.deskCount(); } catch { failed(e); return; }
        frame("planner", "list");
        plannerView.hidden = true;
        say("The account service cannot send the planner yet. It needs its version from release 126.");
        return;
      }
      if (e.status === 400) { say(e.message); return; }
      failed(e);
    }
  }
  /* Previous, Today and Next: a week that is not there does nothing, and
     edits not saved ask first. */
  for (const id of ["desk-plan-prev", "desk-plan-now", "desk-plan-next"]) {
    $(id).addEventListener("click", async (e) => {
      const a = e.currentTarget;
      if (a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
      const same = a.getAttribute("href") === location.hash;
      if (!plan.dirty.size) {
        /* Today from today's own address: no hashchange, so draw again. */
        if (same) { e.preventDefault(); route(); }
        return;
      }
      e.preventDefault();
      const n = plan.dirty.size;
      const ok = await confirmModal({
        title: "Leave without saving?",
        message: `${n === 1 ? "One day has" : `${n} days have`} changes that are not saved. Leave them, or stay and press Save.`,
        confirmLabel: "Leave",
        cancelLabel: "Stay",
      });
      if (!ok) return;
      plan.dirty.clear();
      if (same) route(); else location.hash = a.getAttribute("href");
    });
  }

  /* ---- the address ---- */

  /* Leaving a post with changes not saved asks first. */
  let lastHash = location.hash;
  async function route() {
    if (editing && editing.n && changes() && location.hash !== lastHash) {
      const ok = await confirmModal({
        title: "Leave without saving?",
        message: "The changes on this post are not saved. Leave them, or stay and press Save.",
        confirmLabel: "Leave",
        cancelLabel: "Stay",
      });
      if (!ok) { history.replaceState(null, "", lastHash || location.pathname); return; }
    }
    lastHash = location.hash;
    const h = location.hash.slice(1);
    let m;
    if (h === "board") showBoard();
    else if (h === "stats") showStats();
    else if ((m = /^planner(?:=(\d{4}-\d{2}-\d{2}))?$/.exec(h))) showPlanner(m[1]);
    else if (h === "new") showNew();
    else if ((m = /^publish=([A-Za-z0-9_-]{8,40})$/.exec(h))) showPublish(m[1]);
    else if ((m = /^post=([1-9]\d{0,8})$/.exec(h))) showPost(m[1]);
    else if (/^[A-Za-z0-9_-]{8,40}$/.test(h)) openThread(h);
    else showList();
  }
  /* The way back on a phone, and the places: to the list. */
  back.addEventListener("click", (e) => {
    if (back.getAttribute("href") !== "#") return;
    e.preventDefault();
    history.pushState(null, "", location.pathname);
    route();
  });
  root.querySelector('.desk-place[data-place="messages"]').addEventListener("click", (e) => {
    e.preventDefault();
    if (location.hash) history.pushState(null, "", location.pathname);
    route();
  });
  window.addEventListener("hashchange", route);
  window.addEventListener("beforeunload", (e) => { if ((editing && editing.n && changes()) || (!plannerView.hidden && plan.dirty.size)) e.preventDefault(); });
  route();
}
