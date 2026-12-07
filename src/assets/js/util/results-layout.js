/* The results card's layout (the owner's request of 8 November 2026):
   which parts the card after a run shows, in what order, which numbers
   sit large in its top row, and how its chart is drawn.

   Read by the practice page (pages/practice-boot.js, which draws the
   card and then lays it out with arrangeCard below), by the editor in
   Settings > After a run > Results card (pages/settings-card.js, which
   draws its preview with the same code) and by the command line in
   Search (command-line.js, through cardWriter).

   What the profile keeps (its preferences, so it syncs with accounts on
   like every other setting, and goes into the settings file):
     resultsCard   "standard" (the default, and what a missing value
                   reads as), "minimal", "everything" or "custom".
     cardParts     the custom layout's parts, in order, each its id, or
                   its id and ":off" when it is hidden.
     cardHead      the custom layout's top row: four places, each a
                   measure's id or "" for none.
     cardSections  the ids of the sections of More about this run that are
                   hidden (earned, words, chart, keys, compared, run);
                   all are shown when it is missing. Not part of a
                   layout: a preset or Custom shows the same sections.
     cardChart     the custom layout's chart: { speed, raw, errors }
                   switches for its three lines, smooth ("off", "light"
                   or "strong") and height ("short", "medium", "tall").
   A preset is a fixed layout, written out below. Choosing one leaves the
   custom layout as it was, so Custom brings it back. Any change made in
   the editor starts from the layout in use and makes it the custom one,
   so the card then says Custom. Nothing here changes what is measured,
   saved or shared: the shared picture keeps its own layout
   (share/result-link.js). */

import { getActive, updateActive } from "../profiles.js";
import { Analytics } from "../analytics.js";

/* The parts, in the order of the owner's list. Five are numbers: each
   is shown in the top row when it is one of the top row's measures, and
   otherwise in a row of smaller numbers at its own place. */
export const PARTS = ["speed", "accuracy", "raw", "consistency", "time", "chart", "xp", "pb", "missed", "details", "actions"];
export const NUMBER_PARTS = new Set(["speed", "accuracy", "raw", "consistency", "time"]);
export const PART_NAMES = {
  speed: "Speed", accuracy: "Accuracy", raw: "Raw speed", consistency: "Consistency", time: "Time",
  chart: "Chart", xp: "XP change", pb: "Personal best", missed: "Missed words", details: "Details", actions: "Actions",
};
/* Every measure the top row can show. */
export const MEASURES = ["speed", "cpm", "accuracy", "raw", "consistency", "errors", "time", "xp"];
export const HEAD_SLOTS = 4;
export const PRESETS = ["minimal", "standard", "everything"];
export const PRESET_NAMES = { minimal: "Minimal", standard: "Standard", everything: "Everything", custom: "Custom" };
export const CHART_LINES = ["speed", "raw", "errors"];
/* Smoothing is the width, in seconds, of the average the raw line is
   drawn with (engine/metrics.js, analyseRun's `smooth`). Light is the
   three seconds the chart always had. */
export const SMOOTHING = { off: 1, light: 3, strong: 7 };
export const HEIGHTS = ["short", "medium", "tall"];
const DEFAULT_CHART = { speed: true, raw: true, errors: true, smooth: "light", height: "medium" };

const parts = (order, off) => order.map((id) => ({ id, on: !off.includes(id) }));
/* Standard is the board's card (plans/apple-sitewide.md, phase 3; 22
   November 2026): what the run was and the personal best in one small
   line, the speed very large, three numbers under it (accuracy, raw
   speed and time), the chart, the actions, and More about this run
   (Details). Release 201 (the owner's approval of 28 November 2026):
   time takes mistakes' place under the speed, and Mistakes is the first
   row of Details. The time typed today stays in Details (practice-boot.js,
   its Time row); consistency and XP stay there, as they were. */
const STANDARD_ORDER = ["pb", "speed", "accuracy", "raw", "time", "chart", "actions", "consistency", "xp", "missed", "details"];
const LAYOUTS = {
  standard: {
    parts: parts(STANDARD_ORDER, ["consistency", "xp", "missed"]),
    head: ["speed", "accuracy", "raw", "time"],
    chart: { ...DEFAULT_CHART },
  },
  minimal: {
    parts: parts(STANDARD_ORDER, ["time", "chart", "raw", "consistency", "xp", "missed", "details"]),
    head: ["speed", "accuracy", "", ""],
    chart: { ...DEFAULT_CHART },
  },
  everything: {
    parts: parts(["pb", "speed", "accuracy", "time", "raw", "consistency", "chart", "xp", "missed", "actions", "details"], []),
    head: ["speed", "accuracy", "time", "errors"],
    chart: { ...DEFAULT_CHART },
  },
};
const copy = (l) => ({ parts: l.parts.map((p) => ({ ...p })), head: l.head.slice(), chart: { ...l.chart } });
export const presetLayout = (name) => copy(LAYOUTS[PRESETS.includes(name) ? name : "standard"]);

/* Any stored value, read tolerantly: unknown parts and measures are
   dropped, a part the list does not name is added where Standard has
   it, shown or hidden as Standard has it. */
function readParts(v) {
  const seen = new Set();
  const out = [];
  for (const raw of Array.isArray(v) ? v : []) {
    const [id, flag] = String(raw).split(":");
    if (!PARTS.includes(id) || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, on: flag !== "off" });
  }
  if (!out.length) return presetLayout("standard").parts;
  for (const p of LAYOUTS.standard.parts) if (!seen.has(p.id)) out.push({ ...p });
  return out;
}
function readHead(v, fallback) {
  if (!Array.isArray(v)) return fallback.slice();
  const out = [];
  for (let i = 0; i < HEAD_SLOTS; i++) {
    const m = String(v[i] == null ? "" : v[i]);
    out.push(MEASURES.includes(m) && !out.includes(m) ? m : "");
  }
  return out;
}
function readChart(v) {
  const c = v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const out = { ...DEFAULT_CHART };
  for (const k of CHART_LINES) if (typeof c[k] === "boolean") out[k] = c[k];
  if (c.smooth in SMOOTHING) out.smooth = c.smooth;
  if (HEIGHTS.includes(c.height)) out.height = c.height;
  return out;
}

export const presetOf = (prefs) => {
  const v = prefs && prefs.resultsCard;
  return v === "custom" || PRESETS.includes(v) ? v : "standard";
};
/* The layout in use: { preset, parts: [{ id, on }], head: [4 places],
   chart: {...} }. */
export function cardLayout(prefs) {
  const p = prefs || {};
  const preset = presetOf(p);
  if (preset !== "custom") return { preset, ...presetLayout(preset) };
  return { preset, parts: readParts(p.cardParts), head: readHead(p.cardHead, LAYOUTS.standard.head), chart: readChart(p.cardChart) };
}
const prefsNow = () => ((getActive() || {}).preferences) || {};
export const partOn = (layout, id) => !!(layout.parts.find((p) => p.id === id) || {}).on;
/* The measures the top row draws, in order: a number part that is
   hidden is hidden there too. */
export const headMeasures = (layout) => layout.head.filter((m) => m && (!NUMBER_PARTS.has(m) || partOn(layout, m)));

/* ---------------- writing ---------------- */

/* The sections of More about this run (practice-boot.js), in order, each
   with its name; Settings can show or hide each. */
export const SECTIONS = ["earned", "words", "chart", "keys", "compared", "run"];
export const SECTION_NAMES = { earned: "Earned", words: "Words", chart: "Chart", keys: "Keys", compared: "Compared with you", run: "This run" };
export const hiddenSections = (prefs) => {
  const v = prefs && prefs.cardSections;
  return Array.isArray(v) ? SECTIONS.filter((id) => v.includes(id)) : [];
};
const CARD_KEYS = ["resultsCard", "cardParts", "cardHead", "cardChart", "cardSections"];
const encodeParts = (list) => list.map((p) => (p.on ? p.id : `${p.id}:off`));
function save(mut) {
  return !!updateActive((p) => {
    p.preferences = p.preferences || {};
    mut(p.preferences);
    return p;
  });
}
/* A preset, or Custom (the custom layout as it was kept). */
export function writeCardPreset(name) {
  const v = name === "custom" || PRESETS.includes(name) ? name : "standard";
  const ok = save((pr) => { pr.resultsCard = v; });
  Analytics.prefToggled({ key: "resultsCard", value: v });
  return ok;
}
/* Show or hide one section of More about this run. */
export function writeCardSection(id, on) {
  if (!SECTIONS.includes(id)) return false;
  return save((pr) => {
    const hidden = hiddenSections(pr).filter((x) => x !== id);
    if (!on) hidden.push(id);
    if (hidden.length) pr.cardSections = SECTIONS.filter((x) => hidden.includes(x)); else delete pr.cardSections;
  });
}
/* A change to the layout in use, which becomes the custom one. `mut`
   gets a copy of the layout to change. */
export function editCardLayout(mut) {
  const next = cardLayout(prefsNow());
  mut(next);
  return save((pr) => {
    pr.resultsCard = "custom";
    pr.cardParts = encodeParts(next.parts);
    pr.cardHead = next.head.slice(0, HEAD_SLOTS);
    pr.cardChart = { ...next.chart };
  });
}
export const writeCardPart = (id, on) => editCardLayout((l) => {
  const p = l.parts.find((x) => x.id === id);
  if (p) p.on = !!on;
});
export const writeCardOrder = (ids) => editCardLayout((l) => {
  const byId = new Map(l.parts.map((p) => [p.id, p]));
  const next = ids.map((id) => byId.get(id)).filter(Boolean);
  for (const p of l.parts) if (!next.includes(p)) next.push(p);
  l.parts = next;
});
/* One place in the top row. A measure chosen here leaves any other
   place it held, and a hidden number part is shown again: choosing it
   is asking to see it. */
export const writeCardHead = (slot, measure) => editCardLayout((l) => {
  const m = MEASURES.includes(measure) ? measure : "";
  if (m) l.head = l.head.map((x) => (x === m ? "" : x));
  l.head[slot] = m;
  if (m && NUMBER_PARTS.has(m)) { const p = l.parts.find((x) => x.id === m); if (p) p.on = true; }
});
export const writeCardChart = (key, value) => editCardLayout((l) => {
  if (CHART_LINES.includes(key)) l.chart[key] = !!value;
  else if (key === "smooth" && value in SMOOTHING) l.chart.smooth = value;
  else if (key === "height" && HEIGHTS.includes(value)) l.chart.height = value;
});

/* For the command line in Search: how each of the editor's controls is
   read and saved, by its id, in the shape its writerFor() takes, or
   null for any other control. Undo puts every card setting back as it
   was. */
const CHART_IDS = { "pref-cardChartSpeed": "speed", "pref-cardChartRaw": "raw", "pref-cardChartErrors": "errors", "pref-cardChartSmooth": "smooth", "pref-cardChartHeight": "height" };
export function cardWriter(id) {
  let get = null, write = null;
  if (id === "pref-resultsCard") { get = () => presetOf(prefsNow()); write = writeCardPreset; }
  const show = /^pref-cardShow-(.+)$/.exec(id);
  if (show && PARTS.includes(show[1])) { get = () => partOn(cardLayout(prefsNow()), show[1]); write = (on) => writeCardPart(show[1], on); }
  const sec = /^pref-cardSection-(.+)$/.exec(id);
  if (sec && SECTIONS.includes(sec[1])) { get = () => !hiddenSections(prefsNow()).includes(sec[1]); write = (on) => writeCardSection(sec[1], on); }
  const head = /^pref-cardHead([1-4])$/.exec(id);
  if (head) { const i = Number(head[1]) - 1; get = () => cardLayout(prefsNow()).head[i] || ""; write = (v) => writeCardHead(i, v); }
  if (id in CHART_IDS) { const k = CHART_IDS[id]; get = () => cardLayout(prefsNow()).chart[k]; write = (v) => writeCardChart(k, v); }
  if (!get) return null;
  return {
    get,
    set: (v) => {
      const had = Object.fromEntries(CARD_KEYS.map((k) => [k, prefsNow()[k]]));
      const ok = write(v);
      return { key: "resultsCard", ok, undo: () => save((pr) => { for (const k of CARD_KEYS) { if (had[k] === undefined) delete pr[k]; else pr[k] = had[k]; } }) };
    },
  };
}

/* ---------------- laying out a card ---------------- */

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

/* One number: `m` is { value, label }, already in the person's unit and
   with their decimals. It shows its name, so it has no tooltip
   (plans/quiet.md, decision 3); a caller that still passes `tip` gets
   one. `sub` is a smaller line under the name, such as the time typed
   today under a run's time (release 91). `valueHtml`, when given, is
   trusted markup for the value: the dash, with its words for a screen
   reader, of a consistency a run does not have (release 241). The
   line under Mistakes, how many were fixed (release 256), is
   .results__fixed, after a comma only a screen reader hears ("1
   mistake, 1 fixed"), so a sync that brings the time typed today up to
   date (.results__today) leaves it alone. */
export function metricHtml(id, m) {
  const sub = !m.sub ? "" : id === "errors"
    ? `<span class="visually-hidden">,</span> <span class="results__fixed">${esc(m.sub)}</span>`
    : `<span class="results__today">${esc(m.sub)}</span>`;
  return `<div class="results__metric" data-measure="${id}"${m.tip ? ` data-tip="${esc(m.tip)}"` : ""}><span class="results__value">${m.valueHtml || esc(m.value)}</span><span class="results__label">${esc(m.label)}</span>${sub}</div>`;
}
/* The top row (the board's card, phase 3): a short line of what the run
   was (data.leadHtml) with the personal best in it when the best comes
   first among the parts; the first measure very large; the other
   measures in a row under it; and the quiet lines under them
   (data.metaHtml: the rank, the crowd and the like). */
function headHtml(layout, data, pbInHead) {
  const list = headMeasures(layout).filter((id) => data.measures[id]);
  const [first, ...after] = list;
  /* A mode's own measure (data.beside: Number pad's keystrokes per
     hour, release 217) comes right after the first number, whatever
     the layout. */
  const rest = [...(data.beside || []).filter((id) => data.measures[id] && !list.includes(id)), ...after];
  const f = first ? data.measures[first] : null;
  /* The personal best has a line of its own above the test's name (the
     owner, November 29, 2026); with none, the name stands alone. */
  const lead = data.leadHtml || "";
  const best = pbInHead && data.pbHtml ? data.pbHtml : "";
  /* Standard keeps the time typed today in Details, under the time
     there, so the three numbers stay one line tall. */
  /* Mistakes fixed (release 256) likewise stays in Details there. */
  const measureOf = (id) => ((id === "time" || id === "errors") && layout.preset === "standard" ? { ...data.measures[id], sub: "" } : data.measures[id]);
  return (data.who ? `<div class="results__who" data-who></div>` : "")
    + (best ? `<div class="results__lead results__lead--best">${best}</div>` : "")
    + (lead ? `<div class="results__lead">${lead}</div>` : "")
    /* --len, the figure's characters: a long one ("9,335.78" wph) is set
       smaller, so it never runs past a phone's edge (results-card.css). */
    + (f ? `<p class="results__title" data-measure="${first}" style="--len:${Math.max(4, String(f.value == null ? "" : f.value).length)}"${f.tip ? ` data-tip="${esc(f.tip)}"` : ""}><span class="results__title-num">${f.valueHtml || esc(f.value)}</span> <small class="results__title-unit">${esc(f.label)}</small></p>` : "")
    + (rest.length ? `<div class="results__side">${rest.map((id) => metricHtml(id, measureOf(id))).join("")}</div>` : "")
    + (data.coins ? `<div class="results__earned-slot" data-earned-slot></div>` : "")
    + (data.metaHtml || "")
    /* Room for the one line that may come after the card is drawn (the
       rank, the crowd, the site's book): kept from the first paint so
       nothing below it moves when it arrives. */
    + (data.late ? `<div class="results__late" data-late>${data.lateHtml || ""}</div>` : "");
}

/* Lay a drawn card out. `card` holds `.results__head` and
   `.results__parts`, whose children carry data-part (the chart, xp,
   missed, details, actions); the numbers and the personal best are made
   here from `data` ({ measures, pbHtml, leadHtml, metaHtml }). A hidden part is
   kept, marked data-off, so its buttons still answer (Enter presses the
   first action whether the actions show or not) and the replay and
   share keep working; it is drawn nowhere. Nodes are moved only when
   their order changes, so a replay playing or a focused control in
   Details is left alone. */
export function arrangeCard(card, layout, data) {
  if (!card || !data) return;
  const head = card.querySelector(".results__head");
  const box = card.querySelector(".results__parts");
  if (!head || !box) return;
  const inHead = new Set(headMeasures(layout));
  const visible = (p) => p.on && !(NUMBER_PARTS.has(p.id) && inHead.has(p.id));
  /* The personal best sits beside the first number when nothing shown
     comes before it among the parts. */
  const pbAt = layout.parts.findIndex((p) => p.id === "pb");
  const pbInHead = partOn(layout, "pb") && layout.parts.slice(0, pbAt).every((p) => !visible(p) || !blockShown(card, p.id, data));
  head.innerHTML = headHtml(layout, data, pbInHead);
  /* The person who typed it, and the coins the run earned, are live
     nodes (practice-boot.js: their picture draws late and their number
     counts up), kept across a new layout. The editor's preview, drawn
     while the card is on the page, gets copies. */
  for (const [key, sel] of [["who", "[data-who]"], ["coins", "[data-earned-slot]"]]) {
    const slot = head.querySelector(sel), node = data[key];
    if (slot && node) slot.append(node.isConnected && !card.contains(node) ? node.cloneNode(true) : node);
  }

  /* The best effect the person wears (practice-boot.js, paintBestEffect)
     is kept the same way: a later line (the rank, the crowd, a board's
     answer) lays the card out again, and the effect must neither vanish
     nor start over. Taken out and put back, a CSS animation starts at
     its first frame, so each is set to the time the effect has run. */
  const fx = data.fx;
  if (fx && !fx.isConnected) {
    head.append(fx);
    if (fx._fxAt != null && fx.getAnimations) {
      const ran = Math.max(0, document.timeline.currentTime - fx._fxAt);
      for (const a of fx.getAnimations({ subtree: true })) { try { a.currentTime = ran; } catch { /* a still frame */ } }
    }
  }

  box.querySelectorAll("[data-part-made]").forEach((el) => el.remove());
  const want = [];
  let numbers = null;
  for (const p of layout.parts) {
    if (NUMBER_PARTS.has(p.id)) {
      if (!visible(p) || !data.measures[p.id]) continue;
      if (!numbers) {
        numbers = document.createElement("div");
        numbers.className = "results__metrics results__numbers";
        numbers.dataset.partMade = "numbers";
        want.push(numbers);
      }
      numbers.insertAdjacentHTML("beforeend", metricHtml(p.id, data.measures[p.id]));
      continue;
    }
    numbers = null;
    if (p.id === "pb") {
      if (p.on && !pbInHead && data.pbHtml) {
        const line = document.createElement("p");
        line.className = "results__pb";
        line.dataset.partMade = "pb";
        line.innerHTML = data.pbHtml;
        want.push(line);
      }
      continue;
    }
    const el = box.querySelector(`:scope > [data-part="${p.id}"]`);
    if (!el) continue;
    if (p.on) el.removeAttribute("data-off"); else el.setAttribute("data-off", "");
    /* New achievements are one line just above Details. */
    if (p.id === "details") { const ach = box.querySelector(":scope > .results__achievements"); if (ach) want.push(ach); }
    want.push(el);
    /* The Assembly's quiet line sits just below the actions. */
    if (p.id === "actions") { const a = box.querySelector(":scope > .results__assembly"); if (a) want.push(a); }
  }
  /* Whatever is left (achievements with Details gone from the list)
     goes last, in the order it had. */
  for (const el of box.children) if (!want.includes(el)) want.push(el);
  const now = [...box.children];
  if (now.length !== want.length || now.some((el, i) => el !== want[i])) {
    want.forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null); });
  }
  /* The chart's height (results-card.css); its lines and smoothing are
     the chart's own (chartInput). Every line off is a chart with
     nothing in it: the chart goes. */
  if (CHART_LINES.every((k) => !layout.chart[k])) { const c = box.querySelector(':scope > [data-part="chart"]'); if (c) c.setAttribute("data-off", ""); }
  if (layout.chart.height !== "medium") card.setAttribute("data-chart-height", layout.chart.height); else card.removeAttribute("data-chart-height");
  /* The run's time, and the time typed today, have a row in Details for
     a layout that does not show the time on the card (Standard). */
  const timeShown = !!data.measures.time && (inHead.has("time") || partOn(layout, "time"));
  const timeInCard = timeShown && layout.preset !== "standard";
  card.querySelectorAll("[data-time-row]").forEach((el) => { el.hidden = timeInCard; });
  /* Mistakes is the first row of Details, unless the top row shows it. */
  card.querySelectorAll("[data-errors-row]").forEach((el) => { el.hidden = inHead.has("errors"); });
  card.dataset.layout = layout.preset;
}
/* What the chart is drawn with (stats/run-detail.js, mountRunDetail):
   its lines and the raw line's smoothing. */
export const chartInput = (layout) => ({
  smooth: SMOOTHING[layout.chart.smooth],
  lines: { speed: !!layout.chart.speed, raw: !!layout.chart.raw, errors: !!layout.chart.errors },
});
/* Whether a block part takes room on this card: a hidden or empty one
   does not, so the personal best can still sit beside the speed. */
function blockShown(card, id, data) {
  if (NUMBER_PARTS.has(id)) return !!data.measures[id];
  if (id === "pb") return false;
  const el = card.querySelector(`.results__parts > [data-part="${id}"]`);
  return !!el && !el.hidden && el.childNodes.length > 0;
}
