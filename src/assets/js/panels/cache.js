/* Your items, /you/items/ (src/you-cache.njk; plans/guerrilla-theme.md,
   "Outfitting, kits and holidays"; a fitting page since December 22,
   2026). Both builds.

   Your picture stays in view while you choose: in a column of its own on
   a computer, and on a phone in a slim bar under the header once it has
   scrolled away. Then, in order:

     Wearing now   a row for each thing worn, with Take off;
     In use        a cursor, an effect, a nameplate, a background and the
                   keyboard, which are used and not worn;
     Kits          as cards, each a small picture of the kit;
     the collection, one group for each kind with how many of them are
                   yours ("Head, 5 of 17"), under Find, Kind and Sort.

   One press on a tile wears or uses a thing, or takes it off; its i
   opens the one sheet for every thing (social/item-sheet.js). What the
   last press did is said beside the picture, with Put it back. A group
   shows its first twelve and "Show all 249". Only what changed is drawn
   again: a press marks tiles, and the collection is built anew only when
   what you own, or Find, Kind or Sort, has changed. Saved at once
   (social/my-outfit.js): there is nothing to save. */

import { getActive } from "../profiles.js";
import { myCoat } from "../social/my-picture.js";
import { coatSvg } from "../og/picture.js";
import { ITEMS, itemById, ownedIds, MAX_GEAR, gearCount, SLOTS, purchasesOf, depotOf, cleanTrade, setText } from "../engine/depot.js";
import { saveSet, deleteSet, wearSet, setLook, wearingSet, lookNow, sameLook, putBack } from "../social/my-sets.js";
import { myDyes, myWornLook, withMyDyes, myWorn, myKits, setWorn, onMyOutfit, codenameFlagOn, setCodenameFlag, setShowWorn } from "../social/my-outfit.js";
import { showWornOn } from "../social/worn.js";
import { coinsNow } from "../social/my-coins.js";
import { listedHere } from "../social/purse-kept.js";
import { mountItemSheet, sellBackWhereKept, isUsed, itemName } from "../social/item-sheet.js";
import { quartersShown } from "../util/quarters-switch.js";
import { room } from "./quarters-part.js";
import { allEntries as keyboardEntries, SECTIONS as KEYBOARD_SECTIONS, usedNow, openKeyboard } from "./depot-keyboards.js";
import { isBoardId } from "../keyboards/parts.js";
import { fillKeyboards, knowPartnerKeyboards } from "../keyboards/draw.js";
import { myPicture, myBodyValue } from "../social/my-picture.js";
import { parsePicture, coatIn } from "../og/picture.js";
import { itemArtSvg, outfitSvg } from "../og/outfit.js";
import { hasPortrait, portraitSvg, portraitMark, fillPortraits } from "../util/shop-portrait.js";
import { fillDisc } from "../social/person.js";
import { readSessionCache } from "../util/session-cache.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { definePanel } from "./host.js";

/* site.quarters.shown (put away on December 20, 2026): the room's list is
   code of its own, loaded only while the room is shown (panels/quarters-
   part.js), behind a switch of You and Room. With it off there is no
   switch, and no "q:" thing is listed. */
const QUARTERS = quartersShown();
const allEntries = (p) => room.mod.allEntries(p);
const stateOf = (e, p) => room.mod.stateOf(e, p);
const drawEntry = (e, n) => room.mod.drawEntry(e, n);
const openQuarters = (e, c) => room.mod.openQuarters(e, c);
const PART_KEY = "tt:thing-part";
let part = "you";

/* Set in start(): the panel's own element, and its status line. */
let root, status;
const q = (sel) => root.querySelector(sel);
const list = (names) => (names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and "));
const slotName = (it) => (SLOTS.find((s) => s.id === it.slot) || {}).name || "";

/* The groups of the collection, from the head down, then what is around
   the picture, then what is used, then the keyboards by their shelves. */
const GROUPS = [
  ...[["head", "Head"], ["face", "Face"], ["neck", "Neck"], ["back", "Back"], ["flag", "Flags"], ["look", "Face and body"], ["frame", "Frames"], ["bandana", "Bandanas"], ["color", "Colors"], ["background", "Backgrounds"], ["nameplate", "Nameplates"], ["cursor", "Cursors"], ["effect", "Personal best effects"]]
    .map(([slot, title]) => ({ key: slot, title, total: ITEMS.filter((it) => it.slot === slot).length })),
  ...KEYBOARD_SECTIONS.map((s) => ({ key: s.slot, title: s.head, keyboard: true, total: s.group === "partners" ? 0 : ITEMS.filter((it) => it.slot === "keyboard" && it.group === s.group).length })),
];
const FIRST = 12;
const GRADES = ["standard", "rare", "unique"];

/* Find, Kind and Sort, and the groups opened to their end: for the visit. */
let find = "", kind = "", sort = "new", opened = new Set(), built = "";

function wearer() {
  const pic = parsePicture(myPicture());
  return pic && pic.kind === "mark" && pic.cut === "head" ? pic : null;
}
const sheetWho = () => { const w = wearer() || { who: "gorilla", face: "original", band: "own" }; return { who: w.who, face: w.face, band: w.band, cut: "head" }; };
const artOf = (it, size) => (hasPortrait(it.id) ? portraitMark(it.id, size) : itemArtSvg(it.id, { ...sheetWho(), size: size * 2, seed: `ca${it.id}`, tight: true }));

/* What the last press did, beside the picture and in the bar, with the
   way back while there is one: it stays until the next press. */
let undo = null;
function say(text, back = null) {
  undo = back;
  status.textContent = text;
  q("[data-cache-said]").hidden = !text;
  for (const b of root.querySelectorAll("[data-cache-back]")) b.hidden = !back;
  q("[data-cache-bar-said]").textContent = text;
  q("[data-cache-bar-gear]").hidden = !!text;
}
/* Run a change of outfit, and say it with the way back to what was worn. */
function change(fn) {
  /* The whole look, since a set changes more than the things (social/my-sets.js). */
  const was = lookNow(myWorn());
  const text = fn();
  say(text, sameLook(was, lookNow(myWorn())) ? null : was);
}

/* When each thing came, for Newest: the last purchase or trade that
   brought it. A thing earned has no day and comes last. */
function cameAt(p) {
  const dep = depotOf(p), at = new Map();
  const seen = (id, t) => { if (t && !(at.get(id) >= t)) at.set(id, t); };
  for (const b of purchasesOf(dep)) seen(b.id, b.at);
  for (const [tid, t] of Object.entries(dep.trades)) { const c = cleanTrade(tid, t); if (c) for (const id of c.in) seen(id, c.at); }
  return at;
}

function paint() {
  const p = getActive();
  if (!p) return;
  /* The links at the foot show from the first drawing, in their place
     under what you own (profile.css; release 435). */
  root.setAttribute("data-painted", "");
  const owned = ownedIds(p);
  const gearOwned = owned.filter((id) => itemById(id).slot !== "keyboard");
  const boards = keyboardEntries(p).filter((e) => e.mine);
  const worn = myWorn(p);
  const s = readSessionCache();
  const handle = (s && s.user && s.user.handle) || "";
  const pic = myPicture();
  const on = worn.filter((id) => !isUsed(itemById(id))), using = worn.filter((id) => isUsed(itemById(id)));
  const fitted = usedNow(p);
  const board = boards.find((e) => isBoardId(e.id) && fitted.has(e.id)) || null;
  const nothing = !owned.length;
  root.toggleAttribute("data-empty", nothing);

  /* The picture, and how much it wears. */
  const sig = JSON.stringify([handle, pic, myWornLook(p), myBodyValue(p)]);
  if (root.dataset.pic !== sig) {
    root.dataset.pic = sig;
    fillDisc(q("[data-cache-preview]"), handle, pic, 0, myWornLook(p));
    fillDisc(q("[data-cache-bar-pic]"), handle, pic, 0, myWornLook(p));
  }
  const wearing = on.length ? `Wearing ${on.length}` : "Nothing worn", gear = `Gear ${gearCount(worn)} of ${MAX_GEAR}`;
  q("[data-cache-count]").textContent = `${wearing}. ${gear}.`;
  q("[data-cache-count]").hidden = nothing;
  q("[data-cache-bar-count]").textContent = wearing;
  q("[data-cache-bar-gear]").textContent = gear;
  q("[data-cache-nopic]").hidden = !!wearer() || !gearOwned.length;

  /* The switches others are reached by (accounts only). */
  const flagRow = q("[data-cache-flag]");
  if (flagRow) {
    flagRow.hidden = !owned.some((id) => itemById(id).country);
    q("[data-cache-flag-toggle]").checked = codenameFlagOn(p);
  }
  const showRow = q("[data-cache-show]");
  if (showRow) {
    showRow.hidden = !gearOwned.length;
    q("[data-cache-show-toggle]").checked = showWornOn(p);
  }

  /* Wearing now, and In use: a row for each slot that holds something. */
  const row = (it, act, label) => `<li class="glist__row cache-now"><span class="cache-row__art" aria-hidden="true">${artOf(it, 40)}</span>`
    + `<span class="glist__label cache-row__name">${htmlEscape(itemName(it))}<span class="glist__sub">${htmlEscape(slotName(it))}</span></span>`
    + `<button type="button" class="btn btn--quiet btn--small cache-now__act" data-${act}="${htmlEscape(it.id)}" aria-label="${label}: ${htmlEscape(itemName(it))}">${label}</button></li>`;
  rows(q("[data-cache-now]"), on.map((id) => row(itemById(id), "off", "Take off")));
  rows(q("[data-cache-using]"), [
    ...using.map((id) => row(itemById(id), "off", "Stop using it")),
    ...(board ? [`<li class="glist__row cache-now"><span class="cache-row__art kb-art" data-kb="${htmlEscape(board.key)}" data-kb-view="portrait" data-kb-width="40" aria-hidden="true"></span>`
      + `<span class="glist__label cache-row__name">${htmlEscape(board.name)}<span class="glist__sub">Keyboard</span></span><a class="btn btn--quiet btn--small cache-now__act" href="/keyboard/">Workbench</a></li>`] : []),
  ]);

  paintKits(p, worn, gearOwned.length > 0);
  paintCollection(p, owned, boards, worn, fitted);
  q("[data-cache-tools]").hidden = nothing;
  q("[data-cache-empty]").hidden = !nothing;
  if (QUARTERS) paintRoom(p);
}

/* Rows in a section, which hides with none; drawn only when they changed,
   the focus staying on its row, or going to the next one when its row has
   gone. */
function rows(ul, html) {
  const next = html.join("");
  ul.closest("section").hidden = !html.length;
  if (ul._html === next) return;
  ul._html = next;
  const had = [...ul.children].findIndex((li) => li.contains(document.activeElement));
  ul.innerHTML = next;
  fillPortraits(ul);
  fillKeyboards(ul);
  if (had >= 0) { const to = ul.children[Math.min(had, ul.children.length - 1)]; const b = to && to.querySelector("button, a"); if (b) b.focus(); else focusOn(q("[data-cache-count]")); }
}
function focusOn(el) { if (!el) return; el.tabIndex = -1; el.focus({ preventScroll: true }); }

/* Kits: a card each, with a small picture of what it holds. */
function paintKits(p, worn, any) {
  q("[data-cache-kits]").hidden = !any;
  const el = q("[data-cache-kit-rows]");
  const kits = myKits(p);
  const who = sheetWho();
  /* A set keeps the whole look (social/my-sets.js): its own character, coat and colors are drawn, and it is worn when all of it is on. */
  const looks = kits.map((k) => setLook(k.name, p));
  const next = JSON.stringify([kits, worn, who, looks, myPicture(), myBodyValue(p), myWornLook(p)]);
  if (el._sig === next) return;
  el._sig = next;
  const focus = el.contains(document.activeElement) ? document.activeElement.dataset.kit : "";
  el.innerHTML = kits.map((k, i) => {
    const same = wearingSet(k.name, worn, p);
    const lk = looks[i], pic = lk && lk.pic ? parsePicture(lk.pic) : null, its = pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : who;
    const coat = lk && lk.body ? coatIn(lk.body, its.who) : myCoat(its.who);
    const n = k.worn.length;
    const name = htmlEscape(k.name);
    return `<li class="cache-kit"><span class="cache-kit__pic" aria-hidden="true">${coatSvg(outfitSvg({ ...its, worn: lk ? [...k.worn, ...lk.dyes] : k.worn, size: 72, seed: `kit${i}` }), coat)}</span>`
      + `<span class="cache-kit__name">${name}</span><span class="cache-kit__what">${n === 1 ? "1 thing" : `${n} things`}</span>`
      + `<button type="button" class="btn cache-kit__wear" data-kit="${name}" aria-pressed="${same}" aria-label="${same ? "Wearing" : "Wear"} the kit ${name}">${same ? `${icon("check")}<span>Wearing it</span>` : "<span>Wear it</span>"}</button>`
      + `<button type="button" class="cache-kit__delete" data-kit-delete="${name}" aria-label="Delete the kit ${name}">${icon("trash-2")}</button></li>`;
  }).join("");
  el.hidden = !kits.length;
  if (focus) { const b = el.querySelector(`[data-kit="${CSS.escape(focus)}"]`); if (b) b.focus(); }
}

/* The collection. */
const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function groupsNow(p, owned, boards) {
  const at = cameAt(p), want = plain(find.trim());
  const by = { new: (a, b) => (at.get(b.id) || "").localeCompare(at.get(a.id) || "") || a.name.localeCompare(b.name), name: (a, b) => a.name.localeCompare(b.name), grade: (a, b) => GRADES.indexOf(b.grade) - GRADES.indexOf(a.grade) || a.name.localeCompare(b.name) };
  return GROUPS.filter((g) => !kind || g.key === kind).map((g) => {
    const mine = g.keyboard ? boards.filter((e) => e.slot === g.key).map((e) => ({ id: e.key, name: e.name, grade: e.grade, e }))
      : owned.map(itemById).filter((it) => it.slot === g.key).map((it) => ({ id: it.id, name: itemName(it), grade: it.grade, it }));
    const shown = want ? mine.filter((x) => plain(x.name).includes(want)) : mine;
    /* Flags go by name: a place is looked for, not remembered by the day it was bought. */
    return { ...g, count: mine.length, shown: shown.sort(g.key === "flag" && sort === "new" ? by.name : by[sort]) };
  }).filter((g) => g.shown.length);
}
function tile(x) {
  const id = htmlEscape(x.id), name = htmlEscape(x.name);
  const mark = `<span class="cache-tile__state" data-state></span>`;
  /* A keyboard, or a part of one, opens its sheet: it is fitted on the workbench. */
  if (x.e) return `<li class="cache-tile" id="${id}"><button type="button" class="cache-tile__btn" data-keyboard="${id}" aria-haspopup="dialog"><span class="cache-tile__art kb-art" data-kb="${id}" data-kb-view="portrait" data-kb-width="64" aria-hidden="true"></span><span class="cache-tile__name">${name}</span>${mark}</button></li>`;
  /* A color is held, never worn: its tile opens its sheet, and a part of your picture names it (og/dye.js). */
  if (x.it && x.it.slot === "color") return `<li class="cache-tile" id="${id}"><button type="button" class="cache-tile__btn" data-more="${id}" data-color="${id}" aria-haspopup="dialog"><span class="cache-tile__art" aria-hidden="true">${artOf(x.it, 64)}</span><span class="cache-tile__name">${name}</span>${mark}</button></li>`;
  return `<li class="cache-tile" id="${id}"><button type="button" class="cache-tile__btn" data-wear="${id}" aria-pressed="false"><span class="cache-tile__art" aria-hidden="true">${artOf(x.it, 64)}</span><span class="cache-tile__name">${name}</span>${mark}</button>`
    + `<button type="button" class="cache-tile__info" data-more="${id}" aria-haspopup="dialog" aria-label="About ${name}">${icon("info")}</button></li>`;
}
function paintCollection(p, owned, boards, worn, fitted) {
  const el = q("[data-cache-items]");
  const sig = JSON.stringify([owned, boards.map((e) => e.key), find, kind, sort, [...opened], sheetWho()]);
  if (built !== sig) {
    built = sig;
    const a = document.activeElement, had = a && el.contains(a) ? a.closest(".cache-tile") : null;
    const groups = groupsNow(p, owned, boards);
    el.innerHTML = groups.map((g) => {
      const all = opened.has(g.key) || g.shown.length <= FIRST;
      const h = `cache-${g.key}-h`;
      const how = g.total ? setText(g.title, { have: g.count, of: g.total, done: g.count >= g.total }) : `${g.title}, ${g.count}`;
      return `<section class="cache-group" aria-labelledby="${h}"><h2 class="glist__title" id="${h}">${htmlEscape(how)}</h2><ul class="cache-tiles">${(all ? g.shown : g.shown.slice(0, FIRST)).map(tile).join("")}</ul>`
        + `${all ? "" : `<button type="button" class="btn cache-all" data-cache-all="${g.key}">Show all ${g.shown.length.toLocaleString("en-US")}</button>`}</section>`;
    }).join("");
    const found = groups.reduce((n, g) => n + g.shown.length, 0);
    q("[data-cache-found]").textContent = !find.trim() ? "" : !found ? `Nothing of yours is called ${find.trim()}.` : `${found} found.`;
    if (had) { const b = document.getElementById(had.id); if (b && el.contains(b)) b.querySelector("button").focus({ preventScroll: true }); }
    fillPortraits(el);
    fillKeyboards(el);
  }
  /* What each tile says of itself: written only where it changed. */
  const inUse = new Set(Object.values(myDyes(p)).filter(Boolean).map((c) => `color-${c}`));
  for (const li of el.querySelectorAll(".cache-tile")) {
    const b = li.querySelector(".cache-tile__btn"), id = li.id;
    const it = b.dataset.wear ? itemById(id) : null;
    const isOn = it ? worn.includes(id) : b.dataset.color ? inUse.has(id) : fitted.has(id);
    const text = isOn ? (it && !isUsed(it) ? "Worn" : "In use") : listedHere(id) ? "Listed" : "";
    if (li.dataset.said === text) continue;
    li.dataset.said = text;
    li.toggleAttribute("data-on", isOn);
    if (it) b.setAttribute("aria-pressed", String(isOn));
    b.querySelector("[data-state]").innerHTML = text ? `${isOn ? icon("check") : ""}${text}` : "";
  }
}

/* What you own for your room, while it is shown: the things, the kinds,
   the styles and the frames, each with where it is. */
function paintRoom(p) {
  for (const b of root.querySelectorAll("[data-part]")) b.setAttribute("aria-pressed", String(b.dataset.part === part));
  for (const pnl of root.querySelectorAll("[data-cache-panel]")) pnl.hidden = pnl.dataset.cachePanel !== part;
  const qEl = q("[data-cache-quarters]");
  const mineQ = allEntries(p).filter((e) => e.mine);
  const qFocus = document.activeElement && qEl.contains(document.activeElement) ? document.activeElement.dataset.thing : "";
  /* By the Quarters groups, in their one order (Furniture, Walls and
     floors, Outside, Kinds and styles, Art frames): a group you own
     nothing in does not show. */
  qEl.innerHTML = room.mod.SECTIONS.map((sec) => {
    const mine = mineQ.filter((e) => e.slot === sec.slot);
    if (!mine.length) return "";
    const gid = `cache-${sec.slot}-h`;
    return `<section class="glist ap-rows cache-group" aria-labelledby="${gid}"><div class="glist__group"><h2 class="glist__title" id="${gid}">${htmlEscape(sec.head)}</h2><ul class="glist__rows">`
      + mine.map((e) => `<li id="q-${htmlEscape(e.key)}"><button type="button" class="glist__row cache-row" data-thing="${htmlEscape(e.key)}" aria-haspopup="dialog">`
        + `<span class="cache-row__art qart" data-qart="${htmlEscape(e.key)}" aria-hidden="true"></span>`
        + `<span class="glist__label cache-row__name">${htmlEscape(e.name)}</span>`
        + `<span class="glist__value cache-row__state">${htmlEscape(stateOf(e, p).text)}</span></button></li>`).join("")
      + `</ul></div></section>`;
  }).join("");
  q("[data-cache-quarters-empty]").hidden = mineQ.length > 0;
  if (qFocus) { const b = qEl.querySelector(`[data-thing="${CSS.escape(qFocus)}"]`); if (b) b.focus(); }
  for (const span of qEl.querySelectorAll("[data-qart]")) {
    const e = mineQ.find((x) => x.key === span.dataset.qart);
    if (e) drawEntry(e, 48).then((svg) => { if (span.isConnected) span.innerHTML = svg; });
  }
}

/* The panel. opts.part names the part the page's address asks for
   (quarters, while the room is shown); opts.focusId is the id of a tile
   to bring into view and focus. */
export const mount = definePanel({ root: "[data-cache]", start });

function start(el, opts, scope) {
  root = el;
  status = document.getElementById("cache-status");
  find = ""; kind = ""; sort = "new"; opened = new Set(); built = ""; undo = null;
  part = "you";
  if (QUARTERS) { try { part = sessionStorage.getItem(PART_KEY) === "quarters" ? "quarters" : "you"; } catch {} if (opts.part) part = opts.part === "quarters" ? "quarters" : "you"; }
  const kindSel = q("[data-cache-kind]");
  kindSel.innerHTML = `<option value="">All</option>${GROUPS.map((g) => `<option value="${g.key}">${htmlEscape(g.title)}</option>`).join("")}`;

  scope.on(root, "change", (e) => {
    const w = e.target.closest("[data-cache-show-toggle]");
    if (w) {
      if (!setShowWorn(w.checked)) { say("This browser could not save that. Try again."); w.checked = !w.checked; return; }
      say(w.checked ? "Others see your picture as you dressed it." : "Others see your picture without what you wear.");
      return;
    }
    const f = e.target.closest("[data-cache-flag-toggle]");
    if (f) {
      if (!setCodenameFlag(f.checked)) { say("This browser could not save that. Try again."); f.checked = !f.checked; return; }
      const worn = myWorn().some((id) => itemById(id).country);
      say(f.checked ? (worn ? "Your codename shows the flag you wear." : "Your codename will show a country flag while you wear one.") : "Your codename shows no flag.");
      return;
    }
    if (e.target === kindSel) { kind = kindSel.value; paint(); return; }
    if (e.target.matches("[data-cache-sort]")) { sort = e.target.value; paint(); }
  });
  let typing = 0;
  scope.on(q("[data-cache-find]"), "input", (e) => { clearTimeout(typing); const v = e.target.value; typing = setTimeout(() => { find = v; if (scope.alive) paint(); }, 120); });
  scope.on(q("[data-cache-tools]"), "submit", (e) => e.preventDefault());

  const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
  /* A sale back is made where the coins are kept: by the account service
     once it keeps them, else in this browser. One road for gear, a
     keyboard and a thing of the room. */
  const sellVia = (it) => sellBackWhereKept(it);
  const balanceNow = () => coinsNow().coins;
  /* The row a sheet was opened from may be gone when it closes: a sale
     takes its tile away. */
  const onClose = () => setTimeout(() => { if (scope.alive && (document.activeElement === document.body || !document.activeElement)) focusOn(q("[data-cache-count]")); }, 0);
  const sheet = mountItemSheet({
    art: async (id, o) => (hasPortrait(id) ? portraitSvg(id, (o && o.size) || 112) : itemArtSvg(id, { ...sheetWho(), tight: true, ...o })),
    picture: async (worn, o) => coatSvg(outfitSvg({ ...sheetWho(), worn: withMyDyes(worn), ...o }), myCoat(sheetWho().who)),
    balanceNow,
    buyVia: async () => ({ ok: false, reason: "not-sold" }),
    sellVia,
    say, change,
    onChange: () => paint(),
    onClose,
  });
  const keyboardCtx = { balanceNow, say, changed: () => paint(), onClose, sell: sellVia };
  const quartersCtx = { ...keyboardCtx, sell: (key) => sellVia({ id: key }) };

  scope.on(root, "click", (e) => {
    const sw = e.target.closest("[data-part]");
    if (sw) {
      part = sw.dataset.part === "quarters" ? "quarters" : "you";
      try { sessionStorage.setItem(PART_KEY, part); } catch {}
      paint();
      return;
    }
    const hit = (name) => { const b = e.target.closest(`[data-${name}]`); return b ? b.getAttribute(`data-${name}`) : null; };
    let id;
    if ((id = hit("wear")) != null && sheet) { change(() => (myWorn().includes(id) ? sheet.takeOff(id) : sheet.wear(id))); return; }
    if ((id = hit("off")) != null && sheet) { change(() => sheet.takeOff(id)); return; }
    if ((id = hit("more")) != null && sheet) { sheet.ownIt(id); return; }
    if (e.target.closest("[data-cache-back]")) {
      const back = undo;
      if (back && putBack(back, setWorn)) say("Your picture is as it was.");
      focusOn(q("[data-cache-count]"));
      return;
    }
    if ((id = hit("cache-all")) != null) {
      const sec = e.target.closest("section");
      const n = sec.querySelectorAll(".cache-tile").length, h = sec.getAttribute("aria-labelledby");
      opened.add(id);
      paint();
      const next = document.getElementById(h).closest("section").querySelectorAll(".cache-tile")[n];
      if (next) next.querySelector("button").focus({ preventScroll: true });
      return;
    }
    if (e.target.closest("[data-cache-top]")) { window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); focusOn(q("[data-cache-count]")); return; }
    if ((id = hit("keyboard")) != null) { const en = keyboardEntries(getActive()).find((x) => x.key === id); if (en) openKeyboard(en, keyboardCtx); return; }
    if ((id = hit("thing")) != null && QUARTERS) { const en = allEntries(getActive()).find((x) => x.key === id); if (en) openQuarters(en, quartersCtx); return; }
    if ((id = hit("kit")) != null) { change(() => (wearSet(id) ? `Wearing the kit ${id}.` : "This browser could not save that. Try again.")); return; }
    if ((id = hit("kit-delete")) != null) {
      if (deleteSet(id)) say(`Deleted the kit ${id}.`);
      paint();
      const first = root.querySelector("[data-kit]") || q("[data-cache-kit-save] summary");
      if (first) first.focus();
    }
  });
  scope.on(q("[data-cache-kit-form]"), "submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("cache-kit-name");
    const name = input.value.replace(/\s+/g, " ").trim();
    if (!name) { say("Give the kit a name first."); input.focus(); return; }
    const had = myKits().some((k) => k.name.toLowerCase() === name.toLowerCase());
    if (!had && myKits().length >= 6) { say("Six kits are saved already. Delete one to save another."); return; }
    if (saveSet(name)) {
      say(had ? `Saved the kit ${name} again with what you wear now.` : `Saved the kit ${name}.`);
      input.value = "";
      const d = q("[data-cache-kit-save]");
      d.open = false;
      d.querySelector("summary").focus();
    } else say("This browser could not save that. Try again.");
    paint();
  });

  /* The slim bar, on a phone, while the picture is scrolled away. */
  const stage = q("[data-cache-preview]"), bar = q("[data-cache-bar]");
  if (typeof IntersectionObserver === "function") {
    const io = new IntersectionObserver(([x]) => { bar.hidden = x.isIntersecting || x.boundingClientRect.top > 0; }, { rootMargin: "-64px 0px 0px 0px" });
    io.observe(stage);
    scope.add(() => io.disconnect());
  }

  onMyOutfit(paint, { signal: scope.signal });
  /* Keyboards made with partners (release 307): known once the service has told this page of them. */
  knowPartnerKeyboards().then((count) => { if (count && scope.alive) paint(); });
  scope.on(window, "gt:account", paint);
  /* With accounts, the items the service holds for you, so a purchase or
     a trade made on another device is here at once (social/trade-sync.js:
     it saves them into the profile, which repaints this page), and which
     of them you have listed. */
  if (ACCOUNTS) {
    const refresh = () => import("../social/trade-sync.js").then((m) => m.refreshFromService()).then((view) => {
      if (scope.alive && view) paint();
    }).catch(() => {});
    refresh();
    scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  }
  /* Arrived at a thing ("#<item id>", or "#q-<key>" for one of the room):
     its group opens as far as it, and it comes into view. */
  if (opts.focusId) {
    let to = document.getElementById(opts.focusId);
    if (!to) {
      const g = GROUPS.find((x) => (x.keyboard ? keyboardEntries(getActive()).some((e) => e.key === opts.focusId && e.slot === x.key) : (itemById(opts.focusId) || {}).slot === x.key));
      if (g) { opened.add(g.key); paint(); to = document.getElementById(opts.focusId); }
    }
    if (to) { to.scrollIntoView({ block: "center" }); const b = to.querySelector("button"); if (b) b.focus({ preventScroll: true }); }
  }
}
