#!/usr/bin/env node
/* check-dye: a color on a part (plans/avatar-engine.md, section 8;
   lib/og/dye.js).

     1. The list of colors is its sources: the free bandanas, the solid
        bandanas sold, and the twelve of the shelf, each with what gives it.
     2. The parts that take color are the ones whose drawing names its
        cloth, and every tone named is in the drawing.
     3. A color moves the cloth and nothing else, in every color, and the
        cloth keeps its shade and its light.
     4. The one call draws it: the bandana, a hat's cloth, a scarf; and a
        reader that does not know the entry draws the part's own color.
     5. A list keeps one color for each part, only where the part is
        there, and only a color that is free or held.
     6. The look carries it, and the picture at its address reads it
        without asking for a file.

     npm run dye             (Node alone) */
import { DYES, DYE_SOURCES, DYE_PARTS, TAKES, dyeId, dyeOf, dyePart, dyesIn, cleanDyes, wornWithDyes, dyed, toneOf, lineOf, thingsWorn, CLOTH_OWN } from "../lib/og/dye.js";
import { BANDANAS } from "../lib/og/picture.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { drawLook, lookId, parseLook } from "../lib/og/look.js";
import { lum } from "../lib/og/palette.js";
import { itemFile, pictureParts, pictureAnswer } from "../lib/og/u-picture.js";
import { ITEMS, itemById, cleanWorn, cleanKits, priceOf, NOT_WORN } from "../src/assets/js/engine/depot.js";
import { COLORS, SOLIDS } from "../art/depot/draw.mjs";
import { CLOTH, TRIM, DYE_ENGINE_JS, dyeEngineSource } from "./depot-art.mjs";
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const rows = Object.values(DYES);
/* A drawing with its inner ids numbered by where they first stand
   (as scripts/check-art-pins.mjs settles them), so that two drawings of
   one look read the same. */
function settled(svg) {
  const seen = new Map();
  for (const m of svg.matchAll(/\bid="([^"]+)"/g)) if (!seen.has(m[1])) seen.set(m[1], `i${seen.size}`);
  if (!seen.size) return svg;
  const ids = [...seen.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return svg.replace(new RegExp(`(\\bid="|url\\(#|href="#)(${ids.join("|")})(?=["')])`, "g"), (_, pre, id) => pre + seen.get(id));
}
const artOf = (id) => DEPOT_ART[id];
const PIC = "m:head:grin:teal:chimpanzee";
const draw = (worn, size = 64, of = artOf) => settled(drawLook(of, { pic: PIC, worn }, { size, seed: "d" }).svg);
const hexes = (s) => [...new Set(String(s).match(/#[0-9A-Fa-f]{6}\b/g) || [])].map((h) => h.toUpperCase());

console.log("check-dye: a color on a part\n");
console.log("1. The colors, and what gives each");
{
  const free = BANDANAS.filter((b) => b.color);
  chk(same(rows.filter((r) => !r.from).map((r) => [r.id, r.color]), free.map((b) => [b.id, b.color])), `the ${free.length} free colors are the picture's own bandanas, and nothing gives them`);
  chk(same(rows.filter((r) => r.from.startsWith("band-")).map((r) => [r.from, r.color]), SOLIDS.map((x) => [`band-${x.id}`, x.color])) && SOLIDS.every((x) => { const it = itemById(`band-${x.id}`); return it && it.slot === "bandana"; }), `each of the ${SOLIDS.length} solid bandanas sold gives its own color`);
  chk(same(rows.filter((r) => r.from.startsWith("color-")).map((r) => [r.id, r.from, r.color]), COLORS.map((c) => [c.id, `color-${c.id}`, c.color])) && COLORS.every((c) => c.line === lineOf(c.color)), `each of the ${COLORS.length} colors of the shelf is given by its own item`);
  chk(readFileSync(DYE_ENGINE_JS, "utf8") === dyeEngineSource(), "the engine's copy, for the pages' modules that the Node gates load, is lib/og/dye.js word for word (node scripts/depot-art.mjs writes it)");
  chk(new Set(rows.map((r) => r.id)).size === rows.length && new Set(rows.map((r) => r.color)).size === rows.length && rows.every((r) => /^[a-z][a-z-]{1,24}$/.test(r.id)) && same(DYE_SOURCES, rows.map((r) => r.from).filter(Boolean)), `${rows.length} colors, each with an id and a color of its own`);
  {
    const { DYE } = await import("../art/shop/picture.mjs");
    const sold = ITEMS.filter((it) => it.slot === "color");
    chk(same(sold.map((it) => [it.id, it.name, it.color]), COLORS.map((c) => [`color-${c.id}`, c.name, c.color])) && sold.every((it) => it.grade === "standard" && it.season === null && priceOf(it) === 50 && NOT_WORN.includes(it.slot) && cleanWorn([it.id], [it.id]).length === 0) && same(Object.entries(DYE), COLORS.map((c) => [`color-${c.id}`, c.color])), `each of the ${COLORS.length} is an item of the Shop: Standard, 50 GuerillaCoin, sold the year round, held and never worn, with a bottle of its own color for a portrait`);
  }
  chk(!ITEMS.some((it) => it.id.startsWith("dye-")) && rows.every((r) => DYE_PARTS.every((p) => { const d = dyeOf(dyeId(p, r.id)); return d && d.part === p && d.color === r.id; })) && [null, 7, "dye-tail-red", "dye-head-", "dye-head-RED", "head-cap", "dye-head-red-"].every((x) => !dyeOf(x) || !DYES[dyeOf(x).color]), "an entry names a part and a color, and no item of the Shop has such an id");
}

console.log("\n2. The parts that take color");
{
  const withCloth = Object.keys(DEPOT_ART).filter((id) => Array.isArray(DEPOT_ART[id].cloth)).sort();
  chk(same(withCloth, Object.keys(TAKES).sort()) && same(Object.keys(CLOTH).sort(), withCloth) && withCloth.every((id) => dyePart(id, DEPOT_ART[id]) === TAKES[id] && itemById(id).slot === TAKES[id]), `the ${withCloth.length} parts listed are the ones whose drawing names its cloth: ${withCloth.join(", ")}`);
  const files = withCloth.map((id) => JSON.parse(readFileSync(new URL(`../lib/og/depot-items/${id}.js`, import.meta.url), "utf8").replace(/^[^]*?Object\.freeze\(/, "").replace(/\);\s*$/, "")));
  chk(withCloth.every((id, i) => same(files[i].cloth, CLOTH[id]) && CLOTH[id].every((h) => JSON.stringify(DEPOT_ART[id]).includes(h) && JSON.stringify(files[i]).includes(h))), "every tone a part names is in its drawing, at every size it is drawn");
  chk(same(Object.entries(CLOTH_OWN), Object.entries(CLOTH).map(([id, c]) => [id, c[0]])), "the swatch for a part as it is shows its cloth's own color");
  chk(!Object.keys(TAKES).some((id) => /beret/.test(id)) && ITEMS.filter((it) => /beret/.test(it.id)).every((it) => !DEPOT_ART[it.id].cloth), "no beret takes color");
}

console.log("\n3. A color moves the cloth, and nothing else");
{
  let moved = true, kept = true, toned = true, n = 0;
  for (const id of Object.keys(TAKES)) {
    const a = DEPOT_ART[id], was = hexes(JSON.stringify({ ...a, cloth: null, trim: null })), cloth = [...a.cloth, ...(a.trim || [])].map((h) => h.toUpperCase());
    for (const r of rows) {
      const b = dyed(a, r.color), now = hexes(JSON.stringify({ ...b, cloth: null, trim: null }));
      n++;
      const own = was.filter((h) => !cloth.includes(h));
      if (!own.every((h) => now.includes(h)) || !same(b.cloth, a.cloth) || JSON.stringify(b).replace(/#[0-9A-Fa-f]{6}\b/g, "#") !== JSON.stringify(a).replace(/#[0-9A-Fa-f]{6}\b/g, "#")) kept = false;
      if (!now.includes(r.color) || now.length > own.length + cloth.length) moved = false;
      const field = a.cloth.map((h) => h.toUpperCase()), t = field.map((h) => toneOf(h, field[0], r.color));
      if (!field.every((h, i) => Math.sign(lum(h) - lum(field[0])) === Math.sign(lum(t[i]) - lum(t[0])) || lum(t[i]) === lum(t[0]))) toned = false;
    }
  }
  chk(moved, `in each of ${n} drawings, a part in each color, the cloth's field is the color`);
  {
    /* A hat's band takes the deep tone of the color, and keeps its own in the hat's own color. */
    const withTrim = Object.keys(DEPOT_ART).filter((id) => Array.isArray(DEPOT_ART[id].trim)).sort();
    const deepOf = (c) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.62).toString(16).padStart(2, "0")).join("").toUpperCase();
    chk(same(withTrim, Object.keys(TRIM).sort()) && same(withTrim, ["head-boonie", "head-jungle"]) && withTrim.every((id) => rows.every((r) => { const s = JSON.stringify({ ...dyed(DEPOT_ART[id], r.color), trim: null }); return s.includes(deepOf(r.color)) && !TRIM[id].some((h) => s.includes(h)) && lum(deepOf(r.color)) < lum(r.color); })) && TRIM["head-boonie"].every((h) => JSON.stringify(DEPOT_ART["head-boonie"].draw).includes(h)), "the band of the boonie hat and of the jungle hat takes the deep tone of the color, and each keeps its own band in its own color");
  }
  chk(kept, "nothing but the cloth's tones changes: every other color, every shape, and the list of cloth stand as drawn");
  chk(toned, "a shade stays darker than the field and a light stays lighter");
  chk(toneOf("#5F6B3A", "#5F6B3A", "#2050DF") === "#2050DF" && toneOf("#000000", "#5F6B3A", "#2050DF") === "#000000" && toneOf("#FFFFFF", "#5F6B3A", "#2050DF") === "#FFFFFF", "the field takes the color itself; black stays black and white stays white");
  const cap = DEPOT_ART["head-cap"];
  chk(dyed(cap, "red") === cap && dyed(cap, "") === cap && dyed(DEPOT_ART["head-straw"], "#2050DF") === DEPOT_ART["head-straw"] && dyed({ ...cap, cloth: ["x)|(", 7], trim: [null, "y"] }, "#2050DF").draw === cap.draw, "what is no color, a part with no cloth, and a list that is no list of colors change nothing");
}

console.log("\n4. The one call draws it");
{
  const plain = draw([]), band = draw(["dye-band-brick"]);
  chk(band !== plain && band.includes("#BB6158") && band.includes(lineOf("#BB6158")) && !plain.includes("#BB6158"), "the bandana in a color: the band, its tails, and a band line that is a light tint of it");
  chk(draw(["band-rust", "dye-band-brick"]) === draw(["band-rust"]), "a bandana of the Shop over it keeps its own cloth");
  const cap = draw(["head-cap"]), capIn = draw(["head-cap", "dye-head-cobalt"]);
  chk(capIn !== cap && capIn.includes("#2050DF") && !capIn.includes("#5F6B3A") && capIn.replace(/#[0-9A-Fa-f]{6}\b/g, "#") === cap.replace(/#[0-9A-Fa-f]{6}\b/g, "#"), "a hat's cloth in a color, and the same hat in every other line");
  chk(draw(["neck-scarf", "dye-neck-cherry"]).includes("#E02957") && draw(["neck-scarf", "dye-head-cobalt"]) === draw(["neck-scarf"]) && draw(["head-cap", "dye-neck-cherry"]) === cap, "a scarf takes the scarf's color and a hat the hat's, never the other's");
  chk(draw(["dye-head-cobalt"]) === plain && draw(["dye-band-nothing"]) === plain && draw(["head-straw", "dye-head-cobalt"]) === draw(["head-straw"]), "a color with no part to take it, a color not known, and a hat that takes none draw as before");
  /* A reader of before: it knows no such entry and leaves it out. */
  const old = (worn) => draw(worn.filter((id) => artOf(id)));
  chk(old(["head-cap", "dye-head-cobalt", "dye-band-brick"]) === cap, "a reader that does not know the entry leaves it out, and the part keeps its own color");
  const all = draw(["head-beanie", "neck-scarf", "dye-band-plum", "dye-head-fern", "dye-neck-wine"], 128);
  chk(["#7D4A9A", "#708F14", "#894D66"].every((h) => all.includes(h)) && all.includes("#F3F0EA"), "three parts at once, each in its own color, and the beanie's cuff as drawn");
  {
    /* The camp's figure (lib/og/figure.js): it paints the bandana's tails itself, beside the head's knot. */
    const { drawLook: drawAny } = await import("../lib/og/look-figure.js");
    const fig = (worn, view) => drawAny(artOf, { pic: "m:head:grin:teal", worn }, { surface: "figure", size: 200, view, pose: "sit" }).svg;
    const count = (s, h) => s.split(h).length - 1;
    chk(["side", "front"].every((v) => { const plain = fig([], v), inColor = fig(["dye-band-cobalt"], v), over = fig(["band-rust", "dye-band-cobalt"], v); return count(plain, "#1F8585") > 0 && count(inColor, "#2050DF") === count(plain, "#1F8585") && count(inColor, "#1F8585") === 0 && count(over, "#2050DF") === 0; }) && count(fig(["dye-band-cobalt"], "side"), "#2050DF") >= 5, "the figure at the camp: the knot on the head and the tails it paints are one fill, the color worn on the bandana, and a bandana of the Shop over it keeps today's look");
  }
  chk(draw(["head-straw", "dye-head-cobalt"]) === draw(["head-straw"]) && draw(["head-beret-olive", "dye-head-cobalt"]) === draw(["head-beret-olive"]), "a hat that takes no color, a beret among them, is drawn as it is");
}

console.log("\n5. What a list keeps");
{
  chk(same(dyesIn(["dye-head-red", "x", "dye-head-cobalt", "dye-band-nope"]), { head: DYES.cobalt }) && same(cleanDyes(["dye-neck-wine", "head-cap", "dye-head-red", "dye-head-cobalt", "dye-band-plum"]), ["head-cap", "dye-band-plum", "dye-head-cobalt", "dye-neck-wine"]), "one color for each part, the last said, after the things worn and in one order");
  chk(same(wornWithDyes(["dye-head-cobalt", "dye-neck-wine", "dye-band-red"], ["head-cap"], ["color-cobalt", "color-wine"]), ["head-cap", "dye-band-red", "dye-head-cobalt", "dye-neck-wine"]) && same(wornWithDyes(["dye-head-cobalt"], [], ["color-cobalt"]), ["dye-head-cobalt"]) && draw(["dye-head-cobalt", "dye-neck-wine"]) === draw([]), "a color is kept on a part that is bare and drawn nowhere, so that a hat put back on has its color");
  chk(same(wornWithDyes(["dye-head-cobalt", "dye-neck-wine", "dye-band-red"], ["head-cap"], ["color-cobalt", "color-wine"], true), ["head-cap", "dye-band-red", "dye-head-cobalt"]) && same(wornWithDyes(["dye-band-red", "dye-head-red"], ["band-stars", "head-straw"], [], true), ["band-stars", "head-straw"]), "the list that goes to others names a color only where its part is there to take it");
  chk(same(thingsWorn(["head-cap", "dye-head-cobalt", "frame-rope", "dye-band-red"]), ["head-cap", "frame-rope"]) && same(cleanWorn(["head-cap", "dye-head-cobalt", "dye-band-red"], ["head-cap", "dye-head-cobalt"]), ["head-cap"]) && cleanKits([{ name: "A", worn: ["head-cap", "dye-head-cobalt"] }], ["head-cap"])[0].worn.length === 1 && !itemById("dye-head-cobalt"), "a color is never a thing worn: the wearing rules, the count of pieces, and a set leave it out");
  chk(same(wornWithDyes(["dye-head-cobalt", "dye-band-plum"], ["head-cap"], []), ["head-cap"]) && same(wornWithDyes(["dye-head-cobalt", "dye-band-plum"], ["head-cap"], new Set(["band-plum", "color-cobalt"])), ["head-cap", "dye-band-plum", "dye-head-cobalt"]), "a color not held is dropped; the color's item gives it, and so does the solid bandana of that color");
  chk(same(wornWithDyes(["dye-band-red", "dye-head-red"], ["band-stars", "head-straw"], []), ["band-stars", "head-straw", "dye-band-red", "dye-head-red"]) && same(wornWithDyes(["dye-head-red", "dye-neck-pink"], ["head-jungle", "neck-scarf"], []), ["head-jungle", "neck-scarf", "dye-head-red", "dye-neck-pink"]), "a free color needs nothing held");
  chk(same(wornWithDyes(null, [], null), []) && same(cleanDyes(7), []), "nothing in, nothing out");
}

console.log("\n6. The look, and the picture at its address");
{
  const worn = ["head-cap", "dye-band-brick", "dye-head-cobalt"], id = lookId({ pic: PIC, worn }), back = parseLook(id);
  chk(back && same(back.worn, worn) && id.includes("dye-head-cobalt") && id.length < 120, "the look carries each color as one short entry, and reads it back");
  chk(itemFile("dye-head-cobalt") === "" && itemFile("head-cap") !== "", "a color has no file, and none is asked for");
  const parts = pictureParts({ handle: "quiet-otter-41", pic: PIC, worn }), plainParts = pictureParts({ handle: "quiet-otter-41", pic: PIC, worn: ["head-cap"] });
  const a = pictureAnswer(parts, { artOf: (x) => artOf(x) || null }), b = pictureAnswer(plainParts, { artOf: (x) => artOf(x) || null });
  chk(a.status === 200 && a.body.includes("#2050DF") && a.body.includes("#BB6158") && !b.body.includes("#2050DF") && a.headers["X-Picture-Tag"] !== b.headers["X-Picture-Tag"], "the picture at its address is drawn in the colors, under a tag of its own");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
