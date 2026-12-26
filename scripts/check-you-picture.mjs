#!/usr/bin/env node
/* check-you-picture: release 41b, "Your picture and your name"
   (plans/boards.md, "Accounts keep more, and fewer words about privacy"
   and "Releases 41a to 41c", 41b.1 to 41b.4). It extends release 38's
   picture gate (check-pictures.mjs), in a real browser, in whichever mode
   the site was BUILT (read from the gt-api tag).

   Both builds:
     Y. Your picture in the header (release 41b; on a phone too since 23
        November 2026, "Your picture, front and center"): at 1280, 390
        and 320 px, the computer's You button and the phone's link to
        You's page. A first visit: the default picture, the head in the
        mark's own bandana, before the first paint, with nothing stored;
        once the profile is stored, the head in the bandana its id picks,
        with nothing written to the profile. On a phone the link is
        named You, goes to /menu/you/, is 44 px each way, and the page
        has no sideways scroll. A picture chosen shows at once and on
        every page after, drawn before the first paint (the early script
        sets it once, while the page is still loading) and in the icon's
        own box, so nothing moves; with the drawing kept for the first
        paint gone, it is drawn after load, still without moving.
        Another profile that never chose shows its own default. No
        picture, chosen, is kept and shows the plain icon from the first
        paint. Accounts on: signed in with No picture, the first letter
        of the handle, also before the first paint; signed out, the
        icon. Accounts off: a stored session changes nothing.
     H. The You page's head: hidden on a first visit, whose picture is the default; your picture, and
        after a run your level or streak, without an account; signed in,
        the handle too.
     S. A run you share, and the share sheet: signed out, the link
        carries your picture and no name, and the sheet names nobody.
        Accounts on, signed in: the link names you (handle and picture)
        whatever the public page; the sheet shows who it names and Share
        without my name, off; turning it on copies the link without the
        handle, keeps the picture, and is remembered for the next share;
        turning it off names you again. Accounts off: no name and no
        switch, whatever is stored.
   Accounts on only, against a local Worker (wrangler dev) on the build's
   API origin:
     F. Friends see your picture always: before A chooses, A's browser
        sends A's default picture (PUT /me/picture), as it would a chosen
        one; A chooses a picture, the browser sends it to the account
        with A's public page off, and B, A's friend, sees it on People. A shares a run of a
        quote with a board of its own; B opens it and sees A's picture,
        A's handle as text (no public page), Your friend, and in More,
        Send a phrase and Duel on this text; the phrase arrives in A's
        inbox beside B's disc, and the duel opens on the quote's own
        text. C, a stranger, sees Add friend and neither row.

   Usage: BASE_URL=http://localhost:PORT node scripts/check-you-picture.mjs
          (npm run you-picture; with accounts on, use localhost so cookies
          stick, and run it alone: it starts the Worker on the API port) */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { engineReady } from "./lib/settled.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`); };
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = existsSync(SETTINGS) ? apiOf(readFileSync(SETTINGS, "utf8")) : apiOf(await (await fetch(B + "/settings/")).text());
const ON = !!API;
console.log(`\nThis build has accounts ${ON ? "ON" : "OFF"}.`);
const PIC = "m:head:grin:own";
const HANDLE = "Brave-otter-42";
const session = (handle = HANDLE, id = "u-1") => JSON.stringify({ user: { id, handle }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

const browser = await chromium.launch();
const errors = [];

/* The data-you-key attribute on <html>, every time it is set, with the
   page's readyState at that moment: set once, while "loading", is the
   early script before the first paint. */
const WATCH = () => {
  window.__youLog = [];
  new MutationObserver((recs) => {
    for (const r of recs) if (r.attributeName === "data-you-key") window.__youLog.push({ v: document.documentElement.getAttribute("data-you-key"), rs: document.readyState });
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-you-key"] });
};
const youState = (p, sel) => p.evaluate((sel) => {
  const host = document.querySelector(sel);
  const disc = host && host.querySelector("[data-you-nav]");
  /* With accounts the header's icon is two drawings, signed out and
     signed in, and the stylesheet shows one: either is the icon. */
  const icon = host && [...host.querySelectorAll("[data-you-icon] svg, .you-icon svg")].find((s) => s.getClientRects().length > 0);
  const isTab = sel === "[data-you-tab]" || sel === "#you-tab"; /* release 400: the bar's You tab */
  const box = isTab ? host.querySelector(".tab-bar__icon") : host;
  const r = box ? box.getBoundingClientRect() : { x: 0, y: 0, width: 0, height: 0 };
  return {
    you: document.documentElement.getAttribute("data-you"),
    key: document.documentElement.getAttribute("data-you-key"),
    disc: !!disc && disc.getClientRects().length > 0,
    pic: disc ? disc.getAttribute("data-pic") : null,
    svg: !!disc && !!disc.querySelector("svg"),
    letter: disc && !disc.querySelector("svg") ? disc.textContent : "",
    icon: !!icon && icon.getClientRects().length > 0,
    label: isTab ? host.querySelector(".tab-bar__label").textContent.trim() : host.getAttribute("aria-label"),
    box: [r.x, r.y, r.width, r.height].map(Math.round).join(","),
    log: window.__youLog || [],
  };
}, sel);
const pref = (p) => p.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const act = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
  const x = ps.find((q) => q.id === act) || ps[0];
  return x && x.preferences ? x.preferences.picture : undefined;
});
/* pages/you-head.js (release 41b) draws the head after the load event:
   wait until it has (it sets data-who), not a fixed 500 ms. */
const headDrawn = (p, who = null) => p.waitForSelector(who ? `[data-you-head][data-who="${who}"]` : "[data-you-head][data-who]", { state: "attached", timeout: 10000 }).catch(() => {});
/* Each part is a tab since release 259: press it until its panel shows
   (the page's script may still be wiring the tabs on a cold load). */
async function openTab(p, id) {
  for (let i = 0; i < 3; i++) {
    await p.locator(`#picture-tab-${id}`).click();
    if (await p.waitForSelector(`#picture-panel-${id}:not([hidden])`, { timeout: 2000 }).then(() => true, () => false)) return;
  }
}
async function choosePicture(p) {
  await p.goto(B + "/you/picture/", { waitUntil: "load" });
  /* The page has drawn the picture as it stands, so its choices are
     wired (pages/picture-boot.js, by a dynamic import): wait for the
     preview and its name, not a fixed time (task/faster-gates). */
  await p.waitForFunction(() => { const el = document.querySelector("[data-picture-preview]"); return !!el && ("tone" in el.dataset || "pic" in el.dataset) && document.getElementById("picture-name").textContent.trim() !== "None"; }, null, { timeout: 15000 }).catch(() => {});
  /* The default picture is the page's first choice, so the face and the
     mark's own bandana make PIC whatever bandana the profile had. */
  /* Each part is a tab since release 259. The default has a character of
     its own since the seed chose one, so the gorilla is chosen too. */
  await openTab(p, "who");
  await p.locator("#picture-who-gorilla").check();
  await p.waitForTimeout(200);
  await openTab(p, "face");
  await p.locator("#picture-face-grin").check();
  await p.waitForTimeout(200);
  await openTab(p, "bandana");
  await p.locator("#picture-band-own").check();
  await p.waitForFunction((id) => document.documentElement.getAttribute("data-you-key") === "p:" + id, PIC, { timeout: 5000 }).catch(() => {});
}
const surfaceText = (page) => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
async function typeRun(page, url) {
  await page.goto(B + url, { waitUntil: "load" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await page.waitForFunction(() => !!window.__tt && typeof window.__tt.target === "string" && window.__tt.target.length > 0, null, { timeout: 20000 }).catch(() => {});
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  for (const ch of t) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 40) });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  await page.waitForFunction(() => /#/.test(document.getElementById("tt-share").getAttribute("data-share-url") || ""), null, { timeout: 10000 }).catch(() => {});
  return t;
}
async function shareRun(page) {
  await page.evaluate(() => navigator.clipboard.writeText("__nothing__"));
  /* Share is a main button on the card since release 140. */
  await page.click("#tt-share");
  await page.waitForSelector("#share-sheet[open]", { timeout: 5000 });
  await page.waitForFunction(() => /Link copied/.test(document.querySelector("[data-share-status]").textContent), null, { timeout: 8000 }).catch(() => {});
  return page.evaluate(async () => {
    const sheet = document.getElementById("share-sheet");
    const who = sheet.querySelector("[data-share-who]");
    const sw = sheet.querySelector("[data-share-unnamed]");
    return {
      clip: await navigator.clipboard.readText(),
      who: !!who && !who.hidden,
      handle: who ? who.querySelector("[data-share-who-handle]").textContent : "",
      sub: who ? who.querySelector("[data-share-who-sub]").textContent : "",
      switchOn: sw ? sw.getAttribute("aria-checked") : null,
      switchLabel: sw ? sw.textContent.trim() : "",
      status: sheet.querySelector("[data-share-status]").textContent,
    };
  });
}
const qOf = (url) => { try { return new URL(url).searchParams; } catch { return new URLSearchParams(); } };

/* ================================================================ Y */
console.log("\nY. Your picture in the header, on a computer and on a phone");
{
  const { defaultPicture } = await import(pathToFileURL(join(ROOT, "src/assets/js/util/default-picture.js")).href);
  /* Release 400: on a phone in portrait your picture is drawn in the
     bar's You tab (#you-tab holds .you-icon and .you-disc[data-you-nav]),
     and the header's own is not shown, so the phone checks read the tab.
     Since release 200 one button at every width, your picture, opens
     your menu: the phone's link to You's page went with the Menu button. */
  for (const [w, h, sel, where] of [[1280, 800, "[data-you-button]", "header"], [390, 844, "#you-tab", "phone header"], [320, 640, "#you-tab", "320 px header"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    await ctx.addInitScript(WATCH);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${where}: ${String(e).slice(0, 200)}`));
    await p.goto(B + "/menu/learn/", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const a = await youState(p, sel);
    /* A first visit: the default picture, the head in the mark's own
       bandana, drawn before the first paint, and nothing stored. */
    chk(a.you === "pic" && a.svg && !a.icon && a.key === "p:m:head:original:own", `${where}: a first visit, the default picture in the mark's own bandana`, JSON.stringify(a));
    chk(a.log.length === 1 && a.log[0].rs === "loading", `${where}: drawn once, before the first paint`, JSON.stringify(a.log));
    chk(await p.evaluate(() => Object.keys(localStorage).filter((k) => /you-picture|profiles|active-profile/.test(k)).length === 0), `${where}: and the visit stores nothing`);
    chk(a.label === "You", `${where}: its name is You`, a.label);
    if (w < 768) {
      const link = await p.evaluate((s) => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return { controls: el.getAttribute("aria-controls"), w: r.width, h: r.height, tag: el.tagName }; }, sel);
      chk(link.tag === "BUTTON" && link.controls === "picture-menu" && link.w >= 44 && link.h >= 44, `${where}: the button that opens your menu, 44 px each way`, JSON.stringify(link));
      chk(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${where}: no sideways scroll`);
    }
    /* Stored (a setting changed, as a first run does): the default
       picture's bandana is the profile's own, from its id. */
    const stored = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.saveProfiles(m.getProfiles()); return m.getActive().id; });
    const want = defaultPicture(stored);
    await p.waitForTimeout(300);
    /* Nobody becomes somebody else in a page already drawn: the page that
       began with nothing stored keeps the mark's own gorilla. */
    const kept = await youState(p, sel);
    chk(kept.key === "p:m:head:original:own" && kept.log.length === 1 && kept.box === a.box, `${where}: the page already drawn keeps its picture when the profile is stored`, JSON.stringify(kept));
    await p.goto(B + "/menu/learn/", { waitUntil: "load" });
    await p.waitForTimeout(600);
    const a2 = await youState(p, sel);
    chk(a2.you === "pic" && a2.svg && a2.key === "p:" + want && want !== "m:head:original:own", `${where}: stored, the default picture in the profile's bandana`, `${want} ${JSON.stringify(a2)}`);
    chk(a2.log.length === 1 && a2.log[0].rs === "loading" && a2.box === a.box, `${where}: drawn before the first paint, in the same box`, JSON.stringify(a2.log));
    chk(await pref(p) === undefined, `${where}: and nothing is written to the profile for it`, String(await pref(p)));
    await choosePicture(p);
    const b = await youState(p, sel);
    chk(b.you === "pic" && b.pic === "mark" && b.svg && !b.icon && b.key === "p:" + PIC, `${where}: a picture chosen shows at once, on the picture page itself`, JSON.stringify(b));
    chk(await pref(p) === PIC, `${where}: the picture is the profile's`, await pref(p));
    await p.goto(B + "/menu/learn/", { waitUntil: "load" });
    await p.waitForTimeout(600);
    const c = await youState(p, sel);
    chk(c.you === "pic" && c.svg && !c.icon && c.disc, `${where}: on the next page, your picture in place of the icon`, JSON.stringify(c));
    chk(c.log.length === 1 && c.log[0].rs === "loading" && c.log[0].v === "p:" + PIC, `${where}: drawn once, while the page loads, before the first paint`, JSON.stringify(c.log));
    chk(c.box === a.box, `${where}: in the icon's own box, so nothing moves`, `${a.box} / ${c.box}`);
    const ids = await p.evaluate(() => [...document.querySelectorAll("[data-you-nav] clipPath")].map((x) => x.id));
    chk(ids.length >= 1 && new Set(ids).size === ids.length, `${where}: each drawing has its own clip, so none borrows another's`, ids.join(" "));
    /* With the kept drawing gone (a picture that came by sync, say), the
       picture comes after load, in the same box. */
    await p.evaluate(() => localStorage.removeItem("tt:you-picture"));
    await p.goto(B + "/menu/learn/", { waitUntil: "load" });
    await p.waitForFunction((id) => document.documentElement.getAttribute("data-you-key") === "p:" + id, PIC, { timeout: 5000 }).catch(() => {});
    const d = await youState(p, sel);
    chk(d.you === "pic" && d.svg && d.box === a.box && d.key === "p:" + PIC, `${where}: with nothing kept, drawn after load without moving`, JSON.stringify(d));
    chk(await p.evaluate(() => !!localStorage.getItem("tt:you-picture")), `${where}: and kept for the next page`);
    /* Another profile, which never chose: its own default picture. */
    const second = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.addProfile("Second"); return m.getActive().id; });
    await p.waitForFunction((id) => { try { return JSON.parse(localStorage.getItem("tt:active-profile") || "null") === id; } catch { return false; } }, second, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
    const e = await youState(p, sel);
    chk(e.you === "pic" && e.svg && !e.icon && e.key === "p:" + defaultPicture(second), `${where}: another profile opened, which never chose: its own default picture`, JSON.stringify(e));
    /* None, chosen: no picture, from the first paint on. */
    await p.goto(B + "/you/picture/", { waitUntil: "load" });
    await p.waitForTimeout(300);
    await openTab(p, "more");
    await p.locator("#picture-none").click();
    await p.waitForTimeout(300);
    chk(await pref(p) === "", `${where}: No picture is kept as a choice`, JSON.stringify(await pref(p)));
    await p.goto(B + "/menu/learn/", { waitUntil: "load" });
    await p.waitForTimeout(600);
    const n = await youState(p, sel);
    chk(!n.you && n.icon && !n.disc && n.log.length === 0, `${where}: with No picture, the plain icon from the first paint`, JSON.stringify(n));
    if (ON) {
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
      await p.goto(B + "/menu/learn/", { waitUntil: "load" });
      await p.waitForTimeout(600);
      const f = await youState(p, sel);
      chk(f.you === "letter" && f.letter === "B" && !f.icon && f.box === a.box, `${where}: signed in with No picture, the handle's first letter`, `${a.box} ${JSON.stringify(f)}`);
      chk(f.log.length === 1 && f.log[0].rs === "loading", `${where}: also drawn before the first paint`, JSON.stringify(f.log));
      await p.evaluate(() => { localStorage.removeItem("tt:session.v1"); window.dispatchEvent(new CustomEvent("gt:account")); });
      await p.waitForFunction(() => !document.documentElement.getAttribute("data-you"), null, { timeout: 5000 }).catch(() => {});
      const g = await youState(p, sel);
      chk(!g.you && g.icon, `${where}: signed out, the icon again`, JSON.stringify(g));
    } else {
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
      await p.goto(B + "/menu/learn/", { waitUntil: "load" });
      await p.waitForTimeout(600);
      const f = await youState(p, sel);
      chk(!f.you && f.icon, `${where}: accounts off, a stored session draws no letter`, JSON.stringify(f));
    }
    await ctx.close();
  }
}

/* ================================================================ H */
console.log("\nH. The You page's head");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`head: ${String(e).slice(0, 200)}`));
  const head = () => p.evaluate(() => {
    const h = document.querySelector("[data-you-head]");
    return h ? { shown: h.getClientRects().length > 0, pic: h.querySelector("[data-you-disc]").getAttribute("data-pic"), name: h.querySelector("[data-you-handle]").textContent, sub: h.querySelector("[data-you-sub]").textContent } : null;
  });
  await p.goto(B + "/menu/you/", { waitUntil: "load" });
  await headDrawn(p);
  const a = await head();
  chk(!!a && !a.shown, "a first visit, with only the default picture: no head", JSON.stringify(a));
  await choosePicture(p);
  await p.goto(B + "/menu/you/", { waitUntil: "load" });
  await headDrawn(p);
  const b = await head();
  chk(!!b && b.shown && b.pic === "mark", "with a picture: the head shows it", JSON.stringify(b));
  await typeRun(p, "/practice/?mode=words&words=10");
  await p.goto(B + "/menu/you/", { waitUntil: "load" });
  await headDrawn(p);
  const c = await head();
  chk(!!c && c.shown && /^(Level \d+|\d+-day streak)$/.test(c.name) && !c.sub, "after a run: the level beside the picture, or the streak while there is no level, and the streak not said twice", JSON.stringify(c));
  if (ON) {
    await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    await p.goto(B + "/menu/you/", { waitUntil: "load" });
    await headDrawn(p, "signed-in");
    const d = await head();
    chk(!!d && d.shown && d.name === HANDLE && (d.sub === "" || /Level/.test(d.sub)) && !/streak/.test(d.sub), "signed in: the handle, with the level under it once there is one; the streak has its own tile", JSON.stringify(d));
  }
  await ctx.close();
}

/* ================================================================ S */
console.log("\nS. A run you share, and the share sheet");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`share: ${String(e).slice(0, 200)}`));
  await choosePicture(p);
  await typeRun(p, "/practice/?mode=words&words=10");
  let s = await shareRun(p);
  let q = qOf(s.clip);
  chk(q.get("pic") === PIC && !q.has("by"), "signed out: the link carries your picture and no name", s.clip.slice(0, 160));
  chk(!s.who, "and the sheet names nobody");
  await p.keyboard.press("Escape");
  await p.evaluate((x) => localStorage.setItem("tt:session.v1", x), session());
  await typeRun(p, "/practice/?mode=words&words=10");
  s = await shareRun(p);
  q = qOf(s.clip);
  if (ON) {
    chk(q.get("by") === HANDLE && q.get("pic") === PIC, "signed in, with no public page: the link names you, handle and picture", s.clip.slice(0, 200));
    chk(s.who && s.handle === HANDLE && s.sub === "Shown with the run" && s.switchOn === "false" && s.switchLabel === "Share without my name", "the sheet says who it names, with Share without my name off", JSON.stringify(s));
    await p.click("[data-share-unnamed]");
    await p.waitForFunction(() => /without your name/.test(document.querySelector("[data-share-status]").textContent), null, { timeout: 8000 }).catch(() => {});
    const t = await p.evaluate(async () => ({ clip: await navigator.clipboard.readText(), on: document.querySelector("[data-share-unnamed]").getAttribute("aria-checked"), sub: document.querySelector("[data-share-who-sub]").textContent, status: document.querySelector("[data-share-status]").textContent, kept: localStorage.getItem("tt:share-unnamed") }));
    const tq = qOf(t.clip);
    chk(!tq.has("by") && tq.get("pic") === PIC && t.on === "true", "Share without my name: the link copied again, without the handle, with the picture", JSON.stringify(t));
    chk(t.status === "Link copied, without your name." && t.sub === "Your picture only", "and the sheet says so", JSON.stringify(t));
    chk(t.kept === "1", "the switch is remembered");
    const rest = new URLSearchParams(q); rest.delete("by");
    chk(tq.toString() === rest.toString() && t.clip.split("#")[1] === s.clip.split("#")[1], "nothing else in the link changed", `${tq} / ${rest}`);
    await p.keyboard.press("Escape");
    const u = await shareRun(p);
    chk(!qOf(u.clip).has("by") && u.switchOn === "true", "the next share leaves the name out too", JSON.stringify(u));
    await p.click("[data-share-unnamed]");
    await p.waitForFunction(() => /with your name/.test(document.querySelector("[data-share-status]").textContent), null, { timeout: 8000 }).catch(() => {});
    const v = await p.evaluate(async () => ({ clip: await navigator.clipboard.readText(), kept: localStorage.getItem("tt:share-unnamed") }));
    chk(qOf(v.clip).get("by") === HANDLE && v.kept === null, "turned off, the link names you again", JSON.stringify(v));
  } else {
    chk(!q.has("by") && q.get("pic") === PIC && !s.who, "accounts off: no name and no switch, whatever is stored", JSON.stringify(s));
  }
  await ctx.close();
}

/* ================================================================ F */
if (ON) {
  console.log("\nF. Friends see your picture always, and a friend's run");
  let apiUrl;
  try { apiUrl = new URL(API); } catch { apiUrl = null; }
  const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
  if (!apiUrl || !/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || !existsSync(WRANGLER)) {
    chk(false, "a local Worker for the build's API origin", API);
  } else {
    const stateDir = mkdtempSync(join(tmpdir(), "gt-you-picture-"));
    const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
    const mig = spawnSync(process.execPath, [WRANGLER, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
    let apiLog = "";
    const api = spawn(process.execPath, [
      WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
      "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
      "--var", `APP_ORIGIN:${B}`, "--var", "STATE_SECRET:local-gate-state-secret-0123456789", "--var", "DEV_LINKS:1",
      "--show-interactive-dev-session=false",
    ], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
    api.stdout.on("data", (d) => { apiLog += d; });
    api.stderr.on("data", (d) => { apiLog += d; });
    const stopApi = () => { try { api.kill("SIGTERM"); } catch {} try { rmSync(stateDir, { recursive: true, force: true }); } catch {} };
    process.on("exit", stopApi);
    let up = mig.status === 0;
    for (let i = 0; up && i < 120; i++) {
      try { if ((await fetch(`${API}/health`)).ok) break; } catch {}
      await new Promise((r) => setTimeout(r, 500));
      if (i === 119) up = false;
    }
    chk(up, "the local Worker came up, with migration 0020", (mig.stderr || "") + apiLog.slice(-600));
    if (up) {
      const signIn = async (p, email) => {
        await p.goto(B + "/you/account/", { waitUntil: "load" });
        const asked = await p.evaluate(async ([apiBase, address]) => (await fetch(apiBase + "/auth/email", {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: address, redirect: "/you/account/" }),
        })).json(), [API, email]);
        await p.goto(asked.devLink, { waitUntil: "load" });
        await Promise.all([p.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
        await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
        return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
      };
      const apiCall = (p, method, path, body) => p.evaluate(async ([apiBase, m, pth, b]) => {
        const r = await fetch(apiBase + pth, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
        return { status: r.status, body: await r.json().catch(() => null) };
      }, [API, method, path, body]);
      const mk = async () => {
        const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
        await c.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
        const p = await c.newPage();
        p.on("pageerror", (e) => errors.push(`F: ${String(e).slice(0, 200)}`));
        return { c, p };
      };
      const A = await mk(), Bb = await mk(), C = await mk();
      try {
        const a = await signIn(A.p, "you-a@example.com");
        const b = await signIn(Bb.p, "you-b@example.com");
        await signIn(C.p, "you-c@example.com");
        await apiCall(A.p, "POST", `/friends/${b.handle}`);
        await apiCall(Bb.p, "POST", `/friends/${a.handle}`);
        await apiCall(A.p, "PUT", "/inbox/prefs", { reactions: true, duels: true });

        /* Before A chooses: the default picture, sent as a chosen one is. */
        await A.p.goto(B + "/menu/learn/", { waitUntil: "load" });
        await A.p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); if (!m.hasStoredProfiles()) m.saveProfiles(m.getProfiles()); });
        await A.p.waitForTimeout(1500);
        await Bb.p.goto(B + "/you/friends/people/", { waitUntil: "load" });
        await Bb.p.waitForSelector(`#friends-following li[data-handle="${a.handle}"] .disc[data-pic]`, { timeout: 15000 }).catch(() => {});
        const dflt = await Bb.p.evaluate((h) => { const li = document.querySelector(`#friends-following li[data-handle="${h}"]`); const d = li && li.querySelector(".disc"); return d ? { pic: d.getAttribute("data-pic"), svg: !!d.querySelector("svg") } : null; }, a.handle);
        chk(!!dflt && dflt.pic === "mark" && dflt.svg, "before A chooses, B sees A's default picture on People", JSON.stringify(dflt));
        /* The face and the bandana are two choices, and on a slow machine each
           is sent by itself: the one to wait for is the whole picture. */
        const sent = A.p.waitForRequest((r) => r.url() === `${API}/me/picture` && r.method() === "PUT" && (r.postData() || "").includes(`"${PIC}"`), { timeout: 15000 }).catch(() => null);
        await choosePicture(A.p);
        const req = await sent;
        chk(!!req && JSON.parse(req.postData() || "{}").pic === PIC, "A's browser sends the picture to the account when it changes", req ? req.postData() : "no request");
        /* The address A's picture has of its own (lib/og/u-picture.js): Copy
           link, under More on Your picture, once A's public page is on,
           which it is from the start. */
        {
          await A.p.waitForFunction(() => { try { const v = JSON.parse(localStorage.getItem("tt:public-profile") || "null"); return !!(v && v.on); } catch { return false; } }, null, { timeout: 20000 }).catch(() => {});
          await A.p.goto(B + "/menu/learn/", { waitUntil: "load" });
          await A.p.goto(B + "/you/picture/", { waitUntil: "load" });
          await openTab(A.p, "more");
          const lk = A.p.locator("#picture-link");
          await lk.waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
          const shown = await lk.isVisible();
          chk(shown && (await lk.locator(".glist__label").textContent()).trim() === "Copy link", "signed in with the public page on, Copy link is a row under More on Your picture", String(shown));
          if (shown) {
            await lk.click();
            await A.p.waitForTimeout(300);
            const copied = await A.p.evaluate(() => navigator.clipboard.readText()).catch(() => "");
            chk(copied === `${B}/u/${a.handle}/picture.svg` && (await lk.locator("[data-picture-link-said]").textContent()).trim() === "Copied", "it copies the address of A's picture, and says Copied", copied);
          }
          chk(await A.p.locator("#picture-save").isVisible(), "and Download is there beside it");
        }
        await A.p.waitForTimeout(800);
        /* A public page starts on (23 November 2026); A turns it off, so
           what follows is what others see of someone whose page is off. */
        await apiCall(A.p, "DELETE", "/me/public");
        const pub = await apiCall(A.p, "GET", "/me/public");
        chk(pub.body && pub.body.public === false && pub.body.off === true, "with A's public page turned off", JSON.stringify(pub.body));

        await Bb.p.goto(B + "/you/friends/people/", { waitUntil: "load" });
        await Bb.p.waitForSelector(`#friends-following li[data-handle="${a.handle}"]`, { timeout: 15000 }).catch(() => {});
        const row = await Bb.p.evaluate((h) => { const li = document.querySelector(`#friends-following li[data-handle="${h}"]`); const d = li && li.querySelector(".disc"); return d ? { pic: d.getAttribute("data-pic"), svg: !!d.querySelector("svg") } : null; }, a.handle);
        chk(!!row && row.pic === "mark" && row.svg, "B, A's friend, sees A's picture on People", JSON.stringify(row));

        /* A shares a run of a quote with a board of its own. */
        await typeRun(A.p, "/practice/?mode=quote&quote=id&qid=q-anthony-failure");
        const shared = await shareRun(A.p);
        const sq = qOf(shared.clip);
        chk(sq.get("by") === a.handle && sq.get("pic") === PIC && sq.get("src") === "q:q-anthony-failure", "A's shared run names A, with A's picture", shared.clip.slice(0, 200));

        await Bb.p.goto(shared.clip, { waitUntil: "load" });
        await Bb.p.waitForSelector("#tt-shared-by:not([hidden])", { timeout: 15000 });
        await Bb.p.waitForSelector("[data-person-friend]:not([hidden])", { timeout: 10000 }).catch(() => {});
        await Bb.p.waitForSelector("#tt-duel-this:not([hidden])", { state: "attached", timeout: 10000 }).catch(() => {});
        const seen = await Bb.p.evaluate(() => {
          const box = document.getElementById("tt-shared-by");
          return {
            handle: box.querySelector("[data-person-handle]").textContent, link: !!box.querySelector("[data-person-handle] a"),
            pic: box.querySelector("[data-person-disc]").getAttribute("data-pic"), friend: !box.querySelector("[data-person-friend]").hidden,
            follow: !!box.querySelector("[data-follow]:not([hidden])"),
            duel: !document.getElementById("tt-duel-this").hidden, phrase: !document.getElementById("tt-send-phrase").hidden,
            heading: document.getElementById("tt-shared-heading").textContent,
          };
        });
        chk(seen.heading === `Shared under the name ${a.handle}`, "the heading says whose name it was shared under (release 612c)", seen.heading);
        chk(seen.handle === a.handle && !seen.link && seen.pic === "mark", "B sees A's handle, as text with no public page, and A's picture", JSON.stringify(seen));
        chk(seen.friend && !seen.follow, "Your friend, in Add friend's place", JSON.stringify(seen));
        chk(seen.phrase && seen.duel, "More offers Send a phrase and Duel on this text", JSON.stringify(seen));

        await Bb.p.click("#tt-shared-more");
        await Bb.p.click("#tt-send-phrase");
        await Bb.p.waitForSelector("#run-phrase[open]", { timeout: 5000 });
        await Bb.p.click('#run-phrases [data-phrase="0"]');
        await Bb.p.waitForFunction((h) => document.querySelector("#tt-shared-by [data-follow-note]").textContent === `Sent to ${h}.`, a.handle, { timeout: 10000 }).catch(() => {});
        chk(await Bb.p.evaluate(() => document.querySelector("#tt-shared-by [data-follow-note]").textContent) === `Sent to ${a.handle}.`, "Send a phrase sends one of the site's phrases");
        await A.p.goto(B + "/you/inbox/", { waitUntil: "load" });
        await A.p.waitForSelector("#inbox-list .inbox__row", { timeout: 15000 }).catch(() => {});
        const inbox = await A.p.$$eval("#inbox-list .inbox__row", (els) => els.map((li) => ({ kind: li.dataset.kind, text: li.querySelector(".inbox__line").textContent, disc: !!li.querySelector(".disc") })));
        chk(inbox.some((n) => n.kind === "phrase" && n.text === `${b.handle}: Nice run.` && n.disc), "it arrives in A's inbox, beside B's disc", JSON.stringify(inbox));

        await Bb.p.click("#tt-shared-more");
        await Promise.all([Bb.p.waitForURL(/\/practice\/\?duel=/, { timeout: 15000 }).catch(() => {}), Bb.p.click("#tt-duel-this")]);
        await Bb.p.waitForSelector("#tt-text .tt-char", { timeout: 20000 }).catch(() => {});
        await engineReady(Bb.p);
        const duelText = await surfaceText(Bb.p).catch(() => "");
        chk(/\?duel=/.test(Bb.p.url()) && duelText === "Failure is impossible.", "Duel on this text opens a duel on the quote itself", `${Bb.p.url()} ${JSON.stringify(duelText)}`);

        /* C, signed in and not a friend. */
        await C.p.goto(shared.clip, { waitUntil: "load" });
        await C.p.waitForSelector("#tt-shared-by:not([hidden])", { timeout: 15000 });
        await C.p.waitForSelector("#tt-shared-by [data-follow]:not([hidden])", { timeout: 10000 }).catch(() => {});
        await C.p.waitForTimeout(800);
        const stranger = await C.p.evaluate(() => ({ follow: !!document.querySelector("#tt-shared-by [data-follow]:not([hidden])"), label: (document.querySelector("#tt-shared-by [data-follow]") || {}).textContent, friend: !document.querySelector("[data-person-friend]").hidden, duel: !document.getElementById("tt-duel-this").hidden, phrase: !document.getElementById("tt-send-phrase").hidden, pic: document.querySelector("#tt-shared-by [data-person-disc]").getAttribute("data-pic") }));
        chk(stranger.follow && stranger.label === "Add friend" && !stranger.friend && !stranger.duel && !stranger.phrase, "C, a stranger: Add friend (release 83), and neither a phrase nor a duel", JSON.stringify(stranger));
        chk(stranger.pic === "mark", "C sees the picture the run carries", JSON.stringify(stranger));
      } finally {
        for (const x of [A, Bb, C]) await x.c.close().catch(() => {});
        stopApi();
      }
    } else stopApi();
  }
}

console.log("\nC. A color on a part (lib/og/dye.js)");
{
  /* A profile that holds two colors and a solid bandana, and wears a
     field cap in Cobalt and a scarf in Cherry. A cap must be the same
     blue wherever its wearer is drawn (the coordinating session in the
     owner's place, December 26, 2026). */
  const COBALT = "#2050DF", CHERRY = "#E02957", CAP = "#5F6B3A";
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`colors: ${String(e).slice(0, 200)}`));
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const own = ["head-cap", "neck-scarf", "band-plum", "color-cobalt", "color-cherry"];
    m.updateActive((x) => {
      x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(Date.now() - 3e8).toISOString(), price: 50 }])), banked: {}, drops: {} };
      x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal:chimpanzee", outfit: ["head-cap", "neck-scarf", "dye-head-cobalt", "dye-neck-cherry"] };
      return x;
    });
  });
  const stored = () => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.outfit);
  const has = (sel, hex) => p.evaluate(([sel, hex]) => { const el = document.querySelector(sel); return !!el && el.innerHTML.toUpperCase().includes(hex); }, [sel, hex]);
  await p.goto(`${B}/you/picture/#bandana`, { waitUntil: "load" });
  await p.waitForFunction((hex) => { const a = document.querySelector("[data-picture-preview]"), b = document.querySelector("[data-picture-body]"); return a && b && a.innerHTML.includes(hex) && b.innerHTML.includes(hex); }, COBALT, { timeout: 15000 }).catch(() => {});
  chk(await has("[data-picture-preview]", COBALT) && await has("[data-picture-preview]", CHERRY) && !(await has("[data-picture-preview]", CAP)), "Your picture: the round picture wears the cap in its color and the scarf in its color");
  chk(await has("[data-picture-body]", COBALT) && await has("[data-picture-body]", CHERRY) && !(await has("[data-picture-body]", CAP)), "and the standing body beside it wears the same cap and the same scarf");
  const tab = await p.evaluate(() => ({ names: [...document.querySelectorAll("[data-picture-tab]")].map((t) => t.textContent.trim()), on: document.querySelector('[data-picture-tab][aria-selected="true"]').textContent.trim(), fits: [...document.querySelectorAll("[data-picture-tab]")].every((t) => { const r = t.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }) }));
  chk(tab.names.join() === "Character,Face,Colors,More" && tab.on === "Colors" && tab.fits, "four tabs, each whole at 390 wide, and the old address of the bandana opens Colors", JSON.stringify(tab));
  const partsNow = () => p.evaluate(() => { const g = document.querySelector("[data-dye-parts]"); return { shown: !g.hidden, names: [...g.querySelectorAll("label")].filter((l) => !l.hidden).map((l) => l.textContent.trim()), sets: [...document.querySelectorAll("[data-dye-part]")].filter((x) => !x.hidden).map((x) => x.dataset.dyePart) }; });
  const parts3 = await partsNow();
  chk(parts3.shown && parts3.names.join() === "Bandana,Hat,Scarf" && parts3.sets.join() === "band", "wearing a hat and a scarf that take color: a choice of Bandana, Hat, and Scarf stands first, on the bandana", JSON.stringify(parts3));
  const lines = (part) => p.evaluate((part) => { const set = document.querySelector(`[data-dye-part="${part}"]`); return [...set.querySelectorAll(".picture-page__tiles")].map((box) => ({ hidden: box.hidden, names: [...box.querySelectorAll("input")].map((i) => i.getAttribute("aria-label")), titled: [...box.querySelectorAll("label")].every((l) => l.title && l.title === l.querySelector("input").getAttribute("aria-label")), on: [...box.querySelectorAll("input")].filter((i) => i.checked).map((i) => i.getAttribute("aria-label")) })); }, part);
  const band = await lines("band");
  chk(band.length === 2 && band[0].names.length === 9 && !band[1].hidden && band[1].names.slice().sort().join() === "Cherry,Cobalt,Plum bandana" && band.every((b) => b.titled), "the bandana: its nine as before, and the colors held on a line of their own, each with its name for a screen reader and on hover", JSON.stringify(band));
  await p.locator('input[name="picture-part"][value="head"]').check({ force: true });
  const head = await lines("head");
  chk(head.length === 2 && head[0].names[0] === "Field cap" && head[0].names.length === 9 && head[1].names.length === 3 && head[1].on.join() === "Cobalt" && head.every((b) => b.titled) && (await partsNow()).sets.join() === "head", "the hat: its own color first, then the free eight in the same place, then the colors held on their own line, with the one worn marked", JSON.stringify(head));
  const row = await p.evaluate(() => { const a = document.querySelector('#picture-panel-bandana a[href="/you/shop/#depot-sec-bandana"]'); return a ? { text: a.textContent.replace(/\s+/g, " ").trim(), shown: a.getClientRects().length > 0, n: document.querySelectorAll('#picture-panel-bandana a[href^="/you/shop/"]').length } : null; });
  chk(!!row && row.text === "More colors Shop" && row.shown && row.n === 1, "one row under every part leads to the Shop's shelf", JSON.stringify(row));
  const cap = await p.locator("#picture-name").textContent();
  chk(cap.trim() === "Chimpanzee, grin, teal", "the caption under the picture names the picture alone", cap);
  /* Choosing: the hat in Cherry, the bandana in the plum of a bandana held, then a free color again. */
  await p.locator('input[name="picture-dye-head"][value="cherry"]').check({ force: true });
  await p.waitForFunction((hex) => !document.querySelector("[data-picture-preview]").innerHTML.includes(hex), COBALT, { timeout: 8000 }).catch(() => {});
  chk((await stored()).join() === "head-cap,neck-scarf,dye-head-cherry,dye-neck-cherry" && !(await has("[data-picture-preview]", COBALT)) && !(await has("[data-picture-body]", COBALT)), "a color chosen for the hat is kept, and the picture and the body change together");
  await p.locator('input[name="picture-part"][value="band"]').check({ force: true });
  await p.locator('input[name="picture-dye-band"][value="plum"]').check({ force: true });
  await p.waitForFunction(() => document.querySelector("[data-picture-preview]").innerHTML.includes("#7D4A9A"), null, { timeout: 8000 }).catch(() => {});
  chk((await stored()).includes("dye-band-plum") && await has("[data-picture-preview]", "#7D4A9A") && await p.evaluate(() => ![...document.querySelectorAll('input[name="picture-band"]')].some((r) => r.checked)), "the color of a solid bandana held goes on the picture's own bandana, in place of its free eight");
  await p.locator("#picture-band-red").check({ force: true });
  await p.waitForFunction(() => !document.querySelector("[data-picture-preview]").innerHTML.includes("#7D4A9A"), null, { timeout: 8000 }).catch(() => {});
  chk(!(await stored()).some((id) => id.startsWith("dye-band-")) && await p.locator("#picture-band-red").isChecked(), "and a free color chosen takes its place again");
  /* The bandana in a color held, for the camp: its knot and its tails are one fill there. */
  await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.setDye("band", "plum"); });
  /* The You page and the camp at the foot of the page. */
  await p.goto(`${B}/menu/you/`, { waitUntil: "load" });
  await p.waitForFunction((hex) => { const b = document.querySelector("[data-you-body]"); return b && b.innerHTML.includes(hex); }, CHERRY, { timeout: 15000 }).catch(() => {});
  chk(await has("[data-you-body]", CHERRY) && !(await has("[data-you-body]", CAP)), "the You page: the body wears the cap in the color chosen");
  await p.evaluate(() => document.querySelector(".site-footer").scrollIntoView({ block: "end" }));
  await p.waitForFunction((hex) => { const c = document.querySelector(".site-footer .foot-camp"); return c && c.innerHTML.toUpperCase().includes(hex); }, CHERRY, { timeout: 15000 }).catch(() => {});
  chk(await has(".site-footer .foot-camp", CHERRY) && !(await has(".site-footer .foot-camp", CAP)), "the camp at the foot of the page: the gorilla there wears the same cap");
  const tails = await p.evaluate(() => { const c = document.querySelector(".site-footer .foot-camp"), s = c ? c.innerHTML.toUpperCase() : ""; return { plum: s.split("#7D4A9A").length - 1, red: s.split("#C8372D").length - 1 }; });
  chk(tails.plum >= 2 && tails.red === 0, "and its bandana is one color, knot and tails: the color held, with none of the picture's own left", JSON.stringify(tails));
  chk(await has("[data-you-button]", CHERRY) && await has("[data-you-disc]", CHERRY), "the header's picture and the You page's own wear it too");
  /* The hat taken off: the choice of parts leaves with it, and the color is kept for when it is back. */
  await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.setWorn([]); });
  await p.goto(`${B}/you/picture/#hat`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector('[data-picture-tab][aria-selected="true"]'), null, { timeout: 8000 }).catch(() => {});
  const bare = await partsNow();
  chk(!bare.shown && bare.sets.join() === "band" && (await stored()).join() === "dye-band-plum,dye-head-cherry,dye-neck-cherry", "with nothing worn that takes color there is no choice of parts, as before, and the colors chosen are kept for when the hat is back", JSON.stringify([bare, await stored()]));
  /* A color sold back leaves every part at once. */
  await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.setWorn(["head-cap", "neck-scarf"]); const p0 = (await import("/assets/js/profiles.js")).getActive(); const d = (await import("/assets/js/engine/depot.js")); (await import("/assets/js/profiles.js")).updateActive((x) => { m.takeOffEverywhere(x, "color-cherry"); delete x.depot.bought["color-cherry"]; return x; }); });
  chk((await stored()).join() === "head-cap,neck-scarf,dye-band-plum", "a color that is yours no longer leaves every part it was on, that same moment, and a color still held stays", (await stored()).join());
  await ctx.close();
}

console.log("\nU. A way back after a shuffle, and a set that keeps the whole look");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`looks: ${String(e).slice(0, 200)}`));
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const own = ["head-cap", "color-cobalt", "frame-rope", "band-plum"];
    m.updateActive((x) => {
      x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(Date.now() - 3e8).toISOString(), price: 50 }])), banked: {}, drops: {} };
      x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal:chimpanzee", outfit: ["head-cap", "dye-head-cobalt"] };
      return x;
    });
  });
  const prefs = () => p.evaluate(async () => { const x = (await import("/assets/js/profiles.js")).getActive().preferences; return { pic: x.picture, outfit: x.outfit, kits: x.kits, looks: x.kitLooks }; });
  const pic = async () => (await prefs()).pic;
  await p.goto(`${B}/you/picture/`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector("[data-picture-preview] svg"), null, { timeout: 15000 }).catch(() => {});
  const undo = p.locator("#picture-undo"), shuffle = p.locator("#picture-surprise");
  const at = () => p.evaluate(() => { const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)].join(); }; return [r(".picture-tabs"), r("#picture-surprise"), r(".picture-page__figure, .picture-page figure")].join(" | "); });
  const before = await at();
  chk(await undo.isHidden() && await undo.getAttribute("aria-label") === "Undo", "before the first shuffle there is no way back to show");
  const seen = [await pic()];
  for (let i = 0; i < 3; i++) { await shuffle.click(); await p.waitForFunction((was) => window.__gtPic !== was, null).catch(() => {}); await p.waitForTimeout(200); seen.push(await pic()); }
  chk(new Set(seen).size === 4 && await undo.isVisible(), "after a shuffle the way back is there");
  chk(await at() === before, "and nothing moved when it came: the tabs, the shuffle button, and the picture's box stand where they stood", `${before} -> ${await at()}`);
  /* A face chosen by hand after the shuffles is a picture too. */
  await p.locator("#picture-tab-face").click();
  const face = seen[3].split(":")[2] === "sleepy" ? "proud" : "sleepy";
  await p.locator(`#picture-face-${face}`).check({ force: true });
  await p.waitForTimeout(200);
  seen.push(await pic());
  chk(seen[4].split(":")[2] === face && seen[4] !== seen[3], "a face chosen by hand after a shuffle is kept as a picture of its own");
  const back = [], focus = [];
  for (let i = 0; i < 4; i++) { await undo.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(200); back.push(await pic()); focus.push(await p.evaluate(() => document.activeElement.id)); }
  chk(JSON.stringify(back) === JSON.stringify(seen.slice(0, 4).reverse()), "each press goes one picture further back, the hand-made one among them, to the picture the page opened with", `${seen.join(" ")} -> ${back.join(" ")}`);
  chk(focus.slice(0, 3).every((f) => f === "picture-undo") && focus[3] === "picture-surprise" && await undo.isHidden(), "focus stays on it while there is more behind; with nothing behind it goes away, and focus goes to the shuffle");
  /* Ten are kept. */
  for (let i = 0; i < 12; i++) { await shuffle.click(); await p.waitForTimeout(120); }
  let n = 0;
  while (await undo.isVisible() && n < 20) { await undo.click(); await p.waitForTimeout(120); n++; }
  chk(n === 10, "ten pictures are kept behind, and no more", String(n));
  /* On a phone a scarf keeps its room through a shuffle: it was measured while the picture sprang in, small, and lost it. */
  {
    const size = p.viewportSize(), room = () => p.evaluate(() => { const n = document.querySelector("[data-picture-preview]"), h = n.closest("[data-gear-room]") || n.querySelector("[data-gear-room]"); return h ? h.getAttribute("style") : "none"; });
    const was = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((y) => { y.depot.bought["neck-scarf"] = { at: new Date(Date.now() - 3e8).toISOString(), price: 50 }; return y; }); const o = await import("/assets/js/social/my-outfit.js"), x = m.getActive().preferences.outfit; o.setWorn(["neck-scarf"]); return x; });
    await p.emulateMedia({ reducedMotion: "no-preference" }); await p.setViewportSize({ width: 390, height: 844 });
    const ready = async () => { await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("[data-picture-preview] svg"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(700); };
    await ready();
    const still = await room(); await shuffle.click(); await p.waitForTimeout(900);
    const after = await room();
    chk(still !== "none" && after === still, "on a phone, with a scarf on, the picture keeps the scarf's room through a shuffle", `${still} | ${after}`);
    await p.evaluate(async (x) => { const o = await import("/assets/js/social/my-outfit.js"); o.setWorn(x || []); }, was);
    await p.setViewportSize(size); await ready();
  }
  /* A color held on the bandana leaves it for a shuffle's own bandana, and Undo brings it back. */
  await p.evaluate(async () => { const o = await import("/assets/js/social/my-outfit.js"); o.setDye("band", "plum"); });
  await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector("[data-picture-preview] svg"), null, { timeout: 15000 }).catch(() => {});
  await shuffle.click(); await p.waitForTimeout(250);
  const mid = (await prefs()).outfit;
  await undo.click(); await p.waitForTimeout(250);
  chk(!mid.includes("dye-band-plum") && (await prefs()).outfit.includes("dye-band-plum"), "a shuffle shows its own bandana, and the way back returns the color held that was on it", JSON.stringify([mid, (await prefs()).outfit]));

  /* A set keeps the whole look (social/my-sets.js). */
  await p.goto(`${B}/you/items/`, { waitUntil: "load" });
  await p.waitForSelector("[data-cache-kit-name], #cache-kit-name, input[name=kit]", { timeout: 15000 }).catch(() => {});
  const start = await prefs();
  const sets = await p.evaluate(async () => {
    const S = await import("/assets/js/social/my-sets.js"), O = await import("/assets/js/social/my-outfit.js"), P = await import("/assets/js/social/my-picture.js"), M = await import("/assets/js/profiles.js");
    const state = () => { const x = M.getActive().preferences; return { pic: x.picture, outfit: (x.outfit || []).slice(), body: x.body || "" }; };
    const out = { saved: S.saveSet("Field"), was: state() };
    P.setMyPicture("m:head:wink:red:orangutan"); O.setWorn(["frame-rope"]); O.setDyes([]);
    out.other = { ...state(), wearing: S.wearingSet("Field", O.myWorn()) };
    out.wore = S.wearSet("Field"); out.now = { ...state(), wearing: S.wearingSet("Field", O.myWorn()) };
    /* A set from before: a name and its things, with no look. */
    M.updateActive((x) => { x.preferences = { ...x.preferences, kits: [...x.preferences.kits, { name: "Old", worn: ["frame-rope"] }] }; return x; });
    P.setMyPicture("m:head:calm:gold:female");
    out.oldWore = S.wearSet("Old"); out.old = state();
    /* An older page saves "Field" again with other things: its old look no longer answers to it. */
    M.updateActive((x) => { x.preferences = { ...x.preferences, kits: x.preferences.kits.map((k) => (k.name === "Field" ? { name: "Field", worn: ["frame-rope"] } : { name: k.name, worn: k.worn })) }; return x; });
    out.stale = S.setLook("Field"); out.staleWore = S.wearSet("Field"); out.afterStale = state();
    /* A set with its look, for the card's own buttons below; then another picture, so that wearing it shows. */
    S.saveSet("Parade");
    P.setMyPicture("m:head:proud:blue:chimpanzee");
    return out;
  });
  chk(sets.saved && sets.wore && !sets.other.wearing && sets.now.wearing && sets.now.pic === sets.was.pic && JSON.stringify(sets.now.outfit) === JSON.stringify(sets.was.outfit) && sets.now.outfit.some((id) => id.startsWith("dye-")), "a set brings back the whole look: the things, the character, the face, the bandana, and the colors on the parts", JSON.stringify(sets).slice(0, 380));
  chk(sets.oldWore && sets.old.pic === "m:head:calm:gold:female" && sets.old.outfit.filter((id) => !id.startsWith("dye-")).join() === "frame-rope", "a set from before wears as it always did: the things alone, and the picture as it is");
  chk(sets.stale === null && sets.staleWore && sets.afterStale.pic === "m:head:calm:gold:female", "a set saved again on an older page, with other things, no longer answers to its old look");
  const cards = await p.evaluate(() => [...document.querySelectorAll(".cache-kit")].map((li) => ({ name: li.querySelector(".cache-kit__name").textContent, drawn: !!li.querySelector(".cache-kit__pic svg") })));
  chk(cards.length >= 2 && cards.every((c) => c.drawn), "each set is drawn on Your items", JSON.stringify(cards));
  /* On the card: Wear it brings the set's picture back, and Put it back undoes the whole of it. */
  await p.locator('[data-kit="Parade"]').click();
  await p.waitForTimeout(300);
  const worePic = await pic(), pressed = await p.locator('[data-kit="Parade"]').getAttribute("aria-pressed");
  await p.locator("[data-cache-back]:not([hidden])").first().click();
  await p.waitForTimeout(300);
  chk(worePic === "m:head:calm:gold:female" && pressed === "true" && await pic() === "m:head:proud:blue:chimpanzee", "a set's own button wears the whole look, and Put it back undoes the whole of it", JSON.stringify([worePic, pressed, await pic()]));
  await ctx.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
