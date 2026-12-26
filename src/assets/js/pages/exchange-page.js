/* A gift exchange among friends: Secret Santa in December, Gift exchange
   the rest of the year (src/you-exchange.njk; engine/exchange.js; the
   account service's src/social/exchanges.ts). One page for all of it:

     with no address   the exchanges you are in, and starting one
     #<id>             that one, as it stands: asked, waiting for others,
                       your person and what they wish for, the present you
                       chose, and on the day what everyone was given

   The service draws the names and keeps them: this page is told only of
   your own person. A thing opens the one sheet for every thing
   (social/item-sheet.js), where a present is chosen. */
import { wireOpens } from "../util/opens.js";
import { htmlEscape } from "../util/dom.js";
import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive } from "../profiles.js";
import { ITEMS, forSale, itemById, ownedIds, priceOf } from "../engine/depot.js";
import { GIFT_NOTES, noteText } from "../engine/gifts.js";
import { DRAW_BEFORE_DAYS, MAX_INVITED, MIN_INVITED, MIN_PEOPLE, OPENS_MAX_DAYS, OPENS_MIN_DAYS, SPEND_FIRST, SPEND_MAX, SPEND_MIN, SPEND_STEP, nameFor, opensAt } from "../engine/exchange.js";
import { sheetCore, whereOfGear } from "../social/item-sheet.js";
import { nameOf, showGift } from "../social/gift-sheet.js";
import { discNode } from "../social/person.js";
import { bodyBeside } from "../social/body-stand.js";
import { presentHtml, openPresent } from "../social/present.js";
import { fillThings, thingMark, thingPic, thingWide } from "../social/thing-pics.js";
import { keptPurse, listedHere } from "../social/purse-kept.js";
import { wishable } from "../engine/wishlist.js";

wireOpens();
const root = document.querySelector("[data-exchange]");
const box = root.querySelector("[data-exchange-body]"), status = document.getElementById("exchange-status"), heading = document.getElementById("you-title");
const core = sheetCore();
const loadApi = () => import("../net/exchange-api.js");
const n = (v) => Number(v).toLocaleString("en-US");
const say = (t) => { status.textContent = t || ""; status.hidden = !t; };
const words = (e) => (e && e.status && e.message ? e.message : "The service could not be reached. Check your connection and try again.");
const icon = (name) => core.icon(name);
const dayOf = (at) => new Date(at).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
const inDays = (d) => new Date(Date.now() + d * 86_400_000).toISOString().slice(0, 10);
const signedIn = () => { const s = getAccount(); return !!(s && s.user); };
let copies = 0;
const coin = () => { const t = document.querySelector("[data-item-marks]"), e = t && t.content.firstElementChild; const id = `x${++copies}`; return e ? e.outerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`) : ""; };
/* A picture of a person, put where the markup left a place for it. */
const faces = (host) => { for (const el of host.querySelectorAll("[data-face]")) { const [h, pic] = JSON.parse(el.dataset.face); const d = discNode(h, el.dataset.cls || "disc--row", pic, null, { patch: false }); el.append(d); /* The person you give to stands whole (plans/gorilla-body.md). */ if (el.dataset.cls === "disc--person") bodyBeside(d, h, pic); el.removeAttribute("data-face"); } };
const face = (p, cls = "disc--row") => `<span data-face="${htmlEscape(JSON.stringify([p.handle, p.pic]))}" data-cls="${cls}"></span>`;
const act = (a, ico, label, main) => `<button type="button" class="btn${main ? " btn--primary" : ""}" data-do="${a}">${icon(ico)}<span>${label}</span></button>`;
const grid = (...bs) => `<div class="act-grid exchange-acts${bs.length % 2 ? " act-grid--odd" : ""}">${bs.join("")}</div>`;
const line = (ico, t) => `<p class="exchange-line">${icon(ico)}<span>${t}</span></p>`;
const group = (title, rows) => `<section class="glist exchange-group"><div class="glist__group">${title ? `<h2 class="glist__title">${title}</h2>` : ""}<ul class="glist__rows">${rows}</ul></div></section>`;

let ex = null, seq = 0;

/* ---- the page ---- */
async function read() {
  const mine = ++seq, id = decodeURIComponent(location.hash.slice(1));
  document.getElementById("account-signed-out").hidden = signedIn();
  document.getElementById("account-signed-in").hidden = !signedIn();
  if (!signedIn()) return;
  try {
    const api = await loadApi();
    if (/^[A-Za-z0-9_-]{4,64}$/.test(id)) {
      const v = await api.getExchange(id);
      if (mine === seq) paint(v);
    } else {
      const { exchanges } = await api.getExchanges();
      if (mine === seq) paintList(exchanges);
    }
  } catch (e) {
    if (mine !== seq) return;
    if (id && e && e.status === 404) { history.replaceState(null, "", location.pathname); say("That exchange is no longer here."); read(); return; }
    box.innerHTML = ""; say(words(e));
  }
}
function paintList(list) {
  ex = null;
  heading.textContent = nameFor(new Date().toISOString());
  const STATE = { open: "Waiting for answers", drawn: "Names are drawn", done: "Opened" };
  box.innerHTML = `<div class="exchange-hero"><span class="exchange-pic" aria-hidden="true">${presentHtml()}</span></div>`
    + (list.length ? group("", list.map((e) => `<li><a class="glist__row" href="#${htmlEscape(e.id)}"><span class="glist__label">${e.name}<span class="glist__sub">${e.joined ? STATE[e.state] || "" : "You are invited"}</span></span><span class="glist__value">${dayOf(e.opensAt)}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></a></li>`).join("")) : "")
    + grid(act("start", "gift", "Start one", true));
}
function paint(v) {
  ex = v;
  heading.textContent = v.name;
  const day = `Opens ${dayOf(v.opensAt)}`;
  if (v.state === "off") {
    box.innerHTML = `<div class="exchange-hero"><span class="exchange-pic" aria-hidden="true">${presentHtml()}</span><h2 class="exchange-name">It is off</h2><p>What you set aside is back with you.</p></div>${grid(act("list", "check", "Done", true))}`;
  } else if (v.state === "done") paintOpened(v);
  else if (!v.joined) {
    box.innerHTML = `<div class="exchange-hero"><div class="exchange-crew">${v.people.map((p) => face(p, "disc--crew")).join("")}</div><p>${v.by ? `${htmlEscape(v.by.handle)} invites you.` : "You are invited."}</p>${line("date", day)}${line("friends", `${n(v.people.length + 1)} people`)}<p class="item-sheet__price">${coin()}<b>${n(v.most)}</b><span class="item-sheet__left">set aside until then</span></p></div>${grid(act("join", "check", "Join", true), act("leave", "x", "No thanks"))}`;
  } else if (v.state === "open") {
    const inIt = v.people.filter((p) => p.joined).length + 1;
    box.innerHTML = `<div class="exchange-hero"><span class="exchange-pic" aria-hidden="true">${presentHtml()}</span><h2 class="exchange-name">Waiting for answers</h2>${line("date", day)}${line("friends", `${n(inIt)} of ${n(v.people.length + 1)} are in`)}</div>`
      + group("", v.people.map((p) => `<li><span class="glist__row gift-friend"${p.joined ? "" : " data-off"}>${face(p)}<span class="glist__label">${htmlEscape(p.handle)}</span><span class="glist__value">${p.joined ? "In" : "Asked"}</span></span></li>`).join(""))
      + grid(...(v.mine && inIt >= MIN_PEOPLE ? [act("draw", "shuffle", "Draw the names", true)] : []), act("leave", "leave", "Leave"));
  } else paintPerson(v, day);
  faces(box);
  fillThings(box);
}
/* Your person: their wishlist and the way to anything else, or the
   present you chose. */
function paintPerson(v, day) {
  const ready = line("gift", `${n(v.ready)} of ${n(v.count)} presents are in`);
  if (v.present) {
    box.innerHTML = `<div class="exchange-hero"><span class="exchange-pic" aria-hidden="true">${presentHtml()}</span><p>Your present to ${htmlEscape(v.to.handle)} is wrapped.</p><h2 class="exchange-name">${htmlEscape(nameOf(itemById(v.present.item)))}</h2>${line("date", day)}${ready}</div>${grid(act("change", "gift", "Change it", true), act("leave", "leave", "Leave"))}`;
    return;
  }
  box.innerHTML = `<div class="exchange-hero">${face(v.to, "disc--person")}<p>You give to</p><h2 class="exchange-name">${htmlEscape(v.to.handle)}</h2>${line("eye-off", "Only you know")}${line("date", day)}</div>`
    + (v.to.wishlist.length ? `<section class="exchange-group" aria-labelledby="exchange-wish-h"><h2 class="glist__title" id="exchange-wish-h">Their wishlist</h2><ul class="wish-tiles">${v.to.wishlist.slice(0, 8).map((id) => tile(id)).join("")}</ul></section>` : "")
    + group("", `<li><button type="button" class="glist__row" data-do="shop"><span class="glist__label">${v.to.wishlist.length ? "More from the Shop" : "From the Shop"}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li><li><button type="button" class="glist__row" data-do="mine"><span class="glist__label">From your items</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`)
    + grid(act("leave", "leave", "Leave"));
}
const tile = (id) => { const it = itemById(id); return it ? `<li class="wish-tile"><span class="wish-tile__art" aria-hidden="true">${thingMark(id, 88)}</span><span class="wish-tile__name">${htmlEscape(nameOf(it))}</span><span class="wish-tile__price">${coin()}<b>${n(priceOf(it))}</b></span><button type="button" class="btn wish-tile__give" data-pick="${htmlEscape(id)}" aria-label="Give the ${htmlEscape(nameOf(it))}">${icon("gift")}<span>Give</span></button></li>` : ""; };
/* The day: your present opens, then everyone's. */
async function paintOpened(v) {
  const g = v.got, seen = `gt:exchange-seen:${v.id}`;
  let fresh = false;
  try { fresh = !localStorage.getItem(seen); localStorage.setItem(seen, "1"); } catch { /* storage off */ }
  const low = (id) => { const it = itemById(id); return it ? nameOf(it) : "A thing"; };
  box.innerHTML = `<div class="exchange-hero">${g ? `<span class="exchange-pic exchange-pic--open" aria-hidden="true" data-exchange-got></span><p>For you${g.from ? ", from" : ""}</p><h2 class="exchange-name">${htmlEscape(g.from || low(g.item))}</h2><p>${htmlEscape(low(g.item))}${g.note == null ? "" : `. ${htmlEscape(noteText(g.note))}`}</p>` : ""}</div>${g ? grid(act("got", "gift", "See it", true)) : ""}`
    + (v.gave && !v.gave.chosen ? `<p class="exchange-note">${v.gave.changed ? "What you chose could not be bought by the day" : "You chose nothing"}, so ${v.gave.to ? `${htmlEscape(v.gave.to)} was given` : "your person was given"} the ${htmlEscape(low(v.gave.item))}, for ${n(v.gave.price)} of the coins you set aside.</p>` : "")
    + group("Everyone", v.gifts.map((x) => `<li><span class="glist__row gift-friend">${face({ handle: x.to, pic: x.pic })}<span class="glist__label">${htmlEscape(x.to)}<span class="glist__sub">${htmlEscape(low(x.item))}${x.from ? `, from ${htmlEscape(x.from)}` : ""}</span></span><span class="exchange-thing" aria-hidden="true">${thingMark(x.item, 48)}</span></span></li>`).join(""));
  const at = box.querySelector("[data-exchange-got]");
  if (at) { at.innerHTML = presentHtml({ thing: await thingPic(g.item, 118)(), open: !fresh }); if (fresh) openPresent(at); }
}

/* ---- choosing a present ---- */
function pick(id, from) {
  const it = itemById(id), v = ex;
  const note = document.createElement("div");
  note.className = "gift-ask"; note._home = document.createElement("div");
  note.innerHTML = `<ul class="glist__rows"><li><label class="glist__row"><span class="glist__label">Add a note</span><span class="depot-pop"><select data-gift-note><option value="">None</option>${GIFT_NOTES.map((t, i) => `<option value="${i}">${htmlEscape(t)}</option>`).join("")}</select>${icon("chevron-down")}</span></label></li></ul>`;
  core.show({
    name: `${nameOf(it)} for ${v.to.handle}?`, pic: thingPic(id), wide: thingWide(id), ...(from === "shop" ? { ledger: [{ label: "Price", coins: priceOf(it) }, { label: "You set aside", coins: v.most }, { label: "Comes back", coins: v.most - priceOf(it), last: true }] } : {}),
    about: [whereOfGear(it), `You can change it until ${dayOf(v.opensAt)}. They see what it is, and that it came from you, when everything opens.`], extra: note,
    buttons: [{ label: "Wrap it", act: "wrap", icon: "gift" }, { label: "Cancel", act: "close" }],
    onAct: async (a) => {
      if (a !== "wrap") return;
      const sel = note.querySelector("select").value;
      try {
        const [api, sync] = await Promise.all([loadApi(), import("../social/trade-sync.js")]);
        const r = await api.givePresent(v.id, { item: id, from, note: sel === "" ? null : Number(sel) });
        sync.fold(r.trade);
        core.close();
        paint(r);
        heading.focus();
      } catch (e) { core.set({ extra: null, line: words(e), buttons: [{ label: "Close", act: "close" }] }); }
    },
  });
}
/* Everything that fits, to choose from: the Shop's, or your own. */
function choose(from) {
  const v = ex, p = getActive(), own = new Set(ownedIds(p));
  const fits = (id) => wishable(id) && !itemById(id).country && priceOf(itemById(id)) <= v.most;
  const ids = from === "mine" ? [...own].filter((id) => fits(id) && !listedHere(id)) : ITEMS.filter((i) => fits(i.id) && forSale(i, new Date())).map((i) => i.id);
  const list = document.createElement("div");
  list.className = "exchange-pick"; list._home = document.createElement("div");
  list.innerHTML = ids.length ? `<ul class="glist__rows">${ids.map((id) => `<li><button type="button" class="glist__row gift-friend" data-pick-one="${htmlEscape(id)}"><span class="exchange-thing" aria-hidden="true" data-lazy="${htmlEscape(id)}"></span><span class="glist__label">${htmlEscape(nameOf(itemById(id)))}</span><span class="wish-row__price">${coin()}<b>${n(priceOf(itemById(id)))}</b></span></button></li>`).join("")}</ul>` : "";
  core.show({ name: from === "mine" ? "From your items" : "From the Shop", line: ids.length ? "" : `You have nothing the Shop sells for ${n(v.most)} coins or less.`, extra: list, buttons: ids.length ? [] : [{ label: "Close", act: "close" }] });
  /* Each drawing as its row comes near. */
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); e.target.innerHTML = thingMark(e.target.dataset.lazy, 48); fillThings(e.target); } }, { rootMargin: "200px" });
  for (const el of list.querySelectorAll("[data-lazy]")) io.observe(el);
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-pick-one]"); if (b) { io.disconnect(); pick(b.dataset.pickOne, from); } });
}

/* ---- starting one ---- */
function startOne(chosen = new Set(), most = SPEND_FIRST, opens = "") {
  const min = inDays(OPENS_MIN_DAYS), max = inDays(OPENS_MAX_DAYS), year = new Date().getUTCFullYear(), eve = `${year}-12-24`;
  if (!opens) opens = eve >= min && eve <= max ? eve : inDays(7);
  const form = document.createElement("div");
  form.className = "gift-ask"; form._home = document.createElement("div");
  form.innerHTML = `<ul class="glist__rows"><li><button type="button" class="glist__row" data-friends><span class="glist__label">Friends</span><span class="glist__value">${chosen.size || "Choose"}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`
    + `<li class="glist__row"><span class="glist__label" id="exchange-most">Most to spend</span><span class="exchange-step" role="group" aria-labelledby="exchange-most"><button type="button" class="btn btn--icon" data-less aria-label="Less">${icon("minus")}</button><b role="status" data-most></b><button type="button" class="btn btn--icon" data-more-coins aria-label="More">${icon("plus")}</button></span></li>`
    + `<li><label class="glist__row"><span class="glist__label">Opens</span><input type="date" data-opens min="${min}" max="${max}" value="${opens}" required></label></li></ul>`;
  const q = (s) => form.querySelector(s), have = (keptPurse() || { coins: Infinity }).coins;
  const show = () => { q("[data-most]").textContent = n(most); q("[data-less]").disabled = most <= SPEND_MIN; q("[data-more-coins]").disabled = most >= SPEND_MAX; };
  q("[data-less]").addEventListener("click", () => { most -= SPEND_STEP; show(); });
  q("[data-more-coins]").addEventListener("click", () => { most += SPEND_STEP; show(); });
  q("[data-opens]").addEventListener("change", (e) => { opens = e.target.value; if (opens) core.el.querySelector("#item-sheet-title").textContent = nameFor(opensAt(opens)); });
  q("[data-friends]").addEventListener("click", () => friends(chosen, (set) => startOne(set, most, opens)));
  show();
  core.show({
    name: nameFor(opensAt(opens)), extra: form,
    about: [`Each person sets the most to spend aside when they join, and what they do not spend comes back.`, `Names are drawn once everyone has answered, or ${DRAW_BEFORE_DAYS} day before it opens. It takes ${MIN_PEOPLE} people or more.`, "If somebody chooses nothing, the first thing on their person's wishlist goes out in its place, from the coins they set aside."],
    buttons: [{ label: "Send invitations", act: "send", icon: "gift" }, { label: "Cancel", act: "close" }],
    onAct: async (a) => {
      if (a !== "send") return;
      if (chosen.size < MIN_INVITED) { core.set({ line: `Choose ${MIN_INVITED} friends or more.`, focus: "[data-friends]" }); return; }
      if (most > have) { core.set({ line: `You have ${n(have)} coins. Choose less to spend.` }); return; }
      try {
        const [api, sync] = await Promise.all([loadApi(), import("../social/trade-sync.js")]);
        await sync.openTradingPost();
        const v = await api.startExchange({ friends: [...chosen], most, opens });
        core.close();
        sync.refreshFromService();
        history.replaceState(null, "", `#${v.id}`);
        paint(v);
        say("The invitations are sent.");
      } catch (e) { core.set({ line: words(e) }); }
    },
  });
}
async function friends(was, done) {
  const set = new Set(was), list = document.createElement("div");
  list.className = "gift-friends"; list._home = document.createElement("div");
  list.innerHTML = `<p role="status">One moment.</p>`;
  const buttons = () => [{ label: set.size ? `Invite ${set.size}` : "Go back", act: "ok", icon: "check" }];
  core.show({ name: `Invite ${MIN_INVITED} to ${MAX_INVITED} friends`, extra: list, buttons: buttons(), onAct: (a) => { if (a === "ok") done(set); } });
  const s = core.spec;
  let all;
  try { all = (await (await loadApi()).exchangeFriends()).friends; } catch (e) { if (core.spec === s) core.set({ extra: null, line: words(e) }); return; }
  if (core.spec !== s) return;
  if (all.length < MIN_INVITED) { core.set({ extra: null, line: `It takes ${MIN_INVITED} friends, and you have ${all.length || "none"} here yet.`, buttons: [{ label: "Find friends", href: "/you/friends/", icon: "heart" }, { label: "Close", act: "close" }] }); return; }
  list.innerHTML = `<ul class="glist__rows">${all.map((f) => `<li><label class="glist__row gift-friend"${f.why ? " data-off" : ""}>${face(f)}<span class="glist__label">${htmlEscape(f.handle)}${f.why ? `<span class="glist__sub">${htmlEscape(f.why)}</span>` : ""}</span>${f.why ? "" : `<input type="checkbox" value="${htmlEscape(f.handle)}"${set.has(f.handle) ? " checked" : ""}>`}</label></li>`).join("")}</ul>`;
  faces(list);
  list.addEventListener("change", (e) => {
    if (e.target.checked && set.size >= MAX_INVITED) { e.target.checked = false; return; }
    if (e.target.checked) set.add(e.target.value); else set.delete(e.target.value);
    const b = core.el.querySelector("[data-act=ok] span");
    if (b) b.textContent = buttons()[0].label;
  });
}

/* ---- what is pressed ---- */
async function go(what) {
  const api = await loadApi(), v = ex;
  say("");
  if (what === "list") { history.replaceState(null, "", location.pathname); read(); return; }
  if (what === "start") { startOne(); return; }
  if (what === "shop" || what === "mine") { choose(what); return; }
  if (what === "change") { ex = { ...v, present: null }; paint(ex); return; }
  if (what === "got") { showGift(core, v.got, { changed: (g) => { v.got = g; } }); return; }
  try {
    if (what === "join") {
      const sync = await import("../social/trade-sync.js");
      await sync.openTradingPost();
      paint(await api.joinExchange(v.id));
      sync.refreshFromService();
      say(`You are in. ${n(v.most)} coins are set aside.`);
    } else if (what === "draw") paint(await api.drawExchange(v.id));
    else if (what === "leave") {
      const out = async () => { await api.leaveExchange(v.id); (await import("../social/trade-sync.js")).refreshFromService(); history.replaceState(null, "", location.pathname); await read(); say(v.joined ? "You left. Your present and your coins are back." : "You said no thanks."); };
      if (!v.joined) { await out(); return; }
      core.show({
        name: `Leave the ${v.name === "Secret Santa" ? v.name : "gift exchange"}?`, pic: presentHtml(), line: "Your present and your coins come back to you.",
        buttons: [{ label: "Leave", act: "out", icon: "leave" }, { label: "Stay", act: "close" }],
        onAct: async (a) => { if (a !== "out") return; try { await out(); core.close(); } catch (e) { core.set({ line: words(e) }); } },
      });
    }
  } catch (e) { say(words(e)); }
}
box.addEventListener("click", (e) => {
  const d = e.target.closest("[data-do]"), p = e.target.closest("[data-pick]");
  if (d) go(d.dataset.do);
  else if (p) { say(""); pick(p.dataset.pick, "shop"); }
});
window.addEventListener("hashchange", () => { say(""); read(); });
onAccountChange(() => read());
bootAccount();
read();
