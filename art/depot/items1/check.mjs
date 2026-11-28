/* The standard's checks (art/STANDARD.md, section 8) for phase 2's
   items, run by art/check.mjs:

     tokens     every color in a drawing is a token: no hex typed into it
                (a mask's black and white are not colors)
     grays      no gray anywhere: every neutral color is the theme's ink
                or paper exactly, and ink and paper are never thinned by
                an opacity (that would make a gray)
     points     no point closer than 0.25 units of the 96 grid to the
                next, no zero-length segment, every filled subpath closed
     size       the drawing under its budget: 6 KB for an item, without
                the token style block, which the site keeps once in its
                own stylesheet (the file's full size is shown too). A
                frame is proposed at 12 KB (a question for the owner).
     edge       the piece's outer edge at least 3:1 against the page and
                a card, in both themes, measured on its pixels (the 2nd
                percentile of the edge pixels, an edge pixel being an
                opaque one beside a pixel less than half covered, so a
                lone pixel where two edges meet does not decide it)
     words      a background: the site's words (ink) at least 4.5:1 on
                every color in it, so a scene never hides a name

   A piece is measured on its own, without the paper halo it wears over
   the fur (the halo is the ground's own color by design). */

import { ALL } from "./index.mjs";
import { resolve, fileSvg, HEAD_IDS } from "./kit.mjs";
import { anchors } from "../../phase1/heads.mjs";
import { theme, contrast, GROUNDS } from "../../tokens.mjs";

export const BUDGET = { item: 6144, frame: 12288 };
const noMasks = (s) => s.replace(/<mask\b[\s\S]*?<\/mask>/g, "");
const colorsIn = (s) => [...noMasks(s).matchAll(/\s(?:fill|stroke|stop-color)="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
/* gray: an HSL saturation under 10 percent (a pale tint of a hue is not a gray) */
const neutral = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(...v), mn = Math.min(...v), l = (mx + mn) / 2; if (mx === mn) return true; const sat = (mx - mn) / (1 - Math.abs(2 * l - 1)); return sat < 0.1; };
export const noHalo = (s) => s.replace(/<g fill="@paper" stroke="@paper"[^>]*>[\s\S]*?<\/g>/g, "").replace(/<(path|circle)\b[^>]*(fill|stroke)="@paper"[^>]*\/>/g, "");
/* The piece measured with room round it, so a shape cut by its own frame
   (smoke rolling in from the card's edge) shows its real edge. */
export const padded = (s, k = 14) => s.replace(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)" width="[\d.]+" height="[\d.]+"/, (m, x, y, w, h) => `viewBox="${+x - k} ${+y - k} ${+w + 2 * k} ${+h + 2 * k}" width="${+w + 2 * k}" height="${+h + 2 * k}"`);
const ZOOM = { cursor: 8, nameplate: 3, effect: 3, bandana: 4 };

export async function runItemChecks(page, { pointCheck, edgeContrast }) {
  const rows = [];
  for (const it of ALL) {
    const fails = [];
    const tok = it.main(), small = (it.small ? it.small() : "") + (it.s32 ? it.s32() + it.s16() : "");
    // tokens
    const typed = [...noMasks(tok + small).matchAll(/\s(?:fill|stroke|stop-color)="(#[0-9A-Fa-f]{3,6}|rgba?\([^"]*\))"/g)].map((m) => m[1]);
    if (typed.length) fails.push(`typed colors ${[...new Set(typed)].join(" ")}`);
    // grays and thinned ink
    const thinned = [...(tok + small).matchAll(/<[^>]*(?:fill|stroke)="@(?:ink|paper)"[^>]*(?:opacity)=[^>]*>/g)].length + [...(tok + small).matchAll(/<[^>]*opacity="[^"]*"[^>]*(?:fill|stroke)="@(?:ink|paper)"[^>]*>/g)].length;
    if (thinned) fails.push(`ink or paper thinned ${thinned}`);
    const grays = [];
    for (const th of ["light", "dark"]) { const t = theme(th); for (const c of colorsIn(resolve(tok + small, th))) if (neutral(c) && c !== t.ink.toUpperCase() && c !== t.paper.toUpperCase()) grays.push(`${th} ${c}`); }
    if (grays.length) fails.push(`grays ${[...new Set(grays)].join(" ")}`);
    // points, on the file as written
    const file = fileSvg(tok, it.name);
    const pts = pointCheck(file, it.unit);
    if (!pts.pass) fails.push(`points close ${pts.close} zero ${pts.zero} open ${pts.open}`);
    // size
    const body = file.replace(/<style>[\s\S]*?<\/style>/g, "").length, budget = it.family === "frame" ? BUDGET.frame : BUDGET.item;
    if (body > budget) fails.push(`size ${body} over ${budget}`);
    // edge, or the words on a background
    let edge = null, words = null;
    if (it.alone) {
      edge = {};
      for (const th of ["light", "dark"]) {
        const svg = padded(resolve(noHalo(it.alone()), th), it.family === "cursor" ? 24 : it.family === "effect" ? 44 : 14), z = ZOOM[it.family] || 2;
        const a = await edgeContrast(page, svg, GROUNDS[th].page, z, 128), b = await edgeContrast(page, svg, GROUNDS[th].card, z, 128);
        edge[th] = Math.min(a.p02, b.p02);
        if (!(edge[th] >= 3)) fails.push(`edge ${th} ${edge[th] && edge[th].toFixed(2)}`);
      }
    } else {
      words = {};
      for (const th of ["light", "dark"]) {
        const t = theme(th), cs = [...new Set(colorsIn(resolve(tok, th)))];
        words[th] = Math.min(...cs.map((c) => contrast(t.ink, c)));
        if (words[th] < 4.5) fails.push(`words ${th} ${words[th].toFixed(2)}`);
      }
    }
    rows.push({ id: it.id, file: it.file, name: it.name, family: it.family, bytes: file.length, body, budget, minSpacing: pts.minSpacing, edge, words, fails, pass: fails.length === 0 });
  }
  return rows;
}

/* The fit (art/STANDARD.md, section 8: "fits every head it can be worn
   on"): each back, neck and flag piece on all ten heads. A piece fits a
   head when it leaves the eyes and the mouth exactly as they are (no
   pixel changes in a box round each, at 192 px) and stays inside the
   picture's square (nothing of it drawn past the edge). */
export async function runFit(page) {
  const px = 192, k = px / 59.5556, X = (x) => (x - 36.3333) * k, Y = (y) => (y + 4.4444) * k;
  const shot = async (svg) => { await page.setContent(`<body style="margin:0;background:#fff"><div id="x" style="display:inline-block;line-height:0">${svg}</div></body>`); return (await page.locator("#x").screenshot()).toString("base64"); };
  const diff = (a, b, boxes) => page.evaluate(async ([a, b, boxes]) => {
    const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
    const A = await load(a), B = await load(b), W = A.width;
    return boxes.map(([x0, y0, x1, y1]) => { let n = 0; for (let y = Math.max(0, Math.floor(y0)); y < Math.min(A.height, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++) { const o = (y * W + x) * 4; if (Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]) > 24) n++; } return n; });
  }, [a, b, boxes]);
  const rows = [];
  const worn = ALL.filter((it) => ["back", "neck", "flag"].includes(it.family));
  for (const who of HEAD_IDS) {
    const A = anchors(who);
    const boxes = [[A.R.cx - A.R.w / 2 - 0.6, A.R.cy - 1.6, A.R.cx + A.R.w / 2 + 0.6, A.R.cy + 1.6], [A.L.cx - A.L.w / 2 - 0.6, A.L.cy - 1.6, A.L.cx + A.L.w / 2 + 0.6, A.L.cy + 1.6], [A.mouth.x - 6, A.mouth.y - 3, A.mouth.x + 4, A.mouth.y + 3]].map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)]);
    const base = await shot(resolve(ALL.find((i) => i.family === "frame").worn(2, "light", who, px).replace(/<g transform="matrix[^"]*">[\s\S]*?<\/g><\/svg>$/, "</svg>"), "light"));
    for (const it of worn) {
      const svg = resolve(it.worn(2, "light", who, px), "light");
      const [r, l, m] = await diff(base, await shot(svg), boxes);
      rows.push({ id: it.id, who, eyeR: r, eyeL: l, mouth: m, pass: r + l + m === 0 });
    }
  }
  // inside the square: the piece alone, with room round it, draws nothing past the picture's edge
  for (const it of worn) {
    const svg = resolve(it.main(), "light").replace(/viewBox="204 20 268 268" width="268" height="268"/, 'viewBox="164 -20 348 348" width="348" height="348"');
    const out = await page.evaluate(async (b64) => { const i = new Image(); i.src = "data:image/png;base64," + b64; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { if (x >= 40 && x < 308 && y >= 40 && y < 308) continue; if (d[(y * c.width + x) * 4 + 3] > 0) n++; } return n; }, (await (async () => { await page.setContent(`<body style="margin:0;background:transparent"><div id="x" style="display:inline-block;line-height:0">${svg}</div></body>`); return (await page.locator("#x").screenshot({ omitBackground: true })).toString("base64"); })()));
    rows.push({ id: it.id, who: "inside the square", outside: out, pass: out === 0 });
  }
  return rows;
}
