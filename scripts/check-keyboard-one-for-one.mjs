/* The keyboard a person builds is the one they type on (the owner, December 23,
   2026: "used one for one (look and act like) it on typing sessions and not a
   dumbed down version"; plans/keyboards.md, "One for one").

   Each build is drawn on the workbench (/keyboard/) and under the typing text
   (/practice/, in the middle of a run), and the two are compared part by part:
   every key's place, size, name and color; the case, the mat, the rest and the
   cable; the artisan key; the wear; the light, the edge light and what is alive;
   how a key goes down; the jobs on the keys and the knob; and the voice. Every
   form, two plain shapes, a board of a person's own, and the three live boards,
   at 390 and 1440 px, in both themes. It holds too that the whole drawing is in
   view with the text, that nothing moves as it comes, and that Calm, Letters
   only, and the site's Typing keyboard do what the guide says.

   The four windows run side by side. Covers keyboards/shown.js,
   keyboards/controls.js, keyboards/tapped.js, keyboards/extras.js,
   viz/live-keyboard.js and engine/virtual-keyboard.js. */
import { chromium } from "./lib/gate-browser.mjs";
import { engineReady } from "./lib/settled.mjs";
import { seedTexts } from "./lib/texts-pages.mjs";
import { aidRests, fingerColorsOf } from "../src/assets/js/keyboards/aids.js";
import { withNewDefaults } from "../src/assets/js/profiles.js";
import { KEYBOARDS } from "../src/assets/js/engine/keyboard-catalog.js";
import { BOARD_FORMS } from "../src/assets/js/viz/board-forms.js";
import { lineFrom } from "../src/assets/js/viz/board-forms.js";

let pass = 0, fail = 0;
const chk = (ok, what, detail = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${what}${ok || !detail ? "" : `\n      ${String(detail).slice(0, 900)}`}`); ok ? pass++ : fail++; };

/* ---- the start of Lights while you type ---- */
const moved = (preferences, preferencesAt) => withNewDefaults({ preferences, preferencesAt }).preferences.keyboardEffects;
chk(moved({ keyboardEffects: "calm" }, {}) === "effects" && moved({ keyboardEffects: "calm" }, { keyboardEffects: "2026-12-20T00:00:00Z" }) === "calm" && moved({ keyboardEffects: "effects" }, {}) === "effects", "every light plays for a person who never chose, and Calm stays for one who chose it");

/* ---- the aids that start on rest on a build with a look of its own ---- */
{
  const who = (settings, preferencesAt = {}, more = {}) => ({ preferences: { keyboardFingerColors: true, keyboardLabels: "fading", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ["board-plain", "keyboard-caps-olive"], settings }] }, ...more }, preferencesAt, depot: { bought: { "keyboard-caps-olive": { at: "2026-11-01T00:00:00Z", price: 50 } } } });
  const plain = { ...who({}), depot: {} }, T = "2026-12-20T00:00:00Z";
  chk(fingerColorsOf(who({})) === "rest" && aidRests(who({}), "keyboardLabels") && fingerColorsOf(plain) === "on" && !aidRests(plain, "keyboardLabels") && aidRests({ ...who({ legend: { size: "large" } }), depot: {} }, "keyboardLabels") && fingerColorsOf(who({}, {}, { plainKeyboard: true })) === "on", "the finger colors and Fading rest on a build with keycaps or legends of its own, and not on the plain keyboard");
  chk(fingerColorsOf(who({}, { keyboardFingerColors: T })) === "on" && !aidRests(who({}, { keyboardLabels: T }), "keyboardLabels") && fingerColorsOf(who({}, {}, { keyboardFingerColors: false })) === "off", "and a person's own choice stands on every build");
}

const BASE = process.env.BASE_URL;
if (!BASE) { console.log("skip  the browser half: set BASE_URL to a served build"); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const K = (...ids) => ids.map((id) => `keyboard-${id}`);
const CAPS = ["olive", "navy", "retro", "white", "bumble", "matcha", "lavender"], CASES = ["walnut", "silver", "graphite", "red", "blue", "acrylic", "walnut"], LIGHTS = ["ripple", "wave", "cycle", "breathing", "zones", "steady", "trail"];
const EXTRAS = [["mat-sand", "rest-leather", "cable-cream"], ["mat-navy", "cable-red"], ["mat-charcoal", "rest-walnut"], ["rest-walnut", "cable-teal"], ["mat-olive"], ["cable-black"], []];
const CASES_OF = [
  ...BOARD_FORMS.map((f, i) => ({ name: f, parts: K(`form-${f}`, `caps-${CAPS[i]}`, `case-${CASES[i]}`, ...(i % 3 ? [`profile-${i % 3 === 1 ? "sculpted" : "round"}`] : []), ...EXTRAS[i], ...(i % 2 ? [] : ["artisan-banana"]), ...(["ripple", "wave", "cycle"].includes(LIGHTS[i]) ? [`lights-${LIGHTS[i]}`] : []), ...(i % 2 ? [`voice-${["deep", "quiet", "typewriter"][(i - 1) / 2]}`] : [])),
    settings: { light: { mode: LIGHTS[i], color: "amber", color2: "blue", brightness: "bright", speed: "fast" }, feel: ["linear", "tactile", "clicky"][i % 3], depth: ["shallow", "normal", "deep"][i % 3], legend: { size: ["small", "medium", "large"][i % 3], position: ["center", "top-left", "front"][i % 3], shifted: i % 2 === 1 }, ...(i % 2 ? { underglow: "green" } : {}) } })),
  { name: "plain", parts: ["board-plain"], settings: {} },
  { name: "alice", parts: ["board-plain", ...K("mat-charcoal", "cable-red", "rest-walnut", "caps-navy")], settings: { form: "alice", light: { mode: "press", color: "violet" } } },
  { name: "own board", parts: ["free-ab12c", ...K("mat-sand", "caps-carbon")], settings: { light: { mode: "steady", color: "green" } }, free: lineFrom("60", "qwerty") },
  ...["daylight", "carriage", "rhythm"].map((a) => ({ name: a, parts: K(`alive-${a}`), settings: {} })),
];
for (const c of CASES_OF) for (const id of c.parts) if (/^keyboard-/.test(id) && !KEYBOARDS.some((k) => k.id === id)) throw new Error(`no part ${id}`);

const browser = await chromium.launch();
const errors = [];
async function windowOf([w, h], theme, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, serviceWorkers: "block", ...(w < 700 ? { isMobile: true, hasTouch: true } : {}), ...extra });
  await ctx.addInitScript(() => { performance.setResourceTimingBufferSize(3000); window.__ls = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* none */ } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${w} ${theme} ${e}`));
  await p.goto(BASE + "/practice/", { waitUntil: "domcontentloaded" });
  return p;
}
const wear = (p, c, prefs = {}) => p.evaluate(async ({ c, prefs }) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((pr) => {
    pr.preferences = { ...(pr.preferences || {}), showVirtualKeyboard: true, mobileKeyboard: "off", keyboardFingerColors: false, keyboardLabels: "lower", keyboardKeys: "numbers", keyboardEffects: "effects", soundTheme: "keyboard", soundVolume: 0.5, keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: c.parts, settings: c.settings }] }, freeBoards: c.free ? { "free-ab12c": c.free } : {}, ...prefs };
    const caps = c.parts.find((x) => /-caps-/.test(x)), board = c.parts.find((x) => /-(form|alive)-/.test(x) || /^free-/.test(x)), profile = c.parts.find((x) => /-profile-/.test(x));
    pr.preferences.capWear = { caps: `${caps || (board ? `of:${board}` : "plain")}|${profile || "low"}`, n: { KeyE: 9000, KeyT: 4000, Space: 20000 } };
    pr.depot = { bought: Object.fromEntries(c.parts.filter((x) => /^keyboard-/.test(x)).map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }])) };
    return pr;
  });
}, { c, prefs });

/* What is drawn, in the drawing's own units, with the F key held down. */
const read = (p) => p.evaluate(async () => {
  const host = document.getElementById("tt-live-keyboard"), svg = document.getElementById("tt-live-keyboard-svg"), css = (e) => getComputedStyle(e);
  const geo = (e) => ["x", "y", "width", "height", "rx", "d", "transform"].map((a) => e.getAttribute(a)).join(",");
  const paint = (e) => { const s = css(e); return `${s.fill} ${s.stroke}`; };
  const keys = [...svg.querySelectorAll(".live-kb__key")].map((g) => {
    const lit = /is-(next|pressed|down)/.test(g.getAttribute("class")), l = g.querySelector(".live-kb__lbl"), t = g.querySelector(".live-kb__shifted"), cap = g.querySelector(".live-kb__cap"), wall = g.querySelector(".live-kb__wall");
    return { id: g.dataset.key, code: g.dataset.code || "", at: geo(g), cap: geo(cap), wall: geo(wall), name: l ? l.dataset.word || l.textContent : "", namedAt: l ? l.getAttribute("x") + l.getAttribute("text-anchor") : "", mark: t ? t.textContent : "", job: (g.querySelector(".live-kb__fnlbl") || {}).textContent || "", shine: [...g.querySelectorAll(".live-kb__shine")].map((s) => geo(s) + s.getAttribute("fill-opacity")).join(), artisan: g.dataset.artisan || "", bump: !!g.querySelector(".live-kb__bump"), color: lit ? "" : `${paint(cap)} ${paint(wall)} ${l ? css(l).fill : ""}` };
  });
  const v = (n) => host.style.getPropertyValue(n), glow = svg.querySelector(".live-kb__lights"), under = [...host.querySelectorAll(".live-kb__under")].map((u) => `${u.className} ${u.style.display} ${u.dataset.alive || ""}${u.dataset.alive ? "" : u.style.background}`).join();
  const down = svg.querySelector('[data-code="KeyF"].is-down .live-kb__cap');
  const mod = (name) => performance.getEntriesByType("resource").map((r) => r.name).find((n) => n.includes(name));
  const [voice, prof, sound] = await Promise.all(["keyboards/voice.js", "js/profiles.js", "engine/sounds.js"].map((n) => (mod(n) ? import(mod(n)) : null)));
  const heard = voice.voiceOf(prof.getActive()), now = sound.getSoundPrefs(), r = svg.getBoundingClientRect(), text = document.getElementById("tt-text");
  return {
    parts: {
      box: svg.getAttribute("viewBox"), keys: keys.map((k) => `${k.id}|${k.code}|${k.at}|${k.cap}|${k.wall}|${k.bump}`), names: keys.map((k) => `${k.id} ${k.name} ${k.namedAt} ${k.mark}`),
      round: [...svg.querySelectorAll(".live-kb__stage > *")].map((e) => `${e.getAttribute("class")} ${geo(e)} ${paint(e)}`), skin: host.dataset.skin || "", profile: host.dataset.profile, legends: host.dataset.legendSize,
      artisan: keys.filter((k) => k.artisan).map((k) => `${k.id} ${k.artisan}`), wear: keys.map((k) => k.shine), jobs: keys.map((k) => k.job),
      light: `${host.dataset.lightSet} ${host.dataset.light} ${glow && glow.style.display !== "none" ? glow.dataset.glow : ""} ${v("--kb-light")} ${v("--kb-glow")}`, under,
      alive: `${host.dataset.alive || ""} ${host.hasAttribute("data-alive-still")} ${!!svg.querySelector(".live-kb__carriage")}`,
      feel: `${host.dataset.feel} ${["--kb-travel", "--kb-down", "--kb-up", "--kb-ease-down", "--kb-ease-up"].map(v).join(" ")} ${down ? css(down).transform : "not down"}`,
      knob: (() => { const k = document.querySelector(".live-kb__knob"); return !!k && css(k).display !== "none" && k.getAttribute("aria-label"); })(),
    },
    colors: keys.map((k) => k.color), ids: keys.map((k) => k.id), heard: [heard.feel, heard.material, heard.tone].join(), now: [now.feel, now.material, now.tone].join(),
    glowing: glow ? [...glow.children].filter((x) => Number(x.style.fillOpacity) > 0.01).length : 0,
    room: { top: r.top, bottom: r.bottom, vh: innerHeight, sw: document.documentElement.scrollWidth, vw: innerWidth, h: r.height, text: text ? text.getBoundingClientRect().bottom : 0 }, ls: window.__ls,
  };
});
const drawn = (p, c) => p.waitForFunction((c) => {
  const h = document.getElementById("tt-live-keyboard"), s = document.getElementById("tt-live-keyboard-svg"), n = performance.getEntriesByType("resource").map((r) => r.name).join();
  return h && s.querySelector(".live-kb__fnlbl") && /voice\.js/.test(n) && (!c.parts.some((x) => /-(caps|case|form|alive)-/.test(x)) || h.dataset.skin) && (!c.parts.some((x) => /-mat-/.test(x)) || h.style.getPropertyValue("--kb-mat")) && (!c.parts.some((x) => /-rest-/.test(x)) || h.style.getPropertyValue("--kb-rest")) && (!c.parts.some((x) => /-cable-/.test(x)) || h.style.getPropertyValue("--kb-cable")) && (!c.parts.some((x) => /artisan/.test(x)) || s.querySelector(".live-kb__artisan")) && (h.dataset.board !== "75" || document.querySelector(".live-kb__knob"));
}, c, { timeout: 12000 }).catch(() => {});
const atRest = (p) => p.waitForFunction(() => !document.getElementById("tt-live-keyboard-svg").getAnimations({ subtree: true }).some((a) => a instanceof CSSTransition && a.playState === "running"), null, { timeout: 4000 }).catch(() => {});
async function pressed(p) {
  await p.keyboard.down("f");
  /* until the key is all the way down, however busy the machine is */
  await p.waitForFunction(() => { const c = document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"].is-down .live-kb__cap'); return c && !/, 0\)$|none/.test(getComputedStyle(c).transform) && !c.getAnimations().some((a) => a.playState === "running"); }, null, { timeout: 5000 }).catch(() => {});
  const r = await read(p);
  await p.keyboard.up("f");
  return r;
}

const SIZES = [[390, 844], [1440, 900]], bad = {}, note = (k, t) => (bad[k] ||= []).push(t);
const compared = new Set(); let count = 0;
await Promise.all(SIZES.flatMap((size) => ["light", "dark"].map(async (theme) => {
  const p = await windowOf(size, theme);
  for (const c of CASES_OF) {
    const at = `${c.name} ${size[0]} ${theme}`;
    await wear(p, c);
    await p.goto(BASE + "/keyboard/"); await drawn(p, c); await atRest(p);
    const benchRest = await read(p);
    await p.focus("#wb-try-input"); await p.keyboard.type("Pa"); await p.waitForTimeout(400);
    const bench = await pressed(p);
    await p.goto(BASE + "/practice/?mode=words&count=50"); await engineReady(p); await drawn(p, c);
    await atRest(p);
    /* The colors are read at rest: a key just let go may still be fading. */
    const rest = await read(p), still = rest.ls;
    await p.click("#tt-stage").catch(() => {});
    await p.keyboard.type(await p.evaluate(() => window.__tt.target.slice(0, 2))); await p.waitForTimeout(400);
    const typing = await pressed(p);
    if (!(await p.evaluate(() => document.body.hasAttribute("data-running")))) note("in a run", at);
    for (const part of Object.keys(bench.parts)) {
      compared.add(part); count++;
      const a = [bench.parts[part]].flat(), b = [typing.parts[part]].flat(), i = a.length === b.length ? a.findIndex((x, n) => x !== b[n]) : -2;
      if (i !== -1) note(part, `${at}: ${i === -2 ? `${a.length} on the workbench, ${b.length} under the text` : `${a[i]} on the workbench, ${b[i]} under the text`}`);
    }
    benchRest.colors.forEach((x, n) => { if (x && rest.colors[n] && x !== rest.colors[n]) note("colors", `${at} ${bench.ids[n]}: ${x} | ${rest.colors[n]}`); });
    if (bench.heard !== typing.now) note("voice", `${at}: ${bench.heard} | ${typing.now}`);
    if (["ripple", "wave", "cycle", "breathing", "zones"].includes(c.settings.light && c.settings.light.mode) && !typing.glowing) note("glow", at);
    const r = typing.room;
    if (r.bottom > r.vh || r.sw > r.vw || r.top < r.text) note("room", `${at} ${JSON.stringify(r)}`);
    if (still >= 0.02) note("moves", `${at} ${still.toFixed(3)}`);
  }
  await p.context().close();
})));
const say = (k, words) => chk(!bad[k], words, (bad[k] || []).slice(0, 6).join("\n      "));
console.log(`\n${count} parts compared, on ${CASES_OF.length} builds, at 2 sizes, in 2 themes`);
const WORDS = { box: "the drawing has the same box", keys: "every key has the same place and size", names: "every key has the same name and marks", round: "the case, the mat, the rest and the cable are the same", skin: "the same skin is on", profile: "the caps have the same profile", legends: "the legends have the same size", artisan: "the artisan key is there", wear: "the caps show the same wear", jobs: "the same jobs are on the keys", light: "the same light plays, in a run too", under: "the same edge light is under the case", alive: "what is alive is alive in a run", feel: "a key goes down as far and as fast", knob: "the knob is there where the workbench has it" };
for (const k of compared) say(k, WORDS[k]);
say("colors", "every cap, base and name has the same color");
say("voice", "Your keyboard sounds in a run as it does on the workbench");
say("glow", "a light that glows is seen in a run");
say("in a run", "each was read in the middle of a run");
say("room", "the text and the whole drawing are in view together, and nothing scrolls sideways");
say("moves", "nothing moves as the keyboard comes");

/* ---- the choices that quiet it, and the Typing keyboard ---- */
await Promise.all([
  (async () => {
    const p = await windowOf([1440, 900], "light"), c = CASES_OF[0];
    await wear(p, c, { keyboardEffects: "calm" });
    await p.goto(BASE + "/practice/?mode=words&count=50"); await engineReady(p); await drawn(p, c); await p.click("#tt-stage").catch(() => {});
    const mode = () => p.evaluate(() => document.getElementById("tt-live-keyboard").dataset.light), a = await mode();
    await p.keyboard.type(await p.evaluate(() => window.__tt.target.slice(0, 3))); await p.waitForTimeout(150);
    chk(a === "ripple" && (await mode()) === "steady", "with Calm chosen, Ripple rests on Steady during a run", `${a} ${await mode()}`);
    await wear(p, CASES_OF.find((x) => x.name === "plain"), { keyboardKeys: "letters" });
    await p.goto(BASE + "/practice/"); await engineReady(p);
    chk(await p.evaluate(() => !!document.querySelector('#tt-live-keyboard-svg [data-code="Digit1"]')), "a build keeps its number row where Letters only was chosen");
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { delete pr.preferences.keyboard; return pr; }); });
    await p.goto(BASE + "/practice/"); await engineReady(p);
    chk(await p.evaluate(() => !document.querySelector('#tt-live-keyboard-svg [data-code="Digit1"]')), "and with no build made, Letters only draws the letters");
    /* The drawn Fn key opens the jobs, before a run and not in one. */
    await wear(p, c); await p.goto(BASE + "/practice/?mode=words&count=50"); await engineReady(p); await drawn(p, c); await p.click("#tt-stage").catch(() => {});
    const hold = async () => { const b = await p.locator("#tt-live-keyboard-svg .live-kb__fn").boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); const on = await p.evaluate(() => [document.getElementById("tt-live-keyboard").dataset.fn || "", document.activeElement.id]); await p.mouse.up(); return on; };
    const before = await hold(); await p.keyboard.type(await p.evaluate(() => window.__tt.target.slice(0, 3))); const during = await hold();
    chk(before[0] === "on" && before[1] === "tt-input" && during[0] === "" && during[1] === "tt-input", "the drawn Fn key shows the jobs before a run and not in one, and the text keeps the focus", JSON.stringify([before, during]));
    await p.context().close();
  })(),
  /* Settings tells the truth, and a choice there lies over the build at once; a lesson marks the caps. */
  (async () => {
    const p = await windowOf([1440, 900], "dark"), c = { parts: K("form-75", "caps-olive", "case-walnut"), settings: {} };
    await wear(p, c, { keyboardFingerColors: true, keyboardLabels: "fading" });
    const see = () => p.evaluate(() => { const h = document.documentElement, g = document.querySelector('#tt-live-keyboard-svg [data-code="KeyA"]'); return { colors: h.hasAttribute("data-finger-colors"), marks: document.querySelectorAll("#tt-live-keyboard-svg .live-kb__mark").length, cap: getComputedStyle(g.querySelector(".live-kb__cap")).fill, labels: document.getElementById("tt-live-keyboard").dataset.labels }; });
    /* A text of two parts, set here: A is the next key in one and not in the other. */
    await seedTexts(p, [{ id: "c_next", title: "Two parts", chapters: [{ title: "Full text", paragraphs: ["ask for a small lamp", "the lamp is small"] }] }]);
    const part = async (n) => { await p.goto(`${BASE}/practice/?mode=custom&custom=c_next&seg=${n}`); await engineReady(p); await drawn(p, c); await atRest(p); };
    await part(1); const rest = await see();
    await p.goto(BASE + "/practice/?lesson=1"); await engineReady(p); await drawn(p, c); await atRest(p); const lesson = await see();
    chk(!rest.colors && !rest.marks && rest.labels === "lower" && lesson.marks > 40 && !lesson.colors && lesson.cap === rest.cap, "a build keeps its colors and names in a test, and a lesson marks each finger's color at the foot of the cap", JSON.stringify([rest, lesson]));
    await p.goto(BASE + "/settings/keyboard/"); await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
    const said = () => p.evaluate(() => ["keyboardFingerColors", "keyboardLabels"].map((k) => { const e = document.getElementById(`pref-${k}`), l = document.getElementById(`pref-${k}-rests`); return [e.type === "checkbox" ? e.checked : e.value, !!l && l.getClientRects().length > 0 && e.getAttribute("aria-describedby") === l.id]; }));
    const a = await said();
    await p.evaluate(() => document.getElementById("pref-keyboardFingerColors").click()); await p.selectOption("#pref-keyboardLabels", "fading"); await p.waitForTimeout(300);
    const b = await said();
    await part(1); const on = await see();
    chk(JSON.stringify(a) === '[[false,true],["lower",true]]' && JSON.stringify(b) === '[[true,false],["fading",false]]' && on.colors && on.labels === "fading" && on.cap !== rest.cap, "Settings shows each at rest and says why, and turning it on there lays it over the build", JSON.stringify([a, b, rest, on]));
    /* The next key: its finger's color, as on any other key, with a ring that
       stands at 3:1 or more from it, on the plain keyboard and on builds light,
       dark, and of ink and paper. */
    const nextKey = () => p.evaluate(() => {
      const g = document.querySelector('#tt-live-keyboard-svg [data-code="KeyA"]'), s = getComputedStyle(g.querySelector(".live-kb__cap")), x = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      const lum = (c) => { x.fillStyle = c; x.fillRect(0, 0, 1, 1); const [r, v, b] = [...x.getImageData(0, 0, 1, 1).data].map((n) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * v + 0.0722 * b; };
      const [hi, lo] = [lum(s.fill), lum(s.stroke)].sort((m, n) => n - m);
      return { next: g.classList.contains("is-next"), cap: s.fill, ring: (hi + 0.05) / (lo + 0.05), wide: parseFloat(s.strokeWidth) };
    });
    const bad = [], looks = [["olive", K("form-75", "caps-olive", "case-walnut")], ["ink and paper", K("form-60")], ["navy", K("caps-navy", "case-silver")], ["carbon", K("caps-carbon", "case-graphite")], ["white", K("caps-white", "case-red")], ["plain", ["board-plain"]]];
    for (const theme of ["dark", "light"]) for (const [name, parts] of looks) {
      await p.emulateMedia({ colorScheme: theme }); c.parts = parts; await wear(p, c, { keyboardFingerColors: true });
      await part(1); const other = await nextKey(); await part(0); const next = await nextKey();
      if (other.next || !next.next || next.cap !== other.cap || next.ring < 3 || next.wide < 2) bad.push([theme, name, other, next]);
    }
    chk(!bad.length, "with the finger colors on, the next key keeps its finger's color on every keyboard, in a ring at 3:1 or more", JSON.stringify(bad));
    await p.context().close();
  })(),
  (async () => {
    const p = await windowOf([390, 844], "light");
    const at = async (c, prefs) => { await wear(p, c, { mobileKeyboard: true, ...prefs }); await p.goto(BASE + "/practice/?mode=words&count=50"); await engineReady(p); await p.waitForFunction(() => { const k = document.getElementById("tt-vkbd"); return k && k.dataset.feel; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500); };
    const look = () => p.evaluate(() => { const k = document.getElementById("tt-vkbd"), b = k.querySelector('[data-code="KeyF"]'), cap = b.firstElementChild, s = getComputedStyle(cap), r = b.getBoundingClientRect(); return { skin: k.dataset.skin || "", cap: s.backgroundColor, ink: s.color, ground: getComputedStyle(k).backgroundColor, light: k.dataset.light, glow: !!k.querySelector(".vkbd__glow .live-kb__lights"), size: s.fontSize, w: r.width, h: r.height, moved: s.transform }; });
    await at(CASES_OF.find((x) => x.name === "plain")); const plain = await look();
    const c = { parts: K("form-60", "caps-olive", "case-walnut", "lights-ripple"), settings: { feel: "clicky", legend: { size: "large" }, light: { mode: "ripple", color: "amber", brightness: "bright" } } };
    await at(c); const worn = await look();
    chk(!plain.skin && worn.skin && worn.cap !== plain.cap && worn.ground !== plain.ground && worn.light === "ripple" && parseFloat(worn.size) > parseFloat(plain.size), "the Typing keyboard wears the build's keycaps, case, legends, and light", JSON.stringify([plain, worn]));
    chk(plain.w === worn.w && plain.h === worn.h, "and its keys keep their size", JSON.stringify([plain, worn]));
    const ch = await p.evaluate(() => window.__tt.target[0]), key = p.locator(`#tt-vkbd [data-k="${ch}"]`), box = await key.boundingBox();
    await p.evaluate(() => { window.__up = 0; document.addEventListener("keyup", () => window.__up++, true); });
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down();
    await p.waitForFunction(() => { const c = document.querySelector("#tt-vkbd .is-down .vkbd__cap"); return c && !c.getAnimations().some((a) => a.playState === "running") && [...document.querySelectorAll("#tt-vkbd .live-kb__glow")].some((x) => Number(x.style.fillOpacity) > 0.01); }, null, { timeout: 5000 }).catch(() => {});
    const down = await key.evaluate((b) => ({ moved: getComputedStyle(b.firstElementChild).transform, glow: [...document.querySelectorAll("#tt-vkbd .live-kb__glow")].filter((x) => Number(x.style.fillOpacity) > 0.01).length }));
    await p.mouse.up();
    const after = await p.evaluate(() => ({ cursor: window.__tt.cursor, up: window.__up }));
    chk(/, [1-3](\.\d+)?\)$/.test(down.moved) && down.glow > 0, "a tapped key goes down and its ripple spreads", JSON.stringify(down));
    chk(after.cursor === 1 && after.up === 1, "and it types once, and is heard as it comes up", JSON.stringify(after));
    await p.context().close();
  })(),
]);
chk(!errors.length, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
