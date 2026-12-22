import { keptAnswer } from "../kept.js";
import type { Env } from "../env.js";
import { isRibbonId } from "../../../../src/assets/js/engine/ribbons.js";

/* GET /ribbons/rarity (plans/ranks-and-honors.md, the ribbons board of
   December 9, 2026): how many people hold each ribbon, so a ribbon rack
   can put the rarest first.

     { people: <public pages that show ribbons, of people with a run on a board>, held: { <id>: <count> } }

   Counted from the public pages only, from the ribbons each lists as
   held (`rib.h`, sent while Show my achievements is on): the service
   never reads a sync blob, so a person whose page is off is not in the
   count, nor is one with no run on a board, since every run there is one
   the service has replayed. Every count is the true one, however small. The same for every
   reader, so it is kept for an hour (kept.ts). */
export const rarity = (request: Request, env: Env): Promise<Response> => keptAnswer(request, env, "ribbons", 3600, () => count(env));

async function count(env: Env) {
  const rows = await env.DB.prepare(`SELECT summary FROM public_profiles p WHERE summary LIKE '%"rib":%'
      AND EXISTS (SELECT 1 FROM lb_entries e WHERE e.user_id = p.user_id)`).all<{ summary: string }>();
  const held: Record<string, number> = {};
  let people = 0;
  for (const r of rows.results ?? []) {
    let s: { rib?: { h?: unknown } } | null = null;
    try { s = JSON.parse(r.summary); } catch { continue; }
    const h = s && s.rib && Array.isArray(s.rib.h) ? s.rib.h : null;
    if (!h) continue;
    const ids = [...new Set(h.filter((id): id is string => isRibbonId(id)))];
    if (!ids.length) continue;
    people++;
    for (const id of ids) held[id] = (held[id] ?? 0) + 1;
  }
  return { people, held };
}
