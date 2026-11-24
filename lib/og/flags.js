/* Country flags (plans/guerrilla-theme.md, "Country flags"): where their
   drawings are served and how a flag's item id reads. One definition for
   the picture that wears a flag (lib/og/outfit.js), the Depot, the
   Cache and the small flag beside a codename (social/name-flags.js).

   Each flag is its own small file, flag-icons 7.6.0 (MIT), copied by
   scripts/vendor-flags.mjs, so a page loads only the flags it shows.
   The flag's item id is "flag-cc-" and its ISO 3166-1 alpha-2 code
   (engine/countries.js). Plain ESM, no imports, nothing of the browser. */

export const FLAG_VERSION = "7.6.0";
export const FLAG_DIR = `/assets/vendor/flags-${FLAG_VERSION}/`;
export const FLAG_PREFIX = "flag-cc-";
const FLAG_ID_RE = /^flag-cc-([a-z]{2})$/;
const CODE_RE = /^[a-z]{2}$/;

/* An item id's country code ("flag-cc-fr" is "fr"), or "". */
export const flagCode = (id) => { const m = FLAG_ID_RE.exec(String(id || "")); return m ? m[1] : ""; };
export const flagItemId = (cc) => (CODE_RE.test(String(cc || "")) ? FLAG_PREFIX + cc : "");
/* The drawing's address. `dir` is for a page served from elsewhere
   (the board in art/depot). */
export const flagSrc = (cc, dir = FLAG_DIR) => (CODE_RE.test(String(cc || "")) ? `${dir}${cc}.svg` : "");

/* The flag a profile shows beside its codename (social/name-flags.js):
   the country flag it wears and holds, while Show my flag beside my
   codename is on (preferences.codenameFlag, on unless false); else "".
   Held as engine/depot.js counts it, read by hand so no catalog loads:
   bought or traded in, and not traded away since, the latest of these
   deciding and going out on a tie. */
export function ownFlag(profile) {
  const prefs = (profile && profile.preferences) || {};
  if (prefs.codenameFlag === false) return "";
  const dep = (profile && profile.depot) || {};
  const held = (id) => {
    let inn = null, out = null;
    const b = dep.bought && typeof dep.bought === "object" && Object.prototype.hasOwnProperty.call(dep.bought, id) ? dep.bought[id] : undefined;
    if (b !== undefined) inn = b && typeof b.at === "string" ? b.at : "";
    for (const t of Object.values(dep.trades && typeof dep.trades === "object" ? dep.trades : {})) {
      const at = t && typeof t.at === "string" ? t.at : "";
      if (Array.isArray(t && t.in) && t.in.includes(id) && (inn === null || at > inn)) inn = at;
      if (Array.isArray(t && t.out) && t.out.includes(id) && (out === null || at > out)) out = at;
    }
    return inn !== null && (out === null || inn > out);
  };
  for (const id of Array.isArray(prefs.outfit) ? prefs.outfit : []) {
    const cc = flagCode(id);
    if (cc && held(id)) return cc;
  }
  return "";
}
