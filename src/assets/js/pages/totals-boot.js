/* The site totals page (src/totals.njk): the numbers from GET /totals on
   the account service (workers/api, src/totals; engine/site-totals.js).
   Every place is in the markup already, so filling it moves nothing.
   Every figure is the true count, however small (the owner, 22 November
   2026); only an account service from before that day still leaves a
   figure out (null), and it reads "Too few" until the service is
   deployed again. Under the title, the quiet ticker's one line
   (release 72), set once with the numbers.

   By period (22 November 2026): Day, Week, Month, Year and All time, or
   two dates, choose the span, and every chart is drawn from the
   service's answer for it (GET /totals?period= or ?from=&to=;
   engine/site-totals.js, summarizeSpan). Each answer is asked once a
   page visit. */
import { themedName } from "../engine/themed-lists.js";


const root = document.querySelector("[data-totals]");
const MODES = {
  time: "Timed tests", words: "Word tests", quote: "Quotes", zen: "Zen", adaptive: "Adaptive practice", letters: "Letters",
  tape: "Timed tests on tape", "tape-zen": "Zen on tape", lesson: "Lessons", drill: "Drills", book: "Books, stories and speeches",
  custom: "Your texts", poem: "Poems", idiom: "Idioms", parable: "Parables", wikipedia: "Wikipedia",
};
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function timeText(secs) {
  const min = Math.floor(secs / 60);
  if (min < 60) return `${fmt(min)} min`;
  const h = Math.floor(min / 60);
  return `${fmt(h)} h ${min % 60} min`;
}
const pct = (x) => (x < 0.01 ? "under 1%" : `${Math.round(x * 100)}%`);

function names() {
  try { return JSON.parse(document.getElementById("totals-names").textContent); } catch { return { lists: {}, layouts: {} }; }
}

const longDay = (d, opts = {}) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", ...opts, timeZone: "UTC" });
const fullDay = (d) => longDay(d, { year: "numeric" });
/* A bar's dates in words: "November 7", or "November 1 to November 7". */
const barWhen = (b) => (b.from === b.to ? longDay(b.from) : `${longDay(b.from)} to ${longDay(b.to)}`);
/* The span in words, for the status line: all time from its first day
   is "Counting since", any other span its dates, one line on a phone. */
export function spanText(t) {
  if (!t.since) return "Nothing has been counted yet.";
  if (!t.from || (t.period === "all" && t.from === t.since)) return `Counting since ${fullDay(t.since)}.`;
  if (t.from === t.to) return `${fullDay(t.from)}.`;
  const a = t.from.slice(0, 4) === t.to.slice(0, 4) ? longDay(t.from) : fullDay(t.from);
  return `${a} to ${fullDay(t.to)}.`;
}
const STEP_TITLE = { day: "Runs by day", week: "Runs by week", month: "Runs by month" };

/* The runs chart: a bar a step of the span, each to the busiest, with
   its words. The list keeps its height, so only the bars' width
   changes. */
function paintRuns(t) {
  const bars = Array.isArray(t.runs) ? t.runs : [];
  const list = root.querySelector("[data-days]");
  const title = root.querySelector("[data-days-title]");
  if (title) title.textContent = STEP_TITLE[t.step] || STEP_TITLE.day;
  if (!list) return;
  const max = bars.reduce((m, b) => Math.max(m, b.runs || 0), 0);
  /* A chart with nothing to show is not shown (the owner, November 28,
     2026). */
  const group = list.closest(".glist__group");
  if (group) group.hidden = max === 0;
  list.style.setProperty("--n", String(Math.max(1, bars.length)));
  list.replaceChildren(...bars.map((b) => {
    const li = document.createElement("li");
    li.className = "totals__day";
    const bar = document.createElement("span");
    bar.className = "totals__day-bar";
    bar.style.setProperty("--h", max && b.runs ? String(b.runs / max) : "0");
    const text = document.createElement("span");
    text.className = "visually-hidden";
    text.dataset.dayText = "";
    const words = b.runs == null ? `${barWhen(b)}: too few to show` : `${barWhen(b)}: ${fmt(b.runs)} ${b.runs === 1 ? "run" : "runs"}`;
    text.textContent = `${words}.`;
    li.title = words;
    li.append(bar, text);
    return li;
  }));
}

function paint(t) {
  const N = names();
  const f = t.figures || {};
  for (const row of ["done", "early", "restarts", "chars", "keys", "secs"]) {
    const cell = root.querySelector(`[data-cell="${row}"]`);
    if (!cell) continue;
    /* Time typed is the one measure (release 311; engine/active-time.js):
       active time, from an older service its seconds. */
    const v = row === "secs" && f.typed != null ? f.typed : f[row];
    cell.textContent = v == null ? "Too few" : row === "secs" ? timeText(v) : fmt(v);
    cell.classList.toggle("is-few", v == null);
  }
  paintRuns(t);
  const label = {
    modes: (id) => MODES[id] || "Other",
    langs: (id) => N.lists[id] || themedName(id) || "Other",
    layouts: (id) => N.layouts[id] || "Other",
    wpm: (b) => (b === "150" ? "150 wpm and faster" : `${b} to ${Number(b) + 9} wpm`),
    acc: (b) => (b === "0" ? "Under 80%" : b === "99" ? "99% and over" : `${b}% to under ${({ 80: 85, 85: 90, 90: 92, 92: 94, 94: 95, 95: 96, 96: 97, 97: 98, 98: 99 })[b]}%`),
  };
  /* A span of today alone has no day before today, so its shares and its
     spread come tomorrow. A chart or a list with nothing to show is not
     shown at all, rather than an empty frame (the owner, November 28,
     2026). */
  const showGroup = (el, on) => { const g = el && el.closest(".glist__group"); if (g) g.hidden = !on; };
  /* Speed and accuracy: a bar a band, a hidden line for each. */
  const BANDS = { wpm: Array.from({ length: 16 }, (_, i) => String(i * 10)), acc: ["0", "80", "85", "90", "92", "94", "95", "96", "97", "98", "99"] };
  for (const key of ["wpm", "acc"]) {
    const shares = new Map((Array.isArray(t[key]) ? t[key] : []).map((x) => [x.band, x.share]));
    const top = Math.max(0, ...shares.values());
    showGroup(root.querySelector(`[data-hist="${key}"]`), top > 0);
    root.querySelectorAll(`[data-hist="${key}"] .totals__day`).forEach((li, i) => {
      const band = BANDS[key][i];
      const sh = shares.get(band);
      li.querySelector(".totals__day-bar").style.setProperty("--h", sh && top ? String(sh / top) : "0");
      const text = `${label[key](band)}: ${sh == null ? "no runs" : pct(sh)}.`;
      li.querySelector("[data-band-text]").textContent = text;
      li.title = text.slice(0, -1);
    });
  }
  for (const key of ["modes", "langs", "layouts"]) {
    const body = root.querySelector(`[data-shares="${key}"]`);
    if (!body) continue;
    const list = (Array.isArray(t[key]) ? t[key] : []).map((x) => ({ name: label[key](x.id ?? x.band), share: x.share }));
    /* Two of the same name (two ids with no name here) are one row. */
    const merged = [];
    for (const x of list) { const m = merged.find((y) => y.name === x.name); if (m) m.share += x.share; else merged.push({ ...x }); }
    /* The names keep their top six and put the rest under Other, so the
       list fits the room the page keeps for it. */
    if (merged.length > 7) {
      const rest = merged.splice(6).reduce((n, x) => n + x.share, 0);
      const other = merged.find((y) => y.name === "Other");
      if (other) other.share += rest; else merged.push({ name: "Other", share: rest });
    }
    showGroup(body, merged.length > 0);
    body.innerHTML = merged.map((x) => `<li class="totals__share"><span class="totals__share-name">${x.name.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</span><span class="totals__bar" style="--w:${x.share.toFixed(4)}"></span><span class="totals__pct">${pct(x.share)}</span></li>`).join("");
    if (merged.length) keepRows(key, merged.length);
  }
}

/* The period's answer, asked once a page visit for each span. A service
   from before periods answers every question with its old shape, which
   has no span: All time is drawn from it (its runs chart was always the
   30 days before today), and any other period says it could not load. */
const asked = new Map();
/* How many rows a list has, for the room it keeps on the next visit. */
function keepRows(key, n) {
  try { localStorage.setItem("gt:totals-rows", JSON.stringify({ ...JSON.parse(localStorage.getItem("gt:totals-rows") || "{}"), [key]: n })); } catch {}
}
function fromOld(t, period) {
  if (period !== "all" || !t || !t.all) return null;
  const runs = (Array.isArray(t.perDay) ? t.perDay : []).map((d) => ({ from: d.day, to: d.day, runs: d.runs }));
  return { ...t, from: null, to: null, step: "day", sharesTo: true, figures: t.all, runs };
}
function ask(q) {
  const key = new URLSearchParams(q).toString();
  if (!root.dataset.api) return Promise.reject(new Error("no service"));
  if (!asked.has(key)) {
    asked.set(key, fetch(`${root.dataset.api}/totals?${key}`, { credentials: "omit" }).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }).then((t) => {
      if (t && t.figures) return t;
      const old = t && fromOld(t, q.period);
      if (!old) throw new Error("old");
      return old;
    }));
    asked.get(key).catch(() => asked.delete(key));
  }
  return asked.get(key);
}

function setStatus(text) {
  const status = root.querySelector("[data-totals-status]");
  if (status && status.textContent !== text) status.textContent = text;
}
/* The two dates, filled with the span of the answer shown, and kept
   between the first day counted and the service's today. */
function fillDates(t) {
  const from = root.querySelector("[data-span-from]"), to = root.querySelector("[data-span-to]");
  if (!from || !to || !t.from || !t.to) return;
  from.value = t.from;
  to.value = t.to;
  for (const el of [from, to]) {
    if (t.period) el.max = t.to;
    if (t.since) el.min = t.since;
    el.removeAttribute("aria-invalid");
  }
}
let shown = 0;
async function show(q, first = false) {
  const turn = ++shown;
  let line = null;
  if (first) line = tickerSoon();
  root.setAttribute("aria-busy", "true");
  try {
    const t = await ask(q);
    if (turn !== shown) return;
    if (line) showTicker(await Promise.race([line, new Promise((done) => setTimeout(() => done(null), TICKER_WAIT_MS))]));
    paint(t);
    fillDates(t);
    setStatus(spanText(t));
  } catch {
    if (turn === shown) setStatus("The totals could not be loaded. Try again in a few minutes.");
  } finally {
    if (turn === shown) root.removeAttribute("aria-busy");
  }
}

/* The period: one button pressed at a time, or none while two dates
   of the reader's own are shown. */
function press(period) {
  for (const x of root.querySelectorAll("[data-period-pick]")) x.setAttribute("aria-pressed", String(x.dataset.periodPick === period));
  root.dataset.period = period || "span";
}
function wirePeriod() {
  for (const b of root.querySelectorAll("[data-period-pick]")) {
    b.addEventListener("click", () => {
      press(b.dataset.periodPick);
      show({ period: b.dataset.periodPick });
    });
  }
  const form = root.querySelector("[data-span-form]");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const from = form.querySelector("[data-span-from]"), to = form.querySelector("[data-span-to]");
    const ok = (el) => /^\d{4}-\d{2}-\d{2}$/.test(el.value);
    from.setAttribute("aria-invalid", String(!ok(from)));
    to.setAttribute("aria-invalid", String(!ok(to)));
    if (!ok(from) || !ok(to)) {
      setStatus("Choose a date in both From and To.");
      (ok(from) ? to : from).focus();
      return;
    }
    if (from.value > to.value) {
      from.setAttribute("aria-invalid", "true");
      setStatus("The From date must come before the To date, or be the same day.");
      from.focus();
      return;
    }
    press(null);
    show({ from: from.value, to: to.value });
  });
}

/* A quiet ticker (release 72; engine/ticker.js): the line for the first
   event the page can say, or null. A book is named only from the
   site's own list of books. Asked once, when the page opens. */
async function tickerSoon() {
  try {
    const m = await import("../engine/ticker.js");
    const events = await m.tickerEvents({ api: root.dataset.api });
    if (!events.length) return null;
    const titles = events.some((e) => e && e.kind === "book") ? await bookNames() : new Map();
    return m.tickerLine(events, titles);
  } catch { return null; }
}
/* How long the numbers wait for the line, at most, once they are in. */
const TICKER_WAIT_MS = 1500;
/* The line, as text and an italic title; nothing when there is none. */
function showTicker(parts) {
  const el = root.querySelector("[data-ticker]");
  if (!el || !parts) return;
  el.replaceChildren(...parts.map(([text, title]) => {
    if (!title) return document.createTextNode(text);
    const i = document.createElement("i");
    i.textContent = text;
    return i;
  }));
  el.hidden = false;
}

/* From synced profiles (release 61; GET /totals/profiles, worked out once
   a day): the achievements held most, the books read to their end most
   and the hardest letter pairs, each row with its true count, from one
   person up. A list
   with no row stays hidden, and so does all of it when the service has
   nothing yet, or is from before release 61. Names come from the site's
   own lists; a row whose id this build does not know is left out. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const peopleText = (n) => `${fmt(n)} ${n === 1 ? "person" : "people"}`;
async function bookNames() {
  try {
    const r = await fetch("/data/library-list.json");
    const j = r.ok ? await r.json() : null;
    return new Map(((j && j.books) || []).map((b) => [b[0], b[1]]));
  } catch { return new Map(); }
}
async function achievementNames() {
  try {
    const m = await import("../engine/achievements.js");
    return (id) => { const a = m.byId(id); return a ? a.name : null; };
  } catch { return () => null; }
}
export function profileRows(t, names) {
  const rows = {
    achievements: (t.achievements || []).map((x) => ({ name: names.ach(x.id), people: x.people })),
    books: (t.books || []).map((x) => ({ name: names.books.get(x.id) || null, people: x.people })),
    pairs: (t.pairs || []).map((x) => ({ name: x.pair, people: x.people, pair: true })),
  };
  for (const k of Object.keys(rows)) rows[k] = rows[k].filter((r) => r.name && r.people >= 1);
  return rows;
}
async function loadProfiles() {
  let t = null;
  if (!root.dataset.api) return;
  try {
    const r = await fetch(`${root.dataset.api}/totals/profiles`, { credentials: "omit" });
    if (!r.ok) return;
    t = await r.json();
  } catch { return; }
  if (!t || !t.day) return;
  const want = (t.books || []).length;
  const [ach, books] = await Promise.all([(t.achievements || []).length ? achievementNames() : () => null, want ? bookNames() : new Map()]);
  const rows = profileRows(t, { ach, books });
  for (const [key, list] of Object.entries(rows)) {
    const group = root.querySelector(`[data-profile-group="${key}"]`);
    const body = root.querySelector(`[data-profile-list="${key}"]`);
    if (!group || !body || !list.length) continue;
    body.innerHTML = list.map((x) => `<li class="glist__row"><span class="glist__label${x.pair ? " totals__pair" : ""}">${esc(x.name)}</span><span class="glist__value">${peopleText(x.people)}</span></li>`).join("");
    group.hidden = false;
  }
}

if (root) { wirePeriod(); show({ period: "all" }, true); loadProfiles(); }
