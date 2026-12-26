/* check-flags: country flags in the Supply Depot (release flags;
   plans/guerrilla-theme.md, "Country flags" and "Outfitting";
   plans/boards.md, "Country flags").

   Node:
     A. The list: engine/countries.js holds every code of ISO 3166-1,
        249 of them, each once, in order, with a name in plain words and
        no dash; Kosovo's user-assigned code is not on it.
     B. The catalog: a flag item for every code and no other, each in the
        flag slot and group, Standard, at 50, with no season, on sale on
        every day of 2026 and 2027, tradable, and taken by the Trading
        Post's import.
     C. The drawings and their licence: one file for every code and no
        other in scripts/lib/flag-drawings/, each an SVG with no script
        and no address outside it, as scripts/vendor-flags.mjs writes it,
        none over 200 KB; served as sprites (December 21, 2026), the
        small flags' under 160 KB and the large flags in a few more of
        at most 200 KB (a flag larger alone),
        every code a <symbol> in one of them, its drawing unchanged, the
        sprites named in lib/og/flags.js; the MIT licence beside both and
        THIRD-PARTY-NOTICES.md listing them, with no GPL anywhere.
     D. On the picture (lib/og/outfit.js): a country flag is worn on the
        camp flag's pole as its own file, one flag at a time, from 96 px
        up; it counts as gear.
     E. Beside the codename: the switch is on unless turned off; the flag
        your codename shows is the one you wear and hold, and none with
        the switch off, nothing worn, or the flag traded away; an answer
        from the account service is read for flags; the Cache has the
        switch, checked, with accounts only; the account service's route,
        migration 0067 (one added column) and the stamp beside codenames.
     F. The words: the guide, the Depot (its sheet and help) and the
        Cache's help say a flag says nothing about where a person lives;
        the privacy page says how to turn the flag beside the codename
        off, with accounts only; What's new has the entry; no dash.
     G. The weight: no page loads a flag drawing unless it shows one; the
        list and the codename's code stay small.
   The build (_site), in whichever mode it was made: the Depot's row with
   the list's count, the sheet and its words; the Cache's switch and the
   privacy paragraph only with accounts.
   Browser (BASE_URL):
     H. The Depot's flag sheet, light and dark, 390 and 1440 px: opened
        from its row, every flag by letter, a search that finds "cote",
        no row for a flag you have (it is in Your cache), few drawings loaded at first, 44 px
        targets, no sideways scroll. The Cache wearing a flag: the
        picture shows it. With accounts, a codename beside its flag, on
        one line, and none when the switch is off; the flag on its pole
        at the picture's left (release 252), left of the disc's box and
        clear of the rank's patch at every size it shows, 390 and 1440
        px, light and dark.

   Run: node scripts/check-flags.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-flags.mjs
   FLAGS_SHOTS=<dir> also saves screenshots. */

import { existsSync, readFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { COUNTRIES, byName, flagOfText, countryName } from "../src/assets/js/engine/countries.js";
import * as D from "../src/assets/js/engine/depot.js";
import * as T from "../src/assets/js/engine/trading-post.js";
import { FLAG_DIR, FLAG_VERSION, flagCode, flagItemId, flagSrc, ownFlag } from "../lib/og/flags.js";
import { outfitSvg, LARGE_PX } from "../lib/og/outfit.js";
import { tidyFlag, FLAGS_OUT } from "./vendor-flags.mjs";
import { symbolOf, SMALL, SPRITES_OUT } from "./flag-sprites.mjs";
import { FLAG_SPRITES } from "../lib/og/flags.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SHOTS = process.env.FLAGS_SHOTS || "";
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || extra === "" || extra == null ? "" : "  -- " + String(extra).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const DASH = /[–—]/;
const NOWHERE = "A flag says nothing about where you live: anyone may fly any flag";

/* ---------------------------------------------------------------- A */
console.log("\n## A. The ISO 3166-1 list");
const codes = COUNTRIES.map((c) => c[0]);
chk(COUNTRIES.length === 249, `every country and territory in ISO 3166-1: 249 (${COUNTRIES.length})`);
chk(new Set(codes).size === codes.length && codes.every((c) => /^[a-z]{2}$/.test(c)), "each code once, two lower-case letters");
chk(codes.join() === [...codes].sort().join(), "in the order of their codes, so a change is easy to see");
chk(!codes.includes("xk") && !codes.includes("eu") && !codes.includes("un"), "nothing that is not on the list (Kosovo's user-assigned code, the European Union, the United Nations)");
chk(COUNTRIES.every(([, n, the]) => typeof n === "string" && n.trim() === n && n && !DASH.test(n) && !/[(),]\s*$/.test(n) && (the === undefined || the === "the")), "each with a name in plain words and no dash, and \"the\" where a sentence needs it");
chk(!COUNTRIES.some(([, n]) => /\b(of the|Republic of|State of|Plurinational|Bolivarian|Islamic Republic|Province of)\s*\)?$/i.test(n) || /,\s*(Republic|State|Province|Kingdom|United Republic)/.test(n)), "in their common form: no formal or inverted names");
chk(countryName("ci") === "Côte d'Ivoire" && countryName("ax") === "Åland Islands" && countryName("tr") === "Türkiye", "proper names keep their own letters");
chk(flagOfText("bs") === "the flag of the Bahamas" && flagOfText("fr") === "the flag of France" && flagOfText("zz") === "", "a flag in a sentence: \"the flag of the Bahamas\"");
chk(byName()[0][1] === "Afghanistan" && byName().findIndex(([c]) => c === "ax") < byName().findIndex(([c]) => c === "al"), "by name as letters are read: Åland Islands among the A's");

/* ---------------------------------------------------------------- B */
console.log("\n## B. The catalog");
const flags = D.ITEMS.filter((it) => it.country);
chk(flags.length === COUNTRIES.length && flags.every((it, i) => it.country === codes[i] && it.id === flagItemId(it.country) && flagCode(it.id) === it.country), `a flag item for every code and no other (${flags.length})`);
chk(flags.every((it) => it.slot === "flag" && it.group === "flag" && it.grade === "standard" && it.season === null && D.priceOf(it) === 50), "each in the flag slot and group, Standard, at 50, with no season");
chk(flags.every((it) => it.name === `Flag of ${flagOfText(it.country).replace(/^the flag of /, "")}`), "each named \"Flag of ...\", from the list");
chk(D.ITEMS.filter((it) => it.slot === "flag" && !it.country).every((it) => it.group === "flag"), "one flag at a time: a country flag takes a camp flag's place");
let offDays = 0;
for (let d = new Date(2026, 0, 1); d < new Date(2028, 0, 1); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
  const on = new Set(D.catalogNow(d).filter((it) => it.country).map((it) => it.id));
  if (on.size !== flags.length) offDays++;
}
chk(!offDays, "every country flag on sale on every day of 2026 and 2027");
chk(flags.every((it) => T.tradable(it.id)), "every country flag trades in Trades like any Standard item");
const plan = T.importPlan({ bought: { "flag-cc-fr": { at: "2026-11-20T00:00:00Z" }, "flag-cc-zz": { at: "2026-11-20T00:00:00Z" } }, earned: ["weekly:2026-11-16"], drops: {} }, Date.parse("2026-11-24T12:00:00Z"));
chk(plan && plan.items.some((x) => x.id === "flag-cc-fr") && !plan.items.some((x) => x.id === "flag-cc-zz"), "Trades' import takes a flag bought, and no flag of a code not on the list", JSON.stringify(plan && plan.items));

/* ---------------------------------------------------------------- C */
console.log("\n## C. The drawings and their licence");
const dir = FLAGS_OUT;
const files = existsSync(dir) ? readdirSync(dir) : [];
const svgs = files.filter((f) => f.endsWith(".svg"));
chk(FLAG_DIR === `/assets/vendor/flags-${FLAG_VERSION}/` && SPRITES_OUT.endsWith(join("src", "assets", "vendor", `flags-${FLAG_VERSION}`)), "the drawings are served from a folder named for their version");
{
  const served = existsSync(SPRITES_OUT) ? readdirSync(SPRITES_OUT) : [];
  const names = FLAG_SPRITES.map((n) => `${n}.svg`);
  chk(names.length >= 2 && served.length === names.length + 1 && names.every((n) => served.includes(n)) && served.includes("LICENSE"),
    `the folder served holds the sprites lib/og/flags.js names and the licence, and nothing else (${served.length} files)`, served.join(" "));
  const heavy = names.slice(1).filter((n) => existsSync(join(SPRITES_OUT, n)) && statSync(join(SPRITES_OUT, n)).size > 200 * 1024 && (readFileSync(join(SPRITES_OUT, n), "utf8").match(/<symbol /g) || []).length > 1);
  chk(!heavy.length, "each large flags' sprite holds at most 200 KB, or one flag", heavy.join(" "));
  const text = Object.fromEntries(names.map((n) => [n, existsSync(join(SPRITES_OUT, n)) ? readFileSync(join(SPRITES_OUT, n), "utf8") : ""]));
  const wrong = [];
  for (const c of codes) {
    const d = existsSync(join(dir, `${c}.svg`)) ? readFileSync(join(dir, `${c}.svg`), "utf8") : "";
    const large = Buffer.byteLength(d) > SMALL;
    const home = `${flagSrc(c).split("/").pop().split("#")[0]}`;
    const others = names.filter((n) => n !== home && (text[n] || "").includes(`<symbol id="${c}"`));
    if (large !== (home !== names[0]) || !d || !(text[home] || "").includes(symbolOf(c, d)) || others.length) wrong.push(c);
  }
  chk(!wrong.length, "every code is a symbol in one sprite, its drawing unchanged, the large flags past the first", wrong.join(" "));
  const small = names[0] && existsSync(join(SPRITES_OUT, names[0])) ? statSync(join(SPRITES_OUT, names[0])).size / 1024 : 0;
  chk(small > 0 && small < 160, `the small flags' sprite, which nearly every page with a flag loads, is under 160 KB (${small.toFixed(0)} KB)`);
}
chk(svgs.length === codes.length && codes.every((c) => svgs.includes(`${c}.svg`)) && files.every((f) => f === "LICENSE" || svgs.includes(f)), `one drawing for every code and no other (${svgs.length})`);
const bad = [], big = [];
let total = 0;
for (const f of svgs) {
  const s = readFileSync(join(dir, f), "utf8");
  total += s.length;
  if (!/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*viewBox="0 0 640 480"/.test(s) || /<script|\son\w+=|href="(?!#)|url\((?!#)|<foreignObject/i.test(s) || tidyFlag(s) !== s) bad.push(f);
  if (statSync(join(dir, f)).size > 200 * 1024) big.push(f);
}
chk(!bad.length, "each a 4:3 SVG as scripts/vendor-flags.mjs writes it, with no script and nothing loaded from elsewhere", bad.join(", "));
chk(!big.length, `none over 200 KB (${(total / 1024).toFixed(0)} KB in all)`, big.join(", "));
const lic = [dir, SPRITES_OUT].map((d) => (existsSync(join(d, "LICENSE")) ? readFileSync(join(d, "LICENSE"), "utf8") : "")).reduce((a, b) => (a === b ? a : ""));
chk(/The MIT License/.test(lic) && /Permission is hereby granted, free of charge/.test(lic) && !/GNU|GPL/.test(lic), "the MIT licence ships beside the drawings, and no GPL");
const notices = read("THIRD-PARTY-NOTICES.md");
chk(/\| flag-icons 7\.6\.0[^|]*\| MIT \| `src\/assets\/vendor\/flags-7\.6\.0\/` \(LICENSE\)/.test(notices), "THIRD-PARTY-NOTICES.md lists flag-icons 7.6.0, MIT, and where its licence is");
chk(/flag-icons@\$\{FLAG_VERSION\}/.test(read("scripts/vendor-flags.mjs")) && !/GPL/.test(read("scripts/vendor-flags.mjs").replace(/never from a GPL/i, "")), "scripts/vendor-flags.mjs copies them from that pinned version");
chk(/\/assets\/vendor\/flags-7\.6\.0\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/.test(read("src/_headers")), "src/_headers keeps them a year, immutable");

/* ---------------------------------------------------------------- D */
console.log("\n## D. On the picture");
const wear = (worn, size = 160) => outfitSvg({ cut: "head", face: "grin", band: "teal", worn, size });
const big1 = wear(["flag-cc-jp", "head-cap"]);
chk(big1.includes(`href="${flagSrc("jp")}"`) && /data-flag="jp"/.test(big1) && /data-outfit="wide"/.test(big1), "a country flag is worn as its own file, on a large picture");
chk(/data-flag="jp"/.test(wear(["flag-cc-jp"], 28)) && LARGE_PX === 96, "and on a small one, as every piece of gear is");
chk(!/data-flag/.test(wear(["flag-cc-ZZ", "flag-cc-../x", "flag-cc-fra"])) && !D.cleanWorn(["flag-cc-zz"], ["flag-cc-zz"]).length, "an id not shaped as a flag's draws nothing, and what is worn is cleaned against the list first");
chk(!/§/.test(big1) && /url\(#flagfold-/.test(big1), "its fold carries the picture's own seed");
const owned = ["flag-cc-fr", "flag-cc-de", "flag-flag-green", "head-cap", "neck-tags", "back-strap-olive"];
const two = D.toggleWorn(D.cleanWorn(["flag-cc-fr"], owned), "flag-cc-de", owned);
chk(two.worn.includes("flag-cc-de") && !two.worn.includes("flag-cc-fr") && two.removed.join() === "flag-cc-fr", "one flag at a time: another takes its place");
const camp = D.toggleWorn(D.cleanWorn(["flag-cc-fr"], owned), "flag-flag-green", owned);
chk(camp.worn.includes("flag-flag-green") && !camp.worn.includes("flag-cc-fr"), "a camp flag takes a country flag's place too");
chk(D.toggleWorn(D.cleanWorn(["head-cap", "neck-tags", "back-strap-olive", "flag-cc-fr"], owned), "flag-cc-de", owned).full !== true && D.gearCount(["flag-cc-fr"]) === 1, "it counts as one piece of gear");

/* ---------------------------------------------------------------- E */
console.log("\n## E. Beside the codename");
const prof = (prefs, depot) => ({ preferences: prefs, depot });
const boughtFr = { bought: { "flag-cc-fr": { at: "2026-11-20T00:00:00Z", price: 50 } } };
chk(ownFlag(prof({ outfit: ["head-cap", "flag-cc-fr"] }, boughtFr)) === "fr", "on unless turned off: the flag you wear and hold");
chk(ownFlag(prof({ outfit: ["flag-cc-fr"], codenameFlag: false }, boughtFr)) === "", "the switch off: no flag");
chk(ownFlag(prof({ outfit: ["head-cap"] }, boughtFr)) === "" && ownFlag(prof({ outfit: ["flag-cc-fr"] }, {})) === "", "nothing worn, or a flag not yours: no flag");
chk(ownFlag(prof({ outfit: ["flag-cc-fr"] }, { ...boughtFr, trades: { t1234: { at: "2026-11-22T00:00:00Z", in: [], out: ["flag-cc-fr"], coins: 20 } } })) === "", "a flag traded away: no flag");
chk(ownFlag(prof({ outfit: ["flag-cc-ke"] }, { trades: { t1234: { at: "2026-11-22T00:00:00Z", in: ["flag-cc-ke"], out: [], coins: -20 } } })) === "ke", "a flag received in a trade shows");
const outfitJs = read("src/assets/js/social/my-outfit.js");
chk(/codenameFlag === false/.test(outfitJs) && /setCodenameFlag/.test(outfitJs), "the switch is kept in the profile, on unless false");
const api = read("src/assets/js/net/api.js");
chk(/noteFlags\(body\)/.test(api) && /putMyFlag = \(flag\) =>\s*apiFetch\("\/me\/flag"/.test(api), "every answer is read for flags, and the flag is sent to PUT /me/flag");
chk(/putMyFlag\(flag\)/.test(read("src/assets/js/social/picture-account.js")) && /flagNode\(flagFor\(codename\)\)/.test(read("src/assets/js/social/rank-tag.js")), "the browser sends it with the picture, and every codename shows it");
const cache = read("src/you-cache.njk");
const flagRow = (cache.match(/\{%- if site\.accounts\.enabled %\}\s*\{#-[\s\S]*?#\}\s*<div class="glist cache-flag"[\s\S]*?\{%- endif %\}/) || [""])[0];
chk(/Show my flag beside my codename/.test(flagRow) && /<input type="checkbox" id="cache-flag-toggle"[^>]*\bchecked\b/.test(flagRow), "Your items has Show my flag beside my codename, checked, with accounts only");
const worker = read("workers/api/src/social/codename-flag.ts");
chk(/pathname === "\/me\/flag"\) return codenameFlag\.putFlag/.test(read("workers/api/src/index.ts")) && /isCountry\(raw\)/.test(worker) && /trade_holdings/.test(worker), "the account service takes a listed code or none, and checks Trades' ledger");
const ranks = read("workers/api/src/social/ranks.ts");
chk(/handle: "flagCc", from: "fromFlagCc", with: "withFlagCc"/.test(ranks) && /flagsByHandle/.test(ranks), "and stamps the flag beside every codename it names");
const mig = existsSync(join(ROOT, "workers/api/migrations/0067_codename_flag.sql")) ? read("workers/api/migrations/0067_codename_flag.sql") : "";
chk(mig.replace(/--.*$/gm, "").trim() === "ALTER TABLE users ADD COLUMN flag TEXT;", "migration 0067 adds one column and changes nothing else");

/* ---------------------------------------------------------------- F */
console.log("\n## F. The words");
const strip = (s) => s.replace(/\{#[^]*?#\}/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const guide = read("src/_includes/partials/guide/country-flags.md");
const depot = read("src/you-depot.njk");
chk(guide.includes(NOWHERE) && /in the ISO 3166-1 list/.test(guide), "the guide: every place in the ISO 3166-1 list, and a flag says nothing about where you live");
chk(/\{% if site\.accounts\.enabled %\} While you wear one, a small flag shows beside your codename[^{]*Turn off Show my flag beside my codename[^{]*\{% endif %\}/.test(guide), "the guide says how to turn the flag beside the codename off, with accounts only");
chk(read("src/assets/js/panels/depot.js").includes("in ISO 3166-1. A flag says nothing about where you live.") && /\["Country flags", "[^"]*A flag says nothing about where you live/.test(depot), "the Shop's shelf of country flags and its help say it");
chk(/\["Country flags", "[^"]*A flag says nothing about where you live/.test(cache), "Your items' help says it");
chk(/flags: COUNTRIES\.length/.test(read("src/_data/depotArt.js")) && /byName\(\)/.test(read("src/assets/js/panels/depot.js")), "the Shop's country flags are the list's own");
const priv = read("src/privacy.md");
const privPara = (priv.match(/\*\*Your flag beside your codename\.\*\*[^\n]*/) || [""])[0];
const acctStart = priv.indexOf('{% if site.accounts.enabled %}<h2 id="site-totals">'), acctEnd = priv.indexOf("{% endif %}## Cookies");
const at = priv.indexOf("**Your flag beside your codename.**");
chk(privPara && /Show my flag beside my codename, in You → Gear → Your items, starts on; turn it off/.test(privPara) && /says nothing about where you live/.test(privPara) && at > acctStart && at < acctEnd, "the privacy page says what is kept and how to turn it off, with accounts only");
const entry = existsSync(join(ROOT, "src/changelog/release-flags.md")) ? read("src/changelog/release-flags.md") : (readdirSync(join(ROOT, "src/changelog")).map((f) => read(`src/changelog/${f}`)).find((s) => /^title: "Country flags"$/m.test(s)) || "");
chk(/^title: "Country flags"$/m.test(entry) && /^date: 2026-11-24$/m.test(entry) && /\{% if site\.accounts\.enabled -%\}\n- New: While you wear a country flag/.test(entry) && !/Apple|service|gate|deploy|migration/i.test(entry), "What's new: the entry, the codename's line with accounts only, nothing behind the scenes");
const words = [guide, depot, cache, privPara, entry, read("src/assets/js/panels/depot.js"), read("src/assets/js/panels/cache.js")].map(strip);
chk(!words.some((s) => DASH.test(s)), "no dash in the site's words");
chk(!/\b(nationality|citizen|where you are from|your country)\b/i.test(words.join(" ")), "nothing says a flag is where a person is from");

/* ---------------------------------------------------------------- G */
console.log("\n## G. The weight");
const kb = (p) => statSync(join(ROOT, p)).size / 1024;
chk(kb("src/assets/js/engine/countries.js") < 10 && kb("src/assets/js/social/name-flags.js") < 5 && kb("lib/og/flags.js") < 3, `the list ${kb("src/assets/js/engine/countries.js").toFixed(1)} KB, the codename's part ${kb("src/assets/js/social/name-flags.js").toFixed(1)} KB, the addresses ${kb("lib/og/flags.js").toFixed(1)} KB`);
const staticImport = /^import[^;]*from\s+["'][^"']*countries\.js["']/m;
chk(!staticImport.test(read("lib/og/outfit.js")) && !staticImport.test(read("lib/og/flags.js")) && !staticImport.test(read("src/assets/js/social/name-flags.js")) && /import\("\.\.\/engine\/countries\.js"\)/.test(read("src/assets/js/social/name-flags.js")), "a picture loads no list of names, and a codename loads it only when a flag shows");
const srcPages = ["src/_includes/layouts/base.njk", "src/assets/js/main.js"].filter((p) => existsSync(join(ROOT, p))).map(read).join("\n");
chk(!/flags-7\.6\.0|vendor\/flags/.test(srcPages), "no flag drawing on every page");

/* ------------------------------------------------------------ build */
const built = existsSync(join(SITE, "index.html"));
/* The meta tag, in either order of its attributes, quoted or not (the
   build minifies its HTML). */
const apiOf = (html) => /<meta\b(?=[^>]*\bname=["']?gt-api["'\s>])(?=[^>]*\bcontent=["']?[^"'\s>]+)[^>]*>/i.test(html);
let ACC = false;
if (!built) console.log("\n(no _site: the build checks and the browser checks H are skipped)");
else {
  const site = (p) => (existsSync(join(SITE, p)) ? readFileSync(join(SITE, p), "utf8") : "");
  ACC = apiOf(site("index.html"));
  console.log(`\n## The build, with accounts ${ACC ? "on" : "off"}`);
  const dep = site("you/shop/index.html"), cch = site("you/items/index.html"), prv = site("privacy/index.html");
  chk(/data-depot-catalog/.test(dep) && !/depot-flags/.test(dep), "the Shop: the flags stand on a shelf, with no sheet of their own to find them in");
  chk(FLAG_SPRITES.every((n) => existsSync(join(SITE, `assets/vendor/flags-${FLAG_VERSION}/${n}.svg`))) && existsSync(join(SITE, `assets/vendor/flags-${FLAG_VERSION}/LICENSE`)), "the sprites and their licence are served");
  const every = ["index.html", GUIDE_ALL_FILE, "you/index.html"].map(site).join("\n");
  chk(!/flags-7\.6\.0\/(?:[a-z]{2}|flags-[sl]-[0-9a-f]+)\.svg/.test(every + dep + cch), "no page names a flag drawing in its HTML: each is loaded only where one shows");
  if (ACC) chk(/id="?cache-flag-toggle"?[\s>]/.test(cch) && /Your flag beside your codename/.test(prv), "with accounts: Your items' switch and the privacy paragraph");
  else chk(!/cache-flag-toggle/.test(cch) && !/beside your codename/.test(prv + site(GUIDE_ALL_FILE)), "without accounts: no switch, and no word of a codename's flag");
}

/* ------------------------------------------------------------ browser */
if (B && built) {
  console.log("\n## H. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const ME = "BrassKestrel482";
  async function open(path, { width = 390, theme = "light", own = [], worn = [], codenameFlag } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    const flagLoads = [];
    p.on("request", (r) => { if (/\/assets\/vendor\/flags-[^/]+\/flags-[sl]-[0-9a-f]+\.svg$/.test(r.url())) flagLoads.push(r.url()); });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    if (ACC) await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
    await p.evaluate(async ({ own, worn, codenameFlag }) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => {
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", outfit: worn, ...(codenameFlag === false ? { codenameFlag: false } : {}) };
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(Date.now() - 864e5).toISOString(), price: 50 }])), banked: {}, drops: {} };
        return x;
      });
    }, { own, worn, codenameFlag });
    flagLoads.length = 0;
    await p.goto(`${B}${path}`, { waitUntil: "load" });
    return { ctx, p, flagLoads };
  }
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p, flagLoads } = await open("/you/shop/", { width, theme, own: ["flag-cc-fr"] });
      await p.waitForSelector("#depot-sec-country .depot-item", { timeout: 10000 }).catch(() => {});
      chk(flagLoads.length === 0, `the Shop (${where}) loads no flag before its shelf comes near`, flagLoads.length);
      /* The Country flags shelf, whole. */
      await p.click("#depot-sec-country [data-shelf-all]");
      const size = p.viewportSize();
      await p.setViewportSize({ width: size.width, height: 60000 });
      await p.waitForFunction((n) => document.querySelectorAll("#depot-row-country [data-art] svg").length >= n, COUNTRIES.length - 1, { timeout: 40000, polling: 200 }).catch(() => {});
      await p.setViewportSize(size);
      const got = await p.evaluate(() => {
        const s = document.getElementById("depot-sec-country");
        const targets = [...s.querySelectorAll("button, a, input")].filter((a) => a.getClientRects().length).map((a) => { const r = a.getBoundingClientRect(); return [a.textContent.trim().slice(0, 30), Math.round(r.height), Math.round(r.width)]; });
        const names = [...s.querySelectorAll(".depot-item__name")].map((x) => x.textContent);
        return {
          rows: names.length, drawn: s.querySelectorAll("[data-art] svg").length, first: names.slice(0, 3).join("|"),
          sorted: names.every((x, i) => !i || names[i - 1].localeCompare(x, "en", { sensitivity: "base" }) <= 0),
          owned: !!s.querySelector("#item-flag-cc-fr, [data-owned]") || names.includes("France"),
          count: s.querySelector(".depot-sec__count").textContent,
          prices: [...s.querySelectorAll(".depot-item__price")].every((x) => x.textContent.trim() === "50"),
          note: s.querySelector(".depot-sec__sub").textContent,
          small44: targets.filter((t) => t[1] < 44 || t[2] < 44),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });
      chk(got.rows === COUNTRIES.length - 1 && got.drawn === got.rows && got.sorted, `every flag you can still buy, drawn, by name (${got.rows})`, JSON.stringify(got));
      chk(!got.owned && got.prices && got.count === `${COUNTRIES.length - 1}`, "a flag you own is not on the shelf and is not counted; each says its price", JSON.stringify([got.owned, got.count]));
      chk(got.note.includes("A flag says nothing about where you live."), "the shelf says it once, over the flags", got.note);
      chk(flagLoads.length > 0 && flagLoads.length <= FLAG_SPRITES.length && new Set(flagLoads).size === flagLoads.length, `the flags come from their sprites, each fetched once (${flagLoads.length})`);
      chk(!got.small44.length && !got.wide, "every target 44 px or more, and no sideways scroll", JSON.stringify(got.small44));
      await p.fill("#depot-find", "cote");
      await p.waitForTimeout(150);
      const found = await p.evaluate(() => ({ rows: [...document.querySelectorAll("[data-depot-find-list] .depot-item__name")].map((x) => x.textContent), st: document.querySelector("[data-depot-found]").textContent }));
      chk(found.rows.join() === "Flag of Côte d'Ivoire" && found.st === "1 thing found.", "Find by name, blind to accents and case, finds Côte d'Ivoire", JSON.stringify(found));
      await p.fill("#depot-find", "qqq");
      await p.waitForTimeout(150);
      chk(/Try a shorter part of it\./.test(await p.textContent("[data-depot-found]")), "no match says what to do next");
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `flags-${width}-${theme}.png`) });
      await ctx.close();
    }
  }
  {
    const { ctx, p } = await open("/you/items/", { width: 390, own: ["flag-cc-jp"], worn: ["flag-cc-jp"] });
    await p.waitForTimeout(600);
    /* With a pole drawn (accounts), the worn flag is the pole and no second
       flag is drawn inside the picture (December 7, 2026); with none, it is
       drawn on the picture. */
    chk(await p.evaluate((acc) => acc ? !!document.querySelector('[data-cache-preview] .disc__pole[data-flag="jp"]') && !document.querySelector('[data-cache-preview] svg use[data-flag]') : !!document.querySelector('[data-cache-preview] svg use[data-flag="jp"]'), ACC), "Your items: your picture wears the flag (on its pole with accounts, on the picture without)");
    if (ACC) {
      chk(await p.isChecked("#cache-flag-toggle") && await p.isVisible("#cache-flag-toggle").catch(() => true), "Show my flag beside my codename is there, and on");
      const line = await p.evaluate(async (me) => {
        const r = await import("/assets/js/social/rank-tag.js");
        /* The same copy of the module rank-tag.js uses: the build gives
           imports a version in their address, and another address is
           another copy, with its own list of flags. */
        const nUrl = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/name-flags\.js/.test(u)) || "/assets/js/social/name-flags.js";
        const n = await import(nUrl);
        n.noteFlags({ rows: [{ handle: "OtherPerson12", flagCc: "ke" }] });
        const a = r.codenameNode(me, 3), b = r.codenameNode("OtherPerson12", 3);
        document.body.append(a, document.createElement("br"), b);
        const img = a.querySelector(".name-flag"), name = a.querySelector(".codename");
        const ri = img && img.getBoundingClientRect(), rn = name.getBoundingClientRect();
        return { mine: img && img.dataset.flag, other: (b.querySelector(".name-flag") || {}).dataset?.flag, oneLine: !!ri && Math.abs((ri.top + ri.bottom) / 2 - (rn.top + rn.bottom) / 2) < 8 };
      }, ME);
      chk(line.mine === "jp" && line.other === "ke" && line.oneLine, "a codename shows its flag after it, on its own line", JSON.stringify(line));
      await p.click("label:has(#cache-flag-toggle)");
      await p.waitForTimeout(200);
      const off = await p.evaluate(async (me) => {
        const r = await import("/assets/js/social/rank-tag.js");
        const { getActive } = await import("/assets/js/profiles.js");
        return { pref: getActive().preferences.codenameFlag, img: !!r.codenameNode(me, 3).querySelector(".name-flag") };
      }, ME);
      chk(off.pref === false && !off.img, "turned off, your codename shows no flag", JSON.stringify(off));
    }
    if (SHOTS) await p.screenshot({ path: join(SHOTS, "flags-cache.png") });
    await ctx.close();
  }
  /* The pole stands at the picture's left (release 252; the owner,
     November 30, 2026: "to the left of the user icon pic not the
     right"): at every size it shows, its box, flag included, lies left
     of the disc's, clear of the rank's patch, inside the room the disc
     takes at its left, at 390 and 1440 px, light and dark. */
  /* What the picture wears is sent as the flag is, each by itself (December 22, 2026): a change of outfit alone sends PUT /me/worn and
     nothing else, and Show what I wear, off, sends an empty list. */
  if (ACC) {
    const { ctx, p } = await open("/you/items/", { own: ["flag-cc-jp", "head-cap", "neck-tags", "cursor-pencil"], worn: ["flag-cc-jp", "head-cap"] });
    const api = await p.evaluate(() => new URL(document.querySelector('meta[name="gt-api"]').content).origin);
    const sent = [];
    await p.route((u) => u.origin === api, async (route) => {
      const q = route.request(), path = new URL(q.url()).pathname, h = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" };
      if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: h });
      if (/^\/me\/(picture|flag|worn|body)$/.test(path)) { sent.push(`${path} ${q.postData()}`); return route.fulfill({ status: 200, contentType: "application/json", headers: h, body: "{}" }); }
      if (path === "/auth/me") return route.fulfill({ status: 200, contentType: "application/json", headers: h, body: JSON.stringify({ user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) });
      return route.fulfill({ status: 404, contentType: "application/json", headers: h, body: '{"error":"not_found","message":"Not here."}' });
    });
    await p.reload({ waitUntil: "load" });
    const until = async (n) => { for (let t = 0; t < 80 && sent.length < n; t++) await p.waitForTimeout(100); await p.waitForTimeout(700); return sent.splice(0); };
    const first = await until(3);
    chk(first.length === 3 && first.includes('/me/flag {"flag":"jp"}') && first.includes('/me/worn {"worn":["head-cap"]}'), "signed in, the browser sends the picture, the flag, and what the picture wears, and no body for a person who never chose one", first.join(" | "));
    const outfit = (fn) => p.evaluate(async (f) => { const u = performance.getEntriesByType("resource").map((e) => e.name).find((x) => /\/assets\/js\/social\/my-outfit\.js/.test(x)) || "/assets/js/social/my-outfit.js"; const m = await import(u); f === "wear" ? m.setWorn(["flag-cc-jp", "head-cap", "neck-tags", "cursor-pencil"]) : m.setShowWorn(false); }, fn);
    await outfit("wear");
    const second = await until(1);
    chk(second.length === 1 && /^\/me\/worn \{"worn":\["head-cap","neck-tags"\]\}$/.test(second[0]), "a change of outfit alone sends what is worn, with no cursor and no flag in it, and nothing else", second.join(" | "));
    /* The body of the character travels the same way (plans/gorilla-body.md): sent when it changes and never otherwise, the plain body as none, and none while the switch is off. */
    const body = (parts) => p.evaluate(async (b) => { const u = performance.getEntriesByType("resource").map((e) => e.name).find((x) => /\/assets\/js\/social\/my-body\.js/.test(x)) || "/assets/js/social/my-body.js"; (await import(u)).setMyBody(b); }, parts);
    await body({ coat: "moss" });
    const coat = await until(1);
    chk(coat.length === 1 && coat[0] === '/me/body {"body":"b1:oak:kkkkk:moss:-:-:ready"}', "a coat chosen sends the body, and nothing else", coat.join(" | "));
    await body({ coat: "moss" });
    await p.reload({ waitUntil: "load" });
    const same = await until(1);
    chk(same.length === 0, "the same body, and a page opened again, send nothing", same.join(" | "));
    await outfit("off");
    const third = await until(2);
    chk(third.length === 2 && third.includes('/me/worn {"worn":[]}') && third.includes('/me/body {"body":""}'), "and Show what I wear, off, sends an empty list and no body", third.join(" | "));
    await p.evaluate(async () => { const u = performance.getEntriesByType("resource").map((e) => e.name).find((x) => /\/assets\/js\/social\/my-outfit\.js/.test(x)) || "/assets/js/social/my-outfit.js"; (await import(u)).setShowWorn(true); });
    const back = await until(2);
    await body({ coat: "ink" });
    const plain = await until(1);
    chk(back.includes('/me/body {"body":"b1:oak:kkkkk:moss:-:-:ready"}') && plain.length === 1 && plain[0] === '/me/body {"body":""}', "the switch on again sends it, and the plain body is sent as none", `${back.join(" | ")} // ${plain.join(" | ")}`);
    /* Another person's head wears the coat the service sent beside their picture; an orangutan keeps its own hair; and an answer without a body takes the coat off again. */
    const others = await p.evaluate(async () => {
      const at = (f) => import(performance.getEntriesByType("resource").map((e) => e.name).find((x) => x.includes(f)) || f);
      const { fillDisc } = await at("/assets/js/social/person.js"), { noteWorn } = await at("/assets/js/social/worn.js");
      const draw = async (handle, pic) => { const el = document.createElement("span"); el.className = "disc"; document.body.append(el); fillDisc(el, handle, pic, 0); await new Promise((r) => setTimeout(r, 300)); const svg = el.querySelector("svg"), out = { coat: svg ? svg.dataset.coat || "" : "none", fill: svg ? getComputedStyle(svg.querySelector('[data-part]')).fill : "" }; el.remove(); return out; };
      noteWorn({ people: [{ handle: "QuietHeron", pic: "m:head:grin:teal", body: "b1:reed:kkkkk:plum:-:-:proud" }, { handle: "TallOtter", pic: "m:head:grin:teal:orangutan", body: "b1:oak:kkkkk:moss:-:-:ready" }, { handle: "PlainFinch", pic: "m:head:grin:teal" }, { handle: "OddWren", pic: "m:head:grin:teal", body: "<b>x" }] });
      const a = await draw("QuietHeron", "m:head:grin:teal"), o = await draw("TallOtter", "m:head:grin:teal:orangutan"), n = await draw("PlainFinch", "m:head:grin:teal"), odd = await draw("OddWren", "m:head:grin:teal");
      noteWorn({ handle: "QuietHeron", pic: "m:head:grin:teal" });
      const after = await draw("QuietHeron", "m:head:grin:teal");
      return { a, o, n, odd, after };
    });
    chk(others.a.coat === "plum" && others.a.fill === "rgb(77, 49, 82)" && others.o.coat === "" && others.n.coat === "" && others.odd.coat === "" && others.after.coat === "" && others.n.fill !== others.a.fill, "another person's head wears the coat sent beside their picture; an orangutan, a person with none, and a value that does not read are drawn as today; and the coat leaves when an answer no longer carries it", JSON.stringify(others));
    /* Your own picture beside your codename is the one the header shows, whatever an answer says of it, and it follows a new one. */
    const own = await p.evaluate(async (me) => {
      const at = (f) => import(performance.getEntriesByType("resource").map((e) => e.name).find((x) => x.includes(f)) || f);
      const { discNode } = await at("/assets/js/social/person.js"), pics = await at("/assets/js/social/my-picture.js");
      const rows = [discNode(me, "", null), discNode(me, "", "m:head:grin:red"), discNode("OtherPerson12", "", null)];
      document.body.append(...rows);
      const wait = () => new Promise((r) => setTimeout(r, 900)), look = () => rows.map((d) => d.dataset.held || d.textContent);
      await wait(); const now = pics.shownPicture(), a = look();
      pics.setMyPicture("m:head:calm:teal"); await wait();
      return { now, a, b: look() };
    }, ME);
    chk(own.now && own.a[0].startsWith(own.now + "|") && own.a[1].startsWith(own.now + "|") && own.a[2] === "O" && own.b[0].startsWith("m:head:calm:teal|") && own.b[1] === own.b[0], "your own picture shows beside your codename when an answer has none or an old one, and follows a new one; nobody else's is guessed", JSON.stringify(own));
    await ctx.close();
  }

  if (ACC) {
    for (const theme of ["light", "dark"]) for (const width of [390, 1440]) {
      const { ctx, p } = await open("/you/items/", { width, theme, own: ["flag-cc-jp"], worn: ["flag-cc-jp"] });
      await p.waitForTimeout(400);
      const got = await p.evaluate(async (me) => {
        /* The page's own copy of person.js (the build versions its
           imports), so the flags it knows are the page's. */
        const url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/person\.js/.test(u)) || "/assets/js/social/person.js";
        const person = await import(url);
        /* Wait until the flag seeded into this browser reads back (rank-tag.js,
           flagFor) before drawing: under load the page's own start may still
           be settling the profile, and a disc drawn then has no pole. */
        {
          const rtUrl = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/rank-tag\.js/.test(u)) || "/assets/js/social/rank-tag.js";
          const rt = await import(rtUrl);
          const who = typeof me === "string" ? me : (me && me.me) || "";
          for (let t = 0; t < 100 && !rt.flagFor(who); t++) await new Promise((r) => setTimeout(r, 100));
        }
        const host = document.createElement("div");
        host.style.cssText = "position:absolute;left:0;top:0;width:100%;padding:60px 0 20px 0;display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px;background:var(--bg-0);z-index:9999";
        document.body.append(host);
        const sizes = [24, 28, 32, 40, 48, 64, 96, 120];
        const discs = sizes.map((px) => {
          const d = document.createElement("span");
          d.className = px < 28 ? "disc disc--small" : "disc";
          d.style.cssText = `display:inline-grid;width:${px}px;height:${px}px`;
          host.append(d);
          person.fillDisc(d, me, "m:head:grin:teal", 3);
          d.style.width = `${px}px`; d.style.height = `${px}px`; d.style.display = "inline-grid";
          return d;
        });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 200));
        return discs.map((d, i) => {
          const pole = d.querySelector(":scope > .disc__pole");
          const shown = !!pole && getComputedStyle(pole).display !== "none";
          const b = d.getBoundingClientRect();
          if (!shown) return { px: sizes[i], shown };
          const r = pole.getBoundingClientRect(), f = pole.querySelector("svg").getBoundingClientRect();
          const patch = d.querySelector(":scope > .disc__patch svg");
          const q = patch && getComputedStyle(patch.parentElement).display !== "none" ? patch.getBoundingClientRect() : null;
          const meets = q ? Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0.5 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 0.5 : false;
          const room = parseFloat(getComputedStyle(d).marginLeft) || 0;
          return { px: sizes[i], shown, left: r.right <= b.left + 0.5 && f.right <= b.left + 0.5, patch: meets, room: room + 0.5 >= b.left - r.left, gap: Math.round(b.left - r.right) };
        });
      }, ME);
      const where = `${theme}, ${width} px`;
      const shownAt = got.filter((g) => g.shown).map((g) => g.px);
      chk(!got[0].shown && shownAt.join() === "28,32,40,48,64,96,120", `the pole (${where}) shows on every picture of 28 px and up, none smaller`, JSON.stringify(got));
      chk(got.filter((g) => g.shown).every((g) => g.left), `its box and its flag lie left of the picture at every size (${where})`, JSON.stringify(got));
      chk(got.filter((g) => g.shown).every((g) => !g.patch && g.room), `clear of the rank's patch, inside the room the picture takes at its left (${where})`, JSON.stringify(got));
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `flags-pole-${width}-${theme}.png`) });
      await ctx.close();
    }
  }
  /* A board's row (the owner, December 17, 2026: "Flag covers the number"):
     on a real leaderboard row, with the page's own CSS, the pole of a
     picture that wears a flag stands clear of the rank's number, on the
     plain row and on your own, at 320, 390 and 1440 px. */
  if (ACC) {
    for (const width of [320, 390, 1440]) {
      const { ctx, p } = await open("/leaderboards/", { width, theme: "light", own: ["flag-cc-jp"], worn: ["flag-cc-jp"] });
      await p.waitForTimeout(300);
      const got = await p.evaluate(async (me) => {
        const url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/person\.js/.test(u)) || "/assets/js/social/person.js";
        const person = await import(url);
        /* Wait until the flag seeded into this browser reads back (rank-tag.js,
           flagFor) before drawing: under load the page's own start may still
           be settling the profile, and a disc drawn then has no pole. */
        {
          const rtUrl = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/rank-tag\.js/.test(u)) || "/assets/js/social/rank-tag.js";
          const rt = await import(rtUrl);
          const who = typeof me === "string" ? me : (me && me.me) || "";
          for (let t = 0; t < 100 && !rt.flagFor(who); t++) await new Promise((r) => setTimeout(r, 100));
        }
        const t = document.createElement("table");
        t.className = "lb-grid";
        t.style.cssText = "position:absolute;left:0;top:0;width:100%;background:var(--bg-0);z-index:9999";
        const body = document.createElement("tbody");
        t.append(body);
        const rows = [1, 12].map((n, i) => {
          const tr = document.createElement("tr");
          tr.className = "lb__row" + (i ? "" : " is-me");
          tr.innerHTML = `<td class="lb__rank"><span class="lb__n${n <= 3 ? ` lb__medal lb__medal--${n}` : ""}">${n}</span></td><th class="lb__who" scope="row"><span class="lb__disc" aria-hidden="true"></span><span class="lb__who-line"><button type="button" class="lb__open"><span class="codename">AmberHeron101</span></button></span></th><td class="lb__num lb__wpm">83.20</td>`;
          body.append(tr);
          person.fillDisc(tr.querySelector(".lb__disc"), me, "m:head:grin:teal", 3);
          return tr;
        });
        document.body.append(t);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 250));
        return rows.map((tr) => {
          const pole = tr.querySelector(".lb__disc > .disc__pole");
          const n = tr.querySelector(".lb__n").getBoundingClientRect();
          if (!pole || getComputedStyle(pole).display === "none") return { shown: false };
          const r = pole.getBoundingClientRect();
          return { shown: true, clear: r.left >= n.right - 0.5, gap: +(r.left - n.right).toFixed(1) };
        });
      }, ME);
      chk(got.every((g) => !g.shown || g.clear), `a board's row (${width} px): the flag's pole stands clear of the rank's number`, JSON.stringify(got));
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `flags-board-row-${width}.png`) });
      await ctx.close();
    }
  }
  /* One standard for the pole's distance (December 7, 2026; the owner:
     "the flag placement like that should be standard across the site"):
     wherever a pole shows, the flag's box stands max(3 px, 9.7% of the
     picture's width) from its edge, as on You's head, whatever the page
     or the picture's size. Measured on real pages with their own CSS: You
     (its head's picture, 120 px), the leaderboards, the practice page's
     results line, and the rest of the picture classes. */
  if (ACC) {
    const places = [
      ["/you/items/", [["you head", "you-head__pic", "disc disc--you"], ["picture", "", "disc"], ["big", "", "disc disc--big"]]],
      ["/leaderboards/", [["leaderboard row", "", "lb__disc"], ["big", "", "disc disc--big"]]],
      ["/practice/", [["results line", "results__who-line", "disc results__who-pic"], ["huge", "", "disc disc--huge"]]],
    ];
    for (const width of [320, 390, 1440]) {
      const seen = [];
      for (const [path, kinds] of places) {
        const { ctx, p } = await open(path, { width, theme: "light", own: ["flag-cc-jp"], worn: ["flag-cc-jp"] });
        await p.waitForTimeout(300);
        const got = await p.evaluate(async ({ me, kinds }) => {
          const url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/person\.js/.test(u)) || "/assets/js/social/person.js";
          const person = await import(url);
        /* Wait until the flag seeded into this browser reads back (rank-tag.js,
           flagFor) before drawing: under load the page's own start may still
           be settling the profile, and a disc drawn then has no pole. */
        {
          const rtUrl = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/rank-tag\.js/.test(u)) || "/assets/js/social/rank-tag.js";
          const rt = await import(rtUrl);
          const who = typeof me === "string" ? me : (me && me.me) || "";
          for (let t = 0; t < 100 && !rt.flagFor(who); t++) await new Promise((r) => setTimeout(r, 100));
        }
          const host = document.createElement("div");
          host.style.cssText = "position:absolute;left:0;top:0;width:100%;padding:60px 20px 20px 70px;display:flex;flex-wrap:wrap;align-items:flex-start;gap:70px;background:var(--bg-0);z-index:9999";
          document.body.append(host);
          const discs = kinds.map(([name, wrap, cls]) => {
            const w = wrap ? document.createElement("span") : host;
            if (wrap) { w.className = wrap; host.append(w); }
            const d = document.createElement("span");
            d.className = cls;
            w.append(d);
            person.fillDisc(d, me, "m:head:grin:teal", 3);
            return [name, d];
          });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          await new Promise((r) => setTimeout(r, 250));
          return discs.map(([name, d]) => {
            const pole = d.querySelector(":scope > .disc__pole");
            const b = d.getBoundingClientRect();
            if (!pole || getComputedStyle(pole).display === "none") return { name, px: Math.round(b.width), shown: false };
            const r = pole.getBoundingClientRect();
            return { name, px: Math.round(b.width), shown: true, gap: +(b.left - r.right).toFixed(1), want: +Math.max(3, b.width * 0.097).toFixed(1), line: +(b.left - r.left).toFixed(1) };
          });
        }, { me: ME, kinds });
        for (const g of got) seen.push({ path, ...g });
        await ctx.close();
      }
      chk(seen.every((g) => g.shown && Math.abs(g.gap - g.want) <= 1), `the flag's pole stands the same share of the picture's width from its edge in every place (${width} px): ${seen.map((g) => `${g.name} ${g.px} px, ${g.gap} px`).join("; ")}`, JSON.stringify(seen));
    }
  }
  /* On You, where a person's picture is their character's head, the whole
     body stands in the picture's place and the round picture is hidden
     (release 968), and with it the pole that stood beside it. The flag is
     not lost: it is one of the things the picture wears, and the body wears
     the same things, so the body flies it on a pole behind its head. Held
     here so that it stays so: with a flag worn, the body on You shows it,
     whole and inside the body's own frame; with none worn, it shows none. */
  for (const width of [390, 1440]) {
    const seen = async (worn) => {
      const { ctx, p } = await open("/menu/you/", { width, theme: "light", own: ["flag-cc-jp", "head-cap"], worn });
      await p.waitForFunction(() => { const s = document.querySelector("[data-you-body] svg"); return s && s.getBoundingClientRect().height > 20; }, null, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(700);
      const got = await p.evaluate(() => {
        const link = document.querySelector(".you-head__pic"), body = document.querySelector("[data-you-body] svg"), flag = body && body.querySelector('[data-gear^="flag-"]');
        const b = body && body.getBoundingClientRect(), f = flag && flag.getBoundingClientRect();
        return { alone: !!link && link.hasAttribute("data-body-alone"), body: !!body, flag: flag ? flag.dataset.gear : "", size: f ? [Math.round(f.width), Math.round(f.height)] : [0, 0], inside: !!(b && f && f.left >= b.left - 1 && f.top >= b.top - 1 && f.right <= b.right + 1 && f.bottom <= b.bottom + 1), cap: !!(body && body.querySelector('[data-gear="head-cap"]')) };
      });
      await ctx.close(); return got;
    };
    const flown = await seen(["flag-cc-jp", "head-cap"]), none = await seen(["head-cap"]);
    chk(flown.alone && flown.body && flown.flag === "flag-cc-jp" && flown.size[0] > 6 && flown.size[1] > 6 && flown.inside && flown.cap, `You at ${width} px: where the body stands in the picture's place, it flies the flag the picture wears, whole and inside its frame`, JSON.stringify(flown));
    chk(none.alone && none.body && none.flag === "" && none.cap, `and with no flag worn it flies none`, JSON.stringify(none));
  }

  /* A flag a person wears is the pole beside the picture, and only that
     (the owner, December 7, 2026: "something on this page is overriding
     the flag placement ... it glitches and resets"). Where a pole is
     drawn, the dressed picture holds no second flag inside its SVG, and
     the pole's box does not change when the gear arrives. */
  if (ACC) {
    for (const [name, path, wrap, cls, px] of [
      ["You's head", "/you/items/", "you-head__pic", "disc disc--you", 120],
      ["the picture page", "/you/items/", "", "disc cache-wear__pic", 144],
    ]) {
      const { ctx, p } = await open(path, { width: 1440, theme: "light", own: ["flag-cc-jp"], worn: ["flag-cc-jp"] });
      await p.waitForTimeout(300);
      const got = await p.evaluate(async ({ me, wrap, cls, px }) => {
        const url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/person\.js/.test(u)) || "/assets/js/social/person.js";
        const person = await import(url);
        /* Wait until the flag seeded into this browser reads back (rank-tag.js,
           flagFor) before drawing: under load the page's own start may still
           be settling the profile, and a disc drawn then has no pole. */
        {
          const rtUrl = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/social\/rank-tag\.js/.test(u)) || "/assets/js/social/rank-tag.js";
          const rt = await import(rtUrl);
          const who = typeof me === "string" ? me : (me && me.me) || "";
          for (let t = 0; t < 100 && !rt.flagFor(who); t++) await new Promise((r) => setTimeout(r, 100));
        }
        const host = document.createElement("div");
        host.style.cssText = "position:absolute;left:0;top:0;width:100%;padding:60px 20px 20px 120px;display:flex;background:var(--bg-0);z-index:9999";
        document.body.append(host);
        const w = wrap ? document.createElement("span") : host;
        if (wrap) { w.className = wrap; host.append(w); }
        const d = document.createElement("span");
        d.className = cls;
        w.append(d);
        /* A picture of the size You's head and the picture page draw it at,
           whichever page's CSS sizes it. */
        const size = () => { for (const k of ["width", "height"]) d.style.setProperty(k, px + "px", "important"); };
        const box = () => {
          const pole = d.querySelector(":scope > .disc__pole");
          if (!pole || getComputedStyle(pole).display === "none") return null;
          const r = pole.getBoundingClientRect(), b = d.getBoundingClientRect();
          return [r.left - b.left, r.top - b.top, r.width, r.height].map((n) => +n.toFixed(1));
        };
        person.fillDisc(d, me, "m:head:grin:teal", 3);
        size();
        await new Promise((r) => setTimeout(r, 300));
        const before = box();
        person.fillDisc(d, me, "m:head:grin:teal", 3, ["flag-cc-jp", "back-antenna-pennant"]);
        size();
        const t0 = Date.now();
        while (d.dataset.pic !== "outfit" && Date.now() - t0 < 5000) await new Promise((r) => setTimeout(r, 50));
        await new Promise((r) => setTimeout(r, 300));
        return { size: Math.round(d.getBoundingClientRect().width), before, after: box(), dressed: d.dataset.pic === "outfit", flagsInside: d.querySelectorAll("svg use[data-flag]").length, poles: d.querySelectorAll(":scope > .disc__pole").length };
      }, { me: ME, wrap, cls, px });
      chk(got.size >= 96 && got.dressed && got.flagsInside === 0 && got.poles === 1 && !!got.before && JSON.stringify(got.before) === JSON.stringify(got.after), `${name}: a dressed picture that wears a flag shows it on the pole only, and the pole does not move when the gear arrives`, JSON.stringify(got));
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built) console.log("\n(BASE_URL not set: the browser checks H are skipped)");

/* Release 296: "A flag says nothing about where you live" is said once on each page, in its i box, not under the picker or the switch. */
{
  const depotPage = read("src/you-depot.njk"), cachePage = read("src/you-cache.njk");
  const visible = (t) => t.replace(/\{#[\s\S]*?#\}/g, "").replace(/\{%-? set (?:depotHelp|cacheHelp) = \[[\s\S]*?\n\s*\] %\}/g, "");
  chk(!/says nothing about where you live/.test(visible(depotPage)) && !/says nothing about where you live/.test(visible(cachePage)), "no sentence on the Shop or Your items says it outside the i box");
  chk((depotPage.match(/says nothing about where you live/g) || []).length === 1 && (cachePage.match(/says nothing about where you live/g) || []).length === 1, "each page says it once, in its i box");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
