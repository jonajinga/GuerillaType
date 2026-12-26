/* The address of the reading data (lib/data-origin.js has the rules).

   The books' outlines and parts (/data/books/), the 1911 encyclopedia
   (/data/eb1911/), the dictionary (/data/dictionary/), the shared poems (/data/poems/),
   the long facts by topic (/data/long-facts/), the covers
   (/assets/img/covers/), and the large pictures of the backgrounds, of
   space, and of the myths come from one base (and the stations' music, /audio/,
   and the picture library, /assets/img/pictures/, which no build holds): this site in a local build
   and in the gates, the data host in production. The page names it in
   <meta name="gt-data" content="<origin>" data-v="<version>">
   (layouts/base.njk, from src/_data/site.js); a worker, which has no
   page, is told it with setDataBase. dataUrl() puts the origin before
   such a path and, on a data file, ?v=<version>, so a changed file is
   never served stale; any other path comes back as it was. The inline
   scripts of the practice page and the book reader write the same
   address by hand (partials/practice/early-data.njk, typing-shell.njk,
   book-reader.njk), so a file fetched early is the one asked for later. */
const MOVED = /^\/(?:data\/(?:books|eb1911|dictionary|poems|long-facts)|assets\/img\/(?:covers|backgrounds|space|myths|moon|off-the-earth|pictures)|audio)\//;
/* The small pictures a page shows at once stay on this site
   (lib/data-origin.js, STAYS). */
const STAYS = /^\/assets\/img\/(?:backgrounds|space|myths|moon|off-the-earth)\/(?:sheets\/|[a-z0-9-]+-160\.webp$)/;
const ORIGIN = /^(?:https:\/\/[a-z0-9.-]+(?::\d+)?|http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?)$/i;
let origin = "", v = "";

export function setDataBase(b) {
  if (!b) return;
  if (typeof b.origin === "string" && (b.origin === "" || ORIGIN.test(b.origin))) origin = b.origin;
  if (typeof b.v === "string" && /^[0-9a-z]{0,32}$/i.test(b.v)) v = b.v;
}
try {
  const m = typeof document !== "undefined" ? document.querySelector('meta[name="gt-data"]') : null;
  if (m) setDataBase({ origin: m.getAttribute("content") || "", v: m.getAttribute("data-v") || "" });
} catch {}

/* Reaches for the data host before a picture is asked of it, so the first
   one waits for no greeting: once for a picture, and once as the service
   worker asks. Nothing where this site serves the files itself. */
export function reachData() {
  if (!origin || document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) return;
  for (const cors of [false, true]) {
    const l = document.createElement("link");
    l.rel = "preconnect"; l.href = origin; if (cors) l.crossOrigin = "";
    document.head.appendChild(l);
  }
}

/* The base as it stands, to hand to a worker. */
export const dataBase = () => ({ origin, v });

export function dataUrl(p) {
  const s = String(p);
  if (!MOVED.test(s) || STAYS.test(s)) return s;
  return origin + s + (v && s.startsWith("/data/") ? (s.includes("?") ? "&" : "?") + "v=" + v : "");
}
