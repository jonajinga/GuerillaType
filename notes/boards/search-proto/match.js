/* The board's matcher (plans/search.md, section 4): the proposal's
   forgiving matching, written out so the board's screenshots show real
   results from the built site's own data and its timings are measured,
   not guessed. Not shipped: the build takes its ideas into
   src/assets/js/search-core.js. Runs in the page (window.GTMatch) and
   in node (module.exports). */
(function (root) {
  const ASCII = /^[\x00-\x7f]*$/;
  const fold = (s) => {
    let t = String(s == null ? "" : s).toLowerCase();
    if (!ASCII.test(t)) t = t.replace(/[‘’ʼ]/g, "'").normalize("NFD").replace(/[̀-ͯ]/g, "");
    return t.replace(/'/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  };
  /* A plural read as its singular: "quotes" finds Quote mode, "stories"
     finds a story. Nothing cleverer: a wrong stem only widens a match. */
  const stem = (w) => {
    if (w.length < 4) return w;
    if (w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (/(ss|us|is)$/.test(w)) return w;
    if (/(ches|shes|xes|zes|sses)$/.test(w)) return w.slice(0, -2);
    if (w.endsWith("s")) return w.slice(0, -1);
    return w;
  };
  /* Damerau's distance, given up once it passes `max`. */
  function distance(a, b, max) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    let prev2 = null, prev = new Array(lb + 1), cur = new Array(lb + 1);
    for (let j = 0; j <= lb; j++) prev[j] = j;
    for (let i = 1; i <= la; i++) {
      cur[0] = i;
      let best = cur[0];
      for (let j = 1; j <= lb; j++) {
        const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v;
        if (v < best) best = v;
      }
      if (best > max) return max + 1;
      const t = prev2 || new Array(lb + 1); prev2 = prev; prev = cur; cur = t;
    }
    return prev[lb];
  }
  const allowed = (len) => (len < 4 ? 0 : len < 8 ? 1 : 2);

  /* entries: { kind, title, sub, url, kw, icon, w } (w: a weight). */
  function makeIndex(entries, synonyms) {
    const rows = entries.map((e) => {
      const t = fold(e.title), tw = t.split(" ").filter(Boolean);
      const kw = fold(e.kw || ""), kww = kw.split(" ").filter(Boolean);
      const sw = fold(e.sub || "").split(" ").filter(Boolean);
      return { e, t, tw, tws: tw.map(stem), kw, kww, kws: kww.map(stem), sw };
    });
    /* Every word of a title or a keyword, with how many entries hold it:
       what a mistyped word is set right against. */
    const vocab = new Map();
    for (const r of rows) for (const w of new Set(r.tw.concat(r.kww))) if (w.length > 2) vocab.set(w, (vocab.get(w) || 0) + 1);
    const words = [...vocab.keys()];
    const syn = (synonyms || []).map(([from, to]) => [fold(from), fold(to)]);

    const tokenScore = (r, tok, last) => {
      const st = stem(tok);
      let best = 0;
      for (let i = 0; i < r.tw.length; i++) {
        const w = r.tw[i];
        let s = 0;
        if (w === tok) s = 100;
        else if (r.tws[i] === st) s = 90;
        else if (last && w.startsWith(tok)) s = 80 - Math.min(20, w.length - tok.length);
        else if (tok.length > 2 && w.includes(tok)) s = 40;
        if (s && i === 0) s += 10;
        if (s > best) best = s;
      }
      if (best < 60) {
        for (let i = 0; i < r.kww.length; i++) {
          const w = r.kww[i];
          let s = 0;
          if (w === tok || r.kws[i] === st) s = 60;
          else if (last && tok.length > 1 && w.startsWith(tok)) s = 45;
          if (s > best) best = s;
        }
      }
      if (!best) for (const w of r.sw) if (w === tok || (last && tok.length > 2 && w.startsWith(tok))) { best = 15; break; }
      return best;
    };
    const run = (toks) => {
      const out = [];
      const phrase = toks.join(" ");
      for (const r of rows) {
        let s = 0, ok = true;
        for (let i = 0; i < toks.length; i++) {
          const v = tokenScore(r, toks[i], i === toks.length - 1);
          if (!v) { ok = false; break; }
          s += v;
        }
        if (!ok) continue;
        s /= toks.length;
        if (r.t === phrase) s += 60;
        else if (r.t.startsWith(phrase)) s += 30;
        else if (r.kw && (" " + r.kw + " ").includes(" " + phrase + " ")) s += 20;
        s *= r.e.w || 1;
        s -= Math.min(10, r.t.length / 12);
        out.push({ e: r.e, score: s });
      }
      return out;
    };
    /* The nearest word this index holds to one it does not. */
    const nearest = (tok, last) => {
      const max = allowed(tok.length);
      if (!max) return null;
      let best = null, bd = max + 1, bf = 0;
      for (const w of words) {
        let d = distance(tok, w, max);
        /* The last word may still be growing: its letters so far. */
        if (last && d > max && w.length > tok.length) d = distance(tok, w.slice(0, tok.length), max) + 0.5;
        if (d > max + 0.5) continue;
        const f = vocab.get(w);
        if (d < bd || (d === bd && f > bf)) { best = w; bd = d; bf = f; }
      }
      return best;
    };
    function query(q, fix = true) {
      const n = fold(q);
      if (!n) return { results: [], corrected: null };
      /* Other words for the same thing: each rewrite is asked as well,
         and an entry keeps its best score. */
      const asks = [[n, 1]];
      for (const [from, to] of syn) if ((" " + n + " ").includes(" " + from + " ")) asks.push([(" " + n + " ").replace(" " + from + " ", " " + to + " ").trim(), 0.95]);
      const best = new Map();
      const take = (hits, m) => { for (const h of hits) { const v = h.score * m; const was = best.get(h.e); if (!was || v > was) best.set(h.e, v); } };
      for (const [a, m] of asks) take(run(a.split(" ")), m);
      let corrected = null;
      /* Set right only when nothing matched as typed (the caller asks
         every index first, and then asks again with fix on). */
      if (!best.size && fix) {
        const toks = n.split(" ");
        const fixed = toks.map((t, i) => (vocab.has(t) || vocab.has(stem(t)) ? t : nearest(t, i === toks.length - 1) || t));
        if (fixed.join(" ") !== n) {
          take(run(fixed), 0.9);
          if (best.size) corrected = fixed.join(" ");
        }
      }
      const results = [...best.entries()].map(([e, score]) => ({ ...e, score })).sort((a, b) => b.score - a.score);
      return { results, corrected };
    }
    return { query, size: rows.length, words: words.length };
  }
  const api = { fold, stem, distance, makeIndex };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.GTMatch = api;
})(typeof window !== "undefined" ? window : globalThis);
