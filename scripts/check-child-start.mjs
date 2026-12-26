#!/usr/bin/env node
/* check-child-start: First keys, for a child who cannot read yet
   (src/assets/js/firstkeys/steps.js, pages/first-keys-page.js,
   src/first-keys.njk; plans/families.md, F3), and the page a child's
   place opens on (pages/child-page.js, src/child.njk).

   Always (node):
     A. Which key comes next: the letters of a name in any layout, a mark
        or a letter the layout lacks, and the two keys with bumps.
     B. The words: short, with none for a mistake, and no clock, speed,
        or count anywhere in the code; two preferences written, the stops
        done kept in one line of this browser, and nothing sent.
     A2. The path (plans/young-children.md): in every layout each letter
        is in one stop and no stop is too short or too long; a place and
        the path are drawn for each, with a name for a screen reader.
   Browser (BASE_URL):
     C. A name found with keys alone: lit, then not lit; a wrong key
        lights the right one; the end; and nothing kept or sent.
     D. With a voice it says each step, in a voice of the device's own;
        with none, or with it off, the hand and the words do the work.
     E. The two bumps, in QWERTY and in Dvorak.
     F. A tablet with no keyboard: the drawn keys are pressed, each as
        large as a finger, and no bumps are asked for.
     G. All of it on one screen at five sizes; still, with less motion.
     J. The path: the page opens on it, a stop is pressed or a key
        begins the next, each stop has a name, Leave and the end go back
        to it and never to the list of lessons, and only the stops done
        are kept.
     K. A lesson of letters: the place answers each key, the voice speaks
        seldom and never at a mistake, it is whole with motion off, flat
        where a device falls behind, pressed on a tablet, and on one
        screen.
     M. A lesson of words: each right key draws one more part, the voice
        says each word once, and it is on one screen.
     L. Flashing and a slow phone: a lesson mashed through never flashes
        more than twice in a second (scripts/lib/flash.mjs), and on a
        phone slowed four times a key reaches the picture in time.
     H. A child's page, by the verses done and the days of this week; in
        an adult's own place it is not shown (accounts on).
     I. The reading of a child's place (accounts on; src/child-place-js.njk,
        src/_data/childBooks.js): the children's books and no others, by
        address, in every list, in the search, on an author's page, and
        among the day's picks; of the short stories, the fairy tales and
        those out of a children's book; of the quotes, those out of a
        children's book; and no speeches, encyclopedia, or Wikipedia. With
        its guard kept from loading nothing opens, and an adult's place is
        as it was.

   Usage: node scripts/check-child-start.mjs     (npm run child-start)
          BASE_URL=http://localhost:8765 node scripts/check-child-start.mjs */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { asks, big, bumpSteps, drawnRows, ends, findGroups, findSteps, lettersOf, MOST, nameSteps, PLACES, shows, stops } from "../src/assets/js/firstkeys/steps.js";
import { ROW_LESSONS, rowSteps, WORD_LESSONS, wordSteps } from "../src/assets/js/firstkeys/words.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { home, place } from "../src/assets/js/firstkeys/places.js";
import "../src/assets/js/firstkeys/places-more.js";
import CHILD from "../src/_data/childAway.js";
import READING from "../src/_data/childBooks.js";
import { fingerForKey, getLayout, LAYOUT_LIST } from "../src/assets/js/engine/layouts.js";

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
console.log("\n## A2. The path, in every layout");
{
  const ids = LAYOUT_LIST.map((l) => l.id).filter((id) => id !== "numpad" && drawnRows(id).length);
  const bad = ids.filter((id) => {
    const have = drawnRows(id).flatMap((r) => r.keys).filter((k) => k.letter).map((k) => k.ch), g = findGroups(id), all = g.flat();
    return all.length !== new Set(all).size || all.length !== new Set(have).size || have.some((c) => !all.includes(c)) || g.some((x) => x.length > 6 || (g.length > 1 && x.length < 3));
  });
  chk(!bad.length, `every letter of every layout is in one stop, three to six at a time (${ids.length} layouts)`, bad.join());
  chk(findGroups("qwerty").map((g) => g.join("")).join(" ") === "amoste nirldh ucpbgf wykvj xqz", "in English the plainest and commonest letters come first");
  const st = findSteps([..."amoste"]);
  chk(st.length === 12 && st.slice(0, 6).every((x) => x.lit) && st.slice(6).every((x) => !x.lit) && st.slice(6).map((x) => x.ch).sort().join("") === "aemost" && st.slice(6).map((x) => x.ch).join("") !== "amoste", "a lesson is each key shown, then the same keys alone in another order");
  chk([3, 4, 5, 6].every((n) => { const l = [..."abcdef"].slice(0, n), t = findSteps(l); return t.length === 2 * n && new Set(t.slice(n).map((x) => x.ch)).size === n; }), "whatever the number of letters");
  const list = stops("qwerty"), touch = stops("qwerty", true);
  chk(list.map((x) => x.kind).join(" ") === "play name find find find find find word word word word bumps echo rest row row story" && J(touch) === J(list) && list.map((x) => x.hill).join("") === "11111111111222222" && !stops("russian").some((x) => x.kind === "word") && !stops("dvorak").some((x) => x.kind === "row" || x.kind === "story"), "the stops: play, a name, the letters, and the words where the layout has their letters, on the first hill; the two bumps, Echo, Rest, and, where the middle row has their letters, its words and its story on the second");
  {
    /* The middle row in words. */
    const words = ROW_LESSONS.flatMap((l) => l.words), st = rowSteps(["dad", "lad", "flag"], (c) => fingerForKey(c, "qwerty"));
    chk(words.every((w) => /^[asdfghjkl]{3,5}$/.test(w)) && new Set(words).size === words.length && !words.some((w) => isBlocked(w)), `the words of the middle row: made of its nine letters, none twice, and all through the word filter (${words.length})`, words.filter((w) => isBlocked(w)).join());
    chk(st.map((x) => x.ch).join("") === "dad lad flag" && st.filter((x) => x.space).length === 2 && st.filter((x) => !x.space).every((x, i) => x.at === i) && st[0].finger === "L_middle" && st[11].finger === "L_index" && asks(st[0]) === "Press D with your left middle finger." && asks(st[2]) === "Press D." && asks(st[3]) === "Press the long key with a thumb.", "a lesson of the middle row is its words with the long key between them, each key with its finger, told the first time the key comes");
    const drawn = ROW_LESSONS.map((l) => [l.id, place(`row-${l.id}`), l.words.join("").length]).filter(([, svg, n]) => { const ns = new Set([...svg.matchAll(/class="fkw" data-n="(\d+)"/g)].map((m) => +m[1])); return ns.size !== n || Math.max(...ns) !== n || !/fkp-pet/.test(svg) || !/aria-label="[A-Z][^"]{8,}\."/.test(svg) || /<text|undefined|NaN|<image|filter=/.test(svg); });
    chk(!drawn.length, "each lesson of the middle row has a place where every letter draws a part, with something alive and a sentence that tells it, and no word written in the picture", drawn.map((x) => x[0]).join());
  }
  {
    const words = WORD_LESSONS.flatMap((l) => l.words), st = wordSteps(["sun", "owl", "bee"]);
    chk(WORD_LESSONS.every((l) => l.words.length === 3) && words.every((w) => /^[a-z]{3}$/.test(w)) && new Set(words).size === words.length && !words.some((w) => isBlocked(w)), `the words: three to a lesson, three letters each, none twice, and all through the word filter (${words.length})`, words.filter((w) => isBlocked(w)).join());
    chk(st.length === 9 && st.map((x) => x.ch).join("") === "sunowlbee" && st.slice(0, 3).every((x) => x.lit) && st.slice(3).every((x) => !x.lit) && st.every((x, i) => x.at === i && x.word === Math.floor(i / 3)) && asks(st[4]) === "Find the W.", "a lesson of words is nine keys: the first word shown, the others alone");
    const drawn = WORD_LESSONS.map((l) => [l.id, place(`word-${l.id}`)]).filter(([, svg]) => { const ns = new Set([...svg.matchAll(/class="fkw" data-n="(\d)"/g)].map((m) => +m[1])); return [1, 2, 3, 4, 5, 6, 7, 8, 9].some((k) => !ns.has(k)) || ns.size !== 9 || !/fkp-pet/.test(svg) || !/aria-label="[A-Z][^"]{8,}\."/.test(svg) || /<text|undefined|NaN|<image|filter=/.test(svg); });
    chk(!drawn.length, "each lesson of words has a place where every one of its nine keys draws a part, with something alive and a sentence that tells it, and no word written in the picture", drawn.map((x) => x[0]).join());
    const field = place("play", drawnRows("qwerty"));
    chk((field.match(/class="fkp-h"/g) || []).length === 26 && /data-ch="q"/.test(field) && /fkp-pet/.test(field), "Play has a firefly for every letter of the layout");
  }
  const drawn = ids.map((id) => [id, stops(id)]).filter(([id, l]) => { const on = (h) => l.filter((x) => x.hill === h).length, o = { layout: id, says: (x) => x.id, ways: ["Next", "Back"] }; return [[1, home(l, [l[0].id], { ...o, hill: 1 })], [1, home(l, [], { ...o, hill: 1, tall: true })], [2, home(l, l.filter((x) => x.hill === 1).map((x) => x.id), { ...o, hill: 2 })], [2, home(l, l.filter((x) => x.hill === 1).map((x) => x.id), { ...o, hill: 2, tall: true })]].some(([h, svg]) => (svg.match(/data-stop="/g) || []).length !== on(h) || (svg.match(/data-hill="/g) || []).length !== 1 || !/aria-current="step"/.test(svg) || /undefined|NaN/.test(svg)); });
  chk(!drawn.length, "each hill of the path is drawn for each layout, wide and tall, with every stop a button, one of them next, and a way to the other hill", drawn.map((x) => x[0]).join());
  const places = PLACES.map((k) => [k, place(k, [..."amoste"]), place(k, [..."xqz"])]);
  const wrong = places.filter(([k, six, three]) => (six.match(/class="fkp-h"/g) || []).length !== 6 || (three.match(/class="fkp-h"/g) || []).length !== 3 || (six.match(/class="fkp-b"/g) || []).length !== 6 || !/fkp-pet/.test(six) || !/aria-label="[A-Z][^"]{12,}\."/.test(six) || !new RegExp(`data-place="${k}"`).test(six) || /undefined|NaN|<image|filter=|<script/.test(six + three));
  chk(places.length === 5 && !wrong.length, "five places, each its own, with a thing for each letter, something that opens, something alive, and a sentence that tells it", wrong.map((x) => x[0]).join());
  const art = ["src/assets/js/firstkeys/places.js", ...readdirSync(join(ROOT, "src/assets/js/firstkeys/places")).map((f) => `src/assets/js/firstkeys/places/${f}`)].map(bare).join("\n");
  chk(!/https?:\/\/|<image|xlink:href|url\(["']?(?!#)/.test(art), "every drawing is written here: no picture is fetched");
}
console.log("\n## B. The words, and what is not there");
{
  const said = [...nameSteps("Mia").map(asks), ...bumpSteps().map(asks), shows({ ch: "m" }), ends("Mia"), ends("")];
  chk(said.every((t) => /^[A-Z][^\n]*[.!]$/.test(t) && t.length < 70), "every line is short, and a sentence", said.find((t) => t.length >= 70));
  chk(!said.some((t) => /wrong|mistake|error|no,|try again|slow|fast/i.test(t)), "no word for a mistake, and none for speed");
  const files = ["src/assets/js/firstkeys/steps.js", "src/assets/js/pages/first-keys-page.js", "src/assets/js/firstkeys/kept.js", "src/assets/js/firstkeys/places.js", "src/assets/js/firstkeys/places-more.js", ...readdirSync(join(ROOT, "src/assets/js/firstkeys/places")).map((f) => `src/assets/js/firstkeys/places/${f}`)];
  const js = files.map(bare).join("\n"), kept = bare("src/assets/js/firstkeys/kept.js");
  chk(!/fetch\(|sendBeacon|XMLHttpRequest|WebSocket|updateActive|performance\.now|Date\.now|new Date|setInterval|wpm|accuracy|streak|coins?\b|\bxp\b|new Audio\(/i.test(js), "no clock, no speed, no count, no streak, no coins, and nothing sent");
  chk(!/localStorage/.test(files.filter((f) => !f.endsWith("kept.js")).map(bare).join("\n")) && (kept.match(/localStorage\.\w+\(/g) || []).every((c) => /getItem|setItem/.test(c)) && (kept.match(/KEY_FIRST_KEYS\b/g) || []).length === 3 && /JSON\.stringify\(\{ done \}\)/.test(kept), "one line of this browser is written, and it holds the stops done and nothing else");
  chk((js.match(/writePreference\(/g) || []).length === 2 && /writePreference\("firstKeysVoice"/.test(js) && /writePreference\("firstKeysSound"/.test(js), "two preferences are written: whether the voice is on, and whether the sounds are");
  chk(/In First keys: which stops of the path are done, and whether the voice and the sounds are on\. A name typed there is not kept, sent, or counted/.test(read("src/privacy.md")) && /removeItem\("gt:first-keys"\)/.test(read("src/assets/js/pages/settings-boot.js")), "the privacy page says so, and deleting everything deletes it");
  chk(!/href="\/lessons\/"/.test(read("src/first-keys.njk")), "nothing on the page leads to the list of lessons");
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
  /* The first stop of the path opens the field for a name. */
  const toName = async (p) => { await p.click('[data-stop="name"]'); await p.waitForSelector("#fk-name", { state: "visible" }); };
  const state = (p) => p.getAttribute("#fk", "data-state");

  console.log("\n## C. A name");
  {
    const { p, c } = await open();
    const keep = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("tt:profiles") || "[]").map(({ preferences, ...x }) => x)));
    const was = await keep();
    await toName(p);
    chk(await p.$$eval("#fk-caps .fk__keycap", (e) => e.map((x) => x.textContent).join()) === "A,B,C", "with no name, A, B, and C stand above the field");
    await p.click("#fk-go");
    chk(await until(p, "Find the A."), "and Letters asks for them");
    await p.reload(); await p.waitForSelector("#fk[data-ready]");
    await toName(p);
    await p.click("#fk-name");
    await p.keyboard.type("Mia");
    chk(await p.$$eval("#fk-caps .fk__keycap", (e) => e.map((x) => x.textContent).join()) === "M,I,A", "and the letters of the name stand there as keys while it is typed");
    await p.keyboard.press("Enter");
    chk(await until(p, "Find the M.") && await lit(p) === "m" && await readUntil(() => p.locator(".fk__cap.is-lit .fk__hand").count(), (n) => n === 1) === 1, "the first letter of the name, lit, and then a hand on it");
    const before = (await said(p)).length;
    await p.keyboard.press("k");
    chk(await until(p, "Here is the M.") && await lit(p) === "m" && (await said(p)).length === before, "a wrong key shows the right one again, and the voice says nothing of it");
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
    chk(J(lines.map((x) => x.text)) === J(["Find the M.", "Find the I.", "Find the A.", "Now find the M by yourself.", "Now find the I by yourself.", "You found them all, Mia!"]) && lines.every((x) => x.voice === "Here"), "D. the voice says a key the first time, once at the turn, when Again calls it, and at the end; and it is the device's own", J(lines.map((x) => x.text)));
    chk(await keep() === was && !(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }).includes("Mia"))) && await p.evaluate(() => localStorage.getItem("gt:first-keys")) === '{"done":["name"]}', "nothing is kept but that the stop is done: no run, no key, and not the name");
    await c.close();
  }
  console.log("\n## D. Without a voice");
  {
    const { p, c } = await open({ voice: "none" });
    chk(/This device has no voice/.test(await readUntil(() => p.textContent("#fk-voice-note"), (t) => !!t) || ""), "where the device has none, the page says so");
    await toName(p); await p.fill("#fk-name", "Al"); await p.click("#fk-go"); await until(p, "Find the A."); await p.keyboard.press("a");
    chk(await until(p, "Find the L.") && !(await said(p)).length, "and it goes on with the hand and the words");
    chk(await p.textContent("#fk-hear-label") === "Show me", "and the button does not promise a voice");
    await c.close();
    const q = await open();
    /* The two switches are on the sheet behind the i, where a child does not press them by chance. */
    await q.p.click("#fk .info-btn"); await q.p.uncheck("#fk-voice"); await q.p.keyboard.press("Escape");
    chk(await readUntil(() => q.p.isVisible("#fk-voice"), (v) => !v) === false && await q.p.locator("#fk-home input, #fk-play input").count() === 0, "Voice and Sound are on the sheet, and nothing but the path stands on the page");
    await toName(q.p); await q.p.fill("#fk-name", "Al"); await q.p.click("#fk-go"); await until(q.p, "Find the A.");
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
    await p.click("[data-hill]");
    chk(await p.getAttribute('[data-stop="bumps"]', "aria-label") === `Two bumps, ${big(keys[0])} and ${big(keys[1])}`, `${layout}: the stop of the two bumps has a name`);
    await p.click('[data-stop="bumps"]');
    chk(await p.locator("#fk-hands .fkh-hand").count() === 2 && await p.locator("#fk-hands .fkh-now").count() === 1 && await p.evaluate(() => { const k = document.querySelector(".fk__cap.is-lit").getBoundingClientRect(), f = document.querySelector("#fk-hands .fkh-now").getBoundingClientRect(); return f.left < k.right && f.right > k.left && f.top > k.top && f.top < k.bottom; }), `${layout}: two hands lie over the keys, and the marked finger's tip is on the lit key, below its top edge`);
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
    /* The second hill teaches the hands, and wants keys to feel. With none, a stop there says so, and the first real key begins it. */
    await p.tap("[data-hill]"); await p.tap('[data-stop="bumps"]');
    chk(await ask(p) === "This one needs a real keyboard." && !(await p.isVisible("#fk-board")) && !(await p.isVisible("#fk-hands")), "with no keyboard of its own, a stop of the second hill says it needs one");
    chk(await p.isVisible("#fk-on") && await p.textContent("#fk-on") === "Next", "and it has one large button, Next");
    await p.keyboard.press("f");
    chk(await until(p, "F has a small bump. Press F with your left pointing finger.") && await p.isVisible("#fk-hands") && !(await p.isVisible("#fk-on")), "and the first real key begins it");
    await p.tap("#fk-leave"); await p.tap("[data-hill]");
    await toName(p); await p.fill("#fk-name", "Bo"); await p.tap("#fk-go"); await until(p, "Find the B.");
    const small = await p.$$eval("button.fk__cap", (e) => e.map((x) => x.getBoundingClientRect()).filter((r) => r.width < 40 || r.height < 44).length);
    await p.tap('button.fk__cap[data-ch="b"]');
    chk(small === 0 && await until(p, "Find the O."), "the drawn keys are pressed, each as large as a finger", String(small));
    await c.close();
  }
  console.log("\n## G. One screen");
  for (const [width, height, touch] of [[1440, 900], [1280, 720], [390, 844, 1], [360, 640, 1], [844, 390, 1]]) {
    const { p, c } = await open({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, reducedMotion: "reduce" });
    const start = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    await toName(p); await p.fill("#fk-name", "Christopher"); await p.click("#fk-go"); await until(p, "Find the C.");
    const v = await p.evaluate(() => { const r = [...document.querySelectorAll("#fk-key,#fk-ask,.fk__cap,#fk-hear")].map((e) => e.getBoundingClientRect()); return { wide: document.documentElement.scrollWidth <= innerWidth, foot: Math.round(Math.max(...r.map((x) => x.bottom))), side: Math.min(...r.map((x) => x.left)) >= -1 && Math.max(...r.map((x) => x.right)) <= innerWidth + 1, still: getComputedStyle(document.querySelector(".fk__hand")).animationName === "none" }; });
    /* The hand lies on no letter of the keyboard, in any row. The letter is
       the middle of its line; the hand is measured where it rests. */
    const under = await p.evaluate(() => { const out = [], caps = [...document.querySelectorAll(".fk__cap")], hand = document.querySelector(".fk__hand"); for (const c of caps) { if (!c.textContent) continue; c.append(hand); const h = hand.getBoundingClientRect(); for (const o of caps) { const l = o.firstChild.getBoundingClientRect(), y = l.height * .16; if (o.textContent && h.left < l.right && h.right > l.left && h.top < l.bottom - y && h.bottom > l.top + y) out.push(`${c.dataset.ch} hides ${o.dataset.ch}`); } } return out; });
    chk(!under.length, `${width} by ${height}: the hand hides no letter, whichever key it points to`, under.slice(0, 5).join(", "));
    chk(start && v.wide && v.side && v.still && v.foot <= height, `${width} by ${height}: the key, the words, and the keyboard are all in view, and still with less motion`, J(v));
    await c.close();
  }
  console.log("\n## J. The path");
  {
    const { p, c } = await open();
    chk(await state(p) === "home" && await p.locator("[data-stop]").count() === 11 && await p.getAttribute(".fkp-stop.is-now", "data-stop") === "play", "the page opens on the first hill of the path, with eleven stops and the first of them next");
    const names = await p.$$eval(".fkp-stop", (e) => e.map((x) => x.getAttribute("aria-label")));
    chk(J(names) === J(["Play", "Letters", "A M O S T E", "N I R L D H", "U C P B G F", "W Y K V J", "X Q Z", "sun, owl, bee", "hen, egg, pig", "cat, hat, cup", "fox, log, bug", "Next"]) && await p.$$eval(".fkp-stop", (e) => e.every((x) => x.getAttribute("role") === "button" && x.tabIndex === 0)), "each stop is a button with a name: its letters or its words; and so is the way to the next hill", J(names));
    /* The second hill: the hands. */
    await p.click("[data-hill]");
    const more = await p.$$eval(".fkp-stop", (e) => e.map((x) => x.getAttribute("aria-label")));
    chk(J(more) === J(["Two bumps, F and J", "Echo", "Rest", "dad, lad, flag", "glass, flask, salad", "A Sad Salad", "Back"]) && await p.evaluate(() => document.activeElement && document.activeElement.hasAttribute("data-hill")), "the second hill has the two bumps, Echo, Rest, the words of the middle row, and its story, and a way back, which the keyboard is left on", J(more));
    await p.keyboard.press("Enter");
    chk(await p.locator("[data-stop]").count() === 11, "and Enter there goes back");
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    chk(await p.locator('#fk a[href="/lessons/"], #fk a[href^="/lessons/"]').count() === 0 && !(await p.isVisible("#fk-leave")), "nothing there leads to the list of lessons, and the path needs no Leave");
    /* Play: any letter begins it, since it is next; in it any key wakes its own firefly, nothing is asked, and it is done from the first key. */
    await p.keyboard.press("k");
    chk(await state(p) === "play" && await p.getAttribute("#fk-scene svg", "data-place") === "play" && !(await p.isVisible("#fk-key")) && !(await p.isVisible("#fk-hear")) && await ask(p) === "Press any key.", "on the path any letter begins the stop that is next, which is Play: a field with no key asked for");
    await p.keyboard.press("m"); await p.keyboard.press("q");
    chk(await p.$$eval("#fk-scene .fkp-h.is-lit", (e) => e.map((x) => x.dataset.ch).sort().join("")) === "mq" && await p.evaluate(() => localStorage.getItem("gt:first-keys")) === '{"done":["play"]}', "a key wakes its own firefly, and Play is done from the first key");
    chk(await readUntil(() => p.$$eval("#fk-scene .fkp-h.is-lit", (e) => e.length), (n) => n === 0, { timeout: 6000 }) === 0, "and a firefly goes back to sleep by itself");
    await p.click("#fk-leave");
    chk(await state(p) === "home" && await p.getAttribute(".fkp-stop.is-now", "data-stop") === "name", "Leave goes back to the path, and the name is next");
    await p.focus('[data-stop="find-amoste"]'); await p.keyboard.press("Enter");
    chk(await state(p) === "play" && await until(p, "Find the A."), "a stop is opened with the keyboard");
    await p.click("#fk-leave");
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press("k");
    chk(await state(p) === "start", "and any letter then begins the name");
    /* P and R are one-key shortcuts of the site, to Play and to Race. In First keys a key is the child's: it must never carry them off. */
    await p.click("#fk-leave"); await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press("p");
    const begun = await state(p) === "start" && new URL(p.url()).pathname === "/first-keys/";
    await p.click("#fk-leave"); await p.click('[data-stop="find-amoste"]'); await until(p, "Find the A.");
    await p.keyboard.press("r"); await p.keyboard.press("p"); await p.waitForTimeout(400);
    chk(begun && new URL(p.url()).pathname === "/first-keys/" && await state(p) === "play", "P and R, the site's one-key shortcuts, are a child's keys here: on the path they begin a stop, and in a lesson they go nowhere");
    await p.click("#fk-leave"); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press("k");
    await p.fill("#fk-name", "Al"); await p.click("#fk-go"); await until(p, "Find the A.");
    for (const k of "alal") { await readUntil(() => p.textContent("#fk-small"), (t) => t === k); await p.keyboard.press(k); await p.waitForTimeout(720); }
    chk(await readUntil(() => p.textContent("#fk-done"), (t) => !!t) === "You found them all, Al!" && await p.textContent("#fk-out") === "Next", "a lesson ends with Next");
    await p.click("#fk-out");
    chk(await state(p) === "home" && await p.getAttribute(".fkp-stop.is-now", "data-stop") === "find-amoste" && await p.getAttribute('[data-stop="name"]', "aria-description") === "Done" && await p.locator(".fkp-won").count() === 2, "Next goes to the path: the stop is marked done in more than color, a star is out, and the next stop is next");
    chk(await p.evaluate(() => localStorage.getItem("gt:first-keys")) === '{"done":["play","name"]}', "what is kept is the stops done, and nothing else");
    await p.reload(); await p.waitForSelector("#fk[data-ready]");
    chk(await p.getAttribute(".fkp-stop.is-now", "data-stop") === "find-amoste", "and it is still done on another day");
    /* Three lessons in one sitting, and the way on is a kind stop. */
    for (const stop of ["find-xqz", "find-xqz"]) { await p.click(`[data-stop="${stop}"]`); for (let i = 0; i < 6; i++) { const k = await readUntil(() => p.textContent("#fk-small"), (t) => !!t); await p.keyboard.press(k); await p.waitForTimeout(720); } await readUntil(() => state(p), (t) => t === "end"); if (stop && (await p.textContent("#fk-out")) === "Next") await p.click("#fk-out"); }
    await p.click('[data-stop="find-xqz"]').catch(() => {});
    if (await state(p) === "play") { for (let i = 0; i < 6; i++) { const k = await readUntil(() => p.textContent("#fk-small"), (t) => !!t); await p.keyboard.press(k); await p.waitForTimeout(720); } await readUntil(() => state(p), (t) => t === "end"); }
    chk(await p.textContent("#fk-out") === "Done for today" && await p.isVisible("#fk-again"), "after three lessons the button says Done for today, and Again is still there");
    await c.close();
    const t = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const box = await t.p.evaluate(() => { const b = document.getElementById("fk-path"), now = b.querySelector(".fkp-stop.is-now").getBoundingClientRect(), r = b.getBoundingClientRect(); return { tall: b.dataset.tall, scrolls: b.scrollHeight > b.clientHeight + 50, seen: now.top >= r.top - 1 && now.bottom <= r.bottom + 1, wide: document.documentElement.scrollWidth <= innerWidth, small: [...b.querySelectorAll(".fkp-stop")].filter((x) => { const q = x.getBoundingClientRect(); return q.width < 44 || q.height < 44; }).length }; });
    chk(box.tall === "true" && box.scrolls && box.seen && box.wide && box.small === 0 && await t.p.locator("[data-stop]").count() === 11, "on a phone the path is tall and is scrolled, the stop that is next is in view, and each stop is as large as a finger", J(box));
    await t.p.tap('[data-stop="name"]');
    chk(await state(t.p) === "start", "and a stop is pressed there");
    /* On a phone a stop of the second hill leads on: Next opens the next stop a phone can play. */
    await t.p.tap("#fk-leave"); await t.p.tap("[data-hill]"); await t.p.tap('[data-stop="rest"]');
    chk(await ask(t.p) === "This one needs a real keyboard." && await t.p.isVisible("#fk-on"), "on a phone a stop of the second hill says what it needs, with Next beneath");
    await t.p.tap("#fk-on");
    chk(await state(t.p) === "play" && await t.p.getAttribute("#fk-scene svg", "data-place") === "play" && !(await t.p.isVisible("#fk-on")), "and Next opens the next stop a phone can play");
    await t.c.close();
  }
  console.log("\n## K. A lesson of letters");
  {
    const { p, c } = await open();
    await p.click('[data-stop="find-amoste"]');
    const pic = (q) => p.$$eval(`#fk-scene ${q}`, (e) => e.map((x) => x.dataset.at).join());
    chk(await until(p, "Find the A.") && await lit(p) === "a" && await pic(".fkp-h.is-now") === "0" && await p.getAttribute("#fk-scene svg", "data-place") === "meadow" && (await p.getAttribute("#fk-scene svg", "aria-label")) === "Lanterns on a rope over a meadow.", "it opens in its place, which a screen reader is told; the first thing asks, and its key is lit");
    chk(await p.getAttribute("#fk", "data-paint") === "full" && await p.evaluate(() => getComputedStyle(document.querySelector("#fk-scene .pf")).display !== "none" && getComputedStyle(document.querySelector("#fk-scene .ff")).display === "none"), "it is painted in full light");
    const quiet = (await said(p)).length;
    await p.keyboard.press("x");
    chk(await until(p, "Here is the A.") && (await said(p)).length === quiet && await pic(".fkp-h.is-lit") === "", "a wrong key: the words on the page show the right one, the voice says nothing, and nothing in the place changes");
    await p.keyboard.press("a"); await until(p, "Find the M.");
    chk(await pic(".fkp-h.is-lit") === "0" && await p.evaluate(() => getComputedStyle(document.querySelector("#fk-scene svg")).getPropertyValue("--lit").trim().startsWith("0.16")), "the right key lights its thing, and the place is a sixth finished");
    for (const k of "moste") { await readUntil(() => p.textContent("#fk-small"), (t) => t === k); await p.keyboard.press(k); await p.waitForTimeout(720); }
    const turn = await readUntil(() => ask(p), (t) => /by yourself/.test(t));
    chk(/^Now find the [A-Z] by yourself\.$/.test(turn) && await lit(p) === "" && await pic(".fkp-h.is-lit") === "0,1,2,3,4,5", "the second time round no key is lit, and every thing is");
    for (let i = 0; i < 6; i++) { const k = await readUntil(() => p.textContent("#fk-small"), (t) => !!t); await p.waitForTimeout(80); await p.keyboard.press(k); await p.waitForTimeout(720); }
    chk(await readUntil(() => p.textContent("#fk-done"), (t) => !!t) === "You found them all!" && await pic(".fkp-b.is-open") === "0,1,2,3,4,5" && await p.isVisible("#fk-scene") && await p.evaluate(() => document.querySelector("#fk-scene svg").classList.contains("is-done")), "it ends with the place finished and in view: everything open");
    const lines = await said(p);
    chk(lines.length === 8 && lines[0] === "Find the A." && /by yourself/.test(lines[6]) && lines[7] === "You found them all!", "the voice spoke eight times in twelve keys: each key once, once at the turn, and at the end", J(lines));
    chk(await p.evaluate(() => localStorage.getItem("gt:first-keys")) === '{"done":["find-amoste"]}', "and the stop is done");
    await c.close();
    /* When a child waits, the hand and the light go to the key before the voice speaks. */
    const w = await open();
    await w.p.click('[data-stop="find-xqz"]');
    for (const k of "xqz") { await readUntil(() => w.p.textContent("#fk-small"), (t) => t === k); await w.p.keyboard.press(k); await w.p.waitForTimeout(720); }
    await readUntil(() => ask(w.p), (t) => /by yourself/.test(t));
    const n = (await said(w.p)).length;
    const shown = await readUntil(() => lit(w.p), (t) => !!t, { timeout: 9000 });
    chk(!!shown && (await said(w.p)).length === n && await w.p.isVisible("#fk-fly"), "a child who waits is shown the key by the hand and the light, and the voice has not spoken yet");
    await w.c.close();
    /* Still, flat, and pressed. */
    const m = await open({ reducedMotion: "reduce" });
    await m.p.click('[data-stop="find-nirldh"]'); await until(m.p, "Find the N."); await m.p.keyboard.press("n"); await m.p.waitForTimeout(300);
    const moving = await m.p.evaluate(() => [...document.querySelectorAll("#fk-scene *, #fk-fly")].filter((e) => { const cs = getComputedStyle(e); return (cs.animationName !== "none" && cs.animationDuration !== "0s") || cs.transitionDuration.split(",").some((d) => parseFloat(d) > 0); }).length);
    chk(moving === 0 && await m.p.$$eval("#fk-scene .fkp-h.is-lit", (e) => e.length) === 1 && await m.p.getAttribute("#fk-scene svg", "data-place") === "pond", "with less motion nothing in the place moves, and it is whole", String(moving));
    await m.c.close();
    /* A device that falls behind: its frames are made slow, and the place is drawn flat. */
    const slow = await open({ before: () => { const raf = window.requestAnimationFrame.bind(window); let t = 0; window.requestAnimationFrame = (f) => raf(() => { t += 70; f(t); }); } });
    await slow.p.click('[data-stop="find-ucpbgf"]'); await until(slow.p, "Find the U."); await slow.p.keyboard.press("u");
    const flat = await readUntil(() => slow.p.getAttribute("#fk", "data-paint"), (t) => t === "flat", { timeout: 8000 });
    chk(flat === "flat" && await slow.p.evaluate(() => getComputedStyle(document.querySelector("#fk-scene .pf")).display === "none" && getComputedStyle(document.querySelector("#fk-scene .ff")).display !== "none") && await slow.p.getAttribute("#fk-scene svg", "data-place") === "orchard", "where a device falls behind, the place is drawn flat");
    await slow.c.close();
    for (const [width, height, touch, stop, first] of [[1440, 900, 0, "find-wykvj", "w"], [1280, 720, 0, "find-xqz", "x"], [820, 1180, 1, "find-amoste", "a"], [390, 844, 1, "find-nirldh", "n"], [360, 640, 1, "find-ucpbgf", "u"]]) {
      const { p: q, c: d } = await open({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch });
      if (touch) await q.tap(`[data-stop="${stop}"]`); else await q.click(`[data-stop="${stop}"]`);
      await until(q, `Find the ${big(first)}.`);
      const v = await q.evaluate(() => { const r = [...document.querySelectorAll("#fk-scene,#fk-key,.fk__cap,#fk-hear")].map((e) => e.getBoundingClientRect()), sc = document.getElementById("fk-scene").getBoundingClientRect(), labels = [...document.querySelectorAll("#fk-scene .fkp-h text")].map((e) => e.getBoundingClientRect()); return { wide: document.documentElement.scrollWidth <= innerWidth, foot: Math.round(Math.max(...r.map((x) => x.bottom))), scene: Math.round(sc.height), read: Math.round(Math.min(...labels.map((l) => l.height))), inside: labels.every((l) => l.left >= sc.left && l.right <= sc.right && l.top >= sc.top && l.bottom <= sc.bottom), keys: [...document.querySelectorAll("button.fk__cap")].filter((e) => { const b = e.getBoundingClientRect(); return b.width < 30 || b.height < 44; }).length }; });
      chk(v.wide && v.foot <= height && v.inside && v.read >= 14 && v.scene >= 150 && v.keys === 0, `${width} by ${height}: the place, the key, and the keyboard are on one screen, and every letter in the place can be read`, J(v));
      if (touch) { await q.tap(`button.fk__cap[data-ch="${first}"]`); chk(await readUntil(() => q.$$eval("#fk-scene .fkp-h.is-lit", (e) => e.length), (t) => t === 1) === 1, `${width} by ${height}: the drawn key is pressed, and the place answers`); }
      await d.close();
    }
  }
  console.log("\n## M. A lesson of words");
  {
    const { p, c } = await open();
    await p.click('[data-stop="word-farm"]');
    const parts = () => p.$$eval("#fk-scene .fkw.is-on", (e) => [...new Set(e.map((x) => +x.dataset.n))].sort((a, b) => a - b).join(""));
    const tiles = () => p.$$eval("#fk-tiles > span", (e) => e.map((x) => x.textContent.trim()[0] + (x.className === "is-done" ? "+" : x.className === "is-now" ? "*" : "")).join(" "));
    chk(await until(p, "Find the H.") && await lit(p) === "h" && await parts() === "" && await tiles() === "H* E N" && await p.getAttribute("#fk-scene svg", "data-place") === "word-farm", "it opens in its place with nothing drawn yet, the word's letters as tiles, and its first key lit");
    const n = (await said(p)).length;
    await p.keyboard.press("x");
    chk((await said(p)).length === n && await parts() === "", "a wrong key draws nothing and the voice says nothing");
    await p.keyboard.press("h"); await until(p, "Find the E.");
    chk(await parts() === "1" && await tiles() === "H+ E* N", "the first key draws the first part, and its tile is done");
    await p.keyboard.press("e"); await until(p, "Find the N."); await p.keyboard.press("n");
    chk(await until(p, "Find the E.") && await parts() === "123" && await lit(p) === "" && await tiles() === "E* G G", "three keys and the thing is whole; the next word's keys are not lit");
    for (const k of "eggpig") { await readUntil(() => p.textContent("#fk-small"), (t) => t === k); await p.waitForTimeout(80); await p.keyboard.press(k); await p.waitForTimeout(720); }
    chk(await readUntil(() => p.textContent("#fk-done"), (t) => !!t) === "You found them all!" && await parts() === "123456789" && await p.isVisible("#fk-scene"), "nine keys, and all three things stand in the place at the end");
    const lines = await readUntil(() => said(p), (l) => l.length >= 7);
    chk(J(lines) === J(["hen", "hen", "egg", "egg", "pig", "pig", "You found them all!"]), "the voice said each word as it began and again as its thing was whole, and then the end", J(lines));
    chk(await p.evaluate(() => localStorage.getItem("gt:first-keys")) === '{"done":["word-farm"]}', "and the stop is done");
    await c.close();
    for (const [width, height, touch] of [[1440, 900, 0], [1280, 720, 0], [390, 844, 1], [360, 640, 1]]) {
      const { p: q, c: d } = await open({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch });
      if (touch) await q.tap('[data-stop="word-porch"]'); else await q.click('[data-stop="word-porch"]');
      await until(q, "Find the C.");
      const v = await q.evaluate(() => { const r = [...document.querySelectorAll("#fk-scene,#fk-key,#fk-tiles,.fk__cap,#fk-hear")].map((e) => e.getBoundingClientRect()); return { wide: document.documentElement.scrollWidth <= innerWidth, foot: Math.round(Math.max(...r.map((x) => x.bottom))), scene: Math.round(document.getElementById("fk-scene").getBoundingClientRect().height) }; });
      chk(v.wide && v.foot <= height && v.scene >= 140, `${width} by ${height}: the place, the tiles, the key, and the keyboard are on one screen`, J(v));
      await d.close();
    }
  }
  /* No letter is cut by a finger: by measure, the box of each letter shown and the box of the hands (with their line) do not meet. */
  const apart = (q, letters, within) => q.evaluate(([sel, box]) => {
    const line = parseFloat(document.querySelector(`${box} .fkh-line`).getAttribute("stroke-width")) / 2, hands = [...document.querySelectorAll(`${box} .fkh-hand .fkh-line`)].map((h) => h.getBoundingClientRect());
    const top = Math.min(...hands.map((h) => h.top)) - line, out = [];
    for (const e of document.querySelectorAll(sel)) { const t = [...e.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim()) || e.querySelector("svg") || e; let r; if (t.nodeType === 3) { const g = document.createRange(); g.selectNodeContents(t); r = g.getBoundingClientRect(); } else r = t.getBoundingClientRect(); if (r.width && r.bottom > top) out.push(`${e.textContent.trim()} ${Math.round(r.bottom - top)}`); }
    return { n: document.querySelectorAll(sel).length, hands: hands.length, out };
  }, [letters, within]);
  console.log("\n## N. Echo and Rest");
  {
    /* Echo: the frogs sing a tune, its keys stand in the words, and the child plays it back. Five tunes, a lily for each. */
    const { p, c } = await open({ prefs: { firstKeysVoice: false } });
    await p.click("[data-hill]"); await p.click('[data-stop="echo"]');
    chk(await state(p) === "play" && await p.getAttribute("#fk-scene svg", "data-place") === "echo" && !(await p.isVisible("#fk-key")) && await p.locator("#fk-scene .fkl-frog").count() === 4, "Echo opens in its place, four frogs and no large key");
    const tune = await readUntil(() => ask(p), (t) => /^[A-Z](, [A-Z]){1,3}\.$/.test(t), { timeout: 8000 });
    chk(tune === "F, J.", "the first tune is the two keys with bumps, and the words name them", tune);
    /* A wrong key ends nothing, and no lily opens for it. */
    await p.waitForTimeout(1800); await p.keyboard.press("q"); await p.waitForTimeout(300);
    chk(await p.locator("#fk-scene .fkl-lily .is-open").count() === 0 && await state(p) === "play", "a wrong key opens no lily and ends nothing");
    let lilies = 0;
    for (const keys of ["fj", "jfj", "dfjk", "fdkj", "dkfj"]) {
      /* The words name the tune as it begins. It is heard to its end before it is played back; a key too soon is not judged, so the keys are tried again until the lily opens. */
      const said = `${[...keys].map(big).join(", ")}.`;
      if (await readUntil(() => ask(p), (t) => t === said, { timeout: 12000 }) !== said) break;
      for (let tries = 0; tries < 3; tries++) {
        await p.waitForTimeout(600 + keys.length * 850);
        for (const k of keys) { await p.keyboard.press(k); await p.waitForTimeout(220); }
        const open = await readUntil(() => p.locator("#fk-scene .fkl-lily .is-open").count(), (x) => x > lilies, { timeout: 2000 });
        if (open > lilies) { lilies = open; break; }
      }
    }
    chk(lilies === 5 && await readUntil(() => state(p), (t) => t === "end", { timeout: 8000 }) === "end" && (await p.evaluate(() => localStorage.getItem("gt:first-keys"))).includes('"echo"'), "five tunes played back open five lilies, and Echo is done", String(lilies));
    await p.click("#fk-out");
    chk(await state(p) === "home" && await p.getAttribute(".fkp-stop.is-now", "data-stop") === "play", "Next goes to the hill of the stop that is next, which here is the first");
    await p.click("[data-hill]");
    chk(await p.getAttribute('[data-stop="echo"]', "aria-description") === "Done", "and on the second hill Echo is marked done");
    /* Rest: keys are held. The left hand first, the bump first; then the right; then both, for five stars. */
    await p.click('[data-stop="rest"]');
    chk(await readUntil(() => ask(p), (t) => t === "Hold F.") === "Hold F." && !(await p.isVisible("#fk-board")) && await p.locator("#fk-live .fkl-rest-key").count() === 8 && await p.locator("#fk-live .fkl-rest-over .fkh-hand").count() === 2 && await p.locator("#fk-live .fkh-now").count() === 1, "Rest opens on its own eight keys, with two hands over them and one finger marked, and asks for the key with the bump");
    const over = await p.evaluate(() => { const k = document.querySelector('.fkl-rest-key[data-code="KeyF"]').getBoundingClientRect(), f = document.querySelector("#fk-live .fkh-now").getBoundingClientRect(); return f.left < k.right && f.right > k.left && f.top < k.bottom && f.top > k.top; });
    chk(over, "the marked finger's tip lies on its key, below the key's top edge");
    await p.keyboard.down("f");
    chk(await readUntil(() => ask(p), (t) => t === "Hold D.") === "Hold D." && await p.getAttribute('.fkl-rest-key[data-code="KeyF"]', "aria-pressed") === "true", "a key held stays held, and the next finger is asked for");
    await p.keyboard.up("f");
    chk(await readUntil(() => ask(p), (t) => t === "Hold F.") === "Hold F.", "a finger lifted is asked for again, and nothing is said of it");
    for (const k of "fdsa") await p.keyboard.down(k);
    chk(await readUntil(() => p.locator('#fk-scene .fkl-owl.is-asleep').count(), (x) => x === 1) === 1 && await readUntil(() => ask(p), (t) => t === "Hold J.", { timeout: 4000 }) === "Hold J.", "with the left hand down its owl sleeps, and the right hand is asked for");
    for (const k of "jkl;") await p.keyboard.down(k);
    const done = await readUntil(() => state(p), (t) => t === "end", { timeout: 16000 });
    chk(done === "end" && await p.locator("#fk-scene .fkl-star.is-on").count() === 5 && (await p.evaluate(() => localStorage.getItem("gt:first-keys"))).includes('"rest"'), "both hands held bring out five stars, and Rest is done");
    for (const k of "fdsajkl;") await p.keyboard.up(k);
    await c.close();
    /* No letter is cut by a finger: by measure, the box of each letter shown and the box of the hands (with their line) do not meet. At 1440, on a tablet's width, and at the narrowest width a real keyboard is likely at. */

    for (const [width, height] of [[1440, 900], [820, 1180], [600, 800]]) {
      const { p: q, c: d } = await open({ viewport: { width, height } });
      await q.click("[data-hill]"); await q.click('[data-stop="bumps"]'); await until(q, "F has a small bump. Press F with your left pointing finger.");
      const a = await apart(q, ".fk__cap.is-lit .fk__legend", "#fk-hands");
      chk(a.n === 1 && a.hands === 2 && !a.out.length, `${width} wide, Two bumps: the lit key's letter stands whole above the fingertip`, J(a));
      const foot = await q.evaluate(() => Math.round(document.getElementById("fk-hands").getBoundingClientRect().bottom));
      chk(foot <= height && await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} wide, Two bumps: the hands are in view to the wrist, and the page is no wider than the screen`, String(foot));
      await q.click("#fk-leave"); await q.click('[data-stop="rest"]'); await readUntil(() => ask(q), (t) => t === "Hold F.");
      const b = await apart(q, ".fkl-rest-cap", "#fk-live");
      chk(b.n === 8 && b.hands === 2 && !b.out.length, `${width} wide, Rest: all eight letters stand whole above the fingertips`, J(b));
      await d.close();
    }
  }
  console.log("\n## P. The middle row in words");
  {
    const { p, c } = await open({ prefs: { firstKeysVoice: false } });
    await p.click("[data-hill]"); await p.click('[data-stop="row-picnic"]');
    chk(await until(p, "Press D with your left middle finger.") && await p.getAttribute("#fk-scene svg", "data-place") === "row-picnic" && await p.locator(".fk__row").evaluateAll((e) => e.filter((x) => x.getBoundingClientRect().height > 0).length) === 1 && await p.locator("#fk-hands .fkh-hand").count() === 2, "a lesson of the middle row opens in its place, with that row alone drawn under two hands, and asks for a key by its finger");
    const lies = await p.evaluate(() => { const r = [...document.querySelectorAll("#fk-hands svg > rect")].map((e) => e.getBoundingClientRect()), keys = r.filter((x) => x.width > 0 && x.width < x.height * 1.5), long = r.find((x) => x.width > x.height * 4), row = document.querySelector(".fk__row.is-home").getBoundingClientRect(); return { plain: keys.length, long: !!long && long.left < row.left && long.right > row.right }; });
    chk(lies.plain === 1 && lies.long, "the right little finger has a key under it, drawn plain, and the long key runs out past the row on both sides", J(lies));
    /* The brass finger lies on the key asked for, and no shown letter is under a finger. */
    const on = () => p.evaluate(() => { const k = document.querySelector(".fk__cap.is-lit, .fk__cap.is-want"), f = document.querySelector("#fk-hands .fkh-now"); if (!k || !f) return false; const a = k.getBoundingClientRect(), b = f.getBoundingClientRect(); return b.left < a.right && b.right > a.left && b.top > a.top && b.top < a.bottom; });
    chk(await on(), "the finger in brass lies on the key asked for");
    const keys = "dad lad flag"; let parts = 0, spaced = false, reach = false, told = [];
    for (const k of keys) {
      const want = k === " " ? "Press the long key with a thumb." : null;
      await readUntil(() => ask(p), (t) => (want ? t === want : new RegExp(`^Press ${k.toUpperCase()}[ .]`).test(t)));
      told.push(await ask(p));
      if (k === " ") spaced = spaced || (await p.locator("#fk-hands .fkh-long.is-lit").count() === 1 && await p.locator("#fk-hands .fkh-now").count() === 2);
      if (k === "g") reach = await p.evaluate(() => { const g = [...document.querySelectorAll(".fk__cap")].find((e) => e.dataset.ch === "g").getBoundingClientRect(), f = document.querySelector("#fk-hands .fkh-now").getBoundingClientRect(); return f.left < g.right && f.right > g.left && f.top > g.top && f.top < g.bottom; });
      await p.waitForTimeout(80); await p.keyboard.press(k === " " ? "Space" : k); await p.waitForTimeout(720);
      if (k !== " ") parts++;
      if (k === "d" && parts === 1) chk(await p.locator("#fk-scene .fkw.is-on").evaluateAll((e) => new Set(e.map((x) => x.dataset.n)).size) === 1, "the first letter draws the first part");
    }
    chk(spaced, "between words the long key and both thumbs are brass, and the long key is asked for in words");
    chk(reach, "for G the pointing finger reaches: its tip lies on the G key");
    chk(told[0] === "Press D with your left middle finger." && told[2] === "Press D." && told[4] === "Press L with your right ring finger.", "a key's finger is named the first time that key comes, and then the key alone", J(told.slice(0, 5)));
    chk(await readUntil(() => state(p), (t) => t === "end", { timeout: 6000 }) === "end" && await p.locator("#fk-scene .fkw.is-on").evaluateAll((e) => new Set(e.map((x) => x.dataset.n)).size) === 10 && (await p.evaluate(() => localStorage.getItem("gt:first-keys"))).includes('"row-picnic"'), "ten letters draw ten parts, the long key draws none, and the stop is done");
    await p.click("#fk-out"); await p.click("[data-hill]");
    /* The story of the middle row is a picture story on its own page; the stop is done once it is opened. */
    await p.click('[data-stop="story-salad"]');
    await p.waitForURL(/\/picture-stories\/play\/\?s=salad/);
    chk(await p.waitForSelector("#story[data-ready]").then(() => true, () => false) && (await p.evaluate(() => localStorage.getItem("gt:first-keys"))).includes('"story-salad"'), "the last stop opens the picture story written for the middle row, and is done");
    /* A story opened from a stop leads back to the path, by its X and at its end; opened any other way it is as it was. */
    chk(await p.getAttribute(".story__leave", "href") === "/first-keys/?hill=2" && await p.getAttribute(".story__leave", "aria-label") === "Leave" && await p.getAttribute("#story-on", "href") === "/first-keys/?hill=2" && await p.textContent("#story-on") === "Next", "from a stop, the story's X and its last button lead back to the path");
    await p.click(".story__leave"); await p.waitForSelector("#fk[data-ready]");
    chk(await p.getAttribute('[data-stop="story-salad"]', "aria-description") === "Done", "and the path comes back on the second hill, with that stop lit");
    await p.goto(`${B}/picture-stories/play/?s=salad`); await p.waitForSelector("#story[data-ready]");
    chk(await p.getAttribute(".story__leave", "href") === "/picture-stories/" && await p.getAttribute(".story__leave", "aria-label") === "All picture stories" && await p.getAttribute("#story-on", "href") !== "/first-keys/?hill=2", "a story opened any other way is as it was");
    await c.close();
    for (const [width, height] of [[1440, 900], [1280, 720], [820, 1180], [600, 800]]) {
      const { p: q, c: d } = await open({ viewport: { width, height } });
      await q.click("[data-hill]"); await q.click('[data-stop="row-table"]'); await until(q, "Press G with your left pointing finger.");
      const a = await apart(q, ".fk__row.is-home .fk__legend", "#fk-hands");
      const v = await q.evaluate(() => { const r = [...document.querySelectorAll("#fk-ask,#fk-tiles,#fk-hands,#fk-scene")].map((e) => e.getBoundingClientRect()); return { foot: Math.round(Math.max(...r.map((x) => x.bottom))), wide: document.documentElement.scrollWidth <= innerWidth }; });
      chk(a.n === 9 && a.hands === 2 && !a.out.length && v.wide && v.foot <= height, `${width} by ${height}, the middle row: the place, the word, and the hands to the wrist are on one screen, and no letter is under a finger`, J({ ...a, ...v }));
      await d.close();
    }
  }
  console.log("\n## L. Flashing, and a slow phone");
  {
    /* A lesson typed as fast as a child can mash, and its end, recorded from the screen and counted by the one counter (scripts/lib/flash.mjs). The site's limit is two bright changes a second; the guideline's is three. */
    const { counter } = await import("./lib/flash.mjs");
    const sharp = (await import("sharp")).default;
    for (const [theme, stop, keys] of [["light", "find-amoste", "amoste"], ["dark", "find-wykvj", "wykvj"]]) {
      const { p, c } = await open({ viewport: { width: 1024, height: 768 }, colorScheme: theme });
      if (theme === "dark") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
      await p.click(`[data-stop="${stop}"]`); await until(p, `Find the ${big(keys[0])}.`);
      const cdp = await c.newCDPSession(p), frames = [];
      cdp.on("Page.screencastFrame", (f) => { frames.push({ data: f.data, t: f.metadata.timestamp }); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 60, maxWidth: 256, maxHeight: 192, everyNthFrame: 1 });
      for (let i = 0; i < keys.length * 2; i++) { const k = await readUntil(() => p.textContent("#fk-small"), (t) => !!t); await p.keyboard.press(k); await p.keyboard.press("x"); await p.waitForTimeout(700); }
      await readUntil(() => state(p), (t) => t === "end"); await p.waitForTimeout(2500);
      await cdp.send("Page.stopScreencast");
      const cw = 128, ch = 96, cnt = counter(cw, ch, 8), t0 = frames[0].t;
      for (const f of frames) { const raw = await sharp(Buffer.from(f.data, "base64")).resize(cw, ch, { fit: "fill" }).ensureAlpha().raw().toBuffer(); cnt.see(raw, f.t - t0); }
      const sum = cnt.sum(frames[frames.length - 1].t - t0);
      console.log(`        ${theme}: ${frames.length} frames over ${(frames[frames.length - 1].t - t0).toFixed(1)} s; light most ${sum.light.most} in a second, red most ${sum.red.most}`);
      chk(frames.length > 60 && sum.light.most <= 2 && sum.red.most === 0, `${theme}: a lesson mashed through and its end never flash more than twice in a second, and no red flashes`, J({ light: sum.light.most, red: sum.red.most, frames: frames.length }));
      await c.close();
    }
    /* A slow phone: the processor slowed four times, at a phone's size. From a key to the picture that answers it, since a child may press the next key while the last is still being drawn. Three lessons are timed and the middle one is judged, so that one stumble of the machine does not decide; the gate runs alone (ALONE in scripts/release-check.mjs). The key that ends the lesson is left out: nothing is pressed after it. */
    {
      const runs = [];
      for (let run = 0; run < 3; run++) {
        const { p, c } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
        const cdp = await c.newCDPSession(p);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await p.tap('[data-stop="find-nirldh"]'); await until(p, "Find the N.");
        /* A child presses once the hand has come to the key; before that the place is still being drawn for the first time. */
        await p.waitForSelector(".fk__cap.is-lit .fk__hand"); await p.waitForTimeout(300);
        await p.evaluate(() => { window.__ms = []; addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__ms.push(performance.now() - t))); }, true); });
        for (let i = 0; i < 12; i++) { const k = await readUntil(() => p.textContent("#fk-small"), (t) => !!t); await p.keyboard.press(k); await p.waitForTimeout(900); }
        const all = await p.evaluate(() => window.__ms), ms = all.slice(0, 11).sort((a, b) => a - b);
        runs.push({ n: all.length, first: all[0], mid: ms[Math.floor(ms.length / 2)], slowest: ms[ms.length - 1], paint: await p.getAttribute("#fk", "data-paint") });
        await c.close();
      }
      const middle = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[1], mid = middle("mid"), slowest = middle("slowest"), first = middle("first");
      console.log(`        a phone slowed four times, the middle of three lessons: a key reaches the picture in ${mid.toFixed(0)} ms at the median, ${first.toFixed(0)} ms for the first key, and ${slowest.toFixed(0)} ms at the slowest before the last; drawn ${runs[1].paint}`);
      chk(runs.every((r) => r.n === 12) && mid <= 100 && slowest <= 100, "on a phone slowed four times every key before the last reaches the picture within 100 ms, the first key too", J(runs.map((r) => ({ first: Math.round(r.first), mid: Math.round(r.mid), slowest: Math.round(r.slowest), paint: r.paint }))));
    }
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
    await p.click('[data-stop="name"]');
    const named = await until(p, "Find the M.");
    await p.click("#fk-leave");
    const home = await state(p) === "home" && await p.isVisible("#fk-leave");
    await p.click("#fk-leave"); await p.waitForURL(/\/child\/$/);
    chk(named && home, "Letters begins with the child's own name with nothing to type, Leave goes to the path, and from the path back to the child's page");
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
    console.log("\n## I. The books of a child's place");
    {
      const all = JSON.parse(readFileSync(join(ROOT, "_site", "data", "library.json"), "utf8"));
      const kids = new Set(all.filter((b) => b.genre === "children").map((b) => b.slug)), other = all.filter((b) => !kids.has(b.slug)).map((b) => b.slug);
      /* Adults' books by name, then some from all through the list. */
      const grown = ["lady-chatterleys-lover", "the-confessions", ...other.filter((_, i) => i % 250 === 7)].filter((s) => other.includes(s)), mine = ["winnie-the-pooh", "heidi", ...[...kids].slice(-3)].filter((s) => kids.has(s));
      const { p: q, c: k } = await open({ url: "/child/", before: child });
      const at = async (path) => { await q.goto(B + path, { waitUntil: "load" }).catch(() => {}); await q.waitForTimeout(250); await q.waitForLoadState("load").catch(() => {}); return q.evaluate(() => ({ path: location.pathname, seen: getComputedStyle(document.body).visibility === "visible" })); };
      const shut = [], shown = [];
      for (const s of grown) for (const path of [`/library/${s}/`, `/practice/?book=${s}&ch=0&page=0`, `/practice/?book=${s}&ch=0&p=p0`, `/read/?book=${s}`]) { const r = await at(path); if (r.path !== "/who/") shown.push(`${path} -> ${r.path}`); }
      /* What is written for grown people, whole or in part. */
      const quotesAll = JSON.parse(readFileSync(join(ROOT, "_site", "data", "quotes.json"), "utf8")), grownQuote = quotesAll.find((x) => /\bsuicide\b/.test(x.text) && !READING.quotes.includes(x.id)).id;
      for (const path of ["/speeches/", `/speeches/${JSON.parse(readFileSync(join(ROOT, "_site", "data", "speeches.json"), "utf8"))[0].slug}/`, "/stories/boule-de-suif/", "/practice/?book=boule-de-suif&ch=0&page=0", "/practice/?book=alcibiades-to-the-spartans&ch=0&page=0", "/library/encyclopedia/", "/read/?eb=abortion", "/practice/?book=eb:abortion", "/practice/?mode=encyclopedia", "/wikipedia/", "/read/?wiki=en:736", "/practice/?book=wiki:en:736", `/practice/?mode=quote&quote=id&qid=${grownQuote}`, `/read/?quote=${grownQuote}`, `/practice/?book=${READING.shut[0]}`, `/read/?song=${READING.shut[0].slice(5)}`, "/practice/?book=song:hanging-johnny", ...READING.dares.map((id) => `/practice/?challenge=${id}`), "/practice/?mode=quote&challenge=tx-poem-45", "/practice/?mode=poem&pid=po-whitman-myself", "/read/?poem=po-whitman-myself", "/practice/?mode=quote&quote=id&qid=book-moby-dick-1-p1-p3", "/read/?song=the-suicides-grave", "/practice/?ranked=time-60", "/s/", "/r/?x=1", "/practice/?grouprace=x", "/library/page/1/", "/library/page/2/", "/library/kinds/", "/library/lengths/", "/library/translated/", "/plays/", "/shelves/horror/", "/dialogue/", "/practice/?mode=dialogue", `/practice/?book=heidi&book=${grown[0]}`, `/library/${grown[0]}/index.html`]) { const r = await at(path); if (r.path !== "/who/") shown.push(`${path} -> ${r.path}`); }
      chk(grown[0] === "lady-chatterleys-lover" && grown.length > 5 && !shown.length, `the page, the typing, and the reader of ${grown.length} other books, Lady Chatterley's Lover first, and of what else is written for grown people, open Who is typing?`, shown.slice(0, 6).join(" | "));
      const said = (await q.textContent("#who-said")).trim();
      chk(said === "That is not part of a child's place.", "which says why", said);
      for (const s of mine) for (const path of [`/library/${s}/`, `/practice/?book=${s}&ch=0&page=0`, `/read/?book=${s}`]) { const r = await at(path); if (r.path === "/who/" || !r.seen) shut.push(`${path} -> ${r.path} ${r.seen}`); }
      for (const path of ["/library/", "/stories/", "/stories/hansel-and-gretel/", "/practice/?book=hansel-and-gretel&ch=0&page=0", "/library/dictionary/", "/practice/?mode=quote", "/quotes/", "/practice/?mode=idiom", "/practice/?mode=parable", "/songs/", "/practice/?book=song:auld-lang-syne", "/practice/?book=song:what-shall-we-do-with-the-drunken-sailor", "/dictation/", "/picture-stories/", "/lessons/", "/courses/", "/games/"]) { const r = await at(path); if (r.path === "/who/" || !r.seen) shut.push(`${path} -> ${r.path} ${r.seen}`); }
      chk(mine.length > 3 && !shut.length, `a children's book opens on all three (${mine.length} tried), and so do the fairy tales, the quotes, and the rest that is a child's`, shut.slice(0, 6).join(" | "));

      await q.goto(`${B}/library/`); await q.waitForFunction(() => !!document.querySelector("[data-lc][data-lc-ready]"), null, { timeout: 15000 }).catch(() => {}); await q.waitForTimeout(500);
      const lib = await q.evaluate(() => ({ ways: !!document.querySelector("#library-ways").getClientRects().length, rows: [...document.querySelectorAll("#library-list .lc-row")].filter((r) => r.getClientRects().length).map((r) => r.dataset.id), count: document.getElementById("library-count").textContent.trim(), links: [...document.querySelectorAll('a[href^="/library/"]')].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")) }));
      chk(!lib.ways, "the ways into the whole library are not there");
      chk(lib.rows.length === kids.size && lib.rows.every((s) => kids.has(s)) && lib.count.startsWith(`${kids.size} books`), `the Library lists and counts the ${kids.size} children's books`, `${lib.rows.length} rows, "${lib.count}"`);
      const slug = (h) => { const m = /^\/library\/([^/?#]+)\//.exec(h); return m && !["dictionary", "encyclopedia"].includes(m[1]) ? m[1] : null; };
      /* A story is typed at the same address, and is no book. */
      const texts = new Set(READING.stories);
      const stray = (hs) => [...new Set(hs.map(slug).filter((s) => s && !kids.has(s) && !texts.has(s)))];
      chk(!stray(lib.links).length, "and shows a link to no other", stray(lib.links).join(", "));
      await q.fill("#library-search", "chatterley"); await q.waitForTimeout(500);
      chk(await q.$$eval("#library-list .lc-row", (rs) => rs.filter((r) => r.getClientRects().length).length) === 0, "its search finds none");

      const data = await q.evaluate(async ([bad]) => {
        const j = (u) => fetch(u).then((r) => r.json()), list = await j("/data/library-list.json"), sim = await j("/data/library-similar.json"), t = await j("/data/search-titles.json");
        return { lib: (await j("/data/library.json")).map((b) => b.slug), list: list.books.map((b) => b[0]), sim: sim.length, most: Math.max(...sim.flat()), covers: Object.keys((await j("/data/library-covers.json")).books), search: t.rows.map((r) => r[3]), words: (await fetch(`/data/books/${bad}/index.json`)).status, lines: (await fetch("/data/dialogue/index.json")).status };
      }, [grown[0]]);
      chk([data.lib, data.list].every((l) => l.length === kids.size && l.every((s) => kids.has(s))) && data.covers.every((s) => kids.has(s)) && data.sim === kids.size && data.most < kids.size && !stray(data.search).length && data.words === 404 && data.lines === 404, "every list of books a page asks for holds the children's alone, and another book's words do not come", J({ ...data, lib: data.lib.length, list: data.list.length, covers: data.covers.length, search: stray(data.search).slice(0, 4) }));

      /* A place kept in a book that is not the child's, and every page a
         book is met on. */
      await q.evaluate((s) => { const all = JSON.parse(localStorage.getItem("tt:profiles")); all[0].bookProgress = { [s]: { typed: { "0:p0": Date.now() } }, heidi: { typed: { "0:p0": Date.now() } } }; localStorage.setItem("tt:profiles", J(all)); function J(x) { return JSON.stringify(x); } }, grown[0]);
      const met = [];
      const gone = eval(CHILD.pattern), shutPath = (h) => gone.test(h) || (/^\/stories\/([^/]+)\//.test(h) && !texts.has(/^\/stories\/([^/]+)/.exec(h)[1]));
      for (const path of ["/", "/library/", "/today/", "/menu/library/", "/menu/practice/", "/menu/learn/", "/modes/", "/practice/", "/stories/", "/stories/hansel-and-gretel/", "/authors/", "/authors/?a=d-h-lawrence", "/authors/?a=mark-twain", "/library/heidi/", "/stats/", "/challenges/", "/quotes/"]) {
        await at(path); await q.waitForTimeout(700);
        for (const s of stray(await q.$$eval("a[href]", (as) => as.filter((a) => a.origin === location.origin && a.getClientRects().length && getComputedStyle(a).visibility !== "hidden").flatMap((a) => { const b = new URL(a.href).searchParams.get("book"); return [a.pathname, b && !b.includes(":") ? `/library/${b}/` : ""]; })))) met.push(`${path}: ${s}`);
        for (const h of await q.$$eval("a[href]", (as) => as.filter((a) => a.origin === location.origin && a.getClientRects().length && getComputedStyle(a).visibility !== "hidden").map((a) => a.pathname + (/mode=(dialogue|encyclopedia|wikipedia)/.test(a.search) ? "MODE" : "")))) if (shutPath(h) || /MODE$/.test(h)) met.push(`${path}: ${h}`);
      }
      chk(!met.length, "no page a book is met on shows another: the first page, Today, authors, a book's own page, stats, and Continue reading", met.slice(0, 8).join(" | "));
      await at("/today/"); await q.waitForTimeout(900);
      const picks = await q.$$eval("a.today-pick:not(#today-light)", (as) => as.filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")));
      chk(picks.length === 6 && new Set(picks).size === 6, "Today still has six picks beside the picture, none of them twice", picks.join(" "));
      await at("/challenges/"); await q.waitForTimeout(900);
      chk((await q.$$("a[href]")).length > 20 && await q.$$eval("a[href]", (as, dares) => as.filter((a) => a.getClientRects().length && (dares.includes(new URL(a.href).searchParams.get("challenge")) || /qid=book-/.test(a.href))).length, READING.dares) === 0 && READING.dares.length >= 6, "Challenges offers no speech, no poem for grown people, and no book of the year");
      await at("/menu/library/all/");
      chk(!/dialogue/i.test(await q.innerText("main")), "Everything in the Library names no dialogue");
      /* Quotes drawn at random, for the test and for dictation. */
      const drawn = await q.evaluate(async () => { const m = await import("/assets/js/engine/quotes.js"), out = []; for (let i = 0; i < 40; i++) { const x = await m.randomQuote(["short", "medium", "long", "any"][i % 4]); out.push(x && x.id); } return out; });
      chk(drawn.every((id) => READING.quotes.includes(id)) && new Set(drawn).size > 8, "every quote drawn at random is out of a children's book", J(drawn.filter((id) => !READING.quotes.includes(id)).slice(0, 4)));
      for (const [path, list, n] of [["/quotes/", "#quotes-rows .lib-item", READING.quotes.length], ["/stories/", ".story-row", READING.stories.length]]) {
        await at(path); await q.waitForTimeout(1500);
        const got = await q.evaluate((sel) => ({ n: document.querySelectorAll(sel).length, count: document.querySelector("[data-lc-count]").textContent.trim() }), list);
        /* The quotes show 80 at a time, each drawn when it is first shown. */
        chk(got.n === (path === "/quotes/" ? Math.min(n, 80) : n) && got.count.startsWith(`${n} `), `${path} lists and counts the ${n} of a child's place`, J(got));
      }
      await q.goto(`${B}/library/`); await q.waitForTimeout(400); await q.keyboard.press("Control+k"); await q.waitForSelector("dialog[open] input", { timeout: 6000 }).catch(() => {});
      await q.keyboard.type("lady chatterley", { delay: 20 }); await q.waitForTimeout(1500);
      const found = await q.$$eval("dialog[open] a[href]", (as) => as.filter((a) => a.getClientRects().length).map((a) => a.pathname));
      chk(await q.$("dialog[open] input") !== null && !stray(found).length, "the search window finds no other book", stray(found).join(", "));
      /* Read on the page's own thread, where the guard is. */
      for (const [ask, bad] of [["encyclopedia", /Encyclopedia article|\/read\/\?eb=/], ["wikipedia", /modifier: Wikipedia/], ["mark twain", /\d+ books/], ["speech in court", /Speech ·/], ["duel", /\/guide\/[a-z-]*duels/]]) {
        await q.fill("dialog[open] input", ask); await q.waitForTimeout(1200);
        const text = await q.$eval("dialog[open]", (d) => d.innerText + [...d.querySelectorAll("a[href]")].filter((a) => a.getClientRects().length).map((a) => a.getAttribute("href")).join(" "));
        chk(!bad.test(text), `asked for "${ask}", it offers nothing that is closed`, (bad.exec(text) || [""])[0]);
      }
      await k.close();

      const { p: w, c: wc } = await open({ url: "/child/", before: child });
      await w.route("**/assets/js/child-place.js*", (r) => r.abort());
      await w.goto(`${B}/library/${grown[0]}/`, { waitUntil: "load" }).catch(() => {}); await w.waitForTimeout(300);
      chk(await w.evaluate(() => getComputedStyle(document.body).visibility) === "hidden", "with the guard kept from loading, the book is not shown");
      errors.splice(0, errors.length, ...errors.filter((e) => !/ERR_FAILED|status of 404/.test(e)));
      await wc.close();

      /* An adult's place, in a browser that has a child's too. */
      const own = () => { if (!localStorage.getItem("gt:room")) { localStorage.setItem("gt:room", JSON.stringify({ at: "own", kids: [{ id: "k1", name: "Mia" }] })); localStorage.setItem("gt:room-last", String(Date.now())); } };
      const { p: g, c: gc } = await open({ url: "/about/", before: own }), asked = [];
      g.on("request", (r) => { if (/child-place\.js|rooms\/child\.css/.test(r.url())) asked.push(r.url()); });
      await g.goto(`${B}/library/${grown[0]}/`); const there = new URL(g.url()).pathname;
      await g.goto(`${B}/library/`); await g.focus("#library-search"); await g.waitForTimeout(2500);
      const rows = await g.$$eval("#library-list .lc-row", (r) => r.length);
      chk(there === `/library/${grown[0]}/` && rows === all.length && !asked.length, "an adult's place is as it was: every book, and none of this loaded", J([there, rows, all.length, asked.length]));
      /* It asks the account service who is there, which this gate has not. */
      errors.splice(0, errors.length, ...errors.filter((e) => !/ERR_CONNECTION_REFUSED/.test(e)));
      await gc.close();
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
