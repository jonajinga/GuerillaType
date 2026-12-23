/* The icons of the menus, in one file the browser keeps
   (src/assets/img/menu-icons.svg, written by scripts/gen-icons.mjs).
   Every page holds the whole menu, so an icon drawn in each row put the
   same 14 KB into every page. A row names its icon here instead. The bar
   at the bottom of a phone is on the screen from the first paint, and
   keeps its own drawings. */
import fs from "node:fs";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { family, familyId, iconMarkup } from "./icon-family.js";

const FILE = new URL("../src/assets/img/menu-icons.svg", import.meta.url);
/* Every icon the menus show, and the sections, whose filled form nav.js may
   ask for. The menus differ with accounts on and off, and the data is read
   once in a process, so each build's menus are read in a process of its own.
   The heart is Support's row, which has a switch of its own. */
const LIST = `const { default: nav } = await import(process.argv[1]); const all = new Set(), sections = new Set(), seen = new Set();
const walk = (v) => { if (!v || typeof v !== "object" || seen.has(v)) return; seen.add(v); if (!Array.isArray(v) && typeof v.icon === "string") { all.add(v.icon); if (v.page) sections.add(v.icon); } Object.values(v).forEach(walk); };
walk(nav); all.add("heart"); process.stdout.write(JSON.stringify([[...all], [...sections]]));`;
function menuIds() {
  const got = ["", "1"].map((on) => { const env = { ...process.env, GT_ACCOUNTS: on }; if (!on) delete env.GT_ACCOUNTS; return JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", LIST, new URL("../src/_data/navigation.js", import.meta.url).href], { env, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").pop()); });
  return { all: [...new Set(got.flatMap((g) => g[0]))].sort(), sections: [...new Set(got.flatMap((g) => g[1]))].sort() };
}
export function menuSprite() {
  const { all, sections } = menuIds(), one = (id, d) => `<symbol id="${id}" viewBox="0 0 20 20"><path fill-rule="evenodd" d="${d}"/></symbol>`;
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${all.map((id) => one(id, family[familyId(id)].d[20])).join("\n")}\n${sections.map((id) => one(`${id}-on`, family[familyId(id)].d["20on"])).join("\n")}\n${sections.map((id) => one(`${id}-tab`, family[familyId(id)].d[24]) + one(`${id}-tab-on`, family[familyId(id)].d["24on"])).join("\n").replaceAll('viewBox="0 0 20 20"', 'viewBox="0 0 24 24"')}\n</svg>\n`;
}
let held = null, version = "";
const read = () => { if (held) return; const s = fs.readFileSync(FILE, "utf8"); version = crypto.createHash("sha256").update(s).digest("hex").slice(0, 10); held = new Set([...s.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1])); };
export const menuIconsAddress = () => { read(); return `/assets/img/menu-icons.svg?v=${version}`; };
/* A row's icon. The row of the page you are on draws its filled form in
   place, since it is one of a page; "both" is for a section, whose mark
   nav.js may move. A row the file does not know, such as one that a switch
   of the site adds, is drawn in place. */
export function menuIcon(name, on = false) {
  read();
  if (on === true) return iconMarkup(name, { on: true });
  const use = (id, state) => { if (!held.has(id)) return iconMarkup(name, { on: /-on$/.test(id), state }); return `<svg class="icon icon--${name}${state}" aria-hidden="true" focusable="false" width="20" height="20"><use href="${menuIconsAddress()}#${id}"/></svg>`; };
  return on === "both" ? use(name, " icon--rest") + use(`${name}-on`, " icon--on") : use(name, "");
}
/* A tab of the phone's bar: the form it shows at first is drawn in the page,
   and the other is named, for the press and for when nav.js moves the mark. */
export function tabIcon(name, on = false) {
  read();
  const id = familyId(name), other = (sym, state) => { if (!held.has(sym)) throw new Error(`menu-icons: "${sym}" is not in menu-icons.svg. Run node scripts/gen-icons.mjs.`); return `<svg class="icon icon--${name}${state}" aria-hidden="true" focusable="false" width="24" height="24"><use href="${menuIconsAddress()}#${sym}"/></svg>`; };
  return on ? other(`${id}-tab`, " icon--rest") + iconMarkup(name, { size: 24, on: true, state: " icon--on" }) : iconMarkup(name, { size: 24, state: " icon--rest" }) + other(`${id}-tab-on`, " icon--on");
}
