/* Country flags (plans/guerrilla-theme.md): where the drawings are and
   how a flag's item id reads. flag-icons 7.6.0 (MIT) in two sprites, small flags and
   large (scripts/flag-sprites.mjs), each flag a <symbol> named for its
   code. The item id is "flag-cc-" and the code. No imports. */

export const FLAG_VERSION = "7.6.0";
export const FLAG_DIR = `/assets/vendor/flags-${FLAG_VERSION}/`;
export const FLAG_PREFIX = "flag-cc-";
/* sprites:start */
export const FLAG_SPRITES = {"s":"flags-s-b59840bc59","l":"flags-l-28eb37b825"};
export const FLAG_LARGE = " ad af as aw bm bn bo br bt bz cy dm do ec eg es fj fk gq gs gt gu hr ht im io ir je kg kh ki ky kz li lk md me mp ms mt mx nf ni om pn pt py rs sa sm sv sx sz tc tm va vg vi zm zw";
/* sprites:end */
const FLAG_ID_RE = /^flag-cc-([a-z]{2})$/;
const CODE_RE = /^[a-z]{2}$/;

/* An item id's country code ("flag-cc-fr" is "fr"), or "". */
export const flagCode = (id) => { const m = FLAG_ID_RE.exec(String(id || "")); return m ? m[1] : ""; };
export const flagItemId = (cc) => (CODE_RE.test(String(cc || "")) ? FLAG_PREFIX + cc : "");
/* A flag's address; `dir` for a page served elsewhere. */
export const flagSrc = (cc, dir = FLAG_DIR) => (CODE_RE.test(String(cc || ""))
  ? `${dir}${FLAG_LARGE.includes(` ${cc}`) ? FLAG_SPRITES.l : FLAG_SPRITES.s}.svg#${cc}` : "");
/* A flag where an <img> was, hidden from screen readers. */
export function flagSvg(cc, { cls = "", w = 16, h = 12 } = {}) {
  const src = flagSrc(cc);
  return src ? `<svg${cls ? ` class="${cls}"` : ""} width="${w}" height="${h}" viewBox="0 0 640 480" preserveAspectRatio="none" focusable="false" aria-hidden="true" data-flag="${cc}"><use href="${src}"/></svg>` : "";
}

/* The flag beside a codename: the one worn and held, while Show my flag
   beside my codename is on (codenameFlag, on unless false); else "".
   Held as engine/depot.js counts it, by hand so no catalog loads: bought
   or traded in and not out since; the latest decides, out on a tie. */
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
