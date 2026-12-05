/* Checks for the finished scene: node art/quarters/iso/scene/scene-check.mjs (after scene.mjs).
   1 no NaN in any still or the live page
   2 colors are var() only (the page's token block and the rain and snow masks, which are not seen, aside)
   3 every placed thing has a contact shadow, or a stated reason it needs none
   4 the hands land on the desk keyboard
   5 the near arm stays clear of the face, in every pose the scene uses
   6 reduced motion leaves no running animation (Playwright, reducedMotion: 'reduce', and the page's toggle)
   7 the characters keep their own fixed ink (#1d1c1a) and paper in a room, on both themes and at every hour
   8 the gorilla stands 1.4 floor squares tall (within 0.05)
   9 seated, the legs reach and each sole is on the floor plane (within 2 px)
  10 the dog's run has four distinct frames, all on the page
  11 the switches: the gorilla goes to a switch, the change lands when the hand does, a second press finishes
     the pending change at once, the gorilla is back at the desk, and with reduced motion nothing moves
  12 a change of time fades (a copy fades out over about 600 ms), and changes at once with reduced motion */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildInside, K_MARK, SEAT_DZ, DESK_RAISE } from "./inside.mjs";
import { tokens } from "./lib.mjs";
import { switchPoses } from "./switches.mjs";
import { buildOutside, SEASONS } from "./outside.mjs";
import { POSES, layout, keyContact, deskPose, deskLegs, DOG_POSES, dog } from "./figures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fails = [], ok = [];
const check = (name, pass, detail = "") => (pass ? ok : fails).push(`${name}${detail ? ": " + detail : ""}`);

/* 1 and 2 */
const files = fs.readdirSync(path.join(here, "stills")).filter((f) => f.endsWith(".svg") && !f.startsWith("coats-")) /* the coat board fixes its colors: a coat does not follow the page */.map((f) => path.join("stills", f)).concat(["scene.html"]);
for (const f of files) {
  let s = fs.readFileSync(path.join(here, f), "utf8");
  check(`no NaN in ${f}`, !/NaN|undefined/.test(s.replace(/<script>[\s\S]*?<\/script>/g, "")));
  s = s.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<script>[\s\S]*?<\/script>/g, "").replace(/<mask[\s\S]*?<\/mask>/g, "").replace(/<radialGradient id="\w+rm">[\s\S]*?<\/radialGradient>/g, "");
  if (f.endsWith(".html")) s = (s.match(/<svg[\s\S]*<\/svg>/) || [""])[0];
  const bad = [...s.matchAll(/(?:fill|stroke|stop-color|flood-color)\s*[=:]\s*"?([^";>)]+\)?)/g)].map((m) => m[1].trim()).filter((v) => !/^(var\(--|url\(#|none$)/.test(v));
  check(`var() colors only in ${f}`, bad.length === 0, [...new Set(bad)].slice(0, 5).join(", "));
}

/* 3: shadows */
const sc = buildInside({ S: 64 });
const NO_SHADOW = { pipe: "on the wall, above the stove: the stove's shadow is under it", lever: "a small handle on the stove itself", door: "hung in the doorway, flush with the wall", gorilla: "sits on the stool, which has its shadow", dog: "lies in its bed, which has its shadow" };
for (const q of sc.nodes) {
  const id = q.id || q.node.id;
  check(`inside: ${id} has a contact shadow`, !!q.shadow || !!NO_SHADOW[id], q.shadow ? "" : NO_SHADOW[id] ? "" : "none and no reason");
}
for (const season of SEASONS) {
  const o = buildOutside({ S: 40, season });
  for (const q of o.nodes) check(`outside ${season}: ${q.node.id} has a contact shadow`, !!q.shadow && (q.shadow !== "none" || /snowDrift/.test(q.node.id)), q.shadow || "none");
}

/* 4: the hands on the keyboard. The fingertips (the pose's key contact) map to the keyboard top's middle; each
   hand's own contact must also lie on the keyboard (within its half width, about 0.3 of a square) */
{
  const G = sc.G, S = 64, K = G.K;
  const toScr = ([x, y]) => [G.sx + G.f * (x - G.hip[0]), G.sy + G.f * (y - G.hip[1])];
  const c = toScr(keyContact(G.pose));
  check("hands: the key contact sits on the keyboard's middle", Math.hypot(c[0] - K[0], c[1] - K[1]) < 1, `${Math.hypot(c[0] - K[0], c[1] - K[1]).toFixed(2)} px`);
  G.pose.hands.forEach((h, i) => { const p = toScr([h.at[0] + 30, h.at[1] + 46]); const d = Math.hypot(p[0] - K[0], p[1] - K[1]); check(`hands: hand ${i} lands on the keyboard`, d < 0.3 * S, `${d.toFixed(1)} px from its middle`); });
}

/* 4b: the seated forearm is near level (within 12 degrees), the elbow to the wrist of the near arm */
{
  const [, [j, e]] = layout(sc.G.pose).arm, ang = (Math.atan2(e[1] - j[1], e[0] - j[0]) * 180) / Math.PI;
  check("hands: the seated forearm is within 12 degrees of level", Math.abs(ang) <= 12, `${ang.toFixed(1)} degrees`);
}

/* 5: the near arm clear of the face */
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
const REACH = switchPoses(sc, 64 / K_MARK).REACH;
for (const [name, pose] of [["desk", deskPose(SEAT_DZ, DESK_RAISE)], ...["idle", "walk1", "walk2", "stretch"].map((n) => [n, POSES[n]]), ...Object.entries(REACH).flatMap(([id, ps]) => ps.map((p, i) => [`${id} reach ${i}`, p]))]) {
  const L = layout(pose);
  let min = Infinity;
  for (const [a, b, r0, r1] of L.arm) {
    const r = Math.max(r0, r1);
    for (let i = 0; i < L.face.length; i++) { const p = L.face[i], q = L.face[(i + 1) % L.face.length]; for (let t = 0; t <= 1; t += 0.1) { const pt = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; min = Math.min(min, segDist(pt, a, b) - r); } }
    for (let t = 0; t <= 1; t += 0.1) if (inPoly([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], L.face)) min = -1;
  }
  check(`the near arm clears the face (${name})`, min > 0, `${min.toFixed(1)} units`);
}

/* 7: the characters' ink */
{
  for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night", "rain"]) check(`ink: --sx-mark-ink is #1d1c1a (${m}, ${t})`, tokens(m, t)["sx-mark-ink"] === "#1d1c1a", tokens(m, t)["sx-mark-ink"]);
  check("ink: the paper is #f4f1ea by day", tokens("dark", "day")["sx-mark-paper"] === "#f4f1ea");
  for (const f of fs.readdirSync(path.join(here, "stills")).filter((n) => /^(inside|poses|scale)-/.test(n))) {
    const s = fs.readFileSync(path.join(here, "stills", f), "utf8");
    check(`ink: ${f} draws its characters in the fixed tokens`, !/--ink-c:var\(--q-ink\)/.test(s) && /--ink-c:var\(--sx-mark-ink\)/.test(s));
    check(`ink: ${f} has no brightness dimming on a character`, !/\.(gorilla|dog)\{filter:brightness/.test(s));
  }
  const live = fs.readFileSync(path.join(here, "scene.html"), "utf8");
  check("ink: the live page has no brightness dimming on a character", !/(gorilla|dog)\{filter:brightness/.test(live));
  check("ink: a rim light is defined for dusk and night", /\.t-night \.rimc/.test(live) && /id="mrim"/.test(live));
}

/* 8: scale */
{
  const h = (450 - 52) / K_MARK;
  check("scale: the gorilla stands 1.4 squares tall", Math.abs(h - 1.4) <= 0.05, `${h.toFixed(3)} squares (K_MARK ${K_MARK})`);
}

/* 9: seated legs */
{
  const G = sc.G, legs = deskLegs(G.pose), floorY = sc.R.at(G.u, G.v, 0)[1];
  legs.forEach((l, i) => check(`seated: leg ${i} reaches its ankle`, l.reach, `${l.d.toFixed(1)} of ${l.max} units`));
  G.pose.feet.forEach((ft, i) => { const sole = G.sy + G.f * (ft[1] + 14 - G.hip[1]); check(`seated: sole ${i} is on the floor plane`, Math.abs(sole - floorY) <= 2, `${(sole - floorY).toFixed(2)} px`); });
}

/* 10: the dog's run */
{
  const runs = ["runA", "runB", "runC", "runD"], norm = (s) => s.replace(/dogc\d+/g, "X");
  check("dog: four run frames exist", runs.every((r) => DOG_POSES.includes(r)), DOG_POSES.join(", "));
  const set = new Set(runs.map((r) => norm(dog(r))));
  check("dog: the four run frames differ", set.size === 4, `${set.size} distinct`);
  const live = fs.readFileSync(path.join(here, "scene.html"), "utf8");
  check("dog: the page carries all four", runs.every((r) => live.includes(`data-p="${r}"`)));
}

/* 6: reduced motion */
{
  const { chromium } = createRequire(import.meta.url)("playwright");
  let b;
  try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
  const url = "file://" + path.join(here, "scene.html"), errs = [];
  const ctx = await b.newContext({ reducedMotion: "reduce" });
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => errs.push(e.message));
  await pg.goto(url); await pg.waitForTimeout(400);
  const count = () => pg.evaluate(() => window.sceneRunning() + document.getAnimations().length);
  check("reduced motion: nothing runs on load", (await count()) === 0);
  for (const id of ["walk", "stretch", "door", "greet", "t-night", "s-fire", "s-lights"]) { await pg.click("#" + id); await pg.waitForTimeout(120); }
  check("reduced motion: nothing runs after every button", (await count()) === 0, String(await count()));
  check("reduced motion: the moves still reach their end (the door stands open)", await pg.evaluate(() => document.querySelector('.df[data-a="90"]').getAttribute("visibility") === "visible"));
  await ctx.close();
  const pg2 = await b.newPage();
  pg2.on("pageerror", (e) => errs.push(e.message));
  await pg2.goto(url); await pg2.waitForTimeout(400);
  const n0 = await pg2.evaluate(() => window.sceneRunning());
  await pg2.click("#reduce"); await pg2.waitForTimeout(150);
  const n1 = await pg2.evaluate(() => window.sceneRunning() + document.getAnimations().length);
  check("the page's reduce toggle stops every animation", n0 > 0 && n1 === 0, `${n0} before, ${n1} after`);
  check("no page errors", errs.length === 0, errs.join("; "));
  await b.close();
}

/* 11 and 12: the switches and the fade, in a page that allows motion */
{
  const { chromium } = createRequire(import.meta.url)("playwright");
  let b;
  try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
  const url = "file://" + path.join(here, "scene.html"), errs = [];
  const pg = await b.newPage({ viewport: { width: 1300, height: 900 } });
  pg.on("pageerror", (e) => errs.push(e.message));
  await pg.goto(url); await pg.waitForTimeout(400);
  const st = () => pg.evaluate(() => ({ gor: getComputedStyle(document.getElementById("mGor")).display, desk: getComputedStyle(document.getElementById("deskGor")).display, job: window.sceneJob(), radio: document.getElementById("s-radio").getAttribute("aria-pressed"), fire: document.getElementById("s-fire").getAttribute("aria-pressed"), cls: document.getElementById("room").getAttribute("class") }));
  const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await st(); if (fn(v)) return v; await pg.waitForTimeout(40); } return await st(); };
  // one press: it goes, the change waits for the hand, then the gorilla returns
  await pg.click("#s-radio");
  const s0 = await st();
  check("switch: the button does not change until the hand lands", s0.radio === "false", s0.radio);
  check("switch: the gorilla gets off the stool", (await until((v) => v.gor !== "none" && v.desk === "none", 1500)).desk === "none");
  const landed = await until((v) => v.radio === "true", 9000);
  check("switch: the radio changes when the hand lands", landed.radio === "true" && landed.job === "touch", landed.job);
  check("switch: the radio's class follows", /s-radio/.test(landed.cls));
  const home = await until((v) => v.job === "" && v.desk !== "none", 14000);
  check("switch: the gorilla sits at the desk again", home.desk !== "none" && home.gor === "none", `${home.job} ${home.desk} ${home.gor}`);
  // a second press on the way: the pending change lands at once
  await pg.click("#s-lamp"); await pg.waitForTimeout(500);
  const mid = await st();
  check("switch: still pending at half a second", mid.job === "walk" || mid.job === "up", mid.job);
  await pg.click("#s-fire");
  const after = await st();
  check("switch: a second press finishes the pending change at once", (await pg.getAttribute("#s-lamp", "aria-pressed")) === "true" && /s-lamp/.test(after.cls));
  const fin = await until((v) => v.fire === "true" && v.job === "touch", 12000);
  check("switch: the new change starts from where the gorilla is and lands", fin.fire === "true");
  const home2 = await until((v) => v.job === "" && v.desk !== "none", 20000);
  check("switch: back at the desk after two switches", home2.desk !== "none");
  // the fade
  await pg.click("#t-night");
  const ghost = await pg.evaluate(() => { const g = document.querySelectorAll(".ghost"); return { n: g.length, o: g.length ? +g[0].style.opacity : 0 }; });
  check("fade: a copy of the old look is fading over the new", ghost.n === 2 && ghost.o > 0, JSON.stringify(ghost));
  await pg.waitForTimeout(260);
  const g1 = await pg.evaluate(() => (document.querySelector(".ghost") ? +document.querySelector(".ghost").style.opacity : -1));
  check("fade: it is partway at 260 ms", g1 > 0 && g1 < 0.95, String(g1));
  await pg.waitForTimeout(700);
  check("fade: it is gone after about 600 ms", (await pg.evaluate(() => document.querySelectorAll(".ghost").length)) === 0);
  check("no page errors in the switch and fade runs", errs.length === 0, errs.join("; "));
  await pg.close();
  // reduced motion: at once, and the gorilla stays at the desk
  const ctx = await b.newContext({ reducedMotion: "reduce" });
  const rp = await ctx.newPage();
  rp.on("pageerror", (e) => errs.push(e.message));
  await rp.goto(url); await rp.waitForTimeout(300);
  await rp.click("#s-fire"); await rp.click("#t-dusk");
  const r = await rp.evaluate(() => ({ fire: document.getElementById("s-fire").getAttribute("aria-pressed"), gor: getComputedStyle(document.getElementById("mGor")).display, ghosts: document.querySelectorAll(".ghost").length, t: document.getElementById("room").getAttribute("class") }));
  check("reduced motion: a switch changes at once and the gorilla stays at the desk", r.fire === "true" && r.gor === "none", JSON.stringify(r));
  check("reduced motion: the time changes at once with no fade", r.ghosts === 0 && /t-dusk/.test(r.t), JSON.stringify(r));
  await ctx.close();
  await b.close();
}

console.log(ok.length + " passed");
if (fails.length) { console.log(fails.length + " failed:\n  " + fails.join("\n  ")); process.exit(1); }
console.log("scene-check: all passed");
