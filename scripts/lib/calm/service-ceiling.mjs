/* A calm ceiling for a screen that only a live account service reaches
   (release 564; the duels and race board, December 19, 2026).

   check-calm answers the account service as unreachable, so a race's
   finish, its replay and a signed-in Duels page are never drawn there.
   The gates that drive a local service (check-live, check-open-duels)
   reach them, and hold each to a ceiling here with the calm gate's own
   measureInPage, at 390 by 844 and 1440 by 900, by the rules of
   plans/quiet.md, section 5: a value above its ceiling fails; one below
   passes with a note; CALM_WRITE=1 writes what was measured where it is
   lower, or where there is no file yet; a ceiling never goes up here.

   The files are scripts/lib/calm/service-ceilings/<slug>.json, one for
   each screen, in the shape of a calm ceilings file with only the build
   that has accounts ("on"). `screens` has calm's tolerance of 0.1;
   codenames are generated, so a row that wraps on one run and not on
   another is allowed one control and one tenth of a screen in `first`
   and `screens`. Each size is measured at rest, as check-calm does. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { measureAtRest, CARD_RULES } from "./measure.mjs";
import { CONTENT, BAR } from "./pages.mjs";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "service-ceilings");
const KEYS = ["sideways", "small", "tiny", "words", "first", "screens"];
const SLACK = { screens: 0.1, first: 1 };
const SIZES = [["390", 390, 844], ["1440", 1440, 900]];

/* Measure `page` as it stands at both sizes and hold it to `slug`'s
   ceilings. `chk(ok, label, detail)` is the gate's own. The page is
   left at the size it had. */
export async function holdServiceCeiling(page, slug, chk, { url = "" } = {}) {
  const file = join(DIR, `${slug}.json`);
  const had = page.viewportSize();
  const got = {};
  for (const [tag, w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(400);
    /* At rest, as check-calm measures: read until two readings agree, so a
       picture still being drawn (its letter shows until then, and counts
       as a word) is not measured half done (release 570; the replay's
       count moved by one between runs). */
    const m = await measureAtRest(page, { content: CONTENT, cardRules: CARD_RULES, bar: BAR, keep: 4 });
    if (m.error) { chk(false, `${slug} at ${tag}: the calm measure ran`, m.error); continue; }
    got[tag] = { m, v: Object.fromEntries(KEYS.map((k) => [k, Number(m[k]) || 0])) };
  }
  if (had) await page.setViewportSize(had);
  const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  if (process.env.CALM_WRITE === "1") {
    const out = old || { page: url || slug, final: false, on: {} };
    for (const [tag] of SIZES) {
      if (!got[tag]) continue;
      const cur = out.on[tag] || {};
      out.on[tag] = Object.fromEntries(KEYS.map((k) => [k, cur[k] === undefined ? got[tag].v[k] : Math.min(cur[k], got[tag].v[k])]));
    }
    mkdirSync(DIR, { recursive: true });
    writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
    console.log(`  NOTE  ${slug}: ceilings written to ${file.replace(/^.*scripts\//, "scripts/")}`);
    return;
  }
  if (!old) { chk(false, `${slug} has its calm ceilings (scripts/lib/calm/service-ceilings/${slug}.json): write them with CALM_WRITE=1`); return; }
  for (const [tag] of SIZES) {
    if (!got[tag]) continue;
    const ceil = old.on[tag] || {};
    const over = KEYS.filter((k) => ceil[k] !== undefined && got[tag].v[k] > ceil[k] + (SLACK[k] || 0) + 1e-9);
    const under = KEYS.filter((k) => ceil[k] !== undefined && got[tag].v[k] < ceil[k] - (SLACK[k] || 0) - 1e-9);
    const worst = over.map((k) => `${k} ${got[tag].v[k]} > ${ceil[k]}${got[tag].m.worst && got[tag].m.worst[k] ? `: ${JSON.stringify(got[tag].m.worst[k]).slice(0, 220)}` : ""}`).join("; ");
    chk(!over.length, `${slug} at ${tag} is within its calm ceilings (${KEYS.map((k) => `${k} ${got[tag].v[k]}`).join(", ")})`, worst);
    if (under.length) console.log(`  NOTE  ${slug} at ${tag}: under its ceiling for ${under.join(", ")}; CALM_WRITE=1 lowers it`);
  }
}
