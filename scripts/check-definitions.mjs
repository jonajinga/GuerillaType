#!/usr/bin/env node
/* check-definitions: every head and every thing a picture wears reads
   into the one format, and what a definition says is what is drawn
   (plans/avatar-engine.md, 2.2; lib/og/definition.js).

     1. Every head and every worn thing is a sound definition: the
        format's fields, a layer in the one order, a place a head has,
        heads the site has, sizes that fall, colors as roles and #RRGGBB.
        The catalog's record and an item's own file, which also holds the
        smaller drawings, give the same definition but for those sizes.
     2. The rules bite: a definition spoiled in any one field is faulted.
     3. The colors a definition names are the colors its drawing paints
        with, no more and no fewer, so the rules of color can be read
        from the data.
     4. A head's parts are the paths the picture draws.

     npm run definitions         (Node alone) */
import { readdirSync } from "node:fs";
import { DEFINITION_VERSION, FIELDS, KINDS, ROLES, colorsOf, sixHex, headDefinition, wornDefinition, definitionFaults } from "../lib/og/definition.js";
import { CHARACTERS, markSvg } from "../lib/og/picture.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { outfitSvg } from "../lib/og/outfit.js";
import { LAYERS } from "../lib/og/layers.js";

let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };
const WORN = new Set(["frame", "band", "gear", "look"]);
const wornIds = Object.keys(DEPOT_ART).filter((id) => WORN.has(DEPOT_ART[id].kind));

console.log("check-definitions: one format for what is drawn of a person\n");
console.log("1. Every head and every worn thing is a sound definition");
const heads = CHARACTERS.map((c) => headDefinition(c.id)), worn = wornIds.map((id) => wornDefinition(id, DEPOT_ART[id])), all = [...heads, ...worn];
{
  const faulty = all.map((d, i) => [i < heads.length ? CHARACTERS[i].id : wornIds[i - heads.length], definitionFaults(d)]).filter(([, f]) => f.length);
  chk(!faulty.length, `each of ${heads.length} heads and ${worn.length} worn things is sound`, faulty.slice(0, 3).map(([id, f]) => `${id}: ${f[0]}`).join(" | "));
  chk(new Set(all.map((d) => d.id)).size === all.length && all.every((d) => d.v === DEFINITION_VERSION && Object.keys(d).join() === FIELDS.join()), "each has the format's fields and its own id");
  chk(all.every((d) => Object.isFrozen(d) && Object.isFrozen(d.colors)), "a definition cannot be changed where it is read");
  const used = new Set(all.map((d) => d.layer));
  chk([...used].every((l) => LAYERS.some((x) => x.id === l)) && ["head", "frame", "band-over", "look", "behind", "body", "face", "hat", "neck"].every((l) => used.has(l)), "their layers are the one order's, and each layer that holds a drawing has one", [...used].join(" "));
  chk(headDefinition("nobody") === null && wornDefinition("cursor-pencil", DEPOT_ART[Object.keys(DEPOT_ART).find((id) => DEPOT_ART[id].kind === "cursor")]) === null && wornDefinition("x", null) === null, "what a picture does not wear is no definition");
  /* An item's own file. */
  const files = readdirSync(new URL("../lib/og/depot-items/", import.meta.url)).filter((f) => f.endsWith(".js"));
  let ok = true, small = 0, bad = "";
  for (const f of files) {
    const id = f.slice(0, -3), art = (await import(`../lib/og/depot-items/${f}`)).default;
    if (!art || !WORN.has(art.kind)) continue;
    const d = wornDefinition(id, art), c = wornDefinition(id, DEPOT_ART[id]);
    if (!d || definitionFaults(d).length || !c || d.kind !== c.kind || d.layer !== c.layer || d.at !== c.at || JSON.stringify(d.fits) !== JSON.stringify(c.fits) || (d.markup.draw || "") !== (c.markup.draw || "")) { ok = false; bad ||= id; }
    if (d && d.sizes.length > 1) small++;
  }
  chk(ok && files.length >= wornIds.length, `an item's own file gives the same definition as the catalog's record (${files.length} files, ${small} with smaller drawings)`, bad);
}

console.log("\n2. The rules bite");
{
  const good = worn.find((d) => d.kind === "gear" && d.at), head = heads[0];
  const spoil = [
    ["a field too many", { ...good, extra: 1 }], ["a version from elsewhere", { ...good, v: 2 }], ["a kind it does not know", { ...good, kind: "cape" }],
    ["another grid", { ...good, grid: 100 }], ["a layer outside the order", { ...good, layer: "cloud" }], ["a place no head has", { ...good, at: "elbow" }],
    ["a head the site lacks", { ...good, fits: ["bonobo"] }], ["sizes that rise", { ...good, sizes: [512, 16, 32] }], ["a color that is no color", { ...good, colors: { roles: ["ink"], fixed: ["red"] } }],
    ["a role it does not know", { ...good, colors: { roles: ["glitter"], fixed: [] } }], ["no drawing", { ...good, markup: {} }], ["a script", { ...good, markup: { draw: "<script>1</script>" } }],
    ["a handler", { ...good, markup: { draw: '<path onload="x()" d="M0,0"/>' } }], ["a file from elsewhere", { ...good, markup: { draw: '<use href="https://elsewhere.example/a.svg#x"/>' } }],
    ["a head with markup", { ...head, markup: { draw: "<path/>" } }], ["a head with no parts", { ...head, parts: [] }], ["a worn thing with parts", { ...good, parts: [{ id: "a", role: "ink", d: "M0,0" }] }],
  ];
  const missed = spoil.filter(([, d]) => !definitionFaults(d).length).map(([n]) => n);
  chk(!missed.length && definitionFaults(null).length === 1, `a definition spoiled in any of ${spoil.length} ways is faulted`, missed.join(", "));
  chk(sixHex("#abc") === "#AABBCC" && sixHex("#A1b2C3") === "#A1B2C3" && sixHex("abc") === "" && sixHex("#abcd") === "", "a color is written one way");
  const c = colorsOf('<path fill="#fff" stroke="var(--ink-c)"/><g clip-path="url(#abc)"><use href="#def"/></g><path fill="#C8372D"/>');
  chk(c.roles.join() === "ink" && c.fixed.join() === "#C8372D,#FFFFFF", "a reference to a part inside a drawing is not taken for a color", JSON.stringify(c));
}

console.log("\n3. The colors a definition names are the colors its drawing paints with");
{
  const INK = "#010203", PAPER = "#FDFCFB";
  const painted = (svg) => new Set(colorsOf(svg).fixed);
  const base = painted(markSvg({ cut: "head", face: "original", band: "own", size: 128, ink: INK, paper: PAPER }));
  let ok = true, bad = "", most = 0;
  for (const d of worn) {
    const svg = outfitSvg({ cut: "head", face: "original", band: "own", worn: [d.id], size: 128, ink: INK, paper: PAPER });
    const seen = [...painted(svg)].filter((c) => !base.has(c)), named = new Set(d.colors.fixed);
    /* Every color seen is named, and every color named is seen. */
    const stray = seen.filter((c) => !named.has(c)), unseen = [...named].filter((c) => !seen.includes(c) && !base.has(c));
    if (stray.length || unseen.length) { ok = false; bad ||= `${d.id}: ${stray.length ? `paints ${stray.join(" ")} and does not name it` : `names ${unseen.join(" ")} and does not paint it`}`; }
    most = Math.max(most, named.size);
  }
  chk(ok, `each worn thing paints with the colors it names, and names no color it lacks (at most ${most} in one thing)`, bad);
  const total = new Set(worn.flatMap((d) => d.colors.fixed));
  chk(total.size > 100 && worn.every((d) => d.colors.roles.every((r) => ROLES.includes(r))), `${total.size} colors of their own across what is worn, and the theme's ink and paper by role`);
  chk(worn.filter((d) => d.kind === "band").every((d) => d.colors.roles.includes("band")), "a bandana is the person's band, in its own cloth");
  const warm = heads.filter((h) => h.colors.fixed.length);
  chk(warm.length === 2 && warm.every((h) => h.id.startsWith("head:orangutan") && h.colors.fixed.join() === "#B0521F") && heads.every((h) => h.colors.roles.includes("ink") && h.colors.roles.includes("paper") && h.colors.roles.includes("band")), "a head paints with ink, paper, and its band; only the orangutans keep a color of their own");
}

console.log("\n4. A head's parts are the paths the picture draws");
{
  let ok = true, bad = "";
  for (const h of heads) {
    const who = h.id.slice(5), svg = markSvg({ cut: "head", face: "original", band: "red", who, size: 128 });
    const missing = h.parts.filter((p) => !svg.includes(p.d));
    if (missing.length) { ok = false; bad ||= `${who}: ${missing.slice(0, 3).map((p) => p.id).join(" ")}`; }
  }
  chk(ok, "every part of every head stands in its picture, path for path", bad);
  chk(heads.every((h) => h.parts.some((p) => p.role === "band") && h.parts.length >= 8), "each head has its band and its parts");
  chk(KINDS.includes("head") && heads.every((h) => h.kind === "head" && h.layer === "head"), "a head lies in the head's layer");
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
