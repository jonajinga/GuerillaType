/* Site search's texts, fetched and read off the page's own thread
   (owner, 17 November 2026: after the first letter, a phone took
   seconds before it let a second one in). Reading 2.9 MB of JSON, the
   quotes list most of it, held the page for a third of a second even
   on a fast computer. Here it holds nothing: the page gets back the
   lists as search.js reads them, the quotes already as rows, and makes
   its entries a few milliseconds at a time (search.js, buildTexts).

   Asked with { urls }; answers { ok: true, data: [one value per url] }
   in the same order, an empty list for a file that failed, or
   { ok: false } if anything else went wrong. search.js fetches them
   itself where a worker cannot run. */
const quoteRows = (data) => {
  const authors = data && Array.isArray(data.authors) ? data.authors : [];
  const rows = data && Array.isArray(data.rows) ? data.rows : [];
  return rows.filter((r) => Array.isArray(r) && r[0] && r[1]).map((r) => ({ id: r[0], text: String(r[1]), author: (authors[r[2]] || [""])[0], source: r[3] || "" }));
};
self.onmessage = async (e) => {
  try {
    const urls = (e.data && e.data.urls) || [];
    const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : [])).catch(() => []);
    const data = await Promise.all(urls.map(get));
    /* The quotes list comes first: its rows, with their authors' names. */
    if (urls[0] && /quotes-list\.json$/.test(urls[0])) data[0] = { made: quoteRows(data[0]) };
    /* Each record with only the fields search.js reads (textEntries), so
       less is handed back to the page: a book's record holds a dozen
       more. The generated pages and the authors are kept whole. */
    const KEEP = ["id", "slug", "title", "author", "writer", "year", "text", "first", "meaning", "topic", "work", "source", "occasion", "kind"];
    const slim = (o) => { if (!o || typeof o !== "object" || Array.isArray(o)) return o; const r = {}; for (const k of KEEP) if (o[k] != null && o[k] !== "") r[k] = o[k]; return r; };
    for (let i = 1; i < data.length; i++) {
      if (/search-pages\.json$|authors\.json$/.test(urls[i] || "") || !Array.isArray(data[i])) continue;
      data[i] = data[i].map(slim);
    }
    self.postMessage({ ok: true, data });
  } catch {
    self.postMessage({ ok: false });
  }
};
