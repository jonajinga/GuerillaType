#!/usr/bin/env node
/* check-shared-test: release 45, shared test links (TODO.md, item 45;
   plans/boards.md, release 45; engine/shared-test.js, pages/test-link.js,
   the head's early script in partials/practice/early-data.njk and the
   line in partials/practice/typing-shell.njk).

   Node:
     A. The link round-trips the setup: a timed, word, or quote test, from
        the practice page or the home page, becomes /practice/ with its
        mode, length, word list, punctuation, numbers, and modifiers and
        shared=1, and reads back as the same setup; nothing else in the
        address travels (no #, no id of a quote, no rules).
     B. Refused for a person's own words: one of your texts, a chapter of
        one, one of your word lists, or a modifier that mixes one in;
        with a plain message that says what to do instead. A link that
        names one anyway reads as refused.
     C. Only a test anyone can take the same way: never a lesson, a
        drill, a book, a challenge, a ranked run, a duel, dictation,
        endurance, zen, adaptive practice, Training, or a quote from your
        favorites or a collection.
     D. Never the rules: the practice settings a run's link carries for
        its replay (share/codec.js) are not in a test's link.
     E. The head's early script reads a link as the module does: marks
        the page "test" or "refused", and a refused link loses its query
        before anything else reads it.
     F. The sources: Share this test under Share in the card's More menu;
        the line above the text with its two sentences and Pin (the
        pin); the share sheet's note for a test; test-link.js
        writes no setting; and the sentences this gate pins.
     G. With a build in _site: the typing page carries the line, hidden
        until a link opens it.
   Browser (BASE_URL), signed out, at 1440 and 390 px:
     H. Opening a test link sets up its test (the words, the word list,
        punctuation), shows the line above the text from the first paint
        (the text does not move), and offers Pin, 44 px.
     I. Its run is typed, and the visitor's stored settings, preferences
        and last test are as they were before; at the next test the line
        goes and the address loses shared=1; the visitor's own test is
        still theirs on /practice/.
     J. Pin in the line pins the test, without the mark that it was
        shared.
     K. Share this test, under Share on the card: the share sheet, named
        Share this test, with the link to the setup and the note; the
        link opens the same setup.
     L. A test of your own text: Share this test says why it cannot, and
        opens no sheet. A link that names someone's own text opens the
        visitor's usual test and says why.
     M. No page error, and nothing asks the account service.
   Release 228, the setup link (engine/shared-test.js, setupLinkFor and
   expandSetup; the head's early script):
     N. Node: each test above becomes /practice/?setup=<code>, short and
        readable, that stands for the same setup, its extras and
        modifiers exact; nothing about the person or the rules; a
        refused or unshareable test makes none; a broken code reads as
        nothing; and the head reads every code as expandSetup does,
        putting the release 45 address in its place, or dropping a code
        it cannot read and marking the page "broken".
     O. Browser, a fresh context at 1440 and 320 px: a setup link opens
        its test, names it in the line above the text (no text cut, from
        the first paint), and stores nothing; Keep these settings makes
        it the visitor's own; a broken code opens the usual test, stores
        nothing, and the line says so and what to do.

   Usage: node scripts/check-shared-test.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-shared-test.mjs */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import {
  sharedTestAddress, readSharedTest, setupOf, namesOwnWords, shareTextFor, REFUSED_MESSAGE, SETUP_PARAMS, SHARED_PARAM,
  setupLinkFor, expandSetup, SETUP_PARAM,
} from "../src/assets/js/engine/shared-test.js";
import { PREF_BITS } from "../src/assets/js/share/codec.js";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const B = process.env.BASE_URL || "";
const SITE = path.join(ROOT, "_site");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 600)}`);
  ok ? pass++ : fail++;
};
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---------------------------------------------------------------- A */
console.log("## A. The link round-trips the setup");
const TESTS = [
  ["/practice/?mode=time&duration=30&lang=en-1k&punctuation=1&numbers=0", { mode: "time", duration: "30", lang: "en-1k", punctuation: "1", numbers: "0" }],
  ["/practice/?mode=words&words=50&lang=en-5k&punctuation=0&numbers=1&mods=backward.mirror", { mode: "words", words: "50", lang: "en-5k", punctuation: "0", numbers: "1", mods: "backward.mirror" }],
  ["/practice/?mode=time&duration=120&lang=es-1k&punctuation=0&numbers=0&mods=mixed_en-1k_es-1k", { mode: "time", duration: "120", lang: "es-1k", punctuation: "0", numbers: "0", mods: "mixed_en-1k_es-1k" }],
  ["/practice/?mode=quote&quote=long", { mode: "quote", quote: "long" }],
  ["/practice/?mode=quote&quote=daily", { mode: "quote", quote: "daily" }],
  ["/practice/?mode=letters&lang=ar-1k&punctuation=1&mods=backward", { mode: "letters", lang: "ar-1k" }],
  ["/?mode=words&words=25&lang=en-1k&punctuation=0&numbers=0", { mode: "words", words: "25", lang: "en-1k", punctuation: "0", numbers: "0" }],
];
const trips = TESTS.map(([addr, want]) => {
  const r = sharedTestAddress(addr);
  const back = r.ok ? readSharedTest(r.address) : null;
  return { addr, r, back, want, ok: r.ok && back && same(back.setup, want) && same(setupOf(addr), want) };
});
chk(trips.every((t) => t.ok), "a timed, word, letters or quote test becomes a link that reads back as the same setup", trips.filter((t) => !t.ok).map((t) => `${t.addr}: ${JSON.stringify(t.r)} -> ${JSON.stringify(t.back)}`).join(" | "));
chk(trips.every((t) => t.r.address.startsWith("/practice/?") && t.r.address.endsWith(`&${SHARED_PARAM}=1`)), "each opens the practice page, with shared=1 after the setup", trips.map((t) => t.r.address).join(" | "));
const twice = trips.map((t) => sharedTestAddress(t.r.address));
chk(trips.every((t, i) => twice[i].ok && twice[i].address === t.r.address), "a test link shared again is the same link");
const extra = sharedTestAddress("/practice/?mode=time&duration=60&lang=en-1k&punctuation=0&numbers=0&from=quote&at=12&utm_source=x#t=secret");
chk(extra.ok && extra.address === "/practice/?mode=time&duration=60&lang=en-1k&punctuation=0&numbers=0&shared=1", "nothing else in the address travels: no #, no place in a text, nothing unknown", extra.address);
const keys = new Set(SETUP_PARAMS.concat(SHARED_PARAM));
chk(trips.every((t) => [...new URLSearchParams(t.r.address.split("?")[1]).keys()].every((k) => keys.has(k))), "only the setup's names are in a link", [...keys].join(","));
const bad = sharedTestAddress("/practice/?mode=time&duration=30<script>&lang=EN%20secret&punctuation=2&numbers=0");
chk(bad.ok && bad.address === "/practice/?mode=time&numbers=0&shared=1", "a value that is not one the bar writes is left out", bad.address);
chk(shareTextFor("Timed test, 30 seconds, English 1k") === "A typing test to try: Timed test, 30 seconds, English 1k." && shareTextFor("") === "A typing test to try.", "the words sent with it are the test's name and nothing typed", shareTextFor("Timed test, 30 seconds, English 1k"));

/* ---------------------------------------------------------------- B */
console.log("\n## B. Refused for a person's own text or word list");
const OWN = [
  "/practice/?custom=t_1",
  "/practice/?mode=custom&custom=c_multi&seg=2",
  "/practice/?book=custom:t_1&ch=0&page=0",
  "/practice/?mode=words&words=25&lang=own-ab12cd34&punctuation=0&numbers=0",
  "/practice/?mode=time&duration=30&lang=en-1k&mods=mixed_en-1k_own-ab12cd34",
];
const ownR = OWN.map((a) => [a, sharedTestAddress(a)]);
chk(ownR.every(([, r]) => !r.ok && r.why === "own"), "a text of yours, a chapter of one, a word list of yours, or one mixed in by a modifier is refused", ownR.filter(([, r]) => r.ok || r.why !== "own").map(([a, r]) => `${a}: ${JSON.stringify(r)}`).join(" | "));
chk(OWN.every((a) => namesOwnWords(new URL(a, "https://x.invalid").searchParams)), "each is known as a person's own words");
chk(OWN.every((a) => same(readSharedTest(a + "&shared=1"), { refused: true })), "a link that names one anyway reads as refused");
chk(/^A test of your own text or word list cannot be shared this way\. To share the run, use Share\.$/.test(REFUSED_MESSAGE) && !/custom text|session|caret/i.test(REFUSED_MESSAGE), "the message says what happened and what to do instead, in the site's words", REFUSED_MESSAGE);

/* ---------------------------------------------------------------- C */
console.log("\n## C. Only a test anyone can take the same way");
const NONE = [
  "/practice/?lesson=12", "/practice/?drill=home-row", "/practice/?book=pinocchio&ch=3&page=2", "/practice/?challenge=no-backspace",
  "/practice/?ranked=time-15", "/practice/?duel=abc", "/practice/?mode=time&duration=60&dictation=1", "/practice/?mode=time&duration=600&endurance=1",
  "/practice/?mode=zen", "/practice/?mode=adaptive", "/practice/?mode=quote&quote=favorites",
  "/practice/?mode=quote&collection=c_ab12cd", "/practice/?mode=quote&quote=id&qid=q-thousand-miles", "/practice/?mode=poem&pid=p-blake-tyger",
  "/practice/race/?mode=ghost", "/stats/", "https://example.com/practice/?mode=time", "//example.com/practice/?mode=time",
];
const noneR = NONE.map((a) => [a, sharedTestAddress(a)]);
chk(noneR.every(([, r]) => !r.ok && r.why === "none"), "never a lesson, drill, book, challenge, ranked run, duel, dictation, endurance, zen, adaptive practice, Training, a quote of your own choosing, or another page", noneR.filter(([, r]) => r.ok || r.why !== "none").map(([a, r]) => `${a}: ${JSON.stringify(r)}`).join(" | "));
chk(readSharedTest("/practice/?mode=time&duration=30") === null && readSharedTest("/practice/?lesson=1&shared=1") === null, "an address without shared=1, or one a link cannot set up, is not a test link");

/* ---------------------------------------------------------------- D */
console.log("\n## D. Never the rules");
const ruleNames = PREF_BITS.map(([k]) => k);
const withRules = sharedTestAddress("/practice/?mode=time&duration=30&lang=en-1k&punctuation=0&numbers=0&o=127&stopOnError=letter&forgiveErrors=1&difficulty=master");
chk(withRules.ok && !/[?&](o|stopOnError|forgiveErrors|difficulty)=/.test(withRules.address) && ruleNames.every((k) => !withRules.address.includes(k)), "the practice settings a run's link carries for its replay never go in a test's link", withRules.address);
chk(!SETUP_PARAMS.some((k) => ruleNames.includes(k) || k === "o"), "and the setup's names hold none of them");

/* ---------------------------------------------------------------- E */
console.log("\n## E. The head's early script");
const early = read("src/_includes/partials/practice/early-data.njk");
const scripts = [...early.matchAll(/<script>\{% minscript %\}([\s\S]*?)\{% endminscript %\}<\/script>/g)].map((m) => m[1]);
const linkScript = scripts.find((s) => /q\.get\("shared"\)/.test(s));
const dataScriptAt = early.indexOf("pend = window.__ttPend");
chk(!!linkScript && early.indexOf(linkScript) < dataScriptAt, "the head reads a test link before it asks for any data", !!linkScript);
const runEarly = (address) => {
  const u = new URL(address, "https://gate.invalid");
  const out = { attr: null, replaced: null };
  const loc = { search: u.search, pathname: u.pathname };
  const ctx = {
    URLSearchParams, RegExp,
    location: loc,
    history: { state: null, replaceState: (_s, _t, to) => { out.replaced = to; const n = new URL(to, "https://gate.invalid"); loc.search = n.search; loc.pathname = n.pathname; } },
    document: { documentElement: { setAttribute: (k, v) => { if (k === "data-test-link") out.attr = v; } } },
  };
  vm.runInNewContext(linkScript || "", ctx);
  return out;
};
const EARLY = [
  ...TESTS.map(([a]) => sharedTestAddress(a).address),
  ...OWN.map((a) => a + "&shared=1"),
  ...NONE.filter((a) => a.startsWith("/practice/?")).map((a) => a + "&shared=1"),
  "/practice/?mode=time&duration=30",
];
const disagree = EARLY.filter((a) => {
  const e = runEarly(a);
  const m = readSharedTest(new URL(a, "https://gate.invalid").search);
  const want = m === null ? null : m.refused ? "refused" : "test";
  if (e.attr !== want) return true;
  if (want === "refused") return e.replaced !== new URL(a, "https://gate.invalid").pathname;
  return e.replaced !== null;
});
chk(linkScript && disagree.length === 0, "it marks each address as the module reads it, and a refused link loses its query", disagree.map((a) => `${a}: ${JSON.stringify(runEarly(a))}`).join(" | "));

/* ---------------------------------------------------------------- N */
console.log("\n## N. The setup link (release 228)");
const codeOf = (address) => new URLSearchParams(String(address).split("?")[1] || "").get(SETUP_PARAM);
const links = TESTS.map(([addr]) => [addr, setupLinkFor(addr)]);
chk(links.every(([, r]) => r.ok && /^\/practice\/\?setup=[a-z]+(\/[A-Za-z0-9_.-]+)*$/.test(r.address) && r.address.length <= 60), "each test becomes /practice/?setup=, one short parameter that reads as words", links.map(([, r]) => r.address).join(" | "));
const want = {
  "/practice/?mode=time&duration=30&lang=en-1k&punctuation=1&numbers=0": "/practice/?setup=time/30/en-1k/p",
  "/practice/?mode=words&words=50&lang=en-5k&punctuation=0&numbers=1&mods=backward.mirror": "/practice/?setup=words/50/en-5k/n/backward.mirror",
  "/practice/?mode=quote&quote=long": "/practice/?setup=quote/long",
  "/practice/?mode=letters&lang=ar-1k&punctuation=1&mods=backward": "/practice/?setup=letters/ar-1k",
  "/?mode=words&words=25&lang=en-1k&punctuation=0&numbers=0": "/practice/?setup=words/25/en-1k",
};
const wrong = Object.entries(want).filter(([a, w]) => setupLinkFor(a).address !== w);
chk(wrong.length === 0, "in the form the guide shows: mode, length, word list, extras, modifiers", wrong.map(([a, w]) => `${a}: ${setupLinkFor(a).address} (want ${w})`).join(" | "));
const unmods = (o) => { const c = { ...o }; if (c.mods === "none") delete c.mods; return c; };
const round = links.map(([addr, r]) => {
  const long = expandSetup(codeOf(r.address));
  const back = long && readSharedTest(long);
  return { addr, long, ok: !!back && same(unmods(back.setup), setupOf(addr)) };
});
chk(round.every((t) => t.ok), "each code stands for the same setup as the pin's address", round.filter((t) => !t.ok).map((t) => `${t.addr}: ${t.long}`).join(" | "));
const exact = readSharedTest(expandSetup("words/25/en-1k"));
chk(exact && exact.setup.punctuation === "0" && exact.setup.numbers === "0" && exact.setup.mods === "none", "extras and modifiers left out are none, so the visitor's own are not mixed in", JSON.stringify(exact));
chk(links.every(([, r]) => !/[?&](o|stopOnError|forgiveErrors|difficulty|name|handle|user|id)=/.test(r.address)), "nothing about the person or the rules is in it");
chk(OWN.every((a) => !setupLinkFor(a).ok && setupLinkFor(a).why === "own") && NONE.every((a) => !setupLinkFor(a).ok), "a test of your own words, or one a link cannot set up, makes none");
const BROKEN = ["", "nonsense", "words", "words/0", "words/abc/en-1k", "time/30/en-1k/zz", "quote/huge", "words/25/en-1k/-/mirror/extra", "letters/en-1k/p", "zen", "lesson/3", "time/30/EN 1K", "time/30/en-1k/p/<script>", "x".repeat(500)];
chk(BROKEN.every((c) => expandSetup(c) === null), "a code that cannot be read stands for nothing", BROKEN.filter((c) => expandSetup(c) !== null).join(" | "));
const CODES = [...links.map(([, r]) => codeOf(r.address)), "time/60/en-10k/pn/backward.mirror", "quote", "quote/daily/mirror", "letters", "words/25", "time/30/en-1k/own-ab12cd34", ...BROKEN.filter(Boolean)];
const headDisagree = CODES.filter((c) => {
  const e = runEarly("/practice/?" + new URLSearchParams({ [SETUP_PARAM]: c }).toString());
  const long = expandSetup(c);
  if (!long) return !(e.attr === "broken" && e.replaced === "/practice/");
  const m = readSharedTest(long);
  const mark = m === null ? null : m.refused ? "refused" : "test";
  return e.attr !== mark || (mark === "test" && e.replaced !== long);
});
chk(headDisagree.length === 0, "the head reads every code as expandSetup does, and drops one it cannot read", headDisagree.map((c) => `${c}: ${JSON.stringify(runEarly("/practice/?setup=" + c))} want ${expandSetup(c)}`).join(" | "));

/* ---------------------------------------------------------------- F */
console.log("\n## F. The sources");
const boot = read("src/assets/js/pages/practice-boot.js");
/* Share is a button of the card since the board's card (plans/apple-
   sitewide.md, phase 3); Share this test leads the card's More menu.
   Since release 403 More holds no Send to a friend (Duel took its place
   on the card), so Suggest to a friend follows it. */
/* Since December 22, 2026 the card has no More menu: Share this test is
   the first of what the Share sheet does besides sharing the run
   (share/share.js, setRunAlso), and Suggest to a friend follows it. On a
   card with no Share it is one of Details' buttons. */
const also = (boot.match(/shareAlso = \[\s*\.\.\.shareAlso,([\s\S]*?)\]\.filter\(Boolean\);\s*if \(setRunAlso\) setRunAlso\(shareAlso\)/) || [])[1] || "";
chk(also.indexOf('"tt-share-test"') > 0 && also.indexOf('"tt-share-test"') < also.indexOf('"tt-suggest"') && /row\.splice\(1, 0, shareBtn\)/.test(boot), "Share this test leads what else the Share sheet does, and Share stands beside the first action", also);
chk(/label: "Share this test", closes: testOffer === "refuse"/.test(boot) && /if \(testOffer && !shareBtn\) more\.push\(moreBtn\("Share this test"/.test(boot) && /testLinkOffer\(pinTarget\(\)\)/.test(boot), "offered by the test as Pin keeps it, and in Details on a card with no Share");
chk(/function rewriteAddress\(\) \{\n  \/\*[^\n]*\*\/\n  syncTestLink\(\{ choice: true \}\);/.test(boot) && /function handleFinish\(result\) \{\n  flushStarted\(\);\n  testLinkRunEnded\(\);/.test(boot), "the line goes at a choice in the bar, or after its run");
const shell = pageSource("src/_includes/partials/practice/typing-shell.njk").replace(/\r\n/g, "\n");
const line = (shell.match(/<div class="tt-test-link" id="tt-test-link">[\s\S]*?<\/div>/) || [""])[0];
chk(/data-for="test">Shared setup: <span class="tt-test-link__name" id="tt-test-link-name">a typing test<\/span>\. Your own settings stay as they are\.<\/p>/.test(line) && /data-for="refused">That link named someone's own text or word list, which cannot be shared\. This is your usual test\.<\/p>/.test(line) && /data-for="broken">That setup link could not be read, so this is your usual test\. Ask for the link again to try the setup\.<\/p>/.test(line), "the line's three sentences: the setup named, refused, and a link that could not be read", line);
chk(/<button type="button" class="btn btn--quiet tt-test-link__keep" id="tt-test-link-keep">Keep these settings<\/button>/.test(line) && /<button type="button" class="btn btn--quiet pin-btn tt-test-link__pin" id="tt-test-link-pin" aria-pressed="false">\{% inlineSvg "pin" %\}<span>Pin this setup<\/span><\/button>/.test(line), "and Keep these settings, and Pin this setup, a button with the pin and its name");
chk(shell.indexOf('id="tt-test-link"') > 0 && shell.indexOf('id="tt-test-link"') < shell.indexOf('id="tt-stage"'), "above the text");
const css = read("src/assets/css/partials/components/typing-surface.css");
chk(/\.tt-test-link\{display:none\}/.test(css) && /html\[data-test-link="test"\] \.tt-test-link,\nhtml\[data-test-link="refused"\] \.tt-test-link,\nhtml\[data-test-link="broken"\] \.tt-test-link\{/.test(css) && /min-height:44px;min-width:44px/.test(css), "shown only by the head's mark, with 44 px buttons");
const tl = read("src/assets/js/pages/test-link.js");
chk(!/updateActive|writePreference|setItem\(|saveProfiles|p\.settings|p\.preferences/.test(tl), "test-link.js writes no setting, no preference and nothing in storage");
chk(/togglePin\(safe\(\)(, \{ after: sync \})?\)/.test(tl) && /pinnedAt\(t\.url\)/.test(tl), "its Pin is release 43's");
const share = read("src/assets/js/share/share.js");
chk(/const isTest = c\.kind === "test";/.test(share) && /runNote\.hidden = isTest \? false :/.test(share), "the share sheet shows the test's note for a test");
const PINNED = [
  ["src/assets/js/share/share.js", "The link holds the test's setup and nothing about you or this run."],
  ["src/assets/js/engine/shared-test.js", "A test of your own text or word list cannot be shared this way. To share the run, use Share."],
  ["src/_includes/partials/practice/typing-shell.njk", ". Your own settings stay as they are."],
  ["src/_includes/partials/practice/typing-shell.njk", "That link named someone's own text or word list, which cannot be shared. This is your usual test."],
  ["src/_includes/partials/practice/typing-shell.njk", "That setup link could not be read, so this is your usual test. Ask for the link again to try the setup."],
  ["src/_includes/partials/guide/sharing-a-run.md", "**Share this test**, under **More ways to share** when you press Share on the results card, and **Share this setup**, in the test bar's [Pinned and recent](/guide/pinned-and-recent/) menu, send a link to the test as you set it up"],
  ["src/assets/js/pages/test-link.js", "Kept. This setup is your own now."],
];
const lost = PINNED.filter(([f, s]) => !read(f).includes(s));
chk(lost.length === 0, "the sentences this gate pins are where they were", lost.map(([f, s]) => `${f}: ${s}`).join(" | "));

/* ---------------------------------------------------------------- G */
console.log("\n## G. The build");
const built = (p) => { try { return fs.readFileSync(path.join(SITE, p), "utf8"); } catch { return null; } };
const prHtml = built("practice/index.html");
if (prHtml) {
  chk(/id="?tt-test-link"?/.test(prHtml) && /id="?tt-test-link-pin"?/.test(prHtml), "the typing page has the line and its Pin");
  /* The minifier renames the inline script's variables. */
  chk(/\.get\("shared"\)/.test(prHtml) && prHtml.search(/\.get\("shared"\)/) < prHtml.search(/global\.css/), "and the head reads a link before the stylesheet");
  const home = built("index.html") || "";
  chk(/id="?tt-test-link"?/.test(home), "so does the home page");
} else {
  console.log("  (no build in _site: G is skipped)");
}

/* ---------------------------------------------------------------- browser */
if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { storeDefault } = await import("./lib/stored-profile.mjs");
  const { openShareAlso } = await import("./lib/test-bar.mjs");
  const tag = ((built("settings/index.html") || "").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
  const val = (tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i) || []).slice(1).find(Boolean);
  const API = val ? new URL(val).origin : null;
  const browser = await chromium.launch();
  const errors = [];
  /* The site's totals (engine/site-totals.js) count every run, with no
     cookie and nothing about the person; they are not this test asking. */
  const api = [];
  const fresh = async (width, height) => {
    const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 500)));
    /* A board's spread of speeds is the anonymous request every finished
       test of a board's shape makes with accounts on (the privacy page,
       "What a link carries"); it carries nothing typed and no link. */
    p.on("request", (r) => { try { const u = new URL(r.url()); if (API && u.origin === API && !/^\/lb\/[^/]+\/spread$/.test(u.pathname) && !/^\/totals\/(run|pb)$/.test(u.pathname)) api.push(r.url()); } catch {} });
    return p;
  };
  const profileOf = (p) => p.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    let id = null;
    try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    return ps.find((x) => x && x.id === id) || ps[0] || null;
  });
  /* What a visitor keeps: their settings, their preferences, and the
     test they chose last (tt:first-test: the mode and length, the list,
     punctuation and numbers). */
  const kept = async (p) => {
    const prof = await profileOf(p);
    const ft = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:first-test") || "null"); } catch { return null; } });
    /* Which keycaps they wear is theirs and must not change. How often each
       key was pressed (capWear.n) is a count of their own typing, as their
       runs are, and it rises with any run (keyboards/wear.js). */
    const chosen = { ...((prof && prof.preferences) || {}) };
    if (chosen.capWear) chosen.capWear = { ...chosen.capWear, n: "counted" };
    return { settings: (prof && prof.settings) || {}, preferences: chosen, test: ft ? { m: ft.m, d: ft.d, w: ft.w, q: ft.q, l: ft.l, p: ft.p, n: ft.n, mo: ft.mo } : null };
  };
  const diff = (a, b) => {
    const out = [];
    for (const part of ["settings", "preferences", "test"]) {
      const x = a[part] || {}, y = b[part] || {};
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) out.push(`${part}.${k}: ${JSON.stringify(x[k])} -> ${JSON.stringify(y[k])}`);
    }
    return out;
  };
  const toastText = (p) => p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
  const typeRun = async (p) => {
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test((document.getElementById("tt-hint") || {}).textContent || ""), null, { timeout: 15000 });
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await p.keyboard.type(t, { delay: 40 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    return t;
  };
  const LINK = "/practice/?mode=words&words=10&lang=en-5k&punctuation=1&numbers=0&shared=1";
  const PLAIN = LINK.replace("&shared=1", "");

  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      console.log(`\n## H. A test link, opened (${w} px)`);
      const p = await fresh(w, h);
      /* The visitor's own settings first: English 1k, without
         punctuation or numbers, and a 15-second test as the one they
         chose last. Then a run of their own (ten words), so whatever a
         first run writes is written before the link is opened. */
      await p.goto(B + "/practice/?mode=words&words=10&lang=en-1k&punctuation=0&numbers=0", { waitUntil: "load" });
      await p.waitForSelector(".tt-char", { timeout: 15000 });
      await storeDefault(p);
      await p.evaluate(() => {
        const ps = JSON.parse(localStorage.getItem("tt:profiles"));
        for (const x of ps) { x.settings = { ...(x.settings || {}), language: "en-1k", punctuation: false, numbers: false }; }
        localStorage.setItem("tt:profiles", JSON.stringify(ps));
        localStorage.setItem("tt:first-test", JSON.stringify({ m: "time", d: 15, l: "en-1k", p: 0, n: 0, c: "line", t: 0, k: 0 }));
      });
      await p.reload({ waitUntil: "load" });
      await typeRun(p).catch(() => {});
      const before = await kept(p);

      /* The text's place in the first paint, and after the page settles. */
      await p.addInitScript(() => {
        window.__ttTops = [];
        const look = () => { const t = document.getElementById("tt-text"); if (t) window.__ttTops.push(Math.round(t.getBoundingClientRect().top)); };
        document.addEventListener("DOMContentLoaded", look);
        requestAnimationFrame(function f() { look(); if (window.__ttTops.length < 3) requestAnimationFrame(f); });
      });
      await p.goto(B + LINK, { waitUntil: "load" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      await p.waitForTimeout(800);
      const opened = await p.evaluate(() => {
        const box = document.getElementById("tt-test-link");
        const pin = document.getElementById("tt-test-link-pin");
        const text = document.getElementById("tt-text");
        const shownP = [...box.querySelectorAll("p")].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim());
        const pr = pin.getBoundingClientRect();
        return {
          mark: document.documentElement.getAttribute("data-test-link"),
          shown: box.getClientRects().length > 0,
          above: box.getBoundingClientRect().bottom <= text.getBoundingClientRect().top + 1,
          words: shownP,
          pin: { shown: pin.getClientRects().length > 0, w: Math.round(pr.width), h: Math.round(pr.height), pressed: pin.getAttribute("aria-pressed") },
          small: [...box.querySelectorAll("*")].filter((e) => e.getClientRects().length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).length,
          tops: window.__ttTops.concat(Math.round(text.getBoundingClientRect().top)),
          target: window.__tt && window.__tt.target,
          list: document.getElementById("tt-wordlist").value,
          punct: document.getElementById("tt-punct").getAttribute("aria-checked"),
          address: location.pathname + location.search,
        };
      });
      chk(opened.mark === "test" && opened.shown && opened.above && same(opened.words, ["Shared setup: Word count test, 10 words, English 5k, with punctuation. Your own settings stay as they are."]), `the line is above the text and names the setup: "Shared setup: Word count test, 10 words, English 5k, with punctuation. Your own settings stay as they are."`, JSON.stringify(opened));
      chk(opened.pin.shown && opened.pin.w >= 44 && opened.pin.h >= 44 && opened.pin.pressed === "false" && opened.small === 0, "with Pin this setup, 44 px, and no text under 12 px", JSON.stringify(opened.pin));
      chk(opened.tops.length >= 2 && new Set(opened.tops).size === 1, "the text does not move: the line is there from the first paint", JSON.stringify(opened.tops));
      chk(String(opened.target || "").split(" ").length === 10 && opened.list === "en-5k" && opened.punct === "true", "the link's test is set up: ten words of English 5k, with punctuation", JSON.stringify({ target: opened.target, list: opened.list, punct: opened.punct }));

      console.log(`\n## I. One run, and the visitor's settings alone (${w} px)`);
      await typeRun(p);
      const after = await kept(p);
      const changed = diff(before, after);
      chk(changed.length === 0, "after its run, the visitor's settings, preferences and last test are as they were", changed.join(" | "));
      chk(await p.evaluate(() => document.documentElement.getAttribute("data-test-link") === "test"), "the line stays with the card, so Pin is still there");
      await p.evaluate(() => window.ttRestart && window.ttRestart());
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      const next = await p.evaluate(() => ({ mark: document.documentElement.getAttribute("data-test-link"), shown: document.getElementById("tt-test-link").getClientRects().length > 0, address: location.pathname + location.search }));
      chk(next.mark === null && !next.shown && next.address === PLAIN, "at the next test the line goes, and the address loses shared=1", JSON.stringify(next));
      chk(diff(before, await kept(p)).length === 0, "and still nothing of the visitor's has changed", diff(before, await kept(p)).join(" | "));
      await p.goto(B + "/practice/", { waitUntil: "load" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      const own = await p.evaluate(() => ({ mode: document.getElementById("tt-mode-bar").getAttribute("data-mode"), list: document.getElementById("tt-wordlist").value, punct: document.getElementById("tt-punct").getAttribute("aria-checked"), mark: document.documentElement.getAttribute("data-test-link") }));
      chk(own.mode === "time" && own.list === "en-1k" && own.punct === "false" && own.mark === null, "the visitor's own test is theirs on /practice/", JSON.stringify(own));

      if (w === 1440) {
        console.log("\n## J. Pin in the line");
        await p.goto(B + LINK, { waitUntil: "load" });
        await p.waitForSelector("#tt-test-link-pin", { state: "visible", timeout: 15000 });
        await p.click("#tt-test-link-pin");
        const pins = Object.values((await profileOf(p)).pins || {}).filter((r) => r && !r.deleted);
        chk(pins.length === 1 && pins[0].url === PLAIN && pins[0].kind === "test", "it pins the test, without the mark that it was shared", JSON.stringify(pins));
        chk((await p.getAttribute("#tt-test-link-pin", "aria-pressed")) === "true" && /^Pinned\./.test(await toastText(p)), "Pin is pressed then, and the page says so", await toastText(p));

        console.log("\n## K. Share this test");
        await p.goto(B + "/practice/?mode=words&words=10&lang=en-1k&punctuation=0&numbers=1", { waitUntil: "load" });
        const typedAt = await p.evaluate(() => location.pathname + location.search);
        await typeRun(p);
        await openShareAlso(p);
        const rows = await p.evaluate(() => [...document.querySelectorAll("#share-sheet [data-share-also] button")].filter((i) => i.getClientRects().length).map((i) => [i.id, i.textContent.trim(), Math.round(i.getBoundingClientRect().height)]));
        chk(rows[0] && rows[0][0] === "tt-share-test" && rows[0][1] === "Share this test" && rows[0][2] >= 44 && await p.isVisible("#tt-results .results__actions > #tt-share"), "the card's Share opens a sheet whose ways to share hold Share this test, 44 px", JSON.stringify(rows));
        await p.click("#tt-share-test");
        await p.waitForSelector("dialog.share-sheet[open][data-flow='page']", { timeout: 5000 });
        const sheet = await p.evaluate(() => {
          const d = document.querySelector("dialog.share-sheet");
          const tg = d.querySelector('[data-share-target="telegram"]');
          const url = tg ? new URL(tg.getAttribute("href")).searchParams.get("url") : "";
          const note = d.querySelector("[data-share-run-note]");
          return { heading: d.querySelector("[data-share-heading]").textContent, url, note: note && !note.hidden ? note.textContent : "", preview: d.querySelector("[data-share-preview]").textContent };
        });
        const expect = setupLinkFor(typedAt);
        chk(sheet.heading === "Share this test" && expect.ok && sheet.url === new URL(expect.address, B).href, "it opens the share sheet, named Share this test, with the link to the setup", JSON.stringify({ sheet, expect }));
        chk(sheet.note === "The link holds the test's setup and nothing about you or this run." && /^A typing test to try: /.test(sheet.preview) && !/#/.test(sheet.url), "with the note, the test's name, and nothing after a #", JSON.stringify(sheet));
        await p.keyboard.press("Escape");
        const q = await fresh(1440, 900);
        await q.goto(sheet.url, { waitUntil: "load" });
        await q.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
        const got = await q.evaluate(() => ({ mark: document.documentElement.getAttribute("data-test-link"), address: location.pathname + location.search }));
        chk(got.mark === "test" && same(unmods(setupOf(got.address)), setupOf(typedAt)), "the link opens the same setup, for someone else", JSON.stringify({ got, typedAt }));
        await q.context().close();

        console.log("\n## L. Your own text");
        await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
        await p.evaluate(() => localStorage.setItem("tt:custom-texts", JSON.stringify([{ id: "c_gate", title: "Gate text", createdAt: new Date().toISOString(), bytes: 40, segCount: 1, lastSeg: 0, segments: ["one two three four five six"], meta: null }])));
        await p.goto(B + "/practice/?mode=custom&custom=c_gate&seg=0", { waitUntil: "load" });
        await typeRun(p);
        await openShareAlso(p);
        chk(await p.isVisible("#tt-share-test"), "Share this test is there for a test of your own text");
        await p.click("#tt-share-test");
        await p.waitForTimeout(400);
        const refusedSheet = await p.evaluate(() => { const d = document.querySelector("dialog.share-sheet"); return !!d && d.open; });
        chk(!refusedSheet && (await toastText(p)) === REFUSED_MESSAGE, "and says why it cannot, opening no sheet", await toastText(p));
        await p.goto(B + "/practice/?mode=custom&custom=c_gate&seg=0&shared=1", { waitUntil: "load" });
        await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
        const refused = await p.evaluate(() => ({ mark: document.documentElement.getAttribute("data-test-link"), address: location.pathname + location.search, words: [...document.querySelectorAll("#tt-test-link p")].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim().replace(/’/g, "'")), pin: document.getElementById("tt-test-link-pin").getClientRects().length > 0, text: (window.__tt && window.__tt.target) || "" }));
        chk(refused.mark === "refused" && refused.address === "/practice/" && !/one two three four five six/.test(refused.text) && !refused.pin, "a link that names someone's own text opens the visitor's usual test", JSON.stringify(refused));
        chk(same(refused.words, ["That link named someone's own text or word list, which cannot be shared. This is your usual test."]), "and says why", JSON.stringify(refused.words));
      }
      await p.context().close();
    }

    for (const [w, h] of [[1440, 900], [320, 640]]) {
      console.log(`\n## O. A setup link, in a fresh browser (${w} px)`);
      const p = await fresh(w, h);
      await p.goto(B + "/practice/?mode=words&words=10&lang=en-1k&punctuation=0&numbers=0", { waitUntil: "load" });
      await p.waitForSelector(".tt-char", { timeout: 15000 });
      await storeDefault(p);
      await p.evaluate(() => {
        const ps = JSON.parse(localStorage.getItem("tt:profiles"));
        for (const x of ps) { x.settings = { ...(x.settings || {}), language: "en-1k", punctuation: false, numbers: false }; }
        localStorage.setItem("tt:profiles", JSON.stringify(ps));
        localStorage.setItem("tt:first-test", JSON.stringify({ m: "time", d: 15, l: "en-1k", p: 0, n: 0, c: "line", t: 0, k: 0 }));
      });
      await p.goto(B + "/practice/", { waitUntil: "load" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      const before = await kept(p);
      await p.goto(B + "/practice/?setup=words/10/en-5k/pn", { waitUntil: "load" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      await p.waitForTimeout(600);
      const o = await p.evaluate(() => {
        const box = document.getElementById("tt-test-link");
        const cut = [...box.querySelectorAll("*")].filter((e) => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" || getComputedStyle(e).textOverflow === "ellipsis"));
        return {
          mark: document.documentElement.getAttribute("data-test-link"),
          name: document.getElementById("tt-test-link-name").textContent,
          keep: document.getElementById("tt-test-link-keep").getClientRects().length > 0,
          keepH: Math.round(document.getElementById("tt-test-link-keep").getBoundingClientRect().height),
          right: Math.max(...[...box.querySelectorAll("*")].map((e) => e.getBoundingClientRect().right)), vw: innerWidth,
          cut: cut.length,
          list: document.getElementById("tt-wordlist").value,
          punct: document.getElementById("tt-punct").getAttribute("aria-checked"),
          nums: document.getElementById("tt-nums").getAttribute("aria-checked"),
          words: String((window.__tt && window.__tt.target) || "").split(" ").length,
          address: location.pathname + location.search,
        };
      });
      chk(o.mark === "test" && o.address === "/practice/?mode=words&words=10&lang=en-5k&punctuation=1&numbers=1&mods=none&shared=1", "the code is read back as the test it stands for", JSON.stringify(o));
      chk(o.list === "en-5k" && o.punct === "true" && o.nums === "true" && o.words === 10, "its settings apply: ten words of English 5k, with punctuation and numbers", JSON.stringify(o));
      chk(o.name === "Word count test, 10 words, English 5k, with punctuation and numbers" && o.keep && o.keepH >= 44, "the line names the setup and offers Keep these settings, 44 px", JSON.stringify(o));
      chk(o.cut === 0 && o.right <= o.vw + 1, "nothing in the line is cut off or runs past the screen", JSON.stringify(o));
      chk(diff(before, await kept(p)).length === 0, "and nothing of the visitor's is stored", diff(before, await kept(p)).join(" | "));
      await p.click("#tt-test-link-keep");
      await p.waitForTimeout(300);
      const after = await kept(p);
      chk(after.settings.language === "en-5k" && after.settings.punctuation === true && after.settings.numbers === true && after.test && after.test.m === "words" && after.test.w === 10, "Keep these settings makes it the visitor's own: the list, the extras, and the test the page opens on", JSON.stringify(after));
      chk(/^Kept\./.test(await toastText(p)) && !(await p.isVisible("#tt-test-link-keep")), "and says so, and the button goes", await toastText(p));
      /* A code that cannot be read. */
      await p.evaluate(() => {
        const ps = JSON.parse(localStorage.getItem("tt:profiles"));
        for (const x of ps) { x.settings = { ...(x.settings || {}), language: "en-1k", punctuation: false, numbers: false }; }
        localStorage.setItem("tt:profiles", JSON.stringify(ps));
        localStorage.setItem("tt:first-test", JSON.stringify({ m: "time", d: 15, l: "en-1k", p: 0, n: 0, c: "line", t: 0, k: 0 }));
      });
      const before2 = await kept(p);
      await p.goto(B + "/practice/?setup=words/zzz/%3Cb%3E", { waitUntil: "load" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      const bad = await p.evaluate(() => ({ mark: document.documentElement.getAttribute("data-test-link"), address: location.pathname + location.search, words: [...document.querySelectorAll("#tt-test-link p")].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()), mode: document.getElementById("tt-mode-bar").getAttribute("data-mode") }));
      chk(bad.mark === "broken" && bad.address === "/practice/" && bad.mode === "time" && same(bad.words, ["That setup link could not be read, so this is your usual test. Ask for the link again to try the setup."]), "a code that cannot be read is ignored: the usual test, and the line says so and what to do", JSON.stringify(bad));
      chk(diff(before2, await kept(p)).length === 0, "and nothing of the visitor's changes", diff(before2, await kept(p)).join(" | "));
      await p.context().close();
    }

    console.log("\n## M. Quiet");
    chk(errors.length === 0, "no page error", errors.slice(0, 3).join(" | "));
    chk(api.length === 0, "nothing asks the account service", api.slice(0, 3).join(" | "));
  } finally {
    await browser.close();
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
