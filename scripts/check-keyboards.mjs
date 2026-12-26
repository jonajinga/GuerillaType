/* check-keyboards: the keyboards on sale (release 303, WQ6;
   plans/keyboards.md, plans/wave-quarters.md), drawn in every layout the
   site offers and both themes, inside their case.

   Node, no build or server (it opens Chromium only to measure the edge of
   a drawing):
     A. The site's copy is the art's own: src/assets/js/keyboards/art and
        engine/keyboard-catalog.js are what scripts/keyboards-art.mjs
        writes from art/keyboards (the same check quarters-art has).
     B. The keyboards on sale: 43, from art/keyboards/items.mjs (the seven
        boards, the twenty-four add-ons and, from release K5 and K6, the twelve parts
        that are only parts; the six pairs of hands have no place on a desk
        and wait), each a Depot item of the Keyboard slot,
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

     F. The parts (release K5; keyboards/parts.js, plans/keyboards.md,
        "Coins"): the keycap sets, cases, artisan keys, cables and wrist
        rests are the parts, and the forms are not; the new profiles
        (Sculpted and Round, Rare 150), voices (Deep, Quiet and Typewriter,
        Rare 150) and desk mats (olive, navy, sand, and charcoal, Standard
        50) are Depot items that sell back at half; a build wears a part
        only while it is owned, one of each kind, and one sold or traded
        away reads as the site's own without its id being taken out; each
        new part draws as its own picture in both themes.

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
  const source = [...I.FORM_ITEMS, ...I.ADDON_ITEMS, ...I.PART_ITEMS, ...I.UNIQUE_ITEMS, ...I.EARNED_ITEMS];
  chk(KEYBOARDS.length === 49 && KEYBOARDS.length === source.length, `49 keyboards, the boards, add-ons, parts, three Unique keyboards and three earned things of art/keyboards/items.mjs (${KEYBOARDS.length})`);
  chk(new Set(KEYBOARDS.map((k) => k.id)).size === KEYBOARDS.length, "every keyboard has an id of its own");
  chk(KEYBOARDS.every((k) => !/^hands-/.test(k.id)) && I.HAND_DEPOT.length === 6, "the six pairs of hands are not sold: a desk has no place for them");
  const groups = new Set(KEYBOARD_GROUPS.map((g) => g.id));
  chk(KEYBOARDS.every((k) => groups.has(k.group)), "every keyboard is in one of the ten groups", KEYBOARDS.filter((k) => !groups.has(k.group)).map((k) => k.id).join(", "));
  chk(KEYBOARD_GROUPS.every((g) => KEYBOARDS.some((k) => k.group === g.id)), "no group is empty (an empty shelf is not shown)");
  const sold = KEYBOARDS.filter((k) => k.grade !== "revolutionary"), earned = KEYBOARDS.filter((k) => k.grade === "revolutionary");
  const wrong = sold.filter((k) => { const it = D.itemById(k.id); return !it || it.slot !== "keyboard" || it.grade !== k.grade || D.priceOf(it) !== D.PRICES[k.grade] || !D.SOLD_GRADES.includes(it.grade) || !D.forSale(it, new Date("2026-12-06")); });
  chk(!wrong.length, "each one sold is a Shop item of the Keyboard slot, on sale, priced by its grade", wrong.map((k) => k.id).join(", "));
  chk(sold.every((k) => (k.grade === "standard" ? 50 : k.grade === "rare" ? 150 : 400) === D.priceOf(D.itemById(k.id))), "Standard 50, Rare 150, Unique 400");
  /* release K8: three things are earned, never sold, each by an achievement the site has */
  const ACH = await import("../src/assets/js/engine/achievement-ids.js");
  chk(earned.map((k) => k.id).join() === "keyboard-caps-gold,keyboard-streak-100,keyboard-lights-afterglow" && earned.every((k) => { const it = D.itemById(k.id); return it && it.slot === "keyboard" && it.grade === "revolutionary" && D.priceOf(it) === null && !D.forSale(it, new Date("2026-12-06")) && D.FEATS[k.id] && D.FEATS[k.id].how && !k.season; }), "three things are earned and never sold: gold keycaps, the hundred-day board and the afterglow light, each with a feat");
  chk(!KEYBOARDS.some((k) => k.season), "none waits for a season");
  const badge = (id) => ({ achievements: [id] });
  chk(D.FEATS["keyboard-caps-gold"].test(badge("lesson-500")) && !D.FEATS["keyboard-caps-gold"].test({}) && D.FEATS["keyboard-streak-100"].test(badge("streak-100")) && !D.FEATS["keyboard-streak-100"].test(badge("streak-60")) && D.FEATS["keyboard-lights-afterglow"].test(badge("clean-80-100")) && !D.FEATS["keyboard-lights-afterglow"].test(badge("clean-60-100")), "gold caps come with lesson-500, the board with streak-100 and the afterglow with clean-80-100, and not with the next one down");
  chk(["lesson-500", "streak-100", "clean-80-100"].every((id) => ACH.ACHIEVEMENT_IDS.includes(id)), "the three achievements exist (no new achievement is added)");
  chk(D.ownedIds(badge("lesson-500")).includes("keyboard-caps-gold") && !D.ownedIds({}).includes("keyboard-caps-gold") && D.owns(badge("streak-100"), "keyboard-streak-100"), "earning the achievement is owning the thing, and nothing else is");
  chk(D.sellable(badge("lesson-500"), "keyboard-caps-gold").ok === false && D.sellable(badge("lesson-500"), "keyboard-caps-gold").reason === "earned", "an earned keyboard thing is never sold back");
  chk(D.SLOTS.some((s) => s.id === "keyboard"), "the Shop has a Keyboard slot");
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
  chk(!!it && it.slot === "keyboard" && it.partner && it.maker === "Example Keyworks", "a partner keyboard is a Shop item of the Keyboard slot, with its maker");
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

/* ---- F. the parts (release K5) ---- */
{
  const P = await import("../src/assets/js/keyboards/parts.js");
  const B = await import("../src/assets/js/keyboards/build.js");
  const kinds = {};
  for (const p of P.PARTS) (kinds[p.kind] ||= []).push(p.id);
  chk(P.PART_KINDS.every((k) => kinds[k] && kinds[k].length) && Object.keys(kinds).length === 9 && kinds.lights && kinds.lights.length === 4, "there are nine kinds of part (eight rows in the Parts list, and the lights, chosen as a mode), each with something in it", JSON.stringify(Object.keys(kinds)));
  chk(P.PARTS.length === 38 && KEYBOARDS.filter((k) => k.group === "boards").every((k) => !P.partOf(k.id)), "38 parts (the 24 add-ons that are parts, the twelve new ones, and the two earned: gold keycaps and the afterglow), and a form is a whole keyboard, never a part", String(P.PARTS.length));
  const fresh = (kind) => KEYBOARDS.filter((k) => k.grade !== "revolutionary" && ({ profiles: "profile", voices: "voice", mats: "mat", lights: "lights" })[k.group] === kind);
  const price = (list) => list.every((k) => D.priceOf(D.itemById(k.id)) === (k.grade === "rare" ? 150 : 50));
  chk(fresh("profile").length === 2 && fresh("profile").every((k) => k.grade === "rare") && price(fresh("profile")) && ["sculpted", "round"].every((p) => fresh("profile").some((k) => k.def.profile === p)), "profiles: Sculpted and Round, Rare, 150 (Low is the free default)");
  chk(fresh("voice").length === 3 && fresh("voice").every((k) => k.grade === "rare") && price(fresh("voice")) && ["deep", "quiet", "typewriter"].every((v) => fresh("voice").some((k) => k.def.voice === v)), "voices: Deep, Quiet and Typewriter, Rare, 150");
  chk(fresh("lights").length === 3 && fresh("lights").every((k) => k.grade === "rare") && price(fresh("lights")) && ["ripple", "wave", "cycle"].every((m) => fresh("lights").some((k) => k.def.lights.mode === m && k.id === `keyboard-lights-${m}`)) && JSON.stringify(B.SOLD_LIGHTS) === '["ripple","wave","cycle"]', "lights: Ripple, Wave and Color cycle, Rare, 150, and the three the build treats as sold");
  chk(fresh("mat").length === 4 && fresh("mat").every((k) => k.grade === "standard") && price(fresh("mat")), "mats: four, Standard, 50");
  chk(KEYBOARDS.filter((k) => ["profiles", "voices", "mats", "lights"].includes(k.group) && k.grade !== "revolutionary").every((k) => D.refundOf(D.itemById(k.id)) === D.priceOf(D.itemById(k.id)) / 2), "each new part sells back at half");
  const mats = fresh("mat").map((k) => KIT.MATS[k.def.mat]);
  const lowOnBoth = mats.every((m) => ["#FFFFFF", "#111111"].every((g) => contrast(m.color, g) >= 1.2));
  chk(mats.length === 4 && lowOnBoth, "a mat's color is its own, with a rim of ink to read on light and dark paper");
  /* a build wears a part only while it is owned */
  const olive = "keyboard-caps-olive", walnut = "keyboard-case-walnut", gone = "keyboard-caps-navy";
  const build = { id: "b1", name: "Everyday", parts: [olive, walnut, gone, "keyboard-caps-retro", "nonsense"], settings: {} };
  const w = P.wornOf(build, new Set([olive, walnut]));
  chk(w.values.keycaps === "olive" && w.values.case === "walnut" && !w.ids.mat, "a build wears the parts it lists that the person owns", JSON.stringify(w));
  chk(P.wornOf(build, new Set()).ids.keycaps === undefined && Object.keys(P.wornOf(build, new Set()).ids).length === 0, "a part not owned (sold, traded away) reads as the site's own");
  chk(build.parts.includes(gone) && P.wornOf(build, new Set([gone])).values.keycaps === "navy", "its id stays in the build, so buying it again wears it again");
  let asked = 0;
  P.wornOf({ id: "b1", name: "Everyday", parts: [], settings: {} }, () => { asked++; return new Set(); });
  chk(asked === 0, "a build that lists no part never asks what the person owns");
  let kb = P.withPart(null, "b1", "keycaps", olive);
  kb = P.withPart(kb, "b1", "keycaps", "keyboard-caps-retro");
  chk(kb.builds[0].parts.join() === "keyboard-caps-retro", "wearing a set of keycaps takes the other out: one of each kind");
  kb = P.withPart(P.withPart(kb, "b1", "case", walnut), "b1", "keycaps", null);
  chk(kb.builds[0].parts.join() === walnut, "wearing the site's own takes that kind out and leaves the rest");
  chk(P.withPart(kb, "b1", "voice", walnut).builds[0].parts.join() === walnut, "an id of another kind is not worn as this one");
  const look = B.buildLook({}, { shape: "staggered", labels: "upper", keys: "full" }, undefined, { values: { profile: "round" } });
  chk(look.profile === "round" && B.buildLook({}, { shape: "staggered" }).profile === "low", "the look carries the profile, Low by default");
  /* each draws as its own picture */
  const plainDef = { form: "60", keycaps: { colorway: null } };
  const drawn = [];
  for (const th of ["light", "dark"]) {
    const base = V.depotCard({ ...plainDef }, { th, width: 140 });
    for (const k of KEYBOARDS.filter((x) => ["profiles", "voices", "mats", "lights"].includes(x.group) && x.grade !== "revolutionary")) {
      const svg = V.depotCard({ ...k.def, id: k.id }, { th, width: 140 });
      drawn.push([k.id, th, svg !== base && !/NaN|undefined/.test(svg), k.group === "voices" ? /kb-voice-mark/.test(svg) : k.group === "lights" ? /kb-lights-glow/.test(svg) : true]);
    }
  }
  chk(drawn.length === 24 && drawn.every((d) => d[2] && d[3]), "each profile, voice, light and mat draws as its own picture on a card, a voice with its sound mark and a light with its glow, in both themes", JSON.stringify(drawn.filter((d) => !d[2] || !d[3])));
  const marks = ["deep", "quiet", "typewriter"].map((v) => V.depotCard({ ...plainDef, voice: v }, { th: "light", width: 140 }));
  chk(new Set(marks).size === 3, "the three voices have three different marks");
  const glows = ["ripple", "wave", "cycle"].map((m) => V.depotCard({ ...plainDef, lights: { mode: m } }, { th: "light", width: 140 }));
  chk(new Set(glows).size === 3, "the three lights have three different glows");
  const deskMat = V.desk({ ...plainDef, mat: "navy" }, { th: "light", roomPx: 800 }).svg;
  chk(/#2F4A78/i.test(deskMat) && !/#2F4A78/i.test(V.desk({ ...plainDef }, { th: "light", roomPx: 800 }).svg), "a mat lies under the board on the desk");
}

const P0 = await import("../src/assets/js/keyboards/parts.js");
/* ---- G. Unique keyboards, and what is alive in them (release K8) ---- */
{
  const B = await import("../src/assets/js/keyboards/build.js");
  const A = await import("../src/assets/js/keyboards/alive.js");
  const SK = await import("../src/assets/js/keyboards/skin.js");
  const F = await import("../src/assets/js/viz/flash-guard.js");
  const schema = JSON.parse(readFileSync(join(ROOT, "art/keyboards/schema.json"), "utf8"));
  const uniq = KEYBOARDS.filter((k) => k.grade === "unique" && k.def.alive);
  chk(uniq.map((k) => k.def.alive).join() === "daylight,carriage,rhythm" && uniq.every((k) => k.group === "boards" && D.priceOf(D.itemById(k.id)) === 400 && D.refundOf(D.itemById(k.id)) === 200 && D.forSale(D.itemById(k.id), new Date("2026-12-06"))), "three Unique keyboards at 400 GuerillaCoin, in the Boards shelf, selling back at half: daylight, a carriage typewriter and a rhythm board");
  chk(JSON.stringify(schema.properties.alive.enum) === JSON.stringify(B.ALIVE_KINDS) && JSON.stringify(Object.keys(KIT.ALIVE)) === JSON.stringify(B.ALIVE_KINDS), "the schema, the kit and the site name the same three live elements");
  chk(uniq.every((k) => !P0.partOf(k.id)), "a Unique keyboard is a whole keyboard, never a part");
  chk(uniq.every((k) => !/\b(calm|gate|deploy|ceiling)\b/i.test(k.name + (k.note || ""))) && uniq.every((k) => /^[A-Za-z, -]+$/.test(k.name) && !/[\u2013\u2014]/.test(k.note || "")), "their names and lines are plain words, with no dash");
  /* the three draw, still, on a card, the desk and the stand, in both themes and every layout */
  const bad = [];
  let n = 0;
  for (const k of uniq) for (const th of ["light", "dark"]) for (const layout of Object.keys(V.LAYOUT_NAME)) {
    const def = { ...k.def, id: k.id }, plain = { ...def }; delete plain.alive;
    const card = V.depotCard(def, { th, layout, width: 300 }), desk = V.desk(def, { th, roomPx: 800, layout }).svg, show = V.showcase(def, { th, layout }).svg;
    const mark = new RegExp(k.def.alive === "carriage" ? "kb-carriage" : `kb-alive--${k.def.alive}`);
    n++;
    if (![card, desk, show].every((x) => !/NaN|undefined/.test(x)) || !mark.test(card) || !(k.def.alive === "carriage" ? /kb-carriage/.test(desk) && /kb-carriage/.test(show) : /ka-/.test(desk) && /ka-/.test(show)) || card === V.depotCard(plain, { th, layout, width: 300 })) bad.push(`${k.id} ${th} ${layout}`);
    const ids = [...card.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    if (new Set(ids).size !== ids.length) bad.push(`${k.id} ${th} ${layout} ids`);
  }
  chk(n === 3 * 2 * 8 && !bad.length, `each draws its live element, held still, on its card, the desk and the stand, in both themes and eight layouts (${n} drawings)`, bad.slice(0, 5).join("; "));
  const partCard = (id) => V.depotCard({ ...KEYBOARDS.find((k) => k.id === id).def, id }, { th: "light", width: 300 });
  chk(["keyboard-caps-gold", "keyboard-streak-100", "keyboard-lights-afterglow"].every((id) => !/NaN|undefined/.test(partCard(id)) && partCard(id).length > 400), "the three earned things draw on a card");
  chk(KIT.colorsOf({ form: "60", keycaps: { colorway: "gold" } }, "light").legend.a && ["light", "dark"].every((th) => { const C = KIT.colorsOf({ form: "60", keycaps: { colorway: "gold" } }, th); return ["a", "m", "x"].every((kd) => contrast(C.legend[kd], C[kd][1]) >= 4.5); }), "gold keycaps keep their legends at 4.5 to 1 in both themes");
  /* daylight: a cool dawn, a bright day, a warm dusk, a dim night; slow; never red */
  const at = (h, m = 0) => A.dayLight(new Date(2026, 11, 6, h, m));
  const dawn = at(6, 30), day = at(12), dusk = at(18, 30), night = at(2);
  chk(dawn.rgb[2] > dawn.rgb[0] + 40 && day.share === 1 && day.rgb[0] > 200 && dusk.rgb[0] > dusk.rgb[2] + 80 && night.share < 0.5 && night.rgb[2] > night.rgb[0], "daylight is a cool dawn, a bright day, a warm dusk and a dim night", JSON.stringify({ dawn, dusk }));
  let worstStep = 0, anyRed = false, over = 0;
  let prev = at(0, 0);
  for (let m = 1; m <= 24 * 60; m++) {
    const c = at(Math.floor(m / 60) % 24, m % 60), d = Math.max(...c.rgb.map((v, i) => Math.abs(v - prev.rgb[i])), Math.abs(c.share - prev.share) * 255);
    if (m < 24 * 60) worstStep = Math.max(worstStep, d);
    if (F.isSaturatedRed(c.rgb)) anyRed = true;
    if (0.45 * c.share > 0.45 + 1e-9) over++;
    prev = c;
  }
  chk(worstStep <= 14 && !anyRed && !over, `it changes at most ${worstStep.toFixed(1)} of 255 in a minute, is never a saturated red and never above 45 percent`, worstStep);
  chk(A.dayLight(new Date(2026, 11, 6, 23, 59)).share >= 0.4 && A.dayName(new Date(2026, 11, 6, 3)) === "night" && A.dayName(new Date(2026, 11, 6, 7)) === "dawn" && A.dayName(new Date(2026, 11, 6, 12)) === "day" && A.dayName(new Date(2026, 11, 6, 19)) === "dusk", "the part of the day is named for a screen reader");
  /* the carriage */
  chk(A.LINE === 52 && A.prints("KeyA") && A.prints("Space") && A.prints("Digit4") && !A.prints("Enter") && !A.prints("ShiftLeft") && !A.prints("Backspace") && !A.prints("ArrowLeft"), "the carriage steps for the keys that print, not for Shift, Backspace, Enter or the arrows, a line is 52");
  /* the rhythm */
  chk(A.beatRate(0) === 0.5 && A.beatRate(1000) === 1.5 && A.beatRate(2) <= A.beatRate(5) && A.beatRate(5) <= A.beatRate(9) && A.BEAT.max <= 1.5 && A.BEAT.max < F.MAX_FLASHES_PER_SECOND, "the beat follows the keys but is never faster than a beat and a half a second, under the three a second of the guidelines");
  /* worn by the desk */
  const id = "keyboard-alive-daylight";
  const prof = { preferences: { quarters: { places: { keyboard: id } } }, depot: { bought: { [id]: { at: "2026-11-01T00:00:00Z", price: 400 } } } };
  chk(SK.aliveOf(prof) === "daylight" && SK.aliveOf({ ...prof, preferences: { ...prof.preferences, plainKeyboard: true } }) === "" && SK.aliveOf({ preferences: {} }) === "" && SK.aliveOf({ preferences: { quarters: { places: { keyboard: id } } } }) === "", "the keyboard on the desk gives its live element, only while it is owned, and Use the plain keyboard turns it off");
  chk(["rhythm", "carriage"].every((a) => SK.aliveOf({ ...prof, preferences: { quarters: { places: { keyboard: `keyboard-alive-${a}` } } }, depot: { bought: { [`keyboard-alive-${a}`]: { at: "2026-11-01T00:00:00Z", price: 400 } } } }) === a), "each of the other two is given the same way");
  /* afterglow is a light a build wears only while it is owned */
  const r = (worn) => B.resolveBuild({}, { id: "b1", name: "Everyday", parts: [], settings: { light: { mode: "afterglow" } } }, worn).light.mode;
  chk(r({ values: { lights: "afterglow" } }) === "afterglow" && r({ values: {} }) === "steady" && B.EARNED_LIGHTS.join() === "afterglow" && B.PART_LIGHTS.join() === "ripple,wave,cycle,afterglow" && !B.CALM_LIGHTS.includes("afterglow") && B.GLOW_LIGHTS.includes("afterglow"), "Afterglow is worn only while it is owned, is a glow light, and rests in Calm");
}

/* ---- H. a partner keyboard as a whole build (release K9) ---- */
{
  /* Only the made-up maker of art/keyboards/partners is used here. */
  const PK = await import("../src/assets/js/engine/partner-keyboards.js");
  const B = await import("../src/assets/js/keyboards/build.js");
  const DB = await import("../src/assets/js/keyboards/desk-build.js");
  const VO = await import("../src/assets/js/keyboards/voice.js");
  const KB = await import("../art/keyboards/build.mjs");
  const dir = join(ROOT, "art/keyboards/partners");
  const defs = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
  const basecamp = defs.find((d) => d.id === "example-keyworks-basecamp");
  const schema = JSON.parse(readFileSync(join(ROOT, "art/keyboards/schema.json"), "utf8")), SP = schema.properties;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* the schema names only values the site has */
  chk(same(SP.lights.properties.color.enum, B.LIGHT_COLORS) && same(SP.lights.properties.color2.enum, B.LIGHT_COLORS) && same(SP.case.properties.glow.enum, B.LIGHT_COLORS) && same(SP.lights.properties.brightness.enum, B.BRIGHTNESS) && same(SP.lights.properties.speed.enum, B.SPEEDS), "the schema's light colors, underglow colors, brightness and speeds are the site's own lists");
  chk(same(SP.legend.properties.size.enum, B.LEGEND_SIZES) && same(SP.legend.properties.position.enum, B.LEGEND_POSITIONS) && same(SP.lights.properties.mode.enum, B.PART_LIGHTS) && same(SP.voice.enum, DB.DESK_VOICES) && same(SP.profile.enum, ["low", ...P0.PARTS.filter((p) => p.kind === "profile").map((p) => p.value)]), "its legend sizes and positions, light modes, voices and profiles are the site's own lists");
  chk(!!basecamp && basecamp.voice === "deep" && basecamp.lights && basecamp.lights.mode === "ripple" && KB.validate(basecamp).ok && defs.every((d) => KB.validate(d).ok), "the made-up maker's keyboards carry a whole build and pass the schema's rules");
  const bad1 = [{ ...basecamp, voice: "thunder" }, { ...basecamp, lights: { mode: "strobe" } }, { ...basecamp, lights: { mode: "ripple", color: "#FF0000" } }, { ...basecamp, lights: { mode: "ripple", speed: "frantic" } }, { ...basecamp, case: { ...basecamp.case, glow: "pink" } }, { ...basecamp, legend: { size: "huge" } }];
  chk(bad1.every((d) => !KB.validate(d).ok), "an unknown voice, light, color, speed, underglow or legend is refused by the builder's rules");
  /* the desk lends the build */
  PK.setPartnerKeyboards([{ ...basecamp, case: { ...basecamp.case, glow: "green" }, legend: { font: "Inter 600", size: "large", position: "front", shifted: true }, lights: { mode: "wave", color: "blue", color2: "violet", brightness: "dim", speed: "slow" } }]);
  const id = basecamp.id;
  const prof = (over = {}, owns = true) => ({ preferences: { quarters: { places: { keyboard: id } }, ...over }, depot: { bought: owns ? { [id]: { at: "2026-11-01T00:00:00Z", price: 150 } } : {} } });
  /* the board of the active build, read through from the old place (section J) */
  const lentOf = (p) => P0.wornFor(p).desk;
  const lent = lentOf(prof());
  chk(lent && lent.id === id && lent.voice === "deep" && lent.lights.mode === "wave" && lent.lights.color === "blue" && lent.lights.color2 === "violet" && lent.lights.brightness === "dim" && lent.lights.speed === "slow" && lent.underglow === "green" && lent.legend.size === "large" && lent.legend.shifted === true, "a partner keyboard lends the build it is the board of its voice, lights, underglow and legends", JSON.stringify(lent));
  chk(lentOf(prof({}, false)) === null && lentOf({ preferences: {} }) === null && lentOf(prof({ plainKeyboard: true })) === null, "it lends nothing when the person does not own it, has another board, or uses the plain keyboard");
  chk(lentOf({ preferences: { quarters: { places: { keyboard: "keyboard-alive-daylight" } } }, depot: { bought: { "keyboard-alive-daylight": { at: "2026-11-01T00:00:00Z", price: 400 } } } }) === null, "a keyboard of the site's own lends no voice or lights");
  const worn = (values = {}, ids = {}) => ({ values, ids, desk: lent });
  const unset = { id: "b1", name: "Everyday", parts: [], settings: {} };
  const rb = (build, w) => B.resolveBuild({}, build, w);
  let r = rb(unset, worn());
  chk(r.light.mode === "wave" && r.light.fromDesk && !r.light.modeSet && r.light.color === "blue" && r.light.color2 === "violet" && r.light.brightness === "dim" && r.light.speed === "slow" && r.underglow === "green" && r.legend.size === "large" && r.legend.position === "front" && r.legend.shifted === true, "a build that leaves its lights unset plays the desk keyboard's, with its colors, brightness and speed", JSON.stringify(r.light));
  chk(B.SOLD_LIGHTS.includes(r.light.mode) && !worn().values.lights, "a sold light that the keyboard names plays without the light being bought");
  r = rb({ ...unset, settings: { light: { mode: "heat", color: "amber" }, underglow: "violet", legend: { size: "small" } } }, worn());
  chk(r.light.mode === "heat" && !r.light.fromDesk && r.light.color === "amber" && r.light.speed === "slow" && r.underglow === "violet" && r.legend.size === "small" && r.legend.position === "front", "what a build sets, the build wins; what it leaves unset follows the desk", JSON.stringify([r.light, r.underglow, r.legend]));
  r = rb({ ...unset, settings: { light: { mode: "ripple" } } }, worn());
  chk(r.light.mode === "steady", "a sold light the build itself names, and does not own, still rests on Steady");
  r = rb(unset, { values: {}, ids: {}, desk: { ...lent, lights: { mode: "afterglow" } } });
  chk(r.light.mode === "steady", "Afterglow, which is earned, is never given by a keyboard");
  chk(rb(unset, { values: {}, ids: {} }).light.mode === "next" && rb(unset).light.mode === "next" && rb(unset).underglow === "", "with no keyboard of a partner on the desk, nothing changes");
  r = rb({ ...unset, settings: { light: { mode: "off" } } }, worn());
  chk(r.light.mode === "off", "a build that chose no lights keeps none");
  /* the voice */
  const voiced = (p, build) => VO.voiceOf(p, build).tone;
  chk(voiced(prof(), unset) === "deep", "a build that wears no voice sounds the desk keyboard's voice");
  chk(voiced(prof(), { ...unset, parts: ["keyboard-voice-quiet"] }) === "deep" && voiced({ ...prof(), depot: { bought: { [id]: { at: "2026-11-01T00:00:00Z", price: 150 }, "keyboard-voice-quiet": { at: "2026-11-01T00:00:00Z", price: 150 } } } }, { ...unset, parts: ["keyboard-voice-quiet"] }) === "quiet", "a voice the build wears, and owns, wins over the desk's");
  chk(voiced(prof({ plainKeyboard: true }), unset) === "" && voiced(prof({}, false), unset) === "", "with the plain keyboard, or a keyboard not owned, the feel's own voice");
  /* the words in the workbench */
  chk(DB.lentWords(lent, {}, { ids: {} }).join() === "voice,lights,underglow,legends" && DB.lentWords(lent, { light: { mode: "heat" }, underglow: "blue" }, { ids: { voice: "keyboard-voice-quiet" } }).join() === "legends" && DB.joinWords(["voice", "lights"]) === "voice and lights" && DB.joinWords(["voice", "lights", "underglow"]) === "voice, lights, and underglow", "the workbench's line names only what the build leaves unset, with the serial comma");
  /* the lights follow every rule they already follow */
  chk(!B.CALM_LIGHTS.includes("wave") && !B.CALM_LIGHTS.includes("ripple") && !B.CALM_LIGHTS.includes("cycle"), "a partner's light rests in Calm during a run, as Wave, Ripple and Color cycle do");
  PK.setPartnerKeyboards([]);
}

/* ---- J. one keyboard: the board is part of a build (December 2026) ----
   The step from the old record, one keyboard in use for every build, kept in
   the room's record, to a board in each build. Nothing a person owns or built
   may be lost, whichever page or device they open next. */
{
  const P = P0;
  const B = await import("../src/assets/js/keyboards/build.js");
  const PB = await import("../src/assets/js/keyboards/public-build.js");
  const M = await import("../src/assets/js/sync/merge.js");
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), copy = (v) => JSON.parse(JSON.stringify(v));
  const board = "keyboard-form-75", other = "keyboard-form-split", caps = "keyboard-caps-olive", walnut = "keyboard-case-walnut", mat = "keyboard-mat-navy";
  const bought = Object.fromEntries([board, other, caps, walnut, mat].map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }]));
  const T = (n) => `2026-12-${String(n).padStart(2, "0")}T00:00:00.000Z`;
  const two = () => ({ active: "b2", builds: [{ id: "b1", name: "Everyday", parts: [caps], settings: { form: "split", feel: "clicky" } }, { id: "b2", name: "Corner desk", parts: [walnut], settings: { keycaps: "ink", light: { mode: "steady" } } }] });
  const person = (keyboard, place, at = {}) => ({ preferences: { ...(keyboard ? { keyboard } : {}), quarters: { kind: "field", places: { shelf: "shelf-bamboo", ...(place ? { keyboard: place } : {}) } } }, preferencesAt: at, depot: { bought } });
  const strip = (k) => k.builds.map((b) => ({ ...b, parts: b.parts.filter((x) => P.boardIn({ parts: [x] }) === undefined) }));

  const none = P.settledKeyboard(person(null, null));
  chk(none === null && P.settledKeyboard({}) === null && P.settledKeyboard(null) === null, "someone with no builds and no keyboard in use has nothing to settle");
  const only = P.settledKeyboard(person(null, board));
  chk(only && only.builds.length === 1 && P.boardIn(only.builds[0]) === board && P.wornFor(person(null, board)).ids.board === board, "a keyboard in use with no builds is the board of the one build");
  const p2 = person(two(), board), frozen = JSON.stringify(p2), s1 = P.settledKeyboard(p2);
  chk(s1.active === "b2" && s1.builds.every((b) => P.boardIn(b) === board) && same(strip(s1), two().builds), "the keyboard in use becomes the board of every build, and each build keeps its name, its parts, its choices and its place", JSON.stringify(s1));
  chk(JSON.stringify(p2) === frozen, "the step itself writes nothing and stamps nothing, so a page that has only looked can never win over builds made on another device");
  const kept = copy(p2); kept.preferences.keyboard = s1; P.mirrorBoard(kept.preferences);
  chk(same(P.settledKeyboard(kept), s1) && same(P.settledKeyboard({ ...kept, preferences: { ...kept.preferences, keyboard: P.settledKeyboard(kept) } }), s1), "run twice, or on what it gave, it gives the same");
  chk(kept.preferences.quarters.places.keyboard === board && kept.preferences.quarters.places.shelf === "shelf-bamboo" && kept.preferences.quarters.kind === "field", "the rest of the room's record is untouched");
  chk(s1.builds[1].name === "Corner desk" && !B.BUILD_NAMES.includes("Corner desk") && B.isBuildName("Corner desk") && B.isBuildName("Back porch") && !B.isBuildName("My board"), "a build whose name is no longer offered keeps it");

  /* a part that was put where a keyboard goes, while parts offered it */
  const mis = P.settledKeyboard(person(two(), mat));
  chk(mis.builds.every((b) => b.parts.includes(mat) && P.boardIn(b) === undefined), "a part put in the keyboard's place is that part, fitted");
  const misCaps = P.settledKeyboard(person(two(), "keyboard-caps-navy"));
  chk(same(misCaps.builds, two().builds), "and not where the build has one of its kind, or chose ink and paper");

  /* a board not owned any more */
  const poor = { ...person(P.withBoard(two(), "b2", other), null), depot: { bought: {} } };
  chk(P.wornFor(poor).ids.board === undefined && P.boardIn(P.settledKeyboard(poor).builds[1]) === other && P.wornFor({ ...poor, depot: { bought } }).ids.board === other, "a board sold or traded away reads as the plain one, and its id stays, so having it again brings it back");

  /* an old tab, or a device not yet updated, open at the same time: it knows builds and the place, not boards */
  const now = copy(kept); now.preferences.keyboard = P.withBoard(s1, "b2", other); P.mirrorBoard(now.preferences);
  now.preferencesAt = { "keyboard.builds": T(10), "keyboard.active": T(10), "quarters.places.keyboard": T(10) };
  chk(now.preferences.quarters.places.keyboard === other, "a board chosen here is copied to the old place, so an old page shows the same keyboard");
  const oldLight = copy(now); oldLight.preferences.keyboard = B.withSetting(oldLight.preferences.keyboard, "b2", { light: { mode: "trail" } }); oldLight.preferencesAt["keyboard.builds"] = T(11);
  chk(P.wornFor(oldLight).ids.board === other && P.settledKeyboard(oldLight).builds[0].parts.includes(board), "an old page that changes a build's light keeps every board, as it keeps any id it does not know");
  const oldPick = copy(now); oldPick.preferences.quarters.places.keyboard = board; oldPick.preferencesAt["quarters.places.keyboard"] = T(12);
  const op = P.settledKeyboard(oldPick);
  chk(P.boardIn(op.builds[1]) === board && P.boardIn(op.builds[0]) === board && op.builds.length === 2 && same(strip(op), two().builds), "an old page that then chooses another keyboard is followed, on the build in use alone");
  const oldStop = copy(now); delete oldStop.preferences.quarters.places.keyboard; oldStop.preferencesAt["quarters.places.keyboard"] = T(12);
  chk(P.boardIn(P.settledKeyboard(oldStop).builds[1]) === "" && P.boardIn(P.settledKeyboard(oldStop).builds[0]) === board, "one that stops using it is followed too");
  const stale = copy(now); stale.preferences.quarters.places.keyboard = board; stale.preferencesAt["quarters.places.keyboard"] = T(9);
  chk(P.boardIn(P.settledKeyboard(stale).builds[1]) === other, "an older choice in the old place does not undo a newer board");

  /* two devices: one updated and only looking, one with builds made since */
  const lookAt = person(null, board, { "quarters.places.keyboard": T(5) }), made = person(two(), board, { "keyboard.builds": T(6), "keyboard.active": T(6), "quarters.places.keyboard": T(5) });
  P.settledKeyboard(lookAt);
  const fold = M.lwwFields(copy(lookAt.preferences), copy(made.preferences), lookAt.preferencesAt, made.preferencesAt, [], ["quarters"]);
  const met = { preferences: fold.values, preferencesAt: fold.ts, depot: { bought } };
  chk(same(strip(P.settledKeyboard(met)), two().builds) && P.wornFor(met).ids.board === board, "after the two meet, the builds are the ones made, each on the board", JSON.stringify(met.preferences.keyboard || Object.keys(fold)));

  /* what the public page is sent */
  const pub = PB.publicBuildOf(P.settledKeyboard(p2), new Set(Object.keys(bought)), P.pieceOf);
  chk(pub && pub.name === "Corner desk" && pub.parts.includes(board) && pub.parts.includes(walnut) && same(PB.cleanPublicBuild(pub, P.pieceOf), pub), "the public build carries its board among its parts", JSON.stringify(pub));
  const onlyPub = PB.publicBuildOf(P.settledKeyboard(person(null, board)), new Set([board]), P.pieceOf);
  chk(onlyPub && same(onlyPub.parts, [board]) && PB.publicBuildOf(P.settledKeyboard(person(null, null)), new Set(), P.pieceOf) === null, "someone with a keyboard and no builds shows it, and someone with neither shows none");
  chk(PB.cleanPublicBuild({ name: "Everyday", settings: {}, parts: [board, other, caps] }, P.pieceOf).parts.join() === `${board},${caps}`, "one board to a build");
}

/* ---- K. every form, in every layout (December 2026) ----
   A board draws its own form wherever it shows (viz/board-forms.js), and
   every layout the site offers must show rightly on it: each key that types
   a character is there once, with that layout's characters, no key lies on
   another, and each is inside a case. */
{
  const F = await import("../src/assets/js/viz/board-forms.js");
  const G = await import("../src/assets/js/viz/keyboard-geometry.js");
  const { LAYOUT_LIST } = await import("../src/assets/js/engine/layouts.js");
  const PK = await import("../src/assets/js/keyboards/parts.js");
  const layouts = LAYOUT_LIST.map((l) => l.id || l).filter((l) => l !== "numpad");
  const missing = [], over = [], out = [];
  let pairs = 0;
  for (const form of F.BOARD_FORMS) for (const layout of layouts) {
    pairs++;
    const site = G.keyboardCaps(layout, { shape: F.shapeOfForm(form), labels: "lower", keys: "full" });
    const b = F.boardCaps(form, layout), at = `${form} ${layout}`;
    for (const c of site.caps.filter((x) => x.kind === "char")) {
      const got = b.caps.filter((x) => x.kind === "char" && x.code === c.code && x.base === c.base && x.shift === c.shift);
      if (got.length !== 1) missing.push(`${at} ${c.code} ${got.length}`);
    }
    const E = 1e-6, cases = F.casesOf(form, b);
    b.caps.forEach((a, i) => {
      if (!cases.some((c) => a.x >= c.x - E && a.y >= c.y - E && a.x + a.w <= c.x + c.w + E && a.y + a.h <= c.y + c.h + E)) out.push(`${at} ${a.id}`);
      for (const z of b.caps.slice(i + 1)) if (!a.notch && !z.notch && a.x + a.w > z.x + E && z.x + z.w > a.x + E && a.y + a.h > z.y + E && z.y + z.h > a.y + E) over.push(`${at} ${a.id}/${z.id}`);
    });
    if (!b.caps.some((c) => c.kind === "space")) missing.push(`${at} space`);
  }
  chk(pairs === 7 * layouts.length && layouts.length > 50 && !missing.length, `each of the seven forms has every key of all ${layouts.length} layouts once, with that layout's characters`, missing.slice(0, 5).join("; "));
  chk(!over.length, "no key lies on another", over.slice(0, 5).join("; "));
  chk(!out.length, "every key is inside a case", out.slice(0, 5).join("; "));
  chk(F.casesOf("split", F.boardCaps("split", "qwerty")).length === 2, "a split board has a case for each hand");
  const formless = PK.BOARDS.filter((b) => !F.BOARD_FORMS.includes(PK.formOf(b.id)));
  chk(PK.BOARDS.length > 0 && !formless.length, `each of the ${PK.BOARDS.length} whole keyboards has one of the seven forms`, formless.map((b) => b.id).join());
}

/* ---- I. the account service bundles no browser code (after release 327) ----
   The account service imports some of the site's own modules (the catalog,
   the parts, a public build). Its bundler follows every import, an import
   made on demand included, so a path from one of those into the browser's
   network code (net/) broke its build after K9. Walk every site module it
   reaches and fail on net/ or on a file that is not there. */
{
  const { resolve: rs, relative: rel } = await import("node:path");
  const IMP = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm;
  const tsFiles = [];
  const walkTs = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walkTs(p); else if (/\.ts$/.test(f.name)) tsFiles.push(p); } };
  walkTs(join(ROOT, "workers/api/src"));
  const seen = new Map(), queue = [];
  for (const f of tsFiles) for (const m of readFileSync(f, "utf8").matchAll(IMP)) { const t = rs(dirname(f), m[1]); if (t.startsWith(join(ROOT, "src/"))) { if (!seen.has(t)) { seen.set(t, f); queue.push(t); } } }
  const bad = [];
  while (queue.length) {
    const f = queue.shift();
    if (!existsSync(f)) { bad.push(`${rel(ROOT, f)} (not there, from ${rel(ROOT, seen.get(f))})`); continue; }
    if (f.includes("/src/assets/js/net/")) { bad.push(`${rel(ROOT, f)} (from ${rel(ROOT, seen.get(f))})`); continue; }
    if (!/\.(js|mjs)$/.test(f)) continue;
    for (const m of readFileSync(f, "utf8").matchAll(IMP)) { if (!m[1].startsWith(".")) continue; const t = rs(dirname(f), m[1]); if (!seen.has(t)) { seen.set(t, f); queue.push(t); } }
  }
  chk(seen.size > 20 && !bad.length, `the account service reaches ${seen.size} of the site's modules, none of them network code and none missing`, bad.slice(0, 5).join("; "));
}

console.log(`\ncheck-keyboards: ${count - bad} of ${count} checks passed`);
process.exit(bad ? 1 : 0);
