/* The green (plans/world-town.md, phase 3b): the first place of GuerillaTown outside your quarters. This page fetches the
   place's baked file (places/green.txt), works out what stands on your lot from your profile in this browser, and hands both
   to world/place-page.js, which draws the place and walks the gorilla. Over the stage: Leave, the coins, Places and More, the
   caption, and on a touch screen one button for the spot beside the gorilla.

   Your lot: the five kinds with the new outside drawing (field, tree, boat, mountain, desert) show their own outside there,
   drawn by the quarters' own code (quarters/iso/outside.js) and fitted to the lot; every other kind, or a step with a style
   chosen, shows a fenced lot with a gate and a sign naming the kind.

   Where a person arrives: where they last stood in this browser (localStorage, never the profile), or else at their own
   lot's door. Each door opens its page for now: the Supply Depot, Missions at Guerilla Central, the Cache, and the Trading
   Post, which is shuttered in the build without accounts.

   Written fresh for the site. */

import { getActive } from "../profiles.js";
import { kindOf, stepOf, styleOf, placesOf } from "../engine/quarters.js";
import { myLedger } from "../social/my-outfit.js";
import { myKeyboards, QUARTERS_EVENT } from "../social/my-quarters.js";
import { countryWorn } from "../engine/depot.js";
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
const stage = q("[data-town-stage]"), leaveEl = q("[data-town-leave]"), status = q("#town-status"), captionEl = q("[data-town-caption]");
const actBtn = q("[data-town-act]"), placesBtn = q("#town-places-btn"), placesMenu = q("#town-places"), moreBtn = q("#town-more"), moreMenu = q("#town-more-menu"), pick = q("[data-town-pick]");
const stallTpl = q("template[data-town-stall]"), STALL_OPEN = !!stallTpl && stallTpl.dataset.townStall === "open";
const STALL_WORDS = stallTpl && !STALL_OPEN ? stallTpl.innerHTML.trim() : "";

/* ---- the caption: what the live region says, for the eye, for a few seconds ---- */
let captionT = 0;
function say(t) {
  if (!t) return;
  status.textContent = ""; status.textContent = t;
  captionEl.textContent = t; clearTimeout(captionT);
  captionT = setTimeout(() => { captionEl.textContent = ""; }, 7000);
}

/* ---- where the person stood, in this browser ---- */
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

/* ---- the profile: the coins, the bandana, the lot ---- */
const bandOf = (p) => { const pic = parsePicture(p && p.preferences && p.preferences.picture); return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal"; };
const n = (v) => Number(v || 0).toLocaleString("en-US");
function paintCoins() { const l = myLedger() || { balance: 0 }; for (const b of document.querySelectorAll("[data-town-balance]")) b.textContent = `${n(l.balance)} GuerillaCoin`; }
const NEW_KINDS = { field: 1, tree: 1, boat: 1, mountain: 1, desert: 1 };
function lotOf(p) {
  const kind = kindOf(p), sn = Math.max(1, stepOf(p) || 1), style = p ? styleOf(p, sn) : null;
  return { kind, sn, drawn: !!NEW_KINDS[kind.id] && !style, name: kind.name || "Field" };
}

/* ---- the pictures the page draws on the green: your outside on its lot, and each sign's words ---- */
let placeData = null, lot = null, outsideMod = null;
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
   east face up to the right */
const SIGN_WORDS = { central: "Guerilla Central", depot: "Supply Depot", cache: "The Cache", stall: "Trading Post", closed: "Closed" };
const DARK_BOARDS = new Set(["central", "depot", "stall", "cache"]);
let tokenNow = {};
function signPicture(sg, { S, dpr }) {
  const words = sg.words === "lot" ? lot.name : SIGN_WORDS[sg.words];
  const [cx, cy, cz] = sg.at, u = sg.face === "E" ? [COS, -0.5] : [COS, 0.5];
  /* the board's corners on the screen, from its middle */
  const corner = (a, v) => [(a - sg.w / 2) * S * u[0], (a - sg.w / 2) * S * u[1] + (v - sg.h / 2) * S];
  const cs = [corner(0, 0), corner(sg.w, 0), corner(sg.w, sg.h), corner(0, sg.h)];
  const minX = Math.min(...cs.map((v) => v[0])), minY = Math.min(...cs.map((v) => v[1])), maxX = Math.max(...cs.map((v) => v[0])), maxY = Math.max(...cs.map((v) => v[1]));
  const c = new OffscreenCanvas(Math.max(1, Math.ceil((maxX - minX) * dpr) + 2), Math.max(1, Math.ceil((maxY - minY) * dpr) + 2)), x = c.getContext("2d");
  const font = getComputedStyle(document.body).fontFamily || "sans-serif";
  x.setTransform(u[0] * S * dpr, u[1] * S * dpr, 0, S * dpr, (cs[0][0] - minX) * dpr + 1, (cs[0][1] - minY) * dpr + 1);
  let size = sg.h * 0.62;
  x.font = `600 ${size}px ${font}`;
  const wide = x.measureText(words).width;
  if (wide > sg.w * 0.9) { size *= (sg.w * 0.9) / wide; x.font = `600 ${size}px ${font}`; }
  x.fillStyle = DARK_BOARDS.has(sg.words) ? tokenNow["vb-cream-hi"] || "#f4ecd8" : tokenNow["vb-ink"] || "#2b2219";
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(words, sg.w / 2, sg.h / 2 + size * 0.04);
  const [px, py] = [(cx - cy) * S * COS, (cx + cy) * S * 0.5 - cz * S];
  return { canvas: c, left: px + minX - 1 / dpr, top: py + minY - 1 / dpr };
}

/* ---- the place ---- */
let room = null, mounted = null;
const only = () => new Set([lot.drawn ? "drawn-lot" : "plain-lot", STALL_OPEN ? "open" : "shut"]);
function extrasOf() {
  const L = placeData.lot, out = [];
  if (lot.drawn) out.push({ key: "lot-house", id: "lot-house", x: L.x0, y: L.y0, z: 0, bb: [L.x0, L.y0, 0, L.x1, L.y1, 2.5] });
  for (const sg of placeData.signs) {
    if (sg.only && !only().has(sg.only)) continue;
    const [x, y, z] = sg.at, hw = sg.w / 2, hh = sg.h / 2;
    const bb = sg.face === "E" ? [x, y - hw, z - hh, x + 0.03, y + hw, z + hh] : [x - hw, y, z - hh, x + hw, y + 0.03, z + hh];
    out.push({ key: sg.id, id: sg.id, x, y, z, bb });
  }
  return out;
}
async function pictures(it, opts) {
  tokenNow = vars(opts.mode, (({ dawn: "day", day: "day", dusk: "dusk", night: "night" })[skyAt(opts.time instanceof Date ? opts.time : clock()).phase]) || "day");
  if (it.id === "lot-house") { try { return await lotPicture(getActive(), opts); } catch { return null; } }
  const sg = placeData.signs.find((s) => s.id === it.id);
  if (sg) return signPicture(sg, opts);
  return null;
}

/* ---- the spots' actions: a door opens its page; the stall by the build; the signpost opens Places ---- */
const HREF = { quarters: "/you/quarters/#inside", depot: "/you/depot/", central: "/you/missions/", cache: "/you/cache/", "trading-post": "/you/trading-post/" };
function go(spot) {
  const a = spot.action || {};
  if (a.places) { openPlaces(); return; }
  if (a.go === "trading-post" && !STALL_OPEN) { say(STALL_WORDS); return; }
  const href = HREF[a.go];
  if (!href) return;
  keepAt({ x: spot.at[0], y: spot.at[1] });
  say(`Going to ${nameIn(spot.name)}.`);
  location.assign(href);
}
function spotWords(s) {
  if (s.id === "stall") return STALL_OPEN ? "Trading Post. Enter opens it." : STALL_WORDS;
  if (s.id === "lot") return `Your quarters, the ${lot.drawn ? "door" : "gate"}. Enter goes in.`;
  if (s.id === "signpost") return "Signpost. Enter opens Places.";
  return `${s.name}. Enter goes in.`;
}
function paintAct(s) {
  actBtn.hidden = !s || !matchMedia("(pointer: coarse)").matches;
  if (s) actBtn.textContent = s.action.places ? "Places" : s.id === "stall" && !STALL_OPEN ? "Read the sign" : s.id === "lot" ? "Go inside" : `Enter the ${s.name.replace(/^The /, "")}`;
  actBtn.onclick = s ? () => (s.id === "stall" && !STALL_OPEN ? say(STALL_WORDS) : go(s)) : null;
}

/* ---- Places: at most six rows; a letter moves to its row ---- */
const places = menuButton(placesBtn, placesMenu);
function openPlaces() { if (placesMenu.hidden) placesBtn.click(); }
placesMenu.addEventListener("keydown", (e) => {
  if (e.key.length !== 1 || e.altKey || e.ctrlKey || e.metaKey || !/\S/.test(e.key)) return;
  const rows = [...placesMenu.querySelectorAll(".more-menu__item")], at = rows.indexOf(document.activeElement), k = e.key.toLowerCase();
  const name = (b) => b.textContent.trim().replace(/^(the|your) /i, "").toLowerCase();
  for (let i = 1; i <= rows.length; i++) { const b = rows[(at + i + rows.length) % rows.length]; if (name(b).startsWith(k) || b.textContent.trim().toLowerCase().startsWith(k)) { e.preventDefault(); b.focus({ preventScroll: true }); return; } }
});
placesMenu.addEventListener("click", (e) => {
  const b = e.target.closest("[data-place]");
  if (!b || !room) return;
  const id = b.dataset.place, s = (key) => placeData.spots.find((x) => x.id === key);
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
  paintCoins();
  lot = lotOf(p);
  const [file, catalog, L] = await Promise.all([getViews(`${BASE}places/green.txt`), fetch(`${BASE}catalog.json`).then((r) => r.json()), import("../quarters/iso/art/outside/scene/lib.js")]);
  lib = L;
  placeData = file.view(0);
  const place = bakedPlace(placeData, catalog.S || 32);
  /* where the gorilla stands first: where it last stood here, or at your lot's door */
  const kept = readAt(), lotSpot = placeData.spots.find((s) => s.id === "lot");
  const spotKept = kept && kept.spot ? placeData.spots.find((s) => s.id === kept.spot) : null;
  const at = spotKept ? { x: spotKept.at[0], y: spotKept.at[1] } : kept && Number.isFinite(kept.x) && Number.isFinite(kept.y) ? { x: kept.x, y: kept.y } : { x: lotSpot.at[0], y: lotSpot.at[1] };
  const t = clock();
  /* the spots' own words */
  for (const s of placeData.spots) s.words = spotWords(s);
  room = await mountPlace(stage, {
    base: BASE, file, place, catalog, only: only(), extras: extrasOf(), pictures, vars,
    mode: modeNow(), time: t, band: bandOf(p), at, scale: scaleFor(),
    label: "The green", say, act: go, action: paintAct, onLook: () => openLook(null), escape: () => leaveEl.focus(),
    moved: (x, y) => keepAt({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }),
  });
  room.standAt(at.x, at.y);
  const here = room.spotNow();
  say(here ? `The green. ${here.words}` : "The green.");
  document.documentElement.dataset.townReady = "1";
  /* the theme changed: everything painted again in its colors */
  let mode = modeNow();
  new MutationObserver(() => { const m = modeNow(); if (m !== mode) { mode = m; room.repaint({ mode: m }); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  window.addEventListener(QUARTERS_EVENT, paintCoins);
}
start().catch((e) => { stage.textContent = "The green could not be drawn. Reload the page to try again."; console.error(e); });
