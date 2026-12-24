/* Draws the four reports of release 30 into stats.njk: Errors, Habits,
   By kind of typing and Library (stats/reports-view.js works out what
   they say). Each report keeps its own range (T5): 30 days at first,
   Library all time (S9). The Library report needs the library's lists
   for its titles and lengths, fetched once and only when the profile has
   typed in a book, a story or a poem. */

import { isShared, poemHref } from "../engine/poem-id.js";
import { barHtml, barTile, colsHtml, sparkHtml, unitHtml } from "../util/figures.js";
import { tipOn, headingOf } from "./quiet-subs.js";
import { errorsReport, habitsReport, kindsReport, kindViews, libraryReport, libraryWanted, reportPreviews, reportCut, KIND_NAMES, hourWords, DAY_NAMES, MIN_RUNS, HOUR_RUNS, MIN_PACE_RUNS, paceText } from "./reports-view.js";
import { capNote } from "./kept-range.js";
import { lineChart, barChart } from "./line-chart.js";
import { timeText } from "./accuracy-view.js";
import { statsIcon } from "./icons.js";

import { wholeAccuracy } from "../util/number-look.js";
import { dataUrl } from "../engine/data-url.js";
import { GONE_BOOKS, goneBook } from "../engine/gone-books.js";
const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const count = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const keyName = (c) => (c === " " ? "space" : c === "" ? "nothing" : c);

/* The bar chart is line-chart.js's, beside the line chart, so a work's
   page draws one without the rest of Stats (pages/work-typing.js). */
export { barChart };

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
  /* A range that reaches past the runs kept says so, under its switch
     (stats.njk, range; release 242). */
  const capped = (id) => {
    const el = root.querySelector(`[data-cap-note="${id}"]`);
    if (!el) return;
    const cut = reportCut(profile, ranges[id]);
    el.textContent = cut ? capNote(profile) : "";
    el.hidden = !cut;
  };
  const empty = (id, text) => {
    const el = root.querySelector(`[data-report-empty="${id}"]`);
    if (!el) return;
    if (text != null) el.textContent = text;
    el.hidden = !text;
  };

  function paintErrors() {
    capped("errors");
    const r = errorsReport(profile, ranges.errors);
    const list = $("error-kinds-list"), note = $("error-kinds-note");
    const any = r.runs > 0 && r.total > 0;
    empty("errors", r.runs === 0 ? "No run in this time kept its wrong keys. Runs typed before this report began kept none." : r.total === 0 ? `No wrong keys in ${count(r.runs, "run", "runs")}.` : "");
    list.hidden = !any;
    list.innerHTML = any ? r.kinds.map((k) => {
      const [name, sub] = KIND_NAMES[k.key];
      const pct = `${Math.round(k.share * 100)}%`;
      const meter = `<span class="stats-kind__meter" aria-hidden="true"><span style="width:${(k.share * 100).toFixed(1)}%"></span></span>`;
      const label = `<span class="glist__label">${esc(name)}<span class="glist__sub" data-tip-sub>${esc(sub)}</span></span><span class="glist__value">${pct}</span>`;
      if (!k.pairs.length) return `<li><div class="glist__row stats-kind">${label}${meter}</div></li>`;
      return `<li><details class="stats-kind__more"><summary class="glist__row stats-kind">${label}<span class="glist__chevron stats-kind__chev" aria-hidden="true">${statsIcon("chevron-down")}</span>${meter}</summary><ul class="stats-kind__pairs" aria-label="${esc(name)}, most often first">${k.pairs.map((p) => `<li><kbd class="key-cap">${esc(pairText(k.key, p.a, p.b))}</kbd></li>`).join("")}</ul></details></li>`;
    }).join("") : "";
    note.textContent = "";
    tipOn(headingOf(note), any ? `From ${count(r.runs, "run", "runs")}, ${count(r.total, "wrong key", "wrong keys")}. Runs typed before this report began kept no wrong keys.` : "");
    const halves = $("early-and-late");
    if (halves) halves.hidden = r.runs === 0;
    const h = r.halves;
    const per = (x) => x.toFixed(1), top = h ? Math.max(h.early, h.late, 0.1) : 1;
    /* Two bars on one scale; the first half is the quieter. */
    for (const [k, soft] of [["early", true], ["late", false]]) { const el = root.querySelector(`#early-and-late [data-bar="${k}"]`); if (el) el.innerHTML = h ? barHtml(h[k], top, { soft }) : ""; }
    root.querySelector('[data-halves="early"]').textContent = h ? per(h.early) : "None yet";
    root.querySelector('[data-halves="late"]').textContent = h ? per(h.late) : "None yet";
    /* Speed early and late (release 256): the second half's keys against
       the first's, from the same halves of time. */
    const pace = root.querySelector('[data-halves="pace"]'), paceSub = root.querySelector('[data-halves="paceSub"]');
    if (pace) pace.textContent = paceText(r.pace);
    if (paceSub) paceSub.textContent = r.pace == null ? `Needs ${MIN_PACE_RUNS} runs and 200 keys in each half.` : paceText(r.pace) === "The same pace" ? "As in the first half." : "Than in the first half.";
    $("error-halves-line").textContent = !h ? "Not enough keys in this time yet."
      : h.late > h.early * 1.1 ? "You make more errors in the second half of a run."
      : h.late < h.early * 0.9 ? "You make fewer errors in the second half of a run."
      : "Your errors hold steady through a run.";
    /* What the bars show is said to a screen reader alone. */
    $("error-halves-line").classList.toggle("visually-hidden", !!h);
  }

  function paintHabits() {
    capped("habits");
    const r = habitsReport(profile, ranges.habits);
    empty("habits", r.runs ? "" : "No runs in this time.");
    for (const id of ["time-of-day", "day-of-week", "through-a-sitting"]) { const el = $(id); if (el) el.hidden = !r.runs; }
    if (!r.runs) return;
    const rows = (body, items, label) => { $(body).innerHTML = items.map((x, i) => (x.runs ? `<tr><th scope="row">${esc(label(i))}</th><td>${x.runs}</td><td>${esc(sp(x.wpm))}</td></tr>` : "")).join(""); };
    const fh = r.fastestHour, fd = r.fastestDay;
    /* With no finding, no sentence: what a finding needs is the
       heading's tooltip (the declutter, December 9, 2026). */
    const hourLine = $("habits-hour-line");
    hourLine.textContent = fh ? `Fastest at ${hourWords(fh.i)}: ${sp(fh.wpm)}.` : "";
    tipOn(headingOf(hourLine), fh ? "" : `An hour needs ${HOUR_RUNS} runs and a clear lead over the next to be named the fastest.`);
    barChart($("habits-hours-svg"), r.hours.map((x, i) => ({ v: x.runs ? spv(x.wpm) : null, label: i % 6 === 0 ? hourWords(i).replace("midnight", "12 am") : "", on: fh && fh.i === i })), { fromZero });
    rows("habits-hours-rows", r.hours, hourWords);
    const dayLine = $("habits-day-line");
    dayLine.textContent = fd ? `Fastest on ${DAY_NAMES[fd.i]}: ${sp(fd.wpm)}.` : "";
    tipOn(headingOf(dayLine), fd ? "" : `A day needs ${MIN_RUNS} runs, on different days, to be named the fastest.`);
    barChart($("habits-days-svg"), r.days.map((x, i) => ({ v: x.runs ? spv(x.wpm) : null, label: DAY_NAMES[i].slice(0, 3), on: fd && fd.i === i })), { fromZero });
    rows("habits-days-rows", r.days, (i) => DAY_NAMES[i]);
    const s = r.sitting;
    /* The finding is the heading's tooltip. */
    const sitLine = $("habits-sitting-line");
    sitLine.textContent = "";
    tipOn(headingOf(sitLine), s.line || "A sitting needs two runs or more to show how your speed moves through it.");
    const chart = $("habits-sitting-svg").closest(".stats-sitting");
    chart.hidden = s.points.length < 2;
    if (s.points.length >= 2) lineChart($("habits-sitting-svg"), s.points.map((p) => ({ v: spv(p.wpm), label: `Run ${p.n}` })), { fromZero, height: 180 });
    $("habits-sitting-rows").innerHTML = s.points.map((p) => `<tr><th scope="row">Run ${p.n}</th><td>${p.count}</td><td>${esc(sp(p.wpm))}</td></tr>`).join("");
  }

  function paintKinds() {
    capped("by-kind");
    const views = kindViews(profile, names);
    if (!views.includes(kindView)) kindView = "text";
    root.querySelectorAll("#by-kind-view [data-kind-view]").forEach((b) => {
      b.hidden = !views.includes(b.dataset.kindView);
      b.setAttribute("aria-pressed", String(b.dataset.kindView === kindView));
    });
    const r = kindsReport(profile, ranges["by-kind"], kindView, names);
    empty("by-kind", r.runs ? "" : "No runs in this time.");
    /* A bar for each, from zero and on one scale, the fastest first, with
       a tick at the average of all these runs. */
    const rows = [...r.rows].sort((a, b) => b.wpm - a.wpm);
    const top = (rows.length ? rows[0].wpm : 1) * 1.04, usual = rows.length > 1 ? r.wpm : null;
    $("by-kind-card").hidden = !rows.length;
    $("by-kind-list").innerHTML = rows.map((x) => `<li class="fig-row"><span class="fig-row__name"><span>${esc(x.label)}<span class="glist__sub">${count(x.runs, "run", "runs")}${x.acc == null ? "" : `, ${wholeAccuracy(x.acc)}% accuracy`}</span></span></span><span class="fig-bar fig-bar--track" aria-hidden="true">${barHtml(x.wpm, top, { usual })}</span><span class="fig-row__fig">${unitHtml(sp(x.wpm))}</span></li>`).join("");
    const line = $("by-kind-usual");
    line.hidden = usual == null;
    line.lastElementChild.textContent = usual == null ? "" : `Your average, ${sp(usual)}`;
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
    const shared = Object.keys((profile.corpusProgress || {}).poem || {}).filter(isShared);
    if (shared.length) await import("../engine/poem-store.js").then((m) => m.poemsByIds(shared)).then((m) => { for (const [id, x] of m) lists.poems.set(id, { title: x.title, author: x.author }); }).catch(() => {});
    /* Books withdrawn from the library keep what was typed in them
       (engine/gone-books.js). */
    for (const [slug, b] of Object.entries(GONE_BOOKS)) if (!lists.books.has(slug)) lists.books.set(slug, { ...b, cover: null, gone: true });
    /* Each typed text's outline (/data/books/<slug>/index.json), for
       where its pages start: only the texts with a typed mark. */
    const slugs = Object.entries(profile.bookProgress || {}).filter(([slug, bp]) => bp && bp.typed && Object.keys(bp.typed).length && !goneBook(slug) && (lists.books.has(slug) || lists.stories.has(slug) || lists.speeches.has(slug))).map(([slug]) => slug);
    await Promise.all(slugs.map(async (slug) => {
      const o = await get(dataUrl(`/data/books/${encodeURIComponent(slug)}/index.json`));
      if (o && Array.isArray(o.chapters)) lists.outlines.set(slug, o.chapters.map((c) => ({ n: c.n, pages: c.pages })));
    }));
    return lists;
  }
  const HREF = { book: (id) => `/library/${encodeURIComponent(id)}/`, story: (id) => `/stories/${encodeURIComponent(id)}/`, poem: poemHref };
  const KIND = { book: "Book", story: "Story", poem: "Poem" };
  const dateText = (t) => {
    const d = new Date(t);
    return d.toLocaleDateString("en-US", d.getFullYear() === new Date().getFullYear() ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
  };
  async function paintLibrary() {
    capped("library-stats");
    const r = libraryReport(profile, ranges["library-stats"], await libraryLists());
    const set = (k, v) => { const el = root.querySelector(`[data-lib="${k}"]`); if (el) el.textContent = v; };
    set("books", r.books.toLocaleString("en-US"));
    set("paras", r.paras.toLocaleString("en-US"));
    set("pages", r.pages.toLocaleString("en-US"));
    set("time", r.ms > 0 ? timeText(r.ms) : "0 min");
    const longest = $("lib-longest");
    longest.hidden = !r.longest;
    longest.innerHTML = r.longest ? `Longest finished: <i>${esc(r.longest.title)}</i>, ${r.longest.words.toLocaleString("en-US")} words.` : "";
    const left = $("lib-gone");
    left.hidden = !r.gone.length;
    left.innerHTML = r.gone.map((b) => `<i>${esc(b.title)}</i> is no longer in the library. The ${b.paras === 1 ? "paragraph" : `${b.paras.toLocaleString("en-US")} paragraphs`} you typed in it still ${b.paras === 1 ? "counts" : "count"} here.`).join(" ");
    empty("library-stats", "");
    $("lib-finished").hidden = !r.finished.length;
    $("lib-finished").innerHTML = r.finished.map((x) => {
      const c = x.cover;
      const cover = c ? `<span class="stats-lib__cover" aria-hidden="true" style="background-image:url(${esc(c.url)});background-size:${c.w}px ${c.h}px;background-position:${c.x}px ${c.y}px"></span>` : `<span class="stats-lib__cover stats-lib__cover--none" aria-hidden="true"></span>`;
      const words = `${cover}<span class="glist__label">${esc(x.title)}<span class="glist__sub">${KIND[x.kind]}${x.author ? ` · ${esc(x.author)}` : ""}</span></span><span class="glist__value">${esc(dateText(x.at))}</span>`;
      /* A book withdrawn from the library has no page to open. */
      if (x.gone) return `<li><span class="glist__row stats-lib__row">${words}</span></li>`;
      return `<li><a class="glist__row stats-lib__row" href="${HREF[x.kind](x.id)}">${words}<span class="glist__chevron">${statsIcon("chevron-right")}</span></a></li>`;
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
  if (onPreview) { 
    const d = pv.draw;
    onPreview("errors", pv.errors, d.errors == null ? (pv.errors ? "<b>0</b><small>wrong keys</small>" : "") : barTile(d.errors, `${Math.round(d.errors * 100)}%`), pv.early.errors);
    onPreview("habits", pv.habits, d.habits ? colsHtml(d.habits) : "", pv.early.habits);
    onPreview("by-kind", pv.kinds, d.kinds ? colsHtml(d.kinds) : "", pv.early.kinds);
    if (d.progress) onPreview("progress", null, sparkHtml(d.progress));
  }
  /* The Library report opens on all time, so its row's figure is the
     report's own. */
  const want = libraryWanted(profile);
  /* Its row stands at once for somebody with a text begun, so that the
     rows after it do not move when the lists have come. */
  if (want.books || want.poems) root.querySelectorAll('[data-report-row="library-stats"]').forEach((el) => { el.hidden = false; });
  const lib = want.books || want.poems ? paintLibrary() : Promise.resolve(paintLibraryEmpty());
  return lib.then((r) => { if (onPreview) onPreview("library-stats", reportPreviews(profile, r).library); return r; });

  function paintLibraryEmpty() {
    lists = { books: new Map(), stories: new Map(), speeches: new Set(), poems: new Map(), outlines: new Map() };
    const r = libraryReport(profile, "all", lists);
    capped("library-stats");
    const set = (k, v) => { const el = root.querySelector(`[data-lib="${k}"]`); if (el) el.textContent = v; };
    set("time", r.ms > 0 ? timeText(r.ms) : "0 min");
    $("lib-finished").hidden = true;
    return r;
  }
}
