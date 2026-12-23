/* The site's own XML reader (scripts/import-standard-ebooks.mjs), in the
   shape the verse importer reads: a node has a tag, its attributes, and
   its kids, and a kid that is a string is text. */
import { parseXml as read } from "../import-standard-ebooks.mjs";
const shape = (n) => ({ tag: n.name, attrs: n.attrs || {}, kids: (n.children || []).map((c) => (c.text != null ? c.text : shape(c))) });
export const parseXml = (src) => shape(read(src));
export const textOf = (n) => (typeof n === "string" ? n : n.kids.map(textOf).join(""));
export const all = (n, f, out = []) => { for (const k of n.kids) if (typeof k !== "string") { if (f(k)) out.push(k); all(k, f, out); } return out; };
