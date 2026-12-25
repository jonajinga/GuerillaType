/* A person's picture at an address of its own (plans/avatar-engine.md,
   2.6; the owner, December 13 and 25, 2026):

     GET /u/<handle>/picture.svg[?theme=dark][&size=N][&v=<tag>]

   The picture a public profile shows, with what it wears, as one SVG:
   for a forum's signature, a stream's overlay, or a group chat. This
   file is the part worth testing, as u-meta.js is for the page beside
   it: given the account service's answer for GET /u/<handle>, what is
   sent. functions/u/[[handle]].js does the fetching, and
   scripts/check-picture-address.mjs runs this in Node.

   Who is shown. Exactly who the public profile shows, because this reads
   that very answer: an account whose public profile is on. A profile
   that is off, a handle that is nobody's, a person who chose No picture,
   and a picture that is a background or a book's cover all answer 404,
   and cannot be told apart. What is worn is what that answer names:
   only while Show what I wear is on, and only what the account holds
   (workers/api/src/social/worn.ts). The coat is the body's that the
   answer names, under the same switch. A child's place has no account and
   no public profile, so nothing of one is ever here.

   The theme. A picture inside an <img> cannot follow the site's theme,
   so it is drawn on its own paper disc in fixed ink: the light theme's,
   or the dark one's with ?theme=dark. A country flag is not drawn: its
   cloth is a file of its own, which an <img> may not load.

   What it costs. The account service carries nothing for it. The
   drawings of worn things are not in the Functions' bundle either: each
   thing worn is read from its own file among the site's assets
   (lib/og/depot-items/, served under /assets/js/og/depot-items/), a few
   at most, and a thing whose file cannot be read is left off.

   Caching. The answer carries a tag made from what is drawn. An address
   that names the tag (?v=) may be kept for a year, since a new look has
   a new tag; any other is kept for five minutes.

   Plain ESM, nothing of the browser, and no drawings of worn things. */
import { parsePicture, coatIn } from "./picture.js";
import { drawLook } from "./look.js";
import { COATS } from "./body.js";
import { dyeOf } from "./dye.js";

export const PICTURE_PATH_RE = /^\/u\/([^/]+)\/picture\.svg$/;
/* The shape of a handle, as u-meta.js has it. */
const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
const ITEM_RE = /^[a-z0-9-]{1,64}$/;
const INK = Object.freeze({ light: ["#111111", "#ffffff"], dark: ["#ececec", "#111111"] });
export const PICTURE_SIZE = Object.freeze({ least: 16, most: 512, plain: 256 });
export const WORN_MOST = 12;

/* The handle in a picture's address, or null. */
export function pictureHandle(pathname) {
  const m = PICTURE_PATH_RE.exec(String(pathname || ""));
  if (!m) return null;
  let h;
  try { h = decodeURIComponent(m[1]); } catch { return null; }
  return HANDLE_RE.test(h) ? h : null;
}

/* What a profile's answer says to draw: { handle, pic, worn }, or null
   when there is no drawing to make. Country flags are left out. */
export function pictureParts(data) {
  if (!data || typeof data !== "object" || typeof data.handle !== "string" || !HANDLE_RE.test(data.handle)) return null;
  const p = parsePicture(data.pic);
  if (!p || p.kind !== "mark") return null;
  const worn = [];
  for (const id of Array.isArray(data.worn) ? data.worn : []) {
    if (typeof id !== "string" || !ITEM_RE.test(id) || id.startsWith("flag-cc-") || worn.includes(id)) continue;
    worn.push(id);
    if (worn.length === WORN_MOST) break;
  }
  /* The body the answer names beside the picture, under the same switch as
     what is worn (workers/api/src/social/ranks.ts): its coat is the head's. */
  const body = typeof data.body === "string" && data.body.length <= 64 ? data.body : "";
  return { handle: data.handle, pic: data.pic, mark: p, worn, body, coat: coatIn(body, p.who) };
}

/* Where a worn thing's own file is, among the site's assets. */
/* A color on a part (dye.js) is no thing and has no file. */
export const itemFile = (id) => (ITEM_RE.test(String(id || "")) && !dyeOf(id) ? `/assets/js/og/depot-items/${id}.js` : "");

/* A worn thing's drawing, read from the text of its own file
   (scripts/depot-art.mjs writes `export default Object.freeze({...});`),
   or null. Only what a picture wears is taken, and only strings. */
export function itemFromFile(text) {
  const s = String(text || ""), a = s.indexOf("Object.freeze("), b = s.lastIndexOf(")");
  if (a < 0 || b <= a) return null;
  let art;
  try { art = JSON.parse(s.slice(a + 14, b)); } catch { return null; }
  if (!art || typeof art !== "object" || !["frame", "band", "gear", "look"].includes(art.kind)) return null;
  const drawing = /<script|\son[a-z]+\s*=|javascript:|<foreignObject|<image|<iframe/i;
  const sound = (v) => typeof v !== "string" || !drawing.test(v);
  if (!Object.values(art).every(sound) || (art.byWho && !Object.values(art.byWho).every(sound))) return null;
  return art;
}

/* A short tag for what is drawn: sixteen letters and digits. Whole
   numbers only, so every machine agrees. */
export function pictureTag(text) {
  const s = String(text);
  let out = "";
  for (let round = 0; round < 2; round++) {
    let a = 0x9e3779b9 ^ (round * 0x85ebca6b), b = 0x7f4a7c15 + round;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 0x85ebca77); a = (a << 13) | (a >>> 19);
      b = Math.imul(b + c + i, 0xc2b2ae3d); b ^= b >>> 15;
    }
    let h = a ^ Math.imul(b, 0x27d4eb2f) ^ s.length;
    h = Math.imul(h ^ (h >>> 16), 0x21f0aaad); h = Math.imul(h ^ (h >>> 15), 0x735a2d97);
    out += ((h ^ (h >>> 15)) >>> 0).toString(16).padStart(8, "0");
  }
  return out;
}

const NOT_FOUND = Object.freeze({ status: 404, headers: Object.freeze({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=60", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" }), body: "No such picture." });
export const pictureNotFound = () => NOT_FOUND;

/* The answer for a picture's address.

     parts:   pictureParts(the profile's answer), or null
     search:  the address's query, as URLSearchParams or its text
     artOf:   an item's id to its drawing, for the things worn
     ifNone:  the request's If-None-Match, if it sent one

   Returns { status, headers, body }. */
export function pictureAnswer(parts, { search = "", artOf = () => null, ifNone = "" } = {}) {
  if (!parts) return NOT_FOUND;
  const q = typeof search === "string" ? new URLSearchParams(search) : search;
  const theme = q.get("theme") === "dark" ? "dark" : "light";
  const asked = Number(q.get("size"));
  const size = Number.isFinite(asked) && asked >= PICTURE_SIZE.least ? Math.min(PICTURE_SIZE.most, Math.round(asked)) : PICTURE_SIZE.plain;
  const worn = parts.worn.filter((id) => artOf(id) || dyeOf(id));
  const coat = parts.coat || "";
  const tag = pictureTag(`${parts.pic}|${worn.join(",")}|${theme}|${size}${coat ? `|${coat}` : ""}`);
  const etag = `"${tag}"`;
  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": q.get("v") === tag ? "public, max-age=31536000, immutable" : "public, max-age=300",
    "ETag": etag,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "X-Robots-Tag": "noindex",
    "X-Picture-Tag": tag,
  };
  if (ifNone && ifNone === etag) return { status: 304, headers, body: null };
  /* The one call that draws a person (look.js). No page's styles reach an
     address of its own, so the coat is drawn in its fur for the theme. */
  const [ink, paper] = INK[theme];
  const drawn = drawLook(artOf, { pic: parts.pic, worn, body: parts.body }, { size, ink, paper, label: parts.handle, seed: "a", coatInk: (c) => (COATS[c] || {})[theme] || "" });
  return drawn ? { status: 200, headers, body: drawn.svg } : NOT_FOUND;
}
