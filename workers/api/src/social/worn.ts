import { assertTrustedOrigin, HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { HANDLE_RE, limitUser, readJsonObject } from "./common.js";
import { itemById, cleanWorn } from "../../../../src/assets/js/engine/depot.js";
import { cleanBody } from "./body.js";
import { dyeOf, wornWithDyes, DYE_SOURCES, DYE_PARTS } from "../../../../lib/og/dye.js";
import type { Env } from "../env.js";

/* What a person's picture wears, beside their picture.

   The browser sends the ids of what the open profile's picture wears
   (PUT /me/worn) while its switch, Show what I wear, is on, and an empty
   list when it is off or nothing is worn. The switch starts on (the
   owner's rule: every feature starts on, and each can be turned off).
   Only ids from the Shop's own list are kept, and only the kinds a
   picture wears; the country flag travels with the codename
   (social/codename-flag.ts).

   Wherever this service names a person beside their picture, the list
   goes with it (social/ranks.ts, withRanks): `worn` beside a `handle`,
   `fromWorn` beside a `from`, `withWorn` beside a `with`. An object with
   no picture gets none, so a person whose picture is kept from a viewer
   (a block; social/pictures.ts) keeps their gear from them too.

   Owned. A thing shows only while the account holds it, by the service's
   own record (trade_holdings); an account with no record there yet shows
   nothing worn. wornShown is the one place that decides.
   An earned frame (engine/depot.js, FEATS) is read from the profile in
   the browser, which this service cannot check, so others never see it.

   A color on a part (lib/og/dye.js) is one more entry of the list,
   dye-<part>-<color>: the bandana's, the cloth of a hat's, a scarf's. It
   is kept on a bare part too, so that a hat put back on has its color,
   and shown while its part is there and the color is free or the account
   holds what gives it: the color's own item, or
   the solid bandana of that color. The same query reads those holdings.

   It never fails an answer: if the lookup fails (the column missing
   before its migration, say), the answer goes out without it. */

type Item = { id: string; slot: string; country?: string };
const KINDS = new Set(["frame", "bandana", "head", "face", "neck", "back", "flag", "look"]);
const MAX_WORN = 24;
const item = (id: unknown): Item | null => (typeof id === "string" ? (itemById(id) as Item | null) : null);
const pictureItem = (id: unknown): id is string => { const it = item(id); return !!it && KINDS.has(it.slot) && !it.country; };

/* The ids of a list a picture may wear, by the wearing rules (one of each
   group, four pieces of gear). */
export function cleanWornIds(v: unknown): string[] {
  /* A color is no thing worn: it has no place among the pieces counted,
     and there is at most one for each part. */
  const all = Array.isArray(v) ? v.slice(0, MAX_WORN + 4 * DYE_PARTS.length) : [];
  const ids = all.filter(pictureItem).slice(0, MAX_WORN);
  const list = all.filter((id) => !!dyeOf(id));
  /* Every color passes here; wornShown keeps those the account may use. */
  return wornWithDyes(list, cleanWorn(ids, ids) as string[], DYE_SOURCES) as string[];
}

const notReady = (e: unknown) => /no such (column|table)/i.test(String((e as Error)?.message ?? e));

/* PUT /me/worn { worn: [ids] } -> { worn }. */
export async function putWorn(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 2048, "That is not a list of things worn.");
  if (!Array.isArray(body.worn)) throw new HttpError(400, "bad_worn", "That is not a list of things worn.");
  const worn = cleanWornIds(body.worn);
  try {
    await env.DB.prepare(`UPDATE users SET worn = ? WHERE id = ?`).bind(worn.length ? JSON.stringify(worn) : "", user.id).run();
  } catch (e) {
    if (notReady(e)) throw new HttpError(503, "not_ready", "What you wear can't be shown to others yet. Try again later.");
    throw e;
  }
  return json({ worn }, request, env);
}

/* What of `worn` others see: what the account is known to hold. */
export const wornShown = (worn: string[], held: ReadonlySet<string>): string[] => {
  const items = worn.filter((id) => !dyeOf(id) && held.has(id));
  return wornWithDyes(worn, items, held as Set<string>, true) as string[];
};
const GIVES_COLOR = (DYE_SOURCES as readonly string[]).map((id) => `'${id}'`).join(", ");

const CHUNK = 90; // D1 binds at most 100 values a statement
const parse = (s: string): unknown => { try { return JSON.parse(s); } catch { return null; } };

/* Handles -> what each one's picture wears, and each one's body
   (social/body.ts), for those that have either: one query for both, so a
   body beside a picture costs an answer nothing more. Before the body's
   column is there (migration 0127), what is worn is read as it was. */
export async function looksByHandle(env: Env, handles: Iterable<string>): Promise<{ worn: Map<string, string[]>; body: Map<string, string> }> {
  const list = [...new Set(handles)].filter((h) => HANDLE_RE.test(h)).slice(0, 600);
  const worn = new Map<string, string[]>(), body = new Map<string, string>();
  if (!list.length) return { worn, body };
  const read = (withBody: boolean) => {
    const stmts = [];
    for (let i = 0; i < list.length; i += CHUNK) {
      const part = list.slice(i, i + CHUNK);
      stmts.push(env.DB.prepare(
        `SELECT u.handle AS handle, u.worn AS worn, ${withBody ? "u.body" : "NULL"} AS body,
                (SELECT json_group_array(h.item) FROM trade_holdings h
                  WHERE h.user_id = u.id AND (h.item IN (SELECT value FROM json_each(CASE WHEN u.worn IS NULL OR u.worn = '' THEN '[]' ELSE u.worn END))
                         OR (u.worn LIKE '%"dye-%' AND h.item IN (${GIVES_COLOR})))) AS held
           FROM users u
          WHERE ((u.worn IS NOT NULL AND u.worn <> '')${withBody ? " OR u.body IS NOT NULL" : ""}) AND u.handle IN (${part.map(() => "?").join(", ")})`,
      ).bind(...part));
    }
    return env.DB.batch<{ handle: string; worn: string | null; body: string | null; held: string | null }>(stmts);
  };
  let res;
  try { res = await read(true); } catch (e) { if (!notReady(e)) throw e; res = await read(false); }
  for (const r of res) {
    for (const row of r.results ?? []) {
      if (row.worn) {
        const held = new Set((parse(row.held ?? "[]") as string[] | null) ?? []);
        const w = wornShown(cleanWornIds(parse(row.worn)), held);
        if (w.length) worn.set(row.handle, w);
      }
      /* Read again as it is sent out, so that nothing but a body leaves. */
      const b = row.body ? cleanBody(row.body) : "";
      if (b) body.set(row.handle, b);
    }
  }
  return { worn, body };
}

/* Handles -> what each one's picture wears, for those that wear anything. */
export async function wornByHandle(env: Env, handles: Iterable<string>): Promise<Map<string, string[]>> {
  return (await looksByHandle(env, handles)).worn;
}
