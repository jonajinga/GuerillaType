/* A finished picture book on paper (plans/families.md, F4): its pages two
   to a side, so that the sheets fold into a book.

   A book of four verses has eight pages: the cover, a page that says who
   made it, a page for each verse, The End, and the back. They are printed
   on two sheets, both sides, in the order that reads right once the second
   sheet lies inside the first and both are folded.

   It is printed from a frame of its own, so that nothing of the site's
   pages is on the paper. The names come from the page and go nowhere else. */

import { draw, wordsOf } from "./shape.js";
import { listed, namesIn } from "./book.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* The pages of each printed side, left and right, for a count of pages
   that folds: 8 gives [8,1] [2,7] [6,3] [4,5]. */
export function sidesOf(count) {
  const sides = [];
  for (let a = 1, b = count; a < b; a++, b--) sides.push(a % 2 ? [b, a] : [a, b]);
  return sides;
}

/* Every page's markup, in the order it is read. */
export function pagesOf({ story, scene }, book) {
  /* The whole place is on the paper, and the land goes on past it to the
     edge of the picture. */
  const pic = (set, box, uid) => draw(scene, set, { box: scene.boxes[box] ? box : "cover", uid, day: true }).replace(/(preserveAspectRatio="\w+) slice"/, '$1 meet"');
  const title = `<h1>${esc(story.title)}</h1>`, made = listed(namesIn(book));
  const month = new Date(book.last).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const set = { ...story.start.set };
  let at = 0;
  const verses = story.pages.map((p, i) => {
    const from = at;
    at += p.lines.reduce((n, l) => n + wordsOf(l).length, 0);
    for (const b of p.beats) Object.assign(set, b.set);
    const who = listed(namesIn(book, from, at));
    return `<section class="verse"><div class="pic">${pic(set, "page", `p${i}`)}</div><p class="lines">${p.lines.map(esc).join("<br>")}</p><p class="by">${who ? `Typed by ${esc(who)}` : ""}</p></section>`;
  });
  const pages = [
    `<section class="cover">${title}<div class="pic">${pic(story.cover, "front", "cover")}</div></section>`,
    `<section class="made">${title}${made ? `<p>Made by<br>${esc(made)}</p>` : ""}<p>${esc(month)}</p></section>`,
    ...verses,
    `<section class="made">${scene.spot ? `<div class="spot">${scene.spot.replace("<svg ", '<svg data-by="day" ')}</div>` : ""}<p>The End</p></section>`,
  ];
  while ((pages.length + 1) % 4) pages.push("<section></section>");
  return [...pages, `<section class="back"></section>`];
}

const CSS = (font) => `@font-face{font-family:Book;src:url("${font}") format("woff2")}
@page{size:landscape;margin:0}*{box-sizing:border-box;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html{color-scheme:light;background:#fff}body{font-family:Book,Georgia,serif;color:#1d1a16}
.side{display:grid;grid-template-columns:1fr 1fr;width:100vw;height:100vh;overflow:hidden;break-after:page}.side:last-child{break-after:auto}
section{min-width:0;height:100vh;padding:6vh 3.6vw;overflow:hidden}.pic{overflow:hidden}.pic svg{display:block;width:100%;height:100%;overflow:visible}.spot{width:14vw;margin:auto}h1{font-weight:400;overflow-wrap:anywhere}
.cover{display:grid;grid-template-rows:auto minmax(0,1fr);padding:0;background:#BFE0DA;color:#26304E;text-align:center}.cover h1{padding:6vh 4vw 3vh;font-size:3.6vw;line-height:1.1}
.made{display:grid;align-content:center;gap:5vh;text-align:center;font-size:1.8vw;line-height:1.5;overflow-wrap:anywhere}.made h1{font-size:2.9vw;line-height:1.15}
.verse{display:grid;grid-template-rows:minmax(0,1fr) auto auto;gap:4vh}.verse .pic{border-radius:4px}.lines{font-size:2.15vw;line-height:1.45}.by{min-height:1.5em;font-size:1.35vw;color:#5d574c;overflow-wrap:anywhere}.back{background:#1F636F}`;

export function bookDocument(data, book, { font = "/assets/fonts/site/eb-garamond-latin-400-normal.woff2" } = {}) {
  const pages = pagesOf(data, book);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(data.story.title)}</title><style>${CSS(font)}${data.scene.css}</style></head><body>${sidesOf(pages.length).map(([l, r]) => `<div class="side">${pages[l - 1]}${pages[r - 1]}</div>`).join("")}</body></html>`;
}

/* Opens the browser's own print window on the book. */
export async function printBook(data, book) {
  document.getElementById("book-paper")?.remove();
  const f = document.createElement("iframe");
  f.id = "book-paper";
  f.title = "The book, for the printer";
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  f.style.cssText = "position:fixed;left:-200vw;top:0;width:1056px;height:816px;border:0";
  const ready = new Promise((r) => f.addEventListener("load", r, { once: true }));
  f.srcdoc = bookDocument(data, book);
  document.body.append(f);
  await ready;
  await f.contentDocument.fonts.load("20px Book").catch(() => {});
  f.contentWindow.focus();
  f.contentWindow.print();
}
