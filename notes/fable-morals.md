# Fable morals

## 8 November 2026: a moral only where an edition prints one

The owner, 8 November 2026: "Only when an edition prints one, but try to find the ones missing somewhere." The 77 lessons written for the site on 7 November are gone. For each of the 77 fables I looked for a moral in other public-domain English editions, matching each fable by its story, not only its title, and found one for 28. The other 49 show no moral. `scripts/import-aesop-parables.mjs` writes the morals from `scripts/lib/aesop-editions.mjs`, and `npm run parables` (section C) holds every moral shown to the edition that prints it.

Every moral is copied word for word, through the same plain-keyboard rules as the texts. L'Estrange's of 1692 keeps its own spelling and capitals ("Mony", "then" for than, "they'l"); only the long s is printed as s. Riley prints the words he supplied in italics, which are kept as ordinary words, as italics are everywhere else. Three of L'Estrange's morals end on a comma, a semicolon or no stop at all (The Sick Man and the Doctor, The Snake and Jupiter, The Eagle and His Captor); here each ends with a period.

| Route | Parables |
| --- | ---: |
| The text's own edition prints its moral | 91 |
| Borrowed from another public-domain edition, on 7 November | 119 |
| Borrowed from another public-domain edition, on 8 November | 28 |
| No edition I could check prints one, so none is shown | 49 |

A fable whose moral went or changed carries `changed: "2026-11-08"`. A moral is typed as the fable's second paragraph, so a typed mark made on the old text no longer marks it, and goes quietly the next time the fable's page or the parables list is opened (`engine/stale-marks.js`). A place kept in the fable to resume from is already ignored when the text's length changes (`engine/resume-spot.js`).

## Where the 8 November morals were found

| Edition | Where to check it | Morals |
| --- | --- | ---: |
| Sir Roger L'Estrange, *Fables of Aesop and Other Eminent Mythologists*, R. Sare, London, 1692 | Internet Archive fablesofsopoth00lest; every moral read from the page image, since the scan's text is poor | 18 |
| Henry Thomas Riley, *The Fables of Phaedrus*, literally translated, George Bell and Sons, London, 1887 (with the fables of unknown authors he prints after Phaedrus) | Project Gutenberg ebook 25512 | 7 |
| *The Fables of Aesop*, translated by Samuel Croxall, with new applications, morals, etc. by George Fyler Townsend, second edition, Frederick Warne, London, 1869 | Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend | 3 |

| Fable | id | Moral | Where |
| --- | --- | --- | --- |
| The Dog and the Sow | p-aesop-dog-and-the-sow | The Question among all sorts of Competitors is not Who does Most, but who does Best. | R. Sare, London, 1692, Fable 153, "A Sow and a Bitch", page 138, Internet Archive fablesofsopoth00lest |
| The Moon and Her Mother | p-aesop-moon-and-her-mother | 'Tis the Humour of many People, to be perpetually Longing for something or other that's not to be had. | R. Sare, London, 1692, Fable 425, "The Moon Begs a New Gown", page 400, Internet Archive fablesofsopoth00lest |
| The Frogs' Complaint Against the Sun | p-aesop-frogs-complaint-against-the-sun | We take many things at First Blush, for Blessings, that upon Second Thoughts we find would be most Pernicious to us. | R. Sare, London, 1692, Fable 405, "The Frogs and the Sun", page 380, Internet Archive fablesofsopoth00lest |
| The Swollen Fox | p-aesop-swollen-fox | Temperance keeps the Whole Man in Order, and in a Good Disposition, either for Thought or Action, but the Indulging of the Appetite brings a Clog, both upon the Body and Mind. | R. Sare, London, 1692, Fable 55, "A Fox and a Weasel", page 55, Internet Archive fablesofsopoth00lest |
| The Jackdaw and the Pigeons | p-aesop-jackdaw-and-the-pigeons | He that Trims betwixt Two Interests, loses himself with Both, when he comes to be Detected, for being True to Neither. | R. Sare, London, 1692, Fable 181, "A Daw and Pigeons", page 151, Internet Archive fablesofsopoth00lest |
| Jupiter and the Tortoise | p-aesop-jupiter-and-the-tortoise | There's a Retreat of Sloth and Affectation, as well as of Choice and Virtue; and a Beggar may be as Proud and as Happy too in a Cottage, as a Prince in a Palace. | R. Sare, London, 1692, Fable 185, "Jupiter's Wedding", page 155, Internet Archive fablesofsopoth00lest |
| The Two Bags | p-aesop-two-bags | Every Man Living is Partial in his own Case; but it is the Humour of Mankind to have our Neighbours Faults always in our Eye, and to cast our own over our Shoulders, out of Sight. | R. Sare, London, 1692, Fable 388, "Jupiter's Two Wallets", page 361, Internet Archive fablesofsopoth00lest |
| The Eagle and His Captor | p-aesop-eagle-and-his-captor | Persons and Humours may be Jumbled and Disguis'd, but Nature is like Quicksilver, that will never be Kill'd. | R. Sare, London, 1692, Fable 107, "An Eagle and a Man", page 101, Internet Archive fablesofsopoth00lest |
| The Man and the Image | p-aesop-man-and-the-image | Most People, Clergy as well as Laity, Accommodate their Religion to their Profit, and reckon that to be the best Church that there's most to be got by. | R. Sare, London, 1692, Fable 105, "A Man and a Wooden God", page 99, Internet Archive fablesofsopoth00lest |
| The Image-Seller | p-aesop-image-seller | Ready Mony goes as far in Religion as in Trade: People are willing to Keep what they Have, and to get what they Can, without Launching out into Lives, and Uncertainties. They are well enough Content to deal in the Sale of Reversions, but they do not much care for Buying them. | R. Sare, London, 1692, Fable 446, "An Image Expos'd to Sale", page 423, Internet Archive fablesofsopoth00lest |
| The Prophet | p-aesop-prophet | There needs no more than Impudence and Ignorance, on the One Side, and a Superstitious Credulity on the Other, to the Setting up of a Fortune Teller. | R. Sare, London, 1692, Fable 92, "A Fortune-Teller", page 88, Internet Archive fablesofsopoth00lest |
| The Sick Man and the Doctor | p-aesop-sick-man-and-the-doctor | A Death-bed Flattery is the Worst of Treacheries. | R. Sare, London, 1692, Fable 95, "A Doctor and his Patient", page 89, Internet Archive fablesofsopoth00lest |
| Demades and His Fable | p-aesop-demades-and-his-fable | People are sooner Reclaim'd by the Side-Wind of a Surprize, then by Downright Admonition and Councel; for they'l lend an Ear to a Parable when Nothing else will Down with them. | R. Sare, London, 1692, Fable 253, "Demades the Orator", page 219, Internet Archive fablesofsopoth00lest |
| The Snake and Jupiter | p-aesop-snake-and-jupiter | The putting up of One Affront draws on Another. | R. Sare, London, 1692, Fable 285, "A Snake to Jupiter", page 249, Internet Archive fablesofsopoth00lest |
| The Lion, the Wolf, and the Fox | p-aesop-lion-the-wolf-and-the-fox | The Bus'ness of a Pickthank is the Basest of Offices, but yet Diverting enough sometimes, when One Rascal happens to be Encounter'd with Another. | R. Sare, London, 1692, Fable 156, "A Lyon, Fox, and a Wolfe", page 141, Internet Archive fablesofsopoth00lest |
| The Witch | p-aesop-witch | There needs no more than Impudence and Ignorance, on the One Side, and a Superstitious Credulity on the Other, to the Setting up of a Fortune Teller. | R. Sare, London, 1692, Fable 93, "A Cunning Woman", page 88, Internet Archive fablesofsopoth00lest |
| The Fox and the Bramble | p-aesop-fox-and-the-bramble | There are some Malicious Natures that Place all their Delight in doing Ill Turns, and That Man is hard put to't, that is first brought into a Distress, and then forc'd to Fly to such People for Relief. | R. Sare, London, 1692, Fable 102, "A Fox and a Bramble", page 97, Internet Archive fablesofsopoth00lest |
| The Rogue and the Oracle | p-aesop-rogue-and-the-oracle | Presumption leades People to Infidelity in a Trice, and so by Insensible Degrees to Atheism: for when Men have once cast off a Reverence for Religion, they are come within One Step of Laughing at it. | R. Sare, London, 1692, Fable 86, "An Impostor to the Oracle", page 83, Internet Archive fablesofsopoth00lest |
| The Apes and the Two Travellers | p-aesop-apes-and-the-two-travellers | A courtly lie is praised by the wicked; plain-spoken truth brings destruction on the good. | Project Gutenberg ebook 25512, "The Truthful Man, the Liar, and the Apes" |
| The Fly and the Draught-Mule | p-aesop-fly-and-the-draught-mule | In this Fable, he may be deservedly ridiculed, who, without any strength, gives utterance to vain threats. | Project Gutenberg ebook 25512, "The Fly and the Mule" |
| The Charger and the Miller | p-aesop-charger-and-the-miller | Whatever happens, we must bear it with equanimity. | Project Gutenberg ebook 25512, "The Chariot-Horse Sold for the Mill" |
| The Cobbler Turned Doctor | p-aesop-cobbler-turned-doctor | This, I should say with good reason, is aimed at those through whose folly impudence makes a profit. | Project Gutenberg ebook 25512, "The Cobbler Turned Physician" |
| Brother and Sister | p-aesop-brother-and-sister | Warned by this lesson, often examine yourself. | Project Gutenberg ebook 25512, "The Brother and Sister" |
| The Weasel and the Man | p-aesop-weasel-and-the-man | Those persons ought to recognize this as applicable to themselves, whose object is private advantage, and who boast to the unthinking of an unreal merit. | Project Gutenberg ebook 25512, "The Man and the Weasel" |
| Hercules and Plutus | p-aesop-hercules-and-plutus | Riches are deservedly despised by a man of worth, because a well-stored chest intercepts praise from its true objects. | Project Gutenberg ebook 25512, "Hercules and Plutus" |
| The Tunny-Fish and the Dolphin | p-aesop-tunny-fish-and-the-dolphin | Revenge is sweet. | Frederick Warne, London, 1869 second edition, "The Flying-Fish and the Dolphin", page 223, Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend |
| The Belly and the Members | p-aesop-belly-and-the-members | None for themselves are born. | Frederick Warne, London, 1869 second edition, "The Belly and the Members", page 122, Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend |
| The Ass and the Mule | p-aesop-ass-and-the-mule | A small unkindness is a great offence. | Frederick Warne, London, 1869 second edition, "The Horse and the Loaded Ass", page 240, Internet Archive the_fables_of_aesop_1869-geo_fyler_townsend |

Told differently, matched by their story. Each of these tells the same story as ours with one figure changed, and its moral is about that story; they are listed so the owner can drop any of them.

- **The Swollen Fox** (p-aesop-swollen-fox): L'Estrange's fox gets into a hen-roost, and a weasel tells him to wait; ours, into a hollow tree, and another fox tells him.
- **The Tunny-Fish and the Dolphin** (p-aesop-tunny-fish-and-the-dolphin): Croxall's fish is a flying-fish; the chase, the shore and the last words are ours.
- **The Ass and the Mule** (p-aesop-ass-and-the-mule): Croxall's is a horse who will not share the ass's load; ours is a mule. The story and its end are the same.
- **The Charger and the Miller** (p-aesop-charger-and-the-miller): Phaedrus's horse raced chariots and is sold to the mill; ours went to war. The story is the same; Phaedrus has no miller to answer him.

Morals L'Estrange sets after a run of fables, for all of them:

- **The Prophet** (p-aesop-prophet): L'Estrange sets one moral after three fables about fortune-tellers (92 to 94); this is the first.
- **The Witch** (p-aesop-witch): The same moral of three fables as The Prophet; this is the second.
- **The Snake and Jupiter** (p-aesop-snake-and-jupiter): L'Estrange sets one moral after two fables (284 and 285); this is the second.

## The fables with no moral

No edition I could check prints a moral for these 49. Each shows no moral: its page, the practice page, the results card, the reader, a shared run and its link-preview card show the story alone.

| Fable | id |
| --- | --- |
| The Goods and the Ills | p-aesop-goods-and-the-ills |
| The Dolphins, the Whales, and the Sprat | p-aesop-dolphins-the-whales-and-the-sprat |
| The Boy and the Snails | p-aesop-boy-and-the-snails |
| The Lamp | p-aesop-lamp |
| The Owl and the Birds | p-aesop-owl-and-the-birds |
| The Olive-Tree and the Fig-Tree | p-aesop-olive-tree-and-the-fig-tree |
| The Walnut-Tree | p-aesop-walnut-tree |
| The Shipwrecked Man and the Sea | p-aesop-shipwrecked-man-and-the-sea |
| Mercury and the Tradesmen | p-aesop-mercury-and-the-tradesmen |
| The Rich Man and the Tanner | p-aesop-rich-man-and-the-tanner |
| The Horse and His Rider | p-aesop-horse-and-his-rider |
| The Hare and the Hound | p-aesop-hare-and-the-hound |
| The Escaped Jackdaw | p-aesop-escaped-jackdaw |
| The Flea and the Ox | p-aesop-flea-and-the-ox |
| The Wolf and the Boy | p-aesop-wolf-and-the-boy |
| The Kingdom of the Lion | p-aesop-kingdom-of-the-lion |
| The Lion and the Hare | p-aesop-lion-and-the-hare |
| The Debtor and His Sow | p-aesop-debtor-and-his-sow |
| The Hound and the Fox | p-aesop-hound-and-the-fox |
| The Father and His Daughters | p-aesop-father-and-his-daughters |
| The Fox and the Grasshopper | p-aesop-fox-and-the-grasshopper |
| The Farmer, His Boy, and the Rooks | p-aesop-farmer-his-boy-and-the-rooks |
| The Ass and the Dog | p-aesop-ass-and-the-dog |
| The Athenian and the Theban | p-aesop-athenian-and-the-theban |
| The Sheep and the Dog | p-aesop-sheep-and-the-dog |
| The Lion, Jupiter, and the Elephant | p-aesop-lion-jupiter-and-the-elephant |
| The Gardener and His Dog | p-aesop-gardener-and-his-dog |
| The Wasp and the Snake | p-aesop-wasp-and-the-snake |
| The Fowler and the Lark | p-aesop-fowler-and-the-lark |
| The Ploughman, the Ass, and the Ox | p-aesop-ploughman-the-ass-and-the-ox |
| The Rose and the Amaranth | p-aesop-rose-and-the-amaranth |
| The Man, the Horse, the Ox, and the Dog | p-aesop-man-the-horse-the-ox-and-the-dog |
| The Swan | p-aesop-swan |
| The Ploughman and the Wolf | p-aesop-ploughman-and-the-wolf |
| Mercury and the Man Bitten by an Ant | p-aesop-mercury-and-the-man-bitten-by-an-ant |
| The Wily Lion | p-aesop-wily-lion |
| The Parrot and the Cat | p-aesop-parrot-and-the-cat |
| Hercules and Minerva | p-aesop-hercules-and-minerva |
| The Quack Doctor | p-aesop-quack-doctor |
| The Foxes and the River | p-aesop-foxes-and-the-river |
| The Fox and the Snake | p-aesop-fox-and-the-snake |
| The Man Who Lost His Spade | p-aesop-man-who-lost-his-spade |
| The Runaway Slave | p-aesop-runaway-slave |
| The Dog Chasing a Wolf | p-aesop-dog-chasing-a-wolf |
| Grief and His Due | p-aesop-grief-and-his-due |
| The Woman and the Farmer | p-aesop-woman-and-the-farmer |
| Prometheus and the Making of Man | p-aesop-prometheus-and-the-making-of-man |
| The Swallow and the Crow | p-aesop-swallow-and-the-crow |
| The Hunter and the Horseman | p-aesop-hunter-and-the-horseman |

## Where I looked

- Already checked on 7 November and checked again where a story matched: Townsend (Project Gutenberg 21, and his 1867 Routledge printing at the Internet Archive, threehundredaeso00weir, which confirms that the sentences ending some of his fables, such as "So desiring two objects, he obtained neither", run on in the story's paragraph and are not set apart as morals), *The Aesop for Children* (19994), Jacobs (28), Lovell (18732) and Thomas James (the 1882 John Murray printing).
- L'Estrange (1692): his 500 fables were searched in the scan's text by the words of each story, and every moral taken was read from the page image. Fables he tells with a different story are not used: his Walnut-Tree is about a proverb, his Swallow and Crow about beauty, his Swan about a swan saved by its song, his Two Frogs about looking before leaping. His Swallow and Other Birds tells our Owl and the Birds with a swallow and hemp-seed; it is a different fable in the Greek collections, so the Owl has no moral.
- Croxall: the 1814 Chiswick printing (Project Gutenberg 39187) and the Bewick editions (60004, 60874) print long applications, not morals; Townsend's 1869 revision of Croxall sets a short moral before each application, and three of its fables are ours.
- Riley's Phaedrus (25512): Phaedrus states his moral in a line of its own before or after the fable; seven of his are ours. Christopher Smart's verse Phaedrus, in the same ebook, was not used, since Riley's prose is closer to ours.
- Samuel Richardson's *Aesop's Fables* (York, 1790; Internet Archive aesopsfableswith00aeso) takes its fables from L'Estrange and adds none of ours that L'Estrange lacks.
- James Ross's *Select Fables of Aesop* with an English translation (Philadelphia, 1814) and *The Talking Beasts* (Project Gutenberg 13815) hold none of the fables still without a moral.
- *The Baby's Own Aesop* (Project Gutenberg 25433) rhymes its morals for the famous fables only.
- Not used: Caxton's translation of 1484 (in Jacobs's edition of 1889). Its spelling is late Middle English ("For he that wyll..."), and the site's plain-key rules change print conventions only, never spelling, so its morals could not be copied word for word.
- HathiTrust could not be reached from the machine I worked on (it refused every request), so nothing there was checked.

## 7 November 2026: the morals borrowed then

No moral needed moving out of a text: the 13 that had been typed as part of the story were set apart on 2 November (notes/parables-sources.md), and every text is still word for word its edition. A few texts end on a sentence that does the work of a moral but belongs to the story in print (below).

Borrowed morals, by edition:

| Edition | Where to check it | Morals lent |
| --- | --- | ---: |
| George Fyler Townsend, *Three Hundred Aesop's Fables*, 1867 | Project Gutenberg ebook 21 | 37 |
| *The Aesop for Children*, illustrated by Milo Winter, 1919 | Project Gutenberg ebook 19994 | 35 |
| *Aesop's Fables: A New Revised Version from Original Sources*, Frank F. Lovell and Company, New York, 1884 | Project Gutenberg ebook 18732 | 28 |
| Joseph Jacobs, *The Fables of Aesop*, 1894 | Project Gutenberg ebook 28 | 13 |
| Thomas James, *Aesop's Fables: A New Version*, 1848 | the John Murray printing of 1882 at the Internet Archive (aesopsfablesnewv00rcla), each moral checked against the 1898 printing (aesopsfablesnewv1898jame) | 6 |

Lovell's edition is new to the site. It names no translator; it revises Townsend's text and sets a moral under nearly every fable, often where Townsend's has none. Published in New York in 1884, it is public domain in the United States.

How a moral was chosen: for each fable, every edition's telling of the same fable was found by its title and by the words of its story, and read against ours. Of those that print a moral, the one whose telling is closest to ours lends it, preferring, when two are about as close, Townsend, then The Aesop for Children, then Jacobs, then Lovell. Thomas James is not in Project Gutenberg, so he lends only where no other edition has a moral. Each moral is copied word for word, through the same plain-keyboard rules as the texts (curly quotes become straight ones, and so on). Jacobs puts some morals in quotation marks; they keep them.

## Doubtful, for the owner

- **The Boy Who Cried Wolf** (p-aesop-boy-wolf): Thomas James sets no moral apart, and ends his story on one: "So the Boy learned, when it was too late, that liars are not believed even when they tell the truth." The text keeps that sentence, as James prints it, and the moral borrowed from Townsend ("There is no believing a liar, even when he speaks the truth.") says the same thing again. Dropping the moral here would leave this one fable without one.
- **Townsend's folded morals.** In Project Gutenberg's copy of Townsend a few morals run on at the end of the story's paragraph (The Wolf and the Lamb ends "...The tyrant will always find a pretext for his tyranny."). Without the printed page I could not tell those from the story's own last sentence, so none was taken; every Townsend moral here is a paragraph of its own.
- **Long borrowed morals.** Lovell's are sometimes long (The Herdsman and the Lost Bull, 123 characters). They are typed after the story, as every moral is.
