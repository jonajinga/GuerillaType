/* Two follow-ups found while Part D was merged, and the gate that
   keeps them fixed.

   A. The home page's test runs for the time it says. It began as a
      15-second sprint whose clock ran for 30: the engine option is
      `durationSec`, the old home script passed `duration`, which the
      engine ignores, and the card, the record and the share link all
      said 15 against a 30-second clock. The home page is now the
      practice page's own test (plans/app.md, decision 13), whose first
      test is 30 seconds, timed (decision 14); the mode bar says so,
      and the clock, the stored run and its share link must agree.

      Driven on a scaled clock (performance.now runs CLOCK_SCALE times
      faster), so 30 engine-seconds cost about eight real ones and the
      stored run still reports the milliseconds the engine measured.
      The run has to END on its own: the text is far more than anyone
      types in that time at this pace, so only the deadline can stop
      it.

   B. Enter and Space did nothing on the results-card buttons. The
      document-level keydown in engine/input-capture.js pulls focus
      back to the hidden #tt-input for every key that is not Tab or
      Escape unless the target is an input, textarea, select or
      contenteditable -- and a <button> is none of those, so focus
      moved before the browser could turn the key into a click. Mouse
      worked; keyboard did not. Measured by the share-sheet verifier
      on 2026-09-16 and recorded as a known gap in STATE.md; this is
      that gap turned into an assertion.

      The other half matters just as much: typing while a toolbar
      button happens to hold focus must still start the run, which is
      what the focus-stealing handler is FOR. Only Enter and Space on
      a button, link or [role=button] are let through.

   Usage:
     OG_SKIP=1 npm run build     # not optional: this reads _site
     node scripts/check-practice-followups.mjs
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { storeDefault } from "./lib/stored-profile.mjs";

/* Port from the task id. 8080 is never ours and 8765 is the shared
   default half the gates in this repo reach for. */
const TASK = "practice-followups";
const PORT = Number(process.env.PORT)
  || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

/* How much faster than real time the browser's clock runs in section
   A. Four is a compromise: high enough that a 30-second test costs
   under eight real seconds, low enough that one animation frame is
   64 virtual milliseconds, so the measured run cannot overshoot far
   enough to round to 31. */
const CLOCK_SCALE = 4;

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
const md5 = (buf) => createHash("md5").update(buf).digest("hex");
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
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8",
};
try {
  await stat(join(ROOT, "practice", "index.html"));
} catch {
  console.log("  FAIL  _site is not built — run `OG_SKIP=1 npm run build` first");
  process.exit(1);
}
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      if (!extname(file)) file += ".html";
    }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((ok, no) => {
  server.on("error", no);
  server.listen(PORT, "127.0.0.1", ok);
}).catch((e) => {
  console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
  console.log("\nRUN ABORTED — refusing to share a port with something else.");
  process.exit(1);
});
const B = `http://127.0.0.1:${PORT}`;

/* Prove what is answering before believing a word of it. A 200 is not
   evidence: a verifier once read a perfectly good Practice page off
   another session's server on a port it had failed to bind. */
const home = await fetch(B + "/").then((r) => r.text()).catch(() => "");
const isThisProject = /<title>[^<]*GuerillaType[^<]*<\/title>/.test(home)
  /* The built HTML is minified and loses its attribute quotes. */
  && /id=["']?tt-mode-bar["'\s>]/.test(home);
chk(isThisProject, `server on ${PORT} is this project's home page`);
const servedJs = await fetch(B + "/assets/js/pages/practice-boot.js").then((r) => r.arrayBuffer()).catch(() => null);
const diskJs = await readFile(join(ROOT, "assets/js/pages/practice-boot.js")).catch(() => null);
const sameJs = !!servedJs && !!diskJs && md5(Buffer.from(servedJs)) === md5(diskJs);
chk(sameJs, "the practice-boot.js it serves is the one in this worktree's _site",
  sameJs ? md5(diskJs).slice(0, 12) : `served=${servedJs ? md5(Buffer.from(servedJs)).slice(0, 12) : "none"} disk=${diskJs ? md5(diskJs).slice(0, 12) : "none"}`);
if (!isThisProject || !sameJs) {
  console.log("\nRUN ABORTED — refusing to test something that is not this build.");
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}

// ---------------------------------------------------------------- browser
const browser = await chromium.launch();

const readSession = (pg) => pg.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
  const p = ps.find((x) => x.id === id) || ps[0];
  const s = (p && p.sessions && p.sessions[0]) || null;
  return s ? { mode: s.mode, duration: s.duration, ms: s.ms, chars: s.chars, link: s.link || null } : null;
});

// ==================================================================== A
// The home page's first test is 30 seconds of clock, not 30 seconds of copy.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block", hasTouch: false });
  page.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));

  /* The clock, sped up. Everything the engine measures goes through
     performance.now(), so shadowing it scales the deadline, the
     elapsed milliseconds it reports and the countdown together --
     which is the point: a gate that only moved the deadline would
     prove nothing about the number that lands in the profile. */
  await page.addInitScript((scale) => {
    const raw = performance.now.bind(performance);
    const t0 = raw();
    performance.now = () => t0 + (raw() - t0) * scale;
    window.__ttClockScale = scale;
  }, CLOCK_SCALE);

  await page.goto(B + "/", { waitUntil: "networkidle" });
  chk(await page.evaluate(() => window.__ttClockScale === 4 && performance.now() > 0),
    "A. the scaled clock is installed");

  /* The premise, not the fix: the mode bar says what the first test is
     (decision 14 of 31 October 2026: 30 seconds, timed). If this ever
     changes, the number asserted below has to change with it. */
  const bar = await page.evaluate(() => ({
    mode: document.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]')?.dataset.modeRow,
    dur: document.querySelector('#tt-mode-bar [data-duration][aria-checked="true"]')?.dataset.duration,
  }));
  chk(bar.mode === "time" && bar.dur === "30", "A. the home page's mode bar says 30 seconds, timed", JSON.stringify(bar));
  /* Not static copy: the markup ships a "30" but the engine overwrites
     it from its own duration the moment it boots (updateLive ->
     ceil(duration/1000)), so an engine that took its default from
     anywhere else would repaint it before anybody types. */
  await page.waitForFunction(() => window.__tt && window.__tt.target);
  chk((await page.textContent('[data-live="time"]')) === "30",
    "A. the counter still reads 30 after the engine boots",
    await page.textContent('[data-live="time"]'));

  await page.waitForSelector("#tt-text .tt-char", { timeout: 8000 });
  await page.click("#tt-stage");
  const target = await page.$$eval("#tt-text .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  chk(target.split(/\s+/).filter(Boolean).length >= 60,
    "A. the text is far longer than 30 seconds of typing at this pace, so only the clock can end it",
    `${target.split(/\s+/).filter(Boolean).length} words`);

  /* 25 characters is a couple of virtual seconds. The rest of the run
     runs itself: the engine's frame loop ends it at the deadline
     whether or not anybody is still typing. */
  for (const ch of target.slice(0, 25)) await page.keyboard.type(ch, { delay: 30 });
  const shown = Number(await page.textContent('[data-live="time"]'));
  chk(Number.isFinite(shown) && shown <= 30,
    "A. the countdown never shows more than 30 seconds left", `showing ${shown}`);

  const appeared = await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 }).then(() => true).catch(() => false);
  chk(appeared, "A. the test ends by itself and the results card takes the text's place");
  if (!appeared) {
    console.log("\nRUN ABORTED — the home page's test never finished; nothing below can be measured.");
    await browser.close();
    server.close();
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(1);
  }

  const sess = await readSession(page);
  chk(!!sess && sess.mode === "time", "A. the run was recorded as a timed test", JSON.stringify(sess && sess.mode));
  const ms = (sess && sess.ms) || 0;
  chk(ms >= 29500 && ms <= 31400,
    "A. the stored run lasted about 30,000 ms", `ms=${ms}`);
  chk(sess && sess.duration === 30,
    "A. the stored run's duration setting is 30", `duration=${sess && sess.duration}`);
  chk(sess && Math.abs(sess.duration * 1000 - ms) <= 1500,
    "A. the setting and the clock agree",
    `duration=${sess && sess.duration}s ms=${ms}`);
  chk((await page.getAttribute("#tt-stage", "data-state")) === "done", "A. and the stage says the run is done");

  /* The share link is built from that record by share/session-link.js,
     the same path a Share button on /stats/ takes, and `dur` in it is
     the elapsed time. */
  const link = await page.evaluate(async () => {
    const m = await import("/assets/js/share/session-link.js");
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const p = ps.find((x) => x.id === id) || ps[0];
    const l = m.shortLinkForSession(p.sessions[0], { origin: "https://guerillatype.com" });
    return l ? { query: l.query, url: l.shortUrl, text: l.text } : null;
  });
  chk(!!link, "A. a share link can be built for the run");
  const dur = link ? new URLSearchParams(link.query).get("dur") : null;
  chk(dur === "30", "A. and it reports dur=30", `dur=${dur}`);

  /* The card's first action is Next test, on Enter. */
  await page.waitForTimeout(1100);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  chk(await page.$eval("#tt-results", (el) => el.hidden), "A. Enter on the card starts another test");
  chk((await page.getAttribute("#tt-stage", "data-state")) === "ready", "A. with a fresh one armed",
    `state=${await page.getAttribute("#tt-stage", "data-state")}`);

  await page.close();
}

// ==================================================================== B
// Enter and Space belong to the focused button.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block", hasTouch: false });
  page.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));
  const surfaceText = () => page.$$eval("#tt-text .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  /* 70 ms a key. The engine flags anything over 285 wpm as suspect and
     the results card is not the same card for a suspect run. */
  const runToTheEnd = async () => {
    await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 8000 });
    await page.click(".tt-stage").catch(() => {});
    const t = await surfaceText();
    for (const ch of t) await page.keyboard.type(ch, { delay: 70 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 });
  };
  /* One stable name per element, the same way for the focused element
     and for the card's list, so the two can be compared. ids where
     there are ids, the accessible label otherwise -- every button in
     the card is built by wrap(), which writes aria-label.

     The scope prefix is not decoration. The practice toolbar ALSO has
     a button labelled "Send feedback", so an unqualified key matched
     two elements and "Shift+Tab goes back one action" passed while
     focus had actually jumped out of the card entirely -- the exact
     shape of a check that cannot fail. */
  const KEY = (el) => (el.closest("#tt-results") ? "card/" : el.closest("#tt-bar") ? "bar/" : "")
    + (el.id || (el.tagName + ":" + (el.getAttribute("aria-label") || (el.textContent || "").trim().slice(0, 24))));
  const active = () => page.evaluate((keySrc) => {
    const key = new Function("el", "return (" + keySrc + ")(el)");
    const el = document.activeElement;
    if (!el || el === document.body) return { id: null, tag: null, key: "(body)", inDialog: false, inCard: false };
    return {
      id: el.id || null, tag: el.tagName, key: key(el),
      inDialog: !!el.closest("dialog"),
      inCard: !!el.closest("#tt-results"),
      dialogClass: el.closest("dialog") ? el.closest("dialog").className : null,
    };
  }, KEY.toString());

  await runToTheEnd();
  /* Since the board's card (plans/apple-sitewide.md, phase 3) Share is
     the second of the card's two main buttons, beside Next test, and
     More about this run, a heading of its own under the buttons, opens
     Details. More holds Share this test and Edit this card. */
  chk(await page.isVisible("#tt-results .results__actions > #tt-share") && !(await page.$("#tt-card-menu #tt-share")) && await page.isVisible("#tt-card-more"), "B. the results card has Share, beside Next test, and More");

  /* B0. The card takes the keyboard when it appears, and Tab walks it.
     Nothing here uses page.focus(): a user cannot call that, and using
     it was what hid the real bug in round 1 -- focus stayed on the
     hidden typing input, whose own keydown handler swallowed Tab for
     the restart chord, so ten Tabs never reached the card at all. */
  const landed = await active();
  /* Since a11y phase 2 the card's heading takes focus, so that a
     screen reader starts at "Here's how you did"; Tab from it walks the
     card exactly as it did from the card. */
  chk(landed.inCard && landed.tag === "H2", "B. the results card's heading takes focus when it appears", JSON.stringify(landed.key));

  /* An element with tabindex=-1 is not a tab stop. The run detail's
     word strip is one stop with the arrow keys inside it (the first
     word takes the tab, the rest are -1), so its other words are not
     in the Tab order and must not be expected there. */
  /* Since the results card of 31 October (plans/app.md, decisions 20
     and 21) the rest of the card sits in a Details section, closed
     until it is opened; what is inside a closed one is drawn nowhere
     and is not a tab stop, so the walk counts only what is drawn. A
     <summary> is a tab stop of its own. */
  const tabStops = () => page.$$eval("#tt-results a[href]:not([tabindex='-1']), #tt-results button:not([tabindex='-1']), #tt-results summary, #tt-results input:not([type=hidden]):not([tabindex='-1']), #tt-results [tabindex]:not([tabindex='-1'])",
    (els) => els.filter((el) => el.checkVisibility())
      .map((el) => "card/" + (el.id || (el.tagName + ":" + (el.getAttribute("aria-label") || (el.textContent || "").trim().slice(0, 24))))));
  let cardOrder = await tabStops();
  chk(cardOrder.length >= 3, "B. the card has actions to reach", JSON.stringify(cardOrder));
  const walked = [];
  for (let i = 0; i < cardOrder.length; i++) {
    await page.keyboard.press("Tab");
    walked.push((await active()).key);
  }
  chk(JSON.stringify(walked) === JSON.stringify(cardOrder),
    "B. Tab alone walks every action in the card, in order",
    `walked ${JSON.stringify(walked)} wanted ${JSON.stringify(cardOrder)}`);
  chk(walked.includes("card/tt-card-more") && walked.includes("card/tt-share"), "B. Share and More are reachable by Tab alone", JSON.stringify(walked));
  chk(walked.some((k) => /^card\/.*(Next test|Continue|Next quote|Back to|All )/.test(k)),
    "B. and so is the next/back action", JSON.stringify(walked));
  chk(walked.every((k) => k.startsWith("card/")), "B. and Tab never left the card", JSON.stringify(walked));

  /* Shift alone is not a character and must not move focus. It is
     pressed before the Tab in every Shift+Tab, so while the document
     handler stole focus on it, Shift+Tab always ran from the typing
     input and landed on the one button before the surface -- the
     whole card was unreachable backwards. */
  const beforeShift = (await active()).key;
  await page.keyboard.down("Shift");
  await page.waitForTimeout(120);
  chk((await active()).key === beforeShift,
    "B. pressing Shift alone does not move focus", `${beforeShift} -> ${(await active()).key}`);
  await page.keyboard.up("Shift");

  /* Shift+Tab walks back. Focus is on the last action after the loop. */
  const lastTwo = cardOrder.slice(-2)[0];
  await page.keyboard.press("Shift+Tab");
  chk((await active()).key === lastTwo, "B. Shift+Tab goes back one action", `${(await active()).key} vs ${lastTwo}`);

  // B1. Enter on Share opens the sheet, and focus moves into it.
  //     Reached by Tab, never by page.focus().
  /* Counted from the list above, not searched: a loop that misses its
     target walks the whole page instead of stopping. Focus is on
     cardOrder[at] after the Shift+Tab above. */
  let at = cardOrder.length - 2;
  const tabTo = async (want) => {
    const to = cardOrder.indexOf(want) >= 0 ? cardOrder.indexOf(want) : cardOrder.findIndex((k) => k.includes(want));
    for (let i = at; i < to; i++) await page.keyboard.press("Tab");
    for (let i = at; i > to; i--) await page.keyboard.press("Shift+Tab");
    at = to;
  };
  await tabTo("card/tt-share");
  chk((await active()).id === "tt-share", "B. Tab reaches Share", JSON.stringify(await active()));
  await page.keyboard.press("Enter");
  /* Each step waits for the sheet to open or close, not a fixed 300 or
     400 ms. Closing waits for the dialog's close event, whose handler
     puts focus back on Share: under load it ran after the Tab presses
     that follow, and pulled focus back from Details to Share. */
  await page.waitForFunction(() => { const d = document.querySelector("dialog.share-sheet"); return !!d && d.open; }, null, { timeout: 5000 }).catch(() => {});
  const sheetOpen = await page.evaluate(() => {
    const d = document.querySelector("dialog.share-sheet");
    return !!d && d.open;
  });
  chk(sheetOpen, "B. Enter on Share opens the share sheet");
  const inSheet = await active();
  chk(inSheet.inDialog && /share-sheet/.test(inSheet.dialogClass || ""),
    "B. and focus moved into the sheet", JSON.stringify(inSheet));
  chk(inSheet.id !== "tt-input", "B. focus was not stolen by the typing surface", JSON.stringify(inSheet.id));

  // B2. Escape closes it and gives focus back to the button.
  await page.evaluate(() => { const d = document.querySelector("dialog.share-sheet"); window.__sheetClosed = d ? new Promise((r) => d.addEventListener("close", () => setTimeout(r, 0), { once: true })) : null; });
  await page.keyboard.press("Escape");
  await Promise.race([page.evaluate(() => window.__sheetClosed), page.waitForTimeout(5000)]);
  await page.waitForFunction(() => { const d = document.querySelector("dialog.share-sheet"); return (!d || !d.open) && document.activeElement && document.activeElement.id === "tt-share"; }, null, { timeout: 5000 }).catch(() => {});
  chk(await page.evaluate(() => {
    const d = document.querySelector("dialog.share-sheet");
    return !d || !d.open;
  }), "B. Escape closes the sheet");
  chk((await active()).id === "tt-share", "B. and focus comes back to Share", JSON.stringify(await active()));

  // B3. Space activates it too -- a button's other keyboard press.
  await page.keyboard.press(" ");
  await page.waitForFunction(() => { const d = document.querySelector("dialog.share-sheet"); return !!d && d.open; }, null, { timeout: 5000 }).catch(() => {});
  chk(await page.evaluate(() => {
    const d = document.querySelector("dialog.share-sheet");
    return !!d && d.open;
  }), "B. Space on Share opens the sheet as well");
  await page.evaluate(() => { const d = document.querySelector("dialog.share-sheet"); window.__sheetClosed = d ? new Promise((r) => d.addEventListener("close", () => setTimeout(r, 0), { once: true })) : null; });
  await page.keyboard.press("Escape");
  await Promise.race([page.evaluate(() => window.__sheetClosed), page.waitForTimeout(5000)]);
  await page.waitForFunction(() => { const d = document.querySelector("dialog.share-sheet"); return (!d || !d.open) && document.activeElement && document.activeElement.id === "tt-share"; }, null, { timeout: 5000 }).catch(() => {});

  // B4. Enter on More about this run opens Details, and Tab then reaches Send feedback,
  //     which Enter presses. Send feedback lives in Details since the
  //     results card of 31 October, and opens the contact page with the
  //     test filled in since the contact page of the same day.
  const fbSel = '#tt-results button[onclick*="openFeedbackModal"]';
  chk(!(await page.isVisible(fbSel)), "B. Send feedback is not on the first screen, with Details closed");
  /* From Share, which still has focus after Escape: Tab reaches More
     about this run, the heading of Details, and Enter opens it. */
  await tabTo("card/SUMMARY:More about this run");
  chk((await active()).key === "card/SUMMARY:More about this run", "B. Tab reaches More about this run", JSON.stringify((await active()).key));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  chk(await page.evaluate(() => document.getElementById("tt-results-details").open), "B. Enter on More about this run opens Details");
  chk((await active()).key === "card/SUMMARY:More about this run", "B. and focus is on its heading", JSON.stringify((await active()).key));
  /* Its sections start closed: Send feedback is in This run, which Tab
     reaches and Enter opens. */
  cardOrder = await tabStops();
  at = cardOrder.indexOf("card/SUMMARY:More about this run");
  await tabTo("card/SUMMARY:This run");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  chk(await page.isVisible(fbSel), "B. and the card's Send feedback button is there, in the This run section");
  /* The replay in Details is built as it opens; count after it is in. */
  await page.waitForSelector("#tt-results-replay [data-replay]", { timeout: 5000 }).catch(() => {});
  cardOrder = await tabStops();
  at = cardOrder.indexOf("card/SUMMARY:This run");
  await tabTo("Send feedback");
  chk(/^card\/.*Send feedback/.test((await active()).key), "B. Tab reaches the card's Send feedback (not the toolbar's)", JSON.stringify({ at: (await active()).key, order: cardOrder }));
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/contact\//, { timeout: 5000 }).catch(() => {});
  const fbUrl = new URL(page.url());
  chk(fbUrl.pathname === "/contact/" && fbUrl.searchParams.get("about") === "test" && /wpm/.test(fbUrl.searchParams.get("test") || ""),
    "B. Enter on Send feedback opens the contact page with the test filled in", page.url());
  /* Put Details back as a new visitor finds it: closed. */
  await page.goBack({ waitUntil: "load" }).catch(() => {});
  await page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.resultDetailsOpen = false; return p; });
  }).catch(() => {});

  // B5. The behaviour the focus-stealing handler exists for: an
  //     ordinary character with a toolbar button focused still starts
  //     the run. This is what a narrower fix (letting every key
  //     through to a focused button) would break.
  await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 8000 });
  const t2 = await surfaceText();
  await page.focus("#tt-restart");
  chk((await active()).id === "tt-restart", "B. a toolbar button has focus, not the surface");
  await page.keyboard.type(t2[0], { delay: 70 });
  await page.waitForTimeout(200);
  chk((await page.getAttribute("#tt-stage", "data-state")) === "running",
    "B. a printable key with a toolbar button focused still starts the run");
  chk((await active()).id === "tt-input", "B. and focus moved to the typing surface");
  chk(await page.$$eval(".tt-char--incorrect", (els) => els.length) === 0,
    "B. the key counted as the first correct character, not an error");

  /* B6. The other side of letting Tab out: while a run is in progress
     the Tab-then-Enter restart chord must still work, because that is
     what the interception is for. Tab is released only once the stage
     says the run is done. */
  await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 8000 });
  await page.click(".tt-stage").catch(() => {});
  const t3 = await surfaceText();
  for (const ch of t3.slice(0, 6)) await page.keyboard.type(ch, { delay: 70 });
  chk((await page.getAttribute("#tt-stage", "data-state")) === "running", "B. a run is in progress");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  chk((await page.getAttribute("#tt-stage", "data-restart-armed")) === "true",
    "B. Tab during a run still arms the restart chord");
  chk((await active()).id === "tt-input", "B. and does not move focus out of the surface", JSON.stringify((await active()).key));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  chk((await page.getAttribute("#tt-stage", "data-state")) === "ready",
    "B. Enter after it restarts the run", `state=${await page.getAttribute("#tt-stage", "data-state")}`);
  chk(await page.$$eval(".tt-char--correct", (els) => els.length) === 0, "B. with nothing typed yet");

  await page.close();
}

// ==================================================================== C
// The home page's test once built a TypingEngine of its own (a tape
// sprint). It was the one call site that never learned about "This
// device has a physical keyboard" (verifier round 1, a fifth call
// site), so on an iPad with the switch on /practice/ focused itself and
// the home page still sat behind "tap to start". The home page is now
// the practice page's own test; this keeps it honest there. Same page,
// same device, preference off then on.
{
  /* A real iPad user agent as well as touch: both halves of
     isMobileLike() have to say soft keyboard, or the preference is not
     what is being tested. */
  const kb = await browser.newPage({
    viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, serviceWorkers: "block",
    userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  kb.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));
  const focusedId = () => kb.evaluate(() => (document.activeElement && document.activeElement.id) || null);

  await kb.goto(B + "/", { waitUntil: "networkidle" });
  await kb.waitForSelector("#tt-text .tt-char", { timeout: 8000 });
  chk(await kb.evaluate(() => matchMedia("(hover: none) and (pointer: coarse)").matches
    && /ipad/i.test(navigator.userAgent)), "C. the home page is on a touch-first tablet");
  chk((await kb.getAttribute("#tt-stage", "data-mobile-waiting")) === "true",
    "C. with the preference off the test waits for a tap");
  chk((await focusedId()) !== "tt-input", "C. and takes no focus", String(await focusedId()));

  await storeDefault(kb);   // a visit stores no profile until the first save
  await kb.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const p = ps.find((x) => x.id === id) || ps[0];
    p.preferences = p.preferences || {};
    p.preferences.physicalKeyboard = true;
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  await kb.reload({ waitUntil: "networkidle" });
  await kb.waitForSelector("#tt-text .tt-char", { timeout: 8000 });
  chk((await focusedId()) === "tt-input", "C. with it on the home page's test focuses itself", String(await focusedId()));
  chk((await kb.getAttribute("#tt-stage", "data-mobile-waiting")) !== "true", "C. and is not waiting for a tap");

  /* Focus is not the point on its own -- being typable is. */
  const target = await kb.$$eval("#tt-text .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  for (const ch of target.slice(0, 5)) await kb.keyboard.type(ch, { delay: 70 });
  await kb.waitForTimeout(150);
  chk((await kb.getAttribute("#tt-stage", "data-state")) === "running",
    "C. and the first key starts the run with no tap at all",
    `state=${await kb.getAttribute("#tt-stage", "data-state")}`);
  chk(await kb.$$eval("#tt-text .tt-char--incorrect", (els) => els.length) === 0, "C. with no stray errors");
  await kb.close();
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
