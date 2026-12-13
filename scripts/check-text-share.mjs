#!/usr/bin/env node
/* Add a text from another app's Share menu (plans/your-texts.md, release
   14; finding 32; engine/text-share.js, src/sw.njk, src/site.webmanifest.njk,
   pages/texts-add-boot.js).

   A person's texts are private, so a share is never a GET (its words would
   ride in the address) and never reaches the server. The installed app's
   share_target is a POST; the worker answers it on the device, keeps what
   was shared in a small database of its own, and sends the page to Add a
   text with a 303. The page takes the share once and treats it as a paste
   or a chosen file. Nothing is saved until Save text is pressed.

   Node half (no browser):
     A. The manifest: share_target is a POST, multipart, with the action,
        the params, and every kind the Add box already reads; the action is
        not a page of the site.
     B. The worker's source: the POST is answered before the GET-only line,
        by a function that never calls fetch(), whose failure is a redirect
        to #shared-failed; the names and the age match the page's module.
     B2. The Pages function for the case where no worker took the POST
        (functions/texts/add/shared/index.js): called with a body that
        throws if anything reads it, it answers 303 to
        /texts/add/#shared-failed with no-store and the body is untouched;
        its code holds no call that reads a body; any other method is sent
        to /texts/add/; src/_routes.json routes both spellings to it.
     C. The reading of a share (readShare): a file, words, words with an
        address (the words only), an address alone (in the address field or
        in the text field), nothing, more than one file.
     D. The page holds no standing word for it: the sentences are in the
        script and shown after a share only.

   Browser half (this gate serves the build itself, and counts every request
   the server gets, whatever its method and path), in both builds:
     E. The worker controls the page, and a multipart POST to the action is
        answered by the worker with a redirect, and the server never sees a
        request for the action or any POST at all.
     F. Shared words: in the box with the shared title, the preview drawn,
        nothing stored for it before Save text (localStorage, every
        IndexedDB, session storage), the share database empty after, the
        address cleared, and Save text saves it.
     G. Words with an address: the words are used, the address is not added.
     H. A .txt file, a sent file and a PDF each open as they do when chosen;
        two files read the first and say so.
     I. An address alone (in either field): the sentence, no text, no fetch
        of that address, nothing else asked of the network.
     J. Taken once: a reload of #shared, #shared-failed, an empty share and
        a share the worker could not read each give the plain sentence.
     K. Age: a share older than the limit is dropped, never read, and a plain
        visit sweeps it.
     L. Every other request the worker handled is as it was: another POST
        goes to the network, a GET of a page is answered.
     M. Nothing about a share goes to analytics or in any request.
     N. 390 and 1440 px: nothing overflows or is cut off.
     O. What happens when no worker controls the page, said as it is.

   Usage: node scripts/check-text-share.mjs              (node half)
          BASE_URL=<ignored> node scripts/check-text-share.mjs   (both; serves _site itself) */
import { createServer } from "node:http";
import { readFile, stat, mkdtemp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import * as F from "./lib/your-texts-fixtures.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const ROOT = resolve(process.env.SITE || "_site");
const ACTION = "/texts/add/shared/";
const SAYS = {
  gone: "Nothing was shared, or it was already taken. Paste the text here, or choose a file.",
  failed: "The share could not be received. Share it again, or paste the text here.",
  address: "A page's address cannot be added. Copy the words from the page and paste them here.",
  words: "The words you shared are in the box. Nothing is saved until you press Save text.",
  more: "Only the first file was read. Add the others one at a time.",
};
const WORD = "Quillzorbal";   // a word no other text of the site holds
try { await stat(join(ROOT, "index.html")); } catch {
  console.log(`  FAIL  ${ROOT}/index.html is missing: build first`);
  console.log("\n0 passed, 1 failed"); process.exit(1);
}

/* ══ A. The manifest ═══════════════════════════════════════════════ */
console.log("\n## A. The manifest");
const manifest = JSON.parse(await readFile(join(ROOT, "site.webmanifest"), "utf8"));
const st = manifest.share_target || {};
eq([st.action, st.method, st.enctype], [ACTION, "POST", "multipart/form-data"], "A. share_target is a POST, multipart, to the action");
eq([st.params && st.params.title, st.params.text, st.params.url], ["title", "text", "url"], "A. its params name the title, the text and the url");
const files = (st.params && st.params.files) || [];
chk(Array.isArray(files) && files.length === 1 && files[0].name === "files", "A. one files param named files", JSON.stringify(files));
const accepts = new Set((files[0] && files[0].accept) || []);
const addSrc = await readFile("src/texts-add.njk", "utf8");
const boxAccept = (/id="uploader-file"[^>]*accept="([^"]+)"/.exec(addSrc) || [])[1] || "";
const boxKinds = boxAccept.split(",").map((s) => s.trim()).filter(Boolean);
chk(boxKinds.length > 10 && boxKinds.every((k) => accepts.has(k)), "A. it accepts every kind the Add box accepts", boxKinds.filter((k) => !accepts.has(k)).join(" "));
chk(accepts.has(".pdf") && accepts.has(".epub") && accepts.has(".docx") && accepts.has(".odt") && accepts.has(".rtf") && accepts.has(".md") && accepts.has(".html") && accepts.has(".txt") && accepts.has(".json"), "A. and names plain text, Markdown, HTML, RTF, Word, OpenDocument, EPUB, PDF and the sent file's .json");
chk(!/"method"\s*:\s*"GET"/i.test(JSON.stringify(st)) && !("url" in st.params && /^\//.test(st.params.url) && false), "A. it is never a GET");
chk(!existsSync(join(ROOT, "texts", "add", "shared", "index.html")) && !existsSync(join(ROOT, "texts", "add", "shared.html")), "A. no page of the site is at the action's address");
chk(manifest.scope === "/" && st.action.startsWith(manifest.scope), "A. the action is inside the app's scope");

/* ══ B2. The function that answers the POST when no worker did ═════ */
console.log("\n## B2. The edge function");
{
  const fnPath = "functions/texts/add/shared/index.js";
  const fnSrc = await readFile(fnPath, "utf8");
  const fn = await import(pathToFileURL(resolve(fnPath)).href);
  let pulled = 0;
  /* highWaterMark 0: the stream is pulled only when something reads it. */
  const body = new ReadableStream({ pull() { pulled++; throw new Error("the body was read"); } }, { highWaterMark: 0 });
  const req = new Request("https://example.test/texts/add/shared/", { method: "POST", body, duplex: "half", headers: { "content-type": "multipart/form-data; boundary=x" } });
  const res = await fn.onRequestPost({ request: req, env: {} });
  chk(res.status === 303 && new URL(res.headers.get("location"), "https://example.test").pathname + new URL(res.headers.get("location"), "https://example.test").hash === "/texts/add/#shared-failed", "B2. a POST is answered 303 to /texts/add/#shared-failed", `${res.status} ${res.headers.get("location")}`);
  chk(res.headers.get("cache-control") === "no-store", "B2. and the answer is no-store");
  await new Promise((r) => setTimeout(r, 20));
  chk(req.bodyUsed === false && pulled === 0 && !body.locked, "B2. the body was never read: bodyUsed is false and the stream was never pulled or locked", `used ${req.bodyUsed}, pulled ${pulled}, locked ${body.locked}`);
  const bare = await fn.onRequestPost();
  chk(bare.status === 303, "B2. it needs nothing from the request to answer");
  const get = await fn.onRequest({ request: new Request("https://example.test/texts/add/shared/"), env: {} });
  chk(get.status === 303 && get.headers.get("location") === "/texts/add/" && get.headers.get("cache-control") === "no-store", "B2. any other method is sent to /texts/add/ with no flag", `${get.status} ${get.headers.get("location")}`);
  const code = fnSrc.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  chk(!/\.(formData|text|json|arrayBuffer|blob|bytes)\s*\(/.test(code) && !/\.body\b|bodyUsed|\bgetReader\b|console\.|\bfetch\s*\(|\bimport\b|\benv\b|\.headers\.get|CF-Connecting|cf-connecting/i.test(code), "B2. its code never reads the body, logs, fetches, imports or uses a binding or a header of the request");
  chk(/export function onRequestPost\(\)/.test(code), "B2. onRequestPost takes no argument at all");
  const routes = JSON.parse(await readFile("src/_routes.json", "utf8")).include;
  chk(routes.includes("/texts/add/shared") && routes.includes("/texts/add/shared/"), "B2. src/_routes.json sends both spellings of the address to it", routes.join(" "));
}

/* ══ B. The worker's source ═════════════════════════════════════════ */
console.log("\n## B. The worker");
const sw = await readFile(join(ROOT, "sw.js"), "utf8");
const mod = await readFile("src/assets/js/engine/text-share.js", "utf8");
{
  const at = (s) => sw.indexOf(s);
  const post = at('req.method === "POST"'), get = at('req.method !== "GET"');
  chk(post > 0 && get > post, "B. a POST is looked at before the GET-only line");
  const fnStart = at("async function keepShare(");
  const fnEnd = at('self.addEventListener("fetch"');
  const fn = fnStart > 0 && fnEnd > fnStart ? sw.slice(fnStart, fnEnd) : "";
  chk(fn.length > 200, "B. keepShare is there");
  chk(!/\bfetch\s*\(/.test(fn) && !/caches\./.test(fn) && !/XMLHttpRequest|sendBeacon|WebSocket/.test(fn), "B. it never calls fetch(), a cache or the network");
  chk(/catch[^{]*\{\s*return shareRedirect\("shared-failed"\)/.test(fn) && /return shareRedirect\("shared"\)/.test(fn), "B. it answers with #shared, and a failure with #shared-failed");
  chk(/Response\.redirect\(.*,\s*303\)/.test(sw), "B. the answer is a 303");
  const handler = sw.slice(at('self.addEventListener("fetch"'), get);
  chk(/respondWith\(keepShare\(req\)\)/.test(handler) && !/fetch\(req\)/.test(handler), "B. the POST branch hands the request to keepShare and nothing else");
  const only = /pathname === SHARE_PATH/.test(handler) && sw.includes(`const SHARE_PATH = "${ACTION}"`);
  chk(only, "B. only the action's path is answered; any other POST is not touched");
  const grab = (s, k) => (new RegExp(`const ${k} = "([^"]+)"`).exec(s) || [])[1];
  eq([grab(sw, "SHARE_DB"), grab(sw, "SHARE_STORE"), grab(sw, "SHARE_KEY")], [grab(mod, "SHARE_DB"), grab(mod, "SHARE_STORE"), grab(mod, "SHARE_KEY")], "B. the worker and the page use the same database, store and key");
  chk(/SHARE_MAX_AGE = 5 \* 60 \* 1000/.test(mod), "B. a share is kept five minutes at most");
  chk(!/new Request|\.clone\(\)/.test(fn), "B. the request body is read once, here");
}

/* ══ C. The reading of a share ═════════════════════════════════════ */
console.log("\n## C. The reading of a share");
{
  const { readShare, SHARE_SAYS } = await import("../src/assets/js/engine/text-share.js");
  const f = (n = 5) => ({ name: "a.txt", size: n });
  eq(readShare(null).kind, "none", "C. nothing is nothing");
  eq(readShare({}).kind, "none", "C. an empty share is nothing");
  eq(readShare({ text: "  \n " }).kind, "none", "C. blank words are nothing");
  eq(readShare({ text: "A few words.", title: " A  title " }), { kind: "words", text: "A few words.", title: "A title" }, "C. words, with the title tidied");
  eq(readShare({ text: "A few words.", url: "https://example.com/x" }).kind, "words", "C. words with an address are words");
  chk(!("url" in readShare({ text: "A few words.", url: "https://example.com/x" })) && !JSON.stringify(readShare({ text: "A few words.", url: "https://example.com/x" })).includes("example.com"), "C. the address is dropped, not added to the words");
  eq(readShare({ text: "Read this: https://example.com/x" }).kind, "words", "C. a sentence that holds an address is words");
  eq(readShare({ url: "https://example.com/x" }).kind, "address", "C. an address in the url field is an address");
  eq(readShare({ text: "https://example.com/x?a=1", title: "A page" }).kind, "address", "C. an address in the text field is an address, whatever its title");
  eq(readShare({ text: "www.example.com/x" }).kind, "address", "C. www. alone is an address");
  eq(readShare({ title: "Only a title" }).kind, "none", "C. a title alone is nothing");
  eq(readShare({ file: f(), files: 1, text: "ignored words" }).kind, "file", "C. a file wins over words");
  eq(readShare({ file: f(), files: 3 }).extra, 2, "C. three files: the first is taken, two are left");
  eq(readShare({ file: f(0), files: 1 }).kind, "none", "C. an empty file is nothing");
  chk(Object.values(SHARE_SAYS).every((s) => typeof s === "string" && !/[–—]/.test(s) && !/service worker|custom text/i.test(s)), "C. the sentences hold no dash and no machinery");
  eq([SHARE_SAYS.gone, SHARE_SAYS.failed, SHARE_SAYS.address, SHARE_SAYS.words, SHARE_SAYS.more], [SAYS.gone, SAYS.failed, SAYS.address, SAYS.words, SAYS.more], "C. the sentences are the ones asked for");
}

/* ══ D. No standing word ═══════════════════════════════════════════ */
console.log("\n## D. No standing word on the page");
{
  const html = await readFile(join(ROOT, "texts", "add", "index.html"), "utf8");
  chk(!/shared|share menu|Share menu|already taken/i.test(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")), "D. Add a text holds no word about sharing until something is shared");
}

if (!process.env.BASE_URL && !process.env.PORT) {
  console.log(`\ntext-share: ${pass} passed, ${fail} failed (node half; set PORT for the browser half)`);
  process.exit(fail ? 1 : 0);
}

/* ══ the browser half ═════════════════════════════════════════════ */
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
};
/* Every request the server gets, in order: this is what "never reaches the
   server" is counted against. */
const seen = [];
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  seen.push({ method: req.method, path: url.pathname, search: url.search });
  if (req.method !== "GET" && req.method !== "HEAD") {
    req.resume();
    res.writeHead(405, { allow: "GET, HEAD" });
    return res.end("not allowed");
  }
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-cache" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
const PORT = Number(process.env.PORT) || 8800 + Math.floor(Math.random() * 15);
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const DIR = await mkdtemp(join(tmpdir(), "gt-share-"));
console.log(`\n(browser half: ${ACCOUNTS ? "accounts on" : "accounts off"}, ${B})`);

const browser = await chromium.launch();
const errors = [];
const outside = [];   // requests to any host but this one
/* A context that lets the worker work (never serviceWorkers: "block"), with a
   stub for the analytics call that records what it is given. */
async function context({ width = 1366, height = 900, sw = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: sw ? "allow" : "block", deviceScaleFactor: process.env.SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => {
    window.__ttEvents = [];
    window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
  });
  return ctx;
}
async function page(ctx, { quiet = false } = {}) {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => { if (quiet) return; errors.push(String(e).slice(0, 200)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });
  p.on("console", (m) => { if (m.type() === "error" && !quiet) { errors.push(m.text().slice(0, 200)); console.log("  CONSOLE:", m.text().slice(0, 200)); } });
  p.on("request", (r) => { const u = new URL(r.url()); if (u.origin !== B) outside.push({ method: r.method(), url: r.url(), body: r.postData() || "" }); });
  return p;
}
/* Open the site, wait for the worker, and reload so it controls the page. */
async function controlled(p) {
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p.reload({ waitUntil: "load" });
  return p.evaluate(() => !!navigator.serviceWorker.controller);
}
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
const status = (p) => text(p, "#import-status-text");
const ready = (p) => p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/* A share as another app's Share menu sends it: a real multipart form
   submitted to the action. The page lands on Add a text by the worker's
   redirect, or somewhere else if nothing answered. */
async function share(p, { title, text: words, url, files = [], enctype = "multipart/form-data" }) {
  await p.evaluate((enc) => {
    document.getElementById("gt-share-form")?.remove();
    const f = document.createElement("form");
    f.id = "gt-share-form"; f.method = "POST"; f.action = "/texts/add/shared/"; f.enctype = enc;
    f.style.display = "none";
    document.body.append(f);
  }, enctype);
  const field = (name, value) => p.evaluate(([n, v]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = n; i.value = v; document.getElementById("gt-share-form").append(i); }, [name, value]);
  if (title != null) await field("title", title);
  if (words != null) await field("text", words);
  if (url != null) await field("url", url);
  if (files.length) {
    await p.evaluate(() => { const i = document.createElement("input"); i.type = "file"; i.name = "files"; i.multiple = true; i.id = "gt-share-files"; document.getElementById("gt-share-form").append(i); });
    await p.setInputFiles("#gt-share-files", files);
  }
  await Promise.all([
    p.waitForURL((u) => /\/texts\/add\//.test(u.pathname) || u.pathname !== "/guide/", { timeout: 30000 }).catch(() => {}),
    p.evaluate(() => document.getElementById("gt-share-form").submit()),
  ]);
}
/* Every store the browser keeps for the site, as one string. */
const everything = (p) => p.evaluate(async () => {
  const out = { ls: {}, ss: {}, idb: {} };
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); out.ls[k] = localStorage.getItem(k); }
  for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); out.ss[k] = sessionStorage.getItem(k); }
  const dbs = (indexedDB.databases ? await indexedDB.databases() : []).map((d) => d.name).sort();
  for (const name of dbs) {
    out.idb[name] = await new Promise((res) => {
      const rq = indexedDB.open(name);
      rq.onerror = () => res("unreadable");
      rq.onsuccess = () => {
        const db = rq.result;
        const names = [...db.objectStoreNames];
        if (!names.length) { db.close(); res({}); return; }
        const tx = db.transaction(names, "readonly");
        const all = {};
        let left = names.length;
        for (const n of names) {
          const r = tx.objectStore(n).getAll();
          r.onsuccess = () => { try { all[n] = JSON.stringify(r.result); } catch { all[n] = String(r.result.length); } if (!--left) { db.close(); res(all); } };
          r.onerror = () => { all[n] = "unreadable"; if (!--left) { db.close(); res(all); } };
        }
      };
    });
  }
  return out;
});
const without = (snap, name) => JSON.stringify({ ...snap, idb: Object.fromEntries(Object.entries(snap.idb).filter(([k]) => k !== name)) });
/* The share database: how many records it holds, and the record. */
const shareDb = (p) => p.evaluate(() => new Promise((res) => {
  const rq = indexedDB.open("gt-shared", 1);
  rq.onupgradeneeded = () => { rq.result.createObjectStore("share"); };
  rq.onerror = () => res({ error: true });
  rq.onsuccess = () => {
    const db = rq.result;
    const tx = db.transaction("share", "readonly");
    const all = tx.objectStore("share").getAll();
    const keys = tx.objectStore("share").getAllKeys();
    tx.oncomplete = () => { db.close(); res({ count: all.result.length, keys: keys.result, rec: all.result[0] ? { at: all.result[0].at, title: all.result[0].title, text: all.result[0].text, url: all.result[0].url, files: all.result[0].files, file: all.result[0].file ? { name: all.result[0].file.name, size: all.result[0].file.size } : null } : null }); };
    tx.onerror = () => { db.close(); res({ error: true }); };
  };
}));
const putOld = (p, ms, extra = {}) => p.evaluate(([age, more]) => new Promise((res) => {
  const rq = indexedDB.open("gt-shared", 1);
  rq.onupgradeneeded = () => { rq.result.createObjectStore("share"); };
  rq.onsuccess = () => {
    const db = rq.result;
    const tx = db.transaction("share", "readwrite");
    tx.objectStore("share").put({ at: Date.now() - age, title: "Old", text: "Old words from a share long gone.", url: "", files: 0, file: null, ...more }, "latest");
    tx.oncomplete = () => { db.close(); res(true); };
  };
}), [ms, extra]);
const txt = (name, body) => ({ name, mimeType: "text/plain", buffer: Buffer.from(body) });
/* A fresh load of a page, even when only its # differs from the one open. */
const visit = async (p, path) => { await p.goto(B + "/offline/", { waitUntil: "domcontentloaded" }); await p.goto(B + path, { waitUntil: "domcontentloaded" }); await ready(p); };
const mark = () => seen.length;
const since = (n) => seen.slice(n);

/* ══ E. The worker answers the POST ════════════════════════════════ */
console.log("\n## E. The worker answers the share, and the server never sees it");
{
  const ctx = await context();
  const p = await page(ctx);
  const ctl = await controlled(p);
  chk(ctl, "E. the worker is installed and controls the page");
  const n0 = mark();
  /* Straight from the page: a multipart POST with the redirect left alone. */
  const r = await p.evaluate(async () => {
    const fd = new FormData();
    fd.set("title", "A title");
    fd.set("text", "Quillzorbal words from another app.");
    fd.append("files", new File(["file words"], "a.txt", { type: "text/plain" }));
    const res = await fetch("/texts/add/shared/", { method: "POST", body: fd, redirect: "manual" });
    return { type: res.type, status: res.status };
  });
  chk(r.type === "opaqueredirect", "E. a multipart POST to the action is answered with a redirect", JSON.stringify(r));
  const rec = await shareDb(p);
  chk(rec.count === 1 && rec.keys[0] === "latest", "E. one record, under one key, is kept on the device", JSON.stringify(rec));
  chk(rec.rec && rec.rec.text === "Quillzorbal words from another app." && rec.rec.title === "A title" && rec.rec.files === 1 && rec.rec.file && rec.rec.file.name === "a.txt", "E. it holds the words, the title and the first file", JSON.stringify(rec.rec));
  chk(rec.rec && Math.abs(Date.now() - rec.rec.at) < 20000, "E. and the time it was kept");
  const got = since(n0);
  chk(!got.some((x) => x.method !== "GET"), "E. the server got no request that was not a GET", JSON.stringify(got.filter((x) => x.method !== "GET")));
  chk(!got.some((x) => x.path.startsWith("/texts/add/shared")), "E. and none for the action's address", JSON.stringify(got));
  chk(!JSON.stringify(got).includes("Quillzorbal") && !JSON.stringify(got).includes("another%20app"), "E. and none carried a word of it");
  /* A real form submit: the page lands on Add a text. */
  await share(p, { title: "Dawn", text: `${WORD} came over the quiet harbor at dawn.` });
  await ready(p);
  const where = new URL(p.url());
  chk(where.pathname === "/texts/add/", "E. a real form submit lands on Add a text", p.url());
  chk(!since(n0).some((x) => x.method === "POST" || x.path.startsWith("/texts/add/shared")), "E. and the server has still seen no POST and no request for the action");
  await ctx.close();
}

/* ══ F. Shared words ═══════════════════════════════════════════════ */
console.log("\n## F. Shared words open as a paste");
const WORDS = `${WORD} came over the quiet harbor at dawn, and nobody answered the bell.\n\nThe boats lay along the stone quay while the gulls turned over grey water.\n\nGrain was ground before the light came.`;
{
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  await visit(p, "/texts/add/");
  const n0 = mark();
  await share(p, { title: "The Salt Road", text: WORDS, url: "" });
  await ready(p);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  chk((await p.inputValue("#paste-text")) === WORDS, "F. the shared words are in the box, as a paste puts them");
  chk((await p.inputValue("#paste-title")) === "The Salt Road", "F. the title field holds the shared title");
  chk((await status(p)) === SAYS.words, "F. one sentence says nothing is saved until Save text", await status(p));
  chk(/\d+ words?/.test((await text(p, "#preview-stats")) || ""), "F. the preview is drawn", await text(p, "#preview-stats"));
  chk(new URL(p.url()).hash === "" && new URL(p.url()).search === "", "F. #shared is cleared from the address", p.url());
  chk(!p.url().includes(WORD), "F. and no word is in the address");
  const snap = await everything(p);
  const rest = without(snap, "gt-shared");
  chk(!rest.includes(WORD), "F. before Save, no word is in localStorage, session storage or any IndexedDB of the texts");
  eq(await shareDb(p).then((s) => s.count), 0, "F. the share database holds nothing once the page took it");
  chk(!snap.idb["gt-shared"] || !JSON.stringify(snap.idb["gt-shared"]).includes(WORD), "F. and no word is left in it");
  chk(!since(n0).some((x) => x.method !== "GET" || x.path.startsWith("/texts/add/shared")), "F. the server saw no POST and no request for the action");
  /* The box is the box: Save text saves it. */
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  const saved = await everything(p);
  chk(without(saved, "gt-shared").includes(WORD), "F. Save text saves it");
  chk(Object.values(saved.ls).join("").includes("The Salt Road"), "F. and the text is on the list under the shared title");
  await ctx.close();
}

/* ══ G. Words with an address ══════════════════════════════════════ */
console.log("\n## G. Words with an address");
{
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  const n0 = mark(); const o0 = outside.length;
  await share(p, { title: "From a page", text: `${WORD} read this slowly, one sentence at a time.`, url: "https://news.example.org/a-long-address?id=77" });
  await ready(p);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  const box = await p.inputValue("#paste-text");
  chk(box === `${WORD} read this slowly, one sentence at a time.`, "G. the words are used as they were", box);
  chk(!box.includes("example.org") && !box.includes("http"), "G. the address is not added to the text");
  chk(!since(n0).some((x) => /example\.org/.test(x.path + x.search)) && !outside.slice(o0).some((x) => /example\.org/.test(x.url)), "G. and the address is not asked for");
  await ctx.close();
}

/* ══ H. Files ══════════════════════════════════════════════════════ */
console.log("\n## H. A shared file opens as a chosen file");
{
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  /* A .txt file. */
  const body = `${WORD} came over the quiet harbor at dawn.\n\nThe boats lay along the stone quay while the gulls turned over grey water.\n`;
  await share(p, { title: "ignored.txt", text: "", files: [txt("harbor-notes.txt", body)] });
  await ready(p);
  await p.waitForFunction(() => /^Read /.test((document.querySelector("#import-status-text") || {}).textContent || ""), null, { timeout: 30000 });
  chk((await p.inputValue("#paste-text")).startsWith(`${WORD} came over`), "H. a shared .txt file's words are in the box");
  chk(/Harbor notes/i.test(await p.inputValue("#paste-title")), "H. and its title comes from the file's name", await p.inputValue("#paste-title"));
  chk(/^Read the plain text|^Read .*harbor-notes\.txt/.test(await status(p)) && /Check the preview, then save it/.test(await status(p)), "H. the line is the one a chosen file gets", await status(p));
  chk(!(await everything(p)).ls["tt:custom-texts"] || !(await everything(p)).ls["tt:custom-texts"].includes(WORD), "H. nothing is saved yet");
  /* A sent file. */
  const sent = { guerillatype: "text", version: 1, title: "The Lamplighter", kind: "prose", chapters: [{ title: "Dusk", paragraphs: [`${WORD} at dusk he comes along the quay.`, "He knows each post by wind and rust."] }] };
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await share(p, { files: [{ name: "The-Lamplighter.guerillatype-text.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(sent)) }] });
  await ready(p);
  await p.waitForFunction(() => /Read “/.test((document.querySelector("#import-status-text") || {}).textContent || ""), null, { timeout: 30000 });
  chk((await p.inputValue("#paste-title")) === "The Lamplighter" && (await text(p, "#paste-save")) === "Save to your texts", "H. a shared sent file shows its title and Save to your texts, as a chosen one does");
  chk(/someone sent as a file\. Nothing is saved until you choose/.test((await text(p, "#paste-notice")) || ""), "H. with the line that says it came from someone");
  /* A PDF. */
  const pp = await ctx.newPage();
  await pp.setContent(F.pdfHtml());
  const pdf = await pp.pdf(F.PDF_OPTIONS);
  await pp.close();
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await share(p, { files: [{ name: "salt-road.pdf", mimeType: "application/pdf", buffer: pdf }] });
  await ready(p);
  await p.waitForFunction(() => /^Read /.test((document.querySelector("#import-status-text") || {}).textContent || "") || /could not|cannot/.test((document.querySelector("#import-status-text") || {}).textContent || ""), null, { timeout: 90000 });
  chk(/^Read the PDF/.test(await status(p)) || /^Read .*salt-road\.pdf/.test(await status(p)), "H. a shared PDF is read as a chosen one is", await status(p));
  chk((await p.inputValue("#paste-text")).length > 200 && !(await p.$("#import-preview[hidden]")), "H. its words are in the box and the preview is drawn");
  /* Two files: the first, and one sentence. */
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await share(p, { files: [txt("first-one.txt", `${WORD} first file, the one that is read.\n`), txt("second-one.txt", "Second file words.\n")] });
  await ready(p);
  await p.waitForFunction(() => /^Read /.test((document.querySelector("#import-status-text") || {}).textContent || ""), null, { timeout: 30000 });
  chk((await p.inputValue("#paste-text")).startsWith(`${WORD} first file`), "H. with two files the first is read");
  chk((await text(p, "#paste-notice")) === SAYS.more, "H. and one sentence says one file is added at a time", await text(p, "#paste-notice"));
  await ctx.close();
}

/* ══ I. An address alone ═══════════════════════════════════════════ */
console.log("\n## I. An address alone");
for (const [what, args] of [
  ["in the url field", { title: "A page", url: "https://news.example.org/reading-room?x=1" }],
  ["in the text field", { title: "A page", text: "https://news.example.org/reading-room?x=1" }],
  ["in both", { title: "A page", text: "https://news.example.org/reading-room?x=1", url: "https://news.example.org/reading-room?x=1" }],
]) {
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  const n0 = mark(); const o0 = outside.length;
  await share(p, args);
  await ready(p);
  await p.waitForTimeout(600);
  chk((await status(p)) === SAYS.address, `I. an address ${what}: one sentence says it cannot be added and what to do`, await status(p));
  chk((await p.inputValue("#paste-text")) === "" && (await p.inputValue("#paste-title")) === "" && await p.$("#import-preview[hidden]") !== null, `I. ${what}: the box and the title stay empty and no preview is drawn`);
  chk(!since(n0).some((x) => /example\.org|reading-room/.test(x.path + x.search)) && !outside.slice(o0).some((x) => /example\.org/.test(x.url)), `I. ${what}: the address is never fetched`);
  chk(!since(n0).some((x) => x.method !== "GET") && !since(n0).some((x) => x.path.startsWith("/texts/add/shared")), `I. ${what}: and the server saw no POST`);
  chk(new URL(p.url()).hash === "", `I. ${what}: the address bar is clean`);
  await ctx.close();
}

/* ══ J. Taken once ═════════════════════════════════════════════════ */
console.log("\n## J. Taken once");
{
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  await share(p, { title: "Once", text: `${WORD} one single time.` });
  await ready(p);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  eq(await shareDb(p).then((s) => s.count), 0, "J. taken, the share is gone from the device");
  await visit(p, "/texts/add/#shared");
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk((await status(p)) === SAYS.gone, "J. a second visit to #shared says it was nothing or already taken", await status(p));
  chk((await p.inputValue("#paste-text")) === "" && new URL(p.url()).hash === "", "J. the box is empty and the address is cleared");
  /* A reload of the same page. */
  await share(p, { title: "Twice", text: `${WORD} reload test.` });
  await ready(p);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  await p.goto(B + "/texts/add/#shared", { waitUntil: "domcontentloaded" });
  await p.reload({ waitUntil: "domcontentloaded" });
  await ready(p);
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk((await status(p)) === SAYS.gone && (await p.inputValue("#paste-text")) === "", "J. a reload does not bring it back");
  /* #shared-failed. */
  await visit(p, "/texts/add/#shared-failed");
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk((await status(p)) === SAYS.failed && new URL(p.url()).hash === "", "J. #shared-failed says the share could not be received and clears the address", await status(p));
  /* A share the worker cannot read is answered with a redirect, never the network. */
  const n0 = mark();
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await share(p, { title: "Plain", text: `${WORD} not multipart.`, enctype: "text/plain" });
  await ready(p);
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk(new URL(p.url()).pathname === "/texts/add/" && (await status(p)) === SAYS.failed, "J. a share that cannot be read lands on Add a text and says it could not be received", `${p.url()} ${await status(p)}`);
  chk(!since(n0).some((x) => x.method !== "GET" || x.path.startsWith("/texts/add/shared")), "J. and it never went on to the network");
  /* An empty share. */
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await share(p, { title: "", text: "", url: "" });
  await ready(p);
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk((await status(p)) === SAYS.gone, "J. a share with nothing in it gives the same sentence");
  await ctx.close();
}

/* ══ K. Age ════════════════════════════════════════════════════════ */
console.log("\n## K. Age");
{
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  await visit(p, "/texts/add/");
  await putOld(p, 6 * 60 * 1000);
  await visit(p, "/texts/add/#shared");
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk((await status(p)) === SAYS.gone && (await p.inputValue("#paste-text")) === "", "K. a share six minutes old is not read");
  eq(await shareDb(p).then((s) => s.count), 0, "K. and it is deleted");
  await putOld(p, 4 * 60 * 1000);
  await visit(p, "/texts/add/#shared");
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  chk((await p.inputValue("#paste-text")).startsWith("Old words"), "K. a share four minutes old is read");
  /* A plain visit sweeps what nobody took. */
  await putOld(p, 9 * 60 * 1000);
  await visit(p, "/texts/add/");
  let left = 1;
  for (let i = 0; i < 30 && left; i++) { left = (await shareDb(p)).count; if (left) await p.waitForTimeout(200); }
  eq(left, 0, "K. a plain visit to Add a text deletes a share nobody took, once it is past its age");
  await putOld(p, 60 * 1000);
  await visit(p, "/texts/add/");
  await p.waitForTimeout(500);
  eq((await shareDb(p)).count, 1, "K. a young one is left for the page it was meant for");
  await ctx.close();
}

/* ══ L. Everything else the worker handled ═════════════════════════ */
console.log("\n## L. Every other request is as it was");
{
  const ctx = await context();
  const p = await page(ctx, { quiet: true });
  await controlled(p);
  const n0 = mark();
  const r = await p.evaluate(async () => {
    const a = await fetch("/api/not-the-share", { method: "POST", body: "x" });
    const b = await fetch("/texts/add/shared/", { method: "GET" }).catch(() => null);
    const c = await fetch("/texts/add/");
    return { a: a.status, b: b ? b.status : null, c: c.status, cOk: (await c.text()).includes("uploader-file") };
  });
  chk(r.a === 405 && since(n0).some((x) => x.method === "POST" && x.path === "/api/not-the-share"), "L. another POST still goes to the network", JSON.stringify(r));
  chk(r.b === 404 && since(n0).some((x) => x.method === "GET" && x.path === "/texts/add/shared/"), "L. a GET of the action's address is not answered by the worker either, and finds no page", JSON.stringify(r));
  chk(r.c === 200 && r.cOk, "L. a page is answered as before");
  await ctx.close();
}

/* ══ M. Analytics and requests ═════════════════════════════════════ */
console.log("\n## M. Nothing about a share goes anywhere");
{
  const ctx = await context();
  const p = await page(ctx);
  await controlled(p);
  const n0 = mark(); const o0 = outside.length;
  await share(p, { title: `Title ${WORD}`, text: `${WORD} private words ${WORD}.`, url: `https://example.org/${WORD}` });
  await ready(p);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  const events = await p.evaluate(() => window.__ttEvents.slice());
  chk(!JSON.stringify(events).includes(WORD) && !/share/i.test(events.map((e) => e.name).join(" ")), "M. no analytics event names a word or a share", JSON.stringify(events).slice(0, 200));
  const wire = JSON.stringify([since(n0), outside.slice(o0)]);
  chk(!wire.includes(WORD) && !wire.includes("example.org"), "M. no request, to this site or to any other, carries a word or the address");
  const src = await readFile("src/assets/js/engine/text-share.js", "utf8");
  chk(!/umami|track\(|fetch\(|sendBeacon|XMLHttpRequest|localStorage/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), "M. the page's module has no analytics, no network call and no localStorage");
  await ctx.close();
}

/* ══ N. Narrow and wide ════════════════════════════════════════════ */
console.log("\n## N. 390 and 1440 px");
for (const width of [390, 1440]) {
  const ctx = await context({ width, height: width === 390 ? 844 : 900 });
  const p = await page(ctx);
  await controlled(p);
  const shots = process.env.SHOTS;
  for (const [name, args, wait, want] of [
    ["shared", { title: "The Salt Road", text: WORDS }, "#import-preview:not([hidden])", SAYS.words],
    ["address", { title: "A page", url: "https://news.example.org/a-very-long-address/that-goes-on/and-on?id=1234567890" }, null, SAYS.address],
    ["gone", { title: "", text: "", url: "" }, null, SAYS.gone],
  ]) {
    await p.goto(B + "/guide/", { waitUntil: "load" });
    await share(p, args);
    await ready(p);
    if (wait) await p.waitForSelector(wait, { timeout: 20000 });
    await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    const m = await p.evaluate(() => {
      const el = document.querySelector("#import-status-text");
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const clipped = [...document.querySelectorAll("#import-status, #import-status-text, #paste-notice, #preview-stats")].filter((e) => e.scrollWidth > e.clientWidth + 1 || (getComputedStyle(e).textOverflow === "ellipsis")).map((e) => e.id);
      return { left: r.left, right: r.right, vw: document.documentElement.clientWidth, overflow: cs.textOverflow, clipped };
    });
    chk((await status(p)) === want, `N. ${width}: ${name}: the sentence is there`, await status(p));
    chk((await sideways(p)) <= 0 && m.left >= 0 && m.right <= m.vw + 0.5 && m.clipped.length === 0 && m.overflow !== "ellipsis", `N. ${width}: ${name}: nothing overflows and nothing is cut off`, JSON.stringify(m));
    if (shots) {
      const file = join(shots, `r15-${name === "shared" ? "shared" : name}-${width}.png`);
      if (name === "shared" || (name === "address" && width === 390)) {
        await p.evaluate(() => window.scrollTo(0, 0));
        await p.screenshot({ path: file });
      }
    }
  }
  await ctx.close();
}

/* ══ O. With no worker in control ══════════════════════════════════ */
console.log("\n## O. With no worker in control");
{
  const ctx = await context({ sw: false });
  const p = await page(ctx, { quiet: true });
  await p.goto(B + "/guide/", { waitUntil: "load" });
  chk(!(await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller))), "O. nothing controls this page");
  const n0 = mark();
  await share(p, { title: "Nope", text: `${WORD} with no worker.` });
  await p.waitForTimeout(500);
  const got = since(n0).filter((x) => x.method === "POST");
  console.log(`  INFO  with no worker, the browser's POST goes to the host: ${got.length} POST for ${got.map((x) => x.path).join(", ") || "none"}; this gate's own server is static and does not run the Pages function, so it answered 405 (B2 runs the function itself); on the site the function answers 303 to /texts/add/#shared-failed, which O checks next`);
  chk(!(await p.inputValue("#paste-text").catch(() => "")).includes(WORD), "O. nothing of it is in the box: with no worker there is no share to take");
  /* The edge's answer lands here: #shared-failed with no worker. */
  await p.goto(B + "/texts/add/#shared-failed", { waitUntil: "domcontentloaded" });
  await ready(p);
  await p.waitForFunction(() => (document.querySelector("#import-status-text") || {}).textContent, null, { timeout: 15000 });
  chk((await status(p)) === SAYS.failed && new URL(p.url()).hash === "", "O. with no worker, #shared-failed says the share could not be received and clears the address", await status(p));
  await p.fill("#paste-text", `${WORD} typed after the failure.`);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 15000 });
  chk((await p.inputValue("#paste-text")).includes(WORD), "O. and Add a text works as usual: the box takes words and the preview is drawn");
  await ctx.close();
}

await browser.close();
await new Promise((r) => { server.closeAllConnections(); server.close(r); });
chk(errors.length === 0, "no page error and no console error in any run", errors.slice(0, 3).join(" | "));
console.log(`\ntext-share: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
