/* Today's picks (src/_data/dailyPicks.js; release 27), on their own
   page, /today/ (src/today.njk), since 14 November 2026: a book, a
   passage, a fact and a speech, the same for everyone, by the date in
   UTC. One small file for the month, /data/daily/<MM>.json. Each row
   keeps its kind's list as its address until the day's pick is known;
   then the row opens the pick, names it on its second line and gives
   its length and typing time on its third, lines that held their room
   from the first paint (pages/section-page.css). The book's row types
   one paragraph of it, and the row under it opens the whole book; the
   speech's row types it whole where it fits, else one paragraph, and
   the row under it opens the whole speech.

   The typing time is util/time-text.js's, as on a book's page: written
   at 40 wpm, then by util/time-fill.js at the person's recent speed,
   which the page's footnote names. */

import { typeTime } from "./util/time-text.js";

/* The day's entry in a month's list: { book, passage, fact, speech }. */
export function pickOf(days, date) {
  return Array.isArray(days) ? days[date.getUTCDate() - 1] || null : null;
}
export const monthFile = (date) => `/data/daily/${String(date.getUTCMonth() + 1).padStart(2, "0")}.json`;

/* On this day (release 99): a speech given on the reader's own date, in
   any year; with none, the nearest within three days ("This week in
   1863"). With several, one each year in turn. */
export function onThisDayPick(list, date) {
  if (!Array.isArray(list) || !list.length) return null;
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const exact = list.filter((x) => x.md === md);
  if (exact.length) return { exact: true, ...exact[date.getFullYear() % exact.length] };
  const dayNum = (s) => { const [m, d] = s.split("-").map(Number); return Date.UTC(2024, m - 1, d) / 864e5; };
  const today = dayNum(md);
  let best = null;
  for (const x of list) {
    let gap = Math.abs(dayNum(x.md) - today);
    gap = Math.min(gap, 366 - gap);
    if (gap <= 3 && (!best || gap < best.gap)) best = { gap, x };
  }
  return best ? { exact: false, ...best.x } : null;
}

const el = typeof document !== "undefined" ? document.getElementById("today") : null;

async function onThisDay(set) {
  const a = document.getElementById("today-onthisday");
  if (!a) return;
  try {
    const res = await fetch("/data/on-this-day.json", { headers: { accept: "application/json" } });
    if (!res.ok) return;
    const x = onThisDayPick(await res.json(), new Date());
    if (!x) {
      const line = a.querySelector("[data-today-pick]");
      if (line) line.textContent = "No speech in the library was given this week.";
      return;
    }
    const slug = encodeURIComponent(x.slug);
    set("today-onthisday", `/practice/?book=${slug}&ch=${encodeURIComponent(x.ch)}&${x.whole ? "page=0" : `p=${encodeURIComponent(x.p)}`}`,
      [x.exact ? x.date : `This week in ${x.year}`, x.title, x.author], x);
  } catch { /* the row keeps the list of speeches */ }
}

if (el) {
  const set = (id, href, parts, size) => {
    const a = document.getElementById(id);
    const line = a && a.querySelector("[data-today-pick]");
    const len = a && a.querySelector("[data-today-length]");
    if (!line || !len) return;
    a.href = href;
    /* "89 words · about 2 minutes to type" */
    const time = document.createElement("span");
    time.setAttribute("data-time-type", "");
    time.setAttribute("data-time-chars", String(size.chars));
    time.textContent = typeTime(size.chars);
    len.replaceChildren(`${size.words} word${size.words === 1 ? "" : "s"} · `, time);
    line.textContent = "";
    for (const p of parts) {
      if (!p) continue;
      if (line.childNodes.length) line.append(", ");
      if (typeof p === "string") line.append(p);
      else { const c = document.createElement("cite"); c.textContent = p.title; line.append(c); }
    }
  };
  const load = async () => {
    try {
      const now = new Date();
      const res = await fetch(monthFile(now), { headers: { accept: "application/json" } });
      if (!res.ok) return;
      const t = pickOf(await res.json(), now);
      if (!t || !t.book || !t.passage || !t.fact || !t.speech || t.book.p == null || (!t.speech.whole && t.speech.p == null)) return;
      const b = t.book, slug = encodeURIComponent(b.slug);
      set("today-book", `/practice/?book=${slug}&ch=${encodeURIComponent(b.ch)}&p=${encodeURIComponent(b.p)}`, [{ title: b.title }, b.author], b);
      const whole = document.getElementById("today-book-whole");
      if (whole) whole.href = `/library/${slug}/`;
      set("today-passage", `/practice/?mode=quote&qid=${encodeURIComponent(t.passage.id)}`, [t.passage.author, t.passage.from && { title: t.passage.from }], t.passage);
      set("today-fact", `/read/?fact=${encodeURIComponent(t.fact.id)}`, [t.fact.topic], t.fact);
      /* A speech that fits is typed whole (its one page); a longer one,
         one paragraph of it. */
      const sp = t.speech, sslug = encodeURIComponent(sp.slug);
      set("today-speech", `/practice/?book=${sslug}&ch=${encodeURIComponent(sp.ch)}&${sp.whole ? "page=0" : `p=${encodeURIComponent(sp.p)}`}`, [sp.title, sp.author], sp);
      const wholeSpeech = document.getElementById("today-speech-whole");
      if (wholeSpeech) wholeSpeech.href = `/speeches/${sslug}/`;
      await onThisDay(set);
      el.dataset.ready = "";
      /* The person's own speed, where they have one. */
      import("./util/time-fill.js").then((m) => m.fillTimes(el)).catch(() => {});
    } catch { /* each row keeps its kind's list */ }
  };
  load();

  /* The hardest word of the day (release 53; engine/missed-words.js):
     in the build with accounts only, once the account service answers
     for the language of the person's word list. With no answer the row
     stays hidden. */
  const hardest = document.getElementById("today-hardest");
  if (hardest && document.querySelector('meta[name="gt-api"]')) {
    Promise.all([import("./engine/missed-words.js"), import("./profiles.js")])
      .then(async ([m, profiles]) => {
        const p = profiles.getActive() || {};
        const line = m.hardestLine(await m.everyoneWords(m.personLanguage(p.settings)));
        if (!line) return;
        hardest.querySelector("[data-hardest-label]").textContent = line[0];
        hardest.querySelector("[data-hardest-word]").textContent = line[1];
        hardest.hidden = false;
      })
      .catch(() => {});
  }
}
