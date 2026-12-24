#!/usr/bin/env node
/* check-support: giving, once a year (plans/support.md).

   The feature is built and switched off until Giving Tuesday 2027
   (src/_data/support.js). This gate proves both halves: that while it is
   off nothing about giving is anywhere, and that once it is on every
   promise of the plan holds.

     A. Switched off. Node only, in the build this run is given (SITE,
        default _site; accounts as GT_ACCOUNTS says). `support.on` is
        false in this environment. Every file of the built site, binary
        files read as latin1, is searched for Ko-fi's name, the page's
        scripts and styles, the markup the note and the appeal use, and
        every sentence of src/assets/support/words.js of 16 characters
        or more. There is no /support/ page or /assets/support/ folder,
        and /support/ is in no sitemap, search file or link. The only
        thing the site may keep is the old redirect of /support to the
        Dead Drop, in _redirects.

     B. Switched on. The tree is copied into .cache/support-on/<plain or
        accounts> and built there with a test address and a day inside
        the campaign (SUPPORT_SITE names a build already made, to skip
        that), then served the way production serves it. Static, in the
        files:
          B1  every place links /support/ with data-gift-link: the
              footer on every page that has one, the picture menu's row
              (the heart beside the word), the home page's line, the
              guide's two lines, the Dead Drop, The Wire's two lines;
              the privacy page says the words; the support and thank
              you pages exist and both are in the sitemap and open to
              search engines (since December 16, 2026), /support/ is in the search
              data, and _redirects no longer sends it to the Dead Drop.
          B2  no Ko-fi script, frame, picture or stylesheet; Ko-fi's
              address appears only as an <a>'s link on /support/ and in
              the note's own script; its name only in the support files
              and the privacy page.
          B3  the typing pages (home, practice, the dispatcher, a game)
              have no note, load no support script and hold none of the
              words, in the page or in the results card; in a browser
              too, nothing shows there.
          B4  no digit in the words about giving (the closing date,
              December 31, is a date and not a number about giving).
        In a browser (Chromium through gate-browser.mjs, a new context
        for each case, the day set by window.__gtGiftDay):
          B5  the note: a labeled region with a polite live line, a
              Support link and Close; in the flow above the header;
              focus is not in it; Close is reachable by Tab, 44 px, and
              Enter hides it; the full words on the first view of a day,
              the short words after, nothing after Close that day, the
              full words again the next day; nothing before Giving
              Tuesday or after December 31; a browser a gate drives sees
              nothing unless it asks, so calm and every other gate
              measure the pages without the note.
          B6  the appeal: one native dialog on the first page that is
              not a typing page, with its heading, two giving links that
              say they leave the site, and Maybe later, each 44 px; one
              press or Escape closes it; a reload shows none; once more
              from December 28; never on /support/, never on a typing
              page, never after the thank you page; still under reduced
              motion.
          B7  the thank you page shows no note and records the year.
          B8  The Wire's campaign line shows during the campaign only.
          B9  with accounts: the browser asks the account service about
              the campaign at most once a day, and obeys it from the
              next page; without accounts, it asks nothing.
        And no console error or page error on any page visited, and no
        request to Ko-fi from any page.

   Usage: node scripts/check-support.mjs [--off-only | --on-only]
          SITE=_site            the build A reads (relative to the folder)
          SUPPORT_SITE=<dir>    a switched-on build already made
          PORT=8790             the port for the switched-on build
          GT_CHROMIUM_PATH=...  as for every gate */
import { readdirSync, readFileSync, existsSync, statSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, relative, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import * as words from "../src/assets/support/words.js";
import support from "../src/_data/support.js";
import site from "../src/_data/site.js";
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { syncTree, linkModules } from "./lib/tree-mirror.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
for (const a of args) if (!["--off-only", "--on-only"].includes(a)) { console.error(`check-support: unknown option ${a}`); process.exit(2); }
const OFF_ONLY = args.includes("--off-only"), ON_ONLY = args.includes("--on-only");
const ACCOUNTS = !!site.accounts.enabled;
const LABEL = ACCOUNTS ? "accounts" : "plain";
const ADDRESS = "https://ko-fi.com/example";
const CAMPAIGN_DAY = "2027-12-01";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  ok ? pass++ : fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "  " + String(detail).slice(0, 600) : ""}`);
};
const note = (s) => console.log(`        ${s}`);

/* ── helpers ──────────────────────────────────────────────────────── */
function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.isFile()) yield p;
  }
}
/* Ko-fi's name, as a word and not inside another ("Prokofiev", "Turko-Finnish",
   a person's name "Kofi" in a book). In a file of bytes only the form with a
   hyphen counts, since four letters turn up by chance in any image. */
const KOFI = /(?<![A-Za-z])(?:[Kk][Oo][\s._-][Ff][Ii]|kofi|KOFI|KoFi)(?![a-z])/;
const KOFI_BYTES = /(?<![A-Za-z])ko-fi/i;
const BYTES = /\.(png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|m4a|mp3|ogg|wav|mp4|webm|pdf|zip|gz|br|wasm|bin)$/i;
/* Find a poem's index gives each word the poems that hold it, as numbers in
   base 36 with a dot between them (engine/poem-id.js, placesOf), and one such
   list has "ko.fi" in it. Those lists alone are left out: a word of the index,
   or a value with anything else in it, is read as every file is. */
const POEM_WORDS = /^data\/poems\/w\/[^/]+\.json$/, PLACES = /(?<=":\s*")[0-9a-z]{1,4}(?:\.[0-9a-z]{1,4})+(?=")/g;
const kofiIn = (rel, text) => (BYTES.test(rel) ? KOFI_BYTES : KOFI).exec(POEM_WORDS.test(rel) ? text.replace(PLACES, (m) => "0".repeat(m.length)) : text);

/* Every string of the words, however deep. */
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
const ALL_WORDS = strings(words);
const LONG_WORDS = [...new Set(ALL_WORDS.filter((s) => s.length >= 16))];
const around = (text, i, len) => text.slice(Math.max(0, i - 40), i + len + 40).replace(/\s+/g, " ");
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const textOf = (html) => decode(html.replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const mainOf = (html) => { const m = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html); return m ? m[1] : ""; };
/* A tag's attributes, written quoted or not (the build minifies). */
function attrsOf(tag) {
  const o = {};
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const body = tag.replace(/^<\s*[^\s>\/]+/, "").replace(/\/?>$/, "");
  let m;
  while ((m = re.exec(body))) o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return o;
}
const tagsOf = (html, name) => (html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) || []).map((t) => ({ tag: t, a: attrsOf(t) }));
const giftLinks = (html) => tagsOf(html, "a").filter((t) => t.a.href === "/support/" && t.a["data-gift-link"] !== undefined).map((t) => t.a["data-gift-link"]);

/* ── A. switched off ──────────────────────────────────────────────── */
const SITE_DIR = resolve(process.env.SITE || "_site");
function partA() {
  console.log(`\nA. switched off (${relative(process.cwd(), SITE_DIR) || "."}, accounts ${ACCOUNTS ? "ON" : "OFF"})`);
  chk(support.on === false, "support.on is false in this environment", `support.on is ${support.on}; GT_SUPPORT_ADDRESS is "${process.env.GT_SUPPORT_ADDRESS || ""}"`);
  if (support.on) return;
  if (!existsSync(join(SITE_DIR, "index.html"))) { chk(false, "the site is built", SITE_DIR); return; }
  const TERMS = [
    ["gtGift", /gtGift/],
    /* The names the appeal's own markup uses. Presents between friends
       (social/gift-sheet.js) have others: data-gift, data-gift-note,
       data-gift-to and data-gift-secret. */
    ["data-gift-link and the rest", /data-gift-(?:link|text|close|give|thanks|synced)\b/],
    ["gift-note", /(?<!data-)gift-note/],
    ["gift-appeal", /gift-appeal/],
    ["assets/support", /assets\/support/],
    ["Giving Tuesday", /giving\s+tuesday/i],
  ];
  const hits = [];
  let files = 0, bytes = 0;
  for (const file of walk(SITE_DIR)) {
    const rel = relative(SITE_DIR, file);
    const text = readFileSync(file).toString("latin1");
    files++; bytes += text.length;
    const k = kofiIn(rel, text);
    if (k) hits.push(`${rel}: Ko-fi's name: ...${around(text, k.index, k[0].length)}...`);
    for (const [name, re] of TERMS) {
      const m = re.exec(text);
      if (m) hits.push(`${rel}: ${name}: ...${around(text, m.index, m[0].length)}...`);
    }
    /* The words are text: they are searched for as written, and as the
       build writes an apostrophe or an ampersand. */
    for (const w of LONG_WORDS) {
      const i = text.indexOf(w);
      if (i >= 0) hits.push(`${rel}: a sentence of words.js: ...${around(text, i, w.length)}...`);
    }
  }
  note(`${files} files, ${Math.round(bytes / 1e6)} MB searched; ${LONG_WORDS.length} sentences of words.js`);
  chk(hits.length === 0, "nothing about giving is in any file of the built site", `${hits.length} hits: ${hits.slice(0, 8).join(" || ")}`);
  for (const h of hits.slice(0, 40)) note("hit  " + h);
  chk(!existsSync(join(SITE_DIR, "support")), "there is no /support/ folder");
  chk(!existsSync(join(SITE_DIR, "assets", "support")), "there is no /assets/support/ folder");
  const mention = [];
  for (const f of ["sitemap.xml", join("data", "nav-index.json"), join("data", "search-pages.json"), join("data", "commands.json")]) {
    const p = join(SITE_DIR, f);
    if (existsSync(p) && /\/support\//.test(readFileSync(p, "utf8"))) mention.push(f);
  }
  for (const file of walk(join(SITE_DIR, "data"))) if (/\.json$/.test(file) && !/\/(books|lessons|authors|correspondence)\//.test(file) && /["']\/support\/?["']/.test(readFileSync(file, "utf8"))) mention.push(relative(SITE_DIR, file));
  chk(mention.length === 0, "/support/ is in no sitemap or search file", mention.join(", "));
  const linked = [];
  for (const file of walk(SITE_DIR)) {
    if (!file.endsWith(".html")) continue;
    const html = readFileSync(file, "utf8");
    if (tagsOf(html, "a").some((t) => /^\/support\/?$/.test(t.a.href || ""))) linked.push(relative(SITE_DIR, file));
  }
  chk(linked.length === 0, 'no page links to /support/', linked.slice(0, 5).join(", "));
  const redirects = existsSync(join(SITE_DIR, "_redirects")) ? readFileSync(join(SITE_DIR, "_redirects"), "utf8").split("\n").filter((l) => /^\/support\/?\s/.test(l)) : [];
  note(`the only trace allowed, in _redirects: ${redirects.length ? redirects.join(" | ") : "(none)"}`);
}

/* ── B. switched on ───────────────────────────────────────────────── */
const children = [];
function stop() { for (const c of children.splice(0)) { try { c.kill("SIGKILL"); } catch {} } }
process.on("exit", stop);
process.on("SIGINT", () => { stop(); process.exit(130); });

async function buildOn() {
  if (process.env.SUPPORT_SITE) {
    const d = resolve(process.env.SUPPORT_SITE);
    note(`using the switched-on build in ${d}`);
    return { dir: d, ms: 0 };
  }
  const base = join(ROOT, ".cache", "support-on");
  const mirror = join(base, LABEL);
  const log = join(base, `${LABEL}.log`);
  mkdirSync(base, { recursive: true });
  const t = Date.now();
  syncTree(ROOT, mirror);
  linkModules(mirror, "node_modules");
  linkModules(mirror, join("workers", "api", "node_modules"));
  rmSync(join(mirror, "_site"), { recursive: true, force: true });
  const env = {
    ...process.env, GT_SUPPORT_ADDRESS: ADDRESS, GT_SUPPORT_TODAY: CAMPAIGN_DAY, OG_SKIP: "1",
    HTML_MIN_CACHE: process.env.HTML_MIN_CACHE || join(ROOT, ".cache", "html-min"),
  };
  delete env.SITE; delete env.SUPPORT_SITE;
  const out = await new Promise((done) => {
    const c = spawn("npm", ["run", "build"], { cwd: mirror, env });
    children.push(c);
    let buf = "";
    c.stdout.on("data", (d) => (buf += d));
    c.stderr.on("data", (d) => (buf += d));
    c.on("close", (code) => done({ code, buf }));
  });
  writeFileSync(log, out.buf);
  const ms = Date.now() - t;
  note(`the switched-on build took ${Math.round(ms / 1000)} s (log: ${relative(ROOT, log)})`);
  if (out.code !== 0) throw new Error(`the switched-on build failed; see ${relative(ROOT, log)}`);
  return { dir: join(mirror, "_site"), ms };
}

async function serve(dir, port) {
  const c = spawn(process.execPath, [join(ROOT, "scripts", "lib", "prod-server.mjs"), dir, String(port)], { stdio: "ignore" });
  children.push(c);
  for (let i = 0; i < 100; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.status < 500) return; } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`the server for ${dir} did not come up on ${port}`);
}

const read = (dir, path) => {
  const f = join(dir, path.replace(/^\//, ""), path.endsWith("/") || !extname(path) ? "index.html" : "");
  return existsSync(f) ? readFileSync(f, "utf8") : null;
};

function partBStatic(dir) {
  console.log("\nB1-B4. the switched-on build, in its files");
  const page = (p) => read(dir, p);

  /* B1: places */
  const missing = [];
  let withFooter = 0, pages = 0;
  const kofi = [];            // [file, why] outside the allowed places
  const elements = [];        // a Ko-fi script, frame, picture or stylesheet
  const EXTERNAL = /<(script|iframe|img|link|source|embed|object|video|audio)\b[^>]*>/gi;
  for (const file of walk(dir)) {
    const rel = relative(dir, file).split("\\").join("/");
    const buf = readFileSync(file);
    const text = buf.toString("latin1");
    const isHtml = rel.endsWith(".html");
    const k = kofiIn(rel, text);
    if (k) {
      const allowed = /^(support\/|assets\/support\/)/.test(rel) || rel === "privacy/index.html";
      if (!allowed) kofi.push(`${rel}: ...${around(text, k.index, 5)}...`);
    }
    if (!isHtml) continue;
    pages++;
    const html = buf.toString("utf8");
    if (/site-footer__links/.test(html)) {
      withFooter++;
      if (!giftLinks(html).includes("footer")) missing.push(rel);
    }
    let m;
    EXTERNAL.lastIndex = 0;
    while ((m = EXTERNAL.exec(html))) {
      const a = attrsOf(m[0]);
      const target = (m[1].toLowerCase() === "link" ? a.href : a.src || a.srcset || a.href) || "";
      if (KOFI.test(target) || /ko-fi/i.test(target)) elements.push(`${rel}: ${m[0].slice(0, 120)}`);
    }
  }
  note(`${pages} pages, ${withFooter} with a footer`);
  chk(withFooter > 100 && missing.length === 0, "the footer of every page links /support/ with data-gift-link", `${missing.length} pages lack it: ${missing.slice(0, 6).join(", ")}`);

  const heart = (() => { try { return /\sd="([^"]{12})/.exec(readFileSync(join(ROOT, "src/assets/img/icons/heart.svg"), "utf8"))[1]; } catch { return ""; } })();
  for (const p of ["/guide/", "/contact/", "/changelog/", "/privacy/"]) {
    const html = page(p) || "";
    const row = /<a\b[^>]*data-gift-link=["']?menu["']?[^>]*>([\s\S]*?)<\/a>/i.exec(html);
    const at = row ? attrsOf(row[0].slice(0, row[0].indexOf(">") + 1)) : {};
    chk(!!row && at.href === "/support/" && /<svg/i.test(row[1]) && !!heart && (row[1].includes(heart) || /menu-icons\.svg[^#]*#heart/.test(row[1])) && textOf(row[1]) === "Support",
      `${p}: the picture menu has a Support row, the heart beside the word`, row ? row[0].slice(0, 200) : "no row");
  }
  const has = (p, ...kinds) => { const l = giftLinks(page(p) || ""); return kinds.filter((k) => !l.includes(k)); };
  chk(has("/", "home").length === 0 && page("/").includes(words.LINES.home.text) && textOf(page("/")).includes(words.LINES.home.link), "the home page has its footer line", has("/", "home").join(", "));
  chk(has(GUIDE_ALL, "about", "guide").length === 0, "the guide has its line on About and its line in the FAQ", has(GUIDE_ALL, "about", "guide").join(", "));
  chk(has("/contact/", "contact").length === 0, "the Dead Drop has its line", has("/contact/", "contact").join(", "));
  {
    const html = page("/changelog/") || "";
    const camp = tagsOf(html, "p").find((t) => "data-gift-campaign" in t.a);
    chk(has("/changelog/", "changelog", "changelog-campaign").length === 0, "The Wire has its always line and its campaign line", has("/changelog/", "changelog", "changelog-campaign").join(", "));
    chk(!!camp && "hidden" in camp.a, "the campaign line is hidden until the browser opens it", camp ? camp.tag : "no line");
  }
  chk(textOf(page("/privacy/") || "").includes(words.PRIVACY), "the privacy page says the words about giving");
  const sp = page("/support/"), th = page("/support/thanks/");
  chk(!!sp && !!th, "/support/ and /support/thanks/ exist");
  chk(!!th && !tagsOf(th, "meta").some((t) => t.a.name === "robots" && /noindex/i.test(t.a.content || "")), "the thank you page is open to search engines, as every page is (the owner, December 16, 2026)");
  chk(!!sp && !tagsOf(sp, "meta").some((t) => t.a.name === "robots" && /noindex/i.test(t.a.content || "")), "the support page is not noindex");
  const sitemap = existsSync(join(dir, "sitemap.xml")) ? readFileSync(join(dir, "sitemap.xml"), "utf8") : "";
  chk(/<loc>[^<]*\/support\/<\/loc>/.test(sitemap) && /\/support\/thanks\//.test(sitemap), "/support/ and the thank you page are in the sitemap");
  const searchFiles = ["data/nav-index.json", "data/search-pages.json", "data/commands.json"].filter((f) => existsSync(join(dir, f)) && /\/support\//.test(readFileSync(join(dir, f), "utf8")));
  chk(searchFiles.length > 0 && !searchFiles.some((f) => /\/support\/thanks\//.test(readFileSync(join(dir, f), "utf8"))), "/support/ is in the search data, and the thank you page is not", searchFiles.join(", ") || "in none of nav-index, search-pages or commands");
  const redirects = existsSync(join(dir, "_redirects")) ? readFileSync(join(dir, "_redirects"), "utf8").split("\n") : [];
  chk(!redirects.some((l) => /^\/support\/?\s/.test(l)), "_redirects no longer sends /support/ to the Dead Drop", redirects.filter((l) => /^\/support/.test(l)).join(" | "));

  /* B2: no Ko-fi script */
  chk(elements.length === 0, "no script, frame, picture or stylesheet comes from Ko-fi", elements.slice(0, 4).join(" || "));
  {
    const html = sp || "";
    const rest = html.replace(/<a\b[^>]*>/gi, (t) => (/ko-fi\.com/i.test(t) ? "<a>" : t));
    const anchors = tagsOf(html, "a").filter((t) => /ko-fi\.com/i.test(t.a.href || ""));
    chk(anchors.length >= 2 && anchors.every((t) => t.a.href === ADDRESS) && !/ko-fi\.com/i.test(rest), "on /support/, Ko-fi's address is only the link of an <a> (twice: once and monthly)", `${anchors.length} links; left over: ${(/ko-fi\.com/i.exec(rest) || {}).input ? around(rest, /ko-fi\.com/i.exec(rest).index, 10) : ""}`);
    const others = [];
    for (const file of walk(dir)) {
      const rel = relative(dir, file).split("\\").join("/");
      if (rel === "support/index.html" || rel === "assets/support/banner.js") continue;
      const t = readFileSync(file).toString("latin1");
      const m = /ko-fi\.com/i.exec(t);
      if (m) others.push(`${rel}: ...${around(t, m.index, 10)}...`);
    }
    chk(others.length === 0, 'the address "ko-fi.com" is only on /support/ and in the note\'s script', others.slice(0, 5).join(" || "));
    const banner = existsSync(join(dir, "assets/support/banner.js")) ? readFileSync(join(dir, "assets/support/banner.js"), "utf8") : "";
    chk(banner.includes(ADDRESS), "the note's script holds the address in its configuration");
  }
  chk(kofi.length === 0, "Ko-fi's name is in no other file than support/, assets/support/ and the privacy page", `${kofi.length}: ${kofi.slice(0, 5).join(" || ")}`);

  /* B3: typing pages */
  const gameId = (() => {
    for (const f of readdirSync(join(ROOT, "src", "practice")).filter((x) => x.endsWith(".njk"))) {
      const m = /^gameId:\s*(\S+)/m.exec(readFileSync(join(ROOT, "src", "practice", f), "utf8"));
      const name = f.replace(/\.njk$/, "");
      if (m && existsSync(join(dir, "practice", name, "index.html"))) return `/practice/${name}/`;
    }
    return null;
  })();
  TYPING.push("/", "/practice/", "/dispatcher/");
  if (gameId) TYPING.push(gameId);
  chk(!!gameId, "a game page was found", gameId || "no page with a gameId under /practice/");
  for (const p of TYPING) {
    const html = page(p);
    if (!html) { chk(false, `${p} exists`); continue; }
    const main = textOf(mainOf(html));
    const found = LONG_WORDS.filter((w) => main.includes(w));
    const scripts = tagsOf(html, "script").filter((t) => /assets\/support/.test(t.a.src || ""));
    const results = /<div\b[^>]*id=["']?tt-results[^>]*>([\s\S]*?)<\/div>/i.exec(html);
    const resultsHeld = results ? LONG_WORDS.filter((w) => textOf(results[1]).includes(w)) : [];
    chk(!/id=["']?gift-note/.test(html) && scripts.length === 0 && found.length === 0 && resultsHeld.length === 0 && !/assets\/support/.test(html) && !/data-gift-(link|give|campaign)/.test(mainOf(html)),
      `${p}: no #gift-note, no support script, none of the words in the page or its results card`,
      `note ${/id=["']?gift-note/.test(html)}, scripts ${scripts.length}, words ${found.length}, results ${resultsHeld.length}`);
    if (p === "/practice/") chk(!!results, "the results card's container was found on /practice/");
  }

  /* B4: no number */
  const digits = (label, s) => { const t = s.replace(/\bDecember 31\b/g, ""); const m = /\d+/.exec(t); chk(!m, `no digit in ${label}`, m ? `...${around(t, m.index, m[0].length)}...` : ""); };
  digits("/support/'s main text", textOf(mainOf(sp || "")));
  digits("/support/thanks/'s main text", textOf(mainOf(th || "")));
  {
    const bad = ALL_WORDS.map((s) => s.replace(/\bDecember 31\b/g, "")).filter((s) => /\d/.test(s));
    chk(bad.length === 0, `no digit in any of the ${ALL_WORDS.length} strings of words.js (December 31, the day the campaign ends, apart)`, bad.slice(0, 3).join(" || "));
  }
}
const TYPING = [];

/* ── B5-B9: in a browser ──────────────────────────────────────────── */
const problems = [];       // console errors and page errors, with the page
const toKofi = [];         // requests to Ko-fi

/* `appeal: false` marks the appeal as already shown this year, so a case
   about the note alone is not behind the appeal's modal dialog. */
async function openCase(browser, base, { w = 1280, h = 800, day = CAMPAIGN_DAY, gift = true, reduced = false, clock = false, appeal = true, name }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(({ gift, day, appeal }) => {
    if (gift) window.__gtGift = true;
    if (!appeal) { try { if (!localStorage.getItem("tt:gift-appeal")) localStorage.setItem("tt:gift-appeal", JSON.stringify({ year: Number(day.slice(0, 4)), first: true, late: true })); } catch {} }
    let d = day;
    try { d = localStorage.getItem("gate:day") || day; } catch {}
    window.__gtGiftDay = d;
  }, { gift, day, appeal });
  /* The thank you page records the year by the browser's own calendar;
     with the day faked, the calendar is faked to the same day. */
  if (clock) await ctx.clock.setFixedTime(new Date(`${day}T12:00:00`));
  const p = await ctx.newPage();
  /* The static server has no Pages functions, so the site's own /api/
     asks answer 404 here; with accounts, the account service's address is
     a local port nobody listens on. Neither is about giving. */
  const elsewhere = (u) => { try { const x = new URL(u); return (x.origin === new URL(base).origin && x.pathname.startsWith("/api/")) || (ACCOUNTS && x.origin === new URL(site.accounts.api).origin); } catch { return false; } };
  /* Another gate may have its Worker on that port at the same moment. It
     refuses this page's origin, and the browser then gives the page as the
     error's place and the service's address in its words. */
  const refused = (s) => ACCOUNTS && s.startsWith(`Access to fetch at '${new URL(site.accounts.api).origin}/`);
  p.on("console", (m) => { if (m.type() === "error" && !refused(m.text()) && !elsewhere(m.location().url || "")) problems.push(`${name || "case"}: console: ${m.text()} ${m.location().url || ""}`); });
  p.on("pageerror", (e) => problems.push(`${name || "case"}: page error: ${e}`));
  p.on("request", (r) => { if (/ko-fi/i.test(r.url())) toKofi.push(`${name || "case"}: ${r.url()}`); });
  const go = async (path, wait = 0) => { await p.goto(base + path, { waitUntil: "load" }); if (wait) await p.waitForTimeout(wait); };
  const reload = async (wait = 0) => { await p.reload({ waitUntil: "load" }); if (wait) await p.waitForTimeout(wait); };
  const setDay = (d) => p.evaluate((x) => localStorage.setItem("gate:day", x), d);
  return { ctx, p, go, reload, setDay, close: () => ctx.close() };
}
const noteState = (p) => p.evaluate(() => {
  const b = document.getElementById("gift-note");
  if (!b || b.hidden) return null;
  const r = b.getBoundingClientRect();
  if (r.height === 0) return null;
  const hd = document.querySelector(".site-header"), mn = document.getElementById("main");
  const hr = hd && hd.getBoundingClientRect(), mr = mn && mn.getBoundingClientRect();
  const x = b.querySelector("[data-gift-close]"), xr = x.getBoundingClientRect();
  const a = b.querySelector("[data-gift-link]"), live = b.querySelector("[aria-live]");
  const cs = getComputedStyle(b);
  return {
    text: b.querySelector("[data-gift-text]").textContent.trim(),
    role: b.getAttribute("role"), label: b.getAttribute("aria-label"), live: live && live.getAttribute("aria-live"),
    href: a && a.getAttribute("href"), link: a && a.textContent.trim(),
    closeLabel: x.getAttribute("aria-label"), close: [Math.round(xr.width), Math.round(xr.height)],
    position: cs.position, top: Math.round(r.top + scrollY),
    above: !!hr && r.bottom <= hr.top + 1 && !!mr && r.bottom <= mr.top + 1,
    before: !!hd && !!(b.compareDocumentPosition(hd) & Node.DOCUMENT_POSITION_FOLLOWING),
    focusInside: b.contains(document.activeElement),
    sideways: document.documentElement.scrollWidth > innerWidth,
  };
});
const appearsOpen = (p) => p.evaluate(() => {
  const d = document.querySelector("dialog[open].gift-appeal");
  if (!d) return null;
  const hid = d.getAttribute("aria-labelledby"), h = hid && document.getElementById(hid);
  const box = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; };
  const links = [...d.querySelectorAll("a")].map((a) => ({ href: a.getAttribute("href"), give: a.getAttribute("data-gift-give"), text: a.textContent.replace(/\s+/g, " ").trim(), hidden: [...a.querySelectorAll(".visually-hidden")].map((s) => s.textContent.trim()).join("|"), box: box(a) }));
  const later = [...d.querySelectorAll("button")].find((b) => /later/i.test(b.textContent));
  const cs = getComputedStyle(d);
  return {
    modal: d.matches(":modal"), heading: h ? h.textContent.trim() : "", labelled: !!h && d.contains(h), links,
    later: later ? { text: later.textContent.trim(), box: box(later) } : null,
    anim: cs.animationName, transition: cs.transitionDuration, count: document.querySelectorAll("dialog.gift-appeal").length,
    text: d.textContent.replace(/\s+/g, " ").trim(),
  };
});
/* The dialog closes and is taken out in the browser's next task. */
const goneAppeal = (p) => p.waitForSelector("dialog.gift-appeal", { state: "detached", timeout: 1500 }).then(() => true, () => false);
const waitAppeal = (p) => p.waitForSelector("dialog[open].gift-appeal", { timeout: 6000 }).then(() => true, () => false);
const shown = (s, w) => s && (s.text === w.a.full || s.text === w.b.full || s.text === w.a.short || s.text === w.b.short);

async function partBBrowser(base) {
  console.log("\nB5-B9. in a browser");
  const browser = await chromium.launch();
  const W = words.BANNER;
  try {
    /* B5 */
    for (const w of [390, 1280]) {
      const c = await openCase(browser, base, { w, name: `B5 ${w}`, appeal: false });
      await c.go("/guide/");
      const s = await noteState(c.p);
      chk(!!s, `${w} px: the note shows on the guide in the campaign`);
      if (s) {
        const reg = await c.p.getByRole("region", { name: words.BANNER_LABEL }).count();
        const lnk = await c.p.locator("#gift-note").getByRole("link", { name: words.BANNER_LINK }).count();
        const btn = await c.p.locator("#gift-note").getByRole("button", { name: /close/i }).count();
        chk(s.role === "region" && reg === 1 && s.label === words.BANNER_LABEL, `${w} px: it is a region with a name`, JSON.stringify([s.role, s.label, reg]));
        chk(s.live === "polite" && shown(s, W), `${w} px: its words are in a polite live region`, JSON.stringify([s.live, s.text]));
        chk(lnk === 1 && s.href === "/support/" && btn === 1, `${w} px: it has a Support link to /support/ and a Close button`, JSON.stringify([lnk, s.href, btn]));
        chk(s.position !== "fixed" && s.position !== "absolute" && s.position !== "sticky" && s.before && s.above && s.top < 60 && !s.sideways,
          `${w} px: it is in the flow at the top, above the header and the content, with no sideways scroll`, JSON.stringify([s.position, s.top, s.before, s.above, s.sideways]));
        chk(!s.focusInside, `${w} px: focus is not in it after load`);
        let reached = false;
        for (let i = 0; i < 8 && !reached; i++) {
          await c.p.keyboard.press("Tab");
          reached = await c.p.evaluate(() => document.activeElement && document.activeElement.hasAttribute("data-gift-close"));
        }
        chk(reached, `${w} px: Close is reachable by Tab`);
        chk(s.close[0] >= 44 && s.close[1] >= 44, `${w} px: Close is at least 44 by 44`, s.close.join(" x "));
        if (reached) { await c.p.keyboard.press("Enter"); chk((await noteState(c.p)) === null, `${w} px: Enter on Close hides it`); }
      }
      await c.close();
    }

    {
      const c = await openCase(browser, base, { name: "B5 days", appeal: false });
      await c.go("/guide/");
      const wording = await c.p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:gift-wording")).w; } catch { return ""; } });
      let s = await noteState(c.p);
      chk(!!s && s.text === W[wording].full, "the first view of the day shows the full words", s && s.text);
      await c.reload();
      s = await noteState(c.p);
      chk(!!s && s.text === W[wording].short, "a reload the same day shows the short words", s && s.text);
      await c.p.click("[data-gift-close]", { timeout: 3000 }).catch(() => {});
      await c.reload();
      chk((await noteState(c.p)) === null, "after Close, a reload the same day shows nothing");
      await c.go("/contact/");
      chk((await noteState(c.p)) === null, "after Close, another page the same day shows nothing");
      await c.setDay("2027-12-02");
      await c.reload();
      s = await noteState(c.p);
      chk(!!s && s.text === W[wording].full, "the next day it shows the full words again", s && s.text);
      await c.close();
    }
    for (const [day, want] of [["2027-11-29", false], ["2027-11-30", true], ["2027-12-31", true], ["2028-01-02", false]]) {
      const c = await openCase(browser, base, { day, name: `B5 ${day}` });
      await c.go("/guide/");
      chk(!!(await noteState(c.p)) === want, `on ${day} the note ${want ? "shows" : "does not show"}`);
      await c.close();
    }
    {
      /* A browser a gate drives sees nothing unless it asks. */
      const c = await openCase(browser, base, { gift: false, name: "B5 driven" });
      const wd = [];
      let seen = [];
      for (const p of ["/guide/", "/", "/contact/", "/changelog/", "/privacy/", "/support/", "/stats/"]) {
        await c.go(p, 400);
        wd.push(await c.p.evaluate(() => navigator.webdriver));
        const st = await noteState(c.p);
        const ap = await appearsOpen(c.p);
        if (st || ap) seen.push(p);
      }
      note("a browser a gate drives (navigator.webdriver true) and does not set window.__gtGift sees no note and no appeal, so calm and every other gate measure these pages without them");
      chk(wd.every((x) => x === true), "navigator.webdriver is true in the gate's browser", JSON.stringify(wd));
      chk(seen.length === 0, "with navigator.webdriver and no __gtGift, nothing shows on any page, on a day in the campaign", seen.join(", "));
      await c.close();
    }

    /* B6 */
    {
      const c = await openCase(browser, base, { name: "B6" });
      await c.go("/guide/");
      const ok = await waitAppeal(c.p);
      chk(ok, "the first page that is not a typing page opens the appeal");
      const a = ok ? await appearsOpen(c.p) : null;
      if (a) {
        const once = a.links.find((l) => l.give === "once"), monthly = a.links.find((l) => l.give === "monthly");
        const o = words.APPEAL.outside;
        chk(a.modal && a.count === 1 && a.labelled && a.heading === words.APPEAL.heading, "it is one native dialog, labelled by its heading", JSON.stringify([a.modal, a.count, a.labelled, a.heading]));
        chk(!!once && once.href === ADDRESS && once.text.includes(words.APPEAL.give) && once.hidden === o, "Give a coffee links to Ko-fi and says it leaves the site", JSON.stringify(once));
        chk(!!monthly && monthly.href === ADDRESS && monthly.text.includes(words.APPEAL.monthly) && monthly.hidden === o, "Give monthly links to Ko-fi and says it leaves the site", JSON.stringify(monthly));
        chk(!!a.later && a.later.text === words.APPEAL.later, "it has Maybe later", JSON.stringify(a.later));
        const tall = [...a.links.map((l) => l.box[1]), a.later ? a.later.box[1] : 0];
        chk(tall.every((x) => x >= 44), "each of the three is at least 44 px tall", tall.join(", "));
        chk(strings(words.APPEAL).every((x) => a.text.includes(x) || x === words.APPEAL.outside || x === words.APPEAL.label), "the letter's words are all there");
        await c.p.getByRole("button", { name: words.APPEAL.later }).click();
        chk(await goneAppeal(c.p), "Maybe later closes it in one press");
        await c.reload(1500);
        chk((await appearsOpen(c.p)) === null, "a reload shows no appeal");
        await c.go("/contact/", 1500);
        chk((await appearsOpen(c.p)) === null, "another page shows no appeal either");
        await c.setDay("2027-12-29");
        await c.go("/guide/");
        chk(await waitAppeal(c.p), "from December 28 it shows once more");
        await c.p.keyboard.press("Escape");
        chk(await goneAppeal(c.p), "Escape closes it");
        await c.reload(1500);
        chk((await appearsOpen(c.p)) === null, "and a reload after that shows none");
      }
      await c.close();
    }
    {
      const c = await openCase(browser, base, { name: "B6 escape" });
      await c.go("/guide/");
      const ok = await waitAppeal(c.p);
      await c.p.keyboard.press("Escape");
      chk(ok && (await goneAppeal(c.p)), "in a new browser, Escape closes the appeal");
      await c.close();
    }
    for (const p of ["/support/", "/", "/practice/", "/dispatcher/", ...TYPING.slice(3)]) {
      const c = await openCase(browser, base, { name: `B6 never ${p}` });
      await c.go(p, 2500);
      const dlg = await c.p.locator("dialog.gift-appeal").count();
      const note_ = await c.p.locator("#gift-note").count();
      const req = await c.p.evaluate(() => performance.getEntriesByType("resource").some((r) => /assets\/support\//.test(r.name)));
      const typing = TYPING.includes(p);
      chk(dlg === 0 && (!typing || (note_ === 0 && !req)), `${p}: no appeal${typing ? ", no note and no support script" : ""}`, JSON.stringify({ dlg, note: note_, req }));
      await c.close();
    }
    {
      const c = await openCase(browser, base, { name: "B6 thanks", clock: true });
      await c.go("/support/thanks/", 800);
      await c.go("/guide/", 2000);
      chk((await appearsOpen(c.p)) === null && (await noteState(c.p)) === null, "after the thank you page, no appeal and no note on the next page");
      await c.close();
    }
    {
      const c = await openCase(browser, base, { reduced: true, name: "B6 reduced" });
      await c.go("/guide/");
      const ok = await waitAppeal(c.p);
      const a = ok ? await appearsOpen(c.p) : null;
      /* The site's reduced-motion rule sets durations of 0.00001 s, which
         computes as "1e-05s": none to the eye. */
      const secs = a ? a.transition.split(",").map((x) => parseFloat(x)) : [1];
      chk(!!a && a.anim === "none" && secs.every((x) => x <= 0.001), "under reduced motion the appeal has no animation and no transition", a && JSON.stringify([a.anim, a.transition]));
      await c.close();
    }

    /* B7 */
    {
      const c = await openCase(browser, base, { name: "B7", clock: true });
      await c.go("/support/thanks/", 800);
      chk((await noteState(c.p)) === null && (await c.p.locator("dialog.gift-appeal").count()) === 0, "the thank you page shows no note and no appeal");
      const kept = await c.p.evaluate(() => localStorage.getItem("tt:gift-thanked"));
      chk(kept === "2027", "it records the year (tt:gift-thanked)", String(kept));
      await c.close();
    }

    /* B8 */
    for (const [day, want] of [[CAMPAIGN_DAY, true], ["2028-01-02", false]]) {
      const c = await openCase(browser, base, { day, name: `B8 ${day}` });
      await c.go("/changelog/", 600);
      const v = await c.p.evaluate(() => {
        const el = document.querySelector("[data-gift-campaign]"), al = document.querySelector(".gift-line");
        const vis = (e) => !!e && !e.hidden && e.getBoundingClientRect().height > 0;
        return { campaign: vis(el), always: vis(al) };
      });
      chk(v.campaign === want && v.always, `The Wire's campaign line is ${want ? "shown" : "hidden"} on ${day}, and its always line shows`, JSON.stringify(v));
      await c.close();
    }

    /* B9 */
    if (ACCOUNTS) {
      const api = site.accounts.api;
      const c = await openCase(browser, base, { name: "B9" });
      let answer = { state: "closed" }, asked = 0;
      await c.ctx.route(`${api.replace(/\/$/, "")}/support/state*`, (route) => {
        asked++;
        route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(answer) });
      });
      /* A context with a route of its own is left to its own routes by
         gate-browser.mjs, so the third-party hosts it would answer with
         an empty reply are answered here the same way. */
      await c.ctx.route((u) => THIRD_PARTY_HOSTS.has(u.hostname) && !u.href.startsWith(api), (route) => route.fulfill({ status: 204, body: "" }));
      note(`the account service is at ${api}; the answer is stubbed`);
      await c.go("/guide/", 800);
      chk(asked === 1, "the browser asks the account service once on the first page", String(asked));
      await c.go("/contact/", 800);
      chk((await noteState(c.p)) === null, "on the next page, after \"closed\", the note does not show");
      await c.reload(500); await c.go("/privacy/", 500);
      chk(asked === 1, "and it does not ask again the same day", String(asked));
      answer = { state: "open" };
      await c.setDay("2028-03-01");
      await c.go("/guide/", 800);
      chk(asked === 2, "the next day it asks again", String(asked));
      await c.go("/contact/", 800);
      const s = await noteState(c.p);
      chk(!!s, "on the next page, after \"open\", the note shows on 2028-03-01, outside the dates");
      await c.close();
    } else {
      const c = await openCase(browser, base, { name: "B9 plain" });
      let asked = 0;
      c.p.on("request", (r) => { if (/\/support\/state/.test(r.url())) asked++; });
      await c.go("/guide/", 800);
      await c.go("/contact/", 800);
      const api = await c.p.evaluate(() => window.gtGiftConfig && window.gtGiftConfig.api);
      chk(asked === 0 && api === "", "without accounts, the browser asks no account service about the campaign", JSON.stringify({ asked, api }));
      note("B9, the account service's answers, runs in the build with accounts only");
      await c.close();
    }
  } finally {
    await browser.close();
  }
  chk(toKofi.length === 0, "no page asked Ko-fi for anything", toKofi.slice(0, 3).join(" | "));
  chk(problems.length === 0, "no console error and no page error on any page visited", `${problems.length}: ${problems.slice(0, 4).join(" || ")}`);
}

/* ── run ──────────────────────────────────────────────────────────── */
console.log(`check-support: accounts ${ACCOUNTS ? "ON" : "OFF"}`);
let onBuildMs = 0;
try {
  if (!ON_ONLY) partA();
  if (!OFF_ONLY) {
    const built = await buildOn();
    onBuildMs = built.ms;
    if (!existsSync(join(built.dir, "index.html"))) throw new Error(`no built site in ${built.dir}`);
    const port = Number(process.env.PORT) || 8790;
    await serve(built.dir, port);
    partBStatic(built.dir);
    await partBBrowser(`http://127.0.0.1:${port}`);
  }
} catch (e) {
  chk(false, "the gate ran to its end", e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : String(e));
}
stop();
console.log(`\n${pass} passed, ${fail} failed${ACCOUNTS ? "" : "   (accounts OFF build)"}${onBuildMs ? `   (switched-on build: ${Math.round(onBuildMs / 1000)} s)` : ""}`);
process.exit(fail ? 1 : 0);
