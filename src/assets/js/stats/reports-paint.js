/* Draws the four reports of release 30 into stats.njk: Errors, Habits,
   By kind of typing and Library (stats/reports-view.js works out what
   they say). Each report keeps its own range (T5): 30 days at first,
   Library all time (S9). The Library report needs the library's lists
   for its titles and lengths, fetched once and only when the profile has
   typed in a book, a story or a poem. */

import { errorsReport, habitsReport, kindsReport, kindViews, libraryReport, libraryWanted, reportPreviews, KIND_NAMES, hourWords, DAY_NAMES, MIN_RUNS } from "./reports-view.js";
import { niceScale, lineChart } from "./line-chart.js";
import { timeText } from "./accuracy-view.js";
import { statsIcon } from "./icons.js";

const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const count = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const keyName = (c) => (c === " " ? "space" : c === "" ? "nothing" : c);

/* A bar chart drawn at its box's width, labels 12 px (standard 3).
   bars: [{ v (in the person's unit, or null for none), label, on }]. */
export function barChart(svg, bars, { height = 160, fromZero = true } = {}) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = height, L = 34, R = 4, T = 8, B = 24;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc", "bc");
  const vals = bars.map((b) => b.v).filter((v) => v != null);
  if (!vals.length) { svg.innerHTML = ""; return; }
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals), fromZero);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const f = (n) => n.toFixed(1);
  const step = (W - L - R) / bars.length;
  const bw = Math.max(2, step * 0.7);
  const grid = ticks.map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${t}</text>`).join("");
  const rects = bars.map((b, i) => (b.v == null ? "" : `<rect class="bc-bar${b.on ? " bc-bar--on" : ""}" x="${f(L + i * step + (step - bw) / 2)}" y="${f(y(b.v))}" width="${f(bw)}" height="${f(Math.max(0, y(lo) - y(b.v)))}" rx="1.5"/>`)).join("");
  const labels = bars.map((b, i) => (b.label ? `<text class="lc-tick" x="${f(L + i * step + step / 2)}" y="${H - 6}" text-anchor="middle">${esc(b.label)}</text>` : "")).join("");
  svg.innerHTML = grid + rects + labels;
}

/* How one mistake of a kind reads: "r for e", "e left out". */
function pairText(kind, a, b) {
  if (kind === "missed") return `${keyName(a)} left out`;
  if (kind === "extra") return `${keyName(b)} added`;
  if (kind === "swapped") return `${b}${a} for ${a}${b}`;
  if (kind === "doubled") return `${b}${b} for ${b}`;
  return `${keyName(b)} for ${keyName(a)}`;
}

export function mountReports({ root = document, profile, sp, spv, fromZero = true, signal, onPreview } = {}) {
  const $ = (id) => root.querySelector("#" + id);
  const ranges = { errors: "30", habits: "30", "by-kind": "30", "library-stats": "all" };
  let kindView = "text";
  let lists = null;
  const names = { langs: {}, layouts: {}, language: (code) => code };
  try { names.langs = JSON.parse(($("list-langs") || {}).textContent || "{}"); } catch {}
  try { names.layouts = (JSON.parse(($("mode-bests-names") || {}).textContent || "{}").layouts) || {}; } catch {}
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "language" });
    names.language = (code) => { try { return dn.of(code) || code; } catch { return code; } };
  } catch {}
  const empty = (id, text) => {
    const el = root.querySelector(`[data-report-empty="${id}"]`);
    if (!el) return;
    if (text != null) el.textContent = text;
    el.hidden = !text;
  };

  function paintErrors() {
    const r = errorsReport(profile, ranges.errors);
    const list = $("error-kinds-list"), note = $("error-kinds-note");
    const any = r.runs > 0 && r.total > 0;
    empty("errors", r.runs === 0 ? "No run in this time kept its wrong keys. Runs typed before this report began kept none." : r.total === 0 ? `No wrong keys in ${count(r.runs, "run", "runs")}.` : "");
    list.hidden = !any;
    list.innerHTML = any ? r.kinds.map((k) => {
      const [name, sub] = KIND_NAMES[k.key];
      const pct = `${Math.round(k.share * 100)}%`;
      const meter = `<span class="stats-kind__meter" aria-hidden="true"><span style="width:${(k.share * 100).toFixed(1)}%"></span></span>`;
      const label = `<span class="glist__label">${esc(name)}<span class="glist__sub">${esc(sub)}</span></span><span class="glist__value">${pct}</span>`;
      if (!k.pairs.length) return `<li><div class="glist__row stats-kind">${label}${meter}</div></li>`;
      return `<li><details class="stats-kind__more"><summary class="glist__row stats-kind">${label}<span class="glist__chevron stats-kind__chev" aria-hidden="true">${statsIcon("chevron-down")}</span>${meter}</summary><ul class="stats-kind__pairs" aria-label="${esc(name)}, most often first">${k.pairs.map((p) => `<li><kbd class="key-cap">${esc(pairText(k.key, p.a, p.b))}</kbd></li>`).join("")}</ul></details></li>`;
    }).join("") : "";
    note.textContent = any ? `From ${count(r.runs, "run", "runs")}, ${count(r.total, "wrong key", "wrong keys")}. Runs typed before this report began kept no wrong keys.` : "";
    const halves = $("early-and-late");
    if (halves) halves.hidden = r.runs === 0;
    const h = r.halves;
    const per = (x) => `${x.toFixed(1)} per 1,000 keys`;
    root.querySelector('[data-halves="early"]').textContent = h ? per(h.early) : "None yet";
    root.querySelector('[data-halves="late"]').textContent = h ? per(h.late) : "None yet";
    $("error-halves-line").textContent = !h ? "Not enough keys in this time yet."
      : h.late > h.early * 1.1 ? "You make more errors in the second half of a run."
      : h.late < h.early * 0.9 ? "You make fewer errors in the second half of a run."
      : "Your errors hold steady through a run.";
  }

  function paintHabits() {
    const r = habitsReport(profile, ranges.habits);
    empty("habits", r.runs ? "" : "No runs in this time.");
    for (const id of ["time-of-day", "day-of-week", "through-a-sitting"]) { const el = $(id); if (el) el.hidden = !r.runs; }
    if (!r.runs) return;
    const rows = (body, items, label) => { $(body).innerHTML = items.map((x, i) => (x.runs ? `<tr><th scope="row">${esc(label(i))}</th><td>${x.runs}</td><td>${esc(sp(x.wpm))}</td></tr>` : "")).join(""); };
    const fh = r.fastestHour, fd = r.fastestDay;
    $("habits-hour-line").textContent = fh ? `Fastest at ${hourWords(fh.i)}: ${sp(fh.wpm)}.` : `Not enough runs at different hours to name the fastest; an hour needs ${MIN_RUNS} runs.`;
    barChart($("habits-hours-svg"), r.hours.map((x, i) => ({ v: x.runs ? spv(x.wpm) : null, label: i % 6 === 0 ? hourWords(i).replace("midnight", "12 am") : "", on: fh && fh.i === i })), { fromZero });
    rows("habits-hours-rows", r.hours, hourWords);
    $("habits-day-line").textContent = fd ? `Fastest on ${DAY_NAMES[fd.i]}: ${sp(fd.wpm)}.` : `Not enough runs on different days to name the fastest; a day needs ${MIN_RUNS} runs.`;
    barChart($("habits-days-svg"), r.days.map((x, i) => ({ v: x.runs ? spv(x.wpm) : null, label: DAY_NAMES[i].slice(0, 3), on: fd && fd.i === i })), { fromZero });
    rows("habits-days-rows", r.days, (i) => DAY_NAMES[i]);
    const s = r.sitting;
    $("habits-sitting-line").textContent = s.line || "Not enough sittings of two runs or more yet.";
    const chart = $("habits-sitting-svg").closest(".stats-sitting");
    chart.hidden = s.points.length < 2;
    if (s.points.length >= 2) lineChart($("habits-sitting-svg"), s.points.map((p) => ({ v: spv(p.wpm), label: `Run ${p.n}` })), { fromZero, height: 180 });
    $("habits-sitting-rows").innerHTML = s.points.map((p) => `<tr><th scope="row">Run ${p.n}</th><td>${p.count}</td><td>${esc(sp(p.wpm))}</td></tr>`).join("");
  }

  function paintKinds() {
    const views = kindViews(profile, names);
    if (!views.includes(kindView)) kindView = "text";
    root.querySelectorAll("#by-kind-view [data-kind-view]").forEach((b) => {
      b.hidden = !views.includes(b.dataset.kindView);
      b.setAttribute("aria-pressed", String(b.dataset.kindView === kindView));
    });
    const r = kindsReport(profile, ranges["by-kind"], kindView, names);
    empty("by-kind", r.runs ? "" : "No runs in this time.");
    $("by-kind-list").hidden = !r.rows.length;
    $("by-kind-list").innerHTML = r.rows.map((x) => `<li><div class="glist__row"><span class="glist__label">${esc(x.label)}<span class="glist__sub">${count(x.runs, "run", "runs")}</span></span><span class="glist__value">${esc(sp(x.wpm))}${x.acc == null ? "" : `, ${Math.round(x.acc)}%`}</span></div></li>`).join("");
    $("by-kind-note").textContent = r.runs && kindView === "language" ? "A run's language is its word list's, so only runs from a word list are here." : "";
  }

  async function libraryLists() {
    if (lists) return lists;
    const want = libraryWanted(profile);
    const get = (u) => fetch(u).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    const [lib, stories, speeches, poems] = await Promise.all([
      want.books ? get("/data/library-list.json") : null,
      want.books ? get("/data/stories.json") : null,
      want.books ? get("/data/speeches.json") : null,
      want.poems ? get("/data/poetry.json") : null,
    ]);
    const sheets = (lib && lib.sheets) || [];
    const shown = (lib && lib.shown) || [32, 48];
    lists = {
      books: new Map(((lib && lib.books) || []).map((b) => [b[0], { title: b[1], author: b[2], paras: Number(b[6]) || 0, words: Number(b[10]) || 0, cover: b[7] >= 0 && sheets[b[7]] ? { url: sheets[b[7]][0], w: sheets[b[7]][1] * shown[0], h: sheets[b[7]][2] * shown[1], x: -b[8] * shown[0], y: -b[9] * shown[1] } : null }])),
      stories: new Map((Array.isArray(stories) ? stories : []).map((s) => [s.slug, { title: s.title, author: s.author, paras: Number(s.paras) || 0, words: Number(s.words) || 0 }])),
      speeches: new Set((Array.isArray(speeches) ? speeches : []).map((x) => x.slug)),
      poems: new Map((Array.isArray(poems) ? poems : []).map((x) => [x.id, { title: x.title, author: x.author }])),
      outlines: new Map(),
    };
    /* Each typed text's outline (/data/books/<slug>/index.json), for
       where its pages start: only the texts with a typed mark. */
    const slugs = Object.entries(profile.bookProgress || {}).filter(([slug, bp]) => bp && bp.typed && Object.keys(bp.typed).length && (lists.books.has(slug) || lists.stories.has(slug) || lists.speeches.has(slug))).map(([slug]) => slug);
    await Promise.all(slugs.map(async (slug) => {
      const o = await get(`/data/books/${encodeURIComponent(slug)}/index.json`);
      if (o && Array.isArray(o.chapters)) lists.outlines.set(slug, o.chapters.map((c) => ({ n: c.n, pages: c.pages })));
    }));
    return lists;
  }
  const HREF = { book: (id) => `/library/${encodeURIComponent(id)}/`, story: (id) => `/stories/${encodeURIComponent(id)}/`, poem: (id) => `/poetry/${encodeURIComponent(id)}/` };
  const KIND = { book: "Book", story: "Story", poem: "Poem" };
  const dateText = (t) => {
    const d = new Date(t);
    return d.toLocaleDateString("en-US", d.getFullYear() === new Date().getFullYear() ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
  };
  async function paintLibrary() {
    const r = libraryReport(profile, ranges["library-stats"], await libraryLists());
    const set = (k, v) => { const el = root.querySelector(`[data-lib="${k}"]`); if (el) el.textContent = v; };
    set("books", r.books.toLocaleString("en-US"));
    set("paras", r.paras.toLocaleString("en-US"));
    set("pages", r.pages.toLocaleString("en-US"));
    set("time", r.ms > 0 ? timeText(r.ms) : "None yet");
    const longest = $("lib-longest");
    longest.hidden = !r.longest;
    longest.innerHTML = r.longest ? `Longest finished: <i>${esc(r.longest.title)}</i>, ${r.longest.words.toLocaleString("en-US")} words.` : "";
    empty("library-stats", r.finished.length ? "" : "Nothing typed to its end in this time.");
    $("lib-finished").hidden = !r.finished.length;
    $("lib-finished").innerHTML = r.finished.map((x) => {
      const c = x.cover;
      const cover = c ? `<span class="stats-lib__cover" aria-hidden="true" style="background-image:url(${esc(c.url)});background-size:${c.w}px ${c.h}px;background-position:${c.x}px ${c.y}px"></span>` : `<span class="stats-lib__cover stats-lib__cover--none" aria-hidden="true"></span>`;
      return `<li><a class="glist__row stats-lib__row" href="${HREF[x.kind](x.id)}">${cover}<span class="glist__label">${esc(x.title)}<span class="glist__sub">${KIND[x.kind]}${x.author ? ` · ${esc(x.author)}` : ""}</span></span><span class="glist__value">${esc(dateText(x.at))}</span><span class="glist__chevron">${statsIcon("chevron-right")}</span></a></li>`;
    }).join("");
    return r;
  }

  const PAINT = { errors: paintErrors, habits: paintHabits, "by-kind": paintKinds, "library-stats": paintLibrary };
  root.querySelectorAll("[data-report-range]").forEach((seg) => {
    const id = seg.dataset.reportRange;
    /* A report drawn by a module of its own (Endurance, stats/
       endurance-view.js; release 33) listens to its own range. */
    if (!PAINT[id]) return;
    seg.querySelectorAll("[data-range]").forEach((b) => b.addEventListener("click", () => {
      ranges[id] = b.dataset.range;
      seg.querySelectorAll("[data-range]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      PAINT[id]();
    }, { signal }));
  });
  root.querySelectorAll("#by-kind-view [data-kind-view]").forEach((b) => b.addEventListener("click", () => { kindView = b.dataset.kindView; paintKinds(); }, { signal }));

  paintErrors();
  paintHabits();
  paintKinds();
  const pv = reportPreviews(profile, null);
  if (onPreview) { onPreview("errors", pv.errors); onPreview("habits", pv.habits); onPreview("by-kind", pv.kinds); }
  /* The Library report opens on all time, so its row's figure is the
     report's own. */
  const want = libraryWanted(profile);
  const lib = want.books || want.poems ? paintLibrary() : Promise.resolve(paintLibraryEmpty());
  return lib.then((r) => { if (onPreview) onPreview("library-stats", reportPreviews(profile, r).library); return r; });

  function paintLibraryEmpty() {
    lists = { books: new Map(), stories: new Map(), speeches: new Set(), poems: new Map(), outlines: new Map() };
    const r = libraryReport(profile, "all", lists);
    const set = (k, v) => { const el = root.querySelector(`[data-lib="${k}"]`); if (el) el.textContent = v; };
    set("time", r.ms > 0 ? timeText(r.ms) : "None yet");
    $("lib-finished").hidden = true;
    return r;
  }
}
