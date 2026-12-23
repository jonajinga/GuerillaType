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
     cardSections  what is hidden in Details, by id (SECTION_PARTS
                   below, and NOW); all is shown when it is missing.
                   Not part of a layout: a preset or Custom shows the
                   same sections.
     cardChart     the custom layout's chart: smooth ("off", "light" or
                   "strong") and height ("short", "medium", "tall"). Its
                   speed, raw and errors are the lines as they were kept
                   until December 23, 2026.
     charts        which of the chart's lines show, and what else was
                   chosen on it (util/chart-choices.js). Not part of a
                   layout: turning a line off does not make it Custom.
   A preset is a fixed layout, written out below. Choosing one leaves the
   custom layout as it was, so Custom brings it back. Any change made in
   the editor starts from the layout in use and makes it the custom one,
   so the card then says Custom. Nothing here changes what is measured,
   saved or shared: the shared picture keeps its own layout
   (share/result-link.js). */

import { getActive, updateActive } from "../profiles.js";
import { Analytics } from "../analytics.js";
import { RUN_LINES, runChoices, putRunChoices } from "./chart-choices.js";

/* The parts, in the order of the owner's list. Five are numbers: each
   is shown in the top row when it is one of the top row's measures, and
   otherwise in a row of smaller numbers at its own place. */
/* XP change and Missed words were parts until the owner's word of
   December 12, 2026 ("XP belongs in the earned section of the results
   card and missed words belongs in the word section"): XP is now a row
   of Earned and Missed words a row of Words, in Details.
   A stored layout that names them reads without them (readParts). */
/* Earned is one since December 22, 2026: until then no layout could hide
   what a run earned. */
export const PARTS = ["speed", "accuracy", "raw", "consistency", "time", "pb", "earned", "details", "actions"];
export const NUMBER_PARTS = new Set(["speed", "accuracy", "raw", "consistency", "time"]);
export const PART_NAMES = {
  speed: "Speed", accuracy: "Accuracy", raw: "Raw speed", consistency: "Consistency", time: "Time",
  pb: "Personal best", earned: "Earned", details: "Details", actions: "Actions",
};
/* Every measure the top row can show. */
export const MEASURES = ["speed", "cpm", "accuracy", "raw", "consistency", "errors", "time", "xp"];
export const HEAD_SLOTS = 4;
export const PRESETS = ["minimal", "standard", "everything"];
export const PRESET_NAMES = { minimal: "Minimal", standard: "Standard", everything: "Everything", custom: "Custom" };
export const CHART_LINES = RUN_LINES;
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
   speed and time), the chart, the actions, and Details
   (Details). Release 201 (the owner's approval of 28 November 2026):
   time takes mistakes' place under the speed, and Mistakes is the first
   row of Details. The time typed today is a row of Against your record;
   consistency stays in Details, and XP is in its Earned section. */
const STANDARD_ORDER = ["speed", "pb", "accuracy", "raw", "time", "earned", "actions", "consistency", "details"];
const LAYOUTS = {
  standard: {
    parts: parts(STANDARD_ORDER, ["consistency"]),
    head: ["speed", "accuracy", "raw", "time"],
    chart: { ...DEFAULT_CHART },
  },
  minimal: {
    /* Minimal has nothing of what the run earned, and Details closed: with
       it gone the replay, the tags, and What to train had no way in. */
    parts: parts(STANDARD_ORDER, ["time", "raw", "consistency", "earned"]),
    head: ["speed", "accuracy", "", ""],
    chart: { ...DEFAULT_CHART },
  },
  everything: {
    parts: parts(["speed", "pb", "accuracy", "time", "raw", "consistency", "earned", "actions", "details"], []),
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
  for (const p of LAYOUTS.standard.parts) {
    if (seen.has(p.id)) continue;
    /* Earned goes where it stood before it was a part: over the buttons. */
    const at = p.id === "earned" ? out.findIndex((x) => x.id === "actions" || x.id === "details") : -1;
    out.splice(at < 0 ? out.length : at, 0, { ...p });
  }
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
  const layout = preset !== "custom" ? presetLayout(preset)
    : { parts: readParts(p.cardParts), head: readHead(p.cardHead, LAYOUTS.standard.head), chart: readChart(p.cardChart) };
  /* The lines are the chart's own, whatever the layout. */
  const { off } = runChoices(p);
  for (const k of CHART_LINES) layout.chart[k] = !off.includes(k);
  return { preset, ...layout };
}
const prefsNow = () => ((getActive() || {}).preferences) || {};
export const partOn = (layout, id) => !!(layout.parts.find((p) => p.id === id) || {}).on;
/* The measures the top row draws, in order: a number part that is
   hidden is hidden there too. */
export const headMeasures = (layout) => layout.head.filter((m) => m && (!NUMBER_PARTS.has(m) || partOn(layout, m)));

/* ---------------- writing ---------------- */

/* The sections of Details (practice-boot.js), in order, each with its
   name; Settings can show or hide each. */
export const SECTIONS = ["coaching", "compared", "chart", "words", "replay", "earned", "missions", "run"];
export const SECTION_NAMES = { coaching: "What to train", compared: "Against your record", chart: "Speed", words: "Words", replay: "Replay", earned: "Earned", missions: "Missions", run: "Run log" };
/* What each holds that can be hidden. Until December 22, 2026 Keys was a
   section with a switch of its own, and the replay was in the last one. What
   a person hid then stays hidden: Keys in What to train, and the replay with
   Run log. Missions was the last part of Earned for one day, and always had
   an id of its own here, so whoever hid it, by itself or with Earned, has it
   hidden still. A section's switch is on while any of it shows, and moves
   all of it. */
export const SECTION_PARTS = { coaching: ["coaching", "keys"], compared: ["compared"], chart: ["chart"], words: ["words"], replay: ["replay"], earned: ["earned"], missions: ["missions"], run: ["run"] };
const HIDEABLE = SECTIONS.flatMap((id) => SECTION_PARTS[id]);
/* Written with the list since the replay left the last section: a list
   without it is an older one, whose "run" means the replay too. The mark did
   not change when Missions stood alone again: every id means what it did, and
   an older copy of the site on another device would misread a new mark. */
const NOW = "sections:7";
export function hiddenParts(prefs) {
  const v = prefs && Array.isArray(prefs.cardSections) ? prefs.cardSections : [];
  const out = new Set(HIDEABLE.filter((id) => v.includes(id)));
  if (out.has("run") && !v.includes(NOW)) out.add("replay");
  /* Its advice had a second switch, under Numbers and charts. */
  if (prefs && prefs.coachCard === false) out.add("coaching");
  return out;
}
export const hiddenSections = (prefs) => {
  const off = hiddenParts(prefs);
  return SECTIONS.filter((id) => SECTION_PARTS[id].every((p) => off.has(p)));
};
const CARD_KEYS = ["resultsCard", "cardParts", "cardHead", "cardChart", "cardSections", "coachCard", "charts"];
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
/* Show or hide one section of Details. */
export function writeCardSection(id, on) {
  if (!SECTIONS.includes(id)) return false;
  return save((pr) => {
    const hidden = hiddenParts(pr);
    for (const part of SECTION_PARTS[id]) { if (on) hidden.delete(part); else hidden.add(part); }
    if (id === "coaching" && on && pr.coachCard === false) pr.coachCard = true;
    if (hidden.size) pr.cardSections = [...HIDEABLE.filter((x) => hidden.has(x)), NOW]; else delete pr.cardSections;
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
    /* The lines the older layout kept stay as they are once the chart keeps
       its own; until then, those in use, so nothing changes with this. */
    const own = !!(pr.charts && pr.charts.run && Array.isArray(pr.charts.run.off));
    pr.cardChart = own ? { ...pr.cardChart, smooth: next.chart.smooth, height: next.chart.height } : { ...next.chart };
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
/* A line is a choice on the chart and leaves the layout alone; the smoothing
   and the height are the layout's. */
export const writeCardChart = (key, value) => (CHART_LINES.includes(key) ? save((pr) => {
  const { off } = runChoices(pr);
  putRunChoices(pr, { off: value ? off.filter((k) => k !== key) : [...off, key] });
}) : editCardLayout((l) => {
  if (key === "smooth" && value in SMOOTHING) l.chart.smooth = value;
  else if (key === "height" && HEIGHTS.includes(value)) l.chart.height = value;
}));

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

const touchOnly = () => { try { return matchMedia("(hover: none) and (pointer: coarse)").matches; } catch { return false; } };

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

/* One number: `m` is { value, label }, already in the person's unit and
   with their decimals. It shows its name, so it has no tooltip
   (plans/quiet.md, decision 3); a caller that still passes `tip` gets
   one. `sub` is a smaller line under the name. `valueHtml`, when given, is
   trusted markup for the value: the dash, with its words for a screen
   reader, of a consistency a run does not have (release 241). The
   line under Mistakes, how many were fixed (release 256), is
   .results__fixed, after a comma only a screen reader hears ("1
   mistake, 1 fixed"), so it reads as one phrase. */
export function metricHtml(id, m) {
  const sub = m.sub ? `<span class="visually-hidden">,</span> <span class="results__fixed">${esc(m.sub)}</span>` : "";
  return `<div class="results__metric" data-measure="${id}"${m.tip ? ` data-tip="${esc(m.tip)}"` : ""}><span class="results__value">${m.valueHtml || esc(m.value)}</span><span class="results__label">${esc(m.label)}</span>${sub}</div>`;
}
/* The top row (the board's card, phase 3): a short line of what the run
   was (data.leadHtml); the first measure very large; the verdict under
   it when no part shown lower comes before it (data.pbHtml); the other
   measures in a row under it; and the quiet lines under them
   (data.metaHtml: the rank, the crowd and the like). */
function headHtml(layout, data, pbInHead, earnedInHead) {
  const list = headMeasures(layout).filter((id) => data.measures[id]);
  const [first, ...after] = list;
  /* A mode's own measure (data.beside: Number pad's keystrokes per
     hour, release 217) comes right after the first number, whatever
     the layout. */
  const rest = [...(data.beside || []).filter((id) => data.measures[id] && !list.includes(id)), ...after];
  const f = first ? data.measures[first] : null;
  /* The verdict has a line of its own right under the speed (the owner,
     December 22, 2026), so the first thing read is the number; and why a
     run set no best comes under the figures (data.whyHtml). */
  const lead = data.leadHtml || "";
  const best = pbInHead && data.pbHtml ? data.pbHtml : "";
  /* Mistakes fixed (release 256) stays in Details in Standard. */
  const measureOf = (id) => (id === "errors" && layout.preset === "standard" ? { ...data.measures[id], sub: "" } : data.measures[id]);
  return (data.who ? `<div class="results__who" data-who></div>` : "")
    + (lead ? `<div class="results__lead">${lead}</div>` : "")
    /* --len, the figure's characters: a long one ("9,335.78" wph) is set
       smaller, so it never runs past a phone's edge (results-card.css). */
    + (f ? `<p class="results__title" data-measure="${first}" style="--len:${Math.max(4, String(f.value == null ? "" : f.value).length)}"${f.tip ? ` data-tip="${esc(f.tip)}"` : ""}><span class="results__title-num">${f.valueHtml || esc(f.value)}</span> <small class="results__title-unit">${esc(f.label)}</small></p>` : "")
    /* A ranked run's verdict is its place (pages/ranked-run.js), whatever
       the layout; a new best it set comes under the figures. */
    + (data.rankedVerdict ? `<div class="results__lead results__lead--best" data-ranked-slot></div>` : best ? `<div class="results__lead results__lead--best">${best}</div>` : "")
    + (rest.length ? `<div class="results__side">${rest.map((id) => metricHtml(id, measureOf(id))).join("")}</div>` : "")
    + (data.rankedVerdict && best ? `<div class="results__lead results__lead--best">${best}</div>` : "")
    + (data.whyHtml || "")
    + (data.rankedNote ? `<div class="results__ranked-note" data-ranked-note></div>` : "")
    + (data.coins && earnedInHead ? `<div class="results__earned-slot" data-earned-slot></div>` : "")
    + (data.metaHtml || "")
    /* Room for the one line that may come after the card is drawn (the
       rank, the crowd, the site's book): kept from the first paint so
       nothing below it moves when it arrives. */
    + (data.late ? `<div class="results__late" data-late>${data.lateHtml || ""}</div>` : "");
}

/* Lay a drawn card out. `card` holds `.results__head` and
   `.results__parts`, whose children carry data-part (details,
   actions); the numbers and the personal best are made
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
  /* The verdict sits under the first number when nothing shown below the
     top row comes before it among the parts. */
  const pbAt = layout.parts.findIndex((p) => p.id === "pb");
  const pbInHead = partOn(layout, "pb") && layout.parts.slice(0, pbAt).every((p) => !visible(p) || !blockShown(card, p.id, data));
  /* What the run earned stands in the head the same way. */
  const earnedAt = layout.parts.findIndex((p) => p.id === "earned");
  const earnedInHead = partOn(layout, "earned") && layout.parts.slice(0, earnedAt).every((p) => !visible(p) || !blockShown(card, p.id, data));
  head.innerHTML = headHtml(layout, data, pbInHead, earnedInHead);
  head.toggleAttribute("data-uncounted", !!data.uncounted);
  /* The person who typed it, and the coins the run earned, are live
     nodes (practice-boot.js: their picture draws late and their number
     counts up), kept across a new layout. The editor's preview, drawn
     while the card is on the page, gets copies. */
  for (const [key, sel] of [["who", "[data-who]"], ["coins", "[data-earned-slot]"], ["rankedVerdict", "[data-ranked-slot]"], ["rankedNote", "[data-ranked-note]"]]) {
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
    if (p.id === "earned") {
      if (p.on && !earnedInHead && data.coins) {
        const slot = document.createElement("div");
        slot.className = "results__earned-slot";
        slot.dataset.partMade = "earned";
        slot.append(data.coins.isConnected && !card.contains(data.coins) ? data.coins.cloneNode(true) : data.coins);
        want.push(slot);
      }
      continue;
    }
    const el = box.querySelector(`:scope > [data-part="${p.id}"]`);
    if (!el) continue;
    /* On a touch screen the first button stays when the actions are hidden:
       there is no Enter to press in its place. */
    const mainStays = p.id === "actions" && !p.on && touchOnly();
    el.toggleAttribute("data-main-only", mainStays);
    if (p.on || mainStays) el.removeAttribute("data-off"); else el.setAttribute("data-off", "");
    /* New achievements are one line just above Details. */
    if (p.id === "details") { const ach = box.querySelector(":scope > .results__achievements"); if (ach) want.push(ach); }
    want.push(el);
    /* A quote board's answer (lb/quote-board.js) and the Assembly's quiet
       line sit just below the actions, and stay there when a later line
       lays the card out again. */
    if (p.id === "actions") for (const sel of [".results__quote-result", ".results__assembly"]) { const a = box.querySelector(`:scope > ${sel}`); if (a) want.push(a); }
  }
  /* Whatever is left (achievements with Details gone from the list)
     goes last, in the order it had. */
  for (const el of box.children) if (!want.includes(el)) want.push(el);
  const now = [...box.children];
  if (now.length !== want.length || now.some((el, i) => el !== want[i])) {
    want.forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null); });
  }
  /* The chart's height (results-card.css); its lines and smoothing are
     the chart's own (chartInput). The chart is drawn in the Speed section
     of Details (practice-boot.js), no longer on the card's
     face, so the Chart part below has no node here to place. */
  if (layout.chart.height !== "medium") card.setAttribute("data-chart-height", layout.chart.height); else card.removeAttribute("data-chart-height");
  /* Mistakes is the first row of Details, unless the top row shows it. */
  card.querySelectorAll("[data-errors-row]").forEach((el) => { el.hidden = inHead.has("errors"); });
  card.dataset.layout = layout.preset;
}
/* What the chart is drawn with (stats/run-detail.js, mountRunDetail): the
   raw line's smoothing, and what the person chose on it. */
export const chartInput = (prefs) => ({ smooth: SMOOTHING[cardLayout(prefs).chart.smooth], choices: runChoices(prefs) });
/* Whether a block part takes room on this card: a hidden or empty one
   does not, so the personal best can still sit beside the speed. */
function blockShown(card, id, data) {
  if (NUMBER_PARTS.has(id)) return !!data.measures[id];
  if (id === "pb") return false;
  if (id === "earned") return !!data.coins;
  const el = card.querySelector(`.results__parts > [data-part="${id}"]`);
  return !!el && !el.hidden && el.childNodes.length > 0;
}
