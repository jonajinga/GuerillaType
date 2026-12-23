import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { publicWishlist } from "../social/wishlist.js";
import { publicRating } from "../lb/rating.js";
import { publicHonors } from "../lb/honors.js";
import { givenBadgesOf } from "./badges.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { PROFILE_RE } from "../sync/routes.js";
import { cacheHeaders, cleanPicture, isDay, limitClient, limitUser, readJsonObject, round2, HANDLE_RE } from "../social/common.js";
import { ranksByHandle } from "../social/ranks.js";
export { PICTURE_RE, cleanPicture } from "../social/common.js";
import { placesFor, proofPath } from "../lb/routes.js";
import { deletePlaceDays, placeHistory } from "../lb/history.js";
import { REGISTRY } from "../../../../src/assets/js/engine/layout-registry.js";
import { ensureDefaults, optedOut, setOptOut } from "../social/defaults.js";
import { THINGS, KINDS, STYLES, PLACES, OUTSIDE, KEYBOARD_PLACE, FLAG_PLACE, ART_PLACE, PET_PLACE, petOfThing, petLook } from "../../../../src/assets/js/engine/quarters.js";
import { ROOM_SHOWN } from "../../../../src/assets/js/util/quarters-switch.js";
import { cleanArt } from "../../../../src/assets/js/engine/quarters-art.js";
import { itemById } from "../../../../src/assets/js/engine/depot.js";
import { ensureService } from "../lb/service.js";
import { weekOf } from "../../../../src/assets/js/engine/service.js";
import { loadPartnerKeyboards } from "../social/partner-keyboards.js";
import { shownOf } from "../social/holds.js";
import { cleanPublicBuild } from "../../../../src/assets/js/keyboards/public-build.js";
import { pieceOf } from "../../../../src/assets/js/keyboards/parts.js";
import { cleanPublicRibbons } from "../../../../src/assets/js/engine/ribbons.js";
import type { Env } from "../env.js";

/* Public profiles (M4).

   The one principle: the server never reads sync blobs. What a public
   profile shows is either PUBLISHED by the person's own browser on
   purpose (the summary, labelled on the page as recorded in the owner's
   browser) or VERIFIED by the server itself (leaderboard bests it
   replayed). A public page starts on (the owner, 23 November 2026;
   social/defaults.ts): the person's browser publishes it once they are
   signed in, unless they turned it off. Turning it off deletes the row
   and records the choice (opt_outs, public_page), so no browser
   publishes it again until the person turns it back on.

   The summary is numbers only. No free text, no profile name, no list
   names: unknown keys are dropped, numbers are clamped, and anything of
   the wrong type is dropped rather than coerced. */

const MAX_PUBLIC_BYTES = 16 * 1024;
const MAX_BESTS = 16;
const ACTIVITY_DAYS = 365;

/* Badge ids the Worker knows. Early adopter is worked out from the
   account's age. Contributor is given by the owner, by hand, from the
   desk (profile/badges.ts; migration 0108): it marks help with building
   the site and is never a gift of money. */
export const KNOWN_BADGES = ["early-adopter", "contributor"] as const;

/* The keyboard layouts a level may be on: the site's own list
   (engine/layout-registry.js), plus the numeric pad. */
export const LAYOUT_IDS: readonly string[] = [...REGISTRY.map((l: { id: string }) => l.id), "numpad"];

/* A level and its XP measure skill on one keyboard layout and kind of
   input (src/assets/js/engine/skill.js). They replaced the old `xp` and
   `level`, which counted practice and were removed on 8 November 2026:
   a summary stored before then still has them, and they are dropped
   here like any other unknown key, so an old count is never shown. */
export interface Skill {
  level: number;
  xp: number;
  layout: string;
  input: "keyboard" | "touch";
  /* The alphabet, when it is not the Latin one (src/assets/js/engine/
     skill-summary.js, SCRIPTS). Absent for a Latin level. */
  script?: "cyrl" | "grek";
  /* The measured speed the person's browser publishes (engine/skill.js, curOf's `w`), in wpm. */
  wpm?: number;
}

export interface Summary {
  skill?: Skill;
  streakDays?: number;
  bests: Record<string, { wpm: number; acc: number }>;
  achievements?: number;
  activity: Record<string, number>;
  /* Release 23: which parts the page shows, and the parts that are on.
     Every one is ids from the site's own lists and numbers: a book slug,
     an achievement id, a layout id, a language code, a modifier id. The
     page shows only ids it knows, so nothing here can be free text. */
  show?: Partial<Record<(typeof SHOW_PARTS)[number], boolean>>;
  library?: { s: string; n: number; r?: true }[];
  ach?: string[];
  pinned?: string[];
  fav?: { book?: string; layout?: string; lang?: string; mods?: string[] };
  /* Release 36: the speed-duration curve, the best average speed held
     for each of the six lengths in minutes (src/assets/js/engine/
     endurance-analysis.js, CURVE_MINUTES), as the owner's browser
     worked it out. Leaderboard places need nothing published: the
     switch alone ("ranks" in `show`) lets GET /u/:handle add them. */
  curve?: Record<string, number>;
  /* Release 38: the person's picture, an id from the site's own drawings
     and pictures (lib/og/picture.js), never an upload. */
  pic?: string;
  /* Release 196 on (plans/quarters.md, Q2b; engine/quarters-public.js):
     your quarters, as ids from the quarters' own lists and two dates. */
  quarters?: { step: number; kind: string; style?: string; places: Record<string, string | QuartersArt>; pet?: PetLook; since?: string; day?: string };
  /* Release 303 (WQ6; plans/keyboards.md): the keyboard on the desk of
     their quarters, a keyboard of the Supply Depot by id. Kept only
     while Show my keyboard is on, and then in the room's desk too. */
  keyboard?: string;
  /* Release K7 (plans/keyboards.md, "The showcase"): the active build of
     the keyboard, under the same switch: its name from the site's list,
     its free choices and the ids of the parts it wears, well under 1 KB
     (keyboards/public-build.js). */
  build?: { name: string; settings: object; parts: string[]; free?: string; mark?: number };
  /* The ribbons (plans/ranks-and-honors.md; src/assets/js/engine/
     ribbons-held.js): the order chosen, the ribbons worn with their
     devices, and every ribbon held, all ids of the site's own list. Kept
     only while Show my achievements is on, since ribbons are made of
     achievements. */
  rib?: { o: string; w: [string, number][]; h: string[]; m?: string[]; d?: true };
}
/* The Art place (release 253): the site's background pictures by id, a
   frame of the list, and how often the art changes. */
export interface PetLook { name: string; coat: string; home: string; cloth: string; collar: string }
export interface QuartersArt { pieces: string[]; frame: string; every: string }
export const SHOW_PARTS = ["level", "records", "activity", "library", "achievements", "favorites", "curve", "ranks", "quarters", "keyboard", "shelf", "service"] as const;
export const CURVE_MINUTES = ["1", "5", "10", "20", "30", "60"] as const;
/* The most boards a profile lists its places on. */
export const MAX_PLACES = 24;
const SLUG = /^[a-z0-9-]{1,80}$/;
const ACH_ID = /^[a-z0-9-]{1,60}$/;

function num(v: unknown, lo: number, hi: number, integer: boolean): number | undefined {
  if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
  const c = Math.min(hi, Math.max(lo, v));
  return integer ? Math.round(c) : round2(c);
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/* Validate and clamp a published summary. Exported for the tests. */
export function cleanSummary(input: unknown, nowMs: number = Date.now()): Summary {
  const s = isPlainObject(input) ? input : {};
  const out: Summary = {
    streakDays: num(s.streakDays, 0, 36500, true) ?? 0,
    bests: {},
    achievements: num(s.achievements, 0, 10000, true) ?? 0,
    activity: {},
  };

  /* The level: kept only whole, with a layout from the list and a
     known kind of input. A level is a 5 wpm band, so 1000 is far past
     anything typed. */
  if (isPlainObject(s.skill)) {
    const k = s.skill;
    const level = num(k.level, 1, 1000, true);
    const xp = num(k.xp, 0, 1e9, true);
    if (level !== undefined && xp !== undefined && typeof k.layout === "string" && LAYOUT_IDS.includes(k.layout)
      && (k.input === "keyboard" || k.input === "touch") && (k.script === undefined || k.script === "cyrl" || k.script === "grek")) {
      out.skill = { level, xp, layout: k.layout, input: k.input };
      if (k.script === "cyrl" || k.script === "grek") out.skill.script = k.script;
      /* A speed past 400 wpm is not one a hand can type, so it is
         refused rather than clamped. */
      if (typeof k.wpm === "number" && Number.isFinite(k.wpm) && k.wpm > 0 && k.wpm <= 400) {
        out.skill.wpm = Math.round(k.wpm * 10) / 10;
      }
    }
  }

  /* "time:60", "words:50": a mode and a length, nothing else. */
  if (isPlainObject(s.bests)) {
    let n = 0;
    for (const [key, v] of Object.entries(s.bests)) {
      if (n >= MAX_BESTS) break;
      if (!/^(time|words):\d{1,4}$/.test(key) || !isPlainObject(v)) continue;
      const wpm = num(v.wpm, 0, 400, false);
      const acc = num(v.acc, 0, 100, false);
      if (wpm === undefined || acc === undefined) continue;
      out.bests[key] = { wpm, acc };
      n++;
    }
  }

  /* Sessions per day, for the last 365 days only (a day of slack either
     side for time zones). Older or future days are dropped. */
  if (isPlainObject(s.activity)) {
    const today = Date.parse(new Date(nowMs).toISOString().slice(0, 10) + "T00:00:00Z");
    const from = today - ACTIVITY_DAYS * DAY_MS;
    const to = today + DAY_MS;
    const days = Object.keys(s.activity).filter((d) => isDay(d)).sort();
    for (const day of days) {
      const t = Date.parse(day + "T00:00:00Z");
      if (t < from || t > to) continue;
      const v = num(s.activity[day], 0, 10000, true);
      if (v === undefined || v === 0) continue;
      out.activity[day] = v;
    }
  }

  if (isPlainObject(s.show)) {
    const show = {} as Record<(typeof SHOW_PARTS)[number], boolean>;
    for (const k of SHOW_PARTS) show[k] = s.show[k] === true;
    /* The level and streak had no switch before December 22, 2026, so a
       page kept from then says nothing of it, and shows them. */
    if (s.show.level === undefined) show.level = true;
    out.show = show;
    /* A part that is off carries nothing, whatever was sent. */
    if (!show.level) { delete out.skill; delete out.streakDays; }
    if (!show.achievements) delete out.achievements;
    if (!show.records) out.bests = {};
    if (!show.activity) out.activity = {};
    if (show.library && Array.isArray(s.library)) {
      out.library = [];
      for (const b of s.library.slice(0, 24)) {
        if (!isPlainObject(b) || typeof b.s !== "string" || !SLUG.test(b.s)) continue;
        const n = num(b.n, 0, 100000, true);
        if (n === undefined) continue;
        out.library.push(b.r === true ? { s: b.s, n, r: true } : { s: b.s, n });
      }
    }
    if (show.achievements && Array.isArray(s.ach)) {
      out.ach = [...new Set(s.ach.filter((a): a is string => typeof a === "string" && ACH_ID.test(a)))].slice(0, 600);
      out.pinned = Array.isArray(s.pinned) ? s.pinned.filter((a): a is string => typeof a === "string" && out.ach!.includes(a)).slice(0, 3) : [];
    }
    if (show.achievements) {
      const rib = cleanPublicRibbons(s.rib) as Summary["rib"] | null;
      if (rib) out.rib = rib;
    }
    if (show.favorites && isPlainObject(s.fav)) {
      const f = s.fav, fav: NonNullable<Summary["fav"]> = {};
      if (typeof f.book === "string" && SLUG.test(f.book)) fav.book = f.book;
      if (typeof f.layout === "string" && LAYOUT_IDS.includes(f.layout)) fav.layout = f.layout;
      if (typeof f.lang === "string" && /^[a-z]{2,3}$/.test(f.lang)) fav.lang = f.lang;
      if (Array.isArray(f.mods)) fav.mods = f.mods.filter((m): m is string => typeof m === "string" && /^[A-Za-z0-9]{1,24}$/.test(m)).slice(0, 3);
      out.fav = fav;
    }
    if (show.curve && isPlainObject(s.curve)) {
      const curve: Record<string, number> = {};
      for (const m of CURVE_MINUTES) {
        const v = num(s.curve[m], 0, 400, false);
        if (v !== undefined && v > 0) curve[m] = Math.round(v * 10) / 10;
      }
      out.curve = curve;
    }
  }
  if (out.show?.quarters) {
    const q = cleanQuarters(s.quarters);
    if (q) {
      /* the desk's keyboard follows its own switch */
      if (!out.show.keyboard) delete q.places[KEYBOARD_PLACE];
      out.quarters = q;
    }
  }
  /* A keyboard of the Depot, by id, while Show my keyboard is on. */
  if (out.show?.keyboard && typeof s.keyboard === "string" && (itemById(s.keyboard) as { slot?: string } | null)?.slot === "keyboard") out.keyboard = s.keyboard;
  /* The active build, while Show my keyboard is on, cleaned against the
     build's own schema and the parts the site sells. Whether they are the
     person's to show is asked at each read (onlyHeld, below). */
  if (out.show?.keyboard) {
    const build = cleanPublicBuild(s.build, pieceOf as (id: string) => { kind: string } | null);
    if (build) out.build = build;
  }
  const pic = cleanPicture(s.pic);
  if (pic) out.pic = pic;
  return out;
}

/* While Your room is put away (util/quarters-switch.js), a summary holds
   none of it: not the room, its pet, or its switch. One stored before
   then loses them here, on its way out. The switch a person chose stays
   in their own profile, for when the room is back. */
export function withoutRoom(env: Env, summary: Summary): Summary {
  if (env.GT_QUARTERS ? env.GT_QUARTERS === "1" : ROOM_SHOWN) return summary;
  const { quarters: _room, ...out } = summary;
  if (out.show) { const { quarters: _switch, ...show } = out.show; out.show = show; }
  return out;
}

/* Your quarters: a step from 1 to 5, a kind and a style from the lists,
   each place holding a thing of that place (the desk's Keyboard a Depot
   keyboard, the Country flag a Depot country flag, the Art place its
   pictures, frame and how often), where each thing stands, and two days. Anything else is dropped. Exported for the
   tests. */
export function cleanQuarters(v: unknown): Summary["quarters"] | undefined {
  if (!isPlainObject(v)) return undefined;
  const step = num(v.step, 1, 5, true);
  const kind = KINDS.find((k) => k.id === v.kind);
  if (step === undefined || !kind) return undefined;
  const out: NonNullable<Summary["quarters"]> = { step, kind: kind.id, places: {} };
  const style = STYLES.find((x) => x.id === v.style);
  if (style && style.step === step && kind.id === "field") out.style = style.id;
  if (isPlainObject(v.places)) {
    for (const pl of [...PLACES, ...OUTSIDE]) {
      const id = v.places[pl.id];
      /* the Art place (release 253): only the site's pictures (at most 50,
         each once) and a frame of the list; none left, no art */
      if (pl.id === ART_PLACE) {
        if (!isPlainObject(id)) continue;
        const art = cleanArt(id) as QuartersArt;
        if (art.pieces.length) out.places[ART_PLACE] = art;
        continue;
      }
      if (typeof id !== "string") continue;
      /* the Country flag place: a country flag of the Supply Depot (release 240) */
      const ok = pl.id === KEYBOARD_PLACE ? (itemById(id) as { slot?: string } | null)?.slot === "keyboard"
        : pl.id === FLAG_PLACE ? /^flag-cc-[a-z]{2}$/.test(id) && !!(itemById(id) as { country?: string } | null)?.country
        : THINGS.some((t) => t.id === id && t.place === pl.id);
      if (ok) out.places[pl.id] = id;
    }
  }
  /* the pet in the Pet's bed place (release 308): its looks, each from the
     site's own lists (a name from the names list, never typed) */
  const petId = out.places[PET_PLACE];
  const animal = typeof petId === "string" ? petOfThing(petId) : null;
  if (animal) out.pet = petLook(v.pet, animal.id) ?? undefined;
  if (isDay(v.since)) out.since = v.since as string;
  if (isDay(v.day)) out.day = v.day as string;
  return out;
}

/* Has more than one person reported this page, and the desk not yet looked? */
const REPORTS_TO_HIDE = 2;
async function reportedByMany(env: Env, userId: string): Promise<boolean> {
  try {
    const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_flags WHERE board = 'page' AND period = 'page' AND user_id = ? AND run_kind = 'page' AND cleared_at IS NULL AND entry_gone_at IS NULL`).bind(userId).first<{ n: number }>();
    return (r?.n ?? 0) >= REPORTS_TO_HIDE;
  } catch { return false; }
}

/* The summary with only what the account may show of the Supply Depot
   (social/holds.ts): the keyboard, the parts of the build, and the
   keyboard and the country flag in the quarters. A thing not held is left
   out and the rest stays; it is never an error. Asked each time the page
   is read, so a thing sold or traded away is gone at the next read, and a
   page kept from before needs no change. What was sent is kept as it was,
   so a thing bought again shows again without being sent again. */
export async function onlyHeld(env: Env, userId: string, s: Summary, needed?: boolean): Promise<Summary> {
  /* A board set out key by key (build.free) that two or more people reported is
     held back until the desk has looked at the page and cleared it, so nobody
     can hide another person's alone. */
  if (s.build?.free && await reportedByMany(env, userId)) { const { free: _free, ...rest } = s.build; s = { ...s, build: rest }; }
  const places = s.quarters?.places;
  const inRoom = [KEYBOARD_PLACE, FLAG_PLACE].map((k) => places?.[k]).filter((v): v is string => typeof v === "string");
  const ids = [...(s.keyboard ? [s.keyboard] : []), ...(s.build?.parts ?? []), ...inRoom];
  if (!ids.length) return s;
  const may = await shownOf(env, userId, ids, needed);
  const out = { ...s };
  if (out.keyboard && !may.has(out.keyboard)) delete out.keyboard;
  /* A board set out key by key is `free`, not an id: nothing to hold. */
  if (out.build && !out.build.parts.every((id) => may.has(id))) {
    /* Cleaned again, so a light that came with a part goes with it. */
    const build = cleanPublicBuild({ ...out.build, parts: out.build.parts.filter((id) => may.has(id)) }, pieceOf as (id: string) => { kind: string } | null);
    if (build) out.build = build; else delete out.build;
  }
  if (out.quarters && inRoom.some((id) => !may.has(id))) {
    out.quarters = { ...out.quarters, places: Object.fromEntries(Object.entries(out.quarters.places)
      .filter(([k, v]) => !((k === KEYBOARD_PLACE || k === FLAG_PLACE) && typeof v === "string" && !may.has(v)))) };
  }
  return out;
}

/* PUT /me/public { profileId, summary, auto? } -- publish, or republish.
   `auto` is a browser's own publish, not a press of the switch: the
   first publish of a page that starts on, and every republish after a
   sync. It is refused, with { public: false, off: true }, once the
   person has turned the page off, so a device that has not heard yet
   cannot bring it back. A press of the switch (no `auto`) turns it on. */
export async function putPublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_PUBLIC_BYTES, "A public profile summary is at most 16 KB.");
  const profileId = body.profileId;
  if (typeof profileId !== "string" || !PROFILE_RE.test(profileId)) {
    throw new HttpError(400, "bad_profile_id", "Malformed profile id.");
  }
  if (!isPlainObject(body.summary)) throw new HttpError(400, "bad_summary", "A summary object is required.");
  await loadPartnerKeyboards(env);
  const summary = withoutRoom(env, cleanSummary(body.summary));
  const ts = nowIso();
  if (body.auto === true && (await optedOut(env, user.id, "public_page"))) {
    return json({ public: false, off: true, handle: user.handle }, request, env);
  }
  await ensureDefaults(env);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO public_profiles (user_id, profile_id, summary, updated_at, pic) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET profile_id = excluded.profile_id,
         summary = excluded.summary, updated_at = excluded.updated_at, pic = excluded.pic`,
    ).bind(user.id, profileId, JSON.stringify(summary), ts, summary.pic ?? null),
    setOptOut(env, user.id, "public_page", false),
  ]);
  /* The record of places is kept only while they are shown. */
  if (!summary.show?.ranks) await deletePlaceDays(env, user.id);
  return json({ public: true, handle: user.handle, profileId, summary: await onlyHeld(env, user.id, summary), updatedAt: ts }, request, env);
}

/* DELETE /me/public -- withdraw it. The row is deleted, not hidden, and
   the choice is kept, so it stays off. */
export async function deletePublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDefaults(env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM public_profiles WHERE user_id = ?`).bind(user.id),
    setOptOut(env, user.id, "public_page", true),
  ]);
  await deletePlaceDays(env, user.id);
  return json({ public: false, off: true }, request, env);
}

/* GET /me/public -- is mine on, and which profile is it, and, when it is
   not, whether the person turned it off (off) or it has simply not been
   published yet. For the Account card, so a second device shows the
   switch the right way, and for the browser that publishes a page that
   starts on. */
export async function getMyPublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const row = await env.DB.prepare(`SELECT profile_id, updated_at FROM public_profiles WHERE user_id = ?`)
    .bind(user.id).first<{ profile_id: string; updated_at: string }>();
  return json(row
    ? { public: true, handle: user.handle, profileId: row.profile_id, updatedAt: row.updated_at }
    : { public: false, off: await optedOut(env, user.id, "public_page"), handle: user.handle }, request, env);
}

/* Early adopter, worked out from the account's age. Nothing is read
   from the database. */
export function badgesFor(env: Env, createdAt: string): { id: string; grantedAt: string }[] {
  const cutoff = Date.parse(env.EARLY_ADOPTER_BEFORE ?? "");
  return Number.isFinite(cutoff) && Date.parse(createdAt) < cutoff ? [{ id: "early-adopter", grantedAt: createdAt }] : [];
}

/* GET /me/badges */
export async function myBadges(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const u = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(user.id).first<{ created_at: string }>();
  return json({ badges: [...badgesFor(env, u?.created_at ?? nowIso()), ...await givenBadgesOf(env, user.id)] }, request, env);
}

/* The leaderboard bests the server verified itself: each all-time board,
   and the fastest daily run. A layout's board (its rows are named
   "<board>~<layout>", migration 0013) holds the same runs again, so it
   is left out. */
export async function verifiedFor(env: Env, userId: string, handle: string) {
  const [all, daily] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT board, period, wpm, raw, acc, consistency, ms, at, proof_key FROM lb_entries
        WHERE user_id = ? AND period = 'all' AND board NOT LIKE '%~%'`,
    ).bind(userId),
    env.DB.prepare(
      `SELECT board, period, wpm, raw, acc, consistency, ms, at, proof_key FROM lb_entries
        WHERE user_id = ? AND board = 'daily' ORDER BY wpm DESC, at LIMIT 1`,
    ).bind(userId),
  ]);
  /* A best run's difficulty and length (plans/race-and-replay-polish.md,
     S6) come from the rating's kept run that is that same run: the same
     board, the same speed, posted within a minute of it. A board holds many
     texts, and the rating keeps one run a text a season, so the board's
     best may have no kept run, or a kept run of another text; then it
     shows neither, rather than another run's numbers. */
  const rated: { board: string; wpm: number; at: string; d: number; chars: number }[] = [];
  try {
    const { results } = await env.DB.prepare(
      `SELECT board, wpm, at, d, chars FROM rating_runs WHERE user_id = ?`,
    ).bind(userId).all<{ board: string; wpm: number; at: string; d: number; chars: number }>();
    rated.push(...(results ?? []));
  } catch { /* no rating table yet: the runs show without them */ }
  const sameRun = (r: { board: string; wpm: number; at: string }) => rated.find((k) =>
    k.board === r.board && Math.abs(k.wpm - r.wpm) < 0.005 && Math.abs(Date.parse(k.at) - Date.parse(r.at)) <= 60_000);
  const out: Record<string, unknown> = {};
  for (const r of [...(all?.results ?? []), ...(daily?.results ?? [])]) {
    const k = sameRun(r);
    out[r.board] = {
      period: r.period, wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
      proof: r.proof_key ? proofPath(r.board, r.period, handle) : null,
      ...(k && k.d > 0 ? { difficulty: Math.round(k.d * 100) / 100 } : {}),
      ...(k && k.chars > 0 ? { chars: k.chars } : {}),
    };
  }
  return out;
}

/* A person's service points this week and all time, from the account
   service's own count (lb/service.ts), never the browser's. Only while
   Show my service points is on (release 323). It never fails the
   answer: with no table yet or no count, nothing is added. */
export async function publicService(env: Env, userId: string, nowMs: number): Promise<{ week: number; all: number } | undefined> {
  try {
    await ensureService(env);
    const week = weekOf(nowMs);
    const { results } = await env.DB.prepare(`SELECT period, pts FROM service_points WHERE user_id = ? AND period IN (?, 'all')`).bind(userId, week).all<{ period: string; pts: number }>();
    const by = new Map((results ?? []).map((r) => [r.period, r.pts]));
    return { week: by.get(week) ?? 0, all: by.get("all") ?? 0 };
  } catch { return undefined; }
}

/* GET /u/:handle -> { handle, provenNo?, since, updatedAt, summary, verified, badges, pic, ranks?, placesOver?, rating?, honors?, honorsTotal?, service? }

   summary.skill may carry the measured speed, `wpm`, and rating (release
   P2) carries the season's kinds, acc, best run and the place by flag.

   Public, cached for a minute. 404 when the handle is unknown or its
   owner has not turned a public profile on: the two are deliberately
   indistinguishable. A rerolled handle 404s at once. */
export async function getPublicProfile(request: Request, env: Env, handle: string): Promise<Response> {
  await limitClient(env, request);
  if (!HANDLE_RE.test(handle)) throw new HttpError(404, "not_found", "No such profile.");
  const row = await env.DB.prepare(
    `SELECT u.id, u.handle, u.created_at, u.pic, p.summary, p.updated_at
       FROM users u JOIN public_profiles p ON p.user_id = u.id WHERE u.handle = ?`,
  ).bind(handle).first<{ id: string; handle: string; created_at: string; pic: string | null; summary: string; updated_at: string }>();
  if (!row) throw new HttpError(404, "not_found", "No such profile.");
  await loadPartnerKeyboards(env);
  let summary: Summary;
  try { summary = cleanSummary(JSON.parse(row.summary)); } catch { summary = cleanSummary({}); }
  summary = await onlyHeld(env, row.id, withoutRoom(env, summary));
  /* The runs the service replayed are best runs too, so they show only
     while Show my best runs is on. A page from before the parts had
     switches shows them, as it shows its bests. */
  const verified = !summary.show || summary.show.records ? await verifiedFor(env, row.id, row.handle) : {};
  const badges = [...badgesFor(env, row.created_at), ...await givenBadgesOf(env, row.id)];
  /* Places on the boards (release 36), only when the owner chose them:
     the server's own count, like the verified runs, never the
     browser's. */
  const nowMs = Date.now();
  const ranks = summary.show?.ranks ? (await placesFor(env, row.id, nowMs)).slice(0, MAX_PLACES) : undefined;
  /* And how the best place moved (release 36, the later part), from
     the daily record that the switch alone starts (lb/history.ts). */
  const placesOver = ranks ? await placeHistory(env, row.id, nowMs) : undefined;
  /* The season's rating and tier (release 37, Q10), only when its own
     switch is on. */
  const rating = await publicRating(env, row.id);
  /* Season honors (release 270, lb/honors.ts), only while Show my
     season honors is on, which the server reads itself. */
  const honors = await publicHonors(env, row.id);
  /* Service points (release 323), only while Show my service points is on. */
  const service = summary.show?.service ? await publicService(env, row.id, nowMs) : undefined;
  /* The rank ranked runs earned; the one by practice goes beside the
     codename as everywhere (social/ranks.ts). */
  const provenNo = (await ranksByHandle(env, [row.handle], true).catch(() => null))?.get(row.handle);
  /* What they would like (social/wishlist.ts), unless they turned that off. */
  const wishlist = await publicWishlist(env, row.id);
  return json({
    handle: row.handle,
    ...(provenNo ? { provenNo } : {}),
    since: row.created_at.slice(0, 10),
    updatedAt: row.updated_at,
    summary,
    verified,
    badges,
    /* The account's own picture first (release 554), then the page's. */
    pic: (row.pic === "" ? null : cleanPicture(row.pic)) ?? summary.pic ?? null,
    ...(ranks ? { ranks } : {}),
    ...(placesOver ? { placesOver } : {}),
    ...(rating ? { rating } : {}),
    ...(honors ? { honors: honors.list, honorsTotal: honors.total } : {}),
    ...(service ? { service } : {}),
    ...(wishlist ? { wishlist } : {}),
  }, request, env, { headers: cacheHeaders(false) });
}
