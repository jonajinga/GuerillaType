#!/usr/bin/env node
/* A keyboard made real (keyboards/make.js, phone-model.js, pages/make-real.js;
   plans/keyboards-free.md, release 10): the files are whole, at their true size,
   and a board read back from one is the board that was saved.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-keyboard-real.mjs */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import * as M from "../src/assets/js/keyboards/make.js";
import { placesOf } from "../src/assets/js/viz/board-forms.js";
import { UNIT } from "../src/assets/js/viz/free-board.js";
import { handPlaces } from "../src/assets/js/keyboards/hand-form.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

console.log("\nThe files");
const boards = [...["60", "75", "tkl", "full", "split", "ortho", "typewriter", "staggered"].map((f) => [f, placesOf(f)]), ["hands", handPlaces({})]];
const off = boards.filter(([, P]) => { const b = M.fromKeys(M.toKeys(P, "x")); return !b || b.length !== P.length || b.some((k, i) => k.key !== P[i].key || Math.abs(k.x - P[i].x) > 1 || Math.abs(k.y - P[i].y) > 1 || k.w !== P[i].w || k.h !== P[i].h || k.r !== P[i].r); });
chk(!off.length, "a board saved and opened again is the same board, every shape", off.map((o) => o[0]).join());
const loose = M.fromKeys('["~\\n`","!\\n1",{w:2},"Backspace"],\n[{w:1.5},"Tab","Q",{x:0.25},"W"],[{r:15,rx:5,ry:3,y:-1},"Enter",{d:true},"a note"]');
chk(loose && loose.map((k) => k.key).join() === "Backquote,Digit1,_backspace,_tab,KeyQ,KeyW,_enter" && loose[2].w === 128 && loose[5].x === Math.round(3.25 * UNIT) && loose[6].r === 15, "a file with no outer brackets and bare names is read, with its gaps, turns and notes", JSON.stringify(loose));
chk(["", "{}", "[]", "null", '"x"', "[[{}]]", "<svg/>"].every((t) => M.fromKeys(t) === null), "what is not a board is refused");
const many = M.fromKeys(JSON.stringify([Array(5000).fill("A")]));
chk(many && many.length <= 120, "a huge file is held to the most a board may have", many && many.length);
const solids = [...boards.map(([f, P]) => [f, M.closed(M.caseStl(P))]), ...[1, 1.25, 1.5, 1.75, 2, 2.25, 2.75, 6.25].map((w) => [`cap ${w}`, M.closed(M.capStl(w))])];
chk(solids.every(([, s]) => s.open === 0 && s.volume > 500), "every case and keycap is a closed solid, right way out", solids.filter(([, s]) => s.open || s.volume <= 500).map(([n, s]) => `${n} ${s.open} ${s.volume}`).join());
const plate = M.plateSvg(placesOf("60")), hole = /id="holes".*?d="M([\d.-]+) ([\d.-]+)L([\d.-]+)/.exec(plate);
chk(Math.abs(hole[3] - hole[1] - 14) < 0.01 && /width="[\d.]+mm"/.test(plate) && (plate.match(/M/g) || []).length === 61 * 2 + 5 * 2, "a plate has a 14 mm hole for each switch, and two for each wide key's stabilizer", `${hole && hole[3] - hole[1]} ${(plate.match(/M/g) || []).length}`);
const pages = boards.map(([f, P]) => [f, M.paperPages(P)]);
chk(pages.every(([, p]) => p.length >= 1 && p.length <= 6 && p.every((s) => s.includes('width="250mm"') && s.includes("h100m0") && s.includes("viewBox"))), "each sheet of paper carries a 100 mm rule", pages.map(([f, p]) => `${f} ${p.length}`).join());

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [], out = [];
const ctx = await browser.newContext({ serviceWorkers: "block", acceptDownloads: true, viewport: { width: 1000, height: 800 } }), p = await ctx.newPage();
await pageModules(ctx);
p.on("pageerror", (e) => errors.push(e.message)); p.on("request", (r) => { if (r.method() !== "GET") out.push(r.url()); });
await p.addInitScript(() => { window.print = () => { window.top.__printed = document.documentElement.outerHTML; }; });
console.log("\nOn the workbench");
await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" });
await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 });
const saved = async (id) => { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click(id)]); return [d.suggestedFilename(), readFileSync(await d.path())]; };
await p.evaluate(() => document.getElementById("wb-builds").showModal());
await p.click("#wb-real-go"); await p.waitForSelector("#wb-real[open]");
await p.click("#wb-real-paper"); await p.waitForFunction(() => window.__printed, null, { timeout: 15000 });
const paper = await p.evaluate(() => { const s = document.getElementById("wb-paper").contentDocument.querySelector("svg"), r = s.getBoundingClientRect(), k = s.querySelector("rect[rx]").getBoundingClientRect(); return [r.width / (96 / 25.4), k.width / (96 / 25.4)]; });
chk(Math.abs(paper[0] - 250) < 0.2 && Math.abs(paper[1] - 18.05) < 0.6, "the sheet prints at its true size", paper.join());
const full = await p.evaluate(async () => { const m = await import(__mod("/assets/js/keyboards/make.js")), f = await import(__mod("/assets/js/keyboards/hand-form.js")), d = document.createElement("div"); d.innerHTML = m.paperPages(f.handPlaces({}))[1]; document.body.append(d); const s = d.firstChild, b = s.getBoundingClientRect(), bad = [...s.querySelectorAll("tspan")].filter((t) => t.getNumberOfChars() && s.viewBox.baseVal.x + s.viewBox.baseVal.width < t.getEndPositionOfChar(t.getNumberOfChars() - 1).x).length; d.remove(); return [bad, b.width > 0]; });
chk(full[0] === 0 && full[1], "the words beside the rule stay on the paper", full.join());
const [, glb] = await saved("#wb-real-model"), v = new DataView(glb.buffer, glb.byteOffset), js = JSON.parse(glb.subarray(20, 20 + v.getUint32(12, true)).toString()), a = js.accessors[0], wide = (a.max[0] - a.min[0]) * 1000;
const want = await p.evaluate(async () => { const svg = document.getElementById("tt-live-keyboard-svg"); return svg.querySelectorAll(".live-kb__key").length; });
chk(v.getUint32(0, true) === 0x46546c67 && v.getUint32(8, true) === glb.length && wide > 270 && wide < 330 && a.min[1] === 0 && a.max[1] * 1000 < 25 && a.count % 3 === 0, "the model is a whole file, as wide as a real keyboard, and stands on its base", `${wide} ${JSON.stringify(a.max)} ${want}`);
/* Its faces look outward: the solid's volume, taken from its triangles, is more than nothing. */
{ const o = 28 + v.getUint32(12, true); let vol = 0; const f = (i) => [0, 1, 2].map((k) => glb.readFloatLE(o + (i * 3 + k) * 4)); for (let i = 0; i < a.count; i += 3) { const [q, r, s] = [f(i), f(i + 1), f(i + 2)]; vol += (q[0] * (r[1] * s[2] - r[2] * s[1]) - q[1] * (r[0] * s[2] - r[2] * s[0]) + q[2] * (r[0] * s[1] - r[1] * s[0])) / 6; } chk(vol > 0, "its faces look outward", vol); }
const usdz = await p.evaluate(async () => { const [m, page] = await Promise.all([import(__mod("/assets/js/keyboards/phone-model.js")), 0]); const b = await m.usdz({ layout: "qwerty", look: { shape: "staggered", keys: "numbers", labels: "lower", profile: "low" }, colors: { a: "#eee", m: "#999", s: "#eee", x: "#4a5", case: "#333" }, material: "plastic", mat: "", ground: 0.8 }); const u = new Uint8Array(await b.arrayBuffer()), d = new DataView(u.buffer), at = []; let o = 0; while (d.getUint32(o, true) === 0x04034b50) { const n = d.getUint16(o + 26, true), x = d.getUint16(o + 28, true), len = d.getUint32(o + 18, true), s = o + 30 + n + x; at.push([new TextDecoder().decode(u.subarray(o + 30, o + 30 + n)), s % 64, d.getUint16(o + 8, true)]); o = s + len; } return at; });
chk(JSON.stringify(usdz) === '[["keyboard.usda",0,0],["look.png",0,0]]', "the phone's own form has its files on their lines, with nothing squeezed", JSON.stringify(usdz));
const [sn, sticker] = await saved("#wb-real-sticker"), size = [sticker.readUInt32BE(16), sticker.readUInt32BE(20)];
const dots = await p.evaluate(async (b64) => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); const at = (x, y) => [...g.getImageData(x, y, 1, 1).data]; let e = 0; while (at(e, i.height >> 1)[3] < 250) e++; return [at(0, 0)[3], at(e + 4, i.height >> 1), at(i.width >> 1, i.height >> 1)[3]]; }, sticker.toString("base64"));
chk(size[0] === 3000 && dots[0] === 0 && dots[1].join() === "255,255,255,255" && dots[2] === 255 && /sticker\.png$/.test(sn), "a sticker is clear round the keyboard, with a white edge", JSON.stringify([sn, size, dots]));
const [kn, keys] = await saved("#wb-real-keys"), [, stl] = await saved("#wb-real-case"), [, svg] = await saved("#wb-real-plate");
await p.selectOption("#wb-real-wide", "2.25"); const [cn] = await saved("#wb-real-cap");
chk(stl.length === 84 + stl.readUInt32LE(80) * 50 && String(svg).startsWith("<svg") && cn === "guerillatype-keycap-2.25.stl" && /-keys\.json$/.test(kn), "the plate, the case and the keycap are saved", `${kn} ${cn}`);
await p.setInputFiles("#wb-real-file", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("not a board") });
await p.waitForFunction(() => /does not hold key positions/.test(document.getElementById("wb-real-note").textContent)); chk(true, "a wrong file is refused in words");
await p.setInputFiles("#wb-real-file", { name: "x.json", mimeType: "application/json", buffer: Buffer.from(M.toKeys(handPlaces({}), "hands")) });
await p.waitForFunction(() => /has \d+ keys/.test(document.getElementById("wb-real-note").textContent));
const worn = await p.evaluate(async () => { const q = (await import(__mod("/assets/js/profiles.js"))).getActive().preferences; return [Object.keys(q.freeBoards || {}).length, document.querySelectorAll("#tt-live-keyboard-svg [data-place]").length]; });
chk(worn[0] === 1 && worn[1] === handPlaces({}).length && JSON.stringify(M.fromKeys(String(keys)).length) > 40, "a board from a file is on the workbench and kept", JSON.stringify(worn));
/* On a phone every word fits its key (release 819). Where the drawing is so
   narrow that one would be under 6 px it is left off the key, as in a window
   200 px wide; a saved picture has every word all the same. */
await p.evaluate(async () => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ["keyboard-form-tkl"], settings: {} }] } }; q.depot = { bought: { "keyboard-form-tkl": { at: "2026-12-01T00:00:00.000Z", price: 50 } } }; return q; }); });
await p.setViewportSize({ width: 390, height: 844 });
await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 60, null, { timeout: 20000 });
const offNow = () => p.evaluate(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__lbl--mod[data-off]").length);
const onPhone = await offNow(); await p.setViewportSize({ width: 200, height: 800 });
await p.waitForFunction(() => document.querySelector("#tt-live-keyboard-svg .live-kb__lbl--mod[data-off]"), null, { timeout: 10000 }).catch(() => {});
chk(onPhone === 0, "on a phone no key's word is left off", `${onPhone} left off`);
const wordy = await p.evaluate(async () => { const [L, P] = await Promise.all(["/assets/js/viz/live-keyboard.js", "/assets/js/keyboards/picture.js"].map((x) => import(__mod(x)))), svg = document.getElementById("tt-live-keyboard-svg"), host = document.getElementById("tt-live-keyboard"), off = () => svg.querySelectorAll(".live-kb__lbl--mod[data-off]").length, before = off(), text = L.atFullSize(() => P.pictureSvg(host, svg, { bare: true, pad: 0 })); const hidden = [...new DOMParser().parseFromString(text, "image/svg+xml").querySelectorAll("text")].filter((t) => t.textContent.trim() && (/display: *none|visibility: *hidden/.test(t.getAttribute("style") || ""))).length; return { before, hidden, after: off() }; });
chk(wordy.before > 0 && wordy.hidden === 0 && wordy.after === wordy.before, "a saved picture has every key's word, whatever the screen, and the page stays as it was", JSON.stringify(wordy));
await p.evaluate(() => document.getElementById("wb-real-go").click()); await p.waitForSelector("#wb-real[open]");
/* A browser can give 44 px as 43.99999 or 44.00002, so a height is read to the hundredth. */
const cut = await p.evaluate(() => [...document.querySelectorAll("#wb-real .glist__row, #wb-real select")].filter((e) => { const r = e.getBoundingClientRect(); return Math.round(r.height * 100) / 100 < 44 || e.scrollWidth > e.clientWidth + 1; }).map((e) => `${e.id} ${e.getBoundingClientRect().height} ${e.scrollWidth}/${e.clientWidth}`));
chk(!cut.length, "every row is 44 px tall and none is cut", cut.join());
chk(!errors.length && !out.length, "no errors, and nothing is sent", [...errors, ...out].join(" "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
