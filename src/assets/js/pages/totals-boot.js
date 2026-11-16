/* The site totals page (src/totals.njk): the numbers from GET /totals on
   the account service (workers/api, src/totals; engine/site-totals.js).
   Every place is in the markup already, so filling it moves nothing. A
   figure the service leaves out (fewer than ten runs) reads "Too few";
   the guide says why. Under the title, the quiet ticker's one line
   (release 72), set once with the numbers. */

const root = document.querySelector("[data-totals]");
const MODES = {
  time: "Timed tests", words: "Word tests", quote: "Quotes", zen: "Zen", adaptive: "Adaptive practice", letters: "Letters",
  tape: "Timed tests on tape", "tape-zen": "Zen on tape", lesson: "Lessons", drill: "Drills", book: "Books, stories and speeches",
  custom: "Your texts", poem: "Poems", idiom: "Idioms", parable: "Parables", wikipedia: "Wikipedia",
};
const TOO_FEW = "Too few to show";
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

function paint(t) {
  const N = names();
  for (const col of ["today", "week", "year", "all"]) {
    const b = t[col] || {};
    for (const row of ["done", "early", "restarts", "chars", "keys", "secs"]) {
      const cell = root.querySelector(`[data-cell="${col}:${row}"]`);
      if (!cell) continue;
      const v = b[row];
      cell.textContent = v == null ? "Too few" : row === "secs" ? timeText(v) : fmt(v);
      cell.classList.toggle("is-few", v == null);
    }
  }
  /* Runs a day: bars to the busiest day, each with its words. */
  const days = Array.isArray(t.perDay) ? t.perDay : [];
  const max = days.reduce((m, d) => Math.max(m, d.runs || 0), 0);
  root.querySelectorAll("[data-days] .totals__day").forEach((li, i) => {
    const d = days[i];
    if (!d) return;
    const when = new Date(`${d.day}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
    li.querySelector(".totals__day-bar").style.setProperty("--h", max && d.runs ? String(d.runs / max) : "0");
    li.querySelector("[data-day-text]").textContent = d.runs == null ? `${when}: too few to show.` : `${when}: ${fmt(d.runs)} runs.`;
    li.title = d.runs == null ? `${when}: too few to show` : `${when}: ${fmt(d.runs)} runs`;
  });
  const label = {
    modes: (id) => MODES[id] || "Other",
    langs: (id) => N.lists[id] || "Other",
    layouts: (id) => N.layouts[id] || "Other",
    wpm: (b) => (b === "150" ? "150 wpm and faster" : `${b} to ${Number(b) + 9} wpm`),
    acc: (b) => (b === "0" ? "Under 80%" : b === "99" ? "99% and over" : `${b}% to under ${({ 80: 85, 85: 90, 90: 92, 92: 94, 94: 95, 95: 96, 96: 97, 97: 98, 98: 99 })[b]}%`),
  };
  /* Speed and accuracy: a bar a band, a hidden line for each. */
  const BANDS = { wpm: Array.from({ length: 16 }, (_, i) => String(i * 10)), acc: ["0", "80", "85", "90", "92", "94", "95", "96", "97", "98", "99"] };
  for (const key of ["wpm", "acc"]) {
    const shares = new Map((Array.isArray(t[key]) ? t[key] : []).map((x) => [x.band, x.share]));
    const top = Math.max(0, ...shares.values());
    root.querySelectorAll(`[data-hist="${key}"] .totals__day`).forEach((li, i) => {
      const band = BANDS[key][i];
      const sh = shares.get(band);
      li.querySelector(".totals__day-bar").style.setProperty("--h", sh && top ? String(sh / top) : "0");
      const text = `${label[key](band)}: ${sh == null ? "too few to show" : pct(sh)}.`;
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
    body.innerHTML = merged.length
      ? merged.map((x) => `<li class="totals__share"><span class="totals__share-name">${x.name.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</span><span class="totals__bar" style="--w:${x.share.toFixed(4)}"></span><span class="totals__pct">${pct(x.share)}</span></li>`).join("")
      : `<li class="totals__share totals__empty">${TOO_FEW} yet.</li>`;
  }
}

/* The period: the segmented control says which of the four figures
   each row shows. */
function wireRange() {
  const picks = root.querySelectorAll("[data-range-pick]");
  for (const b of picks) {
    b.addEventListener("click", () => {
      root.dataset.range = b.dataset.rangePick;
      for (const x of picks) x.setAttribute("aria-pressed", String(x === b));
    });
  }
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

async function load() {
  const status = root.querySelector("[data-totals-status]");
  /* Asked beside the totals and shown with them, so the page changes
     once, when the numbers come. A line later than that is left out
     rather than move the page under the reader. */
  const line = tickerSoon();
  try {
    const r = await fetch(`${root.dataset.api}/totals`, { credentials: "omit" });
    if (!r.ok) throw new Error(String(r.status));
    const t = await r.json();
    showTicker(await Promise.race([line, new Promise((done) => setTimeout(() => done(null), TICKER_WAIT_MS))]));
    paint(t);
    status.textContent = t.since ? `Counting since ${new Date(`${t.since}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}.` : "Nothing has been counted yet.";
  } catch {
    status.textContent = "The totals could not be loaded. Try again in a few minutes.";
  }
}

/* From synced profiles (release 61; GET /totals/profiles, worked out once
   a day): the achievements held most, the books read to their end most
   and the hardest letter pairs, each row from 10 people or more. A list
   with no row stays hidden, and so does all of it when the service has
   nothing yet, or is from before release 61. Names come from the site's
   own lists; a row whose id this build does not know is left out. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const peopleText = (n) => `${fmt(n)} people`;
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
  for (const k of Object.keys(rows)) rows[k] = rows[k].filter((r) => r.name && r.people >= 10);
  return rows;
}
async function loadProfiles() {
  let t = null;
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

if (root) { wireRange(); load(); loadProfiles(); }
