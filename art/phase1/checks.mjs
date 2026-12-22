/* Phase 1's checks (art/STANDARD.md, section 8), with art/check.mjs's
   measures: each head at 192, 96, 48 and 32 px in both themes (outer edge
   contrast against the page and a card, clean points, a character under
   16 KB); every item on two heads at 96 px in both themes (the same);
   and the fit: each pair of glasses' lenses over both eyes on every head,
   each hat's brim over the bandana on every head; and each hat's seat and
   the monocle's eye on every head (seat.mjs). */

import { createRequire } from "node:module";
import { theme, contrast } from "../tokens.mjs";
import { head, HEAD_IDS, anchors, WARM, MANDRILL } from "./heads.mjs";
import { FACE_ITEMS, HEADGEAR } from "./items.mjs";
import { pointCheck, edgeContrast } from "../check.mjs";
import { measureSeats } from "./seat.mjs";
import { checkNape } from "./nape.mjs";

export async function runChecks1() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const out = { heads: [], items: [], fit: [], colors: [] };
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const who of HEAD_IDS) for (const size of [192, 96, 48, 32]) {
      const svg = head(who, th, { size, disc: false });   // the disc is the page's paper: the drawing's edge is measured without it
      const g1 = await edgeContrast(page, svg, t.ground), g2 = await edgeContrast(page, svg, t.card);
      out.heads.push({ theme: th, who, size, bytes: Buffer.byteLength(svg), pts: pointCheck(svg, 1), edge: Math.min(g1.p01, g2.p01) });
    }
    for (const it of [...FACE_ITEMS, ...HEADGEAR]) for (const who of ["gorilla", "orangutan-warm"]) {
      const svg = head(who, th, { size: 96, items: [it], disc: false });
      const g1 = await edgeContrast(page, svg, t.ground), g2 = await edgeContrast(page, svg, t.card);
      out.items.push({ theme: th, id: it.id, name: it.name, who, bytes: Buffer.byteLength(svg), pts: pointCheck(svg, 1), edge: Math.min(g1.p01, g2.p01) });
    }
    out.colors.push({ theme: th, what: "Warm hair against the page", ratio: contrast(WARM, t.ground) });
    for (const [k, c] of Object.entries(MANDRILL)) out.colors.push({ theme: th, what: `Mandrill's ${k} against the fur`, ratio: contrast(c, t.ink) });
  }
  // the fit: the glasses over both eyes (each lens centered on its eye by
  // construction, so the check is that both eyes lie on one line, within a
  // unit, and are far enough apart for a bridge), the hats on the band
  for (const who of HEAD_IDS) {
    const A = anchors(who);
    out.fit.push({ who, eyesLevel: Math.abs(A.L.cy - A.R.cy), gap: (A.R.cx - A.R.w / 2) - (A.L.cx + A.L.w / 2), ok: Math.abs(A.L.cy - A.R.cy) < 1 && (A.R.cx - A.R.w / 2) - (A.L.cx + A.L.w / 2) > 1.2 });
  }
  // the seats: every hat on every head's crown, clear of the brow and the
  // eyes, not floating; the monocle on the left eye (seat.mjs)
  out.seats = await measureSeats(page);
  // the nape: no page between the head and the case, no step (nape.mjs)
  out.nape = await checkNape(page);
  await browser.close();
  const fails = [
    ...out.seats.rows.filter((x) => !x.ok),
    ...out.nape.rows.filter((x) => !x.ok),
    ...out.heads.filter((h) => !h.pts.pass || h.edge < 3 || h.bytes > 16384),
    ...out.items.filter((h) => !h.pts.pass || h.edge < 3 || h.bytes > 16384),
    ...out.fit.filter((x) => !x.ok),
  ];
  out.pass = fails.length === 0;
  out.fails = fails;
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runChecks1();
  console.log("heads max", Math.max(...r.heads.map((h) => h.bytes)), "items max", Math.max(...r.items.map((h) => h.bytes)), "min edge", Math.min(...r.heads.map((h) => h.edge), ...r.items.map((h) => h.edge)).toFixed(1));
  console.log(JSON.stringify(r.fit.map((x) => [x.who, x.eyesLevel.toFixed(2), x.gap.toFixed(2)])));
  console.log(r.pass ? "PASS" : `FAIL ${r.fails.length} ${JSON.stringify(r.fails.slice(0, 6).map((x) => [x.theme, x.who, x.id, x.size, x.bytes, x.edge && x.edge.toFixed(1), x.pts && JSON.stringify(x.pts)]))}`);
}
