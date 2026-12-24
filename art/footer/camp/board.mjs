/* The camp's live board (plans/footer.md): node art/footer/camp/board.mjs [out]
   writes board.html beside this file, from the site's own parts. */
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { readRelease } from "../../../lib/release.js";
import * as P from "../../../lib/og/picture.js";
const here = new URL("./", import.meta.url), root = new URL("../../../", import.meta.url), read = (f, b = here) => readFileSync(new URL(f, b), "utf8");
const mark = read("src/assets/img/mark/mark.svg", root), kb = mark.slice(mark.indexOf('id="keyboard"')), body = P.MARK_HEAD[0][2];
const inner = (s) => s.slice(s.indexOf(">") + 1, s.lastIndexOf("</svg>")).replace(/ data-part="[^"]*"/g, "");
const head = (character) => inner(P.markSvg({ cut: "head", face: "calm", character, size: 80, disc: false, ink: "var(--ink)", paper: "var(--paper)" }));
export const parts = {
  body, outer: body.slice(0, body.indexOf("Z") + 1), ear: P.MARK_HEAD[1][2], band: P.MARK_BANDANA.map(([, c, d]) => [c, d]),
  faces: Object.fromEntries(["original", "calm", "wink", "sleepy", "proud"].map((id) => [id, [...P.faceParts(id), ...P.farEyeParts(id)].map(([, c, d]) => [c, d])])),
  boardMark: /<path class="paper" d="([^"]+)"/.exec(kb)[1], keys: [...kb.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)].map((x) => x.slice(1).map(Number)),
  beret: P.OWNER_BERET, heads: { chimpanzee: head("chimpanzee"), female: head("female") },
};
const dir = (a) => JSON.parse(execFileSync("node", ["-e", 'import("./src/_data/navigation.js").then(m=>console.log(JSON.stringify(m.default.directory.map(g=>({id:g.id,label:g.label,items:g.items.map(i=>[i.label,i.href])})))))'], { cwd: root, env: { ...process.env, GT_ACCOUNTS: a }, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
const menu = (a) => JSON.parse(execFileSync("node", ["-e", 'import("./src/_data/navigation.js").then(m=>console.log(JSON.stringify([m.default.sections.filter(s=>!s.tool).map(s=>s.label),m.default.barSections.map(s=>[s.id,s.icon])])))'], { cwd: root, env: { ...process.env, GT_ACCOUNTS: a }, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
const site = JSON.parse(read("art/icons/site.json", root)), quotes = JSON.parse(read("src/data/quotes.json", root));
const lines = ["Well done is better than well said.", "The greatest remedy for anger is delay.", "Everything’s got a moral, if only you can find it.", "I can resist everything except temptation.", "Better three hours too soon than a minute too late."].map((t) => quotes.find((q) => q.text === t)).filter(Boolean).map((q) => [q.text.replace(/[‘’]/g, "'"), q.author]);
const rel = readRelease(new URL("src/changelog", root).pathname, true).number, foot = read("../foot.js"), line = foot.slice(foot.indexOf("/* A line to type"));
const data = { m: parts, dirs: { on: dir("1"), off: dir("0") }, menu: { on: menu("1"), off: menu("0") }, lines, rel, icons: Object.fromEntries([...menu("1")[1], ...menu("0")[1], ["you", "you"]].map(([, i]) => [i, site[i].d[24]])) };
const base = read("../page.html"), shell = base.slice(base.indexOf("/* The site, inside its stage. */"), base.indexOf("/*CSS*/")), top = base.slice(base.indexOf("<style>") + 7, base.indexOf("/* The site, inside its stage. */"));
const page = read("page.html").replace("/*TOP*/", () => top).replace("/*SHELL*/", () => shell).replace("/*CSS*/", () => read("camp.css")).replace("/*JS*/", () => `const D=${JSON.stringify(data).replace(/</g, "\\u003c")};\n${read("light.js")}${read("scene.js")}${line}`);
writeFileSync(process.argv[2] || new URL("board.html", here), page);
console.log(`release ${rel}; ${(page.length / 1024).toFixed(0)} KB`);
