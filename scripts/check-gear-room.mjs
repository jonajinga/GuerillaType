#!/usr/bin/env node
/* check-gear-room: a picture's gear never covers the words beside or
   under it (release 220; the owner, November 29, 2026, with a screenshot:
   under a picture wearing the rank patch and the dog tags, the name line
   was covered by the gear that hangs below the disc).

     N. Node, with Chromium (no site needed):
        - lib/og/gear-reach.js holds the boxes scripts/gear-reach.mjs
          measures now: every frame's and piece of gear's painted box on
          every head, large and small. A drawing changed without the
          boxes fails here.
        - It agrees with lib/og/outfit-core.js (MAX_GEAR and the wide,
          ring and circle boxes) and with components/social.css (how far
          the wide and ring boxes are set past the disc).
        - gearRoom: the dog tags take room below a large picture and none
          on a small one; a frame on a small picture takes the ring's.
        - Somebody else's picture wears nothing: only your own picture's
          pages pass what is worn to social/person.js.
     B. In a browser, with BASE_URL: on each page that draws your
        picture above or beside words (Your picture's preview and its
        name, You's head, the Cache's preview, the Supply Depot's try-on;
        with accounts, the picture menu's card, the results card's who
        typed it, and a public profile's picture, with no patch beside
        the heading's insignia since release 252), at 320,
        390 and 1440 px, every item that reaches past the disc (every
        neck and back piece, flags, frames, hats and face pieces that
        break the circle, and the fullest sets of four) is put on every
        head by script, one after another in the open page, and nothing
        worn paints a pixel inside the box of any line of text near the
        picture (the page's own drawing, rasterized), nor does the rank's
        patch cross one.

   Usage: node scripts/check-gear-room.mjs
          BASE_URL=http://127.0.0.1:8765 [GT_ACCOUNTS=1] node scripts/check-gear-room.mjs
   QUICK=1 puts each item on the gorilla alone; WITHOUT_ROOM=1 takes the
   room away, so the gate shows what it catches. */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const QUICK = process.env.QUICK === "1";
const WIDTHS = [320, 390, 1440];

let failed = 0, passed = 0;
function chk(ok, what, detail = "") {
  if (ok) { passed++; console.log(`  ok   ${what}`); }
  else { failed++; console.log(`  FAIL ${what}${detail ? `\n       ${String(detail).slice(0, 1500)}` : ""}`); }
}

const { GEAR_BOXES, gearRoom, MAX_GEAR: ROOM_MAX } = await import(join(ROOT, "lib/og/gear-reach.js"));
const { MAX_GEAR } = await import(join(ROOT, "lib/og/outfit-core.js"));
const { ANCHORS } = await import(join(ROOT, "lib/og/depot-anchors.js"));
const WHO = Object.keys(ANCHORS);

/* ---- N ---- */
console.log("N. The boxes and the room");
{
  const { measureReach, fileText } = await import(join(ROOT, "scripts/gear-reach.mjs"));
  const fresh = fileText(await measureReach());
  chk(fresh === readFileSync(join(ROOT, "lib/og/gear-reach.js"), "utf8"), "lib/og/gear-reach.js holds the boxes the drawings paint now (run node scripts/gear-reach.mjs after a drawing changes)");
  const core = readFileSync(join(ROOT, "lib/og/outfit-core.js"), "utf8");
  const reach = readFileSync(join(ROOT, "lib/og/gear-reach.js"), "utf8");
  chk(ROOM_MAX === MAX_GEAR, "gear-reach.js counts the pieces outfit-core.js draws", `${ROOM_MAX} and ${MAX_GEAR}`);
  const box = (src, name) => { const m = new RegExp(`const ${name} = \\[([^\\]]+)\\]`).exec(src); return m ? m[1].split(",").map(Number) : null; };
  const corner = (b) => b && [b[0], b[1], b[0] + b[2], b[1] + b[3]].join();
  chk(["WIDE", "RING", "CIRCLE"].every((n) => corner(box(core, n)) === (box(reach, n) || []).join()), "the wide, ring and circle boxes are outfit-core.js's");
  const css = readFileSync(join(ROOT, "src/assets/css/partials/components/social.css"), "utf8");
  chk(/svg\[data-outfit="wide"\]\{position:absolute;left:-26\.14%;top:-26\.14%;width:152\.27%/.test(css) && /svg\[data-outfit="ring"\]\{position:absolute;left:-9\.09%;top:-9\.09%;width:118\.18%/.test(css), "social.css sets the wide box 46 units and the ring's 16 past the disc, as gear-reach.js counts");
  const tags = gearRoom(["neck-tags"], true), tagsSmall = gearRoom(["neck-tags"], false), ring = gearRoom(["frame-rope"], false);
  chk(tags[2] >= 0.2 && tags[0] === 0 && tagsSmall.every((x) => x === 0), "the dog tags take room below a large picture, and none beside a small one, whose gear leans into the space around it so a list keeps its column", JSON.stringify({ tags, tagsSmall }));
  chk(ring.every((x) => Math.abs(x - 18 / 176) < 0.002), "a frame on a small picture takes the ring's room on every side (and two units to spare)", JSON.stringify(ring));
  chk(gearRoom(["neck-tags", "head-cap", "back-radio", "face-grass", "neck-scarf"], true)[2] === gearRoom(["neck-tags"], true)[2] && gearRoom(["head-cap", "back-radio", "face-grass", "head-party", "neck-tags"], true)[2] < tags[2], "only the first four pieces count, as only they are drawn");
  /* What is worn comes from social/worn.js; only the pages of your own
     picture may pass a list, fillDisc's fifth argument. */
  const OWN = new Set(["picture-menu-card.js", "social/run-who.js", "pages/you-head.js", "pages/you-picture-row.js", "pages/picture-boot.js", "pages/cache-page.js", "panels/cache.js"]);
  const { readdirSync, statSync } = await import("node:fs");
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === "vendor" || f === "og" ? [] : walk(p)) : f.endsWith(".js") ? [p] : []; });
  const JS = join(ROOT, "src/assets/js");
  const stray = [];
  for (const f of walk(JS)) {
    const rel = f.slice(JS.length + 1);
    if (rel === "social/person.js") continue;
    for (const m of readFileSync(f, "utf8").matchAll(/fillDisc\(([^;\n]*)\)/g)) {
      /* The arguments at the top level; the fifth is what is worn (a
         sixth, { patch }, says only whether the rank's patch is drawn). */
      let depth = 0, cur = "";
      const args = [];
      for (const c of m[1]) { if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--; if (c === "," && depth === 0) { args.push(cur.trim()); cur = ""; } else cur += c; }
      args.push(cur.trim());
      const worn = args[4] || "";
      if (worn && worn !== "undefined" && worn !== "null" && !OWN.has(rel)) stray.push(`${rel}: fillDisc(${m[1]})`);
    }
  }
  chk(!stray.length, "somebody else's picture wears only what the account service says: no page but your own picture's passes a list (social/worn.js is the one source)", stray.join("\n       "));
}

/* ---- B ---- */
if (!BASE) {
  console.log("\nB. Skipped: set BASE_URL to a built site served locally.");
} else {
  console.log(`\nB. The pages, ${ACCOUNTS ? "with accounts" : "without accounts"}`);
  const { chromium } = await import(join(ROOT, "scripts/lib/gate-browser.mjs"));
  const browser = await chromium.launch();
  const ME = "QuietOtter";

  /* What reaches past the disc: every item whose large box leaves the
     disc on some side, and the fullest sets. */
  const DISC = [250, 66, 426, 242];
  const reaches = Object.keys(GEAR_BOXES).filter((id) => { const b = GEAR_BOXES[id].l; return b && (b[0] < DISC[0] || b[1] < DISC[1] || b[2] > DISC[2] || b[3] > DISC[3]); });
  const one = reaches.map((id) => [id === "flag" ? "flag-cc-fr" : id]);
  const sets = [
    ["neck-tags", "flag-cc-fr"],
    ["frame-leaves", "neck-shemagh", "back-radio", "head-party", "face-rose"],
    ["frame-laurel", "neck-compass", "back-canteen", "head-straw", "face-grass"],
    ["frame-marigold", "neck-tags", "flag-flag-red", "head-boonie"],
  ];
  const outfits = [...one, ...sets];
  const heads = QUICK ? ["gorilla"] : WHO;

  const API = await (async () => {
    if (!ACCOUNTS) return "";
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto(BASE + "/privacy/", { waitUntil: "load" });
    const a = await p.evaluate(() => { const m = document.querySelector('meta[name="gt-api"]'); return m ? m.content.replace(/\/$/, "") : ""; });
    await ctx.close();
    return a;
  })();

  async function open(path, width, { who = "gorilla" } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    if (API) {
      const origin = new URL(BASE).origin;
      const cors = { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        const json = (body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
        if (u.pathname === "/auth/me") return json({ user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json({ unseen: 0, groups: 0 });
        if (req.method() !== "GET") return json({ ok: true });
        return json({ error: "not_found" }, 404);
      });
    }
    await p.goto(BASE + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async ({ me, who, api }) => {
      if (api) localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => {
        x.preferences = { ...(x.preferences || {}), picture: who === "gorilla" ? "m:head:grin:teal" : `m:head:grin:teal:${who}`, outfit: ["neck-tags"] };
        x.depot = { bought: { "neck-tags": { at: new Date(Date.now() - 864e5).toISOString(), price: 50 } }, banked: {}, drops: {} };
        return x;
      });
    }, { me: ME, who, api: API });
    /* WITHOUT_ROOM=1 takes the room away, to see this gate fail as the
       site did before release 220. */
    if (process.env.WITHOUT_ROOM === "1") await p.addStyleTag({ content: "[data-gear-room]{margin:0!important}" }).catch(() => {});
    await p.goto(BASE + path, { waitUntil: "load" });
    if (process.env.WITHOUT_ROOM === "1") await p.addStyleTag({ content: "[data-gear-room]{margin:0!important}" });
    await p.waitForTimeout(400);
    return { ctx, p, errors };
  }

  /* In the page: put `worn` on the disc (or draw the Depot's try-on),
     wait for the drawing, and return every crossing of a worn item's
     box, or the patch's, with a line of text near the picture. */
  const MEASURE = async ({ sel, worn, who, rank, depot, body }) => {
    let el = document.querySelector(sel);
    /* The body on You is the page's to draw, and a page still settling may
       draw it again while it is measured. So a copy stands in its place,
       with the same class and so the same size and room, which the page
       does not know and never draws: the measure is then the same on a
       busy machine as on an idle one. */
    if (body && el) { const mine = el.cloneNode(false); mine.removeAttribute("data-you-body"); mine.setAttribute("data-gr-body", ""); el.replaceWith(mine); el = mine; }
    else if (body) el = document.querySelector("[data-gr-body]");
    if (!el) return { missing: true };
    if (body) {
      /* You's head: where the picture is the character's head, the whole
         body stands in its place (release 968), in what the picture wears.
         So the body is dressed, as pages/you-head.js draws it, and it is
         the body's own paint that must not cover a line of text. */
      const v = new URL(document.querySelector('script[src*="/assets/js/main.js"]').src).search;
      const [{ bodyFigureSvgWith }, { loadDepotItems, outfitSvgLoaded }] = await Promise.all([import(`/assets/js/og/body-figure.js${v}`), import(`/assets/js/og/outfit-lazy.js${v}`)]);
      await loadDepotItems(worn);
      const link = el.closest(".you-head__pic"); if (link) link.setAttribute("data-body-alone", "");
      el.innerHTML = bodyFigureSvgWith(outfitSvgLoaded, { who, face: "grin", band: "teal", worn, size: 208 }).svg;
      el.querySelector("svg").setAttribute("data-outfit", "body");
    } else if (depot) {
      const { outfitSvgLazy } = await import("/assets/js/og/outfit-lazy.js");
      el.innerHTML = await outfitSvgLazy({ who, face: "grin", band: "teal", cut: "head", worn, size: 240, seed: "gr" });
    } else {
      /* The page's own copy of the module, by the version its scripts
         carry. Asked for without it, person.js loads a second time with a
         count of its own, and the page's first drawing, arriving late,
         passes for this one and puts back what the profile wears. */
      const v = new URL(document.querySelector('script[src*="/assets/js/main.js"]').src).search;
      const person = await import(`/assets/js/social/person.js${v}`);
      const pic = who === "gorilla" ? "m:head:grin:teal" : `m:head:grin:teal:${who}`;
      /* The disc writes what it shows on itself once drawn (data-held). A
         page still settling may fill it again with what the profile wears;
         then this item goes on again, so it is the one measured. */
      const shows = () => (el.dataset.held || "").split("|")[1] === worn.join(",") && !!el.querySelector(":scope > svg[data-outfit]");
      for (let tries = 0; tries < 4 && !shows(); tries++) {
        person.fillDisc(el, el.dataset.grHandle || "QuietOtter", pic, rank, worn);
        const t0 = performance.now();
        while (!shows() && performance.now() - t0 < 1000) await new Promise((r) => setTimeout(r, 10));
      }
      if (!shows()) return { undrawn: true };
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const svg = el.querySelector("svg[data-outfit]");
    if (!svg) return { undrawn: true };
    let sr = svg.getBoundingClientRect();
    for (let i = 0; i < 100 && !sr.width; i++) { await new Promise((res) => setTimeout(res, 20)); sr = svg.getBoundingClientRect(); }
    if (!sr.width) return { undrawn: true };
    /* What is worn, as painted: the page's own drawing, rasterized at
       twice its size (an SVG element's box counts shapes a mask or a
       pattern never paints, so pixels decide). The disc's own paint is
       inside its circle; what is painted past it is what is worn. */
    const PX = 2;
    const w = Math.round(sr.width * PX), h = Math.round(sr.height * PX);
    const src = svg.outerHTML.replace(/ width="\d+" height="\d+"/, ` width="${w}" height="${h}"`);
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const cx = cv.getContext("2d");
    cx.drawImage(img, 0, 0, w, h);
    const alpha = cx.getImageData(0, 0, w, h).data;
    const painted = (x0, y0, x1, y1) => {
      const a = Math.max(0, Math.floor((x0 - sr.left) * PX)), b = Math.max(0, Math.floor((y0 - sr.top) * PX));
      const c = Math.min(w, Math.ceil((x1 - sr.left) * PX)), d = Math.min(h, Math.ceil((y1 - sr.top) * PX));
      let n = 0;
      for (let y = b; y < d; y++) for (let x = a; x < c; x++) if (alpha[(y * w + x) * 4 + 3] > 24) n++;
      return n / (PX * PX);
    };
    const items = [{ id: worn.join(" + "), painted }];
    const patch = el.querySelector(":scope > .disc__patch");
    if (patch && getComputedStyle(patch).display !== "none") {
      const r = (patch.querySelector("svg") || patch).getBoundingClientRect();
      items.push({ id: "rank patch", box: { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } });
    }
    const er = el.getBoundingClientRect();
    const near = { x0: er.left - er.width, y0: er.top - er.height, x1: er.right + er.width, y1: er.bottom + er.height };
    const texts = [];
    /* Inside a modal dialog, only its own words show beside the picture. */
    const walker = document.createTreeWalker(el.closest("dialog[open]") || document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data.trim() || el.contains(n)) continue;
      const host = n.parentElement;
      if (!host || host.closest("svg, [hidden], script, style, template, .visually-hidden, .sr-only, dialog:not([open])")) continue;
      if (host.checkVisibility && !host.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 2 || r.height < 2) continue;
        if (r.right < near.x0 || r.left > near.x1 || r.bottom < near.y0 || r.top > near.y1) continue;
        texts.push({ text: n.data.trim().slice(0, 30), x0: r.left, y0: r.top, x1: r.right, y1: r.bottom });
      }
    }
    const hits = [];
    for (const t of texts) {
      const n = painted(t.x0, t.y0, t.x1, t.y1);
      if (n >= 1) hits.push(`what is worn over "${t.text}" (${Math.round(n)} px painted there)`);
      const b = items[1] && items[1].box;
      if (b) { const ow = Math.min(b.x1, t.x1) - Math.max(b.x0, t.x0), oh = Math.min(b.y1, t.y1) - Math.max(b.y0, t.y0); if (ow > 0.5 && oh > 0.5) hits.push(`the rank patch over "${t.text}" by ${Math.round(ow)} by ${Math.round(oh)} px`); }
    }
    return { hits, texts: texts.length };
  };

  /* A surface: a page, the disc there, and how its page fills it. */
  const SURFACES = [
    { name: "Your picture: the preview and its name", path: "/you/picture/", sel: "[data-picture-preview]", rank: 0 },
    { name: "You's head, the body that stands there", path: "/menu/you/", sel: "[data-you-body]", rank: 0, body: true },
    { name: "your items's preview", path: "/you/items/", sel: "[data-cache-preview]", rank: 0 },
    { name: "the Shop's try-on", path: "/you/shop/", sel: "[data-depot-me]", depot: true },
    ...(ACCOUNTS ? [
      { name: "the picture menu's card", path: "/practice/", sel: "[data-pm-disc]", rank: 3, menu: true },
      { name: "the results card's who typed it", path: "/practice/?mode=words&words=10", sel: ".results__who-pic", rank: 3, run: true },
    ] : []),
  ];

  async function ready(s, p) {
    if (s.menu) {
      await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
      /* 320 and 390 px at 900 px tall are phones in portrait: the bar's You tab opens the menu there (release 400). */
      /* The page puts focus in the typing field, and a focused text field hides the bar, so here (no touch) the field is let go first, as a tap elsewhere does. */
      if (!(await p.isVisible("#section-button-you"))) {
        await p.evaluate(() => document.activeElement && document.activeElement.blur());
        await p.waitForSelector("#you-tab", { state: "visible", timeout: 3000 }).catch(() => {});
      }
      await p.click((await p.isVisible("#you-tab")) ? "#you-tab" : "#section-button-you").catch(() => {});
      await p.waitForFunction(() => document.getElementById("picture-menu") && document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(400);
    }
    if (s.run) {
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
      await p.click(".tt-stage").catch(() => {});
      const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      for (const ch of t) await p.keyboard.type(ch, { delay: 70 });
      await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
      await p.waitForSelector(".results__who-pic", { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(300);
    }
  }

  async function surface(s) {
    const bad = [];
    let checks = 0, missing = "";
    /* The results card is typed once, then the window is resized. */
    let kept = null;
    for (const width of WIDTHS) {
      let page;
      if (s.run && kept) { page = kept; await page.p.setViewportSize({ width, height: 900 }); await page.p.waitForTimeout(200); }
      else { page = await open(s.path, width); await ready(s, page.p); if (s.run) kept = page; }
      for (const who of heads) for (const worn of outfits) {
        const r = await page.p.evaluate(MEASURE, { sel: s.sel, worn, who, rank: s.rank, depot: !!s.depot, body: !!s.body });
        if (r.missing || r.undrawn) { missing = r.missing ? `no ${s.sel} at ${width} px` : `${worn.join(", ")} not drawn at ${width} px`; break; }
        checks++;
        for (const h of r.hits) bad.push(`${width} px, ${who}, ${worn.join(" + ")}: ${h}`);
      }
      if (page.errors.length) bad.push(`${width} px: ${page.errors.join("; ")}`);
      if (!s.run) await page.ctx.close();
      if (missing) break;
    }
    if (kept) await kept.ctx.close();
    return { s, bad, checks, missing };
  }

  const t0 = Date.now();
  const results = await Promise.all(SURFACES.map(surface));
  for (const { s, bad, checks, missing } of results) {
    chk(!missing && !bad.length, `${s.name}: nothing worn covers a line of text (${checks} pictures, ${WIDTHS.join(", ")} px)`, missing || `${bad.length} crossings:\n       ${bad.slice(0, 12).join("\n       ")}`);
  }

  /* Somebody else's picture: no gear, and no rank's patch, since the
     heading writes the rank with its insignia (release 252; a public
     profile, with accounts). */
  if (ACCOUNTS) {
    const bad = [];
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
      const p = await ctx.newPage();
      const shell = await (await fetch(BASE + "/u/")).text();
      const data = { handle: "BraveHeron", pic: "m:head:grin:teal", rankNo: 6, since: "2026-10-01T00:00:00Z", updatedAt: "2026-11-28T00:00:00Z", summary: {} };
      const at = shell.lastIndexOf("</body>") >= 0 ? shell.lastIndexOf("</body>") : shell.length;
      const html = shell.slice(0, at) + `<script type="application/json" id="gt-u-data">${JSON.stringify(data)}</script>` + shell.slice(at);
      await p.route(`${BASE}/u/BraveHeron`, (r) => r.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: html }));
      await p.goto(`${BASE}/u/BraveHeron`, { waitUntil: "load" });
      await p.waitForSelector("#u-card:not([hidden])", { timeout: 10000 }).catch(() => {});
      await p.waitForSelector("[data-u-body] svg", { timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        /* The round picture, or the whole body that stands in its place (social/body-stand.js). */
        const disc = document.getElementById("u-disc"), body = document.querySelector("[data-u-body]");
        const el = disc && disc.getClientRects().length ? disc : body && body.getClientRects().length && body.querySelector("svg") ? body : null;
        if (!el) return { none: true };
        const tag = document.querySelector("#u-handle .rank-tag svg");
        return { patch: !!el.querySelector(".disc__patch"), tag: !!tag && tag.getClientRects().length > 0, gear: !!el.querySelector("[data-gear]") };
      });
      if (r.none) bad.push(`${width} px: no picture`);
      else { if (r.gear) bad.push(`${width} px: somebody else's picture wears gear`); if (r.patch) bad.push(`${width} px: a patch on the picture beside the rank's insignia in the heading`); if (!r.tag) bad.push(`${width} px: no insignia before the codename`); }
      await ctx.close();
    }
    chk(!bad.length, "a public profile: the picture wears nothing, and the rank shows once, its insignia before the codename and no patch on the picture", bad.join("\n       "));
  }
  console.log(`  (${Math.round((Date.now() - t0) / 1000)} s in the browser)`);
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
