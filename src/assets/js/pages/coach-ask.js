/* Ask the coach (release 433; plans/coach.md, section 5): the field at the
   foot of the Coach page, in the build with accounts only (src/coach.njk
   loads this file only then). Every word of it is drawn here, so the
   switch (Settings, Privacy, "Ask the coach"; preference askCoach) takes
   all of it off the page, and the account service is never asked.

   - Shown only when the Coach has findings (10 runs) and the switch is on.
     No account is needed to ask.
   - Ask sends at once, with the summary. One line under the field says so,
     and its information button opens "What is sent": exactly the summary
     that goes, as an information sheet (the owner, December 12, 2026: "dont
     have users see this full text when they first use coach, just put it
     in an i modal"). Nothing is asked before the first send and nothing is
     remembered about it; askCoachAgreed, which release 433 wrote, is no
     longer read or written.
   - The conversation lives in this tab (sessionStorage gt:coach:chat); the
     last four turns go with a question.
   - Everything the service sends is drawn as text. Practice buttons are
     built here from the engine's own table; a source is a link only if it
     is a path on this site. An answer with a number the summary did not
     hold is not shown: the device coach's words are, with one line saying
     why.
   - An answer is an opening, one paragraph, and up to three numbered
     steps, each with at most one button: a practice button (from the
     engine's own table) or a challenge button (its real name and its own
     address, from the site's list of challenges). Nothing the service
     sends is cut, cut into sentences or set as markup: it is set as text,
     and a line break is the only thing that starts a paragraph.

   engine/coach/ask.js holds every rule that can be tested without a page. */

import { getActive } from "../profiles.js";
import { icon } from "../util/icons.js";
import { askCoach } from "../net/coach-api.js";
import { askSummary, sentRows, checkNumbers, practiceLinks, localPath, unverified, lastTurns, readTurns, readReply, answerLines, turnParts, sameWords, challengeButton, challengeFigures, UNCHECKED, MAX_QUESTION } from "../engine/coach/ask.js";

const CHAT = "gt:coach:chat";
const DRAFT = "gt:coach:draft";
const KEEP = 12;

const WORDS = {
  title: "Ask the coach",
  label: "Your question",
  placeholder: "Ask about your typing",
  ask: "Ask",
  note: "Asking sends your question and a summary of your stats.",
  sent: "What is sent",
  sentTitle: "What is sent",
  never: "Never sent: the words of any run, your texts, your keystrokes, dates and times, your codename or your name.",
  more: "More in the guide",
  close: "Close",
  working: "Asking the coach.",
  offline: "The coach could not be reached, so check your connection and try again, since your findings and your plan do not need its answers.",
  failed: "The coach could not answer. Try again in a minute, since your findings and your plan do not need its answers.",
  sources: "Sources",
};

let dialog = null, section = null, log = null, form = null, input = null, button = null, status = null, note = null;
let busy = false;
/* The site's challenges (/data/challenges.json), fetched the first time an
   answer names one. null until then; [] when they could not be read. */
let challenges = null, challengesLoad = null;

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
const state = () => window.gtCoach || null;
const showing = (s) => !!(s && s.r && s.r.enough && s.r.findings && s.r.findings.length);

/* ── The conversation ──────────────────────────────────────────────── */

/* A step's challenge button needs the site's own list. It is fetched once,
   the first time an answer names a challenge, and not from the service. */
function loadChallenges() {
  if (!challengesLoad) {
    challengesLoad = fetch("/data/challenges.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((list) => (challenges = Array.isArray(list) ? list : []));
  }
  return challengesLoad;
}
const namesChallenge = (turns) => turns.some((t) => turnParts(t).steps.some((x) => x.challenge));

const buttonRow = (label, href) => {
  const a = el("a", "btn", label);
  a.href = href;
  const row = el("div", "coach-ask__do");
  row.append(a);
  return row;
};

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
  const parts = turnParts(turn);
  const opening = answerLines(parts.opening);
  for (const p of opening) li.append(el("p", "coach-ask__a coach-ask__opening", p));
  const view = s && s.view ? s.view : null;
  const link = (id) => {
    try { return view ? practiceLinks([id], view, { now: Date.now(), layout: view.settings && view.settings.layout, unit: s.unit })[0] || null : null; } catch { return null; }
  };
  if (parts.steps.length) {
    const ol = el("ol", "coach-ask__steps");
    for (const st of parts.steps) {
      const item = el("li", "coach-ask__step");
      const b = st.practice ? link(st.practice) : st.challenge ? challengeButton(st.challenge, challenges) : null;
      /* A button that says what its step says stands alone. */
      if (!(b && sameWords(st.text, b.label))) item.append(el("p", "coach-ask__a", st.text));
      if (b) item.append(buttonRow(b.label, b.href));
      ol.append(item);
    }
    li.append(ol);
  }
  /* A turn kept before steps: its buttons stand under its text. */
  const old = parts.practice.map(link).filter(Boolean);
  if (old.length) {
    const row = el("div", "coach-ask__do");
    for (const l of old) {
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
  const turns = turnsNow();
  /* A turn kept in the tab that names a challenge: draw it again when the list is here. */
  if (challenges === null && namesChallenge(turns)) loadChallenges().then(() => { if (log) paintLog(); });
  log.replaceChildren(...turns.map((t) => turnNode(t, s)));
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
  const got = readReply(reply);
  if (!got) { say(WORDS.failed); return; }
  const sources = Array.isArray(reply.sources) ? reply.sources.filter((x) => x && localPath(x.url)).slice(0, 3).map((x) => ({ url: x.url, title: String(x.title || ""), heading: String(x.heading || "") })) : [];
  /* A challenge's own figures may be said by the answer that offers it, so
     the site's list is read before the check. If it cannot be read, those
     figures are unknown and the answer is not shown. */
  if (challenges === null && got.steps.some((x) => x.challenge)) await loadChallenges();
  if (!log) return;
  /* The number check reads the whole of what was said: the opening and every step. */
  const ok = checkNumbers(got.text, summary, q, challengeFigures(got.steps, challenges)).ok;
  const turn = ok ? { q, a: got.text, opening: got.opening, steps: got.steps, practice: got.practice, sources, unchecked: false } : { q, a: "", practice: [], sources: [], unchecked: true };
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
  const text = dialog.querySelector(".info-sheet__text");
  const summary = showing(s) ? askSummary(s.view, s.r, { now: Date.now(), unit: s.unit }) : null;
  const ul = el("ul", "coach-sent");
  ul.setAttribute("aria-label", WORDS.sentTitle);
  for (const r of summary ? sentRows(summary) : []) {
    const li = el("li");
    li.dataset.field = r.field;
    const value = el("span", "coach-sent__value");
    if (r.lines && r.lines.length) {
      /* A list: each item on a line of its own, wrapping freely. */
      li.classList.add("coach-sent__list");
      r.lines.forEach((line, i) => { if (i) value.append(" "); value.append(el("span", "coach-sent__line", line)); });
    } else value.textContent = r.value;
    li.append(el("span", "coach-sent__label", r.label), value);
    ul.append(li);
  }
  text.replaceChildren(ul, el("p", "coach-sent__never", WORDS.never));
}

/* The sheet is the site's information sheet (components/info-button.css), drawn
   here so that no word of it is on the page when the switch is off. */
function buildWindow(href) {
  dialog = el("dialog", "dialog info-sheet");
  dialog.id = "coach-sent";
  dialog.setAttribute("aria-labelledby", "coach-sent-title");
  const grip = el("div", "sheet__grip info-sheet__grip");
  grip.setAttribute("aria-hidden", "true");
  const head = el("div", "dialog__head info-sheet__head");
  const title = el("h2", "dialog__title info-sheet__title", WORDS.sentTitle);
  title.id = "coach-sent-title";
  const close = el("button", "dialog__close info-sheet__close");
  close.type = "button";
  close.dataset.closes = "";
  close.innerHTML = icon("x");
  close.append(el("span", "visually-hidden", WORDS.close));
  head.append(title, close);
  const body = el("div", "dialog__body info-sheet__body");
  const more = el("p", "info-sheet__more");
  const link = el("a", "info-sheet__link", WORDS.more);
  link.href = href;
  more.append(link);
  body.append(el("div", "info-sheet__text"), more);
  dialog.append(grip, head, body);
  document.body.append(dialog);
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
  /* The information button is the site's own (partials/apple.njk): the
     same link, and the guide's section the Coach's own button leads to. */
  const own = document.querySelector('.info-btn[data-opens="coach-about"]');
  const guideHref = (own && own.getAttribute("href")) || "/guide/";
  note = el("p", "coach-ask__note");
  note.append(el("span", "coach-ask__noteText", WORDS.note));
  const link = el("a", "info-btn");
  link.href = guideHref;
  link.setAttribute("aria-label", WORDS.sent);
  link.setAttribute("aria-haspopup", "dialog");
  link.dataset.tip = WORDS.sent;
  link.dataset.opens = "coach-sent";
  link.innerHTML = icon("info");
  note.append(link);
  body.append(log, form, status, note);
  section.append(h, body);
  host.append(section);
  if (!dialog) buildWindow(guideHref);

  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 128) + "px"; });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.replace(/\s+/g, " ").trim();
    if (!q) { say("Write a question first."); return; }
    if (busy) return;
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
