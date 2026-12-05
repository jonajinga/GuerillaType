// Builds board.html from draw-board.mjs and shoots board-light.png, board-dark.png,
// board-zoom.png and board-16px.png with Playwright.  Run: node build-board.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { contrast, mix, MATERIALS } from "../../tokens.mjs";
import { ITEMS, RANKS, CSS, BRASS, BRASS_LO, BRASS_HI, insigniaSvg, insigniaC, ribbonRoles, matColor } from "./draw-board.mjs";
import * as H from "./honors.mjs";
import { pointCheck } from "../../check.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { markSvg } = await import("../../../lib/og/picture.js");

const THEMES = {
  light: { page: "#FFFFFF", card: "#F4F4F3", ink: "#111111", paper: "#FFFFFF", muted: "#5C5C5C", line: "#DCDCDA" },
  dark: { page: "#111111", card: "#1B1B1B", ink: "#EDEDED", paper: "#111111", muted: "#9B9B9B", line: "#333333" },
};
const byId = (id) => ITEMS.find((r) => r.id === id);
const sv = (d, id, size, o = {}) => insigniaSvg(d, byId(id), size, { inline: true, ...o });
const pips = (id, filled) => { const r = byId(id); return r.bands ? { n: r.bands, filled } : null; };
const DIRS = { A: "Direction A, the keycap system", B: "Direction B, a refined military set", C: "The chosen set" };

/* ---- 1 and 2: every rank and grade at 128, 48 and 16 ---- */
function sheet(d, { pip = false, small = false } = {}) {
  const big = small ? 96 : 128, fill = (it) => (pip && it.bands ? { n: it.bands, filled: Math.ceil(it.bands / 2) } : null);
  const chip = (it, px, cls, card) => `<span class="chip ${cls}${card ? " card" : ""}">${insigniaSvg(d, it, px, { inline: true, pips: px > 24 ? fill(it) : null })}</span>`;
  return `<div class="cells${small ? " small" : ""}">${ITEMS.map((it) => `<div class="cell"><div class="big">${insigniaSvg(d, it, big, { inline: true, pips: fill(it) })}</div>
  <div class="chips">${chip(it, 48, "", 0)}${small ? "" : chip(it, 48, "", 1)}${d === "C" ? chip(it, 24, "m", 0) + chip(it, 24, "m", 1) : ""}${chip(it, 16, "s", 0)}${small ? "" : chip(it, 16, "s", 1)}</div>
  <div class="nm"><b>${it.name}</b><span>${it.grade ? "Grade above Legend" : `Rank ${it.n}, level${it.bands === 1 ? "" : "s"} ${it.from}${it.bands ? " to " + (it.from + it.bands - 1) : " and up"}`}</span></div></div>`).join("")}</div>`;
}

/* ---- promotion stills: the insignia presses down once like a key and rises with its brass ---- */
function promotion() {
  const it = byId("marksman");
  const frames = [["1 Rest", 0, 1, "ink"], ["2 Press", 1.2, 0.96, "ink"], ["3 Bottom", 2.2, 0.92, "dark"], ["4 Rise", -0.9, 1.02, "base"], ["5 Settle", 0, 1, "bright"]];
  const still = (dy, sy, lip, w = 112) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 26" width="${w}" height="${Math.round((w * 26) / 24)}" aria-hidden="true"><g transform="translate(0 ${dy}) translate(12 22.5) scale(1 ${sy}) translate(-12 -22.5)">${insigniaC(it, "L", { lip })}</g><rect x="2.5" y="24.2" width="19" height="0.6" rx="0.3" class="i"/></svg>`;
  return `<div class="strip">${frames.map(([n, dy, sy, lip]) => fig(still(dy, sy, lip), n)).join("")}<div class="vr"></div>${fig(still(0, 1, "base"), "Reduced motion: one still, with its brass")}</div>`;
}

/* ---- 3: pips ---- */
function pipsSection() {
  const picks = ["recruit", "marksman", "commander"];
  return picks.map((id) => {
    const r = byId(id), cols = [...Array(r.bands + 1).keys()];
    return `<div class="pipgroup"><h4>${r.name}, ${r.bands} pips</h4><div class="piprow">${["C"].map((d) => cols.map((k) => `<figure>${sv(d, id, 48, { pips: pips(id, k) })}<figcaption>${d}, ${k} of ${r.bands}</figcaption></figure>`).join("")).join("")}</div></div>`;
  }).join("") + `<div class="pipgroup"><h4>Marksman at 128 px</h4><div class="piprow">${["C"].map((d) => sv(d, "marksman", 128, { pips: pips("marksman", 1) })).join("")}</div></div>`;
}

/* ---- 4: in context ---- */
function picture(d, id, face, band, name, size) {
  const r = byId(id), pw = Math.round(size * 0.42), round = r.n >= 10;
  const inner = sv(d, id, pw, {});
  return `<span class="pic" style="width:${size}px;height:${size}px">${markSvg({ cut: "head", face, band, size, ink: "var(--ink)", paper: "var(--card)", idSeed: name + size + d })}<span class="pt ${round ? "rd" : ""}" style="width:${pw + 4}px;left:${-Math.round(size * 0.06)}px;bottom:${-Math.round(size * 0.06)}px">${inner}</span></span>`;
}
function context(d) {
  const lines = [["scout", "BrassKestrel482", 38], ["recruit", "QuietOtter215", 11], ["legend", "AmberBison044", 207]].map(([id, cn, wpm]) => `<li>${sv(d, id, 16)}<span><span class="rk">${byId(id).name}</span> ${cn}</span><em>${wpm} wpm</em></li>`).join("");
  const pics = [["lookout", "grin", "teal", "MossHeron117"], ["marksman", "determined", "own", "IronFinch630"], ["legend-3", "proud", "red", "AmberBison044"]].map(([id, face, band, nm]) => `<div class="mem">${picture(d, id, face, band, nm, 96)}${picture(d, id, face, band, nm, 48)}<div class="cap"><b>${byId(id).name}</b> ${nm}</div></div>`).join("");
  const promo = `<div class="promo"><div class="pi">${sv(d, "marksman", 64, { pips: pips("marksman", 1) })}</div><div><div class="pk">Promoted to Marksman</div><div class="ps">Ten runs at 60 wpm or faster. Next rank: Squad Leader at 70 wpm.</div></div></div>`;
  const rows = [["scout", 30, 100, "Earned"], ["marksman", 60, 100, "Earned"], ["squad-leader", 70, 40, "You are here"], ["field-commander", 105, 0, "Next: 105 wpm"]].map(([id, wpm, pct]) => {
    const r = byId(id); return `<div class="rrow"><span class="ri">${sv(d, id, 48, { pips: pips(id, id === "squad-leader" ? 1 : r.bands ? r.bands : 0) })}</span><span class="rn"><b>${r.name}</b><span>from ${wpm} wpm</span></span><span class="bar"><i style="width:${pct}%"></i></span></div>`;
  }).join("");
  return `<div class="ctx"><h4>${DIRS[d]}</h4><h5>Beside a codename, 16 px</h5><ul class="lines">${lines}</ul><h5>The badge at the lower left of a round picture, 96 and 48 px</h5><div class="mems">${pics}</div><h5>On the results card after a run</h5>${promo}<h5>A row on the Ranks page</h5><div class="rrows">${rows}</div></div>`;
}

/* ---- ribbons, medals, patches, stripes ---- */
const fig = (svg, cap) => `<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
function ribbons(dark) {
  const R = H.RIBBONS, rk = (n, w) => H.rackSvg(H.rackItems(n), dark, w), by = (g) => R.filter((r) => r.group === g.id);
  const group = (g) => `<div class="grp"><div class="gn"><b>${g.name}</b><span>${g.mat}</span></div><div class="rib x3">${by(g).map((r) => fig(H.ribbonSvg(r, dark, 96), r.name)).join("")}</div></div>`;
  const pair = (a, b) => [a, b].map((id) => { const r = R.find((x) => x.id === id); return fig(H.ribbonSvg(r, dark, 192), r.name); }).join("");
  return `<h5>24 ribbons, one for each achievement family, at 12 by 32 px (the size they are worn)</h5><div class="rib n">${R.map((r) => fig(H.ribbonSvg(r, dark, 32), r.name)).join("")}</div>
  <h5>The grouping: the material and the two edge stripes mark the group, the centre stripes mark the family. Olive is skill (speed, accuracy, consistency, recovery, variety, layouts, languages). Canvas is practice (streaks, time, volume, endurance, rituals, time of day, lessons, course stages). Leather is reading (library, books, poems, myths, recipes, encyclopedia). Steel is play and tests (games, challenges, drills). Stripes only, at 3 times size.</h5>${H.GROUP_LIST.map(group).join("")}
  <h5>The closest pairs, told apart at 6 times size: Speed and Accuracy, Library and Recipes</h5><div class="rib x3">${pair("speed", "accuracy")}${pair("library", "recipes")}</div>
  <h5>Tier devices: one to four small brass keycaps on a clear centre band, for tiers 2 to 5, shown on Speed and on Challenges; no device covers a pattern</h5><div class="rib x3">${[1, 2, 3, 4].map((n) => fig(H.ribbonSvg(R[0], dark, 96, n), `Speed, tier ${n + 1}`)).join("")}${[1, 4].map((n) => fig(H.ribbonSvg(R[22], dark, 96, n), `Challenges, tier ${n + 1}`)).join("")}</div>
  <h5>Campaign ribbons, each with a small brass bar for its year, at 12 by 32 px and at 3 times size</h5><div class="rib x3">${[2026, 2027, 2028].map((y) => fig(H.campaignSvg(y, dark, 32), `${y}`)).join("")}${[2026, 2027, 2028].map((y) => fig(H.campaignSvg(y, dark, 96), `${y}`)).join("")}</div>
  <h5>Racks in rows of three: one row, the profile rack of four rows (12), and the full rack of 24, at their size and enlarged</h5>
  <div class="racks">${fig(rk(3, 98), "One row, 12 by 32 px each")}${fig(rk(12, 98), "Profile rack, 12 ribbons")}${fig(rk(12, 196), "Profile rack at 2 times")}${fig(rk(24, 98), "Full rack, 24 ribbons")}${fig(rk(24, 147), "Full rack at 1.5 times")}</div>`;
}
const profileCard = (dark, mode) => {
  const body = mode === "Everyday" ? `<div class="hon">${H.rackSvg(H.rackItems(12), dark, 150)}</div>` : `<div class="hon minis">${H.MEDALS.map((m) => H.miniSvg(m, dark, 24)).join("")}</div>`;
  return `<div class="pcard"><div class="ph"><div class="pn"><b>Marksman</b> IronFinch630</div><div class="seg"><span class="${mode === "Everyday" ? "on" : ""}">Everyday</span><span class="${mode === "Dress" ? "on" : ""}">Dress</span></div></div><div class="pbody"><div>${sv("C", "marksman", 96, { pips: pips("marksman", 1) })}</div><div><div class="hl">Honors, ${mode}</div>${body}</div></div></div>`;
};
function medalCase(dark) {
  const wood = MATERIALS.wood[dark ? 1 : 0], lining = mix(matColor("leather", dark), "#000000", 0.6), row = (ms) => `<div class="shelf">${ms.map((m) => `<div class="slot">${H.medalSvg(m, dark, 84)}<span class="plq">${m.name}</span></div>`).join("")}</div>`;
  return `<div class="case" style="--wood:${wood};--lining:${lining}">${row(H.MEDALS.slice(0, 4))}${row(H.MEDALS.slice(4))}</div>`;
}
function medals(dark) {
  const M = H.MEDALS, rev = ["speed", "endurance"].map((id) => M.find((m) => m.id === id));
  return `<h5>Eight full-size medals: a brass piece with an emblem for its family, hung from the family's ribbon. The drape is a tapered strap, wide at the top and narrow at the bar, with one soft shadow across it as a fold. Emblems: speed chevrons, accuracy target, endurance mountain, streaks flame, library book, games die, lessons pencil, challenges two crossed keycaps</h5><div class="rib med">${M.map((m) => fig(H.medalSvg(m, dark, 96), `${m.name}, ${m.shape === "hex" ? "hexagon" : m.shape}`)).join("")}</div>
  <h5>The reverse of two medals, engraved with the person's codename and the date earned (made-up examples)</h5><div class="rib med">${rev.map((m) => fig(H.reverseSvg(m, "IronFinch630", "December 5, 2026", 200), `${m.name}, reverse`)).join("")}</div>
  <h5>Each medal's miniature, a third of the size and drawn for it, at 3 times size and at its own size of 12 by 20 px</h5><div class="rib med">${M.map((m) => fig(H.miniSvg(m, dark, 36), m.name)).join("")}</div><div class="rib">${M.map((m) => H.miniSvg(m, dark, 12)).join("")}</div>
  <h5>The Honors section of a profile: Everyday shows ribbons, Dress shows a row of miniature medals</h5><div class="pcards">${profileCard(dark, "Everyday")}${profileCard(dark, "Dress")}</div>
  <h5>The medal case for the quarters' trophy hall: the eight full-size medals</h5>${medalCase(dark)}`;
}
function patches(dark) {
  const P = H.patchById, show = (ids, w) => `<div class="rib">${ids.map((id) => fig(H.patchSvg(P(id), dark, P(id).vb[1] === 28 ? w * 1.3 : w), P(id).name)).join("")}</div>`;
  const rankFor = (w) => sv("C", "marksman", w, { pips: pips("marksman", 1) }).replace("<svg ", '<svg x="54" y="150" ');
  const stack = `<div class="stack">${H.patchSvg(P("tab-touch"), dark, 110)}${H.patchSvg(P("tab-marathon"), dark, 110)}<div style="margin-top:4px">${sv("C", "marksman", 110, { pips: pips("marksman", 1) })}</div></div>`;
  const months = H.PATCHES.filter((p) => p.kind === "Month");
  const builder = `<div class="builder"><div><h6>6 emblems</h6><div class="rib">${H.CAMP_EMBLEMS.map(([id, nm]) => fig(H.patchSvg(H.campEmblemOnly(id, "canvas"), dark, 72), nm)).join("")}</div></div>
  <div><h6>4 borders</h6><div class="rib">${H.CAMP_BORDERS.map(([id, nm]) => fig(H.patchSvg(H.campBlank(id, "canvas"), dark, 72), nm)).join("")}</div></div>
  <div><h6>4 materials</h6><div class="rib">${["canvas", "olive", "leather", "steel"].map((m) => fig(H.patchSvg(H.campBlank("circle", m), dark, 72), m)).join("")}</div></div></div>`;
  return `<h5>Four tabs, an arched word above the rank</h5>${show(["tab-touch", "tab-dvorak", "tab-marathon", "tab-spanish"], 115)}
  <h5>Monthly mission patches: twelve, one for each month of 2027, each with a seasonal emblem, the month's name around the edge and a small brass year bar</h5><div class="rib">${months.map((p) => fig(H.patchSvg(p, dark, 112), p.name)).join("")}</div>
  <h5>Two library patches: a book finished and a collection complete</h5>${show(["lib-book", "lib-set"], 120)}
  <h5>The camp patch builder: a camp picks one of 6 emblems, one of 4 borders and one of 4 materials, and its name goes around the edge. Four made-up camps</h5>${builder}<div class="rib" style="margin-top:12px">${H.CAMPS.map((p) => fig(H.patchSvg(p, dark, 128), `${p.name}, ${p.shape === "rrect" ? "square" : p.shape}, ${p.mat}`)).join("")}</div>
  <h5>The thread: a faint sheen on the stitched border, light at the top left, two tones of brass and no more; shown at 4 times size</h5><div class="rib">${fig(H.patchSvg(P("camp-Northern Pines"), dark, 256), "Northern Pines")}${fig(H.patchSvg(P("month-6"), dark, 256), "June 2027")}</div>
  <h5>Sleeve rules: a canvas sleeve by default; the camp patch on top, the tabs above the rank, and at most three patches</h5><div class="racks">${fig(stack, "Marksman with two tabs above it")}${fig(H.sleeveSvg(dark, rankFor(52), 220), "Canvas sleeve: camp patch, two tabs, rank. Three patches")}${fig(H.sleeveSvg(dark, rankFor(52), 220, "olive"), "Olive jacket, from the Supply Depot")}</div>`;
}
function gamePatches(dark) {
  const G = H.PATCHES.filter((p) => p.kind === "Game"), bosses = G.filter((p) => p.game === "Boss Battle" && p.id !== "game-boss"), games = G.filter((p) => !bosses.includes(p));
  const row = (list) => `<div class="rib">${list.map((p) => fig(H.patchSvg(p, dark, 112), p.name)).join("")}</div>`;
  return `<h5>One for each of the 8 games, in the order of the games page</h5>${row(["catch", "race", "boss", "storm", "stars", "golf", "skyline", "ciphers"].map((id) => G.find((p) => p.id === "game-" + id)))}
  <h5>One for each of the 5 Boss Battle bosses, in the order they are fought</h5>${row(["typo", "slowkey", "shift", "backspace", "deadline"].map((id) => G.find((p) => p.id === "game-" + id)))}
  <h5>All 13 at 48 px, the size on a profile</h5><div class="rib">${G.map((p) => H.patchSvg(p, dark, 48)).join("")}</div>`;
}
/* ---- the honor sheet and the one-family row ---- */
function honorSheet(dark) {
  const m = H.MEDALS.find((x) => x.id === "streaks");
  return `<div class="hsheet"><div class="hs-medal">${H.medalSvg(m, dark, 150)}</div><div class="hs-body"><div class="hs-kind">Honor, example</div><h3>Streaks medal</h3><p>Earned by typing at least one run a day for 100 days in a row.</p><dl><dt>Date</dt><dd>Earned December 5, 2026</dd><dt>Rarity</dt><dd>Earned by 4% of people <span class="ex">example</span></dd></dl><div class="share">Share</div></div></div>
  <p class="sr"><b>Screen reader name:</b> Streaks medal, earned December 5, 2026. Earned by 4 percent of people. Share button.</p>`;
}
function oneFamily(dark) {
  const r = H.RIBBONS[0], m = H.MEDALS[0];
  return `<div class="fam">${fig(sv("C", "marksman", 96, { pips: pips("marksman", 1) }), "Rank, Marksman")}${fig(H.ribbonSvg(r, dark, 120), "Ribbon, Speed")}${fig(H.medalSvg(m, dark, 62), "Medal, Speed")}${fig(H.patchSvg(H.patchById("tab-touch"), dark, 140), "Patch, tab")}${fig(H.patchSvg(H.patchById("month-1"), dark, 96), "Patch, January")}</div>`;
}
function stripesSection() {
  const st = (d) => [1, 2, 4, 8].map((n) => fig(sv(d, "marksman", 48, { stripes: n }), `${n} stripe${n > 1 ? "s" : ""}`)).join("");
  return `<h5>Service stripes, one for each six months of practice: 1, 2, 4 and 8 under Marksman</h5><div class="piprow">${st("C")}${fig(sv("C", "marksman", 128, { pips: pips("marksman", 1), stripes: 4 }), "At 128 px with 1 pip and 4 stripes")}</div>`;
}

/* ---- 6: contrast ---- */
function contrastRows() {
  const rows = [];
  for (const [tn, t] of Object.entries(THEMES)) {
    const add = (what, fg, bg, where, min = 3, info = false) => rows.push({ tn, what, where, fg, bg, ratio: contrast(fg, bg), min, info });
    for (const g of ["page", "card"]) {
      add("Outline (ink) of every patch, shield and badge", t.ink, t[g], `on the ${g}`);
      add("Brass rims, bars, rockers, stars and ribbon edges", BRASS, t[g], `on the ${g}`);
    }
    add("Chevrons and laurel (ink) on the face (paper)", t.ink, t.paper, "inside");
    add("Pips and keycap frames (ink) on the face (paper)", t.ink, t.paper, "inside");
    add("Brass bar, rocker, bars and stars on the face (paper)", BRASS, t.paper, "inside");
    add("Brass key skirt against the shield (paper)", BRASS_LO, t.paper, "inside");
    add("Legend star (paper) on the brass key face", t.paper, BRASS, "inside");
    add("Brass key face against its skirt (shading of the form, not a meaning part)", BRASS, BRASS_LO, "inside", 1.3, true);
    for (const [what, list] of [["Ribbon stripes against their material", H.RIBBONS], ["Campaign ribbon stripes against their material", [2026, 2027, 2028].map((y) => ({ name: y, mat: { 2026: "olive", 2027: "canvas", 2028: "leather" }[y] }))], ["Patch text and designs against their material", H.PATCHES]]) {
      let worst = null;
      for (const fam of list) { const r = ribbonRoles(fam, tn === "dark"), c = contrast(r.Acol, r.field); if (!worst || c < worst.c) worst = { c, fam, r }; }
      add(`${what}, lowest of ${list.length} (${worst.fam.name})`, worst.r.Acol, worst.r.field, "inside");
    }
    for (const g of ["page", "card"]) add("Medal and device brass edge (base) against the ground", BRASS, t[g], `on the ${g}`);
    add("Mini medal ink mark against its brass", t.ink, BRASS, "inside");
    add("Medal case lining against the brass base", BRASS, mix(matColor("leather", tn === "dark"), "#000000", 0.6), "inside");
    add("Tier device and year bar: ink outline against the brass", t.ink, BRASS, "inside");
  }
  return rows;
}
function contrastTable(rows) {
  const fail = rows.filter((r) => r.ratio < r.min);
  const tr = (r) => `<tr class="${r.ratio < r.min ? "bad" : ""}"><td>${r.tn}</td><td>${r.what}</td><td>${r.where}</td><td><i class="sw" style="background:${r.fg}"></i><i class="sw" style="background:${r.bg}"></i></td><td class="n">${r.ratio.toFixed(2)}</td><td>${r.min}:1</td><td>${r.ratio >= r.min ? "pass" : "FAIL"}</td></tr>`;
  return { html: `<p class="sum">${rows.length - fail.length} of ${rows.length} pass; ${fail.length} fail. Ink and paper are #111111 on #FFFFFF in light and #EDEDED on #111111 in dark; grounds are the page and a card (#F4F4F3, #1B1B1B).</p><table><thead><tr><th>Theme</th><th>Pair</th><th>Where</th><th></th><th>Ratio</th><th>Needs</th><th>Result</th></tr></thead><tbody>${rows.map(tr).join("")}</tbody></table>`, fail };
}
function fileTable() {
  const rows = [];
  for (const d of ["A", "B", "C"]) for (const it of ITEMS) for (const px of (d === "C" ? [16, 24, 48, 128] : [16, 48, 128])) {
    const svg = insigniaSvg(d, it, px, { pips: px > 24 && it.bands ? { n: it.bands, filled: 1 } : null, stripes: px > 24 && it.n === 6 ? 4 : 0 });
    const pc = pointCheck(svg, 1 / 4);
    rows.push({ d, it: it.name, px, bytes: Buffer.byteLength(svg), pc });
  }
  const hs = [];
  for (const dk of [false, true]) {
    for (const r of H.RIBBONS) hs.push([`ribbon ${r.id}`, H.ribbonSvg(r, dk, 32, 4), 1 / 3]);
    for (const m of H.MEDALS) { hs.push([`medal ${m.id}`, H.medalSvg(m, dk, 64), 1 / 3]); hs.push([`mini ${m.id}`, H.miniSvg(m, dk, 12), 1 / 8]); }
    for (const p of H.PATCHES) hs.push([`patch ${p.id}`, H.patchSvg(p, dk, 64), 2 / 3]);
    for (const id of ["speed", "endurance"]) hs.push([`reverse ${id}`, H.reverseSvg(H.MEDALS.find((m) => m.id === id), "IronFinch630", "December 5, 2026", 60), 5 / 8]);
    hs.push(["sleeve", H.sleeveSvg(dk, "", 200), 5 / 3]);
  }
  for (const [name, svg, unit] of hs) rows.push({ d: "honors", it: name, px: 0, bytes: Buffer.byteLength(svg), pc: pointCheck(svg, unit) });
  const worst = Math.max(...rows.map((r) => r.bytes)), bad = rows.filter((r) => r.bytes > 6144 || !r.pc.pass);
  return { worst, bad, count: rows.length, minSp: Math.min(...rows.map((r) => r.pc.minSpacing ?? 99)) };
}

/* ---- the page ---- */
const PAGE_CSS = `*{box-sizing:border-box} body{margin:0;font:14px/1.45 Inter,system-ui,sans-serif;background:var(--page);color:var(--ink);--card-c:var(--card)}
header{padding:28px 32px 6px} h1{margin:0 0 6px;font:600 24px Inter,system-ui,sans-serif} header p{margin:0;color:var(--muted);max-width:900px}
section{padding:22px 32px 10px;border-top:1px solid var(--line);margin-top:18px} h2{margin:0 0 4px;font:600 18px Inter,system-ui,sans-serif} .cap2{margin:0 0 16px;color:var(--muted)}
h4{margin:14px 0 8px;font:600 14px Inter,system-ui,sans-serif} h5{margin:18px 0 8px;font:500 12px Inter,system-ui,sans-serif;color:var(--muted)}
svg{flex:none;display:block} figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px} figcaption{font-size:11px;color:var(--muted);text-align:center}
.cells{display:grid;grid-template-columns:repeat(5,236px);gap:22px 14px} .cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.big{display:flex;justify-content:center;width:100%;padding:12px 0} .chips{display:flex;gap:6px;align-items:center}
.chip{display:flex;align-items:center;justify-content:center;width:42px;height:52px;border-radius:6px;border:1px solid var(--line)} .chip.s{width:24px;height:30px} .chip.m{height:36px} .chip.card{background:var(--card)}
.nm{text-align:center;font-size:12px;line-height:1.3} .nm b{display:block;font-weight:600} .nm span{color:var(--muted);font-size:11px}
.pipgroup{margin-bottom:10px} .piprow{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;margin:6px 0}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:40px} .lines{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.lines li{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid var(--line)} .lines li em{margin-left:auto;font-style:normal;color:var(--muted);font-variant-numeric:tabular-nums} .rk{color:var(--muted)}
.mems{display:flex;gap:26px;flex-wrap:wrap} .mem{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;width:150px} .pic{position:relative;display:inline-block;border-radius:50%;background:var(--card)} .pic>svg{display:block}
.pt{position:absolute;display:flex;justify-content:center;align-items:center;background:var(--paper);border-radius:6px;padding:2px;line-height:0} .pt.rd{border-radius:50%} .cap{width:100%;font-size:12px}
.promo{display:flex;gap:16px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px;max-width:430px} .pk{font:600 16px Inter,system-ui,sans-serif} .ps{color:var(--muted);font-size:13px;margin-top:2px}
.rrows{max-width:470px} .rrow{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)} .ri{width:56px;display:flex;justify-content:center} .rn{display:flex;flex-direction:column;width:140px;font-size:13px} .rn span{color:var(--muted);font-size:12px}
.bar{flex:1;height:8px;border-radius:4px;border:1px solid var(--ink);overflow:hidden} .bar i{display:block;height:100%;background:var(--ink)}
.rib{display:flex;flex-wrap:wrap;gap:14px 18px} .racks{display:flex;gap:44px;align-items:flex-start;flex-wrap:wrap} .stack{display:flex;flex-direction:column;align-items:center}
table{border-collapse:collapse;font-size:12px;width:100%} th,td{text-align:left;padding:4px 8px;border-bottom:1px solid var(--line)} td.n{font-variant-numeric:tabular-nums} tr.bad td{color:#B3261E;font-weight:600} .sw{display:inline-block;width:12px;height:12px;border:1px solid var(--line);margin-right:3px;vertical-align:-2px} .sum{margin:0 0 10px;color:var(--muted)}
.cells.small{grid-template-columns:repeat(8,150px);gap:14px 10px} .cells.small .chip{width:44px;height:30px} .cells.small .chip.s{width:30px}
.rib.med{gap:20px 22px;align-items:flex-start} .rib.x3{gap:14px 16px} .racks{gap:36px 44px}
.pcards{display:flex;gap:24px;flex-wrap:wrap} .pcard{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px;width:430px} .ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px} .pn b{font-weight:600}
.seg{display:flex;border:1px solid var(--ink);border-radius:999px;overflow:hidden;font-size:12px} .seg span{padding:3px 12px} .seg span.on{background:var(--ink);color:var(--paper)}
.pbody{display:flex;gap:18px;align-items:flex-start} .hl{font-size:12px;color:var(--muted);margin:2px 0 6px} .hon.minis{display:flex;gap:6px;flex-wrap:wrap;width:250px}
.case{display:inline-block;background:var(--lining);border:12px solid var(--wood);border-radius:6px;padding:10px 14px} .shelf{display:flex;gap:18px;padding:4px 0 8px;border-bottom:5px solid var(--wood);margin-bottom:8px} .shelf:last-child{margin-bottom:0}
.strip{display:flex;gap:22px;align-items:flex-end;flex-wrap:wrap} .vr{width:1px;align-self:stretch;background:var(--line)} .grp{display:flex;gap:16px;align-items:center;margin:8px 0} .gn{width:90px;font-size:12px;display:flex;flex-direction:column} .gn span{color:var(--muted)}
h6{margin:6px 0;font:600 12px Inter,system-ui,sans-serif} .builder{display:flex;gap:44px;flex-wrap:wrap;align-items:flex-start}
.hsheet{display:flex;gap:26px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:22px 26px;max-width:620px} .hs-kind{font-size:12px;color:var(--muted)} .hs-body h3{margin:2px 0 6px;font:600 22px Inter,system-ui,sans-serif} .hs-body p{margin:0 0 10px;max-width:360px} dl{display:grid;grid-template-columns:70px 1fr;gap:4px 10px;margin:0 0 14px} dt{color:var(--muted)} dd{margin:0} .ex{margin-left:6px;font-size:11px;border:1px solid var(--ink);border-radius:999px;padding:0 7px}
.share{display:inline-block;border:2px solid var(--ink);border-radius:10px;padding:7px 22px;font-weight:600} .sr{max-width:620px;color:var(--muted);font-size:12px;margin:8px 0 0} .fam{display:flex;gap:34px;align-items:flex-end;flex-wrap:wrap}
.chip.m{width:30px} .cells.small .chip.m{width:30px}
.slot{display:flex;flex-direction:column;align-items:center;gap:6px} .plq{background:${BRASS};color:#111111;font-size:10px;font-weight:600;padding:1px 7px;border-radius:2px}`;

function build(theme) {
  const t = THEMES[theme], rows = contrastRows(), ct = contrastTable(rows), ft = fileTable();
  const dark = theme === "dark";
  const body = `<header><h1>Rank insignia, ribbons, medals and patches</h1><p>Ink and paper follow the theme; rank brass ${BRASS} is the one fixed color, with its shade and light. Light falls from the top left everywhere, with three tones of brass and one set of corner radii. Shown here in the ${theme} theme.</p></header>
<section><h2>1. ${DIRS.C}</h2><p class="cap2">One weight across the set: the keycap runs from the patches through the shields, whose tops are shaped like a keycap's skirt, with a heavy ink frame and the brass bars of direction B inside. Field Commander is a plain circle, Commander a circle with a notched rim, Legend a laurel that breaks the circle; Legend grades are notches cut in the brass ring. Shown at 128, 48, 24 and 16 px; the 24 and 16 px drawings are fitted by hand on the pixel grid, not scaled down. Pips from 48 px up.</p>${sheet("C", { pip: true })}
<h4>Pips, in context and service stripes</h4>${pipsSection()}<div class="cols" style="margin-top:14px">${context("C")}<div>${stripesSection()}</div></div></section>
<section><h2>2. Promotion stills</h2><p class="cap2">Marksman presses down once like a key and rises with its brass, in five stills. No animation code; the last still is the one for reduced motion.</p>${promotion()}</section>
<div id="honors">
<section><h2>3. Ribbons</h2><p class="cap2">One ribbon for each achievement family, stripes only. Four materials mark four groups: olive is skill, canvas is practice, leather is reading and steel is play and tests.</p>${ribbons(dark)}</section>
<section><h2>4. Medals and miniature medals</h2><p class="cap2">A medal for each family's top tier, its reverse, its miniature for the Dress view of a profile, and the case for the trophy hall.</p>${medals(dark)}</section>
<section><h2>5. Patches</h2><p class="cap2">Embroidery with a woven face and a stitched border with a faint sheen: tabs, twelve monthly missions, the library and the camp patch builder.</p>${patches(dark)}</section>
<section><h2>6. Game patches</h2><p class="cap2">One patch for each game and one for each boss, each drawn from its own game's world.</p>${gamePatches(dark)}</section>
<section><h2>7. An honor sheet, and one family</h2><p class="cap2">One medal's sheet, with a screen reader name written under it, and a rank, a ribbon, a medal and a patch side by side in one hand.</p>${honorSheet(dark)}<h5>One family: a rank, a ribbon, a medal and two patches</h5>${oneFamily(dark)}</section>
</div>
<section><h2>8. Earlier directions</h2><p class="cap2">Direction A, the keycap system, and direction B, a refined military set, kept for comparison. At 16 px the Legend grades are drawn like plain Legend.</p><h4>${DIRS.A}</h4>${sheet("A", { small: true })}<h4>${DIRS.B}</h4>${sheet("B", { small: true })}</section>
<section><h2>9. Contrast and files</h2><p class="cap2">Every pair must reach 3:1 on both grounds in both themes, measured from the tokens.</p>${ct.html}
<p class="sum" style="margin-top:14px">Files: ${ft.count} drawings (insignia in 3 directions, 17 ranks and grades, 3 or 4 sizes; ribbons, medals, reverses, miniatures, patches and a sleeve in both themes), largest ${ft.worst} bytes (budget 6144); ${ft.bad.length} over budget or with point faults; closest point spacing ${ft.minSp} units on the 96 grid.</p></section>`;
  return { html: `<!doctype html><meta charset="utf-8"><title>Rank insignia board</title><style>${CSS}\n:root{--page:${t.page};--card:${t.card};--ink:${t.ink};--paper:${t.paper};--muted:${t.muted};--line:${t.line}}\n${PAGE_CSS}\n.pic>svg{--ink:${t.ink}}</style>${body}`, fails: ct.fail, ft };
}

const zoomHtml = () => {
  const t = THEMES.light;
  return `<!doctype html><meta charset="utf-8"><style>${CSS}\n:root{--page:#fff;--card:#F4F4F3;--ink:#111;--paper:#fff;--muted:#5C5C5C;--line:#DCDCDA}${PAGE_CSS}\nbody{padding:24px 28px}.cells{grid-template-columns:repeat(6,170px)}.big{padding:6px 0}</style>
<h2>The chosen set at 128 px</h2><p class="cap2">Keycap patches, commander badges and Legend from direction A, brass bars in the shields from direction B, with pips.</p><div class="cells">${ITEMS.map((it) => `<div class="cell"><div class="big">${insigniaSvg("C", it, 128, { inline: true, pips: it.bands ? { n: it.bands, filled: Math.ceil(it.bands / 2) } : null })}</div><div class="nm"><b>${it.name}</b></div></div>`).join("")}</div>`;
};

const html = build("light"), htmlDark = build("dark");
writeFileSync(join(OUT, "board.html"), html.html);
writeFileSync(join(OUT, "board-dark.html"), htmlDark.html);
writeFileSync(join(OUT, "board-zoom.html"), zoomHtml());
const strip = (theme, px) => { const t = THEMES[theme]; return `<!doctype html><meta charset="utf-8"><style>${CSS}\nbody{margin:0;background:${t.page};--ink:${t.ink};--paper:${t.paper}} .r{display:flex;gap:4px;padding:4px 4px 0} svg{flex:none}</style><div class="r">${ITEMS.map((it) => insigniaSvg("C", it, px, { inline: true })).join("")}</div>`; };

const { chromium } = require("playwright");
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }); }
const shoot = async (file, png, width, dsf) => { const page = await browser.newPage({ viewport: { width, height: 600 }, deviceScaleFactor: dsf }); await page.goto("file://" + join(OUT, file)); await page.screenshot({ path: join(OUT, png), fullPage: true }); await page.close(); };
await shoot("board.html", "board-light.png", 1400, 2);
await shoot("board-dark.html", "board-dark.png", 1400, 2);
await shoot("board-zoom.html", "board-zoom.png", 1180, 3);
for (const [file, png] of [["board.html", "board-honors.png"], ["board-dark.html", "board-honors-dark.png"]]) { const page = await browser.newPage({ viewport: { width: 1400, height: 600 }, deviceScaleFactor: 2 }); await page.goto("file://" + join(OUT, file)); await page.locator("#honors").screenshot({ path: join(OUT, png) }); await page.close(); }
// the true 16 and 24 px renderings, enlarged without smoothing, for the pixel check
for (const theme of ["light", "dark"]) for (const px of [16, 24]) {
  const W = 17 * (px + 4) + 8, H2 = px + 8;
  writeFileSync(join(OUT, `board-${px}px-${theme}.html`), strip(theme, px));
  const p = await browser.newPage({ viewport: { width: W, height: H2 }, deviceScaleFactor: 1 });
  await p.goto("file://" + join(OUT, `board-${px}px-${theme}.html`));
  const raw = (await p.screenshot()).toString("base64"); await p.close();
  const p2 = await browser.newPage({ viewport: { width: W * 3, height: H2 * 3 } });
  await p2.setContent(`<body style="margin:0"><img src="data:image/png;base64,${raw}" style="width:${W * 3}px;image-rendering:pixelated">`);
  await p2.screenshot({ path: join(OUT, `board-${px}px-${theme}.png`) }); await p2.close();
}
await browser.close();
const fails = html.fails.length;
console.log(`board built; contrast fails ${fails}; files over budget ${html.ft.bad.length}; worst ${html.ft.worst} bytes`);
for (const r of [...html.fails, ...htmlDark.fails].filter((r, i, a) => a.findIndex((x) => x.tn === r.tn && x.what === r.what && x.where === r.where) === i)) console.log("FAIL", r.tn, r.what, r.where, r.ratio.toFixed(2));
