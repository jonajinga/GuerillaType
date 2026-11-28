/* The standard's checks (art/STANDARD.md, section 8) for phase 4, run by
   art/check.mjs:

     ids        every achievement id the site uses (catalog.json), the
                three old ids and the profile's Early adopter have a badge
                file at every size, earned and not yet earned
     tokens     every color a token (no hex typed into a drawing)
     grays      none: neutrals are the theme's ink and paper exactly
     points     no point closer than 0.25 units of the drawing's grid
     size       a badge under 6 KB (an item), a boss under 16 KB (a
                character), without the token style block
     edge       each group's badge, earned and not, at 44 and 16 px, a
                step badge of each length, and every boss in every state,
                3:1 against the page and a card in both themes */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { BADGES, CATALOG, SETS } from "./write.mjs";
import { badgeSvg } from "./badge.mjs";
import { EMBLEMS } from "./emblems.mjs";
import { BOSSES, STATES, bossSvg } from "./bosses.mjs";
import { resolve, fileSvg } from "../depot/items1/kit.mjs";
import { theme, GROUNDS } from "../tokens.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const noMasks = (s) => s.replace(/<mask\b[\s\S]*?<\/mask>/g, "");
const colorsIn = (s) => [...noMasks(s).matchAll(/\s(?:fill|stroke|stop-color)="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
const neutral = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(...v), mn = Math.min(...v), l = (mx + mn) / 2; if (mx === mn) return true; return (mx - mn) / (1 - Math.abs(2 * l - 1)) < 0.1; };
function statics(tok, unit, budget, pointCheck) {
  const fails = [];
  if (/\s(?:fill|stroke|stop-color)="#/.test(noMasks(tok))) fails.push("typed color");
  for (const th of ["light", "dark"]) { const t = theme(th); for (const c of colorsIn(resolve(tok, th))) if (neutral(c) && c !== t.ink.toUpperCase() && c !== t.paper.toUpperCase()) fails.push(`gray ${th} ${c}`); }
  const file = fileSvg(tok, "x"), body = file.replace(/<style>[\s\S]*?<\/style>/g, "").length;
  const pts = pointCheck(file, unit);
  if (!pts.pass) fails.push(`points close ${pts.close} zero ${pts.zero} open ${pts.open}`);
  if (body > budget) fails.push(`size ${body} over ${budget}`);
  return { fails: [...new Set(fails)], body };
}
export async function runBadgeChecks(page, { pointCheck, edgeContrast }) {
  const out = { ids: [], badges: [], bosses: [] };
  // every id, at every size
  const ids = [...BADGES.map((b) => b.id), ...Object.keys(CATALOG.aliases)];
  for (const id of ids) { const missing = SETS.filter(([sub]) => !existsSync(join(HERE, "svg", sub, `${id}.svg`))).map(([sub]) => sub || "44"); if (missing.length) out.ids.push({ id, missing }); }
  // the static checks on every badge, every size
  let worst = 0;
  for (const it of BADGES) for (const [sub, o] of SETS) { const r = statics(badgeSvg(it, o), 48 / 96, 6144, pointCheck); worst = Math.max(worst, r.body); if (r.fails.length) out.badges.push({ id: it.id, size: sub || "44", fails: r.fails }); }
  out.worstBadge = worst;
  // edge contrast: each group's badge, each length of step
  const groups = [...new Set(BADGES.map((b) => b.group))];
  const samples = [...groups.map((g) => BADGES.find((b) => b.group === g && !b.mark) || BADGES.find((b) => b.group === g)), ...["wpm-20", "wpm-100", "chars-25m"].map((id) => BADGES.find((b) => b.id === id)), { id: "hidden", name: "Hidden", group: "Hidden", secret: true }];
  out.edges = [];
  for (const it of samples) for (const [earned, L, px] of [[true, 1, 44], [false, 1, 44], [true, -2, 16]]) for (const th of ["light", "dark"]) {
    const svg = resolve(badgeSvg(it, { earned, L, px: px * 4 }), th).replace('viewBox="0 0 48 48"', 'viewBox="-4 -4 56 56"');
    const a = await edgeContrast(page, svg, GROUNDS[th].page, 1, 128), b = await edgeContrast(page, svg, GROUNDS[th].card, 1, 128);
    const e = Math.min(a.p02, b.p02);
    out.edges.push({ id: it.id, earned, px, th, edge: e, pass: e >= 3 });
  }
  // bosses
  for (const b of BOSSES) for (const st of STATES) {
    const r = statics(bossSvg(b, st, 2), 1, 16384, pointCheck);
    const row = { id: b.id, state: st, body: r.body, fails: r.fails, edge: {} };
    for (const th of ["light", "dark"]) {
      const svg = resolve(bossSvg(b, st, 2, 288), th).replace('viewBox="0 0 96 96"', 'viewBox="-8 -8 112 112"');
      const x = await edgeContrast(page, svg, GROUNDS[th].page, 1, 128), y = await edgeContrast(page, svg, GROUNDS[th].card, 1, 128);
      row.edge[th] = Math.min(x.p02, y.p02);
      if (!(row.edge[th] >= 3)) row.fails.push(`edge ${th} ${row.edge[th].toFixed(2)}`);
    }
    out.bosses.push(row);
  }
  out.fails = [...out.ids, ...out.badges, ...out.edges.filter((e) => !e.pass), ...out.bosses.filter((b) => b.fails.length)];
  out.pass = out.fails.length === 0;
  return out;
}
export { EMBLEMS };
