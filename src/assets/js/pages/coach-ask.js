/* Ask the coach (release 433; plans/coach.md, section 5): the field at the
   foot of the Coach page, in the build with accounts only (src/coach.njk
   loads this file only then). Every word of it is drawn here, so the
   switch (Settings, Privacy, "Ask the coach"; preference askCoach) takes
   all of it off the page, and the account service is never asked.

   - Shown only when the Coach has findings (10 runs) and the switch is on.
     No account is needed to ask.
   - The first Ask in a browser opens "What is sent": exactly the summary
     that would go, and two buttons. Agreement is kept in the profile
     (askCoachAgreed). "What is sent" stays beside the field and opens the
     same window.
   - The conversation lives in this tab (sessionStorage gt:coach:chat); the
     last four turns go with a question.
   - Everything the service sends is drawn as text. Practice buttons are
     built here from the engine's own table; a source is a link only if it
     is a path on this site. An answer with a number the summary did not
     hold is not shown: the device coach's words are, with one line saying
     why.

   engine/coach/ask.js holds every rule that can be tested without a page. */

import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { icon } from "../util/icons.js";
import { askCoach } from "../net/coach-api.js";
import { askSummary, sentRows, checkNumbers, practiceLinks, localPath, unverified, lastTurns, readTurns, UNCHECKED, MAX_QUESTION } from "../engine/coach/ask.js";
import { PRACTICE_IDS } from "../engine/coach/kinds.js";

const CHAT = "gt:coach:chat";
const DRAFT = "gt:coach:draft";
const KEEP = 12;

const WORDS = {
  title: "Ask the coach",
  label: "Your question",
  placeholder: "Ask about your typing",
  ask: "Ask",
  note: "A summary of your stats goes with your question.",
  sent: "What is sent",
  sentTitle: "What is sent",
  never: "Never sent: the words of any run, your texts, your keystrokes, dates and times, your codename or your name.",
  agree: "Ask with my summary",
  notNow: "Not now",
  close: "Close",
  working: "Asking the coach.",
  offline: "The coach could not be reached, so check your connection and try again, since your findings and your plan do not need its answers.",
  failed: "The coach could not answer. Try again in a minute, since your findings and your plan do not need its answers.",
  sources: "Sources",
};

let dialog = null, section = null, log = null, form = null, input = null, button = null, status = null, note = null;
let busy = false;
let pending = null;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

const turnsNow = () => { try { return readTurns(sessionStorage.getItem(CHAT) || "[]"); } catch { return []; } };
const keepTurns = (turns) => { try { sessionStorage.setItem(CHAT, JSON.stringify(turns.slice(-KEEP))); } catch {} };

const prefs = () => ((getActive() || {}).preferences) || {};
const switchOn = () => prefs().askCoach !== false;
const agreed = () => prefs().askCoachAgreed === true;
const state = () => window.gtCoach || null;
const showing = (s) => !!(s && s.r && s.r.enough && s.r.findings && s.r.findings.length);

/* ── The conversation ──────────────────────────────────────────────── */

/* Short paragraphs: a line break starts one, and a long block is cut after
   every second sentence. */
function paragraphs(text) {
  const blocks = String(text || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const out = [];
  for (const b of blocks) {
    const sentences = b.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [b];
    if (sentences.length <= 2) { out.push(b); continue; }
    for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join("").trim());
  }
  return out;
}

function turnNode(turn, s) {
  const li = el("li", "coach-ask__turn");
  li.append(el("p", "coach-ask__q", turn.q));
  if (turn.unchecked) {
    li.append(el("p", "coach-ask__a coach-ask__unchecked", UNCHECKED));
    const f = unverified(s && s.r);
    if (f) {
      li.append(el("p", "coach-ask__a coach-ask__finding", f.title));
      if (f.sub) li.append(el("p", "coach-ask__a coach-ask__sub", f.sub));
      if (f.go && localPath(f.go.href)) {
        const a = el("a", "btn", f.go.label);
        a.href = f.go.href;
        const row = el("div", "coach-ask__do");
        row.append(a);
        li.append(row);
      }
    }
    return li;
  }
  for (const p of paragraphs(turn.a)) li.append(el("p", "coach-ask__a", p));
  let links = [];
  try { links = s && s.view ? practiceLinks(turn.practice.filter((id) => PRACTICE_IDS.includes(id)), s.view, { now: Date.now(), layout: s.view.settings && s.view.settings.layout, unit: s.unit }) : []; } catch { links = []; }
  if (links.length) {
    const row = el("div", "coach-ask__do");
    for (const l of links) {
      const a = el("a", "btn", l.label);
      a.href = l.href;
      row.append(a);
    }
    li.append(row);
  }
  const sources = turn.sources.filter((x) => localPath(x.url));
  if (sources.length) {
    const ul = el("ul", "coach-ask__sources");
    ul.setAttribute("aria-label", WORDS.sources);
    for (const x of sources) {
      const a = el("a", null, x.heading ? `${x.title}: ${x.heading}` : x.title);
      a.href = x.url;
      const item = el("li");
      item.append(a);
      ul.append(item);
    }
    li.append(ul);
  }
  return li;
}

function paintLog() {
  if (!log) return;
  const s = state();
  log.replaceChildren(...turnsNow().map((t) => turnNode(t, s)));
  log.hidden = !log.children.length;
}

function say(text) { if (status) { status.textContent = text; status.hidden = !text; } }

/* The service cannot answer now: the field gives way to its one line. */
function giveWay(text) {
  if (form) form.hidden = true;
  say(text);
}

async function send(q) {
  const s = state();
  if (busy || !showing(s)) return;
  if (navigator.onLine === false) { say(WORDS.offline); return; }
  const summary = askSummary(s.view, s.r, { now: Date.now(), unit: s.unit });
  if (!summary) return;
  busy = true;
  button.disabled = true;
  say(WORDS.working);
  const turns = turnsNow();
  let reply;
  try {
    reply = await askCoach(q, lastTurns(turns), summary);
  } catch (e) {
    busy = false;
    button.disabled = false;
    if (e && e.status === 0) { say(WORDS.offline); return; }
    const msg = (e && typeof e.message === "string" && e.message) || WORDS.failed;
    if (e && e.code === "coach_unavailable") { giveWay(msg); return; }
    say(msg);
    return;
  }
  busy = false;
  button.disabled = false;
  const answer = reply && typeof reply.answer === "string" ? reply.answer.trim() : "";
  if (!answer) { say(WORDS.failed); return; }
  const practice = Array.isArray(reply.practice) ? reply.practice.filter((id) => typeof id === "string" && PRACTICE_IDS.includes(id)).slice(0, 3) : [];
  const sources = Array.isArray(reply.sources) ? reply.sources.filter((x) => x && localPath(x.url)).slice(0, 3).map((x) => ({ url: x.url, title: String(x.title || ""), heading: String(x.heading || "") })) : [];
  const ok = checkNumbers(answer, summary, q).ok;
  const turn = ok ? { q, a: answer, practice, sources, unchecked: false } : { q, a: "", practice: [], sources: [], unchecked: true };
  keepTurns([...turns, turn]);
  input.value = "";
  say("");
  paintLog();
  const last = log.lastElementChild;
  if (last) last.scrollIntoView({ block: "nearest" });
}

/* ── What is sent ──────────────────────────────────────────────────── */

function fillWindow() {
  const s = state();
  const body = dialog.querySelector(".dialog__body");
  const summary = showing(s) ? askSummary(s.view, s.r, { now: Date.now(), unit: s.unit }) : null;
  const ul = el("ul", "coach-sent");
  ul.setAttribute("aria-label", WORDS.sentTitle);
  for (const r of summary ? sentRows(summary) : []) {
    const li = el("li");
    li.dataset.field = r.field;
    li.append(el("span", "coach-sent__label", r.label), el("span", "coach-sent__value", r.value));
    ul.append(li);
  }
  const pair = el("div", "ap-pair ap-pair--wrap");
  if (agreed()) {
    const b = el("button", "btn btn--primary", WORDS.close);
    b.type = "button";
    b.dataset.closes = "";
    pair.append(b);
  } else {
    const no = el("button", "btn", WORDS.notNow);
    no.type = "button";
    no.dataset.closes = "";
    no.dataset.coachNot = "";
    const yes = el("button", "btn btn--primary", WORDS.agree);
    yes.type = "button";
    yes.dataset.coachAgree = "";
    pair.append(no, yes);
  }
  body.replaceChildren(ul, el("p", "coach-sent__never", WORDS.never), pair);
}

function buildWindow() {
  dialog = el("dialog", "dialog ap-sheet");
  dialog.id = "coach-sent";
  dialog.setAttribute("aria-labelledby", "coach-sent-title");
  const head = el("div", "dialog__head");
  const title = el("h2", "dialog__title", WORDS.sentTitle);
  title.id = "coach-sent-title";
  const close = el("button", "dialog__close");
  close.type = "button";
  close.setAttribute("aria-label", WORDS.close);
  close.dataset.closes = "";
  close.dataset.coachNot = "";
  close.innerHTML = icon("x");
  head.append(title, close);
  dialog.append(head, el("div", "dialog__body coach-sent-body"));
  document.body.append(dialog);
  dialog.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    if (t.closest("[data-coach-agree]")) {
      const q = pending;
      pending = null;
      writePreference("askCoachAgreed", true, { quiet: true });
      dialog.close();
      if (q) send(q);
    }
  });
  /* Any other way out of the window is "Not now": nothing is sent. */
  dialog.addEventListener("close", () => { pending = null; });
}

/* ── The section ───────────────────────────────────────────────────── */

function build() {
  const host = document.querySelector("[data-coach-findings]");
  if (!host) return false;
  section = el("section", "glist__group");
  section.id = "ask";
  section.setAttribute("aria-labelledby", "ask-title");
  const h = el("h2", "glist__title", WORDS.title);
  h.id = "ask-title";
  const body = el("div", "coach-ask");
  log = el("ol", "coach-ask__log");
  log.hidden = true;
  form = el("form", "coach-ask__form");
  form.noValidate = true;
  const label = el("label", "visually-hidden", WORDS.label);
  label.htmlFor = "coach-q";
  input = el("textarea", "coach-ask__input");
  input.id = "coach-q";
  input.rows = 1;
  input.maxLength = MAX_QUESTION;
  input.placeholder = WORDS.placeholder;
  button = el("button", "btn btn--primary", WORDS.ask);
  button.type = "submit";
  form.append(label, input, button);
  status = el("p", "coach-ask__status");
  status.setAttribute("role", "status");
  status.hidden = true;
  note = el("p", "coach-ask__note", WORDS.note);
  const link = el("a", "coach-ask__sent", WORDS.sent);
  link.href = "#coach-sent";
  link.dataset.opens = "coach-sent";
  note.append(" ", link);
  body.append(log, form, status, note);
  section.append(h, body);
  host.append(section);
  if (!dialog) buildWindow();

  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 128) + "px"; });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.replace(/\s+/g, " ").trim();
    if (!q) { say("Write a question first."); return; }
    if (busy) return;
    if (!agreed()) {
      pending = q;
      fillWindow();
      dialog.showModal();
      return;
    }
    send(q);
  });
  /* A question the guide handed over (help/coach-handover.js). */
  try {
    const draft = sessionStorage.getItem(DRAFT);
    if (draft) { input.value = draft.slice(0, MAX_QUESTION); sessionStorage.removeItem(DRAFT); }
  } catch {}
  paintLog();
  return true;
}

/* Take the section and its window off the page: no word of them stays. */
function remove() {
  if (section) section.remove();
  if (dialog) dialog.remove();
  section = dialog = log = form = input = button = status = note = null;
  pending = null;
}

function sync() {
  const should = switchOn() && showing(state());
  if (!should) { if (section) remove(); return; }
  if (!section && !build()) return;
  paintLog();
  if (location.hash === "#ask" && !sync.scrolled) {
    sync.scrolled = true;
    section.scrollIntoView({ block: "start" });
    input.focus({ preventScroll: true });
  }
}

/* "What is sent" shows the summary as it is when the window opens. */
document.addEventListener("click", (e) => {
  const t = e.target instanceof Element ? e.target : null;
  if (dialog && t && t.closest("[data-opens='coach-sent']")) fillWindow();
}, true);
document.addEventListener("gt:coach-painted", sync);
for (const ev of ["gt:profiles-saved", "storage"]) window.addEventListener(ev, () => { if (!busy) sync(); });
sync();
