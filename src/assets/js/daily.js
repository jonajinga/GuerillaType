/* The day's picture behind the page (engine/daily-picture.js has the
 * rules). look.js imports this only for a person who gets one.
 *
 * It keeps out of the way of the first paint and of the first key: the
 * page is drawn and loaded first, then the browser must be idle, and no
 * key may have been pressed for two seconds and no run be under way, so
 * nothing is fetched or changed under a person's hands. A picture laid in place before the
 * first frame, from the last page of the same day (util/paint-mirror.js),
 * is taken over as it is.
 *
 * It never changes while a page is open: the day is read once. Nothing is
 * saved. A browser asked to save data gets no picture. */
import { dayOf, fromPlan, pickOfDay, RARE_KIND, RARE_DAYS, LIBRARY_DIR, MUSEUM_DIR } from "./engine/daily-picture.js";
import { dataBase } from "./engine/data-url.js";

const QUIET = 2000;
const day = dayOf();
let lastKey = 0;
addEventListener("keydown", () => { lastKey = Date.now(); }, { capture: true, passive: true });

const loaded = () => new Promise((ok) => { if (document.readyState === "complete") ok(); else addEventListener("load", () => ok(), { once: true }); });
const idle = () => new Promise((ok) => { if (window.requestIdleCallback) requestIdleCallback(() => ok(), { timeout: 4000 }); else setTimeout(ok, 300); });
async function quiet() {
  await loaded();
  for (;;) {
    await idle();
    /* A run under way (the practice page marks it) is left to end. */
    const wait = document.body.hasAttribute("data-running") ? QUIET : lastKey + QUIET - Date.now();
    if (wait <= 0) return;
    await new Promise((ok) => setTimeout(ok, wait));
  }
}
const read = async (url) => { const r = await fetch(url, { priority: "low" }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };

/* The kind and the tone a person may keep the daily picture to
   (preferences.dailyKind, dailyTone), from the pictures the chooser shows
   under them: the library's, in a build with a data host, and the museum
   ones this site serves itself, read only by a person who asks. */
async function fromCatalog(kind, tone) {
  const [cat, { BACKGROUNDS }, { MUSEUM_KINDS }] = await Promise.all([
    dataBase().origin ? read("/data/pictures.json").catch(() => null) : null,
    import("./engine/backgrounds.js"), import("./engine/picture-kinds.js"),
  ]);
  const wanted = (g, t) => (!kind || g === kind) && (!tone || t === tone);
  /* With no kind asked for, an early photograph may come one day in five. */
  const dirs = new Map();
  for (const p of (cat && cat.pictures) || []) if (wanted(p.g, p.tone) && (kind || (p.g !== "maps" && !p.q && (p.g !== RARE_KIND || day % RARE_DAYS === 0)))) dirs.set(`${p.id}-${p.v}`, LIBRARY_DIR);
  for (const b of BACKGROUNDS) if (wanted(MUSEUM_KINDS[b.group], b.tone)) dirs.set(`${b.id}-${b.v}`, MUSEUM_DIR);
  const key = pickOfDay([...dirs.keys()], day);
  return key ? { key, dir: dirs.get(key), day } : null;
}

let memo = null, memoFor = "";
/* The day's picture for these preferences: { key, dir, day }, or null. */
export function todaysPicture(prefs) {
  const kind = (prefs && prefs.dailyKind) || "", tone = (prefs && prefs.dailyTone) || "";
  const want = `${kind}/${tone}`;
  if (memo && memoFor === want) return memo;
  memoFor = want;
  const mine = memo = (async () => {
    try {
      if (kind || tone) { const p = await fromCatalog(kind, tone); if (p) return p; }
      const plan = await read("/data/picture-days.json");
      const key = fromPlan(plan, day);
      return key ? { key, dir: plan.dir, day } : null;
    } catch { if (memo === mine) memo = null; return null; }
  })();
  return memo;
}

/* Whether the picture may come at once: it is on the page already, or
   the person has just asked for it in Settings. */
export async function dailyPicture(prefs, { now = false } = {}) {
  if (navigator.connection && navigator.connection.saveData) return null;
  if (window.matchMedia && matchMedia("(prefers-reduced-data: reduce)").matches) return null;
  if (!now) await quiet();
  return todaysPicture(prefs);
}
