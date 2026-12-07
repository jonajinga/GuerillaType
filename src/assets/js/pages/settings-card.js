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
import { cardLayout, arrangeCard, chartInput, partOn, writeCardPreset, writeCardPart, writeCardOrder, writeCardHead, writeCardChart, writeCardSection, hiddenSections, SECTIONS, PART_NAMES, PRESET_NAMES } from "../util/results-layout.js";
import { mountRunDetail } from "../stats/run-detail.js";
import { speedUnit, speedValue, unitTip } from "../util/speed-unit.js";
import { showDecimals, shownAccuracy, shownNumber } from "../util/number-look.js";
import { MARK_BACKSPACE } from "../share/codec.js";

const CHART_CONTROLS = { "pref-cardChartSpeed": "speed", "pref-cardChartRaw": "raw", "pref-cardChartErrors": "errors", "pref-cardChartSmooth": "smooth", "pref-cardChartHeight": "height" };
const prefs = () => ((getActive() || {}).preferences) || {};

/* Lucide (ISC), as the card draws them: chevron-down for Details, and the four actions' own. */
const svg = (inner) => `<svg class="results__icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
const ICON = {
  chevron: svg(`<path d="m6 9 6 6 6-6"/>`),
  next: svg(`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`),
  repeat: svg(`<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>`),
  target: svg(`<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`),
  more: svg(`<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>`),
  share: svg(`<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>`),
};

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
      errors: { value: "4", label: "mistakes" },
      time: { value: "30s", label: "time" },
      xp: { value: "1,240", label: "XP" },
    },
    pbHtml: `<span class="results__pr results__pr--lifetime">New personal best</span>`,
    xpHtml: `<p class="results__xp"><span class="results__xp-gain">XP 1,240, up 12.</span></p>`,
    missed: ["which", "their", "every", "might"],
    leadHtml: `<p class="results__meta">30 seconds · English 1k</p>`,
    run: sampleRun(),
  };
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
  const data = live && live.run ? live : sampleCard();
  if (caption) caption.textContent = live && live.run ? "Preview, with the run you just typed" : "Preview, with a sample run";
  let drawnChart = "";
  function buildPreview() {
    if (!stage) return;
    const missed = Array.isArray(data.missed) ? data.missed : [];
    stage.innerHTML = `
      <div class="results results--run results--preview">
        <div class="results__head"></div>
        <div class="results__parts">
          <div class="results__chart" data-part="chart"></div>
          <div class="results__xp-part" data-part="xp">${data.xpHtml || ""}</div>
          <div class="results__missed" data-part="missed"><p class="results__missed-title">Missed words</p>${missed.length
            ? `<p class="results__missed-words">${missed.slice(0, 12).map((w) => `<span class="results__missed-word">${w.replace(/[&<>"]/g, "")}</span>`).join(" ")}</p>`
            : `<p class="results__missed-none">No word had a wrong key.</p>`}</div>
          <div class="results__actions" data-part="actions">
            <span class="btn btn--primary results__btn">${ICON.next}<span class="results__btn-label">Next test</span></span>
            <span class="btn results__btn" data-main>${ICON.share}<span class="results__btn-label">Share</span></span>
            <span class="btn results__btn">${ICON.repeat}<span class="results__btn-label">Repeat</span></span>
            <span class="btn results__btn">${ICON.target}<span class="results__btn-label">Practice my mistakes</span></span>
            <span class="results__more-wrap"><span class="btn btn--quiet results__btn">${ICON.more}<span class="results__btn-label">More</span></span></span>
          </div>
          <div class="results__details" data-part="details"><p class="results__details-summary"><span>More about this run</span>${ICON.chevron}</p></div>
        </div>
      </div>`;
    drawnChart = "";
  }
  function drawPreview(layout) {
    if (!stage) return;
    const card = stage.querySelector(".results--preview");
    if (!card) return;
    const want = chartInput(layout);
    const key = JSON.stringify(want) + layout.chart.height;
    arrangeCard(card, layout, data);
    if (key !== drawnChart) {
      drawnChart = key;
      const slot = card.querySelector('[data-part="chart"]');
      try { mountRunDetail(null, { ...data.run, unit: speedUnit(), d3: false, ...want, slots: { chart: slot } }); } catch (e) { console.warn("[settings] preview chart", e); }
      /* A picture only: nothing in it is reached or named twice. */
      card.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      card.querySelectorAll("[aria-describedby]").forEach((el) => el.removeAttribute("aria-describedby"));
      card.querySelectorAll("[tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"));
    }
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

  buildPreview();
  sync();
  return { sync };
}
