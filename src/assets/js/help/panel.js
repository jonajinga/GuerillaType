/* Ask the guide (plans/live-help.md, L1): the panel, loaded on the
   button's first press (help/switch.js).

   It is the site's dialog (components/dialog.css), opened with
   showModal(): focus moves in, to the question box; Escape closes it;
   focus returns to the button. On a computer it opens above the button;
   under 640 px it is the sheet. components/help.css holds its look.

   A question goes to the account service (net/help-api.js), which
   answers from the site's own pages. An answer shows its sources as
   links, built by the service from its own table of pages. When the
   guide cannot answer, the panel offers to send the question to the
   founder, through the contact form's question topic.

   This tab keeps its conversation in sessionStorage gt:help:chat, from
   the first question on, so the panel shows it again on the next page;
   the last four turns go with each question. Nothing else is kept.

   L2 (plans/live-help.md): two tabs, Guide and Founder, on one line.
   The Founder tab (help/chat.js, loaded when it first opens) talks with
   the founder while the founder is here, and otherwise sends the
   question to the founder's inbox. When the guide cannot answer and the
   founder is here, the hand-over opens the Founder tab with the
   question, and the guide's turns go along with it. */
import { askGuide } from "../net/help-api.js";
import { icon } from "../util/icons.js";
import { FAQ } from "./faq.js";
import { currentFounder, panelOpened, panelClosed, guideReady } from "./presence.js";
import { aboutOwnStats } from "./coach-handover.js";
import { getActive } from "../profiles.js";

const CHAT = "gt:help:chat";
const HANDOVER = "gt:help:handover";
const KEEP = 20;
const SEND = 4;

let dialog = null, opener = null, log = null, status = null, input = null, ask = null, hooks = {};
let tabs = {}, panes = {}, chat = null, faq = null, mic = null, hearing = null;
let busy = false;
let scroller = null;

/* Shows a new turn inside its scroll area, and moves nothing else: the
   area scrolls just far enough for the turn's end, never past its start. */
function revealIn(area, node) {
  if (!area || !node) return;
  const want = Math.min(node.offsetTop, node.offsetTop + node.offsetHeight - area.clientHeight);
  if (want > area.scrollTop) area.scrollTop = want;
}

/* The phone's keyboard: the sheet's top edge stays where it is and its
   foot rises to the keyboard's top, so the question box is never
   covered and the browser has no reason to push the sheet. The keyboard
   is what the visual viewport lost at the bottom of the window. */
function fitKeyboard() {
  if (!dialog) return;
  const vv = window.visualViewport;
  if (!vv || !dialog.open || !window.matchMedia("(max-width: 639.98px)").matches) {
    dialog.style.removeProperty("--help-kb");
    dialog.style.removeProperty("--help-vv");
    return;
  }
  const kb = Math.max(0, Math.round(window.innerHeight - vv.offsetTop - vv.height));
  dialog.style.setProperty("--help-kb", `${kb}px`);
  dialog.style.setProperty("--help-vv", `${Math.round(vv.height)}px`);
}
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", fitKeyboard);
  window.visualViewport.addEventListener("scroll", fitKeyboard);
}

const readChat = () => { try { const v = JSON.parse(sessionStorage.getItem(CHAT) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const writeChat = (turns) => { try { sessionStorage.setItem(CHAT, JSON.stringify(turns.slice(-KEEP))); } catch {} };

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* Only addresses on this site, from the service's own table, become
   links: a path that starts with one slash. */
const safePath = (u) => typeof u === "string" && /^\/(?!\/)[^\s]*$/.test(u);

function handOver(turn) {
  const q = turn.q || (input && input.value.trim()) || "";
  /* The founder is here: talk now, with the guide's turns brought along. */
  if (currentFounder()) {
    const turns = readChat().filter((t) => t.q).slice(-4).map((t) => ({ q: t.q, a: t.found ? t.a : "" }));
    showTab("founder", { guide: turns, draft: q });
    return;
  }
  const text = turn.found && turn.a ? `${q}\n\nThe guide answered: ${turn.a}` : q;
  try { sessionStorage.setItem(HANDOVER, text.slice(0, 4000)); } catch {}
  location.href = "/contact/?about=question";
}

/* Read an answer aloud (the owner, December 10, 2026), with the voice
   the device itself has (speechSynthesis): nothing leaves the device.
   Pressed again, or the panel closed, it stops. */
let speaking = null;
function stopSpeaking() {
  try { window.speechSynthesis.cancel(); } catch {}
  if (speaking) { speaking.setAttribute("aria-pressed", "false"); speaking = null; }
}
function speakButton(text) {
  if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") return null;
  const b = el("button", "help-panel__speak");
  b.type = "button";
  b.innerHTML = icon("volume-2");
  b.setAttribute("aria-label", "Read the answer aloud");
  b.setAttribute("aria-pressed", "false");
  b.setAttribute("data-tip", "Read aloud");
  b.addEventListener("click", () => {
    const was = speaking === b;
    stopSpeaking();
    if (was) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.onend = u.onerror = () => { if (speaking === b) { b.setAttribute("aria-pressed", "false"); speaking = null; } };
    speaking = b;
    b.setAttribute("aria-pressed", "true");
    window.speechSynthesis.speak(u);
  });
  return b;
}

function stopHearing() {
  if (hearing) { try { hearing.abort(); } catch {} hearing = null; }
  if (mic) mic.setAttribute("aria-pressed", "false");
}
function micButton() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (typeof SR !== "function") return null;
  const b = el("button", "help-panel__mic");
  b.type = "button";
  b.innerHTML = icon("mic");
  b.setAttribute("aria-label", "Speak your question");
  b.setAttribute("aria-pressed", "false");
  b.setAttribute("data-tip", "Speak");
  b.addEventListener("click", () => {
    if (hearing) { stopHearing(); input.focus(); return; }
    let r;
    try { r = new SR(); } catch { status.textContent = "Speaking did not work here. Type your question instead."; return; }
    r.lang = document.documentElement.lang || "en-US";
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.continuous = false;
    const before = input.value.trim();
    r.onresult = (e) => {
      let words = "";
      for (let i = 0; i < e.results.length; i++) words += e.results[i][0].transcript;
      input.value = (before ? before + " " : "") + words.trim();
    };
    r.onerror = (e) => {
      const why = e && e.error;
      status.textContent = why === "not-allowed" || why === "service-not-allowed"
        ? "The microphone is off for this site. Allow it in your browser, or type your question."
        : why === "no-speech" ? "Nothing was heard. Press the microphone and speak again."
        : why === "aborted" ? "" : "Speaking did not work. Type your question instead.";
    };
    r.onend = () => {
      if (status.textContent === "Listening.") status.textContent = "";
      if (hearing === r) { hearing = null; b.setAttribute("aria-pressed", "false"); input.focus(); }
    };
    status.textContent = "Listening.";
    hearing = r;
    b.setAttribute("aria-pressed", "true");
    try { r.start(); } catch { stopHearing(); status.textContent = "Speaking did not work. Type your question instead."; }
  });
  return b;
}

/* A question folds its answer away (the owner, December 13, 2026:
   "Users should be able to collapse these questions/answers after they
   read them"). The question is a button; the answer, its read-aloud
   button and its links sit in the part it opens and closes. The newest
   answer is open and the earlier ones fold, so the list stays short.
   On a computer the sheet is as tall as what it holds, so the scroll
   area keeps the height it has reached: folding moves nothing below. */
let folds = 0;
function holdHeight() {
  if (!scroller || !window.matchMedia("(min-width:640px)").matches) return;
  scroller.style.minHeight = `${scroller.offsetHeight}px`;
}
function setFold(li, open) {
  const b = li.querySelector(".help-panel__fold");
  const part = li.querySelector(".help-panel__part");
  if (!b || !part) return;
  if (!open && speaking && part.contains(speaking)) stopSpeaking();
  b.setAttribute("aria-expanded", open ? "true" : "false");
  part.hidden = !open;
}
function openOnly(li) {
  holdHeight();
  for (const other of log.children) setFold(other, other === li);
}

function turnNode(turn) {
  const li = el("li", "help-panel__turn");
  /* With no question (the guide is not ready) there is nothing to fold. */
  let part = li;
  if (turn.q) {
    const b = el("button", "help-panel__fold");
    b.type = "button";
    part = el("div", "help-panel__part");
    part.id = `help-part-${++folds}`;
    b.setAttribute("aria-expanded", "true");
    b.setAttribute("aria-controls", part.id);
    b.append(el("span", "help-panel__q", turn.q));
    b.insertAdjacentHTML("beforeend", icon("chevron-down"));
    b.addEventListener("click", () => { holdHeight(); setFold(li, b.getAttribute("aria-expanded") !== "true"); });
    li.append(b, part);
  }
  if (turn.found && turn.a) {
    part.append(el("p", "help-panel__a", turn.a));
    const speak = speakButton(turn.a);
    if (speak) part.append(speak);
  }
  else if (turn.found) part.append(el("p", "help-panel__a", "These pages may answer it."));
  else part.append(el("p", "help-panel__a", turn.error || "The guide could not find this on the site."));
  const sources = (turn.sources || []).filter((s) => s && safePath(s.url));
  if (sources.length) {
    const ul = el("ul", "help-panel__sources");
    ul.setAttribute("aria-label", "Sources");
    for (const s of sources) {
      const a = el("a", null, s.heading ? `${s.title}: ${s.heading}` : s.title);
      a.href = s.url;
      const item = el("li");
      item.append(a);
      ul.append(item);
    }
    part.append(ul);
  }
  /* A question about your own stats goes to the coach, which answers it from
     them; the guide never sees them (help/coach-handover.js). Not while the
     coach's switch is off. */
  const prefs = (getActive() || {}).preferences || {};
  /* A common question has its answer already, so it is not handed on. */
  /* And not while Ask the coach is put away (src/_data/site.js, coach): the page says so with <meta name="gt-coach-ask">. */
  const coachAsk = !!document.querySelector('meta[name="gt-coach-ask"]');
  if (coachAsk && turn.q && !turn.common && aboutOwnStats(turn.q) && prefs.askCoach !== false) {
    part.append(el("p", "help-panel__note", "The coach answers that from your stats."));
    const ul = el("ul", "help-panel__sources");
    const a = el("a", null, "Ask the coach");
    a.href = "/coach/#ask";
    a.addEventListener("click", () => { try { sessionStorage.setItem("gt:coach:draft", turn.q.slice(0, 500)); } catch {} });
    const item = el("li");
    item.append(a);
    ul.append(item);
    part.append(ul);
  }
  if (!turn.found) {
    const b = el("button", "btn btn--small help-panel__hand", "Ask the founder");
    b.type = "button";
    b.addEventListener("click", () => handOver(turn));
    part.append(b);
  }
  return li;
}

function build() {
  dialog = el("dialog", "dialog help-panel");
  dialog.id = "help-panel";
  dialog.setAttribute("aria-labelledby", "help-panel-title");
  dialog.setAttribute("data-help-skip", "");

  const head = el("div", "dialog__head");
  const title = el("h2", "visually-hidden", "Ask the guide or talk with the founder");
  title.id = "help-panel-title";
  const bar = el("div", "seg help-panel__tabs");
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", "Ask");
  for (const [id, name] of [["guide", "Guide"], ["founder", "Founder"]]) {
    const t = el("button", "seg__opt help-panel__tab", name);
    t.type = "button";
    t.id = `help-tab-${id}`;
    t.setAttribute("role", "tab");
    t.setAttribute("aria-controls", `help-pane-${id}`);
    t.setAttribute("aria-selected", id === "guide" ? "true" : "false");
    t.tabIndex = id === "guide" ? 0 : -1;
    t.addEventListener("click", () => showTab(id));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const other = id === "guide" ? "founder" : "guide";
      showTab(other);
      tabs[other].focus();
    });
    tabs[id] = t;
    bar.append(t);
  }
  const close = el("button", "dialog__close");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.innerHTML = icon("x");
  close.addEventListener("click", () => dialog.close());
  head.append(title, bar, close);

  const body = el("div", "dialog__body");
  for (const id of ["guide", "founder"]) {
    const pane = el("div", "help-panel__pane");
    pane.id = `help-pane-${id}`;
    pane.setAttribute("role", "tabpanel");
    pane.setAttribute("aria-labelledby", `help-tab-${id}`);
    pane.hidden = id !== "guide";
    panes[id] = pane;
  }
  log = el("ol", "help-panel__log");
  log.setAttribute("aria-label", "Questions and answers");
  log.setAttribute("aria-live", "polite");
  log.setAttribute("aria-relevant", "additions");
  status = el("p", "help-panel__status");
  status.setAttribute("role", "status");

  const form = el("form", "help-panel__form");
  const label = el("label", "visually-hidden", "Your question");
  label.htmlFor = "help-panel-q";
  input = el("textarea", "help-panel__input");
  input.id = "help-panel-q";
  input.rows = 1;
  input.maxLength = 500;
  input.autocomplete = "off";
  input.placeholder = "Ask a question";
  /* Speak a question (the owner, December 10, 2026): the browser's own
     speech recognition, which sends the recording to the browser maker's
     service, as the privacy page says. Shown only where the browser has
     it; nothing is heard until it is pressed, and it stops on its own
     when you pause, when pressed again, or when the panel closes. The
     words go in the box, and Ask sends them. */
  mic = micButton();
  ask = el("button", "btn btn--primary", "Ask");
  ask.type = "submit";
  form.append(label, input, ...(mic ? [mic] : []), ask);
  form.addEventListener("submit", (e) => { e.preventDefault(); send(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
  });

  const note = el("p", "help-panel__note", "Answers come from this site's own pages.");
  /* Common questions (help/faq.js), until the first question is asked. */
  faq = el("ul", "help-panel__faq");
  faq.setAttribute("aria-label", "Common questions");
  for (const f of FAQ) {
    const b = el("button", "help-panel__faq-q", f.q);
    b.type = "button";
    b.addEventListener("click", () => answerCommon(f));
    const item = el("li");
    item.append(b);
    faq.append(item);
  }
  /* Read the guide (the owner, December 11, 2026: "There's no simple way
     to read the guide"): one row at the top of the tab, which opens the
     guide's front page. It stays when the common questions go, so the
     way to reading is always one press. */
  const read = el("a", "help-panel__read");
  read.href = "/guide/";
  read.append(el("span", null, "Read the guide"));
  read.insertAdjacentHTML("beforeend", icon("chevron-right"));
  /* Held still (the owner, December 12, 2026: "Too much shifting"): on
     a phone the sheet keeps one height for both tabs, the rows scroll
     inside it, and the question box stays pinned at its foot, above the
     phone's keyboard (fitKeyboard). An answer grows downward inside the
     scroll area. */
  scroller = el("div", "help-panel__scroll");
  scroller.append(read, faq, log, status);
  const foot = el("div", "help-panel__foot");
  foot.append(form, note);
  panes.guide.append(scroller, foot);
  body.append(panes.guide, panes.founder);
  dialog.append(head, body);
  dialog.addEventListener("close", () => {
    if (chat) chat.closeFounderTab();
    stopSpeaking();
    stopHearing();
    panelClosed();
    if (opener) { opener.setAttribute("aria-expanded", "false"); opener.focus(); }
  });
  document.body.append(dialog);
  for (const t of readChat()) log.append(turnNode(t));
  if (log.lastElementChild) for (const li of log.children) setFold(li, li === log.lastElementChild);
  faq.hidden = readChat().some((t) => !t.common);
}

/* A common question (help/faq.js) answers at once, from the page itself:
   its question and its fixed answer join the questions and answers like
   any other, with the article's link under them, and no request is made.
   The list stays where it is, so nothing above the answer moves; it goes
   only when a question is typed. A question pressed again shows the
   answer it already has. */
function answerCommon(f) {
  const turns = readChat();
  let at = turns.findIndex((t) => t.common && t.q === f.q);
  if (at < 0) {
    const turn = { q: f.q, a: f.a, found: true, common: true, sources: [{ url: f.url, title: f.title, heading: f.heading || "" }] };
    writeChat([...turns, turn]);
    log.append(turnNode(turn));
    at = log.children.length - 1;
  } else {
    /* The kept list may have dropped older turns: find it among what is shown. */
    at = [...log.children].findIndex((li) => { const q = li.querySelector(".help-panel__q"); return q && q.textContent === f.q; });
  }
  status.textContent = "";
  const node = log.children[at] || log.lastElementChild;
  if (node) { openOnly(node); revealIn(scroller, node); }
}

async function send() {
  const q = input.value.replace(/\s+/g, " ").trim();
  if (!q || busy) return;
  if (navigator.onLine === false) { status.textContent = "You are offline. The guide needs a connection."; return; }
  busy = true;
  ask.disabled = true;
  status.textContent = "Finding an answer.";
  const turns = readChat();
  const history = turns.filter((t) => t.found && t.a).slice(-SEND).map((t) => ({ q: t.q, a: t.a }));
  let turn;
  try {
    const r = await askGuide(q, history);
    turn = { q, a: r.answer || "", found: !!r.found, sources: Array.isArray(r.sources) ? r.sources : [] };
    input.value = "";
  } catch (e) {
    const msg = e && e.status === 0 ? "The guide could not be reached. Check your connection, then try again."
      : (e && e.message) || "The guide could not answer. Try again in a minute.";
    turn = { q, a: "", found: false, sources: [], error: msg };
    if (e && (e.code === "bad_question")) { status.textContent = msg; busy = false; ask.disabled = false; return; }
  }
  status.textContent = "";
  if (!turn.error) writeChat([...turns, turn]);
  log.append(turnNode(turn));
  faq.hidden = true;
  openOnly(log.lastElementChild);
  revealIn(scroller, log.lastElementChild);
  busy = false;
  ask.disabled = false;
}

/* Whether the guide can answer, asked once a tab when the panel first
   opens. Not ready: the panel says so and offers the contact form; the button
   stays, for the Founder tab (the owner, December 10, 2026). Offline or unreachable:
   nothing is kept, and a question says what happened. */
let asked = false;
async function checkReady() {
  await panelOpened();
  if (asked) return;
  if (!guideReady()) {
    asked = true;
    log.append(turnNode({ q: "", a: "", found: false, sources: [], error: "The guide is not ready yet. Send your question to the founder instead." }));
    input.disabled = true;
    ask.disabled = true;
  }
}

/* One tab or the other. The Founder tab's script loads when it first
   opens, and its live connection runs only while it shows. */
async function showTab(id, opts = {}) {
  for (const k of ["guide", "founder"]) {
    const on = k === id;
    tabs[k].setAttribute("aria-selected", on ? "true" : "false");
    tabs[k].tabIndex = on ? 0 : -1;
    panes[k].hidden = !on;
  }
  if (id === "founder") {
    try {
      chat = chat || await import("./chat.js");
      chat.openFounderTab(panes.founder, opts);
    } catch {
      panes.founder.textContent = "The founder's tab could not load. Check your connection, then try again.";
    }
  } else {
    if (chat) chat.closeFounderTab();
    input.focus();
  }
}

export function openHelpPanel(button, h = {}) {
  hooks = h;
  opener = button;
  if (!dialog) build();
  if (dialog.open) return;
  button.setAttribute("aria-expanded", "true");
  dialog.showModal();
  fitKeyboard();
  if (h.tab === "founder" || !panes.founder.hidden) showTab("founder");
  else {
    /* Words from Search's "Ask the guide" (search.js): put in the field,
       never sent; the person reads them and presses Ask. */
    if (typeof h.question === "string" && h.question && !input.value) input.value = h.question.slice(0, 500);
    input.focus();
  }
  checkReady();
}
