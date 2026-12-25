#!/usr/bin/env node
/* check-art-pins: every drawing of a person is pinned
   (plans/avatar-engine.md, phase 0; December 25, 2026).

   A gate checks that generated files are fresh, and others measure fit,
   line, and contrast. None said "this id drew this picture yesterday and
   draws it today". This one does, for what stands for a person:

     1. Heads: every character, face, and bandana, and the gorilla's whole
        mark, at the sizes the site draws (16 to 128 px).
     2. Worn: every thing a picture wears from the Supply Depot, alone on
        each of the six heads, small and large.
     3. Looks: several things worn together, so the order of layers holds.
     4. Beside the head: each rank's patch, a country flag on its pole, the
        mascot's faces, a banner, and the beret kept from before release 205.

   scripts/lib/art-pins.json holds a short hash of each. A drawing changes
   only when a commit says so: ART_PINS_WRITE=1 writes the list, and the
   commit that carries the new list says why. An id added to the site must
   be added to the list the same way; an id taken away fails too.

   The ids inside a drawing (clips, gradients) carry a counter that depends
   on how many drawings came before. They are numbered again by where they
   first stand, so the hash is the drawing's and not the counter's.

     npm run art-pins            (Node alone: no server, no browser) */

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { CHARACTERS, FACES, BANDANAS, markSvg, mascotSvg, bannerSvg, ownerSvg } from "../lib/og/picture.js";
import { outfitSvg } from "../lib/og/outfit.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { RANK_ART } from "../lib/og/rank-art.js";

const FILE = new URL("./lib/art-pins.json", import.meta.url);
let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };

/* A drawing with its inner ids numbered by where they first stand. */
function settled(svg) {
  const seen = new Map();
  for (const m of svg.matchAll(/\bid="([^"]+)"/g)) if (!seen.has(m[1])) seen.set(m[1], `i${seen.size}`);
  if (!seen.size) return svg;
  const ids = [...seen.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return svg.replace(new RegExp(`(\\bid="|url\\(#|href="#)(${ids.join("|")})(?=["')])`, "g"), (_, pre, id) => pre + seen.get(id));
}
const hash = (parts) => createHash("sha256").update(parts.map(settled).join("\n")).digest("hex").slice(0, 12);

const HEAD_PX = [16, 28, 32, 64, 96, 128];
const WORN_PX = [24, 32, 64, 128];
const now = { heads: {}, worn: {}, looks: {}, beside: {} };

/* 1. Heads. */
for (const c of CHARACTERS) for (const f of FACES) for (const b of BANDANAS) {
  const who = c.id === "gorilla" ? "" : `:${c.id}`;
  now.heads[`m:head:${f.id}:${b.id}${who}`] = hash(HEAD_PX.map((size) => markSvg({ cut: "head", face: f.id, band: b.id, who: c.id, size })));
  if (c.id === "gorilla") now.heads[`m:whole:${f.id}:${b.id}`] = hash(HEAD_PX.map((size) => markSvg({ cut: "whole", face: f.id, band: b.id, size })));
}

/* 2. Worn: each thing alone, on each head. */
const KINDS = new Set(["frame", "band", "gear", "look"]);
const wornIds = Object.keys(DEPOT_ART).filter((id) => KINDS.has(DEPOT_ART[id].kind));
for (const id of wornIds) {
  now.worn[id] = hash(CHARACTERS.flatMap((c) => WORN_PX.map((size) => outfitSvg({ cut: "head", face: "original", band: "red", who: c.id, worn: [id], size }))));
}

/* 3. Looks: one of each layer together, walked through the catalog so
   every thing is in some look, on a head that changes with it. */
{
  const of = (test) => wornIds.filter((id) => test(DEPOT_ART[id]));
  const frames = of((a) => a.kind === "frame"), bands = of((a) => a.kind === "band"), looks = of((a) => a.kind === "look");
  const layers = ["behind", "body", "face", "hat", "neck"].map((l) => of((a) => a.kind === "gear" && a.layer === l)).filter((l) => l.length);
  /* Each list has its own place, and moves on only when it is used, so
     a layer left out of one look (at most four pieces of gear) loses no
     thing. The walk ends when every list has been through. */
  const lists = [frames, bands, looks, ...layers], place = lists.map(() => 0);
  const next = (k) => (lists[k].length ? [lists[k][place[k]++ % lists[k].length]] : []);
  for (let i = 0; lists.some((l, k) => place[k] < l.length) && i < 400; i++) {
    const gear = layers.flatMap((_, k) => ((k + i) % layers.length < 4 ? next(3 + k) : []));
    const worn = [...next(0), ...next(1), ...gear, ...next(2)];
    const c = CHARACTERS[i % CHARACTERS.length], f = FACES[i % FACES.length];
    now.looks[`${c.id}|${f.id}|${worn.join(",")}`] = hash([32, 128].map((size) => outfitSvg({ cut: "head", face: f.id, band: "teal", who: c.id, worn, size, rank: (i % 17) + 1 })));
  }
}

/* 4. Beside the head. */
for (const n of Object.keys(RANK_ART)) now.beside[`rank:${n}`] = hash([32, 64, 128].map((size) => markSvg({ cut: "head", face: "original", band: "own", size, rank: Number(n) })));
for (const cc of ["us", "de", "jp", "br"]) now.beside[`flag:${cc}`] = hash([32, 128].map((size) => outfitSvg({ cut: "head", face: "original", band: "own", worn: [`flag-cc-${cc}`], size })));
for (const f of FACES) now.beside[`mascot:${f.id}`] = hash([mascotSvg(f.id, { size: 128 })]);
for (const b of BANDANAS.filter((x) => x.color)) now.beside[`banner:${b.id}`] = hash([bannerSvg({ color: b.color, size: 64 })]);
now.beside["owner"] = hash([28, 64].map((size) => ownerSvg({ size })));

if (process.env.ART_PINS_WRITE === "1") { writeFileSync(FILE, JSON.stringify(now, null, 1) + "\n"); console.log("wrote scripts/lib/art-pins.json"); }
let kept = {};
try { kept = JSON.parse(readFileSync(FILE, "utf8")); } catch { kept = {}; }

console.log("check-art-pins: every drawing of a person is pinned\n");
chk(Object.keys(now.heads).length === CHARACTERS.length * FACES.length * BANDANAS.length + FACES.length * BANDANAS.length && new Set(Object.values(now.heads)).size === Object.keys(now.heads).length, `every head is drawn, and no two are the same drawing (${Object.keys(now.heads).length})`);
chk(wornIds.length > 100 && Object.keys(now.looks).length > 10, `every thing worn is drawn alone and in a look (${wornIds.length} things, ${Object.keys(now.looks).length} looks)`);
chk(new Set(Object.keys(now.looks).flatMap((k) => k.split("|")[2].split(","))).size === wornIds.length, "and each thing is in some look");
{
  /* The same drawing, drawn again after others, has the same hash. */
  const a = hash([outfitSvg({ cut: "head", face: "wink", band: "blue", who: "chimpanzee", worn: wornIds.slice(0, 3), size: 64 })]);
  markSvg({ size: 40 }); outfitSvg({ worn: wornIds.slice(3, 5), size: 40 });
  const b = hash([outfitSvg({ cut: "head", face: "wink", band: "blue", who: "chimpanzee", worn: wornIds.slice(0, 3), size: 64 })]);
  chk(a === b, "a hash is the drawing's own, whatever was drawn before it");
}
for (const part of Object.keys(now)) {
  const was = kept[part] || {}, is = now[part];
  const moved = Object.keys(is).filter((k) => k in was && was[k] !== is[k]);
  const added = Object.keys(is).filter((k) => !(k in was)), gone = Object.keys(was).filter((k) => !(k in is));
  chk(!moved.length, `${part}: every pinned drawing is as it was pinned (${Object.keys(is).length})`, `changed: ${moved.slice(0, 8).join(" ")}${moved.length > 8 ? ` (+${moved.length - 8})` : ""}`);
  chk(!added.length && !gone.length, `${part}: the list names exactly what the site draws`, `${added.length ? `not pinned: ${added.slice(0, 5).join(" ")} ` : ""}${gone.length ? `pinned but gone: ${gone.slice(0, 5).join(" ")}` : ""}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
