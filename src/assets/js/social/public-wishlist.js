/* The wishlist on a public page (src/u.njk): the first four things, and
   the rest with one press. Each thing links to its card in the Shop. */
import { htmlEscape } from "../util/dom.js";
import { itemById, priceOf } from "../engine/depot.js";
import { flagOfText } from "../engine/countries.js";
import { cleanWishes } from "../engine/wishlist.js";
import { fillThings, thingMark } from "./thing-pics.js";

const FIRST = 4;
const nameOf = (it) => (it.country ? flagOfText(it.country).replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()) : it.name);

export function paintWishlist(data) {
  const sec = document.getElementById("u-wishlist"), ul = document.getElementById("u-wishlist-tiles"), all = document.getElementById("u-wishlist-all");
  const ids = cleanWishes(data.wishlist), mark = document.querySelector("#u-wishlist-coin");
  if (!ids.length) return;
  let copies = 0;
  const coin = () => (mark ? mark.innerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-uw${++copies}`) : "");
  const paint = (open) => {
    const list = open ? ids : ids.slice(0, FIRST);
    ul.innerHTML = list.map((id) => {
      const it = itemById(id);
      return `<li class="wish-tile"><a class="wish-tile__open" href="/you/shop/#item-${htmlEscape(id)}"><span class="wish-tile__art" aria-hidden="true">${thingMark(id, 88)}</span><span class="wish-tile__name">${htmlEscape(nameOf(it))}</span></a><span class="wish-tile__price">${coin()}<b>${priceOf(it).toLocaleString("en-US")}</b></span></li>`;
    }).join("");
    fillThings(ul);
    all.setAttribute("aria-expanded", String(open));
    all.textContent = open ? "Show fewer" : `All ${ids.length}`;
  };
  all.hidden = ids.length <= FIRST;
  all.addEventListener("click", () => paint(all.getAttribute("aria-expanded") !== "true"));
  paint(false);
  sec.hidden = false;
}
