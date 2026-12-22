/* Draws the whole family (masters, places, signs) and writes family.json: the table of meanings with every drawing. */
import { writeFileSync, existsSync } from "node:fs";
import { MASTERS, drawMaster } from "./masters.mjs";
import { PLACES } from "./places.mjs";
import { N } from "./pen20.mjs";
const SIGNS = existsSync(new URL("./signs.mjs", import.meta.url)) ? (await import("./signs.mjs")).SIGNS : {};
const only = process.argv[2] === "--only" ? process.argv[3].split(",") : null;
const AT = { practice: ["/menu/practice/"], compete: ["/menu/compete/"], library: ["/menu/library/"], learn: ["/menu/learn/"], you: ["/menu/you/"], bests: ["/stats/#mode-bests"], missions: ["/you/missions/"], today: ["/you/missions/#today"], leaderboards: ["/leaderboards/"], wordlists: ["/wordlists/"], lessons: ["/lessons/"], shop: ["/you/shop/"] };
const out = {};
const add = (id, kind, e, draw, on) => { if (only && !only.includes(id)) return; const o = (out[id] = { name: e.name, kind, idea: e.idea, at: e.at || [], words: e.words || "", d: {} }); for (const s of [16, 20, 24, 48]) { o.d[s] = draw(s, false); if (on) o.d[s + "on"] = draw(s, true); } };
for (const [id, e] of Object.entries(MASTERS)) add(id, "place", { ...e, at: AT[id] }, (s, on) => drawMaster(id, s, on), true);
for (const [set, kind] of [[PLACES, "place"], [SIGNS, "sign"]]) for (const [id, e] of Object.entries(set)) { try { add(id, kind, e, (s, on) => { const t = new N(s, on); e.draw(t); return t.out(); }, kind === "place"); } catch (x) { console.log("ERROR", id, x.message.slice(0, 120)); } }
writeFileSync(new URL("./family.json", import.meta.url), JSON.stringify(out) + "\n");
console.log(Object.keys(out).length, "icons");
