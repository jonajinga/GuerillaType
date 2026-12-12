/* The one header of a text of your own on the practice page, in page
   mode and in part mode alike (plans/your-texts.md, "Typing a text").

   Above the text: the chapter the page is in, as a pop-up button, "Chapter
   4/15", that opens the contents (a link for each chapter, which opens
   it in page mode), and a thin bar for the whole text, its percent typed.
   A text with one chapter has no chapter button. The title of the text is
   the way back, in the test bar (practice-boot.js, renderBackLink), and
   the page or part under the text is the caption (captionParts).

   A library book keeps the header it has; this is drawn only when the
   slug is a text of yours. Drawn again on every boot and after every
   run, so it touches only what changed: an open contents stays open. */

import { menuButton } from "../util/menu-button.js";
import { icon } from "../util/icons.js";

const nf = new Intl.NumberFormat();

/* What the contents looks like when it was last drawn, so a repaint
   with the same chapters and the same chapter leaves it alone. */
const SIG = "ownSig";

/* host: the <header>. `chapters` is [{ title }], `ch` the chapter on the
   page, `href(i)` the address that opens chapter i. */
export function paintOwnHead(host, { chapters, ch, href }) {
  let row = host.querySelector(".tt-head__own");
  if (!row) {
    row = document.createElement("div");
    row.className = "tt-head__own";
    host.appendChild(row);
  }
  const n = chapters.length;
  const sig = n > 1 ? `${ch}|${chapters.map((c) => c.title || "").join("\u0001")}` : "";
  if (row.dataset[SIG] === sig && (n > 1) === !!row.querySelector(".tt-chapmenu")) return row;
  row.dataset[SIG] = sig;
  const bar = row.querySelector(".tt-textbar");
  row.querySelector(".tt-chapmenu")?.remove();
  if (n < 2) return row;

  const wrap = document.createElement("div");
  wrap.className = "tt-chapmenu";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tt-chapmenu__btn";
  btn.id = "tt-chapmenu-btn";
  btn.setAttribute("aria-haspopup", "menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "tt-chapmenu-list");
  btn.innerHTML = `<span class="tt-chapmenu__text">Chapter ${nf.format(ch + 1)}/${nf.format(n)}</span><span class="tt-chapmenu__chev">${icon("chevron-down")}</span>`;
  const menu = document.createElement("div");
  menu.className = "more-menu tt-chapmenu__menu";
  menu.id = "tt-chapmenu-list";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "Chapters");
  menu.hidden = true;
  menu.innerHTML = chapters.map((c, i) => {
    const title = String(c.title || "").trim();
    return `<a class="more-menu__item" role="menuitem" tabindex="-1" href="${href(i)}" data-ch="${i}"${i === ch ? ' aria-current="true"' : ""}>`
      + `<span class="tt-chapmenu__n">${nf.format(i + 1)}</span>`
      + `<span class="more-menu__label">${escapeHtml(title || `Chapter ${i + 1}`)}</span>`
      + `<span class="more-menu__check">${icon("check")}</span></a>`;
  }).join("");
  wrap.append(btn, menu);
  row.insertBefore(wrap, bar || null);
  menuButton(btn, menu);
  return row;
}

/* The bar for the whole text: `pct` is the percent typed, 0 to 100. */
export function paintOwnBar(host, { title, pct }) {
  const row = host.querySelector(".tt-head__own");
  if (!row) return;
  let bar = row.querySelector(".tt-textbar");
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "tt-textbar";
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.innerHTML = '<span class="tt-textbar__fill"></span>';
    row.appendChild(bar);
  }
  const v = Math.max(0, Math.min(100, Math.floor(Number(pct) || 0)));
  bar.setAttribute("aria-label", `Progress in ${title || "this text"}`);
  bar.setAttribute("aria-valuenow", String(v));
  bar.setAttribute("aria-valuetext", `${v}% typed`);
  bar.firstElementChild.style.width = `${v}%`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
