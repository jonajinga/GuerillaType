#!/usr/bin/env node
/* Coming to Light (plans/coming-to-light.md; games/light.js and its parts):
   gate the game as it is played.

   In Node, with no page:
     1. The stories: six to ten lines, each for a part of its own that has an
        outline, every part named by a line; at most 62 letters, only keys a
        plain keyboard has, no dash, nothing the word filter stops; every line
        as art/coming-to-light/sources.json has it, with the page it was read
        in and the day, so a line cannot change without its source; a second
        reader for each story; the picture in the library, and both sizes here.
     2. The day: every story is in the deck once and no other, none comes two
        days running, and what has been dealt never changes.
   In a browser:
     3. THE LAST FRAME IS THE PICTURE ITSELF, in each of the three ways, on a
        computer and on a phone, with a wrong key in the story: the sheet is
        compared, point by point, with the picture's own file drawn at the
        same size and nothing else. Nothing stands over it, nothing pauses
        over it, and it is still there twenty seconds later.
    3b. Mistakes kept blurred: off at first. On, the parts of mistyped words
        stay soft at the end, the end says in words how many, and to a screen
        reader which; each typed again in its sentence clears its share; with
        the last the picture is itself, point for point; one press shows it
        clear without; and no key of it changes the score or what is kept.
     4. The three ways differ on the way there: a pale print or none, a part
        or the dark tones; the choice is kept, and both together comes first.
     5. Full screen shows the picture whole with its credit, and Close comes
        back to it. Enter goes on, and only to the end card.
     6. What a profile keeps, the list under the start screen, the address
        that names a picture, the next one, and the day's.
     7. Every line of every story whole and in view at 320, 390 and 1440.
     8. Less motion: a part is simply there when its line is done.
     9. Flashing (WCAG 2.3.1, lib/flash.mjs), quickly and slowly typed: two
        in any second at most, by the rule the other games are held to.
    10. Today names the day's picture and opens it.
    11. The list shows nineteen and Show all, which brings the rest.
    12. The large picture, from a stand-in for the data host. The first key and
        the whole of a round wait for it nowhere; nothing of it is laid within
        300 ms of a key, though a round is typed without a pause; when it comes, the parts and
        the end take it, and the end is itself, point for point; if it is not
        there the library's wide one is asked for, and if neither is, the small
        one stands and nothing is said; and a phone, and a device
        that asks to save data, ask for neither.
    13. The small picture come late, in each way: a line is typed before it,
        its parts are laid down one at a time and not all at once, the lines
        typed so far show, and the end is the picture itself.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-coming-to-light.mjs */
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync, existsSync, statSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 500) : ""}`); ok ? pass++ : fail++; };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const mod = (p) => import(pathToFileURL(resolve(ROOT, "src/assets/js", p)).href);
const { STORIES } = await mod("games/light-stories.js");
const { DECK, storyOfDay, nameOf, storyOfPicture } = await mod("games/light-day.js");
const { fold } = await mod("games/constellations-rules.js");
const plain = (t) => [...t].map(fold).join("");
const { blockedIn } = await mod("engine/wordfilter.js");
const read = (p) => JSON.parse(readFileSync(resolve(ROOT, p), "utf8"));
const READ = read("art/coming-to-light/sources.json"), LIB = new Map(read("scripts/lib/pictures-source.json").pictures.map((p) => [`${p.id}-${p.v}`, p]));

console.log("1. The stories");
chk(STORIES.length >= 50 && new Set(STORIES.map((s) => s.id)).size === STORIES.length, "fifty stories or more, each once", STORIES.length);
for (const s of STORIES) {
  const src = READ.stories[s.id] || { lines: [] }, lib = LIB.get(s.pic), bad = [], says = (ok, w) => { if (!ok) bad.push(w); };
  const text = s.lines.map((l) => l[1]), own = s.lines.map((l) => l[0]).sort().join(), parts = s.parts.map((p) => p[0]).sort().join();
  says(s.lines.length >= 6 && s.lines.length <= 10, "six to ten lines"); says(own === parts && new Set(own.split(",")).size === s.lines.length, "a part for each line");
  says(s.parts.every((p) => !p[1] || (p[2] ? p[1].length === 4 : p[1].length >= 6 && p[1].length % 2 === 0)), "an outline that is whole");
  says(text.every((t) => t.length <= 62 && /^[A-Z0-9][A-Za-z0-9 .,']+\.$/.test(plain(t)) && !/ {2}/.test(t)), `plain keys, at most 62: ${text.filter((t) => t.length > 62 || !/^[A-Z0-9][A-Za-z0-9 .,']+\.$/.test(plain(t)))[0] || ""}`);
  const stopped = blockedIn(text.join(" ").toLowerCase().split(/[^a-z']+/).filter(Boolean)); says(!(stopped && stopped.length), `the word filter: ${stopped}`);
  says(src.lines.length === text.length && src.lines.every((l, i) => l.text === text[i] && l.from && l.from.split(" ").every((k) => READ.works[k] && /^https:\/\//.test(READ.works[k].url) && READ.works[k].opened)), "each line as its source has it");
  says(/^\w+ \d+, \d{4}/.test(src.second || ""), "a second reader, and the day"); says(!!lib && lib.page === s.page, "the picture in the library, and its page");
  for (const [f, most] of [[`${s.id}.avif`, 160000], ["list.avif", 400000]]) { const p = resolve(ROOT, "src/assets/img/coming-to-light", f); says(existsSync(p) && statSync(p).size < most, f); }
  chk(!bad.length, `${s.id}: ${s.lines.length} lines, each with its part, its source and a second reader`, bad.join("; "));
}

console.log("\n2. The day's picture");
{
  const day = (n) => new Date(Date.UTC(2026, 11, 24 + n)).toISOString().slice(0, 10), n = DECK.filter((d) => d.from === "2026-12-24").length, dealt = Array.from({ length: 200 }, (_, i) => storyOfDay(day(i)));
  chk(DECK.map((d) => d.con).sort().join() === STORIES.map((s) => s.id).sort().join() && DECK.every((d) => d.name && nameOf(d.con) === d.name && STORIES.find((s) => s.id === d.con).pic === d.pic && storyOfPicture(d.pic) === d.con), "every story is in the deck once, by its name and its picture");
  chk(dealt.every((c, i) => c !== dealt[i - 1]) && new Set(dealt.slice(0, n)).size === n, "a deck deals each once, and none two days running");
  chk(dealt.slice(n).some((c) => DECK.find((d) => d.con === c).from !== "2026-12-24") && dealt.slice(0, n).every((c) => DECK.find((d) => d.con === c).from === "2026-12-24") && new Set(dealt.slice(n, n + DECK.length)).size === DECK.length, "the later stories come in with the second deck, and it deals every one");
  chk(dealt.slice(0, 5).join(" ") === READ.dealt, "the first five days are the ones they were", dealt.slice(0, 5).join(" "));
}

if (B) {
  const browser = await chromium.launch();
  const open = async (view, id, extra = {}) => {
    const { way, before, ...rest } = extra, ctx = await browser.newContext({ viewport: view, serviceWorkers: "block", ...rest }), p = await ctx.newPage(); p.errors = [];
    p.on("pageerror", (e) => p.errors.push(e.message)); if (before) await before(p);
    await p.goto(`${B}/practice/coming-to-light/${id ? `?picture=${id}` : ""}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 });
    if (way) await p.click(`[data-gx-way="${way}"]`);
    return p;
  };
  const begin = async (p) => { await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play" && window.__ttGame.snapshot().ready, null, { timeout: 30000 }); };
  const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
  const line = async (p, slip) => { const s = await snap(p); if (s.done) return false; if (slip) await p.keyboard.type("#"); await p.keyboard.type(s.text.slice(s.at), { delay: 2 }); return true; };
  const tell = async (p, slips = []) => { for (let i = 0; await line(p, slips.includes(i)); i++); };

  /* The sheet as it is seen, against the picture alone at the same place. */
  const last = async (view, scheme, id, way) => {
    const p = await open(view, id, { colorScheme: scheme, way }); await begin(p); await tell(p, [1, 3]); await itself(p, `3. ${way}, ${view.width} px, ${scheme}`); return p;
  };
  const itself = async (p, at) => {
    await p.waitForTimeout(1600);
    const box = await p.evaluate(() => { const i = document.querySelector(".gx-ctl__whole"), r = i.getBoundingClientRect(), s = document.getElementById("gx-stage").getBoundingClientRect(), over = [];
      for (let a = 1; a < 12; a++) for (let b = 1; b < 12; b++) { const e = document.elementFromPoint(r.left + r.width * a / 12, r.top + r.height * b / 12); if (e !== i && !(e && e.id === "gx-stage")) over.push(e ? e.className || e.tagName : "none"); }
      const c = getComputedStyle(i); return { x: r.left, y: r.top, width: r.width, height: r.height, src: i.src, over: [...new Set(over)], whole: r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1, plain: c.opacity === "1" && c.filter === "none" && c.mixBlendMode === "normal", left: document.querySelectorAll(".gx-ctl__sheet canvas").length }; });
    const clip = { x: Math.ceil(box.x), y: Math.ceil(box.y), width: Math.floor(box.width) - 1, height: Math.floor(box.height) - 1 }, seen = await p.screenshot({ clip });
    await p.evaluate((b) => { const d = document.createElement("div"); d.id = "alone"; d.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#000"; const i = new Image(); i.src = b.src; i.style.cssText = `position:absolute;left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;max-width:none`; d.append(i); document.body.append(d); return i.decode(); }, box);
    const alone = await p.screenshot({ clip }); await p.evaluate(() => document.getElementById("alone").remove());
    const off = await p.evaluate(async ([a, b]) => { const px = async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; }, [m, n] = [await px(a), await px(b)]; let most = 0, some = 0; for (let k = 0; k < m.length; k++) { const d = Math.abs(m[k] - n[k]); if (d > most) most = d; if (d > 2) some++; } return { most, some, of: m.length }; }, [seen.toString("base64"), alone.toString("base64")]);
    chk(off.of > 1e5 && off.some === 0, `${at}: the last frame is the picture itself, point for point`, JSON.stringify(off));
    chk(box.whole && box.plain && !box.over.length && box.left === 0, `${at}: it is whole, with nothing over it and nothing of the way left`, JSON.stringify(box));
  };
  const blurs = async (view, way) => {
    const id = STORIES[0].id, p = await open(view, id, { way }), heard = [], at = `3b. ${way}, ${view.width} px`; await p.exposeFunction("__heard", (t) => { if (t && heard.at(-1) !== t) heard.push(t); });
    await p.evaluate(() => { const l = document.getElementById("gx-live"); new MutationObserver(() => window.__heard(l.textContent.trim())).observe(l, { childList: true, subtree: true, characterData: true }); });
    chk(await p.getAttribute("#gx-blur", "aria-checked") === "false", `${at}: the option starts off`); await p.click("#gx-blur"); chk(await p.getAttribute("#gx-blur", "aria-checked") === "true", `${at}: and turns on`);
    await begin(p); const L = STORIES[0].lines.map((l) => l[1]), w = (i) => L[i].split(" ");
    for (let i = 0; i < L.length; i++) { const s = w(i); if (i === 1) { await p.keyboard.type(`#${s[0]} `, { delay: 2 }); await p.keyboard.type(`#${s.slice(1).join(" ")}`, { delay: 2 }); } else if (i === 2) { await p.keyboard.type(`${s.slice(0, -1).join(" ")} #${s.at(-1)}`, { delay: 2 }); } else await p.keyboard.type(L[i], { delay: 2 }); }
    await p.waitForTimeout(1500); const seen = () => p.evaluate(() => ({ said: document.querySelector(".gx-ctl__left").textContent, shown: !document.querySelector(".gx-ctl__left").hidden && document.querySelector(".gx-ctl__left").offsetParent !== null, left: window.__ttGame.snapshot().left, soft: [...document.querySelectorAll(".gx-ctl__sheet canvas:not(.gx-ctl__faint)")].map((c, k, all) => (k % 2 ? null : [c, all[k + 1]])).filter((v) => v && v[0].style.visibility === "visible" && Number(v[1].style.opacity) < 1).map((v) => Number(v[1].style.opacity)), whole: !!document.querySelector(".gx-ctl__whole[data-on]"), fix: document.querySelector('[data-ctl="fix"]').textContent }));
    const a = await seen(), want = [w(1)[0], w(1)[1], w(2).at(-1)];
    chk(a.said === "3 words still blurred" && a.shown && a.fix === "Correct 3 words" && a.left.join() === want.join() && a.soft.length === 2 && !a.whole, `${at}: two parts are left soft, and the end says how many words`, JSON.stringify(a));
    chk(heard.some((t) => /The story is told\. 3 words still blurred: /.test(t) && want.every((x) => t.includes(x.replace(/\.$/, "")))), `${at}: a screen reader hears which`, heard.at(-1));
    const tally = () => p.evaluate(() => { const s = window.__ttGame.snapshot(); return [s.typedMs, s.clears.join(), document.getElementById("gx-end").hidden].join("|"); }), t0 = await tally();
    await p.keyboard.press("Enter"); await p.waitForTimeout(200); const now = await p.evaluate(() => document.querySelector(".gx-sbs__now").textContent.trim()); chk(now === L[1], `${at}: a word comes back in its sentence`, now);
    await p.keyboard.type(`x${w(1)[0]}`, { delay: 3 }); await p.waitForTimeout(400); const b = await seen(); chk(b.left.length === 2 && b.soft.includes(0.5), `${at}: one of a line's two words brings its part half clear`, JSON.stringify(b.soft));
    await p.keyboard.type(w(1)[1], { delay: 3 }); await p.waitForTimeout(200); await p.keyboard.type(w(2).at(-1), { delay: 3 }); chk(t0 === await tally(), `${at}: the going back changes neither the time nor the clear lines`); await itself(p, `${at}, put right`);
    await p.keyboard.press("Enter"); await p.waitForFunction(() => !document.getElementById("gx-end").hidden, null, { timeout: 5000 }); const e = await p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); return [getActive().gameStats.comingtolight, document.getElementById("gx-end-stats").textContent]; }); chk(e[0].figures[id].c === L.length - 2 && e[1].includes(`${L.length - 2} of ${L.length}`), `${at}: what is kept is what was typed the first time`, JSON.stringify(e));
    await p.waitForTimeout(1500); await p.click("#gx-again"); await p.waitForFunction(() => window.__ttGame.state === "play" && window.__ttGame.snapshot().ready, null, { timeout: 30000 }); await tell(p, [0]); await p.waitForTimeout(500); await p.click('[data-ctl="see"]'); await itself(p, `${at}, See it clear`);
    chk(!p.errors.length, `${at}: no error`, p.errors.join()); await p.context().close();
  };
  const stays = async () => {
    const p = await last({ width: 1440, height: 900 }, "light", STORIES[0].id, "both"); await p.evaluate(() => { window.dispatchEvent(new Event("blur")); document.getElementById("game-input").blur(); }); await p.waitForTimeout(19000);
    const s = await p.evaluate(() => ({ state: window.__ttGame.state, paused: !document.getElementById("gx-pause-menu").hidden, ends: getComputedStyle(document.getElementById("gx-end")).display !== "none" && !document.getElementById("gx-end").hidden }));
    chk(s.state === "play" && !s.paused && !s.ends, "3. twenty seconds on, with the window left and come back to, the picture still stands and nothing has paused over it", JSON.stringify(s));
    await p.click('[data-ctl="full"]'); const f = await p.evaluate(async () => { const d = document.querySelector(".gx-ctl__full"), i = d.querySelector("img"); await i.decode(); const r = d.getBoundingClientRect(); return { open: d.open, wide: r.width >= innerWidth - 1 && r.height >= innerHeight - 1, img: i.naturalWidth, credit: d.querySelector("p").textContent, link: d.querySelector("a").href }; });
    chk(f.open && f.wide && f.img >= 900 && f.credit.length > 12 && f.link === STORIES[0].page, "5. Full screen shows the picture whole, with its credit and its page", JSON.stringify(f));
    await p.click(".gx-ctl__full button"); await p.waitForTimeout(300); chk(await p.evaluate(() => !document.querySelector(".gx-ctl__full") && window.__ttGame.state === "play" && !!document.querySelector(".gx-ctl__whole[data-on]")), "5. Close comes back to the picture");
    await p.click('[data-ctl="on"]'); await p.waitForFunction(() => !document.getElementById("gx-end").hidden, null, { timeout: 5000 });
    const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, rows: document.getElementById("gx-end-stats").textContent, next: document.getElementById("gx-next").textContent, found: document.querySelectorAll("#ctl-list [data-found]").length, mine: document.getElementById("ctl-found").textContent }));
    chk(e.title === nameOf(STORIES[0].id) && new RegExp(`${STORIES[0].lines.length - 2} of ${STORIES[0].lines.length}`).test(e.rows) && /^Next: /.test(e.next.trim()) && e.found === 1, "6. the end card says how many lines were clear, offers the next, and the list shows this one", JSON.stringify(e));
    const kept = await p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); const g = getActive().gameStats; return [g.comingtolight, g.byMode["comingtolight-picture"]]; });
    chk(kept[0].figures[STORIES[0].id].n === 1 && kept[0].figures[STORIES[0].id].c === STORIES[0].lines.length - 2 && kept[1].rounds === 1, "6. the profile keeps the picture, its clear lines and its best", JSON.stringify(kept));
    chk(!p.errors.length, "no error", p.errors.join()); await p.context().close();
  };
  const enters = async () => {
    const p = await open({ width: 1440, height: 900 }, STORIES[1].id, { reducedMotion: "reduce" }); await begin(p);
    const l0 = STORIES[1].lines[0][1]; await p.keyboard.type(l0.slice(0, -1)); const before = await p.evaluate(() => [...document.querySelectorAll(".gx-ctl__sheet canvas:not(.gx-ctl__faint)")].filter((c) => Number(c.style.opacity) > 0 && c.style.visibility !== "hidden").length); await p.keyboard.type(l0.slice(-1));
    const after = await p.evaluate(() => [...document.querySelectorAll(".gx-ctl__sheet canvas:not(.gx-ctl__faint)")].filter((c) => getComputedStyle(c).opacity === "1" && c.style.visibility !== "hidden").length);
    chk(before === 0 && after === 1, "8. with less motion a part is simply there when its line is done", `${before} ${after}`);
    await tell(p); await p.waitForTimeout(1500); await p.keyboard.press("Enter"); await p.waitForTimeout(700); const s = await p.evaluate(() => [window.__ttGame.state, !document.getElementById("gx-end").hidden]); chk(s[1] && s[0] !== "play" && s[0] !== "count", "5. Enter goes on, and only to the end card", s.join()); await p.context().close();
  };
  const ways = async () => {
    const p = await open({ width: 1440, height: 900 }, STORIES[0].id), first = await p.getAttribute('[data-gx-way="both"]', "aria-pressed"), drawn = await p.evaluate(() => [...document.querySelectorAll("[data-gx-way]")].map((b) => !!b.querySelector("svg") && !b.textContent.trim() && b.getAttribute("aria-label")));
    chk(first === "true" && drawn.join() === "Both together,The darkroom,Part by part", "4. three drawings, each with a name to a screen reader, and both together first", drawn.join());
    const got = {}; for (const w of ["both", "darkroom", "parts"]) { await p.click(`[data-gx-way="${w}"]`); await begin(p); await line(p); await p.waitForTimeout(700); got[w] = await p.evaluate(() => { const f = document.querySelector(".gx-ctl__faint"), on = [...document.querySelectorAll(".gx-ctl__sheet canvas:not(.gx-ctl__faint)")].filter((c) => getComputedStyle(c).opacity === "1"); return { pale: f ? getComputedStyle(f).opacity : "none", on: on.length, whole: !!on[0] && on[0].style.width === "100%" && on[0].style.height === "100%", way: window.__ttGame.snapshot().way }; }); await p.click("#game-pause"); await p.click("#gx-quit"); await p.waitForTimeout(900); await p.click("#gx-change"); }
    chk(got.both.pale === "0.2" && got.darkroom.pale === "none" && got.darkroom.whole && got.parts.pale === "none" && Object.entries(got).every(([k, v]) => v.on === 1 && v.way === k), "4. a pale print with its part, the dark tones of the whole, and a part alone", JSON.stringify(got));
    await p.reload(); await p.waitForFunction(() => !!window.__ttGame); chk(await p.getAttribute('[data-gx-way="parts"]', "aria-pressed") === "true", "4. the way chosen is kept"); await p.context().close();
  };
  const fits = async (view) => {
    const bad = [];
    for (const st of STORIES) {
      const p = await open(view, st.id, { reducedMotion: "reduce" }); await begin(p);
      for (let i = 0; i < st.lines.length; i++) { const r = await p.evaluate(() => { const out = []; for (const s of [".gx-sbs__now", ".gx-sbs__next"]) { const e = document.querySelector(s); if (!e.offsetParent) continue; const b = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 || b.bottom > innerHeight + 0.5 || b.left < 0) out.push(s); } const g = document.getElementById("gx-stage").getBoundingClientRect(); if (g.height < 110) out.push(`the picture has ${Math.round(g.height)} px`); return out; }); if (r.length) bad.push(`${st.id} ${i + 1} ${r.join(" ")}`); await line(p); }
      const r = await p.evaluate(() => { const t = document.querySelector(".gx-ctl__tale").getBoundingClientRect(); return t.bottom > innerHeight + 0.5 || t.left < 0 || t.right > innerWidth + 0.5; }); if (r) bad.push(`${st.id} the end`);
      if (await p.evaluate(() => getComputedStyle(document.querySelector(".gx-hud__pause")).visibility) !== "hidden") bad.push(`${st.id} the pause button at the end`);
      await p.context().close();
    }
    chk(!bad.length, `7. ${view.width} by ${view.height}: every line of every story, and its end, is whole and in view`, bad.slice(0, 6).join(", "));
  };
  /* The games' own rule (check-star-by-star.mjs): two in a second at most,
     where three are safe, and none at two with a fifth of a part near more. */
  const near = (v) => v.most > 2 || (v.most === 2 && v.next > 0.2);
  const flash = async (view, way, id, gap = 55) => {
    const p = await open(view, id, { way }); await begin(p); const cdp = await p.context().newCDPSession(p), frames = []; const z = 8, cw = Math.round(view.width / z), ch = Math.round(view.height / z);
    cdp.on("Page.screencastFrame", (f) => { frames.push([f.metadata.timestamp, f.data]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); }); await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: cw * 3, maxHeight: ch * 3 });
    const s = STORIES.find((x) => x.id === id); for (let i = 0; i < s.lines.length; i++) { if (i % 2) await p.keyboard.type("#"); await p.keyboard.type(s.lines[i][1], { delay: gap }); } await p.waitForTimeout(2500); await cdp.send("Page.stopScreencast");
    const r = await p.evaluate(async ([frames, cw, ch, z, src]) => { const n = (0, eval)(`(${src})`)(cw, ch, z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true }), t0 = frames[0][0]; for (const [t, d] of frames) { const i = new Image(); i.src = `data:image/jpeg;base64,${d}`; await i.decode(); x.drawImage(i, 0, 0, cw, ch); n.see(x.getImageData(0, 0, cw, ch).data, t - t0); } return n.sum(frames.at(-1)[0] - t0); }, [frames, cw, ch, z, counter.toString()]);
    chk(frames.length > 100 && !near(r.light) && !near(r.red), `9. ${way}, ${view.width} px, ${Math.round(12000 / gap)} wpm: ${Math.max(r.light.most, r.red.most)} flashes at most in a second`, JSON.stringify(r)); await p.context().close();
  };
  const daily = async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(); await p.goto(`${B}/today/`); await p.waitForFunction(() => document.getElementById("today-light-name").textContent.length > 2);
    const now = nameOf(storyOfDay(new Date().toISOString().slice(0, 10))), says = await p.textContent("#today-light-name"); await p.click("#today-light"); await p.waitForFunction(() => !!window.__ttGame);
    const s = await p.evaluate(() => [document.querySelector('[data-gx-mode="daily"]').getAttribute("aria-pressed"), document.getElementById("game-start").textContent.trim()]); chk(says === now && s[0] === "true" && s[1] === `Start with ${now}`, "10. Today names the day's picture, and opens it", `${says}; ${s.join()}`); await ctx.close();
  };

  console.log("\nIn a browser");
  /* The list: nineteen and Show all, and the rest, with their own sheet, on a press. */
  const lists = async (view) => {
    const p = await open(view, ""), got = []; p.on("request", (r) => { if (/list-2\.avif/.test(r.url())) got.push(r.url()); });
    const look = () => p.evaluate(() => { const li = [...document.querySelectorAll("#ctl-list li")].filter((e) => e.offsetParent); return { n: li.length, rows: getComputedStyle(document.getElementById("ctl-list")).gridTemplateColumns.split(" ").length, all: !!document.getElementById("ctl-all"), at: document.activeElement.dataset.id || "", right: [...document.querySelectorAll("#ctl-list .ctl__thumb")].every((i) => { const r = i.getBoundingClientRect(); return !r.width || r.right <= innerWidth + 0.5; }) }; });
    await p.locator("#ctl-all").scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const a = await look(), early = got.length; await p.click("#ctl-all"); await p.waitForTimeout(600); const b = await look();
    chk(a.n === 20 && a.all && a.right && !early, `11. ${view.width} px: the list shows nineteen and Show all, and does not fetch the rest`, JSON.stringify([a, early]));
    chk(b.n === STORIES.length && !b.all && b.at === STORIES[19].id && b.right && got.length === 1, `11. ${view.width} px: Show all shows every picture, and goes to the first it brought`, JSON.stringify([b, got.length])); await p.context().close();
  };
  /* The data host, played by the gate: the page is told of it, and it answers
     with the small picture drawn larger, now, later, or not at all. */
  const HOST = "http://127.0.0.1:9", big = async (id) => sharp(resolve(ROOT, `src/assets/img/coming-to-light/${id}.avif`)).resize(1600, 1000).avif({ quality: 40, effort: 1 }).toBuffer();
  const larger = async (view, id, { saves = false, none = "", held = false, way = "both", ...rest } = {}) => {
    const body = await big(id), asked = []; let free, gate = new Promise((ok) => { free = ok; }); if (!held) free();
    const p = await open(view, id, { way, ...rest, before: async (p) => {
      if (saves) await p.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
      await p.route(/\/practice\/coming-to-light\//, async (r) => { const a = await r.fetch(), t = await a.text(); await r.fulfill({ response: a, body: t.replace(/<meta[^>]*gt-data[^>]*>/, `<meta name="gt-data" content="${HOST}">`) }); });
      await p.route(`${HOST}/**`, async (r) => { const u = r.request().url(); if (!u.includes(STORIES.find((s) => s.id === id).pic)) return r.abort(); asked.push(u.match(/-(\w+)\.avif$/)[1]); await gate; return u.includes(none || "nothing") ? r.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" }, body: "" }) : r.fulfill({ contentType: "image/avif", headers: { "access-control-allow-origin": "*" }, body }); });
    } });
    const now = () => p.evaluate(() => { const i = document.querySelector(".gx-ctl__whole"), c = [...document.querySelectorAll(".gx-ctl__sheet canvas")]; return { wide: i.naturalWidth, widest: Math.max(0, ...c.map((e) => e.width)), parts: c.length, told: document.querySelector('meta[name="gt-data"]').content }; });
    return { p, asked, free, now };
  };
  const twoSizes = async () => {
    const id = STORIES[0].id, big = { width: 1440, height: 900 }, until = (p) => p.waitForFunction(() => document.querySelector(".gx-ctl__whole").naturalWidth === 1600, null, { timeout: 15000 }).then(() => true, () => false);
    { const { p, asked, free, now } = await larger(big, id, { held: true }); await begin(p); const a = await now(); await line(p); const s = await snap(p);
      chk(a.told === HOST && a.wide === 960 && s.line === 1 && asked.join() === "sharp", "12. a round begins, and a line is typed, while the large picture is still on its way", JSON.stringify([a, s.line, asked]));
      const seen = () => p.evaluate(() => [...document.querySelectorAll(".gx-ctl__sheet canvas")].map((c) => [c.style.opacity, c.style.visibility, c.style.left, c.style.top].join()).join("|")), was = await seen(); free(); const came = await until(p), b = await now();
      chk(came && b.widest > a.widest && b.parts === a.parts && await seen() === was, "12. when it comes, each part is cut again from it, and shows as much as it did", JSON.stringify([a, b]));
      await tell(p, [2]); await itself(p, "12. the large picture"); chk((await now()).wide === 1600 && !p.errors.length, "12. the end shows the large one", p.errors.join()); await p.context().close(); }
    { const { p, free, now } = await larger(big, id, { held: true, way: "darkroom" }); await begin(p); await tell(p); await p.waitForTimeout(1600); const a = await now(); free(); const came = await until(p); await itself(p, "12. come after the end");
      chk(a.wide === 960 && came && !p.errors.length, "12. a round ends without it, and the end takes it when it comes", JSON.stringify([a, p.errors])); await p.context().close(); }
    { const { p, asked } = await larger(big, id, { none: "-sharp" }); await begin(p); chk(await until(p) && asked.join() === "sharp,wide", "12. where there is no such cut, the library's wide one is taken", asked.join()); await p.context().close(); }
    { const { p, asked, now } = await larger(big, id, { none: "pictures/" }); await begin(p); await tell(p); await p.waitForTimeout(1600); const a = await now(), said = await p.textContent("#gx-live");
      chk(a.wide === 960 && asked.join() === "sharp,wide" && !p.errors.length && !/not|could|error/i.test(said), "12. where there is neither, the small one stands and nothing is said", JSON.stringify([a, asked, said, p.errors])); await p.context().close(); }
    { const { p, free, now } = await larger(big, id, { held: true }); await begin(p);
      await p.evaluate(() => { window.__k = -1e9; window.__near = []; addEventListener("keydown", () => { window.__k = performance.now(); }, true); new MutationObserver((l) => { if (l.some((m) => m.addedNodes.length)) window.__near.push(Math.round(performance.now() - window.__k)); }).observe(document.querySelector(".gx-ctl__sheet"), { childList: true }); });
      for (const [, text] of STORIES[0].lines) { await p.keyboard.type(text, { delay: 60 }); free(); } const came = await until(p), near = await p.evaluate(() => window.__near);
      chk(came && near.length && near.every((n) => n >= 300) && (await now()).wide === 1600, "12. nothing of it is laid within 300 ms of a key, and the end takes it", near.join()); await p.context().close(); }
    for (const [name, view, extra] of [["a phone", { width: 390, height: 844 }, { deviceScaleFactor: 3, isMobile: true, hasTouch: true, screen: { width: 390, height: 844 } }], ["a phone on its side", { width: 844, height: 390 }, { deviceScaleFactor: 3, isMobile: true, hasTouch: true, screen: { width: 844, height: 390 } }], ["a device that asks to save data", big, { saves: true }]]) {
      const { p, asked, now } = await larger(view, id, extra); await begin(p); await tell(p); await p.waitForTimeout(1600); const a = await now(); await p.click('[data-ctl="full"]'); await p.waitForTimeout(500);
      chk(a.told === HOST && a.wide === 960 && !asked.length, `12. ${name} keeps the small one, on the full screen too`, JSON.stringify([a, asked])); await p.context().close();
    }
  };
  const late = async (view, way) => {
    const id = STORIES[0].id; let free; const held = new Promise((ok) => { free = ok; });
    const p = await open(view, id, { way, before: (p) => p.route(new RegExp(`/coming-to-light/${id}\\.avif`), async (r) => { await held; await r.continue(); }) });
    await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play"); await line(p); await line(p, true);
    await p.evaluate(() => { window.__put = []; new MutationObserver((l) => { const n = l.reduce((a, m) => a + [...m.addedNodes].filter((e) => e.tagName === "CANVAS").length, 0); if (n) window.__put.push(n); }).observe(document.querySelector(".gx-ctl__sheet"), { childList: true }); });
    const before = await snap(p); free(); await p.waitForFunction(() => window.__ttGame.snapshot().ready, null, { timeout: 15000 });
    const put = await p.evaluate(() => window.__put), shown = await p.evaluate(() => [...document.querySelectorAll(".gx-ctl__sheet canvas:not(.gx-ctl__faint)")].filter((c) => c.style.opacity === "1" && c.style.visibility === "visible").length);
    chk(!before.ready && before.line === 2 && put.length >= STORIES[0].lines.length && Math.max(...put) <= 2 && shown === 2, `13. ${way}, ${view.width} px: come late, its parts are laid down one at a time, and what is typed shows`, JSON.stringify([before.line, put, shown]));
    await tell(p); await itself(p, `13. ${way}, ${view.width} px, late`); chk(!p.errors.length, `13. ${way}: no error`, p.errors.join()); await p.context().close();
  };
  const id = STORIES.map((s) => s.id), one = (v, c, i, w) => async () => { const p = await last(v, c, i, w); chk(!p.errors.length, `   no error in ${w}`, p.errors.join()); await p.context().close(); };
  const D = { width: 1440, height: 900 }, M = { width: 390, height: 844 };
  const jobs = [twoSizes, () => late(D, "both"), () => late(M, "parts"), () => late(D, "darkroom"), () => lists(D), () => lists(M), stays, enters, ways, daily, () => blurs(D, "both"), () => blurs(M, "darkroom"), one(D, "dark", id[1], "darkroom"), one(D, "light", id[2], "parts"), one(M, "light", id[1], "both"), one(M, "dark", id[2], "darkroom"), one(M, "light", id[0], "parts"), () => fits({ width: 390, height: 460 }), () => fits({ width: 320, height: 640 }), () => fits(D), () => flash(D, "both", id[0]), () => flash(M, "darkroom", id[1]), () => flash(M, "parts", id[2]), () => flash(M, "both", id[6], 240)];
  const wide = Number(process.env.JOBS) || 3; await Promise.all(Array.from({ length: wide }, async () => { for (let j; (j = jobs.shift());) try { await j(); } catch (e) { chk(false, "a part of the gate ran to its end", e.message.split("\n")[0]); } }));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
