/* The wishlist on a public page (src/u.njk): the first four things, and
   the rest with one press. Each thing links to its card in the Shop. A
   friend sees Give under each, which buys it for them (social/gift-sheet.js). */
import { htmlEscape } from "../util/dom.js";
import { itemById, priceOf } from "../engine/depot.js";
import { flagOfText } from "../engine/countries.js";
import { GIFT_EVENT } from "./gift-button.js";
import { cleanWishes } from "../engine/wishlist.js";
import { fillThings, thingMark } from "./thing-pics.js";

const FIRST = 4;
const nameOf = (it) => (it.country ? flagOfText(it.country).replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()) : it.name);

export function paintWishlist(data) {
  const sec = document.getElementById("u-wishlist"), ul = document.getElementById("u-wishlist-tiles"), all = document.getElementById("u-wishlist-all");
  const ids = cleanWishes(data.wishlist), mark = document.querySelector("#u-wishlist-coin");
  if (!ids.length) return;
  let copies = 0, friend = document.getElementById("u-follow")?.dataset.friendState === "friends", gone = new Set();
  const give = (document.getElementById("u-wishlist-gift") || {}).innerHTML || "";
  const coin = () => (mark ? mark.innerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-uw${++copies}`) : "");
  const paint = (open) => {
    const left = ids.filter((id) => !gone.has(id)), list = open ? left : left.slice(0, FIRST);
    ul.innerHTML = list.map((id) => {
      const it = itemById(id);
      return `<li class="wish-tile"><a class="wish-tile__open" href="/you/shop/#item-${htmlEscape(id)}"><span class="wish-tile__art" aria-hidden="true">${thingMark(id, 88)}</span><span class="wish-tile__name">${htmlEscape(nameOf(it))}</span></a><span class="wish-tile__price">${coin()}<b>${priceOf(it).toLocaleString("en-US")}</b></span>${friend ? `<button type="button" class="btn wish-tile__give" data-give="${htmlEscape(id)}" aria-label="Give the ${htmlEscape(nameOf(it))}">${give}<span>Give</span></button>` : ""}</li>`;
    }).join("");
    fillThings(ul);
    all.setAttribute("aria-expanded", String(open));
    all.textContent = open ? "Show fewer" : `All ${ids.length}`;
  };
  all.hidden = ids.length <= FIRST;
  document.addEventListener("gt:friend-here", (e) => { if (friend !== e.detail.friends) { friend = e.detail.friends; paint(all.getAttribute("aria-expanded") === "true"); } });
  ul.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-give]");
    if (!b) return;
    const [{ sheetCore }, m] = await Promise.all([import("./item-sheet.js"), import("./gift-sheet.js")]), core = sheetCore(), id = b.dataset.give;
    if (core) m.startGift(core, id, "shop", { to: { handle: data.handle, pic: data.pic }, given: () => { gone.add(id); paint(all.getAttribute("aria-expanded") === "true"); window.dispatchEvent(new CustomEvent(GIFT_EVENT)); } });
  });
  all.addEventListener("click", () => paint(all.getAttribute("aria-expanded") !== "true"));
  paint(false);
  sec.hidden = false;
}
