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

   A board its owner set out key by key goes with it as `free`, the line of
   viz/free-board.js, in place of a board's id. The line holds names of keys
   from a list (KEY below) and whole numbers, so it says nothing but where keys
   stand; a shape can still be made rude, which is what Report this page is for.
   It has a limit of its own, LINE_MAX, and the rest keeps BUILD_MAX.

   `mark` is the highest mark the build's board has earned by use: 10, 50, or
   100 hours typed on it (engine/board-time.js BOARD_MARKS). Only the mark is
   sent, never the hours, and it goes only with a whole keyboard of the
   Shop's: without the board, there is no mark.

   Pure: no DOM, no storage, and the part lookup is handed in, so the
   browser, the account service and the gates read one module. */

import { isBuildName, cleanSettings, cleanKeyboard, PART_LIGHTS } from "./build.js";
import { BOARD_MARKS } from "../engine/board-time.js";
import { isFreeId, readPlaces, writePlaces, cleanFree, knowShown } from "../viz/free-board.js";

export const BUILD_MAX = 1024;
/* The keys a shown board may have: a keyboard's own, by the browser's names or the site's. */
const KEY = /^(?:Key[A-Z]|Digit\d|Numpad(?:\d|Add|Subtract|Multiply|Divide|Decimal|Enter|Equal|Comma)|F(?:[1-9]|1\d|2[0-4])|(?:Arrow)(?:Up|Down|Left|Right)|Page(?:Up|Down)|(?:Control|Alt|Meta)(?:Left|Right)|Intl(?:Backslash|Ro|Yen)|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Escape|Insert|Delete|Home|End|PrintScreen|ScrollLock|Pause|NumLock|ContextMenu|Fn|_(?:space|tab|caps|enter|backspace|shift-l|shift-r|lo|hi))(?:\.\d)?$/;
/* The line of a shown board, written afresh, or "". */
export function publicLine(line) {
  const places = readPlaces(line);
  return places && places.every((p) => KEY.test(p.key)) ? writePlaces(places) : "";
}
const isId = (v) => typeof v === "string" && /^[a-z0-9-]{1,60}$/.test(v);

/* The build as it should be published or kept, or null. `partOf` is
   keyboards/parts.js pieceOf: an id in, { kind } or null out. */
export function cleanPublicBuild(raw, partOf) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const name = isBuildName(raw.name) ? raw.name : null;
  if (!name) return null;
  const settings = cleanSettings(raw.settings);
  const parts = [], kinds = new Set(), free = publicLine(raw.free);
  if (free) kinds.add("board");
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
  if (JSON.stringify(out).length > BUILD_MAX) return null;
  if (free) out.free = free;
  else if (kinds.has("board") && BOARD_MARKS.includes(raw.mark)) out.mark = raw.mark;
  return out;
}

/* The build a profile publishes, or null: its active build, when the
   person has made one or uses a board (a person with neither shows none),
   with only what they own. `kb` is keyboards/parts.js settledKeyboard();
   `owned` is a Set of ids; `boards` is preferences.freeBoards; `markOf`
   gives the mark a board has earned, by its id, or 0. */
export function publicBuildOf(kb, owned, partOf, boards, markOf = () => 0) {
  const k = cleanKeyboard(kb);
  if (!k) return null;
  const b = k.builds.find((x) => x.id === k.active) || k.builds[0];
  const mine = b.parts.find(isFreeId), free = mine ? cleanFree(boards)[mine] : "";
  const parts = b.parts.filter((id) => owned.has(id)), board = parts.find((id) => (partOf(id) || {}).kind === "board");
  return cleanPublicBuild({ name: b.name, settings: b.settings, parts, ...(free ? { free } : {}), ...(board ? { mark: markOf(board) } : {}) }, partOf);
}

/* The build as keyboards/build.js reads one (a drawn build: id, name,
   parts, settings), with the parts the snapshot names counted as owned. */
export function buildOfPublic(pub) {
  const id = pub.free ? shownId(pub.free) : "";
  if (id) knowShown(id, pub.free);
  return { id: "pub", name: pub.name, parts: [...(id ? [id] : []), ...pub.parts], settings: pub.settings };
}
/* An id for another person's board: the same line, the same id. */
export function shownId(line) { let v = 5381; for (let i = 0; i < line.length; i++) v = ((v * 33) ^ line.charCodeAt(i)) >>> 0; return `free-${v.toString(36).padStart(7, "0")}`; }
