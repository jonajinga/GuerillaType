/* Today's picks (src/_data/dailyPicks.js; release 27), on their own
   page, /today/ (src/today.njk), since 14 November 2026: a book, a
   passage, a fact and a speech, the same for everyone on a date, which
   is the reader's own: the day changes at the reader's midnight, and On
   this day agrees with it (the owner, December 12, 2026;
   plans/todays-picks.md, decision 1). One small file for the month, /data/daily/<MM>.json. Each row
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

import { typeTime, typeShort, typeTip, DEFAULT_WPM } from "./util/time-text.js";

/* The day's entry in a month's list: { book, passage, fact, speech }. */
export function pickOf(days, date) {
  return Array.isArray(days) ? days[date.getDate() - 1] || null : null;
}
export const monthFile = (date) => `/data/daily/${String(date.getMonth() + 1).padStart(2, "0")}.json`;

/* The date under the title, in the reader's own day: "Saturday,
   December 12" (plans/copy.md: the month's name, then the day). */
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dateLine = (date) => `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;

/* On this day (release 99): a speech given on the reader's own date, in
   any year; with none, the nearest within three days ("This week in
   1863"). With several, one each year in turn. Where no speech is that
   near, an author of the library born or died on the date, or the
   nearest within three days, by the same rule (src/_data/authorDays.js;
   an entry with `ev`). */
export function onThisDayPick(list, date) {
  if (!Array.isArray(list) || !list.length) return null;
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const dayNum = (s) => { const [m, d] = s.split("-").map(Number); return Date.UTC(2024, m - 1, d) / 864e5; };
  const today = dayNum(md);
  /* turn: authors equally near take the years in turn, as several on
     the day itself do; a speech keeps the first, as it always has. */
  const near = (items, turn) => {
    const exact = items.filter((x) => x.md === md);
    if (exact.length) return { exact: true, ...exact[date.getFullYear() % exact.length] };
    let best = null, ties = [];
    for (const x of items) {
      let gap = Math.abs(dayNum(x.md) - today);
      gap = Math.min(gap, 366 - gap);
      if (gap > 3) continue;
      if (!best || gap < best.gap) { best = { gap, x }; ties = [x]; } else if (gap === best.gap) ties.push(x);
    }
    if (!best) return null;
    return { exact: false, ...(turn ? ties[date.getFullYear() % ties.length] : best.x) };
  };
  return near(list.filter((x) => !x.ev), false) || near(list.filter((x) => x.ev === "born" || x.ev === "died"), true);
}

/* "Born on this day in 1775, Jane Austen", or "Died this week in 1892,
   Walt Whitman" when the date is near, not exact. */
export function authorDayLine(x) {
  const verb = x.ev === "born" ? "Born" : "Died";
  return `${verb} ${x.exact ? "on this day" : "this week"} in ${x.year}, ${x.author}`;
}

const el = typeof document !== "undefined" ? document.getElementById("today") : null;
/* One moment for the whole page, so the date, the picks and On this day
   are one day even when the page is opened at midnight. */
const NOW = new Date();

async function onThisDay(set) {
  const a = document.getElementById("today-onthisday");
  if (!a) return;
  try {
    const res = await fetch("/data/on-this-day.json", { headers: { accept: "application/json" } });
    if (!res.ok) return;
    const x = onThisDayPick(await res.json(), NOW);
    if (!x) {
      const line = a.querySelector("[data-today-pick]");
      if (line) line.textContent = "No speech in the library was given this week.";
      return;
    }
    if (x.ev) {
      /* An author's date: the row opens a text of theirs, named on the
         line under it. */
      const line = a.querySelector("[data-today-pick]");
      const len = a.querySelector("[data-today-length]");
      if (!line || !len) return;
      a.href = x.href;
      line.textContent = authorDayLine(x);
      const c = document.createElement("cite");
      c.textContent = x.title;
      len.replaceChildren(c);
      len.classList.remove("visually-hidden");
      const t = a.querySelector("[data-today-time]");
      if (t) t.hidden = true;
      return;
    }
    const slug = encodeURIComponent(x.slug);
    set("today-onthisday", `/practice/?book=${slug}&ch=${encodeURIComponent(x.ch)}&${x.whole ? "page=0" : `p=${encodeURIComponent(x.p)}`}`,
      [x.exact ? x.date : `This week in ${x.year}`, x.title, x.author], x);
  } catch { /* the row keeps the list of speeches */ }
}

if (el) {
  const dateEl = document.getElementById("today-date");
  if (dateEl) dateEl.textContent = dateLine(NOW);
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
    /* The words and the time for a screen reader; "2 min" to see, at the
       row's end, with the sentence in a tooltip (the declutter, 9 December 2026). */
    len.classList.add("visually-hidden");
    const short = a.querySelector("[data-today-time]");
    if (short) {
      short.dataset.chars = String(size.chars);
      short.dataset.words = String(size.words);
      short.textContent = typeShort(size.chars, DEFAULT_WPM);
      short.setAttribute("data-tip", `${size.words} word${size.words === 1 ? "" : "s"}. ${typeTip(size.chars, DEFAULT_WPM, null, `${DEFAULT_WPM} wpm`)}`);
      short.hidden = false;
    }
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
      const now = NOW;
      const res = await fetch(monthFile(now), { headers: { accept: "application/json" } });
      if (!res.ok) return;
      const t = pickOf(await res.json(), now);
      if (!t || !t.book || !t.passage || !t.fact || !t.speech || t.book.p == null || (!t.speech.whole && t.speech.p == null)) return;
      const b = t.book, slug = encodeURIComponent(b.slug);
      set("today-book", `/practice/?book=${slug}&ch=${encodeURIComponent(b.ch)}&p=${encodeURIComponent(b.p)}`, [{ title: b.title }, b.author], b);
      const whole = document.getElementById("today-book-whole");
      if (whole) whole.href = `/library/${slug}/`;
      set("today-passage", `/practice/?mode=quote&qid=${encodeURIComponent(t.passage.id)}`, [t.passage.author, t.passage.from && { title: t.passage.from }], t.passage);
      /* The fact's first sentence, and the fact ready to type, as every
         pick is (plans/todays-picks.md, fault 5). */
      set("today-fact", `/practice/?book=fact:${encodeURIComponent(t.fact.id)}`, [t.fact.first || t.fact.topic], t.fact);
      /* A speech that fits is typed whole (its one page); a longer one,
         one paragraph of it. */
      const sp = t.speech, sslug = encodeURIComponent(sp.slug);
      set("today-speech", `/practice/?book=${sslug}&ch=${encodeURIComponent(sp.ch)}&${sp.whole ? "page=0" : `p=${encodeURIComponent(sp.p)}`}`, [sp.title, sp.author], sp);
      const wholeSpeech = document.getElementById("today-speech-whole");
      if (wholeSpeech) wholeSpeech.href = `/speeches/${sslug}/`;
      await onThisDay(set);
      el.dataset.ready = "";
      /* The person's own speed, where they have one. */
      import("./util/time-fill.js").then((m) => {
        m.fillTimes(el);
        const sp = m.speedNow();
        el.querySelectorAll("[data-today-time]:not([hidden])").forEach((t) => {
          const chars = Number(t.dataset.chars) || 0;
          t.textContent = typeShort(chars, sp.wpm);
          const w = Number(t.dataset.words) || 0;
          t.setAttribute("data-tip", `${w} word${w === 1 ? "" : "s"}. ${typeTip(chars, sp.wpm, null, sp.speed)}`);
        });
      }).catch(() => {});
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
