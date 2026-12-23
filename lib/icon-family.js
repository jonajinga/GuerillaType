/* The site's own icons (plans/icons.md; art/icons/STANDARD.md). The
   drawings and the table of meanings are art/icons/site.json: each
   icon's name, its idea, the words a person might look for, the
   addresses it stands for, and its drawing at 16, 20, 24, and 48 px, at
   rest and filled. scripts/gen-icons.mjs writes from it the files in
   src/assets/img/icons/ and the paths in src/assets/js/util/icons.js.

   A sign on a button is asked for by its name. A link is asked for by
   its address, so an icon beside a link always says where it leads. */
import fs from "node:fs";

const FAMILY = JSON.parse(fs.readFileSync(new URL("../art/icons/site.json", import.meta.url), "utf8"));

/* A name that goes keeps an alias, so nothing breaks for whoever used it.
   Most of these are the names the site's signs had before December 2026. */
export const ALIAS = {
  x: "close", "circle-help": "question", "circle-question-mark": "question", "circle-alert": "alert", "circle-check": "worked",
  square: "stop", "fast-forward": "skip-paragraph", "skip-forward": "skip-track", "step-forward": "skip-sentence",
  "rotate-ccw": "restart", "rotate-cw": "restart", "undo-2": "undo", history: "replay", "refresh-cw": "sync", "arrow-left-right": "switch",
  ellipsis: "more", menu: "more", "grip-vertical": "drag", "alarm-clock": "alarm", "share-2": "share", printer: "print", "trash-2": "trash",
  "key-round": "passkey", "log-in": "signin", "sliders-horizontal": "options", "hand-heart": "suggest", sparkles: "sparkle", "wand-sparkles": "modifier",
  crosshair: "aim", target: "goal", flag: "finish", award: "honor", ribbon: "honor", "badge-check": "verified", trophy: "bests",
  "trending-up": "trend-up", "trending-down": "trend-down", "table-2": "table", "sticky-note": "note", "list-plus": "collect",
  "volume-2": "sound", "volume-x": "mute", "wifi-off": "offline", radio: "live", "arrow-big-up": "shift", "arrow-big-up-dash": "caps",
  "corner-down-left": "return", delete: "backspace", pin: "pinned", swords: "duels", users: "friends", "user-check": "profile", "circle-user": "account",
  "chart-column": "stats", gauge: "gauge", compass: "guide", "map-pin": "sitemap", "message-square": "messages", "message-square-quote": "contact",
  "book-open": "library", "book-open-check": "finished", "book-open-text": "reading", "external-link": "outside", book: "books", highlighter: "highlights", "notebook-pen": "note",
  "file-plus": "texts", "graduation-cap": "learn", "gamepad-2": "games", "list-ordered": "leaderboards", medal: "achievements", store: "shop", package: "items",
  image: "picture", mic: "speeches", quote: "quotes", turtle: "parables", shield: "privacy", car: "typingrace", sun: "daily", "sun-moon": "look", moon: "look",
  layers: "modes", hourglass: "endurance", "chevrons-up": "ranks", dumbbell: "training", crown: "boss", sprout: "improved", scale: "terms", blocks: "drills",
  puzzle: "contribute", "arrow-down-to-line": "catchword", castle: "myths", "cloud-lightning": "storm", rocket: "shooter", footprints: "wherestart", rss: "changelog",
  house: "families", "building-2": "classes", coffee: "zen", worm: "bug", zap: "bolt", shirt: "wear", "shopping-bag": "buy", "heart-off": "unwish", pencil: "edit", bell: "tell-me", calendar: "date", "log-out": "leave", "hand-coins": "offer", "scroll-text": "paybook",
};
export const familyId = (name) => (FAMILY[name] ? name : ALIAS[name] && FAMILY[ALIAS[name]] ? ALIAS[name] : null);

const BY_ADDRESS = new Map();
for (const [id, f] of Object.entries(FAMILY)) for (const at of f.at) {
  if (BY_ADDRESS.has(at)) throw new Error(`icons: ${id} and ${BY_ADDRESS.get(at)} both stand for ${at} (art/icons/site.json)`);
  BY_ADDRESS.set(at, id);
}
/* The icon of a place, by its address, or null. */
export const placeIcon = (href) => BY_ADDRESS.get(String(href || "")) || null;

/* Gives every link in a data file its place's own icon: any object with an
   address and an icon. Two names of one address (Missions and Today's
   mission) are told apart by the name. */
export function withPlaceIcons(data, seen = new Set()) {
  if (!data || typeof data !== "object" || seen.has(data)) return data;
  seen.add(data);
  if (!Array.isArray(data) && typeof data.icon === "string") {
    const label = String(data.label || data.title || data.name || "").replace(/\u2019/g, "'");
    const id = label === "Today's mission" ? "today" : placeIcon((data.page && data.page.href) || data.href || data.url);
    if (id) data.icon = id;
  }
  for (const v of Object.values(data)) withPlaceIcons(v, seen);
  return data;
}

export const ICON_SIZES = [16, 20, 24, 48];
/* One icon as markup: decorative always, since the words beside it say
   what it means. `size` is the drawing (16, 20, 24, or 48), `on` its filled
   form, for the page you are on; "both" writes the two, and base.css shows
   the one that aria-current calls for, where a script may move it. The
   stylesheet gives the size it shows at. */
export function iconMarkup(name, { size = 20, on = false, state = "" } = {}) {
  if (on === "both") return iconMarkup(name, { size, state: " icon--rest" }) + iconMarkup(name, { size, on: true, state: " icon--on" });
  const id = familyId(name);
  if (!id) throw new Error(`icons: there is no icon named "${name}" (art/icons/site.json, or an alias in lib/icon-family.js)`);
  const d = FAMILY[id].d[`${size}${on ? "on" : ""}`] || FAMILY[id].d[size];
  if (!d) throw new Error(`icons: ${id} has no drawing at ${size} px`);
  return `<svg class="icon icon--${name}${state}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><path d="${d}"/></svg>`;
}

export const family = FAMILY;
