/* The one sheet for every thing (release 196, made the shared sheet of the
   four places in release 301, WQ4; plans/wave-quarters.md, "The four
   places as one system", D25). The Supply Depot, Your cache, the
   Trading Post and Your quarters open this sheet and no other when a
   thing is pressed (partials/you/item-sheet.njk).

   What it shows, top to bottom: its name (the sheet's title), with the
   i beside Close; the thing large; its grade in a word; its price with
   the coin drawing, and the coins left after or still to go; its state;
   one short line, only for what must be known before the press; and its
   buttons, two to a row, each with its icon (the main one first, across
   the row when their number is odd). Buttons may wrap to two lines; text
   is never cut off. What explains (where it goes, how it came, what the
   Shop asks) is behind the i (the owner, December 22, 2026).

   This file has two layers.

     sheetCore()       the sheet itself: show(spec) fills it from a plain
                       description of one thing (the Trading Post and
                       Your quarters give theirs), close(), and the way
                       back to what was pressed.
     mountItemSheet(o) the gear of the Depot and the Cache on top of it:
                       a thing not yet yours (Try on, Buy), yours (Wear
                       or Take off, Sell back, List on the Trading Post),
                       and the steps after each, in the same sheet.
                       The Supply Depot passes keepOut: it shows only
                       what is for sale, so a thing bought leaves its
                       shelf; the sheet says what coins are left and
                       offers Wear it or Use it, once, right after the
                       purchase. A thing you own, pressed there, goes to
                       Your cache.

   A spec: { name, pic (html, or a function giving a promise of it),
   wide (a scene, not a square), swap (two things side by side), ring (dashed: only tried on), grade, by
   ({ name, href }: whose it is), lead (a word before the price), price
   (coins), priceText (words instead of coins),
   state, line, about [lines behind the i], buttons [{ label, act, href,
   icon, on, wish }], wish (the thing's id, when no button carries it),
   ledger (its rows over the buttons, social/ledger.js buyRows), rows
   [{ label, href }] (places to go, on a sheet that is only read),
   extra (an element the page keeps its form in), focus (a
   selector inside the sheet), onPic(host) (once it is drawn), onAct(act),
   onClose() }. */

import { DYE_PARTS, dyeId } from "../og/dye.js";
import { previewLabel, playPreview, stopPreview, SOUND_OFF } from "./try-preview.js";
import { getActive } from "../profiles.js";
import { itemById, priceOf, forSale, owns, ownedIds, tryOn, depotOf, purchasesOf, cleanTrade, SEASON_NAMES, SEASON_WHEN, GRADE_NAMES, FEATS } from "../engine/depot.js";
import { tradable } from "../engine/trading-post.js";
import { myWorn, myKits, mySellable, setWorn, toggleItem } from "./my-outfit.js";
import { listedHere } from "./purse-kept.js";
import { toggleWish, wishButton } from "./wishlist-kept.js";
import { GIFT_EVENT, giftButton } from "./gift-button.js";
import { flagOfText } from "../engine/countries.js";
import { htmlEscape } from "../util/dom.js";
import { buyRows, ledgerHtml } from "./ledger.js";
import { icon } from "../util/icons.js";
import { quartersShown } from "../util/quarters-switch.js";
import { reducedMotion } from "../util/motion.js";

const n = (v) => Number(v).toLocaleString("en-US");
/* The icon beside each button's words: by what it does, or where it goes. */
const ICONS = {
  buy: "buy", try: "eye", preview: "play", keepon: "check", unkeep: "x", untry: "x", missions: "missions",
  wear: "wear", wearnow: "wear", off: "x", use: "check", place: "check", away: "x", hide: "eye-off",
  sell: "undo-2", sold: "undo-2", keep: "x", done: "check", close: "x",
  take: "switch", offer: "offer", accept: "check", counter: "offer", decline: "x", withdraw: "undo-2",
};
const PLACES = [["/you/trades/", "trades"], ["/you/missions/", "missions"], ["/you/shop/", "shop"], ["/you/items/", "items"], ["/you/room/", "quarters"], ["/stats/", "achievements"], ["/keyboard/", "workbench"], ["/settings/sound/", "sound"]];
const iconOf = (b) => b.icon || (b.act === "wish" ? "heart" : "") || ICONS[b.act] || (PLACES.find(([h]) => (b.href || "").startsWith(h)) || [])[1] || "chevron-right";
const lower = (s) => s.replace(/^./, (c) => c.toLowerCase());
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
const list = (names) => (names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and "));
const longDay = (iso) => { const d = new Date(iso); return Number.isFinite(+d) ? d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : ""; };
/* An item in a sentence: "the Rope frame", "the flag of France". */
export const theItem = (it) => (it.country ? flagOfText(it.country) : `the ${it.name}`);
/* A thing's name as a title. */
export const itemName = (it) => (it.country ? cap(flagOfText(it.country).replace(/^the /, "")) : it.name);
const yourItem = (it) => (it.country ? flagOfText(it.country) : `your ${lower(it.name)}`);
/* The kinds drawn in the picture; the rest are shown alone. */
const IN_PICTURE = new Set(["head", "face", "neck", "back", "flag", "frame", "bandana", "look"]);
/* Gear is worn; these are used: a background, a cursor, a nameplate and
   an effect are not on the body, so no page calls them worn. */
const USED = new Set(["background", "cursor", "nameplate", "effect"]);
/* An effect plays for 3 seconds (lib/og/depot-anchors.js EFFECT_CSS). */
const FX_MS = 3100;
export const isUsed = (it) => !!it && USED.has(it.slot);
/* Where each kind of gear goes, in a line. */
const WHERE = {
  head: "Goes on your head.",
  face: "Goes on your face, and shows on every picture.",
  neck: "Goes at your neck.",
  back: "Goes on your back.",
  flag: "Flies beside your picture, in place of any other flag.",
  frame: "Frames your picture.",
  bandana: "Ties on your picture.",
  color: "Colors your bandana, a hat's cloth, or a scarf.",
  look: "Part of your look, not gear: it never counts toward the four.",
  background: "Goes behind your picture and name, at the head of the You page.",
  cursor: "Your cursor in the typing test.",
  nameplate: "What your name sits on, under your picture on the You page.",
  effect: "Plays once on the results card when you set a new personal best.",
  /* site.quarters.shown (put away on December 20, 2026): with the room away, the keyboard's line names where it shows now. */
  keyboard: quartersShown() ? "A whole keyboard, for the desk of your room." : "A whole keyboard. It dresses the keyboard under your typing text and the key map in Stats.",
};

/* Where a kind of gear goes, for the pages that show gear outside the
   gear's own sheet (the Trading Post). */
export const whereOfGear = (it) => (it.slot === "keyboard" && it.group !== "boards" && !it.partner ? "A part for your keyboard. You fit it on the workbench." : WHERE[it.slot] || "");

/* The button that shows a thing before it is yours: on you, or what it
   does when a picture cannot wear it. Null for one with nothing to show. */
export const tryButton = (id) => { const it = itemById(id); if (!it) return null; if (IN_PICTURE.has(it.slot) || it.slot === "color") return { label: "Try on", act: "try" }; const l = previewLabel(id); return l ? { label: l, act: "preview" } : null; };

const cores = new WeakMap();
/* The sheet itself, or null on a page without it. One for the page. */
export function sheetCore() {
  const dlg = document.getElementById("item-sheet");
  if (!dlg) return null;
  if (cores.has(dlg)) return cores.get(dlg);
  const $ = (sel) => dlg.querySelector(sel);
  const title = $("#item-sheet-title"), pic = $("[data-item-pic]"), meta = $("[data-item-meta]"), priceEl = $("[data-item-price]"), stateEl = $("[data-item-state]");
  const lineEl = $("[data-item-line]"), extraBox = $("[data-item-extra]"), btns = $("[data-item-buttons]"), rows = dlg.querySelector("[data-item-rows]"), info = $("[data-item-info]"), about = $("[data-item-about]");
  const marks = $("[data-item-marks]"), icons = $("[data-item-icons]"), by = $("[data-item-by]"), ledger = $("[data-item-ledger]");
  let spec = null, opener = null, ticket = 0, copies = 0, shown = null;

  const coin = () => {
    const el = marks && marks.content.firstElementChild;
    if (!el) return "";
    const id = `is${++copies}`;
    return el.outerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
  };
  const icon = (name) => { const el = icons && icons.content.querySelector(`[data-icon="${name}"]`); return el ? el.innerHTML : ""; };
  /* The i: what explains the thing, shown over the picture's place and
     put away by the same press. */
  const tell = (on) => { about.hidden = !on; info.setAttribute("aria-expanded", String(on)); };
  const text = (el, v) => { el.textContent = v || ""; el.hidden = !v; };
  const parkExtra = () => { for (const k of [...extraBox.children]) (k._home || document.body).append(k); };

  async function drawPic(s) {
    const t = ++ticket;
    stopPreview();
    pic.classList.remove("item-sheet__pic--wide");
    pic.classList.toggle("item-sheet__pic--try", !!s.ring);
    pic.classList.toggle("item-sheet__pic--scene", !!s.wide);
    pic.classList.toggle("item-sheet__pic--swap", !!s.swap);
    /* The thing just bought lands in the sheet, once. The drawing already
       there stays until the next is ready, so the sheet never jumps. */
    if (s.name !== shown) pic.innerHTML = "";
    shown = s.name;
    let svg = "";
    try { svg = typeof s.pic === "function" ? await s.pic() : s.pic || ""; } catch { svg = ""; }
    if (t !== ticket) return;
    pic.innerHTML = svg;
    pic.classList.toggle("item-sheet__pic--got", /^Bought/.test(s.state || ""));
    if (s.onPic) s.onPic(pic);
  }

  /* Behind the i, with accounts: how many people wish for a thing, once
     three do. */
  async function tellCount(s) {
    const id = s.wish || (s.buttons || []).map((x) => x.wish).find(Boolean);
    if (!id || !document.querySelector('meta[name="gt-api"]')) return;
    const c = (await (await import("../net/wishlist-api.js")).wishCounts())[id];
    if (!c || spec !== s) return;
    const p = document.createElement("p");
    p.textContent = `${n(c)} people wish for this.`;
    const grid = about.querySelector(".act-grid");
    if (grid) grid.before(p); else about.append(p);
    info.hidden = false;
  }

  function buttonHtml(b, main = false) {
    const cls = `btn${main ? " btn--primary" : ""}`, inner = `${icon(iconOf(b))}<span>${htmlEscape(b.label)}</span>`;
    return b.href ? `<a class="${cls}" href="${htmlEscape(b.href)}"${b.act ? ` data-act="${htmlEscape(b.act)}"` : ""}>${inner}</a>`
      : `<button type="button" class="${cls}" data-act="${htmlEscape(b.act)}"${b.on == null ? "" : ` aria-pressed="${!!b.on}"`}>${inner}</button>`;
  }
  /* Fill the sheet from a spec and open it, or change what it shows.
     `aside` is the buttons that stand behind the i, under its words. */
  function show(next) {
    spec = next;
    parkExtra();
    title.textContent = spec.name || "";
    text(meta, spec.grade);
    if (spec.price != null) { priceEl.innerHTML = `${spec.lead ? `<span>${htmlEscape(spec.lead)}</span> ` : ""}${coin()}<b>${n(spec.price)}</b>`; priceEl.hidden = false; }
    else if (spec.priceText) { priceEl.innerHTML = `<b>${htmlEscape(spec.priceText)}</b>`; priceEl.hidden = false; }
    else { priceEl.innerHTML = ""; priceEl.hidden = true; }
    text(stateEl, spec.state);
    /* In Trades: whose it is, and the way to their page. */
    by.innerHTML = spec.by ? `<a href="${htmlEscape(spec.by.href)}"><span>${htmlEscape(spec.by.name)}</span>${icon("chevron-right")}</a>` : "";
    by.hidden = !spec.by;
    const told = (spec.about || []).filter(Boolean);
    const aside = spec.aside || [];
    about.innerHTML = told.map((t) => `<p>${htmlEscape(t)}</p>`).join("") + (aside.length ? `<div class="act-grid">${aside.map((b) => buttonHtml(b)).join("")}</div>` : "");
    info.hidden = !told.length && !aside.length;
    tell(false);
    text(lineEl, spec.line);
    ledger.innerHTML = ledgerHtml(spec.ledger || [], coin);
    ledger.hidden = !(spec.ledger || []).length;
    if (spec.extra) { if (!spec.extra._home) spec.extra._home = spec.extra.parentNode; extraBox.append(spec.extra); spec.extra.hidden = false; }
    extraBox.hidden = !spec.extra;
    const bs = spec.buttons || [];
    btns.innerHTML = bs.map((b, i) => buttonHtml(b, i === 0)).join("");
    btns.hidden = !bs.length;
    btns.classList.toggle("act-grid--odd", bs.length % 2 === 1);
    const to = spec.rows || [];
    rows.innerHTML = to.map((r) => `<li><a class="glist__row" href="${htmlEscape(r.href)}"><span class="glist__label">${htmlEscape(r.label)}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></a></li>`).join("");
    rows.hidden = !to.length;
    tellCount(spec);
    drawPic(spec);
    if (!dlg.open) {
      const a = document.activeElement;
      opener = { el: a, sel: selectorOf(a) };
      dlg.showModal();
    }
    const f = spec.focus ? dlg.querySelector(spec.focus) : null;
    (f || title).focus();
  }
  /* The way back is kept as a selector too: the page may draw its
     cards again while the sheet is open. */
  const KEYS = ["try", "seeK", "buy", "more", "wear", "keyboard", "seeQ", "buyQ", "qSee", "thing"];
  function selectorOf(a) {
    if (!a || !a.dataset) return "";
    const k = KEYS.find((x) => a.dataset[x] != null);
    if (k) return `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(a.dataset[k])}"]`;
    return a.id ? `#${CSS.escape(a.id)}` : "";
  }
  function close() { if (dlg.open) dlg.close(); }
  /* What a thing does (social/try-preview.js), in the picture's place. The
     button pressed keeps the focus, so it can be pressed again. */
  async function play(id, o) {
    const s = spec, t = ++ticket;
    pic.classList.remove("item-sheet__pic--try", "item-sheet__pic--scene");
    let said = "";
    let lost = false;
    try { said = await playPreview(id, pic, o); } catch { lost = true; said = "That could not be shown. Try again."; }
    if (t !== ticket || spec !== s) return;
    /* Played by itself and lost on the way: the still drawing stands. */
    if (lost && o.first) { drawPic(s); return; }
    if (said === SOUND_OFF) { show({ ...s, line: said, buttons: [...(s.buttons || []), { label: "Sound settings", href: "/settings/sound/#pref-soundTheme" }], focus: "[data-act=preview]" }); return; }
    if (said) text(lineEl, said);
    /* An effect ends on a nearly empty frame, so its picture comes back. */
    if (pic.querySelector('[data-fx="play"]')) setTimeout(() => { if (t === ticket && spec === s) drawPic(s); }, FX_MS);
  }
  dlg.addEventListener("close", () => {
    ticket++;
    stopPreview();
    pic.innerHTML = "";
    parkExtra();
    const s = spec, was = opener;
    spec = null; opener = null;
    if (s && s.onClose) s.onClose();
    const back = was && was.el && was.el.isConnected ? was.el : was && was.sel ? document.querySelector(was.sel) || (was.sel.startsWith("[data-buy") ? document.querySelector(was.sel.replace("data-buy", "data-try")) : null) : null;
    if (back) back.focus();
  });
  dlg.addEventListener("click", async (e) => {
    if (e.target === dlg) { close(); return; }
    if (e.target.closest("[data-item-close]")) { close(); return; }
    if (e.target.closest("[data-item-info]")) { tell(about.hidden); return; }
    const b = e.target.closest("[data-act]");
    if (!b || !spec) return;
    const act = b.dataset.act;
    /* On the wishlist, or off it, from any thing's sheet. */
    if (act === "wish") {
      const at = spec.buttons.findIndex((x) => x.act === "wish"), id = at < 0 ? "" : spec.buttons[at].wish, r = toggleWish(id);
      if (!r.ok) { text(lineEl, r.text); return; }
      spec.buttons[at] = wishButton(id);
      b.setAttribute("aria-pressed", String(r.on));
      b.querySelector("span").textContent = spec.buttons[at].label;
      return;
    }
    /* Given to a friend, in this sheet; Go back shows it as it was. */
    if (act === "gift") {
      const was = spec, { id, from } = [...spec.buttons, ...(spec.aside || [])].find((x) => x.act === "gift").gift;
      const m = await import("./gift-sheet.js");
      if (spec === was) m.startGift(core, id, from, { back: () => core.show(was), given: () => window.dispatchEvent(new CustomEvent(GIFT_EVENT)) });
      return;
    }
    if (act === "close" || act === "done") { close(); return; }
    if (spec.onAct) await spec.onAct(act, b);
  });
  const redraw = (patch) => { if (spec) { spec = { ...spec, ...patch }; drawPic(spec); } };
  const core = { show, close, play, icon, redraw, el: dlg, get open() { return dlg.open; }, get spec() { return spec; }, set: (patch) => { if (spec) show({ ...spec, ...patch }); } };
  cores.set(dlg, core);
  return core;
}

/* The sheet for gear: the Depot's and the Cache's. The page gives what
   differs: how to draw (`art` for an item alone, `picture` for your
   character wearing a list), the balance, and how a purchase or a sale
   is made (in this browser, or by the account service once the Trading
   Post keeps your coins). */
export function mountItemSheet(o) {
  const core = sheetCore();
  if (!core) return null;
  const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
  let cur = null, busy = false;
  const gradeOf = (it) => [GRADE_NAMES[it.grade], it.season ? `${SEASON_NAMES[it.season]} only` : ""].filter(Boolean).join(", ");
  const alone = (it) => () => o.art(it.id, { size: 160, seed: "is" });
  const base = (it, over) => ({
    name: itemName(it), grade: gradeOf(it), price: priceOf(it), priceText: FEATS[it.id] ? FEATS[it.id].how : "", about: [WHERE[it.slot]],
    pic: alone(it), onAct: (act) => act_(act), onClose: () => { cur = null; if (o.onClose) o.onClose(); },
    ...over,
  });

  /* A thing not yet yours: its picture alone, Try on (in the picture) and Buy. */
  function tryIt(id, ready, trying = false) {
    const it = itemById(id);
    const p = getActive();
    if (!it || !p) return;
    if (owns(p, id)) {
      if (o.keepOut) location.assign(`/you/items/#${id}`); else ownIt(id);
      return;
    }
    cur = { id, mode: "try" };
    const isColor = it.slot === "color";
    const wearable = IN_PICTURE.has(it.slot) || isColor;
    /* On the stage of the Shop (o.stage), with what is kept on there. A color is tried on your own picture alone. */
    const stage = isColor ? null : o.stage, kept = !!stage && stage.has(id);
    if (kept) trying = true;
    const r = isColor ? { worn: inColor(myWorn(p), id), replaced: [] } : kept ? { worn: stage.worn(), replaced: [] } : tryOn(stage ? stage.worn() : myWorn(p), id, stage ? [...ownedIds(p), ...stage.ids()] : ownedIds(p));
    const price = priceOf(it), bal = o.balanceNow();
    const instead = trying ? r.replaced.map((x) => yourItem(itemById(x))) : [];
    const about = [WHERE[it.slot]], buttons = [];
    if (instead.length) about.push(`In place of ${list(instead)}.`);
    const shows = previewLabel(id);
    if (wearable && !trying) buttons.push({ label: "Try on", act: "try" });
    else if (kept) buttons.push({ label: "Take it off", act: "unkeep" });
    else if (trying && stage) buttons.push({ label: "Keep it on", act: "keepon" });
    else if (shows) buttons.push({ label: shows, act: "preview" });
    const over = { state: trying ? "Trying on" : "", line: "" };
    if (!forSale(it, new Date())) {
      if (FEATS[id]) about.push("Earned, never sold."); else over.line = "Not on sale today.";
      if (!FEATS[id]) { over.price = null; over.priceText = ""; }
    } else {
      over.price = null; over.ledger = buyRows(price, bal);
      if (bal < price && o.comingNow && o.comingNow()) over.line = o.comingNow();
      buttons.unshift(bal < price ? { label: "Earn coins", act: "missions" } : { label: "Buy", act: "buy" });
    }
    const w = wishButton(id), g = !over.line && bal >= price ? giftButton(id, "shop") : null;
    if (w) buttons.push(w);
    if (g) over.aside = [g];
    if (!buttons.length) buttons.push({ label: "Close", act: "close" });
    if (trying) about.push("Only a preview.");
    const opening = !core.open;
    core.show(base(it, {
      ...over, about, buttons,
      ring: trying, pic: trying ? () => o.picture(r.worn, { size: 200, seed: "is" }) : alone(it),
      focus: trying && stage ? "[data-act=keepon], [data-act=unkeep]" : ready || trying ? "[data-act=buy]" : "",
    }));
    /* An effect is hard to judge from a still, so it plays once as its
       sheet opens (the owner, December 23, 2026), then shows its picture. */
    if (opening && !trying && it.slot === "effect" && !reducedMotion()) core.play(id, { first: true });
  }

  /* What you wear with a color tried on every part that takes one: the
     bandana, and the hat or the scarf you wear if its cloth takes color. A
     Depot bandana is left off, so that the color shows. */
  const inColor = (worn, id) => { const c = id.replace(/^color-/, ""); return [...worn.filter((x) => !x.startsWith("band-")), ...DYE_PARTS.map((part) => dyeId(part, c))]; };

  /* A thing of yours. */
  function ownIt(id, said) {
    const it = itemById(id);
    const p = getActive();
    if (!it || !p) return;
    cur = { id, mode: "own" };
    const worn = myWorn(p);
    const on = worn.includes(id);
    const s = mySellable(id);
    /* A thing listed in Trades is promised to whoever takes it: it is not
       sold back, nor listed twice, while the listing stands. What was
       earned is never listed. */
    const listed = ACCOUNTS && listedHere(id);
    /* A color is put on a part where your picture is made. */
    const buttons = [it.slot === "color" ? { label: "Your picture", href: "/you/picture/#bandana" } : on ? { label: isUsed(it) ? "Stop using it" : "Take it off", act: "off" } : { label: isUsed(it) ? "Use it" : "Wear it", act: "wear" }];
    const g = listed || !tradable(id) ? null : giftButton(id, "mine");
    if (g) buttons.push(g);
    if (s.ok && !listed) buttons.push({ label: `Sell for ${n(s.coins)}`, act: "sell" });
    if (listed) buttons.push({ label: "See your listing", href: "/you/trades/" });
    else if (ACCOUNTS && tradable(id) && (s.ok || s.reason === "cooldown" || s.reason === "gift")) buttons.push({ label: "List in Trades", href: `/you/trades/#list-${id}` });
    let note = "";
    if (listed) note = "Take the listing down to sell it back.";
    else if (!s.ok) note = s.reason === "earned" ? "Earned gear is never sold back." : s.reason === "gift" ? "A gift is never sold back." : s.reason === "cooldown" ? `Just received in a trade. It can be sold back ${longDay(s.ready) === longDay(new Date().toISOString()) ? "later today" : `on ${longDay(s.ready)}`}.` : "";
    /* What it would take the place of, said before the press. */
    const instead = on ? [] : tryOn(worn, id, ownedIds(p)).replaced.map((x) => yourItem(itemById(x)));
    core.show(base(it, {
      price: null, priceText: "", state: listed ? "Listed in Trades" : on ? (isUsed(it) ? "In use" : "Worn") : "",
      line: said || (instead.length ? `Takes the place of ${list(instead)}.` : ""), about: [WHERE[it.slot], cameHow(p, it), note],
      pic: () => (IN_PICTURE.has(it.slot) ? o.picture(on ? worn : tryOn(worn, id, ownedIds(p)).worn, { size: 200, seed: "is" }) : o.art(it.id, { size: 160, seed: "is" })),
      buttons,
    }));
  }
  function cameHow(p, it) {
    if (FEATS[it.id] && !purchasesOf(depotOf(p)).some((b) => b.id === it.id)) return `${FEATS[it.id].how}.`;
    const dep = depotOf(p);
    let best = null;
    for (const b of purchasesOf(dep)) if (b.id === it.id && (!best || b.at >= best.at)) best = { at: b.at, price: b.price };
    for (const [tid, t] of Object.entries(dep.trades)) { const c = cleanTrade(tid, t); if (c && c.in.includes(it.id) && (!best || c.at > best.at)) best = { at: c.at, trade: true, gift: c.gift === "got" ? c.handle || true : null }; }
    if (!best) return "Yours.";
    const day = longDay(best.at);
    if (best.gift) return `A gift${best.gift === true ? "" : ` from ${best.gift}`}${day ? `, on ${day}` : ""}.`;
    return best.trade ? `Came in a trade${day ? ` on ${day}` : ""}.` : `Bought${day ? ` on ${day}` : ""} for ${n(best.price)} GuerillaCoin.`;
  }

  /* Sell it back? */
  function askSell() {
    const it = itemById(cur.id);
    const s = mySellable(cur.id);
    if (!s.ok) { ownIt(cur.id); return; }
    cur = { id: cur.id, mode: "sell" };
    const again = forSale(it, new Date()) ? `Buying it again costs ${n(priceOf(it))}.` : it.season ? `It is sold again ${SEASON_WHEN[it.season]}.` : "";
    core.show(base(it, {
      state: "Sell it back?", price: s.coins, priceText: "", line: [whereItIs(it), again].filter(Boolean).join(" "),
      about: ["It leaves your items and your picture."],
      buttons: [{ label: "Sell it", act: "sold" }, { label: "Keep it", act: "keep" }], focus: "[data-act=sold]",
    }));
  }

  /* Where a thing is now, for the question before a sale. */
  function whereItIs(it) {
    const on = myWorn().includes(it.id);
    const kits = myKits().filter((k) => k.worn.includes(it.id)).map((k) => k.name);
    const inKits = kits.length ? `it is in the ${kits.length === 1 ? "kit" : "kits"} ${list(kits)}` : "";
    const using = on ? `You are ${isUsed(it) ? "using" : "wearing"} it` : "";
    return using && inKits ? `${using}, and ${inKits}.` : using || inKits ? `${cap(using || inKits)}.` : "";
  }
  function takeOff(id) {
    const it = itemById(id);
    return toggleItem(id).ok ? `${isUsed(it) ? "Stopped using" : "Took off"} ${yourItem(it)}.` : "This browser could not save that. Try again.";
  }

  async function act_(act) {
    if (!cur || busy) return;
    const it = itemById(cur.id);
    if (act === "try") { tryIt(cur.id, false, true); return; }
    if (act === "keepon" || act === "unkeep") {
      if (act === "keepon") o.stage.keep(cur.id); else o.stage.drop(cur.id);
      core.close();
      return;
    }
    if (act === "preview") { await core.play(cur.id, { picture: () => o.picture(myWorn(), { size: 96, seed: "tp" }) }); return; }
    if (act === "missions") { location.href = "/you/missions/"; return; }
    if (act === "keep") { ownIt(cur.id); return; }
    if (act === "sell") { askSell(); return; }
    /* Right after a purchase: worn or used from here, in the same sheet,
       which then shows it on. */
    if (act === "wearnow") {
      const text = wearIt(cur.id);
      const ok = myWorn().includes(cur.id);
      if (ok && o.say) o.say(text);
      core.show(base(it, {
        state: ok ? (isUsed(it) ? "In use" : "Worn") : "Bought", price: null, priceText: "", line: text, pic: () => afterPic(it),
        buttons: [ok ? { label: "Done", act: "done" } : { label: isUsed(it) ? "Use it" : "Wear it", act: "wearnow" }, { label: "Your items", href: `/you/items/#${it.id}` }], focus: "[data-act=done]",
      }));
      if (o.onChange) o.onChange();
      return;
    }
    if (act === "wear" || act === "off") {
      const go = () => (act === "wear" ? wearIt(it.id) : takeOff(it.id));
      if (o.change) o.change(go);
      else { const text = go(); if (o.say) o.say(text); }
      core.close();
      return;
    }
    if (act === "buy") {
      busy = true;
      const r = await o.buyVia(it, { waiting: (t) => core.set({ line: t, focus: "[data-act=buy]" }) });
      busy = false;
      if (!r.ok) {
        const line = r.reason === "short" ? "Not enough coins for that yet. Missions, achievements, and supply drops earn more."
          : r.reason === "not-sold" ? `${cap(theItem(it))} is not on sale today.`
          : r.reason === "service" ? `${r.text} Nothing was spent.` : "This browser could not save that, so nothing was spent. Try again.";
        core.set({ line, buttons: [{ label: "Close", act: "close" }], focus: "" });
        return;
      }
      if (o.keepOut) {
        if (o.say) o.say(`Bought ${theItem(it)}. It is in Your items.`, true);
        cur = { id: it.id, mode: "after" };
        const off = tryOn(myWorn(), it.id, ownedIds(getActive())).replaced.map((x) => yourItem(itemById(x)));
        core.show(base(it, {
          state: "Bought", lead: "You have", price: o.balanceNow(), priceText: "", pic: () => afterPic(it),
          line: off.length ? `In place of ${list(off)}.` : "", about: ["It is in Your items."],
          buttons: [{ label: isUsed(it) ? "Use it" : "Wear it", act: "wearnow" }, { label: "Done", act: "done" }], focus: "[data-act=wearnow]",
        }));
        if (o.onChange) o.onChange();
        return;
      }
      if (o.say) o.say(`Bought ${theItem(it)}. It is in Your items.`);
      ownIt(it.id, "Bought.");
      if (o.onChange) o.onChange();
      return;
    }
    if (act === "sold") {
      busy = true;
      const r = await o.sellVia(it);
      busy = false;
      const line = r.ok ? `Sold back ${theItem(it)} for ${n(r.coins)} GuerillaCoin.`
        : r.reason === "service" ? `${r.text} Nothing changed.` : r.reason === "cooldown" ? "Just received in a trade. It can be sold back a day after it came." : "That could not be sold back, so nothing changed. Try again.";
      if (r.ok && o.say) o.say(line);
      cur = { id: it.id, mode: "after" };
      core.show(base(it, { state: r.ok ? "Sold back" : "Not sold back", price: null, priceText: "", line, buttons: [{ label: "Done", act: "done" }], pic: () => (IN_PICTURE.has(it.slot) ? o.picture(myWorn(), { size: 200, seed: "is" }) : o.art(it.id, { size: 160, seed: "is" })) }));
      if (o.onChange) o.onChange();
    }
  }

  /* After a purchase: on you, when it is worn; alone, when it is used. */
  const afterPic = (it) => (IN_PICTURE.has(it.slot) ? o.picture(tryOn(myWorn(), it.id, ownedIds(getActive())).worn, { size: 200, seed: "is" }) : o.art(it.id, { size: 160, seed: "is" }));

  /* Wear it, by the wearing rules: a fifth piece of gear takes the place
     of the last one (B13), and the line names what came off. */
  function wearIt(id) {
    const p = getActive();
    const it = itemById(id);
    const r = tryOn(myWorn(p), id, ownedIds(p));
    if (!setWorn(r.worn)) return "This browser could not save that. Try again.";
    const off = r.replaced.map((x) => yourItem(itemById(x)));
    return `${isUsed(it) ? "Using" : "Wearing"} ${it.country ? flagOfText(it.country) : lower(it.name)}${off.length ? `, in place of ${list(off)}` : ""}.`;
  }

  return { tryIt, ownIt, wear: wearIt, takeOff, core, get open() { return core.open; }, get id() { return cur && cur.id; } };
}

/* A sale back, made where your coins are kept: by the account service
   once the Trading Post keeps them (POST /trade/sell), else in this
   browser. { ok, reason, coins, balance, text }. */
export async function sellBackWhereKept(it) {
  const { sellItem, recordSold } = await import("./my-outfit.js");
  if (document.querySelector('meta[name="gt-api"]')) {
    const m = await import("./trade-sync.js");
    const w = await m.whereCoinsAre();
    if (w.where === "unknown") return { ok: false, reason: "service", text: w.text };
    if (w.where === "service") {
      try {
        const api = await import("../net/trade-api.js");
        try {
          const v = await api.sellTrade(it.id);
          m.fold(v);
          recordSold(it.id, v.sold ? v.sold.coins : undefined);
          return { ok: true, coins: v.sold ? v.sold.coins : 0, balance: v.coins };
        } catch (e) { return { ok: false, reason: "service", text: api.tradeErrorText(e) }; }
      } catch { return { ok: false, reason: "service", text: "The service could not be reached. Check your connection and try again." }; }
    }
  }
  return sellItem(it.id);
}
