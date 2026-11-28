/* The badges' catalog: every achievement id the site uses today, with its
   name, group and, for a ladder, its mark and tier, taken from the site's
   own catalog (engine/achievements.js) and its stats view (ladderOf), so
   the drawings follow the site and no id is lost. Kept as catalog.json
   so the drawings build without the site.
   Run: node art/badges/snapshot.mjs [path to the site's repository] */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
const repo = process.argv[2] || new URL("../../", import.meta.url).pathname;
const A = await import(join(repo, "src/assets/js/engine/achievements.js"));
const V = await import(join(repo, "src/assets/js/stats/achievements-view.js"));
const all = A.ALL_ACHIEVEMENTS;
const items = all.map((a) => { const s = V.ladderOf(a, {}); return { id: a.id, name: a.name, group: a.group, ladder: s ? s.ladder : null, need: s ? s.need : null, mark: s ? s.mark : null, secret: !!a.secret, retired: !!a.retired }; });
// the tier within a ladder: its third, by size (1 low, 3 high)
const byLadder = {};
for (const it of items) if (it.ladder) (byLadder[it.ladder] = byLadder[it.ladder] || []).push(it);
for (const list of Object.values(byLadder)) { list.sort((a, b) => a.need - b.need); list.forEach((it, i) => (it.tier = 1 + Math.floor((3 * i) / list.length))); }
const acc = items.filter((it) => /^acc-(90|95|98|99|100)$/.test(it.id)).sort((a, b) => +a.mark - +b.mark);
acc.forEach((it, i) => (it.tier = 1 + Math.floor((3 * i) / acc.length)));
// the old names of three ids (ALIASES) and the one badge a public profile shows
const aliases = A.ALIASES;
const extra = [{ id: "early-adopter", name: "Early adopter", group: "Early adopter", ladder: null, mark: null, profile: true }];
writeFileSync(new URL("./catalog.json", import.meta.url), JSON.stringify({ from: "engine/achievements.js and stats/achievements-view.js", taken: "2026-11-28", count: items.length, items: [...items, ...extra], aliases }, null, 1));
console.log(items.length, "achievements,", Object.keys(aliases).length, "aliases");
