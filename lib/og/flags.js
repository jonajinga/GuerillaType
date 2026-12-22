/* Country flags (plans/guerrilla-theme.md): flag-icons 7.6.0 (MIT) as
   symbols in sprites (scripts/flag-sprites.mjs), and the item id,
   "flag-cc-" and the code. No imports. */

export const FLAG_VERSION = "7.6.0";
export const FLAG_DIR = `/assets/vendor/flags-${FLAG_VERSION}/`;
export const FLAG_PREFIX = "flag-cc-";
/* sprites:start */
export const FLAG_SPRITES = ["flags-s-b59840bc59","flags-l0-aed4b3c8fa","flags-l1-9d9be8863e","flags-l2-ce84506ff0","flags-l3-34288d1718","flags-l4-8abcad7680","flags-l5-1cde5b3d36","flags-l6-e84d4e6eb4","flags-l7-078b9f983d"];
export const FLAG_LARGE = " ad1 af1 as1 aw1 bm1 bn1 bo2 br2 bt2 bz2 cy2 dm2 do3 ec3 eg3 es3 fj3 fk4 gq4 gs4 gt4 gu4 hr4 ht4 im4 io4 ir4 je5 kg5 kh5 ki5 ky5 kz5 li5 lk5 md5 me5 mp5 ms5 mt6 mx6 nf6 ni6 om6 pn6 pt6 py6 rs7 sa7 sm7 sv8 sx8 sz8 tc8 tm8 va8 vg8 vi8 zm8 zw8";
/* sprites:end */
const FLAG_ID_RE = /^flag-cc-([a-z]{2})$/;
const CODE_RE = /^[a-z]{2}$/;

/* An item id's country code ("flag-cc-fr" is "fr"), or "". */
export const flagCode = (id) => { const m = FLAG_ID_RE.exec(String(id || "")); return m ? m[1] : ""; };
export const flagItemId = (cc) => (CODE_RE.test(String(cc || "")) ? FLAG_PREFIX + cc : "");
/* A flag's address; `dir` for a page served elsewhere. */
export const flagSrc = (cc, dir = FLAG_DIR) => (CODE_RE.test(String(cc || ""))
  ? `${dir}${FLAG_SPRITES[+(/^\d+/.exec(FLAG_LARGE.split(` ${cc}`)[1] || "") || 0)]}.svg#${cc}` : "");
/* A flag where an <img> was, hidden from screen readers. */
export function flagSvg(cc, { cls = "", w = 16, h = 12 } = {}) {
  const src = flagSrc(cc);
  return src ? `<svg${cls ? ` class="${cls}"` : ""} width="${w}" height="${h}" viewBox="0 0 640 480" preserveAspectRatio="none" focusable="false" aria-hidden="true" data-flag="${cc}"><use href="${src}"/></svg>` : "";
}

/* The flag beside a codename: the one worn and held, unless codenameFlag
   is false. Held as engine/depot.js counts it, with no catalog: in and
   not out since, the latest deciding, out on a tie. */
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
