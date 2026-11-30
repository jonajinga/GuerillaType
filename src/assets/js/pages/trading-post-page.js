/* The Trading Post, /you/trading-post/ (src/you-trading-post.njk;
   plans/guerrilla-theme.md, "The Trading Post"). Builds with accounts
   only, mounted by pages/you-boot.js. Signed out, pages/account-panel.js
   shows the one Sign in row and nothing here asks anything.

   Signed in: the first visit brings this browser's gear and coins to the
   account service, once, and every visit reports new missions and
   supply drops (social/trade-sync.js). Then GET /trade draws:
     - three tiles: your GuerillaCoin, your listings (of 5), offers to you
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
import { GRADE_NAMES, LISTING_CAP, arrivesText, audienceText, cooldownText, numberText, ready, termsText, tradable } from "../engine/trading-post.js";
import { codenameNode, codenameText } from "../social/rank-tag.js";
import { parsePicture } from "../og/picture.js";
import { itemArtSvg } from "../og/outfit.js";
import { fold, openTradingPost } from "../social/trade-sync.js";

let api = null;
const loadApi = () => (api ||= import("../net/trade-api.js"));
const n = (v) => Number(v).toLocaleString("en-US");
const KEY = "tt:trading-filter";

export function mountTrading() {
  const root = $("[data-trading]");
  if (!root) return;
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
  const art = (id, size, seed) => itemArtSvg(id, { ...wearer(), cut: "head", size, seed, tight: true });
  const nameOf = (id) => { const it = itemById(id); return it ? it.name : "An item this site no longer has"; };
  const gradeHtml = (id, serial, of) => {
    const it = itemById(id);
    if (!it) return "";
    const num = numberText(serial, of);
    return `<span class="depot-grade">${mark(it.grade)}<span>${GRADE_NAMES[it.grade]}${num ? `, ${num}` : ""}</span></span>`;
  };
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
    sel.addEventListener("change", () => {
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
      const it = itemById(l.item);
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
    const note = q("[data-trading-list-note]");
    const empty = $("[data-trading-empty]");
    if (!all.length) {
      note.hidden = true;
      empty.hidden = false;
      q("[data-trading-filters]").hidden = true;
    } else {
      empty.hidden = true;
      q("[data-trading-filters]").hidden = false;
      note.hidden = shown.length > 0;
      note.textContent = shown.length ? "" : "Nothing listed matches. Choose All to see every listing.";
    }
  }

  const STATE = { open: "Waiting for an answer", countered: "Countered", done: "Traded", declined: "Declined", withdrawn: "Withdrawn", void: "Ended" };
  function paint() {
    if (!box || !box.started) return;
    q("[data-trading-coins]").textContent = n(box.coins);
    /* Coins on the way (release 246): each trade's, and what of the
       import is still to come, each with when it arrives. */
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
      for (const a of box.arriving || []) coinRow(a.coins, "From a trade", a.due);
      if (box.carried && box.carried.coins > 0) coinRow(box.carried.coins, `Carried over from this browser, ${n(box.carried.perDay)} a day`, box.carried.due);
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
    $("#trading-out").hidden = !(box.myOffers || []).length;
    paintList();
    /* A dispatch's Open lands on its offer (/you/trading-post/#offer-<id>). */
    if (location.hash && !paint.landed) {
      const target = document.getElementById(location.hash.slice(1)) || document.getElementById(`out-${location.hash.replace(/^#(offer|out)-/, "")}`);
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
      if (mine !== seq) return;
      box = got;
      paint();
    } catch (e) {
      if (mine === seq) failed(e);
    }
  }
  function took(v, msg) {
    box = v;
    fold(v);
    paint();
    say(msg);
  }

  /* ---- the sheets ---- */
  const sheet = $("#trading-sheet"), offerSheet = $("#trading-offer"), newSheet = $("#trading-new"), confirm = $("#trading-confirm");
  let opener = null;
  const open = (dlg, from) => { opener = from || document.activeElement; dlg.showModal(); };
  /* Back to what opened the sheet: the same row, drawn again, or when it
     has gone (traded, withdrawn), the page's title. */
  const back = () => {
    const el = opener && (document.contains(opener) ? opener : (opener.id && document.getElementById(opener.id)));
    (el || document.getElementById("you-title"))?.focus();
  };
  for (const dlg of [sheet, offerSheet, newSheet]) {
    dlg.addEventListener("close", () => { if (!confirm.open) back(); });
  }
  const facts = (rows) => rows.filter((r) => r[1]).map(([k, v]) => `<div><dt>${htmlEscape(k)}</dt><dd>${v}</dd></div>`).join("");
  const kindSwitch = (form, name) => {
    const pick = () => {
      const k = form.querySelector(`input[name="${name}"]:checked`).value;
      form.querySelector("[data-kind-item]").hidden = k !== "item";
      form.querySelector("[data-kind-coins]").hidden = k !== "coins";
    };
    for (const r of form.querySelectorAll(`input[name="${name}"]`)) r.addEventListener("change", pick);
    pick();
    return pick;
  };
  const termsFrom = (form, name, sel, num) => {
    const k = form.querySelector(`input[name="${name}"]:checked`).value;
    if (k === "item") return sel.value ? { item: sel.value } : null;
    const c = Math.round(Number(num.value));
    return Number.isInteger(c) && c >= 1 ? { coins: c } : null;
  };
  /* Your items that can go now: owned, past the cooldown, not listed. */
  const readyItems = (except) => ((box && box.items) || []).filter((h) => itemById(h.id) && h.id !== except && ready(h.gotAt) && !h.listed);
  const options = (sel, ids, blank) => {
    sel.textContent = "";
    if (blank) sel.append(new Option(blank, ""));
    for (const id of ids) sel.append(new Option(nameOf(id), id));
  };
  /* Every item that can change hands, in the catalog's order. */
  const CATALOG = ITEMS.filter((it) => tradable(it.id)).map((it) => it.id);

  /* The second confirmation: both sides confirm. */
  let pendingTrade = null;
  function ask(line, run) {
    $("#trading-confirm-line").textContent = line;
    pendingTrade = run;
    confirm.showModal();
    $("#trading-confirm-yes").focus();
  }
  $("#trading-confirm-yes").addEventListener("click", async () => {
    const run = pendingTrade;
    pendingTrade = null;
    confirm.close();
    if (run) await run();
  });
  confirm.addEventListener("close", back);

  async function act(f, okText) {
    try {
      const v = await f(await loadApi());
      took(v, typeof okText === "function" ? okText(v) : okText);
      back();
    } catch (e) {
      say((await loadApi()).tradeErrorText(e));
    }
  }

  /* A listing of someone else's, or of yours. */
  let current = null;
  const offerForm = $("#trading-offer-form");
  const pickOffer = kindSwitch(offerForm, "offer-kind");
  function showListing(l, own) {
    current = { l, own };
    $("#trading-sheet-title").textContent = nameOf(l.item);
    sheet.querySelector("[data-sheet-art]").innerHTML = art(l.item, 120, "ts");
    sheet.querySelector("[data-sheet-facts]").innerHTML = facts([
      ["Grade", gradeHtml(l.item, l.serial)],
      ["Wants", termsHtml(l.want)],
      ["Trader", own ? "You" : byLine(l.handle, l.rankNo)],
      ["Seen by", own ? htmlEscape(audienceText(l.audience)) : ""],
      ["Your offer", l.offered ? "Waiting for an answer. Your offers, below, shows it." : ""],
    ]);
    fillCodenames(sheet);
    sheet.querySelector("[data-sheet-actions]").hidden = own || !!l.offered;
    sheet.querySelector("[data-sheet-own]").hidden = !own;
    offerForm.hidden = true;
    const have = new Set(((box && box.items) || []).map((h) => h.id));
    const take = $("#trading-take");
    take.disabled = have.has(l.item) || (l.want.item ? !readyItems().some((h) => h.id === l.want.item) : (box.coins < l.want.coins));
    take.title = "";
    $("#trading-take-why")?.remove();
    if (!own && take.disabled) {
      const why = document.createElement("p");
      why.id = "trading-take-why";
      why.className = "trading-sheet__line";
      why.textContent = have.has(l.item) ? "You have this item already."
        : l.want.item ? `Taking it needs the ${nameOf(l.want.item)}, ready to trade, in your cache. You can offer something else.`
        : `Taking it needs ${n(l.want.coins)} GuerillaCoin, and you have ${n(box.coins)}. You can offer something else.`;
      sheet.querySelector("[data-sheet-actions]").before(why);
    }
    open(sheet);
  }
  $("#trading-take").addEventListener("click", () => {
    const { l } = current;
    ask(`You give ${termsText(l.want)} and get the ${nameOf(l.item)}, from ${codenameText(l.handle, l.rankNo)}.`, () => {
      sheet.close();
      return act((m) => m.makeOffer(l.id, l.want), `Traded. The ${nameOf(l.item)} is in your cache.`);
    });
  });
  $("#trading-other").addEventListener("click", () => {
    const { l } = current;
    options($("#trading-offer-item"), readyItems(l.item).map((h) => h.id), "");
    if (!readyItems(l.item).length) {
      offerForm.querySelector('input[value="coins"]').checked = true;
    }
    pickOffer();
    offerForm.hidden = false;
    offerForm.querySelector("input:checked").focus();
  });
  offerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const { l } = current;
    const give = termsFrom(offerForm, "offer-kind", $("#trading-offer-item"), $("#trading-offer-coins"));
    if (!give) { say("Choose an item of yours, or an amount of GuerillaCoin."); return; }
    sheet.close();
    act((m) => m.makeOffer(l.id, give), (v) => (v.traded ? `Traded. The ${nameOf(l.item)} is in your cache.` : `Offer sent: ${termsText(give)} for the ${nameOf(l.item)}. You hear in your Field Post when it is answered.`));
  });
  $("#trading-withdraw").addEventListener("click", () => {
    const { l } = current;
    sheet.close();
    act((m) => m.withdrawListing(l.id), `Withdrawn. The ${nameOf(l.item)} is no longer listed.`);
  });

  /* An offer: to you, or your own. */
  let currentOffer = null;
  const counterForm = $("#trading-counter-form");
  const pickCounter = kindSwitch(counterForm, "counter-kind");
  function showOffer(o, mineOut) {
    currentOffer = { o, mineOut };
    $("#trading-offer-title").textContent = mineOut ? "Your offer" : "An offer to you";
    offerSheet.querySelector("[data-offer-art]").innerHTML = art(o.item, 120, "to");
    const who = codenameText(o.handle, o.rankNo);
    const line = mineOut
      ? (o.state === "countered" ? `${who} countered: for the ${nameOf(o.item)}, they ask ${termsText(o.counter)} in place of ${termsText(o.give)}.` : `You offered ${termsText(o.give)} for the ${nameOf(o.item)}. ${STATE[o.state] || ""}.`)
      : (o.state === "countered" ? `You asked ${who} for ${termsText(o.counter)} in place of ${termsText(o.give)}. Waiting for an answer.` : `${who} offers ${termsText(o.give)} for your ${nameOf(o.item)}.`);
    offerSheet.querySelector("[data-offer-line]").textContent = line;
    offerSheet.querySelector("[data-offer-facts]").innerHTML = facts([
      ["Item", htmlEscape(nameOf(o.item))],
      ["Grade", gradeHtml(o.item)],
      ["You asked", mineOut ? "" : htmlEscape(termsText(o.want))],
    ]);
    const answerable = (!mineOut && o.state === "open") || (mineOut && o.state === "countered");
    const withdrawable = mineOut && o.state === "open";
    offerSheet.querySelector("[data-offer-actions]").hidden = !answerable && !withdrawable;
    $("#trading-accept").hidden = !answerable;
    $("#trading-counter-open").hidden = mineOut || o.state !== "open";
    $("#trading-decline").textContent = withdrawable ? "Withdraw the offer" : "Decline";
    counterForm.hidden = true;
    open(offerSheet);
  }
  $("#trading-accept").addEventListener("click", () => {
    const { o, mineOut } = currentOffer;
    const gives = mineOut ? termsText(o.counter) : `your ${nameOf(o.item)}`;
    const gets = mineOut ? `the ${nameOf(o.item)}` : termsText(o.give);
    ask(`You give ${gives} and get ${gets}, with ${codenameText(o.handle, o.rankNo)}.`, () => {
      offerSheet.close();
      return act((m) => m.acceptOffer(o.id), mineOut ? `Traded. The ${nameOf(o.item)} is in your cache.` : `Traded. You received ${termsText(o.give)}.`);
    });
  });
  $("#trading-counter-open").addEventListener("click", () => {
    const { o } = currentOffer;
    const ids = CATALOG.filter((id) => id !== o.item && id !== (o.give && o.give.item));
    options($("#trading-counter-item"), ids, "");
    pickCounter();
    counterForm.hidden = false;
    counterForm.querySelector("input:checked").focus();
  });
  counterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const { o } = currentOffer;
    const ask2 = termsFrom(counterForm, "counter-kind", $("#trading-counter-item"), $("#trading-counter-coins"));
    if (!ask2) { say("Choose an amount of GuerillaCoin, or an item of theirs."); return; }
    offerSheet.close();
    act((m) => m.counterOffer(o.id, ask2), `Counter sent: you ask ${termsText(ask2)}. They can take it or decline.`);
  });
  $("#trading-decline").addEventListener("click", () => {
    const { o, mineOut } = currentOffer;
    offerSheet.close();
    act((m) => m.declineOffer(o.id), mineOut && o.state === "open" ? "Offer withdrawn." : "Declined.");
  });

  /* A new listing. */
  const newForm = $("#trading-new-form");
  const pickWant = kindSwitch(newForm, "want-kind");
  function showNew() {
    if (!box) return;
    if ((box.mine || []).length >= LISTING_CAP) { say(`You have ${LISTING_CAP} listings open, the most at once. Withdraw one to list another.`); return; }
    const sel = $("#trading-new-item");
    sel.textContent = "";
    const items = ((box.items) || []).filter((h) => itemById(h.id) && !h.listed);
    for (const h of items) {
      const o = new Option(nameOf(h.id), h.id);
      if (!ready(h.gotAt)) { o.disabled = true; o.textContent = `${nameOf(h.id)} (${cooldownText(h.gotAt).replace(/^Just received\. It can be traded /, "").replace(/\.$/, "")})`; }
      sel.append(o);
    }
    const first = items.find((h) => ready(h.gotAt));
    if (first) sel.value = first.id;
    const wantSel = $("#trading-new-want");
    options(wantSel, CATALOG, "");
    pickWant();
    const note = newForm.querySelector("[data-new-note]");
    note.textContent = !items.length ? "You have no gear to list yet. The Supply Depot sells gear for the coins your missions earn."
      : !first ? "Your gear arrived in the last day. It can be listed 24 hours after it arrived." : "";
    newForm.querySelector('button[type="submit"]').disabled = !first;
    open(newSheet);
    (first ? sel : newSheet.querySelector(".dialog__close")).focus();
  }
  $("#trading-new-open").addEventListener("click", showNew);
  $("#trading-empty-list").addEventListener("click", showNew);
  newForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const item = $("#trading-new-item").value;
    const want = termsFrom(newForm, "want-kind", $("#trading-new-want"), $("#trading-new-coins"));
    const audience = newForm.querySelector('input[name="audience"]:checked').value;
    if (!item || !want) { say("Choose an item, and what you want for it."); return; }
    newSheet.close();
    act((m) => m.listItem(item, want, audience), `Listed: the ${nameOf(item)}, for ${termsText(want)}. ${audience === "friends" ? "Your friends" : "Everyone"} can see it.`);
  });

  /* Rows open their sheets. */
  root.addEventListener("click", (e) => {
    const b = e.target.closest(".trading-row");
    if (!b || !box) return;
    if (b.dataset.listing) { const l = box.listings.find((x) => x.id === b.dataset.listing); if (l) showListing(l, false); }
    else if (b.dataset.mine) { const l = box.mine.find((x) => x.id === b.dataset.mine); if (l) showListing(l, true); }
    else if (b.dataset.offer) { const o = box.offersToMe.find((x) => x.id === b.dataset.offer); if (o) showOffer(o, false); }
    else if (b.dataset.out) { const o = box.myOffers.find((x) => x.id === b.dataset.out); if (o) showOffer(o, true); }
  });

  onAccountChange(() => { say(""); read(); });
  bootAccount().then(read);
}

export default { mountTrading };
