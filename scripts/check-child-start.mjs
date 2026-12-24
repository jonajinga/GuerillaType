#!/usr/bin/env node
/* check-child-start: First keys, for a child who cannot read yet
   (src/assets/js/firstkeys/steps.js, pages/first-keys-page.js,
   src/first-keys.njk; plans/families.md, F3), and the page a child's
   place opens on (pages/child-page.js, src/child.njk).

   Always (node):
     A. Which key comes next: the letters of a name in any layout, a mark
        or a letter the layout lacks, and the two keys with bumps.
     B. The words: short, with none for a mistake, and no clock, speed,
        or count anywhere in the code; one preference written, and
        nothing sent.
   Browser (BASE_URL):
     C. A name found with keys alone: lit, then not lit; a wrong key
        lights the right one; the end; and nothing kept or sent.
     D. With a voice it says each step, in a voice of the device's own;
        with none, or with it off, the hand and the words do the work.
     E. The two bumps, in QWERTY and in Dvorak.
     F. A tablet with no keyboard: the drawn keys are pressed, each as
        large as a finger, and no bumps are asked for.
     G. All of it on one screen at five sizes; still, with less motion.
     H. A child's page, by the verses done and the days of this week; in
        an adult's own place it is not shown (accounts on).

   Usage: node scripts/check-child-start.mjs     (npm run child-start)
          BASE_URL=http://localhost:8765 node scripts/check-child-start.mjs */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { asks, big, bumpSteps, drawnRows, ends, lettersOf, MOST, nameSteps, shows } from "../src/assets/js/firstkeys/steps.js";
import CHILD from "../src/_data/childAway.js";
import { getLayout, LAYOUT_LIST } from "../src/assets/js/engine/layouts.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8"), bare = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, "");
const B = (process.env.BASE_URL || "").replace(/\/$/, ""), J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };

console.log("\n## A. Which key comes next");
chk(lettersOf("Mia").join("") === "mia" && lettersOf("Anna-Lou 2").join("") === "annalou", "the letters of a name, in order, and nothing else");
chk(lettersOf("Zoë").join("") === "zoe" && lettersOf("Łukasz").join("") !== "" && lettersOf("丸").length === 0, "a mark falls away where the layout has no key for it, and a letter it cannot type is left out");
chk(lettersOf("x".repeat(40)).length === MOST, "a very long name stops somewhere");
{
  const s = nameSteps("Mia", "qwerty");
  chk(s.length === 6 && s.slice(0, 3).every((x) => x.lit) && s.slice(3).every((x) => !x.lit) && s.map((x) => x.ch).join("") === "miamia", "twice through: lit, then not");
  const bad = LAYOUT_LIST.map((l) => l.id).filter((id) => id !== "numpad").filter((id) => { const c = getLayout(id).codes, b = bumpSteps(id), drawn = drawnRows(id).flatMap((r) => r.keys.map((k) => k.ch)); return b[0].ch !== c.KeyF.base || b[1].ch !== c.KeyJ.base || !b.every((x) => x.ch && drawn.includes(x.ch.toLowerCase()) && /finger/.test(asks({ ...x, first: true }))); });
  chk(!bad.length, `the bumps are where the pointing fingers rest, in every layout (${LAYOUT_LIST.length})`, bad.join());
}
{
  /* The layout is kept in settings. A page that looks for it among the
     preferences finds nothing, and takes everybody for QWERTY. */
  const walk = (d) => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith(".js") ? [`${d}/${e.name}`] : []));
  const wrong = walk("src/assets/js").filter((f) => /(preferences(\?\.|\.)|prefs\(\)\.|\bpr\.)layout\b/.test(bare(f)));
  chk(!wrong.length, "every page reads the layout where Settings keeps it", wrong.join(", "));
}
console.log("\n## B. The words, and what is not there");
{
  const said = [...nameSteps("Mia").map(asks), ...bumpSteps().map(asks), shows({ ch: "m" }), ends("Mia"), ends("")];
  chk(said.every((t) => /^[A-Z][^\n]*[.!]$/.test(t) && t.length < 70), "every line is short, and a sentence", said.find((t) => t.length >= 70));
  chk(!said.some((t) => /wrong|mistake|error|no,|try again|slow|fast/i.test(t)), "no word for a mistake, and none for speed");
  const js = ["src/assets/js/firstkeys/steps.js", "src/assets/js/pages/first-keys-page.js"].map(bare).join("\n");
  chk(!/fetch\(|sendBeacon|updateActive|localStorage|performance\.now|Date\.now|wpm|accuracy|new Audio|AudioContext/.test(js), "no clock, no count, no sound of its own, and nothing sent");
  chk((js.match(/writePreference\(/g) || []).length === 1 && /writePreference\("firstKeysVoice"/.test(js), "one preference is written: whether the voice is on");
  chk(/A name typed there is not kept, sent, or counted/.test(read("src/privacy.md")), "and the privacy page says so");
  chk(!/updateActive|setItem|fetch\(/.test(bare("src/assets/js/pages/child-page.js")), "a child's page only reads");
}

if (!B) console.log("\n(BASE_URL not set: the browser half was skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const browser = await chromium.launch(), errors = [], sent = [];
  /* A voice that writes down what it is told, so that no sound is needed. */
  const VOICE = (kind) => {
    const said = (window.__said = []);
    const voices = kind === "none" ? [] : [{ name: "Far", lang: "en-US", localService: false, default: true }, { name: "Here", lang: "en-US", localService: true, default: false }];
    const s = { speaking: false, pending: false, getVoices: () => voices, addEventListener() {}, removeEventListener() {}, cancel() {}, speak(u) { if (u.text.trim()) said.push({ text: u.text, voice: u.voice && u.voice.name }); } };
    Object.defineProperty(window, "speechSynthesis", { value: s, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  };
  const open = async ({ voice = "here", prefs = null, layout = "", url = "/first-keys/", before = null, ...o } = {}) => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block", ...o });
    await c.addInitScript(VOICE, voice);
    if (before) await c.addInitScript(before);
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    p.on("request", (r) => { if (r.method() !== "GET" || /mia/i.test(decodeURIComponent(r.url()))) sent.push(`${r.method()} ${r.url()}`); });
    if (prefs) { await p.goto(`${B}/about/`); await p.evaluate(async (pr) => { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => { x.preferences = { ...(x.preferences || {}), ...pr }; return x; }); }, prefs); }
    /* Chosen on Settings, as a person does. Written into storage by this gate,
       it once stood where no page keeps it, and gate and page were wrong
       together. */
    if (layout) { await p.goto(`${B}/settings/keyboard/`); await p.waitForSelector("#set-layout");
      /* Chosen again until it is kept: a busy machine shows the list before the page listens to it. */
      const kept = () => p.evaluate((id) => Object.values({ ...localStorage }).some((v) => v.includes(`"layout":"${id}"`)), layout);
      for (let i = 0; i < 20 && !(await kept()); i++) { await p.selectOption("#set-layout", layout); await p.waitForTimeout(400); }
    }
    await p.goto(B + url);
    if (url === "/first-keys/") await p.waitForSelector("#fk[data-ready]");
    return { p, c };
  };
  const ask = (p) => p.textContent("#fk-ask"), lit = (p) => p.$$eval(".fk__cap.is-lit", (e) => e.map((x) => x.dataset.ch).join());
  const until = (p, line) => readUntil(() => ask(p), (t) => t === line).then((t) => t === line);
  const said = (p) => p.evaluate(() => window.__said.map((x) => x.text));

  console.log("\n## C. A name");
  {
    const { p, c } = await open();
    const keep = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("tt:profiles") || "[]").map(({ preferences, ...x }) => x)));
    const was = await keep();
    await p.keyboard.press("Tab");
    await p.click("#fk-go");
    chk(/Type a name first/.test(await p.textContent("#fk-note")) && await p.evaluate(() => document.activeElement.id === "fk-name"), "with no name it asks for one");
    chk(await p.locator("#fk-caps .fk__keycap").count() === 3 && !(await p.textContent("#fk-caps")).trim(), "three blank keys wait above the field");
    await p.keyboard.type("Mia");
    chk(await p.$$eval("#fk-caps .fk__keycap", (e) => e.map((x) => x.textContent).join()) === "M,I,A", "and the letters of the name stand there as keys while it is typed");
    chk(await p.$$eval("#fk-bumps .fk__keycap[data-bump]", (e) => e.map((x) => x.textContent).join()) === "F,J" && await p.getAttribute("#fk-bumps", "aria-label") === "Two bumps, F and J", "the two bumps are drawn, and the button has a name");
    await p.keyboard.press("Enter");
    chk(await until(p, "Find the M.") && await lit(p) === "m" && await p.locator(".fk__cap.is-lit .fk__hand").count() === 1, "the first letter of the name, lit, with a hand on it");
    await p.keyboard.press("k");
    chk(await until(p, "Here is the M.") && await lit(p) === "m", "a wrong key shows the right one again");
    await p.keyboard.press("M"); chk(await until(p, "Find the I."), "the right key, capital or small, brings the next");
    await p.keyboard.press("i"); await until(p, "Find the A."); await p.keyboard.press("a");
    chk(await until(p, "Now find the M by yourself.") && await lit(p) === "", "the second time the key is not lit");
    await p.keyboard.press("q");
    chk(await until(p, "Here is the M.") && await lit(p) === "m", "until a wrong key lights it");
    await p.keyboard.press("m"); await until(p, "Now find the I by yourself.");
    await p.click("#fk-hear");
    chk(await lit(p) === "i" && await p.evaluate(() => document.activeElement.id === "fk-ask"), "or Again does, and the keys still work");
    await p.keyboard.press("i"); await until(p, "Now find the A by yourself."); await p.keyboard.press("a");
    chk(await readUntil(() => p.textContent("#fk-done"), (t) => t === "You found them all, Mia!") === "You found them all, Mia!" && await p.evaluate(() => document.activeElement.id === "fk-done"), "the end, by name, has the focus");
    const lines = await p.evaluate(() => window.__said);
    chk(lines.length >= 9 && lines[0].text === "Find the M." && lines[lines.length - 1].text === "You found them all, Mia!" && lines.every((x) => x.voice === "Here"), "D. the voice says each step, and is the device's own", J(lines.slice(0, 3)));
    chk(await keep() === was && !(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }).includes("Mia"))), "nothing is kept: no run, no key, and not the name");
    await c.close();
  }
  console.log("\n## D. Without a voice");
  {
    const { p, c } = await open({ voice: "none" });
    chk(/This device has no voice/.test(await readUntil(() => p.textContent("#fk-note"), (t) => !!t) || ""), "where the device has none, the page says so");
    await p.fill("#fk-name", "Al"); await p.click("#fk-go"); await until(p, "Find the A."); await p.keyboard.press("a");
    chk(await until(p, "Find the L.") && !(await said(p)).length, "and it goes on with the hand and the words");
    chk(await p.textContent("#fk-hear-label") === "Show me", "and the button does not promise a voice");
    await c.close();
    const q = await open();
    await q.p.uncheck("#fk-voice"); await q.p.fill("#fk-name", "Al"); await q.p.click("#fk-go"); await until(q.p, "Find the A.");
    await q.p.waitForTimeout(400);
    chk(!(await said(q.p)).length && await q.p.getAttribute("#fk-ask", "role") === "status", "turned off it says nothing, and a screen reader is told instead");
    await q.p.reload(); await q.p.waitForSelector("#fk[data-ready]");
    chk(!(await q.p.isChecked("#fk-voice")), "and it stays off");
    await q.c.close();
  }
  console.log("\n## E. The two bumps");
  for (const [layout, keys, row] of [["qwerty", "fjfjjfdkdkfj", "QWERTYUIOP"], ["dvorak", "uhuhhuetetuh", "PYFGCRL"], ["azerty", "fjfjjfdkdkfj", "AZERTYUIOP"]]) {
    const { p, c } = await open({ layout });
    chk((await p.locator(".fk__row").first().innerText()).replace(/\s/g, "") === row || (await p.locator(".fk__row").first().locator(".fk__legend").allTextContents()).join("") === row, `${layout}, chosen in Settings: the keyboard is drawn with its letters`);
    await p.click("#fk-bumps");
    const first = `${big(keys[0])} has a small bump. Press ${big(keys[0])} with your left pointing finger.`;
    const ok = await until(p, first) && await p.locator(".fk__cap[data-bump]").count() === 2;
    for (const k of keys) { await readUntil(() => p.textContent("#fk-small"), (t) => t === k); await p.waitForTimeout(60); await p.keyboard.press(k); await p.waitForTimeout(720); }
    chk(ok && await p.textContent("#fk-done") === "You found them all!", `${layout}: from the bumps to the keys beside them`, await ask(p));
    await c.close();
  }
  /* A picture story on a phone draws a keyboard to type on, in the same layout. */
  for (const [layout, code, first] of [["dvorak", "KeyS", "o"], ["azerty", "KeyQ", "a"]]) {
    const { p, c } = await open({ layout, prefs: { mobileKeyboard: true }, url: "/picture-stories/play/?s=crow", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await p.waitForSelector("#story[data-ready]"); await p.tap("#story-go");
    const key = await readUntil(() => p.locator(`[data-code="${code}"]`).first().textContent({ timeout: 1500 }).catch(() => ""), (t) => !!t);
    chk((key || "").trim().toLowerCase() === first, `${layout}: the keyboard drawn in a picture story follows it`, key);
    await c.close();
  }
  console.log("\n## F. A tablet");
  {
    const { p, c } = await open({ viewport: { width: 810, height: 1080 }, hasTouch: true, isMobile: true });
    chk(!(await p.isVisible("#fk-bumps")), "with no keyboard of its own it does not ask for bumps");
    await p.fill("#fk-name", "Bo"); await p.tap("#fk-go"); await until(p, "Find the B.");
    const small = await p.$$eval("button.fk__cap", (e) => e.map((x) => x.getBoundingClientRect()).filter((r) => r.width < 40 || r.height < 44).length);
    await p.tap('button.fk__cap[data-ch="b"]');
    chk(small === 0 && await until(p, "Find the O."), "the drawn keys are pressed, each as large as a finger", String(small));
    await c.close();
  }
  console.log("\n## G. One screen");
  for (const [width, height, touch] of [[1440, 900], [1280, 720], [390, 844, 1], [360, 640, 1], [844, 390, 1]]) {
    const { p, c } = await open({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, reducedMotion: "reduce" });
    const start = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    await p.fill("#fk-name", "Christopher"); await p.click("#fk-go"); await until(p, "Find the C.");
    const v = await p.evaluate(() => { const r = [...document.querySelectorAll("#fk-key,#fk-ask,.fk__cap,#fk-hear")].map((e) => e.getBoundingClientRect()); return { wide: document.documentElement.scrollWidth <= innerWidth, foot: Math.round(Math.max(...r.map((x) => x.bottom))), side: Math.min(...r.map((x) => x.left)) >= -1 && Math.max(...r.map((x) => x.right)) <= innerWidth + 1, still: getComputedStyle(document.querySelector(".fk__hand")).animationName === "none" }; });
    /* The hand lies on no letter of the keyboard, in any row. The letter is
       the middle of its line; the hand is measured where it rests. */
    const under = await p.evaluate(() => { const out = [], caps = [...document.querySelectorAll(".fk__cap")], hand = document.querySelector(".fk__hand"); for (const c of caps) { if (!c.textContent) continue; c.append(hand); const h = hand.getBoundingClientRect(); for (const o of caps) { const l = o.firstChild.getBoundingClientRect(), y = l.height * .16; if (o.textContent && h.left < l.right && h.right > l.left && h.top < l.bottom - y && h.bottom > l.top + y) out.push(`${c.dataset.ch} hides ${o.dataset.ch}`); } } return out; });
    chk(!under.length, `${width} by ${height}: the hand hides no letter, whichever key it points to`, under.slice(0, 5).join(", "));
    chk(start && v.wide && v.side && v.still && v.foot <= height, `${width} by ${height}: the key, the words, and the keyboard are all in view, and still with less motion`, J(v));
    await c.close();
  }
  console.log("\n## H. A child's page");
  if (!existsSync(join(ROOT, "_site", "child", "index.html"))) console.log("  (accounts off: there is no child's place, and no such page)");
  else {
    const child = () => {
      if (localStorage.getItem("gt:room")) return;
      const d = new Date(), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Mia" }] }));
      localStorage.setItem("gt:room-last", String(Date.now()));
      sessionStorage.setItem("gt:room-tab", "child");
      localStorage.setItem("tt:profiles", JSON.stringify([{ id: "k1", name: "Mia", daily: { [iso]: { sessions: 2 }, "2020-01-01": { sessions: 9 } }, preferences: {}, settings: {} }]));
      localStorage.setItem("tt:active-profile", JSON.stringify("k1"));
    };
    const { p, c } = await open({ url: "/child/", before: child });
    const wants = () => readUntil(() => p.textContent("#kid-wants"), (t) => !!t);
    chk(await readUntil(() => p.textContent("#kid-name"), (t) => t === "Mia") === "Mia" && await wants() === "A ship is coming" && /^1 day this week$/.test((await p.textContent("#kid-days")).trim()), "the child's name, a ship to come, and the days of this week alone", await p.textContent("#kid-days"));
    for (const [done, line, go] of [[25, "The ship needs her sails", "Type a verse"], [61, "The ship needs a captain", "Type a verse"], [84, "The book is done", "See the book"]]) {
      await p.evaluate((n) => localStorage.setItem("gt:books", JSON.stringify({ ship: { at: new Date().toISOString(), last: new Date().toISOString(), done: n, of: 84, by: [{ from: 0, to: n, who: "Mia" }] } })), done);
      await p.reload();
      chk(await readUntil(wants, (t) => t === line) === line && await p.textContent("#kid-go") === go, `${done} words typed: ${line}`);
    }
    await p.click('.kid__ways a[href="/first-keys/"]'); await p.waitForSelector("#fk[data-ready]");
    chk(await p.inputValue("#fk-name") === "Mia" && await p.getAttribute("#fk-leave", "href") === "/child/", "Letters begins with the child's own name, and leads back");
    await c.close();
    /* No way out: every page a child reaches in two presses from the child's
       own, by a link that shows, and none is an adult's. */
    {
      const { p: q, c: k } = await open({ url: "/child/", before: child, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const away = eval(CHILD.pattern), seen = new Set(["/child/"]), out = [];
      const links = async (path) => {
        await q.goto(B + path, { waitUntil: "load" }); await q.waitForTimeout(250);
        if (new URL(q.url()).pathname === "/who/" && path !== "/who/") out.push(`${path} turned away`);
        return q.$$eval("a[href]", (as) => as.filter((a) => a.origin === location.origin && a.getClientRects().length && getComputedStyle(a).visibility !== "hidden").map((a) => a.pathname));
      };
      await q.goto(`${B}/games/`);
      const tab = await q.$eval('.tab-bar__tab[data-tab="compete"]', (a) => `${a.textContent.trim()} ${a.getAttribute("href")} ${[...a.querySelectorAll("use")].map((u) => u.getAttribute("href").split("#")[1]).join()}`);
      await q.setViewportSize({ width: 1280, height: 800 }); await q.goto(`${B}/games/`);
      await q.click("#section-button-compete");
      const panel = await readUntil(() => q.innerText("#section-panel-compete"), (t) => /All games/.test(t));
      chk(tab === "Play /games/ games-tab,games-tab-on" && (await q.innerText("#section-button-compete")).trim() === "Play" && /All games/.test(panel) && !/Compete|Ranked|^Race$|Leaderboard|Duels/m.test(panel) && !/\bCompete\b/.test(await q.evaluate(() => document.body.innerText)), "the bar and the header say Play, and hold the games alone", J([tab, panel]));
      await q.setViewportSize({ width: 390, height: 844 });
      const first = [...new Set([...await links("/child/"), ...await links("/first-keys/"), ...await links("/who/")])];
      for (const f of first) if (!seen.has(f)) { seen.add(f); for (const l of await links(f)) if (away.test(l)) out.push(`${f} shows ${l}`); }
      chk(first.length > 8 && !first.some((l) => away.test(l)) && !out.length, `no link shown on the child's page, on First keys, or on the ${first.length} pages they lead to goes to an adult's`, [...new Set(out)].slice(0, 6).join(" | ") || first.filter((l) => away.test(l)).join());
      for (const path of ["/you/account/", "/you/messages/", "/families/", "/settings/profile-and-data/", "/contact/"]) { await q.goto(B + path); await q.waitForURL("**/who/**", { timeout: 6000 }).catch(() => {}); if (new URL(q.url()).pathname !== "/who/") out.push(`${path} opened`); }
      chk(!out.length, "and an adult's address typed by hand opens Who is typing? in its place", out.join(" | "));
      await k.close();
    }
    const o = await open({ url: "/child/" });
    await o.p.waitForURL("**/who/**", { timeout: 8000 }).catch(() => {});
    chk(new URL(o.p.url()).pathname === "/who/", "in an adult's own place it is not shown", o.p.url());
    await o.c.close();
  }
  chk(!sent.length, "nothing was sent, and no name was in an address", sent.join(" | "));
  chk(!errors.length, "no error in the console", errors.slice(0, 4).join(" | "));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
