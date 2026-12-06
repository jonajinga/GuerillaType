/* check-keyboards: the keyboards on sale (release 303, WQ6;
   plans/keyboards.md, plans/wave-quarters.md), drawn in every layout the
   site offers and both themes, inside their case.

   Node, no build or server (it opens Chromium only to measure the edge of
   a drawing):
     A. The site's copy is the art's own: src/assets/js/keyboards/art and
        engine/keyboard-catalog.js are what scripts/keyboards-art.mjs
        writes from art/keyboards (the same check quarters-art has).
     B. The keyboards on sale: 31, from art/keyboards/items.mjs (the seven
        boards and the twenty-four add-ons; the six pairs of hands have no
        place on a desk and wait), each a Depot item of the Keyboard slot,
        priced by its grade (Standard 50, Rare 150, Unique 400), none
        earned, none a partner's. A keyboard is never worn: cleanWorn and
        tryOn leave it out, so the body always holds the G board.
     C. Every keyboard, from the site's own copy, in every layout the
        drawing has (QWERTY, Dvorak, Colemak, Colemak-DH, Workman, AZERTY,
        QWERTZ and blank) and in light and dark: it draws on a card, on
        the desk and on its stand, every key inside its case by a pixel at
        three sizes, its legends 3 to 1 on their caps, and a drawing's
        ids are its own (nothing shares one).
     E. The keyboard on the desk as a skin (release 306, WQ7;
        keyboards/skin.js): for every keyboard, in both themes, every legend
        reads 4.5 to 1 on its cap, on the case, and on its cap with each of
        the nine finger tints mixed in (or the cap falls back to the plain
        one, whose legends onscreen-keyboard holds), and everything the
        skin keeps is a plain color word the first paint may put on a box.
     D. The art's own checks (art/keyboards/check.mjs, art/STANDARD.md
        section 8): corners, legends, fingers, budgets, the edge of a
        figure with a board slung on its back, the partners' examples, the
        glyphs, the hands, and the desk: the keyboard in its own place on
        today's desk, clear of the book and the lamp.

   Run: node scripts/check-keyboards.mjs */

import { expected } from "./keyboards-art.mjs";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import * as D from "../src/assets/js/engine/depot.js";
import { KEYBOARDS, KEYBOARD_GROUPS } from "../src/assets/js/engine/keyboard-catalog.js";
import * as KIT from "../src/assets/js/keyboards/art/kit.js";
import * as V from "../src/assets/js/keyboards/art/views.js";
import { runKeyboardChecks } from "../art/keyboards/check.mjs";
import { edgeContrast } from "../art/check.mjs";
import { COLORWAYS, contrast } from "../src/assets/js/quarters/art/art-tokens.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let bad = 0, count = 0;
const chk = (ok, msg, detail = "") => { count++; if (ok) console.log(`ok   ${msg}`); else { bad++; console.log(`FAIL ${msg}${detail ? `\n       ${detail}` : ""}`); } };

/* ---- A. the site's copy ---- */
{
  const files = await expected();
  const stale = Object.entries(files).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
  chk(!stale.length, "the site's keyboard drawing code and catalog are art/keyboards's own, current (node scripts/keyboards-art.mjs)", stale.join(", "));
}

/* ---- B. the keyboards on sale ---- */
const I = await import("../art/keyboards/items.mjs");
{
  const source = [...I.FORM_ITEMS, ...I.ADDON_ITEMS];
  chk(KEYBOARDS.length === 31 && KEYBOARDS.length === source.length, `31 keyboards on sale, the boards and add-ons of art/keyboards/items.mjs (${KEYBOARDS.length})`);
  chk(new Set(KEYBOARDS.map((k) => k.id)).size === KEYBOARDS.length, "every keyboard has an id of its own");
  chk(KEYBOARDS.every((k) => !/^hands-/.test(k.id)) && I.HAND_DEPOT.length === 6, "the six pairs of hands are not sold: a desk has no place for them");
  const groups = new Set(KEYBOARD_GROUPS.map((g) => g.id));
  chk(KEYBOARDS.every((k) => groups.has(k.group)), "every keyboard is in one of the six groups", KEYBOARDS.filter((k) => !groups.has(k.group)).map((k) => k.id).join(", "));
  chk(KEYBOARD_GROUPS.every((g) => KEYBOARDS.some((k) => k.group === g.id)), "no group is empty (an empty shelf is not shown)");
  const wrong = KEYBOARDS.filter((k) => { const it = D.itemById(k.id); return !it || it.slot !== "keyboard" || it.grade !== k.grade || D.priceOf(it) !== D.PRICES[k.grade] || !D.SOLD_GRADES.includes(it.grade) || !D.forSale(it, new Date("2026-12-06")); });
  chk(!wrong.length, "each is a Depot item of the Keyboard slot, on sale, priced by its grade", wrong.map((k) => k.id).join(", "));
  chk(KEYBOARDS.every((k) => (k.grade === "standard" ? 50 : k.grade === "rare" ? 150 : 400) === D.priceOf(D.itemById(k.id))), "Standard 50, Rare 150, Unique 400");
  chk(KEYBOARDS.every((k) => k.grade !== "revolutionary") && !KEYBOARDS.some((k) => k.season), "none is earned and none waits for a season");
  chk(D.SLOTS.some((s) => s.id === "keyboard"), "the Depot has a Keyboard slot");
  const owned = KEYBOARDS.map((k) => k.id);
  chk(D.cleanWorn(owned, owned).length === 0, "a keyboard is never worn: cleanWorn leaves every one out");
  chk(D.tryOn([], owned[0], owned).worn.length === 0 && D.toggleWorn([], owned[0], owned).worn.length === 0, "trying one on or wearing one changes nothing: the body always holds the G board");
  const text = readFileSync(join(ROOT, "src/assets/js/engine/keyboard-catalog.js"), "utf8") + JSON.stringify(KEYBOARDS);
  chk(!/keyworks|basecamp|canopy|maker|partner/i.test(text), "no partner keyboard, maker or definition is in the catalog");
  const slungUsers = [];
  const walk = (dir) => { for (const f of readdirSync(join(ROOT, dir), { withFileTypes: true })) { const p = `${dir}/${f.name}`; if (f.isDirectory()) { if (!/keyboards\/art$|node_modules/.test(p)) walk(p); } else if (/\.js$/.test(f.name) && /\bslung\(/.test(readFileSync(join(ROOT, p), "utf8"))) slungUsers.push(p); } };
  walk("src/assets/js");
  chk(!slungUsers.length, "nothing in the site draws a keyboard on the gorilla", slungUsers.join(", "));
}

/* ---- C. every keyboard, every layout, both themes ---- */
{
  const layouts = Object.keys(V.LAYOUT_NAME);
  chk(layouts.length === 8 && ["qwerty", "dvorak", "colemak", "colemak-dh", "workman", "azerty", "qwertz", "blank"].every((l) => layouts.includes(l)), `the drawing has the layouts the site types on (${layouts.join(", ")})`);
  const rectIn = (k, B, m) => [[k.x + k.rad, k.y + k.rad, 180, 270], [k.x + k.w - k.rad, k.y + k.rad, 270, 360], [k.x + k.w - k.rad, k.y + k.h - k.rad, 0, 90], [k.x + k.rad, k.y + k.h - k.rad, 90, 180]]
    .every(([cx, cy, a0, a1]) => [0, 0.25, 0.5, 0.75, 1].every((t) => { const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180; return KIT.insideCase(cx + k.rad * Math.cos(a), cy + k.rad * Math.sin(a), B, m); }));
  let drawn = 0;
  const fails = { empty: [], outside: [], legend: [], ids: [] };
  for (const k of KEYBOARDS) for (const th of ["light", "dark"]) for (const layout of layouts) {
    const def = { ...k.def, id: k.id };
    for (const u of [20, 8]) {
      const f = KIT.flat(def, { u, th, layout, idp: "ck" });
      const out = f.rects.filter((r) => !rectIn({ x: r.px, y: r.py, w: r.pw, h: r.ph, rad: r.rad }, f.B, 1)).length;
      if (!f.rects.length || /NaN|undefined/.test(f.svg)) fails.empty.push(`${k.id} ${th} ${layout} ${u}`);
      if (out) fails.outside.push(`${k.id} ${th} ${layout} ${u}: ${out}`);
    }
    const card = V.depotCard(def, { th, layout }), desk = V.desk(def, { th, roomPx: 800, layout }).svg, show = V.showcase(def, { th, layout }).svg;
    if (![card, desk, show].every((s) => s.length > 400 && !/NaN|undefined/.test(s))) fails.empty.push(`${k.id} ${th} ${layout} views`);
    const ids = [...card.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    if (new Set(ids).size !== ids.length) fails.ids.push(`${k.id} ${th} ${layout}`);
    const C = KIT.colorsOf(def, th);
    for (const kind of ["a", "m", "x", "s"]) if (contrast(C.legend[kind], C[kind][1]) < 3) fails.legend.push(`${k.id} ${th} ${kind}`);
    drawn++;
  }
  chk(drawn === KEYBOARDS.length * 2 * layouts.length, `every keyboard drawn in every layout and both themes (${drawn} drawings of three views each)`);
  chk(!fails.empty.length, "each draws keys, with no NaN and nothing undefined", fails.empty.slice(0, 6).join("; "));
  chk(!fails.outside.length, "every key inside its case, by a pixel, at two sizes", fails.outside.slice(0, 6).join("; "));
  chk(!fails.legend.length, "every legend reads 3 to 1 on its cap, in both themes", fails.legend.slice(0, 6).join("; "));
  chk(!fails.ids.length, "a drawing's clip and cap ids are its own, none repeated inside it", fails.ids.slice(0, 6).join("; "));
  chk(Object.keys(COLORWAYS).length >= 8, "the colorways the keycap sets use are in the site's tokens");
}

/* ---- E. the skin ---- */
{
  const SK = await import("../src/assets/js/keyboards/skin.js");
  const TOK = await import("../src/assets/js/quarters/art/art-tokens.js");
  const low = [], odd = [], fell = [];
  let n = 0;
  for (const k of KEYBOARDS) {
    const def = { ...k.def, id: k.id };
    for (const th of ["light", "dark"]) {
      const S = SK.skinFor(def, th, KIT, TOK);
      if (contrast(S.caseInk, S.case) < 4.5) low.push(`${k.id} ${th} case`);
      for (const kind of ["a", "m", "x", "s"]) {
        const c = S.caps[kind];
        if (contrast(c.ink, c.cap) < 4.5) low.push(`${k.id} ${th} ${kind}`);
        if (c.fingerBase) for (const f of SK.FINGER_TINTS) { if (contrast(c.fingerInk, SK.mixOklab(f, c.fingerBase, 22)) < 4.5) low.push(`${k.id} ${th} ${kind} ${f}`); }
        else fell.push(`${k.id} ${th} ${kind}`);
        n++;
      }
    }
    const vars = SK.skinVars(def, KIT, TOK);
    for (const [name, v] of Object.entries(vars)) if (!/^--kbs-[a-z-]+$/.test(name) || !/^[#a-zA-Z0-9(),. -]+$/.test(v)) odd.push(`${k.id} ${name}`);
  }
  chk(n === KEYBOARDS.length * 8, `every kind of key of every keyboard has a skin in both themes (${n})`);
  chk(!low.length, "every legend reads 4.5 to 1 on its cap, on the case, and on the cap with each finger tint in it, in both themes", low.slice(0, 6).join("; "));
  chk(!odd.length, "a skin is custom properties of plain color words, which the first paint may put on the keyboard's box", odd.slice(0, 6).join("; "));
  console.log(`     ${fell.length} of ${n} caps keep the plain cap for the finger colors, where no legend reads on the cap and every tint`);
  const none = SK.skinNow({ preferences: {} });
  chk(none === null && SK.wantsPlain({ preferences: { plainKeyboard: true } }) && !SK.wantsPlain({ preferences: {} }), "with no keyboard on the desk there is no skin, and Use the plain keyboard asks for none");
}

/* ---- D. the art's own checks ---- */
{
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    const r = await runKeyboardChecks(page, { edgeContrast });
    const n = (a) => `${a.filter((x) => x.pass).length} of ${a.length}`;
    console.log(`     corners ${n(r.corners)}; legends ${n(r.legends)}; fingers ${n(r.fingers)}; budgets ${n(r.budgets)}; edge ${n(r.edges)}; partners ${n(r.partners)}; glyphs ${n(r.glyphs)}; hands ${n(r.hands)}; desk ${n(r.desk)}`);
    chk(r.corners.length > 1000 && r.desk.length > 0, "the art's checks ran in full", `corners ${r.corners.length}, desk ${r.desk.length}`);
    chk(r.pass, "art/keyboards/check.mjs passes: corners, legends, fingers, budgets, edge, partners, glyphs, hands and the desk", r.fails.slice(0, 8).map((x) => JSON.stringify(x)).join("\n       "));
  } finally { await browser.close(); }
}

/* ---- E. keyboards made with partners (release 307, WQ8) ---- */
{
  /* Only the made-up maker of art/keyboards/partners is used here. */
  const P = await import("../src/assets/js/engine/partner-keyboards.js");
  const dir = join(ROOT, "art/keyboards/partners");
  const defs = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
  const basecamp = defs.find((d) => d.id === "example-keyworks-basecamp");
  chk(!!basecamp && D.itemById(basecamp.id) === null, "with no list from the service, a partner keyboard is no item: nothing is sold, shown or counted");
  P.setPartnerKeyboards([{ ...basecamp }]);
  const it = D.itemById(basecamp.id);
  chk(!!it && it.slot === "keyboard" && it.partner && it.maker === "Example Keyworks", "a partner keyboard is a Depot item of the Keyboard slot, with its maker");
  chk(D.priceOf(it) === 150 && D.refundOf(it) === 75, "it is priced by its grade (Rare 150) and sells back at half (75)");
  chk(D.forSale(it, new Date("2027-01-05T12:00:00Z")) && !D.forSale(it, new Date("2026-12-01T12:00:00Z")), "it is sold only inside its sale's dates");
  chk(!D.ITEMS.some((x) => x.id === basecamp.id) && D.catalogNow().every((x) => x.id !== basecamp.id), "the site's own catalog never holds it");
  P.setPartnerKeyboards([{ ...basecamp, retired: true }]);
  chk(D.itemById(basecamp.id) && !D.forSale(D.itemById(basecamp.id), new Date("2027-06-01T12:00:00Z")), "retired, it is no longer sold, and is still an item, so whoever has it keeps it");
  const def = P.partnerDef(basecamp.id);
  chk(def && def.retired === true, "a retired keyboard's definition is kept, marked retired, so it can still be drawn");
  const desk = V.desk({ ...def }, { th: "light", roomPx: 800, layout: "qwerty" });
  chk(desk && desk.svg.length > 400 && !/NaN|undefined/.test(desk.svg), "a retired keyboard still draws on the desk");
  chk(def && def.plate && def.plate.text === "Example Keyworks", "its definition carries the maker's plate as the drawing takes it");
  let drawn = 0;
  for (const th of ["light", "dark"]) for (const view of [V.depotCard, V.showcase]) {
    const svg = view === V.depotCard ? V.depotCard(def, { th, layout: "qwerty", width: 300 }) : V.showcase(def, { th, layout: "qwerty" }).svg;
    if (svg.length > 400 && !/NaN|undefined/.test(svg)) drawn++;
  }
  chk(drawn === 4, "its definition draws on a card and on its stand, in both themes, from the same art code");
  P.setPartnerKeyboards([]);
  chk(D.itemById(basecamp.id) === null, "an empty or failed list leaves nothing behind");
}

console.log(`\ncheck-keyboards: ${count - bad} of ${count} checks passed`);
process.exit(bad ? 1 : 0);
