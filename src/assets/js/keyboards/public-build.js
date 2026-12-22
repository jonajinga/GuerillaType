/* The build on a public page (release K7, "The showcase";
   plans/keyboards.md, "Where the keyboard shows" and "Data").

   The public summary carries the ACTIVE build only, and only while Show my
   keyboard is on:

     build: { name, settings: { ...the build's free choices }, parts: [ids] }

   `name` is one of the site's list of build names (keyboards/build.js
   BUILD_NAMES), never typed; `settings` is what keyboards/build.js
   cleanSettings keeps (a form, legends, a feel, a depth, a light, an
   underglow), each one of its allowed values; `parts` is the ids of the
   board and the parts the build wears and its owner owns, at most one of
   each kind (keyboards/parts.js pieceOf). Every word is from the site's own
   lists, so nothing typed can show on a public page, and the whole thing
   stays well under 1 KB (BUILD_MAX; the Worker's tests hold it there).

   The browser that publishes sends only the parts its person owns. The
   account service never reads a person's saved data, so it cannot know
   what is owned: it checks the shape and that each id is a part the site
   sells, as it checks a desk keyboard's id. A page that draws the build
   treats every part it names as worn.

   Pure: no DOM, no storage, and the part lookup is handed in, so the
   browser, the account service and the gates read one module. */

import { isBuildName, cleanSettings, cleanKeyboard, PART_LIGHTS } from "./build.js";

export const BUILD_MAX = 1024;
const isId = (v) => typeof v === "string" && /^[a-z0-9-]{1,60}$/.test(v);

/* The build as it should be published or kept, or null. `partOf` is
   keyboards/parts.js pieceOf: an id in, { kind } or null out. */
export function cleanPublicBuild(raw, partOf) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const name = isBuildName(raw.name) ? raw.name : null;
  if (!name) return null;
  const settings = cleanSettings(raw.settings);
  const parts = [], kinds = new Set();
  for (const id of Array.isArray(raw.parts) ? raw.parts : []) {
    if (!isId(id)) continue;
    const p = partOf(id);
    if (!p || kinds.has(p.kind)) continue;
    kinds.add(p.kind); parts.push(id);
  }
  /* A sold or earned light that the build does not wear reads as Steady. */
  const mode = settings.light && settings.light.mode;
  if (PART_LIGHTS.includes(mode) && !kinds.has("lights")) { delete settings.light.mode; if (!Object.keys(settings.light).length) delete settings.light; }
  const out = { name, settings, parts };
  return JSON.stringify(out).length <= BUILD_MAX ? out : null;
}

/* The build a profile publishes, or null: its active build, when the
   person has made one or uses a board (a person with neither shows none),
   with only what they own. `kb` is keyboards/parts.js settledKeyboard();
   `owned` is a Set of ids. */
export function publicBuildOf(kb, owned, partOf) {
  const k = cleanKeyboard(kb);
  if (!k) return null;
  const b = k.builds.find((x) => x.id === k.active) || k.builds[0];
  return cleanPublicBuild({ name: b.name, settings: b.settings, parts: b.parts.filter((id) => owned.has(id)) }, partOf);
}

/* The build as keyboards/build.js reads one (a drawn build: id, name,
   parts, settings), with the parts the snapshot names counted as owned. */
export const buildOfPublic = (pub) => ({ id: "pub", name: pub.name, parts: pub.parts.slice(), settings: pub.settings });
