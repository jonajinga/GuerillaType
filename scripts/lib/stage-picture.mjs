/* A game's stage as it is seen, on one canvas, for a gate that counts flashes
   or reads colors. A stage may be one canvas, or layers: sheets, and boxes of
   small pictures that the browser moves (games/word/cutouts.js). Runs in the
   page, and needs nothing from it:

     await p.evaluate(`window.pictureOf = ${pictureOf}`)
     pictureOf(root, x, k)    draws all of root's canvases on the context x, k
                              of its pixels to a px of the page, in the order
                              and at the place, turn, size, and strength in
                              which the browser lays them, and no further than
                              a box that hides what is outside it */
export function pictureOf(root, x, k) {
  const num = (v, or) => (/px$/.test(v) ? parseFloat(v) : or), W = root.clientWidth, H = root.clientHeight;
  const under = (el, m, a) => {
    for (const c of [...el.children].sort((p, q) => (Number(p.style.zIndex) || 0) - (Number(q.style.zIndex) || 0))) {
      const s = c.style; if (s.visibility === "hidden" || s.display === "none" || s.transform.startsWith("translate(-9999")) continue;
      const at = m.multiply(new DOMMatrix([1, 0, 0, 1, num(s.left, 0), num(s.top, 0)])).multiply(new DOMMatrix(s.transform || undefined)), b = a * (s.opacity === "" ? 1 : Number(s.opacity));
      if (c.tagName === "CANVAS") { if (c.width > 1) { x.setTransform(at.a * k, at.b * k, at.c * k, at.d * k, at.e * k, at.f * k); x.globalAlpha = b; x.drawImage(c, 0, 0, num(s.width, W), num(s.height, H)); } } else if (s.overflow === "hidden" && /px$/.test(s.height)) { x.save(); x.setTransform(at.a * k, at.b * k, at.c * k, at.d * k, at.e * k, at.f * k); x.beginPath(); x.rect(0, 0, num(s.width, W), num(s.height, H)); x.clip(); under(c, at, b); x.restore(); } else under(c, at, b);
    }
  };
  x.save(); under(root, new DOMMatrix(), 1); x.restore();
}
