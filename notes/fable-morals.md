# Fable morals, 7 November 2026

The owner, 7 November 2026: "every fable/parable should have a lesson, some are missing theirs." 196 of the 287 parables had no moral, because their edition prints none for them. Every parable now has one, and the page says whose it is whenever it is not the text's own edition's. `scripts/import-aesop-parables.mjs` writes them from the tables in `scripts/lib/aesop-editions.mjs`, and `npm run parables` (section C) holds them there.

## Where each moral comes from

| Route | Parables |
| --- | ---: |
| The text's own edition prints it (no change) | 91 |
| Moved out of the text, where the import had folded it in | 0 |
| Borrowed from another public-domain edition of the same fable | 119 |
| Written for the site, because no edition I could check prints one | 77 |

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

## The lessons written for the site

These fables have no moral in any of the five editions. Each lesson is one plain sentence in the site's voice, marked `moralSource: "GuerillaType"`, and the page says "Moral written for this site" under it. They are for you to review; change any of them in `WRITTEN_MORALS` and in this table, together.

| Fable | id | Lesson |
| --- | --- | --- |
| The Dog and the Sow | p-aesop-dog-and-the-sow | Brag about your own, and someone will point out their faults. |
| The Moon and Her Mother | p-aesop-moon-and-her-mother | Nothing can be made to fit one who keeps changing. |
| The Goods and the Ills | p-aesop-goods-and-the-ills | Trouble comes often and unasked; good fortune comes seldom. |
| The Dolphins, the Whales, and the Sprat | p-aesop-dolphins-the-whales-and-the-sprat | The proud would rather fight on than take peace from someone they look down on. |
| The Frogs' Complaint Against the Sun | p-aesop-frogs-complaint-against-the-sun | A hardship you can barely bear grows worse when it multiplies. |
| The Boy and the Snails | p-aesop-boy-and-the-snails | Do not mock the cries of those you are hurting. |
| The Apes and the Two Travellers | p-aesop-apes-and-the-two-travellers | Those who want flattery will punish the truth. |
| The Lamp | p-aesop-lamp | Do not boast of a light that a puff of wind can put out. |
| The Owl and the Birds | p-aesop-owl-and-the-birds | Heed good advice while it can still help you. |
| The Swollen Fox | p-aesop-swollen-fox | What greed gets you into, only patience gets you out of. |
| The Jackdaw and the Pigeons | p-aesop-jackdaw-and-the-pigeons | Pretend to be what you are not, and you may lose your place among your own kind. |
| Jupiter and the Tortoise | p-aesop-jupiter-and-the-tortoise | Be careful what you say you want; you may be held to it. |
| The Two Bags | p-aesop-two-bags | Look at your own faults before you point out the faults of others. |
| The Olive-Tree and the Fig-Tree | p-aesop-olive-tree-and-the-fig-tree | What looks like strength in fair weather may be a weakness in a storm. |
| The Walnut-Tree | p-aesop-walnut-tree | Those who give the most are often treated the worst. |
| The Shipwrecked Man and the Sea | p-aesop-shipwrecked-man-and-the-sea | Blame the cause, not the one it acts upon. |
| The Eagle and His Captor | p-aesop-eagle-and-his-captor | Make peace with those who have harmed you, so they will not harm you again. |
| Mercury and the Tradesmen | p-aesop-mercury-and-the-tradesmen | When a seller praises his goods, check them for yourself. |
| The Man and the Image | p-aesop-man-and-the-image | Some give nothing to kindness and everything to force. |
| The Image-Seller | p-aesop-image-seller | Beware a seller who will not keep what he praises. |
| The Rich Man and the Tanner | p-aesop-rich-man-and-the-tanner | Given time, people get used to almost anything. |
| The Horse and His Rider | p-aesop-horse-and-his-rider | Take on what you cannot control, and it will carry you where it likes. |
| The Prophet | p-aesop-prophet | Those who claim to know the future of others often cannot see their own. |
| The Tunny-Fish and the Dolphin | p-aesop-tunny-fish-and-the-dolphin | Misfortune is easier to bear when the one who caused it shares it. |
| The Hare and the Hound | p-aesop-hare-and-the-hound | Need drives harder than want. |
| The Escaped Jackdaw | p-aesop-escaped-jackdaw | Freedom won in haste can cost you your life. |
| The Fly and the Draught-Mule | p-aesop-fly-and-the-draught-mule | Mind those who have the right to command you, not every busybody. |
| The Charger and the Miller | p-aesop-charger-and-the-miller | Accept what fortune brings; regret will not change it. |
| The Cobbler Turned Doctor | p-aesop-cobbler-turned-doctor | Do not trust your life to someone you would not trust with your shoes. |
| The Belly and the Members | p-aesop-belly-and-the-members | Each part has its work, even the part that seems idle. |
| The Sick Man and the Doctor | p-aesop-sick-man-and-the-doctor | Comfort that hides the truth helps no one. |
| The Flea and the Ox | p-aesop-flea-and-the-ox | What is a kindness to one may be death to another. |
| The Wolf and the Boy | p-aesop-wolf-and-the-boy | Plain truth can disarm even an enemy. |
| The Ass and the Mule | p-aesop-ass-and-the-mule | Help others with their load, or you may end up carrying all of it. |
| Brother and Sister | p-aesop-brother-and-sister | Good conduct matters more than good looks. |
| The Kingdom of the Lion | p-aesop-kingdom-of-the-lion | A just ruler lets the weak live without fear beside the strong. |
| The Lion and the Hare | p-aesop-lion-and-the-hare | Hold on to what you have instead of chasing more and losing both. |
| The Debtor and His Sow | p-aesop-debtor-and-his-sow | Praise your goods too much and no one will believe you. |
| The Hound and the Fox | p-aesop-hound-and-the-fox | Do not chase what you are not ready to face. |
| The Father and His Daughters | p-aesop-father-and-his-daughters | When two people want opposite things, you cannot wish for both. |
| The Fox and the Grasshopper | p-aesop-fox-and-the-grasshopper | Learn from what has happened to others, and stay out of reach. |
| The Farmer, His Boy, and the Rooks | p-aesop-farmer-his-boy-and-the-rooks | Watch what people do, not only what they say. |
| The Ass and the Dog | p-aesop-ass-and-the-dog | People prize only what is of use to them. |
| The Athenian and the Theban | p-aesop-athenian-and-the-theban | Winning an argument does not make you right. |
| The Sheep and the Dog | p-aesop-sheep-and-the-dog | Those who protect you have earned their keep. |
| The Lion, Jupiter, and the Elephant | p-aesop-lion-jupiter-and-the-elephant | Everyone has a fear, and seeing another's makes your own easier to bear. |
| The Gardener and His Dog | p-aesop-gardener-and-his-dog | Do not bite the hand that comes to help you. |
| The Wasp and the Snake | p-aesop-wasp-and-the-snake | Some would rather die than let an enemy live. |
| The Fowler and the Lark | p-aesop-fowler-and-the-lark | Fine words can hide a trap. |
| The Weasel and the Man | p-aesop-weasel-and-the-man | A little good does not excuse a lot of harm. |
| The Ploughman, the Ass, and the Ox | p-aesop-ploughman-the-ass-and-the-ox | A hard day does not excuse you from your usual work. |
| Demades and His Fable | p-aesop-demades-and-his-fable | People will attend to a story sooner than to their own affairs. |
| The Rose and the Amaranth | p-aesop-rose-and-the-amaranth | Beauty that fades soon is less to envy than it seems. |
| The Man, the Horse, the Ox, and the Dog | p-aesop-man-the-horse-the-ox-and-the-dog | Each age of life has its own temper. |
| The Swan | p-aesop-swan | Some things cannot be had on demand. |
| The Snake and Jupiter | p-aesop-snake-and-jupiter | Those who never defend themselves invite others to tread on them. |
| The Ploughman and the Wolf | p-aesop-ploughman-and-the-wolf | A thief at the plough is still a thief. |
| Mercury and the Man Bitten by an Ant | p-aesop-mercury-and-the-man-bitten-by-an-ant | Do not condemn in others what you do yourself. |
| The Wily Lion | p-aesop-wily-lion | Beware flattery that asks you to give up your defenses. |
| The Parrot and the Cat | p-aesop-parrot-and-the-cat | What is welcome from one may be a nuisance from another. |
| Hercules and Minerva | p-aesop-hercules-and-minerva | Strike at a quarrel and it grows; leave it alone and it stays small. |
| The Quack Doctor | p-aesop-quack-doctor | Predicting the worst does not make a doctor wise. |
| The Lion, the Wolf, and the Fox | p-aesop-lion-the-wolf-and-the-fox | Those who plot harm for others often fall into it themselves. |
| Hercules and Plutus | p-aesop-hercules-and-plutus | Wealth is often found in bad company. |
| The Witch | p-aesop-witch | Those who claim great powers are often powerless to save themselves. |
| The Foxes and the River | p-aesop-foxes-and-the-river | A boast of courage can hide a danger the boaster will not admit. |
| The Fox and the Bramble | p-aesop-fox-and-the-bramble | Do not look for help from those whose nature is to harm. |
| The Fox and the Snake | p-aesop-fox-and-the-snake | A bad character keeps bad company. |
| The Man Who Lost His Spade | p-aesop-man-who-lost-his-spade | Those who cannot protect their own cannot be expected to protect yours. |
| The Runaway Slave | p-aesop-runaway-slave | Running from hard work can lead you into harder work. |
| The Rogue and the Oracle | p-aesop-rogue-and-the-oracle | You cannot trap the truth with a trick. |
| The Dog Chasing a Wolf | p-aesop-dog-chasing-a-wolf | Do not take credit for what others make possible. |
| Grief and His Due | p-aesop-grief-and-his-due | Mourning can feed the sorrow it mourns. |
| The Woman and the Farmer | p-aesop-woman-and-the-farmer | Pretended grief becomes real when the loss is your own. |
| Prometheus and the Making of Man | p-aesop-prometheus-and-the-making-of-man | Not everyone with a human face has a human heart. |
| The Swallow and the Crow | p-aesop-swallow-and-the-crow | Boasting of what you once were wins no respect. |
| The Hunter and the Horseman | p-aesop-hunter-and-the-horseman | Calling a loss a gift does not undo it. |

## Doubtful, for the owner

- **The Boy Who Cried Wolf** (p-aesop-boy-wolf): Thomas James sets no moral apart, and ends his story on one: "So the Boy learned, when it was too late, that liars are not believed even when they tell the truth." The text keeps that sentence, as James prints it, and the moral borrowed from Townsend ("There is no believing a liar, even when he speaks the truth.") says the same thing again. Dropping the moral here would leave this one fable without one.
- **Texts that end on their own lesson.** Several Vernon Jones fables end on a sentence that explains the story, inside its last paragraph, where the 1912 book prints it: The Two Bags ("Hence it is that men do not see their own faults..."), Mercury and the Tradesmen, The Man, the Horse, the Ox, and the Dog, Prometheus and the Making of Man, The Owl and the Birds, and Grief and His Due ("It is not well, therefore, to mourn long for the departed..."). The text keeps it; the lesson written for each tries not to repeat it word for word.
- **Townsend's folded morals.** In Project Gutenberg's copy of Townsend a few morals run on at the end of the story's paragraph (The Wolf and the Lamb ends "...The tyrant will always find a pretext for his tyranny."). Without the printed page I could not tell those from the story's own last sentence, so none was taken; every Townsend moral here is a paragraph of its own.
- **Long borrowed morals.** Lovell's are sometimes long (The Herdsman and the Lost Bull, 123 characters). They are typed after the story, as every moral is.
