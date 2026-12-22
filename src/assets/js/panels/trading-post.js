/* Trades, /you/trades/ (src/you-trading-post.njk). Builds with accounts
   only, mounted by pages/you-boot.js.

   Signed out: the way in (pages/account-panel.js shows it), and what is
   listed for everyone, which anyone may read (GET /trade/listings, with no
   codename in it).

   Signed in: the first visit brings this browser's gear and coins to the
   account service, once, and every visit reports new missions and
   supply drops (social/trade-sync.js). Then GET /trade draws:
     - your coins, and what is on the way
     - For you: the listings that ask for something you have ready
     - Listed now: everyone's listings you may see, as cards that say what
       is wanted and what the Shop asks; Find, Kind and Sort once there
       are more than a few. With none, that said plainly and the ways on
     - Yours, in three parts: Listings, Offers (to you and from you) and
       Finished, each trade with what went each way
   A listing and an offer open the one sheet for every thing
   (social/item-sheet.js), and the trade is asked about once more in that
   same sheet before it is sent; the service makes it in one batch, or
   refuses and says why. Each finished trade comes into the profile
   (engine/depot.js), so Your items and the Shop follow at once. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $, $$, htmlEscape } from "../util/dom.js";
import { getActive } from "../profiles.js";
import { ITEMS, itemById } from "../engine/depot.js";
import { GRADE_NAMES, LISTING_CAP, MAX_COINS, bandText, capLine, coinCap, comingOf, comingText, cooldownText, daysUntil, ready, shopPrice, termsText, tradable } from "../engine/trading-post.js";
import { codenameNode, codenameText } from "../social/rank-tag.js";
import { parsePicture } from "../og/picture.js";
import { itemArtSvg } from "../og/outfit.js";
import { hasPortrait, portraitSvg, portraitMark, fillPortraits } from "../util/shop-portrait.js";
import { fold, openTradingPost } from "../social/trade-sync.js";
import { sheetCore, whereOfGear } from "../social/item-sheet.js";
import { THINGS, FRAMES, PREFIX } from "../engine/quarters.js";
import { quartersShown, isQuartersId } from "../util/quarters-switch.js";
import { icon } from "../util/icons.js";
import { room } from "./quarters-part.js";
import { definePanel } from "./host.js";
import { isKeyboardId, sheetPic, fillKeyboards } from "../keyboards/draw.js";

/* site.quarters.shown (put away on December 20, 2026): the room's drawings
   are loaded only while the room is shown. With it off, every listing,
   offer and held thing that is a room thing or pet ("q:") is left out of
   what this page shows, counts and offers. The account service leaves
   them out too, and counts none toward the ten listings. */
const QUARTERS = quartersShown();
const infoOfKey = (k) => room.mod.infoOfKey(k);
const drawEntry = (e, n) => room.mod.drawEntry(e, n);
const isRoomTerms = (t) => !!(t && isQuartersId(t.item));
const isRoomRow = (x) => isQuartersId(x.item) || isRoomTerms(x.want) || isRoomTerms(x.give) || isRoomTerms(x.counter);
/* The view with the room's rows left out (a copy; the original goes to fold unchanged). */
const withoutRoom = (v) => {
  if (QUARTERS || !v) return v;
  const keep = (l) => (Array.isArray(l) ? l.filter((x) => !isRoomRow(x)) : l);
  return { ...v, listings: keep(v.listings), mine: keep(v.mine), offersToMe: keep(v.offersToMe), myOffers: keep(v.myOffers), things: [] };
};

let api = null;
const loadApi = () => (api ||= import("../net/trade-api.js"));
const n = (v) => Number(v).toLocaleString("en-US");
const KEY = "tt:trading-filter";

/* The panel. opts.hash is the page's address fragment (#list-<item id>,
   #offer-<id>, #out-<id>): where to land once the offers are read. */
export const mount = definePanel({ root: "[data-trading]", start });

function start(root, opts, scope) {
  const hash = opts.hash || "";
  const q = (sel) => root.querySelector(sel);
  const status = $("#trading-status");
  const say = (t) => { status.textContent = t || ""; status.hidden = !t; };
  const uid = () => { const s = getAccount(); return (s && s.user && s.user.id) || null; };
  const marks = $("#trading-marks");
  let copies = 0;
  const mark = (name) => {
    const el = marks && marks.content.querySelector(`[data-mark="${name}"]`);
    if (!el) return "";
    const id = `t${++copies}`;
    return el.innerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
  };
  const wearer = () => {
    const p = getActive();
    const pic = parsePicture(p && p.preferences && p.preferences.picture);
    return pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
  };
  /* A thing of your quarters is "q:<id>" (release 302, WQ5); its
     picture is drawn after the row is, as the Depot draws its shelves. */
  const isQ = (id) => QUARTERS && typeof id === "string" && id.startsWith(PREFIX);
  /* A keyboard (release 303, WQ6) is a Depot item drawn whole, by
     keyboards/draw.js, after the row is. */
  const art = (id, size, seed) => (isQ(id) ? `<span class="qart" data-qkey="${htmlEscape(id)}" data-qsize="${size}"></span>`
    : isKeyboardId(id) ? `<span class="kb-art trading-row__kb" data-kb="${htmlEscape(id)}" data-kb-view="portrait" data-kb-width="${Math.min(size, 120)}"></span>`
    : hasPortrait(id) ? portraitMark(id, size) : itemArtSvg(id, { ...wearer(), cut: "head", size, seed, tight: true }));
  const picOf = (id, size, seed) => (isQ(id) ? async () => { const e = infoOfKey(id); return e ? drawEntry(e, size) : ""; } : isKeyboardId(id) ? () => sheetPic(id) : hasPortrait(id) ? () => portraitSvg(id, size) : () => art(id, size, seed));
  const fillQ = (host) => {
    fillKeyboards(host);
    fillPortraits(host);
    for (const span of host.querySelectorAll("[data-qkey]")) {
      const e = infoOfKey(span.dataset.qkey);
      if (e) drawEntry(e, Number(span.dataset.qsize) || 96).then((svg) => { if (span.isConnected) { span.innerHTML = svg; span.removeAttribute("data-qkey"); } });
    }
  };
  /* What a thing of either kind is: { name, grade, slot } or null. */
  const known = (id) => { const it = itemById(id); if (it) return { name: it.name, grade: it.grade, slot: it.slot }; const e = isQ(id) ? infoOfKey(id) : null; return e ? { name: e.name, grade: e.grade, slot: e.slot, where: e.line } : null; };
  const nameOf = (id) => { const k = known(id); return k ? k.name : "An item this site no longer has"; };
  /* Everything of yours that is held, gear and quarters things alike. */
  const heldAll = () => [...((box && box.items) || []), ...(((box && box.things) || []).map((t) => ({ id: t.key, gotAt: t.gotAt, readyAt: t.readyAt, how: t.how, listed: t.listed, waits: t.waits })))];
  const termsHtml = (t) => (t && t.coins ? `<span class="depot-price">${mark("coin")}<span>${n(t.coins)}</span></span>` : htmlEscape(termsText(t)));

  let box = null;
  let seq = 0;
  let filter = { slot: "all", sort: "new" }, term = "", part = "mine", chose = false;
  try { filter = { ...filter, ...JSON.parse(sessionStorage.getItem(KEY) || "{}") }; } catch {}
  const slotSel = $("#trading-slot"), sortSel = $("#trading-sort"), find = $("#trading-find");
  slotSel.value = filter.slot; sortSel.value = filter.sort;
  if (slotSel.value !== filter.slot) slotSel.value = filter.slot = "all";
  if (sortSel.value !== filter.sort) sortSel.value = filter.sort = "new";
  for (const [sel, k] of [[slotSel, "slot"], [sortSel, "sort"]]) {
    scope.on(sel, "change", () => {
      filter[k] = sel.value;
      try { sessionStorage.setItem(KEY, JSON.stringify(filter)); } catch {}
      paintList();
    });
  }
  scope.on(find, "input", () => { term = find.value; paintList(); });
  /* Yours: the part shown. Offers comes first while one waits for you,
     until the person chooses. */
  function showPart(next) {
    part = next;
    for (const b of root.querySelectorAll("[data-yours]")) b.setAttribute("aria-pressed", String(b.dataset.yours === part));
    for (const x of root.querySelectorAll("[data-yours-panel]")) x.hidden = x.dataset.yoursPanel !== part;
  }
  for (const b of root.querySelectorAll("[data-yours]")) scope.on(b, "click", () => { chose = true; showPart(b.dataset.yours); });

  /* A card of Listed now: the thing, its grade, what is wanted, and what
     the Shop asks. */
  const low = (t) => t.replace(/^./, (c) => c.toLowerCase());
  const coinWord = (c) => `${n(c)} ${c === 1 ? "coin" : "coins"}`;
  const wantText = (t, mine) => (t && t.coins ? `Wants ${coinWord(t.coins)}` : t ? `Wants ${mine ? "your" : "the"} ${low(nameOf(t.item))}` : "");
  const shopText = (id) => { const p = shopPrice(id); return p ? `Shop price ${n(p)}` : ""; };
  function card(l, read) {
    const li = document.createElement("li");
    const body = `<span class="trading-card__art" aria-hidden="true">${art(l.item, 112, `tc${l.id}`)}</span>`
      + `<span class="trading-card__name">${htmlEscape(nameOf(l.item))}</span> <span class="trading-card__sub">${gradeText(l.item)}</span> <span class="trading-card__want">${htmlEscape(wantText(l.want))}</span> <span class="trading-card__sub">${shopText(l.item)}</span>`
      + (l.offered ? ` <span class="trading-card__want">Your offer waits</span>` : "");
    li.innerHTML = read ? `<div class="trading-card">${body}</div>` : `<button type="button" class="trading-card" id="listing-${htmlEscape(l.id)}" data-listing="${htmlEscape(l.id)}" aria-haspopup="dialog">${body}</button>`;
    return li;
  }
  const GRADE_AT = { standard: 0, rare: 1, unique: 2, revolutionary: 3 };
  const SORTS = {
    new: () => 0,
    price: (a, b) => ((a.want && a.want.coins) || Infinity) - ((b.want && b.want.coins) || Infinity) || 0,
    name: (a, b) => nameOf(a.item).localeCompare(nameOf(b.item)),
    grade: (a, b) => GRADE_AT[known(b.item).grade] - GRADE_AT[known(a.item).grade],
  };
  const plain = (t) => String(t).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  /* Find, Kind and Sort come with more listings than a screen or so holds. */
  const TOOLS_FROM = 7;

  /* ---- rows ----
     A row's drawing is made at 96 px, the size at which gear that breaks
     the circle shows (lib/og/outfit.js, LARGE_PX), and set at 48 px, so a
     hat or a flag is seen in the list too. */
  function row({ id, attr, item, title, lines, value }) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row trading-row";
    b.id = id;
    b.setAttribute(attr[0], attr[1]);
    b.setAttribute("aria-haspopup", "dialog");
    b.innerHTML = `<span class="trading-row__art" aria-hidden="true">${art(item, 96, `tr${id}`)}</span>`
      + `<span class="glist__label"><span class="trading-row__name">${htmlEscape(title)}</span>${lines.map((l) => `<span class="glist__sub">${l}</span>`).join("")}</span>`
      + (value ? `<span class="glist__value trading-row__value">${value}</span>` : "");
    li.append(b);
    return li;
  }
  const byLine = (handle, rankNo) => `<span data-codename="${htmlEscape(handle || "")}" data-rank-no="${Number(rankNo) || ""}"></span>`;
  const fillCodenames = (host) => {
    for (const el of host.querySelectorAll("[data-codename]")) {
      const node = codenameNode(el.dataset.codename, Number(el.dataset.rankNo) || null, "trading-who");
      el.replaceWith(node);
    }
  };

  function paintList() {
    const list = q("[data-trading-list]");
    const all = ((box && box.listings) || []).filter((l) => known(l.item));
    const tools = all.length >= TOOLS_FROM;
    const words = tools ? plain(term).split(/\s+/).filter(Boolean) : [], slot = tools ? filter.slot : "all";
    const shown = all.filter((l) => (slot === "all" || known(l.item).slot === slot) && words.every((w) => plain(nameOf(l.item)).includes(w)));
    if (tools && filter.sort !== "new") shown.sort(SORTS[filter.sort] || SORTS.new);
    const a = document.activeElement, had = a && list.contains(a) ? a.id : "";
    list.replaceChildren(...shown.map((l) => card(l)));
    list.removeAttribute("aria-busy");
    fillQ(list);
    if (had) document.getElementById(had)?.focus();
    q("[data-trading-filters]").hidden = !tools;
    const note = q("[data-trading-list-note]");
    note.hidden = shown.length > 0;
    note.textContent = shown.length ? "" : "Nothing listed matches. Try a shorter word, or choose All.";
    $("#trading-open").hidden = !all.length;

    /* What asks for something of yours that can go now. */
    const mine = new Set(readyItems().map((h) => h.id));
    const you = all.filter((l) => l.want && l.want.item && mine.has(l.want.item) && !l.offered && !heldAll().some((h) => h.id === l.item)).slice(0, 5);
    const forYou = q("[data-trading-for-you]");
    forYou.replaceChildren(...you.map((l) => row({ id: `for-${l.id}`, attr: ["data-listing", l.id], item: l.item, title: nameOf(l.item), lines: [htmlEscape(wantText(l.want, true)), `${gradeText(l.item)}. ${shopText(l.item)}`] })));
    fillQ(forYou);
    $("#trading-for-you").hidden = !you.length;

    /* Nothing of anyone's: what is true for this person, and the ways on. */
    const none = q("[data-trading-empty]");
    none.hidden = all.length > 0;
    if (!all.length) {
      const own = ((box && box.mine) || []).length, can = own > 0 || heldAll().some((h) => known(h.id));
      q("[data-trading-empty-title]").textContent = own ? "Nobody else is listing today" : "Nothing is listed today";
      q("[data-trading-empty-text]").textContent = can ? "Swap gear you no longer wear, or find holiday gear out of its season." : "You have nothing to trade yet. Missions earn coins, and the Shop sells gear for them.";
      q("[data-has-things]").hidden = !can;
      q("[data-has-nothing]").hidden = can;
    }
  }

  const STATE = { open: "Waiting for an answer", countered: "Countered", done: "Traded", declined: "Declined", withdrawn: "Withdrawn", void: "Ended" };
  function paint() {
    if (!box || !box.started) return;
    q("[data-trading-coins]").textContent = n(box.coins);
    q("[data-trading-unit]").textContent = box.coins === 1 ? "coin" : "coins";
    /* What a new account's days are still to bring. */
    q("[data-trading-coming]").textContent = comingText(comingOf(box));
    q("[data-trading-open]").textContent = n((box.mine || []).length);
    const waits = (box.offersToMe || []).filter((o) => o.state === "open").length + (box.myOffers || []).filter((o) => o.state === "countered").length;
    q('[data-yours="offers"]').textContent = waits ? `Offers, ${n(waits)}` : "Offers";
    if (!chose) showPart(waits ? "offers" : part);

    /* Offers to you, and your counters that wait. */
    const toGroup = $("#trading-to-me"), toRows = q("[data-trading-to-me-rows]");
    toRows.textContent = "";
    for (const o of box.offersToMe || []) {
      toRows.append(row({
        id: `offer-${o.id}`, attr: ["data-offer", o.id], item: o.item, title: nameOf(o.item),
        lines: [o.state === "countered" ? `You asked for ${termsHtml(o.counter)}. Waiting for an answer.` : `Offers ${termsHtml(o.give)}`, byLine(o.handle, o.rankNo)],
        value: o.state === "open" ? "Answer" : "",
      }));
    }
    fillCodenames(toRows);
    fillQ(toRows);
    toGroup.hidden = !(box.offersToMe || []).length;

    /* Your listings. */
    const mineRows = q("[data-trading-mine-rows]");
    mineRows.textContent = "";
    for (const l of box.mine || []) {
      mineRows.append(row({
        id: `mine-${l.id}`, attr: ["data-mine", l.id], item: l.item, title: nameOf(l.item),
        lines: [htmlEscape(wantText(l.want)), l.want && l.want.coins > coinCap(l.item) ? `Shown only to you. ${capLine(l.item)} Withdraw it and list it again.` : `${l.audience === "friends" ? "Friends" : "Everyone"} can see it. ${l.offers ? `${n(l.offers)} ${l.offers === 1 ? "offer" : "offers"}.` : "No offers yet."}`],
      }));
    }
    fillQ(mineRows);
    $("#trading-new-open").disabled = (box.mine || []).length >= LISTING_CAP;

    /* Your offers. */
    const outRows = q("[data-trading-out-rows]");
    outRows.textContent = "";
    for (const o of box.myOffers || []) {
      outRows.append(row({
        id: `out-${o.id}`, attr: ["data-out", o.id], item: o.item, title: nameOf(o.item),
        lines: [(o.state === "countered" ? `Countered: they ask ${termsHtml(o.counter)}` : `You offered ${termsHtml(o.give)}`), byLine(o.handle, o.rankNo)],
        value: htmlEscape(o.state === "countered" ? "Answer" : STATE[o.state] || ""),
      }));
    }
    fillCodenames(outRows);
    fillQ(outRows);
    $("#trading-out").hidden = !(box.myOffers || []).length;
    q("[data-offers-none]").hidden = !!((box.myOffers || []).length || (box.offersToMe || []).length);

    /* Finished trades, newest first: what went each way, and with whom. */
    const doneRows = q("[data-trading-done-rows]");
    const side = (ids, coins) => ({ ids: ids.filter((id) => QUARTERS || !isQuartersId(id)), coins, some: ids.length });
    const sideArt = (x, k) => (x.coins ? mark("coin") : x.ids[0] ? art(x.ids[0], 96, k) : "");
    const sideText = (x) => (x.coins ? coinWord(x.coins) : x.ids.length ? x.ids.map((id) => `the ${low(nameOf(id))}`).join(" and ") : x.some ? "an item" : "nothing");
    doneRows.innerHTML = (box.trades || []).slice(0, 50).map((t) => {
      const gave = side(t.out || [], t.coins < 0 ? -t.coins : 0), got = side(t.in || [], t.coins > 0 ? t.coins : 0);
      const day = new Date(t.at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      return `<li class="glist__row trading-done"><span class="trading-done__art" aria-hidden="true"><span>${sideArt(gave, `ga${t.id}`)}</span>${icon("chevron-right")}<span>${sideArt(got, `go${t.id}`)}</span></span>`
        + `<span class="glist__label"><span class="trading-row__name">${htmlEscape(day)}</span><span class="glist__sub">Gave ${htmlEscape(sideText(gave))}. Got ${htmlEscape(sideText(got))}.</span>${t.handle ? `<span class="glist__sub">With ${htmlEscape(t.handle)}</span>` : ""}</span></li>`;
    }).join("");
    fillQ(doneRows);
    q("[data-done-none]").hidden = (box.trades || []).length > 0;
    paintList();
    /* A dispatch's Open lands on its offer (/you/trades/#offer-<id>). */
    /* "List on the Trading Post" in the one sheet (#list-<item id>) opens
       the new listing with that item chosen. */
    const want = /^#list-((?:q:)?[a-z0-9-]+)$/.exec(decodeURIComponent(hash));
    if (want && !paint.landed) { paint.landed = true; showNew(want[1]); return; }
    if (hash && !paint.landed) {
      const target = document.getElementById(hash.slice(1)) || document.getElementById(`out-${hash.replace(/^#(offer|out)-/, "")}`);
      if (target && target.closest("[data-yours-panel]")) { chose = true; showPart(target.closest("[data-yours-panel]").dataset.yoursPanel); }
      if (target) { paint.landed = true; target.focus(); }
    }
  }

  function failed(e) {
    loadApi().then((m) => {
      say(m.tradeErrorText(e));
      if (m.notReady(e)) for (const id of ["trading-open", "trading-yours"]) { const el = document.getElementById(id); if (el) el.hidden = true; }
    });
    q("[data-trading-list]").removeAttribute("aria-busy");
  }

  async function read() {
    if (!uid()) return;
    const mine = ++seq;
    try {
      const got = await openTradingPost();
      if (mine !== seq || !scope.alive) return;
      box = withoutRoom(got);
      paint();
    } catch (e) {
      if (mine === seq) failed(e);
    }
  }
  function took(v, msg) {
    box = withoutRoom(v);
    fold(v);
    paint();
    say(msg);
  }

  /* ---- the sheets ----
     A listing or an offer opens the one sheet for every thing
     (social/item-sheet.js): the thing large, its name, its grade, what is
     asked or given as the price, a line on where it goes, its state, and
     then Take it and Offer, Take it and Decline, Offer alone or Withdraw
     alone. The forms (an offer of yours, a counter) stand inside it. So does the
     question before a trade. The new listing is a dialog of its own. */
  const core = sheetCore();
  const newSheet = $("#trading-new");
  let opener = null;
  const open = (dlg, from) => { opener = from || document.activeElement; dlg.showModal(); };
  /* Back to what opened the sheet: the same row, drawn again, or when it
     has gone (traded, withdrawn), the page's title. */
  const back = () => {
    const el = opener && (document.contains(opener) ? opener : (opener.id && document.getElementById(opener.id)));
    (el || document.getElementById("you-title"))?.focus();
  };
  const remember = () => { opener = document.activeElement; };
  scope.on(newSheet, "close", back);
  const kindSwitch = (form, name) => {
    const pick = () => {
      const k = form.querySelector(`input[name="${name}"]:checked`).value;
      form.querySelector("[data-kind-item]").hidden = k !== "item";
      form.querySelector("[data-kind-coins]").hidden = k !== "coins";
    };
    for (const r of form.querySelectorAll(`input[name="${name}"]`)) scope.on(r, "change", pick);
    pick();
    return pick;
  };
  const termsFrom = (form, name, sel, num) => {
    const k = form.querySelector(`input[name="${name}"]:checked`).value;
    if (k === "item") return sel.value ? { item: sel.value } : null;
    const c = Math.round(Number(num.value));
    return Number.isInteger(c) && c >= 1 ? { coins: c } : null;
  };
  /* Your items that can go now: owned, past the cooldown, not waiting
     for a new account's days (release 612b), not listed. */
  const waitDays = (h) => (h.waits ? daysUntil(h.waits) : 0);
  const canGo = (h) => ready(h.gotAt) && !waitDays(h);
  const inDays = (d) => `in ${d} ${d === 1 ? "day" : "days"}`;
  const readyItems = (except) => heldAll().filter((h) => known(h.id) && h.id !== except && canGo(h) && !h.listed);
  const options = (sel, ids) => {
    sel.textContent = "";
    sel.append(new Option("Choose an item", ""));
    for (const id of ids) sel.append(new Option(nameOf(id), id));
  };
  /* Every item that can change hands, in the catalog's order. */
  const CATALOG = [...ITEMS.map((it) => it.id), ...(QUARTERS ? [...THINGS, ...FRAMES].map((t) => PREFIX + t.id) : [])].filter(tradable);

  /* Make this trade? The same sheet, with both sides of it, and your coins
     after; Go back is to where it was asked from. */
  function ask({ item, give, get, who, from, run, again }) {
    const after = box.coins - ((give && give.coins) || 0) + ((get && get.coins) || 0);
    const said = (t) => (t.coins ? t : `${nameOf(t.item)}, ${gradeText(t.item)}`);
    core.show({
      name: nameOf(item), pic: picOf(item, 160, "tq"), wide: isKeyboardId(item), state: "Make this trade?",
      facts: [["You give", said(give)], ["You get", said(get)], [from, who]],
      line: after === box.coins ? "Your coins stay as they are." : `Your coins after: ${n(after)}.`,
      buttons: [{ label: "Make the trade", act: "yes" }, { label: "Go back", act: "back" }], focus: "[data-act=yes]",
      onAct: (what) => (what === "yes" ? run() : what === "back" ? again() : undefined),
    });
  }

  /* Ask the service. The sheet stays open until it answers: `close` runs
     once it has said yes, and `refuse` says what it said instead, in the
     sheet the person is looking at. */
  let asking = false;
  async function act(f, okText, close, refuse) {
    if (asking) return;
    asking = true;
    try {
      const v = await f(await loadApi());
      close();
      took(v, typeof okText === "function" ? okText(v) : okText);
      back();
    } catch (e) {
      refuse((await loadApi()).tradeErrorText(e));
      /* Something moved since the page was drawn: draw it again behind. */
      if (e && (e.status === 404 || e.code === "changed")) read();
    } finally { asking = false; }
  }
  const closeCore = () => core.close();
  const inSheet = (text) => core.set({ line: text, extra: null, links: [], buttons: [{ label: "Close", act: "close" }], focus: "" });
  /* A form's own error, under its fields, said to a screen reader. */
  const formError = (form, text) => { const el = form.querySelector("[data-form-error]"); el.textContent = text || ""; el.hidden = !text; };

  /* Beside an amount: what the Shop asks for the thing, and the most a
     trade can bring for it (engine/trading-post.js coinCap). Shown with
     the coins field only. */
  const capOn = (form, id, name) => {
    const el = form.querySelector("[data-cap-line]"), coins = form.querySelector(`input[name="${name}"]:checked`).value === "coins";
    el.textContent = id && coins ? capLine(id) : "";
    el.hidden = !el.textContent;
    form.querySelector('[data-kind-coins] input').max = String(id ? coinCap(id) : MAX_COINS);
  };
  const overCap = (id, t) => (t && t.coins > coinCap(id) ? capLine(id) : "");

  /* What the sheet shows of an item and what is asked or given for it:
     coins are the price with the coin drawing, an item is words. */
  const priceOf = (t, lead = "Wants") => (t && t.coins ? { price: t.coins, lead } : { price: null, priceText: t && t.item ? `${lead} the ${low(nameOf(t.item))}` : "" });
  const gradeText = (id) => { const it = known(id); return it ? GRADE_NAMES[it.grade] : ""; };
  const whereOf = (id) => { const it = itemById(id); if (it) return whereOfGear(it); const k = known(id); return (k && k.where) || ""; };

  /* A listing of someone else's, or of yours. */
  let current = null;
  const offerForm = $("#trading-offer-form");
  const pickOffer = kindSwitch(offerForm, "offer-kind");
  function showListing(l, own, formOpen = false) {
    current = { l, own };
    if (!formOpen) remember();
    const have = new Set(heldAll().map((h) => h.id));
    const cannot = have.has(l.item) || (l.want.item ? !readyItems().some((h) => h.id === l.want.item) : (box.coins < l.want.coins));
    const why = have.has(l.item) ? "You have this item already."
      : l.want.item ? `Taking it needs the ${nameOf(l.want.item)}, ready to trade, in your items. You can offer something else.`
      : `Taking it needs ${n(l.want.coins)} GuerillaCoin, and you have ${n(box.coins)}. You can offer something else.`;
    const buttons = own ? [{ label: "Withdraw", act: "withdraw" }]
      : l.offered ? []
      : formOpen ? []
      : cannot ? [{ label: "Offer something else", act: "offer" }]
      : [{ label: l.want.coins ? `Take it for ${n(l.want.coins)}` : "Take it", act: "take" }, { label: "Offer something else", act: "offer" }];
    const line = [own ? `${l.audience === "friends" ? "Your friends" : "Everyone"} can see it.` : "",
      !own && l.offered ? "Your offer is waiting for an answer. It is in Offers, under Yours." : "",
      !own && !l.offered && cannot && !formOpen ? why : ""].filter(Boolean).join(" ");
    if (formOpen) {
      formError(offerForm, "");
      options($("#trading-offer-item"), readyItems(l.item).map((h) => h.id));
      if (!readyItems(l.item).length) offerForm.querySelector('input[value="coins"]').checked = true;
      pickOffer();
      capOn(offerForm, l.item, "offer-kind");
    }
    core.show({
      name: nameOf(l.item), grade: gradeText(l.item), ...priceOf(l.want), where: whereOf(l.item),
      state: own ? "Your listing" : l.offered ? "Your offer waits" : "", line, band: bandText(l.item),
      by: own ? null : { name: l.handle, href: `/u/${encodeURIComponent(l.handle)}` },
      pic: picOf(l.item, 160, "ts"), wide: isKeyboardId(l.item), buttons, extra: formOpen ? offerForm : null,
      focus: formOpen ? "#trading-offer-form input:checked" : "",
      onAct: (what) => {
        if (what === "take") {
          ask({ item: l.item, give: l.want, get: { item: l.item }, from: "From", who: codenameText(l.handle, l.rankNo), again: () => showListing(l, own),
            run: () => act((m) => m.makeOffer(l.id, l.want), `Traded. The ${nameOf(l.item)} is in your items.`, closeCore, inSheet) });
        } else if (what === "offer") showListing(l, own, true);
        else if (what === "withdraw") {
          act((m) => m.withdrawListing(l.id), `Withdrawn. The ${nameOf(l.item)} is no longer listed.`, closeCore, inSheet);
        }
      },
    });
  }
  scope.on(offerForm, "submit", (e) => {
    e.preventDefault();
    const { l } = current;
    const give = termsFrom(offerForm, "offer-kind", $("#trading-offer-item"), $("#trading-offer-coins"));
    formError(offerForm, give ? overCap(l.item, give) : "Choose an item of yours, or type an amount of GuerillaCoin.");
    if (!give || overCap(l.item, give)) return;
    act((m) => m.makeOffer(l.id, give), (v) => (v.traded ? `Traded. The ${nameOf(l.item)} is in your items.` : `Offer sent: ${termsText(give)} for the ${nameOf(l.item)}. You hear in your inbox when it is answered.`), closeCore, (t) => formError(offerForm, t));
  });

  /* An offer: to you, or your own. */
  let currentOffer = null;
  const counterForm = $("#trading-counter-form");
  const pickCounter = kindSwitch(counterForm, "counter-kind");
  function showOffer(o, mineOut, formOpen = false) {
    currentOffer = { o, mineOut };
    if (!formOpen) remember();
    const who = codenameText(o.handle, o.rankNo);
    const line = mineOut
      ? (o.state === "countered" ? `${who} countered: for the ${nameOf(o.item)}, they ask ${termsText(o.counter)} in place of ${termsText(o.give)}.` : `You offered ${termsText(o.give)} for the ${nameOf(o.item)}. ${STATE[o.state] || ""}.`)
      : (o.state === "countered" ? `You asked ${who} for ${termsText(o.counter)} in place of ${termsText(o.give)}. Waiting for an answer.` : `${who} offers ${termsText(o.give)} for your ${nameOf(o.item)}.`);
    const answerable = (!mineOut && o.state === "open") || (mineOut && o.state === "countered");
    const withdrawable = mineOut && o.state === "open";
    const buttons = formOpen ? [] : answerable ? [{ label: "Take it", act: "accept" }, { label: "Decline", act: "decline" }] : withdrawable ? [{ label: "Withdraw", act: "decline" }] : [];
    const links = !formOpen && !mineOut && o.state === "open" ? [{ label: "Counter", act: "counter" }] : [];
    if (formOpen) {
      formError(counterForm, "");
      const ids = CATALOG.filter((id) => id !== o.item && id !== (o.give && o.give.item));
      options($("#trading-counter-item"), ids);
      pickCounter();
      capOn(counterForm, o.item, "counter-kind");
    }
    core.show({
      name: nameOf(o.item), grade: gradeText(o.item), ...priceOf(mineOut && o.state === "countered" ? o.counter : o.give, mineOut && o.state === "countered" ? "They ask" : mineOut ? "You offer" : "They offer"), where: whereOf(o.item), band: bandText(o.item),
      state: mineOut ? "Your offer" : "An offer to you", line, pic: picOf(o.item, 160, "to"), wide: isKeyboardId(o.item), buttons, links, extra: formOpen ? counterForm : null,
      focus: formOpen ? "#trading-counter-form input:checked" : "",
      onAct: (what) => {
        if (what === "accept") {
          ask({ item: o.item, give: mineOut ? o.counter : { item: o.item }, get: mineOut ? { item: o.item } : o.give, from: "With", who: codenameText(o.handle, o.rankNo), again: () => showOffer(o, mineOut),
            run: () => act((m) => m.acceptOffer(o.id), mineOut ? `Traded. The ${nameOf(o.item)} is in your items.` : `Traded. You received ${termsText(o.give)}.`, closeCore, inSheet) });
        } else if (what === "counter") showOffer(o, mineOut, true);
        else if (what === "decline") {
          act((m) => m.declineOffer(o.id), mineOut && o.state === "open" ? "Offer withdrawn." : "Declined.", closeCore, inSheet);
        }
      },
    });
  }
  scope.on(counterForm, "submit", (e) => {
    e.preventDefault();
    const { o } = currentOffer;
    const ask2 = termsFrom(counterForm, "counter-kind", $("#trading-counter-item"), $("#trading-counter-coins"));
    formError(counterForm, ask2 ? overCap(o.item, ask2) : "Type an amount of GuerillaCoin, or choose an item of theirs.");
    if (!ask2 || overCap(o.item, ask2)) return;
    act((m) => m.counterOffer(o.id, ask2), `Counter sent: you ask ${termsText(ask2)}. They can take it or decline.`, closeCore, (t) => formError(counterForm, t));
  });

  /* A new listing. */
  const newForm = $("#trading-new-form");
  const pickWant = kindSwitch(newForm, "want-kind");
  function showNew(preselect) {
    if (!box) return;
    if ((box.mine || []).length >= LISTING_CAP) { say(`You have ${LISTING_CAP} listings open, the most at once. Withdraw one to list another.`); return; }
    const sel = $("#trading-new-item");
    sel.textContent = "";
    const items = heldAll().filter((h) => known(h.id) && !h.listed);
    for (const h of items) {
      const o = new Option(nameOf(h.id), h.id);
      if (waitDays(h)) { o.disabled = true; o.textContent = `${nameOf(h.id)} (${inDays(waitDays(h))})`; }
      else if (!ready(h.gotAt)) { o.disabled = true; o.textContent = `${nameOf(h.id)} (${cooldownText(h.gotAt).replace(/^Just received\. It can be traded /, "").replace(/\.$/, "")})`; }
      sel.append(o);
    }
    const first = items.find(canGo);
    if (first) sel.value = (typeof preselect === "string" && items.some((h) => h.id === preselect && canGo(h))) ? preselect : first.id;
    const wantSel = $("#trading-new-want");
    options(wantSel, CATALOG);
    pickWant();
    capOn(newForm, first && sel.value, "want-kind");
    /* With nothing of yours to list, the way to something, in place of the
       form; and why each of what you have must wait, when it must. */
    newForm.hidden = !items.length;
    newSheet.querySelector("[data-new-none]").hidden = items.length > 0;
    const note = newForm.querySelector("[data-new-note]");
    note.textContent = items.some(waitDays) ? "Items with a number of days beside them came from your browser. Your account is new, so each can be listed once its days are up." : "";
    note.hidden = !note.textContent;
    newForm.querySelector('button[type="submit"]').disabled = !first;
    formError(newForm, "");
    open(newSheet);
    (first ? sel : newSheet.querySelector(".dialog__close")).focus();
  }
  scope.on($("#trading-new-open"), "click", () => showNew());
  scope.on(offerForm, "change", () => { if (current) capOn(offerForm, current.l.item, "offer-kind"); });
  scope.on(counterForm, "change", () => { if (currentOffer) capOn(counterForm, currentOffer.o.item, "counter-kind"); });
  scope.on(newForm, "change", () => capOn(newForm, $("#trading-new-item").value, "want-kind"));
  scope.on($("#trading-empty-list"), "click", () => showNew());
  scope.on(newForm, "submit", (e) => {
    e.preventDefault();
    const item = $("#trading-new-item").value;
    const want = termsFrom(newForm, "want-kind", $("#trading-new-want"), $("#trading-new-coins"));
    const audience = newForm.querySelector('input[name="audience"]:checked').value;
    formError(newForm, item && want ? overCap(item, want) : newForm.querySelector('input[name="want-kind"]:checked').value === "item" ? "Choose the item you want for it." : "Type how many coins you want for it, 1 or more.");
    if (!item || !want || overCap(item, want)) return;
    act((m) => m.listItem(item, want, audience), `Listed: the ${nameOf(item)}, for ${termsText(want)}. ${audience === "friends" ? "Your friends" : "Everyone"} can see it.`, () => newSheet.close(), (t) => formError(newForm, t));
  });

  /* Rows open their sheets. */
  scope.on(root, "click", (e) => {
    const b = e.target.closest(".trading-row, .trading-card");
    if (!b || !box) return;
    if (b.dataset.listing) { const l = box.listings.find((x) => x.id === b.dataset.listing); if (l) showListing(l, false); }
    else if (b.dataset.mine) { const l = box.mine.find((x) => x.id === b.dataset.mine); if (l) showListing(l, true); }
    else if (b.dataset.offer) { const o = box.offersToMe.find((x) => x.id === b.dataset.offer); if (o) showOffer(o, false); }
    else if (b.dataset.out) { const o = box.myOffers.find((x) => x.id === b.dataset.out); if (o) showOffer(o, true); }
  });

  /* Signed out: what is listed, to read. Nothing is said when it cannot be
     had, since the way in stands above it. */
  async function readOnly() {
    if (uid()) return;
    try {
      const v = withoutRoom(await (await loadApi()).getListed());
      if (!scope.alive || uid()) return;
      const all = (v.listings || []).filter((l) => known(l.item));
      const ul = q("[data-trading-read-list]");
      ul.replaceChildren(...all.map((l) => card(l, true)));
      fillQ(ul);
      q("[data-trading-read]").hidden = !all.length;
    } catch { /* only the way in */ }
  }

  scope.add(onAccountChange(() => { say(""); read(); readOnly(); }));
  bootAccount().then(() => { if (scope.alive) { read(); readOnly(); } });
}
