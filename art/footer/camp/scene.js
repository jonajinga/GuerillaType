/* The camp at the foot of the page (plans/footer.md), drawn in layers so
   that it has depth. Every color is a custom property written by
   light.js, so that an hour's change repaints and draws nothing again. A
   layer is 3,000 units wide and stands on its horizon, which is y = 0. */
const n1 = (x) => +x.toFixed(1);
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;
const C = (k) => `var(--c-${k})`, P = (k, d, more = "") => `<path fill="${C(k)}" d="${d}"${more}/>`;
const layer = (name, body, h = 620, deep = 90) => `<div class="cs__l cs__${name}"><svg viewBox="-1500 ${-h} 3000 ${h + deep}" width="3000" height="${h + deep}" aria-hidden="true" focusable="false">${body}</svg></div>`;

/* A pine: tiers with a lit side, a dark side, and snow on it in winter. */
function pine(x, y, h, snow, k = "tree") {
  const w = h * .23, t = h > 90 ? 5 : 4; let a = "", l = "", s = "";
  for (let i = 0; i < t; i++) {
    const top = y - h + (i * h * .8) / t, ww = w * (.34 + (.66 * (i + 1)) / t), bot = top + h * (.3 - i * .012);
    a += `M${n1(x)} ${n1(top)}Q${n1(x + ww * .36)} ${n1(top + (bot - top) * .66)} ${n1(x + ww)} ${n1(bot)}Q${n1(x + ww * .5)} ${n1(bot + h * .025)} ${n1(x)} ${n1(bot + h * .012)}T${n1(x - ww)} ${n1(bot)}Q${n1(x - ww * .36)} ${n1(top + (bot - top) * .66)} ${n1(x)} ${n1(top)}Z`;
    l += `M${n1(x)} ${n1(top)}Q${n1(x - ww * .36)} ${n1(top + (bot - top) * .66)} ${n1(x - ww)} ${n1(bot)}Q${n1(x - ww * .55)} ${n1(bot + h * .02)} ${n1(x - ww * .3)} ${n1(bot - h * .02)}Q${n1(x - ww * .16)} ${n1(top + (bot - top) * .5)} ${n1(x)} ${n1(top)}Z`;
    if (snow) s += `M${n1(x - ww)} ${n1(bot)}Q${n1(x - ww * .42)} ${n1(top + (bot - top) * .62)} ${n1(x)} ${n1(top)}Q${n1(x + ww * .3)} ${n1(top + (bot - top) * .55)} ${n1(x + ww * .62)} ${n1(bot - h * .055)}Q${n1(x + ww * .2)} ${n1(bot - h * .085)} ${n1(x)} ${n1(bot - h * .045)}T${n1(x - ww)} ${n1(bot)}Z`;
  }
  return P("wood-d", `M${n1(x - h * .018)} ${n1(y - h * .1)}h${n1(h * .036)}V${n1(y)}h${n1(-h * .036)}Z`) + P(k, a) + P(k === "tree" ? "tree-l" : "tree", l) + (s ? P("snowcap", s) : "");
}
/* A round tree: bare in winter, in flower in spring, afire in the fall. */
function broad(x, y, h, season) {
  const limb = `<path d="M${x} ${y}Q${n1(x + h * .02)} ${n1(y - h * .3)} ${x} ${n1(y - h * .52)}M${x} ${n1(y - h * .32)}Q${n1(x + h * .08)} ${n1(y - h * .46)} ${n1(x + h * .2)} ${n1(y - h * .62)}M${x} ${n1(y - h * .38)}Q${n1(x - h * .08)} ${n1(y - h * .5)} ${n1(x - h * .2)} ${n1(y - h * .64)}M${x} ${n1(y - h * .5)}Q${n1(x + h * .03)} ${n1(y - h * .7)} ${n1(x - h * .03)} ${n1(y - h * .86)}M${n1(x + h * .1)} ${n1(y - h * .5)}l${n1(h * .16)} ${n1(-h * .03)}M${n1(x - h * .1)} ${n1(y - h * .53)}l${n1(-h * .15)} ${n1(-h * .02)}" fill="none" stroke="${C("wood-d")}" stroke-width="${n1(h * .034)}" stroke-linecap="round"/>`;
  if (season === "winter") return limb;
  const o = [[0, -.78, .22], [-.22, -.66, .18], [.22, -.64, .19], [-.08, -.58, .2], [.1, -.86, .15], [-.3, -.54, .12], [.31, -.52, .12]];
  return limb + o.map(([a, b, r]) => `<circle cx="${n1(x + a * h)}" cy="${n1(y + b * h)}" r="${n1(r * h)}" fill="${C("leaf")}"/>`).join("") + o.slice(0, 5).map(([a, b, r]) => `<circle cx="${n1(x + a * h - r * h * .28)}" cy="${n1(y + b * h - r * h * .3)}" r="${n1(r * h * .56)}" fill="${C("leaf-l")}"/>`).join("");
}
/* The far range: each peak has a lit face, a shaded face, and its snow. */
function range(season) {
  const deep = season === "winter" ? .62 : season === "summer" ? .2 : .34; let s = "";
  for (const [x, h, w] of [[-1420, 250, 330], [-1130, 300, 340], [-820, 232, 330], [-560, 318, 390], [-250, 214, 300], [90, 286, 370], [420, 238, 330], [700, 322, 400], [1010, 246, 340], [1310, 296, 380]]) {
    const y = 0, c = h * deep;
    s += P("far", `M${x - w} ${y}L${x - w * .45} ${n1(-h * .56)}L${x - w * .36} ${n1(-h * .53)}L${x} ${-h}L${n1(x + w * .3)} ${n1(-h * .64)}L${n1(x + w * .42)} ${n1(-h * .6)}L${x + w} ${y}Z`)
      + P("far-l", `M${x} ${-h}L${n1(x - w * .36)} ${n1(-h * .53)}L${n1(x - w * .45)} ${n1(-h * .56)}L${x - w} 0H${n1(x - w * .3)}L${n1(x - w * .1)} ${n1(-h * .42)}L${n1(x - w * .16)} ${n1(-h * .6)}L${n1(x + w * .02)} ${n1(-h * .78)}Z`)
      + P("snowcap", `M${x} ${-h}L${n1(x - w * c / h * .98)} ${n1(-h + c * 1.05)}L${n1(x - w * c / h * .5)} ${n1(-h + c * .8)}L${n1(x - w * c / h * .22)} ${n1(-h + c * 1.1)}L${n1(x + w * c / h * .1)} ${n1(-h + c * .74)}L${n1(x + w * c / h * .42)} ${n1(-h + c)}L${n1(x + w * c / h * .8)} ${n1(-h + c * .96)}Z`, ` opacity=".88"`);
  }
  return s;
}
function ridge(k, base, amp, seed, tooth) {
  const r = rng(seed); let d = `M-1500 90V${-base}`;
  for (let x = -1500; x <= 1500; x += tooth) { const y = -(base + amp * Math.sin(x / 260 + seed) + amp * .5 * Math.sin(x / 97 + seed * 2)), h = tooth * (.9 + r() * 1.5); d += `L${n1(x + tooth * .5)} ${n1(y - h)}L${n1(x + tooth)} ${n1(y)}`; }
  return P(k, d + "V90Z");
}

/* The moon at its true age: the lit part as one path. */
function moonPath(age, r) { const k = Math.cos(age * 2 * Math.PI), full = age < .5 ? 1 : 0; return `M0 ${-r}A${r} ${r} 0 0 ${full} 0 ${r}A${n1(Math.abs(k) * r)} ${r} 0 0 ${k > 0 ? 1 - full : full} 0 ${-r}Z`; }
/* The stars that stand in the south, or overhead, in each season. */
const FIGURES = {
  winter: [[430, -452, [[0, 0, 3], [58, 8, 2.6], [20, 52, 2], [32, 49, 2], [44, 46, 2], [6, 104, 2.4], [66, 98, 3.2], [28, -26, 1.6], [34, 66, 1.4], [35, 76, 1.6]]]],
  spring: [[-470, -480, [[0, 0, 2.6], [44, 12, 2.4], [78, 4, 2.4], [112, 14, 2.2], [122, 50, 2.4], [178, 46, 2.6], [172, 4, 2.8]]]],
  summer: [[380, -470, [[0, 0, 3], [-34, 40, 2.4], [-70, 84, 2], [-108, 130, 2.6], [-74, 14, 2.2], [14, 74, 2.2]]]],
  fall: [[-430, -470, [[0, 0, 2.6], [32, 34, 2.8], [66, 14, 2.6], [94, 48, 2.4], [130, 22, 2.4]]]],
};
const twinkle = (part) => { const r = rng(400 + part); return `<g class="cs__stars">${Array.from({ length: 16 }, () => `<circle cx="${n1(-1100 + r() * 2200)}" cy="${n1(-560 + r() * 330)}" r="${n1(1.4 + r() * 1.1)}"/>`).join("")}</g>`; };
function heavens(L) {
  const r = rng(77); let s = `<g class="cs__stars">`;
  for (let i = 0; i < 150; i++) { const y = -600 + r() * 420; s += `<circle cx="${n1(-1500 + r() * 3000)}" cy="${n1(y)}" r="${n1(.6 + r() * r() * 1.6)}"/>`; }
  for (const [x, y, pts] of FIGURES[L.season]) for (const [a, b, q] of pts) s += `<circle cx="${x + a}" cy="${y + b}" r="${q}"/>`;
  s += `</g>`;
  const arc = (t) => [n1(-430 + 860 * t), n1(-96 - 330 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))))];
  if (L.sun !== null) { const [x, y] = arc(L.sun); s += `<g class="cs__sun" transform="translate(${x} ${y})"><circle r="150" fill="url(#cs-halo)" class="soft"/><circle r="30"/></g>`; }
  if (L.moon !== null && (L.sun === null)) { const [x, y] = arc(L.moon); s += `<g transform="translate(${x} ${y})"><circle r="96" fill="url(#cs-halo)" class="soft" opacity=".5"/><circle r="24" fill="${C("sky-2")}"/><path d="${moonPath(L.age, 24)}" fill="#fdf6e0" transform="rotate(18)"/></g>`; }
  return `<defs><radialGradient id="cs-halo"><stop offset="0" stop-color="#fff6d8" stop-opacity=".75"/><stop offset=".3" stop-color="#ffeab8" stop-opacity=".28"/><stop offset="1" stop-color="#ffeab8" stop-opacity="0"/></radialGradient></defs>${s}`;
}
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${P("cloud-d", "M-96 6Q-118 4-112-16Q-104-34-80-30Q-72-62-36-58Q-14-84 18-66Q52-72 60-40Q96-42 98-14Q100 6 78 6Z")}${P("cloud", "M-92-4Q-112-6-104-20Q-96-34-76-30Q-68-60-36-56Q-14-82 16-64Q46-70 54-42Q30-34 20-20Q-4-34-30-16Q-54-26-66-6Z")}</g>`;

/* The things that come by. One a day, by the date and the hour. */
const GUESTS = {
  owl: { name: "An owl on the pine", at: "night", in: "trees", d: () => `<g transform="translate(-318 -128)">${P("brown", "M-13 14Q-17-10-9-17L-11-25L-3-19H3L11-25L9-17Q17-10 13 14Q0 24-13 14Z")}${P("cream", "M-7 12Q-8-2 0-4Q8-2 7 12Q0 18-7 12Z")}<circle cx="-5" cy="-10" r="4.4" fill="${C("lamp")}"/><circle cx="5" cy="-10" r="4.4" fill="${C("lamp")}"/><circle cx="-5" cy="-10" r="1.9" fill="#15100c"/><circle cx="5" cy="-10" r="1.9" fill="#15100c"/>${P("brass", "M-2-7H2L0-3Z")}</g>` },
  fox: { name: "A fox at the edge of the trees", at: "any", in: "camp", d: () => `<g transform="translate(-296 -4)">${P("fox", "M-34-20Q-52-34-46-46Q-30-44-24-24Q-8-34 12-26L18-40L24-32L32-36L32-24L46-16L32-10Q28-4 28 0H22L20-10H-12L-14 0H-20L-20-12Q-28-14-34-20Z")}${P("cream", "M46-16L32-10L26-14L34-19ZM-46-46Q-38-44-33-37Q-42-34-46-46Z")}<circle cx="33" cy="-22" r="1.8" fill="#15100c"/></g>` },
  canoe: { name: "A canoe on the lake", at: "day", in: "lake", d: () => `<g transform="translate(150 -17)">${P("red", "M-40-6Q-44 4-28 7H28Q44 4 40-6Q34 1 0 1T-40-6Z")}${P("dark", "M-8 0Q-12-20-2-24Q-8-34 0-37Q8-34 2-24Q12-18 8 0Z")}<path d="M6-18L24 9" stroke="${C("wood-l")}" stroke-width="2.6" stroke-linecap="round"/></g>` },
  balloon: { name: "A balloon over the hills", at: "day", in: "sky", d: () => `<g transform="translate(-250 -330)">${P("red", "M0-56C34-56 48-30 42-6C38 12 20 24 12 40H-12C-20 24-38 12-42-6C-48-30-34-56 0-56Z")}${P("cream", "M0-56C14-56 20-30 18-6C16 14 8 26 5 40H-5C-8 26-16 14-18-6C-20-30-14-56 0-56Z")}<path d="M-9 42L-7 54M9 42L7 54" stroke="${C("wood-d")}" stroke-width="1.6"/>${P("wood-l", "M-9 54H9L7 66H-7Z")}</g>` },
  deer: { name: "A deer by the water", at: "any", in: "shore", d: () => `<g transform="translate(158 0)">${P("brown", "M-30-34Q-34-40-30-44Q-10-42 6-42Q14-50 16-62L10-66L18-68L22-74L26-68L38-62L36-57L27-56Q26-42 20-30L20 0H16L13-22L6-24L4 0H0L-2-24H-16L-20-14L-18 0H-22L-26-16Z")}<path d="M20-72Q14-84 18-92M19-80L11-86M24-72Q30-82 27-92M27-80L34-86" fill="none" stroke="${C("wood-l")}" stroke-width="2.2" stroke-linecap="round"/></g>` },
  kite: { name: "A kite somebody let go", at: "day", in: "sky", d: () => `<g transform="translate(240 -350) rotate(18)">${P("teal", "M0-34L24 0L0 40L-24 0Z")}${P("cream", "M0-34L24 0H0ZM0 40L-24 0H0Z")}<path d="M0 40Q-20 66 0 88T-10 134" fill="none" stroke="${C("cream")}" stroke-width="2"/>${P("red", "M-14 60L-4 66L-14 72ZM12 84L2 90L12 96Z")}</g>` },
  washing: { name: "Bandanas on the line", at: "any", in: "camp", d: () => `<path d="M-232-118Q-300-92-372-128" fill="none" stroke="${C("wood-d")}" stroke-width="2"/>${[["red", -262, -107], ["teal", -300, -103], ["brass", -338, -111]].map(([k, x, y]) => P(k, `M${x - 14} ${y}L${x + 14} ${y - 1}L${x + 2} ${y + 26}Z`)).join("")}` },
  star: { name: "A shooting star", at: "night", in: "sky", d: () => `<g><path d="M-330-500L-190-446" stroke="#fff8e0" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><circle cx="-190" cy="-446" r="3.6" fill="#fff8e0"/></g>` },
};
const guestOf = (d, night) => { const all = Object.keys(GUESTS).filter((k) => GUESTS[k].at === "any" || (GUESTS[k].at === "night") === night); return all[roll(dayNo(d) + 40, all.length)]; };
/* Days the camp keeps. */
const FEAST = (d) => { const m = d.getMonth() + 1, n = d.getDate(); return (m === 12 && n === 31) || (m === 1 && n === 1) ? "newyear" : m === 12 && n > 17 ? "lights" : m === 10 && n > 24 ? "pumpkin" : m === 6 && n === 23 ? "typewriter" : ""; };

/* The mark as it is. At night a black gorilla is lost, so the moon lights
   the edge of him that is up and away, and the fire the edge that faces
   it; or, the other way it was drawn, a paper edge all round. */
function gorilla(m, face, edge, fire) {
  const p = (c, d) => `<path fill="${/^(ink|band|pupil)$/.test(c) ? "var(--ink)" : "var(--paper)"}" fill-rule="evenodd" d="${d}"/>`;
  return `${edge === "paper" ? `<path d="${m.outer}" fill="none" stroke="var(--edge)" stroke-width="9" stroke-linejoin="round"/>` : edge === "light" ? `<defs><linearGradient id="cs-rim" gradientUnits="userSpaceOnUse" x1="150" y1="90" x2="400" y2="300"><stop offset="0" stop-color="#a9c3f2"/><stop offset=".42" stop-color="#7f9bd0"/><stop offset=".66" stop-color="${fire ? "#c0683a" : "#53699c"}"/><stop offset=".86" stop-color="${fire ? "#ffa04a" : "#53699c"}"/></linearGradient></defs><path d="${m.outer}" fill="none" stroke="url(#cs-rim)" stroke-width="8" stroke-linejoin="round"/>` : ""}${p("ink", m.body)}${p("paper", m.boardMark)}${m.keys.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="var(--ink)"/>`).join("")}${p("paper", m.ear)}${m.band.map(([c, d]) => p(c, d)).join("")}<g class="face">${m.faces[face].map(([c, d]) => p(c, d)).join("")}</g>`;
}
const beret = (m) => m.beret.map(([id, k, d]) => `<path d="${d}" fill="${k === "gold" ? "#e2b227" : "#b8282e"}"/>`).join("");
/* A friend in a blanket, as in a camp's own picture, turned to the fire. */
function mate(m, who, x, s, tone) {
  return `<g transform="translate(${x} 0) scale(${-s} ${s})"><svg x="-52" y="-182" width="112" height="112" viewBox="250 70 176 176">${m.heads[who]}</svg>${P(tone, "M-26-92C-54-86-64-68-68-40L-74 2Q-74 12-60 12H60Q74 12 74 2L68-40C64-68 54-86 34-92Q4-76-26-92Z")}${P("cream", "M-71-18Q0-6 71-18L72-9Q0 4-72-9Z", ` opacity=".85"`)}${P("dark", "M-30-91L-20 12H-60Q-74 12-74 2L-68-40C-64-68-54-86-30-91Z", ` opacity=".24"`)}</g>`;
}
function fireArt(n) {
  const log = (a, x, y) => `<g transform="translate(${x} ${y}) rotate(${a})">${`<rect x="-46" y="-8" width="92" height="16" rx="8" fill="${C("wood")}"/><rect x="-44" y="-8" width="80" height="5" rx="2.5" fill="${C("wood-l")}"/>`}<circle cx="${a > 0 ? 39 : -39}" r="6" fill="${C("wood-l")}"/></g>`;
  const f = (k, d, c) => `<path class="fl fl-${c}" fill="${C(k)}" d="${d}"/>`;
  const flames = f("f-1", "M-2-128C10-98 42-84 46-42C48-12 28 4 0 4C-28 4-48-12-44-44C-42-62-32-70-30-88C-20-82-15-74-13-66C-4-80-6-104-2-128Z", "a") + f("f-2", "M4-86C10-66 28-54 28-28C28-8 16 3 0 3C-18 3-30-8-28-28C-27-41-19-44-17-57C-10-53-7-47-5-42C2-53 4-69 4-86Z", "b") + f("f-3", "M2-46C6-34 15-28 15-14C15-3 8 2 0 2C-9 2-16-4-15-14C-14-24-2-30 2-46Z", "c");
  return `<ellipse cy="6" rx="64" ry="13" fill="${C("dark")}" opacity=".45"/>${[-58, -36, -12, 14, 38, 60].map((x, i) => `<ellipse cx="${x}" cy="${[3, 11, 15, 15, 11, 3][i]}" rx="14" ry="9" fill="${C(i % 2 ? "stone" : "stone-l")}"/>`).join("")}${log(16, -4, -2)}${n > 1 ? log(-32, 6, -10) : ""}${n ? `<g class="flames" transform="scale(${n > 1 ? 1.12 : .72})">${flames}</g>` : ""}${log(-14, 4, 0)}${n ? "" : P("wood-l", "M-24-14L-6-30L2-14ZM4-14L16-28L24-14Z")}`;
}
/* What a person may own: a small keyboard on a crate. */
const crate = (x, y, w, h) => P("wood", `M${x} ${y}h${w}v${h}h${-w}Z`) + P("wood-l", `M${x} ${y}h${w}v${n1(h * .18)}h${-w}ZM${x} ${n1(y + h * .4)}h${w}v${n1(h * .16)}h${-w}Z`) + P("wood-d", `M${x} ${n1(y + h * .86)}h${w}v${n1(h * .14)}h${-w}ZM${x + 5} ${y}h5v${h}h-5ZM${x + w - 10} ${y}h5v${h}h-5Z`);
function keyboard(x, y) { let s = `<path fill="${C("teal")}" d="M${x} ${y}h84q4 0 4 4l4 20q0 5-5 5h-88q-5 0-4-5l2-20q0-4 3-4Z"/>`; for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - (r === 2 ? 4 : 0); i++) s += `<rect x="${n1(x + 5 + i * 8.8 + r + (r === 2 && i > 1 ? 18 : 0))}" y="${y + 4 + r * 7}" width="${r === 2 && i === 1 ? 24 : 7}" height="5" rx="1.2" fill="${C(r === 1 && i === 8 ? "red" : "cream")}"/>`; return s; }

/* The camp itself. who: new, typed, goal, long, child. */
function campArt(m, L, o) {
  const { fire, who, guest, feast, face, accounts } = o, long = who === "long"; let s = "";
  s += `<ellipse class="flatglow" cx="122" cy="10" rx="${fire ? 170 : 0}" ry="26" fill="${C("f-2")}" opacity=".28"/>`;
  if (guest && GUESTS[guest].in === "camp") s += GUESTS[guest].d();
  /* The tent, open, with a lamp in it at night. */
  s += P("canvas-d", "M-150-146L-2-132L46 6H-104Z") + P("canvas", "M-150-146L-2-132L18-74L-130-84Z") + P("canvas-l", "M-150-146L-92 6H-226Z") + P("dark", "M-150-118L-116 6H-188Z") + (L.night ? P("lamp", "M-150-98L-128 6H-176Z") : "") + P("canvas-l", "M-150-118L-160-60Q-172-20-194 6H-188Z");
  s += `<path d="M-150-160V-144M-2-146V-130M-150-146L-262 10M-2-132L74 10" stroke="${C("wood-d")}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  if (L.season === "winter") s += P("snowcap", "M-156-146Q-150-156-140-148L-2-136Q8-134 12-116Q-20-128-60-124T-134-132Q-146-126-160-122Z");
  if (long) { s += `<g transform="translate(-150 -62)"><path d="M0-26V0" stroke="${C("red")}" stroke-width="9"/><path d="M-1.5-26h3V0h-3Z" fill="${C("cream")}"/><circle cy="9" r="11" fill="${C("brass")}"/><path d="M0 2l2 4.4 4.8.5-3.6 3.2 1 4.7L0 12.400l-4.200 2.400 1-4.700-3.600-3.200 4.800-.500Z" fill="${C("canvas-l")}"/></g>`; }
  if (long && accounts) s += `<path d="M-262 8V-232" stroke="${C("wood-l")}" stroke-width="6" stroke-linecap="round"/><g class="flag"><path fill="${C("teal")}" d="M-259-228Q-226-240-196-226T-140-228L-158-202L-140-178Q-168-166-196-178T-259-176Z"/>${P("cream", "M-214-216C-210-206-200-202-200-192C-200-184-206-180-213-180C-221-180-227-185-227-193C-227-199-222-201-222-207C-219-205-217-203-217-200C-213-204-212-210-214-216Z")}</g>`;
  if (feast === "lights") s += `<path d="M-150-158Q-20-86 126-190" fill="none" stroke="${C("wood-d")}" stroke-width="2"/>${[.1, .22, .34, .46, .58, .7, .82, .94].map((t, i) => { const x = (1 - t) ** 2 * -150 + 2 * t * (1 - t) * -20 + t * t * 126, y = (1 - t) ** 2 * -158 + 2 * t * (1 - t) * -86 + t * t * -190; return `<circle cx="${n1(x)}" cy="${n1(y + 5)}" r="4.600" fill="${[C("lamp"), C("red"), C("teal")][i % 3]}"/>`; }).join("")}<path d="M126-192V6" stroke="${C("wood")}" stroke-width="0"/>`;
  /* The kettle over the fire. */
  s += `<path d="M62 8L122-152L184 8M122-152V-120" stroke="${C("wood")}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M106-104Q122-128 138-104" fill="none" stroke="${C("iron")}" stroke-width="4"/>${P("iron", "M102-104H142Q152-78 142-70H104Q92-78 102-104ZM141-96L156-104L159-98L146-84Z")}${P("stone", "M106-100H114Q106-86 110-76H104Q98-86 106-100Z")}`;
  if (long && accounts) s += mate(m, "female", 306, .56, "teal") + mate(m, "chimpanzee", 236, .66, "red");
  if (long) s += crate(-262, -34, 104, 40) + `<g transform="translate(-256 -62)">${keyboard(0, 0)}</g>`;
  else s += crate(-252, -30, 62, 34) + P("red", "M-236-46h18v16h-18Z") + `<path d="M-218-42q9 0 9 5t-9 5" fill="none" stroke="${C("red")}" stroke-width="3"/>`;
  if (feast === "typewriter") s += `<g transform="translate(-246 -74)">${P("cream", "M18-28H60V6H18Z")}${P("dark", "M4 6H74L82 40H-4Z")}${P("iron", "M-4 0H82V10H-4Z")}${[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${10 + i * 11 + r * 2}" cy="${18 + r * 7}" r="2.600" fill="${C("cream")}"/>`).join("")).join("")}</g>`;
  /* He who lives here. */
  s += `<g class="him" transform="translate(-74 ${-164 + 6}) scale(.424) translate(-98 -62)">${gorilla(m, face, !L.night ? "" : o.edge === "paper" ? "paper" : o.dark ? "" : "light", fire)}${long && accounts ? beret(m) : ""}</g>`;
  if (feast === "pumpkin") s += `<g transform="translate(196 -12)">${P("fox", "M-26 16Q-40-2-26-18Q-12-28 0-20Q12-28 26-18Q40-2 26 16Q12 24 0 18Q-12 24-26 16Z")}${P("lamp", "M-16-6l6-7 5 7ZM6-6l5-7 6 7ZM-15 3Q0 14 16 3L10 11 5 8 0 13-6 8-10 11Z")}${P("tree", "M-3-20Q-4-30 5-31L6-26Q3-24 4-20Z")}</g>`;
  return s;
}

/* What falls: one tile, scattered by the same seed for everybody. */
function falling(kind) {
  const r = rng(kind === "rain" ? 9 : 21), W = kind === "leaves" ? 760 : 420; let d = "";
  for (let i = 0; i < (kind === "leaves" ? 9 : kind === "rain" ? 40 : 30); i++) { const x = n1(10 + r() * (W - 30)), y = n1(6 + r() * 384); d += kind === "rain" ? `M${x} ${y}l-6 ${n1(16 + r() * 14)}` : kind === "snow" ? `<circle cx="${x}" cy="${y}" r="${n1(1 + r() * 2.2)}"/>` : `<path fill="${i % 2 ? "#cf6a2c" : "#e2a53f"}" d="M${x} ${y}q8-9 17-2q-8 8-17 2Z"/>`; }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="420" fill="#fff">${kind === "rain" ? `<path d="${d}" stroke="#dcebf5" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/>` : d}</svg>`)}")`;
}
const air = (kind, more = "") => `<div class="cs__air ${kind}${more}" style='background-image:${falling(kind)}'></div>`;

/* The whole scene. Returns the layers behind the signs, and the camp. */
function campScene(m, L, o) {
  const snow = L.season === "winter", r = rng(5), g = (k) => (o.guest && GUESTS[o.guest].in === k ? GUESTS[o.guest].d() : "");
  const many = { cloud: 9, rain: 10, snow: 9, fog: 5, wind: 5, clear: 3 }[o.weather];
  let far = "", mid = "", near = "";
  for (let i = 0; i < many; i++) far += cloud(-1380 + (i * 2800) / many + r() * 90, -290 - r() * 110, .6 + r() * .7);
  /* The trees part in the middle, where the lake shows. */
  for (let i = 0; i < 74; i++) { const x = -1490 + i * 41 + r() * 22, a = Math.abs(x); if (a < 236) continue; mid += i % 7 === 3 && a > 330 ? broad(n1(x), 6, 120 + r() * 50, L.season) : pine(x, 8, 96 + r() * 84 - Math.max(0, 420 - a) * .12, snow); }
  for (const [x, h] of [[-1240, 330], [-1010, 270], [-880, 350], [880, 340], [1040, 270], [1230, 360]]) near += pine(x, 40, h, snow, "tree-n");
  const water = P("water", "M-760 4Q-640-34-300-36H320Q640-34 780 4Q400 26 0 24T-760 4Z");
  const glints = (n) => `<path stroke="${C("glint")}" stroke-width="2.4" stroke-linecap="round" d="${Array.from({ length: n }, () => `M${n1(-440 + r() * 880)} ${n1(-28 + r() * 26)}h${n1(16 + r() * 40)}`).join("")}"/>`;
  let sod = ""; const q = rng(31);
  for (let i = 0; i < 90; i++) { const x = n1(-1490 + q() * 2980), y = n1(26 + q() * 230); sod += snow ? `M${x} ${y}q14-5 28 0q-14 3-28 0Z` : `M${x} ${y}l3-13 3 13 4-9 1 9Z`; }
  let bloom = ""; if (!snow) for (let i = 0; i < 46; i++) { const x = n1(-1490 + q() * 2980), y = n1(24 + q() * 230); if (Math.abs(x) < 560 && y > 96) continue; bloom += L.season === "fall" ? `<path d="M${x} ${y}q7-7 14 0q-7 6-14 0Z" fill="${C(i % 2 ? "leaf" : "leaf-l")}"/>` : L.season === "spring" ? `<circle cx="${x}" cy="${y}" r="3" fill="${C(i % 3 ? "cream" : "leaf")}"/>` : i % 3 ? "" : `<circle cx="${x}" cy="${y}" r="2.600" fill="${C("canvas-l")}"/>`; }
  const ground = P("land", "M-1500 14Q-1100-10-700 8T0 10T760 6T1500 12V330H-1500Z") + P("land-l", "M-1500 14Q-1100-10-700 8T0 10T760 6T1500 12V22Q1100 4 760 18T0 22T-700 20T-1500 26Z") + P("land-2", "M-1500 120Q-900 80-300 112T700 100T1500 126V330H-1500Z") + P(snow ? "land-l" : "land-2", sod) + bloom;
  const burst = (x, y, c, d) => `<g class="burst" style="animation-delay:${d}s;transform-origin:${x}px ${y}px">${Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return `<path d="M${n1(x + Math.cos(a) * 22)} ${n1(y + Math.sin(a) * 22)}L${n1(x + Math.cos(a) * 62)} ${n1(y + Math.sin(a) * 62)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; }).join("")}</g>`;
  return {
    back: layer("sky", heavens(L) + (o.guest === "star" ? "" : g("sky")) + (o.feast === "newyear" && L.night ? burst(-300, -400, "#ffd27a", 0) + burst(130, -450, "#ff8f7a", -1.1) + burst(430, -370, "#8fd9d2", -2) : ""))
      + (L.vars.stars > 0 ? layer("sky tw a", twinkle(1)) + layer("sky tw b", twinkle(2)) : "") + (o.guest === "star" ? layer("sky shoot", GUESTS.star.d()) : "")
      + layer("clouds", far) + layer("far", range(L.season)) + layer("ridge", ridge("ridge", 92, 26, 3, 15) + ridge("ridge-2", 48, 16, 8, 21)) + (o.weather === "fog" ? `<div class="cs__fog a"></div>` : "")
      + layer("lake", water + glints(6) + g("lake")) + layer("lake tw a", glints(6), 60, 40) + layer("lake tw b", glints(6), 60, 40) + layer("trees", mid + g("shore") + g("trees")) + layer("ground", ground, 620, 330) + layer("near", near) + (o.weather === "fog" ? `<div class="cs__fog b"></div>` : ""),
    /* The glow lies on the ground behind the camp. The fire has a small
       drawing of its own, so that a flicker repaints that and no more. */
    camp: `<div class="cs__glow"></div><svg class="cs__campart" viewBox="-400 -330 800 400" width="800" height="400" aria-hidden="true" focusable="false">${campArt(m, L, o)}</svg><svg class="cs__fire" viewBox="-100 -170 200 200" width="200" height="200" aria-hidden="true" focusable="false">${o.fire ? `<path class="steam" fill="none" stroke="${C("cream")}" stroke-width="3.5" stroke-linecap="round" opacity=".5" d="M36-108q8-10 0-20t2-20"/>` : ""}<g class="blaze">${fireArt(o.fire)}</g></svg>${o.fire ? `<div class="cs__sparks">${"<i></i>".repeat(5)}</div>` : ""}`,
    air: o.weather === "rain" ? air("rain") : o.weather === "snow" ? air("snow") + air("snow", " two") : o.weather === "wind" && !snow ? air("leaves") : "",
  };
}

/* When the camp may move: in view, on a page that is shown, and on a
   device that keeps up. It counts 60 frames once they have settled; when
   more than a quarter of them come late, the scene stands still and the
   visit remembers it. Returns a function that stops the watch. */
function watch(foot, root, told) {
  let inView = false, raf = 0, last = 0, seen = 0, late = 0, judged = false; const KEY = "gt-camp-still";
  try { judged = foot.toggleAttribute("data-still", sessionStorage.getItem(KEY) === "1"); } catch { /* no storage: judge again */ }
  if (judged) told && told();
  const frame = (t) => {
    if (last && ++seen > 20 && t - last > 26) late++;
    last = t;
    if (seen < 80) { raf = requestAnimationFrame(frame); return; }
    judged = true; raf = 0;
    if (late > 15) { foot.setAttribute("data-still", ""); try { sessionStorage.setItem(KEY, "1"); } catch { /* this page only */ } told && told(); }
  };
  const set = () => { const on = inView && !document.hidden; foot.toggleAttribute("data-away", !on); cancelAnimationFrame(raf); raf = last = 0; if (on && !judged) { seen = late = 0; raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; set(); }, { root }); io.observe(foot);
  document.addEventListener("visibilitychange", set);
  return () => { io.disconnect(); cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", set); };
}
