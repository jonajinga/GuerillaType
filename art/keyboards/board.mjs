/* The keyboards' design page: art/keyboards/board.html (one page, live
   demos on anime.js, the site's own copy inlined) and board.png (the page
   as it shows with reduced motion). The owner, November 28, 2026: "only
   the G board looks good inside the gorilla ... We need another way to
   smartly and in a fun way display the user's full keyboard", then "do
   all of those and expand on the ideas to really make it world class and
   best in class. Would love to use anime.js where it fits, especially on
   the site's on-screen keyboard ... we should be able to customize the
   hands that show on that too when they're on."

   Run: node art/keyboards/board.mjs (writes the page, runs the checks,
   writes the picture). */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { FORMS, FORM_IDS, LAYOUTS, LAYOUT_NAME, PRICE, flat, capsFor, colorsOf } from "./kit.mjs";
import { desk, live, keymap, showcase, slung, rack, results, depotCard, liveCaps, liveWithHands } from "./views.mjs";
import { HANDS, HAND_IDS, HAND_ITEMS, FINGER_COLORS, SLIDE } from "./hands.mjs";
import { FORM_ITEMS, ADDON_ITEMS, HAND_DEPOT, FEEL } from "./items.mjs";
import { validate, normalize } from "./build.mjs";
import { runKeyboardChecks } from "./check.mjs";
import { edgeContrast } from "../check.mjs";
import { figure } from "../slots/figures.mjs";
import { HEAD_IDS, CATALOG } from "../depot/items1/kit.mjs";
import * as QK from "../quarters/kit.mjs";
import { COLORWAYS, CASES } from "../tokens.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const TH = ["light", "dark"];
const TIER = { standard: "Standard", rare: "Rare", unique: "Unique", earned: "Earned" };
const fig = (svg, cap) => `<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
const themes = (body, cls = "row") => `<div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="${cls}">${body(th)}</div></div>`).join("")}</div>`;
const svgOf = (k, pad = 3) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${Math.round(k.w + 2 * pad)} ${Math.round(k.h + 2 * pad)}" width="${Math.round(k.w + 2 * pad)}" height="${Math.round(k.h + 2 * pad)}">${k.svg}</svg>`;
await QK.loadMark();
const { room } = await import("../quarters/room.mjs");
const PARTNERS = ["example-keyworks-basecamp", "example-keyworks-canopy"].map((n) => JSON.parse(readFileSync(join(HERE, `partners/${n}.json`), "utf8")));

/* The keyboards the page shows. */
const KB = {
  ink: { id: "ink", name: "60 percent, ink and paper", form: "60", keycaps: { colorway: null }, feel: "tactile" },
  walnut: { id: "walnut", name: "60 percent, walnut with the gorilla key", form: "60", keycaps: { colorway: "retro" }, case: { material: "walnut", shape: "g" }, artisan: { shape: "gorilla" }, plate: { text: "GuerillaType" }, feel: "clicky" },
  navy: { id: "navy", name: "Full size, navy and brass", form: "full", keycaps: { colorway: "navy" }, case: { material: "graphite" }, artisan: { shape: "coin" }, feel: "linear" },
  matcha: { id: "matcha", name: "Split, matcha", form: "split", keycaps: { colorway: "matcha" }, case: { material: "silver" }, artisan: { shape: "leaf" }, feel: "tactile" },
  writer: { id: "writer", name: "Typewriter, carbon and orange", form: "typewriter", keycaps: { colorway: "carbon" }, case: { color: "#2A2A2A" }, feel: "clicky" },
  basecamp: { ...normalize(PARTNERS[0]) }, canopy: { ...normalize(PARTNERS[1]) },
};
const DEMO = ["walnut", "ink", "basecamp", "canopy"];

/* The decisions, each with what I recommend (to be accepted). */
const DECISIONS = [
  ["Where a keyboard shows, in order", "Its home is the desk in Quarters; it is the skin of the on-screen keyboard and of the Stats key map; it stands on a stand in a profile showcase; it rides slung on the back of the whole figure; the wall rack holds the rest of a collection; and it lights the word of a new personal best on the results card.", "All six, in that order of building: the live keyboard skin first (people see it every run), then the desk, the showcase, the rack, the results card and the sling."],
  ["One purchase, every place", "A keyboard bought once shows in every place above. The person picks one keyboard in use; the others hang on the rack.", "One keyboard in use at a time, chosen in Settings and on the rack with a press; every keyboard owned shows on the rack."],
  ["The layout", "Each keyboard owned shows a layout: QWERTY, Dvorak, Colemak, Colemak-DH, Workman, AZERTY, QWERTZ or blank, with the site's own ids and key positions (keyboardCaps). By default, the layout the person types on.", "Follow the typing layout unless the person picks another for that keyboard, as the on-screen keyboard's own \"Layout the keyboard draws\" setting already works. Blank is a setting, free."],
  ["The forms and their grades", "60 percent Standard (50); 75 percent, tenkeyless, full size and ortholinear Rare (150); split and typewriter Unique (400).", "As listed. The 60 percent in ink and paper is every person's first keyboard, free with an account, so everyone has one in every place from the start."],
  ["The legends", "The site's own type, Inter semibold, drawn as outlines wherever a capital is at least 6 px tall; a small square mark below that, from 9 px a key; nothing on the smallest boards.", "As drawn. The outlines come from the font once (glyphs.json), so no picture loads a font."],
  ["The feel", "Each keyboard has a feel, clicky, tactile or linear, that sets how its keys move on the live keyboard and how it sounds on the desk. Each form has one by default; a partner board names its own.", "As drawn, with the feel shown on the Depot card. The sound is off until the person turns it on, and only in Quarters and the showcase, never during a run."],
  ["Motion on the live keyboard", "anime.js presses each key: down and back with the keyboard's feel, a soft light under it in its own color, a ripple for a correct key, a short shake and a warm light for a miss, the space bar's longer travel and the artisan key's flourish. The largest move is 2 px and the brightest light 45 percent, so it never outshouts the text (plans/quiet.md).", "As timed in the table. Under reduced motion nothing moves: the key darkens for a moment and the next key keeps its still ring."],
  ["The hands", "Each of the ten characters has its own hands, the guide's finger colors on the nails, the finger that types lit in its color. Six hand items are sold. The finger reaches for the next key in the guide's own 0.34 seconds and settles back.", "The hands follow the person's character, free. The six items as graded: wrist wraps, work gloves and mittens Standard; field gloves and the watch Rare; the ring set Unique. Mittens are sold in December only."],
  ["The hands rest on the keyboard", "Today the site draws the hands under the text, apart from the keyboard. Drawn on the keyboard, the fingertips sit on the home row and each finger reaches for its key, so the guide reads at a glance. The hands are see-through (a 30 percent tint and a crisp outline), so every key and legend under them stays readable; a switch shows them as outlines only.", "Put the hands on the on-screen keyboard when both are on, tinted by default, with Outline-only hands as a setting beside the hand guide; keep today's separate drawing for a person who shows the hands without the keyboard."],
  ["The profile showcase", "A card beside the picture: the keyboard still on its stand under a spotlight, its name, its layout and the maker's plate. It never turns or spins (the owner, November 28, 2026: \"no go on the spinning keyboard\"). On hover the spotlight brightens a little; a friend may press a key to hear it.", "As drawn. The sound plays only on a press, never on its own; under reduced motion the light does not change."],
  ["Slung on the back", "On the whole figure the keyboard hangs behind the body on a canvas sling, its upper end over the shoulder. Never in the hands, never in the body.", "On by default when a keyboard is in use, and a setting can take it off, as every feature can (the owner, November 23, 2026)."],
  ["The wall rack", "A wall piece in Quarters: a peg board of six. Each keyboard bought takes the next pegs, with a short drop into place the first time it is seen; a press on one puts it in use.", "Six pegs at first, a second rack when the first is full."],
  ["The results card", "A new personal best shows the keyboard with the run's word lit key by key, in order, then held lit.", "Only for a new personal best, and only the first word of the run, so the card stays quiet."],
  ["Partner keyboards", "A keyboard is data: one definition (schema.json) draws it everywhere. A partner's definition lives in the account service, not in this public repository. A maker may name a feel, colors per row and per key, an artisan key from the site's set (or, later, a vetted drawing), a plate with its name, a grade, a price or how it is earned, and its dates.", "As written in the schema, with the site's checks run on every definition before it goes live: keys inside the case, legends 3:1, budgets."],
  ["Earned keyboards", "A keyboard may be earned instead of bought (grade earned, no price), as a trophy is.", "Yes: one earned keyboard for finishing the course is a good first."],
];

/* Hand targets for the demo phrase in every layout, from the site's own hand guide. */
const PHRASE = "the jungle keeps time";
const { handTarget } = await import("../../src/assets/js/viz/hand-guide.js");
const TARGETS = Object.fromEntries(LAYOUTS.filter(([id]) => id !== "blank").map(([id]) => [id, [...PHRASE].map((ch) => handTarget(ch, id))]));
TARGETS.blank = TARGETS.qwerty;

/* The motion, as data the page reads (and the site will). ms. */
const FEELS = {
  linear: { down: 60, up: 110, easeDown: "out(2)", easeUp: "inOut(2)", bump: 0 },
  tactile: { down: 70, up: 120, easeDown: "out(2)", easeUp: "out(3)", bump: 0.55 },
  clicky: { down: 45, up: 150, easeDown: "in(2)", easeUp: "outBack(2.2)", bump: 0 },
};
const MOTION = [
  ["Press, linear", "60 down, 110 back", "out(2), inOut(2)", "Down 2 px, smooth all the way."],
  ["Press, tactile", "70 down with a bump at 55 percent, 120 back", "out(2), out(3)", "A small catch on the way down, as a tactile switch has."],
  ["Press, clicky", "45 down, 150 back", "in(2), outBack(2.2)", "A snap down and a tiny overshoot on the way up."],
  ["The space bar", "the press 1.5 times as long, 1.3 times as deep", "the keyboard's own", "Its long travel, and a level return."],
  ["The light under a key", "60 up to 45 percent, 260 out", "out(2)", "In the key's own lit tone; the ink keyboard's in its accent."],
  ["A correct key", "a ripple to 0.75 of a key, 360", "out(3)", "From the key's center, 35 percent at its start."],
  ["A miss", "a shake of 2 px, 220; a warm light, 600", "linear", "The key the person pressed, not the one they meant."],
  ["The artisan key", "a turn of 10 degrees and back, 520", "out(3)", "The gorilla nods, the banana rocks, the coin spins, the leaf sways."],
  ["The finger's reach", "340 out, 220 back to the home row", "out(3), inOut(2)", "The guide's own glide (live-aids.css handReach), and the settle it lacked: the finger turns about its knuckle and stretches to the key, and draws back along the hand for the bottom row."],
  ["Reduced motion", "no movement", "", "The pressed key darkens for 120 ms; the next key's ring and the lit finger stay still."],
];

/* What the site needs for each piece. */
const SITE = [
  ["The live keyboard skin", "viz/live-keyboard.js draws each cap from the keyboard in use: case, cap tones, legends and artisan from this kit (a browser build of kit.mjs flat(), the glyphs as a small JSON); the vendored anime.js needs no new export (only animate is used); the feel and light come from the definition. live-aids.css keeps the plain look for a person with no keyboard."],
  ["The Stats key map", "The heatmap's caps take the same skin; the misses draw as warm lights under each key instead of the dark fill, scaled as now against the worst key; the tooltip is unchanged."],
  ["The hands", "viz/hand-guide.js draws the hands from hands.mjs (same frame, same data-finger groups); the reach moves to anime.js with the settle; Settings > Keyboard > Hand guide gains a choice of hands (the character's own, or with an item)."],
  ["The desk", "art/quarters/room.mjs gives the keyboard its own place (DESK_LAYOUT: the desk longer to the left, the lamp at its left end, the book where it was; a crate of its own at steps 1 and 2) and draws it there (views.mjs desk()); the sound plays on a press in Quarters when the person has turned it on (Web Audio, made in code, no sound files)."],
  ["The showcase", "The profile page gains the card beside the picture (an account feature: it lives with the profile and shows to others only as the profile does). The keyboard stands still; the spotlight brightens a little on hover, in CSS, not under reduced motion."],
  ["The wall rack", "A Quarters wall item that lists the keyboards owned (the Depot's purchase records)."],
  ["The results card", "The personal best's card draws the keyboard with the first word's keys lit in order."],
  ["The Depot", "Each form, keycap set, case, artisan key, cable, wrist rest and hand item as an item, priced by grade; a keyboard card shows its feel and lets the person try each layout."],
  ["Partners", "The account service holds partner definitions and checks each against schema.json and art/keyboards/check.mjs before it goes on sale; the site draws them with the same kit."],
];

async function build() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  const page = await browser.newPage();
  const C = await runKeyboardChecks(page, { edgeContrast });
  await page.close();

  const roomSvg = (def, th, px, step = 5, vb = null) => { let s = room({ step, keyboard: (box) => desk(def, { th, roomPx: px * (vb ? 400 / vb[2] : 1), box }).svg }); if (vb) s = s.replace(/viewBox="[^"]*"/, `viewBox="${vb.join(" ")}"`); return s.replace("<svg ", `<svg width="${px}" `); };
  const roomWith = (def, th, px, step = 5) => `<div class="${th === "dark" ? "qd" : "ql"} room" style="max-width:${px}px" data-feel="${def.feel || FEEL[def.form]}">${roomSvg(def, th, px, step)}</div>`;
  const closeUp = (def, th, px, step = 5) => `<div class="${th === "dark" ? "qd" : "ql"} room" style="max-width:${px}px" data-feel="${def.feel || FEEL[def.form]}">${roomSvg(def, th, px, step, step <= 2 ? [122, 134, 142, 28] : [98, 113, 200, 38])}</div>`;
  const shortName = (w) => esc(CATALOG[w].name.replace("Gorilla, female, with a tuft", "Female, tuft").replace("Gorilla, female", "Female").replace(", warm hair", ", warm").replace("Mandrill, in its colors", "Mandrill, colors"));

  // the live demo: each demo keyboard in each layout, both themes, at 720
  const demoSvgs = [];
  for (const k of DEMO) for (const [lay] of LAYOUTS) for (const th of TH) {
    const L = liveWithHands(KB[k], { th, width: 720, layout: lay });
    demoSvgs.push(`<template data-kb="${k}" data-layout="${lay}" data-th="${th}" data-ring="${colorsOf(KB[k], th).legend.a}" data-u="${L.u}">${L.kb}</template>`);
  }
  const handSvgs = [];
  for (const who of HAND_IDS) for (const item of ["", ...Object.keys(HAND_ITEMS)]) for (const th of TH) handSvgs.push(`<template data-who="${who}" data-item="${item}" data-th="${th}">${liveWithHands(KB.walnut, { th, width: 720, who, items: item ? [item] : [], accent: "#C8372D" }).hands}</template>`);
  const withHands = (d, o) => liveWithHands(d, o).both;
  const misses = { KeyE: 0.2, KeyR: 0.55, KeyT: 0.3, KeyB: 0.9, KeyN: 0.4, Semicolon: 0.7, KeyQ: 0.15, Comma: 0.35, KeyY: 0.6 };
  const missIds = (lay) => Object.fromEntries(liveCaps(lay, { shape: "staggered", keys: "full" }).caps.filter((c) => misses[c.code]).map((c) => [c.id, misses[c.code]]));
  const anime = readFileSync(join(HERE, "../../src/assets/vendor/animejs-4.5.0/anime.js"), "utf8");
  const am = anime.match(/export\s*\{\s*([\w$]+) as animate\s*\};?\s*$/m);
  const lib = anime.replace(am[0], `const animate = ${am[1]};`).replace(/<\/script/gi, "<\\/script");
  const gradeTag = (g) => `<span class="tier t-${g}">${TIER[g]}</span>`;
  const card = (title, body, extra = "") => `<article class="item"><header><h3>${title}</h3></header>${body}${extra}</article>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Keyboards</title>
<style>
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#555555;--rule:#E2E2E0;--accent:#1F8585}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#161616;--card:#1E1E1E;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:28px;margin:0 0 8px} h2{font-size:22px;margin:44px 0 4px} h2+p{margin:0 0 14px;color:var(--muted)} h3{font-size:16px;margin:0}
.lead{max-width:800px;color:var(--muted)} blockquote{margin:10px 0;padding:8px 14px;border-left:3px solid var(--rule);color:var(--muted)}
.stats{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:12px 0} .stats li{background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:8px 12px;font-size:14px}
.q{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:12px 16px;margin:10px 0} .q p{margin:4px 0} .q .rec{font-weight:600}
.item{background:var(--card);border:1px solid var(--rule);border-radius:14px;padding:12px;margin:12px 0}
.item header{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:8px}
.tier,.tag{font-size:12px;border-radius:999px;padding:2px 9px;border:1px solid var(--rule)}
.t-standard{background:#E9E9E6;color:#222} .t-rare{background:#1F8585;color:#fff;border-color:#1F8585} .t-unique{background:#A27A0C;color:#fff;border-color:#A27A0C} .t-earned{background:#5B3E8F;color:#fff;border-color:#5B3E8F}
.note{margin:4px 0 8px;color:var(--muted)}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px} @media (max-width:860px){.themes{grid-template-columns:1fr}}
.th{border-radius:10px;padding:10px;min-width:0;overflow:hidden} .th.light{background:#F4F4F3;color:#111} .th.dark{background:#1A1A1A;color:#EDEDED}
.row,.heads{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}
figure{margin:0;display:flex;flex-direction:column;gap:4px;min-width:0} figcaption{font-size:12px;opacity:.75} figure svg,.room svg{max-width:100%;height:auto}
.room{line-height:0;border-radius:8px;overflow:hidden;width:100%}
table{border-collapse:collapse;font-size:13.5px;margin:8px 0;width:100%} td,th{border-bottom:1px solid var(--rule);padding:5px 10px;text-align:left;vertical-align:top}
.demo{background:var(--card);border:1px solid var(--rule);border-radius:14px;padding:14px;margin:12px 0}
.controls{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:10px;font-size:14px}
.controls select,.controls button,.controls input[type=text]{font:inherit;padding:4px 8px;border-radius:8px;border:1px solid var(--rule);background:var(--bg);color:var(--text)}
.phrase{font:20px/1.5 ui-monospace,Menlo,monospace;letter-spacing:.02em;margin:8px 0 12px} .phrase .done{opacity:.45} .phrase .now{border-bottom:2px solid var(--accent)}
.stage{border-radius:10px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px} .stage.light{background:#F4F4F3} .stage.dark{background:#1A1A1A}
.kbwrap{position:relative;width:min(720px,100%)} .kbwrap svg{display:block;width:100%;height:auto} .handhost{position:absolute;inset:0;pointer-events:none} .handhost.off{display:none} .handhost.outline .hand-fill{display:none}
.cardp{display:flex;gap:14px;align-items:center;flex-wrap:wrap} .pcard{border-radius:14px;padding:14px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.pcard.light{background:#fff;border:1px solid #E2E2E0} .pcard.dark{background:#1E1E1E;border:1px solid #2E2E2E;color:#EDEDED} .pcard .meta{font-size:13px;line-height:1.5} .pcard .meta b{font-size:15px}
.pcard.dark .mut{color:#A8A8A8} .pcard.light .mut{color:#555}
.big{font-size:34px;font-weight:700;letter-spacing:-.01em} .mut{color:var(--muted)}
.grid3{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.dcard{border:1px solid var(--rule);border-radius:12px;padding:10px;background:var(--card)} .dcard .pic{border-radius:8px;padding:8px;display:flex;justify-content:center} .dcard .pic svg{max-width:100%;height:auto}
.dcard h4{margin:8px 0 2px;font-size:14px} .dcard p{margin:2px 0;font-size:12.5px;color:var(--muted)}
code{font-size:12.5px;background:var(--bg);padding:1px 4px;border-radius:4px}
pre{font-size:12px;background:var(--bg);border:1px solid var(--rule);border-radius:8px;padding:10px;overflow:auto;max-height:360px}
.kk{cursor:pointer}
.showcase .spot{transition:opacity .4s ease} .showcase .spot{opacity:.85} .showcase:hover .spot{opacity:1} @media (prefers-reduced-motion:reduce){.showcase .spot,.showcase:hover .spot{transition:none;opacity:1}}
.hand__finger.is-next .hand__shape{fill:var(--fc)}
.hands-grid figure{width:262px}
.rm .kk-cap{transition:filter .01s} .kk.dim .kk-cap{filter:brightness(.82)}
${QK.boardCss()}
</style></head><body><main>
<h1>Keyboards</h1>
<p class="lead">The body always holds the G board. A person's full keyboard shows everywhere else: on the desk in Quarters, as the skin of the on-screen keyboard and the Stats key map, on a stand in the profile showcase, slung on the back of the whole figure, on the wall rack and on the results card of a new personal best. Every keyboard is bought with GuerillaCoin or earned, in seven forms and eight layouts, and a partner maker's keyboard is a definition the same kit draws.</p>
<blockquote>"Only the G board looks good inside the gorilla, I no longer want the full keyboard inside the gorilla. We need another way to smartly and in a fun way display the user's full keyboard." Then: "Do all of those and expand on the ideas to really make it world class and best in class. Would love to use anime.js where it fits, especially on the site's on-screen keyboard. Which reminds me that we should be able to customize the hands that show on that too when they're on." (The owner, November 28, 2026.)</blockquote>
<ul class="stats"><li>Keys inside the case: <b>${C.corners.filter((x) => x.pass).length}</b> of ${C.corners.length} (every form, layout, case shape and size)</li><li>Legends at 3:1: <b>${C.legends.filter((x) => x.pass).length}</b> of ${C.legends.length}</li><li>Finger colors at 3:1: <b>${C.fingers.filter((x) => x.pass).length}</b> of ${C.fingers.length}</li><li>Budgets: <b>${C.budgets.filter((x) => x.pass).length}</b> of ${C.budgets.length}</li><li>Edge, slung figure: <b>${C.edges.filter((x) => x.pass).length}</b> of ${C.edges.length}</li><li>Partner definitions: <b>${C.partners.filter((x) => x.pass).length}</b> of ${C.partners.length}</li><li>Layouts drawable: <b>${C.glyphs.filter((x) => x.pass).length}</b> of ${C.glyphs.length}</li><li>Hands on the home row: <b>${C.hands.filter((x) => x.pass).length}</b> of ${C.hands.length}</li><li>Desk, clear of the book and lamp: <b>${C.desk.filter((x) => x.pass).length}</b> of ${C.desk.length}</li></ul>

<h2>Decisions</h2><p>Each with what I recommend.</p>
${DECISIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}</h3><p>${why}</p><p class="rec">I recommend: ${rec}</p></div>`).join("")}

<h2>1. The live keyboard</h2><p>The site's on-screen keyboard (Settings &gt; Visual aids) wearing the keyboard in use: its case, its keycap colors and artisan key, in the layout the person types on, at its real width. Type the phrase, or press Play. Each key presses with the keyboard's feel; a correct key ripples, a miss shakes and warms. Turn on "Reduced motion" to see the still version.</p>
<div class="demo" id="livedemo">
  <div class="controls">
    <label>Keyboard <select id="kbsel">${DEMO.map((k) => `<option value="${k}">${esc(KB[k].name)}</option>`).join("")}</select></label>
    <label>Layout <select id="laysel">${LAYOUTS.map(([id, n]) => `<option value="${id}">${n}</option>`).join("")}</select></label>
    <label>Feel <select id="feelsel"><option value="">the keyboard's own</option><option>clicky</option><option>tactile</option><option>linear</option></select></label>
    <label>Hands <select id="whosel">${HAND_IDS.map((w) => `<option value="${w}">${esc(HANDS[w].name)}</option>`).join("")}</select></label>
    <label>Hand item <select id="itemsel"><option value="">none</option>${Object.entries(HAND_ITEMS).map(([id, h]) => `<option value="${id}">${esc(h.name)}</option>`).join("")}</select></label>
    <label><input type="checkbox" id="hgsel" checked> Hand guide</label>
    <label><input type="checkbox" id="olsel"> Outline-only hands</label>
    <label><input type="checkbox" id="rmsel"> Reduced motion</label>
    <label><input type="checkbox" id="sndsel"> Sound</label>
    <button id="play" type="button">Play</button>
  </div>
  <div class="phrase" id="phrase" aria-live="off"></div>
  <div class="themes"><div class="stage light" data-th="light"><div class="kbwrap"><div class="kbhost"></div><div class="handhost"></div></div></div><div class="stage dark" data-th="dark"><div class="kbwrap"><div class="kbhost"></div><div class="handhost"></div></div></div></div>
  <p class="note">Press on the keyboard to type, or press any key after pressing in this box. The hands are the hand guide (Settings &gt; Keyboard &gt; Hand guide), now resting on the on-screen keyboard: fingertips on the home row, thumbs on the space bar. The finger for the next key is lit in its color and reaches for it.</p>
</div>
${demoSvgs.join("")}${handSvgs.join("")}
${card("Still, at its real sizes", themes((th) => fig(svgOf(live(KB.walnut, { th, width: 720, layout: "qwerty", state: { next: "j", pressed: ["f"] } }), 4), "720 px: the next key ringed, F pressed") + fig(svgOf(live(KB.basecamp, { th, width: 360, layout: "dvorak" }), 4), "360 px, a phone: Dvorak") + fig(svgOf(live(KB.ink, { th, width: 720, layout: "colemak", look: { shape: "split", keys: "full" }, state: { next: "_space" } }), 4), "the ink keyboard on the split shape, every key, Colemak") + fig(svgOf(live(KB.canopy, { th, width: 720, layout: "azerty", look: { shape: "matrix", keys: "full" } }), 4), "the matrix shape, AZERTY")), "<p class=\"note\">Every key of the board in true units, modifiers and bottom row included, so each row ends flush and the case closes evenly. The characters are the layout's, on the physical keys the site's tables put them on (keyboardCaps): ANSI or ISO by layout. The site's smaller key counts (letters, numbers) stay a setting.</p>")}
${card("The motion, timed", `<table><tr><th>What</th><th>Time (ms)</th><th>Ease (anime.js)</th><th>Why</th></tr>${MOTION.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`)}

<h2>2. The hands</h2><p>The hand guide's two hands, drawn for each of the ten characters and resting on the keyboard as a typist's own do, seen from above and behind: fingertips on the home row, a fingertip about a key wide, thumbs on the space bar, the wrists entering from the bottom edge. See-through, so every key and legend under them stays readable: a light tint at 30 percent (the theme's paper in light, its ink in dark) with a crisp outline, knuckles and creases in the character's hair, or outline only (a switch). Each fingertip is capped in its finger's color, ringed so it reads 3:1 in both themes; the finger that types the next key is lit in its color to the knuckle. The gorilla's broad palm and short thick fingers, the orangutans' long ones with hair on the back of the hand.</p>
${card("Drawn from life: a reference sheet, and the gorilla and the orangutan large", `<div class="row">${fig(refSheet(), "Reference, drawn for this sheet: a person's hands from above, resting on the home row (left), the same in outline (right). The palm widens from the wrist and rounds over the knuckles; the fingers taper and curl a little toward the middle; the thumb rises from the side of the palm.")}</div>` + themes((th) => fig(withHands(KB.walnut, { th, width: 560, who: "gorilla", lit: "L_index" }), "Gorilla: a broad palm, short thick fingers") + fig(withHands(KB.canopy, { th, width: 560, who: "orangutan-warm", lit: "R_ring" }), "Orangutan, warm hair: long fingers, hair on the back of the hand")))}
${card("The ten characters' hands, resting on the home row", themes((th) => HEAD_IDS.map((w, i) => fig(withHands([KB.walnut, KB.ink, KB.basecamp, KB.canopy][i % 4], { th, width: 262, who: w, lit: ["L_index", null, "R_ring", null, "L_pinky", null, "R_index", null, "L_middle", null][i] }), shortName(w))).join(""), "heads hands-grid"))}
${card("Hand items in the Supply Depot", `<div class="grid3">${HAND_DEPOT.map((h) => `<div class="dcard"><div class="pic th light">${withHands(KB.walnut, { th: "light", width: 280, who: "gorilla", items: [h.item] })}</div><div class="pic th dark">${withHands(KB.canopy, { th: "dark", width: 280, who: "orangutan-warm", items: [h.item] })}</div><h4>${esc(h.name)} ${gradeTag(h.tier)} <span class="tag">${h.price} coins</span></h4><p>${esc(h.note)}${h.season ? " Sold December 1 to 26." : ""}</p></div>`).join("")}</div>`)}

<h2>3. On the desk</h2><p>The keyboard in use has its own place on the desk in Quarters, seen from above at three quarters in the lamp's warm light. The open book keeps its place and is never covered (the owner, November 28, 2026): the desk runs longer to the left, the lamp stands at its left end, and the keyboard lies between the lamp and the book. At steps 1 and 2, where the desk is a crate, the keyboard gets a crate of its own. Detailed at room size: sculpted caps with their dish, every legend, the case's bevel catching the lamp, the lamp's reflection on the nearest caps, the cable running off the desk's back edge, the artisan key and the wrist rest when owned. At a profile's 320 px it simplifies. Press a keyboard to hear its feel.</p>
${card("Close up, the largest view: the desk top, the lamp's foot, the keyboard and the book", TH.map((th) => `<div class="th ${th}" style="margin-top:8px">${closeUp({ ...KB.walnut, rest: "walnut", cable: "red" }, th, 1180)}</div>`).join("") + `<div class="th light" style="margin-top:8px">${closeUp({ ...KB.navy, cable: "teal" }, "light", 1180)}</div>`)}
${card("At the room's size", `<div class="themes">${TH.map((th) => `<div>${roomWith({ ...KB.walnut, rest: "walnut", cable: "red" }, th, 800)}</div>`).join("")}</div>`)}
${card("Every form in its place, and the crate desks of steps 1 and 2", `<div class="row">${FORM_IDS.map((fm, i) => fig(closeUp({ form: fm, keycaps: { colorway: ["retro", "olive", "navy", "white", "matcha", "lavender", "carbon"][i] }, cable: "black" }, "light", 380), `${esc(FORMS[fm].name)}, at the Lodge`)).join("")}${[1, 2].map((st) => fig(closeUp({ ...KB.walnut }, "light", 380, st), `Step ${st}: a crate of its own`)).join("")}${fig(roomWith({ ...KB.navy }, "light", 380, 1), "Step 1, the tent, whole")}${fig(roomWith({ ...KB.matcha }, "dark", 380, 2), "Step 2, the hut, whole")}</div><p class="checks">Checked for every form at every step, at 320 and 800 px: the keyboard, its cable and its rest never over the book, the lamp or the desk's other things: ${C.desk.filter((x) => x.pass).length} of ${C.desk.length}.</p>`)}
${card("At 320 px, on a profile", `<div class="row">${[KB.ink, KB.navy, KB.basecamp, KB.writer].flatMap((d) => TH.map((th) => fig(roomWith(d, th, 320), `${esc(d.name)}, ${th}`))).join("")}</div>`)}

<h2>4. The Stats key map</h2><p>The heatmap of Keys and fingers in the keyboard's own colors: the misses as warm lights under the person's own keys, brighter for a worse key. The rest of the page (speeds, the tooltip, the table) is unchanged.</p>
${card("Misses as warm lights", themes((th) => fig(svgOf(keymap(KB.walnut, { th, width: 640, misses: missIds("qwerty") }), 4), "QWERTY, the walnut board") + fig(svgOf(keymap(KB.canopy, { th, width: 640, layout: "dvorak", misses: missIds("dvorak") }), 4), "Dvorak, the canopy split's colors")))}

<h2>5. The profile showcase</h2><p>On a profile, beside the picture: the keyboard still on its stand under a spotlight, its name, layout and the maker's plate. It never turns; on hover the spotlight brightens a little. A friend may press "Hear it" for one key's sound.</p>
${card("The card", `<div class="themes">${TH.map((th) => `<div class="pcard ${th} showcase">${figure("gorilla", th, 96, { slung: slung(KB.walnut) })}<div class="showhost">${showcase(KB.walnut, { th, width: 300 }).svg}</div><div class="meta"><b>${esc(KB.walnut.name)}</b><br>QWERTY, clicky<br>Plate: GuerillaType<br><button type="button" class="hear" data-feel="clicky">Hear it</button></div></div>`).join("")}</div><div class="themes">${TH.map((th) => `<div class="pcard ${th} showcase"><div class="showhost">${showcase(KB.basecamp, { th, width: 300 }).svg}</div><div class="meta"><b>${esc(KB.basecamp.name)}</b><br>Colemak, tactile<br>Made by Example Keyworks<br><button type="button" class="hear" data-feel="tactile">Hear it</button></div></div>`).join("")}</div>`)}

<h2>6. Slung on the back</h2><p>On the whole figure, the keyboard rides behind the body on a canvas sling, its upper end over the shoulder: field gear, never in the hands and never in the body, which keeps the G board. It drops at 48 px, where only the G board reads.</p>
${card("Three keyboards, at 256, 96 and 48 px", themes((th) => [KB.walnut, KB.navy, KB.canopy].map((d) => fig(figure("gorilla", th, 256, { slung: slung(d) }), esc(d.name))).join("") + fig(figure("gorilla", th, 96, { slung: slung(KB.walnut) }), "96") + fig(figure("gorilla", th, 48), "48: the G board alone")))}
${card("With a garment, and on the ten", themes((th) => fig(figure("gorilla", th, 256, { slung: slung(KB.basecamp), garment: "jacket" }), "the field jacket and the Basecamp") + HEAD_IDS.map((w) => fig(figure(w, th, 96, { slung: slung(KB.matcha) }), shortName(w))).join("")))}

<h2>7. The wall rack</h2><p>A wall piece in Quarters for a collection: six pegs, a keyboard on each pair as it is bought. A new one drops onto its pegs the first time it is seen (press "Buy one more"); a press on a keyboard puts it in use.</p>
<div class="demo"><div class="controls"><button type="button" id="buy">Buy one more</button><span class="mut" id="owned"></span></div><div class="themes">${TH.map((th) => `<div class="th ${th} rackhost" data-th="${th}">${[1, 2, 3, 4, 5, 6].map((n) => `<template data-n="${n}">${rack([KB.walnut, KB.navy, KB.basecamp, KB.matcha, KB.writer, KB.canopy].slice(0, n), { th, width: 520 }).svg}</template>`).join("")}<div class="rackslot"></div></div>`).join("")}</div></div>

<h2>8. The results card</h2><p>A new personal best: the keyboard with the first word of the run lit key by key, in order, then held. Still under reduced motion: every key of the word lit at once.</p>
<div class="demo"><div class="controls"><button type="button" id="replay">Play again</button></div><div class="themes">${TH.map((th) => `<div class="pcard ${th} pb"><div><div class="mut">New personal best</div><div class="big">84 wpm</div><div class="mut">98 percent accuracy</div></div>${svgOf(results(KB.walnut, { th, width: 420, word: "jungle" }), 4)}</div>`).join("")}</div></div>

<h2>9. More joy in owning one</h2><p>Three of my own, drawn for the owner to choose.</p>
${card("The unboxing", themes((th) => [0, 0.5, 1].map((p) => fig(unbox(KB.walnut, th, p), ["The box arrives", "The lid lifts", "The keyboard rises out"][p * 2])).join("")), "<p class=\"note\">When a keyboard is bought, the Depot opens its box: the lid lifts and the board rises out on anime.js in about 1.2 seconds, then flies to its peg on the rack. Still under reduced motion: the open box.</p>")}
${card("Patina", themes((th) => fig(svgOf(flat(KB.writer, { u: 30, th, layout: "qwerty", state: { heat: {} } }), 4), "new") + fig(patina(KB.writer, th), "after a year: the keys you type most catch a soft shine")), "<p class=\"note\">Drawn from the person's own key counts in Stats, months at a time: the most typed keys gain a soft highlight on their tops. Nothing to buy; a keyboard simply becomes yours.</p>")}
${card("Swap one keycap", themes((th) => fig(svgOf(flat({ ...KB.walnut, keycaps: { colorway: "retro", keys: { _esc: "#1F8585", Backquote: "#1F8585", KeyG: "#C8372D" } } }, { u: 30, th, layout: "qwerty" }), 4), "a red G and a teal escape, from the sets the person owns")), "<p class=\"note\">From a keycap set the person owns, any key may wear another set's color: the definition's per-key colors (schema.json, keycaps.keys).</p>")}

<h2>10. Seven forms</h2><p>Each a Supply Depot item by grade, every one in every place above.</p>
<div class="grid3">${FORM_ITEMS.map((it) => `<div class="dcard"><div class="pic th light">${depotCard({ ...it.def, keycaps: { colorway: it.def.form === "60" ? null : ["olive", "olive", "navy", "white", "matcha", "lavender", "carbon"][FORM_IDS.indexOf(it.def.form)] } }, { th: "light", width: 300 })}</div><div class="pic th dark">${depotCard({ ...it.def, keycaps: { colorway: it.def.form === "60" ? null : ["olive", "olive", "navy", "white", "matcha", "lavender", "carbon"][FORM_IDS.indexOf(it.def.form)] } }, { th: "dark", width: 300 })}</div><h4>${esc(it.name)} ${gradeTag(it.tier)} <span class="tag">${it.price} coins</span> <span class="tag">${FEEL[it.def.form]}</span></h4><p>${esc(it.note)}</p></div>`).join("")}</div>

<h2>11. Eight layouts</h2><p>One keyboard in each layout, its characters on the physical keys the layout puts them on (the site's tables); AZERTY and QWERTZ are ISO boards with the tall Enter and the key beside the left Shift.</p>
${card("The retro 60 percent", themes((th) => LAYOUTS.map(([id, n]) => fig(svgOf(flat({ ...KB.walnut, artisan: null }, { u: 22, th, layout: id }), 3), n)).join("")))}

<h2>12. Add-ons in the Supply Depot</h2><p>From phase 6, on a 60 percent board: keycap sets, cases, artisan keys, cables and wrist rests. Blank legends, the tilt stand and the layout are free settings.</p>
<div class="grid3">${ADDON_ITEMS.map((it) => `<div class="dcard"><div class="pic th light">${depotCard({ ...it.def, id: it.id }, { th: "light", width: 280 })}</div><h4>${esc(it.name)} ${gradeTag(it.tier)} <span class="tag">${it.price} coins</span></h4><p>${esc(it.kind)}</p></div>`).join("")}</div>

<h2>13. The partner keyboard kit</h2><p>A keyboard is data. One definition (art/keyboards/schema.json) draws it in every place; the builder (art/keyboards/build.mjs) validates it by the schema's rules and draws the picture, the desk and the Depot card in both themes. The two examples are made with a fictional maker, Example Keyworks, so the repository names no business; real partners' definitions live in the account service.</p>
${PARTNERS.map((p) => { const d = normalize(p), v = validate(p); return card(`${esc(p.name)} <span class="tag">${esc(p.maker.name)}</span> ${gradeTag(p.grade)} <span class="tag">${p.price ? p.price + " coins" : esc(p.earn.how)}</span>`, themes((th) => fig(figure("gorilla", th, 256, { slung: slung(d) }), "the picture") + `<div style="flex:1 1 380px;min-width:0">${roomWith(d, th, 520)}<figcaption>the desk</figcaption></div>` + fig(depotCard(d, { th, width: 300 }), "the Depot card")), `<p class="note">Validation: ${v.ok ? "sound" : "refused: " + esc(v.errors.join("; "))}${v.warnings.length ? "; " + esc(v.warnings.join("; ")) : ""}.</p><pre>${esc(JSON.stringify(p, null, 2))}</pre>`); }).join("")}
${card("A broken definition, refused", `<pre>${esc(JSON.stringify(C.partners.find((x) => x.id === "a broken definition").errors, null, 2))}</pre>`)}

<h2>14. What the site needs</h2><p>The site work comes after this board; each piece and what it asks of the code.</p>
<table><tr><th>Piece</th><th>The site</th></tr>${SITE.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>

<h2>Checks</h2><p>art/keyboards/check.mjs, run by node art/check.mjs keyboards.</p>
<table><tr><th>Check</th><th>Result</th></tr>
<tr><td>Every key inside the case by a pixel, its corner curves included: seven forms, eight layouts, three case shapes, at each size shown (desk 320 and 800, slung 96 and 256, rack, showcase, Depot card), and the live keyboard's three shapes and key counts at 360, 420, 640 and 720 px</td><td>${C.corners.filter((x) => x.pass).length} of ${C.corners.length}</td></tr>
<tr><td>Legends 3:1 on their caps, every keycap set and partner board, both themes; makers' plates</td><td>${C.legends.filter((x) => x.pass).length} of ${C.legends.length}, lowest ${Math.min(...C.legends.map((x) => x.ratio)).toFixed(2)}:1</td></tr>
<tr><td>Every legend of the seven layouts drawable from the site's type</td><td>${C.glyphs.filter((x) => x.pass).length} of ${C.glyphs.length}</td></tr>
<tr><td>Finger colors 3:1 against their ring, both themes</td><td>${C.fingers.filter((x) => x.pass).length} of ${C.fingers.length}, lowest ${Math.min(...C.fingers.map((x) => x.ratio)).toFixed(2)}:1</td></tr>
<tr><td>Budgets: desk board 24 KB (detailed; the room with it under 96 KB); Depot card, showcase and slung figure 24 KB; live keyboard 56 KB (every key, each a group for motion); rack 48 KB; hands 12 KB</td><td>${C.budgets.filter((x) => x.pass).length} of ${C.budgets.length}; largest desk board ${(Math.max(...C.budgets.filter((x) => x.what.startsWith("desk")).map((x) => x.bytes)) / 1024).toFixed(1)} KB, live ${(Math.max(...C.budgets.filter((x) => x.what.startsWith("live")).map((x) => x.bytes)) / 1024).toFixed(1)} KB, slung figure ${(Math.max(...C.budgets.filter((x) => x.what.startsWith("figure")).map((x) => x.bytes)) / 1024).toFixed(1)} KB</td></tr>
<tr><td>The figure with a keyboard slung: edge 3:1 on the page and a card</td><td>${C.edges.filter((x) => x.pass).length} of ${C.edges.length}, lowest ${Math.min(...C.edges.map((x) => x.edge)).toFixed(2)}:1</td></tr>
<tr><td>The hands: on every layout, keyboard shape and character, each fingertip on its home key, and every letter's reach a stretch between half and 2.7 times the finger (the longest across a split board's gap)</td><td>${C.hands.filter((x) => x.pass).length} of ${C.hands.length}</td></tr>
<tr><td>The desk: every form at every step of Quarters, at 320 and 800 px, the keyboard, its cable and rest in their own place, never over the book, the lamp or the desk's other things</td><td>${C.desk.filter((x) => x.pass).length} of ${C.desk.length}</td></tr>
<tr><td>Partner definitions sound; a broken one refused</td><td>${C.partners.filter((x) => x.pass).length} of ${C.partners.length}</td></tr>
</table>
<p class="mut">Drawn by art/keyboards (kit.mjs, views.mjs, hands.mjs, items.mjs, build.mjs), all fresh for the site. The motion runs on anime.js, the site's own copy (src/assets/vendor/animejs-4.5.0, MIT), inlined so the page stands alone; the legends are outlines of Inter (OFL-1.1). The sounds are made in code with Web Audio.</p>
</main>
<script type="module">${lib}
const FEELS = ${JSON.stringify(FEELS)};
const TARGETS = ${JSON.stringify(TARGETS)};
const PHRASE = ${JSON.stringify(PHRASE)};
const SLIDE = ${SLIDE};
const KBFEEL = ${JSON.stringify(Object.fromEntries(DEMO.map((k) => [k, KB[k].feel || FEEL[KB[k].form]])))};
const ART = ${JSON.stringify(Object.fromEntries(DEMO.map((k) => [k, KB[k].artisan ? KB[k].artisan.shape : null])))};
const sysLess = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = () => sysLess.matches || $("#rmsel").checked;
/* ---- sound: made in code, a few milliseconds of shaped noise ---- */
let ac = null;
function sound(feel) {
  if (!$("#sndsel").checked && !sound.force) return;
  ac ||= new AudioContext();
  const t = ac.currentTime, n = ac.createBufferSource(), len = Math.floor(ac.sampleRate * 0.05), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * (feel === "linear" ? 0.18 : 0.1)));
  n.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = feel === "clicky" ? "highpass" : "bandpass"; f.frequency.value = feel === "clicky" ? 2600 : feel === "tactile" ? 1400 : 700;
  const g = ac.createGain(); g.gain.value = 0.12;
  n.connect(f).connect(g).connect(ac.destination); n.start(t);
  if (feel === "clicky") { const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = 4200; og.gain.setValueAtTime(0.05, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.02); o.connect(og).connect(ac.destination); o.start(t); o.stop(t + 0.03); }
}
/* ---- the live keyboard ---- */
const state = { kb: "walnut", layout: "qwerty", i: 0 };
function mount() {
  for (const st of $$("#livedemo .stage")) {
    const th = st.dataset.th, tpl = $(\`template[data-kb="\${state.kb}"][data-layout="\${state.layout}"][data-th="\${th}"]\`);
    const host = $(".kbhost", st); host.innerHTML = tpl.innerHTML; host.dataset.u = tpl.dataset.u; host.dataset.ring = tpl.dataset.ring;
    const hp = $(\`template[data-who="\${$("#whosel").value}"][data-item="\${$("#itemsel").value}"][data-th="\${th}"]\`);
    $(".handhost", st).innerHTML = hp ? hp.innerHTML : ""; $(".handhost", st).classList.toggle("off", !$("#hgsel").checked); $(".handhost", st).classList.toggle("outline", $("#olsel").checked);
  }
  for (const k of $$("#livedemo .kk")) k.addEventListener("pointerdown", () => type(k.dataset.key === "_space" ? " " : (k.querySelector("use[href]") && k.dataset.ch) || charOf(k)));
  showNext();
}
function charOf(k) { const t = TARGETS[state.layout].find((x) => x && x.code === k.dataset.code); return t ? t.ch : ""; }
function keysFor(ch) {
  if (ch === " ") return $$('#livedemo .kk[data-key="_space"]');
  const t = TARGETS[state.layout].find((x) => x && x.ch === ch);
  return t && t.code ? $$(\`#livedemo .kk[data-code="\${t.code}"]\`) : [];
}
function showNext() {
  const p = $("#phrase"); p.innerHTML = [...PHRASE].map((c, i) => \`<span class="\${i < state.i ? "done" : i === state.i ? "now" : ""}">\${c === " " ? "&nbsp;" : c}</span>\`).join("");
  $$("#livedemo .kk-ring").forEach((r) => r.remove());
  const ch = PHRASE[state.i];
  for (const k of keysFor(ch)) {
    const b = k.querySelector(".kk-cap").getBBox(), r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    Object.entries({ class: "kk-ring", x: b.x - 1.5, y: b.y - 1.5, width: b.width + 3, height: b.height + 3, rx: 4, fill: "none", stroke: k.closest(".kbhost").dataset.ring, "stroke-width": 2 }).forEach(([a, v]) => r.setAttribute(a, v));
    k.appendChild(r);
  }
  reach(TARGETS[state.layout][state.i]);
}
function press(k, ok) {
  const u = +k.closest(".kbhost").dataset.u, cap = k.querySelector(".kk-cap");
  let glow = k.querySelector(".kk-glow");
  if (!glow) { const b0 = cap.getBBox(); glow = document.createElementNS("http://www.w3.org/2000/svg", "ellipse"); Object.entries({ class: "kk-glow", cx: b0.x + b0.width / 2, cy: b0.y + b0.height * 0.68, rx: b0.width * 0.62, ry: b0.height * 0.5, fill: k.dataset.light, opacity: 0 }).forEach(([a, v]) => glow.setAttribute(a, v)); k.insertBefore(glow, k.firstChild); }
  const feel = FEELS[$("#feelsel").value || KBFEEL[state.kb]], space = k.dataset.space;
  if (still()) { k.classList.add("dim"); setTimeout(() => k.classList.remove("dim"), 120); return; }
  const depth = u * 0.05 * (space ? 1.3 : 1), slow = space ? 1.5 : 1;
  const down = feel.bump ? [{ to: depth * feel.bump, duration: feel.down * 0.45 * slow, ease: "out(2)" }, { to: depth * (feel.bump - 0.05), duration: feel.down * 0.15 * slow }, { to: depth, duration: feel.down * 0.4 * slow, ease: "in(2)" }] : [{ to: depth, duration: feel.down * slow, ease: feel.easeDown }];
  animate(cap, { translateY: [...down, { to: 0, duration: feel.up * slow, ease: feel.easeUp }] });
  if (glow) animate(glow, { opacity: [{ to: 0.45, duration: 60, ease: "out(2)" }, { to: 0, duration: 260, ease: "out(2)" }] });
  const b = cap.getBBox(), svg = k.ownerSVGElement;
  if (ok) {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    Object.entries({ cx: b.x + b.width / 2, cy: b.y + b.height / 2, r: 1, fill: "none", stroke: glow ? glow.getAttribute("fill") : "#F2C230", "stroke-width": 2, opacity: 0.35 }).forEach(([a, v]) => c.setAttribute(a, v));
    k.appendChild(c);
    animate(c, { r: u * 0.75, opacity: 0, duration: 360, ease: "out(3)", onComplete: () => c.remove() });
  } else {
    animate(k, { x: [0, -2, 2, -1.5, 1, 0], duration: 220, ease: "linear" });
    const w = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    Object.entries({ cx: b.x + b.width / 2, cy: b.y + b.height * 0.9, rx: b.width * 0.45, ry: Math.max(1.5, u * 0.09), fill: "#F28C28", opacity: 0.5 }).forEach(([a, v]) => w.setAttribute(a, v));
    k.insertBefore(w, k.firstChild);
    animate(w, { opacity: 0, duration: 600, ease: "linear", onComplete: () => w.remove() });
  }
  // the artisan key's flourish
  if (ART[state.kb] && (k.dataset.key === "_esc" || k.dataset.code === "Backquote")) { const g = cap; g.style.transformOrigin = "center"; g.style.transformBox = "fill-box"; animate(g, { rotate: [0, -10, 8, -4, 0], duration: 520, ease: "out(3)" }); }
}
function type(ch) {
  if (!ch) return;
  const want = PHRASE[state.i], ok = ch === want;
  let ks = keysFor(ch);
  if (!ks.length && ch === "\`") ks = $$('#livedemo .kk[data-code="Backquote"]');
  ks.forEach((k) => press(k, ok));
  sound($("#feelsel").value || KBFEEL[state.kb]);
  if (ok) { state.i = (state.i + 1) % PHRASE.length; showNext(); }
}
/* ---- the hands: the finger reaches for the next key and settles back ---- */
function reach(t) {
  for (const st of $$("#livedemo .stage")) {
    const u = +$(".kbhost", st).dataset.u;
    for (const f of $$(".hand__finger", st)) {
      if (!f.classList.contains("is-next")) continue;
      f.classList.toggle("is-next", false);
      const o = f._o;
      if (!o) continue;
      if (f._a) f._a.pause();
      if (still()) { o.r = 0; o.s = 1; o.y = 0; f._set(); } else f._a = animate(o, { r: 0, s: 1, y: 0, duration: 220, ease: "inOut(2)", onUpdate: f._set });
    }
    if (!t) continue;
    // the finger's tint and its outline are two groups: both turn together
    for (const f of $$(\`.hand__finger[data-finger="\${t.finger}"]\`, st)) {
    f.classList.add("is-next");
    if (t.finger.endsWith("thumb")) continue;
    // turn about the knuckle and stretch along the finger, so the tip lands on the key
    const [kx, ky] = f.dataset.k.split(",").map(Number), [tx, ty] = f.dataset.t.split(",").map(Number);
    const sy = t.dy > 0 ? SLIDE * t.dy * u : 0;
    const v0 = [tx - kx, ty - ky], v1 = [v0[0] + t.dx * u, v0[1] + t.dy * u - sy];
    const a0 = Math.atan2(v0[1], v0[0]) * 180 / Math.PI, a1 = Math.atan2(v1[1], v1[0]) * 180 / Math.PI, s1 = Math.hypot(...v1) / Math.hypot(...v0);
    const o = f._o = { r: 0, s: 1, y: 0 };
    f._set = () => f.setAttribute("transform", \`translate(0 \${o.y.toFixed(2)}) translate(\${kx} \${ky}) rotate(\${(a0 + o.r).toFixed(2)}) scale(\${o.s.toFixed(3)} 1) rotate(\${(-a0).toFixed(2)}) translate(\${-kx} \${-ky})\`);
    if (still()) { f.setAttribute("transform", ""); continue; }
    f._a = animate(o, { r: a1 - a0, s: s1, y: sy, duration: 340, ease: "out(3)", onUpdate: f._set });
    }
  }
}
$("#kbsel").onchange = (e) => { state.kb = e.target.value; mount(); };
$("#laysel").onchange = (e) => { state.layout = e.target.value; state.i = 0; mount(); };
$("#whosel").onchange = mount; $("#itemsel").onchange = mount; $("#hgsel").onchange = mount; $("#olsel").onchange = mount;
let armed = false;
document.addEventListener("pointerdown", (e) => { armed = !!e.target.closest("#livedemo") && !e.target.closest("select,button,label"); });
document.addEventListener("keydown", (e) => { if (!armed || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return; e.preventDefault(); type(e.key); });
let playing = null;
$("#play").onclick = () => { if (playing) { clearInterval(playing); playing = null; return; } playing = setInterval(() => type(Math.random() < 0.06 ? "x" : PHRASE[state.i]), 210); setTimeout(() => { clearInterval(playing); playing = null; }, 9000); };
mount();
/* ---- the desk: a press plays the keyboard's sound ---- */
for (const r of $$(".room")) r.addEventListener("pointerdown", (e) => { if (e.target.closest(".desk-kb")) { sound.force = true; sound(r.dataset.feel); sound.force = false; } });
for (const b of $$(".hear")) b.onclick = () => { sound.force = true; sound(b.dataset.feel); sound.force = false; };
/* ---- the rack: a new keyboard drops onto its pegs ---- */
let owned = 3;
function rackShow(drop) {
  $("#owned").textContent = owned + " of 6 owned";
  for (const h of $$(".rackhost")) {
    const slot = $(".rackslot", h); slot.innerHTML = $(\`template[data-n="\${owned}"]\`, h).innerHTML;
    if (drop && !still()) { const k = $(\`.rack-kb[data-i="\${owned - 1}"]\`, slot); if (k) animate(k, { translateY: [{ from: -40, to: 0, duration: 420, ease: "outBounce" }], opacity: [{ from: 0, to: 1, duration: 120 }] }); }
  }
}
$("#buy").onclick = () => { owned = owned >= 6 ? 1 : owned + 1; rackShow(true); };
rackShow(false);
/* ---- the results card: the word's keys lit in order ---- */
function lightWord() {
  for (const card of $$(".pb")) {
    const ks = $$(".kk[data-order]", card).sort((a, b) => a.dataset.order - b.dataset.order);
    for (const k of ks) { const g = $(".kk-glow", k), r = $(".kk-ring", k); if (still()) { g.setAttribute("opacity", ".55"); if (r) r.setAttribute("opacity", "1"); continue; } g.setAttribute("opacity", "0"); if (r) r.setAttribute("opacity", "0"); }
    if (still()) continue;
    ks.forEach((k, i) => { animate($(".kk-glow", k), { opacity: [{ from: 0, to: 0.55, duration: 160, ease: "out(2)" }], delay: 300 + i * 140 }); const r = $(".kk-ring", k); if (r) animate(r, { opacity: [{ from: 0, to: 1, duration: 160 }], delay: 300 + i * 140 }); animate($(".kk-cap", k), { translateY: [{ to: 1.5, duration: 60 }, { to: 0, duration: 140, ease: "out(3)" }], delay: 300 + i * 140 }); });
  }
}
$("#replay").onclick = lightWord;
new IntersectionObserver(([e]) => { if (e.isIntersecting) lightWord(); }, { threshold: 0.6 }).observe($(".pb"));
</script></body></html>`;
  writeFileSync(join(HERE, "board.html"), html);
  const big = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await big.goto("file://" + join(HERE, "board.html"));
  await big.waitForTimeout(600);
  await big.screenshot({ path: join(HERE, "board.png"), fullPage: true });
  await browser.close();
  const { execFileSync } = await import("node:child_process");
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.MAX_IMAGE_PIXELS=None;p=sys.argv[1];im=Image.open(p);im.save(p,optimize=True)", join(HERE, "board.png")]);
  console.log(`board: ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB; checks ${C.pass ? "pass" : "FAIL " + C.fails.length}`);
}

/* The reference sheet: a person's hands from above, solid and in outline, on a bare board. */
function refSheet() {
  const bare = { form: "60", keycaps: { alphas: "#F4F4F3", mods: "#E9E9E6", accent: "#E9E9E6", legend: "#9A9A96" }, case: { color: "#FFFFFF" } };
  const a = liveWithHands(bare, { th: "light", width: 540, who: "human", style: "solid", colors: false }), b = liveWithHands(bare, { th: "light", width: 540, who: "human", style: "outline" });
  return `<div style="display:flex;gap:16px;flex-wrap:wrap;background:#fff;border-radius:8px;padding:10px">${a.both}${b.both}</div>`;
}
/* The unboxing, three frames: the box, its lid lifting, the board rising. */
function unbox(def, th, p) {
  const k = flat(def, { u: 9, th, legends: "none", idp: `ub${th[0]}${p * 10}` }), w = 220, h = 150, bx = 30, bw = 160, by = 90;
  const kraft = th === "dark" ? "#B9A170" : "#D9C08C", kraftLo = th === "dark" ? "#8C7A52" : "#B9A170";
  const lift = p * 34, rise = Math.max(0, p - 0.4) * 60;
  let s = `<rect x="${bx}" y="${by}" width="${bw}" height="50" rx="3" fill="${kraft}"/><rect x="${bx}" y="${by}" width="${bw}" height="8" fill="${kraftLo}"/><path d="M${bx + 60},${by + 22}h40" stroke="${kraftLo}" stroke-width="3" stroke-linecap="round"/>`;
  if (p > 0) s = `<g transform="translate(${(w - k.w * 0.95) / 2} ${by - 4 - rise}) scale(.95 .5)">${k.svg}</g>` + s;
  s += `<g transform="${p > 0.6 ? `translate(150 ${by + 34}) rotate(8) translate(${-bx} ${-by})` : `translate(0 ${-lift}) rotate(${-p * 10} ${bx} ${by})`}"><rect x="${bx - 4}" y="${by - 10}" width="${bw + 8}" height="12" rx="3" fill="${kraft}" stroke="${kraftLo}" stroke-width="1"/><path d="M${bx + bw / 2 - 18},${by - 4}h36" stroke="#C8372D" stroke-width="3"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`;
}
/* Patina: the most typed keys' tops catch a soft shine. */
function patina(def, th) {
  const k = flat(def, { u: 30, th, layout: "qwerty", idp: `pt${th[0]}` });
  const most = ["KeyE", "KeyT", "KeyA", "KeyO", "KeyN", "KeyI", "KeyS", "KeyR", "KeyH", "_space"];
  const shine = k.rects.filter((r) => most.includes(r.code) || most.includes(r.id)).map((r, i) => `<ellipse cx="${(r.px + r.pw * 0.42).toFixed(1)}" cy="${(r.py + r.ph * 0.32).toFixed(1)}" rx="${(r.pw * 0.26).toFixed(1)}" ry="${(r.ph * 0.14).toFixed(1)}" fill="#FFFFFF" fill-opacity="${(0.32 - i * 0.02).toFixed(2)}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${Math.round(k.w + 8)} ${Math.round(k.h + 8)}" width="${Math.round(k.w + 8)}" height="${Math.round(k.h + 8)}">${k.svg}${shine}</svg>`;
}
await build();
