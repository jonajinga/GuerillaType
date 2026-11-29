/* Things for your quarters in the Supply Depot (plans/quarters.md, Q1
   and Q2b), in both builds: the sheet that the Depot's Your quarters row
   opens, by place, Standard 50, Rare 150 and Unique 400, all sold at
   once (the owner's answer D1), each drawn by the approved drawings' own
   code with its keyline. Loaded by pages/depot-page.js only when the
   row is pressed or the address is /you/depot/#quarters, so the Depot
   loads no quarters drawing until then. A purchase is asked once more
   in its own dialog; once the Trading Post keeps an account's coins, the
   account service sells it (social/trade-sync.js buyQuartersHere). */

import { getActive } from "../profiles.js";
import { THINGS, PLACES, OUTSIDE, priceOfThing, ownsThing, GRADE_NAMES } from "../engine/quarters.js";
import { buyQuartersThing } from "../social/my-quarters.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";

const n = (v) => Number(v).toLocaleString("en-US");

/* ctx: { balanceNow, purse(), loadSync, say, mark, onBought } */
export async function mountQuarters(ctx) {
  const sheet = document.getElementById("depot-quarters");
  const dlg = document.getElementById("depot-q-confirm");
  if (!sheet || !dlg) return null;
  const [I, K] = await Promise.all([import("../quarters/art/items.js"), import("../quarters/art/kit.js")]);
  const byId = new Map(I.ITEMS.map((it) => [it.id, it]));
  const art = (id, px = 112) => { const it = byId.get(id); return it ? `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true" focusable="false">${K.keyed(() => it.draw({ ctx: true, band: "teal" }))}</svg>` : ""; };
  const box = sheet.querySelector("[data-depot-quarters-list]");
  const status = sheet.querySelector("[data-depot-quarters-status]");

  function paint() {
    const p = getActive(), balance = ctx.balanceNow();
    const focusId = document.activeElement && box.contains(document.activeElement) ? (document.activeElement.closest(".depot-card") || {}).id : "";
    box.innerHTML = [...PLACES, ...OUTSIDE].map((pl) => {
      const list = THINGS.filter((t) => t.place === pl.id);
      if (!list.length) return "";
      const cards = list.map((t) => {
        const price = priceOfThing(t), mine = ownsThing(p, t.id);
        const action = mine
          ? `<a class="depot-card__owned" href="/you/quarters/">${icon("check")}<span>Owned</span><span class="visually-hidden">: ${htmlEscape(t.name)}, in your quarters</span></a>`
          : `<button type="button" class="btn btn--small depot-card__buy" data-buy-q="${htmlEscape(t.id)}" aria-label="Buy ${htmlEscape(t.name)} for ${n(price)} GuerillaCoin"${balance < price ? " data-short" : ""}>Buy</button>`;
        return `<li class="depot-card" id="item-q-${htmlEscape(t.id)}"${mine ? " data-owned" : ""}>`
          + `<span class="depot-card__art qart" aria-hidden="true">${art(t.id)}</span>`
          + `<span class="depot-card__name">${htmlEscape(t.name)}</span>`
          + `<span class="depot-card__meta"><span class="depot-grade">${ctx.mark(t.grade)}<span>${GRADE_NAMES[t.grade]}</span></span>`
          + `<span class="depot-price">${ctx.mark("coin")}<span>${n(price)}<span class="visually-hidden"> GuerillaCoin</span></span></span></span>`
          + action + `</li>`;
      }).join("");
      return `<section class="depot-group" aria-labelledby="depot-q-${pl.id}-h"><h3 class="glist__title" id="depot-q-${pl.id}-h">${htmlEscape(pl.name)}</h3>`
        + `<ul class="depot-grid" aria-labelledby="depot-q-${pl.id}-h">${cards}</ul></section>`;
    }).join("");
    if (focusId) { const again = document.getElementById(focusId); const f = again && again.querySelector("button, a"); if (f) f.focus(); }
  }

  let pending = null, opener = "", busy = false;
  function ask(id) {
    const t = THINGS.find((x) => x.id === id);
    if (!t) return;
    const balance = ctx.balanceNow(), price = priceOfThing(t), short = balance < price;
    pending = t;
    const low = t.name.replace(/^./, (c) => c.toLowerCase());
    document.getElementById("depot-q-confirm-title").textContent = short ? "Not enough coins yet" : `Buy the ${low}?`;
    document.getElementById("depot-q-confirm-text").textContent = short
      ? `${t.name} costs ${n(price)} GuerillaCoin. You have ${n(balance)}. Missions, achievements, and supply drops earn more.`
      : `${t.name} costs ${n(price)} GuerillaCoin. You have ${n(balance)}, and will have ${n(balance - price)} left. Place it in your quarters.`;
    dlg.querySelector("[data-depot-q-confirm-art]").innerHTML = art(t.id, 120);
    document.getElementById("depot-q-confirm-buy").hidden = short;
    dlg.showModal();
    document.getElementById(short ? "depot-q-confirm-title" : "depot-q-confirm-buy").focus();
  }
  sheet.addEventListener("click", (e) => {
    const b = e.target.closest("[data-buy-q]");
    if (b) { opener = b.closest(".depot-card").id; ask(b.dataset.buyQ); }
  });
  for (const b of dlg.querySelectorAll("[data-depot-q-cancel]")) b.addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => { const back = opener && document.getElementById(opener); const f = back && back.querySelector("button, a"); if (f) f.focus(); pending = null; });
  document.getElementById("depot-q-confirm-buy").addEventListener("click", async () => {
    if (!pending || busy) return;
    const t = pending;
    let r;
    if (ctx.purse()) {
      busy = true;
      r = await (await ctx.loadSync()).buyQuartersHere(`q:${t.id}`);
      busy = false;
    } else r = buyQuartersThing(t.id);
    const low = t.name.replace(/^./, (c) => c.toLowerCase());
    const msg = r.ok ? `Bought: ${low}. ${n(r.balance != null ? r.balance : ctx.balanceNow())} GuerillaCoin left. Place it in your quarters.`
      : r.reason === "short" ? "Not enough coins for that yet. Missions, achievements, and supply drops earn more."
      : r.reason === "service" ? `${r.text} Nothing was spent.`
      : "This browser could not save that, so nothing was spent. Try again.";
    ctx.say(msg);
    status.textContent = msg;
    dlg.close();
    ctx.onBought();
    paint();
  });
  return { paint, sheet };
}
