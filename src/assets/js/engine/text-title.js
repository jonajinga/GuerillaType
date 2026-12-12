/* The title of a copy of a text (plans/your-texts.md, release 8). Pure, so
   node runs it. */

/* "Copy of <title>", cut to the title limit by dropping whole words from
   the end of the old title: never in the middle of a word, never with an
   ellipsis. A title whose first word alone is too long to leave any is
   "Copy of a text". */
export function copyTitle(title, limit = 80) {
  const lead = "Copy of ";
  const words = String(title == null ? "" : title).replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  while (words.length && (lead + words.join(" ")).length > limit) words.pop();
  const rest = words.join(" ").replace(/[\s,;:\-–—]+$/u, "");
  return rest ? lead + rest : "Copy of a text";
}

