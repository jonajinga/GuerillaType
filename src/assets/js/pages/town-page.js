/* The town's places you walk in (plans/world-town.md, phases 3b, 4, 5a and 5b): the green, the Supply Depot's hall, Guerilla
   Central, the Cache, and the Trading Post. They are one page in five places (partials/town/page.njk): /town/ opens on the
   green, /town/depot/ in the hall, /town/central/ in the headquarters, /town/cache/ in the storeroom, and /town/trading-post/
   in the market hall (with accounts; without them, on the green at the shuttered stall). A door between them
   changes the place, the page's title and the address with history.pushState, and keeps the focus on the stage, so the
   browser's Back returns to the green where the gorilla stood ("Decided while building 360", item 4). This page fetches each
   place's baked file (places/<id>.txt), works out what the profile in this browser puts there, and hands both to
   world/place-page.js, which draws the place and walks the gorilla. Over the stage, as icons: Leave, Places and More, and on
   a touch screen one button for the spot beside the gorilla.

   The green. Your lot: the five kinds with the new outside drawing (field, tree, boat, mountain, desert) show their own outside
   there, drawn by the quarters' own code (quarters/iso/outside.js) and fitted to the lot; every other kind, or a step with a
   style chosen, shows a fenced lot with a gate and a sign naming the kind. Where a person arrives: where they last stood in
   this browser (localStorage, never the profile), or else at their own lot's door. Each building's door leads into its place;
   the Trading Post's stall leads into its hall in the build with accounts, and is shuttered in the build without, where its
   sign says why and no hall opens.

   The hall. A stand for each group the site sells (engine/depot-stands.js), each lettered with its name; beside one, the
   live region says its name and its count, computed from the data. Enter, a tap, or the action button opens the site's one sheet
   on the stand's stock (panels/depot-stock.js). The counter searches every stand. The showroom stands 24 real baked quarters
   things on its mats, chosen by the day and the season from the things sold: walking up says the name, the grade and the
   price, and Enter opens it to buy. The hall always opens at its door.

   Guerilla Central. The mission board: walking up says today's mission in a sentence, and Enter, a tap or the action button
   opens the site's one sheet on the Missions panel (panels/missions.js), as the Missions page showed it in this build, so each
   task links to where it is done. The map room opens the same sheet on the panel's campaign alone (the week's operation,
   when the week has one), with a row to the challenges. On the rail beside the board hangs a pennant for each day of the
   week's campaign done, read from the profile and drawn here as a picture; a day not done has none, and nothing is taken
   away. Central always opens at its door.

   The Cache. One fixture for each part the Cache shows (Gear, Keyboards, Quarters, as the Cache's switch of You, Keyboards
   and Quarters): walking up says its name and how many things of yours it holds, counted as the Cache counts them, and Enter,
   a tap or the action button opens the site's one sheet on the Cache panel (panels/cache.js) at that part. On the storeroom's
   mats stand quarters things of yours that are not placed in your quarters, as real baked things: walking up says the name,
   and Enter opens its view. The Cache always opens at its door.

   The Trading Post (accounts only). The counter opens the site's one sheet on the Trading Post panel (panels/trading-post.js),
   as its page showed it. It always opens at its door.

   A panel's row that opens a thing (the Cache's rows, a listing of the Trading Post) shows the thing's view in the same sheet,
   with Back to the panel, as the Depot's cards do: no sheet opens a sheet.

   An address's fragment (section 8). /you/depot/, /you/missions/, /you/cache/ and /you/trading-post/ redirect here, and a
   redirect keeps the fragment, so each place reads the fragments its old page read, and a spot's own id: the gorilla stands at
   the spot named, and the spot opens, as Enter would. The hall: #item-<id> and #item-q-<key> open the item's card with its
   stand behind it, #depot-sec-<shelf> the stand that sells the shelf, #<stand> that stand, and #you or #quarters, the old
   Depot's parts, stand the gorilla beside the part's first stand without opening it. Central: #board and #map. The Cache:
   #gear, #keyboards and #quarters, and #<item id> or #q-<key>, which opens the part that holds it at its row. The Trading
   Post: #counter, and #list-<item>, #offer-<id> and #out-<id>, which the panel lands on. A fragment that names nothing here
   opens the place as it always opens. Read on arrival and whenever the fragment changes.

   Written fresh for the site. */

import { getActive } from "../profiles.js";
import { kindOf, stepOf, styleOf, placesOf, THINGS, PREFIX, GRADE_NAMES, priceOfKey, ownsThing } from "../engine/quarters.js";
import { STANDS } from "../engine/depot-stands.js";
import { missionsNow } from "../engine/missions.js";
import { myKeyboards } from "../social/my-quarters.js";
import { countryWorn, ownedIds, itemById } from "../engine/depot.js";
import { sheetCore } from "../social/item-sheet.js";
import { parsePicture } from "../og/picture.js";
import { menuButton } from "../util/menu-button.js";
import { wireOpens } from "../util/opens.js";
import { htmlEscape } from "../util/dom.js";
import { clockFrom, skyAt } from "../quarters/sky.js";
import { bakedPlace } from "../world/place.js";
import { getViews } from "../world/scene.js";
import { mountPlace, nameIn } from "../world/place-page.js";
import { COS } from "../quarters/iso/art/kit.js";

wireOpens();
const BASE = "/assets/world/baked/";
const q = (s) => document.querySelector(s);
const pageEl = q("[data-town]"), stage = q("[data-town-stage]"), leaveEl = q("[data-town-leave]"), status = q("#town-status");
const actBtn = q("[data-town-act]"), placesBtn = q("#town-places-btn"), placesMenu = q("#town-places"), moreBtn = q("#town-more"), moreMenu = q("#town-more-menu"), pick = q("[data-town-pick]");
const stallTpl = q("template[data-town-stall]"), STALL_OPEN = !!stallTpl && stallTpl.dataset.townStall === "open";
const STALL_WORDS = stallTpl && !STALL_OPEN ? stallTpl.innerHTML.trim() : "";
/* the places this page walks in, their names and addresses; the Trading Post's hall only where the stall is open */
const PLACES = { green: { name: "The green", path: "/town/" }, depot: { name: "Supply Depot", path: "/town/depot/" }, central: { name: "Guerilla Central", path: "/town/central/" }, cache: { name: "The Cache", path: "/town/cache/" } };
if (STALL_OPEN) PLACES["trading-post"] = { name: "Trading Post", path: "/town/trading-post/" };
const placeOfPath = (p) => { const m = /^\/town\/([a-z-]+)\/?$/.exec(p); return m && PLACES[m[1]] ? m[1] : "green"; };
/* without accounts, /town/trading-post/ is the green at the shuttered stall */
const atShutStall = (p) => !STALL_OPEN && /^\/town\/trading-post\/?$/.test(p);

/* ---- what the place says, in the polite live region alone: no caption shows over the stage (the owner, December 10, 2026) ---- */
function say(t) {
  if (!t) return;
  status.textContent = ""; status.textContent = t;
}

/* ---- where the person stood on the green, in this browser ---- */
const AT_KEY = "gt:world-at";
function readAt() { try { const v = JSON.parse(localStorage.getItem(AT_KEY) || "null"); return v && v.place === "green" ? v : null; } catch { return null; } }
function keepAt(v) { try { localStorage.setItem(AT_KEY, JSON.stringify({ place: "green", ...v })); } catch { /* this browser keeps nothing */ } }

/* ---- Leave: back to the page the person came from outside the world, or to You ---- */
{
  let from = "";
  const world = /^\/(town|you\/quarters)\//;
  const mine = (u) => (u.origin === location.origin && !world.test(u.pathname) ? u.pathname + u.search + u.hash : "");
  try { if (document.referrer) from = mine(new URL(document.referrer)); } catch {}
  try { if (from) sessionStorage.setItem("tt:world-from", from); else from = sessionStorage.getItem("tt:world-from") || ""; } catch {}
  if (/^\/(?!\/)/.test(from)) leaveEl.setAttribute("href", from);
}

/* ---- the hour, the season and the theme ---- */
const SEEDED = clockFrom(location.search), LOADED = Date.now();
const clock = () => (SEEDED ? new Date(SEEDED.getTime() + (Date.now() - LOADED)) : new Date());
const modeNow = () => { const v = getComputedStyle(stage).getPropertyValue("--vb-paper").trim(); return /^#[0-9a-f]{6}$/i.test(v) && [1, 3, 5].reduce((a, i) => a + parseInt(v.slice(i, i + 2), 16), 0) < 300 ? "dark" : "light"; };
const hourOf = (t) => ({ dawn: "day", day: "day", dusk: "dusk", night: "night" })[skyAt(t instanceof Date ? t : clock()).phase] || "day";
/* The leaves turn with the season as the outsides' do (outside-tree.js LEAVES): the green's trees and bushes are drawn in the
   leaf, moss and pine tokens, so a season gives those tokens other colors, and winter lays snow on the grass's light side. */
const SEASON = { autumn: { leaf: "marigold", moss: "pumpkin" }, winter: { leaf: "snow", moss: "snow" } };
let lib = null;
const vars = (mode, tn) => {
  const t = lib.tokens(mode, tn), s = SEASON[skyAt(clock()).season] || null, out = { ...t };
  if (s) for (const [from, to] of Object.entries(s)) for (const x of ["-hi", "", "-lo"]) if (t[`vb-${to}${x}`]) out[`vb-${from}${x}`] = t[`vb-${to}${x}`];
  if (skyAt(clock()).season === "winter" && t["vb-snow-hi"]) out["vb-grass-hi"] = t["vb-snow-hi"];
  return out;
};

/* ---- the profile: the bandana, the lot ---- */
const bandOf = (p) => { const pic = parsePicture(p && p.preferences && p.preferences.picture); return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal"; };
const n = (v) => Number(v || 0).toLocaleString("en-US");
const NEW_KINDS = { field: 1, tree: 1, boat: 1, mountain: 1, desert: 1 };
function lotOf(p) {
  const kind = kindOf(p), sn = Math.max(1, stepOf(p) || 1), style = p ? styleOf(p, sn) : null;
  return { kind, sn, drawn: !!NEW_KINDS[kind.id] && !style, name: kind.name || "Field" };
}

/* ---- the place shown now, and each place's baked file, fetched once ---- */
let here = null, placeData = null, lot = null, outsideMod = null, catalog = null, room = null;
const files = {};
const fileOf = (id) => (files[id] ||= getViews(`${BASE}places/${id}.txt`));

/* ---- the pictures the page draws: your outside on its lot, and each sign's words ---- */
const OUT_THINGS = ["door", "roof", "yard"];
/* the outside's drawing as SVG, from the quarters' own code, at the hour and season */
async function outsideSvg(p, mode) {
  const O = outsideMod || (outsideMod = await import("../quarters/iso/outside.js"));
  const h = await O.load(lot.kind.id, lot.sn), cc = countryWorn(p);
  const places = placesOf(p, myKeyboards(p), cc), things = OUT_THINGS.map((k) => places[k]).filter((id) => id && O.THING_IDS.includes(id));
  if (things.length) await O.loadThings().catch(() => {});
  const t = clock();
  return { svg: O.draw(h, { time: t, mode, season: O.seasonNow(t), label: "", nx: null, fill: 0, flag: places.flag ? cc : "", things }).svg, unit: h.kind === "field" ? 40 : 32 };
}
const imageOf = async (svg, w, h) => {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace("<svg", `<svg width="${w}" height="${h}"`))}`;
  await img.decode();
  return img;
};
/* the lot's picture: the outside's own drawing found within its frame (by its pixels, drawn small once), fitted to the lot's box
   on the screen, at most 0.6 of the green's scale, centered on it and standing on its front edge */
async function lotPicture(p, { S, dpr, mode }) {
  const { svg, unit } = await outsideSvg(p, mode);
  const vb = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).slice(1).map(Number);
  const small = 0.25, sw = Math.max(1, Math.round(vb[2] * small)), sh = Math.max(1, Math.round(vb[3] * small));
  const c0 = new OffscreenCanvas(sw, sh), x0 = c0.getContext("2d", { willReadFrequently: true });
  x0.drawImage(await imageOf(svg, sw, sh), 0, 0);
  const a = x0.getImageData(0, 0, sw, sh).data;
  let l = sw, t = sh, r = -1, b = -1;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (a[(y * sw + x) * 4 + 3] > 8) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  if (r < 0) return null;
  const cb = [(l - 1) / small, (t - 1) / small, (r - l + 3) / small, (b - t + 3) / small];
  /* the lot on the screen at S: its corners on the ground, and room above for a roof */
  const L = placeData.lot, pj = (x, y) => [(x - y) * S * COS, (x + y) * S * 0.5];
  const pts = [[L.x0, L.y0], [L.x1, L.y0], [L.x1, L.y1], [L.x0, L.y1]].map(([x, y]) => pj(x, y));
  const lx0 = Math.min(...pts.map((v) => v[0])), lx1 = Math.max(...pts.map((v) => v[0])), ly1 = Math.max(...pts.map((v) => v[1])), ly0 = Math.min(...pts.map((v) => v[1])) - 3 * S;
  const k = Math.min((0.6 * S) / unit, (lx1 - lx0) / cb[2], (ly1 - ly0) / cb[3]);
  const W = Math.ceil(cb[2] * k * dpr), H = Math.ceil(cb[3] * k * dpr);
  const img = await imageOf(svg, Math.round(vb[2] * k * dpr), Math.round(vb[3] * k * dpr));
  const c = new OffscreenCanvas(W, H);
  c.getContext("2d").drawImage(img, -Math.round(cb[0] * k * dpr), -Math.round(cb[1] * k * dpr));
  return { canvas: c, left: (lx0 + lx1) / 2 - (cb[2] * k) / 2, top: ly1 - cb[3] * k };
}
/* a sign's words, lettered on its board's face as the board is seen: a south face runs down to the right on the screen, an
   east face up to the right. The green's signs name their words; the hall's carry their text (a stand's name). */
const SIGN_WORDS = { central: "Guerilla Central", depot: "Supply Depot", cache: "The Cache", stall: "Trading Post", closed: "Closed" };
const DARK_BOARDS = new Set(["central", "depot", "stall", "cache"]);
let tokenNow = {};
/* a picture on a face of a board (a sign's words, a pennant): draw(x) paints it in the board's own units, w across and h down */
function facePicture(sg, { S, dpr }, draw) {
  const [cx, cy, cz] = sg.at, u = sg.face === "E" ? [COS, -0.5] : [COS, 0.5];
  /* the board's corners on the screen, from its middle */
  const corner = (a, v) => [(a - sg.w / 2) * S * u[0], (a - sg.w / 2) * S * u[1] + (v - sg.h / 2) * S];
  const cs = [corner(0, 0), corner(sg.w, 0), corner(sg.w, sg.h), corner(0, sg.h)];
  const minX = Math.min(...cs.map((v) => v[0])), minY = Math.min(...cs.map((v) => v[1])), maxX = Math.max(...cs.map((v) => v[0])), maxY = Math.max(...cs.map((v) => v[1]));
  const c = new OffscreenCanvas(Math.max(1, Math.ceil((maxX - minX) * dpr) + 2), Math.max(1, Math.ceil((maxY - minY) * dpr) + 2)), x = c.getContext("2d");
  x.setTransform(u[0] * S * dpr, u[1] * S * dpr, 0, S * dpr, (cs[0][0] - minX) * dpr + 1, (cs[0][1] - minY) * dpr + 1);
  draw(x);
  const [px, py] = [(cx - cy) * S * COS, (cx + cy) * S * 0.5 - cz * S];
  return { canvas: c, left: px + minX - 1 / dpr, top: py + minY - 1 / dpr };
}
function signPicture(sg, opts) {
  const words = sg.text || (sg.words === "lot" ? lot.name : SIGN_WORDS[sg.words]);
  const font = getComputedStyle(document.body).fontFamily || "sans-serif";
  return facePicture(sg, opts, (x) => {
    let size = sg.h * 0.62;
    x.font = `600 ${size}px ${font}`;
    const wide = x.measureText(words).width;
    if (wide > sg.w * 0.9) { size *= (sg.w * 0.9) / wide; x.font = `600 ${size}px ${font}`; }
    x.fillStyle = sg.dark || DARK_BOARDS.has(sg.words) ? tokenNow["vb-cream-hi"] || "#f4ecd8" : tokenNow["vb-ink"] || "#2b2219";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(words, sg.w / 2, sg.h / 2 + size * 0.04);
  });
}
/* a day's pennant on Central's rail: a cloth that hangs to a point, each day of the week in its own color */
const PENNANT_COLORS = ["red", "marigold", "olive", "blue", "pumpkin", "pine", "rose"];
function pennantPicture(pn, opts) {
  return facePicture(pn, opts, (x) => {
    x.beginPath(); x.moveTo(0, 0); x.lineTo(pn.w, 0); x.lineTo(pn.w / 2, pn.h); x.closePath();
    x.fillStyle = tokenNow[`vb-${PENNANT_COLORS[pn.day % PENNANT_COLORS.length]}`] || "#b0521f"; x.fill();
    x.lineWidth = 0.03; x.lineJoin = "round"; x.strokeStyle = tokenNow["vb-ink"] || "#2b2219"; x.stroke();
  });
}

/* ---- what each place shows ---- */
const only = () => (here === "green" ? new Set([lot.drawn ? "drawn-lot" : "plain-lot", STALL_OPEN ? "open" : "shut"]) : new Set());
function extrasOf() {
  const L = placeData.lot, out = [];
  if (here === "green" && lot.drawn) out.push({ key: "lot-house", id: "lot-house", x: L.x0, y: L.y0, z: 0, bb: [L.x0, L.y0, 0, L.x1, L.y1, 2.5] });
  const pennants = here === "central" ? (placeData.pennants || []).filter((pn) => daysDone.has(pn.day)) : [];
  for (const sg of [...placeData.signs, ...pennants]) {
    if (sg.only && !only().has(sg.only)) continue;
    const [x, y, z] = sg.at, hw = sg.w / 2, hh = sg.h / 2;
    const bb = sg.face === "E" ? [x, y - hw, z - hh, x + 0.03, y + hw, z + hh] : [x - hw, y, z - hh, x + hw, y + 0.03, z + hh];
    out.push({ key: sg.id, id: sg.id, x, y, z, bb });
  }
  return out;
}
async function pictures(it, opts) {
  const tn = hourOf(opts.time);
  tokenNow = here === "green" ? vars(opts.mode, tn) : lib.tokens(opts.mode, "day");
  if (it.id === "lot-house") { try { return await lotPicture(getActive(), opts); } catch { return null; } }
  const sg = placeData.signs.find((s) => s.id === it.id);
  if (sg) return signPicture(sg, opts);
  const pn = (placeData.pennants || []).find((s) => s.id === it.id);
  if (pn) return pennantPicture(pn, opts);
  return null;
}

/* ---- the showroom: 24 real baked quarters things, chosen by the day and the season from the things sold ----
   Every thing sold that stands on the floor and fits a mat (2.5 by 2 units) may be shown. The season's own come first; the rest
   are dealt in an order made from the date, so each day shows a new choice and the same choice all day, on every device. */
const SEASON_FIRST = { winter: ["floor-stove", "light-candles", "floor-rug-red"], spring: ["floor-plant", "yard-swing", "roof-birdhouse"], summer: ["floor-hammock", "yard-bike", "floor-palm"], autumn: ["yard-firering", "yard-barrel", "light-oil"] };
const dayKey = (t) => `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`;
function seeded(key) { let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function showroomOf(slots) {
  const t = clock(), season = skyAt(t).season, rnd = seeded(`${dayKey(t)}|${season}`);
  const fits = (id) => { const c = catalog.things[id]; return c && c.on === "floor" && !c.page && !c.aloft && !c.pair && c.size[0] <= 5 && c.size[1] <= 4; };
  const pool = THINGS.filter((x) => !x.earn && x.grade && x.grade !== "free" && fits(x.id)).map((x) => x.id);
  const first = (SEASON_FIRST[season] || []).filter((id) => pool.includes(id));
  const rest = pool.filter((id) => !first.includes(id)).map((id) => [rnd(), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return [...first, ...rest].slice(0, slots.length);
}
let layout = [];
/* the things stood on a place's mats (the Depot's showroom, the Cache's storeroom floor), each centered on its mat, and a spot
   in front of each: words(t) says what walking up to it says */
function matSpots(ids, room, words) {
  const slots = placeData.showroom || [];
  layout = []; const spots = [];
  ids.slice(0, slots.length).forEach((id, k) => {
    const s = slots[k], c = catalog.things[id], t = THINGS.find((x) => x.id === id);
    if (!c || !t) return;
    layout.push({ key: `show-${id}`, id, room, at: [s.square[0] + Math.floor((s.size[0] - c.size[0]) / 2), s.square[1] + Math.floor((s.size[1] - c.size[1]) / 2)], r: 0 });
    spots.push({ id: `show-${k}`, name: t.name, said: `the ${t.name.toLowerCase()}`, at: s.at, faces: [s.at[0], s.mat[3]], action: { show: id }, fixtures: [id], words: words(t) });
  });
  return spots;
}
function showroomSpots(p) {
  return matSpots(showroomOf(placeData.showroom || []), "hall", (t) => {
    const mine = ownsThing(p, t.id), price = priceOfKey(PREFIX + t.id), grade = GRADE_NAMES[t.grade] || "";
    return `${t.name}. ${grade}. ${mine ? "Yours already" : `${n(price)} coins`}. Enter opens it.`;
  });
}

/* ---- the Cache: what each part holds, counted as the Cache counts it, and the things of yours not placed in your quarters,
   loaded when the Cache is first entered ---- */
let cacheP = null, cacheMods = null;
const cacheData = () => (cacheP ||= Promise.all([import("../panels/depot-quarters.js"), import("../panels/depot-keyboards.js")]).then(([Q, K]) => { cacheMods = { Q, K }; }));
function cacheCounts(p) {
  const { Q, K } = cacheMods;
  return {
    you: ownedIds(p).filter((id) => { const it = itemById(id); return it && it.slot !== "keyboard"; }).length,
    keyboards: K.allEntries(p).filter((e) => e.mine).length,
    quarters: Q.allEntries(p).filter((e) => e.mine).length,
  };
}
/* the things of yours kept here: quarters things you own and have not placed, that stand on the floor and fit a mat, by name */
function keptSpots(p) {
  const { Q } = cacheMods;
  const fits = (id) => { const c = catalog.things[id]; return c && c.on === "floor" && !c.page && !c.aloft && !c.pair && c.size[0] <= 5 && c.size[1] <= 4; };
  const ids = Q.allEntries(p).filter((e) => e.mine && e.what === "thing" && fits(e.key) && !Q.stateOf(e, p).placed)
    .sort((a, b) => a.name.localeCompare(b.name)).map((e) => e.key);
  return matSpots(ids, "store", (t) => `${t.name}. Yours, not placed. Enter opens it.`);
}

/* ---- the stock sheet: the Depot's panel, loaded when the hall is first entered ---- */
let stockP = null, stockMod = null;
const stock = () => (stockP ||= import("../panels/depot-stock.js").then((m) => { stockMod = m; return m.mount(q("[data-depot-stock]"), { say, onClose: () => { if (room) room.focus(); } }).ready; }).then((inst) => inst.api));

/* ---- Guerilla Central: the missions as the Missions page works them out in this browser, the days of the week's campaign done
   (its pennants), and the sheet the board and the map room open ---- */
let daysDone = new Set();
const ranked = () => !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
const missionsHere = () => missionsNow(getActive(), new Date(), { accounts: ranked() });
/* today's mission in a sentence: its tasks in full, and how many are done when some are */
function boardWords(m) {
  const d = m.daily;
  if (d.done) return "Mission board. Today's mission is done. Enter opens Missions.";
  const parts = d.tasks.map((t, i) => (i ? t.full.charAt(0).toLowerCase() + t.full.slice(1) : t.full)), w = d.all ? "and" : "or";
  const said = parts.length > 2 ? `${parts.slice(0, -1).join(", ")}, ${w} ${parts[parts.length - 1]}` : parts.join(` ${w} `);
  const met = d.tasks.filter((t) => t.met).length;
  return `Mission board. Today: ${said}.${met ? ` ${n(met)} of ${n(d.tasks.length)} done.` : ""} Enter opens Missions.`;
}
function mapWords(m) {
  const c = m.campaign, what = c.operation ? c.operation.name : "This week's campaign";
  return `Map room. ${what}: ${c.done ? "all seven days done" : `${n(c.count)} of 7 days done`}. Enter opens it.`;
}
/* The sheet's panel slot holds one panel at a time, mounted from its page as that page stands in this build: Missions (the
   board and the map room), the Cache, or the Trading Post. A panel is mounted again only when another is wanted. */
const PANELS = {
  missions: { file: "missions", title: "Missions", fail: "Missions could not be opened." },
  map: { file: "missions", title: "Map room", fail: "Missions could not be opened." },
  cache: { file: "cache", title: "Your cache", fail: "Your cache could not be opened." },
  trading: { file: "trading-post", title: "Trading Post", fail: "The Trading Post could not be opened." },
};
let panelP = null, panelFile = "", panelFrom = null;
/* `with` holds options the panel reads only as it starts (the Trading Post's hash), so a panel given any is mounted afresh */
const loadPanel = (file, slot, opts = null) => {
  if (file === panelFile && panelP && !opts) return panelP;
  panelFile = file;
  return (panelP = import(`../panels/${file}.js`).then((m) => m.mount(slot, { compact: true, without: ["#item-sheet"], ...(opts || {}) }).ready).then(async (inst) => {
    /* the Trading Post's signed-in part shows with an account signed in, and the one Sign in row without, as on its page */
    if (file === "trading-post") {
      const A = await import("../account.js");
      const paint = () => { const on = !!(A.getAccount() && A.getAccount().user), i = slot.querySelector("#account-signed-in"), o = slot.querySelector("#account-signed-out"); if (i) i.hidden = !on; if (o) o.hidden = on; };
      paint(); A.onAccountChange(paint); A.bootAccount().then(paint).catch(() => {});
    }
    return inst;
  }));
};
function openPanel(kind, a = {}, { hash = "", row = "" } = {}) {
  const dlg = q("#item-sheet"), slot = q("[data-town-panel]"), more = q("[data-town-map-more]"), title = q("#item-sheet-title"), P = PANELS[kind];
  if (!dlg || !slot || !P) return;
  loadPanel(P.file, slot, hash ? { hash } : null).then(() => {
    slot.dataset.townPanel = kind;
    /* the Cache opens at the part its fixture stands for */
    if (kind === "cache" && a.part) { const b = slot.querySelector(`[data-part="${CSS.escape(a.part)}"]`); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); }
    showPanel(P.title);
    more.hidden = kind !== "map";
    /* a row an address names (the Cache's #<item id>): in view, with the focus on it */
    const at = row && slot.querySelector(`#${CSS.escape(row)}`), b = at && (at.matches("button") ? at : at.querySelector("button"));
    if (b) { at.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); } else title.focus();
  }).catch((e) => { panelP = null; panelFile = ""; say(`${P.fail} Check the connection and try again.`); console.error(e); });
}
/* the panel shown in the sheet, in place of a thing's view */
function showPanel(name) {
  const dlg = q("#item-sheet"), slot = q("[data-town-panel]"), title = q("#item-sheet-title"), back = dlg.querySelector("[data-item-back]");
  title.textContent = name;
  dlg.classList.remove("item-sheet--stock");
  dlg.classList.add("item-sheet--panel");
  slot.hidden = false;
  if (back) back.hidden = true;
  if (!dlg.open) dlg.showModal();
}
/* A row of the panel that shows a thing (the Cache's rows, a listing of the Trading Post) fills the same sheet with the thing's
   view: the panel steps aside and Back returns to it, the focus on the row pressed. */
{
  const core = sheetCore(), dlg = q("#item-sheet");
  if (core && dlg) {
    const show = core.show;
    core.show = (spec) => {
      if (dlg.classList.contains("item-sheet--panel")) {
        const a = document.activeElement, slot = q("[data-town-panel]");
        panelFrom = { kind: slot.dataset.townPanel, el: a && slot.contains(a) ? a : null, sel: a && a.dataset ? ["more", "keyboard", "thing", "listing", "mine", "offer", "out"].map((k) => (a.dataset[k] != null ? `[data-${k}="${CSS.escape(a.dataset[k])}"]` : "")).find(Boolean) || (a.id ? `#${CSS.escape(a.id)}` : "") : "" };
        dlg.classList.remove("item-sheet--panel");
        slot.hidden = true; q("[data-town-map-more]").hidden = true;
        const back = dlg.querySelector("[data-item-back]");
        if (back) back.hidden = false;
      }
      return show(spec);
    };
    /* Back, while a panel waits behind the thing (before the Depot's own Back, which returns to a stand) */
    dlg.addEventListener("click", (e) => {
      if (!panelFrom || !e.target.closest("[data-item-back]")) return;
      e.stopPropagation();
      const from = panelFrom; panelFrom = null;
      showPanel(PANELS[from.kind].title);
      q("[data-town-map-more]").hidden = from.kind !== "map";
      const slot = q("[data-town-panel]"), row = from.el && from.el.isConnected ? from.el : from.sel ? slot.querySelector(from.sel) : null;
      (row || q("#item-sheet-title")).focus();
    }, true);
  }
}
q("#item-sheet")?.addEventListener("close", (e) => {
  const dlg = e.currentTarget;
  if (!dlg.classList.contains("item-sheet--panel") && !panelFrom) return;
  panelFrom = null;
  dlg.classList.remove("item-sheet--panel");
  q("[data-town-panel]").hidden = true; q("[data-town-map-more]").hidden = true;
  if (room) room.focus();
});

/* ---- the spots' words and actions ---- */
const HREF = { quarters: "/you/quarters/#inside" };
let counts = null;
function spotWords(s, m) {
  if (here === "cache") {
    if (s.action.go) return "Door to the green. Enter goes out.";
    if (s.action.panel === "cache") { const c = counts ? counts[s.action.part] || 0 : 0; return `${s.name}. ${c ? `${n(c)} owned` : "Nothing yet"}. Enter opens it.`; }
    return s.words || s.name;
  }
  if (here === "trading-post") {
    if (s.action.go) return "Door to the green. Enter goes out.";
    if (s.action.panel === "trading") return "Counter. Enter opens the Trading Post.";
    return s.name;
  }
  if (here === "central") {
    if (s.action.go) return "Door to the green. Enter goes out.";
    if (s.action.panel === "missions") return boardWords(m);
    if (s.action.panel === "map") return mapWords(m);
    return s.name;
  }
  if (here === "depot") {
    if (s.action.go) return "Door to the green. Enter goes out.";
    if (s.action.stand === "all") return "Counter. Enter searches every stand.";
    if (s.action.stand) { const c = stockMod ? stockMod.countOf(s.action.stand) : 0; return `${s.name}. ${n(c)} on sale. Enter opens it.`; }
    return s.words || s.name;
  }
  if (s.id === "stall") return STALL_OPEN ? "Trading Post. Enter opens it." : STALL_WORDS;
  if (s.id === "lot") return `Your quarters, the ${lot.drawn ? "door" : "gate"}. Enter goes in.`;
  if (s.id === "signpost") return "Signpost. Enter opens Places.";
  return `${s.name}. Enter goes in.`;
}
function go(spot, how = {}) {
  const a = spot.action || {};
  if (a.places) { openPlaces(); return; }
  if (a.panel) { openPanel(a.panel, a, how); return; }
  if (a.stand) { stock().then((s) => s.open(a.stand === "all" ? "all" : a.stand)); return; }
  if (a.show) { stock().then((s) => s.openItem("q", a.show)); return; }
  if (a.go === "trading-post" && !STALL_OPEN) { say(STALL_WORDS); return; }
  if (PLACES[a.go] && a.go !== "green") { if (here === "green") keepAt({ x: spot.at[0], y: spot.at[1] }); enter(a.go, { push: true }); return; }
  if (a.go === "green") { leavePlace(); return; }
  const href = HREF[a.go];
  if (!href) return;
  if (here === "green") keepAt({ x: spot.at[0], y: spot.at[1] });
  say(`Going to ${nameIn(spot.name)}.`);
  location.assign(href);
}
function paintAct(s) {
  actBtn.hidden = !s || !matchMedia("(pointer: coarse)").matches;
  if (s) {
    const a = s.action;
    actBtn.textContent = a.places ? "Places" : a.go === "green" ? "Go out" : a.stand === "all" ? "Search every stand" : a.stand ? `Open ${s.name}` : a.show ? "See it"
      : a.panel === "missions" ? "Open Missions" : a.panel === "map" ? "Open the map room" : a.panel === "cache" ? `Open ${s.name}` : a.panel === "trading" ? "Open the Trading Post"
      : s.id === "stall" && !STALL_OPEN ? "Read the sign" : s.id === "lot" ? "Go inside" : s.id === "central" ? "Enter Guerilla Central" : `Enter the ${s.name.replace(/^The /, "")}`;
  }
  actBtn.onclick = s ? () => (s.id === "stall" && !STALL_OPEN ? say(STALL_WORDS) : go(s)) : null;
}
/* out of a place inside: Back, when the green is the page before (it opens where the gorilla stood); else to the green by the
   address, at this place's door */
function leavePlace() {
  if (history.state && history.state.town === here && history.state.fromGreen) { history.back(); return; }
  enter("green", { push: true, spot: here });
}

/* ---- a place entered: the old one taken down, the new one drawn, the title, the address and the names changed ---- */
let entering = Promise.resolve();
function enter(id, { push = false, spot = null, first = false } = {}) {
  entering = entering.then(() => enterNow(id, { push, spot, first })).catch((e) => { stage.textContent = "This place could not be drawn. Reload the page to try again."; console.error(e); });
  return entering;
}
async function enterNow(id, { push, spot, first }) {
  if (push) history.pushState({ town: id, fromGreen: here === "green" }, "", PLACES[id].path);
  const p = getActive();
  const file = await fileOf(id);
  if (id === "depot") await stock();
  if (id === "cache") await cacheData();
  if (room) { room.destroy(); room = null; }
  here = id;
  placeData = file.view(0);
  pageEl.dataset.town = id;
  const name = PLACES[id].name;
  for (const el of document.querySelectorAll("[data-town-name]")) el.textContent = name;
  document.title = document.title.replace(/^[^|]*\|/, `${name} |`);
  for (const b of document.querySelectorAll("[data-town-help]")) b.hidden = b.dataset.townHelp !== id;
  for (const b of placesMenu.querySelectorAll("[data-place]")) b.toggleAttribute("aria-current", b.dataset.place === id);
  const spots = placeData.spots.slice();
  if (id === "depot") spots.push(...showroomSpots(p)); else if (id === "cache") spots.push(...keptSpots(p)); else layout = [];
  counts = id === "cache" ? cacheCounts(p) : null;
  placeData = { ...placeData, spots };
  const m = id === "central" ? missionsHere() : null;
  daysDone = new Set(m ? m.campaign.marks.flatMap((mk, i) => (mk.done ? [i] : [])) : []);
  for (const s of placeData.spots) s.words = spotWords(s, m);
  const place = bakedPlace(placeData, catalog.S || 32);
  /* where the gorilla stands first: on the green where it last stood here (or at the door it came out of, or your lot's door);
     in the hall and in Central at the door */
  let at;
  if (id === "green") {
    const kept = readAt(), want = spot && placeData.spots.find((s) => s.id === spot), lotSpot = placeData.spots.find((s) => s.id === "lot");
    at = want ? { x: want.at[0], y: want.at[1] } : kept && Number.isFinite(kept.x) && Number.isFinite(kept.y) ? { x: kept.x, y: kept.y } : { x: lotSpot.at[0], y: lotSpot.at[1] };
  } else { const d = placeData.spots.find((s) => s.action && s.action.go); at = { x: d.at[0], y: d.at[1] }; }
  room = await mountPlace(stage, {
    base: BASE, file, place, catalog, only: only(), extras: extrasOf(), pictures, vars: id === "green" ? vars : null, layout,
    mode: modeNow(), time: clock(), band: bandOf(p), at, scale: scaleFor(),
    label: name, say, act: go, action: paintAct, onLook: () => openLook(null), escape: () => leaveEl.focus(),
    moved: id === "green" ? (x, y) => keepAt({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }) : null,
  });
  room.standAt(at.x, at.y);
  if (!first) room.focus();
  const near = room.spotNow();
  if (id === "green") say(near ? `The green. ${near.words}` : "The green.");
  else if (id === "central") say(`Guerilla Central: the mission board and the map room. ${near ? near.words : ""}`.trim());
  else if (id === "cache") say(`The Cache: your gear, keyboards, and things for your quarters. ${near ? near.words : ""}`.trim());
  else if (id === "trading-post") say(`Trading Post: the counter. ${near ? near.words : ""}`.trim());
  else say(`Supply Depot: ${n(STANDS.length)} stands, the counter, and the showroom. ${near ? near.words : ""}`.trim());
  document.documentElement.dataset.townReady = "1";
  document.documentElement.dataset.townPlace = id;
}
/* the browser's Back and Forward between the green and the hall */
window.addEventListener("popstate", () => {
  const id = (history.state && history.state.town) || placeOfPath(location.pathname);
  if (id !== here) enter(id);
});

/* ---- an address's fragment: the spot it names, stood at and opened (see the top of this file) ---- */
const DEPOT_PARTS = { you: "head", quarters: "furniture" };
async function fromFragment(hash) {
  if (!room || !placeData || !hash || hash.length < 2) return;
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
  const spots = placeData.spots, byId = (x) => spots.find((s) => s.id === x && !(s.action && s.action.go)) || null;
  let spot = null, how = {}, open = true, item = null;
  if (here === "depot") {
    const stand = (x) => spots.find((s) => s.action && s.action.stand === x) || null;
    if (DEPOT_PARTS[id]) { spot = stand(DEPOT_PARTS[id]); open = false; }
    else if (/^(item|depot-sec)-/.test(id)) {
      /* a partner's keyboard is known only once the service has said so */
      if (/^item-/.test(id) && !itemById(id.slice(5))) await (await import("../keyboards/draw.js")).knowPartnerKeyboards();
      const got = (await import("../panels/depot-stock.js")).fromAddress(id); if (got) { spot = stand(got.stand); item = got.item || null; }
    } else spot = byId(id);
  } else if (here === "cache") {
    const P = (part) => spots.find((s) => s.action && s.action.panel === "cache" && s.action.part === part) || null;
    if (id === "you") spot = P("you");
    else if (byId(id)) spot = byId(id);
    else if (/^q-[a-z0-9:-]+$/.test(id)) { spot = P("quarters"); how = { row: id }; }
    else { const it = itemById(id); if (it) { spot = P(it.slot === "keyboard" ? "keyboards" : "you"); how = { row: id }; } }
  } else if (here === "trading-post") {
    spot = byId(id) || (/^(list|offer|out)-./.test(id) ? spots.find((s) => s.action && s.action.panel === "trading") || null : null);
    if (spot && spot.id !== id) how = { hash };
  } else if (here === "central") spot = byId(id);
  if (!spot) return;
  room.standAt(spot.at[0], spot.at[1]);
  if (!open) return;
  if (item) { stock().then((s) => s.openItem(item.kind, item.key, spot.action.stand)); return; }
  go(spot, how);
}
window.addEventListener("hashchange", () => { entering.then(() => fromFragment(location.hash)); });

/* ---- Places: at most six rows; a letter moves to its row ---- */
menuButton(placesBtn, placesMenu);
function openPlaces() { if (placesMenu.hidden) placesBtn.click(); }
placesMenu.addEventListener("keydown", (e) => {
  if (e.key.length !== 1 || e.altKey || e.ctrlKey || e.metaKey || !/\S/.test(e.key)) return;
  const rows = [...placesMenu.querySelectorAll(".more-menu__item")], at = rows.indexOf(document.activeElement), k = e.key.toLowerCase();
  const name = (b) => b.textContent.trim().replace(/^(the|your) /i, "").toLowerCase();
  for (let i = 1; i <= rows.length; i++) { const b = rows[(at + i + rows.length) % rows.length]; if (name(b).startsWith(k) || b.textContent.trim().toLowerCase().startsWith(k)) { e.preventDefault(); b.focus({ preventScroll: true }); return; } }
});
placesMenu.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-place]");
  if (!b || !room) return;
  const id = b.dataset.place;
  /* inside a place: its own row goes to its door; the green, and the shuttered stall, are on the green; another place inside is
     entered from here */
  if (here !== "green") {
    if (id === here) { const d = placeData.spots.find((s) => s.action && s.action.go); room.standAt(d.at[0], d.at[1]); room.focus(); say(`${PLACES[here].name}, at the door.`); return; }
    if (id === "green" || (id === "trading-post" && !STALL_OPEN)) { await enter("green", { push: true, spot: id === "green" ? "lot" : "stall" }); if (id !== "green") say(STALL_WORDS); return; }
    if (PLACES[id]) { await enter(id, { push: true }); return; }
    const href = HREF[id];
    if (href) { say(`Going to ${nameIn(b.textContent.trim())}.`); location.assign(href); }
    return;
  }
  const s = (key) => placeData.spots.find((x) => x.id === key);
  if (id === "green") { const l = s("lot"); room.standAt(l.at[0], l.at[1]); room.focus(); say(`The green, beside your quarters.`); keepAt({ x: l.at[0], y: l.at[1] }); return; }
  if (id === "trading-post" && !STALL_OPEN) { const st = s("stall"); room.standAt(st.at[0], st.at[1]); room.focus(); say(STALL_WORDS); keepAt({ x: st.at[0], y: st.at[1] }); return; }
  const spot = { quarters: s("lot"), depot: s("depot"), central: s("central"), cache: s("cache"), "trading-post": s("stall") }[id];
  if (spot) go(spot);
});

/* ---- More: Look around, the help, full screen ---- */
menuButton(moreBtn, moreMenu, { onOpen: () => closePick({ focus: false }) });
let pickFrom = null;
function closePick({ focus = true } = {}) {
  if (pick.hidden) return;
  const had = pick.contains(document.activeElement);
  pick.hidden = true;
  if (focus && had && pickFrom) pickFrom.focus({ preventScroll: true });
}
function openLook(from) {
  if (!room) return;
  pickFrom = from || { focus: () => room.focus() };
  pick.innerHTML = room.look().map((it) => `<button type="button" class="more-menu__item" data-look="${htmlEscape(it.id)}">${htmlEscape(`${it.name}, ${it.where}`)}</button>`).join("");
  pick.hidden = false;
  const first = pick.querySelector(".more-menu__item");
  if (first) first.focus({ preventScroll: true });
}
moreMenu.addEventListener("click", (e) => { if (e.target.closest("[data-town-look]")) openLook(moreBtn); });
pick.addEventListener("click", (e) => { const b = e.target.closest("[data-look]"); if (!b) return; closePick({ focus: false }); room.focus(); room.lookTo(b.dataset.look); });
pick.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePick(); return; }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const list = [...pick.querySelectorAll(".more-menu__item")], i = list.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length].focus({ preventScroll: true });
});
document.addEventListener("pointerdown", (e) => { if (!pick.hidden && !pick.contains(e.target)) closePick({ focus: false }); }, true);
{
  const fs = q("[data-town-fullscreen]");
  if (fs && document.fullscreenEnabled) {
    fs.hidden = false;
    const paintFs = () => { fs.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"; };
    fs.addEventListener("click", () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });
    document.addEventListener("fullscreenchange", paintFs);
  }
}
/* Escape, in order: a sheet or a menu closes itself; then the focus moves to Leave. It never leaves the page by itself. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (document.querySelector("dialog[open]")) return;
  if (document.activeElement !== leaveEl) { e.preventDefault(); leaveEl.focus(); }
});
document.querySelector(".skip-link")?.addEventListener("click", (e) => { e.preventDefault(); if (room) room.focus(); });

/* ---- the scale: about 8 units across a phone, and more on a wide screen (plans/world-town.md, "Camera and zoom") ---- */
const scaleFor = () => { const w = stage.clientWidth || innerWidth; return w < 700 ? 44 : w < 1600 ? 56 : 64; };

async function start() {
  const p = getActive();
  lot = lotOf(p);
  const first = placeOfPath(location.pathname), shut = atShutStall(location.pathname);
  fileOf(first);
  const [cat, L] = await Promise.all([fetch(`${BASE}catalog.json`).then((r) => r.json()), import("../quarters/iso/art/outside/scene/lib.js")]);
  catalog = cat; lib = L;
  history.replaceState({ ...(history.state || {}), town: first }, "");
  await enter(first, { first: true, spot: shut ? "stall" : null });
  if (shut) say(STALL_WORDS);
  else await fromFragment(location.hash);
  /* the theme changed: everything painted again in its colors */
  let mode = modeNow();
  new MutationObserver(() => { const m = modeNow(); if (m !== mode && room) { mode = m; room.repaint({ mode: m }); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
}
start().catch((e) => { stage.textContent = "This place could not be drawn. Reload the page to try again."; console.error(e); });
