/* Highlights and notes as a file to keep (the owner's answer 10:
   Markdown and plain text, and the backup file, which profiles.js
   writes). One text, from the reader's list, or everything, from
   /highlights/.

   Markdown: a heading per text and per chapter, each quote as a
   blockquote with its note under it, and the source line. Plain text:
   the same, without the marks. Built in the browser and downloaded;
   nothing is sent anywhere. The text-building half has no DOM, so the
   gate runs it in node. */

import { sourceOf } from "./sources.js";
import { HEAD } from "./anchor.js";

/* A highlight's words for reading: a long one's head and tail with an
   ellipsis between (anchor.js keeps only those). */
export function quoteOf(r) {
  const e = String((r && r.exact) || "");
  if (r && Number.isInteger(r.len) && e.length === HEAD * 2) return `${e.slice(0, HEAD).trimEnd()} … ${e.slice(HEAD).trimStart()}`;
  return e;
}

const dayName = (d) => d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
const mdEscape = (s) => String(s).replace(/([\\`*_[\]#<>])/g, "\\$1");

/* Records grouped by text, each text's highlights in reading order. */
export function groupByText(records, titles = {}) {
  const by = new Map();
  for (const r of records) {
    if (!r || r.deleted) continue;
    if (!by.has(r.text)) by.set(r.text, { text: r.text, note: null, list: [], title: "", by: "" });
    const g = by.get(r.text);
    if (r.id.startsWith("n:")) g.note = r; else g.list.push(r);
    if (!g.title && r.title) g.title = r.title;
    if (!g.by && r.by) g.by = r.by;
  }
  for (const g of by.values()) {
    if (titles[g.text]) Object.assign(g, titles[g.text]);
    g.list.sort((a, b) => (a.lost ? 1 : 0) - (b.lost ? 1 : 0) || a.ch - b.ch || a.start - b.start);
  }
  return [...by.values()].sort((a, b) => sourceOf(a.text).order - sourceOf(b.text).order || (a.title || a.text).localeCompare(b.title || b.text));
}

/* The file's words. fmt: "md" or "txt". `info.where(ch)` names a
   chapter when the records do not. */
export function buildExport(records, fmt, info = {}) {
  const md = fmt === "md";
  const groups = groupByText(records, info.titles || {});
  const out = [];
  const now = info.now || new Date();
  if (md) out.push("# Highlights and notes", "", `Exported from GuerillaType on ${dayName(now)}.`, "");
  else out.push("HIGHLIGHTS AND NOTES", `Exported from GuerillaType on ${dayName(now)}.`, "");
  for (const g of groups) {
    const src = sourceOf(g.text);
    const title = g.title || (info.text === g.text && info.title) || g.text;
    const by = g.by || (info.text === g.text && info.by) || "";
    if (md) out.push(`## ${mdEscape(title)}`, ""); else out.push(title.toUpperCase());
    const line = [by, src.credit ? src.credit() : ""].filter(Boolean).join(". ");
    if (line) out.push(md ? `*${mdEscape(line)}*` : line, "");
    else if (!md) out.push("");
    if (g.note) {
      if (md) out.push("**A note on this text**", "", g.note.note.trim(), "");
      else out.push("A note on this text:", g.note.note.trim(), "");
    }
    let ch = null;
    for (const r of g.list) {
      const where = r.lost ? "Not found in the current text" : r.where || (info.where ? info.where(r.ch) : "");
      if (where && where !== ch) {
        if (md) out.push(`### ${mdEscape(where)}`, ""); else out.push(where, "-".repeat(Math.min(60, where.length)), "");
        ch = where;
      }
      const q = quoteOf(r);
      if (md) out.push(...q.split("\n").map((l) => `> ${l}`), "");
      else out.push(`"${q}"`, "");
      if (r.note) out.push(r.note.trim(), "");
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function download(name, body, type) {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const slug = (s) => String(s || "text").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "text";

/* One text's highlights, from the reader's list. */
export function exportText(records, info, fmt) {
  const body = buildExport(records, fmt, info);
  download(`highlights-${slug(info.title)}-${day()}.${fmt === "md" ? "md" : "txt"}`, body, fmt === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8");
}
/* Everything, from /highlights/. */
export function exportEverything(records, fmt) {
  const body = buildExport(records, fmt, {});
  download(`highlights-${day()}.${fmt === "md" ? "md" : "txt"}`, body, fmt === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8");
}
