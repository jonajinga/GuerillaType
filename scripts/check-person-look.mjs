#!/usr/bin/env node
/* check-person-look: a person's look as one value, one order of layers, and the
   one call that draws it (plans/avatar-engine.md, section 7; lib/og/
   look.js, layers.js).

     1. The value: it reads and writes back the same; each part is kept
        only if it reads; anything not written here gives null.
     2. The body passes through whole, read only by its own module.
     3. The order of layers: each layer a worn thing declares is in the
        one list, and the drawing lays them down in that order.
     4. The one call: on the picture it draws, byte for byte, what the
        drawing code draws by itself, for every pinned look; on the body
        and the figure, what their own modules draw.
     5. The spoken name is a list: the picture's name, then what is worn.

     npm run person-look         (Node alone) */
import { LOOK_VERSION, LOOK_MAX, LOOK_WORN_MAX, NO_LOOK, lookOf, lookId, parseLook, lookLabel, drawLook as drawPicture, SURFACES } from "../lib/og/look.js";
import { drawLook } from "../lib/og/look-figure.js";
import { LAYERS, OVER_HEAD, GEAR_LAYERS } from "../lib/og/layers.js";
import { CHARACTERS, FACES, BANDANAS, markSvg, coatSvg, COAT_IDS } from "../lib/og/picture.js";
import { outfitSvg } from "../lib/og/outfit.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { bodyFigureSvgWith } from "../lib/og/body-figure.js";
import { figureSvgWith, SLOTS } from "../lib/og/figure.js";
import { bodyId, parseBody } from "../lib/og/body-record.js";
import { BUILD_IDS, COATS } from "../lib/og/body.js";
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };
const artOf = (id) => DEPOT_ART[id];
/* A drawing with its inner ids numbered by where they first stand, as check-art-pins has it. */
function settled(svg) {
  const seen = new Map();
  for (const m of svg.matchAll(/\bid="([^"]+)"/g)) if (!seen.has(m[1])) seen.set(m[1], `i${seen.size}`);
  if (!seen.size) return svg;
  const ids = [...seen.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return svg.replace(new RegExp(`(\\bid="|url\\(#|href="#)(${ids.join("|")})(?=["')])`, "g"), (_, pre, id) => pre + seen.get(id));
}
const same = (a, b) => settled(a) === settled(b);
const wornIds = Object.keys(DEPOT_ART).filter((id) => ["frame", "band", "gear", "look"].includes(DEPOT_ART[id].kind));
const BODY = bodyId({ build: BUILD_IDS[3], coat: Object.keys(COATS)[5], second: Object.keys(COATS)[3], hair: "shaggy", stance: "proud", shape: { height: 0.6, belly: -0.4 } });

console.log("check-person-look: one value, one order of layers, one call\n");
console.log("1. The value");
{
  const full = { pic: "m:head:grin:teal:chimpanzee", body: BODY, worn: wornIds.slice(0, 5), flag: "fr" };
  const id = lookId(full);
  chk(id.startsWith(LOOK_VERSION + "~") && id.length < LOOK_MAX && JSON.stringify(parseLook(id)) === JSON.stringify(lookOf(full)) && lookId(parseLook(id)) === id, "a look writes to one value and reads back the same", id);
  chk(lookId({}) === "l1~-~-~-~-" && JSON.stringify(parseLook("l1~-~-~-~-")) === JSON.stringify(NO_LOOK), "nothing chosen is a value too");
  let ok = true, n = 0;
  for (const c of CHARACTERS) for (const f of FACES) for (const b of BANDANAS) {
    const pic = `m:head:${f.id}:${b.id}${c.id === "gorilla" ? "" : ":" + c.id}`, worn = [wornIds[n % wornIds.length], wornIds[(n * 7 + 3) % wornIds.length]].filter((x, i, a) => a.indexOf(x) === i), v = lookId({ pic, worn, flag: n % 3 ? "" : "jp", body: n % 2 ? BODY : "" }), back = parseLook(v);
    ok = ok && !!back && back.pic === pic && back.worn.join() === worn.join() && lookId(back) === v; n++;
  }
  chk(ok, `every head, with things worn, a flag, and a body, reads back the same (${n})`);
  const bad = ["", "l1", "l2~-~-~-~-", "l1~-~-~-", "l1~-~-~-~-~-", "l1~m:head:nope:teal~-~-~-", "l1~m:head:grin:teal~b9:x~-~-", "l1~-~-~Hat~-", "l1~-~-~a,,b~-", "l1~-~-~a,a~-", "l1~-~-~-~FR", "l1~-~-~-~fra", "l1~-~-~flag-cc-fr~-", " l1~-~-~-~-", "l1~-~-~-~-\n", "l1~<svg>~-~-~-", null, 7, {}, ["l1~-~-~-~-"], "l1~-~-~" + "a".repeat(LOOK_MAX) + "~-"];
  chk(bad.every((v) => parseLook(v) === null), "anything not written here reads as nothing", bad.filter((v) => parseLook(v) !== null).map(String).join(" | "));
  const many = lookOf({ worn: Array.from({ length: 60 }, (_, i) => `thing-${i}`) });
  chk(many.worn.length === LOOK_WORN_MAX, `at most ${LOOK_WORN_MAX} things worn`);
  const mixed = lookOf({ pic: "m:head:grin:teal", body: "nonsense", worn: ["head-boonie", "flag-cc-de", "Not An Id", "head-boonie", 7], flag: "de" });
  chk(mixed.pic === "m:head:grin:teal" && mixed.body === "" && mixed.worn.join() === "head-boonie" && mixed.flag === "de", "each part is kept only if it reads, a thing is worn once, and a country flag is the flag's part alone", JSON.stringify(mixed));
}

console.log("\n2. The body passes through whole");
{
  const l = parseLook(lookId({ pic: "m:head:calm:red", body: BODY }));
  chk(!!l && l.body === BODY && bodyId(parseBody(l.body)) === BODY, "a body's value is carried as it is, and its own module reads it", l && l.body);
  const light = readFileSync(new URL("../lib/og/look.js", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  chk(!/body-record|body-figure|figure\.js|body\.js|depot-art/.test(light) && /from "\.\/picture\.js"/.test(light), "the file every page loads reads no part of a body but its coat, and loads none of the body's modules or the catalog");
  const later = "b7:oak:kkkkk:moss:sand:shaggy:-:proud:more";
  chk(parseLook(lookId({ pic: "m:head:calm:red", body: later })).body === later, "a body of a later version passes through untouched");
}

console.log("\n3. One order of layers");
{
  const declared = new Set(wornIds.map((id) => DEPOT_ART[id].layer).filter(Boolean));
  chk([...declared].every((l) => GEAR_LAYERS.includes(l)) && new Set(LAYERS.map((l) => l.id)).size === LAYERS.length, "every layer a worn thing declares is in the one list, each named once", [...declared].join(" "));
  chk(OVER_HEAD.map((l) => l.id).join() === "frame,face,hat,neck" && LAYERS[0].id === "behind" && LAYERS.at(-1).id === "patch", "the frame, the face, the hat, and the neck lie over the head in that order, under the patch");
  /* The drawing follows the list: each worn thing's place in a drawing is its layer's place in the list. */
  const one = (layer) => wornIds.find((id) => DEPOT_ART[id].kind === "gear" && DEPOT_ART[id].layer === layer && !DEPOT_ART[id].fits);
  const frame = wornIds.find((id) => DEPOT_ART[id].kind === "frame"), worn = [one("neck"), one("hat"), one("face"), one("behind"), frame];
  const svg = outfitSvg({ cut: "head", face: "original", band: "own", worn, size: 128, rank: 4 });
  const at = (id) => svg.indexOf(`data-gear="${id}"`), head = svg.indexOf("<g clip-path="), patch = svg.indexOf("data-rank-patch");
  const order = [at(one("behind")), head, at(frame), at(one("face")), at(one("hat")), at(one("neck")), patch];
  chk(order.every((x) => x >= 0) && order.every((x, i) => !i || x > order[i - 1]), "a drawing lays them down in the list's order, whatever order they were put on", order.join(" "));
  chk(Object.keys(SLOTS).every((s) => s === "flag" || s === "back" || GEAR_LAYERS.includes(s)), "the figure's slots are named for things the list knows");
}

console.log("\n4. One call");
{
  chk(Object.keys(SURFACES).join() === "picture,body,figure", "a look is drawn on the picture, the body, and the figure");
  chk(drawPicture(artOf, { pic: "m:head:grin:teal" }, { surface: "body" }) === null && same(drawPicture(artOf, { pic: "m:head:grin:teal" }, { size: 64 }).svg, drawLook(artOf, { pic: "m:head:grin:teal" }, { size: 64 }).svg), "the light file draws the picture alone, and the whole one draws the picture the same");
  {
    /* The coat: marked on the drawing for a page's styles, or drawn in its fur where no styles reach. */
    const moss = bodyId({ coat: "moss" }), pic = "m:head:grin:teal:chimpanzee", plain = outfitSvg({ cut: "head", who: "chimpanzee", face: "grin", band: "teal", worn: [wornIds[0]], size: 64 });
    const marked = drawPicture(artOf, { pic, body: moss, worn: [wornIds[0]] }, { size: 64 }).svg;
    chk(COAT_IDS.includes("moss") && same(marked, coatSvg(plain, "moss")) && /^<svg data-coat="moss" /.test(marked), "a coat is marked on the picture, and the drawing is otherwise the same in every theme");
    const inked = drawPicture(artOf, { pic, body: moss, worn: [wornIds[0]] }, { size: 64, coatInk: (c) => (c === "moss" ? "#3f4d2b" : "") }).svg;
    chk(!/data-coat/.test(inked) && same(inked, outfitSvg({ cut: "head", who: "chimpanzee", face: "grin", band: "teal", worn: [wornIds[0]], size: 64, ink: "#3f4d2b" })), "where no page's styles reach, the head is drawn in the coat's fur");
    const own = drawPicture(artOf, { pic: "m:head:grin:teal:orangutan", body: moss }, { size: 64 }).svg, ink = drawPicture(artOf, { pic, body: bodyId({ coat: "ink" }) }, { size: 64 }).svg;
    chk(!/data-coat/.test(own) && !/data-coat/.test(ink) && !/data-coat/.test(drawPicture(artOf, { pic }, { size: 64 }).svg), "an orangutan keeps its own hair, and the theme's ink and no body are no coat");
  }
  let ok = true, n = 0, bad = "";
  for (let i = 0; i < wornIds.length; i++) {
    const c = CHARACTERS[i % CHARACTERS.length], f = FACES[i % FACES.length], b = BANDANAS[i % BANDANAS.length];
    const pic = `m:head:${f.id}:${b.id}${c.id === "gorilla" ? "" : ":" + c.id}`, worn = [wornIds[i], wornIds[(i * 5 + 2) % wornIds.length], wornIds[(i * 11 + 7) % wornIds.length]].filter((x, k, a) => a.indexOf(x) === k);
    for (const size of [24, 64, 128]) {
      const mine = drawLook(artOf, lookId({ pic, worn }), { size, rank: (i % 17) + 1 }), theirs = outfitSvg({ cut: "head", who: c.id, face: f.id, band: b.id, worn, size, rank: (i % 17) + 1 });
      if (!mine || mine.box !== null || !same(mine.svg, theirs)) { ok = false; bad ||= `${pic} ${worn.join(",")} at ${size}`; }
      n++;
    }
  }
  chk(ok, `on the picture it draws what the drawing code draws, byte for byte (${n} drawings)`, bad);
  const whole = drawLook(artOf, { pic: "m:whole:grin:teal", worn: wornIds.slice(0, 2) }, { size: 96 });
  chk(!!whole && same(whole.svg, markSvg({ cut: "whole", face: "grin", band: "teal", size: 96 })), "the whole mark wears nothing, as before");
  chk(drawLook(artOf, { pic: "" }) === null && drawLook(artOf, { pic: "bg:twilight" }) === null && drawLook(artOf, "not a look") === null && drawLook(artOf, { pic: "m:head:grin:teal" }, { surface: "poster" }) === null, "with no mark for a picture, or a surface it does not know, it draws nothing");
  const fl = drawLook(artOf, { pic: "m:head:grin:teal", flag: "fr" }, { size: 128, flag: true }), plain = drawLook(artOf, { pic: "m:head:grin:teal", flag: "fr" }, { size: 128 });
  chk(/data-flag="fr"/.test(fl.svg) && !/data-flag/.test(plain.svg), "the flag flies in the drawing only where the page asks for it");
  const headOf = (o) => outfitSvg(o), look = { pic: "m:head:proud:blue:orangutan", body: BODY, worn: [wornIds.find((id) => id.startsWith("head-")), wornIds.find((id) => id.startsWith("back-"))].filter(Boolean) };
  const p = { who: "orangutan", face: "proud", band: "blue", worn: look.worn };
  const body = drawLook(artOf, look, { surface: "body", size: 240, dark: true }), bodyTheirs = bodyFigureSvgWith(headOf, { ...p, body: parseBody(BODY), size: 240, dark: true });
  chk(!!body && same(body.svg, bodyTheirs.svg) && body.box.join() === bodyTheirs.box.join() && !!body.points, "on the body it draws what the body's own module draws, with its box and points");
  const plainBody = drawLook(artOf, { pic: look.pic }, { surface: "body", size: 240 });
  chk(same(plainBody.svg, bodyFigureSvgWith(headOf, { who: "orangutan", face: "proud", band: "blue", worn: [], size: 240 }).svg), "with no body chosen, the plain body in its own kind");
  let figs = true;
  for (const [view, pose] of [["side", "sit"], ["front", "throw"], ["back", "sit"], ["side", "pull"]]) {
    const a = drawLook(artOf, look, { surface: "figure", view, pose, size: 200, lean: 20 }), b = figureSvgWith(headOf, { ...p, view, pose, size: 200, lean: 20 });
    figs = figs && same(a.svg, b.svg) && a.box.join() === b.box.join() && JSON.stringify(a.points) === JSON.stringify(b.points);
  }
  chk(figs, "on the figure it draws what the games' figure draws, in each view and pose");
  /* A stage asks for the person's own body with frame: true, and the look's
     body is the frame; dark is the stage's to say. */
  {
    const o = { surface: "figure", view: "front", size: 300 }, eq = (x, y) => !!x && !!y && same(x.svg, y.svg) && x.box.join() === y.box.join();
    let framed = true;
    for (const dark of [false, true]) {
      const a = drawLook(artOf, look, { ...o, frame: true, dark }), b = figureSvgWith(headOf, { ...p, view: "front", size: 300, frame: BODY, dark });
      framed = framed && eq(a, b) && a.grow === b.grow;
    }
    const lit = drawLook(artOf, look, { ...o, frame: true, dark: false }), night = drawLook(artOf, look, { ...o, frame: true, dark: true }), bare = drawLook(artOf, look, o);
    chk(framed && !same(lit.svg, bare.svg), "a figure asked for its frame is drawn in the look's own body, as the games' figure draws that body");
    chk(!same(lit.svg, night.svg), "and the stage says whether its ground is dark: the call does not choose");
    chk(eq(drawLook(artOf, { pic: look.pic, worn: look.worn }, { ...o, frame: true }), figureSvgWith(headOf, { ...p, view: "front", size: 300, frame: "" })) && !same(drawLook(artOf, { pic: look.pic, worn: look.worn }, { ...o, frame: true }).svg, lit.svg), "a look with no body stands in the same frame as the plain body");
    const other = bodyId({ build: BUILD_IDS[0], coat: Object.keys(COATS)[1] });
    chk(eq(drawLook(artOf, look, { ...o, frame: other }), figureSvgWith(headOf, { ...p, view: "front", size: 300, frame: other })) && !same(drawLook(artOf, look, { ...o, frame: other }).svg, lit.svg), "and a frame given as a value stands as given");
  }
}

console.log("\n4b. No second way of drawing a person");
{
  /* Every round picture of a person on a page comes from the one call:
     the disc wherever a person is named, the header's picture, and you
     wearing something in a try-on, the Shop, a trade, or your room. */
  const src = (f) => readFileSync(new URL(`../src/assets/js/${f}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const other = /\b(markSvg|outfitSvgLoaded|outfitSvgLazy|outfitSvg|coatSvg)\(/;
  const callers = ["social/person.js", "social/you-button.js", "social/my-look.js"];
  const bad = callers.filter((f) => other.test(src(f)) || !/drawLook\(/.test(src(f)));
  chk(!bad.length, "the disc, the header's picture, and your own look are drawn by the one call and no other way", bad.join(" "));
  const tryOns = [["social/thing-pics.js", /tryPic = [\s\S]*?\n};/], ["panels/trading-post.js", /const tryPic = [\s\S]*?\n  };/], ["panels/depot.js", /const drawWorn = [^\n]*/], ["pages/quarters-page.js", /function pictureSvg[\s\S]*?\n}/]];
  const wrong = tryOns.filter(([f, re]) => { const m = re.exec(src(f)); return !m || other.test(m[0]) || !/myHeadSvg\(/.test(m[0]); }).map(([f]) => f);
  chk(!wrong.length, "each try-on draws you through your own look", wrong.join(" "));
  chk(/coatInk/.test(src("pages/picture-boot.js").split("const pictureSvg")[1].split("};")[0]) && /drawLook\(/.test(src("pages/picture-boot.js")), "the file Your picture saves is drawn by the one call, in the coat's fur");
}

console.log("\n5. The spoken name");
{
  const names = { "head-boonie": "Boonie hat", "face-aviators": "Aviators" };
  chk(lookLabel({ pic: "m:head:grin:teal:chimpanzee", worn: ["head-boonie", "no-name", "face-aviators"] }, (id) => names[id]) === "Chimpanzee, grin, teal, Boonie hat, Aviators", "the picture's own name, then each thing worn by its name, as a list");
  chk(lookLabel({ pic: "m:head:grin:teal" }) === "Grin, teal" && lookLabel({ pic: "" }) === "" && lookLabel({ pic: "bg:twilight" }) === "", "with nothing worn it is the picture's name, and with no mark it is nothing");
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
