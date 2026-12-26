#!/usr/bin/env node
/* Public profiles (M4), end to end, in whichever mode the site was BUILT.

   The promises this gate holds, in the order they matter:

     - IT STARTS ON, AND OFF STAYS OFF. A public page starts on (the
       owner, 23 November 2026: every feature starts on, including what
       shows a person to others): a signed-in person's browser publishes
       the open profile by itself, as its own publish (`auto`), and the
       switch shows on. Turned off, the service refuses every such
       publish until the person presses the switch again.
     - WHAT IS PUBLISHED IS EXACTLY THE LIST. Numbers only (and a layout
       id from the site's list): the level with its layout, its measured
       speed (and the skill number the server still holds with it), streak, timed and word-count bests, an achievement count, sessions
       per day. Never the profile's name, never a word.
     - EVERY NUMBER IS LABELLED. What the server replayed itself is
       "Verified"; everything else is "As recorded in the owner's
       browser". The two never look alike.
     - TURNING IT OFF REMOVES IT. The page 404s at once, and so does an
       old handle after a new one is picked.
     - A VISITOR IS NOBODY'S BUSINESS. Someone reading a profile loads
       none of the code that acts for a signed-in person (sync engine,
       publisher, Account card) and, when the Pages Function has put the
       profile in the page, makes no request to the API at all.

   Since the quiet redesign (plans/quiet.md, the profiles board, P1 to
   P4) the switch and its parts are on a page of their own,
   /you/page/, and the list of what is published is behind that page's
   information button. The profile itself is a centered header with
   four figures and short grouped lists: the verified runs on the page,
   and the whole table of bests (where the browser's own are, each
   labelled), the calendar, every achievement and the books one level
   down, in dialogs. A visitor who is not signed in sees "Sign in to add friends", a link
   to Sign in, and still sends the API nothing.

   Both builds:
     A. lib/og/u-meta.js in Node (the preview strings and the path rule),
        and src/_routes.json (the Function is routed, and Cloudflare will
        accept the file).

   OFF (the default build): there is no /u/ page, and the Pages Function
   answers a profile address with the site's own 404.

   ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>): this starts
   the real Worker (`wrangler dev`, local D1 and R2 in a throwaway
   directory), signs in by email with the local Worker's dev link, and
   drives the real pages against it:
     B. Your public page: on from the start, published by the browser in
        one PUT of its own, carrying only the listed keys; the link; the
        list of what it shows.
     C. Off, then on: the service refuses the browser's own publish while
        it is off; a press of the switch publishes again, without `auto`.
     D. The API's GET /u/<handle> holds the numbers the profile has.
     E. The page, served the way production serves it: the real
        functions/u/[[handle]].js run in Node (see the HTMLRewriter note
        below), its output handed to a browser with no session. Right
        numbers, right labels, a verified leaderboard row, the calendar,
        and no account code and no API request.
     F. The same page from a plain static host (no Function): one
        anonymous request to the API, and the same page.
     G. Republishing: after a sync cycle, only when something changed,
        and from any page. G4 (release 270): season honors on the page,
        and Show my season honors, which the service reads itself.
     H. Off: DELETE, the page 404s, the publisher is no longer loaded.
     I. A new handle moves the page; the old address 404s.

   About the HTMLRewriter used in E: Cloudflare's is lol-html in the
   Worker runtime, which Node does not have. The stand-in below supports
   exactly what the Function uses (a selector by tag and by one attribute,
   setAttribute, setInnerContent, after) on the tags the Function touches,
   and, like lol-html, it only ever matches tags that are really in the
   source. That last point is not academic: the minified page has no
   <head> tag at all, and an earlier draft of the Function that appended
   to <head> would have done nothing in production.

   Usage: node scripts/check-public-profile.mjs   (needs _site served; BASE_URL)
          npm run public-profile */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";
import { quartersInBuilt } from "./lib/help-switch.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" && detail != null ? "  " + String(detail).slice(0, 300) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* A status, with the body read: a response left unread keeps a handle
   open, and Node on Windows aborts at exit over it. */
const statusOf = async (url) => { const r = await fetch(url); await r.text(); return r.status; };

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) die("_site/settings/index.html is missing. Build first: OG_SKIP=1 npm run build");
/* Your room's switch, read from the build (site.quarters.shown; put away on December 20, 2026). With it off a public page
   has no room, the room's part is not sent, Show my room is not among the switches, and the trophies and the reading rows
   stand alone as "Trophies" and "Reading". */
const QON = existsSync(join(ROOT, "_site", "index.html")) && quartersInBuilt(readFileSync(join(ROOT, "_site", "index.html"), "utf8"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(SETTINGS, "utf8"));

/* ---------------- an HTMLRewriter for Node (see the note above) ---------------- */
class NodeHTMLRewriter {
  constructor() { this.rules = []; }
  on(selector, handlers) {
    const m = /^([a-z][a-z0-9-]*)(?:\[([a-z:-]+)="([^"]*)"\])?$/i.exec(selector);
    if (!m) throw new Error("NodeHTMLRewriter: unsupported selector " + selector);
    this.rules.push({ tag: m[1].toLowerCase(), attr: m[2] ? m[2].toLowerCase() : null, value: m[3], handlers });
    return this;
  }
  transform(res) {
    const rules = this.rules;
    const body = new ReadableStream({
      async start(c) {
        const html = await res.text();
        c.enqueue(new TextEncoder().encode(rewrite(html, rules)));
        c.close();
      },
    });
    return new Response(body, { headers: res.headers });
  }
}
const ATTR_RE = /([^\s=>/]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
function elementFor(tag, attrText) {
  const attrs = new Map();
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(attrText))) attrs.set(m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? "");
  return {
    tag, attrs, inner: null, after: "",
    getAttribute(n) { return attrs.has(n) ? attrs.get(n) : null; },
    setAttribute(n, v) { attrs.set(n.toLowerCase(), String(v)); },
    setInnerContent(html) { this.inner = String(html); },
    after(html) { this.after += String(html); },
  };
}
const escAttr = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const serialise = (el) => `<${el.tag}${[...el.attrs].map(([k, v]) => ` ${k}="${escAttr(v)}"`).join("")}>`;
function rewrite(html, rules) {
  const apply = (el) => {
    let hit = false;
    for (const r of rules) {
      if (r.tag !== el.tag) continue;
      if (r.attr && el.getAttribute(r.attr) !== r.value) continue;
      hit = true;
      r.handlers.element(el);
    }
    return hit;
  };
  // <title>…</title>: the one element with content the Function touches.
  html = html.replace(/<title\b([^>]*)>([\s\S]*?)<\/title>/i, (all, attrText, inner) => {
    const el = elementFor("title", attrText);
    el.inner = inner;
    if (!apply(el)) return all;
    return `${serialise(el)}${el.inner}</title>${el.after}`;
  });
  // Void elements (meta, link): attributes only.
  return html.replace(/<(meta|link)\b([^>]*?)\/?>/gi, (all, tag, attrText) => {
    const el = elementFor(tag.toLowerCase(), attrText);
    return apply(el) ? serialise(el) + el.after : all;
  });
}
globalThis.HTMLRewriter = NodeHTMLRewriter;
const fn = await mod("functions/u/[[handle]].js");

/* Run the Pages Function for one path, against the static server for
   ASSETS and the real API for the profile. */
async function runFunction(path) {
  const env = {
    // Buffered, so a response the Function decides not to read (a 404
    // shell) does not leave a socket open for Node to trip over at exit.
    ASSETS: {
      fetch: async (req) => {
        const r = await fetch(B + new URL(req.url).pathname);
        return new Response(await r.arrayBuffer(), { status: r.status, headers: r.headers });
      },
    },
  };
  const res = await fn.onRequestGet({ request: new Request(B + path), env, params: {} });
  return { status: res.status, headers: res.headers, html: await res.text() };
}
const metaContent = (html, attr, name) => {
  const tag = (html.match(new RegExp(`<meta\\b[^>]*\\b${attr}=["']?${name.replace(/[:]/g, "\\:")}["']?[^>]*>`, "i")) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return m ? (m[1] ?? m[2] ?? m[3]).replace(/&quot;/g, '"').replace(/&amp;/g, "&") : null;
};
const titleOf = (html) => ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/&amp;/g, "&");

/* ---- A ---- */
console.log("\n## A. lib/og/u-meta.js");
const um = await mod("lib/og/u-meta.js");
{
  chk(um.handleFromPath("/u/AmberFox123") === "AmberFox123" && um.handleFromPath("/u/AmberFox123/") === "AmberFox123", "a handle is read from /u/<handle>, with or without the slash");
  chk([ "/u/", "/u", "/u/a/b", "/u/x", "/u/%3Cscript%3E", "/u/a%20b", "/r/AmberFox123"].every((p) => um.handleFromPath(p) === null), "anything else is no handle at all");
  const sample = { handle: "AmberFox123", since: "2026-10-01", summary: { skill: { level: 13, xp: 7400, layout: "qwerty", input: "keyboard", wpm: 61.2 }, streakDays: 3, bests: { "time:60": { wpm: 81.25, acc: 97.4 } }, achievements: 3, activity: {} }, verified: {}, badges: [{ id: "early-adopter" }, { id: "made-up" }] };
  const m = um.uMeta(sample, { origin: "https://example.test" });
  chk(m.ok && m.title === "AmberFox123 on GuerillaType", "the title is the handle", m.title);
  chk(/^Level 13 on QWERTY \(US\) · 61\.20 wpm measured speed · 3-day streak · best 81\.25 wpm \(60 s\) · Early adopter\./.test(m.description), "the description is the level with its layout, the numbers, and only known badges", m.description);
  const old = um.uMeta({ ...sample, summary: { xp: 1234, level: 6, streakDays: 3 } }, {});
  chk(/^3-day streak · Early adopter\./.test(old.description) && !/Level|XP/.test(old.description), "an old summary's XP and level (a count of practice, removed) are never shown", old.description);
  const touch = um.uMeta({ ...sample, summary: { ...sample.summary, skill: { level: 4, xp: 1800, layout: "dvorak", input: "touch", wpm: 22.4 } } }, {});
  chk(/^Level 4 on Dvorak on a touch screen · 22\.40 wpm measured speed/.test(touch.description) && !/XP/.test(m.description + touch.description), "a touch screen's level says so, and no description says XP", touch.description);
  const cyr = um.uMeta({ ...sample, summary: { ...sample.summary, skill: { level: 4, xp: 1800, layout: "qwerty", input: "keyboard", script: "cyrl" } } }, {});
  const cyrOwn = um.uMeta({ ...sample, summary: { ...sample.summary, skill: { level: 4, xp: 1800, layout: "russian", input: "keyboard", script: "cyrl" } } }, {});
  const odd = um.uMeta({ ...sample, summary: { ...sample.summary, skill: { level: 4, xp: 1800, layout: "qwerty", input: "keyboard", script: "zzzz" } } }, {});
  chk(/^Level 4 on QWERTY \(US\) in Cyrillic · /.test(cyr.description) && /^Level 4 on Russian \(ЙЦУКЕН\) · /.test(cyrOwn.description) && !/Level/.test(odd.description), "a level in Cyrillic letters says so, unless the layout is a Cyrillic one; an unknown alphabet is no level", `${cyr.description} | ${cyrOwn.description}`);
  const strange = um.uMeta({ ...sample, summary: { ...sample.summary, skill: { level: 4, xp: 1800, layout: "<b>evil</b>", input: "keyboard" } } }, {});
  chk(!/Level|evil/.test(strange.description), "a layout not on the site's list is no level at all", strange.description);
  /* Every switch off (December 22, 2026): the preview says no number, and nothing about numbers. */
  const quiet = um.uMeta({ ...sample, summary: { bests: {}, activity: {}, show: {} } }, {}), bare = um.uMeta({ ...sample, badges: [], summary: { bests: {}, activity: {}, show: {} } }, {});
  chk(quiet.description === "Early adopter. A public typing profile on GuerillaType." && bare.description === "A public typing profile on GuerillaType.", "with every part turned off, the preview holds no number and speaks of none", `${quiet.description} | ${bare.description}`);
  chk(m.url === "https://example.test/u/AmberFox123" && m.image === "https://example.test/assets/img/og-default.png", "absolute url and image");
  const v = um.uMeta({ ...sample, verified: { "time-60": { wpm: 90.4 } } }, {});
  chk(/best 90\.40 wpm \(60 s, verified\)/.test(v.description), "a verified 60-second run is the headline, and says so", v.description);
  const bad = um.uMeta({ ...sample, handle: "<b>Evil</b>" }, { handle: "AmberFox123" });
  chk(!bad.ok && !/Evil/.test(JSON.stringify(bad)), "an answer whose handle is not a handle is shown as no profile", bad.title);
  const evil = um.pageData({ handle: "x", summary: { note: "</script><script>alert(1)</script>" } }, true);
  chk(!/<\/script/i.test(evil) && JSON.parse(evil).summary.note.includes("</script>"), "the page data cannot close its <script>, and still says what it said");
  chk(um.pageData(null, false) === '{"notFound":true}', "a missing profile is handed to the page as notFound");
  const unk = um.uMeta(null, { handle: "AmberFox123", unknown: true });
  chk(unk.title === "AmberFox123 on GuerillaType" && !/not exist|not made it public/.test(unk.description), "when the API could not be asked, the preview claims neither way", unk.description);

  /* The Function's routes. Cloudflare refuses the WHOLE _routes.json
     (every Function, /r/ included) when a rule overlaps a splat rule:
     the first draft listed "/u/" beside "/u/*", and `wrangler pages
     dev` said so. The same rule, checked here without wrangler. */
  const routes = JSON.parse(readFileSync(join(ROOT, "src", "_routes.json"), "utf8"));
  const inc = routes.include || [];
  chk(inc.includes("/u") && inc.includes("/u/*") && inc.includes("/r") && inc.includes("/r/"), "src/_routes.json routes /u and /u/* to the Function, beside /r", inc.join(" "));
  const overlaps = [];
  for (const list of [inc, routes.exclude || []]) {
    for (const a of list) {
      if (!a.endsWith("/*")) continue;
      const stem = a.slice(0, -1);
      for (const b of list) if (b !== a && b.startsWith(stem)) overlaps.push(`${b} under ${a}`);
    }
  }
  chk(overlaps.length === 0, "and no rule overlaps a splat rule (Cloudflare rejects the file if one does)", overlaps.join(", "));
}


/* ------------------------------------------------------------------ */
if (!API) {
  console.log(`\nThis build has accounts OFF (no gt-api tag on ${B}/settings/). Checking that profiles are absent.`);
  console.log("\n## OFF. No /u/ page, and the Function answers with the site's 404");
  chk(!existsSync(join(ROOT, "_site", "u", "index.html")), "no /u/ shell was built");
  const r = await fetch(B + "/u/");
  await r.text();
  chk(r.status === 404, "the static host has nothing at /u/", r.status);
  const out = await runFunction("/u/SomeHandle123");
  chk(out.status === 404, "the Function answers a profile address with 404", out.status);
  const site404 = readFileSync(join(ROOT, "_site", "404.html"), "utf8");
  chk(out.html === site404, "with the site's own 404 page, not a page about profiles");
  chk(!/gt-u-data|Public profile/.test(out.html), "and nothing about profiles in it");
  /* Settings is a page for each group since release 128: all of them. */
  const settings = settingsPagesHtml();
  chk(!/account-public|Show a public profile/.test(settings), "the settings pages have no public-profile switch");
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  /* exitCode, not process.exit(): Node on Windows can abort with a libuv
     assertion when it exits with fetch sockets still closing. The rest of
     the file is the else branch, left unindented to keep its diff readable. */
  process.exitCode = fail ? 1 : 0;
} else {

console.log(`\nThis build has accounts ON, with the API at ${API}.`);
const apiUrl = new URL(API);
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only. Rebuild with GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8795`);
}
if (!existsSync(join(ROOT, "_site", "u", "index.html"))) die("_site/u/index.html is missing from an accounts-on build.");

/* ---- the Worker ---- */
const PORT = apiUrl.port || "80";
const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-api-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
/* The test service has the local database open while this writes to it, and
   the file refuses one of two that write at one moment, so a refused write
   is made again. One with a fault of its own fails every time. */
const wr = (args) => {
  let r;
  for (let i = 0; i < 4; i++) {
    r = spawnSync(process.execPath, [WRANGLER, ...args], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
    if (r.status === 0) return r;
    const said = `${r.stdout}\n${r.stderr}`.replace(/\x1b\[[0-9;]*m/g, "");
    console.log(`  NOTE  a local database command was refused: ${(said.match(/^.*(?:ERROR|SQLITE|locked).*$/im) || ["no reason given"])[0].trim().slice(0, 300)}`);
    if (!/SQLITE_BUSY|database is locked/i.test(said)) return r;
    spawnSync(process.execPath, ["-e", "setTimeout(() => {}, 700)"]);
  }
  return r;
};
const mig = wr(["d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir]);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", PORT, "--persist-to", stateDir,
  // The Worker is set up as the Custom Domain api.guerillatype.com
  // (wrangler.jsonc), and wrangler dev would hand it requests addressed
  // there, which a local-mode Worker refuses (assertDevIsLocal). It sees
  // the address the page really uses instead.
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(api.pid), "/T", "/F"]);
    else api.kill("SIGTERM");
  } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { const r = await fetch(`${API}/health`); up = r.ok; await r.text(); } catch {}
  if (!up) await sleep(500);
}
if (!up) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

const { buildSummary, showOf } = await mod("src/assets/js/engine/public-summary.js");
/* Your quarters' part (plans/quarters.md, Q2b), which sync/publish.js
   adds to the summary while Show my room is on. */
const { withQuarters } = await mod("src/assets/js/engine/quarters-public.js");
const { localDayIso } = await mod("src/assets/js/util/format.js");

/* ---- A0 ---- */
console.log("\n## A1. The build a profile carries (release K7)");
{
  const pb = await import(pathToFileURL(join(ROOT, "src/assets/js/keyboards/public-build.js")).href);
  const pt = await import(pathToFileURL(join(ROOT, "src/assets/js/keyboards/parts.js")).href);
  const prefs = { keyboard: { active: "b2", builds: [{ id: "b1", name: "Everyday", parts: [], settings: {} }, { id: "b2", name: "Sprint", parts: ["keyboard-caps-navy", "keyboard-case-silver", "keyboard-voice-deep"], settings: { feel: "clicky", form: "split" } }] } };
  const got = pb.publicBuildOf(prefs.keyboard, new Set(["keyboard-caps-navy", "keyboard-voice-deep"]), pt.pieceOf);
  chk(JSON.stringify(got) === JSON.stringify({ name: "Sprint", settings: { form: "split", feel: "clicky" }, parts: ["keyboard-caps-navy", "keyboard-voice-deep"] }), "only the active build, with only the parts the person owns", JSON.stringify(got));
  /* The mark a whole keyboard earns by use goes with it: 10, 50, or 100, and never the hours. */
  const { buildPart } = await mod("src/assets/js/engine/quarters-public.js"), H = 3600000;
  const typed = (h, id = "keyboard-form-75") => buildPart({ preferences: { keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [id], settings: {} }] } }, depot: { bought: { [id]: { at: "2026-11-01T00:00:00.000Z" } } }, boardTime: { [id]: { ms: h * H } } });
  chk([0, 9.9, 10, 49, 50.5, 100, 731].map((h) => typed(h).mark || 0).join() === "0,0,10,10,50,100,100" && !/731|ms/.test(JSON.stringify(typed(731))) && !("mark" in typed(60, "keyboard-caps-olive")), "a keyboard carries the mark it has earned, 10, 50, or 100, and never its hours; a part carries none", JSON.stringify(typed(731)));
  chk(pb.publicBuildOf({}, new Set(), pt.partOf) === null, "a person who has made no build shows none");
  chk(pb.cleanPublicBuild({ name: "Typed by hand", settings: {}, parts: [] }, pt.partOf) === null, "a name that is not on the site's list is no build: nothing typed can show");
  chk(JSON.stringify(pb.cleanPublicBuild({ name: "Sprint", settings: { feel: "<b>" }, parts: ["frame-rope", 7] }, pt.partOf)) === '{"name":"Sprint","settings":{},"parts":[]}', "a choice or an id the site does not have is dropped");
}

console.log("\n## A0. Every part starts on (23 November 2026)");
chk(Object.values(showOf({})).every((v) => v === true) && Object.keys(showOf({})).length === 12, "a profile that never chose shows every part", JSON.stringify(showOf({})));
chk(JSON.stringify(showOf({ publicShow: { library: false } })) === JSON.stringify({ level: true, records: true, activity: true, library: false, achievements: true, favorites: true, curve: true, ranks: true, quarters: true, keyboard: true, shelf: true, service: true }), "a part the person turned off stays off, and the rest are on", JSON.stringify(showOf({ publicShow: { library: false } })));

/* The profile this browser holds: known numbers, a name that must never
   be published, and things that must be left out (a quote best, a day
   more than a year ago). */
const now = new Date();
const day = (n) => localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
const PROFILE_ID = "6f1d2c3b-4a5e-4f60-8a7b-9c0d1e2f3a4b";
const MINUTE = Math.floor(now.getTime() / 60000) - 60;
const SECRET_NAME = "Zebra Quartz Secret";
function seededProfile() {
  return {
    version: 8, id: PROFILE_ID, name: SECRET_NAME, createdAt: "2026-01-01T00:00:00.000Z",
    settings: { language: "en-1k", layout: "qwerty" },
    /* Parts chosen before every part started on (23 November 2026): the
       ones left off stay off. A profile that never chose shows every
       part (engine/public-summary.js, SHOW_DEFAULT; section A0). */
    preferences: { publicShow: { records: true, activity: true, library: false, achievements: false, favorites: false, curve: false, ranks: false } },
    lifetime: { sessions: 12, chars: 6000, correctChars: 5800, totalMs: 600000, bestTestWpm: 92.5, bestTestAcc: 99, streakDays: 3, lastDay: day(0) },
    /* A level, measured (engine/skill.js): one track with a reading. */
    skill: {
      tracks: { "qwerty|keyboard": { pace: [1000, 10, 0, 300000, 1000, MINUTE], keys: {}, bg: {}, runs: [5, 80, MINUTE], at: MINUTE, lang: "en", cur: { x: 7400, w: 61.2, l: 13, p: [6120, 600, 280, 400], at: MINUTE } } },
      days: {}, peak: 13,
    },
    perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {}, missedWords: {}, missedWordsPeak: 0,
    sessions: [], hourly: {},
    daily: {
      [day(0)]: { sessions: 2, timeMs: 60000, chars: 500 },
      [day(-1)]: { sessions: 1, timeMs: 30000, chars: 250 },
      [day(-2)]: { sessions: 7, timeMs: 30000, chars: 250 },
      [day(-400)]: { sessions: 5, timeMs: 30000, chars: 250 },
    },
    achievements: ["first-session", "ten-sessions", "streak-3"],
    /* Personal bests per setup (engine/test-rules.js). The public page
       takes the fastest of each timed or word length, leaving out an
       assisted one and every quote. */
    testBests: {
      "time:60|en-1k|-|standard|qwerty": { wpm: 81.25, acc: 97.4, at: "2026-09-01T00:00:00.000Z" },
      "time:60|en-1k|-|assisted|qwerty": { wpm: 140, acc: 99, at: "2026-09-01T01:00:00.000Z" },
      "words:50|en-5k|p|standard|qwerty": { wpm: 77, acc: 99, at: "2026-09-02T00:00:00.000Z" },
      "time:15|en-1k|-|expert|qwerty": { wpm: 92.5, acc: 95, at: "2026-09-03T00:00:00.000Z" },
      "quote:short|-|-|standard|qwerty": { wpm: 70, acc: 96, at: "2026-09-04T00:00:00.000Z" },
    },
    challengeBests: {}, lessonBests: {}, lessonResults: [], sessionsByLesson: {}, bookProgress: {}, corpusProgress: {},
    gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} }, collections: [],
  };
}

const looksLikeApi = (u) => { try { return new URL(u).origin === apiUrl.origin; } catch { return false; } };
const ACCOUNT_CODE = /\/assets\/js\/(sync\/engine\.js|sync\/publish\.js|pages\/account-panel\.js)/;
/* Pages in E, G and H are handed to the browser with route.fulfill (the
   Function's output), and Chrome counts a fulfilled document as public
   and would refuse its requests to the Worker on localhost (Local
   Network Access). In production the API is a public host and the
   question never arises, so the check is switched off for this gate. */
const browser = await chromium.launch({
  args: ["--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults,BlockInsecurePrivateNetworkRequests"],
});
// The visitor page's errors, printed if the run stops part way.
let vErrorsOut = [];

try {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  /* Sign-in asks once whether you are 13 or older (release 75, S.1 A); this browser has said yes. */
  await ctx.addInitScript(() => { try { localStorage.setItem("tt:age13", "yes"); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  let apiCalls = [];
  page.on("request", (r) => {
    if (looksLikeApi(r.url())) apiCalls.push({ method: r.method(), path: new URL(r.url()).pathname, body: r.postData() });
  });
  let jsSeen = [];
  page.on("request", (r) => { if (ACCOUNT_CODE.test(r.url())) jsSeen.push(new URL(r.url()).pathname); });

  // Seed the profile, then sign in.
  await page.goto(B + "/", { waitUntil: "load" });
  await page.evaluate(([p]) => {
    localStorage.setItem("tt:profiles", JSON.stringify([p]));
    localStorage.setItem("tt:active-profile", JSON.stringify(p.id));
    localStorage.setItem("tt:meta", JSON.stringify({ version: 6 }));
  }, [seededProfile()]);
  const expected = withQuarters(buildSummary(seededProfile(), now), seededProfile());
  if (!QON) delete expected.quarters;

  /* Your public page (the switch was on the Account card of Settings). */
  const openSettings = async () => {
    await page.goto(B + "/you/page/", { waitUntil: "load" });
    await page.waitForSelector("[data-account-root]");
    await page.waitForTimeout(500);
  };
  async function signIn(email) {
    await page.goto(B + "/you/account/?new=1", { waitUntil: "load" });
    await page.waitForSelector("[data-account-root]");
    await page.waitForTimeout(500);
    await page.fill("#signin-email", email);
    const [res] = await Promise.all([
      page.waitForResponse((r) => r.url() === `${API}/auth/email` && r.request().method() === "POST"),
      page.click("#signin-email-send"),
    ]);
    const body = await res.json();
    await page.goto(body.devLink, { waitUntil: "load" });
    await Promise.all([page.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), page.click("button[type=submit]")]);
    await page.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
    await openSettings();
  }
  const pubState = () => page.evaluate(() => ({
    checked: document.getElementById("account-public-toggle").checked,
    disabled: document.getElementById("account-public-toggle").disabled,
    linkShown: !document.getElementById("account-public-link").hidden,
    href: document.getElementById("account-public-href").getAttribute("href"),
    text: document.getElementById("account-public-what").textContent.replace(/\s+/g, " "),
    status: document.getElementById("account-public-status").hidden ? "" : document.getElementById("account-public-status").textContent,
    handle: ((JSON.parse(localStorage.getItem("tt:session.v1") || "null") || {}).user || {}).handle || "",
  }));
  const waitEnabled = () => page.waitForFunction(() => !document.getElementById("account-public-toggle").disabled, null, { timeout: 15000 });

  /* ---- B ---- */
  console.log("\n## B. The page starts on: the browser publishes it by itself");
  apiCalls = [];
  const autoPut = page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 30000 });
  await signIn("gate-pub-" + Date.now() + "@example.com");
  const putRes = await autoPut;
  await waitEnabled();
  await page.waitForTimeout(800);
  let st = await pubState();
  const handle = st.handle;
  chk(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}(-[a-f0-9]{4})?$/.test(handle), "signed in, with a generated handle", handle);
  chk(apiCalls.some((c) => c.method === "GET" && c.path === "/me/public"), "the browser asked the server whether it is on, or was turned off");
  chk(putRes.status() === 200, "one PUT /me/public, accepted, with no press of the switch", putRes.status());
  const putBody = JSON.parse(putRes.request().postData() || "{}");
  chk(JSON.stringify(Object.keys(putBody).sort()) === '["auto","profileId","summary"]' && putBody.auto === true && putBody.profileId === PROFILE_ID, "it carries the profile id, the summary and that it is the browser's own publish, nothing else", Object.keys(putBody).join(","));
  /* A profile that never chose a picture carries the default one, like a
     chosen picture (release 151, util/default-picture.js). */
  chk(JSON.stringify(Object.keys(putBody.summary || {}).sort()) === (QON ? '["activity","bests","pic","quarters","show","skill","streakDays"]' : '["activity","bests","pic","show","skill","streakDays"]'), "the summary has exactly the listed keys (with which parts show, release 23, the default picture, release 151, and your room, Q2b), none of the old XP, and no count of achievements while they are off", Object.keys(putBody.summary || {}).join(","));
  chk((putBody.summary || {}).pic === (await mod("src/assets/js/util/default-picture.js")).defaultPicture(PROFILE_ID), "the picture is the default one: the character, face, and bandana the profile's id draws", (putBody.summary || {}).pic);
  chk(JSON.stringify(putBody.summary.skill) === '{"level":13,"xp":7400,"layout":"qwerty","input":"keyboard","wpm":61.2}', "the level, its layout, its kind of input, its measured speed and the skill number the server still holds", JSON.stringify(putBody.summary.skill));
  chk(!JSON.stringify(putBody).includes(SECRET_NAME) && !/quote:/.test(JSON.stringify(putBody)), "never the profile's name, and no quote best");
  chk(JSON.stringify(putBody.summary) === JSON.stringify(expected), "and it is the summary engine/public-summary.js builds from this profile", JSON.stringify(putBody.summary).slice(0, 200));
  chk(apiCalls.filter((c) => c.path === "/me/public" && c.method === "PUT").length === 1, "exactly one PUT", apiCalls.map((c) => c.method + " " + c.path).join(", "));
  chk(st.checked && st.linkShown && st.href === `/u/${handle}`, "the switch is on, and the card links to /u/<handle>", JSON.stringify({ checked: st.checked, href: st.href }));
  chk(/Your codename with your rank, the date your account was made, any badges, and your picture unless you chose No picture\./.test(st.text) && /Your level with the keyboard layout it is on, your measured speed, a skill number that comes with them and that the page does not show, and your current streak\./.test(st.text)
    && st.text.includes("Your best speed and accuracy for timed and word-count tests, with any leaderboard runs the server replayed itself, how many runs you typed on each of the last 365 days, the books you typed in, your achievements with how many you have, and the ribbons you wear, your favorites, a list of what your picture wears, your best speed for each length from 1 minute to 1 hour, " + (QON ? "your places on the leaderboards, and your room" : "and your places on the leaderboards") + ". Each starts on, and each has its own switch to turn it off.")
    && /Your page starts on when you sign in, with every part on\. Turn off Public page to delete it; it stays off, on every device, until you turn it on again\./.test(st.text)
    && /A profile name, an email address, or text you typed\./.test(st.text), "the list behind the information button says exactly what is published, and that it starts on");

  /* ---- C ---- */
  console.log("\n## C. Off, then on");
  const [offRes] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "DELETE", { timeout: 15000 }),
    page.click("label:has(#account-public-toggle)"),
  ]);
  chk(offRes.status() === 200 && (await offRes.json()).off === true, "turned off: one DELETE, and the service keeps that it is off", offRes.status());
  const pre = await fetch(`${API}/u/${handle}`);
  await pre.text();
  chk(pre.status === 404, "GET /u/<handle> is a 404 while it is off", pre.status);
  const refused = await page.evaluate(async ([a, id, sum]) => (await fetch(a + "/me/public", { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ profileId: id, summary: sum, auto: true }) })).json(), [API, PROFILE_ID, expected]);
  chk(refused.public === false && refused.off === true, "a browser's own publish is refused while it is off, from any device", JSON.stringify(refused));
  chk((await (await fetch(`${API}/u/${handle}`)).status) === 404, "and the page stays gone");
  await openSettings();
  await waitEnabled();
  await page.waitForTimeout(800);
  chk(!(await pubState()).checked, "a fresh visit shows it off, and publishes nothing by itself");
  apiCalls = [];
  const [onRes] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.click("label:has(#account-public-toggle)"),
  ]);
  chk(onRes.status() === 200, "a press of the switch: one PUT /me/public, accepted", onRes.status());
  const onBody = JSON.parse(onRes.request().postData() || "{}");
  chk(JSON.stringify(Object.keys(onBody).sort()) === '["profileId","summary"]' && onBody.profileId === PROFILE_ID, "a press carries the profile id and the summary, and no auto", Object.keys(onBody).join(","));
  await page.waitForTimeout(400);
  st = await pubState();
  chk(st.checked && st.linkShown && st.href === `/u/${handle}`, "the switch is on again, and the card links to /u/<handle>", JSON.stringify({ checked: st.checked, href: st.href }));
  chk(/Zebra Quartz Secret/.test(st.status), "the card tells its owner (only) which profile is shown", st.status);
  chk(apiCalls.filter((c) => c.method === "PUT" && c.path === "/me/public").length === 1, "exactly one PUT", apiCalls.map((c) => c.method + " " + c.path).join(", "));

  /* ---- D ---- */
  console.log("\n## D. What the API now serves");
  const pubRes = await fetch(`${API}/u/${handle}`);
  const pub = await pubRes.json();
  chk(pubRes.status === 200 && pub.handle === handle, "GET /u/<handle> answers", pubRes.status);
  chk(/max-age=60/.test(pubRes.headers.get("cache-control") || ""), "cached for a minute", pubRes.headers.get("cache-control"));
  chk(JSON.stringify(pub.summary.skill) === '{"level":13,"xp":7400,"layout":"qwerty","input":"keyboard","wpm":61.2}' && pub.summary.streakDays === 3 && !("achievements" in pub.summary), "the level with its layout, XP, measured speed and streak are the profile's, with no count of achievements while they are off", JSON.stringify(pub.summary));
  chk(!("xp" in pub.summary) && !("level" in pub.summary), "and the old XP and level are not there");
  /* A browser still on the old site publishes the old XP and level: the
     server keeps neither, so an old count never reaches the page. */
  const oldPut = await page.evaluate(async ([a, id]) => (await fetch(a + "/me/public", { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ profileId: id, summary: { xp: 1234, level: 6, streakDays: 3 } }) })).json(), [API, PROFILE_ID]);
  chk(oldPut.summary && !("xp" in oldPut.summary) && !("level" in oldPut.summary) && !("skill" in oldPut.summary), "a summary from the old site keeps no XP and no level on the server", JSON.stringify(oldPut.summary));
  await page.evaluate(async ([a, id, sum]) => fetch(a + "/me/public", { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ profileId: id, summary: sum }) }), [API, PROFILE_ID, expected]);
  chk(JSON.stringify(pub.summary.bests) === JSON.stringify({ "time:15": { wpm: 92.5, acc: 95 }, "time:60": { wpm: 81.25, acc: 97.4 }, "words:50": { wpm: 77, acc: 99 } }), "the bests are the timed and word-count ones", JSON.stringify(pub.summary.bests));
  chk(JSON.stringify(pub.summary.activity) === JSON.stringify({ [day(-2)]: 7, [day(-1)]: 1, [day(0)]: 2 }), "the activity is the last year's sessions per day", JSON.stringify(pub.summary.activity));
  chk(Array.isArray(pub.badges) && pub.badges.some((b) => b.id === "early-adopter"), "the account's badges come from the server", JSON.stringify(pub.badges));
  chk(!JSON.stringify(pub).includes(SECRET_NAME) && !/@example\.com/.test(JSON.stringify(pub)), "the public answer holds no name and no email address");

  // A verified leaderboard entry, written straight into the local D1 as
  // the Worker would after replaying a run. (Submitting a real ranked run
  // is the leaderboards gate's job; this one needs only the label.)
  const userId = await page.evaluate(async (a) => (await (await fetch(a + "/auth/me", { credentials: "include" })).json()).user.id, API);
  const ins = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
    `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed) VALUES ('time-60', 'all', '${userId}', 88.5, 90.1, 98.2, 80, 60000, '2026-10-01T00:00:00.000Z', NULL, 12345)`]);
  chk(ins.status === 0, "a verified time-60 entry is in the local database", (ins.stderr || "").slice(-200));
  /* And the same run on this week's board, the period a test's board
     opens on, for the places in G3 (release 36). */
  const { periodOf } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/ranked.js")).href);
  const insWeek = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
    `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed) VALUES ('time-60', '${periodOf("week", Date.now())}', '${userId}', 88.5, 90.1, 98.2, 80, 60000, '${new Date().toISOString()}', NULL, 12345);
     INSERT INTO kept_ranks (user_id, rank_no, updated_at, proven_no) VALUES ('${userId}', 6, '${new Date().toISOString()}', 6) ON CONFLICT (user_id) DO UPDATE SET rank_no = 6, proven_no = 6`]);
  chk(insWeek.status === 0, "and on this week's board, with the rank the account keeps", (insWeek.stderr || "").slice(-200));
  await sleep(300);
  const withV = await (await fetch(`${API}/u/${handle}`)).json();
  chk(withV.verified && withV.verified["time-60"] && withV.verified["time-60"].wpm === 88.5, "and the API reports it as verified", JSON.stringify(withV.verified));
  /* Show my best runs, off (release 612a): neither kind of best run is in
     the answer, nor the address of one, and the board keeps its entry. */
  {
    const setRecords = (on) => page.evaluate(async ([a, on]) => {
      const p = await import("/assets/js/sync/publish.js"), s = await import("/assets/js/auth/session.js");
      const me = s.readSession().user, st = p.readPublic(me.id), sum = p.summaryFor(st.profileId);
      sum.show = { ...sum.show, records: on };
      const r = await fetch(a + "/me/public", { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId: st.profileId, summary: sum }) });
      return r.status;
    }, [API, on]);
    chk((await setRecords(false)) === 200, "the page is saved with Show my best runs off");
    const off = await (await fetch(`${API}/u/${handle}`)).json();
    chk(JSON.stringify(off.verified) === "{}" && JSON.stringify(off.summary.bests) === "{}" && !/88\.5|\/proof\//.test(JSON.stringify({ ...off, ranks: null, placesOver: null })), "off, the page's answer has no best run of either kind, nor the address of one", JSON.stringify([off.verified, off.summary.bests]));
    const lb = await (await fetch(`${API}/lb/time-60`)).json();
    chk(JSON.stringify(lb).includes("88.5"), "and the leaderboard keeps the entry", JSON.stringify(lb).slice(0, 200));
    /* Every part off (December 22, 2026): the answer holds no figure, and neither does the link's preview. */
    const all = await page.evaluate(async (a) => {
      const p = await import("/assets/js/sync/publish.js"), s = await import("/assets/js/auth/session.js");
      const st = p.readPublic(s.readSession().user.id), sum = p.summaryFor(st.profileId);
      sum.show = Object.fromEntries(Object.keys(sum.show).map((k) => [k, false]));
      const r = await fetch(a + "/me/public", { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId: st.profileId, summary: { ...sum, achievements: 3 } }) });
      return r.status;
    }, API);
    const none = await (await fetch(`${API}/u/${handle}`)).json(), said = metaContent((await runFunction(`/u/${handle}`)).html, "property", "og:description") || "";
    chk(all === 200 && JSON.stringify(Object.keys(none.summary).sort()) === '["activity","bests","pic","show"]' && !("ranks" in none) && !("service" in none), "with every part off, the answer holds no level, speed, streak, count, place or point", JSON.stringify(none.summary));
    chk(/A public typing profile on GuerillaType\.$/.test(said) && !/\d/.test(said), "and the link's preview says no number", said);
    chk((await setRecords(true)) === 200, "and it is turned on again");
  }

  /* ---- E ---- */
  console.log("\n## E. The page, as production serves it, to a visitor with no session");
  const fnOut = await runFunction(`/u/${handle}`);
  chk(fnOut.status === 200, "the Function answers 200", fnOut.status);
  /* Marksman, the rank the account keeps, before the codename (ranks). */
  chk(titleOf(fnOut.html) === `Marksman ${handle} on GuerillaType`, "the title is rewritten to the rank and codename", titleOf(fnOut.html));
  chk(metaContent(fnOut.html, "property", "og:title") === `Marksman ${handle} on GuerillaType` && /Level 13 on QWERTY \(US\) · 61\.20 wpm measured speed · 3-day streak · best 88\.50 wpm \(60 s, verified\)/.test(metaContent(fnOut.html, "property", "og:description") || ""),
    "the preview tags carry the numbers", metaContent(fnOut.html, "property", "og:description"));
  chk(metaContent(fnOut.html, "property", "og:url") === `${B}/u/${handle}`, "og:url is the profile's address", metaContent(fnOut.html, "property", "og:url"));
  chk(!/noindex/.test(fnOut.headers.get("x-robots-tag") || "") && /max-age=60/.test(fnOut.headers.get("cache-control") || ""), "open to search engines (the owner, December 16, 2026), and a minute of cache", `${fnOut.headers.get("x-robots-tag")} ${fnOut.headers.get("cache-control")}`);
  chk(/<script type="application\/json" id="gt-u-data">/.test(fnOut.html), "the profile is in the page");

  const visitor = await browser.newContext({ serviceWorkers: "block" });
  const vpage = await visitor.newPage();
  const vErrors = [];
  vpage.on("pageerror", (e) => vErrors.push(String(e)));
  // A page served with a 404 status (section H, on purpose) logs one
  // "Failed to load resource" for itself; that is the point, not an error.
  vpage.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) vErrors.push("console: " + m.text()); });
  vErrorsOut = vErrors;
  let vApi = [], vJs = [], vThird = [];
  vpage.on("request", (r) => {
    const u = r.url();
    if (looksLikeApi(u)) vApi.push({ path: new URL(u).pathname, cookie: r.headers()["cookie"] || "" });
    if (ACCOUNT_CODE.test(u)) vJs.push(new URL(u).pathname);
    if (/umami|instant\.page|cloudflareinsights/.test(u)) vThird.push(u);
  });
  await vpage.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fnOut.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fnOut.html }));
  await vpage.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await vpage.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
  await vpage.waitForTimeout(500);
  const view = () => vpage.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const rows = [...document.querySelectorAll("#u-bests tbody tr")].map((tr) => ({
      kind: tr.dataset.kind, key: tr.dataset.key,
      wpm: tr.querySelector('[data-col="wpm"]').textContent, acc: tr.querySelector('[data-col="acc"]').textContent,
      label: tr.querySelector("td:last-child .u-tag").textContent,
    }));
    return {
      handle: q("#u-handle").textContent,
      level: q('[data-u="level"]').textContent, xpRow: !!document.querySelector('[data-u="xp"]'),
      streak: q('[data-u="streak"]').textContent, achievements: !q(".u-honors__ach").hidden, figs: [...document.querySelectorAll("#u-figures > div:not([hidden])")].map((d) => d.id.slice(6)).join(), tileSpeed: q("#u-perf-speed .u-perf__value").textContent, order: [...document.querySelectorAll(".u-body > section")].filter((x) => !x.hidden).map((x) => x.querySelector("h2").textContent).join(), owner: !q("#u-owner").hidden, empty: q("#u-empty").hidden ? "" : q("#u-empty").textContent,
      into: q('[data-u="into"]').textContent,
      selfLabel: q('[data-u="self-label"]').textContent,
      badges: [...document.querySelectorAll("#u-badges [data-badge]")].map((li) => li.textContent),
      best: q('[data-u="best"]').textContent, bestVerified: !q('[data-u="best-verified"]').hidden,
      follow: (() => { const a = q("#u-follow-signin"); return { shown: !!a && a.offsetParent !== null, text: a && a.textContent.trim(), href: a && a.getAttribute("href"), button: !q("#u-follow").hidden }; })(),
      bars: document.querySelectorAll("#u-weeks .u-weeks__bar").length, barsOn: document.querySelectorAll("#u-weeks .u-weeks__bar:not([data-empty])").length,
      disc: q("#u-disc").textContent,
      discPic: { kind: q("#u-disc").dataset.pic || "", svg: !!q("#u-disc svg") },
      rows,
      cells: [...document.querySelectorAll("#u-activity .contrib__cell")].filter((c) => c.getAttribute("data-level") !== "0").map((c) => c.getAttribute("data-iso") + ":" + c.getAttribute("data-level")),
      sum: q("#u-activity-sum").textContent,
      text: document.body.innerText,
      title: document.title,
    };
  });
  let v = await view();
  chk(v.handle === `Marksman ${handle}`, "the rank and the codename", v.handle);
  chk(v.level === "13" && !v.xpRow && v.streak === "3" && !v.achievements, "level and streak, no XP row, and no count of achievements while they are off", `${v.level} ${v.xpRow} ${v.streak} ${v.achievements}`);
  /* Release 151: a profile that never chose shows the default picture,
     sent like a chosen one, where the handle's first letter used to be. */
  chk(v.discPic.kind === "mark" && v.discPic.svg, "the disc holds the default picture, a head, not the handle's letter (P4, release 151)", JSON.stringify(v.discPic) + " " + v.disc);
  chk(v.follow.shown && v.follow.text === "Sign in to add friends" && v.follow.href === "/you/account/" && !v.follow.button, "a visitor who is not signed in sees Sign in to add friends, a link to Sign in (P3; release 83)", JSON.stringify(v.follow));
  chk(v.figs === "best,streak" && v.order === "Standing,Activity" && !v.owner && !v.empty, "the head has the two figures there are, with no rating and no zero, then Standing and Activity, and nothing that is empty", JSON.stringify([v.figs, v.order, v.owner, v.empty]));
  chk(v.best === "88.50" && v.bestVerified, "Best speed is the verified run, with its check mark", `${v.best} ${v.bestVerified}`);
  chk(v.bars === 52 && v.barsOn >= 1 && v.barsOn <= 2, "the year is 52 weekly bars, and only the weeks with runs stand up (P2)", `${v.bars} ${v.barsOn}`);
  chk(v.into === "on QWERTY (US)" && v.tileSpeed === "61.20 wpm", "the layout the level is on, and the measured speed under Standing", `${v.into} ${v.tileSpeed}`);
  chk(/As recorded in the owner.s browser/.test(v.selfLabel) && /Level, measured speed, streak, and achievements are of this kind/.test(v.selfLabel), "and those four are said to be as recorded in the owner's browser, behind the information button", v.selfLabel);
  chk(v.badges.includes("Early adopter"), "the badge", v.badges.join(","));
  const row = (kind, key) => v.rows.find((r) => r.kind === kind && r.key === key);
  chk(row("verified", "time-60") && row("verified", "time-60").wpm === "88.50" && /Verified: replayed by the server/.test(row("verified", "time-60").label), "the verified 60-second run, labelled verified", JSON.stringify(row("verified", "time-60")));
  chk(row("self", "time:60") && row("self", "time:60").wpm === "81.25" && row("self", "time:60").acc === "97.4%" && /As recorded in the owner.s browser/.test(row("self", "time:60").label), "the browser's own 60-second best, labelled as recorded in the browser", JSON.stringify(row("self", "time:60")));
  chk(v.rows.findIndex((r) => r.key === "time-60") === v.rows.findIndex((r) => r.key === "time:60") - 1, "verified first, then the browser's own for the same test");
  chk(row("self", "time:15") && row("self", "words:50") && v.rows.length === 4, "every published best has a row, and nothing else does", v.rows.map((r) => r.kind + ":" + r.key).join(" "));
  chk(v.rows.filter((r) => r.kind === "self").every((r) => !/Verified/.test(r.label)) && v.rows.filter((r) => r.kind === "verified").every((r) => !/browser/.test(r.label)), "the two labels are never mixed up");
  chk(JSON.stringify(v.cells.sort()) === JSON.stringify([`${day(-2)}:4`, `${day(-1)}:1`, `${day(0)}:2`].sort()), "the calendar shades exactly the published days, by session count", v.cells.join(" "));
  chk(v.sum === "3 days, 10 runs", "and sums them", v.sum);
  chk(!v.text.includes(SECRET_NAME) && !/@example\.com/.test(v.text), "the page shows no profile name and no email");
  chk(vApi.length === 0, "the visitor's browser made NO request to the API: the profile came in the page", vApi.map((c) => c.path).join(" "));
  chk(vJs.length === 0, "and loaded no sync engine, publisher or Account card", vJs.join(" "));
  chk(vThird.length === 0, "and no analytics or third-party script (the address is somebody's handle)", vThird.join(" "));

  /* ---- F ---- */
  console.log("\n## F. The same page from a plain static host");
  /* The shell is fetched from the static server itself (the request is
     redirected to /u/, the address bar keeps /u/<handle>), not handed
     over with route.fulfill: Chrome treats a fulfilled document as
     coming from the public internet, and then refuses its request to a
     Worker on localhost as a public-to-loopback request. Production has
     no such question: the API is a public host. */
  await vpage.unroute(`${B}/u/${handle}`);
  await vpage.route(`${B}/u/${handle}`, (route) => route.continue({ url: `${B}/u/` }));
  vApi = [];
  await vpage.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await vpage.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
  await vpage.waitForTimeout(300);
  v = await view();
  chk(vApi.length === 1 && vApi[0].path === `/u/${handle}`, "without the Function, the page asks the API once, for this profile", vApi.map((c) => c.path).join(" "));
  chk(vApi.every((c) => !c.cookie), "with no cookie: a public read is not told who is asking");
  chk(v.level === "13" && !v.xpRow && v.rows.length === 4, "and paints the same profile", `${v.level} ${v.xpRow} ${v.rows.length}`);
  // A signed-in visitor: still nothing sent but the read.
  const signedPage = await ctx.newPage();
  const sApi = [];
  signedPage.on("request", (r) => { if (looksLikeApi(r.url())) sApi.push(r.method() + " " + new URL(r.url()).pathname); });
  signedPage.on("console", (m) => { if (m.type() === "error") errors.push("owner page: " + m.text()); });
  await signedPage.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: fnOut.html }));
  await signedPage.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await signedPage.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
  await signedPage.waitForTimeout(800);
  chk(!sApi.some((x) => /^(PUT|DELETE|POST) /.test(x)), "the owner reading their own page writes nothing", sApi.join(", "));
  await signedPage.close();

  /* ---- F2 ---- */
  console.log("\n## F2. Duel from a person's page (release 420; plans/duels-and-live-races.md, D8)");
  {
    /* A signed-in stand-in for the account service, as the open-duels gate
       has it: an unknown route is 404, never 401, which would sign the
       page out. The profile itself is the Function's output, so this page
       asks the service only what a signed-in visitor's page asks. */
    const ME = "SwiftWren204", NEWID = "d-417-new", OPEN = { code: "KQRT-2345", wpm: 87, words: 25 };
    const visitJ = async ({ width = 390, state = "friends", open = [OPEN], post = null }) => {
      const jctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
      const jp = await jctx.newPage();
      const out = { jctx, jp, asked: [], posts: [], errors: [] };
      jp.on("pageerror", (e) => out.errors.push(String(e)));
      await jp.route((u) => u.origin === apiUrl.origin && u.pathname !== `/u/${handle}`, async (route) => {
        const req = route.request();
        const u = new URL(req.url());
        out.asked.push(`${req.method()} ${u.pathname}`);
        const hdr = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true" };
        const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: hdr, body: JSON.stringify(body) });
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...hdr, "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
        if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (req.method() === "GET" && u.pathname === "/friends/state") return send(200, { states: { [handle]: state } });
        if (req.method() === "GET" && u.pathname === `/duels/open/by/${handle}`) return send(200, { duels: open });
        if (req.method() === "POST" && u.pathname === "/duels") {
          out.posts.push(JSON.parse(req.postData() || "{}"));
          return post ? send(post.status, post.body) : send(200, { id: NEWID, board: "words-25", seed: 5, endsAt: new Date(Date.now() + 864e5).toISOString() });
        }
        return send(404, { error: "not_found", message: "Not here." });
      });
      await jp.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fnOut.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fnOut.html }));
      await jp.addInitScript((me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} }, ME);
      await jp.goto(`${B}/u/${handle}`, { waitUntil: "load" });
      await jp.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
      await jp.waitForFunction(() => { const f = document.getElementById("u-follow"); return f && !f.hidden; }, null, { timeout: 15000 });
      await jp.waitForTimeout(500);
      return out;
    };
    const lookJ = (jp) => jp.evaluate(() => {
      const shown = (el) => !!el && !el.hidden && !el.closest("[hidden]") && el.getClientRects().length > 0;
      const box = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right) }; };
      const duel = document.getElementById("u-duel"), follow = document.getElementById("u-follow");
      const row = document.querySelector("#u-open-duel .glist__row");
      const scope = [...document.querySelectorAll(".u-head__acts, .u-head__note, #u-open-duel")];
      const inScope = scope.flatMap((r) => [r, ...r.querySelectorAll("*")]).filter(shown);
      return {
        duel: shown(duel) ? { text: duel.textContent.trim(), ...box(duel), cls: duel.className, icon: !!duel.querySelector("svg") } : null,
        follow: shown(follow) ? { text: follow.textContent.trim(), ...box(follow), state: follow.dataset.friendState } : null,
        row: row ? { label: row.children[0].textContent.trim(), value: row.children[1].textContent.trim(), href: row.getAttribute("href"), tag: row.tagName } : null,
        rows: document.querySelectorAll("#u-open-duel .glist__row").length,
        clipped: inScope.filter((e) => e.scrollWidth > e.clientWidth + 1 && !["inline", "contents"].includes(getComputedStyle(e).display) && getComputedStyle(e).overflowX !== "visible").map((e) => e.id || e.className),
        ellipsis: inScope.some((e) => getComputedStyle(e).textOverflow === "ellipsis"),
        tiny: inScope.filter((e) => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.id || e.className),
        acts: [...document.querySelectorAll(".u-head__acts > *")].filter(shown).map((e) => ({ id: e.id, ...box(e) })),
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        note: document.getElementById("u-follow-note").hidden ? "" : document.getElementById("u-follow-note").textContent,
      };
    });
    for (const width of [390, 320]) {
      const j = await visitJ({ width });
      const L = await lookJ(j.jp);
      chk(!!L.duel && L.duel.text === "Duel" && !L.duel.icon && /\bbtn\b/.test(L.duel.cls), `${width} px: a friend's page has Duel, the site's ordinary button, with no icon`, JSON.stringify(L.duel));
      chk(!!L.follow && L.follow.state === "friends" && !!L.duel && L.duel.x > L.follow.x && L.duel.y >= L.follow.y - 2 && L.duel.y <= L.follow.y + L.follow.h, `${width} px: Duel stands beside Friends, after it`, JSON.stringify([L.follow, L.duel]));
      chk(!!L.duel && L.duel.h >= 44 && !!L.follow && L.follow.h >= 44 && L.acts.every((b) => b.h >= 44), `${width} px: the header's buttons are 44 px tall or more`, JSON.stringify(L.acts));
      /* At 390 the buttons share one line; at 320, if they cannot, each wraps whole to the next line and none is cut. */
      const lines = new Set(L.acts.map((b) => b.y));
      chk(width === 390 ? lines.size === 1 : L.acts.every((b) => b.x >= 0 && b.r <= width), width === 390 ? "390 px: Friends, Duel, Share and More are on one line" : "320 px: each button is whole inside the page, wrapping to a second line when they cannot share one", JSON.stringify(L.acts));
      chk(L.clipped.length === 0 && !L.ellipsis && L.over <= 0, `${width} px: nothing in the header or the row is cut off, and nothing is off the page`, JSON.stringify({ c: L.clipped, e: L.ellipsis, o: L.over }));
      chk(L.tiny.length === 0, `${width} px: no text under 12 px there`, L.tiny.join(","));
      chk(!!L.row && L.row.label === "Open duel" && /* The site's own speed text: two places. */ /^87(\.00)? wpm · 25 words$/.test(L.row.value) && L.row.href === `/d/${OPEN.code}` && L.row.tag === "A" && L.rows === 1, `${width} px: a friend's open duel is one row, Open duel, 87 wpm · 25 words, the whole row a link to /d/<code>`, JSON.stringify(L.row));
      chk(j.asked.includes("GET /friends/state") && j.asked.includes(`GET /duels/open/by/${handle}`), `${width} px: the page asked where the two stand, and for their open duels`, j.asked.join(", "));
      if (width === 390) {
        await j.jp.click("#u-duel");
        await j.jp.waitForURL((u) => u.pathname === "/practice/" && u.searchParams.get("duel") === NEWID, { timeout: 15000 }).catch(() => {});
        chk(new URL(j.jp.url()).searchParams.get("duel") === NEWID && new URL(j.jp.url()).pathname === "/practice/", "one press on Duel goes to /practice/?duel=<id>", j.jp.url());
        chk(j.posts.length === 1 && JSON.stringify(j.posts[0]) === JSON.stringify({ to: handle }), "after one POST /duels with that handle and no board: a plain duel", JSON.stringify(j.posts));
      }
      chk(j.errors.length === 0, `${width} px: no page errors`, j.errors.join(" | "));
      await j.jctx.close();
    }
    /* What the service says no with is written in the page's status line. */
    for (const [post, say] of [
      [{ status: 409, body: { error: "open", message: "x" } }, `You already have a duel open with ${handle}.`],
      [{ status: 403, body: { error: "off", message: "x" } }, `${handle} has duels turned off.`],
      [{ status: 429, body: { error: "daily_limit", message: "x" } }, "You can send 20 a day. Try again tomorrow."],
    ]) {
      const j = await visitJ({ post });
      await j.jp.click("#u-duel");
      await j.jp.waitForFunction(() => { const n = document.getElementById("u-follow-note"); return !n.hidden && n.textContent; }, null, { timeout: 10000 }).catch(() => {});
      const L = await lookJ(j.jp);
      chk(L.note === say && new URL(j.jp.url()).pathname === `/u/${handle}`, `a duel the service refuses (${post.body.error}) says so in the status line and stays on the page`, `${L.note} | ${j.jp.url()}`);
      await j.jctx.close();
    }
    /* Not friends, or a request not answered: nothing can be sent, so no Duel. */
    for (const state of ["none", "asked", "asks_you"]) {
      const j = await visitJ({ state });
      const L = await lookJ(j.jp);
      chk(L.duel === null && !!L.follow, `with the state "${state}", the page shows no Duel button`, JSON.stringify(L.duel));
      chk(!!L.row && L.row.label === "Open duel" && L.row.href === `/d/${OPEN.code}`, `and its open duel still shows as a row, a link to /d/<code>`, JSON.stringify(L.row));
      await j.jctx.close();
    }
    {
      const j = await visitJ({ state: "none", open: [] });
      const L = await lookJ(j.jp);
      chk(L.row === null && L.duel === null, "a page whose owner has no listed open duel shows no row", JSON.stringify(L.row));
      await j.jctx.close();
    }
    {
      /* Signed out, the page asks the service nothing: no row, no button. */
      const sctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const sp = await sctx.newPage();
      const asked = [];
      sp.on("request", (r) => { if (looksLikeApi(r.url())) asked.push(new URL(r.url()).pathname); });
      await sp.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fnOut.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fnOut.html }));
      await sp.goto(`${B}/u/${handle}`, { waitUntil: "load" });
      await sp.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
      await sp.waitForTimeout(500);
      chk(await sp.evaluate(() => !document.getElementById("u-open-duel") && document.getElementById("u-duel").hidden), "signed out, there is no Duel and no open-duel row", "");
      chk(asked.length === 0, "and the page asks the account service nothing", asked.join(" "));
      await sctx.close();
    }
  }

  /* ---- G ---- */
  console.log("\n## G. Republished after a sync, only when it changed, from any page");
  await page.goto(B + "/stats/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  jsSeen = [];
  apiCalls = [];
  await page.goto(B + "/stats/", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  for (let i = 0; i < 80 && !jsSeen.includes("/assets/js/sync/publish.js"); i++) await page.waitForTimeout(100);
  chk(jsSeen.includes("/assets/js/sync/publish.js"), "with the switch on, the publisher runs on other pages too", jsSeen.join(" "));
  chk(!apiCalls.some((c) => c.method === "PUT"), "and sends nothing when nothing changed", apiCalls.map((c) => c.method + " " + c.path).join(", "));
  apiCalls = [];
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: [] } })));
  await page.waitForTimeout(2500);
  chk(!apiCalls.some((c) => c.method === "PUT"), "a sync cycle that changed nothing sends nothing", apiCalls.map((c) => c.method + " " + c.path).join(", "));
  // A run's worth of change, as a sync would leave it.
  await page.evaluate(([d]) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles"));
    ps[0].skill.tracks["qwerty|keyboard"].cur.x = 7500;
    ps[0].daily[d] = { ...(ps[0].daily[d] || {}), sessions: (ps[0].daily[d] ? ps[0].daily[d].sessions : 0) + 1 };
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  }, [day(0)]);
  apiCalls = [];
  const [rePut] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.evaluate(() => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: [] } }))),
  ]);
  chk(rePut.status() === 200, "a sync cycle after a change republishes", rePut.status());
  await sleep(1200);
  const after = await (await fetch(`${API}/u/${handle}`)).json();
  chk(after.summary.skill && after.summary.skill.xp === 7500 && after.summary.activity[day(0)] === 3, "and the public page has the new numbers", JSON.stringify(after.summary));
  chk(apiCalls.filter((c) => c.method === "PUT").length === 1, "with one request", apiCalls.filter((c) => c.method === "PUT").length);

  /* ---- G2 ---- */
  console.log("\n## G2. The parts the owner chooses (release 23)");
  await openSettings();
  await waitEnabled();
  await page.waitForSelector("#account-public-parts [data-page-only]:not([hidden])", { timeout: 10000 });
  await page.waitForFunction(() => document.querySelector('[data-pub-fav="layout"]').options.length > 1, null, { timeout: 10000 });
  const partsAt = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-pub-part]")].map((b) => [b.dataset.pubPart, b.checked])));
  const wantParts = { level: true, records: true, curve: false, ranks: false, service: true, keyboard: true, shelf: true, ...(QON ? { quarters: true } : {}), achievements: false, activity: true, library: false, favorites: false };
  chk(JSON.stringify(partsAt) === JSON.stringify(wantParts), "the parts as this profile chose them before every part started on: best runs and activity on, the rest off; Show my level and streak, Show my room, Show my keyboard, Show it on the shelf and Show my service points, which came later, start on", JSON.stringify(partsAt));
  const groups = await page.evaluate(() => [...document.querySelectorAll("#account-public-parts > section")].map((x) => `${x.querySelector("h2").textContent}: ${x.querySelectorAll('input[type="checkbox"]').length}`).join(", "));
  chk(groups === `Who you are: 2, How you type: 5, What you have: ${QON ? 4 : 3}, What you have done: 5`, "the switches are in four groups", groups);
  /* A part's switch is pressed by its row, which is its label. */
  const putNext = () => page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 15000 });
  await Promise.all([putNext(), page.click('label:has([data-pub-part="achievements"])')]);
  const firstAch = await page.evaluate(() => (document.querySelector('[data-pub-pin="0"] option:nth-child(2)') || {}).value || "");
  /* The pins and the favorites are rows that open a picker. */
  await page.click('[data-opens="page-pins"]');
  await Promise.all([putNext(), page.selectOption('[data-pub-pin="0"]', firstAch)]);
  await page.click("#page-pins [data-closes]");
  chk((await page.textContent("[data-pins-count]")) === "1", "the Pinned achievements row says how many are pinned");
  await Promise.all([putNext(), page.click('label:has([data-pub-part="favorites"])')]);
  await page.click('[data-opens="page-favs"]');
  await Promise.all([putNext(), page.selectOption('[data-pub-fav="layout"]', "dvorak")]);
  await page.click("#page-favs [data-closes]");
  chk((await page.textContent("[data-favs-count]")) === "1 chosen", "and the Favorites row how many are chosen");
  const [lastPut] = await Promise.all([putNext(), page.click('label:has([data-pub-part="activity"])')]);
  const sent = JSON.parse(lastPut.request().postData() || "{}").summary || {};
  chk(sent.show && sent.show.achievements && sent.show.favorites && !sent.show.activity && JSON.stringify(sent.activity) === "{}", "the summary says which parts show, and carries no activity once it is off", JSON.stringify(sent.show));
  chk(Array.isArray(sent.ach) && sent.ach.length === 3 && JSON.stringify(sent.pinned) === JSON.stringify([firstAch]) && sent.fav && sent.fav.layout === "dvorak", "the achievements by id, the pin and the favorite layout", JSON.stringify({ ach: sent.ach, pinned: sent.pinned, fav: sent.fav }));
  chk(!("library" in sent), "the library, still off, is not sent");
  if (!QON) chk(!("quarters" in sent), "with Your room put away, the room's part is not sent", JSON.stringify(sent.quarters));
  if (QON) chk(sent.quarters && sent.quarters.step === 1 && sent.quarters.kind === "field" && JSON.stringify(sent.quarters.places) === "{}" && sent.quarters.day === day(0), "your room, as ids and days: the tent, the field quarters, nothing placed, typed today", JSON.stringify(sent.quarters));
  await sleep(1200);
  const v2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const vp = await v2.newPage();
  const vRequests = [];
  vp.on("request", (r) => vRequests.push(r.url()));
  const fn2 = await runFunction(`/u/${handle}`);
  await vp.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fn2.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fn2.html }));
  await vp.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await vp.waitForSelector('[data-u-part="achievements"]:not([hidden]) .u-badge', { timeout: 15000 }).catch(() => {});
  await vp.waitForSelector("#u-trophy-list .u-badge__name", { state: "attached", timeout: 15000 }).catch(() => {});
  const seen = await vp.evaluate(() => ({
    parts: Object.fromEntries([...document.querySelectorAll("[data-u-part]")].map((s) => [s.dataset.uPart, !s.hidden])),
    pinned: [...document.querySelectorAll("#u-pinned .u-badge__name")].map((x) => x.textContent),
    badges: document.querySelectorAll("#u-ach .u-badge").length,
    fav: document.getElementById("u-fav").textContent,
    room: !!document.querySelector("#u-quarters-art svg.quarters-room__svg"),
    roomLabel: (document.querySelector("#u-quarters-art svg") || { getAttribute: () => "" }).getAttribute("aria-label"),
    step: (document.getElementById("u-quarters-step") || { textContent: "" }).textContent,
    trophyHead: (document.getElementById("u-trophies-h") || { textContent: "" }).textContent,
    achRow: document.querySelector('[data-u="ach-count"]').textContent,
    shelfHead: document.getElementById("u-shelf-h").textContent,
    roomPart: !!document.getElementById("u-quarters-h") || !!document.querySelector('[data-u-part="quarters"]'),
    trophies: [...document.querySelectorAll("#u-trophy-list .u-badge__name")].map((x) => x.textContent),
    trophiesShown: !(document.getElementById("u-trophies") || { hidden: true }).hidden,
    shelfShown: !document.getElementById("u-shelf").hidden,
  }));
  chk(JSON.stringify(Object.keys(seen.parts).filter((k) => seen.parts[k]).sort()) === (QON ? '["achievements","favorites","quarters","records","standing"]' : '["achievements","favorites","records","standing"]'), "a visitor sees exactly the parts chosen", JSON.stringify(seen.parts));
  /* Service points (release 323): this week's and all time's, as the
     account service counted them, shown only with Show my service
     points on and a figure from the service. */
  {
    const withService = (service, on) => fn2.html.replace(/(<script type="application\/json" id="gt-u-data">)([\s\S]*?)(<\/script>)/, (m, a, b, c) => {
      const d = JSON.parse(b);
      if (service) d.service = service; else delete d.service;
      d.summary = { ...d.summary, show: { ...(d.summary && d.summary.show), service: on } };
      return a + JSON.stringify(d).replace(/</g, "\\u003c") + c;
    });
    const look = async (service, on) => {
      const pg = await v2.newPage();
      await pg.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: withService(service, on) }));
      await pg.goto(`${B}/u/${handle}`, { waitUntil: "load" });
      await pg.waitForSelector("#u-card:not([hidden])", { timeout: 15000 }).catch(() => {});
      const out = await pg.evaluate(() => ({ shown: !document.getElementById("u-perf-service").hidden, week: document.querySelector("#u-perf-service .u-perf__value").textContent, all: document.querySelector("#u-perf-service .u-perf__line").textContent, wide: document.documentElement.scrollWidth > innerWidth }));
      await pg.close();
      return out;
    };
    const onSvc = await look({ week: 1840, all: 52300 }, true);
    chk(onSvc.shown && onSvc.week === "1,840" && onSvc.all === "52,300 points in all" && !onSvc.wide, "a visitor sees this week's and all time's service points with Show my service points on", JSON.stringify(onSvc));
    chk(!(await look({ week: 1840, all: 52300 }, false)).shown, "and none with it off, whatever the service sent");
    chk(!(await look(null, true)).shown, "and none from a service that sends none");
    chk(!(await look({ week: 0, all: 0 }, true)).shown, "and none for a person with no points yet: no zeros");
  }
  /* The rating in the head, and Standing's tiles (P2, plans/rating-and-
     competition.md; rearranged on December 22, 2026): the accuracy and
     the place the account service counted with the rating, beside the
     measured speed the browser published. Each is hidden when it has
     nothing. What makes the rating is in All standing. */
  {
    const rating = { season: "2026-12", points: 2180, runs: 40, place: 4, of: 52, placeText: "top 8%", acc: 97.8,
      kinds: [{ id: "quotes", name: "Quotes", runs: 25, points: 1400 }, { id: "words", name: "Word lists", runs: 1, points: 780 }],
      best: { points: 82.14, kind: "quotes", board: "time-60", wpm: 81.3, day: "2026-12-14" }, flag: { cc: "xx", place: 3, of: 11 } };
    const withRating = (rt, wpm) => fn2.html.replace(/(<script type="application\/json" id="gt-u-data">)([\s\S]*?)(<\/script>)/, (m, a, b, c) => {
      const d = JSON.parse(b);
      if (rt) d.rating = rt; else delete d.rating;
      d.summary = { ...d.summary, skill: { level: 13, xp: 7400, layout: "qwerty", input: "keyboard", ...(wpm ? { wpm } : {}) }, bests: { "time:60": { wpm: 81.3, acc: 97 } } };
      return a + JSON.stringify(d).replace(/</g, "\\u003c") + c;
    });
    const look = async (rt, wpm, width) => {
      const pg = await v2.newPage();
      await pg.setViewportSize({ width: width || 1280, height: 900 });
      await pg.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: withRating(rt, wpm) }));
      await pg.goto(`${B}/u/${handle}`, { waitUntil: "load" });
      await pg.waitForSelector("#u-card:not([hidden])", { timeout: 15000 }).catch(() => {});
      /* The best run's line waits for its board's name, a file of its own. */
      if (rt && rt.best) await pg.waitForFunction(() => !document.getElementById("u-best-run").hidden, null, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(300);
      const out = await pg.evaluate(() => {
        const tile = (id) => { const t = document.getElementById(id); return t.hidden ? null : { dt: t.querySelector("dt").textContent.trim(), icon: !!t.querySelector("dt svg"), value: t.querySelector(".u-perf__value").textContent, line: [...t.querySelectorAll(".u-perf__line")].filter((l) => !l.hidden).map((l) => l.textContent).join(" | ") }; };
        return {
          rating: document.getElementById("u-fig-rating").hidden ? null : [...document.getElementById("u-fig-rating").children].map((c) => c.textContent.trim()).join(" "),
          once: (document.body.textContent.match(/2,180/g) || []).length,
          bestRun: document.getElementById("u-best-run").hidden ? "" : document.getElementById("u-best-run").textContent,
          tiles: Object.fromEntries(["speed", "acc", "place"].map((k) => [k, tile("u-perf-" + k)])),
          kinds: [...document.querySelectorAll("#u-kinds .glist__row")].map((r) => r.textContent.replace(/\s+/g, " ").trim()),
          note: document.getElementById("u-kinds-part").hidden ? "" : document.getElementById("u-kinds-h").textContent,
          columns: new Set([...document.querySelectorAll(".u-perf__tile:not([hidden])")].map((t) => Math.round(t.getBoundingClientRect().left))).size,
          wide: document.documentElement.scrollWidth > innerWidth,
        };
      });
      await pg.close();
      return out;
    };
    const on = await look(rating, 62.4);
    chk(on.rating === "Rating 2,180 this season" && on.once === 1, "a visitor sees the rating in the head while the service sends one, and once on the page", JSON.stringify([on.rating, on.once]));
    chk(/^Best run: 82.1 points, .+, December 14$/.test(on.bestRun), "All standing holds its best run", on.bestRun);
    chk(on.tiles.speed && /^62\.4\d? wpm$/.test(on.tiles.speed.value) && on.tiles.speed.icon && on.tiles.speed.line === "On QWERTY (US)", "the Measured speed tile, with the layout it was measured on", JSON.stringify(on.tiles.speed));
    chk(on.tiles.acc && on.tiles.acc.value === "97.8%" && on.tiles.acc.line === "Over the 40 runs counted", "the Accuracy tile, over the runs counted", JSON.stringify(on.tiles.acc));
    chk(on.tiles.place && on.tiles.place.value === "Top 8%" && on.tiles.place.line === "4th of 52 this season | 3rd of 11 flying this flag" && !/country/i.test(JSON.stringify(on.tiles)), "the Place tile: a percent, the place beneath it, then the place among those flying the flag, and never the word country", JSON.stringify(on.tiles.place));
    chk(on.kinds.length === 2 && on.kinds[0] === "Quotes 25 runs counted 1,400" && on.kinds[1] === "Word lists 1 run counted 780", "What makes the rating: a row for each kind, in order", JSON.stringify(on.kinds));
    chk(on.note === "What makes the rating", "under a heading that says so", on.note);
    chk(!on.wide && on.columns === 2, "the tiles sit two by two on a wide page, with no sideways scroll", JSON.stringify({ columns: on.columns, wide: on.wide }));
    const narrow = await look(rating, 62.4, 390);
    chk(!narrow.wide && narrow.columns === 2, "and two by two at 390 px", JSON.stringify({ columns: narrow.columns, wide: narrow.wide }));
    const bare = await look({ season: "2026-12", points: 900, runs: 1, place: 2, of: 5, placeText: "2nd of 5", kinds: [] }, 0);
    chk(bare.rating === "Rating 900 this season" && bare.bestRun === "" && !bare.tiles.speed && !bare.tiles.acc && bare.tiles.place.value === "2nd of 5" && bare.tiles.place.line === "This season" && bare.kinds.length === 0, "with no best run, speed, accuracy or flag, those say nothing, and a place of 2nd of 5 says This season", JSON.stringify(bare));
    const none = await look(null, 62.4);
    chk(!none.rating && !none.tiles.acc && !none.tiles.place && none.tiles.speed && !none.note, "and with no rating sent, none of it, while the measured speed stays", JSON.stringify(none));
  }
  /* Your quarters (plans/quarters.md, Q2b): the profile has run, so its
     tent is up; the first trophy of the shelf is the pin, and the
     reading rows stay hidden with Show my reading off. */
  if (!QON) {
    /* Your room is put away (site.quarters.shown; December 20, 2026): the page has no room section and no trophy shelf, and the reading rows have a
       plain heading. The room's script is never asked for. */
    chk(!seen.room && !seen.roomPart && !seen.trophyHead && seen.shelfHead === "Reading", "with Your room put away a visitor sees no room and no trophy shelf", JSON.stringify({ room: seen.room, part: seen.roomPart, t: seen.trophyHead, s: seen.shelfHead }));
    chk(!vRequests.some((u) => /\/quarters\//.test(u)), "and the page never asks for the room's code", vRequests.filter((u) => /\/quarters\//.test(u)).join(", "));
  }
  if (QON) chk(seen.room && /room, the Tent\./.test(seen.roomLabel) && seen.step === "Tent" && seen.trophyHead === "Trophy shelf", "a visitor sees the room at its step, with its trophy shelf", JSON.stringify({ label: seen.roomLabel, step: seen.step, t: seen.trophyHead, s: seen.shelfHead }));
  /* The quarters on a profile are the flat picture, as on Your quarters (the owner, December 11, 2026): the room is one
     picture, an img with the words of what stands in it, nothing in it to focus; no canvas, no walking, no house, no turn
     buttons. */
  if (QON) {
    const room = await vp.evaluate(() => {
      const art = document.getElementById("u-quarters-art"), svg = art.querySelector("svg.quarters-room__svg");
      return {
        role: svg && svg.getAttribute("role"), label: svg && svg.getAttribute("aria-label"), canvas: art.querySelectorAll("canvas").length,
        focusable: art.querySelectorAll('button, a[href], input, select, textarea, [tabindex], [role="button"], [role="application"]').length,
        turns: document.querySelectorAll("[data-quarters-turn], [data-quarters-turn-box], [data-quarters-grid], .hgrid__hit").length,
      };
    });
    chk(room.role === "img" && room.label === seen.roomLabel && room.canvas === 0 && room.focusable === 0 && room.turns === 0, "a visitor sees the room as one picture, an img with the words of what stands in it, nothing in it to focus, no canvas and no turn buttons", JSON.stringify(room));
    /* ?iso=1 in the address changes nothing */
    const iv = await v2.newPage();
    await iv.route((u) => u.pathname === `/u/${handle}`, (route) => route.fulfill({ status: fn2.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fn2.html }));
    await iv.goto(`${B}/u/${handle}?iso=1`, { waitUntil: "load" });
    await iv.waitForSelector("#u-quarters-art svg.quarters-room__svg", { timeout: 15000 }).catch(() => {});
    const same = await iv.evaluate(() => { const svg = document.querySelector("#u-quarters-art svg.quarters-room__svg"); return { label: svg && svg.getAttribute("aria-label"), hs: !!document.querySelector("#u-quarters-art svg.hs") }; });
    chk(same.label === seen.roomLabel && !same.hs, "with ?iso=1 in the address the page is the same flat picture", JSON.stringify(same));
    await iv.close();
  }
  /* A profile with a pet and a desk keyboard: the room draws both, and its words name the pet and the keyboard. An arrangement
     the summary may still carry (an old copy) is ignored. */
  if (QON) {
    const m = /<script type="application\/json" id="gt-u-data">([\s\S]*?)<\/script>/.exec(fn2.html);
    const data = JSON.parse(m[1]);
    data.summary = { ...(data.summary || {}), show: { ...((data.summary || {}).show || {}), quarters: true, keyboard: true }, quarters: { kind: "field", step: 3, since: "2026-12-01", places: { pet: "animal-cat", keyboard: "keyboard-form-full" },
      layout: { v: 1, step: 3, things: [{ id: "hero-desk", room: "main", at: [3, 0], r: 0 }, { id: "animal-cat", room: "main", at: [1, 5], r: 0 }] } } };
    const html = fn2.html.replace(m[0], () => `<script type="application/json" id="gt-u-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`);
    const pv = await v2.newPage();
    await pv.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fn2.status, headers: { "content-type": "text/html; charset=utf-8" }, body: html }));
    await pv.goto(`${B}/u/${handle}`, { waitUntil: "load" });
    await pv.waitForFunction(() => { const s = document.querySelector("#u-quarters-art svg.quarters-room__svg"); return !!s && !!s.querySelector("[data-desk-keyboard]") && !!s.querySelector('[data-q-place="pet"]'); }, null, { timeout: 15000 }).catch(() => {});
    const got = await pv.evaluate(() => { const s = document.querySelector("#u-quarters-art svg.quarters-room__svg"); return { label: s ? s.getAttribute("aria-label") : "", pet: s ? s.querySelectorAll('[data-q-place="pet"]').length : 0, desk: s ? s.querySelectorAll("[data-desk-keyboard]").length : 0 }; });
    chk(got.pet > 0 && got.desk > 0 && / is (asleep|awake)\./.test(got.label) && /On the desk:/.test(got.label), "a profile with a pet and a desk keyboard: the room draws both, and its words name the pet and the keyboard", JSON.stringify(got));
    await pv.close();
  }
  /* S6: a verified best run shows its difficulty and length under its name, from the
     account service's own answer. A run with neither shows no line; one with a single
     character says "1 character". At 390 px the line wraps and is never cut off. */
  {
    const m = /<script type="application\/json" id="gt-u-data">([\s\S]*?)<\/script>/.exec(fn2.html);
    const data = JSON.parse(m[1]);
    const base = { period: "all", raw: 90, consistency: 90, ms: 60000, at: "2026-02-01T00:00:00.000Z", proof: null };
    data.verified = {
      "time-60": { ...base, wpm: 88.5, acc: 97.1, difficulty: 1.04, chars: 272 },
      "time-15": { ...base, wpm: 80, acc: 96, chars: 1 },
      "words-50": { ...base, wpm: 70, acc: 95 },
    };
    const html = fn2.html.replace(m[0], () => `<script type="application/json" id="gt-u-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`);
    const pv = await v2.newPage({ viewport: { width: 390, height: 800 } });
    await pv.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fn2.status, headers: { "content-type": "text/html; charset=utf-8" }, body: html }));
    await pv.goto(`${B}/u/${handle}`, { waitUntil: "load" });
    await pv.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
    await pv.click('[data-opens="u-all-standing"]');
    await pv.waitForSelector("#u-bests tr[data-key]", { timeout: 15000 });
    const facts = await pv.evaluate(() => {
      const out = {};
      for (const li of document.querySelectorAll('#u-bests tr[data-kind="verified"]')) {
        const f = li.querySelector(".u-bests__facts");
        const cs = f && getComputedStyle(f);
        out[li.dataset.key] = f ? { text: f.textContent, cut: f.scrollWidth > f.clientWidth + 1 || cs.textOverflow === "ellipsis" || cs.whiteSpace === "nowrap" || cs.overflow === "hidden", inside: f.getBoundingClientRect().right <= f.closest("td").getBoundingClientRect().right + 1 } : null;
      }
      return { out, wide: document.documentElement.scrollWidth > document.documentElement.clientWidth };
    });
    chk(facts.out["time-60"] && facts.out["time-60"].text === "Difficulty 1.04, 272 characters", "a best run's row says Difficulty 1.04, 272 characters under its name (S6)", JSON.stringify(facts.out["time-60"]));
    chk(facts.out["time-15"] && facts.out["time-15"].text === "1 character", "a run with a length and no difficulty shows only the length, singular for one", JSON.stringify(facts.out["time-15"]));
    chk(facts.out["words-50"] === null, "a run with neither shows no new line", JSON.stringify(facts.out["words-50"]));
    chk(Object.values(facts.out).every((f) => !f || (!f.cut && f.inside)) && !facts.wide, "at 390 px the line wraps inside its row and is not cut off", JSON.stringify(facts));
    await pv.close();
  }
  if (QON) chk(seen.trophiesShown && seen.trophies.length === 2 && seen.trophies[0] === seen.pinned[0], "the trophy shelf's first three, the pin first, with Show my achievements on", JSON.stringify(seen.trophies));
  chk(!seen.shelfShown && seen.achRow === "All 2 achievements", "no reading rows with Show my reading off, and one row for every achievement, with how many", JSON.stringify([seen.shelfShown, seen.achRow]));
  /* The sample profile holds "ten-sessions", which is no achievement of
     the site's: the page shows only ids it knows. */
  chk(seen.pinned.length === 1 && seen.badges === 2, "the pinned achievement on the page, and both real ones as badges in All achievements; an unknown id is left out", JSON.stringify(seen));
  chk(/Keyboard layout\s*Dvorak/.test(seen.fav), "the favorite layout, by its name", seen.fav);
  /* Release 253: the Art place on a public page. The piece up at the
     visit hangs in its frame inside, named in the room's label; a
     summary from an account service older than the Art place carries no
     art, and the room draws none, with no error. */
  if (QON) {
  const pubArt = await vp.evaluate(async () => {
    const R = await import("/assets/js/quarters/public-room.js");
    const A = await import("/assets/js/engine/quarters-art.js");
    const q = { step: 3, kind: "field", places: { art: { pieces: ["alps", "twilight"], frame: "frame-gilt", every: "never" } } };
    const clean = A.cleanArt(q.places.art), piece = A.pieceNow(clean, new Date());
    const withArt = R.publicRoom(q, { art: { piece, href: A.pieceThumb(piece), frame: clean.frame, label: `${A.pieceLabel(piece)}, in the gilt frame` } });
    const without = R.publicRoom({ step: 3, kind: "field", places: {} });
    const d = document.createElement("div"); d.innerHTML = withArt.svg;
    return { frame: (d.querySelector("[data-art-frame]") || { dataset: {} }).dataset.artFrame, piece: (d.querySelector("[data-art-piece]") || { dataset: {} }).dataset.artPiece, href: (d.querySelector("[data-art-piece]") || { getAttribute: () => "" }).getAttribute("href"), label: d.querySelector("svg").getAttribute("aria-label"), none: !/data-art-frame/.test(without.svg) };
  });
  chk(pubArt.frame === "frame-gilt" && pubArt.piece === "alps" && /\/assets\/img\/backgrounds\/thumbs\/alps-\d+\.webp$/.test(pubArt.href) && /On the wall: Panoramic View of the Alps, Les Dents du Midi, by Gustave Courbet, in the gilt frame\./.test(pubArt.label) && pubArt.none,
    "the public room hangs the piece up in its frame and names it; with no art in the summary, none", JSON.stringify(pubArt));
  }
  /* Release 234 (the owner, November 30, 2026: "let us make quarters
     larger and show outside with ability to go inside here"): the
     quarters across the column, outside first; Go inside and Go outside
     by the keyboard, the focus staying; the door goes in too; nothing to
     change; and no fade with less motion asked for. */
  if (QON) {
  const qview = (p) => p.evaluate(() => {
    const fig = document.querySelector(".u-quarters"), sec = fig.closest("section"), out = document.getElementById("u-quarters-out"), inn = document.getElementById("u-quarters-art"), t = document.getElementById("u-quarters-toggle");
    const vis = (e) => getComputedStyle(e).visibility === "visible";
    return { view: fig.dataset.view, fw: Math.round(fig.getBoundingClientRect().width), sw: Math.round(sec.getBoundingClientRect().width), sh: Math.round(fig.querySelector(".u-qstage").getBoundingClientRect().height), out: vis(out), inn: vis(inn), outLabel: (out.querySelector("svg") || { getAttribute: () => "" }).getAttribute("aria-label"), text: t.textContent, focus: document.activeElement === t, step: document.getElementById("u-quarters-step").textContent };
  });
  await vp.locator(".u-quarters").scrollIntoViewIfNeeded();
  const q1 = await qview(vp);
  chk(q1.fw >= q1.sw - 2 && q1.fw > 600 && Math.abs(q1.sh - q1.fw * 5 / 8) <= 2, "at 1280 px the quarters fill the column, 8 by 5", JSON.stringify(q1));
  chk(q1.view === "outside" && q1.out && !q1.inn && /room from outside: the Tent\./.test(q1.outLabel) && q1.text === "Go inside" && q1.step === "Tent", "they open on the outside, named, with Go inside and the caption", JSON.stringify(q1));
  await vp.locator("#u-quarters-toggle").focus();
  await vp.keyboard.press("Enter");
  await vp.waitForTimeout(600);
  const q2 = await qview(vp);
  chk(q2.view === "inside" && q2.inn && !q2.out && q2.text === "Go outside" && q2.focus, "Enter on Go inside shows the room, the button now Go outside, the focus kept", JSON.stringify(q2));
  await vp.keyboard.press("Space");
  await vp.waitForTimeout(600);
  const q3 = await qview(vp);
  chk(q3.view === "outside" && q3.out && !q3.inn && q3.text === "Go inside" && q3.focus, "Space on Go outside brings the outside back", JSON.stringify(q3));
  await vp.locator("[data-u-quarters-door]").click();
  await vp.waitForTimeout(600);
  chk((await qview(vp)).view === "inside", "pressing the door goes inside");
  const edit = await vp.evaluate(() => { const sec = document.querySelector(".u-quarters").closest("section"); return { buttons: [...sec.querySelectorAll("button, a, input, select, [tabindex]")].map((e) => e.id || e.className), spots: document.querySelectorAll(".qspot, [data-quarters-spots-toggle], [data-quarters-build], #quarters-sheet, #quarters-look").length }; });
  chk(JSON.stringify(edit.buttons) === '["u-quarters-toggle"]' && edit.spots === 0, "to look at only: one button, no spots, no sheets, no Build, and no Visit", JSON.stringify(edit));
  chk(await vp.evaluate(() => !document.getElementById("u-quarters-visit")), "and no Visit link: the walk to a person's quarters is gone");
  await vp.emulateMedia({ reducedMotion: "reduce" });
  await vp.locator("#u-quarters-toggle").click();
  /* The site's reduced-motion rule (reset.css) leaves every transition
     .01ms, which reads as 1e-05s: at once. The opacity is read a frame
     later, once that hundredth of a millisecond is over. */
  const still = await vp.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res({ dur: getComputedStyle(document.getElementById("u-quarters-out")).transitionDuration, op: getComputedStyle(document.getElementById("u-quarters-out")).opacity })))));
  chk(still.dur.split(",").every((d) => parseFloat(d) <= 0.00001) && still.op === "1", "with less motion asked for, the views swap at once", JSON.stringify(still));
  }
  await v2.close();

  /* ---- G3 ---- */
  console.log("\n## G3. The curve and the places (release 36), turned on here");
  const [curvePut] = await Promise.all([putNext(), page.click('label:has([data-pub-part="curve"])')]);
  const sentCurve = JSON.parse(curvePut.request().postData() || "{}").summary || {};
  chk(sentCurve.show && sentCurve.show.curve === true && sentCurve.curve && typeof sentCurve.curve === "object" && Object.values(sentCurve.curve).every((v) => typeof v === "number"), "the curve is sent once chosen, as numbers by length", JSON.stringify(sentCurve.curve));
  chk(!(sentCurve.show && sentCurve.show.ranks), "the places are still off");
  const [ranksPut] = await Promise.all([putNext(), page.click('label:has([data-pub-part="ranks"])')]);
  const sentRanks = JSON.parse(ranksPut.request().postData() || "{}").summary || {};
  chk(sentRanks.show && sentRanks.show.ranks === true && !("ranks" in sentRanks), "the places are a switch: the browser sends no places of its own", JSON.stringify(sentRanks.show));
  await sleep(1200);
  const withR = await (await fetch(`${API}/u/${handle}`)).json();
  chk(Array.isArray(withR.ranks) && withR.ranks.some((r) => r.board === "time-60" && r.rank >= 1 && r.total >= r.rank), "the API adds the places the server counts", JSON.stringify(withR.ranks));
  /* Release 36, the later part: the daily record starts with the switch
     and is written by the hourly sweep late in the UTC day, so a page
     just turned on has none yet, and its part stays hidden. */
  chk(withR.placesOver && ["week", "month"].includes(withR.placesOver.by) && Array.isArray(withR.placesOver.rows), "the API adds how the best place moved, from the daily record", JSON.stringify(withR.placesOver));
  const v3 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const vp3 = await v3.newPage();
  const fn3 = await runFunction(`/u/${handle}`);
  await vp3.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fn3.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fn3.html }));
  await vp3.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await vp3.waitForSelector('[data-u-part="ranks"]:not([hidden]) .glist__row', { timeout: 15000 }).catch(() => {});
  const seen3 = await vp3.evaluate(() => ({
    ranks: [...document.querySelectorAll("#u-ranks .glist__row")].map((r) => [...r.children].map((c) => c.textContent.trim()).join(" ")),
    curveShown: !document.querySelector('[data-u-part="curve"]').hidden,
    curveRows: document.querySelectorAll("#u-curve .glist__row").length,
    timeShown: !document.getElementById("u-ranks-time").closest("section").hidden,
    timeRows: document.querySelectorAll("#u-ranks-time .glist__row").length,
  }));
  chk(seen3.ranks.some((t) => /^60-second test (\d+(?:st|nd|rd|th))\/([\d,]+)\1 of \2$/.test(t)), "a visitor sees the place on this week's 60-second board, short (3rd/120) with the words (3rd of 120) for a screen reader", JSON.stringify(seen3.ranks));
  chk(seen3.curveShown === (seen3.curveRows > 0), "the curve shows only with a length to show", JSON.stringify(seen3));
  chk(seen3.timeShown === (seen3.timeRows > 0), "the best place over time shows only with a record to show", JSON.stringify(seen3));
  if (QON) {
  const ph = await vp3.evaluate(() => { const fig = document.querySelector(".u-quarters"), sec = fig.closest("section"); return { fw: Math.round(fig.getBoundingClientRect().width), sw: Math.round(sec.getBoundingClientRect().width), view: fig.dataset.view, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  chk(ph.fw >= ph.sw - 2 && ph.view === "outside" && ph.over <= 0, "at 390 px the quarters take the full width, outside first, with nothing off the page", JSON.stringify(ph));
  }
  await v3.close();

  /* ---- G4 ---- */
  console.log("\n## G4. Season honors (release 270), with a switch the server reads");
  /* Two places, written straight into the local D1 as the hourly sweep
     would at a season's close (lb/honors.ts; its Worker tests hold the
     close itself). */
  const insH = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
    `INSERT INTO season_honors (season, board, place, user_id, wpm, at) VALUES ('2026-Q4', 'time-60', 1, '${userId}', 88.5, '2026-10-01T00:00:00.000Z'), ('2026-Q4', 'daily', 3, '${userId}', 70, '2026-11-02T00:00:00.000Z')`]);
  chk(insH.status === 0, "two season honors are in the local database", (insH.stderr || "").slice(-200));
  await sleep(300);
  const withH = await (await fetch(`${API}/u/${handle}`)).json();
  chk(Array.isArray(withH.honors) && withH.honors.length === 2 && withH.honorsTotal === 2 && withH.honors.every((h) => Object.keys(h).sort().join() === "board,place,season,wpm"),
    "the API adds the honors, Show my season honors being on from the start", JSON.stringify(withH.honors));
  const honorsSeen = async () => {
    const c4 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p4 = await c4.newPage();
    const fn4 = await runFunction(`/u/${handle}`);
    await p4.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: fn4.status, headers: { "content-type": "text/html; charset=utf-8" }, body: fn4.html }));
    await p4.goto(`${B}/u/${handle}`, { waitUntil: "load" });
    await p4.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
    await p4.waitForTimeout(800);
    const out = await p4.evaluate(() => ({
      shown: !document.getElementById("u-honors-part").hidden,
      titles: [...document.querySelectorAll("#u-honors .u-honor__title")].map((t) => t.textContent),
      marks: document.querySelectorAll("#u-honors .u-honor__mark svg").length,
      cut: [...document.querySelectorAll("#u-honors .u-honor__title")].some((t) => t.scrollWidth > t.clientWidth + 1 || getComputedStyle(t).textOverflow === "ellipsis"),
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    await c4.close();
    return out;
  };
  let h4 = await honorsSeen();
  chk(h4.shown && h4.titles.join(" | ") === "60-second test, fall 2026, 1st | Daily 50 words, fall 2026, 3rd" && h4.marks === 2,
    "a visitor sees each honor as its badge and its title, the first place first", JSON.stringify(h4));
  chk(!h4.cut && h4.over <= 0, "at 390 px no title is cut, and nothing is off the page", JSON.stringify(h4));
  await openSettings();
  await page.waitForFunction(() => { const i = document.getElementById("account-honors-toggle"); return i && !i.disabled; }, null, { timeout: 15000 });
  chk(await page.evaluate(() => document.getElementById("account-honors-toggle").checked && !document.getElementById("account-honors").hidden), "Your public page has Show my season honors, on");
  const [offH] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/honors/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.click("label:has(#account-honors-toggle)"),
  ]);
  chk(offH.status() === 200 && (await offH.json()).on === false, "turned off: one PUT /honors/public", offH.status());
  const noH = await (await fetch(`${API}/u/${handle}`)).json();
  chk(!("honors" in noH) && !("honorsTotal" in noH), "the service sends no honors while it is off", JSON.stringify(Object.keys(noH)));
  h4 = await honorsSeen();
  chk(!h4.shown && !h4.titles.length, "and the profile shows none", JSON.stringify(h4));
  await openSettings();
  await page.waitForFunction(() => { const i = document.getElementById("account-honors-toggle"); return i && !i.disabled; }, null, { timeout: 15000 });
  chk(await page.evaluate(() => !document.getElementById("account-honors-toggle").checked), "a fresh visit shows it off");
  const [onH] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/honors/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.click("label:has(#account-honors-toggle)"),
  ]);
  chk(onH.status() === 200 && (await onH.json()).on === true && (await (await fetch(`${API}/u/${handle}`)).json()).honors.length === 2, "turned on again, the honors are back");

  /* ---- G5 ---- */
  console.log("\n## G5. The build on the page, and Play (release K7)");
  /* The owner has made a build, owns one of its two parts, and a made-up id
     rides in the list. Show my keyboard is on from the start. */
  const BUILD = { id: "b1", name: "Evening", parts: ["keyboard-caps-olive", "keyboard-form-75", "keyboard-case-walnut", "keyboard-nothing"], settings: { feel: "tactile", light: { mode: "press" }, legend: { size: "large" } } };
  await page.goto(B + "/stats/", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  await page.evaluate(([b]) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles"));
    ps[0].preferences = { ...(ps[0].preferences || {}), keyboard: { active: b.id, builds: [b] } };
    ps[0].depot = { ...(ps[0].depot || {}), bought: { ...((ps[0].depot || {}).bought || {}), "keyboard-caps-olive": { at: "2026-11-01T00:00:00.000Z" }, "keyboard-form-75": { at: "2026-11-01T00:00:00.000Z" } } };
    ps[0].boardTime = { "keyboard-form-75": { ms: 51.5 * 3600000 } };
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  }, [BUILD]);
  /* The account holds the two, as it does once they are bought: its first
     count went with an earlier sync (social/hand-over.js). */
  const insParts = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
    ["keyboard-caps-olive", "keyboard-form-75"].map((id) => `INSERT OR IGNORE INTO trade_holdings (user_id, item, serial, got_at, how) VALUES ('${userId}', '${id}', NULL, '2026-11-01T00:00:00.000Z', 'buy')`).join("; ")]);
  chk(insParts.status === 0, "the account holds the build's two parts", (insParts.stderr || "").slice(-200));
  const [buildPut] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.evaluate(() => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: [] } }))),
  ]);
  chk(buildPut.status() === 200, "a build made after the page was published republishes it", buildPut.status());
  await sleep(800);
  const withB = await (await fetch(`${API}/u/${handle}`)).json();
  const wantBuild = { name: "Evening", settings: { feel: "tactile", light: { mode: "press" }, legend: { size: "large" } }, parts: ["keyboard-caps-olive", "keyboard-form-75"], mark: 50 };
  const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
  chk(canon(withB.summary.build) === canon(wantBuild), "the public summary carries the active build: its name, its choices, and its board and the parts it wears that the owner owns", JSON.stringify(withB.summary.build));
  chk(JSON.stringify(withB.summary.build).length < 1024, "well under 1 KB", JSON.stringify(withB.summary.build).length);

  /* A visitor, with the verified run given a proof, and the proof answered
     here: a small typed run, "hello", a backspace and an "o". */
  const codec = await import(pathToFileURL(join(ROOT, "src/assets/js/share/codec.js")).href);
  const run = [["h", 0], ["e", 120], ["l", 110], ["l", 100], ["o", 90], ["\u0001", 80], ["o", 100], ["\u0004", 50]];
  const log = codec.toBase64Url(codec.encodeLog(run));
  const fnB = await runFunction(`/u/${handle}`);
  const patched = fnB.html.replace(/(<script type="application\/json" id="gt-u-data">)([\s\S]*?)(<\/script>)/, (m, a, json, c) => {
    const d = JSON.parse(json);
    d.verified["time-60"].proof = `/lb/time-60/proof/${handle}?period=all`;
    return a + JSON.stringify(d).replace(/</g, "\\u003c") + c;
  });
  chk(patched !== fnB.html, "the page carries the profile for the visitor to read", "");
  /* The keyboard is drawn when it comes near the screen, so go to it as a reader does. */
  const toKeyboard = async (pg) => { await pg.waitForSelector("#u-build:not([hidden])", { timeout: 15000 }); await pg.evaluate(() => document.getElementById("u-build").scrollIntoView({ block: "center" })); };
  const kctx = await browser.newContext({ serviceWorkers: "block" });
  const kp = await kctx.newPage();
  const kErrors = [], kApi = [], kJs = [];
  kp.on("pageerror", (e) => kErrors.push(String(e)));
  kp.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) kErrors.push("console: " + m.text()); });
  kp.on("request", (r) => { const u = r.url(); if (looksLikeApi(u)) kApi.push(new URL(u).pathname); if (/keyboards\/showcase\.js/.test(u)) kJs.push(u); });
  await kp.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: patched }));
  await kp.route(/\/lb\/time-60\/proof\//, (route) => {
    const cors = { "access-control-allow-origin": B, "access-control-allow-credentials": "true", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, OPTIONS" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    return route.fulfill({ status: 200, headers: { "content-type": "application/json", ...cors }, body: JSON.stringify({ board: "time-60", period: "all", handle, log, wpm: 88.5 }) });
  });
  await kp.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await kp.waitForSelector("#u-card:not([hidden])", { timeout: 15000 });
  await toKeyboard(kp);
  await kp.waitForSelector("#tt-live-keyboard-svg .live-kb__key", { timeout: 15000 });
  const built = await kp.evaluate(() => {
    const host = document.getElementById("tt-live-keyboard");
    const sec = document.getElementById("u-build");
    return {
      shown: !sec.hidden, heading: document.getElementById("u-build-h").textContent, name: document.getElementById("u-build-name").textContent, what: document.getElementById("u-build-what").textContent, sections: [...document.querySelectorAll('[data-u-part="keyboard"]')].filter((x) => !x.hidden).length,
      keys: document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length, feel: host.dataset.feel, legend: host.dataset.legendSize, skin: host.getAttribute("data-skin") || "",
      still: host.hasAttribute("data-still"), light: host.dataset.light,
      label: document.getElementById("u-build-fig").getAttribute("aria-label"),
      hear: !!document.getElementById("u-build-hear") && document.getElementById("u-build-hear").offsetParent !== null,
      play: document.getElementById("u-build-play-row").hidden === false, soundOn: document.getElementById("u-build-sound").checked,
      typedHidden: document.getElementById("u-build-typed").hidden,
    };
  });
  chk(built.shown && built.heading === "Keyboard" && built.sections === 1 && built.name === "Evening" && built.what === "75 percent board, olive and sand keycaps, typed on for over 50 hours." && built.label.includes("typed on for over 50 hours"), "the keyboard is one section, with the build's name, what it is made of, and the mark it has earned", JSON.stringify(built));
  chk(built.keys > 40 && built.feel === "tactile" && built.legend === "large" && /olive/.test(built.skin) && built.light === "press", "drawn as the owner built it: the keys, the feel, big legends, the olive caps they own and the light they chose", JSON.stringify(seen));
  chk(built.still, "in a still frame, until Play");
  /* The colors, the flag and the figures as drawn (the profile's repairs, December 22, 2026). The page once lacked
     the live keyboard's stylesheet, and every key was solid black with nothing here to see it. */
  {
    const flagged = patched.replace(/(<script type="application\/json" id="gt-u-data">)([\s\S]*?)(<\/script>)/, (m, a, json, c) => a + JSON.stringify({ ...JSON.parse(json), flagCc: "fr", pic: "m:head:grin:teal" }).replace(/</g, "\\u003c") + c);
    const look = async (theme, width, olive) => {
      const cx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
      await cx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
      const pg = await cx.newPage();
      const body = olive ? flagged : flagged.replace('"parts":["keyboard-caps-olive"]', '"parts":[]');
      await pg.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body }));
      await pg.goto(`${B}/u/${handle}`, { waitUntil: "load" });
      await toKeyboard(pg);
      await pg.waitForSelector("#tt-live-keyboard-svg .live-kb__key", { timeout: 15000 });
      await pg.waitForSelector("#u-disc .disc__pole svg", { timeout: 5000 }).catch(() => {});
      /* Where the picture is a character the whole body stands in its place and carries the flag (social/body-stand.js). */
      await pg.waitForSelector('[data-u-body] [data-gear^="flag-"]', { timeout: 5000 }).catch(() => {});
      await pg.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await pg.waitForTimeout(400);
      const r = await pg.evaluate(() => {
        const lum = (c) => { const v = (c.match(/[\d.]+/g) || []).slice(0, 3).map((x) => { const y = Number(x) / 255; return y <= 0.04045 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const keys = [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key")].map((k) => [k.querySelector(".live-kb__cap"), k.querySelector(".live-kb__lbl")]).filter(([c, l]) => c && l && l.textContent.trim());
        const worst = Math.min(...keys.map(([c, l]) => ratio(getComputedStyle(c).fill, getComputedStyle(l).fill)));
        const pole = document.querySelector("#u-disc .disc__pole"), best = document.querySelector('[data-u="best"]');
        const range = document.createRange(); range.selectNodeContents(best);
        const tile = best.closest(".ap-tile").getBoundingClientRect(), num = range.getBoundingClientRect();
        const dlg = document.getElementById("u-all-standing"); dlg.showModal();
        const over = [dlg, ...dlg.querySelectorAll(".dialog__body")].map((e) => e.scrollWidth - e.clientWidth);
        const cut = [...dlg.querySelectorAll("th, td")].filter((c) => c.getClientRects().length && c.getBoundingClientRect().right > dlg.getBoundingClientRect().right + 0.5).length;
        return { keys: keys.length, worst: Math.round(worst * 10) / 10, cap: getComputedStyle(keys[0][0]).fill, clip: getComputedStyle(document.getElementById("u-disc")).overflowX, pole: (!!pole && pole.getBoundingClientRect().width > 10) || [...document.querySelectorAll('[data-u-body] [data-gear^="flag-"]')].some((f) => f.getBoundingClientRect().width > 4), lines: range.getClientRects().length, best: best.textContent, inTile: num.right <= tile.right - 8, tints: document.documentElement.hasAttribute("data-finger-colors"), over: Math.max(...over), cut };
      });
      await cx.close();
      return r;
    };
    const looks = await Promise.all([["light", 390, true], ["dark", 390, false], ["light", 1440, false], ["dark", 1440, true]].map(async (a) => [a, await look(...a)]));
    for (const [[theme, width, olive], r] of looks) {
      const where = `${theme}, ${width} px`;
      chk(r.keys > 40 && r.worst >= 3 && (!olive || r.cap !== "rgb(0, 0, 0)"), `${where}: every key's legend stands out from its cap (3 to 1 or more), ${olive ? "in the olive caps" : "in the plain caps"}`, JSON.stringify(r));
      chk(r.pole && r.clip === "visible", `${where}: the flag flies on its pole beside the picture, not clipped to the circle, or in the hand of the body that stands in the picture's place`, JSON.stringify(r));
      chk(r.lines === 1 && r.inTile, `${where}: Best speed is on one line, inside its tile`, JSON.stringify(r));
      chk(!r.tints, `${where}: the reader's own finger colors stay off somebody else's keyboard`);
      chk(r.over <= 0 && r.cut === 0, `${where}: All standing fits its sheet, with no column cut off`, JSON.stringify(r));
    }
  }
  chk(/Evening/.test(built.label) && /tactile/.test(built.label), "a screen reader is told which keyboard it is", built.label);
  chk(built.hear && built.play && !built.soundOn && built.typedHidden, "Hear it, Play and Sound with Play (off) are there, and nothing plays by itself", JSON.stringify(seen));
  chk(kJs.length === 1, "the drawing's code was fetched once, when the part came on screen", kJs.length);
  chk(!kApi.some((p) => /\/lb\//.test(p)), "and the replay was not asked for until Play is pressed", kApi.join(" "));
  await kp.evaluate(() => {
    window.__marks = new Set();
    new MutationObserver((ms) => { for (const m of ms) { const c = m.target.classList; if (c && (c.contains("is-pressed") || c.contains("is-down"))) window.__marks.add(m.target.dataset.key); } })
      .observe(document.getElementById("tt-live-keyboard-svg"), { attributes: true, attributeFilter: ["class"], subtree: true });
  });
  await kp.click("#u-build-play");
  await kp.waitForFunction(() => /^(Done\.|The replay could not)/.test(document.getElementById("u-build-status").textContent), null, { timeout: 15000 });
  const played = await kp.evaluate(() => ({ status: document.getElementById("u-build-status").textContent, typed: document.getElementById("u-build-typed").textContent, marks: [...window.__marks].sort().join(""), pressed: document.getElementById("u-build-play").getAttribute("aria-pressed"), name: document.getElementById("u-build-play-name").textContent, still: document.getElementById("tt-live-keyboard").hasAttribute("data-still") }));
  chk(played.typed === "hello", "Play types the run out: h e l l o, a backspace, o", JSON.stringify(played));
  chk(["h", "e", "l", "o"].every((k) => played.marks.includes(k)), "and presses its keys on the drawing, with their lights", played.marks);
  chk(played.pressed === "false" && played.name === "Play their best run" && played.still, "then it is Play again, and the keyboard is still", JSON.stringify(played));
  chk(kApi.filter((p) => /\/lb\//.test(p)).length === 1, "one request for the replay, made by the press", kApi.join(" "));
  chk(kErrors.length === 0, "no console errors", kErrors.join(" | "));
  await kctx.close();

  /* The seeded run has no proof: no Play, and nothing about it. */
  const kctx2 = await browser.newContext({ serviceWorkers: "block" });
  const kp2 = await kctx2.newPage();
  await kp2.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: fnB.html }));
  await kp2.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await toKeyboard(kp2);
  await kp2.waitForSelector("#tt-live-keyboard-svg .live-kb__key", { timeout: 15000 });
  const noRun = await kp2.evaluate(() => ({ shown: !document.getElementById("u-build").hidden, play: !document.getElementById("u-build-play-row").hidden, sound: !document.getElementById("u-build-sound-row").hidden, hear: !document.getElementById("u-build-hear").closest("li").hidden }));
  chk(noRun.shown && !noRun.play && !noRun.sound && noRun.hear, "with no replay kept, the build shows and there is no Play and no sound switch", JSON.stringify(noRun));
  await kctx2.close();

  /* Show my keyboard off takes the build off the page. */
  await page.evaluate(() => { const ps = JSON.parse(localStorage.getItem("tt:profiles")); ps[0].preferences = { ...(ps[0].preferences || {}), publicShow: { ...((ps[0].preferences || {}).publicShow || {}), keyboard: false } }; localStorage.setItem("tt:profiles", JSON.stringify(ps)); });
  const [offPut] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.evaluate(() => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: [] } }))),
  ]);
  await sleep(800);
  const offB = await (await fetch(`${API}/u/${handle}`)).json();
  chk(offPut.status() === 200 && offB.summary.build === undefined && offB.summary.keyboard === undefined, "with Show my keyboard off, the build is not sent and not served", JSON.stringify(offB.summary.build));
  await page.evaluate(() => { const ps = JSON.parse(localStorage.getItem("tt:profiles")); delete ps[0].preferences.publicShow.keyboard; delete ps[0].preferences.keyboard; localStorage.setItem("tt:profiles", JSON.stringify(ps)); });

  /* ---- G6 ---- */
  console.log("\n## G6. The picture as it is dressed (December 22, 2026)");
  {
    const d = JSON.parse((/<script type="application\/json" id="gt-u-data">([\s\S]*?)<\/script>/.exec(fnB.html) || [])[1] || "{}");
    const page6 = fnB.html.replace(/(<script type="application\/json" id="gt-u-data">)([\s\S]*?)(<\/script>)/, (m, a, json, c) => a + JSON.stringify({ ...d, pic: "m:head:grin:teal", worn: ["head-cap", "face-round", "cursor-pencil", "<b>"] }).replace(/</g, "\\u003c") + c);
    const c6 = await browser.newContext({ serviceWorkers: "block" });
    const p6 = await c6.newPage();
    await p6.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: page6 }));
    await p6.goto(`${B}/u/${handle}`, { waitUntil: "load" });
    await p6.waitForSelector("#u-disc [data-gear]", { timeout: 15000 }).catch(() => {});
    const gear = await p6.evaluate(() => [...document.querySelectorAll("#u-disc [data-gear]")].map((g) => g.dataset.gear).sort().join());
    chk(gear === "face-round,head-cap", "a visitor sees the person's picture in what the service says it wears, and nothing else", gear);
    /* The Wearing list: the same things by name, each opening the sheet to read, with the way to the Shop and Trades. */
    const list = await p6.evaluate(() => [...document.querySelectorAll("#u-wearing:not([hidden]) li")].map((li) => [li.querySelector(".glist__label").textContent, li.querySelector(".glist__value").textContent, Math.round(li.getBoundingClientRect().height) >= 44]));
    chk(list.length === 2 && list.every((r) => r[0] && /^(Standard|Rare|Unique)$/.test(r[1]) && r[2]), "Wearing lists the same two things, each with its name and grade", JSON.stringify(list));
    await p6.click('#u-wearing [data-thing="head-cap"]');
    await p6.waitForSelector("#item-sheet[open] .item-sheet__pic svg", { timeout: 15000 }).catch(() => {});
    const sheet = await p6.evaluate(() => { const d = document.getElementById("item-sheet"); return { open: d.open, name: d.querySelector("#item-sheet-title").textContent, art: !!d.querySelector(".item-sheet__pic svg"), rows: [...d.querySelectorAll(".item-sheet__rows a")].map((x) => `${x.textContent} ${x.getAttribute("href")}`), acts: d.querySelectorAll("[data-act]").length, price: !d.querySelector("[data-item-price]").hidden }; });
    chk(sheet.open && sheet.name === list[0][0] && sheet.art && sheet.rows.join() === "Shop /you/shop/#item-head-cap,Trades /you/trades/" && !sheet.acts && !sheet.price, "a thing opens its sheet to read: the thing, its grade, and rows to the Shop and Trades", JSON.stringify(sheet));
    await p6.keyboard.press("Escape");
    chk(await p6.evaluate(() => document.activeElement.dataset.thing === "head-cap"), "and Escape gives the focus back to its row");
    await p6.unroute(`${B}/u/${handle}`);
    const many = ["head-cap", "face-round", "neck-tags", "back-strap-olive", "frame-rope", "band-woodland"];
    for (const [worn, want] of [[many, "4 of 6 and All 6"], [many.slice(0, 5), "5"], [[], ""]]) {
      await p6.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: page6.replace(/"worn":\[[^\]]*\]/, `"worn":${JSON.stringify(worn)}`) }));
      await p6.reload({ waitUntil: "load" });
      await p6.waitForSelector("#u-card:not([hidden])");
      if (worn.length) await p6.waitForSelector("#u-wearing:not([hidden])", { timeout: 15000 }).catch(() => {});
      const got = await p6.evaluate(() => { const s = document.getElementById("u-wearing"); if (s.hidden) return ""; const all = s.querySelector("[data-wearing-all]"), rows = [...s.querySelectorAll("[data-thing]")], seen = rows.filter((r) => r.offsetParent).length; return all ? `${seen} of ${rows.length} and ${all.textContent.trim()}` : String(seen); });
      chk(got === want, worn.length ? `${worn.length} things worn: ${want}` : "nothing worn, or the switch off: no Wearing section", got);
      if (/All/.test(want)) {
        await p6.click("[data-wearing-all]");
        chk(await p6.evaluate(() => [...document.querySelectorAll("#u-wearing [data-thing]")].every((r) => r.offsetParent) && document.activeElement === document.querySelectorAll("#u-wearing [data-thing]")[4]), "All 6 shows the rest in place, with the focus on the first of them");
      }
      await p6.unroute(`${B}/u/${handle}`);
    }
    await c6.close();
  }

  /* ---- H ---- */
  console.log("\n## H. Turning it off");
  await openSettings();
  await waitEnabled();
  await page.waitForTimeout(500);
  chk((await pubState()).checked, "on a fresh visit the card reads the switch from the server: on");
  const [delRes] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "DELETE", { timeout: 15000 }),
    page.click("label:has(#account-public-toggle)"),
  ]);
  chk(delRes.status() === 200, "one DELETE /me/public", delRes.status());
  await page.waitForTimeout(400);
  st = await pubState();
  chk(!st.checked && !st.linkShown, "the switch is off and the link is gone");
  const gone = await fetch(`${API}/u/${handle}`);
  await gone.text();
  chk(gone.status === 404, "GET /u/<handle> is a 404 at once", gone.status);
  const fnGone = await runFunction(`/u/${handle}`);
  chk(fnGone.status === 404 && titleOf(fnGone.html) === "No such profile on GuerillaType", "the page answers 404, and says there is no such profile", `${fnGone.status} ${titleOf(fnGone.html)}`);
  /* A profile its owner turned off stays out of search (the rule that
     everything showing a person can be turned off; the owner opened found
     profiles to search engines on December 16, 2026): its answer is
     noindex, it is never in the sitemap or IndexNow's list (a profile is
     made at run time, never built), and the privacy page says how. */
  chk(/noindex/.test(fnGone.headers.get("x-robots-tag") || ""), "a profile turned off is noindex", fnGone.headers.get("x-robots-tag"));
  {
    const sm = readFileSync(join(ROOT, "_site", "sitemap.xml"), "utf8");
    const list = existsSync(join(ROOT, "_site", "indexnow", "pages.json")) ? readFileSync(join(ROOT, "_site", "indexnow", "pages.json"), "utf8") : "";
    chk(!/\/u\/[^"<\s]+/.test(sm) && !/"\/u\/[^"]+"/.test(list), "no profile is in the sitemap or IndexNow's list");
    const priv = readFileSync(join(ROOT, "src", "privacy.md"), "utf8");
    chk(/search engines may list it/.test(priv) && /Turn it off under You → Your public page/.test(priv), "the privacy page says search engines may list it, and how to turn it off");
  }
  await vpage.unroute(`${B}/u/${handle}`);
  await vpage.route(`${B}/u/${handle}`, (route) => route.fulfill({ status: 404, headers: { "content-type": "text/html; charset=utf-8" }, body: fnGone.html }));
  await vpage.goto(`${B}/u/${handle}`, { waitUntil: "load" });
  await vpage.waitForSelector("#u-missing:not([hidden])", { timeout: 15000 });
  chk(await vpage.evaluate(() => document.getElementById("u-card").hidden && !document.body.innerText.includes("1,234")), "the visitor sees no numbers");
  jsSeen = [];
  apiCalls = [];
  await page.goto(B + "/stats/", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  chk(!jsSeen.includes("/assets/js/sync/publish.js"), "the publisher is no longer loaded", jsSeen.join(" "));

  /* ---- I ---- */
  console.log("\n## I. A new handle moves the page");
  await openSettings();
  await waitEnabled();
  await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/me/public` && r.request().method() === "PUT", { timeout: 15000 }),
    page.click("label:has(#account-public-toggle)"),
  ]);
  chk((await statusOf(`${API}/u/${handle}`)) === 200, "turned on again, the page is back");
  /* New handle is on Account; the link is on Your public page. */
  await page.goto(B + "/you/account/", { waitUntil: "load" });
  await page.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await page.click("#account-reroll");
  await page.waitForFunction((old) => { const t = document.getElementById("account-handle").textContent; return !!t && t !== old; }, handle, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(400);
  await openSettings();
  await waitEnabled();
  await page.waitForTimeout(400);
  st = await pubState();
  chk(st.handle !== handle && st.href === `/u/${st.handle}` && st.checked, "the card links to the new address", `${handle} -> ${st.href}`);
  chk((await statusOf(`${API}/u/${handle}`)) === 404, "the old address is a 404");
  chk((await statusOf(`${API}/u/${st.handle}`)) === 200, "the new one works");

  chk(errors.length === 0 && vErrors.length === 0, "no uncaught page errors", [...errors, ...vErrors].slice(0, 2).join(" | "));
  await visitor.close();
  await ctx.close();
} catch (e) {
  chk(false, "the run completed without throwing", String((e && e.stack) || e).split("\n").slice(0, 4).join(" | "));
  for (const x of vErrorsOut.slice(0, 6)) console.log("     visitor: " + x);
  const reqs = apiLog.split(/\r?\n/).filter((l) => /\[wrangler:info\]\s+(GET|POST|PUT|DELETE|OPTIONS)\s/.test(l)).slice(-12);
  for (const l of reqs) console.log("     " + l.replace(/\x1b\[[0-9;]*m/g, "").trim());
} finally {
  await browser.close();
  stopApi();
}

console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exitCode = fail ? 1 : 0;
}
