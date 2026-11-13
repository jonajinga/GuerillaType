/* Today's picks on the home page (src/_data/dailyPicks.js; release 27):
   a book, a passage, a fact and a speech, the same for everyone, by the
   date in UTC. One small file for the month, /data/daily/<MM>.json, read
   after the page has loaded. The block keeps its room and is drawn once
   it is filled (practice.css, .today[data-ready]). */

/* The day's entry in a month's list: { book, passage, fact, speech }. */
export function pickOf(days, date) {
  return Array.isArray(days) ? days[date.getUTCDate() - 1] || null : null;
}
export const monthFile = (date) => `/data/daily/${String(date.getUTCMonth() + 1).padStart(2, "0")}.json`;

const el = typeof document !== "undefined" ? document.getElementById("today") : null;

if (el) {
  const set = (id, href, parts) => {
    const a = document.getElementById(id);
    if (!a) return;
    a.href = href;
    a.textContent = "";
    for (const p of parts) {
      if (!p) continue;
      if (a.childNodes.length) a.append(", ");
      if (typeof p === "string") a.append(p);
      else { const c = document.createElement("cite"); c.textContent = p.title; a.append(c); }
    }
  };
  const load = async () => {
    try {
      const now = new Date();
      const res = await fetch(monthFile(now), { headers: { accept: "application/json" } });
      if (!res.ok) return;
      const t = pickOf(await res.json(), now);
      if (!t || !t.book || !t.passage || !t.fact || !t.speech) return;
      set("today-book", `/library/${encodeURIComponent(t.book.slug)}/`, [{ title: t.book.title }, t.book.author]);
      set("today-passage", `/practice/?mode=quote&qid=${encodeURIComponent(t.passage.id)}`, [t.passage.author, t.passage.from && { title: t.passage.from }]);
      set("today-fact", `/read/?fact=${encodeURIComponent(t.fact.id)}`, [t.fact.topic]);
      set("today-speech", `/speeches/${encodeURIComponent(t.speech.slug)}/`, [t.speech.title, t.speech.author]);
      el.dataset.ready = "";
    } catch { /* the block stays undrawn */ }
  };
  if (document.readyState === "complete") load();
  else addEventListener("load", load, { once: true });
}
