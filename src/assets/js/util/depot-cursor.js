/* Drawing a Supply Depot cursor on a typing surface: the practice page's
   stage (pages/practice-boot.js) and Settings' preview
   (pages/settings-page.js) draw it the same way, so the preview shows the
   cursor that is chosen. The cursor's image takes the theme's light or
   dark colors, so the caller draws again when the theme changes. */

/* Show the cursor `id` on `stage`, or take it off with "". */
export function showDepotCursor(stage, id) {
  if (!stage) return;
  if (!id) {
    if (stage.hasAttribute("data-depot-cursor")) { stage.removeAttribute("data-depot-cursor"); stage.removeAttribute("data-depot-cursor-behind"); stage.style.removeProperty("--tt-cursor-img"); stage.style.removeProperty("--dc-k"); stage.style.removeProperty("--dc-t"); }
    delete stage.dataset.depotCursorKey;
    return;
  }
  const dark = /dark/.test(getComputedStyle(stage).colorScheme || "");
  const key = `${id}${dark ? ":dark" : ""}`;
  if (stage.dataset.depotCursorKey === key) return;
  stage.dataset.depotCursorKey = key;
  Promise.all([import("../og/outfit-lazy.js"), import("../og/item-views.js")]).then(async ([lazy, views]) => {
    await lazy.loadDepotItems([id]);
    const art = lazy.depotItemArt(id);
    if (!art || art.kind !== "cursor" || stage.dataset.depotCursorKey !== key) return;
    const img = views.cursorDataUrl(art, { seed: "tc", dark });
    stage.style.setProperty("--tt-cursor-img", img);
    fitDepotCursor(stage, img, key);
    stage.setAttribute("data-depot-cursor", id);
    if (art.behind) stage.setAttribute("data-depot-cursor-behind", ""); else stage.removeAttribute("data-depot-cursor-behind");
  }).catch(() => {});
}
/* A drawing fills its 24 by 48 cell to its own height (the brass cursor
   rows 9 to 39, a quill 2 to 40), so the image itself is measured once a
   wear and a theme: drawn on a canvas four times over, the first and last
   rows with ink in them, strokes and all. The cell is then sized and
   moved (typing-surface.css) so the drawing spans the plain line
   cursor's height from its top (the owner, November 29, 2026): the
   letters' own box in the typing font (engine/cursor-fit.js), at every
   width. A canvas needs no layout, so it measures while the
   page is still hidden; without a measure the CSS keeps its old size. */
function fitDepotCursor(stage, url, key) {
  const m = /^url\("(.*)"\)$/.exec(url);
  if (!m) return;
  const im = new Image();
  im.onload = () => {
    try {
      const W = 96, H = 192, c = document.createElement("canvas");
      c.width = W; c.height = H;
      const g = c.getContext("2d");
      g.drawImage(im, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data;
      const inked = (y) => { for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 64) return true; return false; };
      let top = 0, bottom = H - 1;
      while (top < H && !inked(top)) top++;
      while (bottom > top && !inked(bottom)) bottom--;
      if (bottom - top < 16 || stage.dataset.depotCursorKey !== key) return;
      stage.style.setProperty("--dc-k", (H / (bottom + 1 - top)).toFixed(4));
      stage.style.setProperty("--dc-t", (top / H).toFixed(4));
    } catch { /* the CSS keeps its old size */ }
  };
  im.src = m[1];
}
