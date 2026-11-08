/* Bigram chord diagram — the legacy renderer, and the data reduction
   both renderers share.

   WHAT THE DATA IS, because this chart is only as honest as its source:

   - The ribbons are `profile.perBigram`, which the adaptive model has
     recorded per keystroke since long before this chart existed. A
     ribbon a→b is the bigram "ab": its width is the sample count, its
     colour the error rate.
   - The chains are `profile.perTrigram`, which did NOT exist until this
     chart needed it. It could not be derived: perBigram is an aggregate
     count map, so n("th")=50 and n("he")=40 leaves n("the")
     unrecoverable, and any formula that "recovers" it is really an
     assumption about English wearing the user's data as a costume. So
     the model records the chain directly and this panel reads it. A
     profile that predates that recording shows an honest empty state,
     not a plausible-looking guess.

   Counts on both stores are ROLLING samples, not lifetime totals: the
   model holds a bigram at 100 samples and a trigram at 60, and past
   that each new sample scales the old ones down by one part in the cap
   (engine/adaptive.js, addSample), so the count stays at the cap and the
   error rate is the rate of about the last 100 (or 60) presses. No
   lifetime sums exist for pairs, as perCharDetail does for single keys,
   so this chart says its numbers are recent (the panel's line, each
   ribbon's tooltip and the section's lede) rather than mixing the two
   kinds the way the key charts once did. Until 1 November 2026 n stayed
   at the cap while the errors decayed by 5% a sample, which showed a
   pair past its cap at a fifth of its real error rate.

   The space bar is excluded. Every word boundary runs through it, so a
   space node carries more traffic than the rest of the keyboard put
   together and the diagram becomes a picture of one key. */

const NS = "http://www.w3.org/2000/svg";

/* Bounds. A chord diagram's size does not grow with the data — the ring
   is a fixed 600x600 box whether the profile holds 40 bigrams or 4,000 —
   but its READABILITY does collapse, so both the node count and the
   ribbon count are capped and the chart states when it has capped them. */
export const MAX_NODES = 12;
export const MAX_RIBBONS = 48;
/* A bigram seen once is noise, usually a typo in a word typed once. */
export const MIN_BIGRAM_N = 2;
export const MAX_CHAINS = 6;

const VIEW = 600;
const CX = VIEW / 2, CY = VIEW / 2;
const R_OUT = 232, R_IN = 218, R_RIBBON = 214;
const GROUP_PAD = 0.04;

/* ── The shared reduction ─────────────────────────────────────────
   Both renderers call this, so "which bigrams are on the chart" has one
   answer and not two that can drift apart. */
export function buildChordModel(perBigram, perTrigram, opts = {}) {
  const maxNodes = opts.maxNodes || MAX_NODES;
  const maxRibbons = opts.maxRibbons || MAX_RIBBONS;
  const bg = perBigram || {};
  const tg = perTrigram || {};

  // 1. Every letter-pair with enough samples to mean anything.
  const pairs = [];
  for (const ab of Object.keys(bg)) {
    if (typeof ab !== "string" || ab.length !== 2) continue;
    const a = ab[0], b = ab[1];
    if (isBlank(a) || isBlank(b)) continue;
    const e = bg[ab] || {};
    const n = Number(e.n) || 0;
    if (n < MIN_BIGRAM_N) continue;
    const errors = Number(e.errors) || 0;
    pairs.push({ ab, a, b, n, errors, errRate: n > 0 ? errors / n : 0 });
  }

  // 2. Rank keys by the traffic through them, keep the busiest.
  const traffic = new Map();
  for (const p of pairs) {
    traffic.set(p.a, (traffic.get(p.a) || 0) + p.n);
    traffic.set(p.b, (traffic.get(p.b) || 0) + p.n);
  }
  const keysTotal = traffic.size;
  const keys = Array.from(traffic.entries())
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .slice(0, maxNodes)
    .map((e) => e[0])
    .sort();                      // alphabetical around the ring: stable + findable
  const index = new Map(keys.map((k, i) => [k, i]));

  // 3. Only pairs with BOTH ends on the ring can be drawn.
  const inRing = pairs.filter((p) => index.has(p.a) && index.has(p.b))
    .sort((x, y) => y.n - x.n || x.ab.localeCompare(y.ab));
  const cellsTotal = inRing.length;
  const cells = inRing.slice(0, maxRibbons);
  const ribbonsTruncated = cellsTotal > cells.length;

  /* The ring is sized from what is DRAWN. Sizing an arc from ribbons
     that were cut would give a key a slice of the circle with nothing
     hanging off it. */
  const matrix = keys.map(() => keys.map(() => 0));
  for (const c of cells) {
    c.i = index.get(c.a);
    c.j = index.get(c.b);
    c.sev = severity(c.errRate);
    matrix[c.i][c.j] += c.n;
  }

  const nodeTotals = keys.map((_, i) => {
    let out = 0, into = 0;
    for (let j = 0; j < keys.length; j++) { out += matrix[i][j]; into += matrix[j][i]; }
    return { key: keys[i], out, in: into, total: out + into };
  });
  const totalSamples = cells.reduce((s, c) => s + c.n, 0);

  // 4. The trigram side. Indexed by the bigram each chain hangs off.
  const chainsOut = new Map();    // "th" -> [{trigram, n, errRate}]
  const chainsIn = new Map();     // "he" -> [{trigram, n, errRate}]
  let trigramCount = 0;
  for (const abc of Object.keys(tg)) {
    if (typeof abc !== "string" || abc.length !== 3) continue;
    if (isBlank(abc[0]) || isBlank(abc[1]) || isBlank(abc[2])) continue;
    const e = tg[abc] || {};
    const n = Number(e.n) || 0;
    if (n <= 0) continue;
    trigramCount++;
    const rec = { trigram: abc, n, errors: Number(e.errors) || 0 };
    rec.errRate = rec.n > 0 ? rec.errors / rec.n : 0;
    push(chainsOut, abc.slice(0, 2), rec);
    push(chainsIn, abc.slice(1), rec);
  }
  for (const m of [chainsOut, chainsIn]) {
    for (const list of m.values()) list.sort((a, b) => b.n - a.n || a.trigram.localeCompare(b.trigram));
  }

  const byBigram = new Map(cells.map((c) => [c.ab, c]));

  return {
    keys, matrix, cells, nodeTotals, totalSamples,
    cellsTotal, keysTotal, ribbonsTruncated,
    nodesTruncated: keysTotal > keys.length,
    hasTrigrams: trigramCount > 0,
    trigramCount,
    cellFor: (ab) => byBigram.get(ab) || null,
    /* The chart's whole claim, in one function: given a bigram, which
       trigrams does it actually chain into, and which chain into it. */
    chainsFor(ab) {
      return {
        out: (chainsOut.get(ab) || []).slice(0, MAX_CHAINS),
        in: (chainsIn.get(ab) || []).slice(0, MAX_CHAINS),
        outTotal: (chainsOut.get(ab) || []).length,
        inTotal: (chainsIn.get(ab) || []).length,
      };
    },
  };
}

function push(map, k, v) {
  const cur = map.get(k);
  if (cur) cur.push(v); else map.set(k, [v]);
}

function isBlank(ch) { return !ch || /\s/.test(ch); }

/* Four buckets, each bound to a theme token in chart.css. Error rate,
   not identity — twelve arbitrary hues would say nothing, whereas
   "this is the transition you fumble" is the reason to look. */
export function severity(errRate) {
  if (!(errRate > 0)) return "clean";
  if (errRate < 0.05) return "ok";
  if (errRate < 0.15) return "warn";
  return "bad";
}

export function keyLabel(ch) {
  if (ch === " ") return "␣";
  return ch;
}

/* ── The chains panel ─────────────────────────────────────────────
   DOM, not SVG, and shared by both renderers so the trigram answer has
   one implementation. Built with createElement rather than innerHTML:
   a key can legitimately be `<` or `&`. */
export function renderChains(host, model, ab) {
  if (!host) return;
  host.innerHTML = "";
  if (!model || !model.cells.length) return;

  const cell = model.cellFor(ab);
  if (!cell) return;

  const head = div("chord-chains__head");
  const big = document.createElement("span");
  big.className = "chord-chains__bigram";
  big.dataset.bigram = cell.ab;
  big.textContent = keyLabel(cell.a) + keyLabel(cell.b);
  head.appendChild(big);
  const meta = document.createElement("span");
  meta.className = "chord-chains__meta";
  meta.textContent = `${Math.round(cell.n)} samples of your recent typing · ${(cell.errRate * 100).toFixed(1)}% of them wrong`;
  head.appendChild(meta);
  host.appendChild(head);

  if (!model.hasTrigrams) {
    const p = div("chord-chains__empty");
    p.textContent =
      "No trigram data on this profile yet. The counts for each key and each pair of letters cannot say "
      + "which pairs run on into which three-letter groups, because they do not record it, so it is "
      + "recorded from now on. Type a test and the chains fill in.";
    host.appendChild(p);
    return;
  }

  const chains = model.chainsFor(cell.ab);
  const cols = div("chord-chains__cols");
  cols.appendChild(column("out", `Chains out of “${cell.ab}”`, chains.out, cell.ab,
    `Nothing yet follows “${cell.ab}” in the recorded trigrams.`));
  cols.appendChild(column("in", `Chains into “${cell.ab}”`, chains.in, cell.ab,
    `Nothing yet leads into “${cell.ab}” in the recorded trigrams.`));
  host.appendChild(cols);
}

function column(dir, title, list, ab, emptyMsg) {
  const col = div("chord-chains__col");
  const h = document.createElement("h4");
  h.className = "chord-chains__col-title";
  h.textContent = title;
  col.appendChild(h);

  if (!list.length) {
    const p = div("chord-chains__empty");
    p.textContent = emptyMsg;
    col.appendChild(p);
    return col;
  }

  const max = list[0].n || 1;
  const ol = document.createElement("ol");
  ol.className = "chord-chains__list";
  ol.dataset.dir = dir;
  for (const r of list) {
    const li = document.createElement("li");
    li.className = "chord-chain";
    li.dataset.trigram = r.trigram;
    li.dataset.n = String(r.n);

    /* The added char is what makes it a chain rather than a word — mark
       it so the eye can see where the bigram stops and the trigram
       continues. For an "in" chain the new char is the first. */
    const txt = document.createElement("span");
    txt.className = "chord-chain__text";
    const newIdx = dir === "out" ? 2 : 0;
    Array.from(r.trigram).forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = i === newIdx ? "chord-chain__new" : "chord-chain__base";
      s.textContent = keyLabel(ch);
      txt.appendChild(s);
    });
    li.appendChild(txt);

    const bar = div("chord-chain__bar");
    bar.setAttribute("aria-hidden", "true");
    const fill = div("chord-chain__fill");
    fill.dataset.sev = severity(r.errRate);
    fill.style.width = Math.max(6, Math.round((r.n / max) * 100)) + "%";
    bar.appendChild(fill);
    li.appendChild(bar);

    const n = document.createElement("span");
    n.className = "chord-chain__n tabular";
    n.textContent = String(r.n);
    li.appendChild(n);

    ol.appendChild(li);
  }
  col.appendChild(ol);
  return col;
}

function div(cls) {
  const d = document.createElement("div");
  d.className = cls;
  return d;
}

/* ── Legacy renderer ──────────────────────────────────────────────
   The hand-rolled chord layout, used when d3 fails to load (offline,
   blocked CDN). Emits the same classes and data-attributes as the d3
   renderer so everything downstream — CSS, the chains panel, the
   gate — works identically against either. */
export function renderBigramChord(svg, perBigram, perTrigram, opts = {}) {
  const model = buildChordModel(perBigram, perTrigram, opts);
  paintShell(svg, model, "legacy");
  if (!model.cells.length) return model;

  const geo = layout(model);
  const gRibbons = el("g", { class: "chord__ribbons" });
  const gArcs = el("g", { class: "chord__arcs" });

  for (const c of model.cells) {
    const src = geo.src[c.i][c.j];
    const dst = geo.dst[c.j][c.i];
    if (!src || !dst) continue;
    const path = el("path", {
      d: ribbonPath(src, dst),
      class: `chord__ribbon chord__ribbon--${c.sev}`,
      "data-bigram": c.ab,
      "data-n": String(c.n),
      "data-sev": c.sev,
      tabindex: "0",
      role: "button",
    });
    path.appendChild(titleFor(c));
    gRibbons.appendChild(path);
  }

  model.keys.forEach((k, i) => {
    const g = geo.group[i];
    const t = model.nodeTotals[i];
    const arc = el("path", {
      d: annulus(R_IN, R_OUT, g.a0, g.a1),
      class: "chord__arc",
      "data-key": k,
      "data-n": String(t.total),
    });
    const tip = el("title");
    tip.textContent = `'${keyLabel(k)}': ${t.out} samples leaving, ${t.in} arriving`;
    arc.appendChild(tip);
    gArcs.appendChild(arc);

    const mid = (g.a0 + g.a1) / 2;
    const p = polar(R_OUT + 15, mid);
    const label = el("text", {
      x: p.x, y: p.y,
      class: "chord__label",
      "data-key": k,
      "text-anchor": Math.cos(mid) < -0.1 ? "end" : (Math.cos(mid) > 0.1 ? "start" : "middle"),
      "dominant-baseline": "central",
    });
    label.textContent = keyLabel(k);
    gArcs.appendChild(label);
  });

  svg.appendChild(gRibbons);
  svg.appendChild(gArcs);
  return model;
}

/* Shared chrome: viewBox, empty state, caption. The d3 renderer calls
   this too, so "no data" reads the same either way. */
export function paintShell(svg, model, renderer) {
  svg.setAttribute("viewBox", `0 0 ${VIEW} ${VIEW}`);
  svg.setAttribute("class", "chart__svg chart__svg--chord");
  svg.innerHTML = "";
  svg.dataset.renderer = renderer;
  svg.dataset.keys = model.keys.join("");
  svg.dataset.ribbons = String(model.cells.length);
  svg.dataset.ribbonsTotal = String(model.cellsTotal);
  svg.dataset.samples = String(model.totalSamples);
  svg.dataset.trigrams = String(model.trigramCount);

  if (!model.cells.length) {
    const t = el("text", {
      x: VIEW / 2, y: VIEW / 2, class: "chart__tick", "text-anchor": "middle",
    });
    t.textContent = "Type a test or two and the map of your letter pairs fills in here.";
    svg.appendChild(t);
    return;
  }

  const cap = el("text", { x: 6, y: 14, class: "chart__tick chord__caption" });
  const bits = [`${model.cells.length} transitions between ${model.keys.length} keys`];
  if (model.nodesTruncated) bits.push(`busiest ${model.keys.length} of ${model.keysTotal}`);
  if (model.ribbonsTruncated) bits.push(`top ${model.cells.length} of ${model.cellsTotal}`);
  cap.textContent = bits.join(" · ");
  svg.appendChild(cap);
}

/* ── Hand-rolled directed chord layout ────────────────────────────
   Each key's arc is split into one landing strip per transition: the
   outgoing strips first, then the incoming ones. A ribbon joins the
   outgoing strip in `a` to the incoming strip in `b`, which is what
   makes the direction of a bigram readable — "th" and "ht" are not the
   same thing and must not share a band. */
function layout(model) {
  const K = model.keys.length;
  const total = model.nodeTotals.reduce((s, t) => s + t.total, 0) || 1;
  const available = Math.PI * 2 - K * GROUP_PAD;

  const group = [];
  const src = model.keys.map(() => model.keys.map(() => null));
  const dst = model.keys.map(() => model.keys.map(() => null));

  let a = -Math.PI / 2;
  for (let i = 0; i < K; i++) {
    const a0 = a;
    for (let j = 0; j < K; j++) {
      const v = model.matrix[i][j];
      if (!v) continue;
      const w = (v / total) * available;
      src[i][j] = [a, a + w];
      a += w;
    }
    for (let j = 0; j < K; j++) {
      const v = model.matrix[j][i];
      if (!v) continue;
      const w = (v / total) * available;
      dst[i][j] = [a, a + w];
      a += w;
    }
    group.push({ a0, a1: a });
    a += GROUP_PAD;
  }
  return { group, src, dst };
}

function ribbonPath(src, dst) {
  const r = R_RIBBON;
  const p0 = polar(r, src[0]), p1 = polar(r, src[1]);
  const p2 = polar(r, dst[0]), p3 = polar(r, dst[1]);
  const la = (arc) => (arc[1] - arc[0] > Math.PI ? 1 : 0);
  return [
    `M ${f(p0.x)} ${f(p0.y)}`,
    `A ${r} ${r} 0 ${la(src)} 1 ${f(p1.x)} ${f(p1.y)}`,
    `Q ${CX} ${CY} ${f(p2.x)} ${f(p2.y)}`,
    `A ${r} ${r} 0 ${la(dst)} 1 ${f(p3.x)} ${f(p3.y)}`,
    `Q ${CX} ${CY} ${f(p0.x)} ${f(p0.y)}`,
    "Z",
  ].join(" ");
}

function annulus(r0, r1, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const o0 = polar(r1, a0), o1 = polar(r1, a1);
  const i1 = polar(r0, a1), i0 = polar(r0, a0);
  return [
    `M ${f(o0.x)} ${f(o0.y)}`,
    `A ${r1} ${r1} 0 ${large} 1 ${f(o1.x)} ${f(o1.y)}`,
    `L ${f(i1.x)} ${f(i1.y)}`,
    `A ${r0} ${r0} 0 ${large} 0 ${f(i0.x)} ${f(i0.y)}`,
    "Z",
  ].join(" ");
}

function polar(r, angle) {
  return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
}
function f(n) { return Math.round(n * 100) / 100; }

export function titleFor(c) {
  const t = document.createElementNS(NS, "title");
  t.textContent = `'${keyLabel(c.a)}' → '${keyLabel(c.b)}'  (${c.ab})\n`
    + `recent samples: ${Math.round(c.n)}\nerrors among them: ${Math.round(c.errors)}\n`
    + `error rate: ${(c.errRate * 100).toFixed(1)}%`;
  return t;
}

function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}
