/* Every link-preview card the build draws, in one list, so the
   generator (scripts/gen-og-images.mjs) and the gates that count the
   cards (check-og-images, check-standard-ebooks) read the same thing.

   Since release 218 (the owner, 29 November 2026: "I don't think we need
   3k+ preview images") there is no card for each item. There are:

     og/<kind>.png   one card for each kind of text, drawn as that kind's
                     card from one well-known item: the quotes, songs,
                     self-talk, facts, rhymes and tongue twisters, as
                     before, and now the books, short stories, idioms,
                     parables, poems, lessons and challenges. Every
                     book's page names the books card, every story's the
                     stories card. Not the cover: the covers are AVIF,
                     which X, LinkedIn and others do not read.
     og/run/<mode>.png  one result card for each mode a shared run can
                     come from (lib/og/labels.js MODES), naming the mode
                     and no number: a card is drawn before anyone shares,
                     so it cannot know the speed. The link's own words
                     (functions/r/index.js) carry the speed, the accuracy
                     and the word list.
     og/run.png      the result card for a run with no mode, and where an
                     old card address (/og/result/<n>.png) leads
                     (src/_redirects).

   Each entry: { out, t, src | mode, data }. `t` is "content" (a text's
   card, `src` as lib/og/resolve.js reads it) or "mode" (a result card);
   `data` is the file or folder whose change makes the card stale. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { MODES } from "../../lib/og/labels.js";

/* The item each kind's card is drawn from, and the page that shows it. */
export const KIND_CARDS = [
  { out: "og/quotes.png", src: "q:q-thousand-miles", data: "src/data/quotes.json" },
  { out: "og/songs.png", src: "sg:auld-lang-syne:0:0", data: "src/data/songs" },
  { out: "og/encyclopedia.png", src: "eb:alphabet:0:0", data: "src/data/eb1911" },
  { out: "og/self-talk.png", src: "st:marcus-37", data: "src/data/self-talk" },
  { out: "og/facts.png", src: "ft:space-21", data: "src/data/facts" },
  { out: "og/rhymes.png", src: "rh:the-owl-and-the-pussy-cat:0:0", data: "src/data/rhymes" },
  { out: "og/tongue-twisters.png", src: "tw:peter-piper:0:0", data: "src/data/twisters" },
  { out: "og/books.png", src: "bk:pride-and-prejudice", data: "src/data/books/pride-and-prejudice.json" },
  { out: "og/stories.png", src: "bk:the-gift-of-the-magi", data: "src/data/stories/the-gift-of-the-magi.json" },
  { out: "og/idioms.png", src: "id:id-leg", data: "src/data/idioms.json" },
  { out: "og/parables.png", src: "pa:p-aesop-tortoise", data: "src/data/parables.json" },
  { out: "og/poems.png", src: "po:p-dickinson-hope-is-thing-with-feathers", data: "src/data/poetry.json" },
  { out: "og/lessons.png", src: "ls:1", data: "src/_data/lessons.js" },
  { out: "og/challenges.png", src: "ch:sp-15", data: "src/_data/challenges.js" },
  /* Correspondence and Myths (release 262). */
  { out: "og/correspondence.png", src: "lt:lincoln-to-bixby-1864-11-21", data: "src/data/correspondence" },
  { out: "og/myths.png", src: "my:cupid-and-psyche-1", data: "src/data/myths" },
  /* The recipes (release 263): a cake everyone knows the shape of. */
  { out: "og/recipes.png", src: "rc:31-quick-cake", data: "src/data/recipes" },
];

/* The kinds whose items once had a card each, at og/<dir>/<id>.png, and
   the kind card each old address now leads to (src/_redirects). */
export const RETIRED_DIRS = {
  book: "og/books.png", story: "og/stories.png", idiom: "og/idioms.png", parable: "og/parables.png",
  poem: "og/poems.png", lesson: "og/lessons.png", challenge: "og/challenges.png",
};

export const RUN_CARD = "og/run.png";
export const MODE_IDS = Object.keys(MODES);

export function cardList(root) {
  const list = KIND_CARDS.filter((c) => existsSync(join(root, c.data))).map((c) => ({ t: "content", ...c }));
  for (const mode of MODE_IDS) list.push({ t: "mode", mode, out: `og/run/${mode}.png`, data: "lib/og/labels.js" });
  list.push({ t: "mode", mode: "", out: RUN_CARD, data: "lib/og/labels.js" });
  return list;
}

/* For the gates: the list's file names. */
export function cardFiles(root) {
  return cardList(root).map((c) => c.out);
}
