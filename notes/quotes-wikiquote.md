# Quotes found with Wikiquote's lists as a guide (December 1, 2026)

Release 273. The owner, December 1, 2026: "take all of your recommendations for using wikiquote to full advantage". The rules are those of November 8, 2026 (notes/quotes.md), read as batches 1 and 2 read them (notes/quotes-batch-1.md): quality first, 10 to 60 words, standing alone, worth typing, no near duplicates, nothing published after 1930 but the words of a US official in office, nothing demeaning or crude.

Wikiquote is CC BY-SA, and here it is a finding aid only. Its lines were read from a dump of the whole of English Wikiquote (November 1, 2026), never from the live site, by `scripts/find-wikiquote-quotes.mjs`. A line it lists was only a run of words to look for in a public-domain text; every quote takes its words, from the start of a sentence (or a line of verse) to the end of one, from that text, never from Wikiquote. To keep this note from reproducing Wikiquote's selection, a line left out is recorded by its place and its opening words only; a kept line, chosen by reading it here against the rules, is given whole. The kept lines are `scripts/lib/quotes-wikiquote.json`, and `scripts/add-wikiquote-quotes.mjs` writes them into the quotes, each marked `found: { in: "wikiquote" }`.

What the finder looks for: a line of Wikiquote of 6 to 60 words, or, in a longer passage, only the parts Wikiquote marks in bold as the known words (a passage with none marked is not a line, and gives nothing). A match is a run of at least 8 words, tolerant of old spelling (honour and honor, to-day and today), that covers at least 6 in 10 of the line's words, within one paragraph. The candidate is the text's own sentence or sentences around it, inside one run of narration or one whole speech; too long, and the best run of sentences inside it of 10 to 60 words; too short, and the next sentence or the one before. It must pass the finder's own tests (`usable` in scripts/find-quotes.mjs: a capital at the start, a sentence's end at the end, plain keys, balanced quotation marks, no blocked word) and be no near duplicate of a quote on the site or of another candidate.

## A. The library's own works

Every author whose works are on the site (books, stories, plays, poems and speeches published in 1930 or earlier, and speeches of US officials in office) was looked up in the dump: the author's own page and the pages of the author's works. Each line was looked for in the site's own texts by that author (notes/quotes.md, step 5). This is the second pass batch 1's report asked for, over the books of batches 1 and 2 and the older books that already had quotes.

- Authors on the site: 860; with a page on Wikiquote: 593. Lines and marked parts looked for: 50,845. Matches in the site's texts: 13,974.
- Left out by the finder before reading: a passage over 60 words with no line marked (15,390); a line under 6 words (2,356); near duplicate of a quote on the site (2,097); a stage direction or a bracket in the paragraph (1,023); a sentence over 60 words (931); a translation whose year is not in the data (730); not in one speech or in narration (556); a collection whose pieces may be later than 1930 (519); under 10 words (499); near duplicate of another candidate (442); ends mid-sentence (319); starts mid-sentence (305); published after 1930 (215); markup or a broken line (131); crude (77); quotation marks (4); a word too long for a phone's line (3).
- Candidates read: 6,123, from 284 authors. Kept: **1,634** from 196 authors and 395 works; 10 of them cut to the sentence that stands alone.

A rule found while reviewing, now in the finder (`MISDATED`): *Right Ho, Jeeves* is dated 1922 in the library, but it was first published in 1934; it gives no candidates.

## B. Authors the library does not hold

Every person with a page on Wikiquote who wrote in English and is not on the site was taken, with the lines Wikiquote sources to works of 1930 or earlier: a line whose section or citation names a year of 1930 or earlier (within the author's life), or any line of an author who died in 1930 or earlier. Authors who wrote in another language were left out of this release: their lines on Wikiquote are mostly in later translations, and a translation's translator and year must be known to be 1930 or earlier. The authors went in order of how many such lines they have, each with up to four of their ebooks in Project Gutenberg's catalog (in English, by the author alone, not a translation, an anthology or a book about the author; those whose titles name a cited work first, then collected works). Each line was looked for in those transcriptions (notes/quotes.md, step 8), fetched from gutenberg.pglaf.org at least 3 seconds apart and kept under `.cache/gutenberg/`. A kept line names its ebook as its printing, as the quotes found through Bartlett's do, and is typed as the site sets literature.

- People on Wikiquote not on the site: 37,558; writing in English: 14,296. Lines that qualify: 27,389.
- Authors searched: 140; ebooks read: 350. Ebooks fetched in all: 413 (12 of them not found), some of them before the cap of four ebooks an author was set, and not read. Authors with qualifying lines but no ebook in the catalog: 1,768.
- Left out by the finder before reading: not in one speech or in narration (210); near duplicate of a quote on the site (163); a stage direction or a bracket in the paragraph (109); starts mid-sentence (57); under 10 words (49); ends mid-sentence (45); markup or a broken line (28); near duplicate of another candidate (27); crude (17); quotation marks (6).
- Candidates read: 1,513, from 101 authors. Kept: **578** from 81 authors and 122 ebooks.
- Left for a later release: 633 authors with 1,380 ebooks between them, in the same order (`node scripts/find-wikiquote-quotes.mjs --gutenberg --max=<n>` takes them up where this release stopped, from the cache).

## Why a line was left out

A: K 1,634, S 4,267, P 87, F 68, G 16, X 3, D 19, N 5, T 24. B: K 578, S 807, P 44, F 24, G 3, D 15, N 6, W 20, R 1, Y 15.

- **S** (5,074): needs its scene: it names a person or a place of the work, answers someone in it, speaks of what happened there, or is one step of an argument.
- **P** (131): plain: true, but a description, a commonplace or a technical step, not worth typing on its own; or a hymn, left out whole as Watts's were (notes/quotes.md, step 4).
- **F** (92): a fragment: not a whole thought, a heading or a speaker's name, or a question or reply that needs its other half.
- **G** (19): its purpose or its effect is to demean a group, or it is written in a caricature of a group's speech; counted here and not listed (the rule of November 8).
- **X** (3): crude; counted here and not listed.
- **D** (34): dialect, old spelling or another language so thick that it reads as a puzzle.
- **N** (11): a quotation of another work (the Bible, a proverb, another writer) or the author's translation of one, not the author's own line.
- **T** (24): published after 1930: the library dates the book to 1922, but it was first published in 1934.
- **W** (20): the transcription's lines are run together or broken where the poem's are not, so the words would not be typed as the poem sets them.
- **R** (1): 400 characters or more: the site keeps that length for its passages, the very long quotes.
- **Y** (15): the work's year could not be told from its printing (a line found in a collection under no title of its own), and its author died after 1930.

Kept lines are marked **K**, with their words and place; a cut line gives the words kept.

## A. The candidates, by author and work


### A. A. Milne

**The House at Pooh Corner**: 0 kept of 8

- S: It was still snowing as he stumped… (book=the-house-at-pooh-corner&ch=0&p=0)
- S: Pooh said goodbye affectionately to his fourteen… (book=the-house-at-pooh-corner&ch=2&p=18)
- S: Piglet looked up, and looked away again.… (book=the-house-at-pooh-corner&ch=2&p=123)
- S: One day when Pooh was thinking, he… (book=the-house-at-pooh-corner&ch=3&p=0)
- S: They call ‘Help! Help!’ and then when… (book=the-house-at-pooh-corner&ch=3&p=97)
- S: Because when you’ve been walking in the… (book=the-house-at-pooh-corner&ch=7&p=5)
- S: You just stay here in this one… (book=the-house-at-pooh-corner&ch=8&p=29)
- S: So they went off together. But wherever… (book=the-house-at-pooh-corner&ch=9&p=85)

**Winnie-the-Pooh**: 0 kept of 7

- S: Isn’t it funny / How a bear… (book=winnie-the-pooh&ch=0&p=30)
- S: How sweet to be a Cloud /… (book=winnie-the-pooh&ch=0&p=90)
- S: I don’t seem to have felt at… (book=winnie-the-pooh&ch=3&p=4)
- S: These notices had been written by Christopher… (book=winnie-the-pooh&ch=3&p=30)
- S: We can’t all, and some of us… (book=winnie-the-pooh&ch=5&p=8)
- S: Because my spelling is Wobbly. It’s good… (book=winnie-the-pooh&ch=5&p=78)
- S: Roo was washing his face and paws… (book=winnie-the-pooh&ch=7&p=108)

### Abraham Lincoln

**First Inaugural Address**: 2 kept of 7

- S: I have no purpose, directly or indirectly,… (book=inaugural-address-1861&ch=0&p=4)
- K: If by the mere force of numbers a majority should deprive a minority of any clearly written constitutional right, it might in a moral point of view justify revolution; certainly would if such right were a vital one. ([book=inaugural-address-1861&ch=1&p=0](/read/?book=inaugural-address-1861&ch=1&p=0))
- K: A majority held in restraint by constitutional checks and limitations, and always changing easily with deliberate changes of popular opinions and sentiments, is the only true sovereign of a free people. ([book=inaugural-address-1861&ch=1&p=3](/read/?book=inaugural-address-1861&ch=1&p=3))
- S: One section of our country believes slavery… (book=inaugural-address-1861&ch=1&p=5)
- S: The Chief Magistrate derives all his authority… (book=inaugural-address-1861&ch=1&p=8)
- S: His duty is to administer the present… (book=inaugural-address-1861&ch=1&p=8)
- S: Intelligence, patriotism, Christianity, and a firm reliance… (book=inaugural-address-1861&ch=1&p=11)

**Address at Cooper Union**: 1 kept of 2

- K, cut: Human action can be modified to some extent, but human nature cannot be changed. ([book=lincoln-cooper-union&ch=1&p=5](/read/?book=lincoln-cooper-union&ch=1&p=5))
- S: You can scarcely scatter and disperse an… (book=lincoln-cooper-union&ch=1&p=5)

**Address in Independence Hall**: 1 kept of 4

- S: I can say in return, sir, that… (book=lincoln-independence-hall&ch=0&p=1)
- K: I have never had a feeling, politically, that did not spring from the sentiments embodied in the Declaration of Independence. ([book=lincoln-independence-hall&ch=0&p=1](/read/?book=lincoln-independence-hall&ch=0&p=1))
- S: I have often inquired of myself what… (book=lincoln-independence-hall&ch=0&p=2)
- S: But if this country cannot be saved… (book=lincoln-independence-hall&ch=0&p=3)

**Last Public Address**: 0 kept of 3

- S: It is also unsatisfactory to some that… (book=lincoln-last-public-address&ch=0&p=4)
- S: Can Louisiana be brought into proper practical… (book=lincoln-last-public-address&ch=0&p=5)
- S: In the present situation, as the phrase… (book=lincoln-last-public-address&ch=0&p=8)

**Address Before the Young Men's Lyceum**: 4 kept of 4

- K: At what point, then, is the approach of danger to be expected? I answer, if it ever reaches us, it must spring up among us. It cannot come from abroad. If destruction be our lot, we must ourselves be its author and finisher. As a nation of freemen, we must live through all time, or die by suicide. ([book=lincoln-lyceum-address&ch=0&p=3](/read/?book=lincoln-lyceum-address&ch=0&p=3))
- K: Let every American, every lover of liberty, every well-wisher to his posterity, swear by the blood of the Revolution never to violate in the least particular the laws of the country, and never to tolerate their violation by others. ([book=lincoln-lyceum-address&ch=0&p=6](/read/?book=lincoln-lyceum-address&ch=0&p=6))
- K: There is no grievance that is a fit object of redress by mob law. ([book=lincoln-lyceum-address&ch=0&p=8](/read/?book=lincoln-lyceum-address&ch=0&p=8))
- K: Passion has helped us, but can do so no more. It will in future be our enemy. Reason—cold, calculating, unimpassioned reason—must furnish all the materials for our future support and defence. ([book=lincoln-lyceum-address&ch=0&p=9](/read/?book=lincoln-lyceum-address&ch=0&p=9))

**Reply to Senator Douglas at Peoria**: 2 kept of 4

- S: When Southern people tell us they are… (book=lincoln-peoria&ch=0&p=3)
- K: What I do say is that no man is good enough to govern another man without that other’s consent. ([book=lincoln-peoria&ch=1&p=4](/read/?book=lincoln-peoria&ch=1&p=4))
- S: I say this is the leading principle,—the… (book=lincoln-peoria&ch=1&p=4)
- K: Slavery is founded in the selfishness of man’s nature,—opposition to it in his love of justice. ([book=lincoln-peoria&ch=1&p=5](/read/?book=lincoln-peoria&ch=1&p=5))

### Adam Smith

**The Theory of Moral Sentiments**: 3 kept of 3

- K: In every part of the universe we observe means adjusted with the nicest artifice to the ends which they are intended to produce; and in the mechanism of a plant, or animal body, admire how everything is contrived for advancing the two great purposes of nature, the support of the individual, and the propagation of the species. ([book=the-theory-of-moral-sentiments&ch=22&p=10](/read/?book=the-theory-of-moral-sentiments&ch=22&p=10))
- K: It is reason, principle, conscience, the inhabitant of the breast, the man within, the great judge and arbiter of our conduct. ([book=the-theory-of-moral-sentiments&ch=29&p=15](/read/?book=the-theory-of-moral-sentiments&ch=29&p=15))
- K: In this consists the difference between the character of a miser and that of a person of exact economy and assiduity. The one is anxious about small matters for their own sake; the other attends to them only in consequence of the scheme of life which he has laid down to himself. ([book=the-theory-of-moral-sentiments&ch=32&p=18](/read/?book=the-theory-of-moral-sentiments&ch=32&p=18))

**The Wealth of Nations**: 14 kept of 49

- S: It is the necessary, though very slow… (book=the-wealth-of-nations&ch=2&p=0)
- K: It is not from the benevolence of the butcher, the brewer, or the baker, that we expect our dinner, but from their regard to their own interest. ([book=the-wealth-of-nations&ch=2&p=7](/read/?book=the-wealth-of-nations&ch=2&p=7))
- K: By nature a philosopher is not in genius and disposition half so different from a street porter, as a mastiff is from a greyhound, or a greyhound from a spaniel, or this last from a shepherd’s dog. ([book=the-wealth-of-nations&ch=2&p=18](/read/?book=the-wealth-of-nations&ch=2&p=18))
- S: For in every country of the world,… (book=the-wealth-of-nations&ch=4&p=30)
- K: Labour, therefore, is the real measure of the exchangeable value of all commodities. ([book=the-wealth-of-nations&ch=5&p=1](/read/?book=the-wealth-of-nations&ch=5&p=1))
- K: Labour was the first price, the original purchase-money that was paid for all things. ([book=the-wealth-of-nations&ch=5&p=3](/read/?book=the-wealth-of-nations&ch=5&p=3))
- K: It was not by gold or by silver, but by labour, that all the wealth of the world was originally purchased; and its value, to those who possess it, and who want to exchange it for some new productions, is precisely equal to the quantity of labour which it can enable them to purchase or command. ([book=the-wealth-of-nations&ch=5&p=4](/read/?book=the-wealth-of-nations&ch=5&p=4))
- S: The value which the workmen add to… (book=the-wealth-of-nations&ch=6&p=8)
- S: England is certainly, in the present times,… (book=the-wealth-of-nations&ch=8&p=34)
- G (book=the-wealth-of-nations&ch=8&p=49)
- G (book=the-wealth-of-nations&ch=8&p=49)
- S: Oatmeal indeed supplies the common people in… (book=the-wealth-of-nations&ch=8&p=73)
- S: They say nothing concerning the bad effects… (book=the-wealth-of-nations&ch=9&p=64)
- P: The establishment of any new manufacture, of… (book=the-wealth-of-nations&ch=11&p=104)
- S: When the trade or practice becomes thoroughly… (book=the-wealth-of-nations&ch=11&p=105)
- K: People of the same trade seldom meet together, even for merriment and diversion, but the conversation ends in a conspiracy against the public, or in some contrivance to raise prices. ([book=the-wealth-of-nations&ch=12&p=70](/read/?book=the-wealth-of-nations&ch=12&p=70))
- S: In England, and in all Roman Catholic… (book=the-wealth-of-nations&ch=12&p=89)
- S: China is a much richer country than… (book=the-wealth-of-nations&ch=17&p=79)
- S: The retinue of a grandee in China… (book=the-wealth-of-nations&ch=19&p=81)
- S: The proposal of any new law or… (book=the-wealth-of-nations&ch=28&p=25)
- S: It comes from an order of men,… (book=the-wealth-of-nations&ch=28&p=26)
- S: His capital is continually going from him… (book=the-wealth-of-nations&ch=31&p=6)
- P: No fixed capital can yield any revenue… (book=the-wealth-of-nations&ch=31&p=40)
- P: The annual produce of the land and… (book=the-wealth-of-nations&ch=33&p=87)
- S: If their own extravagance does not ruin… (book=the-wealth-of-nations&ch=33&p=108)
- S: The ancient Egyptians had a superstitious antipathy… (book=the-wealth-of-nations&ch=35&p=51)
- S: It proposes to enrich both the people… (book=the-wealth-of-nations&ch=42&p=0)
- S: The savage injustice of the Europeans rendered… (book=the-wealth-of-nations&ch=43&p=121)
- S: But the study of his own advantage… (book=the-wealth-of-nations&ch=44&p=6)
- S: He generally, indeed, neither intends to promote… (book=the-wealth-of-nations&ch=44&p=21)
- K: By pursuing his own interest he frequently promotes that of the society more effectually than when he really intends to promote it. ([book=the-wealth-of-nations&ch=44&p=23](/read/?book=the-wealth-of-nations&ch=44&p=23))
- S: To give the monopoly of the home-market… (book=the-wealth-of-nations&ch=44&p=26)
- S: If the importation of foreign cattle, for… (book=the-wealth-of-nations&ch=44&p=47)
- S: The sneaking arts of underling tradesmen are… (book=the-wealth-of-nations&ch=47&p=30)
- K: Of all those expensive and uncertain projects, however, which bring bankruptcy upon the greater part of the people who engage in them, there is none perhaps more perfectly ruinous than the search after new silver and gold mines. ([book=the-wealth-of-nations&ch=52&p=44](/read/?book=the-wealth-of-nations&ch=52&p=44))
- K: Every man, as long as he does not violate the laws of justice, is left perfectly free to pursue his own interest his own way, and to bring both his industry and capital into competition with those of any other man, or order of men. ([book=the-wealth-of-nations&ch=56&p=171](/read/?book=the-wealth-of-nations&ch=56&p=171))
- P: The proper performance of those several duties… (book=the-wealth-of-nations&ch=56&p=174)
- K: Wherever there is great property, there is great inequality. For one very rich man, there must be at least five hundred poor, and the affluence of the few supposes the indigence of the many. ([book=the-wealth-of-nations&ch=59&p=4](/read/?book=the-wealth-of-nations&ch=59&p=4))
- S: The tolls for the maintenance of a… (book=the-wealth-of-nations&ch=61&p=17)
- S: The Hudson’s Bay Company, before their misfortunes… (book=the-wealth-of-nations&ch=62&p=81)
- K: That a joint stock company should be able to carry on successfully any branch of foreign trade, when private adventurers can come into any sort of open and fair competition with them, seems contrary to all experience. ([book=the-wealth-of-nations&ch=62&p=99](/read/?book=the-wealth-of-nations&ch=62&p=99))
- K: In England, success in the profession of the law leads to some very great objects of ambition; and yet how few men, born to easy fortunes, have ever in this country been eminent in that profession? ([book=the-wealth-of-nations&ch=63&p=7](/read/?book=the-wealth-of-nations&ch=63&p=7))
- K: For a very small expense the public can facilitate, can encourage, and can even impose upon almost the whole body of the people, the necessity of acquiring those most essential parts of education. ([book=the-wealth-of-nations&ch=63&p=160](/read/?book=the-wealth-of-nations&ch=63&p=160))
- S: Lands, for the purposes of pleasure and… (book=the-wealth-of-nations&ch=68&p=51)
- F: I. The subjects of every state ought… (book=the-wealth-of-nations&ch=69&p=4)
- S: The evident justice and utility of the… (book=the-wealth-of-nations&ch=69&p=17)
- K: It is not very unreasonable that the rich should contribute to the public expense, not only in proportion to their revenue, but something more than in that proportion. ([book=the-wealth-of-nations&ch=72&p=19](/read/?book=the-wealth-of-nations&ch=72&p=19))
- S: If a workman can conveniently spare those… (book=the-wealth-of-nations&ch=79&p=54)
- S: That of beaver skins, of beaver wool,… (book=the-wealth-of-nations&ch=79&p=76)

### Agatha Christie

**The Mysterious Affair at Styles**: 3 kept of 9

- S: The fellow is an absolute outsider, anyone… (book=mysterious-affair-styles&ch=0&p=19)
- K: Everything must be taken into account. If the fact will not fit the theory—let the theory go. ([book=mysterious-affair-styles&ch=4&p=377](/read/?book=mysterious-affair-styles&ch=4&p=377))
- S: That in no possible way could Mrs.… (book=mysterious-affair-styles&ch=7&p=69)
- K: Yes, he is intelligent. But we must be more intelligent. We must be so intelligent that he does not suspect us of being intelligent at all. ([book=mysterious-affair-styles&ch=7&p=145](/read/?book=mysterious-affair-styles&ch=7&p=145))
- S: I am not keeping back facts. Every… (book=mysterious-affair-styles&ch=7&p=217)
- S: See you, one should not ask for… (book=mysterious-affair-styles&ch=9&p=81)
- S: These little grey cells. It is ‘up… (book=mysterious-affair-styles&ch=9&p=177)
- K: The happiness of one man and one woman is the greatest thing in all the world. ([book=mysterious-affair-styles&ch=12&p=130](/read/?book=mysterious-affair-styles&ch=12&p=130))
- S: Never mind. Console yourself, my friend. We… (book=mysterious-affair-styles&ch=12&p=151)

**The Mystery of the Blue Train**: 1 kept of 3

- S: Eh bien, Mademoiselle, all through my life… (book=the-mystery-of-the-blue-train&ch=9&p=113)
- K: I do not argue with obstinate men. I act in spite of them. ([book=the-mystery-of-the-blue-train&ch=26&p=34](/read/?book=the-mystery-of-the-blue-train&ch=26&p=34))
- S: Men are foolish, are they not, Mademoiselle?… (book=the-mystery-of-the-blue-train&ch=27&p=85)

### Aldous Huxley

**Antic Hay**: 1 kept of 4

- K: Can an artist do anything if he’s happy? Would he ever want to do anything? What is art, after all, but a protest against the horrible inclemency of life? ([book=antic-hay&ch=5&p=32](/read/?book=antic-hay&ch=5&p=32))
- S: And since there are few who would… (book=antic-hay&ch=9&p=71)
- S: Shearwater sighed profoundly, like a whale in… (book=antic-hay&ch=10&p=33)
- S: Many seeds had fallen in the stony… (book=antic-hay&ch=11&p=52)

**Crome Yellow**: 2 kept of 10

- S: Dinted, dimpled, wimpled—his mind wandered down echoing… (book=crome-yellow&ch=0&p=13)
- F: He took nobody by surprise; there was… (book=crome-yellow&ch=1&p=0)
- S: Things somehow seem more real and vivid… (book=crome-yellow&ch=3&p=32)
- K: Amour is the one human activity of any importance in which laughter and pleasure preponderate, if ever so slightly, over misery and pain. ([book=crome-yellow&ch=14&p=13](/read/?book=crome-yellow&ch=14&p=13))
- S: Mary looked at it for a moment,… (book=crome-yellow&ch=18&p=104)
- S: It was all extremely symbolic; but then,… (book=crome-yellow&ch=18&p=107)
- S: In a sane world I should be… (book=crome-yellow&ch=21&p=9)
- S: Denis, descending from his chamber, where he… (book=crome-yellow&ch=23&p=0)
- S: He liked to think of himself as… (book=crome-yellow&ch=23&p=5)
- K: When one individual comes into intimate contact with another, she—or he, of course, as the case may be—must almost inevitably receive or inflict suffering. ([book=crome-yellow&ch=23&p=39](/read/?book=crome-yellow&ch=23&p=39))

**Point Counter Point**: 0 kept of 4

- S: She was wise to be so silent;… (book=point-counter-point&ch=0&p=83)
- S: Brought up in an epoch when ladies… (book=point-counter-point&ch=19&p=137)
- S: Parodies and caricatures are the most penetrating… (book=point-counter-point&ch=27&p=34)
- F: Nothing—the only perfection, the only absolute. Infinite… (book=point-counter-point&ch=29&p=94)

**Those Barren Leaves**: 1 kept of 1

- K: I’m afraid of losing my obscurity. Genuineness only thrives in the dark. Like celery. ([book=those-barren-leaves&ch=0&p=68](/read/?book=those-barren-leaves&ch=0&p=68))

### Alexander Berkman

**The Bolshevik Myth**: 2 kept of 2

- K: But the principles of terrorism unavoidably rebound to the fatal injury of liberty and revolution. Absolute power corrupts and defeats its partisans no less than its opponents. ([book=the-bolshevik-myth&ch=43&p=41](/read/?book=the-bolshevik-myth&ch=43&p=41))
- K: Once on the road of terrorism, the State necessarily becomes estranged from the people. ([book=the-bolshevik-myth&ch=43&p=42](/read/?book=the-bolshevik-myth&ch=43&p=42))

### Alexandre Dumas

**The Vicomte de Bragelonne**: 1 kept of 1

- K: My friend, the pleasures to which we are not accustomed oppress us more than the griefs with which we are familiar. ([book=vicomte-bragelonne&ch=33&p=13](/read/?book=vicomte-bragelonne&ch=33&p=13))

### Alfred, Lord Tennyson

**Idylls of the King**: 8 kept of 82

- S: For many a petty king ere Arthur… (book=idylls-of-the-king&ch=0&p=1)
- S: And so there grew great tracts of… (book=idylls-of-the-king&ch=0&p=1)
- K: Man’s word is God in man: / Let chance what will, I trust thee to the death. ([book=idylls-of-the-king&ch=0&p=16](/read/?book=idylls-of-the-king&ch=0&p=16))
- S: Wellnigh was hidden in the minster gloom;… (book=idylls-of-the-king&ch=0&p=39)
- S: Behold, thy doom is mine. / Let… (book=idylls-of-the-king&ch=0&p=59)
- S: And Arthur and his knighthood for a… (book=idylls-of-the-king&ch=0&p=70)
- K: Who should be King save him who makes us free? ([book=idylls-of-the-king&ch=1&p=15](/read/?book=idylls-of-the-king&ch=1&p=15))
- S: The thrall in person may be free… (book=idylls-of-the-king&ch=1&p=20)
- S: Know ye not then the Riddling of… (book=idylls-of-the-king&ch=1&p=34)
- S: And now thou goest up to mock… (book=idylls-of-the-king&ch=1&p=34)
- S: My men, / Our one white lie… (book=idylls-of-the-king&ch=1&p=35)
- S: And out of bower and casement shyly… (book=idylls-of-the-king&ch=1&p=37)
- S: Full pardon, but I follow up the… (book=idylls-of-the-king&ch=1&p=116)
- K: Say thou thy say, and I will do my deed. ([book=idylls-of-the-king&ch=1&p=119](/read/?book=idylls-of-the-king&ch=1&p=119))
- S: Damsel, whether knave or knight, / Far… (book=idylls-of-the-king&ch=1&p=125)
- S: Yield, yield him this again: ’tis he… (book=idylls-of-the-king&ch=1&p=181)
- S: Here be rules. I know but one—… (book=idylls-of-the-king&ch=1&p=187)
- S: High on a night-black horse, in night-black… (book=idylls-of-the-king&ch=1&p=190)
- S: Fair Sir, they bad me do it.… (book=idylls-of-the-king&ch=1&p=194)
- K: O purblind race of miserable men, / How many among us at this very hour / Do forge a life-long trouble for ourselves, / By taking true for false, or false for true; / Here, through the feeble twilight of this world / Groping, how many, until we pass and reach / That other, where we see as we are seen! ([book=idylls-of-the-king&ch=3&p=0](/read/?book=idylls-of-the-king&ch=3&p=0))
- S: Yea, my lord, I know / Your… (book=idylls-of-the-king&ch=3&p=51)
- S: They might as well have blest her:… (book=idylls-of-the-king&ch=3&p=69)
- S: For once, when I was up so… (book=idylls-of-the-king&ch=3&p=98)
- S: This work of his is great and… (book=idylls-of-the-king&ch=3&p=111)
- S: Dreams ruling when wit sleeps! yea, but… (book=idylls-of-the-king&ch=4&p=18)
- S: This fire of Heaven, / This old… (book=idylls-of-the-king&ch=4&p=56)
- S: Goodnight! for we shall never bid again… (book=idylls-of-the-king&ch=4&p=79)
- S: Are these your pretty tricks and fooleries,… (book=idylls-of-the-king&ch=5&p=32)
- S: And trust me not at all or… (book=idylls-of-the-king&ch=5&p=47)
- S: Use gave me Fame at first, and… (book=idylls-of-the-king&ch=5&p=59)
- S: O selfless man and stainless gentleman, /… (book=idylls-of-the-king&ch=5&p=93)
- S: Me you call great: mine is the… (book=idylls-of-the-king&ch=6&p=52)
- S: And peradventure had he seen her first… (book=idylls-of-the-king&ch=6&p=97)
- S: Too courteous are ye, fair Lord Lancelot.… (book=idylls-of-the-king&ch=6&p=109)
- S: Fret not yourself, dear brother, nor be… (book=idylls-of-the-king&ch=6&p=125)
- S: To doubt her fairness were to want… (book=idylls-of-the-king&ch=6&p=162)
- S: Let love be free; free love is… (book=idylls-of-the-king&ch=6&p=163)
- S: For what am I? what profits me… (book=idylls-of-the-king&ch=6&p=166)
- S: So groaned Sir Lancelot in remorseful pain,… (book=idylls-of-the-king&ch=6&p=169)
- S: But the sweet vision of the Holy… (book=idylls-of-the-king&ch=7&p=4)
- S: The Holy Grail!—I trust / We are… (book=idylls-of-the-king&ch=7&p=5)
- S: So now the Holy Thing is here… (book=idylls-of-the-king&ch=7&p=15)
- S: Go forth, for thou shalt see what… (book=idylls-of-the-king&ch=7&p=20)
- S: Perilous for good and ill; ‘for there,’… (book=idylls-of-the-king&ch=7&p=22)
- S: And on the third are warriors, perfect… (book=idylls-of-the-king&ch=7&p=31)
- S: And also one to the west, and… (book=idylls-of-the-king&ch=7&p=33)
- S: Thou hast not lost thyself to save… (book=idylls-of-the-king&ch=7&p=60)
- S: And o’er his head the Holy Vessel… (book=idylls-of-the-king&ch=7&p=68)
- S: And out of those to whom the… (book=idylls-of-the-king&ch=7&p=112)
- S: So spake the King: I knew not… (book=idylls-of-the-king&ch=7&p=115)
- S: Make me thy knight, because I know,… (book=idylls-of-the-king&ch=8&p=1)
- S: For as the base man, judging of… (book=idylls-of-the-king&ch=8&p=8)
- S: I have lighted on a fool, /… (book=idylls-of-the-king&ch=8&p=12)
- S: See! look at mine! but wilt thou… (book=idylls-of-the-king&ch=8&p=14)
- S: Then rang the shout his lady loved:… (book=idylls-of-the-king&ch=8&p=20)
- S: We marvel at thee much, / O… (book=idylls-of-the-king&ch=8&p=21)
- S: To those who love them, trials of… (book=idylls-of-the-king&ch=8&p=25)
- S: He heard her voice; / Then let… (book=idylls-of-the-king&ch=8&p=28)
- S: So Gawain, looking at the villainy done,… (book=idylls-of-the-king&ch=8&p=35)
- S: He could not love me, did he… (book=idylls-of-the-king&ch=8&p=38)
- S: One rose, a rose to gather by… (book=idylls-of-the-king&ch=8&p=52)
- K: Where is he who knows? / From the great deep to the great deep he goes. ([book=idylls-of-the-king&ch=9&p=18](/read/?book=idylls-of-the-king&ch=9&p=18))
- S: Ay, ay, my brother fool, the king… (book=idylls-of-the-king&ch=9&p=49)
- S: So all the ways were safe from… (book=idylls-of-the-king&ch=9&p=66)
- S: Her beauty is her beauty, and thine… (book=idylls-of-the-king&ch=9&p=76)
- S: May God be with thee, sweet, when… (book=idylls-of-the-king&ch=9&p=84)
- S: Press this a little closer, sweet, until—… (book=idylls-of-the-king&ch=9&p=93)
- S: I am thy fool, / And I… (book=idylls-of-the-king&ch=9&p=99)
- S: O Lancelot, get thee hence to thine… (book=idylls-of-the-king&ch=10&p=10)
- K: For me, I thank the saints, I am not great. / For if there ever come a grief to me / I cry my cry in silence, and have done. ([book=idylls-of-the-king&ch=10&p=23](/read/?book=idylls-of-the-king&ch=10&p=23))
- S: O closed about by narrowing nunnery-walls, /… (book=idylls-of-the-king&ch=10&p=40)
- S: Too wholly true to dream untruth in… (book=idylls-of-the-king&ch=10&p=62)
- K: His hope he called it; but he never mocks, / For mockery is the fume of little hearts. ([book=idylls-of-the-king&ch=10&p=73](/read/?book=idylls-of-the-king&ch=10&p=73))
- S: Hearest thou this great voice that shakes… (book=idylls-of-the-king&ch=11&p=17)
- S: My King, / King everywhere! and so… (book=idylls-of-the-king&ch=11&p=18)
- S: I perish by this people which I… (book=idylls-of-the-king&ch=11&p=23)
- P: I heard the ripple washing in the… (book=idylls-of-the-king&ch=11&p=30)
- S: Thou hast betrayed thy nature and thy… (book=idylls-of-the-king&ch=11&p=31)
- S: Now see I by thine eyes that… (book=idylls-of-the-king&ch=11&p=42)
- S: My end draws nigh; ’tis time that… (book=idylls-of-the-king&ch=11&p=44)
- K: For so the whole round earth is every way / Bound by gold chains about the feet of God. ([book=idylls-of-the-king&ch=11&p=58](/read/?book=idylls-of-the-king&ch=11&p=58))
- S: Then from the dawn it seemed there… (book=idylls-of-the-king&ch=11&p=63)

### Ambrose Bierce

**An Occurrence at Owl Creek Bridge**: 0 kept of 1

- S: Peyton Farquhar was dead; his body, with… (book=an-occurrence-at-owl-creek-bridge&ch=2&p=37)

### Anatole France

**Penguin Island**: 0 kept of 3

- S: When the baptism of the penguins was… (book=penguin-island&ch=5&p=0)
- S: For the moment the peril was nowhere… (book=penguin-island&ch=62&p=6)
- S: Drink! The flies have not spoilt my… (book=penguin-island&ch=68&p=5)

**The Revolt of the Angels**: 0 kept of 21

- S: The sun is about to descend into… (book=the-revolt-of-the-angels&ch=34&p=5)
- S: Night hung its blue over the garden.… (book=the-revolt-of-the-angels&ch=34&p=6)
- S: The archangel Michael took supreme command. He… (book=the-revolt-of-the-angels&ch=34&p=12)
- S: Beyond that, it was impossible to obtain… (book=the-revolt-of-the-angels&ch=34&p=16)
- S: Mutterings and murmurs, mingling with the rumours… (book=the-revolt-of-the-angels&ch=34&p=20)
- S: The armies of the living God had… (book=the-revolt-of-the-angels&ch=34&p=25)
- S: Archangel Michael, and you, Powers, Thrones, and… (book=the-revolt-of-the-angels&ch=34&p=31)
- S: Powers, Thrones, and Dominations, of all past… (book=the-revolt-of-the-angels&ch=34&p=34)
- S: The elect saw with ravishment the Most… (book=the-revolt-of-the-angels&ch=34&p=37)
- S: And Satan, piercing space with his keen… (book=the-revolt-of-the-angels&ch=34&p=38)
- S: Nevertheless, at that moment a saint ruled… (book=the-revolt-of-the-angels&ch=34&p=38)
- S: In thee I confirm the right and… (book=the-revolt-of-the-angels&ch=34&p=39)
- S: And the successor of the apostles felt… (book=the-revolt-of-the-angels&ch=34&p=40)
- S: O Lord, my God, I recognise Thy… (book=the-revolt-of-the-angels&ch=34&p=41)
- S: Blessed be Thy name. Thy will be… (book=the-revolt-of-the-angels&ch=34&p=41)
- S: And Satan found pleasure in praise and… (book=the-revolt-of-the-angels&ch=34&p=42)
- S: Satan, whose flesh had crept, in days… (book=the-revolt-of-the-angels&ch=34&p=43)
- S: He himself refused to learn anything more,… (book=the-revolt-of-the-angels&ch=34&p=44)
- S: Blackened and shattered, terrible and sublime, he… (book=the-revolt-of-the-angels&ch=34&p=46)
- S: Already his vast shadow shed upon the… (book=the-revolt-of-the-angels&ch=34&p=47)
- S: We were conquered because we failed to… (book=the-revolt-of-the-angels&ch=34&p=55)

### Andrew Jackson

**First Inaugural Address**: 0 kept of 2

- P: Internal improvement and the diffusion of knowledge,… (book=inaugural-address-1829&ch=0&p=7)
- S: In the performance of a task thus… (book=inaugural-address-1829&ch=0&p=11)

### Anita Loos

**Gentlemen Prefer Blondes**: 0 kept of 1

- S: I have always liked novels about ocean… (book=gentlemen-prefer-blondes&ch=0&p=29)

### Ann Radcliffe

**The Mysteries of Udolpho**: 0 kept of 1

- S: But hark! what shriek of death comes… (book=the-mysteries-of-udolpho&ch=44&p=13)

### Anna Julia Cooper

**A Voice from the South**: 2 kept of 7

- S: The idea of the radical amelioration of… (book=a-voice-from-the-south&ch=1&p=19)
- S: When colored persons have been employed it… (book=a-voice-from-the-south&ch=1&p=98)
- K: Since the idea of order and subordination succumbed to barbarian brawn and brutality in the fifth century, the civilized world has been like a child brought up by his father. It has needed the great mother heart to teach it to be pitiful, to love mercy, to succor the weak and care for the lowly. ([book=a-voice-from-the-south&ch=2&p=7](/read/?book=a-voice-from-the-south&ch=2&p=7))
- S: Our God is power; strength, our standard… (book=a-voice-from-the-south&ch=2&p=18)
- S: The earnest well trained Christian young woman,… (book=a-voice-from-the-south&ch=2&p=112)
- S: To me, faith means treating the truth… (book=a-voice-from-the-south&ch=9&p=45)
- K: Jesus believed in the infinite possibilities of an individual soul. His faith was a triumphant realization of the eternal development of the best in man—an optimistic vision of the human aptitude for endless expansion and perfectibility. This truth to him placed a sublime valuation on each individual sentiency—a value magnified infinitely by reason of its immortal destiny. ([book=a-voice-from-the-south&ch=9&p=45](/read/?book=a-voice-from-the-south&ch=9&p=45))

### Anna Sewell

**Black Beauty**: 1 kept of 5

- S: Master said, God had given men reason,… (book=black-beauty&ch=11&p=18)
- S: Now you see what it is like;… (book=black-beauty&ch=21&p=23)
- S: It is because people think only about… (book=black-beauty&ch=37&p=21)
- K: My doctrine is this, that if we see cruelty or wrong that we have the power to stop, and do nothing, we make ourselves sharers in the guilt. ([book=black-beauty&ch=37&p=23](/read/?book=black-beauty&ch=37&p=23))
- S: My troubles are all over, and I… (book=black-beauty&ch=48&p=21)

### Anne Brontë

**Agnes Grey**: 0 kept of 1

- S: You said, at least, that you could… (book=agnes-grey&ch=19&p=20)

**The Tenant of Wildfell Hall**: 4 kept of 39

- S: I allow she has small claims to… (book=the-tenant-of-wildfell-hall&ch=0&p=45)
- S: Oh, no!—But if you would have a… (book=the-tenant-of-wildfell-hall&ch=2&p=41)
- S: You may have as many words as… (book=the-tenant-of-wildfell-hall&ch=2&p=60)
- S: When a lady condescends to apologise, there… (book=the-tenant-of-wildfell-hall&ch=4&p=36)
- S: No one can be happy in eternal… (book=the-tenant-of-wildfell-hall&ch=6&p=18)
- S: She, however, attentively watched my looks, and… (book=the-tenant-of-wildfell-hall&ch=7&p=21)
- S: We have had enough of this subject;… (book=the-tenant-of-wildfell-hall&ch=8&p=53)
- S: I thought Mr. Millward never would cease… (book=the-tenant-of-wildfell-hall&ch=8&p=60)
- K: There is such a thing as looking through a person’s eyes into the heart, and learning more of the height, and breadth, and depth of another’s soul in one hour than it might take you a lifetime to discover, if he or she were not disposed to reveal it, or if you had not the sense to understand it. ([book=the-tenant-of-wildfell-hall&ch=10&p=20](/read/?book=the-tenant-of-wildfell-hall&ch=10&p=20))
- S: What are their thoughts to you or… (book=the-tenant-of-wildfell-hall&ch=11&p=26)
- S: Are you hero enough to unite yourself… (book=the-tenant-of-wildfell-hall&ch=11&p=32)
- S: Because, I imagine, there must be only… (book=the-tenant-of-wildfell-hall&ch=15&p=10)
- S: Because, my dear, beauty is that quality… (book=the-tenant-of-wildfell-hall&ch=15&p=15)
- S: Nor do I, aunt; but if I… (book=the-tenant-of-wildfell-hall&ch=16&p=70)
- P: I perceive the backs of young ladies’… (book=the-tenant-of-wildfell-hall&ch=17&p=24)
- S: Miss Wilmot observes it, too, and triumphantly… (book=the-tenant-of-wildfell-hall&ch=17&p=80)
- S: I do believe a young lady can’t… (book=the-tenant-of-wildfell-hall&ch=21&p=141)
- S: But, indeed, I should lose nothing by… (book=the-tenant-of-wildfell-hall&ch=22&p=23)
- S: She knows her power, and she uses… (book=the-tenant-of-wildfell-hall&ch=25&p=2)
- S: I ever give a thought to another,… (book=the-tenant-of-wildfell-hall&ch=26&p=16)
- S: Enough, Mr. Hargrave; you ought to be… (book=the-tenant-of-wildfell-hall&ch=28&p=26)
- S: Friends as we are, we would willingly… (book=the-tenant-of-wildfell-hall&ch=29&p=67)
- S: Very right: but in my judgment, what… (book=the-tenant-of-wildfell-hall&ch=31&p=13)
- S: True, but adoration isn’t love. I adore… (book=the-tenant-of-wildfell-hall&ch=31&p=47)
- K: A man must have something to grumble about; and if he can’t complain that his wife harries him to death with her perversity and ill-humour, he must complain that she wears him out with her kindness and gentleness. ([book=the-tenant-of-wildfell-hall&ch=31&p=54](/read/?book=the-tenant-of-wildfell-hall&ch=31&p=54))
- K: If you are a tyrant by nature, the temptation is strong, I allow; but no generous mind delights to oppress the weak, but rather to cherish and protect. ([book=the-tenant-of-wildfell-hall&ch=31&p=67](/read/?book=the-tenant-of-wildfell-hall&ch=31&p=67))
- S: I sometimes think she has no feeling… (book=the-tenant-of-wildfell-hall&ch=31&p=68)
- S: If he could but fully know and… (book=the-tenant-of-wildfell-hall&ch=33&p=3)
- S: I will not allow myself to be… (book=the-tenant-of-wildfell-hall&ch=36&p=45)
- S: Though I hate him from my heart,… (book=the-tenant-of-wildfell-hall&ch=37&p=53)
- S: A hardness such as this is taught… (book=the-tenant-of-wildfell-hall&ch=38&p=116)
- S: And you thought to rob me of… (book=the-tenant-of-wildfell-hall&ch=39&p=29)
- S: No; it is never too late to… (book=the-tenant-of-wildfell-hall&ch=41&p=11)
- S: No, I’d rather be like myself, bad… (book=the-tenant-of-wildfell-hall&ch=41&p=14)
- S: And poor Rachel, too, came in for… (book=the-tenant-of-wildfell-hall&ch=42&p=2)
- S: Don’t you know that every time we… (book=the-tenant-of-wildfell-hall&ch=44&p=37)
- S: Never mind our kind friends: if they… (book=the-tenant-of-wildfell-hall&ch=44&p=54)
- K: Increase of love brings increase of happiness, when it is mutual, and pure as that will be. ([book=the-tenant-of-wildfell-hall&ch=44&p=69](/read/?book=the-tenant-of-wildfell-hall&ch=44&p=69))
- S: Ah! well, there’s nothing like active employment,… (book=the-tenant-of-wildfell-hall&ch=46&p=6)

### Anthony Trollope

**Barchester Towers**: 3 kept of 7

- S: In the latter days of July in… (book=barchester-towers&ch=0&p=0)
- S: Dr. Proudie was not the man to… (book=barchester-towers&ch=2&p=2)
- K: There is, perhaps, no greater hardship at present inflicted on mankind in civilized and free countries than the necessity of listening to sermons. ([book=barchester-towers&ch=5&p=73](/read/?book=barchester-towers&ch=5&p=73))
- S: Courtesy should have kept him silent, even… (book=barchester-towers&ch=7&p=51)
- S: It was as infallible that Madeline should… (book=barchester-towers&ch=23&p=3)
- K: As a general rule, it is highly desirable that ladies should keep their temper: a woman when she storms always makes herself ugly, and usually ridiculous also. ([book=barchester-towers&ch=24&p=1](/read/?book=barchester-towers&ch=24&p=1))
- K: Why were women made beautiful if men are not to regard them? ([book=barchester-towers&ch=37&p=51](/read/?book=barchester-towers&ch=37&p=51))

**Doctor Thorne**: 0 kept of 1

- S: Before the reader is introduced to the… (book=doctor-thorne&ch=0&p=0)

**Framley Parsonage**: 0 kept of 2

- S: When young Mark Robarts was leaving college,… (book=framley-parsonage&ch=0&p=0)
- S: That will be said because people think… (book=framley-parsonage&ch=20&p=32)

**Orley Farm**: 0 kept of 1

- S: It is not true that a rose… (book=orley-farm&ch=0&p=0)

**Phineas Finn**: 1 kept of 3

- K: It has been the great fault of our politicians that they have all wanted to do something. ([book=phineas-finn&ch=12&p=34](/read/?book=phineas-finn&ch=12&p=34))
- S: But then, Mr. Finn, there is such… (book=phineas-finn&ch=39&p=39)
- S: She knew how to allure by denying,… (book=phineas-finn&ch=56&p=4)

**Phineas Redux**: 27 kept of 77

- K: Let a man be of what side he may in politics—unless he be much more of a partisan than a patriot—he will think it well that there should be some equity of division in the bestowal of crumbs of comfort. ([book=phineas-redux&ch=0&p=2](/read/?book=phineas-redux&ch=0&p=2))
- S: Then he would be penniless, with the… (book=phineas-redux&ch=0&p=60)
- K: Of all hatreds that the world produces, a wife’s hatred for her husband, when she does hate him, is the strongest. ([book=phineas-redux&ch=1&p=6](/read/?book=phineas-redux&ch=1&p=6))
- S: I show Baby, and Oswald shows the… (book=phineas-redux&ch=1&p=43)
- S: She rides to hounds, and talks Italian,… (book=phineas-redux&ch=1&p=49)
- S: But I do; and I fancy that… (book=phineas-redux&ch=1&p=63)
- K: We all profess to believe when we’re told that this world should be used merely as a preparation for the next; and yet there is something so cold and comfortless in the theory that we do not relish the prospect even for our children. ([book=phineas-redux&ch=1&p=65](/read/?book=phineas-redux&ch=1&p=65))
- K: Men are so seldom really good. They are so little sympathetic. What man thinks of changing himself so as to suit his wife? And yet men expect that women shall put on altogether new characters when they are married, and girls think that they can do so. ([book=phineas-redux&ch=2&p=55](/read/?book=phineas-redux&ch=2&p=55))
- S: Patriotism may exist without it, but that… (book=phineas-redux&ch=4&p=15)
- S: The bucolic mind of East Barsetshire took… (book=phineas-redux&ch=4&p=22)
- S: It seemed, indeed, to Phineas that as… (book=phineas-redux&ch=5&p=37)
- S: He is one of those men who,… (book=phineas-redux&ch=5&p=43)
- S: Because if you were engaged to him… (book=phineas-redux&ch=6&p=40)
- S: As for offending him, you might as… (book=phineas-redux&ch=6&p=51)
- K: Flirting I take to be the excitement of love, without its reality, and without its ordinary result in marriage. ([book=phineas-redux&ch=6&p=58](/read/?book=phineas-redux&ch=6&p=58))
- K: A bull in a china shop is not a useful animal, nor is he ornamental, but there can be no doubt of his energy. The hare was full of energy, but he didn’t win the race. The man who stands still is the man who keeps his ground. ([book=phineas-redux&ch=6&p=71](/read/?book=phineas-redux&ch=6&p=71))
- S: In former days the Earl had been… (book=phineas-redux&ch=10&p=7)
- S: You men find so many angels in… (book=phineas-redux&ch=10&p=51)
- K: Men when they are true are simple. They are often false as hell, and then they are crafty as Lucifer. But the man who is true judges others by himself—almost without reflection. A woman can be true as steel and cunning at the same time. ([book=phineas-redux&ch=10&p=57](/read/?book=phineas-redux&ch=10&p=57))
- K: When you have done the rashest thing in the world it is very pleasant to be told that no man of spirit could have acted otherwise. ([book=phineas-redux&ch=11&p=31](/read/?book=phineas-redux&ch=11&p=31))
- S: Would it not be better to go… (book=phineas-redux&ch=12&p=19)
- S: In former days, when there were Whigs… (book=phineas-redux&ch=12&p=20)
- S: That’s what everybody asks, but the answer… (book=phineas-redux&ch=12&p=30)
- K: A drunkard or a gambler may be weaned from his ways, but not a politician. ([book=phineas-redux&ch=12&p=48](/read/?book=phineas-redux&ch=12&p=48))
- S: What binds him, Oswald? A man can’t… (book=phineas-redux&ch=13&p=18)
- S: Why not? His wife is dead, and… (book=phineas-redux&ch=13&p=52)
- K: When one wants to be natural, of necessity one becomes the reverse of natural. ([book=phineas-redux&ch=14&p=37](/read/?book=phineas-redux&ch=14&p=37))
- S: I hope Lord Chiltern recognises the great… (book=phineas-redux&ch=14&p=44)
- S: They have been saying ever so long… (book=phineas-redux&ch=14&p=49)
- S: Nor have I; but as we clearly… (book=phineas-redux&ch=15&p=90)
- P: Perhaps there is nothing so generally remarkable… (book=phineas-redux&ch=17&p=19)
- S: He had married, let us say for… (book=phineas-redux&ch=20&p=13)
- K: Late hours, nocturnal cigars, and midnight drinkings, pleasurable though they may be, consume too quickly the free-flowing lamps of youth, and are fatal at once to the husbanded candle-ends of age. ([book=phineas-redux&ch=20&p=21](/read/?book=phineas-redux&ch=20&p=21))
- S: He possessed the rare merit of making… (book=phineas-redux&ch=20&p=22)
- S: He had never done any good, but… (book=phineas-redux&ch=24&p=5)
- S: Some people fall on their feet like… (book=phineas-redux&ch=24&p=27)
- S: They were always together, but I dare… (book=phineas-redux&ch=24&p=39)
- S: With her broad face, and her double… (book=phineas-redux&ch=24&p=77)
- K: Fame is a skittish jade, more fickle even than Fortune, and apt to shy, and bolt, and plunge away on very trifling causes. ([book=phineas-redux&ch=25&p=6](/read/?book=phineas-redux&ch=25&p=6))
- P: An editor is bound to avoid the… (book=phineas-redux&ch=26&p=18)
- S: No doubt he had acted in direct… (book=phineas-redux&ch=27&p=49)
- S: I don’t know about that.—A poet doesn’t… (book=phineas-redux&ch=28&p=78)
- K: The double pleasure of pulling down an opponent, and of raising oneself, is the charm of a politician’s life. ([book=phineas-redux&ch=30&p=34](/read/?book=phineas-redux&ch=30&p=34))
- K: We can generally read a man’s purpose towards us in his manner, if his purposes are of much moment to us. ([book=phineas-redux&ch=31&p=19](/read/?book=phineas-redux&ch=31&p=19))
- S: Do you mean to say that the… (book=phineas-redux&ch=31&p=79)
- S: Upon the present occasion London was full… (book=phineas-redux&ch=32&p=0)
- S: But as the clerical pretensions are more… (book=phineas-redux&ch=32&p=5)
- S: Gentlemen lacking substantial sympathy with their leader… (book=phineas-redux&ch=32&p=18)
- K: A man destined to sit conspicuously on our Treasury Bench, or on the seat opposite to it, should ask the gods for a thick skin as a first gift. The need of this in our national assembly is greater than elsewhere, because the differences between the men opposed to each other are smaller. ([book=phineas-redux&ch=32&p=30](/read/?book=phineas-redux&ch=32&p=30))
- S: See what we Conservatives can do. In… (book=phineas-redux&ch=32&p=35)
- K: Rights and rules, which are bonds of iron to a little man, are packthread to a giant. ([book=phineas-redux&ch=34&p=30](/read/?book=phineas-redux&ch=34&p=30))
- S: But the prospect of an explanation—or otherwise… (book=phineas-redux&ch=35&p=11)
- S: The vehemence with which his insolence was… (book=phineas-redux&ch=35&p=23)
- S: But mad people never do die. That’s… (book=phineas-redux&ch=37&p=26)
- S: He had a prophecy to make, and… (book=phineas-redux&ch=38&p=16)
- K: The secrets of the world are very marvellous, but they are not themselves half so wonderful as the way in which they become known to the world. ([book=phineas-redux&ch=39&p=45](/read/?book=phineas-redux&ch=39&p=45))
- K: To oblige a friend by inflicting an injury on his enemy is often more easy than to confer a benefit on the friend himself. ([book=phineas-redux&ch=42&p=7](/read/?book=phineas-redux&ch=42&p=7))
- K: When the little dog snarls, the big dog does not connect the snarl with himself, simply fancying that the little dog must be uncomfortable. ([book=phineas-redux&ch=42&p=18](/read/?book=phineas-redux&ch=42&p=18))
- S: The idea of putting old Browborough into… (book=phineas-redux&ch=43&p=9)
- K: In political matters it is very hard for a man in office to be purer than his neighbours—and, when he is so, he becomes troublesome. ([book=phineas-redux&ch=43&p=62](/read/?book=phineas-redux&ch=43&p=62))
- S: I know that you have intended to… (book=phineas-redux&ch=43&p=76)
- K: In these days—when no palpable and immediate punishment is at hand for personal insolence from man to man—personal insolence to one man in a company seems almost to constitute an insult to everyone present. ([book=phineas-redux&ch=45&p=34](/read/?book=phineas-redux&ch=45&p=34))
- S: All history, all romance, all poetry and… (book=phineas-redux&ch=52&p=24)
- K, cut: Making love to a sweet, soft, blushing, willing, though silent girl is a pleasant employment; but the task of declaring love to a stony-hearted, obdurate, ill-conditioned Diana is very disagreeable for any gentleman. ([book=phineas-redux&ch=52&p=63](/read/?book=phineas-redux&ch=52&p=63))
- S: It would be success, Mr. Low—which is… (book=phineas-redux&ch=53&p=52)
- S: The circumstances seemed to be simple; but… (book=phineas-redux&ch=56&p=47)
- K: Many people talk much, and then very many people talk very much more. ([book=phineas-redux&ch=56&p=52](/read/?book=phineas-redux&ch=56&p=52))
- S: We must go after our nature, Plantagenet.… (book=phineas-redux&ch=57&p=86)
- S: I should have thought any dealer would… (book=phineas-redux&ch=59&p=41)
- S: He was essentially a truth-speaking man, if… (book=phineas-redux&ch=61&p=29)
- K: The property of manliness in a man is a great possession, but perhaps there is none that is less understood—which is more generally accorded where it does not exist, or more frequently disallowed where it prevails. ([book=phineas-redux&ch=67&p=33](/read/?book=phineas-redux&ch=67&p=33))
- S: The natural man will probably be manly.… (book=phineas-redux&ch=67&p=40)
- S: No doubt there were other first cousins… (book=phineas-redux&ch=68&p=64)
- S: I don’t much admire your taste, my… (book=phineas-redux&ch=68&p=76)
- K: I doubt whether patriotism can stand the wear and tear and temptation of the front benches in the House of Commons. ([book=phineas-redux&ch=69&p=61](/read/?book=phineas-redux&ch=69&p=61))
- K: An enemy might at any time become a friend, but while an enemy was an enemy he should be trodden on and persecuted. ([book=phineas-redux&ch=70&p=33](/read/?book=phineas-redux&ch=70&p=33))
- K: People go on quarrelling and fancying this and that, and thinking that the world is full of romance and poetry. When they get married they know better. ([book=phineas-redux&ch=75&p=114](/read/?book=phineas-redux&ch=75&p=114))

**The Duke’s Children**: 1 kept of 2

- S: There is no such mischievous nonsense in… (book=the-dukes-children&ch=47&p=43)
- K: From all evil against which the law bars you, you should be barred, at an infinite distance, by honour, by conscience, and nobility. ([book=the-dukes-children&ch=60&p=42](/read/?book=the-dukes-children&ch=60&p=42))

**The Eustace Diamonds**: 0 kept of 1

- S: It was admitted by all her friends,… (book=the-eustace-diamonds&ch=0&p=0)

**The Last Chronicle of Barset**: 1 kept of 1

- K: It is a comfortable feeling to know that you stand on your own ground. Land is about the only thing that can’t fly away. ([book=the-last-chronicle-of-barset&ch=57&p=76](/read/?book=the-last-chronicle-of-barset&ch=57&p=76))

**The Prime Minister**: 1 kept of 10

- S: She had married a vulgar man; and,… (book=the-prime-minister&ch=4&p=7)
- S: But as we do not light up… (book=the-prime-minister&ch=4&p=10)
- S: But the girl can look forward to… (book=the-prime-minister&ch=4&p=13)
- S: Their support was not needed, and therefore… (book=the-prime-minister&ch=11&p=3)
- F: You can never teach them, except by… (book=the-prime-minister&ch=11&p=32)
- S: Because we have been removing restraints on… (book=the-prime-minister&ch=11&p=38)
- S: Each thought himself, especially since this last… (book=the-prime-minister&ch=19&p=15)
- S: He don’t look the sort of fellow… (book=the-prime-minister&ch=19&p=39)
- S: Does not all the world know that… (book=the-prime-minister&ch=19&p=59)
- K: You Ministers go on shuffling the old cards till they are so worn out and dirty that one can hardly tell the pips on them. ([book=the-prime-minister&ch=20&p=38](/read/?book=the-prime-minister&ch=20&p=38))

**The Warden**: 0 kept of 1

- S: It was here that Tom Towers lived,… (book=the-warden&ch=13&p=34)

### Anton Chekhov

**The Bet**: 1 kept of 1

- K: Capital punishment kills a man at once, but lifelong imprisonment kills him slowly. Which executioner is the more humane, he who kills you in a few minutes or he who drags the life out of you in the course of many years? ([book=the-bet&ch=0&p=2](/read/?book=the-bet&ch=0&p=2))

**The Darling**: 0 kept of 2

- S: Kukin’s funeral took place on Tuesday in… (book=the-darling&ch=0&p=32)
- S: When she had seen the last of… (book=the-darling&ch=0&p=105)

**The Trousseau**: 0 kept of 1

- S: I have seen a great many houses… (book=short-fiction-chekhov&ch=9&p=0)

**A Lady’s Story**: 1 kept of 1

- K: Country acquaintances are charming only in the country and in summer; in the town and in winter they lose their charm. ([book=short-fiction-chekhov&ch=150&p=22](/read/?book=short-fiction-chekhov&ch=150&p=22))

**After the Theatre**: 1 kept of 1

- K: There is something beautiful, touching, and poetical about it when one loves and the other is indifferent. ([book=short-fiction-chekhov&ch=210&p=3](/read/?book=short-fiction-chekhov&ch=210&p=3))

**The Two Volodyas**: 0 kept of 2

- S: The Colonel knew by experience that in… (book=short-fiction-chekhov&ch=233&p=3)
- S: And next day she met her lover,… (book=short-fiction-chekhov&ch=233&p=109)

**Ariadne**: 0 kept of 5

- S: Ariadne’s voice, her walk, her hat, even… (book=short-fiction-chekhov&ch=245&p=32)
- S: May the Kotlovitch young lady be your… (book=short-fiction-chekhov&ch=245&p=35)
- S: I remember helping her to get on… (book=short-fiction-chekhov&ch=245&p=37)
- S: After this conversation I lay awake all… (book=short-fiction-chekhov&ch=245&p=89)
- S: Every day we spent in enjoying ourselves… (book=short-fiction-chekhov&ch=245&p=124)

**The Helpmate**: 0 kept of 2

- S: He remembered how in his father’s house… (book=short-fiction-chekhov&ch=246&p=16)
- S: It seemed that if a band of… (book=short-fiction-chekhov&ch=246&p=18)

**An Artist’s Story**: 0 kept of 1

- S: And everything seemed to me young and… (book=short-fiction-chekhov&ch=271&p=25)

**In the Ravine**: 0 kept of 1

- S: Ho-ho-ho! This is a fine daughter-in-law for… (book=short-fiction-chekhov&ch=327&p=32)

### Arthur Conan Doyle

**A Case of Identity**: 2 kept of 3

- K: Depend upon it, there is nothing so unnatural as the commonplace. ([book=a-case-of-identity&ch=0&p=3](/read/?book=a-case-of-identity&ch=0&p=3))
- K: It has long been an axiom of mine that the little things are infinitely the most important. ([book=a-case-of-identity&ch=0&p=57](/read/?book=a-case-of-identity&ch=0&p=57))
- S: You may remember the old Persian saying,… (book=a-case-of-identity&ch=0&p=169)

**A Scandal in Bohemia**: 2 kept of 4

- S: To Sherlock Holmes she is always the… (book=a-scandal-in-bohemia&ch=0&p=0)
- K: You see, but you do not observe. The distinction is clear. ([book=a-scandal-in-bohemia&ch=0&p=21](/read/?book=a-scandal-in-bohemia&ch=0&p=21))
- K: It is a capital mistake to theorise before one has data. Insensibly one begins to twist facts to suit theories, instead of theories to suit facts. ([book=a-scandal-in-bohemia&ch=0&p=31](/read/?book=a-scandal-in-bohemia&ch=0&p=31))
- S: The stage lost a fine actor, even… (book=a-scandal-in-bohemia&ch=1&p=61)

**Silver Blaze**: 0 kept of 1

- S: I shall enumerate them to you, for… (book=silver-blaze&ch=0&p=19)

**The Adventure of Black Peter**: 1 kept of 2

- S: There can be no question, my dear… (book=the-adventure-of-black-peter&ch=0&p=10)
- K: One should always look for a possible alternative, and provide against it. It is the first rule of criminal investigation. ([book=the-adventure-of-black-peter&ch=0&p=157](/read/?book=the-adventure-of-black-peter&ch=0&p=157))

**The Adventure of the Abbey Grange**: 0 kept of 2

- S: The game is afoot. Not a word!… (book=the-adventure-of-the-abbey-grange&ch=0&p=1)
- S: You must look at it this way:… (book=the-adventure-of-the-abbey-grange&ch=0&p=190)

**The Adventure of the Blue Carbuncle**: 0 kept of 2

- S: On the contrary, Watson, you can see… (book=the-adventure-of-the-blue-carbuncle&ch=0&p=30)
- S: My name is Sherlock Holmes. It is… (book=the-adventure-of-the-blue-carbuncle&ch=0&p=181)

**The Adventure of the Bruce-Partington Plans**: 0 kept of 1

- S: Am dining at Goldini’s Restaurant, Gloucester Road,… (book=the-adventure-of-the-bruce-partington-plans&ch=0&p=235)

**The Adventure of the Copper Beeches**: 1 kept of 1

- K: It is my belief, Watson, founded upon my experience, that the lowest and vilest alleys in London do not present a more dreadful record of sin than does the smiling and beautiful countryside. ([book=the-adventure-of-the-copper-beeches&ch=0&p=108](/read/?book=the-adventure-of-the-copper-beeches&ch=0&p=108))

**The Adventure of the Creeping Man**: 0 kept of 1

- S: Come at once if convenient—if inconvenient come… (book=the-adventure-of-the-creeping-man&ch=0&p=3)

**The Adventure of the Devil's Foot**: 0 kept of 5

- S: We are devil-ridden, Mr. Holmes! My poor… (book=the-adventure-of-the-devils-foot&ch=0&p=120)
- S: I owe you both my thanks and… (book=the-adventure-of-the-devils-foot&ch=0&p=153)
- S: Surely the clearest proof of it is… (book=the-adventure-of-the-devils-foot&ch=0&p=173)
- S: I have heard your reasons and regard… (book=the-adventure-of-the-devils-foot&ch=0&p=184)
- S: That is what you may expect to… (book=the-adventure-of-the-devils-foot&ch=0&p=188)

**The Adventure of the Dying Detective**: 0 kept of 5

- S: You fidget me beyond endurance. You, a… (book=the-adventure-of-the-dying-detective&ch=0&p=54)
- S: Indeed, I cannot think why the whole… (book=the-adventure-of-the-dying-detective&ch=0&p=72)
- S: You and I, Watson, we have done… (book=the-adventure-of-the-dying-detective&ch=0&p=76)
- S: But I have reasons to suppose that… (book=the-adventure-of-the-dying-detective&ch=0&p=128)
- S: I give you my word that for… (book=the-adventure-of-the-dying-detective&ch=0&p=181)

**The Adventure of the Lion's Mane**: 0 kept of 1

- S: I am an omnivorous reader with a… (book=the-adventure-of-the-lions-mane&ch=0&p=190)

**The Adventure of the Missing Three-Quarter**: 0 kept of 2

- S: There is so much red tape in… (book=the-adventure-of-the-missing-three-quarter&ch=0&p=82)
- S: A draghound will follow aniseed from here… (book=the-adventure-of-the-missing-three-quarter&ch=0&p=214)

**The Adventure of the Priory School**: 1 kept of 1

- K: It is impossible as I state it, and therefore I must in some respect have stated it wrong. ([book=the-adventure-of-the-priory-school&ch=0&p=195](/read/?book=the-adventure-of-the-priory-school&ch=0&p=195))

**The Adventure of the Red Circle**: 1 kept of 1

- K: Education never ends, Watson. It is a series of lessons with the greatest for the last. ([book=the-adventure-of-the-red-circle&ch=0&p=106](/read/?book=the-adventure-of-the-red-circle&ch=0&p=106))

**The Adventure of the Retired Colourman**: 0 kept of 1

- S: Things must be done decently and in… (book=the-adventure-of-the-retired-colourman&ch=0&p=114)

**The Adventure of the Second Stain**: 1 kept of 1

- K: It is a capital mistake to theorize in advance of the facts. ([book=the-adventure-of-the-second-stain&ch=0&p=139](/read/?book=the-adventure-of-the-second-stain&ch=0&p=139))

**The Adventure of the Six Napoleons**: 0 kept of 1

- S: We’re not jealous of you at Scotland… (book=the-adventure-of-the-six-napoleons&ch=0&p=188)

**The Adventure of the Solitary Cyclist**: 0 kept of 1

- S: I never saw either of them until… (book=the-adventure-of-the-solitary-cyclist&ch=0&p=166)

**The Adventure of the Speckled Band**: 2 kept of 2

- K: When a doctor does go wrong he is the first of criminals. He has nerve and he has knowledge. ([book=the-adventure-of-the-speckled-band&ch=0&p=247](/read/?book=the-adventure-of-the-speckled-band&ch=0&p=247))
- K: Violence does, in truth, recoil upon the violent, and the schemer falls into the pit which he digs for another. ([book=the-adventure-of-the-speckled-band&ch=0&p=278](/read/?book=the-adventure-of-the-speckled-band&ch=0&p=278))

**The Adventure of the Sussex Vampire**: 0 kept of 2

- S: It was a ship which is associated… (book=the-adventure-of-the-sussex-vampire&ch=0&p=9)
- S: This agency stands flat-footed upon the ground,… (book=the-adventure-of-the-sussex-vampire&ch=0&p=15)

**The Adventure of the Three Gables**: 1 kept of 1

- K: I am not the law, but I represent justice so far as my feeble powers go. ([book=the-adventure-of-the-three-gables&ch=0&p=205](/read/?book=the-adventure-of-the-three-gables&ch=0&p=205))

**The Adventure of the Three Garridebs**: 0 kept of 2

- S: In my profession all sorts of odd… (book=the-adventure-of-the-three-garridebs&ch=0&p=113)
- S: It was worth a wound—it was worth… (book=the-adventure-of-the-three-garridebs&ch=0&p=159)

**The Adventure of the Three Students**: 0 kept of 2

- S: Let us hear the suspicions. I will… (book=the-adventure-of-the-three-students&ch=0&p=90)
- S: For once you have fallen low. Let… (book=the-adventure-of-the-three-students&ch=0&p=232)

**The Boscombe Valley Mystery**: 2 kept of 3

- S: It makes a considerable difference to me,… (book=the-boscombe-valley-mystery&ch=0&p=7)
- K: Singularity is almost invariably a clue. The more featureless and commonplace a crime is, the more difficult it is to bring it home. ([book=the-boscombe-valley-mystery&ch=0&p=13](/read/?book=the-boscombe-valley-mystery&ch=0&p=13))
- K: You know my method. It is founded upon the observation of trifles. ([book=the-boscombe-valley-mystery&ch=0&p=215](/read/?book=the-boscombe-valley-mystery&ch=0&p=215))

**The Five Orange Pips**: 1 kept of 1

- K: As Cuvier could correctly describe a whole animal by the contemplation of a single bone, so the observer who has thoroughly understood one link in a series of incidents should be able to accurately state all the other ones, both before and after. ([book=the-five-orange-pips&ch=0&p=136](/read/?book=the-five-orange-pips&ch=0&p=136))

**The Man with the Twisted Lip**: 0 kept of 2

- S: It was difficult to refuse any of… (book=the-man-with-the-twisted-lip&ch=0&p=40)
- S: It makes you quite invaluable as a… (book=the-man-with-the-twisted-lip&ch=0&p=64)

**The Naval Treaty**: 0 kept of 1

- S: It was too bad to spring it… (book=the-naval-treaty&ch=0&p=376)

**The Problem of Thor Bridge**: 1 kept of 1

- K: We must look for consistency. Where there is a want of it we must suspect deception. ([book=the-problem-of-thor-bridge&ch=0&p=190](/read/?book=the-problem-of-thor-bridge&ch=0&p=190))

**The Redheaded League**: 0 kept of 2

- S: I know, my dear Watson, that you… (book=the-red-headed-league&ch=0&p=7)
- S: It is quite a three pipe problem,… (book=the-red-headed-league&ch=0&p=144)

**The Brigadier in England**: 0 kept of 1

- S: I can tell you that it is… (book=brigadier-gerard-stories&ch=14&p=11)

**The Hound of the Baskervilles**: 0 kept of 5

- S: Now is the dramatic moment of fate,… (book=hound-of-the-baskervilles&ch=0&p=42)
- S: Mr. Holmes, they were the footprints of… (book=hound-of-the-baskervilles&ch=1&p=78)
- S: Say, rather, into the region where we… (book=hound-of-the-baskervilles&ch=3&p=50)
- S: Bear in mind, Sir Henry, one of… (book=hound-of-the-baskervilles&ch=5&p=20)
- S: You never tire of the moor. You… (book=hound-of-the-baskervilles&ch=6&p=55)

**The Sign of the Four**: 1 kept of 7

- S: He possesses two out of the three… (book=sign-of-four&ch=0&p=26)
- S: Eliminate all other factors, and the one… (book=sign-of-four&ch=0&p=39)
- S: I never make exceptions. An exception disproves… (book=sign-of-four&ch=1&p=44)
- K: How often have I said to you that when you have eliminated the impossible whatever remains, however improbable, must be the truth? ([book=sign-of-four&ch=5&p=17](/read/?book=sign-of-four&ch=5&p=17))
- S: Your friend can remain.—What do you think… (book=sign-of-four&ch=5&p=53)
- S: No, it’s not quite so bad as… (book=sign-of-four&ch=7&p=68)
- S: He remarks that, while the individual man… (book=sign-of-four&ch=9&p=43)

**A Study in Scarlet**: 3 kept of 11

- S: I had neither kith nor kin in… (book=study-in-scarlet&ch=0&p=6)
- S: Nothing could exceed his energy when the… (book=study-in-scarlet&ch=1&p=3)
- S: His ignorance was as remarkable as his… (book=study-in-scarlet&ch=1&p=11)
- S: Before turning to those moral and mental… (book=study-in-scarlet&ch=1&p=46)
- S: The theories which I have expressed there,… (book=study-in-scarlet&ch=1&p=54)
- S: I had no idea that such individuals… (book=study-in-scarlet&ch=1&p=66)
- S: It’s a very bad definition, but it… (book=study-in-scarlet&ch=2&p=107)
- K: I ought to know by this time that when a fact appears to be opposed to a long train of deductions, it invariably proves to be capable of bearing some other interpretation. ([book=study-in-scarlet&ch=6&p=45](/read/?book=study-in-scarlet&ch=6&p=45))
- S: The question is, what can you make… (book=study-in-scarlet&ch=13&p=4)
- K: In solving a problem of this sort, the grand thing is to be able to reason backwards. ([book=study-in-scarlet&ch=13&p=8](/read/?book=study-in-scarlet&ch=13&p=8))
- K: There are fifty who can reason synthetically for one who can reason analytically. ([book=study-in-scarlet&ch=13&p=8](/read/?book=study-in-scarlet&ch=13&p=8))

**The Casebook of Sherlock Holmes**: 0 kept of 2

- S: I am accustomed to have mystery at… (book=the-casebook-of-sherlock-holmes&ch=0&p=27)
- S: I have my plans. The first thing… (book=the-casebook-of-sherlock-holmes&ch=0&p=158)

**The Valley of Fear**: 0 kept of 2

- S: The vocabulary of Bradshaw is nervous and… (book=valley-of-fear&ch=0&p=68)
- S: Mediocrity knows nothing higher than itself; but… (book=valley-of-fear&ch=0&p=84)

### Arthur Machen

**The Hill of Dreams**: 0 kept of 1

- S: Language, he understood, was chiefly important for… (book=the-hill-of-dreams&ch=3&p=95)

### Arthur W. Pinero

**The Second Mrs. Tanqueray**: 0 kept of 1

- S: I’ve heard you say that from forty… (book=the-second-mrs-tanqueray&ch=0&p=279)

### Auguste Comte

**A General View of Positivism**: 0 kept of 3

- S: It was under Catholic Feudalism that they… (book=a-general-view-of-positivism&ch=1&p=112)
- S: And the principal means of realizing it… (book=a-general-view-of-positivism&ch=2&p=62)
- S: Thus the social position of women is… (book=a-general-view-of-positivism&ch=3&p=41)

### Augustine of Hippo

**The City of God**: 4 kept of 10

- K: To the divine providence it has seemed good to prepare in the world to come for the righteous good things, which the unrighteous shall not enjoy; and for the wicked evil things, by which the good shall not be tormented. ([book=the-city-of-god&ch=9&p=3](/read/?book=the-city-of-god&ch=9&p=3))
- K: So material a difference does it make, not what ills are suffered, but what kind of man suffers them. For, stirred up with the same movement, mud exhales a horrible stench, and ointment emits a fragrant odour. ([book=the-city-of-god&ch=9&p=10](/read/?book=the-city-of-god&ch=9&p=10))
- K: But the dominion of bad men is hurtful chiefly to themselves who rule, for they destroy their own souls by greater licence in wickedness; while those who are put under them in service are not hurt except by their own iniquity. ([book=the-city-of-god&ch=103&p=7](/read/?book=the-city-of-god&ch=103&p=7))
- S: And, consequently, neither am I deceived in… (book=the-city-of-god&ch=325&p=4)
- F: For neither am I deceived in this,… (book=the-city-of-god&ch=325&p=5)
- S: For how can he be happy, if… (book=the-city-of-god&ch=325&p=6)
- S: The philosophers who wished us to have… (book=the-city-of-god&ch=577&p=1)
- K: But if we discard this definition of a people, and, assuming another, say that a people is an assemblage of reasonable beings bound together by a common agreement as to the objects of their love, then, in order to discover the character of any people, we have only to observe what they love. ([book=the-city-of-god&ch=592&p=1](/read/?book=the-city-of-god&ch=592&p=1))
- S: And yet I would not on this… (book=the-city-of-god&ch=592&p=4)
- S: As, therefore, there are two ways of… (book=the-city-of-god&ch=686&p=17)

### Banjo Paterson

**An Outback Marriage**: 0 kept of 1

- S: The noblest study of mankind is man,… (book=an-outback-marriage&ch=7&p=19)

### Barack Obama

**A New Beginning**: 6 kept of 18

- S: So let there be no doubt: the… (book=a-new-beginning&ch=1&p=6)
- S: For peace to come, it is time… (book=a-new-beginning&ch=1&p=7)
- K: Resistance through violence and killing is wrong and it does not succeed. ([book=a-new-beginning&ch=1&p=8](/read/?book=a-new-beginning&ch=1&p=8))
- K: It’s a story with a simple truth: violence is a dead end. It is a sign of neither courage nor power to shoot rockets at sleeping children, or to blow up old women on a bus. That’s not how moral authority is claimed; that’s how it is surrendered. ([book=a-new-beginning&ch=1&p=8](/read/?book=a-new-beginning&ch=1&p=8))
- S: But I do have an unyielding belief… (book=a-new-beginning&ch=2&p=0)
- S: But this much is clear: governments that… (book=a-new-beginning&ch=2&p=1)
- K: Suppressing ideas never succeeds in making them go away. America respects the right of all peaceful and law-abiding voices to be heard around the world, even if we disagree with them. ([book=a-new-beginning&ch=2&p=1](/read/?book=a-new-beginning&ch=2&p=1))
- S: Without these ingredients, elections alone do not… (book=a-new-beginning&ch=2&p=2)
- K: People in every country should be free to choose and live their faith based upon the persuasion of the mind, and the heart, and the soul. This tolerance is essential for religion to thrive, but it’s being challenged in many different ways. ([book=a-new-beginning&ch=2&p=4](/read/?book=a-new-beginning&ch=2&p=4))
- K: I reject the view of some in the West that a woman who chooses to cover her hair is somehow less equal, but I do believe that a woman who is denied an education is denied equality. ([book=a-new-beginning&ch=2&p=10](/read/?book=a-new-beginning&ch=2&p=10))
- S: Our common prosperity will be advanced by… (book=a-new-beginning&ch=2&p=12)
- S: And this is important because no development… (book=a-new-beginning&ch=2&p=16)
- S: But all of us must recognize that… (book=a-new-beginning&ch=2&p=16)
- S: At the same time, we will encourage… (book=a-new-beginning&ch=2&p=17)
- S: And I want to particularly say this… (book=a-new-beginning&ch=2&p=22)
- K: There is one rule that lies at the heart of every religion: that we do unto others as we would have them do unto us. This truth transcends nations and peoples, a belief that isn’t new; that isn’t black or white or brown; that isn’t Christian, or Muslim or Jew. ([book=a-new-beginning&ch=2&p=24](/read/?book=a-new-beginning&ch=2&p=24))
- S: It’s a belief that pulsed in the… (book=a-new-beginning&ch=2&p=24)
- S: We have the power to make the… (book=a-new-beginning&ch=2&p=25)

**Address to a Joint Session of Congress**: 0 kept of 1

- S: So tonight I ask every American to… (book=address-to-congress-2009&ch=2&p=11)

**First Inaugural Address**: 1 kept of 7

- S: At these moments, America has carried on… (book=inaugural-address-2009&ch=0&p=2)
- S: The question we ask today is not… (book=inaugural-address-2009&ch=0&p=18)
- S: Its power to generate wealth and expand… (book=inaugural-address-2009&ch=0&p=19)
- P: Recall that earlier generations faced down fascism… (book=inaugural-address-2009&ch=0&p=21)
- S: They understood that our power alone cannot… (book=inaugural-address-2009&ch=0&p=21)
- S: Instead, they knew that our power grows… (book=inaugural-address-2009&ch=0&p=21)
- K: For as much as government can do and must do, it is ultimately the faith and determination of the American people upon which this nation relies. ([book=inaugural-address-2009&ch=0&p=27](/read/?book=inaugural-address-2009&ch=0&p=27))

**Second Inaugural Address**: 7 kept of 19

- S: We hold these truths to be self-evident,… (book=inaugural-address-2013&ch=0&p=1)
- K: For history tells us that while these truths may be self-evident, they’ve never been self-executing; that while freedom is a gift from God, it must be secured by His people here on Earth. ([book=inaugural-address-2013&ch=0&p=2](/read/?book=inaugural-address-2013&ch=0&p=2))
- K: The patriots of 1776 did not fight to replace the tyranny of a king with the privileges of a few or the rule of a mob. They gave to us a republic, a government of, and by, and for the people, entrusting each generation to keep safe our founding creed. ([book=inaugural-address-2013&ch=0&p=2](/read/?book=inaugural-address-2013&ch=0&p=2))
- K: But we have always understood that when times change, so must we; that fidelity to our founding principles requires new responses to new challenges; that preserving our individual freedoms ultimately requires collective action. ([book=inaugural-address-2013&ch=0&p=9](/read/?book=inaugural-address-2013&ch=0&p=9))
- S: Now, more than ever, we must do… (book=inaugural-address-2013&ch=0&p=9)
- S: America’s possibilities are limitless, for we possess… (book=inaugural-address-2013&ch=0&p=10)
- K: We are true to our creed when a little girl born into the bleakest poverty knows that she has the same chance to succeed as anybody else, because she is an American; she is free, and she is equal, not just in the eyes of God but also in our own. ([book=inaugural-address-2013&ch=0&p=11](/read/?book=inaugural-address-2013&ch=0&p=11))
- S: We, the people, still believe that every… (book=inaugural-address-2013&ch=0&p=13)
- K: We do not believe that in this country freedom is reserved for the lucky, or happiness for the few. ([book=inaugural-address-2013&ch=0&p=14](/read/?book=inaugural-address-2013&ch=0&p=14))
- S: The commitments we make to each other… (book=inaugural-address-2013&ch=0&p=14)
- K: We, the people, still believe that our obligations as Americans are not just to ourselves, but to all posterity. ([book=inaugural-address-2013&ch=0&p=15](/read/?book=inaugural-address-2013&ch=0&p=15))
- S: That’s what will lend meaning to the… (book=inaugural-address-2013&ch=0&p=16)
- S: We will defend our people and uphold… (book=inaugural-address-2013&ch=0&p=18)
- S: America will remain the anchor of strong… (book=inaugural-address-2013&ch=0&p=19)
- F: And we must be a source of… (book=inaugural-address-2013&ch=0&p=19)
- S: Our journey is not complete until all… (book=inaugural-address-2013&ch=0&p=21)
- S: Our journey is not complete until our… (book=inaugural-address-2013&ch=0&p=21)
- S: My fellow Americans, the oath I have… (book=inaugural-address-2013&ch=0&p=24)
- K: You and I, as citizens, have the obligation to shape the debates of our time—not only with the votes we cast, but with the voices we lift in defense of our most ancient values and enduring ideals. ([book=inaugural-address-2013&ch=0&p=25](/read/?book=inaugural-address-2013&ch=0&p=25))

**Farewell Address**: 1 kept of 4

- S: But they knew that democracy does require… (book=obama-farewell-address&ch=0&p=15)
- S: And if anyone can put together a… (book=obama-farewell-address&ch=0&p=18)
- K: But without some common baseline of facts; without a willingness to admit new information, and concede that your opponent is making a fair point, and that science and reason matter, we’ll keep talking past each other, making common ground and compromise impossible. ([book=obama-farewell-address&ch=1&p=7](/read/?book=obama-farewell-address&ch=1&p=7))
- S: So just as we, as citizens, must… (book=obama-farewell-address&ch=1&p=15)

**Nobel Peace Prize Lecture**: 8 kept of 18

- S: I receive this honor with deep gratitude… (book=obama-nobel-lecture&ch=0&p=1)
- S: We must begin by acknowledging the hard… (book=obama-nobel-lecture&ch=0&p=13)
- K: For make no mistake: Evil does exist in the world. A nonviolent movement could not have halted Hitler’s armies. Negotiations cannot convince al Qaeda’s leaders to lay down their arms. To say that force is sometimes necessary is not a call to cynicism—it is a recognition of history; the imperfections of man and the limits of reason. ([book=obama-nobel-lecture&ch=0&p=15](/read/?book=obama-nobel-lecture&ch=0&p=15))
- K: But war itself is never glorious, and we must never trumpet it as such. ([book=obama-nobel-lecture&ch=1&p=0](/read/?book=obama-nobel-lecture&ch=1&p=0))
- S: To begin with, I believe that all… (book=obama-nobel-lecture&ch=1&p=3)
- S: Let me make one final point about… (book=obama-nobel-lecture&ch=1&p=10)
- K: Where force is necessary, we have a moral and strategic interest in binding ourselves to certain rules of conduct. ([book=obama-nobel-lecture&ch=1&p=11](/read/?book=obama-nobel-lecture&ch=1&p=11))
- S: Sanctions must exact a real price. Intransigence… (book=obama-nobel-lecture&ch=1&p=13)
- K: For peace is not merely the absence of visible conflict. Only a just peace based upon the inherent rights and dignity of every individual can truly be lasting. ([book=obama-nobel-lecture&ch=1&p=17](/read/?book=obama-nobel-lecture&ch=1&p=17))
- S: And within America, there has long been… (book=obama-nobel-lecture&ch=1&p=19)
- S: America has never fought a war against… (book=obama-nobel-lecture&ch=2&p=0)
- K: The absence of hope can rot a society from within. ([book=obama-nobel-lecture&ch=2&p=5](/read/?book=obama-nobel-lecture&ch=2&p=5))
- K: As the world grows smaller, you might think it would be easier for human beings to recognize how similar we are; to understand that we all basically want the same things; that we all hope for the chance to live out our lives with some measure of happiness and fulfillment for ourselves and our families. ([book=obama-nobel-lecture&ch=2&p=8](/read/?book=obama-nobel-lecture&ch=2&p=8))
- S: Such a warped view of religion is… (book=obama-nobel-lecture&ch=2&p=10)
- S: For if we lose that faith—if we… (book=obama-nobel-lecture&ch=2&p=13)
- S: So let us reach for the world… (book=obama-nobel-lecture&ch=2&p=15)
- K: We can acknowledge that oppression will always be with us, and still strive for justice. ([book=obama-nobel-lecture&ch=2&p=16](/read/?book=obama-nobel-lecture&ch=2&p=16))
- K: Clear-eyed, we can understand that there will be war, and still strive for peace. We can do that—for that is the story of human progress; that’s the hope of all the world; and at this moment of challenge, that must be our work here on Earth. ([book=obama-nobel-lecture&ch=2&p=16](/read/?book=obama-nobel-lecture&ch=2&p=16))

**State of the Union Address**: 4 kept of 29

- S: For they know that America moves forward… (book=state-of-the-union-2013&ch=0&p=7)
- K: The greatest nation on Earth cannot keep conducting its business by drifting from one manufactured crisis to the next. ([book=state-of-the-union-2013&ch=0&p=19](/read/?book=state-of-the-union-2013&ch=0&p=19))
- S: The American people have worked too hard,… (book=state-of-the-union-2013&ch=0&p=20)
- S: Stronger families. Stronger communities. A stronger America.… (book=state-of-the-union-2013&ch=2&p=15)
- S: At the same time, we’ll engage Russia… (book=state-of-the-union-2013&ch=2&p=23)
- S: And what I believe unites the people… (book=state-of-the-union-2014&ch=0&p=7)
- S: Americans understand that some people will earn… (book=state-of-the-union-2014&ch=2&p=1)
- K: But Americans overwhelmingly agree that no one who works full-time should ever have to raise a family in poverty. ([book=state-of-the-union-2014&ch=2&p=1](/read/?book=state-of-the-union-2014&ch=2&p=1))
- S: After all, that’s the spirit that has… (book=state-of-the-union-2014&ch=2&p=16)
- S: Citizenship means standing up for everyone’s right… (book=state-of-the-union-2014&ch=2&p=17)
- K: It should be the power of our vote, not the size of our bank accounts, that drives our democracy. ([book=state-of-the-union-2014&ch=2&p=17](/read/?book=state-of-the-union-2014&ch=2&p=17))
- S: We have to remain vigilant. But I… (book=state-of-the-union-2014&ch=3&p=1)
- S: For we will not be safer if… (book=state-of-the-union-2014&ch=3&p=2)
- S: And with the Afghan war ending, this… (book=state-of-the-union-2014&ch=3&p=4)
- S: Now, finally, let’s remember that our leadership… (book=state-of-the-union-2014&ch=3&p=10)
- K: My fellow Americans, no other country in the world does what we do. On every issue, the world turns to us, not simply because of the size of our economy or our military might, but because of the ideals we stand for and the burdens we bear to advance them. ([book=state-of-the-union-2014&ch=3&p=14](/read/?book=state-of-the-union-2014&ch=3&p=14))
- S: America, for all that we have endured,… (book=state-of-the-union-2015&ch=0&p=3)
- S: We are a strong, tight-knit family who… (book=state-of-the-union-2015&ch=0&p=10)
- S: That’s what middle class economics is: the… (book=state-of-the-union-2015&ch=0&p=21)
- S: When we make rash decisions, reacting to… (book=state-of-the-union-2015&ch=2&p=2)
- S: We lead best when we combine military… (book=state-of-the-union-2015&ch=2&p=3)
- S: That’s how America leads: not with bluster,… (book=state-of-the-union-2015&ch=2&p=8)
- S: Two thousand fourteen was the planet’s warmest… (book=state-of-the-union-2015&ch=2&p=16)
- S: Because I want this Chamber, I want… (book=state-of-the-union-2015&ch=3&p=18)
- S: I want future generations to know that… (book=state-of-the-union-2015&ch=3&p=19)
- S: I want them to grow up in… (book=state-of-the-union-2015&ch=3&p=19)
- S: My fellow Americans, we too are a… (book=state-of-the-union-2015&ch=3&p=21)
- S: So, my fellow Americans, whatever you may… (book=state-of-the-union-2016&ch=3&p=11)
- S: To vote. To speak out. To stand… (book=state-of-the-union-2016&ch=3&p=11)

### Beatrix Potter

**The Tale of Peter Rabbit**: 0 kept of 1

- S: Your Father had an accident there; he… (book=the-tale-of-peter-rabbit&ch=0&p=3)

### Ben Jonson

**The Alchemist**: 0 kept of 1

- S: Thou art not of the light: That… (book=the-alchemist-jonson&ch=8&p=65)

### Benjamin Disraeli

**On the Principles of the Conservative Party**: 0 kept of 4

- S: Gentlemen, the programme of the Conservative party… (book=disraeli-principles-of-the-conservative-party&ch=0&p=3)
- S: And now, gentlemen, what is the condition… (book=disraeli-principles-of-the-conservative-party&ch=3&p=4)
- S: Pure air, pure water, the inspection of… (book=disraeli-principles-of-the-conservative-party&ch=4&p=2)
- S: Gentlemen, it is to that spirit that… (book=disraeli-principles-of-the-conservative-party&ch=6&p=6)

**Sybil**: 2 kept of 7

- S: But what minutes! Count them by sensation… (book=sybil&ch=1&p=24)
- S: The Duke of Wellington brought to the… (book=sybil&ch=2&p=81)
- S: You think as property has its duties… (book=sybil&ch=16&p=20)
- S: We all of us live too much… (book=sybil&ch=27&p=30)
- K: Predominant opinions are generally the opinions of the generation that is vanishing. ([book=sybil&ch=48&p=26](/read/?book=sybil&ch=48&p=26))
- S: It is the principle of existence, and… (book=sybil&ch=50&p=61)
- K: We live in an age when to be young and to be indifferent can be no longer synonymous. We must prepare for the coming hour. The claims of the future are represented by suffering millions; and the youth of a nation are the trustees of posterity. ([book=sybil&ch=70&p=34](/read/?book=sybil&ch=70&p=34))

### Benjamin Franklin

**The Autobiography of Benjamin Franklin**: 1 kept of 2

- K: So convenient a thing is it to be a reasonable creature, since it enables one to find or make a reason for everything one has a mind to do. ([book=the-autobiography-of-benjamin-franklin&ch=3&p=42](/read/?book=the-autobiography-of-benjamin-franklin&ch=3&p=42))
- S: It happened that they wrought an effect… (book=the-autobiography-of-benjamin-franklin&ch=6&p=38)

### Benjamin Harrison

**Inaugural Address**: 0 kept of 3

- P: The virtues of courage and patriotism have… (book=inaugural-address-1889&ch=0&p=7)
- S: Shall the prejudices and paralysis of slavery… (book=inaugural-address-1889&ch=0&p=12)
- S: Is it not quite possible that the… (book=inaugural-address-1889&ch=1&p=0)

### Bertrand Russell

**Roads to Freedom**: 3 kept of 5

- K: Many of the actions by which men have become rich are far more harmful to the community than the obscure crimes of poor men, yet they go unpunished because they do not interfere with the existing order. ([book=roads-to-freedom&ch=4&p=60](/read/?book=roads-to-freedom&ch=4&p=60))
- S: On the contrary, I believe that the… (book=roads-to-freedom&ch=5&p=49)
- K: A world full of happiness is not beyond human power to create; the obstacles imposed by inanimate nature are not insuperable. The real obstacles lie in the heart of man, and the cure for these is a firm hope, informed and fortified by thought. ([book=roads-to-freedom&ch=5&p=98](/read/?book=roads-to-freedom&ch=5&p=98))
- S: There is a very great deal to… (book=roads-to-freedom&ch=7&p=41)
- K: Often and often, a marriage hardly differs from prostitution except by being harder to escape from. ([book=roads-to-freedom&ch=7&p=76](/read/?book=roads-to-freedom&ch=7&p=76))

**The Practice and Theory of Bolshevism**: 2 kept of 3

- K: The hopes which inspire Communism are, in the main, as admirable as those instilled by the Sermon on the Mount, but they are held as fanatically, and are likely to do as much harm. ([book=the-practice-and-theory-of-bolshevism&ch=0&p=3](/read/?book=the-practice-and-theory-of-bolshevism&ch=0&p=3))
- S: It makes it possible to suppose that,… (book=the-practice-and-theory-of-bolshevism&ch=4&p=26)
- K: One who believes, as I do, that the free intellect is the chief engine of human progress, cannot but be fundamentally opposed to Bolshevism, as much as to the Church of Rome. ([book=the-practice-and-theory-of-bolshevism&ch=8&p=33](/read/?book=the-practice-and-theory-of-bolshevism&ch=8&p=33))

**The Problems of Philosophy**: 17 kept of 106

- S: But the other colours which appear under… (book=the-problems-of-philosophy&ch=0&p=13)
- S: Similar difficulties arise when we consider the… (book=the-problems-of-philosophy&ch=0&p=19)
- S: And the same applies still more obviously… (book=the-problems-of-philosophy&ch=0&p=21)
- S: Thus a problem arises as to the… (book=the-problems-of-philosophy&ch=0&p=25)
- S: But Berkeley retains the merit of having… (book=the-problems-of-philosophy&ch=0&p=31)
- S: He admits that there must be something… (book=the-problems-of-philosophy&ch=0&p=34)
- S: But he thinks that this something cannot… (book=the-problems-of-philosophy&ch=0&p=34)
- S: This they hold, as Berkeley does, chiefly… (book=the-problems-of-philosophy&ch=0&p=36)
- S: But whether valid or not, the argument… (book=the-problems-of-philosophy&ch=0&p=38)
- S: Thus our familiar table, which has roused… (book=the-problems-of-philosophy&ch=0&p=46)
- S: In this chapter we have to ask… (book=the-problems-of-philosophy&ch=1&p=0)
- S: For if we cannot be sure of… (book=the-problems-of-philosophy&ch=1&p=1)
- S: This is an uncomfortable possibility; but although… (book=the-problems-of-philosophy&ch=1&p=2)
- S: Although we are doubting the physical existence… (book=the-problems-of-philosophy&ch=1&p=3)
- K: In fact, whatever else may be doubtful, some at least of our immediate experiences seem absolutely certain. ([book=the-problems-of-philosophy&ch=1&p=4](/read/?book=the-problems-of-philosophy&ch=1&p=4))
- S: By inventing the method of doubt, and… (book=the-problems-of-philosophy&ch=1&p=8)
- S: Thus it is our particular thoughts and… (book=the-problems-of-philosophy&ch=1&p=11)
- S: Here, therefore, we have, for what it… (book=the-problems-of-philosophy&ch=1&p=12)
- S: The problem we have to consider is… (book=the-problems-of-philosophy&ch=1&p=13)
- S: When we have enumerated all the sense-data… (book=the-problems-of-philosophy&ch=1&p=13)
- S: If the cloth completely hides the table,… (book=the-problems-of-philosophy&ch=1&p=14)
- K: This seems plainly absurd; but whoever wishes to become a philosopher must learn not to be frightened by absurdities. ([book=the-problems-of-philosophy&ch=1&p=15](/read/?book=the-problems-of-philosophy&ch=1&p=15))
- S: But the sense-data are private to each… (book=the-problems-of-philosophy&ch=1&p=17)
- S: Thus, if there are to be public… (book=the-problems-of-philosophy&ch=1&p=17)
- S: Thus it is the fact that different… (book=the-problems-of-philosophy&ch=1&p=21)
- S: We must therefore, if possible, find, in… (book=the-problems-of-philosophy&ch=1&p=24)
- K: In one sense it must be admitted that we can never prove the existence of things other than ourselves and our experiences. ([book=the-problems-of-philosophy&ch=1&p=25](/read/?book=the-problems-of-philosophy&ch=1&p=25))
- K: There is no logical impossibility in the supposition that the whole of life is a dream, in which we ourselves create all the objects that come before us. ([book=the-problems-of-philosophy&ch=1&p=27](/read/?book=the-problems-of-philosophy&ch=1&p=27))
- S: But although this is not logically impossible,… (book=the-problems-of-philosophy&ch=1&p=28)
- S: If the cat appears at one moment… (book=the-problems-of-philosophy&ch=1&p=29)
- S: But if it is merely a set… (book=the-problems-of-philosophy&ch=1&p=30)
- S: If the cat exists whether I see… (book=the-problems-of-philosophy&ch=1&p=31)
- S: Thus the behaviour of the sense-data which… (book=the-problems-of-philosophy&ch=1&p=32)
- S: But the difficulty in the case of… (book=the-problems-of-philosophy&ch=1&p=33)
- S: But dreams are more or less suggested… (book=the-problems-of-philosophy&ch=1&p=34)
- K: Of course it is not by argument that we originally come by our belief in an independent external world. We find this belief ready in ourselves as soon as we begin to reflect: it is what may be called an instinctive belief. ([book=the-problems-of-philosophy&ch=1&p=36](/read/?book=the-problems-of-philosophy&ch=1&p=36))
- S: We should never have been led to… (book=the-problems-of-philosophy&ch=1&p=37)
- S: We may therefore admit—though with a slight… (book=the-problems-of-philosophy&ch=1&p=39)
- S: But among our instinctive beliefs some are… (book=the-problems-of-philosophy&ch=1&p=41)
- K: It is of course possible that all or any of our beliefs may be mistaken, and therefore all ought to be held with at least some slight element of doubt. But we cannot have reason to reject a belief except on the ground of some other belief. ([book=the-problems-of-philosophy&ch=1&p=44](/read/?book=the-problems-of-philosophy&ch=1&p=44))
- P: Most philosophers, rightly or wrongly, believe that… (book=the-problems-of-philosophy&ch=1&p=46)
- S: Whether this be the case or not,… (book=the-problems-of-philosophy&ch=1&p=47)
- S: The fundamental principle in the analysis of… (book=the-problems-of-philosophy&ch=4&p=56)
- S: But if we are to be able… (book=the-problems-of-philosophy&ch=5&p=1)
- S: But the real question is: Do any… (book=the-problems-of-philosophy&ch=5&p=10)
- S: It is to be observed that all… (book=the-problems-of-philosophy&ch=5&p=11)
- S: Experience has shown us that, hitherto, the… (book=the-problems-of-philosophy&ch=5&p=12)
- K: The man who has fed the chicken every day throughout its life at last wrings its neck instead, showing that more refined views as to the uniformity of nature would have been useful to the chicken. ([book=the-problems-of-philosophy&ch=5&p=16](/read/?book=the-problems-of-philosophy&ch=5&p=16))
- S: We have therefore to distinguish the fact… (book=the-problems-of-philosophy&ch=5&p=18)
- K: The business of science is to find uniformities, such as the laws of motion and the law of gravitation, to which, so far as our experience extends, there are no exceptions. ([book=the-problems-of-philosophy&ch=5&p=22](/read/?book=the-problems-of-philosophy&ch=5&p=22))
- S: This brings us back to the question:… (book=the-problems-of-philosophy&ch=5&p=23)
- S: We have therefore still to seek for… (book=the-problems-of-philosophy&ch=5&p=25)
- S: The first is that, even if some… (book=the-problems-of-philosophy&ch=5&p=30)
- S: The second is that the reign of… (book=the-problems-of-philosophy&ch=5&p=31)
- S: Under the same circumstances, a sufficient number… (book=the-problems-of-philosophy&ch=5&p=34)
- K: All arguments which, on the basis of experience, argue as to the future or the unexperienced parts of the past or present, assume the inductive principle; hence we can never use experience to prove the inductive principle without begging the question. ([book=the-problems-of-philosophy&ch=5&p=43](/read/?book=the-problems-of-philosophy&ch=5&p=43))
- S: All our conduct is based upon associations… (book=the-problems-of-philosophy&ch=5&p=45)
- S: They constitute the means of drawing inferences… (book=the-problems-of-philosophy&ch=6&p=2)
- S: In all our knowledge of general principles,… (book=the-problems-of-philosophy&ch=6&p=4)
- S: In fact, the truth of the principle… (book=the-problems-of-philosophy&ch=6&p=10)
- S: In addition to the logical principles which… (book=the-problems-of-philosophy&ch=6&p=18)
- S: It must be admitted, for the reasons… (book=the-problems-of-philosophy&ch=6&p=20)
- S: Thus, while admitting that all knowledge is… (book=the-problems-of-philosophy&ch=6&p=23)
- S: Thus all knowledge which asserts existence is… (book=the-problems-of-philosophy&ch=6&p=29)
- S: Perhaps the most important example of non-logical… (book=the-problems-of-philosophy&ch=6&p=30)
- S: But it is fairly obvious that they… (book=the-problems-of-philosophy&ch=6&p=33)
- S: In the present connection, it is only… (book=the-problems-of-philosophy&ch=6&p=34)
- K: All pure mathematics is a priori, like logic. This was strenuously denied by the empirical philosophers, who maintained that experience was as much the source of our knowledge of arithmetic as of our knowledge of geography. ([book=the-problems-of-philosophy&ch=6&p=35](/read/?book=the-problems-of-philosophy&ch=6&p=35))
- S: But as soon as we are able… (book=the-problems-of-philosophy&ch=6&p=37)
- S: Such generalizations always remain mere facts: we… (book=the-problems-of-philosophy&ch=6&p=40)
- S: In any possible world, on the contrary,… (book=the-problems-of-philosophy&ch=6&p=40)
- S: We have now seen that there are… (book=the-problems-of-philosophy&ch=6&p=52)
- S: The question which must next occupy us… (book=the-problems-of-philosophy&ch=6&p=52)
- S: And more particularly, how can there be… (book=the-problems-of-philosophy&ch=6&p=52)
- K: Since erroneous beliefs are often held just as strongly as true beliefs, it becomes a difficult question how they are to be distinguished from true beliefs. ([book=the-problems-of-philosophy&ch=11&p=1](/read/?book=the-problems-of-philosophy&ch=11&p=1))
- S: There is, however, a preliminary question which… (book=the-problems-of-philosophy&ch=11&p=2)
- S: There are three points to observe in… (book=the-problems-of-philosophy&ch=11&p=5)
- K: In fact, truth and falsehood are properties of beliefs and statements: hence a world of mere matter, since it would contain no beliefs or statements, would also contain no truth or falsehood. ([book=the-problems-of-philosophy&ch=11&p=8](/read/?book=the-problems-of-philosophy&ch=11&p=8))
- S: Hence, although truth and falsehood are properties… (book=the-problems-of-philosophy&ch=11&p=10)
- S: The third of the above requisites leads… (book=the-problems-of-philosophy&ch=11&p=11)
- S: The first is that there is no… (book=the-problems-of-philosophy&ch=11&p=14)
- S: Thus coherence as the definition of truth… (book=the-problems-of-philosophy&ch=11&p=17)
- S: For the above two reasons, coherence cannot… (book=the-problems-of-philosophy&ch=11&p=20)
- S: The necessity of allowing for falsehood makes… (book=the-problems-of-philosophy&ch=11&p=23)
- S: Judging or believing is a certain complex… (book=the-problems-of-philosophy&ch=11&p=47)
- S: Having now decided what we mean by… (book=the-problems-of-philosophy&ch=11&p=52)
- S: Most philosophers—or, at any rate, very many—profess… (book=the-problems-of-philosophy&ch=13&p=0)
- S: But as against these apparent facts—infinite extent… (book=the-problems-of-philosophy&ch=13&p=25)
- S: Hence the reasons for regarding space and… (book=the-problems-of-philosophy&ch=13&p=27)
- K: Thus, while our knowledge of what is has become less than it was formerly supposed to be, our knowledge of what may be is enormously increased. ([book=the-problems-of-philosophy&ch=13&p=30](/read/?book=the-problems-of-philosophy&ch=13&p=30))
- S: It examines critically the principles employed in… (book=the-problems-of-philosophy&ch=13&p=40)
- S: But as regards what would be commonly… (book=the-problems-of-philosophy&ch=13&p=42)
- S: But there are beliefs—such, for example, as… (book=the-problems-of-philosophy&ch=13&p=46)
- S: Thus utility does not belong to philosophy.… (book=the-problems-of-philosophy&ch=14&p=3)
- K: It is exclusively among the goods of the mind that the value of philosophy is to be found; and only those who are not indifferent to these goods can be persuaded that the study of philosophy is not a waste of time. ([book=the-problems-of-philosophy&ch=14&p=5](/read/?book=the-problems-of-philosophy&ch=14&p=5))
- S: It is true that this is partly… (book=the-problems-of-philosophy&ch=14&p=8)
- K: Thus, to a great extent, the uncertainty of philosophy is more apparent than real: those questions which are already capable of definite answers are placed in the sciences, while those only to which, at present, no definite answer can be given, remain to form the residue which is called philosophy. ([book=the-problems-of-philosophy&ch=14&p=10](/read/?book=the-problems-of-philosophy&ch=14&p=10))
- S: Thus, while diminishing our feeling of certainty… (book=the-problems-of-philosophy&ch=14&p=20)
- S: Philosophic contemplation, when it is unalloyed, does… (book=the-problems-of-philosophy&ch=14&p=24)
- S: The desire to prove this is a… (book=the-problems-of-philosophy&ch=14&p=26)
- S: In contemplation, on the contrary, we start… (book=the-problems-of-philosophy&ch=14&p=27)
- K: Knowledge is a form of union of Self and not-Self; like all union, it is impaired by dominion, and therefore by any attempt to force the universe into conformity with what we find in ourselves. ([book=the-problems-of-philosophy&ch=14&p=28](/read/?book=the-problems-of-philosophy&ch=14&p=28))
- S: There is a widespread philosophical tendency towards… (book=the-problems-of-philosophy&ch=14&p=29)
- S: The man who finds pleasure in such… (book=the-problems-of-philosophy&ch=14&p=31)
- S: The true philosophic contemplation, on the contrary,… (book=the-problems-of-philosophy&ch=14&p=32)
- K: The impartiality which, in contemplation, is the unalloyed desire for truth, is the very same quality of mind which, in action, is justice, and in emotion is that universal love which can be given to all, and not only to those who are judged useful or admirable. ([book=the-problems-of-philosophy&ch=14&p=36](/read/?book=the-problems-of-philosophy&ch=14&p=36))

### Bill Clinton

**State of the Union Address**: 0 kept of 1

- P: We are fortunate to be alive at… (book=state-of-the-union-2000&ch=0&p=1)

### Booker T. Washington

**Up from Slavery**: 6 kept of 11

- K: I pity from the bottom of my heart any nation or body of people that is so unfortunate as to get entangled in the net of slavery. ([book=up-from-slavery&ch=0&p=52](/read/?book=up-from-slavery&ch=0&p=52))
- S: This I say, not to justify slavery—on… (book=up-from-slavery&ch=0&p=56)
- S: I used to picture the way that… (book=up-from-slavery&ch=1&p=57)
- K: I have learned that success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed. ([book=up-from-slavery&ch=1&p=58](/read/?book=up-from-slavery&ch=1&p=58))
- K: Every persecuted individual and race should get much consolation out of the great human law, which is universal and eternal, that merit, no matter under what skin found, is, in the long run, recognized and rewarded. ([book=up-from-slavery&ch=1&p=62](/read/?book=up-from-slavery&ch=1&p=62))
- K: The older I grow, the more I am convinced that there is no education which one can get from books and costly apparatus that is equal to that which can be gotten from contact with great men and women. ([book=up-from-slavery&ch=2&p=49](/read/?book=up-from-slavery&ch=2&p=49))
- S: At Hampton I not only learned that… (book=up-from-slavery&ch=3&p=41)
- S: At that institution I got my first… (book=up-from-slavery&ch=3&p=41)
- K: My experience has been that the time to test a true gentleman is to observe him when he is in contact with individuals of a race that is less fortunate than his own. ([book=up-from-slavery&ch=5&p=34](/read/?book=up-from-slavery&ch=5&p=34))
- K: In all things that are purely social we can be as separate as the fingers, yet one as the hand in all things essential to mutual progress. ([book=up-from-slavery&ch=13&p=17](/read/?book=up-from-slavery&ch=13&p=17))
- S: The home life of the English seems… (book=up-from-slavery&ch=15&p=68)

### Bram Stoker

**Dracula**: 3 kept of 20

- S: Welcome to my house! Enter freely and… (book=dracula&ch=1&p=9)
- S: Welcome to my house. Come freely. Go… (book=dracula&ch=1&p=10)
- S: I am Dracula; and I bid you… (book=dracula&ch=1&p=12)
- S: I am all in a sea of… (book=dracula&ch=1&p=33)
- S: We are in Transylvania; and Transylvania is… (book=dracula&ch=1&p=52)
- S: They whispered together, and then they all… (book=dracula&ch=2&p=74)
- S: He is young and strong; there are… (book=dracula&ch=2&p=76)
- S: The last I saw of Count Dracula… (book=dracula&ch=3&p=81)
- S: I suppose that we women are such… (book=dracula&ch=4&p=34)
- S: Well, she succeeded somewhat, for, though sympathy… (book=dracula&ch=7&p=29)
- S: He is a philosopher and a metaphysician,… (book=dracula&ch=8&p=72)
- S: He seemed so confident that I, remembering… (book=dracula&ch=9&p=130)
- K: I have always thought that a wild animal never looks so well as when some obstacle of pronounced durability is between us; a personal experience has intensified rather than diminished that idea. ([book=dracula&ch=10&p=70](/read/?book=dracula&ch=10&p=70))
- S: Oh, friend John, it is a strange… (book=dracula&ch=12&p=114)
- S: Well, I shall tell you. My thesis… (book=dracula&ch=13&p=135)
- S: One and all we felt that the… (book=dracula&ch=15&p=74)
- S: How good and thoughtful he is; the… (book=dracula&ch=16&p=57)
- S: No one but a woman can help… (book=dracula&ch=16&p=106)
- K: I sometimes think we must be all mad and that we shall wake to sanity in strait-waistcoats. ([book=dracula&ch=19&p=128](/read/?book=dracula&ch=19&p=128))
- K: But we are strong, each in our purpose; and we are all more strong together. ([book=dracula&ch=23&p=5](/read/?book=dracula&ch=23&p=5))

### Calvin Coolidge

**The Inspiration of the Declaration of Independence**: 1 kept of 2

- S: The Continental Congress was not only composed… (book=coolidge-declaration-of-independence&ch=0&p=6)
- K: Governments do not make ideals, but ideals make governments. This is both historically and logically true. ([book=coolidge-declaration-of-independence&ch=2&p=2](/read/?book=coolidge-declaration-of-independence&ch=2&p=2))

**State of the Union Address**: 0 kept of 2

- S: On account of the integration of large… (book=state-of-the-union-1923&ch=2&p=0)
- P: Those who do not want to be… (book=state-of-the-union-1923&ch=2&p=15)

**The Autobiography of Calvin Coolidge**: 2 kept of 2

- K: It is not industry, but idleness, that is degrading. All kinds of work from the most menial service to the most exalted station are alike honorable. ([book=the-autobiography-of-calvin-coolidge&ch=1&p=99](/read/?book=the-autobiography-of-calvin-coolidge&ch=1&p=99))
- K: There is no right to strike against the public safety by anybody, any time, anywhere. ([book=the-autobiography-of-calvin-coolidge&ch=2&p=161](/read/?book=the-autobiography-of-calvin-coolidge&ch=2&p=161))

### Charles Babbage

**Passages from the Life of a Philosopher**: 1 kept of 4

- S: It is difficult to estimate the misery… (book=passages-from-the-life-of-a-philosopher&ch=53&p=30)
- S: Almost all thinking men who have studied… (book=passages-from-the-life-of-a-philosopher&ch=57&p=39)
- K: In the works of the Creator ever open to our examination, we possess a firm basis on which to raise the superstructure of an enlightened creed. The more man inquires into the laws which regulate the material universe, the more he is convinced that all its varied forms arise from the action of a few simple principles. ([book=passages-from-the-life-of-a-philosopher&ch=57&p=40](/read/?book=passages-from-the-life-of-a-philosopher&ch=57&p=40))
- S: I may now state, as the result… (book=passages-from-the-life-of-a-philosopher&ch=57&p=46)

### Charles Brockden Brown

**Wieland**: 1 kept of 11

- S: I feel little reluctance in complying with… (book=wieland&ch=0&p=0)
- S: In the midst of my despair, I… (book=wieland&ch=0&p=0)
- S: I used to suppose that certain evils… (book=wieland&ch=8&p=81)
- S: Purposes fraught with horror, that shun the… (book=wieland&ch=9&p=16)
- S: Bloodshed is the trade, and horror is… (book=wieland&ch=13&p=26)
- S: My narrative may be invaded by inaccuracy… (book=wieland&ch=15&p=12)
- S: I sought not in her visage, for… (book=wieland&ch=16&p=36)
- K: Grief carries its own antidote along with it. When thought becomes merely a vehicle of pain, its progress must be stopped. ([book=wieland&ch=19&p=42](/read/?book=wieland&ch=19&p=42))
- S: A woman capable of recollection in danger,… (book=wieland&ch=21&p=60)
- S: Dost thou wish me to complete the… (book=wieland&ch=23&p=35)
- S: Ruffian or devil, black as hell or… (book=wieland&ch=25&p=21)

### Charles Darwin

**The Origin of Species**: 2 kept of 14

- S: Pigeons can be mated for life, and… (book=origin-of-species&ch=6&p=7)
- S: And thus, the forms of life throughout… (book=origin-of-species&ch=13&p=4)
- S: Owing to this struggle, variations, however slight… (book=origin-of-species&ch=14&p=5)
- S: We will now discuss in a little… (book=origin-of-species&ch=14&p=8)
- S: It may metaphorically be said that natural… (book=origin-of-species&ch=20&p=25)
- S: Lastly, looking not to any one time,… (book=origin-of-species&ch=43&p=30)
- K: If it could be demonstrated that any complex organ existed, which could not possibly have been formed by numerous, successive, slight modifications, my theory would absolutely break down. But I can find out no such case. ([book=origin-of-species&ch=46&p=0](/read/?book=origin-of-species&ch=46&p=0))
- S: I may here premise, that I have… (book=origin-of-species&ch=52&p=0)
- S: He who rejects this view of the… (book=origin-of-species&ch=80&p=3)
- S: He may disbelieve in the immense intervals… (book=origin-of-species&ch=80&p=4)
- P: I am convinced that natural selection has… (book=origin-of-species&ch=98&p=126)
- K: Great is the power of steady misrepresentation; but the history of science shows that fortunately this power does not long endure. ([book=origin-of-species&ch=98&p=127](/read/?book=origin-of-species&ch=98&p=127))
- S: I see no good reasons why the… (book=origin-of-species&ch=98&p=131)
- S: When I view all beings not as… (book=origin-of-species&ch=98&p=179)

**The Voyage of the Beagle**: 0 kept of 4

- S: It is easy to specify the individual… (book=the-voyage-of-the-beagle&ch=1&p=40)
- S: That country will have to learn, like… (book=the-voyage-of-the-beagle&ch=6&p=100)
- S: It makes one’s blood boil, yet heart… (book=the-voyage-of-the-beagle&ch=20&p=102)
- S: As the force of impressions generally depends… (book=the-voyage-of-the-beagle&ch=20&p=119)

### Charles Dickens

**A Christmas Carol**: 3 kept of 15

- S: Marley was dead, to begin with. There… (book=a-christmas-carol&ch=0&p=0)
- S: And Scrooge’s name was good upon ’Change… (book=a-christmas-carol&ch=0&p=0)
- S: Oh! but he was a tight-fisted hand… (book=a-christmas-carol&ch=0&p=6)
- S: But why do spirits walk the earth,… (book=a-christmas-carol&ch=0&p=147)
- K: Mankind was my business. The common welfare was my business; charity, mercy, forbearance, and benevolence were, all, my business. The dealings of my trade were but a drop of water in the comprehensive ocean of my business! ([book=a-christmas-carol&ch=0&p=169](/read/?book=a-christmas-carol&ch=0&p=169))
- S: In came a fiddler with a music-book,… (book=a-christmas-carol&ch=1&p=102)
- S: The happiness he gives is quite as… (book=a-christmas-carol&ch=1&p=115)
- S: And they cling to me, appealing from… (book=a-christmas-carol&ch=2&p=187)
- S: The Spirit answered not, but pointed onward… (book=a-christmas-carol&ch=3&p=4)
- S: Strike, Shadow, strike! And see his good… (book=a-christmas-carol&ch=3&p=83)
- K: I will live in the Past, the Present, and the Future. ([book=a-christmas-carol&ch=3&p=166](/read/?book=a-christmas-carol&ch=3&p=166))
- S: They are here—I am here—the shadows of… (book=a-christmas-carol&ch=4&p=3)
- K: I am as light as a feather, I am as happy as an angel, I am as merry as a schoolboy, I am as giddy as a drunken man. A merry Christmas to everybody! A happy new year to all the world! ([book=a-christmas-carol&ch=4&p=5](/read/?book=a-christmas-carol&ch=4&p=5))
- S: It was a turkey! He never could… (book=a-christmas-carol&ch=4&p=31)
- S: His own heart laughed, and that was… (book=a-christmas-carol&ch=4&p=71)

**A Tale of Two Cities**: 3 kept of 21

- S: France, less favoured on the whole as… (book=a-tale-of-two-cities&ch=0&p=5)
- S: For I’m a devil at a quick… (book=a-tale-of-two-cities&ch=1&p=46)
- S: But, perhaps the confidential bachelor clerks in… (book=a-tale-of-two-cities&ch=3&p=12)
- S: The beach was a desert of heaps… (book=a-tale-of-two-cities&ch=3&p=27)
- S: Feelings! I have no time for them,… (book=a-tale-of-two-cities&ch=3&p=72)
- S: The best and the worst are known… (book=a-tale-of-two-cities&ch=3&p=95)
- S: And a beautiful world we live in,… (book=a-tale-of-two-cities&ch=4&p=76)
- S: But indeed, at that time, putting to… (book=a-tale-of-two-cities&ch=6&p=8)
- S: Sadly, sadly, the sun rose; it rose… (book=a-tale-of-two-cities&ch=10&p=69)
- S: Expressive signs of what made them poor,… (book=a-tale-of-two-cities&ch=13&p=6)
- K: Detestation of the high is the involuntary homage of the low. ([book=a-tale-of-two-cities&ch=14&p=56](/read/?book=a-tale-of-two-cities&ch=14&p=56))
- S: He had loved Lucie Manette from the… (book=a-tale-of-two-cities&ch=15&p=6)
- S: Work, comrades all, work! Work, Jacques One,… (book=a-tale-of-two-cities&ch=26&p=50)
- S: The sea of black and threatening waters,… (book=a-tale-of-two-cities&ch=26&p=96)
- S: Liberty, equality, fraternity, or death;—the last, much… (book=a-tale-of-two-cities&ch=34&p=1)
- S: Looking at the Jury and the turbulent… (book=a-tale-of-two-cities&ch=35&p=11)
- S: Before that unjust Tribunal, there was little… (book=a-tale-of-two-cities&ch=38&p=107)
- S: Tell the Wind and the Fire where… (book=a-tale-of-two-cities&ch=41&p=39)
- S: Nevertheless, you shall not get the better… (book=a-tale-of-two-cities&ch=43&p=78)
- K: Crush humanity out of shape once more, under similar hammers, and it will twist itself into the same tortured forms. Sow the same seed of rapacious license and oppression over again, and it will surely yield the same fruit according to its kind. ([book=a-tale-of-two-cities&ch=44&p=1](/read/?book=a-tale-of-two-cities&ch=44&p=1))
- K: I see a beautiful city and a brilliant people rising from this abyss, and, in their struggles to be truly free, in their triumphs and defeats, through long years to come, I see the evil of this time and of the previous time of which this is the natural birth, gradually making expiation for itself and wearing out. ([book=a-tale-of-two-cities&ch=44&p=52](/read/?book=a-tale-of-two-cities&ch=44&p=52))

**Barnaby Rudge**: 7 kept of 66

- S: Whether these, and many other stories of… (book=barnaby-rudge&ch=0&p=4)
- S: In the chimneys of the disused rooms,… (book=barnaby-rudge&ch=0&p=6)
- S: The wheeling and circling flights of runts,… (book=barnaby-rudge&ch=0&p=7)
- S: You tell me, first, that a man… (book=barnaby-rudge&ch=0&p=98)
- K: He was past the prime of life, but Father Time is not always a hard parent, and, though he tarries for none of his children, often lays his hand lightly upon those who have used him well; making them old men and women inexorably enough, but leaving their hearts and spirits young and in full vigour. ([book=barnaby-rudge&ch=1&p=39](/read/?book=barnaby-rudge&ch=1&p=39))
- S: If they are angels’ eyes, why do… (book=barnaby-rudge&ch=2&p=62)
- S: As certain liquors, confined in casks too… (book=barnaby-rudge&ch=3&p=30)
- S: Like some other ladies who in remote… (book=barnaby-rudge&ch=3&p=71)
- S: Something will come of this. I hope… (book=barnaby-rudge&ch=3&p=79)
- S: Heaven forgive me if I am wrong,… (book=barnaby-rudge&ch=5&p=95)
- S: Mrs. Varden was a lady of what… (book=barnaby-rudge&ch=6&p=0)
- K: Whether they were right or wrong in this conjecture, certain it is that minds, like bodies, will often fall into a pimpled ill-conditioned state from mere excess of comfort, and like them, are often successfully cured by remedies in themselves very nauseous and unpalatable. ([book=barnaby-rudge&ch=6&p=3](/read/?book=barnaby-rudge&ch=6&p=3))
- K: God help the man whose heart ever changes with the world, as an old mansion when it becomes an inn! ([book=barnaby-rudge&ch=9&p=25](/read/?book=barnaby-rudge&ch=9&p=25))
- S: Sometimes he walks, and sometimes runs. He’s… (book=barnaby-rudge&ch=9&p=41)
- S: Because they was never drawed out of… (book=barnaby-rudge&ch=10&p=16)
- S: The flip had had no flavour till… (book=barnaby-rudge&ch=10&p=28)
- S: A shade passed over Mr. Willet’s face… (book=barnaby-rudge&ch=10&p=31)
- S: If he has any soul at all,… (book=barnaby-rudge&ch=11&p=67)
- S: This was the end of all his… (book=barnaby-rudge&ch=12&p=89)
- S: In summer time, its pumps suggest to… (book=barnaby-rudge&ch=14&p=6)
- S: I will hear you with the patience… (book=barnaby-rudge&ch=14&p=27)
- S: That you must excuse. He is a… (book=barnaby-rudge&ch=14&p=29)
- S: I have been taught to look upon… (book=barnaby-rudge&ch=14&p=39)
- S: I am very sorry, too, Ned, but… (book=barnaby-rudge&ch=14&p=43)
- S: The very idea of marrying a girl… (book=barnaby-rudge&ch=14&p=77)
- K: Who would not rather see a poor idiot happy in the sunlight, than a wise man pining in a darkened jail! ([book=barnaby-rudge&ch=24&p=6](/read/?book=barnaby-rudge&ch=24&p=6))
- S: Here again, the raven was in a… (book=barnaby-rudge&ch=24&p=69)
- K: The thoughts of worldly men are forever regulated by a moral law of gravitation, which, like the physical one, holds them down to earth. ([book=barnaby-rudge&ch=28&p=0](/read/?book=barnaby-rudge&ch=28&p=0))
- S: It is curious to imagine these people… (book=barnaby-rudge&ch=28&p=2)
- S: The envious man beholds his neighbours’ honours… (book=barnaby-rudge&ch=28&p=3)
- K: So do the shadows of our own desires stand between us and our better angels, and thus their brightness is eclipsed. ([book=barnaby-rudge&ch=28&p=3](/read/?book=barnaby-rudge&ch=28&p=3))
- S: Everything was fresh and gay, as though… (book=barnaby-rudge&ch=28&p=4)
- S: Though early in the season, it was… (book=barnaby-rudge&ch=28&p=4)
- S: In shady spots, the morning dew sparkled… (book=barnaby-rudge&ch=28&p=5)
- S: Even the light wind, whose rustling was… (book=barnaby-rudge&ch=28&p=5)
- S: This is the sort of chap for… (book=barnaby-rudge&ch=37&p=16)
- S: The bare fact of being patronised by… (book=barnaby-rudge&ch=38&p=38)
- S: You don’t mean to say their old… (book=barnaby-rudge&ch=38&p=70)
- S: There was something so very ghastly in… (book=barnaby-rudge&ch=38&p=72)
- S: I don’t say half I mean. I… (book=barnaby-rudge&ch=39&p=47)
- S: Friends, home? A fig for ’em all;… (book=barnaby-rudge&ch=39&p=60)
- S: He says I’m his lamb! Oh gracious,… (book=barnaby-rudge&ch=69&p=11)
- S: Indeed this gentleman’s stoicism was of that… (book=barnaby-rudge&ch=73&p=2)
- S: As he quitted the room, Sir John’s… (book=barnaby-rudge&ch=74&p=85)
- S: The symbol of its dignity—stamped upon every… (book=barnaby-rudge&ch=75&p=8)
- S: With them who stood upon the brink… (book=barnaby-rudge&ch=75&p=12)
- S: The dreadful hour of separation, which even… (book=barnaby-rudge&ch=75&p=12)
- S: Barnaby knew that the jail was a… (book=barnaby-rudge&ch=75&p=13)
- S: Do you think they’ll reprieve me in… (book=barnaby-rudge&ch=75&p=17)
- S: Ha, ha, ha! See the hangman, when… (book=barnaby-rudge&ch=75&p=20)
- S: Hugh’s was the dogged desperation of a… (book=barnaby-rudge&ch=75&p=25)
- S: Such was the wholesome growth of the… (book=barnaby-rudge&ch=75&p=26)
- S: Then he turned away himself, like one… (book=barnaby-rudge&ch=75&p=39)
- S: Into the street outside the jail’s main… (book=barnaby-rudge&ch=76&p=2)
- S: Their dusky figures moving to and fro,… (book=barnaby-rudge&ch=76&p=4)
- S: Whenever the chimes of the neighbouring church… (book=barnaby-rudge&ch=76&p=6)
- S: This man, from forming, as it were,… (book=barnaby-rudge&ch=76&p=8)
- S: By and by, the feeble light grew… (book=barnaby-rudge&ch=76&p=9)
- S: And now, the sun’s first beams came… (book=barnaby-rudge&ch=76&p=10)
- S: I’m not frightened, Hugh. I’m quite happy.… (book=barnaby-rudge&ch=76&p=40)
- S: He still wore the broken peacock’s feathers… (book=barnaby-rudge&ch=76&p=43)
- S: Hugh looked about him, nodded gloomily to… (book=barnaby-rudge&ch=76&p=45)
- S: It took so much time to drag… (book=barnaby-rudge&ch=76&p=48)
- S: Don’t say that. You were not to… (book=barnaby-rudge&ch=76&p=63)
- S: He spoke no more, but moved onward… (book=barnaby-rudge&ch=76&p=75)
- K: The men who learn endurance, are they who call the whole world, brother. ([book=barnaby-rudge&ch=78&p=16](/read/?book=barnaby-rudge&ch=78&p=16))

**Bleak House**: 2 kept of 15

- S: London. Michaelmas term lately over, and the… (book=bleak-house&ch=0&p=0)
- S: But the evil of it is that… (book=bleak-house&ch=1&p=3)
- S: He is a gentleman of strict conscience,… (book=bleak-house&ch=1&p=12)
- K: It is said that the children of the very poor are not brought up, but dragged up. ([book=bleak-house&ch=5&p=79](/read/?book=bleak-house&ch=5&p=79))
- S: I only ask to be free. The… (book=bleak-house&ch=5&p=146)
- S: Wen I see him a-layin’ so stritched… (book=bleak-house&ch=10&p=112)
- S: He had a cane, he had an… (book=bleak-house&ch=13&p=88)
- S: Mr. Chadband is a large yellow man… (book=bleak-house&ch=18&p=33)
- S: What is peace? Is it war? No.… (book=bleak-house&ch=18&p=35)
- S: It’s my old girl that advises. She… (book=bleak-house&ch=26&p=90)
- S: I don’t think—not to put too fine… (book=bleak-house&ch=31&p=18)
- S: Take care, while you are young, that… (book=bleak-house&ch=33&p=163)
- K: The one great principle of the English law is to make business for itself. ([book=bleak-house&ch=38&p=7](/read/?book=bleak-house&ch=38&p=7))
- S: I should have considered—not to put too… (book=bleak-house&ch=46&p=89)
- S: Not to put too fine a point… (book=bleak-house&ch=46&p=95)

**David Copperfield**: 4 kept of 17

- K: Whether I shall turn out to be the hero of my own life, or whether that station will be held by anybody else, these pages must show. ([book=david-copperfield&ch=0&p=0](/read/?book=david-copperfield&ch=0&p=0))
- S: You’ll find us rough, sir, but you’ll… (book=david-copperfield&ch=2&p=27)
- S: Dan’l, I’d better go into the house,… (book=david-copperfield&ch=2&p=125)
- S: Daybreak had come, and the sun was… (book=david-copperfield&ch=8&p=115)
- S: I say, David, to the young this… (book=david-copperfield&ch=9&p=180)
- S: When I lived at home with papa… (book=david-copperfield&ch=10&p=38)
- S: Because, if it was so long ago,… (book=david-copperfield&ch=13&p=32)
- S: My mother is likewise a very ’umble… (book=david-copperfield&ch=15&p=103)
- S: There ain’t no sort of orse that… (book=david-copperfield&ch=18&p=118)
- S: I find my breath gets short, but… (book=david-copperfield&ch=20&p=53)
- S: What a world of gammon and spinach… (book=david-copperfield&ch=21&p=117)
- K: He is quite a good fellow—nobody’s enemy but his own. ([book=david-copperfield&ch=24&p=83](/read/?book=david-copperfield&ch=24&p=83))
- S: Other things are all very well in… (book=david-copperfield&ch=24&p=95)
- K: Ride on! Roughshod if need be, smooth-shod if that will do, but ride on! Ride on over all obstacles, and win the race! ([book=david-copperfield&ch=27&p=165](/read/?book=david-copperfield&ch=27&p=165))
- S: Let sleeping dogs lie—who wants to rouse… (book=david-copperfield&ch=38&p=170)
- S: Britannia, that unfortunate female, is always before… (book=david-copperfield&ch=42&p=6)
- K: There can be no disparity in marriage like unsuitability of mind and purpose. ([book=david-copperfield&ch=44&p=123](/read/?book=david-copperfield&ch=44&p=123))

**Dombey and Son**: 0 kept of 2

- S: He’s tough, Ma’am, tough, is J. B.… (book=dombey-and-son&ch=6&p=24)
- S: The sea, Floy, what is it that… (book=dombey-and-son&ch=7&p=192)

**Great Expectations**: 1 kept of 8

- S: My father’s family name being Pirrip, and… (book=great-expectations&ch=0&p=0)
- S: Mrs. Joe was a very clean housekeeper,… (book=great-expectations&ch=3&p=7)
- S: You are not afraid of a woman… (book=great-expectations&ch=7&p=50)
- K: So, throughout life, our worst weaknesses and meannesses are usually committed for the sake of the people whom we most despise. ([book=great-expectations&ch=26&p=7](/read/?book=great-expectations&ch=26&p=7))
- S: All the truth of my position came… (book=great-expectations&ch=38&p=66)
- S: Estella, to the last hour of my… (book=great-expectations&ch=43&p=72)
- S: And if you could say that to… (book=great-expectations&ch=58&p=43)
- S: I took her hand in mine, and… (book=great-expectations&ch=58&p=46)

**The Old Curiosity Shop**: 0 kept of 6

- S: Send forth the child and childish man… (book=old-curiosity-shop&ch=11&p=21)
- S: The very dogs were all asleep, and… (book=old-curiosity-shop&ch=27&p=11)
- S: In mind, she was of a strong… (book=old-curiosity-shop&ch=32&p=12)
- S: Full of that vague kind of penitence… (book=old-curiosity-shop&ch=39&p=0)
- S: There are bad people in it Mr.… (book=old-curiosity-shop&ch=55&p=54)
- S: She never tasted it—it can’t be tasted… (book=old-curiosity-shop&ch=56&p=40)

**Oliver Twist**: 0 kept of 9

- S: Come, Oliver! Wipe your eyes with the… (book=oliver-twist&ch=2&p=47)
- S: Why everybody lets him alone enough, for… (book=oliver-twist&ch=4&p=28)
- S: It was a nice sickly season just… (book=oliver-twist&ch=5&p=0)
- S: And it’s a great deal better, Work’us,… (book=oliver-twist&ch=5&p=22)
- S: I have walked a long way. I… (book=oliver-twist&ch=7&p=24)
- S: What do you watch me for? Why… (book=oliver-twist&ch=8&p=12)
- S: Although Oliver had been brought up by… (book=oliver-twist&ch=9&p=22)
- S: By what, or by whom, nobody knows,… (book=oliver-twist&ch=10&p=44)
- S: I only know two sorts of boys.… (book=oliver-twist&ch=13&p=64)

**Our Mutual Friend**: 0 kept of 3

- S: Professionally he declines and he falls, and… (book=our-mutual-friend&ch=7&p=154)
- S: You’ll make money of your good looks,… (book=our-mutual-friend&ch=37&p=50)
- S: I want to be something so much… (book=our-mutual-friend&ch=54&p=69)

**The Pickwick Papers**: 2 kept of 18

- S: Kent, sir—everybody knows Kent—apples, cherries, hops, and… (book=pickwick-papers&ch=1&p=118)
- K: There are very few moments in a man’s existence when he experiences so much ludicrous distress, or meets with so little charitable commiseration, as when he is in pursuit of his own hat. ([book=pickwick-papers&ch=3&p=40](/read/?book=pickwick-papers&ch=3&p=40))
- S: There was a fine gentle wind, and… (book=pickwick-papers&ch=3&p=42)
- S: Did it ever strike you, on such… (book=pickwick-papers&ch=4&p=16)
- S: ‘Can I view thee panting, lying /… (book=pickwick-papers&ch=14&p=30)
- S: And a wery good name it is;… (book=pickwick-papers&ch=15&p=65)
- S: Tongue—, well that’s a wery good thing… (book=pickwick-papers&ch=18&p=108)
- D: Battledore and shuttlecock’s a wery good game,… (book=pickwick-papers&ch=19&p=90)
- S: Take example by your father, my boy,… (book=pickwick-papers&ch=19&p=114)
- S: I took a good deal o’ pains… (book=pickwick-papers&ch=19&p=119)
- S: It’s over, and can’t be helped, and… (book=pickwick-papers&ch=22&p=18)
- D: Ven you’re a married man, Samivel, you’ll… (book=pickwick-papers&ch=26&p=117)
- K: Happy, happy Christmas, that can win us back to the delusions of our childish days; that can recall to the old man the pleasures of his youth; that can transport the sailor and the traveller, thousands of miles away, back to his own fireside and his quiet home! ([book=pickwick-papers&ch=27&p=8](/read/?book=pickwick-papers&ch=27&p=8))
- S: Poetry’s unnat’ral; no man ever talked poetry… (book=pickwick-papers&ch=32&p=57)
- S: I’ve got some friends as’ll do either… (book=pickwick-papers&ch=32&p=105)
- S: All these things, combined with the noises… (book=pickwick-papers&ch=34&p=163)
- S: I’m not wery much in the habit… (book=pickwick-papers&ch=42&p=130)
- S: Wotever is, is right, as the young… (book=pickwick-papers&ch=50&p=12)

### Charlotte Brontë

**Jane Eyre**: 2 kept of 9

- S: I am glad you are no relation… (book=jane-eyre&ch=3&p=96)
- K: If people were always kind and obedient to those who are cruel and unjust, the wicked people would have it all their own way: they would never feel afraid, and so they would never alter, but would grow worse and worse. ([book=jane-eyre&ch=5&p=55](/read/?book=jane-eyre&ch=5&p=55))
- S: But what have I to do with… (book=jane-eyre&ch=7&p=7)
- S: I had had no communication by letter… (book=jane-eyre&ch=9&p=17)
- S: Many, no doubt; and I shall be… (book=jane-eyre&ch=11&p=7)
- K: It is in vain to say human beings ought to be satisfied with tranquillity: they must have action; and they will make it if they cannot find it. ([book=jane-eyre&ch=11&p=9](/read/?book=jane-eyre&ch=11&p=9))
- S: I had not intended to love him;… (book=jane-eyre&ch=16&p=107)
- S: I scorn the counterfeit sentiment you offer:… (book=jane-eyre&ch=33&p=187)
- S: I recalled the voice I had heard;… (book=jane-eyre&ch=35&p=5)

**Shirley**: 1 kept of 1

- K: Old maids, like the houseless and unemployed poor, should not ask for a place and an occupation in the world; the demand disturbs the happy and rich—it disturbs parents. ([book=shirley&ch=21&p=52](/read/?book=shirley&ch=21&p=52))

**Villette**: 0 kept of 1

- S: Monsieur, sit down; listen to me. I… (book=villette&ch=35&p=77)

### Charlotte Perkins Gilman

**The Yellow Wallpaper**: 0 kept of 2

- S: This wallpaper has a kind of sub-pattern… (book=the-yellow-wallpaper-gilman&ch=0&p=80)
- S: You think you have mastered it, but… (book=the-yellow-wallpaper-gilman&ch=0&p=146)

**Women and Economics**: 0 kept of 1

- S: From her work, loved and honored though… (book=women-and-economics&ch=12&p=75)

### Christopher Marlowe

**The Tragical History of Doctor Faustus**: 2 kept of 10

- S: Si peccasse negamus fallimur et nulla est… (book=doctor-faustus-marlowe&ch=1&p=11)
- S: O, Faustus! lay that damned book aside,… (book=doctor-faustus-marlowe&ch=1&p=21)
- S: How am I glutted with conceit of… (book=doctor-faustus-marlowe&ch=1&p=24)
- S: Unhappy spirits that fell with Lucifer, /… (book=doctor-faustus-marlowe&ch=3&p=23)
- K: Why this is hell, nor am I out of it: / Think’st thou that I who saw the face of God, / And tasted the eternal joys of Heaven, / Am not tormented with ten thousand hells, / In being deprived of everlasting bliss? ([book=doctor-faustus-marlowe&ch=3&p=27](/read/?book=doctor-faustus-marlowe&ch=3&p=27))
- K: I do repent; and yet I do despair: / Hell strives with grace for conquest in my breast: / What shall I do to shun the snares of death? ([book=doctor-faustus-marlowe&ch=14&p=17](/read/?book=doctor-faustus-marlowe&ch=14&p=17))
- S: God forbade it indeed; but Faustus hath… (book=doctor-faustus-marlowe&ch=16&p=16)
- S: Ay, pray for me, pray for me!… (book=doctor-faustus-marlowe&ch=16&p=23)
- S: Stand still, you ever-moving spheres of Heaven,… (book=doctor-faustus-marlowe&ch=16&p=28)
- S: The Devil will come, and Faustus must… (book=doctor-faustus-marlowe&ch=16&p=29)

**Edward II**: 0 kept of 2

- S: What should a priest do with so… (book=edward-ii&ch=0&p=71)
- S: Sweet father, here unto thy murdered ghost… (book=edward-ii&ch=23&p=58)

**The Jew of Malta**: 0 kept of 1

- S: Fornication—but that was in another country; /… (book=the-jew-of-malta&ch=12&p=31)

### Confucius

**Analects**: 1 kept of 1

- K: From of old, death has been the lot of all men; but if the people have no faith in their rulers, there is no standing for the state. ([book=analects&ch=284&p=2](/read/?book=analects&ch=284&p=2))

### D. H. Lawrence

**Lady Chatterley’s Lover**: 1 kept of 2

- K: Ours is essentially a tragic age, so we refuse to take it tragically. ([book=lady-chatterleys-lover&ch=0&p=0](/read/?book=lady-chatterleys-lover&ch=0&p=0))
- G (book=lady-chatterleys-lover&ch=16&p=68)

**Sons and Lovers**: 0 kept of 3

- S: Each forgot everything save the hatred of… (book=sons-and-lovers&ch=0&p=272)
- S: And I’ve tried to find out—and I… (book=sons-and-lovers&ch=8&p=131)
- S: A sort of hush: the whole night… (book=sons-and-lovers&ch=10&p=162)

**Women in Love**: 0 kept of 1

- S: Mystic equality lies in abstraction, not in… (book=women-in-love&ch=16&p=133)

### Daisy Ashford

**The Young Visiters**: 0 kept of 8

- D: You look rarther rash my dear your… (book=the-young-visiters&ch=1&p=8)
- D: Ethel was calm but she felt excited… (book=the-young-visiters&ch=1&p=13)
- D: My own room is next the bath… (book=the-young-visiters&ch=1&p=36)
- D: Oh I see said the Earl but… (book=the-young-visiters&ch=4&p=51)
- D: Oh indeed I should cried Mr. Salteena… (book=the-young-visiters&ch=4&p=73)
- D: This is agony cried Mr. Salteena clutching… (book=the-young-visiters&ch=7&p=41)
- D: Her name was called Lady Helena Herring… (book=the-young-visiters&ch=11&p=2)
- D: Ethel and Bernard returned from their Honymoon… (book=the-young-visiters&ch=11&p=4)

### Daniel Defoe

**The Life and Adventures of Robinson Crusoe**: 3 kept of 4

- K: This grieved me heartily; and now I saw, though too late, the folly of beginning a work before we count the cost, and before we judge rightly of our own strength to go through with it. ([book=robinson-crusoe&ch=8&p=50](/read/?book=robinson-crusoe&ch=8&p=50))
- K: Today we love what tomorrow we hate; today we seek what tomorrow we shun; today we desire what tomorrow we fear, nay, even tremble at the apprehensions of. ([book=robinson-crusoe&ch=10&p=46](/read/?book=robinson-crusoe&ch=10&p=46))
- K: But it is never too late to be wise; and I cannot but advise all considering men, whose lives are attended with such extraordinary incidents as mine, or even though not so extraordinary, not to slight such secret intimations of Providence, let them come from what invisible intelligence they will. ([book=robinson-crusoe&ch=11&p=56](/read/?book=robinson-crusoe&ch=11&p=56))
- P: There are some secret springs in the… (book=robinson-crusoe&ch=12&p=42)

### Dashiell Hammett

**The Maltese Falcon**: 0 kept of 1

- S: I’ve thrown myself on your mercy, told… (book=the-maltese-falcon&ch=5&p=70)

### David Hume

**A Treatise of Human Nature**: 6 kept of 19

- K: The imagination has the command over all its ideas, and can join, and mix, and vary them in all the ways possible. ([book=a-treatise-of-human-nature&ch=19&p=19](/read/?book=a-treatise-of-human-nature&ch=19&p=19))
- S: Now as we call everything custom, which… (book=a-treatise-of-human-nature&ch=20&p=27)
- S: But philosophers observing, that almost in every… (book=a-treatise-of-human-nature&ch=24&p=10)
- S: This possibility is converted into certainty by… (book=a-treatise-of-human-nature&ch=24&p=11)
- S: From the observation of several parallel instances,… (book=a-treatise-of-human-nature&ch=24&p=13)
- S: It is from the resemblance of the… (book=a-treatise-of-human-nature&ch=28&p=4)
- K: Nothing shows more the force of habit in reconciling us to any phenomenon, than this, that men are not astonished at the operations of their own reason, at the same time, that they admire the instinct of animals, and find a difficulty in explaining it, merely because it cannot be reduced to the very same principles. ([book=a-treatise-of-human-nature&ch=28&p=17](/read/?book=a-treatise-of-human-nature&ch=28&p=17))
- S: For do our Theologians pretend to make… (book=a-treatise-of-human-nature&ch=33&p=83)
- S: This deficiency in our ideas is not,… (book=a-treatise-of-human-nature&ch=35&p=19)
- K: Nothing is more dangerous to reason than the flights of the imagination, and nothing has been the occasion of more mistakes among philosophers. ([book=a-treatise-of-human-nature&ch=35&p=20](/read/?book=a-treatise-of-human-nature&ch=35&p=20))
- S: And indeed, when we consider how aptly… (book=a-treatise-of-human-nature&ch=60&p=40)
- K: The same experienced union has the same effect on the mind, whether the united objects be motives, volitions and actions; or figure and motion. We may change the names of things; but their nature and their operation on the understanding never change. ([book=a-treatise-of-human-nature&ch=60&p=44](/read/?book=a-treatise-of-human-nature&ch=60&p=44))
- S: I define necessity two ways, conformable to… (book=a-treatise-of-human-nature&ch=61&p=12)
- S: Men are less blamed for such evil… (book=a-treatise-of-human-nature&ch=61&p=27)
- S: But by asserting that actions render a… (book=a-treatise-of-human-nature&ch=61&p=28)
- K: Morality is a subject that interests us above all others: We fancy the peace of society to be at stake in every decision concerning it; and it is evident, that this concern must make our speculations appear more real and solid, than where the subject is, in a great measure, indifferent to us. ([book=a-treatise-of-human-nature&ch=71&p=2](/read/?book=a-treatise-of-human-nature&ch=71&p=2))
- S: Without this advantage I never should have… (book=a-treatise-of-human-nature&ch=71&p=4)
- S: Unless, therefore, we will allow, that nature… (book=a-treatise-of-human-nature&ch=73&p=39)
- K: Here then is a proposition, which, I think, may be regarded as certain, that it is only from the selfishness and confined generosity of men, along with the scanty provision nature has made for his wants, that justice derives its origin. ([book=a-treatise-of-human-nature&ch=74&p=66](/read/?book=a-treatise-of-human-nature&ch=74&p=66))

**An Enquiry Concerning Human Understanding**: 44 kept of 251

- K: It is certain that the easy and obvious philosophy will always, with the generality of mankind, have the preference above the accurate and abstruse; and by many will be recommended, not only as more agreeable, but more useful than the other. ([book=an-enquiry-concerning-human-understanding&ch=0&p=8](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=8))
- S: On the contrary, the abstruse philosophy, being… (book=an-enquiry-concerning-human-understanding&ch=0&p=9)
- S: The feelings of our heart, the agitation… (book=an-enquiry-concerning-human-understanding&ch=0&p=9)
- S: It is easy for a profound philosopher… (book=an-enquiry-concerning-human-understanding&ch=0&p=11)
- S: But a philosopher, who purposes only to… (book=an-enquiry-concerning-human-understanding&ch=0&p=12)
- S: The mere philosopher is a character, which… (book=an-enquiry-concerning-human-understanding&ch=0&p=14)
- S: The most perfect character is supposed to… (book=an-enquiry-concerning-human-understanding&ch=0&p=16)
- S: It seems, then, that nature has pointed… (book=an-enquiry-concerning-human-understanding&ch=0&p=19)
- K: Be a philosopher; but, amidst all your philosophy, be still a man. ([book=an-enquiry-concerning-human-understanding&ch=0&p=20](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=20))
- S: We may begin with observing, that one… (book=an-enquiry-concerning-human-understanding&ch=0&p=23)
- K: All polite letters are nothing but pictures of human life in various attitudes and situations; and inspire us with different sentiments, of praise or blame, admiration or ridicule, according to the qualities of the object, which they set before us. ([book=an-enquiry-concerning-human-understanding&ch=0&p=24](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=24))
- K: The anatomist presents to the eye the most hideous and disagreeable objects; but his science is useful to the painter in delineating even a Venus or an Helen. ([book=an-enquiry-concerning-human-understanding&ch=0&p=26](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=26))
- K: Accuracy is, in every case, advantageous to beauty, and just reasoning to delicate sentiment. In vain would we exalt the one by depreciating the other. ([book=an-enquiry-concerning-human-understanding&ch=0&p=27](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=27))
- S: And though a philosopher may live remote… (book=an-enquiry-concerning-human-understanding&ch=0&p=28)
- K: The sweetest and most inoffensive path of life leads through the avenues of science and learning; and whoever can either remove any obstructions in this way, or open up any new prospect, ought so far to be esteemed a benefactor to mankind. ([book=an-enquiry-concerning-human-understanding&ch=0&p=30](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=30))
- K: Obscurity, indeed, is painful to the mind as well as to the eye; but to bring light from obscurity, by whatever labour, must needs be delightful and rejoicing. ([book=an-enquiry-concerning-human-understanding&ch=0&p=31](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=31))
- S: Chased from the open country, these robbers… (book=an-enquiry-concerning-human-understanding&ch=0&p=34)
- S: The only method of freeing learning, at… (book=an-enquiry-concerning-human-understanding&ch=0&p=38)
- K: Accurate and just reasoning is the only catholic remedy, fitted for all persons and all dispositions; and is alone able to subvert that abstruse philosophy and metaphysical jargon, which, being mixed up with popular superstition, renders it in a manner impenetrable to careless reasoners, and gives it the air of science and wisdom. ([book=an-enquiry-concerning-human-understanding&ch=0&p=40](/read/?book=an-enquiry-concerning-human-understanding&ch=0&p=40))
- S: It becomes, therefore, no inconsiderable part of… (book=an-enquiry-concerning-human-understanding&ch=0&p=43)
- S: And shall we esteem it worthy the… (book=an-enquiry-concerning-human-understanding&ch=0&p=49)
- S: And still more happy, if, reasoning in… (book=an-enquiry-concerning-human-understanding&ch=0&p=61)
- K: All the colours of poetry, however splendid, can never paint natural objects in such a manner as to make the description be taken for a real landscape. ([book=an-enquiry-concerning-human-understanding&ch=1&p=1](/read/?book=an-enquiry-concerning-human-understanding&ch=1&p=1))
- K: Nothing, at first view, may seem more unbounded than the thought of man, which not only escapes all human power and authority, but is not even restrained within the limits of nature and reality. ([book=an-enquiry-concerning-human-understanding&ch=1&p=7](/read/?book=an-enquiry-concerning-human-understanding&ch=1&p=7))
- S: And while the body is confined to… (book=an-enquiry-concerning-human-understanding&ch=1&p=8)
- K: What never was seen, or heard of, may yet be conceived; nor is anything beyond the power of thought, except what implies an absolute contradiction. ([book=an-enquiry-concerning-human-understanding&ch=1&p=8](/read/?book=an-enquiry-concerning-human-understanding&ch=1&p=8))
- S: But though our thought seems to possess… (book=an-enquiry-concerning-human-understanding&ch=1&p=9)
- S: First, when we analyze our thoughts or… (book=an-enquiry-concerning-human-understanding&ch=1&p=11)
- S: The idea of God, as meaning an… (book=an-enquiry-concerning-human-understanding&ch=1&p=12)
- S: Those who would assert that this position… (book=an-enquiry-concerning-human-understanding&ch=1&p=13)
- S: If it happen, from a defect of… (book=an-enquiry-concerning-human-understanding&ch=1&p=14)
- P: All ideas, especially abstract ones, are naturally… (book=an-enquiry-concerning-human-understanding&ch=1&p=24)
- S: On the contrary, all impressions, that is,… (book=an-enquiry-concerning-human-understanding&ch=1&p=25)
- S: Among different languages, even where we cannot… (book=an-enquiry-concerning-human-understanding&ch=2&p=3)
- S: To me, there appear to be only… (book=an-enquiry-concerning-human-understanding&ch=2&p=4)
- S: All the objects of human reason or… (book=an-enquiry-concerning-human-understanding&ch=3&p=0)
- S: It may, therefore, be a subject worthy… (book=an-enquiry-concerning-human-understanding&ch=3&p=4)
- S: All reasonings concerning matter of fact seem… (book=an-enquiry-concerning-human-understanding&ch=3&p=7)
- S: And here it is constantly supposed that… (book=an-enquiry-concerning-human-understanding&ch=3&p=8)
- S: I shall venture to affirm, as a… (book=an-enquiry-concerning-human-understanding&ch=3&p=12)
- K: Such is the influence of custom, that, where it is strongest, it not only covers our natural ignorance, but even conceals itself, and seems not to take place, merely because it is found in the highest degree. ([book=an-enquiry-concerning-human-understanding&ch=3&p=20](/read/?book=an-enquiry-concerning-human-understanding&ch=3&p=20))
- S: In a word, then, every effect is… (book=an-enquiry-concerning-human-understanding&ch=3&p=27)
- S: Hence we may discover the reason why… (book=an-enquiry-concerning-human-understanding&ch=3&p=29)
- S: It is confessed, that the utmost effort… (book=an-enquiry-concerning-human-understanding&ch=3&p=30)
- S: These ultimate springs and principles are totally… (book=an-enquiry-concerning-human-understanding&ch=3&p=31)
- S: Every part of mixed mathematics proceeds upon… (book=an-enquiry-concerning-human-understanding&ch=3&p=34)
- S: When we reason a priori, and consider… (book=an-enquiry-concerning-human-understanding&ch=3&p=37)
- K: The best expedient to prevent this confusion, is to be modest in our pretensions; and even to discover the difficulty ourselves before it is objected to us. By this means, we may make a kind of merit of our very ignorance. ([book=an-enquiry-concerning-human-understanding&ch=4&p=2](/read/?book=an-enquiry-concerning-human-understanding&ch=4&p=2))
- S: I say then, that, even after we… (book=an-enquiry-concerning-human-understanding&ch=4&p=3)
- S: That there are no demonstrative arguments in… (book=an-enquiry-concerning-human-understanding&ch=4&p=15)
- S: Now whatever is intelligible, and can be… (book=an-enquiry-concerning-human-understanding&ch=4&p=16)
- S: If we be, therefore, engaged by arguments… (book=an-enquiry-concerning-human-understanding&ch=4&p=17)
- S: We have said that all arguments concerning… (book=an-enquiry-concerning-human-understanding&ch=4&p=18)
- S: In reality, all arguments from experience are… (book=an-enquiry-concerning-human-understanding&ch=4&p=20)
- S: But you must confess that the inference… (book=an-enquiry-concerning-human-understanding&ch=4&p=29)
- S: If you hesitate, therefore, a moment, or… (book=an-enquiry-concerning-human-understanding&ch=4&p=38)
- S: It is certain that, while we aspire… (book=an-enquiry-concerning-human-understanding&ch=5&p=1)
- S: While we study with attention the vanity… (book=an-enquiry-concerning-human-understanding&ch=5&p=2)
- K: Every passion is mortified by it, except the love of truth; and that passion never is, nor can be, carried to too high a degree. ([book=an-enquiry-concerning-human-understanding&ch=5&p=5](/read/?book=an-enquiry-concerning-human-understanding&ch=5&p=5))
- S: It is surprising, therefore, that this philosophy,… (book=an-enquiry-concerning-human-understanding&ch=5&p=5)
- S: By flattering no irregular passion, it gains… (book=an-enquiry-concerning-human-understanding&ch=5&p=6)
- K: Nature will always maintain her rights, and prevail in the end over any abstract reasoning whatsoever. ([book=an-enquiry-concerning-human-understanding&ch=5&p=7](/read/?book=an-enquiry-concerning-human-understanding&ch=5&p=7))
- S: By employing that word, we pretend not… (book=an-enquiry-concerning-human-understanding&ch=5&p=15)
- S: Perhaps we can push our enquiries no… (book=an-enquiry-concerning-human-understanding&ch=5&p=16)
- S: And it is certain we here advance… (book=an-enquiry-concerning-human-understanding&ch=5&p=17)
- S: This hypothesis seems even the only one… (book=an-enquiry-concerning-human-understanding&ch=5&p=18)
- K: All inferences from experience, therefore, are effects of custom, not of reasoning. ([book=an-enquiry-concerning-human-understanding&ch=5&p=19](/read/?book=an-enquiry-concerning-human-understanding&ch=5&p=19))
- K: Custom, then, is the great guide of human life. It is that principle alone which renders our experience useful to us, and makes us expect, for the future, a similar train of events with those which have appeared in the past. ([book=an-enquiry-concerning-human-understanding&ch=5&p=20](/read/?book=an-enquiry-concerning-human-understanding&ch=5&p=20))
- S: Without the influence of custom, we should… (book=an-enquiry-concerning-human-understanding&ch=5&p=21)
- S: All belief of matter of fact or… (book=an-enquiry-concerning-human-understanding&ch=5&p=27)
- S: All these operations are a species of… (book=an-enquiry-concerning-human-understanding&ch=5&p=29)
- K: Nothing is more free than the imagination of man; and though it cannot exceed that original stock of ideas furnished by the internal and external senses, it has unlimited power of mixing, compounding, separating, and dividing these ideas, in all the varieties of fiction and vision. ([book=an-enquiry-concerning-human-understanding&ch=6&p=0](/read/?book=an-enquiry-concerning-human-understanding&ch=6&p=0))
- S: For as there is no matter of… (book=an-enquiry-concerning-human-understanding&ch=6&p=6)
- S: These principles of connection or association we… (book=an-enquiry-concerning-human-understanding&ch=6&p=17)
- S: Though there be no such thing as… (book=an-enquiry-concerning-human-understanding&ch=7&p=0)
- S: If we allow, that belief is nothing… (book=an-enquiry-concerning-human-understanding&ch=7&p=6)
- S: Let anyone try to account for this… (book=an-enquiry-concerning-human-understanding&ch=7&p=15)
- S: For my part, I shall think it… (book=an-enquiry-concerning-human-understanding&ch=7&p=16)
- S: The isosceles and scalenum are distinguished by… (book=an-enquiry-concerning-human-understanding&ch=8&p=1)
- S: But the finer sentiments of the mind,… (book=an-enquiry-concerning-human-understanding&ch=8&p=2)
- S: Ambiguity, by this means, is gradually introduced… (book=an-enquiry-concerning-human-understanding&ch=8&p=2)
- S: Where we trace the principles of the… (book=an-enquiry-concerning-human-understanding&ch=8&p=5)
- K: The chief obstacle, therefore, to our improvement in the moral or metaphysical sciences is the obscurity of the ideas, and ambiguity of the terms. ([book=an-enquiry-concerning-human-understanding&ch=8&p=5](/read/?book=an-enquiry-concerning-human-understanding&ch=8&p=5))
- S: There are no ideas, which occur in… (book=an-enquiry-concerning-human-understanding&ch=8&p=8)
- S: It seems a proposition, which will not… (book=an-enquiry-concerning-human-understanding&ch=8&p=9)
- S: Complex ideas may, perhaps, be well known… (book=an-enquiry-concerning-human-understanding&ch=8&p=10)
- S: By what invention can we throw light… (book=an-enquiry-concerning-human-understanding&ch=8&p=11)
- S: Produce the impressions or original sentiments, from… (book=an-enquiry-concerning-human-understanding&ch=8&p=11)
- S: And by this means, we may, perhaps,… (book=an-enquiry-concerning-human-understanding&ch=8&p=12)
- S: Solidity, extension, motion; these qualities are all… (book=an-enquiry-concerning-human-understanding&ch=8&p=17)
- S: The scenes of the universe are continually… (book=an-enquiry-concerning-human-understanding&ch=8&p=18)
- S: An act of volition produces motion in… (book=an-enquiry-concerning-human-understanding&ch=8&p=21)
- S: But if by consciousness we perceived any… (book=an-enquiry-concerning-human-understanding&ch=8&p=25)
- S: Why has the will an influence over… (book=an-enquiry-concerning-human-understanding&ch=8&p=26)
- S: We learn the influence of our will… (book=an-enquiry-concerning-human-understanding&ch=8&p=29)
- S: This is a real creation; a production… (book=an-enquiry-concerning-human-understanding&ch=8&p=37)
- S: But philosophers, who carry their scrutiny a… (book=an-enquiry-concerning-human-understanding&ch=8&p=48)
- S: They consider not that, by this theory,… (book=an-enquiry-concerning-human-understanding&ch=8&p=56)
- S: Is it more difficult to conceive that… (book=an-enquiry-concerning-human-understanding&ch=8&p=64)
- S: But to hasten to a conclusion of… (book=an-enquiry-concerning-human-understanding&ch=9&p=0)
- S: The authority of the will over its… (book=an-enquiry-concerning-human-understanding&ch=9&p=3)
- S: And as we can have no idea… (book=an-enquiry-concerning-human-understanding&ch=9&p=4)
- S: But there is nothing in a number… (book=an-enquiry-concerning-human-understanding&ch=9&p=10)
- S: This connection, therefore, which we feel in… (book=an-enquiry-concerning-human-understanding&ch=9&p=11)
- S: When we say, therefore, that one object… (book=an-enquiry-concerning-human-understanding&ch=9&p=14)
- K: No conclusions can be more agreeable to scepticism than such as make discoveries concerning the weakness and narrow limits of human reason and capacity. ([book=an-enquiry-concerning-human-understanding&ch=9&p=15](/read/?book=an-enquiry-concerning-human-understanding&ch=9&p=15))
- S: For surely, if there be any relation… (book=an-enquiry-concerning-human-understanding&ch=9&p=16)
- K: The only immediate utility of all sciences, is to teach us, how to control and regulate future events by their causes. ([book=an-enquiry-concerning-human-understanding&ch=9&p=17](/read/?book=an-enquiry-concerning-human-understanding&ch=9&p=17))
- S: The appearance of a cause always conveys… (book=an-enquiry-concerning-human-understanding&ch=9&p=18)
- S: We may, therefore, suitably to this experience,… (book=an-enquiry-concerning-human-understanding&ch=9&p=19)
- S: We may consider the relation of cause… (book=an-enquiry-concerning-human-understanding&ch=9&p=21)
- S: To recapitulate, therefore, the reasonings of this… (book=an-enquiry-concerning-human-understanding&ch=9&p=22)
- K: From this circumstance alone, that a controversy has been long kept on foot, and remains still undecided, we may presume that there is some ambiguity in the expression, and that the disputants affix different ideas to the terms employed in the controversy. ([book=an-enquiry-concerning-human-understanding&ch=10&p=2](/read/?book=an-enquiry-concerning-human-understanding&ch=10&p=2))
- K: It is true, if men attempt the discussion of questions which lie entirely beyond the reach of human capacity, such as those concerning the origin of worlds, or the economy of the intellectual system or region of spirits, they may long beat the air in their fruitless contests, and never arrive at any determinate conclusion. ([book=an-enquiry-concerning-human-understanding&ch=10&p=4](/read/?book=an-enquiry-concerning-human-understanding&ch=10&p=4))
- S: But if the question regard any subject… (book=an-enquiry-concerning-human-understanding&ch=10&p=5)
- S: Would we, therefore, form a just and… (book=an-enquiry-concerning-human-understanding&ch=10&p=11)
- S: Our idea, therefore, of necessity and causation… (book=an-enquiry-concerning-human-understanding&ch=10&p=14)
- S: Beyond the constant conjunction of similar objects,… (book=an-enquiry-concerning-human-understanding&ch=10&p=15)
- K: It is universally acknowledged that there is a great uniformity among the actions of men, in all nations and ages, and that human nature remains still the same, in its principles and operations. ([book=an-enquiry-concerning-human-understanding&ch=10&p=17](/read/?book=an-enquiry-concerning-human-understanding&ch=10&p=17))
- K: Ambition, avarice, self-love, vanity, friendship, generosity, public spirit: these passions, mixed in various degrees, and distributed through society, have been, from the beginning of the world, and still are, the source of all the actions and enterprises, which have ever been observed among mankind. ([book=an-enquiry-concerning-human-understanding&ch=10&p=18](/read/?book=an-enquiry-concerning-human-understanding&ch=10&p=18))
- S: These records of wars, intrigues, factions, and… (book=an-enquiry-concerning-human-understanding&ch=10&p=21)
- S: And if we would explode any forgery… (book=an-enquiry-concerning-human-understanding&ch=10&p=24)
- K: The general observations treasured up by a course of experience, give us the clue of human nature, and teach us to unravel all its intricacies. Pretexts and appearances no longer deceive us. ([book=an-enquiry-concerning-human-understanding&ch=10&p=27](/read/?book=an-enquiry-concerning-human-understanding&ch=10&p=27))
- S: And though virtue and honour be allowed… (book=an-enquiry-concerning-human-understanding&ch=10&p=28)
- S: The internal principles and motives may operate… (book=an-enquiry-concerning-human-understanding&ch=10&p=48)
- K: The mutual dependence of men is so great in all societies that scarce any human action is entirely complete in itself, or is performed without some reference to the actions of others, which are requisite to make it answer fully the intention of the agent. ([book=an-enquiry-concerning-human-understanding&ch=10&p=51](/read/?book=an-enquiry-concerning-human-understanding&ch=10&p=51))
- S: In all these conclusions they take their… (book=an-enquiry-concerning-human-understanding&ch=10&p=54)
- S: In short, this experimental inference and reasoning… (book=an-enquiry-concerning-human-understanding&ch=10&p=55)
- S: It seems almost impossible, therefore, to engage… (book=an-enquiry-concerning-human-understanding&ch=10&p=58)
- S: I have frequently considered, what could possibly… (book=an-enquiry-concerning-human-understanding&ch=10&p=68)
- S: But though this conclusion concerning human ignorance… (book=an-enquiry-concerning-human-understanding&ch=10&p=70)
- S: It would seem, indeed, that men begin… (book=an-enquiry-concerning-human-understanding&ch=10&p=75)
- S: If these circumstances form, in reality, the… (book=an-enquiry-concerning-human-understanding&ch=10&p=77)
- S: Now this hypothetical liberty is universally allowed… (book=an-enquiry-concerning-human-understanding&ch=10&p=83)
- S: It is universally allowed that nothing exists… (book=an-enquiry-concerning-human-understanding&ch=10&p=85)
- S: Let anyone define a cause, without comprehending,… (book=an-enquiry-concerning-human-understanding&ch=10&p=86)
- S: And if the definition above mentioned be… (book=an-enquiry-concerning-human-understanding&ch=10&p=88)
- S: I frankly submit to an examination of… (book=an-enquiry-concerning-human-understanding&ch=11&p=1)
- S: He foresaw, he ordained, he intended all… (book=an-enquiry-concerning-human-understanding&ch=11&p=19)
- S: And we must therefore conclude, either that… (book=an-enquiry-concerning-human-understanding&ch=11&p=19)
- S: Or, Secondly, if they be criminal, we… (book=an-enquiry-concerning-human-understanding&ch=11&p=22)
- S: But though this topic be specious and… (book=an-enquiry-concerning-human-understanding&ch=11&p=25)
- S: These enlarged views may, for a moment,… (book=an-enquiry-concerning-human-understanding&ch=11&p=27)
- S: The case is the same with moral… (book=an-enquiry-concerning-human-understanding&ch=11&p=29)
- S: Both these distinctions are founded in the… (book=an-enquiry-concerning-human-understanding&ch=11&p=33)
- S: In all these cases, we may observe,… (book=an-enquiry-concerning-human-understanding&ch=12&p=11)
- S: Animals, therefore, are not guided in these… (book=an-enquiry-concerning-human-understanding&ch=12&p=14)
- S: Nature must have provided some other principle,… (book=an-enquiry-concerning-human-understanding&ch=12&p=15)
- S: No other explication can be given of… (book=an-enquiry-concerning-human-understanding&ch=12&p=17)
- S: But though animals learn many parts of… (book=an-enquiry-concerning-human-understanding&ch=12&p=18)
- S: These we denominate Instincts, and are so… (book=an-enquiry-concerning-human-understanding&ch=12&p=18)
- S: All effects follow not with like certainty… (book=an-enquiry-concerning-human-understanding&ch=13&p=7)
- S: Some events are found, in all countries… (book=an-enquiry-concerning-human-understanding&ch=13&p=8)
- S: In other cases, he proceeds with more… (book=an-enquiry-concerning-human-understanding&ch=13&p=10)
- P: All probability, then, supposes an opposition of… (book=an-enquiry-concerning-human-understanding&ch=13&p=11)
- S: We entertain a suspicion concerning any matter… (book=an-enquiry-concerning-human-understanding&ch=13&p=21)
- K: And as a uniform experience amounts to a proof, there is here a direct and full proof, from the nature of the fact, against the existence of any miracle; nor can such a proof be destroyed, or the miracle rendered credible, but by an opposite proof, which is superior. ([book=an-enquiry-concerning-human-understanding&ch=13&p=31](/read/?book=an-enquiry-concerning-human-understanding&ch=13&p=31))
- S: I weigh the one miracle against the… (book=an-enquiry-concerning-human-understanding&ch=13&p=33)
- S: The passion of surprise and wonder, arising… (book=an-enquiry-concerning-human-understanding&ch=14&p=5)
- S: And this goes so far, that even… (book=an-enquiry-concerning-human-understanding&ch=14&p=5)
- S: With what greediness are the miraculous accounts… (book=an-enquiry-concerning-human-understanding&ch=14&p=6)
- K: But if the spirit of religion join itself to the love of wonder, there is an end of common sense; and human testimony, in these circumstances, loses all pretensions to authority. ([book=an-enquiry-concerning-human-understanding&ch=14&p=6](/read/?book=an-enquiry-concerning-human-understanding&ch=14&p=6))
- S: His auditors may not have, and commonly… (book=an-enquiry-concerning-human-understanding&ch=14&p=8)
- S: Their credulity increases his impudence: and his… (book=an-enquiry-concerning-human-understanding&ch=14&p=8)
- K: Eloquence, when at its highest pitch, leaves little room for reason or reflection; but addressing itself entirely to the fancy or the affections, captivates the willing hearers, and subdues their understanding. ([book=an-enquiry-concerning-human-understanding&ch=14&p=9](/read/?book=an-enquiry-concerning-human-understanding&ch=14&p=9))
- S: But what a Tully or a Demosthenes… (book=an-enquiry-concerning-human-understanding&ch=14&p=10)
- K: The many instances of forged miracles, and prophecies, and supernatural events, which, in all ages, have either been detected by contrary evidence, or which detect themselves by their absurdity, prove sufficiently the strong propensity of mankind to the extraordinary and the marvellous, and ought reasonably to beget a suspicion against all relations of this kind. ([book=an-enquiry-concerning-human-understanding&ch=14&p=11](/read/?book=an-enquiry-concerning-human-understanding&ch=14&p=11))
- S: The pleasure of telling a piece of… (book=an-enquiry-concerning-human-understanding&ch=14&p=12)
- S: Do not the same passions, and others… (book=an-enquiry-concerning-human-understanding&ch=14&p=13)
- K: When we peruse the first histories of all nations, we are apt to imagine ourselves transported into some new world; where the whole frame of nature is disjointed, and every element performs its operations in a different manner, from what it does at present. ([book=an-enquiry-concerning-human-understanding&ch=14&p=15](/read/?book=an-enquiry-concerning-human-understanding&ch=14&p=15))
- S: Prodigies, omens, oracles, judgements, quite obscure the… (book=an-enquiry-concerning-human-understanding&ch=14&p=15)
- S: Be assured, that those renowned lies, which… (book=an-enquiry-concerning-human-understanding&ch=14&p=18)
- K: And thus a story, which is universally exploded in the place where it was first started, shall pass for certain at a thousand miles distance. ([book=an-enquiry-concerning-human-understanding&ch=14&p=23](/read/?book=an-enquiry-concerning-human-understanding&ch=14&p=23))
- S: But, though much to be wished, it… (book=an-enquiry-concerning-human-understanding&ch=14&p=25)
- S: In destroying a rival system, it likewise… (book=an-enquiry-concerning-human-understanding&ch=14&p=29)
- S: But what greater temptation than to appear… (book=an-enquiry-concerning-human-understanding&ch=14&p=49)
- S: The smallest spark may here kindle into… (book=an-enquiry-concerning-human-understanding&ch=14&p=51)
- S: In the infancy of new religions, the… (book=an-enquiry-concerning-human-understanding&ch=14&p=56)
- K: Upon the whole, then, it appears, that no testimony for any kind of miracle has ever amounted to a probability, much less to a proof; and that, even supposing it amounted to a proof, it would be opposed by another proof; derived from the very nature of the fact, which it would endeavour to establish. ([book=an-enquiry-concerning-human-understanding&ch=14&p=58](/read/?book=an-enquiry-concerning-human-understanding&ch=14&p=58))
- S: As the violations of truth are more… (book=an-enquiry-concerning-human-understanding&ch=14&p=70)
- S: Mere reason is insufficient to convince us… (book=an-enquiry-concerning-human-understanding&ch=14&p=78)
- S: They paint, in the most magnificent colours,… (book=an-enquiry-concerning-human-understanding&ch=15&p=18)
- S: It is sufficient, if I can prove,… (book=an-enquiry-concerning-human-understanding&ch=15&p=19)
- S: If the cause be known only by… (book=an-enquiry-concerning-human-understanding&ch=15&p=24)
- S: Allowing, therefore, the gods to be the… (book=an-enquiry-concerning-human-understanding&ch=15&p=27)
- S: The knowledge of the cause being derived… (book=an-enquiry-concerning-human-understanding&ch=15&p=29)
- S: You forget, that this superlative intelligence and… (book=an-enquiry-concerning-human-understanding&ch=15&p=31)
- S: Let your gods, therefore, O philosophers, be… (book=an-enquiry-concerning-human-understanding&ch=15&p=32)
- S: I ask; who carried them into the… (book=an-enquiry-concerning-human-understanding&ch=15&p=34)
- S: Why torture your brain to justify the… (book=an-enquiry-concerning-human-understanding&ch=15&p=38)
- S: And if you affirm, that, while a… (book=an-enquiry-concerning-human-understanding&ch=15&p=46)
- S: You persist in imagining, that, if we… (book=an-enquiry-concerning-human-understanding&ch=15&p=47)
- S: Whence, do you think, can such philosophers… (book=an-enquiry-concerning-human-understanding&ch=15&p=49)
- S: That the divinity may possibly be endowed… (book=an-enquiry-concerning-human-understanding&ch=15&p=50)
- S: We never can have reason to infer… (book=an-enquiry-concerning-human-understanding&ch=15&p=51)
- K: The experienced train of events is the great standard, by which we all regulate our conduct. Nothing else can be appealed to in the field, or in the senate. ([book=an-enquiry-concerning-human-understanding&ch=15&p=54](/read/?book=an-enquiry-concerning-human-understanding&ch=15&p=54))
- S: While we argue from the course of… (book=an-enquiry-concerning-human-understanding&ch=15&p=55)
- S: It is useless; because our knowledge of… (book=an-enquiry-concerning-human-understanding&ch=15&p=56)
- S: The Deity is known to us only… (book=an-enquiry-concerning-human-understanding&ch=15&p=68)
- S: But farther attributes or farther degrees of… (book=an-enquiry-concerning-human-understanding&ch=15&p=69)
- S: Every supposed addition to the works of… (book=an-enquiry-concerning-human-understanding&ch=15&p=70)
- S: The great source of our mistake in… (book=an-enquiry-concerning-human-understanding&ch=15&p=71)
- S: But, besides that the ordinary course of… (book=an-enquiry-concerning-human-understanding&ch=15&p=72)
- S: Or were it ever so much a… (book=an-enquiry-concerning-human-understanding&ch=15&p=75)
- K: All the philosophy, therefore, in the world, and all the religion, which is nothing but a species of philosophy, will never be able to carry us beyond the usual course of experience, or give us measures of conduct and behaviour different from those which are furnished by reflections on common life. ([book=an-enquiry-concerning-human-understanding&ch=15&p=76](/read/?book=an-enquiry-concerning-human-understanding&ch=15&p=76))
- S: No new fact can ever be inferred… (book=an-enquiry-concerning-human-understanding&ch=15&p=76)
- S: So that my apology for Epicurus will… (book=an-enquiry-concerning-human-understanding&ch=15&p=77)
- S: There is not a greater number of… (book=an-enquiry-concerning-human-understanding&ch=16&p=0)
- S: There is a species of scepticism, antecedent… (book=an-enquiry-concerning-human-understanding&ch=16&p=3)
- S: It must, however, be confessed, that this… (book=an-enquiry-concerning-human-understanding&ch=16&p=6)
- S: There are other more profound arguments against… (book=an-enquiry-concerning-human-understanding&ch=16&p=11)
- S: It seems evident, that men are carried,… (book=an-enquiry-concerning-human-understanding&ch=16&p=12)
- S: It seems also evident, that, when men… (book=an-enquiry-concerning-human-understanding&ch=16&p=13)
- S: The mind has never anything present to… (book=an-enquiry-concerning-human-understanding&ch=16&p=22)
- S: You here depart from your natural propensities… (book=an-enquiry-concerning-human-understanding&ch=16&p=25)
- S: It is universally allowed by modern enquirers,… (book=an-enquiry-concerning-human-understanding&ch=16&p=27)
- S: The idea of extension is entirely acquired… (book=an-enquiry-concerning-human-understanding&ch=16&p=29)
- S: Nothing can save us from this conclusion,… (book=an-enquiry-concerning-human-understanding&ch=16&p=30)
- S: An extension, that is neither tangible nor… (book=an-enquiry-concerning-human-understanding&ch=16&p=30)
- S: Bereave matter of all its intelligible qualities,… (book=an-enquiry-concerning-human-understanding&ch=16&p=33)
- S: No priestly dogmas, invented on purpose to… (book=an-enquiry-concerning-human-understanding&ch=17&p=2)
- S: A real quantity, infinitely less than any… (book=an-enquiry-concerning-human-understanding&ch=17&p=3)
- S: Reason here seems to be thrown into… (book=an-enquiry-concerning-human-understanding&ch=17&p=6)
- S: She sees a full light, which illuminates… (book=an-enquiry-concerning-human-understanding&ch=17&p=7)
- S: An infinite number of real parts of… (book=an-enquiry-concerning-human-understanding&ch=17&p=8)
- S: Yet still reason must remain restless, and… (book=an-enquiry-concerning-human-understanding&ch=17&p=9)
- S: So that nothing can be more sceptical,… (book=an-enquiry-concerning-human-understanding&ch=17&p=10)
- K: The great subverter of Pyrrhonism or the excessive principles of scepticism is action, and employment, and the occupations of common life. ([book=an-enquiry-concerning-human-understanding&ch=17&p=13](/read/?book=an-enquiry-concerning-human-understanding&ch=17&p=13))
- S: But as soon as they leave the… (book=an-enquiry-concerning-human-understanding&ch=17&p=14)
- S: For here is the chief and most… (book=an-enquiry-concerning-human-understanding&ch=17&p=18)
- S: But a Pyrrhonian cannot expect, that his… (book=an-enquiry-concerning-human-understanding&ch=17&p=19)
- S: On the contrary, he must acknowledge, if… (book=an-enquiry-concerning-human-understanding&ch=17&p=20)
- K: The greater part of mankind are naturally apt to be affirmative and dogmatical in their opinions; and while they see objects only on one side, and have no idea of any counterpoising argument, they throw themselves precipitately into the principles, to which they are inclined; nor have they any indulgence for those who entertain opposite sentiments. ([book=an-enquiry-concerning-human-understanding&ch=18&p=1](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=1))
- S: But could such dogmatical reasoners become sensible… (book=an-enquiry-concerning-human-understanding&ch=18&p=3)
- K: In general, there is a degree of doubt, and caution, and modesty, which, in all kinds of scrutiny and decision, ought forever to accompany a just reasoner. ([book=an-enquiry-concerning-human-understanding&ch=18&p=5](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=5))
- S: Another species of mitigated scepticism which may… (book=an-enquiry-concerning-human-understanding&ch=18&p=6)
- K: The imagination of man is naturally sublime, delighted with whatever is remote and extraordinary, and running, without control, into the most distant parts of space and time in order to avoid the objects, which custom has rendered too familiar to it. ([book=an-enquiry-concerning-human-understanding&ch=18&p=7](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=7))
- S: A correct Judgement observes a contrary method,… (book=an-enquiry-concerning-human-understanding&ch=18&p=8)
- S: But they will never be tempted to… (book=an-enquiry-concerning-human-understanding&ch=18&p=10)
- S: While we cannot give a satisfactory reason,… (book=an-enquiry-concerning-human-understanding&ch=18&p=11)
- S: It seems to me, that the only… (book=an-enquiry-concerning-human-understanding&ch=18&p=13)
- S: It is the same case with all… (book=an-enquiry-concerning-human-understanding&ch=18&p=17)
- K: Whatever is may not be. No negation of a fact can involve a contradiction. ([book=an-enquiry-concerning-human-understanding&ch=18&p=18](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=18))
- S: The proposition, which affirms it not to… (book=an-enquiry-concerning-human-understanding&ch=18&p=18)
- S: Every proposition, which is not true, is… (book=an-enquiry-concerning-human-understanding&ch=18&p=19)
- S: The existence, therefore, of any being can… (book=an-enquiry-concerning-human-understanding&ch=18&p=20)
- K: If we reason a priori, anything may appear able to produce anything. ([book=an-enquiry-concerning-human-understanding&ch=18&p=20](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=20))
- S: It is only experience, which teaches us… (book=an-enquiry-concerning-human-understanding&ch=18&p=21)
- S: Divinity or Theology, as it proves the… (book=an-enquiry-concerning-human-understanding&ch=18&p=24)
- K: Morals and criticism are not so properly objects of the understanding as of taste and sentiment. ([book=an-enquiry-concerning-human-understanding&ch=18&p=25](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=25))
- K: Beauty, whether moral or natural, is felt, more properly than perceived. Or if we reason concerning it, and endeavour to fix its standard, we regard a new fact, to wit, the general tastes of mankind, or some such fact, which may be the object of reasoning and enquiry. ([book=an-enquiry-concerning-human-understanding&ch=18&p=25](/read/?book=an-enquiry-concerning-human-understanding&ch=18&p=25))

### Donald J. Trump

**Address to a Joint Session of Congress**: 0 kept of 3

- S: Over the past six weeks, I have… (book=address-to-congress-2025&ch=0&p=2)
- S: We ordered all federal workers to return… (book=address-to-congress-2025&ch=0&p=8)
- S: Because we’re getting wokeness out of our… (book=address-to-congress-2025&ch=3&p=13)

**First Inaugural Address**: 0 kept of 2

- S: Their victories have not been your victories;… (book=inaugural-address-2017&ch=0&p=10)
- S: We will reinforce old alliances and form… (book=inaugural-address-2017&ch=0&p=48)

**Second Inaugural Address**: 2 kept of 6

- P: From this day forward, our country will… (book=inaugural-address-2025&ch=0&p=2)
- S: My recent election is a mandate to… (book=inaugural-address-2025&ch=0&p=15)
- S: Just a few months ago, in a… (book=inaugural-address-2025&ch=0&p=19)
- S: Today, I will sign a series of… (book=inaugural-address-2025&ch=0&p=29)
- K: I stand before you now as proof that you should never believe that something is impossible to do. In America, the impossible is what we do best. ([book=inaugural-address-2025&ch=1&p=32](/read/?book=inaugural-address-2025&ch=1&p=32))
- K: We will stand bravely, we will live proudly, we will dream boldly, and nothing will stand in our way because we are Americans. The future is ours, and our golden age has just begun. ([book=inaugural-address-2025&ch=1&p=44](/read/?book=inaugural-address-2025&ch=1&p=44))

**State of the Union Address**: 0 kept of 4

- S: In recent weeks, two terrorist attacks in… (book=state-of-the-union-2018&ch=1&p=35)
- S: We stand with the Venezuelan people in… (book=state-of-the-union-2019&ch=2&p=10)
- P: We are born free, and we will… (book=state-of-the-union-2019&ch=2&p=11)
- S: Mrs. Zarutska, tonight, I promise you, we… (book=state-of-the-union-2026&ch=3&p=15)

### Dorothy L. Sayers

**Clouds of Witness**: 1 kept of 1

- K: Lawyers enjoy a little mystery, you know. Why, if everybody came forward and told the truth, the whole truth, and nothing but the truth straight out, we should all retire to the workhouse. ([book=clouds-of-witness&ch=3&p=168](/read/?book=clouds-of-witness&ch=3&p=168))

**Strong Poison**: 0 kept of 1

- S: We don’t want to make large and… (book=strong-poison&ch=4&p=71)

**The Unpleasantness at the Bellona Club**: 0 kept of 2

- S: It’s my belief most of us would… (book=the-unpleasantness-at-the-bellona-club&ch=1&p=4)
- S: Books, you know, Charles, are like lobster… (book=the-unpleasantness-at-the-bellona-club&ch=18&p=239)

### Dwight D. Eisenhower

**Atoms for Peace**: 2 kept of 4

- S: I feel impelled to speak today in… (book=atoms-for-peace&ch=0&p=11)
- K: But let no one think that the expenditure of vast sums for weapons and systems of defense can guarantee absolute safety for the cities and citizens of any nation. ([book=atoms-for-peace&ch=0&p=28](/read/?book=atoms-for-peace&ch=0&p=28))
- S: Against the dark background of the atomic… (book=atoms-for-peace&ch=1&p=38)
- K: To the making of these fateful decisions, the United States pledges before you—and therefore before the world—its determination to help solve the fearful atomic dilemma—to devote its entire heart and mind to find the way by which the miraculous inventiveness of man shall not be dedicated to his death, but consecrated to his life. ([book=atoms-for-peace&ch=1&p=40](/read/?book=atoms-for-peace&ch=1&p=40))

**Farewell Address**: 5 kept of 10

- K: Understandably proud of this pre-eminence, we yet realize that America’s leadership and prestige depend, not merely upon our unmatched material progress, riches and military strength, but on how we use our power in the interests of world peace and human betterment. ([book=eisenhower-farewell-address&ch=0&p=7](/read/?book=eisenhower-farewell-address&ch=0&p=7))
- K: Throughout America’s adventure in free government, our basic purposes have been to keep the peace; to foster progress in human achievement, and to enhance liberty, dignity and integrity among people and among nations. To strive for less would be unworthy of a free and religious people. ([book=eisenhower-farewell-address&ch=0&p=8](/read/?book=eisenhower-farewell-address&ch=0&p=8))
- S: In meeting them, whether foreign or domestic,… (book=eisenhower-farewell-address&ch=0&p=10)
- K: Good judgment seeks balance and progress; lack of it eventually finds imbalance and frustration. ([book=eisenhower-farewell-address&ch=0&p=11](/read/?book=eisenhower-farewell-address&ch=0&p=11))
- S: This conjunction of an immense military establishment… (book=eisenhower-farewell-address&ch=0&p=16)
- S: We recognize the imperative need for this… (book=eisenhower-farewell-address&ch=0&p=16)
- K: In the councils of government, we must guard against the acquisition of unwarranted influence, whether sought or unsought, by the military-industrial complex. The potential for the disastrous rise of misplaced power exists and will persist. ([book=eisenhower-farewell-address&ch=0&p=17](/read/?book=eisenhower-farewell-address&ch=0&p=17))
- K: Only an alert and knowledgeable citizenry can compel the proper meshing of the huge industrial and military machinery of defense with our peaceful methods and goals, so that security and liberty may prosper together. ([book=eisenhower-farewell-address&ch=0&p=18](/read/?book=eisenhower-farewell-address&ch=0&p=18))
- S: In the same fashion, the free university,… (book=eisenhower-farewell-address&ch=0&p=21)
- S: That table, though scarred by many past… (book=eisenhower-farewell-address&ch=0&p=27)

**First Inaugural Address**: 4 kept of 7

- K: It decrees that we, the people, elect leaders not to rule but to serve. ([book=inaugural-address-1953&ch=0&p=17](/read/?book=inaugural-address-1953&ch=0&p=17))
- S: And it warns that any man who… (book=inaugural-address-1953&ch=0&p=17)
- K: So we are persuaded by necessity and by belief that the strength of all free peoples lies in unity; their danger, in discord. ([book=inaugural-address-1953&ch=0&p=24](/read/?book=inaugural-address-1953&ch=0&p=24))
- S: The sole requisites for undertaking such effort… (book=inaugural-address-1953&ch=0&p=32)
- K: We must be ready to dare all for our country. For history does not long entrust the care of freedom to the weak or the timid. ([book=inaugural-address-1953&ch=0&p=46](/read/?book=inaugural-address-1953&ch=0&p=46))
- K: A people that values its privileges above its principles soon loses both. ([book=inaugural-address-1953&ch=0&p=47](/read/?book=inaugural-address-1953&ch=0&p=47))
- S: Patriotism means equipped forces and a prepared… (book=inaugural-address-1953&ch=0&p=48)

**The Chance for Peace**: 0 kept of 2

- S: The details of such disarmament programs are… (book=the-chance-for-peace&ch=1&p=25)
- S: These proposals spring, without ulterior purpose or… (book=the-chance-for-peace&ch=1&p=49)

### E. M. Forster

**A Room With a View**: 1 kept of 1

- K: It is so difficult—at least, I find it difficult—to understand people who speak the truth. ([book=a-room-with-a-view&ch=0&p=62](/read/?book=a-room-with-a-view&ch=0&p=62))

**Howards End**: 0 kept of 2

- S: There’s nothing like a debate to teach… (book=howards-end&ch=14&p=72)
- S: But he was there, they were all… (book=howards-end&ch=18&p=85)

**Where Angels Fear to Tread**: 0 kept of 1

- S: This woman was a goddess to the… (book=where-angels-fear&ch=9&p=81)

### E. R. Eddison

**The Worm Ouroboros**: 0 kept of 1

- S: Fling me to Tartarus, deliver me to… (book=the-worm-ouroboros&ch=28&p=53)

### Edgar Allan Poe

**The Black Cat**: 0 kept of 1

- S: I grew, day by day, more moody,… (book=the-black-cat&ch=0&p=8)

**The Telltale Heart**: 0 kept of 2

- S: And have I not told you that… (book=the-tell-tale-heart&ch=0&p=17)
- S: If still you think me mad, you… (book=the-tell-tale-heart&ch=0&p=22)

**William Wilson**: 0 kept of 1

- S: A large mirror—so at first it seemed… (book=william-wilson&ch=0&p=129)

**Imitation**: 0 kept of 1

- S: A dark unfathomed tide / Of interminable… (book=poetry-poe&ch=5&p=0)

**Al Aaraaf**: 0 kept of 1

- S: Sound loves to revel in a summer… (book=poetry-poe&ch=25&p=4)

**The City in the Sea**: 0 kept of 1

- S: The waves have now a redder glow—… (book=poetry-poe&ch=31&p=4)

**The Coliseum**: 0 kept of 1

- S: Vastness! and Age! and Memories of Eld!… (book=poetry-poe&ch=47&p=1)

**The Raven**: 0 kept of 1

- S: Eagerly I wished the morrow;—vainly I had… (book=poetry-poe&ch=59&p=1)

**Hop-Frog**: 0 kept of 1

- S: As for myself, I am simply Hop-Frog,… (book=short-stories-poe&ch=62&p=73)

**The Narrative of Arthur Gordon Pym of Nantucket**: 0 kept of 2

- S: In this boat we were in the… (book=the-narrative-of-arthur-gordon-pym-of-nantucket&ch=0&p=4)
- S: Thus, in my own case, I now… (book=the-narrative-of-arthur-gordon-pym-of-nantucket&ch=13&p=9)

### Edgar Lee Masters

**Spoon River Anthology**: 0 kept of 3

- S: And when you are poor and have… (book=spoon-river-anthology&ch=48&p=1)
- S: As the carriage fell in the ditch,… (book=spoon-river-anthology&ch=73&p=1)
- S: You may think, passer-by, that Fate /… (book=spoon-river-anthology&ch=197&p=0)

### Edgar Rice Burroughs

**The Land That Time Forgot**: 0 kept of 7

- S: But metaphor, however poetic, never slaked a… (book=land-time-forgot&ch=3&p=50)
- S: She was a dear girl and a… (book=land-time-forgot&ch=8&p=36)
- S: That night the clouds broke, and the… (book=land-time-forgot&ch=9&p=27)
- S: I was not at the time well… (book=land-time-forgot&ch=13&p=43)
- S: What was this hold she had upon… (book=land-time-forgot&ch=15&p=46)
- S: This was a new menace that threatened… (book=land-time-forgot&ch=17&p=90)
- S: Past experience suggested that the great wings… (book=land-time-forgot&ch=18&p=8)

**A Princess of Mars**: 0 kept of 1

- S: I sat for hours cross-legged, and cross-tempered,… (book=princess-of-mars&ch=13&p=12)

**Tarzan of the Apes**: 0 kept of 15

- S: I had this story from one who… (book=tarzan-of-the-apes&ch=0&p=0)
- S: On the fifth day following the murder… (book=tarzan-of-the-apes&ch=1&p=23)
- S: In his leisure Clayton read, often aloud… (book=tarzan-of-the-apes&ch=2&p=50)
- S: Kala was the youngest mate of a… (book=tarzan-of-the-apes&ch=3&p=15)
- S: Tenderly Kala nursed her little waif, wondering… (book=tarzan-of-the-apes&ch=4&p=0)
- S: Among other things he found a sharp… (book=tarzan-of-the-apes&ch=5&p=14)
- S: Tarzan held a peculiar position in the… (book=tarzan-of-the-apes&ch=6&p=41)
- S: Tarzan of the Apes lived on in… (book=tarzan-of-the-apes&ch=8&p=0)
- S: Tarzan was an interested spectator. His desire… (book=tarzan-of-the-apes&ch=8&p=66)
- S: Tarzan must act quickly or his prey… (book=tarzan-of-the-apes&ch=8&p=83)
- S: Tarzan of the Apes knew that they… (book=tarzan-of-the-apes&ch=9&p=21)
- S: For months the life of the little… (book=tarzan-of-the-apes&ch=11&p=1)
- S: Had Kala lived, Tarzan would have sacrificed… (book=tarzan-of-the-apes&ch=11&p=29)
- S: The last member of the party to… (book=tarzan-of-the-apes&ch=12&p=72)
- S: Two keen eyes had watched every move… (book=tarzan-of-the-apes&ch=12&p=97)

### Edgar Wallace

**Room 13**: 1 kept of 1

- K: I never did believe in the equality of the sexes, but no girl is the weaker vessel if she gets first grip of the kitchen poker. ([book=room-13&ch=17&p=23](/read/?book=room-13&ch=17&p=23))

**The Mind of Mr. J. G. Reeder**: 0 kept of 1

- S: The day Mr. Reeder arrived at the… (book=the-mind-of-mr-j-g-reeder&ch=0&p=0)

### Edith Wharton

**The Age of Innocence**: 0 kept of 1

- S: I can’t go back now to that… (book=age-of-innocence&ch=17&p=104)

**The House of Mirth**: 0 kept of 1

- S: That’s unjust, I think, because, as I… (book=house-of-mirth&ch=5&p=64)

### Edmund Burke

**On Conciliation with America**: 0 kept of 3

- S: Young man, there is America—which at this… (book=burke-conciliation-with-america&ch=1&p=17)
- S: Nothing less will content me than whole… (book=burke-conciliation-with-america&ch=2&p=8)
- S: The march of the human mind is… (book=burke-conciliation-with-america&ch=7&p=4)

**Reflections on the Revolution in France**: 9 kept of 26

- S: I flatter myself that I love a… (book=reflections-on-the-revolution-in-france&ch=0&p=23)
- S: Always acting as if in the presence… (book=reflections-on-the-revolution-in-france&ch=0&p=180)
- S: The levellers, therefore, only change and pervert… (book=reflections-on-the-revolution-in-france&ch=0&p=269)
- K: In this you think you are combating prejudice, but you are at war with Nature. ([book=reflections-on-the-revolution-in-france&ch=0&p=271](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=271))
- S: Tenderness to individuals is considered as treason… (book=reflections-on-the-revolution-in-france&ch=0&p=384)
- S: Their heads were stuck upon spears, and… (book=reflections-on-the-revolution-in-france&ch=0&p=405)
- S: Oh! what a revolution! and what an… (book=reflections-on-the-revolution-in-france&ch=0&p=418)
- K: But the age of chivalry is gone. That of sophisters, economists, and calculators has succeeded; and the glory of Europe is extinguished forever. ([book=reflections-on-the-revolution-in-france&ch=0&p=420](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=420))
- S: Along with its natural protectors and guardians,… (book=reflections-on-the-revolution-in-france&ch=0&p=440)
- S: Excuse me, therefore, if I have dwelt… (book=reflections-on-the-revolution-in-france&ch=0&p=446)
- K: The punishment of real tyrants is a noble and awful act of justice; and it has with truth been said to be consolatory to the human mind. ([book=reflections-on-the-revolution-in-france&ch=0&p=464](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=464))
- S: We fear God; we look up with… (book=reflections-on-the-revolution-in-france&ch=0&p=484)
- S: Who now reads Bolingbroke? Who ever read… (book=reflections-on-the-revolution-in-france&ch=0&p=502)
- K: We know, and it is our pride to know, that man is by his constitution a religious animal; that atheism is against, not only our reason, but our instincts; and that it cannot prevail long. ([book=reflections-on-the-revolution-in-france&ch=0&p=510](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=510))
- S: Their own approbation of their own acts… (book=reflections-on-the-revolution-in-france&ch=0&p=528)
- K: The arguments of tyranny are as contemptible as its force is dreadful. ([book=reflections-on-the-revolution-in-france&ch=0&p=604](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=604))
- S: These professors of the rights of men… (book=reflections-on-the-revolution-in-france&ch=0&p=608)
- S: The literary cabal had some years ago… (book=reflections-on-the-revolution-in-france&ch=0&p=629)
- S: In many others there is a hollow… (book=reflections-on-the-revolution-in-france&ch=0&p=878)
- K: A disposition to preserve, and an ability to improve, taken together, would be my standard of a statesman. ([book=reflections-on-the-revolution-in-france&ch=0&p=888](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=888))
- K: Rage and frenzy will pull down more in half an hour than prudence, deliberation, and foresight can build up in a hundred years. ([book=reflections-on-the-revolution-in-france&ch=0&p=952](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=952))
- K: Time is required to produce that union of minds which alone can produce all the good we aim at. Our patience will achieve more than our force. ([book=reflections-on-the-revolution-in-france&ch=0&p=960](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=960))
- S: Troops again—massacre, torture, hanging! These are your… (book=reflections-on-the-revolution-in-france&ch=0&p=1279)
- S: You lay down metaphysic propositions which infer… (book=reflections-on-the-revolution-in-france&ch=0&p=1280)
- K: Nothing turns out to be so oppressive and unjust as a feeble government. ([book=reflections-on-the-revolution-in-france&ch=0&p=1331](/read/?book=reflections-on-the-revolution-in-france&ch=0&p=1331))
- S: The means of acquisition are prior in… (book=reflections-on-the-revolution-in-france&ch=0&p=1409)

### Edmund Spenser

**The Faerie Queene**: 14 kept of 75

- S: And on his brest a bloodie Crosse… (book=the-faerie-queene&ch=1&p=2)
- S: Right faithfull true he was in deede… (book=the-faerie-queene&ch=1&p=2)
- S: Least suddaine mischiefe ye too rash provoke:… (book=the-faerie-queene&ch=1&p=12)
- S: God helpe the man so wrapt in… (book=the-faerie-queene&ch=1&p=18)
- S: Now, now, Sir knight, shew what ye… (book=the-faerie-queene&ch=1&p=19)
- S: But he, the knight whose semblaunt he… (book=the-faerie-queene&ch=2&p=12)
- K: Nought is there under heav’ns wide hollownesse, / That moves more deare compassion of mind, / Then beautie brought t’unworthie wretchednesse / Through envies snares, or fortunes freakes unkind. ([book=the-faerie-queene&ch=3&p=1](/read/?book=the-faerie-queene&ch=3&p=1))
- F: O, how can beautie maister the most… (book=the-faerie-queene&ch=3&p=6)
- S: His lovely words her seemd due recompence… (book=the-faerie-queene&ch=3&p=30)
- S: From worldly cares himselfe he did esloyne,… (book=the-faerie-queene&ch=4&p=20)
- S: And by his side rode loathsome Gluttony,… (book=the-faerie-queene&ch=4&p=21)
- S: At last, the golden Orientall gate /… (book=the-faerie-queene&ch=5&p=2)
- S: That cruell word her tender hart so… (book=the-faerie-queene&ch=6&p=37)
- S: What man so wise, what earthly witt… (book=the-faerie-queene&ch=7&p=1)
- S: Tempestuous fortune hath spent all her spight,… (book=the-faerie-queene&ch=7&p=25)
- S: What worlds delight, or joy of living… (book=the-faerie-queene&ch=7&p=39)
- S: But, woefull Lady, let me you intrete,… (book=the-faerie-queene&ch=7&p=40)
- S: As great a noyse, as when in… (book=the-faerie-queene&ch=8&p=11)
- S: But welcome now, my Lord in wele… (book=the-faerie-queene&ch=8&p=43)
- S: When I awoke, and found her place… (book=the-faerie-queene&ch=9&p=15)
- S: Still as he fledd his eye was… (book=the-faerie-queene&ch=9&p=21)
- K: Sleepe after toyle, port after stormie seas, / Ease after warre, death after life, does greatly please. ([book=the-faerie-queene&ch=9&p=40](/read/?book=the-faerie-queene&ch=9&p=40))
- S: The terme of life is limited, /… (book=the-faerie-queene&ch=9&p=41)
- S: Death is the end of woes: die… (book=the-faerie-queene&ch=9&p=47)
- S: Where justice growes, there grows eke greater… (book=the-faerie-queene&ch=9&p=53)
- S: But wise Speranza gave him comfort sweet,… (book=the-faerie-queene&ch=10&p=22)
- S: By this the drouping day-light gan to… (book=the-faerie-queene&ch=11&p=49)
- K: Why then should witlesse man so much misweene, / That nothing is but that which he hath seene? ([book=the-faerie-queene&ch=13&p=2](/read/?book=the-faerie-queene&ch=13&p=2))
- S: But now so wise and wary was… (book=the-faerie-queene&ch=14&p=4)
- S: Old syre, / Behold the ymage of… (book=the-faerie-queene&ch=14&p=57)
- S: Attonce he wards and strikes; he takes… (book=the-faerie-queene&ch=15&p=25)
- S: Upon her eyelids many Graces sate, /… (book=the-faerie-queene&ch=16&p=25)
- S: How oft do they their silver bowers… (book=the-faerie-queene&ch=21&p=2)
- S: They for us fight, they watch and… (book=the-faerie-queene&ch=21&p=2)
- S: Palmer, thou doest dote, / Ne canst… (book=the-faerie-queene&ch=21&p=14)
- S: The wretched man gan then avise too… (book=the-faerie-queene&ch=23&p=31)
- K: What warre so cruel, or what siege so sore, / As that which strong affections doe apply / Against the forte of reason evermore, / To bring the sowle into captivity? ([book=the-faerie-queene&ch=24&p=1](/read/?book=the-faerie-queene&ch=24&p=1))
- S: Suddeine they see from midst of all… (book=the-faerie-queene&ch=25&p=21)
- S: O thou fayre sonne of gentle Faery,… (book=the-faerie-queene&ch=25&p=32)
- S: The donghill kinde / Delightes in filth… (book=the-faerie-queene&ch=25&p=87)
- S: Like dastard Curres that, having at a… (book=the-faerie-queene&ch=27&p=22)
- S: Nought so of love this looser Dame… (book=the-faerie-queene&ch=27&p=50)
- S: His feeling wordes her feeble sence much… (book=the-faerie-queene&ch=28&p=15)
- S: Thenceforth the fether in her lofty crest,… (book=the-faerie-queene&ch=28&p=27)
- S: Ne ought it mote the noble Mayd… (book=the-faerie-queene&ch=28&p=52)
- S: Most sacred fyre, that burnest mightily /… (book=the-faerie-queene&ch=29&p=1)
- S: Fly they, that need to fly; /… (book=the-faerie-queene&ch=30&p=15)
- K: But ah! who can deceive his destiny, / Or weene by warning to avoyd his fate? ([book=the-faerie-queene&ch=30&p=27](/read/?book=the-faerie-queene&ch=30&p=27))
- S: O foolish physick, and unfruitfull paine, /… (book=the-faerie-queene&ch=31&p=42)
- S: Which seeing fayre Belphoebe gan to feare,… (book=the-faerie-queene&ch=31&p=49)
- S: Her berth was of the wombe of… (book=the-faerie-queene&ch=32&p=3)
- S: But were it not that Time their… (book=the-faerie-queene&ch=32&p=41)
- S: But he, that never good nor maners… (book=the-faerie-queene&ch=34&p=26)
- K: For sure a foole I doe him firmely hold, / That loves his fetters, though they were of gold. ([book=the-faerie-queene&ch=35&p=8](/read/?book=the-faerie-queene&ch=35&p=8))
- S: Yet can he never dye, but dying… (book=the-faerie-queene&ch=36&p=60)
- S: Of all the passions in the mind… (book=the-faerie-queene&ch=37&p=1)
- S: Amongst those knights there were three brethren… (book=the-faerie-queene&ch=41&p=41)
- S: Sad Clotho held the rocke, the whiles… (book=the-faerie-queene&ch=41&p=48)
- S: What equall torment to the griefe of… (book=the-faerie-queene&ch=45&p=1)
- S: Full oftentimes she leave of him did… (book=the-faerie-queene&ch=45&p=45)
- S: Such mortall malice wonder was to see… (book=the-faerie-queene&ch=48&p=27)
- S: Ne lesse was she in secret hart… (book=the-faerie-queene&ch=51&p=35)
- K: Nought is more honorable to a knight, / Ne better doth beseeme brave chevalry, / Then to defend the feeble in their right, / And wrong redresse in such as wend awry: / Whilome those great Heroes got thereby / Their greatest glory for their rightfull deedes, / And place deserved with the Gods on hy. ([book=the-faerie-queene&ch=54&p=1](/read/?book=the-faerie-queene&ch=54&p=1))
- K: Ill can he rule the great that cannot reach the small. ([book=the-faerie-queene&ch=54&p=43](/read/?book=the-faerie-queene&ch=54&p=43))
- S: Amongst them all she placed him most… (book=the-faerie-queene&ch=57&p=23)
- K: Dearer is love then life, and fame then gold; / But dearer then them both your faith once plighted hold. ([book=the-faerie-queene&ch=63&p=63](/read/?book=the-faerie-queene&ch=63&p=63))
- K: Who will not mercie unto others shew, / How can he mercy ever hope to have? ([book=the-faerie-queene&ch=66&p=42](/read/?book=the-faerie-queene&ch=66&p=42))
- K: What vertue is so fitting for a knight, / Or for a Ladie whom a knight should love, / As Curtesie; to beare themselves aright / To all of each degree as doth behove? ([book=the-faerie-queene&ch=67&p=1](/read/?book=the-faerie-queene&ch=67&p=1))
- K: Such is the weakenesse of all mortall hope, / So tickle is the state of earthly things, / That, ere they come unto their aymed scope, / They fall too short of our fraile reckonings, / And bring us bale and bitter sorrowings, / Instead of comfort which we should embrace: / This is the state of Keasars and of Kings! ([book=the-faerie-queene&ch=68&p=5](/read/?book=the-faerie-queene&ch=68&p=5))
- S: Small was his house, and like a… (book=the-faerie-queene&ch=70&p=38)
- K: Old love is litle worth when new is more prefard. ([book=the-faerie-queene&ch=74&p=40](/read/?book=the-faerie-queene&ch=74&p=40))
- K: What man that sees the ever-whirling wheele, / Of Change, the which all mortall things doth sway, / But that therby doth find, and plainly feele, / How Mutability in them doth play / Her cruell sports to many mens decay? ([book=the-faerie-queene&ch=78&p=1](/read/?book=the-faerie-queene&ch=78&p=1))
- S: First, sturdy March, with brows full sternly… (book=the-faerie-queene&ch=79&p=32)
- S: And after her came jolly June, arrayd… (book=the-faerie-queene&ch=79&p=35)
- S: Next was November; he full grosse and… (book=the-faerie-queene&ch=79&p=40)

### Edward Bellamy

**Looking Backward**: 1 kept of 7

- S: It was no doubt the common opinion… (book=looking-backward&ch=0&p=46)
- S: In my day, even wealth and unlimited… (book=looking-backward&ch=10&p=51)
- S: I have read something of that; enough… (book=looking-backward&ch=10&p=52)
- S: I refer to the business crises at… (book=looking-backward&ch=21&p=36)
- S: Presently, too, as I observed the wretched… (book=looking-backward&ch=27&p=71)
- S: As I looked, horror struck, from one… (book=looking-backward&ch=27&p=72)
- K: The folly of men, not their hardheartedness, was the great cause of the world’s poverty. It was not the crime of man, nor of any class of men, that made the race so miserable, but a hideous, ghastly mistake, a colossal world-darkening blunder. ([book=looking-backward&ch=27&p=85](/read/?book=looking-backward&ch=27&p=85))

### Edward Bulwer-Lytton

**The Coming Race**: 1 kept of 26

- S: My father died shortly after I was… (book=the-coming-race&ch=0&p=2)
- S: The reader will understand, ere he close… (book=the-coming-race&ch=0&p=4)
- S: The world without a sun was bright… (book=the-coming-race&ch=2&p=3)
- S: The face was beardless; but a nameless… (book=the-coming-race&ch=3&p=5)
- S: A voice accosted me—a very quiet and… (book=the-coming-race&ch=4&p=0)
- S: Yet I was the first creature of… (book=the-coming-race&ch=4&p=36)
- S: But all rudeness is unknown to this… (book=the-coming-race&ch=4&p=37)
- S: It is only by force that vast… (book=the-coming-race&ch=8&p=21)
- S: It was based upon a principle recognised… (book=the-coming-race&ch=8&p=25)
- S: The supreme magistrate was not distinguished from… (book=the-coming-race&ch=8&p=27)
- K: No happiness without order, no order without authority, no authority without unity. ([book=the-coming-race&ch=8&p=32](/read/?book=the-coming-race&ch=8&p=32))
- S: If they did so, it was always… (book=the-coming-race&ch=8&p=35)
- S: They comprise various others more important, and… (book=the-coming-race&ch=8&p=41)
- S: There are a few other departments of… (book=the-coming-race&ch=8&p=42)
- S: Machinery is employed to an inconceivable extent… (book=the-coming-race&ch=8&p=42)
- S: In prayer they address Him by a… (book=the-coming-race&ch=11&p=11)
- S: Though so temperate, and with total abstinence… (book=the-coming-race&ch=14&p=22)
- S: Happiness is the end at which they… (book=the-coming-race&ch=14&p=23)
- S: They are not tormented by our avarice… (book=the-coming-race&ch=16&p=10)
- S: It was a state in which war,… (book=the-coming-race&ch=25&p=4)
- S: Here the corruption which debases democracies was… (book=the-coming-race&ch=25&p=4)
- S: Here those problems connected with the labours… (book=the-coming-race&ch=25&p=5)
- S: The vices that rot our cities here… (book=the-coming-race&ch=25&p=7)
- S: The adulterer, the profligate, the harlot, were… (book=the-coming-race&ch=25&p=7)
- S: Such diseases as befell the race were… (book=the-coming-race&ch=25&p=10)
- S: Thus they secure for that state in… (book=the-coming-race&ch=25&p=18)

### Edward Gibbon

**The History of the Decline and Fall of the Roman Empire**: 2 kept of 12

- K: The various modes of worship which prevailed in the Roman world were all considered by the people as equally true; by the philosopher as equally false; and by the magistrate as equally useful. And thus toleration produced not only mutual indulgence, but even religious concord. ([book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=1&p=4](/read/?book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=1&p=4))
- S: When Aurelian assumed his seat, his manly… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=10&p=81)
- S: AD 274 Since the foundation of Rome,… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=10&p=159)
- S: But, in the prosecution of a favorite… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=11&p=119)
- S: Like Augustus, Diocletian may be considered as… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=12&p=8)
- K: So urgent on the vulgar is the necessity of believing that the fall of any system of mythology will most probably be succeeded by the introduction of some other mode of superstition. ([book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=14&p=307](/read/?book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=14&p=307))
- S: It was in the school of Alexandria… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=14&p=331)
- S: This variety of objects will suspend, for… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=16&p=84)
- S: Before the inevitable disorder could be remedied… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=18&p=178)
- S: Dexterous in arms, he was ignorant of… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=48&p=390)
- S: But the danger was on the banks… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=49&p=119)
- S: Their weight was directed to sink or… (book=the-history-of-the-decline-and-fall-of-the-roman-empire&ch=68&p=119)

### Edward Lear

**Nonsense Books**: 0 kept of 2

- S: Dear Pig, are you willing to sell… (book=nonsense-books&ch=5&p=0)
- F: Who, or why, or which, or what,… (book=nonsense-books&ch=108&p=0)

### Edwin A. Abbott

**Flatland**: 0 kept of 38

- S: I call our world Flatland, not because… (book=flatland&ch=1&p=0)
- S: If our highly pointed Triangles of the… (book=flatland&ch=4&p=0)
- S: All beings in Flatland, animate or inanimate,… (book=flatland&ch=5&p=1)
- S: I answer that though we cannot see… (book=flatland&ch=5&p=19)
- S: Immoral, licentious, anarchical, unscientific—call them by what… (book=flatland&ch=8&p=12)
- S: The commonest utterances of the commonest citizens… (book=flatland&ch=8&p=15)
- S: The Art of Sight Recognition, being no… (book=flatland&ch=9&p=1)
- S: Soon, they began to insist that inasmuch… (book=flatland&ch=9&p=5)
- S: Needless to say that henceforth the use… (book=flatland&ch=10&p=22)
- S: It is high time that I should… (book=flatland&ch=11&p=0)
- S: The weak point in the system of… (book=flatland&ch=12&p=11)
- S: About three hundred years ago, it was… (book=flatland&ch=12&p=18)
- S: Such a life, with all vision limited… (book=flatland&ch=14&p=12)
- S: The boy is not a fool; and… (book=flatland&ch=16&p=12)
- S: You are living on a Plane. What… (book=flatland&ch=17&p=37)
- S: Every reader in Spaceland will easily understand… (book=flatland&ch=17&p=45)
- S: My resolution was taken. It seemed intolerable… (book=flatland&ch=18&p=10)
- S: Death or imprisonment awaits the Apostle of… (book=flatland&ch=19&p=23)
- S: You will, of course, say nothing of… (book=flatland&ch=19&p=27)
- S: My volition shrinks from the painful task… (book=flatland&ch=20&p=9)
- S: The Sphere would willingly have continued his… (book=flatland&ch=20&p=11)
- S: I. My Lord, your own wisdom has… (book=flatland&ch=20&p=16)
- S: Well, then, to content and silence you,… (book=flatland&ch=20&p=20)
- S: Nay, I despair not that, even here,… (book=flatland&ch=20&p=26)
- S: It is reported so. But men are… (book=flatland&ch=20&p=42)
- S: They have vanished, certainly—if they ever appeared.… (book=flatland&ch=20&p=44)
- S: In vain did the Sphere, in his… (book=flatland&ch=20&p=48)
- S: Although I had less than a minute… (book=flatland&ch=21&p=0)
- S: During my slumber I had a dream.… (book=flatland&ch=21&p=4)
- S: Infinite beatitude of existence! It is; and… (book=flatland&ch=21&p=9)
- S: Tell it what it really is, as… (book=flatland&ch=21&p=13)
- S: After this, as we floated gently back… (book=flatland&ch=21&p=20)
- S: I awoke rejoicing, and began to reflect… (book=flatland&ch=22&p=0)
- S: So I devoted several months in privacy… (book=flatland&ch=23&p=1)
- S: At first, indeed, I pretended that I… (book=flatland&ch=23&p=9)
- S: Need I say that I was at… (book=flatland&ch=23&p=10)
- S: I declared that I could say nothing… (book=flatland&ch=23&p=16)
- S: Yet—I take shame to be forced to… (book=flatland&ch=23&p=21)

### Eleanor H. Porter

**Pollyanna**: 1 kept of 2

- K: It’s funny how dogs and cats know the insides of folks better than other folks do, isn’t it? ([book=pollyanna&ch=12&p=44](/read/?book=pollyanna&ch=12&p=44))
- S: Of course things you don’t know about… (book=pollyanna&ch=13&p=15)

### Elizabeth Barrett Browning

**Sonnets from the Portuguese**: 0 kept of 7

- S: Thou hast thy calling to some palace-floor,… (book=sonnets-from-the-portuguese&ch=3&p=0)
- S: Hush! call no echo up in further… (book=sonnets-from-the-portuguese&ch=3&p=1)
- S: But love me for love’s sake, that… (book=sonnets-from-the-portuguese&ch=13&p=1)
- S: Their vanishing eyes. Then thou didst come—to… (book=sonnets-from-the-portuguese&ch=25&p=1)
- F: How do I love thee? Let me… (book=sonnets-from-the-portuguese&ch=42&p=0)
- S: I love thee with a love I… (book=sonnets-from-the-portuguese&ch=42&p=1)
- S: From my heart’s ground. Indeed, those beds… (book=sonnets-from-the-portuguese&ch=43&p=1)

### Elizabeth Gaskell

**Cranford**: 1 kept of 1

- K: Reason always means what someone else has got to say. ([book=cranford&ch=13&p=11](/read/?book=cranford&ch=13&p=11))

**North and South**: 0 kept of 35

- S: Instead of a quiet, middle-aged clergyman, a… (book=north-and-south&ch=6&p=32)
- S: He had heard that Mr. Hale had… (book=north-and-south&ch=6&p=33)
- S: She’s like a breath of country air,… (book=north-and-south&ch=16&p=87)
- S: Who’d a thought that face—as bright and… (book=north-and-south&ch=16&p=87)
- S: He knew it was the first time… (book=north-and-south&ch=19&p=39)
- S: And then he turned his back to… (book=north-and-south&ch=19&p=42)
- S: But he was gone; he was downstairs… (book=north-and-south&ch=21&p=46)
- S: Margaret felt intuitively, that in an instant… (book=north-and-south&ch=21&p=49)
- S: For she stood between them and their… (book=north-and-south&ch=21&p=51)
- S: A sharp pebble flew by her, grazing… (book=north-and-south&ch=21&p=61)
- S: Now kill me, if it is your… (book=north-and-south&ch=21&p=66)
- S: I know she cares for my brother;… (book=north-and-south&ch=21&p=111)
- S: Everything seemed dim and vague beyond—behind—besides the… (book=north-and-south&ch=22&p=38)
- S: I dare not hope. I never was… (book=north-and-south&ch=22&p=56)
- S: But I know she does not care… (book=north-and-south&ch=22&p=59)
- S: Your way of speaking shocks me. It… (book=north-and-south&ch=23&p=28)
- S: I am a man. I claim the… (book=north-and-south&ch=23&p=32)
- S: It would have been a relief to… (book=north-and-south&ch=25&p=4)
- S: His greatest comfort was in hugging his… (book=north-and-south&ch=25&p=5)
- S: All that he gained for his sixpenny… (book=north-and-south&ch=25&p=11)
- S: The new love was displacing her already… (book=north-and-south&ch=25&p=17)
- S: No one loves me—no one cares for… (book=north-and-south&ch=25&p=24)
- S: She stood up—she tottered. For the first… (book=north-and-south&ch=25&p=25)
- S: I cannot hear a word against her.… (book=north-and-south&ch=25&p=29)
- S: He never looked at her; and yet,… (book=north-and-south&ch=28&p=47)
- S: But the next conviction she came to… (book=north-and-south&ch=34&p=79)
- S: No more contempt for her!—no more talk… (book=north-and-south&ch=36&p=23)
- S: It was this that made the misery—that… (book=north-and-south&ch=37&p=5)
- S: She could not care for him, he… (book=north-and-south&ch=39&p=70)
- S: Hale! did it ever strike you that… (book=north-and-south&ch=39&p=77)
- S: But Mr. Hale resolved that he would… (book=north-and-south&ch=39&p=82)
- S: Margaret did not answer immediately; but by… (book=north-and-south&ch=39&p=104)
- S: Now, papa, I have told you all… (book=north-and-south&ch=39&p=110)
- S: They were very quiet and still for… (book=north-and-south&ch=39&p=114)
- S: And how I requited you with my… (book=north-and-south&ch=51&p=37)

### Emily Brontë

**Wuthering Heights**: 4 kept of 19

- S: No, I’m running on too fast: I… (book=wuthering-heights&ch=0&p=19)
- S: No, reprobate! you are a castaway—be off,… (book=wuthering-heights&ch=1&p=71)
- K: I’m now quite cured of seeking pleasure in society, be it country or town. A sensible man ought to find sufficient company in himself. ([book=wuthering-heights&ch=2&p=55](/read/?book=wuthering-heights&ch=2&p=55))
- S: Rough as a saw-edge, and hard as… (book=wuthering-heights&ch=3&p=26)
- S: He was, and is yet most likely,… (book=wuthering-heights&ch=4&p=5)
- K: A person who has not done one-half his day’s work by ten o’clock, runs a chance of leaving the other half undone. ([book=wuthering-heights&ch=6&p=69](/read/?book=wuthering-heights&ch=6&p=69))
- K, cut: I’ve dreamt in my life dreams that have stayed with me ever after, and changed my ideas: they’ve gone through and through me, like wine through water, and altered the colour of my mind. ([book=wuthering-heights&ch=8&p=74](/read/?book=wuthering-heights&ch=8&p=74))
- S: She seemed almost overfond of Mr. Linton;… (book=wuthering-heights&ch=9&p=11)
- S: I tell you, I have such faith… (book=wuthering-heights&ch=9&p=65)
- S: It is in danger of splitting its… (book=wuthering-heights&ch=10&p=60)
- S: I wish I were a girl again,… (book=wuthering-heights&ch=11&p=48)
- K: Any relic of the dead is precious, if they were valued living. ([book=wuthering-heights&ch=12&p=11](/read/?book=wuthering-heights&ch=12&p=11))
- S: I sometimes wonder at him with an… (book=wuthering-heights&ch=12&p=82)
- S: And Catherine has a heart as deep… (book=wuthering-heights&ch=13&p=20)
- S: I have no pity! The more the… (book=wuthering-heights&ch=13&p=44)
- S: My cousin fancies you are an idiot.… (book=wuthering-heights&ch=20&p=87)
- S: If thou weren’t more a lass than… (book=wuthering-heights&ch=20&p=90)
- S: He wanted all to lie in an… (book=wuthering-heights&ch=23&p=28)
- S: His brightening mind brightened his features, and… (book=wuthering-heights&ch=32&p=50)

### Emma Goldman

**My Disillusionment in Russia**: 1 kept of 5

- S: If I were to sum up my… (book=my-disillusionment-in-russia&ch=35&p=1)
- K: The whole history of man is continuous proof of the maxim that to divest one’s methods of ethical concepts means to sink into the depths of utter demoralization. ([book=my-disillusionment-in-russia&ch=35&p=20](/read/?book=my-disillusionment-in-russia&ch=35&p=20))
- S: Its first ethical precept is the identity… (book=my-disillusionment-in-russia&ch=35&p=24)
- S: Revolution, on the contrary, signifies not mere… (book=my-disillusionment-in-russia&ch=35&p=25)
- S: It is the threshold to the new… (book=my-disillusionment-in-russia&ch=35&p=27)

### Erich Maria Remarque

**All Quiet on the Western Front**: 1 kept of 3

- K: We were eighteen and had begun to love life and the world; and we had to shoot it to pieces. ([book=all-quiet-on-the-western-front&ch=4&p=121](/read/?book=all-quiet-on-the-western-front&ch=4&p=121))
- S: We believe in such things no longer,… (book=all-quiet-on-the-western-front&ch=4&p=121)
- S: Do I walk? Have I feet still?… (book=all-quiet-on-the-western-front&ch=10&p=115)

### Ernest Bramah

**Kai Lung’s Golden Hours**: 0 kept of 3

- S: At this display the elder and less… (book=kai-lungs-golden-hours&ch=0&p=2)
- S: Truly this person’s friends in the Upper… (book=kai-lungs-golden-hours&ch=4&p=23)
- S: But however entrancing it is to wander… (book=kai-lungs-golden-hours&ch=21&p=110)

### Ernest Hemingway

**A Farewell to Arms**: 1 kept of 4

- S: It took the enamel off your teeth… (book=a-farewell-to-arms&ch=6&p=67)
- K: But life isn’t hard to manage when you’ve nothing to lose. ([book=a-farewell-to-arms&ch=20&p=36](/read/?book=a-farewell-to-arms&ch=20&p=36))
- S: I will get you drunk and take… (book=a-farewell-to-arms&ch=24&p=87)
- S: I was always embarrassed by the words… (book=a-farewell-to-arms&ch=26&p=34)

**The Sun Also Rises**: 1 kept of 3

- K: Don’t you ever get the feeling that all your life is going by and you’re not taking advantage of it? ([book=the-sun-also-rises&ch=1&p=42](/read/?book=the-sun-also-rises&ch=1&p=42))
- S: I try and play it along and… (book=the-sun-also-rises&ch=3&p=86)
- S: All right. Have it your own way.… (book=the-sun-also-rises&ch=7&p=56)

### Ernest Shackleton

**South!**: 0 kept of 2

- S: At the bottom of the fall we… (book=south&ch=9&p=45)
- S: The difficulties of the journey lay behind… (book=south&ch=9&p=48)

### Ernest Thompson Seton

**Wild Animals I Have Known**: 0 kept of 1

- S: Next day on returning I found him… (book=wild-animals-i-have-known&ch=3&p=115)

### Erskine Childers

**The Riddle of the Sands**: 0 kept of 1

- S: It was devotion to the sea, wedded… (book=riddle-of-sands&ch=9&p=37)

### Evelyn Underhill

**Practical Mysticism**: 0 kept of 2

- S: The deeper your realisation of the plant… (book=practical-mysticism&ch=7&p=8)
- S: Going forth into the bareness and darkness… (book=practical-mysticism&ch=8&p=49)

### Evelyn Waugh

**Decline and Fall**: 0 kept of 7

- S: Mr. Sniggs, the Junior Dean, and Mr.… (book=decline-and-fall&ch=0&p=0)
- S: I expect you’ll be becoming a schoolmaster,… (book=decline-and-fall&ch=0&p=56)
- S: Augustus Fagan, Esquire, Ph. D., Llanabba Castle,… (book=decline-and-fall&ch=1&p=19)
- S: School is pretty bad. I think you’ll… (book=decline-and-fall&ch=1&p=26)
- S: There will be a prize of half… (book=decline-and-fall&ch=5&p=64)
- S: From the point of view of this… (book=decline-and-fall&ch=15&p=9)
- S: I haven’t been to sleep for over… (book=decline-and-fall&ch=16&p=35)

**Vile Bodies**: 0 kept of 1

- S: All this fuss about sleeping together. For… (book=vile-bodies&ch=5&p=89)

### F. Scott Fitzgerald

**The Curious Case of Benjamin Button**: 0 kept of 19

- S: Despite his aged stoop, Benjamin Button—for it… (book=the-curious-case-of-benjamin-button&ch=2&p=1)
- S: They would sit for hours, these two,… (book=the-curious-case-of-benjamin-button&ch=2&p=12)
- S: He was as puzzled as anyone else… (book=the-curious-case-of-benjamin-button&ch=2&p=14)
- S: At his father’s urging he made an… (book=the-curious-case-of-benjamin-button&ch=2&p=14)
- S: He was inclined to drowse off to… (book=the-curious-case-of-benjamin-button&ch=2&p=15)
- S: Of the life of Benjamin Button between… (book=the-curious-case-of-benjamin-button&ch=3&p=0)
- S: When Benjamin was eighteen he was erect… (book=the-curious-case-of-benjamin-button&ch=3&p=0)
- S: In the fifteen years between Benjamin Button’s… (book=the-curious-case-of-benjamin-button&ch=6&p=0)
- S: Needless to say, Baltimore eventually received the… (book=the-curious-case-of-benjamin-button&ch=6&p=1)
- S: But there’s a right way of doing… (book=the-curious-case-of-benjamin-button&ch=7&p=9)
- S: As this was an inane and unanswerable… (book=the-curious-case-of-benjamin-button&ch=7&p=12)
- S: His social activities, of course, interfered to… (book=the-curious-case-of-benjamin-button&ch=7&p=16)
- S: He and his son were, in fact,… (book=the-curious-case-of-benjamin-button&ch=7&p=17)
- S: At the termination of this interview, Benjamin… (book=the-curious-case-of-benjamin-button&ch=9&p=0)
- S: America had joined the Allied cause during… (book=the-curious-case-of-benjamin-button&ch=9&p=2)
- S: Saying nothing to Roscoe, he left the… (book=the-curious-case-of-benjamin-button&ch=9&p=9)
- S: He did not remember clearly whether the… (book=the-curious-case-of-benjamin-button&ch=10&p=12)
- S: When he was hungry he cried—that was… (book=the-curious-case-of-benjamin-button&ch=10&p=12)
- S: Then it was all dark, and his… (book=the-curious-case-of-benjamin-button&ch=10&p=13)

**The Diamond as Big as the Ritz**: 0 kept of 1

- S: It was an amazing predicament. He was,… (book=the-diamond-as-big-as-the-ritz&ch=3&p=11)

**The Beautiful and Damned**: 0 kept of 2

- S: So to Anthony life was a struggle… (book=the-beautiful-and-damned&ch=0&p=21)
- S: Curiously enough he found in senior year… (book=the-beautiful-and-damned&ch=0&p=28)

**The Great Gatsby**: 5 kept of 17

- S: No—Gatsby turned out all right at the… (book=the-great-gatsby&ch=0&p=9)
- K: I was within and without, simultaneously enchanted and repelled by the inexhaustible variety of life. ([book=the-great-gatsby&ch=1&p=130](/read/?book=the-great-gatsby&ch=1&p=130))
- S: People disappeared, reappeared, made plans to go… (book=the-great-gatsby&ch=1&p=137)
- S: In his blue gardens men and girls… (book=the-great-gatsby&ch=2&p=0)
- S: Dishonesty in a woman is a thing… (book=the-great-gatsby&ch=2&p=180)
- S: On Sunday morning while church bells rang… (book=the-great-gatsby&ch=3&p=0)
- K: The city seen from the Queensboro Bridge is always the city seen for the first time, in its first wild promise of all the mystery and the beauty in the world. ([book=the-great-gatsby&ch=3&p=58](/read/?book=the-great-gatsby&ch=3&p=58))
- K: There are only the pursued, the pursuing, the busy, and the tired. ([book=the-great-gatsby&ch=3&p=174](/read/?book=the-great-gatsby&ch=3&p=174))
- K: No amount of fire or freshness can challenge what a man can store up in his ghostly heart. ([book=the-great-gatsby&ch=4&p=156](/read/?book=the-great-gatsby&ch=4&p=156))
- S: He knew women early, and since they… (book=the-great-gatsby&ch=5&p=11)
- K: It is invariably saddening to look through new eyes at things upon which you have expended your own powers of adjustment. ([book=the-great-gatsby&ch=5&p=69](/read/?book=the-great-gatsby&ch=5&p=69))
- S: Then he kissed her. At his lips’… (book=the-great-gatsby&ch=5&p=145)
- S: That anyone should care in this heat… (book=the-great-gatsby&ch=6&p=23)
- S: I stared at him and then at… (book=the-great-gatsby&ch=6&p=160)
- S: There is no confusion like the confusion… (book=the-great-gatsby&ch=6&p=165)
- S: He put his hands in his coat… (book=the-great-gatsby&ch=6&p=424)
- S: Standing behind him, Michaelis saw with a… (book=the-great-gatsby&ch=7&p=116)

**This Side of Paradise**: 1 kept of 5

- S: In a good-natured way he had almost… (book=this-side-of-paradise&ch=1&p=155)
- S: He doesn’t believe that public swimming-pools and… (book=this-side-of-paradise&ch=3&p=141)
- S: MRS. CONNAGE. You never keep it long… (book=this-side-of-paradise&ch=5&p=200)
- K: People try so hard to believe in leaders now, pitifully hard. But we no sooner get a popular reformer or politician or soldier or writer or philosopher—a Roosevelt, a Tolstoy, a Wood, a Shaw, a Nietzsche, than the crosscurrents of criticism wash him away. My Lord, no man can stand prominence these days. It’s the surest path to obscurity. ([book=this-side-of-paradise&ch=6&p=226](/read/?book=this-side-of-paradise&ch=6&p=226))
- S: Any rich, unprogressive old party with that… (book=this-side-of-paradise&ch=6&p=232)

### Fanny Burney

**Evelina**: 1 kept of 6

- S: Had I not known from whom she… (book=evelina&ch=5&p=5)
- S: I looked about for some of my… (book=evelina&ch=9&p=14)
- S: A private ball this was called, so… (book=evelina&ch=10&p=3)
- S: Lord Orville did me the honour to… (book=evelina&ch=10&p=60)
- S: And here I conclude my London letters—and… (book=evelina&ch=12&p=126)
- K: Remember, my dear Evelina, nothing is so delicate as the reputation of a woman; it is at once the most beautiful and most brittle of all human things. ([book=evelina&ch=38&p=5](/read/?book=evelina&ch=38&p=5))

### Ford Madox Ford

**The Good Soldier**: 2 kept of 6

- S: You may well ask why I write.… (book=the-good-soldier&ch=0&p=11)
- S: If for nine years I have possessed… (book=the-good-soldier&ch=0&p=20)
- S: I could spoil her as few young… (book=the-good-soldier&ch=8&p=99)
- K: It is a queer and fantastic world. Why can’t people have what they want? The things were all there to content everybody; yet everybody has the wrong thing. Perhaps you can make head or tail of it; it is beyond me. ([book=the-good-soldier&ch=17&p=21](/read/?book=the-good-soldier&ch=17&p=21))
- S: To Leonora’s eternal question he answered that… (book=the-good-soldier&ch=17&p=38)
- K: I am not advocating free love in this or any other case. Society must go on, I suppose, and society can only exist if the normal, if the virtuous, and the slightly deceitful flourish, and if the passionate, the headstrong, and the too-truthful are condemned to suicide and to madness. ([book=the-good-soldier&ch=18&p=56](/read/?book=the-good-soldier&ch=18&p=56))

### Frances Ellen Watkins Harper

**Centennial Anniversary of the Pennsylvania Abolition Society**: 0 kept of 1

- S: One hundred years ago and Africa was… (book=harper-centennial-of-the-abolition-society&ch=0&p=1)

### Frances Hodgson Burnett

**The Secret Garden**: 0 kept of 10

- S: Perhaps if her mother had carried her… (book=the-secret-garden&ch=1&p=17)
- S: What! You thought I was a native.… (book=the-secret-garden&ch=3&p=31)
- S: So she began to feel a slight… (book=the-secret-garden&ch=3&p=58)
- S: In India she had always felt hot… (book=the-secret-garden&ch=4&p=24)
- S: It’s like she says: ‘A woman as… (book=the-secret-garden&ch=8&p=45)
- S: No, but he wishes he’d never been… (book=the-secret-garden&ch=14&p=81)
- S: Ben Weatherstaff says he is so conceited… (book=the-secret-garden&ch=14&p=99)
- S: Selfish people always say that. Anyone is… (book=the-secret-garden&ch=15&p=35)
- S: I’ll scream too—and I can scream louder… (book=the-secret-garden&ch=16&p=19)
- F: Being alive is the Magic—being strong is… (book=the-secret-garden&ch=22&p=79)

### Franklin D. Roosevelt

**Fireside Chat on Party Primaries**: 3 kept of 5

- S: Without question it starts us toward a… (book=fireside-chat-1938-06-24&ch=0&p=8)
- S: Different from a great part of the… (book=fireside-chat-1938-06-24&ch=0&p=10)
- K: There can be no constitutional democracy in any community which denies to the individual his freedom to speak and worship as he wishes. ([book=fireside-chat-1938-06-24&ch=1&p=27](/read/?book=fireside-chat-1938-06-24&ch=1&p=27))
- K: In nine cases out of ten the speaker or the writer who, seeking to influence public opinion, descends from calm argument to unfair blows hurts himself more than his opponent. ([book=fireside-chat-1938-06-24&ch=1&p=29](/read/?book=fireside-chat-1938-06-24&ch=1&p=29))
- K: The man who strikes first admits that his ideas have given out. ([book=fireside-chat-1938-06-24&ch=1&p=30](/read/?book=fireside-chat-1938-06-24&ch=1&p=30))

**First Inaugural Address**: 1 kept of 1

- K: This is preeminently the time to speak the truth, the whole truth, frankly and boldly. ([book=inaugural-address-1933&ch=0&p=0](/read/?book=inaugural-address-1933&ch=0&p=0))

**Third Inaugural Address**: 0 kept of 5

- S: On each national day of inauguration since… (book=inaugural-address-1941&ch=0&p=0)
- S: There are men who believe that democracy,… (book=inaugural-address-1941&ch=0&p=6)
- S: For action has been taken within the… (book=inaugural-address-1941&ch=0&p=10)
- S: We know it because, if we look… (book=inaugural-address-1941&ch=0&p=16)
- S: But if the spirit of America were… (book=inaugural-address-1941&ch=0&p=30)

**Fourth Inaugural Address**: 0 kept of 2

- S: We Americans of today, together with our… (book=inaugural-address-1945&ch=0&p=1)
- S: And so today, in this year of… (book=inaugural-address-1945&ch=0&p=9)

**Address to Congress on the Attack on Pearl Harbor**: 0 kept of 2

- S: It will be recorded that the distance… (book=pearl-harbor-address&ch=0&p=2)
- S: I ask that the Congress declare that… (book=pearl-harbor-address&ch=0&p=16)

**The Quarantine Speech**: 3 kept of 5

- K: Those who cherish their freedom and recognize and respect the equal right of their neighbors to be free and live in peace must work together for the triumph of law and moral principles in order that peace, justice, and confidence may prevail in the world. ([book=quarantine-speech&ch=0&p=10](/read/?book=quarantine-speech&ch=0&p=10))
- K: There can be no stability or peace either within nations or between nations except under laws and moral standards adhered to by all. International anarchy destroys every foundation for peace. It jeopardizes either the immediate or the future security of every nation, large or small. ([book=quarantine-speech&ch=0&p=13](/read/?book=quarantine-speech&ch=0&p=13))
- S: It is true that the moral consciousness… (book=quarantine-speech&ch=0&p=18)
- K: War is a contagion, whether it be declared or undeclared. It can engulf states and peoples remote from the original scene of hostilities. We are determined to keep out of war, yet we cannot insure ourselves against the disastrous effects of war and the dangers of involvement. ([book=quarantine-speech&ch=0&p=22](/read/?book=quarantine-speech&ch=0&p=22))
- S: We are adopting such measures as will… (book=quarantine-speech&ch=0&p=22)

**State of the Union Address**: 1 kept of 9

- S: We have undertaken a new order of… (book=state-of-the-union-1935&ch=0&p=2)
- S: Throughout the world, change is the order… (book=state-of-the-union-1935&ch=0&p=3)
- S: We find our population suffering from old… (book=state-of-the-union-1935&ch=0&p=9)
- S: We have, however, a clear mandate from… (book=state-of-the-union-1935&ch=0&p=10)
- P: The lessons of history, confirmed by the… (book=state-of-the-union-1935&ch=0&p=26)
- S: The Federal Government must and shall quit… (book=state-of-the-union-1935&ch=0&p=27)
- K: We know that enduring peace cannot be bought at the cost of other people’s freedom. ([book=state-of-the-union-1941&ch=0&p=34](/read/?book=state-of-the-union-1941&ch=0&p=34))
- S: In the future days, which we seek… (book=state-of-the-union-1941&ch=1&p=40)
- S: The second is freedom of every person… (book=state-of-the-union-1941&ch=1&p=42)

### Frederick Douglass

**What to the Slave Is the Fourth of July?**: 2 kept of 2

- K: At a time like this, scorching irony, not convincing argument, is needed. ([book=douglass-fourth-of-july&ch=0&p=11](/read/?book=douglass-fourth-of-july&ch=0&p=11))
- K: What to the American slave is your Fourth of July? I answer, a day that reveals to him, more than all other days of the year, the gross injustice and cruelty to which he is the constant victim. ([book=douglass-fourth-of-july&ch=0&p=12](/read/?book=douglass-fourth-of-july&ch=0&p=12))

**Oration at the Unveiling of the Freedmen's Monument**: 0 kept of 4

- S: In all his education and feeling he… (book=douglass-freedmens-monument&ch=0&p=9)
- S: Though we waited long, we saw all… (book=douglass-freedmens-monument&ch=1&p=1)
- S: Can any colored man, or any white… (book=douglass-freedmens-monument&ch=1&p=2)
- S: But dying, as he did die, by… (book=douglass-freedmens-monument&ch=2&p=9)

**West India Emancipation**: 2 kept of 2

- K: If there is no struggle there is no progress. Those who profess to favor freedom and yet depreciate agitation, are men who want crops without plowing up the ground, they want rain without thunder and lightning. They want the ocean without the awful roar of its many waters. ([book=west-india-emancipation&ch=4&p=4](/read/?book=west-india-emancipation&ch=4&p=4))
- K: Men may not get all they pay for in this world, but they must certainly pay for all they get. ([book=west-india-emancipation&ch=4&p=5](/read/?book=west-india-emancipation&ch=4&p=5))

**Narrative of the Life of Frederick Douglass**: 1 kept of 6

- S: I have often been utterly astonished, since… (book=frederick-douglass&ch=1&p=29)
- S: I look upon my departure from Colonel… (book=frederick-douglass&ch=4&p=19)
- S: Going to live at Baltimore laid the… (book=frederick-douglass&ch=4&p=20)
- K: I prefer to be true to myself, even at the hazard of incurring the ridicule of others, rather than to be false, and incur my own abhorrence. ([book=frederick-douglass&ch=4&p=22](/read/?book=frederick-douglass&ch=4&p=22))
- S: Though conscious of the difficulty of learning… (book=frederick-douglass&ch=5&p=8)
- S: The silver trump of freedom had roused… (book=frederick-douglass&ch=6&p=17)

### Frederick Rolfe

**Hadrian the Seventh**: 0 kept of 2

- S: Brisk and prompt to war, soft and… (book=hadrian-the-seventh&ch=0&p=424)
- S: Pray for the repose of His soul.… (book=hadrian-the-seventh&ch=24&p=82)

### Friedrich Nietzsche

**Beyond Good and Evil**: 2 kept of 2

- K: Psychologists should bethink themselves before putting down the instinct of self-preservation as the cardinal instinct of an organic being. A living thing seeks above all to discharge its strength—life itself is Will to Power; self-preservation is only one of the indirect and most frequent results thereof. ([book=beyond-good-and-evil&ch=12&p=0](/read/?book=beyond-good-and-evil&ch=12&p=0))
- K: Insanity in individuals is something rare—but in groups, parties, nations, and epochs it is the rule. ([book=beyond-good-and-evil&ch=157&p=0](/read/?book=beyond-good-and-evil&ch=157&p=0))

**Thus Spake Zarathustra**: 5 kept of 13

- S: Could it be possible! This old saint… (book=thus-spoke-zarathustra&ch=1&p=20)
- K: I love him whose soul is lavish, who wanteth no thanks and doth not give back: for he always bestoweth, and desireth not to keep for himself. ([book=thus-spoke-zarathustra&ch=3&p=13](/read/?book=thus-spoke-zarathustra&ch=3&p=13))
- K: In the mountains the shortest way is from peak to peak, but for that route thou must have long legs. Proverbs should be peaks, and those spoken to should be big and tall. ([book=thus-spoke-zarathustra&ch=16&p=6](/read/?book=thus-spoke-zarathustra&ch=16&p=6))
- K: By our best enemies we do not want to be spared, nor by those either whom we love from the very heart. ([book=thus-spoke-zarathustra&ch=19&p=0](/read/?book=thus-spoke-zarathustra&ch=19&p=0))
- S: A state? What is that? Well! open… (book=thus-spoke-zarathustra&ch=20&p=1)
- S: Open still remaineth the earth for great… (book=thus-spoke-zarathustra&ch=20&p=29)
- G (book=thus-spoke-zarathustra&ch=27&p=9)
- G (book=thus-spoke-zarathustra&ch=27&p=10)
- G (book=thus-spoke-zarathustra&ch=27&p=12)
- S: Better songs would they have to sing,… (book=thus-spoke-zarathustra&ch=38&p=22)
- K: Life is a well of delight; but where the rabble also drink, there all fountains are poisoned. ([book=thus-spoke-zarathustra&ch=40&p=0](/read/?book=thus-spoke-zarathustra&ch=40&p=0))
- K: But thus do I counsel you, my friends: distrust all in whom the impulse to punish is powerful! ([book=thus-spoke-zarathustra&ch=41&p=16](/read/?book=thus-spoke-zarathustra&ch=41&p=16))
- S: Verily, I have often laughed at the… (book=thus-spoke-zarathustra&ch=47&p=30)

### Fyodor Dostoevsky

**Demons**: 8 kept of 21

- K: There are strange friendships. The two friends are always ready to fly at one another, and go on like that all their lives, and yet they cannot separate. Parting, in fact, is utterly impossible. The one who has begun the quarrel and separated will be the first to fall ill and even die, perhaps, if the separation comes off. ([book=demons&ch=3&p=0](/read/?book=demons&ch=3&p=0))
- S: Nationalism, if you like, has never existed… (book=demons&ch=9&p=22)
- S: Stepan Trofimovitch succeeded in reaching the deepest… (book=demons&ch=10&p=4)
- S: That little word ‘why’ has run through… (book=demons&ch=38&p=64)
- K: My dear, the real truth always sounds improbable, do you know that? To make truth sound probable you must always mix in some falsehood with it. Men have always done so. Perhaps there’s something in it that passes our understanding. ([book=demons&ch=44&p=21](/read/?book=demons&ch=44&p=21))
- S: When all mankind attains happiness then there… (book=demons&ch=47&p=64)
- K: Man is unhappy because he doesn’t know he’s happy. It’s only that. ([book=demons&ch=47&p=78](/read/?book=demons&ch=47&p=78))
- S: Socialism is from its very nature bound… (book=demons&ch=49&p=38)
- K: It’s a sign of the decay of nations when they begin to have gods in common. When gods begin to be common to several nations the gods are dying and the faith in them, together with the nations themselves. The stronger a people the more individual their God. ([book=demons&ch=49&p=41](/read/?book=demons&ch=49&p=41))
- K: Reason has never had the power to define good and evil, or even to distinguish between good and evil, even approximately; on the contrary, it has always mixed them up in a disgraceful and pitiful way; science has even given the solution by the fist. ([book=demons&ch=49&p=43](/read/?book=demons&ch=49&p=43))
- S: France throughout her long history was only… (book=demons&ch=49&p=49)
- S: Of all your sayings, Nikolay Vsyevolodovitch, I… (book=demons&ch=51&p=40)
- K: In every misfortune of one’s neighbour there is always something cheering for an onlooker—whoever he may be. ([book=demons&ch=62&p=14](/read/?book=demons&ch=62&p=14))
- S: Cicero will have his tongue cut out,… (book=demons&ch=73&p=51)
- S: In every period of transition this riffraff,… (book=demons&ch=78&p=5)
- S: Hold your tongue; you won’t understand anything.… (book=demons&ch=100&p=108)
- K: Man has done nothing but invent God so as to go on living, and not kill himself; that’s the whole of universal history up till now. ([book=demons&ch=100&p=121](/read/?book=demons&ch=100&p=121))
- S: All are unhappy because all are afraid… (book=demons&ch=100&p=134)
- P: A woman is always a woman even… (book=demons&ch=103&p=41)
- S: Can there ever be said to be… (book=demons&ch=104&p=85)
- K: God is necessary to me, if only because He is the only being whom one can love eternally. ([book=demons&ch=104&p=100](/read/?book=demons&ch=104&p=100))

### G. K. Chesterton

**The Blue Cross**: 2 kept of 2

- K: The most incredible thing about miracles is that they happen. ([book=the-blue-cross&ch=0&p=19](/read/?book=the-blue-cross&ch=0&p=19))
- K: If you know what a man’s doing, get in front of him; but if you want to guess what he’s doing, keep behind him. ([book=the-blue-cross&ch=0&p=64](/read/?book=the-blue-cross&ch=0&p=64))

**The God of the Gongs**: 0 kept of 1

- S: And, short of that, the more alone… (book=the-god-of-the-gongs&ch=0&p=83)

**The Hammer of God**: 1 kept of 1

- K: Humility is the mother of giants. One sees great things from the valley; only small things from the peak. ([book=the-hammer-of-god&ch=0&p=141](/read/?book=the-hammer-of-god&ch=0&p=141))

**The Honour of Israel Gow**: 0 kept of 2

- S: Ten false philosophies will fit the universe;… (book=the-honour-of-israel-gow&ch=0&p=51)
- S: Oh, let me be silly a little.… (book=the-honour-of-israel-gow&ch=0&p=116)

**The Mistake of the Machine**: 0 kept of 1

- S: What is it? Why, the other end… (book=the-mistake-of-the-machine&ch=0&p=8)

**The Perishing of the Pendragons**: 0 kept of 1

- S: I felt simply horrible. But feeling horrible… (book=the-perishing-of-the-pendragons&ch=0&p=153)

**The Queer Feet**: 0 kept of 2

- S: His head was always most valuable when… (book=the-queer-feet&ch=0&p=45)
- S: I caught him, with an unseen hook… (book=the-queer-feet&ch=0&p=114)

**The Secret Garden**: 0 kept of 1

- S: One of his hobbies was to wait… (book=the-secret-garden-chesterton&ch=0&p=13)

**The Sins of Prince Saradine**: 1 kept of 3

- K: I never said it was always wrong to enter fairyland. I only said it was always dangerous. ([book=the-sins-of-prince-saradine&ch=0&p=14](/read/?book=the-sins-of-prince-saradine&ch=0&p=14))
- S: I am not sensitive. Very few reputations… (book=the-sins-of-prince-saradine&ch=0&p=51)
- S: The things that happen here do not… (book=the-sins-of-prince-saradine&ch=0&p=66)

**The Strange Crime of John Boulnois**: 1 kept of 1

- K: We can direct our moral wills; but we can’t generally change our instinctive tastes and ways of doing things. ([book=the-strange-crime-of-john-boulnois&ch=0&p=91](/read/?book=the-strange-crime-of-john-boulnois&ch=0&p=91))

**The Three Tools of Death**: 1 kept of 1

- K: Private lives are more important than public reputations. I am going to save the living, and let the dead bury their dead. ([book=the-three-tools-of-death&ch=0&p=114](/read/?book=the-three-tools-of-death&ch=0&p=114))

**Heretics**: 30 kept of 38

- K: It is foolish, generally speaking, for a philosopher to set fire to another philosopher in Smithfield Market because they do not agree in their theory of the universe. ([book=heretics&ch=0&p=4](/read/?book=heretics&ch=0&p=4))
- K: The old restriction meant that only the orthodox were allowed to discuss religion. Modern liberty means that nobody is allowed to discuss it. ([book=heretics&ch=0&p=11](/read/?book=heretics&ch=0&p=11))
- K: But there are some people, nevertheless—and I am one of them—who think that the most practical and important thing about a man is still his view of the universe. ([book=heretics&ch=0&p=14](/read/?book=heretics&ch=0&p=14))
- K: When everything about a people is for the time growing weak and ineffective, it begins to talk about efficiency. So it is that when a man’s body is a wreck he begins, for the first time, to talk about health. Vigorous organisms talk not about their processes, but about their aims. ([book=heretics&ch=0&p=20](/read/?book=heretics&ch=0&p=20))
- S: In the era of sentiment and fine… (book=heretics&ch=0&p=24)
- K: Blasphemy is an artistic effect, because blasphemy depends upon a philosophical conviction. Blasphemy depends upon belief and is fading with it. If anyone doubts this, let him sit down seriously and try to think blasphemous thoughts about Thor. ([book=heretics&ch=0&p=30](/read/?book=heretics&ch=0&p=30))
- K: The truth is, that it is quite an error to suppose that absence of definite convictions gives the mind freedom and agility. A man who believes something is ready and witty, because he has all his weapons about him. ([book=heretics&ch=3&p=15](/read/?book=heretics&ch=3&p=15))
- K: We ought to see far enough into a hypocrite to see even his sincerity. ([book=heretics&ch=4&p=0](/read/?book=heretics&ch=4&p=0))
- K: Humility is so practical a virtue that men think it must be a vice. Humility is so successful that it is mistaken for pride. ([book=heretics&ch=4&p=8](/read/?book=heretics&ch=4&p=8))
- K: A man who has faith must be prepared not only to be a martyr, but to be a fool. ([book=heretics&ch=5&p=18](/read/?book=heretics&ch=5&p=18))
- K: Ultimately a man cannot rejoice in anything except the nature of things. Ultimately a man can enjoy nothing except religion. Once in the world’s history men did believe that the stars were dancing to the tune of their temples, and they danced as men have never danced since. ([book=heretics&ch=6&p=28](/read/?book=heretics&ch=6&p=28))
- K: As long as matters are really hopeful, hope is a mere flattery or platitude; it is only when everything is hopeless that hope begins to be a strength at all. Like all the Christian virtues, it is as unreasonable as it is indispensable. ([book=heretics&ch=7&p=19](/read/?book=heretics&ch=7&p=19))
- K: Every man speaks of public opinion, and means by public opinion, public opinion minus his opinion. ([book=heretics&ch=7&p=24](/read/?book=heretics&ch=7&p=24))
- K: The only kind of simplicity worth preserving is the simplicity of the heart, the simplicity which accepts and enjoys. ([book=heretics&ch=9&p=4](/read/?book=heretics&ch=9&p=4))
- K: The pagan, or rational, virtues are such things as justice and temperance, and Christianity has adopted them. The three mystical virtues which Christianity has not adopted, but invented, are faith, hope, and charity. ([book=heretics&ch=11&p=13](/read/?book=heretics&ch=11&p=13))
- K: Civilization discovered Christian humility for the same urgent reason that it discovered faith and charity—that is, because Christian civilization had to discover it or die. ([book=heretics&ch=11&p=32](/read/?book=heretics&ch=11&p=32))
- K: Carlyle said that men were mostly fools. Christianity, with a surer and more reverent realism, says that they are all fools. ([book=heretics&ch=11&p=46](/read/?book=heretics&ch=11&p=46))
- K: Honour is a luxury for aristocrats, but it is a necessity for hall-porters. ([book=heretics&ch=12&p=1](/read/?book=heretics&ch=12&p=1))
- K: The man who lives in a small community lives in a much larger world. He knows much more of the fierce varieties and uncompromising divergences of men. The reason is obvious. In a large community we can choose our companions. ([book=heretics&ch=13&p=3](/read/?book=heretics&ch=13&p=3))
- K: The misanthropes pretend that they despise humanity for its weakness. As a matter of fact, they hate it for its strength. ([book=heretics&ch=13&p=16](/read/?book=heretics&ch=13&p=16))
- S: Of course, this shrinking from the brutal… (book=heretics&ch=13&p=17)
- K: We make our friends; we make our enemies; but God makes our next-door neighbour. ([book=heretics&ch=13&p=21](/read/?book=heretics&ch=13&p=21))
- K: The gentleman is a Stoic because he is a sort of savage, because he is filled with a great elemental fear that some stranger will speak to him. That is why a third-class carriage is a community, while a first-class carriage is a place of wild hermits. ([book=heretics&ch=14&p=31](/read/?book=heretics&ch=14&p=31))
- S: It was by a great miracle of… (book=heretics&ch=14&p=47)
- S: Clive was a man of the same… (book=heretics&ch=14&p=52)
- K: Unquestionably it is a very common phrase of modern intellectualism to say that the morality of one age can be entirely different to the morality of another. And like a great many other phrases of modern intellectualism, it means literally nothing at all. ([book=heretics&ch=16&p=1](/read/?book=heretics&ch=16&p=1))
- S: There is one really good defence of… (book=heretics&ch=18&p=11)
- S: It really would be a plausible defence… (book=heretics&ch=18&p=11)
- K: While we are about having any kind of democracy, let it be rational democracy. But if we are to have any kind of oligarchy, let it be irrational oligarchy. Then at least we shall be ruled by men. ([book=heretics&ch=18&p=14](/read/?book=heretics&ch=18&p=14))
- K: Whether the human mind can advance or not, is a question too little discussed, for nothing can be more dangerous than to found our social philosophy on any theory which is debatable but has not been debated. ([book=heretics&ch=19&p=0](/read/?book=heretics&ch=19&p=0))
- K: A man cannot be wise enough to be a great artist without being wise enough to wish to be a philosopher. A man cannot have the energy to produce good art without having the energy to wish to pass beyond it. A small artist is content with art; a great artist is content with nothing except everything. ([book=heretics&ch=19&p=12](/read/?book=heretics&ch=19&p=12))
- K: Bigotry in the main has always been the pervading omnipotence of those who do not care crushing out those who care in darkness and blood. ([book=heretics&ch=19&p=34](/read/?book=heretics&ch=19&p=34))
- S: Briefly, then, we dismiss the two opposite… (book=heretics&ch=19&p=43)
- K: Even if we think religion insoluble, we cannot think it irrelevant. Even if we ourselves have no view of the ultimate verities, we must feel that wherever such a view exists in a man it must be more important than anything else in him. ([book=heretics&ch=19&p=45](/read/?book=heretics&ch=19&p=45))
- K: Let us, at least, dig and seek till we have discovered our own opinions. The dogmas we really hold are far more fantastic, and, perhaps, far more beautiful than we think. ([book=heretics&ch=19&p=58](/read/?book=heretics&ch=19&p=58))
- K: There are no rationalists. We all believe fairytales, and live in them. ([book=heretics&ch=19&p=59](/read/?book=heretics&ch=19&p=59))
- K: Truths turn into dogmas the instant that they are disputed. Thus every man who utters a doubt defines a religion. ([book=heretics&ch=19&p=61](/read/?book=heretics&ch=19&p=61))
- S: We shall look on the impossible grass… (book=heretics&ch=19&p=64)

**The Man Who Was Thursday**: 5 kept of 30

- S: This particular evening, if it is remembered… (book=man-who-was-thursday&ch=0&p=10)
- K: And it is always the humble man who talks too much; the proud man watches himself too closely. ([book=man-who-was-thursday&ch=0&p=60](/read/?book=man-who-was-thursday&ch=0&p=60))
- S: First of all, what is it really… (book=man-who-was-thursday&ch=1&p=31)
- S: I hope you will abolish them too.… (book=man-who-was-thursday&ch=1&p=34)
- S: The man who has always heard that… (book=man-who-was-thursday&ch=2&p=37)
- S: Gabriel Syme was not merely a detective… (book=man-who-was-thursday&ch=3&p=0)
- S: We say that the most dangerous criminal… (book=man-who-was-thursday&ch=3&p=36)
- K: Thieves respect property. They merely wish the property to become their property that they may more perfectly respect it. ([book=man-who-was-thursday&ch=3&p=36](/read/?book=man-who-was-thursday&ch=3&p=36))
- S: They say we are a lot of… (book=man-who-was-thursday&ch=4&p=16)
- S: It never occurred to him to be… (book=man-who-was-thursday&ch=5&p=15)
- S: He might have been called something above… (book=man-who-was-thursday&ch=5&p=16)
- S: The devils might have captured heaven, but… (book=man-who-was-thursday&ch=6&p=55)
- S: This devil from whom he had been… (book=man-who-was-thursday&ch=7&p=26)
- S: He knew simultaneously that he was a… (book=man-who-was-thursday&ch=7&p=27)
- S: I am going to prevent this bomb… (book=man-who-was-thursday&ch=7&p=71)
- S: Through all this ordeal his root horror… (book=man-who-was-thursday&ch=7&p=99)
- S: But, indeed, to say that I am… (book=man-who-was-thursday&ch=7&p=103)
- S: Was he wearing a mask? Was anyone… (book=man-who-was-thursday&ch=10&p=12)
- S: Was not everything, after all, like this… (book=man-who-was-thursday&ch=10&p=15)
- K: You can believe in a sanity which is not merely your sanity. ([book=man-who-was-thursday&ch=11&p=95](/read/?book=man-who-was-thursday&ch=11&p=95))
- K: When duty and religion are really destroyed, it will be by the rich. ([book=man-who-was-thursday&ch=11&p=95](/read/?book=man-who-was-thursday&ch=11&p=95))
- S: We were all a lot of silly… (book=man-who-was-thursday&ch=11&p=180)
- S: Vulgar people are never mad. I’m vulgar… (book=man-who-was-thursday&ch=11&p=180)
- S: There’s one thing I’ll tell you though… (book=man-who-was-thursday&ch=12&p=43)
- S: We always think of fat people as… (book=man-who-was-thursday&ch=13&p=14)
- K: Moderate strength is shown in violence, supreme strength is shown in levity. ([book=man-who-was-thursday&ch=13&p=14](/read/?book=man-who-was-thursday&ch=13&p=14))
- S: I was suddenly possessed with the idea… (book=man-who-was-thursday&ch=13&p=51)
- S: No agonies can be too great to… (book=man-who-was-thursday&ch=14&p=58)
- S: He had turned his eyes so as… (book=man-who-was-thursday&ch=14&p=60)
- S: Can ye drink of the cup that… (book=man-who-was-thursday&ch=14&p=62)

**Orthodoxy**: 35 kept of 47

- K: Even a bad shot is dignified when he accepts a duel. ([book=orthodoxy&ch=0&p=0](/read/?book=orthodoxy&ch=0&p=0))
- S: I will not call it my philosophy;… (book=orthodoxy&ch=0&p=2)
- K: We need so to view the world as to combine an idea of wonder and an idea of welcome. We need to be happy in this wonderland without once being merely comfortable. ([book=orthodoxy&ch=0&p=11](/read/?book=orthodoxy&ch=0&p=11))
- K: Poets do not go mad; but chess-players do. Mathematicians go mad, and cashiers; but creative artists very seldom. I am not, as will be seen, in any sense attacking logic: I only say that this danger does lie in logic, not in imagination. ([book=orthodoxy&ch=1&p=17](/read/?book=orthodoxy&ch=1&p=17))
- K: And if great reasoners are often maniacal, it is equally true that maniacs are commonly great reasoners. ([book=orthodoxy&ch=1&p=25](/read/?book=orthodoxy&ch=1&p=25))
- K: The madman’s explanation of a thing is always complete, and often in a purely rational sense satisfactory. ([book=orthodoxy&ch=1&p=31](/read/?book=orthodoxy&ch=1&p=31))
- S: Or if a man says that he… (book=orthodoxy&ch=1&p=32)
- S: Now it is the charge against the… (book=orthodoxy&ch=1&p=64)
- S: You may use the language of liberty,… (book=orthodoxy&ch=1&p=66)
- K: Mysticism keeps men sane. As long as you have mystery you have health; when you destroy mystery you create morbidity. ([book=orthodoxy&ch=1&p=81](/read/?book=orthodoxy&ch=1&p=81))
- K: The whole secret of mysticism is this: that man can understand everything by the help of what he does not understand. The morbid logician seeks to make everything lucid, and succeeds in making everything mysterious. The mystic allows one thing to be mysterious, and everything else becomes lucid. ([book=orthodoxy&ch=1&p=84](/read/?book=orthodoxy&ch=1&p=84))
- K: The modern world is not evil; in some ways the modern world is far too good. It is full of wild and wasted virtues. ([book=orthodoxy&ch=2&p=2](/read/?book=orthodoxy&ch=2&p=2))
- S: Hence it became evident that if a… (book=orthodoxy&ch=2&p=7)
- K: We are on the road to producing a race of men too mentally modest to believe in the multiplication table. ([book=orthodoxy&ch=2&p=13](/read/?book=orthodoxy&ch=2&p=13))
- K: The meek do inherit the earth; but the modern sceptics are too meek even to claim their inheritance. ([book=orthodoxy&ch=2&p=14](/read/?book=orthodoxy&ch=2&p=14))
- K: The sages, it is often said, can see no answer to the riddle of religion. But the trouble with our sages is not that they cannot see the answer; it is that they cannot even see the riddle. ([book=orthodoxy&ch=2&p=16](/read/?book=orthodoxy&ch=2&p=16))
- K: Man, by a blind instinct, knew that if once things were wildly questioned, reason could be questioned first. ([book=orthodoxy&ch=2&p=23](/read/?book=orthodoxy&ch=2&p=23))
- K: The theory of a complete change of standards in human history does not merely deprive us of the pleasure of honouring our fathers; it deprives us even of the more modern and aristocratic pleasure of despising them. ([book=orthodoxy&ch=2&p=40](/read/?book=orthodoxy&ch=2&p=40))
- K: But it is impossible to be an artist and not care for laws and limits. Art is limitation; the essence of every picture is the frame. ([book=orthodoxy&ch=2&p=64](/read/?book=orthodoxy&ch=2&p=64))
- K: You can free things from alien or accidental laws, but not from the laws of their own nature. You may, if you like, free a tiger from his bars; but do not free him from his stripes. ([book=orthodoxy&ch=2&p=65](/read/?book=orthodoxy&ch=2&p=65))
- K: It is quite easy to see why a legend is treated, and ought to be treated, more respectfully than a book of history. The legend is generally made by the majority of people in the village, who are sane. ([book=orthodoxy&ch=3&p=11](/read/?book=orthodoxy&ch=3&p=11))
- K: My first and last philosophy, that which I believe in with unbroken certainty, I learnt in the nursery. I generally learnt it from a nurse; that is, from the solemn and star-appointed priestess at once of democracy and tradition. The things I believed most then, the things I believe most now, are the things called fairy tales. ([book=orthodoxy&ch=3&p=20](/read/?book=orthodoxy&ch=3&p=20))
- K: Fairyland is nothing but the sunny country of common sense. ([book=orthodoxy&ch=3&p=21](/read/?book=orthodoxy&ch=3&p=21))
- K: Keeping to one woman is a small price for so much as seeing one woman. To complain that I could only be married once was like complaining that I had only been born once. It was incommensurate with the terrible excitement of which one was talking. ([book=orthodoxy&ch=3&p=73](/read/?book=orthodoxy&ch=3&p=73))
- S: Well, I left the fairy tales lying… (book=orthodoxy&ch=3&p=77)
- K: Men spoke much in my boyhood of restricted or ruined men of genius: and it was common to say that many a man was a Great Might-Have-Been. To me it is a more solid and startling fact that any man in the street is a Great Might-Not-Have-Been. ([book=orthodoxy&ch=3&p=115](/read/?book=orthodoxy&ch=3&p=115))
- K: Upon the whole, I came to the conclusion that the optimist thought everything good except the pessimist, and that the pessimist thought everything bad, except himself. ([book=orthodoxy&ch=4&p=1](/read/?book=orthodoxy&ch=4&p=1))
- K: The point is not that this world is too sad to love or too glad not to love; the point is that when you do love a thing, its gladness is a reason for loving it, and its sadness a reason for loving it more. ([book=orthodoxy&ch=4&p=9](/read/?book=orthodoxy&ch=4&p=9))
- K: Men did not love Rome because she was great. She was great because they had loved her. ([book=orthodoxy&ch=4&p=14](/read/?book=orthodoxy&ch=4&p=14))
- K: The man who kills himself, kills all men; as far as he is concerned he wipes out the world. ([book=orthodoxy&ch=4&p=42](/read/?book=orthodoxy&ch=4&p=42))
- K: Life is not an illogicality; yet it is a trap for logicians. It looks just a little more mathematical and regular than it is; its exactitude is obvious, but its inexactitude is hidden; its wildness lies in wait. ([book=orthodoxy&ch=5&p=0](/read/?book=orthodoxy&ch=5&p=0))
- K: It was Huxley and Herbert Spencer and Bradlaugh who brought me back to orthodox theology. They sowed in my mind my first wild doubts of doubt. Our grandmothers were quite right when they said that Tom Paine and the freethinkers unsettled the mind. They do. They unsettled mine horribly. ([book=orthodoxy&ch=5&p=21](/read/?book=orthodoxy&ch=5&p=21))
- S: Here again, in short, Christianity got over… (book=orthodoxy&ch=5&p=87)
- S: If I am merely to float or… (book=orthodoxy&ch=6&p=40)
- S: I draw it here: exactly between your… (book=orthodoxy&ch=6&p=46)
- K: For the orthodox there can always be a revolution; for a revolution is a restoration. At any instant you may strike a blow for the perfection which no man has seen since Adam. No unchanging custom, no changing evolution can make the original good anything but good. ([book=orthodoxy&ch=6&p=49](/read/?book=orthodoxy&ch=6&p=49))
- K: Aristocracy is not an institution: aristocracy is a sin; generally a very venial one. It is merely the drift or slide of men into a sort of natural pomposity and praise of the powerful, which is the most easy and obvious affair in the world. ([book=orthodoxy&ch=6&p=111](/read/?book=orthodoxy&ch=6&p=111))
- K: The great and very obvious merit of the English aristocracy is that nobody could possibly take it seriously. ([book=orthodoxy&ch=6&p=121](/read/?book=orthodoxy&ch=6&p=121))
- K: All Christianity concentrates on the man at the crossroads. The vast and shallow philosophies, the huge syntheses of humbug, all talk about ages and evolution and ultimate developments. The true philosophy is concerned with the instant. Will a man take this road or that?—that is the only thing to think about, if you enjoy thinking. ([book=orthodoxy&ch=7&p=75](/read/?book=orthodoxy&ch=7&p=75))
- S: In so far as we desire the… (book=orthodoxy&ch=7&p=82)
- K: Alone of all creeds, Christianity has added courage to the virtues of the Creator. For the only courage worth calling courage must necessarily mean that the soul passes a breaking point—and does not break. ([book=orthodoxy&ch=7&p=84](/read/?book=orthodoxy&ch=7&p=84))
- K: Men who begin to fight the Church for the sake of freedom and humanity end by flinging away freedom and humanity if only they may fight the Church. ([book=orthodoxy&ch=7&p=90](/read/?book=orthodoxy&ch=7&p=90))
- K: Not only is the faith the mother of all worldly energies, but its foes are the fathers of all worldly confusion. The secularists have not wrecked divine things; but the secularists have wrecked secular things, if that is any comfort to them. The Titans did not scale heaven; but they laid waste the world. ([book=orthodoxy&ch=7&p=97](/read/?book=orthodoxy&ch=7&p=97))
- K: I mean that a man may well be less convinced of a philosophy from four books, than from one book, one battle, one landscape, and one old friend. The very fact that the things are of different kinds increases the importance of the fact that they all point to one conclusion. ([book=orthodoxy&ch=8&p=14](/read/?book=orthodoxy&ch=8&p=14))
- S: The one explanation of the Gospel language… (book=orthodoxy&ch=8&p=38)
- S: But the ordinary agnostic has got his… (book=orthodoxy&ch=8&p=53)
- K: Man is more himself, man is more manlike, when joy is the fundamental thing in him, and grief the superficial. Melancholy should be an innocent interlude, a tender and fugitive frame of mind; praise should be the permanent pulsation of the soul. ([book=orthodoxy&ch=8&p=114](/read/?book=orthodoxy&ch=8&p=114))

**The Club of Queer Trades**: 1 kept of 1

- K: Then we had talked for about an hour about politics and God; for men always talk about the most important things to total strangers. It is because in the total stranger we perceive man himself; the image of God is not disguised by resemblances to an uncle or doubts of the wisdom of a moustache. ([book=the-club-of-queer-trades&ch=4&p=4](/read/?book=the-club-of-queer-trades&ch=4&p=4))

**The Everlasting Man**: 11 kept of 28

- K: Man is the microcosm; man is the measure of all things; man is the image of God. These are the only real lessons to be learnt in the cave, and it is time to leave it for the open road. ([book=the-everlasting-man&ch=0&p=79](/read/?book=the-everlasting-man&ch=0&p=79))
- S: But the dogmatism of Darwinians has been… (book=the-everlasting-man&ch=1&p=15)
- S: He is only a vision called up… (book=the-everlasting-man&ch=1&p=68)
- K: A despotism may almost be defined as a tired democracy. ([book=the-everlasting-man&ch=2&p=17](/read/?book=the-everlasting-man&ch=2&p=17))
- K: It is far more probable that a primitive society was something like a pure democracy. To this day the comparatively simple agricultural communities are by far the purest democracies. Democracy is a thing which is always breaking down through the complexity of civilisation. ([book=the-everlasting-man&ch=2&p=22](/read/?book=the-everlasting-man&ch=2&p=22))
- S: It comes of course from the fact… (book=the-everlasting-man&ch=2&p=60)
- S: Egypt exhibits, in that brief record of… (book=the-everlasting-man&ch=2&p=79)
- S: To compare the Christian and Confucian religions… (book=the-everlasting-man&ch=3&p=19)
- S: If any scholar tells me that the… (book=the-everlasting-man&ch=4&p=5)
- K: These are the myths: and he who has no sympathy with myths has no sympathy with men. But he who has most sympathy with myths will most fully realise that they are not and never were a religion, in the sense that Christianity or even Islam is a religion. ([book=the-everlasting-man&ch=4&p=51](/read/?book=the-everlasting-man&ch=4&p=51))
- S: But the name was so used by… (book=the-everlasting-man&ch=4&p=55)
- S: Certainly the pagan does not disbelieve like… (book=the-everlasting-man&ch=4&p=59)
- K: The truth is that the Church was actually the first thing that ever tried to combine reason and religion. There had never before been any such union of the priests and the philosophers. ([book=the-everlasting-man&ch=4&p=62](/read/?book=the-everlasting-man&ch=4&p=62))
- S: The Praying Boy may be said to… (book=the-everlasting-man&ch=4&p=71)
- S: Now it is very right to rebuke… (book=the-everlasting-man&ch=5&p=34)
- S: The two great philosophers of antiquity do… (book=the-everlasting-man&ch=5&p=60)
- K: Nature may not have the name of Isis; Isis may not be really looking for Osiris. But it is true that Nature is really looking for something. Nature is always looking for the supernatural. ([book=the-everlasting-man&ch=5&p=86](/read/?book=the-everlasting-man&ch=5&p=86))
- K: The temptation of the philosophers is simplicity rather than subtlety. They are always attracted by insane simplifications, as men poised above abysses are fascinated by death and nothingness and the empty air. It needed another kind of philosopher to stand poised upon the pinnacle of the Temple and keep his balance without casting himself down. ([book=the-everlasting-man&ch=5&p=119](/read/?book=the-everlasting-man&ch=5&p=119))
- S: Like the first artist in the cave,… (book=the-everlasting-man&ch=5&p=126)
- K: The materialist theory of history, that all politics and ethics are the expression of economics, is a very simple fallacy indeed. It consists simply of confusing the necessary conditions of life with the normal preoccupations of life, that are quite a different thing. ([book=the-everlasting-man&ch=6&p=0](/read/?book=the-everlasting-man&ch=6&p=0))
- K: The truth is that the thing most present to the mind of man is not the economic machinery necessary to his existence, but rather that existence itself; the world which he sees when he wakes every morning and the nature of his general position in it. ([book=the-everlasting-man&ch=6&p=6](/read/?book=the-everlasting-man&ch=6&p=6))
- S: I maintain therefore that a man reading… (book=the-everlasting-man&ch=9&p=61)
- S: Socrates, the wisest man, knows that he… (book=the-everlasting-man&ch=10&p=31)
- S: All the great groups that stood about… (book=the-everlasting-man&ch=10&p=66)
- S: A few centuries afterwards, for instance, the… (book=the-everlasting-man&ch=11&p=91)
- K: A dead thing can go with the stream, but only a living thing can go against it. ([book=the-everlasting-man&ch=13&p=40](/read/?book=the-everlasting-man&ch=13&p=40))
- K: But other ages have seen the day conquer the candlelight and then the candlelight conquer the day. Again and again, before our time, men have grown content with a diluted doctrine. And again and again there has followed on that dilution, coming as out of the darkness in a crimson cataract, the strength of the red original wine. ([book=the-everlasting-man&ch=13&p=54](/read/?book=the-everlasting-man&ch=13&p=54))
- N: Heaven and earth shall pass away, but… (book=the-everlasting-man&ch=13&p=62)

**The Incredulity of Father Brown**: 0 kept of 1

- S: And yet he is right enough about… (book=the-incredulity-of-father-brown&ch=5&p=177)

**The Napoleon of Notting Hill**: 3 kept of 3

- K: The human race, to which so many of my readers belong, has been playing at children’s games from the beginning, and will probably do it till the end, which is a nuisance for the few people who grow up. ([book=the-napoleon-of-notting-hill&ch=0&p=0](/read/?book=the-napoleon-of-notting-hill&ch=0&p=0))
- K: For human beings, being children, have the childish wilfulness and the childish secrecy. And they never have from the beginning of the world done what the wise men have seen to be inevitable. ([book=the-napoleon-of-notting-hill&ch=0&p=2](/read/?book=the-napoleon-of-notting-hill&ch=0&p=2))
- K: Lord! what a strange world in which a man cannot remain unique even by taking the trouble to go mad! ([book=the-napoleon-of-notting-hill&ch=12&p=26](/read/?book=the-napoleon-of-notting-hill&ch=12&p=26))

**The Secret of Father Brown**: 0 kept of 1

- P: But if you convey to a woman… (book=the-secret-of-father-brown&ch=3&p=166)

**What’s Wrong with the World**: 6 kept of 9

- K: This is the arresting and dominant fact about modern social discussion; that the quarrel is not merely about the difficulties, but about the aim. We agree about the evil; it is about the good that we should tear each other’s eyes out. ([book=whats-wrong-with-the-world&ch=0&p=11](/read/?book=whats-wrong-with-the-world&ch=0&p=11))
- K: Now in history there is no Revolution that is not a Restoration. ([book=whats-wrong-with-the-world&ch=3&p=14](/read/?book=whats-wrong-with-the-world&ch=3&p=14))
- S: Or again, they will tell you that… (book=whats-wrong-with-the-world&ch=3&p=21)
- S: I say decisively that nothing is so… (book=whats-wrong-with-the-world&ch=3&p=22)
- K: The task of modern idealists indeed is made much too easy for them by the fact that they are always taught that if a thing has been defeated it has been disproved. Logically, the case is quite clearly the other way. The lost causes are exactly those which might have saved the world. ([book=whats-wrong-with-the-world&ch=4&p=0](/read/?book=whats-wrong-with-the-world&ch=4&p=0))
- K: But in the modern world we are primarily confronted with the extraordinary spectacle of people turning to new ideals because they have not tried the old. Men have not got tired of Christianity; they have never found enough Christianity to get tired of. Men have never wearied of political justice; they have wearied of waiting for it. ([book=whats-wrong-with-the-world&ch=5&p=5](/read/?book=whats-wrong-with-the-world&ch=5&p=5))
- K: In everything on this earth that is worth doing, there is a stage when no one would do it, except for necessity or honour. ([book=whats-wrong-with-the-world&ch=6&p=14](/read/?book=whats-wrong-with-the-world&ch=6&p=14))
- K: The idea of private property universal but private, the idea of families free but still families, of domesticity democratic but still domestic, of one man one house—this remains the real vision and magnet of mankind. ([book=whats-wrong-with-the-world&ch=10&p=16](/read/?book=whats-wrong-with-the-world&ch=10&p=16))
- S: She was maintaining the prime truth of… (book=whats-wrong-with-the-world&ch=40&p=16)

### Geoffrey Chaucer

**The Canterbury Tales**: 3 kept of 15

- S: With him there was his son, a… (book=canterbury-tales&ch=0&p=8)
- S: A Monk there was, a fair for… (book=canterbury-tales&ch=0&p=16)
- S: A Cook they haddë with them for… (book=canterbury-tales&ch=0&p=37)
- S: Out of the gospel he the wordës… (book=canterbury-tales&ch=0&p=49)
- S: The Miller was a stout carle for… (book=canterbury-tales&ch=0&p=55)
- K: Now is not that of God a full fair grace / That such a lewëd mannë’s wit shall pace / The wisdom of an heap of learned men? ([book=canterbury-tales&ch=0&p=57](/read/?book=canterbury-tales&ch=0&p=57))
- S: A Sompnour was there with us in… (book=canterbury-tales&ch=0&p=62)
- S: All painted was the wall in length… (book=canterbury-tales&ch=1&p=108)
- S: As black he lay as any coal… (book=canterbury-tales&ch=1&p=183)
- K: What is this world? what askë men to have? / Now with his love, now in his coldë grave / Alone, withouten any company. ([book=canterbury-tales&ch=1&p=191](/read/?book=canterbury-tales&ch=1&p=191))
- K: Then is it wisdom, as it thinketh me, / To make a virtue of necessity, / And take it well, that we may not eschew, / And namëly what to us all is due. ([book=canterbury-tales&ch=1&p=218](/read/?book=canterbury-tales&ch=1&p=218))
- S: Jealous he was, and held her narr’w… (book=canterbury-tales&ch=3&p=3)
- S: But though myself be guilty in that… (book=canterbury-tales&ch=34&p=9)
- S: O blissful God! that art so good… (book=canterbury-tales&ch=46&p=21)
- S: Sol gold is, and Luna silvér we… (book=canterbury-tales&ch=49&p=10)

### George Bernard Shaw

**Back to Methuselah**: 8 kept of 18

- S: I worship you, Eve. I must have… (book=back-to-methuselah&ch=0&p=97)
- K: She did not know then that imagination is the beginning of creation. You imagine what you desire; you will what you imagine; and at last you create what you will. ([book=back-to-methuselah&ch=0&p=110](/read/?book=back-to-methuselah&ch=0&p=110))
- S: In one word, to conceive. That is… (book=back-to-methuselah&ch=0&p=117)
- K: Life must not cease. That comes before everything. It is silly to say you do not care. You do care. It is that care that will prompt your imagination; inflame your desires; make your will irresistible; and create out of nothing. ([book=back-to-methuselah&ch=0&p=139](/read/?book=back-to-methuselah&ch=0&p=139))
- S: Make me a beautiful word for doing… (book=back-to-methuselah&ch=0&p=181)
- K: It means that I fear certainty as you fear uncertainty. It means that nothing is certain but uncertainty. If I bind the future I bind my will. ([book=back-to-methuselah&ch=0&p=256](/read/?book=back-to-methuselah&ch=0&p=256))
- S: Your father is a fool skin deep;… (book=back-to-methuselah&ch=1&p=53)
- S: No: I wish he had: any sort… (book=back-to-methuselah&ch=2&p=131)
- K: I enjoy convalescence. It is the part that makes the illness worth while. ([book=back-to-methuselah&ch=2&p=292](/read/?book=back-to-methuselah&ch=2&p=292))
- K: You are always in little squabbling cliques; and the worst cliques are those which consist of one man. ([book=back-to-methuselah&ch=7&p=261](/read/?book=back-to-methuselah&ch=7&p=261))
- K: Life is not meant to be easy, my child; but take courage: it can be delightful. ([book=back-to-methuselah&ch=7&p=526](/read/?book=back-to-methuselah&ch=7&p=526))
- K: Yes, child: art is the magic mirror you make to reflect your invisible dreams in visible pictures. You use a glass mirror to see your face: you use works of art to see your soul. ([book=back-to-methuselah&ch=7&p=587](/read/?book=back-to-methuselah&ch=7&p=587))
- S: We have a direct sense of life.… (book=back-to-methuselah&ch=7&p=587)
- K: You will also learn that when the master has come to do everything through the slave, the slave becomes his master, since he cannot live without him. ([book=back-to-methuselah&ch=7&p=616](/read/?book=back-to-methuselah&ch=7&p=616))
- S: They have accepted the burden of eternal… (book=back-to-methuselah&ch=7&p=743)
- S: I had patience with them for many… (book=back-to-methuselah&ch=7&p=744)
- S: They have redeemed themselves from their vileness,… (book=back-to-methuselah&ch=7&p=746)
- S: I say, let them dread, of all… (book=back-to-methuselah&ch=7&p=749)

**Getting Married**: 1 kept of 3

- S: I believe the whole British Empire will… (book=getting-married&ch=0&p=1269)
- K: Religion is a great force—the only real motive force in the world; but what you fellows don’t understand is that you must get at a man through his own religion and not through yours. ([book=getting-married&ch=0&p=1269](/read/?book=getting-married&ch=0&p=1269))
- S: You are all missionaries and proselytizers trying… (book=getting-married&ch=0&p=1270)

**Heartbreak House**: 0 kept of 1

- S: He must be greatly changed. Has he… (book=heartbreak-house&ch=0&p=33)

**Man and Superman**: 15 kept of 23

- K: But a lifetime of happiness! No man alive could bear it: it would be hell on earth. ([book=man-and-superman&ch=0&p=104](/read/?book=man-and-superman&ch=0&p=104))
- K: The more things a man is ashamed of, the more respectable he is. ([book=man-and-superman&ch=0&p=125](/read/?book=man-and-superman&ch=0&p=125))
- K: The true artist will let his wife starve, his children go barefoot, his mother drudge for his living at seventy, sooner than work at anything but his art. ([book=man-and-superman&ch=0&p=230](/read/?book=man-and-superman&ch=0&p=230))
- S: Marry Ann and at the end of… (book=man-and-superman&ch=1&p=81)
- S: In short, the way to avoid misunderstanding… (book=man-and-superman&ch=1&p=149)
- S: You can be as romantic as you… (book=man-and-superman&ch=1&p=247)
- K: A movement which is confined to philosophers and honest men can never exercise any real political influence: there are too few of them. Until a movement shows itself capable of spreading among brigands, it can never hope for a political majority. ([book=man-and-superman&ch=2&p=118](/read/?book=man-and-superman&ch=2&p=118))
- K: Abnormal professions attract two classes: those who are not good enough for ordinary bourgeois life and those who are too good for it. We are dregs and scum, sir: the dregs very filthy, the scum very superior. ([book=man-and-superman&ch=2&p=120](/read/?book=man-and-superman&ch=2&p=120))
- K: Hell is the home of honor, duty, justice, and the rest of the seven deadly virtues. All the wickedness on Earth is done in their name: where else but in Hell should they have their reward? ([book=man-and-superman&ch=2&p=235](/read/?book=man-and-superman&ch=2&p=235))
- K: You may remember that on Earth—though of course we never confessed it—the death of anyone we knew, even those we liked best, was always mingled with a certain satisfaction at being finally done with them. ([book=man-and-superman&ch=2&p=280](/read/?book=man-and-superman&ch=2&p=280))
- S: I was a hypocrite; and it served… (book=man-and-superman&ch=2&p=336)
- K: Hell is full of musical amateurs: music is the brandy of the damned. ([book=man-and-superman&ch=2&p=344](/read/?book=man-and-superman&ch=2&p=344))
- K: Those who go to the racecourses can stay away from them and go to the classical concerts instead if they like: there is no law against it; for Englishmen never will be slaves: they are free to do whatever the Government and public opinion allows them to do. ([book=man-and-superman&ch=2&p=367](/read/?book=man-and-superman&ch=2&p=367))
- K: An Englishman thinks he is moral when he is only uncomfortable. ([book=man-and-superman&ch=2&p=373](/read/?book=man-and-superman&ch=2&p=373))
- S: And a pretty kettle of fish they… (book=man-and-superman&ch=2&p=410)
- K: What is his religion? An excuse for hating me. What is his law? An excuse for hanging you. What is his morality? Gentility! An excuse for consuming without producing. What is his art? An excuse for gloating over pictures of slaughter. What are his politics? Either the worship of a despot because a despot can kill, or parliamentary cockfighting. ([book=man-and-superman&ch=2&p=416](/read/?book=man-and-superman&ch=2&p=416))
- S: I am giving you examples of the… (book=man-and-superman&ch=2&p=445)
- K: In that case, what is virtue but the Trade Unionism of the married? ([book=man-and-superman&ch=2&p=531](/read/?book=man-and-superman&ch=2&p=531))
- S: I have had my share of vanity;… (book=man-and-superman&ch=2&p=551)
- K: Were I not possessed with a purpose beyond my own I had better be a ploughman than a philosopher; for the ploughman lives as long as the philosopher, eats more, sleeps better, and rejoices in the wife of his bosom with less misgiving. ([book=man-and-superman&ch=2&p=634](/read/?book=man-and-superman&ch=2&p=634))
- K: The philosopher is Nature’s pilot. And there you have our difference: to be in Hell is to drift: to be in Heaven is to steer. ([book=man-and-superman&ch=2&p=638](/read/?book=man-and-superman&ch=2&p=638))
- K: Beware of the pursuit of the Superhuman: it leads to an indiscriminate contempt for the Human. ([book=man-and-superman&ch=2&p=657](/read/?book=man-and-superman&ch=2&p=657))
- S: This Don Juan was kind to women… (book=man-and-superman&ch=2&p=658)

**Saint Joan**: 0 kept of 4

- S: I want to hear no more of… (book=saint-joan&ch=1&p=39)
- S: I can turn thee into a king,… (book=saint-joan&ch=1&p=194)
- S: You will all be glad to see… (book=saint-joan&ch=4&p=131)
- S: Besides, I cannot bear to be hurt;… (book=saint-joan&ch=5&p=144)

**The Apple Cart**: 1 kept of 3

- K: If you all start quarrelling and scolding and bawling, which is just what he wants you to do, it will end in his having his own way as usual, because one man that has a mind and knows it can always beat ten men who haven’t and don’t. ([book=the-apple-cart&ch=0&p=202](/read/?book=the-apple-cart&ch=0&p=202))
- S: Mike would strengthen the Cabinet because he… (book=the-apple-cart&ch=0&p=532)
- P: God help England if she had no… (book=the-apple-cart&ch=2&p=136)

### George Borrow

**Lavengro**: 1 kept of 3

- S: But if you must commit suicide—and there… (book=lavengro&ch=22&p=18)
- K: There’s night and day, brother, both sweet things; sun, moon and stars, brother, all sweet things; there’s likewise the wind on the heath. Life is very sweet, brother; who would wish to die? ([book=lavengro&ch=24&p=59](/read/?book=lavengro&ch=24&p=59))
- S: There’s the wind on the heath, brother;… (book=lavengro&ch=24&p=65)

### George C. Marshall

**The Marshall Plan**: 2 kept of 6

- S: But to speak more seriously, I need… (book=the-marshall-plan&ch=0&p=2)
- S: For the past ten years conditions have… (book=the-marshall-plan&ch=0&p=3)
- S: The truth of the matter is that… (book=the-marshall-plan&ch=0&p=5)
- K: Our policy is directed not against any country or doctrine but against hunger, poverty, desperation, and chaos. Its purpose should be the revival of a working economy in the world so as to permit the emergence of political and social conditions in which free institutions can exist. ([book=the-marshall-plan&ch=0&p=7](/read/?book=the-marshall-plan&ch=0&p=7))
- K: An essential part of any successful action on the part of the United States is an understanding on the part of the people of America of the character of the problem and the remedies to be applied. Political passion and prejudice should have no part. ([book=the-marshall-plan&ch=0&p=10](/read/?book=the-marshall-plan&ch=0&p=10))
- S: It is virtually impossible at this distance… (book=the-marshall-plan&ch=0&p=12)

### George du Maurier

**Trilby**: 1 kept of 1

- K: Life ain’t all beer and skittles, and more’s the pity; but what’s the odds, so long as you’re happy? ([book=trilby&ch=0&p=121](/read/?book=trilby&ch=0&p=121))

### George Eliot

**Adam Bede**: 2 kept of 11

- S: Yes, the house must be inhabited, and… (book=adam-bede&ch=5&p=6)
- S: It was a still afternoon—the golden light… (book=adam-bede&ch=11&p=46)
- S: No: people who love downy peaches are… (book=adam-bede&ch=14&p=27)
- K: Thank God; human feeling is like the mighty rivers that bless the earth: it does not wait for beauty—it flows with resistless force and brings beauty with it. ([book=adam-bede&ch=16&p=19](/read/?book=adam-bede&ch=16&p=19))
- S: It’s but little good you’ll do a-watering… (book=adam-bede&ch=17&p=132)
- S: There’s folks as make bad butter and… (book=adam-bede&ch=19&p=98)
- S: Arthur wished it too; it was the… (book=adam-bede&ch=25&p=67)
- S: See if you’ll get a stranger to… (book=adam-bede&ch=31&p=55)
- S: Howiver, I’m not denyin’ the women are… (book=adam-bede&ch=52&p=72)
- K: There’s a sort of wrong that can never be made up for. ([book=adam-bede&ch=54&p=48](/read/?book=adam-bede&ch=54&p=48))
- S: Come in, Adam, and rest; it has… (book=adam-bede&ch=54&p=50)

**Daniel Deronda**: 2 kept of 3

- K: There’s no disappointment in memory, and one’s exaggerations are always on the good side. ([book=daniel-deronda&ch=34&p=168](/read/?book=daniel-deronda&ch=34&p=168))
- S: But you, with your supreme reasonableness, and… (book=daniel-deronda&ch=51&p=15)
- K: Well, my boy, the best augury of a man’s success in his profession is that he thinks it the finest in the world. ([book=daniel-deronda&ch=57&p=16](/read/?book=daniel-deronda&ch=57&p=16))

**Middlemarch**: 0 kept of 5

- S: It was like the voice of a… (book=middlemarch&ch=8&p=69)
- S: It was entirely from worldly vanity that… (book=middlemarch&ch=12&p=38)
- S: I suppose a woman is never in… (book=middlemarch&ch=13&p=70)
- S: That is a strong word, but not… (book=middlemarch&ch=41&p=62)
- S: Why, what can a man do when… (book=middlemarch&ch=42&p=53)

**The Mill on the Floss**: 3 kept of 11

- S: Better spend an extra hundred or two… (book=mill-on-the-floss&ch=2&p=48)
- S: This resolution lasted in great intensity for… (book=mill-on-the-floss&ch=4&p=59)
- S: She had not perceived—how could she until… (book=mill-on-the-floss&ch=31&p=74)
- K: Our life is determined for us; and it makes the mind very free when we give up wishing, and only think of bearing what is laid upon us, and doing what is given us to do. ([book=mill-on-the-floss&ch=32&p=44](/read/?book=mill-on-the-floss&ch=32&p=44))
- K: Ugly and deformed people have great need of unusual virtues, because they are likely to be extremely uncomfortable without them; but the theory that unusual virtues spring by a direct consequence out of personal disadvantages, as animals get thicker wool in severe climates, is perhaps a little overstrained. ([book=mill-on-the-floss&ch=34&p=55](/read/?book=mill-on-the-floss&ch=34&p=55))
- K: I’ve never any pity for conceited people, because I think they carry their comfort about with them. ([book=mill-on-the-floss&ch=35&p=16](/read/?book=mill-on-the-floss&ch=35&p=16))
- S: She and Stephen were in that stage… (book=mill-on-the-floss&ch=39&p=42)
- S: I thought he must have got so… (book=mill-on-the-floss&ch=40&p=21)
- S: But if Maggie had been that young… (book=mill-on-the-floss&ch=41&p=4)
- S: I should like to know what is… (book=mill-on-the-floss&ch=44&p=28)
- S: There is something strangely winning to most… (book=mill-on-the-floss&ch=44&p=68)

**Silas Marner**: 0 kept of 4

- S: He hated the thought of the past;… (book=silas-marner&ch=1&p=12)
- S: That big muscular frame of his held… (book=silas-marner&ch=2&p=41)
- S: Nothing is so good as it seems… (book=silas-marner&ch=17&p=29)
- S: But he met with no contradiction; and… (book=silas-marner&ch=21&p=15)

### George Gissing

**The Private Papers of Henry Ryecroft**: 2 kept of 2

- K: For the work of man’s mind there is one test, and one alone—the judgment of generations yet unborn. If you have written a great book, the world to come will know of it. ([book=the-private-papers-of-henry-ryecroft&ch=0&p=8](/read/?book=the-private-papers-of-henry-ryecroft&ch=0&p=8))
- K: Time is money—says the vulgarest saw known to any age or people. Turn it round about, and you get a precious truth—money is time. ([book=the-private-papers-of-henry-ryecroft&ch=100&p=0](/read/?book=the-private-papers-of-henry-ryecroft&ch=100&p=0))

### George H. W. Bush

**Inaugural Address**: 1 kept of 4

- S: I have just repeated word for word… (book=inaugural-address-1989&ch=0&p=2)
- S: I come before you and assume the… (book=inaugural-address-1989&ch=0&p=6)
- K: I do not mistrust the future; I do not fear what is ahead. For our problems are large, but our heart is larger. Our challenges are great, but our will is greater. And if our flaws are endless, God’s love is truly boundless. ([book=inaugural-address-1989&ch=0&p=26](/read/?book=inaugural-address-1989&ch=0&p=26))
- P: The new breeze blows, a page turns,… (book=inaugural-address-1989&ch=0&p=27)

**State of the Union Address**: 0 kept of 5

- S: I mean to speak tonight of big… (book=state-of-the-union-1992&ch=0&p=1)
- S: I remind you this evening that I… (book=state-of-the-union-1992&ch=0&p=15)
- S: We must have a short-term plan to… (book=state-of-the-union-1992&ch=0&p=20)
- S: Further, for the untold number of hard-working,… (book=state-of-the-union-1992&ch=1&p=1)
- S: And so we move on, together, a… (book=state-of-the-union-1992&ch=2&p=15)

### George MacDonald

**At the Back of the North Wind**: 0 kept of 1

- S: Diamond, however, had not been out so… (book=at-the-back-of-the-north-wind&ch=1&p=9)

**Phantastes**: 2 kept of 6

- S: Ah! that is always the way with… (book=phantastes&ch=0&p=18)
- S: In whatever way it may be accounted… (book=phantastes&ch=9&p=15)
- S: All that man sees has to do… (book=phantastes&ch=11&p=3)
- S: It may seem strange that one with… (book=phantastes&ch=17&p=9)
- K: I knew now, that it is by loving, and not by being loved, that one can come nearest the soul of another; yea, that, where two love, it is the loving of each other, and not the being beloved by each other, that originates and perfects and assures their blessedness. ([book=phantastes&ch=23&p=17](/read/?book=phantastes&ch=23&p=17))
- K: All true love will, one day, behold its own image in the eyes of the beloved, and be humbly glad. ([book=phantastes&ch=23&p=18](/read/?book=phantastes&ch=23&p=18))

**The Disciple**: 1 kept of 1

- K: My soul with truth clothe all about, / And I shall question free: / The man that feareth, Lord, to doubt, / In that fear doubteth thee. ([book=poetry-macdonald&ch=35&p=231](/read/?book=poetry-macdonald&ch=35&p=231))

**Willie’s Question**: 2 kept of 2

- K: We must do the thing we must / Before the thing we may; / We are unfit for any trust / Till we can and do obey. ([book=poetry-macdonald&ch=146&p=50](/read/?book=poetry-macdonald&ch=146&p=50))
- K: You are turning from his call / If you let that duty wait; / You would not think any duty small / If you yourself were great. ([book=poetry-macdonald&ch=146&p=75](/read/?book=poetry-macdonald&ch=146&p=75))

### George Meredith

**The Shaving of Shagpat**: 0 kept of 1

- S: Oolb heard them, and the sea foamed… (book=the-shaving-of-shagpat&ch=10&p=101)

### George W. Bush

**Address to a Joint Session of Congress**: 0 kept of 1

- S: Yet the cause of freedom rests on… (book=address-to-congress-2001-02&ch=2&p=10)

**Address to a Joint Session of Congress and the American People**: 3 kept of 4

- K: Our war on terror begins with al Qaeda, but it does not end there. It will not end until every terrorist group of global reach has been found, stopped and defeated. ([book=address-to-congress-2001-09&ch=0&p=22](/read/?book=address-to-congress-2001-09&ch=0&p=22))
- S: Americans are asking, why do they hate… (book=address-to-congress-2001-09&ch=0&p=23)
- K: Every nation, in every region, now has a decision to make. Either you are with us, or you are with the terrorists. ([book=address-to-congress-2001-09&ch=1&p=0](/read/?book=address-to-congress-2001-09&ch=1&p=0))
- K: Our nation—this generation—will lift a dark threat of violence from our people and our future. We will rally the world to this cause by our efforts, by our courage. We will not tire, we will not falter, and we will not fail. ([book=address-to-congress-2001-09&ch=1&p=21](/read/?book=address-to-congress-2001-09&ch=1&p=21))

**Address on the Loss of the Space Shuttle Columbia**: 0 kept of 1

- S: My fellow Americans, this day has brought… (book=columbia-address&ch=0&p=0)

**First Inaugural Address**: 6 kept of 9

- S: President Clinton, distinguished guests and my fellow… (book=inaugural-address-2001&ch=0&p=0)
- K: We have a place, all of us, in a long story—a story we continue, but whose end we will not see. ([book=inaugural-address-2001&ch=0&p=4](/read/?book=inaugural-address-2001&ch=0&p=4))
- K: The grandest of these ideals is an unfolding American promise that everyone belongs, that everyone deserves a chance, that no insignificant person was ever born. ([book=inaugural-address-2001&ch=0&p=6](/read/?book=inaugural-address-2001&ch=0&p=6))
- K: America has never been united by blood or birth or soil. ([book=inaugural-address-2001&ch=0&p=14](/read/?book=inaugural-address-2001&ch=0&p=14))
- S: Our national courage has been clear in… (book=inaugural-address-2001&ch=0&p=21)
- S: The enemies of liberty and our country… (book=inaugural-address-2001&ch=0&p=26)
- K: And all of us are diminished when any are hopeless. ([book=inaugural-address-2001&ch=0&p=30](/read/?book=inaugural-address-2001&ch=0&p=30))
- K: Yet compassion is the work of a nation, not just a government. ([book=inaugural-address-2001&ch=0&p=31](/read/?book=inaugural-address-2001&ch=0&p=31))
- K: America, at its best, is a place where personal responsibility is valued and expected. ([book=inaugural-address-2001&ch=0&p=35](/read/?book=inaugural-address-2001&ch=0&p=35))

**Second Inaugural Address**: 1 kept of 2

- S: And as hope kindles hope, millions more… (book=inaugural-address-2005&ch=0&p=20)
- K: And our country must abandon all the habits of racism, because we cannot carry the message of freedom and the baggage of bigotry at the same time. ([book=inaugural-address-2005&ch=0&p=26](/read/?book=inaugural-address-2005&ch=0&p=26))

**Remarks at the Islamic Center of Washington**: 0 kept of 3

- S: America counts millions of Muslims amongst our… (book=remarks-at-the-islamic-center&ch=0&p=5)
- S: Women who cover their heads in this… (book=remarks-at-the-islamic-center&ch=0&p=6)
- S: This is a great country. It’s a… (book=remarks-at-the-islamic-center&ch=0&p=9)

**Address to the Nation on the September 11 Attacks**: 0 kept of 3

- S: Good evening. Today, our fellow citizens, our… (book=september-11-address-to-the-nation&ch=0&p=0)
- S: The pictures of airplanes flying into buildings,… (book=september-11-address-to-the-nation&ch=0&p=1)
- S: The search is underway for those who… (book=september-11-address-to-the-nation&ch=0&p=8)

**State of the Union Address**: 3 kept of 45

- S: Thank you very much. Mr. Speaker, Vice… (book=state-of-the-union-2002&ch=0&p=0)
- S: We last met in an hour of… (book=state-of-the-union-2002&ch=0&p=1)
- S: The American flag flies again over our… (book=state-of-the-union-2002&ch=0&p=2)
- S: America and Afghanistan are now allies against… (book=state-of-the-union-2002&ch=0&p=3)
- S: The last time we met in this… (book=state-of-the-union-2002&ch=0&p=4)
- S: Our nation will continue to be steadfast… (book=state-of-the-union-2002&ch=0&p=12)
- S: Our military has put the terror training… (book=state-of-the-union-2002&ch=0&p=13)
- S: My hope is that all nations will… (book=state-of-the-union-2002&ch=0&p=15)
- S: But some governments will be timid in… (book=state-of-the-union-2002&ch=0&p=16)
- S: Iran aggressively pursues these weapons and exports… (book=state-of-the-union-2002&ch=0&p=18)
- S: States like these, and their terrorist allies,… (book=state-of-the-union-2002&ch=0&p=20)
- S: We will work closely with our coalition… (book=state-of-the-union-2002&ch=0&p=21)
- S: We’ll be deliberate, yet time is not… (book=state-of-the-union-2002&ch=0&p=22)
- S: Our war on terror is well begun,… (book=state-of-the-union-2002&ch=0&p=23)
- S: We can’t stop short. If we stop… (book=state-of-the-union-2002&ch=0&p=24)
- S: Our first priority must always be the… (book=state-of-the-union-2002&ch=0&p=25)
- S: My budget includes the largest increase in… (book=state-of-the-union-2002&ch=0&p=28)
- S: Americans who have lost their jobs need… (book=state-of-the-union-2002&ch=1&p=1)
- S: There is more to do. We need… (book=state-of-the-union-2002&ch=1&p=3)
- S: Good jobs also depend on reliable and… (book=state-of-the-union-2002&ch=1&p=4)
- S: Good jobs depend on expanded trade. Selling… (book=state-of-the-union-2002&ch=1&p=5)
- S: The way out of this recession, the… (book=state-of-the-union-2002&ch=1&p=7)
- S: Good jobs must be the aim of… (book=state-of-the-union-2002&ch=1&p=8)
- S: Retirement security also depends upon keeping the… (book=state-of-the-union-2002&ch=1&p=11)
- S: During these last few months, I’ve been… (book=state-of-the-union-2002&ch=1&p=13)
- S: The American people have responded magnificently, with… (book=state-of-the-union-2002&ch=1&p=14)
- S: And I hope you will join me—I… (book=state-of-the-union-2002&ch=1&p=15)
- S: One purpose of the USA Freedom Corps… (book=state-of-the-union-2002&ch=1&p=19)
- S: Our country also needs citizens working to… (book=state-of-the-union-2002&ch=1&p=20)
- S: And America needs citizens to extend the… (book=state-of-the-union-2002&ch=1&p=21)
- S: No nation owns these aspirations, and no… (book=state-of-the-union-2002&ch=1&p=25)
- S: America will take the side of brave… (book=state-of-the-union-2002&ch=1&p=26)
- K: Our enemies send other people’s children on missions of suicide and murder. They embrace tyranny and death as a cause and a creed. We stand for a different choice, made long ago, on the day of our founding. We affirm it again today. We choose freedom and the dignity of every life. ([book=state-of-the-union-2002&ch=1&p=30](/read/?book=state-of-the-union-2002&ch=1&p=30))
- S: Steadfast in our purpose, we now press… (book=state-of-the-union-2002&ch=1&p=31)
- K: Abroad, our nation is committed to an historic, long-term goal—we seek the end of tyranny in our world. Some dismiss that goal as misguided idealism. In reality, the future security of America depends on it. ([book=state-of-the-union-2006&ch=0&p=4](/read/?book=state-of-the-union-2006&ch=0&p=4))
- S: No one can deny the success of… (book=state-of-the-union-2006&ch=0&p=6)
- S: But they have miscalculated: We love our… (book=state-of-the-union-2006&ch=0&p=7)
- K: In a time of testing, we cannot find security by abandoning our commitments and retreating within our borders. If we were to leave these vicious attackers alone, they would not leave us alone. They would simply move the battlefield to our own shores. There is no peace in retreat. And there is no honor in retreat. ([book=state-of-the-union-2006&ch=0&p=8](/read/?book=state-of-the-union-2006&ch=0&p=8))
- S: But our enemies and our friends can… (book=state-of-the-union-2006&ch=0&p=8)
- S: Members of Congress, however we feel about… (book=state-of-the-union-2006&ch=0&p=15)
- S: The terrorist surveillance program has helped prevent… (book=state-of-the-union-2006&ch=1&p=6)
- S: Our own generation is in a long… (book=state-of-the-union-2006&ch=1&p=8)
- S: Keeping America competitive requires affordable energy. And… (book=state-of-the-union-2006&ch=2&p=1)
- S: As we look at these challenges, we… (book=state-of-the-union-2006&ch=2&p=14)
- S: These issues call for vigorous debate, and… (book=state-of-the-union-2008&ch=0&p=0)

### Gerald R. Ford

**State of the Union Address**: 2 kept of 2

- K: Government exists to create and preserve conditions in which people can translate their ideas into practical reality. In the best of times, much is lost in translation. But we try. ([book=state-of-the-union-1976&ch=0&p=7](/read/?book=state-of-the-union-1976&ch=0&p=7))
- K: There can be only one Commander in Chief. In these times crises cannot be managed and wars cannot be waged by committee, nor can peace be pursued solely by parliamentary debate. ([book=state-of-the-union-1977&ch=1&p=7](/read/?book=state-of-the-union-1977&ch=1&p=7))

### Geronimo

**Geronimo’s Story of His Life**: 0 kept of 2

- S: In the beginning the world was covered… (book=geronimos-story-of-his-life&ch=0&p=0)
- S: I am thankful that the President of… (book=geronimos-story-of-his-life&ch=35&p=0)

### Grover Cleveland

**First Inaugural Address**: 0 kept of 1

- S: The Constitution which prescribes his oath, my… (book=inaugural-address-1885&ch=0&p=9)

### H. G. Wells

**The Island of Doctor Moreau**: 1 kept of 6

- S: That these manlike creatures were in truth… (book=doctor-moreau&ch=14&p=0)
- S: Most striking, perhaps, in their general appearance… (book=doctor-moreau&ch=14&p=12)
- S: A strange persuasion came upon me, that,… (book=doctor-moreau&ch=15&p=108)
- S: So indurated was I at that time… (book=doctor-moreau&ch=16&p=3)
- S: I think now that he was the… (book=doctor-moreau&ch=20&p=41)
- K: There is—though I do not know how there is or why there is—a sense of infinite peace and protection in the glittering hosts of heaven. ([book=doctor-moreau&ch=21&p=17](/read/?book=doctor-moreau&ch=21&p=17))

**The Food of the Gods**: 1 kept of 37

- S: The Food of the Gods I call… (book=food-of-the-gods&ch=1&p=0)
- S: How many big wasps came out that… (book=food-of-the-gods&ch=7&p=13)
- S: And he must have books and pictures… (book=food-of-the-gods&ch=25&p=29)
- S: The children who had eaten grew, and… (book=food-of-the-gods&ch=29&p=3)
- S: Meanwhile, quietly, taking their time as children… (book=food-of-the-gods&ch=29&p=10)
- S: It was still no more than child’s… (book=food-of-the-gods&ch=29&p=13)
- S: The giant strength grew day by day—the… (book=food-of-the-gods&ch=29&p=13)
- S: Looking at it in a shortened perspective… (book=food-of-the-gods&ch=29&p=14)
- S: The fussy pointless revolutions of the old… (book=food-of-the-gods&ch=29&p=18)
- S: To tell therefore of the manner of… (book=food-of-the-gods&ch=29&p=19)
- S: Change played in its new fashion with… (book=food-of-the-gods&ch=41&p=0)
- S: So one morning about dawn the young… (book=food-of-the-gods&ch=43&p=4)
- S: Can’t we find out something the little… (book=food-of-the-gods&ch=43&p=22)
- S: That had been in the boyhood of… (book=food-of-the-gods&ch=44&p=0)
- S: That hatred had become the central force… (book=food-of-the-gods&ch=44&p=2)
- S: Now it may seem a strange thing,… (book=food-of-the-gods&ch=46&p=2)
- S: Until she met young Redwood she had… (book=food-of-the-gods&ch=46&p=2)
- S: We must needs put our imaginations to… (book=food-of-the-gods&ch=46&p=8)
- S: She turned upon him with a start,… (book=food-of-the-gods&ch=46&p=10)
- S: They stood regarding one another—she incredulously amazed,… (book=food-of-the-gods&ch=46&p=11)
- S: I am the son of the man… (book=food-of-the-gods&ch=46&p=15)
- S: Why have they kept it from me,… (book=food-of-the-gods&ch=46&p=32)
- S: And very slowly it became clear to… (book=food-of-the-gods&ch=47&p=2)
- S: My father believes—and I also believe—that a… (book=food-of-the-gods&ch=47&p=4)
- S: These two met altogether fourteen times before… (book=food-of-the-gods&ch=48&p=0)
- S: They ceased to be beings of flesh… (book=food-of-the-gods&ch=48&p=7)
- K, cut: Even for mean and little souls, love is the revelation of splendours. ([book=food-of-the-gods&ch=48&p=8](/read/?book=food-of-the-gods&ch=48&p=8))
- S: He said it would be better for… (book=food-of-the-gods&ch=49&p=21)
- S: What business is it of these little… (book=food-of-the-gods&ch=49&p=26)
- S: That their laws should fetter us! That… (book=food-of-the-gods&ch=49&p=30)
- S: What place is there for us among… (book=food-of-the-gods&ch=49&p=50)
- S: All unaware of the trend of events,… (book=food-of-the-gods&ch=51&p=0)
- S: What was he seeking? He wanted something… (book=food-of-the-gods&ch=53&p=0)
- S: What can you hope to do now?… (book=food-of-the-gods&ch=57&p=56)
- S: Great and little cannot understand one another.… (book=food-of-the-gods&ch=61&p=65)
- S: Through us and through the little folk… (book=food-of-the-gods&ch=61&p=81)
- S: For one instant he shone, looking up… (book=food-of-the-gods&ch=61&p=84)

**In the Days of the Comet**: 1 kept of 8

- S: This is the story that happy, active-looking… (book=in-the-days-of-the-comet&ch=0&p=20)
- S: I have set myself to write the… (book=in-the-days-of-the-comet&ch=1&p=0)
- S: It is a fact that Parload had… (book=in-the-days-of-the-comet&ch=1&p=22)
- S: You must understand—and every year it becomes… (book=in-the-days-of-the-comet&ch=2&p=16)
- K: The reality of beauty yields itself to no words. I wish that I had the sister art and could draw in my margin something that escapes description. ([book=in-the-days-of-the-comet&ch=2&p=22](/read/?book=in-the-days-of-the-comet&ch=2&p=22))
- S: Now you must understand that the world… (book=in-the-days-of-the-comet&ch=2&p=26)
- S: We saw everything simple, as young men… (book=in-the-days-of-the-comet&ch=3&p=32)
- S: You will consider those notions of my… (book=in-the-days-of-the-comet&ch=3&p=40)

**The Invisible Man**: 0 kept of 1

- S: I was invisible, and I was only… (book=invisible-man&ch=19&p=70)

**The Time Machine**: 0 kept of 5

- S: Are you sure we can move freely… (book=the-time-machine&ch=0&p=24)
- S: We are always getting away from the… (book=the-time-machine&ch=0&p=30)
- S: That shall travel indifferently in any direction… (book=the-time-machine&ch=0&p=41)
- S: But I was too restless to watch… (book=the-time-machine&ch=4&p=27)
- S: In a moment I knew what had… (book=the-time-machine&ch=8&p=21)

**The World Set Free**: 0 kept of 1

- S: He was possessed of one clear persuasion,… (book=the-world-set-free&ch=26&p=7)

**The War of the Worlds**: 0 kept of 4

- S: Yet across the gulf of space, minds… (book=war-of-the-worlds&ch=0&p=2)
- S: Are we such apostles of mercy as… (book=war-of-the-worlds&ch=0&p=11)
- S: I remember I felt an extraordinary persuasion… (book=war-of-the-worlds&ch=4&p=28)
- S: By the toll of a billion deaths… (book=war-of-the-worlds&ch=24&p=33)

### H. P. Lovecraft

**Celephaïs**: 1 kept of 1

- K: There are not many persons who know what wonders are opened to them in the stories and visions of their youth; for when as children we listen and dream, we think but half-formed thoughts, and when as men we try to remember, we are dulled and prosaic with the poison of life. ([book=celephais&ch=0&p=4](/read/?book=celephais&ch=0&p=4))

**Dagon**: 0 kept of 2

- S: I am writing this under an appreciable… (book=dagon&ch=0&p=0)
- S: The end is near. I hear a… (book=dagon&ch=0&p=36)

**Ex Oblivione**: 1 kept of 1

- K: I knew not which to believe, yet longed more and more to cross forever into the unknown land; for doubt and secrecy are the lure of lures, and no new horror can be more terrible than the daily torture of the commonplace. ([book=ex-oblivione&ch=0&p=9](/read/?book=ex-oblivione&ch=0&p=9))

**Hypnos**: 0 kept of 4

- S: Among the agonies of these after days… (book=hypnos&ch=0&p=12)
- S: There was a night when winds from… (book=hypnos&ch=0&p=19)
- S: That was the end of our voluntary… (book=hypnos&ch=0&p=24)
- S: They say that that haunting memory-face is… (book=hypnos&ch=0&p=43)

**Nyarlathotep**: 0 kept of 1

- S: I screamed aloud that I was not… (book=nyarlathotep&ch=0&p=11)

**The Call of Cthulhu**: 1 kept of 10

- K: The most merciful thing in the world, I think, is the inability of the human mind to correlate all its contents. ([book=the-call-of-cthulhu-lovecraft&ch=0&p=2](/read/?book=the-call-of-cthulhu-lovecraft&ch=0&p=2))
- S: When Professor Angell became convinced that the… (book=the-call-of-cthulhu-lovecraft&ch=0&p=28)
- S: It was from the artists and poets… (book=the-call-of-cthulhu-lovecraft&ch=0&p=39)
- S: No recognized school of sculpture had animated… (book=the-call-of-cthulhu-lovecraft&ch=0&p=56)
- S: They worshiped, so they said, the Great… (book=the-call-of-cthulhu-lovecraft&ch=0&p=93)
- S: These Great Old Ones, Castro continued, were… (book=the-call-of-cthulhu-lovecraft&ch=0&p=101)
- S: The dream-narratives and cuttings collected by the… (book=the-call-of-cthulhu-lovecraft&ch=0&p=116)
- S: They had come from the stars, and… (book=the-call-of-cthulhu-lovecraft&ch=0&p=159)
- S: Everyone listened, and everyone was listening still… (book=the-call-of-cthulhu-lovecraft&ch=0&p=182)
- S: The Thing of the idols, the green,… (book=the-call-of-cthulhu-lovecraft&ch=0&p=184)

**The Colour Out of Space**: 0 kept of 4

- S: West of Arkham the hills rise wild,… (book=the-colour-out-of-space&ch=0&p=0)
- S: It is not because of anything that… (book=the-colour-out-of-space&ch=0&p=2)
- S: Even the dry tips of the lingering… (book=the-colour-out-of-space&ch=0&p=142)
- S: It was just a colour out of… (book=the-colour-out-of-space&ch=0&p=177)

**The Tomb**: 0 kept of 1

- S: In relating the circumstances which have led… (book=the-tomb&ch=0&p=2)

### H. Rider Haggard

**Allan Quatermain**: 0 kept of 1

- P: It is a depressing conclusion, but in… (book=allan-quatermain&ch=0&p=21)

**Cleopatra**: 0 kept of 1

- S: Alas! and alas! it was true—the shaft… (book=cleopatra&ch=30&p=71)

**She**: 1 kept of 2

- K: Yea, all things live forever, though at times they sleep and are forgotten. ([book=she&ch=8&p=27](/read/?book=she&ch=8&p=27))
- S: I say to torment, for, alas! thinking… (book=she&ch=9&p=35)

### Harriet Beecher Stowe

**Uncle Tom’s Cabin**: 3 kept of 9

- S: There was something so piquant and original… (book=uncle-toms-cabin&ch=0&p=58)
- K: Any mind that is capable of a real sorrow is capable of good. ([book=uncle-toms-cabin&ch=27&p=48](/read/?book=uncle-toms-cabin&ch=27&p=48))
- K: The number of those men who know how to use wholly irresponsible power humanely and generously is small. Everybody knows this, and the slave knows it best of all; so that he feels that there are ten chances of his finding an abusive and tyrannical master, to one of his finding a considerate and kind one. ([book=uncle-toms-cabin&ch=28&p=3](/read/?book=uncle-toms-cabin&ch=28&p=3))
- S: Legree had had the slumbering moral elements… (book=uncle-toms-cabin&ch=38&p=24)
- S: The author hopes she has done justice… (book=uncle-toms-cabin&ch=44&p=21)
- S: And does not the slave system, by… (book=uncle-toms-cabin&ch=44&p=26)
- K: Are the honorable, the just, the high-minded and compassionate, the majority anywhere in this world? ([book=uncle-toms-cabin&ch=44&p=27](/read/?book=uncle-toms-cabin&ch=44&p=27))
- G (book=uncle-toms-cabin&ch=44&p=48)
- S: A day of grace is yet held… (book=uncle-toms-cabin&ch=44&p=74)

### Harry S. Truman

**The Truman Doctrine**: 2 kept of 2

- K: At the present moment in world history nearly every nation must choose between alternative ways of life. The choice is too often not a free one. ([book=truman-doctrine&ch=0&p=32](/read/?book=truman-doctrine&ch=0&p=32))
- K: I believe that it must be the policy of the United States to support free peoples who are resisting attempted subjugation by armed minorities or by outside pressures. ([book=truman-doctrine&ch=0&p=35](/read/?book=truman-doctrine&ch=0&p=35))

### Helen Keller

**The Story of My Life**: 2 kept of 8

- S: The most important day I remember in… (book=the-story-of-my-life&ch=3&p=0)
- S: I had now the key to all… (book=the-story-of-my-life&ch=5&p=0)
- K: It seemed to me that there could be nothing more beautiful than the sun, whose warmth makes all things grow. ([book=the-story-of-my-life&ch=5&p=10](/read/?book=the-story-of-my-life&ch=5&p=10))
- S: I thought it strange that my teacher… (book=the-story-of-my-life&ch=5&p=10)
- S: In a flash I knew that the… (book=the-story-of-my-life&ch=5&p=12)
- K: The beautiful truth burst upon my mind—I felt that there were invisible lines stretched between my spirit and the spirits of others. ([book=the-story-of-my-life&ch=5&p=16](/read/?book=the-story-of-my-life&ch=5&p=16))
- S: Love like Ruth’s, love which can rise… (book=the-story-of-my-life&ch=20&p=40)
- S: There are moments when I feel that… (book=the-story-of-my-life&ch=20&p=46)

### Henrik Ibsen

**A Doll’s House**: 0 kept of 2

- S: Look here, Doctor Rank—you know you want… (book=dolls-house&ch=0&p=258)
- S: Certainly. However wretched I may feel, I… (book=dolls-house&ch=0&p=259)

### Henry Adams

**Democracy**: 1 kept of 2

- K: Who, then, is right? How can we all be right? Half of our wise men declare that the world is going straight to perdition; the other half that it is fast becoming perfect. Both cannot be right. ([book=democracy&ch=3&p=44](/read/?book=democracy&ch=3&p=44))
- S: She regarded men as creatures made for… (book=democracy&ch=10&p=23)

**The Education of Henry Adams**: 27 kept of 101

- S: Whatever was peculiar about him was education,… (book=the-education-of-henry-adams&ch=0&p=21)
- K: Politics, as a practice, whatever its professions, had always been the systematic organization of hatreds, and Massachusetts politics had been as harsh as the climate. ([book=the-education-of-henry-adams&ch=0&p=25](/read/?book=the-education-of-henry-adams&ch=0&p=25))
- S: Winter and summer, town and country, law… (book=the-education-of-henry-adams&ch=0&p=38)
- S: Thus already, at ten years old, the… (book=the-education-of-henry-adams&ch=0&p=107)
- S: To his son Henry, the quality that… (book=the-education-of-henry-adams&ch=1&p=20)
- S: Charles Francis Adams’s memory was hardly above… (book=the-education-of-henry-adams&ch=1&p=23)
- S: No doubt, too, that even his restless-minded,… (book=the-education-of-henry-adams&ch=1&p=30)
- K: Average human nature is very coarse, and its ideals must necessarily be average. The world never loved perfect poise. What the world does love is commonly absence of poise, for it has to be amused. ([book=the-education-of-henry-adams&ch=1&p=30](/read/?book=the-education-of-henry-adams&ch=1&p=30))
- S: The only fault of such a model… (book=the-education-of-henry-adams&ch=1&p=42)
- S: His aunt drily remarked that, at this… (book=the-education-of-henry-adams&ch=2&p=23)
- S: Clay and Webster and Calhoun were there… (book=the-education-of-henry-adams&ch=2&p=29)
- S: He enjoyed the glory of telling Sumner… (book=the-education-of-henry-adams&ch=2&p=58)
- S: The calculation was clouded by the undetermined… (book=the-education-of-henry-adams&ch=2&p=69)
- S: Four years of Harvard College, if successful,… (book=the-education-of-henry-adams&ch=3&p=6)
- K: The chief wonder of education is that it does not ruin everybody concerned in it, teachers and taught. ([book=the-education-of-henry-adams&ch=3&p=7](/read/?book=the-education-of-henry-adams&ch=3&p=7))
- S: Possibly the fault was his, but one… (book=the-education-of-henry-adams&ch=3&p=11)
- S: So Henry Adams, well aware that he… (book=the-education-of-henry-adams&ch=3&p=69)
- S: Self-possession was the strongest part of Harvard… (book=the-education-of-henry-adams&ch=3&p=87)
- K: All State education is a sort of dynamo machine for polarizing the popular mind; for turning and holding its lines of force in the direction supposed to be most effective for State purposes. ([book=the-education-of-henry-adams&ch=4&p=47](/read/?book=the-education-of-henry-adams&ch=4&p=47))
- P: Women have, commonly, a very positive moral… (book=the-education-of-henry-adams&ch=5&p=19)
- S: All experience is an arch, to build… (book=the-education-of-henry-adams&ch=5&p=32)
- P: No sandblast of science had yet skinned… (book=the-education-of-henry-adams&ch=5&p=44)
- K: Rome was the worst spot on earth to teach nineteenth-century youth what to do with a twentieth-century world. ([book=the-education-of-henry-adams&ch=5&p=45](/read/?book=the-education-of-henry-adams&ch=5&p=45))
- K: Boys never see a conclusion; only on the edge of the grave can man conclude anything; but the first impulse given to the boy is apt to lead or drive him for the rest of his life into conclusion after conclusion that he never dreamed of reaching. ([book=the-education-of-henry-adams&ch=5&p=48](/read/?book=the-education-of-henry-adams&ch=5&p=48))
- S: Although the Senate is much given to… (book=the-education-of-henry-adams&ch=6&p=27)
- S: The two men would have disliked each… (book=the-education-of-henry-adams&ch=6&p=28)
- S: From the first slight meeting in February… (book=the-education-of-henry-adams&ch=6&p=46)
- S: He was thunderstruck to learn that Senator… (book=the-education-of-henry-adams&ch=6&p=55)
- S: Many a shock was Henry Adams to… (book=the-education-of-henry-adams&ch=6&p=56)
- S: History told of little else; and not… (book=the-education-of-henry-adams&ch=6&p=59)
- S: That Stirling as well as Milnes should… (book=the-education-of-henry-adams&ch=8&p=73)
- S: The idea that one has actually met… (book=the-education-of-henry-adams&ch=8&p=73)
- S: The quality of genius was an education… (book=the-education-of-henry-adams&ch=8&p=76)
- S: Keenly mortified by the dullness of his… (book=the-education-of-henry-adams&ch=8&p=81)
- S: All the world had been at cross-purposes,… (book=the-education-of-henry-adams&ch=9&p=98)
- S: Knowledge of human nature is the beginning… (book=the-education-of-henry-adams&ch=11&p=0)
- S: Often this eccentricity bore all the marks… (book=the-education-of-henry-adams&ch=11&p=8)
- K: These questions of taste, of feeling, of inheritance, need no settlement. Everyone carries his own inch-rule of taste, and amuses himself by applying it, triumphantly, wherever he travels. ([book=the-education-of-henry-adams&ch=11&p=9](/read/?book=the-education-of-henry-adams&ch=11&p=9))
- K: Close relation in a place like London is a personal mystery as profound as chemical affinity. Thousands pass, and one separates himself from the mass to attach himself to another, and so make, little by little, a group. ([book=the-education-of-henry-adams&ch=12&p=54](/read/?book=the-education-of-henry-adams&ch=12&p=54))
- S: Macaulay was the English historian. Adams had… (book=the-education-of-henry-adams&ch=13&p=72)
- S: Unity and Uniformity were the whole motive… (book=the-education-of-henry-adams&ch=14&p=10)
- S: Objections fatal to one mind are futile… (book=the-education-of-henry-adams&ch=14&p=20)
- S: He was a banker, and towards bankers… (book=the-education-of-henry-adams&ch=15&p=58)
- K: Chaos often breeds life, when order breeds habit. The Civil War had bred life. ([book=the-education-of-henry-adams&ch=15&p=68](/read/?book=the-education-of-henry-adams&ch=15&p=68))
- S: In doubt, the quickest way to clear… (book=the-education-of-henry-adams&ch=15&p=71)
- S: Like all strong-willed and self-asserting men, Mr.… (book=the-education-of-henry-adams&ch=15&p=74)
- K: The difference is slight, to the influence of an author, whether he is read by five hundred readers, or by five hundred thousand; if he can select the five hundred, he reaches the five hundred thousand. ([book=the-education-of-henry-adams&ch=16&p=24](/read/?book=the-education-of-henry-adams&ch=16&p=24))
- S: No European spring had shown him the… (book=the-education-of-henry-adams&ch=17&p=2)
- K: Material furnished by a government seldom satisfies critics or historians, for it lies always under suspicion. ([book=the-education-of-henry-adams&ch=17&p=17](/read/?book=the-education-of-henry-adams&ch=17&p=17))
- K: Society is immoral and immortal; it can afford to commit any kind of folly, and indulge in any sort of vice; it cannot be killed, and the fragments that survive can always laugh at the dead; but a young man has only one chance, and brief time to seize it. ([book=the-education-of-henry-adams&ch=17&p=29](/read/?book=the-education-of-henry-adams&ch=17&p=29))
- S: Society hesitated, wavered, oscillated between harshness and… (book=the-education-of-henry-adams&ch=17&p=66)
- S: Why should he be dragged from a… (book=the-education-of-henry-adams&ch=18&p=74)
- K: That the American, by temperament, worked to excess, was true; work and whiskey were his stimulants; work was a form of vice; but he never cared much for money or power after he earned them. ([book=the-education-of-henry-adams&ch=18&p=78](/read/?book=the-education-of-henry-adams&ch=18&p=78))
- K: A parent gives life, but as parent, gives no more. A murderer takes life, but his deed stops there. A teacher affects eternity; he can never tell where his influence stops. ([book=the-education-of-henry-adams&ch=19&p=8](/read/?book=the-education-of-henry-adams&ch=19&p=8))
- K: One friend in a lifetime is much; two are many; three are hardly possible. Friendship needs a certain parallelism of life, a community of thought, a rivalry of aim. ([book=the-education-of-henry-adams&ch=19&p=75](/read/?book=the-education-of-henry-adams&ch=19&p=75))
- S: As a companion, King’s charm was great,… (book=the-education-of-henry-adams&ch=19&p=77)
- S: Whatever prize he wanted lay ready for… (book=the-education-of-henry-adams&ch=19&p=80)
- S: So little egoistic he was that none… (book=the-education-of-henry-adams&ch=19&p=81)
- K: What one knows is, in youth, of little moment; they know enough who know how to learn. ([book=the-education-of-henry-adams&ch=20&p=2](/read/?book=the-education-of-henry-adams&ch=20&p=2))
- S: Such an intimate, promoted to power, was… (book=the-education-of-henry-adams&ch=20&p=46)
- S: Probably, since human society began, it had… (book=the-education-of-henry-adams&ch=20&p=77)
- S: Nothing new was to be done or… (book=the-education-of-henry-adams&ch=20&p=87)
- S: He had seen enough of the world… (book=the-education-of-henry-adams&ch=20&p=89)
- K, cut: Nothing is easier, if a man wants it, than rest, profound as the grave. ([book=the-education-of-henry-adams&ch=21&p=1](/read/?book=the-education-of-henry-adams&ch=21&p=1))
- S: From early childhood his moral principles had… (book=the-education-of-henry-adams&ch=21&p=25)
- S: Some millions of other people felt the… (book=the-education-of-henry-adams&ch=21&p=58)
- S: Chicago asked in 1893 for the first… (book=the-education-of-henry-adams&ch=21&p=66)
- S: He had hugged his antiquated dislike of… (book=the-education-of-henry-adams&ch=21&p=71)
- S: The woman who is known only through… (book=the-education-of-henry-adams&ch=22&p=43)
- S: To this, also, the young may be… (book=the-education-of-henry-adams&ch=22&p=65)
- S: The American mind—the Bostonian as well as… (book=the-education-of-henry-adams&ch=23&p=48)
- S: Rigidly denying himself the amusement of philosophy,… (book=the-education-of-henry-adams&ch=23&p=92)
- K: Nothing in education is so astonishing as the amount of ignorance it accumulates in the form of inert facts. ([book=the-education-of-henry-adams&ch=24&p=4](/read/?book=the-education-of-henry-adams&ch=24&p=4))
- S: To him, the dynamo itself was but… (book=the-education-of-henry-adams&ch=24&p=8)
- S: Langley seemed prepared for anything, even for… (book=the-education-of-henry-adams&ch=24&p=17)
- S: The force of the Virgin was still… (book=the-education-of-henry-adams&ch=24&p=27)
- S: She was goddess because of her force;… (book=the-education-of-henry-adams&ch=24&p=30)
- K: The true American knew something of the facts, but nothing of the feelings; he read the letter, but he never felt the law. ([book=the-education-of-henry-adams&ch=24&p=34](/read/?book=the-education-of-henry-adams&ch=24&p=34))
- K: All the steam in the world could not, like the Virgin, build Chartres. ([book=the-education-of-henry-adams&ch=24&p=52](/read/?book=the-education-of-henry-adams&ch=24&p=52))
- K: In every hundred men, a certain number obstruct by instinct, and try to invent reasons to explain it afterwards. ([book=the-education-of-henry-adams&ch=25&p=15](/read/?book=the-education-of-henry-adams&ch=25&p=15))
- S: All three friends knew that they were… (book=the-education-of-henry-adams&ch=25&p=27)
- S: He too had played with anarchy; though… (book=the-education-of-henry-adams&ch=26&p=14)
- S: For years Adams had taught American youth… (book=the-education-of-henry-adams&ch=26&p=17)
- S: Power when wielded by abnormal energy is… (book=the-education-of-henry-adams&ch=27&p=5)
- K: Modern politics is, at bottom, a struggle not of men but of forces. ([book=the-education-of-henry-adams&ch=27&p=31](/read/?book=the-education-of-henry-adams&ch=27&p=31))
- S: This education startled even a man who… (book=the-education-of-henry-adams&ch=28&p=19)
- S: In practice the student escapes this dilemma… (book=the-education-of-henry-adams&ch=28&p=20)
- K: Nihilism had no bottom. For thousands of years every philosopher had stood on the shore of this sunless sea, diving for pearls and never finding them. ([book=the-education-of-henry-adams&ch=28&p=25](/read/?book=the-education-of-henry-adams&ch=28&p=25))
- S: Science itself had been crowded so close… (book=the-education-of-henry-adams&ch=28&p=31)
- S: Of all studies, the one he would… (book=the-education-of-henry-adams&ch=28&p=35)
- S: With the help of these two points… (book=the-education-of-henry-adams&ch=28&p=51)
- S: This seemed simple as running water; but… (book=the-education-of-henry-adams&ch=29&p=33)
- S: Socialism, communism, collectivism, philosophical anarchism, which promised… (book=the-education-of-henry-adams&ch=29&p=63)
- S: The Church had known more about women… (book=the-education-of-henry-adams&ch=29&p=64)
- K: No honest historian can take part with—or against—the forces he has to study. To him even the extinction of the human race should be merely a fact to be grouped with other vital statistics. ([book=the-education-of-henry-adams&ch=29&p=67](/read/?book=the-education-of-henry-adams&ch=29&p=67))
- K: In plain words, Chaos was the law of nature; Order was the dream of man. ([book=the-education-of-henry-adams&ch=30&p=10](/read/?book=the-education-of-henry-adams&ch=30&p=10))
- K: No one means all he says, and yet very few say all they mean, for words are slippery and thought is viscous; but since Bacon and Newton, English thought had gone on impatiently protesting that no one must try to know the unknowable at the same time that everyone went on thinking about it. ([book=the-education-of-henry-adams&ch=30&p=11](/read/?book=the-education-of-henry-adams&ch=30&p=11))
- S: At last their universe had been wrecked… (book=the-education-of-henry-adams&ch=30&p=21)
- S: Whether the attractive energy has been called… (book=the-education-of-henry-adams&ch=32&p=73)
- S: This mental inertia of science lasted through… (book=the-education-of-henry-adams&ch=33&p=29)
- K: Even in America, the Indian Summer of life should be a little sunny and a little sad, like the season, and infinite in wealth and depth of tone—but never hustled. ([book=the-education-of-henry-adams&ch=34&p=17](/read/?book=the-education-of-henry-adams&ch=34&p=17))

### Henry David Thoreau

**A Week on the Concord and Merrimack Rivers**: 9 kept of 19

- K: To some extent, mythology is only the most ancient history and biography. So far from being false or fabulous in the common sense, it contains only enduring and essential truth, the I and you, the here and there, the now and then, being omitted. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=90](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=90))
- S: The hidden significance of these fables which… (book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=94)
- S: In the mythus a superhuman intelligence uses… (book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=95)
- S: As we passed under the last bridge… (book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=109)
- S: I trust that some may be as… (book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=130)
- S: It is remarkable that, notwithstanding the universal… (book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=155)
- K: The church is a sort of hospital for men’s souls, and as full of quackery as the hospital for their bodies. Those who are taken into it live like pensioners in their Retreat or Sailor’s Sung Harbor, where you may see a row of religious cripples sitting outside in sunny weather. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=172](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=172))
- K: Homeliness is almost as great a merit in a book as in a house, if the reader would abide there. It is next to beauty, and a very high art. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=345](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=2&p=345))
- K: It is the slowest pulsation which is the most vital. The hero then will know how to wait, as well as to make haste. All good abides with him who waiteth wisely; we shall sooner overtake the dawn by remaining here than by hurrying over the hills of the west. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=3&p=70](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=3&p=70))
- S: The reader is nowhere raised into and… (book=a-week-on-the-concord-and-merrimack-rivers&ch=3&p=117)
- S: It would be worthy of the age… (book=a-week-on-the-concord-and-merrimack-rivers&ch=3&p=159)
- S: It would be worth the while to… (book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=7)
- K: My life is like a stroll upon the beach, / As near the ocean’s edge as I can go, / My tardy steps its waves sometimes o’erreach, / Sometimes I stay to let them overflow. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=30](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=30))
- K: What is commonly called Friendship even is only a little more honor among rogues. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=169](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=169))
- K: The violence of love is as much to be dreaded as that of hate. When it is durable it is serene and equable. Even its famous pains begin only with the ebb of love, for few are indeed lovers, though all would fain be. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=200](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=200))
- K: There is no rule more invariable than that we are paid for our suspicions by finding what we suspected. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=220](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=5&p=220))
- K: Truth never turns to rebuke falsehood; her own straightforwardness is the severest correction. ([book=a-week-on-the-concord-and-merrimack-rivers&ch=6&p=57](/read/?book=a-week-on-the-concord-and-merrimack-rivers&ch=6&p=57))
- S: As if our birth had at first… (book=a-week-on-the-concord-and-merrimack-rivers&ch=7&p=99)
- S: But now I see I was not… (book=a-week-on-the-concord-and-merrimack-rivers&ch=7&p=282)

**On the Duty of Civil Disobedience**: 11 kept of 27

- K: But, to speak practically and as a citizen, unlike those who call themselves no-government men, I ask for, not at once no government, but at once a better government. Let every man make known what kind of government would command his respect, and that will be one step toward obtaining it. ([book=civil-disobedience&ch=0&p=8](/read/?book=civil-disobedience&ch=0&p=8))
- K: Must the citizen ever for a moment, or in the least degree, resign his conscience to the legislator? Why has every man a conscience, then? ([book=civil-disobedience&ch=0&p=10](/read/?book=civil-disobedience&ch=0&p=10))
- K: The mass of men serve the State thus, not as men mainly, but as machines, with their bodies. ([book=civil-disobedience&ch=0&p=15](/read/?book=civil-disobedience&ch=0&p=15))
- S: Only his vote can hasten the abolition… (book=civil-disobedience&ch=0&p=37)
- S: Oh for a man who is a… (book=civil-disobedience&ch=0&p=40)
- K: Action from principle—the perception and the performance of right—changes things and relations; it is essentially revolutionary, and does not consist wholly with anything which was. ([book=civil-disobedience&ch=0&p=49](/read/?book=civil-disobedience&ch=0&p=49))
- S: Why does it not encourage its citizens… (book=civil-disobedience&ch=0&p=51)
- S: One would think that a deliberate and… (book=civil-disobedience&ch=0&p=52)
- K: If the injustice has a spring, or a pulley, or a rope, or a crank, exclusively for itself, then perhaps you may consider whether the remedy will not be worse than the evil; but if it is of such a nature that it requires you to be the agent of injustice to another, then, I say, break the law. ([book=civil-disobedience&ch=0&p=54](/read/?book=civil-disobedience&ch=0&p=54))
- K: Let your life be a counter friction to stop the machine. ([book=civil-disobedience&ch=0&p=55](/read/?book=civil-disobedience&ch=0&p=55))
- K: For it matters not how small the beginning may seem to be: what is once well done is done forever. ([book=civil-disobedience&ch=0&p=63](/read/?book=civil-disobedience&ch=0&p=63))
- K: Under a government which imprisons any unjustly, the true place for a just man is also a prison. ([book=civil-disobedience&ch=0&p=66](/read/?book=civil-disobedience&ch=0&p=66))
- S: But the rich man—not to make any… (book=civil-disobedience&ch=0&p=73)
- K: Thus the state never intentionally confronts a man’s sense, intellectual or moral, but only his body, his senses. It is not armed with superior wit or honesty, but with superior physical strength. ([book=civil-disobedience&ch=0&p=89](/read/?book=civil-disobedience&ch=0&p=89))
- K: If a plant cannot live according to its nature, it dies; and so a man. ([book=civil-disobedience&ch=0&p=91](/read/?book=civil-disobedience&ch=0&p=91))
- S: I simply wish to refuse allegiance to… (book=civil-disobedience&ch=0&p=109)
- S: In fact, I quietly declare war with… (book=civil-disobedience&ch=0&p=110)
- S: If others pay the tax which is… (book=civil-disobedience&ch=0&p=111)
- S: Let him see that he does only… (book=civil-disobedience&ch=0&p=112)
- S: If a man is thought-free, fancy-free, imagination-free,… (book=civil-disobedience&ch=0&p=124)
- S: They are wont to forget that the… (book=civil-disobedience&ch=0&p=126)
- S: Our legislators have not yet learned the… (book=civil-disobedience&ch=0&p=134)
- S: For eighteen hundred years, though perchance I… (book=civil-disobedience&ch=0&p=135)
- S: The authority of government, even such as… (book=civil-disobedience&ch=0&p=136)
- P: Is a democracy, such as we know… (book=civil-disobedience&ch=0&p=137)
- K: There will never be a really free and enlightened State, until the State comes to recognize the individual as a higher and independent power, from which all its own power and authority are derived, and treats him accordingly. ([book=civil-disobedience&ch=0&p=138](/read/?book=civil-disobedience&ch=0&p=138))
- S: A State which bore this kind of… (book=civil-disobedience&ch=0&p=140)

**Life Without Principle**: 8 kept of 17

- S: Since you are my readers, and I… (book=essays-thoreau&ch=22&p=6)
- K: If a man walk in the woods for love of them half of each day, he is in danger of being regarded as a loafer; but if he spends his whole day as a speculator, shearing off those woods and making earth bald before her time, he is esteemed an industrious and enterprising citizen. ([book=essays-thoreau&ch=22&p=13](/read/?book=essays-thoreau&ch=22&p=13))
- S: When I observe that there are different… (book=essays-thoreau&ch=22&p=21)
- K: An efficient and valuable man does what he can, whether the community pay him for it or not. ([book=essays-thoreau&ch=22&p=26](/read/?book=essays-thoreau&ch=22&p=26))
- S: In the Catholic Church, especially, they go… (book=essays-thoreau&ch=22&p=31)
- S: The rush to California, for instance, and… (book=essays-thoreau&ch=22&p=40)
- S: The fault is commonly mutual, however; for… (book=essays-thoreau&ch=22&p=68)
- K: It requires more than a day’s devotion to know and to possess the wealth of a day. ([book=essays-thoreau&ch=22&p=73](/read/?book=essays-thoreau&ch=22&p=73))
- S: I find it so difficult to dispose… (book=essays-thoreau&ch=22&p=83)
- S: It is so hard to forget what… (book=essays-thoreau&ch=22&p=88)
- K: I believe that the mind can be permanently profaned by the habit of attending to trivial things, so that all our thoughts shall be tinged with triviality. ([book=essays-thoreau&ch=22&p=89](/read/?book=essays-thoreau&ch=22&p=89))
- K: Do we call this the land of the free? What is it to be free from King George and continue the slaves of King Prejudice? ([book=essays-thoreau&ch=22&p=97](/read/?book=essays-thoreau&ch=22&p=97))
- S: Is it a freedom to be slaves,… (book=essays-thoreau&ch=22&p=97)
- S: With respect to a true culture and… (book=essays-thoreau&ch=22&p=99)
- K: In short, as a snowdrift is formed where there is a lull in the wind, so, one would say, where there is a lull of truth, an institution springs up. But the truth blows right on over it, nevertheless, and at length blows it down. ([book=essays-thoreau&ch=22&p=111](/read/?book=essays-thoreau&ch=22&p=111))
- K: What is called politics is comparatively something so superficial and inhuman, that, practically, I have never fairly recognized that it concerns me at all. ([book=essays-thoreau&ch=22&p=112](/read/?book=essays-thoreau&ch=22&p=112))
- K: Why should we not meet, not always as dyspeptics, to tell our bad dreams, but sometimes as eupeptics, to congratulate each other on the ever-glorious morning? I do not make an exorbitant demand, surely. ([book=essays-thoreau&ch=22&p=118](/read/?book=essays-thoreau&ch=22&p=118))

**A Plea for Captain John Brown**: 2 kept of 4

- S: He would have left a Greek accent… (book=essays-thoreau&ch=24&p=13)
- K: I hear many condemn these men because they were so few. When were the good and the brave ever in a majority? ([book=essays-thoreau&ch=24&p=107](/read/?book=essays-thoreau&ch=24&p=107))
- S: It was his peculiar doctrine that a… (book=essays-thoreau&ch=24&p=112)
- K: I do not wish to kill nor to be killed, but I can foresee circumstances in which both these things would be by me unavoidable. ([book=essays-thoreau&ch=24&p=113](/read/?book=essays-thoreau&ch=24&p=113))

**Walking**: 4 kept of 8

- K: The West of which I speak is but another name for the Wild; and what I have been preparing to say is, that in Wildness is the preservation of the world. Every tree sends its fibres forth in search of the Wild. The cities import it at any price. Men plough and sail for it. ([book=essays-thoreau&ch=28&p=90](/read/?book=essays-thoreau&ch=28&p=90))
- K: A truly good book is something as natural, and as unexpectedly and unaccountably fair and perfect, as a wild flower discovered on the prairies of the West or in the jungles of the East. ([book=essays-thoreau&ch=28&p=123](/read/?book=essays-thoreau&ch=28&p=123))
- S: There is plenty of genial love of… (book=essays-thoreau&ch=28&p=124)
- S: Mythology is the crop which the Old… (book=essays-thoreau&ch=28&p=129)
- P: The partridge loves peas, but not those… (book=essays-thoreau&ch=28&p=134)
- S: The wildness of the savage is but… (book=essays-thoreau&ch=28&p=136)
- K: My desire for knowledge is intermittent; but my desire to bathe my head in atmospheres unknown to my feet is perennial and constant. ([book=essays-thoreau&ch=28&p=162](/read/?book=essays-thoreau&ch=28&p=162))
- K: So we saunter toward the Holy Land, till one day the sun shall shine more brightly than ever he has done, shall perchance shine into our minds and hearts, and light up our whole lives with a great awakening light, as warm and serene and golden as on a bank-side in autumn. ([book=essays-thoreau&ch=28&p=195](/read/?book=essays-thoreau&ch=28&p=195))

**Walden**: 60 kept of 104

- S: When I wrote the following pages, or… (book=walden&ch=0&p=0)
- K: I should not talk so much about myself if there were anybody else whom I knew as well. Unfortunately, I am confined to this theme by the narrowness of my experience. ([book=walden&ch=0&p=3](/read/?book=walden&ch=0&p=3))
- S: How can he remember well his ignorance—which… (book=walden&ch=0&p=19)
- K: The finest qualities of our nature, like the bloom on fruits, can be preserved only by the most delicate handling. ([book=walden&ch=0&p=19](/read/?book=walden&ch=0&p=19))
- K: But it is a characteristic of wisdom not to do desperate things. ([book=walden&ch=0&p=25](/read/?book=walden&ch=0&p=25))
- K: What everybody echoes or in silence passes by as true today may turn out to be falsehood tomorrow, mere smoke of opinion, which some had trusted for a cloud that would sprinkle fertilizing rain on their fields. ([book=walden&ch=0&p=27](/read/?book=walden&ch=0&p=27))
- K: Age is no better, hardly so well, qualified for an instructor as youth, for it has not profited so much as it has lost. ([book=walden&ch=0&p=28](/read/?book=walden&ch=0&p=28))
- K: The greater part of what my neighbors call good I believe in my soul to be bad, and if I repent of anything, it is very likely to be my good behavior. What demon possessed me that I behaved so well? ([book=walden&ch=0&p=38](/read/?book=walden&ch=0&p=38))
- S: We may waive just so much care… (book=walden&ch=0&p=39)
- K: To be a philosopher is not merely to have subtle thoughts, nor even to found a school, but so to love wisdom as to live according to its dictates, a life of simplicity, independence, magnanimity, and trust. ([book=walden&ch=0&p=58](/read/?book=walden&ch=0&p=58))
- S: It is true, I never assisted the… (book=walden&ch=0&p=69)
- S: For many years I was self-appointed inspector… (book=walden&ch=0&p=73)
- K: Often if an accident happens to a gentleman’s legs, they can be mended; but if a similar accident happens to the legs of his pantaloons, there is no help for it; for he considers, not what is truly respectable, but what is respected. ([book=walden&ch=0&p=90](/read/?book=walden&ch=0&p=90))
- S: I have heard of a dog that… (book=walden&ch=0&p=91)
- K: I say, beware of all enterprises that require new clothes, and not rather a new wearer of clothes. ([book=walden&ch=0&p=96](/read/?book=walden&ch=0&p=96))
- K: Every generation laughs at the old fashions, but follows religiously the new. ([book=walden&ch=0&p=106](/read/?book=walden&ch=0&p=106))
- S: However, if one designs to construct a… (book=walden&ch=0&p=120)
- K: While civilization has been improving our houses, it has not equally improved the men who are to inhabit them. It has created palaces, but it was not so easy to create noblemen and kings. ([book=walden&ch=0&p=150](/read/?book=walden&ch=0&p=150))
- K: I would rather sit on a pumpkin and have it all to myself than be crowded on a velvet cushion. ([book=walden&ch=0&p=165](/read/?book=walden&ch=0&p=165))
- K: But lo! men have become the tools of their tools. ([book=walden&ch=0&p=166](/read/?book=walden&ch=0&p=166))
- K: It appeared to me that for a like reason men remain in their present low and primitive condition; but if they should feel the influence of the spring of springs arousing them, they would of necessity rise to a higher and more ethereal life. ([book=walden&ch=0&p=185](/read/?book=walden&ch=0&p=185))
- K: How could youths better learn to live than by at once trying the experiment of living? ([book=walden&ch=0&p=248](/read/?book=walden&ch=0&p=248))
- K: We are in great haste to construct a magnetic telegraph from Maine to Texas; but Maine and Texas, it may be, have nothing important to communicate. ([book=walden&ch=0&p=253](/read/?book=walden&ch=0&p=253))
- K: This spending of the best part of one’s life earning money in order to enjoy a questionable liberty during the least valuable part of it reminds me of the Englishman who went to India to make a fortune first, in order that he might return to England and live the life of a poet. ([book=walden&ch=0&p=260](/read/?book=walden&ch=0&p=260))
- K: Nations are possessed with an insane ambition to perpetuate the memory of themselves by the amount of hammered stone they leave. What if equal pains were taken to smooth and polish their manners? One piece of good sense would be more memorable than a monument as high as the moon. ([book=walden&ch=0&p=278](/read/?book=walden&ch=0&p=278))
- S: As I did not teach for the… (book=walden&ch=0&p=361)
- S: The laborer’s day ends with the going… (book=walden&ch=0&p=368)
- K: Above all, as I have implied, the man who goes alone can start today; but he who travels with another must wait till that other is ready, and it may be a long time before they get off. ([book=walden&ch=0&p=376](/read/?book=walden&ch=0&p=376))
- S: As for Doing-good, that is one of… (book=walden&ch=0&p=379)
- K: There is no odor so bad as that which arises from goodness tainted. ([book=walden&ch=0&p=386](/read/?book=walden&ch=0&p=386))
- K: If you give money, spend yourself with it, and do not merely abandon it to them. ([book=walden&ch=0&p=391](/read/?book=walden&ch=0&p=391))
- K: Philanthropy is almost the only virtue which is sufficiently appreciated by mankind. ([book=walden&ch=0&p=396](/read/?book=walden&ch=0&p=396))
- S: The morning wind forever blows, the poem… (book=walden&ch=1&p=21)
- K: To affect the quality of the day, that is the highest of arts. Every man is tasked to make his life, even in its details, worthy of the contemplation of his most elevated and critical hour. ([book=walden&ch=1&p=48](/read/?book=walden&ch=1&p=48))
- S: I did not wish to live what… (book=walden&ch=1&p=50)
- K: I say, let your affairs be as two or three, and not a hundred or a thousand; instead of a million count half a dozen, and keep your accounts on your thumbnail. ([book=walden&ch=1&p=54](/read/?book=walden&ch=1&p=54))
- K: We do not ride on the railroad; it rides upon us. ([book=walden&ch=1&p=58](/read/?book=walden&ch=1&p=58))
- S: If you are acquainted with the principle,… (book=walden&ch=1&p=66)
- K: To a philosopher all news, as it is called, is gossip, and they who edit and read it are old women over their tea. ([book=walden&ch=1&p=67](/read/?book=walden&ch=1&p=67))
- K: The universe constantly and obediently answers to our conceptions; whether we travel fast or slow, the track is laid for us. Let us spend our lives in conceiving then. The poet or the artist never yet had so fair and noble a design but some of his posterity at least could accomplish it. ([book=walden&ch=1&p=79](/read/?book=walden&ch=1&p=79))
- S: If the engine whistles, let it whistle… (book=walden&ch=1&p=81)
- S: I think that the richest vein is… (book=walden&ch=1&p=85)
- K: In accumulating property for ourselves or our posterity, in founding a family or a state, or acquiring fame even, we are mortal; but in dealing with truth we are immortal, and need fear no change nor accident. ([book=walden&ch=2&p=0](/read/?book=walden&ch=2&p=0))
- K: That time which we really improve, or which is improvable, is neither past, present, nor future. ([book=walden&ch=2&p=1](/read/?book=walden&ch=2&p=1))
- S: The heroic books, even if printed in… (book=walden&ch=2&p=6)
- K: Books are the treasured wealth of the world and the fit inheritance of generations and nations. ([book=walden&ch=2&p=17](/read/?book=walden&ch=2&p=17))
- K: How many a man has dated a new era in his life from the reading of a book! ([book=walden&ch=2&p=41](/read/?book=walden&ch=2&p=41))
- K: These same questions that disturb and puzzle and confound us have in their turn occurred to all the wise men; not one has been omitted; and each has answered them, according to his ability, by his words and his life. ([book=walden&ch=2&p=42](/read/?book=walden&ch=2&p=42))
- S: I do not wish to flatter my… (book=walden&ch=2&p=45)
- S: That is the uncommon school we want.… (book=walden&ch=2&p=53)
- S: If it is necessary, omit one bridge… (book=walden&ch=2&p=54)
- S: Much is published, but little printed. The… (book=walden&ch=3&p=0)
- S: Read your fate, see what is before… (book=walden&ch=3&p=1)
- K: There were times when I could not afford to sacrifice the bloom of the present moment to any work, whether of the head or hands. I love a broad margin to my life. ([book=walden&ch=3&p=2](/read/?book=walden&ch=3&p=2))
- S: Our horizon is never quite at our… (book=walden&ch=4&p=5)
- K: I love to be alone. I never found the companion that was so companionable as solitude. We are for the most part more lonely when we go abroad among men than when we stay in our chambers. A man thinking or working is always alone, let him be where he will. ([book=walden&ch=4&p=34](/read/?book=walden&ch=4&p=34))
- K: I had three chairs in my house; one for solitude, two for friendship, three for society. When visitors came in larger and unexpected numbers there was but the third chair for them all, but they generally economized the room by standing up. It is surprising how many great men and women a small house will contain. ([book=walden&ch=5&p=1](/read/?book=walden&ch=5&p=1))
- S: These beans have results which are not… (book=walden&ch=6&p=69)
- S: The true husbandman will cease from anxiety,… (book=walden&ch=6&p=71)
- K: Every man has to learn the points of compass again as often as he awakes, whether from sleep or any abstraction. Not till we are lost, in other words not till we have lost the world, do we begin to find ourselves, and realize where we are and the infinite extent of our relations. ([book=walden&ch=7&p=21](/read/?book=walden&ch=7&p=21))
- K: A lake is the landscape’s most beautiful and expressive feature. It is earth’s eye; looking into which the beholder measures the depth of his own nature. The fluviatile trees next the shore are the slender eyelashes which fringe it, and the wooded hills and cliffs around are its overhanging brows. ([book=walden&ch=8&p=66](/read/?book=walden&ch=8&p=66))
- S: What right had the unclean and stupid… (book=walden&ch=8&p=114)
- K: Let not to get a living be thy trade, but thy sport. Enjoy the land, but own it not. ([book=walden&ch=9&p=28](/read/?book=walden&ch=9&p=28))
- K: Men come tamely home at night only from the next field or street, where their household echoes haunt, and their life pines because it breathes its own breath over again; their shadows, morning and evening, reach farther than their daily steps. We should come home from far, from adventures, and perils, and discoveries every day, with new experience and character. ([book=walden&ch=9&p=34](/read/?book=walden&ch=9&p=34))
- S: I have actually fished from the same… (book=walden&ch=10&p=8)
- P: The gross feeder is a man in… (book=walden&ch=10&p=28)
- K: The fruits eaten temperately need not make us ashamed of our appetites, nor interrupt the worthiest pursuits. But put an extra condiment into your dish, and it will poison you. ([book=walden&ch=10&p=29](/read/?book=walden&ch=10&p=29))
- G (book=walden&ch=10&p=32)
- K: No man ever followed his genius till it misled him. ([book=walden&ch=10&p=33](/read/?book=walden&ch=10&p=33))
- K: If the day and the night are such that you greet them with joy, and life emits a fragrance like flowers and sweet-scented herbs, is more elastic, more starry, more immortal—that is your success. All nature is your congratulation, and you have cause momentarily to bless yourself. ([book=walden&ch=10&p=34](/read/?book=walden&ch=10&p=34))
- K: Our whole life is startlingly moral. There is never an instant’s truce between virtue and vice. Goodness is the only investment that never fails. In the music of the harp which trembles round the world it is the insisting on this which thrills us. ([book=walden&ch=10&p=45](/read/?book=walden&ch=10&p=45))
- K: We are all sculptors and painters, and our material is our own flesh and blood and bones. Any nobleness begins at once to refine a man’s features, any meanness or sensuality to imbrute them. ([book=walden&ch=10&p=59](/read/?book=walden&ch=10&p=59))
- S: You only need sit still long enough… (book=walden&ch=11&p=26)
- S: There was not one hireling there. I… (book=walden&ch=11&p=36)
- S: Nowadays the host does not admit you… (book=walden&ch=12&p=26)
- S: I had read of the potter’s clay… (book=walden&ch=13&p=28)
- K: A farmer, a hunter, a soldier, a reporter, even a philosopher, may be daunted; but nothing can deter a poet, for he is actuated by pure love. ([book=walden&ch=13&p=58](/read/?book=walden&ch=13&p=58))
- S: Whichever way we turned, it seemed that… (book=walden&ch=13&p=67)
- K: I once had a sparrow alight upon my shoulder for a moment while I was hoeing in a village garden, and I felt that I was more distinguished by that circumstance than I should have been by any epaulet I could have worn. ([book=walden&ch=14&p=21](/read/?book=walden&ch=14&p=21))
- S: I took a step, and lo, away… (book=walden&ch=14&p=45)
- S: The partridge and the rabbit are still… (book=walden&ch=14&p=48)
- K: Heaven is under our feet is well as over our heads. ([book=walden&ch=15&p=6](/read/?book=walden&ch=15&p=6))
- K: While men believe in the infinite some ponds will be thought to be bottomless. ([book=walden&ch=15&p=21](/read/?book=walden&ch=15&p=21))
- S: Why is it that a bucket of… (book=walden&ch=15&p=71)
- S: I meet his servant come to draw… (book=walden&ch=15&p=76)
- K: The day is an epitome of the year. The night is the winter, the morning and evening are the spring and fall, and the noon is the summer. ([book=walden&ch=16&p=9](/read/?book=walden&ch=16&p=9))
- S: You find thus in the very sands… (book=walden&ch=16&p=32)
- K: What is man but a mass of thawing clay? The ball of the human finger is but a drop congealed. ([book=walden&ch=16&p=38](/read/?book=walden&ch=16&p=38))
- S: You may melt your metals and cast… (book=walden&ch=16&p=45)
- S: We are accustomed to hear this king… (book=walden&ch=16&p=49)
- K: Through our own recovered innocence we discern the innocence of our neighbors. ([book=walden&ch=16&p=74](/read/?book=walden&ch=16&p=74))
- K: Our village life would stagnate if it were not for the unexplored forests and meadows which surround it. ([book=walden&ch=16&p=88](/read/?book=walden&ch=16&p=88))
- S: I fear chiefly lest my expression may… (book=walden&ch=17&p=25)
- K: I desire to speak somewhere without bounds; like a man in a waking moment, to men in their waking moments; for I am convinced that I cannot exaggerate enough even to lay the foundation of a true expression. Who that has heard a strain of music feared then lest he should speak extravagantly any more forever? ([book=walden&ch=17&p=26](/read/?book=walden&ch=17&p=26))
- S: The volatile truth of our words should… (book=walden&ch=17&p=27)
- K: A living dog is better than a dead lion. Shall a man go and hang himself because he belongs to the race of pygmies, and not be the biggest pygmy that he can? ([book=walden&ch=17&p=31](/read/?book=walden&ch=17&p=31))
- K: No face which we can give to a matter will stead us so well at last as the truth. This alone wears well. ([book=walden&ch=17&p=40](/read/?book=walden&ch=17&p=40))
- K: In sane moments we regard only the facts, the case that is. Say what you have to say, not what you ought. Any truth is better than make-believe. ([book=walden&ch=17&p=40](/read/?book=walden&ch=17&p=40))
- K: The faultfinder will find faults even in paradise. Love your life, poor as it is. ([book=walden&ch=17&p=42](/read/?book=walden&ch=17&p=42))
- K: It is life near the bone where it is sweetest. ([book=walden&ch=17&p=47](/read/?book=walden&ch=17&p=47))
- K: No man loses ever on a lower level by magnanimity on a higher. Superfluous wealth can buy superfluities only. ([book=walden&ch=17&p=47](/read/?book=walden&ch=17&p=47))
- K: The interest and the conversation are about costume and manners chiefly; but a goose is a goose still, dress it as you will. ([book=walden&ch=17&p=50](/read/?book=walden&ch=17&p=50))
- S: It affords me no satisfaction to commerce… (book=walden&ch=17&p=52)
- S: Every nail driven should be as another… (book=walden&ch=17&p=55)

### Henry Fielding

**The History of Tom Jones, a Foundling**: 0 kept of 4

- S: The same animal which hath the honour… (book=tom-jones&ch=1&p=12)
- S: This being indeed the means which they… (book=tom-jones&ch=6&p=5)
- S: At last the Ocean, that hospitable friend… (book=tom-jones&ch=80&p=13)
- S: Indeed, it may be doubted whether Ulysses,… (book=tom-jones&ch=115&p=4)

### Henry George

**Progress and Poverty**: 2 kept of 11

- S: At the beginning of this marvelous era… (book=progress-and-poverty&ch=0&p=1)
- K: It is as though an immense wedge were being forced, not underneath society, but through society. Those who are above the point of separation are elevated, but those who are below are crushed down. ([book=progress-and-poverty&ch=0&p=29](/read/?book=progress-and-poverty&ch=0&p=29))
- S: And as such mistakes are generally concealed… (book=progress-and-poverty&ch=0&p=48)
- S: The real trouble must be that supply… (book=progress-and-poverty&ch=27&p=44)
- S: In his own wants, in the needs… (book=progress-and-poverty&ch=27&p=45)
- S: Yet where productive power is as its… (book=progress-and-poverty&ch=27&p=46)
- S: I am no sentimental admirer of the… (book=progress-and-poverty&ch=28&p=18)
- P: I believe that civilization is not only… (book=progress-and-poverty&ch=28&p=19)
- S: For those classes who in the midst… (book=progress-and-poverty&ch=28&p=22)
- S: And, besides these practical difficulties in the… (book=progress-and-poverty&ch=33&p=27)
- K: As even the man who would fight for freedom, must, when he enters an army, give up his personal freedom and become a mere part in a great machine, so must it be with workmen who organize for a strike. ([book=progress-and-poverty&ch=33&p=29](/read/?book=progress-and-poverty&ch=33&p=29))

### Henry James

**The Ambassadors**: 2 kept of 4

- K: It doesn’t so much matter what you do in particular, so long as you have your life. If you haven’t had that what have you had? ([book=ambassadors&ch=10&p=39](/read/?book=ambassadors&ch=10&p=39))
- K: The right time is any time that one is still so lucky as to have. ([book=ambassadors&ch=10&p=42](/read/?book=ambassadors&ch=10&p=42))
- S: Yes, but there are women who are… (book=ambassadors&ch=11&p=42)
- S: He was sorry again, gratefully sorry she… (book=ambassadors&ch=22&p=3)

**The Portrait of a Lady**: 2 kept of 9

- S: It was because she was fresh and… (book=portrait-of-a-lady&ch=5&p=36)
- S: But this was not the case; she… (book=portrait-of-a-lady&ch=11&p=100)
- K: There’s no more usual basis of union than a mutual misunderstanding. ([book=portrait-of-a-lady&ch=14&p=70](/read/?book=portrait-of-a-lady&ch=14&p=70))
- S: She often wondered indeed if she ever… (book=portrait-of-a-lady&ch=18&p=1)
- K: Don’t mind anything anyone tells you about anyone else. Judge everyone and everything for yourself. ([book=portrait-of-a-lady&ch=22&p=35](/read/?book=portrait-of-a-lady&ch=22&p=35))
- S: The working of this young lady’s spirit… (book=portrait-of-a-lady&ch=28&p=77)
- S: The real offence, as she ultimately perceived,… (book=portrait-of-a-lady&ch=41&p=55)
- S: What he thought of her she knew,… (book=portrait-of-a-lady&ch=50&p=70)
- S: You wanted to look at life for… (book=portrait-of-a-lady&ch=53&p=85)

**Roderick Hudson**: 0 kept of 1

- S: Cecilia had, moreover, a turn for sarcasm,… (book=roderick-hudson&ch=0&p=5)

**The Turn of the Screw**: 0 kept of 1

- S: I seemed to float not into clearness,… (book=turn-of-the-screw&ch=24&p=39)

**Washington Square**: 1 kept of 2

- P: Young men of this class never do… (book=washington-square&ch=13&p=57)
- K: Don’t undervalue irony, it is often of great use. It is not, however, always necessary, and I will show you how gracefully I can lay it aside. ([book=washington-square&ch=26&p=7](/read/?book=washington-square&ch=26&p=7))

### Henryk Sienkiewicz

**Quo Vadis**: 1 kept of 3

- S: Pliny declares, as I hear, that he… (book=quo-vadis&ch=0&p=101)
- G (book=quo-vadis&ch=2&p=1)
- K: People thus far did not know a God whom man could love, hence they did not love one another; and from that came their misfortune, for as light comes from the sun, so does happiness come from love. ([book=quo-vadis&ch=71&p=8](/read/?book=quo-vadis&ch=71&p=8))

### Herman Melville

**Bartleby**: 0 kept of 2

- S: And here Bartleby makes his home; sole… (book=bartleby&ch=0&p=140)
- S: I remembered the bright silks and sparkling… (book=bartleby&ch=0&p=142)

**Billy Budd, Foretopman**: 0 kept of 4

- S: No; but less often than with landsmen… (book=billy-budd&ch=3&p=18)
- S: Struck dead by an angel of God.… (book=billy-budd&ch=18&p=18)
- S: In wartime on the field or in… (book=billy-budd&ch=19&p=71)
- S: But now, lying between the two guns,… (book=billy-budd&ch=21&p=9)

**Moby Dick**: 32 kept of 90

- S: There now is your insular city of… (book=moby-dick&ch=0&p=3)
- S: Circumambulate the city of a dreamy Sabbath… (book=moby-dick&ch=0&p=4)
- K: Let the most absentminded of men be plunged in his deepest reveries—stand that man on his legs, set his feet a-going, and he will infallibly lead you to water, if water there be in all that region. ([book=moby-dick&ch=0&p=8](/read/?book=moby-dick&ch=0&p=8))
- S: But here is an artist. He desires… (book=moby-dick&ch=0&p=10)
- S: It is the image of the ungraspable… (book=moby-dick&ch=0&p=14)
- K: For to go as a passenger you must needs have a purse, and a purse is but a rag unless you have something in it. ([book=moby-dick&ch=0&p=15](/read/?book=moby-dick&ch=0&p=15))
- K: And there is all the difference in the world between paying and being paid. ([book=moby-dick&ch=0&p=23](/read/?book=moby-dick&ch=0&p=23))
- K: With other men, perhaps, such things would not have been inducements; but as for me, I am tormented with an everlasting itch for things remote. I love to sail forbidden seas, and land on barbarous coasts. ([book=moby-dick&ch=0&p=33](/read/?book=moby-dick&ch=0&p=33))
- S: As most young candidates for the pains… (book=moby-dick&ch=1&p=1)
- K: Better sleep with a sober cannibal than a drunken Christian. ([book=moby-dick&ch=2&p=105](/read/?book=moby-dick&ch=2&p=105))
- K: But Faith, like a jackal, feeds among the tombs, and even from these dead doubts she gathers her most vital hope. ([book=moby-dick&ch=6&p=12](/read/?book=moby-dick&ch=6&p=12))
- K: Methinks my body is but the lees of my better being. ([book=moby-dick&ch=6&p=14](/read/?book=moby-dick&ch=6&p=14))
- K: And here, shipmates, is true and faithful repentance; not clamorous for pardon, but grateful for punishment. ([book=moby-dick&ch=8&p=38](/read/?book=moby-dick&ch=8&p=38))
- S: Delight is to him—a far, far upward,… (book=moby-dick&ch=8&p=52)
- S: I felt a melting in me. No… (book=moby-dick&ch=9&p=11)
- K: The more so, I say, because truly to enjoy bodily warmth, some small part of you must be cold, for there is no quality in this world that is not what it is merely by contrast. ([book=moby-dick&ch=10&p=2](/read/?book=moby-dick&ch=10&p=2))
- K: Because no man can ever feel his own identity aright except his eyes be closed; as if darkness were indeed the proper element of our essences, though light be more congenial to our clayey part. ([book=moby-dick&ch=10&p=5](/read/?book=moby-dick&ch=10&p=5))
- K: Be it said, that though I had felt such a strong repugnance to his smoking in the bed the night before, yet see how elastic our stiff prejudices grow when love once comes to bend them. ([book=moby-dick&ch=10&p=7](/read/?book=moby-dick&ch=10&p=7))
- S: Queequeg was a native of Rokovoko, an… (book=moby-dick&ch=11&p=0)
- S: Thought he, it’s a wicked world in… (book=moby-dick&ch=11&p=7)
- S: It’s a mutual, joint-stock world, in all… (book=moby-dick&ch=12&p=30)
- S: With the landless gull, that at sunset… (book=moby-dick&ch=13&p=12)
- K: For all men tragically great are made so through a certain morbidness. Be sure of this, O young ambition, all mortal greatness is but disease. ([book=moby-dick&ch=15&p=59](/read/?book=moby-dick&ch=15&p=59))
- K: And once for all, let me tell thee and assure thee, young man, it’s better to sail with a moody good captain than a laughing bad one. ([book=moby-dick&ch=15&p=117](/read/?book=moby-dick&ch=15&p=117))
- S: In one word, Queequeg, said I, rather… (book=moby-dick&ch=16&p=35)
- S: Quick, I say, you Bildad, and get… (book=moby-dick&ch=17&p=17)
- K: It is the easiest thing in the world for a man to look as if he had a great secret in him. ([book=moby-dick&ch=18&p=32](/read/?book=moby-dick&ch=18&p=32))
- S: Wonderfullest things are ever the unmentionable; deep… (book=moby-dick&ch=22&p=2)
- K: For what are the comprehensible terrors of man compared with the interlinked terrors and wonders of God! ([book=moby-dick&ch=23&p=6](/read/?book=moby-dick&ch=23&p=6))
- S: In truth, a mature man who uses… (book=moby-dick&ch=24&p=2)
- S: That immaculate manliness we feel within ourselves,… (book=moby-dick&ch=25&p=14)
- S: The warmly cool, clear, ringing, perfumed, overflowing,… (book=moby-dick&ch=28&p=0)
- S: Think not, is my eleventh commandment; and… (book=moby-dick&ch=28&p=19)
- K: I promise nothing complete; because any human thing supposed to be complete, must for that very reason infallibly be faulty. ([book=moby-dick&ch=31&p=12](/read/?book=moby-dick&ch=31&p=12))
- K: For small erections may be finished by their first architects; grand ones, true ones, ever leave the copestone to posterity. God keep me from ever completing anything. ([book=moby-dick&ch=31&p=83](/read/?book=moby-dick&ch=31&p=83))
- K: Not by beef or by bread, are giants made or nourished. ([book=moby-dick&ch=33&p=26](/read/?book=moby-dick&ch=33&p=26))
- S: Swerve me? The path to my fixed… (book=moby-dick&ch=36&p=7)
- K: I know not all that may be coming, but be it what it will, I’ll go to it laughing. ([book=moby-dick&ch=38&p=3](/read/?book=moby-dick&ch=38&p=3))
- S: Yet, when by this collision forced to… (book=moby-dick&ch=40&p=42)
- K: Human madness is oftentimes a cunning and most feline thing. When you think it fled, it may have but become transfigured into some still subtler form. ([book=moby-dick&ch=40&p=45](/read/?book=moby-dick&ch=40&p=45))
- S: Now, in his heart, Ahab had some… (book=moby-dick&ch=40&p=51)
- S: What the white whale was to Ahab,… (book=moby-dick&ch=41&p=0)
- S: Is it that by its indefiniteness it… (book=moby-dick&ch=41&p=43)
- S: And of all these things the Albino… (book=moby-dick&ch=41&p=46)
- K: God help thee, old man, thy thoughts have created a creature in thee; and he whose intense thinking thus makes him a Prometheus; a vulture feeds upon that heart forever; that vulture the very creature he creates. ([book=moby-dick&ch=43&p=29](/read/?book=moby-dick&ch=43&p=29))
- S: For God’s sake, be economical with your… (book=moby-dick&ch=44&p=19)
- S: To accomplish his object Ahab must use… (book=moby-dick&ch=45&p=3)
- K: There are certain queer times and occasions in this strange mixed affair we call life when a man takes this whole universe for a vast practical joke, though the wit thereof he but dimly discerns, and more than suspects that the joke is at nobody’s expense but his own. ([book=moby-dick&ch=48&p=0](/read/?book=moby-dick&ch=48&p=0))
- S: And heaved and heaved, still unrestingly heaved… (book=moby-dick&ch=50&p=15)
- P: Long exile from Christendom and civilization inevitably… (book=moby-dick&ch=56&p=5)
- S: Yea, foolish mortals, Noah’s flood is not… (book=moby-dick&ch=57&p=9)
- S: Consider all this; and then turn to… (book=moby-dick&ch=57&p=14)
- S: That mortal man should feed upon the… (book=moby-dick&ch=64&p=0)
- S: Oh, horrible vultureism of earth! from which… (book=moby-dick&ch=68&p=3)
- K: O Nature, and O soul of man! how far beyond all utterance are your linked analogies! not the smallest atom stirs or lives on matter, but has its cunning duplicate in mind. ([book=moby-dick&ch=69&p=15](/read/?book=moby-dick&ch=69&p=15))
- S: Doesn’t the devil live forever; who ever… (book=moby-dick&ch=72&p=30)
- S: Therefore, though I am but ill qualified… (book=moby-dick&ch=78&p=2)
- K: There are some enterprises in which a careful disorderliness is the true method. ([book=moby-dick&ch=81&p=0](/read/?book=moby-dick&ch=81&p=0))
- S: Other poets have warbled the praises of… (book=moby-dick&ch=85&p=0)
- K: Real strength never impairs beauty or harmony, but it often bestows it; and in everything imposingly beautiful, strength has much to do with the magic. ([book=moby-dick&ch=85&p=6](/read/?book=moby-dick&ch=85&p=6))
- K: Best, therefore, withhold any amazement at the strangely gallied whales before us, for there is no folly of the beasts of the earth which is not infinitely outdone by the madness of men. ([book=moby-dick&ch=86&p=33](/read/?book=moby-dick&ch=86&p=33))
- S: But even so, amid the tornadoed Atlantic… (book=moby-dick&ch=86&p=61)
- S: The sea had jeeringly kept his finite… (book=moby-dick&ch=92&p=24)
- S: He saw God’s foot upon the treadle… (book=moby-dick&ch=92&p=25)
- K: And even if he forever flies within the gorge, that gorge is in the mountains; so that even in his lowest swoop the mountain eagle is still higher than other birds upon the plain, even though they soar. ([book=moby-dick&ch=95&p=26](/read/?book=moby-dick&ch=95&p=26))
- S: Book! you lie there; the fact is,… (book=moby-dick&ch=98&p=19)
- S: Look you, Doubloon, your zodiac here is… (book=moby-dick&ch=98&p=20)
- S: There’s a sermon now, writ in high… (book=moby-dick&ch=98&p=22)
- S: What is best let alone, that accursed… (book=moby-dick&ch=99&p=58)
- S: One often hears of writers that rise… (book=moby-dick&ch=103&p=4)
- K: To produce a mighty book, you must choose a mighty theme. No great and enduring volume can ever be written on the flea, though many there be who have tried it. ([book=moby-dick&ch=103&p=6](/read/?book=moby-dick&ch=103&p=6))
- S: A significant illustration of the fact, again… (book=moby-dick&ch=103&p=13)
- K: Seat thyself sultanically among the moons of Saturn, and take high abstracted man alone; and he seems a wonder, a grandeur, and a woe. But from the same point, take mankind in mass, and for the most part, they seem a mob of unnecessary duplicates, both contemporary and hereditary. ([book=moby-dick&ch=106&p=0](/read/?book=moby-dick&ch=106&p=0))
- S: Top-heavy was the ship as a dinnerless… (book=moby-dick&ch=109&p=2)
- S: There is, one knows not what sweet… (book=moby-dick&ch=110&p=1)
- S: I am past scorching; not easily canst… (book=moby-dick&ch=112&p=3)
- S: Ego non baptizo te in nomine patris,… (book=moby-dick&ch=112&p=27)
- S: Oh, grassy glades! oh, ever vernal endless… (book=moby-dick&ch=113&p=5)
- K: Where lies the final harbor, whence we unmoor no more? ([book=moby-dick&ch=113&p=6](/read/?book=moby-dick&ch=113&p=6))
- K: Our souls are like those orphans whose unwedded mothers die in bearing them: the secret of our paternity lies in their grave, and we must there to learn it. ([book=moby-dick&ch=113&p=7](/read/?book=moby-dick&ch=113&p=7))
- K: Let faith oust fact; let fancy oust memory; I look deep down and do believe. ([book=moby-dick&ch=113&p=9](/read/?book=moby-dick&ch=113&p=9))
- S: Madman! look through my eyes if thou… (book=moby-dick&ch=118&p=10)
- S: I own thy speechless, placeless power; but… (book=moby-dick&ch=118&p=38)
- S: Oh, thou magnanimous! now I do glory… (book=moby-dick&ch=118&p=42)
- S: From beneath his slouched hat Ahab dropped… (book=moby-dick&ch=131&p=7)
- S: Who’s to doom, when the judge himself… (book=moby-dick&ch=131&p=26)
- S: But it is a mild, mild wind,… (book=moby-dick&ch=131&p=26)
- S: Towards thee I roll, thou all-destroying but… (book=moby-dick&ch=134&p=81)
- S: Now small fowls flew screaming over the… (book=moby-dick&ch=134&p=88)
- S: On the second day, a sail drew… (book=moby-dick&ch=135&p=5)

**Typee**: 1 kept of 3

- P: And yet, notwithstanding their iniquitous conduct in… (book=typee&ch=2&p=11)
- K: A high degree of refinement, however, does not seem to subdue our wicked propensities so much after all; and were civilization itself to be estimated by some of its results, it would seem perhaps better for what we call the barbarous part of the world to remain unchanged. ([book=typee&ch=2&p=11](/read/?book=typee&ch=2&p=11))
- S: Strange as it may seem, there is… (book=typee&ch=17&p=20)

### Hermann Hesse

**Demian**: 0 kept of 1

- S: He is God and he is Satan;… (book=demian&ch=6&p=4)

**Steppenwolf**: 0 kept of 5

- S: I am in truth the Steppenwolf that… (book=steppenwolf&ch=1&p=27)
- S: It is remarkable, all that men can… (book=steppenwolf&ch=1&p=47)
- S: A thousand such possibilities await him. His… (book=steppenwolf&ch=1&p=166)
- S: Harry, the thinker, is a hundred years… (book=steppenwolf&ch=1&p=639)
- S: In the German spirit the matriarchal link… (book=steppenwolf&ch=1&p=696)

### Herodotus

**Histories**: 0 kept of 1

- S: And that these descendants of Perdiccas are… (book=herodotus-histories&ch=4&p=51)

### Hilaire Belloc

**The Cruise of the Nona**: 0 kept of 2

- S: Nor have I met any man in… (book=the-cruise-of-the-nona&ch=0&p=294)
- S: They acted stupidly, as indeed their trade… (book=the-cruise-of-the-nona&ch=0&p=793)

**The Four Men**: 1 kept of 1

- K: What you are doing is not worth while, and nothing is worth while on this unhappy earth except the fulfilment of a man’s desire. ([book=the-four-men&ch=0&p=7](/read/?book=the-four-men&ch=0&p=7))

### Horace Walpole

**The Castle of Otranto**: 1 kept of 1

- K: Though he said he was unhappy, it does not follow that he must be in love. ([book=the-castle-of-otranto&ch=2&p=46](/read/?book=the-castle-of-otranto&ch=2&p=46))

### J. B. Priestley

**The Good Companions**: 0 kept of 1

- F: A man can afford to let himself… (book=the-good-companions&ch=2&p=14)

### J. M. Barrie

**Peter and Wendy**: 1 kept of 10

- S: Of course the Neverlands vary a good… (book=peter-pan&ch=0&p=29)
- S: Occasionally in her travels through her children’s… (book=peter-pan&ch=0&p=32)
- K, cut: I want always to be a little boy and to have fun. ([book=peter-pan&ch=2&p=58](/read/?book=peter-pan&ch=2&p=58))
- S: They are the children who fall out… (book=peter-pan&ch=2&p=87)
- S: Peter Pan has come and he is… (book=peter-pan&ch=2&p=142)
- S: That, Peter had told Wendy, was the… (book=peter-pan&ch=3&p=1)
- S: Peter flung out his arms. There were… (book=peter-pan&ch=12&p=65)
- S: I’m a little bird that has broken… (book=peter-pan&ch=14&p=88)
- S: The last thing he ever said to… (book=peter-pan&ch=16&p=104)
- S: When Margaret grows up she will have… (book=peter-pan&ch=16&p=170)

**The Little White Bird**: 1 kept of 2

- S: Of course, it also shows that Peter… (book=the-little-white-bird&ch=13&p=2)
- K: Wise children always choose a mother who was a shocking flirt in her maiden days, and so had several offers before she accepted their fortunate papa. ([book=the-little-white-bird&ch=21&p=0](/read/?book=the-little-white-bird&ch=21&p=0))

### J. M. Synge

**Riders to the Sea, Riders to the Sea**: 0 kept of 1

- S: If it was a hundred horses, or… (book=short-plays-synge&ch=3&p=36)

### Jack London

**Lost Face**: 1 kept of 1

- K: Age is never so old as youth would measure it. ([book=lost-face&ch=6&p=215](/read/?book=lost-face&ch=6&p=215))

**Martin Eden**: 0 kept of 1

- S: Her own limits were the limits of… (book=martin-eden&ch=7&p=50)

**The Sea-Wolf**: 0 kept of 6

- S: These women, capable of the most sublime… (book=sea-wolf&ch=0&p=38)
- S: Against the wall, near the head of… (book=sea-wolf&ch=4&p=18)
- S: It was patent that this terrible man… (book=sea-wolf&ch=4&p=22)
- S: Wolf—’tis what he is. He’s not black-hearted… (book=sea-wolf&ch=5&p=15)
- S: Concerning his own rages, I am convinced… (book=sea-wolf&ch=7&p=2)
- S: And through it all, calm and impassive,… (book=sea-wolf&ch=11&p=55)

**White Fang**: 0 kept of 21

- S: It was the masterful and incommunicable wisdom… (book=white-fang&ch=0&p=1)
- S: I reckon you’ve called the turn, Bill.… (book=white-fang&ch=1&p=50)
- S: It looked at them in a strangely… (book=white-fang&ch=1&p=100)
- S: She was thrilling to a desire that… (book=white-fang&ch=3&p=43)
- S: Of her own experience she had no… (book=white-fang&ch=4&p=17)
- S: But the Wild is the Wild, and… (book=white-fang&ch=5&p=28)
- S: He was justifying his existence, than which… (book=white-fang&ch=6&p=35)
- S: The cub’s fear of the unknown was… (book=white-fang&ch=6&p=50)
- S: The aim of life was meat. Life… (book=white-fang&ch=7&p=24)
- S: It was the worst hurt he had… (book=white-fang&ch=8&p=56)
- S: But it did not all happen in… (book=white-fang&ch=9&p=8)
- S: It was during this period that he… (book=white-fang&ch=9&p=42)
- S: Out of this pack-persecution he learned two… (book=white-fang&ch=10&p=4)
- S: White Fang knew the law well: to… (book=white-fang&ch=12&p=18)
- S: Much of the Wild had been lost,… (book=white-fang&ch=14&p=12)
- S: And so, fresh from the soft southern… (book=white-fang&ch=14&p=50)
- S: They were his environment, these men, and… (book=white-fang&ch=16&p=13)
- S: The bulldog’s method was to hold what… (book=white-fang&ch=17&p=26)
- S: He did not want to bite the… (book=white-fang&ch=18&p=47)
- S: This expression of abandon and surrender, of… (book=white-fang&ch=22&p=18)
- S: He knew the law even better than… (book=white-fang&ch=23&p=1)

### James A. Garfield

**Inaugural Address**: 3 kept of 6

- S: The colonists were struggling not only against… (book=inaugural-address-1881&ch=0&p=2)
- S: The supreme trial of the Constitution came… (book=inaugural-address-1881&ch=0&p=6)
- K: There can be no permanent disfranchised peasantry in the United States. Freedom can never yield its fullness of blessings so long as the law or its administration places the smallest obstacle in the pathway of any virtuous citizen. ([book=inaugural-address-1881&ch=0&p=12](/read/?book=inaugural-address-1881&ch=0&p=12))
- K: It has been said that unsettled questions have no pity for the repose of nations. ([book=inaugural-address-1881&ch=0&p=15](/read/?book=inaugural-address-1881&ch=0&p=15))
- K: It is the high privilege and sacred duty of those now living to educate their successors and fit them, by intelligence and virtue, for the inheritance which awaits them. ([book=inaugural-address-1881&ch=1&p=2](/read/?book=inaugural-address-1881&ch=1&p=2))
- S: The civil service can never be placed… (book=inaugural-address-1881&ch=1&p=17)

### James Branch Cabell

**Figures of Earth**: 0 kept of 7

- S: They of Poictesme narrate that in the… (book=figures-of-earth&ch=1&p=0)
- S: He had a quiet way with the… (book=figures-of-earth&ch=1&p=1)
- S: It is the figure of a man,… (book=figures-of-earth&ch=1&p=8)
- S: Of course it is very fine of… (book=figures-of-earth&ch=4&p=81)
- S: I had thought the transformation surprising enough… (book=figures-of-earth&ch=35&p=19)
- P: Well, let us conquer as we may,… (book=figures-of-earth&ch=35&p=26)
- S: Yet, looking back—now that this famed Count… (book=figures-of-earth&ch=43&p=50)

**Jurgen**: 0 kept of 2

- S: Nobody as yet: but he will come… (book=jurgen&ch=36&p=4)
- S: So Florimel extinguished the candle, with a… (book=jurgen&ch=36&p=27)

**The Cream of the Jest**: 5 kept of 11

- S: You see—it hardly matters through how dependable… (book=the-cream-of-the-jest&ch=1&p=5)
- S: You must permit that I begin it… (book=the-cream-of-the-jest&ch=1&p=6)
- S: For you embody all that I was… (book=the-cream-of-the-jest&ch=2&p=19)
- K, cut: People never want to be told anything they do not believe already. ([book=the-cream-of-the-jest&ch=14&p=20](/read/?book=the-cream-of-the-jest&ch=14&p=20))
- S: Dreaming a dream to prize, / Is… (book=the-cream-of-the-jest&ch=25&p=0)
- S: It was not his to choose from… (book=the-cream-of-the-jest&ch=26&p=1)
- K: Conceding that divinity had actually stated so-and-so, from Sinai or Delphi or Mecca, and had been reported without miscomprehension or error, there was no particular reason for presuming that divinity had spoken veraciously: and, indeed, all available analogues went to show that nothing in nature dealt with its inferiors candidly. ([book=the-cream-of-the-jest&ch=29&p=16](/read/?book=the-cream-of-the-jest&ch=29&p=16))
- K: That was why all art, which strove to make the sensations of a moment soul-satisfying, was dimly felt to be irreligious. For art performed what religion only promised. ([book=the-cream-of-the-jest&ch=29&p=27](/read/?book=the-cream-of-the-jest&ch=29&p=27))
- K: The purblind majority quite honestly believed that literature was meant to mimic human life, and that it did so. ([book=the-cream-of-the-jest&ch=30&p=15](/read/?book=the-cream-of-the-jest&ch=30&p=15))
- K: People progressed from the kindergarten to the cemetery assuming that their emotion at every crisis was what books taught them was the appropriate emotion, and without noticing that it was in reality something quite different. ([book=the-cream-of-the-jest&ch=30&p=16](/read/?book=the-cream-of-the-jest&ch=30&p=16))
- S: But I quite fixedly believe the Wardens… (book=the-cream-of-the-jest&ch=31&p=11)

### James Fenimore Cooper

**The Last of the Mohicans**: 0 kept of 4

- S: I am on the hilltop and must… (book=last-of-the-mohicans&ch=2&p=39)
- G (book=last-of-the-mohicans&ch=9&p=19)
- S: No, no; your young white, who gathers… (book=last-of-the-mohicans&ch=20&p=17)
- S: Chingachgook grasped the hand that, in the… (book=last-of-the-mohicans&ch=32&p=88)

### James Joyce

**A Little Cloud**: 0 kept of 2

- S: He was not sure what idea he… (book=a-little-cloud&ch=0&p=19)
- S: Melancholy was the dominant note of his… (book=a-little-cloud&ch=0&p=21)

**A Painful Case**: 0 kept of 1

- S: His cheekbones also gave his face a… (book=a-painful-case&ch=0&p=6)

**The Dead**: 1 kept of 1

- K: His soul swooned slowly as he heard the snow falling faintly through the universe and faintly falling, like the descent of their last end, upon all the living and the dead. ([book=the-dead&ch=0&p=513](/read/?book=the-dead&ch=0&p=513))

**The Sisters**: 0 kept of 1

- S: Every night as I gazed up at… (book=the-sisters&ch=0&p=1)

**A Portrait of the Artist as a Young Man**: 3 kept of 13

- S: White roses and red roses: those were… (book=portrait-artist&ch=0&p=60)
- S: A tremor passed over his body. How… (book=portrait-artist&ch=0&p=186)
- S: His heart danced upon her movements like… (book=portrait-artist&ch=1&p=72)
- S: To merge his life in the common… (book=portrait-artist&ch=3&p=29)
- S: He was alone. He was unheeded, happy… (book=portrait-artist&ch=3&p=180)
- S: A girl stood before him in midstream,… (book=portrait-artist&ch=3&p=181)
- S: She was alone and still, gazing out… (book=portrait-artist&ch=3&p=183)
- S: On and on and on and on… (book=portrait-artist&ch=3&p=186)
- K: When the soul of a man is born in this country there are nets flung at it to hold it back from flight. You talk to me of nationality, language, religion. I shall try to fly by those nets. ([book=portrait-artist&ch=4&p=354](/read/?book=portrait-artist&ch=4&p=354))
- S: Beauty expressed by the artist cannot awaken… (book=portrait-artist&ch=4&p=388)
- K: The artist, like the God of creation, remains within or behind or beyond or above his handiwork, invisible, refined out of existence, indifferent, paring his fingernails. ([book=portrait-artist&ch=4&p=480](/read/?book=portrait-artist&ch=4&p=480))
- S: His mind emptied of theory and courage,… (book=portrait-artist&ch=4&p=486)
- K: Welcome, O life! I go to encounter for the millionth time the reality of experience and to forge in the smithy of my soul the uncreated conscience of my race. ([book=portrait-artist&ch=4&p=951](/read/?book=portrait-artist&ch=4&p=951))

**Ulysses**: 5 kept of 18

- S: Stately, plump Buck Mulligan came from the… (book=ulysses&ch=0&p=0)
- S: He kills his mother but he can’t… (book=ulysses&ch=0&p=54)
- S: God, Kinch, if you and I could… (book=ulysses&ch=0&p=69)
- K: Secrets, silent, stony sit in the dark palaces of both our hearts: secrets weary of their tyranny: tyrants willing to be dethroned. ([book=ulysses&ch=1&p=80](/read/?book=ulysses&ch=1&p=80))
- S: Mr Leopold Bloom ate with relish the… (book=ulysses&ch=3&p=0)
- S: Come forth, Lazarus! And he came fifth… (book=ulysses&ch=5&p=309)
- S: Unsheathe your dagger definitions. Horseness is the… (book=ulysses&ch=8&p=34)
- S: Our national epic has yet to be… (book=ulysses&ch=8&p=133)
- S: Coffined thoughts around me, in mummycases, embalmed… (book=ulysses&ch=8&p=155)
- K: The mocker is never taken seriously when he is most serious. ([book=ulysses&ch=8&p=229](/read/?book=ulysses&ch=8&p=229))
- K: Paternity may be a legal fiction. Who is the father of any son that any son should love him or he any son? ([book=ulysses&ch=8&p=340](/read/?book=ulysses&ch=8&p=340))
- K: Shakespeare is the happy hunting ground of all minds that have lost their balance. ([book=ulysses&ch=9&p=498](/read/?book=ulysses&ch=9&p=498))
- S: And they beheld Him even Him, ben… (book=ulysses&ch=11&p=694)
- S: Therefore, everyman, look to that last end… (book=ulysses&ch=13&p=19)
- K: It is as painful perhaps to be awakened from a vision as to be born. ([book=ulysses&ch=13&p=215](/read/?book=ulysses&ch=13&p=215))
- S: But oblige me by taking away that… (book=ulysses&ch=15&p=219)
- G (book=ulysses&ch=15&p=391)
- X (book=ulysses&ch=16&p=718)

### James K. Polk

**Inaugural Address**: 2 kept of 3

- K: By the theory of our Government majorities rule, but this right is not an arbitrary or unlimited one. It is a right to be exercised in subordination to the Constitution and in conformity to it. One great object of the Constitution was to restrain majorities from oppressing minorities or encroaching upon their just rights. ([book=inaugural-address-1845&ch=0&p=9](/read/?book=inaugural-address-1845&ch=0&p=9))
- S: Foreign powers do not seem to appreciate… (book=inaugural-address-1845&ch=2&p=1)
- K: Although in our country the Chief Magistrate must almost of necessity be chosen by a party and stand pledged to its principles and measures, yet in his official action he should not be the President of a part only, but of the whole people of the United States. ([book=inaugural-address-1845&ch=2&p=8](/read/?book=inaugural-address-1845&ch=2&p=8))

### Jane Addams

**Twenty Years at Hull House**: 1 kept of 4

- S: I believe I have never since wanted… (book=twenty-years-at-hull-house&ch=0&p=31)
- K: In his own way each man must struggle, lest the moral law become a far-off abstraction utterly separated from his active life. ([book=twenty-years-at-hull-house&ch=3&p=5](/read/?book=twenty-years-at-hull-house&ch=3&p=5))
- S: It must be grounded in a philosophy… (book=twenty-years-at-hull-house&ch=5&p=55)
- P: That which may have sounded like righteous… (book=twenty-years-at-hull-house&ch=15&p=73)

### Jane Austen

**Emma**: 7 kept of 21

- S: Emma Woodhouse, handsome, clever, and rich, with… (book=emma&ch=0&p=0)
- S: Where shall we see a better daughter,… (book=emma&ch=4&p=29)
- S: I lay it down as a general… (book=emma&ch=6&p=21)
- S: Better be without sense, than misapply it… (book=emma&ch=7&p=57)
- K: One half of the world cannot understand the pleasures of the other. ([book=emma&ch=8&p=117](/read/?book=emma&ch=8&p=117))
- S: Ah! my poor dear child, the truth… (book=emma&ch=11&p=39)
- S: It was a delightful visit;—perfect, in being… (book=emma&ch=12&p=0)
- K: Nobody, who has not been in the interior of a family, can say what the difficulties of any individual of that family may be. ([book=emma&ch=17&p=16](/read/?book=emma&ch=17&p=16))
- K: It is such a happiness when good people get together—and they always do. ([book=emma&ch=20&p=43](/read/?book=emma&ch=20&p=43))
- S: Harriet was one of those, who, having… (book=emma&ch=21&p=15)
- K: What is right to be done cannot be done too soon. ([book=emma&ch=22&p=55](/read/?book=emma&ch=22&p=55))
- K: There is safety in reserve, but no attraction. One cannot love a reserved person. ([book=emma&ch=23&p=54](/read/?book=emma&ch=23&p=54))
- K: A mind lively and at ease, can do with seeing nothing, and can see nothing that does not answer. ([book=emma&ch=26&p=25](/read/?book=emma&ch=26&p=25))
- S: Ah! that ball!—why did we wait for… (book=emma&ch=29&p=20)
- S: Indeed, I am very sorry to be… (book=emma&ch=29&p=21)
- S: Jane Fairfax is a very charming young… (book=emma&ch=32&p=49)
- S: Young ladies should take care of themselves.—Young… (book=emma&ch=33&p=30)
- S: She liked his open manners, but a… (book=emma&ch=37&p=5)
- S: Can you trust me with such flatterers?—Does… (book=emma&ch=37&p=72)
- S: Her way was clear, though not quite… (book=emma&ch=48&p=49)
- K: One man’s style must not be the rule of another’s. ([book=emma&ch=50&p=8](/read/?book=emma&ch=50&p=8))

**Mansfield Park**: 9 kept of 13

- K: An engaged woman is always more agreeable than a disengaged. She is satisfied with herself. Her cares are over, and she feels that she may exert all her powers of pleasing without suspicion. All is safe with a lady engaged: no harm can be done. ([book=mansfield-park&ch=4&p=14](/read/?book=mansfield-park&ch=4&p=14))
- K: Selfishness must always be forgiven, you know, because there is no hope of a cure. ([book=mansfield-park&ch=6&p=31](/read/?book=mansfield-park&ch=6&p=31))
- K: Oh! do not attack me with your watch. A watch is always too fast or too slow. I cannot be dictated to by a watch. ([book=mansfield-park&ch=8&p=83](/read/?book=mansfield-park&ch=8&p=83))
- K: I speak what appears to me the general opinion; and where an opinion is general, it is usually correct. ([book=mansfield-park&ch=10&p=31](/read/?book=mansfield-park&ch=10&p=31))
- S: It is a lovely night, and they… (book=mansfield-park&ch=10&p=45)
- K: Nothing amuses me more than the easy manner with which everybody settles the abundance of those who have a great deal less than themselves. ([book=mansfield-park&ch=22&p=77](/read/?book=mansfield-park&ch=22&p=77))
- S: The enthusiasm of a woman’s love is… (book=mansfield-park&ch=26&p=28)
- S: The gentleness, modesty, and sweetness of her… (book=mansfield-park&ch=29&p=21)
- K: I cannot think well of a man who sports with any woman’s feelings; and there may often be a great deal more suffered than a stander-by can judge of. ([book=mansfield-park&ch=35&p=45](/read/?book=mansfield-park&ch=35&p=45))
- K: We have all a better guide in ourselves, if we would attend to it, than any other person can be. ([book=mansfield-park&ch=41&p=33](/read/?book=mansfield-park&ch=41&p=33))
- K: There is nothing like employment, active indispensable employment, for relieving sorrow. Employment, even melancholy, may dispel melancholy, and her occupations were hopeful. ([book=mansfield-park&ch=45&p=39](/read/?book=mansfield-park&ch=45&p=39))
- S: Her eye fell everywhere on lawns and… (book=mansfield-park&ch=45&p=58)
- K: Let other pens dwell on guilt and misery. I quit such odious subjects as soon as I can, impatient to restore everybody, not greatly in fault themselves, to tolerable comfort, and to have done with all the rest. ([book=mansfield-park&ch=47&p=0](/read/?book=mansfield-park&ch=47&p=0))

**Northanger Abbey**: 4 kept of 12

- S: But Mrs. Morland knew so little of… (book=northanger-abbey&ch=1&p=2)
- S: Mrs. Allen was one of that numerous… (book=northanger-abbey&ch=1&p=11)
- S: As for admiration, it was always very… (book=northanger-abbey&ch=1&p=13)
- K: Let us leave it to the Reviewers to abuse such effusions of fancy at their leisure, and over every new novel to talk in threadbare strains of the trash with which the press now groans. Let us not desert one another; we are an injured body. ([book=northanger-abbey&ch=4&p=12](/read/?book=northanger-abbey&ch=4&p=12))
- S: Miss Morland, no one can think more… (book=northanger-abbey&ch=13&p=62)
- K: No man is offended by another man’s admiration of the woman he loves; it is the woman only who can make it a torment. ([book=northanger-abbey&ch=18&p=18](/read/?book=northanger-abbey&ch=18&p=18))
- S: It is probable that she will neither… (book=northanger-abbey&ch=18&p=22)
- K: Nay, if it is to be guesswork, let us all guess for ourselves. To be guided by secondhand conjecture is pitiful. The premises are before you. ([book=northanger-abbey&ch=18&p=32](/read/?book=northanger-abbey&ch=18&p=32))
- S: I will not say, ‘Do not be… (book=northanger-abbey&ch=18&p=35)
- S: A very short trial convinced her that… (book=northanger-abbey&ch=19&p=15)
- K: The mere habit of learning to love is the thing; and a teachableness of disposition in a young lady is a great blessing. ([book=northanger-abbey&ch=21&p=16](/read/?book=northanger-abbey&ch=21&p=16))
- S: His departure gave Catherine the first experimental… (book=northanger-abbey&ch=27&p=0)

**Persuasion**: 3 kept of 14

- S: Vanity was the beginning and the end… (book=persuasion&ch=0&p=7)
- K: How quick come the reasons for approving what we like! ([book=persuasion&ch=1&p=25](/read/?book=persuasion&ch=1&p=25))
- S: She had been forced into prudence in… (book=persuasion&ch=3&p=22)
- S: Anne hoped she had outlived the age… (book=persuasion&ch=5&p=38)
- S: Now they were as strangers; nay, worse… (book=persuasion&ch=7&p=5)
- S: But I hate to hear you talking… (book=persuasion&ch=7&p=52)
- S: His cold politeness, his ceremonious grace, were… (book=persuasion&ch=7&p=71)
- S: He could not forgive her, but he… (book=persuasion&ch=9&p=61)
- S: It was a remainder of former sentiment;… (book=persuasion&ch=9&p=63)
- K: One man’s ways may be as good as another’s, but we all like our own best. ([book=persuasion&ch=12&p=37](/read/?book=persuasion&ch=12&p=37))
- S: She left it to himself to recollect,… (book=persuasion&ch=16&p=37)
- S: Upon Lady Russell’s appearance soon afterwards, the… (book=persuasion&ch=19&p=27)
- S: If I was wrong in yielding to… (book=persuasion&ch=22&p=98)
- K: I must learn to brook being happier than I deserve. ([book=persuasion&ch=22&p=116](/read/?book=persuasion&ch=22&p=116))

**Pride and Prejudice**: 12 kept of 71

- S: She was a woman of mean understanding,… (book=pride-and-prejudice&ch=0&p=33)
- S: She is a selfish, hypocritical woman, and… (book=pride-and-prejudice&ch=1&p=4)
- S: What say you, Mary? for you are… (book=pride-and-prejudice&ch=1&p=17)
- S: Nothing could be more delightful! To be… (book=pride-and-prejudice&ch=2&p=1)
- S: She is tolerable; but not handsome enough… (book=pride-and-prejudice&ch=2&p=17)
- S: But that is one great difference between… (book=pride-and-prejudice&ch=3&p=4)
- S: Affectation of candour is common enough;—one meets… (book=pride-and-prejudice&ch=3&p=8)
- S: Bingley was by no means deficient, but… (book=pride-and-prejudice&ch=3&p=17)
- K: But if a woman is partial to a man, and does not endeavour to conceal it, he must find it out. ([book=pride-and-prejudice&ch=5&p=8](/read/?book=pride-and-prejudice&ch=5&p=8))
- S: Mary had neither genius nor taste; and… (book=pride-and-prejudice&ch=5&p=31)
- S: Your conjecture is totally wrong, I assure… (book=pride-and-prejudice&ch=5&p=56)
- K: A lady’s imagination is very rapid; it jumps from admiration to love, from love to matrimony in a moment. ([book=pride-and-prejudice&ch=5&p=60](/read/?book=pride-and-prejudice&ch=5&p=60))
- S: This is the only point, I flatter… (book=pride-and-prejudice&ch=6&p=12)
- S: I never wish to leave it; and… (book=pride-and-prejudice&ch=8&p=24)
- K: Everything nourishes what is strong already. But if it be only a slight, thin sort of inclination, I am convinced that one good sonnet will starve it entirely away. ([book=pride-and-prejudice&ch=8&p=37](/read/?book=pride-and-prejudice&ch=8&p=37))
- K: My ideas flow so rapidly that I have not time to express them—by which means my letters sometimes convey no ideas at all to my correspondents. ([book=pride-and-prejudice&ch=9&p=22](/read/?book=pride-and-prejudice&ch=9&p=22))
- K: The power of doing anything with quickness is always much prized by the possessor, and often without any attention to the imperfection of the performance. ([book=pride-and-prejudice&ch=9&p=26](/read/?book=pride-and-prejudice&ch=9&p=26))
- S: You expect me to account for opinions… (book=pride-and-prejudice&ch=9&p=33)
- S: She hardly knew how to suppose that… (book=pride-and-prejudice&ch=9&p=47)
- S: I have made no such pretension. I… (book=pride-and-prejudice&ch=10&p=31)
- S: Mr. Collins had only to change from… (book=pride-and-prejudice&ch=14&p=5)
- S: I had not thought Mr. Darcy so… (book=pride-and-prejudice&ch=15&p=38)
- S: We are each of an unsocial, taciturn… (book=pride-and-prejudice&ch=17&p=19)
- S: Mr. Wickham is blessed with such happy… (book=pride-and-prejudice&ch=17&p=24)
- S: I am sorry you think so; but… (book=pride-and-prejudice&ch=17&p=34)
- S: I remember hearing you once say, Mr.… (book=pride-and-prejudice&ch=17&p=37)
- K: It is particularly incumbent on those who never change their opinion, to be secure of judging properly at first. ([book=pride-and-prejudice&ch=17&p=41](/read/?book=pride-and-prejudice&ch=17&p=41))
- S: That will do extremely well, child. You… (book=pride-and-prejudice&ch=17&p=90)
- S: Perhaps not the less so from feeling… (book=pride-and-prejudice&ch=19&p=31)
- S: Mr. Bennet’s emotions were much more tranquil… (book=pride-and-prejudice&ch=22&p=7)
- S: Miss Bennet was the only creature who… (book=pride-and-prejudice&ch=23&p=39)
- S: We do not suffer by accident. It… (book=pride-and-prejudice&ch=24&p=9)
- S: I never saw a more promising inclination.… (book=pride-and-prejudice&ch=24&p=11)
- K: Could there be finer symptoms? Is not general incivility the very essence of love? ([book=pride-and-prejudice&ch=24&p=11](/read/?book=pride-and-prejudice&ch=24&p=11))
- S: I expected at least that the pigs… (book=pride-and-prejudice&ch=27&p=21)
- S: She looks sickly and cross. Yes, she… (book=pride-and-prejudice&ch=27&p=25)
- S: She had heard nothing of Lady Catherine… (book=pride-and-prejudice&ch=28&p=8)
- K: There is a stubbornness about me that never can bear to be frightened at the will of others. My courage always rises with every attempt to intimidate me. ([book=pride-and-prejudice&ch=30&p=18](/read/?book=pride-and-prejudice&ch=30&p=18))
- S: In vain have I struggled. It will… (book=pride-and-prejudice&ch=33&p=6)
- S: In spite of her deeply-rooted dislike, she… (book=pride-and-prejudice&ch=33&p=9)
- S: He spoke of apprehension and anxiety, but… (book=pride-and-prejudice&ch=33&p=10)
- S: You dare not, you cannot deny that… (book=pride-and-prejudice&ch=33&p=19)
- S: I have no wish of denying that… (book=pride-and-prejudice&ch=33&p=22)
- S: This is the estimation in which you… (book=pride-and-prejudice&ch=33&p=29)
- S: You are mistaken, Mr. Darcy, if you… (book=pride-and-prejudice&ch=33&p=33)
- S: You have said quite enough, madam. I… (book=pride-and-prejudice&ch=33&p=38)
- S: She read, with an eagerness which hardly… (book=pride-and-prejudice&ch=35&p=2)
- K: There certainly was some great mismanagement in the education of those two young men. One has got all the goodness, and the other all the appearance of it. ([book=pride-and-prejudice&ch=39&p=15](/read/?book=pride-and-prejudice&ch=39&p=15))
- K: One may be continually abusive without saying anything just; but one cannot be always laughing at a man without now and then stumbling on something witty. ([book=pride-and-prejudice&ch=39&p=17](/read/?book=pride-and-prejudice&ch=39&p=17))
- S: Well, my comfort is, I am sure… (book=pride-and-prejudice&ch=39&p=33)
- S: This is not the sort of happiness… (book=pride-and-prejudice&ch=41&p=2)
- S: It was consequently necessary to name some… (book=pride-and-prejudice&ch=41&p=8)
- S: They agree with me in apprehending that… (book=pride-and-prejudice&ch=47&p=18)
- S: No, Lizzy, let me once in my… (book=pride-and-prejudice&ch=47&p=32)
- S: Mrs. Bennet had no turn for economy,… (book=pride-and-prejudice&ch=49&p=4)
- S: But how little of permanent happiness could… (book=pride-and-prejudice&ch=49&p=25)
- S: It was reasonable that he should feel… (book=pride-and-prejudice&ch=51&p=30)
- S: It was painful, exceedingly painful, to know… (book=pride-and-prejudice&ch=51&p=31)
- S: But the wife of Mr. Darcy must… (book=pride-and-prejudice&ch=55&p=49)
- S: He is a gentleman; I am a… (book=pride-and-prejudice&ch=55&p=55)
- S: I am only resolved to act in… (book=pride-and-prejudice&ch=55&p=74)
- S: Elizabeth had never been more at a… (book=pride-and-prejudice&ch=56&p=33)
- S: You are too generous to trifle with… (book=pride-and-prejudice&ch=57&p=7)
- S: The happiness which this reply produced was… (book=pride-and-prejudice&ch=57&p=9)
- S: They walked on, without knowing in what… (book=pride-and-prejudice&ch=57&p=11)
- S: The conduct of neither, if strictly examined,… (book=pride-and-prejudice&ch=57&p=17)
- S: You thought me then devoid of every… (book=pride-and-prejudice&ch=57&p=20)
- K: Think only of the past as its remembrance gives you pleasure. ([book=pride-and-prejudice&ch=57&p=27](/read/?book=pride-and-prejudice&ch=57&p=27))
- S: How soon any other wishes introduced themselves… (book=pride-and-prejudice&ch=57&p=38)
- S: It has been coming on so gradually,… (book=pride-and-prejudice&ch=58&p=16)
- K: I cannot fix on the hour, or the spot, or the look, or the words, which laid the foundation. It is too long ago. I was in the middle before I knew that I had begun. ([book=pride-and-prejudice&ch=59&p=1](/read/?book=pride-and-prejudice&ch=59&p=1))

**Sense and Sensibility**: 2 kept of 16

- S: He was not an ill-disposed young man,… (book=sense-and-sensibility&ch=0&p=11)
- S: No sooner was his father’s funeral over,… (book=sense-and-sensibility&ch=0&p=14)
- S: They gave themselves up wholly to their… (book=sense-and-sensibility&ch=0&p=20)
- S: He was not handsome, and his manners… (book=sense-and-sensibility&ch=2&p=8)
- S: The idea however started by her, was… (book=sense-and-sensibility&ch=11&p=32)
- S: Marianne would have thought herself very inexcusable… (book=sense-and-sensibility&ch=15&p=0)
- K: I never wish to offend, but I am so foolishly shy, that I often seem negligent, when I am only kept back by my natural awkwardness. ([book=sense-and-sensibility&ch=16&p=43](/read/?book=sense-and-sensibility&ch=16&p=43))
- K: Shyness is only the effect of a sense of inferiority in some way or other. If I could persuade myself that my manners were perfectly easy and graceful, I should not be shy. ([book=sense-and-sensibility&ch=16&p=45](/read/?book=sense-and-sensibility&ch=16&p=45))
- S: As it was impossible, however, now to… (book=sense-and-sensibility&ch=20&p=3)
- S: Sir John was delighted; for to a… (book=sense-and-sensibility&ch=24&p=26)
- S: There was a kind of cold hearted… (book=sense-and-sensibility&ch=33&p=1)
- S: Elinor agreed to it all, for she… (book=sense-and-sensibility&ch=35&p=36)
- S: Elinor was to be the comforter of… (book=sense-and-sensibility&ch=36&p=22)
- S: His own enjoyment, or his own ease,… (book=sense-and-sensibility&ch=46&p=14)
- S: I suppose you know, ma’am, that Mr.… (book=sense-and-sensibility&ch=46&p=29)
- S: The whole of Lucy’s behaviour in the… (book=sense-and-sensibility&ch=49&p=14)

### Jean Toomer

**Cane**: 0 kept of 3

- S: Black horses drive a mower through the… (book=cane&ch=1&p=0)
- S: Old folks were startled, and it soon… (book=cane&ch=2&p=1)
- S: O singers, resinous and soft your songs… (book=cane&ch=8&p=6)

### Jimmy Carter

**Farewell Address**: 4 kept of 8

- S: Within our system of government every American… (book=carter-farewell-address&ch=0&p=6)
- S: In an all-out nuclear war, more destructive… (book=carter-farewell-address&ch=0&p=18)
- K: The shadows that fail across the future are cast not only by the kinds of weapons we have built, but by the kind of world we will either nourish or neglect. ([book=carter-farewell-address&ch=0&p=22](/read/?book=carter-farewell-address&ch=0&p=22))
- S: Acknowledging the physical realities of our planet… (book=carter-farewell-address&ch=0&p=24)
- K: The struggle for human rights overrides all differences of color, nation or language. ([book=carter-farewell-address&ch=0&p=26](/read/?book=carter-farewell-address&ch=0&p=26))
- K: The love of liberty is a common blood that flows in our American veins. ([book=carter-farewell-address&ch=0&p=30](/read/?book=carter-farewell-address&ch=0&p=30))
- S: The battle for human rights — at… (book=carter-farewell-address&ch=0&p=31)
- K: We must never yield to this temptation. Our American values are not luxuries but necessities — not the salt in our bread but the bread itself. ([book=carter-farewell-address&ch=0&p=34](/read/?book=carter-farewell-address&ch=0&p=34))

**Inaugural Address**: 0 kept of 1

- S: The world itself is now dominated by… (book=inaugural-address-1977&ch=0&p=16)

**The Crisis of Confidence**: 2 kept of 6

- S: We’ve always had a faith that the… (book=the-crisis-of-confidence&ch=0&p=34)
- S: We always believed that we were part… (book=the-crisis-of-confidence&ch=0&p=35)
- K: In a nation that was proud of hard work, strong families, close-knit communities, and our faith in God, too many of us now tend to worship self-indulgence and consumption. Human identity is no longer defined by what one does, but by what one owns. ([book=the-crisis-of-confidence&ch=0&p=36](/read/?book=the-crisis-of-confidence&ch=0&p=36))
- K: We’ve learned that piling up material goods cannot fill the emptiness of lives which have no confidence or purpose. ([book=the-crisis-of-confidence&ch=0&p=36](/read/?book=the-crisis-of-confidence&ch=0&p=36))
- S: We are at a turning point in… (book=the-crisis-of-confidence&ch=1&p=4)
- S: All the traditions of our past, all… (book=the-crisis-of-confidence&ch=1&p=5)

### Joe Biden

**Address to a Joint Session of Congress**: 0 kept of 1

- S: We will see more technological change —… (book=address-to-congress-2021&ch=1&p=30)

**Inaugural Address**: 0 kept of 1

- S: Can I keep my health care? Can… (book=inaugural-address-2021&ch=1&p=3)

**State of the Union Address**: 0 kept of 1

- S: Tonight — tonight we meet as Democrats,… (book=state-of-the-union-2022&ch=0&p=1)

### Joel Barlow

**The Columbiad**: 0 kept of 1

- S: Then let thy steadfast soul no more… (book=the-columbiad&ch=9&p=78)

### John Adams

**Inaugural Address**: 0 kept of 2

- P: What other form of government, indeed, can… (book=inaugural-address-1797&ch=0&p=6)
- S: And may that Being who is supreme… (book=inaugural-address-1797&ch=0&p=13)

### John Buchan

**The Thirty-Nine Steps**: 0 kept of 6

- S: There was a tray of drinks on… (book=39-steps&ch=0&p=16)
- G (book=39-steps&ch=0&p=28)
- S: The men who knew that he knew… (book=39-steps&ch=1&p=3)
- S: I am an ordinary sort of fellow,… (book=39-steps&ch=1&p=8)
- S: My thoughts hovered over all varieties of… (book=39-steps&ch=5&p=3)
- S: It was a soft breathless June morning,… (book=39-steps&ch=7&p=12)

**Huntingtower**: 0 kept of 2

- P: They’ve all kind of accents, but you… (book=huntingtower&ch=2&p=42)
- S: It was as if he were watching… (book=huntingtower&ch=6&p=86)

**Midwinter**: 2 kept of 4

- S: I am nothing—a will-o’-the-wisp at your service—a… (book=midwinter&ch=0&p=79)
- K: But I would remind you that loyalty and religion have many meanings, and self-interest is a skilled interpreter. ([book=midwinter&ch=0&p=110](/read/?book=midwinter&ch=0&p=110))
- K: What can stand against loyalty? It is the faith that moves mountains. ([book=midwinter&ch=9&p=99](/read/?book=midwinter&ch=9&p=99))
- S: Too young for wife, too old for… (book=midwinter&ch=16&p=20)

**The Powerhouse**: 2 kept of 8

- S: I must get off for a bit,… (book=the-powerhouse&ch=0&p=5)
- S: To be watchful, I decided, was my… (book=the-powerhouse&ch=0&p=56)
- K: But civilisation needs more than the law to hold it together. You see all mankind are not equally willing to accept as divine justice what is called human law. ([book=the-powerhouse&ch=2&p=45](/read/?book=the-powerhouse&ch=2&p=45))
- K: You think that a wall as solid as the earth separates civilisation from barbarism. I tell you the division is a thread, a sheet of glass. A touch here, a push there, and you bring back the reign of Saturn. ([book=the-powerhouse&ch=2&p=49](/read/?book=the-powerhouse&ch=2&p=49))
- S: You may hear people say that submarines… (book=the-powerhouse&ch=2&p=73)
- S: You see only the productions of second-rate… (book=the-powerhouse&ch=2&p=75)
- S: But if those extra-social brains are so… (book=the-powerhouse&ch=2&p=85)
- S: I felt myself in the presence of… (book=the-powerhouse&ch=7&p=58)

### John Bunyan

**The Pilgrim’s Progress**: 1 kept of 6

- S: Now I saw in my dream, that… (book=the-pilgrims-progress&ch=0&p=226)
- S: Every fat must stand upon its own… (book=the-pilgrims-progress&ch=0&p=234)
- S: The man made answer, saying, I am… (book=the-pilgrims-progress&ch=1&p=840)
- K: Who so beset him round / With dismal stories, / Do but themselves confound. / His strength the more is; / No lion can him fright, / He’ll with a giant fight; / But he will have a right / To be a pilgrim. ([book=the-pilgrims-progress&ch=1&p=900](/read/?book=the-pilgrims-progress&ch=1&p=900))
- S: The last words of Mr. Honest were,… (book=the-pilgrims-progress&ch=1&p=984)
- S: My sword I give to him that… (book=the-pilgrims-progress&ch=1&p=986)

### John Dewey

**Democracy and Education**: 13 kept of 36

- S: We are thus compelled to recognize that… (book=democracy-and-education&ch=1&p=8)
- S: Giving and taking of orders modifies action… (book=democracy-and-education&ch=1&p=10)
- S: The way our group or class does… (book=democracy-and-education&ch=6&p=3)
- S: But the explanation is that their modes… (book=democracy-and-education&ch=6&p=4)
- K: A possibility of continuing progress is opened up by the fact that in learning one act, methods are developed good for use in other situations. Still more important is the fact that the human being acquires a habit of learning. He learns to learn. ([book=democracy-and-education&ch=14&p=26](/read/?book=democracy-and-education&ch=14&p=26))
- S: Particularly is it true that a society… (book=democracy-and-education&ch=26&p=2)
- K: Society is one word, but many things. Men associate together in all kinds of ways and for all kinds of purposes. One man is concerned in a multitude of diverse groups, in which his associates may be quite different. It often seems as if they had nothing in common except that they are modes of associated life. ([book=democracy-and-education&ch=27&p=0](/read/?book=democracy-and-education&ch=27&p=0))
- S: But when we look at the facts… (book=democracy-and-education&ch=27&p=4)
- S: Family life may be marked by exclusiveness,… (book=democracy-and-education&ch=27&p=6)
- S: The problem is to extract the desirable… (book=democracy-and-education&ch=27&p=8)
- P: In order to have a large number… (book=democracy-and-education&ch=27&p=16)
- S: Upon the educational side, we note first… (book=democracy-and-education&ch=28&p=2)
- K: A democracy is more than a form of government; it is primarily a mode of associated living, of conjoint communicated experience. ([book=democracy-and-education&ch=28&p=4](/read/?book=democracy-and-education&ch=28&p=4))
- S: But after greater individualization on one hand,… (book=democracy-and-education&ch=28&p=8)
- K: A society which is mobile, which is full of channels for the distribution of a change occurring anywhere, must see to it that its members are educated to personal initiative and adaptability. ([book=democracy-and-education&ch=28&p=9](/read/?book=democracy-and-education&ch=28&p=9))
- S: An education could be given which would… (book=democracy-and-education&ch=29&p=7)
- S: It would be impossible to find a… (book=democracy-and-education&ch=29&p=9)
- S: Education in accord with nature was thought… (book=democracy-and-education&ch=30&p=7)
- K: The first step in freeing men from external chains was to emancipate them from the internal chains of false beliefs and ideals. ([book=democracy-and-education&ch=30&p=7](/read/?book=democracy-and-education&ch=30&p=7))
- S: But even Pestalozzi saw that any effective… (book=democracy-and-education&ch=31&p=2)
- K: Nature offers simply the germs which education is to develop and perfect. The peculiarity of truly human life is that man has to create himself by his own voluntary efforts; he has to make himself a truly moral, rational, and free being. This creative effort is carried on by the educational activities of slow generations. ([book=democracy-and-education&ch=31&p=14](/read/?book=democracy-and-education&ch=31&p=14))
- K: Each generation is inclined to educate its young so as to get along in the present world instead of with a view to the proper end of education: the promotion of the best possible realization of humanity as humanity. ([book=democracy-and-education&ch=31&p=15](/read/?book=democracy-and-education&ch=31&p=15))
- S: The ideal may seem remote of execution,… (book=democracy-and-education&ch=31&p=34)
- K: An undesirable society, in other words, is one which internally and externally sets up barriers to free intercourse and communication of experience. ([book=democracy-and-education&ch=32&p=1](/read/?book=democracy-and-education&ch=32&p=1))
- K: Men’s fundamental attitudes toward the world are fixed by the scope and qualities of the activities in which they partake. ([book=democracy-and-education&ch=43&p=0](/read/?book=democracy-and-education&ch=43&p=0))
- K: But all thinking is research, and all research is native, original, with him who carries it on, even if everybody else in the world already is sure of what he is still looking for. ([book=democracy-and-education&ch=46&p=21](/read/?book=democracy-and-education&ch=46&p=21))
- K: Imposing an alleged uniform general method upon everybody breeds mediocrity in all but the very exceptional. And measuring originality by deviation from the mass breeds eccentricity in them. ([book=democracy-and-education&ch=51&p=17](/read/?book=democracy-and-education&ch=51&p=17))
- S: Partiality is, as we have seen, an… (book=democracy-and-education&ch=52&p=12)
- K: Knowledge is humanistic in quality not because it is about human products in the past, but because of what it does in liberating human intelligence and human sympathy. Any subject matter which accomplishes this result is humane, and any subject matter which does not accomplish it is not even educational. ([book=democracy-and-education&ch=70&p=11](/read/?book=democracy-and-education&ch=70&p=11))
- S: But it is still usual to regard… (book=democracy-and-education&ch=73&p=31)
- S: The educative value of manual activities and… (book=democracy-and-education&ch=73&p=35)
- S: Various epochs of the past have had… (book=democracy-and-education&ch=75&p=24)
- S: But every subject at some phase of… (book=democracy-and-education&ch=76&p=4)
- S: The problem of education in a democratic… (book=democracy-and-education&ch=79&p=4)
- S: The development of science has produced an… (book=democracy-and-education&ch=87&p=25)
- K: To find out what one is fitted to do and to secure an opportunity to do it is the key to happiness. ([book=democracy-and-education&ch=94&p=1](/read/?book=democracy-and-education&ch=94&p=1))

**Human Nature and Conduct**: 0 kept of 1

- S: While they denounce as subversive anarchy signs… (book=human-nature-and-conduct&ch=3&p=41)

### John Donne

**Songs and Sonnets, Woman’s Constancy**: 0 kept of 1

- S: Or, your own end to justify, /… (book=poetry-donne&ch=2&p=1)

**Songs and Sonnets, The Sun Rising**: 0 kept of 1

- S: Shine here to us, and thou art… (book=poetry-donne&ch=4&p=2)

**Songs and Sonnets, Love’s Usury**: 0 kept of 1

- S: Let me think any rival’s letter mine,… (book=poetry-donne&ch=6&p=1)

**Songs and Sonnets, The Triple Fool**: 0 kept of 1

- S: Both are increasèd by such songs, /… (book=poetry-donne&ch=8&p=1)

**Songs and Sonnets, A Fever**: 0 kept of 2

- S: O! Do not die, for I shall… (book=poetry-donne&ch=12&p=0)
- S: O wrangling schools, that search what fire… (book=poetry-donne&ch=12&p=3)

**Songs and Sonnets, Air and Angels**: 0 kept of 1

- S: Extreme, and scattering bright, can love inhere;… (book=poetry-donne&ch=13&p=3)

**Songs and Sonnets, Break of Day: ’Tis True, ’Tis Day; What Though It Be?**: 1 kept of 1

- K: He which hath business, and makes love, doth do / Such wrong, as when a married man doth woo. ([book=poetry-donne&ch=14&p=2](/read/?book=poetry-donne&ch=14&p=2))

**Songs and Sonnets, A Nocturnal Upon St. Lucy’s Day, Being the Shortest Day**: 0 kept of 1

- S: Study me then, you who shall lovers… (book=poetry-donne&ch=29&p=1)

**Songs and Sonnets, The Ecstacy**: 0 kept of 3

- S: Where, like a pillow on a bed,… (book=poetry-donne&ch=35&p=0)
- S: So to engraft our hands, as yet… (book=poetry-donne&ch=35&p=2)
- S: So must pure lovers’ souls descend /… (book=poetry-donne&ch=35&p=16)

**Songs and Sonnets, The Funeral**: 0 kept of 1

- S: Whoever Comes to shroud me, do not… (book=poetry-donne&ch=39&p=0)

**Songs and Sonnets, The Blossom**: 0 kept of 1

- S: Well then, stay here; but know, /… (book=poetry-donne&ch=40&p=3)

**Epigrams, Antiquary**: 0 kept of 1

- S: If in his study he hath so… (book=poetry-donne&ch=65&p=0)

**Epigrams, Phryne**: 1 kept of 1

- K: Thy flattering picture, Phryne, is like thee, / Only in this, that you both painted be. ([book=poetry-donne&ch=67&p=0](/read/?book=poetry-donne&ch=67&p=0))

**Elegies, Elegy VIII: The Comparison**: 0 kept of 1

- S: As a worm sucking an envenom’d sore?… (book=poetry-donne&ch=81&p=4)

**Elegies, Elegy XII: His Parting from Her**: 0 kept of 1

- S: Time shall not lose our passages; the… (book=poetry-donne&ch=85&p=7)

**Elegies, Elegy XVI: On His Mistress**: 0 kept of 1

- S: Nurse, O! my love is slain; I… (book=poetry-donne&ch=89&p=4)

**Elegies, Elegy XVII: Variety**: 1 kept of 1

- K: The heavens rejoice in motion; why should I / Abjure my so much loved variety, / And not with many youth and love divide? ([book=poetry-donne&ch=90&p=0](/read/?book=poetry-donne&ch=90&p=0))

**Elegies, Elegy XIX: To His Mistress Going to Bed**: 0 kept of 3

- S: In such white robes heaven’s angels used… (book=poetry-donne&ch=92&p=2)
- X (book=poetry-donne&ch=92&p=3)
- S: Full nakedness! All joys are due to… (book=poetry-donne&ch=92&p=4)

**Satires, Satire I**: 0 kept of 1

- S: Shall I leave all this constant company,… (book=poetry-donne&ch=98&p=0)

**Letters to Several Personages, To the Countess of Bedford: You Have Refined Me, and to Worthiest Things**: 0 kept of 1

- S: Madam— / You have refined me, and… (book=poetry-donne&ch=112&p=0)

**Infinitati Sacrum: Metempsychosis, The Progress of the Soul**: 0 kept of 1

- S: I sing the progress of a deathless… (book=poetry-donne&ch=155&p=1)

**Divine Poems, Nativity**: 0 kept of 1

- S: Immensity, cloister’d in thy dear womb, /… (book=poetry-donne&ch=159&p=0)

**Divine Poems, Holy Sonnets**: 0 kept of 2

- S: What if this present were the world’s… (book=poetry-donne&ch=177&p=0)
- S: Show me dear Christ, thy spouse, so… (book=poetry-donne&ch=182&p=0)

**Divine Poems, A Hymn to Christ, at the Author’s Last Going Into Germany**: 0 kept of 2

- S: Nor Thou nor Thy religion dost control… (book=poetry-donne&ch=192&p=2)
- S: Seal then this bill of my divorce… (book=poetry-donne&ch=192&p=3)

### John F. Kennedy

**A Strategy of Peace**: 8 kept of 13

- K: I speak of peace, therefore, as the necessary rational end of rational men. I realize the pursuit of peace is not as dramatic as the pursuit of war—and frequently the words of the pursuers fall on deaf ears. But we have no more urgent task. ([book=a-strategy-of-peace&ch=0&p=8](/read/?book=a-strategy-of-peace&ch=0&p=8))
- S: And every graduate of this school, every… (book=a-strategy-of-peace&ch=0&p=9)
- K: First: Examine our attitude toward peace itself. Too many of us think it is impossible. Too many think it is unreal. But that is a dangerous, defeatist belief. It leads to the conclusion that war is inevitable—that mankind is doomed—that we are gripped by forces we cannot control. ([book=a-strategy-of-peace&ch=0&p=10](/read/?book=a-strategy-of-peace&ch=0&p=10))
- K: Our problems are manmade—therefore, they can be solved by man. And man can be as big as he wants. No problem of human destiny is beyond human beings. ([book=a-strategy-of-peace&ch=0&p=11](/read/?book=a-strategy-of-peace&ch=0&p=11))
- K: Genuine peace must be the product of many nations, the sum of many acts. It must be dynamic, not static, changing to meet the challenge of each new generation. For peace is a process—a way of solving problems. ([book=a-strategy-of-peace&ch=0&p=13](/read/?book=a-strategy-of-peace&ch=0&p=13))
- K: World peace, like community peace, does not require that each man love his neighbor—it requires only that they live together in mutual tolerance, submitting their disputes to a just and peaceful settlement. ([book=a-strategy-of-peace&ch=0&p=14](/read/?book=a-strategy-of-peace&ch=0&p=14))
- K: We must deal with the world as it is, and not as it might have been had the history of the last eighteen years been different. ([book=a-strategy-of-peace&ch=1&p=1](/read/?book=a-strategy-of-peace&ch=1&p=1))
- S: And above all, while defending our own… (book=a-strategy-of-peace&ch=1&p=2)
- K: For we can seek a relaxion of tensions without relaxing our guard. ([book=a-strategy-of-peace&ch=1&p=4](/read/?book=a-strategy-of-peace&ch=1&p=4))
- S: And, for our part, we do not… (book=a-strategy-of-peace&ch=1&p=4)
- K: We are unwilling to impose our system on any unwilling people—but we are willing and able to engage in peaceful competition with any people on earth. ([book=a-strategy-of-peace&ch=1&p=4](/read/?book=a-strategy-of-peace&ch=1&p=4))
- S: The Communist drive to impose their political… (book=a-strategy-of-peace&ch=1&p=8)
- S: Finally, my fellow Americans, let us examine… (book=a-strategy-of-peace&ch=1&p=15)

**Address on Civil Rights**: 2 kept of 2

- K: In a time of domestic crisis men of good will and generosity should be able to unite regardless of party or politics. ([book=address-on-civil-rights&ch=0&p=7](/read/?book=address-on-civil-rights&ch=0&p=7))
- K: This is one country. It has become one country because all of us and all the people who came here had an equal chance to develop their talents. ([book=address-on-civil-rights&ch=0&p=27](/read/?book=address-on-civil-rights&ch=0&p=27))

**Address on the Soviet Missiles in Cuba**: 2 kept of 3

- S: Third: It shall be the policy of… (book=address-on-the-cuban-missile-crisis&ch=0&p=15)
- K: Many months of sacrifice and self-discipline lie ahead - months in which both our patience and our will will be tested - months in which many threats and denunciations will keep us aware of our dangers. But the greatest danger of all would be to do nothing. ([book=address-on-the-cuban-missile-crisis&ch=0&p=25](/read/?book=address-on-the-cuban-missile-crisis&ch=0&p=25))
- K: Our goal is not the victory of might, but the vindication of right - not peace at the expense of freedom, but both peace and freedom, here in this hemisphere, and, we hope, around the world. ([book=address-on-the-cuban-missile-crisis&ch=0&p=27](/read/?book=address-on-the-cuban-missile-crisis&ch=0&p=27))

**Ich bin ein Berliner**: 2 kept of 2

- K: Freedom has many difficulties and democracy is not perfect, but we have never had to put a wall up to keep our people in, to prevent them from leaving us. ([book=ich-bin-ein-berliner&ch=0&p=4](/read/?book=ich-bin-ein-berliner&ch=0&p=4))
- K: Freedom is indivisible, and when one man is enslaved, all are not free. When all are free, then we can look forward to that day when this city will be joined as one and this country and this great Continent of Europe in a peaceful and hopeful globe. ([book=ich-bin-ein-berliner&ch=0&p=6](/read/?book=ich-bin-ein-berliner&ch=0&p=6))

**Inaugural Address**: 7 kept of 10

- S: Vice President Johnson, Mr. Speaker, Mr. Chief… (book=inaugural-address-1961&ch=0&p=0)
- K: And yet the same revolutionary beliefs for which our forebears fought are still at issue around the globe—the belief that the rights of man come not from the generosity of the state, but from the hand of God. ([book=inaugural-address-1961&ch=0&p=1](/read/?book=inaugural-address-1961&ch=0&p=1))
- S: But we shall always hope to find… (book=inaugural-address-1961&ch=0&p=6)
- K: If a free society cannot help the many who are poor, it cannot save the few who are rich. ([book=inaugural-address-1961&ch=0&p=7](/read/?book=inaugural-address-1961&ch=0&p=7))
- K: Finally, to those nations who would make themselves our adversary, we offer not a pledge but a request: that both sides begin anew the quest for peace, before the dark powers of destruction unleashed by science engulf all humanity in planned or accidental self-destruction. ([book=inaugural-address-1961&ch=0&p=10](/read/?book=inaugural-address-1961&ch=0&p=10))
- K: We dare not tempt them with weakness. For only when our arms are sufficient beyond doubt can we be certain beyond doubt that they will never be employed. ([book=inaugural-address-1961&ch=0&p=11](/read/?book=inaugural-address-1961&ch=0&p=11))
- K: So let us begin anew—remembering on both sides that civility is not a sign of weakness, and sincerity is always subject to proof. Let us never negotiate out of fear. But let us never fear to negotiate. ([book=inaugural-address-1961&ch=0&p=13](/read/?book=inaugural-address-1961&ch=0&p=13))
- K: And if a beachhead of cooperation may push back the jungle of suspicion, let both sides join in creating a new endeavor, not a new balance of power, but a new world of law, where the strong are just and the weak secure and the peace preserved. ([book=inaugural-address-1961&ch=0&p=18](/read/?book=inaugural-address-1961&ch=0&p=18))
- S: Nor will it be finished in the… (book=inaugural-address-1961&ch=0&p=19)
- K: With a good conscience our only sure reward, with history the final judge of our deeds, let us go forth to lead the land we love, asking His blessing and His help, but knowing that here on earth God’s work must truly be our own. ([book=inaugural-address-1961&ch=0&p=26](/read/?book=inaugural-address-1961&ch=0&p=26))

**Address to the United Nations General Assembly**: 5 kept of 11

- S: We meet in an hour of grief… (book=kennedy-united-nations-1961&ch=0&p=1)
- S: The Secretary General, in a very real… (book=kennedy-united-nations-1961&ch=0&p=10)
- S: The mere existence of modern weapons—ten million… (book=kennedy-united-nations-1961&ch=0&p=14)
- K: The risks inherent in disarmament pale in comparison to the risks inherent in an unlimited arms race. ([book=kennedy-united-nations-1961&ch=0&p=15](/read/?book=kennedy-united-nations-1961&ch=0&p=15))
- S: It is therefore our intention to challenge… (book=kennedy-united-nations-1961&ch=0&p=17)
- S: Those problems will be solved, with patience,… (book=kennedy-united-nations-1961&ch=1&p=25)
- S: The political disposition of peoples should rest… (book=kennedy-united-nations-1961&ch=2&p=11)
- K: But I come here today to look across this world of threats to a world of peace. In that search we cannot expect any final triumph—for new problems will always arise. ([book=kennedy-united-nations-1961&ch=2&p=18](/read/?book=kennedy-united-nations-1961&ch=2&p=18))
- K: We cannot expect that all nations will adopt like systems—for conformity is the jailor of freedom, and the enemy of growth. ([book=kennedy-united-nations-1961&ch=2&p=18](/read/?book=kennedy-united-nations-1961&ch=2&p=18))
- K: If we all can persevere, if we can in every land and office look beyond our own shores and ambitions, then surely the age will dawn in which the strong are just and the weak secure and the peace preserved. ([book=kennedy-united-nations-1961&ch=2&p=19](/read/?book=kennedy-united-nations-1961&ch=2&p=19))
- K: Together we shall save our planet, or together we shall perish in its flames. Save it we can—and save it we must—and then shall we earn the eternal thanks of mankind and, as peacemakers, the eternal blessing of God. ([book=kennedy-united-nations-1961&ch=2&p=20](/read/?book=kennedy-united-nations-1961&ch=2&p=20))

**State of the Union Address**: 4 kept of 6

- S: The time to repair the roof is… (book=state-of-the-union-1962&ch=0&p=10)
- K: But the world was not meant to be a prison in which man awaits his execution. ([book=state-of-the-union-1962&ch=2&p=8](/read/?book=state-of-the-union-1962&ch=2&p=8))
- K: We sometimes chafe at the burden of our obligations, the complexity of our decisions, the agony of our choices. But there is no comfort or security for us in evasion, no solution in abdication, no relief in irresponsibility. ([book=state-of-the-union-1962&ch=3&p=17](/read/?book=state-of-the-union-1962&ch=3&p=17))
- S: Little more than 100 weeks ago I… (book=state-of-the-union-1963&ch=0&p=2)
- K: For we cannot for long lead the cause of peace and freedom, if we ever cease to set the pace here at home. ([book=state-of-the-union-1963&ch=0&p=24](/read/?book=state-of-the-union-1963&ch=0&p=24))
- K: We shall be judged more by what we do at home than by what we preach abroad. ([book=state-of-the-union-1963&ch=1&p=9](/read/?book=state-of-the-union-1963&ch=1&p=9))

**Report on the Berlin Crisis**: 0 kept of 6

- S: We are clear about what must be… (book=the-berlin-crisis&ch=0&p=1)
- S: The strength of the alliance on which… (book=the-berlin-crisis&ch=0&p=13)
- S: We do not intend to abandon our… (book=the-berlin-crisis&ch=1&p=18)
- S: In short, while we are ready to… (book=the-berlin-crisis&ch=2&p=5)
- S: When I ran for the Presidency of… (book=the-berlin-crisis&ch=2&p=15)
- S: Now, in the thermonuclear age, any misjudgment… (book=the-berlin-crisis&ch=2&p=17)

**Address at Rice University on the Nation's Space Effort**: 2 kept of 7

- S: We meet at a college noted for… (book=we-choose-to-go-to-the-moon&ch=0&p=3)
- S: Surely the opening vistas of space promise… (book=we-choose-to-go-to-the-moon&ch=0&p=6)
- K: But this city of Houston, this state of Texas, this country of the United States was not built by those who waited and rested and wished to look behind them. This country was conquered by those who moved forward—and so will space. ([book=we-choose-to-go-to-the-moon&ch=0&p=7](/read/?book=we-choose-to-go-to-the-moon&ch=0&p=7))
- S: We have had our failures, but so… (book=we-choose-to-go-to-the-moon&ch=0&p=20)
- S: The growth of our science and education… (book=we-choose-to-go-to-the-moon&ch=0&p=22)
- S: Space and related industries are generating new… (book=we-choose-to-go-to-the-moon&ch=0&p=23)
- K: Well, space is there, and we’re going to climb it, and the moon and the planets are there, and new hopes for knowledge and peace are there. And, therefore, as we set sail we ask God’s blessing on the most hazardous and dangerous and greatest adventure on which man has ever embarked. ([book=we-choose-to-go-to-the-moon&ch=0&p=29](/read/?book=we-choose-to-go-to-the-moon&ch=0&p=29))

### John Galsworthy

**The Forsyte Saga**: 1 kept of 1

- K: I don’t know much about morality and that, but there is this: It’s always worth while before you do anything to consider whether it’s going to hurt another person more than is absolutely necessary. ([book=the-forsyte-saga&ch=44&p=22](/read/?book=the-forsyte-saga&ch=44&p=22))

### John Gay

**The Beggar’s Opera**: 2 kept of 17

- S: If poverty be a title to poetry,… (book=the-beggars-opera&ch=0&p=1)
- S: You know, my dear, I never meddle… (book=the-beggars-opera&ch=1&p=24)
- S: Do you think your mother and I… (book=the-beggars-opera&ch=1&p=68)
- S: Can you support the expense of a… (book=the-beggars-opera&ch=1&p=69)
- S: How the mother is to be pitied… (book=the-beggars-opera&ch=1&p=75)
- S: O Polly, you might have toyed and… (book=the-beggars-opera&ch=1&p=87)
- S: Fill every glass, for wine inspires us,… (book=the-beggars-opera&ch=2&p=15)
- P: If the heart of a man is… (book=the-beggars-opera&ch=2&p=39)
- K: Youth’s the season made for joys, / Love is then our duty, / She alone who that employs, / Well deserves her beauty. ([book=the-beggars-opera&ch=2&p=47](/read/?book=the-beggars-opera&ch=2&p=47))
- P: Man may escape from rope and gun;… (book=the-beggars-opera&ch=3&p=7)
- S: You base man you—how can you look… (book=the-beggars-opera&ch=3&p=10)
- S: Brother, brother—We are both in the wrong—We… (book=the-beggars-opera&ch=3&p=49)
- K: Sure men were born to lie, and women to believe them! ([book=the-beggars-opera&ch=3&p=75](/read/?book=the-beggars-opera&ch=3&p=75))
- S: How happy am I, if you say… (book=the-beggars-opera&ch=4&p=4)
- S: If love be not his guide, /… (book=the-beggars-opera&ch=4&p=12)
- S: Fill it up—I take as large draughts… (book=the-beggars-opera&ch=7&p=23)
- S: I don’t enquire after your affairs—so whatever… (book=the-beggars-opera&ch=7&p=39)

### John Henry Newman

**Verses on Various Occasions**: 4 kept of 7

- S: A soul prepared His will to meet,… (book=verses-on-various-occasions&ch=4&p=11)
- K: Sin can read sin, but dimly scans high grace, / So we move heavenward with averted face, / Scared into faith by warning of sin’s pains; / And Saints are lower’d, that the world may rise. ([book=verses-on-various-occasions&ch=66&p=1](/read/?book=verses-on-various-occasions&ch=66&p=1))
- K: But, when he felt the viper’s smart, / Then instant aid was given; / Christian! hence learn to do thy part, / And leave the rest to Heaven. ([book=verses-on-various-occasions&ch=69&p=3](/read/?book=verses-on-various-occasions&ch=69&p=3))
- K: So long Thy power hath blest me, sure it still / Will lead me on, / O’er moor and fen, o’er crag and torrent, till / The night is gone; / And with the morn those angel faces smile / Which I have loved long since, and lost awhile. ([book=verses-on-various-occasions&ch=89&p=2](/read/?book=verses-on-various-occasions&ch=89&p=2))
- S: Descend, and solve by that descent /… (book=verses-on-various-occasions&ch=169&p=2)
- S: Firmly I believe and truly / God… (book=verses-on-various-occasions&ch=177&p=12)
- K: Praise to the Holiest in the height, / And in the depth be praise: / In all His words most wonderful; / Most sure in all His ways! ([book=verses-on-various-occasions&ch=181&p=2](/read/?book=verses-on-various-occasions&ch=181&p=2))

### John Keats

**On First Looking Into Chapman’s Homer**: 2 kept of 2

- K: Much have I travell’d in the realms of gold, / And many goodly states and kingdoms seen; / Round many western islands have I been / Which bards in fealty to Apollo hold. ([book=poetry-keats&ch=14&p=0](/read/?book=poetry-keats&ch=14&p=0))
- K: Till I heard Chapman speak out loud and bold: / Then felt I like some watcher of the skies / When a new planet swims into his ken; / Or like stout Cortez when with eagle eyes / He star’d at the Pacific—and all his men / Look’d at each other with a wild surmise— / Silent, upon a peak in Darien. ([book=poetry-keats&ch=14&p=1](/read/?book=poetry-keats&ch=14&p=1))

**Epistle to George Felton Mathew**: 0 kept of 1

- S: Sweet are the pleasures that to verse… (book=poetry-keats&ch=15&p=0)

**Sonnet: To One Who Has Long in City Pent**: 0 kept of 1

- S: Returning home at evening, with an ear… (book=poetry-keats&ch=24&p=1)

**Sleep and Poetry**: 1 kept of 1

- K: Stop and consider! life is but a day; / A fragile dewdrop on its perilous way / From a tree’s summit; a poor Indian’s sleep / While his boat hastens to the monstrous steep / Of Montmorenci. Why so sad a moan? ([book=poetry-keats&ch=39&p=11](/read/?book=poetry-keats&ch=39&p=11))

**“I Stood Tiptoe Upon a Little Hill”**: 0 kept of 3

- S: I stood tiptoe upon a little hill,… (book=poetry-keats&ch=40&p=3)
- S: Open afresh your round of starry folds,… (book=poetry-keats&ch=40&p=10)
- S: Sometimes goldfinches one by one will drop… (book=poetry-keats&ch=40&p=14)

**Endymion, Preface**: 1 kept of 1

- K: This may be speaking too presumptuously, and may deserve a punishment: but no feeling man will be forward to inflict it: he will leave me alone, with the conviction that there is not a fiercer hell than the failure in a great object. ([book=poetry-keats&ch=49&p=2](/read/?book=poetry-keats&ch=49&p=2))

**Endymion**: 1 kept of 3

- S: Is made of love and friendship, and… (book=poetry-keats&ch=50&p=87)
- S: To brood so long upon one luxury,… (book=poetry-keats&ch=50&p=92)
- K: O did he ever live, that lonely man, / Who loved—and music slew not? ’Tis the pest / Of love, that fairest joys give most unrest; / That things of delicate and tenderest worth / Are swallow’d all, and made a seared dearth, / By one consuming flame: it doth immerse / And suffocate true blessings in a curse. ([book=poetry-keats&ch=51&p=37](/read/?book=poetry-keats&ch=51&p=37))

**Sonnet: When I Have Fears That I May Cease to Be**: 0 kept of 1

- S: That I shall never look upon thee… (book=poetry-keats&ch=79&p=1)

**The Eve of St. Agnes**: 0 kept of 1

- S: A chain-droopd lamp was flickering by each… (book=poetry-keats&ch=222&p=0)

**Ode on a Grecian Urn**: 0 kept of 1

- S: What men or gods are these? what… (book=poetry-keats&ch=233&p=0)

**Ode to Psyche**: 0 kept of 1

- S: So let me be thy choir, and… (book=poetry-keats&ch=264&p=1)

**Ode to a Nightingale**: 0 kept of 1

- S: O for a draught of vintage! that… (book=poetry-keats&ch=267&p=0)

### John Locke

**Some Thoughts Concerning Education**: 7 kept of 34

- S: The one is, that you keep them… (book=some-thoughts-concerning-education&ch=0&p=247)
- K: Another thing you are to take care of, is, not to endeavour to settle too many habits at once, lest by variety you confound them, and so perfect none. ([book=some-thoughts-concerning-education&ch=0&p=247](/read/?book=some-thoughts-concerning-education&ch=0&p=247))
- S: For if pains be to be taken… (book=some-thoughts-concerning-education&ch=0&p=297)
- S: Having under consideration how great the influence… (book=some-thoughts-concerning-education&ch=0&p=322)
- K: None of the things they are to learn, should ever be made a burden to them, or imposed on them as a task. ([book=some-thoughts-concerning-education&ch=0&p=330](/read/?book=some-thoughts-concerning-education&ch=0&p=330))
- S: This they are capable of understanding; and… (book=some-thoughts-concerning-education&ch=0&p=384)
- S: The foundations on which several duties are… (book=some-thoughts-concerning-education&ch=0&p=385)
- S: The scene should be gently opened, and… (book=some-thoughts-concerning-education&ch=0&p=461)
- S: He should be instructed how to know… (book=some-thoughts-concerning-education&ch=0&p=462)
- S: And if he be too forward to… (book=some-thoughts-concerning-education&ch=0&p=463)
- K: The sooner you treat him as a man, the sooner he will begin to be one: and if you admit him into serious discourses sometimes with you, you will insensibly raise his mind above the usual amusements of youth, and those trifling occupations which it is commonly wasted in. ([book=some-thoughts-concerning-education&ch=0&p=492](/read/?book=some-thoughts-concerning-education&ch=0&p=492))
- S: For you have not that power you… (book=some-thoughts-concerning-education&ch=0&p=504)
- S: See what are his predominate passions and… (book=some-thoughts-concerning-education&ch=0&p=518)
- S: These native propensities, these prevalencies of constitution,… (book=some-thoughts-concerning-education&ch=0&p=519)
- S: Another thing wherein they show their love… (book=some-thoughts-concerning-education&ch=0&p=523)
- S: But yet the more children can be… (book=some-thoughts-concerning-education&ch=0&p=532)
- K: Curiosity should be as carefully cherished in children, as other appetites suppressed. ([book=some-thoughts-concerning-education&ch=0&p=546](/read/?book=some-thoughts-concerning-education&ch=0&p=546))
- S: Make this a contest among children, who… (book=some-thoughts-concerning-education&ch=0&p=562)
- S: The first step to get this noble… (book=some-thoughts-concerning-education&ch=0&p=605)
- S: The next thing is by gentle degrees… (book=some-thoughts-concerning-education&ch=0&p=608)
- S: How much education may reconcile young people… (book=some-thoughts-concerning-education&ch=0&p=625)
- S: But yet I do say, that inuring… (book=some-thoughts-concerning-education&ch=0&p=626)
- S: Children should not be suffered to lose… (book=some-thoughts-concerning-education&ch=0&p=649)
- K: For knowledge is grateful to the understanding, as light to the eyes: children are pleased and delighted with it exceedingly, especially if they see that their enquiries are regarded, and that their desire of knowing is encouraged and commended. ([book=some-thoughts-concerning-education&ch=0&p=654](/read/?book=some-thoughts-concerning-education&ch=0&p=654))
- S: And I doubt not but one great… (book=some-thoughts-concerning-education&ch=0&p=654)
- K: For when all is done, this, as the highest and most important faculty of our minds, deserves the greatest care and attention in cultivating it: the right improvement, and exercise of our reason being the highest perfection that a man can attain to in this life. ([book=some-thoughts-concerning-education&ch=0&p=672](/read/?book=some-thoughts-concerning-education&ch=0&p=672))
- S: By this means making the recreations you… (book=some-thoughts-concerning-education&ch=0&p=702)
- S: How then shall they have the play-games… (book=some-thoughts-concerning-education&ch=0&p=713)
- S: And if you help them where they… (book=some-thoughts-concerning-education&ch=0&p=716)
- S: But it is so ill a quality,… (book=some-thoughts-concerning-education&ch=0&p=720)
- K: Teach them humility, and to be good-natured, if you can, and this sort of manners will not be wanting; civility being in truth nothing but a care not to show any slighting or contempt of anyone in conversation. ([book=some-thoughts-concerning-education&ch=0&p=786](/read/?book=some-thoughts-concerning-education&ch=0&p=786))
- S: To which, if there be added, as… (book=some-thoughts-concerning-education&ch=0&p=797)
- S: The Indians, whom we call barbarous, observe… (book=some-thoughts-concerning-education&ch=0&p=803)
- S: And if it be not so in… (book=some-thoughts-concerning-education&ch=0&p=803)

**Two Treatises of Government**: 1 kept of 1

- K: This is to think, that men are so foolish, that they take care to avoid what mischiefs may be done them by polecats, or foxes; but are content, nay think it safety, to be devoured by lions. ([book=two-treatises-of-government&ch=17&p=39](/read/?book=two-treatises-of-government&ch=17&p=39))

### John Maynard Keynes

**The Economic Consequences of the Peace**: 2 kept of 4

- S: He had one illusion—France; and one disillusion—mankind,… (book=the-economic-consequences-of-the-peace&ch=6&p=16)
- S: The division of the spoils between the… (book=the-economic-consequences-of-the-peace&ch=7&p=74)
- K: By a continuing process of inflation, governments can confiscate, secretly and unobserved, an important part of the wealth of their citizens. ([book=the-economic-consequences-of-the-peace&ch=13&p=34](/read/?book=the-economic-consequences-of-the-peace&ch=13&p=34))
- K: There is no subtler, no surer means of overturning the existing basis of society than to debauch the currency. The process engages all the hidden forces of economic law on the side of destruction, and does it in a manner which not one man in a million is able to diagnose. ([book=the-economic-consequences-of-the-peace&ch=13&p=37](/read/?book=the-economic-consequences-of-the-peace&ch=13&p=37))

### John Milton

**Plea for the Liberty of Unlicensed Printing**: 5 kept of 7

- K: For books are not absolutely dead things, but do contain a potency of life in them to be as active as that soul was whose progeny they are; nay, they do preserve as in a vial the purest efficacy and extraction of that living intellect that bred them. ([book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=0&p=6](/read/?book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=0&p=6))
- S: And who shall silence all the airs… (book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=1&p=9)
- K: Truth and understanding are not such wares as to be monopolized and traded in by tickets and statutes and standards. We must not think to make a staple commodity of all the knowledge in the land, to mark and license it like our broadcloth and our woolpacks. ([book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=2&p=9](/read/?book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=2&p=9))
- K: A man may be a heretic in the truth; and if he believe things only because his pastor says so, or the assembly so determines, without knowing other reason, tho his belief be true, yet the very truth he holds becomes his heresy. ([book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=3&p=3](/read/?book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=3&p=3))
- S: Lords and commons of England, consider what… (book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=3&p=8)
- K: Where there is much desire to learn, there of necessity will be much arguing, much writing, many opinions; for opinion in good men is but knowledge in the making. ([book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=4&p=2](/read/?book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=4&p=2))
- K: Give me the liberty to know, to utter, and to argue freely according to conscience, above all liberties. ([book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=4&p=4](/read/?book=milton-plea-for-the-liberty-of-unlicensed-printing&ch=4&p=4))

**Paradise Lost**: 2 kept of 32

- S: And out of good still to find… (book=paradise-lost&ch=0&p=24)
- S: Hewn on Norwegian hills, to be the… (book=paradise-lost&ch=0&p=38)
- S: In courts and palaces he also reigns… (book=paradise-lost&ch=0&p=57)
- S: That all these puissant legions, whose exile… (book=paradise-lost&ch=0&p=72)
- S: Henceforth his might we know, and know… (book=paradise-lost&ch=0&p=73)
- S: He ceased, and next him Moloch, sceptred… (book=paradise-lost&ch=1&p=8)
- S: Forbidding; and at once with him they… (book=paradise-lost&ch=1&p=52)
- S: Yet with a pleasing sorcery could charm… (book=paradise-lost&ch=1&p=60)
- S: Hell trembled at the hideous name, and… (book=paradise-lost&ch=1&p=85)
- S: Without dimension; where length, breadth, and highth,… (book=paradise-lost&ch=1&p=97)
- S: Whose but his own? Ingrate, he had… (book=paradise-lost&ch=2&p=14)
- S: The debt immense of endless gratitude, /… (book=paradise-lost&ch=3&p=10)
- K: Me miserable! which way shall I fly / Infinite wrath and infinite despair? / Which way I fly is Hell; myself am Hell; / And, in the lowest deep, a lower deep / Still threatening to devour me opens wide, / To which the Hell I suffer seems a Heaven. ([book=paradise-lost&ch=3&p=12](/read/?book=paradise-lost&ch=3&p=12))
- S: While they adore me on the throne… (book=paradise-lost&ch=3&p=13)
- S: For softness she and sweet attractive grace;… (book=paradise-lost&ch=3&p=35)
- S: Subjection, but required with gentle sway, /… (book=paradise-lost&ch=3&p=36)
- S: So passed they naked on, nor shunned… (book=paradise-lost&ch=3&p=37)
- S: Hail, wedded Love, mysterious law, true source… (book=paradise-lost&ch=3&p=85)
- S: Not to know me argues yourselves unknown,… (book=paradise-lost&ch=3&p=95)
- S: Circle his throne rejoicing—ye in Heaven; /… (book=paradise-lost&ch=4&p=21)
- S: Fairest of stars, last in the train… (book=paradise-lost&ch=4&p=21)
- S: Fountains, and ye that warble, as ye… (book=paradise-lost&ch=4&p=24)
- S: Not lawful to reveal? Yet for thy… (book=paradise-lost&ch=4&p=67)
- S: On flowers reposed, and with fresh flowerets… (book=paradise-lost&ch=4&p=74)
- S: Was never; arms on armour clashing brayed… (book=paradise-lost&ch=5&p=26)
- S: Hath left to their disputes, perhaps to… (book=paradise-lost&ch=7&p=11)
- S: From whom I have that thus I… (book=paradise-lost&ch=7&p=31)
- S: Refreshment, whether food, or talk between, /… (book=paradise-lost&ch=8&p=30)
- S: But of this tree we may not… (book=paradise-lost&ch=8&p=76)
- S: Michael from Adam’s eyes the film removed… (book=paradise-lost&ch=10&p=52)
- S: Dire was the tossing, deep the groans;… (book=paradise-lost&ch=10&p=62)
- K: Nor love thy life, nor hate; but what thou livest / Live well; how long or short, permit to Heaven. ([book=paradise-lost&ch=10&p=70](/read/?book=paradise-lost&ch=10&p=70))

### John Muir

**My First Summer in the Sierra**: 0 kept of 2

- S: This time it is real—all must die,… (book=my-first-summer-in-the-sierra&ch=4&p=23)
- S: Here ends my forever memorable first High… (book=my-first-summer-in-the-sierra&ch=10&p=51)

### John Stuart Mill

**On Liberty**: 17 kept of 34

- S: The subject of this Essay is not… (book=on-liberty-mill&ch=0&p=0)
- K: This all but universal illusion is one of the examples of the magical influence of custom, which is not only, as the proverb says, a second nature, but is continually mistaken for the first. ([book=on-liberty-mill&ch=0&p=28](/read/?book=on-liberty-mill&ch=0&p=28))
- S: The likings and dislikings of society, or… (book=on-liberty-mill&ch=0&p=39)
- S: Wherever the sentiment of the majority is… (book=on-liberty-mill&ch=0&p=46)
- K: The only freedom which deserves the name, is that of pursuing our own good in our own way, so long as we do not attempt to deprive others of theirs, or impede their efforts to obtain it. ([book=on-liberty-mill&ch=0&p=74](/read/?book=on-liberty-mill&ch=0&p=74))
- K: If the opinion is right, they are deprived of the opportunity of exchanging error for truth: if wrong, they lose, what is almost as great a benefit, the clearer perception and livelier impression of truth, produced by its collision with error. ([book=on-liberty-mill&ch=1&p=6](/read/?book=on-liberty-mill&ch=1&p=6))
- K: We can never be sure that the opinion we are endeavouring to stifle is a false opinion; and if we were sure, stifling it would be an evil still. ([book=on-liberty-mill&ch=1&p=7](/read/?book=on-liberty-mill&ch=1&p=7))
- S: And the world, to each individual, means… (book=on-liberty-mill&ch=1&p=13)
- K: There is the greatest difference between presuming an opinion to be true, because, with every opportunity for contesting it, it has not been refuted, and assuming its truth for the purpose of not permitting its refutation. ([book=on-liberty-mill&ch=1&p=22](/read/?book=on-liberty-mill&ch=1&p=22))
- S: No wise man ever acquired his wisdom… (book=on-liberty-mill&ch=1&p=30)
- K: To call any proposition certain, while there is anyone who would deny its certainty if permitted, but who is not permitted, is to assume that we ourselves, and those who agree with us, are the judges of certainty, and judges without hearing the other side. ([book=on-liberty-mill&ch=1&p=39](/read/?book=on-liberty-mill&ch=1&p=39))
- K: The usefulness of an opinion is itself matter of opinion: as disputable, as open to discussion, and requiring discussion as much, as the opinion itself. ([book=on-liberty-mill&ch=1&p=44](/read/?book=on-liberty-mill&ch=1&p=44))
- S: Mankind can hardly be too often reminded… (book=on-liberty-mill&ch=1&p=55)
- S: It is a bitter thought, how different… (book=on-liberty-mill&ch=1&p=71)
- K: But, indeed, the dictum that truth always triumphs over persecution, is one of those pleasant falsehoods which men repeat after one another till they pass into commonplaces, but which all experience refutes. History teems with instances of truth put down by persecution. If not suppressed forever, it may be thrown back for centuries. ([book=on-liberty-mill&ch=1&p=81](/read/?book=on-liberty-mill&ch=1&p=81))
- S: Penalties for opinion, or at least for… (book=on-liberty-mill&ch=1&p=87)
- K: No one can be a great thinker who does not recognise, that as a thinker it is his first duty to follow his intellect to whatever conclusions it may lead. ([book=on-liberty-mill&ch=1&p=113](/read/?book=on-liberty-mill&ch=1&p=113))
- K: However unwillingly a person who has a strong opinion may admit the possibility that his opinion may be false, he ought to be moved by the consideration that however true it may be, if it is not fully, frequently, and fearlessly discussed, it will be held as a dead dogma, not a living truth. ([book=on-liberty-mill&ch=1&p=121](/read/?book=on-liberty-mill&ch=1&p=121))
- S: There are indeed reasons for this, other… (book=on-liberty-mill&ch=1&p=174)
- S: I believe that other ethics than any… (book=on-liberty-mill&ch=1&p=228)
- S: It is not necessary that in ceasing… (book=on-liberty-mill&ch=1&p=228)
- K: Customs are made for customary circumstances, and customary characters: and his circumstances or his character may be uncustomary. ([book=on-liberty-mill&ch=2&p=17](/read/?book=on-liberty-mill&ch=2&p=17))
- S: It will probably be conceded that it… (book=on-liberty-mill&ch=2&p=26)
- K: Even despotism does not produce its worst effects, so long as Individuality exists under it; and whatever crushes individuality is despotism, by whatever name it may be called, and whether it professes to be enforcing the will of God or the injunctions of men. ([book=on-liberty-mill&ch=2&p=52](/read/?book=on-liberty-mill&ch=2&p=52))
- K: Originality is the one thing which unoriginal minds cannot feel the use of. ([book=on-liberty-mill&ch=2&p=64](/read/?book=on-liberty-mill&ch=2&p=64))
- K: In sober truth, whatever homage may be professed, or even paid, to real or supposed mental superiority, the general tendency of things throughout the world is to render mediocrity the ascendant power among mankind. ([book=on-liberty-mill&ch=2&p=67](/read/?book=on-liberty-mill&ch=2&p=67))
- S: It does seem, however, that when the… (book=on-liberty-mill&ch=2&p=74)
- K: In this age the mere example of nonconformity, the mere refusal to bend the knee to custom, is itself a service. ([book=on-liberty-mill&ch=2&p=75](/read/?book=on-liberty-mill&ch=2&p=75))
- K: That so few now dare to be eccentric, marks the chief danger of the time. ([book=on-liberty-mill&ch=2&p=76](/read/?book=on-liberty-mill&ch=2&p=76))
- P: There is now scarcely any outlet for… (book=on-liberty-mill&ch=2&p=94)
- S: It would be a great misunderstanding of… (book=on-liberty-mill&ch=3&p=7)
- K: We have a right, also, in various ways, to act upon our unfavourable opinion of anyone, not to the oppression of his individuality, but in the exercise of ours. ([book=on-liberty-mill&ch=3&p=18](/read/?book=on-liberty-mill&ch=3&p=18))
- P: We have a right, and it may… (book=on-liberty-mill&ch=3&p=19)
- S: One of these examples, that of the… (book=on-liberty-mill&ch=4&p=14)

**The Autobiography of John Stuart Mill**: 3 kept of 16

- S: He was fond of putting into my… (book=the-autobiography-of-john-stuart-mill&ch=0&p=29)
- S: It is also a study peculiarly adapted… (book=the-autobiography-of-john-stuart-mill&ch=0&p=68)
- S: I am thus one of the very… (book=the-autobiography-of-john-stuart-mill&ch=1&p=19)
- S: But though he did not allow honesty… (book=the-autobiography-of-john-stuart-mill&ch=1&p=43)
- K: Nothing contributes more to nourish elevation of sentiments in a people, than the large and free character of their habitations. ([book=the-autobiography-of-john-stuart-mill&ch=1&p=60](/read/?book=the-autobiography-of-john-stuart-mill&ch=1&p=60))
- S: But, in my state of mind, this… (book=the-autobiography-of-john-stuart-mill&ch=2&p=20)
- S: From the winter of 1821, when I… (book=the-autobiography-of-john-stuart-mill&ch=4&p=3)
- S: If I had loved anyone sufficiently to… (book=the-autobiography-of-john-stuart-mill&ch=4&p=12)
- S: As a corollary from this, I had… (book=the-autobiography-of-john-stuart-mill&ch=4&p=17)
- S: And there seemed no power in nature… (book=the-autobiography-of-john-stuart-mill&ch=4&p=29)
- S: The experiences of this period had two… (book=the-autobiography-of-john-stuart-mill&ch=4&p=39)
- K: Ask yourself whether you are happy, and you cease to be so. ([book=the-autobiography-of-john-stuart-mill&ch=4&p=41](/read/?book=the-autobiography-of-john-stuart-mill&ch=4&p=41))
- S: Compared with the greatest poets, he may… (book=the-autobiography-of-john-stuart-mill&ch=4&p=68)
- S: I thought the predominance of the aristocratic… (book=the-autobiography-of-john-stuart-mill&ch=4&p=144)
- S: Moreover, if the character is formed, and… (book=the-autobiography-of-john-stuart-mill&ch=6&p=30)
- K: I am now convinced, that no great improvements in the lot of mankind are possible, until a great change takes place in the fundamental constitution of their modes of thought. ([book=the-autobiography-of-john-stuart-mill&ch=6&p=66](/read/?book=the-autobiography-of-john-stuart-mill&ch=6&p=66))

**The Subjection of Women**: 1 kept of 1

- K: Standing on the ground of common sense and the constitution of the human mind, I deny that anyone knows, or can know, the nature of the two sexes, as long as they have only been seen in their present relation to one another. ([book=the-subjection-of-women&ch=0&p=128](/read/?book=the-subjection-of-women&ch=0&p=128))

### John Webster

**The Duchess of Malfi**: 1 kept of 4

- K: Diamonds are of most value, / They say, that have pass’d through most jewellers’ hands. ([book=the-duchess-of-malfi&ch=2&p=8](/read/?book=the-duchess-of-malfi&ch=2&p=8))
- S: Do you not weep? / Other sins… (book=the-duchess-of-malfi&ch=14&p=123)
- S: She and I were twins; / And… (book=the-duchess-of-malfi&ch=14&p=126)
- S: It seems she was born first: /… (book=the-duchess-of-malfi&ch=14&p=127)

### Johnston McCulley

**The Mark of Zorro**: 0 kept of 4

- S: Shall it be that I never hear… (book=the-mark-of-zorro&ch=1&p=20)
- S: Landlord, more wine! The only manner in… (book=the-mark-of-zorro&ch=1&p=28)
- P: At times they will rail at those… (book=the-mark-of-zorro&ch=6&p=1)
- S: It is an insult to my blade… (book=the-mark-of-zorro&ch=34&p=67)

### Jonathan Swift

**A Modest Proposal**: 0 kept of 2

- S: I have been assured by a very… (book=a-modest-proposal&ch=0&p=16)
- S: A child will make two dishes at… (book=a-modest-proposal&ch=0&p=19)

**Gulliver’s Travels**: 3 kept of 12

- S: He is taller by almost the breadth… (book=gullivers-travels&ch=1&p=10)
- S: It is computed that eleven thousand persons… (book=gullivers-travels&ch=3&p=21)
- K: Of so little weight are the greatest services to princes, when put into the balance with a refusal to gratify their passions. ([book=gullivers-travels&ch=4&p=17](/read/?book=gullivers-travels&ch=4&p=17))
- S: The learned among them confess the absurdity… (book=gullivers-travels&ch=5&p=5)
- S: Ingratitude is among them a capital crime,… (book=gullivers-travels&ch=5&p=19)
- S: But by what I have gathered from… (book=gullivers-travels&ch=13&p=45)
- S: The natural love of life gave me… (book=gullivers-travels&ch=16&p=23)
- S: They are very bad reasoners, and vehemently… (book=gullivers-travels&ch=17&p=31)
- S: But the greatest curiosity, upon which the… (book=gullivers-travels&ch=18&p=6)
- K: Alliance by blood, or marriage, is a frequent cause of war between princes; and the nearer the kindred is, the greater their disposition to quarrel; poor nations are hungry, and rich nations are proud; and pride and hunger will ever be at variance. ([book=gullivers-travels&ch=31&p=12](/read/?book=gullivers-travels&ch=31&p=12))
- S: For these reasons, the trade of a… (book=gullivers-travels&ch=31&p=12)
- K: Whereas a traveller’s chief aim should be to make men wiser and better, and to improve their minds by the bad, as well as good, example of what they deliver concerning foreign places. ([book=gullivers-travels&ch=38&p=3](/read/?book=gullivers-travels&ch=38&p=3))

### José Rizal

**El Filibusterismo**: 1 kept of 1

- K: You must shake or shatter the vase to spread its perfume, you must smite the rock to get the spark! ([book=el-filibusterismo&ch=38&p=51](/read/?book=el-filibusterismo&ch=38&p=51))

**Noli Me Tangere**: 1 kept of 1

- K: Believing in accidents is like believing in miracles; both presuppose that God does not know the future. ([book=noli-me-tangere&ch=32&p=25](/read/?book=noli-me-tangere&ch=32&p=25))

### Joseph Chamberlain

**Splendid Isolation**: 0 kept of 1

- S: And in the time to come, the… (book=chamberlain-splendid-isolation&ch=0&p=7)

### Joseph Conrad

**A Personal Record**: 2 kept of 4

- S: I had given myself up to the… (book=a-personal-record&ch=0&p=30)
- S: Unknown to my respectable landlady, it was… (book=a-personal-record&ch=0&p=33)
- K: The part of the inexplicable should be allowed for in appraising the conduct of men in a world where no explanation is final. No charge of faithlessness ought to be lightly uttered. The appearances of this perishable life are deceptive like everything that falls under the judgment of our imperfect senses. ([book=a-personal-record&ch=1&p=51](/read/?book=a-personal-record&ch=1&p=51))
- K: It would take too long to explain the intimate alliance of contradictions in human nature which makes love itself wear at times the desperate shape of betrayal. And perhaps there is no possible explanation. ([book=a-personal-record&ch=1&p=53](/read/?book=a-personal-record&ch=1&p=53))

**An Outcast of the Islands**: 0 kept of 1

- S: When he stepped off the straight and… (book=an-outcast-of-the-islands&ch=0&p=0)

**Heart of Darkness**: 3 kept of 14

- S: They were conquerors, and for that you… (book=heart-of-darkness&ch=0&p=29)
- S: He originated nothing, he could keep the… (book=heart-of-darkness&ch=0&p=143)
- S: Beyond the fence the forest stood up… (book=heart-of-darkness&ch=0&p=173)
- K: You know I hate, detest, and can’t bear a lie, not because I am straighter than the rest of us, but simply because it appalls me. ([book=heart-of-darkness&ch=0&p=180](/read/?book=heart-of-darkness&ch=0&p=180))
- K: I don’t like work—no man does—but I like what is in the work—the chance to find yourself. Your own reality—for yourself, not for others—what no other man can ever know. ([book=heart-of-darkness&ch=0&p=195](/read/?book=heart-of-darkness&ch=0&p=195))
- S: To tear treasure out of the bowels… (book=heart-of-darkness&ch=0&p=207)
- S: Anything—anything can be done in this country.… (book=heart-of-darkness&ch=1&p=10)
- S: We could not understand because we were… (book=heart-of-darkness&ch=1&p=35)
- S: I fretted and fumed and took to… (book=heart-of-darkness&ch=1&p=56)
- K: No fear can stand up to hunger, no patience can wear it out, disgust simply does not exist where hunger is; and as to superstition, beliefs, and what you may call principles, they are less than chaff in a breeze. ([book=heart-of-darkness&ch=1&p=80](/read/?book=heart-of-darkness&ch=1&p=80))
- S: I think the knowledge came to him… (book=heart-of-darkness&ch=2&p=24)
- S: This is the reason why I affirm… (book=heart-of-darkness&ch=2&p=124)
- S: He had summed up—he had judged. ‘The… (book=heart-of-darkness&ch=2&p=125)
- S: And perhaps in this is the whole… (book=heart-of-darkness&ch=2&p=126)

**Lord Jim**: 7 kept of 15

- K: Yet he could not go back, because there is nothing more enticing, disenchanting, and enslaving than the life at sea. ([book=lord-jim&ch=1&p=1](/read/?book=lord-jim&ch=1&p=1))
- S: They wanted facts. Facts! They demanded facts… (book=lord-jim&ch=3&p=3)
- K: Of course there are men here and there to whom the whole of life is like an after-dinner hour with a cigar; easy, pleasant, empty, perhaps enlivened by some fable of strife to be forgotten before the end is told—before the end is told—even if there happens to be any end to it. ([book=lord-jim&ch=4&p=7](/read/?book=lord-jim&ch=4&p=7))
- S: They are tramps, vagabonds, knocking at the… (book=lord-jim&ch=4&p=48)
- S: I didn’t know what he was playing… (book=lord-jim&ch=6&p=16)
- K: It’s extraordinary how we go through life with eyes half shut, with dull ears, with dormant thoughts. Perhaps it’s just as well; and it may be that it is this very dullness that makes life to the incalculable majority so supportable and so welcome. ([book=lord-jim&ch=12&p=1](/read/?book=lord-jim&ch=12&p=1))
- S: The real significance of crime is in… (book=lord-jim&ch=13&p=5)
- K: And a word carries far—very far—deals destruction through time as the bullets go flying through space. ([book=lord-jim&ch=14&p=21](/read/?book=lord-jim&ch=14&p=21))
- K: It is when we try to grapple with another man’s intimate need that we perceive how incomprehensible, wavering, and misty are the beings that share with us the sight of the stars and the warmth of the sun. ([book=lord-jim&ch=15&p=23](/read/?book=lord-jim&ch=15&p=23))
- K: We wander in our thousands over the face of the earth, the illustrious and the obscure, earning beyond the seas our fame, our money, or only a crust of bread; but it seems to me that for each of us going home must be like going to render an account. ([book=lord-jim&ch=20&p=19](/read/?book=lord-jim&ch=20&p=19))
- K: Each blade of grass has its spot on earth whence it draws its life, its strength; and so is man rooted to the land from which he draws his faith together with his life. ([book=lord-jim&ch=20&p=23](/read/?book=lord-jim&ch=20&p=23))
- S: And besides, the last word is not… (book=lord-jim&ch=20&p=34)
- S: Frankly, it is not my words that… (book=lord-jim&ch=20&p=36)
- S: How do you shoot a spectre through… (book=lord-jim&ch=32&p=34)
- S: Some great men owe most of their… (book=lord-jim&ch=41&p=2)

**Nostromo**: 1 kept of 1

- K: There is no peace and no rest in the development of material interests. They have their law, and their justice. But it is founded on expediency, and is inhuman; it is without rectitude, without the continuity and the force that can be found only in a moral principle. ([book=nostromo&ch=26&p=55](/read/?book=nostromo&ch=26&p=55))

**The Secret Agent**: 0 kept of 3

- S: All these people had to be protected.… (book=secret-agent&ch=1&p=4)
- S: The imbecile bourgeoisie of this country make… (book=secret-agent&ch=1&p=116)
- S: The cabman looked at the pieces of… (book=secret-agent&ch=7&p=91)

**An Outpost of Progress**: 0 kept of 1

- S: One must have lived on such diet… (book=short-fiction-conrad&ch=3&p=57)

**The Return**: 0 kept of 1

- S: She strode like a grenadier, was strong… (book=short-fiction-conrad&ch=10&p=10)

**Youth**: 0 kept of 1

- S: This could have occurred nowhere but in… (book=short-fiction-conrad&ch=11&p=0)

**Typhoon**: 0 kept of 2

- S: If a fellow was to believe all… (book=short-fiction-conrad&ch=17&p=99)
- S: Facing it—always facing it—that’s the way to… (book=short-fiction-conrad&ch=20&p=120)

**The Mirror of the Sea**: 0 kept of 1

- S: The East Wind, an interloper in the… (book=the-mirror-of-the-sea&ch=27&p=12)

**The Nigger of the Narcissus**: 0 kept of 4

- S: The men who could understand his silence… (book=the-nigger-of-the-narcissus&ch=0&p=110)
- S: They are less naughty, but less innocent;… (book=the-nigger-of-the-narcissus&ch=0&p=113)
- S: The passage had begun, and the ship,… (book=the-nigger-of-the-narcissus&ch=1&p=14)
- S: As good a crowd as ever fisted… (book=the-nigger-of-the-narcissus&ch=4&p=165)

**Under Western Eyes**: 2 kept of 2

- K: Words, as is well known, are the great foes of reality. ([book=under-western-eyes&ch=0&p=1](/read/?book=under-western-eyes&ch=0&p=1))
- K: To a teacher of languages there comes a time when the world is but a place of many words and man appears a mere talking animal not much more wonderful than a parrot. ([book=under-western-eyes&ch=0&p=2](/read/?book=under-western-eyes&ch=0&p=2))

**Victory**: 0 kept of 1

- S: He remembered that she was pretty, and,… (book=victory&ch=18&p=133)

### Joseph Furphy

**Such Is Life**: 0 kept of 1

- S: Our virgin continent! how long has she… (book=such-is-life&ch=1&p=144)

### Kahlil Gibran

**Jesus the Son of Man**: 4 kept of 23

- S: For mind you, my friend, I was… (book=jesus-the-son-of-man&ch=3&p=22)
- K: All men love you for themselves. I love you for yourself. ([book=jesus-the-son-of-man&ch=3&p=31](/read/?book=jesus-the-son-of-man&ch=3&p=31))
- S: Though He knew the depth of beauty,… (book=jesus-the-son-of-man&ch=35&p=1)
- K: Many indeed are the owls who know no song unlike their own hooting. ([book=jesus-the-son-of-man&ch=37&p=1](/read/?book=jesus-the-son-of-man&ch=37&p=1))
- S: And behold me now, a man who… (book=jesus-the-son-of-man&ch=37&p=23)
- S: I was taken by His voice and… (book=jesus-the-son-of-man&ch=49&p=2)
- S: In every aspect of the day Jesus… (book=jesus-the-son-of-man&ch=51&p=1)
- S: We are all sons and daughters of… (book=jesus-the-son-of-man&ch=51&p=12)
- K: The mind weighs and measures but it is the spirit that reaches the heart of life and embraces the secret; and the seed of the spirit is deathless. ([book=jesus-the-son-of-man&ch=51&p=13](/read/?book=jesus-the-son-of-man&ch=51&p=13))
- K: Love is a gracious host to his guests though to the unbidden his house is a mirage and a mockery. ([book=jesus-the-son-of-man&ch=58&p=20](/read/?book=jesus-the-son-of-man&ch=58&p=20))
- S: Who would sorrow for a sea that… (book=jesus-the-son-of-man&ch=63&p=4)
- N: Father forgive them, for they know not… (book=jesus-the-son-of-man&ch=63&p=9)
- S: And their music smote heaven and earth,… (book=jesus-the-son-of-man&ch=67&p=21)
- S: Once again I say that with death… (book=jesus-the-son-of-man&ch=77&p=0)
- S: Master, master singer, / Master of words… (book=jesus-the-son-of-man&ch=78&p=0)
- S: Master, Master Poet, / Master of words… (book=jesus-the-son-of-man&ch=78&p=7)
- S: They honour not the man, the living… (book=jesus-the-son-of-man&ch=78&p=8)
- S: Master, Master of our lonely hours, /… (book=jesus-the-son-of-man&ch=78&p=14)
- S: The world crucifies them every day, /… (book=jesus-the-son-of-man&ch=78&p=15)
- S: Master, Master Poet, / Master of our… (book=jesus-the-son-of-man&ch=78&p=17)
- S: Master, Master of Light, / Whose eye… (book=jesus-the-son-of-man&ch=78&p=20)
- S: But Master, Sky-heart, Knight of our fairer… (book=jesus-the-son-of-man&ch=78&p=21)
- S: Poet, Singer, Great Heart, / May our… (book=jesus-the-son-of-man&ch=78&p=22)

**The Forerunner**: 1 kept of 3

- K: You are your own forerunner, and the towers you have builded are but the foundation of your giant-self. And that self too shall be a foundation. ([book=the-forerunner&ch=0&p=0](/read/?book=the-forerunner&ch=0&p=0))
- S: O love, whose lordly hand / Has… (book=the-forerunner&ch=2&p=2)
- S: Let me rather starve, / And let… (book=the-forerunner&ch=2&p=2)

**The Prophet**: 3 kept of 5

- K: For even as love crowns you so shall he crucify you. Even as he is for your growth so is he for your pruning. ([book=the-prophet&ch=1&p=8](/read/?book=the-prophet&ch=1&p=8))
- S: All these things shall love do unto… (book=the-prophet&ch=1&p=17)
- K: Or have you only comfort, and the lust for comfort, that stealthy thing that enters the house a guest, and then becomes a host, and then a master? ([book=the-prophet&ch=8&p=15](/read/?book=the-prophet&ch=8&p=15))
- K: For love that seeks aught but the disclosure of its own mystery is not love but a net cast forth: and only the unprofitable is caught. ([book=the-prophet&ch=18&p=12](/read/?book=the-prophet&ch=18&p=12))
- S: And that that which sings and contemplates… (book=the-prophet&ch=20&p=7)

### Karel Čapek

**R.U.R.**: 0 kept of 1

- S: We made the Robots’ faces too much… (book=r-u-r&ch=2&p=10)

### Kate Chopin

**The Awakening**: 1 kept of 6

- S: Edna wondered if they had all gone… (book=the-awakening&ch=14&p=21)
- S: The present alone was significant; was hers,… (book=the-awakening&ch=14&p=60)
- S: Conditions would some way adjust themselves, she… (book=the-awakening&ch=25&p=23)
- S: I’ve been seeing the waves and the… (book=the-awakening&ch=32&p=56)
- S: She answered her husband with friendly evasiveness—not… (book=the-awakening&ch=34&p=7)
- K: And Nature takes no account of moral consequences, of arbitrary conditions which we create, and which we feel obliged to maintain at any cost. ([book=the-awakening&ch=37&p=8](/read/?book=the-awakening&ch=37&p=8))

### Kenneth Grahame

**The Wind in the Willows**: 4 kept of 28

- S: The Mole had been working very hard… (book=wind-in-the-willows&ch=0&p=0)
- S: Spring was moving in the air above… (book=wind-in-the-willows&ch=0&p=0)
- K: After all, the best part of a holiday is perhaps not so much to be resting yourself, as to see all the other fellows busy working. ([book=wind-in-the-willows&ch=0&p=7](/read/?book=wind-in-the-willows&ch=0&p=7))
- K: Believe me, my young friend, there is nothing—absolute nothing—half so much worth doing as simply messing about in boats. ([book=wind-in-the-willows&ch=0&p=26](/read/?book=wind-in-the-willows&ch=0&p=26))
- S: You must think me very rude; but… (book=wind-in-the-willows&ch=0&p=40)
- S: Weasels—and stoats—and foxes—and so on. They’re all… (book=wind-in-the-willows&ch=0&p=52)
- S: And that’s something that doesn’t matter, either… (book=wind-in-the-willows&ch=0&p=55)
- S: It’s never the wrong time to call… (book=wind-in-the-willows&ch=1&p=15)
- S: Somehow, it soon seemed taken for granted… (book=wind-in-the-willows&ch=1&p=44)
- S: Toad talked big about all he was… (book=wind-in-the-willows&ch=1&p=48)
- S: The poetry of motion! The real way… (book=wind-in-the-willows&ch=1&p=70)
- S: A careful inspection showed them that, even… (book=wind-in-the-willows&ch=1&p=75)
- S: Badger hates Society, and invitations, and dinner,… (book=wind-in-the-willows&ch=2&p=3)
- S: The whole wood seemed running now, running… (book=wind-in-the-willows&ch=2&p=32)
- S: There was the noise of a bolt… (book=wind-in-the-willows&ch=3&p=1)
- K: No animal, according to the rules of animal etiquette, is ever expected to do anything strenuous, or heroic, or even moderately active during the off-season of winter. ([book=wind-in-the-willows&ch=3&p=29](/read/?book=wind-in-the-willows&ch=3&p=29))
- S: Animals arrived, liked the look of the… (book=wind-in-the-willows&ch=3&p=76)
- K: Animals when in company walk in a proper and sensible manner, in single file, instead of sprawling all across the road and being of no use or support to each other in case of sudden trouble or danger. ([book=wind-in-the-willows&ch=5&p=13](/read/?book=wind-in-the-willows&ch=5&p=13))
- S: A bird piped suddenly, and was still;… (book=wind-in-the-willows&ch=6&p=25)
- S: Now you must surely hear it! Ah—at… (book=wind-in-the-willows&ch=6&p=32)
- S: Slowly, but with no doubt or hesitation… (book=wind-in-the-willows&ch=6&p=38)
- S: Perhaps he would never have dared to… (book=wind-in-the-willows&ch=6&p=42)
- S: All this he saw, for one moment… (book=wind-in-the-willows&ch=6&p=44)
- S: Sudden and magnificent, the sun’s broad golden… (book=wind-in-the-willows&ch=6&p=48)
- S: But Mole stood still a moment, held… (book=wind-in-the-willows&ch=6&p=53)
- S: No; I feel as if I had… (book=wind-in-the-willows&ch=6&p=64)
- S: Helper and healer, I cheer—Small waifs in… (book=wind-in-the-willows&ch=6&p=71)
- S: When it began to grow dark, the… (book=wind-in-the-willows&ch=11&p=0)

### L. Frank Baum

**The Marvelous Land of Oz**: 0 kept of 1

- S: Mombi was not exactly a Witch, because… (book=land-of-oz&ch=0&p=2)

**The Road to Oz**: 0 kept of 1

- S: He told Dorothy he had brushed his… (book=the-road-to-oz&ch=3&p=50)

**The Wonderful Wizard of Oz**: 1 kept of 5

- S: It was Toto that made Dorothy laugh,… (book=wizard-of-oz&ch=0&p=7)
- S: Dorothy looked, and gave a little cry… (book=wizard-of-oz&ch=1&p=12)
- S: There were only four witches in all… (book=wizard-of-oz&ch=1&p=24)
- K: There is no living thing that is not afraid when it faces danger. The true courage is in facing danger when you are afraid, and that kind of courage you have in plenty. ([book=wizard-of-oz&ch=14&p=88](/read/?book=wizard-of-oz&ch=14&p=88))
- S: I have heard that Glinda is a… (book=wizard-of-oz&ch=17&p=33)

### L. M. Montgomery

**Anne of Green Gables**: 5 kept of 9

- S: Oh, this is the most tragical thing… (book=anne-of-green-gables&ch=2&p=11)
- K: Isn’t it good just to be alive on a day like this? I pity the people who aren’t born yet for missing it. They may have good days, of course, but they can never have this one. ([book=anne-of-green-gables&ch=14&p=0](/read/?book=anne-of-green-gables&ch=14&p=0))
- S: He’s been visiting his cousins over in… (book=anne-of-green-gables&ch=14&p=23)
- K, cut: I’m so glad I live in a world where there are Octobers. ([book=anne-of-green-gables&ch=15&p=2](/read/?book=anne-of-green-gables&ch=15&p=2))
- K: Kindred spirits are not so scarce as I used to think. It’s splendid to find out there are so many of them in the world. ([book=anne-of-green-gables&ch=18&p=106](/read/?book=anne-of-green-gables&ch=18&p=106))
- K: Marilla, isn’t it nice to think that tomorrow is a new day with no mistakes in it yet? ([book=anne-of-green-gables&ch=20&p=68](/read/?book=anne-of-green-gables&ch=20&p=68))
- S: You don’t chatter half as much as… (book=anne-of-green-gables&ch=30&p=29)
- K: For we pay a price for everything we get or take in this world; and although ambitions are well worth having, they are not to be cheaply won, but exact their dues of work and self-denial, anxiety and discouragement. ([book=anne-of-green-gables&ch=35&p=1](/read/?book=anne-of-green-gables&ch=35&p=1))
- S: Who was that came up the lane… (book=anne-of-green-gables&ch=37&p=67)

**Anne of the Island**: 3 kept of 4

- K: She found, however, that revenge hurts nobody quite so much as the one who tries to inflict it. ([book=anne-of-the-island&ch=1&p=9](/read/?book=anne-of-the-island&ch=1&p=9))
- K: But feeling is so different from knowing. My common sense tells me all you can say, but there are times when common sense has no power over me. Common nonsense takes possession of my soul. ([book=anne-of-the-island&ch=1&p=19](/read/?book=anne-of-the-island&ch=1&p=19))
- K: What a comfort one familiar face is in a howling wilderness of strangers! ([book=anne-of-the-island&ch=2&p=22](/read/?book=anne-of-the-island&ch=2&p=22))
- S: But Anne no longer found it satisfying.… (book=anne-of-the-island&ch=40&p=14)

### L. T. Hobhouse

**Liberalism**: 12 kept of 20

- S: The modern State is the distinctive product… (book=liberalism&ch=0&p=0)
- S: At all times men have lived in… (book=liberalism&ch=0&p=1)
- K: The first condition of universal freedom, that is to say, is a measure of universal restraint. Without such restraint some men may be free but others will be unfree. ([book=liberalism&ch=2&p=7](/read/?book=liberalism&ch=2&p=7))
- K: If there is one law for the Government and another for its subjects, one for noble and another for commoner, one for rich and another for poor, the law does not guarantee liberty for all. ([book=liberalism&ch=2&p=10](/read/?book=liberalism&ch=2&p=10))
- K: Great changes are not caused by ideas alone; but they are not effected without ideas. ([book=liberalism&ch=11&p=0](/read/?book=liberalism&ch=11&p=0))
- K: To be effective men must act together, and to act together they must have a common understanding and a common object. ([book=liberalism&ch=11&p=0](/read/?book=liberalism&ch=11&p=0))
- K: The more the individual receives free scope for the play of his faculties, the more rapidly will society as a whole advance. ([book=liberalism&ch=11&p=24](/read/?book=liberalism&ch=11&p=24))
- S: If the child was helpless, was the… (book=liberalism&ch=12&p=16)
- K: True consent is free consent, and full freedom of consent implies equality on the part of both parties to the bargain. ([book=liberalism&ch=12&p=40](/read/?book=liberalism&ch=12&p=40))
- S: He is a citizen of the world… (book=liberalism&ch=13&p=8)
- K: Compulsion may be necessary for the purposes of external order, but it adds nothing to the inward life that is the true being of man. ([book=liberalism&ch=13&p=27](/read/?book=liberalism&ch=13&p=27))
- K: The Liberal does not meet opinions which he conceives to be false with toleration, as though they did not matter. He meets them with justice, and exacts for them a fair hearing as though they mattered just as much as his own. ([book=liberalism&ch=14&p=1](/read/?book=liberalism&ch=14&p=1))
- K: To move towards harmony is the persistent impulse of the rational being, even if the goal lies always beyond the reach of accomplished effort. ([book=liberalism&ch=14&p=43](/read/?book=liberalism&ch=14&p=43))
- S: Does scope for individual development, for example,… (book=liberalism&ch=15&p=0)
- S: The fancied clearness of Utopian vision is… (book=liberalism&ch=16&p=6)
- S: Other great sources of wealth are found… (book=liberalism&ch=16&p=61)
- P: In modern industry there is very little… (book=liberalism&ch=16&p=73)
- K: What we possess has its intrinsic value, but how we came to possess it is also an important question. ([book=liberalism&ch=17&p=43](/read/?book=liberalism&ch=17&p=43))
- K: Some men are much better and wiser than others, but experience seems to show that hardly any man is so much better or wiser than others that he can permanently stand the test of irresponsible power over them. ([book=liberalism&ch=17&p=49](/read/?book=liberalism&ch=17&p=49))
- K: We need less of the fanatics of sectarianism and more of the unifying mind. ([book=liberalism&ch=17&p=104](/read/?book=liberalism&ch=17&p=104))

### Laurence Sterne

**The Life and Opinions of Tristram Shandy, Gentleman**: 0 kept of 3

- S: Pray, my Dear, quoth my mother, have… (book=tristram-shandy&ch=0&p=1)
- S: Had he been whistled up to London,… (book=tristram-shandy&ch=15&p=1)
- S: Shall we be destined to the days… (book=tristram-shandy&ch=125&p=6)

### Leo Tolstoy

**War and Peace**: 1 kept of 4

- S: Now about your family. Do you know… (book=war-and-peace&ch=0&p=29)
- S: Every act of theirs, which appears to… (book=war-and-peace&ch=166&p=28)
- K: To love life is to love God. Harder and more blessed than all else is to love this life in one’s sufferings, in innocent sufferings. ([book=war-and-peace&ch=311&p=2](/read/?book=war-and-peace&ch=311&p=2))
- S: All that may be so and mankind… (book=war-and-peace&ch=352&p=31)

**What Is Art?**: 2 kept of 6

- K: Humanity unceasingly moves forward from a lower, more partial, and obscure understanding of life, to one more general and more lucid. ([book=what-is-art&ch=5&p=2](/read/?book=what-is-art&ch=5&p=2))
- S: And this was the state of things… (book=what-is-art&ch=5&p=20)
- S: No longer able to believe in the… (book=what-is-art&ch=5&p=33)
- S: And, having acknowledged their criterion of what… (book=what-is-art&ch=5&p=38)
- S: Evidently the Greek sages began to draw… (book=what-is-art&ch=6&p=6)
- K: The assertion that art may be good art, and at the same time incomprehensible to a great number of people, is extremely unjust, and its consequences are ruinous to art itself; but at the same time it is so common and has so eaten into our conceptions, that it is impossible sufficiently to elucidate all the absurdity of it. ([book=what-is-art&ch=9&p=161](/read/?book=what-is-art&ch=9&p=161))

### Lewis Carroll

**Alice’s Adventures in Wonderland**: 3 kept of 11

- K: I don’t know the meaning of half those long words, and, what’s more, I don’t believe you do either! ([book=alice-in-wonderland&ch=2&p=15](/read/?book=alice-in-wonderland&ch=2&p=15))
- S: Alice thought the whole thing very absurd,… (book=alice-in-wonderland&ch=2&p=30)
- S: And oh, I wish you could see… (book=alice-in-wonderland&ch=2&p=47)
- S: And your hair has become very white;… (book=alice-in-wonderland&ch=4&p=26)
- K: Speak roughly to your little boy, / And beat him when he sneezes: / He only does it to annoy, / Because he knows it teases. ([book=alice-in-wonderland&ch=5&p=38](/read/?book=alice-in-wonderland&ch=5&p=38))
- S: I speak severely to my boy, /… (book=alice-in-wonderland&ch=5&p=42)
- S: They’re dreadfully fond of beheading people here;… (book=alice-in-wonderland&ch=7&p=45)
- S: I’ve read that in some book, but… (book=alice-in-wonderland&ch=7&p=58)
- K: Everything’s got a moral, if only you can find it. ([book=alice-in-wonderland&ch=8&p=6](/read/?book=alice-in-wonderland&ch=8&p=6))
- S: The Queen of Hearts, she made some… (book=alice-in-wonderland&ch=10&p=12)
- S: Rule Forty-two. All persons more than a… (book=alice-in-wonderland&ch=11&p=12)

**Sylvie and Bruno**: 1 kept of 7

- S: Let me pause for a moment to… (book=sylvie-and-bruno&ch=1&p=45)
- K: Be sure the safest rule is that we should not dare to live in any scene in which we dare not die. ([book=sylvie-and-bruno&ch=1&p=46](/read/?book=sylvie-and-bruno&ch=1&p=46))
- S: He thought he saw an Elephant, /… (book=sylvie-and-bruno&ch=6&p=34)
- S: He thought he saw a Banker’s Clerk… (book=sylvie-and-bruno&ch=8&p=17)
- S: When I shuts mine eyes, it’s to… (book=sylvie-and-bruno&ch=29&p=38)
- S: Say, what is the spell, when her… (book=sylvie-and-bruno&ch=47&p=77)
- S: Say, whence is the voice that, when… (book=sylvie-and-bruno&ch=47&p=84)

**Through the Looking-Glass**: 5 kept of 9

- S: One thing was certain, that the white… (book=through-the-looking-glass&ch=0&p=0)
- K: Now, here, you see, it takes all the running you can do, to keep in the same place. If you want to get somewhere else, you must run at least twice as fast as that! ([book=through-the-looking-glass&ch=1&p=71](/read/?book=through-the-looking-glass&ch=1&p=71))
- K: Speak in French when you can’t think of the English for a thing—turn out your toes as you walk—and remember who you are! ([book=through-the-looking-glass&ch=1&p=84](/read/?book=through-the-looking-glass&ch=1&p=84))
- K: ‘The time has come,’ the Walrus said, / ‘To talk of many things: / Of shoes—and ships—and sealing-wax— / Of cabbages—and kings— / And why the sea is boiling hot— / And whether pigs have wings.’ ([book=through-the-looking-glass&ch=3&p=40](/read/?book=through-the-looking-glass&ch=3&p=40))
- S: ‘I weep for you,’ the Walrus said.… (book=through-the-looking-glass&ch=3&p=46)
- K: The rule is, jam tomorrow and jam yesterday—but never jam today. ([book=through-the-looking-glass&ch=4&p=15](/read/?book=through-the-looking-glass&ch=4&p=15))
- K: Why, sometimes I’ve believed as many as six impossible things before breakfast. ([book=through-the-looking-glass&ch=4&p=55](/read/?book=through-the-looking-glass&ch=4&p=55))
- S: To be able to see Nobody! And… (book=through-the-looking-glass&ch=6&p=7)
- S: He’s an Anglo-Saxon Messenger—and those are Anglo-Saxon… (book=through-the-looking-glass&ch=6&p=9)

### Lewis Mumford

**The Story of Utopias**: 0 kept of 1

- S: Max Beer, in his History of British… (book=the-story-of-utopias&ch=94&p=6)

### Linda Brent

**Incidents in the Life of a Slave Girl**: 1 kept of 1

- K: The secrets of slavery are concealed like those of the Inquisition. My master was, to my knowledge, the father of eleven slaves. But did the mothers dare to tell who was the father of their children? Did the other slaves dare to allude to it, except in whispers among themselves? No, indeed! They knew too well the terrible consequences. ([book=incidents-in-the-life-of-a-slave-girl&ch=5&p=36](/read/?book=incidents-in-the-life-of-a-slave-girl&ch=5&p=36))

### Lord Dunsany

**The Sword of Welleran**: 0 kept of 1

- S: And Rold said: ‘What should a man… (book=the-sword-of-welleran&ch=0&p=25)

**The Gods of Pegāna**: 0 kept of 1

- S: Shall not black hills draw round in… (book=the-gods-of-pegana&ch=25&p=25)

### Louis Bromfield

**Early Autumn**: 0 kept of 1

- S: Watching life with the same passionate intensity… (book=early-autumn&ch=10&p=1)

### Louis Hémon

**Maria Chapdelaine**: 0 kept of 4

- S: The door opened, and the men of… (book=maria-chapdelaine&ch=0&p=1)
- S: The snow lay deep upon road and… (book=maria-chapdelaine&ch=0&p=2)
- S: Well he knew she was one of… (book=maria-chapdelaine&ch=4&p=91)
- S: The love of François Paradis for her,… (book=maria-chapdelaine&ch=5&p=28)

### Louisa May Alcott

**Little Women**: 2 kept of 4

- K: I am angry nearly every day of my life, Jo; but I have learned not to show it; and I still hope to learn not to feel it, though it may take me another forty years to do so. ([book=little-women&ch=7&p=78](/read/?book=little-women&ch=7&p=78))
- S: It was not a fashionable place, but,… (book=little-women&ch=35&p=4)
- K: Simple, sincere people seldom speak much of their piety; it shows itself in acts, rather than in words, and has more influence than homilies or protestations. ([book=little-women&ch=35&p=26](/read/?book=little-women&ch=35&p=26))
- S: Lovely weather so far; I don’t know… (book=little-women&ch=43&p=5)

### Lyndon B. Johnson

**Inaugural Address**: 6 kept of 9

- K: We are one nation and one people. Our fate as a nation and our future as a people rest not upon one citizen, but upon all citizens. ([book=inaugural-address-1965&ch=0&p=0](/read/?book=inaugural-address-1965&ch=0&p=0))
- S: Liberty was the second article of our… (book=inaugural-address-1965&ch=0&p=11)
- K: America would be a place where each man could be proud to be himself: stretching his talents, rejoicing in his work, important in the life of his neighbors and his nation. ([book=inaugural-address-1965&ch=0&p=11](/read/?book=inaugural-address-1965&ch=0&p=11))
- S: The American covenant called on us to… (book=inaugural-address-1965&ch=0&p=13)
- K: We aspire to nothing that belongs to others. We seek no dominion over our fellow man, but man’s dominion over tyranny and misery. ([book=inaugural-address-1965&ch=0&p=17](/read/?book=inaugural-address-1965&ch=0&p=17))
- K: Men want to be a part of a common enterprise—a cause greater than themselves. Each of us must find a way to advance the purpose of the Nation, thus finding new purpose for ourselves. Without this, we shall become a nation of strangers. ([book=inaugural-address-1965&ch=0&p=18](/read/?book=inaugural-address-1965&ch=0&p=18))
- K: I do not believe that the Great Society is the ordered, changeless, and sterile battalion of the ants. It is the excitement of becoming—always becoming, trying, probing, falling, resting, and trying again—but always trying and always gaining. ([book=inaugural-address-1965&ch=0&p=24](/read/?book=inaugural-address-1965&ch=0&p=24))
- K: If we fail now, we shall have forgotten in abundance what we learned in hardship: that democracy rests on faith, that freedom asks more than it gives, and that the judgment of God is harshest on those who are most favored. ([book=inaugural-address-1965&ch=0&p=26](/read/?book=inaugural-address-1965&ch=0&p=26))
- S: Our enemies have always made the same… (book=inaugural-address-1965&ch=0&p=29)

**Address on Vietnam and the Decision Not to Seek Reelection**: 2 kept of 4

- S: Of those to whom much is given,… (book=johnson-renunciation-speech&ch=2&p=18)
- K: Yet, I believe that we must always be mindful of this one thing, whatever the trials and the tests ahead. The ultimate strength of our country and our cause will lie not in powerful weapons or infinite resources or boundless wealth, but will lie in the unity of our people. ([book=johnson-renunciation-speech&ch=2&p=22](/read/?book=johnson-renunciation-speech&ch=2&p=22))
- K: Throughout my entire public career I have followed the personal philosophy that I am a free man, an American, a public servant, and a member of my party, in that order always and only. ([book=johnson-renunciation-speech&ch=2&p=24](/read/?book=johnson-renunciation-speech&ch=2&p=24))
- S: Believing this as I do, I have… (book=johnson-renunciation-speech&ch=2&p=35)

**Let Us Continue**: 0 kept of 3

- S: We will serve all the nation, not… (book=let-us-continue&ch=0&p=9)
- S: An assassin’s bullet has thrust upon me… (book=let-us-continue&ch=0&p=12)
- S: With equal firmness, I believe in the… (book=let-us-continue&ch=0&p=22)

**The American Promise**: 10 kept of 14

- K: I speak tonight for the dignity of man and the destiny of democracy. ([book=we-shall-overcome&ch=0&p=1](/read/?book=we-shall-overcome&ch=0&p=1))
- K: At times history and fate meet at a single time in a single place to shape a turning point in man’s unending search for freedom. ([book=we-shall-overcome&ch=0&p=3](/read/?book=we-shall-overcome&ch=0&p=3))
- K: Our mission is at once the oldest and the most basic of this country: to right wrong, to do justice, to serve man. ([book=we-shall-overcome&ch=0&p=7](/read/?book=we-shall-overcome&ch=0&p=7))
- K: There is no Southern problem. There is no Northern problem. There is only an American problem. And we are met here tonight as Americans—not as Democrats or Republicans-we are met here as Americans to solve that problem. ([book=we-shall-overcome&ch=0&p=11](/read/?book=we-shall-overcome&ch=0&p=11))
- K: Every American citizen must have an equal right to vote. There is no reason which can excuse the denial of that right. There is no duty which weighs more heavily on us than the duty we have to ensure that right. ([book=we-shall-overcome&ch=0&p=16](/read/?book=we-shall-overcome&ch=0&p=16))
- S: The Constitution says that no person shall… (book=we-shall-overcome&ch=0&p=22)
- S: But even if we pass this bill,… (book=we-shall-overcome&ch=0&p=44)
- K: So I say to all of you here, and to all in the Nation tonight, that those who appeal to you to hold on to the past do so at the cost of denying you your future. ([book=we-shall-overcome&ch=1&p=3](/read/?book=we-shall-overcome&ch=1&p=3))
- K: These are the enemies: poverty, ignorance, disease. They are the enemies and not our fellow man, not our neighbor. And these enemies too, poverty, disease and ignorance, we shall overcome. ([book=we-shall-overcome&ch=1&p=4](/read/?book=we-shall-overcome&ch=1&p=4))
- K: For at the real heart of battle for equality is a deep-seated belief in the democratic process. Equality depends not on the force of arms or tear gas but upon the force of moral right; not on recourse to violence but on respect for law and order. ([book=we-shall-overcome&ch=1&p=13](/read/?book=we-shall-overcome&ch=1&p=13))
- S: We will guard against violence, knowing it… (book=we-shall-overcome&ch=1&p=17)
- K: In Selma as elsewhere we seek and pray for peace. We seek order. We seek unity. But we will not accept the peace of stifled rights, or the order imposed by fear, or the unity that stifles protest. For peace cannot be purchased at the cost of liberty. ([book=we-shall-overcome&ch=1&p=18](/read/?book=we-shall-overcome&ch=1&p=18))
- K: All Americans must have the privileges of citizenship regardless of race. ([book=we-shall-overcome&ch=1&p=23](/read/?book=we-shall-overcome&ch=1&p=23))
- S: God will not favor everything that we… (book=we-shall-overcome&ch=1&p=39)

### Lysander Spooner

**No Treason**: 2 kept of 4

- K: The fact is that the government, like a highwayman, says to a man: Your money, or your life. And many, if not most, taxes are paid under the compulsion of that threat. ([book=no-treason&ch=18&p=2](/read/?book=no-treason&ch=18&p=2))
- S: The government does not, indeed, waylay a… (book=no-treason&ch=18&p=3)
- S: The highwayman takes solely upon himself the… (book=no-treason&ch=18&p=4)
- K: A man is none the less a slave because he is allowed to choose a new master once in a term of years. ([book=no-treason&ch=21&p=7](/read/?book=no-treason&ch=21&p=7))

### M. E. Braddon

**Aurora Floyd**: 1 kept of 1

- K: Self-assertion may deceive the ignorant for a time; but when the noise dies away, we cut open the drum, and find that it was emptiness that made the music. ([book=aurora-floyd&ch=21&p=115](/read/?book=aurora-floyd&ch=21&p=115))

**Lady Audley’s Secret**: 2 kept of 12

- S: For you see, Miss Lucy Graham was… (book=lady-audleys-secret&ch=0&p=26)
- S: The widower only sighed and puffed his… (book=lady-audleys-secret&ch=6&p=62)
- S: As he sat in the deep embrasure… (book=lady-audleys-secret&ch=10&p=26)
- S: Why, I can’t help smiling at people,… (book=lady-audleys-secret&ch=13&p=19)
- S: Seated in the embrasure of this window,… (book=lady-audleys-secret&ch=14&p=62)
- S: Silent and self-constrained, she seemed to hold… (book=lady-audleys-secret&ch=16&p=21)
- S: The wind came whistling up across the… (book=lady-audleys-secret&ch=16&p=46)
- S: He was a square, pale-faced man of… (book=lady-audleys-secret&ch=21&p=37)
- K: We are apt to be angry with this cruel hardness in our life—this unflinching regularity in the smaller wheels and meaner mechanism of the human machine, which knows no stoppage or cessation, though the mainspring be forever hollow, and the hands pointing to purposeless figures on a shattered dial. ([book=lady-audleys-secret&ch=23&p=12](/read/?book=lady-audleys-secret&ch=23&p=12))
- K: Now love is so very subtle an essence, such an indefinable metaphysical marvel, that its due force, though very cruelly felt by the sufferer himself, is never clearly understood by those who look on at its torments and wonder why he takes the common fever so badly. ([book=lady-audleys-secret&ch=32&p=27](/read/?book=lady-audleys-secret&ch=32&p=27))
- S: He forgot that love, which is a… (book=lady-audleys-secret&ch=32&p=30)
- S: He went in search of that honored… (book=lady-audleys-secret&ch=33&p=26)

### Marcus Aurelius

**Meditations**: 18 kept of 55

- K: Let no act be done without a purpose, nor otherwise than according to the perfect principles of art. ([book=meditations&ch=3&p=2](/read/?book=meditations&ch=3&p=2))
- S: Many grains of frankincense on the same… (book=meditations&ch=3&p=22)
- K: How much trouble he avoids who does not look to see what his neighbour says or does or thinks, but only to what he does himself, that it may be just and pure; or as Agathon says, look not round at the depraved morals of others, but run straight along the line without deviating from it. ([book=meditations&ch=3&p=25](/read/?book=meditations&ch=3&p=25))
- S: Everything harmonizes with me, which is harmonious… (book=meditations&ch=3&p=36)
- K: In the morning when thou risest unwillingly, let this thought be present—I am rising to the work of a human being. ([book=meditations&ch=4&p=0](/read/?book=meditations&ch=4&p=0))
- K: Reverence that which is best in the universe; and this is that which makes use of all things and directs all things. ([book=meditations&ch=4&p=46](/read/?book=meditations&ch=4&p=46))
- K: Reverence the gods, and help men. Short is life. There is only one fruit of this terrene life, a pious disposition and social acts. ([book=meditations&ch=5&p=39](/read/?book=meditations&ch=5&p=39))
- K: I consist of a little body and a soul. Now to this little body all things are indifferent, for it is not able to perceive differences. ([book=meditations&ch=5&p=44](/read/?book=meditations&ch=5&p=44))
- K: That which is not good for the swarm, neither is it good for the bee. ([book=meditations&ch=5&p=77](/read/?book=meditations&ch=5&p=77))
- K: It is thy duty then in the midst of such things to show good humour and not a proud air; to understand however that every man is worth just so much as the things are worth about which he busies himself. ([book=meditations&ch=6&p=3](/read/?book=meditations&ch=6&p=3))
- N: From Plato: The man who has an… (book=meditations&ch=6&p=39)
- N: If gods care not for me and… (book=meditations&ch=6&p=44)
- N: For thus it is, men of Athens,… (book=meditations&ch=6&p=48)
- S: Another may be more expert in casting… (book=meditations&ch=6&p=56)
- S: Where any work can be done conformably… (book=meditations&ch=6&p=57)
- S: But every being ought to do that… (book=meditations&ch=6&p=60)
- S: The nature of the All moved to… (book=meditations&ch=6&p=89)
- S: Constantly and, if it be possible, on… (book=meditations&ch=7&p=17)
- K: Thou sufferest this justly: for thou choosest rather to become good tomorrow than to be good today. ([book=meditations&ch=7&p=28](/read/?book=meditations&ch=7&p=28))
- S: Remember this then, that this little compound,… (book=meditations&ch=7&p=32)
- S: Suppose that thou hast detached thyself from… (book=meditations&ch=7&p=42)
- S: For as the universal nature converts and… (book=meditations&ch=7&p=44)
- S: If thou canst see sharp, look and… (book=meditations&ch=7&p=49)
- S: She is content then with her own… (book=meditations&ch=7&p=68)
- S: What then dost thou think of him… (book=meditations&ch=7&p=72)
- K: No longer let thy breathing only act in concert with the air which surrounds thee, but let thy intelligence also now be in harmony with the intelligence which embraces all things. ([book=meditations&ch=7&p=74](/read/?book=meditations&ch=7&p=74))
- S: Set thyself in motion, if it is… (book=meditations&ch=8&p=46)
- S: Let there be freedom from perturbations with… (book=meditations&ch=8&p=50)
- S: The rottenness of the matter which is… (book=meditations&ch=8&p=55)
- K: Whether the universe is a concourse of atoms, or nature is a system, let this first be established, that I am a part of the whole which is governed by nature; next, I am in a manner intimately related to the parts which are of the same kind with myself. ([book=meditations&ch=9&p=10](/read/?book=meditations&ch=9&p=10))
- S: For the whole contains nothing which is… (book=meditations&ch=9&p=11)
- K: By remembering, then, that I am a part of such a whole, I shall be content with everything that happens. ([book=meditations&ch=9&p=11](/read/?book=meditations&ch=9&p=11))
- S: And inasmuch as I am in a… (book=meditations&ch=9&p=12)
- S: If, then, thou maintainest thyself in the… (book=meditations&ch=9&p=21)
- S: Acquire the contemplative way of seeing how… (book=meditations&ch=9&p=28)
- K: He who follows reason in all things is both tranquil and active at the same time, and also cheerful and collected. ([book=meditations&ch=9&p=31](/read/?book=meditations&ch=9&p=31))
- S: Let this always be plain to thee,… (book=meditations&ch=9&p=43)
- K: He who flies from his master is a runaway; but the law is master, and he who breaks the law is a runaway. ([book=meditations&ch=9&p=45](/read/?book=meditations&ch=9&p=45))
- S: And he also who is grieved or… (book=meditations&ch=9&p=45)
- S: And place before thy eyes entire dramas… (book=meditations&ch=9&p=48)
- S: For by attending to this thou wilt… (book=meditations&ch=9&p=52)
- K: For thus continuously thou wilt look at human things as smoke and nothing at all; especially if thou reflectest at the same time that what has once changed will never exist again in the infinite duration of time. ([book=meditations&ch=9&p=54](/read/?book=meditations&ch=9&p=54))
- P: And why art thou not content to… (book=meditations&ch=9&p=54)
- S: For what else are all these things,… (book=meditations&ch=9&p=55)
- K: Persevere then until thou shalt have made these things thy own, as the stomach which is strengthened makes all things its own, as the blazing fire makes flame and brightness out of everything that is thrown into it. ([book=meditations&ch=9&p=55](/read/?book=meditations&ch=9&p=55))
- S: Now, it is not given to a… (book=meditations&ch=9&p=59)
- S: But intelligence and reason are able to… (book=meditations&ch=9&p=59)
- S: Place before thy eyes this facility with… (book=meditations&ch=9&p=60)
- S: For all other obstacles either affect the… (book=meditations&ch=9&p=60)
- S: Now, in the case of all things… (book=meditations&ch=9&p=61)
- K: But a brief existence is common to all things, and yet thou avoidest and pursuest all things as if they would be eternal. ([book=meditations&ch=9&p=66](/read/?book=meditations&ch=9&p=66))
- S: The healthy eye ought to see all… (book=meditations&ch=9&p=67)
- K: There is no man so fortunate that there shall not be by him when he is dying some who are pleased with what is going to happen. ([book=meditations&ch=9&p=69](/read/?book=meditations&ch=9&p=69))
- S: For indeed there is no more use… (book=meditations&ch=9&p=75)
- S: Depart then satisfied, for he also who… (book=meditations&ch=11&p=54)

### Margaret Chase Smith

**Declaration of Conscience**: 2 kept of 2

- K: Surely the United States Senate is big enough to take self-criticism and self-appraisal. Surely we should be able to take the same kind of character attacks that we dish out to outsiders. ([book=declaration-of-conscience&ch=0&p=7](/read/?book=declaration-of-conscience&ch=0&p=7))
- K: As a United States Senator, I am not proud of the way in which the Senate has been made a publicity platform for irresponsible sensationalism. ([book=declaration-of-conscience&ch=0&p=29](/read/?book=declaration-of-conscience&ch=0&p=29))

### Mark Twain

**The Man that Corrupted Hadleyburg**: 0 kept of 2

- S: He had only one vanity; he thought… (book=the-man-that-corrupted-hadleyburg&ch=0&p=74)
- S: Why, you simple creatures, the weakest of… (book=the-man-that-corrupted-hadleyburg&ch=2&p=174)

**A Connecticut Yankee in King Arthur’s Court**: 6 kept of 7

- K: But that is the way we are made: we don’t reason, where we feel; we just feel. ([book=connecticut-yankee&ch=11&p=47](/read/?book=connecticut-yankee&ch=11&p=47))
- K: You can’t reason with your heart; it has its own laws, and thumps about things which the intellect scorns. ([book=connecticut-yankee&ch=20&p=20](/read/?book=connecticut-yankee&ch=20&p=20))
- K: Whenever the literary German dives into a sentence, that is the last you are going to see of him till he emerges on the other side of his Atlantic with his verb in his mouth. ([book=connecticut-yankee&ch=22&p=62](/read/?book=connecticut-yankee&ch=22&p=62))
- K: You can’t throw too much style into a miracle. It costs trouble, and work, and sometimes money; but it pays in the end. ([book=connecticut-yankee&ch=23&p=42](/read/?book=connecticut-yankee&ch=23&p=42))
- S: It is a mystery that is hidden… (book=connecticut-yankee&ch=25&p=53)
- K: The fact is, the king was a good deal more than a king, he was a man; and when a man is a man, you can’t knock it out of him. ([book=connecticut-yankee&ch=35&p=12](/read/?book=connecticut-yankee&ch=35&p=12))
- K: I couldn’t tell; it mightn’t be anything at all; you can’t depend on your eyes when your imagination is out of focus. ([book=connecticut-yankee&ch=43&p=68](/read/?book=connecticut-yankee&ch=43&p=68))

**The Adventures of Huckleberry Finn**: 3 kept of 22

- S: You don’t know about me without you… (book=huckleberry-finn&ch=0&p=0)
- S: Her sister, Miss Watson, a tolerable slim… (book=huckleberry-finn&ch=0&p=9)
- S: If you are with the quality, or… (book=huckleberry-finn&ch=1&p=3)
- S: Jim was most ruined for a servant,… (book=huckleberry-finn&ch=1&p=13)
- S: Now, we’ll start this band of robbers… (book=huckleberry-finn&ch=1&p=18)
- S: I had been to school most all… (book=huckleberry-finn&ch=3&p=0)
- S: He had been drunk over in town,… (book=huckleberry-finn&ch=5&p=18)
- S: A man can’t get his rights in… (book=huckleberry-finn&ch=5&p=20)
- S: I took the canoe out from the… (book=huckleberry-finn&ch=10&p=83)
- S: Well, then, says I, what’s the use… (book=huckleberry-finn&ch=15&p=51)
- S: One was Pilgrim’s Progress, about a man… (book=huckleberry-finn&ch=16&p=64)
- S: Everybody loved to have him around, too;… (book=huckleberry-finn&ch=17&p=3)
- S: If you notice, most folks don’t go… (book=huckleberry-finn&ch=17&p=52)
- S: We said there warn’t no home like… (book=huckleberry-finn&ch=17&p=104)
- K: The pitifulest thing out is a mob; that’s what an army is—a mob; they don’t fight with courage that’s born in them, but with courage that’s borrowed from their mass, and from their officers. But a mob without any man at the head of it is beneath pitifulness. ([book=huckleberry-finn&ch=21&p=11](/read/?book=huckleberry-finn&ch=21&p=11))
- S: Well, that’s what I’m a-saying; all kings… (book=huckleberry-finn&ch=22&p=24)
- D: Hain’t we got all the fools in… (book=huckleberry-finn&ch=25&p=97)
- S: I don’t want no better book than… (book=huckleberry-finn&ch=27&p=39)
- S: I couldn’t bear to think about it;… (book=huckleberry-finn&ch=28&p=83)
- K: It was a dreadful thing to see. Human beings can be awful cruel to one another. ([book=huckleberry-finn&ch=32&p=73](/read/?book=huckleberry-finn&ch=32&p=73))
- S: When a prisoner of style escapes it’s… (book=huckleberry-finn&ch=38&p=34)
- K: I do not wish any reward but to know I have done the right thing. ([book=huckleberry-finn&ch=38&p=44](/read/?book=huckleberry-finn&ch=38&p=44))

**The Innocents Abroad**: 1 kept of 4

- K: I used to worship the mighty genius of Michelangelo—that man who was great in poetry, painting, sculpture, architecture—great in everything he undertook. But I do not want Michelangelo for breakfast—for luncheon—for dinner—for tea—for supper—for between meals. I like a change, occasionally. ([book=innocents-abroad&ch=26&p=17](/read/?book=innocents-abroad&ch=26&p=17))
- S: Enough, enough, enough! Say no more! Lump… (book=innocents-abroad&ch=26&p=20)
- S: I wish Europe would let Russia annihilate… (book=innocents-abroad&ch=41&p=34)
- S: It is because they get him confused… (book=innocents-abroad&ch=54&p=19)

**The Prince and the Pauper**: 1 kept of 8

- S: If that I could but clothe me… (book=prince-and-pauper&ch=2&p=62)
- S: A few minutes later the little Prince… (book=prince-and-pauper&ch=2&p=65)
- S: I beseech your good lordship that order… (book=prince-and-pauper&ch=14&p=47)
- S: The distant dogs howled, the melancholy kine… (book=prince-and-pauper&ch=17&p=60)
- S: Unhand me, thou foolish creature; it was… (book=prince-and-pauper&ch=21&p=33)
- K, cut: The world is made wrong; kings should go to school to their own laws, at times, and so learn mercy. ([book=prince-and-pauper&ch=26&p=87](/read/?book=prince-and-pauper&ch=26&p=87))
- S: Where lieth the Great Seal? Answer me… (book=prince-and-pauper&ch=31&p=40)
- S: What dost thou know of suffering and… (book=prince-and-pauper&ch=33&p=16)

**Pudd’nhead Wilson**: 20 kept of 24

- K: Adam was but human—this explains it all. He did not want the apple for the apple’s sake, he wanted it only because it was forbidden. The mistake was in not forbidding the serpent; then he would have eaten the serpent. ([book=puddnhead-wilson&ch=1&p=0](/read/?book=puddnhead-wilson&ch=1&p=0))
- K: Whoever has lived long enough to find out what life is, knows how deep a debt of gratitude we owe to Adam, the first great benefactor of our race. He brought death into the world. ([book=puddnhead-wilson&ch=2&p=0](/read/?book=puddnhead-wilson&ch=2&p=0))
- K: Adam and Eve had many advantages, but the principal one was, that they escaped teething. ([book=puddnhead-wilson&ch=3&p=0](/read/?book=puddnhead-wilson&ch=3&p=0))
- S: There is this trouble about special providences—namely,… (book=puddnhead-wilson&ch=3&p=2)
- K: Training is everything. The peach was once a bitter almond; cauliflower is nothing but cabbage with a college education. ([book=puddnhead-wilson&ch=4&p=0](/read/?book=puddnhead-wilson&ch=4&p=0))
- S: Remark of Dr. Baldwin’s, concerning upstarts: We… (book=puddnhead-wilson&ch=4&p=2)
- K: Let us endeavor so to live that when we come to die even the undertaker will be sorry. ([book=puddnhead-wilson&ch=5&p=0](/read/?book=puddnhead-wilson&ch=5&p=0))
- K: Habit is habit, and not to be flung out of the window by any man, but coaxed downstairs a step at a time. ([book=puddnhead-wilson&ch=5&p=2](/read/?book=puddnhead-wilson&ch=5&p=2))
- K: One of the most striking differences between a cat and a lie is that a cat has only nine lives. ([book=puddnhead-wilson&ch=6&p=0](/read/?book=puddnhead-wilson&ch=6&p=0))
- K: The holy passion of Friendship is of so sweet and steady and loyal and enduring a nature that it will last through a whole lifetime, if not asked to lend money. ([book=puddnhead-wilson&ch=7&p=0](/read/?book=puddnhead-wilson&ch=7&p=0))
- K: Consider well the proportions of things. It is better to be a young June-bug than an old bird of paradise. ([book=puddnhead-wilson&ch=7&p=2](/read/?book=puddnhead-wilson&ch=7&p=2))
- K: Why is it that we rejoice at a birth and grieve at a funeral? It is because we are not the person involved. ([book=puddnhead-wilson&ch=8&p=0](/read/?book=puddnhead-wilson&ch=8&p=0))
- K: It is easy to find fault, if one has that disposition. There was once a man who, not being able to find any other fault with his coal, complained that there were too many prehistoric toads in it. ([book=puddnhead-wilson&ch=8&p=2](/read/?book=puddnhead-wilson&ch=8&p=2))
- K: As to the Adjective: when in doubt, strike it out. ([book=puddnhead-wilson&ch=10&p=2](/read/?book=puddnhead-wilson&ch=10&p=2))
- K: When I reflect upon the number of disagreeable people who I know have gone to a better world, I am moved to lead a different life. ([book=puddnhead-wilson&ch=12&p=0](/read/?book=puddnhead-wilson&ch=12&p=0))
- K: October. This is one of the peculiarly dangerous months to speculate in stocks in. The others are July, January, September, April, November, May, March, June, December, August, and February. ([book=puddnhead-wilson&ch=12&p=2](/read/?book=puddnhead-wilson&ch=12&p=2))
- K: Even popularity can be overdone. In Rome, along at first, you are full of regrets that Michelangelo died; but by and by you only regret that you didn’t see him do it. ([book=puddnhead-wilson&ch=16&p=0](/read/?book=puddnhead-wilson&ch=16&p=0))
- K: July 4. Statistics show that we lose more fools on this day than in all the other days of the year put together. This proves, by the number left in stock, that one Fourth of July per year is now inadequate, the country has grown so. ([book=puddnhead-wilson&ch=16&p=2](/read/?book=puddnhead-wilson&ch=16&p=2))
- K: Gratitude and treachery are merely the two extremities of the same procession. You have seen all of it that is worth staying for when the band and the gaudy officials have gone by. ([book=puddnhead-wilson&ch=17&p=0](/read/?book=puddnhead-wilson&ch=17&p=0))
- G (book=puddnhead-wilson&ch=17&p=2)
- K: Few things are harder to put up with than the annoyance of a good example. ([book=puddnhead-wilson&ch=18&p=0](/read/?book=puddnhead-wilson&ch=18&p=0))
- K: It were not best that we should all think alike; it is difference of opinion that makes horse-races. ([book=puddnhead-wilson&ch=18&p=2](/read/?book=puddnhead-wilson&ch=18&p=2))
- S: He is useless on top of the… (book=puddnhead-wilson&ch=20&p=0)
- K: April 1. This is the day upon which we are reminded of what we are on the other three hundred and sixty-four. ([book=puddnhead-wilson&ch=20&p=2](/read/?book=puddnhead-wilson&ch=20&p=2))

**Roughing It**: 0 kept of 1

- G (book=roughing-it&ch=53&p=30)

**The Adventures of Tom Sawyer**: 1 kept of 5

- S: He was not the Model Boy of… (book=tom-sawyer&ch=0&p=50)
- S: The minister gave out his text and… (book=tom-sawyer&ch=4&p=16)
- S: They said they would rather be outlaws… (book=tom-sawyer&ch=7&p=46)
- K: There comes a time in every rightly-constructed boy’s life when he has a raging desire to go somewhere and dig for hidden treasure. ([book=tom-sawyer&ch=24&p=0](/read/?book=tom-sawyer&ch=24&p=0))
- X (book=tom-sawyer&ch=28&p=48)

### Martin Van Buren

**Inaugural Address**: 0 kept of 2

- S: The practice of all my predecessors imposes… (book=inaugural-address-1837&ch=0&p=1)
- S: In receiving from the people the sacred… (book=inaugural-address-1837&ch=1&p=8)

### Mary Parker Follett

**The New State**: 0 kept of 1

- P: What then is the essence of the… (book=the-new-state&ch=2&p=0)

### Mary Shelley

**Frankenstein**: 4 kept of 17

- S: You will rejoice to hear that no… (book=frankenstein&ch=0&p=2)
- K: What can stop the determined heart and resolved will of man? ([book=frankenstein&ch=2&p=7](/read/?book=frankenstein&ch=2&p=7))
- K: Learn from me, if not by my precepts, at least by my example, how dangerous is the acquirement of knowledge, and how much happier that man is who believes his native town to be the world, than he who aspires to become greater than his nature will allow. ([book=frankenstein&ch=7&p=18](/read/?book=frankenstein&ch=7&p=18))
- S: No one can conceive the variety of… (book=frankenstein&ch=7&p=23)
- S: It was on a dreary night of… (book=frankenstein&ch=8&p=0)
- S: I started from my sleep with horror;… (book=frankenstein&ch=8&p=7)
- S: Farewell, sweet lady, dearest Elizabeth, my beloved… (book=frankenstein&ch=11&p=46)
- S: Thus not the tenderness of friendship, nor… (book=frankenstein&ch=12&p=23)
- S: Remember, that I am thy creature; I… (book=frankenstein&ch=13&p=25)
- S: I admired virtue and good feelings, and… (book=frankenstein&ch=16&p=29)
- S: Slave, I before reasoned with you, but… (book=frankenstein&ch=23&p=15)
- K: How mutable are our feelings, and how strange is that clinging love we have of life even in the excess of misery! ([book=frankenstein&ch=23&p=47](/read/?book=frankenstein&ch=23&p=47))
- S: The cup of life was poisoned forever;… (book=frankenstein&ch=24&p=58)
- K: Heavy misfortunes have befallen us; but let us only cling closer to what remains, and transfer our love for those whom we have lost, to those who yet live. ([book=frankenstein&ch=25&p=40](/read/?book=frankenstein&ch=25&p=40))
- S: I, the miserable and the abandoned, am… (book=frankenstein&ch=28&p=81)
- S: Some years ago, when the images which… (book=frankenstein&ch=28&p=87)
- S: My spirit will sleep in peace; or… (book=frankenstein&ch=28&p=90)

### Mary Wollstonecraft

**A Vindication of the Rights of Woman**: 4 kept of 4

- K: But one power should not be thrown down to exalt another—for all power intoxicates weak man; and its abuse proves, that the more equality there is established among men, the more virtue and happiness will reign in society. ([book=a-vindication-of-the-rights-of-woman&ch=0&p=30](/read/?book=a-vindication-of-the-rights-of-woman&ch=0&p=30))
- K: Strengthen the female mind by enlarging it, and there will be an end to blind obedience; but, as blind obedience is ever sought for by power, tyrants and sensualists are in the right when they endeavour to keep women in the dark, because the former only want slaves, and the latter a plaything. ([book=a-vindication-of-the-rights-of-woman&ch=1&p=43](/read/?book=a-vindication-of-the-rights-of-woman&ch=1&p=43))
- K: But should it be proved that woman is naturally weaker than man, from whence does it follow that it is natural for her to labour to become still weaker than nature intended her to be? ([book=a-vindication-of-the-rights-of-woman&ch=2&p=17](/read/?book=a-vindication-of-the-rights-of-woman&ch=2&p=17))
- K: To be a good mother—a woman must have sense, and that independence of mind which few women possess who are taught to depend entirely on their husbands. Meek wives are, in general, foolish mothers; wanting their children to love them best, and take their part, in secret, against the father, who is held up as a scarecrow. ([book=a-vindication-of-the-rights-of-woman&ch=9&p=12](/read/?book=a-vindication-of-the-rights-of-woman&ch=9&p=12))

**Letters Written During a Short Residence in Sweden, Norway, and Denmark**: 5 kept of 7

- K: The more I see of the world, the more I am convinced that civilisation is a blessing not sufficiently estimated by those who have not traced its progress; for it not only refines our enjoyments, but produces a variety which enables us to retain the primitive delicacy of our sensations. ([book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=1&p=5](/read/?book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=1&p=5))
- K: Surely something resides in this heart that is not perishable, and life is more than a dream. ([book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=7&p=13](/read/?book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=7&p=13))
- K: Friendship and domestic happiness are continually praised; yet how little is there of either in the world, because it requires more cultivation of mind to keep awake affection, even in our own hearts, than the common run of people suppose. ([book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=11&p=10](/read/?book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=11&p=10))
- K: Affection requires a firmer foundation than sympathy, and few people have a principle of action sufficiently stable to produce rectitude of feeling; for in spite of all the arguments I have heard to justify deviations from duty, I am persuaded that even the most spontaneous sensations are more under the direction of principle than weak people are willing to allow. ([book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=16&p=20](/read/?book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=16&p=20))
- K: Consequently executions, far from being useful examples to the survivors, have, I am persuaded, a quite contrary effect, by hardening the heart they ought to terrify. Besides the fear of an ignominious death, I believe, never deferred anyone from the commission of a crime, because, in committing it, the mind is roused to activity about present circumstances. ([book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=18&p=3](/read/?book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=18&p=3))
- S: In fact, from what I saw in… (book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=18&p=4)
- S: I viewed, with a mixture of pity… (book=letters-written-during-a-short-residence-in-sweden-norway-and-denmark&ch=21&p=25)

### Matthew Arnold

**Culture and Anarchy**: 3 kept of 6

- K: Culture looks beyond machinery, culture hates hatred; culture has but one great passion, the passion for sweetness and light. ([book=culture-and-anarchy&ch=0&p=123](/read/?book=culture-and-anarchy&ch=0&p=123))
- S: This is the social idea; and the… (book=culture-and-anarchy&ch=0&p=129)
- S: Thus everything in our political life tends… (book=culture-and-anarchy&ch=2&p=91)
- S: Hebraism and Hellenism—between these two points of… (book=culture-and-anarchy&ch=3&p=4)
- K: The governing idea of Hellenism is spontaneity of consciousness; that of Hebraism, strictness of conscience. ([book=culture-and-anarchy&ch=3&p=14](/read/?book=culture-and-anarchy&ch=3&p=14))
- K: No man, who knows nothing else, knows even his Bible. ([book=culture-and-anarchy&ch=4&p=39](/read/?book=culture-and-anarchy&ch=4&p=39))

### Max Beerbohm

**The Works of Max Beerbohm**: 0 kept of 1

- P: And now that the use of pigments… (book=the-works-of-max-beerbohm&ch=4&p=11)

**Zuleika Dobson**: 1 kept of 3

- S: Zuleika, on a desert island, would have… (book=zuleika-dobson&ch=1&p=26)
- K: The Socratic manner is not a game at which two can play. ([book=zuleika-dobson&ch=14&p=58](/read/?book=zuleika-dobson&ch=14&p=58))
- S: He carried his crusade into the Loder,… (book=zuleika-dobson&ch=14&p=85)

### Maximilien Robespierre

**His Last Speech**: 1 kept of 2

- K: The confirmation of the Republic has been my object; and I know that the Republic can be established only on the eternal basis of morality. ([book=robespierre-his-last-speech&ch=0&p=1](/read/?book=robespierre-his-last-speech&ch=0&p=1))
- S: My life? Oh, my life I abandon… (book=robespierre-his-last-speech&ch=0&p=1)

### Miguel de Cervantes Saavedra

**Don Quixote**: 0 kept of 1

- S: I have always heard it said, Sancho,… (book=don-quixote&ch=23&p=1)

### Miles Franklin

**My Brilliant Career**: 0 kept of 1

- S: Christmas, only distinguished from the fifty-two slow… (book=my-brilliant-career&ch=40&p=4)

### Nathaniel Hawthorne

**The Gray Champion**: 0 kept of 1

- S: Long, long may it be, ere he… (book=the-gray-champion&ch=0&p=53)

**Young Goodman Brown**: 0 kept of 1

- S: By the sympathy of your human hearts… (book=young-goodman-brown&ch=0&p=86)

**The Blithedale Romance**: 1 kept of 3

- S: In this predicament, I seriously wished—selfish as… (book=the-blithedale-romance&ch=5&p=5)
- S: What, in the name of common sense,… (book=the-blithedale-romance&ch=5&p=6)
- K: How many men, I wonder, does one meet with in a lifetime, whom he would choose for his deathbed companions! ([book=the-blithedale-romance&ch=5&p=20](/read/?book=the-blithedale-romance&ch=5&p=20))

**The House of the Seven Gables**: 1 kept of 2

- S: Halfway down a by-street of one of… (book=the-house-of-the-seven-gables&ch=0&p=0)
- K: Nevertheless, if we look through all the heroic fortunes of mankind, we shall find this same entanglement of something mean and trivial with whatever is noblest in joy or sorrow. Life is made up of marble and mud. ([book=the-house-of-the-seven-gables&ch=1&p=64](/read/?book=the-house-of-the-seven-gables&ch=1&p=64))

**The Scarlet Letter**: 1 kept of 4

- S: But there is a fatality, a feeling… (book=the-scarlet-letter&ch=4&p=7)
- S: But, indeed, he was blind and foolish,… (book=the-scarlet-letter&ch=11&p=74)
- S: What we did had a consecration of… (book=the-scarlet-letter&ch=16&p=43)
- K: It is a curious subject of observation and inquiry, whether hatred and love be not the same thing at bottom. ([book=the-scarlet-letter&ch=23&p=13](/read/?book=the-scarlet-letter&ch=23&p=13))

### O. Henry

**The Last Leaf**: 0 kept of 1

- S: But whenever my patient begins to count… (book=the-last-leaf&ch=0&p=10)

**The Vitagraphoscope**: 0 kept of 1

- S: The two in the edge of the… (book=short-fiction-henry&ch=174&p=23)

**A Tempered Wind**: 0 kept of 1

- S: She is pale but affectionate, clinging to… (book=short-fiction-henry&ch=272&p=32)

**Memoirs of a Yellow Dog**: 0 kept of 1

- P: If men knew how women pass the… (book=short-fiction-henry&ch=307&p=7)

**From Each According to His Ability**: 0 kept of 1

- S: Vuyning walked along Forty-fourth Street to Broadway,… (book=short-fiction-henry&ch=337&p=2)

**The Fool-Killer**: 0 kept of 1

- S: Kerner’s father was worth a couple of… (book=short-fiction-henry&ch=358&p=12)

**“Next to Reading Matter”**: 1 kept of 1

- K: History is bright and fiction dull with homely men who have charmed women. ([book=short-fiction-henry&ch=382&p=25](/read/?book=short-fiction-henry&ch=382&p=25))

### Olaf Stapledon

**Last and First Men**: 0 kept of 5

- S: There was, indeed, a time when China… (book=last-and-first-men&ch=8&p=13)
- S: At first it had been youth’s ideal… (book=last-and-first-men&ch=18&p=33)
- S: Religion finally severed the unity which all… (book=last-and-first-men&ch=24&p=16)
- S: And little by little it became evident… (book=last-and-first-men&ch=40&p=6)
- S: The beauty which they sought to create… (book=last-and-first-men&ch=45&p=34)

### Olaudah Equiano

**The Interesting Narrative of the Life of Olaudah Equiano**: 0 kept of 1

- S: I was named Olaudah, which, in our… (book=the-interesting-narrative-of-the-life-of-olaudah-equiano&ch=0&p=60)

### Oliver Goldsmith

**The Vicar of Wakefield**: 1 kept of 7

- S: From this motive, I had scarce taken… (book=oliver-goldsmith-vicar&ch=0&p=1)
- K: Then, pilgrim, turn, thy cares forego; / All earthborn cares are wrong: / Man wants but little here below, / Nor wants that little long. ([book=oliver-goldsmith-vicar&ch=7&p=16](/read/?book=oliver-goldsmith-vicar&ch=7&p=16))
- S: No, never, from this hour to part,… (book=oliver-goldsmith-vicar&ch=7&p=47)
- S: One of them, I thought, expressed her… (book=oliver-goldsmith-vicar&ch=8&p=6)
- S: A kind and gentle heart he had,… (book=oliver-goldsmith-vicar&ch=16&p=16)
- S: And in that town a dog was… (book=oliver-goldsmith-vicar&ch=16&p=17)
- S: This dog and man at first were… (book=oliver-goldsmith-vicar&ch=16&p=18)

**She Stoops to Conquer**: 0 kept of 5

- S: The genteel thing is the genteel thing… (book=she-stoops-to-conquer&ch=1&p=93)
- S: They may talk of a comet, or… (book=she-stoops-to-conquer&ch=2&p=41)
- S: We are the boys / That fears… (book=she-stoops-to-conquer&ch=2&p=247)
- S: O! sir, I must not tell my… (book=she-stoops-to-conquer&ch=3&p=132)
- S: Baw! damme, but I’ll fight you both,… (book=she-stoops-to-conquer&ch=4&p=157)

### Oscar Wilde

**A Woman of No Importance**: 4 kept of 9

- K: It is perfectly monstrous the way people go about, nowadays, saying things against one behind one’s back that are absolutely and entirely true. ([book=a-woman-of-no-importance&ch=0&p=88](/read/?book=a-woman-of-no-importance&ch=0&p=88))
- P: Women have become too brilliant. Nothing spoils… (book=a-woman-of-no-importance&ch=0&p=187)
- S: The Book of Life begins with a… (book=a-woman-of-no-importance&ch=0&p=266)
- K: If a man is a gentleman, he knows quite enough, and if he is not a gentleman, whatever he knows is bad for him. ([book=a-woman-of-no-importance&ch=2&p=4](/read/?book=a-woman-of-no-importance&ch=2&p=4))
- S: To be in it is merely a… (book=a-woman-of-no-importance&ch=2&p=31)
- P: But, to the philosopher, my dear Gerald,… (book=a-woman-of-no-importance&ch=2&p=35)
- K: When one is in love one begins by deceiving oneself. And one ends by deceiving others. That is what the world calls a romance. ([book=a-woman-of-no-importance&ch=2&p=53](/read/?book=a-woman-of-no-importance&ch=2&p=53))
- S: It is the privilege of people who… (book=a-woman-of-no-importance&ch=2&p=53)
- K: Women love us for our defects. If we have enough of them, they will forgive us everything, even our gigantic intellects. ([book=a-woman-of-no-importance&ch=2&p=97](/read/?book=a-woman-of-no-importance&ch=2&p=97))

**An Ideal Husband**: 0 kept of 3

- S: It is entirely composed now of beautiful… (book=an-ideal-husband&ch=0&p=31)
- P: Women have a wonderful instinct about things.… (book=an-ideal-husband&ch=1&p=2)
- S: Now don’t stir. I’ll be back in… (book=an-ideal-husband&ch=3&p=111)

**The Picture of Dorian Gray**: 46 kept of 61

- K: Conscience and cowardice are really the same things, Basil. Conscience is the trade-name of the firm. That is all. ([book=dorian-gray&ch=0&p=45](/read/?book=dorian-gray&ch=0&p=45))
- K: Now, the value of an idea has nothing whatsoever to do with the sincerity of the man who expresses it. Indeed, the probabilities are that the more insincere the man is, the more purely intellectual will the idea be, as in that case it will not be coloured by either his wants, his desires, or his prejudices. ([book=dorian-gray&ch=0&p=68](/read/?book=dorian-gray&ch=0&p=68))
- K: Poets are not so scrupulous as you are. They know how useful passion is for publication. Nowadays a broken heart will run to many editions. ([book=dorian-gray&ch=0&p=82](/read/?book=dorian-gray&ch=0&p=82))
- S: I think you are wrong, Basil, but… (book=dorian-gray&ch=0&p=84)
- K: Those who are faithful know only the trivial side of love: it is the faithless who know love’s tragedies. ([book=dorian-gray&ch=0&p=91](/read/?book=dorian-gray&ch=0&p=91))
- K: But the bravest man amongst us is afraid of himself. ([book=dorian-gray&ch=1&p=27](/read/?book=dorian-gray&ch=1&p=27))
- K: Nothing can cure the soul but the senses, just as nothing can cure the senses but the soul. ([book=dorian-gray&ch=1&p=42](/read/?book=dorian-gray&ch=1&p=42))
- K: Always! That is a dreadful word. It makes me shudder when I hear it. Women are so fond of using it. They spoil every romance by trying to make it last forever. It is a meaningless word, too. The only difference between a caprice and a lifelong passion is that the caprice lasts a little longer. ([book=dorian-gray&ch=1&p=68](/read/?book=dorian-gray&ch=1&p=68))
- K: Why, even in love it is purely a question for physiology. It has nothing to do with our own will. Young men want to be faithful, and are not; old men want to be faithless, and cannot: that is all one can say. ([book=dorian-gray&ch=1&p=133](/read/?book=dorian-gray&ch=1&p=133))
- K: I always like to know everything about my new friends, and nothing about my old ones. ([book=dorian-gray&ch=2&p=34](/read/?book=dorian-gray&ch=2&p=34))
- K: Philanthropic people lose all sense of humanity. It is their distinguishing characteristic. ([book=dorian-gray&ch=2&p=38](/read/?book=dorian-gray&ch=2&p=38))
- K: I can stand brute force, but brute reason is quite unbearable. There is something unfair about its use. It is hitting below the intellect. ([book=dorian-gray&ch=2&p=72](/read/?book=dorian-gray&ch=2&p=72))
- K: Well, the way of paradoxes is the way of truth. To test reality we must see it on the tight rope. When the verities become acrobats, we can judge them. ([book=dorian-gray&ch=2&p=76](/read/?book=dorian-gray&ch=2&p=76))
- K: I cannot sympathize with that. It is too ugly, too horrible, too distressing. There is something terribly morbid in the modern sympathy with pain. One should sympathize with the colour, the beauty, the joy of life. The less said about life’s sores, the better. ([book=dorian-gray&ch=2&p=80](/read/?book=dorian-gray&ch=2&p=80))
- K: The advantage of the emotions is that they lead us astray, and the advantage of science is that it is not emotional. ([book=dorian-gray&ch=2&p=84](/read/?book=dorian-gray&ch=2&p=84))
- K: Humanity takes itself too seriously. It is the world’s original sin. If the caveman had known how to laugh, history would have been different. ([book=dorian-gray&ch=2&p=87](/read/?book=dorian-gray&ch=2&p=87))
- K: Nowadays most people die of a sort of creeping common sense, and discover when it is too late that the only things one never regrets are one’s mistakes. ([book=dorian-gray&ch=2&p=96](/read/?book=dorian-gray&ch=2&p=96))
- K: He was always late on principle, his principle being that punctuality is the thief of time. ([book=dorian-gray&ch=3&p=2](/read/?book=dorian-gray&ch=3&p=2))
- K: I never talk during music—at least, during good music. If one hears bad music, it is one’s duty to drown it in conversation. ([book=dorian-gray&ch=3&p=13](/read/?book=dorian-gray&ch=3&p=13))
- K: Nowadays people know the price of everything and the value of nothing. ([book=dorian-gray&ch=3&p=17](/read/?book=dorian-gray&ch=3&p=17))
- K: Most people become bankrupt through having invested too heavily in the prose of life. To have ruined one’s self over poetry is an honour. ([book=dorian-gray&ch=3&p=80](/read/?book=dorian-gray&ch=3&p=80))
- K: People are very fond of giving away what they need most themselves. It is what I call the depth of generosity. ([book=dorian-gray&ch=3&p=115](/read/?book=dorian-gray&ch=3&p=115))
- K: Experience was of no ethical value. It was merely the name men gave to their mistakes. ([book=dorian-gray&ch=3&p=131](/read/?book=dorian-gray&ch=3&p=131))
- K: It was the passions about whose origin we deceived ourselves that tyrannized most strongly over us. Our weakest motives were those of whose nature we were conscious. ([book=dorian-gray&ch=3&p=135](/read/?book=dorian-gray&ch=3&p=135))
- S: Her eyes caught the melody and echoed… (book=dorian-gray&ch=4&p=8)
- S: She was free in her prison of… (book=dorian-gray&ch=4&p=9)
- K: Children begin by loving their parents; as they grow older they judge them; sometimes they forgive them. ([book=dorian-gray&ch=4&p=57](/read/?book=dorian-gray&ch=4&p=57))
- S: To be in love is to surpass… (book=dorian-gray&ch=4&p=68)
- S: Dorian is far too wise not to… (book=dorian-gray&ch=5&p=8)
- K: Whenever a man does a thoroughly stupid thing, it is always from the noblest motives. ([book=dorian-gray&ch=5&p=12](/read/?book=dorian-gray&ch=5&p=12))
- K: Pleasure is Nature’s test, her sign of approval. When we are happy, we are always good, but when we are good, we are not always happy. ([book=dorian-gray&ch=5&p=44](/read/?book=dorian-gray&ch=5&p=44))
- K: I should fancy that the real tragedy of the poor is that they can afford nothing but self-denial. Beautiful sins, like beautiful things, are the privilege of the rich. ([book=dorian-gray&ch=5&p=50](/read/?book=dorian-gray&ch=5&p=50))
- K: But then the only things that one can use in fiction are the things that one has ceased to use in fact. Believe me, no civilized man ever regrets a pleasure, and no uncivilized man ever knows what a pleasure is. ([book=dorian-gray&ch=5&p=54](/read/?book=dorian-gray&ch=5&p=54))
- P: Women, as some witty Frenchman once put… (book=dorian-gray&ch=5&p=61)
- K: There is always something ridiculous about the emotions of people whom one has ceased to love. ([book=dorian-gray&ch=6&p=56](/read/?book=dorian-gray&ch=6&p=56))
- K: There is a luxury in self-reproach. When we blame ourselves, we feel that no one else has a right to blame us. It is the confession, not the priest, that gives us absolution. ([book=dorian-gray&ch=7&p=23](/read/?book=dorian-gray&ch=7&p=23))
- K: It is only shallow people who require years to get rid of an emotion. A man who is master of himself can end a sorrow as easily as he can invent a pleasure. I don’t want to be at the mercy of my emotions. I want to use them, to enjoy them, and to dominate them. ([book=dorian-gray&ch=8&p=9](/read/?book=dorian-gray&ch=8&p=9))
- K: I cannot repeat an emotion. No one can, except sentimentalists. ([book=dorian-gray&ch=8&p=21](/read/?book=dorian-gray&ch=8&p=21))
- K: Art is always more abstract than we fancy. Form and colour tell us of form and colour—that is all. It often seems to me that art conceals the artist far more completely than it ever reveals him. ([book=dorian-gray&ch=8&p=60](/read/?book=dorian-gray&ch=8&p=60))
- S: What the worm was to the corpse,… (book=dorian-gray&ch=9&p=11)
- S: Yet, as has been said of him… (book=dorian-gray&ch=10&p=35)
- K: Is insincerity such a terrible thing? I think not. It is merely a method by which we can multiply our personalities. ([book=dorian-gray&ch=10&p=83](/read/?book=dorian-gray&ch=10&p=83))
- S: Dorian Gray had been poisoned by a… (book=dorian-gray&ch=10&p=97)
- K: I love scandals about other people, but scandals about myself don’t interest me. They have not got the charm of novelty. ([book=dorian-gray&ch=11&p=19](/read/?book=dorian-gray&ch=11&p=19))
- S: There are no such things. If a… (book=dorian-gray&ch=11&p=21)
- K: But youth smiles without any reason. It is one of its chiefest charms. ([book=dorian-gray&ch=13&p=1](/read/?book=dorian-gray&ch=13&p=1))
- K: There were sins whose fascination was more in the memory than in the doing of them, strange triumphs that gratified the pride more than the passions, and gave to the intellect a quickened sense of joy, greater than any joy they brought, or could ever bring, to the senses. ([book=dorian-gray&ch=13&p=5](/read/?book=dorian-gray&ch=13&p=5))
- S: Nobody ever commits a crime without doing… (book=dorian-gray&ch=13&p=55)
- K: A man can be happy with any woman, as long as he does not love her. ([book=dorian-gray&ch=14&p=49](/read/?book=dorian-gray&ch=14&p=49))
- K: Moderation is a fatal thing. Enough is as bad as a meal. More than enough is as good as a feast. ([book=dorian-gray&ch=14&p=54](/read/?book=dorian-gray&ch=14&p=54))
- S: For all sins, as theologians weary not… (book=dorian-gray&ch=15&p=53)
- K: I admit that I think that it is better to be beautiful than to be good. But on the other hand, no one is more ready than I am to acknowledge that it is better to be good than to be ugly. ([book=dorian-gray&ch=16&p=20](/read/?book=dorian-gray&ch=16&p=20))
- K: Every effect that one produces gives one an enemy. To be popular one must be a mediocrity. ([book=dorian-gray&ch=16&p=65](/read/?book=dorian-gray&ch=16&p=65))
- P: We women, as someone says, love with… (book=dorian-gray&ch=16&p=66)
- K: I have never searched for happiness. Who wants happiness? I have searched for pleasure. ([book=dorian-gray&ch=16&p=77](/read/?book=dorian-gray&ch=16&p=77))
- K: It was the imagination that made each crime bear its misshapen brood. In the common world of fact the wicked were not punished, nor the good rewarded. Success was given to the strong, failure thrust upon the weak. ([book=dorian-gray&ch=17&p=2](/read/?book=dorian-gray&ch=17&p=2))
- K: Shallow sorrows and shallow loves live on. The loves and sorrows that are great are destroyed by their own plenitude. ([book=dorian-gray&ch=17&p=7](/read/?book=dorian-gray&ch=17&p=7))
- P: It is one of the qualities in… (book=dorian-gray&ch=17&p=35)
- S: All ways end at the same point,… (book=dorian-gray&ch=17&p=56)
- K: To get back my youth I would do anything in the world, except take exercise, get up early, or be respectable. ([book=dorian-gray&ch=18&p=49](/read/?book=dorian-gray&ch=18&p=49))
- K: The tragedy of old age is not that one is old, but that one is young. ([book=dorian-gray&ch=18&p=52](/read/?book=dorian-gray&ch=18&p=52))

**The Importance of Being Earnest**: 3 kept of 8

- K: Oh! it is absurd to have a hard and fast rule about what one should read and what one shouldn’t. More than half of modern culture depends on what one shouldn’t read. ([book=earnest&ch=0&p=66](/read/?book=earnest&ch=0&p=66))
- K: The amount of women in London who flirt with their own husbands is perfectly scandalous. It looks so bad. It is simply washing one’s clean linen in public. ([book=earnest&ch=0&p=102](/read/?book=earnest&ch=0&p=102))
- S: I hear her hair has turned quite… (book=earnest&ch=0&p=136)
- P: The only way to behave to a… (book=earnest&ch=0&p=260)
- S: I hope, Cecily, I shall not offend… (book=earnest&ch=1&p=212)
- S: The home seems to me to be… (book=earnest&ch=1&p=290)
- K: Thirty-five is a very attractive age. London society is full of women of the very highest birth who have, of their own free choice, remained thirty-five for years. ([book=earnest&ch=2&p=107](/read/?book=earnest&ch=2&p=107))
- S: On the contrary, Aunt Augusta, I’ve now… (book=earnest&ch=2&p=200)

**Lady Windermere’s Fan**: 1 kept of 1

- K: Oh! gossip is charming! History is merely gossip. But scandal is gossip made tedious by morality. ([book=lady-windermeres-fan&ch=2&p=113](/read/?book=lady-windermeres-fan&ch=2&p=113))

**The Canterville Ghost**: 1 kept of 1

- K: Indeed, in many respects, she was quite English, and was an excellent example of the fact that we have really everything in common with America nowadays, except, of course, language. ([book=lord-arthur-saviles-crime-and-other-stories&ch=6&p=8](/read/?book=lord-arthur-saviles-crime-and-other-stories&ch=6&p=8))

**Hélas!**: 0 kept of 1

- S: Surely there was a time I might… (book=poetry-wilde&ch=28&p=1)

**Rosa Mystica, Requiescat**: 1 kept of 1

- K: Tread lightly, she is near / Under the snow, / Speak gently, she can hear / The daisies grow. ([book=poetry-wilde&ch=38&p=0](/read/?book=poetry-wilde&ch=38&p=0))

**The Harlot’s House**: 0 kept of 1

- S: And down the long and silent street,… (book=poetry-wilde&ch=98&p=11)

**The Ballad of Reading Gaol**: 8 kept of 11

- K: I never saw a man who looked / With such a wistful eye / Upon that little tent of blue / Which prisoners call the sky, / And at every drifting cloud that went / With sails of silver by. ([book=poetry-wilde&ch=121&p=2](/read/?book=poetry-wilde&ch=121&p=2))
- K: Yet each man kills the thing he loves, / By each let this be heard, / Some do it with a bitter look, / Some with a flattering word, / The coward does it with a kiss, / The brave man with a sword! ([book=poetry-wilde&ch=121&p=6](/read/?book=poetry-wilde&ch=121&p=6))
- K: It is sweet to dance to violins / When Love and Life are fair: / To dance to flutes, to dance to lutes / Is delicate and rare: / But it is not sweet with nimble feet / To dance upon the air! ([book=poetry-wilde&ch=122&p=8](/read/?book=poetry-wilde&ch=122&p=8))
- K: We were as men who through a fen / Of filthy darkness grope: / We did not dare to breathe a prayer, / Or to give our anguish scope: / Something was dead in each of us, / And what was dead was Hope. ([book=poetry-wilde&ch=123&p=30](/read/?book=poetry-wilde&ch=123&p=30))
- K: And all the woe that moved him so / That he gave that bitter cry, / And the wild regrets, and the bloody sweats, / None knew so well as I: / For he who lives more lives than one / More deaths than one must die. ([book=poetry-wilde&ch=123&p=36](/read/?book=poetry-wilde&ch=123&p=36))
- S: Yet all is well; he has but… (book=poetry-wilde&ch=124&p=22)
- K: I know not whether Laws be right, / Or whether Laws be wrong; / All that we know who lie in gaol / Is that the wall is strong; / And that each day is like a year, / A year whose days are long. ([book=poetry-wilde&ch=125&p=0](/read/?book=poetry-wilde&ch=125&p=0))
- K: This too I know—and wise it were / If each could know the same— / That every prison that men build / Is built with bricks of shame, / And bound with bars lest Christ should see / How men their brothers maim. ([book=poetry-wilde&ch=125&p=2](/read/?book=poetry-wilde&ch=125&p=2))
- K: The vilest deeds like poison weeds / Bloom well in prison-air; / It is only what is good in Man / That wastes and withers there: / Pale Anguish keeps the heavy gate, / And the Warder is Despair. ([book=poetry-wilde&ch=125&p=4](/read/?book=poetry-wilde&ch=125&p=4))
- S: Each narrow cell in which we dwell… (book=poetry-wilde&ch=125&p=6)
- S: How else but through a broken heart… (book=poetry-wilde&ch=125&p=13)

### Owen Wister

**The Virginian**: 1 kept of 1

- K: When yu’ can’t have what you choose, yu’ just choose what you have. ([book=the-virginian&ch=12&p=12](/read/?book=the-virginian&ch=12&p=12))

### P. G. Wodehouse

**The Man Who Disliked Cats**: 1 kept of 1

- K: He had the appearance of one who has searched for the leak in life’s gas-pipe with a lighted candle; of one whom the clenched fist of Fate has smitten beneath the temperamental third waistcoat-button. ([book=the-man-who-disliked-cats&ch=0&p=3](/read/?book=the-man-who-disliked-cats&ch=0&p=3))

**Leave It to Psmith**: 0 kept of 1

- S: These trousers may sit well, but, if… (book=leave-it-to-psmith&ch=11&p=23)

**Piccadilly Jim**: 1 kept of 2

- K: He wore the unmistakable look of a man about to be present at a row between women, and only a wet cat in a strange backyard bears itself with less jauntiness than a man faced by such a prospect. ([book=piccadilly-jim&ch=2&p=16](/read/?book=piccadilly-jim&ch=2&p=16))
- S: You have the aspect of one whom… (book=piccadilly-jim&ch=10&p=11)

**Psmith, Journalist**: 0 kept of 2

- S: So was victory turned into defeat, and… (book=psmith-journalist&ch=16&p=25)
- S: Work, the what’s-its-name of the thingummy and… (book=psmith-journalist&ch=24&p=18)

**Right Ho, Jeeves**: 0 kept of 24

- T: You know how it is with some… (book=right-ho-jeeves&ch=0&p=126)
- T: I mixed myself a beaker, while Gussie,… (book=right-ho-jeeves&ch=1&p=20)
- T: There is enough sadness in life without… (book=right-ho-jeeves&ch=1&p=77)
- T: A slight throbbing about the temples told… (book=right-ho-jeeves&ch=1&p=96)
- T: And a moment later there was a… (book=right-ho-jeeves&ch=2&p=54)
- T: In her spiritual makeup there is none… (book=right-ho-jeeves&ch=3&p=2)
- T: I goggled. Her words did not appear… (book=right-ho-jeeves&ch=3&p=39)
- T: He had been looking like a dead… (book=right-ho-jeeves&ch=5&p=13)
- T: And, anyway, no matter how much you… (book=right-ho-jeeves&ch=6&p=105)
- T: In build and appearance, Tuppy somewhat resembles… (book=right-ho-jeeves&ch=7&p=18)
- T: And as for Gussie Fink-Nottle, many an… (book=right-ho-jeeves&ch=8&p=164)
- T: He uttered a coarse expression which I… (book=right-ho-jeeves&ch=8&p=181)
- T: I remember when I was a kid… (book=right-ho-jeeves&ch=8&p=214)
- T: Though never for an instant faltering in… (book=right-ho-jeeves&ch=10&p=1)
- T: Then he rose and began to pace… (book=right-ho-jeeves&ch=10&p=40)
- T: I wouldn’t have said offhand that I… (book=right-ho-jeeves&ch=11&p=2)
- T: If you can visualize a bulldog which… (book=right-ho-jeeves&ch=11&p=10)
- T: Besides, isn’t there something in the book… (book=right-ho-jeeves&ch=14&p=65)
- T: He expressed the opinion that the world… (book=right-ho-jeeves&ch=16&p=91)
- T: Mark you, I don’t say I ever… (book=right-ho-jeeves&ch=17&p=0)
- T: It isn’t often that Aunt Dahlia, normally… (book=right-ho-jeeves&ch=19&p=52)
- T: Hunting, if indulged in regularly over a… (book=right-ho-jeeves&ch=19&p=56)
- T: If the prophet Job were to walk… (book=right-ho-jeeves&ch=19&p=99)
- T: There is about him something that seems… (book=right-ho-jeeves&ch=21&p=110)

**The Adventures of Sally**: 0 kept of 1

- S: And she’s got brains enough for two,… (book=the-adventures-of-sally&ch=17&p=13)

### P. T. Barnum

**Struggles and Triumphs**: 0 kept of 1

- P: In fact, as a general thing, money… (book=struggles-and-triumphs&ch=30&p=236)

**The Humbugs of the World**: 1 kept of 2

- S: A little reflection will show that humbug… (book=the-humbugs-of-the-world&ch=0&p=1)
- K: But however mysterious is nature, however ignorant the doctor, however imperfect the present state of physical science, the patronage and the success of quacks and quackeries are infinitely more wonderful than those of honest and laborious men of science and their careful experiments. ([book=the-humbugs-of-the-world&ch=27&p=18](/read/?book=the-humbugs-of-the-world&ch=27&p=18))

### Patrick Henry

**Give Me Liberty or Give Me Death**: 4 kept of 11

- S: The question before the House is one… (book=give-me-liberty-or-give-me-death&ch=0&p=0)
- S: Mr. President, it is natural to man… (book=give-me-liberty-or-give-me-death&ch=0&p=1)
- K: For my part, whatever anguish of spirit it may cost, I am willing to know the whole truth; to know the worst, and to provide for it. ([book=give-me-liberty-or-give-me-death&ch=0&p=1](/read/?book=give-me-liberty-or-give-me-death&ch=0&p=1))
- S: Are fleets and armies necessary to a… (book=give-me-liberty-or-give-me-death&ch=0&p=2)
- S: I repeat it, sir, we must fight!… (book=give-me-liberty-or-give-me-death&ch=0&p=2)
- S: They tell us, sir, that we are… (book=give-me-liberty-or-give-me-death&ch=0&p=3)
- K: The millions of people, armed in the holy cause of liberty, and in such a country as that which we possess, are invincible by any force which our enemy can send against us. ([book=give-me-liberty-or-give-me-death&ch=0&p=3](/read/?book=give-me-liberty-or-give-me-death&ch=0&p=3))
- K: The battle, sir, is not to the strong alone; it is to the vigilant, the active, the brave. ([book=give-me-liberty-or-give-me-death&ch=0&p=3](/read/?book=give-me-liberty-or-give-me-death&ch=0&p=3))
- S: If we were base enough to desire… (book=give-me-liberty-or-give-me-death&ch=0&p=3)
- S: The war is inevitable—and let it come!… (book=give-me-liberty-or-give-me-death&ch=0&p=3)
- K: It is in vain, sir, to extenuate the matter. Gentlemen may cry, Peace, Peace—but there is no peace. ([book=give-me-liberty-or-give-me-death&ch=0&p=4](/read/?book=give-me-liberty-or-give-me-death&ch=0&p=4))

### Patrick Pearse

**At the Grave of O'Donovan Rossa**: 1 kept of 1

- K: Life springs from death: and from the graves of patriot men and women spring living nations. ([book=pearse-odonovan-rossa&ch=0&p=4](/read/?book=pearse-odonovan-rossa&ch=0&p=4))

### Peter Kropotkin

**Memoirs of a Revolutionist**: 0 kept of 3

- S: The former works admirably in a military… (book=memoirs-of-a-revolutionist&ch=25&p=19)
- S: Belief in an icecap reaching Middle Europe… (book=memoirs-of-a-revolutionist&ch=29&p=14)
- S: What if that knowledge—and only that—should become… (book=memoirs-of-a-revolutionist&ch=29&p=16)

**Mutual Aid**: 1 kept of 7

- K: Mutual aid is as much a law of nature as mutual struggle, and that law will become still more apparent when we have analyzed some other associations of birds and those of the mammalia. ([book=mutual-aid&ch=0&p=129](/read/?book=mutual-aid&ch=0&p=129))
- S: In the animal world we have seen… (book=mutual-aid&ch=8&p=1)
- F: The unsociable species, on the contrary, are… (book=mutual-aid&ch=8&p=3)
- S: It is evident that no review of… (book=mutual-aid&ch=8&p=11)
- S: As to the sudden industrial progress which… (book=mutual-aid&ch=8&p=19)
- S: However, it is especially in the domain… (book=mutual-aid&ch=8&p=26)
- S: Each time, however, that an attempt to… (book=mutual-aid&ch=8&p=30)

**The Conquest of Bread**: 1 kept of 7

- S: In virtue of this monstrous system, the… (book=the-conquest-of-bread&ch=2&p=7)
- K: Under pain of death, human societies are forced to return to first principles: the means of production being the collective work of humanity, the product should be the collective property of the race. ([book=the-conquest-of-bread&ch=2&p=21](/read/?book=the-conquest-of-bread&ch=2&p=21))
- S: From the cradle to the grave all… (book=the-conquest-of-bread&ch=7&p=12)
- S: Society itself will be forced to take… (book=the-conquest-of-bread&ch=12&p=12)
- S: But the mine of the future will… (book=the-conquest-of-bread&ch=29&p=13)
- S: Everywhere the State is abdicating and abandoning… (book=the-conquest-of-bread&ch=33&p=50)
- S: It is absolutely incomprehensible to us that… (book=the-conquest-of-bread&ch=38&p=1)

### Philip James Bailey

**Festus**: 2 kept of 8

- S: And therefore think ye will the rather… (book=festus&ch=6&p=40)
- S: America! half-brother of the world! / With… (book=festus&ch=7&p=70)
- S: PARSON. Why, I have but little comfort… (book=festus&ch=8&p=49)
- F: FESTUS. Respect is what we owe; love… (book=festus&ch=8&p=124)
- K: The worst men often give the best advice. / Our deeds are sometimes better than our thoughts. ([book=festus&ch=8&p=163](/read/?book=festus&ch=8&p=163))
- S: FESTUS. Poets are all who love—who feel… (book=festus&ch=13&p=30)
- S: FESTUS. Kindness is wisdom. There is none… (book=festus&ch=19&p=82)
- K: Prayer is the spirit speaking truth to Truth; / The expiration of the thing inspired. ([book=festus&ch=28&p=21](/read/?book=festus&ch=28&p=21))

### Phillis Wheatley

**Poems on Various Subjects, Religious and Moral**: 0 kept of 3

- S: But how is Mneme dreaded by the… (book=poems-on-various-subjects-religious-and-moral&ch=17&p=3)
- S: But, Madam, let your grief be laid… (book=poems-on-various-subjects-religious-and-moral&ch=28&p=2)
- S: To show the lab’ring bosom’s deep intent,… (book=poems-on-various-subjects-religious-and-moral&ch=41&p=0)

### Pierre-Joseph Proudhon

**What Is Property?**: 3 kept of 8

- S: Of what consequence to you, reader, is… (book=what-is-property&ch=1&p=10)
- K: Eternity precedes us, eternity follows us: between two infinites, of what account is one poor mortal that the century should inquire about him? ([book=what-is-property&ch=1&p=11](/read/?book=what-is-property&ch=1&p=11))
- K: To name a thing is easy: the difficulty is to discern it before its appearance. ([book=what-is-property&ch=1&p=25](/read/?book=what-is-property&ch=1&p=25))
- S: All men in their hearts, I say,… (book=what-is-property&ch=1&p=26)
- S: If we pass now from physical nature… (book=what-is-property&ch=1&p=48)
- K: Justice is not the work of the law: on the contrary, the law is only a declaration and application of justice in all circumstances where men are liable to come in contact. ([book=what-is-property&ch=1&p=82](/read/?book=what-is-property&ch=1&p=82))
- S: Axiom.—Property is the Right of Increase claimed… (book=what-is-property&ch=16&p=0)
- S: Now, if we are honest truth-seekers, we… (book=what-is-property&ch=32&p=13)

### R. D. Blackmore

**Lorna Doone**: 2 kept of 7

- S: They would all have had to ride… (book=lorna-doone&ch=4&p=33)
- S: All the beauty of the spring went… (book=lorna-doone&ch=21&p=42)
- S: But whenever I wandered in the streets,… (book=lorna-doone&ch=23&p=32)
- S: But I never thought at my years… (book=lorna-doone&ch=23&p=48)
- K: Either love me not at all, or as I love you forever. ([book=lorna-doone&ch=27&p=49](/read/?book=lorna-doone&ch=27&p=49))
- S: I delay so long, because I fear;… (book=lorna-doone&ch=32&p=18)
- K: There is nothing in this world to fear, nothing to revere or trust, nothing even to hope for; least of all, is there aught to love. ([book=lorna-doone&ch=39&p=50](/read/?book=lorna-doone&ch=39&p=50))

### R. H. Tawney

**Religion and the Rise of Capitalism**: 1 kept of 3

- S: Practically, the Church was an immense vested… (book=religion-and-the-rise-of-capitalism&ch=3&p=6)
- K: There was in Puritanism an element which was conservative and traditionalist, and an element which was revolutionary; a collectivism which grasped at an iron discipline, and an individualism which spurned the savorless mess of human ordinances; a sober prudence which would garner the fruits of this world, and a divine recklessness which would make all things new. ([book=religion-and-the-rise-of-capitalism&ch=14&p=4](/read/?book=religion-and-the-rise-of-capitalism&ch=14&p=4))
- S: Too often, contemning the external order as… (book=religion-and-the-rise-of-capitalism&ch=15&p=11)

### Rabindranath Tagore

**Gitanjali**: 2 kept of 3

- K: I thought my invincible power would hold the world captive leaving me in a freedom undisturbed. Thus night and day I worked at the chain with huge fires and cruel hard strokes. When at last the work was done and the links were complete and unbreakable, I found that it held me in its grip. ([book=gitanjali&ch=30&p=3](/read/?book=gitanjali&ch=30&p=3))
- S: The smile that flickers on baby’s lips… (book=gitanjali&ch=60&p=1)
- K: Even so, in death the same unknown will appear as ever known to me. And because I love this life, I know I shall love death as well. ([book=gitanjali&ch=94&p=3](/read/?book=gitanjali&ch=94&p=3))

### Rafael Sabatini

**Captain Blood**: 0 kept of 1

- S: Heroic, is it? Bedad, it’s epic! Ye… (book=captain-blood&ch=8&p=62)

**Scaramouche**: 1 kept of 2

- S: Bestir, ladies! To your chaise, and see… (book=scaramouche&ch=10&p=48)
- K: When we know all of whatever it may be, we can never do anything but forgive, madame. That is the profoundest religious truth that was ever written. It contains, in fact, a whole religion—the noblest religion any man could have to guide him. ([book=scaramouche&ch=35&p=33](/read/?book=scaramouche&ch=35&p=33))

### Ralph Waldo Emerson

**History**: 4 kept of 5

- K: Every revolution was first a thought in one man’s mind, and when the same thought occurs to another man, it is the key to that era. ([book=self-reliance&ch=0&p=7](/read/?book=self-reliance&ch=0&p=7))
- K: All that Shakespeare says of the king, yonder slip of a boy that reads in the corner feels to be true of himself. ([book=self-reliance&ch=0&p=12](/read/?book=self-reliance&ch=0&p=12))
- S: History must be this or it is… (book=self-reliance&ch=0&p=25)
- K: But it is the fault of our rhetoric that we cannot strongly state one fact without seeming to belie some other. ([book=self-reliance&ch=0&p=126](/read/?book=self-reliance&ch=0&p=126))
- K: I am ashamed to see what a shallow village tale our so-called History is. ([book=self-reliance&ch=0&p=128](/read/?book=self-reliance&ch=0&p=128))

**Self-Reliance**: 5 kept of 9

- K: We but half express ourselves, and are ashamed of that divine idea which each of us represents. ([book=self-reliance&ch=1&p=10](/read/?book=self-reliance&ch=1&p=10))
- S: It may be safely trusted as proportionate… (book=self-reliance&ch=1&p=11)
- K: Whoso would be a man, must be a nonconformist. He who would gather immortal palms must not be hindered by the name of goodness, but must explore if it be goodness. Nothing is at last sacred but the integrity of your own mind. Absolve you to yourself, and you shall have the suffrage of the world. ([book=self-reliance&ch=1&p=21](/read/?book=self-reliance&ch=1&p=21))
- K: It is easy in the world to live after the world’s opinion; it is easy in solitude to live after our own; but the great man is he who in the midst of the crowd keeps with perfect sweetness the independence of solitude. ([book=self-reliance&ch=1&p=32](/read/?book=self-reliance&ch=1&p=32))
- S: In this pleasing contrite wood-life which God… (book=self-reliance&ch=1&p=47)
- K: Men imagine that they communicate their virtue or vice only by overt actions, and do not see that virtue or vice emit a breath every moment. ([book=self-reliance&ch=1&p=48](/read/?book=self-reliance&ch=1&p=48))
- K: Life only avails, not the having lived. Power ceases in the instant of repose; it resides in the moment of transition from a past to a new state, in the shooting of the gulf, in the darting to an aim. ([book=self-reliance&ch=1&p=83](/read/?book=self-reliance&ch=1&p=83))
- S: Power is, in nature, the essential measure… (book=self-reliance&ch=1&p=87)
- S: His notebooks impair his memory; his libraries… (book=self-reliance&ch=1&p=136)

**Compensation**: 2 kept of 2

- K: Fear not, then, thou child infirm, / There’s no god dare wrong a worm. ([book=self-reliance&ch=2&p=1](/read/?book=self-reliance&ch=2&p=1))
- K: The world globes itself in a drop of dew. The microscope cannot find the animalcule which is less perfect for being little. ([book=self-reliance&ch=2&p=32](/read/?book=self-reliance&ch=2&p=32))

**Spiritual Laws**: 2 kept of 3

- K: Let us draw a lesson from nature, which always works by short ways. When the fruit is ripe, it falls. ([book=self-reliance&ch=3&p=22](/read/?book=self-reliance&ch=3&p=22))
- S: Place yourself in the middle of the… (book=self-reliance&ch=3&p=28)
- K: We know that the ancestor of every action is a thought. ([book=self-reliance&ch=3&p=109](/read/?book=self-reliance&ch=3&p=109))

**Friendship**: 5 kept of 7

- S: I awoke this morning with devout thanksgiving… (book=self-reliance&ch=5&p=11)
- K: Happy is the house that shelters a friend! It might well be built, like a festal bower or arch, to entertain him a single day. ([book=self-reliance&ch=5&p=36](/read/?book=self-reliance&ch=5&p=36))
- K: A friend is a person with whom I may be sincere. Before him I may think aloud. ([book=self-reliance&ch=5&p=38](/read/?book=self-reliance&ch=5&p=38))
- S: I who alone am, I who see… (book=self-reliance&ch=5&p=43)
- K: Two may talk and one may hear, but three cannot take part in a conversation of the most sincere and searching sort. ([book=self-reliance&ch=5&p=52](/read/?book=self-reliance&ch=5&p=52))
- K: The condition which high friendship demands is ability to do without it. ([book=self-reliance&ch=5&p=58](/read/?book=self-reliance&ch=5&p=58))
- K: I do then with my friends as I do with my books. I would have them where I can find them, but I seldom use them. ([book=self-reliance&ch=5&p=79](/read/?book=self-reliance&ch=5&p=79))

**Prudence**: 5 kept of 5

- K: Do what we can, summer will have its flies; if we walk in the woods we must feed mosquitos; if we go a-fishing we must expect a wet coat. ([book=self-reliance&ch=6&p=16](/read/?book=self-reliance&ch=6&p=16))
- K: In skating over thin ice our safety is in our speed. ([book=self-reliance&ch=6&p=46](/read/?book=self-reliance&ch=6&p=46))
- K: Every violation of truth is not only a sort of suicide in the liar, but is a stab at the health of human society. ([book=self-reliance&ch=6&p=51](/read/?book=self-reliance&ch=6&p=51))
- K: Trust men and they will be true to you; treat them greatly and they will show themselves great, though they make an exception in your favor to all their rules of trade. ([book=self-reliance&ch=6&p=52](/read/?book=self-reliance&ch=6&p=52))
- K: Tomorrow will be like today. Life wastes itself whilst we are preparing to live. ([book=self-reliance&ch=6&p=63](/read/?book=self-reliance&ch=6&p=63))

**Heroism**: 0 kept of 1

- S: Heroism feels and never reasons, and therefore… (book=self-reliance&ch=7&p=27)

**The Over-Soul**: 1 kept of 1

- K: The faith that stands on authority is not faith. The reliance on authority measures the decline of religion, the withdrawal of the soul. ([book=self-reliance&ch=8&p=96](/read/?book=self-reliance&ch=8&p=96))

**Circles**: 5 kept of 5

- K: Beware when the great God lets loose a thinker on this planet. ([book=self-reliance&ch=9&p=27](/read/?book=self-reliance&ch=9&p=27))
- K: Valor consists in the power of self-recovery, so that a man cannot have his flank turned, cannot be out-generalled, but put him where you will, he stands. ([book=self-reliance&ch=9&p=29](/read/?book=self-reliance&ch=9&p=29))
- K: One man’s justice is another’s injustice; one man’s beauty another’s ugliness; one man’s wisdom another’s folly; as one beholds the same objects from a higher point. ([book=self-reliance&ch=9&p=50](/read/?book=self-reliance&ch=9&p=50))
- K: Nature abhors the old, and old age seems the only disease; all others run into this one. ([book=self-reliance&ch=9&p=62](/read/?book=self-reliance&ch=9&p=62))
- K: People wish to be settled; only as far as they are unsettled is there any hope for them. ([book=self-reliance&ch=9&p=65](/read/?book=self-reliance&ch=9&p=65))

**Intellect**: 1 kept of 1

- K: God offers to every mind its choice between truth and repose. ([book=self-reliance&ch=10&p=56](/read/?book=self-reliance&ch=10&p=56))

**Art**: 2 kept of 2

- K: Nothing astonishes men so much as common sense and plain dealing. ([book=self-reliance&ch=11&p=36](/read/?book=self-reliance&ch=11&p=36))
- K: Beauty will not come at the call of a legislature, nor will it repeat in England or America its history in Greece. It will come, as always, unannounced, and spring up between the feet of brave and earnest men. ([book=self-reliance&ch=11&p=56](/read/?book=self-reliance&ch=11&p=56))

**The Poet**: 1 kept of 2

- S: Those who are esteemed umpires of taste… (book=self-reliance&ch=12&p=2)
- K: For it is not metres, but a metre-making argument that makes a poem—a thought so passionate and alive that like the spirit of a plant or an animal it has an architecture of its own, and adorns nature with a new thing. ([book=self-reliance&ch=12&p=25](/read/?book=self-reliance&ch=12&p=25))

**Experience**: 8 kept of 12

- K: Every ship is a romantic object, except that we sail in. ([book=self-reliance&ch=13&p=7](/read/?book=self-reliance&ch=13&p=7))
- S: So in this great society wide lying… (book=self-reliance&ch=13&p=10)
- K: Dream delivers us to dream, and there is no end to illusion. Life is a train of moods like a string of beads, and as we pass through them they prove to be many-colored lenses which paint the world their own hue, and each shows only what lies in its focus. ([book=self-reliance&ch=13&p=19](/read/?book=self-reliance&ch=13&p=19))
- K: Nature and books belong to the eyes that see them. ([book=self-reliance&ch=13&p=19](/read/?book=self-reliance&ch=13&p=19))
- S: Of what use is genius, if the… (book=self-reliance&ch=13&p=21)
- K: We do what we must, and call it by the best names we can, and would fain have the praise of having intended the result which ensues. ([book=self-reliance&ch=13&p=42](/read/?book=self-reliance&ch=13&p=42))
- K: We live amid surfaces, and the true art of life is to skate well on them. ([book=self-reliance&ch=13&p=50](/read/?book=self-reliance&ch=13&p=50))
- K: To finish the moment, to find the journey’s end in every step of the road, to live the greatest number of good hours, is wisdom. ([book=self-reliance&ch=13&p=50](/read/?book=self-reliance&ch=13&p=50))
- K: A man is a golden impossibility. The line he must walk is a hair’s breadth. ([book=self-reliance&ch=13&p=71](/read/?book=self-reliance&ch=13&p=71))
- S: The wise through excess of wisdom is… (book=self-reliance&ch=13&p=71)
- K: The results of life are uncalculated and uncalculable. The years teach much which the days never know. ([book=self-reliance&ch=13&p=79](/read/?book=self-reliance&ch=13&p=79))
- S: I know that the world I converse… (book=self-reliance&ch=13&p=131)

**Manners**: 1 kept of 1

- K: The person who screams, or uses the superlative degree, or converses with heat, puts whole drawing-rooms to flight. If you wish to be loved, love measure. ([book=self-reliance&ch=15&p=70](/read/?book=self-reliance&ch=15&p=70))

**Gifts**: 1 kept of 1

- K: The only gift is a portion of thyself. Thou must bleed for me. ([book=self-reliance&ch=16&p=7](/read/?book=self-reliance&ch=16&p=7))

**Politics**: 1 kept of 3

- K: Every actual State is corrupt. Good men must not obey the laws too well. What satire on government can equal the severity of censure conveyed in the word politic, which now for ages has signified cunning, intimating that the State is a trick? ([book=self-reliance&ch=18&p=31](/read/?book=self-reliance&ch=18&p=31))
- S: Hence the less government we have the… (book=self-reliance&ch=18&p=57)
- S: He needs no library, for he has… (book=self-reliance&ch=18&p=59)

**Nominalist and Realist**: 1 kept of 2

- K: Why have only two or three ways of life, and not thousands? Every man is wanted, and no man is wanted much. ([book=self-reliance&ch=19&p=48](/read/?book=self-reliance&ch=19&p=48))
- S: No sentence will hold the whole truth,… (book=self-reliance&ch=19&p=64)

**New England Reformers**: 1 kept of 3

- S: When we see an eager assailant of… (book=self-reliance&ch=20&p=38)
- S: All these will I relinquish, if you… (book=self-reliance&ch=20&p=79)
- K: The reward of a thing well done, is to have done it. ([book=self-reliance&ch=20&p=101](/read/?book=self-reliance&ch=20&p=101))

### René Descartes

**Philosophical Works**: 8 kept of 84

- K: The greatest minds, as they are capable of the highest excellences, are open likewise to the greatest aberrations; and those who travel very slowly may yet make far greater progress, provided they keep always to the straight road, than those who, while they run, forsake it. ([book=philosophical-works&ch=1&p=2](/read/?book=philosophical-works&ch=1&p=2))
- K: What is there, then, that can be esteemed true? Perhaps this only, that there is absolutely nothing certain. ([book=philosophical-works&ch=11&p=3](/read/?book=philosophical-works&ch=11&p=3))
- K: I am—I exist: this is certain; but how often? As often as I think; for perhaps it would even happen, if I should wholly cease to think, that I should at the same time altogether cease to be. ([book=philosophical-works&ch=11&p=16](/read/?book=philosophical-works&ch=11&p=16))
- S: On the contrary, I have observed, in… (book=philosophical-works&ch=12&p=25)
- S: Now, it is manifest by the natural… (book=philosophical-works&ch=12&p=31)
- S: I am thus clearly taught by the… (book=philosophical-works&ch=12&p=39)
- S: And in proportion to the time and… (book=philosophical-works&ch=12&p=40)
- S: But these properties are so great and… (book=philosophical-works&ch=12&p=55)
- S: It is likewise clear and distinct in… (book=philosophical-works&ch=12&p=59)
- S: For just as we learn by faith… (book=philosophical-works&ch=12&p=88)
- S: But before considering whether such objects as… (book=philosophical-works&ch=14&p=1)
- S: And this same knowledge extends likewise to… (book=philosophical-works&ch=14&p=26)
- S: And thus I very clearly see that… (book=philosophical-works&ch=14&p=29)
- S: Nature likewise teaches me by these sensations… (book=philosophical-works&ch=15&p=41)
- K: But because the necessities of action frequently oblige us to come to a determination before we have had leisure for so careful an examination, it must be confessed that the life of man is frequently obnoxious to error with respect to individual objects; and we must, in conclusion, acknowledge the weakness of our nature. ([book=philosophical-works&ch=15&p=80](/read/?book=philosophical-works&ch=15&p=80))
- K: But to live without philosophizing is in truth the same as keeping the eyes closed without attempting to open them; and the pleasure of seeing all that sight discloses is not to be compared with the satisfaction afforded by the discoveries of philosophy. ([book=philosophical-works&ch=16&p=8](/read/?book=philosophical-works&ch=16&p=8))
- S: There is no mind, how ignoble soever… (book=philosophical-works&ch=16&p=10)
- K: The greatest favourites of fortune—those who have health, honours, and riches in abundance—are not more exempt from aspirations of this nature than others; nay, I am persuaded that these are the persons who sigh the most deeply after another good greater and more perfect still than any they already possess. ([book=philosophical-works&ch=16&p=11](/read/?book=philosophical-works&ch=16&p=11))
- S: And, as all these particulars are indisputably… (book=philosophical-works&ch=16&p=12)
- S: The same may be said of a… (book=philosophical-works&ch=16&p=27)
- S: But no conclusion deduced from a principle… (book=philosophical-works&ch=16&p=28)
- S: And if they did discover any truth,… (book=philosophical-works&ch=16&p=28)
- S: Those are all the principles of which… (book=philosophical-works&ch=16&p=33)
- S: Such are in sum the principles from… (book=philosophical-works&ch=16&p=33)
- K: I have observed, on examining the natural constitutions of different minds, that there are hardly any so dull or slow of understanding as to be incapable of apprehending good opinions, or even of acquiring all the highest sciences, if they be but conducted along the right road. ([book=philosophical-works&ch=16&p=40](/read/?book=philosophical-works&ch=16&p=40))
- S: And this can also be proved by… (book=philosophical-works&ch=16&p=41)
- F: That we possess a free will, by… (book=philosophical-works&ch=23&p=0)
- F: That we cannot doubt of our existence… (book=philosophical-works&ch=24&p=0)
- F: That we hence discover the distinction between… (book=philosophical-works&ch=25&p=0)
- F: How we can know our mind more… (book=philosophical-works&ch=28&p=0)
- F: In what sense the knowledge of other… (book=philosophical-works&ch=30&p=0)
- F: That we may validly infer the existence… (book=philosophical-works&ch=31&p=0)
- F: That necessary existence is not in the… (book=philosophical-works&ch=32&p=0)
- F: That prejudices hinder many from clearly knowing… (book=philosophical-works&ch=33&p=0)
- F: That the existence of God may be… (book=philosophical-works&ch=35&p=0)
- F: That, although we may not comprehend the… (book=philosophical-works&ch=36&p=0)
- F: That we are not the cause of… (book=philosophical-works&ch=37&p=0)
- F: That the duration alone of our life… (book=philosophical-works&ch=38&p=0)
- F: That in knowing the existence of God,… (book=philosophical-works&ch=39&p=0)
- F: That God is not corporeal, and does… (book=philosophical-works&ch=40&p=0)
- F: That in passing from the knowledge of… (book=philosophical-works&ch=41&p=0)
- F: That we must believe all that God… (book=philosophical-works&ch=42&p=0)
- F: That it is not needful to enter… (book=philosophical-works&ch=43&p=0)
- S: We will thus never embarrass ourselves by… (book=philosophical-works&ch=43&p=1)
- F: That consequently all which we clearly perceive… (book=philosophical-works&ch=47&p=0)
- F: That there are only two modes of… (book=philosophical-works&ch=49&p=0)
- F: That we never err unless when we… (book=philosophical-works&ch=50&p=0)
- F: That the will as well as the… (book=philosophical-works&ch=51&p=0)
- F: That the will is of greater extension… (book=philosophical-works&ch=52&p=0)
- F: That the chief perfection of man is… (book=philosophical-works&ch=54&p=0)
- F: That error is a defect in our… (book=philosophical-works&ch=55&p=0)
- F: How, although we never will to err,… (book=philosophical-works&ch=59&p=0)
- F: That we shall never err if we… (book=philosophical-works&ch=60&p=0)
- F: It is shown, from the example of… (book=philosophical-works&ch=63&p=0)
- S: When we apprehend that it is impossible… (book=philosophical-works&ch=66&p=1)
- F: That these truths are clearly perceived, but… (book=philosophical-works&ch=67&p=0)
- F: How we may have clear and distinct… (book=philosophical-works&ch=71&p=0)
- F: That some attributes exist in the things… (book=philosophical-works&ch=74&p=0)
- F: In the same way number, when it… (book=philosophical-works&ch=75&p=1)
- F: How thought and extension may be distinctly… (book=philosophical-works&ch=80&p=0)
- F: How in these things what we clearly… (book=philosophical-works&ch=85&p=0)
- F: That magnitude, figure, etc., are known far… (book=philosophical-works&ch=86&p=0)
- F: That we may judge of sensible things… (book=philosophical-works&ch=87&p=0)
- F: That the second cause of our errors… (book=philosophical-works&ch=89&p=0)
- F: The fourth source of our errors is,… (book=philosophical-works&ch=91&p=0)
- S: Besides the notions we have of God… (book=philosophical-works&ch=92&p=3)
- K: But in things regarding which there is no revelation, it is by no means consistent with the character of a philosopher to accept as true what he has not ascertained to be such, and to trust more to the senses, in other words, to the inconsiderate judgments of childhood than to the dictates of mature reason. ([book=philosophical-works&ch=93&p=2](/read/?book=philosophical-works&ch=93&p=2))
- F: How we likewise know that the human… (book=philosophical-works&ch=95&p=0)
- F: That the perceptions of the senses do… (book=philosophical-works&ch=96&p=0)
- F: That a vacuum or space in which… (book=philosophical-works&ch=109&p=0)
- F: It also follows that the matter of… (book=philosophical-works&ch=115&p=0)
- S: All the properties we distinctly perceive to… (book=philosophical-works&ch=116&p=1)
- S: For the partition of matter in thought… (book=philosophical-works&ch=116&p=1)
- S: The philosophers even seem universally to have… (book=philosophical-works&ch=116&p=2)
- S: Moreover, because we are accustomed to suppose… (book=philosophical-works&ch=117&p=3)
- F: That we cannot think too highly of… (book=philosophical-works&ch=119&p=0)
- F: That we ought to beware lest, in… (book=philosophical-works&ch=120&p=0)
- F: In what sense it may be said… (book=philosophical-works&ch=121&p=0)
- F: Of what is to be borrowed from… (book=philosophical-works&ch=122&p=0)
- S: But the movements which are thus excited… (book=philosophical-works&ch=123&p=2)
- F: That the nature of the mind is… (book=philosophical-works&ch=131&p=0)
- F: That there is no phenomenon of nature… (book=philosophical-works&ch=133&p=0)
- F: That this treatise contains no principles which… (book=philosophical-works&ch=134&p=0)
- F: That we possess even more than a… (book=philosophical-works&ch=140&p=0)

### Richard Brinsley Sheridan

**The School for Scandal**: 0 kept of 3

- S: Zounds! madam, you had no taste when… (book=the-school-for-scandal&ch=3&p=28)
- S: Song / Here’s to the maiden of… (book=the-school-for-scandal&ch=8&p=20)
- S: That, now, to me, is as stern… (book=the-school-for-scandal&ch=9&p=40)

### Richard Jefferies

**After London**: 0 kept of 1

- S: The old men say their fathers told… (book=after-london&ch=0&p=0)

### Richard Nixon

**First Inaugural Address**: 1 kept of 1

- K: The greatest honor history can bestow is the title of peacemaker. ([book=inaugural-address-1969&ch=0&p=9](/read/?book=inaugural-address-1969&ch=0&p=9))

**Second Inaugural Address**: 3 kept of 3

- K: The peace we seek in the world is not the flimsy peace which is merely an interlude between wars, but a peace which can endure for generations to come. ([book=inaugural-address-1973&ch=0&p=6](/read/?book=inaugural-address-1973&ch=0&p=6))
- K: We shall support vigorously the principle that no country has the right to impose its will or rule on another by force. ([book=inaugural-address-1973&ch=0&p=12](/read/?book=inaugural-address-1973&ch=0&p=12))
- K: Let us build a structure of peace in the world in which the weak are as safe as the strong—in which each respects the right of the other to live by a different system—in which those who would influence others will do so by the strength of their ideas, and not by the force of their arms. ([book=inaugural-address-1973&ch=0&p=19](/read/?book=inaugural-address-1973&ch=0&p=19))

**Resignation Speech**: 0 kept of 1

- S: For more than a quarter of a… (book=nixon-resignation-speech&ch=0&p=28)

**State of the Union Address**: 0 kept of 1

- S: And I want you to know that… (book=state-of-the-union-1974&ch=2&p=24)

### Robert E. Howard

**Rattle of Bones**: 0 kept of 1

- S: Fool that I was to trust a… (book=rattle-of-bones&ch=0&p=49)

**Red Shadows**: 0 kept of 4

- S: Slowly he rose, mechanically wiping his hands… (book=red-shadows&ch=0&p=16)
- S: I have never yet done a man… (book=red-shadows&ch=0&p=80)
- S: A true fanatic, his promptings were reasons… (book=red-shadows&ch=0&p=86)
- S: The gorilla-slayer moved out into the glade.… (book=red-shadows&ch=0&p=238)

### Robert Frost

**New Hampshire**: 0 kept of 7

- S: The Vermont mountains stretch extended straight; /… (book=new-hampshire&ch=0&p=26)
- S: But the first thing next morning we… (book=new-hampshire&ch=3&p=4)
- S: We’ve looked and looked, but after all… (book=new-hampshire&ch=3&p=10)
- S: He gives his harness bells a shake… (book=new-hampshire&ch=23&p=2)
- S: One drop fell from a fern, and… (book=new-hampshire&ch=24&p=1)
- S: How often already you’ve had to be… (book=new-hampshire&ch=28&p=1)
- S: The birds that came to it through… (book=new-hampshire&ch=44&p=3)

**North of Boston**: 0 kept of 10

- S: Poor Silas, so concerned for other folk,… (book=north-of-boston&ch=1&p=18)
- S: What is it you see / From… (book=north-of-boston&ch=4&p=0)
- S: The little graveyard where my people are!… (book=north-of-boston&ch=4&p=5)
- S: Not you! Oh, where’s my hat? Oh,… (book=north-of-boston&ch=4&p=8)
- S: My words are nearly always an offence.… (book=north-of-boston&ch=4&p=12)
- S: A man must partly give up being… (book=north-of-boston&ch=4&p=12)
- S: Let me into your grief. I’m not… (book=north-of-boston&ch=4&p=13)
- S: My long two-pointed ladder’s sticking through a… (book=north-of-boston&ch=8&p=0)
- S: Were he not gone, / The woodchuck… (book=north-of-boston&ch=8&p=2)
- S: I always have felt strange when we… (book=north-of-boston&ch=12&p=6)

### Robert Louis Stevenson

**Catriona**: 1 kept of 1

- K: A good conscience is eight parts of courage. No sooner had I lost conceit of my behaviour, than I seemed to stand disarmed amidst a throng of terrors. ([book=catriona&ch=10&p=10](/read/?book=catriona&ch=10&p=10))

**The Strange Case of Dr. Jekyll and Mr. Hyde**: 0 kept of 4

- S: It is the mark of a modest… (book=jekyll-and-hyde&ch=0&p=4)
- S: With every day, and from both sides… (book=jekyll-and-hyde&ch=9&p=5)
- S: First, because I have been made to… (book=jekyll-and-hyde&ch=9&p=11)
- S: This, as I take it, was because… (book=jekyll-and-hyde&ch=9&p=23)

**Kidnapped**: 0 kept of 1

- S: They were a rough lot indeed, as… (book=kidnapped&ch=6&p=33)

**Bed in Summer**: 1 kept of 1

- K: In winter I get up at night / And dress by yellow candlelight. / In summer, quite the other way— / I have to go to bed by day. ([book=poetry-stevenson&ch=24&p=0](/read/?book=poetry-stevenson&ch=24&p=0))

**Whole Duty of Children**: 1 kept of 1

- K: A child should always say what’s true, / And speak when he is spoken to, / And behave mannerly at table: / At least as far as he is able. ([book=poetry-stevenson&ch=28&p=0](/read/?book=poetry-stevenson&ch=28&p=0))

**Windy Nights**: 0 kept of 1

- S: Whenever the moon and stars are set,… (book=poetry-stevenson&ch=32&p=0)

**My Shadow**: 1 kept of 1

- K: I have a little shadow that goes in and out with me, / And what can be the use of him is more than I can see. / He is very, very like me from the heels up to the head; / And I see him jump before me, when I jump into my bed. ([book=poetry-stevenson&ch=41&p=0](/read/?book=poetry-stevenson&ch=41&p=0))

**The Cow**: 0 kept of 1

- P: The friendly cow, all red and white,… (book=poetry-stevenson&ch=46&p=0)

**Happy Thought**: 1 kept of 1

- K: The world is so full of a number of things, / I’m sure we should all be as happy as kings. ([book=poetry-stevenson&ch=47&p=0](/read/?book=poetry-stevenson&ch=47&p=0))

**Good and Bad Children**: 0 kept of 1

- S: Children, you are very little, / And… (book=poetry-stevenson&ch=50&p=0)

**Envoy**: 1 kept of 1

- K: Go, little book, and wish to all / Flowers in the garden, meat in the hall, / A bin of wine, a spice of wit, / A house with lawns enclosing it, / A living river by the door, / A nightingale in the sycamore! ([book=poetry-stevenson&ch=90&p=0](/read/?book=poetry-stevenson&ch=90&p=0))

**To a Gardener**: 0 kept of 1

- S: Let first the onion flourish there, /… (book=poetry-stevenson&ch=96&p=0)

**The Vagabond**: 1 kept of 1

- K: Wealth I seek not, hope nor love, / Nor a friend to know me; / All I seek, the heaven above / And the road below me. ([book=poetry-stevenson&ch=142&p=1](/read/?book=poetry-stevenson&ch=142&p=1))

**Youth and Love—I**: 1 kept of 1

- K: The untented Kosmos my abode, / I pass, a wilful stranger: / My mistress still the open road / And the bright eyes of danger. ([book=poetry-stevenson&ch=143&p=2](/read/?book=poetry-stevenson&ch=143&p=2))

**I Will Make You Brooches and Toys for Your Delight**: 0 kept of 1

- S: I will make you brooches and toys… (book=poetry-stevenson&ch=152&p=0)

**Bright Is the Ring of Words**: 1 kept of 1

- K: Bright is the ring of words / When the right man rings them, / Fair the fall of songs / When the singer sings them. ([book=poetry-stevenson&ch=155&p=0](/read/?book=poetry-stevenson&ch=155&p=0))

**In the Highlands, in the Country Places**: 0 kept of 1

- S: In the highlands, in the country places,… (book=poetry-stevenson&ch=156&p=0)

**If This Were Faith**: 0 kept of 1

- S: God, if this were enough, / That… (book=poetry-stevenson&ch=166&p=0)

**My Wife**: 0 kept of 1

- S: Trusty, dusky, vivid, true, / With eyes… (book=poetry-stevenson&ch=167&p=0)

**To S. R. Crockett**: 0 kept of 1

- S: Be it granted me to behold you… (book=poetry-stevenson&ch=184&p=2)

**On the Gorgeous Hills of Morning**: 0 kept of 1

- S: In the highlands in the country places… (book=poetry-stevenson&ch=372&p=1)

**The Master of Ballantrae**: 1 kept of 1

- K: O! there are double words for everything: the word that swells, the word that belittles; you cannot fight me with a word! ([book=the-master-of-ballantrae&ch=8&p=113](/read/?book=the-master-of-ballantrae&ch=8&p=113))

**Travel Essays**: 4 kept of 4

- K: And perhaps this habit of much travel, and the engendering of scattered friendships, may prepare the euthanasia of ancient nations. ([book=travel-essays&ch=86&p=19](/read/?book=travel-essays&ch=86&p=19))
- K: A few pages back, I wrote that a man belonged, in these days, to a variety of countries; but the old land is still the true love, the others are but pleasant infidelities. ([book=travel-essays&ch=88&p=0](/read/?book=travel-essays&ch=88&p=0))
- K: The imagination loves to trifle with what is not. Had this been indeed the deluge, I should have felt more strongly, but the emotion would have been similar in kind. ([book=travel-essays&ch=94&p=21](/read/?book=travel-essays&ch=94&p=21))
- K: But the more he is alone with nature, the greater man and his doings bulk in the consideration of his fellow-men. ([book=travel-essays&ch=98&p=61](/read/?book=travel-essays&ch=98&p=61))

**Treasure Island**: 0 kept of 2

- S: Well, many’s the long night I’ve dreamed… (book=treasure-island&ch=14&p=14)
- S: I’ve sailed the seas and seen good… (book=treasure-island&ch=25&p=23)

### Robert W. Chambers

**The King in Yellow**: 0 kept of 2

- S: I pray God will curse the writer,… (book=the-king-in-yellow&ch=1&p=17)
- S: Come and see my rose-coloured bath full… (book=the-king-in-yellow&ch=7&p=5)

### Ronald Reagan

**First Inaugural Address**: 2 kept of 9

- S: Senator Hatfield, Mr. Chief Justice, Mr. President,… (book=inaugural-address-1981&ch=0&p=0)
- S: In the eyes of many in the… (book=inaugural-address-1981&ch=0&p=0)
- S: Idle industries have cast workers into unemployment,… (book=inaugural-address-1981&ch=0&p=3)
- S: But great as our tax burden is,… (book=inaugural-address-1981&ch=0&p=4)
- K: Now, so there will be no misunderstanding, it is not my intention to do away with government. It is, rather, to make it work-work with us, not over us; to stand by our side, not ride on our back. Government can and must provide opportunity, not smother it; foster productivity, not stifle it. ([book=inaugural-address-1981&ch=0&p=14](/read/?book=inaugural-address-1981&ch=0&p=14))
- S: To those neighbors and allies who share… (book=inaugural-address-1981&ch=0&p=25)
- K: Above all, we must realize that no arsenal, or no weapon in the arsenals of the world, is so formidable as the will and moral courage of free men and women. ([book=inaugural-address-1981&ch=0&p=28](/read/?book=inaugural-address-1981&ch=0&p=28))
- S: This is the first time in history… (book=inaugural-address-1981&ch=0&p=30)
- S: It does require, however, our best effort,… (book=inaugural-address-1981&ch=0&p=37)

**Farewell Address**: 1 kept of 1

- K: And something else we learned: once you begin a great movement, there’s no telling where it’ll end. We meant to change a nation, and instead, we changed a world. ([book=reagan-farewell-address&ch=0&p=22](/read/?book=reagan-farewell-address&ch=0&p=22))

**State of the Union Address**: 1 kept of 2

- S: And we are going forward with research… (book=state-of-the-union-1986&ch=1&p=5)
- K: They know that we don’t have deficits because people are taxed too little. We have deficits because big government spends too much. ([book=state-of-the-union-1987&ch=1&p=1](/read/?book=state-of-the-union-1987&ch=1&p=1))

**Tear Down This Wall**: 0 kept of 2

- S: We welcome change and openness; for we… (book=tear-down-this-wall&ch=0&p=8)
- S: In the Philippines, in South and Central… (book=tear-down-this-wall&ch=1&p=2)

**Address to the National Association of Evangelicals**: 0 kept of 1

- S: But until they do, let us be… (book=the-evil-empire&ch=1&p=16)

### Rudyard Kipling

**The Cat That Walked by Himself**: 1 kept of 1

- K: I am the Cat who walks by himself, and all places are alike to me. ([book=the-cat-that-walked-by-himself&ch=0&p=8](/read/?book=the-cat-that-walked-by-himself&ch=0&p=8))

**Kim**: 0 kept of 1

- S: Fools speak of a cat when a… (book=kim&ch=7&p=134)

### S. S. Van Dine

**The Benson Murder Case**: 0 kept of 2

- S: He spent considerable time at his clubs:… (book=the-benson-murder-case&ch=0&p=47)
- S: As I understand it, your policemen are… (book=the-benson-murder-case&ch=24&p=5)

### Saki

**Clovis on the Alleged Romance of Business**: 0 kept of 1

- S: It was they who brought the glamour… (book=clovis-on-the-alleged-romance-of-business&ch=0&p=4)

**Sredni Vashtar**: 0 kept of 1

- S: Sredni Vashtar went forth, / His thoughts… (book=sredni-vashtar&ch=0&p=27)

**Reginald**: 0 kept of 1

- S: I found everyone talking nervously and feverishly… (book=short-fiction-saki&ch=4&p=22)

**Reginald on Christmas Presents**: 0 kept of 2

- S: It might have been useful had she… (book=short-fiction-saki&ch=5&p=3)
- S: I am not collecting copies of the… (book=short-fiction-saki&ch=5&p=8)

**Reginald’s Peace Poem**: 0 kept of 2

- S: ‘Mother, may I go and maffick, /… (book=short-fiction-saki&ch=8&p=10)
- S: ‘And the sleeper, eye unlidding, / Heard… (book=short-fiction-saki&ch=8&p=16)

**Reginald’s Choir Treat**: 0 kept of 2

- S: And like every woman who has ever… (book=short-fiction-saki&ch=9&p=8)
- S: You agree with me that the two… (book=short-fiction-saki&ch=9&p=13)

**Reginald at the Theatre**: 1 kept of 1

- K: The fashion just now is a Roman Catholic frame of mind with an Agnostic conscience: you get the medieval picturesqueness of the one with the modern conveniences of the other. ([book=short-fiction-saki&ch=10&p=7](/read/?book=short-fiction-saki&ch=10&p=7))

**Reginald on Besetting Sins**: 0 kept of 1

- S: It was unfortunate, everyone agreed, that she… (book=short-fiction-saki&ch=15&p=5)

**Reginald’s Rubaiyat**: 0 kept of 1

- S: The chief qualification, I understand, is that… (book=short-fiction-saki&ch=19&p=0)

**A Young Turkish Catastrophe**: 0 kept of 1

- S: The Young Turkish candidate, who had conformed… (book=short-fiction-saki&ch=23&p=12)

**Crosscurrents**: 0 kept of 1

- S: The death of John Pennington had left… (book=short-fiction-saki&ch=30&p=10)

**The Matchmaker**: 2 kept of 2

- K: You needn’t tell me that a man who doesn’t love oysters and asparagus and good wines has got a soul, or a stomach either. He’s simply got the instinct for being unhappy highly developed. ([book=short-fiction-saki&ch=33&p=7](/read/?book=short-fiction-saki&ch=33&p=7))
- K: All decent people live beyond their incomes nowadays, and those who aren’t respectable live beyond other people’s. A few gifted individuals manage to do both. ([book=short-fiction-saki&ch=33&p=17](/read/?book=short-fiction-saki&ch=33&p=17))

**Adrian**: 1 kept of 1

- K: I love Americans, but not when they try to talk French. What a blessing it is that they never try to talk English. ([book=short-fiction-saki&ch=41&p=20](/read/?book=short-fiction-saki&ch=41&p=20))

**The Jesting of Arlington Stringham**: 0 kept of 1

- S: Eleanor hated boys, and she would have… (book=short-fiction-saki&ch=42&p=18)

**“Ministers of Grace”**: 0 kept of 1

- S: His hair was faintly reminiscent of Houbigant,… (book=short-fiction-saki&ch=45&p=1)

**The Chaplet**: 0 kept of 1

- S: By insisting on having your bottle pointing… (book=short-fiction-saki&ch=49&p=8)

**The Dreamer**: 0 kept of 1

- S: Cyprian was a boy who carried with… (book=short-fiction-saki&ch=96&p=5)

**Fur**: 1 kept of 1

- K: To be among people who are smothered in furs when one hasn’t any oneself makes one want to break most of the Commandments. ([book=short-fiction-saki&ch=111&p=11](/read/?book=short-fiction-saki&ch=111&p=11))

### Samuel Johnson

**The History of Rasselas, Prince of Abyssinia**: 2 kept of 5

- S: This singularity of his humour made him… (book=the-history-of-rasselas-prince-of-abyssinia&ch=1&p=6)
- K: Human life is everywhere a state in which much is to be endured and little to be enjoyed. ([book=the-history-of-rasselas-prince-of-abyssinia&ch=10&p=19](/read/?book=the-history-of-rasselas-prince-of-abyssinia&ch=10&p=19))
- S: The Prince soon found that this was… (book=the-history-of-rasselas-prince-of-abyssinia&ch=21&p=12)
- S: That it is doubted by single cavillers… (book=the-history-of-rasselas-prince-of-abyssinia&ch=30&p=7)
- K: The world is not yet exhausted: let me see something tomorrow which I never saw before. ([book=the-history-of-rasselas-prince-of-abyssinia&ch=46&p=3](/read/?book=the-history-of-rasselas-prince-of-abyssinia&ch=46&p=3))

### Samuel Pepys

**The Diary**: 0 kept of 5

- S: To my Lord’s in the morning, where… (book=the-diary&ch=9&p=39)
- S: To church in the morning, and there… (book=the-diary&ch=71&p=99)
- P: However music and women I cannot but… (book=the-diary&ch=74&p=32)
- S: This did mightily trouble my mind; however,… (book=the-diary&ch=85&p=17)
- S: Up, and at my chamber all the… (book=the-diary&ch=97&p=45)

### Samuel Richardson

**Clarissa**: 1 kept of 2

- S: That the pleasures of the mighty are… (book=clarissa&ch=62&p=8)
- K: And yet sometimes I think that, were they cheerfully to pronounce me forgiven, I know not whether my concern for having offended them would not be augmented: since I imagine that nothing can be more wounding to a spirit not ungenerous than a generous forgiveness. ([book=clarissa&ch=359&p=9](/read/?book=clarissa&ch=359&p=9))

### Sarah Orne Jewett

**The Country of the Pointed Firs**: 0 kept of 2

- S: Tact is after all a kind of… (book=country-pointed-firs&ch=9&p=2)
- S: I been thinkin’ we’d talk it over,… (book=country-pointed-firs&ch=15&p=19)

### Sax Rohmer

**The Insidious Dr. Fu-Manchu**: 0 kept of 1

- S: Many there are, I doubt not, who… (book=the-insidious-dr-fu-manchu&ch=27&p=4)

### Sherwood Anderson

**Winesburg, Ohio**: 1 kept of 4

- S: That in the beginning when the world… (book=winesburg-ohio&ch=0&p=13)
- S: It is this—that everyone in the world… (book=winesburg-ohio&ch=4&p=38)
- K: I don’t want to frighten you, but I would like to make you understand the import of what you think of attempting. You must not become a mere peddler of words. The thing to learn is to know what people are thinking about, not what they say. ([book=winesburg-ohio&ch=16&p=33](/read/?book=winesburg-ohio&ch=16&p=33))
- S: The young man’s mind was carried away… (book=winesburg-ohio&ch=24&p=18)

### Siegfried Sassoon

**Memoirs of an Infantry Officer**: 0 kept of 1

- S: I am making this statement as an… (book=memoirs-of-an-infantry-officer&ch=30&p=23)

### Sinclair Lewis

**Arrowsmith**: 0 kept of 3

- S: The driver of the wagon swaying through… (book=arrowsmith&ch=0&p=0)
- S: Like all ardent agnostics, Martin was a… (book=arrowsmith&ch=72&p=6)
- S: Pickerbaugh apparently believed that this research would… (book=arrowsmith&ch=92&p=2)

**Babbitt**: 1 kept of 7

- S: It was only when they attacked the… (book=babbitt&ch=19&p=10)
- S: For many minutes, for many hours, for… (book=babbitt&ch=32&p=28)
- S: Which of them said which has never… (book=babbitt&ch=35&p=10)
- S: They were newly rich contractors who, having… (book=babbitt&ch=118&p=1)
- S: The independence seeped out of him and… (book=babbitt&ch=125&p=33)
- K: All of them agreed that the working-classes must be kept in their place; and all of them perceived that American Democracy did not imply any equality of wealth, but did demand a wholesome sameness of thought, dress, painting, morals, and vocabulary. ([book=babbitt&ch=128&p=3](/read/?book=babbitt&ch=128&p=3))
- S: He was worried lest during his late… (book=babbitt&ch=129&p=1)

**Dodsworth**: 0 kept of 2

- S: By the way, did I ever remember… (book=dodsworth&ch=1&p=7)
- S: Did I remember to write you that… (book=dodsworth&ch=19&p=4)

**Elmer Gantry**: 0 kept of 2

- S: The grateful savants had accepted, and they… (book=elmer-gantry&ch=33&p=17)
- S: He found that he was still not… (book=elmer-gantry&ch=130&p=15)

**Main Street**: 0 kept of 3

- S: He flung out his hand in a… (book=main-street&ch=43&p=46)
- S: But I figured there had to be… (book=main-street&ch=43&p=60)
- S: The two stones by the path were… (book=main-street&ch=67&p=2)

### Stephen Crane

**The Open Boat**: 0 kept of 2

- S: If I am going to be drowned—if… (book=the-open-boat&ch=4&p=89)
- S: When it came night, the white waves… (book=the-open-boat&ch=7&p=42)

**The Red Badge of Courage**: 0 kept of 3

- S: The cold passed reluctantly from the earth,… (book=red-badge-of-courage&ch=0&p=0)
- S: They were going to look at war,… (book=red-badge-of-courage&ch=2&p=32)
- S: At times he regarded the wounded soldiers… (book=red-badge-of-courage&ch=8&p=2)

### T. E. Lawrence

**Seven Pillars of Wisdom**: 1 kept of 5

- S: Some of the evil of my tale… (book=seven-pillars-of-wisdom&ch=0&p=0)
- K: The Beduin could not look for God within him: he was too sure that he was within God. ([book=seven-pillars-of-wisdom&ch=2&p=20](/read/?book=seven-pillars-of-wisdom&ch=2&p=20))
- S: This creed of the desert seemed inexpressible… (book=seven-pillars-of-wisdom&ch=2&p=23)
- S: Suddenly Feisal asked me if I would… (book=seven-pillars-of-wisdom&ch=21&p=0)
- S: This death’s livery which walled its bearers… (book=seven-pillars-of-wisdom&ch=127&p=22)

### Theodore Dreiser

**The Financier**: 0 kept of 1

- G (book=financier-dreiser&ch=25&p=6)

**Sister Carrie**: 1 kept of 1

- K: Among the forces which sweep and play throughout the universe, untutored man is but a wisp in the wind. Our civilisation is still in a middle stage, scarcely beast, in that it is no longer wholly guided by instinct; scarcely human, in that it is not yet wholly guided by reason. ([book=sister-carrie&ch=7&p=0](/read/?book=sister-carrie&ch=7&p=0))

### Theodore Roosevelt

**Citizenship in a Republic**: 1 kept of 1

- K: Let the man of learning, the man of lettered leisure, beware of that queer and cheap temptation to pose to himself and to others as a cynic, as the man who has outgrown emotions and beliefs, the man to whom good and evil are as one. ([book=citizenship-in-a-republic&ch=0&p=5](/read/?book=citizenship-in-a-republic&ch=0&p=5))

**Inaugural Address**: 2 kept of 3

- K: But justice and generosity in a nation, as in an individual, count most when shown not by the weak but by the strong. ([book=inaugural-address-1905&ch=0&p=1](/read/?book=inaugural-address-1905&ch=0&p=1))
- K: We wish peace, but we wish the peace of justice, the peace of righteousness. We wish it because we think it is right and not because we are afraid. ([book=inaugural-address-1905&ch=0&p=1](/read/?book=inaugural-address-1905&ch=0&p=1))
- S: If we fail, the cause of free… (book=inaugural-address-1905&ch=0&p=2)

**The New Nationalism**: 19 kept of 44

- K: In name we had the Declaration of Independence in 1776; but we gave the lie by our acts to the words of the Declaration of Independence until 1865; and words count for nothing except in so far as they represent acts. This is true everywhere; but, O my friends, it should be truest of all in political life. ([book=the-new-nationalism&ch=0&p=2](/read/?book=the-new-nationalism&ch=0&p=2))
- K: It is of little use for us to pay lip-loyalty to the mighty men of the past unless we sincerely endeavor to apply to the problems of the present precisely the qualities which in other crises enable the men of that day to meet those crises. ([book=the-new-nationalism&ch=0&p=4](/read/?book=the-new-nationalism&ch=0&p=4))
- S: First, every man will have a fair… (book=the-new-nationalism&ch=1&p=1)
- S: Second, equality of opportunity means that the… (book=the-new-nationalism&ch=1&p=1)
- S: Now, this means that our government, national… (book=the-new-nationalism&ch=1&p=3)
- K: Exactly as the special interests of cotton and slavery threatened our political integrity before the Civil War, so now the great special business interests too often control and corrupt the men and methods of government for their own profit. We must drive the special interests out of politics. ([book=the-new-nationalism&ch=1&p=3](/read/?book=the-new-nationalism&ch=1&p=3))
- S: For every special interest is entitled to… (book=the-new-nationalism&ch=1&p=3)
- P: There can be no effective control of… (book=the-new-nationalism&ch=1&p=4)
- S: It has become entirely clear that we… (book=the-new-nationalism&ch=1&p=6)
- S: I do not wish to see the… (book=the-new-nationalism&ch=1&p=6)
- S: We have come to recognize that franchises… (book=the-new-nationalism&ch=1&p=7)
- S: I believe that the officers, and, especially,… (book=the-new-nationalism&ch=1&p=8)
- K: Combinations in industry are the result of an imperative economic law which cannot be repealed by political legislation. The effort at prohibiting all combination has substantially failed. The way out lies, not in attempting to prevent such combinations, but in completely controlling them in the interest of the public welfare. ([book=the-new-nationalism&ch=1&p=9](/read/?book=the-new-nationalism&ch=1&p=9))
- S: The absence of effective State, and, especially,… (book=the-new-nationalism&ch=1&p=11)
- K: We grudge no man a fortune which represents his own power and sagacity, when exercised with entire regard to the welfare of his fellows. ([book=the-new-nationalism&ch=1&p=11](/read/?book=the-new-nationalism&ch=1&p=11))
- K: We grudge no man a fortune in civil life if it is honorably obtained and well used. It is not even enough that it should have gained without doing damage to the community. We should permit it to be gained only so long as the gaining represents benefit to the community. ([book=the-new-nationalism&ch=1&p=11](/read/?book=the-new-nationalism&ch=1&p=11))
- K: No man should receive a dollar unless that dollar has been fairly earned. Every dollar received should represent a dollar’s worth of service rendered - not gambling in stocks, but service rendered. ([book=the-new-nationalism&ch=2&p=0](/read/?book=the-new-nationalism&ch=2&p=0))
- S: Therefore, I believe in a graduated income… (book=the-new-nationalism&ch=2&p=0)
- S: It is of profound importance that our… (book=the-new-nationalism&ch=2&p=1)
- S: Justice and fair dealing among nations rest… (book=the-new-nationalism&ch=2&p=2)
- K: I believe in national friendships and heartiest good-will to all nations; but national friendships, like those between men, must be founded on respect as well as on liking, on forbearance as well as upon trust. ([book=the-new-nationalism&ch=2&p=2](/read/?book=the-new-nationalism&ch=2&p=2))
- K: Conservation means development as much as it does protection. I recognize the right and duty of this generation to develop and use the natural resources of our land; but I do not recognize the right to waste them, or to rob, by wasteful use, the generations that come after us. ([book=the-new-nationalism&ch=2&p=3](/read/?book=the-new-nationalism&ch=2&p=3))
- K: That farmer is a poor creature who skins the land and leaves it worthless to his children. The farmer is a good farmer who, having enabled the land to support himself and to provide for the education of his children leaves it to them a little better than he found it himself. I believe the same thing of a nation. ([book=the-new-nationalism&ch=2&p=3](/read/?book=the-new-nationalism&ch=2&p=3))
- K: Nothing is more true than that excess of every kind is followed by reaction; a fact which should be pondered by reformer and reactionary alike. ([book=the-new-nationalism&ch=2&p=5](/read/?book=the-new-nationalism&ch=2&p=5))
- K: The man who wrongly holds that every human right is secondary to his profit must now give way to the advocate of human welfare, who rightly maintains that every man holds his property subject to the general right of the community to regulate its use to whatever degree the public welfare may require it. ([book=the-new-nationalism&ch=2&p=5](/read/?book=the-new-nationalism&ch=2&p=5))
- K: The fundamental thing to do for every man is to give him a chance to reach a place in which he will make the greatest possible contribution to the public welfare. ([book=the-new-nationalism&ch=2&p=6](/read/?book=the-new-nationalism&ch=2&p=6))
- K: Give him a chance, not push him up if he will not be pushed. Help any man who stumbles; if he lies down, it is a poor job to try to carry him; but if he is a worthy man, try your best to see that he gets a chance to show the worth that is in him. ([book=the-new-nationalism&ch=2&p=6](/read/?book=the-new-nationalism&ch=2&p=6))
- S: We need comprehensive workmen’s compensation acts, both… (book=the-new-nationalism&ch=2&p=6)
- S: Also, friends, in the interest of the… (book=the-new-nationalism&ch=2&p=6)
- S: There must remain no neutral ground to… (book=the-new-nationalism&ch=3&p=0)
- K: We are all Americans. Our common interests are as broad as the continent. ([book=the-new-nationalism&ch=3&p=1](/read/?book=the-new-nationalism&ch=3&p=1))
- S: The national government belongs to the whole… (book=the-new-nationalism&ch=3&p=1)
- S: It demands of the judiciary that it… (book=the-new-nationalism&ch=3&p=2)
- S: Normally, and in the long run, the… (book=the-new-nationalism&ch=3&p=3)
- K: I am far from underestimating the importance of dividends; but I rank dividends below human character. ([book=the-new-nationalism&ch=3&p=3](/read/?book=the-new-nationalism&ch=3&p=3))
- S: Of course, economic welfare is necessary, for… (book=the-new-nationalism&ch=3&p=3)
- S: I know well that the reformers must… (book=the-new-nationalism&ch=3&p=3)
- S: But we must be ready to face… (book=the-new-nationalism&ch=3&p=3)
- K: Those who oppose all reform will do well to remember that ruin in its worst form is inevitable if our national life brings us nothing better than swollen fortunes for the few and the triumph in both politics and business of a sordid and selfish materialism. ([book=the-new-nationalism&ch=3&p=3](/read/?book=the-new-nationalism&ch=3&p=3))
- S: If our political institutions were perfect, they… (book=the-new-nationalism&ch=3&p=4)
- S: It is particularly important that all moneys… (book=the-new-nationalism&ch=3&p=4)
- K: One of the fundamental necessities in a representative government such as ours is to make certain that the men to whom the people delegate their power shall serve the people by whom they are elected, and not the special interests. ([book=the-new-nationalism&ch=3&p=5](/read/?book=the-new-nationalism&ch=3&p=5))
- S: I believe that every national officer, elected… (book=the-new-nationalism&ch=3&p=5)
- K: We must have - I believe we have already - a genuine and permanent moral awakening, without which no wisdom of legislation or administration really means anything; and, on the other hand, we must try to secure the social and economic legislation without which any improvement due to purely moral agitation is necessarily evanescent. ([book=the-new-nationalism&ch=3&p=6](/read/?book=the-new-nationalism&ch=3&p=6))

**International Peace**: 4 kept of 6

- K: We must ever bear in mind that the great end in view is righteousness, justice as between man and man, nation and nation, the chance to lead our lives on a somewhat higher level, with a broader spirit of brotherly goodwill one for another. ([book=theodore-roosevelt-nobel-lecture&ch=0&p=1](/read/?book=theodore-roosevelt-nobel-lecture&ch=0&p=1))
- K: We despise and abhor the bully, the brawler, the oppressor, whether in private or public life, but we despise no less the coward and the voluptuary. ([book=theodore-roosevelt-nobel-lecture&ch=0&p=1](/read/?book=theodore-roosevelt-nobel-lecture&ch=0&p=1))
- K: Our words must be judged by our deeds; and in striving for a lofty ideal we must use practical methods; and if we cannot attain all at one leap, we must advance towards it step by step, reasonably content so long as we do actually make some progress in the right direction. ([book=theodore-roosevelt-nobel-lecture&ch=0&p=2](/read/?book=theodore-roosevelt-nobel-lecture&ch=0&p=2))
- S: But all really civilized communities should have… (book=theodore-roosevelt-nobel-lecture&ch=0&p=4)
- K: In new and wild communities where there is violence, an honest man must protect himself; and until other means of securing his safety are devised, it is both foolish and wicked to persuade him to surrender his arms while the men who are dangerous to the community retain theirs. ([book=theodore-roosevelt-nobel-lecture&ch=0&p=7](/read/?book=theodore-roosevelt-nobel-lecture&ch=0&p=7))
- S: Each nation must keep well prepared to… (book=theodore-roosevelt-nobel-lecture&ch=0&p=7)

**An Autobiography**: 4 kept of 8

- K: Let him remember, by the way, that the unforgivable crime is soft hitting. Do not hit at all if it can be avoided; but never hit softly. ([book=an-autobiography&ch=2&p=175](/read/?book=an-autobiography&ch=2&p=175))
- S: While I was Police Commissioner an antisemitic… (book=an-autobiography&ch=5&p=106)
- S: The proper thing to do was to… (book=an-autobiography&ch=5&p=107)
- P: There are many kinds of success in… (book=an-autobiography&ch=12&p=109)
- K: And as for a life deliberately devoted to pleasure as an end—why, the greatest happiness is the happiness that comes as a byproduct of striving to do what must be done, even though sorrow is met in the doing. ([book=an-autobiography&ch=12&p=111](/read/?book=an-autobiography&ch=12&p=111))
- K: It is impossible to win the great prizes of life without running risks, and the greatest of all prizes are those connected with the home. ([book=an-autobiography&ch=12&p=176](/read/?book=an-autobiography&ch=12&p=176))
- K: No father and mother can hope to escape sorrow and anxiety, and there are dreadful moments when death comes very near those we love, even if for the time being it passes by. But life is a great adventure, and the worst of all fears is the fear of living. ([book=an-autobiography&ch=12&p=176](/read/?book=an-autobiography&ch=12&p=176))
- S: In the end I have always believed… (book=an-autobiography&ch=21&p=3)

### Thomas Bulfinch

**Bulfinch’s Mythology**: 0 kept of 2

- P: The Greeks believed the earth to be… (book=bulfinchs-mythology&ch=0&p=3)
- S: In the meantime, the esquires were no… (book=bulfinchs-mythology&ch=167&p=4)

### Thomas Carlyle

**Sartor Resartus**: 3 kept of 7

- K: Readers who have any tincture of Psychology know how much is to be inferred from this; and that no man who has once heartily and wholly laughed can be altogether irreclaimably bad. ([book=sartor-resartus&ch=3&p=24](/read/?book=sartor-resartus&ch=3&p=24))
- K: With Stupidity and sound Digestion man may front much. But what, in these dull unimaginative days, are the terrors of Conscience to the diseases of the Liver! ([book=sartor-resartus&ch=17&p=10](/read/?book=sartor-resartus&ch=17&p=10))
- S: Alas! the fearful Unbelief is unbelief in… (book=sartor-resartus&ch=17&p=21)
- K: For is not a Symbol ever, to him who has eyes for it, some dimmer or clearer revelation of the Godlike? ([book=sartor-resartus&ch=23&p=23](/read/?book=sartor-resartus&ch=23&p=23))
- S: Nay, the highest ensign that men ever… (book=sartor-resartus&ch=23&p=27)
- S: Ever, as before, does Madness remain a… (book=sartor-resartus&ch=28&p=25)
- S: In vain, while here on Earth, shall… (book=sartor-resartus&ch=28&p=28)

### Thomas De Quincey

**Confessions of an English Opium-Eater**: 0 kept of 1

- S: And with a sigh, such as the… (book=confessions-of-an-english-opium-eater&ch=4&p=104)

### Thomas Gray

**Ode on a Distant Prospect of Eton College**: 3 kept of 5

- S: Ye distant spires, ye antique towers, /… (book=poetry-gray&ch=0&p=2)
- K: While some on earnest business bent / Their murmuring labours ply / ’Gainst graver hours, that bring constraint / To sweeten liberty; / Some bold adventurers disdain / The limits of their little reign, / And unknown regions dare descry; / Still as they run they look behind, / They hear a voice in every wind, / And snatch a fearful joy. ([book=poetry-gray&ch=0&p=5](/read/?book=poetry-gray&ch=0&p=5))
- K: Alas, regardless of their doom, / The little victims play! / No sense have they of ills to come, / Nor care beyond to-day; / Yet see how all around ’em wait / The Ministers of human fate, / And black Misfortune’s baleful train! ([book=poetry-gray&ch=0&p=7](/read/?book=poetry-gray&ch=0&p=7))
- S: The stings of Falsehood those shall try,… (book=poetry-gray&ch=0&p=9)
- K: To each his sufferings; all are men, / Condemned alike to groan, / The tender for another’s pain, / The unfeeling for his own. / Yet ah! why should they know their fate? / Since sorrow never comes too late, / And happiness too swiftly flies. / Thought would destroy their paradise. / No more; where ignorance is bliss, / ’Tis folly to be wise. ([book=poetry-gray&ch=0&p=11](/read/?book=poetry-gray&ch=0&p=11))

**Ode on the Death of a Favourite Cat**: 1 kept of 3

- F: What female heart can gold despise? /… (book=poetry-gray&ch=1&p=3)
- S: No Dolphin came, no Nereid stirred; /… (book=poetry-gray&ch=1&p=5)
- K: Not all that tempts your wand’ring eyes / And heedless hearts is lawful prize; / Nor all, that glisters, gold. ([book=poetry-gray&ch=1&p=6](/read/?book=poetry-gray&ch=1&p=6))

**Elegy Written in a Country Churchyard**: 6 kept of 8

- K: The curfew tolls the knell of parting day, / The lowing herd wind slowly o’er the lea, / The ploughman homeward plods his weary way, / And leaves the world to darkness and to me. ([book=poetry-gray&ch=3&p=0](/read/?book=poetry-gray&ch=3&p=0))
- S: For them no more the blazing hearth… (book=poetry-gray&ch=3&p=5)
- K: The boast of heraldry, the pomp of power, / And all that beauty, all that wealth e’er gave, / Awaits alike th’ inevitable hour. / The paths of glory lead but to the grave. ([book=poetry-gray&ch=3&p=8](/read/?book=poetry-gray&ch=3&p=8))
- K: Full many a gem, of purest ray serene, / The dark unfathomed caves of ocean bear; / Full many a flower is born to blush unseen, / And waste its sweetness on the desert air. ([book=poetry-gray&ch=3&p=13](/read/?book=poetry-gray&ch=3&p=13))
- K: Far from the madding crowd’s ignoble strife, / Their sober wishes never learned to stray; / Along the cool sequestered vale of life / They kept the noiseless tenor of their way. ([book=poetry-gray&ch=3&p=18](/read/?book=poetry-gray&ch=3&p=18))
- S: Their name, their years, spelt by th’… (book=poetry-gray&ch=3&p=20)
- K: For who, to dumb Forgetfulness a prey, / This pleasing anxious being e’er resigned, / Left the warm precincts of the cheerful day, / Nor cast one longing ling’ring look behind? ([book=poetry-gray&ch=3&p=21](/read/?book=poetry-gray&ch=3&p=21))
- K: On some fond breast the parting soul relies, / Some pious drops the closing eye requires; / Ev’n from the tomb the voice of Nature cries, / Ev’n in our ashes live their wonted fires. ([book=poetry-gray&ch=3&p=22](/read/?book=poetry-gray&ch=3&p=22))

**A Long Story**: 0 kept of 1

- S: To raise the ceiling’s fretted height, /… (book=poetry-gray&ch=4&p=1)

**Hymn to Adversity**: 0 kept of 1

- S: Stern rugged Nurse! thy rigid lore /… (book=poetry-gray&ch=5&p=4)

**The Bard**: 0 kept of 2

- S: Ruin seize thee, ruthless King! / Confusion… (book=poetry-gray&ch=6&p=2)
- S: Helm, nor hauberk’s twisted mail, / Nor… (book=poetry-gray&ch=6&p=2)

**The Progress of Poesy**: 0 kept of 7

- S: From Helicon’s harmonious springs / A thousand… (book=poetry-gray&ch=7&p=6)
- S: With arms sublime, that float upon the… (book=poetry-gray&ch=7&p=11)
- S: Her track, where’er the Goddess roves, /… (book=poetry-gray&ch=7&p=15)
- S: Far from the sun and summer-gale, /… (book=poetry-gray&ch=7&p=20)
- S: This can unlock the gates of Joy,… (book=poetry-gray&ch=7&p=20)
- S: Nor second He, that rode sublime /… (book=poetry-gray&ch=7&p=22)
- S: Sailing with supreme dominion / Thro’ the… (book=poetry-gray&ch=7&p=25)

**The Descent of Odin**: 0 kept of 1

- S: Now my weary lips I close; /… (book=poetry-gray&ch=8&p=13)

**Ode for Music**: 1 kept of 1

- K: Sweet is the breath of vernal shower, / The bee’s collected treasures sweet, / Sweet music’s melting fall, but sweeter yet / The still small voice of gratitude. ([book=poetry-gray&ch=10&p=15](/read/?book=poetry-gray&ch=10&p=15))

**Ode on the Pleasure Arising from Vicissitude**: 1 kept of 2

- K: Still, where rosy Pleasure leads, / See a kindred Grief pursue; / Behind the steps that Misery treads, / Approaching Comfort view; / The hues of Bliss more brightly glow, / Chastised by sabler tints of woe; / And blended form, with artful strife, / The strength and harmony of Life. ([book=poetry-gray&ch=20&p=4](/read/?book=poetry-gray&ch=20&p=4))
- S: See the Wretch, that long has tost… (book=poetry-gray&ch=20&p=5)

**Gray on Himself**: 1 kept of 1

- K: Too poor for a bribe, and too proud to importune; / He had not the method of making a fortune; / Could love, and could hate, so was thought somewhat odd; / No very great wit, he believed in a God. ([book=poetry-gray&ch=21&p=0](/read/?book=poetry-gray&ch=21&p=0))

**Sonnet on the Death of Richard West**: 0 kept of 1

- S: Yet Morning smiles the busy race to… (book=poetry-gray&ch=22&p=1)

### Thomas Hardy

**Far from the Madding Crowd**: 0 kept of 2

- S: To find themselves utterly alone at night… (book=far-from-the-madding-crowd&ch=1&p=37)
- S: And at home by the fire, whenever… (book=far-from-the-madding-crowd&ch=3&p=62)

**Jude the Obscure**: 2 kept of 3

- S: But nobody did come, because nobody does;… (book=jude-the-obscure&ch=4&p=55)
- K: Their lives were ruined, he thought; ruined by the fundamental error of their matrimonial union: that of having based a permanent contract on a temporary feeling which had no necessary connection with affinities that alone render a lifelong comradeship tolerable. ([book=jude-the-obscure&ch=11&p=14](/read/?book=jude-the-obscure&ch=11&p=14))
- K: But sometimes a woman’s love of being loved gets the better of her conscience, and though she is agonized at the thought of treating a man cruelly, she encourages him to love her while she doesn’t love him at all. Then, when she sees him suffering, her remorse sets in, and she does what she can to repair the wrong. ([book=jude-the-obscure&ch=36&p=67](/read/?book=jude-the-obscure&ch=36&p=67))

**Tess of the d’Urbervilles**: 1 kept of 6

- S: She had no fear of the shadows;… (book=tess-dubervilles&ch=12&p=17)
- S: She had been made to break an… (book=tess-dubervilles&ch=12&p=21)
- S: Considering his position he became wonderfully free… (book=tess-dubervilles&ch=17&p=45)
- S: Whither does this new current tend to… (book=tess-dubervilles&ch=19&p=4)
- K: Patience, that blending of moral courage with physical timidity, was now no longer a minor feature in Mrs. Angel Clare; and it sustained her. ([book=tess-dubervilles&ch=42&p=2](/read/?book=tess-dubervilles&ch=42&p=2))
- S: Close under the eaves of the stack,… (book=tess-dubervilles&ch=46&p=3)

**The Mayor of Casterbridge**: 1 kept of 5

- S: When she plodded on in the shade… (book=the-mayor-of-casterbridge&ch=0&p=10)
- S: And all her shining keys will be… (book=the-mayor-of-casterbridge&ch=17&p=38)
- S: One grievous failing of Elizabeth’s was her… (book=the-mayor-of-casterbridge&ch=19&p=1)
- S: Who is such a reprobate as I!… (book=the-mayor-of-casterbridge&ch=40&p=97)
- K: But the ingenious machinery contrived by the Gods for reducing human possibilities of amelioration to a minimum—which arranges that wisdom to do shall come pari passu with the departure of zest for doing—stood in the way of all that. ([book=the-mayor-of-casterbridge&ch=43&p=16](/read/?book=the-mayor-of-casterbridge&ch=43&p=16))

**The Return of the Native**: 1 kept of 6

- S: Overhead the hollow stretch of whitish cloud… (book=the-return-of-the-native&ch=0&p=0)
- S: The place became full of a watchful… (book=the-return-of-the-native&ch=0&p=6)
- S: Above the plain rose the hill, above… (book=the-return-of-the-native&ch=1&p=47)
- S: When that half-burnt log and those cinders… (book=the-return-of-the-native&ch=36&p=58)
- S: There’s reason for ghastliness. Eustacia; you have… (book=the-return-of-the-native&ch=37&p=16)
- K: Human beings, in their generous endeavour to construct a hypothesis that shall not degrade a First Cause, have always hesitated to conceive a dominant power of lower moral quality than their own; and, even while they sit down and weep by the waters of Babylon, invent excuses for the oppression which prompts their tears. ([book=the-return-of-the-native&ch=44&p=12](/read/?book=the-return-of-the-native&ch=44&p=12))

**The Woodlanders**: 0 kept of 3

- S: All that blooth means heavy autumn work… (book=the-woodlanders&ch=18&p=48)
- S: In truth, her antenuptial regard for Fitzpiers… (book=the-woodlanders&ch=27&p=18)
- S: He would fetch home Edgar Fitzpiers tonight… (book=the-woodlanders&ch=33&p=30)

### Thomas Hobbes

**Leviathan**: 9 kept of 16

- K: If this superstitious fear of spirits were taken away, and with it, prognostics from dreams, false prophecies, and many other things depending thereon, by which crafty ambitious persons abuse the simple people, men would be much more fitted than they are for civil obedience. ([book=leviathan&ch=1&p=30](/read/?book=leviathan&ch=1&p=30))
- S: But all this language gotten, and augmented… (book=leviathan&ch=3&p=5)
- S: But this privilege is allayed by another;… (book=leviathan&ch=4&p=16)
- K, cut: For all men by nature reason alike, and well, when they have good principles. ([book=leviathan&ch=4&p=26](/read/?book=leviathan&ch=4&p=26))
- S: But aversion we have for things, not… (book=leviathan&ch=5&p=8)
- K: Felicity is a continual progress of the desire, from one object to another, the attaining of the former being still but the way to the latter. ([book=leviathan&ch=10&p=1](/read/?book=leviathan&ch=10&p=1))
- K: So that in the first place, I put for a general inclination of all mankind, a perpetual and restless desire of power after power, that ceaseth only in death. ([book=leviathan&ch=10&p=4](/read/?book=leviathan&ch=10&p=4))
- K: From the same it proceedeth, that men give different names to one and the same thing, from the difference of their own passions: as they that approve a private opinion, call it opinion; but they that mislike it, heresy: and yet heresy signifies no more than private opinion; but has only a greater tincture of choler. ([book=leviathan&ch=10&p=26](/read/?book=leviathan&ch=10&p=26))
- S: As first a man cannot lay down… (book=leviathan&ch=13&p=17)
- K: A covenant not to defend myself from force, by force, is always void. ([book=leviathan&ch=13&p=52](/read/?book=leviathan&ch=13&p=52))
- K: From whence it follows, that where the public and private interest are most closely united, there is the public most advanced. ([book=leviathan&ch=18&p=11](/read/?book=leviathan&ch=18&p=11))
- S: No man is bound by the words… (book=leviathan&ch=20&p=38)
- S: For all uniting of strength by private… (book=leviathan&ch=21&p=60)
- K: But if one subject giveth counsel to another, to do anything contrary to the laws, whether that counsel proceed from evil intention, or from ignorance only, it is punishable by the commonwealth; because ignorance of the law is no good excuse, where every man is bound to take notice of the laws to which he is subject. ([book=leviathan&ch=24&p=9](/read/?book=leviathan&ch=24&p=9))
- K: And hereby it comes to pass, that intemperance is naturally punished with diseases; rashness, with mischances; injustice, with the violence of enemies: pride, with ruin; cowardice, with oppression: negligent government of princes, with rebellion; and rebellion, with slaughter. ([book=leviathan&ch=30&p=69](/read/?book=leviathan&ch=30&p=69))
- P: Christian kings may err in deducing a… (book=leviathan&ch=42&p=71)

### Thomas Hughes

**Tom Brown’s School Days**: 9 kept of 30

- S: But the world goes on its way,… (book=tom-browns-school-days&ch=0&p=7)
- S: They can’t let anything alone which they… (book=tom-browns-school-days&ch=0&p=13)
- S: Failures slide off them like July rain… (book=tom-browns-school-days&ch=0&p=15)
- S: Tom’s nurse was one who took in… (book=tom-browns-school-days&ch=1&p=14)
- K: Class amusements, be they for dukes or ploughboys, always become nuisances and curses to a country. The true charm of cricket and hunting is that they are still more or less sociable and universal; there’s a place for every man who will come and take his part. ([book=tom-browns-school-days&ch=1&p=42](/read/?book=tom-browns-school-days&ch=1&p=42))
- K: Life isn’t all beer and skittles; but beer and skittles, or something better of the same sort, must form a good part of every Englishman’s education. ([book=tom-browns-school-days&ch=1&p=108](/read/?book=tom-browns-school-days&ch=1&p=108))
- K: The object of all schools is not to ram Latin and Greek into boys, but to make them good English boys, good future citizens; and by far the most important part of that work must be done, or not done, out of school hours. ([book=tom-browns-school-days&ch=2&p=81](/read/?book=tom-browns-school-days&ch=2&p=81))
- S: Guard emerges from the tap, where he… (book=tom-browns-school-days&ch=3&p=60)
- K: It’s very odd how almost all English boys love danger. You can get ten to join a game, or climb a tree, or swim a stream, when there’s a chance of breaking their limbs or getting drowned, for one who’ll stay on level ground, or in his depth, or play quoits or bowls. ([book=tom-browns-school-days&ch=3&p=96](/read/?book=tom-browns-school-days&ch=3&p=96))
- S: This is worth living for—the whole sum… (book=tom-browns-school-days&ch=4&p=115)
- S: We looked upon every trumpery little custom… (book=tom-browns-school-days&ch=5&p=71)
- S: This didn’t suit Flashman. What your real… (book=tom-browns-school-days&ch=5&p=120)
- S: Two or three years, more or less,… (book=tom-browns-school-days&ch=6&p=27)
- S: It was this quality above all others… (book=tom-browns-school-days&ch=6&p=42)
- S: But a character for steadiness once gone… (book=tom-browns-school-days&ch=7&p=28)
- K: In no place in the world has individual character more weight than at a public school. ([book=tom-browns-school-days&ch=7&p=33](/read/?book=tom-browns-school-days&ch=7&p=33))
- K: Gambling makes boys selfish and cruel as well as men. ([book=tom-browns-school-days&ch=7&p=126](/read/?book=tom-browns-school-days&ch=7&p=126))
- S: Only throw dirt enough, and some of… (book=tom-browns-school-days&ch=8&p=43)
- S: The evil that men and boys too… (book=tom-browns-school-days&ch=8&p=47)
- S: The Mayflies must surely be the lotus-eaters… (book=tom-browns-school-days&ch=8&p=102)
- S: But look here now; you must answer… (book=tom-browns-school-days&ch=9&p=55)
- S: It was no light act of courage… (book=tom-browns-school-days&ch=9&p=77)
- S: He was one of the miserable little… (book=tom-browns-school-days&ch=10&p=17)
- S: So he and she went quietly among… (book=tom-browns-school-days&ch=10&p=57)
- S: The spirit of his father was in… (book=tom-browns-school-days&ch=10&p=66)
- K: I can’t see but what it’s right to do the best you can, though it mayn’t be the best absolutely. Every man isn’t born to be a martyr. ([book=tom-browns-school-days&ch=10&p=79](/read/?book=tom-browns-school-days&ch=10&p=79))
- K: I don’t object to a compromise, where you don’t give up your principle. ([book=tom-browns-school-days&ch=10&p=84](/read/?book=tom-browns-school-days&ch=10&p=84))
- K: There are times when there is only one way, and that the highest, and then the men are found to stand in the breach. ([book=tom-browns-school-days&ch=10&p=88](/read/?book=tom-browns-school-days&ch=10&p=88))
- S: We boys had an idea that birds… (book=tom-browns-school-days&ch=12&p=56)
- S: Good gracious, Tom, what a lot of… (book=tom-browns-school-days&ch=12&p=70)

### Thomas Jefferson

**First Inaugural Address**: 4 kept of 8

- K: All, too, will bear in mind this sacred principle, that though the will of the majority is in all cases to prevail, that will to be rightful must be reasonable; that the minority possess their equal rights, which equal law must protect, and to violate would be oppression. ([book=inaugural-address-1801&ch=0&p=2](/read/?book=inaugural-address-1801&ch=0&p=2))
- K: But every difference of opinion is not a difference of principle. We have called by different names brethren of the same principle. We are all Republicans, we are all Federalists. ([book=inaugural-address-1801&ch=0&p=2](/read/?book=inaugural-address-1801&ch=0&p=2))
- K: If there be any among us who would wish to dissolve this Union or to change its republican form, let them stand undisturbed as monuments of the safety with which error of opinion may be tolerated where reason is left free to combat it. ([book=inaugural-address-1801&ch=0&p=2](/read/?book=inaugural-address-1801&ch=0&p=2))
- K: Still one thing more, fellow-citizens—a wise and frugal Government, which shall restrain men from injuring one another, shall leave them otherwise free to regulate their own pursuits of industry and improvement, and shall not take from the mouth of labor the bread it has earned. ([book=inaugural-address-1801&ch=0&p=3](/read/?book=inaugural-address-1801&ch=0&p=3))
- S: They should be the creed of our… (book=inaugural-address-1801&ch=0&p=4)
- S: With experience enough in subordinate offices to… (book=inaugural-address-1801&ch=0&p=5)
- S: I ask your indulgence for my own… (book=inaugural-address-1801&ch=0&p=5)
- S: Relying, then, on the patronage of your… (book=inaugural-address-1801&ch=0&p=6)

**Second Inaugural Address**: 1 kept of 1

- K: We are firmly convinced, and we act on that conviction, that with nations as with individuals our interests soundly calculated will ever be found inseparable from our moral duties, and history bears witness to the fact that a just nation is trusted on its word when recourse is had to armaments and wars to bridle others. ([book=inaugural-address-1805&ch=0&p=2](/read/?book=inaugural-address-1805&ch=0&p=2))

### Thomas Malory

**Le Morte d’Arthur**: 0 kept of 13

- S: It befell in the days of Uther… (book=le-morte-darthur&ch=0&p=1)
- S: Well, said Merlin, I know whom thou… (book=le-morte-darthur&ch=0&p=9)
- S: Then the king rode unto them, and… (book=le-morte-darthur&ch=22&p=5)
- S: So they rode till they came to… (book=le-morte-darthur&ch=24&p=2)
- S: And therewith Balin smote him through the… (book=le-morte-darthur&ch=40&p=9)
- S: When King Pellinore espied that his horse… (book=le-morte-darthur&ch=57&p=9)
- S: Then were they wroth both, and gave… (book=le-morte-darthur&ch=69&p=6)
- S: What, nephew, said the king, is the… (book=le-morte-darthur&ch=152&p=3)
- S: When Percivale and Bors saw Galahad dead… (book=le-morte-darthur&ch=430&p=1)
- S: For it giveth unto all lovers courage,… (book=le-morte-darthur&ch=455&p=2)
- S: Sir, said the noble clerk, leave this… (book=le-morte-darthur&ch=491&p=5)
- S: When Sir Launcelot was brought to her,… (book=le-morte-darthur&ch=499&p=4)
- S: Then Sir Launcelot saw her visage, but… (book=le-morte-darthur&ch=501&p=3)

### Thomas Mann

**The Magic Mountain**: 6 kept of 20

- K: Space, like time, engenders forgetfulness; but it does so by setting us bodily free from our surroundings and giving us back our primitive, unattached state. ([book=the-magic-mountain&ch=0&p=7](/read/?book=the-magic-mountain&ch=0&p=7))
- K: Time, we say, is Lethe; but change of air is a similar draught, and, if it works less thoroughly, does so more quickly. ([book=the-magic-mountain&ch=0&p=7](/read/?book=the-magic-mountain&ch=0&p=7))
- S: Hans Castorp loved music from his heart;… (book=the-magic-mountain&ch=5&p=4)
- S: It would break through the ban of… (book=the-magic-mountain&ch=19&p=21)
- K: Two principles, according to the Settembrinian cosmogony, were in perpetual conflict for possession of the world: force and justice, tyranny and freedom, superstition and knowledge; the law of permanence and the law of change, of ceaseless fermentation issuing in progress. ([book=the-magic-mountain&ch=22&p=124](/read/?book=the-magic-mountain&ch=22&p=124))
- S: That seems to me the most beautiful… (book=the-magic-mountain&ch=24&p=23)
- S: Six months at most after they get… (book=the-magic-mountain&ch=24&p=138)
- S: Permit me, Engineer, to say to you,… (book=the-magic-mountain&ch=24&p=151)
- S: The ancients adorned their sarcophagi with the… (book=the-magic-mountain&ch=24&p=152)
- S: Irony, forsooth! Guard yourself, Engineer, from the… (book=the-magic-mountain&ch=26&p=9)
- K: I answer you: order and simplification are the first steps toward the mastery of a subject—the actual enemy is the unknown. ([book=the-magic-mountain&ch=28&p=83](/read/?book=the-magic-mountain&ch=28&p=83))
- S: What then was life? It was warmth,… (book=the-magic-mountain&ch=30&p=59)
- S: Disease was a perverse, a dissolute form… (book=the-magic-mountain&ch=30&p=131)
- D: Mais aussi il est une grande gloire… (book=the-magic-mountain&ch=32&p=239)
- K: Human reason needs only to will more strongly than fate, and she is fate! ([book=the-magic-mountain&ch=34&p=121](/read/?book=the-magic-mountain&ch=34&p=121))
- S: There is both rhyme and reason in… (book=the-magic-mountain&ch=39&p=195)
- S: For the sake of goodness and love,… (book=the-magic-mountain&ch=39&p=198)
- S: The purifying, healing influence of literature, the… (book=the-magic-mountain&ch=40&p=223)
- S: We, when we sow the seeds of… (book=the-magic-mountain&ch=49&p=124)
- K: Time cools, time clarifies; no mood can be maintained quite unaltered through the course of hours. ([book=the-magic-mountain&ch=49&p=160](/read/?book=the-magic-mountain&ch=49&p=160))

### Thomas Paine

**Dissertation on First Principles of Government**: 1 kept of 1

- K: The moral principle of revolutions is to instruct, not to destroy. ([book=essays-paine&ch=10&p=147](/read/?book=essays-paine&ch=10&p=147))

**Agrarian Justice, Author’s Inscription**: 0 kept of 1

- S: When we reflect on the long and… (book=essays-paine&ch=13&p=1)

### Thomas Wolfe

**Look Homeward, Angel**: 1 kept of 5

- S: Yes, and of the rank slow river,… (book=look-homeward-angel&ch=8&p=25)
- S: Nacreous pearl light swam faintly about the… (book=look-homeward-angel&ch=14&p=98)
- S: And it was this that awed him—the… (book=look-homeward-angel&ch=15&p=7)
- K: Through Chance, we are each a ghost to all the others, and our only reality; through Chance, the huge hinge of the world, and a grain of dust; the stone that starts an avalanche, the pebble whose concentric circles widen across the seas. ([book=look-homeward-angel&ch=15&p=13](/read/?book=look-homeward-angel&ch=15&p=13))
- S: By Christmas, with fair luck, he might… (book=look-homeward-angel&ch=34&p=40)

### Thornton Wilder

**The Bridge of San Luis Rey**: 0 kept of 1

- S: Many who have spent a lifetime in… (book=the-bridge-of-san-luis-rey&ch=3&p=159)

### Thorstein Veblen

**The Theory of the Leisure Class**: 24 kept of 259

- S: But the rule holds with but slight… (book=the-theory-of-the-leisure-class&ch=0&p=2)
- S: At an earlier, but not the earliest,… (book=the-theory-of-the-leisure-class&ch=0&p=5)
- S: As on the higher plane already spoken… (book=the-theory-of-the-leisure-class&ch=0&p=7)
- S: In nearly all these tribes the women… (book=the-theory-of-the-leisure-class&ch=0&p=13)
- S: The men are exempt from these vulgar… (book=the-theory-of-the-leisure-class&ch=0&p=14)
- S: Virtually the whole range of industrial employments… (book=the-theory-of-the-leisure-class&ch=0&p=16)
- S: His work may conduce to the maintenance… (book=the-theory-of-the-leisure-class&ch=0&p=19)
- S: But it is to be noted that… (book=the-theory-of-the-leisure-class&ch=0&p=26)
- K: The institution of leisure class is the outgrowth of an early discrimination between employments, according to which some employments are worthy and others unworthy. Under this ancient distinction the worthy employments are those which may be classed as exploit; unworthy are those necessary everyday employments into which no appreciable element of exploit enters. ([book=the-theory-of-the-leisure-class&ch=0&p=30](/read/?book=the-theory-of-the-leisure-class&ch=0&p=30))
- S: Both are of a predatory nature; the… (book=the-theory-of-the-leisure-class&ch=0&p=58)
- S: As the tradition gains consistency, the common… (book=the-theory-of-the-leisure-class&ch=0&p=60)
- K: In any community where such an invidious comparison of persons is habitually made, visible success becomes an end sought for its own utility as a basis of esteem. Esteem is gained and dispraise is avoided by putting one’s efficiency in evidence. The result is that the instinct of workmanship works out in an emulative demonstration of force. ([book=the-theory-of-the-leisure-class&ch=0&p=67](/read/?book=the-theory-of-the-leisure-class&ch=0&p=67))
- S: Under this commonsense barbarian appreciation of worth… (book=the-theory-of-the-leisure-class&ch=0&p=77)
- S: The predatory phase of culture is attained… (book=the-theory-of-the-leisure-class&ch=0&p=83)
- S: Predation can not become the habitual, conventional… (book=the-theory-of-the-leisure-class&ch=0&p=85)
- S: The early development of tools and of… (book=the-theory-of-the-leisure-class&ch=0&p=86)
- P: Likewise the earliest form of ownership is… (book=the-theory-of-the-leisure-class&ch=1&p=3)
- S: The outcome of emulation under the circumstances… (book=the-theory-of-the-leisure-class&ch=1&p=7)
- S: The two institutions are not distinguishable in… (book=the-theory-of-the-leisure-class&ch=1&p=8)
- S: From the ownership of women the concept… (book=the-theory-of-the-leisure-class&ch=1&p=8)
- S: And although in the latest stages of… (book=the-theory-of-the-leisure-class&ch=1&p=9)
- S: It has been customary in economic theory,… (book=the-theory-of-the-leisure-class&ch=1&p=10)
- K: The motive that lies at the root of ownership is emulation; and the same motive of emulation continues active in the further development of the institution to which it has given rise and in the development of all those features of the social structure which this institution of ownership touches. ([book=the-theory-of-the-leisure-class&ch=1&p=15](/read/?book=the-theory-of-the-leisure-class&ch=1&p=15))
- S: The dominant incentive was from the outset… (book=the-theory-of-the-leisure-class&ch=1&p=20)
- S: The man’s prowess was still primarily the… (book=the-theory-of-the-leisure-class&ch=1&p=22)
- S: This appreciation of exploit from the communal… (book=the-theory-of-the-leisure-class&ch=1&p=23)
- S: Property is still of the nature of… (book=the-theory-of-the-leisure-class&ch=1&p=26)
- S: With the growth of settled industry, therefore,… (book=the-theory-of-the-leisure-class&ch=1&p=27)
- S: It therefore becomes the conventional basis of… (book=the-theory-of-the-leisure-class&ch=1&p=29)
- K: The possession of wealth, which was at the outset valued simply as an evidence of efficiency, becomes, in popular apprehension, itself a meritorious act. ([book=the-theory-of-the-leisure-class&ch=1&p=31](/read/?book=the-theory-of-the-leisure-class&ch=1&p=31))
- S: By a further refinement, wealth acquired passively… (book=the-theory-of-the-leisure-class&ch=1&p=32)
- K: So soon as the possession of property becomes the basis of popular esteem, therefore, it becomes also a requisite to the complacency which we call self-respect. ([book=the-theory-of-the-leisure-class&ch=1&p=38](/read/?book=the-theory-of-the-leisure-class&ch=1&p=38))
- S: The tendency in any case is constantly… (book=the-theory-of-the-leisure-class&ch=1&p=39)
- K: The invidious comparison can never become so favourable to the individual making it that he would not gladly rate himself still higher relatively to his competitors in the struggle for pecuniary reputability. ([book=the-theory-of-the-leisure-class&ch=1&p=42](/read/?book=the-theory-of-the-leisure-class&ch=1&p=42))
- S: The propensity for achievement and the repugnance… (book=the-theory-of-the-leisure-class&ch=1&p=48)
- K: Relative success, tested by an invidious pecuniary comparison with other men, becomes the conventional end of action. ([book=the-theory-of-the-leisure-class&ch=1&p=50](/read/?book=the-theory-of-the-leisure-class&ch=1&p=50))
- S: During the predatory culture labour comes to… (book=the-theory-of-the-leisure-class&ch=2&p=5)
- S: By virtue of this tradition labour is… (book=the-theory-of-the-leisure-class&ch=2&p=6)
- S: On the contrary, with the advance of… (book=the-theory-of-the-leisure-class&ch=2&p=6)
- S: So much so that there are few… (book=the-theory-of-the-leisure-class&ch=2&p=9)
- K: In itself and in its consequences the life of leisure is beautiful and ennobling in all civilised men’s eyes. ([book=the-theory-of-the-leisure-class&ch=2&p=12](/read/?book=the-theory-of-the-leisure-class&ch=2&p=12))
- S: Even if the institution of a leisure… (book=the-theory-of-the-leisure-class&ch=2&p=19)
- S: The subsequent stage of quasi-peaceable industry is… (book=the-theory-of-the-leisure-class&ch=2&p=22)
- S: From this point on, the characteristic feature… (book=the-theory-of-the-leisure-class&ch=2&p=22)
- S: The normal and characteristic occupations of the… (book=the-theory-of-the-leisure-class&ch=2&p=23)
- S: These occupations are of the nature of… (book=the-theory-of-the-leisure-class&ch=2&p=25)
- S: Wherever the canon of conspicuous leisure has… (book=the-theory-of-the-leisure-class&ch=2&p=32)
- S: In persons of a delicate sensibility who… (book=the-theory-of-the-leisure-class&ch=2&p=33)
- S: As the population increases in density, and… (book=the-theory-of-the-leisure-class&ch=2&p=43)
- S: As seen from the economic point of… (book=the-theory-of-the-leisure-class&ch=2&p=44)
- S: It is worth while to remark that… (book=the-theory-of-the-leisure-class&ch=2&p=50)
- S: Indeed, it is well known, or at… (book=the-theory-of-the-leisure-class&ch=2&p=51)
- S: The decay which the code has suffered… (book=the-theory-of-the-leisure-class&ch=2&p=53)
- S: Manners, we are told, are in part… (book=the-theory-of-the-leisure-class&ch=2&p=56)
- S: And hence, on the other hand, this… (book=the-theory-of-the-leisure-class&ch=2&p=70)
- S: So that while the proximate ground of… (book=the-theory-of-the-leisure-class&ch=2&p=75)
- S: As has been indicated in an earlier… (book=the-theory-of-the-leisure-class&ch=2&p=81)
- S: Women and other slaves are highly valued,… (book=the-theory-of-the-leisure-class&ch=2&p=83)
- S: The vicarious leisure performed by housewives and… (book=the-theory-of-the-leisure-class&ch=2&p=109)
- S: This is frequently the case in modern… (book=the-theory-of-the-leisure-class&ch=2&p=109)
- S: In this way, then, there arises a… (book=the-theory-of-the-leisure-class&ch=2&p=111)
- S: The servant or wife should not only… (book=the-theory-of-the-leisure-class&ch=2&p=115)
- S: Even today it is this aptitude and… (book=the-theory-of-the-leisure-class&ch=2&p=116)
- S: Special training in personal service costs time… (book=the-theory-of-the-leisure-class&ch=2&p=119)
- S: If the performance of the servant argues… (book=the-theory-of-the-leisure-class&ch=2&p=123)
- K: Whatever approves itself to us on any ground at the outset, presently comes to appeal to us as a gratifying thing in itself; it comes to rest in our habits of though as substantially right. ([book=the-theory-of-the-leisure-class&ch=2&p=124](/read/?book=the-theory-of-the-leisure-class&ch=2&p=124))
- S: Under this principle there arises a class… (book=the-theory-of-the-leisure-class&ch=2&p=128)
- S: For many purposes, and from another point… (book=the-theory-of-the-leisure-class&ch=2&p=131)
- S: So far as concerns the communities of… (book=the-theory-of-the-leisure-class&ch=2&p=133)
- S: The best development of this vicarious leisure… (book=the-theory-of-the-leisure-class&ch=2&p=134)
- S: Personal contact with the hired persons whose… (book=the-theory-of-the-leisure-class&ch=2&p=142)
- S: When the quasi-peaceable stage of industry is… (book=the-theory-of-the-leisure-class&ch=3&p=9)
- S: Under the taboo, certain victuals, and more… (book=the-theory-of-the-leisure-class&ch=3&p=9)
- S: The ceremonial differentiation of the dietary is… (book=the-theory-of-the-leisure-class&ch=3&p=10)
- S: If these articles of consumption are costly,… (book=the-theory-of-the-leisure-class&ch=3&p=10)
- S: The same invidious distinction adds force to… (book=the-theory-of-the-leisure-class&ch=3&p=14)
- S: In a sense which has been greatly… (book=the-theory-of-the-leisure-class&ch=3&p=17)
- S: In communities where the popular habits of… (book=the-theory-of-the-leisure-class&ch=3&p=18)
- S: With many qualifications—with more qualifications as the… (book=the-theory-of-the-leisure-class&ch=3&p=21)
- S: The quasi-peaceable gentleman of leisure, then, not… (book=the-theory-of-the-leisure-class&ch=3&p=24)
- S: Since the consumption of these more excellent… (book=the-theory-of-the-leisure-class&ch=3&p=26)
- S: High-bred manners and ways of living are… (book=the-theory-of-the-leisure-class&ch=3&p=30)
- S: Presents and feasts had probably another origin… (book=the-theory-of-the-leisure-class&ch=3&p=32)
- S: The latter-day leisure-class festivities and entertainments may… (book=the-theory-of-the-leisure-class&ch=3&p=35)
- S: We are yet so little removed from… (book=the-theory-of-the-leisure-class&ch=3&p=53)
- S: In this country the aversion even goes… (book=the-theory-of-the-leisure-class&ch=3&p=53)
- S: But as we descend the social scale,… (book=the-theory-of-the-leisure-class&ch=3&p=56)
- S: It is a fact of common observance… (book=the-theory-of-the-leisure-class&ch=3&p=57)
- S: If beauty or comfort is achieved—and it… (book=the-theory-of-the-leisure-class&ch=3&p=64)
- S: So that, as the latter-day outcome of… (book=the-theory-of-the-leisure-class&ch=3&p=67)
- S: The basis on which good repute in… (book=the-theory-of-the-leisure-class&ch=3&p=71)
- S: From the foregoing survey of the growth… (book=the-theory-of-the-leisure-class&ch=3&p=75)
- S: The only practicable means of impressing one’s… (book=the-theory-of-the-leisure-class&ch=3&p=82)
- S: It is evident, therefore, that the present… (book=the-theory-of-the-leisure-class&ch=3&p=83)
- S: This method is therefore more readily resorted… (book=the-theory-of-the-leisure-class&ch=3&p=87)
- S: Among the country population its place is… (book=the-theory-of-the-leisure-class&ch=3&p=89)
- S: Leisure held the first place at the… (book=the-theory-of-the-leisure-class&ch=3&p=105)
- S: From that point onward, consumption has gained… (book=the-theory-of-the-leisure-class&ch=3&p=105)
- S: So that however wasteful a given expenditure… (book=the-theory-of-the-leisure-class&ch=3&p=111)
- S: But that canon of reputability which discountenances… (book=the-theory-of-the-leisure-class&ch=3&p=123)
- S: Comparison in all these directions is in… (book=the-theory-of-the-leisure-class&ch=3&p=129)
- S: As seen from the point of view… (book=the-theory-of-the-leisure-class&ch=3&p=133)
- S: In order to meet with unqualified approval,… (book=the-theory-of-the-leisure-class&ch=3&p=136)
- S: The question is, therefore, not whether, under… (book=the-theory-of-the-leisure-class&ch=3&p=141)
- S: An article may be useful and wasteful… (book=the-theory-of-the-leisure-class&ch=3&p=143)
- S: In the rare cases where it occurs,… (book=the-theory-of-the-leisure-class&ch=4&p=5)
- S: Substantially the same proposition is expressed in… (book=the-theory-of-the-leisure-class&ch=4&p=7)
- S: In this respect the control exerted by… (book=the-theory-of-the-leisure-class&ch=4&p=16)
- P: A standard of living is of the… (book=the-theory-of-the-leisure-class&ch=4&p=17)
- S: The articles or forms of consumption to… (book=the-theory-of-the-leisure-class&ch=4&p=21)
- S: In general, the longer the habituation, the… (book=the-theory-of-the-leisure-class&ch=4&p=23)
- S: And the prevalent type of transmitted aptitudes,… (book=the-theory-of-the-leisure-class&ch=4&p=26)
- S: That is to say, in concrete terms,… (book=the-theory-of-the-leisure-class&ch=4&p=35)
- K: With the exception of the instinct of self-preservation, the propensity for emulation is probably the strongest and most alert and persistent of the economic motives proper. ([book=the-theory-of-the-leisure-class&ch=4&p=36](/read/?book=the-theory-of-the-leisure-class&ch=4&p=36))
- K: As increased industrial efficiency makes it possible to procure the means of livelihood with less labor, the energies of the industrious members of the community are bent to the compassing of a higher result in conspicuous expenditure, rather than slackened to a more comfortable pace. ([book=the-theory-of-the-leisure-class&ch=4&p=39](/read/?book=the-theory-of-the-leisure-class&ch=4&p=39))
- S: Through this discrimination in favor of visible… (book=the-theory-of-the-leisure-class&ch=4&p=46)
- K: So the canon of honorific waste may, immediately or remotely, influence the sense of duty, the sense of beauty, the sense of utility, the sense of devotional or ritualistic fitness, and the scientific sense of truth. ([book=the-theory-of-the-leisure-class&ch=5&p=7](/read/?book=the-theory-of-the-leisure-class&ch=5&p=7))
- S: In modern communities, where the dominant economic… (book=the-theory-of-the-leisure-class&ch=5&p=9)
- S: This topic need scarcely be pursued further… (book=the-theory-of-the-leisure-class&ch=5&p=15)
- S: And it needs but little either of… (book=the-theory-of-the-leisure-class&ch=5&p=19)
- S: If any element of comfort is admitted… (book=the-theory-of-the-leisure-class&ch=5&p=24)
- S: There are few persons of delicate tastes,… (book=the-theory-of-the-leisure-class&ch=5&p=25)
- S: Devout consumption is of the nature of… (book=the-theory-of-the-leisure-class&ch=5&p=25)
- S: For the end of vicarious consumption is… (book=the-theory-of-the-leisure-class&ch=5&p=29)
- S: Therefore priestly vestments are notoriously expensive, ornate,… (book=the-theory-of-the-leisure-class&ch=5&p=30)
- S: This holds true, in different degrees of… (book=the-theory-of-the-leisure-class&ch=5&p=32)
- S: It is needless to point out the… (book=the-theory-of-the-leisure-class&ch=5&p=36)
- S: There should be no show of agility… (book=the-theory-of-the-leisure-class&ch=5&p=37)
- S: It is felt that the divinity must… (book=the-theory-of-the-leisure-class&ch=5&p=44)
- S: And whenever his local habitation is pictured… (book=the-theory-of-the-leisure-class&ch=5&p=45)
- S: Still, there is probably no cult in… (book=the-theory-of-the-leisure-class&ch=5&p=48)
- S: The requirement of conspicuous wastefulness is not… (book=the-theory-of-the-leisure-class&ch=5&p=58)
- S: The question is further complicated by the… (book=the-theory-of-the-leisure-class&ch=5&p=60)
- S: But the utility of these things to… (book=the-theory-of-the-leisure-class&ch=5&p=62)
- S: The aesthetic serviceability of objects of beauty… (book=the-theory-of-the-leisure-class&ch=5&p=66)
- S: The generalization for which the discussion so… (book=the-theory-of-the-leisure-class&ch=5&p=67)
- K: By further habituation to an appreciative perception of the marks of expensiveness in goods, and by habitually identifying beauty with reputability, it comes about that a beautiful article which is not expensive is accounted not beautiful. ([book=the-theory-of-the-leisure-class&ch=5&p=75](/read/?book=the-theory-of-the-leisure-class&ch=5&p=75))
- S: Private grounds also show the same physiognomy… (book=the-theory-of-the-leisure-class&ch=5&p=88)
- S: But the taste of the more recent… (book=the-theory-of-the-leisure-class&ch=5&p=98)
- S: It is felt that the inexpensiveness of… (book=the-theory-of-the-leisure-class&ch=5&p=104)
- S: They are of the nature of productive… (book=the-theory-of-the-leisure-class&ch=5&p=106)
- S: The case is different with those domestic… (book=the-theory-of-the-leisure-class&ch=5&p=106)
- S: These commonly are items of conspicuous consumption,… (book=the-theory-of-the-leisure-class&ch=5&p=106)
- S: Apart from the birds which belong in… (book=the-theory-of-the-leisure-class&ch=5&p=108)
- P: The dog has advantages in the way… (book=the-theory-of-the-leisure-class&ch=5&p=111)
- S: And even those varieties of the dog… (book=the-theory-of-the-leisure-class&ch=5&p=114)
- S: These varieties of dogs—and the like is… (book=the-theory-of-the-leisure-class&ch=5&p=115)
- S: For the purpose in hand, this differential… (book=the-theory-of-the-leisure-class&ch=5&p=115)
- S: The commercial value of canine monstrosities, such… (book=the-theory-of-the-leisure-class&ch=5&p=116)
- S: The case of the fast horse is… (book=the-theory-of-the-leisure-class&ch=5&p=119)
- S: The utility of the fast horse lies… (book=the-theory-of-the-leisure-class&ch=5&p=121)
- S: This use being not lucrative, but on… (book=the-theory-of-the-leisure-class&ch=5&p=121)
- S: Consequently, by force of the past selective… (book=the-theory-of-the-leisure-class&ch=5&p=153)
- S: Such an auxiliary sense of taste is… (book=the-theory-of-the-leisure-class&ch=5&p=158)
- S: The consumption of expensive goods is meritorious,… (book=the-theory-of-the-leisure-class&ch=5&p=169)
- S: Commonly, if not invariably, the honorific marks… (book=the-theory-of-the-leisure-class&ch=5&p=190)
- S: Hence has arisen that exaltation of the… (book=the-theory-of-the-leisure-class&ch=5&p=200)
- S: So much of the work and speculations… (book=the-theory-of-the-leisure-class&ch=5&p=201)
- S: The Kelmscott Press reduced the matter to… (book=the-theory-of-the-leisure-class&ch=5&p=208)
- S: Other methods of putting one’s pecuniary standing… (book=the-theory-of-the-leisure-class&ch=6&p=1)
- S: It is also true that admitted expenditure… (book=the-theory-of-the-leisure-class&ch=6&p=2)
- K: No one finds difficulty in assenting to the commonplace that the greater part of the expenditure incurred by all classes for apparel is incurred for the sake of a respectable appearance rather than for the protection of the person. ([book=the-theory-of-the-leisure-class&ch=6&p=2](/read/?book=the-theory-of-the-leisure-class&ch=6&p=2))
- S: And probably at no other point is… (book=the-theory-of-the-leisure-class&ch=6&p=3)
- S: Not only that, but it may be… (book=the-theory-of-the-leisure-class&ch=6&p=10)
- S: Our dress, therefore, in order to serve… (book=the-theory-of-the-leisure-class&ch=6&p=13)
- S: It goes without saying that no apparel… (book=the-theory-of-the-leisure-class&ch=6&p=15)
- S: The pleasing effect of neat and spotless… (book=the-theory-of-the-leisure-class&ch=6&p=15)
- S: Much of the charm that invests the… (book=the-theory-of-the-leisure-class&ch=6&p=16)
- S: The dress of women goes even farther… (book=the-theory-of-the-leisure-class&ch=6&p=18)
- S: The corset is, in economic theory, substantially… (book=the-theory-of-the-leisure-class&ch=6&p=22)
- S: So far, then, we have, as the… (book=the-theory-of-the-leisure-class&ch=6&p=24)
- S: We may of course say, with perfect… (book=the-theory-of-the-leisure-class&ch=6&p=26)
- S: For a creative principle, capable of serving… (book=the-theory-of-the-leisure-class&ch=6&p=29)
- S: The changing styles are the expression of… (book=the-theory-of-the-leisure-class&ch=6&p=31)
- S: It is well known that certain relatively… (book=the-theory-of-the-leisure-class&ch=6&p=35)
- S: The countries and classes which have in… (book=the-theory-of-the-leisure-class&ch=6&p=39)
- S: So that it will hold true in… (book=the-theory-of-the-leisure-class&ch=6&p=39)
- S: In point of practical fact, the norm… (book=the-theory-of-the-leisure-class&ch=6&p=40)
- K: The standard of reputability requires that dress should show wasteful expenditure; but all wastefulness is offensive to native taste. The psychological law has already been pointed out that all men—and women perhaps even in a higher degree abhor futility, whether of effort or of expenditure—much as Nature was once said to abhor a vacuum. ([book=the-theory-of-the-leisure-class&ch=6&p=41](/read/?book=the-theory-of-the-leisure-class&ch=6&p=41))
- S: Hence we find that in all innovations… (book=the-theory-of-the-leisure-class&ch=6&p=42)
- S: Its futility presently becomes as odious as… (book=the-theory-of-the-leisure-class&ch=6&p=44)
- S: As indicated in the last chapter, the… (book=the-theory-of-the-leisure-class&ch=6&p=46)
- S: The process of developing an aesthetic nausea… (book=the-theory-of-the-leisure-class&ch=6&p=49)
- S: In the ideal scheme, as it tends… (book=the-theory-of-the-leisure-class&ch=6&p=57)
- S: The homely reason for all this conspicuous… (book=the-theory-of-the-leisure-class&ch=6&p=65)
- S: Besides servants, currently recognized as such, there… (book=the-theory-of-the-leisure-class&ch=6&p=67)
- S: Even more strikingly than the everyday habit… (book=the-theory-of-the-leisure-class&ch=6&p=68)
- S: The priest is at the same time… (book=the-theory-of-the-leisure-class&ch=6&p=68)
- S: In economic theory, the priest is a… (book=the-theory-of-the-leisure-class&ch=6&p=69)
- S: There has of late years been some… (book=the-theory-of-the-leisure-class&ch=6&p=84)
- K: The evolution of social structure has been a process of natural selection of institutions. ([book=the-theory-of-the-leisure-class&ch=7&p=0](/read/?book=the-theory-of-the-leisure-class&ch=7&p=0))
- S: Institutions are not only themselves the result… (book=the-theory-of-the-leisure-class&ch=7&p=2)
- S: So that the changing institutions in their… (book=the-theory-of-the-leisure-class&ch=7&p=3)
- S: There may be a variation in the… (book=the-theory-of-the-leisure-class&ch=7&p=9)
- K: Institutions are products of the past process, are adapted to past circumstances, and are therefore never in full accord with the requirements of the present. ([book=the-theory-of-the-leisure-class&ch=7&p=15](/read/?book=the-theory-of-the-leisure-class&ch=7&p=15))
- S: When a step in the development has… (book=the-theory-of-the-leisure-class&ch=7&p=17)
- S: Social structure changes, develops, adapts itself to… (book=the-theory-of-the-leisure-class&ch=7&p=19)
- K: The evolution of society is substantially a process of mental adaptation on the part of individuals under the stress of circumstances which will no longer tolerate habits of thought formed under and conforming to a different set of circumstances in the past. ([book=the-theory-of-the-leisure-class&ch=7&p=20](/read/?book=the-theory-of-the-leisure-class&ch=7&p=20))
- S: And it may be said that the… (book=the-theory-of-the-leisure-class&ch=7&p=26)
- S: Under the altered conditions of population, skill,… (book=the-theory-of-the-leisure-class&ch=7&p=31)
- S: The altered conditions may increase the facility… (book=the-theory-of-the-leisure-class&ch=7&p=33)
- S: Such a readjustment as is here contemplated… (book=the-theory-of-the-leisure-class&ch=7&p=38)
- S: Any change in men’s views as to… (book=the-theory-of-the-leisure-class&ch=7&p=39)
- S: Especially is this true of any change… (book=the-theory-of-the-leisure-class&ch=7&p=39)
- S: Retrogression, reapproach to a standpoint to which… (book=the-theory-of-the-leisure-class&ch=7&p=39)
- S: The cultural stage which lies immediately back… (book=the-theory-of-the-leisure-class&ch=7&p=40)
- S: There is no need of pointing out… (book=the-theory-of-the-leisure-class&ch=7&p=41)
- S: The opposition of the class to changes… (book=the-theory-of-the-leisure-class&ch=7&p=51)
- S: The members of the wealthy class do… (book=the-theory-of-the-leisure-class&ch=7&p=52)
- K: This conservatism of the wealthy class is so obvious a feature that it has even come to be recognized as a mark of respectability. ([book=the-theory-of-the-leisure-class&ch=7&p=53](/read/?book=the-theory-of-the-leisure-class&ch=7&p=53))
- S: It has become prescriptive to such an… (book=the-theory-of-the-leisure-class&ch=7&p=54)
- K: Conservatism, being an upper-class characteristic, is decorous; and conversely, innovation, being a lower-class phenomenon, is vulgar. ([book=the-theory-of-the-leisure-class&ch=7&p=54](/read/?book=the-theory-of-the-leisure-class&ch=7&p=54))
- S: The fact that the usages, actions, and… (book=the-theory-of-the-leisure-class&ch=7&p=57)
- S: So that, by virtue of its high… (book=the-theory-of-the-leisure-class&ch=7&p=58)
- S: When a change is made which immediately… (book=the-theory-of-the-leisure-class&ch=7&p=62)
- S: The aversion to any such innovation amounts… (book=the-theory-of-the-leisure-class&ch=7&p=65)
- S: The process of readjustment of the accepted… (book=the-theory-of-the-leisure-class&ch=7&p=72)
- S: Under the circumstances prevailing at any given… (book=the-theory-of-the-leisure-class&ch=7&p=82)
- S: This interested motive comes in to supplement… (book=the-theory-of-the-leisure-class&ch=7&p=83)
- S: The conventions of the business world have… (book=the-theory-of-the-leisure-class&ch=7&p=97)
- S: The community’s institutional furniture of this kind… (book=the-theory-of-the-leisure-class&ch=7&p=101)
- S: The institution of a leisure class has… (book=the-theory-of-the-leisure-class&ch=8&p=0)
- S: This effect is wrought partly by a… (book=the-theory-of-the-leisure-class&ch=8&p=1)
- S: The proximate tendency of the institution of… (book=the-theory-of-the-leisure-class&ch=8&p=4)
- S: Men tend to revert or to breed… (book=the-theory-of-the-leisure-class&ch=8&p=8)
- S: There are several of these relatively stable… (book=the-theory-of-the-leisure-class&ch=8&p=8)
- S: But within each of these main ethnic… (book=the-theory-of-the-leisure-class&ch=8&p=13)
- S: On the other hand, to judge by… (book=the-theory-of-the-leisure-class&ch=8&p=19)
- S: The predatory temperament does not lead itself… (book=the-theory-of-the-leisure-class&ch=8&p=29)
- S: On the transition to the predatory culture… (book=the-theory-of-the-leisure-class&ch=8&p=37)
- S: Among these archaic traits that are to… (book=the-theory-of-the-leisure-class&ch=8&p=39)
- S: These peaceable traits are in great part… (book=the-theory-of-the-leisure-class&ch=8&p=46)
- S: Where life is largely a struggle between… (book=the-theory-of-the-leisure-class&ch=8&p=48)
- K: Freedom from scruple, from sympathy, honesty and regard for life, may, within fairly wide limits, be said to further the success of the individual in the pecuniary culture. The highly successful men of all times have commonly been of this type; except those whose success has not been scored in terms of either wealth or power. ([book=the-theory-of-the-leisure-class&ch=8&p=51](/read/?book=the-theory-of-the-leisure-class&ch=8&p=51))
- K: It is only within narrow limits, and then only in a Pickwickian sense, that honesty is the best policy. ([book=the-theory-of-the-leisure-class&ch=8&p=51](/read/?book=the-theory-of-the-leisure-class&ch=8&p=51))
- S: As seen from the point of view… (book=the-theory-of-the-leisure-class&ch=8&p=52)
- S: These traits are truthfulness, peaceableness, goodwill, and… (book=the-theory-of-the-leisure-class&ch=8&p=55)
- S: At the same time the earlier—acquired, more… (book=the-theory-of-the-leisure-class&ch=8&p=59)
- S: The success of a class or party… (book=the-theory-of-the-leisure-class&ch=8&p=62)
- S: In their corporate capacity, these advanced industrial… (book=the-theory-of-the-leisure-class&ch=8&p=65)
- S: Under the regime of emulation the members… (book=the-theory-of-the-leisure-class&ch=8&p=75)
- S: It has already been noticed that modern… (book=the-theory-of-the-leisure-class&ch=8&p=76)
- S: These pecuniary employments, tending to conserve the… (book=the-theory-of-the-leisure-class&ch=8&p=82)
- S: Those which have to do immediately with… (book=the-theory-of-the-leisure-class&ch=8&p=87)
- S: The profession of the law does not… (book=the-theory-of-the-leisure-class&ch=8&p=88)
- K: The lawyer is exclusively occupied with the details of predatory fraud, either in achieving or in checkmating chicanery, and success in the profession is therefore accepted as marking a large endowment of that barbarian astuteness which has always commanded men’s respect and fear. ([book=the-theory-of-the-leisure-class&ch=8&p=88](/read/?book=the-theory-of-the-leisure-class&ch=8&p=88))
- K: Mercantile pursuits are only halfway reputable, unless they involve a large element of ownership and a small element of usefulness. ([book=the-theory-of-the-leisure-class&ch=8&p=89](/read/?book=the-theory-of-the-leisure-class&ch=8&p=89))
- S: Manual labor, or even the work of… (book=the-theory-of-the-leisure-class&ch=8&p=89)
- S: So far as concerns this portion of… (book=the-theory-of-the-leisure-class&ch=8&p=92)
- S: For them, therefore, it hastens the obsolescence… (book=the-theory-of-the-leisure-class&ch=8&p=93)
- S: Therefore the distinction here made between classes… (book=the-theory-of-the-leisure-class&ch=8&p=95)
- S: And so soon as a case of… (book=the-theory-of-the-leisure-class&ch=8&p=102)
- S: To gain entrance to the class, the… (book=the-theory-of-the-leisure-class&ch=8&p=106)
- S: In consequence of the selective process the… (book=the-theory-of-the-leisure-class&ch=8&p=107)
- S: Masterful aggression, and the correlative massiveness, together… (book=the-theory-of-the-leisure-class&ch=8&p=108)
- S: It would scarcely be in place here… (book=the-theory-of-the-leisure-class&ch=10&p=47)
- S: As seen from the point of view… (book=the-theory-of-the-leisure-class&ch=11&p=7)
- S: As seen from the point of view… (book=the-theory-of-the-leisure-class&ch=11&p=53)
- S: But as seen from the point of… (book=the-theory-of-the-leisure-class&ch=11&p=55)

### Tom Taylor

**Our American Cousin**: 0 kept of 1

- D: Don’t know the manners of good society,… (book=our-american-cousin&ch=6&p=41)

### Ulysses S. Grant

**First Inaugural Address**: 0 kept of 1

- S: In regard to foreign policy, I would… (book=inaugural-address-1869&ch=0&p=11)

**Second Inaugural Address**: 0 kept of 1

- S: Rather do I believe that our Great… (book=inaugural-address-1873&ch=0&p=10)

**Personal Memoirs of Ulysses S. Grant**: 5 kept of 15

- K: As time passes, people, even of the South, will begin to wonder how it was possible that their ancestors ever fought for or justified institutions which acknowledged the right of property in man. ([book=personal-memoirs-of-ulysses-s-grant&ch=11&p=29](/read/?book=personal-memoirs-of-ulysses-s-grant&ch=11&p=29))
- S: But any people or part of a… (book=personal-memoirs-of-ulysses-s-grant&ch=15&p=36)
- K: The war was expensive to the South as well as to the North, both in blood and treasure, but it was worth all it cost. ([book=personal-memoirs-of-ulysses-s-grant&ch=40&p=28](/read/?book=personal-memoirs-of-ulysses-s-grant&ch=40&p=28))
- K: I am now sending back to Belle Plain all my wagons for a fresh supply of provisions and ammunition, and purpose to fight it out on this line if it takes all summer. ([book=personal-memoirs-of-ulysses-s-grant&ch=51&p=34](/read/?book=personal-memoirs-of-ulysses-s-grant&ch=51&p=34))
- S: Wherever the enemy goes let our troops… (book=personal-memoirs-of-ulysses-s-grant&ch=56&p=61)
- S: I want Sheridan put in command of… (book=personal-memoirs-of-ulysses-s-grant&ch=56&p=73)
- S: I had known General Lee in the… (book=personal-memoirs-of-ulysses-s-grant&ch=66&p=33)
- K: I felt like anything rather than rejoicing at the downfall of a foe who had fought so long and valiantly, and had suffered so much for a cause, though that cause was, I believe, one of the worst for which a people ever fought, and one for which there was the least excuse. ([book=personal-memoirs-of-ulysses-s-grant&ch=66&p=37](/read/?book=personal-memoirs-of-ulysses-s-grant&ch=66&p=37))
- S: Our conversation grew so pleasant that I… (book=personal-memoirs-of-ulysses-s-grant&ch=66&p=41)
- S: Gen: In accordance with the substance of… (book=personal-memoirs-of-ulysses-s-grant&ch=66&p=48)
- S: Slavery was an institution that required unusual… (book=personal-memoirs-of-ulysses-s-grant&ch=70&p=1)
- S: They saw their power waning, and this… (book=personal-memoirs-of-ulysses-s-grant&ch=70&p=2)
- K: It is probably well that we had the war when we did. We are better off now than we would have been without it, and have made more rapid progress than we otherwise should have made. ([book=personal-memoirs-of-ulysses-s-grant&ch=70&p=7](/read/?book=personal-memoirs-of-ulysses-s-grant&ch=70&p=7))
- S: But the war between the States was… (book=personal-memoirs-of-ulysses-s-grant&ch=70&p=47)
- S: I hope the good feeling inaugurated may… (book=personal-memoirs-of-ulysses-s-grant&ch=70&p=48)

### Upton Sinclair

**The Jungle**: 3 kept of 9

- S: The little person who leads this trio… (book=the-jungle&ch=0&p=25)
- S: The veselija is a compact, a compact… (book=the-jungle&ch=0&p=92)
- S: It was like some horrible crime committed… (book=the-jungle&ch=2&p=46)
- S: They say that the best dog will… (book=the-jungle&ch=11&p=9)
- K: They were trying to save their souls—and who but a fool could fail to see that all that was the matter with their souls was that they had not been able to get a decent existence for their bodies? ([book=the-jungle&ch=22&p=56](/read/?book=the-jungle&ch=22&p=56))
- K: There is one kind of prison where the man is behind bars, and everything that he desires is outside; and there is another kind where the things are behind the bars, and the man is outside. ([book=the-jungle&ch=26&p=9](/read/?book=the-jungle&ch=26&p=9))
- K: The workingman was to fix his hopes upon a future life, while his pockets were picked in this one; he was brought up to frugality, humility, obedience—in short to all the pseudo-virtues of capitalism. ([book=the-jungle&ch=30&p=23](/read/?book=the-jungle&ch=30&p=23))
- S: Thus Chicago now led the country; it… (book=the-jungle&ch=30&p=115)
- S: We shall not find all our campaigns… (book=the-jungle&ch=30&p=118)

### Victor Hugo

**Les Misérables**: 3 kept of 6

- K: Let us never fear robbers nor murderers. Those are dangers from without, petty dangers. Let us fear ourselves. Prejudices are the real robbers; vices are the real murderers. The great dangers lie within ourselves. What matters it what threatens our head or our purse! Let us think only of that which threatens our soul. ([book=les-miserables&ch=6&p=38](/read/?book=les-miserables&ch=6&p=38))
- S: That he carried prayer to the pitch… (book=les-miserables&ch=13&p=10)
- K: Happy, even in the midst of anguish, is he to whom God has given a soul worthy of love and of unhappiness! ([book=les-miserables&ch=228&p=30](/read/?book=les-miserables&ch=228&p=30))
- S: Saperlotte! the best way to adore God… (book=les-miserables&ch=350&p=62)
- K: To love, or to have loved—this suffices. Demand nothing more. There is no other pearl to be found in the shadowy folds of life. To love is a fulfilment. ([book=les-miserables&ch=350&p=78](/read/?book=les-miserables&ch=350&p=78))
- D: Il dort. Quoique le sort fût pour… (book=les-miserables&ch=364&p=5)

### Virginia Woolf

**Orlando**: 5 kept of 10

- K: Green in nature is one thing, green in literature another. Nature and letters seem to have a natural antipathy; bring them together and they tear each other to pieces. ([book=orlando&ch=0&p=14](/read/?book=orlando&ch=0&p=14))
- S: Two things alone remained to him in… (book=orlando&ch=1&p=110)
- K: Over the obscure man is poured the merciful suffusion of darkness. None knows where he goes or comes. He may seek the truth and speak it; he alone is free; he alone is truthful; he alone is at peace. ([book=orlando&ch=1&p=139](/read/?book=orlando&ch=1&p=139))
- S: Chairs and tables, however richly gilt and… (book=orlando&ch=1&p=171)
- S: He stretched himself. He rose. He stood… (book=orlando&ch=2&p=86)
- S: The sound of the trumpets died away… (book=orlando&ch=2&p=87)
- K: It is not love of truth but desire to prevail that sets quarter against quarter and makes parish desire the downfall of parish. ([book=orlando&ch=2&p=130](/read/?book=orlando&ch=2&p=130))
- S: Only those who have little need of… (book=orlando&ch=3&p=147)
- K: One can only believe entirely, perhaps, in what one cannot see. ([book=orlando&ch=3&p=165](/read/?book=orlando&ch=3&p=165))
- K: The hostess is our modern Sibyl. She is a witch who lays her guests under a spell. ([book=orlando&ch=3&p=172](/read/?book=orlando&ch=3&p=172))

**To the Lighthouse**: 0 kept of 4

- S: Could loving, as people called it, make… (book=to-the-lighthouse&ch=8&p=22)
- S: There were the eternal problems: suffering; death;… (book=to-the-lighthouse&ch=9&p=31)
- S: For our penitence deserves a glimpse only;… (book=to-the-lighthouse&ch=21&p=3)
- S: That was the source of her everlasting… (book=to-the-lighthouse&ch=36&p=27)

### Voltairine de Cleyre

**The Dirge of the Sea**: 0 kept of 3

- S: Years! Years, ye shall mix with me!… (book=poetry-cleyre&ch=10&p=7)
- S: Fair, cold, and faithless wert thou, my… (book=poetry-cleyre&ch=10&p=7)
- S: From the heights above / To the… (book=poetry-cleyre&ch=10&p=7)

**Written—in—Red**: 0 kept of 1

- S: Seize the lands! / Open the prisons… (book=poetry-cleyre&ch=37&p=1)

### W. E. B. Du Bois

**Dark Princess**: 1 kept of 1

- K: The time must come when, great and pressing as change and betterment may be, they do not involve killing and hurting people. ([book=dark-princess&ch=1&p=280](/read/?book=dark-princess&ch=1&p=280))

**Darkwater**: 1 kept of 1

- K: The cause of war is preparation for war; and of all that Europe has done in a century there is nothing that has equaled in energy, thought, and time her preparation for wholesale murder. ([book=darkwater&ch=3&p=80](/read/?book=darkwater&ch=3&p=80))

**The Souls of Black Folk**: 0 kept of 1

- S: And yet this very singleness of vision… (book=souls-of-black-folk&ch=2&p=10)

### W. H. Davies

**The Autobiography of a Super-Tramp**: 0 kept of 1

- S: What a glorious time of the year… (book=the-autobiography-of-a-super-tramp&ch=18&p=0)

### W. Somerset Maugham

**Cakes and Ale**: 2 kept of 2

- K: It’s no good trying to keep up old friendships. It’s painful for both sides. The fact is, one grows out of people, and the only thing is to face it. ([book=cakes-and-ale&ch=0&p=66](/read/?book=cakes-and-ale&ch=0&p=66))
- K: It’s very hard to be a gentleman and a writer. ([book=cakes-and-ale&ch=10&p=117](/read/?book=cakes-and-ale&ch=10&p=117))

**The Moon and Sixpence**: 2 kept of 6

- P: I did not then know the besetting… (book=moon-and-sixpence&ch=7&p=52)
- S: Whatever anguish she suffered she concealed. She… (book=moon-and-sixpence&ch=15&p=0)
- S: She was making money. But she could… (book=moon-and-sixpence&ch=16&p=3)
- K: I haven’t got time for that sort of nonsense. Life isn’t long enough for love and art. ([book=moon-and-sixpence&ch=20&p=57](/read/?book=moon-and-sixpence&ch=20&p=57))
- K: The experience of life shows that people are constantly doing things which must lead to disaster, and yet by some chance manage to evade the result of their folly. ([book=moon-and-sixpence&ch=32&p=17](/read/?book=moon-and-sixpence&ch=32&p=17))
- S: Tahiti is very far away, and I… (book=moon-and-sixpence&ch=57&p=2)

**Of Human Bondage**: 5 kept of 9

- S: He had doubts about the utility of… (book=of-human-bondage&ch=15&p=22)
- S: I do not confer praise or blame:… (book=of-human-bondage&ch=44&p=54)
- K: People ask you for criticism, but they only want praise. ([book=of-human-bondage&ch=49&p=21](/read/?book=of-human-bondage&ch=49&p=21))
- K: It is not wealth one asks for, but just enough to preserve one’s dignity, to work unhampered, to be generous, frank, and independent. ([book=of-human-bondage&ch=50&p=30](/read/?book=of-human-bondage&ch=50&p=30))
- K: It is cruel to discover one’s mediocrity only when it is too late. ([book=of-human-bondage&ch=50&p=41](/read/?book=of-human-bondage&ch=50&p=41))
- K: Life wouldn’t be worth living if I worried over the future as well as the present. When things are at their worst I find something always happens. ([book=of-human-bondage&ch=65&p=7](/read/?book=of-human-bondage&ch=65&p=7))
- K: It’s no good crying over spilt milk, because all the forces of the universe were bent on spilling it. ([book=of-human-bondage&ch=66&p=52](/read/?book=of-human-bondage&ch=66&p=52))
- S: But when all was said the important… (book=of-human-bondage&ch=69&p=28)
- S: Never! We’ve had our ups and downs,… (book=of-human-bondage&ch=107&p=73)

### Walt Whitman

**Leaves of Grass**: 30 kept of 213

- S: Then falter not O book, fulfil your… (book=leaves-of-grass&ch=2&p=3)
- S: Not this the world, / Nor these… (book=leaves-of-grass&ch=6&p=14)
- S: Thy very songs not in thy songs,… (book=leaves-of-grass&ch=6&p=20)
- S: Poets to come! orators, singers, musicians to… (book=leaves-of-grass&ch=21&p=0)
- S: I am a man who, sauntering along… (book=leaves-of-grass&ch=21&p=2)
- K: Stranger, if you passing meet me and desire to speak to me, why should you not speak to me? / And why should I not speak to you? ([book=leaves-of-grass&ch=22&p=0](/read/?book=leaves-of-grass&ch=22&p=0))
- S: Each is not for its own sake,… (book=leaves-of-grass&ch=30&p=3)
- S: To elaborate is no avail, learn’d and… (book=leaves-of-grass&ch=45&p=3)
- S: Welcome is every organ and attribute of… (book=leaves-of-grass&ch=45&p=8)
- S: A child said What is the grass?… (book=leaves-of-grass&ch=48&p=0)
- K: All goes onward and outward, nothing collapses, / And to die is different from what any one supposed, and luckier. ([book=leaves-of-grass&ch=48&p=12](/read/?book=leaves-of-grass&ch=48&p=12))
- S: I pass death with the dying and… (book=leaves-of-grass&ch=49&p=1)
- S: What is commonest, cheapest, nearest, easiest, is… (book=leaves-of-grass&ch=56&p=4)
- S: This is the grass that grows wherever… (book=leaves-of-grass&ch=59&p=1)
- S: Do you guess I have some intricate… (book=leaves-of-grass&ch=61&p=2)
- S: I do not snivel that snivel the… (book=leaves-of-grass&ch=62&p=3)
- K: In all people I see myself, none more and not one a barley-corn less, / And the good or bad I say of myself I say of them. ([book=leaves-of-grass&ch=62&p=7](/read/?book=leaves-of-grass&ch=62&p=7))
- S: I know I am solid and sound,… (book=leaves-of-grass&ch=62&p=8)
- S: I know I am deathless, / I… (book=leaves-of-grass&ch=62&p=9)
- K: My foothold is tenon’d and mortis’d in granite, / I laugh at what you call dissolution, / And I know the amplitude of time. ([book=leaves-of-grass&ch=62&p=13](/read/?book=leaves-of-grass&ch=62&p=13))
- S: I am the poet of the Body… (book=leaves-of-grass&ch=63&p=0)
- S: Have you outstript the rest? are you… (book=leaves-of-grass&ch=63&p=3)
- S: Evil propels me and reform of evil… (book=leaves-of-grass&ch=64&p=5)
- S: Did you guess the celestial laws are… (book=leaves-of-grass&ch=64&p=6)
- K: What behaved well in the past or behaves well to-day is not such a wonder, / The wonder is always and always how there can be a mean man or an infidel. ([book=leaves-of-grass&ch=64&p=9](/read/?book=leaves-of-grass&ch=64&p=9))
- S: Gentlemen, to you the first honors always!… (book=leaves-of-grass&ch=65&p=5)
- S: Walt Whitman, a kosmos, of Manhattan the… (book=leaves-of-grass&ch=66&p=0)
- K: Whoever degrades another degrades me, / And whatever is done or said returns at last to me. ([book=leaves-of-grass&ch=66&p=2](/read/?book=leaves-of-grass&ch=66&p=2))
- S: Through me forbidden voices, / Voices of… (book=leaves-of-grass&ch=66&p=6)
- S: Divine am I inside and out, and… (book=leaves-of-grass&ch=66&p=9)
- S: I dote on myself, there is that… (book=leaves-of-grass&ch=66&p=13)
- K: That I walk up my stoop, I pause to consider if it really be, / A morning-glory at my window satisfies me more than the metaphysics of books. ([book=leaves-of-grass&ch=66&p=14](/read/?book=leaves-of-grass&ch=66&p=14))
- S: Dazzling and tremendous how quick the sun-rise… (book=leaves-of-grass&ch=67&p=0)
- S: My voice goes after what my eyes… (book=leaves-of-grass&ch=67&p=2)
- S: Speech is the twin of my vision,… (book=leaves-of-grass&ch=67&p=3)
- S: My final merit I refuse you, I… (book=leaves-of-grass&ch=67&p=5)
- S: Now I will do nothing but listen,… (book=leaves-of-grass&ch=68&p=0)
- S: I but use you a minute, then… (book=leaves-of-grass&ch=74&p=7)
- P: I anchor my ship for a little… (book=leaves-of-grass&ch=75&p=19)
- S: Agonies are one of my changes of… (book=leaves-of-grass&ch=75&p=29)
- S: I am the mash’d fireman with breast-bone… (book=leaves-of-grass&ch=75&p=30)
- S: I take part, I see and hear… (book=leaves-of-grass&ch=75&p=35)
- S: Now I laugh content, for I hear… (book=leaves-of-grass&ch=77&p=7)
- S: You laggards there on guard! look to… (book=leaves-of-grass&ch=79&p=0)
- S: Askers embody themselves in me and I… (book=leaves-of-grass&ch=79&p=5)
- S: I troop forth replenish’d with supreme power,… (book=leaves-of-grass&ch=80&p=3)
- S: I am an acme of things accomplish’d,… (book=leaves-of-grass&ch=86&p=7)
- S: Rise after rise bow the phantoms behind… (book=leaves-of-grass&ch=86&p=9)
- S: Immense have been the preparations for me,… (book=leaves-of-grass&ch=86&p=11)
- S: All forces have been steadily employ’d to… (book=leaves-of-grass&ch=86&p=15)
- S: There is no stoppage and never can… (book=leaves-of-grass&ch=87&p=7)
- K: I know I have the best of time and space, and was never measured and never will be measured. ([book=leaves-of-grass&ch=88&p=0](/read/?book=leaves-of-grass&ch=88&p=0))
- K: Not I, not any one else can travel that road for you, / You must travel it for yourself. ([book=leaves-of-grass&ch=88&p=2](/read/?book=leaves-of-grass&ch=88&p=2))
- S: Shoulder your duds dear son, and I… (book=leaves-of-grass&ch=88&p=4)
- K: You are also asking me questions and I hear you, / I answer that I cannot answer, you must find out for yourself. ([book=leaves-of-grass&ch=88&p=7](/read/?book=leaves-of-grass&ch=88&p=7))
- S: Long enough have you dream’d contemptible dreams,… (book=leaves-of-grass&ch=88&p=9)
- S: Long have you timidly waded holding a… (book=leaves-of-grass&ch=88&p=10)
- S: I am the teacher of athletes, /… (book=leaves-of-grass&ch=89&p=0)
- S: I teach straying from me, yet who… (book=leaves-of-grass&ch=89&p=3)
- S: If you would understand me go to… (book=leaves-of-grass&ch=89&p=6)
- K: I hear and behold God in every object, yet understand God not in the least, / Nor do I understand who there can be more wonderful than myself. ([book=leaves-of-grass&ch=90&p=3](/read/?book=leaves-of-grass&ch=90&p=3))
- S: And as to you Death, and you… (book=leaves-of-grass&ch=91&p=0)
- K: Failing to fetch me at first keep encouraged, / Missing me one place search another, / I stop somewhere waiting for you. ([book=leaves-of-grass&ch=94&p=6](/read/?book=leaves-of-grass&ch=94&p=6))
- S: I sing the body electric, / The… (book=leaves-of-grass&ch=97&p=0)
- S: The love of the body of man… (book=leaves-of-grass&ch=98&p=0)
- S: There is something in staying close to… (book=leaves-of-grass&ch=100&p=1)
- S: The female contains all qualities and tempers… (book=leaves-of-grass&ch=101&p=4)
- S: The man’s body is sacred and the… (book=leaves-of-grass&ch=102&p=2)
- S: Do you know so much yourself that… (book=leaves-of-grass&ch=102&p=4)
- S: Do you think matter has cohered together… (book=leaves-of-grass&ch=102&p=4)
- S: Gentlemen look on this wonder, / Whatever… (book=leaves-of-grass&ch=103&p=1)
- S: This is not only one man, this… (book=leaves-of-grass&ch=103&p=6)
- S: A woman’s body at auction, / She… (book=leaves-of-grass&ch=104&p=0)
- S: Have you ever loved the body of… (book=leaves-of-grass&ch=104&p=1)
- K: If anything is sacred the human body is sacred, / And the glory and sweet of a man is the token of manhood untainted, / And in man or woman a clean, strong, firm-fibred body, is more beautiful than the most beautiful face. ([book=leaves-of-grass&ch=104&p=2](/read/?book=leaves-of-grass&ch=104&p=2))
- S: I draw you close to me, you… (book=leaves-of-grass&ch=106&p=5)
- S: O to speed where there is space… (book=leaves-of-grass&ch=108&p=3)
- S: To escape utterly from others’ anchors and… (book=leaves-of-grass&ch=108&p=4)
- S: To feed the remainder of life with… (book=leaves-of-grass&ch=108&p=4)
- S: Out of the rolling ocean the crowd… (book=leaves-of-grass&ch=109&p=0)
- S: The echoes ring with our indecent calls,… (book=leaves-of-grass&ch=114&p=1)
- S: As Adam early in the morning, /… (book=leaves-of-grass&ch=118&p=0)
- S: Whoever you are holding me now in… (book=leaves-of-grass&ch=121&p=0)
- S: But these leaves conning you con at… (book=leaves-of-grass&ch=121&p=6)
- S: Only I will establish in the Mannahatta… (book=leaves-of-grass&ch=138&p=0)
- K: Henceforth I ask not good-fortune, I myself am good-fortune, / Henceforth I whimper no more, postpone no more, need nothing, / Done with indoor complaints, libraries, querulous criticisms, / Strong and content I travel the open road. ([book=leaves-of-grass&ch=171&p=1](/read/?book=leaves-of-grass&ch=171&p=1))
- K: The earth, that is sufficient, / I do not want the constellations any nearer, / I know they are very well where they are, / I know they suffice for those who belong to them. ([book=leaves-of-grass&ch=171&p=2](/read/?book=leaves-of-grass&ch=171&p=2))
- S: From this hour I ordain myself loos’d… (book=leaves-of-grass&ch=175&p=0)
- K: I am larger, better than I thought, / I did not know I held so much goodness. ([book=leaves-of-grass&ch=175&p=2](/read/?book=leaves-of-grass&ch=175&p=2))
- S: All parts away for the progress of… (book=leaves-of-grass&ch=183&p=3)
- S: Whoever you are, come forth! or man… (book=leaves-of-grass&ch=183&p=6)
- K: I give you my love more precious than money, / I give you myself before preaching or law; / Will you give me yourself? will you come travel with me? / Shall we stick by each other as long as we live? ([book=leaves-of-grass&ch=185&p=1](/read/?book=leaves-of-grass&ch=185&p=1))
- S: Now list to my morning’s romanza, I… (book=leaves-of-grass&ch=195&p=0)
- S: And I stand before the young man… (book=leaves-of-grass&ch=195&p=2)
- S: Him all wait for, him all yield… (book=leaves-of-grass&ch=195&p=3)
- S: The noblest and costliest cities, others grading… (book=leaves-of-grass&ch=195&p=5)
- S: He puts things in their attitudes, /… (book=leaves-of-grass&ch=195&p=6)
- S: He is the Answerer, / What can… (book=leaves-of-grass&ch=195&p=7)
- S: He says indifferently and alike How are… (book=leaves-of-grass&ch=195&p=13)
- S: He walks with perfect ease in the… (book=leaves-of-grass&ch=195&p=14)
- S: The English believe he comes of their… (book=leaves-of-grass&ch=195&p=16)
- S: The gentleman of perfect blood acknowledges his… (book=leaves-of-grass&ch=195&p=18)
- K: A great city is that which has the greatest men and women, / If it be a few ragged huts it is still the greatest city in the whole world. ([book=leaves-of-grass&ch=202&p=3](/read/?book=leaves-of-grass&ch=202&p=3))
- S: A song of the rolling earth, and… (book=leaves-of-grass&ch=229&p=0)
- S: Air, soil, water, fire—those are words, /… (book=leaves-of-grass&ch=229&p=3)
- S: Amelioration is one of the earth’s words,… (book=leaves-of-grass&ch=229&p=6)
- S: To her children the words of the… (book=leaves-of-grass&ch=229&p=11)
- S: Each man to himself and each woman… (book=leaves-of-grass&ch=230&p=2)
- K: The gift is to the giver, and comes back most to him—it cannot fail, / The oration is to the orator, the acting is to the actor and actress not to the audience, / And no man understands any greatness or goodness but his own, or the indication of his own. ([book=leaves-of-grass&ch=230&p=4](/read/?book=leaves-of-grass&ch=230&p=4))
- K: I swear I see what is better than to tell the best, / It is always to leave the best untold. ([book=leaves-of-grass&ch=231&p=4](/read/?book=leaves-of-grass&ch=231&p=4))
- S: I swear I will never henceforth have… (book=leaves-of-grass&ch=232&p=1)
- S: Say on, sayers! sing on, singers! /… (book=leaves-of-grass&ch=232&p=2)
- S: All, all for immortality, / Love like… (book=leaves-of-grass&ch=237&p=3)
- S: Whoever you are, now I place my… (book=leaves-of-grass&ch=239&p=1)
- S: The hopples fall from your ankles, you… (book=leaves-of-grass&ch=239&p=10)
- S: On the beach at night, / Stands… (book=leaves-of-grass&ch=257&p=0)
- S: They are immortal, all those stars both… (book=leaves-of-grass&ch=257&p=4)
- S: For I myself am not one who… (book=leaves-of-grass&ch=275&p=0)
- S: Hast never come to thee an hour,… (book=leaves-of-grass&ch=287&p=0)
- S: Thunder on! stride on, Democracy! strike with… (book=leaves-of-grass&ch=300&p=0)
- S: The numerous camp-fires scatter’d near and far,… (book=leaves-of-grass&ch=305&p=1)
- S: Over the carnage rose prophetic a voice,… (book=leaves-of-grass&ch=323&p=0)
- S: Sons of the Mother of All, you… (book=leaves-of-grass&ch=323&p=1)
- S: Ever-returning spring, trinity sure to me you… (book=leaves-of-grass&ch=342&p=1)
- S: A Nation announcing itself, / I myself… (book=leaves-of-grass&ch=362&p=0)
- K: Nothing is sinful to us outside of ourselves, / Whatever appears, whatever does not appear, we are beautiful or sinful in ourselves only. ([book=leaves-of-grass&ch=362&p=2](/read/?book=leaves-of-grass&ch=362&p=2))
- S: Have you thought there could be but… (book=leaves-of-grass&ch=363&p=0)
- S: All is eligible to all, / All… (book=leaves-of-grass&ch=363&p=1)
- K: All comes by the body, only health puts you rapport with the universe. ([book=leaves-of-grass&ch=363&p=2](/read/?book=leaves-of-grass&ch=363&p=2))
- S: Piety and conformity to them that like,… (book=leaves-of-grass&ch=364&p=0)
- S: The immortal poets of Asia and Europe… (book=leaves-of-grass&ch=365&p=1)
- K: To hold men together by paper and seal or by compulsion is no account, / That only holds men together which aggregates all in a living principle, as the hold of the limbs of the body or the fibres of plants. ([book=leaves-of-grass&ch=369&p=1](/read/?book=leaves-of-grass&ch=369&p=1))
- S: For the great Idea, the idea of… (book=leaves-of-grass&ch=370&p=3)
- S: For the great Idea, / That, O… (book=leaves-of-grass&ch=371&p=0)
- S: Songs of stern defiance ever ready, /… (book=leaves-of-grass&ch=371&p=1)
- S: Do you see who have left all… (book=leaves-of-grass&ch=372&p=3)
- S: Are you done with reviews and criticisms… (book=leaves-of-grass&ch=372&p=4)
- S: He masters whose spirit masters, he tastes… (book=leaves-of-grass&ch=373&p=2)
- S: Underneath all, individuals, / I swear nothing… (book=leaves-of-grass&ch=375&p=1)
- S: I am for those who walk abreast… (book=leaves-of-grass&ch=377&p=4)
- K: There was a child went forth every day, / And the first object he look’d upon, that object he became, / And that object became part of him for the day or a certain part of the day, / Or for many years or stretching cycles of years. ([book=leaves-of-grass&ch=391&p=0](/read/?book=leaves-of-grass&ch=391&p=0))
- S: Affection that will not be gainsay’d, the… (book=leaves-of-grass&ch=391&p=7)
- S: Courage yet, my brother or my sister!… (book=leaves-of-grass&ch=396&p=0)
- K: What we believe in waits latent forever through all the continents, / Invites no one, promises nothing, sits in calmness and light, is positive and composed, knows no discouragement, / Waiting patiently, waiting its time. ([book=leaves-of-grass&ch=396&p=1](/read/?book=leaves-of-grass&ch=396&p=1))
- S: The great speakers and writers are exiled,… (book=leaves-of-grass&ch=396&p=4)
- K: When liberty goes out of a place it is not the first to go, nor the second or third to go, / It waits for all the rest to go, it is the last. ([book=leaves-of-grass&ch=396&p=5](/read/?book=leaves-of-grass&ch=396&p=5))
- S: Be composed—be at ease with me—I am… (book=leaves-of-grass&ch=415&p=0)
- S: Till then I salute you with a… (book=leaves-of-grass&ch=415&p=2)
- S: Go, dear friend, if need be give… (book=leaves-of-grass&ch=420&p=2)
- S: Who believes not only in our globe… (book=leaves-of-grass&ch=423&p=2)
- S: The great laws take and effuse without… (book=leaves-of-grass&ch=425&p=1)
- S: I cannot say to any person what… (book=leaves-of-grass&ch=425&p=3)
- S: Come forward O my soul, and let… (book=leaves-of-grass&ch=437&p=0)
- S: Of winds and woods and mighty ocean… (book=leaves-of-grass&ch=437&p=7)
- S: And all the artless plaints of love… (book=leaves-of-grass&ch=441&p=1)
- S: Nor strophes of husbands and wives, nor… (book=leaves-of-grass&ch=441&p=3)
- S: I swear I think there is nothing… (book=leaves-of-grass&ch=469&p=1)
- S: Darest thou now O soul, / Walk… (book=leaves-of-grass&ch=470&p=0)
- S: I see, just see skyward, great cloud-masses,… (book=leaves-of-grass&ch=471&p=1)
- K: I do not doubt that whatever can possibly happen anywhere at any time, is provided for in the inherences of things, / I do not think Life provides for all and for Time and Space, but I believe Heavenly Death provides for all. ([book=leaves-of-grass&ch=479&p=3](/read/?book=leaves-of-grass&ch=479&p=3))
- K: A noiseless patient spider, / I mark’d where on a little promontory it stood isolated, / Mark’d how to explore the vacant vast surrounding, / It launch’d forth filament, filament, filament, out of itself, / Ever unreeling them, ever tirelessly speeding them. ([book=leaves-of-grass&ch=483&p=0](/read/?book=leaves-of-grass&ch=483&p=0))
- S: And you O my soul where you… (book=leaves-of-grass&ch=483&p=1)
- S: From all the rest I single out… (book=leaves-of-grass&ch=485&p=0)
- S: O I see now that life cannot… (book=leaves-of-grass&ch=486&p=5)
- S: Thou Mother with thy equal brood, /… (book=leaves-of-grass&ch=491&p=0)
- S: I’d sow a seed for thee of… (book=leaves-of-grass&ch=491&p=1)
- S: Belief I sing, and preparation; / As… (book=leaves-of-grass&ch=491&p=3)
- S: And for thy subtler sense subtler refrains… (book=leaves-of-grass&ch=492&p=4)
- S: By vision, hand, conception, on the background… (book=leaves-of-grass&ch=493&p=0)
- S: Thou wonder world yet undefined, unform’d, neither… (book=leaves-of-grass&ch=495&p=2)
- S: Hear me illustrious! / Thy lover me,… (book=leaves-of-grass&ch=498&p=1)
- S: The Lord advances, and yet advances, /… (book=leaves-of-grass&ch=502&p=0)
- S: Out of this face emerge banners and… (book=leaves-of-grass&ch=502&p=1)
- S: Off the word I have spoken I… (book=leaves-of-grass&ch=502&p=4)
- S: Hark, some wild trumpeter, some strange musician,… (book=leaves-of-grass&ch=504&p=0)
- S: Blow again trumpeter! and for thy theme,… (book=leaves-of-grass&ch=508&p=0)
- S: Now trumpeter for thy close, / Vouchsafe… (book=leaves-of-grass&ch=511&p=0)
- S: O glad, exulting, culminating song! / A… (book=leaves-of-grass&ch=511&p=1)
- S: The ocean fill’d with joy—the atmosphere all… (book=leaves-of-grass&ch=511&p=2)
- S: And that the truth includes all, and… (book=leaves-of-grass&ch=515&p=4)
- S: Indifferently, ’mid public, private haunts, in solitude,… (book=leaves-of-grass&ch=516&p=3)
- S: Haply God’s riddle it, so vague and… (book=leaves-of-grass&ch=516&p=8)
- S: Ah think not you finally triumph, my… (book=leaves-of-grass&ch=518&p=1)
- S: Long have they pass’d, faces and trenches… (book=leaves-of-grass&ch=525&p=2)
- S: But I too announce solid things, /… (book=leaves-of-grass&ch=529&p=4)
- S: Then my realities; / What else is… (book=leaves-of-grass&ch=529&p=5)
- S: This is thy hour O Soul, thy… (book=leaves-of-grass&ch=530&p=0)
- S: Must we barely arrive at this beginning… (book=leaves-of-grass&ch=531&p=2)
- S: Phantoms of countless lost, / Invisible to… (book=leaves-of-grass&ch=533&p=6)
- S: Dearest comrades, all is over and long… (book=leaves-of-grass&ch=533&p=8)
- S: Open mouth of my soul uttering gladness,… (book=leaves-of-grass&ch=536&p=1)
- S: Illustrious every one! / Illustrious what we… (book=leaves-of-grass&ch=536&p=2)
- S: Good in all, / In the satisfaction… (book=leaves-of-grass&ch=536&p=3)
- S: Wonderful how I celebrate you and myself!… (book=leaves-of-grass&ch=536&p=5)
- F: O amazement of things—even the least particle!… (book=leaves-of-grass&ch=536&p=6)
- S: I too carol the sun, usher’d or… (book=leaves-of-grass&ch=536&p=7)
- S: As I roam’d the streets of inland… (book=leaves-of-grass&ch=536&p=9)
- S: O setting sun! though the time has… (book=leaves-of-grass&ch=536&p=11)
- S: When America does what was promis’d, /… (book=leaves-of-grass&ch=548&p=2)
- S: I have offer’d my style to every… (book=leaves-of-grass&ch=548&p=4)
- S: I announce natural persons to arise, /… (book=leaves-of-grass&ch=548&p=5)
- S: I announce that the identity of these… (book=leaves-of-grass&ch=548&p=6)
- S: O crowding too close upon me, /… (book=leaves-of-grass&ch=548&p=11)
- S: Remember my words, I may again return,… (book=leaves-of-grass&ch=548&p=20)
- S: My city’s fit and noble name resumed,… (book=leaves-of-grass&ch=550&p=0)
- K: Nothing is ever really lost, or can be lost, / No birth, identity, form—no object of the world, / Nor life, nor force, nor any visible thing; / Appearance must not foil, nor shifted sphere confuse thy brain. / Ample are time and space—ample the fields of Nature. ([book=leaves-of-grass&ch=587&p=1](/read/?book=leaves-of-grass&ch=587&p=1))
- S: Small the theme of my Chant, yet… (book=leaves-of-grass&ch=591&p=1)
- S: That coursing on, whate’er men’s speculations, /… (book=leaves-of-grass&ch=594&p=0)
- K: Have you learn’d lessons only of those who admired you, and were tender with you, and stood aside for you? / Have you not learn’d great lessons from those who reject you, and brace themselves against you? or who treat you with contempt, or dispute the passage with you? ([book=leaves-of-grass&ch=601&p=0](/read/?book=leaves-of-grass&ch=601&p=0))
- S: After a long, long course, hundreds of… (book=leaves-of-grass&ch=628&p=0)
- S: E’en as I chant, lo! out of… (book=leaves-of-grass&ch=638&p=6)
- S: I sing of life, yet mind me… (book=leaves-of-grass&ch=643&p=3)
- S: Goodbye my Fancy! / Farewell dear mate,… (book=leaves-of-grass&ch=647&p=0)

### Walter Bagehot

**The English Constitution**: 10 kept of 22

- K: Or, if I may say so, an ancient and ever-altering constitution is like an old man who still wears with attached fondness clothes in the fashion of his youth: what you see of him is the same; what you do not see is wholly altered. ([book=the-english-constitution&ch=0&p=4](/read/?book=the-english-constitution&ch=0&p=4))
- K: The best reason why Monarchy is a strong government is, that it is an intelligible government. The mass of mankind understand it, and they hardly anywhere in the world understand any other. It is often said that men are ruled by their imaginations; but it would be truer to say they are governed by the weakness of their imaginations. ([book=the-english-constitution&ch=1&p=1](/read/?book=the-english-constitution&ch=1&p=1))
- P: The masses of Englishmen are not fit… (book=the-english-constitution&ch=1&p=90)
- S: But the Queen has no such veto.… (book=the-english-constitution&ch=2&p=2)
- K: A constitutional sovereign must in the common course of government be a man of but common ability. ([book=the-english-constitution&ch=2&p=62](/read/?book=the-english-constitution&ch=2&p=62))
- S: But at that conjuncture the two most… (book=the-english-constitution&ch=3&p=1)
- K: An Act of Parliament is at least as complex as a marriage settlement; and it is made much as a settlement would be if it were left to the vote and settled by the major part of persons concerned, including the unborn children. ([book=the-english-constitution&ch=3&p=95](/read/?book=the-english-constitution&ch=3&p=95))
- S: It always perhaps happens in a great… (book=the-english-constitution&ch=3&p=155)
- S: An assembly in which the mass of… (book=the-english-constitution&ch=3&p=162)
- K: A good horse likes to feel the rider’s bit; and a great deliberative assembly likes to feel that it is under worthy guidance. ([book=the-english-constitution&ch=4&p=7](/read/?book=the-english-constitution&ch=4&p=7))
- K: A great assembly is as soon spoiled by overindulgence as a little child. ([book=the-english-constitution&ch=4&p=7](/read/?book=the-english-constitution&ch=4&p=7))
- K: Nobody will understand Parliament government who fancies it an easy thing, a natural thing, a thing not needing explanation. ([book=the-english-constitution&ch=4&p=38](/read/?book=the-english-constitution&ch=4&p=38))
- K: Free government is self-government—a government of the people by the people. The best government of this sort is that which the people think best. ([book=the-english-constitution&ch=4&p=126](/read/?book=the-english-constitution&ch=4&p=126))
- S: If happily, by its intelligence and attractiveness,… (book=the-english-constitution&ch=4&p=136)
- S: The greatest teacher of all in Parliament,… (book=the-english-constitution&ch=4&p=168)
- K: In many matters of business, perhaps in most, a continuity of mediocrity is better than a hotch-potch of excellences. ([book=the-english-constitution&ch=5&p=12](/read/?book=the-english-constitution&ch=5&p=12))
- S: The trained official hates the rude, untrained… (book=the-english-constitution&ch=5&p=77)
- S: France elects its ruler in the streets… (book=the-english-constitution&ch=5&p=118)
- S: It appears to me that the functions… (book=the-english-constitution&ch=6&p=4)
- P: The ultimate authority in the English Constitution… (book=the-english-constitution&ch=6&p=35)
- S: Our revolution has been called the minimum… (book=the-english-constitution&ch=8&p=50)
- K: The natural impulse of the English people is to resist authority. ([book=the-english-constitution&ch=8&p=65](/read/?book=the-english-constitution&ch=8&p=65))

### Walter Pater

**Marius the Epicurean**: 2 kept of 3

- K: A book, like a person, has its fortunes with one; is lucky or unlucky in the precise moment of its falling in our way, and often by some happy accident counts with us for something more than its independent value. ([book=marius-the-epicurean&ch=5&p=5](/read/?book=marius-the-epicurean&ch=5&p=5))
- S: Flavian too, with his fine clear mastery… (book=marius-the-epicurean&ch=5&p=41)
- K: We need some imaginative stimulus, some not impossible ideal such as may shape vague hope, and transform it into effective desire, to carry us year after year, without disgust, through the routine-work which is so large a part of life. ([book=marius-the-epicurean&ch=24&p=4](/read/?book=marius-the-epicurean&ch=24&p=4))

### Walter Scott

**Ivanhoe**: 1 kept of 6

- S: Pride and jealousy there was in his… (book=ivanhoe&ch=2&p=15)
- S: He’s expected at noon, and no wight… (book=ivanhoe&ch=16&p=30)
- S: Glory, maiden, glory! which gilds our sepulchre… (book=ivanhoe&ch=28&p=79)
- S: Saint George and the dragon!—Bonny Saint George… (book=ivanhoe&ch=30&p=84)
- K: For he that does good, having the unlimited power to do evil, deserves praise not only for the good which he performs, but for the evil which he forbears. ([book=ivanhoe&ch=32&p=123](/read/?book=ivanhoe&ch=32&p=123))
- S: Thou and I are but the blind… (book=ivanhoe&ch=38&p=70)

### Warren G. Harding

**Inaugural Address**: 2 kept of 3

- P: The success of our popular government rests… (book=inaugural-address-1921&ch=0&p=8)
- K: There is something inherently wrong, something out of accord with the ideals of representative democracy, when one portion of our citizenship turns its activities to private gain amid defensive war while another is fighting, sacrificing, or dying for national preservation. ([book=inaugural-address-1921&ch=0&p=16](/read/?book=inaugural-address-1921&ch=0&p=16))
- K: Our most dangerous tendency is to expect too much of government, and at the same time do for it too little. ([book=inaugural-address-1921&ch=1&p=1](/read/?book=inaugural-address-1921&ch=1&p=1))

### Washington Irving

**Rip Van Winkle**: 1 kept of 2

- P: Indeed, to the latter circumstance might be… (book=rip-van-winkle&ch=0&p=15)
- K: Times grew worse and worse with Rip Van Winkle as years of matrimony rolled on; a tart temper never mellows with age, and a sharp tongue is the only edged tool that grows keener with constant use. ([book=rip-van-winkle&ch=0&p=30](/read/?book=rip-van-winkle&ch=0&p=30))

**The Sketchbook of Geoffrey Crayon, Gent.**: 7 kept of 10

- K: My native country was full of youthful promise; Europe was rich in the accumulated treasures of age. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=0&p=9](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=0&p=9))
- K: There is a healthful hardiness about real dignity, that never dreads contact and communion with others, however humble. It is only spurious pride that is morbid and sensitive, and shrinks from every touch. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=10&p=10](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=10&p=10))
- K: Language gradually varies, and with it fade away the writings of authors who have flourished their allotted time; otherwise the creative powers of genius would overstock the world, and the mind would be completely bewildered in the endless mazes of literature. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=14&p=37](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=14&p=37))
- K: The sorrow for the dead is the only sorrow from which we refuse to be divorced. Every other wound we seek to heal, every other affliction to forget; but this wound we consider it a duty to keep open, this affliction we cherish and brood over in solitude. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=15&p=54](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=15&p=54))
- K: Other men are known to posterity only through the medium of history, which is continually growing faint and obscure; but the intercourse between the author and his fellow men is ever new, active, and immediate. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=18&p=21](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=18&p=21))
- S: Well may the world cherish his renown,… (book=the-sketchbook-of-geoffrey-crayon-gent&ch=18&p=22)
- S: Two small aisles on each side of… (book=the-sketchbook-of-geoffrey-crayon-gent&ch=18&p=44)
- K: Thus man passes away; his name passes from record and recollection; his history is as a tale that is told, and his very monument becomes a ruin. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=18&p=69](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=18&p=69))
- S: Luxury spreads its ample board before their… (book=the-sketchbook-of-geoffrey-crayon-gent&ch=27&p=14)
- K: Little minds are tamed and subdued by misfortune, but great minds rise above it. ([book=the-sketchbook-of-geoffrey-crayon-gent&ch=28&p=92](/read/?book=the-sketchbook-of-geoffrey-crayon-gent&ch=28&p=92))

### Wilfred Owen

**Anthem for Doomed Youth**: 1 kept of 2

- K: What passing-bells for these who die as cattle? / Only the monstrous anger of the guns. / Only the stuttering rifles’ rapid rattle / Can patter out their hasty orisons. / No mockeries for them; no prayers nor bells, / Nor any voice of mourning save the choirs— / The shrill, demented choirs of wailing shells; / And bugles calling for them from sad shires. ([book=poetry-owen&ch=2&p=0](/read/?book=poetry-owen&ch=2&p=0))
- S: The pallor of girls’ brows shall be… (book=poetry-owen&ch=2&p=1)

**The End**: 0 kept of 1

- S: My fiery heart sinks aching. It is… (book=poetry-owen&ch=5&p=2)

**Dulce Et Decorum Est**: 0 kept of 3

- S: Bent double, like old beggars under sacks,… (book=poetry-owen&ch=6&p=0)
- S: Men marched asleep. Many had lost their… (book=poetry-owen&ch=6&p=0)
- S: Gas! Gas! Quick, boys!—An ecstasy of fumbling… (book=poetry-owen&ch=6&p=1)

**Strange Meeting**: 0 kept of 1

- S: And of my weeping something has been… (book=poetry-owen&ch=14&p=2)

**Disabled**: 0 kept of 1

- S: To-night he noticed how the women’s eyes… (book=poetry-owen&ch=21&p=5)

**Parable of the Old Men and the Young**: 0 kept of 1

- S: When lo! an angel called him out… (book=poetry-owen&ch=26&p=1)

### Wilkie Collins

**The Haunted Hotel**: 0 kept of 1

- S: Ask yourself if there is any explanation… (book=the-haunted-hotel&ch=28&p=24)

**The Moonstone**: 1 kept of 2

- S: The upshot of it was, that Rosanna… (book=the-moonstone&ch=9&p=17)
- K: We had our breakfasts—whatever happens in a house, robbery or murder, it doesn’t matter, you must have your breakfast. ([book=the-moonstone&ch=16&p=51](/read/?book=the-moonstone&ch=16&p=51))

**The Woman in White**: 4 kept of 4

- K: The woman who first gives life, light, and form to our shadowy conceptions of beauty, fills a void in our spiritual nature that has remained unknown to us till she appeared. ([book=woman-in-white&ch=7&p=33](/read/?book=woman-in-white&ch=7&p=33))
- K: Any woman who is sure of her own wits is a match at any time for a man who is not sure of his own temper. ([book=woman-in-white&ch=28&p=65](/read/?book=woman-in-white&ch=28&p=65))
- K: I am nothing but a bundle of nerves dressed up to look like a man. ([book=woman-in-white&ch=31&p=100](/read/?book=woman-in-white&ch=31&p=100))
- K: My hour for tea is half-past five, and my buttered toast waits for nobody. ([book=woman-in-white&ch=50&p=87](/read/?book=woman-in-white&ch=50&p=87))

### Willa Cather

**Death Comes for the Archbishop**: 0 kept of 2

- S: The thick clay walls had been finished… (book=death-comes-for-the-archbishop&ch=3&p=4)
- S: Elsewhere the sky is the roof of… (book=death-comes-for-the-archbishop&ch=20&p=9)

**My Ántonia**: 5 kept of 10

- S: There seemed to be nothing to see;… (book=my-antonia&ch=0&p=16)
- K: I was entirely happy. Perhaps we feel like that when we die and become a part of something entire, whether it is sun and air, or goodness and knowledge. ([book=my-antonia&ch=1&p=39](/read/?book=my-antonia&ch=1&p=39))
- K: At any rate, that is happiness; to be dissolved into something complete and great. ([book=my-antonia&ch=1&p=39](/read/?book=my-antonia&ch=1&p=39))
- D: I ain’t got time to learn. I… (book=my-antonia&ch=16&p=16)
- K: Men are all right for friends, but as soon as you marry them they turn into cranky old fathers, even the wild ones. They begin to tell you what’s sensible and what’s foolish, and want you to stick at home all the time. I prefer to be foolish when I feel like it, and be accountable to nobody. ([book=my-antonia&ch=37&p=59](/read/?book=my-antonia&ch=37&p=59))
- S: She remembered home as a place where… (book=my-antonia&ch=37&p=63)
- K: In the course of twenty crowded years one parts with many illusions. I did not wish to lose the early ones. Some memories are realities, and are better than anything that can ever happen to one again. ([book=my-antonia&ch=42&p=2](/read/?book=my-antonia&ch=42&p=2))
- S: As I confronted her, the changes grew… (book=my-antonia&ch=42&p=20)
- S: It was no wonder that her sons… (book=my-antonia&ch=42&p=123)
- K: Whatever we had missed, we possessed together the precious, the incommunicable past. ([book=my-antonia&ch=44&p=17](/read/?book=my-antonia&ch=44&p=17))

**O Pioneers!**: 4 kept of 6

- S: But the great fact was the land… (book=o-pioneers&ch=0&p=37)
- K: Of all the bewildering things about a new country, the absence of human landmarks is one of the most depressing and disheartening. ([book=o-pioneers&ch=1&p=1](/read/?book=o-pioneers&ch=1&p=1))
- K: The history of every country begins in the heart of a man or a woman. ([book=o-pioneers&ch=4&p=3](/read/?book=o-pioneers&ch=4&p=3))
- K: Isn’t it queer: there are only two or three human stories, and they go on repeating themselves as fiercely as if they had never happened before; like the larks in this country, that have been singing the same five notes over for thousands of years. ([book=o-pioneers&ch=8&p=16](/read/?book=o-pioneers&ch=8&p=16))
- K: I like trees because they seem more resigned to the way they have to live than other things do. ([book=o-pioneers&ch=12&p=20](/read/?book=o-pioneers&ch=12&p=20))
- S: There was about Alexandra something of the… (book=o-pioneers&ch=19&p=50)

**One of Ours**: 1 kept of 2

- K: The dead might as well try to speak to the living as the old to the young. ([book=one-of-ours&ch=23&p=19](/read/?book=one-of-ours&ch=23&p=19))
- S: The sun was like a great visiting… (book=one-of-ours&ch=25&p=5)

**The Professor’s House**: 3 kept of 4

- K: Desire is creation, is the magical element in that process. If there were an instrument by which to measure desire, one could foretell achievement. ([book=the-professors-house&ch=0&p=69](/read/?book=the-professors-house&ch=0&p=69))
- K: A workroom should be like an old shoe; no matter how shabby, it’s better than a new one. ([book=the-professors-house&ch=3&p=8](/read/?book=the-professors-house&ch=3&p=8))
- S: To people off alone, as we were,… (book=the-professors-house&ch=18&p=23)
- K: And the misfortunes that occur within one are the greatest. Surely the saddest thing in the world is falling out of love—if once one has ever fallen in. ([book=the-professors-house&ch=27&p=18](/read/?book=the-professors-house&ch=27&p=18))

**The Song of the Lark**: 2 kept of 5

- S: The great pines stand at a considerable… (book=the-song-of-the-lark&ch=37&p=1)
- K: The stream and the broken pottery: what was any art but an effort to make a sheath, a mould in which to imprison for a moment the shining, elusive element which is life itself—life hurrying past us and running away, too strong to stop, too sweet to lose? ([book=the-song-of-the-lark&ch=39&p=17](/read/?book=the-song-of-the-lark&ch=39&p=17))
- S: They may excite or divert us for… (book=the-song-of-the-lark&ch=51&p=65)
- S: I tell you, there is such a… (book=the-song-of-the-lark&ch=58&p=57)
- K: Artistic growth is, more than it is anything else, a refining of the sense of truthfulness. The stupid believe that to be truthful is easy; only the artist, the great artist, knows how difficult it is. ([book=the-song-of-the-lark&ch=60&p=51](/read/?book=the-song-of-the-lark&ch=60&p=51))

### William Congreve

**The Way of the World**: 4 kept of 6

- S: Now I remember, I wonder not they… (book=the-way-of-the-world&ch=2&p=19)
- K: But say what you will, ’tis better to be left than never to have been loved. ([book=the-way-of-the-world&ch=4&p=3](/read/?book=the-way-of-the-world&ch=4&p=3))
- K: Song / Love’s but the frailty of the mind / When ’tis not with ambition joined; / A sickly flame, which if not fed, expires, / And feeding, wastes in self-consuming fires. ([book=the-way-of-the-world&ch=8&p=30](/read/?book=the-way-of-the-world&ch=8&p=30))
- S: I nauseate walking: ’tis a country diversion;… (book=the-way-of-the-world&ch=9&p=51)
- K: Let us never visit together, nor go to a play together, but let us be very strange and well-bred. Let us be as strange as if we had been married a great while, and as well-bred as if we were not married at all. ([book=the-way-of-the-world&ch=9&p=77](/read/?book=the-way-of-the-world&ch=9&p=77))
- K: From hence let those be warned, who mean to wed, / Lest mutual falsehood stain the bridal-bed: / For each deceiver to his cost may find / That marriage frauds too oft are paid in kind. ([book=the-way-of-the-world&ch=13&p=80](/read/?book=the-way-of-the-world&ch=13&p=80))

### William Dean Howells

**A Hazard of New Fortunes**: 1 kept of 1

- K: If we love mankind, pity them, we even wish to suffer for them. ([book=a-hazard-of-new-fortunes&ch=55&p=16](/read/?book=a-hazard-of-new-fortunes&ch=55&p=16))

### William Ewart Gladstone

**On Domestic and Foreign Affairs**: 2 kept of 2

- K: Here is my first principle of foreign policy: good government at home. ([book=gladstone-west-calder&ch=4&p=0](/read/?book=gladstone-west-calder&ch=4&p=0))
- K: It comes to this, that you are increasing your engagements without increasing your strength; and if you increase engagements without increasing strength, you diminish strength, you abolish strength; you really reduce the empire and do not increase it. ([book=gladstone-west-calder&ch=4&p=3](/read/?book=gladstone-west-calder&ch=4&p=3))

### William Faulkner

**As I Lay Dying**: 3 kept of 7

- K: It takes two people to make you, and one people to die. That’s how the world is going to end. ([book=as-i-lay-dying&ch=9&p=2](/read/?book=as-i-lay-dying&ch=9&p=2))
- S: I feel like a wet seed wild… (book=as-i-lay-dying&ch=13&p=48)
- S: How often have I lain beneath rain… (book=as-i-lay-dying&ch=16&p=33)
- S: He had a word, too. Love, he… (book=as-i-lay-dying&ch=39&p=19)
- K: She prayed for me because she believed I was blind to sin, wanting me to kneel and pray too, because people to whom sin is just a matter of words, to them salvation is just words too. ([book=as-i-lay-dying&ch=39&p=41](/read/?book=as-i-lay-dying&ch=39&p=41))
- K: Sometimes I think it ain’t none of us pure crazy and ain’t none of us pure sane until the balance of us talks him that-a-way. It’s like it ain’t so much what a fellow does, but it’s the way the majority of folks is looking at him when he does it. ([book=as-i-lay-dying&ch=52&p=7](/read/?book=as-i-lay-dying&ch=52&p=7))
- S: Darl is our brother, our brother Darl.… (book=as-i-lay-dying&ch=56&p=8)

**The Sound and the Fury**: 2 kept of 5

- K: He said time is dead as long as it is being clicked off by little wheels; only when the clock stops does time come to life. ([book=the-sound-and-the-fury&ch=1&p=69](/read/?book=the-sound-and-the-fury&ch=1&p=69))
- K: Father said a man is the sum of his misfortunes. One day you’d think misfortune would get tired, but then time is your misfortune Father said. ([book=the-sound-and-the-fury&ch=1&p=201](/read/?book=the-sound-and-the-fury&ch=1&p=201))
- S: Women do have always his voice above… (book=the-sound-and-the-fury&ch=1&p=205)
- S: Then Ben wailed again, hopeless and prolonged.… (book=the-sound-and-the-fury&ch=3&p=212)
- S: Hush, now. We be gone in a… (book=the-sound-and-the-fury&ch=3&p=220)

### William Hazlitt

**Table-Talk**: 14 kept of 16

- K: Indolence is a delightful but distressing state; we must be doing something to be happy. ([book=table-talk&ch=0&p=38](/read/?book=table-talk&ch=0&p=38))
- K: If we were obliged to enter into a theoretical deliberation on every occasion before we act, life would be at a stand, and Art would be impracticable. ([book=table-talk&ch=3&p=16](/read/?book=table-talk&ch=3&p=16))
- K: It is better to be able neither to read nor write than to be able to do nothing else. ([book=table-talk&ch=7&p=3](/read/?book=table-talk&ch=7&p=3))
- K: Anyone who has passed through the regular gradations of a classical education, and is not made a fool by it, may consider himself as having had a very narrow escape. ([book=table-talk&ch=7&p=11](/read/?book=table-talk&ch=7&p=11))
- K: The thing is plain. All that men really understand is confined to a very small compass; to their daily affairs and experience; to what they have an opportunity to know, and motives to study or practise. The rest is affectation and imposture. ([book=table-talk&ch=7&p=39](/read/?book=table-talk&ch=7&p=39))
- K: The most sensible people to be met with in society are men of business and of the world, who argue from what they see and know, instead of spinning cobweb distinctions of what things ought to be. ([book=table-talk&ch=7&p=51](/read/?book=table-talk&ch=7&p=51))
- K: No man is truly great who is great only in his lifetime. The test of greatness is the page of history. ([book=table-talk&ch=8&p=47](/read/?book=table-talk&ch=8&p=47))
- S: It is the greatest of cowards, for… (book=table-talk&ch=9&p=52)
- S: When a man is dead, they put… (book=table-talk&ch=9&p=71)
- K: Well-digested schemes will stand the touchstone of experience. Great thoughts reduced to practice become great acts. ([book=table-talk&ch=10&p=46](/read/?book=table-talk&ch=10&p=46))
- K: One of the pleasantest things in the world is going a journey; but I like to go by myself. I can enjoy society in a room; but out of doors, nature is company enough for me. I am then never less alone than when alone. ([book=table-talk&ch=18&p=0](/read/?book=table-talk&ch=18&p=0))
- K: I cannot see the wit of walking and talking at the same time. When I am in the country I wish to vegetate like the country. ([book=table-talk&ch=18&p=2](/read/?book=table-talk&ch=18&p=2))
- K: The soul of a journey is liberty, perfect liberty, to think, feel, do, just as one pleases. ([book=table-talk&ch=18&p=4](/read/?book=table-talk&ch=18&p=4))
- K: I should on this account like well enough to spend the whole of my life in travelling abroad, if I could anywhere borrow another life to spend afterwards at home! ([book=table-talk&ch=18&p=57](/read/?book=table-talk&ch=18&p=57))
- K: Corporate bodies are more corrupt and profligate than individuals, because they have more power to do mischief, and are less amenable to disgrace or punishment. They feel neither shame, remorse, gratitude, nor goodwill. ([book=table-talk&ch=26&p=1](/read/?book=table-talk&ch=26&p=1))
- K: Perhaps the best cure for the fear of death is to reflect that life has a beginning as well as an end. There was a time when we were not: this gives us no concern—why, then, should it trouble us that a time will come when we shall cease to be? ([book=table-talk&ch=32&p=1](/read/?book=table-talk&ch=32&p=1))

### William Henry Harrison

**Inaugural Address**: 1 kept of 3

- K: We admit of no government by divine right, believing that so far as power is concerned the Beneficent Creator has made no distinction amongst men; that all are upon an equality, and that the only legitimate right to govern is an express grant of power from the governed. ([book=inaugural-address-1841&ch=0&p=3](/read/?book=inaugural-address-1841&ch=0&p=3))
- S: I have determined never to remove a… (book=inaugural-address-1841&ch=2&p=0)
- S: It may be observed, however, that organized… (book=inaugural-address-1841&ch=3&p=1)

### William Hope Hodgson

**The Night Land**: 0 kept of 3

- D: And, surely, this doth seem but a… (book=the-night-land&ch=10&p=138)
- D: And lo! the creature did work slow… (book=the-night-land&ch=10&p=171)
- D: And mayhap there to be no mystery… (book=the-night-land&ch=12&p=255)

### William James

**A Pluralistic Universe**: 1 kept of 2

- K: No philosophy can ever be anything but a summary sketch, a picture of the world in abridgment, a foreshortened bird’s-eye view of the perspective of events. ([book=a-pluralistic-universe&ch=0&p=16](/read/?book=a-pluralistic-universe&ch=0&p=16))
- S: Pluralism lets things really exist in the… (book=a-pluralistic-universe&ch=7&p=62)

**Pragmatism**: 8 kept of 9

- K: For the philosophy which is so important in each of us is not a technical matter; it is our more or less dumb sense of what life honestly and deeply means. ([book=pragmatism&ch=0&p=3](/read/?book=pragmatism&ch=0&p=3))
- K: There is, it must be confessed, a curious fascination in hearing deep things talked about, even though neither we nor the disputants understand them. We get the problematic thrill, we feel the presence of the vastness. ([book=pragmatism&ch=0&p=6](/read/?book=pragmatism&ch=0&p=6))
- K: There can be no difference anywhere that doesn’t make a difference elsewhere—no difference in abstract truth that doesn’t express itself in a difference in concrete fact and in conduct consequent upon that fact, imposed on somebody, somehow, somewhere and somewhen. ([book=pragmatism&ch=1&p=19](/read/?book=pragmatism&ch=1&p=19))
- K: Time and space, cause and effect, nature and history, and one’s own biography remain untouched. New truth is always a go-between, a smoother-over of transitions. It marries old opinion to new fact so as ever to show a minimum of jolt, a maximum of continuity. ([book=pragmatism&ch=1&p=52](/read/?book=pragmatism&ch=1&p=52))
- S: The trail of the human serpent is… (book=pragmatism&ch=1&p=65)
- K: I myself believe that the evidence for God lies primarily in inner personal experiences. ([book=pragmatism&ch=2&p=67](/read/?book=pragmatism&ch=2&p=67))
- K: We patch and tinker more than we renew. The novelty soaks in; it stains the ancient mass; but it is also tinged by what absorbs it. ([book=pragmatism&ch=4&p=10](/read/?book=pragmatism&ch=4&p=10))
- K: First, you know, a new theory is attacked as absurd; then it is admitted to be true, but obvious and insignificant; finally it is seen to be so important that its adversaries claim that they themselves discovered it. ([book=pragmatism&ch=5&p=2](/read/?book=pragmatism&ch=5&p=2))
- K: Truth happens to an idea. It becomes true, is made true by events. Its verity is in fact an event, a process: the process namely of its verifying itself, its veri-fication. Its validity is the process of its valid-ation. ([book=pragmatism&ch=5&p=12](/read/?book=pragmatism&ch=5&p=12))

**The Varieties of Religious Experience**: 15 kept of 36

- S: To plead the organic causation of a… (book=the-varieties-of-religious-experience&ch=0&p=60)
- S: Religion, therefore, as I now ask you… (book=the-varieties-of-religious-experience&ch=1&p=28)
- K: It makes a tremendous emotional and practical difference to one whether one accept the universe in the drab discolored way of stoic resignation to necessity, or with the passionate happiness of Christian saints. ([book=the-varieties-of-religious-experience&ch=1&p=86](/read/?book=the-varieties-of-religious-experience&ch=1&p=86))
- S: The richness of its allegorical meaning also… (book=the-varieties-of-religious-experience&ch=1&p=130)
- K: For when all is said and done, we are in the end absolutely dependent on the universe; and into sacrifices and surrenders of some sort, deliberately looked at and accepted, we are drawn and pressed as into our only permanent positions of repose. ([book=the-varieties-of-religious-experience&ch=1&p=137](/read/?book=the-varieties-of-religious-experience&ch=1&p=137))
- S: Religion thus makes easy and felicitous what… (book=the-varieties-of-religious-experience&ch=1&p=138)
- S: The sentiment of reality can indeed attach… (book=the-varieties-of-religious-experience&ch=2&p=11)
- K: Let sanguine healthy-mindedness do its best with its strange power of living in the moment and ignoring and forgetting, still the evil background is really there to be thought of, and the skull will grin in at the banquet. ([book=the-varieties-of-religious-experience&ch=7&p=74](/read/?book=the-varieties-of-religious-experience&ch=7&p=74))
- P: Unhappiness is apt to characterize the period… (book=the-varieties-of-religious-experience&ch=8&p=22)
- S: The analogy, in fact, is complete; and… (book=the-varieties-of-religious-experience&ch=9&p=57)
- S: The real witness of the spirit to… (book=the-varieties-of-religious-experience&ch=10&p=114)
- S: The central one is the loss of… (book=the-varieties-of-religious-experience&ch=10&p=158)
- S: The second feature is the sense of… (book=the-varieties-of-religious-experience&ch=10&p=160)
- K: Earnestness means willingness to live with energy, though energy bring pain. ([book=the-varieties-of-religious-experience&ch=11&p=24](/read/?book=the-varieties-of-religious-experience&ch=11&p=24))
- S: The collective name for the ripe fruits… (book=the-varieties-of-religious-experience&ch=11&p=55)
- K: The gods we stand by are the gods we need and can use, the gods whose demands on us are reinforcements of our demands on ourselves and on one another. ([book=the-varieties-of-religious-experience&ch=12&p=24](/read/?book=the-varieties-of-religious-experience&ch=12&p=24))
- S: When they violated other needs too strongly,… (book=the-varieties-of-religious-experience&ch=12&p=27)
- K: If we claim only reasonable probability, it will be as much as men who love the truth can ever at any given moment hope to have within their grasp. Pretty surely it will be more than we could have had, if we were unconscious of our liability to err. ([book=the-varieties-of-religious-experience&ch=12&p=33](/read/?book=the-varieties-of-religious-experience&ch=12&p=33))
- S: I am well aware of how anarchic… (book=the-varieties-of-religious-experience&ch=12&p=39)
- K: I am no lover of disorder and doubt as such. Rather do I fear to lose truth by this pretension to possess it already wholly. ([book=the-varieties-of-religious-experience&ch=12&p=40](/read/?book=the-varieties-of-religious-experience&ch=12&p=40))
- K: We are proud of a human nature that could be so passionately extreme, but we shrink from advising others to follow the example. ([book=the-varieties-of-religious-experience&ch=12&p=70](/read/?book=the-varieties-of-religious-experience&ch=12&p=70))
- K: As there is no worse lie than a truth misunderstood by those who hear it, so reasonable arguments, challenges to magnanimity, and appeals to sympathy or justice, are folly when we are dealing with human crocodiles and boa-constrictors. ([book=the-varieties-of-religious-experience&ch=12&p=141](/read/?book=the-varieties-of-religious-experience&ch=12&p=141))
- K: If things are ever to move upward, someone must be ready to take the first step, and assume the risk of it. No one who is not willing to try charity, to try nonresistance as the saint is always willing, can tell whether these methods will or will not succeed. ([book=the-varieties-of-religious-experience&ch=12&p=156](/read/?book=the-varieties-of-religious-experience&ch=12&p=156))
- S: But petitional prayer is only one department… (book=the-varieties-of-religious-experience&ch=18&p=26)
- K: The pivot round which the religious life, as we have traced it, revolves, is the interest of the individual in his private personal destiny. Religion, in short, is a monumental chapter in the history of human egotism. ([book=the-varieties-of-religious-experience&ch=19&p=32](/read/?book=the-varieties-of-religious-experience&ch=19&p=32))
- S: Science, on the other hand, has ended… (book=the-varieties-of-religious-experience&ch=19&p=34)
- K: The books of natural theology which satisfied the intellects of our grandfathers seem to us quite grotesque, representing, as they did, a God who conformed the largest things of nature to the paltriest of our private wants. The God whom science recognizes must be a God of universal laws exclusively, a God who does a wholesale, not a retail business. ([book=the-varieties-of-religious-experience&ch=19&p=38](/read/?book=the-varieties-of-religious-experience&ch=19&p=38))
- K: The bubbles on the foam which coats a stormy sea are floating episodes, made and unmade by the forces of the wind and water. Our private selves are like those bubbles—epiphenomena, as Clifford, I believe, ingeniously called them; their destinies weigh nothing and determine nothing in the world’s irremediable currents of events. ([book=the-varieties-of-religious-experience&ch=19&p=39](/read/?book=the-varieties-of-religious-experience&ch=19&p=39))
- K: Both thought and feeling are determinants of conduct, and the same conduct may be determined either by feeling or by thought. ([book=the-varieties-of-religious-experience&ch=19&p=67](/read/?book=the-varieties-of-religious-experience&ch=19&p=67))
- S: The theories which Religion generates, being thus… (book=the-varieties-of-religious-experience&ch=19&p=68)
- S: This seems to me the first conclusion… (book=the-varieties-of-religious-experience&ch=19&p=70)
- S: At this purely subjective rating, therefore, Religion… (book=the-varieties-of-religious-experience&ch=19&p=80)
- K: The warring gods and formulas of the various religions do indeed cancel each other, but there is a certain uniform deliverance in which religions all appear to meet. ([book=the-varieties-of-religious-experience&ch=19&p=84](/read/?book=the-varieties-of-religious-experience&ch=19&p=84))
- S: I believe the pragmatic way of taking… (book=the-varieties-of-religious-experience&ch=19&p=134)
- S: By being faithful in my poor measure… (book=the-varieties-of-religious-experience&ch=19&p=136)
- S: Who knows whether the faithfulness of individuals… (book=the-varieties-of-religious-experience&ch=19&p=138)

### William Jennings Bryan

**The Cross of Gold**: 2 kept of 2

- K: The humblest citizen in all the land, when clad in the armor of a righteous cause, is stronger than all the hosts of error. I come to speak to you in defence of a cause as holy as the cause of liberty—the cause of humanity. ([book=cross-of-gold&ch=0&p=1](/read/?book=cross-of-gold&ch=0&p=1))
- K: We object to bringing this question down to the level of persons. The individual is but an atom; he is born, he acts, he dies; but principles are eternal; and this has been a contest over a principle. ([book=cross-of-gold&ch=0&p=2](/read/?book=cross-of-gold&ch=0&p=2))

### William Makepeace Thackeray

**The History of Henry Esmond**: 1 kept of 1

- K: We love being in love, that’s the truth on’t. If we had not met Joan, we should have met Kate, and adored her. ([book=the-history-of-henry-esmond&ch=29&p=81](/read/?book=the-history-of-henry-esmond&ch=29&p=81))

**The Luck of Barry Lyndon**: 2 kept of 3

- P: A lady who sets her heart upon… (book=the-luck-of-barry-lyndon&ch=4&p=28)
- K: The unambitious sluggard pretends that the eminence is not worth attaining, declines altogether the struggle, and calls himself a philosopher. I say he is a poor-spirited coward. ([book=the-luck-of-barry-lyndon&ch=9&p=87](/read/?book=the-luck-of-barry-lyndon&ch=9&p=87))
- K: Let the man who has to make his fortune in life remember this maxim. Attacking is his only secret. Dare, and the world always yields: or, if it beat you sometimes, dare again, and it will succumb. ([book=the-luck-of-barry-lyndon&ch=12&p=87](/read/?book=the-luck-of-barry-lyndon&ch=12&p=87))

### William McKinley

**First Inaugural Address**: 2 kept of 2

- K: Illiteracy must be banished from the land if we shall attain that high destiny as the foremost of the enlightened nations of the world which, under Providence, we ought to achieve. ([book=inaugural-address-1897&ch=1&p=1](/read/?book=inaugural-address-1897&ch=1&p=1))
- K: War should never be entered upon until every agency of peace has failed; peace is preferable to war in almost every contingency. ([book=inaugural-address-1897&ch=1&p=4](/read/?book=inaugural-address-1897&ch=1&p=4))

### William Morris

**News from Nowhere**: 0 kept of 3

- S: I must now shock you by telling… (book=news-from-nowhere&ch=10&p=4)
- S: Go back again, now you have seen… (book=news-from-nowhere&ch=31&p=35)
- S: Yes, surely! and if others can see… (book=news-from-nowhere&ch=31&p=37)

### William Pitt the Younger

**On the Refusal to Negotiate with Bonaparte**: 0 kept of 1

- S: The all-searching eye of the French Revolution… (book=pitt-refusal-to-negotiate-with-bonaparte&ch=3&p=5)

### William Shakespeare

**All’s Well That Ends Well**: 0 kept of 6

- S: His good remembrance, sir, / Lies richer… (book=alls-well-that-ends-well&ch=1&p=17)
- S: My poor body, madam, requires it: I… (book=alls-well-that-ends-well&ch=2&p=13)
- S: I will show myself highly fed and… (book=alls-well-that-ends-well&ch=4&p=3)
- S: The great prerogative and rite of love,… (book=alls-well-that-ends-well&ch=6&p=19)
- S: Let’s take the instant by the forward… (book=alls-well-that-ends-well&ch=22&p=15)
- S: No, my good lord; / ’Tis but… (book=alls-well-that-ends-well&ch=22&p=119)

**Antony and Cleopatra**: 3 kept of 23

- K: In nature’s infinite book of secrecy / A little I can read. ([book=antony-and-cleopatra&ch=1&p=6](/read/?book=antony-and-cleopatra&ch=1&p=6))
- S: He was disposed to mirth; but on… (book=antony-and-cleopatra&ch=1&p=54)
- S: Tie up the libertine in a field… (book=antony-and-cleopatra&ch=5&p=10)
- S: I do not much dislike the matter,… (book=antony-and-cleopatra&ch=6&p=47)
- S: Good night, sir. My Octavia, / Read… (book=antony-and-cleopatra&ch=7&p=4)
- S: If thou dost play with him at… (book=antony-and-cleopatra&ch=7&p=14)
- K: Give me some music; music, moody food / Of us that trade in love. ([book=antony-and-cleopatra&ch=9&p=2](/read/?book=antony-and-cleopatra&ch=9&p=2))
- S: I will praise any man that will… (book=antony-and-cleopatra&ch=10&p=46)
- S: It’s monstrous labour, when I wash my… (book=antony-and-cleopatra&ch=11&p=61)
- S: Come, thou monarch of the vine, /… (book=antony-and-cleopatra&ch=11&p=69)
- S: I have eyes upon him, / And… (book=antony-and-cleopatra&ch=17&p=23)
- S: But let determined things to destiny /… (book=antony-and-cleopatra&ch=17&p=28)
- S: To the boy Caesar send this grizzled… (book=antony-and-cleopatra&ch=24&p=12)
- S: Alack, our terrene moon / Is now… (book=antony-and-cleopatra&ch=24&p=64)
- S: It is my birth-day: / I had… (book=antony-and-cleopatra&ch=24&p=73)
- S: He calls me boy; and chides, as… (book=antony-and-cleopatra&ch=25&p=2)
- S: No, I will not: / All strange… (book=antony-and-cleopatra&ch=39&p=4)
- S: I am dying, Egypt, dying; only /… (book=antony-and-cleopatra&ch=39&p=12)
- S: The breaking of so great a thing… (book=antony-and-cleopatra&ch=40&p=9)
- S: But, if there be, or ever were,… (book=antony-and-cleopatra&ch=41&p=42)
- K: Finish, good lady; the bright day is done, / And we are for the dark. ([book=antony-and-cleopatra&ch=41&p=77](/read/?book=antony-and-cleopatra&ch=41&p=77))
- S: Peace, peace! / Dost thou not see… (book=antony-and-cleopatra&ch=41&p=123)
- S: If they had swallow’d poison, ’twould appear… (book=antony-and-cleopatra&ch=41&p=147)

**As You Like It**: 10 kept of 54

- S: As I remember, Adam, it was upon… (book=as-you-like-it&ch=0&p=2)
- S: This is it, Adam, that grieves me;… (book=as-you-like-it&ch=0&p=4)
- S: The courtesy of nations allows you my… (book=as-you-like-it&ch=0&p=17)
- S: The spirit of my father grows strong… (book=as-you-like-it&ch=0&p=24)
- S: I will no further offend you than… (book=as-you-like-it&ch=0&p=26)
- S: Dear Celia, I show more mirth than… (book=as-you-like-it&ch=1&p=3)
- S: Well, I will forget the condition of… (book=as-you-like-it&ch=1&p=5)
- K: The more pity, that fools may not speak wisely what wise men do foolishly. ([book=as-you-like-it&ch=1&p=31](/read/?book=as-you-like-it&ch=1&p=31))
- S: By my troth, thou sayest true; for… (book=as-you-like-it&ch=1&p=32)
- S: Sir, you have wrestled well and overthrown… (book=as-you-like-it&ch=1&p=109)
- S: A gallant curtle-axe upon my thigh, /… (book=as-you-like-it&ch=2&p=45)
- S: Now, my co-mates and brothers in exile,… (book=as-you-like-it&ch=3&p=2)
- S: But, poor old man, thou prunest a… (book=as-you-like-it&ch=5&p=14)
- S: Ay, now am I in Arden; the… (book=as-you-like-it&ch=6&p=8)
- K: I can suck melancholy out of a song, as a weasel sucks eggs. ([book=as-you-like-it&ch=7&p=6](/read/?book=as-you-like-it&ch=7&p=6))
- K: Live a little; comfort a little; cheer thyself a little. ([book=as-you-like-it&ch=8&p=3](/read/?book=as-you-like-it&ch=8&p=3))
- S: O worthy fool! One that hath been… (book=as-you-like-it&ch=9&p=11)
- K: Why, who cries out on pride, / That can therein tax any private party? / Doth it not flow as hugely as the sea, / Till that the weary very means do ebb? ([book=as-you-like-it&ch=9&p=18](/read/?book=as-you-like-it&ch=9&p=18))
- S: You touch’d my vein at first: the… (book=as-you-like-it&ch=9&p=26)
- S: True is it that we have seen… (book=as-you-like-it&ch=9&p=33)
- S: Then but forbear your food a little… (book=as-you-like-it&ch=9&p=34)
- K: Thou seest we are not all alone unhappy: / This wide and universal theatre / Presents more woeful pageants than the scene / Wherein we play in. ([book=as-you-like-it&ch=9&p=37](/read/?book=as-you-like-it&ch=9&p=37))
- K: All the world’s a stage, / And all the men and women merely players: / They have their exits and their entrances; / And one man in his time plays many parts, / His acts being seven ages. At first the infant, / Mewling and puking in the nurse’s arms. ([book=as-you-like-it&ch=9&p=38](/read/?book=as-you-like-it&ch=9&p=38))
- S: Not a whit, Touchstone: those that are… (book=as-you-like-it&ch=11&p=15)
- K: Sir, I am a true labourer: I earn that I eat, get that I wear, owe no man hate, envy no man’s happiness, glad of other men’s good, content with my harm, and the greatest of my pride is to see my ewes graze and my lambs suck. ([book=as-you-like-it&ch=11&p=25](/read/?book=as-you-like-it&ch=11&p=25))
- S: From the east to western Ind, /… (book=as-you-like-it&ch=11&p=29)
- S: Sweetest nut hath sourest rind, / Such… (book=as-you-like-it&ch=11&p=32)
- S: This is the very false gallop of… (book=as-you-like-it&ch=11&p=32)
- S: Therefore Heaven Nature charged / That one… (book=as-you-like-it&ch=11&p=40)
- S: I prithee, take the cork out of… (book=as-you-like-it&ch=11&p=59)
- S: It is as easy to count atomies… (book=as-you-like-it&ch=11&p=72)
- P: Do you not know I am a… (book=as-you-like-it&ch=11&p=81)
- S: You have a nimble wit: I think… (book=as-you-like-it&ch=11&p=99)
- K: I will chide no breather in the world but myself, against whom I know most faults. ([book=as-you-like-it&ch=11&p=100](/read/?book=as-you-like-it&ch=11&p=100))
- S: There were none principal; they were all… (book=as-you-like-it&ch=11&p=131)
- S: No: as a walled town is more… (book=as-you-like-it&ch=12&p=21)
- S: And his kissing is as full of… (book=as-you-like-it&ch=13&p=10)
- S: He hath bought a pair of cast… (book=as-you-like-it&ch=13&p=11)
- S: Thou tell’st me there is murder in… (book=as-you-like-it&ch=14&p=4)
- S: But, mistress, know yourself: down on your… (book=as-you-like-it&ch=14&p=10)
- S: Wherever sorrow is, relief would be: /… (book=as-you-like-it&ch=14&p=20)
- S: It is a pretty youth: not very… (book=as-you-like-it&ch=14&p=27)
- S: Farewell, Monsieur Traveller: look you lisp and… (book=as-you-like-it&ch=15&p=16)
- S: Come, woo me, woo me, for now… (book=as-you-like-it&ch=15&p=28)
- P: Very good orators, when they are out,… (book=as-you-like-it&ch=15&p=30)
- S: I might ask you for your commission;… (book=as-you-like-it&ch=15&p=61)
- S: Or else she could not have the… (book=as-you-like-it&ch=15&p=70)
- S: O coz, coz, coz, my pretty little… (book=as-you-like-it&ch=15&p=84)
- S: A freestone-colour’d hand; I verily did think… (book=as-you-like-it&ch=17&p=8)
- S: It was a lover and his lass,… (book=as-you-like-it&ch=20&p=11)
- K: Here comes a pair of very strange beasts, which in all tongues are called fools. ([book=as-you-like-it&ch=21&p=19](/read/?book=as-you-like-it&ch=21&p=19))
- S: O sir, we quarrel in print, by… (book=as-you-like-it&ch=21&p=36)
- S: Wedding is great Juno’s crown: / O… (book=as-you-like-it&ch=21&p=51)
- K: If it be true that good wine needs no bush, ’tis true that a good play needs no epilogue; yet to good wine they do use good bushes, and good plays prove the better by the help of good epilogues. ([book=as-you-like-it&ch=22&p=0](/read/?book=as-you-like-it&ch=22&p=0))

**Coriolanus**: 0 kept of 9

- S: Thanks. What’s the matter, you dissentious rogues,… (book=coriolanus&ch=0&p=55)
- S: I do beseech you, / Let me… (book=coriolanus&ch=11&p=39)
- S: I thank you for your voices: thank… (book=coriolanus&ch=12&p=78)
- S: But now ’tis odds beyond arithmetic; /… (book=coriolanus&ch=13&p=126)
- S: If it be honour in your wars… (book=coriolanus&ch=14&p=25)
- S: Anger’s my meat; I sup upon myself,… (book=coriolanus&ch=17&p=32)
- S: A name unmusical to the Volscians’ ears,… (book=coriolanus&ch=20&p=45)
- S: The noble sister of Publicola, / The… (book=coriolanus&ch=25&p=18)
- S: If you have writ your annals true,… (book=coriolanus&ch=28&p=41)

**Cymbeline**: 1 kept of 9

- S: Your hand; a covenant: we will have… (book=cymbeline&ch=3&p=52)
- S: The crickets sing, and man’s o’er-labour’d sense… (book=cymbeline&ch=7&p=7)
- S: Your lordship is the most patient man… (book=cymbeline&ch=8&p=2)
- S: Of princely fellows, shalt hereafter find /… (book=cymbeline&ch=14&p=19)
- S: Thou art all the comfort / The… (book=cymbeline&ch=14&p=44)
- S: By Jupiter, an angel! or, if not,… (book=cymbeline&ch=16&p=12)
- K: Triumphs for nothing and lamenting toys / Is jollity for apes and grief for boys. ([book=cymbeline&ch=19&p=78](/read/?book=cymbeline&ch=19&p=78))
- S: O’ the floor; / His arms thus… (book=cymbeline&ch=19&p=86)
- S: No, my lord; / I have got… (book=cymbeline&ch=26&p=127)

**Hamlet**: 12 kept of 40

- S: Sit down awhile; / And let us… (book=hamlet&ch=0&p=28)
- S: What art thou that usurp’st this time… (book=hamlet&ch=0&p=39)
- S: In what particular thought to work I… (book=hamlet&ch=0&p=49)
- S: Some say that ever ’gainst that season… (book=hamlet&ch=0&p=66)
- S: Though yet of Hamlet our dear brother’s… (book=hamlet&ch=1&p=2)
- S: Have we, as ’twere with a defeated… (book=hamlet&ch=1&p=3)
- S: He hath, my lord, wrung from me… (book=hamlet&ch=1&p=10)
- S: Good Hamlet, cast thy nighted colour off,… (book=hamlet&ch=1&p=15)
- K: But break, my heart; for I must hold my tongue. ([book=hamlet&ch=1&p=28](/read/?book=hamlet&ch=1&p=28))
- S: For Hamlet and the trifling of his… (book=hamlet&ch=2&p=4)
- S: Why, what should be the fear? /… (book=hamlet&ch=3&p=22)
- S: My hour is almost come, / When… (book=hamlet&ch=4&p=5)
- S: Make thy two eyes, like stars, start… (book=hamlet&ch=4&p=12)
- K: Murder most foul, as in the best it is; / But this most foul, strange and unnatural. ([book=hamlet&ch=4&p=16](/read/?book=hamlet&ch=4&p=16))
- S: Thus was I, sleeping, by a brother’s… (book=hamlet&ch=4&p=23)
- S: This is the very ecstasy of love,… (book=hamlet&ch=5&p=40)
- S: That he is mad, ’tis true: ’tis… (book=hamlet&ch=6&p=28)
- S: You cannot, sir, take from me any… (book=hamlet&ch=6&p=72)
- K: Why, then, ’tis none to you; for there is nothing either good or bad, but thinking makes it so: to me it is a prison. ([book=hamlet&ch=6&p=95](/read/?book=hamlet&ch=6&p=95))
- K: O God, I could be bounded in a nut-shell and count myself a king of infinite space, were it not that I have bad dreams. ([book=hamlet&ch=6&p=97](/read/?book=hamlet&ch=6&p=97))
- K: Which dreams indeed are ambition, for the very substance of the ambitious is merely the shadow of a dream. ([book=hamlet&ch=6&p=98](/read/?book=hamlet&ch=6&p=98))
- S: Beggar that I am, I am even… (book=hamlet&ch=6&p=105)
- K: What a piece of work is a man! how noble in reason! how infinite in faculty! in form and moving how express and admirable! in action how like an angel! in apprehension how like a god! the beauty of the world! the paragon of animals! ([book=hamlet&ch=6&p=115](/read/?book=hamlet&ch=6&p=115))
- K: I am but mad north-north-west: when the wind is southerly I know a hawk from a handsaw. ([book=hamlet&ch=6&p=137](/read/?book=hamlet&ch=6&p=137))
- K: Good my lord, will you see the players well bestowed? Do you hear, let them be well used; for they are the abstract and brief chronicles of the time: after your death you were better have a bad epitaph than their ill report while you live. ([book=hamlet&ch=6&p=179](/read/?book=hamlet&ch=6&p=179))
- K: God’s bodykins, man, much better: use every man after his desert, and who should ’scape whipping? ([book=hamlet&ch=6&p=181](/read/?book=hamlet&ch=6&p=181))
- S: That he should weep for her? What… (book=hamlet&ch=6&p=190)
- K: The undiscover’d country from whose bourn / No traveller returns, puzzles the will / And makes us rather bear those ills we have / Than fly to others that we know not of? ([book=hamlet&ch=7&p=23](/read/?book=hamlet&ch=7&p=23))
- S: Thus conscience does make cowards of us… (book=hamlet&ch=7&p=23)
- K: My honour’d lord, you know right well you did; / And, with them, words of so sweet breath composed / As made the things more rich: their perfume lost, / Take these again; for to the noble mind / Rich gifts wax poor when givers prove unkind. ([book=hamlet&ch=7&p=28](/read/?book=hamlet&ch=7&p=28))
- K: Now, what my love is, proof hath made you know; / And as my love is sized, my fear is so: / Where love is great, the littlest doubts are fear; / Where little fears grow great, great love grows there. ([book=hamlet&ch=8&p=71](/read/?book=hamlet&ch=8&p=71))
- S: He poisons him i’ the garden for’s… (book=hamlet&ch=8&p=100)
- S: Now might I do it pat, now… (book=hamlet&ch=9&p=16)
- S: Be thou assured, if words be made… (book=hamlet&ch=10&p=64)
- S: In heaven; send hither to see: if… (book=hamlet&ch=13&p=20)
- S: No more be done: / We should… (book=hamlet&ch=18&p=97)
- S: Lay her i’ the earth: / And… (book=hamlet&ch=18&p=98)
- S: I loved Ophelia: forty thousand brothers /… (book=hamlet&ch=18&p=111)
- S: This quarry cries on havoc. O proud… (book=hamlet&ch=19&p=152)
- S: The sight is dismal; / And our… (book=hamlet&ch=19&p=153)

**Henry IV, Part I**: 4 kept of 35

- S: So shaken as we are, so wan… (book=henry-iv-part-i&ch=0&p=2)
- S: Whose arms were moulded in their mothers’… (book=henry-iv-part-i&ch=0&p=4)
- S: Thou art so fat-witted, with drinking of… (book=henry-iv-part-i&ch=1&p=3)
- S: Thou hast the most unsavoury similes and… (book=henry-iv-part-i&ch=1&p=29)
- S: O, thou hast damnable iteration and art… (book=henry-iv-part-i&ch=1&p=31)
- S: Before I knew thee, Hal, I knew… (book=henry-iv-part-i&ch=1&p=31)
- K: Sir John stands to his word, the devil shall have his bargain; for he was never yet a breaker of proverbs: he will give the devil his due. ([book=henry-iv-part-i&ch=1&p=40](/read/?book=henry-iv-part-i&ch=1&p=40))
- S: There’s neither honesty, manhood, nor good fellowship… (book=henry-iv-part-i&ch=1&p=48)
- S: He gave his nose and took’t away… (book=henry-iv-part-i&ch=2&p=8)
- S: And that it was great pity, so… (book=henry-iv-part-i&ch=2&p=10)
- S: If the rascal hath not given me… (book=henry-iv-part-i&ch=4&p=10)
- S: Away, good Ned. Falstaff sweats to death,… (book=henry-iv-part-i&ch=4&p=52)
- S: Why, my lord of York commends the… (book=henry-iv-part-i&ch=5&p=4)
- S: Away, / Away, you trifler! Love! I… (book=henry-iv-part-i&ch=5&p=28)
- S: You are straight enough in the shoulders,… (book=henry-iv-part-i&ch=6&p=65)
- G (book=henry-iv-part-i&ch=6&p=79)
- S: Thou knowest my old ward; here I… (book=henry-iv-part-i&ch=6&p=85)
- S: Ah, no more of that, Hal, an… (book=henry-iv-part-i&ch=6&p=119)
- S: What doth gravity out of his bed… (book=henry-iv-part-i&ch=6&p=127)
- S: My own knee! when I was about… (book=henry-iv-part-i&ch=6&p=144)
- S: Give me a cup of sack to… (book=henry-iv-part-i&ch=6&p=163)
- S: Why dost thou converse with that trunk… (book=henry-iv-part-i&ch=6&p=186)
- S: No, my good lord; banish Peto, banish… (book=henry-iv-part-i&ch=6&p=193)
- S: Diseased nature oftentimes breaks forth / In… (book=henry-iv-part-i&ch=7&p=11)
- S: What, will you make a younker of… (book=henry-iv-part-i&ch=9&p=25)
- S: Sick now! droop now! this sickness doth… (book=henry-iv-part-i&ch=10&p=15)
- S: He shall be welcome too. Where is… (book=henry-iv-part-i&ch=10&p=30)
- P: Come, let us take a muster speedily:… (book=henry-iv-part-i&ch=10&p=40)
- S: Tut, tut; good enough to toss; food… (book=henry-iv-part-i&ch=11&p=20)
- K: O gentlemen, the time of life is short! / To spend that shortness basely were too long, / If life did ride upon a dial’s point, / Still ending at the arrival of an hour. ([book=henry-iv-part-i&ch=15&p=25](/read/?book=henry-iv-part-i&ch=15&p=25))
- K: An if we live, we live to tread on kings; / If die, brave death, when princes die with us! ([book=henry-iv-part-i&ch=15&p=25](/read/?book=henry-iv-part-i&ch=15&p=25))
- K: Now, for our consciences, the arms are fair, / When the intent of bearing them is just. ([book=henry-iv-part-i&ch=15&p=25](/read/?book=henry-iv-part-i&ch=15&p=25))
- S: I am the Prince of Wales; and… (book=henry-iv-part-i&ch=17&p=24)
- S: When that this body did contain a… (book=henry-iv-part-i&ch=17&p=32)
- S: Come, brother John; full bravely hast thou… (book=henry-iv-part-i&ch=17&p=40)

**Henry IV, Part II**: 5 kept of 21

- S: Let heaven kiss earth! now let not… (book=henry-iv-part-ii&ch=1&p=42)
- S: Your lordship, though not clean past your… (book=henry-iv-part-ii&ch=2&p=33)
- K: But since all is well, keep it so: wake not a sleeping wolf. ([book=henry-iv-part-ii&ch=2&p=56](/read/?book=henry-iv-part-ii&ch=2&p=56))
- S: You that are old consider not the… (book=henry-iv-part-ii&ch=2&p=64)
- S: For my voice, I have lost it… (book=henry-iv-part-ii&ch=2&p=66)
- K: There is not a dangerous action can peep out his head but I am thrust upon it: well, I cannot last ever: but it was alway yet the trick of our English nation, if they have a good thing, to make it too common. ([book=henry-iv-part-ii&ch=2&p=72](/read/?book=henry-iv-part-ii&ch=2&p=72))
- S: If I do, fillip me with a… (book=henry-iv-part-ii&ch=2&p=76)
- S: It was, my lord; who lined himself… (book=henry-iv-part-ii&ch=3&p=9)
- S: He hath eaten me out of house… (book=henry-iv-part-ii&ch=4&p=33)
- S: Belike then my appetite was not princely… (book=henry-iv-part-ii&ch=5&p=6)
- K: Canst thou, O partial sleep, give thy repose / To the wet sea-boy in an hour so rude, / And in the calmest and most stillest night, / With all appliances and means to boot, / Deny it to a king? Then happy low, lie down! / Uneasy lies the head that wears a crown. ([book=henry-iv-part-ii&ch=8&p=4](/read/?book=henry-iv-part-ii&ch=8&p=4))
- S: Certain, ’tis certain; very sure, very sure:… (book=henry-iv-part-ii&ch=9&p=14)
- S: Accommodated; that is, when a man is,… (book=henry-iv-part-ii&ch=9&p=29)
- K: By my troth, I care not; a man can die but once: we owe God a death: I’ll ne’er bear a base mind: an’t be my destiny, so; an’t be not, so: no man is too good to serve’s prince; and let it go which way it will, he that dies this year is quit for the next. ([book=henry-iv-part-ii&ch=9&p=109](/read/?book=henry-iv-part-ii&ch=9&p=109))
- S: Our battle is more full of names… (book=henry-iv-part-ii&ch=10&p=33)
- S: If not, we ready are to try… (book=henry-iv-part-ii&ch=11&p=7)
- K: Thy wish was father, Harry, to that thought: / I stay too long by thee, I weary thee. ([book=henry-iv-part-ii&ch=14&p=41](/read/?book=henry-iv-part-ii&ch=14&p=41))
- S: Now, neighbour confines, purge you of your… (book=henry-iv-part-ii&ch=14&p=43)
- S: Some pigeons, Davy, a couple of short-legged… (book=henry-iv-part-ii&ch=15&p=13)
- F: Not the ill wind which blows no… (book=henry-iv-part-ii&ch=17&p=43)
- S: A foutre for the world and worldlings… (book=henry-iv-part-ii&ch=17&p=47)

**Henry V**: 12 kept of 32

- K: The strawberry grows underneath the nettle / And wholesome berries thrive and ripen best / Neighbour’d by fruit of baser quality: / And so the prince obscured his contemplation / Under the veil of wildness; which, no doubt, / Grew like the summer grass, fastest by night, / Unseen, yet crescive in his faculty. ([book=henry-v&ch=1&p=17](/read/?book=henry-v&ch=1&p=17))
- K: It must be so; for miracles are ceased; / And therefore we must needs admit the means / How things are perfected. ([book=henry-v&ch=1&p=18](/read/?book=henry-v&ch=1&p=18))
- K: While that the armed hand doth fight abroad, / The advised head defends itself at home; / For government, though high and low and lower, / Put into parts, doth keep in one consent, / Congreeing in a full and natural close, / Like music. ([book=henry-v&ch=2&p=32](/read/?book=henry-v&ch=2&p=32))
- S: O’er France and all her almost kingly… (book=henry-v&ch=2&p=38)
- S: We are glad the Dauphin is so… (book=henry-v&ch=2&p=47)
- K: We never valued this poor seat of England; / And therefore, living hence, did give ourself / To barbarous licence; as ’tis ever common / That men are merriest when they are from home. ([book=henry-v&ch=2&p=48](/read/?book=henry-v&ch=2&p=48))
- S: The mercy that was quick in us… (book=henry-v&ch=5&p=27)
- S: Bardolph, be blithe: Nym, rouse thy vaunting… (book=henry-v&ch=6&p=3)
- K: Well, ’tis not so, my lord high constable; / But though we think it so, it is no matter: / In cases of defence ’tis best to weigh / The enemy more mighty than he seems: / So the proportions of defence are fill’d; / Which of a weak and niggardly projection / Doth, like a miser, spoil his coat with scanting / A little cloth. ([book=henry-v&ch=7&p=8](/read/?book=henry-v&ch=7&p=8))
- S: Fathers that, like so many Alexanders, /… (book=henry-v&ch=9&p=4)
- D: Néanmoins, je réciterai une autre fois ma… (book=henry-v&ch=12&p=34)
- K: We would have all such offenders so cut off: and we give express charge, that in our marches through the country, there be nothing compelled from the villages, nothing taken but paid for, none of the French upbraided or abused in disdainful language; for when lenity and cruelty play for a kingdom, the gentler gamester is the soonest winner. ([book=henry-v&ch=14&p=37](/read/?book=henry-v&ch=14&p=37))
- S: Who when they were in health, I… (book=henry-v&ch=14&p=49)
- S: When I bestride him, I soar, I… (book=henry-v&ch=15&p=8)
- K: You may as well say, that’s a valiant flea that dare eat his breakfast on the lip of a lion. ([book=henry-v&ch=15&p=73](/read/?book=henry-v&ch=15&p=73))
- S: Now entertain conjecture of a time /… (book=henry-v&ch=16&p=1)
- S: The king’s a bawcock, and a heart… (book=henry-v&ch=17&p=22)
- K: I am afeard there are few die well that die in a battle; for how can they charitably dispose of anything, when blood is their argument? ([book=henry-v&ch=17&p=64](/read/?book=henry-v&ch=17&p=64))
- S: That’s a perilous shot out of an… (book=henry-v&ch=17&p=75)
- K: We must bear all. O hard condition, / Twin-born with greatness, subject to the breath / Of every fool, whose sense no more can feel / But his own wringing! What infinite heart’s-ease / Must kings neglect, that private men enjoy! / And what have kings, that privates have not too, / Save ceremony, save general ceremony? ([book=henry-v&ch=17&p=90](/read/?book=henry-v&ch=17&p=90))
- K: What kind of god art thou, that suffer’st more / Of mortal griefs than do thy worshippers? ([book=henry-v&ch=17&p=91](/read/?book=henry-v&ch=17&p=91))
- K: O ceremony, show me but thy worth! / What is thy soul of adoration? / Art thou aught else but place, degree and form, / Creating awe and fear in other men? ([book=henry-v&ch=17&p=91](/read/?book=henry-v&ch=17&p=91))
- S: Sleeps in Elysium; next day after dawn,… (book=henry-v&ch=17&p=94)
- S: O God of battles! steel my soldiers’… (book=henry-v&ch=17&p=99)
- S: No, faith, my coz, wish not a… (book=henry-v&ch=19&p=13)
- K: The man that once did sell the lion’s skin / While the beast lived, was killed with hunting him. ([book=henry-v&ch=19&p=28](/read/?book=henry-v&ch=19&p=28))
- S: There is a river in Macedon; and… (book=henry-v&ch=23&p=8)
- S: Why that the naked, poor and mangled… (book=henry-v&ch=27&p=8)
- S: The darnel, hemlock and rank fumitory /… (book=henry-v&ch=27&p=9)
- S: Fair Katharine, and most fair, / Will… (book=henry-v&ch=27&p=19)
- S: It is not a fashion for the… (book=henry-v&ch=27&p=65)
- S: God, the best maker of all marriages,… (book=henry-v&ch=27&p=95)

**Henry VI, Part I**: 4 kept of 11

- S: Hung be the heavens with black, yield… (book=henry-vi-part-i&ch=0&p=2)
- S: Stay, stay thy hands! thou art an… (book=henry-vi-part-i&ch=1&p=29)
- S: My thoughts are whirled like a potter’s… (book=henry-vi-part-i&ch=4&p=8)
- K: No, truly; it is more than manners will: / And I have heard it said, unbidden guests / Are often welcomest when they are gone. ([book=henry-vi-part-i&ch=7&p=13](/read/?book=henry-vi-part-i&ch=7&p=13))
- K: Faith, I have been a truant in the law, / And never yet could frame my will to it; / And therefore frame the law unto my will. ([book=henry-vi-part-i&ch=9&p=5](/read/?book=henry-vi-part-i&ch=9&p=5))
- K: Or who should study to prefer a peace, / If holy churchmen take delight in broils? ([book=henry-vi-part-i&ch=11&p=35](/read/?book=henry-vi-part-i&ch=11&p=35))
- S: Well, Duke of Gloucester, I will yield… (book=henry-vi-part-i&ch=11&p=43)
- S: But, ere we go, regard this dying… (book=henry-vi-part-i&ch=12&p=35)
- S: York lies; he might have sent and… (book=henry-vi-part-i&ch=18&p=10)
- K: Ay, beauty’s princely majesty is such, / Confounds the tongue and makes the senses rough. ([book=henry-vi-part-i&ch=24&p=19](/read/?book=henry-vi-part-i&ch=24&p=19))
- P: She’s beautiful and therefore to be woo’d;… (book=henry-vi-part-i&ch=24&p=23)

**Henry VI, Part II**: 6 kept of 15

- S: Suffolk, arise. Welcome, Queen Margaret: / I… (book=henry-vi-part-ii&ch=0&p=4)
- S: If so, gaze on, and grovel on… (book=henry-vi-part-ii&ch=1&p=3)
- S: My Lord of Suffolk, say, is this… (book=henry-vi-part-ii&ch=2&p=19)
- S: Was’t I! yea, I it was, proud… (book=henry-vi-part-ii&ch=2&p=47)
- K: How irksome is this music to my heart! / When such strings jar, what hope of harmony? ([book=henry-vi-part-ii&ch=4&p=30](/read/?book=henry-vi-part-ii&ch=4&p=30))
- S: Stay, Humphrey Duke of Gloucester: ere thou… (book=henry-vi-part-ii&ch=6&p=6)
- K: The fox barks not when he would steal the lamb. ([book=henry-vi-part-ii&ch=8&p=8](/read/?book=henry-vi-part-ii&ch=8&p=8))
- S: The commons, like an angry hive of… (book=henry-vi-part-ii&ch=9&p=40)
- K: Ah, what a sign it is of evil life, / Where death’s approach is seen so terrible! ([book=henry-vi-part-ii&ch=10&p=4](/read/?book=henry-vi-part-ii&ch=10&p=4))
- S: The gaudy, blabbing and remorseful day /… (book=henry-vi-part-ii&ch=11&p=2)
- K: True nobility is exempt from fear: / More can I bear than you dare execute. ([book=henry-vi-part-ii&ch=11&p=39](/read/?book=henry-vi-part-ii&ch=11&p=39))
- S: Well, I say it was never merry… (book=henry-vi-part-ii&ch=12&p=5)
- K: The first thing we do, let’s kill all the lawyers. ([book=henry-vi-part-ii&ch=12&p=42](/read/?book=henry-vi-part-ii&ch=12&p=42))
- S: Sir, he made a chimney in my… (book=henry-vi-part-ii&ch=12&p=79)
- K: It is great sin to swear unto a sin, / But greater sin to keep a sinful oath. ([book=henry-vi-part-ii&ch=21&p=65](/read/?book=henry-vi-part-ii&ch=21&p=65))

**Henry VI, Part III**: 4 kept of 13

- S: Farewell, faint-hearted and degenerate king, / In… (book=henry-vi-part-iii&ch=0&p=90)
- S: Therefore, to arms! And, father, do but… (book=henry-vi-part-iii&ch=1&p=20)
- S: Come, bloody Clifford, rough Northumberland, / I… (book=henry-vi-part-iii&ch=3&p=6)
- P: Women are soft, mild, pitiful and flexible;… (book=henry-vi-part-iii&ch=3&p=28)
- S: To weep is to make less the… (book=henry-vi-part-iii&ch=4&p=17)
- K: But, Clifford, tell me, didst thou never hear / That things ill-got had ever bad success? / And happy always was it for that son / Whose father for his hoarding went to hell? ([book=henry-vi-part-iii&ch=5&p=8](/read/?book=henry-vi-part-iii&ch=5&p=8))
- S: Sound trumpets! let our bloody colours wave!… (book=henry-vi-part-iii&ch=5&p=54)
- S: This battle fares like to the morning’s… (book=henry-vi-part-iii&ch=8&p=2)
- K: Let me embrace thee, sour adversity, / For wise men say it is the wisest course. ([book=henry-vi-part-iii&ch=10&p=9](/read/?book=henry-vi-part-iii&ch=10&p=9))
- S: And that is more than I will… (book=henry-vi-part-iii&ch=11&p=65)
- S: Well I will arm me, being thus… (book=henry-vi-part-iii&ch=13&p=43)
- K: Lo, now my glory smear’d in dust and blood! / My parks, my walks, my manors that I had, / Even now forsake me, and of all my lands / Is nothing left me but my body’s length. / Why, what is pomp, rule, reign, but earth and dust? / And, live we how we can, yet die we must. ([book=henry-vi-part-iii&ch=22&p=5](/read/?book=henry-vi-part-iii&ch=22&p=5))
- K: Why, courage then! what cannot be avoided / ’Twere childish weakness to lament or fear. ([book=henry-vi-part-iii&ch=24&p=5](/read/?book=henry-vi-part-iii&ch=24&p=5))

**Henry VIII**: 2 kept of 9

- S: The devil speed him! no man’s pie… (book=henry-viii&ch=1&p=16)
- K: Stay, my lord, / And let your reason with your choler question / What ’tis you go about: to climb steep hills / Requires slow pace at first: anger is like / A full-hot horse, who being allow’d his way, / Self-mettle tires him. Not a man in England / Can advise me like you: be to yourself / As you would to your friend. ([book=henry-viii&ch=1&p=40](/read/?book=henry-viii&ch=1&p=40))
- S: O, father abbot, / An old man,… (book=henry-viii&ch=12&p=8)
- P: So may he rest; his faults lie… (book=henry-viii&ch=12&p=10)
- S: After my death I wish no other… (book=henry-viii&ch=12&p=17)
- K: My Lord of Winchester, you are a little, / By your good favour, too sharp; men so noble, / However faulty, yet should find respect / For what they have been: ’tis a cruelty / To load a falling man. ([book=henry-viii&ch=15&p=23](/read/?book=henry-viii&ch=15&p=23))
- S: You were ever good at sudden commendations,… (book=henry-viii&ch=15&p=51)
- S: The merry songs of peace to all… (book=henry-viii&ch=17&p=12)
- S: Would I had known no more! but… (book=henry-viii&ch=17&p=15)

**Julius Caesar**: 4 kept of 11

- S: Into what dangers would you lead me,… (book=julius-caesar&ch=1&p=32)
- S: Nay, an I tell you that, I’ll… (book=julius-caesar&ch=1&p=90)
- K: Indeed, it is a strange-disposed time: / But men may construe things after their fashion, / Clean from the purpose of the things themselves. ([book=julius-caesar&ch=2&p=7](/read/?book=julius-caesar&ch=2&p=7))
- K: So can I: / So every bondman in his own hand bears / The power to cancel his captivity. ([book=julius-caesar&ch=2&p=27](/read/?book=julius-caesar&ch=2&p=27))
- S: Know, Caesar doth not wrong, nor without… (book=julius-caesar&ch=7&p=28)
- K: Fates, we will know your pleasures: / That we shall die, we know; ’tis but the time / And drawing days out, that men stand upon. ([book=julius-caesar&ch=7&p=55](/read/?book=julius-caesar&ch=7&p=55))
- K: Why, he that cuts off twenty years of life / Cuts off so many years of fearing death. ([book=julius-caesar&ch=7&p=56](/read/?book=julius-caesar&ch=7&p=56))
- S: So oft as that shall be, /… (book=julius-caesar&ch=7&p=60)
- S: As fire drives out fire, so pity… (book=julius-caesar&ch=7&p=77)
- S: As Caesar loved me, I weep for… (book=julius-caesar&ch=8&p=8)
- S: Why, farewell, Portia. We must die, Messala:… (book=julius-caesar&ch=12&p=99)

**King John**: 3 kept of 14

- S: Whether hadst thou rather be a Faulconbridge… (book=king-john&ch=0&p=41)
- S: And not alone in habit and device,… (book=king-john&ch=0&p=57)
- S: I would that I were low laid… (book=king-john&ch=1&p=45)
- S: Here’s a stay / That shakes the… (book=king-john&ch=1&p=118)
- S: War! war! no peace! peace is to… (book=king-john&ch=2&p=24)
- S: Thou wear a lion’s hide! doff it… (book=king-john&ch=2&p=25)
- S: So makest thou faith an enemy to… (book=king-john&ch=2&p=68)
- S: And put my eyeballs in thy vaulty… (book=king-john&ch=5&p=12)
- K: No, no; when Fortune means to men most good, / She looks upon them with a threatening eye. ([book=king-john&ch=5&p=32](/read/?book=king-john&ch=5&p=32))
- K: A sceptre snatch’d with an unruly hand / Must be as boisterously maintain’d as gain’d; / And he that stands upon a slippery place / Makes nice of no vile hold to stay him up: / That John may stand, then Arthur needs must fall; / So be it, for it cannot be but so. ([book=king-john&ch=5&p=35](/read/?book=king-john&ch=5&p=35))
- K: They burn in indignation. I repent: / There is no sure foundation set on blood, / No certain life achieved by others’ death. ([book=king-john&ch=7&p=23](/read/?book=king-john&ch=7&p=23))
- S: Your breath first kindled the dead coal… (book=king-john&ch=10&p=12)
- S: Have I not hideous death within my… (book=king-john&ch=12&p=13)
- S: Which, in their throng and press to… (book=king-john&ch=15&p=8)

**King Lear**: 10 kept of 31

- S: That we our largest bounty may extend… (book=king-lear&ch=0&p=21)
- S: Unhappy that I am, I cannot heave… (book=king-lear&ch=0&p=32)
- S: How, how, Cordelia! mend your speech a… (book=king-lear&ch=0&p=33)
- S: Come not between the dragon and his… (book=king-lear&ch=0&p=42)
- S: Do: / Kill thy physician, and the… (book=king-lear&ch=0&p=56)
- S: Truth’s a dog must to kennel; he… (book=king-lear&ch=3&p=61)
- S: For, you trow, nuncle, / The hedge-sparrow… (book=king-lear&ch=3&p=94)
- K: How far your eyes may pierce I can not tell: / Striving to better, oft we mar what’s well. ([book=king-lear&ch=3&p=134](/read/?book=king-lear&ch=3&p=134))
- S: Sir, ’tis my occupation to be plain:… (book=king-lear&ch=6&p=47)
- K: That sir which serves and seeks for gain, / And follows but for form, / Will pack when it begins to rain, / And leave thee in the storm, / But I will tarry; the fool will stay, / And let the wise man fly: / The knave turns fool that runs away; / The fool no knave, perdy. ([book=king-lear&ch=8&p=32](/read/?book=king-lear&ch=8&p=32))
- S: O, sir, you are old. / Nature… (book=king-lear&ch=8&p=56)
- S: Crack nature’s moulds, an germens spill at… (book=king-lear&ch=10&p=2)
- S: That art incestuous: caitiff, to pieces shake,… (book=king-lear&ch=10&p=14)
- K: The art of our necessities is strange, / That can make vile things precious. Come, your hovel. ([book=king-lear&ch=10&p=16](/read/?book=king-lear&ch=10&p=16))
- S: Child Rowland to the dark tower came,… (book=king-lear&ch=12&p=74)
- S: Cry you mercy, I took you for… (book=king-lear&ch=14&p=22)
- S: I have no way, and therefore want… (book=king-lear&ch=16&p=7)
- K: As flies to wanton boys, are we to the gods. / They kill us for their sport. ([book=king-lear&ch=16&p=15](/read/?book=king-lear&ch=16&p=15))
- S: You are not worth the dust which… (book=king-lear&ch=17&p=13)
- K: Wisdom and goodness to the vile seem vile: / Filths savour but themselves. What have you done? ([book=king-lear&ch=17&p=15](/read/?book=king-lear&ch=17&p=15))
- S: It is the stars, / The stars… (book=king-lear&ch=18&p=12)
- K: There thou mightst behold the great image of authority: a dog’s obeyed in office. ([book=king-lear&ch=21&p=59](/read/?book=king-lear&ch=21&p=59))
- S: When we are born, we cry that… (book=king-lear&ch=21&p=65)
- S: You do me wrong to take me… (book=king-lear&ch=22&p=21)
- K: Pray, do not mock me: / I am a very foolish fond old man, / Fourscore and upward, not an hour more nor less; / And, to deal plainly, / I fear I am not in my perfect mind. ([book=king-lear&ch=22&p=28](/read/?book=king-lear&ch=22&p=28))
- K: What, in ill thoughts again? Men must endure / Their going hence, even as their coming hither; / Ripeness is all: come on. ([book=king-lear&ch=24&p=8](/read/?book=king-lear&ch=24&p=8))
- K: We are not the first / Who, with best meaning, have incurr’d the worst. ([book=king-lear&ch=25&p=3](/read/?book=king-lear&ch=25&p=3))
- K: The gods are just, and of our pleasant vices / Make instruments to plague us: / The dark and vicious place where thee he got / Cost him his eyes. ([book=king-lear&ch=25&p=65](/read/?book=king-lear&ch=25&p=65))
- S: Thou hast spoken right, ’tis true; /… (book=king-lear&ch=25&p=66)
- S: I know when one is dead, and… (book=king-lear&ch=25&p=106)
- S: I have a journey, sir, shortly to… (book=king-lear&ch=25&p=140)

**Love’s Labour’s Lost**: 15 kept of 53

- K: Let fame, that all hunt after in their lives, / Live register’d upon our brazen tombs / And then grace us in the disgrace of death; / When, spite of cormorant devouring Time, / The endeavour of this present breath may buy / That honour which shall bate his scythe’s keen edge / And make us heirs of all eternity. ([book=loves-labours-lost&ch=0&p=2](/read/?book=loves-labours-lost&ch=0&p=2))
- S: Our court shall be a little Academe,… (book=loves-labours-lost&ch=0&p=3)
- K: I am resolved; ’tis but a three years’ fast: / The mind shall banquet, though the body pine: / Fat paunches have lean pates, and dainty bits / Make rich the ribs, but bankrupt quite the wits. ([book=loves-labours-lost&ch=0&p=4](/read/?book=loves-labours-lost&ch=0&p=4))
- K: So study evermore is overshot: / While it doth study to have what it would / It doth forget to do the thing it should, / And when it hath the thing it hunteth most, / ’Tis won as towns with fire, so won, so lost. ([book=loves-labours-lost&ch=0&p=41](/read/?book=loves-labours-lost&ch=0&p=41))
- S: A high hope for a low heaven:… (book=loves-labours-lost&ch=0&p=58)
- S: The world was very guilty of such… (book=loves-labours-lost&ch=1&p=61)
- K: Love is a familiar; Love is a devil: there is no evil angel but Love. ([book=loves-labours-lost&ch=1&p=94](/read/?book=loves-labours-lost&ch=1&p=94))
- S: Adieu, valour! rust rapier! be still, drum!… (book=loves-labours-lost&ch=1&p=95)
- S: Assist me, some extemporal god of rhyme,… (book=loves-labours-lost&ch=1&p=95)
- K: Good Lord Boyet, my beauty, though but mean, / Needs not the painted flourish of your praise: / Beauty is bought by judgement of the eye, / Not utter’d by base sale of chapmen’s tongues: / I am less proud to hear you tell my worth / Than you much willing to be counted wise / In spending your wit in the praise of mine. ([book=loves-labours-lost&ch=2&p=3](/read/?book=loves-labours-lost&ch=2&p=3))
- S: No woman may approach his silent court:… (book=loves-labours-lost&ch=2&p=4)
- K: Your wit’s too hot, it speeds too fast, ’twill tire. ([book=loves-labours-lost&ch=2&p=41](/read/?book=loves-labours-lost&ch=2&p=41))
- S: The boy hath sold him a bargain,… (book=loves-labours-lost&ch=3&p=49)
- S: And I, forsooth, in love! I, that… (book=loves-labours-lost&ch=3&p=82)
- S: What, I! I love! I sue! I… (book=loves-labours-lost&ch=3&p=83)
- K: And out of question so it is sometimes, / Glory grows guilty of detested crimes, / When, for fame’s sake, for praise, an outward part, / We bend to that the working of the heart; / As I for praise alone now seek to spill / The poor deer’s blood, that my heart means no ill. ([book=loves-labours-lost&ch=4&p=13](/read/?book=loves-labours-lost&ch=4&p=13))
- S: Twice-sod simplicity, bis coctus! / O thou… (book=loves-labours-lost&ch=5&p=9)
- S: For as it would ill become me… (book=loves-labours-lost&ch=5&p=11)
- S: This is a gift that I have,… (book=loves-labours-lost&ch=5&p=25)
- S: Here are only numbers ratified; but, for… (book=loves-labours-lost&ch=5&p=39)
- S: By heaven, I do love: and it… (book=loves-labours-lost&ch=6&p=3)
- K: Vows are but breath, and breath a vapour is: / Then thou, fair sun, which on my earth dost shine, / Exhalest this vapour-vow; in thee it is: / If broken then, it is no fault of mine: / If by me broke, what fool is not so wise / To lose an oath to win a paradise? ([book=loves-labours-lost&ch=6&p=21](/read/?book=loves-labours-lost&ch=6&p=21))
- S: Like a demigod here sit I in… (book=loves-labours-lost&ch=6&p=24)
- S: O, would the king, Biron, and Longaville,… (book=loves-labours-lost&ch=6&p=46)
- S: To see a king transformed to a… (book=loves-labours-lost&ch=6&p=52)
- S: As true we are as flesh and… (book=loves-labours-lost&ch=6&p=80)
- S: What peremptory eagle-sighted eye / Dares look… (book=loves-labours-lost&ch=6&p=82)
- S: Of all complexions the cull’d sovereignty /… (book=loves-labours-lost&ch=6&p=84)
- S: To things of sale a seller’s praise… (book=loves-labours-lost&ch=6&p=85)
- S: O paradox! Black is the badge of… (book=loves-labours-lost&ch=6&p=88)
- S: O, some authority how to proceed; /… (book=loves-labours-lost&ch=6&p=106)
- K: From women’s eyes this doctrine I derive; / They are the ground, the books, the academes / From whence doth spring the true Promethean fire. ([book=loves-labours-lost&ch=6&p=109](/read/?book=loves-labours-lost&ch=6&p=109))
- S: Why, universal plodding poisons up / The… (book=loves-labours-lost&ch=6&p=109)
- K: And when Love speaks, the voice of all the gods / Makes heaven drowsy with the harmony. ([book=loves-labours-lost&ch=6&p=113](/read/?book=loves-labours-lost&ch=6&p=113))
- K: Never durst poet touch a pen to write / Until his ink were temper’d with Love’s sighs; / O, then his lines would ravish savage ears / And plant in tyrants mild humility. ([book=loves-labours-lost&ch=6&p=113](/read/?book=loves-labours-lost&ch=6&p=113))
- K: For wisdom’s sake, a word that all men love, / Or for love’s sake, a word that loves all men, / Or for men’s sake, the authors of these women, / Or women’s sake, by whom we men are men, / Let us once lose our oaths to find ourselves, / Or else we lose ourselves to keep our oaths. ([book=loves-labours-lost&ch=6&p=114](/read/?book=loves-labours-lost&ch=6&p=114))
- K: It is religion to be thus forsworn, / For charity itself fulfils the law, / And who can sever love from charity? ([book=loves-labours-lost&ch=6&p=114](/read/?book=loves-labours-lost&ch=6&p=114))
- S: I praise God for you, sir: your… (book=loves-labours-lost&ch=7&p=3)
- S: I abhor such fanatical phantasimes, such insociable… (book=loves-labours-lost&ch=7&p=6)
- S: An I had but one penny in… (book=loves-labours-lost&ch=7&p=34)
- S: Sir, it is the king’s most sweet… (book=loves-labours-lost&ch=7&p=40)
- S: He made her melancholy, sad, and heavy;… (book=loves-labours-lost&ch=8&p=8)
- S: This and these pearls to me sent… (book=loves-labours-lost&ch=8&p=30)
- S: Arm, wenches, arm! encounters mounted are /… (book=loves-labours-lost&ch=8&p=42)
- S: They say, that they have measured many… (book=loves-labours-lost&ch=8&p=79)
- S: The tongues of mocking wenches are as… (book=loves-labours-lost&ch=8&p=135)
- S: Fair ladies mask’d are roses in their… (book=loves-labours-lost&ch=8&p=158)
- S: The naked truth of it is, I… (book=loves-labours-lost&ch=8&p=376)
- S: A heavy heart bears not a nimble… (book=loves-labours-lost&ch=8&p=389)
- S: The holy suit which fain it would… (book=loves-labours-lost&ch=8&p=391)
- K: Honest plain words best pierce the ear of grief; / And by these badges understand the king. ([book=loves-labours-lost&ch=8&p=393](/read/?book=loves-labours-lost&ch=8&p=393))
- S: Then, at the expiration of the year,… (book=loves-labours-lost&ch=8&p=403)
- K: To move wild laughter in the throat of death? / It cannot be; it is impossible: / Mirth cannot move a soul in agony. ([book=loves-labours-lost&ch=8&p=421](/read/?book=loves-labours-lost&ch=8&p=421))

**Macbeth**: 2 kept of 38

- S: When the hurlyburly’s done, / When the… (book=macbeth&ch=0&p=3)
- S: I will drain him dry as hay:… (book=macbeth&ch=2&p=9)
- S: So foul and fair a day I… (book=macbeth&ch=2&p=15)
- S: The earth hath bubbles, as the water… (book=macbeth&ch=2&p=30)
- S: Or have we eaten on the insane… (book=macbeth&ch=2&p=32)
- S: The thane of Cawdor lives: why do… (book=macbeth&ch=2&p=43)
- S: The moon is down; I have not… (book=macbeth&ch=7&p=3)
- S: Hold, take my sword. There’s husbandry in… (book=macbeth&ch=7&p=6)
- S: A heavy summons lies like lead upon… (book=macbeth&ch=7&p=6)
- S: Confusion now hath made his masterpiece! /… (book=macbeth&ch=9&p=32)
- S: What will you do? Let’s not consort… (book=macbeth&ch=9&p=64)
- S: Ah, good father, / Thou seest, the… (book=macbeth&ch=10&p=3)
- S: As far, my lord, as will fill… (book=macbeth&ch=11&p=11)
- S: And I another / So weary with… (book=macbeth&ch=11&p=31)
- K: Nought’s had, all’s spent, / Where our desire is got without content: / ’Tis safer to be that which we destroy / Than by destruction dwell in doubtful joy. ([book=macbeth&ch=12&p=6](/read/?book=macbeth&ch=12&p=6))
- S: There’s comfort yet; they are assailable; /… (book=macbeth&ch=12&p=17)
- S: The west yet glimmers with some streaks… (book=macbeth&ch=13&p=5)
- S: Then comes my fit again: I had… (book=macbeth&ch=14&p=13)
- S: Thou canst not say I did it:… (book=macbeth&ch=14&p=27)
- S: I drink to the general joy o’… (book=macbeth&ch=14&p=38)
- S: It will have blood; they say, blood… (book=macbeth&ch=14&p=50)
- S: He had none: / His flight was… (book=macbeth&ch=18&p=4)
- S: From what we fear, yet know not… (book=macbeth&ch=18&p=8)
- S: A good and virtuous nature may recoil… (book=macbeth&ch=19&p=6)
- S: Great tyranny! lay thou thy basis sure,… (book=macbeth&ch=19&p=9)
- S: Not in the legions / Of horrid… (book=macbeth&ch=19&p=14)
- S: He has no children. All my pretty… (book=macbeth&ch=19&p=68)
- S: The thane of Fife had a wife:… (book=macbeth&ch=20&p=20)
- S: Here’s the smell of the blood still:… (book=macbeth&ch=20&p=23)
- S: Now does he feel / His secret… (book=macbeth&ch=21&p=8)
- S: The devil damn thee black, thou cream-faced… (book=macbeth&ch=22&p=4)
- S: Come, sir, dispatch. If thou couldst, doctor,… (book=macbeth&ch=22&p=21)
- S: I have almost forgot the taste of… (book=macbeth&ch=24&p=4)
- K: To-morrow, and to-morrow, and to-morrow, / Creeps in this petty pace from day to day / To the last syllable of recorded time, / And all our yesterdays have lighted fools / The way to dusty death. Out, out, brief candle! ([book=macbeth&ch=24&p=8](/read/?book=macbeth&ch=24&p=8))
- S: As I did stand my watch upon… (book=macbeth&ch=24&p=13)
- S: They have tied me to a stake;… (book=macbeth&ch=26&p=2)
- S: Why should I play the Roman fool,… (book=macbeth&ch=27&p=2)
- S: Despair thy charm; / And let the… (book=macbeth&ch=27&p=8)

**Measure for Measure**: 1 kept of 12

- S: I would not—though ’tis my familiar sin… (book=measure-for-measure&ch=3&p=16)
- S: This will last out a night in… (book=measure-for-measure&ch=4&p=53)
- S: Condemn the fault and not the actor… (book=measure-for-measure&ch=5&p=26)
- F: Than the soft myrtle: but man, proud… (book=measure-for-measure&ch=5&p=53)
- S: Look, here comes one: a gentlewoman of… (book=measure-for-measure&ch=6&p=7)
- S: I talk not of your soul: our… (book=measure-for-measure&ch=7&p=22)
- S: Let me be ignorant, and in nothing… (book=measure-for-measure&ch=7&p=29)
- K: Think you I can a resolution fetch / From flowery tenderness? If I must die, / I will encounter darkness as a bride, / And hug it in mine arms. ([book=measure-for-measure&ch=8&p=32](/read/?book=measure-for-measure&ch=8&p=32))
- S: O, ’tis the cunning livery of hell,… (book=measure-for-measure&ch=8&p=35)
- S: And blown with restless violence round about… (book=measure-for-measure&ch=8&p=49)
- S: I will presently to Saint Luke’s: there,… (book=measure-for-measure&ch=8&p=88)
- S: It is not truer he is Angelo… (book=measure-for-measure&ch=16&p=17)

**The Merchant of Venice**: 7 kept of 48

- S: In sooth, I know not why I… (book=merchant-of-venice&ch=0&p=2)
- K: Let me play the fool: / With mirth and laughter let old wrinkles come, / And let my liver rather heat with wine / Than my heart cool with mortifying groans. ([book=merchant-of-venice&ch=0&p=22](/read/?book=merchant-of-venice&ch=0&p=22))
- S: I am Sir Oracle, / And when… (book=merchant-of-venice&ch=0&p=23)
- S: That therefore only are reputed wise /… (book=merchant-of-venice&ch=0&p=24)
- S: I’ll tell thee more of this another… (book=merchant-of-venice&ch=0&p=24)
- S: Renowned suitors, and her sunny locks /… (book=merchant-of-venice&ch=0&p=40)
- S: By my troth, Nerissa, my little body… (book=merchant-of-venice&ch=1&p=2)
- K: It is no mean happiness therefore, to be seated in the mean: superfluity comes sooner by white hairs, but competency lives longer. ([book=merchant-of-venice&ch=1&p=3](/read/?book=merchant-of-venice&ch=1&p=3))
- K: It is a good divine that follows his own instructions: I can easier teach twenty what were good to be done, than be one of the twenty to follow mine own teaching. ([book=merchant-of-venice&ch=1&p=6](/read/?book=merchant-of-venice&ch=1&p=6))
- S: Ay, that’s a colt indeed, for he… (book=merchant-of-venice&ch=1&p=11)
- S: Very vilely in the morning, when he… (book=merchant-of-venice&ch=1&p=21)
- S: I will do any thing, Nerissa, ere… (book=merchant-of-venice&ch=1&p=23)
- S: If I live to be as old… (book=merchant-of-venice&ch=1&p=25)
- S: Oh, no, no, no, no: my meaning… (book=merchant-of-venice&ch=2&p=12)
- S: But ships are but boards, sailors but… (book=merchant-of-venice&ch=2&p=13)
- K: If thou wilt lend this money, lend it not / As to thy friends; for when did friendship take / A breed for barren metal of his friend? ([book=merchant-of-venice&ch=2&p=39](/read/?book=merchant-of-venice&ch=2&p=39))
- S: O father Abram, what these Christians are,… (book=merchant-of-venice&ch=2&p=46)
- S: Talk not of Master Launcelot, father; for… (book=merchant-of-venice&ch=4&p=17)
- S: Marry, God forbid! the boy was the… (book=merchant-of-venice&ch=4&p=18)
- S: Nay, indeed, if you had your eyes,… (book=merchant-of-venice&ch=4&p=23)
- S: Well, old man, I will tell you… (book=merchant-of-venice&ch=4&p=23)
- S: I know the hand: in faith, ’tis… (book=merchant-of-venice&ch=6&p=10)
- S: I am not bid for love; they… (book=merchant-of-venice&ch=7&p=8)
- S: An they have conspired together, I will… (book=merchant-of-venice&ch=7&p=11)
- S: What, must I hold a candle to… (book=merchant-of-venice&ch=8&p=18)
- S: Beshrew me but I love her heartily;… (book=merchant-of-venice&ch=8&p=22)
- S: I think he only loves the world… (book=merchant-of-venice&ch=10&p=12)
- S: Not learning more than the fond eye… (book=merchant-of-venice&ch=11&p=8)
- K: I will not choose what many men desire, / Because I will not jump with common spirits / And rank me with the barbarous multitudes. ([book=merchant-of-venice&ch=11&p=8](/read/?book=merchant-of-venice&ch=11&p=8))
- K: The ancient saying is no heresy, / Hanging and wiving goes by destiny. ([book=merchant-of-venice&ch=11&p=17](/read/?book=merchant-of-venice&ch=11&p=17))
- S: Why, yet it lives there uncheck’d that… (book=merchant-of-venice&ch=12&p=3)
- S: And Shylock, for his own part, knew… (book=merchant-of-venice&ch=12&p=13)
- S: Why, so: and I know not what’s… (book=merchant-of-venice&ch=12&p=33)
- S: Out upon her! Thou torturest me, Tubal:… (book=merchant-of-venice&ch=12&p=45)
- S: And so did mine too, as the… (book=merchant-of-venice&ch=13&p=34)
- S: The dearest friend to me, the kindest… (book=merchant-of-venice&ch=13&p=59)
- S: Truly then I fear you are damned… (book=merchant-of-venice&ch=16&p=6)
- S: No, pray thee, let it serve for… (book=merchant-of-venice&ch=16&p=29)
- S: I beseech you, let his lack of… (book=merchant-of-venice&ch=17&p=45)
- S: A Daniel come to judgment! yea, a… (book=merchant-of-venice&ch=17&p=68)
- S: Commend me to your honourable wife: /… (book=merchant-of-venice&ch=17&p=90)
- S: Antonio, I am married to a wife… (book=merchant-of-venice&ch=17&p=91)
- S: A second Daniel, a Daniel, Jew! /… (book=merchant-of-venice&ch=17&p=110)
- S: A Daniel, still say I, a second… (book=merchant-of-venice&ch=17&p=115)
- K: He is well paid that is well satisfied; / And I, delivering you, am satisfied / And therein do account myself well paid: / My mind was never yet more mercenary. ([book=merchant-of-venice&ch=17&p=140](/read/?book=merchant-of-venice&ch=17&p=140))
- S: This night methinks is but the daylight… (book=merchant-of-venice&ch=19&p=48)
- S: Let me give light, but let me… (book=merchant-of-venice&ch=19&p=51)
- S: Fair ladies, you drop manna in the… (book=merchant-of-venice&ch=19&p=100)

**A Midsummer Night’s Dream**: 5 kept of 40

- S: Four days will quickly steep themselves in… (book=midsummer-nights-dream&ch=0&p=3)
- S: To live a barren sister all your… (book=midsummer-nights-dream&ch=0&p=18)
- K: And therefore is wing’d Cupid painted blind: / Nor hath Love’s mind of any judgment taste; / Wings and no eyes figure unheedy haste: / And therefore is Love said to be a child, / Because in choice he is so oft beguiled. ([book=midsummer-nights-dream&ch=0&p=59](/read/?book=midsummer-nights-dream&ch=0&p=59))
- S: To the rest: yet my chief humour… (book=midsummer-nights-dream&ch=1&p=13)
- S: Nay, faith, let not me play a… (book=midsummer-nights-dream&ch=1&p=20)
- S: I grant you, friends, if you should… (book=midsummer-nights-dream&ch=1&p=35)
- S: You can play no part but Pyramus;… (book=midsummer-nights-dream&ch=1&p=36)
- S: We will meet; and there we may… (book=midsummer-nights-dream&ch=1&p=41)
- S: Thou speak’st aright; / I am that… (book=midsummer-nights-dream&ch=2&p=8)
- S: These are the forgeries of jealousy: /… (book=midsummer-nights-dream&ch=2&p=17)
- S: My gentle Puck, come hither. Thou rememberest… (book=midsummer-nights-dream&ch=2&p=28)
- S: Yet mark’d I where the bolt of… (book=midsummer-nights-dream&ch=2&p=31)
- S: I am your spaniel; and, Demetrius, /… (book=midsummer-nights-dream&ch=2&p=38)
- S: You spotted snakes with double tongue, /… (book=midsummer-nights-dream&ch=3&p=4)
- S: Weaving spiders come not here; / Hence,… (book=midsummer-nights-dream&ch=3&p=4)
- S: But, gentle friend, for love and courtesy… (book=midsummer-nights-dream&ch=3&p=14)
- K: The will of man is by his reason sway’d; / And reason says you are the worthier maid. ([book=midsummer-nights-dream&ch=3&p=29](/read/?book=midsummer-nights-dream&ch=3&p=29))
- S: Masters, you ought to consider with yourselves:… (book=midsummer-nights-dream&ch=4&p=14)
- S: A calendar, a calendar! look in the… (book=midsummer-nights-dream&ch=4&p=20)
- S: Some man or other must present Wall:… (book=midsummer-nights-dream&ch=4&p=25)
- S: Come, sit down, every mother’s son, and… (book=midsummer-nights-dream&ch=4&p=26)
- S: Ay, marry, must you; for you must… (book=midsummer-nights-dream&ch=4&p=35)
- K: Methinks, mistress, you should have little reason for that: and yet, to say the truth, reason and love keep little company together now-a-days; the more the pity that some honest neighbours will not make them friends. ([book=midsummer-nights-dream&ch=4&p=53](/read/?book=midsummer-nights-dream&ch=4&p=53))
- S: How now, mad spirit! / What night-rule… (book=midsummer-nights-dream&ch=5&p=4)
- S: Then will two at once woo one;… (book=midsummer-nights-dream&ch=5&p=33)
- S: She was a vixen when she went… (book=midsummer-nights-dream&ch=5&p=95)
- S: Here she comes, curst and sad: /… (book=midsummer-nights-dream&ch=5&p=131)
- S: I have a reasonable good ear in… (book=midsummer-nights-dream&ch=6&p=13)
- S: But, I pray you, let none of… (book=midsummer-nights-dream&ch=6&p=17)
- S: Fairy king, attend, and mark: / I… (book=midsummer-nights-dream&ch=6&p=30)
- K: These things seem small and undistinguishable, / Like far-off mountains turned into clouds. ([book=midsummer-nights-dream&ch=6&p=48](/read/?book=midsummer-nights-dream&ch=6&p=48))
- S: Are you sure / That we are… (book=midsummer-nights-dream&ch=6&p=51)
- S: But all the story of the night… (book=midsummer-nights-dream&ch=8&p=5)
- S: Come now; what masques, what dances shall… (book=midsummer-nights-dream&ch=8&p=10)
- S: Hard-handed men that work in Athens here,… (book=midsummer-nights-dream&ch=8&p=19)
- K: Love, therefore, and tongue-tied simplicity / In least speak most, to my capacity. ([book=midsummer-nights-dream&ch=8&p=27](/read/?book=midsummer-nights-dream&ch=8&p=27))
- S: I am aweary of this moon: would… (book=midsummer-nights-dream&ch=8&p=85)
- S: All that I have to say, is,… (book=midsummer-nights-dream&ch=8&p=88)
- S: This passion, and the death of a… (book=midsummer-nights-dream&ch=8&p=101)
- S: Everyone lets forth his sprite, / In… (book=midsummer-nights-dream&ch=8&p=124)

**Much Ado About Nothing**: 4 kept of 34

- K: A victory is twice itself when the achiever brings home full numbers. ([book=much-ado-about-nothing&ch=0&p=6](/read/?book=much-ado-about-nothing&ch=0&p=6))
- S: Much deserved on his part and equally… (book=much-ado-about-nothing&ch=0&p=7)
- K: How much better is it to weep at joy than to joy at weeping! ([book=much-ado-about-nothing&ch=0&p=12](/read/?book=much-ado-about-nothing&ch=0&p=12))
- S: There is a kind of merry war… (book=much-ado-about-nothing&ch=0&p=26)
- S: In our last conflict four of his… (book=much-ado-about-nothing&ch=0&p=27)
- S: Very easily possible: he wears his faith… (book=much-ado-about-nothing&ch=0&p=29)
- S: O Lord, he will hang upon him… (book=much-ado-about-nothing&ch=0&p=33)
- S: Never came trouble to my house in… (book=much-ado-about-nothing&ch=0&p=41)
- S: Is it possible disdain should die while… (book=much-ado-about-nothing&ch=0&p=50)
- S: I thank God and my cold blood,… (book=much-ado-about-nothing&ch=0&p=52)
- S: I would my horse had the speed… (book=much-ado-about-nothing&ch=0&p=57)
- S: I dare swear he is no hypocrite,… (book=much-ado-about-nothing&ch=0&p=59)
- S: Shall I never see a bachelor of… (book=much-ado-about-nothing&ch=0&p=77)
- S: Lord, I could not endure a husband… (book=much-ado-about-nothing&ch=3&p=13)
- S: Yea, my lord; I thank it, poor… (book=much-ado-about-nothing&ch=3&p=124)
- S: But, I beseech your grace, pardon me:… (book=much-ado-about-nothing&ch=3&p=130)
- S: He was wont to speak plain and… (book=much-ado-about-nothing&ch=5&p=8)
- S: It is the witness still of excellency… (book=much-ado-about-nothing&ch=5&p=19)
- S: I did never think to marry: I… (book=much-ado-about-nothing&ch=5&p=84)
- S: I may chance have some odd quirks… (book=much-ado-about-nothing&ch=5&p=85)
- S: The pleasant’st angling is to see the… (book=much-ado-about-nothing&ch=6&p=8)
- S: God hath blessed you with a good… (book=much-ado-about-nothing&ch=8&p=8)
- S: Why, then, take no note of him,… (book=much-ado-about-nothing&ch=8&p=12)
- S: You shall also make no noise in… (book=much-ado-about-nothing&ch=8&p=14)
- S: Truly, by your office, you may; but… (book=much-ado-about-nothing&ch=8&p=22)
- S: Yes, I thank God I am as… (book=much-ado-about-nothing&ch=10&p=9)
- S: It pleases your worship to say so,… (book=much-ado-about-nothing&ch=10&p=12)
- S: I know what you would say: if… (book=much-ado-about-nothing&ch=11&p=24)
- S: I do love nothing in the world… (book=much-ado-about-nothing&ch=11&p=91)
- S: Masters, it is proved already that you… (book=much-ado-about-nothing&ch=12&p=14)
- S: O villain! thou wilt be condemned into… (book=much-ado-about-nothing&ch=12&p=31)
- K: In a false quarrel there is no true valour. I came to seek you both. ([book=much-ado-about-nothing&ch=13&p=49](/read/?book=much-ado-about-nothing&ch=13&p=49))
- K: Foul words is but foul wind, and foul wind is but foul breath, and foul breath is noisome; therefore I will depart unkissed. ([book=much-ado-about-nothing&ch=14&p=20](/read/?book=much-ado-about-nothing&ch=14&p=20))
- S: Prince, thou art sad; get thee a… (book=much-ado-about-nothing&ch=16&p=62)

**Othello**: 5 kept of 26

- S: I am one, sir, that comes to… (book=othello&ch=0&p=39)
- S: Keep up your bright swords, for the… (book=othello&ch=1&p=31)
- S: Her father loved me; oft invited me;… (book=othello&ch=2&p=48)
- S: And that would woo her. Upon this… (book=othello&ch=2&p=51)
- K: He bears the sentence well that nothing bears / But the free comfort which from thence he hears, / But he bears both the sentence and the sorrow / That, to pay grief, must of poor patience borrow. ([book=othello&ch=2&p=58](/read/?book=othello&ch=2&p=58))
- S: That I did love the Moor to… (book=othello&ch=2&p=67)
- K: It is silliness to live when to live is torment; and then have we a prescription to die when death is our physician. ([book=othello&ch=2&p=86](/read/?book=othello&ch=2&p=86))
- S: Thus do I ever make my fool… (book=othello&ch=2&p=105)
- S: But for my sport and profit. I… (book=othello&ch=2&p=105)
- P: She never yet was foolish that was… (book=othello&ch=3&p=61)
- S: More of this matter cannot I report:… (book=othello&ch=5&p=81)
- K: Reputation is an idle and most false imposition: oft got without merit, and lost without deserving: you have lost no reputation at all, unless you repute yourself such a loser. ([book=othello&ch=5&p=91](/read/?book=othello&ch=5&p=91))
- S: Excellent wretch! Perdition catch my soul, /… (book=othello&ch=8&p=41)
- K: Men should be what they seem; / Or those that be not, would they might seem none! ([book=othello&ch=8&p=62](/read/?book=othello&ch=8&p=62))
- S: She did deceive her father, marrying you;… (book=othello&ch=8&p=82)
- S: If she be false, O, then heaven… (book=othello&ch=8&p=105)
- S: I had been happy, if the general… (book=othello&ch=8&p=138)
- S: What, keep a week away? seven days… (book=othello&ch=9&p=88)
- S: Do it not with poison, strangle her… (book=othello&ch=10&p=107)
- S: Marry, I would not do such a… (book=othello&ch=12&p=39)
- S: What noise is this? Not dead? not… (book=othello&ch=14&p=57)
- K: It is the very error of the moon; / She comes more nearer earth than she was wont, / And makes men mad. ([book=othello&ch=14&p=69](/read/?book=othello&ch=14&p=69))
- S: Ay, with Cassio. Nay, had she been… (book=othello&ch=14&p=95)
- S: No, I will speak as liberal as… (book=othello&ch=14&p=133)
- S: Be not afraid, though you do see… (book=othello&ch=14&p=154)
- S: Demand me nothing: what you know, you… (book=othello&ch=14&p=170)

**Venus and Adonis**: 2 kept of 2

- K: Foul words and frowns must not repel a lover; / What though the rose have prickles, yet ’tis pluck’d: / Were beauty under twenty locks kept fast, / Yet love breaks through and picks them all at last. ([book=poetry-shakespeare&ch=0&p=101](/read/?book=poetry-shakespeare&ch=0&p=101))
- K: Lo, here the gentle lark, weary of rest, / From his moist cabinet mounts up on high, / And wakes the morning, from whose silver breast / The sun ariseth in his majesty; / Who doth the world so gloriously behold / That cedar-tops and hills seem burnish’d gold. ([book=poetry-shakespeare&ch=0&p=148](/read/?book=poetry-shakespeare&ch=0&p=148))

**The Rape of Lucrece**: 0 kept of 1

- S: What I have done is yours; what… (book=poetry-shakespeare&ch=1&p=1)

**The Rape of Lucrece, The Argument**: 2 kept of 7

- K: Beauty itself doth of itself persuade / The eyes of men without an orator; / What needeth then apologies be made, / To set forth that which is so singular? ([book=poetry-shakespeare&ch=2&p=10](/read/?book=poetry-shakespeare&ch=2&p=10))
- S: Into the chamber wickedly he stalks, /… (book=poetry-shakespeare&ch=2&p=58)
- S: Her lily hand her rosy cheek lies… (book=poetry-shakespeare&ch=2&p=61)
- K: But she hath lost a dearer thing than life, / And he hath won what he would lose again: / This forced league doth force a further strife; / This momentary joy breeds months of pain; / This hot desire converts to cold disdain: / Pure Chastity is rifled of her store, / And Lust, the thief, far poorer than before. ([book=poetry-shakespeare&ch=2&p=104](/read/?book=poetry-shakespeare&ch=2&p=104))
- S: So she, deep-drenched in a sea of… (book=poetry-shakespeare&ch=2&p=163)
- S: No man inveigh against the wither’d flower,… (book=poetry-shakespeare&ch=2&p=185)
- S: There pleading might you see grave Nestor… (book=poetry-shakespeare&ch=2&p=206)

**The Passionate Pilgrim**: 1 kept of 2

- S: Did not the heavenly rhetoric of thine… (book=poetry-shakespeare&ch=5&p=0)
- K: Crabbed age and youth cannot live together: / Youth is full of pleasance, age is full of care; / Youth like summer morn, age like winter weather; / Youth like summer brave, age like winter bare. ([book=poetry-shakespeare&ch=14&p=0](/read/?book=poetry-shakespeare&ch=14&p=0))

**Sonnets**: 1 kept of 9

- F: By chance or nature’s changing course untrimm’d;… (book=poetry-shakespeare&ch=43&p=1)
- S: O, if, I say, you look upon… (book=poetry-shakespeare&ch=96&p=1)
- K: This thou perceivest, which makes thy love more strong, / To love that well which thou must leave ere long. ([book=poetry-shakespeare&ch=98&p=1](/read/?book=poetry-shakespeare&ch=98&p=1))
- S: My spirit is thine, the better part… (book=poetry-shakespeare&ch=99&p=1)
- S: The worth of that is that which… (book=poetry-shakespeare&ch=99&p=1)
- S: This silence for my sin you did… (book=poetry-shakespeare&ch=108&p=1)
- S: But do thy worst to steal thyself… (book=poetry-shakespeare&ch=117&p=0)
- S: Rise, resty Muse, my love’s sweet face… (book=poetry-shakespeare&ch=125&p=1)
- S: O, for my sake do you with… (book=poetry-shakespeare&ch=136&p=0)

**Richard II**: 1 kept of 8

- S: Then call them to our presence; face… (book=richard-ii&ch=0&p=6)
- S: Call it not patience, Gaunt; it is… (book=richard-ii&ch=1&p=5)
- S: Greater he shall not be; if he… (book=richard-ii&ch=9&p=22)
- S: No matter where; of comfort no man… (book=richard-ii&ch=9&p=32)
- K: My crown I am; but still my griefs are mine: / You may my glories and my state depose, / But not my griefs; still am I king of those. ([book=richard-ii&ch=12&p=48](/read/?book=richard-ii&ch=12&p=48))
- S: But soft, but see, or rather do… (book=richard-ii&ch=13&p=4)
- S: It is as hard to come as… (book=richard-ii&ch=17&p=3)
- S: I wasted time, and now doth time… (book=richard-ii&ch=17&p=6)

**Richard III**: 4 kept of 23

- K: Now is the winter of our discontent / Made glorious summer by this sun of York; / And all the clouds that lour’d upon our house / In the deep bosom of the ocean buried. ([book=richard-iii&ch=0&p=2](/read/?book=richard-iii&ch=0&p=2))
- K: Villain, thou know’st no law of God nor man: / No beast so fierce but knows some touch of pity. ([book=richard-iii&ch=1&p=16](/read/?book=richard-iii&ch=1&p=16))
- S: I know so. But, gentle Lady Anne,… (book=richard-iii&ch=1&p=45)
- S: Look, how this ring encompasseth thy finger,… (book=richard-iii&ch=1&p=88)
- K: I cannot tell: the world is grown so bad, / That wrens make prey where eagles dare not perch: / Since every Jack became a gentleman, / There’s many a gentle person made a Jack. ([book=richard-iii&ch=2&p=30](/read/?book=richard-iii&ch=2&p=30))
- K: Fear not, my lord, we will not stand to prate; / Talkers are no good doers: be assured / We come to use our hands and not our tongues. ([book=richard-iii&ch=2&p=118](/read/?book=richard-iii&ch=2&p=118))
- S: Clarence is come; false, fleeting, perjured Clarence,… (book=richard-iii&ch=3&p=12)
- S: Why wither not the leaves the sap… (book=richard-iii&ch=5&p=18)
- S: That Julius Caesar was a famous man;… (book=richard-iii&ch=8&p=31)
- S: An if I live until I be… (book=richard-iii&ch=8&p=33)
- S: Woe, woe for England! not a whit… (book=richard-iii&ch=11&p=35)
- S: Tut, I can counterfeit the deep tragedian;… (book=richard-iii&ch=12&p=3)
- S: Tut, tut, thou art all ice, thy… (book=richard-iii&ch=16&p=14)
- S: The sons of Edward sleep in Abraham’s… (book=richard-iii&ch=17&p=14)
- S: So, now prosperity begins to mellow /… (book=richard-iii&ch=18&p=2)
- S: Forbear to sleep the nights, and fast… (book=richard-iii&ch=18&p=25)
- S: Is the chair empty? is the sword… (book=richard-iii&ch=18&p=174)
- S: Fellows in arms, and my most loving… (book=richard-iii&ch=21&p=2)
- S: I shall despair. There is no creature… (book=richard-iii&ch=22&p=65)
- S: Not shine to-day! Why, what is that… (book=richard-iii&ch=22&p=96)
- S: Rescue, my Lord of Norfolk, rescue, rescue!… (book=richard-iii&ch=23&p=2)
- S: God and your arms be praised, victorious… (book=richard-iii&ch=24&p=2)
- S: Inter their bodies as becomes their births:… (book=richard-iii&ch=24&p=8)

**Romeo and Juliet**: 7 kept of 49

- K: Two households, both alike in dignity, In fair Verona, where we lay our scene, From ancient grudge break to new mutiny, Where civil blood makes civil hands unclean. From forth the fatal loins of these two foes A pair of star-cross’d lovers take their life; Whose misadventured piteous overthrows Do with their death bury their parents’ strife. ([book=romeo-and-juliet&ch=0&p=0](/read/?book=romeo-and-juliet&ch=0&p=0))
- S: Griefs of mine own lie heavy in… (book=romeo-and-juliet&ch=1&p=92)
- K: Love is a smoke raised with the fume of sighs; / Being purged, a fire sparkling in lovers’ eyes; / Being vex’d, a sea nourish’d with lovers’ tears: / What is it else? a madness most discreet, / A choking gall and a preserving sweet. ([book=romeo-and-juliet&ch=1&p=92](/read/?book=romeo-and-juliet&ch=1&p=92))
- S: Well, in that hit you miss: she’ll… (book=romeo-and-juliet&ch=1&p=102)
- S: But saying o’er what I have said… (book=romeo-and-juliet&ch=2&p=4)
- S: At this same ancient feast of Capulet’s… (book=romeo-and-juliet&ch=2&p=32)
- S: One fairer than my love! the all-seeing… (book=romeo-and-juliet&ch=2&p=33)
- S: Peace, I have done. God mark thee… (book=romeo-and-juliet&ch=3&p=19)
- S: But He, that hath the steerage of… (book=romeo-and-juliet&ch=4&p=32)
- S: So shows a snowy dove trooping with… (book=romeo-and-juliet&ch=5&p=17)
- K: Did my heart love till now? forswear it, sight! / For I ne’er saw true beauty till this night. ([book=romeo-and-juliet&ch=5&p=17](/read/?book=romeo-and-juliet&ch=5&p=17))
- K: My only love sprung from my only hate! / Too early seen unknown, and known too late! ([book=romeo-and-juliet&ch=5&p=54](/read/?book=romeo-and-juliet&ch=5&p=54))
- S: O Romeo, Romeo! wherefore art thou Romeo?… (book=romeo-and-juliet&ch=8&p=7)
- S: I take thee at thy word: /… (book=romeo-and-juliet&ch=8&p=10)
- S: With love’s light wings did I o’er-perch… (book=romeo-and-juliet&ch=8&p=16)
- S: Do not swear at all; / Or,… (book=romeo-and-juliet&ch=8&p=28)
- S: And I’ll still stay, to have thee… (book=romeo-and-juliet&ch=8&p=57)
- S: Holy Saint Francis, what a change is… (book=romeo-and-juliet&ch=9&p=16)
- S: Thy wit is a very bitter sweeting;… (book=romeo-and-juliet&ch=10&p=37)
- S: O, she is lame! love’s heralds should… (book=romeo-and-juliet&ch=11&p=2)
- K: These violent delights have violent ends / And in their triumph die, like fire and powder, / Which as they kiss consume: the sweetest honey / Is loathsome in his own deliciousness / And in the taste confounds the appetite: / Therefore love moderately; long love doth so; / Too swift arrives as tardy as too slow. ([book=romeo-and-juliet&ch=12&p=4](/read/?book=romeo-and-juliet&ch=12&p=4))
- S: Here comes the lady: O, so light… (book=romeo-and-juliet&ch=12&p=6)
- K: Conceit, more rich in matter than in words, / Brags of his substance, not of ornament: / They are but beggars that can count their worth; / But my true love is grown to such excess / I cannot sum up sum of half my wealth. ([book=romeo-and-juliet&ch=12&p=11](/read/?book=romeo-and-juliet&ch=12&p=11))
- S: I pray thee, good Mercutio, let’s retire:… (book=romeo-and-juliet&ch=13&p=2)
- S: Come, come, thou art as hot a… (book=romeo-and-juliet&ch=13&p=5)
- S: Romeo, the hate I bear thee can… (book=romeo-and-juliet&ch=13&p=25)
- S: I am hurt. / A plague o’… (book=romeo-and-juliet&ch=13&p=36)
- S: A plague o’ both your houses! ’Zounds,… (book=romeo-and-juliet&ch=13&p=40)
- S: This gentleman, the prince’s near ally, /… (book=romeo-and-juliet&ch=13&p=43)
- S: Come, night; come, Romeo; come, thou day… (book=romeo-and-juliet&ch=14&p=3)
- S: And he will make the face of… (book=romeo-and-juliet&ch=14&p=4)
- S: O, break, my heart! poor bankrupt, break… (book=romeo-and-juliet&ch=14&p=14)
- S: O serpent heart, hid with a flowering… (book=romeo-and-juliet&ch=14&p=20)
- S: There’s no trust, / No faith, no… (book=romeo-and-juliet&ch=14&p=23)
- S: Blister’d be thy tongue / For such… (book=romeo-and-juliet&ch=14&p=24)
- S: Romeo, come forth; come forth, thou fearful… (book=romeo-and-juliet&ch=15&p=2)
- S: Wilt thou be gone? it is not… (book=romeo-and-juliet&ch=17&p=2)
- S: It is the lark that sings so… (book=romeo-and-juliet&ch=17&p=6)
- S: I doubt it not; and all these… (book=romeo-and-juliet&ch=17&p=17)
- S: O fortune, fortune! all men call thee… (book=romeo-and-juliet&ch=17&p=20)
- K: An if thou couldst, thou couldst not make him live; / Therefore, have done: some grief shows much of love; / But much of grief shows still some want of wit. ([book=romeo-and-juliet&ch=17&p=26](/read/?book=romeo-and-juliet&ch=17&p=26))
- S: Is there no pity sitting in the… (book=romeo-and-juliet&ch=17&p=64)
- S: Ha! let me see her: out, alas!… (book=romeo-and-juliet&ch=22&p=14)
- S: O woe! O woeful, woeful, woeful day!… (book=romeo-and-juliet&ch=22&p=23)
- S: O, in this love, you love your… (book=romeo-and-juliet&ch=22&p=27)
- S: All things that we ordained festival, /… (book=romeo-and-juliet&ch=22&p=28)
- S: Hath had no power yet upon thy… (book=romeo-and-juliet&ch=25&p=20)
- S: That unsubstantial death is amorous, / And… (book=romeo-and-juliet&ch=25&p=21)
- S: Where be these enemies? Capulet! Montague! /… (book=romeo-and-juliet&ch=25&p=78)

**The Comedy of Errors**: 2 kept of 4

- K: I to the world am like a drop of water / That in the ocean seeks another drop, / Who, falling there to find his fellow forth, / Unseen, inquisitive, confounds himself: / So I, to find a mother and a brother, / In quest of them, unhappy, lose myself. ([book=the-comedy-of-errors&ch=1&p=9](/read/?book=the-comedy-of-errors&ch=1&p=9))
- S: No longer from head to foot than… (book=the-comedy-of-errors&ch=5&p=41)
- S: He is deformed, crooked, old and sere,… (book=the-comedy-of-errors&ch=7&p=14)
- K: Marry, he must have a long spoon that must eat with the devil. ([book=the-comedy-of-errors&ch=8&p=23](/read/?book=the-comedy-of-errors&ch=8&p=23))

**The Merry Wives of Windsor**: 0 kept of 12

- S: All his successors, gone before him, hath… (book=the-merry-wives-of-windsor&ch=0&p=7)
- S: The dozen white louses do become an… (book=the-merry-wives-of-windsor&ch=0&p=9)
- S: I had rather than forty shillings I… (book=the-merry-wives-of-windsor&ch=0&p=94)
- S: Let vultures gripe thy guts! for gourd… (book=the-merry-wives-of-windsor&ch=2&p=43)
- S: I pray thee go to the casement,… (book=the-merry-wives-of-windsor&ch=3&p=4)
- S: I think the best way were to… (book=the-merry-wives-of-windsor&ch=4&p=17)
- S: I love not the humour of bread… (book=the-merry-wives-of-windsor&ch=4&p=42)
- S: Faith, thou hast some crotchets in thy… (book=the-merry-wives-of-windsor&ch=4&p=55)
- S: Though we are justices, and doctors, and… (book=the-merry-wives-of-windsor&ch=6&p=24)
- S: I cannot tell what the dickens his… (book=the-merry-wives-of-windsor&ch=8&p=11)
- S: What a taking was he in when… (book=the-merry-wives-of-windsor&ch=9&p=84)
- S: By the Lord, a buck-basket! rammed me… (book=the-merry-wives-of-windsor&ch=11&p=47)

**The Taming of the Shrew**: 1 kept of 4

- S: Ye are a baggage: the Slys are… (book=the-taming-of-the-shrew&ch=0&p=4)
- S: Why, sir, you know no house nor… (book=the-taming-of-the-shrew&ch=1&p=24)
- S: No shame but mine: I must, forsooth,… (book=the-taming-of-the-shrew&ch=6&p=3)
- K: What is the jay more precious than the lark, / Because his fathers are more beautiful? ([book=the-taming-of-the-shrew&ch=9&p=80](/read/?book=the-taming-of-the-shrew&ch=9&p=80))

**The Two Gentlemen of Verona**: 4 kept of 20

- S: That’s a deep story of a deeper… (book=the-two-gentlemen-of-verona&ch=0&p=7)
- K: Love is your master, for he masters you: / And he that is so yoked by a fool, / Methinks, should not be chronicled for wise. ([book=the-two-gentlemen-of-verona&ch=0&p=16](/read/?book=the-two-gentlemen-of-verona&ch=0&p=16))
- K: And writers say, as the most forward bud / Is eaten by the canker ere it blow, / Even so by love the young and tender wit / Is turn’d to folly, blasting in the bud, / Losing his verdure even in the prime / And all the fair effects of future hopes. ([book=the-two-gentlemen-of-verona&ch=0&p=18](/read/?book=the-two-gentlemen-of-verona&ch=0&p=18))
- P: I have no other, but a woman’s… (book=the-two-gentlemen-of-verona&ch=1&p=17)
- K: They do not love that do not show their love. ([book=the-two-gentlemen-of-verona&ch=1&p=24](/read/?book=the-two-gentlemen-of-verona&ch=1&p=24))
- S: That, like a testy babe, will scratch… (book=the-two-gentlemen-of-verona&ch=1&p=37)
- S: And when it’s writ, for my sake… (book=the-two-gentlemen-of-verona&ch=3&p=73)
- S: O jest unseen, inscrutable, invisible, / As… (book=the-two-gentlemen-of-verona&ch=3&p=76)
- S: A fine volley of words, gentlemen, and… (book=the-two-gentlemen-of-verona&ch=6&p=30)
- S: When I was sick, you gave me… (book=the-two-gentlemen-of-verona&ch=6&p=88)
- S: Not for the world: why, man, she… (book=the-two-gentlemen-of-verona&ch=6&p=97)
- S: My foolish rival, that her father likes… (book=the-two-gentlemen-of-verona&ch=6&p=97)
- K: Didst thou but know the inly touch of love, / Thou wouldst as soon go kindle fire with snow / As seek to quench the fire of love with words. ([book=the-two-gentlemen-of-verona&ch=9&p=6](/read/?book=the-two-gentlemen-of-verona&ch=9&p=6))
- S: I do not seek to quench your… (book=the-two-gentlemen-of-verona&ch=9&p=7)
- P: Win her with gifts, if she respect… (book=the-two-gentlemen-of-verona&ch=10&p=21)
- S: This very night; for Love is like… (book=the-two-gentlemen-of-verona&ch=10&p=33)
- S: The best way is to slander Valentine… (book=the-two-gentlemen-of-verona&ch=11&p=17)
- S: As much as I can do, I… (book=the-two-gentlemen-of-verona&ch=11&p=26)
- S: Than men their minds! ’tis true. O… (book=the-two-gentlemen-of-verona&ch=19&p=37)
- S: Thurio, give back, or else embrace thy… (book=the-two-gentlemen-of-verona&ch=19&p=46)

**The Winter’s Tale**: 1 kept of 11

- S: Believe me, I speak as my understanding… (book=the-winters-tale&ch=0&p=8)
- S: We were, fair queen, / Two lads… (book=the-winters-tale&ch=1&p=21)
- S: Of this make no conclusion, lest you… (book=the-winters-tale&ch=1&p=26)
- S: With spur we beat an acre. But… (book=the-winters-tale&ch=1&p=33)
- S: Swear his thought over / By each… (book=the-winters-tale&ch=1&p=119)
- K: I know not: but I am sure ’tis safer to / Avoid what’s grown than question how ’tis born. ([book=the-winters-tale&ch=1&p=121](/read/?book=the-winters-tale&ch=1&p=121))
- S: Commend my best obedience to the queen:… (book=the-winters-tale&ch=3&p=19)
- S: I ne’er heard yet / That any… (book=the-winters-tale&ch=6&p=12)
- S: Heavy matters! heavy matters! but look thee… (book=the-winters-tale&ch=7&p=26)
- S: I am ashamed: does not the stone… (book=the-winters-tale&ch=14&p=9)
- S: Do, Paulina; / For this affliction has… (book=the-winters-tale&ch=14&p=23)

**Timon of Athens**: 0 kept of 6

- S: Ay, that’s well known: / But what… (book=timon-of-athens&ch=0&p=6)
- S: I have, in this rough work, shaped… (book=timon-of-athens&ch=0&p=31)
- S: Noble Ventidius! Well; / I am not… (book=timon-of-athens&ch=0&p=45)
- S: Flow this way! A brave fellow! he… (book=timon-of-athens&ch=1&p=17)
- S: I should fear those that dance before… (book=timon-of-athens&ch=1&p=47)
- S: Commend me to them, / And tell… (book=timon-of-athens&ch=13&p=75)

**Titus Andronicus**: 0 kept of 5

- S: Content thee, prince; I will restore to… (book=titus-andronicus&ch=0&p=45)
- S: I’ll find a day to massacre them… (book=titus-andronicus&ch=0&p=122)
- S: What, man! more water glideth by the… (book=titus-andronicus&ch=1&p=21)
- S: O happy man! they have befriended thee.… (book=titus-andronicus&ch=5&p=13)
- S: If there be devils, would I were… (book=titus-andronicus&ch=11&p=36)

**Troilus and Cressida**: 1 kept of 6

- K: He that will have a cake out of the wheat must needs tarry the grinding. ([book=troilus-and-cressida&ch=1&p=5](/read/?book=troilus-and-cressida&ch=1&p=5))
- S: I have had my labour for my… (book=troilus-and-cressida&ch=1&p=22)
- S: The common curse of mankind, folly and… (book=troilus-and-cressida&ch=6&p=7)
- S: Perchance, my lord, I show more craft… (book=troilus-and-cressida&ch=8&p=54)
- S: This is the most despiteful gentle greeting,… (book=troilus-and-cressida&ch=10&p=13)
- S: I must not believe you: / There… (book=troilus-and-cressida&ch=14&p=97)

**Twelfth Night**: 3 kept of 20

- K: O spirit of love! how quick and fresh art thou, / That, notwithstanding thy capacity / Receiveth as the sea, nought enters there, / Of what validity and pitch soe’er, / But falls into abatement and low price, / Even in a minute: so full of shapes is fancy / That it alone is high fantastical. ([book=twelfth-night&ch=0&p=3](/read/?book=twelfth-night&ch=0&p=3))
- S: What a plague means my niece, to… (book=twelfth-night&ch=2&p=2)
- S: Wherefore are these things hid? wherefore have… (book=twelfth-night&ch=2&p=64)
- S: Is it a world to hide virtues… (book=twelfth-night&ch=2&p=64)
- K: Many a good hanging prevents a bad marriage; and, for turning away, let summer bear it out. ([book=twelfth-night&ch=4&p=11](/read/?book=twelfth-night&ch=4&p=11))
- S: Like a drowned man, a fool and… (book=twelfth-night&ch=4&p=63)
- S: Ay, he does well enough if he… (book=twelfth-night&ch=7&p=38)
- S: Too old, by heaven: let still the… (book=twelfth-night&ch=8&p=14)
- S: Mark it, Cesario, it is old and… (book=twelfth-night&ch=8&p=19)
- K: Come away, come away, death, / And in sad cypress let me be laid; / Fly away, fly away, breath; / I am slain by a fair cruel maid. ([book=twelfth-night&ch=8&p=23](/read/?book=twelfth-night&ch=8&p=23))
- S: I am all the daughters of my… (book=twelfth-night&ch=8&p=41)
- S: By my life, this is my lady’s… (book=twelfth-night&ch=9&p=50)
- S: Ay, an you had any eye behind… (book=twelfth-night&ch=9&p=71)
- S: Let there be gall enough in thy… (book=twelfth-night&ch=11&p=18)
- S: It did come to his hands, and… (book=twelfth-night&ch=13&p=13)
- S: What, man! ’tis not for gravity to… (book=twelfth-night&ch=13&p=59)
- F: Still you keep o’ the windy side… (book=twelfth-night&ch=13&p=90)
- S: Plague on’t, an I thought he had… (book=twelfth-night&ch=13&p=131)
- S: For the fair kindness you have show’d… (book=twelfth-night&ch=13&p=159)
- S: Let me speak a little. This youth… (book=twelfth-night&ch=13&p=164)

### William Wells Brown

**Clotel**: 2 kept of 3

- S: With the growing population of slaves in… (book=clotel&ch=0&p=1)
- K: But, sad to say, Jefferson is not the only American statesman who has spoken high-sounding words in favour of freedom, and then left his own children to die slaves. ([book=clotel&ch=16&p=19](/read/?book=clotel&ch=16&p=19))
- K: It has been generally observed that despotism increases in severity with the number of despots; the responsibility is more divided, and the claims more numerous. ([book=clotel&ch=19&p=6](/read/?book=clotel&ch=19&p=6))

### William Wycherley

**The Country Wife**: 1 kept of 5

- P: And then the next thing is, your… (book=the-country-wife&ch=1&p=70)
- P: A mistress should be like a little… (book=the-country-wife&ch=1&p=93)
- K: But methinks wit is more necessary than beauty; and I think no young woman ugly that has it, and no handsome woman agreeable without it. ([book=the-country-wife&ch=1&p=189](/read/?book=the-country-wife&ch=1&p=189))
- S: Well, but let me tell you, women,… (book=the-country-wife&ch=1&p=206)
- S: Indeed your comparison is something a greasy… (book=the-country-wife&ch=3&p=51)

### Woodrow Wilson

**First Inaugural Address**: 0 kept of 2

- S: The success of a party means little… (book=inaugural-address-1913&ch=0&p=1)
- S: There can be no equality or opportunity,… (book=inaugural-address-1913&ch=0&p=7)

**Peace Without Victory**: 2 kept of 2

- K: The question upon which the whole future peace and policy of the world depends is this: Is the present war a struggle for a just and secure peace, or only for a new balance of power? ([book=peace-without-victory&ch=0&p=8](/read/?book=peace-without-victory&ch=0&p=8))
- K: There must be, not a balance of power, but a community of power; not organized rivalries, but an organized common peace. ([book=peace-without-victory&ch=0&p=8](/read/?book=peace-without-victory&ch=0&p=8))

**The Fourteen Points**: 2 kept of 4

- K: All the peoples of the world are in effect partners in this interest, and for our own part we see very clearly that unless justice be done to others it will not be done to us. ([book=the-fourteen-points&ch=0&p=6](/read/?book=the-fourteen-points&ch=0&p=6))
- S: Absolute freedom of navigation upon the seas,… (book=the-fourteen-points&ch=0&p=8)
- S: V. A free, open-minded, and absolutely impartial… (book=the-fourteen-points&ch=0&p=11)
- K: A general association of nations must be formed under specific covenants for the purpose of affording mutual guarantees of political independence and territorial integrity to great and small states alike. ([book=the-fourteen-points&ch=0&p=20](/read/?book=the-fourteen-points&ch=0&p=20))

**To Naturalized Citizens**: 3 kept of 3

- K: No man that does not see visions will ever realize any high hope or undertake any high enterprise. ([book=to-naturalized-citizens&ch=0&p=5](/read/?book=to-naturalized-citizens&ch=0&p=5))
- K: There is such a thing as a nation being so right that it does not need to convince others by force that it is right. ([book=to-naturalized-citizens&ch=0&p=6](/read/?book=to-naturalized-citizens&ch=0&p=6))
- K: There is such a thing as a man being too proud to fight. ([book=to-naturalized-citizens&ch=0&p=6](/read/?book=to-naturalized-citizens&ch=0&p=6))

**War Message to Congress**: 1 kept of 1

- K: The world must be made safe for democracy. Its peace must be planted upon the tested foundations of political liberty. ([book=war-message-to-congress&ch=1&p=4](/read/?book=war-message-to-congress&ch=1&p=4))

**The New Freedom**: 5 kept of 10

- S: American industry is not free, as once… (book=the-new-freedom&ch=0&p=35)
- S: Because the laws of this country do… (book=the-new-freedom&ch=0&p=35)
- K: No country can afford to have its prosperity originated by a small controlling class. ([book=the-new-freedom&ch=0&p=42](/read/?book=the-new-freedom&ch=0&p=42))
- K: The government, which was designed for the people, has got into the hands of bosses and their employers, the special interests. An invisible empire has been set up above the forms of democracy. ([book=the-new-freedom&ch=1&p=7](/read/?book=the-new-freedom&ch=1&p=7))
- K: The man who is swimming against the stream knows the strength of it. ([book=the-new-freedom&ch=3&p=3](/read/?book=the-new-freedom&ch=3&p=3))
- K: No student knows his subject. The most he knows is where and how to find out the things he does not know with regard to it. ([book=the-new-freedom&ch=4&p=29](/read/?book=the-new-freedom&ch=4&p=29))
- S: So, our honest politicians and our honorable… (book=the-new-freedom&ch=5&p=10)
- S: A great industrial nation is controlled by… (book=the-new-freedom&ch=7&p=66)
- K: We are at the parting of the ways. We have, not one or two or three, but many, established and formidable monopolies in the United States. ([book=the-new-freedom&ch=8&p=27](/read/?book=the-new-freedom&ch=8&p=27))
- S: If there are men in this country… (book=the-new-freedom&ch=11&p=30)

### Zachary Taylor

**Inaugural Address**: 0 kept of 1

- P: In conclusion I congratulate you, my fellow-citizens,… (book=inaugural-address-1849&ch=0&p=9)

### Zane Grey

**Riders of the Purple Sage**: 0 kept of 2

- S: For hand in glove with that power… (book=riders-of-the-purple-sage&ch=3&p=40)
- S: He called Tull a binder of women,… (book=riders-of-the-purple-sage&ch=14&p=104)

## B. The candidates, by author


### Andrew Dickson White: 0 kept of 2

- S: But it is a duty and a… (ebook 49212)
- S: The conduct of this pillar of the… (ebook 49212)

### William Wordsworth: 21 kept of 58

- S: And she hath smiles to earth unknown;… (ebook 8774)
- S: Pleasures newly found are sweet / When… (ebook 8774)
- K: Who is the happy Warrior? Who is he / Whom every Man in arms should wish to be? (*Poems in Two Volumes*; ebook 8774)
- K: I travell’d among unknown Men, / In Lands beyond the Sea; / Nor England! did I know till then / What love I bore to thee. (*Poems in Two Volumes*; ebook 8774)
- K: O Duty! if that name thou love / Who art a Light to guide, a Rod / To check the erring, and reprove; / Thou who art victory and law / When empty terrors overawe; / From vain temptations dost set free; / From strife and from despair; a glorious ministry. (*Poems in Two Volumes*; ebook 8774)
- K: Through no disturbance of my soul, / Or strong compunction in me wrought, / I supplicate for thy controul; / But in the quietness of thought: / Me this uncharter’d freedom tires; / I feel the weight of chance desires: / My hopes no more must change their name, / I long for a repose which ever is the same. (*Poems in Two Volumes*; ebook 8774)
- K: Stern Lawgiver! yet thou dost wear / The Godhead’s most benignant grace; / Nor know we any thing so fair / As is the smile upon thy face; / Flowers laugh before thee on their beds; / And Fragrance in thy footing treads; / Thou dost preserve the Stars from wrong; / And the most ancient Heavens through Thee are fresh and strong. (*Poems in Two Volumes*; ebook 8774)
- S: Himself he propp’d, his body, limbs, and… (ebook 8774)
- S: His words came feebly, from a feeble… (ebook 8774)
- F: Come, blessed barrier betwixt day and day,… (ebook 8774)
- S: Dear Child! dear Girl! that walkest with… (ebook 8774)
- S: Once did She hold the gorgeous East… (ebook 8774)
- K: Milton! thou should’st be living at this hour: / England hath need of thee: she is a fen / Of stagnant waters: altar, sword and pen, / Fireside, the heroic wealth of hall and bower, / Have forfeited their ancient English dower / Of inward happiness. We are selfish men; / Oh! raise us up, return to us again; / And give us manners, virtue, freedom, power. (*London, 1802*, 1802; ebook 8774)
- K: Thy soul was like a Star and dwelt apart: / Thou hadst a voice whose sound was like the sea; / Pure as the naked heavens, majestic, free, / So didst thou travel on life’s common way, / In chearful godliness; and yet thy heart / The lowliest duties on itself did lay. (*London, 1802*, 1802; ebook 8774)
- K: What do we gather hence but firmer faith / That every gift of noble origin / Is breathed upon by Hope’s perpetual breath; / That virtue and the faculties within / Are vital, and that riches are akin / To fear, to change, to cowardice, and death! (*These Times*, 1803; ebook 8774)
- S: Oh! for a single hour of that… (ebook 8774)
- S: A famous Man is Robin Hood, /… (ebook 8824)
- S: Yet was Rob Roy as wise as… (ebook 8824)
- S: Burn all the Statutes and their shelves:… (ebook 8824)
- K: For why?—because the good old Rule / Sufficeth them, the simple Plan, / That they should take who have the power, / And they should keep who can. (*Poems in Two Volumes*; ebook 8824)
- S: Whate’er betide, we’ll turn aside, / And… (ebook 8824)
- S: Let Beeves and home-bred Kine partake /… (ebook 8824)
- S: Much converse do I find in Thee,… (ebook 8824)
- S: His voice was buried among trees, /… (ebook 8824)
- K: My heart leaps up when I behold / A Rainbow in the sky: / So was it when my life began; / So is it now I am a Man; / So be it when I shall grow old, / Or let me die! (*Poems in Two Volumes*; ebook 8824)
- K: The Child is Father of the Man; / And I could wish my days to be / Bound each to each by natural piety. (*My Heart Leaps Up*, 1802; ebook 8824)
- S: Like an army defeated / The Snow… (ebook 8824)
- S: To be a Prodigal’s Favorite—then, worse truth,… (ebook 8824)
- K: I wandered lonely as a Cloud / That floats on high o’er Vales and Hills, / When all at once I saw a crowd / A host of dancing Daffodills; / Along the Lake, beneath the trees, / Ten thousand dancing in the breeze. (*Poems in Two Volumes*; ebook 8824)
- K: For oft when on my couch I lie / In vacant or in pensive mood, / They flash upon that inward eye / Which is the bliss of solitude, / And then my heart with pleasure fills, / And dances with the Daffodils. (*Poems in Two Volumes*; ebook 8824)
- F: Even yet thou art to me /… (ebook 8824)
- S: One have I mark’d, the happiest Guest… (ebook 8824)
- S: There, healthy as a Shepherd-boy, / As… (ebook 8824)
- S: With little here to do or see… (ebook 8824)
- S: Bright Flower, whose home is every where!… (ebook 8824)
- S: There do I find a never-failing store… (ebook 8824)
- K: Love had he found in huts where poor Men lie, / His daily Teachers had been Woods and Rills, / The silence that is in the starry sky, / The sleep that is among the lonely hills. (*Song at the Feast of Brougham Castle*, 1807; ebook 8824)
- K: There was a time when meadow, grove, and stream, / The earth, and every common sight, / To me did seem / Apparell’d in celestial light, / The glory and the freshness of a dream. (*Poems in Two Volumes*; ebook 8824)
- K: O joy! that in our embers / Is something that doth live, / That nature yet remembers / What was so fugitive! (*Poems in Two Volumes*; ebook 8824)
- K: For the human mind is capable of excitement without the application of gross and violent stimulants; and he must have a very faint perception of its beauty and dignity who does not know this, and who does not further know that one being is elevated above another in proportion as he possesses this capability. (*Lyrical Ballads, with Other Poems, 1800*; ebook 8905)
- S: For a multitude of causes unknown to… (ebook 8905)
- K: The eye it cannot chuse but see, / We cannot bid the ear be still; / Our bodies feel, where’er they be, / Against, or with our will. (*Expostulation and Reply*, 1798; ebook 8905)
- K: Nor less I deem that there are powers / Which of themselves our minds impress, / That we can feed this mind of ours / In a wise passiveness. (*Expostulation and Reply*, 1798; ebook 8905)
- S: Instructed that true knowledge leads to love,… (ebook 8905)
- S: Some mighty gulph of separation past, /… (ebook 8905)
- K: If I these thoughts may not prevent, / If such be of my creed the plan, / Have I not reason to lament / What man has made of man? (*Lines Written in Early Spring*, 1798; ebook 8905)
- S: Perhaps, with head and heels on fire,… (ebook 8905)
- S: The arbour does its own condition tell,… (ebook 8912)
- K: One lesson, Shepherd, let us two divide, / Taught both by what she shews, and what conceals, / Never to blend our pleasure or our pride / With sorrow of the meanest thing that feels. (*Hart-leap Well*; ebook 8912)
- S: And they were butterflies to wheel about… (ebook 8912)
- S: Now ye who willingly have heard /… (ebook 8912)
- S: No Mate, no comrade Lucy knew; /… (ebook 8912)
- S: O’er rough and smooth she trips along,… (ebook 8912)
- S: For him, a Youth to whom was… (ebook 8912)
- S: Yet sometimes when the secret cup /… (ebook 8912)
- S: A lovelier flower / On earth was… (ebook 8912)
- S: The stars of midnight shall be dear… (ebook 8912)
- S: Physician art thou? One, all eyes, /… (ebook 8912)

### William Whewell: 5 kept of 51

- S: We have thus seen that in Mineralogy,… (ebook 69093)
- K: The antithesis of Sense and Ideas is the foundation of the Philosophy of Science. No knowledge can exist without the union, no philosophy without the separation, of these two elements. (*Novum organon renovatum*; ebook 69764)
- S: The Sensations are the Objective, the Ideas… (ebook 69764)
- K: Truths once obtained by legitimate Induction are Facts: these Facts may be again connected, so as to produce higher truths: and thus we advance to Successive Generalizations. (*Novum organon renovatum*; ebook 69764)
- S: Truths obtained by Induction are made compact… (ebook 69764)
- K: In Deductive Reasoning, we cannot have any truth in the conclusion which is not virtually contained in the premises. (*Novum organon renovatum*; ebook 69764)
- S: In order to acquire any exact and… (ebook 69764)
- S: Form or Figure is space limited by… (ebook 69764)
- S: The Perception of Time involves a constant… (ebook 69764)
- S: The Idea of Cause is expressed for… (ebook 69764)
- S: The Science of Statics depends upon the… (ebook 69764)
- S: We necessarily perceive bodies as without us;… (ebook 69764)
- S: Secondary Qualities are not extended but intensive:… (ebook 69764)
- S: The Sight cannot decompose a compound colour… (ebook 69764)
- S: The solution is, that we do not… (ebook 69764)
- S: Attractions take place between bodies, Affinities between… (ebook 69764)
- S: The governing principles of Chemical Affinity are,… (ebook 69764)
- S: All hypotheses respecting the manner in which… (ebook 69764)
- S: We collect individuals into Kinds by applying… (ebook 69764)
- S: The Diataxis, or Plan of the System,… (ebook 69764)
- S: A Natural System is one which attempts… (ebook 69764)
- S: Natural Groups are best described, not by… (ebook 69764)
- S: A Natural Group is steadily fixed, though… (ebook 69764)
- S: The Diagnosis, or Scheme of the Characters,… (ebook 69764)
- S: It has been proved by the biological… (ebook 69764)
- S: Life is a System of Vital Forces;… (ebook 69764)
- S: The Assumption of a Final Cause in… (ebook 69764)
- S: The Idea of living beings as subject… (ebook 69764)
- S: The Palætiological Sciences depend upon the Idea… (ebook 69764)
- S: There are, in the Palætiological Sciences, two… (ebook 69764)
- S: The Catastrophist constructs Theories, the Uniformitarian demolishes… (ebook 69764)
- S: In each of the Palætiological Sciences, we… (ebook 69764)
- S: The Palætiological Sciences point backwards with lines… (ebook 69764)
- S: THE two processes by which Science is… (ebook 69764)
- K: Discovery depends upon the previous cultivation or natural clearness of the appropriate Idea, and therefore no discovery is the work of accident. (*Novum organon renovatum*; ebook 69764)
- K: Facts are the materials of science, but all Facts involve Ideas. Since in observing Facts, we cannot exclude Ideas, we must, for the purposes of science, take care that the Ideas are clear and rigorously applied. (*Novum organon renovatum*; ebook 69764)
- S: Because the rule prevails, it includes all… (ebook 69764)
- S: In the former class all the additional… (ebook 69764)
- S: Brute animals have a practical knowledge of… (ebook 69764)
- S: In the Ancient Period of Sciences, Technical… (ebook 69764)
- S: In framing scientific terms, the appropriation of… (ebook 69764)
- S: When common words are appropriated as technical… (ebook 69764)
- S: When common words are appropriated as technical… (ebook 69764)
- S: It is better to form new words… (ebook 69764)
- S: Terms must be constructed and appropriated so… (ebook 69764)
- S: New terms and changes of terms, which… (ebook 69764)
- S: Terms which imply theoretical views are admissible,… (ebook 69764)
- S: If terms are systematically good, they are… (ebook 69764)
- S: The fundamental terms of a system of… (ebook 69764)
- S: In the composition and inflexion of technical… (ebook 69764)
- S: When alterations in technical terms become necessary,… (ebook 69764)

### Percy Bysshe Shelley: 9 kept of 11

- K: Hell is a city much like London— / A populous and a smoky city; / There are all sorts of people undone, / And there is little or no fun done; / Small justice shown, and still less pity. (*Peter Bell the Third*, 1819; ebook 4697)
- S: A sensitive plant in a garden grew,… (ebook 70189)
- S: Let us bring the question to the… (ebook 5428)
- K: If it be proved that the world is ruled by a Divine Power, no inference necessarily can be drawn from that circumstance in favour of a future state. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: It is probable that what we call thought is not an actual being, but no more than the relation between certain parts of that infinitely varied mass, of which the rest of the universe is composed, and which ceases to exist so soon as those parts change their position with regard to each other. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: A story of particular facts is as a mirror which obscures and distorts that which should be beautiful: poetry is a mirror which makes beautiful that which is distorted. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: A poet is a nightingale, who sits in darkness and sings to cheer its own solitude with sweet sounds; his auditors are as men entranced by the melody of an unseen musician, who feel that they are moved and softened, yet know not whence or why. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: Every epoch, under names more or less specious, has deified its peculiar errors; Revenge is the naked idol of the worship of a semi-barbarous age; and Self-deceit is the veiled image of unknown evil, before which luxury and satiety lie prostrate. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: Our sympathy in tragic fiction depends on this principle; tragedy delights by affording a shadow of the pleasure which exists in pain. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: The pleasure that is in sorrow is sweeter than the pleasure of pleasure itself. (*A Defence of Poetry and Other Essays*; ebook 5428)
- K: Poetry is the record of the best and happiest moments of the happiest and best minds. (*A Defence of Poetry and Other Essays*; ebook 5428)

### James Clerk Maxwell: 8 kept of 31

- S: The aim of an experiment of illustration… (ebook 4908)
- K: The educational value of such experiments is often inversely proportional to the complexity of the apparatus. (*Five of Maxwell's Papers*; ebook 4908)
- K: The student who uses home-made apparatus, which is always going wrong, often learns more than one who has the use of carefully adjusted instruments, to which he is apt to trust, and which he dares not take to pieces. (*Five of Maxwell's Papers*; ebook 4908)
- S: This habit of recognising principles amid the… (ebook 4908)
- S: We must then make these measurements, and… (ebook 4908)
- S: But we have no right to think… (ebook 4908)
- S: I might bring forward instances gathered from… (ebook 4908)
- S: We have thus learned that the interior… (ebook 4908)
- S: On that paper the never-resting heart of… (ebook 4908)
- S: The new methods of measuring forces were… (ebook 4908)
- S: It is to Gauss, to the Magnetic… (ebook 4908)
- K: There is no more powerful method for introducing knowledge into the mind than that of presenting it in as many different ways as we can. When the ideas, after entering through different gateways, effect a junction in the citadel of the mind, the position they occupy becomes impregnable. (*Five of Maxwell's Papers*; ebook 4908)
- K: It is therefore natural to expect that the knowledge of physical science obtained by the combined use of mathematical analysis and experimental research will be of a more solid, available, and enduring kind than that possessed by the mere mathematician or the mere experimenter. (*Five of Maxwell's Papers*; ebook 4908)
- S: But when we have overcome these difficulties,… (ebook 4908)
- S: Now in the case of study, a… (ebook 4908)
- K: This is the reason why a man whose soul is in his work always makes more progress than one whose aim is something not immediately connected with his occupation. In the latter case the very motive of which he makes use to stimulate his flagging powers becomes the means of distracting his mind from the work before him. (*Five of Maxwell's Papers*; ebook 4908)
- S: Hence though some of us may, I… (ebook 4908)
- K: It is true that the history of science is very different from the science of history. (*Five of Maxwell's Papers*; ebook 4908)
- S: The men whose names are found in… (ebook 4908)
- S: We recognise them as men like ourselves,… (ebook 4908)
- S: But the history of science is not… (ebook 4908)
- K: The history of the development, whether normal or abnormal, of ideas is of all subjects that in which we, as thinking men, take the deepest interest. (*Five of Maxwell's Papers*; ebook 4908)
- S: Two theories of the constitution of bodies… (ebook 4908)
- S: This method of dealing with groups of… (ebook 4908)
- S: If the actual history of Science had… (ebook 4908)
- S: This method, in the hands of Green,… (ebook 4908)
- S: In the second place it is not… (ebook 4908)
- S: By what process of evolution the philosophers… (ebook 4908)
- S: But what if these molecules, indestructible as… (ebook 4908)
- K: It has been asserted that metaphysical speculation is a thing of the past, and that physical science has extirpated it. (*Five of Maxwell's Papers*; ebook 4908)
- S: The discussion of the categories of existence,… (ebook 4908)

### Samuel Taylor Coleridge: 24 kept of 72

- K: He holds him with his glittering eye— / The Wedding-Guest stood still, / And listens like a three years’ child: / The Mariner hath his will. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: The bride hath paced into the hall,… (ebook 11101)
- K: And now there came both mist and snow, / And it grew wondrous cold: / And ice, mast-high, came floating by, / As green as emerald. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- K: The ice was here, the ice was there, / The ice was all around: / It cracked and growled, and roared and howled, / Like noises in a swound! (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: At length did cross an Albatross, /… (ebook 11101)
- S: God save thee, ancient Mariner! / From… (ebook 11101)
- S: And I had done a hellish thing,… (ebook 11101)
- K: The very deep did rot: O Christ! / That ever this should be! / Yea, slimy things did crawl with legs / Upon the slimy sea. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- F: Instead of the cross, the Albatross /… (ebook 11101)
- S: I bit my arm, I sucked the… (ebook 11101)
- S: Hither to work us weal; / Without… (ebook 11101)
- S: Her lips were red, her looks were… (ebook 11101)
- S: The naked hulk alongside came, / And… (ebook 11101)
- S: We listened and looked sideways up! /… (ebook 11101)
- S: The stars were dim, and thick the… (ebook 11101)
- S: One after one, by the star-dogged Moon,… (ebook 11101)
- K: The many men, so beautiful! / And they all dead did lie: / And a thousand thousand slimy things / Lived on; and so did I. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: An orphan’s curse would drag to hell… (ebook 11101)
- S: Beyond the shadow of the ship, /… (ebook 11101)
- S: Within the shadow of the ship /… (ebook 11101)
- S: The selfsame moment I could pray; /… (ebook 11101)
- F: Oh sleep! it is a gentle thing,… (ebook 11101)
- S: It ceased; yet still the sails made… (ebook 11101)
- S: The spirit who bideth by himself /… (ebook 11101)
- S: The other was a softer voice, /… (ebook 11101)
- S: Is this the hill? is this the… (ebook 11101)
- K: This seraph-band, each waved his hand, / No voice did they impart— / No voice; but oh! the silence sank / Like music on my heart. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: Brown skeletons of leaves that lag /… (ebook 11101)
- S: ‘Ha! ha!’ quoth he, ‘full plain I… (ebook 11101)
- K: I pass, like night, from land to land; / I have strange power of speech; / That moment that his face I see, / I know the man that must hear me: / To him my tale I teach. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: Sir Leoline, the Baron rich, / Hath… (ebook 11101)
- K: The night is chill, the cloud is gray: / ’T is a month before the month of May, / And the Spring comes slowly up this way. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: There is not wind enough in the… (ebook 11101)
- S: I guess, ’twas frightful there to see… (ebook 11101)
- S: But they without its light can see… (ebook 11101)
- S: Beneath the lamp the lady bowed, /… (ebook 11101)
- S: Amid the jagged shadows / Of mossy… (ebook 11101)
- K: But this she knows, in joys and woes, / That saints will aid if men will call: / For the blue sky bends over all! (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: But never either found another / To… (ebook 11101)
- S: Perhaps ’tis pretty to force together /… (ebook 11101)
- K: So twice five miles of fertile ground / With walls and towers were girdled round: / And here were gardens bright with sinuous rills, / Where blossomed many an incense-bearing tree; / And here were forests ancient as the hills, / Enfolding sunny spots of greenery. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: And from this chasm, with ceaseless turmoil… (ebook 11101)
- K: Five miles meandering with a mazy motion / Through wood and dale the sacred river ran, / Then reached the caverns measureless to man, / And sank in tumult to a lifeless ocean: / And ’mid this tumult Kubla heard from far / Ancestral voices prophesying war! (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: The shadow of the dome of pleasure… (ebook 11101)
- K: It was a miracle of rare device, / A sunny pleasure-dome with caves of ice! (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: Thou rising Sun! thou blue rejoicing Sky!… (ebook 11101)
- S: It were a vain endeavour, / Though… (ebook 11101)
- K: O Lady! we receive but what we give, / And in our life alone does Nature live: / Ours is her wedding garment, ours her shroud! (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: Than that inanimate cold world allowed /… (ebook 11101)
- S: Verse, a breeze mid blossoms straying, /… (ebook 11101)
- S: Where no hope is, life ’s a… (ebook 11101)
- K: All Nature seems at work. Slugs leave their lair— / The bees are stirring—birds are on the wing— / And Winter slumbering in the open air, / Wears on his smiling face a dream of Spring! / And I the while, the sole unbusy thing, / Nor honey make, nor pair, nor build, nor sing. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- K: Bloom, O ye amaranths! bloom for whom ye may, / For me ye bloom not! Glide, rich streams, away! / With lips unbrightened, wreathless brow, I stroll: / And would you learn the spells that drowse my soul? / Work without Hope draws nectar in a sieve, / And Hope without an object cannot live. (*Coleridge's Ancient Mariner and Select Poems*; ebook 11101)
- S: Stop, Christian passer-by!—Stop, child of God, /… (ebook 11101)
- S: The Bridegroom’s doors are opened wide, /… (ebook 151)
- S: The ship was cheered, the harbour cleared,… (ebook 151)
- S: Higher and higher every day, / Till… (ebook 151)
- S: In mist or cloud, on mast or… (ebook 151)
- K: He prayeth best, who loveth best / All things both great and small; / For the dear God who loveth us / He made and loveth all. (*The Rime of the Ancient Mariner*; ebook 151)
- K: It sounds like stories from the land of spirits, / If any man obtain that which he merits, / Or any merit that which he obtains. (*Confessions of an Inquiring Spirit and Some Miscellaneous Pieces*, 1809; ebook 2575)
- K: Experience informs us that the first defence of weak minds is to recriminate. (*Biographia Literaria*; ebook 6081)
- K: Indignation at literary wrongs I leave to men born under happier stars. I cannot afford it. (*Biographia Literaria*; ebook 6081)
- S: In the present instance the appropriation has… (ebook 6081)
- K: In the perusal of philosophical works I have been greatly benefited by a resolve, which, in the antithetic form and with the allowed quaintness of an adage or maxim, I have been accustomed to word thus: until you understand a writer’s ignorance, presume yourself ignorant of his understanding. (*Biographia Literaria*; ebook 6081)
- S: During the act of knowledge itself, the… (ebook 6081)
- K: The primary Imagination I hold to be the living power and prime agent of all human perception, and as a repetition in the finite mind of the eternal act of creation in the infinite I AM. (*Biographia Literaria*; ebook 6081)
- S: The fancy is indeed no other than… (ebook 6081)
- S: During the first year that Mr. Wordsworth… (ebook 6081)
- K: No man was ever yet a great poet, without being at the same time a profound philosopher. (*Biographia Literaria*; ebook 6081)
- K: In poetry, in which every line, every phrase, may pass the ordeal of deliberation and deliberate choice, it is possible, and barely possible, to attain that ultimatum which I have ventured to propose as the infallible test of a blameless style; namely: its untranslatableness in words of the same language without injury to the meaning. (*Biographia Literaria*; ebook 6081)
- K: An instinctive taste teaches men to build their churches in flat countries with spire-steeples, which, as they cannot be referred to any other object, point, as with silent finger, to the sky and stars, and sometimes, when they reflect the brazen light of a rich though rainy sun-set, appear like a pyramid of flame burning heavenward. (*Biographia Literaria*, 1809; ebook 6081)
- S: And this reft house is that, the… (ebook 6081)

### George Henry Lewes: 7 kept of 18

- S: In the development of the great series… (ebook 10420)
- S: In like manner, in the development of… (ebook 10420)
- K: Literature is at once the cause and the effect of social progress. It deepens our natural sensibilities, and strengthens by exercise our intellectual capacities. (*The Principles of Success in Literature*, 1865; ebook 10420)
- K: Philosophy and Art both render the invisible visible by imagination. (*The Principles of Success in Literature*, 1865; ebook 10420)
- S: If this brief exposition has carried the… (ebook 10420)
- S: Our native susceptibilities and acquired tastes determine… (ebook 10420)
- K: Genius is rarely able to give any account of its own processes. (*The Principles of Success in Literature*, 1865; ebook 10420)
- K: It is always understood as an expression of condemnation when anything in Literature or Art is said to be done for effect; and yet to produce an effect is the aim and end of both. (*The Principles of Success in Literature*, 1865; ebook 10420)
- S: It is impossible to deny that dishonest… (ebook 10420)
- S: There is no good Dictionary, not even… (ebook 10420)
- S: It is visible in the publication of… (ebook 10420)
- K: A man must be himself convinced if he is to convince others. The prophet must be his own disciple, or he will make none. Enthusiasm is contagious: belief creates belief. (*The Principles of Success in Literature*, 1865; ebook 10420)
- K: There are many justifications of silence; there can be none of insincerity. (*The Principles of Success in Literature*, 1865; ebook 10420)
- S: Why should I pretend to an erudition… (ebook 10420)
- K: Except in the rare cases of great dynamic thinkers whose thoughts are as turning-points in the history of our race, it is by Style that writers gain distinction, by Style they secure their immortality. (*The Principles of Success in Literature*, 1865; ebook 10420)
- S: The first obligation of Simplicity is that… (ebook 10420)
- S: The selective instinct of the artist tells… (ebook 10420)
- S: Simplicity of structure means organic unity, whether… (ebook 10420)

### Henry Wadsworth Longfellow: 30 kept of 87

- S: It was the schooner Hesperus, / That… (ebook 9080)
- S: O father! I see a gleaming light,… (ebook 9080)
- S: And fast through the midnight dark and… (ebook 9080)
- S: Such was the wreck of the Hesperus,… (ebook 9080)
- K: Under a spreading chestnut-tree / The village smithy stands; / The smith, a mighty man is he, / With large and sinewy hands; / And the muscles of his brawny arms / Are strong as iron bands. (*The Children's Own Longfellow*; ebook 9080)
- K: His hair is crisp, and black, and long, / His face is like the tan; / His brow is wet with honest sweat, / He earns whate’er he can, / And looks the whole world in the face, / For he owes not any man. (*The Children's Own Longfellow*; ebook 9080)
- K: Toiling,—rejoicing,—sorrowing, / Onward through life he goes; / Each morning sees some task begin, / Each evening sees it close; / Something attempted, something done, / Has earned a night’s repose. (*The Children's Own Longfellow*; ebook 9080)
- K: This is the forest primeval. The murmuring pines and the hemlocks, / Bearded with moss, and in garments green, indistinct in the twilight, / Stand like Druids of eld, with voices sad and prophetic, / Stand like harpers hoar, with beards that rest on their bosoms. (*The Children's Own Longfellow*; ebook 9080)
- S: Thus dwelt together in love these simple… (ebook 9080)
- S: When she had passed, it seemed like… (ebook 9080)
- K: Silently one by one, in the infinite meadows of heaven, / Blossomed the lovely stars, the forget-me-nots of the angels. (*The Children's Own Longfellow*; ebook 9080)
- S: Paddles none had Hiawatha, / Paddles none… (ebook 9080)
- S: Straight into the river Kwasind / Plunged… (ebook 9080)
- S: You are but the pike, Kenozha, /… (ebook 9080)
- S: O ye sea-gulls! O my brothers! /… (ebook 9080)
- S: Three whole days and nights alternate /… (ebook 9080)
- S: Build me straight, O worthy Master! /… (ebook 9080)
- S: And see! she stirs! / She starts,—she… (ebook 9080)
- S: Sail forth into the sea of life,… (ebook 9080)
- K: Thou, too, sail on, O Ship of State! / Sail on, O UNION, strong and great! / Humanity with all its fears, / With all the hopes of future years, / Is hanging breathless on thy fate! (*The Children's Own Longfellow*; ebook 9080)
- S: Build on, and make thy castles high… (ebook 9080)
- K: Listen, my children, and you shall hear / Of the midnight ride of Paul Revere, / On the eighteenth of April, in Seventy-five; / Hardly a man is now alive / Who remembers that famous day and year. (*The Children's Own Longfellow*; ebook 9080)
- S: A Theologian, from the school / Of… (ebook 25153)
- K: All things come round to him who will but wait. (*Tales of a Wayside Inn*; ebook 25153)
- S: On the ship-rails he could stand, /… (ebook 25153)
- S: A town that boasts inhabitants like me… (ebook 25153)
- K: Between the dark and the daylight, / When the night is beginning to lower, / Comes a pause in the day’s occupations, / That is known as the Children’s Hour. (*Tales of a Wayside Inn*; ebook 25153)
- S: I hear in the chamber above me… (ebook 25153)
- K: Not enjoyment, and not sorrow, / Is our destined end or way; / But to act, that each to-morrow / Find us farther than to-day. (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- K: Footprints, that perhaps another, / Sailing o’er life’s solemn main, / A forlorn and shipwrecked brother, / Seeing, shall take heart again. (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- W: Oh, not in cruelty, not in wrath,… (ebook 78406)
- K: Oh, fear not in a world like this, / And thou shalt know ere long, / Know how sublime a thing it is / To suffer and be strong. (*The Light of Stars*, 1839; ebook 78406)
- S: Spake full well, in language quaint and… (ebook 78406)
- S: And the hooded clouds, like friars, /… (ebook 78406)
- S: Thus, seamed with many scars, / Bursting… (ebook 78406)
- K: I like that ancient Saxon phrase, which calls / The burial-ground God’s-Acre! It is just; / It consecrates each grave within its walls, / And breathes a benison o’er the sleeping dust. (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- S: This is the place. Stand still, my… (ebook 78406)
- W: Emigravit is the inscription on the tombstone… (ebook 78406)
- K: I stood on the bridge at midnight, / As the clocks were striking the hour, / And the moon rose o’er the city, / Behind the dark church-tower. (*The Bridge*, 1845; ebook 78406)
- K: The shades of night were falling fast, / As through an Alpine village passed / A youth, who bore, ’mid snow and ice, / A banner, with the strange device, / Excelsior! (*Excelsior*, 1842; ebook 78406)
- S: In happy homes he saw the light… (ebook 78406)
- S: Dark lowers the tempest overhead, / The… (ebook 78406)
- S: A traveller, by the faithful hound, /… (ebook 78406)
- K: I shot an arrow into the air, / It fell to earth, I knew not where; / For, so swiftly it flew, the sight / Could not follow it in its flight. (*The Arrow and the Song*, 1845; ebook 78406)
- K: Long, long afterward, in an oak / I found the arrow, still unbroke; / And the song, from beginning to end, / I found again in the heart of a friend. (*The Arrow and the Song*; ebook 78406)
- S: Come, read to me some poem, /… (ebook 78406)
- S: Not from the grand old masters, /… (ebook 78406)
- S: Stars of the summer night! / Far… (ebook 78406)
- S: Dreams of the summer night! / Tell… (ebook 78406)
- F: Hyp. For many reasons. First and foremost,… (ebook 78406)
- K: Talk not of wasted affection, affection never was wasted; If it enrich not the heart of another, its waters, returning Back to their springs, like the rain, shall fill them full of refreshment; That which the fountain sends forth returns again to the fountain. (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- K: Sorrow and silence are strong, and patient endurance is godlike. (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- S: Till my soul is full of longing… (ebook 78406)
- K: Let us be patient! These severe afflictions / Not from the ground arise, / But oftentimes celestial benedictions / Assume this dark disguise. (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- S: In that great cloister’s stillness and seclusion,… (ebook 78406)
- K: All are architects of Fate, / Working in these walls of Time; / Some with massive deeds and great, / Some with ornaments of rhyme. (*The Builders*, 1850; ebook 78406)
- K: Nothing useless is, or low; / Each thing in its place is best; / And what seems but idle show, / Strengthens and supports the rest. (*The Builders*, 1850; ebook 78406)
- K: God sent his Singers upon earth / With songs of sadness and of mirth, / That they might touch the hearts of men, / And bring them back to heaven again. (*The Singers*, 1850; ebook 78406)
- S: O holy trust! O endless sense of… (ebook 78406)
- S: From the wall into the sky, /… (ebook 78406)
- F: Elsie. The grave itself is but a… (ebook 78406)
- S: All nature, he holds, is a respiration… (ebook 78406)
- S: Ewa-yea! my little owlet! / Who is… (ebook 78406)
- S: From the Master of Life descending, /… (ebook 78406)
- K: Big words do not smite like war-clubs, / Boastful breath is not a bow-string, / Taunts are not so sharp as arrows, / Deeds are better things than words are, / Actions mightier than boastings! (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- P: As unto the bow the cord is,… (ebook 78406)
- S: He is dead, the sweet musician! /… (ebook 78406)
- S: If the great Captain of Plymouth is… (ebook 78406)
- S: It was wrong, I acknowledge; for it… (ebook 78406)
- S: He is a little chimney, and heated… (ebook 78406)
- K: Our ingress into the world / Was naked and bare; / Our progress through the world / Is trouble and care; / Our egress from the world / Will be nobody knows where: / But if we do well here, / We shall do well there; / And I could tell you no more, / Should I preach a whole year! (*The poetical works of Henry Wadsworth Longfellow*; ebook 78406)
- K: Three Silences there are; the first of speech, / The second of desire, the third of thought; / This is the lore a Spanish monk, distraught / With dreams and visions, was the first to teach. (*The Three Silences of Molinos*, 1878; ebook 78406)
- S: He speaketh not; and yet there lies… (ebook 78406)
- K: Turn, turn, my wheel! All things must change / To something new, to something strange; / Nothing that is can pause or stay; / The moon will wax, the moon will wane, / The mist and cloud will turn to rain, / The rain to mist and cloud again, / To-morrow be to-day. (*Kéramos*, 1878; ebook 78406)
- S: What land is this? Yon pretty town… (ebook 78406)
- S: O Palissy! within thy breast / I… (ebook 78406)
- S: Art is the child of Nature; yes,… (ebook 78406)
- S: The trees are white with dust, that… (ebook 78406)
- K: A boy’s will is the wind’s will, / And the thoughts of youth are long, long thoughts. (*My Lost Youth*, 1858; ebook 78406)
- K: Whene’er a noble deed is wrought, / Whene’er is spoken a noble thought, / Our hearts, in glad surprise, / To higher levels rise. (*Santa Filomena*, 1857; ebook 78406)
- S: A Lady with a Lamp shall stand… (ebook 78406)
- K: Ye are better than all the ballads / That ever were sung or said; / For ye are living poems, / And all the rest are dead. (*Children*, 1858; ebook 78406)
- S: Simon Danz has come home again, /… (ebook 78406)
- S: She knew the lifelong martyrdom, / The… (ebook 78406)
- S: O Bells of San Blas, in vain… (ebook 78406)
- N: Though the mills of God grind slowly,… (ebook 78406)
- N: I know a maiden fair to see,… (ebook 78406)

### Thomas Henry Huxley: 7 kept of 21

- S: The man-like Apes, the history of whose… (ebook 40257)
- S: Sound knowledge respecting the habits and mode… (ebook 40257)
- K: The question of questions for mankind—the problem which underlies all others, and is more deeply interesting than any other—is the ascertainment of the place which Man occupies in nature and of his relations to the universe of things. (*Man's Place in Nature, and Other Essays*; ebook 40257)
- S: But, in every age, one or two… (ebook 40257)
- S: In a well-worn metaphor, a parallel is… (ebook 40257)
- K: History shows that the human mind, fed by constant accessions of knowledge, periodically grows too large for its theoretical coverings, and bursts them asunder to appear in new habiliments, as the feeding and growing grub, at intervals, casts its too narrow skin and assumes another, itself but temporary. (*Man's Place in Nature, and Other Essays*; ebook 40257)
- S: Truly the imago state of Man seems… (ebook 40257)
- S: A skin of some dimension was cast… (ebook 40257)
- K: It is a truth of very wide, if not of universal, application, that every living creature commences its existence under a form different from, and simpler than, that which it eventually attains. (*Man's Place in Nature, and Other Essays*; ebook 40257)
- S: These examples might be greatly multiplied, but… (ebook 40257)
- S: Thus, even in the important matter of… (ebook 40257)
- S: Whatever part of the animal fabric—whatever series… (ebook 40257)
- S: As if to demonstrate, by a striking… (ebook 40257)
- S: So far as cerebral structure goes, therefore,… (ebook 40257)
- S: But if Man be separated by no… (ebook 40257)
- S: But the geologist is right; and due… (ebook 40257)
- K: The method of scientific investigation is nothing but the expression of the necessary mode of working of the human mind. (*Man's Place in Nature, and Other Essays*; ebook 40257)
- K: Extinguished theologians lie about the cradle of every science as the strangled snakes beside that of Hercules, and history records that whenever science and dogmatism have been fairly opposed, the latter has been forced to retire from the lists, bleeding and crushed, if not annihilated; scotched, if not slain. (*Man's Place in Nature, and Other Essays*; ebook 40257)
- K: But orthodoxy is the Bourbon of the world of thought. (*Man's Place in Nature, and Other Essays*; ebook 40257)
- K: Scientific men get an awkward habit—no, I won’t call it that, for it is a valuable habit—of believing nothing unless there is evidence for it; and they have a way of looking upon belief which is not based upon evidence, not only as illogical, but as immoral. (*Lectures and Essays*; ebook 16474)
- P: In fact, M. Comte’s philosophy, in practice,… (ebook 16474)

### Joseph Addison: 20 kept of 45

- S: That nothing is capable of being well… (ebook 2791)
- K: A man that has a taste of music, painting, or architecture, is like one that has another sense, when compared with such as have no relish of those arts. (*Essays and Tales*; ebook 2791)
- K: But of all the diversions of life, there is none so proper to fill up its empty spaces as the reading of useful and entertaining authors. (*Essays and Tales*; ebook 2791)
- K: If men of eminence are exposed to censure on one hand, they are as much liable to flattery on the other. If they receive reproaches which are not due to them, they likewise receive praises which they do not deserve. (*Essays and Tales*; ebook 2791)
- K: Man is subject to innumerable pains and sorrows by the very condition of humanity, and yet, as if Nature had not sown evils enough in life, we are continually adding grief to grief, and aggravating the common calamity by our cruel treatment of one another. (*Essays and Tales*; ebook 2791)
- K: Good-nature is more agreeable in conversation than wit, and gives a certain air to the countenance which is more amiable than beauty. (*Essays and Tales*; ebook 2791)
- K: Pursuant to those passages in Holy Scripture, I have somewhere met with the epitaph of a charitable man, which has very much pleased me. I cannot recollect the words, but the sense of it is to this purpose: What I spent I lost; what I possessed is left to others; what I gave away remains with me. (*Essays and Tales*; ebook 2791)
- N: Should the whole frame of nature round… (ebook 2791)
- P: The Lord my pasture shall prepare, /… (ebook 2791)
- K: I consider an Human Soul without Education like Marble in the Quarry, which shews none of its inherent Beauties, till the Skill of the Polisher fetches out the Colours, makes the Surface shine, and discovers every ornamental Cloud, Spot, and Vein that runs through the Body of it. (*The Spectator*, 1711; ebook 11010)
- K: What Sculpture is to a Block of Marble, Education is to a Human Soul. (*The Spectator*, 1711; ebook 11010)
- K: There are many more shining Qualities in the Mind of Man, but there is none so useful as Discretion; it is this indeed which gives a Value to all the rest, which sets them at work in their proper Times and Places, and turns them to the Advantage of the Person who is possessed of them. (*The Spectator*, 1711; ebook 11010)
- S: The discreet Man finds out the Talents… (ebook 11010)
- S: Though a Man has all other Perfections,… (ebook 11010)
- K: At the same time that I think Discretion the most useful Talent a Man can be Master of, I look upon Cunning to be the Accomplishment of little, mean, ungenerous Minds. (*The Spectator*, 1711; ebook 11010)
- K: Discretion is the Perfection of Reason, and a Guide to us in all the Duties of Life; Cunning is a kind of Instinct, that only looks out after our immediate Interest and Welfare. (*The Spectator*, 1711; ebook 11010)
- K: In short Cunning is only the Mimick of Discretion, and may pass upon weak Men, in the same manner as Vivacity is often mistaken for Wit, and Gravity for Wisdom. (*The Spectator*, 1711; ebook 11010)
- S: The Cast of Mind which is natural… (ebook 11010)
- S: In a word, his Hopes are full… (ebook 11010)
- K: Meer Bashfulness without Merit is awkward; and Merit without Modesty, insolent. But modest Merit has a double Claim to Acceptance, and generally meets with as many Patrons as Beholders. (*The Spectator*, 1711; ebook 11010)
- K: A just and reasonable Modesty does not only recommend Eloquence, but sets off every great Talent which a Man can be possessed of. (*The Spectator*, 1711; ebook 11010)
- K: Modesty is not only an Ornament, but also a Guard to Virtue. (*The Spectator*, 1711; ebook 11010)
- K: A Man must be excessively stupid, as well as uncharitable, who believes that there is no Virtue but on his own Side, and that there are not Men as honest as himself who may differ from him in Political Principles. (*The Spectator*, 1711; ebook 11010)
- S: Were not this Desire of Fame very… (ebook 11010)
- K: Ambition raises a secret Tumult in the Soul, it inflames the Mind, and puts it into a violent Hurry of Thought: It is still reaching after an empty imaginary Good, that has not in it the Power to abate or satisfy it. (*The Spectator*, 1711; ebook 11010)
- K: A true Critick ought to dwell rather upon Excellencies than Imperfections, to discover the concealed Beauties of a Writer, and communicate to the World such things as are worth their Observation. (*The Spectator*, 1711; ebook 11010)
- S: This Part dwelt so much upon my… (ebook 11010)
- K: Death only closes a Man’s Reputation, and determines it as good or bad. (*The Spectator*, 1711; ebook 11010)
- K: Mirth is like a Flash of Lightning, that breaks thro a Gloom of Clouds, and glitters for a Moment; Chearfulness keeps up a kind of Day-light in the Mind, and fills it with a steady and perpetual Serenity. (*The Spectator*, 1711; ebook 11010)
- S: I sent for you, that you might… (ebook 31592)
- S: Oh, Portius! is there not some chosen… (ebook 31592)
- S: Sem. The more I see the wonders… (ebook 31592)
- F: Syph. ’Tis pride, rank pride, and haughtiness… (ebook 31592)
- F: Jub. Better to die ten thousand thousand… (ebook 31592)
- S: The glowing dames of Zama’s royal court… (ebook 31592)
- F: Jub. ’Tis not a set of features,… (ebook 31592)
- S: Great Pompey’s shade complains that we are… (ebook 31592)
- S: Syph. Young men soon give, and soon… (ebook 31592)
- F: Por. Marcus, the friendships of the world… (ebook 31592)
- F: Por. When love’s well-timed, ’tis not a… (ebook 31592)
- S: Por. To my confusion and eternal grief,… (ebook 31592)
- S: Cato. Forbear, Sempronius!—see they suffer death, /… (ebook 31592)
- S: I will indulge my sorrows, and give… (ebook 31592)
- S: Cato. Curse on his virtues! they’ve undone… (ebook 31592)
- S: Thanks to the gods, my boy has… (ebook 31592)

### Samuel Butler (poet): 0 kept of 1

- S: He knows what’s what, and that’s as… (ebook 19610)

### William Blake: 31 kept of 69

- S: How sweet I roamed from field to… (ebook 79363)
- S: He loves to sit and hear me… (ebook 79363)
- S: Like a fiend in a cloud, /… (ebook 79363)
- S: How have you left the ancient love… (ebook 79363)
- S: And I made a rural pen, /… (ebook 79363)
- S: The sun does arise, / And make… (ebook 79363)
- S: Little lamb, who made thee? / Dost… (ebook 79363)
- S: My mother bore me in the southern… (ebook 79363)
- S: I’ll shade him from the heat till… (ebook 79363)
- K: For Mercy has a human heart; / Pity, a human face; / And Love, the human form divine: / And Peace, the human dress. (*A Divine Image*, 1794; ebook 79363)
- S: The moon, like a flower / In… (ebook 79363)
- S: For, washed in life’s river, / My… (ebook 79363)
- S: Turn away no more; / Why wilt… (ebook 79363)
- K: Love seeketh not itself to please, / Nor for itself hath any care, / But for another gives its ease, / And builds a heaven in hell’s despair. (*The Clod and the Pebble*, 1794; ebook 79363)
- K: Love seeketh only Self to please, / To bind another to its delight, / Joys in another’s loss of ease, / And builds a hell in heaven’s despite. (*The Clod and the Pebble*, 1794; ebook 79363)
- K: Tiger, tiger, burning bright / In the forests of the night, / What immortal hand or eye / Could frame thy fearful symmetry? (*Poems*; ebook 79363)
- S: In what distant deeps or skies /… (ebook 79363)
- S: When the stars threw down their spears,… (ebook 79363)
- S: The modest Rose puts forth a thorn,… (ebook 79363)
- S: But most, through midnight streets I hear… (ebook 79363)
- K: Pity would be no more / If we did not make somebody poor, / And Mercy no more could be / If all were as happy as we. (*The Human Abstract*, 1794; ebook 79363)
- K: My mother groaned, my father wept: / Into the dangerous world I leapt, / Helpless, naked, piping loud, / Like a fiend hid in a cloud. (*Infant Sorrow*, 1794; ebook 79363)
- S: And into my garden stole / When… (ebook 79363)
- S: Sleep, sleep, beauty bright, / Dreaming in… (ebook 79363)
- K: To see the world in a grain of sand, / And a heaven in a wild flower; / Hold infinity in the palm of your hand, / And eternity in an hour. (*Poems*; ebook 79363)
- K: A Robin Redbreast in a cage / Puts all Heaven in a rage; / A dove-house filled with doves and pigeons / Shudders hell through all its regions. (*Poems*; ebook 79363)
- S: He who shall hurt the little wren… (ebook 79363)
- K: Every tear from every eye / Becomes a babe in eternity; / The bleat, the bark, bellow, and roar, / Are waves that beat on heaven’s shore. (*Poems*; ebook 79363)
- S: The gnat that sings his summer’s song… (ebook 79363)
- K: He who mocks the infant’s faith / Shall be mocked in age and death; / He who shall teach the child to doubt / The rotting grave shall ne’er get out; / He who respects the infant’s faith / Triumphs over hell and death. (*Poems*; ebook 79363)
- K: He who doubts from what he sees / Will ne’er believe, do what you please; / If the sun and moon should doubt, / They’d immediately go out. (*Poems*; ebook 79363)
- S: God appears and God is light /… (ebook 79363)
- S: My Spectre before me night and day… (ebook 79363)
- S: And throughout all Eternity / I forgive… (ebook 79363)
- K: He who bends to himself a joy / Does the winged life destroy; / But he who kisses the joy as it flies / Lives in eternity’s sunrise. (*Poems*; ebook 79363)
- K: If you trap the moment before it’s ripe, / The tears of repentance you’ll certainly wipe; / But, if once you let the ripe moment go, / You can never wipe off the tears of woe. (*Poems*; ebook 79363)
- S: My children shall die for lack of… (ebook 79363)
- S: The hand of vengeance sought the bed… (ebook 79363)
- K: For the tear is an intellectual thing, / And a sigh is the sword of an Angel King; / And the bitter groan of a martyr’s woe / Is an arrow from the Almighty’s bow. (*Poems*; ebook 79363)
- S: This cabinet is formed of gold, /… (ebook 79363)
- K: Mock on, mock on, Voltaire, Rousseau, / Mock on, mock on; ’tis all in vain; / You throw the sand against the wind, / And the wind blows it back again. (*Poems*; ebook 79363)
- S: The Sword sang on the barren heath,… (ebook 79363)
- K: Great things are done when men and mountains meet; / These are not done by jostling in the street. (*Poems*; ebook 79363)
- S: Little creature, formed of joy and mirth,… (ebook 79363)
- S: The fields from Islington to Marylebone, /… (ebook 79363)
- S: Pancras and Kentish Town repose / Among… (ebook 79363)
- K: Does the Eagle know what is in the pit, / Or wilt thou go ask the Mole? / Can wisdom be put in a silver rod, / Or love in a golden bowl? (*The Book of Thel*, 1789; ebook 79363)
- S: When my mother died I was very… (ebook 1934)
- S: When voices of children are heard on… (ebook 1934)
- K: Children of the future age, / Reading this indignant page, / Know that in a former time / Love, sweet love, was thought a crime. (*A Little Girl Lost*, 1794; ebook 1934)
- S: Rintrah roars and shakes his fires in… (ebook 45315)
- K: Without contraries is no progression. Attraction and repulsion, reason and energy, love and hate, are necessary to human existence. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: Those who restrain desire, do so because theirs is weak enough to be restrained; and the restrainer or reason usurps its place and governs the unwilling. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- F: Note.—The reason Milton wrote in fetters when… (ebook 45315)
- K: The hours of folly are measured by the clock, but of wisdom no clock can measure. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- P: All wholesome food is caught without a… (ebook 45315)
- K: No bird soars too high if he soars with his own wings. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: If the fool would persist in his folly he would become wise. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: Prisons are built with stones of law, brothels with bricks of religion. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: Always be ready to speak your mind, and a base man will avoid you. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: The eagle never lost so much time as when he submitted to learn of the crow. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- S: Think in the morning, act in the… (ebook 45315)
- K: The tigers of wrath are wiser than the horses of instruction. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: You never know what is enough unless you know what is more than enough. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- S: When thou seest an eagle, thou seest… (ebook 45315)
- S: Improvement makes straight roads, but the crooked… (ebook 45315)
- K: Sooner murder an infant in its cradle than nurse unacted desires. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: Truth can never be told so as to be understood and not to be believed. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)
- K: The man who never alters his opinion is like standing water, and breeds reptiles of the mind. (*The Marriage of Heaven and Hell*, 1790; ebook 45315)

### Samuel Butler (novelist): 4 kept of 6

- K: We can see nothing face to face; our utmost seeing is but a fumbling of blind finger-ends in an overcrowded pocket. (*Essays on Life, Art and Science*; ebook 3461)
- K: The limits of the body seem well defined enough as definitions go, but definitions seldom go far. (*Essays on Life, Art and Science*; ebook 3461)
- S: We meet people every day whose bodies… (ebook 3461)
- K: If a man would get hold of the public ear, he must pay, marry, or fight. (*Essays on Life, Art and Science*; ebook 3461)
- S: The majority will thus be always unable… (ebook 3461)
- K: Life is like playing a violin solo in public and learning the instrument as one goes on. (*Essays on Life, Art and Science*; ebook 3461)

### James Russell Lowell: 7 kept of 22

- K: His words were simple words enough, / And yet he used them so, / That what in other mouths was rough / In his seemed musical and low. (*The Shepherd of King Admetus*, 1844; ebook 38520)
- K: Men! whose boast it is that ye / Come of fathers brave and free, / If there breathe on earth a slave, / Are ye truly free and brave? / If ye do not feel the chain, / When it works a brother’s pain, / Are ye not base slaves indeed, / Slaves unworthy to be freed? (*Poems of James Russell Lowell*; ebook 38520)
- K: Is true Freedom but to break / Fetters for our own dear sake, / And, with leathern hearts, forget / That we owe mankind a debt? / No! true freedom is to share / All the chains our brothers wear, / And, with heart and hand, to be / Earnest to make others free! (*Poems of James Russell Lowell*; ebook 38520)
- S: Hast thou chosen, O my people, on… (ebook 38520)
- K: They enslave their children’s children who make compromise with sin. (*Poems of James Russell Lowell*; ebook 38520)
- S: Count me o’er earth’s chosen heroes,—they were… (ebook 38520)
- K: New occasions teach new duties; Time makes ancient good uncouth; / They must upward still, and onward, who would keep abreast of Truth; / Lo, before us gleam her camp-fires! we ourselves must Pilgrims be, / Launch our Mayflower, and steer boldly through the desperate winter sea, / Nor attempt the Future’s portal with the Past’s blood-rusted key. (*Poems of James Russell Lowell*; ebook 38520)
- S: The birch, most shy and lady-like of… (ebook 38520)
- S: I first drew in New England’s air,… (ebook 38520)
- K: Though we break our fathers’ promise, we have nobler duties first; / The traitor to Humanity is the traitor most accursed; / Man is more than Constitutions; better rot beneath the sod, / Than be true to Church and State while we are doubly false to God! (*Poems of James Russell Lowell*; ebook 38520)
- S: This child is not mine as the… (ebook 38520)
- S: These men were brave enough, and true… (ebook 38520)
- K: For he who settles Freedom’s principles / Writes the death-warrant of all tyranny; / Who speaks the truth stabs Falsehood to the heart, / And his mere word makes despots tremble more / Than ever Brutus with his dagger could. (*L’ Envoi*, 1844; ebook 38520)
- S: Joy comes, grief goes, we know not… (ebook 38520)
- D: He kin’ o’ l’itered on the mat,… (ebook 38520)
- D: He stood a spell on one foot… (ebook 38520)
- D: When Ma bimeby upon ’em slips, /… (ebook 38520)
- D: Ez fer war, I call it murder,—… (ebook 38520)
- D: Parson Wilbur sez he never heerd in… (ebook 38520)
- D: I du believe with all my soul… (ebook 38520)
- D: I du believe in bein’ this /… (ebook 38520)
- D: Ez to the slaves, there’s no confusion… (ebook 38520)

### Robert Browning: 6 kept of 21

- S: So, Willy, let me and you be… (ebook 42850)
- S: Rats! / They fought the dogs and… (ebook 18343)
- F: XIX / Oh, their Rafael of the… (ebook 17393)
- S: Sky—what a scowl of cloud / Till,… (ebook 16376)
- K: The year’s at the spring / And day’s at the morn: / Morning’s at seven; / The hillside’s dew-pearled; / The lark’s on the wing; / The snail’s on the thorn: / God’s in His heaven— / All’s right with the world! (*Browning's Shorter Poems*; ebook 16376)
- S: I would hate that death bandaged my… (ebook 16376)
- K: One who never turned his back but marched breast forward, / Never doubted clouds would break, / Never dreamed, tho’ right were worsted, wrong would triumph, / Held we fall to rise, are baffled to fight better, / Sleep to wake. (*Asolando*, 1889; ebook 16376)
- K: Oh, to be in England / Now that April’s there, / And whoever wakes in England / Sees, some morning, unaware, / That the lowest boughs and the brushwood sheaf / Round the elm-tree bole are in tiny leaf, / While the chaffinch sings on the orchard bough / In England—now! (*Home Thoughts from Abroad*, 1845; ebook 16376)
- S: Hark I where my blossomed pear tree… (ebook 16376)
- K: A whole I planned, / Youth shows but half; trust God: see all, nor be afraid! (*Browning's Shorter Poems*; ebook 16376)
- S: Nor Jove, nor Mars; / Mine be… (ebook 16376)
- S: Rather I prize the doubt / Low… (ebook 16376)
- S: All good things / Are ours, nor… (ebook 16376)
- S: Be there, for once and all, /… (ebook 16376)
- W: Was I, deg. the world arraigned, deg.124… (ebook 16376)
- S: Thoughts hardly to be packed / Into… (ebook 16376)
- K: Fool! All that is, at all, / Lasts ever, past recall; / Earth changes, but thy soul and God stand sure: / What entered into thee, / That was, is, and shall be: / Time’s wheel runs back or stops: Potter and clay endure. (*Browning's Shorter Poems*; ebook 16376)
- S: Look not thou down but up! /… (ebook 16376)
- S: So take and use Thy work, /… (ebook 16376)
- S: Not hear? when noise was everywhere! it… (ebook 16376)
- K: This;—’tis not what man Does which exalts him, but what man Would do! (*Saul*, 1845; ebook 16376)

### Robert Herrick (poet): 18 kept of 45

- S: I write of Youth, of Love;—and have… (ebook 1211)
- K: I write of Hell; I sing, and ever shall / Of Heaven,—and hope to have it after all. (*The Argument of His Book*, 1648; ebook 1211)
- S: In sober mornings, do not thou rehearse… (ebook 1211)
- S: Only a little more / I have… (ebook 1211)
- K: Thus times do shift; each thing his turn does hold; / New things succeed, as former things grow old. (*Ceremonies for Candlemas Eve*, 1648; ebook 1211)
- S: Get up, get up for shame! the… (ebook 1211)
- S: See how Aurora throws her fair /… (ebook 1211)
- K: Our life is short; and our days run / As fast away as does the sun:— / And as a vapour, or a drop of rain / Once lost, can ne’er be found again: / So when or you or I are made / A fable, song, or fleeting shade; / All love, all liking, all delight / Lies drown’d with us in endless night. (*A Selection from the Lyrical Poems of Robert Herrick*; ebook 1211)
- S: Good morrow to the day so fair;… (ebook 1211)
- S: Say how or when / Shall we,… (ebook 1211)
- K: All things decay with time: The forest sees / The growth and down-fall of her aged trees; / That timber tall, which three-score lustres stood / The proud dictator of the state-like wood, / I mean the sovereign of all plants, the oak, / Droops, dies, and falls without the cleaver’s stroke. (*All Things Decay and Die*, 1648; ebook 1211)
- S: Whenas in silks my Julia goes, /… (ebook 1211)
- S: Some ask’d me where the Rubies grew:… (ebook 1211)
- S: Some ask’d how Pearls did grow, and… (ebook 1211)
- S: Cherry-ripe, ripe, ripe, I cry, / Full… (ebook 1211)
- S: The stars of the night / Will… (ebook 1211)
- S: Her pretty feet / Like snails did… (ebook 1211)
- K: Shall griefs find tongues; full casks are ever found / To give, if any, yet but little sound. / Deep waters noiseless are; and this we know, / That chiding streams betray small depth below. (*To his Mistress Objecting to him Neither Toying or Talking*, 1648; ebook 1211)
- K: Pardon my trespass, Silvia! I confess / My kiss out-went the bounds of shamefacedness:— / None is discreet at all times; no, not Jove / Himself, at one time, can be wise and love. (*To Silvia*, 1648; ebook 1211)
- S: I have lost, and lately, these /… (ebook 1211)
- K: Gather ye rose-buds while ye may: / Old Time is still a-flying; / And this same flower that smiles to-day, / To-morrow will be dying. (*To the Virgins, to Make Much of Time*, 1648; ebook 1211)
- K: The glorious lamp of heaven, the Sun, / The higher he’s a-getting, / The sooner will his race be run, / And nearer he’s to setting. (*To the Virgins, to Make Much of Time*, 1648; ebook 1211)
- K: Praise, they that will, times past: I joy to see / Myself now live; this age best pleaseth me! (*The Present Time Best Pleaseth*, 1648; ebook 1211)
- K: When words we want, Love teacheth to indite; / And what we blush to speak, she bids us write. (*Writing*, 1648; ebook 1211)
- K: Love’s of itself too sweet; the best of all / Is, when love’s honey has a dash of gall. (*A Selection from the Lyrical Poems of Robert Herrick*; ebook 1211)
- K: Twixt truth and error, there’s this difference known / Error is fruitful, truth is only one. (*Truth and Error*, 1648; ebook 1211)
- K: If little labour, little are our gains; / Man’s fortunes are according to his pains. (*No Pains, No Gains*, 1648; ebook 1211)
- K: In prayer the lips ne’er act the winning part / Without the sweet concurrence of the heart. (*The Heart*, 1648; ebook 1211)
- K: Love is a circle, that doth restless move / In the same sweet eternity of Love. (*Love, What It Is*, 1648; ebook 1211)
- K: Here we are all, by day; by night we’re hurl’d / By dreams, each one into a several world. (*Dreams*, 1648; ebook 1211)
- K: What though the sea be calm? Trust to the shore; / Ships have been drown’d, where late they danced before. (*Safety on the Shore*, 1648; ebook 1211)
- K: Who with a little cannot be content, / Endures an everlasting punishment. (*A Selection from the Lyrical Poems of Robert Herrick*; ebook 1211)
- S: Fair pledges of a fruitful tree, /… (ebook 1211)
- S: Go, happy Rose, and interwove / With… (ebook 1211)
- S: No marigolds yet closed are, / No… (ebook 1211)
- S: Fall on me like a silent dew,… (ebook 1211)
- S: Lord, thou hast given me a cell,… (ebook 1211)
- S: Like as my parlour, so my hall… (ebook 1211)
- S: Here she lies, a pretty bud, /… (ebook 1211)
- S: Here a pretty baby lies / Sung… (ebook 1211)
- S: Here a solemn fast we keep, /… (ebook 1211)
- S: Here she lies, in bed of spice,… (ebook 1211)
- S: When I consider, dearest, thou dost stay… (ebook 1211)
- S: Here, a little child, I stand, /… (ebook 1211)
- P: In the hour of my distress, /… (ebook 1211)

### Isaac Newton: 3 kept of 12

- S: My Design in this Book is not… (ebook 33504)
- S: Do not the Rays which differ in… (ebook 33504)
- S: Are not the Rays of Light in… (ebook 33504)
- S: Do not the Rays of Light which… (ebook 33504)
- S: Do not Bodies and Light act mutually… (ebook 33504)
- S: Are not all Hypotheses erroneous, in which… (ebook 33504)
- S: And against filling the Heavens with fluid… (ebook 33504)
- K: Whence is it that Nature doth nothing in vain; and whence arises all that Order and Beauty which we see in the World? (*Opticks*, 1730; ebook 33504)
- S: Have not the small Particles of Bodies… (ebook 33504)
- K: There are therefore Agents in Nature able to make the Particles of Bodies stick together by very strong Attractions. And it is the Business of experimental Philosophy to find them out. (*Opticks*, 1730; ebook 33504)
- S: And yet we are not to consider… (ebook 33504)
- K: As in Mathematicks, so in Natural Philosophy, the Investigation of difficult Things by the Method of Analysis, ought ever to precede the Method of Composition. (*Opticks*, 1730; ebook 33504)

### Robert Chambers (publisher, born 1802): 5 kept of 51

- S: If we suppose that similar intervals exist… (ebook 7116)
- S: The evidence of the existence of other… (ebook 7116)
- S: We have seen that the law which… (ebook 7116)
- S: Precisely thus, seeing in our astral system… (ebook 7116)
- S: Indeed, we must presume the whole to… (ebook 7116)
- S: The first idea which all this impresses… (ebook 7116)
- K: It is remarkable of physical laws, that we see them operating on every kind of scale as to magnitude, with the same regularity and perseverance. (*Vestiges of the Natural History of Creation*, 1844; ebook 7116)
- F: We advance from law to the cause… (ebook 7116)
- K: Here science leaves us, but only to conclude, from other grounds, that there is a First Cause to which all others are secondary and ministrative, a primitive almighty will, of which these laws are merely the mandates. (*Vestiges of the Natural History of Creation*, 1844; ebook 7116)
- S: That great Being, who shall say where… (ebook 7116)
- S: Analogy would lead us to conclude that… (ebook 7116)
- S: When, then, we find that its matter… (ebook 7116)
- S: We are the more entitled to draw… (ebook 7116)
- S: It is remarkable of the simple substances… (ebook 7116)
- S: What is still more wonderful with respect… (ebook 7116)
- S: Knowing this, when we hear of carbon… (ebook 7116)
- S: The appearance, then, of limestone beds in… (ebook 7116)
- S: Thus to find not only frequent additions… (ebook 7116)
- S: A candid consideration of all these circumstances… (ebook 7116)
- S: Some other idea must then be come… (ebook 7116)
- S: While the external forms of all these… (ebook 7116)
- S: The limbs of all the vertebrate animals… (ebook 7116)
- S: So also, where a special function is… (ebook 7116)
- S: But in this lies, perhaps, one of… (ebook 7116)
- P: The whole train of animated beings, from… (ebook 7116)
- S: Remembering these things, we are drawn on… (ebook 7116)
- S: I suggest, then, as an hypothesis already… (ebook 7116)
- S: All, therefore, that we can properly infer… (ebook 7116)
- S: Mr. Babbage’s illustration powerfully suggests that this… (ebook 7116)
- S: For it may be asked, if He,… (ebook 7116)
- S: These creatures are all of them part… (ebook 7116)
- S: Let us regard them in a proper… (ebook 7116)
- S: They shew that the nobler orders of… (ebook 7116)
- S: Is our race but the initial of… (ebook 7116)
- S: There may then be occasion for a… (ebook 7116)
- S: Of late years, however, the whole of… (ebook 7116)
- S: One fact is at the very first… (ebook 7116)
- S: But while there is such a persistency… (ebook 7116)
- P: We are ignorant of the laws of… (ebook 7116)
- S: Now, as there are, according to Humboldt,… (ebook 7116)
- S: In other words, speech was the only… (ebook 7116)
- S: Now, as the inferior animals were all… (ebook 7116)
- K: This statistical regularity in moral affairs fully establishes their being under the presidency of law. Man is now seen to be an enigma only as an individual; in the mass he is a mathematical problem. (*Vestiges of the Natural History of Creation*, 1844; ebook 7116)
- S: The book, as far as I am… (ebook 7116)
- K: But I believe my doctrines to be in the main true; I believe all truth to be valuable, and its dissemination a blessing. (*Vestiges of the Natural History of Creation*, 1844; ebook 7116)
- S: My sincere desire in the composition of… (ebook 7116)
- S: I cannot but here remind the reader… (ebook 7116)
- K: Geology at first seems inconsistent with the authority of the Mosaic record. A storm of unreasoning indignation rises against its teachers. In time, its truths, being found quite irresistible, are admitted, and mankind continue to regard the Scriptures with the same respect as before. So also with several other sciences. (*Vestiges of the Natural History of Creation*, 1844; ebook 7116)
- S: What is there in the laws of… (ebook 7116)
- S: Is it not a wiser course, since… (ebook 7116)
- S: Thus we give, as is meet, a… (ebook 7116)

### Robert Hunter (author): 0 kept of 7

- S: From the beginning of the modern socialist… (ebook 31108)
- S: To those, on the other hand, who… (ebook 31108)
- P: If one’s point of view is that… (ebook 31108)
- S: In contrasting the temperaments, the points of… (ebook 31108)
- S: Men may write and agitate, they may… (ebook 31108)
- P: Unquestionably, socialism and anarchism attract distinctly different… (ebook 31108)
- S: About the kindest criticism that the socialist… (ebook 31108)

### Algernon Charles Swinburne: 1 kept of 5

- S: Not with dreams, but with blood and… (ebook 18424)
- S: Is not Precedent indeed a king of… (ebook 18424)
- K: Not from without us, only from within, / Comes or can ever come upon us light / Whereby the soul keeps ever truth in sight. (*The Monument of Giordano Bruno*, 1894; ebook 18673)
- S: Stately, kindly, lordly friend, / Condescend /… (ebook 18673)
- W: God by god flits past in thunder,… (ebook 18871)

### Amos Bronson Alcott: 8 kept of 16

- K: Who loves a garden still his Eden keeps; / Perennial pleasures plants, and wholesome harvests reaps. (*Tablets*, 1868; ebook 36825)
- K: The eyes have a property in things and territories not named in any title deeds, and are the owners of our choicest possessions. (*Tablets*; ebook 36825)
- S: I consider it the best part of… (ebook 36825)
- K: There is virtue in country houses, in gardens and orchards, in fields, streams and groves, in rustic recreations and plain manners, that neither cities nor universities enjoy. (*Tablets*, 1868; ebook 36825)
- S: Nor is a day lived if the… (ebook 36825)
- S: Sympathy wanting, all is wanting; its personal… (ebook 36825)
- K: The surest sign of age is loneliness. While one finds company in himself and his pursuits, he cannot be old, whatever his years may number. (*Tablets*; ebook 36825)
- S: Nor do we accept as genuine the… (ebook 36825)
- K: A friendship formed in childhood, in youth,—by happy accident at any stage of rising manhood,—becomes the genius that rules the rest of life. (*Tablets*; ebook 36825)
- K: Friends are the leaders of the bosom, being more ourselves than we are, and we complement our affections in theirs. (*Tablets*; ebook 36825)
- P: A man defines his standing at the… (ebook 36825)
- S: Our notion of the perfect society embraces… (ebook 36825)
- K: Nature is the armory of genius. Cities serve it poorly; books and colleges at second hand; the eye craves the spectacle of the horizon, of mountain, ocean, river and plain, the clouds and stars: actual contact with the elements, sympathy with the seasons as these rise and roll. (*Tablets*, 1868; ebook 36825)
- S: Our favorites are few; since only what… (ebook 36825)
- K: A good book is fruitful of other books; it perpetuates its fame from age to age, and makes eras in the lives of its readers. (*Tablets*; ebook 36825)
- S: One must be rich in thought and… (ebook 36825)

### James Anthony Froude: 1 kept of 1

- K: Nature is less partial than she appears, and all situations in life have their compensations along with them. (*Bunyan*, 1880; ebook 29929)

### Thomas Moore: 1 kept of 5

- S: There’s a bower of roses by BENDEMEER’S… (ebook 76794)
- F: But the trail of the Serpent is… (ebook 76794)
- S: The Princess, whose heart was sad enough… (ebook 76794)
- S: Oh for a tongue to curse the… (ebook 76794)
- K: May Life’s unblessed cup for him / Be drugg’d with treacheries to the brim,— / With hopes, that but allure to fly, / With joys, that vanish while he sips, / Like Dead Sea fruits, that tempt the eye, / But turn to ashes on the lips! (*Lalla Rookh*, 1817; ebook 76794)

### J. Howard Moore: 4 kept of 12

- N: The frail, narrow, fantastic character of human… (ebook 61363)
- N: ‘I saw the fishes playing there; /… (ebook 61363)
- S: The fact that altruism has been evolved… (ebook 61363)
- S: The evolution of consciousness in its social… (ebook 61363)
- K: All the barbarism is not behind us nor around us. History looks dark and discouraging to us, as we turn its terrible pages, but we would see something just as discouraging if we would look into a mirror. (*The Universal Kinship*, 1906; ebook 61363)
- K: Deeds are right and wrong in themselves; and whether they are right or wrong, good or evil, proper or improper, whether they should be done or should not be done, depends upon their effects upon the welfare of the inhabitants of the universe. (*The Universal Kinship*, 1906; ebook 61363)
- S: If human beings could only realise what… (ebook 61363)
- S: But while the biology of evolution is… (ebook 61363)
- S: Wherever Buddhism prevails, there will be found… (ebook 61363)
- S: A central truth of the Darwinian philosophy… (ebook 61363)
- K: Act toward others as you would act toward a part of your own self. (*The Universal Kinship*, 1906; ebook 61363)
- K: Oh this poor world, this poor, suffering, ignorant, fear-filled world! How can men be blind or deranged enough to think it is a good world? How can they be cold and satanic enough to be unmoved by the groans and anguish, the writhing and tears, that come up from its unparalleled afflictions? (*The Universal Kinship*, 1906; ebook 61363)

### Emily Dickinson: 18 kept of 25

- K: It’s such a little thing to weep, / So short a thing to sigh; / And yet by trades the size of these / We men and women die! (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- S: Drowning is not so pitiful / As… (ebook 12241)
- K: Who has not found the heaven below / Will fail of it above. / God’s residence is next to mine, / His furniture is love. (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- S: Upon the gallows hung a wretch, /… (ebook 12241)
- K: It might be easier / To fail with land in sight, / Than gain my blue peninsula / To perish of delight. (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- K: Love is anterior to life, / Posterior to death, / Initial of creation, and / The exponent of breath. (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- K: We outgrow love like other things / And put it in the drawer, / Till it an antique fashion shows / Like costumes grandsires wore. (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- S: A solemn thing it was, I said,… (ebook 12241)
- S: A vastness, as a neighbor, came,— /… (ebook 12241)
- K: That such have died enables us / The tranquiller to die; / That such have lived, certificate / For immortality. (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- K: I heard a fly buzz when I died; / The stillness round my form / Was like the stillness in the air / Between the heaves of storm. (*Poems by Emily Dickinson, Third Series*; ebook 12241)
- S: With blue, uncertain, stumbling buzz, / Between… (ebook 12241)
- K: Much madness is divinest sense / To a discerning eye; / Much sense the starkest madness. / ’T is the majority / In this, as all, prevails. / Assent, and you are sane; / Demur,—you’re straightway dangerous, / And handled with a chain. (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- S: I’ve known her from an ample nation… (ebook 12242)
- K: What fortitude the soul contains, / That it can so endure / The accent of a coming foot, / The opening of a door! (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- K: The pedigree of honey / Does not concern the bee; / A clover, any time, to him / Is aristocracy. (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- K: Some keep the Sabbath going to church; / I keep it staying at home, / With a bobolink for a chorister, / And an orchard for a dome. (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- K: God preaches,—a noted clergyman,— / And the sermon is never long; / So instead of getting to heaven at last, / I’m going all along! (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- K: Presentiment is that long shadow on the lawn / Indicative that suns go down; / The notice to the startled grass / That darkness is about to pass. (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- S: Since then ’t is centuries; but each… (ebook 12242)
- K: How dreary to be somebody! / How public, like a frog / To tell your name the livelong day / To an admiring bog! (*June*; ebook 12242)
- K: Surgeons must be very careful / When they take the knife! / Underneath their fine incisions / Stirs the culprit,—Life! (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- K: Faith is a fine invention / For gentlemen who see; / But microscopes are prudent / In an emergency! (*Faith*; ebook 12242)
- K: How happy is the little stone / That rambles in the road alone, / And doesn’t care about careers, / And exigencies never fears; / Whose coat of elemental brown / A passing universe put on; / And independent as the sun, / Associates or glows alone, / Fulfilling absolute decree / In casual simplicity. (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)
- K: A death-blow is a life-blow to some / Who, till they died, did not alive become; / Who, had they lived, had died, but when / They died, vitality begun. (*Poems by Emily Dickinson, Three Series, Complete*; ebook 12242)

### Margaret Fuller: 2 kept of 22

- S: We doubt not the destiny of our… (ebook 39037)
- S: In times of old, as we are… (ebook 39037)
- S: Knights of the Rosy Cross, they bore… (ebook 39037)
- S: The pass-word now is lost, / To… (ebook 39037)
- K: Be to the best thou knowest ever true, / Is all the creed; / Then, be thy talisman of rosy hue, / Or fenced with thorns that wearing thou must bleed, / Or gentle pledge of Love’s prophetic view, / The faithful steps it will securely lead. (*Life Without and Life Within*; ebook 39037)
- S: We deemed the secret lost, the spirit… (ebook 39037)
- S: A many-colored light flows from our sun;… (ebook 39037)
- S: Mercury has cast aside / The signs… (ebook 39037)
- K: Guard thee from the powers of evil; / Who cannot trust, vows to the devil. (*Life Without and Life Within*; ebook 39037)
- S: With equal sweetness the commissioned hours /… (ebook 39037)
- S: The pencil moved prophetic: together now men… (ebook 39037)
- S: There are who separate the eternal light… (ebook 39037)
- S: And dost thou seek to find the… (ebook 39037)
- S: There are to whom each symbol is… (ebook 39037)
- S: The day wears heavily,—why, then, ignore it;… (ebook 39037)
- S: The Presence all thy fancies supersedes, /… (ebook 39037)
- S: To me, our destinies seem flower and… (ebook 39037)
- S: This is my tendency; but can I… (ebook 39037)
- S: Thoughts which come at a call /… (ebook 39037)
- S: See the wild herd nobly ranging, /… (ebook 39037)
- S: Triune, shaping, restless power, / Life-flow from… (ebook 39037)
- S: Life-flow of my natal hour, / I… (ebook 39037)

### Alfred North Whitehead: 34 kept of 41

- K: The aim of science is to seek the simplest explanations of complex facts. We are apt to fall into the error of thinking that the facts are simple because simplicity is the goal of our quest. The guiding motto in the life of every natural philosopher should be, Seek simplicity and distrust it. (*The Concept of Nature*, 1919; ebook 18835)
- K: Men can be provincial in time, as well as in place. (*Science and the modern world*, 1925; ebook 68611)
- K: Philosophy, in one of its functions, is the critic of cosmologies. It is its function to harmonise, refashion, and justify divergent intuitions as to the nature of things. (*Science and the modern world*, 1925; ebook 68611)
- K: More and more it is becoming evident that what the West can most readily give to the East is its science and its scientific outlook. This is transferable from country to country, and from race to race, wherever there is a rational society. (*Science and the modern world*, 1925; ebook 68611)
- K: Familiar things happen, and mankind does not bother about them. It requires a very unusual mind to undertake the analysis of the obvious. (*Science and the modern world*, 1925; ebook 68611)
- K: If science is not to degenerate into a medley of ad hoc hypotheses, it must become philosophical and must enter upon a thorough criticism of its own foundations. (*Science and the modern world*, 1925; ebook 68611)
- K: The science of Pure Mathematics, in its modern developments, may claim to be the most original creation of the human spirit. (*Science and the modern world*, 1925; ebook 68611)
- K: Let us grant that the pursuit of mathematics is a divine madness of the human spirit, a refuge from the goading urgency of contingent happenings. (*Science and the modern world*, 1925; ebook 68611)
- K: If you have had your attention directed to the novelties in thought in your own lifetime, you will have observed that almost all really new ideas have a certain aspect of foolishness when they are first produced. (*Science and the modern world*, 1925; ebook 68611)
- K: Thus nature gets credit which should in truth be reserved for ourselves: the rose for its scent: the nightingale for his song: and the sun for his radiance. The poets are entirely mistaken. They should address their lyrics to themselves, and should turn them into odes of self-congratulation on the excellency of the human mind. (*Science and the modern world*, 1925; ebook 68611)
- K: It is here that philosophy finds its niche as essential to the healthy progress of society. It is the critic of abstractions. A civilisation which cannot burst through its current abstractions is doomed to sterility after a very limited period of progress. (*Science and the modern world*, 1925; ebook 68611)
- K: No epoch is homogeneous; whatever you may have assigned as the dominant note of a considerable period, it will always be possible to produce men, and great men, belonging to the same time, who exhibit themselves as antagonistic to the tone of their age. (*Science and the modern world*, 1925; ebook 68611)
- S: Thus nature is a structure of evolving… (ebook 68611)
- K: It is in literature that the concrete outlook of humanity receives its expression. (*Science and the modern world*, 1925; ebook 68611)
- S: The relevant poems are Milton’s Paradise Lost,… (ebook 68611)
- K: In a certain sense, everything is everywhere at all times. For every location involves an aspect of itself in every other location. Thus every spatio-temporal standpoint mirrors the world. (*Science and the modern world*, 1925; ebook 68611)
- K: In a sense, all explanation must end in an ultimate arbitrariness. (*Science and the modern world*, 1925; ebook 68611)
- K: The salvation of reality is its obstinate, irreducible, matter-of-fact entities, which are limited to be no other than themselves. Neither science, nor art, nor creative action can tear itself away from obstinate, irreducible, limited facts. (*Science and the modern world*, 1925; ebook 68611)
- K: The greatest invention of the nineteenth century was the invention of the method of invention. (*Science and the modern world*, 1925; ebook 68611)
- K: In the past human life was lived in a bullock cart; in the future it will be lived in an aeroplane; and the change of speed amounts to a difference in quality. (*Science and the modern world*, 1925; ebook 68611)
- K: Any physical object which by its influence deteriorates its environment, commits suicide. (*Science and the modern world*, 1925; ebook 68611)
- K: Heaven knows what seeming nonsense may not to-morrow be demonstrated truth. (*Science and the modern world*, 1925; ebook 68611)
- P: All science must start with some assumptions… (ebook 68611)
- K: Every human being is the natural guardian of his own importance. (*Science and the modern world*, 1925; ebook 68611)
- K: No reason can be given for the nature of God, because that nature is the ground of rationality. (*Science and the modern world*, 1925; ebook 68611)
- S: He has been named respectively, Jehovah, Allah,… (ebook 68611)
- K: It belongs to the self-respect of intellect to pursue every tangle of thought to its final unravelment. (*Science and the modern world*, 1925; ebook 68611)
- K: A clash of doctrines is not a disaster—it is an opportunity. (*Science and the modern world*, 1925; ebook 68611)
- K: In formal logic, a contradiction is the signal of a defeat: but in the evolution of real knowledge it marks the first step in progress towards a victory. (*Science and the modern world*, 1925; ebook 68611)
- K: One reason for this difficulty is that we cannot think first and act afterwards. From the moment of birth we are immersed in action, and can only fitfully guide it by taking thought. (*Science and the modern world*, 1925; ebook 68611)
- K: Religion will not regain its old power until it can face change in the same spirit as does science. Its principles may be eternal, but the expression of those principles requires continual development. (*Science and the modern world*, 1925; ebook 68611)
- K: The fact of the religious vision, and its history of persistent expansion, is our one ground for optimism. Apart from it, human life is a flash of occasional enjoyments lighting up a mass of pain and misery, a bagatelle of transient experience. (*Science and the modern world*, 1925; ebook 68611)
- K: The worship of God is not a rule of safety—it is an adventure of the spirit, a flight after the unattainable. The death of religion comes with the repression of the high hope of adventure. (*Science and the modern world*, 1925; ebook 68611)
- K: There is something between the gross specialised values of the mere practical man, and the thin specialised values of the mere scholar. Both types have missed something; and if you add together the two sets of values, you do not obtain the missing elements. (*Science and the modern world*, 1925; ebook 68611)
- S: This fertilisation of the soul is the… (ebook 68611)
- K: Modern science has imposed on humanity the necessity for wandering. Its progressive thought and its progressive technology make the transition through time, from generation to generation, a true migration into uncharted seas of adventure. (*Science and the modern world*, 1925; ebook 68611)
- K: It is the business of the future to be dangerous; and it is among the merits of science that it equips the future for its duties. (*Science and the modern world*, 1925; ebook 68611)
- K: Every intellectual revolution which has ever stirred humanity into greatness has been a passionate protest against inert ideas. Then, alas, with pathetic ignorance of human psychology, it has proceeded by some educational scheme to bind humanity afresh with inert ideas of its own fashioning. (*The organisation of thought, educational and scientific*, 1929; ebook 77011)
- S: The consequences of a plethora of half-digested… (ebook 77011)
- K: Education is the acquisition of the art of the utilisation of knowledge. (*The organisation of thought, educational and scientific*, 1929; ebook 77011)
- P: The main importance of Francis Bacon’s influence… (ebook 77011)

### Eugene V. Debs: 4 kept of 5

- S: Had Ingersoll and Phillips devoted their lives… (ebook 34012)
- K: Denial of one’s better self seals the lips or pollutes them. Fidelity to conviction opens them and truth blossoms in eloquence. (*Labor and Freedom*, 1911; ebook 34012)
- K: There is no inspiration in evil and no power except for its own destruction. (*Labor and Freedom*, 1911; ebook 34012)
- K: He who aspires to master the art of expression must first of all consecrate himself completely to some great cause, and the greatest cause of all is the cause of humanity. (*Labor and Freedom*, 1911; ebook 34012)
- K: Jesus was not divine because he was less human than his fellowmen but for the opposite reason that he was supremely human, and it is this of which his divinity consists, the fullness and perfection of him as an intellectual, moral and spiritual human being. (*Labor and Freedom*, 1914; ebook 34012)

### Elbert Hubbard: 3 kept of 3

- K: The ineffable joy of forgiving and being forgiven forms an ecstacy that well might arouse the envy of the gods. (*Little Journeys to the Homes of the Great*; ebook 6306)
- K: It is only life and love that give love and life. (*Little Journeys to the Homes of the Great*; ebook 6306)
- K: The sternest comment that ever can be made against employers as a class, lies in the fact that men of Ability usually succeed in showing their worth in spite of their employer, and not with his assistance and encouragement. (*Love, Life & Work*, 1901; ebook 10417)

### Alice Meynell: 15 kept of 36

- S: With mimicry, with praises, with echoes, or… (ebook 1309)
- S: I have known some grim bells, with… (ebook 1309)
- K: Spirit of place! It is for this we travel, to surprise its subtlety; and where it is a strong and dominant angel, that place, seen once, abides entire in the memory with all its own accidents, its habits, its breath, its name. (*The Spirit of Place*, 1899; ebook 1309)
- S: There is no innocent sleep so innocent… (ebook 1309)
- K: If there is a look of human eyes that tells of perpetual loneliness, so there is also the familiar look that is the sign of perpetual crowds. (*Solitude*, 1899; ebook 1309)
- K: In childhood we all have a more exalted sense of dawn and summer sunrise than we ever fully retain or quite recover; and also a far higher sensibility for April and April evenings—a heartache for them, which in riper years is gradually and irretrievably consoled. (*July*, 1899; ebook 1309)
- S: Yet the feet should have more of… (ebook 1309)
- S: Tender, too, is the silence of human… (ebook 1309)
- K: To mount a hill is to lift with you something lighter and brighter than yourself or than any meaner burden. You lift the world, you raise the horizon; you give a signal for the distance to stand up. (*The Horizon*, 1899; ebook 1309)
- K: The true colour of life is the colour of the body, the colour of the covered red, the implicit and not explicit red of the living heart and the pulses. It is the modest colour of the unpublished blood. (*The Colour of Life*, 1896; ebook 1205)
- K: Terrestrial scenery is much, but it is not all. Men go in search of it; but the celestial scenery journeys to them. It goes its way round the world. It has no nation, it costs no weariness, it knows no bonds. (*The Colour of Life*, 1896; ebook 1205)
- K: Spring and autumn are inconsiderable events in a landscape compared with the shadows of a cloud. (*The Colour of Life*, 1896; ebook 1205)
- S: It is the cloud that, holding the… (ebook 1205)
- K: We talk of sunshine and moonshine, but not of cloud-shine, which is yet one of the illuminations of our skies. (*The Colour of Life*, 1896; ebook 1205)
- K: Let a man turn to his own childhood—no further—if he would renew his sense of remoteness, and of the mystery of change. (*The Colour of Life*, 1896; ebook 1205)
- S: A child is beset with long traditions.… (ebook 1205)
- K: Happiness is not a matter of events; it depends upon the tides of the mind. (*The Rhythm of Life*, 1893; ebook 1276)
- P: In the case of the woman’s figure… (ebook 1276)
- S: Hamlet, being a little mad, feigned madness.… (ebook 1276)
- K: The majority can tell ordinary truth, but they should not trust themselves for truth extraordinary. (*The Point of Honour*, 1893; ebook 1276)
- K: For, doubtless, right language enlarges the soul as no other power or influence may do. (*Domus Angusta*, 1893; ebook 1276)
- K: But, indeed, he is not worthy to die; for there is something graver than to be immortal, and that is to be mortal. (*Domus Angusta*, 1893; ebook 1276)
- S: My heart shall be thy garden. Come,… (ebook 1186)
- F: Thou art like silence unperplexed, / A… (ebook 1186)
- K: But, visiting Sea, your love doth press / And reach in further than you know, / And fills all these; and when you go, / There’s loneliness in loneliness. (*Poems*; ebook 1186)
- S: O Spring, I know thee! Seek for… (ebook 1186)
- S: A poet of one mood in all… (ebook 1186)
- S: I make the whole world answer to… (ebook 1186)
- S: For you knew not it was I,… (ebook 1186)
- S: Rome in the ages, dimmed with all… (ebook 1186)
- K: Slight as thou art, thou art enough to hide, / Like all created things, secrets from me, / And stand a barrier to eternity. (*To a Daisy*, 1875; ebook 1186)
- S: O daisy mine, what will it be… (ebook 1186)
- S: O my light, I am dark but… (ebook 1186)
- S: I come from nothing; but from where… (ebook 1186)
- S: I must not think of thee; and,… (ebook 1186)
- S: Must doff my will as raiment laid… (ebook 1186)

### Sydney Smith: 3 kept of 3

- K: When I hear any man talk of an unalterable law, the only effect it produces upon me is to convince me that he is an unalterable fool. (*Peter Plymley's Letters, and Selected Essays*; ebook 4063)
- K: But now persecution is good, because it exists; every law which originated in ignorance and malice, and gratifies the passions from whence it sprang, we call the wisdom of our ancestors: when such laws are repealed, they will be cruelty and madness; till they are repealed, they are policy and caution. (*Peter Plymley's Letters, and Selected Essays*; ebook 4063)
- K: Great men hallow a whole people, and lift up all who live in their time. (*Ireland*, 1820; ebook 4063)

### Gerard Manley Hopkins: 9 kept of 29

- S: ELECTED Silence, sing to me / And… (ebook 22403)
- K: Shape nothing, lips; be lovely-dumb: / It is the shut, the curfew sent / From there where all surrenders come / Which only makes you eloquent. (*The Habit of Perfection*; ebook 22403)
- K: THE world is charged with the grandeur of God. / It will flame out, like shining from shook foil; / It gathers to a greatness, like the ooze of oil / Crushed. Why do men then now not reck his rod? (*God's Grandeur*; ebook 22403)
- W: Generations have trod, have trod, have trod;… (ebook 22403)
- F: And for all this, nature is never… (ebook 22403)
- S: LOOK at the stars! look, look up… (ebook 22403)
- W: GLORY be to God for dappled things—… (ebook 22403)
- W: SUMMER ends now; now, barbarous in beauty,… (ebook 22403)
- W: I walk, I lift up, I lift… (ebook 22403)
- K: Lovely the woods, waters, meadows, combes, vales, / All the air things wear that build this world of Wales; / Only the inmate does not correspond: / God, lover of souls, swaying considerate scales, / Complete thy creature dear O where it fails, / Being mighty a master, being a father and fond. (*In the Valley of the Elwy*; ebook 22403)
- W: MY aspens dear, whose airy cages quelled,… (ebook 22403)
- W: When, when, Peace, will you, Peace? I’ll… (ebook 22403)
- W: FELIX RANDAL the farrier, O he is… (ebook 22403)
- W: How far from then forethought of, all… (ebook 22403)
- K: Ah! as the heart grows older / It will come to such sights colder / By and by, nor spare a sigh / Though worlds of wanwood leafmeal lie; / And yet you will weep and know why. (*Spring and Fall*; ebook 22403)
- K: Nor mouth had, no nor mind, expressed / What heart heard of, ghost guessed: / It is the blight man was born for, / It is Margaret you mourn for. (*Spring and Fall*; ebook 22403)
- S: I say more: the just man justices;… (ebook 22403)
- S: I say that we are wound /… (ebook 22403)
- K: NOT, I’ll not, carrion comfort, Despair, not feast on thee; / Not untwist—slack they may be—these last strands of man / In me or, most weary, cry I can no more. I can; / Can something, hope, wish day come, not choose not to be. (*Carrion Comfort*; ebook 22403)
- K: No worst, there is none. Pitched past pitch of grief, / More pangs will, schooled at forepangs, wilder wring. (*Poems of Gerard Manley Hopkins*; ebook 22403)
- K: O the mind, mind has mountains; cliffs of fall / Frightful, sheer, no-man-fathomed. Hold them cheap / May who ne’er hung there. Nor does long our small / Durance deal with that steep or deep. Here! creep, / Wretch, under a comfort serves in a whirlwind: all / Life death does end and each day dies with sleep. (*No Worst, There Is None*; ebook 22403)
- S: I WAKE and feel the fell of… (ebook 22403)
- S: I am gall, I am heartburn. God’s… (ebook 22403)
- S: Rare patience roots in these, and, these… (ebook 22403)
- K: MY own heart let me have more pity on; let / Me live to my sad self hereafter kind, / Charitable; not live this tormented mind / With this tormented mind tormenting yet. (*Poems of Gerard Manley Hopkins*; ebook 22403)
- S: THOU art indeed just, Lord, if I… (ebook 22403)
- S: Mine, O thou lord of life, send… (ebook 22403)
- S: Nine months she then, nay years, nine… (ebook 22403)
- P: THE best ideal is the true /… (ebook 22403)

### Alfred Austin: 1 kept of 3

- W: One must be intoxicated by scenery, in… (ebook 53690)
- K: Just as wandering along a river is more agreeable than walking along a canal, so people who canalise their lives and prearrange their enjoyments lose much of the enchantment which attends the guiding beneficence of chance. (*Lamia's Winter-Quarters*, 1898; ebook 53690)
- S: Good-night! Now dwindle wan and low /… (ebook 53690)

### Herbert Spencer: 7 kept of 18

- S: As in narrower cases so in this… (ebook 46129)
- K: Every pleasure raises the tide of life; every pain lowers the tide of life. (*The Data of Ethics*, 1897; ebook 46129)
- S: For unquestionably the essential trait in the… (ebook 46129)
- K: Briefly, then, the universal basis of co-operation is the proportioning of benefits received to services rendered. (*The Data of Ethics*, 1897; ebook 46129)
- S: If insistance on them tends to unsettle… (ebook 46129)
- K: The conclusion forced on us is that the pursuit of individual happiness within those limits prescribed by social conditions, is the first requisite to the attainment of the greatest general happiness. (*The Data of Ethics*, 1897; ebook 46129)
- P: We have unmistakable proof that throughout all… (ebook 54612)
- K: If a single cell, under appropriate conditions, becomes a man in the space of a few years; there can surely be no difficulty in understanding how, under appropriate conditions, a cell may, in the course of untold millions of years, give origin to the human race. (*The Principles of Biology*, 1864; ebook 54612)
- S: Looking at things rather in their statical… (ebook 54612)
- G (ebook 67282)
- S: Architecture, sculpture, painting, music, and poetry, may… (ebook 16510)
- K: The current opinion that science and poetry are opposed, is a delusion. (*Essays on education and kindred subjects*; ebook 16510)
- K: The truth is, that those who have never entered upon scientific pursuits are blind to most of the poetry by which they are surrounded. (*Essays on education and kindred subjects*; ebook 16510)
- S: The education of the child must accord… (ebook 16510)
- S: It is provable both that the historical… (ebook 16510)
- S: Hence in deciding upon the right method… (ebook 16510)
- K: Old forms of government finally grow so oppressive, that they must be thrown off even at the risk of reigns of terror. (*Essays on education and kindred subjects*; ebook 16510)
- S: We will only add, that if the… (ebook 16510)

### Thomas More: 0 kept of 1

- S: And this he doth not only because… (ebook 17075)

### George Santayana: 4 kept of 6

- S: Never since the heroic days of Greece… (ebook 49721)
- K: Whenever a nation is converted to Christianity, its Christianity, in practice, must be largely converted into paganism. (*Winds Of Doctrine*, 1913; ebook 17771)
- K: To covet truth is a very distinguished passion. Every philosopher says he is pursuing the truth, but this is seldom the case. (*Winds Of Doctrine*, 1911; ebook 17771)
- S: But professional philosophers are usually only apologists:… (ebook 17771)
- K: No system would have ever been framed if people had been simply interested in knowing what is true, whatever it may be. What produces systems is the interest in maintaining against all comers that some favourite or inherited idea of ours is sufficient and right. (*Winds Of Doctrine*, 1911; ebook 17771)
- K: By their mind, its scope, quality, and temper, we estimate men, for by the mind only do we exist as men, and are more than so many storage-batteries for material energy. Let us therefore be frankly human. (*Winds Of Doctrine*, 1911; ebook 17771)

### Abraham Cowley: 4 kept of 9

- S: Let but thy wicked men from out… (ebook 3549)
- S: In books and gardens thou hast placed… (ebook 3549)
- K: If any part of either yet remain, / If any part of either we expect, / This may our judgment in the search direct; / God the first garden made, and the first city, Cain. (*The Garden*, 1668; ebook 3549)
- F: HENCE, ye profane; I hate ye all;… (ebook 3549)
- K: If of their pleasures and desires no end be found; / God to their cares and fears will set no bound. / What would content you? Who can tell? / Ye fear so much to lose what you have got / As if ye liked it well. (*Of Greatness*, 1668; ebook 3549)
- K: This only grant me, that my means may lie / Too low for envy, for contempt too high. (*Of Myself*, 1668; ebook 3549)
- S: Rumour can ope the grave; / Acquaintance… (ebook 3549)
- K: Thus would I double my life’s fading space, / For he that runs it well twice runs his race. (*Of Myself*, 1668; ebook 3549)
- S: And in this true delight, / These… (ebook 3549)

### W. S. Gilbert: 10 kept of 22

- S: Oh, I am a cook and a… (ebook 931)
- S: ROLL on, thou ball, roll on! /… (ebook 931)
- S: It’s true I’ve got no shirts to… (ebook 931)
- P: For he himself has said it, /… (ebook 15370)
- S: To all their little weaknesses I open… (ebook 15370)
- K: If you want a receipt for that popular mystery / Known to the world as a Heavy Dragoon, / Take all the remarkable people in history, / Rattle them off to a popular tune! (*Bab Ballads and Savoy Songs*; ebook 15370)
- S: Then the idiot who praises, with enthusiastic… (ebook 15370)
- W: His capacity for innocent enjoyment, / Is… (ebook 15370)
- K: When I was a lad I served a term / As office boy to an Attorney’s firm. / I cleaned the windows and I swept the floor, / And I polished up the handle of the big front door. / I polished up that handle so successfullee / That now I am the Ruler of the Queen’s Navee! (*Bab Ballads and Savoy Songs*; ebook 15370)
- K: Now, landsmen all, whoever you may be, / If you want to rise to the top of the tree, / If your soul isn’t fettered to an office stool, / Be careful to be guided by this golden rule— / Stick close to your desks and never go to sea, / And you all may be Rulers of the Queen’s Navee! (*Bab Ballads and Savoy Songs*; ebook 15370)
- S: Dicky-bird, why do you sit / Singing… (ebook 15370)
- K: The law is the true embodiment / Of everything that’s excellent. / It has no kind of fault or flaw, / And I, my lords, embody the Law. (*Bab Ballads and Savoy Songs*; ebook 15370)
- K: Life’s a pudding full of plums; / Care’s a canker that benumbs. / Wherefore waste our elocution / On impossible solution? / Life’s a pleasant institution, / Let us take it as it comes! (*The tangled Skein*; ebook 15370)
- K: In enterprise of martial kind, / When there was any fighting, / He led his regiment from behind, / He found it less exciting. (*Bab Ballads and Savoy Songs*; ebook 15370)
- S: In Westminster Hall I danced a dance,… (ebook 15370)
- P: And a very nice girl you’ll find… (ebook 15370)
- K: Of that there is no manner of doubt— / No probable, possible shadow of doubt— / No possible doubt whatever. (*Bab Ballads and Savoy Songs*; ebook 15370)
- S: My object all sublime / I shall… (ebook 15370)
- K: When Wellington thrashed Bonaparte, / As every child can tell, / The House of Peers, throughout the war, / Did nothing in particular, / And did it very well; / Yet Britain set the world a-blaze / In good King George’s glorious days! (*Bab Ballads and Savoy Songs*; ebook 15370)
- S: Ah, pray make no mistake, / We… (ebook 15370)
- K: Oh, philosophers may sing / Of the troubles of a King, / But of pleasures there are many and of troubles there are none; / And the culminating pleasure / That we treasure beyond measure / Is the gratifying feeling that our duty has been done! (*Bab Ballads and Savoy Songs*; ebook 15370)
- K: Is life a boon? / If so? it must befal / That Death, whene’er he call, / Must call too soon. (*Bab Ballads and Savoy Songs*; ebook 15370)

### Charles Lamb: 10 kept of 22

- S: And here I must have leave, in… (ebook 10343)
- S: To one like Elia, whose treasures are… (ebook 10343)
- K: A clear fire, a clean hearth, and the rigour of the game. (*The Works of Charles and Mary Lamb*; ebook 10343)
- K: Next to making a child an infidel, is the letting him know that there are infidels at all. Credulity is the man’s weakness, but the child’s strength. (*Witches, and Other Night Fears*, 1823; ebook 10343)
- K: I love to lose myself in other men’s minds. When I am not walking, I am reading; I cannot sit and think. (*Detached Thoughts on Books and Reading*, 1833; ebook 10343)
- K: How sickness enlarges the dimensions of a man’s self to himself! he is his own exclusive object. Supreme selfishness is inculcated upon him as his only duty. ’Tis the Two Tables of the Law to him. (*The Convalescent*, 1833; ebook 10343)
- S: From a poor man, poor in Time,… (ebook 10343)
- S: Each day used to be individually felt… (ebook 10343)
- S: Sunday itself—that unfortunate failure of a holyday… (ebook 10343)
- K: A man can never have too much Time to himself, nor too little to do. Had I a little son, I would christen him NOTHING-TO-DO; he should do nothing. Man, I verily believe, is out of his element as long as he is operative. I am altogether for the life contemplative. (*The Works of Charles and Mary Lamb*; ebook 10343)
- K: I have done all that I came into this world to do. I have worked task work, and have the rest of the day to myself. (*The Works of Charles and Mary Lamb*; ebook 10343)
- S: It is a pistol let off at… (ebook 10343)
- P: A good-natured woman though, which is as… (ebook 10343)
- K: Anything awful makes me laugh. I misbehaved once at a funeral. (*The Works of Charles and Mary Lamb*; ebook 10343)
- K: The man must have a rare recipe for melancholy who can be dull in Fleet Street. (*The Works of Charles Lamb in Four Volumes*; ebook 14129)
- S: Nursed amid her noise, her crowds, her… (ebook 14129)
- S: Or in any terms relate / Half… (ebook 14129)
- S: Thou through such a mist dost show… (ebook 14129)
- S: Nay, rather, / Plant divine, of rarest… (ebook 14129)
- K: Riddle of destiny, who can show / What thy short visit meant, or know / What thy errand here below? (*On an Infant Dying as Soon as Born*, 1827; ebook 14129)
- S: I like you, and your book, ingenuous… (ebook 14129)
- K: Some cry up Haydn, some Mozart, / Just as the whim bites; for my part, / I do not care a farthing candle / For either of them, or for Handel.— / Cannot a man live free and easy, / Without admiring Pergolesi? (*The Works of Charles Lamb in Four Volumes*; ebook 14129)

### Thomas Browne: 27 kept of 37

- K: I could never divide my self from any man upon the difference of an opinion, or be angry with his judgment for not agreeing with me in that from which perhaps within a few days I should dissent my self. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: I love to lose my self in a mystery, to pursue my Reason to an O altitudo! ’Tis my solitary recreation to pose my apprehension with those involved Ænigma’s and riddles of the Trinity, with Incarnation, and Resurrection. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: I have often admired the mystical way of Pythagoras, and the secret Magick of numbers. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: The severe Schools shall never laugh me out of the Philosophy of Hermes, that this visible World is but a Picture of the invisible, wherein as in a Pourtraict, things are not truely, but in equivocal shapes, and as they counterfeit some more real substance in that invisible Fabrick. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: In brief, all things are artificial; for Nature is the Art of God. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: This is a vice in them, that were a vertue in us; for obstinacy in a bad Cause is but constancy in a good. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: Persecution is a bad and indirect way to plant Religion: It hath been the unhappy method of angry Devotions, not only to confirm honest Religion, but wicked Heresies, and extravagant Opinions. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: I believe the World grows near its end, yet is neither old nor decayed, nor shall ever perish upon the ruines of its own Principles. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: How shall the dead arise, is no question of my Faith; to believe only possibilities, is not Faith, but meer Philosophy. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: They that endeavour to abolish Vice, destroy also Virtue; for contraries, though they destroy one another, are yet in life of one another. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: No man can justly censure or condemn another, because indeed no man truly knows another. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: But how shall we expect Charity towards others, when we are uncharitable to our selves? Charity begins at home, is the voice of the World; yet is every man his greatest enemy, and as it were, his own Executioner. (*The Works of Sir Thomas Browne*; ebook 39960)
- S: Again, to speak nothing of the Sin… (ebook 39960)
- K: I boast nothing, but plainly say, we all labour against our own cure; for death is the cure of all diseases. (*The Works of Sir Thomas Browne*; ebook 39960)
- K: Now for my life, it is a miracle of thirty years, which to relate, were not a History, but a piece of Poetry, and would sound to common ears like a Fable; for the World, I count it not an Inn, but an Hospital; and a place not to live, but to dye in. (*The Works of Sir Thomas Browne*; ebook 39960)
- S: Men that look upon my outside, perusing… (ebook 39960)
- K: There is surely a piece of Divinity in us, something that was before the Elements, and owes no homage unto the Sun. (*The Works of Sir Thomas Browne*; ebook 39960)
- S: There is no felicity in that the… (ebook 39960)
- S: In the deep discovery of the Subterranean… (ebook 39962)
- S: A Dialogue between two Infants in the… (ebook 39962)
- K: Were the happinesse of next world as closely apprehended as the felicities of this, it were a martyrdome to live; and unto such as consider none hereafter, it must be more then death to die, which makes us amazed at those audacities, that durst be nothing, and return into their Chaos again. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: Time which antiquates Antiquities, and hath an art to make dust of all things, hath yet spared these minor Monuments. (*The Works of Sir Thomas Browne*; ebook 39962)
- S: But the long habit of living indisposeth… (ebook 39962)
- K: What Song the Syrens sang, or what name Achilles assumed when he hid himself among women, though puzling questions are not beyond all conjecture. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: Darknesse and light divide the course of time, and oblivion shares with memory, a great part even of our living beings; we slightly remember our felicities, and the smartest stroaks of affliction leave but short smart upon us. Sense endureth no extremities, and sorrows destroy us or themselves. To weep into stones are fables. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: But man is a Noble Animal, splendid in ashes, and pompous in the grave, solemnizing Nativities and Deaths with equal lustre, nor omitting Ceremonies of bravery, in the infamy of his nature. (*The Works of Sir Thomas Browne*; ebook 39962)
- S: That Vulcan gave arrows unto Apollo and… (ebook 39962)
- K: The Sunne it self is but the dark simulachrum, and light but the shadow of God. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: Be substantially great in thy self, and more than thou appearest unto others; and let the World be deceived in thee, as they are in the Lights of Heaven. (*The Works of Sir Thomas Browne*; ebook 39962)
- S: Burden not the back of Aries, Leo,… (ebook 39962)
- K: To ruminate upon evils, to make critical notes upon injuries, and be too acute in their apprehensions, is to add unto our own Tortures, to feather the Arrows of our Enemies, to lash our selves with the Scorpions of our Foes, and to resolve to sleep no more. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: The created World is but a small Parenthesis in Eternity; and a short interposition for a time between such a state of duration, as was before it and may be after it. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: Half our days we pass in the shadow of the earth; and the brother of death exacteth a third part of our lives. (*The Works of Sir Thomas Browne*; ebook 39962)
- S: Happy are they that go to bed… (ebook 39962)
- K: A little water makes a sea; a small puff of wind a tempest. (*The Works of Sir Thomas Browne*; ebook 39962)
- K: That some have never dreamed, is as improbable as that some have never laughed. (*The Works of Sir Thomas Browne*; ebook 39962)
- S: That children dream not the first half-year;… (ebook 39962)

### William Stanley Jevons: 0 kept of 1

- P: I shall endeavour to show that, however… (ebook 74864)

### Coventry Patmore: 11 kept of 17

- S: My little Son, who look’d from thoughtful… (ebook 4009)
- K: Thou Primal Love, who grantest wings / And voices to the woodland birds, / Grant me the power of saying things / Too simple and too sweet for words! (*The Angel in the House*, 1854; ebook 4099)
- K: Strong passions mean weak will, and he / Who truly knows the strength and bliss / Which are in love, will own with me / No passion but a virtue ’tis. (*The Angel in the House*, 1854; ebook 4099)
- S: Kind souls, you wonder why, love you,… (ebook 4099)
- K: Love wakes men, once a lifetime each; / They lift their heavy lids, and look; / And, lo, what one sweet page can teach, / They read with joy, then shut the book. (*The Angel in the House*, 1854; ebook 4099)
- S: I drew my bride, beneath the moon,… (ebook 4099)
- K: The moods of love are like the wind, / And none knows whence or why they rise: / I ne’er before felt heart and mind / So much affected through mine eyes. (*The Angel in the House*, 1854; ebook 4099)
- S: He lands her charms; her beauty’s glow… (ebook 4099)
- K: What seems to us for us is true. / The planet has no proper light, / And yet, when Venus is in view, / No primal star is half so bright. (*The Angel in the House*, 1854; ebook 4099)
- S: That’s Lais! Thus Lucretia’s known: / The… (ebook 4099)
- K: ‘I saw you take his kiss!’ ‘’Tis true.’ / ‘O, modesty!’ ‘’Twas strictly kept: / He thought me asleep; at least, I knew / He thought I thought he thought I slept.’ (*The Angel in the House*, 1854; ebook 4099)
- K: ‘The bliss which woman’s charms bespeak, / I’ve sought in many, found in none!’ / ‘In many ’tis in vain you seek / What only can be found in one.’ (*The Angel in the House*, 1854; ebook 4099)
- K: I vow’d unvarying faith, and she, / To whom in full I pay that vow, / Rewards me with variety / Which men who change can never know. (*The Angel in the House*, 1854; ebook 4099)
- K: How light the touches are that kiss / The music from the chords of life! (*The Angel in the House*, 1854; ebook 4099)
- K: For want of me the world’s course will not fail: / When all its work is done, the lie shall rot; / The truth is great, and shall prevail, / When none cares whether it prevail or not. (*The Unknown Eros*, 1877; ebook 13672)
- S: The sunshine dreaming upon Salmon’s height /… (ebook 13672)
- K: The Midge’s wing beats to and fro / A thousand times ere one can utter ‘O!’ (*The Unknown Eros*, 1877; ebook 13672)

### Robert Graves: 6 kept of 17

- K: It doesn’t matter what’s the cause, / What wrong they say we’re righting, / A curse for treaties, bonds and laws, / When we’re to do the fighting! (*Fairies and Fusiliers*, 1917; ebook 10122)
- S: Let statesmen bluster, bark and bray, /… (ebook 10122)
- K: The child alone a poet is: / Spring and Fairyland are his. / Truth and Reason show but dim, / And all’s poetry with him. (*Fairies and Fusiliers*, 1917; ebook 10122)
- S: Wisdom made him old and wary /… (ebook 10122)
- S: Robin, and Red Riding Hood / Take… (ebook 10122)
- K: When a dream is born in you / With a sudden clamorous pain, / When you know the dream is true / And lovely, with no flaw nor stain, / O then, be careful, or with sudden clutch / You’ll hurt the delicate thing you prize so much. (*Fairies and Fusiliers*, 1917; ebook 10122)
- K: Poet, never chase the dream. / Laugh yourself and turn away. / Mask your hunger, let it seem / Small matter if he come or stay; / But when he nestles in your hand at last, / Close up your fingers tight and hold him fast. (*Fairies and Fusiliers*, 1917; ebook 10122)
- S: Through the window I can see /… (ebook 10122)
- S: When I’m killed, don’t think of me… (ebook 10122)
- S: Children born of fairy stock / Never… (ebook 10122)
- S: Every fairy child may keep / Two… (ebook 10122)
- K: Another War soon gets begun, / A dirtier, a more glorious one; / Then, boys, you’ll have to play, all in; / It’s the cruellest team will win. / So hold your nose against the stink / And never stop too long to think. (*Fairies and Fusiliers*, 1917; ebook 10122)
- K: With a fork drive Nature out, / She will ever yet return; / Hedge the flowerbed all about, / Pull or stab or cut or burn, / She will ever yet return. (*Fairies and Fusiliers*, 1917; ebook 10122)
- S: Baffled gardener, you behold / New beginnings… (ebook 10122)
- S: Let Cupid smile and the fiend must… (ebook 10122)
- S: Christ of His gentleness / Thirsting and… (ebook 10122)
- S: His eyes are quickened so with grief,… (ebook 47824)

### Florence Nightingale: 0 kept of 1

- F: I use the word nursing for want… (ebook 12439)

### Wallace Stevens: 12 kept of 34

- S: Yes: but the color of the heavy… (ebook 78743)
- K: Twenty men crossing a bridge, / Into a village, / Are twenty men crossing twenty bridges, / Into twenty villages, / Or one man / Crossing a single bridge into a village. (*Metaphors of a Magnifico*, 1923; ebook 78743)
- S: The boots of the men clump /… (ebook 78743)
- S: The book of moonlight is not written… (ebook 78743)
- S: And as he came he saw that… (ebook 78743)
- S: He made a singular collation. Thus: /… (ebook 78743)
- S: A few things for themselves, / Convolvulus… (ebook 78743)
- S: Donna, donna, dark, / Stooping in indigo… (ebook 78743)
- K: The soul, he said, is composed / Of the external world. (*Anecdote of Men by the Thousand*, 1923; ebook 78743)
- P: The dress of a woman of Lhassa,… (ebook 78743)
- S: Gloomy grammarians in golden gowns, / Meekly… (ebook 78743)
- S: So speech of your processionals returns /… (ebook 78743)
- K: Poetry is the supreme fiction, madame. / Take the moral law and make a nave of it / And from the nave build haunted heaven. Thus, / The conscience is converted into palms, / Like windy citherns hankering for hymns. (*A High-Toned Old Christian Woman*, 1923; ebook 78743)
- S: This will make widows wince. But fictive… (ebook 78743)
- S: Call the roller of big cigars, /… (ebook 78743)
- K: Only, here and there, an old sailor, / Drunk and asleep in his boots, / Catches tigers / In red weather. (*Disillusionment of Ten O'Clock*, 1923; ebook 78743)
- S: Complacencies of the peignoir, and late /… (ebook 78743)
- K: What is divinity if it can come / Only in silent shadows and in dreams? (*Sunday Morning*, 1923; ebook 78743)
- F: But in contentment I still feel /… (ebook 78743)
- S: Chieftain Iffucan of Azcan in caftan /… (ebook 78743)
- K: I placed a jar in Tennessee, / And round it was, upon a hill. / It made the slovenly wilderness / Surround that hill. (*Anecdote of the Jar*, 1923; ebook 78743)
- S: It took dominion everywhere. / The jar… (ebook 78743)
- K: That strange flower, the sun, / Is just what you say. / Have it your way. (*Gubbinal*, 1923; ebook 78743)
- S: In the green water, clear and warm,… (ebook 78743)
- S: Upon the bank, she stood / In… (ebook 78743)
- S: She walked upon the grass, / Still… (ebook 78743)
- S: A breath upon her hand / Muted… (ebook 78743)
- K: Beauty is momentary in the mind— / The fitful tracing of a portal; / But in the flesh it is immortal. (*Peter Quince at the Clavier*, 1923; ebook 78743)
- S: Susanna’s music touched the bawdy strings /… (ebook 78743)
- K: Among twenty snowy mountains, / The only moving thing / Was the eye of the black bird. (*Thirteen Ways of Looking at a Blackbird*, 1923; ebook 78743)
- K: I do not know which to prefer, / The beauty of inflections / Or the beauty of innuendoes, / The blackbird whistling / Or just after. (*Thirteen Ways of Looking at a Blackbird*, 1923; ebook 78743)
- S: O thin men of Haddam, / Why… (ebook 78743)
- K: I know noble accents / And lucid, inescapable rhythms; / But I know, too, / That the blackbird is involved / In what I know. (*Thirteen Ways of Looking at a Blackbird*, 1923; ebook 78743)
- K: It was evening all afternoon. / It was snowing / And it was going to snow. / The blackbird sat / In the cedar-limbs. (*Thirteen Ways of Looking at a Blackbird*, 1923; ebook 78743)

### Samuel Rogers: 4 kept of 9

- K: Hail, MEMORY, hail! in thy exhaustless mine / From age to age unnumber’d treasures shine! / Thought and her shadowy brood thy call obey, / And Place and Time are subject to thy sway! (*Poems*; ebook 13586)
- S: Hence, to the realms of Night, dire… (ebook 13586)
- S: Lo, steel-clad War his gorgeous standard rears!… (ebook 13586)
- S: The scourge and ridicule of Goth and… (ebook 13586)
- K: Oh, if you knew the pensive pleasure / That fills my bosom when I sigh, / You would not rob me of a treasure / Monarchs are too poor to buy. (*Poems*; ebook 13586)
- S: Sweet drop of pure and pearly light!… (ebook 13586)
- K: That very law which moulds a tear, / And bids it trickle from its source, / That law preserves the earth a sphere, / And guides the planets in their course. (*Poems*; ebook 13586)
- K: Mine be a cot beside the hill, / A bee-hive’s hum shall sooth my ear; / A willowy brook, that turns a mill, / With many a fall shall linger near. (*A Wish*, 1834; ebook 13586)
- S: The village-church, among the trees, / Where… (ebook 13586)

### George Fitzhugh: 0 kept of 14

- P: My chief aim has been to shew,… (ebook 35481)
- P: But the capitalist, living on his income,… (ebook 35481)
- P: We say allowance, not wages; for neither… (ebook 35481)
- P: We contend that it was the origin… (ebook 35481)
- P: This vampire capitalist class impose all the… (ebook 35481)
- P: Liberty of the press, liberty of speech,… (ebook 35481)
- P: Money is the great weapon in free,… (ebook 35481)
- G (ebook 35481)
- P: Your freemen at the North do the… (ebook 35481)
- P: The Abolitionists and Socialists, who, alone, have… (ebook 35481)
- G (ebook 35481)
- P: He is not free, because he has… (ebook 35481)
- P: The manner in which the change shall… (ebook 35481)
- P: This would be an act of simple… (ebook 35481)

### Dinah Craik: 0 kept of 1

- N: My son’s my son till he gets… (ebook 13461)

### Thomas Hood: 5 kept of 17

- S: I saw old Autumn in the misty… (ebook 15652)
- K: I remember, I remember, / The house where I was born, / The little window where the sun / Came peeping in at morn; / He never came a wink too soon, / Nor brought too long a day, / But now, I often wish the night / Had borne my breath away! (*I Remember, I Remember*, 1827; ebook 15652)
- S: Partakers of the green and pleasant earth:—… (ebook 15652)
- K: O give her, then, her tribute just, / Her sighs and tears, and musings holy; / There is no music in the life / That sounds with idiot laughter solely; / There’s not a string attuned to mirth, / But has its chord in Melancholy. (*Ode to Melancholy*; ebook 15652)
- S: And, lo! the universal air / Seemed… (ebook 15652)
- S: My head was like an ardent coal,… (ebook 15652)
- S: That very night, while gentle sleep /… (ebook 15652)
- K: Each cloud-capped mountain is a holy altar; / An organ breathes in every grove; / And the full heart’s a Psalter, / Rich in deep hymns of gratitude and love! (*Ode to Rae Wilson*; ebook 15652)
- S: Oh bed! oh bed! delicious bed! /… (ebook 15652)
- S: There’s double beauty whenever a Swan /… (ebook 15652)
- S: How widely its agencies vary— / To… (ebook 15652)
- S: His death, which happen’d in his berth,… (ebook 15652)
- K: Ben Battle was a soldier bold, / And used to war’s alarms; / But a cannon-ball took off his legs, / So he laid down his arms! (*The Poetical Works of Thomas Hood*; ebook 15652)
- S: So here I’ll lie, my morning calls… (ebook 15652)
- F: Straight down the Crooked Lane, / And… (ebook 15652)
- S: For me, I neither know nor care… (ebook 56712)
- K: Never go to France / Unless you know the lingo, / If you do, like me, / You will repent by jingo. (*French and English*, 1839; ebook 59269)

### Alfred Noyes: 0 kept of 21

- S: For, when we came to it, we… (ebook 30501)
- Y: We wished them alive again; but soon… (ebook 30501)
- S: The Flower above all other flowers, /… (ebook 30501)
- S: Like the dawn upon a dream /… (ebook 30501)
- Y: Every little glimmering pond / Claims the… (ebook 30501)
- S: All the shores when day is done… (ebook 30501)
- Y: Beauty is a fading flower, / Truth… (ebook 30501)
- S: We have come by curious ways /… (ebook 30501)
- S: Deep in every heart it lies /… (ebook 30501)
- S: Yes; as the music changes, / Like… (ebook 30501)
- S: It mocks me as it flies, I… (ebook 30501)
- S: No one would believe us if we… (ebook 30501)
- S: Put away your muskets, lay aside the… (ebook 30501)
- S: He was once our trumpeter, now his… (ebook 30501)
- Y: The wind was a torrent of darkness… (ebook 30501)
- Y: One kiss, my bonny sweetheart, I’m after… (ebook 30501)
- S: Dawn, ever bearing some divine increase /… (ebook 30501)
- S: Once more I hear the everlasting sea… (ebook 30599)
- Y: Heart of my heart, the world is… (ebook 30599)
- S: Heart of my heart, we cannot die!… (ebook 30599)
- S: Heart of my heart, we are one… (ebook 30599)

### Ella Wheeler Wilcox: 17 kept of 26

- S: The final word in the title of… (ebook 6667)
- K: You never can tell when you do an act / Just what the result will be; / But with every deed you are sowing a seed, / Though the harvest you may not see. (*Poems of Power*; ebook 6667)
- K: They follow the law of the universe— / Each thing must create its kind; / And they speed o’er the track to bring you back / Whatever went out from your mind. (*Poems of Power*; ebook 6667)
- S: Not in some cloister or cave, /… (ebook 6667)
- K: However the battle is ended, / Though proudly the victor comes / With fluttering flags and prancing nags / And echoing roll of drums, / Still truth proclaims this motto / In letters of living light,— / No question is ever settled / Until it is settled right. (*Poems of Power*; ebook 6667)
- K: So many gods, so many creeds, / So many paths that wind and wind, / While just the art of being kind, / Is all the sad world needs. (*Poems of Power*; ebook 6667)
- S: Oh, you who read some song that… (ebook 16776)
- S: With all due thanks and appreciation for… (ebook 16776)
- K: All love that has not friendship for its base / Is like a mansion built upon the sand. (*Poems of Passion*; ebook 16776)
- K: Laugh, and the world laughs with you; / Weep, and you weep alone; / For the sad old earth must borrow its mirth, / But has trouble enough of its own. / Sing, and the hills will answer; / Sigh, it is lost on the air; / The echoes bound to a joyful sound, / But shrink from voicing care. (*Poems of Passion*; ebook 16776)
- K: Rejoice, and men will seek you; / Grieve, and they turn and go; / They want full measure of all your pleasure, / But they do not need your woe. / Be glad, and your friends are many; / Be sad, and you lose them all; / There are none to decline your nectar’d wine, / But alone you must drink life’s gall. (*Poems of Passion*; ebook 16776)
- K: There is room in the halls of pleasure / For a large and lordly train, / But one by one we must all file on / Through the narrow aisles of pain. (*Poems of Passion*; ebook 16776)
- S: There is no language that Love does… (ebook 3228)
- S: Look to the Great Eternal Cause /… (ebook 3228)
- S: And if pretension for a time deceive,… (ebook 3228)
- S: Not to the curious or impatient soul… (ebook 3228)
- K: Give, and thou shalt receive. Give thoughts of cheer, / Of courage and success, to friend and stranger. / And from a thousand sources, far and near, / Strength will be sent thee in thy hour of danger. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: Give of thy love, nor wait to know the worth / Of what thou lovest; and ask no returning. / And wheresoe’er thy pathway leads on earth, / There thou shalt find the lamp of love-light burning. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- S: Between the finite and the infinite /… (ebook 3228)
- K: Hell is wherever Love is not, and Heaven / Is Love’s location. No dogmatic creed, / No austere faith based on ignoble fear / Can lead thee into realms of joy and peace. / Unless the humblest creatures on the earth / Are bettered by thy loving sympathy / Think not to find a Paradise beyond. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: There is no sudden entrance into Heaven. / Slow is the ascent by the path of Love. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: Each mental wave we send out from the mind, / Or base, or kind, / Completes its circuit, then with added force / Seeks its own source. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: Divine the Powers that on this trio wait. / Supreme their conquest, over Time and Fate. / Love, Work, and Faith—these three alone are great. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: Who climbs the mountain does not always climb. / The winding road slants downward many a time; / Yet each descent is higher than the last. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: Who would attain to summits still and fair, / Must nerve himself through valleys of despair. (*Poems of Progress and New Thought Pastels*; ebook 3228)
- K: There is no chance, no destiny, no fate, / Can circumvent or hinder or control / The firm resolve of a determined soul. (*Will*, 1913; ebook 3238)

### Daniel Webster: 8 kept of 12

- K: Living under the heavenly light of revelation, they hoped to find all the social dispositions, all the duties which men owe to each other and to society, enforced and performed. Whatever makes men good Christians, makes them good citizens. (*The Works of Daniel Webster*; ebook 36843)
- S: VENERABLE MEN! you have come down to… (ebook 36843)
- K: If the true spark of religious and civil liberty be kindled, it will burn. (*The Works of Daniel Webster*; ebook 36843)
- K: In a day of peace, let us advance the arts of peace and the works of peace. (*develop*, 1825; ebook 36843)
- K: Commerce and the arts augmented general and individual knowledge; and knowledge is the only fountain, both of the love and the principles of human liberty. (*The Works of Daniel Webster*; ebook 36843)
- S: As there was no liberty in Spain,… (ebook 36843)
- K: Standing armies are the oppressive instruments for governing the people, in the hands of hereditary and arbitrary monarchs. (*The Works of Daniel Webster*; ebook 36843)
- K: It is my living sentiment, and by the blessing of God it shall be my dying sentiment, Independence, now, and INDEPENDENCE FOR EVER. (*The Works of Daniel Webster*; ebook 36843)
- K: He studies to use his land so as not to abuse it. (*The Works of Daniel Webster*; ebook 36843)
- S: I cannot question it; and I have… (ebook 36843)
- S: Suppose that, by some new discovery, or… (ebook 36843)
- K: Mr. President, I shall enter on no encomium upon Massachusetts; she needs none. There she is. Behold her, and judge for yourselves. There is her history; the world knows it by heart. The past, at least, is secure. There is Boston, and Concord, and Lexington, and Bunker Hill; and there they will remain forever. (*Daniel Webster for Young Americans*, 1830; ebook 41300)

### Jean Ingelow: 4 kept of 17

- S: Crowds of bees are giddy with clover,… (ebook 13223)
- S: Glitters the dew and shines the river,… (ebook 13223)
- S: And sweeter woman ne’er drew breath /… (ebook 13223)
- K: Man dwells apart, though not alone, / He walks among his peers unread; / The best of thoughts which he hath known. / For lack of listeners are not said. (*Afternoon at a Parsonage*, 1863; ebook 13223)
- S: To bear, to nurse, to rear, /… (ebook 13223)
- S: There was a child; but he is… (ebook 13224)
- S: Like coral insects multitudinous / The minutes… (ebook 13224)
- S: We may not stay to watch if… (ebook 13224)
- K: Ay, and remote, as the dead lords of song, / Great masters who have made us what we are, / For thou and they have taught us how to long / And feel a sacred want of the fair and far: / Reign, and keep life in this our deep desire— / Our only greatness is that we aspire. (*A Snow Mountain*, 1871; ebook 13224)
- S: My God, how short our happy days… (ebook 13224)
- S: Man is the miracle in nature. God… (ebook 13224)
- S: It seemed proper indeed to crowd the… (ebook 12303)
- S: A thing that is very unexpected and… (ebook 12303)
- K: It would be hard to say of any man that he is never right. If he is always thinking that he has forgotten a certain lady, surely he is right sometimes. (*Fated to Be Free*, 1875; ebook 12303)
- S: I neither gain nor lose. I can… (ebook 12303)
- S: Is it what we impart, or impute… (ebook 12303)
- K: There is nothing so unreasonable as infancy, excepting the maturer stages of life. (*Fated to Be Free*, 1875; ebook 12303)

### Robert Boyle: 1 kept of 6

- S: It seems not absurd to conceive that… (ebook 22914)
- S: For the first, as you well know,… (ebook 22914)
- S: It may likewise be granted, that those… (ebook 22914)
- S: If Themistius were here, he would not… (ebook 22914)
- S: And if the matter of the Philosophers… (ebook 22914)
- K: And I question not that to a Wise man, and consequently to Eleutherius, it will be lesse considerable to know, what Men Have thought of Things, then what they Should have thought. (*The Sceptical Chymist*, 1661; ebook 22914)

### William Penn: 1 kept of 1

- K: True godliness does not turn men out of the world, but enables them to live better in it, and excites their endeavours to mend it; not to hide their candle under a bushel, but to set it upon a table in a candlestick. (*No cross, no crown*, 1682; ebook 44895)

### Horace Mann: 1 kept of 1

- K: Ignorance breeds monsters to fill up all the vacuities of the soul that are unoccupied by the verities of knowledge. (*Slavery*, 1849; ebook 70681)

### John Oliver Hobbes: 2 kept of 2

- K: A statesman’s words, like butcher’s meat, should be well weighed. (*Robert Orange*, 1900; ebook 27997)
- K: We must know the measure of a man’s desires before we can sound the depths of his regrets. (*Robert Orange*, 1900; ebook 27997)

### Francis Beaumont: 0 kept of 3

- S: She’s private to her self, and best… (ebook 45781)
- F: Pio. Aqua-fortis / I say again: what’s… (ebook 47156)
- F: Bob. This is strong Physick Signior, /… (ebook 47156)

### Isaac Watts: 0 kept of 1

- P: Hush, my dear! Lie still, and slumber!… (ebook 13439)

### Robert Bridges: 7 kept of 25

- K: Beneath the crisp and wintry carpet hid / A million buds but stay their blossoming; / And trustful birds have built their nests amid / The shuddering boughs, and only wait to sing / Till one soft shower from the south shall bid, / And hither tempt the pilgrim steps of spring. (*The Growth of Love*, 1876; ebook 37804)
- S: I live on hope and that I… (ebook 37804)
- K: Were I a cloud I’d gather / My skirts up in the air, / And fly I well know whither, / And rest I well know where. (*The Cliff-Top*, 1879; ebook 37804)
- S: I will not let thee go. /… (ebook 37804)
- S: When first we met we did not… (ebook 37804)
- K: Whither, O splendid ship, thy white sails crowding, / Leaning across the bosom of the urgent West, / That fearest nor sea rising, nor sky clouding, / Whither away, fair rover, and what thy quest? (*A Passer-By*, 1879; ebook 37804)
- S: Scatter the clouds that hide / The… (ebook 37804)
- S: I have loved flowers that fade, /… (ebook 37804)
- S: Then boys I heard, as they went… (ebook 37804)
- S: Perfect little body, without fault or stain… (ebook 37804)
- S: Awake, my heart, to be loved, awake,… (ebook 37804)
- S: Awake, the land is scattered with light,… (ebook 37804)
- S: The evening darkens over / After a… (ebook 37804)
- K: I love all beauteous things, / I seek and adore them; / God hath no better praise, / And man in his hasty days / Is honoured for them. (*The Poetical Works of Robert Bridges, Excluding the Eight Dramas*; ebook 37804)
- S: I too will something make / And… (ebook 37804)
- S: The storm is over, the land hushes… (ebook 37804)
- D: Sée! sléep hath fallen: the trees are… (ebook 37804)
- K: So sweet love seemed that April morn, / When first we kissed beside the thorn, / So strangely sweet, it was not strange / We thought that love could never change. (*The Poetical Works of Robert Bridges, Excluding the Eight Dramas*; ebook 37804)
- K: But I can tell—let truth be told— / That love will change in growing old; / Though day by day is nought to see, / So delicate his motions be. (*So Sweet Love Seemed*, 1879; ebook 37804)
- S: Alone, aloud in the raptured ear of… (ebook 37804)
- S: When Death to either shall come,— /… (ebook 37804)
- S: Surely thy body is thy mind, /… (ebook 37804)
- K: Fool! thou that hast impossibly desired / And now impatiently despairest, see / How nought is changed: Joy’s wisdom is attired / Splendid for others’ eyes if not for thee: / Not love or beauty or youth from earth is fled: / If they delite thee not, ’tis thou art dead. (*Melancholia*; ebook 37804)
- W: A frosty Christmas Eve when the stars… (ebook 55031)
- W: But to me heard afar it was… (ebook 55031)

### David Ricardo: 7 kept of 24

- S: The produce of the earth—all that is… (ebook 33310)
- K: Utility then is not the measure of exchangeable value, although it is absolutely essential to it. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- S: Possessing utility, commodities derive their exchangeable value… (ebook 33310)
- K: Rent is that portion of the produce of the earth, which is paid to the landlord for the use of the original and indestructible powers of the soil. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- S: Population regulates itself by the funds which… (ebook 33310)
- S: If I discover a manure which will… (ebook 33310)
- S: It has therefore been justly observed, that… (ebook 33310)
- S: Labour, like all other things which are… (ebook 33310)
- K: The farmer and manufacturer can no more live without profit, than the labourer without wages. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- K: No extension of foreign trade will immediately increase the amount of value in a country, although it will very powerfully contribute to increase the mass of commodities, and therefore the sum of enjoyments. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- K: Under a system of perfectly free commerce, each country naturally devotes its capital and labour to such employments as are most beneficial to each. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- S: By stimulating industry, by rewarding ingenuity, and… (ebook 33310)
- S: Every transaction in commerce is an independent… (ebook 33310)
- S: Whenever the current of money is forcibly… (ebook 33310)
- S: If English money was of the same… (ebook 33310)
- K: The demand for money is regulated entirely by its value, and its value by its quantity. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- S: But it is clear that the price… (ebook 33310)
- S: But a tax on luxuries would have… (ebook 33310)
- S: A bounty on the exportation of corn… (ebook 33310)
- S: If the comprehensive mind of Adam Smith… (ebook 33310)
- S: Whether a bank lent one million, ten… (ebook 33310)
- K: The opinion that the price of commodities depends solely on the proportion of supply to demand, or demand to supply, has become almost an axiom in political economy, and has been the source of much error in that science. (*On The Principles of Political Economy, and Taxation*, 1821; ebook 33310)
- S: I have already expressed my opinion on… (ebook 33310)
- F: Variations in the value of money make… (ebook 33310)

### Charles Churchill (satirist): 15 kept of 20

- K: Genius is of no country; her pure ray / Spreads all abroad, as general as the day; / Foe to restraint, from place to place she flies, / And may hereafter e’en in Holland rise. (*Poetical Works*; ebook 8592)
- K: Statesman all over, in plots famous grown, / He mouths a sentence, as curs mouth a bone. (*Poetical Works*; ebook 8592)
- K: Fashion!—a word which knaves and fools may use, / Their knavery and folly to excuse. / To copy beauties, forfeits all pretence / To fame—to copy faults, is want of sense. (*Poetical Works*; ebook 8592)
- S: With all the native vigour of sixteen,… (ebook 8592)
- S: I laugh at those who, when the… (ebook 8592)
- K: The two extremes appear like man and wife, / Coupled together for the sake of strife. (*Poetical Works*; ebook 8592)
- K: Where he falls short, ’tis Nature’s fault alone; / Where he succeeds, the merit’s all his own. (*Poetical Works*; ebook 8592)
- S: Question and answer he by turns must… (ebook 8592)
- S: When foes insult, and prudent friends dispense,… (ebook 8592)
- K: No statesman e’er will find it worth his pains / To tax our labours, and excise our brains. (*Poetical Works*; ebook 8592)
- K: Burthens like these, vile earthly buildings bear; / No tribute’s laid on castles in the air. (*Poetical Works*; ebook 8592)
- K: Keep up appearances; there lies the test; / The world will give thee credit for the rest. (*Poetical Works*; ebook 8592)
- K: Amongst the sons of men how few are known / Who dare be just to merit not their own! (*Poetical Works*; ebook 8592)
- K: Then shalt thou find, whilst friends with foes conspire, / To give more proof than virtue would desire, / Thy danger chiefly lies in acting well; / No crime’s so great as daring to excel. (*Poetical Works*; ebook 8592)
- K: When fiction rises pleasing to the eye, / Men will believe, because they love the lie; / But Truth herself, if clouded with a frown, / Must have some solemn proof to pass her down. (*Poetical Works*; ebook 8592)
- K: With curious art the brain, too finely wrought, / Preys on herself, and is destroy’d by thought. / Constant attention wears the active mind, / Blots out her powers, and leaves a blank behind. (*Poetical Works*; ebook 8592)
- K: Men the most infamous are fond of fame, / And those who fear not guilt, yet start at shame. (*The Author*, 1763; ebook 8592)
- K: By various ways, these sons of Chance / Their fortunes labour’d to advance, / Well knowing, by unerring rules, / Knaves starve not in the land of fools. (*Poetical Works*; ebook 8592)
- S: Why should we fear? and what? The… (ebook 8592)
- K: Drawn by Conceit from Reason’s plan, / How vain is that poor creature, Man! / How pleased is every paltry elf / To prate about that thing, himself! (*Poetical Works*; ebook 8592)

### Joaquin Miller: 2 kept of 5

- S: Where storm-born shadows hide and hunt /… (ebook 24006)
- K: A thousand miles of mighty wood / Where thunder-storms stride fire-shod; / A thousand flowers every rod, / A stately tree on every rood; / Ten thousand leaves on every tree, / And each a miracle to me; / And yet there be men who question God! (*Shadows of Shasta*, 1881; ebook 24006)
- S: The mountains from that fearful first /… (ebook 24006)
- S: Give me God’s wondrous upper world /… (ebook 24006)
- K: For the Right! Love, Right and duty; / Lift the world up, though you fall / Heaped with dead before the wall; / God can find a soul of beauty / Where it falls, as gems of worth / Are found by miners dark in earth. (*Shadows of Shasta*, 1881; ebook 24006)

### Joyce Kilmer: 11 kept of 27

- K: I think that I shall never see / A poem lovely as a tree. (*Trees*, 1914; ebook 263)
- K: Poems are made by fools like me, / But only God can make a tree. (*Trees*, 1914; ebook 263)
- S: He is the lord of goodly things… (ebook 263)
- K: This man has home and child and wife / And battle set for every day. / This man has God and love and life; / These stand, all else shall pass away. (*Trees, and Other Poems*; ebook 263)
- S: The bugle echoes shrill and sweet, /… (ebook 263)
- S: May we, their grateful children, learn /… (ebook 263)
- S: I have no vision of gods, not… (ebook 263)
- K: They shall not live who have not tasted death. / They only sing who are struck dumb by God. (*Poets*, 1914; ebook 263)
- S: An iron hand has stilled the throats… (ebook 263)
- S: But in the city, like a wounded… (ebook 263)
- K: There is no rope can strangle song, / And not for long death takes his toll; / No prison bars can dim the stars, / Nor quicklime eat the living soul. (*Joyce Kilmer*, 1917; ebook 65652)
- W: When you say of the making of… (ebook 65652)
- S: God be thanked for the Milky Way… (ebook 65652)
- K: They say that life is a highway and its milestones are the years, / And now and then there’s a toll-gate where you buy your way with tears. / It’s a rough road and a steep road and it stretches broad and far, / But at last it leads to a golden Town where golden Houses are. (*Joyce Kilmer*, 1917; ebook 65652)
- S: But since this is your august festival,… (ebook 65652)
- S: Her soul’s light shines through, / But… (ebook 65652)
- S: Loving her, Monsignore, / I love all… (ebook 65652)
- S: Madame, a poor poet, one of your… (ebook 65652)
- K: The song within your heart could never rise / Until love bade it spread its wings and soar. (*Joyce Kilmer*, 1917; ebook 65652)
- K: Love is made out of ecstasy and wonder; / Love is a poignant and accustomed pain. / It is a burst of Heaven-shaking thunder; / It is a linnet’s fluting after rain. (*Joyce Kilmer*, 1917; ebook 65652)
- S: Because Mankind is glad and brave and… (ebook 65652)
- S: So did the ghosts of toiling children… (ebook 65652)
- S: For blows on the fort of evil… (ebook 65652)
- K: There is joy over disappointment / And delight in hopes that were vain. / Each poet is glad there was no cure / To stop his lonely pain. / For nothing keeps a poet / In his high singing mood / Like unappeasable hunger / For unattainable food. (*Joyce Kilmer*, 1917; ebook 65652)
- S: Lord Byron and Shelley and Plunkett, /… (ebook 65652)
- K: Unlock the door this evening / And let your gate swing wide, / Let all who ask for shelter / Come speedily inside. / What if your yard be narrow? / What if your house be small? / There is a Guest is coming / Will glorify it all. (*Joyce Kilmer*, 1917; ebook 65652)
- K: At the foot of the Cross on Calvary / Three soldiers sat and diced, / And one of them was the Devil / And he won the Robe of Christ. (*Joyce Kilmer*, 1917; ebook 65652)

### Julia Ward Howe: 1 kept of 6

- S: Weave no more silks, ye Lyons looms,… (ebook 32603)
- S: I have made a voyage upon a… (ebook 32603)
- P: Many a woman will pass for elegant… (ebook 36489)
- P: The reason why education is usually so… (ebook 36489)
- S: In Virgil’s account of the good housewife,… (ebook 36489)
- K: Familiarity so dulls the edge of perception, as to make us least acquainted with things and persons making part of our daily life. (*Modern Society*; ebook 36489)

### John Greenleaf Whittier: 0 kept of 1

- S: But sleep stole on, as sleep will… (ebook 20226)

### George Fox: 3 kept of 8

- K: I saw, also, that there was an ocean of darkness and death; but an infinite ocean of light and love, which flowed over the ocean of darkness. In that also I saw the infinite love of God, and I had great openings. (*George Fox*, 1694; ebook 43031)
- S: Now I was come up in spirit… (ebook 43031)
- S: I knew nothing but pureness, and innocency,… (ebook 43031)
- K: All things were new; and all the creation gave unto me another smell than before, beyond what words can utter. (*George Fox*, 1694; ebook 43031)
- S: I was to direct people to the… (ebook 43031)
- P: I was moved, also, to cry against… (ebook 43031)
- S: Now I see there is a people… (ebook 43031)
- K: Be patterns, be examples in all countries, places, islands, nations, wherever you come, that your life and conduct may preach among all sorts of people and to them. (*George Fox*, 1656; ebook 43031)

### John Tyndall: 7 kept of 8

- K: Life is a wave which in no two consecutive moments of its existence is composed of the same particles. (*Fragments of Science*, 1879; ebook 24527)
- K: The mind of man may be compared to a musical instrument with a certain range of notes, beyond which in both directions we have an infinitude of silence. (*Fragments of Science*, 1879; ebook 24527)
- K: These guesses and conjectures are by no means leaps in the dark; for knowledge once gained casts a faint light beyond its own immediate boundaries. (*Fragments of Science*, 1870; ebook 24527)
- K: The profoundest minds know best that Nature’s ways are not at all times their ways, and that the brightest flashes in the world of thought are incomplete until they have been proved to have their counterparts in the world of fact. (*Fragments of Science*, 1879; ebook 24527)
- K: It is as fatal as it is cowardly to blink facts because they are not to our taste. (*Fragments of Science*, 1879; ebook 24527)
- S: I allude to Mr. Charles Darwin, the… (ebook 24527)
- K: Superstition may be defined as constructive religion which has grown incongruous with intelligence. (*Fragments of Science*, 1879; ebook 24527)
- K: Religious feeling is as much a verity as any other part of human consciousness; and against it, on its subjective side, the waves of science beat in vain. (*Fragments of Science*, 1879; ebook 24527)

### Robert Hooke: 0 kept of 3

- P: First, that the Air in which we… (ebook 15491)
- P: Fifthly, that the dissolution of sulphureous bodies… (ebook 15491)
- P: Other Animals I observ’d to have yet… (ebook 15491)

### William Cobbett: 2 kept of 2

- K: Another great evil arising from this desire to be thought rich; or, rather from the desire not to be thought poor, is the destructive thing which has been honoured by the name of ‘speculation;’ but which ought to be called Gambling. (*Advice to young men, and*, 1829; ebook 15510)
- K: Perhaps there are none more lazy, or more truly ignorant, than your everlasting readers. (*Advice to young men, and*, 1829; ebook 15510)

### William Cullen Bryant: 6 kept of 17

- S: Vainly the fowler’s eye / Might mark… (ebook 16341)
- K: He who, from zone to zone, / Guides through the boundless sky thy certain flight, / In the long way that I must tread alone, / Will lead my steps aright. (*To a Waterfowl*, 1832; ebook 16341)
- K: There is a day of sunny rest / For every dark and troubled night; / And grief may bide an evening guest, / But joy shall come with early light. (*"Blessed Are They That Mourn"*, 1832; ebook 16341)
- S: Oh, sun! that o’er the western mountains… (ebook 16341)
- S: Ah, they give their faith too oft… (ebook 16341)
- S: But ’neath yon crimson tree, / Lover… (ebook 16341)
- K: They talk of short-lived pleasure—be it so— / Pain dies as quickly: stern, hard-featured pain / Expires, and lets her weary prisoner go. (*Mutation. A Sonnet*, 1832; ebook 16341)
- K: Weep not that the world changes—did it keep / A stable, changeless state, ’twere cause indeed to weep. (*Mutation. A Sonnet*, 1832; ebook 16341)
- S: One smile on the brown hills and… (ebook 16341)
- S: Thine eyes are springs, in whose serene… (ebook 16341)
- S: Ay, thou art welcome, heaven’s delicious breath,… (ebook 16341)
- S: Thou unrelenting Past! / Strong are the… (ebook 16341)
- S: Wild was the day; the wintry sea… (ebook 16341)
- K: All things that are on earth shall wholly pass away, / Except the love of God, which shall live and last for aye. (*The Love of God*, 1832; ebook 16341)
- S: The rugged trees are mingling / Their… (ebook 16341)
- W: The summer morn is bright and fresh,… (ebook 16341)
- K: These struggling tides of life that seem / In wayward, aimless course to tend, / Are eddies of the mighty stream / That rolls to its appointed end. (*The Crowded Street*, 1864; ebook 16341)

### William Ernest Henley: 8 kept of 22

- S: FROM the winter’s grey despair, / From… (ebook 1568)
- S: Valiant in velvet, light in ragged luck,… (ebook 1568)
- S: I am the feast-maker: / Hark, through… (ebook 1568)
- K: Prince, in one common overthrow / The Hero tumbles with the Thrall: / As dust that drives, as straws that blow, / Into the night go one and all. (*Poems*; ebook 1568)
- K: OUT of the night that covers me, / Black as the Pit from pole to pole, / I thank whatever gods may be / For my unconquerable soul. (*Life and Death*, 1888; ebook 1568)
- K: Under the bludgeonings of chance / My head is bloody, but unbowed. (*Life and Death*, 1888; ebook 1568)
- K: It matters not how strait the gate, / How charged with punishments the scroll, / I am the master of my fate: / I am the captain of my soul. (*Life and Death*, 1888; ebook 1568)
- K: MADAM Life’s a piece in bloom / Death goes dogging everywhere: / She’s the tenant of the room, / He’s the ruffian on the stair. (*Echoes*, 1898; ebook 1568)
- S: The smoke ascends / In a rosy-and-golden… (ebook 1568)
- S: So be my passing! / My task… (ebook 1568)
- S: OR ever the knightly years were gone… (ebook 1568)
- S: It has done its work, / It… (ebook 1568)
- K: Who says that we shall pass, or the fame of us fade and die, / While the living stars fulfil their round in the living sky? (*Rhymes and Rhythms*, 1898; ebook 1568)
- K: SOME starlit garden grey with dew, / Some chamber flushed with wine and fire, / What matters where, so I and you / Are worthy our desire? (*Rhymes and Rhythms*, 1898; ebook 1568)
- S: Master of masters, / O maker of… (ebook 1568)
- S: YOU played and sang a snatch of… (ebook 1568)
- K: Dear, was it really you and I? / In truth the riddle’s ill to read, / So many are the deaths we die / Before we can be dead indeed. (*Rhymes and Rhythms*, 1898; ebook 1568)
- S: Life—life—let there be life! / Better a… (ebook 1568)
- S: Life—give me life until the end, /… (ebook 1568)
- S: WHAT have I done for you, /… (ebook 1568)
- S: The will of the World’s with him… (ebook 21662)
- S: Into a land / Storm-wrought, a place… (ebook 21662)

### Everett Dean Martin: 8 kept of 12

- K: Education is emancipation from herd opinion, self-mastery, capacity for self-criticism, suspended judgment, and urbanity. (*The meaning of a liberal education*, 1926; ebook 75711)
- K: Is learning a venture in spiritual freedom that is humanism, or is it a routine process of animal training? (*The meaning of a liberal education*, 1926; ebook 75711)
- S: Education has to do with insight, with… (ebook 75711)
- S: Its presence is evident in the work… (ebook 75711)
- K: Animal training may give one the means to make a living; liberal education gives living a meaning. (*The meaning of a liberal education*, 1926; ebook 75711)
- S: What the state desires of education is… (ebook 75711)
- K: Standardization develops a kind of mass mind, which in mature years renders men very susceptible to crowd appeal. (*The meaning of a liberal education*, 1926; ebook 75711)
- K: Crowd men have no sense of humor. It is very difficult to educate solemn and opinionated people. (*The meaning of a liberal education*, 1926; ebook 75711)
- K: The scepticism which has value is that which leads one on to further study and investigation. And it is characterized by intellectual modesty. (*The meaning of a liberal education*, 1926; ebook 75711)
- K: Moral training which does not encourage critical examination of popular ideas of what is right and good, does not tend to make men better, but only of one mind. (*The meaning of a liberal education*, 1926; ebook 75711)
- S: Another method of escaping moral responsibility is… (ebook 75711)
- K: Education is training in wisdom and virtue, and the exercise of these is freedom. (*The meaning of a liberal education*, 1926; ebook 75711)

### Sara Teasdale: 9 kept of 27

- S: And as I played, a child came… (ebook 400)
- S: Ah, Aphrodite, if I sing no more… (ebook 400)
- S: Yea, lack of love is bitterest of… (ebook 400)
- S: All this grows bitter that was once… (ebook 400)
- S: I shall have gone forever. Hold my… (ebook 400)
- S: I may not speak till Eros’ torch… (ebook 400)
- W: I would live in your love as… (ebook 400)
- K: For tho’ I know he loves me, / To-night my heart is sad; / His kiss was not so wonderful / As all the dreams I had. (*The Kiss*, 1911; ebook 400)
- S: With the man I love who loves… (ebook 400)
- K: There is no sign of leaf or bud, / A hush is over everything— / Silent as women wait for love, / The world is waiting for the spring. (*Central Park at Dusk*, 1911; ebook 400)
- K: I hope that when he smiles at me / He does not guess my joy and pain, / For if he did, he is too kind / To ever look my way again. (*Young Love*, 1911; ebook 400)
- S: The greenish sky glows up in misty… (ebook 400)
- K: Life has loveliness to sell, / All beautiful and splendid things, / Blue waves whitened on a cliff, / Soaring fire that sways and sings, / And children’s faces looking up / Holding wonder like a cup. (*Barter*, 1917; ebook 442)
- K: Spend all you have for loveliness, / Buy it and never count the cost; / For one white singing hour of peace / Count many a year of strife well lost, / And for a breath of ecstasy / Give all you have been, or could be. (*Barter*, 1917; ebook 442)
- K: But oh, to him I loved, / Who loved me not at all, / I owe the open gate / That led through heaven’s wall. (*Debt*, 1915; ebook 442)
- S: Oh, is it not enough to be… (ebook 442)
- S: O, beauty, are you not enough? /… (ebook 442)
- S: But I will turn my eyes from… (ebook 442)
- S: I am the pool of gold /… (ebook 442)
- K: If I can find out God, then I shall find Him, / If none can find Him, then I shall sleep soundly, / Knowing how well on earth your love sufficed me, / A lamp in darkness. (*The Lamp*, 1917; ebook 442)
- K: I should be glad of loneliness / And hours that go on broken wings, / A thirsty body, a tired heart / And the unchanging ache of things, / If I could make a single song / As lovely and as full of light, / As hushed and brief as a falling star / On a winter night. (*Flame and Shadow*, 1920; ebook 591)
- S: But you I never understood, / Your… (ebook 591)
- K: It will not hurt me when I am old, / A running tide where moonlight burned / Will not sting me like silver snakes; / The years will make me sad and cold, / It is the happy heart that breaks. (*Flame and Shadow*, 1920; ebook 591)
- S: O lovely chance, what can I do… (ebook 591)
- S: Oh Earth, you gave me all I… (ebook 591)
- S: Blue dust of evening over my city,… (ebook 591)
- S: If I am peaceful, I shall see… (ebook 591)

### Clarence Darrow: 3 kept of 4

- K: If there is to be any permanent improvement in man and any better social order, it must come mainly from the education and humanizing of man. (*Crime*, 1922; ebook 12027)
- K: The nation that would to-day disarm its soldiers and turn its people to the paths of peace would accomplish more to its building up than by all the war taxes wrung from its hostile and unwilling serfs. (*Resist not evil*, 1904; ebook 76531)
- S: To disband the armies and destroy the… (ebook 76531)
- K: No nation can be really great that is held together by gatling guns, and no true loyalty can be induced and kept through fear. (*Resist not evil*, 1904; ebook 76531)

### James Hutton: 2 kept of 18

- S: Lastly, We have a surrounding body of… (ebook 12861)
- S: In short, it is the proper means… (ebook 12861)
- S: Thus, so far as the earth is… (ebook 12861)
- S: The strata, formed at the bottom of… (ebook 12861)
- S: Therefore, knowing those general laws, and making… (ebook 12861)
- S: Siliceous matter, physically speaking, is not soluble… (ebook 12861)
- S: Hence, for the explanation of those natural… (ebook 12861)
- S: Sulphur and metals are commonly found combined… (ebook 12861)
- K: The place of mineral operations is not on the surface of the earth; and we are not to limit nature with our imbecility, or estimate the powers of nature by the measure of our own. (*Theory of the Earth, With Proofs and Illustrations*; ebook 12861)
- S: Thus, if it is by means of… (ebook 12861)
- S: We seek to know that operation by… (ebook 12861)
- S: In explaining this appearance, therefore, no other… (ebook 12861)
- S: The strata of the globe are actually… (ebook 12861)
- S: It is impossible that they could have… (ebook 12861)
- S: This agent is matter actuated by extreme… (ebook 12861)
- S: There is but one place from whence… (ebook 12861)
- P: The answer to this is plain: These… (ebook 12861)
- K: The result, therefore, of this physical inquiry is, that we find no vestige of a beginning,—no prospect of an end. (*Theory of the Earth, With Proofs and Illustrations*, 1795; ebook 12861)

### Lydia Maria Child: 1 kept of 1

- K: Every human being has, like Socrates, an attendant spirit; and wise are they who obey its signals. If it does not always tell us what to do, it always cautions us what not to do. (*Philothea*, 1836; ebook 9982)

### Dante Gabriel Rossetti: 4 kept of 10

- K: A Sonnet is a moment’s monument,— / Memorial from the Soul’s eternity / To one dead deathless hour. Look that it be, / Whether for lustral rite or dire portent, / Of its own arduous fulness reverent: / Carve it in ivory or in ebony, / As Day or Night may rule; and let Time see / Its flowering crest impearled and orient. (*The House of Life*, 1870; ebook 3692)
- S: At length their long kiss severed, with… (ebook 3692)
- S: And Love, our light at night and… (ebook 3692)
- S: Sometimes thou seem’st not as thyself alone,… (ebook 3692)
- S: Now kiss, and think that there are… (ebook 3692)
- K: Watch thou and fear; to-morrow thou shalt die. / Or art thou sure thou shalt have time for death? (*The House of Life*; ebook 3692)
- S: Is not the day which God’s word… (ebook 3692)
- K: Nay, come up hither. From this wave-washed mound / Unto the furthest flood-brim look with me; / Then reach on with thy thought till it be drown’d. / Miles and miles distant though the grey line be, / And though thy soul sail leagues and leagues beyond,— / Still, leagues beyond those leagues there is more sea. (*The House of Life*; ebook 3692)
- S: ‘I am not as these are,’ the… (ebook 3692)
- K: When all desire at last and all regret / Go hand in hand to death, and all is vain, / What shall assuage the unforgotten pain / And teach the unforgetful to forget? (*The House of Life*, 1870; ebook 3692)

### William Maginn: 0 kept of 2

- S: The wight can tell / A melancholy… (ebook 57327)
- S: A band of gallant souls, who knew… (ebook 58449)

### Edgar Guest: 2 kept of 4

- K: Now a bit of praise isn’t much to give, / But it’s dear to the hearts of all who live; / And there’s never a man on this good old earth / But is glad to be told that he’s been of worth; / And a kindly word when the work is fair / Is welcomed and wanted everywhere. (*The Passing Throng*, 1923; ebook 59894)
- S: Where is the road to Arcady, /… (ebook 59894)
- D: Who’s dat knockin’ at de do’, /… (ebook 59894)
- K: Now you’ve all the equipment the greatest possess, / And some men have risen to glory with less, / So don’t be afraid, but go to it; / If it’s honest, and useful, and ought to be done, / Don’t think it beneath you, but jump in, my son— / Go straight to your duty and do it. (*The Passing Throng*, 1923; ebook 59894)

### Martin Farquhar Tupper: 0 kept of 1

- P: Rise! ye gallant youth of Britain, /… (ebook 17558)

### William Godwin: 1 kept of 1

- K: One of the most unquestionable characteristics of the human mind is the love of novelty. (*Thoughts on Man, His Nature, Productions and Discoveries*, 1793; ebook 743)

### Arthur Helps: 1 kept of 1

- K: Friendship is often outgrown; and his former child’s clothes will no more fit a man than some of his former friendships. (*Friends in Council*, 1847; ebook 7438)

### Izaak Walton: 2 kept of 4

- S: I am, Sir, a Brother of the… (ebook 683)
- K: And let me tell you, good company and good discourse are the very sinews of virtue. (*The Compleat Angler*, 1653; ebook 683)
- K: Nay, the Trout is not lost; for pray take notice, no man can lose what he never had. (*The Compleat Angler*, 1653; ebook 683)
- S: And upon all that are lovers of… (ebook 683)

### Ouida: 2 kept of 2

- K: It is the trifles of life that are its bores, after all. (*Under Two Flags*, 1867; ebook 3465)
- K: Familiarity is a magician that is cruel to beauty, but kind to ugliness. (*Princess Napraxine*, 1884; ebook 49305)

### Boris Sidis: 2 kept of 7

- K: The principle of recognition of evil under all its guises is at the basis of the true education of man. (*Philistine and genius*, 1919; ebook 73718)
- P: Self-preservation is the central aim of all… (ebook 56893)
- S: The tendency of life is not the… (ebook 56893)
- S: Suggestibility varies as the amount of disaggregation,… (ebook 56893)
- S: The recognition, the diagnosis, and the preservation… (ebook 56893)
- K: It is time that the medical and teaching profession should realize that functional neurosis is not congenital, not inborn, not hereditary, but is the result of a defective, fear-inspiring education in early child life. (*Nervous ills, their cause and cure*, 1922; ebook 56893)
- S: Human institutions depend for their existence and… (ebook 56893)

### Eleanor Farjeon: 4 kept of 13

- S: In Arcady there lies a crystal spring… (ebook 56074)
- S: O evanescent temples built of man /… (ebook 56074)
- S: Thou God of stone, I have a… (ebook 56074)
- Y: Of troubles know I none, / Of… (ebook 56074)
- S: Old sundial, you stand here for Time:… (ebook 56074)
- S: In years to come the foot shall… (ebook 56074)
- S: You think you hold the core and… (ebook 56074)
- S: But romance gathers round an old story… (ebook 2032)
- S: I will fight for you, yes, and… (ebook 2032)
- K: For in love there are no penalties and no payments, and what is given is indistinguishable from what is received. (*Martin Pippin in the Apple Orchard*, 1922; ebook 2032)
- K: And he loved her, both for her fault and her redemption of it, more than he had ever thought that he could love her; for he had believed that in their kiss love had reached its uttermost. But love has no uttermost, as the stars have no number and the sea no rest. (*Martin Pippin in the Apple Orchard*, 1922; ebook 2032)
- K: Of what use to destroy the children of evil? It is evil itself we must destroy at the roots. (*Martin Pippin in the Apple Orchard*, 1922; ebook 2032)
- K: For all the ill that is in us comes from fear, and all the good from love. (*Martin Pippin in the Apple Orchard*, 1922; ebook 2032)

### George Moore (novelist): 1 kept of 2

- K: The public will accept a masterpiece, but it will not accept an attempt to write a masterpiece. (*Vain Fortune*, 1891; ebook 11303)
- S: A man travels the world over in… (ebook 12821)

### Marcus Clarke: 0 kept of 3

- S: Convictism having been safely got under hatches,… (ebook 3424)
- S: Take care what you say! I’ll have… (ebook 3424)
- S: I have examined you long enough. I… (ebook 3424)

### Michael Drayton: 0 kept of 5

- D: I pray thee leaue, loue me no… (ebook 17873)
- D: Faire stood the Wind for France, /… (ebook 17873)
- D: Vpon Saint CRISPIN’S day / Fought was… (ebook 17873)
- D: Neat Marlow bathed in the Thespian springs… (ebook 17873)
- D: Himselfe he on an Earewig set, /… (ebook 17873)

### Will Durant: 2 kept of 4

- R: Leisure begets speculation; speculation dissolves dogma and… (ebook 42880)
- K: The great problem of any civilization is how to rejuvenate itself without rebarbarization. (*Philosophy and the Social Problem*, 1917; ebook 42880)
- S: Every civilization comes at last to the… (ebook 42880)
- K: The history of philosophy is essentially an account of the efforts great men have made to avert social disintegration by building up natural moral sanctions to take the place of the supernatural sanctions which they themselves have destroyed. (*Philosophy and the Social Problem*, 1917; ebook 42880)

### William Watson (poet): 5 kept of 17

- S: Thou burden of all songs the earth… (ebook 13179)
- K: Hate and mistrust are the children of blindness,— / Could we but see one another, ’twere well! (*England to Ireland*, 1890; ebook 13179)
- P: O ye by wandering tempest sown /… (ebook 13179)
- K: Know thou thy faithful! Best they honour thee / Who honour in thee only what is best. (*The True Patriotism*, 1890; ebook 13179)
- Y: To keep in sight Perfection, and adore… (ebook 13179)
- Y: The Poet gathers fruit from every tree,… (ebook 13179)
- Y: Man looks at his own bliss, considers… (ebook 13179)
- S: Flower fondled, clasp’d in ivy’s close caress,… (ebook 13179)
- S: His friends he loved. His fellest earthly… (ebook 13179)
- S: She dwelt among us till the flowers,… (ebook 13179)
- Y: The seasons change, the winds they shift… (ebook 13179)
- S: The after-silence, when the feast is o’er,… (ebook 13179)
- K: Let this man prate and that man plot, / On fame or place or title bent: / The votes of veering crowds are not / The things that are more excellent. (*The Things That Are More Excellent*, 1893; ebook 13179)
- K: Nought nobler is, than to be free: / The stars of heaven are free because / In amplitude of liberty / Their joy is to obey the laws. (*The Things That Are More Excellent*, 1893; ebook 13179)
- K: The grace of friendship—mind and heart / Linked with their fellow heart and mind; / The gains of science, gifts of art; / The sense of oneness with our kind; / The thirst to know and understand— / A large and liberal discontent: / These are the goods in life’s rich hand, / The things that are more excellent. (*The Things That Are More Excellent*, 1893; ebook 13179)
- S: God on His throne is / Eldest… (ebook 13179)
- S: Deemest thou, labour / Only is earnest?… (ebook 13179)

### Mark Akenside: 1 kept of 4

- S: Thus, then, at first was Beauty sent… (ebook 9814)
- S: Can lesser wheels repeat their native stroke,… (ebook 9814)
- S: All things with vitiated sight he spies;… (ebook 9814)
- K: Go teach the solemn sons of Care and Age, / The pensive statesman, and the midnight sage; / The young with me must other lessons prove, / Youth calls for Pleasure, Pleasure calls for Love. (*Love, An Elegy*; ebook 9814)

### Norman Lindsay: 0 kept of 14

- S: ‘Whiskers alone are bad enough / Attached… (ebook 23625)
- S: ‘Take my advice, don’t carry bags, /… (ebook 23625)
- S: Bill was a small man with a… (ebook 23625)
- S: One was a Possum, with one of… (ebook 23625)
- S: After that they had boiled jam-roll and… (ebook 23625)
- W: O Caribbee! O Barbaree! O shores of… (ebook 23625)
- S: ‘O, who would be a puddin’, /… (ebook 23625)
- S: ‘Whiskers in the Puddin’ is worse than… (ebook 23625)
- S: ‘You ain’t got any tobacco,’ he said… (ebook 23625)
- S: Bill, of course, treated this conduct with… (ebook 23625)
- S: ‘But at this season puddin’-thieves generally go… (ebook 23625)
- S: ‘Don’t you know that nothin’ gives a… (ebook 23625)
- S: ‘Well, if this ain’t enough to dumbfound… (ebook 23625)
- S: ‘Thank you,’ said the Mayor, peevishly; ‘but,… (ebook 23625)

### Will Rogers: 6 kept of 8

- K: You know the more you read and observe about this Politics thing, you got to admit that each party is worse than the other. The one that’s out always looks the best. (*The Illiterate Digest*, 1924; ebook 72717)
- S: Even when you make one out on… (ebook 72717)
- K: Now everything is funny as long as it is happening to somebody Else, but when it happens to you, why it seems to lose some of its Humor, and if it keeps on happening, why the entire laughter kinder Fades out of it. (*The Illiterate Digest*, 1924; ebook 72717)
- K: For the American people are a very generous people and will forgive almost any weakness, with the possible exception of stupidity. (*The Illiterate Digest*, 1924; ebook 72717)
- K: Every Gag I tell must be based on truth. No matter how much I may exaggerate it, it must have a certain amount of Truth. (*The Illiterate Digest*, 1924; ebook 72717)
- K: We will never have true civilization until we have learned to recognize the rights of others. (*The Illiterate Digest*, 1924; ebook 72717)
- S: A man that don’t love a Horse,… (ebook 72717)
- K: But I bet you if I had met him and had a chat with him, I would have found him a very interesting and human fellow, for I have never yet met a man that I dident like. (*There's not a bathing suit in Russia & other bare facts*, 1926; ebook 77828)

### Charles Mackay (author): 3 kept of 5

- K: Men, it has been well said, think in herds; it will be seen that they go mad in herds, while they only recover their senses slowly, and one by one. (*Memoirs of Extraordinary Popular Delusions*, 1841; ebook 636)
- P: Of all the nations in the world… (ebook 636)
- S: During seasons of great pestilence men have… (ebook 636)
- K: Credulity is always greatest in times of calamity. Prophecies of all sorts are rife on such occasions, and are readily believed, whether for good or evil. (*Memoirs of Extraordinary Popular Delusions*, 1841; ebook 636)
- K: Every age has its peculiar folly—some scheme, project, or phantasy into which it plunges, spurred on either by the love of gain, the necessity of excitement, or the mere force of imitation. Failing in these, it has some madness, to which it is goaded by political or religious causes, or both combined. (*Memoirs of Extraordinary Popular Delusions*, 1841; ebook 713)

### John Armstrong (poet): 4 kept of 12

- S: There are, while human miseries abound, /… (ebook 70326)
- S: Meantime, I would not always dread the… (ebook 70326)
- S: Weak withering age no rigid law forbids,… (ebook 70326)
- K: Time shakes the liable tyranny of thrones, / And tottering empires rush by their own weight. (*The art of preserving health*; ebook 70326)
- S: Toil, and be strong. By toil the… (ebook 70326)
- K: He chuses best, whose labour entertains / His vacant fancy most: The toil you hate / Fatigues you soon, and scarce improves your limbs. (*The art of preserving health*; ebook 70326)
- S: While winter chills the blood, and binds… (ebook 70326)
- S: The shades descend, and midnight o’er the… (ebook 70326)
- S: Add that your means, your health, your… (ebook 70326)
- K: Virtue, the strength and beauty of the soul, / Is the best gift of heaven: a happiness / That even above the smiles and frowns of fate / Exalts great Nature’s favourites: a wealth / That ne’er encumbers, nor to baser hands / Can be transfer’d: it is the only good / Man justly boasts of, or can call his own. (*The art of preserving health*; ebook 70326)
- S: For pale and trembling Anger rushes in,… (ebook 70326)
- K: Music exalts each Joy, allays each Grief, / Expells Diseases, softens every Pain, / Subdues the rage of Poison, and the Plague; / And hence the wise of ancient days ador’d / One Power of Physic, Melody, and Song. (*The art of preserving health*, 1744; ebook 70326)

### Edwin Markham: 0 kept of 6

- Y: Bowed by the weight of centuries he… (ebook 67012)
- Y: Is this the Thing the Lord God… (ebook 67012)
- S: Down all the stretch of Hell to… (ebook 67012)
- S: O masters, lords and rulers in all… (ebook 67012)
- S: How will it be with kingdoms and… (ebook 67012)
- Y: The crest and crowning of all good,… (ebook 67012)

### Havelock Ellis: 0 kept of 2

- S: In that sense, it is true according… (ebook 15687)
- Y: But, as we know, even in our… (ebook 15687)

### Michael Faraday: 2 kept of 2

- K: There is no better, there is no more open door by which you can enter into the study of natural philosophy, than by considering the physical phenomena of a candle. (*The Chemical History of a Candle*, 1860; ebook 14474)
- K: Indeed, it is the great beauty of our science, CHEMISTRY, that advancement in it, whether in a degree great or small, instead of exhausting the subjects of research, opens the doors to further and more abundant knowledge, overflowing with beauty and utility, to those who will be at the easy personal pains of undertaking its experimental investigation. (*Experimental Researches in Electricity*, 1834; ebook 14986)

### Vachel Lindsay: 1 kept of 2

- S: Our Christmas shall be rare at dawning… (ebook 424)
- K: Let not our town be large, remembering / That little Athens was the Muses’ home, / That Oxford rules the heart of London still, / That Florence gave the Renaissance to Rome. (*On the Building of Springfield*, 1913; ebook 424)
