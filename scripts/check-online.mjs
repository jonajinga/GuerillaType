#!/usr/bin/env node
/* People online (TODO.md, section 5a): the home page's "12 people online",
   from Umami's count of visitors on the site now.

   Always (node):
     A. The Function's library (lib/online/count.js): no key, no count and
        no request; with a key, Umami's answer read in each of its shapes,
        and anything else read as no count; the key goes to Umami alone,
        with nothing from the visitor's request, and never into an
        answer; Umami asked at most once a minute (this instance, then
        Cloudflare's cache); when Umami fails, a count up to five minutes
        old, then null; GET and HEAD only. The website id is the one the
        tracker uses (src/_data/site.js); /api/online is routed in
        src/_routes.json and never kept by the service worker; no console
        call, so no log.

   Against a built site (BASE_URL), with /api/online answered here:
     B. The home page shows "12 people online" at the right of the
        footer's line of links at 1280 px and under them at 390 px
        (release 76, N.3), and the line arriving moves nothing on the page; 1,234 is
        written with its comma; 5 shows; 4, null, an error and a page with
        no Function show nothing; the browser never asks Umami's API
        itself. /practice/ has no line.

   Usage: node scripts/check-online.mjs           (A only)
          BASE_URL=http://127.0.0.1:8765 npm run online */
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import * as online from "../lib/online/count.js";
import { TEST_UMAMI_ID } from "./lib/test-identity.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}

/* ---------------------------------------------------------------- A */
console.log("A. The Function");
const KEY = "test-key-not-real";
/* The Function names no site of its own: the id comes from its
   environment (UMAMI_WEBSITE_ID), so every handler here is given the
   test one (scripts/lib/test-identity.mjs). */
const handlerOf = (o) => online.makeHandler({ websiteId: TEST_UMAMI_ID, ...o });
const visitorReq = (method = "GET") => new Request("https://guerillatype.com/api/online", {
  method,
  headers: { cookie: "gt=secret", "user-agent": "Visitor/1.0", "cf-connecting-ip": "203.0.113.9", referer: "https://guerillatype.com/" },
});
function memoryCache() {
  const m = new Map();
  return {
    m,
    async match(req) { const r = m.get(req.url); return r ? r.clone() : undefined; },
    async put(req, res) { m.set(req.url, res.clone()); },
  };
}
function upstream(answers) {
  const calls = [];
  const f = async (url, init) => {
    calls.push({ url, init });
    const a = answers.length > 1 ? answers.shift() : answers[0];
    if (a instanceof Error) throw a;
    if (typeof a === "number") return new Response("busy", { status: a });
    return new Response(JSON.stringify(a), { status: 200, headers: { "content-type": "application/json" } });
  };
  f.calls = calls;
  return f;
}
const body = async (res) => (await res.json()).online;
const pending = [];
const later = (p) => pending.push(p);

{
  const f = upstream([{ visitors: 12 }]);
  const h = handlerOf({ fetch: f, key: "" });
  const res = await h(visitorReq());
  chk(res.status === 200 && (await body(res)) === null && f.calls.length === 0, "no key: { online: null }, and Umami is not asked");
}
{
  let t = 1_000_000;
  const f = upstream([{ visitors: 12 }]);
  const cache = memoryCache();
  const h = handlerOf({ fetch: f, key: KEY, cache, waitUntil: later, now: () => t, state: online.makeState() });
  const res = await h(visitorReq());
  const text = await res.clone().text();
  chk((await body(res)) === 12, "with a key: Umami's count", text);
  chk(f.calls.length === 1 && f.calls[0].url === `https://api.umami.is/v1/websites/${TEST_UMAMI_ID}/active`, "asks Umami's active-visitors endpoint for this site", f.calls[0] && f.calls[0].url);
  const sent = f.calls[0] ? Object.keys(f.calls[0].init.headers).map((k) => k.toLowerCase()).sort() : [];
  chk(JSON.stringify(sent) === JSON.stringify(["accept", "x-umami-api-key"]) && f.calls[0].init.headers["x-umami-api-key"] === KEY, "sends the key and nothing from the visitor's request", sent.join(" "));
  const heads = [...res.headers].map(([k, v]) => k + ":" + v).join(" ");
  chk(!text.includes(KEY) && !heads.includes(KEY), "the key is never in the answer");
  chk(res.headers.get("content-type").startsWith("application/json") && /max-age=60/.test(res.headers.get("cache-control")), "JSON, kept for a minute", res.headers.get("cache-control"));
  await Promise.all(pending);
  chk(cache.m.size === 1 && [...cache.m.keys()][0] === "https://guerillatype.com/api/online", "kept in Cloudflare's cache under one fixed key", [...cache.m.keys()].join(" "));
  t += 30_000;
  await h(visitorReq());
  chk(f.calls.length === 1, "asked again within a minute: Umami is not asked");
  const h2 = handlerOf({ fetch: f, key: KEY, cache, waitUntil: later, now: () => t, state: online.makeState() });
  const r2 = await h2(visitorReq());
  chk((await body(r2)) === 12 && f.calls.length === 1, "another instance takes the count from the cache");
}
{
  let t = 5_000_000;
  const f = upstream([{ visitors: 9 }, 500, 500]);
  const st = online.makeState();
  const h = handlerOf({ fetch: f, key: KEY, now: () => t, state: st });
  await h(visitorReq());
  t += 2 * 60_000;
  const r1 = await h(visitorReq());
  chk((await body(r1)) === 9 && f.calls.length === 2, "Umami fails: the count of two minutes ago");
  t += 4 * 60_000;
  const r2 = await h(visitorReq());
  chk((await body(r2)) === null, "Umami fails for over five minutes: null, never a made-up count");
  const f3 = upstream([new Error("offline")]);
  const r3 = await handlerOf({ fetch: f3, key: KEY, state: online.makeState() })(visitorReq());
  chk((await body(r3)) === null, "Umami unreachable and no count before: null");
}
{
  const shapes = [[{ visitors: 7 }, 7], [{ x: 3 }, 3], [[{ x: 4 }], 4], [{ visitors: 0 }, 0], [{ visitors: -1 }, null], [{ visitors: "lots" }, null], [{ visitors: 2.5 }, null], [{}, null], [null, null], ["12", null]];
  const bad = shapes.filter(([b, want]) => online.readCount(b) !== want);
  chk(bad.length === 0, "reads { visitors }, { x } and [{ x }], and nothing else, as a count", JSON.stringify(bad));
  const r = await handlerOf({ fetch: upstream([{ visitors: 1 }]), key: KEY })(visitorReq("POST"));
  chk(r.status === 405, "GET and HEAD only");
}
{
  const siteUrl = pathToFileURL(join(ROOT, "src", "_data", "site.js")).href;
  /* The tracker's id is the build's (GT_UMAMI_ID); the Function's is
     UMAMI_WEBSITE_ID on the Pages project, the same id. A build given
     none has no tracker, and the Function with no id asks Umami nothing. */
  const was = process.env.GT_UMAMI_ID;
  process.env.GT_UMAMI_ID = TEST_UMAMI_ID;
  const s = (await import(`${siteUrl}?with-id`)).default;
  delete process.env.GT_UMAMI_ID;
  const plain = (await import(`${siteUrl}?plain`)).default;
  if (was !== undefined) process.env.GT_UMAMI_ID = was;
  chk(s.umami && s.umami.enabled === true && s.umami.websiteId === TEST_UMAMI_ID, "the tracker's website id is the build's (GT_UMAMI_ID)");
  chk(plain.umami && plain.umami.enabled === false && plain.umami.websiteId === "", "a build given no id has no tracker (src/_data/site.js)");
  {
    const f = upstream([{ visitors: 12 }]);
    const r = await online.makeHandler({ fetch: f, key: KEY })(visitorReq());
    chk(f.calls.length === 0 && (await body(r)) === null, "with a key but no website id, nothing is asked and the count is null");
  }
  chk(s.online && Number.isInteger(s.online.min) && s.online.min >= 1, "the threshold lives in site.online.min", s.online && s.online.min);
  const routes = JSON.parse(readFileSync(join(ROOT, "src", "_routes.json"), "utf8"));
  chk(routes.include.includes("/api/online"), "src/_routes.json sends /api/online to the Function");
  const sw = readFileSync(join(ROOT, "src", "sw.njk"), "utf8");
  chk(/url\.pathname === "\/api\/online"\)\s*\{\s*return;/.test(sw), "the service worker never keeps /api/online");
  const fn = readFileSync(join(ROOT, "functions", "api", "online.js"), "utf8");
  const lib = readFileSync(join(ROOT, "lib", "online", "count.js"), "utf8");
  chk(/env\.UMAMI_API_KEY/.test(fn), "the key comes from the UMAMI_API_KEY secret");
  chk(/env\.UMAMI_WEBSITE_ID/.test(fn), "the website id comes from UMAMI_WEBSITE_ID, not from the code");
  chk(!/console\./.test(fn + lib), "no console call, so no log");
}

/* ---------------------------------------------------------------- B */
if (!BASE) {
  console.log("\n(no BASE_URL: B needs a built site)");
} else {
  console.log("B. The home page");
  const browser = await chromium.launch();
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: "reduce", serviceWorkers: "block", hasTouch: vp.width < 500, isMobile: vp.width < 500 });
      const outside = [];
      ctx.on("request", (r) => { if (/umami\.is$/.test(new URL(r.url()).hostname) && new URL(r.url()).hostname.startsWith("api.")) outside.push(r.url()); });
      let reply = { online: 12 };
      let release = null;
      await ctx.route("**/api/online", async (route) => {
        if (release) await release;
        if (reply === 404) return route.fulfill({ status: 404, contentType: "text/html", body: "<!doctype html><title>Not found</title>" });
        if (reply === 500) return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(reply) });
      });
      const page = await ctx.newPage();
      const state = () => page.evaluate(() => {
        const el = document.getElementById("site-online");
        if (!el) return null;
        const r = el.getBoundingClientRect();
        /* The footer's closing line (the Apple way, plans/apple-sitewide.md,
           phase 8): the count is under it on a phone, and from 768 px at
           the right of its row. */
        const line = document.querySelector(".site-footer__line");
        const end = document.querySelector(".site-footer__end");
        const t = line.getBoundingClientRect();
        const e = end.getBoundingClientRect();
        const inFooter = !!el.closest(".site-footer") && el.previousElementSibling === line;
        const cs = getComputedStyle(el);
        const under = inFooter && r.top >= t.bottom - 1 && Math.abs(r.left - t.left) < 2;
        const right = inFooter && innerWidth >= 768 && r.left >= t.right && Math.abs((r.top + r.bottom) / 2 - (t.top + t.bottom) / 2) < 2 && Math.abs(e.right - r.right) < 2;
        return { text: el.textContent, shown: cs.visibility === "visible" && cs.display !== "none" && r.height > 0, y: Math.round(r.top), h: Math.round(r.height), textY: Math.round(t.top), placed: innerWidth >= 768 ? right : under, docH: document.documentElement.scrollHeight };
      });
      const tag = `${vp.width} px:`;

      /* The count held back until the page has settled, then let through. */
      let open;
      release = new Promise((ok) => { open = ok; });
      await page.goto(BASE + "/", { waitUntil: "load" });
      /* The home page is a typing page, whose footer, and the line in it,
         waits for the end of a run (release 41d, layout.css; the owner
         kept the line in the footer, 15 November 2026). The rest is read
         with the footer shown as it is after a run. */
      chk(await page.evaluate(() => getComputedStyle(document.querySelector(".site-footer")).display === "none"), `${tag} during a test the footer, and the line, wait for the end of the run`);
      const showFooter = () => page.addStyleTag({ content: ".site-footer{display:block !important}" });
      await showFooter();
      await page.waitForTimeout(400);
      const before = await state();
      open(); release = null;
      await page.waitForFunction(() => { const el = document.getElementById("site-online"); return el && el.dataset.count && getComputedStyle(el).visibility === "visible"; }, null, { timeout: 5000 }).catch(() => {});
      const after = await state();
      chk(before && !before.shown && before.text === "", `${tag} hidden until a count arrives`, JSON.stringify(before));
      chk(after && after.shown && after.text === "12 people online" && after.placed, `${tag} "12 people online", ${vp.width >= 768 ? "at the right of the footer's closing line" : "under the footer's closing line"} (release 76, N.3; the Apple way)`, JSON.stringify(after));
      chk(before && after && before.y === after.y && before.h === after.h && before.textY === after.textY && before.docH === after.docH, `${tag} the line arriving moves nothing`, JSON.stringify({ before, after }));

      const cases = [[{ online: 1234 }, "1,234 people online"], [{ online: 5 }, "5 people online"], [{ online: 4 }, "4 people online"], [{ online: 1 }, "1 person online"], [{ online: 0 }, ""], [{ online: null }, ""], [500, ""], [404, ""]];
      for (const [r, want] of cases) {
        reply = r;
        await page.reload({ waitUntil: "load" });
        await showFooter();
        await page.waitForTimeout(600);
        const s = await state();
        chk(s && s.text === want && s.shown === (want !== ""), `${tag} ${JSON.stringify(r)} -> ${want ? `"${want}"` : "nothing shown"}`, JSON.stringify(s));
      }
      chk(outside.length === 0, `${tag} the browser never asks Umami's API`, outside.join(" "));
      await ctx.close();
    }
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(BASE + "/practice/", { waitUntil: "load" });
    chk((await page.locator("#site-online").count()) === 0, "/practice/ has no line");
    await ctx.close();
  } finally {
    await browser.close();
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
