/* Where the guide is, for the gates (plans/guide-wiki.md; release 421).

   The guide's words are in its articles, /guide/<article>/. The whole
   guide on one page, every part in order, is /guide/all/; a gate that
   wants the guide's text, or any one section of it by its id, reads that.
   /guide/ is the front page: search, the tour, and lists. A gate that
   asserts where a link to a place in the guide goes asks for it with
   guideHref(id), which reads the forwarding table the front page carries
   (script#guide-moved, from src/_data/guideWiki.js), so no gate keeps a
   list of addresses of its own.

     GUIDE_ALL        "/guide/all/", the address
     GUIDE_ALL_FILE   "guide/all/index.html", the file in a built site
     GUIDE_FRONT      "/guide/"
     guideHref(id, site)        the address of the heading `id` (an old id
                                as well): "/guide/<article>/" or
                                "/guide/<article>/#<id>". `site` is the
                                folder of a built site (default: SITE, or
                                _site here). Throws when the id is nowhere.
     guideHrefAt(id, base)      the same for a gate that has only a
                                served site: it fetches `${base}/guide/`.
     guideTable(html)           the table a front page's HTML carries
     guideAddress(table, id)    the address a table gives, or null */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const GUIDE_FRONT = "/guide/";
export const GUIDE_ALL = "/guide/all/";
export const GUIDE_ALL_FILE = "guide/all/index.html";

export function guideTable(html) {
  const m = /<script\b[^>]*\bid=["']?guide-moved["']?[^>]*>([\s\S]*?)<\/script>/.exec(String(html));
  if (!m) throw new Error("the guide's front page carries no table of old addresses (script#guide-moved)");
  return JSON.parse(m[1]);
}

/* The table's short form: "slug" is /guide/slug/, "slug#" is the id itself
   in it, "slug#other" the id the old one now leads to. */
export function guideAddress(table, id) {
  const v = Object.hasOwn(table, id) ? table[id] : null;
  if (typeof v !== "string") return null;
  const [slug, hash] = v.split("#");
  return `/guide/${slug}/${hash === undefined ? "" : `#${hash || id}`}`;
}

const tables = new Map();
export function guideHref(id, site = process.env.SITE || join(ROOT, "_site")) {
  const dir = resolve(site);
  if (!tables.has(dir)) tables.set(dir, guideTable(readFileSync(join(dir, "guide", "index.html"), "utf8")));
  const to = guideAddress(tables.get(dir), id);
  if (!to) throw new Error(`guideHref: "${id}" is no heading of the guide in ${dir}`);
  return to;
}

export async function guideHrefAt(id, base) {
  const key = `at:${base}`;
  if (!tables.has(key)) tables.set(key, guideTable(await (await fetch(`${base}/guide/`)).text()));
  const to = guideAddress(tables.get(key), id);
  if (!to) throw new Error(`guideHrefAt: "${id}" is no heading of the guide at ${base}`);
  return to;
}
