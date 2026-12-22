/* Talk with the founder (plans/live-help.md, L2): the panel's Founder
   tab, loaded the first time the tab opens (help/panel.js).

   While the tab is open it keeps one live connection to the account
   service: before a conversation, to hear whether the founder is here;
   during one, to that conversation, both ways. It closes when the panel
   closes. A connection lost is tried again, and that is said once.

   A conversation belongs to the account when signed in, or else to this
   browser's random number (gt:browser), which goes as the connection's
   first message, never in its address. This tab keeps the open
   conversation's id in sessionStorage (gt:help:chat-id), and nothing
   else. The account service keeps the words 30 days after the last one,
   and "Delete this conversation" deletes them at once.

   When the founder is away, the tab offers to send the question to the
   founder's inbox through the contact form, and says where the reply
   will arrive: in the person's notices when signed in, or, signed out,
   at the private link the contact form gives, in this browser only (the
   owner's answer of December 8, 2026, 2). */
import { startChat, deleteChat, chatSocketUrl, browserNumber } from "../net/chat-api.js";
import { icon } from "../util/icons.js";
import { currentFounder, setFounder, onFounder } from "./presence.js";

const CONV = "gt:help:chat-id";
const HANDOVER = "gt:help:handover";
const BACKOFF = [1000, 2000, 5000, 10000, 30000];

let root = null, head = null, greet = null, log = null, status = null, note = null, form = null, input = null, sendBtn = null, away = null, endedBox = null, del = null, announce = null;
let ws = null, wanted = false, tries = 0, retry = 0, ping = 0, lost = false;
let founder = null, ended = null, blocked = false, messages = [], pendingGuide = null, sent = 0, waiting = null;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const signedIn = () => document.documentElement.hasAttribute("data-signed-in");
const convId = () => { try { return sessionStorage.getItem(CONV) || ""; } catch { return ""; } };
const setConv = (id) => { try { id ? sessionStorage.setItem(CONV, id) : sessionStorage.removeItem(CONV); } catch {} };

function say(text) { announce.textContent = ""; if (text) setTimeout(() => { announce.textContent = text; }, 30); }

/* The founder's name, picture and mark, with the dot while here. */
let headStamp = 0;
let scroller = null;
/* A new message shows inside the conversation's scroll area, which
   scrolls just far enough for it; the sheet itself never moves. */
const reveal = (node) => {
  if (!scroller || !node) return;
  const want = Math.min(node.offsetTop, node.offsetTop + node.offsetHeight - scroller.clientHeight);
  if (want > scroller.scrollTop) scroller.scrollTop = want;
};
async function paintHead() {
  /* Built aside, then put in at once: two paints at nearly the same
     moment drew the name twice (December 10, 2026). */
  const stamp = ++headStamp;
  const disc = el("span", "disc help-founder__disc");
  disc.setAttribute("aria-hidden", "true");
  if (founder) {
    try { (await import("../social/person.js")).fillDisc(disc, founder.name, founder.picture, null, undefined, { patch: false }); } catch {}
  } else {
    const img = el("img", "help-founder__head");
    img.src = getComputedStyle(document.documentElement).colorScheme === "dark" ? "/assets/img/brand-mark-96-light.png" : "/assets/img/brand-mark-96.png";
    img.alt = "";
    img.width = 28;
    img.height = 28;
    disc.append(img);
  }
  const wrap = el("span", "help-founder__pic");
  const dot = el("span", "help-founder__dot");
  dot.dataset.here = founder ? "yes" : "no";
  wrap.append(disc, dot);
  const name = el("span", "help-founder__name", founder ? founder.name : "The founder");
  const mark = el("span", "help-founder__mark");
  mark.innerHTML = icon("badge-check");
  mark.setAttribute("role", "img");
  mark.setAttribute("aria-label", "Founder");
  mark.setAttribute("data-tip", "Founder");
  const where = el("span", "visually-hidden", founder ? ", online" : ", away");
  if (stamp !== headStamp) return;
  head.replaceChildren(wrap, name, mark, where);
}

const timeOf = (at) => { try { return new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); } catch { return ""; } };

/* One message: the founder's on the left, yours on the right, its time
   in a tooltip. Yours shows at once, faint until the service has it. */
function messageNode(m, pending = false) {
  const li = el("li", "help-chat__msg");
  li.dataset.by = m.by === "founder" ? "founder" : "visitor";
  if (m.id) li.dataset.m = m.id;
  if (pending) li.dataset.pending = m.cid || "";
  const who = el("span", "visually-hidden", m.by === "founder" ? `${founder ? founder.name : "The founder"}: ` : "You: ");
  li.append(who, document.createTextNode(m.body));
  const t = m.at ? timeOf(m.at) : "";
  if (t) li.setAttribute("data-tip", t);
  return li;
}

/* Append a message, or settle the faint copy of one of yours. */
function addMessage(m, cid) {
  if (m.id && log.querySelector(`[data-m="${CSS.escape(m.id)}"]`)) return;
  const faint = cid ? log.querySelector(`[data-pending="${CSS.escape(cid)}"]`) : null;
  const node = messageNode(m);
  if (faint) faint.replaceWith(node); else log.append(node);
  messages.push(m);
  reveal(node);
}

/* What shows, from the state: the box while the founder is here and the
   conversation is open; the hand-over while away; the end's line. */
function paint() {
  const open = !ended && !blocked;
  const inConv = !!convId();
  /* An open conversation keeps taking messages while the founder is
     away (the owner, December 10, 2026); a new one needs the founder. */
  form.hidden = !open || (!founder && !inConv);
  away.hidden = !!founder || blocked || inConv;
  waiting.hidden = !!founder || !inConv || !open;
  endedBox.hidden = !(ended || blocked);
  endedBox.replaceChildren();
  if (blocked) endedBox.append(el("p", "help-chat__end", "Chat is not open to you. You can still ask the guide, or use the contact form."));
  else if (ended) {
    endedBox.append(el("p", "help-chat__end", ended === "founder" ? "The founder ended this conversation." : "This conversation has ended."));
    if (founder) {
      const again = el("button", "btn btn--small", "Start a new conversation");
      again.type = "button";
      again.addEventListener("click", () => { setConv(""); ended = null; messages = []; log.replaceChildren(); paint(); connect(); input.focus(); });
      endedBox.append(again);
    }
  }
  greet.hidden = blocked || !!ended || messages.length > 0;
  if (!greet.hidden) {
    const lines = founder
      ? ["I'm online now. Write to me here, and I'll answer as soon as I can.", "You can also reach me any time through the contact form, which goes to my inbox. I read and answer every message."]
      : ["I'm away right now, but you can still reach me.", "Send your message to my inbox, and I'll answer it there. I read and answer every message."];
    greet.replaceChildren(...lines.map((t) => el("p", "help-founder__line", t)));
    if (founder) {
      const p2 = greet.lastChild;
      const a = el("a", "", "contact form");
      a.href = "/contact/?about=question";
      p2.replaceChildren("You can also reach me any time through the ", a, ", which goes to my inbox. I read and answer every message.");
    }
  }
  del.hidden = !convId() || blocked;
  note.textContent = signedIn() ? "The reply comes to your notices." : "The reply can be read only in this browser, at the private link the contact form gives you.";
}

function handOver() {
  const typed = input.value.trim();
  const lines = [];
  if (typed) lines.push(typed);
  for (const m of [...messages].reverse()) lines.push(`${m.by === "founder" ? "The founder" : "Me"}: ${m.body}`);
  let text = "";
  for (const line of lines) {
    if ((text + (text ? "\n\n" : "") + line).length > 4000) break;
    text += (text ? "\n\n" : "") + line;
  }
  try { sessionStorage.setItem(HANDOVER, text || (pendingGuide && pendingGuide[0] ? pendingGuide[0].q : "")); } catch {}
  location.href = "/contact/?about=question";
}

function onMessage(data) {
  let v;
  try { v = JSON.parse(data); } catch { return; }
  if (!v || typeof v !== "object") return;
  if (v.t === "presence" || v.t === "hello") {
    const before = !!founder;
    founder = v.founder && typeof v.founder.name === "string" ? v.founder : null;
    setFounder(founder);
    if (before !== !!founder && v.t === "presence") say(founder ? `${founder.name} is here.` : "The founder left. You can send your question to the inbox.");
  }
  if (v.t === "hello") {
    ended = v.ended || null;
    messages = Array.isArray(v.messages) ? v.messages : [];
    log.replaceChildren(...messages.map((m) => messageNode(m)));
  } else if (v.t === "msg" && v.m) {
    addMessage(v.m, typeof v.cid === "string" ? v.cid : null);
  } else if (v.t === "ended") { ended = v.by || "founder"; say(ended === "founder" ? "The founder ended this conversation." : ""); }
  else if (v.t === "blocked") { blocked = true; setConv(""); }
  else if (v.t === "deleted") { setConv(""); messages = []; log.replaceChildren(); }
  else if (v.t === "error" && v.message) {
    status.textContent = v.message;
    if (v.cid) { const faint = log.querySelector(`[data-pending="${CSS.escape(v.cid)}"]`); if (faint) faint.remove(); }
    if (v.code === "not_found") { setConv(""); messages = []; log.replaceChildren(); }
  }
  paint();
  paintHead();
}

function connect() {
  clearTimeout(retry);
  if (ws) { try { ws.onclose = null; ws.close(1000); } catch {} ws = null; }
  if (!wanted) return;
  const id = convId();
  let s;
  try { s = new WebSocket(chatSocketUrl(id)); } catch { return reconnectLater(); }
  ws = s;
  s.onopen = () => {
    if (id && !signedIn()) s.send(JSON.stringify({ t: "key", browser: browserNumber() }));
    if (lost) { say("Connected again."); lost = false; }
    tries = 0;
    clearInterval(ping);
    ping = setInterval(() => { try { s.send(JSON.stringify({ t: "ping" })); } catch {} }, 50_000);
  };
  s.onmessage = (e) => onMessage(String(e.data));
  s.onclose = (e) => {
    clearInterval(ping);
    if (ws !== s) return;
    ws = null;
    if (!wanted || e.code === 4403 || e.code === 4404 || e.code === 4000) return;
    reconnectLater();
  };
}

function reconnectLater() {
  if (!wanted) return;
  if (!lost) { lost = true; say("The connection was lost. Trying again."); }
  retry = setTimeout(connect, BACKOFF[Math.min(tries++, BACKOFF.length - 1)]);
}

async function send() {
  const body = input.value.trim();
  if (!body || sendBtn.disabled) return;
  status.textContent = "";
  if (!convId()) {
    sendBtn.disabled = true;
    log.append(messageNode({ by: "visitor", body, cid: "first" }, true));
    try {
      const r = await startChat(body, pendingGuide);
      pendingGuide = null;
      setConv(r.id);
      input.value = "";
      connect();
    } catch (e) {
      const faint = log.querySelector('[data-pending="first"]');
      if (faint) faint.remove();
      if (e && e.code === "chat_blocked") { blocked = true; paint(); }
      if (e && e.code === "founder_away") { setFounder(null); founder = null; paint(); paintHead(); }
      status.textContent = e && e.status === 0 ? "The founder could not be reached. Check your connection, then try again." : (e && e.message) || "That did not send. Try again in a minute.";
    } finally { sendBtn.disabled = false; }
    return;
  }
  if (!ws || ws.readyState !== WebSocket.OPEN) { status.textContent = "Not connected yet. Try again in a moment."; return; }
  const cid = "c" + (++sent) + Date.now().toString(36);
  log.append(messageNode({ by: "visitor", body, cid }, true));
  reveal(log.lastElementChild);
  ws.send(JSON.stringify({ t: "say", body, cid }));
  input.value = "";
}

async function removeConversation() {
  const id = convId();
  if (!id) return;
  try {
    await deleteChat(id);
  } catch (e) {
    if (!(e && e.status === 404)) { status.textContent = (e && e.message) || "That did not delete. Try again in a minute."; return; }
  }
  setConv("");
  messages = [];
  ended = null;
  log.replaceChildren();
  say("Conversation deleted.");
  paint();
  connect();
}

function build(panel) {
  root = el("div", "help-chat");
  head = el("p", "help-founder");
  /* A word from the founder, in the owner's own voice (December 12,
     2026: "make this more personal from me"), saying whether I am here
     and that the inbox always reaches me. */
  greet = el("div", "help-founder__greet");
  log = el("ol", "help-chat__log");
  log.setAttribute("aria-label", "Conversation with the founder");
  log.setAttribute("aria-live", "polite");
  log.setAttribute("aria-relevant", "additions");
  status = el("p", "help-panel__status");
  status.setAttribute("role", "status");
  announce = el("p", "visually-hidden");
  announce.setAttribute("aria-live", "polite");

  form = el("form", "help-panel__form");
  const label = el("label", "visually-hidden", "Message to the founder");
  label.htmlFor = "help-chat-input";
  input = el("textarea", "help-panel__input");
  input.id = "help-chat-input";
  input.rows = 1;
  input.maxLength = 1000;
  input.autocomplete = "off";
  input.placeholder = "Write a message";
  sendBtn = el("button", "btn btn--primary", "Send");
  sendBtn.type = "submit";
  form.append(label, input, sendBtn);
  form.addEventListener("submit", (e) => { e.preventDefault(); send(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
  });

  waiting = el("p", "help-panel__note help-chat__waiting", "Messages wait here until the founder is back.");
  away = el("div", "help-chat__away");
  const hand = el("button", "btn btn--small", "Send to the founder's inbox");
  hand.type = "button";
  hand.addEventListener("click", handOver);
  note = el("p", "help-panel__note");
  away.append(hand, note);

  endedBox = el("div", "help-chat__ended");
  del = el("button", "help-chat__delete", "Delete this conversation");
  del.type = "button";
  del.addEventListener("click", removeConversation);

  /* As the Guide tab (help/panel.js): the conversation scrolls, and the
     box, or the way to the inbox, stays pinned at the sheet's foot. */
  scroller = el("div", "help-panel__scroll");
  scroller.append(head, greet, log, endedBox, status, del, announce);
  const foot = el("div", "help-panel__foot");
  foot.append(waiting, form, away);
  root.append(scroller, foot);
  panel.append(root);
}

/* The tab opened: draw it, and connect. `guide` is the guide's turns
   the person chose to bring; `draft`, words to put in the box. */
export function openFounderTab(panel, { guide = null, draft = "" } = {}) {
  if (!root) {
    build(panel);
    onFounder((f) => { founder = f; paint(); paintHead(); });
  }
  founder = currentFounder();
  if (guide && guide.length) pendingGuide = guide;
  if (draft && !input.value) input.value = draft;
  paint();
  paintHead();
  wanted = true;
  if (!ws) connect();
  if (!form.hidden) input.focus();
}

/* The panel closed, or the Guide tab chosen: no live connection. */
export function closeFounderTab() {
  wanted = false;
  clearTimeout(retry);
  clearInterval(ping);
  if (ws) { try { ws.onclose = null; ws.close(1000); } catch {} ws = null; }
}
