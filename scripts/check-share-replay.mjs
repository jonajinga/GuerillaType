/* The replay player on /r/: does it show the run that was actually
   typed, and does it stay inside the promise the page makes?

   The thing being guarded is not "a player exists". It is that the
   replay is the SAME RUN. A player that drew plausible-looking text
   would pass a screenshot review and be worthless; so every assertion
   here is tied back to a real run typed through the real engine in
   this same process, at 70 ms/key, with two mistakes and a backspace
   in it. What the typist's screen ended up showing -- how many glyphs
   went green, how many went red -- is measured on the practice page,
   and the replay has to reproduce it exactly, from nothing but the URL.

   What must hold:

     A. A real run at 70 ms/key: two wrong keys, one backspace, the
        full share URL taken off the share sheet (Copy link), and the
        live glyph counts read off the practice surface.
     B. That URL opened in a FRESH context: the Play button is visible,
        __ttReplay.play(16) runs to the end, and at the end the replay
        surface carries exactly the live counts, the wpm is within
        1 of the number in the query, and the page says it matches.
     C. Seek to the middle: the counts equal an independent recount of
        events 0..k done here, in Node, from the decoded log -- not a
        number the player handed over.
     D. A link with no replay in it: no Play button, no replay root,
        and the rest of the page exactly as D2 left it.
     E. Nothing plays until Play is pressed -- for a normal viewer as
        much as for one who asked for reduced motion, who additionally
        gets a caret that does not blink.
     F. Not one request during playback leaves the origin, and not one
        carries any part of the fragment.
     G. The player is not an input. Keys pressed at it change nothing:
        the engine is driven by the scheduler and by nothing else.
     K2. Type this test with a mistake left in: the word-by-word
        comparison still counts every word both typists finished.
     K. Type this test (plans/app.md, decision 25): the same text, mode
        and length; the sharer's run as a ghost cursor that is, at every
        event, where the replay's cursor is; and a finished run that is
        the viewer's own, saved with the viewer's numbers and keys and
        never the sharer's, with no request off this site meanwhile. It
        sets no personal best, because its text came from a link.
     L. A timed run that reached ten words replays those ten, the next,
        and no word past it, before and after Play, on the results card and on
        /r/ (where the words at rest are hidden for the replay), and
        still plays every event to its clock and matches.

   Usage:
     OG_SKIP=1 npm run build && npm run share-replay
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { pressShare } from "./lib/test-bar.mjs";

/* Dynamic and guarded, for the same reason check-share-page.mjs does
   it: a verifier's first move is to revert src/ and run this again,
   and a bare static import would answer with a Node stack trace about
   a missing module instead of a FAIL with a count. */
let codec;
const MISSING = [];
try {
  codec = await import("../src/assets/js/share/codec.js");
} catch (e) {
  MISSING.push(`src/assets/js/share/codec.js (${e && e.message ? e.message : e})`);
}
try {
  await stat(resolve("src/assets/js/share/replay.js"));
} catch {
  MISSING.push("src/assets/js/share/replay.js");
}
if (MISSING.length) {
  console.log(`  FAIL  the replay player is not in this tree — ${MISSING.join(", ")}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  console.log("\n0 passed, 1 failed");
  process.exit(1);
}

/* Port from the task id. 8080 is never ours; 8765 belongs to the older
   gates; 9495 and 9497 belong to D2's. */
const PORT = Number(process.env.PORT) || 9521;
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
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8",
};
try {
  await stat(join(ROOT, "r", "index.html"));
} catch {
  chk(false, "the /r/ page is in _site — run `OG_SKIP=1 npm run build` first");
  console.log(`\n${pass} passed, ${fail} failed`);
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

/* A 200 is not evidence the right thing answered. This project has
   already lost a full test run to a server that was somebody else's
   build, so: fetch the page AND the module under test, and compare the
   module byte for byte with the one in this worktree. */
const { createHash } = await import("node:crypto");
const md5 = (buf) => createHash("md5").update(buf).digest("hex");
const probe = await fetch(B + "/r/").then((r) => r.text()).catch(() => "");
const isThisProject = /<title>[^<]*GuerillaType[^<]*<\/title>/.test(probe) && /id=["']?tt-shared["'\s>]/.test(probe);
chk(isThisProject, `the server on ${PORT} is this project's /r/ page`);
let sameBuild = false;
try {
  const served = Buffer.from(await (await fetch(B + "/assets/js/share/replay.js")).arrayBuffer());
  const mine = await readFile(join(ROOT, "assets", "js", "share", "replay.js"));
  sameBuild = md5(served) === md5(mine);
  chk(sameBuild, "and it is serving THIS worktree's replay.js", `md5 ${md5(served).slice(0, 12)}`);
} catch (e) {
  chk(false, "and it is serving THIS worktree's replay.js", String(e && e.message));
}
if (!isThisProject || !sameBuild) {
  console.log("\nRUN ABORTED — refusing to test something that is not this build.");
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}

// ---------------------------------------------------------------- browser
const browser = await chromium.launch();
const mkContext = () => browser.newContext({
  viewport: { width: 1366, height: 900 },
  serviceWorkers: "block",
  hasTouch: false,
});
const context = await mkContext();
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 200)));

async function bail(msg) {
  chk(false, msg);
  console.log("\nRUN ABORTED — the counts below are partial.");
  await browser.close().catch(() => {});
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
const waitOr = async (fn, msg, timeout = 15000) => {
  try { await fn(timeout); return true; }
  catch { await bail(msg); return false; }
};

// =============================================================== A
console.log("\nA. a real run: 70 ms/key, two wrong keys, one backspace");
await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
await waitOr((t) => page.waitForSelector(".tt-char", { timeout: t }), "A. the practice surface painted");
await page.click(".tt-stage").catch(() => {});
const TARGET = await page.$$eval("#tt-text .tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
chk(TARGET.length > 20, "A. there is a real target to type", `${TARGET.length} chars`);

/* 70 ms/key. Anything faster reads as over 285 wpm and the engine
   flags the result suspect, which is a different code path. The two
   mistakes are placed by hand so the run is not all-green: one is
   corrected with a backspace (so the replay has to rewind), one is
   left standing (so the replay has to keep a red glyph). */
const wrongFor = (ch) => (ch === "q" ? "z" : "q");
const FIX_AT = 4, LEAVE_AT = 11;
for (let i = 0; i < TARGET.length; i++) {
  const ch = TARGET[i];
  if (i === FIX_AT) {
    await page.keyboard.type(wrongFor(ch), { delay: 70 });
    await page.keyboard.press("Backspace", { delay: 70 });
    await page.keyboard.type(ch, { delay: 70 });
  } else if (i === LEAVE_AT) {
    await page.keyboard.type(wrongFor(ch), { delay: 70 });
  } else {
    await page.keyboard.type(ch, { delay: 70 });
  }
}
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
  "A. the run finished and the results card is up");
await waitOr((t) => page.waitForFunction(() => {
  const b = document.getElementById("tt-share");
  return b && (b.getAttribute("data-share-url") || "").includes("#");
}, null, { timeout: t }), "A. the Share button got its fragment-bearing url");

/* What the typist's screen ended up showing. This is the number the
   replay has to reproduce, and it is read off the DOM, not computed. */
const live = await page.evaluate(() => ({
  correct: document.querySelectorAll("#tt-text .tt-char--correct").length,
  incorrect: document.querySelectorAll("#tt-text .tt-char--incorrect").length,
  wpm: parseFloat(document.querySelector(".results__title-num").textContent),   /* exact speeds (release 257): 157.60 */
  acc: parseInt(Array.from(document.querySelectorAll(".results__metric"))
    .find((m) => /accuracy/.test(m.textContent)).querySelector(".results__value").textContent, 10),
}));
chk(live.incorrect === 1 && live.correct === TARGET.length - 1,
  "A. the live surface ended with one red glyph and the rest green",
  `${live.correct} correct, ${live.incorrect} incorrect, ${TARGET.length} chars`);
chk(live.acc < 100 && live.acc > 80, "A. and an accuracy that is neither perfect nor a robot's", `${live.acc}%`);

/* Off the clipboard, not out of the dataset: on a desktop the Share
   button itself copies the link (plans/app.md, decision 24), which is
   the path a real person's link takes, and it carries the fragment. */
await page.evaluate(() => navigator.clipboard.writeText("__nothing__"));
await pressShare(page);
await page.waitForTimeout(400);
const FULL_URL = await page.evaluate(() => navigator.clipboard.readText());
await page.keyboard.press("Escape");
chk(FULL_URL.startsWith(B + "/r/?") && FULL_URL.includes("#"),
  "A. Share copies a /r/ link with a fragment", FULL_URL.slice(0, 80));

const FRAG = new URLSearchParams(FULL_URL.split("#")[1] || "");
const QUERY = new URLSearchParams(new URL(FULL_URL.split("#")[0]).search);
chk(FRAG.get("t") === TARGET, "A. the fragment carries the target, whole", (FRAG.get("t") || "").slice(0, 40));
const LOG = await codec.unpackLog({ r: FRAG.get("r"), ru: FRAG.get("ru") });
/* The log says first that its run lines up at each space (plans/slips.md).
   That mark is no key: the player does not play it, and nothing below
   counts it. */
chk(!!LOG && codec.linesUp(LOG.entries), "A. the log says which rule the run was typed by");
if (LOG) LOG.entries = codec.withoutRule(LOG.entries);
chk(!!LOG && LOG.entries.length === TARGET.length + 2,
  "A. and a keystroke log of every key pressed, the backspace included",
  LOG ? `${LOG.entries.length} entries for ${TARGET.length} chars + 1 retype + 1 backspace` : "did not decode");
if (!LOG) await bail("A. the log has to decode or nothing below means anything");
/* A short log is not a small problem: it means the engine stopped
   recording, and every count below would be measuring an empty replay
   against a real run. Stop here, with a number, rather than 40 lines
   down with a stack trace. */
if (LOG.entries.length < TARGET.length) {
  await bail(`A. the log is far too short to be this run — ${LOG.entries.length} entries for ${TARGET.length} typed characters`);
}
chk(Number(QUERY.get("wpm")) === live.wpm && Number(QUERY.get("acc")) === live.acc,
  "A. the query carries the numbers the card showed", `${QUERY.get("wpm")} wpm, ${QUERY.get("acc")}%`);

/* An independent recount, done here, from the decoded log. Yes, it is
   a second implementation of the engine's rules -- that is the point:
   if the player fed events in the wrong order, fed one twice, or
   silently dropped the backspace, the player's own numbers would still
   agree with themselves and only an outside count would notice. Valid
   for the default preferences this run used (freedom on, nothing else),
   which is what the "o" parameter is checked to be below. */
function recount(entries, target, k) {
  const marks = new Array(target.length).fill(0); // 0 untyped, 1 correct, 2 wrong
  let cursor = 0, keys = 0, done = false;
  const upto = Math.min(k, entries.length);
  for (let i = 0; i < upto; i++) {
    const ch = entries[i][0];
    const cp = ch.codePointAt(0);
    if (cp === 0x03 || cp === 0x04) continue;          // pause, ended
    if (cp === 0x01 || cp === 0x02) {                  // backspace, word backspace
      if (done || cursor === 0) continue;
      let steps = 1;
      if (cp === 0x02) {
        steps = 0;
        let j = cursor - 1;
        while (j >= 0 && target[j] === " ") { steps++; j--; }
        while (j >= 0 && target[j] !== " ") { steps++; j--; }
        if (steps === 0) steps = 1;
      }
      for (let s = 0; s < steps && cursor > 0; s++) { cursor--; marks[cursor] = 0; }
      continue;
    }
    if (done) continue;
    keys++;
    if (cursor >= target.length) continue;
    marks[cursor] = ch === target[cursor] ? 1 : 2;
    cursor++;
    if (cursor >= target.length) done = true;          // words mode ends here
  }
  return {
    correct: marks.filter((m) => m === 1).length,
    incorrect: marks.filter((m) => m === 2).length,
    cursor, keys,
  };
}
{
  const whole = recount(LOG.entries, TARGET, LOG.entries.length);
  chk(whole.correct === live.correct && whole.incorrect === live.incorrect,
    "A. and replaying the log on paper gives the screen the typist saw",
    `paper ${whole.correct}/${whole.incorrect} vs screen ${live.correct}/${live.incorrect}`);
}
/* The card rounds accuracy down (release 241), never to the nearest: a
   64 of 66 run is 96.97%, which reads 96.9 on the card and 96 in its link,
   and the log read back by the engine's own walk says the same. */
{
  const { analyseRun } = await import("../src/assets/js/engine/metrics.js");
  const { shownAccuracy } = await import("../src/assets/js/util/number-look.js");
  const truth = analyseRun(LOG.entries, TARGET, { prefs: {}, mode: "words" });
  const cardAcc = await page.evaluate(() => (Array.from(document.querySelectorAll(".results__metric"))
    .find((m) => /accuracy/.test(m.textContent)).querySelector(".results__value").textContent || "").trim());
  chk(Number(QUERY.get("acc")) === Number(shownAccuracy(truth.accuracy, false)),
    "A. the link's accuracy is the log's, rounded down", `${QUERY.get("acc")} vs ${truth.accuracy.toFixed(3)}`);
  chk(parseFloat(cardAcc) === Number(shownAccuracy(truth.accuracy, true)),
    "A. and the card's is the log's, rounded down to the tenth, never up", `${cardAcc} vs ${truth.accuracy.toFixed(3)}`);
}
{
  const { shownAccuracy } = await import("../src/assets/js/util/number-look.js");
  chk(shownAccuracy((64 / 66) * 100, true) === "96.9" && shownAccuracy((64 / 66) * 100, false) === "96",
    "A. a 64 of 66 run is 96.9 on the card and 96 in its link", `${shownAccuracy((64 / 66) * 100, true)} and ${shownAccuracy((64 / 66) * 100, false)}`);
}
chk(!FRAG.get("o"), "A. the run used the default preferences (no o in the fragment)", FRAG.get("o") || "(absent)");

// =============================================================== B
console.log("\nB. the same link, opened cold: the player reproduces the run");
const ctxB = await mkContext();
const pageB = await ctxB.newPage();
const bErrors = [];
pageB.on("pageerror", (e) => bErrors.push(String(e).slice(0, 200)));
/* Every request from the moment this document starts loading, for F. */
const seen = [];
const seenD = [];
pageB.on("request", (req) => {
  let body = "";
  try { body = req.postData() || ""; } catch { body = ""; }
  seen.push({ url: req.url(), body, headers: req.headers() });
});
await pageB.goto(FULL_URL, { waitUntil: "networkidle" });
await waitOr((t) => pageB.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: t }),
  "B. the player mounted from the link alone");

chk(await pageB.isVisible("#tt-replay-play"), "B. the Play button is visible");
chk(await pageB.isVisible("#tt-replay-root"), "B. so is the replay panel");
chk(await pageB.isVisible("[data-replay-surface]"), "B. and the surface it paints on");
{
  const labels = await pageB.evaluate(() => Array.from(
    document.querySelectorAll("#tt-replay-root button, #tt-replay-root input[type=range]")
  ).map((el) => ({ tag: el.tagName, label: el.getAttribute("aria-label") || "" })));
  chk(labels.length >= 7, "B. every control is a real button or slider", `${labels.length} controls`);
  chk(labels.every((l) => l.label.length > 3),
    "B. and every one of them says what it does",
    labels.map((l) => l.label || "(none)").join(" | ").slice(0, 120));
}
{
  /* Keyboard focus has to be visible. The ring comes from the site's
     global :focus-visible rule, which only applies to real focusable
     elements -- a div dressed as a button would show nothing. */
  await pageB.focus("#tt-replay-play");
  await pageB.keyboard.press("Tab");
  await pageB.keyboard.press("Shift+Tab");
  const ring = await pageB.evaluate(() => {
    const el = document.getElementById("tt-replay-play");
    const cs = getComputedStyle(el);
    return { id: document.activeElement && document.activeElement.id, w: cs.outlineWidth, style: cs.outlineStyle };
  });
  chk(ring.id === "tt-replay-play" && parseFloat(ring.w) > 0 && ring.style !== "none",
    "B. the focused control draws a visible ring", `${ring.w} ${ring.style}`);
}

/* Where playback begins in the request log. Everything before this
   line is the page loading -- webfonts from bunny.net, the site's
   normal furniture. Section F asks a narrower and
   more useful question: once the replay is running, does the player
   itself talk to anyone? */
const playbackMark = seen.length;
const playedAt = await pageB.evaluate(() => {
  window.__ttReplay.seek(0);
  window.__ttReplay.play(16);
  return window.__ttReplay.state().speed;
});
chk(playedAt === 16, "B. play(16) sets the speed the gate asked for", String(playedAt));
await waitOr((t) => pageB.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: t }),
  "B. the replay ran to the end");

const endState = await pageB.evaluate(() => {
  const s = window.__ttReplay.state();
  return Object.assign(s, {
    domCorrect: document.querySelectorAll("[data-replay-surface] .tt-char--correct").length,
    domIncorrect: document.querySelectorAll("[data-replay-surface] .tt-char--incorrect").length,
    verdictShown: (() => {
      const v = document.querySelector("[data-replay-verdict]");
      return v && !v.hidden ? v.textContent.trim() : "";
    })(),
  });
});
chk(endState.domCorrect === live.correct,
  "B. the replay ends with exactly the green glyphs the live run had",
  `replay ${endState.domCorrect} vs live ${live.correct}`);
chk(endState.domIncorrect === live.incorrect,
  "B. and exactly the red ones", `replay ${endState.domIncorrect} vs live ${live.incorrect}`);
chk(endState.index === LOG.entries.length,
  "B. every recorded event was delivered, no more and no fewer",
  `${endState.index} of ${LOG.entries.length}`);
chk(endState.keystrokes === TARGET.length + 1,
  "B. the engine counted one keystroke per key pressed", String(endState.keystrokes));
chk(Math.abs(endState.wpm - Number(QUERY.get("wpm"))) <= 1,
  "B. the wpm it computes is within 1 of the number in the query",
  `replay ${endState.wpm} vs shared ${QUERY.get("wpm")}`);
chk(Math.abs(endState.accuracy - Number(QUERY.get("acc"))) <= 1,
  "B. and the accuracy within a point",
  `replay ${endState.accuracy}% vs shared ${QUERY.get("acc")}%`);
chk(endState.verdict === "match" && /Matches the shared numbers/.test(endState.verdictShown),
  "B. so the page says it matches the shared numbers", endState.verdictShown || "(nothing shown)");
chk(/^✓/.test(endState.verdictShown), "B. with a tick in front of it", endState.verdictShown.slice(0, 6));
chk(!/—|–/.test(endState.verdictShown), "B. and no em-dash in it", endState.verdictShown);
chk(bErrors.length === 0, "B. the page threw nothing while playing", bErrors.join(" | "));
chk(endState.shownChars === endState.fullChars && endState.fullChars === Array.from(TARGET).length,
  "B. a words run typed to its end shows its whole text, cut nowhere",
  `${endState.shownChars} of ${endState.fullChars} characters shown`);

/* Speed has to mean something. Every wait in the scheduler is divided
   by it, so the same run at 4x must take appreciably less wall time
   than at 1x -- and a player that had quietly stopped dividing would
   still pass every count, every glyph and every verdict above. Measured
   in the page, end to end, with generous slack: the expected ratio is
   0.25 and the assertion only asks for under a half. */
{
  const timeAt = (speed) => pageB.evaluate((sp) => new Promise((resolve) => {
    window.__ttReplay.pause();
    window.__ttReplay.seek(0);
    const t0 = performance.now();
    window.__ttReplay.play(sp);
    const tick = () => {
      if (window.__ttReplay.state().finished) return resolve(Math.round(performance.now() - t0));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), speed);
  const at1 = await timeAt(1);
  const at4 = await timeAt(4);
  chk(at1 > 1500, "B. the fixture is long enough for speed to be measurable", `${at1} ms at 1x`);
  chk(at4 < at1 / 2, "B. the same run at 4x takes less than half the wall time",
    `${at1} ms at 1x, ${at4} ms at 4x, ratio ${(at4 / at1).toFixed(2)}`);
}

/* A replay of a DIFFERENT run must not say it matches. Same page, same
   player, numbers from somebody else's link: the verdict has to flip,
   or it is decoration. Two fixtures, because one that is 25 wpm out
   holds the tolerance to nothing -- widening it from 1 to 10 would
   still pass. The second is 2 wpm out: one more than is allowed.

   The fixture is built from the wpm the REPLAY computed a moment ago,
   not from the wpm in the query. Those two are allowed to differ by 1
   -- this gate says so itself, twenty lines up -- so a fixture placed
   2 above the query could land 1 from the replay, inside the tolerance,
   and the verdict would correctly read "matches" while this section
   called it a failure. That is a guard accusing a healthy tree, and it
   fired on one clean run in four before a verifier caught it. Measured
   from the replay's own number, the distance is exact by construction. */
{
  const base = endState.wpm;
  for (const [gap, why] of [[25, "25 wpm out"], [2, "2 wpm out, just past the tolerance"]]) {
    /* Away from the replay's number by exactly `gap`, in whichever
       direction stays inside the 0-400 the validator accepts. */
    const fixtureWpm = base + gap <= 400 ? base + gap : base - gap;
    const ctxX = await mkContext();
    const pageX = await ctxX.newPage();
    const other = new URL(FULL_URL);
    const q = new URLSearchParams(other.search);
    q.set("wpm", String(fixtureWpm));
    const bogus = `${other.origin}${other.pathname}?${q.toString()}#${FULL_URL.split("#")[1]}`;
    await pageX.goto(bogus, { waitUntil: "networkidle" });
    await pageX.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
    await pageX.evaluate(() => { window.__ttReplay.seek(0); window.__ttReplay.play(16); });
    await pageX.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: 15000 });
    const v = await pageX.evaluate(() => ({
      s: window.__ttReplay.state(),
      text: (document.querySelector("[data-replay-verdict]").textContent || "").trim(),
    }));
    chk(Math.abs(v.s.shared.wpm - base) === gap,
      `B. the ${why} fixture really is ${gap} from the replay's own number`,
      `link says ${v.s.shared.wpm}, the replay computed ${base}`);
    /* The same log, the same target, the same engine: the number the
       replay computes must not move between one page and the next. If
       this ever fails it is the replay that is wrong, not the fixture --
       which is the point of asserting it rather than allowing slack. */
    chk(v.s.wpm === base,
      "B. ...and the replay computes the same wpm as it did on the first page",
      `${v.s.wpm} here, ${base} there`);
    chk(v.s.verdict === "differ" && /Replay differs from the numbers it was shared with/.test(v.text),
      `B. a link ${why} says the replay differs`, v.text || "(nothing shown)");
    await ctxX.close();
  }
}

// =============================================================== C
console.log("\nC. the scrub: state rebuilt from events 0..k");
const MID = Math.floor(LOG.entries.length / 2);
const paperMid = recount(LOG.entries, TARGET, MID);
const mid = await pageB.evaluate((k) => {
  window.__ttReplay.pause();
  window.__ttReplay.seek(k);
  const s = window.__ttReplay.state();
  return Object.assign(s, {
    domCorrect: document.querySelectorAll("[data-replay-surface] .tt-char--correct").length,
    domIncorrect: document.querySelectorAll("[data-replay-surface] .tt-char--incorrect").length,
    scrub: Number(document.querySelector("[data-replay-scrub]").value),
  });
}, MID);
chk(mid.index === MID, "C. the player is where it was told to go", `${mid.index} of ${LOG.entries.length}`);
chk(mid.domCorrect === paperMid.correct,
  "C. the green glyphs are exactly the recount of events 0..k",
  `player ${mid.domCorrect} vs recount ${paperMid.correct}`);
chk(mid.domIncorrect === paperMid.incorrect,
  "C. and so are the red ones", `player ${mid.domIncorrect} vs recount ${paperMid.incorrect}`);
chk(mid.cursor === paperMid.cursor, "C. and the caret is at the same character",
  `player ${mid.cursor} vs recount ${paperMid.cursor}`);
chk(mid.scrub === MID, "C. the slider reads the position it seeked to", String(mid.scrub));
/* Seeking away from a finished run has to clear the finish state, all
   of it. playedAll is in here because it was the one field seek()
   forgot, which left the player reporting "I played every event" about
   a run that was no longer over. */
chk(mid.finished === false && mid.verdict === null && mid.playedAll === false,
  "C. and a mid-run seek is not a finished run, in any of the fields that say so",
  `finished=${mid.finished} verdict=${mid.verdict} playedAll=${mid.playedAll}`);

/* Seeking backwards has to rebuild, not rewind: a backspace is not
   invertible, so the only state that is certainly right is the one
   built from the beginning. Check a point BEFORE the correction. */
{
  const early = 3;
  const paperEarly = recount(LOG.entries, TARGET, early);
  const got = await pageB.evaluate((k) => {
    window.__ttReplay.seek(k);
    return {
      correct: document.querySelectorAll("[data-replay-surface] .tt-char--correct").length,
      incorrect: document.querySelectorAll("[data-replay-surface] .tt-char--incorrect").length,
      untouched: document.querySelectorAll("[data-replay-surface] .tt-char:not(.tt-char--correct):not(.tt-char--incorrect)").length,
    };
  }, early);
  chk(got.correct === paperEarly.correct && got.incorrect === paperEarly.incorrect,
    "C. seeking backwards rebuilds rather than rewinds",
    `${got.correct}/${got.incorrect} vs ${paperEarly.correct}/${paperEarly.incorrect}`);
  chk(got.untouched === TARGET.length - early,
    "C. everything after the seek point is untyped again", `${got.untouched} untouched`);
}

/* Home, End and the arrow steps, on the player and not on the page. */
{
  const steps = await pageB.evaluate(async () => {
    const root = document.querySelector("[data-replay]");
    const btn = document.getElementById("tt-replay-play");
    btn.focus();
    window.__ttReplay.seek(20);
    const fire = (key) => root.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    const before = window.__ttReplay.state().index;
    fire("ArrowLeft");
    const left = window.__ttReplay.state().index;
    fire("ArrowRight");
    const right = window.__ttReplay.state().index;
    fire("Home");
    const home = window.__ttReplay.state().index;
    fire("End");
    const end = window.__ttReplay.state().index;
    return { before, left, right, home, end, total: window.__ttReplay.state().total };
  });
  chk(steps.left === steps.before - 10 && steps.right === steps.before,
    "C. left and right step ten keystrokes", JSON.stringify(steps));
  chk(steps.home === 0 && steps.end === steps.total, "C. Home and End jump to the ends", JSON.stringify(steps));
}

// =============================================================== D
console.log("\nD. a link with no replay in it");
{
  const noReplay = `${FULL_URL.split("#")[0]}#v=1&t=${encodeURIComponent(TARGET)}`;
  const ctxD = await mkContext();
  const pageD = await ctxD.newPage();
  const dErrors = [];
  pageD.on("pageerror", (e) => dErrors.push(String(e).slice(0, 200)));
  /* This page is also the baseline for F: the same /r/ with no player
     on it, so whatever off-origin hosts it talks to are the site's own
     furniture (webfonts) and not the replay's. */
  pageD.on("request", (req) => seenD.push({ url: req.url() }));
  await pageD.goto(noReplay, { waitUntil: "networkidle" });
  await pageD.waitForSelector("#tt-shared:not([hidden])", { timeout: 9000 });
  await pageD.waitForTimeout(250);
  const d = await pageD.evaluate(() => ({
    rootHidden: !!document.getElementById("tt-replay-root").hidden,
    playHidden: !!document.getElementById("tt-replay-play").hidden,
    playVisible: !!document.getElementById("tt-replay-play").offsetParent,
    surfaces: document.querySelectorAll("[data-replay-surface]").length,
    ready: !!(window.__ttReplay && window.__ttReplay.ready),
    played: window.__ttReplay ? window.__ttReplay.play(4) : "no namespace",
    text: (document.querySelector('[data-r="text"]').textContent || "").slice(0, 20),
    textShown: !document.querySelector('[data-r="text"]').hidden && !!document.querySelector('[data-r="text"]').offsetParent,
    wpm: document.querySelector('[data-r="wpm"]').textContent,
  }));
  chk(d.rootHidden && !d.playVisible, "D. no Play button and no replay root",
    `root hidden=${d.rootHidden} button visible=${d.playVisible}`);
  chk(d.surfaces === 0, "D. and no replay surface was built at all", `${d.surfaces} found`);
  chk(d.ready === false && d.played === false, "D. __ttReplay answers no rather than throwing", String(d.played));
  chk(d.textShown, "D. a link with no replay keeps the words at rest");
  chk(/^\d+\.\d{2}$/.test(d.wpm) && Number(d.wpm) === Number(QUERY.get("wpm")) && d.text.length > 5,
    "D. the page is otherwise exactly what D2 left: numbers and text", `${d.wpm} wpm, text "${d.text}"`);
  chk(dErrors.length === 0, "D. and it threw nothing", dErrors.join(" | "));
  await ctxD.close();
}

// =============================================================== E
console.log("\nE. nothing plays until Play is pressed");
/* Both kinds of visitor, because "it does not start by itself" is the
   decision for everybody, not a concession to one media query. Reduced
   motion gets one extra thing on top: the caret stops blinking. */
for (const viewer of ["a normal viewer", "prefers-reduced-motion"]) {
  const reduce = viewer !== "a normal viewer";
  const ctxE = await mkContext();
  const pageE = await ctxE.newPage();
  const eErrors = [];
  pageE.on("pageerror", (e) => eErrors.push(String(e).slice(0, 200)));
  if (reduce) await pageE.emulateMedia({ reducedMotion: "reduce" });
  await pageE.goto(FULL_URL, { waitUntil: "networkidle" });
  await pageE.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });

  const atLoad = await pageE.evaluate(() => window.__ttReplay.state());
  chk(atLoad.playing === false && atLoad.index === 0,
    `E. ${viewer}: the player mounts at rest`, `playing=${atLoad.playing} index=${atLoad.index}`);
  /* Long enough that a run which HAD started would be most of the way
     through it: this fixture is about five seconds at 1x. */
  await pageE.waitForTimeout(1200);
  const later = await pageE.evaluate(() => ({
    s: window.__ttReplay.state(),
    glyphs: document.querySelectorAll("[data-replay-surface] .tt-char--correct, [data-replay-surface] .tt-char--incorrect").length,
    label: (document.getElementById("tt-replay-play").textContent || "").trim(),
    caretAnim: (() => {
      const c = document.querySelector("[data-replay-surface] .tt-caret");
      return c ? getComputedStyle(c).animationName : "(no caret)";
    })(),
  }));
  chk(later.s.playing === false && later.s.index === 0,
    `E. ${viewer}: and a second later it still has not started`,
    `playing=${later.s.playing} index=${later.s.index}`);
  chk(later.glyphs === 0,
    `E. ${viewer}: not one character has been painted`, `${later.glyphs} glyphs`);
  chk(await pageE.isVisible("#tt-replay-play") && /play/i.test(later.label),
    `E. ${viewer}: the Play button is there, waiting`, later.label || "(no label)");
  chk(atLoad.reducedMotion === reduce,
    `E. ${viewer}: the player reads the motion preference correctly`, String(atLoad.reducedMotion));
  chk(reduce ? later.caretAnim === "none" : later.caretAnim === "tt-blink",
    `E. ${viewer}: the caret ${reduce ? "does not blink" : "blinks"}`, later.caretAnim);

  await pageE.click("#tt-replay-play");
  await pageE.waitForTimeout(400);
  const after = await pageE.evaluate(() => window.__ttReplay.state());
  chk(after.index > 0, `E. ${viewer}: pressing it plays the run`, `index ${after.index}`);
  chk(eErrors.length === 0, `E. ${viewer}: and nothing threw`, eErrors.join(" | "));
  await ctxE.close();
}

// =============================================================== F
console.log("\nF. playback sends nothing anywhere");
{
  const origin = new URL(B).origin;
  const rValue = FRAG.get("r") || FRAG.get("ru") || "";
  const during = seen.slice(playbackMark);
  const offOrigin = during.filter((r) => !r.url.startsWith(origin)
    && !r.url.startsWith("data:") && !r.url.startsWith("blob:") && !r.url.startsWith("about:"));
  chk(seen.length > 3, "F. the page really did make requests to inspect", `${seen.length} requests`);
  chk(offOrigin.length === 0, "F. not one request made during playback left the origin",
    offOrigin.length ? offOrigin.map((r) => r.url.slice(0, 70)).join(" | ")
      : `${during.length} requests once playback started`);
  /* And over the whole load, measured against the same page without a
     replay on it: the player may not introduce a single host the page
     did not already talk to. A beacon fired the moment the run starts
     autoplaying would be inside the load window and invisible to the
     check above -- this is the one that sees it. */
  const hostsOf = (list) => new Set(list
    .map((r) => { try { return new URL(r.url).host; } catch { return ""; } })
    .filter((h) => h && h !== new URL(B).host));
  const baseline = hostsOf(seenD);
  const newHosts = [...hostsOf(seen)].filter((h) => !baseline.has(h));
  /* The baseline may be empty: since 31 October the fonts come from this
     site, and the page talks to no other host at all. What the
     comparison needs is a page that really loaded. */
  chk(seenD.length > 3,
    "F. the no-replay page loaded, as a baseline to compare against",
    `${seenD.length} requests; other hosts: ${[...baseline].join(", ") || "none"}`);
  chk(newHosts.length === 0,
    "F. and the player introduced no host the page did not already use",
    newHosts.join(", ") || `${baseline.size} hosts, all of them the page's own`);
  const carriers = seen.filter((r) => {
    const hay = `${r.url} ${r.body} ${JSON.stringify(r.headers)}`;
    const dec = (() => { try { return decodeURIComponent(hay); } catch { return hay; } })();
    return hay.includes(rValue.slice(0, 24)) || dec.includes(rValue.slice(0, 24))
      || hay.includes(TARGET.slice(0, 18)) || dec.includes(TARGET.slice(0, 18))
      || hay.includes("#") || dec.includes("#");
  });
  chk(carriers.length === 0, "F. and not one carried the replay, the text or a #",
    carriers.map((r) => r.url.slice(0, 90)).join(" | "));
}
/* Short links (1 November 2026). A long link opened here and shared
   again stays long: Share this on /r/ never asks this site to keep a
   run (only the sharer's own Share does, for a public text), so the
   replay in this link still reaches no server from this page. */
{
  const mark = seen.length;
  await ctxB.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
  await pageB.evaluate(() => navigator.clipboard.writeText("__nothing__")).catch(() => {});
  await pageB.click("#tt-shared-more"); // Share this is in More (stream G of the quiet sweep)
  await pageB.click("#tt-reshare");
  await pageB.waitForTimeout(500);
  const clip = await pageB.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  await pageB.keyboard.press("Escape");
  const after = seen.slice(mark);
  const shortPosts = after.filter((r) => /\/s\/?$/.test(new URL(r.url).pathname));
  chk(shortPosts.length === 0, "F. Share this on /r/ asks nothing of the short-link endpoint", `${shortPosts.length} requests to /s/`);
  chk(clip === pageB.url() || clip === FULL_URL, "F. and copies the long link as it arrived", clip.slice(0, 70));
  const carried = after.filter((r) => `${r.url} ${r.body}`.includes(TARGET.slice(0, 18)) || r.url.includes("#"));
  chk(carried.length === 0, "F. no request from that press carried the text or a #", carried.map((r) => r.url.slice(0, 70)).join(" | "));
}

// =============================================================== G
console.log("\nG. the player is not an input");
{
  await pageB.evaluate(() => { window.__ttReplay.pause(); window.__ttReplay.seek(12); });
  await pageB.evaluate(() => document.getElementById("tt-replay-root").scrollIntoView());
  await pageB.mouse.click(400, 300);
  const before = await pageB.evaluate(() => Object.assign(window.__ttReplay.state(), {
    dom: document.querySelectorAll("[data-replay-surface] .tt-char--correct, [data-replay-surface] .tt-char--incorrect").length,
    active: (document.activeElement && document.activeElement.tagName) || "",
  }));
  for (const k of ["a", "b", "c", "x", "y", "z"]) await pageB.keyboard.type(k, { delay: 40 });
  await pageB.waitForTimeout(200);
  const after = await pageB.evaluate(() => Object.assign(window.__ttReplay.state(), {
    dom: document.querySelectorAll("[data-replay-surface] .tt-char--correct, [data-replay-surface] .tt-char--incorrect").length,
    active: (document.activeElement && document.activeElement.tagName) || "",
  }));
  chk(after.index === before.index && after.keystrokes === before.keystrokes,
    "G. six keys pressed at a paused replay move nothing",
    `index ${before.index}->${after.index}, keystrokes ${before.keystrokes}->${after.keystrokes}`);
  chk(after.dom === before.dom, "G. and paint nothing", `${before.dom} -> ${after.dom} glyphs`);
  chk(after.active !== "INPUT" && after.active !== "TEXTAREA",
    "G. nothing stole the focus into a text field", after.active || "(body)");
  chk((await pageB.$$("#tt-input")).length === 0,
    "G. there is no hidden typing input on this page to steal it into");

  /* And while it is actually playing: the scheduler delivers the log,
     the keyboard adds nothing to it. */
  await pageB.evaluate(() => { window.__ttReplay.seek(0); window.__ttReplay.play(2); });
  for (const k of ["a", "b", "c", "d", "e"]) await pageB.keyboard.type(k, { delay: 30 });
  await pageB.evaluate(() => window.__ttReplay.play(16));
  await waitOr((t) => pageB.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: t }),
    "G. the replay still reached the end");
  const end2 = await pageB.evaluate(() => Object.assign(window.__ttReplay.state(), {
    domCorrect: document.querySelectorAll("[data-replay-surface] .tt-char--correct").length,
    domIncorrect: document.querySelectorAll("[data-replay-surface] .tt-char--incorrect").length,
  }));
  chk(end2.keystrokes === TARGET.length + 1 && end2.index === LOG.entries.length,
    "G. keys pressed during playback are in neither the count nor the log",
    `${end2.keystrokes} keystrokes, ${end2.index} events`);
  chk(end2.domCorrect === live.correct && end2.domIncorrect === live.incorrect,
    "G. and the run still ends on the typist's screen, not a mixture",
    `${end2.domCorrect}/${end2.domIncorrect} vs ${live.correct}/${live.incorrect}`);
}

/* Built again and again, deliberately: a re-share, a resize or a second
   boot must not leave two players fighting over one surface -- and,
   less visibly, must not leave the old ones alive. The Play button is
   the page's, not the player's, so every construction that binds a
   listener to it and never unbinds leaves a dead player, its engine,
   its renderer and a detached DOM tree reachable forever. */
{
  const teardown = await pageB.evaluate(async () => {
    const m = await import("/assets/js/share/replay.js");
    const r = window.__ttReplay;
    const made = [];
    for (let i = 0; i < 4; i++) {
      made.push(m.mountReplay({
        root: r.root, entries: r.entries, text: r.target, prefs: r.prefs, model: r.model,
      }));
    }
    const live = made[made.length - 1];
    const stale = made.slice(0, -1);
    live.seek(0);
    live.play(1);
    const before = stale.map((p) => p.idx);
    await new Promise((res) => setTimeout(res, 700));
    const after = stale.map((p) => p.idx);
    live.pause();
    live.seek(5);
    return {
      mounts: made.length,
      bound: document.getElementById("tt-replay-play").__ttToggleBound,
      surfaces: document.querySelectorAll("[data-replay-surface]").length,
      playButtons: document.querySelectorAll("#tt-replay-play").length,
      /* By the attribute the speed buttons actually own. aria-pressed
         alone counts the Play button too, which carries it to say
         whether it is playing. */
      speedButtons: document.querySelectorAll("#tt-replay-root [data-replay-speed]").length,
      staleDestroyed: stale.filter((p) => p.destroyed === true).length,
      staleReleased: stale.filter((p) => p.engine === null).length,
      staleCount: stale.length,
      staleFrozen: JSON.stringify(before) === JSON.stringify(after),
      before, after,
      liveIndex: live.state().index,
    };
  });
  chk(teardown.surfaces === 1 && teardown.playButtons === 1 && teardown.speedButtons === 4,
    "G. four more mounts leave one surface, one Play button and four speed buttons",
    JSON.stringify({ surfaces: teardown.surfaces, play: teardown.playButtons, speeds: teardown.speedButtons }));
  chk(teardown.bound === 1,
    "G. and exactly one click listener on the button the page ships",
    `${teardown.bound} bound after ${teardown.mounts + 1} constructions`);
  chk(teardown.staleDestroyed === teardown.staleCount && teardown.staleReleased === teardown.staleCount,
    "G. every superseded player is destroyed and has let go of its engine",
    `${teardown.staleDestroyed}/${teardown.staleCount} destroyed, ${teardown.staleReleased}/${teardown.staleCount} released`);
  chk(teardown.staleFrozen,
    "G. and none of them is still running a scheduler against the surface",
    `${JSON.stringify(teardown.before)} -> ${JSON.stringify(teardown.after)}`);
  chk(teardown.liveIndex === 5, "G. the newest player is the one that works", String(teardown.liveIndex));
}

// =============================================================== H
console.log("\nH. a run is played to its last keystroke, or it does not claim to match");
/* The defect this section exists for: `dur` in the query is whole
   seconds, and the engine ENDS a timed run when the clock passes its
   deadline. A run whose real length rounded down therefore lost its
   last keystrokes, and the verdict still read "matches", because a
   truncated run's numbers are close to the whole run's numbers almost
   by construction. A real timed test, then the same link with `dur`
   forced a second short -- which is exactly what the rounding does. */
{
  await page.goto(`${B}/practice/?mode=time&duration=5`, { waitUntil: "networkidle" });
  await waitOr((t) => page.waitForSelector(".tt-char", { timeout: t }), "H. the timed surface painted");
  await page.click(".tt-stage").catch(() => {});
  const stream = await page.$$eval("#tt-text .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  for (let i = 0; i < stream.length; i++) {
    if (i % 10 === 0 && await page.isVisible("#tt-results")) break;
    await page.keyboard.type(stream[i], { delay: 70 });
  }
  await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
    "H. the timed run ended on its own deadline");
  await waitOr((t) => page.waitForFunction(() => {
    const b = document.getElementById("tt-share");
    return b && (b.getAttribute("data-share-url") || "").includes("#");
  }, null, { timeout: t }), "H. and produced a share url");
  const timedUrl = await page.evaluate(() => document.getElementById("tt-share").getAttribute("data-share-url"));
  const timedQ = new URLSearchParams(new URL(timedUrl.split("#")[0]).search);
  const timedFrag = new URLSearchParams(timedUrl.split("#")[1] || "");
  const timedLog = await codec.unpackLog({ r: timedFrag.get("r"), ru: timedFrag.get("ru") });
  chk(timedQ.get("mode") === "time" && Number(timedQ.get("dur")) >= 4,
    "H. it really was a timed run", `mode=${timedQ.get("mode")} dur=${timedQ.get("dur")}`);
  if (!timedLog) await bail("H. the timed run's log has to decode");
  timedLog.entries = codec.withoutRule(timedLog.entries);

  /* dur one second short: the rounding that happens for real whenever
     a run's length lands just above a whole second. */
  const shortQ = new URLSearchParams(timedQ);
  shortQ.set("dur", String(Math.max(0, Number(timedQ.get("dur")) - 1)));
  for (const [name, url] of [
    ["as shared", timedUrl],
    ["with dur a second short", `${B}/r/?${shortQ.toString()}#${timedUrl.split("#")[1]}`],
  ]) {
    const ctxH = await mkContext();
    const pageH = await ctxH.newPage();
    await pageH.goto(url, { waitUntil: "networkidle" });
    await pageH.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
    await pageH.evaluate(() => { window.__ttReplay.seek(0); window.__ttReplay.play(16); });
    await pageH.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: 20000 });
    const st = await pageH.evaluate(() => window.__ttReplay.state());
    chk(st.index === st.total && st.total === timedLog.entries.length,
      `H. ${name}: every one of the logged events was played`,
      `${st.index} of ${st.total}`);
    chk(st.playedAll === true, `H. ${name}: and the player knows it played all of it`);
    chk(!(st.verdict === "match" && st.index < st.total),
      `H. ${name}: it never says "matches" about a run it cut short`,
      `${st.verdict} at ${st.index}/${st.total}`);
    await ctxH.close();
  }

  /* The other direction: a link whose text is one character shorter
     than the log. The engine reaches the end of the text and finishes
     with events still in hand, and the numbers come out within a
     whisker of the whole run's (one fewer character over one fewer
     keystroke's worth of time). Only "did I play all of it" can tell
     these apart, which is why the verdict asks.

     The fixture carries the numbers the REPLAY computed for the whole
     run, not the ones in the original query. Those two are allowed to
     differ by 1, and truncation moves the wpm by up to another 1, so
     measuring the truncated run against the query could stack to 2 and
     turn a healthy tree red -- one run measured 157 against 158 with no
     margin left. Against the replay's own full-run number there is
     nothing to stack: the only difference is the truncation, which is
     the thing being tested. It also keeps this fixture doing its job,
     which is to be a run the numbers alone would wave through. */
  const shortText = TARGET.slice(0, -1);
  const shortTextQ = new URLSearchParams(QUERY);
  shortTextQ.set("wpm", String(endState.wpm));
  shortTextQ.set("acc", String(endState.accuracy));
  const shortUrl = `${B}/r/?${shortTextQ.toString()}#v=1&t=${encodeURIComponent(shortText)}`
    + `&${FRAG.get("r") ? "r" : "ru"}=${FRAG.get("r") || FRAG.get("ru")}`;
  const ctxS = await mkContext();
  const pageS = await ctxS.newPage();
  await pageS.goto(shortUrl, { waitUntil: "networkidle" });
  await pageS.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
  await pageS.evaluate(() => { window.__ttReplay.seek(0); window.__ttReplay.play(16); });
  await pageS.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: 20000 });
  const sh = await pageS.evaluate(() => ({
    s: window.__ttReplay.state(),
    text: (document.querySelector("[data-replay-verdict]").textContent || "").trim(),
  }));
  chk(sh.s.playedAll === false && sh.s.index < sh.s.total,
    "H. a text one character short leaves events unplayed", `${sh.s.index} of ${sh.s.total}`);
  chk(sh.s.shared.wpm === endState.wpm,
    "H. the link it is being judged against carries the whole run's own number",
    `link ${sh.s.shared.wpm}, whole run ${endState.wpm}`);
  chk(Math.abs(sh.s.wpm - sh.s.shared.wpm) <= 1,
    "H. and the truncated run's numbers are inside the tolerance, so the numbers alone would have said yes",
    `${sh.s.wpm} vs the whole run's ${sh.s.shared.wpm}`);
  chk(sh.s.verdict === "differ" && /Replay differs/.test(sh.text),
    "H. so the verdict refuses it on the strength of the unplayed events", sh.text || "(nothing shown)");
  await ctxS.close();
}

// =============================================================== I
console.log("\nI. a pause in the log holds the clock, and says so");
/* Spliced into the real log from section A with a delta of zero, so the
   recorded timing is untouched: the pause marker adds no time to the
   run, because the engine already subtracted it. That makes this two
   assertions in one -- the player must hold, and the numbers must come
   out exactly as they did without it. */
{
  const withPause = LOG.entries.slice();
  const PAUSE_AT = Math.min(20, withPause.length - 2);
  withPause.splice(PAUSE_AT, 0, [codec.MARK_PAUSE, 0]);
  const packed = await codec.packLog([[codec.MARK_RULE, 0], ...withPause], { quantum: 1 });
  const url = `${FULL_URL.split("#")[0]}#v=1&t=${encodeURIComponent(TARGET)}&${packed.key}=${packed.value}`;
  const ctxP = await mkContext();
  const pageP = await ctxP.newPage();
  await pageP.goto(url, { waitUntil: "networkidle" });
  await pageP.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
  chk((await pageP.evaluate(() => window.__ttReplay.state().total)) === withPause.length,
    "I. the spliced log decoded with the pause in it", `${withPause.length} events`);

  await pageP.evaluate((k) => { window.__ttReplay.seek(k); window.__ttReplay.play(1); }, PAUSE_AT);
  await pageP.waitForTimeout(250);
  const a = await pageP.evaluate(() => ({
    s: window.__ttReplay.state(),
    badge: !document.querySelector("[data-replay-badge]").hidden,
  }));
  await pageP.waitForTimeout(500);
  const b = await pageP.evaluate(() => ({
    s: window.__ttReplay.state(),
    badge: !document.querySelector("[data-replay-badge]").hidden,
  }));
  chk(a.badge && b.badge, "I. the panel says they paused here, and keeps saying it while it holds",
    `badge ${a.badge} then ${b.badge}`);
  chk(a.s.index === PAUSE_AT + 1 && b.s.index === PAUSE_AT + 1,
    "I. the marker is delivered and nothing else is, for the length of the hold",
    `index ${a.s.index} then ${b.s.index}`);
  chk(a.s.clockMs === b.s.clockMs,
    "I. and the clock is HELD, not merely slowed -- a pause costs the run no time",
    `${a.s.clockMs} ms then ${b.s.clockMs} ms`);
  chk(a.s.playing === true && b.s.playing === true,
    "I. while the player is still playing, not stopped");

  await pageP.evaluate(() => window.__ttReplay.play(16));
  await pageP.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: 20000 });
  const done = await pageP.evaluate(() => ({
    s: window.__ttReplay.state(),
    correct: document.querySelectorAll("[data-replay-surface] .tt-char--correct").length,
    incorrect: document.querySelectorAll("[data-replay-surface] .tt-char--incorrect").length,
  }));
  chk(done.s.index === withPause.length && done.s.playedAll,
    "I. the hold ends and the rest of the log plays", `${done.s.index} of ${withPause.length}`);
  chk(done.correct === live.correct && done.incorrect === live.incorrect,
    "I. the screen is the same screen", `${done.correct}/${done.incorrect} vs ${live.correct}/${live.incorrect}`);
  chk(done.s.verdict === "match",
    "I. and the numbers are unchanged by the pause, because a pause is not time",
    `${done.s.wpm} vs shared ${done.s.shared.wpm}`);
  await ctxP.close();
}

// =============================================================== J
console.log("\nJ. 375 px: the panel fits, and the slider is big enough to hit");
{
  const ctxJ = await browser.newContext({ viewport: { width: 375, height: 800 }, serviceWorkers: "block" });
  const pageJ = await ctxJ.newPage();
  await pageJ.goto(FULL_URL, { waitUntil: "networkidle" });
  await pageJ.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
  await pageJ.waitForTimeout(300);
  const m = await pageJ.evaluate(() => {
    const panel = document.querySelector(".replay");
    const live = document.querySelector("[data-replay-live]");
    const scrub = document.querySelector("[data-replay-scrub]");
    const pr = panel.getBoundingClientRect();
    const lr = live.getBoundingClientRect();
    const sr = scrub.getBoundingClientRect();
    return {
      panelLeft: pr.left, panelRight: pr.right,
      liveLeft: lr.left, liveRight: lr.right,
      overflow: Math.round(lr.right - pr.right),
      scrubH: Math.round(sr.height),
      scrubW: Math.round(sr.width),
      labels: Array.from(live.querySelectorAll(".live-stats__label")).map((el) => ({
        t: el.textContent.trim(),
        right: el.getBoundingClientRect().right,
        clipped: el.scrollWidth > el.clientWidth + 1,
      })),
      buttons: Array.from(document.querySelectorAll("#tt-replay-root button")).map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), right: r.right };
      }),
    };
  });
  chk(m.liveRight <= m.panelRight + 0.5 && m.liveLeft >= m.panelLeft - 0.5,
    "J. the live-stats row stays inside the panel's border",
    `row ${Math.round(m.liveLeft)}..${Math.round(m.liveRight)} in panel ${Math.round(m.panelLeft)}..${Math.round(m.panelRight)} (overflow ${m.overflow}px)`);
  const badLabel = m.labels.find((l) => l.clipped || l.right > m.panelRight + 0.5);
  chk(!badLabel, "J. and no label is cut off, including \"words typed\"",
    badLabel ? `${badLabel.t} right=${Math.round(badLabel.right)} clipped=${badLabel.clipped}` : m.labels.map((l) => l.t).join(", "));
  chk(m.scrubH >= 44, "J. the scrub slider is at least 44 px of hit area", `${m.scrubH} px tall, ${m.scrubW} px wide`);
  const offPanel = m.buttons.filter((b) => b.right > m.panelRight + 0.5);
  chk(offPanel.length === 0, "J. and every control is inside the panel too",
    offPanel.length ? JSON.stringify(offPanel[0]) : `${m.buttons.length} controls`);
  await ctxJ.close();
}

// =============================================================== K
console.log("\nK. Type this test: the same test, their run as a ghost, a run of your own");
/* plans/app.md, decision 25. The viewer types exactly the sharer's
   test, a second fainter cursor moves through it exactly as the
   sharer's did, and the finished run is the viewer's own: saved to the
   viewer's profile with the viewer's numbers and keys, never the
   sharer's. A fresh context, so the profile holds nothing else. */
{
  const ctxK = await mkContext();
  const pageK = await ctxK.newPage();
  const kErrors = [];
  pageK.on("pageerror", (e) => kErrors.push(String(e).slice(0, 200)));
  const seenK = [];
  pageK.on("request", (req) => {
    let body = "";
    try { body = req.postData() || ""; } catch { body = ""; }
    seenK.push({ url: req.url(), body, type: req.resourceType(), method: req.method() });
  });
  await pageK.goto(FULL_URL, { waitUntil: "networkidle" });
  await waitOr((t) => pageK.waitForFunction(() => window.__ttGhost && window.__ttReplay && window.__ttReplay.ready, null, { timeout: t }),
    "K. the page mounted its replay and its ghost namespace");
  chk(await pageK.isVisible("#tt-type-this"), "K. the page offers Type this test");
  chk(!(await pageK.isVisible("#tt-try")), "K. in place of the link that opened a new random test");
  const sessionsBefore = await pageK.evaluate(() => {
    try { return (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).sessions || []; } catch { return []; }
  });

  /* The ghost moves exactly as the replay does: the same log through
     the same engine options, event by event, against the player's own
     seek(k), for every k in the run. */
  const exact = await pageK.evaluate(async () => {
    const m = await import("/assets/js/share/replay.js");
    const r = window.__ttReplay;
    const g = new m.HeadlessRun({ entries: r.entries, text: r.target, prefs: r.prefs, model: r.model });
    const bad = [];
    const wrongAt = [];
    /* The keys: the mark that says the run lines up is not one. */
    const n = g.times.length;
    for (let k = 1; k <= n; k++) {
      g.advanceTo(g.times[k - 1]);
      while (g.idx < k) g.advanceTo(g.times[g.idx]);
      if (g.lastWrong && g.lastKind === "char") wrongAt.push(k - 1);
      r.seek(k);
      const p = r.state();
      if (p.cursor !== g.cursor) bad.push({ k, ghost: g.cursor, player: p.cursor });
    }
    r.seek(0);
    g.destroy();
    return { n, bad: bad.slice(0, 5), mismatches: bad.length, wrongAt };
  });
  chk(exact.mismatches === 0, "K. at every one of the run's events the ghost's cursor is where the replay's is",
    exact.mismatches ? JSON.stringify(exact.bad) : `${exact.n} events, 0 apart`);
  chk(exact.wrongAt.includes(FIX_AT) && exact.wrongAt.includes(LEAVE_AT + 2),
    "K. and it lands each of the sharer's two wrong keys where they landed them",
    `wrong at events ${exact.wrongAt.join(", ")}`);

  const typingMark = seenK.length;
  await pageK.click("#tt-type-this");
  await waitOr((t) => pageK.waitForSelector("#tt-ghost-input", { timeout: t }), "K. the test came up");
  const test = await pageK.evaluate(() => window.__ttGhost.state().test);
  chk(test && test.target === TARGET, "K. the text is the sharer's, character for character", (test && test.target || "").slice(0, 40));
  chk(test && test.mode === QUERY.get("mode") && test.words === TARGET.split(/\s+/).filter(Boolean).length,
    "K. in the same mode and at the same length", JSON.stringify(test && { mode: test.mode, words: test.words }));
  const onScreen = await pageK.$$eval("[data-ghost-surface] .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  chk(onScreen === TARGET, "K. and that is the text on screen to type", onScreen.slice(0, 40));
  chk(await pageK.isHidden("#tt-replay-root") && await pageK.isHidden("#tt-shared-actions"),
    "K. their replay and the card's buttons step aside while the test is up");
  chk((await pageK.evaluate(() => document.querySelectorAll(".tt-ghost-caret").length)) === 1,
    "K. there is one ghost cursor on the surface");

  /* Slower than the sharer and without a mistake, so the two runs
     differ in every number a mix-up could show: speed, accuracy, and
     the length of the keystroke log. */
  const timesK = [];
  { let a = 0; for (const e of LOG.entries) { a += e[1]; timesK.push(a); } }
  const samples = [];
  for (let i = 0; i < TARGET.length; i++) {
    await pageK.keyboard.type(TARGET[i]);
    await pageK.waitForTimeout(115);
    if (i % 6 === 2 && i < TARGET.length - 2) samples.push(await pageK.evaluate(() => window.__ttGhost.state()));
  }
  await waitOr((t) => pageK.waitForFunction(() => window.__ttGhost.state().finished, null, { timeout: t }),
    "K. the viewer's run finished");
  const offClock = samples.filter((sm) => {
    const k = sm.ghostIndex;
    const doneOk = k === 0 || timesK[k - 1] <= sm.elapsed + 1;
    const nextOk = k >= timesK.length || timesK[k] >= sm.elapsed - 60;
    return !(doneOk && nextOk);
  });
  chk(samples.length >= 4 && offClock.length === 0,
    "K. while the viewer types, the ghost has played exactly the sharer's keys up to the viewer's moment in the run",
    offClock.length ? JSON.stringify(offClock[0]).slice(0, 160) : `${samples.length} samples`);
  const drawnRight = samples.filter((sm) => sm.caretIndex === Math.min(sm.ghostCursor, TARGET.length));
  chk(drawnRight.length === samples.length, "K. and the faint cursor is drawn at the ghost's character",
    `${drawnRight.length} of ${samples.length}`);
  chk(samples.some((sm) => sm.ghostCursor > sm.viewerCursor), "K. the faster sharer's ghost really is ahead of the viewer",
    samples.map((sm) => `${sm.ghostCursor}/${sm.viewerCursor}`).join(" "));

  const done = await pageK.evaluate(async () => {
    const st = window.__ttGhost.state();
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const sessions = (ps[0] || {}).sessions || [];
    const store = await import("/assets/js/engine/replay-store.js");
    let stored = null;
    for (let i = 0; i < 20 && !stored; i++) {
      stored = st.saved ? await store.get(st.saved.id) : null;
      if (!stored) await new Promise((r) => setTimeout(r, 100));
    }
    const vs = document.querySelector("[data-ghost-vs]");
    const shareBtn = document.getElementById("tt-ghost-share");
    return {
      st, sessions: sessions.map((x) => ({ id: x.id, wpm: x.wpm, acc: x.acc, mode: x.mode, len: x.len, link: x.link || null, noBest: x.noBest || null })),
      bests: (() => { const p = ps[0] || {}, lt = p.lifetime || {}; return { tests: Object.keys(p.testBests || {}).length, modes: Object.keys(p.modeBests || {}).length, best: lt.bestTestWpm || lt.bestWpm || 0 }; })(),
      storedKeys: stored ? (stored.keylog || []).length : -1,
      youWpm: vs ? Number(vs.querySelector('[data-ghost-side="you"] [data-ghost-wpm]').textContent) : null,
      themWpm: vs ? Number(vs.querySelector('[data-ghost-side="them"] [data-ghost-wpm]').textContent) : null,
      themText: vs ? vs.querySelector('[data-ghost-side="them"] [data-ghost-wpm]').textContent.trim() : "",
      where: !!document.querySelector("[data-ghost-where] .ghost-where__words"),
      savedLine: (document.querySelector("[data-ghost-saved]") || {}).textContent || "",
      shareUrl: shareBtn ? shareBtn.getAttribute("data-share-url") : null,
    };
  });
  const viewer = done.st.result;
  chk(!!viewer && viewer.keylog === TARGET.length + 1 && viewer.accuracy === 100,
    "K. the finished run is the viewer's: their keys, one per character after the mark for the rule, and their accuracy",
    JSON.stringify(viewer));
  chk(Math.abs(viewer.wpm - Number(QUERY.get("wpm"))) > 10, "K. at a speed nobody could mistake for the sharer's",
    `${viewer.wpm} vs ${QUERY.get("wpm")}`);
  chk(sessionsBefore.length === 0 && done.sessions.length === 1, "K. it is saved to the viewer's profile, once",
    `${sessionsBefore.length} before, ${done.sessions.length} after`);
  const rec = done.sessions[0] || {};
  /* The unrounded numbers the record keeps for links (link.exact), not
     the one-decimal ones it lists: 101.46 is stored as 101.5 for the
     list, which rounds to 102 where the card said 101. */
  const exactWpm = rec.link && rec.link.exact ? rec.link.exact.wpm : null;
  chk(rec.id === (done.st.saved && done.st.saved.id) && Math.round(exactWpm) === viewer.wpm
    && Math.abs(rec.wpm - exactWpm) < 0.05 && Math.round(rec.acc) === 100,
    "K. with the viewer's numbers", JSON.stringify({ id: rec.id, wpm: rec.wpm, exact: exactWpm, acc: rec.acc }));
  chk(rec.mode === "words" && rec.len === `w:${TARGET.split(/\s+/).filter(Boolean).length}`,
    "K. filed as the same kind of test, at the same length", `${rec.mode} ${rec.len}`);
  chk(!done.sessions.some((x) => Math.abs(x.wpm - Number(QUERY.get("wpm"))) < 1),
    "K. and never as the sharer's: no saved run carries their speed", done.sessions.map((x) => x.wpm).join(", "));
  chk(done.storedKeys === viewer.keylog && done.storedKeys !== LOG.entries.length,
    "K. the keystrokes kept with it are the viewer's, not the sharer's log",
    `${done.storedKeys} kept, viewer ${viewer.keylog}, sharer ${LOG.entries.length}`);
  /* Exact speeds (release 257): the side-by-side shows the replay's own
     computed speed to two places; endState.wpm is that speed rounded. */
  const exact2 = Math.round(exactWpm * 100) / 100;   /* the figure the page shows: two places */
  chk(done.youWpm === exact2 && Math.round(done.youWpm) === viewer.wpm && /^\d+\.\d{2}$/.test(done.themText) && Math.round(done.themWpm) === endState.wpm,
    "K. the two runs side by side: the viewer's speed and the sharer's, as the replay computes it",
    `you ${done.youWpm}, them ${done.themWpm} (replay ${endState.wpm})`);
  chk(done.where && done.st.compare && done.st.compare.youFaster + done.st.compare.themFaster <= TARGET.split(" ").length,
    "K. and where each of them was faster, word by word", JSON.stringify(done.st.compare && { you: done.st.compare.youFaster, them: done.st.compare.themFaster }));
  chk(/Saved to your profile, as your own run/.test(done.savedLine), "K. the page says it is saved as the viewer's own", done.savedLine);
  /* The text came in a link, and a link can carry any text: the run is
     saved, marked, and sets no personal best (the owner's decision of
     1 November 2026, engine/test-rules.js). */
  chk(rec.noBest === "link" && done.bests.tests === 0 && done.bests.modes === 0 && done.bests.best === 0,
    "K. it sets no personal best, and is marked as typed from a link", JSON.stringify({ noBest: rec.noBest, bests: done.bests }));
  chk(/it sets no personal best/.test(done.savedLine), "K. and the page says so", done.savedLine);
  const shareQ = done.shareUrl ? new URLSearchParams(new URL(done.shareUrl.split("#")[0]).search) : null;
  chk(!!shareQ && Number(shareQ.get("wpm")) === exact2,
    "K. and its Share button shares the viewer's run, not the sharer's", done.shareUrl ? done.shareUrl.slice(0, 90) : "(no button)");

  const during = seenK.slice(typingMark);
  const origin = new URL(B).origin;
  /* Since release 311 every typing page reports a finished run to the
     site totals (the owner asked that every typing page report; Privacy,
     "site totals"): one POST to the account service's /totals/run,
     without credentials. That record is allowed, and the check below
     still holds that no request carries the text. Nothing else leaves. */
  const api = await pageK.evaluate(() => (document.querySelector('meta[name="gt-api"]') || {}).content || "").catch(() => "");
  const totals = (r) => !!api && r.url === `${api.replace(/\/$/, "")}/totals/run` && r.method === "POST";
  const off = during.filter((r) => !r.url.startsWith(origin) && !/^(data|blob|about):/.test(r.url) && !totals(r));
  chk(off.length === 0, "K. typing on /r/ talks to no other host but the site totals' record, and loads no third-party script",
    off.map((r) => r.url.slice(0, 70)).join(" | ") || `${during.length} requests, all this site's`);
  const carriers = during.filter((r) => {
    const hay = `${r.url} ${r.body}`;
    return hay.includes(TARGET.slice(0, 18)) || hay.includes(encodeURIComponent(TARGET.slice(0, 18))) || hay.includes("#");
  });
  chk(carriers.length === 0, "K. and no request carries the text or the fragment", carriers.map((r) => r.url.slice(0, 80)).join(" | "));
  chk(kErrors.length === 0, "K. and the page threw nothing", kErrors.join(" | "));

  /* Back to their run: the card comes back as it was. */
  await pageK.click("[data-ghost-leave]");
  await pageK.waitForTimeout(150);
  chk(await pageK.isVisible("#tt-replay-root") && await pageK.isVisible("#tt-type-this"),
    "K. Back to their run puts the card and its replay back");
  await ctxK.close();
}

/* K2. A race with a mistake left in (the owner's report of 15 November
   2026: "You were faster on 11 of the 13 words you both finished" after
   a 50-word race typed to the end). The comparison replays the viewer's
   own run with the viewer's settings, and it read the profile's
   stopOnError "off" as on, so the replay stuck at the viewer's first
   uncorrected mistake and counted only the words before it. Every word
   both finished must be counted. */
console.log("\nK2. Type this test with a mistake left in: every word both finished is compared");
{
  const ctx2 = await mkContext();
  const page2 = await ctx2.newPage();
  const errs2 = [];
  page2.on("pageerror", (e) => errs2.push(String(e).slice(0, 200)));
  await page2.goto(FULL_URL, { waitUntil: "networkidle" });
  await waitOr((t) => page2.waitForFunction(() => window.__ttGhost && window.__ttReplay && window.__ttReplay.ready, null, { timeout: t }),
    "K2. the page mounted its ghost");
  await page2.click("#tt-type-this");
  await waitOr((t) => page2.waitForSelector("#tt-ghost-input", { timeout: t }), "K2. the test came up");
  /* One wrong letter in the second word, never corrected. */
  const words = TARGET.split(" ");
  const wrongAt = words[0].length + 2;
  for (let i = 0; i < TARGET.length; i++) {
    const ch = TARGET[i];
    await page2.keyboard.type(i === wrongAt ? (ch === "x" ? "z" : "x") : ch);
    await page2.waitForTimeout(25);
  }
  await waitOr((t) => page2.waitForFunction(() => window.__ttGhost.state().finished, null, { timeout: t }), "K2. the viewer's run finished");
  const where = await page2.evaluate(() => ({
    sum: (document.querySelector(".ghost-where__sum") || {}).textContent || "",
    marked: document.querySelectorAll(".ghost-where__word--you, .ghost-where__word--them, .ghost-where__word--tie").length,
    all: document.querySelectorAll(".ghost-where__word").length,
  }));
  const n = words.filter(Boolean).length;
  const m = /of the (\d+) words you both finished/.exec(where.sum);
  chk(!!m && Number(m[1]) === n, `K2. the comparison counts all ${n} words, the mistake's word and every one after it`, where.sum);
  chk(where.all === n, "K2. and lists each word of the text once", `${where.all} listed`);
  chk(errs2.length === 0, "K2. and the page threw nothing", errs2.join(" | "));
  await ctx2.close();
}

// =============================================================== L
console.log("\nL. a timed run replays only the words it reached");
/* The owner's report of 14 November 2026: a 30-second test's replay laid
   out the whole drawn word list, dozens of lines nobody typed, under the
   eight that were. A 15-second test, then: nine words and the start of
   a tenth, then the keyboard left alone until the clock runs out. Every
   replay of it (the results card's, and /r/'s before Play and after)
   holds those ten words, the one after them, which the rule that lines up
   at each space may read back (replay.js reachedText), and nothing past
   that; the words at rest on /r/
   step aside for the replay, and the replay still plays every event to the
   clock and still matches. */
{
  const wordsOf = (s) => s.split(/\s+/).filter(Boolean);
  const surfaceText = (pg, sel) => pg.$$eval(`${sel} .tt-char`, (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));

  /* The cut itself, on its edges, through the module the pages load. */
  const cuts = await page.evaluate(async () => {
    const m = await import("/assets/js/share/replay.js");
    if (typeof m.cutAfterReach !== "function") return "no cutAfterReach in replay.js";
    return [
      m.cutAfterReach("aa bb cc", 0), m.cutAfterReach("aa bb cc", 4),
      m.cutAfterReach("aa bb cc dd", 5), m.cutAfterReach("aa bb cc dd", 6),
      m.cutAfterReach("aa bb cc", 8), m.cutAfterReach("aa bb cc", 99),
    ];
  });
  chk(JSON.stringify(cuts) === JSON.stringify(["aa", "aa bb", "aa bb cc", "aa bb cc", "aa bb cc", "aa bb cc"]),
    "L. the cut keeps a partly typed word whole, gives a cursor on a space the next word, and nothing more",
    JSON.stringify(cuts));

  await page.goto(`${B}/practice/?mode=time&duration=15`, { waitUntil: "networkidle" });
  await waitOr((t) => page.waitForSelector(".tt-char", { timeout: t }), "L. the timed surface painted");
  await page.click(".tt-stage").catch(() => {});
  const stream = await surfaceText(page, "#tt-text");
  const drawn = wordsOf(stream);
  chk(drawn.length > 20, "L. the test drew far more words than ten", `${drawn.length} words`);
  const tenth = drawn[9] || "";
  const part = tenth.slice(0, Math.max(1, Math.min(3, tenth.length - 1)));
  const typed = drawn.slice(0, 9).join(" ") + " " + part;
  for (const ch of typed) await page.keyboard.type(ch, { delay: 70 });
  await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t + 20000 }),
    "L. the timed run ended on its clock");
  const reached = drawn.slice(0, 11);

  /* The results card's replay, in the This run section of Details
     (December 8, 2026: it was under Compared with you). */
  await page.evaluate(() => { const d = document.getElementById("tt-results-details"); if (d) d.open = true; const sec = document.getElementById("results-sec-run"); if (sec) sec.open = true; });
  await waitOr((t) => page.waitForSelector("#tt-results-replay [data-replay-surface] .tt-char", { state: "attached", timeout: t }),
    "L. the results card's replay mounted");
  const cardWords = wordsOf(await surfaceText(page, "#tt-results-replay [data-replay-surface]"));
  chk(JSON.stringify(cardWords) === JSON.stringify(reached),
    "L. the results card's replay holds the ten words reached, the next, and none past it",
    `${cardWords.length} words, last "${cardWords[cardWords.length - 1] || ""}"`);

  await waitOr((t) => page.waitForFunction(() => {
    const b = document.getElementById("tt-share");
    return b && (b.getAttribute("data-share-url") || "").includes("#");
  }, null, { timeout: t }), "L. and produced a share url");
  const url = await page.evaluate(() => document.getElementById("tt-share").getAttribute("data-share-url"));
  const lFrag = new URLSearchParams(url.split("#")[1] || "");
  chk(lFrag.get("t") === stream.trim() || wordsOf(lFrag.get("t") || "").length >= drawn.length,
    "L. the link still carries the whole drawn text, so the codec and old links are untouched",
    `${wordsOf(lFrag.get("t") || "").length} words in the link`);

  const ctxL = await mkContext();
  const pageL = await ctxL.newPage();
  await pageL.goto(url, { waitUntil: "networkidle" });
  await pageL.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
  const block = await pageL.evaluate(() => {
    const el = document.getElementById("tt-shared-text");
    const label = document.querySelector('[data-r="text-label"]');
    return { there: !!el, hidden: !!el && el.hidden && !el.offsetParent, labelHidden: !label || label.hidden };
  });
  chk(block.there && block.hidden && block.labelHidden,
    "L. on /r/ the words at rest are hidden, since the replay shows them, and their block keeps its id",
    JSON.stringify(block));
  const before = wordsOf(await surfaceText(pageL, "[data-replay-surface]"));
  chk(JSON.stringify(before) === JSON.stringify(reached),
    "L. and so is the replay before Play", `${before.length} words`);
  await pageL.evaluate(() => { window.__ttReplay.seek(0); window.__ttReplay.play(16); });
  await pageL.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: 30000 });
  const st = await pageL.evaluate(() => window.__ttReplay.state());
  const after = wordsOf(await surfaceText(pageL, "[data-replay-surface]"));
  chk(JSON.stringify(after) === JSON.stringify(reached),
    "L. and after it has played", `${after.length} words, ${st.shownChars} of ${st.fullChars} characters`);
  chk(st.playedAll && st.index === st.total,
    "L. every event was played against the shorter text", `${st.index} of ${st.total}`);
  chk(st.clockMs >= 14500,
    "L. the run still ends on its clock, not where the text stops", `${st.clockMs} ms`);
  chk(st.verdict === "match",
    "L. and the replay still matches the shared numbers", `${st.wpm} vs shared ${st.shared.wpm}`);
  await ctxL.close();
}

// =============================================================== M
console.log("\nM. one count: the card, the replay, the chart and the character line agree");
/* The owner's report of December 6, 2026: a 60-second board run said 100%
   on its card and 99% in its replay, the replay still read "Matches the
   shared numbers", the chart marked two errors beside a character line of
   nothing wrong, and the replay's speed was 83.76 beside the chart's 83.77.
   A 60-second run with two wrong keys, each fixed, and its last key logged
   three milliseconds past the bell (the log's gaps are each rounded, so
   that is what a real log can read). The numbers it is judged by are the
   account service's own function, analyseRun with the bell as its deadline
   (engine/verify.js), not anything the replay computes. */
{
  const { analyseRun } = await import("../src/assets/js/engine/metrics.js");
  const { speedFigure } = await import("../src/assets/js/util/speed-figure.js");
  const WORDS = ("the of and to in is it you that he was for on are with as his they be at one have this from or had by hot "
    + "but some what there we can out other were all your when up use word how said an each she which do their time if "
    + "will way about many then them would write like so these her long make thing see him two has look more day could "
    + "go come did my sound no most number who over know water than call first people may down side been now find").split(" ");
  let text = "";
  for (let i = 0; text.length < 640; i++) text += (text ? " " : "") + WORDS[(i * 7) % WORDS.length];
  const FIXES = new Set([100, 300]);
  const keys = [];
  for (let i = 0; i < 433; i++) {
    if (FIXES.has(i)) { keys.push(text[i] === "q" ? "z" : "q"); keys.push(String.fromCharCode(1)); }
    keys.push(text[i]);
  }
  const gaps = keys.length - 1;
  const BELL = 60000, LAST = BELL + 3;
  const base = Math.floor(LAST / gaps), extra = LAST - base * gaps;
  const entries = keys.map((k, i) => [k, i === 0 ? 0 : base + (i <= extra ? 1 : 0)]);
  const sum = entries.reduce((a, e) => a + e[1], 0);
  chk(sum === LAST, "M. the recorded run's last key falls three milliseconds past the bell", `${sum} ms`);

  /* What the link carries, read back: the codec may keep the gaps to a
     coarser step to fit, and the replay plays what the link holds. */
  const frag = await codec.buildFragment({ keylog: entries, text, prefs: 0 });
  const fp = new URLSearchParams(frag.fragment);
  const held = await codec.unpackLog({ r: fp.get("r"), ru: fp.get("ru") });
  if (!held) await bail("M. the link's log has to decode");
  const logEnd = held.entries.reduce((a, e) => a + e[1], 0);
  chk(logEnd >= BELL && logEnd <= BELL + 250,
    "M. the log the link holds ends on or just past the bell", `${logEnd} ms`);

  const truth = analyseRun(held.entries, text, { prefs: {}, ms: BELL, deadline: BELL, mode: "time" });
  const wpm2 = Number(speedFigure(truth.wpm, 2));
  const acc = Math.floor(truth.accuracy + 1e-6);
  chk(truth.wrongKeys === 2 && acc === 99 && Math.round(truth.accuracy) === 100,
    "M. with two wrong keys, an accuracy that rounds up to 100 and reads 99 rounded down",
    `${truth.accuracy.toFixed(2)}%, ${truth.wrongKeys} wrong keys`);

  const link = (w, a) => `${B}/r/?v=1&wpm=${w}&acc=${a}&dur=60&mode=time#${frag.fragment}`;
  const replayOf = async (url) => {
    const ctx = await mkContext();
    const pg = await ctx.newPage();
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
    /* Before it plays, the clock reads the test's own length: a
       60-second test whose last key fell just past the bell is not a
       61-second one (the owner's report of December 6, 2026: a 30-second
       run's replay read "31 seconds left"). */
    const before = await pg.evaluate(() => {
      const t = document.querySelector("[data-replay-live] [data-live=\"time\"]");
      const l = document.querySelector("[data-replay-live] [data-live-label=\"time\"]");
      return { time: t ? t.textContent.trim() : "", label: l ? l.textContent.trim() : "", deadline: (window.__ttReplay.player && window.__ttReplay.player.engine) ? window.__ttReplay.player.engine.duration : null };
    });
    await pg.evaluate(() => { window.__ttReplay.seek(0); window.__ttReplay.play(16); });
    await pg.waitForFunction(() => window.__ttReplay.state().finished, null, { timeout: 30000 });
    const out = await pg.evaluate(() => ({
      s: window.__ttReplay.state(),
      verdict: ((document.querySelector("[data-replay-verdict]") || {}).textContent || "").trim(),
      live: Object.fromEntries([...document.querySelectorAll("[data-replay-live] [data-live]")].map((e) => [e.dataset.live, e.textContent])),
      chart: ((document.querySelector("#tt-run-detail .visually-hidden") || {}).textContent || ""),
      fixed: Number(((document.querySelector('#tt-run-detail [data-chars="fixed"]') || {}).textContent) || NaN),
      stats: [...document.querySelectorAll("#tt-run-detail [data-chars]:not([data-chars=\"fixed\"])")].map((e) => Number(e.textContent)),
    }));
    await ctx.close();
    return { ...out, before };
  };

  const same = await replayOf(link(String(wpm2), String(acc)));
  chk(same.before.deadline === BELL && (/left/.test(same.before.label) ? same.before.time === String(BELL / 1000) : same.before.time === "0"),
    "M. before it plays, the replay's clock is the test's own 60 seconds, not 61", JSON.stringify(same.before));
  chk(same.s.wpmShown === wpm2 && same.s.accuracyShown === acc,
    "M. the replay reads the run's speed to two places and its accuracy as the card does",
    `replay ${same.s.wpmShown} wpm ${same.s.accuracyShown}% vs ${wpm2} wpm ${acc}%`);
  chk(same.live.wpm === speedFigure(truth.wpm, 2) && same.live.acc === String(acc),
    "M. and so does its own readout", JSON.stringify(same.live));
  chk(same.s.verdict === "match" && /Matches the shared numbers/.test(same.verdict),
    "M. so it says it matches", same.verdict);
  const chartWpm = (/finished at ([\d.,]+) wpm/.exec(same.chart) || [])[1];
  chk(Number(chartWpm) === wpm2, "M. the chart ends on the same speed, to the hundredth", `${chartWpm} vs ${wpm2}`);
  chk(same.fixed === 2 && same.stats.join() === [truth.chars.correct, truth.chars.incorrect, truth.chars.extra, truth.chars.missed].join(),
    "M. the character line counts the two wrong keys that were fixed, beside the four it always had",
    `fixed ${same.fixed}, counts ${same.stats.join("/")}`);
  chk(same.fixed + same.stats[1] + same.stats[2] + same.stats[3] === truth.wrongKeys,
    "M. so the line accounts for every wrong key the accuracy counts",
    `${same.fixed} fixed + ${same.stats.slice(1).join(" + ")} vs ${truth.wrongKeys} wrong keys`);

  /* A board link made before the fix rounded its accuracy to the nearest
     percent: 100 for a replay of 99.54. It says so, with no tick and no
     "differs". A new link's 99 matches; 98 differs. */
  {
    const r = await replayOf(link(String(wpm2), "100"));
    chk(r.s.verdict === "old" && /rounded its accuracy to the nearest percent/.test(r.verdict) && !/✓|Matches|differs/.test(r.verdict),
      "M. an old board link with 100 against a replay of 99.54 says it rounded its accuracy up", `${r.s.verdict}: ${r.verdict}`);
    const r98 = await replayOf(link(String(wpm2), String(acc - 1)));
    chk(r98.s.verdict === "differ", "M. 98 against 99.54 differs", `${r98.s.verdict}: ${r98.verdict}`);
  }

  /* The whole numbers a link made before release 257 could hold for this
     very run: today's count rounded, and the count of before release 241,
     every correct keystroke. The replay reads a link at either as an old
     one, rightly, since such a link holds nothing else to tell it by. */
  const oldWhole = (v) => Math.round(Math.round(v * 10) / 10);
  const oldWpms = [oldWhole(truth.wpm), oldWhole((truth.correctKeys / 5) / (BELL / 60000))];
  /* "A whole wpm away" is one this run never had, by any count: this run
     reads 86.00 today and 87 by the oldest count, so it is 85. */
  const farWpm = [1, -1, 2].map((d) => wpm2 + d).find((v) => !oldWpms.includes(v));

  /* Not within a point: a card that reads 100% over a replay that reads
     99%, or a speed a hundredth off, is not the same run. */
  for (const [name, w, a] of [
    ["two points of accuracy", String(wpm2), String(acc - 2)],
    ["a hundredth of speed", String(Math.round((wpm2 + 0.01) * 100) / 100), String(acc)],
    ["a whole wpm", String(farWpm), String(acc)],
  ]) {
    const r = await replayOf(link(w, a));
    chk(r.s.verdict === "differ" && /Replay differs/.test(r.verdict),
      `M. a link ${name} away is no match`, `${r.s.verdict}: ${r.verdict}`);
  }

  /* A link made before the speed carried decimals holds a whole number,
     and is read in those terms; it says so, and does not claim a match. */
  const oldLinks = [...new Set(oldWpms)].filter((v) => v !== wpm2);
  chk(oldLinks.length > 0, "M. this run has an old whole number to read", `${oldWpms.join(", ")} beside ${wpm2}`);
  for (const v of oldLinks) {
    const r = await replayOf(link(String(v), String(Math.round(truth.accuracy))));
    chk(r.s.verdict === "old" && /counted the old way/.test(r.verdict) && !/✓|Matches/.test(r.verdict),
      `M. a whole-number link of the old kind (${v}) says its numbers were counted the old way`, `${r.s.verdict}: ${r.verdict}`);
  }
}

// ---------------------------------------------------------------- S
/* S. What each mistake cost, the speed colors and the keyboard
   (plans/race-and-replay-polish.md, S2). A run of five mistakes, each
   fixed after a different pause: the list says the total, shows the three
   that cost most, and keeps the rest behind Show all; a mistake pauses the
   replay and moves it there; letters typed right carry their speed; and
   the keyboard under the text names its keys at 12 px or more, at 390 and
   1440 px. */
console.log("\nS. what each mistake cost, the speed colors and the keyboard");
{
  const text = "the quick brown fox jumps over the lazy dog while seven small birds sing in the old oak tree near the quiet river bank";
  const FIX = new Map([[6, 900], [22, 400], [45, 1400], [70, 600], [95, 250]]);
  const entries = [];
  for (let i = 0; i < text.length; i++) {
    if (FIX.has(i)) { entries.push([text[i] === "x" ? "z" : "x", 180]); entries.push([String.fromCharCode(1), FIX.get(i)]); entries.push([text[i], 220]); }
    else entries.push([text[i], i === 0 ? 0 : 150 + ((i * 37) % 90)]);
  }
  const frag = await codec.buildFragment({ keylog: entries, text, prefs: 0 });
  const url = `${B}/r/?v=1&wpm=60&acc=96&dur=27&mode=words#${frag.fragment}`;
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", isMobile: w < 700, hasTouch: w < 700 });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
    const a = await pg.evaluate(() => {
      const sec = document.querySelector("#tt-replay-root [aria-label='What each mistake cost']");
      const items = sec ? [...sec.querySelectorAll("li")] : [];
      const more = sec && sec.querySelector(".replay__costs-more");
      const kb = document.querySelector("#tt-replay-root .replay__kb");
      const lbls = kb ? [...kb.querySelectorAll("text")] : [];
      const px = lbls.map((t) => { const m = t.getScreenCTM(); return parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.b, m.d) : 1); });
      return {
        total: sec ? sec.querySelector("p")?.textContent.replace(/\u00a0/g, " ") : "",
        shown: items.filter((li) => !li.hidden).length, all: items.length,
        first: items[0]?.textContent.replace(/\u00a0/g, " ") || "",
        labelled: items.every((li) => (li.querySelector("button")?.getAttribute("aria-label") || "").startsWith("Go to your mistake in ")),
        more: more ? { text: more.textContent, exp: more.getAttribute("aria-expanded"), ctl: !!document.getElementById(more.getAttribute("aria-controls")) } : null,
        kb: !!kb, kbHidden: kb && kb.getAttribute("aria-hidden") === "true", keys: lbls.length, smallest: px.length ? Math.min(...px) : 0,
        wide: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    chk(/^Mistakes cost you \d+\.\d wpm\.$/.test(a.total), `S. ${w} px: the list says what mistakes cost in all`, a.total);
    chk(a.all === 5 && a.shown === 3, `S. ${w} px: the three that cost most show, the rest wait`, `${a.shown} of ${a.all}`);
    chk(/^while: 1\.4 s to notice, 0\.2 s to fix, \d+\.\d wpm\.$/.test(a.first), `S. ${w} px: the worst comes first, with its time to notice and to fix`, a.first);
    chk(a.labelled, `S. ${w} px: each mistake says it goes there`);
    chk(a.more && a.more.text === "Show all 5" && a.more.exp === "false" && a.more.ctl, `S. ${w} px: Show all 5, collapsed, naming what it shows`, JSON.stringify(a.more));
    chk(a.kb && a.kbHidden && a.keys >= 30 && a.smallest >= 11.95, `S. ${w} px: the keyboard is drawn, kept from screen readers, its letters 12 px or more`, JSON.stringify({ kb: a.kb, keys: a.keys, smallest: Math.round(a.smallest * 10) / 10 }));
    chk(!a.wide, `S. ${w} px: no sideways scroll`);
    await pg.click(".replay__costs-more");
    const b = await pg.evaluate(() => {
      const sec = document.querySelector("#tt-replay-root [aria-label='What each mistake cost']");
      const items = [...sec.querySelectorAll("li")];
      return { shown: items.filter((li) => !li.hidden).length, focus: document.activeElement === items[3].querySelector("button"), more: !!sec.querySelector(".replay__costs-more:not([hidden])") && sec.querySelector(".replay__costs-more").getAttribute("aria-expanded") };
    });
    chk(b.shown === 5 && b.focus, `S. ${w} px: Show all shows the rest and moves to the first of them`, JSON.stringify(b));
    await pg.click("#tt-replay-root [data-replay-cost]");
    await pg.waitForTimeout(400);
    const c = await pg.evaluate(() => ({ playing: window.__ttReplay.state().playing, k: window.__ttReplay.state().index, want: Number(document.querySelector("#tt-replay-root [data-replay-cost]").dataset.replayCost), tinted: [...document.querySelectorAll("#tt-replay-root .tt-char--correct")].some((el) => parseFloat(el.style.getPropertyValue("--t")) > 0) }));
    chk(!c.playing && c.k === c.want, `S. ${w} px: a mistake pauses the replay and moves it to that key`, JSON.stringify(c));
    chk(c.tinted, `S. ${w} px: letters typed right carry their speed`, JSON.stringify(c));
    chk(errs.length === 0, `S. ${w} px: no page errors`, errs.join(" | "));
    await ctx.close();
  }
}

// ---------------------------------------------------------------- done
chk(pageErrors.length === 0, "the practice page threw nothing either", pageErrors.join(" | "));
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
