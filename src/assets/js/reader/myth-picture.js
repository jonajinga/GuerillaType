/* A myth's picture at the top of its reading view (release 293; the
   owner's answer of December 5, 2026): one picture for each myth (whole
   since release 392), large, with one line of credit under it
   (the work in italics, the artist and the year) and an i button for the
   rights. Pressed, it opens in the picture viewer (util/picture-viewer.js,
   loaded by main.js on the first press), which shows the same line and
   the same rights. A print or a line drawing sits on a light mat.

   Never on the typing page: only the reader asks for it. A myth that
   has no picture gets nothing, and neither does a reader that
   cannot fetch the list: the text is the page. */

import { icon } from "../util/icons.js";
import { dataUrl } from "../engine/data-url.js";

let list = null;
function load() {
  if (!list) {
    list = fetch("/data/myth-pictures.json", { cache: "default" })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .catch(() => { list = null; return null; });
  }
  return list;
}

/* The one line of credit: work, artist, year. */
export function creditLine(p) {
  const wrap = document.createElement("p");
  wrap.className = "myth-pic__credit";
  const i = document.createElement("i");
  i.textContent = p.work;
  wrap.append(i, `, ${[p.artist || "Artist unknown", p.year].filter(Boolean).join(", ")}`);
  return wrap;
}

/* The figure for the myth `id`, or null. */
export async function mythPicture(id) {
  const all = await load();
  const p = all && all.myths && all.pictures ? all.pictures[all.myths[id]] : null;
  if (!p) return null;
  const mat = p.kind !== "painting";
  const fig = document.createElement("figure");
  /* Its room is kept from its size in the list, before the file has
     loaded (myth-pic--sized, library-extras.css): until release 435 the
     picture took no room until it arrived and pushed the text down
     (audit of December 11, 2026, F10). */
  const sized = p.w > 0 && p.h > 0;
  fig.className = `myth-pic${mat ? " myth-pic--mat" : ""}${sized ? " myth-pic--sized" : ""}`;
  if (sized) { fig.style.setProperty("--pw", String(p.w)); fig.style.setProperty("--ph", String(p.h)); }
  fig.innerHTML = `<button type="button" class="myth-pic__open" data-picture data-tip="View larger"><span class="visually-hidden">View larger: </span><img class="myth-pic__img" decoding="async"></button>
    <div class="myth-pic__line"><button type="button" class="info-btn myth-pic__info" data-opens="myth-pic-rights" aria-haspopup="dialog" aria-label="About this picture's rights" data-tip="About this picture's rights">${icon("info")}</button></div>`;
  const open = fig.querySelector(".myth-pic__open");
  Object.assign(open.dataset, { pictureSrc: dataUrl(p.src), pictureW: p.w, pictureH: p.h, pictureAlt: p.alt, pictureTitle: p.work, pictureArtist: p.artist, pictureYear: p.year || "", pictureLicense: p.rights });
  if (mat) open.dataset.pictureMat = "";
  const img = fig.querySelector("img");
  img.alt = p.alt;
  img.width = p.w;
  img.height = p.h;
  img.src = dataUrl(p.src);
  fig.querySelector(".myth-pic__line").prepend(creditLine(p));
  rightsSheet(p.rights);
  return fig;
}

/* The rights, in the information sheet's own markup (info-button.css),
   written once and set to the picture on show. */
function rightsSheet(text) {
  let sheet = document.getElementById("myth-pic-rights");
  if (!sheet) {
    sheet = document.createElement("dialog");
    sheet.className = "dialog info-sheet";
    sheet.id = "myth-pic-rights";
    sheet.setAttribute("aria-labelledby", "myth-pic-rights-title");
    sheet.innerHTML = `<div class="sheet__grip info-sheet__grip" aria-hidden="true"></div>
    <div class="dialog__head info-sheet__head">
      <h2 class="dialog__title info-sheet__title" id="myth-pic-rights-title">About this picture</h2>
      <button type="button" class="dialog__close info-sheet__close" data-closes>${icon("x")}<span class="visually-hidden">Close</span></button>
    </div>
    <div class="dialog__body info-sheet__body"><div class="info-sheet__text"><p class="myth-pic__rights"></p></div><p class="info-sheet__more"><a class="info-sheet__link" href="/myths/credits/">Every picture and where it comes from</a></p></div>`;
    document.body.appendChild(sheet);
  }
  sheet.querySelector(".myth-pic__rights").textContent = text;
}
