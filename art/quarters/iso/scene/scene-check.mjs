/* Checks for the finished scene: node art/quarters/iso/scene/scene-check.mjs (after scene.mjs).
   1 no NaN in any still or the live page
   2 colors are var() only (the page's token block and the rain and snow masks, which are not seen, aside)
   3 every placed thing has a contact shadow, or a stated reason it needs none
   4 the hands land on the desk keyboard
   5 the near arm stays clear of the face, in every pose the scene uses
   6 reduced motion leaves no running animation (Playwright, reducedMotion: 'reduce', and the page's toggle) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildInside } from "./inside.mjs";
import { buildOutside, SEASONS } from "./outside.mjs";
import { POSES, layout, keyContact, deskPose } from "./figures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fails = [], ok = [];
const check = (name, pass, detail = "") => (pass ? ok : fails).push(`${name}${detail ? ": " + detail : ""}`);

/* 1 and 2 */
const files = fs.readdirSync(path.join(here, "stills")).filter((f) => f.endsWith(".svg")).map((f) => path.join("stills", f)).concat(["scene.html"]);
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

/* 5: the near arm clear of the face */
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
for (const [name, pose] of [["desk", deskPose(98)], ...["idle", "walk1", "walk2", "stretch"].map((n) => [n, POSES[n]])]) {
  const L = layout(pose);
  let min = Infinity;
  for (const [a, b, r0, r1] of L.arm) {
    const r = Math.max(r0, r1);
    for (let i = 0; i < L.face.length; i++) { const p = L.face[i], q = L.face[(i + 1) % L.face.length]; for (let t = 0; t <= 1; t += 0.1) { const pt = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; min = Math.min(min, segDist(pt, a, b) - r); } }
    for (let t = 0; t <= 1; t += 0.1) if (inPoly([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], L.face)) min = -1;
  }
  check(`the near arm clears the face (${name})`, min > 0, `${min.toFixed(1)} units`);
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

console.log(ok.length + " passed");
if (fails.length) { console.log(fails.length + " failed:\n  " + fails.join("\n  ")); process.exit(1); }
console.log("scene-check: all passed");
