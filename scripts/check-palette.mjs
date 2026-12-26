#!/usr/bin/env node
/* check-palette: the rules of color are data, and the colors offered
   today keep them (plans/avatar-engine.md, 2.4 and section 8;
   lib/og/palette.js).

     1. The measures: contrast as the standard has it, and how unlike two
        colors look.
     2. The bandana's free palette keeps its rule in both themes, and no
        two of its colors are alike.
     3. The rules bite: a color too near ink, too near paper, too near a
        color kept for one use, or too near one already offered is
        faulted, with a sentence that says why.
     4. A bandana beside a coat: where the two run together today, by the
        list below; and every coat is left with bandanas to choose.

     npm run palette             (Node alone) */
import { THEME, THEMES, RESERVED, COLOR_RULES, lum, contrast, unlike, judgeColor, offered } from "../lib/og/palette.js";
import { BANDANAS } from "../lib/og/picture.js";
import { COATS } from "../lib/og/body.js";
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };
const band = COLOR_RULES.band, free = BANDANAS.filter((b) => b.color);

console.log("check-palette: the rules of color, in the data\n");
console.log("1. The measures");
{
  chk(Math.abs(contrast("#000000", "#FFFFFF") - 21) < 0.01 && Math.abs(contrast("#777777", "#777777") - 1) < 1e-9 && contrast("#111111", "#C8372D") === contrast("#C8372D", "#111111") && lum("#FFFFFF") === 1 && lum("nonsense") === 0, "contrast runs from 1 to 21, either way round");
  chk(unlike("#C8372D", "#C8372D") === 0 && unlike("#000000", "#FFFFFF") > 99 && unlike("#C8372D", "#C9372D") < 1 && unlike("#C8372D", "#2F6FD0") > 60, "two colors are as unlike as they look: nothing for the same, little for a shade, much for another hue");
  const tok = readFileSync(new URL("../src/assets/css/partials/tokens.css", import.meta.url), "utf8"), fg = [...tok.matchAll(/--fg-0:\s*(#[0-9A-Fa-f]{6})/g)].map((m) => m[1].toUpperCase());
  const pics = readFileSync(new URL("./check-pictures.mjs", import.meta.url), "utf8");
  chk(THEMES.join() === "light,dark" && fg[0] === THEME.light.ink && pics.includes(`"${THEME.light.ink}", "${THEME.dark.ink}"`), "the theme's ink here is the site's own for the light theme, and the two inks the picture gate measures a bandana against", fg.join(" "));
}

console.log("\n2. The bandana's free palette");
{
  const judged = free.map((b) => [b.id, judgeColor(b.color, band, { free: true })]);
  chk(judged.every(([, j]) => j.ok), `each of the ${free.length} free bandanas stands ${band.minContrast[0].ratio} to 1 or more from the ink of both themes`, judged.filter(([, j]) => !j.ok).map(([id, j]) => `${id}: ${j.faults[0]}`).join(" | "));
  const least = Math.min(...judged.flatMap(([, j]) => THEMES.map((t) => j.least.ink[t])));
  chk(least >= 2.5, `the least of them stands ${least} to 1`);
  let near = 999, pair = "";
  for (let i = 0; i < free.length; i++) for (let k = i + 1; k < free.length; k++) { const d = unlike(free[i].color, free[k].color); if (d < near) { near = d; pair = `${free[i].id} and ${free[k].id}`; } }
  chk(near >= band.notNear.others, `no two are alike: the nearest pair, ${pair}, are ${near.toFixed(1)} apart`);
}

console.log("\n3. The rules bite");
{
  const j = (c, about) => judgeColor(c, band, about);
  chk(!j("#1A1A1A").ok && /light theme's ink/.test(j("#1A1A1A").faults.join(" ")) && !j("#E8E8E8").ok && /dark theme's ink/.test(j("#E8E8E8").faults.join(" ")), "a color too near the ink of either theme is faulted, and the sentence says which");
  chk(RESERVED.length === 5 && RESERVED.every((r) => !j(r.color).ok && j(r.color).faults.some((f) => f.includes(r.id))), "each color kept for one use is never offered: the rank's brass, the coin's brass, the beret's red and gold, the orangutans' hair");
  chk(!j("#2E70D2", { others: free.map((b) => b.color) }).ok && j("#6F8F3A", { others: free.map((b) => b.color) }).faults.every((f) => !/already offered/.test(f)), "a color too near one already offered is faulted, and one that is its own is not");
  chk(!j("red").ok && !j("#12").ok && j("#C8372D", { free: true }).ok && !j("#B8282E").ok, "what is no color is faulted, and the free palette's own colors are let be where they stand near a kept one");
  const sand = COATS.sand, onSand = j("#C8372D", { fur: sand, free: true });
  chk(!onSand.ok && /runs together with the fur in the light theme/.test(onSand.faults[0]) && onSand.least.fur.light < band.apartFrom[0].ratio && j("#C8372D", { fur: COATS.slate, free: true }).ok, "a bandana that runs together with a coat's fur is faulted for that coat alone");
  chk(JSON.stringify(offered(["#C8372D", "#1A1A1A", "#2F6FD0"], band, { free: true })) === '["#C8372D","#2F6FD0"]', "a palette is cut down to the colors that keep the rules");
}

console.log("\n4. A bandana beside a coat");
{
  /* Where a free bandana and a coat's fur run together today, in either
     theme. A person may still choose both: nothing is taken away. The list
     is what the rule finds, kept here so that a change to a coat or a
     bandana shows. */
  const KNOWN = { chestnut: ["gold"], russet: ["gold"], sand: ["red", "blue", "purple"] };
  const found = {};
  for (const [id, fur] of Object.entries(COATS)) { const lost = free.filter((b) => !judgeColor(b.color, band, { fur, free: true }).ok).map((b) => b.id); if (lost.length) found[id] = lost; }
  chk(JSON.stringify(found) === JSON.stringify(KNOWN), "the pairs that run together are the ones known", JSON.stringify(found));
  const fewest = Math.min(...Object.values(COATS).map((fur) => offered(free.map((b) => b.color), band, { fur, free: true }).length));
  chk(fewest >= 5, `every coat is left with ${fewest} bandanas or more that stand clear of it`);
  chk(Object.keys(COATS).length === 8 && Object.values(COATS).every((c) => /^#[0-9a-f]{6}$/i.test(c.light) && /^#[0-9a-f]{6}$/i.test(c.dark)), "each coat is a fur for a light ground and one for a dark");
}

console.log("\n5. The colors sold as items");
{
  /* The twelve colors of the Shop (art/depot/draw.mjs, COLORS; the
     coordinating session in the owner's place, December 25, 2026): each
     keeps every rule, against the free bandanas, the solid bandanas sold
     beside them, and one another. */
  const { COLORS, SOLIDS } = await import("../art/depot/draw.mjs");
  const others = [...free.map((b) => b.color), ...SOLIDS.map((x) => x.color), ...COLORS.map((c) => c.color)];
  const judged = COLORS.map((c) => [c.name, judgeColor(c.color, band, { others })]);
  chk(COLORS.length === 12 && judged.every(([, j]) => j.ok), "each of the twelve keeps every rule: clear of the ink in both themes, of the colors kept for one use, and of every other color offered", judged.filter(([, j]) => !j.ok).map(([n, j]) => `${n}: ${j.faults[0]}`).join(" | "));
  let near = 999, pair = "";
  for (const c of COLORS) for (const o of [...free.map((b) => [b.id, b.color]), ...SOLIDS.map((x) => [x.name, x.color]), ...COLORS.map((x) => [x.name, x.color])]) { if (o[1] === c.color) continue; const d = unlike(c.color, o[1]); if (d < near) { near = d; pair = `${c.name} and ${o[0]}`; } }
  chk(near >= band.notNear.others, `the nearest two colors a person can wear, ${pair}, are ${near.toFixed(1)} apart`);
  chk(new Set(COLORS.map((c) => c.id)).size === 12 && COLORS.every((c) => /^[a-z]+$/.test(c.id) && contrast(c.line, c.color) > 1.5), "each has an id of its own and a band line that is a light tint of it");
  const lost = Object.fromEntries(Object.entries(COATS).map(([id, fur]) => [id, COLORS.filter((c) => !judgeColor(c.color, band, { fur, free: true }).ok).map((c) => c.id)]).filter(([, l]) => l.length));
  console.log(`        beside a coat, these run together and are shown after the others: ${JSON.stringify(lost)}`);
  chk(Object.values(COATS).every((fur) => COLORS.filter((c) => judgeColor(c.color, band, { fur, free: true }).ok).length >= 4), "every coat has four or more of the twelve that stand clear of it");
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
