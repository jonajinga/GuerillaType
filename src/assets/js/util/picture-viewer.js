/* A picture of a work, larger (the owner's request of 9 November 2026):
   a book's or a story's cover, a fable's illustration. A click on one,
   or Enter on the cover of an item's page, opens it in a dialog, whole,
   with one line of credit under it (the work in italics, the artist and
   the year) and an i button that opens its rights in plain words, in the
   site's information sheet. It closes with its X,
   Esc, a click outside the picture, or a swipe down on a touch screen;
   focus stays inside while it is open and goes back where it was.

   main.js loads this on the first click on [data-picture] (a cover on
   an item's page, which carries its own picture, credit and license) or
   [data-cover] (a list's thumbnail, "book:<slug>", "story:<slug>" or
   "parable:<id>"), so a page that is only looked at loads nothing more.
   A thumbnail's whole picture and words come from /data/covers.json
   (src/covers-data.njk), asked for on the first such click. The i
   button is a link-less button opened by util/opens.js, which main.js
   wires on every page; the sheet is written once, with the viewer.

   A myth's picture (release 293) opens the same way: the one at the top
   of its reading view carries its own words (data-picture, and
   data-picture-mat for a print or a drawing, which sits on a light mat),
   and a thumbnail on /myths/ is named "myth:<id>", its picture and
   words read from /data/myth-pictures.json on the first press. */

import { icon } from "./icons.js";
import { swipeToClose } from "./sheet-swipe.js";

let dialog = null, frame = null, img = null, creditEl = null, infoBtn = null, rightsEl = null, inner = null, statusEl = null;
let opener = null;
let data = null;
let mythData = null;

function getData() {
  if (!data) {
    data = fetch(`/data/covers.json?v=${encodeURIComponent(window.__cssVersion || "")}`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .catch((e) => { data = null; throw e; });
  }
  return data;
}

function getMyths() {
  if (!mythData) {
    mythData = fetch(`/data/myth-pictures.json?v=${encodeURIComponent(window.__cssVersion || "")}`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .catch((e) => { mythData = null; throw e; });
  }
  return mythData;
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
        <p class="pv__status" role="status"></p>
        <div class="pv__line">
          <p class="pv__credit" id="pv-title"></p>
          <button type="button" class="info-btn pv__info" data-opens="pv-rights" aria-haspopup="dialog" aria-label="About this picture's rights" data-tip="About this picture's rights" hidden>${icon("info")}</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(dialog);
  /* The rights, in the information sheet's own markup (info-button.css),
     beside the viewer so that it stacks over it. */
  const sheet = document.createElement("dialog");
  sheet.className = "dialog info-sheet";
  sheet.id = "pv-rights";
  sheet.setAttribute("aria-labelledby", "pv-rights-title");
  sheet.innerHTML = `<div class="sheet__grip info-sheet__grip" aria-hidden="true"></div>
    <div class="dialog__head info-sheet__head">
      <h2 class="dialog__title info-sheet__title" id="pv-rights-title">About this picture</h2>
      <button type="button" class="dialog__close info-sheet__close" data-closes>${icon("x")}<span class="visually-hidden">Close</span></button>
    </div>
    <div class="dialog__body info-sheet__body"><div class="info-sheet__text"><p class="pv__rights"></p></div><p class="info-sheet__more"><a class="info-sheet__link" href="/guide/library/#covers-larger">More in the guide</a></p></div>`;
  document.body.appendChild(sheet);
  rightsEl = sheet.querySelector(".pv__rights");
  inner = dialog.querySelector(".pv__inner");
  img = dialog.querySelector(".pv__img");
  frame = dialog.querySelector(".pv__frame");
  statusEl = dialog.querySelector(".pv__status");
  creditEl = dialog.querySelector(".pv__credit");
  infoBtn = dialog.querySelector(".pv__info");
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

/* One line: the work in italics, then the artist and the year ("Le
   Chef de l'Hôtel Chatham, Paris, William Orpen, 1921"). A picture with
   no work named gives its description in plain type. */
function setCredit(p) {
  creditEl.textContent = "";
  const work = p.title || "";
  if (work) { const i = document.createElement("i"); i.textContent = work; creditEl.append(i); }
  else creditEl.append(p.alt || "Picture");
  const rest = [p.artist || "Artist unknown", p.year].filter(Boolean).join(", ");
  creditEl.append(`, ${rest}`);
}

function show(p, from) {
  if (!dialog) build();
  opener = focusBack(from);
  inner.style.transform = "";
  inner.style.transition = "";
  statusEl.textContent = "";
  img.removeAttribute("src");
  frame.classList.toggle("pv__frame--mat", !!p.mat);
  img.alt = p.alt || "";
  if (p.w && p.h) { img.width = p.w; img.height = p.h; } else { img.removeAttribute("width"); img.removeAttribute("height"); }
  /* The picture's own shape before it loads (library-extras.css), so the
     box opens at the size it keeps and does not grow. */
  img.toggleAttribute("data-shape", !!(p.w && p.h));
  if (p.w && p.h) { img.style.setProperty("--pv-w", `${p.w}px`); img.style.setProperty("--pv-ar", String(p.w / p.h)); }
  img.src = p.src;
  setCredit(p);
  rightsEl.textContent = p.license || "";
  infoBtn.hidden = !p.license;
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
    show({ src: d.pictureSrc, w: Number(d.pictureW) || 0, h: Number(d.pictureH) || 0, alt: d.pictureAlt, title: d.pictureTitle, artist: d.pictureArtist, year: d.pictureYear, license: d.pictureLicense, mat: "pictureMat" in d }, el);
    return;
  }
  const key = el.getAttribute("data-cover");
  if (!key) return;
  if (key.startsWith("myth:")) {
    let all;
    try { all = await getMyths(); } catch {
      import("./dom.js").then((m) => m.toast && m.toast("The picture did not load. Check your connection, then try again.")).catch(() => {});
      return;
    }
    const m = all.pictures && all.myths ? all.pictures[all.myths[key.slice(5)]] : null;
    if (m) show({ src: m.src, w: m.w, h: m.h, alt: m.alt, title: m.work, artist: m.artist, year: m.year || "", license: m.rights, mat: m.kind !== "painting" }, el);
    return;
  }
  let all;
  try { all = await getData(); } catch {
    import("./dom.js").then((m) => m.toast && m.toast("The picture did not load. Check your connection, then try again.")).catch(() => {});
    return;
  }
  const i = all.items ? all.items[key] : undefined;
  const r = i != null && all.images ? all.images[i] : null;
  if (!r) return;
  show({ src: r[0], w: r[1], h: r[2], alt: r[3], title: r[4], artist: r[5], year: r[6], license: all.licenses ? all.licenses[r[7]] : "" }, el);
}
