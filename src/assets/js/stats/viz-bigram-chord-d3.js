/* Bigram chord diagram — d3 renderer.

   d3.chordDirected, not d3.chord. A bigram has a direction: "th" and
   "ht" are different transitions with different error rates, and the
   undirected layout would fold them into one band and lose that.
   chordDirected keeps them apart and ribbonArrow points the ribbon at
   the key it lands on.

   The data reduction, the severity buckets and the chains panel all
   live in viz-bigram-chord.js and are shared with the legacy renderer,
   so both paths draw the same set of bigrams and the fallback is a
   fallback rather than a second, differently-wrong chart.

   Lazy-loads d3 through the shared loader; if that returns null (CDN
   blocked, offline) it hands off to the legacy renderer, which is what
   every other d3 viz on this page does. */

import { loadD3 } from "./d3-loader.js";
import {
  buildChordModel, paintShell, renderChains, titleFor, keyLabel,
} from "./viz-bigram-chord.js";

const VIEW = 600;
const R_OUT = 232, R_IN = 218, R_RIBBON = 214;

export async function renderBigramChordD3(svg, perBigram, perTrigram, opts = {}) {
  if (!svg) return null;
  const d3 = await loadD3();
  /* No d3, or a d3 without chordDirected: hand off. The undirected
     d3.chord() is NOT an acceptable substitute here — it folds matrix
     [i][j] and [j][i] into a single band, so "th" and "ht" would share
     one ribbon and whichever won would be labelled with the other's
     sample count. Better a correct legacy chart than a pretty wrong one. */
  if (!d3 || typeof d3.chordDirected !== "function") {
    const legacy = await import("./viz-bigram-chord.js");
    const m = legacy.renderBigramChord(svg, perBigram, perTrigram, opts);
    wire(svg, m, opts.chainHost);
    return m;
  }

  const model = buildChordModel(perBigram, perTrigram, opts);
  paintShell(svg, model, "d3");
  if (!model.cells.length) { renderChains(opts.chainHost, model, null); return model; }

  const layout = d3.chordDirected()
    .padAngle(0.04)
    .sortSubgroups(d3.descending);
  const chords = layout(model.matrix);

  const arc = d3.arc().innerRadius(R_IN).outerRadius(R_OUT);
  const ribbon = (d3.ribbonArrow ? d3.ribbonArrow().headRadius(6) : d3.ribbon())
    .radius(R_RIBBON);

  const root = d3.select(svg).append("g")
    .attr("transform", `translate(${VIEW / 2},${VIEW / 2})`);

  /* d3 hands back chords indexed by matrix position; map each one back
     to the model cell so the element carries the real bigram and the
     real sample count, not a layout coordinate. */
  root.append("g").attr("class", "chord__ribbons")
    .selectAll("path")
    .data(chords)
    .join("path")
      .attr("d", ribbon)
      .attr("class", (c) => {
        const cell = cellOf(model, c);
        return `chord__ribbon chord__ribbon--${cell ? cell.sev : "clean"}`;
      })
      .attr("data-bigram", (c) => { const x = cellOf(model, c); return x ? x.ab : null; })
      .attr("data-n", (c) => { const x = cellOf(model, c); return x ? String(x.n) : null; })
      .attr("data-sev", (c) => { const x = cellOf(model, c); return x ? x.sev : null; })
      .attr("tabindex", 0)
      .attr("role", "button")
      .each(function (c) {
        const cell = cellOf(model, c);
        if (cell) this.appendChild(titleFor(cell));
      });

  const groups = root.append("g").attr("class", "chord__arcs")
    .selectAll("g")
    .data(chords.groups)
    .join("g");

  groups.append("path")
    .attr("d", arc)
    .attr("class", "chord__arc")
    .attr("data-key", (g) => model.keys[g.index])
    .attr("data-n", (g) => String(model.nodeTotals[g.index].total))
    .each(function (g) {
      const t = model.nodeTotals[g.index];
      const el = document.createElementNS("http://www.w3.org/2000/svg", "title");
      el.textContent = `'${keyLabel(t.key)}' — ${t.out} samples leaving, ${t.in} arriving`;
      this.appendChild(el);
    });

  groups.append("text")
    .attr("class", "chord__label")
    .attr("data-key", (g) => model.keys[g.index])
    .attr("dominant-baseline", "central")
    .attr("transform", (g) => {
      const mid = (g.startAngle + g.endAngle) / 2 - Math.PI / 2;
      return `translate(${(R_OUT + 15) * Math.cos(mid)},${(R_OUT + 15) * Math.sin(mid)})`;
    })
    .attr("text-anchor", (g) => {
      const mid = (g.startAngle + g.endAngle) / 2 - Math.PI / 2;
      const c = Math.cos(mid);
      return c < -0.1 ? "end" : (c > 0.1 ? "start" : "middle");
    })
    .text((g) => keyLabel(model.keys[g.index]));

  wire(svg, model, opts.chainHost);
  return model;
}

function cellOf(model, c) {
  const i = c.source.index, j = c.target.index;
  const ab = model.keys[i] + model.keys[j];
  return model.cellFor(ab);
}

/* Selection. Clicking (or keyboard-activating) a ribbon asks the one
   question this chart exists to answer — which trigrams does THIS
   bigram chain into — and the panel answers it from recorded data.
   A default selection means the answer is on screen without an
   interaction, which also means a static check can read it. */
export function wire(svg, model, chainHost) {
  if (!svg || !model) return;
  const ribbons = Array.from(svg.querySelectorAll(".chord__ribbon[data-bigram]"));
  if (!ribbons.length) { renderChains(chainHost, model, null); return; }

  const select = (ab) => {
    for (const r of ribbons) {
      const mine = r.getAttribute("data-bigram") === ab;
      r.classList.toggle("is-selected", mine);
      r.classList.toggle("is-dimmed", !mine);
      r.setAttribute("aria-pressed", String(mine));
    }
    for (const a of svg.querySelectorAll(".chord__arc, .chord__label")) {
      const k = a.getAttribute("data-key");
      a.classList.toggle("is-active", !!ab && (k === ab[0] || k === ab[1]));
    }
    svg.dataset.selected = ab || "";
    renderChains(chainHost, model, ab);
  };

  for (const r of ribbons) {
    const ab = r.getAttribute("data-bigram");
    r.setAttribute("aria-label", `Transition ${ab}. Show the trigrams it chains into.`);
    r.addEventListener("click", () => select(ab));
    r.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(ab); }
    });
  }

  // Busiest transition first — the one the reader most likely wants.
  select(model.cells[0].ab);
}
