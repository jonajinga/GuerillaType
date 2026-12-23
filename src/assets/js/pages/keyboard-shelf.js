/* The shelf of keyboards people made, /keyboard/shelf/ (src/keyboard-shelf.njk;
   workers/api/src/social/keyboard-shelf.ts). Each is drawn from the build its
   maker's page publishes, checked again here, and Try it lends it to the
   workbench (keyboards/try-on.js). */
import { getKeyboardShelf } from "../net/api.js";
import { checked, wearOf, madeOf } from "../keyboards/showcase.js";
import { skinOfValues } from "../keyboards/skin.js";
import { boardPic, wearVars } from "../keyboards/swatches.js";
import { knowPartnerKeyboards } from "../keyboards/draw.js";
import { lend } from "../keyboards/try-on.js";

function h(tag, attrs, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) if (k === "text") e.textContent = v; else if (k === "class") e.className = v; else e.setAttribute(k, v); e.append(...kids.filter(Boolean)); return e; }
const $ = (id) => document.getElementById(id), line = $("kb-shelf-line"), list = $("kb-shelf-list");
async function card(k) {
  const pub = checked(k.build); if (!pub || typeof k.handle !== "string") return null;
  const { worn, r } = wearOf(pub), pic = boardPic(worn.form || "", r.form), what = madeOf(pub), name = `${k.handle}'s keyboard`;
  wearVars(pic, await skinOfValues({ ...worn.values, board: r.keycaps === "ink" ? "" : worn.values.board }));
  const go = h("button", { type: "button", class: "btn", text: "Try it", "aria-label": `Try ${name}` });
  go.addEventListener("click", () => { if (lend(pub, k.handle)) location.assign("/keyboard/"); else line.textContent = "This browser could not take it to the workbench."; });
  return h("li", { class: "kb-shelf__card" }, h("div", { class: "kb-shelf__pic" }, pic), h("div", { class: "kb-shelf__foot" }, h("div", { class: "kb-shelf__words" }, h("a", { class: "kb-shelf__name", href: `/u/${encodeURIComponent(k.handle)}`, text: k.handle }), what ? h("span", { class: "kb-shelf__what", text: what }) : null), go));
}
(async () => {
  let got; try { got = await getKeyboardShelf(); } catch { line.textContent = "The account service could not be reached. Check your connection and load the page again."; return; }
  const all = Array.isArray(got && got.keyboards) ? got.keyboards : [];
  if (all.some((k) => k.build && (k.build.parts || []).length)) await knowPartnerKeyboards().catch(() => {});
  const cards = (await Promise.all(all.map((k) => card(k).catch(() => null)))).filter(Boolean);
  line.textContent = cards.length ? "" : "There are none here yet. When there are, each can be tried on your own workbench.";
  list.replaceChildren(...cards); list.hidden = !cards.length;
})();
