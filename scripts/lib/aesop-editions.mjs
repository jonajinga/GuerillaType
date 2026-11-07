/* The Aesop editions the parables come from, read the same way by the
   script that writes src/data/parables.json (scripts/import-aesop-parables.mjs)
   and by the gate that checks it (scripts/check-parables.mjs).

   The V. S. Vernon Jones translation (1912) is in the repo already, as
   Project Gutenberg ebook 11339: src/content/books/aesops-fables.txt.
   parseVernonJones reads every fable out of it whole. The parables used
   to come from the library's chapter split of that book instead, which
   is built for reading a book page by page: it missed every heading of
   one or two words ("THE LAMP", "THE OLD LION"), so nineteen fables ran
   on inside the fable before them, with their heading in capitals in
   the middle of the text and, now and then, their moral taken for the
   other fable's.

   No imports: plain functions over a string. */

/* Plain ASCII for the typing surface, as every parable already was.
   Each rule is a print convention, not a change of wording:
     - _word_ is the transcriber's mark for italics;
     - Æ and æ are a ligature of two letters, so "Æsop" is "Aesop" and
       "ÆSOP" is "AESOP";
     - curly quotes become straight ones, as on a keyboard;
     - an em dash becomes the two hyphens the 1912 text already uses
       for one;
     - line wrapping and runs of spaces become one space. */
export function typeable(s) {
  return String(s || "")
    .replace(/^\uFEFF/, "")
    .replace(/_/g, "")
    .replace(/\u00C6(?=[a-z])/g, "Ae").replace(/\u00C6/g, "AE").replace(/\u00E6/g, "ae")
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, "\"")
    .replace(/\u2014/g, "--")
    .replace(/\s+/g, " ")
    .trim();
}

/* A heading as the 1912 text sets it ("THE ASS, THE FOX, AND THE LION")
   in the title case the parables use ("The Ass, the Fox, and the Lion").
   The small words stay small except at the start; a hyphenated word is
   capitalized on both sides ("The Bee-Keeper"). */
const SMALL = new Set(["a", "an", "the", "and", "by", "with", "of", "in", "on", "to", "at", "for"]);
export function titleCase(heading) {
  return String(heading).toLowerCase().split(" ").map((w, i) => {
    if (i > 0 && SMALL.has(w.replace(/[^a-z]/g, ""))) return w;
    return w.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("-");
  }).join(" ");
}

/* The id a fable gets from its title: p-aesop-<slug>, the slug without
   a leading "the". The same rule the first import used, so the ids of
   the fables already published do not move. */
export function aesopId(title) {
  return "p-aesop-" + String(title).toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim().replace(/\s+/g, "-")
    .replace(/^the-/, "")
    .slice(0, 60);
}

/* Each edition, as a parable names it: `source` is the book's title
   (shown in italics), `credit` who made the English, `year` when, and
   `rights` its standing, which is the evidence the fable may be
   published. The rights are kept in the data and stated on /license/;
   a source line on the site never carries them (the owner, November 7,
   2026: "rights only on /license/"). */
export const VERNON_JONES = "Aesop's Fables";
export const TOWNSEND = "Three Hundred Aesop's Fables";
export const JACOBS = "The Fables of Aesop";
export const JAMES = "Aesop's Fables: A New Version";
export const FOR_CHILDREN = "The Aesop for Children";
export const EDITIONS = {
  [VERNON_JONES]: { credit: "translated by V. S. Vernon Jones", year: 1912, rights: "public domain" },
  [TOWNSEND]: { credit: "translated by George Fyler Townsend", year: 1867, rights: "public domain" },
  [JACOBS]: { credit: "told anew by Joseph Jacobs", year: 1894, rights: "public domain" },
  [JAMES]: { credit: "translated by Thomas James", year: 1848, rights: "public domain" },
  [FOR_CHILDREN]: { credit: "illustrated by Milo Winter", year: 1919, rights: "public domain" },
};

/* The reference that finds a Vernon Jones fable in its ebook. The
   ebook does not number its fables, so the heading is the reference. */
export const vernonJonesRef = (title) => `Project Gutenberg ebook 11339, "${title}"`;

/* Fables of the 1912 book left out on purpose, by heading, each with
   the reason. Leaving one out is an editorial choice for the owner;
   the word filter never edits a fable, so a fable is either here whole
   or not here. */
export const HELD_BACK = {
  "THE BLACKAMOOR": "Its title is a dated word for a Black man, and the fable's joke is that a black skin cannot be scrubbed clean. Until 2 November 2026 it ran on unseen inside The Lion, the Bear, and the Fox; giving it a page and a link-preview card of its own is the owner's call.",
};

/* The eleven parables that are not from the Vernon Jones translation:
   the famous fables the site opened with, each in the edition its old
   text came closest to, now whole and word for word. Their old texts
   had been cut short (the Hare and the Tortoise stopped before the
   race), had lost their quotation marks and capitals, and here and
   there had been reworded. Each is copied here from its edition,
   through typeable() above, so the gate can hold the published text to
   it. Two changes go beyond typeable(), both print conventions: the
   opening words Townsend's printer set in small capitals ("A HARE one
   day") are in ordinary case, and the quotation mark Project
   Gutenberg's copy of Jacobs dropped before "we have got plenty" is
   restored, as the printed book has it (Macmillan's 1912 printing,
   scanned by the Internet Archive). notes/parables-sources.md has the
   full list. */
export const OTHER_EDITIONS = {
  "p-aesop-tortoise": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Hare and the Tortoise\"",
    text: "A Hare one day ridiculed the short feet and slow pace of the Tortoise, who replied, laughing: \"Though you be swift as the wind, I will beat you in a race.\" The Hare, believing her assertion to be simply impossible, assented to the proposal; and they agreed that the Fox should choose the course and fix the goal. On the day appointed for the race the two started together. The Tortoise never for a moment stopped, but went on with a slow but steady pace straight to the end of the course. The Hare, lying down by the wayside, fell fast asleep. At last waking up, and moving as fast as he could, he saw the Tortoise had reached the goal, and was comfortably dozing after her fatigue.",
    moral: "Slow but steady wins the race.",
  },
  "p-aesop-fox-grapes": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Fox and the Grapes\"",
    text: "A famished Fox saw some clusters of ripe black grapes hanging from a trellised vine. She resorted to all her tricks to get at them, but wearied herself in vain, for she could not reach them. At last she turned away, hiding her disappointment and saying: \"The Grapes are sour, and not ripe as I thought.\"",
    moral: null,
  },
  "p-aesop-ant-grasshopper": {
    source: JACOBS,
    sourceRef: "Project Gutenberg ebook 28, \"The Ant and the Grasshopper\"",
    text: "In a field one summer's day a Grasshopper was hopping about, chirping and singing to its heart's content. An Ant passed by, bearing along with great toil an ear of corn he was taking to the nest. \"Why not come and chat with me,\" said the Grasshopper, \"instead of toiling and moiling in that way?\" \"I am helping to lay up food for the winter,\" said the Ant, \"and recommend you to do the same.\" \"Why bother about winter?\" said the Grasshopper; \"we have got plenty of food at present.\" But the Ant went on its way and continued its toil. When the winter came the Grasshopper had no food and found itself dying of hunger, while it saw the ants distributing every day corn and grain from the stores they had collected in the summer. Then the Grasshopper knew:",
    moral: "It is best to prepare for the days of necessity.",
  },
  "p-aesop-lion-mouse": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Lion and the Mouse\"",
    text: "A Lion was awakened from sleep by a Mouse running over his face. Rising up angrily, he caught him and was about to kill him, when the Mouse piteously entreated, saying: \"If you would only spare my life, I would be sure to repay your kindness.\" The Lion laughed and let him go. It happened shortly after this that the Lion was caught by some hunters, who bound him by strong ropes to the ground. The Mouse, recognizing his roar, came and gnawed the rope with his teeth, and set him free, exclaiming: \"You ridiculed the idea of my ever being able to help you, not expecting to receive from me any repayment of your favour; now you know that it is possible for even a Mouse to confer benefits on a Lion.\"",
    moral: null,
  },
  "p-aesop-crow-pitcher": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Crow and the Pitcher\"",
    text: "A Crow perishing with thirst saw a pitcher, and hoping to find water, flew to it with delight. When he reached it, he discovered to his grief that it contained so little water that he could not possibly get at it. He tried everything he could think of to reach the water, but all his efforts were in vain. At last he collected as many stones as he could carry and dropped them one by one with his beak into the pitcher, until he brought the water within his reach and thus saved his life.",
    moral: "Necessity is the mother of invention.",
  },
  /* Not in Project Gutenberg. Read from three London printings scanned
     by the Internet Archive (John Murray, 1882, 1898 and 1911), which
     agree word for word. */
  "p-aesop-boy-wolf": {
    source: JAMES,
    sourceRef: "John Murray, London, 1882 printing, Fable 43, \"The Shepherd-Boy and the Wolf\" (Internet Archive aesopsfablesnewv00rcla)",
    text: "A Shepherd-boy, who tended his flock not far from a village, used to amuse himself at times in crying out \"Wolf! Wolf!\" Twice or thrice his trick succeeded. The whole village came running out to his assistance; when all the return they got was to be laughed at for their pains. At last, one day the Wolf came indeed. The Boy cried out in earnest. But his neighbours, supposing him to be at his old sport, paid no heed to his cries, and the Wolf devoured the sheep. So the Boy learned, when it was too late, that liars are not believed even when they tell the truth.",
    moral: null,
  },
  "p-aesop-north-wind-sun": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The North Wind and the Sun\"",
    text: "The North Wind and the Sun disputed as to which was the most powerful, and agreed that he should be declared the victor who could first strip a wayfaring man of his clothes. The North Wind first tried his power and blew with all his might, but the keener his blasts, the closer the Traveler wrapped his cloak around him, until at last, resigning all hope of victory, the Wind called upon the Sun to see what he could do. The Sun suddenly shone out with all his warmth. The Traveler no sooner felt his genial rays than he took off one garment after another, and at last, fairly overcome with heat, undressed and bathed in a stream that lay in his path.",
    moral: "Persuasion is better than Force.",
  },
  "p-aesop-milkmaid-pail": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Milk-Woman and Her Pail\"",
    text: "A farmer's daughter was carrying her Pail of milk from the field to the farmhouse, when she fell a-musing. \"The money for which this milk will be sold, will buy at least three hundred eggs. The eggs, allowing for all mishaps, will produce two hundred and fifty chickens. The chickens will become ready for the market when poultry will fetch the highest price, so that by the end of the year I shall have money enough from my share to buy a new gown. In this dress I will go to the Christmas parties, where all the young fellows will propose to me, but I will toss my head and refuse them every one.\" At this moment she tossed her head in unison with her thoughts, when down fell the milk pail to the ground, and all her imaginary schemes perished in a moment.",
    moral: null,
  },
  "p-aesop-fox-crow": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Fox and the Crow\"",
    text: "A Crow having stolen a bit of meat, perched in a tree and held it in her beak. A Fox, seeing this, longed to possess the meat himself, and by a wily stratagem succeeded. \"How handsome is the Crow,\" he exclaimed, \"in the beauty of her shape and in the fairness of her complexion! Oh, if her voice were only equal to her beauty, she would deservedly be considered the Queen of Birds!\" This he said deceitfully; but the Crow, anxious to refute the reflection cast upon her voice, set up a loud caw and dropped the flesh. The Fox quickly picked it up, and thus addressed the Crow: \"My good Crow, your voice is right enough, but your wit is wanting.\"",
    moral: null,
  },
  "p-aesop-dog-shadow": {
    source: TOWNSEND,
    sourceRef: "Project Gutenberg ebook 21, \"The Dog and the Shadow\"",
    text: "A Dog, crossing a bridge over a stream with a piece of flesh in his mouth, saw his own shadow in the water and took it for that of another Dog, with a piece of meat double his own in size. He immediately let go of his own, and fiercely attacked the other Dog to get his larger piece from him. He thus lost both: that which he grasped at in the water, because it was a shadow; and his own, because the stream swept it away.",
    moral: null,
  },
  "p-aesop-frogs-ox": {
    source: FOR_CHILDREN,
    sourceRef: "Project Gutenberg ebook 19994, \"The Frogs and the Ox\"",
    text: "An Ox came down to a reedy pool to drink. As he splashed heavily into the water, he crushed a young Frog into the mud. The old Frog soon missed the little one and asked his brothers and sisters what had become of him. \"A great big monster,\" said one of them, \"stepped on little brother with one of his huge feet!\" \"Big, was he!\" said the old Frog, puffing herself up. \"Was he as big as this?\" \"Oh, much bigger!\" they cried. The Frog puffed up still more. \"He could not have been bigger than this,\" she said. But the little Frogs all declared that the monster was much, much bigger and the old Frog kept puffing herself out more and more until, all at once, she burst.",
    moral: "Do not attempt the impossible.",
  },
};

/* Every fable in Project Gutenberg ebook 11339, in the book's order:
   [{ heading, title, body, moral }]. A fable there is a heading in
   capitals, then one paragraph of story, then, for most, a moral set
   on its own line and indented. Illustration notes are skipped. The
   fables run from the second "THE FOX AND THE GRAPES" (the first is in
   the contents) to the list of illustrations at the end. Throws when
   the book is not laid out that way, rather than returning half of it. */
export function parseVernonJones(raw) {
  const lines = String(raw).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  let start = -1, end = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start < 0 && lines[i] === "THE FOX AND THE GRAPES" && /^A hungry Fox/.test(lines[i + 3] || "")) start = i;
    else if (start >= 0 && lines[i] === "ILLUSTRATIONS") { end = i; break; }
  }
  if (start < 0 || end < 0) throw new Error("parseVernonJones: the fables were not found where ebook 11339 has them");

  const blocks = [];
  let cur = [];
  for (const l of lines.slice(start, end)) {
    if (l.trim() === "") { if (cur.length) blocks.push(cur); cur = []; }
    else cur.push(l);
  }
  if (cur.length) blocks.push(cur);

  const isHeading = (b) => b.length === 1 && /^[A-Z][A-Z0-9 ,'.-]+$/.test(b[0]);
  const fables = [];
  let f = null;
  for (const b of blocks) {
    if (/^\[Illustration/.test(b[0].trim())) continue;
    if (isHeading(b)) {
      f = { heading: b[0], title: titleCase(b[0]), story: [], moral: [] };
      fables.push(f);
      continue;
    }
    if (!f) throw new Error("parseVernonJones: text before the first heading");
    const indented = b.every((l) => /^ {2,}/.test(l));
    (indented ? f.moral : f.story).push(b.map((l) => l.trim()).join(" "));
  }
  for (const x of fables) {
    if (x.story.length !== 1 || x.moral.length > 1) throw new Error(`parseVernonJones: "${x.heading}" is not one story and at most one moral`);
  }
  return fables.map((x) => ({
    heading: x.heading,
    title: x.title,
    body: typeable(x.story[0]),
    moral: x.moral.length ? typeable(x.moral[0]) : null,
  }));
}
