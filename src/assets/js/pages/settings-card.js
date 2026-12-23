/* Settings > After a run > Results card: the editor of the card's
   layout (util/results-layout.js; the owner's request of 8 November
   2026). Edit on the results card opens it too, in the Settings dialog
   over the card (panels.js).

   The rows are the page's own markup (settings.njk), so the search and
   the command line find each one. This puts the parts in the profile's
   order, shows the layout in every control, saves each change through
   the layout's writers, and draws a preview: the run on the card when
   the dialog is open over one, and a sample run otherwise. Each change
   is said ("gt:results-card"), so a card under the dialog follows at
   once.

   Moving a part: drag it by its handle, or press its up or down arrow
   (buttons, so a screen reader and a keyboard reach them as any other).
   Each move is said in the status line: "Chart, 3 of 11." */

import { getActive } from "../profiles.js";
import { cardLayout, arrangeCard, partOn, writeCardPreset, writeCardPart, writeCardOrder, writeCardHead, writeCardChart, writeCardSection, hiddenSections, SECTIONS, PART_NAMES, PRESET_NAMES } from "../util/results-layout.js";
import { speedUnit, speedValue, unitTip } from "../util/speed-unit.js";
import { showDecimals, shownAccuracy, shownNumber } from "../util/number-look.js";
import { MARK_BACKSPACE } from "../share/codec.js";
import { runCoaching } from "../engine/coach/run.js";
import { RESULT_ICONS, RESULT_SECTIONS, coachingHtml, actionHtml, detailRowHtml, sectionHtml, missedCountHtml, partsHtml, earnedStackNode, wordsRowHtml, namesHtml } from "../util/results-card-view.js";
import { talliesHtml } from "../fx/tallies.js";
import { missionRowsHtml } from "../util/results-missions.js";

const CHART_CONTROLS = { "pref-cardChartSpeed": "speed", "pref-cardChartRaw": "raw", "pref-cardChartErrors": "errors", "pref-cardChartSmooth": "smooth", "pref-cardChartHeight": "height" };
const prefs = () => ((getActive() || {}).preferences) || {};

/* The sample run: thirty seconds of everyday words at about 72 wpm,
   with four slips, each fixed. Made the same way each time, so the
   preview does not change under the person. */
const SAMPLE_WORDS = "the people which through about would there their other could first water after where think little before right great still every place found under never while house world might again";
function sampleRun() {
  const target = SAMPLE_WORDS;
  const log = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const slips = new Set([24, 71, 130, 190]);
  [...target].forEach((ch, i) => {
    /* A slower stretch in the middle, then a quicker finish. */
    const pace = i > 80 && i < 120 ? 205 : i > 170 ? 150 : 168;
    if (slips.has(i)) { log.push([ch === "x" ? "q" : "x", Math.round(pace * (0.8 + rnd() * 0.4))]); log.push([MARK_BACKSPACE, 180]); }
    log.push([ch, Math.round(pace * (0.7 + rnd() * 0.6))]);
  });
  const ms = log.reduce((a, e) => a + e[1], 0);
  return { keylog: log, target, ms, prefs: {}, mode: "time", fromZero: true };
}
/* The sample run's skill reading, as the recorder writes it
   (engine/session-recorder.js), for the measured speed tally in the Earned
   section (stats/xp-view.js). */
const SAMPLE_XP = { track: "qwerty|keyboard", fed: true, provisional: false, xp: 7400, change: 40, level: 13, levelBefore: 13, wpm: 72, wpmBefore: 71.4, parts: [6120, 600, 280, 400] };
const SAMPLE_MISSED = ["which", "their", "every", "might"];
function sampleCard() {
  const unit = speedUnit();
  /* As the card shows its numbers: with Show decimals, to one place. */
  const dec = showDecimals(prefs());
  return {
    measures: {
      speed: { value: speedValue(72, unit), label: unit, tip: unitTip(unit) },
      cpm: { value: speedValue(72, "cpm"), label: "cpm" },
      accuracy: { value: `${shownAccuracy(96.4, dec)}%`, label: "accuracy" },
      raw: { value: speedValue(76, unit), label: `${unit} raw` },
      consistency: { value: `${shownNumber(81.2, dec)}%`, label: "consistency" },
      errors: { value: "4", label: "mistakes", sub: "4 fixed" },
      time: { value: "30s", label: "time" },
      xp: { value: speedValue(72, unit), label: `${unit} measured speed`, tip: `Up ${speedValue(0.6, unit)} ${unit}` },
    },
    pbHtml: `<span class="results__pr results__pr--lifetime">New personal best</span>`,
    missed: SAMPLE_MISSED,
    leadHtml: `<p class="results__meta">30 seconds · English 1k</p>`,
    /* What the run earned, under the numbers, as the card draws it. */
    /* With a supply drop: the crate, and its coins as "+N" over it. */
    coins: earnedStackNode({ coins: 12, speed: { value: speedValue(0.6, unit), unit }, service: 20, achievements: 1 }, 5),
    run: sampleRun(),
  };
}
/* The sample run's items in What to train, from the engine itself. */
function sampleCoaching() {
  return runCoaching({ wpm: 66, raw: 76, acc: 92, ms: 30000, chars: 190, mode: "time", eh: [4, 3, 3, 6] },
    {}, { now: Date.now(), unit: speedUnit(), runKeys: [{ k: "d", ms: 310, n: 9, missed: 3 }, { k: "m", ms: 280, n: 7, missed: 2 }, { k: "a", ms: 250, n: 12, missed: 2 }] });
}
/* The sample's sections of Details, closed, as the card
   draws them. */
function sampleSections(xpTip) {
  const unit = speedUnit();
  const rows = {
    /* A sample run's three items, as the card draws them. */
    coaching: [`<div class="results__row results__row--wide"><div class="results__row-body">${coachingHtml(sampleCoaching())}</div></div>`],
    earned: [talliesHtml({
      coins: { before: 1654, after: 1666, reasons: [] },
      xp: { speed: `${speedValue(72, unit)} ${unit}`, gain: `+${speedValue(0.6, unit)} ${unit}`, tip: xpTip, bar: { from: 40, to: 46 } },
      service: { allBefore: 52320, all: 52340, week: 2196, gain: 20 },
      honor: { before: 34, after: 35, lines: [{ text: "Steady hands", count: 1, desc: "Type a run at 95% accuracy or more." }] },
    })],
    missions: [`<div class="results__missions">${missionRowsHtml({ rows: [
      /* Two tasks this run moved: one near done, and one with the link
         that starts the exact test that finishes it (release 357). */
      { id: "sample-runs", kind: "weekly", name: "Type 15 runs", count: 12, n: 15, before: 11, gain: 1, near: true, left: 3, said: "Type 15 runs: 12/15, up 1 this run, 3 to go." },
      { id: "sample-time", kind: "daily", name: "Type 10 minutes", count: 7, n: 10, before: 6, gain: 1, near: true, left: 3, said: "Type 10 minutes: 7/10, up 1 this run, 3 to go.", finish: { text: "Take a 3-minute test", href: "/practice/?mode=time&duration=180" } },
    ], arrow: RESULT_ICONS.next })}</div>`],
    words: [detailRowHtml("Missed words", wordsRowHtml({ lead: missedCountHtml(SAMPLE_MISSED, SAMPLE_MISSED.length, 15), names: namesHtml(SAMPLE_MISSED) })), detailRowHtml("Characters", `<p class="run-detail__chars" data-errors-row><span class="run-detail__stat"><strong>4</strong> mistakes</span></p>`)],
    chart: [`<div class="results__row results__row--wide"><div class="results__row-body results__facts"><span>Raw <b class="results__fig">${speedValue(76, speedUnit())}</b></span></div></div>`],
    compared: [],
    replay: [],
    run: [detailRowHtml("Text", `<p class="results__note">English 1k, 15 words</p>`)],
  };
  return RESULT_SECTIONS.map(([id, title]) => (rows[id].length ? sectionHtml({ id, title, rows: rows[id] }) : "")).join("");
}

export function mountCardSettings({ signal, changed = () => {} } = {}) {
  const group = document.getElementById("results-card");
  const list = document.getElementById("card-parts");
  if (!group || !list) return { sync() {} };
  const on = (el, type, fn) => el && el.addEventListener(type, fn, signal ? { signal } : undefined);
  const presetSel = document.getElementById("pref-resultsCard");
  const heads = [1, 2, 3, 4].map((n) => document.getElementById(`pref-cardHead${n}`));
  const status = document.getElementById("card-editor-status");
  const stage = document.getElementById("card-preview");
  const caption = document.getElementById("card-preview-caption");
  const rows = () => [...list.querySelectorAll(":scope > .card-part")];
  const say = (msg) => { if (!status) return; status.textContent = ""; setTimeout(() => { status.textContent = msg; }, 30); };

  /* ---- the preview ---- */
  /* The run on the card, when this is the dialog over one
     (practice-boot.js, ttCardPreview), or the sample. */
  const live = typeof window.ttCardPreview === "function" && !!document.querySelector(".gt-panel[open] #results-card") ? window.ttCardPreview() : null;
  let data = live && live.run ? live : null;
  if (caption) caption.textContent = data ? "Preview, with the run you just typed" : "Preview, with a sample run";
  /* Drawn with the card's own markup (util/results-card-view.js), so the
     preview is the card. The run on the card brings its own parts; the
     sample has its own. The preview's ids go: it sits beside the card
     when the editor opens over one. */
  async function buildPreview() {
    if (!stage) return;
    if (!data) {
      /* The card's marks, which only the practice page carries: on
         Settings they come from /data/results-marks.json, as templates
         under the ids fx/coin-line.js reads. */
      if (!document.getElementById("tt-coin-mark")) {
        try {
          const marks = await (await fetch("/data/results-marks.json")).json();
          for (const [id, svg] of Object.entries(marks)) {
            if (document.getElementById(id)) continue;
            const t = document.createElement("template");
            t.id = id;
            t.innerHTML = svg;
            document.body.append(t);
          }
        } catch { /* the figures show without their marks */ }
      }
      let xpTip = "";
      try {
        const v = await import("../stats/xp-view.js");
        xpTip = v.xpTallyTip(SAMPLE_XP, speedUnit());
      } catch { /* the tally shows without its words */ }
      data = { ...sampleCard(), sectionsHtml: sampleSections(xpTip) };
    }
    const actions = [
      actionHtml(RESULT_ICONS.next, "Next test", {}, true),
      actionHtml(RESULT_ICONS.share, "Share", { attrs: "data-main" }),
      actionHtml(RESULT_ICONS.repeat, "Repeat", {}),
      actionHtml(RESULT_ICONS.target, "Practice my mistakes", {}),
    ];
    stage.innerHTML = `<div class="results results--run results--preview"><div class="results__head"></div>${partsHtml({
      actions,
      sections: data.sectionsHtml || "",
    })}</div>`;
    for (const el of stage.querySelectorAll("[id]")) el.removeAttribute("id");
    for (const el of stage.querySelectorAll("[aria-controls], [aria-labelledby], [aria-describedby]")) { el.removeAttribute("aria-controls"); el.removeAttribute("aria-labelledby"); el.removeAttribute("aria-describedby"); }
  }
  function drawPreview(layout) {
    if (!stage) return;
    const card = stage.querySelector(".results--preview");
    if (!card) return;
    /* The chart is drawn in the Chart section of Details,
       which is closed here, as on the card. */
    arrangeCard(card, layout, data);
    for (const el of card.querySelectorAll(".results__head [id]")) el.removeAttribute("id");
    /* The sections Settings hides, as the card hides them. */
    const hidden = hiddenSections(prefs());
    for (const sec of card.querySelectorAll(".results__section")) sec.hidden = hidden.includes(sec.dataset.section);
  }

  /* ---- the controls show the layout ---- */
  function syncMoves() {
    const rs = rows();
    rs.forEach((r, i) => {
      const [up, down] = r.querySelectorAll(".card-part__btn");
      if (up) up.disabled = i === 0;
      if (down) down.disabled = i === rs.length - 1;
    });
  }
  function sync() {
    const layout = cardLayout(prefs());
    if (presetSel) presetSel.value = layout.preset;
    heads.forEach((sel, i) => { if (sel) sel.value = layout.head[i] || ""; });
    const byId = new Map(rows().map((r) => [r.dataset.part, r]));
    layout.parts.forEach((p, i) => {
      const r = byId.get(p.id);
      if (!r) return;
      if (list.children[i] !== r) list.insertBefore(r, list.children[i] || null);
      const box = document.getElementById(`pref-cardShow-${p.id}`);
      if (box) box.checked = p.on;
    });
    for (const [id, k] of Object.entries(CHART_CONTROLS)) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.type === "checkbox") el.checked = !!layout.chart[k]; else el.value = layout.chart[k];
    }
    const hidden = hiddenSections(prefs());
    for (const id of SECTIONS) { const box = document.getElementById(`pref-cardSection-${id}`); if (box) box.checked = !hidden.includes(id); }
    syncMoves();
    drawPreview(layout);
  }
  /* After a change: every control again (a preset changes them all),
     the card under the dialog, and the changed markers. */
  function after(ok) {
    sync();
    window.dispatchEvent(new CustomEvent("gt:results-card"));
    changed();
    return ok;
  }

  /* ---- saving ---- */
  on(presetSel, "change", () => {
    after(writeCardPreset(presetSel.value));
    say(`Layout: ${PRESET_NAMES[cardLayout(prefs()).preset]}.`);
  });
  heads.forEach((sel, i) => on(sel, "change", () => after(writeCardHead(i, sel.value))));
  for (const r of rows()) {
    const id = r.dataset.part;
    const box = document.getElementById(`pref-cardShow-${id}`);
    on(box, "change", () => after(writeCardPart(id, box.checked)));
  }
  for (const id of SECTIONS) {
    const box = document.getElementById(`pref-cardSection-${id}`);
    on(box, "change", () => after(writeCardSection(id, box.checked)));
  }
  for (const [id, k] of Object.entries(CHART_CONTROLS)) {
    const el = document.getElementById(id);
    on(el, "change", () => after(writeCardChart(k, el.type === "checkbox" ? el.checked : el.value)));
  }

  /* ---- moving a part ---- */
  const order = () => rows().map((r) => r.dataset.part);
  function sayPlace(id) {
    const ids = order();
    const layout = cardLayout(prefs());
    say(`${PART_NAMES[id]}, ${ids.indexOf(id) + 1} of ${ids.length}${partOn(layout, id) ? "" : ", hidden"}.`);
  }
  on(list, "click", (e) => {
    const btn = e.target.closest && e.target.closest(".card-part__btn");
    if (!btn || btn.disabled) return;
    const row = btn.closest(".card-part");
    const ids = order();
    const i = ids.indexOf(row.dataset.part);
    const j = i + Number(btn.dataset.move);
    if (j < 0 || j >= ids.length) return;
    ids.splice(j, 0, ids.splice(i, 1)[0]);
    after(writeCardOrder(ids));
    /* Focus stays with the part, on the same arrow while it can still
       move that way, and on the other one at the end of the list. */
    const [up, down] = row.querySelectorAll(".card-part__btn");
    const keep = btn.dataset.move === "-1" ? (up.disabled ? down : up) : (down.disabled ? up : down);
    try { keep.focus({ preventScroll: false }); } catch {}
    sayPlace(row.dataset.part);
  });

  /* Dragging by the handle: the row follows the pointer, and drops
     where it is let go. Pointer events, so a finger works as a mouse
     does. */
  let drag = null;
  on(list, "pointerdown", (e) => {
    const grip = e.target.closest && e.target.closest(".card-part__grip");
    if (!grip || e.button !== 0) return;
    const row = grip.closest(".card-part");
    e.preventDefault();
    drag = { row, id: e.pointerId, start: order().join() };
    row.classList.add("card-part--dragging");
    try { grip.setPointerCapture(e.pointerId); } catch {}
  });
  on(list, "pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    const others = rows().filter((r) => r !== drag.row);
    const before = others.find((r) => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
    if (before) { if (drag.row.nextElementSibling !== before) list.insertBefore(drag.row, before); }
    else if (list.lastElementChild !== drag.row) list.append(drag.row);
  });
  const drop = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const { row, start } = drag;
    drag = null;
    row.classList.remove("card-part--dragging");
    if (order().join() === start) return;
    after(writeCardOrder(order()));
    sayPlace(row.dataset.part);
  };
  on(list, "pointerup", drop);
  on(list, "pointercancel", drop);

  sync();
  buildPreview().then(() => sync());
  return { sync };
}
