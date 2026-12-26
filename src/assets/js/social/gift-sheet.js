/* Giving, in the one sheet for every thing (the owner, December 22, 2026;
   social/item-sheet.js): choose a friend, then one plain question, with a
   note from the site's list and the choice of sending it secretly. The
   account service checks and makes the gift (net/gifts-api.js;
   workers/api/src/social/gifts.ts). And receiving: a present opened, one
   guess at a secret friend, and thanks. */
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { itemById, priceOf } from "../engine/depot.js";
import { flagOfText } from "../engine/countries.js";
import { GET_DAY, GIFT_NOTES, GIVE_DAY, noteText } from "../engine/gifts.js";
import { keptPurse } from "./purse-kept.js";
import { buyRows } from "./ledger.js";
import { discNode } from "./person.js";
import { bodyBeside } from "./body-stand.js";
import { openPresent, presentHtml } from "./present.js";
import { thingPic, thingWide } from "./thing-pics.js";
import { isKeyboardId } from "../keyboards/draw.js";

const loadApi = () => import("../net/gifts-api.js");
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
export const nameOf = (it) => (it.country ? cap(flagOfText(it.country).replace(/^the /, "")) : it.name);
const theName = (it) => (it.country ? flagOfText(it.country) : `the ${it.name}`);
const ABOUT = [
  "A friend is someone you follow who follows you back, for a day or more.",
  "What you give is theirs for good. It leaves your items and your picture at once.",
  `You can give ${GIVE_DAY} things a day, and a person can be given ${GET_DAY}.`,
  "You cannot give a thing you earned, a thing you have listed, or a thing your friend has. A gift is never sold back to the Shop.",
];
const SECRET = "Sent secretly, it arrives wrapped, from a secret friend. They have one guess at who it was, and you can show your name whenever you like, from Finished in Trades.";
/* A part of the sheet made here; the sheet gives it back when it closes. */
const part = (cls) => { const el = document.createElement("div"); el.className = cls; el._home = document.createElement("div"); return el; };
/* The words of a refusal: the service says what to do. */
const words = (e) => (e && e.status && e.message ? e.message : "The service could not be reached. Check your connection and try again.");

/* A thing beside a face, in the picture's place. */
const between = (id, friend, wrapped) => ({
  swap: true, wide: false, ring: false,
  pic: async () => `<span class="item-sheet__swap"><span>${wrapped ? presentHtml() : await thingPic(id, 110)()}</span>${icon("chevron-right")}<span class="gift-to" data-gift-to></span></span>`,
  onPic: (host) => { const at = host.querySelector("[data-gift-to]"); if (at) { const d = discNode(friend.handle, "disc--gift", friend.pic, null, { patch: false }); at.append(d); bodyBeside(d, friend.handle, friend.pic); } },
});

/* `from` is "mine" (a thing you own) or "shop"; `to` skips the choosing,
   on a friend's own page. `back` shows what was there before. */
export function startGift(core, id, from, { to = null, back = () => core.close(), given = () => {} } = {}) {
  const it = itemById(id);
  if (!it) return;
  if (to) ask(to); else choose();

  async function choose() {
    const box = part("gift-friends");
    box.innerHTML = `<p class="item-sheet__line" role="status">One moment.</p>`;
    core.show({ name: `Give ${theName(it)}`, about: ABOUT, extra: box, buttons: [], onAct: (a) => { if (a === "back") back(); } });
    const s = core.spec;
    let list;
    try { list = (await (await loadApi()).giftFriends(id)).friends; } catch (e) { if (core.spec === s) core.set({ extra: null, line: words(e) }); return; }
    if (core.spec !== s) return;
    if (!list.length) { core.set({ extra: null, line: "You have no friends here yet.", buttons: [{ label: "Find friends", href: "/you/friends/", icon: "heart" }, { label: "Go back", act: "back", icon: "x" }] }); return; }
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    for (const f of list) {
      const li = document.createElement("li"), b = document.createElement(f.why ? "span" : "button");
      if (!f.why) { b.type = "button"; b.addEventListener("click", () => ask(f)); }
      b.className = "glist__row gift-friend";
      b.toggleAttribute("data-off", !!f.why);
      b.append(discNode(f.handle, "disc--row", f.pic, null, { patch: false }));
      b.insertAdjacentHTML("beforeend", `<span class="glist__label">${htmlEscape(f.handle)}${f.why ? `<span class="glist__sub">${htmlEscape(f.why)}</span>` : ""}</span>${f.wished ? `<span class="gift-wished">${core.icon("heart")}Wished for</span>` : ""}${f.why ? "" : `<span class="glist__chevron" aria-hidden="true">${core.icon("chevron-right")}</span>`}`);
      li.append(b);
      ul.append(li);
    }
    box.replaceChildren(ul);
    const first = ul.querySelector("button");
    if (first) first.focus();
  }

  async function ask(friend, was = { note: "", secret: false }) {
    const price = priceOf(it), shop = from === "shop";
    /* A page that has not asked yet asks now what coins there are. */
    if (shop && !keptPurse()) {
      core.show({ name: `Buy it for ${friend.handle}?`, line: "One moment.", buttons: [{ label: "Cancel", act: "back", icon: "x" }], onAct: () => back() });
      const s = core.spec;
      try { await (await import("./trade-sync.js")).openTradingPost(); } catch (e) { if (core.spec === s) core.set({ line: words(e) }); return; }
      if (core.spec !== s) return;
    }
    const have = (keptPurse() || { coins: 0 }).coins;
    const box = part("gift-ask");
    box.innerHTML = `<ul class="glist__rows"><li><label class="glist__row"><span class="glist__label">Add a note</span><span class="depot-pop"><select data-gift-note><option value="">None</option>${GIFT_NOTES.map((t, i) => `<option value="${i}">${htmlEscape(t)}</option>`).join("")}</select>${icon("chevron-down")}</span></label></li>`
      + `<li><label class="glist__row"><span class="glist__label">Send it secretly</span><span class="switch"><input type="checkbox" data-gift-secret><span class="switch__track"></span></span></label></li></ul>`;
    const note = box.querySelector("[data-gift-note]"), secret = box.querySelector("[data-gift-secret]");
    note.value = was.note; secret.checked = was.secret;
    const short = shop && price > have;
    let busy = false;
    const spec = {
      name: `${shop ? "Buy it for" : "Give it to"} ${friend.handle}?`, about: [...ABOUT.slice(1), SECRET], ...between(id, friend, was.secret),
      ...(shop ? { ledger: buyRows(price, have) } : {}), extra: short ? null : box, line: short ? "" : "This cannot be undone.",
      buttons: short ? [{ label: "Earn coins", href: "/you/missions/" }, { label: "Cancel", act: "back", icon: "x" }] : [{ label: shop ? "Buy and give" : "Give it", act: "give", icon: "gift" }, { label: "Cancel", act: "back", icon: "x" }],
      focus: "",
      onAct: async (a) => {
        if (a === "back") { if (to) back(); else choose(); return; }
        if (a !== "give" || busy) return;
        busy = true;
        const btn = core.el.querySelector("[data-act=give]");
        if (btn) btn.disabled = true;
        try {
          const [api, sync] = await Promise.all([loadApi(), import("./trade-sync.js")]);
          await sync.openTradingPost();
          const v = await api.giveGift({ to: friend.handle, item: id, from, note: note.value === "" ? null : Number(note.value), secret: secret.checked });
          sync.fold(v);
          core.show({ name: secret.checked ? "It is on its way" : `Given to ${friend.handle}`, ...between(id, friend, secret.checked), line: secret.checked ? `${friend.handle} will find a present from a secret friend.` : "", buttons: [{ label: "Done", act: "done" }], focus: "[data-act=done]" });
          given(v);
        } catch (e) {
          core.set({ extra: null, line: words(e), buttons: [{ label: "Close", act: "close" }], focus: "" });
        } finally { busy = false; }
      },
    };
    secret.addEventListener("change", () => {
      const now = between(id, friend, secret.checked);
      core.redraw({ pic: now.pic, onPic: now.onPic });
    });
    core.show(spec);
  }
}

/* A present in the inbox, opened (or looked at again): what it is, from
   whom when that is known, and what to do with it. `changed(gift)` gives
   the page the gift as it is now. */
export async function showGift(core, gift, { changed = () => {} } = {}) {
  let g = gift;
  const fresh = !g.opened;
  if (fresh) {
    core.show({ name: "A present", pic: presentHtml(), about: [], line: "", buttons: [{ label: "Close", act: "close" }] });
    const s = core.spec;
    try {
      const [api, sync] = await Promise.all([loadApi(), import("./trade-sync.js")]);
      await sync.openTradingPost();
      const r = await api.openGift(g.id);
      g = r.gift;
      sync.fold(r.trade);
      changed(g);
    } catch (e) { if (core.spec === s) core.set({ line: words(e) }); return; }
    if (core.spec !== s) return;
  }
  paint(fresh);

  function paint(opening) {
    const it = itemById(g.item);
    if (!it) { core.set({ line: "This thing is no longer on the site." }); return; }
    const from = g.from ? `From ${g.from}` : g.secret ? "From a secret friend" : "From a friend";
    core.show({
      name: nameOf(it), pic: async () => presentHtml({ thing: await thingPic(g.item, 118)(), open: !opening }), wide: thingWide(g.item) && false,
      onPic: (host) => { if (opening) openPresent(host); },
      state: from, line: [noteText(g.note), g.paid ? `You had one already, so ${g.paid} coins came in its place.` : "", g.guessed === 2 && !g.from ? "That was not them." : ""].filter(Boolean).join(" "),
      about: [g.secret ? "A present sent secretly names nobody. You have one guess, and the one who sent it can show their name at any time." : "", "It is yours for good. A gift is never sold back to the Shop."],
      buttons: [
        g.paid ? null : isKeyboardId(g.item) ? { label: "See it in Your items", href: `/you/items/#${g.item}` } : { label: "Wear it", act: "wear" },
        g.thanked ? null : { label: "Say thank you", act: "thanks", icon: "heart" },
        g.canGuess ? { label: "Guess who", act: "guess", icon: "friends" } : null,
      ].filter(Boolean).concat(g.paid && g.thanked && !g.canGuess ? [{ label: "Close", act: "close" }] : []),
      onAct: act,
    });
  }
  async function act(a) {
    const api = await loadApi();
    if (a === "wear") {
      const { myWorn, setWorn } = await import("./my-outfit.js"), { ownedIds, tryOn } = await import("../engine/depot.js"), { getActive } = await import("../profiles.js");
      const ok = setWorn(tryOn(myWorn(), g.item, ownedIds(getActive())).worn);
      core.set({ line: ok ? "You are wearing it." : "This browser could not save that. Try again.", buttons: core.spec.buttons.filter((b) => b.act !== "wear").concat([{ label: "Your items", href: `/you/items/#${g.item}` }]), focus: "" });
    } else if (a === "thanks") {
      try { g = (await api.thankGift(g.id)).gift; changed(g); core.set({ line: "Your thanks are sent.", buttons: core.spec.buttons.filter((b) => b.act !== "thanks").concat(core.spec.buttons.length < 2 ? [{ label: "Close", act: "close" }] : []) }); }
      catch (e) { core.set({ line: words(e) }); }
    } else if (a === "guess") guess(api);
    else if (a === "back") paint(false);
  }
  async function guess(api) {
    const box = part("gift-friends");
    core.show({ name: "Who was it?", state: "You have one guess.", extra: box, buttons: [], onAct: act });
    const s = core.spec;
    try {
      const { friends } = await api.giftFriends(g.item);
      if (core.spec !== s) return;
      const ul = document.createElement("ul");
      ul.className = "glist__rows";
      for (const f of friends) {
        const li = document.createElement("li"), b = document.createElement("button");
        b.type = "button"; b.className = "glist__row gift-friend";
        b.append(discNode(f.handle, "disc--row", f.pic, null, { patch: false }));
        b.insertAdjacentHTML("beforeend", `<span class="glist__label">${htmlEscape(f.handle)}</span><span class="glist__chevron" aria-hidden="true">${core.icon("chevron-right")}</span>`);
        b.addEventListener("click", async () => {
          for (const x of ul.querySelectorAll("button")) x.disabled = true;
          try { g = (await api.guessGift(g.id, f.handle)).gift; changed(g); } catch (e) { core.set({ extra: null, line: words(e) }); return; }
          if (g.guessed !== 1) { paint(false); return; }
          core.show({ name: "You guessed it", swap: true, pic: `<span class="item-sheet__swap"><span class="gift-to gift-to--big" data-gift-to></span></span>`, onPic: (host) => { const at = host.querySelector("[data-gift-to]"); if (at) { const d = discNode(f.handle, "disc--gift", f.pic, null, { patch: false }); at.append(d); bodyBeside(d, f.handle, f.pic); } }, state: f.handle, line: "", buttons: [g.thanked ? null : { label: "Say thank you", act: "thanks", icon: "heart" }, { label: "Close", act: "close" }].filter(Boolean), onAct: act });
        });
        li.append(b);
        ul.append(li);
      }
      box.replaceChildren(ul);
    } catch (e) { if (core.spec === s) core.set({ extra: null, line: words(e) }); }
  }
}

/* A secret present you gave, from Finished in Trades: whether it was
   opened, and Show my name. */
export function showGiven(core, t, { changed = () => {} } = {}) {
  const it = itemById(t.item);
  if (!it) return;
  core.show({
    name: nameOf(it), ...between(t.item, { handle: t.handle, pic: null }, !t.opened), state: t.opened ? `${t.handle} opened it.` : `${t.handle} has not opened it yet.`,
    line: t.named ? "They know it was you." : "", about: [t.named ? "" : "Showing your name cannot be undone."],
    buttons: t.named ? [{ label: "Close", act: "close" }] : [{ label: "Show my name", act: "name", icon: "eye" }, { label: "Stay secret", act: "close" }],
    onAct: async (a) => {
      if (a !== "name") return;
      try { const { given } = await (await loadApi()).nameGift(t.id); changed(given); showGiven(core, { ...t, named: true }, { changed }); }
      catch (e) { core.set({ line: words(e) }); }
    },
  });
}
