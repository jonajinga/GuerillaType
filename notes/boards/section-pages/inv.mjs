import { readFileSync } from "node:fs";
import { sectionOf } from "../../src/assets/js/nav-current.js";
const dir = process.argv[2];
const xml = readFileSync(dir + "/sitemap.xml", "utf8");
const urls = [...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const by = {};
for (const u of urls) { const s = sectionOf(u) || "none"; const top = u.split("/").slice(0, 3).join("/") + "/"; const depth = u.split("/").filter(Boolean).length; (by[s] ||= {}); const k = depth <= 1 ? u : (depth === 2 && /^\/(you|settings|leaderboards|practice|menu|town|library\/(dictionary|encyclopedia))/.test(u) ? u : top.replace(/\/$/, "/*")); by[s][k] = (by[s][k] || 0) + 1; }
for (const s in by) console.log("\n== " + s + "\n" + Object.entries(by[s]).map(([k, n]) => (n > 1 ? `${k} x${n}` : k)).join("  "));
console.log("\ntotal", urls.length);
