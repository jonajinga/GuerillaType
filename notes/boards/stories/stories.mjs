/* Picture stories and courses: the boards of plans/stories-and-courses.md.
   The pictures are drawn in code beside this file: the crow (art-crow.mjs), the covers
   (art-covers.mjs), the cell (art-cell.mjs), and the family's ship (art-ship.mjs). */
import { icon, row, rows, btn, info, title, seg } from "./kit.mjs";
import { P as PS, ship } from "./art-ship.mjs";
import { P as PC, crow } from "./art-crow.mjs";
import { P as PV, salad, statue, boat, lighthouse } from "./art-covers.mjs";
import { P as PK, cell, CELL_SPOT } from "./art-cell.mjs";

/* ---------- Small emblems for the courses, in the pictures' own colors ---------- */
const em = (inner) => `<svg class="spot" data-art aria-hidden="true" viewBox="0 0 96 96">${inner}</svg>`;
const ATOM = em(`<g fill="none" stroke="var(--e-b)" stroke-width="5"><ellipse cx="48" cy="48" rx="40" ry="15"/><ellipse cx="48" cy="48" rx="40" ry="15" transform="rotate(60 48 48)"/><ellipse cx="48" cy="48" rx="40" ry="15" transform="rotate(120 48 48)"/></g><circle cx="48" cy="48" r="11" fill="var(--e-r)"/><circle cx="88" cy="48" r="6" fill="var(--e-g)"/><circle cx="28" cy="13" r="6" fill="var(--e-g)"/><circle cx="28" cy="83" r="6" fill="var(--e-g)"/>`);
const COINS = em(`<g><ellipse cx="34" cy="74" rx="26" ry="9" fill="var(--e-gd)"/><path fill="var(--e-g)" d="M8 62h52v12H8z"/><ellipse cx="34" cy="62" rx="26" ry="9" fill="var(--e-gd)"/><path fill="var(--e-g)" d="M8 50h52v12H8z"/><ellipse cx="34" cy="50" rx="26" ry="9" fill="var(--e-y)"/></g><path fill="none" stroke="var(--e-gr)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M52 34L66 20L76 28L90 10"/><path fill="var(--e-gr)" d="M78 8H92V22Z"/>`);
const COMMA = em(`<rect x="10" y="10" width="76" height="76" rx="16" fill="var(--e-p)"/><path fill="var(--e-n)" d="M48 34C58 34 64 41 64 51C64 64 55 74 40 78L37 71C45 68 49 64 50 58C42 58 36 53 36 46C36 39 41 34 48 34Z"/>`);
const CHIP = em(`<g stroke="var(--e-gd)" stroke-width="6" stroke-linecap="round"><path d="M34 8V22M48 8V22M62 8V22M34 74V88M48 74V88M62 74V88M8 34H22M8 48H22M8 62H22M74 34H88M74 48H88M74 62H88"/></g><rect x="20" y="20" width="56" height="56" rx="10" fill="var(--e-b)"/><rect x="34" y="34" width="28" height="28" rx="5" fill="var(--e-p)"/>`);
const WAVE = em(`<path fill="none" stroke="var(--e-b)" stroke-width="7" stroke-linecap="round" d="M6 48C16 14 28 14 38 48S60 82 70 48S84 20 90 34"/><circle cx="38" cy="48" r="8" fill="var(--e-r)"/><path stroke="var(--e-gd)" stroke-width="5" stroke-linecap="round" d="M6 86H90"/>`);
const E = `:root{--e-b:#2F6FC4;--e-r:#C8402F;--e-g:#E2A52B;--e-gd:#B47D18;--e-y:#F3CC6B;--e-gr:#3F8A4F;--e-p:#FFF1D0;--e-n:#26304E}:root[data-theme=dark]{--e-b:#6FA0E0;--e-r:#DB6A5A;--e-g:#DDA63A;--e-gd:#A97A22;--e-y:#EBCB7A;--e-gr:#7FBF8C;--e-p:#F0DFB8;--e-n:#1B2747}`;

/* ---------- Shared styles ---------- */
const css = PS + PC + PV + PK + E + `
.frame{border-radius:var(--r);overflow:hidden;background:var(--bg-1)}.ph.big svg text{font-size:40px!important}.ph,.dk{display:block;width:100%;height:100%}.dk{display:none}@media(min-width:900px){.ph{display:none}.dk{display:block}}.spot{display:block;width:100%;height:100%}
.pl{min-height:100vh;max-width:1180px;margin:0 auto;padding:14px 16px 24px;display:grid;grid-template-rows:auto 1fr;gap:14px}
.pt{display:flex;align-items:center;gap:12px;min-height:48px}.pt>b{flex:1;font-size:17px;line-height:1.25}.pt .n{font-size:15px;color:var(--fg-2);font-variant-numeric:tabular-nums;white-space:nowrap}
.rnd{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--bg-2);flex:none}
.vs{font:clamp(20px,2.3vw,30px)/1.55 JB,monospace;color:var(--fg-2)}.vs .ok{color:var(--fg-0)}.vs .at{box-shadow:-3px 0 0 var(--fg-0)}.vs p{padding-left:1.2em;text-indent:-1.2em}.vs .was{opacity:.75}
.btn.xl{min-height:60px;padding:0 28px;font-size:20px}
h1.big{font-size:clamp(34px,4.6vw,56px);line-height:1.08;letter-spacing:-.02em;text-wrap:balance}
.go{display:flex;flex-wrap:wrap;gap:10px}
.sub{font-size:15px;color:var(--fg-2)}
@media(min-width:768px){.pl{padding:22px 24px 36px;gap:20px}}
/* shelves of covers */
.sh{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.cv{display:grid;gap:8px;align-content:start}.cv .frame{aspect-ratio:4/3}.cv b{font-size:16px;line-height:1.25;display:flex;gap:6px;align-items:flex-start}.cv b svg{margin-top:2px}.cv small{font-size:14px;color:var(--fg-2);line-height:1.3}
.hd{display:flex;align-items:center;justify-content:space-between;margin:28px 0 10px}.hd h2{font-size:22px;letter-spacing:-.01em}.hd a{display:inline-flex;align-items:center;gap:4px;min-height:44px;font-weight:600;font-size:15px}
.cs{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.cc{display:grid;gap:10px;padding:16px;border-radius:var(--r);background:var(--bg-1);align-content:start}.cc .em{width:64px;height:64px}.cc b{font-size:17px;line-height:1.25}.cc small{font-size:14px;color:var(--fg-2)}.cc .meter{height:8px}
@media(max-width:767px){.three>:nth-child(3){display:none}}
@media(min-width:768px){.sh{grid-template-columns:repeat(3,1fr);gap:20px}.cs{grid-template-columns:repeat(3,1fr);gap:20px}.cc{padding:20px}.cc .em{width:80px;height:80px}}`;
const close = (l = "Leave") => `<button type="button" class="rnd" aria-label="${l}">${icon("close", 20)}</button>`;
const more = `<button type="button" class="rnd" aria-label="Sound, reading aloud, and words only">${icon("options", 20)}</button>`;
const typed = (a, b) => `<span class="ok">${a}</span><span class="at">${b.slice(0, 1)}</span>${b.slice(1)}`;
const pl = (name, n, inner) => `<div class="pl"><div class="pt">${close()}<b>${name}</b><span class="n">${n}</span>${more}</div>${inner}</div>`;
const says = (t) => `<p class="sr" role="status">${t}</p>`;

/* ---------- The six stories ---------- */
const CROW_SQ = "260 40 640 640";
const STORIES = [
  { t: "I Saw a Ship A-Sailing", who: "Age 5 and up", keys: "Every letter", pic: ship(4, { box: "250 60 760 570", fit: "slice" }), done: 1 },
  { t: "A Sad Salad", who: "After the home row", keys: "a s d f g h j k l ;", pic: salad({ step: 1 }) },
  { t: "The Crow and the Pitcher", who: "Age 7 and up", keys: "Every letter", pic: crow({ pebbles: 4, pose: "drop", box: "240 60 680 510" }) },
  { t: "The Owl and the Pussy-Cat", who: "Age 8 and up", keys: "Letters and marks", pic: boat({ step: 3 }) },
  { t: "The Keeper's Night", who: "Age 10 and up", keys: "Three forks", pic: lighthouse({ lamp: true }) },
  { t: "Ozymandias", who: "Teenagers and adults", keys: "Letters and marks", pic: statue({ sand: 1 }) },
];
const cover = (s) => `<a class="cv" href="#"><span class="frame">${s.pic}</span><b>${s.t}${s.done ? icon("check", 16) + '<span class="sr">finished</span>' : ""}</b><small>${s.who}</small></a>`;
const COURSES = [
  { t: "Biology", em: CELL_SPOT, n: "2 of 7 units", m: 29, due: "1 check due" }, { t: "Chemistry", em: ATOM, n: "6 units" }, { t: "Writing well", em: COMMA, n: "6 units" },
  { t: "Money", em: COINS, n: "7 units" }, { t: "How computers work", em: CHIP, n: "6 units" }, { t: "Physics", em: WAVE, n: "5 units" },
];
const course = (c) => `<a class="cc" href="#"><span class="em">${c.em}</span><b>${c.t}</b>${c.m ? `<span class="meter" role="img" aria-label="${c.n}"><i style="width:${c.m}%"></i></span>` : ""}<small>${c.due || c.n}</small></a>`;

/* ---------- The story, three ways ---------- */
const A = `.sa{display:grid;gap:20px;align-content:start}.sa .frame{aspect-ratio:1}@media(min-width:900px){.sa .frame{aspect-ratio:2}.sa .vs{justify-self:center}}`;
const storyA = (pic, lines, n, say) => pl("The Crow and the Pitcher", n, `<div class="sa"><div class="frame">${pic}</div><div class="vs">${lines}</div>${says(say)}</div>`);
const wide = (o) => `<span class="ph">${crow({ ...o, box: CROW_SQ })}</span><span class="dk">${crow({ ...o, box: "0 60 1200 600" })}</span>`;

/* ---------- A drawn keyboard with the home row lit ---------- */
const KB = `.kb{display:grid;gap:clamp(3px,.6vw,7px);width:min(100%,620px);justify-self:center}.kb div{display:grid;grid-template-columns:repeat(21,1fr);gap:clamp(3px,.6vw,7px)}.kb i{grid-column:span 2;aspect-ratio:1;border-radius:clamp(4px,.7vw,9px);background:var(--bg-2);display:grid;place-items:center;font:normal 600 clamp(12px,1.7vw,19px) Inter,sans-serif;color:var(--fg-2)}.kb .b i:first-child{grid-column:2/span 2}.kb .c i:first-child{grid-column:3/span 2}.kb i.on{background:var(--gild);color:#111}.kb i.nx{box-shadow:inset 0 0 0 3px var(--fg-0);color:#111}`;
const kb = (next) => `<div class="kb" data-art role="img" aria-label="The keyboard, with the home row lit and ${next.toUpperCase()} next"><div>${[..."qwertyuiop"].map((k) => `<i>${k.toUpperCase()}</i>`).join("")}</div><div class="b">${[..."asdfghjkl;"].map((k) => `<i class="on${k === next ? " nx" : ""}">${k.toUpperCase()}</i>`).join("")}</div><div class="c">${[..."zxcvbnm"].map((k) => `<i>${k.toUpperCase()}</i>`).join("")}</div></div>`;

/* ---------- Courses ---------- */
const UNITS = [["The cell", "5 of 6", 1], ["Making proteins", "6 of 6", 1], ["DNA and genes", "Next"], ["How cells get energy", ""], ["Heredity", ""], ["Evolution", ""], ["Ecosystems", ""]];
const SENT = { was: "The nucleus holds most of the cell's DNA inside a double membrane.", a: "Mitochondria move the energy ", b: "in food into a small molecule the cell can spend.", next: "Plant cells have these parts too, plus a cell wall, chloroplasts, and a large vacuole." };
const U = `.un{display:grid;gap:18px;align-content:start}.un .frame{aspect-ratio:1.25;padding:6px}.un .tx{display:grid;gap:14px;align-content:start}.un h2{font-size:clamp(26px,3vw,38px);letter-spacing:-.01em;line-height:1.1}.un .vs{font-size:clamp(19px,2vw,26px)}
@media(min-width:900px){.un{grid-template-columns:1.25fr 1fr;gap:40px;align-items:center;align-content:center}.un .frame{aspect-ratio:1.3}}`;
/* On a phone only the part being typed is named, in letters large enough to read. */
const cell2 = (o) => `<span class="ph big">${cell({ ...o, only: [o.now], box: "-130 0 1130 760" })}</span><span class="dk">${cell(o)}</span>`;
const lines = `<div class="vs"><p class="ok was">${SENT.was}</p><p>${typed(SENT.a, SENT.b)}</p><p>${SENT.next}</p></div>`;
const Q = `.ck{display:grid;gap:22px;align-content:start;max-width:720px;width:100%;justify-self:center}.ck .meter{height:8px}.ck h1{font-size:clamp(26px,3.4vw,40px);line-height:1.15;letter-spacing:-.01em;text-wrap:balance}
.ans{display:flex;align-items:center;min-height:68px;padding:0 20px;border-radius:var(--r);background:var(--bg-0);box-shadow:inset 0 0 0 2px var(--fg-0);font:clamp(22px,2.6vw,30px)/1.2 JB,monospace}.ans .at{box-shadow:3px 0 0 var(--fg-0);height:1.2em;width:1px}
.fb{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start;padding:18px;border-radius:var(--r);background:var(--bg-1);font-size:18px;line-height:1.4}.fb svg{color:var(--good);margin-top:2px}.fb b{display:block}`;

export default [
  /* ----- the way in ----- */
  { file: "way-in-a", title: "Learn", nav: "Learn", w: 1040, css, body: `${title("Learn", null)}
    ${rows([{ icon: "lessons", label: "Lessons", value: "Lesson 31" }, { icon: "training", label: "Training" }, { icon: "drills", label: "Drills" }])}
    <div class="hd"><h2>Picture stories</h2><a href="#">All 6${icon("chevron-right", 16)}</a></div><div class="sh three">${STORIES.slice(1, 4).map(cover).join("")}</div>
    <div class="hd"><h2>Subjects</h2><a href="#">All 6${icon("chevron-right", 16)}</a></div><div class="cs three">${COURSES.slice(0, 3).map(course).join("")}</div>` },

  { file: "way-in-b", title: "Learn, as rows", nav: "Learn", w: 640, css, body: `${title("Learn", null)}
    ${rows([{ icon: "lessons", label: "Lessons", value: "Lesson 31" }, { icon: "training", label: "Training" }, { icon: "drills", label: "Drills" }])}
    ${rows([{ icon: "picture", label: "Picture stories", value: "6" }, { icon: "books", label: "Subjects", value: "6" }])}` },

  { file: "stories", title: "Picture stories", nav: "Learn", w: 1040, css: css + `.ctl{margin-bottom:18px}`, body: `${title("Picture stories", "Learn")}<div class="ctl">${seg(["All", "Your keys", "Finished"])}</div><div class="sh">${STORIES.map(cover).join("")}</div>` },

  /* ----- a story at three moments: the pick ----- */
  { file: "story-a-1", title: "The crow looks in", chrome: "none", css: css + A, body: storyA(wide({ pebbles: 0, pose: "look" }), `<p class="ok was">A crow flew far in the summer heat.</p><p>${typed("She found a pitcher with a ", "little water.")}</p>`, "2 of 7", "A crow stands on a wall and looks into a tall pitcher. The water is far down.") },
  { file: "story-a-2", title: "A pebble falls", chrome: "none", css: css + A, body: storyA(wide({ pebbles: 3, pose: "drop" }), `<p>${typed("She dropped a pebble in. Then ", "another.")}</p><p>Pebble by pebble, the water rose.</p>`, "4 of 7", "The crow holds a pebble over the pitcher. Three pebbles lie in the water, which has risen.") },
  { file: "story-a-3", title: "She drinks", chrome: "none", css: css + A, body: storyA(wide({ pebbles: 8, pose: "drink" }), `<p class="ok was">Pebble by pebble, the water rose.</p><p>${typed("At last she drank ", "her fill.")}</p>`, "6 of 7", "The water is at the brim. The crow drinks.") },

  { file: "story-b", title: "As an open book", chrome: "none", css: css + `
@font-face{font-family:Book;src:url(../../../src/assets/fonts/site/eb-garamond-latin-400-normal.woff2)}
.bk{display:grid;border-radius:var(--r);overflow:hidden;background:var(--bg-1);align-self:start}.bk .im{aspect-ratio:1}.bk .pg{display:grid;gap:18px;align-content:center;padding:26px 22px}.bk .vs{font:clamp(26px,3vw,38px)/1.4 Book,Georgia,serif}.bk .vs p{padding:0;text-indent:0}.bk .no{font:15px Book,Georgia,serif;color:var(--fg-2);text-align:center}
@media(min-width:900px){.bk{grid-template-columns:1fr 1fr;align-self:center}.bk .im{aspect-ratio:1}.bk .pg{padding:56px;box-shadow:inset 26px 0 26px -26px rgba(0,0,0,.22)}}`, body: pl("The Crow and the Pitcher", "4 of 7", `<div class="bk"><div class="im">${crow({ pebbles: 3, pose: "drop", box: CROW_SQ })}</div><div class="pg"><div class="vs"><p>${typed("She dropped a pebble in. Then ", "another.")}</p><p>Pebble by pebble, the water rose.</p></div><p class="no">4</p></div></div>`) },

  { file: "story-c", title: "The line over the picture", chrome: "none", css: css + `
.ov{display:grid;align-content:start}.ov .im{border-radius:var(--r);overflow:hidden;aspect-ratio:1}.ov .band{position:relative;margin:-44px 12px 0;padding:16px 18px;border-radius:var(--r);background:var(--bg-0);box-shadow:0 2px 14px rgba(0,0,0,.16)}@media(min-width:900px){.ov .im{aspect-ratio:2}.ov .band{margin:-70px auto 0;width:min(92%,820px);padding:22px 30px}}`, body: pl("The Crow and the Pitcher", "4 of 7", `<div class="ov"><div class="im">${wide({ pebbles: 3, pose: "drop" })}</div><div class="band vs"><p>${typed("She dropped a pebble in. Then ", "another.")}</p></div></div>`) },

  { file: "story-words", title: "Words only", chrome: "none", css: css + `.wo{display:grid;gap:26px;align-content:start;max-width:760px;width:100%;justify-self:center;padding-top:8px}.tl{display:grid;gap:10px;font-size:18px;line-height:1.45}.tl h2{font-size:15px;font-weight:600;color:var(--fg-2)}.tl li{padding:12px 16px;border-radius:var(--r);background:var(--bg-1)}.tl li:last-child{box-shadow:inset 3px 0 0 var(--fg-0)}`, body: pl("The Crow and the Pitcher", "4 of 7", `<div class="wo"><div class="vs"><p>${typed("She dropped a pebble in. Then ", "another.")}</p><p>Pebble by pebble, the water rose.</p></div><div class="tl"><h2>The picture</h2><ol><li>A crow stands on a wall beside a tall pitcher. The water is far down.</li><li>She stretches her neck. Her beak cannot reach.</li><li>A pebble falls into the pitcher. The water rises a little.</li></ol></div></div>`) },

  { file: "story-end", title: "The end", chrome: "none", css: css + `
.en{display:grid;gap:22px;align-content:start}.en .frame{aspect-ratio:1}.en .tx{display:grid;gap:16px;align-content:center}.en .mo{font:clamp(20px,2.2vw,26px)/1.4 JB,monospace}
@media(min-width:900px){.en{grid-template-columns:1.35fr 1fr;gap:44px;align-content:center}.en .frame{aspect-ratio:1}}`, body: `<div class="pl"><div class="pt">${close("Done")}<b></b>${more}</div><div class="en"><div class="frame">${crow({ pebbles: 8, pose: "drink", box: CROW_SQ })}</div><div class="tx"><h1 class="big">The end</h1><p class="mo">Little by little does the work.</p><p class="sub num">41 wpm, 97%</p><div class="go">${btn("Print the book", { icon: "print", cls: "p xl" })}${btn("Next story", { cls: "xl" })}</div></div></div></div>` },

  { file: "story-keys", title: "A Sad Salad", chrome: "none", css: css + A + KB + `.sa .frame{aspect-ratio:4/3}@media(min-width:900px){.sa .frame{aspect-ratio:2.4}}`, body: pl("A Sad Salad", "5 of 9", `<div class="sa"><div class="frame"><span class="ph">${salad({ step: 2 })}</span><span class="dk">${salad({ step: 2, box: "0 30 800 400" })}</span></div><div class="vs"><p>${typed("a flag falls; a fl", "ask falls;")}</p></div>${kb("a")}${says("The bowl tips at the edge of the table. The flag leans.")}</div>`) },

  { file: "story-fork", title: "A fork", chrome: "none", css: css + A + `
.vs p.fk{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;padding:8px 0 0;text-indent:0;color:var(--fg-0)}.fk i{font-style:normal;display:grid;place-items:center;min-height:64px;padding:0 22px;border-radius:12px;background:var(--bg-2);box-shadow:0 5px 0 var(--bg-3)}.fk .or{font:15px Inter,sans-serif;color:var(--fg-2)}.hint{font-size:16px;color:var(--fg-2)}@media(min-width:900px){.sa .hint{justify-self:center}}`, body: pl("The Keeper's Night", "5 of 14", `<div class="sa"><div class="frame"><span class="ph">${lighthouse({ lamp: false })}</span><span class="dk">${lighthouse({ lamp: false, box: "0 100 800 400" })}</span></div><div class="vs"><p class="ok was">The lamp had gone dark, and a boat was out.</p><p>${typed("She ran for the ", " ")}</p><p class="fk"><i>stairs</i><span class="or">or</span><i>boat</i></p></div><p class="hint">Type the word you choose.</p>${says("A dark lighthouse in a storm. Far out, a small boat.")}</div>`) },

  /* ----- courses ----- */
  { file: "courses", title: "Subjects", nav: "Learn", w: 1040, css, body: `${title("Subjects", "Learn")}<div class="cs">${COURSES.map(course).join("")}</div>` },

  { file: "course", title: "Biology", nav: "Learn", w: 720, css: css + `.ch{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center;margin:6px 0 20px}.ch .em{width:96px;height:96px}.ch h1{font-size:clamp(34px,5vw,44px);letter-spacing:-.02em;line-height:1.1}.row .n{width:26px;font-weight:600;color:var(--fg-2);font-variant-numeric:tabular-nums}.row svg.ok{color:var(--good)}`, body: `<a class="back" href="#">${icon("chevron-left", 16)}Subjects</a><div class="ch"><span class="em">${CELL_SPOT}</span><div><h1>Biology</h1><p class="sub">2 of 7 units</p></div></div>
    ${btn("Go on: DNA and genes", { cls: "p big w" })}
    ${rows([{ icon: "replay", label: "The cell", sub: "A short check, four answers", value: "Due today" }], "Comes back")}
    <section class="g"><h2>Units</h2><div class="rows">${UNITS.map(([t, v, d], i) => `<a class="row" href="#"><span class="n">${i + 1}</span><span class="l">${t}</span><span class="v">${v}</span>${icon("chevron-right", 16)}</a>`).join("")}</div><p class="note">Checked against 6 sources on December 23, 2026.</p></section>
    ${rows([{ icon: "note", label: "Sources" }, { icon: "suggest", label: "Something wrong here? Tell me" }])}` },

  { file: "unit-a", title: "A unit, the diagram beside", chrome: "none", css: css + U, body: pl("The cell", "4 of 4", `<div class="un"><div class="frame">${cell2({ n: 4, now: "mitochondria" })}</div><div class="tx"><h2>Mitochondria</h2>${lines}</div>${says("Four mitochondria appear in the cytoplasm, each with a folded inner membrane.")}</div>`) },

  { file: "unit-b", title: "A unit, the diagram above", chrome: "none", css: css + `
.ub{display:grid;gap:18px;align-content:start}.ub .frame{aspect-ratio:1.25;padding:6px}.st{display:none;font-size:15px;color:var(--fg-2)}.st li{display:flex;align-items:center;gap:6px;min-height:28px}.st li[aria-current]{color:var(--fg-0);font-weight:700}.st svg{color:var(--good)}
@media(min-width:900px){.ub .frame{aspect-ratio:2.5}.ub .lo{display:grid;grid-template-columns:220px 1fr;gap:36px}.st{display:grid;gap:2px;align-content:start}}`, body: pl("The cell", "4 of 4", `<div class="ub"><div class="frame">${cell2({ n: 4, now: "mitochondria" })}</div><div class="lo"><ol class="st">${["Cell membrane", "Cytoplasm", "Nucleus", "Mitochondria"].map((t, i) => `<li${i === 3 ? ' aria-current="step"' : ""}>${i < 3 ? icon("check", 16) : ""}${t}</li>`).join("")}</ol>${lines}</div></div>`) },

  { file: "check", title: "The check", chrome: "none", css: css + Q, body: `<div class="pl"><div class="pt">${close()}<b>The cell</b><span class="n">3 of 6</span></div><div class="ck"><div class="meter" role="img" aria-label="3 of 6"><i style="width:50%"></i></div><h1>Where in an animal cell is most of its DNA kept?</h1><div class="ans" role="textbox" aria-label="Your answer">nucleus</div><div class="fb">${icon("check", 24)}<p><b>Right.</b>The nucleus. Mitochondria hold a little DNA of their own.</p></div><div class="go">${btn("Next", { cls: "p xl" })}</div></div></div>` },

  { file: "check-label", title: "Name the part", chrome: "none", css: css + Q + U + `.ph svg text.num{font-size:38px}.un .tx{gap:20px}.un h1{font-size:clamp(26px,3.4vw,40px);line-height:1.15;letter-spacing:-.01em}`, body: `<div class="pl"><div class="pt">${close()}<b>The cell</b><span class="n">5 of 6</span></div><div class="un"><div class="frame"><span class="ph">${cell({ n: 4, blank: ["nucleus", "mitochondria"], only: ["nucleus", "mitochondria"] })}</span><span class="dk">${cell({ n: 4, blank: ["nucleus", "mitochondria"], labels: true, only: ["nucleus", "mitochondria"] })}</span></div><div class="tx"><h1>Name part 4.</h1><div class="ans" role="textbox" aria-label="Your answer">mito<span class="at"></span></div></div></div></div>` },

  { file: "finish", title: "The end of a subject", chrome: "none", css: css + `
.fi{display:grid;gap:26px;align-content:start;justify-items:start;max-width:760px;width:100%;justify-self:center}.fi .em{width:132px;height:132px}.fi .rows,.fi .g{width:100%}.fi .g{margin-top:0}`, body: `<div class="pl"><div class="pt">${close("Done")}<b></b></div><div class="fi"><span class="em">${CELL_SPOT}</span><h1 class="big">You finished Biology</h1>
    <div class="go">${btn("Print the certificate", { icon: "print", cls: "p xl" })}${btn("Print the diagrams", { cls: "xl" })}</div>
    ${rows([{ label: "Units", value: "7", go: false }, { label: "The final check", value: "17 of 20", go: false }, { label: "Comes back", value: "Friday", go: false }])}
    ${rows([{ icon: "wordlists", label: "Cell types", sub: "A word list" }, { icon: "encyclopedia", label: "Cytology", sub: "The 1911 encyclopedia" }, { icon: "facts", label: "The body", sub: "Facts" }], "Read on")}</div></div>` },
];
