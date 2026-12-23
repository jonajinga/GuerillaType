/* Camps: the boards of plans/camps.md. The picture of a camp is drawn here, from few flat
   shapes, so that what a camp has grown can be added to it one piece at a time. */
import { icon, face, faces, row, rows, btn, seg, info, title } from "./kit.mjs";

/* ---------- The banner: a shape, two fields, and an emblem from the site's own icons ---------- */
const SHAPE = {
  swallow: "M8 6H92V122L50 96L8 122Z", pennon: "M8 6H92V84L50 124L8 84Z",
  square: "M8 6H92V112H8Z", scallop: "M8 6H92V104Q78 124 64 104Q50 124 36 104Q22 124 8 104Z",
};
const FIELD = {
  plain: "", chief: "M0 0H100V34H0Z", bend: "M0 0H40L100 78V130H72L0 38Z", pale: "M33 0H67V130H33Z", saltire: "M0 0H22L50 40L78 0H100V14L63 58L100 104V130H86L50 78L14 130H0V104L37 58L0 14Z",
};
/* Emblems: solid shapes in a box of 48, each a thing from the camp's own picture. */
const EMBLEM = {
  flame: "M25 3C29 14 41 19 41 32C41 41 33 46 24 46C15 46 7 41 7 31C7 24 13 21 13 14C17 16 19 19 19 23C24 18 25 11 25 3Z",
  star: "M24 3L30.2 17.4L45.8 18.8L34 29.1L37.5 44.4L24 36.3L10.5 44.4L14 29.1L2.2 18.8L17.8 17.4Z",
  pine: "M24 2L36 17H30L40 30H32L43 42H27V47H21V42H5L16 30H8L18 17H12Z",
  moon: "M31 4A21 21 0 1 0 44 32A17 17 0 0 1 31 4Z",
  peak: "M2 42L19 10L27 24L32 16L46 42ZM19 19L14 28L19 25L23 28Z",
  key: "M10 4H38Q44 4 44 10V38Q44 44 38 44H10Q4 44 4 38V10Q4 4 10 4ZM15 11V35H21V26H31V20H21V17H33V11Z",
  kettle: "M14 18H34Q42 38 36 44H12Q6 38 14 18ZM8 24L1 20L0 25L8 34ZM12 16Q12 3 24 3Q36 3 36 16H32Q32 8 24 8Q16 8 16 16Z",
  lantern: "M17 10V6Q17 2 24 2Q31 2 31 6V10H34V15H14V10ZM15 18H33V38H15ZM12 41H36V46H12ZM24 21Q30 28 27 34H21Q18 28 24 21Z",
};
let uid = 0;
/* o: { shape, field, color, second, emblem, stitches } */
export function banner(o, w = 100, at = "") {
  const id = "bn" + uid++, d = SHAPE[o.shape || "swallow"], z = o.es || 50, e = o.emblem ? `<path fill="#fff" fill-rule="evenodd" transform="translate(${50 - z / 2} ${(o.ey || 62) - z / 2}) scale(${z / 48})" d="${EMBLEM[o.emblem]}"/>` : "";
  const st = Array.from({ length: o.stitches || 0 }, (_, i) => `<path d="M${22 + i * 14} 14l8 12m0-12l-8 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join("");
  return `<svg ${at || 'class="bn" data-art aria-hidden="true"'} width="${w}" height="${(w * 1.3).toFixed(1)}" viewBox="0 0 100 130"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path fill="var(--${o.color || "teal"})" d="M0 0H100V130H0Z"/>${FIELD[o.field || "plain"] ? `<path fill="${o.second ? `var(--${o.second})` : "rgba(0,0,0,.26)"}" d="${FIELD[o.field]}"/>` : ""}${e || ""}${st}</g></svg>`;
}
const EMBER = { shape: "swallow", field: "chief", color: "teal", emblem: "flame" };
const OTTER = { shape: "pennon", field: "pale", color: "purple", emblem: "star" };

/* ---------- The picture ---------- */
const f = (x) => +x.toFixed(1);
/* A person: a face above a striped camp blanket. The side toward the fire is lit. */
function person(x, y, s, [head, color], o = {}) {
  const r = 38, k = o.flip ? -1 : 1, id = "pc" + uid++;
  const body = "M-30 22C-58 28-68 46-72 74L-78 116Q-79 130-64 130H64Q79 130 78 116L72 74C68 46 58 28 30 22Z";
  return `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="${id}"><path d="${body}"/></clipPath><g transform="scale(${k} 1)" clip-path="url(#${id})">
  <path fill="var(--${head ? o.tone || "b1" : "anon"})" d="M-90 10H90V140H-90Z"/>${head ? '<path fill="var(--cream)" opacity=".85" d="M-90 96H90V104H-90ZM-90 111H90V116H-90Z"/>' : ""}
  <path fill="var(--shade,rgba(12,16,34,.28))" d="M-14 24L20 140H-10L-34 24Z"/><path fill="var(--lit)" opacity="var(--lito)" d="M26 10H90V140H62C66 104 56 60 26 10Z"/></g><path d="${body}" fill="none" stroke="var(--edge,none)" stroke-width="5"/>
  ${head ? `<foreignObject x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"><div style="transform:scaleX(${k})">${face(head, color + "-cut", 2 * r)}</div></foreignObject>` : `<g transform="scale(${k} 1)"><circle cx="-27" cy="-4" r="9" fill="var(--anon)"/><ellipse cx="0" cy="-3" rx="29" ry="32" fill="var(--anon)"/></g>`}
  ${o.keys ? `<g transform="translate(0 -14)"><rect x="-44" y="72" width="88" height="31" rx="7" fill="var(--hood)"/><rect x="-41" y="72" width="82" height="27" rx="6" fill="var(--cream)"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${-34 + i * 11.8}" y="77" width="8.6" height="7" rx="1.6" fill="var(--hood)"/>`).join("")}<rect x="-20" y="88" width="40" height="6" rx="1.6" fill="var(--hood)"/></g>` : ""}</g>`;
}
/* The fire at four strengths: 0 embers, 1, 2, 3 logs. */
function fire(x, y, n, s = 1) {
  const log = (a, dx, dy) => `<g transform="translate(${dx} ${dy}) rotate(${a})"><rect x="-62" y="-11" width="124" height="22" rx="11" fill="var(--wood)"/><circle cx="${a > 0 ? -52 : 52}" r="8" fill="var(--woodl)"/></g>`;
  const flame = `<path fill="var(--f1)" d="M-2-150C10-116 48-98 52-50C55-14 34 8 0 8C-34 8-56-14-52-52C-50-74-38-82-34-104C-24-96-18-88-16-78C-4-96-6-124-2-150Z"/><path fill="var(--f2)" d="M4-98C10-76 32-62 32-32C32-8 18 6 0 6C-20 6-34-8-32-32C-31-46-22-50-19-64C-12-60-8-54-6-48C2-60 4-78 4-98Z"/><path fill="var(--f3)" d="M2-50C6-38 16-30 16-16C16-2 8 4 0 4C-9 4-17-3-16-16C-15-28-2-34 2-50Z"/>`;
  const embers = `<path fill="var(--f1)" d="M-44 2Q-30-20-8-14Q8-30 24-14Q40-16 46 2Z"/><path fill="var(--f2)" d="M-20 2Q-10-10 2-7Q14-12 22 2Z"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${[-92, -62, -28, 28, 62, 92].map((a, i) => `<ellipse cx="${a}" cy="${[14, 26, 33, 33, 26, 14][i]}" rx="19" ry="13" fill="var(--stone)"/>`).join("")}
  ${n ? `<g transform="scale(${[0, .62, .84, 1.06][n]})">${flame}</g>` : embers}${n > 1 ? log(-14, 4, 8) : ""}${log(14, 0, 12)}</g>`;
}
const pine = (x, y, h, c = "t1") => `<path fill="var(--${c})" d="M${x} ${y - h}C${f(x + h * .07)} ${f(y - h * .7)} ${f(x + h * .2)} ${f(y - h * .3)} ${f(x + h * .23)} ${y}H${f(x - h * .23)}C${f(x - h * .2)} ${f(y - h * .3)} ${f(x - h * .07)} ${f(y - h * .7)} ${x} ${y - h}Z"/>`;
const tent = (x, y, s, c, lamp) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="var(--${c})" d="M0-168L188-150L262 0H78Z"/><path fill="rgba(12,16,34,.34)" d="M0-168L188-150L262 0H78Z"/><path fill="var(--${c})" d="M0-168L84 0H-88Z"/><path fill="var(--glow)" d="M0-120L42 0H-34Z"/><path fill="var(--hood)" d="M0-120L10 0H-34Z"/><path stroke="var(--wood)" stroke-width="7" stroke-linecap="round" d="M0-186V-160M188-166V-148"/>${lamp ? `<g transform="translate(-52 -118)"><path d="M0-34V-12M0-34H50" stroke="var(--wood)" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-13" y="-12" width="26" height="32" rx="7" fill="var(--glow)"/><path fill="var(--wood)" d="M-15-15H15V-8H-15ZM-15 18H15V25H-15Z"/></g>` : ""}</g>`;
const tower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="var(--wood)" stroke-width="11" stroke-linecap="round" fill="none" d="M-52 0L-36-190M52 0L36-190M-46-70L42-130M46-70L-42-130"/><path fill="var(--wood)" d="M-66-206H66V-188H-66Z"/><path fill="var(--hood)" d="M-46-262H46V-206H-46Z"/><path fill="var(--glow)" d="M-26-250H8V-218H-26Z"/><path fill="var(--woodl)" d="M-52-236H-46V-190H-52ZM46-236H52V-190H46Z"/><path fill="var(--wood)" d="M0-318L74-256H-74Z"/></g>`;
const bench = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" rx="13" fill="var(--wood)"/><ellipse cx="${x + w / 2 - 12}" cy="${y + 13}" rx="9" ry="10" fill="var(--woodl)"/>`;
const kettle = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="var(--wood)" stroke-width="7" stroke-linecap="round" fill="none" d="M-4 60V-74Q-4-90 12-90H44V-66"/><path fill="none" stroke="var(--iron)" stroke-width="5" d="M24-34Q24-66 44-66Q64-66 64-34"/><path fill="var(--iron)" d="M20-38H68Q82-4 70 8H18Q6-4 20-38ZM14-24L-2-34L-6-26L12-8Z"/><path fill="var(--lit)" opacity=".55" d="M24-30H34Q24-8 30 2H22Q14-8 24-30Z"/></g>`;
const mast = (x, y, h, b, w = 74) => `<path d="M${x} ${y}V${y - h}" stroke="var(--wood)" stroke-width="8" stroke-linecap="round"/><path d="M${x - 4} ${y - h + 12}H${x + w + 6}" stroke="var(--wood)" stroke-width="6" stroke-linecap="round"/>${banner(b, w, `x="${x + 4}" y="${y - h + 10}"`)}`;
/* o: { W, H, fire, people:[[x,y,s,head,tone,flip,keys]], behind, front, moon:[x,y,r] } in a frame whose fire is at the middle. */
export function scene(o) {
  const { W = 1040, H = 560 } = o, c = W / 2, gy = o.gy || 330, fy = o.fy || 470;
  const far = `<path fill="var(--h1)" d="M0 ${gy - 60}C${f(W * .14)} ${gy - 150} ${f(W * .26)} ${gy - 120} ${f(W * .42)} ${gy - 76}C${f(W * .56)} ${gy - 38} ${f(W * .72)} ${gy - 200} ${W} ${gy - 120}V${H}H0Z"/>`;
  const trees = (o.trees || [[.02, 230], [.075, 180], [.13, 210], [.2, 150], [.72, 150], [.8, 190], [.87, 240], [.94, 200], [.99, 260]]).map(([x, t]) => pine(f(W * x), gy + 24, t)).join("");
  const stars = (o.stars || [[.3, 60], [.42, 36], [.55, 92], [.66, 44], [.78, 80], [.92, 40], [.08, 96]]).map(([x, y]) => `<circle cx="${f(W * x)}" cy="${y}" r="3" fill="var(--cream)" opacity="var(--staro)"/>`).join("");
  const [mx, my, mr] = o.moon || [W * .16, 96, 46], lit = [.5, .72, .86, 1][o.fire ?? 2];
  return `<svg class="scene ${o.cls || ""}" data-art viewBox="0 ${o.top || 0} ${W} ${H - (o.top || 0)}" role="img" aria-label="${o.label || "At the fire: SwiftOtter366, CedarHeron219, NorthPine807, StillWillow118, BrassQuill040, KeenRaven512, and you"}"><rect width="${W}" height="${H}" fill="var(--sky)"/>${stars}<circle cx="${mx}" cy="${my}" r="${mr}" fill="var(--moon)"/>${far}${trees}
  <path fill="var(--gr)" d="M0 ${gy}C${f(W * .25)} ${gy - 26} ${f(W * .7)} ${gy - 20} ${W} ${gy + 6}V${H}H0Z"/>
  <ellipse cx="${c}" cy="${fy}" rx="${f(W * .47 * lit)}" ry="${f(132 * lit)}" fill="var(--p1)"/><ellipse cx="${c}" cy="${fy + 8}" rx="${f(W * .3 * lit)}" ry="${f(82 * lit)}" fill="var(--p2)"/>
  ${o.behind || ""}${(o.people || []).map((p) => person(p[0], p[1], p[2], p[3], { tone: p[4], flip: p[5], keys: p[6] })).join("")}${fire(c, fy, o.fire ?? 2, o.fs || 1)}${o.front || ""}</svg>`;
}
const P = { otter: ["tess", "red"], heron: ["chimp", "gold"], pine: ["orang", "teal"], quill: ["tuft", "blue"], raven: ["mandrill", "green"], tuft: ["tess", "purple"], chimp: ["flange", "orange"], anon: ["", ""] };
/* An empty place: a blanket folded on the log. */
const fold = (x, y, s, t = "b1") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-46" y="-34" width="92" height="38" rx="10" fill="var(--${t})"/><path fill="rgba(12,16,34,.28)" d="M-46-16H46V-12H-46Z"/><path fill="var(--cream)" opacity=".85" d="M22-34H29V4H22ZM34-34H38V4H34Z"/></g>`;
const ALL = ["tent", "lamp", "bench", "kettle", "tower", "flag"];
/* The camp as it stands: items it has grown, people by seat, the fire's strength. */
const WIDE = [[186, 366, .92, "b2"], [286, 372, .96, "b1"], [412, 318, .84, "b3"], [520, 296, .78, "b2"], [632, 318, .84, "b1", 1], [762, 372, .96, "b3", 1], [862, 366, .92, "b2", 1]];
const TALL = [null, [62, 214, .68, "b1"], [172, 178, .56, "b3"], [260, 164, .54, "b2"], [348, 178, .56, "b1", 1], [458, 214, .68, "b3", 1], null];
/* who: seven seats from left to right, each a name of P, "+" for typing now ("heron+"), "_" for a folded blanket, or "" */
export function camp(o = {}) {
  const has = new Set(o.items || ALL), who = o.who || ["raven", "heron+", "pine", "quill", "otter+", "tuft", "chimp"], b = o.banner || EMBER, c = b.color;
  const seats = (S, dy) => { const p = [], e = []; S.forEach((q, i) => { const w = who[i]; if (!q || !w) return; if (w[0] === "_") e.push(fold(q[0], q[1] + dy * q[2], q[2] * .95, q[3])); else p.push([q[0], q[1], q[2], P[w.replace("+", "")], q[3], q[4], w.endsWith("+")]); }); return { p, e: e.join("") }; };
  const w = seats(WIDE, 98), t = seats(TALL, 94), if_ = (k, v) => (has.has(k) ? v : "");
  const a = scene({ W: 1040, H: 540, gy: 316, fy: 446, fire: o.fire ?? 2, cls: "wideonly", label: o.label, people: w.p, front: if_("kettle", kettle(404, 462, .84)),
    behind: if_("tower", tower(880, 336, .92)) + if_("tent", tent(150, 356, 1.05, c, has.has("lamp"))) + if_("tent2", tent(640, 338, .62, "gold")) + if_("flag", mast(424, 330, 268, b, 70)) + if_("bench", bench(236, 456, 330) + bench(804, 456, 330)) + w.e });
  const more = who.length === 7 && who.every((x) => x && x[0] !== "_") ? '<text x="500" y="322" text-anchor="end" style="font:600 19px Inter;fill:var(--say)">and 2 more</text>' : "";
  const z = scene({ W: 520, H: 334, gy: 162, fy: 264, fs: .62, fire: o.fire ?? 2, cls: "tallonly", label: o.label, moon: [52, 40, 21], stars: [[.3, 34], [.42, 18], [.68, 30], [.93, 14], [.03, 74]], trees: [[.02, 120], [.12, 90], [.62, 74], [.71, 104], [.985, 140]], people: t.p, front: if_("kettle", kettle(150, 274, .54)) + more,
    behind: if_("tower", tower(446, 186, .5)) + if_("tent", tent(98, 200, .6, c, has.has("lamp"))) + if_("flag", mast(290, 176, 158, b, 48)) + if_("bench", bench(80, 278, 190) + bench(440, 278, 190)) + t.e });
  return `<div class="hero ${o.cls || ""}">${a}${z}</div>`;
}
/* The week's fire as three logs: full ones, and the part of the next. */
const logs = (part) => `<span class="logs" data-art aria-hidden="true">${[0, 1, 2].map((i) => `<i><b style="width:${Math.max(0, Math.min(1, part * 3 - i)) * 100}%"></b></i>`).join("")}</span>`;
const next = (h, p, b) => `<section class="now"><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ""}</div>${b}</section>`;
/* A stamp for the margin of a book: a drawn mark in a ring. */
const STAMPS = [["star", "Fine line"], ["eye", "Look here"], ["question", "Why?"], ["ghost", "Shivers"], ["flame", "Read on"], ["sparkle", "I laughed"]];
const SEAL = Array.from({ length: 12 }, (_, i) => { const p = (a, r) => `${f(32 + r * Math.cos(a))} ${f(32 + r * Math.sin(a))}`, t = Math.PI / 6; return `${i ? "" : "M" + p(-t / 2, 27)}Q${p(i * t, 35)} ${p((i + .5) * t, 27)}`; }).join("") + "Z";
const stamp = (i, t = -8) => `<span class="stamp" data-art style="--t:${t}deg"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="${SEAL}"/><circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="1.6"/></svg>${icon(STAMPS[i][0], 24)}</span>`;

const css = `
:root{--iron:#2A2740;--sky:#F0C49A;--moon:#FFF3DA;--h1:#C98F82;--t1:#6A5470;--gr:#4A4463;--p1:#7A5560;--p2:#B8694C;--hood:#2A2740;--b1:#8C4A4A;--b2:#4F6A7D;--b3:#7D7350;--lit:#FFB765;--lito:.62;--wood:#5B3A34;--woodl:#D9A06B;--stone:#8C8296;--f1:#D9482B;--f2:#F59A2E;--f3:#FFE3A3;--glow:#FFCF7A;--cream:#FFF3DA;--staro:.0;--anon:#75698A;--say:#FFF3DA;--theirs:#7A5A06}
:root[data-theme=dark]{--iron:#656C98;--sky:#1C2440;--moon:#F2E3BE;--h1:#28325A;--t1:#141A31;--gr:#1A1E36;--p1:#3A2B3E;--p2:#93502F;--hood:#0E1122;--b1:#7A3B40;--b2:#35506A;--b3:#5F5A41;--lit:#FFA552;--lito:.5;--wood:#6A463C;--woodl:#C08A58;--stone:#5A5670;--staro:.9;--anon:#414770;--theirs:#DDB645}
.bn{display:block;flex:none}.scene{display:block;width:100%;height:auto}.scene .face{background:none}
.asleep{--glow:var(--hood)}.hero{border-radius:14px;overflow:hidden;margin-top:6px}.tallonly{display:none!important}
.head{display:grid;gap:20px 40px;margin-top:22px}.head h1{font-size:44px;line-height:1.08;letter-spacing:-.02em}.ht{display:flex;align-items:start;gap:12px}.ht>div{flex:1;min-width:0}.ht p{font-size:18px;color:var(--fg-2);margin-top:4px}
.logs{display:flex;gap:6px}.logs i{display:block;flex:1;height:16px;border-radius:99px;background:var(--bg-3);overflow:hidden}.logs b{display:block;height:100%;background:#D96A2B}
.fire{display:grid;gap:8px;margin-top:16px}.fire p{font-size:16px}
.now{display:grid;gap:16px;align-content:center;padding:22px;border-radius:var(--r);background:var(--fg-0);color:var(--bg-0)}.now h2{font-size:24px;line-height:1.2}.now p{margin-top:4px;font-size:16px}.now .btn{background:var(--bg-0);color:var(--fg-0);justify-self:start}
.two{display:grid;gap:0 16px}
.go{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
@media(min-width:768px){.head{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto 1fr}.head>.now{grid-column:2;grid-row:1/3}.two{grid-template-columns:1fr 1fr}}
@media(max-width:767px){.hero{margin:6px -16px 0;border-radius:0}.wideonly{display:none!important}.tallonly{display:block!important}.head{gap:14px;margin-top:14px}.head h1{font-size:34px}.now{padding:16px 18px 18px;gap:12px}.now h2{font-size:22px}.now p{margin-top:2px}.fire{margin-top:4px}.ht p{font-size:16px}.now .btn{width:100%}}
`;
const back = (t = "Together") => `<a class="back" href="#">${icon("chevron-left", 16)}${t}</a>`;
const head = (h, sub, extra = "", right = "") => `<div class="head"><div class="ht"><div><h1>${h}</h1><p>${sub}</p></div>${info()}</div>${right}${extra}</div>`;
const fireLine = (part, t) => `<div class="fire">${logs(part)}<p>${t}</p></div>`;
const homeRows = `<div class="two">${rows([{ icon: "books", label: "Treasure Island", value: "2 new stamps" }, { icon: "goal", label: "The winter meet", value: "Until Sunday" }])}${rows([{ icon: "teams", label: "People", value: "7" }, { icon: "camps", label: "Log", value: "A new watchtower" }])}</div>`;

/* What a screen reader hears for the picture: what stands, how the fire is, then who is by it. */
const HEARD = (fire, here) => `Copper Ember. ${fire} A tent, a lantern, a kettle, log benches, a watchtower, and a teal banner with a flame. By the fire: SwiftOtter366, CedarHeron219, NorthPine807, StillWillow118, BrassQuill040, KeenRaven512, and you.${here ? ` ${here}` : ""}`;

export default [
  { file: "camps-home-a", title: "Copper Ember", nav: "You", me: ["tess", "red"], w: 1040, css, body: `${back()}${camp({ label: HEARD("The fire burns on two logs of three.", "On the site now: CedarHeron219 and SwiftOtter366.") })}
    ${head("Copper Ember", "14 weeks lit", fireLine(.733, "68 of 100 minutes this week"), next("The relay is on", "Two parts are left", btn("Take one")))}${homeRows}` },
  /* An ordinary Tuesday: no event, nothing new, a small fire. */
  { file: "camps-home-tuesday", title: "Copper Ember", nav: "You", me: ["tess", "red"], w: 1040, css, body: `${back()}${camp({ fire: 1, who: ["raven", "heron", "pine", "quill", "otter", "tuft", "chimp"], label: HEARD("The fire burns on one log of three.") })}
    ${head("Copper Ember", "14 weeks lit", fireLine(.36, "31 of 100 minutes this week"), next("Sit by the fire", "Type anything. It all counts.", btn("Start typing")))}<div class="two">${rows([{ icon: "books", label: "Treasure Island", value: "Chapter 4" }, { icon: "goal", label: "Next event", value: "Monday" }])}${rows([{ icon: "teams", label: "People", value: "7" }, { icon: "camps", label: "Log", value: "14 weeks" }])}</div>` },
  { file: "camps-home-b", title: "Copper Ember", nav: "You", me: ["tess", "red"], w: 640, css: css + `.sit{position:relative;max-width:460px;margin-inline:auto;height:270px;margin-top:8px}.sit>.face{position:absolute;transform:translate(-50%,-50%) scaleX(var(--k));left:var(--x);top:var(--y)}.sit svg{position:absolute;left:50%;top:58px;transform:translateX(-50%)}.sm .ht{align-items:center}.sm{grid-template-columns:1fr!important;margin-top:8px}`, body: `${back()}
    <div class="head sm"><div class="ht">${banner(EMBER, 64)}<div><h1>Copper Ember</h1><p>14 weeks lit</p></div>${info()}</div></div>
    <div class="sit" data-art><svg width="240" height="210" viewBox="-120 -165 240 210" aria-hidden="true">${fire(0, 0, 2)}</svg>${[["raven", 10, 80], ["heron", 17, 46], ["pine", 34, 17], ["quill", 66, 17], ["otter", 83, 46], ["tuft", 90, 80]].map(([n, x, y]) => face(P[n][0], P[n][1] + "-cut", 64).replace("--s:64px", `--s:64px;--x:${x}%;--y:${y}%;--k:${x > 50 ? -1 : 1}`)).join("")}</div>
    ${fireLine(.733, "68 of 100 minutes this week")}
    <div style="margin-top:20px">${next("The relay is on", "Two parts are left", btn("Take one"))}</div>${homeRows.replace('class="two"', "")}` },
  { file: "camps-home-c", title: "Copper Ember", nav: "You", me: ["tess", "red"], w: 1040, css: css + `
.ink{border:0;background:var(--bg-1);--sky:var(--bg-1);--moon:var(--bg-0);--h1:var(--bg-2);--t1:var(--bg-3);--gr:var(--bg-3);--p1:var(--bg-2);--p2:var(--bg-1);--hood:var(--fg-0);--iron:var(--fg-0);--b1:var(--fg-0);--b2:var(--fg-0);--b3:var(--fg-0);--cream:var(--bg-0);--lit:var(--bg-0);--lito:.0;--wood:var(--fg-0);--woodl:var(--bg-1);--stone:var(--rule);--f1:var(--fg-0);--f2:var(--bg-0);--f3:var(--fg-0);--glow:var(--bg-0);--staro:0;--say:var(--fg-0);--edge:var(--bg-1);--shade:none}.logs b{background:var(--fg-0)}`, body: `${back()}${camp({ cls: "ink" })}
    ${head("Copper Ember", "14 weeks lit", fireLine(.733, "68 of 100 minutes this week"), next("The relay is on", "Two parts are left", btn("Take one")))}${homeRows}` },
  { file: "camps-new", title: "Copper Ember", nav: "You", me: ["tess", "red"], w: 1040, css: css + `.ln2 b{font-weight:600;font-size:19px}.ln2 i{display:block;font-style:normal}`, body: `${back()}${camp({ items: ["tent"], fire: 1, who: ["", "_", "", "otter+", "", "_", ""], label: "Your new camp: one tent, a small fire, and two places kept" })}
    ${head("Copper Ember", "A small fire, and room beside it", "", next("Start a line for a friend", '<span class="ln2"><b>It is not down in any map;</b></span>', btn("Type the first half")))}
    <div class="two">${rows([{ icon: "copy", label: "Or give them the code", value: '<span class="code">EMB-4827</span>', go: false }, { icon: "flame", label: "Make the banner" }])}${rows([{ icon: "practice", label: "Type by the fire", value: "20 minutes" }])}</div>` },
  { file: "camps-embers", title: "Copper Ember", nav: "You", me: ["tess", "red"], w: 1040, css, body: `${back()}${camp({ cls: "asleep", fire: 0, who: ["", "", "", "otter", "", "", ""], label: "Your camp asleep: embers, and everything it has grown still standing" })}
    ${head("Copper Ember", "Asleep, and nothing is lost", "", next("One run wakes the fire", "", btn("Type by the fire")))}
    <div class="two">${rows([{ icon: "camps", label: "Log", value: "14 weeks lit" }, { icon: "teams", label: "People", value: "3" }])}${rows([{ face: ["tess", "gold", 32], label: "Share a fire with Quiet Otter", sub: "CedarHeron219 is there", btn: btn("Ask", { cls: "s" }) }])}</div>` },

  { file: "camps-book", title: "Treasure Island", nav: "You", me: ["tess", "red"], w: 760, css: css + `
.bk{display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:26px 18px;margin-top:8px;font-size:21px;line-height:1.62}.bk p{margin:0}.bk .d{color:var(--fg-0)}.bk .t{color:var(--fg-2)}.bk mark{background:var(--fg-0);color:var(--bg-0);border-radius:2px;padding:0 1px}
.mg{display:grid;gap:12px;align-content:start;justify-items:center}.mk{position:relative;display:block;width:60px;height:60px}.mk .face{position:absolute;right:-4px;bottom:-4px;box-shadow:0 0 0 2px var(--bg-0)}
.stamp{position:relative;display:grid;place-items:center;width:58px;height:58px;color:#fff;transform:rotate(var(--t))}.stamp>svg:first-child{position:absolute;inset:0;fill:var(--k,var(--red))}.stamp .i{position:relative}
.lay{display:grid;gap:14px;margin-top:30px;padding:20px;border-radius:var(--r);background:var(--bg-1)}.lay h2{font-size:18px}.lay>div{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 8px}.lay button{display:grid;justify-items:center;gap:6px;font-size:15px;font-weight:500;--k:#655C96}@media(min-width:768px){.lay>div{grid-template-columns:repeat(6,1fr)}}.wait{display:flex;align-items:center;gap:10px;color:var(--fg-2);font-size:16px;grid-column:1/-1}
@media(max-width:767px){.bk{font-size:19px;gap:22px 8px;grid-template-columns:minmax(0,1fr) 60px}}`, body: `${title("Treasure Island", "Copper Ember")}
    <div class="bk"><p class="d">I remember him as if it were yesterday, as he came plodding to the inn door, his sea-chest following behind him in a hand-barrow.</p><div class="mg"><span class="mk" style="--k:var(--gold)">${stamp(0, -9)}${face("tess", "gold", 26)}</span></div>
    <p class="d">I remember him looking round the cover and whistling to himself as he did so, and then breaking out in that old sea-song that he sang so often afterwards.</p><div class="mg"><span class="mk" style="--k:var(--teal)">${stamp(3, 7)}${face("orang", "teal", 26)}</span></div>
    <p class="t"><mark>F</mark>ifteen men on the dead man’s chest. Yo-ho-ho, and a bottle of rum!</p><span></span><p class="wait">${icon("lock", 20)}2 stamps wait further on</p></div>
    <div class="lay"><h2>Leave a stamp</h2><div>${STAMPS.map(([, n], i) => `<button type="button">${stamp(i, [-8, 6, -4, 8, -6, 5][i])}<span>${n}</span></button>`).join("")}</div></div>` },
  { file: "camps-week", title: "This week", nav: "You", me: ["tess", "red"], w: 880, css: css + `.path{margin:4px 0 18px}.path .face{background:none}.path .hero{margin:0!important;border-radius:14px}`, body: `${title("Relay", "Copper Ember")}
    <div class="path">${[["wide", 880, 270, [[86, 206], [228, 150], [370, 206], [512, 150], [654, 206], [796, 150]], 1], ["tall", 390, 300, [[62, 264], [170, 226], [78, 158], [196, 118], [312, 186], [326, 100]], .8]].map(([k, W, H, pts, z]) => { const d = pts.map(([x, y], i) => i ? `S${x - (x - pts[i - 1][0]) * .4} ${y} ${x} ${y}` : `M${x} ${y}`).join(""), who = ["pine", "", "heron", "raven", "", "quill"];
      return `<svg class="${k}only hero" data-art viewBox="0 0 ${W} ${H}" role="img" aria-label="Six torches along a path. Four are lit, by NorthPine807, CedarHeron219, KeenRaven512, and BrassQuill040. Two are free."><rect width="${W}" height="${H}" fill="var(--gr)"/><path d="${d}" fill="none" stroke="var(--p1)" stroke-width="${30 * z}" stroke-linecap="round"/>${pts.map(([x, y], i) => { const n = who[i]; return `<g transform="translate(${x} ${y}) scale(${z})">${n ? `<circle r="58" cy="-34" fill="var(--p2)" opacity=".55"/>` : ""}<rect x="-6" y="-46" width="12" height="62" rx="6" fill="var(--woodl)"/><path d="M-13-54H13L9-38H-9Z" fill="var(--wood)"/>${n ? `<g transform="translate(0 -52) scale(.34)"><path fill="var(--f1)" d="M-2-150C10-116 48-98 52-50C55-14 34 8 0 8C-34 8-56-14-52-52C-50-74-38-82-34-104C-24-96-18-88-16-78C-4-96-6-124-2-150Z"/><path fill="var(--f3)" d="M4-98C10-76 32-62 32-32C32-8 18 6 0 6C-20 6-34-8-32-32C-31-46-22-50-19-64C-12-60-8-54-6-48C2-60 4-78 4-98Z"/></g><foreignObject x="6" y="-30" width="48" height="48">${face(P[n][0], P[n][1] + "-cut", 48)}</foreignObject>` : ""}</g>`; }).join("")}</svg>`; }).join("")}</div>
    ${next("Two torches are left", "25 words each, in any order", btn("Take one"))}
    ${rows([{ icon: "boss", label: "Next week: boss raid", btn: btn("Change", { cls: "s" }) }])}` },
  { file: "camps-meet", title: "The winter meet", nav: "You", me: ["tess", "red"], w: 880, css: css + `
.vs{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:4px}.vs>section{display:grid;justify-items:center;gap:12px;padding:26px 12px 22px;border-radius:var(--r);background:var(--bg-1);text-align:center}.vs h2{font-size:22px;line-height:1.2}.vs b.n{font-size:54px;line-height:1;letter-spacing:-.03em}.vs .bn{width:88px;height:auto}
.ln{margin:16px 0}.ln svg{display:block;width:100%;height:auto}.ln text{font:500 15px Inter;fill:var(--fg-2)}.ln text.me{font-weight:700;fill:var(--fg-0)}
.st{display:flex;align-items:center;gap:14px;margin-top:22px;font-size:16px}.st svg{flex:none}
@media(max-width:767px){.vs b.n{font-size:40px}.vs h2{font-size:18px}.vs .bn{width:68px}}`, body: `${title("The winter meet", "Copper Ember")}
    <div class="vs num"><section>${banner(EMBER, 88)}<h2>Copper Ember</h2><b class="n">103%</b></section><section>${banner(OTTER, 88)}<h2>Quiet Otter</h2><b class="n">101%</b></section></div>
    <div class="ln">${[["wideonly", 880], ["tallonly", 390]].map(([k, W]) => { const m = W / 2, q = W > 500 ? 1 : .455, y = (v) => 100 - (v - 100) * 9, dot = (x, v, c, me, mid) => `<path d="M${x} 100V${y(v)}" ${mid ? "" : 'opacity=".42"'} stroke="var(--${c})" stroke-width="${W > 500 ? 22 : 16}" stroke-linecap="round"/>${me ? `<text class="me" x="${x}" y="${y(v) - 20}" text-anchor="middle">You</text>` : ""}`;
      return `<svg class="${k}" data-art viewBox="0 0 ${W} 210" role="img" aria-label="Each camp's results against each person's own usual. The middle one counts: 103 percent and 101 percent."><path d="M0 100H${W}" stroke="var(--rule)" stroke-width="2"/>${[[-350, 98], [-290, 101], [-230, 103, 0, 1], [-170, 104], [-110, 107, 1]].map(([x, v, me, mid]) => dot(m + x * q, v, "teal", me, mid)).join("")}${[[70, 95], [122, 97], [174, 99], [226, 101, 0, 1], [278, 102], [330, 104], [382, 106]].map(([x, v, , mid]) => dot(m + x * q, v, "purple", 0, mid)).join("")}<text x="${m}" y="180" text-anchor="middle">The line is each person’s own usual.</text><text x="${m}" y="202" text-anchor="middle">The middle one counts.</text></svg>`; }).join("")}</div>
    ${next("Beat your own usual", "One try left", btn("Type it"))}
    <div class="st">${banner({ ...EMBER, stitches: 1 }, 56)}<span>Fall is stitched on the banner</span></div>` },
  { file: "camps-log", title: "Log", nav: "You", me: ["tess", "red"], w: 880, css: css + `
.grown{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.grown figure{border-radius:var(--r);overflow:hidden;background:var(--bg-1)}.grown svg.gi{display:block;width:100%;height:auto}.grown figcaption{padding:10px 14px 12px;font-weight:600}.grown small{display:block;font-weight:400;font-size:14px;color:var(--fg-2)}.grown .nx svg.gi{opacity:.4}
.days{margin-top:30px}.days li{display:grid;grid-template-columns:44px 1fr;gap:16px;min-height:64px;position:relative;padding-bottom:16px}.days li:not(:last-child)::before{content:"";position:absolute;left:21px;top:44px;bottom:0;width:2px;background:var(--sep)}.days .d{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--bg-2)}.days b{display:block;font-size:18px;font-weight:600}.days small{font-size:15px;color:var(--fg-2)}
@media(min-width:768px){.grown{grid-template-columns:repeat(4,1fr)}}`, body: `${title("Log", "Copper Ember")}
    <div class="grown">${[["Kettle", "Week 2", kettle(92, 122, 1.05)], ["Log benches", "Week 4", bench(105, 104, 170) + bench(130, 128, 120)], ["Watchtower", "Week 13", tower(110, 150, .42)], ["Second tent", "At week 20", tent(62, 146, .5, "gold"), 1]].map(([n, w, d, nx]) => `<figure${nx ? ' class="nx"' : ""}><svg class="gi" data-art viewBox="0 0 220 170" aria-hidden="true"><rect width="220" height="170" fill="var(--sky)"/><path fill="var(--h1)" d="M0 96C60 60 150 70 220 88V170H0Z"/><path fill="var(--gr)" d="M0 126C70 112 150 114 220 124V170H0Z"/>${d}</svg><figcaption>${n}<small>${w}</small></figcaption></figure>`).join("")}</div>
    <ol class="days">${[["camps", "The watchtower went up", "December 14, 2026"], ["boss", "The Slow Key was beaten", "November 29, 2026"], ["books", "Six people finished <i>A Christmas Carol</i>", "November 15, 2026"], ["goal", "The fall meet, against Slate Harbor", "October 25, 2026"], ["flame", "Copper Ember was founded", "September 12, 2026"]].map(([i, t, d]) => `<li><span class="d">${icon(i, 20)}</span><span><b>${t}</b><small>${d}</small></span></li>`).join("")}</ol>` },
  { file: "camps-people", title: "People", nav: "You", me: ["tess", "red"], w: 640, css: css + `.row .face{margin:2px 0}.row .l{font-weight:500}.row .l small{font-weight:400}`, body: `${title("People", "Copper Ember")}
    ${btn("Send a link", { icon: "link", cls: "p" })}
    ${rows([{ face: [...P.otter, 44], label: "You", sub: "Keeper", value: "31 min this week", go: false }, { face: [...P.heron, 44], label: "CedarHeron219", sub: "Second keeper" }, { face: [...P.quill, 44], label: "BrassQuill040" }, { face: [...P.raven, 44], label: "KeenRaven512" }, { face: [...P.pine, 44], label: "NorthPine807" }, { face: [...P.tuft, 44], label: "StillWillow118" }, { face: [...P.chimp, 44], label: "SwiftOtter366" }])}
    ${rows([{ label: "Second keeper", value: "CedarHeron219" }, { label: "Count me in my camps", on: true }, { label: "Leave the camp" }], "", "If you are away for five weeks, your second keeps the fire.")}` },
  ...[0, 1].map((lit) => ({ file: lit ? "camps-invite-lit" : "camps-invite", title: "An invitation", nav: "You", me: ["tess", "red"], w: 1040, css: css + `.ask{display:grid;gap:16px;margin-top:20px}.by{display:flex;align-items:center;gap:10px;font-size:17px}.ask h1{font-size:40px;line-height:1.1;letter-spacing:-.02em}.lnx{font-size:40px;line-height:1.3;letter-spacing:-.01em}.lnx b{font-weight:400;color:var(--theirs)}.lnx i{font-style:normal;color:var(--fg-2)}.lnx mark{background:var(--fg-0);color:var(--bg-0);border-radius:3px}.ask .sm2{font-size:17px;color:var(--fg-2)}@media(max-width:767px){.ask{gap:12px;margin-top:14px}.ask h1{font-size:32px}.lnx{font-size:27px}.ask .acts{display:grid}}`, body: `${camp({ fire: lit ? 1 : 0, items: ["tent", "flag", "bench", "kettle", "tower", ...(lit ? ["lamp"] : [])], who: ["anon", "_", "anon", "anon", "heron", "anon", "anon"], label: lit ? "The camp's fire is lit. A blanket is kept for you." : "A camp at dusk with its fire down to embers. CedarHeron219 is there, and a blanket is kept for you." })}
    <div class="ask">${lit ? `<h1>You lit the fire</h1><p class="sm2">Copper Ember is keeping you a place. They will see your name and your picture.</p><div class="acts">${btn("Sit down", { cls: "p big" })}${btn("Not now", { cls: "big" })}</div>` : `<p class="by">${face(...P.heron, 36)}CedarHeron219 left you half a line</p><p class="lnx"><b>It is not down in any map;</b> <mark>t</mark><i>rue places never are.</i></p><div class="acts">${btn("Finish it", { cls: "p big" })}</div>`}</div>` })),
  { file: "camps-banner", title: "Your banner", nav: "You", me: ["tess", "red"], w: 880, css: css + `
.mk2{display:grid;gap:26px}.mk2 .pv{display:grid;place-items:center;padding:30px;border-radius:var(--r);background:var(--bg-1)}.pv .bn{width:200px;height:auto}
.wh{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:22px}.wh>div{display:grid;justify-items:center;border-radius:var(--r);background:var(--bg-1);padding:4px 0}.wh button{display:grid;place-items:center;width:100%;min-height:44px}.wh b{font-size:28px;letter-spacing:-.01em;padding:4px 0}.wh span{font-size:18px;color:var(--fg-2)}
.pick{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0 24px}.pick button{display:grid;place-items:center;padding:12px 0;border-radius:var(--r);background:var(--bg-1)}.pick .bn{width:52px;height:auto}.pick [aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--fg-0)}
.seg{display:flex}.seg>*{flex:1;padding:0 6px}@media(min-width:768px){.mk2{grid-template-columns:340px 1fr}}@media(max-width:767px){.pv .bn{width:130px}.mk2 .pv{padding:20px}}`, body: `${title("Name and banner", "Copper Ember")}
    <div class="mk2"><div class="pv">${banner(EMBER, 200)}</div><div><div class="wh">${[["Clever", "Copper", "Crimson"], ["Current", "Ember", "Falcon"]].map((w) => `<div><button type="button" aria-label="Turn back">${icon("chevron-up", 20)}</button><span>${w[0]}</span><b>${w[1]}</b><span>${w[2]}</span><button type="button" aria-label="Turn on">${icon("chevron-down", 20)}</button></div>`).join("")}</div>
    ${seg(["Shape", "Color", "Pattern", "Emblem"], 3)}<div class="pick">${Object.keys(EMBLEM).map((e, i) => `<button type="button" aria-pressed="${!i}" aria-label="${e}">${banner({ ...EMBER, emblem: e }, 52)}</button>`).join("")}</div>${btn("Raise it", { cls: "p big w" })}</div></div>` },
  { file: "camps-find-a", title: "Find a camp", nav: "You", me: ["tess", "red"], w: 1040, css: css + `.ask{display:grid;gap:18px;margin-top:22px}.ask h1{font-size:44px;line-height:1.1;letter-spacing:-.02em}.ask .ht h1{flex:1}.ask p{font-size:18px;color:var(--fg-2)}@media(max-width:767px){.ask h1{font-size:34px}.seg{display:flex}.seg>*{flex:1;padding:0 4px}.ask .btn{width:100%}}@media(min-width:768px){.ask{justify-items:start}.ask .ht{width:100%}}`, body: `${back()}${camp({ items: ["tent", "bench"], fire: 1, who: ["_", "_", "", "", "", "_", "_"], label: "A new camp with places kept for four people" })}
    <div class="ask"><div class="ht"><h1>Find a camp</h1>${info()}</div><p>How often do you type?</p>${seg(["Most days", "Weekends", "Now and then"], 0)}${btn("Keep me a place", { cls: "p big" })}</div>
    ${rows([{ icon: "link", label: "I have a code" }])}` },
  { file: "camps-find-b", title: "Open camps", nav: "You", me: ["tess", "red"], w: 880, css: css + `.oc{display:grid;gap:14px}.oc>section{display:grid;grid-template-columns:auto 1fr;gap:14px 18px;align-items:center;padding:20px;border-radius:var(--r);background:var(--bg-1)}.oc h2{font-size:22px}.oc p{color:var(--fg-2)}.oc .btn{grid-column:1/-1;justify-self:start;background:var(--bg-3)}@media(min-width:768px){.oc>section{grid-template-columns:auto 1fr auto}.oc .btn{grid-column:auto}}`, body: `${title("Open camps", "Together")}
    <div class="oc">${[[{ shape: "square", field: "bend", color: "blue", emblem: "peak" }, "North Summit", "9 people, most days"], [{ shape: "scallop", color: "green", emblem: "pine" }, "Patient Willow", "5 people, weekends"], [{ shape: "pennon", field: "saltire", color: "orange", emblem: "moon" }, "Amber Heron", "11 people, now and then"]].map(([b, n, t]) => `<section>${banner(b, 64)}<div><h2>${n}</h2><p>${t}</p></div>${btn("Ask to join")}</section>`).join("")}</div>` },
];
