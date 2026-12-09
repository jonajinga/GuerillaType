/* A `src` token -> the public content it names, from the repo's data.
 *
 * The privacy rule in one sentence: a share link may name public
 * content by id, and the text is then looked up HERE, from files that
 * ship with the site. Text never travels in the query string, so the
 * server never sees anything the user typed that is not already public
 * on guerillatype.com.
 *
 * `load(name)` is supplied by the host and must resolve:
 *   "quotes" "idioms" "parables" "poetry"   -> the arrays in src/data/
 *   "lessons" "challenges" "drills"         -> the arrays in src/_data/
 *   "books/<slug>"                          -> src/data/books/<slug>.json, or
 *   "books/<slug>/index", "books/<slug>/<k>" -> its outline and parts, where
 *                                              the host has those instead
 *   "songs/<n>"                             -> src/data/songs/<n>.json, the
 *                                              songs kept in file n
 *   "self-talk/<n>", "facts/<n>"            -> src/data/self-talk/<n>.json,
 *                                              src/data/facts/<n>.json
 *   "rhymes/<n>", "twisters/<n>"            -> src/data/rhymes/<n>.json and
 *                                              src/data/twisters/<n>.json
 *   "correspondence/<n>", "myths/<n>"      -> src/data/correspondence/<n>.json
 *                                              and src/data/myths/<n>.json
 *   "recipes/<n>"                           -> src/data/recipes/<n>.json, the
 *                                              recipes of chapter n
 *   "eb1911/index", "eb1911/a/<n>"          -> src/data/eb1911/index.json and
 *                                              its text file n
 * It may throw or return null for a missing file; resolveSrc turns that
 * into null rather than propagating.
 *
 * Returns { kind, title?, author?, year?, source?, meaning?, moral?,
 *           moralSource?, text? | lines? } or null.
 */
import { parseSrc } from "./validate.js";

/* The file of the songs' files that holds a song (src/assets/js/songs/data.js
   and scripts/import-songs.mjs keep the same rule; lib/og is served on
   its own, so it keeps its own copy, and check-songs holds them equal). */
export const SONG_SHARDS = 16;
export function songShard(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % SONG_SHARDS;
}

/* The file of a self-talk line or a fact (src/assets/js/shorts/data.js
   shortShard, the same rule and counts; check-self-talk and check-facts
   hold them equal). */
export const SHORT_FILES = { selftalk: ["self-talk", 2], fact: ["facts", 4] };
export function shortShard(kind, id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % SHORT_FILES[kind][1];
}

/* The files of a letter and a myth (release 262; src/assets/js/puzzles/
   pd-texts.js textShard, the same rule and counts; check-correspondence
   holds them equal). */
export const PD_FILES = { correspondence: ["correspondence", 1], myth: ["myths", 8] };
export function pdShard(kind, id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % PD_FILES[kind][1];
}

/* The rhymes' and the tongue twisters' files (src/assets/js/rhymes/data.js
   and scripts/import-rhymes.mjs keep the same rule and counts;
   check-rhymes holds them equal). */
export const RHYME_SETS = { rhyme: { dir: "rhymes", shards: 4 }, twister: { dir: "twisters", shards: 1 } };
export function rhymeShard(id, shards) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % shards;
}

/* A book's pages are cut by length (src/assets/js/engine/book-structure.js
   pageStarts, the owner's request of 7 November 2026). A card for a book
   page must show the paragraphs the practice page would hand you, so this
   is the same rule; lib/og is plain ESM served from two places, so it
   keeps its own copy, and scripts/check-standard-ebooks.mjs holds the two
   to the same answer for every chapter of every book. */
export const PAGE_COST = 2000;
export const LINE_COST = 60;
export function pageStarts(texts) {
  const starts = [0];
  let cost = 0;
  texts.forEach((t, i) => {
    if (i > 0 && cost >= PAGE_COST) { starts.push(i); cost = 0; }
    for (const line of String(t).split("\n")) cost += Math.max(line.length, LINE_COST);
  });
  return starts;
}

/* A book's chapter as [{ id, text }], from its whole file where the host
   has one (the build reads src/data/books/<slug>.json), or else from the
   outline and part the site ships (/data/books/<slug>/index.json and
   <k>.json, scripts/lib/book-parts.mjs). */
async function bookChapter(fetchJson, slug, chIdx) {
  const whole = await load(fetchJson, `books/${slug}`);
  if (whole && Array.isArray(whole.chapters) && whole.chapters.length) {
    const i = chIdx >= 0 && chIdx < whole.chapters.length ? chIdx : 0;
    const c = whole.chapters[i];
    return { book: whole, ch: i, title: c.title, paras: c.paragraphs || [] };
  }
  const index = await load(fetchJson, `books/${slug}/index`);
  if (!index || !Array.isArray(index.chapters) || !index.chapters.length) return null;
  const i = chIdx >= 0 && chIdx < index.chapters.length ? chIdx : 0;
  const info = index.chapters[i];
  /* A book in one part carries it in its outline as `text`. */
  const part = info.part === 0 && index.text && Array.isArray(index.text.chapters) ? index.text : await load(fetchJson, `books/${slug}/${info.part}`);
  const raw = part && Array.isArray(part.chapters) ? part.chapters[i - part.first] : null;
  if (!raw) return null;
  return { book: index, ch: i, title: info.title, paras: raw.map((p, k) => (typeof p === "string" ? { id: `p${k}`, text: p } : p)) };
}

async function load(fetchJson, name) {
  try {
    const d = await fetchJson(name);
    return d || null;
  } catch {
    return null;
  }
}

const byId = (arr, id) => (Array.isArray(arr) ? arr.find((x) => String(x && x.id) === String(id)) : null) || null;

export async function resolveSrc(src, fetchJson) {
  const s = typeof src === "string" ? parseSrc(src) : src;
  if (!s || !s.kind || typeof fetchJson !== "function") return null;

  switch (s.kind) {
    case "quote": {
      const q = byId(await load(fetchJson, "quotes"), s.id);
      if (!q) return null;
      return { kind: "quote", text: q.text, author: q.author || null };
    }
    case "idiom": {
      const i = byId(await load(fetchJson, "idioms"), s.id);
      if (!i) return null;
      return { kind: "idiom", text: i.text, meaning: i.meaning || null };
    }
    case "poem": {
      const p = byId(await load(fetchJson, "poetry"), s.id);
      if (!p) return null;
      return {
        kind: "poem",
        title: p.title || null,
        author: p.author || null,
        year: p.year || null,
        source: p.source || null,
        lines: String(p.text || "").split("\n"),
      };
    }
    case "parable": {
      const p = byId(await load(fetchJson, "parables"), s.id);
      if (!p) return null;
      return {
        kind: "parable",
        title: p.title || null,
        source: p.source || null,
        moral: p.moral || null,
        moralSource: p.moralSource || null,
        text: p.text || "",
      };
    }
    case "book": {
      /* bk:<slug>            whole book, first page of the first chapter
         bk:<slug>:<ch>:<pg>  0-based, same indices the practice page uses
         bk:<slug>:p:<pid>    one paragraph by its id */
      const rest = s.parts.slice(1);
      let chIdx = 0, page = null, paraId = null;
      if (rest[0] === "p") {
        paraId = rest[1] || null;
      } else {
        if (rest[0] != null) chIdx = Number(rest[0]);
        if (rest[1] != null) page = Number(rest[1]);
      }
      if (!Number.isInteger(chIdx) || chIdx < 0) chIdx = 0;
      const got = await bookChapter(fetchJson, s.id, chIdx);
      if (!got) return null;
      const { book, paras } = got;
      if (!paras.length) return null;

      let slice, where;
      if (paraId) {
        const found = paras.find((p) => p.id === paraId);
        if (!found) return null;
        slice = [found];
        where = `${got.title || `Chapter ${got.ch + 1}`}`;
      } else {
        const pg = Number.isInteger(page) && page >= 0 ? page : 0;
        const starts = pageStarts(paras.map((p) => p.text));
        if (pg >= starts.length) return null;
        slice = paras.slice(starts[pg], pg + 1 < starts.length ? starts[pg + 1] : paras.length);
        if (!slice.length) return null;
        where = `${got.title || `Chapter ${got.ch + 1}`} · page ${pg + 1}`;
      }
      /* A short story is stored as a book (src/_data/stories.js), but
         its card names it a story, and names a part only when the story
         has numbered parts, and a page only past the first. */
      /* A speech the same way (src/_data/speeches.js): its parts are
         "Part 2", the import script's, not the speaker's. */
      if (book.kind === "story" || book.kind === "speech") {
        const part = book.chapters.length > 1 && got.title ? got.title : "";
        const pg = !paraId && Number.isInteger(page) && page > 0 ? `page ${page + 1}` : "";
        return {
          kind: book.kind,
          title: book.title || s.id,
          author: book.author || null,
          year: book.year || null,
          source: [part, pg].filter(Boolean).join(" · ") || null,
          text: slice.map((p) => p.text).join(" "),
        };
      }
      return {
        kind: "book",
        title: book.title || s.id,
        /* "Poetry, by John Keats", from the outline (lib/book-title.js),
           for a card that shows the title without its author. */
        alone: book.alone || null,
        author: book.author || null,
        year: book.year || null,
        source: where,
        text: slice.map((p) => p.text).join(" "),
      };
    }
    case "wikipedia": {
      /* wk:<lang>-<pageId>-<revision>:<chapter>:<page>. The host's loader
         gives the cleaned article for "wikipedia:<lang>:<pageId>:<rev>"
         (the browser asks the site's relay; the build and the preview
         have no such thing and get null, so a card names no article). */
      const m = /^([a-z]{2,3})-([1-9]\d{0,11})-([1-9]\d{0,11})$/.exec(s.id || "");
      if (!m) return null;
      const chIdx = Number(s.parts[1] || 0), pg = Number(s.parts[2] || 0);
      if (!Number.isInteger(chIdx) || chIdx < 0 || !Number.isInteger(pg) || pg < 0) return null;
      const a = await load(fetchJson, `wikipedia:${m[1]}:${m[2]}:${m[3]}`);
      const c = a && Array.isArray(a.chapters) ? a.chapters[chIdx] : null;
      if (!c || !Array.isArray(c.paragraphs) || !c.paragraphs.length) return null;
      const starts = pageStarts(c.paragraphs.map((p) => p.text));
      if (pg >= starts.length) return null;
      const slice = c.paragraphs.slice(starts[pg], pg + 1 < starts.length ? starts[pg + 1] : c.paragraphs.length);
      return {
        kind: "wikipedia",
        title: a.title || null,
        /* An article's pages are its sections, and a long one is typed
           in parts (the owner's request of 8 November 2026). */
        source: `Page ${chIdx + 1}${c.title ? `: ${c.title}` : ""}${starts.length > 1 ? `, part ${pg + 1} of ${starts.length}` : ""}`,
        text: slice.map((p) => p.text).join(" "),
        /* For the credit the page must show with it (wikipedia/credit.js). */
        article: { lang: m[1], id: Number(m[2]), rev: Number(m[3]), key: a.key, title: a.title, modified: a.modified, left: a.left },
      };
    }
    case "song": {
      /* sg:<id>:<chapter>:<page>. The song is in file songShard(id) of
         the songs' files (src/assets/js/songs/data.js, the same rule).
         A verse's lines are typed with one space between them, so the
         text here is the string the practice page typed. */
      const id = String(s.id || "");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80) return null;
      const chIdx = Number(s.parts[1] || 0), pg = Number(s.parts[2] || 0);
      if (!Number.isInteger(chIdx) || chIdx < 0 || !Number.isInteger(pg) || pg < 0) return null;
      const file = await load(fetchJson, `songs/${songShard(id)}`);
      const song = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
      const c = song && Array.isArray(song.chapters) ? song.chapters[chIdx] : null;
      if (!c || !Array.isArray(c.paragraphs) || !c.paragraphs.length) return null;
      const starts = pageStarts(c.paragraphs.map((p) => p.text));
      if (pg >= starts.length) return null;
      const slice = c.paragraphs.slice(starts[pg], pg + 1 < starts.length ? starts[pg + 1] : c.paragraphs.length);
      const where = [song.chapters.length > 1 ? c.title : "", starts.length > 1 ? `page ${pg + 1}` : ""].filter(Boolean).join(" · ");
      return {
        kind: "song",
        title: song.title || id,
        author: song.writer || null,
        year: song.year || null,
        source: where || null,
        text: slice.map((p) => String(p.text).replace(/\n/g, " ")).join(" "),
      };
    }
    case "encyclopedia": {
      /* eb:<id>:<chapter>:<page>, a page of an article of the 1911
         encyclopedia (release 264). The article is in the text file whose
         first id is the last not after it (/data/eb1911/index.json, the
         rule src/assets/js/eb1911/data.js keeps, shardOf). */
      const id = String(s.id || "");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80) return null;
      const chIdx = Number(s.parts[1] || 0), pg = Number(s.parts[2] || 0);
      if (!Number.isInteger(chIdx) || chIdx < 0 || !Number.isInteger(pg) || pg < 0) return null;
      const index = await load(fetchJson, "eb1911/index");
      const firsts = index && Array.isArray(index.s) ? index.s : null;
      if (!firsts || !firsts.length) return null;
      let k = 0;
      for (let i = 0; i < firsts.length; i++) if (firsts[i] <= id) k = i;
      const file = await load(fetchJson, `eb1911/a/${k}`);
      const a = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
      const c = a && Array.isArray(a.c) ? a.c[chIdx] : null;
      if (!c || !Array.isArray(c[1]) || !c[1].length) return null;
      const starts = pageStarts(c[1]);
      if (pg >= starts.length) return null;
      const slice = c[1].slice(starts[pg], pg + 1 < starts.length ? starts[pg + 1] : c[1].length);
      const where = [a.c.length > 1 ? c[0] : "", starts.length > 1 ? `page ${pg + 1}` : ""].filter(Boolean).join(" · ");
      return {
        kind: "encyclopedia",
        title: a.t || id,
        author: a.by || null,
        year: 1911,
        source: where || null,
        text: slice.map((p) => String(p).replace(/\n/g, " ")).join(" "),
      };
    }
    case "selftalk":
    case "fact": {
      /* st:<id>, ft:<id>. One paragraph, from its kind's files. */
      const id = String(s.id || "");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80 || s.parts.length !== 1) return null;
      const file = await load(fetchJson, `${SHORT_FILES[s.kind][0]}/${shortShard(s.kind, id)}`);
      const r = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
      if (!r || typeof r.text !== "string") return null;
      if (s.kind === "fact") return { kind: "fact", title: "A fact", source: r.source ? r.source.publisher : null, text: r.text };
      return { kind: "selftalk", title: r.work || null, author: r.writer || null, year: r.year || null, text: r.text };
    }
    case "correspondence":
    case "myth": {
      /* lt:<id>, my:<id>. A letter or a myth, whole, from its kind's files. */
      const id = String(s.id || "");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 90 || s.parts.length !== 1) return null;
      const file = await load(fetchJson, `${PD_FILES[s.kind][0]}/${pdShard(s.kind, id)}`);
      const r = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
      if (!r || !Array.isArray(r.paras) || !r.paras.length) return null;
      if (s.kind === "myth") return { kind: "myth", title: r.title, author: "Thomas Bulfinch", year: null, text: r.paras.join(" ") };
      return { kind: "correspondence", title: `To ${r.recipient}`, author: r.writer, year: r.dateText || null, text: r.paras.join(" ") };
    }
    case "rhyme":
    case "twister": {
      /* rh:<id>:<chapter>:<page> or tw:<id>:<chapter>:<page>, as a song's
         (above), from its kind's files. A riddle's answer is not shown. */
      const id = String(s.id || "");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80) return null;
      const chIdx = Number(s.parts[1] || 0), pg = Number(s.parts[2] || 0);
      if (!Number.isInteger(chIdx) || chIdx < 0 || !Number.isInteger(pg) || pg < 0) return null;
      const set = RHYME_SETS[s.kind];
      const file = await load(fetchJson, `${set.dir}/${rhymeShard(id, set.shards)}`);
      const item = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
      const c = item && Array.isArray(item.chapters) ? item.chapters[chIdx] : null;
      if (!c || !Array.isArray(c.paragraphs) || !c.paragraphs.length) return null;
      const starts = pageStarts(c.paragraphs.map((p) => p.text));
      if (pg >= starts.length) return null;
      const slice = c.paragraphs.slice(starts[pg], pg + 1 < starts.length ? starts[pg + 1] : c.paragraphs.length);
      return {
        kind: s.kind,
        title: item.title || id,
        author: item.writer || null,
        year: item.year || null,
        source: starts.length > 1 ? `page ${pg + 1}` : null,
        text: slice.map((p) => String(p.text).replace(/\n/g, " ")).join(" "),
      };
    }
    case "recipe": {
      /* rc:<id>, a recipe (release 263): its chapter is the number its
         id begins with ("31-quick-cake"); its ingredients are the card's
         lines, as a poem's are. */
      const id = String(s.id || "");
      const m = /^(\d{1,2})-[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(id);
      if (!m || id.length > 80 || s.parts.length !== 1) return null;
      const file = await load(fetchJson, `recipes/${Number(m[1])}`);
      const r = file && Array.isArray(file.recipes) ? byId(file.recipes, id) : null;
      if (!r || !Array.isArray(r.ingredients)) return null;
      return { kind: "recipe", title: r.title || id, author: file.by || null, source: file.title || null, lines: r.ingredients.map(String) };
    }
    case "lesson": {
      const l = byId(await load(fetchJson, "lessons"), s.id);
      if (!l) return null;
      /* `text` is the lesson's literal content and 475 of the 500
         lessons have one -- that is what you would be typing, so it is
         what the card shows. The 20 foundation lessons have `keys`
         instead (their stream is generated from that set), the four
         pair lessons (16-19, since release 247) have `pairs`, and
         lessons 20-24 have none of these: adaptive review and the
         picker-driven speed builders. Those get the title-only layout.

         The first version of this read `l.bestFor`, a field the
         lessons.js header comment documents but which NO lesson
         actually has, so 480 of 500 lesson cards came out with an
         empty panel. Verifier round 1 caught it. */
      const body = l.text || (l.keys ? `Keys: ${l.keys}` : Array.isArray(l.pairs) && l.pairs.length ? `Pairs: ${l.pairs.join(", ")}` : "");
      return {
        kind: "lesson",
        /* The lesson's number in the course (l.n, set in lessons.js
           from engine/course.js), the one the lessons page prints. */
        title: l.title || `Lesson ${l.n || l.id}`,
        source: `Lesson ${l.n || l.id}`,
        text: body,
      };
    }
    case "challenge": {
      const all = await load(fetchJson, "challenges");
      let c = byId(all, s.id);
      /* An old id names the challenge it became (engine/catalog.js). */
      if (c && c.alias) c = byId(all, c.alias);
      /* A ladder ("sp-60"): the challenges card (scripts/lib/og-cards.mjs) names the
         ladder and its first tier's goal. */
      if (!c) {
        const tiers = (all || []).filter((x) => x && x.ladder === s.id);
        if (!tiers.length) return null;
        const t = tiers[0];
        const line = tiers.length > 1 ? `${tiers.length} tiers, from ${t.goal.wpm} wpm at ${t.goal.acc}%` : `Target ${t.goal.wpm} wpm at ${t.goal.acc}%`;
        return { kind: "challenge", title: t.ladderName || t.id, source: line, text: tiers.length > 1 ? String(t.blurb || "").replace(`${t.goal.wpm} wpm`, "the tier's speed") : t.blurb || "" };
      }
      const goal = c.goal ? `Target ${c.goal.wpm} wpm at ${c.goal.acc}%` : null;
      return { kind: "challenge", title: c.name || c.id, source: goal, text: c.blurb || "" };
    }
    case "drill": {
      const d = byId(await load(fetchJson, "drills"), s.id);
      if (!d) return null;
      return {
        kind: "drill",
        title: d.name || d.id,
        source: d.keys ? `Keys: ${d.keys}` : null,
        /* Most drills have no description (the quiet pass of December 7 dropped the ones
           that repeated the name and keys), so the card shows the first of
           the drill's own words: a true taste of what is typed, and never
           an empty card. */
        text: d.desc || (Array.isArray(d.words) ? d.words.slice(0, 12).join(" ") : ""),
      };
    }
    default:
      return null;
  }
}

export default resolveSrc;
