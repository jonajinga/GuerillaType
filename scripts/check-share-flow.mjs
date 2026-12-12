/* Sharing a run in one press, and the video of it (plans/app.md,
   decisions 24 and 27).

   What must hold:

     A. On a desktop, Share copies the whole link (the fragment with the
        text and the replay included) and says so in the sheet. The sheet
        opens small: one "More ways to share" button, folded, with focus
        on it. Unfolded, it holds Copy link, Save the image, the video
        and the eleven destinations.
        Release 94: above it, the run card as it will be sent, drawn in
        the browser, with Wide, Square and Story, each drawn at its own
        size and remembered; Save the image and Copy the image carry it.
     B. On a phone (a touch screen and navigator.share), the press opens
        the sheet on the card, its sizes and Share, with focus on Share
        (release 94: the person sees the card before it goes). Share
        opens the system menu with the whole link and the card at the
        size chosen. Nothing is written to the clipboard. Closing the
        system menu is not an error; a menu that will not open says so
        in plain words, in the sheet.
     C. The video: made in the page from the replay, the typing at its
        real speed up to 20 seconds and only as fast as a longer run needs,
        720 by 720, it plays, and Save the video downloads it. While it
        is made, no request leaves the site and none carries the text or
        the fragment; with the network switched off once the page's code
        is loaded, it is still made. On a phone that shares files,
        "Share the video" hands the system menu a video file.
     D. A browser without MediaRecorder, or with no format it can record
        in, is not offered a video, and the sheet says why in plain
        words, where the video would be.
     E. The stats page's Share on a past run takes the same path.
     F. Analytics hear structural props only: never the text, never a
        url.

   Usage:
     OG_SKIP=1 npm run build
     npm run share-flow           (own server; PORT= to move it)
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { pressShare } from "./lib/test-bar.mjs";

const PORT = Number(process.env.PORT) || 9561;
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  process.exit(1);
});

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8", ".ttf": "font/ttf",
};
try { await stat(join(ROOT, "r", "index.html")); } catch {
  chk(false, "the site is built — run `OG_SKIP=1 npm run build` first");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); }
    catch { if (!extname(file)) file += ".html"; }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((ok, no) => { server.on("error", no); server.listen(PORT, "127.0.0.1", ok); }).catch((e) => {
  console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
  console.log("\nRUN ABORTED — refusing to share a port with something else.");
  process.exit(1);
});
const B = `http://127.0.0.1:${PORT}`;
const ORIGIN = new URL(B).origin;
{
  const probe = await fetch(B + "/r/").then((r) => r.text()).catch(() => "");
  const served = await fetch(B + "/assets/js/share/share.js").then((r) => r.text()).catch(() => "");
  const mine = await readFile(join(ROOT, "assets", "js", "share", "share.js"), "utf8").catch(() => "");
  /* The bundle (release 452) can move share.js's code into a chunk it
     imports, so its words are looked for in the module and every file
     it imports. */
  const withImports = async (abs, seen = new Set()) => {
    if (seen.has(abs)) return "";
    seen.add(abs);
    const text = await readFile(abs, "utf8").catch(() => "");
    let all = text;
    for (const m of text.matchAll(/(?:\bfrom|\bimport)\s*["']((?:\.|\/assets\/js\/)[^"'?]+)/g)) {
      all += await withImports(m[1].startsWith("/") ? join(ROOT, m[1].slice(1)) : resolve(dirname(abs), m[1]), seen);
    }
    return all;
  };
  const code = await withImports(join(ROOT, "assets", "js", "share", "share.js"));
  const ok = /id=["']?tt-shared["'\s>]/.test(probe) && served === mine && /data-share-more/.test(code);
  chk(ok, `the server on ${PORT} is this build, with the one-press share in it`);
  if (!ok) { server.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
}

const browser = await chromium.launch();
async function bail(msg) {
  chk(false, msg);
  console.log("\nRUN ABORTED — the counts below are partial.");
  await browser.close().catch(() => {});
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}

const EVENTS = () => {
  window.__ttEvents = [];
  window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
};
/* A system share menu Playwright can see: every call is recorded, with
   each file's name, type, size and first bytes. `window.__shareMode`
   chooses what the menu does: "ok", "abort" or "refuse". */
const SHARE_STUB = () => {
  window.__shares = [];
  window.__shareMode = "ok";
  const share = async (data) => {
    const files = [];
    for (const f of (data && data.files) || []) {
      const head = new Uint8Array(await f.slice(0, 24).arrayBuffer());
      const dv = new DataView(head.buffer);
      files.push({ name: f.name, type: f.type, size: f.size, head: Array.from(head.slice(0, 8)), w: head.length >= 24 ? dv.getUint32(16) : 0, h: head.length >= 24 ? dv.getUint32(20) : 0 });
    }
    window.__shares.push({ url: data.url, title: data.title, text: data.text, files });
    if (window.__shareMode === "abort") throw new DOMException("closed", "AbortError");
    if (window.__shareMode === "refuse") throw new DOMException("no", "NotAllowedError");
  };
  const canShare = (data) => !!data;
  Object.defineProperty(navigator, "share", { value: share, configurable: true, writable: true });
  Object.defineProperty(navigator, "canShare", { value: canShare, configurable: true, writable: true });
};

async function typeRun(page, words = 10) {
  await page.goto(`${B}/practice/?mode=words&words=${words}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
  await page.click(".tt-stage").catch(() => {});
  const target = await page.$$eval("#tt-text .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const t0 = Date.now();
  for (let i = 0; i < target.length; i++) await page.keyboard.type(i === 5 ? (target[i] === "q" ? "z" : "q") : target[i], { delay: 70 });
  const typedMs = Date.now() - t0;
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await page.waitForFunction(() => (document.getElementById("tt-share").getAttribute("data-share-url") || "").includes("#"), null, { timeout: 15000 });
  const full = await page.getAttribute("#tt-share", "data-share-url");
  const image = await page.getAttribute("#tt-share", "data-share-image");
  return { target, full, image, typedMs };
}

const sheet = (page) => page.evaluate(() => {
  const d = document.getElementById("share-sheet");
  const more = d && d.querySelector("[data-share-more]");
  const panel = d && d.querySelector("[data-share-more-panel]");
  const vis = (el) => !!(el && el.offsetParent !== null && !el.hidden);
  return d ? {
    open: d.open,
    status: (d.querySelector("[data-share-status]") || {}).textContent || "",
    moreVisible: vis(more),
    expanded: more ? more.getAttribute("aria-expanded") : null,
    panelHidden: panel ? panel.hidden : null,
    gridVisible: vis(d.querySelector("[data-share-grid]")),
    copyVisible: vis(d.querySelector("[data-share-copy]")),
    imageVisible: vis(d.querySelector("[data-share-download]")),
    targets: d.querySelectorAll("[data-share-target]").length,
    video: (d.querySelector("[data-share-video]") || {}).dataset ? d.querySelector("[data-share-video]").dataset.video : null,
    videoVisible: vis(d.querySelector("[data-share-video]")),
    videoNote: (d.querySelector("[data-share-video-note]") || {}).textContent || "",
    focus: document.activeElement ? (document.activeElement.getAttribute("data-share-more") !== null ? "more" : document.activeElement.hasAttribute("data-share-native") ? "native" : document.activeElement.tagName) : "",
    /* The run card (release 94). */
    card: vis(d.querySelector("[data-share-card]")),
    cardImg: (() => { const i = d.querySelector("[data-share-card-img]"); return i ? { src: (i.getAttribute("src") || "").slice(0, 5), w: i.naturalWidth, h: i.naturalHeight, alt: i.alt } : null; })(),
    sizes: [...d.querySelectorAll("[data-share-size]")].map((b) => `${b.textContent}:${b.getAttribute("aria-checked")}`),
    copyImage: vis(d.querySelector("[data-share-copy-image]")),
  } : { open: false };
});

// =============================================================== A
console.log("\nA. a desktop: Share copies the link, and the rest is one step further");
const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
await ctxA.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
await ctxA.addInitScript(EVENTS);
const pageA = await ctxA.newPage();
const aErrors = [];
pageA.on("pageerror", (e) => aErrors.push(String(e).slice(0, 200)));
const runA = await typeRun(pageA);
chk(runA.full.startsWith(B + "/r/?") && runA.full.includes("#"), "A. the run has its full link", runA.full.slice(0, 70));
await pageA.evaluate(() => navigator.clipboard.writeText("__nothing__"));
await pageA.evaluate(() => { window.__ttEvents.length = 0; });
const reqA = [];
const onReqA = (r) => { let b = ""; try { b = r.postData() || ""; } catch {} reqA.push({ url: r.url(), method: r.method(), body: b }); };
pageA.on("request", onReqA);
await pressShare(pageA);
await pageA.waitForTimeout(400);
pageA.off("request", onReqA);
const clipA = await pageA.evaluate(() => navigator.clipboard.readText());
/* This server has no Functions, so no short link can be made (the
   short links themselves are check-short-links.mjs's): the press
   shares the long link, as it always did. */
chk(clipA === runA.full, "A. one press puts the whole link on the clipboard, fragment and all", clipA.slice(0, 80));
{
  /* Short links (1 November 2026): a words run is a run of a public
     word list, so the press may ask this site's own /s/ to keep it. It
     asks first whether there is a store (HEAD /s/, with nothing in it);
     this server has none, as the live site has none until the owner
     binds it, so the run is sent nowhere and the long link is shared,
     exactly as before short links. The POST itself, with a store, is
     check-short-links.mjs's. */
  const probes = reqA.filter((r) => r.method === "HEAD" && r.url.startsWith(B) && /^\/s\/?$/.test(new URL(r.url).pathname));
  const shortPosts = reqA.filter((r) => r.method === "POST" && /^\/s\/?$/.test(new URL(r.url).pathname));
  chk(probes.length === 1 && !probes[0].body, "A. the press asks this site's /s/ once whether it keeps short links, with nothing in the request", `${probes.length} HEADs`);
  chk(shortPosts.length === 0, "A. with no store here, the run is sent nowhere", `${shortPosts.length} POSTs`);
  /* blob: is the card drawn in this page (release 94), never a request
     that leaves it. */
  const others = reqA.filter((r) => !r.url.startsWith("blob:") && (r.body.includes(runA.target.slice(0, 12)) || r.url.includes("#") || !r.url.startsWith(B)));
  chk(others.length === 0, "A. and no request carries the text, a #, or leaves the site", others.map((r) => r.url.slice(0, 70)).join(" | "));
}
let sA = await sheet(pageA);
chk(sA.open && /^Link copied\./.test(sA.status), "A. and the sheet says so", sA.status);
chk(sA.moreVisible && sA.expanded === "false" && sA.panelHidden === true && !sA.gridVisible && !sA.copyVisible,
  "A. the sheet opens with More ways to share folded", JSON.stringify(sA));
chk(sA.focus === "more", "A. with focus on More ways to share", sA.focus);
/* The run card (release 94): the picture as it will be sent, with its
   sizes; drawn in this browser, so it waits for nothing on the site. */
await pageA.waitForFunction(() => { const i = document.querySelector("#share-sheet [data-share-card-img]"); return i && i.naturalWidth > 0 && /^blob:/.test(i.src); }, null, { timeout: 20000 }).catch(() => {});
sA = await sheet(pageA);
chk(sA.card && sA.cardImg && sA.cardImg.src === "blob:" && sA.cardImg.w === 1200 && sA.cardImg.h === 630 && /^The card: \d+\.\d\d wpm, [\d.]+% accuracy\.$/.test(sA.cardImg.alt),
  "A. above it, the card as it will be sent, wide by default, with words for a screen reader", JSON.stringify(sA.cardImg));
chk(sA.sizes.join() === "Wide:true,Square:false,Story:false", "A. and its sizes: Wide, Square and Story", sA.sizes.join());
for (const [name, w, h] of [["Square", 1080, 1080], ["Story", 1080, 1920], ["Wide", 1200, 630]]) {
  await pageA.click(`#share-sheet [data-share-size="${name.toLowerCase()}"]`);
  await pageA.waitForFunction(([w, h]) => { const i = document.querySelector("#share-sheet [data-share-card-img]"); return i && i.naturalWidth === w && i.naturalHeight === h; }, [w, h], { timeout: 20000 }).catch(() => {});
  const c = await sheet(pageA);
  chk(c.cardImg.w === w && c.cardImg.h === h && c.sizes.includes(`${name}:true`), `A. ${name}: the card is drawn at ${w} by ${h}`, JSON.stringify(c.cardImg));
}
chk(await pageA.evaluate(() => { try { return localStorage.getItem("tt:share-size"); } catch { return null; } }) === "wide", "A. the size chosen is remembered on this device");
await pageA.focus("#share-sheet [data-share-more]");
await pageA.keyboard.press("Enter");
await pageA.waitForTimeout(200);
sA = await sheet(pageA);
chk(sA.expanded === "true" && sA.copyVisible && sA.imageVisible && sA.copyImage && sA.gridVisible && sA.targets === 11,
  "A. unfolded: Copy link, Copy the image, Save the image and the eleven destinations", JSON.stringify({ e: sA.expanded, c: sA.copyVisible, i: sA.imageVisible, ci: sA.copyImage, t: sA.targets }));
{
  /* Save the image saves the card at the size chosen; Copy the image
     puts the same picture on the clipboard. */
  const [dl] = await Promise.all([pageA.waitForEvent("download", { timeout: 20000 }).catch(() => null), pageA.click("#share-sheet [data-share-download]")]);
  let dim = null;
  if (dl) { const { readFile } = await import("node:fs/promises"); const b = await readFile(await dl.path()); dim = { png: b[0] === 0x89 && b[1] === 0x50, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
  chk(!!dim && dim.png && dim.w === 1200 && dim.h === 630, "A. Save the image saves the card as a PNG, at its size", JSON.stringify(dim));
  await pageA.click("#share-sheet [data-share-copy-image]");
  await pageA.waitForTimeout(800);
  const pasted = await pageA.evaluate(async () => {
    try { const items = await navigator.clipboard.read(); const it = items.find((i) => i.types.includes("image/png")); if (!it) return null; const b = await (await it.getType("image/png")).arrayBuffer(); const v = new DataView(b); return { w: v.getUint32(16), h: v.getUint32(20) }; } catch (e) { return String(e); }
  });
  chk(pasted && pasted.w === 1200 && pasted.h === 630, "A. Copy the image puts the same card on the clipboard", JSON.stringify(pasted));
}
chk(sA.videoVisible && sA.video === "ready", "A. and Make a video", `${sA.video}`);
const copiedEv = (await pageA.evaluate(() => window.__ttEvents.slice())).find((e) => e.name === "share_copied");
chk(!!copiedEv && copiedEv.props.kind === "result", "A. share_copied is recorded for the run", JSON.stringify(copiedEv && copiedEv.props));

// =============================================================== C
console.log("\nC. the video: made here, from the replay, and sent nowhere");
const reqC = [];
pageA.on("request", (r) => { let b = ""; try { b = r.postData() || ""; } catch {} reqC.push({ url: r.url(), body: b }); });
const markC = reqC.length;
const tC = Date.now();
await pageA.click("#share-sheet [data-share-video-make]");
await pageA.waitForTimeout(300);
chk((await sheet(pageA)).video === "making", "C. the button says it is making the video");
const madeC = await pageA.waitForFunction(() => {
  const v = document.querySelector("#share-sheet [data-share-video]");
  return v && v.dataset.video !== "making";
}, null, { timeout: 40000 }).then(() => true).catch(() => false);
const tookC = Date.now() - tC;
const sC = await sheet(pageA);
chk(madeC && sC.video === "made", "C. a video is made", `${sC.video} after ${tookC} ms ${sC.videoNote}`);
const clipInfo = await pageA.evaluate(async () => {
  const v = document.querySelector("#share-sheet [data-share-video-clip]");
  if (!v) return null;
  await new Promise((r) => { if (v.readyState >= 1) r(); else { v.onloadedmetadata = r; setTimeout(r, 4000); } });
  let dur = v.duration;
  if (!Number.isFinite(dur)) {
    /* A recorded webm can report Infinity until it is read to the end. */
    v.currentTime = 1e6;
    await new Promise((r) => { v.ontimeupdate = r; setTimeout(r, 2000); });
    dur = v.duration; v.currentTime = 0;
  }
  const t0 = v.currentTime;
  try { await v.play(); } catch {}
  await new Promise((r) => setTimeout(r, 900));
  return { dur, w: v.videoWidth, h: v.videoHeight, moved: v.currentTime - t0, src: v.src.slice(0, 5) };
});
chk(!!clipInfo && clipInfo.w === 720 && clipInfo.h === 720, "C. 720 by 720", JSON.stringify(clipInfo));
/* The typing plays at the speed it was typed (this run is well under
   20 seconds), then the result: half a second before, 2.6 after. */
const wantC = runA.typedMs / 1000 + 3.1;
chk(!!clipInfo && Math.abs(clipInfo.dur - wantC) <= 1.5, "C. the typing at its real speed, then the result", clipInfo && `${clipInfo.dur.toFixed(1)} s against ${wantC.toFixed(1)} s`);
const timing = await pageA.evaluate(async () => {
  const { videoTiming } = await import("/assets/js/share/run-video.js");
  return [15000, 20000, 30000, 60000, 120000].map((ms) => ({ ms, ...videoTiming(ms) }));
});
chk(timing[0].speed === 1 && timing[1].speed === 1 && timing[0].typingMs === 15000, "C. a run of 20 seconds or less plays in real time", JSON.stringify(timing.slice(0, 2)));
chk(timing[2].speed === 1.5 && timing[3].speed === 3 && timing[4].speed === 6 && timing.slice(2).every((t) => t.typingMs === 20000), "C. a longer one is sped up just enough to fit in 20 seconds", JSON.stringify(timing.slice(2).map((t) => [t.ms, t.speed])));
chk(timing[0].label === null && timing[1].label === null && timing[2].label === "1.5× speed" && timing[3].label === "3× speed" && timing[4].label === "6× speed", "C. a sped-up video says its speed on the frame; a real-time one says nothing", JSON.stringify(timing.map((t) => [t.ms, t.label])));
chk(!!clipInfo && clipInfo.moved > 0.3 && clipInfo.src === "blob:", "C. and it plays, from a file in this page", JSON.stringify(clipInfo));
const duringC = reqC.slice(markC);
const offC = duringC.filter((r) => !r.url.startsWith(ORIGIN) && !/^(blob|data|about):/.test(r.url));
chk(offC.length === 0, "C. not one request left the site while it was made", offC.map((r) => r.url.slice(0, 70)).join(" | ") || `${duringC.length} requests, all this site's`);
const nonCode = duringC.filter((r) => r.url.startsWith(ORIGIN) && !/\.js(\?|$)/.test(r.url));
chk(nonCode.length === 0, "C. and the only ones made were for the page's own code", nonCode.map((r) => r.url.slice(0, 80)).join(" | "));
const fragC = new URLSearchParams(runA.full.split("#")[1]);
const carriersC = duringC.filter((r) => {
  const hay = `${r.url} ${r.body}`;
  return hay.includes("#") || hay.includes(runA.target.slice(0, 16)) || hay.includes(encodeURIComponent(runA.target.slice(0, 16)))
    || hay.includes((fragC.get("r") || fragC.get("ru") || "").slice(0, 24));
});
chk(carriersC.length === 0, "C. none of them carried the text, the replay or a #", carriersC.map((r) => r.url.slice(0, 80)).join(" | "));
const [dlC] = await Promise.all([
  pageA.waitForEvent("download", { timeout: 15000 }).catch(() => null),
  pageA.click("#share-sheet [data-share-video-save]"),
]);
const dlName = dlC ? dlC.suggestedFilename() : "";
const dlBytes = dlC ? (await readFile(await dlC.path())) : null;
chk(!!dlC && /^guerillatype-run\.(mp4|webm)$/.test(dlName) && dlBytes.length > 10000,
  "C. Save the video downloads it", dlC ? `${dlName}, ${dlBytes.length} bytes` : "no download");
const isMp4 = dlBytes && dlBytes.toString("latin1", 4, 8) === "ftyp";
const isWebm = dlBytes && dlBytes[0] === 0x1a && dlBytes[1] === 0x45 && dlBytes[2] === 0xdf && dlBytes[3] === 0xa3;
chk(isMp4 || isWebm, "C. and the file is a real video container", isMp4 ? "mp4" : isWebm ? "webm" : "neither");
const vidEv = (await pageA.evaluate(() => window.__ttEvents.slice())).find((e) => e.name === "share_video_saved");
chk(!!vidEv && vidEv.props.how === "download" && Object.keys(vidEv.props).sort().join(",") === "how,kind,mode",
  "C. share_video_saved carries kind, mode and how, and nothing else", JSON.stringify(vidEv && vidEv.props));
await pageA.keyboard.press("Escape");

/* Offline: the code is loaded, the network goes, the video is still made. */
{
  await pageA.evaluate(() => import("/assets/js/share/run-video.js"));
  await ctxA.setOffline(true);
  const off = await pageA.evaluate(async (u) => {
    const m = await import("/assets/js/share/run-video.js");
    try {
      const v = await m.makeRunVideo({ url: u });
      return { ok: true, size: v.blob.size, type: v.type };
    } catch (e) { return { ok: false, err: String(e && e.message || e) }; }
  }, runA.full);
  await ctxA.setOffline(false);
  chk(off.ok && off.size > 10000, "C. with the network off, the video is still made", JSON.stringify(off));
}

/* The practice page's events, kept before the page is left. */
const eventsAC = await pageA.evaluate(() => window.__ttEvents.slice());

// =============================================================== E
console.log("\nE. the stats page's Share takes the same path");
{
  /* The list of runs is in the Runs and bests report since the quiet
     redesign (plans/quiet.md, phase 6); its address opens that report. */
  await pageA.goto(`${B}/stats/#recent-runs`, { waitUntil: "domcontentloaded" });
  const sel = "button[data-share][data-share-ready]";
  const there = await pageA.waitForSelector(sel, { timeout: 15000 }).then(() => true).catch(() => false);
  chk(there, "E. a past run has its Share button");
  if (there) {
    await pageA.evaluate(() => navigator.clipboard.writeText("__nothing__"));
    await pageA.click(sel);
    await pageA.waitForTimeout(400);
    const clipE = await pageA.evaluate(() => navigator.clipboard.readText());
    const sE = await sheet(pageA);
    chk(clipE.startsWith(B + "/r/?") && clipE.includes("#"), "E. one press copies the run's whole link", clipE.slice(0, 70));
    chk(sE.open && sE.expanded === "false" && /^Link copied\./.test(sE.status), "E. and the sheet opens small, saying so", sE.status);
    await pageA.keyboard.press("Escape");
  }
}

// =============================================================== F
console.log("\nF. analytics hear no text and no url");
{
  const evs = eventsAC.concat(await pageA.evaluate(() => window.__ttEvents.slice()));
  const shareEvs = evs.filter((e) => /^share_/.test(e.name));
  const hay = JSON.stringify(shareEvs);
  chk(shareEvs.length >= 3, "F. the share events were recorded", shareEvs.map((e) => e.name).join(", "));
  chk(!hay.includes("http") && !hay.includes("#") && !hay.includes(runA.target.slice(0, 12)),
    "F. and not one carries a url, a # or the text", hay.slice(0, 120));
}
chk(aErrors.length === 0, "A-F. the desktop pages threw nothing", aErrors.join(" | "));
await ctxA.close();

// =============================================================== B
console.log("\nB. a phone: the card first, then the system share menu with it");
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", deviceScaleFactor: 2 };
const ctxB = await browser.newContext(phone);
await ctxB.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
await ctxB.addInitScript(EVENTS);
await ctxB.addInitScript(SHARE_STUB);
const pageB = await ctxB.newPage();
const bErrors = [];
pageB.on("pageerror", (e) => bErrors.push(String(e).slice(0, 200)));
const runB = await typeRun(pageB);
await pageB.evaluate(() => navigator.clipboard.writeText("__nothing__"));
await pressShare(pageB, { tap: true });
await pageB.waitForTimeout(500);
let sB = await sheet(pageB);
/* Release 94: the person sees the card before it goes, so the first tap
   opens the sheet on it, not the system menu. */
chk((await pageB.evaluate(() => window.__shares.length)) === 0 && sB.open && sB.card && sB.expanded === "true" && sB.focus === "native",
  "B. one tap opens the sheet on the card, its sizes and Share, with focus on Share; the system menu waits for it", JSON.stringify({ card: sB.card, e: sB.expanded, focus: sB.focus }));
await pageB.waitForFunction(() => { const i = document.querySelector("#share-sheet [data-share-card-img]"); return i && i.naturalWidth > 0; }, null, { timeout: 20000 }).catch(() => {});
const sheetBox = await pageB.evaluate(() => {
  const r = document.getElementById("share-sheet").getBoundingClientRect();
  return { bottom: Math.round(r.bottom), width: Math.round(r.width), vh: innerHeight, vw: innerWidth, sw: document.getElementById("share-sheet").scrollWidth <= document.getElementById("share-sheet").clientWidth + 1 };
});
chk(Math.abs(sheetBox.bottom - sheetBox.vh) <= 2 && sheetBox.width >= sheetBox.vw - 2 && sheetBox.sw,
  "B. on a phone it rises from the bottom edge, full width, with nothing wider than it", JSON.stringify(sheetBox));
for (const [size, w, h] of [["square", 1080, 1080], ["story", 1080, 1920], ["wide", 1200, 630]]) {
  await pageB.evaluate(() => { window.__shareMode = "ok"; window.__shares.length = 0; });
  await pageB.tap(`#share-sheet [data-share-size="${size}"]`);
  await pageB.waitForFunction(([w, h]) => { const i = document.querySelector("#share-sheet [data-share-card-img]"); return i && i.naturalWidth === w && i.naturalHeight === h; }, [w, h], { timeout: 20000 }).catch(() => {});
  await pageB.tap("#share-sheet [data-share-native]");
  await pageB.waitForTimeout(600);
  const sh = await pageB.evaluate(() => window.__shares.slice());
  const f = ((sh[0] || {}).files || [])[0];
  /* Release 100: with a picture, the link rides in the words, since an
     app that takes a file drops a separate link. */
  chk(sh.length === 1 && !sh[0].url && (sh[0].text || "").endsWith(` ${runB.full}`) && !!f && f.type === "image/png" && f.head[0] === 0x89 && f.w === w && f.h === h,
    `B. Share opens the system menu once, with the card at ${w} by ${h} and the whole link in its words`, JSON.stringify({ n: sh.length, text: (sh[0] && sh[0].text || "").slice(0, 60), f }));
  if (size === "square") {
    chk(/^\d+\.\d\d wpm/.test(sh[0] && sh[0].title || "") && !((sh[0] && sh[0].text) || "").split(" http")[0].includes(runB.target.slice(0, 12)) && !/ · test · /.test((sh[0] && sh[0].text) || ""), "B. its title and words are numbers and the test's setup, not the words typed", `${sh[0] && sh[0].title}`);
  }
}
const clipB = await pageB.evaluate(() => navigator.clipboard.readText());
chk(clipB === "__nothing__", "B. nothing was written to the clipboard on the phone", clipB.slice(0, 40));

/* Closing the menu is a choice, not a failure. */
await pageB.evaluate(() => { window.__shareMode = "abort"; window.__shares.length = 0; });
await pageB.tap("#share-sheet [data-share-native]");
await pageB.waitForTimeout(500);
sB = await sheet(pageB);
chk(sB.open && sB.status === "", "B. a closed menu leaves the sheet as it was, with no complaint", JSON.stringify({ status: sB.status }));

/* A menu that will not open says so, in the sheet. */
await pageB.evaluate(() => { window.__shareMode = "refuse"; window.__shares.length = 0; });
await pageB.tap("#share-sheet [data-share-native]");
await pageB.waitForTimeout(500);
sB = await sheet(pageB);
chk(/would not open its share menu/.test(sB.status) && sB.copyVisible,
  "B. a menu that will not open says so in plain words, beside the other ways", sB.status);
chk(!/[–—]/.test(sB.status), "B. with no dash in it", sB.status);

/* The video through the system menu, as a file. */
await pageB.evaluate(() => { window.__shareMode = "ok"; window.__shares.length = 0; });
await pageB.tap("#share-sheet [data-share-video-make]");
const madeB = await pageB.waitForFunction(() => document.querySelector("#share-sheet [data-share-video]").dataset.video === "made", null, { timeout: 40000 }).then(() => true).catch(() => false);
chk(madeB, "B. the video is made on the phone too");
const vShare = await pageB.isVisible("#share-sheet [data-share-video-share]");
chk(vShare, "B. and offered to the system menu, since this browser shares files");
if (vShare) {
  await pageB.tap("#share-sheet [data-share-video-share]");
  await pageB.waitForTimeout(400);
  const sv = (await pageB.evaluate(() => window.__shares.slice())).pop() || {};
  const vf = (sv.files || [])[0];
  chk(!!vf && /^video\/(mp4|webm)$/.test(vf.type) && vf.size > 10000 && /^guerillatype-run\.(mp4|webm)$/.test(vf.name),
    "B. Share the video hands the menu a video file", JSON.stringify(vf));
}
await pageB.screenshot({ path: "audit/share/gate-phone-video.png" }).catch(() => {});
chk(bErrors.length === 0, "B. the phone pages threw nothing", bErrors.join(" | "));
await ctxB.close();

// =============================================================== D
console.log("\nD. no recorder, no video, and the sheet says why");
for (const [why, init, want] of [
  ["no MediaRecorder", () => { try { delete window.MediaRecorder; } catch {} window.MediaRecorder = undefined; }, /cannot record video/],
  ["no format to record in", () => { if (window.MediaRecorder) window.MediaRecorder.isTypeSupported = () => false; }, /no video format it can record in/],
]) {
  const ctxD = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  await ctxD.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
  await ctxD.addInitScript(init);
  const pageD = await ctxD.newPage();
  const dErrors = [];
  pageD.on("pageerror", (e) => dErrors.push(String(e).slice(0, 200)));
  await typeRun(pageD);
  await pressShare(pageD);
  await pageD.waitForTimeout(300);
  await pageD.click("#share-sheet [data-share-more]");
  await pageD.waitForTimeout(200);
  const sD = await sheet(pageD);
  const makeVisible = await pageD.isVisible("#share-sheet [data-share-video-make]");
  chk(!makeVisible && sD.video === "unavailable", `D. ${why}: there is no Make a video button`, String(sD.video));
  chk(want.test(sD.videoNote) && !/[–—]/.test(sD.videoNote), `D. ${why}: and the sheet says why, where the video would be`, sD.videoNote);
  chk(sD.copyVisible && sD.imageVisible, `D. ${why}: the link and the image are still there`);
  chk(dErrors.length === 0, `D. ${why}: nothing threw`, dErrors.join(" | "));
  await ctxD.close();
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
