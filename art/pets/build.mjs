/* The Pets board: writes every pet drawing as its own SVG, runs the
   checks (art/check.mjs runPetChecks) and writes the board,
   art/pets/board.html (self-contained) and art/pets/board.png.

     node art/pets/build.mjs           files, checks, board and PNG
     node art/pets/build.mjs --no-png  files, checks and board

   Files (art/pets/files/), each following the viewer's theme and still
   when the device asks for less motion:
     pets/<id>.svg, pets/<id>-32.svg   each pet alone, large and at 32 px
     things/<kind>-<id>.svg            beds, homes, bowls, toys, houses
     homes/<id>.svg                    each pet in its first home
     rooms/<id>.svg                    the room with the pet in its place */

import { writeFileSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as K from "../quarters/kit.mjs";
import { roomBody } from "../quarters/room.mjs";
import { outlineAll } from "./outline.mjs";
import { ITEMS, PRICE, GRADE, SEASONS } from "../quarters/items.mjs";
import { PETS, CATALOG, pet, zzz, sparks, hello } from "./animals.mjs";
import { BEDS, HOMES, BOWLS, TOYS, HOUSES, SOLIDS, PRINTS, HOME_OF, LETTERING, homeOf, fabricVars, collarVars, varsStyle, printDefs, nameText } from "./homes.mjs";
import { atHome, alone, corner, seatOf, NAMES } from "./compose.mjs";
import { runPetChecks } from "../check.mjs";
import { picture } from "../phase0/picture.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
await K.loadMark();

/* ---- motion: short CSS loops on the classes the drawings carry ------ */
export const PET_MOTION = [
  ".wag{animation:p-wag .45s ease-in-out infinite alternate}@keyframes p-wag{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}",
  ".wag-slow{animation:p-wag2 3s ease-in-out infinite alternate}@keyframes p-wag2{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}",
  ".breathe{animation:p-br 3.2s ease-in-out infinite}@keyframes p-br{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.035)}}",
  ".tilt{animation:p-tilt 7s ease-in-out infinite}@keyframes p-tilt{0%,60%,100%{transform:rotate(0)}70%,85%{transform:rotate(-7deg)}}",
  ".tilt-wide{animation:p-tw 8s ease-in-out infinite}@keyframes p-tw{0%,55%,100%{transform:rotate(0)}65%,80%{transform:rotate(-16deg)}}",
  ".blink,.blink-slow{animation:p-blink 5s infinite}.blink-slow{animation-duration:7.4s}@keyframes p-blink{0%,93%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}",
  ".flick{animation:p-flick 3.4s ease-in-out infinite}@keyframes p-flick{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(8deg)}90%{transform:rotate(-3deg)}}",
  ".swish{animation:p-swish 2.8s ease-in-out infinite alternate}@keyframes p-swish{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}",
  ".curl{animation:p-curl 3.6s ease-in-out infinite alternate}@keyframes p-curl{from{transform:rotate(-6deg)}to{transform:rotate(8deg)}}",
  ".bob{animation:p-bob 1.3s ease-in-out infinite}@keyframes p-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-.9px)}}",
  ".poke{animation:p-poke 6s ease-in-out infinite}@keyframes p-poke{0%,100%{transform:translateX(0)}40%,60%{transform:translateX(-2.4px)}}",
  ".zz{animation:p-zz 2.6s ease-in-out infinite}@keyframes p-zz{0%,100%{transform:translate(0,0)}50%{transform:translate(.8px,-1.4px)}}",
  ".spark{animation:p-spark 1.2s ease-in-out infinite}@keyframes p-spark{0%,100%{transform:scale(.8)}50%{transform:scale(1.15)}}",
  ".pop{animation:p-pop 1.6s ease-in-out infinite}@keyframes p-pop{0%,100%{transform:scale(.92)}50%{transform:scale(1.08)}}",
  ".swim{animation:p-swim 7s ease-in-out infinite}@keyframes p-swim{0%,100%{transform:translateX(0) scaleX(1)}46%{transform:translateX(12px) scaleX(1)}50%{transform:translateX(12px) scaleX(-1)}96%{transform:translateX(0) scaleX(-1)}}",
  ".swim2{animation:p-swim2 9s ease-in-out -3s infinite}@keyframes p-swim2{0%,100%{transform:translateX(0) scaleX(1)}46%{transform:translateX(-14px) scaleX(1)}50%{transform:translateX(-14px) scaleX(-1)}96%{transform:translateX(0) scaleX(-1)}}",
  ".bubbles{animation:p-bub 3s linear infinite}@keyframes p-bub{from{transform:translateY(2px)}to{transform:translateY(-3px)}}",
  ".swing{animation:p-swing 3s ease-in-out infinite alternate}@keyframes p-swing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}",
  ".sway{animation:q-sway 2.4s ease-in-out infinite alternate}@keyframes q-sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}",
];
const petMotionFor = (body) => PET_MOTION.filter((r) => [...r.matchAll(/\.([a-z][\w-]*)[{,]/g)].some((m) => body.includes(`class="${m[1]}"`))).join("");
/* The bat's two poses follow the theme: in a file, the viewer's; on the
   board, the panel's. */
const BAT_FILE = ".bat-night{display:none}@media (prefers-color-scheme:dark){.bat-day{display:none}.bat-night{display:inline}}";
const BAT_BOARD = ".ql .bat-night,.qd .bat-day{display:none}";

/* ---- the keyline, for a thing shown alone (kit.mjs keyed), with the
   name's lettering kept out of it ------------------------------------- */
function keyedP(body, kw = 2.4) {
  const shadows = [];
  body = body.replace(/<path data-shadow="1"[^>]*\/>/g, (m) => { shadows.push(m); return ""; });
  // each ink group gets an id; in the keyline it is one <use> of itself,
  // stroked in ink, so an animal's keyline costs a line, not a copy (an
  // ink form keylined in ink is the same form, a little wider)
  body = body.replace(/<g data-part="ink"(?! id=)/g, () => `<g data-part="ink" id="${K.uid("k")}"`);
  let copy = K.keyCopy(body, kw).replace(/<text\b[\s\S]*?<\/text>/g, "").replace(/<g class="bubbles">[\s\S]*?<\/g>/g, "");
  copy = dropClipped(useInk(copy));
  return shadows.join("") + `<g data-part="ink" fill="${K.INK}" stroke="${K.INK}" stroke-width="${kw}" stroke-linejoin="round" stroke-linecap="round">${copy}</g>` + body;
}
/* What is drawn inside a shape (inside(): water in a tank, a coat's
   spots, the weave of a basket) lies within a form the keyline already
   has, so it leaves the keyline. */
function dropClipped(s) {
  let out = "", i = 0;
  const open = /<g clip-path="url\(#[^"]+\)">/g;
  for (let m; (m = open.exec(s)); ) {
    let depth = 1, j = m.index + m[0].length; const re = /<(\/?)g\b[^>]*?(\/?)>/g; re.lastIndex = j; let t;
    while (depth && (t = re.exec(s))) depth += t[1] ? -1 : t[2] ? 0 : 1;
    const end = t ? t.index + t[0].length : s.length;
    out += s.slice(i, m.index); i = end; open.lastIndex = end;
  }
  return out + s.slice(i);
}
/* Every ink group (with its id) in a keyline copy becomes a <use> of it. */
function useInk(s) {
  let out = "", i = 0;
  const open = /<g data-part="ink" id="([^"]+)"[^>]*>/g;
  for (let m; (m = open.exec(s)); ) {
    let depth = 1, j = m.index + m[0].length; const re = /<(\/?)g\b[^>]*?(\/?)>/g; re.lastIndex = j; let t;
    while (depth && (t = re.exec(s))) depth += t[1] ? -1 : t[2] ? 0 : 1;
    const end = t ? t.index + t[0].length : s.length;
    out += s.slice(i, m.index) + `<use href="#${m[1]}"/>`; i = end; open.lastIndex = end;
  }
  return out + s.slice(i);
}

/* ---- the files ------------------------------------------------------ */
const FILE_VARS = { ...fabricVars("teal"), ...collarVars("red") };
/* Written short, as quarters' build does (art/quarters/build.mjs, which
   is a script and so is not imported): each material's fill a class. */
function compactFills(text, pre = "") {
  const map = new Map();
  text = text.replace(/<(path|use|g)\b([^>]*)>/g, (m, tag, a) => {
    if (/ class="/.test(a)) return m;
    const cls = [];
    a = a.replace(/ (fill|stroke)="(var\(--vb-[^"]*\))"/g, (mm, prop, v) => { const k = prop + v; if (!map.has(k)) map.set(k, pre + (prop === "fill" ? "" : "s") + short(map.size)); cls.push(map.get(k)); return ""; });
    return cls.length ? `<${tag} class="${cls.join(" ")}"${a}>` : m;
  });
  return { text, css: [...map].map(([k, c]) => `.${c}{${k.startsWith("fill") ? "fill" : "stroke"}:${k.replace(/^(fill|stroke)/, "")}}`).join("") };
}
const short = (n) => { let s = ""; n++; while (n > 0) { n--; s = "abcdefghijklmnopqrstuvwxyz"[n % 26] + s; n = Math.floor(n / 26); } return s; };
function compactIds(text) {
  const ids = [...text.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]).filter((id) => !id.startsWith("pf-")), map = new Map(ids.map((id, i) => [id, "_" + short(i)]));
  return text.replace(/( id="|href="#|url\(#)([^")]+)/g, (m, p, id) => (map.has(id) ? p + map.get(id) : m));
}
const shortNums = (t) => t.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/(^|[^\d.])0\.(\d)/g, "$1.$2")}"`);
function svgFile(vb, w, h, label, body, vars = FILE_VARS) {
  const prints = [...new Set([...body.matchAll(/url\(#pf-([a-z]+)\)/g)].map((m) => m[1]).concat(Object.values(vars).map((v) => (String(v).match(/pf-([a-z]+)/) || [])[1]).filter(Boolean)))];
  // the lettering as outlines, so the file reads the same everywhere
  body = outlineAll(body);
  const { text, css } = compactFills(shortNums(compactIds(body)), "_");
  const motion = petMotionFor(body);
  const used = Object.fromEntries(Object.entries(vars).filter(([k]) => body.includes(`var(${k})`)));
  const style = K.fileStyle(body, motion).replace("<style>svg{", `<style>svg{${Object.keys(used).length ? varsStyle(used) + ";" : ""}`).replace("</style>", (body.includes("bat-day") ? BAT_FILE : "") + css + "</style>");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}"><title>${label}</title>${style}${prints.length ? `<defs>${printDefs(prints)}</defs>` : ""}${text}</svg>`;
}
const OUT = join(HERE, "files");
rmSync(OUT, { recursive: true, force: true });
const files = [];
const out = (rel, text, kind) => { const p = join(OUT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); files.push({ rel, kind, bytes: Buffer.byteLength(text) }); };
const IDS = CATALOG.map((c) => c.id);
const NAME = { name: "Banjo", initial: "B", lettering: "plain", band: "teal" };
for (const id of IDS) {
  K.idSpace(`p${files.length}_`); out(`pets/${id}.svg`, svgFile("0 0 48 48", 96, 96, PETS[id].name, keyedP(alone(id, { ...NAME }))), "item");
  K.idSpace(`p${files.length}_`); out(`pets/${id}-32.svg`, svgFile("0 0 48 48", 32, 32, `${PETS[id].name}, at 32 px`, keyedP(alone(id, { ...NAME, small: true }), 3)), "item");
  K.idSpace(`h${files.length}_`); out(`homes/${id}.svg`, svgFile("0 0 48 48", 96, 96, `${PETS[id].name} at home`, keyedP(atHome(id, { ...NAME }))), "home");
}
const thingBody = (kind, id) => {
  if (kind === "bed") return BEDS[id].back({}) + BEDS[id].front({ ...NAME });
  if (kind === "home") return id === "tank" ? HOMES.tank.back({}) + HOMES.tank.front({ ...NAME }) : HOMES[id].back({}) + HOMES[id].front({ ...NAME });
  if (kind === "bowl") return BOWLS[id].draw();
  if (kind === "toy") return TOYS[id].draw();
  return HOUSES[id].draw({ ...NAME });
};
const THINGS = [...Object.keys(BEDS).map((i) => ["bed", i]), ...Object.keys(HOMES).filter((i) => !HOMES[i].inRoomOnly).map((i) => ["home", i]), ...Object.keys(BOWLS).map((i) => ["bowl", i]), ...Object.keys(TOYS).map((i) => ["toy", i]), ...Object.keys(HOUSES).map((i) => ["house", i])];
const thingName = (k, i) => (k === "bed" ? BEDS : k === "home" ? HOMES : k === "bowl" ? BOWLS : k === "toy" ? TOYS : HOUSES)[i].name;
for (const [k, i] of THINGS) { K.idSpace(`t${files.length}_`); out(`things/${k}-${i}.svg`, svgFile("0 0 48 48", 96, 96, thingName(k, i), keyedP(thingBody(k, i))), "item"); }

/* The room with the pet in its place (room.mjs PET_SLOTS): the floor
   pets in the pet's place, the owl on the high place above the window
   and the bat under it, the tank on the desk, the gecko on the wall
   under the window, the monkey's hammock across the top. */
const FULL = { places: { window: "win-curtains", wall: "wall-clock", desk: "desk-mug", floor: "floor-palm", light: "light-lantern", shelf: "shelf-brass", library: "lib-globe" }, band: "teal" };
/* Which of the pets' places (room.mjs PET_SLOTS) each home goes to. */
const SLOT_OF = { tank: "desk", box: "under", hammock: "top", cork: "wall", books: "high" };
export function roomWith(id, o = {}) {
  const home = o.home || HOME_OF[id][0], places = { ...FULL.places };
  if (home === "tank") delete places.desk;
  // on the high place the owl keeps one of its books (the headroom holds one)
  const h = home === "books" ? "book" : home;
  return roomBody({ ...FULL, places, w: o.w, pet: { slot: SLOT_OF[home] || "floor", body: atHome(id, { ...NAME, ...o, home: h }) } });
}
for (const id of IDS) { K.idSpace(`r${files.length}_`); out(`rooms/${id}.svg`, svgFile("0 0 400 250", 800, 500, `The room with the ${PETS[id].name.toLowerCase()}`, roomWith(id)), "room"); }

/* ---- the checks ----------------------------------------------------- */
const checks = await runPetChecks(OUT, files);
const byRel = Object.fromEntries(checks.files.map((c) => [c.rel, c]));
const checkLine = (rel) => { const c = byRel[rel]; if (!c) return ""; return `<p class="chk ${c.pass ? "ok" : "no"}">${(c.bytes / 1024).toFixed(1)} KB of ${c.budget / 1024}${c.edge != null ? ` · edge ${c.edge.toFixed(1)}:1` : ""} · points ${c.pts.pass ? "clean" : "fix"}${c.ink ? " · ink " + (c.ink.pass ? "pure" : "gray") : ""}${c.pass ? "" : " · " + c.why.join(", ")}</p>`; };

/* ---- the board ------------------------------------------------------ */
K.idSpace("b");
const isvg = (body, vb = "0 0 48 48", w = 96, cls = "", style = "") => `<svg viewBox="${vb}" width="${w}"${cls ? ` class="${cls}"` : ""}${style ? ` style="${style}"` : ""} aria-hidden="true">${body}</svg>`;
const pair = (fn, cls = "pair") => `<div class="${cls}"><div class="ql th"><span class="tag">Light</span>${fn("light")}</div><div class="qd th"><span class="tag">Dark</span>${fn("dark")}</div></div>`;
const gradeOf = (c) => (c.grade === "revolutionary" ? `Revolutionary. ${c.how}, never sold` : `${GRADE[c.grade]}, ${PRICE[c.grade]} GuerillaCoin`);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const DEF_STYLE = varsStyle({ ...fabricVars("teal"), ...collarVars("red") });

function petCard(c) {
  const p = PETS[c.id], home = HOME_OF[c.id][0];
  const big = () => isvg(keyedP(alone(c.id, { ...NAME })), "0 0 48 48", 168);
  const room = () => isvg(keyedP(atHome(c.id, { ...NAME })), "0 0 48 48", 96);
  const small = () => K.atTier(1, () => isvg(keyedP(alone(c.id, { ...NAME, small: true }), 3), "0 0 48 48", 32));
  const coats = (th) => p.coats.map(([cid, cn]) => `<figure>${isvg(keyedP(alone(c.id, { ...NAME, coat: cid })), "0 0 48 48", 64)}<figcaption>${cn}</figcaption></figure>`).join("");
  const sizes = (th) => `<div class="sizes">${big()}<div class="col"><div>${room()}<span>At home, room size</span></div><div>${small()}<span>32 px</span></div></div></div><div class="coats">${coats(th)}</div>`;
  return `<article class="pet" id="pet-${c.id}" style="${DEF_STYLE}"><header><h3>${p.name}</h3><p class="grade g-${c.grade}">${gradeOf(c)}</p></header><p class="line">${c.line}</p><p class="mut">Lives: ${c.lives}. Home: ${homeOf(home).name.toLowerCase()}. Coats, all in ink and paper: ${p.coats.map((x) => x[1].toLowerCase()).join(", ")}.</p>`
    + pair(sizes) + `<div class="chks">${checkLine(`pets/${c.id}.svg`)}${checkLine(`pets/${c.id}-32.svg`)}${checkLine(`homes/${c.id}.svg`)}</div></article>`;
}

/* The beds and the cloth. */
const bedCard = (id) => {
  const b = BEDS[id];
  const pets = ["dog", "cat", "pup", "panther", "tortoise", "dog"];
  const i = Object.keys(BEDS).indexOf(id), fab = ["teal", "woodland", "gold", "ticking", "red", "pink"][i];
  const body = () => keyedP(atHome(pets[i], { ...NAME, home: id, state: i % 2 ? "asleep" : "awake" }));
  const empty = () => keyedP(b.back({}) + b.front({ ...NAME }));
  const st = varsStyle({ ...fabricVars(fab), ...collarVars("blue") });
  const how = b.season ? `${GRADE[b.grade]}, ${PRICE[b.grade]} GuerillaCoin, sold ${SEASONS[b.season][1]}; then yours for good` : `${GRADE[b.grade]}, ${PRICE[b.grade]} GuerillaCoin`;
  return `<figure class="card" style="${st}"><div class="sw"><div class="ql th">${isvg(empty(), "0 0 48 48", 120)}${isvg(body(), "0 0 48 48", 120)}<div class="sm">${K.atTier(1, () => isvg(keyedP(b.back({}) + b.front({})), "0 0 48 48", 32))}</div></div><div class="qd th">${isvg(empty(), "0 0 48 48", 120)}${isvg(body(), "0 0 48 48", 120)}<div class="sm">${K.atTier(1, () => isvg(keyedP(b.back({}) + b.front({})), "0 0 48 48", 32))}</div></div></div><figcaption><b>${b.name}</b><span>${how}. In ${fab === "woodland" || fab === "ticking" ? PRINTS[fab].name.toLowerCase() : SOLIDS.find((s) => s[0] === fab)[1].toLowerCase()}.</span>${checkLine(`things/bed-${id}.svg`)}</figcaption></figure>`;
};
const swatch = (fid, name, th) => `<figure class="swatch" style="${varsStyle({ ...fabricVars(fid), ...collarVars("teal") })}">${isvg(keyedP(BEDS.cushion.back({}) + BEDS.cushion.front({ name: "Kiwi", lettering: "plain" })), "0 26 48 22", 92)}<figcaption>${name}</figcaption></figure>`;

const thingCard = (k, id, note = "", fab = "teal") => {
  const body = () => keyedP(thingBody(k, id));
  const T = (k === "bowl" ? BOWLS : k === "toy" ? TOYS : k === "house" ? HOUSES : HOMES)[id];
  return `<figure class="card" style="${varsStyle({ ...fabricVars(fab), ...collarVars("red") })}"><div class="sw"><div class="ql th">${isvg(body(), "0 0 48 48", 96)}<div class="sm">${K.atTier(1, () => isvg(body(), "0 0 48 48", 32))}</div></div><div class="qd th">${isvg(body(), "0 0 48 48", 96)}<div class="sm">${K.atTier(1, () => isvg(body(), "0 0 48 48", 32))}</div></div></div><figcaption><b>${T.name}</b><span>${GRADE[T.grade]}, ${PRICE[T.grade]} GuerillaCoin${note ? `. ${note}` : ""}</span>${checkLine(`things/${k}-${id}.svg`)}</figcaption></figure>`;
};

/* Motion: each loop moving, and its still. */
const MOTIONS = [
  ["The dog wags and tilts its head", "a 0.45 second wag; a head tilt every 7 seconds; a blink every 5", () => atHome("dog", { ...NAME })],
  ["The cat breathes and flicks its tail", "a breath every 3.2 seconds; a flick every 3.4", () => atHome("cat", { ...NAME, home: "basket" })],
  ["The parrot bobs on its perch", "a 1.3 second bob", () => atHome("parrot", { ...NAME })],
  ["The tortoise pokes its head out", "a 6 second loop, slow and steady", () => atHome("tortoise", { ...NAME })],
  ["The gecko curls its tail", "a 3.6 second loop", () => atHome("gecko", { ...NAME })],
  ["The monkey swishes its tail", "a 2.8 second loop", () => atHome("monkey", { ...NAME })],
  ["The bat sways under its box", "a 2.4 second sway, by day asleep, by night awake", () => atHome("bat", { ...NAME })],
  ["The fish swim", "7 and 9 second laps, turning at each end", () => atHome("fish", { ...NAME })],
  ["The owl turns its head", "a slow tilt every 8 seconds, a slow blink", () => atHome("owl", { ...NAME })],
  ["A nap", "the z's drift up and back, every 2.6 seconds", () => atHome("cat", { ...NAME, home: "cushion", state: "asleep" })],
];
const motionRow = ([name, time, fn]) => { const b = fn(); return `<figure class="mo" style="${DEF_STYLE}"><div class="sw4"><div class="ql th">${isvg(b, "0 0 48 48", 120)}<span class="tag">Moving</span></div><div class="ql th still">${isvg(b, "0 0 48 48", 120)}<span class="tag">Still</span></div><div class="qd th">${isvg(b, "0 0 48 48", 120)}<span class="tag">Moving</span></div><div class="qd th still">${isvg(b, "0 0 48 48", 120)}<span class="tag">Still</span></div></div><figcaption><b>${name}</b><span>${time[0].toUpperCase() + time.slice(1)}. Still: the drawing as it stands.</span></figcaption></figure>`; };

/* Reactions. */
const STATES = [["awake", "Awake", "When you visit"], ["perk", "Perks up", "A new personal best: it sits up and two sparks go off"], ["asleep", "Naps", "After ten minutes without typing it curls up"], ["back", "Happy to see you", "The first visit after a week or more away"]];
const reactRow = (id, home) => `<div class="react" style="${DEF_STYLE}">${STATES.map(([st, n]) => `<figure>${pair(() => isvg(atHome(id, { ...NAME, home, state: st }), "0 0 48 48", 110), "pair tight")}<figcaption>${n}</figcaption></figure>`).join("")}</div>`;

/* The parrot's whisper: your last word, in a bubble only you see. */
const whisper = (word) => atHome("parrot", { ...NAME }) + `<g data-part="ink"><path d="M27,1.6H45.4A1.6,1.6 0 0 1 47,3.2V9.4A1.6,1.6 0 0 1 45.4,11H31L26.4,13.6L28,11H27A1.6,1.6 0 0 1 25.4,9.4V3.2A1.6,1.6 0 0 1 27,1.6Z" fill="${K.PAPER}" stroke="${K.INK}" stroke-width=".7" stroke-linejoin="round"/><text x="36.2" y="7.6" text-anchor="middle" font-family="'JetBrains Mono GT',ui-monospace,monospace" font-weight="500" font-size="3.6" fill="${K.INK}">${word}</text></g>`;
/* Where pets show. */
const profileHead = (th, id) => {
  const pic = picture(th, { size: 96 });
  return `<div class="prof-head"><div class="pic">${pic}<span class="comp">${K.atTier(1, () => isvg(keyedP(alone(id, { ...NAME, small: true }), 3), "0 0 48 48", 32))}</span></div><div><b>steady-heron-17</b><span>412 tests · personal best 78 wpm</span></div></div>`;
};
const rowEntry = (th, id, n) => `<div class="lb-row"><span class="rank">${n}</span><span class="pic">${picture(th, { size: 32 })}</span><span class="comp-sm">${K.atTier(1, () => isvg(keyedP(alone(id, { ...NAME, small: true }), 3), "0 0 48 48", 32))}</span><span class="who">brave-otter-${n * 7}</span><span class="num">${96 - n * 3} wpm</span></div>`;
const resultCard = (th) => `<div class="result"><div><p class="eyebrow">New personal best</p><p class="big">84 <span>wpm</span></p><p class="mut">98 percent accuracy · 60 seconds</p></div><div class="res-pet" style="${DEF_STYLE}">${isvg(atHome("dog", { ...NAME, state: "perk" }), "0 0 48 48", 112)}</div></div>`;

/* ---- the customizer's data ------------------------------------------ */
const STATES_ALL = ["awake", "asleep", "perk", "back"];
const EXTRA = (id, st) => { const [tx, ty] = PETS[id].top || [24, 10]; return st === "asleep" ? zzz(tx + 3, Math.max(5, ty), 0.8) : st === "perk" ? sparks(tx + 5, Math.max(4, ty + 1), 0.9) : st === "back" ? hello(tx + 6, Math.max(5, ty + 2), 0.8) : ""; };
const CZ = { pets: {}, homes: {}, tank: {}, bowls: {}, toys: {}, catalog: CATALOG.map((c) => ({ id: c.id, name: PETS[c.id].name, grade: gradeOf(c), line: c.line, homes: HOME_OF[c.id], coats: PETS[c.id].coats, collar: ["dog", "cat", "panther"].includes(c.id), band: c.id === "pup" })) };
K.idSpace("cz");
for (const id of IDS) {
  CZ.pets[id] = {};
  for (const [coat] of PETS[id].coats) { CZ.pets[id][coat] = {}; for (const st of STATES_ALL) CZ.pets[id][coat][st] = id === "fish" ? "" : pet(id, { coat, state: st, collar: ["dog", "cat", "panther"].includes(id), initial: "@I@", band: "css" }) + EXTRA(id, st); }
}
for (const [coat] of PETS.fish.coats) { CZ.tank[coat] = {}; for (const st of STATES_ALL) CZ.tank[coat][st] = atHome("fish", { coat, state: st, name: "@N@" }); }
for (const h of [...Object.keys(BEDS), ...Object.keys(HOMES).filter((i) => !HOMES[i].inRoomOnly)]) {
  if (h === "tank") continue;
  const H = homeOf(h);
  CZ.homes[h] = { back: H.back({}), front: H.front({ name: "@N@" }), swing: !!H.swing, hang: !!H.hang, seat: H.seat, name: H.name };
}
for (const [k, b] of Object.entries(BOWLS)) CZ.bowls[k] = b.draw();
for (const [k, t] of Object.entries(TOYS)) CZ.toys[k] = t.draw();
CZ.foot = Object.fromEntries(IDS.map((id) => [id, PETS[id].foot || 44]));
CZ.cornerBase = { wall: K.fl(K.rect(0, 0, 96, 46), "wall") + K.fl(K.rect(0, 46, 96, 14), "floor") + K.fl(K.rect(0, 46, 96, 1.4), "var(--vb-shadow)") + K.sh(K.rect(0, 42.6, 96, 3.4), "woodDark", { lo: [0, 1], hi: [0, 0.6] }), desk: K.sh(K.rect(14, 46, 68, 4, 0.8), "wood", { lo: [0, 1.2], hi: [0, 0.6] }) + K.fl(K.rect(18, 50, 4, 10) + K.rect(74, 50, 4, 10), "wood-lo") };
CZ.fabrics = [...SOLIDS.map(([id, n]) => ({ id, name: n, ...fabricVars(id), print: false })), ...Object.entries(PRINTS).map(([id, p]) => ({ id, name: p.name, ...fabricVars(id), print: true }))];
CZ.collars = K.BAND_IDS.map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1), ...collarVars(id) }));
CZ.letterings = Object.entries(LETTERING).map(([id, L]) => ({ id, name: L.name, family: L.family, weight: L.weight }));
CZ.names = NAMES;
CZ.motion = PET_MOTION.join("");
const json = (v) => JSON.stringify(v).replace(/<\//g, "<\\/");

/* ---- fonts: the site's own, inlined so the board stands alone ------ */
const font = (fam, file, w) => `@font-face{font-family:"${fam}";src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "src/assets/fonts/site", file)).toString("base64")}) format("woff2");font-weight:${w};font-display:block}`;
const FONTS = font("Inter GT", "inter-latin-400-normal.woff2", 400) + font("Inter GT", "inter-latin-600-normal.woff2", 600) + font("JetBrains Mono GT", "jetbrains-mono-latin-500-normal.woff2", 500) + font("EB Garamond GT", "eb-garamond-latin-600-normal.woff2", 600);

/* ---- decisions and the plan ----------------------------------------- */
const DECISIONS = [
  ["Names are chosen, never typed", "A pet's name shows to visitors in your quarters, and schools and children use the site. The site's rule for handles is that they are generated, never typed. I gave the customizer a list of forty names to choose from, with a button for another.", "Pick from the list, never type. The list grows by release, and every name passes the word filter."],
  ["What the parrot says", "The parrot says your last word back to you. Your last word may come from your own texts, which are yours alone.", "It whispers the last word only to you, on your own page. Visitors hear a word from the lesson lists, never one of yours."],
  ["One pet out at a time", "Several pets in one room crowd the floor, and the room's places are fixed (board 2).", "Own as many as you like; one is out at a time, in its own place. Switching is free and instant. A second place can come later."],
  ["Board 2's four pets become these", "Quarters board 2 sells a dog bed, a cat basket, a parrot perch and a fish bowl, each with its animal asleep.", "Replace them with these pets, each sold with its plain home, collar and bowl. The fish bowl becomes the desk tank. Anyone who bought one keeps the pet."],
  ["Colors are free; shapes and prints cost", "Changing a color should never feel like a toll, but new things are what the Depot sells.", "Every cloth color, collar color, name and lettering is free to change on what you own. A new bed shape, house, bowl or toy is Standard (50); a printed cloth, the field cot, a house and the key cap squeaker are Rare (150)."],
  ["The grades of the pets", "Five Standard (dog, cat, tortoise, gecko, fish), two Rare (monkey, bat), one Unique (the parrot, the one that talks), three Revolutionary (owl, panther cub, gorilla pup).", "Approve as drawn. The Revolutionary pets are earned once and kept for good."],
  ["The bat follows the theme", "The bat sleeps wrapped in its wings in the light theme and wakes, wings open, in the dark theme.", "Approve. It is the one pet that changes with the theme, and it costs nothing to build: two poses, shown by the theme."],
  ["The firefly jar stays a light", "Fireflies make a fine pet, but the firefly jar is already sold in the Lighting place (board 2).", "Keep it a light, and give it the pets' life: it glows a little brighter while you type."],
  ["The companion beside your picture starts on", "The site's rule since November 23, 2026: every feature that shows you to others starts on and can be turned off.", "The companion shows at 32 px beside your picture on your profile and the boards once you own a pet, with a switch in Settings and a line on the privacy page."],
  ["The pet on the results card", "A small pet that perks up on a new best makes the moment warmer. It is a suggestion, not in Quarters' plan.", "Add it, at 112 px, only on a new personal best, under the Celebrations setting, and never while you type."],
  ["Reactions are gentle and never punish", "A pet that sulks or leaves would punish time away, which the site never does.", "Four moods only: awake, perks up, naps, happy to see you. No hunger, no illness, nothing lost. The bowl is always full."],
  ["Pets stay off the typing test", "A cat on the keys is a good joke and a bad distraction.", "Pets live in Quarters, beside your picture and on the results card. Never on the test while you type."],
];
const PLAN = [
  ["Release 1, after Quarters ships", "The five Standard pets with their plain homes, in the pet's place and on the Pets board of the Supply Depot. Awake and asleep, with the motions, still under less motion. Board 2's four pets moved over."],
  ["Release 2", "The customizer: bed shapes, cloth colors and prints, collars, names from the list, lettering, bowls and toys. Each a Depot item with its 32 px drawing."],
  ["Release 3", "The Rare and Unique pets: the monkey and its hammock, the bat and its box (both themes), the parrot and its three perches, with its whisper."],
  ["Release 4", "The reactions: perks up at a new best, naps after ten minutes, happy to see you after a week. The companion beside your picture, with its switch in Settings and its line on the privacy page."],
  ["Release 5", "The Revolutionary pets: the owl, the panther cub and the gorilla pup, earned by their feats and shown in achievements. The houses (doghouse, cat tree)."],
  ["With each season", "The pumpkin bed in October and the heart cushion in February, sold on their dates and kept for good. The results card's pet, if you approve it, rides with release 4."],
];

function board() {
  const nFail = checks.files.filter((c) => !c.pass);
  const CSS = `${FONTS}${K.boardCss()}${PET_MOTION.join("")}${BAT_BOARD}@media (prefers-reduced-motion:reduce){*{animation:none!important}}
:root{--bg:#F4F2EC;--fg:#1B1A17;--mut:#5E5B53;--card:#fff;--line:#DDD8CC;--acc:#1F6E6E}
@media (prefers-color-scheme:dark){:root{--bg:#141413;--fg:#ECEAE4;--mut:#A8A49A;--card:#1E1D1B;--line:#34322E;--acc:#6FC1C1}}
*{box-sizing:border-box}svg{overflow:hidden;display:block}html,body{overflow-x:clip}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 "Inter GT",system-ui,sans-serif}
main{max-width:1240px;margin:0 auto;padding:24px 16px 64px}h1{font-size:32px;line-height:1.15;margin:8px 0 6px}h2{font-size:22px;margin:48px 0 6px;padding-top:12px;border-top:2px solid var(--fg)}h3{font-size:18px;margin:0}h4{font-size:13px;margin:16px 0 6px;color:var(--mut);font-weight:600}
p{margin:4px 0 10px;max-width:72ch}.lede{font-size:17px}.mut{color:var(--mut)}nav{display:flex;flex-wrap:wrap;gap:6px 14px;margin:12px 0;font-size:14px}nav a{color:var(--acc)}
.th{border-radius:10px;padding:8px;position:relative}.ql.th{background:#fff;color:#111;border:1px solid #E4E2DC}.qd.th{background:#111;color:#EDEDED;border:1px solid #2A2A2A}
.tag{position:absolute;top:6px;left:8px;font-size:11px;font-weight:600;opacity:.7}.pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pair>.th{padding-top:24px}.pair.tight>.th{padding:18px 4px 4px}.pair.tight svg{width:100%;height:auto}
.pets{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:12px}.pet{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}.pet header{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}
.grade{font-size:12px;font-weight:600;padding:2px 8px;border-radius:99px;margin:0;border:1px solid var(--line)}.g-revolutionary{border-color:#A27A0C;color:#7A5C08}@media (prefers-color-scheme:dark){.g-revolutionary{color:#E0BD5A}}
.line{font-size:16px;margin:6px 0 2px}.sizes{display:flex;gap:10px;align-items:flex-end}.sizes>svg{width:62%;max-width:168px;height:auto}.col{display:flex;flex-direction:column;gap:6px}.col div{display:flex;flex-direction:column;align-items:flex-start;font-size:11px}.col span{opacity:.7}
.coats{display:flex;gap:6px;margin-top:6px}.coats figure{margin:0;font-size:11px;text-align:center}.coats svg{width:56px;height:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.card{margin:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px}
.sw{display:grid;grid-template-columns:1fr 1fr;gap:6px}.sw .th{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px}.sm{display:flex;gap:6px;align-items:flex-end;margin-top:4px}
.bedgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}.bedgrid .sw .th{flex-direction:row;flex-wrap:wrap;justify-content:center}.bedgrid .sw svg{width:46%;height:auto}.bedgrid .sm svg{width:32px}
figcaption{font-size:13px;margin-top:6px}figcaption b{display:block}figcaption span{color:var(--mut);display:block}.chk{font-size:11px;margin:3px 0 0;font-variant-numeric:tabular-nums}.chk.ok{color:#2D7A3E}.chk.no{color:#B3261E}.chks{margin-top:6px}
@media (prefers-color-scheme:dark){.chk.ok{color:#7BC98A}.chk.no{color:#F2958C}}
.swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px}.swatch{margin:0;text-align:center;font-size:12px}.swatch svg{width:100%;height:auto}
.mos{display:grid;grid-template-columns:repeat(auto-fill,minmax(440px,1fr));gap:10px}.mo{margin:0}.sw4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.sw4 .th{padding:20px 4px 4px}.sw4 svg{width:100%;height:auto}.still *{animation:none!important}
.react{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}.react figure{margin:0}
.rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:12px}.rooms figure{margin:0}.rooms .pair svg,.wide .pair svg{width:100%;height:auto}
.stage-wrap{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(260px,1fr);gap:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}
#stage{border-radius:12px;overflow:hidden;position:relative}#stage svg{width:100%;height:auto}.stage-meta{display:flex;gap:14px;align-items:center;margin-top:8px;flex-wrap:wrap}.stage-meta .s32{width:44px;height:44px;border-radius:8px;display:grid;place-items:center}
form.cz{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;align-content:start}form.cz label{display:flex;flex-direction:column;font-size:12px;font-weight:600;gap:3px}form.cz select{width:100%;min-width:0}form.cz select,form.cz button{font:14px "Inter GT",system-ui,sans-serif;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--fg)}form.cz button{cursor:pointer}form.cz .full{grid-column:1/-1}
.chips{display:flex;flex-wrap:wrap;gap:4px}.chips button{width:26px;height:26px;border-radius:50%;padding:0;border:2px solid transparent;background-size:cover}.chips button[aria-pressed=true]{border-color:var(--fg)}
.prof{display:grid;grid-template-columns:1fr 1fr;gap:10px}.prof-head{display:flex;gap:12px;align-items:center}.prof-head .pic{position:relative;width:96px;height:96px}.prof-head .pic>svg{border-radius:50%}.prof-head .comp{position:absolute;right:-26px;bottom:-4px}.prof-head b{display:block;font-size:17px}.prof-head span{font-size:13px;opacity:.75}.prof-head>div:last-child{margin-left:26px}
.lb-row{display:grid;grid-template-columns:22px 32px 32px 1fr auto;gap:8px;align-items:center;font-size:14px;padding:4px 0;border-top:1px solid rgba(128,128,128,.25)}.lb-row .pic svg{border-radius:50%}.num{font-variant-numeric:tabular-nums}
.result{display:flex;justify-content:space-between;align-items:center;gap:10px}.eyebrow{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;margin:0}.big{font-size:44px;font-weight:600;margin:0;line-height:1.1}.big span{font-size:18px}.result .mut{color:inherit;opacity:.7;margin:0}
.sugg{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:#FFF1C9;color:#5C4400;margin-left:6px;vertical-align:middle}
.rules{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.rules div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}
.q{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:10px;padding:12px 14px;margin:10px 0}.q.done{border-left-color:#2D7A3E}.q b{display:block}.q .rec{font-weight:600}
table{border-collapse:collapse;font-size:13px;width:100%;max-width:820px}td,th{border-bottom:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top}th{font-weight:600}
.tagbig{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.tagbig svg{max-width:46%;height:auto}.letters{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.letters svg{width:100%;height:auto}
@media (max-width:700px){h1{font-size:25px}.pets,.mos,.rooms,.bedgrid{grid-template-columns:1fr}.stage-wrap{grid-template-columns:minmax(0,1fr)}form.cz{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.react{grid-template-columns:1fr 1fr}.prof,.pair{grid-template-columns:1fr}.sw4{grid-template-columns:1fr 1fr}.sizes>svg{width:50%}.letters{grid-template-columns:1fr}.grid{grid-template-columns:1fr 1fr}.sw{grid-template-columns:1fr}}`;

  const roomsGrid = IDS.filter((i) => i !== "dog").map((id) => `<figure>${pair(() => K.atTier(1, () => isvg(roomWith(id, { w: 400 }), "0 0 400 250", 400, "", DEF_STYLE)))}<figcaption><b>${PETS[id].name}</b><span>${CATALOG.find((c) => c.id === id).lives}</span>${checkLine(`rooms/${id}.svg`)}</figcaption></figure>`).join("");
  const collarRow = (th) => `<div class="coats" style="flex-wrap:wrap">${CZ.collars.map((c) => `<figure style="${varsStyle({ ...fabricVars("cream"), "--cl": c["--cl"], "--cl-lo": c["--cl-lo"] })}">${isvg(keyedP(alone("cat", { ...NAME, initial: "K" })), "8 12 32 28", 70)}<figcaption>${c.name}</figcaption></figure>`).join("")}</div>`;
  const tagBig = (th) => `<div class="tagbig" style="${DEF_STYLE}">${isvg(alone("dog", { ...NAME, initial: "B" }), "26 30 14 9", 210)}${isvg(alone("panther", { ...NAME, initial: "Z" }), "26 29.6 14 9", 210)}</div>`;
  const letters = (th) => `<div class="letters">${Object.entries(LETTERING).map(([lid, L]) => `<figure style="${varsStyle({ ...fabricVars(["red", "slate", "gingham"][Object.keys(LETTERING).indexOf(lid)]), ...collarVars("teal") })};margin:0">${isvg(keyedP(BEDS.cushion.back({}) + BEDS.cushion.front({ name: "Pepper", lettering: lid })), "0 32 48 15", 220)}<figcaption>${L.name}</figcaption></figure>`).join("")}</div>`;
  const cz = `<div class="stage-wrap"><div><div id="stage" class="ql"></div><div class="stage-meta"><div class="s32 ql th" id="s32l"></div><div class="s32 qd th" id="s32d"></div><span class="mut" id="czline"></span></div></div>
<form class="cz" id="cz" onsubmit="return false"><label class="full">Pet<select name="pet">${CATALOG.map((c) => `<option value="${c.id}">${PETS[c.id].name}</option>`).join("")}</select></label>
<label>Coat<select name="coat"></select></label><label>Home<select name="home"></select></label>
<label class="full">Cloth or paint<span class="chips" id="fabchips"></span></label>
<label class="full">Collar, or the pup's bandana<span class="chips" id="colchips"></span></label>
<label>Name<select name="name">${NAMES.map((n) => `<option>${n}</option>`).join("")}</select></label><label>&nbsp;<button type="button" id="another">Another name</button></label>
<label>Lettering<select name="lettering">${Object.entries(LETTERING).map(([k, L]) => `<option value="${k}">${L.name}</option>`).join("")}</select></label>
<label>Mood<select name="state"><option value="awake">Awake</option><option value="perk">Perks up (a new best)</option><option value="asleep">Naps</option><option value="back">Happy to see you</option></select></label>
<label>Bowl<select name="bowl"><option value="">None</option>${Object.entries(BOWLS).map(([k, b]) => `<option value="${k}"${k === "enamel" ? " selected" : ""}>${b.name}</option>`).join("")}</select></label>
<label>Toy<select name="toy"><option value="">None</option>${Object.entries(TOYS).map(([k, b]) => `<option value="${k}"${k === "ball" ? " selected" : ""}>${b.name}</option>`).join("")}</select></label>
<label class="full">Theme<select name="theme"><option value="ql">Light</option><option value="qd">Dark</option></select></label></form></div>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pets board</title><style>${CSS}</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${printDefs()}</defs></svg><main>
<p class="mut">GuerillaType art · a review board, not served · November 28, 2026</p>
<h1>Pets for your quarters</h1>
<p class="lede">You asked for a pets board: pets to buy in the Supply Depot, with beds and colors to make them yours. Here are eleven pets for a jungle field camp, their homes, their cloth and collars, how they move, how they greet you, and where they show. Every drawing follows the art standard and the quarters kit, in light and dark. Nothing here is on the site.</p>
<p>The pets are drawn as the characters are, in the theme's ink and paper with no grays, so a black dog in the light theme is a white dog in the dark one. Their beds, bowls, collars and toys keep their own colors. ${checks.pass ? `All ${checks.files.length} files pass their checks.` : `${nFail.length} of ${checks.files.length} files miss a check, each marked in red.`}</p>
<nav><a href="#pets">The pets</a><a href="#beds">Beds and cloth</a><a href="#collars">Collars and names</a><a href="#things">Bowls, toys and houses</a><a href="#customizer">Try it</a><a href="#life">Life</a><a href="#moods">Moods</a><a href="#where">Where pets show</a><a href="#care">Care</a><a href="#checks">Checks</a><a href="#decisions">Decided</a><a href="#plan">Release plan</a></nav>

<h2 id="pets">The pets</h2>
<p>Each pet: large, at home at the size it shows in the room, and at 32 px, the same drawing with detail removed. Three coats each, all shapes in ink and paper. Under each, its files' checks.</p>
<div class="pets">${CATALOG.map(petCard).join("")}</div>

<h2 id="beds">Beds and cloth</h2>
<p>Four beds for the floor pets and two for their seasons. Each is drawn behind and in front of the pet, so the pet sits in it. Your pet's name is sewn on the front.</p>
<div class="bedgrid">${Object.keys(BEDS).map(bedCard).join("")}</div>
<h4>Twelve plain cloths, the bandana colors and the Depot's solids, free to change</h4>${pair(() => `<div class="swatches">${SOLIDS.map(([id, n]) => swatch(id, n)).join("")}</div>`)}
<h4>Eight printed cloths: three bandana fabrics at a pet's scale, and five new prints. Rare, 150 GuerillaCoin each</h4>${pair(() => `<div class="swatches">${Object.entries(PRINTS).map(([id, p]) => swatch(id, p.name)).join("")}</div>`)}
<p class="mut">The name is sewn on a small label in the cloth's plain color (a print's ground), stitched round in the thread, so it reads on every print. The thread is cream on a dark cloth and dark brown on a light one, whichever stands at 3:1 or more. Every pairing is measured under Checks.</p>

<h2 id="collars">Collars, tags and names</h2>
<p>A collar in any bandana color, with a brass tag that carries the pet's initial in the site's monospace. The gorilla pup wears a bandana instead.</p>
${pair(collarRow)}
<h4>The tag, close: the initial in JetBrains Mono, brass on brass, 3:1 or more</h4>${pair(tagBig)}
<h4>The name on the bed, in the site's three fonts</h4>${pair(letters)}

<h2 id="things">Homes, bowls, toys and houses</h2>
<p>The homes of the pets that do not sleep in a bed, the bowls (always full), the toys and two little houses. The cloth or paint is yours to choose.</p>
<div class="grid">${["perch", "bamboo", "ring", "tank", "box", "hammock", "books", "cork"].map((h) => thingCard("home", h, h === "tank" ? "Gravel in your color, a sunken key cap" : h === "box" ? "Painted in your color" : "", ["teal", "red", "gold", "blue", "stars", "bananas", "green", "orange"][["perch", "bamboo", "ring", "tank", "box", "hammock", "books", "cork"].indexOf(h)])).join("")}
${Object.keys(BOWLS).map((b) => thingCard("bowl", b, "Always full", "blue")).join("")}${Object.keys(TOYS).map((t) => thingCard("toy", t)).join("")}${Object.keys(HOUSES).map((h) => thingCard("house", h, "Roof or carpet in your color", "red")).join("")}</div>

<h2 id="customizer">Try it</h2>
<p>Choose a pet, its coat, its home, the cloth, a collar, a name and its lettering, a bowl and a toy. The drawing is the same one the board shows, put together in the page. Beside it, the pet at 32 px in both themes.</p>
${cz}

<h2 id="life">Life</h2>
<p>Short CSS loops, each with a still that reads alone. When your device asks for less motion, every pet shows its still. Nothing flashes, and motion pauses when the page is hidden.</p>
<div class="mos">${MOTIONS.map(motionRow).join("")}</div>

<h2 id="moods">Moods</h2>
<p>Four moods, all gentle. A pet perks up at a new best, naps when you stop for a while, and is happy to see you back. It never sulks, never goes hungry, and never leaves.</p>
${STATES.map(([, n, w]) => `<p><b>${n}.</b> ${w}.</p>`).join("")}
${reactRow("dog", "cushion")}${reactRow("cat", "basket")}${reactRow("parrot", "perch")}${reactRow("pup", "cushion")}
<h4>The parrot's whisper: your last word, said back to you, on your own page only (decision 2)</h4>${pair(() => `<div style="${DEF_STYLE};display:flex;gap:12px">${isvg(whisper("steady"), "0 0 48 48", 200)}${isvg(whisper("jungle"), "0 0 48 48", 96)}</div>`)}

<h2 id="where">Where pets show</h2>
<h4>In your quarters, large: the dog in the pet's place, sized for a pet</h4><div class="wide">${pair(() => isvg(roomWith("dog", { w: 600 }), "0 0 400 250", 600, "", DEF_STYLE))}</div>
<h4>The owl on the high place above the window, large</h4><div class="wide">${pair(() => isvg(roomWith("owl", { w: 600 }), "0 0 400 250", 600, "", DEF_STYLE))}</div>
<h4>Each pet in its place, at the size the room shows on a profile</h4><div class="rooms">${roomsGrid}</div>
<h4>Beside your picture, on your profile and on the boards (32 px)</h4>
<div class="prof"><div class="ql th" style="${DEF_STYLE}">${profileHead("light", "cat")}<div style="margin-top:14px">${[1, 2, 3].map((n) => rowEntry("light", ["parrot", "dog", "pup"][n - 1], n)).join("")}</div></div><div class="qd th" style="${DEF_STYLE}">${profileHead("dark", "cat")}<div style="margin-top:14px">${[1, 2, 3].map((n) => rowEntry("dark", ["parrot", "dog", "pup"][n - 1], n)).join("")}</div></div></div>
<p class="mut">The handles and numbers are examples.</p>
<h4>On the results card, for a new personal best <span class="sugg">Suggestion</span></h4>${pair(resultCard)}
<p class="mut">A suggestion, not yet in Quarters' plan: see decision 10.</p>

<h2 id="care">Care that never punishes</h2>
<div class="rules"><div><b>Never hungry</b><p>The bowl is always full. There is nothing to feed and nothing to clean.</p></div><div><b>Never lost</b><p>A pet stays yours for good, whatever you do and however long you are away. A Revolutionary pet, once earned, is kept even if the streak that earned it ends.</p></div><div><b>Happy to see you</b><p>After a week or more away, the first visit gets a heart. Nothing more, nothing less.</p></div><div><b>Never in the way</b><p>Pets never appear on the typing test, and with less motion they hold still.</p></div><div><b>Free to make yours</b><p>Colors, collars, names and lettering are free to change on what you own.</p></div><div><b>Optional</b><p>You need no account to have a pet, as with all of Quarters, and the companion beside your picture can be turned off.</p></div></div>
${pair(() => `<div style="${DEF_STYLE}">${isvg(atHome("dog", { ...NAME, home: "crate", state: "back" }), "0 0 48 48", 200)}</div>`)}

<h2 id="checks">Checks</h2>
<p>art/check.mjs (node art/check.mjs --pets) runs these on every file the board is built from.</p>
<table><tr><th>Check</th><th>Rule</th><th>Result</th></tr>
<tr><td>Size</td><td>A pet or a thing under 6 KB, a pet at home under 12 KB (two things together, new), a room under 96 KB</td><td>${checks.files.filter((c) => c.bytes <= c.budget).length} of ${checks.files.length} within</td></tr>
<tr><td>Points</td><td>No point closer than a quarter unit of the 96 grid to the next, no zero-length segment, every fill closed</td><td>${checks.files.filter((c) => c.pts.pass).length} of ${checks.files.length} clean</td></tr>
<tr><td>Ink</td><td>Every animal is the theme's exact ink and paper: no grays, nothing faded</td><td>${checks.files.filter((c) => !c.ink || c.ink.pass).length} of ${checks.files.length} pure</td></tr>
<tr><td>Edge contrast</td><td>The outer edge of each pet, thing and pet at home against the page and a card, light and dark, pixel by pixel: 99 percent at 3:1 or more (the 32 px drawings at 32 px)</td><td>${checks.files.filter((c) => c.edge != null && c.edge >= 3).length} of ${checks.files.filter((c) => c.edge != null).length}</td></tr>
${checks.tokens.map((t) => `<tr><td>Color</td><td>${t.what} (${t.where.toLowerCase()})</td><td>${t.ratio.toFixed(2)}:1</td></tr>`).join("")}</table>
${nFail.length ? `<h4>Files that miss a check</h4><p>${nFail.map((c) => `${c.rel} (${c.why.join(", ")})`).join("; ")}</p>` : ""}

<h2 id="decisions">Decided</h2>
<p>You accepted every recommendation on November 28, 2026, with the 12 KB budget for a pet at home (now in the standard, section 8) and the release plan below. Each stands as recommended.</p>
${DECISIONS.map(([t, why, rec], i) => `<div class="q done"><b>${i + 1}. ${t}</b><p>${why}</p><p class="rec">Decided as recommended: ${rec}</p></div>`).join("")}
<h4>The second pass, from your answer</h4>
<ul><li>Pets have places sized for them in the room frame (art/quarters/room.mjs, PET_SLOTS): the floor place in front of the bookcase, half again as large as board 2's pet's bed place, and a high place, a ledge above the window, where the owl stands and the bat hangs.</li><li>On cloth, the name is sewn on a small label in the cloth's plain color, stitched round in the thread, so it reads on every print.</li><li>In the SVG files the lettering is outlines, drawn from the site's own fonts, so a file reads the same with or without them.</li></ul>

<h2 id="plan">Release plan, after Quarters</h2>
<table><tr><th>When</th><th>What ships</th></tr>${PLAN.map(([w, x]) => `<tr><td>${w}</td><td>${x}</td></tr>`).join("")}</table>
<p>Each release copies its drawings from art/pets into the site, adds its What's new entry, and runs the gates its files need. The pets' data (grades, homes, coats, names) goes in one file the Depot and Quarters both read.</p>
<p class="mut">Drawn by art/pets (animals.mjs, homes.mjs, compose.mjs, outline.mjs for the lettering) from the quarters kit, built by node art/pets/build.mjs. All drawn fresh for the site. Fonts: the site's own Inter, JetBrains Mono and EB Garamond.</p>
</main>
<script>${czScript()}</script></body></html>`;
}

/* The customizer: the same fragments, put together in the page. */
function czScript() {
  return `(() => {
const D = ${json(CZ)};
const f = document.getElementById("cz"), stage = document.getElementById("stage");
const S = { pet: "dog", coat: "plain", home: "cushion", fab: "teal", col: "red", name: "Banjo", lettering: "plain", state: "awake", bowl: "enamel", toy: "ball", theme: "ql" };
const r2 = (x) => Math.round(x * 100) / 100;
const fill = (sel, opts, val) => { sel.innerHTML = opts.map(([v, n]) => '<option value="' + v + '"' + (v === val ? " selected" : "") + ">" + n + "</option>").join(""); };
function chips(el, list, key, sw) {
  el.innerHTML = list.map((c) => '<button type="button" title="' + c.name + '" aria-label="' + c.name + '" data-v="' + c.id + '" style="background:' + sw(c) + '"></button>').join("");
  el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; S[key] = b.dataset.v; draw(); };
}
chips(document.getElementById("fabchips"), D.fabrics, "fab", (c) => (c.print ? c["--fbf"] : c["--fbf"]));
chips(document.getElementById("colchips"), D.collars, "col", (c) => c["--cl"]);
document.querySelectorAll("#fabchips button").forEach((b) => { const c = D.fabrics.find((x) => x.id === b.dataset.v); if (c.print) { b.style.background = "none"; b.innerHTML = '<svg viewBox="0 0 10 10" width="22" height="22" style="border-radius:50%"><rect width="10" height="10" fill="' + c["--fbf"] + '"/></svg>'; } });
function petAt(frag, seat, foot, cx) { return '<g transform="translate(' + r2(seat[0] - cx * seat[2]) + " " + r2(seat[1] - foot * seat[2]) + ") scale(" + seat[2] + ')">' + frag + "</g>"; }
function home48(pet, coat, home, st) {
  if (home === "tank") return D.tank[coat][st];
  const H = D.homes[home], frag = D.pets[pet][coat][st], cx = pet === "parrot" ? 22 : 24;
  if (H.swing) return '<g class="swing" style="transform-origin:22px 3.6px">' + H.back + frag + H.front + "</g>";
  if (H.hang) return H.back + '<g transform="translate(' + r2(24 - 24 * H.seat[2]) + " " + r2(13 - 4 * H.seat[2]) + ") scale(" + H.seat[2] + ')">' + frag + "</g>" + H.front;
  return H.back + petAt(frag, H.seat, D.foot[pet], cx) + H.front;
}
function draw() {
  const c = D.catalog.find((x) => x.id === S.pet);
  if (!c.coats.some((x) => x[0] === S.coat)) S.coat = c.coats[0][0];
  if (!c.homes.includes(S.home)) S.home = c.homes[0];
  fill(f.coat, c.coats, S.coat); fill(f.home, c.homes.map((h) => [h, h === "tank" ? "Desk tank" : D.homes[h].name]), S.home);
  const fab = D.fabrics.find((x) => x.id === S.fab), col = D.collars.find((x) => x.id === S.col);
  const floor = !["tank", "box", "hammock", "cork"].includes(S.home);
  const y0 = S.home === "tank" ? 4 : ["box", "hammock", "cork"].includes(S.home) ? -2 : 10;
  let s = D.cornerBase.wall + (S.home === "tank" ? D.cornerBase.desk : "") + '<g transform="translate(24 ' + y0 + ')">' + home48(S.pet, S.coat, S.home, S.state) + "</g>";
  if (floor && S.bowl) s += '<g transform="translate(-1 32) scale(.5)">' + D.bowls[S.bowl] + "</g>";
  if (floor && S.toy) s += '<g transform="translate(73 33) scale(.5)">' + D.toys[S.toy] + "</g>";
  const L = D.letterings.find((x) => x.id === S.lettering);
  s = s.split("@N@").join(S.name).split("@I@").join(S.name[0]);
  stage.className = S.theme + " th";
  stage.style.cssText = "--fbf:" + fab["--fbf"] + ";--fbl:" + fab["--fbl"] + ";--nm:" + fab["--nm"] + ";--cl:" + col["--cl"] + ";--cl-lo:" + col["--cl-lo"];
  stage.innerHTML = '<svg viewBox="0 0 96 60" role="img" aria-label="' + c.name + " named " + S.name + '">' + s + "</svg>";
  stage.querySelectorAll(".pet-name").forEach((t) => { t.setAttribute("font-family", L.family); t.setAttribute("font-weight", L.weight); });
  // each sewn label fits its name
  stage.querySelectorAll(".pet-tag").forEach((g) => {
    const t = g.querySelector("text"), z = +g.dataset.size, x = +g.dataset.x, w = t.getBBox().width + z * 1.1, i = z * 0.2;
    const lab = g.querySelector(".pet-label"), st = g.querySelector(".pet-stitch");
    lab.setAttribute("x", x - w / 2); lab.setAttribute("width", w); st.setAttribute("x", x - w / 2 + i); st.setAttribute("width", w - 2 * i);
  });
  const small = (S.pet === "fish" ? D.tank[S.coat].awake : D.pets[S.pet][S.coat][S.state === "back" || S.state === "perk" ? "awake" : S.state]).split("@I@").join("");
  for (const id of ["s32l", "s32d"]) { const el = document.getElementById(id); el.style.cssText = stage.style.cssText; el.innerHTML = '<svg viewBox="0 0 48 48" width="32" height="32">' + small + "</svg>"; }
  document.getElementById("czline").textContent = c.grade + ". " + c.line;
  document.querySelectorAll("#fabchips button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === S.fab));
  document.querySelectorAll("#colchips button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === S.col));
  f.name.value = S.name;
}
f.addEventListener("change", (e) => { const n = e.target.name; if (n === "theme") S.theme = e.target.value; else if (n in S) S[n] = e.target.value; draw(); });
document.getElementById("another").onclick = () => { let n; do n = D.names[Math.floor(Math.random() * D.names.length)]; while (n === S.name); S.name = n; draw(); };
draw();
})();`;
}

const raw = board(), cf = compactFills(raw, "z");
const html = cf.text.replace("</style>", cf.css + "</style>");
writeFileSync(join(HERE, "board.html"), html);
console.log(`board: ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB; files ${files.length}; checks ${checks.pass ? "PASS" : "FAIL " + checks.files.filter((c) => !c.pass).length}`);
for (const c of checks.files.filter((x) => !x.pass)) console.log("  FAIL", c.rel, c.why.join(", "), c.edge?.toFixed(2), c.bytes);
for (const t of checks.tokens.filter((x) => x.ratio < 3)) console.log("  TOKEN", t.what, t.ratio.toFixed(2));

if (!process.argv.includes("--no-png")) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", colorScheme: "light" });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.goto("file://" + join(HERE, "board.html"));
  await page.waitForTimeout(600);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: join(HERE, "board.png"), fullPage: true, clip: { x: 0, y: 0, width: 1280, height } });
  await browser.close();
  console.log("board.png written", errs.length ? "errors: " + errs.join(" | ") : "no page errors");
}
