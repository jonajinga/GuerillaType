/* A picture of a work, larger (the owner's request of 9 November 2026):
   a book's or a story's cover, a fable's illustration. A click on one,
   or Enter on the cover of an item's page, opens it in a dialog, whole,
   with its title, credit and license under it. It closes with its X,
   Esc, a click outside the picture, or a swipe down on a touch screen;
   focus stays inside while it is open and goes back where it was.

   main.js loads this on the first click on [data-picture] (a cover on
   an item's page, which carries its own picture, credit and license) or
   [data-cover] (a list's thumbnail, "book:<slug>", "story:<slug>" or
   "parable:<id>"), so a page that is only looked at loads nothing more.
   A thumbnail's whole picture and words come from /data/covers.json
   (src/covers-data.njk), asked for on the first such click. */

import { icon } from "./icons.js";
import { swipeToClose } from "./sheet-swipe.js";

let dialog = null, img = null, titleEl = null, creditEl = null, licenseEl = null, inner = null, statusEl = null;
let opener = null;
let data = null;

function getData() {
  if (!data) {
    data = fetch(`/data/covers.json?v=${encodeURIComponent(window.__cssVersion || "")}`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .catch((e) => { data = null; throw e; });
  }
  return data;
}

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "pv";
  dialog.id = "picture-viewer";
  dialog.setAttribute("aria-labelledby", "pv-title");
  dialog.innerHTML = `<div class="pv__inner">
      <button type="button" class="pv__close" aria-label="Close" data-tip="Close, or press Esc">${icon("x")}</button>
      <div class="pv__frame"><img class="pv__img" alt="" decoding="async"></div>
      <div class="pv__text">
        <h2 class="pv__title" id="pv-title"></h2>
        <p class="pv__status" role="status"></p>
        <p class="pv__credit"></p>
        <p class="pv__license"></p>
      </div>
    </div>`;
  document.body.appendChild(dialog);
  inner = dialog.querySelector(".pv__inner");
  img = dialog.querySelector(".pv__img");
  titleEl = dialog.querySelector(".pv__title");
  statusEl = dialog.querySelector(".pv__status");
  creditEl = dialog.querySelector(".pv__credit");
  licenseEl = dialog.querySelector(".pv__license");
  dialog.querySelector(".pv__close").addEventListener("click", close);
  /* Focus stays inside: a modal dialog keeps it from the page, and Tab
     goes round what the dialog holds rather than out to the browser. */
  dialog.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...dialog.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")].filter((x) => !x.hidden && !x.disabled);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  });
  /* A click on the dimmed space around the picture: the dialog itself
     is the target there, never its contents. */
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener("close", () => {
    document.documentElement.removeAttribute("data-pv-open");
    const back = opener;
    opener = null;
    if (back && back.isConnected) { try { back.focus({ preventScroll: true }); } catch {} }
  });
  img.addEventListener("error", () => { statusEl.textContent = "The picture did not load. Check your connection, then try again."; });
  swipeToClose(inner, close, { distance: 80 });
}

function close() {
  if (dialog && dialog.open) dialog.close();
}

/* Where focus goes back to: the opener when it takes focus, or else the
   title link in its row (a list's thumbnail is not a stop of its own). */
function focusBack(el) {
  if (el.matches("button, a[href], [tabindex]")) return el;
  const row = el.closest("li, article, .lib-item");
  return (row && row.querySelector("a[href]")) || document.activeElement;
}

function show(p, from) {
  if (!dialog) build();
  opener = focusBack(from);
  inner.style.transform = "";
  inner.style.transition = "";
  statusEl.textContent = "";
  img.removeAttribute("src");
  img.alt = p.alt || "";
  if (p.w && p.h) { img.width = p.w; img.height = p.h; } else { img.removeAttribute("width"); img.removeAttribute("height"); }
  img.src = p.src;
  titleEl.textContent = p.title || p.alt || "Picture";
  creditEl.textContent = p.credit || "";
  creditEl.hidden = !p.credit;
  licenseEl.textContent = p.license || "";
  licenseEl.hidden = !p.license;
  document.documentElement.setAttribute("data-pv-open", "");
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(".pv__close").focus();
}

/* Open the picture of `el`: a cover that carries its own (data-picture),
   or a thumbnail named by data-cover. */
export async function openPicture(el) {
  if (!el) return;
  if (el.hasAttribute("data-picture")) {
    const d = el.dataset;
    show({ src: d.pictureSrc, w: Number(d.pictureW) || 0, h: Number(d.pictureH) || 0, alt: d.pictureAlt, title: d.pictureTitle, credit: d.pictureCredit, license: d.pictureLicense }, el);
    return;
  }
  const key = el.getAttribute("data-cover");
  if (!key) return;
  let all;
  try { all = await getData(); } catch {
    import("./dom.js").then((m) => m.toast && m.toast("The picture did not load. Check your connection, then try again.")).catch(() => {});
    return;
  }
  const i = all.items ? all.items[key] : undefined;
  const r = i != null && all.images ? all.images[i] : null;
  if (!r) return;
  show({ src: r[0], w: r[1], h: r[2], alt: r[3], title: r[4], credit: r[5], license: all.licenses ? all.licenses[r[6]] : "" }, el);
}
