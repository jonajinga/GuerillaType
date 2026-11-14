/* The site totals page (src/totals.njk): the numbers from GET /totals on
   the account service (workers/api, src/totals; engine/site-totals.js).
   Every place is in the markup already, so filling it moves nothing. A
   figure the service leaves out (fewer than ten runs) reads "Too few";
   the guide says why. */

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

async function load() {
  const status = root.querySelector("[data-totals-status]");
  try {
    const r = await fetch(`${root.dataset.api}/totals`, { credentials: "omit" });
    if (!r.ok) throw new Error(String(r.status));
    const t = await r.json();
    paint(t);
    status.textContent = t.since ? `Counting since ${new Date(`${t.since}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}.` : "Nothing has been counted yet.";
  } catch {
    status.textContent = "The totals could not be loaded. Try again in a few minutes.";
  }
}

if (root) { wireRange(); load(); }
