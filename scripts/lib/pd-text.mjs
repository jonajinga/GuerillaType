/* What the Correspondence and Myths imports share (release 262;
   scripts/import-correspondence.mjs, scripts/import-myths.mjs): fetching
   a public-domain source into a cache directory of its own, and turning
   a run of the source's lines into paragraphs a person types.

   Nothing here changes a word. It joins the lines a printer broke, keeps
   a line that was set on its own (a verse, a letter's closing and its
   signature) as a paragraph of its own, takes out the transcriber's
   marks (Project Gutenberg's underscores for italics, an editor's
   footnote numbers and notes), and sets the result as the site sets all
   literature (src/assets/js/util/typeset.js: real dashes, curly
   quotes). */

import fs from "node:fs";
import path from "node:path";
import { typesetProse } from "./typeset.mjs";

/* The source's text, read from `dir` when it is there, else fetched
   into it. `dir` is created empty when it does not exist, so a cache is
   only ever written by its own import. Carriage returns are dropped. */
export async function sourceText(url, dir, name) {
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(dir, { recursive: true });
    const res = await fetch(url, { headers: { "user-agent": "public-domain-text-import" } });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    fs.writeFileSync(file, await res.text());
  }
  return fs.readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
}

const indentOf = (l) => l.length - l.trimStart().length;

/* A transcriber's or an editor's marks, not the writer's words: a
   footnote's number ("[23]", "[146]"), a footnote set inline
   ("[Footnote: ...]"), Gutenberg's underscores around italics. */
export function stripMarks(s) {
  return String(s)
    .replace(/\s*\[Footnote[^\]]*\]/g, "")
    .replace(/\[\d+\]/g, "")
    .replace(/_/g, "");
}

/* The lines [from, to] as paragraphs. A blank line ends a paragraph.
   A line indented deeper than the run's own text (a verse quoted, a
   letter's closing, its signature) is a paragraph of its own; the rest
   are joined with a space. */
export function paragraphsOf(input) {
  /* A footnote set inline, over one line or several, goes first; a line
     it filled goes with it, so it breaks no paragraph. */
  const lines = input.join("\n").replace(/[ \t]*\[Footnote[^\]]*\]/g, (m) => m.replace(/[^\n]/g, "\u0000"))
    .split("\n").filter((l) => !(l.includes("\u0000") && !l.replace(/\u0000/g, "").trim())).map((l) => l.replace(/\u0000/g, "").replace(/\s+$/, ""));
  const body = lines.filter((l) => l.trim());
  if (!body.length) return [];
  const base = Math.min(...body.map(indentOf));
  const out = [];
  let cur = [];
  const end = () => { if (cur.length) out.push(cur.join(" ")); cur = []; };
  for (const raw of lines) {
    if (!raw.trim()) { end(); continue; }
    if (indentOf(raw) > base + 1) { end(); out.push(raw.trim()); continue; }
    cur.push(raw.trim());
  }
  end();
  return out
    .map((p) => typesetProse(stripMarks(p).replace(/\s+/g, " ").trim()))
    .filter(Boolean);
}

export const wordCount = (paras) => paras.join(" ").split(/\s+/).filter(Boolean).length;

/* An id from a title: lower case, letters and digits, hyphens. */
export function slugOf(s, max = 8) {
  return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").slice(0, max).join("-");
}
