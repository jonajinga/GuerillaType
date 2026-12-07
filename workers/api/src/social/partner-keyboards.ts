import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { limitClient, readJsonObject } from "./common.js";
import { requireOwner } from "../messages/routes.js";
import { ITEMS, PRICES } from "../../../../src/assets/js/engine/depot.js";
import { setPartnerKeyboards } from "../../../../src/assets/js/engine/partner-keyboards.js";
import schema from "../../../../art/keyboards/schema.json";
import type { Env } from "../env.js";

/* Keyboards made with partners (release 307, WQ8; migration 0079;
   plans/wave-quarters.md).

   Each is one definition by art/keyboards/schema.json, kept in
   partner_keyboards and added by the owner from the desk. Nothing about
   a partner is in the repository or the built site; the site reads the
   list from here when a page loads.

   - GET /keyboards/partners: the keyboards, retired ones marked, public,
     cached an hour. Nothing else: no row ids, no dates, no word about terms.
   - GET /desk/partner-keyboards, POST /desk/partner-keyboards,
     PUT /desk/partner-keyboards/:id, POST .../:id/retire and
     POST .../:id/restore: the owner's only (404 to anyone else, as the
     rest of the desk). A definition is checked against the schema here,
     by the checker below, before it is kept.
   - Retiring ends the sale and nothing else: whoever has the keyboard
     keeps it, sells it back and trades it. It is never deleted.
   - The Trading Post reads the whole table into the engine's registry
     (loadPartnerKeyboards) before it answers, so a partner keyboard's id
     is accepted wherever a keyboard's is: buy, sell, list, offers and
     holdings, at the price of its grade, 50, 150 or 400. */

const isMissingTable = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));
const MAX_BODY = 8192;
/* A definition is data: ids and values from the site's lists, colors, a
   name. Its whole text is capped, so a build cannot grow without bound. */
const MAX_DEFINITION = 4096;
const PRICE_BY_GRADE: Record<string, number> = { standard: PRICES.standard!, rare: PRICES.rare!, unique: PRICES.unique! };

type Row = { id: string; definition: string; grade: string; active: number; added: string };
type Def = Record<string, unknown> & { id: string; name: string; grade: string };

/* ---------------------------------------------------------------- *
 * The checker                                                          *
 * ---------------------------------------------------------------- */

/* The part of JSON Schema that art/keyboards/schema.json uses: type,
   enum, const, pattern, minLength, maxLength, required, properties,
   additionalProperties, propertyNames, $ref into $defs, oneOf, allOf with
   if and then, and format date. Written for this file; it adds no
   dependency. Returns the paths that fail, each with a short reason. */
type S = Record<string, any>;
const typeOk = (t: string, v: unknown) =>
  t === "object" ? !!v && typeof v === "object" && !Array.isArray(v)
  : t === "string" ? typeof v === "string"
  : t === "integer" ? Number.isInteger(v)
  : t === "null" ? v === null
  : t === "number" ? typeof v === "number" && Number.isFinite(v)
  : t === "boolean" ? typeof v === "boolean" : t === "array" ? Array.isArray(v) : false;
const same = (a: unknown, b: unknown) => a === b;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const realDate = (v: string) => DATE.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

function check(s: S, v: unknown, at: string, root: S, out: string[]): void {
  if (s.$ref) {
    const name = String(s.$ref).replace("#/$defs/", "");
    const target = root.$defs?.[name];
    if (!target) { out.push(`${at}: unknown reference`); return; }
    check(target, v, at, root, out);
    return;
  }
  const where = at || "definition";
  if (s.type) {
    const types: string[] = Array.isArray(s.type) ? s.type : [s.type];
    if (!types.some((t) => typeOk(t, v))) { out.push(`${where}: wrong kind of value`); return; }
  }
  if ("const" in s && !same(v, s.const)) out.push(`${where}: must be ${JSON.stringify(s.const)}`);
  if (Array.isArray(s.enum) && !s.enum.some((e: unknown) => same(e, v))) out.push(`${where}: not one of ${s.enum.map((e: unknown) => JSON.stringify(e)).join(", ")}`);
  if (typeof v === "string") {
    if (typeof s.minLength === "number" && v.length < s.minLength) out.push(`${where}: shorter than ${s.minLength}`);
    if (typeof s.maxLength === "number" && v.length > s.maxLength) out.push(`${where}: longer than ${s.maxLength}`);
    if (s.pattern && !new RegExp(s.pattern).test(v)) out.push(`${where}: not in the form allowed`);
    if (s.format === "date" && !realDate(v)) out.push(`${where}: not a date, YYYY-MM-DD`);
  }
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Record<string, unknown>;
    for (const r of s.required ?? []) if (!(r in o)) out.push(`${at ? `${at}.` : ""}${r}: required`);
    const props: S = s.properties ?? {};
    for (const [k, val] of Object.entries(o)) {
      const path = at ? `${at}.${k}` : k;
      if (s.propertyNames?.pattern && !new RegExp(s.propertyNames.pattern).test(k)) { out.push(`${path}: name not allowed`); continue; }
      if (props[k]) check(props[k], val, path, root, out);
      else if (s.additionalProperties === false) out.push(`${path}: not part of a keyboard`);
      else if (s.additionalProperties && typeof s.additionalProperties === "object") check(s.additionalProperties, val, path, root, out);
    }
  }
  if (Array.isArray(s.oneOf)) {
    const hits = s.oneOf.filter((sub: S) => { const e: string[] = []; check(sub, v, at, root, e); return !e.length; }).length;
    if (hits !== 1) out.push(`${where}: must match exactly one form`);
  }
  for (const a of s.allOf ?? []) {
    if (a.if) {
      const e: string[] = [];
      check(a.if, v, at, root, e);
      if (!e.length && a.then) check(a.then, v, at, root, out);
    } else check(a, v, at, root, out);
  }
}

/* A definition as the desk may keep it: by the schema, and for a partner
   keyboard: a maker's name, a grade that is sold (standard, rare or
   unique) with the price of that grade, an id the site's own catalog does
   not use, no uploaded drawing, and a sale that does not end before it
   begins. A whole build (release K9) is the same definition with a voice
   and lights, each id and value drawn from the site's own lists by the
   schema (an unknown voice, light, color, speed or profile is refused),
   and no keyboard may give Afterglow, which is earned. Returns the
   messages, none when it passes. */
export function validatePartnerKeyboard(def: unknown): string[] {
  const out: string[] = [];
  if (JSON.stringify(def ?? null).length > MAX_DEFINITION) return [`definition: longer than ${MAX_DEFINITION} characters`];
  check(schema as S, def, "", schema as S, out);
  if (out.length) return out.slice(0, 12);
  const d = def as Def & { maker?: { name?: string }; price?: number | null; artisan?: { svg?: unknown }; lights?: { mode?: string }; sale?: { from: string; to?: string } };
  if (!d.maker || !d.maker.name || !d.maker.name.trim()) out.push("maker.name: a partner keyboard names its maker");
  if (!(d.grade in PRICE_BY_GRADE)) out.push("grade: a partner keyboard is standard, rare or unique, and is bought with GuerillaCoin");
  else if (d.price !== PRICE_BY_GRADE[d.grade]) out.push(`price: ${PRICE_BY_GRADE[d.grade]} for a ${d.grade} keyboard`);
  if ((ITEMS as readonly { id: string }[]).some((it) => it.id === d.id)) out.push("id: the site already has an item with this id");
  if (d.lights && d.lights.mode === "afterglow") out.push("lights.mode: afterglow is earned, and no keyboard gives it");
  if (d.artisan && d.artisan.svg) out.push("artisan.svg: only the site's own shapes, for now");
  if (d.sale && d.sale.to && d.sale.to < d.sale.from) out.push("sale.to: before sale.from");
  return out;
}

/* ---------------------------------------------------------------- *
 * The table                                                            *
 * ---------------------------------------------------------------- */

const NOT_READY = () => new HttpError(503, "not_ready", "Partner keyboards are not ready yet. Try again later.");
const asDef = (r: Row): Def | null => { try { const d = JSON.parse(r.definition); return d && typeof d === "object" ? d : null; } catch { return null; } };

async function rows(env: Env): Promise<Row[]> {
  try {
    const { results } = await env.DB.prepare(`SELECT id, definition, grade, active, added FROM partner_keyboards ORDER BY added, id`).all<Row>();
    return results ?? [];
  } catch (e) {
    if (isMissingTable(e)) return [];
    throw e;
  }
}

/* Reads every partner keyboard, retired ones too, into the engine's
   registry, so Depot lookups (engine/depot.js itemById) know them. The
   Trading Post and the profile call it before they look an item up. */
export async function loadPartnerKeyboards(env: Env): Promise<void> {
  const list: unknown[] = [];
  for (const r of await rows(env)) { const d = asDef(r); if (d) list.push({ ...d, grade: r.grade, retired: !r.active }); }
  setPartnerKeyboards(list);
}

/* The definitions of the retired keyboards an account still holds, for the
   Trading Post's view, so the site can draw and sell them back. */
export async function retiredHeldBy(env: Env, userId: string): Promise<Def[]> {
  try {
    const { results } = await env.DB.prepare(`SELECT p.id, p.definition, p.grade FROM partner_keyboards p
      WHERE p.active = 0 AND (EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = ?1 AND h.item = p.id)
        OR EXISTS (SELECT 1 FROM trade_listings l WHERE l.item = p.id AND l.closed_at IS NULL AND (l.user_id = ?1 OR l.audience = 'everyone')))`)
      .bind(userId).all<Row>();
    return (results ?? []).map((r) => ({ ...(asDef(r) as Def), grade: r.grade, retired: true })).filter((d) => d && d.id);
  } catch (e) {
    if (isMissingTable(e)) return [];
    throw e;
  }
}

/* ---------------------------------------------------------------- *
 * Routes                                                               *
 * ---------------------------------------------------------------- */

/* GET /keyboards/partners -> { keyboards: [definition] }, every one, a
   retired one marked `retired: true` (still drawn, owned, sold back and
   traded, never sold; engine/depot.js forSale). (a sale window of their own, sale.from and sale.to, is the Depot's to
   read). Cached for an hour. Public: nobody signs in to see a shelf. */
export async function publicList(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  /* Retired ones come too, marked, so a page can draw what people own; the registry never offers them for sale. */
  const keyboards = (await rows(env)).map((r) => { const d = asDef(r); return d ? { ...d, ...(r.active ? {} : { retired: true }) } : null; }).filter(Boolean);
  return json({ keyboards }, request, env, { headers: { "Cache-Control": "public, max-age=3600", "Vary": "Origin" } });
}

/* GET /desk/partner-keyboards -> { keyboards: [{ definition, active, added }] }, every one. */
export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const keyboards = (await rows(env)).map((r) => ({ definition: asDef(r), active: !!r.active, added: r.added }));
  return json({ keyboards }, request, env);
}

async function readDefinition(request: Request): Promise<Def> {
  const body = await readJsonObject(request, MAX_BODY, "That keyboard's definition is too long.");
  const def = body.definition;
  const problems = validatePartnerKeyboard(def);
  if (problems.length) throw new HttpError(400, "bad_definition", `That definition does not pass: ${problems.join("; ")}.`);
  return def as Def;
}

/* POST /desk/partner-keyboards { definition } -> { keyboard }. */
export async function deskAdd(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const def = await readDefinition(request);
  const now = new Date().toISOString();
  try {
    await env.DB.prepare(`INSERT INTO partner_keyboards (id, definition, grade, active, added) VALUES (?, ?, ?, 1, ?)`)
      .bind(def.id, JSON.stringify(def), def.grade, now).run();
  } catch (e) {
    if (isMissingTable(e)) throw NOT_READY();
    if (/UNIQUE|PRIMARY KEY/i.test(String((e as Error)?.message ?? e))) throw new HttpError(409, "exists", "A partner keyboard with that id is there already. Edit it instead.");
    throw e;
  }
  return json({ keyboard: { definition: def, active: true, added: now } }, request, env, { status: 201 });
}

async function oneRow(env: Env, id: string): Promise<Row> {
  let r: Row | null = null;
  try { r = await env.DB.prepare(`SELECT id, definition, grade, active, added FROM partner_keyboards WHERE id = ?`).bind(id).first<Row>(); }
  catch (e) { if (isMissingTable(e)) throw NOT_READY(); throw e; }
  if (!r) throw new HttpError(404, "not_found", "No such partner keyboard.");
  return r;
}

/* PUT /desk/partner-keyboards/:id { definition } -> { keyboard }. The id
   stays; the grade stays once anyone holds or lists it, since the price
   they paid followed it. */
export async function deskEdit(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await oneRow(env, id);
  const def = await readDefinition(request);
  if (def.id !== id) throw new HttpError(400, "id_changed", "A keyboard's id cannot change. Add a new keyboard instead.");
  if (def.grade !== row.grade) {
    const held = await env.DB.prepare(`SELECT
        (SELECT COUNT(*) FROM trade_holdings WHERE item = ?1) + (SELECT COUNT(*) FROM trade_listings WHERE item = ?1 AND closed_at IS NULL) AS n`)
      .bind(id).first<{ n: number }>().catch(() => ({ n: 0 }));
    if ((held?.n ?? 0) > 0) throw new HttpError(409, "grade_held", "Someone has this keyboard, so its grade cannot change. Retire it and add another.");
  }
  await env.DB.prepare(`UPDATE partner_keyboards SET definition = ?, grade = ? WHERE id = ?`).bind(JSON.stringify(def), def.grade, id).run();
  return json({ keyboard: { definition: def, active: !!row.active, added: row.added } }, request, env);
}

/* POST /desk/partner-keyboards/:id/retire and .../restore -> { keyboard }. */
export async function deskActive(request: Request, env: Env, ctx: ExecutionContext, id: string, active: boolean): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await oneRow(env, id);
  await env.DB.prepare(`UPDATE partner_keyboards SET active = ? WHERE id = ?`).bind(active ? 1 : 0, id).run();
  return json({ keyboard: { definition: asDef(row), active, added: row.added } }, request, env);
}
