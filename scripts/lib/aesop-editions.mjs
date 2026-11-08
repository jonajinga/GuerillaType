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
/* Lends morals only; no parable's text comes from it. Project Gutenberg
   ebook 18732 names no translator, so the publisher stands in his place. */
export const LOVELL = "Aesop's Fables: A New Revised Version from Original Sources";
/* Three more that lend morals only (the owner, 8 November 2026: a moral
   only when an edition prints one). Sir Roger L'Estrange's of 1692 is
   read from its scan at the Internet Archive (fablesofsopoth00lest), its
   spelling and capitals as printed but for the long s; the Croxall
   edition with morals by George Fyler Townsend, from its 1869 second
   edition's scan (the_fables_of_aesop_1869-geo_fyler_townsend); Henry
   Thomas Riley's prose Phaedrus, with the fables of unknown authors he
   printed after it, from Project Gutenberg ebook 25512 (George Bell and
   Sons, 1887). */
export const L_ESTRANGE = "Fables of Aesop and Other Eminent Mythologists";
export const CROXALL = "The Fables of Aesop, with New Applications, Morals, etc.";
export const PHAEDRUS = "The Fables of Phaedrus";
export const EDITIONS = {
  [VERNON_JONES]: { credit: "translated by V. S. Vernon Jones", year: 1912, rights: "public domain" },
  [TOWNSEND]: { credit: "translated by George Fyler Townsend", year: 1867, rights: "public domain" },
  [JACOBS]: { credit: "told anew by Joseph Jacobs", year: 1894, rights: "public domain" },
  [JAMES]: { credit: "translated by Thomas James", year: 1848, rights: "public domain" },
  [FOR_CHILDREN]: { credit: "illustrated by Milo Winter", year: 1919, rights: "public domain" },
  [LOVELL]: { credit: "published by Frank F. Lovell and Company", year: 1884, rights: "public domain" },
  [L_ESTRANGE]: { credit: "by Sir Roger L'Estrange", year: 1692, rights: "public domain" },
  [CROXALL]: { credit: "translated by Samuel Croxall, morals by George Fyler Townsend", year: 1869, rights: "public domain" },
  [PHAEDRUS]: { credit: "translated by Henry Thomas Riley", year: 1887, rights: "public domain" },
};

/* The edition each Project Gutenberg ebook number stands for, so the
   gate can hold every reference to the edition it is given for. */
export const GUTENBERG = { 11339: VERNON_JONES, 21: TOWNSEND, 28: JACOBS, 19994: FOR_CHILDREN, 18732: LOVELL, 25512: PHAEDRUS };

/* The reference that finds a moral in an edition read from its scan, by
   edition: the printing, the fable, and the scan. The gate holds every
   such reference to this shape. */
export const SCAN_REFS = {
  [JAMES]: /^John Murray, London, 1882 printing, Fable \d+, ".+" \(Internet Archive aesopsfablesnewv00rcla\)$/,
  [L_ESTRANGE]: /^R\. Sare, London, 1692, Fable \d+, ".+", page \d+ \(Internet Archive fablesofsopoth00lest\)$/,
  [CROXALL]: /^Frederick Warne, London, 1869 second edition, ".+", page \d+ \(Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend\)$/,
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

/* A moral only where an edition prints one (the owner, 8 November
   2026: "Only when an edition prints one, but try to find the ones
   missing somewhere"). Until then 77 fables had a lesson written for the
   site; those are gone.

   A fable keeps the moral its own edition sets on its own line, and
   nothing is added to it. One whose edition sets none takes the moral
   another public-domain edition prints for the same fable, matched by
   its story, not only its title: BORROWED_MORALS, word for word through
   typeable(), with that edition as `moralSource` and where to check it
   as `moralRef`. The edition is the one whose telling is closest to
   ours, among Townsend (ebook 21), The Aesop for Children (19994),
   Jacobs (28), Lovell (18732), Thomas James (the John Murray printing,
   read from the scans), and, since 8 November, L'Estrange (1692),
   Croxall's with Townsend's morals (1869) and Riley's Phaedrus (25512).
   A fable no edition gives a moral has none, and shows none.
   notes/fable-morals.md lists where each was found and which have none.
   The page names the edition of a moral that is not the text's own
   (engine/moral-credit.js). */
export const BORROWED_MORALS = {
  "p-aesop-fox-grapes": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Fox and the Grapes\"", moral: "Revile not things beyond your reach." },
  "p-aesop-lion-mouse": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Lion and the Mouse\"", moral: "No one is too weak to do good." },
  "p-aesop-boy-wolf": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Shepherd's Boy and the Wolf\"", moral: "There is no believing a liar, even when he speaks the truth." },
  "p-aesop-milkmaid-pail": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Milkmaid and her Pot of Milk\"", moral: "Count not your chickens before they are hatched." },
  "p-aesop-fox-crow": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Fox and the Crow\"", moral: "He who listens to flattery is not wise, for it has no good purpose." },
  "p-aesop-dog-shadow": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Dog and the Shadow\"", moral: "It is not wise to be too greedy." },
  "p-aesop-charcoal-burner-and-the-fuller": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Charcoal-Burner and the Fuller\"", moral: "Like will draw like." },
  "p-aesop-mice-in-council": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Mice in Council\"", moral: "Let those who propose be willing to perform." },
  "p-aesop-horse-and-the-groom": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Horse and the Groom\"", moral: "If you wish to do a service, do it right." },
  "p-aesop-wolf-and-the-lamb": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and the Lamb\"", moral: "The unjust will not listen to the reasoning of the innocent." },
  "p-aesop-peacock-and-the-crane": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Peacock and the Crane\"", moral: "Fine feathers don't make fine birds." },
  "p-aesop-old-woman-and-the-doctor": { moralSource: JAMES, moralRef: "John Murray, London, 1882 printing, Fable 69, \"The Old Woman and the Physician\" (Internet Archive aesopsfablesnewv00rcla)", moral: "He who plays a trick must be prepared to take a joke." },
  "p-aesop-boys-and-the-frogs": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Boys and the Frogs\"", moral: "What we do in sport often makes great trouble for others." },
  "p-aesop-mistress-and-her-servants": { moralSource: JAMES, moralRef: "John Murray, London, 1882 printing, Fable 140, \"The Old Woman and Her Maids\" (Internet Archive aesopsfablesnewv00rcla)", moral: "Too much cunning overreaches itself." },
  "p-aesop-hares-and-the-frogs": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Hares and the Frogs\"", moral: "However unfortunate we may think we are there is always someone worse off than ourselves." },
  "p-aesop-fox-and-the-stork": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Fox and the Stork\"", moral: "Do not play tricks on your neighbors unless you can stand the same treatment yourself." },
  "p-aesop-wolf-in-sheeps-clothing": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Wolf in Sheep's Clothing\"", moral: "Harm seek, harm find." },
  "p-aesop-stag-in-the-ox-stall": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Hart in the Ox-Stall\"", moral: "Nothing escapes the master's eye." },
  "p-aesop-ass-and-the-lap-dog": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Ass and the Lap Dog\"", moral: "Do not try to gain favor by acting in a way that is contrary to your own nature and character." },
  "p-aesop-dog-the-cock-and-the-fox": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Dog, Cock and Fox\"", moral: "Those who try to entrap others are often caught by their own schemes." },
  "p-aesop-slave-and-the-lion": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"Androcles\"", moral: "Gratitude is the sign of noble souls." },
  "p-aesop-oak-and-the-reeds": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Oak and the Reeds\"", moral: "Stoop to conquer." },
  "p-aesop-fisherman-and-the-sprat": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Fisherman and the Little Fish\"", moral: "A small gain is worth more than a large promise." },
  "p-aesop-ass-and-his-shadow": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Ass and His Shadow\"", moral: "In quarreling about the shadow we often lose the substance." },
  "p-aesop-farmer-and-his-sons": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Farmer and His Sons\"", moral: "Industry is itself a treasure." },
  "p-aesop-monkey-as-king": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Fox and the Monkey\"", moral: "The true leader proves himself by his qualities." },
  "p-aesop-thieves-and-the-cock": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Thieves and the Cock\"", moral: "The safeguards of virtue are hateful to those with evil intentions." },
  "p-aesop-jupiter-and-the-monkey": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"Jupiter and the Monkey\"", moral: "Mother love is blind." },
  "p-aesop-ass-in-the-lions-skin": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Ass in the Lion's Skin\"", moral: "A fool may deceive by his dress and appearance, but his words will soon show what he really is." },
  "p-aesop-she-goats-and-their-beards": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The She-Goats and Their Beards\"", moral: "It matters little if those who are inferior to us in merit should be like us in outside appearances." },
  "p-aesop-old-lion": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Sick Lion\"", moral: "He is wise who is warned by the misfortunes of others." },
  "p-aesop-mouse-the-frog-and-the-hawk": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Mouse, the Frog, and the Hawk\"", moral: "Harm hatch, harm catch." },
  "p-aesop-boy-and-the-nettles": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Boy and the Nettles\"", moral: "Whatever you do, do with all your might." },
  "p-aesop-dog-in-the-manger": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Dog in the Manger\"", moral: "Do not grudge others what you cannot enjoy yourself." },
  "p-aesop-frogs-asking-for-a-king": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Frogs Desiring a King\"", moral: "Better no rule than cruel rule." },
  "p-aesop-lion-and-the-boar": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Lion and the Boar\"", moral: "Those who strive are often watched by others who will take advantage of their defeat to benefit themselves." },
  "p-aesop-tortoise-and-the-eagle": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Tortoise and the Eagle\"", moral: "If men had all they wished, they would be often ruined." },
  "p-aesop-kid-on-the-housetop": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Kid and the Wolf\"", moral: "Do not say anything at any time that you would not say at all times." },
  "p-aesop-fox-without-a-tail": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Fox Without a Tail\"", moral: "Do not listen to the advice of him who seeks to lower you to his own level." },
  "p-aesop-vain-jackdaw": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Vain Jackdaw\"", moral: "Hope not to succeed in borrowed plumes." },
  "p-aesop-traveller-and-his-dog": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Traveler and His Dog\"", moral: "The loiterer often blames delay on his more active friend." },
  "p-aesop-wild-boar-and-the-fox": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Wild Boar and the Fox\"", moral: "To be well prepared for war is the best guarantee of peace." },
  "p-aesop-mercury-and-the-sculptor": { moralSource: JAMES, moralRef: "John Murray, London, 1882 printing, Fable 199, \"Mercury and the Sculptor\" (Internet Archive aesopsfablesnewv00rcla)", moral: "They who are over anxious to know how the world values them, will seldom be set down at their own price." },
  "p-aesop-fawn-and-his-mother": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Fawn and His Mother\"", moral: "No arguments will give courage to the coward." },
  "p-aesop-fox-and-the-lion": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Fox and the Lion\"", moral: "Acquaintance softens prejudices." },
  "p-aesop-peacock-and-juno": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Peacock and Juno\"", moral: "\"Be content with your lot; one cannot be first in everything.\"" },
  "p-aesop-ass-and-the-old-peasant": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Ass and the Old Shepherd\"", moral: "In a change of government the poor change nothing beyond the name of their master." },
  "p-aesop-ox-and-the-frog": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Frogs and the Ox\"", moral: "Do not attempt the impossible." },
  "p-aesop-pomegranate-the-apple-tree-and-the-bramble": { moralSource: JAMES, moralRef: "John Murray, London, 1882 printing, Fable 45, \"The Pomegranate, the Apple, and the Bramble\" (Internet Archive aesopsfablesnewv00rcla)", moral: "The most insignificant are generally the most presuming." },
  "p-aesop-lion-the-bear-and-the-fox": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Lion, the Bear, and the Fox\"", moral: "It sometimes happens that one man has all the toil, and another all the profit." },
  "p-aesop-two-soldiers-and-the-robber": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Two Soldiers and the Robber\"", moral: "When a coward is once found out, his pretensions of valor are useless." },
  "p-aesop-man-and-the-satyr": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Man and the Satyr\"", moral: "The man who talks for both sides is not to be trusted by either." },
  "p-aesop-eagle-and-the-arrow": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Eagle and the Arrow\"", moral: "\"We often give our enemies the means for our own destruction.\"" },
  "p-aesop-wolf-the-mother-and-her-child": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Mother and the Wolf\"", moral: "Do not believe everything you hear." },
  "p-aesop-old-woman-and-the-wine-jar": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Old Woman and the Wine-Jar\"", moral: "The memory of a good deed lives." },
  "p-aesop-soldier-and-his-horse": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Horse and his Rider\"", moral: "He who slights his friends when they are not needed must not expect them to serve him when he needs them." },
  "p-aesop-oxen-and-the-butchers": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Oxen and the Butchers\"", moral: "Do not be in a hurry to change one evil for another." },
  "p-aesop-wolf-and-the-lion": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and the Lion\"", moral: "What is evil won is evil lost." },
  "p-aesop-goat-and-the-vine": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Vine and the Goat\"", moral: "Retribution is certain." },
  "p-aesop-old-hound": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Old Hound\"", moral: "No one should be blamed for his infirmities." },
  "p-aesop-clown-and-the-countryman": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Buffoon and the Countryman\"", moral: "Men often applaud an imitation and hiss the real thing." },
  "p-aesop-lion-and-the-ass": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Lion and the Ass\"", moral: "The loud-mouthed boaster does not impress nor frighten those who know him." },
  "p-aesop-lion-the-mouse-and-the-fox": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Lion, the Mouse, and the Fox\"", moral: "Little liberties are great offenses." },
  "p-aesop-trumpeter-taken-prisoner": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Trumpeter Taken Prisoner\"", moral: "Words may be deeds." },
  "p-aesop-wolf-and-the-crane": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Wolf and the Crane\"", moral: "In serving the wicked, expect no reward, and be thankful if you escape injury for your pains." },
  "p-aesop-eagle-the-cat-and-the-wild-sow": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Eagle, the Cat, and the Wild Sow\"", moral: "Those who stir up enmities are not to be trusted." },
  "p-aesop-wolf-and-the-sheep": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Wolf and the Sheep\"", moral: "Hypocritical speeches are easily seen through." },
  "p-aesop-town-mouse-and-the-country-mouse": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Town Mouse and the Country Mouse\"", moral: "Better a little in safety, than an abundance surrounded by danger." },
  "p-aesop-venus-and-the-cat": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Cat and Venus\"", moral: "Nature exceeds nurture." },
  "p-aesop-cock-and-the-jewel": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Cock and the Jewel\"", moral: "Precious things are without value to those who cannot prize them." },
  "p-aesop-wolf-and-the-shepherd": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and the Shepherd\"", moral: "Once a wolf, always a wolf." },
  "p-aesop-grasshopper-and-the-owl": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Owl and the Grasshopper\"", moral: "Do not let flattery throw you off your guard against an enemy." },
  "p-aesop-grasshopper-and-the-ants": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Ants and the Grasshopper\"", moral: "There's a time for work and a time for play." },
  "p-aesop-two-frogs": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Two Frogs\"", moral: "A willful man will have his way to his own hurt." },
  "p-aesop-bald-man-and-the-fly": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Bald Man and the Fly\"", moral: "\"You will only injure yourself if you take notice of despicable enemies.\"" },
  "p-aesop-ass-and-the-wolf": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and the Ass\"", moral: "Stick to your trade." },
  "p-aesop-monkey-and-the-camel": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Monkey and the Camel\"", moral: "It is absurd to ape our betters." },
  "p-aesop-birds-the-beasts-and-the-bat": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Birds, the Beasts, and the Bat\"", moral: "The deceitful have no friends." },
  "p-aesop-man-and-his-two-sweethearts": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Man and His Two Sweethearts\"", moral: "Those who seek to please everybody please nobody." },
  "p-aesop-miller-his-son-and-their-ass": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Miller, His Son, and the Ass\"", moral: "If you try to please all, you please none." },
  "p-aesop-lamb-chased-by-a-wolf": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Lamb and the Wolf\"", moral: "It is safer to be among friends than enemies." },
  "p-aesop-wolf-and-the-goat": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and the Goat\"", moral: "An invitation prompted by selfishness is not to be accepted." },
  "p-aesop-sick-stag": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Sick Stag\"", moral: "Evil companions bring more hurt than profit." },
  "p-aesop-heifer-and-the-ox": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Heifer and the Ox\"", moral: "The lives of the idle can best be spared." },
  "p-aesop-ass-and-his-driver": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Ass and his Driver\"", moral: "The perverse generally come to harm." },
  "p-aesop-bull-and-the-calf": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Bull and the Calf\"", moral: "Do not presume to teach your elders." },
  "p-aesop-trees-and-the-axe": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Trees and the Axe\"", moral: "In yielding the rights of others, we may endanger our own." },
  "p-aesop-astronomer": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Astronomer\"", moral: "We should never look so high as to miss seeing the things that are around us." },
  "p-aesop-kid-and-the-wolf": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and the Kid\"", moral: "Do not let anything turn you from your purpose." },
  "p-aesop-bald-huntsman": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Bald Knight\"", moral: "Those who cannot take care of their own, should not be entrusted with the care of another's property." },
  "p-aesop-herdsman-and-the-lost-bull": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Herdsman and the Lost Bull\"", moral: "That which we are anxious to find, we are sometimes even more anxious to escape from, when we have succeeded in finding it." },
  "p-aesop-mule": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Mule\"", moral: "Be sure of your pedigree before you boast of it." },
  "p-aesop-thief-and-the-innkeeper": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Thief and the Innkeeper\"", moral: "Every tale is not to be believed." },
  "p-aesop-pig-and-the-sheep": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Sheep and the Pig\"", moral: "It is easy to be brave when there is no danger." },
  "p-aesop-rivers-and-the-sea": { moralSource: JAMES, moralRef: "John Murray, London, 1882 printing, Fable 178, \"The Rivers and the Sea\" (Internet Archive aesopsfablesnewv00rcla)", moral: "Those who are most benefited are often the first to complain." },
  "p-aesop-lion-in-love": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Lion in Love\"", moral: "Love can tame the wildest." },
  "p-aesop-fisherman-piping": { moralSource: JAMES, moralRef: "John Murray, London, 1882 printing, Fable 22, \"The Fisherman Piping\" (Internet Archive aesopsfablesnewv00rcla)", moral: "It is a great art to do the right thing at the right season." },
  "p-aesop-monkey-and-the-dolphin": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Monkey and the Dolphin\"", moral: "One falsehood leads to another." },
  "p-aesop-crow-and-the-snake": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Crow and the Serpent\"", moral: "What seem to be blessings are not always so." },
  "p-aesop-dogs-and-the-fox": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Dogs and the Fox\"", moral: "It is easy to kick a man that is down." },
  "p-aesop-nightingale-and-the-hawk": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Hawk and the Nightingale\"", moral: "A bird in the hand is worth two in the bush." },
  "p-aesop-wolves-the-sheep-and-the-ram": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolves and the Sheep\"", moral: "Do not give up friends for foes." },
  "p-aesop-wolf-and-his-shadow": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Wolf and His Shadow\"", moral: "Do not let your fancy make you forget realities." },
  "p-aesop-dogs-and-the-hides": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Dogs and the Hides\"", moral: "Attempt not impossibilities." },
  "p-aesop-fowler-the-partridge-and-the-cock": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Birdcatcher, the Partridge, and the Cock\"", moral: "Necessity knows no law." },
  "p-aesop-gnat-and-the-lion": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Lion and the Gnat\"", moral: "Pride over a success should not throw us off our guard." },
  "p-aesop-farmer-and-his-dogs": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Master and His Dogs\"", moral: "He is not to be trusted as a friend who mistreats his own family." },
  "p-aesop-fox-and-the-leopard": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Fox and the Leopard\"", moral: "A fine coat is not always an indication of an attractive mind." },
  "p-aesop-fox-and-the-hedgehog": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Fox and the Hedgehog\"", moral: "Better to bear a lesser evil than to risk a greater in removing it." },
  "p-aesop-old-man-and-death": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Old Man and Death\"", moral: "We would often be sorry if our wishes were gratified." },
  "p-aesop-miser": { moralSource: FOR_CHILDREN, moralRef: "Project Gutenberg ebook 19994, \"The Miser\"", moral: "A possession is worth no more than the use we make of it." },
  "p-aesop-horse-and-the-stag": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Horse, Hunter, and Stag\"", moral: "If you allow men to use you for your own purposes, they will use you for theirs." },
  "p-aesop-lion-the-fox-and-the-stag": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Ass's Brains\"", moral: "Wit has always an answer ready." },
  "p-aesop-partridge-and-the-fowler": { moralSource: LOVELL, moralRef: "Project Gutenberg ebook 18732, \"The Partridge and the Fowler\"", moral: "Those who would sacrifice their friends to save themselves from harm are not entitled to mercy." },
  "p-aesop-hunter-and-the-woodman": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Hunter and the Woodman\"", moral: "The hero is brave in deeds as well as words." },
  "p-aesop-horse-and-the-ass": { moralSource: JACOBS, moralRef: "Project Gutenberg ebook 28, \"The Horse and the Ass\"", moral: "\"Better humble security than gilded danger.\"" },
  "p-aesop-hawk-the-kite-and-the-pigeons": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Hawk, the Kite, and the Pigeons\"", moral: "Avoid a remedy that is worse than the disease." },
  "p-aesop-goatherd-and-the-wild-goats": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Goatherd and the Wild Goats\"", moral: "Old friends cannot with impunity be sacrificed for new ones." },
  "p-aesop-traveller-and-fortune": { moralSource: TOWNSEND, moralRef: "Project Gutenberg ebook 21, \"The Traveler and Fortune\"", moral: "Everyone is more or less master of his own fate." },
  /* Found on 8 November 2026 for fables that had a lesson written for the site (notes/fable-morals.md). */
  "p-aesop-dog-and-the-sow": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 153, \"A Sow and a Bitch\", page 138 (Internet Archive fablesofsopoth00lest)", moral: "The Question among all sorts of Competitors is not Who does Most, but who does Best." },
  "p-aesop-moon-and-her-mother": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 425, \"The Moon Begs a New Gown\", page 400 (Internet Archive fablesofsopoth00lest)", moral: "'Tis the Humour of many People, to be perpetually Longing for something or other that's not to be had." },
  "p-aesop-frogs-complaint-against-the-sun": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 405, \"The Frogs and the Sun\", page 380 (Internet Archive fablesofsopoth00lest)", moral: "We take many things at First Blush, for Blessings, that upon Second Thoughts we find would be most Pernicious to us." },
  "p-aesop-swollen-fox": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 55, \"A Fox and a Weasel\", page 55 (Internet Archive fablesofsopoth00lest)", moral: "Temperance keeps the Whole Man in Order, and in a Good Disposition, either for Thought or Action, but the Indulging of the Appetite brings a Clog, both upon the Body and Mind." },
  "p-aesop-jackdaw-and-the-pigeons": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 181, \"A Daw and Pigeons\", page 151 (Internet Archive fablesofsopoth00lest)", moral: "He that Trims betwixt Two Interests, loses himself with Both, when he comes to be Detected, for being True to Neither." },
  "p-aesop-jupiter-and-the-tortoise": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 185, \"Jupiter's Wedding\", page 155 (Internet Archive fablesofsopoth00lest)", moral: "There's a Retreat of Sloth and Affectation, as well as of Choice and Virtue; and a Beggar may be as Proud and as Happy too in a Cottage, as a Prince in a Palace." },
  "p-aesop-two-bags": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 388, \"Jupiter's Two Wallets\", page 361 (Internet Archive fablesofsopoth00lest)", moral: "Every Man Living is Partial in his own Case; but it is the Humour of Mankind to have our Neighbours Faults always in our Eye, and to cast our own over our Shoulders, out of Sight." },
  "p-aesop-man-and-the-image": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 105, \"A Man and a Wooden God\", page 99 (Internet Archive fablesofsopoth00lest)", moral: "Most People, Clergy as well as Laity, Accommodate their Religion to their Profit, and reckon that to be the best Church that there's most to be got by." },
  "p-aesop-image-seller": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 446, \"An Image Expos'd to Sale\", page 423 (Internet Archive fablesofsopoth00lest)", moral: "Ready Mony goes as far in Religion as in Trade: People are willing to Keep what they Have, and to get what they Can, without Launching out into Lives, and Uncertainties. They are well enough Content to deal in the Sale of Reversions, but they do not much care for Buying them." },
  "p-aesop-sick-man-and-the-doctor": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 95, \"A Doctor and his Patient\", page 89 (Internet Archive fablesofsopoth00lest)", moral: "A Death-bed Flattery is the Worst of Treacheries." },
  "p-aesop-demades-and-his-fable": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 253, \"Demades the Orator\", page 219 (Internet Archive fablesofsopoth00lest)", moral: "People are sooner Reclaim'd by the Side-Wind of a Surprize, then by Downright Admonition and Councel; for they'l lend an Ear to a Parable when Nothing else will Down with them." },
  "p-aesop-prophet": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 92, \"A Fortune-Teller\", page 88 (Internet Archive fablesofsopoth00lest)", moral: "There needs no more than Impudence and Ignorance, on the One Side, and a Superstitious Credulity on the Other, to the Setting up of a Fortune Teller." },
  "p-aesop-witch": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 93, \"A Cunning Woman\", page 88 (Internet Archive fablesofsopoth00lest)", moral: "There needs no more than Impudence and Ignorance, on the One Side, and a Superstitious Credulity on the Other, to the Setting up of a Fortune Teller." },
  "p-aesop-rogue-and-the-oracle": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 86, \"An Impostor to the Oracle\", page 83 (Internet Archive fablesofsopoth00lest)", moral: "Presumption leades People to Infidelity in a Trice, and so by Insensible Degrees to Atheism: for when Men have once cast off a Reverence for Religion, they are come within One Step of Laughing at it." },
  "p-aesop-fox-and-the-bramble": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 102, \"A Fox and a Bramble\", page 97 (Internet Archive fablesofsopoth00lest)", moral: "There are some Malicious Natures that Place all their Delight in doing Ill Turns, and That Man is hard put to't, that is first brought into a Distress, and then forc'd to Fly to such People for Relief." },
  "p-aesop-lion-the-wolf-and-the-fox": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 156, \"A Lyon, Fox, and a Wolfe\", page 141 (Internet Archive fablesofsopoth00lest)", moral: "The Bus'ness of a Pickthank is the Basest of Offices, but yet Diverting enough sometimes, when One Rascal happens to be Encounter'd with Another." },
  "p-aesop-snake-and-jupiter": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 285, \"A Snake to Jupiter\", page 249 (Internet Archive fablesofsopoth00lest)", moral: "The putting up of One Affront draws on Another." },
  "p-aesop-eagle-and-his-captor": { moralSource: L_ESTRANGE, moralRef: "R. Sare, London, 1692, Fable 107, \"An Eagle and a Man\", page 101 (Internet Archive fablesofsopoth00lest)", moral: "Persons and Humours may be Jumbled and Disguis'd, but Nature is like Quicksilver, that will never be Kill'd." },
  "p-aesop-belly-and-the-members": { moralSource: CROXALL, moralRef: "Frederick Warne, London, 1869 second edition, \"The Belly and the Members\", page 122 (Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend)", moral: "None for themselves are born." },
  "p-aesop-tunny-fish-and-the-dolphin": { moralSource: CROXALL, moralRef: "Frederick Warne, London, 1869 second edition, \"The Flying-Fish and the Dolphin\", page 223 (Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend)", moral: "Revenge is sweet." },
  "p-aesop-ass-and-the-mule": { moralSource: CROXALL, moralRef: "Frederick Warne, London, 1869 second edition, \"The Horse and the Loaded Ass\", page 240 (Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend)", moral: "A small unkindness is a great offence." },
  "p-aesop-cobbler-turned-doctor": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"The Cobbler Turned Physician\"", moral: "This, I should say with good reason, is aimed at those through whose folly impudence makes a profit." },
  "p-aesop-weasel-and-the-man": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"The Man and the Weasel\"", moral: "Those persons ought to recognize this as applicable to themselves, whose object is private advantage, and who boast to the unthinking of an unreal merit." },
  "p-aesop-fly-and-the-draught-mule": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"The Fly and the Mule\"", moral: "In this Fable, he may be deservedly ridiculed, who, without any strength, gives utterance to vain threats." },
  "p-aesop-brother-and-sister": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"The Brother and Sister\"", moral: "Warned by this lesson, often examine yourself." },
  "p-aesop-hercules-and-plutus": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"Hercules and Plutus\"", moral: "Riches are deservedly despised by a man of worth, because a well-stored chest intercepts praise from its true objects." },
  "p-aesop-apes-and-the-two-travellers": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"The Truthful Man, the Liar, and the Apes\"", moral: "A courtly lie is praised by the wicked; plain-spoken truth brings destruction on the good." },
  "p-aesop-charger-and-the-miller": { moralSource: PHAEDRUS, moralRef: "Project Gutenberg ebook 25512, \"The Chariot-Horse Sold for the Mill\"", moral: "Whatever happens, we must bear it with equanimity." },
};


/* Fables whose typed text changed on 8 November 2026: the moral written
   for the site went, and another edition's took its place or none did.
   A moral is typed as the fable's second paragraph, so a typed mark made
   on the old text no longer marks this one. Each of these parables
   carries `changed` with the date, a typed mark made since carries the
   same as `v` (practice-boot.js), and a mark without it is let go
   quietly (engine/stale-marks.js). */
export const TEXT_CHANGED = "2026-11-08";
export const CHANGED_ON = [
  "p-aesop-dog-and-the-sow",
  "p-aesop-moon-and-her-mother",
  "p-aesop-goods-and-the-ills",
  "p-aesop-dolphins-the-whales-and-the-sprat",
  "p-aesop-frogs-complaint-against-the-sun",
  "p-aesop-boy-and-the-snails",
  "p-aesop-apes-and-the-two-travellers",
  "p-aesop-lamp",
  "p-aesop-owl-and-the-birds",
  "p-aesop-swollen-fox",
  "p-aesop-jackdaw-and-the-pigeons",
  "p-aesop-jupiter-and-the-tortoise",
  "p-aesop-two-bags",
  "p-aesop-olive-tree-and-the-fig-tree",
  "p-aesop-walnut-tree",
  "p-aesop-shipwrecked-man-and-the-sea",
  "p-aesop-eagle-and-his-captor",
  "p-aesop-mercury-and-the-tradesmen",
  "p-aesop-man-and-the-image",
  "p-aesop-image-seller",
  "p-aesop-rich-man-and-the-tanner",
  "p-aesop-horse-and-his-rider",
  "p-aesop-prophet",
  "p-aesop-tunny-fish-and-the-dolphin",
  "p-aesop-hare-and-the-hound",
  "p-aesop-escaped-jackdaw",
  "p-aesop-fly-and-the-draught-mule",
  "p-aesop-charger-and-the-miller",
  "p-aesop-cobbler-turned-doctor",
  "p-aesop-belly-and-the-members",
  "p-aesop-sick-man-and-the-doctor",
  "p-aesop-flea-and-the-ox",
  "p-aesop-wolf-and-the-boy",
  "p-aesop-ass-and-the-mule",
  "p-aesop-brother-and-sister",
  "p-aesop-kingdom-of-the-lion",
  "p-aesop-lion-and-the-hare",
  "p-aesop-debtor-and-his-sow",
  "p-aesop-hound-and-the-fox",
  "p-aesop-father-and-his-daughters",
  "p-aesop-fox-and-the-grasshopper",
  "p-aesop-farmer-his-boy-and-the-rooks",
  "p-aesop-ass-and-the-dog",
  "p-aesop-athenian-and-the-theban",
  "p-aesop-sheep-and-the-dog",
  "p-aesop-lion-jupiter-and-the-elephant",
  "p-aesop-gardener-and-his-dog",
  "p-aesop-wasp-and-the-snake",
  "p-aesop-fowler-and-the-lark",
  "p-aesop-weasel-and-the-man",
  "p-aesop-ploughman-the-ass-and-the-ox",
  "p-aesop-demades-and-his-fable",
  "p-aesop-rose-and-the-amaranth",
  "p-aesop-man-the-horse-the-ox-and-the-dog",
  "p-aesop-swan",
  "p-aesop-snake-and-jupiter",
  "p-aesop-ploughman-and-the-wolf",
  "p-aesop-mercury-and-the-man-bitten-by-an-ant",
  "p-aesop-wily-lion",
  "p-aesop-parrot-and-the-cat",
  "p-aesop-hercules-and-minerva",
  "p-aesop-quack-doctor",
  "p-aesop-lion-the-wolf-and-the-fox",
  "p-aesop-hercules-and-plutus",
  "p-aesop-witch",
  "p-aesop-foxes-and-the-river",
  "p-aesop-fox-and-the-bramble",
  "p-aesop-fox-and-the-snake",
  "p-aesop-man-who-lost-his-spade",
  "p-aesop-runaway-slave",
  "p-aesop-rogue-and-the-oracle",
  "p-aesop-dog-chasing-a-wolf",
  "p-aesop-grief-and-his-due",
  "p-aesop-woman-and-the-farmer",
  "p-aesop-prometheus-and-the-making-of-man",
  "p-aesop-swallow-and-the-crow",
  "p-aesop-hunter-and-the-horseman",
];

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
