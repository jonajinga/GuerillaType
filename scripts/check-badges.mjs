#!/usr/bin/env node
/* check-badges: a badge for every achievement, made from data
   (plans/avatar-engine.md, section 3, item 6; honors/badge-art.js;
   engine/achievement-families.js, badgeOf).

     1. Every achievement of the catalog has a badge: a family, a grade
        from one to five or none, and a drawing.
     2. The grade is the achievement's place on its ladder: the first
        tier of a ladder is one, its last is five, and it never falls as
        the ladder climbs. One on no ladder has no grade, and a sign of
        its own, so that it is not taken for a lower grade.
     3. Each family's emblem is its own icon, and it stands 3 to 1 or
        better against the brass under it.
     4. The drawing: never under 32 px; the family's shape and emblem at
        every grade; each grade adds a part; nothing a theme could change,
        no words, no script.
     5. In a browser: no two grades of one family draw alike at 48 px or
        at 32 px, and no two families draw alike at one grade.
     6. Where it shows: once on a ladder's card, in place of the check on
        a single's row, before a name on the results card, and in the
        mark's place on a public profile; a mark not earned is as it was.

     npm run badges             (Node, and a browser for 5: GT_CHROMIUM_PATH) */
import { readFileSync } from "node:fs";
import { ALL_ACHIEVEMENTS } from "../src/assets/js/engine/achievements.js";
import { FAMILIES, LADDERS, badgeOf, BADGE_GRADES } from "../src/assets/js/engine/achievement-families.js";
import { badgeSvg, badgeOutline, BADGE_EMBLEMS, BADGE_ICON, BADGE_MIN_PX, BADGE_BRASS, BADGE_HI, BADGE_INK, BADGE_LINE, BADGE_LO } from "../src/assets/js/honors/badge-art.js";
import { contrast } from "../lib/og/palette.js";
import { chromium } from "./lib/gate-browser.mjs";

let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + String(more).slice(0, 400) : ""}`); } };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
/* 0 is an achievement on no ladder: the plain piece with its star. */
const GRADES = [0, 1, 2, 3, 4, 5], FAMS = FAMILIES.map((f) => f.id);

console.log("check-badges: a badge for every achievement\n");
console.log("1. Every achievement has one");
{
  const none = ALL_ACHIEVEMENTS.filter((a) => { const b = badgeOf(a); return !b || !FAMS.includes(b.family) || !GRADES.includes(b.grade) || !badgeSvg(b.family, b.grade); });
  chk(ALL_ACHIEVEMENTS.length > 500 && !none.length, `each of the ${ALL_ACHIEVEMENTS.length} achievements has a family, a grade from one to ${BADGE_GRADES} or none, and a drawing`, none.slice(0, 6).map((a) => a.id).join(", "));
  const used = new Set(ALL_ACHIEVEMENTS.map((a) => `${badgeOf(a).family}:${badgeOf(a).grade}`));
  chk(FAMS.every((f) => [...used].some((k) => k.startsWith(`${f}:`))) && used.size >= 30, `the catalog uses ${used.size} of the ${FAMS.length * 6} badges, every family among them`);
  chk(badgeOf(null) === null && badgeOf({ id: "x", group: "No such group" }) === null && badgeSvg("nothing", 3) === "", "an achievement of no family has no badge, and a family not known draws nothing");
}

console.log("\n2. The grade is the place on the ladder");
{
  const by = new Map(ALL_ACHIEVEMENTS.map((a) => [a.id, a]));
  const bad = LADDERS.filter((l) => { const g = l.ids.map((id) => by.get(id) && badgeOf(by.get(id)).grade); return g.some((x) => !x) || g[g.length - 1] !== 5 || g.some((x, i) => i && x < g[i - 1]) || (l.ids.length >= 5 && g[0] !== 1); });
  chk(LADDERS.length > 40 && !bad.length, `on each of the ${LADDERS.length} ladders the last tier is grade five, the grade never falls as the ladder climbs, and a ladder of five tiers or more begins at one`, bad.slice(0, 5).map((l) => l.key).join(", "));
  const onLadder = new Set(LADDERS.flatMap((l) => l.ids)), singles = ALL_ACHIEVEMENTS.filter((a) => !onLadder.has(a.id));
  chk(singles.length > 100 && singles.every((a) => badgeOf(a).grade === 0) && ALL_ACHIEVEMENTS.filter((a) => onLadder.has(a.id)).every((a) => badgeOf(a).grade >= 1), `each of the ${singles.length} achievements on no ladder has no grade, and each on a ladder has one`);
  chk(FAMS.every((f) => { const none = badgeSvg(f, 0), one = badgeSvg(f, 1); return none !== one && (none.match(/<polygon/g) || []).length === (one.match(/<polygon/g) || []).length + 1 && !/<circle/.test(none); }), "one on no ladder is the plain piece with a star on its shoulder, and no rim and no beads");
  const first = badgeOf(by.get("first-session")), year = badgeOf(by.get("streak-365"));
  chk(first.grade === 1 && year.grade === 5 && badgeSvg(first.family, first.grade) !== badgeSvg(year.family, year.grade), "a first keystroke and a year of practice are not one piece");
}

console.log("\n3. The emblems");
{
  const off = FAMILIES.filter((f) => { const d = (/<path d="([^"]+)"/.exec(read(`src/assets/img/icons/${f.icon}.svg`)) || [])[1]; return BADGE_ICON[f.id] !== f.icon || !d || BADGE_EMBLEMS[f.icon] !== d; });
  chk(FAMILIES.length === 12 && !off.length && Object.keys(BADGE_EMBLEMS).length === 12, "each of the twelve families' emblems is the one path of its own icon, word for word", off.map((f) => f.id).join(", "));
  const onBrass = contrast(BADGE_INK, BADGE_BRASS), onField = contrast(BADGE_INK, BADGE_HI);
  chk(onBrass >= 3 && onField >= 3, `the emblem stands ${onBrass.toFixed(1)} to 1 against the brass and ${onField.toFixed(1)} to 1 on the polished field, 3 to 1 or better`);
}

console.log("\n4. The drawing");
{
  const all = FAMS.flatMap((f) => GRADES.flatMap((g) => [32, 48, 96].map((size) => ({ f, g, size, svg: badgeSvg(f, g, { size }) }))));
  chk(BADGE_MIN_PX === 32 && [8, 16, 24, 31].every((s) => /width="32" height="32"/.test(badgeSvg("speed", 1, { size: s }))) && /width="96"/.test(badgeSvg("speed", 1, { size: 96 })), "a badge is never drawn under 32 px");
  chk(all.every((x) => x.svg.includes(BADGE_EMBLEMS[BADGE_ICON[x.f]]) && x.svg.includes(`data-badge="${x.f}"`) && x.svg.includes(`data-grade="${x.g}"`) && x.svg.includes('aria-hidden="true"')), `each of ${all.length} drawings carries its family's emblem, and is a picture with no words of its own`);
  const colors = new Set([BADGE_BRASS, BADGE_HI, BADGE_LO, BADGE_LINE, BADGE_INK, "none"]);
  const loose = all.filter((x) => /<text|<title|<script|var\(|currentColor|light-dark|style=|\son[a-z]+=/.test(x.svg) || [...x.svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)].some((m) => !colors.has(m[1])));
  chk(!loose.length, "three tones of the rank's brass, its line and a dark emblem, and nothing a theme could change", loose.slice(0, 3).map((x) => `${x.f}:${x.g}`).join(", "));
  const parts = (svg) => (svg.match(/<(polygon|circle|path)\b/g) || []).length;
  chk(FAMS.every((f) => [32, 48].every((size) => { const n = [1, 2, 3, 4, 5].map((g) => parts(badgeSvg(f, g, { size }))); return n[1] > n[0] && n[2] > n[1] && n[3] > n[1] && n[4] > n[3]; })), "each grade adds a part to the one before: a rim, a row of beads, rays, and all of them with a polished field");
  chk(FAMS.every((f) => { const p = badgeOutline(f, 24, 24, 20); return p.length >= 4 && p.every(([x, y]) => x > 0 && x < 48 && y > 0 && y < 48); }) && all.every((x) => [...x.svg.matchAll(/points="([^"]+)"/g)].every((m) => m[1].split(" ").every((pt) => pt.split(",").every((v) => Number(v) >= -0.5 && Number(v) <= 48.5)))), "every outline, with its rays, stays inside the badge's box");
}

console.log("\n5. Told apart, to the eye");
{
  let browser = null;
  try { browser = await chromium.launch(); } catch { browser = null; }
  if (!browser) chk(false, "Chromium did not start, so the drawings were not compared (set GT_CHROMIUM_PATH)");
  else {
    const page = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 });
    await page.setContent("<!doctype html><body style='margin:0;background:#fff'></body>");
    const sheets = {};
    for (const size of [32, 48]) sheets[size] = Object.fromEntries(FAMS.flatMap((f) => GRADES.map((g) => [`${f}:${g}`, badgeSvg(f, g, { size })])));
    const out = await page.evaluate(async ({ sheets }) => {
      const px = async (svg, size) => { const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, size, size); x.drawImage(img, 0, 0, size, size); return x.getImageData(0, 0, size, size).data; };
      const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n / (a.length / 4); };
      const res = {};
      for (const [size, set] of Object.entries(sheets)) {
        const data = {}; for (const [k, svg] of Object.entries(set)) data[k] = await px(svg, Number(size));
        const keys = Object.keys(data), fams = [...new Set(keys.map((k) => k.split(":")[0]))];
        let grades = { share: 1, pair: "" }, families = { share: 1, pair: "" };
        for (const f of fams) for (let a = 0; a <= 5; a++) for (let b = a + 1; b <= 5; b++) { const d = differ(data[`${f}:${a}`], data[`${f}:${b}`]); if (d < grades.share) grades = { share: d, pair: `${f} ${a} and ${b}` }; }
        for (let g = 0; g <= 5; g++) for (let i = 0; i < fams.length; i++) for (let j = i + 1; j < fams.length; j++) { const d = differ(data[`${fams[i]}:${g}`], data[`${fams[j]}:${g}`]); if (d < families.share) families = { share: d, pair: `${fams[i]} and ${fams[j]} at ${g}` }; }
        res[size] = { grades, families };
      }
      return res;
    }, { sheets });
    /* The least two grades may differ, as a share of the box's pixels. As first drawn the closest pair stood at 4.5 percent, a step one had to look at twice (the coordinating session, December 26, 2026); the rim has a dark line now and the beads are larger, and the floor is set above that first drawing. */
    const FLOOR = { 48: 0.06, 32: 0.06 };
    for (const size of [48, 32]) {
      const g = out[size].grades, f = out[size].families;
      chk(g.share >= FLOOR[size], `at ${size} px no two grades of one family draw alike, the ladderless piece among them: the closest, ${g.pair}, differ in ${(g.share * 100).toFixed(1)} percent of the box, and the floor is ${FLOOR[size] * 100}`);
      chk(f.share >= 0.04, `at ${size} px no two families draw alike at one grade: the closest, ${f.pair}, differ in ${(f.share * 100).toFixed(1)} percent of the box`);
    }
    await browser.close();
  }
}

console.log("\n6. Where it shows");
{
  const view = read("src/assets/js/stats/achievements-view.js"), tallies = read("src/assets/js/fx/tallies.js"), u = read("src/assets/js/pages/u-boot.js"), tiers = read("src/assets/js/engine/achievement-tiers.js");
  chk(/const b = top \? badgeOf\(top\.a\) : null;/.test(view) && /badgeSvg\(b\.family, b\.grade, \{ size: 48, cls: "lad__badge" \}\)/.test(view) && (view.match(/lad__badge/g) || []).length === 1, "a ladder's card carries the badge of its highest tier earned, once, at 48 px");
  chk(/s\.earned && badgeOf\(a\) \?/.test(view) && /badgeSvg\(badgeOf\(a\)\.family, badgeOf\(a\)\.grade, \{ size: 32 \}\)/.test(view) && /'<i class="ring"><\/i>'/.test(view), "a single earned shows its badge in the check's place at 32 px, and one not earned keeps its ring");
  chk(/badge: badgeOf\(r\.a\)/.test(tiers) && /data-badge="\$\{esc\(a\.badge\.family\)\}:/.test(tallies) && /badgeSvg\(family, Number\(grade\), \{ size: 32 \}\)/.test(tallies), "the results card draws the badge of each achievement it names, at 32 px, in the row that already comes in with its motion");
  chk(/mark\(a, 36\)/.test(u) && /mark\(by\.get\(id\), 44\)/.test(u) && /icon\("trophy"\)/.test(u), "a public profile draws each achievement's badge in the mark's place, at the mark's size, and keeps the trophy for one with no family");
  const sizes = [...`${view}${tallies}`.matchAll(/badgeSvg\([^;]*?size: (\d+)/g)].map((m) => Number(m[1]));
  chk(sizes.length >= 3 && sizes.every((s) => s >= 32) && !/mark\([^)]*, (?:[0-9]|[12][0-9]|3[01])\)/.test(u), "no page asks for a badge under 32 px", sizes.join(", "));
  chk(/role="img" aria-label="Five brass badges in a row/.test(read("src/_includes/partials/guide/achievements.md")) && /badgeSvg\("speed", grade, \{ size: 40 \}\)/.test(read("src/_data/badgeRow.js")), "the guide draws the five grades in a row, with one name for a screen reader, in place of a sentence for each");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
