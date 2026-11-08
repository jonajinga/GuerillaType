# Parable sources, 2 November 2026

The owner, 2 November 2026: "Parables seem incomplete. The whole idea is to have the complete parable not just a portion of it." Every parable in src/data/parables.json is now the whole fable as a named public-domain edition prints it. `scripts/import-aesop-parables.mjs` writes the file and `npm run parables` holds every text to its edition, word for word.

## What was wrong

- Eleven famous fables, the first eleven on the list, were not from any one edition. They had been cut short (The Tortoise and the Hare stopped before the race), lost their quotation marks and the capitals of their characters, and in places been reworded. The Fox and the Crow and The Boy Who Cried Wolf were blends of two or three editions. Each is now the edition its old text came closest to, word for word.
- The other 258 came from the library's chapter split of the 1912 Vernon Jones translation (`src/data/books/aesops-fables.json`). That split misses every heading of one or two words ("THE LAMP", "THE OLD LION"), so 19 fables ran on inside 18 others, heading in capitals and all, and in 3 cases the next fable's moral was shown as this one's. 13 morals had been typed as part of the story, and 2 last sentences had been shown as morals. 227 texts were already exact.
- The parables are now read straight from the ebook (`src/content/books/aesops-fables.txt`, Project Gutenberg ebook 11339), and the 18 fables that ran on have pages of their own. The 19th is held back (below).

## Editions

| Edition | Year | Where to check it | Parables |
| --- | --- | --- | --- |
| V. S. Vernon Jones (translator), *Aesop's Fables: A New Translation*, introduction by G. K. Chesterton, illustrated by Arthur Rackham | 1912 | Project Gutenberg ebook 11339, the copy in `src/content/books/aesops-fables.txt`; the ebook does not number its fables, so a reference is the fable's heading | 276 |
| George Fyler Townsend (translator), *Three Hundred Aesop's Fables, Literally Translated from the Greek* (Routledge) | 1867 | Project Gutenberg ebook 21 | 8 |
| Joseph Jacobs, *The Fables of Aesop, Selected, Told Anew and Their History Traced* (Macmillan) | 1894 | Project Gutenberg ebook 28 | 1 |
| Thomas James (translator), *Aesop's Fables: A New Version, Chiefly from Original Sources* (John Murray), illustrated by John Tenniel | 1848 | not in Project Gutenberg; the John Murray printing of 1882 at the Internet Archive (aesopsfablesnewv00rcla), checked against the printings of 1898 (aesopsfablesnewv1898jame) and 1911 (sopsfablesnewv00aeso), which agree word for word | 1 |
| *The Aesop for Children*, illustrated by Milo Winter (Rand McNally) | 1919 | Project Gutenberg ebook 19994 | 1 |

All five were published in the United States, or first published, before 1931, so they are public domain there.

## How a text is written down

Plain ASCII, as every parable already was, by print conventions only: the transcriber's `_italics_` marks are dropped; the ligature Æ is written Ae (AE in capitals); curly quotes are straight; line breaks and runs of spaces are one space. Paragraphs are joined with one space, as the typing page types a parable as one block, then its moral. A moral is kept only where the edition sets it on its own line; none is invented. (Since 7 November every fable has a moral: one its edition does not print is borrowed from another edition or written for the site, and marked so. See notes/fable-morals.md.) The spelling is the edition's (Vernon Jones is British, "neighbours"; Project Gutenberg's Townsend has "Traveler").

Two changes go beyond that, both print conventions:

- Townsend's printer set each fable's opening words in small capitals ("A HARE one day", "A FAMISHED FOX"). They are in ordinary case, with the character's name capitalized as Townsend capitalizes it everywhere else ("A Hare one day", "A famished Fox"), as Lovell's 1884 printing of the same text has them.
- Project Gutenberg's copy of Jacobs drops the quotation mark before "we have got plenty of food at present." The printed book has it (Macmillan's 1912 printing, scanned by the Internet Archive as cu31924053968099), and it is restored.

Jacobs runs his story into its moral: "Then the Grasshopper knew:", and the moral on its own line. The colon ends the story and the moral follows, which the gate allows only when a moral is there.

## Doubtful, for the owner

- **The Fox and the Crow** (p-aesop-fox-crow): the old text matched no one edition. Its opening ("a piece of cheese from a cottage window ... at her leisure") echoes J. H. Stickney (1915) and the Banbury Cross Aesop (Dent); its speech ("How handsome is the Crow", "Queen of Birds", "anxious to refute") is Townsend's. It is now Townsend's fable whole, in which the Crow has stolen meat, not cheese.
- **The Boy Who Cried Wolf** (p-aesop-boy-wolf): the old text blended Thomas James (1848) with J. H. Stickney (1915). It is now James's, closest of the two, read from three scanned London printings because Project Gutenberg does not have it. Its title stays, though James calls it The Shepherd-Boy and the Wolf.
- **Titles kept**: The Tortoise and the Hare (Townsend: The Hare and the Tortoise) and The Milkmaid and Her Pail (Townsend: The Milk-Woman and Her Pail) keep the titles the site has always used; the reference gives the edition's.
- **The same fable twice**: four of the eleven are also on the list in the Vernon Jones translation, under another title: The Tortoise and the Hare and The Hare and the Tortoise; The Boy Who Cried Wolf and The Shepherd's Boy and the Wolf; The Ant and the Grasshopper and The Grasshopper and the Ants; The Frogs and the Ox and The Ox and the Frog. That was so before; whether to keep both is the owner's call.

## Held back

- **The Blackamoor** (Vernon Jones): its title is a dated word for a Black man, and the fable's joke is that a black skin cannot be scrubbed clean. It ran on unseen inside The Lion, the Bear, and the Fox. Giving it a page and a link-preview card of its own is the owner's call, so it is listed in `HELD_BACK` in `scripts/lib/aesop-editions.mjs` and the gate keeps it out until it is taken off that list.

## Removed

None. Every old parable traced to a public-domain edition.

## Every parable

287 parables: 42 texts changed, 18 new pages, 227 unchanged. Lengths are characters, story and moral together.

| id | Title | Edition | Reference | Old | New | What changed |
| --- | --- | --- | --- | ---: | ---: | --- |
| p-aesop-tortoise | The Tortoise and the Hare | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Hare and the Tortoise" | 309 | 713 | was cut short and reworded; now whole, word for word |
| p-aesop-fox-grapes | The Fox and the Grapes | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Fox and the Grapes" | 298 | 303 | was reworded; now word for word |
| p-aesop-ant-grasshopper | The Ant and the Grasshopper | Joseph Jacobs, The Fables of Aesop, 1894 | Project Gutenberg ebook 28, "The Ant and the Grasshopper" | 350 | 803 | was cut short and reworded; now whole, word for word |
| p-aesop-lion-mouse | The Lion and the Mouse | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Lion and the Mouse" | 484 | 701 | was cut short and reworded; now whole, word for word |
| p-aesop-crow-pitcher | The Crow and the Pitcher | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Crow and the Pitcher" | 483 | 526 | was cut short and reworded; now whole, word for word |
| p-aesop-boy-wolf | The Boy Who Cried Wolf | Thomas James, Aesop's Fables: A New Version, 1848 | John Murray, London, 1882 printing, Fable 43, "The Shepherd-Boy and the Wolf" (Internet Archive aesopsfablesnewv00rcla) | 431 | 565 | was cut short and reworded; now whole, word for word |
| p-aesop-north-wind-sun | The North Wind and the Sun | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The North Wind and the Sun" | 458 | 684 | was cut short and reworded; now whole, word for word |
| p-aesop-milkmaid-pail | The Milkmaid and Her Pail | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Milk-Woman and Her Pail" | 456 | 759 | was cut short and reworded; now whole, word for word |
| p-aesop-fox-crow | The Fox and the Crow | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Fox and the Crow" | 481 | 645 | was cut short and reworded; now whole, word for word |
| p-aesop-dog-shadow | The Dog and the Shadow | George Fyler Townsend, Three Hundred Aesop's Fables, 1867 | Project Gutenberg ebook 21, "The Dog and the Shadow" | 421 | 422 | was reworded; now word for word |
| p-aesop-frogs-ox | The Frogs and the Ox | illustrated by Milo Winter, The Aesop for Children, 1919 | Project Gutenberg ebook 19994, "The Frogs and the Ox" | 698 | 698 | characters' capitals restored |
| p-aesop-goose-that-laid-the-golden-eggs | The Goose That Laid the Golden Eggs | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Goose That Laid the Golden Eggs" | 542 | 542 | text unchanged |
| p-aesop-cat-and-the-mice | The Cat and the Mice | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Cat and the Mice" | 905 | 905 | text unchanged |
| p-aesop-mischievous-dog | The Mischievous Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mischievous Dog" | 587 | 587 | text unchanged |
| p-aesop-charcoal-burner-and-the-fuller | The Charcoal-Burner and the Fuller | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Charcoal-Burner and the Fuller" | 568 | 568 | text unchanged |
| p-aesop-mice-in-council | The Mice in Council | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mice in Council" | 718 | 718 | text unchanged |
| p-aesop-bat-and-the-weasels | The Bat and the Weasels | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bat and the Weasels" | 711 | 711 | text unchanged |
| p-aesop-dog-and-the-sow | The Dog and the Sow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dog and the Sow" | 228 | 228 | text unchanged |
| p-aesop-horse-and-the-groom | The Horse and the Groom | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Horse and the Groom" | 370 | 370 | text unchanged |
| p-aesop-wolf-and-the-lamb | The Wolf and the Lamb | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Lamb" | 721 | 721 | text unchanged |
| p-aesop-peacock-and-the-crane | The Peacock and the Crane | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Peacock and the Crane" | 355 | 355 | text unchanged |
| p-aesop-cat-and-the-birds | The Cat and the Birds | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Cat and the Birds" | 397 | 397 | text unchanged |
| p-aesop-spendthrift-and-the-swallow | The Spendthrift and the Swallow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Spendthrift and the Swallow" | 520 | 520 | text unchanged |
| p-aesop-old-woman-and-the-doctor | The Old Woman and the Doctor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Old Woman and the Doctor" | 1261 | 1261 | text unchanged |
| p-aesop-moon-and-her-mother | The Moon and Her Mother | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Moon and Her Mother" | 230 | 230 | text unchanged |
| p-aesop-mercury-and-the-woodman | Mercury and the Woodman | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Mercury and the Woodman" | 1623 | 1623 | text unchanged |
| p-aesop-ass-the-fox-and-the-lion | The Ass, the Fox, and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass, the Fox, and the Lion" | 905 | 905 | text unchanged |
| p-aesop-boys-and-the-frogs | The Boys and the Frogs | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Boys and the Frogs" | 355 | 355 | text unchanged |
| p-aesop-mistress-and-her-servants | The Mistress and Her Servants | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mistress and Her Servants" | 658 | 658 | text unchanged |
| p-aesop-goods-and-the-ills | The Goods and the Ills | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Goods and the Ills" | 1162 | 1162 | text unchanged |
| p-aesop-hares-and-the-frogs | The Hares and the Frogs | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hares and the Frogs" | 936 | 936 | text unchanged |
| p-aesop-fox-and-the-stork | The Fox and the Stork | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Stork" | 572 | 572 | text unchanged |
| p-aesop-wolf-in-sheeps-clothing | The Wolf in Sheep's Clothing | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf in Sheep's Clothing" | 504 | 504 | text unchanged |
| p-aesop-stag-in-the-ox-stall | The Stag in the Ox-Stall | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Stag in the Ox-Stall" | 1347 | 1347 | text unchanged |
| p-aesop-dolphins-the-whales-and-the-sprat | The Dolphins, the Whales, and the Sprat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dolphins, the Whales, and the Sprat" | 471 | 471 | text unchanged |
| p-aesop-fox-and-the-monkey | The Fox and the Monkey | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Monkey" | 722 | 722 | text unchanged |
| p-aesop-ass-and-the-lap-dog | The Ass and the Lap-Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and the Lap-Dog" | 1357 | 1357 | text unchanged |
| p-aesop-fir-tree-and-the-bramble | The Fir-Tree and the Bramble | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fir-Tree and the Bramble" | 483 | 483 | text unchanged |
| p-aesop-frogs-complaint-against-the-sun | The Frogs' Complaint Against the Sun | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Frogs' Complaint Against the Sun" | 373 | 373 | text unchanged |
| p-aesop-dog-the-cock-and-the-fox | The Dog, the Cock, and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dog, the Cock, and the Fox" | 677 | 677 | text unchanged |
| p-aesop-gnat-and-the-bull | The Gnat and the Bull | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Gnat and the Bull" | 446 | 446 | text unchanged |
| p-aesop-bear-and-the-travellers | The Bear and the Travellers | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bear and the Travellers" | 846 | 846 | text unchanged |
| p-aesop-slave-and-the-lion | The Slave and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Slave and the Lion" | 1866 | 1866 | text unchanged |
| p-aesop-flea-and-the-man | The Flea and the Man | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Flea and the Man" | 666 | 666 | text unchanged |
| p-aesop-bee-and-jupiter | The Bee and Jupiter | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bee and Jupiter" | 639 | 639 | text unchanged |
| p-aesop-oak-and-the-reeds | The Oak and the Reeds | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Oak and the Reeds" | 542 | 542 | text unchanged |
| p-aesop-blind-man-and-the-cub | The Blind Man and the Cub | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Blind Man and the Cub" | 437 | 437 | text unchanged |
| p-aesop-boy-and-the-snails | The Boy and the Snails | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Boy and the Snails" | 463 | 463 | text unchanged |
| p-aesop-apes-and-the-two-travellers | The Apes and the Two Travellers | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Apes and the Two Travellers" | 1285 | 1285 | text unchanged |
| p-aesop-ass-and-his-burdens | The Ass and His Burdens | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and His Burdens" | 996 | 996 | text unchanged |
| p-aesop-shepherds-boy-and-the-wolf | The Shepherd's Boy and the Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Shepherd's Boy and the Wolf" | 708 | 708 | text unchanged |
| p-aesop-fox-and-the-goat | The Fox and the Goat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Goat" | 1160 | 1160 | text unchanged |
| p-aesop-fisherman-and-the-sprat | The Fisherman and the Sprat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fisherman and the Sprat" | 424 | 424 | text unchanged |
| p-aesop-boasting-traveller | The Boasting Traveller | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Boasting Traveller" | 549 | 549 | text unchanged |
| p-aesop-crab-and-his-mother | The Crab and His Mother | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Crab and His Mother" | 323 | 323 | text unchanged |
| p-aesop-ass-and-his-shadow | The Ass and His Shadow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and His Shadow" | 604 | 604 | text unchanged |
| p-aesop-farmer-and-his-sons | The Farmer and His Sons | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer and His Sons" | 592 | 592 | text unchanged |
| p-aesop-dog-and-the-cook | The Dog and the Cook | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dog and the Cook" | 1142 | 1142 | text unchanged |
| p-aesop-monkey-as-king | The Monkey as King | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Monkey As King" | 719 | 719 | text unchanged |
| p-aesop-thieves-and-the-cock | The Thieves and the Cock | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Thieves and the Cock" | 524 | 524 | text unchanged |
| p-aesop-farmer-and-fortune | The Farmer and Fortune | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer and Fortune" | 593 | 593 | text unchanged |
| p-aesop-jupiter-and-the-monkey | Jupiter and the Monkey | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Jupiter and the Monkey" | 487 | 487 | text unchanged |
| p-aesop-father-and-sons | Father and Sons | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Father and Sons" | 1047 | 663 | another fable cut off the end |
| p-aesop-lamp | The Lamp | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lamp" | - | 374 | new page; was run on inside p-aesop-father-and-sons |
| p-aesop-owl-and-the-birds | The Owl and the Birds | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Owl and the Birds" | 1134 | 1134 | text unchanged |
| p-aesop-ass-in-the-lions-skin | The Ass in the Lion's Skin | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass in the Lion's Skin" | 459 | 459 | text unchanged |
| p-aesop-she-goats-and-their-beards | The She-Goats and Their Beards | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The She-Goats and Their Beards" | 1159 | 420 | another fable cut off the end |
| p-aesop-old-lion | The Old Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Old Lion" | - | 725 | new page; was run on inside p-aesop-she-goats-and-their-beards |
| p-aesop-boy-bathing | The Boy Bathing | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Boy Bathing" | 796 | 404 | another fable cut off the end; moral was "Physician, heal thyself.", which belongs to the next fable |
| p-aesop-quack-frog | The Quack Frog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Quack Frog" | - | 376 | new page; was run on inside p-aesop-boy-bathing |
| p-aesop-swollen-fox | The Swollen Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Swollen Fox" | 674 | 674 | text unchanged |
| p-aesop-mouse-the-frog-and-the-hawk | The Mouse, the Frog, and the Hawk | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mouse, the Frog, and the Hawk" | 800 | 800 | text unchanged |
| p-aesop-boy-and-the-nettles | The Boy and the Nettles | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Boy and the Nettles" | 330 | 330 | text unchanged |
| p-aesop-peasant-and-the-apple-tree | The Peasant and the Apple-Tree | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Peasant and the Apple-Tree" | 906 | 906 | text unchanged |
| p-aesop-jackdaw-and-the-pigeons | The Jackdaw and the Pigeons | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Jackdaw and the Pigeons" | 736 | 736 | text unchanged |
| p-aesop-jupiter-and-the-tortoise | Jupiter and the Tortoise | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Jupiter and the Tortoise" | 569 | 569 | text unchanged |
| p-aesop-dog-in-the-manger | The Dog in the Manger | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dog in the Manger" | 595 | 311 | another fable cut off the end |
| p-aesop-two-bags | The Two Bags | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Two Bags" | - | 270 | new page; was run on inside p-aesop-dog-in-the-manger |
| p-aesop-oxen-and-the-axletrees | The Oxen and the Axletrees | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Oxen and the Axletrees" | 342 | 342 | moral set apart from the story |
| p-aesop-boy-and-the-filberts | The Boy and the Filberts | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Boy and the Filberts" | 548 | 548 | text unchanged |
| p-aesop-frogs-asking-for-a-king | The Frogs Asking for a King | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Frogs Asking for a King" | 995 | 995 | text unchanged |
| p-aesop-olive-tree-and-the-fig-tree | The Olive-Tree and the Fig-Tree | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Olive-Tree and the Fig-Tree" | 491 | 491 | text unchanged |
| p-aesop-lion-and-the-boar | The Lion and the Boar | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion and the Boar" | 606 | 606 | text unchanged |
| p-aesop-walnut-tree | The Walnut-Tree | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Walnut-Tree" | 331 | 331 | text unchanged |
| p-aesop-man-and-the-lion | The Man and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Man and the Lion" | 644 | 644 | text unchanged |
| p-aesop-tortoise-and-the-eagle | The Tortoise and the Eagle | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Tortoise and the Eagle" | 633 | 633 | text unchanged |
| p-aesop-kid-on-the-housetop | The Kid on the Housetop | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Kid on the Housetop" | 375 | 375 | text unchanged |
| p-aesop-fox-without-a-tail | The Fox Without a Tail | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox Without a Tail" | 653 | 653 | text unchanged |
| p-aesop-vain-jackdaw | The Vain Jackdaw | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Vain Jackdaw" | 963 | 963 | text unchanged |
| p-aesop-traveller-and-his-dog | The Traveller and His Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Traveller and His Dog" | 289 | 289 | text unchanged |
| p-aesop-shipwrecked-man-and-the-sea | The Shipwrecked Man and the Sea | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Shipwrecked Man and the Sea" | 584 | 584 | text unchanged |
| p-aesop-wild-boar-and-the-fox | The Wild Boar and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wild Boar and the Fox" | 412 | 412 | text unchanged |
| p-aesop-mercury-and-the-sculptor | Mercury and the Sculptor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Mercury and the Sculptor" | 654 | 654 | text unchanged |
| p-aesop-fawn-and-his-mother | The Fawn and His Mother | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fawn and His Mother" | 421 | 421 | text unchanged |
| p-aesop-fox-and-the-lion | The Fox and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Lion" | 406 | 406 | text unchanged |
| p-aesop-eagle-and-his-captor | The Eagle and His Captor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle and His Captor" | 645 | 645 | text unchanged |
| p-aesop-blacksmith-and-his-dog | The Blacksmith and His Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Blacksmith and His Dog" | 505 | 505 | text unchanged |
| p-aesop-stag-at-the-pool | The Stag at the Pool | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Stag at the Pool" | 830 | 830 | text unchanged |
| p-aesop-mercury-and-the-tradesmen | Mercury and the Tradesmen | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Mercury and the Tradesmen" | 547 | 547 | last sentence was shown as a moral; back in the story |
| p-aesop-mice-and-the-weasels | The Mice and the Weasels | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mice and the Weasels" | 934 | 934 | text unchanged |
| p-aesop-peacock-and-juno | The Peacock and Juno | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Peacock and Juno" | 991 | 991 | text unchanged |
| p-aesop-bear-and-the-fox | The Bear and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bear and the Fox" | 409 | 409 | text unchanged |
| p-aesop-ass-and-the-old-peasant | The Ass and the Old Peasant | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and the Old Peasant" | 552 | 552 | text unchanged |
| p-aesop-ox-and-the-frog | The Ox and the Frog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ox and the Frog" | 801 | 801 | text unchanged |
| p-aesop-man-and-the-image | The Man and the Image | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Man and the Image" | 542 | 542 | text unchanged |
| p-aesop-hercules-and-the-waggoner | Hercules and the Waggoner | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Hercules and the Waggoner" | 590 | 590 | text unchanged |
| p-aesop-pomegranate-the-apple-tree-and-the-bramble | The Pomegranate, the Apple-Tree, and the Bramble | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Pomegranate, the Apple-Tree, and the Bramble" | 343 | 343 | text unchanged |
| p-aesop-lion-the-bear-and-the-fox | The Lion, the Bear, and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion, the Bear, and the Fox" | 1014 | 578 | another fable cut off the end |
| p-aesop-two-soldiers-and-the-robber | The Two Soldiers and the Robber | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Two Soldiers and the Robber" | 837 | 837 | text unchanged |
| p-aesop-lion-and-the-wild-ass | The Lion and the Wild Ass | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion and the Wild Ass" | 617 | 617 | text unchanged |
| p-aesop-man-and-the-satyr | The Man and the Satyr | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Man and the Satyr" | 608 | 608 | text unchanged |
| p-aesop-image-seller | The Image-Seller | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Image-Seller" | 614 | 614 | text unchanged |
| p-aesop-eagle-and-the-arrow | The Eagle and the Arrow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle and the Arrow" | 498 | 498 | text unchanged |
| p-aesop-rich-man-and-the-tanner | The Rich Man and the Tanner | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Rich Man and the Tanner" | 478 | 478 | text unchanged |
| p-aesop-wolf-the-mother-and-her-child | The Wolf, the Mother, and Her Child | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf, the Mother, and Her Child" | 642 | 642 | text unchanged |
| p-aesop-old-woman-and-the-wine-jar | The Old Woman and the Wine-Jar | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Old Woman and the Wine-Jar" | 316 | 316 | text unchanged |
| p-aesop-lioness-and-the-vixen | The Lioness and the Vixen | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lioness and the Vixen" | 424 | 424 | text unchanged |
| p-aesop-viper-and-the-file | The Viper and the File | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Viper and the File" | 419 | 419 | moral set apart from the story |
| p-aesop-cat-and-the-cock | The Cat and the Cock | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Cat and the Cock" | 661 | 661 | moral set apart from the story |
| p-aesop-hare-and-the-tortoise | The Hare and the Tortoise | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hare and the Tortoise" | 728 | 728 | text unchanged |
| p-aesop-soldier-and-his-horse | The Soldier and His Horse | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Soldier and His Horse" | 858 | 858 | text unchanged |
| p-aesop-oxen-and-the-butchers | The Oxen and the Butchers | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Oxen and the Butchers" | 789 | 789 | text unchanged |
| p-aesop-wolf-and-the-lion | The Wolf and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Lion" | 415 | 415 | text unchanged |
| p-aesop-sheep-the-wolf-and-the-stag | The Sheep, the Wolf, and the Stag | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Sheep, the Wolf, and the Stag" | 447 | 447 | text unchanged |
| p-aesop-lion-and-the-three-bulls | The Lion and the Three Bulls | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion and the Three Bulls" | 574 | 574 | moral set apart from the story |
| p-aesop-horse-and-his-rider | The Horse and His Rider | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Horse and His Rider" | 446 | 446 | text unchanged |
| p-aesop-goat-and-the-vine | The Goat and the Vine | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Goat and the Vine" | 1438 | 417 | another fable cut off the end |
| p-aesop-two-pots | The Two Pots | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Two Pots" | - | 396 | new page; was run on inside p-aesop-goat-and-the-vine |
| p-aesop-old-hound | The Old Hound | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Old Hound" | - | 596 | new page; was run on inside p-aesop-goat-and-the-vine |
| p-aesop-clown-and-the-countryman | The Clown and the Countryman | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Clown and the Countryman" | 1686 | 1686 | text unchanged |
| p-aesop-lark-and-the-farmer | The Lark and the Farmer | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lark and the Farmer" | 956 | 956 | text unchanged |
| p-aesop-lion-and-the-ass | The Lion and the Ass | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion and the Ass" | 1181 | 611 | another fable cut off the end |
| p-aesop-prophet | The Prophet | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Prophet" | - | 557 | new page; was run on inside p-aesop-lion-and-the-ass |
| p-aesop-hound-and-the-hare | The Hound and the Hare | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hound and the Hare" | 444 | 444 | moral set apart from the story |
| p-aesop-lion-the-mouse-and-the-fox | The Lion, the Mouse, and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion, the Mouse, and the Fox" | 456 | 456 | text unchanged |
| p-aesop-trumpeter-taken-prisoner | The Trumpeter Taken Prisoner | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Trumpeter Taken Prisoner" | 442 | 442 | text unchanged |
| p-aesop-wolf-and-the-crane | The Wolf and the Crane | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Crane" | 547 | 547 | text unchanged |
| p-aesop-eagle-the-cat-and-the-wild-sow | The Eagle, the Cat, and the Wild Sow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle, the Cat, and the Wild Sow" | 1351 | 1351 | text unchanged |
| p-aesop-wolf-and-the-sheep | The Wolf and the Sheep | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Sheep" | 457 | 457 | text unchanged |
| p-aesop-tunny-fish-and-the-dolphin | The Tunny-Fish and the Dolphin | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Tunny-Fish and the Dolphin" | 522 | 522 | text unchanged |
| p-aesop-three-tradesmen | The Three Tradesmen | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Three Tradesmen" | 484 | 484 | text unchanged |
| p-aesop-mouse-and-the-bull | The Mouse and the Bull | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mouse and the Bull" | 706 | 706 | moral set apart from the story |
| p-aesop-hare-and-the-hound | The Hare and the Hound | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hare and the Hound" | 415 | 415 | text unchanged |
| p-aesop-town-mouse-and-the-country-mouse | The Town Mouse and the Country Mouse | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Town Mouse and the Country Mouse" | 1352 | 1352 | text unchanged |
| p-aesop-lion-and-the-bull | The Lion and the Bull | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion and the Bull" | 701 | 701 | moral set apart from the story |
| p-aesop-wolf-the-fox-and-the-ape | The Wolf, the Fox, and the Ape | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf, the Fox, and the Ape" | 407 | 407 | moral set apart from the story |
| p-aesop-eagle-and-the-cocks | The Eagle and the Cocks | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle and the Cocks" | 443 | 443 | text unchanged |
| p-aesop-escaped-jackdaw | The Escaped Jackdaw | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Escaped Jackdaw" | 587 | 587 | text unchanged |
| p-aesop-farmer-and-the-fox | The Farmer and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer and the Fox" | 499 | 499 | text unchanged |
| p-aesop-venus-and-the-cat | Venus and the Cat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Venus and the Cat" | 630 | 630 | text unchanged |
| p-aesop-crow-and-the-swan | The Crow and the Swan | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Crow and the Swan" | 516 | 516 | text unchanged |
| p-aesop-stag-with-one-eye | The Stag with One Eye | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Stag with One Eye" | 664 | 664 | text unchanged |
| p-aesop-fly-and-the-draught-mule | The Fly and the Draught-Mule | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fly and the Draught-Mule" | 410 | 410 | text unchanged |
| p-aesop-cock-and-the-jewel | The Cock and the Jewel | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Cock and the Jewel" | 298 | 298 | text unchanged |
| p-aesop-wolf-and-the-shepherd | The Wolf and the Shepherd | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Shepherd" | 651 | 651 | text unchanged |
| p-aesop-farmer-and-the-stork | The Farmer and the Stork | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer and the Stork" | 639 | 639 | text unchanged |
| p-aesop-charger-and-the-miller | The Charger and the Miller | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Charger and the Miller" | 681 | 681 | text unchanged |
| p-aesop-grasshopper-and-the-owl | The Grasshopper and the Owl | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Grasshopper and the Owl" | 986 | 986 | text unchanged |
| p-aesop-grasshopper-and-the-ants | The Grasshopper and the Ants | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Grasshopper and the Ants" | 692 | 692 | text unchanged |
| p-aesop-farmer-and-the-viper | The Farmer and the Viper | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer and the Viper" | 1043 | 401 | another fable cut off the end |
| p-aesop-two-frogs | The Two Frogs | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Two Frogs" | - | 627 | new page; was run on inside p-aesop-farmer-and-the-viper |
| p-aesop-cobbler-turned-doctor | The Cobbler Turned Doctor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Cobbler Turned Doctor" | 957 | 957 | text unchanged |
| p-aesop-ass-the-cock-and-the-lion | The Ass, the Cock, and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass, the Cock, and the Lion" | 748 | 748 | text unchanged |
| p-aesop-belly-and-the-members | The Belly and the Members | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Belly and the Members" | 619 | 619 | text unchanged |
| p-aesop-bald-man-and-the-fly | The Bald Man and the Fly | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bald Man and the Fly" | 552 | 552 | text unchanged |
| p-aesop-ass-and-the-wolf | The Ass and the Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and the Wolf" | 880 | 880 | text unchanged |
| p-aesop-monkey-and-the-camel | The Monkey and the Camel | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Monkey and the Camel" | 491 | 491 | text unchanged |
| p-aesop-sick-man-and-the-doctor | The Sick Man and the Doctor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Sick Man and the Doctor" | 731 | 731 | text unchanged |
| p-aesop-travellers-and-the-plane-tree | The Travellers and the Plane-Tree | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Travellers and the Plane-Tree" | 705 | 705 | text unchanged |
| p-aesop-flea-and-the-ox | The Flea and the Ox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Flea and the Ox" | 597 | 597 | text unchanged |
| p-aesop-birds-the-beasts-and-the-bat | The Birds, the Beasts, and the Bat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Birds, the Beasts, and the Bat" | 590 | 590 | text unchanged |
| p-aesop-man-and-his-two-sweethearts | The Man and His Two Sweethearts | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Man and His Two Sweethearts" | 536 | 536 | last sentence was shown as a moral; back in the story |
| p-aesop-eagle-the-jackdaw-and-the-shepherd | The Eagle, the Jackdaw, and the Shepherd | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle, the Jackdaw, and the Shepherd" | 939 | 939 | text unchanged |
| p-aesop-wolf-and-the-boy | The Wolf and the Boy | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Boy" | 721 | 721 | text unchanged |
| p-aesop-miller-his-son-and-their-ass | The Miller, His Son, and Their Ass | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Miller, His Son, and Their Ass" | 2188 | 2188 | text unchanged |
| p-aesop-stag-and-the-vine | The Stag and the Vine | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Stag and the Vine" | 634 | 634 | text unchanged |
| p-aesop-lamb-chased-by-a-wolf | The Lamb Chased by a Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lamb Chased by a Wolf" | 335 | 335 | text unchanged |
| p-aesop-archer-and-the-lion | The Archer and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Archer and the Lion" | 778 | 778 | text unchanged |
| p-aesop-wolf-and-the-goat | The Wolf and the Goat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Goat" | 990 | 477 | another fable cut off the end |
| p-aesop-sick-stag | The Sick Stag | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Sick Stag" | - | 498 | new page; was run on inside p-aesop-wolf-and-the-goat |
| p-aesop-ass-and-the-mule | The Ass and the Mule | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and the Mule" | 890 | 890 | text unchanged |
| p-aesop-brother-and-sister | Brother and Sister | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Brother and Sister" | 880 | 880 | text unchanged |
| p-aesop-heifer-and-the-ox | The Heifer and the Ox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Heifer and the Ox" | 513 | 513 | text unchanged |
| p-aesop-kingdom-of-the-lion | The Kingdom of the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Kingdom of the Lion" | 561 | 561 | text unchanged |
| p-aesop-ass-and-his-driver | The Ass and His Driver | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and His Driver" | 497 | 497 | text unchanged |
| p-aesop-lion-and-the-hare | The Lion and the Hare | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion and the Hare" | 526 | 526 | text unchanged |
| p-aesop-wolves-and-the-dogs | The Wolves and the Dogs | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolves and the Dogs" | 786 | 786 | text unchanged |
| p-aesop-bull-and-the-calf | The Bull and the Calf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bull and the Calf" | 326 | 326 | text unchanged |
| p-aesop-trees-and-the-axe | The Trees and the Axe | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Trees and the Axe" | 1183 | 582 | another fable cut off the end |
| p-aesop-astronomer | The Astronomer | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Astronomer" | - | 585 | new page; was run on inside p-aesop-trees-and-the-axe |
| p-aesop-labourer-and-the-snake | The Labourer and the Snake | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Labourer and the Snake" | 683 | 683 | text unchanged |
| p-aesop-cage-bird-and-the-bat | The Cage-Bird and the Bat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Cage-Bird and the Bat" | 692 | 692 | text unchanged |
| p-aesop-ass-and-his-purchaser | The Ass and His Purchaser | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and His Purchaser" | 822 | 822 | text unchanged |
| p-aesop-kid-and-the-wolf | The Kid and the Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Kid and the Wolf" | 811 | 811 | text unchanged |
| p-aesop-debtor-and-his-sow | The Debtor and His Sow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Debtor and His Sow" | 831 | 831 | text unchanged |
| p-aesop-bald-huntsman | The Bald Huntsman | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bald Huntsman" | 431 | 431 | text unchanged |
| p-aesop-herdsman-and-the-lost-bull | The Herdsman and the Lost Bull | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Herdsman and the Lost Bull" | 1133 | 607 | another fable cut off the end |
| p-aesop-mule | The Mule | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Mule" | - | 516 | new page; was run on inside p-aesop-herdsman-and-the-lost-bull |
| p-aesop-hound-and-the-fox | The Hound and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hound and the Fox" | 440 | 440 | text unchanged |
| p-aesop-father-and-his-daughters | The Father and His Daughters | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Father and His Daughters" | 931 | 931 | text unchanged |
| p-aesop-thief-and-the-innkeeper | The Thief and the Innkeeper | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Thief and the Innkeeper" | 1711 | 1711 | text unchanged |
| p-aesop-pack-ass-and-the-wild-ass | The Pack-Ass and the Wild Ass | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Pack-Ass and the Wild Ass" | 590 | 590 | text unchanged |
| p-aesop-ass-and-his-masters | The Ass and His Masters | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and His Masters" | 852 | 852 | text unchanged |
| p-aesop-pack-ass-the-wild-ass-and-the-lion | The Pack-Ass, the Wild Ass, and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Pack-Ass, the Wild Ass, and the Lion" | 1379 | 762 | another fable cut off the end; moral was "You may punish a thief, but his bent remains.", which belongs to the next fable |
| p-aesop-ant | The Ant | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ant" | - | 608 | new page; was run on inside p-aesop-pack-ass-the-wild-ass-and-the-lion |
| p-aesop-frogs-and-the-well | The Frogs and the Well | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Frogs and the Well" | 530 | 530 | text unchanged |
| p-aesop-crab-and-the-fox | The Crab and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Crab and the Fox" | 442 | 442 | text unchanged |
| p-aesop-fox-and-the-grasshopper | The Fox and the Grasshopper | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Grasshopper" | 636 | 636 | text unchanged |
| p-aesop-farmer-his-boy-and-the-rooks | The Farmer, His Boy, and the Rooks | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer, His Boy, and the Rooks" | 1130 | 1130 | text unchanged |
| p-aesop-ass-and-the-dog | The Ass and the Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass and the Dog" | 761 | 761 | text unchanged |
| p-aesop-ass-carrying-the-image | The Ass Carrying the Image | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ass Carrying the Image" | 791 | 791 | text unchanged |
| p-aesop-athenian-and-the-theban | The Athenian and the Theban | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Athenian and the Theban" | 975 | 975 | text unchanged |
| p-aesop-goatherd-and-the-goat | The Goatherd and the Goat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Goatherd and the Goat" | 495 | 495 | text unchanged |
| p-aesop-sheep-and-the-dog | The Sheep and the Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Sheep and the Dog" | 838 | 838 | text unchanged |
| p-aesop-shepherd-and-the-wolf | The Shepherd and the Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Shepherd and the Wolf" | 863 | 863 | text unchanged |
| p-aesop-lion-jupiter-and-the-elephant | The Lion, Jupiter, and the Elephant | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion, Jupiter, and the Elephant" | 1130 | 1130 | text unchanged |
| p-aesop-pig-and-the-sheep | The Pig and the Sheep | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Pig and the Sheep" | 512 | 512 | text unchanged |
| p-aesop-gardener-and-his-dog | The Gardener and His Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Gardener and His Dog" | 553 | 553 | text unchanged |
| p-aesop-rivers-and-the-sea | The Rivers and the Sea | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Rivers and the Sea" | 351 | 351 | text unchanged |
| p-aesop-lion-in-love | The Lion in Love | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion in Love" | 1280 | 651 | another fable cut off the end |
| p-aesop-bee-keeper | The Bee-Keeper | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bee-Keeper" | - | 613 | new page; was run on inside p-aesop-lion-in-love |
| p-aesop-wolf-and-the-horse | The Wolf and the Horse | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and the Horse" | 501 | 501 | text unchanged |
| p-aesop-bat-the-bramble-and-the-seagull | The Bat, the Bramble, and the Seagull | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Bat, the Bramble, and the Seagull" | 878 | 878 | text unchanged |
| p-aesop-dog-and-the-wolf | The Dog and the Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dog and the Wolf" | 798 | 798 | text unchanged |
| p-aesop-wasp-and-the-snake | The Wasp and the Snake | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wasp and the Snake" | 439 | 439 | text unchanged |
| p-aesop-eagle-and-the-beetle | The Eagle and the Beetle | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle and the Beetle" | 1217 | 1217 | moral set apart from the story |
| p-aesop-fowler-and-the-lark | The Fowler and the Lark | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fowler and the Lark" | 594 | 594 | text unchanged |
| p-aesop-fisherman-piping | The Fisherman Piping | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fisherman Piping" | 562 | 562 | text unchanged |
| p-aesop-weasel-and-the-man | The Weasel and the Man | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Weasel and the Man" | 542 | 542 | text unchanged |
| p-aesop-ploughman-the-ass-and-the-ox | The Ploughman, the Ass, and the Ox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ploughman, the Ass, and the Ox" | 425 | 425 | text unchanged |
| p-aesop-demades-and-his-fable | Demades and His Fable | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Demades and His Fable" | 624 | 624 | Æ written Ae |
| p-aesop-monkey-and-the-dolphin | The Monkey and the Dolphin | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Monkey and the Dolphin" | 1042 | 1042 | text unchanged |
| p-aesop-crow-and-the-snake | The Crow and the Snake | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Crow and the Snake" | 393 | 393 | text unchanged |
| p-aesop-dogs-and-the-fox | The Dogs and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dogs and the Fox" | 241 | 241 | text unchanged |
| p-aesop-nightingale-and-the-hawk | The Nightingale and the Hawk | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Nightingale and the Hawk" | 553 | 553 | text unchanged |
| p-aesop-rose-and-the-amaranth | The Rose and the Amaranth | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Rose and the Amaranth" | 425 | 425 | text unchanged |
| p-aesop-man-the-horse-the-ox-and-the-dog | The Man, the Horse, the Ox, and the Dog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Man, the Horse, the Ox, and the Dog" | 988 | 988 | text unchanged |
| p-aesop-wolves-the-sheep-and-the-ram | The Wolves, the Sheep, and the Ram | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolves, the Sheep, and the Ram" | 1135 | 410 | another fable cut off the end |
| p-aesop-swan | The Swan | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Swan" | - | 715 | new page; was run on inside p-aesop-wolves-the-sheep-and-the-ram |
| p-aesop-snake-and-jupiter | The Snake and Jupiter | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Snake and Jupiter" | 472 | 472 | text unchanged |
| p-aesop-wolf-and-his-shadow | The Wolf and His Shadow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wolf and His Shadow" | 508 | 508 | text unchanged |
| p-aesop-ploughman-and-the-wolf | The Ploughman and the Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Ploughman and the Wolf" | 638 | 638 | text unchanged |
| p-aesop-mercury-and-the-man-bitten-by-an-ant | Mercury and the Man Bitten by an Ant | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Mercury and the Man Bitten by an Ant" | 1433 | 562 | another fable cut off the end |
| p-aesop-wily-lion | The Wily Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Wily Lion" | - | 856 | new page; was run on inside p-aesop-mercury-and-the-man-bitten-by-an-ant |
| p-aesop-parrot-and-the-cat | The Parrot and the Cat | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Parrot and the Cat" | 769 | 769 | text unchanged |
| p-aesop-stag-and-the-lion | The Stag and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Stag and the Lion" | 1199 | 325 | another fable cut off the end; moral was "Do not promise more than you can perform.", which belongs to the next fable |
| p-aesop-impostor | The Impostor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Impostor" | - | 860 | new page; was run on inside p-aesop-stag-and-the-lion |
| p-aesop-dogs-and-the-hides | The Dogs and the Hides | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dogs and the Hides" | 354 | 354 | text unchanged |
| p-aesop-lion-the-fox-and-the-ass | The Lion, the Fox, and the Ass | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion, the Fox, and the Ass" | 705 | 705 | text unchanged |
| p-aesop-fowler-the-partridge-and-the-cock | The Fowler, the Partridge, and the Cock | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fowler, the Partridge, and the Cock" | 858 | 858 | text unchanged |
| p-aesop-gnat-and-the-lion | The Gnat and the Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Gnat and the Lion" | 842 | 842 | text unchanged |
| p-aesop-farmer-and-his-dogs | The Farmer and His Dogs | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Farmer and His Dogs" | 514 | 514 | text unchanged |
| p-aesop-eagle-and-the-fox | The Eagle and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Eagle and the Fox" | 1232 | 1232 | text unchanged |
| p-aesop-butcher-and-his-customers | The Butcher and His Customers | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Butcher and His Customers" | 641 | 641 | text unchanged |
| p-aesop-hercules-and-minerva | Hercules and Minerva | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Hercules and Minerva" | 698 | 698 | text unchanged |
| p-aesop-fox-who-served-a-lion | The Fox Who Served a Lion | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox Who Served a Lion" | 598 | 598 | text unchanged |
| p-aesop-quack-doctor | The Quack Doctor | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Quack Doctor" | 1280 | 1280 | text unchanged |
| p-aesop-lion-the-wolf-and-the-fox | The Lion, the Wolf, and the Fox | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion, the Wolf, and the Fox" | 1152 | 1152 | text unchanged |
| p-aesop-hercules-and-plutus | Hercules and Plutus | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Hercules and Plutus" | 622 | 622 | text unchanged |
| p-aesop-fox-and-the-leopard | The Fox and the Leopard | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Leopard" | 259 | 259 | text unchanged |
| p-aesop-fox-and-the-hedgehog | The Fox and the Hedgehog | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Hedgehog" | 746 | 746 | text unchanged |
| p-aesop-crow-and-the-raven | The Crow and the Raven | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Crow and the Raven" | 1278 | 700 | another fable cut off the end |
| p-aesop-witch | The Witch | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Witch" | - | 567 | new page; was run on inside p-aesop-crow-and-the-raven |
| p-aesop-old-man-and-death | The Old Man and Death | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Old Man and Death" | 1478 | 568 | another fable cut off the end |
| p-aesop-miser | The Miser | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Miser" | - | 899 | new page; was run on inside p-aesop-old-man-and-death |
| p-aesop-foxes-and-the-river | The Foxes and the River | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Foxes and the River" | 753 | 753 | text unchanged |
| p-aesop-horse-and-the-stag | The Horse and the Stag | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Horse and the Stag" | 686 | 686 | text unchanged |
| p-aesop-fox-and-the-bramble | The Fox and the Bramble | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Bramble" | 422 | 422 | text unchanged |
| p-aesop-fox-and-the-snake | The Fox and the Snake | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Fox and the Snake" | 301 | 301 | text unchanged |
| p-aesop-lion-the-fox-and-the-stag | The Lion, the Fox, and the Stag | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Lion, the Fox, and the Stag" | 2520 | 2520 | text unchanged |
| p-aesop-man-who-lost-his-spade | The Man Who Lost His Spade | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Man Who Lost His Spade" | 939 | 939 | text unchanged |
| p-aesop-partridge-and-the-fowler | The Partridge and the Fowler | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Partridge and the Fowler" | 407 | 407 | text unchanged |
| p-aesop-runaway-slave | The Runaway Slave | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Runaway Slave" | 376 | 376 | text unchanged |
| p-aesop-hunter-and-the-woodman | The Hunter and the Woodman | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hunter and the Woodman" | 477 | 477 | text unchanged |
| p-aesop-serpent-and-the-eagle | The Serpent and the Eagle | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Serpent and the Eagle" | 714 | 714 | text unchanged |
| p-aesop-rogue-and-the-oracle | The Rogue and the Oracle | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Rogue and the Oracle" | 673 | 673 | text unchanged |
| p-aesop-horse-and-the-ass | The Horse and the Ass | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Horse and the Ass" | 604 | 604 | text unchanged |
| p-aesop-dog-chasing-a-wolf | The Dog Chasing a Wolf | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Dog Chasing a Wolf" | 418 | 418 | text unchanged |
| p-aesop-grief-and-his-due | Grief and His Due | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Grief and His Due" | 680 | 680 | text unchanged |
| p-aesop-hawk-the-kite-and-the-pigeons | The Hawk, the Kite, and the Pigeons | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hawk, the Kite, and the Pigeons" | 325 | 325 | text unchanged |
| p-aesop-woman-and-the-farmer | The Woman and the Farmer | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Woman and the Farmer" | 1090 | 1090 | text unchanged |
| p-aesop-prometheus-and-the-making-of-man | Prometheus and the Making of Man | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "Prometheus and the Making of Man" | 384 | 384 | text unchanged |
| p-aesop-swallow-and-the-crow | The Swallow and the Crow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Swallow and the Crow" | 405 | 405 | text unchanged |
| p-aesop-hunter-and-the-horseman | The Hunter and the Horseman | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Hunter and the Horseman" | 649 | 649 | text unchanged |
| p-aesop-goatherd-and-the-wild-goats | The Goatherd and the Wild Goats | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Goatherd and the Wild Goats" | 1271 | 1271 | text unchanged |
| p-aesop-nightingale-and-the-swallow | The Nightingale and the Swallow | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Nightingale and the Swallow" | 457 | 457 | moral set apart from the story |
| p-aesop-traveller-and-fortune | The Traveller and Fortune | V. S. Vernon Jones, Aesop's Fables, 1912 | Project Gutenberg ebook 11339, "The Traveller and Fortune" | 417 | 417 | text unchanged |
