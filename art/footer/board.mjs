/* The footer's boards (plans/footer.md): one page where the three
   directions stand at every width, in both themes, in every state, made
   from the site's own mark, navigation, icons, colors, and lines.
   node art/footer/board.mjs [out]     writes board.html beside this file */
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { readRelease } from "../../lib/release.js";
import * as P from "../../lib/og/picture.js";
const here = new URL("./", import.meta.url), root = new URL("../../", import.meta.url);
const read = (f, b = here) => readFileSync(new URL(f, b), "utf8");
const mark = read("src/assets/img/mark/mark.svg", root);
const kb = mark.slice(mark.indexOf('id="keyboard"'));
const m = {
  body: P.MARK_HEAD[0][2], ear: P.MARK_HEAD[1][2],
  band: P.MARK_BANDANA.map(([, c, d]) => [c, d]),
  faces: Object.fromEntries(["original", "calm", "wink"].map((id) => [id, [...P.faceParts(id), ...P.farEyeParts(id)].map(([, c, d]) => [c, d])])),
  boardMark: /<path class="paper" d="([^"]+)"/.exec(kb)[1],
  keys: [...kb.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)].map((x) => x.slice(1).map(Number)),
};
const dir = (a) => JSON.parse(execFileSync("node", ["-e", 'import("./src/_data/navigation.js").then(m=>console.log(JSON.stringify(m.default.directory.map(g=>({id:g.id,label:g.label,items:g.items.map(i=>[i.label,i.href])})))))'], { cwd: root, env: { ...process.env, GT_ACCOUNTS: a }, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
const site = JSON.parse(read("art/icons/site.json", root)), icon = (n, z = 20) => { const i = site[n] && site[n].d[z]; if (!i) throw new Error(`no icon ${n} at ${z}`); return i; };
const chev = read("src/assets/img/icons/chevron-down.svg", root).replace(/ xmlns="[^"]+"/, ' aria-hidden="true"'), ret = read("src/assets/img/icons/return.svg", root).replace(/ xmlns="[^"]+"/, ' aria-hidden="true"');
const quotes = JSON.parse(read("src/data/quotes.json", root)), want = ["Well done is better than well said.", "The greatest remedy for anger is delay.", "Everything’s got a moral, if only you can find it.", "I can resist everything except temptation.", "Better three hours too soon than a minute too late."];
const lines = want.map((t) => quotes.find((q) => q.text === t)).filter(Boolean).map((q) => [q.text.replace(/[‘’]/g, "'"), q.author]);
const rel = readRelease(new URL("src/changelog", root).pathname, true).number;
const tip = (() => { try { return /^title: *"?(.*?)"?$/m.exec(read(`src/changelog/release-${rel}.md`, root))[1]; } catch { return ""; } })();
const data = { m, dirs: { on: dir("1"), off: dir("0") }, chev, ret, lines, rel, tip, tabs: ["practice", "compete", "library", "play", "learn", "you"].map((n) => [n, icon(n, 24)]), heart: icon("heart", 20) };
const page = read("page.html").replace("/*CSS*/", () => read("foot.css") + read("others.css")).replace("/*JS*/", () => `const D=${JSON.stringify(data).replace(/</g, "\\u003c")};\n${read("foot.js")}${read("camp.js")}`);
writeFileSync(process.argv[2] || new URL("board.html", here), page);
console.log(`release ${rel}: ${tip}; ${lines.length} lines; ${(page.length / 1024).toFixed(0)} KB`);
