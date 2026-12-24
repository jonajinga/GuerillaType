#!/usr/bin/env node
/* check-today: the day's set on /today/ (plans/todays-picks.md; the
   owner, December 12, 2026; src/_data/dailyPicks.js,
   assets/js/today/set.js, src/today.njk, assets/js/today.js).

   Node:
     A. The table: six slots in the page's order, no kind in two slots,
        and every kind with its word, its phrase, an icon the site
        holds, and its list. Counts shown to visitors are made from it.
     B. Every day from the first day of the deal to the end of the built
        months has its five dealt picks, each in its own slot and of a
        kind of that slot, and each short enough for one sitting: at
        most its slot's cap in words, at most 400 words and ten minutes
        at 40 wpm. Each has a name and a reason; a reason is one short
        line, with no dash and no season.
     C. Each pick's words and characters are what its text holds,
        counted again here from the source, and its address is its
        kind's. A paragraph typed on its own (a book's, a story's, a
        long speech's) is 80 to 400 words of whole sentences with its
        quotations closed.
     D. The deal: a slot turns through its kinds by the day; nothing
        comes twice until its kind has been all used; the date comes
        first (a speech given on the date, an author's text on the day
        they were born or died); a year later brings a different set.
     E. One quote for the day: the set's quote is Today's quote, by the
        rule the practice page follows, on the reader's own date.
     F. The never-featured list is well formed, names real texts, and no
        pick is on it.
     G. With a build in _site: /data/daily/<YYYY>-<MM>.json holds
        exactly these picks, and the old files are gone.
   Browser (BASE_URL), at 390 px:
     H. /today/ shows the reader's date and that date's set: six rows in
        order, each with its kind, the kind's icon, the pick's name, its
        reason and its address; the length as "<words> words" with the
        typing time at 40 wpm; the time and the reason each on one line;
        every text named by its own words within the two lines its row
        keeps; the list as tall before it is filled as after; the
        daily text's tooltip; the information window's sentences. One
        pick of every kind opens ready to type, and Practice's Today's
        quote is the set's quote.

   Usage: node scripts/check-today.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-today.mjs

   Marks and the button (T3; assets/js/today/marks.js):
     M. Node: a pick's name in an address, the marks of a day, the count
        as "2/6", the next pick in the page's order, the faster run
        kept, and marks older than 35 days dropped.
     N. Browser: a new visitor sees 0/6, the button opens the first
        pick, and every row's address names its pick. A pick typed to
        its end is marked: its row shows the speed and a check, the
        count is 1/6, the button and the rule move to the next pick,
        the results card offers Next pick, and the Library's first card
        shows the count. An address that only carries the word marks
        nothing. With all six typed the button is gone.

   Days and sharing (T4):
     O. Node: a day's address (a real day from the first day of the deal
        to today, else today), the last seven days, a ring's name; how a
        pick opens (whole sentences or whole lines, never cut); the
        share picture's model, its words, and that only its own strings
        are drawn.
     P. Browser: the week's rings (seven, named, one stop for the Tab
        key, 44 px each, filled by what is typed, under the heading and
        above the picks at 390 and 1440 px); a past day's address
        shows that day's date, set and marks, and a day not yet come
        shows today; Share today opens the sheet with the picture; on a
        wide screen the next pick's opening lines stand beside the
        list.

   With everyone (T5; check-daily-duel holds the page with a person
   signed in):
     Q. Node: what Today's duel says for each answer of the peek; the
        group is in the build with accounts only; the duel is peeked at
        and never asked for; the service's peek says how a typed duel
        ended and whether there is nobody to race. With a build in
        _site: the group is there with accounts and nowhere without.

   Themed days (T6): an author's day.
     R. Node: a day with no theme is dealt exactly as with no themes at
        all; on a themed day every pick the theme names is by its
        author, by the text's own record, three or more slots of
        different kinds, and the date makes the day; the line and its
        tooltip are made from the data; each themed day's quote is in
        the table Today's quote reads.
     S. Browser: a themed day shows its line under the date, one line at
        390 px, with the picks named in its tooltip; an ordinary day
        keeps the line's room; on a themed day Practice's Today's quote
        is the author's quote. */

import fs from "node:fs";
import path from "node:path";
import picks from "../src/_data/dailyPicks.js";
import todaySet from "../src/_data/todaySet.js";
import quotes from "../src/_data/quotes.js";
import quoteShards from "../src/_data/quoteShards.js";
import facts from "../src/_data/facts.js";
import speeches from "../src/_data/speeches.js";
import books from "../src/_data/books.js";
import stories from "../src/_data/stories.js";
import proverbs from "../src/_data/proverbs.js";
import idioms from "../src/_data/idioms.js";
import riddles from "../src/_data/riddles.js";
import twisters from "../src/_data/twisters.js";
import selfTalk from "../src/_data/selfTalk.js";
import poems from "../src/_data/poems.js";
import { sharedPoems, poemDays } from "../lib/poems-shared.js";
import { poemBefore } from "../src/assets/js/engine/poem-before.js";
import songs from "../src/_data/songs.js";
import rhymes from "../src/_data/rhymes.js";
import myths from "../src/_data/myths.js";
import parables from "../src/_data/parables.js";
import correspondence from "../src/_data/correspondence.js";
import { readAuthorDates } from "../lib/author-dates.js";
import { countWords, typeMinutes, typeTime } from "../src/assets/js/util/time-text.js";
import { monthFile, pickOf, dateLine, shownDay, dayHref, weekDays, ringName } from "../src/assets/js/today.js";
import { duelState } from "../src/assets/js/today/everyone.js";
import { todayModel, pictureAlt, drawToday, TITLE as PICTURE_TITLE, LEGEND as PICTURE_LEGEND } from "../src/assets/js/share/today-picture.js";
import { SLOTS, KINDS, DEALT, EPOCH, SET_SIZE, SET_SENTENCE, REASON_MAX, THEME_MIN, themeLine, themeTip, slotsPhrase, dayKey, dayNumber, dayIndex, parseDay } from "../src/assets/js/today/set.js";
import { quoteOfDay, localDayNumber, QUOTE_SHARDS } from "../src/assets/js/engine/quotes.js";
import { KEEP_DAYS, parsePick, pickParam, withPick, marksOf, countOf, countText, countSpoken, nextSlot, markPick } from "../src/assets/js/today/marks.js";

const B = process.env.BASE_URL || "";
const SITE = path.resolve("_site");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 700)}`);
  ok ? pass++ : fail++;
};
const read = (f) => fs.readFileSync(path.resolve(f), "utf8");

const CAP = picks.maxWords;
/* Every day of the built months, with its date. */
const days = [];
for (const m of picks) m.days.forEach((d, i) => days.push({ key: `${m.month}-${String(i + 1).padStart(2, "0")}`, p: d.p, theme: d.theme || null }));
/* `themed` marks a pick an author's day gave its slot (T6): it is not
   dealt, so the deal's rules below pass it over. */
const all = days.flatMap((d) => d.p.map((p) => ({ ...p, day: d.key, themed: !!(d.theme && d.theme.slots.includes(p.s)) })));

console.log("## A. The table of the set");
{
  const kinds = SLOTS.flatMap((s) => s.kinds);
  chk(SLOTS.map((s) => s.id).join() === "short,passage,verse,prose,speech,daily" && SET_SIZE === 6 && DEALT.length === 5, "six slots in the page's order, five of them dealt from the Library", SLOTS.map((s) => s.id).join());
  chk(new Set(kinds).size === kinds.length && kinds.every((k) => KINDS[k]) && Object.keys(KINDS).every((k) => kinds.includes(k)), "no kind is in two slots, and every kind is in the table");
  const bad = Object.entries(KINDS).filter(([, k]) => !k.label || !k.one || !k.list || !fs.existsSync(path.resolve("src/assets/img/icons", `${k.icon}.svg`)));
  chk(bad.length === 0, "every kind has its word, its phrase, its list and an icon the site holds", bad.map(([id]) => id).join());
  chk(SLOTS.find((s) => s.id === "short").cap === 60 && DEALT.filter((s) => s.id !== "short").every((s) => s.cap === CAP) && CAP === 400, "the caps: 60 words for something short, 400 for the rest");
  chk(SET_SENTENCE === "something short, a quote, verse, prose, a speech, and the daily text" && todaySet.sentence === SET_SENTENCE && todaySet.size === SET_SIZE && todaySet.libraryKinds === 16, "the sentence that names the set and its counts are made from the table", `${SET_SENTENCE} | ${todaySet.libraryKinds}`);
  const meta = JSON.parse(read("src/_data/pageMeta.json"))["/today/"], page = read("src/today.njk");
  chk(meta.description.includes(SET_SENTENCE) && page.includes(`description: "The day's picks, the same for everyone: ${SET_SENTENCE}.`) && page.includes("todaySet.sentence"), "the page's descriptions name the set as the table does");
}

console.log("\n## B. Every day has its set, and every pick fits one sitting");
{
  const first = dayNumber(EPOCH), today = localDayNumber(new Date());
  chk(days.length > 0 && days[0].key === EPOCH && days.every((d, i) => dayNumber(d.key) === first + i && parseDay(d.key)), `a day for every date from ${EPOCH}, one after another (${days.length})`, days[0] && days[0].key);
  chk(dayNumber(days[days.length - 1].key) - today >= 365, "the built months reach at least a year past today", days[days.length - 1].key);
  const shape = days.filter((d) => !Array.isArray(d.p) || d.p.length !== DEALT.length || d.p.some((p, i) => !p || p.s !== DEALT[i].id || !DEALT[i].kinds.includes(p.k)));
  chk(shape.length === 0, "each day has a pick for each dealt slot, in order, of a kind of that slot", shape.slice(0, 3).map((d) => d.key).join());
  const over = all.filter((p) => { const slot = SLOTS.find((s) => s.id === p.s); return !(p.w > 0 && p.w <= slot.cap && p.w <= CAP && p.c > 0 && p.c <= CAP * 5 && typeMinutes(p.c, 40) <= 10); });
  chk(over.length === 0, "every pick is within its slot's cap, and at most 400 words and ten minutes at 40 wpm", over.slice(0, 4).map((p) => `${p.day} ${p.k} ${p.id}: ${p.w} words, ${p.c} characters`).join(" | "));
  const noName = all.filter((p) => !Array.isArray(p.t) || !p.t.length || p.t.some((x) => !(typeof x === "string" ? x.trim() : x && typeof x.title === "string" && x.title.trim())));
  chk(noName.length === 0, "every pick has a name: strings, and a book's title marked as one", noName.slice(0, 3).map((p) => `${p.day} ${p.k} ${p.id}`).join(" | "));
  const SEASON = /\b(spring|summer|autumn|fall|winter|season)\b/i;
  const badWhy = all.filter((p) => typeof p.why !== "string" || !p.why.trim() || p.why.length > REASON_MAX || /[–—]/.test(p.why) || SEASON.test(p.why) || /undefined|null|NaN/.test(p.why));
  chk(badWhy.length === 0, `every pick has a reason of at most ${REASON_MAX} characters, with no dash and no season`, badWhy.slice(0, 4).map((p) => `${p.day} ${p.k}: ${p.why}`).join(" | "));
  const forms = [...new Set(all.map((p) => p.why.replace(/\d+/g, "N")))];
  console.log(`       (${forms.length} forms of reason; the longest is ${Math.max(...all.map((p) => p.why.length))} characters)`);
  const named = all.filter((p) => ["proverb", "idiom", "fact", "riddle", "rhyme", "twister"].includes(p.k) && p.t.join(", ").length > picks.shortLine);
  chk(named.length === 0, `a text named by its own words is named in at most ${picks.shortLine} characters`, named.slice(0, 3).map((p) => p.t[0]).join(" | "));
}

console.log("\n## C. The length is what the text holds");
const bySlug = (list) => new Map(list.map((x) => [x.slug, x]));
const byId = (list) => new Map(list.map((x) => [x.id, x]));
const SRC = {
  proverb: byId(proverbs.items), idiom: byId(idioms), riddle: byId(riddles.items), twister: byId(twisters), fact: byId(facts.list), selftalk: byId(selfTalk.lines),
  quote: byId(quotes), poem: byId([...poems, ...sharedPoems().poems]), song: byId(songs), rhyme: byId(rhymes), book: bySlug(books), story: bySlug(stories), myth: byId(myths.items),
  parable: byId(parables), letter: byId(correspondence.items), speech: bySlug(speeches),
};
/* A pick's source. A poem made whole since the pick's day is read as it
   stood that day (src/data/poetry-before.json). */
const poemsBefore = JSON.parse(read("src/data/poetry-before.json"));
const srcOf = (p) => { const x = SRC[p.k].get(p.id); return x && p.k === "poem" ? { ...x, ...poemBefore(poemsBefore, p.id, p.day) } : x; };
const fileCache = new Map();
const textFile = (dir, slug) => {
  const k = `${dir}/${slug}`;
  if (!fileCache.has(k)) fileCache.set(k, JSON.parse(read(`src/data/${dir}/${slug}.json`)));
  return fileCache.get(k);
};
const enc = encodeURIComponent;
/* What a pick should be, from its source: [href, words, characters,
   and the paragraph typed on its own, where it is one]. */
function expected(p) {
  const x = srcOf(p);
  if (!x) return null;
  const whole = (t, href) => [href, countWords(t), t.length];
  const para = (dir) => {
    const m = /[?&]ch=(\d+)&p=([^&]+)$/.exec(p.href);
    const t = m && (textFile(dir, p.id).chapters[Number(m[1])]?.paragraphs || []).find((q) => q.id === decodeURIComponent(m[2]));
    return t ? [`/practice/?book=${enc(p.id)}&ch=${m[1]}&p=${enc(t.id)}`, countWords(t.text), t.text.length, t.text] : null;
  };
  switch (p.k) {
    case "proverb": return whole(x.text, `/practice/?mode=proverb&pz=${enc(x.id)}`);
    case "idiom": return whole(x.text, `/practice/?mode=idiom&iid=${enc(x.id)}`);
    case "riddle": return whole(x.typed, `/practice/?mode=riddle&pz=${enc(x.id)}`);
    case "twister": return whole(picks.texts.twister.get(x.id), `/practice/?book=twister:${enc(x.id)}`);
    case "fact": return whole(x.text, `/practice/?book=fact:${enc(x.id)}`);
    case "selftalk": return whole(x.text, `/practice/?book=selftalk:${enc(x.id)}`);
    case "quote": return whole(x.text, `/practice/?mode=quote&qid=${enc(x.id)}`);
    case "poem": return whole(x.text, `/practice/?mode=poem&pid=${enc(x.id)}`);
    case "song": return [`/practice/?book=song:${enc(x.id)}`, x.words, x.chars];
    case "rhyme": return whole(picks.texts.rhyme.get(x.id), `/practice/?book=rhyme:${enc(x.id)}`);
    case "book": return para("books");
    case "story": return para("stories");
    case "myth": return whole(x.text, `/practice/?mode=myth&pz=${enc(x.id)}&from=myth`);
    case "parable": return whole(x.text, `/practice/?mode=parable&pid=${enc(x.id)}`);
    case "letter": return whole(x.text, `/practice/?mode=correspondence&pz=${enc(x.id)}&from=correspondence`);
    case "speech": {
      if (/&page=0$/.test(p.href)) {
        const ps = x.chapters.flatMap((c) => c.paragraphs || []);
        return x.chapters.length === 1 ? [`/practice/?book=${enc(x.slug)}&ch=0&page=0`, ps.reduce((n, q) => n + countWords(q.text), 0), ps.map((q) => q.text).join(" ").length] : null;
      }
      const m = /[?&]ch=(\d+)&p=([^&]+)$/.exec(p.href);
      const t = m && (x.chapters[Number(m[1])]?.paragraphs || []).find((q) => q.id === decodeURIComponent(m[2]));
      return t ? [`/practice/?book=${enc(x.slug)}&ch=${m[1]}&p=${enc(t.id)}`, countWords(t.text), t.text.length, t.text] : null;
    }
    default: return null;
  }
}
{
  const wrong = [], excerpts = [], seen = new Set();
  for (const p of all) {
    const key = `${p.k}:${p.id}:${p.href}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const e = expected(p);
    if (!e || e[0] !== p.href || e[1] !== p.w || e[2] !== p.c) wrong.push(`${p.day} ${p.k} ${p.id}: ${JSON.stringify(e && e.slice(0, 3))} against ${p.href} ${p.w} ${p.c}`);
    else if (e[3]) excerpts.push([`${p.day} ${p.k} ${p.id}`, e[3]]);
  }
  chk(wrong.length === 0, `each pick's address, words and characters, made again from its source (${seen.size} picks)`, wrong.slice(0, 3).join(" | "));
  const bad = excerpts.filter(([, t]) => { const w = countWords(t); return w < 80 || w > CAP || !/^["'“‘(]*\p{Lu}/u.test(t) || !/[.!?…]["'”’)\]]*$/.test(t) || (t.match(/“/g) || []).length !== (t.match(/”/g) || []).length || (t.match(/"/g) || []).length % 2; });
  chk(excerpts.length > 50 && bad.length === 0, `each paragraph typed on its own is 80 to 400 words of whole sentences, its quotations closed (${excerpts.length})`, bad.slice(0, 3).map(([w, t]) => `${w}: ${t.slice(0, 80)}`).join(" | "));
  const fact = all.filter((p) => p.k === "fact").filter((p) => { const f = SRC.fact.get(p.id); return !f || p.t[0] !== picks.firstSentence(f.text) || !f.text.startsWith(p.t[0]) || !/[.!?]["”’)]*$/.test(p.t[0]); });
  const lines = all.filter((p) => (p.k === "proverb" || p.k === "idiom") && p.t[0] !== SRC[p.k].get(p.id).text).concat(all.filter((p) => p.k === "riddle" && p.t[0] !== SRC.riddle.get(p.id).text.split("\n")[0]), all.filter((p) => p.k === "rhyme" && p.t[0] !== SRC.rhyme.get(p.id).first));
  chk(fact.length === 0 && lines.length === 0, "a fact is named by its first sentence, whole; a proverb and an idiom by their words; a riddle and a rhyme by their first line", fact.concat(lines).slice(0, 3).map((p) => `${p.k} ${p.id}`).join(" | "));
  const speech = all.filter((p) => p.k === "speech");
  chk(speech.some((p) => /&page=0$/.test(p.href)) && speech.some((p) => /&p=/.test(p.href)), "some speeches are typed whole and some as one paragraph");
}

console.log("\n## D. The deal");
const given = new Map();
{
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  for (const s of speeches) {
    const m = /^([A-Z][a-z]+) (\d{1,2}), (\d{3,4})$/.exec(String(s.dateText || ""));
    /* A speech that gives nothing to type (no page that fits, and no
       paragraph that stands alone) cannot be a day's speech. */
    if (!m || MONTHS.indexOf(m[1]) < 0 || !picks.speechPick(s)) continue;
    const md = `${String(MONTHS.indexOf(m[1]) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
    if (!given.has(md)) given.set(md, []);
    given.get(md).push({ slug: s.slug, year: Number(m[3]) });
  }
  const byDate = (p) => /^(Given|Born|Died) on this day in \d+$/.test(p.why);
  /* A slot turns through its kinds by the day. */
  const turn = all.filter((p) => { const slot = SLOTS.find((s) => s.id === p.s); return !byDate(p) && !p.themed && p.k !== slot.kinds[dayIndex(p.day) % slot.kinds.length]; });
  chk(turn.length === 0, "a slot not taken by the date or by an author's day turns through its kinds by the day", turn.slice(0, 3).map((p) => `${p.day} ${p.s} ${p.k}`).join(" | "));
  const week = days.slice(0, 7).flatMap((d) => d.p.map((p) => p.k));
  chk(new Set(week).size >= 14, `a week draws on at least 14 of the ${todaySet.libraryKinds} kinds`, [...new Set(week)].join());
  /* Nothing twice until its kind has been all used: among the picks
     dealt (not brought by the date), the first `size` of a kind are all
     different. The quote and the poem of the day are not dealt, so they
     are not counted here. On an
     author's day (T6) a slot is dealt and then given to the author, so
     the text dealt there has had its turn: the order is read from the
     deal with no themes, which section R proves is the same deal. */
  const dealtPlain = picks.unthemed().flatMap((m) => m.days).flatMap((d) => d.p);
  const twice = [];
  for (const kind of Object.keys(picks.sizes)) {
    const run = dealtPlain.filter((p) => p.k === kind && !byDate(p) && p.why !== "The poem of the day").map((p) => p.id);
    const firstRound = run.slice(0, picks.sizes[kind]);
    if (new Set(firstRound).size !== firstRound.length) twice.push(kind);
  }
  chk(twice.length === 0, "nothing comes twice until its kind has been all used", twice.join());
  console.log(`       (${Object.entries(picks.sizes).map(([k, n]) => `${k} ${n}`).join(", ")})`);
  /* The date comes first. */
  const speechDays = days.filter((d) => given.has(d.key.slice(5)));
  const missed = speechDays.filter((d) => { const p = d.p[4], g = given.get(d.key.slice(5)).find((x) => x.slug === p.id); return !g || p.why !== `Given on this day in ${g.year}`; });
  chk(speechDays.length >= 145 && missed.length === 0, `on a day a speech was given, it is the day's speech, with its year (${speechDays.length} days of ${days.length})`, missed.slice(0, 4).map((d) => `${d.key}: ${d.p[4].id} ${d.p[4].why}`).join(" | "));
  chk(new Set([...given.keys()]).size >= 145, `days of the year with a speech given on that date: ${given.size}, never fewer than 145`);
  const wrongGiven = all.filter((p) => /^Given on this day/.test(p.why) && !(given.get(p.day.slice(5)) || []).some((g) => g.slug === p.id));
  chk(wrongGiven.length === 0, "no speech is said to be given on a day it was not", wrongGiven.slice(0, 3).map((p) => `${p.day} ${p.id}`).join());
  const authors = readAuthorDates();
  const authorDays = days.filter((d) => authors.some((a) => a.md === d.key.slice(5)));
  const noAuthor = authorDays.filter((d) => !authors.filter((a) => a.md === d.key.slice(5)).some((a) => d.p.some((p) => p.why === `${a.ev === "born" ? "Born" : "Died"} on this day in ${a.year}` && a.href.includes(`/${p.id}/`))));
  chk(authorDays.length > 0 && noAuthor.length === 0, `on an author's day a text of theirs is in the set, with the year (${authorDays.length} days)`, noAuthor.slice(0, 5).map((d) => d.key).join());
  const wrongAuthor = all.filter((p) => /^(Born|Died) on this day/.test(p.why) && !authors.some((a) => a.md === p.day.slice(5) && a.href.includes(`/${p.id}/`) && p.why.endsWith(` ${a.year}`) && p.why.startsWith(a.ev === "born" ? "Born" : "Died")));
  chk(wrongAuthor.length === 0, "no author is said to be born or to have died on a day they were not", wrongAuthor.slice(0, 3).map((p) => `${p.day} ${p.id}`).join());
  console.log(`       (${picks.byDate} picks brought by the date)`);
  /* A year later is a different set. */
  const a = days.find((d) => d.key === "2026-12-13"), b = days.find((d) => d.key === "2027-12-13");
  chk(a && b && a.p.filter((p, i) => p.id !== b.p[i].id).length >= 4, "a year later the same date brings a different set", a && b && JSON.stringify([a.p.map((p) => p.id), b.p.map((p) => p.id)]));
}

console.log("\n## E. One quote for the day");
{
  const shards = quoteShards.map((s) => Object.values(s.items));
  const wrong = days.filter((d) => { const q = quoteOfDay(dayNumber(d.key), (n) => shards[n], picks.themeQuotes); return !q || d.p[1].id !== q.id || d.p[1].k !== "quote"; });
  chk(wrong.length === 0, "the set's quote is Today's quote, by the practice page's own rule, for every day, an author's day among them", wrong.slice(0, 3).map((d) => d.key).join());
  chk(quoteShards.length === QUOTE_SHARDS && localDayNumber(new Date(2026, 11, 12, 23, 59)) === dayNumber("2026-12-12") && localDayNumber(new Date(2026, 11, 13, 0, 0)) === dayNumber("2026-12-13"), "its day is the reader's own date, and changes at the reader's midnight");
  const early = read("src/_includes/partials/practice/early-data.njk"), shell = read("src/_includes/partials/practice/typing-shell.njk");
  const local = "Math.round(Date.UTC(dn.getFullYear(), dn.getMonth(), dn.getDate()) / 86400000) ^ 0x9e3779b9";
  chk(early.includes(local) && shell.includes(local) && !/Math\.floor\(Date\.now\(\) \/ 86400000\) \^ 0x9e3779b9/.test(early + shell) && shell.includes('!(sel === "daily" && all[i].nf)'), "the first paint's hand copies read the reader's date too, and pass over a quote kept out");
  chk(all.filter((p) => p.k === "quote").every((p) => SRC.quote.get(p.id).text.length < 400), "today's quote is never a passage of 400 characters or more");
}

console.log("\n## E2. The poem of the day");
{
  /* A poem of an author born or died on the date, or on an author's day,
     says so, and stands. */
  const { from, days: ofDay } = poemDays();
  const dealt = days.filter((d) => d.key >= from && d.p[2].k === "poem" && !d.theme && !/^(Born|Died) on this day/.test(d.p[2].why));
  const fits = (p) => countWords(p.text) <= picks.maxWords && p.text.length <= picks.maxWords * 5;
  const wrong = dealt.filter((d) => { const p = ofDay.get(d.key.slice(5)); return p && fits(p) && (d.p[2].id !== p.id || d.p[2].why !== "The poem of the day"); });
  chk(dealt.length > 60 && wrong.length === 0, `from ${from}, a poem dealt for the verse is the poem of the day (${dealt.length} days)`, wrong.slice(0, 4).map((d) => `${d.key} ${d.p[2].id}`).join("; "));
  chk(days.every((d) => d.key >= from || d.p[2].why !== "The poem of the day"), "and no day before it is changed");
}

console.log("\n## F. Picks never featured");
{
  const file = JSON.parse(read("src/data/never-featured.json"));
  const ids = file.ids;
  const bad = (Array.isArray(ids) ? ids : [null]).filter((x) => { const m = /^([a-z]+):(.+)$/.exec(String(x)); return !m || !SRC[m[1]] || !SRC[m[1]].has(m[2]); });
  chk(Array.isArray(ids) && bad.length === 0 && typeof file.about === "string", `the list is a kind and an id for each, and each is a text of the Library (${Array.isArray(ids) ? ids.length : 0})`, bad.join());
  chk(picks.never.size === (ids || []).length && all.every((p) => !picks.never.has(`${p.k}:${p.id}`)), "no pick of any day is on the list");
  chk(read("src/_data/quoteShards.js").includes("never-featured.json") && read("src/_data/dailyPicks.js").includes("never-featured.json"), "the deal and today's quote both read the list");
}

console.log("\n## M. Marks");
{
  chk(JSON.stringify(parsePick("2026-12-12.short")) === '{"day":"2026-12-12","slot":"short"}' && parsePick("2026-02-30.short") === null && parsePick("2026-12-12.fact") === null && parsePick("") === null && parsePick("2026-12-12.daily").slot === "daily", "a pick is a real day and a slot of the set, and nothing else");
  chk(pickParam("2026-12-12", "verse") === "pick=2026-12-12.verse" && withPick("/practice/?mode=poem&pid=x", "2026-12-12", "verse") === "/practice/?mode=poem&pid=x&pick=2026-12-12.verse" && withPick("/today/", "2026-12-12", "verse") === "/today/?pick=2026-12-12.verse", "a row's address names its pick");
  const prof = {};
  chk(countOf(prof, "2026-12-12") === 0 && nextSlot(marksOf(prof, "2026-12-12")) === "short" && countText(0) === `0/${SET_SIZE}`, "nothing typed: 0/6, and the next pick is the first");
  const fresh = markPick(prof, "2026-12-12", "passage", 61.4, "2026-12-12", "2026-12-12T08:00:00.000Z");
  markPick(prof, "2026-12-12", "short", 50, "2026-12-12", "2026-12-12T08:05:00.000Z");
  chk(fresh === true && countOf(prof, "2026-12-12") === 2 && countText(2) === "2/6" && countSpoken(2) === "2 of 6 typed" && nextSlot(marksOf(prof, "2026-12-12")) === "verse" && countOf(prof, "2026-12-13") === 0, "two typed: 2/6, the next is the first not typed, and another day has none", JSON.stringify(prof));
  const again = markPick(prof, "2026-12-12", "passage", 55, "2026-12-12", "2026-12-12T09:00:00.000Z");
  const faster = markPick(prof, "2026-12-12", "passage", 70, "2026-12-12", "2026-12-12T10:00:00.000Z");
  chk(again === false && faster === false && prof.todayPicks["2026-12-12.passage"].wpm === 70 && prof.todayPicks["2026-12-12.passage"].at === "2026-12-12T10:00:00.000Z", "typed again: the faster run is kept, and the pick is counted once");
  for (const s of SLOTS) markPick(prof, "2026-12-12", s.id, 40, "2026-12-12");
  chk(countOf(prof, "2026-12-12") === SET_SIZE && nextSlot(marksOf(prof, "2026-12-12")) === null, "all six typed: no next pick");
  markPick(prof, "2027-01-20", "short", 40, "2027-01-20");
  chk(KEEP_DAYS === 35 && countOf(prof, "2026-12-12") === 0 && countOf(prof, "2027-01-20") === 1 && Object.keys(prof.todayPicks).length === 1, "marks older than 35 days are dropped when a pick is marked");
  chk(markPick(prof, "2027-01-20", "nothing", 40) === false && markPick(prof, "not-a-day", "short", 40) === false && Object.keys(prof.todayPicks).length === 1, "a slot or a day that is not real marks nothing");
  const merge = read("src/assets/js/sync/merge.js"), boot = read("src/assets/js/pages/practice-boot.js");
  chk(merge.includes("todayPicks: obj(p.todayPicks),") && merge.includes("todayPicks = maxByField(todayPicks, r.todayPicks);") && merge.includes("P.todayPicks = todayPicks;"), "the marks travel with the profile, the faster run of a pick kept (sync/merge.js; check-sync-merge)");
  chk(boot.includes('if (params.get("pick")) {') && boot.includes("!result._notSaved && !result.failed && (Number(result.endCursor) || 0) >= (Number(result.targetLen) || 0)") && boot.includes('id="tt-today-whole"'), "the practice page marks a pick only when it is typed to its end and saved, and its card offers the whole book, story or speech");
}

console.log("\n## O. Days and sharing");
{
  const now = new Date(2026, 11, 12, 9, 30);
  chk(shownDay("?day=2026-12-10", now) === "2026-12-10" && shownDay("", now) === "2026-12-12" && shownDay("?day=2026-12-13", now) === "2026-12-12" && shownDay("?day=2026-02-30", now) === "2026-12-12" && shownDay(`?day=${EPOCH}`, now) === EPOCH && shownDay("?day=2026-10-31", now) === "2026-12-12" && shownDay("?day=x", now) === "2026-12-12", "a day's address opens a real day from the first day of the deal to today, and anything else opens today");
  chk(dayHref("2026-12-12", now) === "/today/" && dayHref("2026-12-10", now) === "/today/?day=2026-12-10", "today's address is the page itself");
  chk(weekDays(now).join() === "2026-12-06,2026-12-07,2026-12-08,2026-12-09,2026-12-10,2026-12-11,2026-12-12" && weekDays(new Date(2027, 0, 2)).join().startsWith("2026-12-27,") && ringName("2026-12-07", 2) === "Monday, December 7: 2 of 6 typed", "the week is the last seven days, ending today, each ring named by its date and its count");
  /* How a pick opens. */
  const withO = all.filter((p) => p.o);
  const badO = withO.filter((p) => p.o.length > picks.openMax || /…$|\.\.\.$/.test(p.o) || p.o !== p.o.trim() || p.o === p.t[0] || (!p.o.includes("\n") && !/[.!?…]["'”’)\]]*$/.test(p.o) && !["riddle", "twister", "rhyme", "song", "poem", "quote", "letter"].includes(p.k)));
  chk(withO.length > all.length / 2 && badO.length === 0, `how a pick opens is whole sentences or whole lines, at most ${picks.openMax} characters, never cut and never its name again (${withO.length} of ${all.length} picks)`, badO.slice(0, 3).map((p) => `${p.day} ${p.k}: ${p.o.slice(-60)}`).join(" | "));
  const fromText = withO.filter((p) => ["quote", "selftalk", "parable", "poem", "riddle"].includes(p.k)).filter((p) => !srcOf(p).text.trimStart().startsWith(p.o));
  const fromPara = withO.filter((p) => p.k === "book" || p.k === "story").filter((p) => { const e = expected(p); return !e || !e[3] || !e[3].startsWith(p.o); });
  chk(fromText.length === 0 && fromPara.length === 0, "and it is how the text itself begins, as written", fromText.concat(fromPara).slice(0, 3).map((p) => `${p.k} ${p.id}`).join(" | "));
  chk(picks.opening("One. Two. Three.") === "One. Two. Three." && picks.opening(`${"A".repeat(250)}. Two.`) === "" && picks.opening("a\nb\nc\nd\ne") === "a\nb\nc\nd" && picks.opening("First para.\n\nSecond.") === "First para.", "sentences while they fit, nothing where the first is too long, four lines of verse, the first paragraph only");
  /* The picture. */
  const rows = [{ kind: "Self-talk", speed: "61 wpm" }, { kind: "Quote", speed: "58.25 wpm" }, { kind: "Rhyme", speed: null }, { kind: "Story", speed: null }, { kind: "Speech", speed: null }, { kind: "Daily text", speed: null }];
  const m = todayModel({ day: "2026-12-12", rows });
  chk(m && m.title === PICTURE_TITLE && m.date === "December 12, 2026" && m.count === "2/6" && m.rows.length === 6 && Object.keys(m).sort().join() === "count,date,rows,title,typed", "the picture's model: the title, the date, the count and a row for each pick, and nothing else", JSON.stringify(m));
  chk(todayModel({ day: "2026-13-40", rows }) === null && todayModel({ day: "2026-12-12", rows: [{ kind: "Quote", speed: "fast" }] }) === null && todayModel({ day: "2026-12-12", rows: [{ kind: "<b>", speed: null }] }) === null && todayModel({ day: "2026-12-12", rows: [] }) === null, "a day, a speed or a kind that is not one makes no picture");
  chk(pictureAlt(m) === "Your picks of December 12, 2026: 2 of 6 typed. Self-talk, 61 wpm. Quote, 58.25 wpm. Rhyme, not typed. Story, not typed. Speech, not typed. Daily text, not typed.", "the picture's words for a screen reader", pictureAlt(m));
  const drawn = [];
  const ctx = new Proxy({}, { get: (t, k) => (k === "fillText" ? (str) => drawn.push(str) : typeof k === "string" && /^(fillRect|beginPath|roundRect|rect|fill|stroke)$/.test(k) ? () => {} : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
  drawToday(ctx, m, { COLORS: { bg: "#fff", fg: "#000", muted: "#555", rule: "#ccc" }, SITE: { domain: "guerillatype.com" } });
  const allowed = new Set([PICTURE_TITLE, "December 12, 2026", "Typed", "2/6", PICTURE_LEGEND, "guerillatype.com", ...rows.map((r) => r.kind), ...rows.filter((r) => r.speed).map((r) => r.speed)]);
  chk(drawn.length === 6 + 6 + 2 && drawn.every((x) => allowed.has(x)), "only the picture's own strings are drawn: no name, no handle and none of the words of a pick", JSON.stringify(drawn));
  const share = read("src/assets/js/share/today-share.js"), boot = read("src/assets/js/pages/practice-boot.js");
  chk(share.includes("`${origin}/today/?day=${day}`") && !/fetch\(|sendBeacon|XMLHttpRequest/.test(share + read("src/assets/js/share/today-picture.js")) && boot.includes('label: "Share today", href: `/today/?day=${day}&share=1`'), "the link is the day's address, nothing about the picture is sent to the site, and the card of the last pick leads to Share today");
}

console.log("\n## Q. With everyone");
{
  const says = [[null, ""], [{ typed: false }, "To type"], [{ typed: false, chosen: true }, "To type"], [{ typed: false, none: true }, "Nobody yet"], [{ typed: true, won: true, tie: false }, "Won"], [{ typed: true, won: false, tie: false }, "Lost"], [{ typed: true, won: false, tie: true }, "Tied"], [{ typed: true }, "Typed"]];
  chk(says.every(([d, want]) => duelState(d) === want), "Today's duel says To type, Won, Lost, Tied or Nobody yet, and Typed for a service that does not say how it ended", says.filter(([d, want]) => duelState(d) !== want).map(([d]) => JSON.stringify(d)).join(" | "));
  const page = read("src/today.njk"), values = read("src/assets/js/lb/compete-values.js"), service = read("workers/api/src/social/daily-duel.ts");
  const group = /\{%- if site\.accounts\.enabled %\}\s*<div class="glist ap-rows today-everyone">[\s\S]*?<\/div>\s*\{%- endif %\}/.exec(page);
  chk(group && page.split("With everyone</h2>").length === 2 && group[0].includes("With everyone</h2>") && group[0].includes('id="today-duel" href="/d/"') && group[0].includes('data-compete-value="daily-duel"') && group[0].includes('id="today-board" href="/leaderboards/?board=daily"') && group[0].includes('id="today-hardest" hidden'), "the group With everyone is in the build with accounts only: Today's duel, the Daily board, and the hardest word");
  chk(/\{%- if site\.accounts\.enabled %\}\s*<script type="module" src="\/assets\/js\/lb\/compete-values\.js/.test(page) && values.includes('if (slot.dataset.competeValue === "daily-duel") return { kind: "duel" };') && /async function paintDuel[\s\S]{0,200}peekDailyDuel\(\)/.test(values) && !/paintDuel[\s\S]{0,400}getDailyDuel\(/.test(values), "its values are written only with accounts, and the duel is peeked at, never asked for: opening Today chooses no opponent");
  chk(/out\.won = row\.won === 1;/.test(service) && /out\.tie = /.test(service) && /else if \(!row && \(await eligible\(env, user\.id, day\)\)\.length === 0\) \{\s*out\.none = true;/.test(service), "the service's peek says how a typed duel ended and whether there is nobody to race, and still chooses nothing");
  if (fs.existsSync(path.join(SITE, "today/index.html"))) {
    const built = fs.readFileSync(path.join(SITE, "today/index.html"), "utf8"), on = /<meta\b[^>]*name=["']?gt-api/.test(built);
    chk(on ? built.includes("With everyone") && built.includes("today-duel") && built.includes("compete-values.js") : !built.includes("With everyone") && !built.includes("today-duel") && !built.includes("today-hardest") && !built.includes("compete-values.js"), on ? "the build with accounts has the group" : "the build without accounts has no such group, no row of it, and no script for it");
  }
}

console.log("\n## R. Themed days: an author's day (T6)");
{
  const plain = [];
  for (const m of picks.unthemed()) m.days.forEach((d) => plain.push(d));
  const themed = days.filter((d) => d.theme);
  const same = days.filter((d, i) => !d.theme && JSON.stringify({ p: d.p }) !== JSON.stringify(plain[i]));
  chk(plain.length === days.length && plain.every((d) => !d.theme) && same.length === 0, `a day with no theme is dealt exactly as it is with no themes at all (${days.length - themed.length} days)`, same.slice(0, 3).map((d) => d.key).join());
  const other = themed.filter((d) => { const i = days.indexOf(d); return d.p.some((p, j) => !d.theme.slots.includes(p.s) && JSON.stringify(p) !== JSON.stringify(plain[i].p[j])); });
  chk(other.length === 0, "on a themed day the slots the author does not fill are dealt as on any day", other.slice(0, 3).map((d) => d.key).join());
  /* Who a text is by, from its own record. */
  const by = (p) => { const x = SRC[p.k].get(p.id); return !x ? null : p.k === "quote" || p.k === "poem" || p.k === "book" || p.k === "story" || p.k === "speech" ? x.author : p.k === "song" || p.k === "letter" || p.k === "selftalk" ? x.writer : null; };
  const notTheirs = themed.filter((d) => d.p.some((p) => d.theme.slots.includes(p.s) && by(p) !== d.theme.who));
  chk(themed.length >= 40 && notTheirs.length === 0, `on a themed day every pick the theme names is by its author, by the text's own record (${themed.length} days)`, notTheirs.slice(0, 3).map((d) => `${d.key} ${d.theme.who}`).join(" | "));
  const few = themed.filter((d) => d.theme.slots.length < THEME_MIN || new Set(d.p.filter((p) => d.theme.slots.includes(p.s)).map((p) => p.k)).size < THEME_MIN || d.theme.slots.join() !== DEALT.map((x) => x.id).filter((id) => d.theme.slots.includes(id)).join());
  chk(THEME_MIN === 3 && few.length === 0, "a theme is three or more of the five Library slots, each of a different kind, in the page's order", few.slice(0, 3).map((d) => d.key).join());
  const missed = days.filter((d) => !d.theme && d.p.filter((p) => /^(Given|Born|Died) on this day in \d+$/.test(p.why)).some((p) => { const who = by(p); return who && d.p.filter((x) => by(x) === who).length >= THEME_MIN; }));
  const noDate = themed.filter((d) => !d.p.some((p) => d.theme.slots.includes(p.s) && /^(Given|Born|Died) on this day in \d+$/.test(p.why)));
  chk(noDate.length === 0 && missed.length === 0, "the date makes the day: one of the author's picks was given on the date, or the author was born or died on it", noDate.concat(missed).slice(0, 3).map((d) => d.key).join());
  const badLine = themed.filter((d) => d.theme.line !== themeLine(d.theme.who) || d.theme.tip !== themeTip(d.theme.who, d.theme.slots) || d.theme.line.length > 44 || /[–—]/.test(d.theme.line + d.theme.tip) || /\b(spring|summer|autumn|fall|winter|season)\b/i.test(d.theme.line + d.theme.tip));
  chk(themeLine("Abraham Lincoln") === "A day of Abraham Lincoln" && themeTip("Abraham Lincoln", ["passage", "prose", "speech"]) === "The quote, the prose, and the speech are by Abraham Lincoln." && slotsPhrase(["passage", "verse"]) === "the quote and the verse" && badLine.length === 0, "the line says whose day it is and its tooltip names the picks, both made from the data, with no dash and no season", badLine.slice(0, 3).map((d) => `${d.key}: ${d.theme.line}`).join(" | "));
  console.log(`       (${[...new Set(themed.map((d) => d.theme.who))].length} authors; the longest line is ${Math.max(...themed.map((d) => d.theme.line.length))} characters)`);
  const quoteDays = themed.filter((d) => d.theme.slots.includes("passage"));
  const tq = picks.themeQuotes;
  const badQ = quoteDays.filter((d) => { const t = tq[dayNumber(d.key)]; return !t || t[1] !== d.p[1].id || !quoteShards[t[0]] || !quoteShards[t[0]].items[t[1]]; });
  chk(quoteDays.length > 0 && Object.keys(tq).length === quoteDays.length && badQ.length === 0, `each themed day's quote is in the table Today's quote reads, by its file and its id (${quoteDays.length})`, badQ.slice(0, 3).map((d) => d.key).join());
  const near = todaySet.themeQuotes, today = localDayNumber(new Date());
  chk(Object.keys(near).every((k) => JSON.stringify(near[k]) === JSON.stringify(tq[k]) && Number(k) >= today - 2 && Number(k) <= today + 120) && Object.keys(tq).filter((k) => Number(k) >= today - 2 && Number(k) <= today + 120).every((k) => near[k]), `the practice page carries the themed days near the build, and no others (${Object.keys(near).length})`);
  const early = read("src/_includes/partials/practice/early-data.njk"), shell = read("src/_includes/partials/practice/typing-shell.njk"), engine = read("src/assets/js/engine/quotes.js");
  chk(early.includes("window.__gtDayQuotes = {{ todaySet.themeQuotes | dump | safe }}") && shell.includes("(window.__gtDayQuotes || {})[") && shell.includes("(tq && byId(all, tq[1]))") && engine.includes("window.__gtDayQuotes"), "the first paint's hand copies and the engine read that table for Today's quote");
}

console.log("\n## G. The built files");
if (fs.existsSync(path.join(SITE, "data/daily"))) {
  const built = picks.map((m) => { try { return JSON.parse(fs.readFileSync(path.join(SITE, `data/daily/${m.month}.json`), "utf8")); } catch { return null; } });
  chk(JSON.stringify(built) === JSON.stringify(picks.map((m) => m.days)), `/data/daily/<YYYY>-<MM>.json holds exactly these picks (${picks.length} months)`);
  chk(!fs.existsSync(path.join(SITE, "data/daily/12.json")) && !fs.existsSync(path.join(SITE, "data/on-this-day.json")), "the files of the old page are gone");
} else {
  console.log("  (no build in _site: G is skipped)");
}

if (B) {
  console.log("\n## H. /today/");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
  const shifts = [];
  await p.exposeFunction("__shift", (v) => shifts.push(v));
  await p.addInitScript(() => { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__shift(e.value); }).observe({ type: "layout-shift", buffered: true }); });
  await p.goto(B + "/today/", { waitUntil: "domcontentloaded" });
  const before = await p.evaluate(() => document.querySelector("#today .glist").getBoundingClientRect().height);
  await p.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
  await p.waitForTimeout(400);
  const now = new Date();
  const want = pickOf(JSON.parse(fs.readFileSync(path.join(SITE, monthFile(now)), "utf8")), now).p;
  const shown = await p.evaluate(() => ({
    date: document.getElementById("today-date").textContent,
    under: document.getElementById("today-date").getBoundingClientRect().top >= document.getElementById("today-title").getBoundingClientRect().bottom,
    day: document.getElementById("today").dataset.day,
    height: document.querySelector("#today .glist").getBoundingClientRect().height,
    rows: [...document.querySelectorAll("#today .today-page__list a.glist__row:not(#today-light)")].map((a) => ({
      id: a.id, href: a.getAttribute("href"), kind: a.querySelector("[data-today-kind]").textContent,
      icon: (a.querySelector("[data-today-icon] svg")?.getAttribute("class") || "").replace("icon icon--", ""),
      name: a.querySelector("[data-today-pick]")?.textContent ?? null, cite: a.querySelector("[data-today-pick] cite")?.textContent ?? null,
      why: a.querySelector("[data-today-why]")?.textContent ?? null, len: a.querySelector("[data-today-length]")?.textContent ?? null,
      chevron: !!a.querySelector(".glist__chevron"),
    })),
  }));
  chk(shown.date === dateLine(now) && shown.under && shown.day === dayKey(now), "the reader's date stands under the title, and the set is that date's", JSON.stringify([shown.date, shown.day]));
  chk(shown.rows.map((r) => r.id).join() === SLOTS.map((s) => `today-${s.id}`).join() && shown.rows.every((r) => r.chevron), "six rows, in the order of the set, each with a chevron", shown.rows.map((r) => r.id).join());
  const rowsOk = want.every((w, i) => {
    const r = shown.rows[i], title = w.t.find((x) => typeof x !== "string");
    return r.href === withPick(w.href, dayKey(now), w.s) && r.kind === KINDS[w.k].label && r.icon === KINDS[w.k].icon && r.name === w.t.map((x) => (typeof x === "string" ? x : x.title)).join(", ") && r.cite === (title ? title.title : null) && r.why === w.why && r.len === `${w.w} word${w.w === 1 ? "" : "s"} · ${typeTime(w.c, 40)}`;
  });
  chk(rowsOk, "each row has its pick's kind, the kind's icon, its name (a book's title in italics), its reason, its address, and its length with the typing time at 40 wpm", JSON.stringify({ rows: shown.rows.slice(0, 5), want }));
  const daily = shown.rows[5];
  chk(daily.kind === "Daily text" && daily.icon === KINDS.daily.icon && daily.href === withPick(KINDS.daily.list, dayKey(now), "daily") && daily.name === null, "the sixth row is the daily text, a plain link", JSON.stringify(daily));
  /* The day's picture in Coming to Light, under the six and not one of them. */
  const light = await p.evaluate(() => { const a = document.getElementById("today-light"); return a && { href: a.getAttribute("href"), name: document.getElementById("today-light-name").textContent, under: a.getBoundingClientRect().top >= document.getElementById("today-daily").getBoundingClientRect().bottom - 1 }; });
  const { storyOfDay, nameOf } = await import("../src/assets/js/games/light-day.js");
  chk(!!light && light.under && light.href === "/practice/coming-to-light/?mode=daily" && light.name === nameOf(storyOfDay(new Date().toISOString().slice(0, 10))), "the day's picture stands under the six, named, and leads to its story", JSON.stringify(light));
  chk(before > 300 && Math.abs(shown.height - before) < 0.5 && shifts.reduce((a, b) => a + b, 0) < 0.005, "the list keeps its room, and filling it moves nothing", JSON.stringify({ before, after: shown.height, shifts }));
  /* One line each: the time, beside a name that wraps; the reason, at
     its longest; the kind, at its longest. */
  const oneLine = await p.evaluate(({ whys, kinds }) => {
    const lines = (e) => { const cs = getComputedStyle(e); return Math.round(e.getBoundingClientRect().height / parseFloat(cs.lineHeight)); };
    const out = { times: [], whys: [], kinds: [] };
    const row = document.getElementById("today-speech");
    const t = row.querySelector("[data-today-time]"), name = row.querySelector("[data-today-pick]"), why = row.querySelector("[data-today-why]"), kind = row.querySelector("[data-today-kind]");
    const keep = [t.textContent, name.textContent, why.textContent, kind.textContent];
    document.querySelectorAll("#today [data-today-time]:not([hidden])").forEach((x) => { if (getComputedStyle(x).whiteSpace !== "nowrap" || x.getBoundingClientRect().height > parseFloat(getComputedStyle(x).fontSize) * 1.8) out.times.push(x.textContent); });
    t.textContent = "under 1 min"; name.textContent = "On the Necessity of a Long and Wrapping Title for a Speech, A Speaker of Many Names";
    if (t.getBoundingClientRect().height > parseFloat(getComputedStyle(t).fontSize) * 1.8 || t.getBoundingClientRect().right > document.documentElement.clientWidth) out.times.push("under 1 min, beside a long name");
    for (const w of whys) { why.textContent = w; if (lines(why) !== 1) out.whys.push(w); }
    for (const k of kinds) { kind.textContent = k; if (lines(kind) !== 1) out.kinds.push(k); }
    [t.textContent, name.textContent, why.textContent, kind.textContent] = keep;
    return out;
  }, { whys: [...new Set(all.map((x) => x.why))].sort((a, b) => b.length - a.length).slice(0, 60), kinds: Object.values(KINDS).map((k) => k.label) });
  chk(oneLine.times.length === 0, "each typing time sits on one line at 390 px, beside a name that wraps", oneLine.times.join(" | "));
  chk(oneLine.whys.length === 0 && oneLine.kinds.length === 0, "every reason and every kind sits on one line at 390 px", oneLine.whys.concat(oneLine.kinds).slice(0, 5).join(" | "));
  /* A text named by its own words fits the two lines its row keeps,
     and the row is no taller for it: the short slot's kinds in its row,
     a rhyme's first line in the verse's. */
  const fit = await p.evaluate(({ short, verse }) => {
    const tall = (id, list) => {
      const row = document.getElementById(id), line = row.querySelector("[data-today-pick]");
      const keep = line.textContent, lh = parseFloat(getComputedStyle(line).lineHeight), out = [];
      line.textContent = "A"; const h = row.getBoundingClientRect().height;
      for (const s of list) { line.textContent = s; if (line.getBoundingClientRect().height > 2 * lh + 0.5 || row.getBoundingClientRect().height > h + 0.5) out.push(s); }
      line.textContent = keep;
      return out;
    };
    return { short: tall("today-short", short), verse: tall("today-verse", verse) };
  }, { short: [...new Set(all.filter((x) => x.s === "short" && x.k !== "selftalk").map((x) => x.t.join(", ")))], verse: [...new Set(all.filter((x) => x.k === "rhyme").map((x) => x.t[0]))] });
  chk(fit.short.length === 0 && fit.verse.length === 0, "every text named by its own words fits the two lines its row keeps at 390 px", fit.short.concat(fit.verse).slice(0, 4).join(" | "));
  const tip = await p.evaluate(() => document.getElementById("today-daily").getAttribute("data-tip"));
  chk(tip === "The daily text changes at midnight UTC.", "the daily text's row says when it changes", tip);
  const foot = await p.evaluate(() => ({ note: !!document.querySelector("#today .glist__footnote"), window: [...document.querySelectorAll("#page-about p")].map((x) => x.textContent.replace(/\s+/g, " ").trim()) }));
  chk(!foot.note && foot.window.includes(`The day’s picks, shortest first: ${SET_SENTENCE}.`) && foot.window.includes("The same for everyone, and new each day at your own midnight. The daily text changes at midnight UTC.") && foot.window.includes("Typing times use your recent speed, or 40 wpm until you have runs."), "the information window names the set, says when the day changes, and says the times use the recent speed, or 40 wpm with no runs", JSON.stringify(foot));

  /* One pick of every kind opens ready to type; a text typed whole
     begins as its source does. */
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const ready = async (href) => {
    await p.goto(B + href, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
    return norm(await p.evaluate(() => (window.__tt && window.__tt.target) || ""));
  };
  const notReady = [];
  for (const kind of Object.keys(picks.sizes).concat("quote")) {
    const pick = want.find((x) => x.k === kind) || all.find((x) => x.k === kind);
    const typed = await ready(pick.href);
    const e = expected(pick);
    const src = kind === "riddle" ? null : e[3] || (kind === "speech" || kind === "song" || kind === "twister" || kind === "rhyme" ? null : SRC[kind].get(pick.id).text);
    if (!typed || (src && norm(src).replace(/[‘’]/g, "'").slice(0, 24) !== typed.replace(/[‘’]/g, "'").slice(0, 24))) notReady.push(`${kind} ${pick.href}: ${typed.slice(0, 40)}`);
  }
  chk(notReady.length === 0, `one pick of every kind opens ready to type (${Object.keys(picks.sizes).length + 1} kinds)`, notReady.join(" | "));
  /* A whole speech and a speech's paragraph: all of it and no more. */
  for (const sp of [all.find((x) => x.k === "speech" && /&page=0$/.test(x.href)), all.find((x) => x.k === "speech" && /&p=/.test(x.href))]) {
    const typed = await ready(sp.href);
    const s = SRC.speech.get(sp.id), e = expected(sp);
    const text = norm(e[3] || s.chapters[0].paragraphs.map((x) => x.text).join(" "));
    chk(typed && typed.slice(0, 40) === text.slice(0, 40) && Math.abs(typed.length - text.length) <= 2, `${e[3] ? "a speech's paragraph" : "a whole speech"} opens ready to type, all of it and no more`, `${sp.id}: ${typed.length} vs ${text.length}`);
  }
  const quote = await ready("/practice/?mode=quote&quote=daily");
  const q = SRC.quote.get(want[1].id);
  chk(quote && norm(q.text).slice(0, 30).replace(/[‘’]/g, "'") === quote.slice(0, 30).replace(/[‘’]/g, "'"), "Practice's Today's quote is the set's quote", `${quote.slice(0, 50)} | ${q.text.slice(0, 50)}`);

  console.log("\n## N. Marks on the page");
  {
    const { typeRun } = await import("./lib/puzzle-gate.mjs");
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const q = await ctx2.newPage();
    q.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    const day = dayKey(new Date());
    const openToday = async () => {
      await q.goto(B + "/today/", { waitUntil: "load" });
      await q.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
      return q.evaluate(() => ({
        count: document.querySelector("#today-count [aria-hidden]")?.textContent ?? null,
        said: document.querySelector("#today-count .visually-hidden")?.textContent ?? null,
        start: (() => { const a = document.getElementById("today-start"); if (a.hidden) return null; const r = document.createRange(); r.selectNodeContents(a); return [a.textContent.trim(), a.getAttribute("href"), new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1]; })(),
        rows: [...document.querySelectorAll("#today .today-page__list a.glist__row:not(#today-light)")].map((a) => ({
          slot: a.id.replace("today-", ""), href: a.getAttribute("href"), typed: a.hasAttribute("data-typed"), next: a.hasAttribute("data-next"),
          time: (() => { const t = a.querySelector("[data-today-time]"); return t && !t.hidden ? t.textContent : null; })(),
          said: a.querySelector("[data-today-typed]").textContent, check: !!a.querySelector("[data-today-go] .icon--check"), chevron: !!a.querySelector("[data-today-go] .icon--chevron-right"),
        })),
      }));
    };
    const a0 = await openToday();
    const slots = SLOTS.map((x) => x.id);
    chk(a0.count === "0/6" && a0.said === "0 of 6 typed" && a0.rows.every((r) => !r.typed && r.chevron && !r.check && r.href.endsWith(`pick=${day}.${r.slot}`)) && a0.rows.map((r) => r.slot).join() === slots.join(), "a new visitor: 0/6, no row typed, and every row's address names its pick", JSON.stringify(a0).slice(0, 500));
    chk(a0.start && a0.start[0] === "Start the next pick" && a0.start[1] === a0.rows[0].href && a0.start[2] && a0.rows[0].next && a0.rows.filter((r) => r.next).length === 1, "the button opens the first pick, which carries the rule", JSON.stringify(a0.start));
    /* An address that only carries the word marks nothing. */
    await q.goto(`${B}/practice/?mode=words&words=10&pick=${day}.verse`, { waitUntil: "load" });
    await q.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
    await typeRun(q, { pace: 60 });
    await q.waitForSelector(".results__btn.btn--primary", { timeout: 15000 });
    const stray = await q.evaluate(() => document.querySelector(".results__btn.btn--primary").textContent.trim());
    const a1 = await openToday();
    chk(a1.count === "0/6" && stray !== "Next pick", "a run at another address with the word in it marks nothing", JSON.stringify([a1.count, stray]));
    /* The shortest pick of the day, typed to its end. */
    const shortest = want.slice().sort((x, y) => x.c - y.c)[0];
    const row = a1.rows.find((r) => r.slot === shortest.s);
    await q.goto(B + row.href, { waitUntil: "load" });
    await q.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
    await q.waitForTimeout(600);
    await typeRun(q, { pace: 110 });
    await q.waitForSelector(".results__btn.btn--primary", { timeout: 20000 });
    const cardNext = await q.evaluate(() => { const b = document.getElementById("tt-next-pick"); return b ? [b.querySelector(".results__btn-label").textContent.trim(), b.getAttribute("href"), b.classList.contains("btn--primary")] : []; });
    const after = slots.find((x) => x !== shortest.s);
    chk(cardNext[0] === "Next pick" && cardNext[2] && cardNext[1] && cardNext[1].endsWith(`pick=${day}.${after}`) && cardNext[1] === a1.rows.find((r) => r.slot === after).href, "the results card of a pick offers Next pick, the first not yet typed", JSON.stringify(cardNext));
    const a2 = await openToday();
    const r2 = a2.rows.find((r) => r.slot === shortest.s);
    chk(a2.count === "1/6" && a2.said === "1 of 6 typed" && r2.typed && r2.check && !r2.chevron && /^[\d.,]+ wpm$/.test(r2.time || "") && r2.said === `Typed at ${r2.time}.` && a2.rows.filter((r) => r.typed).length === 1, `the ${shortest.k} typed to its end is marked: 1/6, its speed in place of the time, a check in place of the chevron`, JSON.stringify([a2.count, r2]));
    chk(a2.start && a2.start[1] === a2.rows.find((r) => r.slot === after).href && a2.rows.find((r) => r.slot === after).next && a2.rows.filter((r) => r.next).length === 1, "the button and the rule move to the next pick", JSON.stringify(a2.start));
    const oneLine = await q.evaluate(() => [...document.querySelectorAll("#today-count, #today [data-typed] [data-today-time], #today-date")].every((e) => e.getBoundingClientRect().height < parseFloat(getComputedStyle(e).fontSize) * 1.9));
    chk(oneLine, "the date, the count and the speed each sit on one line at 390 px");
    /* The Library's first card. */
    await q.goto(B + "/menu/library/", { waitUntil: "load" });
    await q.waitForFunction(() => { const s = document.querySelector("[data-today-count]"); return s && !s.hidden; }, null, { timeout: 10000 }).catch(() => {});
    const card = await q.evaluate(() => [...document.querySelectorAll("[data-today-count]")].filter((s) => s.checkVisibility()).map((s) => s.textContent));
    chk(card.length >= 1 && card.every((t) => t === "1/6 picks typed"), "the Library's first card shows the count, 1/6", JSON.stringify(card));
    /* All six typed: the button is gone. */
    await q.evaluate(async (d) => {
      const m = await import("/assets/js/profiles.js"), k = await import("/assets/js/today/marks.js");
      m.updateActive((p) => { for (const s of ["short", "passage", "verse", "prose", "speech", "daily"]) k.markPick(p, d, s, 60, d); return p; });
    }, day);
    const a3 = await openToday();
    chk(a3.count === "6/6" && a3.start === null && a3.rows.every((r) => r.typed && r.check && r.time) && a3.rows.every((r) => !r.next), "with all six typed the count is 6/6, every row has its check and speed, and the button is gone", JSON.stringify([a3.count, a3.start]));

    console.log("\n## P. Days and sharing on the page");
    /* The week. `q` has all six of today typed. */
    const week = await q.evaluate(() => { const box = document.getElementById("today-week"); return {
      shown: !box.hidden, role: box.getAttribute("role"), name: box.getAttribute("aria-label"), grid: box.hasAttribute("data-calm-grid"),
      days: [...box.querySelectorAll("a")].map((a) => ({ day: a.dataset.day, href: a.getAttribute("href"), name: a.getAttribute("aria-label"), count: a.dataset.count, tab: a.tabIndex, current: a.getAttribute("aria-current"), w: Math.round(a.getBoundingClientRect().width), h: Math.round(a.getBoundingClientRect().height), dash: a.querySelector(".today-week__fill").getAttribute("stroke-dasharray") })),
      /* Under the heading (the date, and the author's-day line), above the button and the picks. */
      below: box.getBoundingClientRect().top >= document.getElementById("today-theme").getBoundingClientRect().bottom - 1 && box.getBoundingClientRect().bottom <= document.querySelector(".today-page__start").getBoundingClientRect().top + 1 && box.getBoundingClientRect().bottom <= document.querySelector("#today .glist").getBoundingClientRect().top, wide: box.getBoundingClientRect().right <= document.documentElement.clientWidth,
    }; });
    const nowD = new Date(), wantDays = weekDays(nowD).filter((d) => dayNumber(d) >= dayNumber(EPOCH));
    chk(week.shown && week.role === "group" && week.name === "The last seven days" && week.grid && week.days.map((d) => d.day).join() === wantDays.join() && week.days.length === 7, "the week: seven rings in one named group, oldest first, ending today", JSON.stringify(week).slice(0, 400));
    const last = week.days[week.days.length - 1];
    chk(last.current === "date" && last.href === "/today/" && last.count === "6" && last.name === ringName(day, 6) && week.days.slice(0, -1).every((d) => d.count === "0" && d.href === `/today/?day=${d.day}` && d.name === ringName(d.day, 0) && d.current === null) && parseFloat(last.dash) > 80 && parseFloat(week.days[0].dash) === 0, "each ring is named by its date and count, opens its day, and is filled by what was typed; today's is marked", JSON.stringify([last, week.days[0]]));
    chk(week.days.filter((d) => d.tab === 0).length === 1 && last.tab === 0 && week.days.every((d) => d.w >= 44 && d.h >= 44) && week.below && week.wide, "one stop for the Tab key, each ring a target of 44 px, under the heading and above the picks, within the page at 390 px", JSON.stringify(week.days.map((d) => [d.tab, d.w, d.h])));
    await q.focus("#today-week a[tabindex='0']");
    await q.keyboard.press("ArrowLeft");
    const moved = await q.evaluate(() => [document.activeElement.dataset.day, [...document.querySelectorAll("#today-week a")].filter((a) => a.tabIndex === 0).length]);
    chk(moved[0] === wantDays[5] && moved[1] === 1, "an arrow key moves among the rings", JSON.stringify(moved));
    /* Share today. */
    const shareBtn = await q.evaluate(() => { const b = document.getElementById("today-share"); return [!b.hidden, b.textContent.trim(), b.classList.contains("btn--primary")]; });
    chk(shareBtn[0] && shareBtn[1] === "Share today" && shareBtn[2], "with all six typed, Share today is the primary button", JSON.stringify(shareBtn));
    await q.click("#today-share");
    await q.waitForSelector("#daily-share[open] #today-picture", { timeout: 15000 });
    await q.waitForFunction(() => { const i = document.getElementById("today-picture"); return i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    const sheet = await q.evaluate(() => ({ alt: document.getElementById("today-picture").alt, w: document.getElementById("today-picture").naturalWidth, about: document.getElementById("daily-share-about").textContent, save: document.getElementById("daily-share-save").getAttribute("download"), rows: [...document.querySelectorAll("#daily-share .glist__row")].map((x) => x.textContent.trim()) }));
    chk(sheet.w === 1080 && /^Your picks of [A-Z][a-z]+ \d+, \d{4}: 6 of 6 typed\. /.test(sheet.alt) && sheet.alt.endsWith("Daily text, 60.00 wpm.") && sheet.about === "The picture shows the date, which picks you typed, and your speeds. It has no name and none of the words." && sheet.save === `guerillatype-today-${day}.png` && sheet.rows.join("|") === "Copy picture and link|Save picture|Copy link only", "Share today opens the sheet with the picture, its words, and the three ways to share it", JSON.stringify(sheet));
    await q.click("#daily-share [data-closes]");
    /* A past day, by its address. */
    const past = wantDays[5];
    await q.goto(`${B}/today/?day=${past}`, { waitUntil: "load" });
    await q.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
    const pastWant = pickOf(JSON.parse(fs.readFileSync(path.join(SITE, monthFile(parseDay(past))), "utf8")), parseDay(past)).p;
    const pastPage = await q.evaluate(() => ({ date: document.getElementById("today-date").textContent, day: document.getElementById("today").dataset.day, count: document.querySelector("#today-count [aria-hidden]").textContent, hrefs: [...document.querySelectorAll("#today .today-page__list a.glist__row:not(#today-light)")].map((a) => a.getAttribute("href")), current: document.querySelector("#today-week [aria-current]")?.dataset.day, start: !document.getElementById("today-start").hidden }));
    chk(pastPage.date === dateLine(parseDay(past)) && pastPage.day === past && pastPage.count === "0/6" && pastPage.start && pastPage.current === past && pastWant.every((w, i) => pastPage.hrefs[i] === withPick(w.href, past, w.s)), "a past day's address shows that day's date, its set, its own marks, and its ring marked", JSON.stringify(pastPage).slice(0, 400));
    const tomorrow = dayKey(new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() + 1));
    await q.goto(`${B}/today/?day=${tomorrow}`, { waitUntil: "load" });
    await q.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
    chk(await q.evaluate(() => document.getElementById("today").dataset.day) === day, "a day that has not come yet shows today");
    await ctx2.close();
    /* On a wide screen: how the next pick opens, beside the list. */
    const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const w = await ctx3.newPage();
    w.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    await w.goto(B + "/today/", { waitUntil: "load" });
    await w.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
    const wide = await w.evaluate(() => { const o = document.getElementById("today-open"), l = document.querySelector("#today .glist").getBoundingClientRect(), r = (e) => e.getBoundingClientRect(); return { open: o.hidden ? null : o.textContent, beside: !o.hidden && r(o).left >= l.right, start: r(document.getElementById("today-start")).left >= l.right, week: r(document.getElementById("today-week")).bottom <= l.top && r(document.getElementById("today-week")).top >= r(document.getElementById("today-date")).bottom - 1, serif: getComputedStyle(o).fontFamily.includes("Garamond"), fits: r(document.getElementById("today-week")).right <= document.documentElement.clientWidth }; });
    const first = want[0];
    chk((first.o ? wide.open === first.o && wide.beside && wide.serif : wide.open === null) && wide.start && wide.week && wide.fits, "at 1440 px a second column holds how the next pick opens, in the reading face, and the button, and the week stands under the heading, above the picks", JSON.stringify(wide).slice(0, 300));
    await ctx3.close();
  }

  console.log("\n## S. A themed day on the page (T6)");
  {
    const todayKey = dayKey(new Date());
    const past = days.filter((d) => d.theme && d.key <= todayKey).pop(), plainDay = days.filter((d) => !d.theme && d.key <= todayKey).pop();
    const ctx4 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const t = await ctx4.newPage();
    t.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    const open = async (key) => {
      await t.goto(`${B}/today/?day=${key}`, { waitUntil: "load" });
      await t.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
      return t.evaluate(() => { const e = document.getElementById("today-theme"), seen = e.querySelector("span"); return { line: seen ? seen.textContent : "", said: e.textContent, tip: e.getAttribute("data-tip"), h: e.getBoundingClientRect().height, lines: seen ? new Set([...seen.getClientRects()].map((r) => Math.round(r.top))).size : 0, content: e.hasAttribute("data-calm-content"), under: e.getBoundingClientRect().top >= document.getElementById("today-date").getBoundingClientRect().bottom - 1, who: document.getElementById("today").dataset.theme || "", names: [...document.querySelectorAll("#today a.glist__row[data-today-slot]")].map((a) => [a.dataset.todaySlot, a.querySelector("[data-today-pick]").textContent]), listTop: document.querySelector("#today .glist").getBoundingClientRect().top }; });
    };
    const a = await open(past.key);
    chk(a.line === past.theme.line && a.tip === past.theme.tip && a.said === `${past.theme.line}. ${past.theme.tip}` && a.who === past.theme.who && a.under && a.content, `a themed day (${past.key}) says whose day it is under the date, with the picks named in its tooltip and for a screen reader`, JSON.stringify(a).slice(0, 400));
    chk(a.lines === 1 && past.theme.slots.every((id) => (a.names.find((n) => n[0] === id) || ["", ""])[1].includes(past.theme.who)), "the line is one line at 390 px, and each pick it names shows the author's name on its row", JSON.stringify(a.names));
    const longest = days.filter((d) => d.theme).map((d) => d.theme.line).sort((x, y) => y.length - x.length)[0];
    const fits = await t.evaluate((text) => { const seen = document.querySelector("#today-theme span"); seen.textContent = text; return new Set([...seen.getClientRects()].map((r) => Math.round(r.top))).size; }, longest);
    chk(fits === 1, `the longest line of any themed day is one line at 390 px ("${longest}")`);
    const b = await open(plainDay.key);
    chk(b.line === "" && b.tip === null && b.who === "" && Math.abs(b.h - a.h) < 0.5 && Math.abs(b.listTop - a.listTop) < 0.5, `an ordinary day (${plainDay.key}) has no line, and keeps the line's room, so the list stands where it does on a themed day`, JSON.stringify([b.line, b.h, a.h, b.listTop, a.listTop]));
    /* Practice's Today's quote on the next themed day, by a clock set to it. */
    const next = days.find((d) => d.theme && d.theme.slots.includes("passage") && d.key >= todayKey && todaySet.themeQuotes[dayNumber(d.key)]);
    if (next) {
      const ctx5 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const c = await ctx5.newPage();
      c.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
      const when = parseDay(next.key); when.setHours(12);
      await c.clock.setFixedTime(when);
      await c.goto(`${B}/practice/?mode=quote&quote=daily`, { waitUntil: "load" });
      await c.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
      const typed = (await c.evaluate(() => (window.__tt && window.__tt.target) || "")).replace(/\s+/g, " ").trim().replace(/[\u2018\u2019]/g, "'");
      const want = SRC.quote.get(next.p[1].id);
      chk(typed && want.author === next.theme.who && typed.slice(0, 30) === want.text.replace(/\s+/g, " ").trim().replace(/[\u2018\u2019]/g, "'").slice(0, 30), `on a themed day (${next.key}) Practice's Today's quote is the author's quote of the Today page`, `${typed.slice(0, 50)} | ${want.text.slice(0, 50)}`);
      await c.goto(`${B}/today/`, { waitUntil: "load" });
      await c.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
      chk(await c.evaluate(() => document.querySelector("#today-theme span")?.textContent || "") === next.theme.line, "and the Today page of that day says whose day it is");
      await ctx5.close();
    } else {
      chk(false, "a themed day with a quote lies within the days the practice page carries");
    }
    await ctx4.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks H and N are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
