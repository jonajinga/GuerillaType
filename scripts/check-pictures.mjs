#!/usr/bin/env node
/* check-pictures: release 38, pictures drawn from the mark and the
   mascot (plans/boards.md, A1 to A10).

     N. Node only.
        - lib/og/picture.js draws src/assets/img/mark/mark.svg, the redraw
          the owner approved: every path of its head, bandana, face and
          keyboard layers is the file's, and the colors are the file's
          three (ink, paper and bandana).
        - Ten faces and nine bandanas, as the owner approved them on 14
          November 2026; a face changes only the eye, the mouth and the
          lip; a colored bandana keeps its paper band line.
        - Each bandana's color stands apart from the ink of the light and
          the dark theme (2.5 to 1 or more).
        - A picture id reads and writes back; anything not made here is
          none. The site's summary, the Worker and lib/og/picture.js agree
          on the shape of an id.
        - A shared run's link keeps a picture only beside a handle, and
          its card draws the mark's picture beside the handle.
     B. In a browser, with BASE_URL:
        - /you/picture/: no picture at first, the letter disc; a face
          saves a picture at once, in the profile; the bandana and the cut
          change it; No picture goes back to none.
        - /menu/you/yours/: the Your picture row names the picture.
        - The 404 page and the offline page show the mascot, hidden from
          screen readers; Settings has The gorilla on a new best, on.

   Usage: node scripts/check-pictures.mjs   (N only)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-pictures.mjs
          (npm run pictures) */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(".");
const BASE = (process.env.BASE_URL || "").replace(/\/+$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(join(ROOT, p)).href);
const read = (p) => readFileSync(join(ROOT, p), "utf8");

const P = await mod("lib/og/picture.js");

console.log("\nN. The drawing, the choices and the ids");
{
  const svg = read("src/assets/img/mark/mark.svg");
  const norm = (d) => d.replace(/\s+/g, " ").trim();
  const byId = (id) => { const m = new RegExp(`<path id="${id}" class="([a-z-]+)" d="([^"]+)"`).exec(svg); return m ? [m[1], norm(m[2])] : null; };
  const named = [...P.MARK_BANDANA, ...P.MARK_FACE];
  for (const [id, cls, d] of named) {
    const f = byId(id);
    chk(!!f && f[0] === cls && f[1] === norm(d), `mark.svg: ${id} is the file's (${cls})`);
  }
  /* The head's two paths and the keyboard have no id in the file: in order. */
  const head = svg.slice(svg.indexOf('<g id="head">'), svg.indexOf('<g id="bandana">'));
  const headDs = [...head.matchAll(/ d="([^"]+)"/g)].map((m) => norm(m[1]));
  chk(headDs.length === 2 && headDs[0] === norm(P.MARK_HEAD[0][2]) && headDs[1] === norm(P.MARK_HEAD[1][2]), "mark.svg: the head and the ear are the file's");
  const kb = svg.slice(svg.indexOf('<g id="keyboard">'));
  const kbDs = [...kb.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => norm(m[1]));
  chk(kbDs[0] === norm(P.MARK_KEYBOARD[0][2]) && kbDs[1] === norm(P.MARK_KEYBOARD[1][2]), "mark.svg: the keyboard and the G are the file's");
  const rects = [...kb.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  chk(JSON.stringify(rects) === JSON.stringify(P.MARK_KEYS), "mark.svg: the ten keys are the file's");

  chk(P.FACES.map((f) => f.id).join() === "original,determined,surprised,wink,calm,grin,sleepy,skeptical,proud,tired", "ten faces, the six approved first");
  chk(P.BANDANAS.length === 9 && P.BANDANAS[0].id === "own" && !P.BANDANAS[0].color && P.BANDANAS.slice(1).every((b) => /^#[0-9A-F]{6}$/.test(b.color)), "nine bandanas: the mark's own and eight colors");
  const base = P.faceParts("original").map((p) => p[0]).join();
  chk(base === P.MARK_FACE.map((p) => p[0]).join(), "the original face is the mark's face");
  for (const f of P.FACES) {
    const parts = P.faceParts(f.id);
    const changed = parts.filter(([id, , d]) => { const o = P.MARK_FACE.find((x) => x[0] === id); return !o || o[2] !== d; }).map((p) => p[0]);
    const kept = P.MARK_FACE.filter(([id]) => !["eye", "smile", "lip"].includes(id)).every(([id, , d]) => parts.some((p) => p[0] === id && p[2] === d));
    chk(kept && changed.every((id) => ["eye", "smile", "lip", "mouth", "teeth"].includes(id)), `${f.id}: only the eye, the mouth and the lip change`, changed.join());
  }
  /* A colored bandana: the band and tails in its color, the band line paper. */
  const s = P.markSvg({ face: "grin", band: "teal", ink: "#111111", paper: "#ffffff" });
  chk(/data-part="band" fill="#1F8585"/.test(s) && /data-part="tail-upper" fill="#1F8585"/.test(s) && /data-part="band-line" fill="#ffffff"/.test(s), "a colored bandana keeps its paper band line");
  const own = P.markSvg({ band: "own", ink: "#111111", paper: "#ffffff" });
  chk(/data-part="band" fill="#111111"/.test(own), "the mark's own bandana is ink");
  chk(/var\(--pic-ink/.test(P.markSvg({})) && /var\(--pic-paper/.test(P.markSvg({})), "in the page, ink and paper are the theme's");
  const colors = new Set([...P.markSvg({ cut: "whole", face: "grin", band: "red", ink: "#000001", paper: "#fffffe" }).matchAll(/fill="([^"]+)"/g)].map((m) => m[1]));
  chk([...colors].every((c) => ["#000001", "#fffffe", "#C8372D"].includes(c)), "three colors only: ink, paper and the bandana", [...colors].join());

  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const L = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
  const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const tok = read("src/assets/css/partials/tokens.css");
  const fg0 = [...tok.matchAll(/--fg-0:\s*(#[0-9A-Fa-f]{6})/g)].map((m) => m[1]);
  const inks = [...new Set(["#111111", "#EDEDED", ...fg0.slice(0, 2)])];
  for (const b of P.BANDANAS.slice(1)) {
    const worst = Math.min(...inks.map((i) => ratio(b.color, i)));
    chk(worst >= 2.5, `${b.id} stands apart from the light and dark ink`, worst.toFixed(2));
  }

  for (const id of ["m:head:grin:teal", "m:whole:original:own", "bg:twilight", "bg:cover:moby-dick"]) {
    chk(P.pictureId(P.parsePicture(id)) === id, `reads and writes back: ${id}`);
  }
  for (const bad of ["", "m:head:grin", "m:head:nope:teal", "m:side:grin:teal", "m:head:grin:mauve", "https://x.example/a.png", "bg:<b>", "bg:a:b:c", 7, null]) {
    chk(P.parsePicture(bad) === null, `none: ${JSON.stringify(bad)}`);
  }
  chk(P.markLabel(P.parsePicture("m:head:grin:teal")) === "Grin, teal" && P.markLabel(P.parsePicture("m:whole:original:own")) === "Original, whole mark", "a picture's name");
  chk(P.bandanasFor([]).length === 9, "no season tier adds a bandana yet");

  /* One shape of id in three places. */
  const S = await mod("src/assets/js/engine/public-summary.js");
  const wre = /export const PICTURE_RE = (\/.+\/);/.exec(read("workers/api/src/social/common.ts"));
  chk(!!wre && wre[1] === String(S.PICTURE_RE), "the Worker and the site's summary hold the same shape");
  const ids = ["m:head:grin:teal", "bg:twilight", "bg:cover:moby-dick", "m:x:y:z", "bg:", "m:head:grin", "hello", "bg:a:b:c"];
  chk(ids.every((id) => !P.parsePicture(id) || S.PICTURE_RE.test(id)), "every id lib/og/picture.js reads passes the Worker's shape");
  const prof = { preferences: { picture: "m:head:calm:gold" } };
  chk(S.buildSummary(prof).pic === "m:head:calm:gold" && !("pic" in S.buildSummary({ preferences: {} })) && !("pic" in S.buildSummary({ preferences: { picture: "javascript:x" } })), "the public summary carries the picture, and only a picture");

  /* A shared run. */
  const R = await mod("lib/og/r-meta.js");
  const V = await mod("lib/og/validate.js");
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal") === "v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m%3Ahead%3Agrin%3Ateal", "a run's link keeps a picture beside a handle", R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal"));
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&pic=m:head:grin:teal") === "v=1&wpm=80&acc=97", "and drops one with no handle");
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=evil") === "v=1&wpm=80&acc=97&by=SteadyHeron208", "and drops one it cannot draw, keeping the run");
  const C = await mod("lib/og/card.js");
  const card = (q) => JSON.stringify(C.buildCard(V.validate(new URLSearchParams(q))));
  chk(card("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal").includes("data:image/svg+xml;base64,"), "the card draws the sharer's picture beside the handle");
  chk(!card("v=1&wpm=80&acc=97&by=SteadyHeron208").includes("data:image/svg+xml;base64,"), "and none without one");
}

if (BASE) {
  console.log("\nB. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const pref = () => page.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("gt:profiles") || localStorage.getItem(Object.keys(localStorage).find((k) => /profiles$/.test(k)) || "") || "[]");
    const act = JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /active-profile$/.test(k)) || "") || "null");
    const p = ps.find((x) => x.id === act) || ps[0];
    return p && p.preferences ? p.preferences.picture : undefined;
  });

  await page.goto(BASE + "/you/picture/", { waitUntil: "networkidle" });
  chk(await page.locator('input[name="picture-face"]').count() === 10, "ten faces to choose");
  chk(await page.locator('input[name="picture-band"]').count() === 9, "nine bandanas to choose");
  chk(await page.locator('input[name="picture-cut"]').count() === 2, "two cuts");
  chk((await page.locator("#picture-name").textContent()).trim() === "None", "none at first");
  chk(!(await pref()), "nothing stored at first");
  await page.locator("#picture-face-grin").check();
  await page.waitForTimeout(200);
  chk(await pref() === "m:head:grin:own", "a face saves a picture at once", await pref());
  chk((await page.locator("#picture-name").textContent()).trim() === "Grin", "and names it");
  chk(await page.locator('[data-picture-preview][data-pic="mark"] svg').count() === 1, "the preview draws it");
  await page.locator("#picture-band-teal").check();
  await page.locator("label:has(#picture-cut-whole)").click();
  await page.waitForTimeout(200);
  chk(await pref() === "m:whole:grin:teal", "the bandana and the cut change it", await pref());
  chk(await page.locator(".picture-tile__pic").first().evaluate((el) => el.innerHTML.includes("#1F8585")), "the faces are shown in the chosen bandana");
  await page.goto(BASE + "/menu/you/yours/", { waitUntil: "networkidle" });
  chk((await page.locator("[data-you-picture-value]").first().textContent()).trim() === "Grin, teal, whole mark", "the You row names the picture", await page.locator("[data-you-picture-value]").first().textContent());
  chk(await page.locator('[data-you-picture][data-pic="mark"] svg').first().count() === 1, "the You row draws it");
  await page.goto(BASE + "/you/picture/", { waitUntil: "networkidle" });
  await page.locator("#picture-none").click();
  await page.waitForTimeout(200);
  chk(!(await pref()), "No picture goes back to none");
  chk(await page.locator("#picture-none").isHidden(), "and the button goes");

  for (const [url, face] of [["/404.html", "skeptical"], ["/offline/", "sleepy"]]) {
    await page.goto(BASE + url, { waitUntil: "load" });
    const m = page.locator(`.mascot[data-mascot="${face}"] svg[aria-hidden="true"]`);
    chk(await m.count() === 1, `${url}: the mascot, ${face}, hidden from screen readers`);
  }
  await page.goto(BASE + "/settings/", { waitUntil: "networkidle" });
  const sw = page.locator("#pref-cardMascot");
  /* Settings marks its switches once its module has mounted, which can
     come after the network is quiet on a busy machine. */
  await page.waitForFunction(() => { const el = document.getElementById("pref-cardMascot"); return !!el && el.checked; }, null, { timeout: 8000 }).catch(() => {});
  chk(await sw.count() === 1 && await sw.isChecked(), "Settings: The gorilla on a new best, on");
  chk(!errors.length, "no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\nB. skipped (no BASE_URL)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
