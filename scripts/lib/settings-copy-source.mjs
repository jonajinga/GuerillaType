/* settings-copy-source: a template's text with the settings' words in
 * place.
 *
 * The Settings parts, Test rules and the More menu print each setting's
 * name, explanation and choices from one file
 * (src/assets/js/util/settings-copy.js, through
 * src/_data/settingsCopy.js), so their source holds a call where it
 * held the words:
 *
 *   <label for="pref-timeWarning">{{ settingsCopy.label("pref-timeWarning") | safe }}</label>
 *
 * A gate that reads a template as text, to find a sentence or a list's
 * choices, reads it through copyInPlace(), which puts back what each
 * call prints: the text the template had when the words were written in
 * it. It asks the very readers the build asks, so the two cannot differ.
 *
 *   copyInPlace(text)   the text, each call replaced by its words
 *
 * What it leaves as it is: a call whose id is worked out in the template
 * ("pref-modList" + n), which only the build can print. A number the
 * template counts for a sentence ({fonts} in the data) stays in braces. */
import copy from "../../src/_data/settingsCopy.js";

/* The arguments of a call, as far as a gate needs them: strings,
   numbers, true, false and none. Anything after them (the object of
   numbers a hint takes) is not read. */
function args(src) {
  const out = [];
  const re = /\s*(?:"([^"]*)"|'([^']*)'|(-?\d+(?:\.\d+)?)|(true|false|none))\s*(,|$)/y;
  let m, at = 0;
  while (at < src.length && (re.lastIndex = at, m = re.exec(src))) {
    out.push(m[1] ?? m[2] ?? (m[3] !== undefined ? Number(m[3]) : m[4] === "true" ? true : m[4] === "false" ? false : null));
    at = re.lastIndex;
    if (m[5] !== ",") break;
  }
  return { values: out, whole: at >= src.length || /^\s*\{[\s\S]*\}\s*$/.test(src.slice(at)) };
}

/* Each number a sentence takes, left as the data writes it. */
const KEPT = new Proxy({}, { get: (_, name) => `{${String(name)}}`, has: () => true });

const READERS = {
  label: (a) => copy.label(a[0], a[1]),
  hint: (a) => copy.hint(a[0], KEPT),
  /* A line only a build with accounts has is read in either build: the
     template prints it inside its own {% if %}. */
  sub: (a) => { const g = copy.groups[a[0]]; return g && !g.sub && g.subAccounts ? g.subAccounts : copy.sub(a[0], KEPT); },
  title: (a) => copy.title(a[0], a[1]),
  choice: (a) => copy.choice(a[0], a[1], a[2]),
  options: (a) => copy.options(a[0], a[1], a[2] === undefined ? 10 : a[2]),
};

function words(name, inner) {
  const read = READERS[name];
  if (!read) return null;
  const { values, whole } = args(inner);
  if (!whole || typeof values[0] !== "string") return null;
  return read(values);
}

export function copyInPlace(text) {
  /* A printed call, then a call used as a value ({% set %}, a list). */
  return String(text)
    .replace(/\{\{-?\s*settingsCopy\.(\w+)\(([^()]*)\)\s*\|\s*safe\s*-?\}\}/g, (all, name, inner) => words(name, inner) ?? all)
    .replace(/\bsettingsCopy\.(\w+)\(([^()]*)\)/g, (all, name, inner) => {
      const w = words(name, inner);
      return w === null ? all : JSON.stringify(w);
    });
}
