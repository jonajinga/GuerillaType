/* The audit's measuring harness (notes/audit-2026-12-11.md). Kept out of
   the build. One load of one page in one state gives: a filmstrip of the
   page as the browser painted it (the DevTools screencast, each frame
   with its time), every change between frames after the first one with
   content (where, when, and the element there), the paints, the largest
   paint and its element, layout shifts and what moved, long tasks,
   every request (size, timing, blocking, twice or not), the console,
   failed requests, how many times the document was navigated, and each
   change to an attribute of <html> or <body> with its time.

   import { measure, PHONE, DESK } from "./harness.mjs"; */
import { chromium, devices } from "playwright";
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const EXE = process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium";
export const launch = () => chromium.launch(process.env.GT_CHROMIUM_PATH ? {} : { executablePath: undefined });

/* A phone: an iPhone's screen, touch and user agent, the CPU four times
   slower, and slow 4G (150 ms each way, 1.6 Mbit/s down, 750 kbit/s up). */
export const PHONE = { name: "390", context: { ...devices["iPhone 14"], deviceScaleFactor: 2 }, cpu: 4, net: { latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }, strip: 250, stripFrames: 14, castWidth: 390 };
export const DESK = { name: "1440", context: { viewport: { width: 1440, height: 900 } }, cpu: 1, net: null, strip: 100, stripFrames: 10, castWidth: 720, cell: 300 };

const THIRD = /^https?:\/\/(cloud\.umami\.is|gateway\.umami\.is|api-gateway\.umami\.dev|fonts\.bunny\.net|static\.cloudflareinsights\.com|api\.guerillatype\.com|challenges\.cloudflare\.com)\//;

/* Runs in the page before anything else. */
const PROBE = () => {
  if (window.__audit) return;
  try { performance.setResourceTimingBufferSize(2000); } catch {}
  const A = (window.__audit = { paints: {}, lcp: null, shifts: [], long: [], attrs: [], events: [], t0: performance.timeOrigin, adds: [] });
  const name = (n) => {
    if (!n) return "?";
    const el = n.nodeType === 1 ? n : n.parentElement;
    if (!el) return "#text";
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const c = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".") : "";
    if (c) s += "." + c;
    return s;
  };
  window.__auditName = name;
  const obs = (type, fn) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true }); } catch {} };
  obs("paint", (e) => { A.paints[e.name] = Math.round(e.startTime); });
  obs("largest-contentful-paint", (e) => { A.lcp = { at: Math.round(e.startTime), size: e.size, el: name(e.element), url: e.url || "", text: e.element ? (e.element.textContent || "").trim().slice(0, 60) : "" }; });
  obs("layout-shift", (e) => {
    A.shifts.push({ at: Math.round(e.startTime), v: +e.value.toFixed(5), input: e.hadRecentInput, src: (e.sources || []).slice(0, 4).map((s) => ({ el: name(s.node), from: [s.previousRect.x, s.previousRect.y, s.previousRect.width, s.previousRect.height].map(Math.round), to: [s.currentRect.x, s.currentRect.y, s.currentRect.width, s.currentRect.height].map(Math.round) })) });
  });
  obs("longtask", (e) => { A.long.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) }); });
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) A.events.push({ type: e.name, at: Math.round(e.startTime), dur: Math.round(e.duration), delay: Math.round(e.processingStart - e.startTime), proc: Math.round(e.processingEnd - e.processingStart), id: e.interactionId }); })).observe({ type: "event", durationThreshold: 16, buffered: true }); } catch {}
  /* Attributes of <html> and <body>, and the children added to <body>, <head> and the header, as they change. */
  const mo = new MutationObserver((recs) => {
    const t = Math.round(performance.now());
    for (const r of recs) {
      if (r.type === "attributes") {
        const el = r.target;
        if (el !== document.documentElement && el !== document.body) continue;
        const v = el.getAttribute(r.attributeName);
        A.attrs.push({ at: t, el: el.tagName.toLowerCase(), name: r.attributeName, v: v == null ? null : String(v).slice(0, 80), rs: document.readyState });
      } else if (r.type === "childList" && (r.target === document.head || r.target === document.body)) {
        for (const n of r.addedNodes) if (n.nodeType === 1 && /^(LINK|STYLE|DIV|SECTION|ASIDE|DIALOG)$/.test(n.tagName) && !(n.tagName === "LINK" && /preload/.test(n.rel)) && !(document.readyState === "loading" && !/^(LINK|STYLE)$/.test(n.tagName))) A.adds.push({ at: t, into: r.target.tagName.toLowerCase(), el: name(n), href: (n.getAttribute && (n.getAttribute("href") || "")).slice(0, 90), rs: document.readyState });
      }
    }
  });
  mo.observe(document, { subtree: true, attributes: true, childList: true });
};

/* One load. opts: base, path, device (PHONE or DESK), storage (an object
   of localStorage keys set before the page's own scripts, only when the
   origin's storage is empty), session (sessionStorage likewise), sw
   (true lets the service worker in), visits (how many times to load:
   the last one is measured; 1 is a cold cache), out (a folder), label,
   colorScheme, reducedMotion, after (async (page) => {} run before the
   page closes), ctx (reuse a context, for a warm load), dwell (ms to
   keep recording after the network is quiet). */
export async function measure(browser, opts) {
  const dev = opts.device;
  const own = !opts.ctx;
  const ctx = opts.ctx || await browser.newContext({
    ...dev.context, serviceWorkers: opts.sw ? "allow" : "block", ignoreHTTPSErrors: true,
    colorScheme: opts.colorScheme || "light", reducedMotion: opts.reducedMotion || "no-preference",
    ...(opts.contextExtra || {}),
  });
  if (own) {
    await ctx.addInitScript(PROBE);
    if (opts.storage || opts.session) {
      await ctx.addInitScript(([ls, ss]) => {
        try {
          if (ls && !localStorage.getItem("__audit_seeded")) { for (const k in ls) localStorage.setItem(k, ls[k]); localStorage.setItem("__audit_seeded", "1"); }
          if (ss) for (const k in ss) if (sessionStorage.getItem(k) == null) sessionStorage.setItem(k, ss[k]);
        } catch {}
      }, [opts.storage || null, opts.session || null]);
    }
  }
  const visits = opts.visits || 1;
  let result = null;
  /* One tab for every visit: a second tab in the same context did not
     find the first one's files in the browser's cache, so a "warm" load
     measured in a new tab was a cold one. */
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  {
    await cdp.send("Fetch.enable", { patterns: [...["cloud.umami.is", "gateway.umami.is", "api-gateway.umami.dev", "fonts.bunny.net", "static.cloudflareinsights.com", "api.guerillatype.com", "challenges.cloudflare.com"].map((h) => ({ urlPattern: `*://${h}/*` })), { urlPattern: "http://localhost:8802/*" }] });
    /* The account service is on plain http beside a site on https, and a
       browser keeps the session cookie from such a request; the harness
       adds it, so the signed-in pages are answered as they are live. */
    const apiCookie = (((opts.contextExtra || {}).storageState || {}).cookies || []).find((c) => /gt_session$/.test(c.name));
    cdp.on("Fetch.requestPaused", (e) => {
      if (/^http:\/\/localhost:8802\//.test(e.request.url)) {
        const headers = Object.entries(e.request.headers).map(([name, value]) => ({ name, value }));
        if (apiCookie) headers.push({ name: "Cookie", value: `${apiCookie.name}=${apiCookie.value}` });
        cdp.send("Fetch.continueRequest", { requestId: e.requestId, headers }).catch(() => {});
        return;
      }
      const type = e.resourceType;
      const open = [{ name: "access-control-allow-origin", value: "*" }, { name: "access-control-allow-headers", value: "*" }];
      const r = type === "Script" ? { responseCode: 200, responseHeaders: [...open, { name: "content-type", value: "text/javascript" }], body: "" }
        : type === "Stylesheet" ? { responseCode: 200, responseHeaders: [...open, { name: "content-type", value: "text/css" }], body: "" }
          : { responseCode: 204, responseHeaders: open, body: "" };
      cdp.send("Fetch.fulfillRequest", { requestId: e.requestId, ...r }).catch(() => {});
    });
  }
  for (let v = 1; v < visits; v++) {
    await page.goto(opts.base + (opts.warmPath || opts.path), { waitUntil: "load", timeout: 90000 }).catch(() => {});
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    if (opts.sw) await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready.then(() => new Promise((r) => { if (navigator.serviceWorker.controller) r(); else { navigator.serviceWorker.addEventListener("controllerchange", () => r()); setTimeout(r, 4000); } }))).catch(() => {});
    await page.waitForTimeout(opts.sw ? 2500 : 300);
    await page.goto("about:blank").catch(() => {});
  }
  {
    await cdp.send("Network.enable");
    if (dev.net) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...dev.net });
    if (dev.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: dev.cpu });
    const frames = [];
    cdp.on("Page.screencastFrame", (f) => { frames.push({ ts: f.metadata.timestamp * 1000, data: f.data }); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
    const consoleMsgs = [], failed = [], requests = [], navs = [];
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleMsgs.push({ type: m.type(), text: m.text().slice(0, 300), url: (m.location().url || "").replace(opts.base, "") }); });
    page.on("pageerror", (e) => consoleMsgs.push({ type: "pageerror", text: String(e).slice(0, 300) }));
    page.on("requestfailed", (r) => { if (!THIRD.test(r.url())) failed.push({ url: r.url().replace(opts.base, ""), why: r.failure() && r.failure().errorText }); });
    page.on("response", (r) => { if (r.status() >= 400 && !THIRD.test(r.url())) failed.push({ url: r.url().replace(opts.base, ""), why: String(r.status()) }); });
    page.on("request", (r) => requests.push({ url: r.url().replace(opts.base, ""), type: r.resourceType(), nav: r.isNavigationRequest(), sw: !!r.serviceWorker() }));
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push({ url: f.url().replace(opts.base, ""), at: Date.now() }); });
    await cdp.send("Page.enable");
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 70, maxWidth: dev.castWidth * 2, maxHeight: 2400, everyNthFrame: 1 });
    const wallStart = Date.now();
    let status = 0, err = "";
    try {
      const r = await page.goto(opts.base + opts.path, { waitUntil: "load", timeout: 120000 });
      status = r ? r.status() : 0;
    } catch (e) { err = String(e).slice(0, 200); }
    await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(opts.dwell ?? 2500);
    await cdp.send("Page.stopScreencast").catch(() => {});
    const probe = await page.evaluate(() => {
      const A = window.__audit || {};
      const nav = performance.getEntriesByType("navigation")[0];
      const res = performance.getEntriesByType("resource").map((r) => ({ url: r.name.replace(location.origin, ""), type: r.initiatorType, start: Math.round(r.startTime), end: Math.round(r.responseEnd), size: r.transferSize, body: r.decodedBodySize, block: r.renderBlockingStatus || "", status: r.responseStatus || 0 }));
      const fonts = [...document.fonts].map((f) => ({ family: f.family, weight: f.weight, style: f.style, status: f.status, display: f.display }));
      const imgs = [...document.images].map((i) => ({ src: (i.currentSrc || i.src || "").replace(location.origin, "").slice(0, 120), w: i.getAttribute("width"), h: i.getAttribute("height"), css: getComputedStyle(i).aspectRatio, lazy: i.loading, inView: i.getBoundingClientRect().top < innerHeight, nat: i.naturalWidth })).filter((i) => !(i.w && i.h) && i.css === "auto");
      return { A, nav: nav ? { ttfb: Math.round(nav.responseStart), dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), type: nav.type, size: nav.transferSize, body: nav.decodedBodySize } : null, res, fonts, unsized: imgs, dom: document.getElementsByTagName("*").length, html: { theme: document.documentElement.getAttribute("data-theme"), attrs: [...document.documentElement.attributes].map((a) => a.name).join(" ") }, scrollW: document.documentElement.scrollWidth, innerW: innerWidth, title: document.title };
    }).catch((e) => ({ error: String(e) }));
    const t0 = probe.A ? probe.A.t0 : wallStart;
    /* The frames: where each differs from the one before. */
    const analysed = await analyse(frames, t0);
    /* The element at the middle of each change, read from the page as it is now. */
    for (const c of analysed.changes) {
      const sx = (await page.evaluate(() => innerWidth)) / analysed.w, sy = sx;
      c.el = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); const names = []; let n = e; for (let i = 0; n && i < 4; i++, n = n.parentElement) names.push(window.__auditName ? window.__auditName(n) : n.tagName); return names.join(" < "); }, [(c.box[0] + c.box[2] / 2) * sx, (c.box[1] + c.box[3] / 2) * sy]).catch(() => "?");
    }
    let extra = null;
    if (opts.after) extra = await opts.after(page, cdp).catch((e) => ({ error: String(e).slice(0, 300) }));
    if (opts.out) {
      mkdirSync(opts.out, { recursive: true });
      const strip = await filmstrip(frames, t0, dev.strip, dev.stripFrames, analysed, dev.cell || 150);
      if (strip) writeFileSync(join(opts.out, opts.label + ".strip.jpg"), strip);
      if (frames.length) writeFileSync(join(opts.out, opts.label + ".final.jpg"), Buffer.from(frames[frames.length - 1].data, "base64"));
      if (opts.keepFrames) { const d = join(opts.out, opts.label + ".frames"); mkdirSync(d, { recursive: true }); frames.forEach((f) => writeFileSync(join(d, String(Math.round(f.ts - t0)).padStart(6, "0") + ".jpg"), Buffer.from(f.data, "base64"))); }
    }
    const docs = requests.filter((r) => r.nav);
    result = { label: opts.label, path: opts.path, device: dev.name, status, err, probe, frames: { n: frames.length, ...analysed, }, console: consoleMsgs, failed, docRequests: docs.length, navs: navs.length, navUrls: navs.map((n) => n.url), requests: requests.length, dupes: dupes(requests), extra };
    await page.close();
  }
  if (own && !opts.keepCtx) await ctx.close();
  return opts.keepCtx ? { result, ctx } : result;
}

function dupes(requests) {
  const seen = new Map();
  for (const r of requests) { if (/^data:|^blob:/.test(r.url)) continue; seen.set(r.url, (seen.get(r.url) || 0) + 1); }
  return [...seen].filter(([, n]) => n > 1).map(([url, n]) => ({ url: url.slice(0, 140), n }));
}

/* Each frame against the one before, in gray at a fixed small width: the
   share of the frame that changed and the box around the change. A frame
   has content when it is not one flat color. */
async function analyse(frames, t0) {
  const W = 195;
  const out = { w: W, h: 0, firstContent: null, complete: null, changes: [] };
  if (!frames.length) return out;
  const small = [];
  for (const f of frames) {
    const { data, info } = await sharp(Buffer.from(f.data, "base64")).resize({ width: W }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    small.push({ at: Math.round(f.ts - t0), data, w: info.width, h: info.height });
  }
  out.h = small[0].h;
  const flat = (s) => { let min = 255, max = 0; for (let i = 0; i < s.data.length; i += 3 * 7) { const g = s.data[i]; if (g < min) min = g; if (g > max) max = g; } return max - min < 12; };
  const diff = (a, b) => {
    if (a.h !== b.h || a.w !== b.w) return { share: 1, box: [0, 0, a.w, a.h], mean: 255 };
    let n = 0, x0 = a.w, y0 = a.h, x1 = -1, y1 = -1, sum = 0;
    for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
      const i = (y * a.w + x) * 3;
      const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
      if (d > 40) { n++; sum += d; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { share: n / (a.w * a.h), box: n ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : [0, 0, 0, 0], mean: n ? sum / n / 3 : 0 };
  };
  let content = -1;
  for (let i = 0; i < small.length; i++) if (!flat(small[i])) { content = i; break; }
  if (content < 0) return out;
  out.firstContent = small[content].at;
  const lastF = small[small.length - 1];
  for (let i = content + 1; i < small.length; i++) {
    const d = diff(small[i - 1], small[i]);
    if (d.share >= 0.0015) out.changes.push({ at: small[i].at, sinceContent: small[i].at - small[content].at, share: +d.share.toFixed(4), box: d.box, strength: Math.round(d.mean), frame: i });
  }
  for (let i = small.length - 1; i >= content; i--) { if (diff(small[i], lastF).share >= 0.003) { out.complete = small[Math.min(i + 1, small.length - 1)].at; break; } }
  if (out.complete == null) out.complete = out.firstContent;
  /* A change repeated in one place many times is an animation (the cursor's blink), counted once. */
  const key = (c) => c.box.map((v) => Math.round(v / 4)).join(",");
  const count = new Map();
  for (const c of out.changes) count.set(key(c), (count.get(key(c)) || 0) + 1);
  out.changes = out.changes.filter((c, i, a) => { const k = key(c); c.repeats = count.get(k); return c.repeats < 4 || a.findIndex((o) => key(o) === k) === i; });
  out.changeCount = out.changes.length;
  out.changes = out.changes.slice(0, 40);
  return out;
}

/* A row of frames at fixed steps from the start of the navigation, each
   the frame the screen showed at that time, with the time under it. */
async function filmstrip(frames, t0, step, n, analysed, cell = 150) {
  if (!frames.length) return null;
  const first = await sharp(Buffer.from(frames[0].data, "base64")).metadata();
  const ch = Math.round(cell * first.height / first.width);
  const lab = 18;
  const start = analysed.firstContent != null ? Math.max(0, Math.floor((analysed.firstContent - step) / step) * step) : 0;
  const tiles = [];
  for (let i = 0; i < n; i++) {
    const t = start + i * step;
    let f = null;
    for (const fr of frames) { if (fr.ts - t0 <= t) f = fr; else break; }
    const img = f ? await sharp(Buffer.from(f.data, "base64")).resize({ width: cell, height: ch, fit: "fill" }).jpeg({ quality: 72 }).toBuffer()
      : await sharp({ create: { width: cell, height: ch, channels: 3, background: "#ffffff" } }).jpeg().toBuffer();
    const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cell}" height="${lab}"><rect width="100%" height="100%" fill="#111"/><text x="4" y="13" font-family="monospace" font-size="11" fill="#fff">${t} ms</text></svg>`);
    tiles.push({ input: img, left: i * (cell + 4), top: 0 }, { input: label, left: i * (cell + 4), top: ch });
  }
  return sharp({ create: { width: n * (cell + 4), height: ch + lab, channels: 3, background: "#888888" } }).composite(tiles).jpeg({ quality: 75 }).toBuffer();
}
