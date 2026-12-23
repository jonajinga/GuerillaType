/* The cell: an animal cell in cut-away, drawn part by part as a learner types about each part.
   Flat shapes in two tones, every fill a variable, so that the picture reads in both themes.
   cell({ n }) draws the first n parts; CELL_SPOT is the small emblem of the finished cell. */

export const P = `
:root{--k-ghost:#B9B3A6;--k-mem:#3A8C99;--k-mem2:#9AD0CE;--k-cyto:#FCEBC5;--k-cyto2:#F3D7A0;--k-nuc:#B49ADF;--k-nucd:#7455B2;--k-nol:#4B3488;--k-mito:#F4B487;--k-mitod:#D4612C;--k-ribo:#33294F;--k-er:#4F86CF;--k-er2:#A9CBF2;--k-golgi:#E0688C;--k-golgi2:#F7B5C6;--k-glow:#FFC21F}
:root[data-theme=dark]{--k-ghost:#5C5C5A;--k-mem:#4A9AA5;--k-mem2:#1F5560;--k-cyto:#25384A;--k-cyto2:#1B2B3B;--k-nuc:#9A7FCC;--k-nucd:#6347A0;--k-nol:#3A2870;--k-mito:#E9A374;--k-mitod:#BF5527;--k-ribo:#F6E7BC;--k-er:#4A7DC4;--k-er2:#8FB6E6;--k-golgi:#CF5F82;--k-golgi2:#EFA6BA;--k-glow:#FFD65A}
.pic{display:block;width:100%;height:100%}
.pic .lab{font:500 26px Inter,sans-serif;fill:var(--fg-0)}.pic .lab.on{font-weight:700}
.pic .lead{stroke:var(--fg-0);stroke-width:2.5;stroke-linecap:round;opacity:.6;fill:none}.pic .tip{fill:var(--fg-0)}
.pic .gap{fill:var(--fg-0);fill-opacity:.07;stroke:var(--fg-0);stroke-opacity:.55;stroke-width:2.5}.pic .gap.on{stroke-opacity:1;stroke-width:3.5}
.pic .num{font:700 26px Inter,sans-serif;fill:var(--fg-0);text-anchor:middle}`;

export const PARTS = [
  { id: "membrane", name: "Cell membrane", says: "A cell membrane appears, the thin outer boundary of the cell." },
  { id: "cytoplasm", name: "Cytoplasm", says: "Cytoplasm fills the inside of the cell." },
  { id: "nucleus", name: "Nucleus", says: "A nucleus appears near the middle of the cell, wrapped in its envelope, with a darker nucleolus inside." },
  { id: "mitochondria", name: "Mitochondria", says: "Four bean-shaped mitochondria appear around the cell, each with a folded inner membrane." },
  { id: "ribosomes", name: "Ribosomes", says: "Many small dots, the ribosomes, appear in the cytoplasm." },
  { id: "er", name: "Endoplasmic reticulum", says: "Folded ribbons of endoplasmic reticulum grow out from the envelope of the nucleus, and ribosomes dot them." },
  { id: "golgi", name: "Golgi apparatus", says: "A Golgi apparatus appears beside the endoplasmic reticulum, a stack of curved sacs with small vesicles." },
];

/* ---------- Geometry ---------- */
const f = v => Math.round(v * 10) / 10, rad = a => a * Math.PI / 180;
const C = [490, 380], N = [432, 328], G = [612, 520];
const edge = (t, k = 1) => { const w = 1 + .02 * Math.sin(3 * t + .2) + .011 * Math.sin(5 * t + 2.1); return [C[0] + 272 * w * k * Math.cos(t), C[1] + 302 * w * k * Math.sin(t)]; };
/* A closed soft outline through sampled points. */
const blob = (k = 1) => {
  const m = 28, p = Array.from({ length: m }, (_, i) => edge(i / m * 2 * Math.PI, k)), q = i => p[(i + m) % m];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < m; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }
  return d + "Z";
};
const BLOB = blob(), INNER = blob(.9);
const np = (r, a) => [N[0] + r * Math.cos(rad(a)), N[1] + r * Math.sin(rad(a))], at = (r, a) => np(r, a).map(f).join(" ");
const R = [132, 164, 196], A = [[-56, 64], [-46, 64], [-46, 40]];
/* The reticulum: one ribbon that leaves the envelope and folds back on itself twice. */
const ER = `M${at(98, -56)}L${at(R[0], -56)}A${R[0]} ${R[0]} 0 0 1 ${at(R[0], 64)}A16 16 0 0 0 ${at(R[1], 64)}A${R[1]} ${R[1]} 0 0 0 ${at(R[1], -46)}A16 16 0 0 1 ${at(R[2], -46)}A${R[2]} ${R[2]} 0 0 1 ${at(R[2], 40)}`;
const BOUND = R.flatMap((r, k) => { const o = [], [a, b] = A[k], step = 1500 / r; for (let t = a + 6, i = 0; t < b - 4; t += step, i++) o.push(np(r + (i % 2 ? -8.5 : 8.5), t)); return o; });
const FREE = [[632, 178], [652, 198], [618, 206], [545, 122], [470, 118], [300, 292], [282, 330], [316, 372], [372, 470], [300, 448], [420, 520], [452, 556], [392, 590], [590, 628], [566, 584], [668, 240], [690, 270], [610, 448], [352, 228], [716, 470], [400, 640]];
const MITO = [[338, 532, -28], [404, 170, -14], [700, 372, 84], [484, 598, 8]];
const SACS = [[-46, 60], [-23, 58], [0, 53], [23, 46], [46, 36]], VES = [[64, 26, 8], [-64, 42, 8], [12, 78, 9], [-28, 80, 7], [46, 64, 7]];

/* ---------- The parts; each can draw its own glow ---------- */
const glow = (d, w) => `<path d="${d}" fill="none" stroke="var(--k-glow)" stroke-opacity=".8" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const membrane = on => `${on ? glow(BLOB, 50) : ""}<path d="${BLOB}" fill="none" stroke="var(--k-mem)" stroke-width="24" stroke-linejoin="round"/><path d="${BLOB}" fill="none" stroke="var(--k-mem2)" stroke-width="8" stroke-linejoin="round"/>`;
const cytoplasm = on => `<path fill="var(--k-cyto2)" d="${BLOB}"/><path fill="var(--k-cyto)" d="${INNER}"/>${on ? `<path d="${blob(.925)}" fill="none" stroke="var(--k-glow)" stroke-opacity=".85" stroke-width="16"/>` : ""}
  <g fill="var(--k-cyto2)" opacity=".6"><circle cx="548" cy="176" r="19"/><circle cx="262" cy="398" r="15"/><circle cx="596" cy="606" r="18"/><circle cx="330" cy="268" r="11"/><circle cx="420" cy="470" r="13"/></g>`;
const nucleus = on => `${on ? `<circle cx="${N[0]}" cy="${N[1]}" r="114" fill="var(--k-glow)" fill-opacity=".8"/>` : ""}<circle cx="${N[0]}" cy="${N[1]}" r="100" fill="var(--k-nucd)"/><circle cx="${N[0]}" cy="${N[1]}" r="87" fill="var(--k-nuc)"/>
  ${[20, 100, 150, 200, 245, 335].map(a => `<circle cx="${f(np(93.5, a)[0])}" cy="${f(np(93.5, a)[1])}" r="5.5" fill="var(--k-nuc)"/>`).join("")}
  <path fill="none" stroke="var(--k-nucd)" stroke-opacity=".45" stroke-width="9" stroke-linecap="round" d="M${N[0] - 52} ${N[1] - 34}q14-22 34-8M${N[0] - 58} ${N[1] + 22}q10 26 36 22M${N[0] + 6} ${N[1] - 58}q22-6 34 12M${N[0] + 2} ${N[1] + 60}q22 4 36-14"/>
  <circle cx="${N[0] + 18}" cy="${N[1] + 6}" r="34" fill="var(--k-nol)"/><circle cx="${N[0] + 8}" cy="${N[1] - 6}" r="9" fill="var(--k-nucd)"/>`;
const BEAN = "M-34 4Q0-16 34 4";
const mito = on => MITO.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke-linecap="round">${on ? `<path d="${BEAN}" stroke="var(--k-glow)" stroke-opacity=".8" stroke-width="84"/>` : ""}<path d="${BEAN}" stroke="var(--k-mitod)" stroke-width="60"/><path d="${BEAN}" stroke="var(--k-mito)" stroke-width="44"/>
  <path stroke="var(--k-mitod)" stroke-width="7.5" d="M-40-14V4M-20-22V0M0-26V-2M20-22V0M40-14V4M-30 22V4M-10 16V-4M10 16V-4M30 22V4"/></g>`).join("");
const ribo = (on, bound) => (bound ? FREE.concat(BOUND) : FREE).map(([x, y]) => `${on ? `<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="var(--k-glow)" fill-opacity=".8"/>` : ""}<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="var(--k-ribo)"/>`).join("");
const er = on => `${on ? glow(ER, 42) : ""}<path d="${ER}" fill="none" stroke="var(--k-er)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="${ER}" fill="none" stroke="var(--k-er2)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const sac = (y, w) => `M${-w} ${y + 9}Q0 ${y - 19} ${w} ${y + 9}`;
const golgi = on => `<g transform="translate(${G[0]} ${G[1]}) rotate(-38) scale(.88)" fill="none" stroke-linecap="round">${on ? SACS.map(([y, w]) => `<path d="${sac(y, w)}" stroke="var(--k-glow)" stroke-opacity=".8" stroke-width="40"/>`).join("") + VES.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 9}" fill="var(--k-glow)" fill-opacity=".8"/>`).join("") : ""}
  ${SACS.map(([y, w]) => `<path d="${sac(y, w)}" stroke="var(--k-golgi)" stroke-width="16"/><path d="${sac(y, w - 4)}" stroke="var(--k-golgi2)" stroke-width="4.5"/>`).join("")}${VES.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--k-golgi)"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="${f(r * .45)}" fill="var(--k-golgi2)"/>`).join("")}</g>`;

/* ---------- Labels: a column on each side, clear of the cell ---------- */
const LX = 206, RX = 798, FS = 26, LH = 31;
const mp = edge(rad(214));
const LABELS = {
  membrane: { side: 0, y: 104, lines: ["Cell membrane"], to: [mp[0], mp[1]] },
  nucleus: { side: 0, y: 262, lines: ["Nucleus"], to: [N[0] - 62, N[1] - 6] },
  cytoplasm: { side: 0, y: 420, lines: ["Cytoplasm"], to: [296, 424] },
  mitochondria: { side: 0, y: 598, lines: ["Mitochondria"], to: [314, 548] },
  ribosomes: { side: 1, y: 98, lines: ["Ribosomes"], to: [652, 198] },
  er: { side: 1, y: 250, lines: ["Endoplasmic", "reticulum"], to: [np(196, -8)[0] + 2, np(196, -8)[1]] },
  golgi: { side: 1, y: 610, lines: ["Golgi", "apparatus"], to: [G[0] + 44, G[1] + 14] },
};
const wide = s => s.length * FS * .575;
const label = (p, i, on, blank) => {
  const L = LABELS[p.id], n = L.lines.length, w = Math.max(...L.lines.map(wide)), h = n * LH, top = L.y - h / 2;
  const x0 = L.side ? RX : LX - w, x1 = L.side ? RX - 10 : LX + 10, [tx, ty] = L.to.map(f);
  const line = `<path class="lead" d="M${x1} ${L.y}L${tx} ${ty}"/><circle class="tip" cx="${tx}" cy="${ty}" r="5.5"/>`;
  if (blank) return `${line}<rect class="gap${on ? " on" : ""}" x="${f(x0 - 6)}" y="${f(top - 6)}" width="${f(w + 12)}" height="${h + 12}" rx="12"/><text class="num" font-family="Inter, sans-serif" fill="var(--fg-0)" x="${f(x0 + w / 2)}" y="${L.y + 9.5}">${i + 1}</text>`;
  return `${line}<text class="lab${on ? " on" : ""}" font-family="Inter, sans-serif" fill="var(--fg-0)" text-anchor="${L.side ? "start" : "end"}">${L.lines.map((s, j) => `<tspan x="${L.side ? RX : LX}" y="${f(top + LH * j + 23.5)}">${s}</tspan>`).join("")}</text>`;
};
const list = a => a.length < 2 ? a.join("") : a.length === 2 ? a.join(" and ") : `${a.slice(0, -1).join(", ")}, and ${a[a.length - 1]}`;

/* n: the parts typed so far, 0 to 7. now: the part just added. blank: parts to be labeled by the learner.
   only: draw the labels of these parts alone, for a narrow screen. */
export function cell(o = {}) {
  const n = Math.max(0, Math.min(7, o.n ?? 7)), has = id => PARTS.findIndex(p => p.id === id) < n, on = id => has(id) && o.now === id, blank = o.blank || [];
  const alt = o.alt || (n ? `An animal cell in cut-away, showing the ${list(PARTS.slice(0, n).map(p => p.name === "Golgi apparatus" ? p.name : p.name.toLowerCase()))}` : "A dashed outline where an animal cell will be drawn");
  return `<svg class="pic" data-art role="img" aria-label="${alt}" viewBox="${o.box || "0 0 1000 760"}" preserveAspectRatio="xMidYMid meet">
  ${n ? "" : `<path d="${BLOB}" fill="none" stroke="var(--k-ghost)" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 17"/>`}
  ${has("cytoplasm") ? cytoplasm(on("cytoplasm")) : ""}${has("er") ? er(on("er")) : ""}${has("nucleus") ? nucleus(on("nucleus")) : ""}${has("golgi") ? golgi(on("golgi")) : ""}${has("mitochondria") ? mito(on("mitochondria")) : ""}${has("ribosomes") ? ribo(on("ribosomes"), has("er")) : ""}${has("membrane") ? membrane(on("membrane")) : ""}
  ${o.labels === false ? "" : PARTS.map((p, i) => has(p.id) && (!o.only || o.only.includes(p.id)) ? label(p, i, on(p.id), blank.includes(p.id)) : "").join("")}</svg>`;
}

/* The emblem: the finished cell, simple enough for 48 pixels. */
export const CELL_SPOT = `<svg class="spot" data-art aria-hidden="true" viewBox="0 0 48 48"><path fill="var(--k-mem)" d="M24 2C37 2 46 11 46 24C46 37 37 46 23 46C10 46 2 37 2 25C2 11 11 2 24 2Z"/><path fill="var(--k-cyto)" d="M24 5.5C35 5.500 42.500 13 42.500 24C42.500 35 35 42.500 23.500 42.500C12.500 42.500 5.500 35 5.500 25C5.500 13 13 5.500 24 5.500Z"/>
<path fill="none" stroke="var(--k-er)" stroke-width="2.600" stroke-linecap="round" d="M26.500 11.500A13 13 0 0 1 30 29M31.500 11.500A17.500 17.500 0 0 1 34.500 26"/><circle cx="19" cy="20" r="9.500" fill="var(--k-nucd)"/><circle cx="19" cy="20" r="7.700" fill="var(--k-nuc)"/><circle cx="20.500" cy="20.500" r="3.400" fill="var(--k-nol)"/>
<g fill="none" stroke-linecap="round"><path stroke="var(--k-mitod)" stroke-width="6.500" d="M13.500 35.500Q16.500 33 20 35.500M36.500 31.500Q38.500 34.500 36.500 37"/><path stroke="var(--k-mito)" stroke-width="3.600" d="M13.500 35.500Q16.500 33 20 35.500M36.500 31.500Q38.500 34.500 36.500 37"/><path stroke="var(--k-golgi)" stroke-width="2.400" d="M25 34Q29 33 31 37M24.500 38Q27.500 37.500 28.500 40"/></g>
<g fill="var(--k-ribo)"><circle cx="11" cy="28.500" r="1.300"/><circle cx="36.500" cy="14" r="1.300"/><circle cx="21" cy="8.500" r="1.300"/><circle cx="38.500" cy="24.500" r="1.300"/></g></svg>`;
