/* The Trading Post, /you/trades/ (src/you-trading-post.njk;
   plans/guerrilla-theme.md, "The Trading Post"). Builds with accounts
   only, mounted by pages/you-boot.js. Signed out, pages/account-panel.js
   shows the one Sign in row and nothing here asks anything.

   Signed in: the first visit brings this browser's gear and coins to the
   account service, once, and every visit reports new missions and
   supply drops (social/trade-sync.js). Then GET /trade draws:
     - three tiles: your GuerillaCoin, your listings (of 10), offers to you
     - Offers to you: each a row; its sheet has Take it, Counter (once)
       and Decline, or for a counter of yours, that it waits
     - Open offers: everyone's listings you may see, by slot and grade;
       a row opens the listing's sheet, with Take it (as listed, at once)
       and Offer something else (an item of yours, or coins)
     - Your listings, with List an item, and Your offers
   Every trade asks once more in the shared confirmation before it is
   sent; the service makes it in one batch, or refuses and says why.
   Each finished trade comes into the profile (engine/depot.js), so the
   Cache and the Depot follow at once. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $, $$, htmlEscape } from "../util/dom.js";
import { getActive } from "../profiles.js";
import { ITEMS, itemById } from "../engine/depot.js";
import { MAX_COINS, capLine, coinCap, GRADE_NAMES, LISTING_CAP, arrivesText, audienceText, cooldownText, daysUntil, numberText, ready, termsText, tradable } from "../engine/trading-post.js";
import { codenameNode, codenameText } from "../social/rank-tag.js";
import { parsePicture } from "../og/picture.js";
import { itemArtSvg } from "../og/outfit.js";
import { hasPortrait, portraitSvg, portraitMark, fillPortraits } from "../util/shop-portrait.js";
import { fold, openTradingPost } from "../social/trade-sync.js";
import { sheetCore, whereOfGear } from "../social/item-sheet.js";
import { THINGS, FRAMES, PREFIX } from "../engine/quarters.js";
import { quartersShown, isQuartersId } from "../util/quarters-switch.js";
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
  const gradeHtml = (id, serial, of) => {
    const it = known(id);
    if (!it) return "";
    const num = numberText(serial, of);
    return `<span class="depot-grade">${mark(it.grade)}<span>${GRADE_NAMES[it.grade]}${num ? `, ${num}` : ""}</span></span>`;
  };
  /* Everything of yours that is held, gear and quarters things alike. */
  const heldAll = () => [...((box && box.items) || []), ...(((box && box.things) || []).map((t) => ({ id: t.key, gotAt: t.gotAt, readyAt: t.readyAt, how: t.how, listed: t.listed, waits: t.waits })))];
  const termsHtml = (t) => (t && t.coins ? `<span class="depot-price">${mark("coin")}<span>${n(t.coins)}</span></span>` : htmlEscape(termsText(t)));

  let box = null;
  let seq = 0;
  let filter = { slot: "all", grade: "all" };
  try { filter = { ...filter, ...JSON.parse(sessionStorage.getItem(KEY) || "{}") }; } catch {}
  const slotSel = $("#trading-slot"), gradeSel = $("#trading-grade");
  slotSel.value = filter.slot; gradeSel.value = filter.grade;
  if (slotSel.value !== filter.slot) slotSel.value = filter.slot = "all";
  if (gradeSel.value !== filter.grade) gradeSel.value = filter.grade = "all";
  for (const [sel, k] of [[slotSel, "slot"], [gradeSel, "grade"]]) {
    scope.on(sel, "change", () => {
      filter[k] = sel.value;
      try { sessionStorage.setItem(KEY, JSON.stringify(filter)); } catch {}
      paintList();
    });
  }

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
    const all = (box && box.listings) || [];
    const shown = all.filter((l) => {
      const it = known(l.item);
      return it && (filter.slot === "all" || it.slot === filter.slot) && (filter.grade === "all" || it.grade === filter.grade);
    });
    list.textContent = "";
    for (const l of shown) {
      list.append(row({
        id: `listing-${l.id}`, attr: ["data-listing", l.id], item: l.item, title: nameOf(l.item),
        lines: [`Wants ${termsHtml(l.want)}`, byLine(l.handle, l.rankNo) + (l.offered ? " <span class=\"trading-row__flag\">Your offer waits</span>" : "")],
        value: gradeHtml(l.item, l.serial),
      }));
    }
    fillCodenames(list);
    list.removeAttribute("aria-busy");
    fillQ(list);
    const note = q("[data-trading-list-note]");
    const empty = $("[data-trading-empty]");
    const none = $("[data-trading-none]");
    if (!all.length) {
      /* What is true for this person: nothing of anyone's, with their own
         listings said to be below; or nothing at all, with a way on. */
      const own = ((box && box.mine) || []).length, can = own || readyItems().length;
      note.hidden = !own;
      note.textContent = own ? `Nobody else is listing today. ${own === 1 ? "Your own listing is" : "Your own listings are"} below.` : "";
      empty.hidden = !!own || !can;
      none.hidden = !!can;
      q("[data-trading-filters]").hidden = true;
    } else {
      empty.hidden = none.hidden = true;
      q("[data-trading-filters]").hidden = false;
      note.hidden = shown.length > 0;
      note.textContent = shown.length ? "" : "Nothing listed matches. Choose All to see every listing.";
    }
  }

  const STATE = { open: "Waiting for an answer", countered: "Countered", done: "Traded", declined: "Declined", withdrawn: "Withdrawn", void: "Ended" };
  function paint() {
    if (!box || !box.started) return;
    q("[data-trading-coins]").textContent = n(box.coins);
    /* Coins on the way (release 246): what a new account's days are still
       to bring, with when the last of it arrives. A trade's coins come
       with the trade. */
    const wayRows = q("[data-trading-way-rows]");
    const way = $("#trading-way");
    if (wayRows && way) {
      wayRows.textContent = "";
      const coinRow = (coins, sub, due) => {
        const li = document.createElement("li");
        li.className = "glist__row trading-way__row";
        li.innerHTML = `<span class="glist__label"><span class="trading-row__name">${mark("coin")}<span>${n(coins)}</span></span><span class="glist__sub">${htmlEscape(sub)}</span></span>`
          + `<span class="glist__value">${htmlEscape(arrivesText(due))}</span>`;
        wayRows.append(li);
      };
      if (box.carried && box.carried.coins > 0) coinRow(box.carried.coins, `Coins you earned, ${n(box.carried.perDay)} a day while your account is new`, box.carried.due);
      way.hidden = !wayRows.children.length;
    }
    q("[data-trading-open]").textContent = n((box.mine || []).length);
    const toMe = (box.offersToMe || []).filter((o) => o.state === "open");
    q("[data-trading-to-me-count]").textContent = n(toMe.length);
    q("[data-trading-to-me-sub]").textContent = toMe.length ? "Waiting for your answer" : "None waiting";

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
        lines: [`Wants ${termsHtml(l.want)}`, htmlEscape(`${audienceText(l.audience)}${l.offers ? `, ${n(l.offers)} ${l.offers === 1 ? "offer" : "offers"}` : ""}`)],
        value: gradeHtml(l.item),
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
    paintList();
    /* A dispatch's Open lands on its offer (/you/trades/#offer-<id>). */
    /* "List on the Trading Post" in the one sheet (#list-<item id>) opens
       the new listing with that item chosen. */
    const want = /^#list-((?:q:)?[a-z0-9-]+)$/.exec(decodeURIComponent(hash));
    if (want && !paint.landed) { paint.landed = true; showNew(want[1]); return; }
    if (hash && !paint.landed) {
      const target = document.getElementById(hash.slice(1)) || document.getElementById(`out-${hash.replace(/^#(offer|out)-/, "")}`);
      if (target) { paint.landed = true; target.focus(); }
    }
  }

  function failed(e) {
    loadApi().then((m) => {
      say(m.tradeErrorText(e));
      if (m.notReady(e)) for (const id of ["trading-tiles", "trading-open", "trading-mine"]) { const el = document.getElementById(id); if (el) el.hidden = true; }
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
     alone. The forms (an offer of yours, a counter) stand inside it. The
     new listing and the second confirmation are their own dialogs. */
  const core = sheetCore();
  const newSheet = $("#trading-new"), confirm = $("#trading-confirm");
  let opener = null;
  const open = (dlg, from) => { opener = from || document.activeElement; dlg.showModal(); };
  /* Back to what opened the sheet: the same row, drawn again, or when it
     has gone (traded, withdrawn), the page's title. */
  const back = () => {
    const el = opener && (document.contains(opener) ? opener : (opener.id && document.getElementById(opener.id)));
    (el || document.getElementById("you-title"))?.focus();
  };
  const remember = () => { opener = document.activeElement; };
  scope.on(newSheet, "close", () => { if (!confirm.open) back(); });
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

  /* The second confirmation: both sides confirm. */
  let pendingTrade = null;
  function ask(line, run) {
    $("#trading-confirm-line").textContent = line;
    pendingTrade = run;
    confirm.showModal();
    $("#trading-confirm-yes").focus();
  }
  scope.on($("#trading-confirm-yes"), "click", async () => {
    const run = pendingTrade;
    pendingTrade = null;
    confirm.close();
    if (run) await run();
  });
  scope.on(confirm, "close", back);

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
  const priceOf = (t) => (t && t.coins ? { price: t.coins } : { price: null, priceText: t && t.item ? `The ${nameOf(t.item)}` : "" });
  const gradeText = (id, serial, of) => {
    const it = known(id);
    if (!it) return "";
    const num = numberText(serial, of);
    return `${GRADE_NAMES[it.grade]}${num ? `, ${num}` : ""}`;
  };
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
    const who = own ? "You" : codenameText(l.handle, l.rankNo);
    const buttons = own ? [{ label: "Withdraw", act: "withdraw" }]
      : l.offered ? []
      : formOpen ? []
      : cannot ? [{ label: "Offer", act: "offer" }]
      : [{ label: "Take it", act: "take" }, { label: "Offer", act: "offer" }];
    const line = [own ? `${who} listed this, for ${termsText(l.want)}. Seen by ${audienceText(l.audience)}.` : `${who} lists this, for ${termsText(l.want)}.`,
      !own && l.offered ? "Your offer is waiting for an answer. Your offers, below, shows it." : "",
      !own && !l.offered && cannot && !formOpen ? why : ""].filter(Boolean).join(" ");
    if (formOpen) {
      formError(offerForm, "");
      options($("#trading-offer-item"), readyItems(l.item).map((h) => h.id));
      if (!readyItems(l.item).length) offerForm.querySelector('input[value="coins"]').checked = true;
      pickOffer();
      capOn(offerForm, l.item, "offer-kind");
    }
    core.show({
      name: nameOf(l.item), grade: gradeText(l.item, l.serial), ...priceOf(l.want), where: whereOf(l.item),
      state: own ? "Your listing" : l.offered ? "Your offer waits" : "Not yours yet", line,
      pic: picOf(l.item, 160, "ts"), wide: isKeyboardId(l.item), buttons, extra: formOpen ? offerForm : null,
      focus: formOpen ? "#trading-offer-form input:checked" : "",
      onAct: (what) => {
        if (what === "take") {
          ask(`You give ${termsText(l.want)} and get the ${nameOf(l.item)}, from ${codenameText(l.handle, l.rankNo)}.`, () => {
            return act((m) => m.makeOffer(l.id, l.want), `Traded. The ${nameOf(l.item)} is in your items.`, closeCore, inSheet);
          });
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
      name: nameOf(o.item), grade: gradeText(o.item), ...priceOf(mineOut && o.state === "countered" ? o.counter : o.give), where: whereOf(o.item),
      state: mineOut ? "Your offer" : "An offer to you", line, pic: picOf(o.item, 160, "to"), wide: isKeyboardId(o.item), buttons, links, extra: formOpen ? counterForm : null,
      focus: formOpen ? "#trading-counter-form input:checked" : "",
      onAct: (what) => {
        if (what === "accept") {
          const gives = mineOut ? termsText(o.counter) : `your ${nameOf(o.item)}`;
          const gets = mineOut ? `the ${nameOf(o.item)}` : termsText(o.give);
          ask(`You give ${gives} and get ${gets}, with ${codenameText(o.handle, o.rankNo)}.`, () => {
            return act((m) => m.acceptOffer(o.id), mineOut ? `Traded. The ${nameOf(o.item)} is in your items.` : `Traded. You received ${termsText(o.give)}.`, closeCore, inSheet);
          });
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
    const b = e.target.closest(".trading-row");
    if (!b || !box) return;
    if (b.dataset.listing) { const l = box.listings.find((x) => x.id === b.dataset.listing); if (l) showListing(l, false); }
    else if (b.dataset.mine) { const l = box.mine.find((x) => x.id === b.dataset.mine); if (l) showListing(l, true); }
    else if (b.dataset.offer) { const o = box.offersToMe.find((x) => x.id === b.dataset.offer); if (o) showOffer(o, false); }
    else if (b.dataset.out) { const o = box.myOffers.find((x) => x.id === b.dataset.out); if (o) showOffer(o, true); }
  });

  scope.add(onAccountChange(() => { say(""); read(); }));
  bootAccount().then(() => { if (scope.alive) read(); });
}
