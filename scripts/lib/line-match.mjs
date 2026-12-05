/* Finding a known line in a text (notes/quotes.md, steps 2, 3 and 5):
   by runs of words, tolerant of old spelling and of a few words changed,
   so that the text's own words, not the finding aid's, give the quote.

   tokens(text)        the words of a text, each with its place: { w, s,
                       e } (normalized word, start and end offsets).
   matchLines(lines, docs, opts)
                       every place a line's words stand in the docs: a
                       line is { id, words: [normalized] }, a doc is {
                       id, paras: [text] }. A hit is { line, doc, para,
                       from, to } (word offsets in the paragraph), kept
                       when the run it shares covers enough of the line.
   spanOf(text, from, to)
                       the characters of words from to to in a text. */

const K = 4;

/* One spelling for the variants an old printing and a modern copy differ
   by: honour and honor, realise and realize, to-day and today, shew and
   show. Applied to both sides alike. */
export function norm(w) {
  let x = w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’'‘\-]/g, "").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/[^a-z0-9]/g, "");
  if (x.length > 4) x = x.replace(/our(s?)$/, "or$1").replace(/is(e|ed|es|ing|ation)$/, "iz$1");
  if (x === "shew") x = "show"; else if (x === "shewn") x = "shown";
  return x;
}

export function tokens(text) {
  const out = [];
  for (const m of String(text).matchAll(/[\p{L}\p{N}]+(?:[’'\-][\p{L}\p{N}]+)*/gu)) {
    const w = norm(m[0]);
    if (w) out.push({ w, s: m.index, e: m.index + m[0].length });
  }
  return out;
}

export function lineWords(text) {
  return tokens(text).map((t) => t.w);
}

/* Lines: [{ id, words }]. Docs: [{ id, paras: [string] }]. */
export function matchLines(lines, docs, { minRun = 8, minCover = 0.5, minWords = 12 } = {}) {
  const gram = new Map();
  for (const l of lines) {
    for (let i = 0; i + K <= l.words.length; i++) {
      const g = l.words.slice(i, i + K).join(" ");
      let a = gram.get(g);
      if (!a) gram.set(g, (a = []));
      if (a.length < 50) a.push([l.id, i]);
    }
  }
  const byId = new Map(lines.map((l) => [l.id, l]));
  const hits = [];
  for (const d of docs) {
    d.paras.forEach((text, p) => {
      const tk = tokens(text);
      if (tk.length < K) return;
      /* For each line, the diagonals (paragraph place minus line place). */
      const diag = new Map();
      for (let j = 0; j + K <= tk.length; j++) {
        const g = tk[j].w + " " + tk[j + 1].w + " " + tk[j + 2].w + " " + tk[j + 3].w;
        const a = gram.get(g);
        if (!a) continue;
        for (const [id, i] of a) {
          let m = diag.get(id);
          if (!m) diag.set(id, (m = []));
          m.push([j - i, j, i]);
        }
      }
      for (const [id, arr] of diag) {
        const l = byId.get(id);
        /* Group the grams by diagonal, a drift of a few words allowed. */
        arr.sort((x, y) => x[1] - y[1]);
        let best = null;
        let cur = null;
        for (const [dg, j, i] of arr) {
          if (cur && Math.abs(dg - cur.dg) <= 3 && j - cur.to <= K + 3) {
            cur.to = Math.max(cur.to, j + K); cur.lto = Math.max(cur.lto, i + K); cur.n++; cur.dg = dg;
          } else {
            if (cur && (!best || cur.to - cur.from > best.to - best.from)) best = cur;
            cur = { dg, from: j, to: j + K, lfrom: i, lto: i + K, n: 1 };
          }
        }
        if (cur && (!best || cur.to - cur.from > best.to - best.from)) best = cur;
        const run = best.to - best.from;
        const cover = (best.lto - best.lfrom) / l.words.length;
        if (run >= minRun && (cover >= minCover || run >= minWords)) {
          hits.push({ line: id, doc: d.id, para: p, from: best.from, to: best.to, cover: Math.round(cover * 100) / 100, run, s: tk[best.from].s, e: tk[best.to - 1].e });
        }
      }
    });
  }
  return hits;
}
