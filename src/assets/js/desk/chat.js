/* The desk's Chat (plans/live-help.md, L2): live chats with visitors. The
   account service keeps every conversation (workers/api/src/chat) and
   answers the owner alone.

   While the Chat place is shown and a handle is set, a socket is open and
   the owner shows as online. Leaving the place, the page hiding for good,
   or five minutes with no pointer or key activity closes it, saying
   offline first. While the socket is down, a post every 45 seconds keeps
   the owner seen. */

const $ = (id) => document.getElementById(id);
const BACKOFF = [2000, 5000, 10000, 30000];
const IDLE = 5 * 60 * 1000;

const S = {
  msgs: null, say: () => {}, count: () => {},
  handle: null, wantOnline: true, shown: false, idle: false,
  ws: null, tries: 0, retry: 0, ping: 0, fallback: 0, idleTimer: 0,
  rows: new Map(), open: null, wired: false, missed: false,
};

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const when = (t) => new Date(t).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric" });
const tipOf = (c) => `${c.page || "A page"}, ${c.signedIn ? "signed in" : "signed out"}, ${c.count} ${c.count === 1 ? "message" : "messages"}`;

function unreadCount() {
  let n = 0;
  for (const c of S.rows.values()) if (c.unread) n++;
  return n;
}
function paintLine() {
  const line = $("desk-chat-line"), btn = $("desk-chat-presence");
  btn.hidden = !S.handle;
  const online = S.shown && S.handle && S.wantOnline && !S.idle;
  btn.setAttribute("aria-pressed", String(!!S.wantOnline));
  btn.textContent = S.wantOnline ? "Go offline" : "Go online";
  if (!S.handle) line.textContent = "Save a handle to go online.";
  else if (!S.wantOnline) line.textContent = "You are offline. Visitors cannot start a chat.";
  else if (S.idle) line.textContent = "You went offline after five quiet minutes. Move the pointer or press a key to go online.";
  else line.textContent = online ? "You are online. Visitors can start a chat." : "Connecting.";
  S.count(unreadCount());
}

/* ---- the socket ---- */
function clearTimers() {
  clearTimeout(S.retry); clearInterval(S.ping); clearInterval(S.fallback);
  S.retry = S.ping = S.fallback = 0;
}
function startFallback() {
  if (S.fallback) return;
  S.fallback = setInterval(() => { S.msgs.deskChatSeen(true).catch(() => {}); }, 45000);
}
function closeSocket(sayOffline) {
  clearTimers();
  const ws = S.ws;
  S.ws = null;
  if (!ws) return;
  ws.onclose = ws.onerror = ws.onmessage = null;
  try { if (sayOffline && ws.readyState === 1) ws.send(JSON.stringify({ t: "offline" })); ws.close(); } catch { /* closed already */ }
}
function wanted() { return S.shown && S.handle && S.wantOnline && !S.idle; }
function connect() {
  if (!wanted() || S.ws) return;
  let ws;
  try { ws = new WebSocket(S.msgs.apiBase().replace(/^http/, "ws") + "/desk/chat/socket"); } catch { startFallback(); return; }
  S.ws = ws;
  ws.onopen = () => {
    S.tries = 0;
    /* Back after a gap: fetch what the socket missed. */
    if (S.missed) { S.missed = false; refresh(); }
    clearInterval(S.fallback); S.fallback = 0;
    S.ping = setInterval(() => { try { ws.send(JSON.stringify({ t: "seen" })); } catch { /* closing */ } }, 45000);
    paintLine();
  };
  ws.onmessage = (e) => { let d; try { d = JSON.parse(e.data); } catch { return; } live(d); };
  ws.onclose = () => {
    if (S.ws !== ws) return;
    S.ws = null;
    S.missed = true;
    clearInterval(S.ping); S.ping = 0;
    if (!wanted()) return;
    startFallback();
    S.msgs.deskChatSeen(true).catch(() => {});
    S.retry = setTimeout(connect, BACKOFF[Math.min(S.tries++, BACKOFF.length - 1)]);
  };
}
function sync() {
  if (wanted()) connect(); else closeSocket(true);
  paintLine();
}

/* ---- activity ---- */
function touch() {
  if (!S.shown) return;
  clearTimeout(S.idleTimer);
  S.idleTimer = setTimeout(() => { S.idle = true; sync(); }, IDLE);
  if (S.idle) { S.idle = false; sync(); }
}
function wire() {
  if (S.wired) return;
  S.wired = true;
  for (const t of ["pointermove", "pointerdown", "keydown"]) document.addEventListener(t, touch, { passive: true });
  window.addEventListener("pagehide", () => { S.shown = false; closeSocket(true); });
  /* A phone pauses the desk while another tab shows, and its socket
     closes; coming back, the desk fetches what it missed and connects
     again at once (December 10, 2026). */
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && S.shown) { touch(); refresh(); }
  });
  $("desk-chat-presence").addEventListener("click", () => { S.wantOnline = !S.wantOnline; S.idle = false; sync(); });
  $("desk-chat-handle-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = $("desk-chat-handle").value.trim();
    try {
      const r = await S.msgs.deskChatHandle(v);
      S.handle = r.handle;
      $("desk-chat-handle").value = r.handle;
      S.say("Handle saved.");
      sync();
    } catch (err) { S.say(err.message || "That did not save. Try again."); $("desk-chat-handle").focus(); }
  });
  $("desk-chat-send").addEventListener("click", send);
  $("desk-chat-reply").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
  });
  $("desk-chat-end").addEventListener("click", async () => {
    if (!S.open) return;
    try { await S.msgs.deskChatEnd(S.open); markEnded(S.open, "founder"); S.say("Chat ended."); }
    catch (err) { S.say(err.message || "That did not go through. Try again."); }
  });
  $("desk-chat-block").addEventListener("click", async () => {
    if (!S.open) return;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: "Block this visitor?",
      message: "The chat ends, and this visitor cannot start another. You can lift the block below.",
      confirmLabel: "Block",
      danger: true,
    });
    if (!ok) return;
    try {
      await S.msgs.deskChatBlock(S.open);
      const id = S.open;
      markEnded(id, "founder");
      S.say("Blocked.");
      const r = await S.msgs.deskChat();
      drawBlocks(r.blocks);
    } catch (err) { S.say(err.message || "That did not go through. Try again."); }
  });
}
export function leaveChat() {
  S.shown = false;
  clearTimeout(S.idleTimer);
  closeSocket(true);
  S.open = null;
}

/* ---- the list ---- */
function rowFor(c) {
  const li = el("li");
  li.dataset.c = c.id;
  const b = el("button", "desk-chat__row");
  b.type = "button";
  b.setAttribute("data-tip", tipOf(c));
  const dot = el("span", "desk-chat__dot"); dot.setAttribute("aria-hidden", "true");
  const dotWord = el("span", "visually-hidden", "New");
  const first = el("span", "desk-chat__first", c.first || "");
  const ended = el("span", "desk-chat__ended", "Ended");
  b.append(dot, dotWord, first, ended);
  b.addEventListener("click", () => openChat(c.id));
  li.append(b);
  paintRow(li, c);
  return li;
}
function paintRow(li, c) {
  const b = li.firstChild;
  b.setAttribute("data-tip", tipOf(c));
  b.classList.toggle("is-unread", !!c.unread);
  b.classList.toggle("is-ended", !!c.ended);
  b.classList.toggle("is-open", S.open === c.id);
  b.querySelector(".desk-chat__dot").hidden = !c.unread;
  b.querySelector(".visually-hidden").hidden = !c.unread;
  b.querySelector(".desk-chat__ended").hidden = !c.ended;
  b.querySelector(".desk-chat__first").textContent = c.first || "";
}
function refreshRow(id) {
  const c = S.rows.get(id), li = $("desk-chat-list").querySelector(`[data-c="${CSS.escape(id)}"]`);
  if (c && li) paintRow(li, c);
  paintLine();
}
function emptyNote() {
  const list = $("desk-chat-list");
  const none = list.querySelector(".desk-rows__none");
  if (S.rows.size && none) none.remove();
  if (!S.rows.size && !none) list.append(el("li", "desk-rows__none", "No chats yet."));
}
function drawBlocks(blocks) {
  const ul = $("desk-chat-blocks-list");
  ul.textContent = "";
  for (const b of blocks || []) {
    const li = el("li", "desk-kb-row");
    li.append(el("span", "desk-kb-row__words", `${when(b.at)}, ${b.signedIn ? "signed in" : "signed out"}`));
    const lift = el("button", "btn", "Lift");
    lift.type = "button";
    lift.addEventListener("click", async () => {
      try {
        await S.msgs.deskChatUnblock(b.id);
        li.remove();
        $("desk-chat-blocks").hidden = !ul.children.length;
        S.say("Block lifted.");
      } catch (err) { S.say(err.message || "That did not go through. Try again."); }
    });
    li.append(lift);
    ul.append(li);
  }
  $("desk-chat-blocks").hidden = !(blocks && blocks.length);
}

/* ---- the open conversation ---- */
/* A message once, though it comes both from Send and from the socket. */
function addBubble(m) {
  const t = $("desk-chat-thread");
  if (m.id && t.querySelector(`[data-m="${CSS.escape(m.id)}"]`)) return false;
  t.append(bubble(m));
  return true;
}
function bubble(m) {
  const li = el("li", "desk-chat__msg desk-chat__msg--" + (m.by === "founder" ? "founder" : "visitor"));
  if (m.id) li.dataset.m = m.id;
  li.append(el("p", "desk-chat__words", m.body));
  return li;
}
async function openChat(id) {
  try {
    const r = await S.msgs.deskChatOne(id);
    S.open = id;
    const c = r.conversation;
    c.unread = 0;
    S.rows.set(id, { ...S.rows.get(id), ...c });
    const t = $("desk-chat-thread");
    t.textContent = "";
    for (const m of r.messages || []) t.append(bubble(m));
    $("desk-chat-open").hidden = false;
    for (const row of S.rows.keys()) refreshRow(row);
    paintOpen();
    $("desk-chat-reply").focus();
  } catch (err) { S.say(err.message || "That chat did not open. Try again."); }
}
function paintOpen() {
  const c = S.rows.get(S.open);
  const done = !c || !!c.ended;
  for (const id of ["desk-chat-send", "desk-chat-end", "desk-chat-block", "desk-chat-reply"]) $(id).disabled = done;
}
function markEnded(id, who) {
  const c = S.rows.get(id);
  if (!c) return;
  c.ended = who;
  refreshRow(id);
  if (S.open === id) paintOpen();
}
async function send() {
  const box = $("desk-chat-reply"), body = box.value.trim();
  if (!S.open || !body) return;
  if (body.length > 1000) { S.say("A message holds up to 1,000 characters. Shorten it and send again."); return; }
  try {
    const r = await S.msgs.deskChatSay(S.open, body);
    box.value = "";
    if (r && r.message) addBubble(r.message);
  } catch (err) { S.say(err.message || "That did not send. Try again."); }
}

/* ---- what the socket says ---- */
function live(d) {
  if (!d) return;
  if (d.t === "new" && d.conversation) {
    S.rows.set(d.conversation.id, d.conversation);
    $("desk-chat-list").prepend(rowFor(d.conversation));
    emptyNote();
    paintLine();
  } else if (d.t === "msg" && d.m) {
    const c = S.rows.get(d.c);
    let added = true;
    if (S.open === d.c) {
      added = addBubble(d.m);
      if (d.m.by === "visitor") S.msgs.deskChatOne(d.c).catch(() => {});
    } else if (c && d.m.by === "visitor") c.unread = true;
    if (c && added) { c.count = (c.count || 0) + 1; refreshRow(d.c); }
  } else if (d.t === "end") markEnded(d.c, "visitor");
  else if (d.t === "gone") {
    S.rows.delete(d.c);
    const li = $("desk-chat-list").querySelector(`[data-c="${CSS.escape(d.c)}"]`);
    if (li) li.remove();
    if (S.open === d.c) { S.open = null; $("desk-chat-open").hidden = true; }
    emptyNote();
    paintLine();
  }
}

/* What the desk missed while its socket was down: the list, the blocks
   and the open conversation, fetched again; and the socket, again. */
async function refresh() {
  if (!S.shown || !S.msgs) return;
  try {
    const r = await S.msgs.deskChat();
    const list = $("desk-chat-list");
    list.textContent = "";
    S.rows = new Map();
    for (const c of r.conversations || []) { S.rows.set(c.id, c); list.append(rowFor(c)); }
    emptyNote();
    drawBlocks(r.blocks);
    if (S.open && S.rows.has(S.open)) {
      const one = await S.msgs.deskChatOne(S.open);
      for (const m of one.messages || []) addBubble(m);
      S.rows.get(S.open).unread = false;
      refreshRow(S.open);
      paintOpen();
    }
  } catch { /* the next look tries again */ }
  if (!S.ws) connect();
  paintLine();
}

/* ---- the pane ---- */
export function drawChat(msgs, data, say, count) {
  S.msgs = msgs; S.say = say; if (count) S.count = count;
  wire();
  S.handle = (data && data.handle) || null;
  $("desk-chat-handle").value = S.handle || "";
  S.rows = new Map();
  S.open = null;
  $("desk-chat-open").hidden = true;
  const list = $("desk-chat-list");
  list.textContent = "";
  for (const c of (data && data.conversations) || []) { S.rows.set(c.id, c); list.append(rowFor(c)); }
  emptyNote();
  drawBlocks(data && data.blocks);
  S.shown = true;
  S.idle = false;
  touch();
  sync();
}
