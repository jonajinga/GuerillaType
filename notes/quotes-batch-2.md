# Quotes from the library, batch 2 (December 1, 2026)

Release 271. The owner, November 29, 2026: "be exhaustive and do not limit number of quotes from each book". The rules are those of November 8, 2026 (notes/quotes.md), read as batch 1 read them (notes/quotes-batch-1.md): quality first, 10 to 60 words, standing alone, worth typing, no near duplicates, nothing published after 1930, nothing demeaning or crude.

## The batch

`scripts/find-quotes.mjs --batch=2`, the same rule as batch 1 (`scripts/lib/quotes-batch-books.json` keeps the list of books fixed).

- In the rule: 491 books; batch 2: the other 241, `the-big-four` to `zuni-folktales`. The rule holds no more books, so batch 2 is its last.
- The finder proposed 1,572 candidates from 222 of them. Before that it had left out 2 lines as near duplicates of a quote on the site and 1 as a near duplicate of another candidate.
- Every one of the 1,572 was read. Kept: 396 from 132 books. Thirteen were cut to the sentences that stand alone; a cut line is still the book's own words from the start of a sentence to the end of one.
- `scripts/add-library-quotes.mjs --batch=2` wrote them in with new ids, their source marked `batch: 2`; no id in use changed.

A rule found while reviewing, now in the finder (`NO_CANDIDATES`), so the finder proposes 1,545 from 219 books:

- Three books of the batch are translations their editions do not flag, as *Pinocchio* was in batch 1: *The Pearl* (Sophie Jewett's rendering of the Middle English poem), *Vikram and the Vampire* (Burton's rendering of tales told in Sanskrit) and *Zuni Folktales* (Cushing's renderings of tales told in Zuni). Their 27 candidates are marked **L** below.

## Why a line was left out

- **S** (921): needs its scene: it names a person or a place of the story, answers someone in it, or speaks of what happened there.
- **P** (112): plain: true, but a description or a commonplace, not worth typing on its own.
- **F** (81): a fragment: not a whole thought, or a question or reply that needs its other half.
- **G** (8): its purpose or its effect is to demean a group, or it is written in a caricature of a group's speech. By the rule of November 8, these lines are counted here and not listed.
- **X** (0): crude.
- **D** (18): dialect or misspelling so thick that it reads as a puzzle.
- **N** (9): a near duplicate: a quotation of another work (a proverb, the Bible, another poet), not this author's own line.
- **L** (27): a translation the edition does not flag.

Kept lines are marked **K**; a cut line gives the words kept. Each line has its reader link.

## The second pass: Wikiquote's known lines

Batch 1's report recommended a second pass over both batches' books: each author's known lines on Wikiquote, used only as a finding aid, each looked for in the site's own text and read by the same rules. It was not done. The session's network did not reach Wikiquote at first; once it did, Wikiquote's API answered the first request with "too many requests" (HTTP 429), and again on a single retry about half an hour later, so that part stopped there, as the brief asked. The pass is still open for a machine whose address Wikiquote does not limit (a request every few seconds, with a descriptive user agent).

## The Big Four, Agatha Christie (1927): 0 kept of 9

- F: There is something here very curious—very interesting. But one must have time—time. (book=book=the-big-four&ch=0&p=80)
- S: It is a pity that I have so short a time to devote to studying it. Yes, I have a request to make. A condemned man is always allowed a last smoke, I believe. (book=book=the-big-four&ch=6&p=127)
- F: An able, unscrupulous man, a man who has all the wealth that he needs, and is out for unlimited power. (book=book=the-big-four&ch=7&p=7)
- S: Of course, he’s always rather irritable and short-tempered. That one expects. It’s all in the day’s work. But to fly into such an absolute fury—over nothing at all. (book=book=the-big-four&ch=7&p=50)
- S: Nobody knows. What does he look like? Again nobody knows. (book=book=the-big-four&ch=13&p=22)
- F: Women are such wonderful observers—they see everything, they notice the little detail that escapes the mere man. I have seen a woman identify one man out of a dozen others—and why, do you think? (book=book=the-big-four&ch=13&p=94)
- S: Never, never, in a thousand years, could you have acted the part at the funeral. (book=book=the-big-four&ch=15&p=116)
- S: What is going on out there, nobody knows. No news of any kind, wireless or otherwise, has come through—just a complete break—and silence! (book=book=the-big-four&ch=16&p=33)
- S: It is the little man! Ah! but he has the nine lives of a cat! Oh, little man, little man! (book=book=the-big-four&ch=17&p=23)

## The Black Arrow, Robert Louis Stevenson (1883): 0 kept of 2

- S: There is no sin therein, I do assure you. But proceed, good youth. (book=book=the-black-arrow&ch=24&p=67)
- S: Never hath man in so brief space prevailed so greatly on the duke’s affections. (book=book=the-black-arrow&ch=27&p=6)

## The Black Gang, H. C. McNeile (1922): 0 kept of 5

- S: How does one best penetrate into the life and home of a female snob whom one does not even know by sight? Let us reason from first principles. (book=book=the-black-gang&ch=2&p=35)
- S: A man to whom it would be unwise to lie—a man utterly unscrupulous in himself, who would yet punish double dealing in those who worked for him with merciless severity. A dangerous man. (book=book=the-black-gang&ch=3&p=29)
- S: The source of it all lies in other countries; the object is the complete ruin of the great sober majority of workers in England by a loud-voiced, money-seeking minority which is composed of unscrupulous scoundrels and fanatical madmen. (book=book=the-black-gang&ch=5&p=36)
- S: You’d never believe how money goes out there, and really the poor children have very little to show for it. (book=book=the-black-gang&ch=8&p=8)
- F: Never wasting her time, always doing something for the good of humanity. (book=book=the-black-gang&ch=10&p=23)

## The Black Mask, E. W. Hornung (1901): 0 kept of 2

- S: The world is taking the present opportunity of signifying the fact for all it is worth. Every nation is laying of its best at her royal feet; every class in the community is doing its little level—except ours. (book=book=the-black-mask&ch=3&p=157)
- S: Never a great engagement, and yet never a day when we were wholly out of touch with the enemy. (book=book=the-black-mask&ch=13&p=9)

## The Black Moth, Georgette Heyer (1921): 0 kept of 1

- S: It is a matter of life and death. You know the way? (book=book=the-black-moth&ch=26&p=68)

## The Blacker the Berry, Wallace Thurman (1929): 1 kept of 3

- F: Men standing in groups or alone. Black men. Yellow men. Brown men. (book=book=the-blacker-the-berry&ch=1&p=200)
- G: (not listed)
- K: We are all living in a totally white world, where all standards are the standards of the white man, and where almost invariably what the white man does is right, and what the black man does is wrong, unless it is precedented by something a white man has done. ([book=book=the-blacker-the-berry&ch=3&p=50](/read/?book=the-blacker-the-berry&ch=3&p=50))

## The Blue Castle, L. M. Montgomery (1926): 3 kept of 10

- K: Almost all the evil in the world has its origin in the fact that someone is afraid of something. It is a cold, slimy serpent coiling about you. It is horrible to live with fear; and it is of all things degrading. ([book=book=the-blue-castle&ch=4&p=31](/read/?book=the-blue-castle&ch=4&p=31))
- S: It is no good. It never blooms—never will bloom. (book=book=the-blue-castle&ch=6&p=4)
- K: Life cannot stop because tragedy enters it. Meals must be made ready though a son dies and porches must be repaired even if your only daughter is going out of her mind. ([book=book=the-blue-castle&ch=13&p=0](/read/?book=the-blue-castle&ch=13&p=0))
- K: ‘If you can sit in silence with a person for half an hour and yet be entirely comfortable, you and that person can be friends. If you cannot, friends you’ll never be and you need not waste time in trying.’ ([book=book=the-blue-castle&ch=20&p=1](/read/?book=the-blue-castle&ch=20&p=1))
- S: Somebody else’s experience can never be yours. Well, it’s a funny old world. (book=book=the-blue-castle&ch=20&p=26)
- S: It always makes me feel so clean, somehow—body and soul. And of course the age of gold always comes back in spring. (book=book=the-blue-castle&ch=20&p=28)
- S: Nobody seems to be home there. I’ve done some waving and yelling. Henry, there, wouldn’t yell. He’s a one-job man. (book=book=the-blue-castle&ch=37&p=17)
- S: All worn out and nervous. Go and lie down, by all means. You’ll see things in quite a different light after you’ve had a good sleep. (book=book=the-blue-castle&ch=39&p=44)
- F: What is the best way to keep a man’s love? (book=book=the-blue-castle&ch=39&p=45)
- S: Love you! I love you with all there is of me to love. Heart, soul, brain. (book=book=the-blue-castle&ch=41&p=59)

## The Book of Jade, David Park Barnitz (1901): 5 kept of 20

- K: Surely all things are vain, and great thanksgiving / Is due not; surely all things now are vain; / And all my heart is fain / Of something, something, far too great for living; / Nothing is very sad, nor wonderful, / Nor beautiful. ([book=book=the-book-of-jade&ch=0&p=4](/read/?book=the-book-of-jade&ch=0&p=4))
- P: Wherefore because thy heart is all / Fill’d full of mournfulness, / And thy gold head as with a pall / Hung o’er with sinfulness; / Because thy soul is utterly / Sinful unto the core— / Therefore my heart is bound to thee, / Dear love, forevermore! (book=book=the-book-of-jade&ch=2&p=2)
- S: Your soul is like a purple flower, / Mary, whose eyes are amethyst, / Whose lips are like red wine when kist, / With sweet life and sweet death for dower; / There are who will have none of these, / Who walk in peace all day upright, / And in the night pray on their knees— / The pleasures of the life in white. (book=book=the-book-of-jade&ch=11&p=0)
- P: All cloth’d with virtues manifold / Are these—their souls are like white snow; / Fair love, around thy heart I know / My heart is bound with chains of gold. (book=book=the-book-of-jade&ch=11&p=1)
- K: Life is all vanity, a loathed sore, / A scatter’d dust, a vain and soiled heap.— / Thou shalt have golden rest forevermore. ([book=book=the-book-of-jade&ch=21&p=2](/read/?book=the-book-of-jade&ch=21&p=2))
- F: Of Death! O love! be I made one with thee, / That on thy holy lips and in thy love / The world may perish and the light thereof! (book=book=the-book-of-jade&ch=23&p=3)
- K: Thou art that light that doth the stars illume, / Thou art the glimmer of the moon divine; / All these are but the garment that is thine; / Thou art the wonder and the glow, the bloom, / Thou art the lonely lamp in night’s great gloom, / Thou art the skyey light, the starry shine. ([book=book=the-book-of-jade&ch=26&p=2](/read/?book=the-book-of-jade&ch=26&p=2))
- K: The lady awoke before the cold gray dawn, / And had no joy thereof; / —What joy is mine of all the joy of love, / When love is gone? ([book=book=the-book-of-jade&ch=27&p=0](/read/?book=the-book-of-jade&ch=27&p=0))
- K: Remember, ye whom the skies delight, / Whose faces flame with the falling sun, / That after sunset cometh the night, / That sorrow followeth all delight, / When love, and lover, and lov’d are one. ([book=book=the-book-of-jade&ch=28&p=0](/read/?book=the-book-of-jade&ch=28&p=0))
- P: Cometh a day and a night, / When the lamps of life burn dim, / When peace is secur’d for delight, / And poppies for the red-rose flower; / When the lamps of life burn dim, / Cometh a day and a night, / A day and a night and an hour. (book=book=the-book-of-jade&ch=30&p=0)
- F: Cometh a day and a night / For him to whom all is thrown, / Whose own is the bosom white, / Whose own are the lips of gold; / For him to whom all is thrown, / Cometh a day and a night, / To have and to own and to hold. (book=book=the-book-of-jade&ch=30&p=2)
- F: There never storms blow loudly, / There never wet rain falleth, / There never loud wind calleth, / Nor stormy waters roar. (book=book=the-book-of-jade&ch=35&p=23)
- S: All, all the world is become a dead blur, / God! God! and I, stricken with hideous blight, / Crouch in the black corners, and I dare not stir. (book=book=the-book-of-jade&ch=36&p=2)
- F: Sharp swords, bright lightnings, orient opium?— / All these, brave souls, are of one sanctity; / All ways are good whereby ye pass to God. (book=book=the-book-of-jade&ch=48&p=3)
- F: Thou wouldst become divinity once more, / Thou dreamest of splendour that shall never die; / And in thy heart the worms lie evermore. (book=book=the-book-of-jade&ch=63&p=3)
- F: There is no ground for sorrow; nor in pride / For pride; nor in them that in gladness sate; / Wherefore with none of these shall I abide. (book=book=the-book-of-jade&ch=66&p=6)
- F: All these things also are all vanity / No less than sun and stars that wax and wane / Forever in the everlasting sky. (book=book=the-book-of-jade&ch=68&p=4)
- P: New spring laugheth without—to thy heart it is calling! and o’er thee / Soon shall the banners of dawn be unfurl’d; / Wait thou no longer, O heart, O heart that art strong, for before thee / Lieth the pomp of the great high world! (book=book=the-book-of-jade&ch=69&p=3)
- S: Zulaikha, past is all the longing and endeavour; / The palm-trees sleep, and sleeping move not any leaf; / Perisht is woe and grief; / Stilly the padmas float upon the holy river; / Among all these we two with languid eyes forever / Lie sunk in endless kief. (book=book=the-book-of-jade&ch=70&p=4)
- F: Thou art all sweets that unto perfect joy devote us, / In thee all spices and all scents together come, / O lute that now art dumb! (book=book=the-book-of-jade&ch=70&p=12)

## The Borough Treasurer, J. S. Fletcher (1921): 0 kept of 4

- S: A man might kill any poisonous insect, any noxious reptile at pleasure—why not a human bloodsucker like that? (book=book=the-borough-treasurer&ch=2&p=2)
- S: Decidedly a good-looking young woman, too, and not at all the sort of daughter that a man of queer character would be supposed to have—refined features, an air of breeding, a suggestion of culture. (book=book=the-borough-treasurer&ch=5&p=1)
- S: There are two people under suspicion: Harborough’s suspected by the police—Miss Pett’s suspected by you. And it may be, and probably is, the truth that both are entirely innocent. (book=book=the-borough-treasurer&ch=9&p=20)
- S: Every man there shrank back affrighted at the desperation on the cornered man’s face. (book=book=the-borough-treasurer&ch=29&p=107)

## The Box Office Murders, Freeman Wills Crofts (1929): 0 kept of 2

- S: Several of the residents along the shore have boats which lie out at night in the summer. I should think one could be borrowed. But your criminals couldn’t get any oars. They’re always taken in when the boats are out of use. (book=book=the-box-office-murders&ch=4&p=40)
- P: All have to be tested individually, and those which do not ring correctly are rejected. (book=book=the-box-office-murders&ch=14&p=66)

## The Brooklyn Murders, G. D. H. Cole (1923): 2 kept of 6

- S: Whoever was here with poor old George last night may quite possibly have been seen by someone from there. There are nearly always people about till late. (book=book=the-brooklyn-murders&ch=3&p=61)
- S: Find out all you can about the whole family and the servants—everyone who is known to have been in the house last night—everyone who could have any reason for desiring the death of either or both of the murdered men. (book=book=the-brooklyn-murders&ch=4&p=67)
- S: There is a fraternity among us who wander under the sky. We remark what passes around us; for we have no affairs of our own to disturb our minds. (book=book=the-brooklyn-murders&ch=20&p=69)
- K: It is always wise to have the police on your side—when you can. ([book=book=the-brooklyn-murders&ch=22&p=57](/read/?book=the-brooklyn-murders&ch=22&p=57))
- K: Nothing that is worth while is easy to get. Our job is to do things that are difficult. ([book=book=the-brooklyn-murders&ch=23&p=16](/read/?book=the-brooklyn-murders&ch=23&p=16))
- S: Not at all. There you are jumping to conclusions again. I’m not at all disposed to say anything definite just at present. What we need is further information, and all we can do for the present is to follow up every hint we get. (book=book=the-brooklyn-murders&ch=23&p=48)

## The Canary Murder Case, S. S. Van Dine (1927): 0 kept of 2

- S: All the people I know are addicted to the habit—a sort of daily pastime, don’t y’ know. (book=book=the-canary-murder-case&ch=3&p=111)
- S: I forgot that every act, even the most insignificant act, of daily life, in some degree, makes or unmakes the character; and every occurrence which transpires in the seclusion of the chamber will some day be proclaimed from the housetops. (book=book=the-canary-murder-case&ch=29&p=43)

## The Case with Nine Solutions, J. J. Connington (1928): 0 kept of 8

- S: Nothing whatever in common, that I can see; and they’ve apparently agreed that each takes a separate road. You never see ’em together. (book=book=the-case-with-nine-solutions&ch=0&p=45)
- S: All that one can really say is that someone came here and killed that unfortunate woman. The rest’s simply conjecture and may be right or wrong. It’s easy enough to make up a story to fit the facts. (book=book=the-case-with-nine-solutions&ch=3&p=89)
- S: The man who delivers the post there will be able to tell you something about it. Get the phone to work at once. If it’s a hoax, we may as well know that at the earliest moment. (book=book=the-case-with-nine-solutions&ch=4&p=27)
- S: Nothing worth troubling about here, sir. Whoever it was handled this pistol last must have been wearing gloves. There’s nothing to be seen but a few smears of no use to us at all. (book=book=the-case-with-nine-solutions&ch=4&p=122)
- S: Nothing a thief could make much out of. There’s a thousand or fifteen hundred pounds worth of platinum, dishes, electrodes, and so forth, in the safe. I believe the man on the beat is supposed to give special attention to the place and notify anything suspicious immediately; but I’ve never known anything of the sort to happen. (book=book=the-case-with-nine-solutions&ch=6&p=208)
- S: All our stuffs are here, and it would be a devilish nuisance if one had to fish out a key every time one wanted some chloroform or benzene. We keep the duty-free alcohol locked up, of course. (book=book=the-case-with-nine-solutions&ch=9&p=37)
- S: All is to go to your husband, should anything happen to you. (book=book=the-case-with-nine-solutions&ch=11&p=36)
- P: A man may very easily become an accessory after the fact in a murder case; and the penalty runs as high as penal servitude for life. (book=book=the-case-with-nine-solutions&ch=13&p=18)

## The Casebook of Sherlock Holmes, Arthur Conan Doyle (1927): 3 kept of 8

- K: Woman’s heart and mind are insoluble puzzles to the male. Murder might be condoned or explained, and yet some smaller offence might rankle. ([book=book=the-casebook-of-sherlock-holmes&ch=0&p=66](/read/?book=the-casebook-of-sherlock-holmes&ch=0&p=66))
- K: A confederate who foresees your conclusions and course of action is always dangerous, but one to whom each development comes as a perpetual surprise, and to whom the future is always a closed book, is indeed an ideal helpmate. ([book=book=the-casebook-of-sherlock-holmes&ch=1&p=4](/read/?book=the-casebook-of-sherlock-holmes&ch=1&p=4))
- S: Never in the world could there be so devoted a son. My life is his life. (book=book=the-casebook-of-sherlock-holmes&ch=4&p=81)
- S: All is destroyed. Do what I will, all is destroyed. (book=book=the-casebook-of-sherlock-holmes&ch=4&p=131)
- K: Whoever saw a frisky dog in a gloomy family, or a sad dog in a happy one? Snarling people have snarling dogs, dangerous people have dangerous ones. ([book=book=the-casebook-of-sherlock-holmes&ch=7&p=13](/read/?book=the-casebook-of-sherlock-holmes&ch=7&p=13))
- S: The discretion and high sense of professional honour which have always distinguished my friend are still at work in the choice of these memoirs, and no confidence will be abused. (book=book=the-casebook-of-sherlock-holmes&ch=9&p=2)
- S: It is so old that nobody could fix its date. And under it there’s a crypt which has a bad name among us. It’s a dark, damp, lonely place by day, but there are few in that county that would have the nerve to go near it at night. (book=book=the-casebook-of-sherlock-holmes&ch=10&p=55)
- S: What can this man possibly know of what has occurred? It is waste of time and money. (book=book=the-casebook-of-sherlock-holmes&ch=11&p=84)

## The Cask, Freeman Wills Crofts (1920): 0 kept of 2

- S: Nothing, except that if we have time enough, let’s go down directly to the river and take a boat. (book=book=the-cask&ch=10&p=9)
- S: It is a good while since then. How do you come to remember the time so exactly? (book=book=the-cask&ch=12&p=36)

## The Cave Girl, Edgar Rice Burroughs (1925): 0 kept of 1

- S: There is wisdom in the talk of Thandar. Let us choose a king who will have to be good to us if he wishes to remain king. It is very bad for us to have a king whom we fear. (book=book=the-cave-girl&ch=12&p=91)

## The Chessmen of Mars, Edgar Rice Burroughs (1922): 0 kept of 2

- F: It is the brain, the intellect, the power that directs all things. (book=book=the-chessmen-of-mars&ch=4&p=19)
- P: Every trick, every subterfuge, known to the art of fence these men employed. (book=book=the-chessmen-of-mars&ch=16&p=62)

## The Cheyne Mystery, Freeman Wills Crofts (1926): 1 kept of 4

- S: Nothing whatever! Or at least we can’t find that anything is missing. (book=book=the-cheyne-mystery&ch=1&p=35)
- S: The only chance is to trace the men’s arrival or departure. Now individually the private detective is every bit as good as the police; better, in fact, because he’s not so tied up with red tape. (book=book=the-cheyne-mystery&ch=2&p=16)
- S: Never could he have believed that a night could be so long, that time could drag so slowly. (book=book=the-cheyne-mystery&ch=3&p=7)
- K: There are those who tell us that in this world there are no trifles: that every event, however unimportant it may appear, is preordained and weighty as every other. ([book=book=the-cheyne-mystery&ch=11&p=86](/read/?book=the-cheyne-mystery&ch=11&p=86))

## The Chinese Parrot, Earl Derr Biggers (1926): 0 kept of 6

- G: (not listed)
- S: All your expenses will be paid, of course. And that vacation is just postponed for a few days. You’d better carry the pearls—you have the belt, and, besides, no one knows your connection with the affair. Thank heaven for that. (book=book=the-chinese-parrot&ch=1&p=94)
- S: Always do in this desert country. Have you noticed the air? People who are in a position to know tell me it’s like wine. (book=book=the-chinese-parrot&ch=5&p=141)
- P: The verbena is like a carpet of old rose, and the ugliest trees put forth the most delicate and lovely blossoms. And at any time of the year there’s always the desert nights, with the pale stars overhead, and the air full of peace and calm and rest. (book=book=the-chinese-parrot&ch=6&p=26)
- S: One inexplicable event after another, and never anything definite, anything we can get our teeth into. Such a state of affairs may go on forever. (book=book=the-chinese-parrot&ch=11&p=39)
- S: A man must eat. And if it hadn’t been for the steak we might never have met. (book=book=the-chinese-parrot&ch=15&p=71)

## The Chink in the Armour, Marie Belloc Lowndes (1912): 2 kept of 9

- S: It is not very pleasant to have one’s fortune told when one is as young and as pretty as you are, before other people. (book=book=the-chink-in-the-armour&ch=1&p=37)
- P: There are all sorts of queer people gathered together here on the lookout for an easy way of making money. (book=book=the-chink-in-the-armour&ch=4&p=85)
- S: There is not much to see there now, for all the orange-trees are out of doors. Still, it is a quaint, pretty old building. (book=book=the-chink-in-the-armour&ch=5&p=52)
- S: I should never think of entrusting a really large sum of money to a man of whom I know nothing. It is, as you say, very much better to keep one’s money on one’s person. (book=book=the-chink-in-the-armour&ch=11&p=56)
- K: There is something very bewildering and distressing in the sudden disappearance or even the absence of a human being to whose affectionate and constant presence one has become accustomed. ([book=book=the-chink-in-the-armour&ch=15&p=0](/read/?book=the-chink-in-the-armour&ch=15&p=0))
- S: It is the first thing one would do in England if a friend suddenly disappeared—in fact, the police are always looking for people who have gone away in a mysterious manner. (book=book=the-chink-in-the-armour&ch=15&p=12)
- S: There is nothing of any consequence at all in those boxes. (book=book=the-chink-in-the-armour&ch=15&p=69)
- K: There are certain scenes, certain human groupings of individuals, which remain fixed forever against the screen of memory. ([book=book=the-chink-in-the-armour&ch=18&p=62](/read/?book=the-chink-in-the-armour&ch=18&p=62))
- P: A woman should not live alone, especially a woman who is young and beautiful, and—and who has money. (book=book=the-chink-in-the-armour&ch=22&p=47)

## The Circular Staircase, Mary Roberts Rinehart (1908): 1 kept of 3

- S: The first night passed quietly enough. I have always been grateful for that one night’s peace; it shows what the country might be, under favorable circumstances. (book=book=the-circular-staircase&ch=0&p=22)
- S: A man isn’t well one day, and dead the next, without some reason.’ (book=book=the-circular-staircase&ch=25&p=46)
- K: There is an air of finality about a grave: one watches the earth thrown in, with the feeling that this is the end. Whatever has gone before, whatever is to come in eternity, that particular temple of the soul has been given back to the elements from which it came. ([book=book=the-circular-staircase&ch=29&p=25](/read/?book=the-circular-staircase&ch=29&p=25))

## The Claverings, Anthony Trollope (1866): 21 kept of 49

- S: You have divinity, and law, and literature, and art. And if debarred from love now by the exigencies of labour, you will be as fit for love in ten years’ time as you are at present. (book=book=the-claverings&ch=0&p=48)
- K: Never lose a day. In losing a day now, you don’t lose what you might earn now in a day, but what you might be earning when you’re at your best. A young man should always remember that. ([book=book=the-claverings&ch=3&p=49](/read/?book=the-claverings&ch=3&p=49))
- S: A woman isn’t to have seven thousand a year for nothing. (book=book=the-claverings&ch=4&p=7)
- K: Where is the man or woman who has not a special face for sorrow before company? The man or woman who has no such face, would at once be accused of heartless impropriety. ([book=book=the-claverings&ch=4&p=14](/read/?book=the-claverings&ch=4&p=14))
- K: We are driven to work because work never palls on us, whereas pleasure always does. What a wonderful scheme it is when one looks at it all. ([book=book=the-claverings&ch=7&p=78](/read/?book=the-claverings&ch=7&p=78))
- K: No man can follow pleasure long continually. When a man strives to do so, he turns his pleasure at once into business, and works at that. ([book=book=the-claverings&ch=7&p=78](/read/?book=the-claverings&ch=7&p=78))
- P: Of course it is tedious. Is not waiting for anything always tedious? There’s nothing I hate so much as waiting. (book=book=the-claverings&ch=9&p=21)
- S: Nobody does give anything to anybody nowadays. Livings are a sort of thing that people buy. But you’d have got it under favourable circumstances. (book=book=the-claverings&ch=10&p=11)
- K: To be rich is not to have one or ten thousand a year, but to be able to get out of that one or ten thousand all that every pound, and every shilling, and every penny will give you. ([book=book=the-claverings&ch=13&p=14](/read/?book=the-claverings&ch=13&p=14))
- K: There are men who fib with so bad a grace and with so little tact that they might as well not fib at all. They not only never arrive at success, but never even venture to expect it. ([book=book=the-claverings&ch=14&p=17](/read/?book=the-claverings&ch=14&p=17))
- F: No; faint heart never won a fair lady; but they who repeat to themselves that adage, trying thereby to get courage, always have faint hearts for such work. (book=book=the-claverings&ch=16&p=44)
- D: A woman that has been married is always more admired than a meess. (book=book=the-claverings&ch=17&p=58)
- K: Love is very pretty at seventeen, when the imagination is telling a parcel of lies, and when life is one dream. ([book=book=the-claverings&ch=17&p=73](/read/?book=the-claverings&ch=17&p=73))
- S: Love! Bah! Be in love, so that she may be shut up in an old barrack with de powders! (book=book=the-claverings&ch=17&p=73)
- G: (not listed)
- S: Good night. You have been very kind to me; but you are always kind. Things are done kindly always at your house, because there is so much love there. (book=book=the-claverings&ch=19&p=48)
- S: It is the best not to think of such things—much the best. People call that heartless, of course, but then people are fools. (book=book=the-claverings&ch=19&p=71)
- S: The old love is lost, but we will not the less be friends. (book=book=the-claverings&ch=20&p=99)
- K: No man has a right to be peculiar. Every man is bound to accept such usage as is customary in the world. ([book=book=the-claverings&ch=21&p=94](/read/?book=the-claverings&ch=21&p=94))
- S: It is not nothing. What have you got there? If you have got nothing, take off your glove. (book=book=the-claverings&ch=23&p=116)
- K: The man who tells himself that he is brave, will struggle much before he flies; but the man who never does so tell himself, will find flying easy unless his heart be of nature very high. ([book=book=the-claverings&ch=24&p=3](/read/?book=the-claverings&ch=24&p=3))
- K: No man ceases to love without a cause. No man need cease to love without a cause. ([book=book=the-claverings&ch=24&p=11](/read/?book=the-claverings&ch=24&p=11))
- S: It must always be all regret, all sorrow, and all remorse. (book=book=the-claverings&ch=25&p=61)
- S: Why should a woman give away everything? Edouard is a fine fellow. But what is that? Fine fellows like to have all the money themselves. (book=book=the-claverings&ch=26&p=37)
- K: A man, you say, delicate reader, a true man can love but one woman—but one at a time. ([book=book=the-claverings&ch=27&p=61](/read/?book=the-claverings&ch=27&p=61))
- P: A man, though he may love many, should be devoted only to one. (book=book=the-claverings&ch=27&p=64)
- S: There is much of this which is quite independent of love—much of it that may be done without love. (book=book=the-claverings&ch=27&p=66)
- K: Principals are never the best for this kind of work. When a man has to pay the money himself he can never make so good a bargain as another can make for him. That stands to reason. ([book=book=the-claverings&ch=29&p=19](/read/?book=the-claverings&ch=29&p=19))
- S: You know nothing, and understand nothing, and can never speak, and can never hold your tongues. (book=book=the-claverings&ch=29&p=86)
- S: The man who marries Florence must be happy if any woman can make a man happy. (book=book=the-claverings&ch=30&p=28)
- K: How is it that man doubts between vice and virtue, between honour and dishonour, between heaven and hell? ([book=book=the-claverings&ch=30&p=29](/read/?book=the-claverings&ch=30&p=29))
- K: No man should ever be in a position in which he cannot defend himself. No man, at any rate, should admit himself to be so placed. ([book=book=the-claverings&ch=30&p=53](/read/?book=the-claverings&ch=30&p=53))
- K: It is necessary to get a lot of men together, for the show of the thing—otherwise the world will not believe. That is the meaning of committees. But the real work must always be done by one or two men. ([book=book=the-claverings&ch=31&p=74](/read/?book=the-claverings&ch=31&p=74))
- F: The feeling with which a woman does it is never encountered by a man. (book=book=the-claverings&ch=31&p=86)
- P: A woman, when she doubts whether she loves or does not love, is inclined five parts out of six towards the man of whom she is thinking. (book=book=the-claverings&ch=32&p=7)
- K: Truth is always better than a lie;—so at least people say, though they sometimes act differently; but silence may be better than either. ([book=book=the-claverings&ch=36&p=35](/read/?book=the-claverings&ch=36&p=35))
- K: Men are not always fond of perfection. The angels may be too angelic for this world. ([book=book=the-claverings&ch=36&p=53](/read/?book=the-claverings&ch=36&p=53))
- K: Sorrow should not be killed too quickly. I always think that those who are impervious to grief must be impervious also to happiness. ([book=book=the-claverings&ch=39&p=94](/read/?book=the-claverings&ch=39&p=94))
- G: (not listed)
- K: The word that is written is a thing capable of permanent life, and lives frequently to the confusion of its parent. A man should make his confessions always by word of mouth if it be possible. ([book=book=the-claverings&ch=41&p=11](/read/?book=the-claverings&ch=41&p=11))
- S: All that is over now, and it only remains for me to express a hope that you may be happy. Whether we shall ever see each other again who shall say?—but if we do I trust that we may not meet as enemies. (book=book=the-claverings&ch=41&p=22)
- P: In most such cases we may suppose that a man does not say much to one woman of the love which another woman has acknowledged for himself. (book=book=the-claverings&ch=42&p=5)
- P: Men and women say that they will read, and think so—those, I mean, who have acquired no habit of reading—believing the work to be, of all works, the easiest. It may be work, they think, but of all works it must be the easiest of achievement. (book=book=the-claverings&ch=44&p=4)
- K: Given the absolute faculty of reading, the task of going through the pages of a book must be, of all tasks, the most certainly within the grasp of the man or woman who attempts it! Alas, no;—if the habit be not there, of all tasks it is the most difficult. ([book=book=the-claverings&ch=44&p=4](/read/?book=the-claverings&ch=44&p=4))
- S: Nothing at all;—nothing. Sophie, do you think I am fool enough to bargain in such a matter? (book=book=the-claverings&ch=45&p=49)
- S: All the world shall hear, and they shall know how you have destroyed me and yourself. Ah;—you think I am afraid; that I will not spend my money. I will spend all—all—all; and I will be revenged. (book=book=the-claverings&ch=45&p=50)
- K: There are services for which one is ready to give almost any amount of money payment—if only one can be sure that that money payment will be taken as sufficient recompence for the service in question. ([book=book=the-claverings&ch=45&p=88](/read/?book=the-claverings&ch=45&p=88))
- S: I mean for all the winter—and the spring. Why not? One can see nothing in a month. If we are back for the shooting next year that would do—and then of course we should come here. (book=book=the-claverings&ch=46&p=21)
- P: There is no absolute necessity for hurrying. It is not an affair of life and death. (book=book=the-claverings&ch=46&p=30)

## The Cloven Foot, M. E. Braddon (1879): 5 kept of 24

- P: Women are apt to have romantic notions on the money question. (book=book=the-cloven-foot&ch=2&p=9)
- S: A man must have been very young indeed, and utterly unlearned in the experience of life, who would have trusted Mr. Desrolles in any virtuous enterprise. (book=book=the-cloven-foot&ch=5&p=75)
- G: (not listed)
- F: A world of hope, a world of delight, an incentive to high thoughts and worthy deeds, a regeneration of body and soul. (book=book=the-cloven-foot&ch=6&p=200)
- S: There is no fracture of the skull, but there is mischief of some kind—rather serious mischief, I fear. No doubt a good deal will depend on care and nursing. (book=book=the-cloven-foot&ch=7&p=76)
- K: There is a subtle power in the love which keeps silence mightier than all love’s eloquence. A hand that trembles when it touches another, one swift look from loving eyes, a sigh, a tone, will tell more than an oration. ([book=book=the-cloven-foot&ch=8&p=62](/read/?book=the-cloven-foot&ch=8&p=62))
- S: It is the most solemn day in all the year. We shall never forget the anniversary of our wedding if it is on that day. (book=book=the-cloven-foot&ch=9&p=41)
- S: Life is full of desperate uncertainties. I want the welfare of the woman I love to be assured, whatever fate may be mine. (book=book=the-cloven-foot&ch=9&p=72)
- S: Nothing but love or lunacy can explain his conduct. Which is it? Well, perhaps the line that divides the two is only a distinction without a difference. (book=book=the-cloven-foot&ch=9&p=100)
- S: There is only one thing certain, there is only one thing sweet and sacred in the whole business—we love each other truly and dearly. (book=book=the-cloven-foot&ch=10&p=64)
- F: Nothing, no stroke of time or fate can change it. (book=book=the-cloven-foot&ch=10&p=66)
- F: The last day of the year, nature’s dullest, dreariest interval between the richness of autumn and the fresh young beauty of spring. (book=book=the-cloven-foot&ch=11&p=0)
- P: A woman who drinks like a fish and swears like a trooper is apt to pall upon a man, after some years of married life. (book=book=the-cloven-foot&ch=14&p=62)
- K: What is there to hope for in a parish where there are only two eligible bachelors, one of the two as ugly as sin, and the other an incorrigible flirt, a man who seems always on the brink of proposing, yet never proposes? ([book=book=the-cloven-foot&ch=18&p=4](/read/?book=the-cloven-foot&ch=18&p=4))
- K: There are some truths difficult of utterance; and it is not easy to all men to lie. ([book=book=the-cloven-foot&ch=18&p=52](/read/?book=the-cloven-foot&ch=18&p=52))
- S: Every farm labourer was to have a clean and comfortable shelter, and a patch of ground where he might grow his cabbages, and, if blessed with a love of the beautiful, rear roses and carnations that might vie with the flowers in a ducal garden. (book=book=the-cloven-foot&ch=20&p=10)
- K: A man who doesn’t believe that good deeds come from the hearts of men—a man who looks for an unworthy motive behind every generous action—such a man as that will never be a great poet. ([book=book=the-cloven-foot&ch=21&p=29](/read/?book=the-cloven-foot&ch=21&p=29))
- S: Think of all those poor little children, Celia, who hardly know the meaning of the word pleasure, as rich people understand it. (book=book=the-cloven-foot&ch=23&p=25)
- K: There are men and women whose animosity is not to be appeased by kindness—who will take all they can get from a man, and go on detesting him cordially to the end. ([book=book=the-cloven-foot&ch=27&p=2](/read/?book=the-cloven-foot&ch=27&p=2))
- P: A medical man has never done learning. Medical science is progressive. (book=book=the-cloven-foot&ch=33&p=24)
- S: Life there runs on the same monotonous wheels all the year round—poverty all the year round—hard work all the year round—debt, and difficulty, and sickness, and sorrow all the year round. (book=book=the-cloven-foot&ch=33&p=46)
- S: You haven’t seen all the girls in the world. How can you know anything about it? Hazlehurst is such a narrow sphere. A man might as well live in a nutshell, and call that life. (book=book=the-cloven-foot&ch=37&p=130)
- S: All the probabilities are in favour of the one fact; and we have only the word of a very doubtful character for the other. (book=book=the-cloven-foot&ch=41&p=31)
- S: Henceforward he would have a full purse, and freedom from care; for what tortures can conscience have in reserve for a man who has set it at nought all his life? (book=book=the-cloven-foot&ch=44&p=1)

## The Clue, Carolyn Wells (1909): 0 kept of 4

- S: It is not seemly for my betrothed wife to be driving all over the country with another man. (book=book=the-clue&ch=0&p=39)
- S: It is a sad affair, indeed, but no crime is indicated beyond that of self-destruction. The written confession hints at the motive for the deed, but that is outside my jurisdiction. Who is the man in the hall? (book=book=the-clue&ch=3&p=77)
- S: There is nothing more to be done at present. The inquest is adjourned until tomorrow afternoon. But we have discovered that there has been a crime committed. (book=book=the-clue&ch=10&p=97)
- P: There are men in certain occupations, such as engineers and boiler men, who are continually obliged to squeeze through holes quite as small. (book=book=the-clue&ch=23&p=50)

## The Clue of the New Pin, Edgar Wallace (1923): 1 kept of 3

- K: Human nature being what it is, trouble and misery have a larger sale value to newspapers, than have comfort and happiness. ([book=book=the-clue-of-the-new-pin&ch=10&p=0](/read/?book=the-clue-of-the-new-pin&ch=10&p=0))
- S: One never really knows what money is required to build a place like this. The labour is cheap and it seems a very simple kind of house. (book=book=the-clue-of-the-new-pin&ch=14&p=29)
- S: It is a humiliating confession for a man of my experience and proved courage to make, but I am afraid to go home tonight, for I have a large premonition that our unknown friend is preparing something particularly startling in the way of trouble for me. (book=book=the-clue-of-the-new-pin&ch=28&p=28)

## The Clue of the Twisted Candle, Edgar Wallace (1918): 0 kept of 1

- F: A man with a heart that swelled and throbbed with the pride and joy of life’s most precious possession. (book=book=the-clue-of-the-twisted-candle&ch=16&p=212)

## The Columbiad, Joel Barlow (1807): 1 kept of 2

- K: Who can behold his all delighting soul / Give life and joy, and heaven and earth control, / Bid death and darkness from his presence move, / Who can behold and not adore and love? ([book=book=the-columbiad&ch=2&p=41](/read/?book=the-columbiad&ch=2&p=41))
- F: Crush every art that might the mind expand / And plant with demons every desert land; / That, fixt in straiten’d bounds, the lust of power / May ravage still and still the race devour, / An easy prey the hoodwinkt hordes remain, / And oceans roll and shores extend in vain. (book=book=the-columbiad&ch=9&p=50)

## The Coming of Bill, P. G. Wodehouse (1920): 7 kept of 12

- K, cut: It is the crying evil of the day, men’s selfish absorption in the present, their utter lack of a sense of duty with regard to the future. ([book=book=the-coming-of-bill&ch=0&p=144](/read/?book=the-coming-of-bill&ch=0&p=144); from: No man does. It is the crying evil of the day, men’s selfish absorption in the present, their utter lack of a sense of duty with regard to the future.)
- S: It is not a novel. It is a treatise on the need for implanting a sense of personal duty to the future of the race in the modern young man. (book=book=the-coming-of-bill&ch=0&p=146)
- K: It is a hard world for a conscientious young man of twenty-seven. ([book=book=the-coming-of-bill&ch=1&p=10](/read/?book=the-coming-of-bill&ch=1&p=10))
- K: A man, living alone, without money troubles to worry him, sinks inevitably into a routine. Fatted ease is good for no one. It sucks the soul out of a man. ([book=book=the-coming-of-bill&ch=2&p=14](/read/?book=the-coming-of-bill&ch=2&p=14))
- S: A man must have friends. Life could not be forever a hermitage of two. (book=book=the-coming-of-bill&ch=6&p=18)
- K: Life with all its troubles and its explanations and its burdening sense of failure must be faced. ([book=book=the-coming-of-bill&ch=12&p=87](/read/?book=the-coming-of-bill&ch=12&p=87))
- S: Every now and then, when we are tired of being rich, we’ll creep off there and boil eggs over the gas-stove and pretend we are just ordinary persons again. (book=book=the-coming-of-bill&ch=13&p=30)
- S: Never mind, it’s coming off in a few minutes, never to return, and then, perhaps, you’ll remember that you’ve a father. (book=book=the-coming-of-bill&ch=13&p=95)
- K: It is always unpleasant to be the person to whom things have to be explained. ([book=book=the-coming-of-bill&ch=13&p=134](/read/?book=the-coming-of-bill&ch=13&p=134))
- K: There are some men whose mission in life it appears to be to go about the world creating crises in the lives of other people. ([book=book=the-coming-of-bill&ch=18&p=0](/read/?book=the-coming-of-bill&ch=18&p=0))
- F: Never see each other again instead of seeing each other for a few minutes every day. (book=book=the-coming-of-bill&ch=18&p=174)
- K: Great is the magic of love that can restore a man in an instant of time from being an obsequious wreck to a thing of fire and resolution. ([book=book=the-coming-of-bill&ch=26&p=41](/read/?book=the-coming-of-bill&ch=26&p=41))

## The Conjure Woman, Charles W. Chesnutt (1899): 0 kept of 1

- S: There is a bay-tree in blossom near the mineral spring, and I wish to get some of the flowers. (book=book=the-conjure-woman&ch=6&p=15)

## The Conscious Lovers, Richard Steele (1722): 3 kept of 9

- S: Nothing else in nature; you must know, I love to fret and play with the little wanton. (book=book=the-conscious-lovers&ch=1&p=70)
- S: Humphry, I know thou art a friend to both, and in that confidence I dare tell thee, that lady is a woman of honour and virtue. You may assure yourself I never will marry without my father’s consent. (book=book=the-conscious-lovers&ch=1&p=165)
- K: To hope for perfect happiness is vain, / And love has ever its allays of pain. ([book=book=the-conscious-lovers&ch=2&p=41](/read/?book=the-conscious-lovers&ch=2&p=41))
- K: If pleasure be worth purchasing, how great a pleasure is it to him, who has a true taste of life, to ease an aching heart; to see the human countenance lighted up into smiles of joy, on the receipt of a bit of ore which is superfluous and otherwise useless in a man’s own pocket? ([book=book=the-conscious-lovers&ch=2&p=148](/read/?book=the-conscious-lovers&ch=2&p=148))
- S: We are miserable to be in love, and under the command of others than those we love; with that generous passion in the heart, to be sent to and fro on errands, called, checked, and rated for the meanest trifles. (book=book=the-conscious-lovers&ch=3&p=20)
- S: As for the young woman, she is rather an impediment than a help to a man of letters and speculation. Madam, there is no reflection, no philosophy, can at all times subdue the sensitive life, but the animal shall sometimes carry away the man. (book=book=the-conscious-lovers&ch=3&p=84)
- K: Truth is too simple, of all art bereaved: / Since the world will—why let it be deceived. ([book=book=the-conscious-lovers&ch=3&p=152](/read/?book=the-conscious-lovers&ch=3&p=152))
- S: There is nothing but this strange lady here, this incognita, that can be objected to him. Here and there a man falls in love with an artful creature, and gives up all the motives of life to that one passion. (book=book=the-conscious-lovers&ch=4&p=101)
- S: It is the glory and honour of a great fortune to live in continual treaties, and still to break off: it looks great, madam. (book=book=the-conscious-lovers&ch=5&p=50)

## The Cords of Vanity, James Branch Cabell (1920): 3 kept of 9

- K, cut: The main purpose of writing any book, I take it, is to be read; and people simply will not read a book when they suspect it of being carefully written. ([book=book=the-cords-of-vanity&ch=46&p=9](/read/?book=the-cords-of-vanity&ch=46&p=9); from: It is not at all the sort of book, though, I would elect to write. The main purpose of writing any book, I take it, is to be read; and people simply will not read a book when they suspect it of being carefully written.)
- K: Since time was young, a generally incompetent humanity has been willing to pardon anything rather than the maddening spectacle of labour competently done. And they are perfectly right; it is abominable how such weak-minded persons occasionally thrust themselves into a world quite obviously designed for persons who have not any minds at all. ([book=book=the-cords-of-vanity&ch=46&p=10](/read/?book=the-cords-of-vanity&ch=46&p=10))
- S: It is the sort of mood that is not good for people, particularly for children. (book=book=the-cords-of-vanity&ch=49&p=8)
- K: Take my advice, and always marry a woman who is abundantly furnished with attractive and visitable relations, for this precaution is the true secret of every happy marriage. ([book=book=the-cords-of-vanity&ch=59&p=4](/read/?book=the-cords-of-vanity&ch=59&p=4))
- S: We can laugh together and be excellent friends; and we can never, never be anything more. (book=book=the-cords-of-vanity&ch=91&p=19)
- S: The world was made for you and for your offspring; and in time your children will occupy this world and make the laws for us irrelevant folk that scribble and paint and design all useless and beautiful things, and thus muddle away our precious lives. (book=book=the-cords-of-vanity&ch=106&p=10)
- S: There is a very cheerful uncertainty about what will be next. It may be a spring-gun, and it may be a bulldog, and it may be a susceptible heiress. (book=book=the-cords-of-vanity&ch=126&p=1)
- S: It is a sort of present—an unbirthday present from a quite old friend. (book=book=the-cords-of-vanity&ch=128&p=26)
- S: For, after all, to tell the truth could resurrect nobody; and to know the truth would certainly make Bettie very unhappy; and never in my life have I been able to endure the contact of unhappiness. (book=book=the-cords-of-vanity&ch=165&p=7)

## The Council of Justice, Edgar Wallace (1908): 1 kept of 4

- K: There are crimes for which there is no adequate punishment, and offences that the machinery of the written law cannot efface. ([book=book=the-council-of-justice&ch=0&p=4](/read/?book=the-council-of-justice&ch=0&p=4))
- P: God made us illogical that the minor businesses of life should not interfere with the great scheme. And the great scheme is that animal men should select animal women for the mothers of their children. (book=book=the-council-of-justice&ch=0&p=63)
- F: Old-looking young men and young-looking old men, men in rags, men well dressed, men flashily attired in loud clothing and resplendent with shoddy jewellery. (book=book=the-council-of-justice&ch=2&p=64)
- P: There is, too, a suspicion of comfort in the strip of matting that covers the floor, in the naked gaslight which flares in its wire cage by day and night, in the table and chair, and the plain comfortable bed. (book=book=the-council-of-justice&ch=15&p=2)

## The Country Wife, William Wycherley (1675): 4 kept of 14

- K: Doctor, there are quacks in love as well as physic, who get but the fewer and worse patients for their boasting; a good name is seldom got by giving it one’s self; and women, no more than honour, are compassed by bragging. ([book=book=the-country-wife&ch=1&p=14](/read/?book=the-country-wife&ch=1&p=14))
- S: First, I shall be rid of all my old acquaintances, the most insatiable sort of duns, that invade our lodgings in a morning; and next to the pleasure of making a new mistress is that of being rid of an old one, and of all old debts. Love, when it comes to be so, is paid the most unwillingly. (book=book=the-country-wife&ch=1&p=67)
- S: Doctor, thou wilt never make a good chemist, thou art so incredulous and impatient. Ask but all the young fellows of the town if they do not lose more time, like huntsmen, in starting the game, than in running it down. (book=book=the-country-wife&ch=1&p=69)
- S: Women of quality are so civil, you can hardly distinguish love from good breeding, and a man is often mistaken: but now I can be sure she that shows an aversion to me loves the sport, as those women that are gone, whom I warrant to be right. (book=book=the-country-wife&ch=1&p=70)
- K: Wine gives you joy; love, grief and tortures, besides surgeons. Wine makes us witty; love, only sots. Wine makes us sleep; love breaks it. ([book=book=the-country-wife&ch=1&p=96](/read/?book=the-country-wife&ch=1&p=96))
- P: What is wit in a wife good for, but to make a man a cuckold? (book=book=the-country-wife&ch=1&p=190)
- K: Marriage is rather a sign of interest than love; and he that marries a fortune covets a mistress, not loves her. But if you take marriage for a sign of love, take it from me immediately. ([book=book=the-country-wife&ch=2&p=116](/read/?book=the-country-wife&ch=2&p=116))
- F: Have women only constancy when ’tis a vice, and are, like Fortune, only true to fools? (book=book=the-country-wife&ch=4&p=258)
- F: Men lose their lives by it; women, what’s dearer to ’em, their love, the life of life. (book=book=the-country-wife&ch=5&p=16)
- F: Why should women have more invention in love than men? (book=book=the-country-wife&ch=6&p=32)
- K: For your bigots in honour are just like those in religion; they fear the eye of the world more than the eye of Heaven; and think there is no virtue, but railing at vice, and no sin, but giving scandal. ([book=book=the-country-wife&ch=7&p=9](/read/?book=the-country-wife&ch=7&p=9))
- S: Why, faith, ceremony and expectation are unsufferable to those that are sharp bent. People always eat with the best stomach at an ordinary, where every man is snatching for the best bit. (book=book=the-country-wife&ch=12&p=38)
- S: Lord, why should you not think that we women make use of our reputation, as you men of yours, only to deceive the world with less suspicion? Our virtue is like the statesman’s religion, the quaker’s word, the gamester’s oath, and the great man’s honour; but to cheat those that trust us. (book=book=the-country-wife&ch=12&p=45)
- P: Women and fortune are truest still to those that trust ’em. (book=book=the-country-wife&ch=12&p=200)

## The Crime at Black Dudley, Margery Allingham (1929): 0 kept of 3

- P: Love played all sorts of tricks with a man’s brains. (book=book=the-crime-at-black-dudley&ch=0&p=86)
- S: There is no need to explain what it is. Whoever has stolen it will know of what I speak. (book=book=the-crime-at-black-dudley&ch=7&p=16)
- S: If it is not forthcoming by that time there will be another of these old country-mansion fires which have been so frequent of late. It is not insured and so it is not likely that anyone will inquire into the cause too closely. (book=book=the-crime-at-black-dudley&ch=21&p=39)

## The Crimson Circle, Edgar Wallace (1922): 0 kept of 4

- S: It will be unnecessary to say anything, or do anything. You will receive your instructions from time to time. (book=book=the-crimson-circle&ch=11&p=16)
- S: It is a humiliating confession to make, but I have never been able to trace the person who picks the boy’s pocket. (book=book=the-crimson-circle&ch=30&p=14)
- S: There is a method by which the worst cases of insomnia-haunted patients may obtain sleep, though it is one which I believe is very little known. (book=book=the-crimson-circle&ch=33&p=28)
- S: A woman comes in every morning to clean the place, but there’s nobody there evenings—it doesn’t seem like home to me now. (book=book=the-crimson-circle&ch=39&p=32)

## The Dain Curse, Dashiell Hammett (1929): 0 kept of 1

- S: All we know is that we haven’t found the links. Who profits—or could hope to profit—by what has happened? (book=book=the-dain-curse&ch=14&p=18)

## The Dead Secret, Wilkie Collins (1856): 4 kept of 16

- S: What a memory you must have, love, to be able to recall all those little circumstances after the years that have passed since that wet day in the glen! (book=book=the-dead-secret&ch=5&p=31)
- S: Never mind about ‘some people’; does it grow too low for your taste? (book=book=the-dead-secret&ch=5&p=42)
- S: It is always getting in one’s way, and upsetting one’s plans. If we haven’t got enough, let us go and borrow of somebody who has. (book=book=the-dead-secret&ch=5&p=118)
- K: The power of wealth may do much with impunity, but it is not privileged to offer any practical contradictions to a man’s good opinion of himself. ([book=book=the-dead-secret&ch=10&p=6](/read/?book=the-dead-secret&ch=10&p=6))
- S: Sixteen years it has lain hidden—and now, after all that long time, the dreadful chance of its being dragged to light has come like a judgment. The one person in all the world who ought never to set eyes on that letter is the very person who is most likely to find it! (book=book=the-dead-secret&ch=12&p=103)
- K: The worst injury I have done is injury to myself; the worst death I have to fear is the death that releases a worn-out spirit and cures a broken heart. ([book=book=the-dead-secret&ch=12&p=133](/read/?book=the-dead-secret&ch=12&p=133))
- S: There is the end—you are easy—it is all light. (book=book=the-dead-secret&ch=13&p=10)
- K: There is only one kind of speaker who is quite certain never to break down under any stress of circumstances—the man whose capability of talking does not include any dangerous underlying capacity for knowing what he means. ([book=book=the-dead-secret&ch=15&p=31](/read/?book=the-dead-secret&ch=15&p=31))
- S: Never mind the view; tell me what the room is like—exactly what it is like. (book=book=the-dead-secret&ch=21&p=20)
- S: A true woman—a woman who never stooped to a deception—a woman full of faults and failings, but a teller of the truth at all hazards and all sacrifices. (book=book=the-dead-secret&ch=22&p=46)
- S: It is a question in which a man’s nature is concerned, and a woman is not competent to decide it. I am perplexed about how to end the story. How would you end it, love? (book=book=the-dead-secret&ch=22&p=52)
- S: There never have been any, love; there never shall be. (book=book=the-dead-secret&ch=22&p=75)
- S: A grand, big woman, and a handsome; with a life and a spirit and a will in her that is not often seen; a woman of the sort who can say, We will do this thing, or that thing—and do it in the spite and face of all the scruples, all the obstacles, all the oppositions in the world. (book=book=the-dead-secret&ch=25&p=37)
- S: Is there any other woman in the world, my love, who has a face so beautiful and so kind as yours? (book=book=the-dead-secret&ch=26&p=39)
- F: Time possesses nothing but the negative virtue of helping it to wear itself out. (book=book=the-dead-secret&ch=27&p=0)
- K: Time may claim many victories, but not the victory over grief. The great consolation for the loss of the dead who are gone is to be found in the great necessity of thinking of the living who remain. ([book=book=the-dead-secret&ch=27&p=2](/read/?book=the-dead-secret&ch=27&p=2))

## The Door with Seven Locks, Edgar Wallace (1926): 0 kept of 3

- S: It is a thousand pities you have money. We’re losing a good man. What are you going to do? (book=book=the-door-with-seven-locks&ch=0&p=52)
- S: A woman with toothache never betrays a confidence. Make a note of that when you write your book. (book=book=the-door-with-seven-locks&ch=14&p=57)
- S: There is a sort of road running along the top, but it is very dangerous—no rails or wall or anything. People have been killed falling over. (book=book=the-door-with-seven-locks&ch=23&p=38)

## The Duke of York’s Steps, Henry Wade (1929): 0 kept of 2

- S: We’ve got members from all parts of the world and in all sorts of business; it’s rather a point of pride with us that each member who can should help the club to get the best of everything. (book=book=the-duke-of-yorks-steps&ch=3&p=2)
- S: All right, all right. Go ahead with your love’s young dream. (book=book=the-duke-of-yorks-steps&ch=11&p=48)

## The Eleventh Virgin, Dorothy Day (1924): 0 kept of 12

- S: All through the summer the year before, she used to lie in bed and thrill at the little wisps of melody that floated in on the fragrant night. (book=book=the-eleventh-virgin&ch=1&p=52)
- D: There is no sorrow / Nor any si-ighing / Nor any tears there, / Nor any cry-y-ing. (book=book=the-eleventh-virgin&ch=2&p=11)
- P: Only after a hard, bitter struggle with sin and only after we have overcome it, do we experience blessed joy and peace. (book=book=the-eleventh-virgin&ch=2&p=69)
- P: A woman’s virtue is a gift which a woman brings her husband. (book=book=the-eleventh-virgin&ch=5&p=157)
- S: BILLY. But I don’t want to know the best and the purest in life. I want to know the good and the evil, the pure and the impure. And I do know both and I love all that life has to show me. (book=book=the-eleventh-virgin&ch=5&p=160)
- S: Think of all I can teach the man I love. For a woman learns more by a free life than a man ever does. (book=book=the-eleventh-virgin&ch=5&p=162)
- S: It could not have taken place between what the world considers a good woman and a not-good one because each has such conviction of truth that they would never argue. (book=book=the-eleventh-virgin&ch=5&p=164)
- S: There are no lawns, no trees to soften its hard outlines. But all the houses on the east side of the street have back gardens with lilac and syringa bushes and beds of early purple orchids and lilies of the valley. (book=book=the-eleventh-virgin&ch=5&p=230)
- P: Life ceased to seem so futile and all endeavor regained a semblance of nobility. (book=book=the-eleventh-virgin&ch=7&p=169)
- S: All you have to do is keep a supply of fresh, sharp needles. Seeing as we have to buy our own, some of the nurses are stingy about it and use the same ones over and over. (book=book=the-eleventh-virgin&ch=9&p=38)
- S: There is so little you can say—that is, until the two have incorporated their dream into their daily life and woven the spell of it through everything. (book=book=the-eleventh-virgin&ch=10&p=134)
- S: Nothing mattered. Twelve hours of work a day, and no time to think, no time to be unhappy. (book=book=the-eleventh-virgin&ch=11&p=45)

## The Elusive Pimpernel, Baroness Orczy (1908): 1 kept of 2

- K: Is not a woman who loves—be it husband or child—the most truly selfish, the most cruelly callous creature in the world, there, where the safety and the well-being of the loved one is in direct conflict with the safety and well-being of others. ([book=book=the-elusive-pimpernel&ch=13&p=17](/read/?book=the-elusive-pimpernel&ch=13&p=17))
- S: We are all citizens! We are all free and all able to think for ourselves. Citizen Robespierre has decreed that there is no good God. (book=book=the-elusive-pimpernel&ch=28&p=72)

## The Enchanted April, Elizabeth von Arnim (1922): 1 kept of 6

- S: There are miserable sorts of goodness and happy sorts—the sort we’ll have at the medieval castle, for instance, is the happy sort. (book=book=the-enchanted-april&ch=1&p=14)
- K: The great thing is to have lots of love about. ([book=book=the-enchanted-april&ch=10&p=77](/read/?book=the-enchanted-april&ch=10&p=77))
- S: Love, even universal love, the kind of love with which she felt herself flooded, should not be tried. (book=book=the-enchanted-april&ch=11&p=100)
- F: Nobody really liked being the object of one, and it always meant an effort on the part of the maker. (book=book=the-enchanted-april&ch=13&p=8)
- P: Beauty led one into strange situations; advice could never come amiss. (book=book=the-enchanted-april&ch=13&p=41)
- F: A sensible, companionable man. A clever, well-read man. A man of the world. A man. (book=book=the-enchanted-april&ch=14&p=84)

## The Enchanted Castle, E. Nesbit (1907): 4 kept of 6

- K: There are some days like that, you know, when everything goes well from the very beginning; all the things you want are in their places, nobody misunderstands you, and all that you do turns out admirably. ([book=book=the-enchanted-castle&ch=5&p=130](/read/?book=the-enchanted-castle&ch=5&p=130))
- K: There is a curtain, thin as gossamer, clear as glass, strong as iron, that hangs forever between the world of magic and the world that seems to us to be real. ([book=book=the-enchanted-castle&ch=8&p=0](/read/?book=the-enchanted-castle&ch=8&p=0))
- S: All statues that come to life are proficient in all athletic exercises. And you, child of the dark eyes and hair like night, wish yourself a statue and join our revels. (book=book=the-enchanted-castle&ch=9&p=20)
- P: Most people think that noon is the hottest time of the day. They are wrong. A cloudless sky gets hotter and hotter all the afternoon, and reaches its very hottest at five. (book=book=the-enchanted-castle&ch=10&p=54)
- K: Everything changes or, rather, everything is revealed. There are no more secrets. The plan of the world seems plain, like an easy sum that one writes in big figures on a child’s slate. ([book=book=the-enchanted-castle&ch=11&p=74](/read/?book=the-enchanted-castle&ch=11&p=74))
- K: Time is not; into this instant is crowded all that one has ever done or dreamed of doing. It is a moment and it is eternity. It is the centre of the universe and it is the universe itself. The eternal light rests on and illuminates the eternal heart of things. ([book=book=the-enchanted-castle&ch=11&p=75](/read/?book=the-enchanted-castle&ch=11&p=75))

## The End of the Tether, Joseph Conrad (1902): 0 kept of 4

- F: It will break out and flow over a man’s troubles, it will close upon a sorrow like the sea upon a dead body, no matter how much love has gone to the bottom. And the world is not bad. (book=book=the-end-of-the-tether&ch=1&p=18)
- S: Never! When one is thoroughly weary all sorts of nonsense come into one’s head. A pretty gift it would have been for a poor woman—this seven hundred pounds with the incumbrance of a hale old fellow more than likely to last for years and years to come. (book=book=the-end-of-the-tether&ch=2&p=27)
- F: Why, in knowledge of truth, in decency, in justice, in order—in honesty too, since men harmed each other mostly from ignorance. (book=book=the-end-of-the-tether&ch=11&p=64)
- S: Never. It is as if the sun were growing smaller, the stars going out one by one. (book=book=the-end-of-the-tether&ch=12&p=87)

## The Enormous Room, E. E. Cummings (1922): 1 kept of 4

- S: Always asks for things. When supposest thou will he realize that he’s never going to get anything? (book=book=the-enormous-room&ch=1&p=30)
- S: There is a world still, the gouvernement français has not taken it away, and the air must be beautifully cool. In the compartment it is hot. (book=book=the-enormous-room&ch=2&p=27)
- K: There are some specimens of humanity in whose presence one instantly and instinctively feels a profound revulsion, a revulsion which—perhaps because it is profound—cannot be analysed. ([book=book=the-enormous-room&ch=6&p=75](/read/?book=the-enormous-room&ch=6&p=75))
- S: Nobody at the table knows I speak English or am American. Hell, that’s a good one on nobody. That’s a pretty fat kind of a joke on nobody. (book=book=the-enormous-room&ch=12&p=144)

## The Eustace Diamonds, Anthony Trollope (1873): 20 kept of 55

- K: As man is never strong enough to take unmixed delight in good, so may we presume also that he cannot be quite so weak as to find perfect satisfaction in evil. ([book=book=the-eustace-diamonds&ch=0&p=42](/read/?book=the-eustace-diamonds&ch=0&p=42))
- K: There are people who can be wise within a certain margin, but beyond that commit great imprudences. ([book=book=the-eustace-diamonds&ch=1&p=12](/read/?book=the-eustace-diamonds&ch=1&p=12))
- K: It is a great nuisance, a loss that maims the whole life—a misfortune to be much regretted. But because a leg is gone, everything is not gone. A man with a wooden leg may stump about through much action, and may enjoy the keenest pleasures of humanity. ([book=book=the-eustace-diamonds&ch=2&p=50](/read/?book=the-eustace-diamonds&ch=2&p=50))
- K: To be in love, as an absolute, well-marked, acknowledged fact, is the condition of a woman more frequently and more readily than of a man. Such is not the common theory on the matter, as it is the man’s business to speak, and the woman’s business to be reticent. ([book=book=the-eustace-diamonds&ch=3&p=18](/read/?book=the-eustace-diamonds&ch=3&p=18))
- S: Some vague idea has floated across his brain that the world is wrong in supposing that such friendship cannot exist without marriage, or question of marriage. It is simply friendship. (book=book=the-eustace-diamonds&ch=3&p=23)
- S: Every step taken has been bad. And yet to them old England is of all countries in the world the best to live in, and is not at all the less comfortable because of the changes that have been made. (book=book=the-eustace-diamonds&ch=3&p=32)
- K: Who is there that has lived to be a man or woman, and has not experienced a moment in which a combat has impended, and a call for such sudden courage has been necessary? Alas!—sometimes the combat comes, and the courage is not there. ([book=book=the-eustace-diamonds&ch=5&p=15](/read/?book=the-eustace-diamonds&ch=5&p=15))
- S: Nothing, is it? You’ll see. Mr. Camperdown says so. All the world will say so. (book=book=the-eustace-diamonds&ch=5&p=26)
- S: A man with your position, Lord Fawn, and your talents and genius for business, can never be poor. (book=book=the-eustace-diamonds&ch=7&p=27)
- K: There is, probably, no man who becomes naturally so hard in regard to money as he who is bound to live among rich men, who is not rich himself, and who is yet honest. ([book=book=the-eustace-diamonds&ch=8&p=4](/read/?book=the-eustace-diamonds&ch=8&p=4))
- S: Women never understand. It’s all as clear as daylight. Had there been a second son, the second son would have had it. As it is, it goes with the rest of the property—just as it ought to do, you know. (book=book=the-eustace-diamonds&ch=10&p=4)
- K: There are many men, and some women, who pass their lives without knowing what it is to be or to have been in love. They not improbably marry—the men do, at least—and make good average husbands. ([book=book=the-eustace-diamonds&ch=12&p=54](/read/?book=the-eustace-diamonds&ch=12&p=54))
- S: Never mind. Nothing is the matter. You had better go to church. (book=book=the-eustace-diamonds&ch=13&p=88)
- S: Why, indeed? only that all people do. The world is so false, so material, so worldly! One gives out one’s heart and gets in return nothing but dust and ashes—nothing but ashes and dust. (book=book=the-eustace-diamonds&ch=14&p=64)
- K: Within the figure and frame and clothes and cuticle, within the bones and flesh of many of us, there is but one person—a man or woman, with a preponderance either of good or evil, whose conduct in any emergency may be predicted with some assurance of accuracy by anyone knowing the man or woman. ([book=book=the-eustace-diamonds&ch=17&p=13](/read/?book=the-eustace-diamonds&ch=17&p=13))
- F: But there are human beings who, though of necessity single in body, are dual in character;—in whose breasts not only is evil always fighting against good—but to whom evil is sometimes horribly, hideously evil, but is sometimes also not hideous at all. (book=book=the-eustace-diamonds&ch=17&p=15)
- P: A man who has to sit in court all day must take the night—or, indeed, any time that he can get—to read up his cases. (book=book=the-eustace-diamonds&ch=17&p=32)
- K: To be alone with the girl to whom he is not engaged is a man’s delight;—to be alone with the man to whom she is engaged is the woman’s. ([book=book=the-eustace-diamonds&ch=17&p=43](/read/?book=the-eustace-diamonds&ch=17&p=43))
- K: There are men by whom a woman, if she have wit, beauty, and no conscience, cannot be withstood. ([book=book=the-eustace-diamonds&ch=18&p=37](/read/?book=the-eustace-diamonds&ch=18&p=37))
- K: Women, when they are fond of men, do think much of men’s comfort in small matters, and men are apt to take the good things provided almost as a matter of course. ([book=book=the-eustace-diamonds&ch=22&p=0](/read/?book=the-eustace-diamonds&ch=22&p=0))
- K: The best of the legal profession consists in this;—that when you get fairly at work you may give over working. An aspirant must learn everything; but a man may make his fortune at it, and know almost nothing. ([book=book=the-eustace-diamonds&ch=22&p=5](/read/?book=the-eustace-diamonds&ch=22&p=5))
- P: What makes me sure that this fuss about making men and women all the same must be wrong, is just the fact that men can get along without women, and women can’t without men. (book=book=the-eustace-diamonds&ch=22&p=33)
- P: As for being happy, women are never happy without men. I needn’t tell any lies to you, you know. (book=book=the-eustace-diamonds&ch=22&p=33)
- P: It is the debauched broken drunkard who should become a teetotaller, and not the healthy hardworking father of a family who never drinks a drop of wine till dinnertime. (book=book=the-eustace-diamonds&ch=23&p=12)
- S: Of course we are speaking of our own kind of men and women, and the disproportion of the numbers in so small a division of the population amounts to nothing. We have no statistics to tell us whether there be any such disproportion in classes where men do not die early from overwork. (book=book=the-eustace-diamonds&ch=23&p=42)
- S: It can be only done by education and conscience. Take men of forty all round—men of our own class—you believe that the married men are happier than the unmarried? (book=book=the-eustace-diamonds&ch=23&p=48)
- S: Never mind my tail. If morality in life and enlarged affections are conducive to happiness it must be so. (book=book=the-eustace-diamonds&ch=23&p=50)
- S: All property is protected, Mr. Camperdown;—although, as we know too well, such protection can never be perfect. (book=book=the-eustace-diamonds&ch=27&p=75)
- S: Nobody will say anything. After all, you were provoked very much, and there has been quite enough about it. (book=book=the-eustace-diamonds&ch=32&p=16)
- K: A man carried away by abnormal appetites, and wickedness, and the devil, may of course commit murder, or forge bills, or become a fraudulent director of a bankrupt company. And so may a man be untrue to his troth—and leave true love in pursuit of tinsel, and beauty, and false words, and a large income. ([book=book=the-eustace-diamonds&ch=34&p=3](/read/?book=the-eustace-diamonds&ch=34&p=3))
- N: It is good to be merry and wise, / It is good to be honest and true, / It is good to be off with the old love / Before you are on with the new. (book=book=the-eustace-diamonds&ch=34&p=6)
- S: There was never better truth spoken than this, and if all men and women could follow the advice here given, there would be very little sorrow in the world. But men and women do not follow it. (book=book=the-eustace-diamonds&ch=34&p=7)
- S: In those delineations of life and character which we call novels a similarly superlative vein is desired. Our own friends around us are not always merry and wise, nor, alas! always honest and true. (book=book=the-eustace-diamonds&ch=34&p=18)
- S: There are none. And were these heroes to be had, we should not like them. But neither are our friends villains—whose every aspiration is for evil, and whose every moment is a struggle for some achievement worthy of the devil. (book=book=the-eustace-diamonds&ch=34&p=19)
- P: The offer of herself by a woman to a man is, to us all, a thing so distasteful that we at once declare that the woman must be abominable. (book=book=the-eustace-diamonds&ch=34&p=30)
- K: There are people, very many people, to whom an act of hospitality is in itself a good thing; but there are others who are always making calculations, and endeavouring to count up the thing purchased against the cost. ([book=book=the-eustace-diamonds&ch=36&p=48](/read/?book=the-eustace-diamonds&ch=36&p=48))
- S: Because, you know, though it’s the easiest thing in the world to get along out hunting, and women never come to grief, a person is a little astray at first. (book=book=the-eustace-diamonds&ch=36&p=52)
- S: A man in my situation, my lord, never believes anything. We has to suspect, but we never believes. (book=book=the-eustace-diamonds&ch=47&p=4)
- K: Such censure, as we all know, is very common, and in nine cases out of ten it is unjust. They who write it probably know but little of the circumstances;—and, in speaking of a failure here and a failure there, make no reference to the numerous successes, which are so customary as to partake of the nature of routine. ([book=book=the-eustace-diamonds&ch=48&p=34](/read/?book=the-eustace-diamonds&ch=48&p=34))
- S: It is the same in regard to all public matters—army matters, navy matters, poor-law matters, and post-office matters. Day after day, and almost every day, one meets censure which is felt to be unjust;—but the general result of all this injustice is increased efficiency. (book=book=the-eustace-diamonds&ch=48&p=35)
- S: All the world would suspect her. All the world would soon know the truth. (book=book=the-eustace-diamonds&ch=51&p=51)
- S: A semitenth would never have been a popular form of money in England. We hate new names so much that we have not yet got beyond talking of fourpenny bits. (book=book=the-eustace-diamonds&ch=54&p=33)
- S: If you go there, that woman will be your wife, and you’ll never have a happy day again as long as you live. (book=book=the-eustace-diamonds&ch=55&p=56)
- K: To be discreet is a fine thing—especially for a policeman; but when discretion is carried to such a length in the direction of self-confidence as to produce a belief that no aid is wanted for the achievement of great results, it will often militate against all achievement. ([book=book=the-eustace-diamonds&ch=56&p=11](/read/?book=the-eustace-diamonds&ch=56&p=11))
- S: A woman can marry without consulting her heart. Women do so every day. This man is a lord, and has a position. (book=book=the-eustace-diamonds&ch=61&p=65)
- K: There are men who always ride lame horses, and yet see as much of the hunting as others. ([book=book=the-eustace-diamonds&ch=62&p=23](/read/?book=the-eustace-diamonds&ch=62&p=23))
- K: Love will excuse roughness. Spoken love will palliate even spoken roughness. ([book=book=the-eustace-diamonds&ch=63&p=5](/read/?book=the-eustace-diamonds&ch=63&p=5))
- S: I speak in true kindness—as one woman to another. After all, what does love signify? How much real love do we ever see among married people? (book=book=the-eustace-diamonds&ch=66&p=75)
- S: Nobody has lost anything but myself; and I really don’t see why the thing should not die out, as I don’t care about it. Whoever it is, they may have it now. (book=book=the-eustace-diamonds&ch=67&p=36)
- F: It is a blank—and the blank becomes every day more and more intolerable to the miserable solitary. (book=book=the-eustace-diamonds&ch=68&p=41)
- K: A man born to great wealth may—without injury to himself or friends—do pretty nearly what he likes in regard to marriage, always presuming that the wife he selects be of his own rank. ([book=book=the-eustace-diamonds&ch=75&p=1](/read/?book=the-eustace-diamonds&ch=75&p=1))
- K: Is it not the fate of women to play the tunes which men dictate—except in some rare case in which the woman can make herself the dictator? ([book=book=the-eustace-diamonds&ch=75&p=23](/read/?book=the-eustace-diamonds&ch=75&p=23))
- F: It is the only thing that one has that one cannot give to those one loves. (book=book=the-eustace-diamonds&ch=75&p=49)
- S: We none of us know, for instance, what a man can, or what a man cannot, give away by a mere word. (book=book=the-eustace-diamonds&ch=77&p=39)
- S: Whatever may be our future intercourse in life, you will only hear words of truth from my lips. (book=book=the-eustace-diamonds&ch=78&p=32)

## The Experiences of Loveday Brooke, Lady Detective, Catherine Louisa Pirkis (1893): 0 kept of 1

- F: It is a work that will leave its impress upon thought in all the ages to come. (book=book=the-experiences-of-loveday-brooke-lady-detective&ch=1&p=113)

## The Fifth Queen, Ford Madox Ford (1906): 1 kept of 6

- S: Never say the heavy hours—for what hours are heavy that can be spent with the ancient writers for companions? (book=book=the-fifth-queen&ch=5&p=88)
- S: No man shall see thee; thou shalt speak with none that wears not a petticoat. I have so contracted with that man. (book=book=the-fifth-queen&ch=9&p=99)
- S: Nevertheless I am a bold man, though indeed the step from life into death is so short and so easily passed that a man is a fool to fear it. (book=book=the-fifth-queen&ch=13&p=85)
- K: It is a folly to be too proud to fight the world with the world’s weapons. ([book=book=the-fifth-queen&ch=13&p=193](/read/?book=the-fifth-queen&ch=13&p=193))
- F: But it is in the nature of profound politicians to love women that be simple, as it is the nature of sinners to love them that be virtuous. Do not believe that an evil man loveth evil. (book=book=the-fifth-queen&ch=15&p=7)
- S: All your learning will not make of you but a very woman. (book=book=the-fifth-queen&ch=15&p=41)

## The Fire in the Flint, Walter White (1924): 0 kept of 2

- S: Kenneth loved it with an abiding and passionate love loved, yet feared it for its relentless power and savagery—a love such as a man would have for an alluring, yet tempestuous mistress of fiery and uncertain temper. (book=book=the-fire-in-the-flint&ch=2&p=15)
- S: Nothing! Nothing! Nothing but lies and deceit and conceit and filthy, empty pride! (book=book=the-fire-in-the-flint&ch=21&p=40)

## The First Sir Percy, Baroness Orczy (1921): 0 kept of 8

- P: Even by day the horizon seems limitless, with neither tower nor city nor homestead in sight. By night the silence is so absolute that imagination will conjure up strange and impossible sounds, such as that of the earth whistling through space, or of ceaseless rolls of drums and trampings of myriads of feet thousands of leagues away. (book=book=the-first-sir-percy&ch=2&p=0)
- F: Quite enough in truth to make a man who is dizzy with love ten thousand times more dizzy still. (book=book=the-first-sir-percy&ch=14&p=10)
- P: There are things which concern men only, and with which women should have no part. (book=book=the-first-sir-percy&ch=20&p=39)
- S: Every second is precious. Heaven knows what further devilry lies in wait for you, if you linger here. (book=book=the-first-sir-percy&ch=42&p=25)
- P: It is always remarkable when a woman, young and brought up in comparative seclusion and ignorance, is able to face moral danger with perfect calm and cool understanding. (book=book=the-first-sir-percy&ch=51&p=3)
- S: Was it at all strange that, with return to pulsating life, there should arise within her that indestructible attribute of every human heart—a faint germ of hope? (book=book=the-first-sir-percy&ch=54&p=4)
- S: Nothing could have happened, to disturb the wonted tenor of the life of an army in temporary occupation of an unresisting city. Nothing, in fact, unless that blind tatterdemalion over there had indeed spoken the truth. (book=book=the-first-sir-percy&ch=70&p=18)
- S: Life by your side, myn geliefde, will never be dull. The zest of taming a beautiful shrew must ever be a manly sport. (book=book=the-first-sir-percy&ch=79&p=3)

## The Footsteps at the Lock, Ronald A. Knox (1928): 0 kept of 4

- S: What is the husband of the gardener doing? The husband of the gardener is looking for footprints on the back lawn. All right. (book=book=the-footsteps-at-the-lock&ch=3&p=57)
- S: Never mind; what man has done man can do. Or woman, anyhow. (book=book=the-footsteps-at-the-lock&ch=6&p=50)
- S: Nothing ever seems to work out according to schedule. What could be easier, in an ordinary way, than to trace the movements of a man who’s gone up river in a punt? (book=book=the-footsteps-at-the-lock&ch=13&p=1)
- S: Never mind, prop it up against that inkstand on the table there; I’ll look at it from time to time when I want a rest. (book=book=the-footsteps-at-the-lock&ch=15&p=15)

## The Forerunner, Kahlil Gibran (1920): 2 kept of 3

- K: Always have we been our own forerunners, and always shall we be. And all that we have gathered and shall gather shall be but seeds for fields yet unploughed. ([book=book=the-forerunner&ch=0&p=2](/read/?book=the-forerunner&ch=0&p=2))
- S: What life! The dream of what a soul!—and fresh with the sweet sleep of a thousand years. How can anyone give all this for money, dead and dreamless? (book=book=the-forerunner&ch=19&p=2)
- K: Night is over, and we children of night must die when dawn comes leaping upon the hills; and out of our ashes a mightier love shall rise. And it shall laugh in the sun, and it shall be deathless. ([book=book=the-forerunner&ch=24&p=32](/read/?book=the-forerunner&ch=24&p=32))

## The Four Just Men, Edgar Wallace (1905): 1 kept of 4

- K: There are thousands of men who are physically heroes and morally poltroons, men who would laugh at death—and live in terror of personal embarrassment. Coroners’ courts listen daily to the tale of such men’s lives—and deaths. ([book=book=the-four-just-men&ch=2&p=4](/read/?book=the-four-just-men&ch=2&p=4))
- S: All day long little knots of people gathered before the broadsheets, digesting the magnificent offer. (book=book=the-four-just-men&ch=3&p=16)
- S: Nobody really believes that anything will happen, in spite of the bomb. (book=book=the-four-just-men&ch=5&p=4)
- D: All drs wide opn allow each off see another, all spls will carry revr. (book=book=the-four-just-men&ch=8&p=95)

## The Gadfly, Ethel Voynich (1897): 2 kept of 10

- S: Never mind; I must rewrite the passage. Possibly it has got torn up, and I have kept you all this time for nothing. (book=book=the-gadfly&ch=0&p=1)
- S: It is the mission of the priesthood to lead the world to higher ideals and aims, and what else does the society try to do? It is, after all, more a religious and moral question than a political one. (book=book=the-gadfly&ch=2&p=81)
- S: Nothing in it ever changed—neither the people, nor the family portraits, nor the heavy furniture and ugly plate, nor the vulgar ostentation of riches, nor the lifeless aspect of everything. (book=book=the-gadfly&ch=4&p=9)
- K: Life would be unendurable without quarrels. A good quarrel is the salt of the earth; it’s better than a variety show! ([book=book=the-gadfly&ch=13&p=113](/read/?book=the-gadfly&ch=13&p=113))
- S: Never mind the rest; it’s almost too horrible to talk about. (book=book=the-gadfly&ch=15&p=119)
- S: The portrait is faded, and a child’s face is always hard to read. But I should think that child would grow into an unlucky man, and the wisest thing he could do would be to abstain from growing into a man at all. (book=book=the-gadfly&ch=16&p=39)
- S: Th-th-that is the sort of nature that feels pain as pain and wrong as wrong; and the world has no r-r-room for such people; it needs people who feel nothing but their work. (book=book=the-gadfly&ch=16&p=41)
- S: There are p-plenty of lame people in the world. (book=book=the-gadfly&ch=19&p=18)
- K: We will forget this loud, insistent world that howls about our ears; we will go away together, hand in hand; we will go away into the secret halls of death, and lie among the poppy-flowers. ([book=book=the-gadfly&ch=19&p=158](/read/?book=the-gadfly&ch=19&p=158))
- S: Always blood and always blood! The carpet stretched before him like a red river; the roses lay like blood splashed on the stones—Oh, God! Is all Thine earth grown red, and all Thy heaven? (book=book=the-gadfly&ch=26&p=45)

## The Getting of Wisdom, Henry Handel Richardson (1910): 1 kept of 3

- S: Truth has got to be—and honesty, too. If it didn’t exist, there couldn’t be any state, or laws, or any social life. It’s one of the things that makes men different from animals, and the people who boss us know pretty well what they’re about, you bet when they punish the ruffians who don’t practise it. (book=book=the-getting-of-wisdom&ch=19&p=56)
- K: People who are always up in arms about things are the greatest bores in the world. ([book=book=the-getting-of-wisdom&ch=21&p=20](/read/?book=the-getting-of-wisdom&ch=21&p=20))
- F: Never mind that old jumble-sale of all the virtues. (book=book=the-getting-of-wisdom&ch=21&p=46)

## The Gods of Pegāna, Lord Dunsany (1905): 0 kept of 1

- S: There is also another way to the land of forgotten hills, which is a smooth road and a straight, that lies through the heart of the mountains. (book=book=the-gods-of-pegana&ch=28&p=5)

## The Gold Bag, Carolyn Wells (1911): 0 kept of 3

- P: The best thing you can do for yourself and for all concerned is to tell the truth. (book=book=the-gold-bag&ch=11&p=48)
- P: Women are capable of crime as well as men, and sometimes they’re even more clever in the perpetration of it. (book=book=the-gold-bag&ch=12&p=11)
- S: Women are always leaving such things about. I confess it does not seem to me important. (book=book=the-gold-bag&ch=13&p=75)

## The Gold Bat, P. G. Wodehouse (1904): 2 kept of 2

- K: It is never pleasant to have to discuss games with the very man one has ousted from the team. ([book=book=the-gold-bat&ch=4&p=71](/read/?book=the-gold-bat&ch=4&p=71))
- K: It always does get serious when anything bad happens to one’s self. It always strikes one as rather funny when things happen to other people. ([book=book=the-gold-bat&ch=6&p=24](/read/?book=the-gold-bat&ch=6&p=24))

## The Great Airport Mystery, Franklin W. Dixon (1930): 0 kept of 2

- S: All we can do is to keep our ears open and, if we hear anything, let him know. (book=book=the-great-airport-mystery&ch=9&p=21)
- S: All I can say is that somebody else must have a pair of shoes like mine. (book=book=the-great-airport-mystery&ch=12&p=87)

## The Great Roxhythe, Georgette Heyer (1923): 1 kept of 7

- S: Women, child, are the most incomprehensible, mad, divine creatures on this earth. (book=book=the-great-roxhythe&ch=13&p=110)
- S: Whatever happens, none other must see it or know of its existence. (book=book=the-great-roxhythe&ch=26&p=160)
- S: Always the smooth answer. There are no conditions attached to the marriage? (book=book=the-great-roxhythe&ch=32&p=40)
- S: It’s very bravely spoken, milor’, but there comes a time in every man’s life when the good opinion of others counts for much. (book=book=the-great-roxhythe&ch=32&p=60)
- S: To no purpose. It was all at an end: the happiness, the trust, the blissful years of companionship. Only the love remained, the love that nothing could kill; and the memories, bittersweet. (book=book=the-great-roxhythe&ch=34&p=14)
- P: It is always well to have one on the inside. (book=book=the-great-roxhythe&ch=42&p=80)
- K: Be sure of your supporters; do nothing rashly. When the time comes, strike firm and true; above all, strike home. But do not endanger success by precipitous action. ([book=book=the-great-roxhythe&ch=42&p=160](/read/?book=the-great-roxhythe&ch=42&p=160))

## The Hairy Ape, Eugene O’Neill (1922): 0 kept of 4

- P: All the civilized white races are represented, but except for the slight differentiation in color of hair, skin, eyes, all these men are alike. (book=book=the-hairy-ape&ch=0&p=4)
- D: Work—aye, hard work—but who’d mind that at all? Sure, you worked under the sky and ’twas work wid skill and daring to it. (book=book=the-hairy-ape&ch=0&p=102)
- D: All dat crazy tripe about nights and days; all dat crazy tripe about stars and moons; all dat crazy tripe about suns and winds, fresh air and de rest of it—Aw hell, dat’s all a dope dream! (book=book=the-hairy-ape&ch=0&p=111)
- S: The impression to be conveyed by this scene is one of the beautiful, vivid life of the sea all about—sunshine on the deck in a great flood, the fresh sea wind blowing across it. (book=book=the-hairy-ape&ch=1&p=2)

## The Haunted Hotel, Wilkie Collins (1878): 3 kept of 8

- S: Nothing in the shape of an event occurred—nothing extraordinary, nothing dramatic. (book=book=the-haunted-hotel&ch=2&p=39)
- S: There are limits to human patience—even the patience of a bereaved wife. (book=book=the-haunted-hotel&ch=5&p=12)
- S: Nothing to excite a suspicion of anything wrong has come to our knowledge. (book=book=the-haunted-hotel&ch=7&p=21)
- K, cut: In every class of society, gratitude is the rarest of all human virtues. ([book=book=the-haunted-hotel&ch=11&p=53](/read/?book=the-haunted-hotel&ch=11&p=53); from: In every class of society, gratitude is the rarest of all human virtues. In the nurse’s class it is extremely rare.)
- K: Nature, always abhorring monotony, institutes reserves of temper as elements in the composition of the gentlest women living. ([book=book=the-haunted-hotel&ch=11&p=55](/read/?book=the-haunted-hotel&ch=11&p=55))
- K, cut: A man who is the successful manager of a theatre is probably the last man in the civilized universe who is capable of being impressed with favourable opinions of his fellow-creatures. ([book=book=the-haunted-hotel&ch=17&p=8](/read/?book=the-haunted-hotel&ch=17&p=8); from: A man who is the successful manager of a theatre is probably the last man in the civilized universe who is capable of being impressed with favourable opinions of his fellow-creatures. Francis privately set the manager down as a humbug, and the story about the numbering of the rooms as a lie.)
- S: There is room enough in it for a man to lie easily at full length. The method of closing the cavity again is equally simple. (book=book=the-haunted-hotel&ch=22&p=49)
- S: Nothing. We only know that her mind never recovered the terror of it. (book=book=the-haunted-hotel&ch=28&p=17)

## The Head of Kay’s, P. G. Wodehouse (1905): 1 kept of 6

- S: All would have been well but for a bright idea which struck some undiscovered youth at the back of the room. (book=book=the-head-of-kays&ch=1&p=37)
- S: Getting to camp at the end of the summer term is always a nuisance. Aldershot seems a long way from everywhere, and the trains take their time over the journey. Then, again, the heat always happens to be particularly oppressive on that day. (book=book=the-head-of-kays&ch=4&p=16)
- P: Nothing changes at camp. Once get to know the ropes, and you know them for all time. (book=book=the-head-of-kays&ch=4&p=32)
- S: It is always unpleasant to be on sentry-go on such a night. The mind wanders, in spite of all effort to check it, through a long series of all the ghastly stories one has ever read. (book=book=the-head-of-kays&ch=7&p=10)
- K: There is nothing more pleasant than to be accused to your face of something which you can deny on the spot with an easy conscience. It is like getting a very loose ball at cricket. ([book=book=the-head-of-kays&ch=19&p=47](/read/?book=the-head-of-kays&ch=19&p=47))
- S: The old man wants to see the rest of the prefects. He’s going to work through the house in batches, instead of man by man. (book=book=the-head-of-kays&ch=20&p=39)

## The History of Mr. Polly, H. G. Wells (1910): 4 kept of 5

- K: There is only one sort of man who is absolutely to blame for his own misery, and that is the man who finds life dull and dreary. ([book=book=the-history-of-mr-polly&ch=43&p=1](/read/?book=the-history-of-mr-polly&ch=43&p=1))
- K: Whatever the truth may be about love, there is certainly such a thing as friendship at first sight. ([book=book=the-history-of-mr-polly&ch=45&p=27](/read/?book=the-history-of-mr-polly&ch=45&p=27))
- S: Such is the way of those who grow up to a life that has neither danger nor honour in its texture. He had been muddled and wrapped about and entangled like a creature born in the jungle who has never seen sea or sky. (book=book=the-history-of-mr-polly&ch=49&p=9)
- K: Arson, after all, is an artificial crime. Some crimes are crimes in themselves, would be crimes without any law, the cruelties, mockery, the breaches of faith that astonish and wound, but the burning of things is in itself neither good nor bad. ([book=book=the-history-of-mr-polly&ch=55&p=4](/read/?book=the-history-of-mr-polly&ch=55&p=4))
- K: It isn’t what we try to get that we get, it isn’t the good we think we do is good. What makes us happy isn’t our trying, what makes others happy isn’t our trying. ([book=book=the-history-of-mr-polly&ch=57&p=28](/read/?book=the-history-of-mr-polly&ch=57&p=28))

## The Homemaker, Dorothy Canfield Fisher (1924): 1 kept of 7

- S: A man who couldn’t make money had no rights of any kind which a white man was bound to respect—nor a white woman either. Especially a white woman. (book=book=the-homemaker&ch=4&p=43)
- S: All the swelling fabric of his thoughts fell in a sodden heap, amounting to nothing at all, as usual. (book=book=the-homemaker&ch=4&p=61)
- S: A man who is a failure in a business-office ought not for an instant to forget his failure. The least he can do is to be conscious of his humiliation at all times. (book=book=the-homemaker&ch=4&p=75)
- S: It always seems unfair that I can stay here at home with the children and draw a salary for writing advertisements that I love to do without sharing any of the dirty work. (book=book=the-homemaker&ch=7&p=32)
- P: Women who have spent fifteen or twenty years housekeeping are no good for anything else. (book=book=the-homemaker&ch=9&p=4)
- K: What a ghastly thing to have sensitive, helpless human beings absolutely in the power of other human beings! Absolute, unquestioned power! Nobody can stand that. ([book=book=the-homemaker&ch=11&p=46](/read/?book=the-homemaker&ch=11&p=46))
- S: There is a chapter at the end that tells you how to take out ink-stains and what to do for people who have got poisoned, and all sorts of things. (book=book=the-homemaker&ch=15&p=9)

## The Hoosier Schoolmaster, Edward Eggleston (1871): 11 kept of 12

- K: Novelists always make lovers walk in the moonlight. But if love is not, as the cynics believe, all moonshine, it can at least make its own light. Moonlight is never so little needed or heeded, never so much of an impertinence, as in a love-scene. ([book=book=the-hoosier-schoolmaster&ch=4&p=1](/read/?book=the-hoosier-schoolmaster&ch=4&p=1))
- K: Love does not go by words, and there are times when conventionality is impossible. There are people who understand one another at once. ([book=book=the-hoosier-schoolmaster&ch=4&p=2](/read/?book=the-hoosier-schoolmaster&ch=4&p=2))
- K: I am not sure but these lovers whom we write down fools are the only wise people after all. Is it not wise to be happy? ([book=book=the-hoosier-schoolmaster&ch=4&p=8](/read/?book=the-hoosier-schoolmaster&ch=4&p=8))
- D: All its old friends is dead and chopped down, and there’s their stumps a-standin’ jes like gravestones. It must be lonesome. Some folks says it don’t feel, but I think it does. Everything seems to think and feel. (book=book=the-hoosier-schoolmaster&ch=8&p=4)
- K: Nothing is worse than a religious experience kept ready to be exposed to the gaze of everybody, whether the time is appropriate or not. ([book=book=the-hoosier-schoolmaster&ch=14&p=11](/read/?book=the-hoosier-schoolmaster&ch=14&p=11))
- K, cut: Blessed is that man in whose life the driving of duty and the drawing of love impel the same way! ([book=book=the-hoosier-schoolmaster&ch=15&p=1](/read/?book=the-hoosier-schoolmaster&ch=15&p=1); from: Blessed is that man in whose life the driving of duty and the drawing of love impel the same way! But why speak of the driving of duty?)
- K, cut: There is a real heaven in bravely lifting the load of one’s own sorrow and work. ([book=book=the-hoosier-schoolmaster&ch=18&p=23](/read/?book=the-hoosier-schoolmaster&ch=18&p=23); from: The man who knows this victory scarcely needs the encouragement of the hope of future happiness. There is a real heaven in bravely lifting the load of one’s own sorrow and work.)
- K: There is no nobler life possible to anyone than to an unmarried woman. ([book=book=the-hoosier-schoolmaster&ch=20&p=1](/read/?book=the-hoosier-schoolmaster&ch=20&p=1))
- K: The man who is never abashed in the presence of womanhood, the man who tells his love without a tremor, is a shallow egotist. ([book=book=the-hoosier-schoolmaster&ch=24&p=1](/read/?book=the-hoosier-schoolmaster&ch=24&p=1))
- K: Justice may be blind, but all the pictures of blind cupids in the world can not make Love blind. ([book=book=the-hoosier-schoolmaster&ch=26&p=12](/read/?book=the-hoosier-schoolmaster&ch=26&p=12))
- K: With the fear of God the love of God is ever consistent; but where the terror of the Lord reigns, there can neither be fear, faith, nor love; nay, nor hope either. ([book=book=the-hoosier-schoolmaster&ch=29&p=7](/read/?book=the-hoosier-schoolmaster&ch=29&p=7))
- K: Nothing can be more demoralizing in the long run than lynch law. And yet lynch law often originates in a burst of generous indignation which is not willing to suffer a bold oppressor to escape by means of corrupt and cowardly courts. It is oftener born of fear. ([book=book=the-hoosier-schoolmaster&ch=31&p=0](/read/?book=the-hoosier-schoolmaster&ch=31&p=0))

## The House by the River, A. P. Herbert (1920): 0 kept of 2

- S: There are women who make a man feel evil at the sight of them. Margery made a man feel good. (book=book=the-house-by-the-river&ch=3&p=2)
- S: At night the curlews flew past the windows with the long and sweet and musical cry which no other bird can utter and no man imitate, nor even interpret—for who can say from the sound of it if it be a cry of melancholy or a song of hope or rejoicing or love? (book=book=the-house-by-the-river&ch=11&p=13)

## The House of Arden, E. Nesbit (1908): 3 kept of 10

- S: It is a beautiful dream, but too often, by the time it comes true—up to a hundred pounds or a thousand—we forget what we used to mean to do with our money, and spend it all in stocks and shares, and eligible building sites, and fat cigars and fur coats. (book=book=the-house-of-arden&ch=0&p=37)
- S: Nothing but books and books and books, bound in yellowy leather. Books from ceiling to floor, shelves of books between the windows and over the mantelpiece—hundreds and thousands of books. (book=book=the-house-of-arden&ch=0&p=191)
- K: Shepherds and country people can tell the hour of night by the feel of the air. So perhaps very sensitive people can tell the century by much the same means. ([book=book=the-house-of-arden&ch=2&p=2](/read/?book=the-house-of-arden&ch=2&p=2))
- K: It is always difficult to remember exactly where one is when one happens to get into a century that is not one’s own. ([book=book=the-house-of-arden&ch=2&p=86](/read/?book=the-house-of-arden&ch=2&p=86))
- S: All alone the livelong day and the death-long night, I have learned to see. (book=book=the-house-of-arden&ch=2&p=114)
- S: The worst of it’ll be the lookout they’ll keep. Lucky for us it’s all our men as has volunteered for duty. And we know our friends. (book=book=the-house-of-arden&ch=3&p=42)
- S: Poor child! Well, such is life, mistress, and we all have tears to weep. (book=book=the-house-of-arden&ch=8&p=100)
- K: All the woods with flowers are gay, / Lords and ladies, come and play! / Lords and ladies, rich and poor, / Come to the wild woods’ open door! ([book=book=the-house-of-arden&ch=12&p=16](/read/?book=the-house-of-arden&ch=12&p=16))
- S: There are always rumours of it, but so far no ‘civilised’ people have found it. (book=book=the-house-of-arden&ch=13&p=93)
- S: There are hardly any laws. We are all free to do as we like, and no one seems to like to do anything that hurts anyone else. Only if, anyone is caught trying to get into the outer world, or to let the outer world in, he is killed—without pain, and not as vengeance but as necessity. (book=book=the-house-of-arden&ch=13&p=106)

## The House of Rimmon, Henry van Dyke Jr. (1908): 0 kept of 3

- S: The man who burns to drain the cup of love— / The priest whose greed of glory never fails— / Both, both have need of me, and he will come. (book=book=the-house-of-rimmon&ch=0&p=10)
- S: Because you know what is good for you; you love your country as you love your pelf. You feel for the common people—as the wolf feels for the sheep. (book=book=the-house-of-rimmon&ch=1&p=23)
- S: Of war. Shall we imperil all our wealth, / Our valuable lives? Nobles are few, / Rich men are rare, and wise men rarer still; / The precious jewels on the tree of life, / Wherein the common people are but brides / And clay and rubble. Let the city go, / But save the cornerstones that float the ship! (book=book=the-house-of-rimmon&ch=1&p=48)

## The House of the Arrow, A. E. W. Mason (1924): 1 kept of 3

- P: All women who are great criminals are also very artful actresses. (book=book=the-house-of-the-arrow&ch=10&p=43)
- S: Nothing, eh? nothing! That’s the only answer in this case. To every question! To every search! (book=book=the-house-of-the-arrow&ch=13&p=73)
- K: It is always of value to know what the other man thinks, and even more what the other man sees. ([book=book=the-house-of-the-arrow&ch=14&p=34](/read/?book=the-house-of-the-arrow&ch=14&p=34))

## The House of the Wolfings, William Morris (1888): 0 kept of 2

- S: Never hadst thou a fear and thine heart is full of hardihood. (book=book=the-house-of-the-wolfings&ch=2&p=19)
- S: All lonely the street there, and void was the way / And nought hindered our feet but the dead men that lay / Under shield in the lanes of the houses heavens-high, / All the ring-bearing swains that abode there to die.’ (book=book=the-house-of-the-wolfings&ch=5&p=17)

## The House on the Cliff, Franklin W. Dixon (1927): 0 kept of 1

- S: Whoever played that trick will be sure to tell everybody. (book=book=the-house-on-the-cliff&ch=8&p=10)

## The House Without a Key, Earl Derr Biggers (1925): 0 kept of 2

- G: (not listed)
- F: Always a happy item on the golden scroll of memory. (book=book=the-house-without-a-key&ch=20&p=140)

## The Jade God, Alan Sullivan (1925): 0 kept of 6

- S: It’s nothing in the world to be nervous about. This sort of thing is going on all the time around all of us. (book=book=the-jade-god&ch=0&p=222)
- S: Just imagine, for instance, that nothing is really lost, but that everything, every act and motion, and even word, is registered in some kind of extraordinarily delicate vibration, so delicate that it is quite imperceptible to the average person. (book=book=the-jade-god&ch=0&p=225)
- S: It’s a bit solemn for a woman to realize that she’ll never waken the biggest thing in the world in the heart of a man, because she lacks the indescribable something that is necessary, and it makes a good many of us queer and cantankerous. (book=book=the-jade-god&ch=5&p=221)
- P: The law does not ask that a man or woman give evidence against each other if they are man and wife. (book=book=the-jade-god&ch=10&p=62)
- S: Perhaps women are apt to be hard on women, but it’s hard to see how Perkins could have roused such a thing. After all, it may be the men who are queer, and not us. (book=book=the-jade-god&ch=11&p=10)
- S: There is absolutely nothing to fear. We’ll prove that very soon, you and I, and there will be no longer a jade god to work mischief. Don’t you realize, darling, those days are all past? (book=book=the-jade-god&ch=11&p=88)

## The Just Men of Cordova, Edgar Wallace (1917): 1 kept of 3

- K: Society is very lenient to its children. There are crimes and sins which it readily, or if not readily, at any rate eventually, forgives and condones, but there are some which are unpardonable, unforgivable. ([book=book=the-just-men-of-cordova&ch=2&p=29](/read/?book=the-just-men-of-cordova&ch=2&p=29))
- S: There is no reason in the world why you and I should not have an understanding. (book=book=the-just-men-of-cordova&ch=3&p=11)
- P: There are some women whose charms are so elusive, whose beauty is so unordinary in character, as to baffle adequate description. (book=book=the-just-men-of-cordova&ch=5&p=48)

## The Lady of the Barge, W. W. Jacobs (1902): 0 kept of 1

- S: A silence unusual and depressing settled upon all three, which lasted until the old couple rose to retire for the night. (book=book=the-lady-of-the-barge&ch=1&p=63)

## The Last Post, Ford Madox Ford (1928): 3 kept of 8

- S: All-round man. Really an all-round man; he could do a great many things. (book=book=the-last-post&ch=0&p=15)
- S: Never you trust a dark woman, and if you marries a dark man ’e will treat you bad. In the English countryside it is like that. (book=book=the-last-post&ch=2&p=1)
- S: Never so much ’s give ’em red flannel capes in the winter. (book=book=the-last-post&ch=2&p=11)
- S: It is perfectly proper—it is a mother’s duty to give an unborn child a name and a father. But afterwards to blast the name of that father is more discreditable than to leave the child nameless. (book=book=the-last-post&ch=3&p=126)
- S: A woman intent on getting a man back ought to have some system, some sort of scheme at the very least. (book=book=the-last-post&ch=3&p=133)
- K: Beauty and truth have a way of appearing to be akin; and it is true that no man knows what another man is doing when he is out of sight. ([book=book=the-last-post&ch=7&p=86](/read/?book=the-last-post&ch=7&p=86))
- K: For it is to be remembered that one of the chief torments of the woman who has been abandoned by a man is the sheer thirst of curiosity for material details as to how that man subsequently lives. ([book=book=the-last-post&ch=7&p=102](/read/?book=the-last-post&ch=7&p=102))
- K: God is probably—and very rightly—on the side of the stuffy domesticities. Otherwise the world could not continue—the children would not be healthy. And certainly God desired the production of large crops of healthy children. ([book=book=the-last-post&ch=8&p=6](/read/?book=the-last-post&ch=8&p=6))

## The Laughing Cavalier, Baroness Orczy (1914): 1 kept of 12

- S: There is always a tide, sir, in a man’s fortunes. (book=book=the-laughing-cavalier&ch=10&p=20)
- S: There are secrets as you know the knowledge of which is ofttimes dangerous. (book=book=the-laughing-cavalier&ch=10&p=54)
- S: There are six men in this city today whose lives are at the mercy of one woman. (book=book=the-laughing-cavalier&ch=10&p=62)
- F: The sounds which make up silence—silence and loneliness, nature’s perfect repose under its downy blanket of snow, the vast embrace of the night stretching out into infinity in monotonous flatnesses far away, to the mysterious mists which lie beyond the horizon. (book=book=the-laughing-cavalier&ch=19&p=10)
- F: The man who I firmly believe would out of pure chivalry and the sheer love of adventure do more toward bringing the jongejuffrouw speedily back to you than all the burgomaster’s levies of guards and punitive expeditions. (book=book=the-laughing-cavalier&ch=22&p=25)
- S: It is not so cold, and the ice is less crisp, its smooth skin is furrowed and wrinkled, soft and woolly beneath the touch of the steel blades; but the snow still lies thickly upon the low-lying ground, and holds in its luminous embrace all the reflections which the capricious moon will lend it. (book=book=the-laughing-cavalier&ch=26&p=6)
- S: Nature herself hath decreed that the molens shall remain solitary and cut off from the busy world, for day after day and night after night throughout the year a mist rises from the mud flats around and envelops the molens as in a shroud. (book=book=the-laughing-cavalier&ch=31&p=3)
- S: There is a good fire there and the woman is preparing some hot supper for the lady. (book=book=the-laughing-cavalier&ch=33&p=6)
- S: All night we sit and wait, and all night we are under the eye of Jan. (book=book=the-laughing-cavalier&ch=36&p=6)
- S: All day we have wondered what has become of him. (book=book=the-laughing-cavalier&ch=36&p=22)
- S: Nothing in the world must place that great aim of ours in jeopardy. (book=book=the-laughing-cavalier&ch=37&p=30)
- K: The world doth at times allow a man to fail in the task of his life, it will forgive that one failure and allow the man to try again. But a second failure is unforgivable, men turn away from the blunderer in contempt. ([book=book=the-laughing-cavalier&ch=41&p=30](/read/?book=the-laughing-cavalier&ch=41&p=30))

## The Law and the Lady, Wilkie Collins (1875): 4 kept of 19

- S: The only honorable explanation of this circumstance, so far as I know, is that my husband is your son by a first marriage. The happiness of my life is at stake. (book=book=the-law-and-the-lady&ch=5&p=7)
- S: Every day of your life you will feel some new distrust, some growing fear of me, and you will be doing me the vilest injustice all the time. (book=book=the-law-and-the-lady&ch=6&p=59)
- K: Women, children, and dogs proverbially know by instinct who the people are who really like them. ([book=book=the-law-and-the-lady&ch=7&p=35](/read/?book=the-law-and-the-lady&ch=7&p=35))
- S: A man in my place would have lost all patience, and would have given up the struggle in disgust. (book=book=the-law-and-the-lady&ch=8&p=8)
- S: Time, which wears away all things, will wear away the first fervor of that love. (book=book=the-law-and-the-lady&ch=11&p=23)
- S: At your age and at mine, have we done with love and done with hope? It is blasphemy to love and hope to say it! (book=book=the-law-and-the-lady&ch=11&p=34)
- F: It is not the one hope and one thought of their lives, as it is with us. We have no alternative, even when we most truly respect and love them, but to make allowance for this difference between the man’s nature and the woman’s. (book=book=the-law-and-the-lady&ch=17&p=34)
- F: To men who know anything of human nature, there is proof enough. (book=book=the-law-and-the-lady&ch=19&p=50)
- S: What is the happy book which has interested you so deeply? (book=book=the-law-and-the-lady&ch=21&p=4)
- S: Why frighten away the loves and the graces that lie hid in your smile. Humor an old fellow who adores the loves and the graces, and who asks nothing better than to sun himself in your smiles. Luncheon is ready. (book=book=the-law-and-the-lady&ch=21&p=6)
- K: There are some people who are never young, and there are other people who are never old. ([book=book=the-law-and-the-lady&ch=21&p=57](/read/?book=the-law-and-the-lady&ch=21&p=57))
- S: Why are men such fools as to deny themselves the same admirable resource—the simple and soothing occupation which keeps the nerves steady and leaves the mind calm and free? As a man, I follow the woman’s wise example. (book=book=the-law-and-the-lady&ch=26&p=87)
- S: All sorts of amusing people were to be there. Ladies of doubtful virtue, you know, and gentlemen on the outlying limits of society, and so on. (book=book=the-law-and-the-lady&ch=30&p=41)
- F: It is easy to understand if we call it guilty horror; it is beyond all understanding if we call it anything else. (book=book=the-law-and-the-lady&ch=32&p=47)
- K, cut: The greatest scoundrel living always has a friend—in a woman or a dog. ([book=book=the-law-and-the-lady&ch=35&p=38](/read/?book=the-law-and-the-lady&ch=35&p=38); from: Who can decide? The greatest scoundrel living always has a friend—in a woman or a dog.)
- S: You are in love with another woman. Is there anything in the medicine that the doctor doesn’t know of? (book=book=the-law-and-the-lady&ch=36&p=28)
- K: Time has got all the credit of being the great consoler of afflicted mortals. ([book=book=the-law-and-the-lady&ch=37&p=6](/read/?book=the-law-and-the-lady&ch=37&p=6))
- S: Women only. Angelica, a noble lady; noble alike in spirit and in birth. Cunegonda, a beautiful devil in woman’s form. (book=book=the-law-and-the-lady&ch=39&p=128)
- S: Life is unendurable to me, now I know that the man whom I love with all my heart and soul secretly shrinks from me whenever I touch him. (book=book=the-law-and-the-lady&ch=46&p=35)

## The Law of the Four Just Men, Edgar Wallace (1921): 0 kept of 3

- P: The most ominous test is the test of memory. People who are on the verge of madness or entering its early stages do not remember what happened a short time before. (book=book=the-law-of-the-four-just-men&ch=2&p=69)
- F: It is the departure from the set rules which govern human society. (book=book=the-law-of-the-four-just-men&ch=3&p=50)
- S: There are usually two young men lodgers who are railwaymen and these do duty until three in the morning on the third of every month. (book=book=the-law-of-the-four-just-men&ch=4&p=136)

## The Layton Court Mystery, Anthony Berkeley (1925): 2 kept of 7

- K: There are many who hold that eight o’clock in the morning is the most perfect time of a summer’s day. The air, they advance, is by that time only pleasantly warmed through, without being burned to a cinder as it is an hour or two later. ([book=book=the-layton-court-mystery&ch=0&p=13](/read/?book=the-layton-court-mystery&ch=0&p=13))
- S: All I have to do is to assemble all the available evidence that I can find, however trivial it may seem. (book=book=the-layton-court-mystery&ch=3&p=58)
- S: All we can do is to look around and try and notice anything at all, however slight, that seems to be just out of the ordinary. Ten to one it won’t mean anything at all; and even if it does, it’s another ten to one that we shan’t be able to see it. (book=book=the-layton-court-mystery&ch=6&p=6)
- S: All that we can say definitely is that, some time between our finding her in the library and lunch time, information must have reached her about what happened to the safe last night. (book=book=the-layton-court-mystery&ch=9&p=35)
- F: There is really no reason whatever why I should not do so. (book=book=the-layton-court-mystery&ch=10&p=19)
- S: All I know is that it must have been after dinner, because the maid always tidies the room at that time. (book=book=the-layton-court-mystery&ch=19&p=14)
- K: There are some things of which it’s better that everyone should remain in ignorance. Don’t go and find out a lot of things that you’d give anything afterwards not to have discovered. ([book=book=the-layton-court-mystery&ch=21&p=85](/read/?book=the-layton-court-mystery&ch=21&p=85))

## The Lazy Detective, George Dilnot (1927): 0 kept of 3

- P: Men and women—particularly women—will betray secretly from many motives. What those motives may be it is seldom worth while to inquire. (book=book=the-lazy-detective&ch=8&p=28)
- S: Time enough to croak him if we’re forced to it. As it is we can afford to wait and see what happens. No good risking our necks until we have to. (book=book=the-lazy-detective&ch=24&p=33)
- P: It is a trait of human nature—particularly criminal human nature—to be more disposed to confidence where there are not too many witnesses. (book=book=the-lazy-detective&ch=27&p=34)

## The Leavenworth Case, Anna Katharine Green (1878): 2 kept of 5

- S: Such a hole as that sends a man out of the world without much notice. The surgeon will convince you it could never have been inflicted by himself. It is a case of deliberate murder. (book=book=the-leavenworth-case&ch=0&p=69)
- F: Time for the murderer to have studied the situation and provided for all contingencies. (book=book=the-leavenworth-case&ch=0&p=73)
- S: There is a child there whose innocent eyes see nothing but innocence in mine. (book=book=the-leavenworth-case&ch=22&p=35)
- K: One should never deliberate upon the causes which have led to the destruction of a rich man without taking into account that most common passion of the human race. ([book=book=the-leavenworth-case&ch=23&p=82](/read/?book=the-leavenworth-case&ch=23&p=82))
- K: What heart, soul, and feeling could a man have who never sported, never smoked, and never laughed? ([book=book=the-leavenworth-case&ch=37&p=5](/read/?book=the-leavenworth-case&ch=37&p=5))

## The Life of Buffalo Bill, William F. Cody (1879): 0 kept of 1

- P: There are always to be found around every frontier post some men who will sell whisky to the Indians at any time and under any circumstances, notwithstanding it is a flagrant violation of both civil and military regulations. (book=book=the-life-of-buffalo-bill&ch=15&p=32)

## The Line of Love, James Branch Cabell (1921): 4 kept of 7

- K: Love is immortal when it is really love and when one is the right sort of person. ([book=book=the-line-of-love&ch=0&p=133](/read/?book=the-line-of-love&ch=0&p=133))
- S: Love, love! O you piece of ice! You gray-stone saint! What do you know of love? (book=book=the-line-of-love&ch=3&p=12)
- K: The stars are beautiful, m’amye, and a man may reasonably admire them; but the stars vanish and are forgotten when the sun appears. ([book=book=the-line-of-love&ch=4&p=35](/read/?book=the-line-of-love&ch=4&p=35))
- S: We have our day. Let us drink deep of love, not waiting until the spring run dry. Catherine, death comes to all, and yonder in the churchyard the poor dead lie together, huggermugger, and a man may not tell an archbishop from a ragpicker. (book=book=the-line-of-love&ch=4&p=56)
- K: Love is a divine insanity, in which the sufferer fancies the world mad. And the world is made up of madmen who condemn and punish one another. ([book=book=the-line-of-love&ch=5&p=73](/read/?book=the-line-of-love&ch=5&p=73))
- S: Men certainly will never cease to love you. Will he—your husband that may be—prove less susceptible, we will say, than I? (book=book=the-line-of-love&ch=6&p=156)
- K: It is not your fault that every now and then is born a man who serves an idea which is to him the most important thing in the world. It is not your fault that this man perforce inhabits a body to which the most important thing in the world is a woman. ([book=book=the-line-of-love&ch=8&p=89](/read/?book=the-line-of-love&ch=8&p=89))

## The Lone Wolf, Louis Joseph Vance (1914): 0 kept of 2

- S: Never that: one makes gifts to one’s friends only. But my interest in yours is depreciating so rapidly that, should you delay much longer, it will be on sale for the sum of two sous. (book=book=the-lone-wolf&ch=7&p=64)
- S: There are just five people in the house aside from ourselves—all servants, asleep in the rear wing. (book=book=the-lone-wolf&ch=15&p=38)

## The Magic City, E. Nesbit (1910): 2 kept of 11

- S: Every night when the bright stars blink / The guards shall turn out, and have a drink / As the clock strikes two. / And every night when no stars are seen / The guards shall drink in their own canteen / When the clock strikes two. (book=book=the-magic-city&ch=1&p=64)
- S: It is not at all easy to do. Philip could not do it at all. (book=book=the-magic-city&ch=2&p=54)
- K, cut: The task that is without difficulties can never really appeal to a hero. ([book=book=the-magic-city&ch=3&p=164](/read/?book=the-magic-city&ch=3&p=164); from: Time alone will show. The task that is without difficulties can never really appeal to a hero.)
- S: It is a very beautiful hall, but we have never been able to use it for public amusement or anything else. (book=book=the-magic-city&ch=4&p=109)
- S: All citizens are bound to assist when called upon. Dinner is at one. Good-morning! (book=book=the-magic-city&ch=4&p=119)
- S: There is no dessert. There has never been any dessert. Will you have a little more angel pudding? (book=book=the-magic-city&ch=5&p=5)
- S: There is nothing to eat in the desert, and nothing to drink. (book=book=the-magic-city&ch=6&p=27)
- S: There’s only one island, and no one is allowed on that except two people who never go there. But the islanders are happy even if they don’t live on an island—always happy, except for the great fear. (book=book=the-magic-city&ch=6&p=43)
- S: It is a three days’ journey. If we started now—see it is already dusk—we should arrive in the middle of the night. We will start early in the morning. (book=book=the-magic-city&ch=6&p=155)
- S: All this is out of a book. Someone must have let it out. I know what book it’s out of too. And if the whole story got out of the book we’re all right. (book=book=the-magic-city&ch=9&p=15)
- K: There is no hope. There is nothing good but sleep. And of that we have never enough. ([book=book=the-magic-city&ch=9&p=102](/read/?book=the-magic-city&ch=9&p=102))

## The Man in the Brown Suit, Agatha Christie (1924): 4 kept of 10

- K: Men will not be nice to you if you are not good-looking, and women will not be nice to you if you are. ([book=book=the-man-in-the-brown-suit&ch=2&p=48](/read/?book=the-man-in-the-brown-suit&ch=2&p=48))
- S: What amusement people can find in these painful proceedings has always been a mystery to me. But there are many fools in the world. (book=book=the-man-in-the-brown-suit&ch=12&p=1)
- K: A man who has shot lions in large quantities has an unfair advantage over other men. ([book=book=the-man-in-the-brown-suit&ch=13&p=12](/read/?book=the-man-in-the-brown-suit&ch=13&p=12))
- K: A man who has permitted himself to be made a thorough fool of is not anxious to broadcast the fact. ([book=book=the-man-in-the-brown-suit&ch=17&p=40](/read/?book=the-man-in-the-brown-suit&ch=17&p=40))
- S: To most people it would have been a treat—but one can have too much of a good thing if one is brought up on it, morning, noon and night. (book=book=the-man-in-the-brown-suit&ch=18&p=56)
- S: No man with a face like that could be really sinister. It must be a colossal joke on the part of Nature. (book=book=the-man-in-the-brown-suit&ch=23&p=28)
- K: All the world’s before you—love, life, everything. Mine’s behind me—scorched, spoiled, with a taste of bitter ashes. ([book=book=the-man-in-the-brown-suit&ch=25&p=111](/read/?book=the-man-in-the-brown-suit&ch=25&p=111))
- S: No one contradicts it, and the rumour spreads until everyone believes it as gospel truth. It provides an excuse for all sorts of doubtful doings. (book=book=the-man-in-the-brown-suit&ch=27&p=10)
- S: There is something about the state of things here that is not at all healthy. To use the well-known phrase that I have so often read, we are all living on the edge of a volcano. (book=book=the-man-in-the-brown-suit&ch=29&p=1)
- S: Men do all sorts of questionable things in order to get rich, but women shouldn’t pretend to be in love when they aren’t for ulterior motives. (book=book=the-man-in-the-brown-suit&ch=36&p=18)

## The Man of Destiny, George Bernard Shaw (1898): 3 kept of 5

- S: Never. Come with me; and I will show you twenty thousand cowards who will risk death every day for the price of a glass of brandy. (book=book=the-man-of-destiny&ch=0&p=209)
- S: Happiness, little woman, is the most tedious thing in the world to me. (book=book=the-man-of-destiny&ch=0&p=270)
- K: There are three sorts of people in the world, the low people, the middle people, and the high people. The low people and the high people are alike in one thing: they have no scruples, no morality. ([book=book=the-man-of-destiny&ch=0&p=503](/read/?book=the-man-of-destiny&ch=0&p=503))
- K: It is the middle people who are dangerous: they have both knowledge and purpose. ([book=book=the-man-of-destiny&ch=0&p=504](/read/?book=the-man-of-destiny&ch=0&p=504))
- K: There is nothing so bad or so good that you will not find Englishmen doing it; but you will never find an Englishman in the wrong. ([book=book=the-man-of-destiny&ch=0&p=510](/read/?book=the-man-of-destiny&ch=0&p=510))

## The Man Who Knew, Edgar Wallace (1918): 1 kept of 6

- P: There are very few forgers in the criminal records who have ever accomplished the feat of imitating a man’s signature from memory. (book=book=the-man-who-knew&ch=6&p=27)
- S: All I know is that people have been beastly about you. (book=book=the-man-who-knew&ch=8&p=13)
- S: All that part of the story is circumstantially sound. What we cannot understand, and what a jury will never understand, is how, in the very short space of time, the murderer could have got into the room and made his escape again. (book=book=the-man-who-knew&ch=10&p=45)
- S: There are well-dressed women who are no more than mannequins. There are fine ladies who cannot be mistaken for anything but fine ladies, whose dresses are a horror and an abomination and whose expressed tastes are execrable. (book=book=the-man-who-knew&ch=12&p=9)
- K: There are some thoughts which flourish in one’s mind like weeds, and which refuse to be uprooted. ([book=book=the-man-who-knew&ch=15&p=55](/read/?book=the-man-who-knew&ch=15&p=55))
- F: It is the influence which every woman has felt and which you one day will feel. (book=book=the-man-who-knew&ch=15&p=70)

## The Man Within, Graham Greene (1929): 1 kept of 6

- S: You other people never seem to understand fear. You expect everyone to be brave like yourself. It’s not a man’s fault whether he’s brave or cowardly. It’s all in the way he’s born. (book=book=the-man-within&ch=3&p=27)
- S: Always imagine that we are out to get you. You don’t know what a man wants. (book=book=the-man-within&ch=3&p=35)
- S: Farne, will there ever be a time when a jury can be trusted to give a verdict according to the evidence in a smuggling case? It makes one tired of justice and long for martial law. (book=book=the-man-within&ch=6&p=78)
- S: Never will I love anyone but you. I swear to that. If a man loves one, he cannot help still lusting after others. (book=book=the-man-within&ch=8&p=3)
- K: For a day we are disgusted and disappointed and disillusioned and feel dirty all over. But we are clean again in a very short time, clean enough to go back and soil ourselves all over again. ([book=book=the-man-within&ch=8&p=77](/read/?book=the-man-within&ch=8&p=77))
- F: It is always so with those who don’t believe in God. (book=book=the-man-within&ch=9&p=143)

## The Maracot Deep, Arthur Conan Doyle (1929): 2 kept of 12

- S: There is air enough in our tubes for the best part of a day. Our trouble is with the waste products. That is what is going to choke us. (book=book=the-maracot-deep&ch=1&p=58)
- S: There is one tube of pure oxygen. I put it in in case of accidents. A little of that from time to time will help to keep us alive. You will observe that we are now more than two miles deep. (book=book=the-maracot-deep&ch=1&p=60)
- S: There is no more to be learned. Our book of knowledge is closed. (book=book=the-maracot-deep&ch=1&p=90)
- S: There are nitrogen and carbon in those masses of sea vegetation, and there are phosphorus and calcium in the bathybic deposit. With skilful management and adequate knowledge, what is there which could not be produced? (book=book=the-maracot-deep&ch=2&p=27)
- K: There is always a basis of fact even if in the course of the years it should become distorted. ([book=book=the-maracot-deep&ch=2&p=78](/read/?book=the-maracot-deep&ch=2&p=78))
- S: There is, as I have said, a constant cold light rising up from the slow phosphorescent decay of the great masses of organic matter. But above, all is black as night. The effect is that of a dim winter day, with a heavy black thundercloud lying low above the earth. (book=book=the-maracot-deep&ch=3&p=14)
- S: It is possible. Or may we hope that one will get through? We leave it on the knees of the gods. If nothing can be done for us, then let those who care for us know that in any case we are safe and happy. (book=book=the-maracot-deep&ch=4&p=79)
- K: Each life is but one chapter in a story which God has designed. You cannot judge its wisdom or its justice until in some supreme day, from some pinnacle of knowledge, you look back and see at last the cause and the effect, acting and reacting, down all the long chronicles of Time. ([book=book=the-maracot-deep&ch=5&p=71](/read/?book=the-maracot-deep&ch=5&p=71))
- S: There is nothing doing so far as you are concerned. We at least have learned what is the wrong way to go to work. All violence is useless. (book=book=the-maracot-deep&ch=6&p=81)
- S: All may yet be well. But come at once, or it may be too late. I will explain everything later—if there is any later for us. (book=book=the-maracot-deep&ch=6&p=91)
- S: You have been a plague-spot infecting all that was beautiful and good. The hearts of men will be lighter when you are gone, and the sun will shine more brightly. (book=book=the-maracot-deep&ch=6&p=103)
- F: It is that on every plane the good of that plane can be stronger than the evil. The angel will still beat the devil. (book=book=the-maracot-deep&ch=6&p=105)

## The Marrow of Tradition, Charles W. Chesnutt (1901): 1 kept of 14

- S: Only the shrill chirp of the cicada and the muffled croaking of the frogs in some distant marsh broke the night silence. The heavy scent of magnolias, overpowering even the strong smell of drugs in the sickroom, suggested death and funeral wreaths, sorrow and tears, the long home, the last sleep. (book=book=the-marrow-of-tradition&ch=0&p=1)
- P: All such operations are more or less dangerous, especially on small children. (book=book=the-marrow-of-tradition&ch=3&p=36)
- S: There are eight or nine million of us, and it will take a great deal of learning of all kinds to leaven that lump. (book=book=the-marrow-of-tradition&ch=4&p=16)
- S: It is a serial story which we are all reading, and which grows in vital interest with each successive installment. It is not only your problem, but ours. Your race must come up or drag ours down. (book=book=the-marrow-of-tradition&ch=4&p=17)
- S: It is the law, and we are powerless to resist it. If we made any trouble, it would merely delay your journey and imperil a life at the other end. (book=book=the-marrow-of-tradition&ch=4&p=47)
- S: It is clear that we must reckon on opposition, both at home and abroad. If we are to hope for success, we must extend the lines of our campaign. (book=book=the-marrow-of-tradition&ch=7&p=9)
- F: It plunged the nation into a bloody war, and it will trouble the American government and the American conscience until a sustained attempt is made to settle it upon principles of justice and equity. (book=book=the-marrow-of-tradition&ch=8&p=56)
- S: There is seemingly not one white man in Wellington who will speak a word for law, order, decency, or humanity. Those who do not participate will stand idly by and see an untried man deliberately and brutally murdered. (book=book=the-marrow-of-tradition&ch=21&p=43)
- K: Patriotism, humanity, or the love of God may lead to sporadic outbursts which sweep away the heaped-up wrongs of centuries; but they languish at times, while the love of self works on ceaselessly, unwearyingly, burrowing always at the very roots of life, and heaping up fresh wrongs for other centuries to sweep away. ([book=book=the-marrow-of-tradition&ch=27&p=15](/read/?book=the-marrow-of-tradition&ch=27&p=15))
- S: Every last one of us has an axe to grind! The major may as well put an edge on his. We’ll never get a better chance to have things our way. (book=book=the-marrow-of-tradition&ch=28&p=30)
- S: Nothing to alarm you, except that there may be a little political demonstration which may render the streets unsafe. You are not to say anything about it where the servants might hear. (book=book=the-marrow-of-tradition&ch=30&p=25)
- P: There was never, on the continent of America, a successful slave revolt, nor one which lasted more than a few hours, or resulted in the loss of more than a few white lives; yet never was the planter quite free from the fear that there might be one. (book=book=the-marrow-of-tradition&ch=31&p=10)
- S: Our time will come—the time when we can command respect for our rights; but it is not yet in sight. Give it up, boys, and wait. Good may come of this, after all. (book=book=the-marrow-of-tradition&ch=31&p=52)
- S: It is a delicate operation, a mistake in which would be as fatal as the disease. I have neither the knowledge nor the experience to attempt it, and your child’s life is too valuable for a student to practice upon. (book=book=the-marrow-of-tradition&ch=35&p=45)

## The Master Mind of Mars, Edgar Rice Burroughs (1928): 0 kept of 3

- S: There is no selfish reason, therefore, why you should leave me and there is every reason why you should remain. (book=book=the-master-mind-of-mars&ch=1&p=13)
- S: There are also the interesting cases where a portion of diseased or injured brain has been replaced by a portion of the brain from another subject; and, for experimental purposes alone, those human brains that have been transplanted to the craniums of beasts, and vice versa, offer tremendous opportunities for observation. (book=book=the-master-mind-of-mars&ch=2&p=11)
- S: All we seek now is a place to hide until night has fallen, for we may not escape by day. (book=book=the-master-mind-of-mars&ch=10&p=49)

## The Mayor of Casterbridge, Thomas Hardy (1886): 0 kept of 4

- D: For seafaring natures be very good shelter for shorn lambs, and the man do seem to have plenty of money, which is what she’s not been used to lately, by all showings. (book=book=the-mayor-of-casterbridge&ch=0&p=107)
- S: Nothing at all, nothing at all. It may not prove necessary to ye to use it often, and I don’t value it at all. (book=book=the-mayor-of-casterbridge&ch=6&p=50)
- S: Never mind—you must start genteel if our plan is to be carried out. (book=book=the-mayor-of-casterbridge&ch=10&p=36)
- S: It is the passion of love. To think that a woman should love one man so well, and hate another so unmercifully. (book=book=the-mayor-of-casterbridge&ch=35&p=46)

## The Melody of Death, Edgar Wallace (1915): 1 kept of 4

- F: Every one of them with a separate and distinct individuality, everyone with a hope or a fear hugged tight in his bosom, everyone with the capacity for love, or hate, or sorrow. (book=book=the-melody-of-death&ch=1&p=14)
- K: There is no man or woman in the world who does not think that the chance in a million may be his or hers; there is no human creature so diffident that it does not imagine in its favour is created exception to evident and universal rules. ([book=book=the-melody-of-death&ch=7&p=65](/read/?book=the-melody-of-death&ch=7&p=65))
- S: I made the suggestion in all good faith; I think it is a good one. After all, there is no reason why this absurd quarrel should go on. (book=book=the-melody-of-death&ch=7&p=103)
- S: There is not a chance of putting in a good word for anybody. Old Tomlins, who acted for him last, said that the greater difficulty in making a will for the old beggar is to finish one before the old man has thought out another. (book=book=the-melody-of-death&ch=12&p=19)

## The Mercy of Allah, Hilaire Belloc (1922): 0 kept of 1

- F: For by these we learn that there is an element of speculation in all business; that we are surrounded by the competition of rivals whom we should never despise; that our friends ever lie in wait to outwit us. (book=book=the-mercy-of-allah&ch=4&p=11)

## The Middle of Things, J. S. Fletcher (1922): 0 kept of 3

- S: The world’s full of ’em! How many murders go undetected—how many burglaries are never traced—how many forgeries are done and never found out? (book=book=the-middle-of-things&ch=0&p=30)
- S: Never mind that—you won’t starve again. Come—tell us all about this—tell everything. (book=book=the-middle-of-things&ch=4&p=24)
- S: I do know some strange things, which will all come out in good time. If we bring the murder home to the right man, Hyde of course will be cleared. (book=book=the-middle-of-things&ch=15&p=43)

## The Middle Temple Murder, J. S. Fletcher (1919): 1 kept of 5

- S: All lies, young man, the boy isn’t dead—any more than I am. (book=book=the-middle-temple-murder&ch=23&p=58)
- S: The secret might—might!—lead to something big. This wretched old woman would probably drink herself to death within a year or two. (book=book=the-middle-temple-murder&ch=24&p=22)
- S: Never mind—wait until we see if that coffin contains a dead body or lead and sawdust. (book=book=the-middle-temple-murder&ch=30&p=19)
- K: All you’ve got to do is to tell the truth—and prove that it is the truth. ([book=book=the-middle-temple-murder&ch=30&p=35](/read/?book=the-middle-temple-murder&ch=30&p=35))
- S: All these things are safely locked up—they’ve never been tracked. (book=book=the-middle-temple-murder&ch=35&p=9)

## The Mind of Mr. J. G. Reeder, Edgar Wallace (1925): 1 kept of 3

- S: Every effort to restore the unfortunate man to life proved unavailing. (book=book=the-mind-of-mr-j-g-reeder&ch=0&p=12)
- K: Love is a very beautiful experience—I have frequently read about it. ([book=book=the-mind-of-mr-j-g-reeder&ch=0&p=152](/read/?book=the-mind-of-mr-j-g-reeder&ch=0&p=152))
- S: It is rather difficult for the sharpest law-eyes to keep tag of seven million people, at least one million of whom never keep still and are generally unattached to any particular domicile. It is equally difficult to place an odd twenty thousand or so who have domiciles but no human association. (book=book=the-mind-of-mr-j-g-reeder&ch=7&p=1)

## The Monster, Edgar Saltus (1912): 4 kept of 8

- K: There is not an accident in our lives, not a sorrow, a misfortune, a catastrophe, a happiness that is not due to our own conduct in this existence or in a previous one. In accordance with the nature of our deeds there are thrown about us the tentacles of pain or the arms of joy. ([book=book=the-monster&ch=2&p=21](/read/?book=the-monster&ch=2&p=21))
- K: A man with some sense of humour and no sense of honour may go far. ([book=book=the-monster&ch=2&p=82](/read/?book=the-monster&ch=2&p=82))
- S: All day long it is nothing but Ernestine that dress! Ernestine, that robe! (book=book=the-monster&ch=6&p=4)
- K: For when has reason governed the world? It is only by the heartstrings that men can be led and women alone can lead them. ([book=book=the-monster&ch=8&p=27](/read/?book=the-monster&ch=8&p=27))
- P: A man never does that unless he loves a woman to distraction. (book=book=the-monster&ch=12&p=48)
- S: There is every reason why you should. Every reason. Particularly as to greet you there will be the disdainful eyes, the lifted skirts, the averted heads, every one of the very slight and very fiendish tortures that are visited on the woman who has gone and done it. (book=book=the-monster&ch=12&p=53)
- K: The world is very well bred. It never sees anything that was not intended for it. But on the open scandal of scandalous conduct instantly it turns its well bred back. It will turn it on you. ([book=book=the-monster&ch=12&p=57](/read/?book=the-monster&ch=12&p=57))
- S: Never in the world! A woman should never let herself go—except in an aeroplane. (book=book=the-monster&ch=12&p=66)

## The Moon Pool, A. Merritt (1919): 1 kept of 3

- S: If ever man needed it, I do. Goodwin—can you imagine yourself in another world, alien, unfamiliar, a world of terror, whose unknown joy is its greatest terror of all; you all alone there, a stranger! (book=book=the-moon-pool&ch=0&p=25)
- S: Now its nucleus grew plainer, stronger—human in a fashion, and all inhuman; neither man nor woman; neither god nor devil; subtly partaking of all. (book=book=the-moon-pool&ch=18&p=16)
- K: The world is not as we think it is—therefore everything we think impossible is possible in it. ([book=book=the-moon-pool&ch=27&p=5](/read/?book=the-moon-pool&ch=27&p=5))

## The Mucker, Edgar Rice Burroughs (1921): 0 kept of 2

- P: No one in the world speaks any language faultlessly, but there are certain more or less obvious irregularities of grammar and pronunciation that are particularly distasteful to people of refinement, and which are easy to guard against if one be careful. (book=book=the-mucker&ch=13&p=60)
- D: Whoever comes on ’em first’ll have to do some shootin’ and the rest of us can close in an’ help. We can go in pairs—then if one’s killed the other can ride out an’ lead the way back to where it happened. (book=book=the-mucker&ch=32&p=49)

## The Murder at the Vicarage, Agatha Christie (1930): 2 kept of 6

- S: Always seems in a kind of dream, and yet underneath I believe she’s really rather practical. I believe all that vague stuff is a pose. Lettice knows jolly well what she’s doing. (book=book=the-murder-at-the-vicarage&ch=3&p=31)
- K: There is nothing so inhuman as the mask of the good servant. ([book=book=the-murder-at-the-vicarage&ch=15&p=98](/read/?book=the-murder-at-the-vicarage&ch=15&p=98))
- S: Life is never what it should be. But think of the drama—the fitness—churchwarden murdered in the vicar’s study by the vicar. (book=book=the-murder-at-the-vicarage&ch=20&p=32)
- K: A man who goes about systematically rubbing people up the wrong way cannot hope to be popular. ([book=book=the-murder-at-the-vicarage&ch=21&p=51](/read/?book=the-murder-at-the-vicarage&ch=21&p=51))
- F: Always some good reason nowadays for every dirty action that’s done. (book=book=the-murder-at-the-vicarage&ch=28&p=46)
- S: There are always some things that Lettice will never see. (book=book=the-murder-at-the-vicarage&ch=31&p=8)

## The Murders in Praed Street, John Rhode (1928): 2 kept of 2

- K: It is the proud boast of our modern educationalists that the process of forcing knowledge down unwilling throats, known as compulsory education, has resulted in the triumph of science over superstition. ([book=book=the-murders-in-praed-street&ch=1&p=0](/read/?book=the-murders-in-praed-street&ch=1&p=0))
- K, cut: There is only one true court of justice, the court of our own hearts. ([book=book=the-murders-in-praed-street&ch=14&p=69](/read/?book=the-murders-in-praed-street&ch=14&p=69); from: Hide nothing, for if it is discovered that you have concealed anything, it will tell all the more heavily against your father. There is only one true court of justice, the court of our own hearts.)

## The Mysteries of Udolpho, Ann Radcliffe (1794): 5 kept of 12

- K: All excess is vicious; even that sorrow, which is amiable in its origin, becomes a selfish and unjust passion, if indulged at the expense of our duties—by our duties I mean what we owe to ourselves, as well as to others. ([book=book=the-mysteries-of-udolpho&ch=1&p=7](/read/?book=the-mysteries-of-udolpho&ch=1&p=7))
- K: In death there is nothing new, or surprising, since we all know, that we are born to die; and nothing terrible to those, who can confide in an all-powerful God. ([book=book=the-mysteries-of-udolpho&ch=6&p=24](/read/?book=the-mysteries-of-udolpho&ch=6&p=24))
- K: Always remember how much more valuable is the strength of fortitude, than the grace of sensibility. Do not, however, confound fortitude with apathy; apathy cannot know the virtue. ([book=book=the-mysteries-of-udolpho&ch=6&p=51](/read/?book=the-mysteries-of-udolpho&ch=6&p=51))
- S: Never, never more shall we view it together—never—never more, perhaps, shall we look upon each other! (book=book=the-mysteries-of-udolpho&ch=12&p=87)
- S: Why should we confide the happiness of our whole lives to the will of people, who have no right to interrupt, and, except in giving you to me, have no power to promote it? (book=book=the-mysteries-of-udolpho&ch=12&p=103)
- S: It is only an old one revived, lady; we always use it in time of war. (book=book=the-mysteries-of-udolpho&ch=32&p=31)
- S: It is cold work, pacing the ramparts so many hours of the night, if one has no good liquor to warm one’s heart. (book=book=the-mysteries-of-udolpho&ch=32&p=53)
- S: Your heart has received a severe shock; you believe you can never entirely recover it, and you will encourage this belief, till the habit of indulging sorrow will subdue the strength of your mind, and discolour your future views with melancholy and regret. (book=book=the-mysteries-of-udolpho&ch=44&p=54)
- K: We are taught to hope, that prayer and penitence will work our salvation. There is hope for all who repent! ([book=book=the-mysteries-of-udolpho&ch=46&p=25](/read/?book=the-mysteries-of-udolpho&ch=46&p=25))
- K: How strange it is, that a fool or a knave, with riches, should be treated with more respect by the world, than a good man, or a wise man in poverty! ([book=book=the-mysteries-of-udolpho&ch=47&p=53](/read/?book=the-mysteries-of-udolpho&ch=47&p=53))
- S: You are young, and have it yet in your power to secure ‘the peace that passeth all understanding’—the peace of conscience. (book=book=the-mysteries-of-udolpho&ch=53&p=7)
- F: Preserve it in your youth, that it may comfort you in age; for vain, alas! and imperfect are the good deeds of our latter years, if those of our early life have been evil! (book=book=the-mysteries-of-udolpho&ch=53&p=7)

## The Mystery of 31, New Inn, R. Austin Freeman (1912): 3 kept of 9

- K: Pride and reserve between people who are going to be husband and wife, is an absurdity. ([book=book=the-mystery-of-31-new-inn&ch=1&p=15](/read/?book=the-mystery-of-31-new-inn&ch=1&p=15))
- P: The opium habit alters a man’s character profoundly; and, somehow, apart from the mere furnishing, a room reflects in some subtle way, but very distinctly, the personality of its occupant, especially when that occupant lives a solitary life. (book=book=the-mystery-of-31-new-inn&ch=6&p=71)
- S: Of course neither of us may be able to make anything of the case—it doesn’t look very hopeful at present—but whatever happens, we can compare notes after the event and you will be the richer by so much experience of actual investigation. (book=book=the-mystery-of-31-new-inn&ch=6&p=114)
- S: There are several objects. First, since a good photograph is practically as good as the original, when we have the photographs we practically have the cheques for reference. (book=book=the-mystery-of-31-new-inn&ch=10&p=39)
- S: A man who makes two wills may make three or more; but I may say that I see no present reason for assuming the existence of another will. (book=book=the-mystery-of-31-new-inn&ch=10&p=85)
- S: There are no intermediate forms. Some of the signatures are in the ‘old style’ and some in the ‘new,’ but there are none that are half and half. (book=book=the-mystery-of-31-new-inn&ch=11&p=19)
- K: The man who will swear unconditionally to identity from memory only is a man whose evidence should be discredited. ([book=book=the-mystery-of-31-new-inn&ch=11&p=63](/read/?book=the-mystery-of-31-new-inn&ch=11&p=63))
- K: It is a perfectly sound method, for one knows that if a hypothesis be true, it will lead one, sooner or later, to a crucial fact by which its truth can be demonstrated. ([book=book=the-mystery-of-31-new-inn&ch=15&p=50](/read/?book=the-mystery-of-31-new-inn&ch=15&p=50))
- S: Death must have occurred in a few minutes, and a merciful death too. (book=book=the-mystery-of-31-new-inn&ch=15&p=169)

## The Mystery of Cabin Island, Franklin W. Dixon (1929): 0 kept of 1

- S: Every time we go there we have to hang around and freeze until you are ready to come back. (book=book=the-mystery-of-cabin-island&ch=19&p=28)

## The Mystery of Edwin Drood, Charles Dickens (1870): 2 kept of 10

- N: The world is all before him where to choose. A life of stirring work and interest, a life of change and excitement, a life of domestic ease and love! (book=book=the-mystery-of-edwin-drood&ch=7&p=50)
- S: Whatever prejudiced and unauthorised constructions your blind and envious wrath may put upon his character, it is a frank, good-natured character. (book=book=the-mystery-of-edwin-drood&ch=9&p=85)
- S: We are very ancient, and we ought to make a good book. We are not so richly endowed in possessions as in age; but perhaps you will put that in your book, among other things, and call attention to our wrongs. (book=book=the-mystery-of-edwin-drood&ch=11&p=8)
- S: There is little enough in the high tide of the day, but there is next to none at night. (book=book=the-mystery-of-edwin-drood&ch=11&p=69)
- S: On the last night before a recess, it was always expressly made a point of honour that nobody should go to sleep, and that Ghosts should be encouraged by all possible means. (book=book=the-mystery-of-edwin-drood&ch=12&p=5)
- K: All through the night, the wind blows, and abates not. But early in the morning, when there is barely enough light in the east to dim the stars, it begins to lull. From that time, with occasional wild charges, like a wounded monster dying, it drops and sinks; and at full daylight it is dead. ([book=book=the-mystery-of-edwin-drood&ch=13&p=148](/read/?book=the-mystery-of-edwin-drood&ch=13&p=148))
- K: My love for you is above all other love, and my truth to you is above all other truth. ([book=book=the-mystery-of-edwin-drood&ch=18&p=65](/read/?book=the-mystery-of-edwin-drood&ch=18&p=65))
- S: There is my past and my present wasted life. There is the desolation of my heart and my soul. There is my peace; there is my despair. (book=book=the-mystery-of-edwin-drood&ch=18&p=73)
- S: Never take it your own way. It ain’t good for trade, and it ain’t good for you. (book=book=the-mystery-of-edwin-drood&ch=22&p=39)
- S: A brilliant morning shines on the old city. Its antiquities and ruins are surpassingly beautiful, with the lusty ivy gleaming in the sun, and the rich trees waving in the balmy air. (book=book=the-mystery-of-edwin-drood&ch=22&p=203)

## The Mystery of the Barranca, Herman Whitaker (1913): 0 kept of 2

- S: Will the death of the murderer bring the murdered to life? But hang him in good season and you will have no murder. And this is a good tree, low, with strong, wide branches ordained for the purpose. (book=book=the-mystery-of-the-barranca&ch=6&p=25)
- S: The old hangings which excluded the damp night, the old rugs on the mahogany floor, and old furniture lent each other countenance, melted into a rich design. (book=book=the-mystery-of-the-barranca&ch=12&p=39)

## The Mystery of the Blue Train, Agatha Christie (1928): 3 kept of 15

- S: A man, one would say, who could never play a conspicuous part, or rise to prominence in any sphere. And yet, in leaping to such a conclusion, an onlooker would have been wrong. (book=book=the-mystery-of-the-blue-train&ch=0&p=1)
- S: There are several things I might do, but there’s only one that will be any real good. (book=book=the-mystery-of-the-blue-train&ch=3&p=20)
- S: You, at any rate, love one person better than yourself. Ruth never has and never will. (book=book=the-mystery-of-the-blue-train&ch=4&p=73)
- K: It is the sort of thing that is always happening. Cheeseparing old women are always dying in villages and leaving fortunes of millions to their humble companions. ([book=book=the-mystery-of-the-blue-train&ch=7&p=12](/read/?book=the-mystery-of-the-blue-train&ch=7&p=12))
- S: Always up to some silly dodge or other. They’ve never tackled people on the station before, though. (book=book=the-mystery-of-the-blue-train&ch=10&p=18)
- S: Whatever it was, death had stepped in and made all decisions meaningless. Strange that it should have been so, and that a brutal crime should have been the ending of that fateful journey. (book=book=the-mystery-of-the-blue-train&ch=11&p=55)
- G: (not listed)
- K: A good man may be ruined by his love for a bad woman—but the other way holds good also. A bad man may equally be ruined by his love for a good woman. ([book=book=the-mystery-of-the-blue-train&ch=25&p=32](/read/?book=the-mystery-of-the-blue-train&ch=25&p=32))
- P: There are men who have a strange fascination for women. (book=book=the-mystery-of-the-blue-train&ch=25&p=37)
- S: Every day and in every way a gambler? You are about right. Don’t you find something stimulating in it? To risk all on one throw—there is nothing like it. (book=book=the-mystery-of-the-blue-train&ch=25&p=49)
- S: Men are foolish, are they not, Mademoiselle? To eat, to drink, to breathe the good air, it is a very pleasant thing, Mademoiselle. One is foolish to leave all that simply because one has no money—or because the heart aches. (book=book=the-mystery-of-the-blue-train&ch=27&p=85)
- S: You tell your lies and you think nobody knows. But there are two people who know. Yes—two people. (book=book=the-mystery-of-the-blue-train&ch=28&p=98)
- S: There is nothing to me in a title. Vicar’s wife or no vicar’s wife, that woman is a cat. (book=book=the-mystery-of-the-blue-train&ch=29&p=13)
- K: A man when he is making up to anybody can be cordial and gallant and full of little attentions and altogether charming. But when a man is really in love he can’t help looking like a sheep. ([book=book=the-mystery-of-the-blue-train&ch=29&p=71](/read/?book=the-mystery-of-the-blue-train&ch=29&p=71))
- S: There are very few people who would bury themselves down there to look after a cantankerous old woman who has no earthly claim on her. (book=book=the-mystery-of-the-blue-train&ch=32&p=29)

## The Necromancers, Robert Hugh Benson (1909): 1 kept of 5

- K: What is that link between soul and body? You do not know! Nor does the wisest scientist in the world. ([book=book=the-necromancers&ch=6&p=66](/read/?book=the-necromancers&ch=6&p=66))
- P: All girls who are in love regard the beloved as a spotless, reproachless hero. (book=book=the-necromancers&ch=9&p=2)
- F: Every single act therefore has a new significance. There is no venture about it any more; there is, indeed, very little opportunity for heroism. (book=book=the-necromancers&ch=19&p=31)
- S: There is a silence always here as of college life, and the place is frequented by the same curious selections from the human race as haunt university courts. Here are to be seen cooks, aged and dignified men, errand boys, and rather shabby old women. (book=book=the-necromancers&ch=20&p=0)
- S: All was as still as a spring night can be. Unseen and unheard the life of the earth streamed upwards in twig and blade and leaf, pushing on to the miracle of the prophet Jonas, to be revealed in wealth of color and scent and sound a fortnight later. (book=book=the-necromancers&ch=41&p=9)

## The Nigger of the Narcissus, Joseph Conrad (1897): 1 kept of 6

- F: Is there a spot on earth where such a man is unknown, an ominous survival testifying to the eternal fitness of lies and impudence? (book=book=the-nigger-of-the-narcissus&ch=0&p=36)
- S: The man who is the last out and the first in when all hands are called. The man who can’t do most things and won’t do the rest. (book=book=the-nigger-of-the-narcissus&ch=0&p=38)
- K: The sea and the earth are unfaithful to their children: a truth, a faith, a generation of men goes—and is forgotten, and it does not matter! ([book=book=the-nigger-of-the-narcissus&ch=0&p=114](/read/?book=the-nigger-of-the-narcissus&ch=0&p=114))
- S: It is a bad symptom. It may end in God knows what trouble. (book=book=the-nigger-of-the-narcissus&ch=1&p=57)
- S: Donkin chafed at the peace—at the ship—at the sea that stretching away on all sides merged into the illimitable silence of all creation. (book=book=the-nigger-of-the-narcissus&ch=4&p=40)
- S: All that day we mooned at our work, with suspicious looks and a disabused air. (book=book=the-nigger-of-the-narcissus&ch=4&p=82)

## The Octopus, Frank Norris (1901): 6 kept of 19

- S: Never was husband more devoted, more respectful, more chivalrous. But love? (book=book=the-octopus&ch=0&p=125)
- S: Never had he seen a girl more radiantly beautiful, never a beauty so strange, so troublous, so out of all accepted standards. (book=book=the-octopus&ch=0&p=214)
- S: All about, the feeling of absolute peace and quiet and security and untroubled happiness and content seemed descending from the stars like a benediction. (book=book=the-octopus&ch=0&p=287)
- S: Whatever happens, let me always be able to be proud of you, as I always have been. (book=book=the-octopus&ch=4&p=182)
- S: All the lower nature of the man, ignorant of women, racked at one and the same time with enmity and desire, roused itself like a hideous and abominable beast. (book=book=the-octopus&ch=5&p=150)
- K: The earth, long empty, teemed with green life. Once more the pendulum of the seasons swung in its mighty arc, from death back to life. Life out of death, eternity rising from out dissolution. ([book=book=the-octopus&ch=8&p=136](/read/?book=the-octopus&ch=8&p=136))
- S: An old man, or some old woman, nervous, hard of hearing, always gathered up the reins and started off, only to be hustled and ordered back into the line by the nearest marshal. This manoeuvre never failed to produce its effect of hilarity upon those near at hand. (book=book=the-octopus&ch=11&p=46)
- F: In time, starting from this point it would reach out more and more till it should take in all men and all women, and the intolerant selfish man, while retaining all of his native strength, should become tolerant and generous, kind and forgiving. (book=book=the-octopus&ch=11&p=89)
- S: All wildness, all fear of man, seemed to have entirely disappeared. (book=book=the-octopus&ch=11&p=120)
- S: There is always hope. This is a terrible day’s work. God forgive us all. (book=book=the-octopus&ch=12&p=51)
- S: All the world is wrong. You are the only one of us all who is right. (book=book=the-octopus&ch=12&p=137)
- S: It is the cry of the nations, the great voice of the centuries; everywhere it is raised. The voice of God is the voice of the People. (book=book=the-octopus&ch=12&p=216)
- K: Nature was, then, a gigantic engine, a vast cyclopean power, huge, terrible, a leviathan with a heart of steel, knowing no compunction, no forgiveness, no tolerance; crushing out the human atom standing in its way, with nirvanic calm, the agony of destruction sending never a jar, never the faintest tremour through all that prodigious mechanism of wheels and cogs. ([book=book=the-octopus&ch=13&p=121](/read/?book=the-octopus&ch=13&p=121))
- K: Death is at the end of that devious, winding maze of paths, crossed and re-crossed and crossed again. There is but one goal to the via dolorosa; there is no escape from the central chamber of that labyrinth. ([book=book=the-octopus&ch=13&p=257](/read/?book=the-octopus&ch=13&p=257))
- S: There is no reason why I should live any longer. My son is in prison for life, everything is over for me, and I am tired, worn out. (book=book=the-octopus&ch=14&p=171)
- K: Life never departs. Life simply is. For certain seasons, it is hidden in the dark, but is that death, extinction, annihilation? ([book=book=the-octopus&ch=14&p=194](/read/?book=the-octopus&ch=14&p=194))
- K: Death is only real for all the detritus of the world, for all the sorrow, for all the injustice, for all the grief. ([book=book=the-octopus&ch=14&p=194](/read/?book=the-octopus&ch=14&p=194))
- K: Never judge of the whole round of life by the mere segment you can see. The whole is, in the end, perfect. ([book=book=the-octopus&ch=14&p=200](/read/?book=the-octopus&ch=14&p=200))
- S: Annixter dies, but in a far distant corner of the world a thousand lives are saved. The larger view always and through all shams, all wickednesses, discovers the Truth that will, in the end, prevail, and all things, surely, inevitably, resistlessly work together for good. (book=book=the-octopus&ch=15&p=33)

## The Old English Baron, Clara Reeve (1778): 0 kept of 2

- S: All is discovered, and you will not tell us any more than we know already; but we desire to have it confirmed by your confession. (book=book=the-old-english-baron&ch=0&p=1000)
- S: Nothing, then, hinders you to do justice and make restitution; it is for the ease of your conscience; and you have no other way of making atonement for all the mischief you have done. (book=book=the-old-english-baron&ch=0&p=1002)

## The Old Man in the Corner, Baroness Orczy (1908): 0 kept of 2

- S: There are no positive proofs against the actual murderer, for he was one of those clever blackguards who think of everything, foresee every eventuality, who know human nature well, and can foretell exactly what evidence will be brought against them, and act accordingly. (book=book=the-old-man-in-the-corner&ch=10&p=45)
- S: No one can give the faintest description of the mysterious man who alone could have committed that clever deed, and the police are playing a game of blind man’s buff. (book=book=the-old-man-in-the-corner&ch=33&p=11)

## The Old Wives’ Tale, Arnold Bennett (1908): 2 kept of 7

- S: There is no reason why everybody in the house should hear. (book=book=the-old-wives-tale&ch=2&p=253)
- P: It must not be supposed that stout women of a certain age never seek to seduce the eye and trouble the meditations of man by other than moral charms. (book=book=the-old-wives-tale&ch=2&p=293)
- K: There is nothing like secrecy in marriage for discouraging the generous impulses of one’s friends. ([book=book=the-old-wives-tale&ch=7&p=96](/read/?book=the-old-wives-tale&ch=7&p=96))
- P: Never be late either in going to school or in coming home. (book=book=the-old-wives-tale&ch=10&p=50)
- K: Nothing will sharpen the memory, evoke the past, raise the dead, rejuvenate the ageing, and cause both sighs and smiles, like a collection of photographs gathered together during long years of life. ([book=book=the-old-wives-tale&ch=23&p=133](/read/?book=the-old-wives-tale&ch=23&p=133))
- S: Dirt can always be cleaned, after all. I think you ought to go about more. It would do you good—all the good in the world. And there is no reason why you shouldn’t go about. (book=book=the-old-wives-tale&ch=24&p=409)
- S: Sophia showed life but not reason. Lily could feel the poor old lady’s heart. (book=book=the-old-wives-tale&ch=25&p=250)

## The Outlaw of Torn, Edgar Rice Burroughs (1927): 0 kept of 3

- S: Never mind the quarrel, that’s history, and you can read all about it at your leisure. (book=book=the-outlaw-of-torn&ch=0&p=4)
- S: Life is no longer safe in England with the King spending his time and money with foreign favorites and buying alien soldiery to fight against his own barons, instead of insuring the peace and protection which is the right of every Englishman at home. (book=book=the-outlaw-of-torn&ch=6&p=102)
- S: Never was such bravery or such swordsmanship in all the world before; never such a man. (book=book=the-outlaw-of-torn&ch=12&p=47)

## The Painted Veil, W. Somerset Maugham (1925): 4 kept of 9

- P: Women always are unfair and they generally manage to put a man in the wrong. (book=book=the-painted-veil&ch=25&p=45)
- S: It is a great pleasure to me to make the acquaintance of the wife of our good and brave doctor. (book=book=the-painted-veil&ch=40&p=1)
- K: Beauty is also a gift of God, one of the most rare and precious, and we should be thankful if we are happy enough to possess it and thankful, if we are not, that others possess it for our pleasure. ([book=book=the-painted-veil&ch=51&p=14](/read/?book=the-painted-veil&ch=51&p=14))
- K: Life is so strange. I feel like someone who’s lived all his life by a duck-pond and suddenly is shown the sea. ([book=book=the-painted-veil&ch=53&p=38](/read/?book=the-painted-veil&ch=53&p=38))
- P: It is a great good fortune to consecrate that heart to the love of Jesus Christ. (book=book=the-painted-veil&ch=59&p=25)
- K: There is only one way to win hearts and that is to make oneself like unto those of whom one would be loved. ([book=book=the-painted-veil&ch=59&p=29](/read/?book=the-painted-veil&ch=59&p=29))
- S: Supposing there is no life everlasting? Think what it means if death is really the end of all things. They’ve given up all for nothing. (book=book=the-painted-veil&ch=65&p=13)
- F: Of all these the richest in beauty is the beautiful life. That is the perfect work of art. (book=book=the-painted-veil&ch=65&p=15)
- K: Failure is the foundation of success and success is the lurking-place of failure; but who can tell when the turning point will come? He who strives after tenderness can become even as a little child. ([book=book=the-painted-veil&ch=65&p=23](/read/?book=the-painted-veil&ch=65&p=23))

## The Paradise Mystery, J. S. Fletcher (1920): 0 kept of 3

- P: A man who considers any word of a woman’s as being final is a fool. (book=book=the-paradise-mystery&ch=1&p=19)
- P: There are lots of reasons why a woman shouldn’t know her own mind at the first time of asking. (book=book=the-paradise-mystery&ch=1&p=21)
- S: You must have seen much of the world, Mr. Gilwaters—men of your profession know the world, and human nature, too. Call to mind all the mysterious circumstances, the veiled hints, of that trial. (book=book=the-paradise-mystery&ch=8&p=62)

## The Pearl, Anonymous (1360): 0 kept of 2

- L: It is a flawless, perfect sphere, / Polished and pure, and bright and brave; / As on my heart it doth appear, / It is common to all who to virtue clave. (book=book=the-pearl&ch=12&p=3)
- L: The planets are in poorest plight; / The sun itself is far too dim. / Beside the stream trees tall and trim / Bear living fruits that none doth prune; / Twelve times a year bends low each limb, / Renewed with fruitage every moon. (book=book=the-pearl&ch=17&p=7)

## The Perennial Bachelor, Anne Parrish (1925): 2 kept of 4

- K: Spring is not gentle or sentimental, for all its pretty pink and white cloak of blossoming boughs. The wet, new green in the woods, intense in the sunlight, is as fierce as a sword-thrust, flowers in the grass are as awful as stars in the sky. ([book=book=the-perennial-bachelor&ch=21&p=1](/read/?book=the-perennial-bachelor&ch=21&p=1))
- S: Never to marry, never to have children and grandchildren—how awful! No one to love. (book=book=the-perennial-bachelor&ch=28&p=37)
- S: The pain became the center of everything, gathered all creation into itself. Streets, houses, forests, seas, the sun and sky, concentrated in that one spot of torture. (book=book=the-perennial-bachelor&ch=29&p=12)
- K: Winter must come, and death. But the seed lives, and rises again from the dark earth, from the grave. The only way to life is through the door of death. ([book=book=the-perennial-bachelor&ch=29&p=45](/read/?book=the-perennial-bachelor&ch=29&p=45))

## The Perpetual Curate, Margaret Oliphant (1864): 1 kept of 7

- K: A man does not decide easily when everything he prizes on earth is at stake. ([book=book=the-perpetual-curate&ch=18&p=1](/read/?book=the-perpetual-curate&ch=18&p=1))
- S: Somehow it would appear as though our poor neighbours loved most the ministrations of youth, which is superior to all ranks in the matter of possibility and expectation, and inferior to all ranks in the matter of experience; and so holds a kind of balance and poise of nature between the small and the great. (book=book=the-perpetual-curate&ch=27&p=29)
- S: In such a state of mind one bethinks one’s self of one’s relations—those friends not always congenial, but whom one looks to instinctively, when one is young, in the crisis of life. (book=book=the-perpetual-curate&ch=28&p=8)
- S: The result is painful in many respects; but law is law, and such accidents cannot be entirely avoided. With the exception of a few trifling personal matters, and the furniture, and a little money at the bank, there is nothing but freehold property, and of course the son takes that. (book=book=the-perpetual-curate&ch=33&p=28)
- S: What is the use of pretending to be fond of me if I am always to be wrong, and never to have my—my own way in anything? (book=book=the-perpetual-curate&ch=36&p=56)
- S: The only thing you can do to make up for all the misery you have caused to your friends, is to tell the truth about everything. (book=book=the-perpetual-curate&ch=38&p=41)
- S: All that there is to explain can be done very simply. Thank you, I will not sit down. Up to this time we may be allowed to imagine ourselves in our own—in our father’s house. (book=book=the-perpetual-curate&ch=42&p=24)

## The Phoenix and the Carpet, E. Nesbit (1904): 1 kept of 5

- S: Never mind. You’ll have your pocket-money before the Fifth. Anyway, we’ll have the jack-in-the-box last, and get the most out of it we can. (book=book=the-phoenix-and-the-carpet&ch=0&p=24)
- S: It is a very baby game, and, of course, the rhymes are only meant for very, very small people—not for people who are old enough to read books, so I won’t tell you any more of them. (book=book=the-phoenix-and-the-carpet&ch=1&p=35)
- K: There is nothing like light when you are afraid of burglars—or of anything else, for that matter. ([book=book=the-phoenix-and-the-carpet&ch=6&p=37](/read/?book=the-phoenix-and-the-carpet&ch=6&p=37))
- S: Everyone listened in breathless silence. We all know that cats eat rats—it is one of the first things we read in our little brown reading books; but all those cats eating all those rats—it wouldn’t bear thinking of. (book=book=the-phoenix-and-the-carpet&ch=6&p=138)
- S: And she’d never, never believe it, the truth. People never do, somehow, if it’s at all interesting. (book=book=the-phoenix-and-the-carpet&ch=9&p=5)

## The Pit-Prop Syndicate, Freeman Wills Crofts (1922): 0 kept of 1

- S: There are two brandy-carrying lorries. Every night one of these lies at the distillery and the other at the clearing; one is being loaded and the other unloaded; and every day the two change places. (book=book=the-pit-prop-syndicate&ch=17&p=107)

## The Plastic Age, Percy Marks (1924): 3 kept of 7

- S: There is enough good in man to make that philosophy practical. Why, there is more kindness and goodness around than we know about. We see the evil, and we know we have lusts and—and things, but we do good, too. (book=book=the-plastic-age&ch=14&p=41)
- S: Sanford has made a place for itself in the sun, but it will never find a bigger place so long as its sons do nothing but chant its praises and condemn anyone as disloyal who happens to mention its very numerous faults. (book=book=the-plastic-age&ch=16&p=33)
- K: All men are sentimental about college, and in that sentimentality there is continuous pleasure. ([book=book=the-plastic-age&ch=24&p=6](/read/?book=the-plastic-age&ch=24&p=6))
- K: Every intelligent man with ideals eventually becomes a cynic. It is inevitable. ([book=book=the-plastic-age&ch=24&p=14](/read/?book=the-plastic-age&ch=24&p=14))
- S: Athletics are certainly far more important to us than anything else, and the captain of the football team is always the biggest man in college. (book=book=the-plastic-age&ch=24&p=20)
- K: As we grow older, we forget the hours of storm and stress, the classroom humiliations, the terror of examinations, the awful periods of doubt of God and man—we forget everything but athletic victories, long discussions with friends, campus sings, fraternity life, moonlight on the campus, and everything that is romantic. ([book=book=the-plastic-age&ch=24&p=25](/read/?book=the-plastic-age&ch=24&p=25))
- P: There are no nostrums or cure-alls that the colleges can give for all the ills and sicknesses of life. (book=book=the-plastic-age&ch=24&p=30)

## The Poisoned Chocolates Case, Anthony Berkeley (1929): 0 kept of 3

- S: Nobody wants to be helpful; everybody seems anxious to put a spoke in our wheel. (book=book=the-poisoned-chocolates-case&ch=3&p=78)
- P: It is a hackneyed observation but I must insist on it once more: good women have the most astonishing powers of self-deception. (book=book=the-poisoned-chocolates-case&ch=15&p=29)
- S: Nothing short of murder will stop the damned woman’s tongue. (book=book=the-poisoned-chocolates-case&ch=15&p=36)

## The Ponson Case, Freeman Wills Crofts (1921): 0 kept of 1

- S: There is no reason to suppose the four men in the café are dishonest. (book=book=the-ponson-case&ch=12&p=82)

## The Pothunters, P. G. Wodehouse (1902): 1 kept of 3

- K: It is a very cheering thing at any time to have one’s arms and legs kneaded like bread, and it is especially pleasant if one is at all nervous. ([book=book=the-pothunters&ch=0&p=47](/read/?book=the-pothunters&ch=0&p=47))
- S: Probably the man knocked the pane out with one blow, then removed all the glass so as to make it look like the work of an old hand. Very good idea, but amateurish. (book=book=the-pothunters&ch=9&p=32)
- S: Never does to form hasty conclusions. Boy might have done it for many reasons. (book=book=the-pothunters&ch=9&p=43)

## The Princess and Curdie, George MacDonald (1883): 4 kept of 6

- K: For the heart of the earth is a great wallowing mass, not of blood, as in the hearts of men and animals, but of glowing hot melted metals and stones. And as our hearts keep us alive, so that great lump of heat keeps the earth alive: it is a huge power of buried sunlight—that is what it is. ([book=book=the-princess-and-curdie&ch=0&p=2](/read/?book=the-princess-and-curdie&ch=0&p=2))
- K: Remember, then, that whoever does not mean good is always in danger of harm. ([book=book=the-princess-and-curdie&ch=2&p=40](/read/?book=the-princess-and-curdie&ch=2&p=40))
- K: It is a good thing to eat your breakfast, but you don’t fancy it’s very good of you to do it. The thing is good—not you. ([book=book=the-princess-and-curdie&ch=2&p=42](/read/?book=the-princess-and-curdie&ch=2&p=42))
- K: There is only one way I care for. Do better, and grow better, and be better. And never kill anything without a good reason for it. ([book=book=the-princess-and-curdie&ch=2&p=57](/read/?book=the-princess-and-curdie&ch=2&p=57))
- S: It is a way the night has sometimes, and there is a reason for it. (book=book=the-princess-and-curdie&ch=3&p=4)
- S: All denied, but nobody believed one of them: where there is no truth there can be no faith. (book=book=the-princess-and-curdie&ch=21&p=27)

## The Prisoner in the Opal, A. E. W. Mason (1928): 0 kept of 3

- S: To be sure. What else can we do when we have no judgment even to suspend? And some questions must be borne in the mind. (book=book=the-prisoner-in-the-opal&ch=8&p=27)
- S: Life is real, life is earnest, and the grave is certainly somebody’s goal. Yes, I am of a pleasant humour. For we are nearer to the truth. (book=book=the-prisoner-in-the-opal&ch=10&p=1)
- S: It is not so magnificent as this, but one eats well, and when there is much work to be done it is wise to eat well before we begin it. (book=book=the-prisoner-in-the-opal&ch=16&p=95)

## The Quest of the Silver Fleece, W. E. B. Du Bois (1911): 0 kept of 9

- S: All that dark earth heaved in mighty travail with the bursting bolls of the cotton while black attendant earth spirits swarmed above, sweating and crooning to its birth pains. (book=book=the-quest-of-the-silver-fleece&ch=5&p=2)
- S: All at once the swamp changed and chilled to a dull grayness; tall, dull trees started down upon the murky waters; and long pendent streamings of moss-like tears dripped from tree to earth. (book=book=the-quest-of-the-silver-fleece&ch=6&p=126)
- S: All night there was coming and going in the cabin; the talk and laughter grew loud and boisterous, and the red fire glared in the night. (book=book=the-quest-of-the-silver-fleece&ch=8&p=70)
- S: Herein lay, as yet half hidden, dimly sensed and all unspoken, the power of a mighty all-compelling love for one human soul, and, through it, for all the souls of men. (book=book=the-quest-of-the-silver-fleece&ch=10&p=50)
- S: Bear and stand straight; be brave. After all, Zora, no man is quite worth a woman’s soul; no love is worth a whole life. (book=book=the-quest-of-the-silver-fleece&ch=16&p=7)
- S: All the week its doors were filled with the coming and going of men and women and children: many men, more women, and greater and greater throngs of children. (book=book=the-quest-of-the-silver-fleece&ch=34&p=21)
- S: Would not comradeship on the basis of the new friendship which she insisted on, be the death of love and thoughts of love? (book=book=the-quest-of-the-silver-fleece&ch=34&p=91)
- S: All of us. Each man is going to promise us so many days’ work a year, and we’re going to ask others to help—the women and girls and school children—they will all help. (book=book=the-quest-of-the-silver-fleece&ch=35&p=21)
- F: Women with bundles and children, men with guns, tottering old folks, wide-eyed boys and girls. (book=book=the-quest-of-the-silver-fleece&ch=36&p=23)

## The Rasp, Philip MacDonald (1924): 3 kept of 6

- S: Nothing against him, and last man in world for crime of this type. Might possibly poison, but has neither courage nor strength enough to have murdered deceased. Seems nervous. (book=book=the-rasp&ch=6&p=149)
- K: Knowledge is always useful; learning isn’t—until you’ve got plenty. ([book=book=the-rasp&ch=26&p=46](/read/?book=the-rasp&ch=26&p=46))
- S: Nothing that we can be made to do? A woman and a sick man! (book=book=the-rasp&ch=26&p=74)
- K: There is a peculiar and subtle and quite indefinable pleasure that comes to a man when the woman he loves first writes to him. Soever curt, soever banal the letter, there is no matter. ([book=book=the-rasp&ch=35&p=27](/read/?book=the-rasp&ch=35&p=27))
- S: It is a trick most boys have, but it is unusual to find it persisting in a man of middle-age. (book=book=the-rasp&ch=37&p=246)
- K: There is always something sinister in a knocking upon a window. With a jump one exchanges the dull safety of ordinary life for the uncomfortable excitement of the sensational novel. ([book=book=the-rasp&ch=38&p=21](/read/?book=the-rasp&ch=38&p=21))

## The Rector and The Doctor’s Family, Margaret Oliphant (1861): 2 kept of 9

- S: It is a considerable town, it is true, nowadays, but then there are no alien activities to disturb the place—no manufactures, and not much trade. And there is a very respectable amount of very good society at Carlingford. (book=book=the-rector-and-the-doctors-family&ch=0&p=0)
- S: It may be higher motives, to be sure, and all that. He’s gone off in a huff about something; never mind, luncheon comes up all the same. Now, let’s address ourselves to the business of life. (book=book=the-rector-and-the-doctors-family&ch=0&p=37)
- K: It is only idle people who have time to think of falling in love and such nonsense. When one is very busy it never comes into one’s head. ([book=book=the-rector-and-the-doctors-family&ch=8&p=9](/read/?book=the-rector-and-the-doctors-family&ch=8&p=9))
- S: For half a minute only the doctor lingered on the borders of that fairyland where time and duty are not, but only one ineffable moment always passing, never past. (book=book=the-rector-and-the-doctors-family&ch=10&p=32)
- S: All at once a strange cry rang into the still, chill air—such a cry as startles all who can hear it. (book=book=the-rector-and-the-doctors-family&ch=12&p=46)
- K: Love, patience, charity, after all, are but human qualities, when they have to be held against daily disgusts, irritations, and miseries. ([book=book=the-rector-and-the-doctors-family&ch=15&p=44](/read/?book=the-rector-and-the-doctors-family&ch=15&p=44))
- S: Nobody in the world has anything to do with it but me. (book=book=the-rector-and-the-doctors-family&ch=16&p=36)
- S: Nothing could have come amiss to the doctor in that dawn of happiness. (book=book=the-rector-and-the-doctors-family&ch=19&p=71)
- S: If not only love and happiness, but the old doctor’s practice and savings, could but have been brought to heap up the measure of the young doctor’s good-fortune! What a pity that one cannot have everything! (book=book=the-rector-and-the-doctors-family&ch=21&p=9)

## The Red House Mystery, A. A. Milne (1922): 1 kept of 3

- K: There was never a missing man yet but a dozen people come forward who swear to have seen him at a dozen different places at the same time. ([book=book=the-red-house-mystery&ch=9&p=12](/read/?book=the-red-house-mystery&ch=9&p=12))
- S: There are always servants going into dining-rooms. We shouldn’t have much of a chance of exploring properly in there. (book=book=the-red-house-mystery&ch=10&p=20)
- S: There are not many people who do, but those who do are usually very keen. (book=book=the-red-house-mystery&ch=10&p=40)

## The Rescue, Joseph Conrad (1921): 4 kept of 16

- S: In such acts performed simply, from conviction, what may be called the romantic side of the man’s nature came out; that responsive sensitiveness to the shadowy appeals made by life and death, which is the groundwork of a chivalrous character. (book=book=the-rescue&ch=6&p=36)
- S: Death comes to all—and to the believers the end of trouble. But you white men who are too strong for us, you also die. You die. (book=book=the-rescue&ch=11&p=14)
- K: A man who looks so picturesque is capable of anything. ([book=book=the-rescue&ch=14&p=43](/read/?book=the-rescue&ch=14&p=43))
- S: There is nothing to begin upon. How does such a man live? (book=book=the-rescue&ch=16&p=36)
- S: Never mind that. He is your husband. Fear in those you care for is hard to bear for any man. (book=book=the-rescue&ch=17&p=94)
- S: There’s fourteen of us altogether—eight at home yet. No fear of the old country ever getting undermanned—let die who must. (book=book=the-rescue&ch=20&p=168)
- S: It is the belief in victory that gives courage. And what would poor calashes do, sons of peasants and fishermen, freshly caught—without knowledge? (book=book=the-rescue&ch=21&p=35)
- S: We can do nothing—that’s one thing certain. The owner may be lying clubbed to death this very minute for all we know. (book=book=the-rescue&ch=23&p=12)
- P: A man is more mistrustful of himself, but women are born much more reckless. (book=book=the-rescue&ch=29&p=110)
- S: Nothing is changed, only the friendship is a little older and love has grown because of the shared dangers and long companionship. (book=book=the-rescue&ch=35&p=6)
- S: All the possibilities were wrapped up in doubt, uncertain, like all things pertaining to the life of men. (book=book=the-rescue&ch=35&p=19)
- S: Every time she tried instinctively to stiffen herself against its might, it reacted, affirming its fierce will, its uplifting power. (book=book=the-rescue&ch=36&p=37)
- K: It is a very binding agreement with which sincerity and good faith and honour have nothing to do. ([book=book=the-rescue&ch=37&p=28](/read/?book=the-rescue&ch=37&p=28))
- K: All colour seemed to have gone out of the world. The oncoming shadow rose as subtle as a perfume from the black coast lying athwart the eastern semicircle; and such was the silence within the horizon that one might have fancied oneself come to the end of time. ([book=book=the-rescue&ch=38&p=16](/read/?book=the-rescue&ch=38&p=16))
- K: There is room for a whole world of suffering on a sandbank, for all the bitterness and resentment a human soul may be made to feel. ([book=book=the-rescue&ch=41&p=41](/read/?book=the-rescue&ch=41&p=41))
- S: What has hate or love to do with you and me? Hate. Love. (book=book=the-rescue&ch=41&p=92)

## The Rise of Silas Lapham, William Dean Howells (1885): 2 kept of 16

- D: I keep the old house up in good shape, and we spend a month or so there every summer. M’ wife kind of likes it, and the girls. Pretty place; sightly all round it. (book=book=the-rise-of-silas-lapham&ch=0&p=35)
- K: A man can’t make a greater mistake with a reporter than to hold back anything out of modesty. It may be the very thing we want to know. What we want is the whole truth; and more; we’ve got so much modesty of our own that we can temper almost any statement. ([book=book=the-rise-of-silas-lapham&ch=0&p=65](/read/?book=the-rise-of-silas-lapham&ch=0&p=65))
- S: All summer through, in weather that sends the sturdiest female flying to the seashore, you find the clubs filled with young men, who don’t seem to mind the heat in the least. (book=book=the-rise-of-silas-lapham&ch=4&p=10)
- S: There are the regulation rocks by the sea; and the big hotels on the beach about a mile off, flaring away with electric lights and roman-candles at night. (book=book=the-rise-of-silas-lapham&ch=7&p=66)
- S: A man and woman issued from the intersecting street, and at the moment of coming into sight the man, who looked like a sailor, caught the woman by the arm, as if to detain her. A brief struggle ensued, the woman trying to free herself, and the man half coaxing, half scolding. (book=book=the-rise-of-silas-lapham&ch=7&p=152)
- S: No one can help feeling that they are all people of good sense and—right ideas. (book=book=the-rise-of-silas-lapham&ch=10&p=18)
- K: There are people who give dinners, and who are not cognoscible. But people who have never yet given a dinner, how is society to assimilate them? ([book=book=the-rise-of-silas-lapham&ch=10&p=25](/read/?book=the-rise-of-silas-lapham&ch=10&p=25))
- S: It has a wooden portico, with slender fluted columns, which have always been painted white, and which, with the delicate mouldings of the cornice, form the sole and sufficient decoration of the street front; nothing could be simpler, and nothing could be better. (book=book=the-rise-of-silas-lapham&ch=13&p=1)
- S: What is this trouble, that you can’t tell it? It can’t be anything about yourself. If it is anything about anyone else, it wouldn’t make the least difference in the world, no matter what it was. (book=book=the-rise-of-silas-lapham&ch=15&p=90)
- S: I’ve read of cases where a girl gives up the man that loves her so as to make some other girl happy that the man doesn’t love. That might be done. (book=book=the-rise-of-silas-lapham&ch=16&p=77)
- S: Life has got to go on. It does when there’s a death in the house, and this is only a little worse. (book=book=the-rise-of-silas-lapham&ch=16&p=83)
- S: We don’t either of us want anything but the children’s good. What’s it all of it for, if it ain’t for that? That’s what we’ve both slaved for all our lives. (book=book=the-rise-of-silas-lapham&ch=17&p=37)
- S: All about it is, I don’t want you should say anything, or look anything. (book=book=the-rise-of-silas-lapham&ch=18&p=49)
- S: There is no blame anywhere, and the mortification and pain is something that must be lived down. That’s all. (book=book=the-rise-of-silas-lapham&ch=19&p=104)
- S: Depend upon it, the right sister will be reconciled; the wrong one will be consoled; and all will go merry as a marriage bell—a second marriage bell. (book=book=the-rise-of-silas-lapham&ch=19&p=119)
- S: All you have to do is to name your price, and we will do our best to meet it. (book=book=the-rise-of-silas-lapham&ch=24&p=71)

## The Road to Oz, L. Frank Baum (1909): 2 kept of 3

- S: All I want is to have people love me; and as long as I own the Love Magnet, everyone I meet is sure to love me dearly. (book=book=the-road-to-oz&ch=0&p=84)
- K: Books are only for those who know nothing, and so are obliged to learn things from other people. ([book=book=the-road-to-oz&ch=6&p=11](/read/?book=the-road-to-oz&ch=6&p=11))
- K: The only way to do a thing / Is do it when you can, / And do it cheerfully, and sing / And work and think and plan. / The only real unhappy one / Is he who dares to shirk; / The only really happy one / Is he who cares to work. ([book=book=the-road-to-oz&ch=10&p=52](/read/?book=the-road-to-oz&ch=10&p=52))

## The Roman Hat Mystery, Ellery Queen (1929): 1 kept of 6

- S: All I can see right now are a dead man and a lot of perspiring people making noise. (book=book=the-roman-hat-mystery&ch=2&p=8)
- S: Every case of loss of stub should be noted beside the name of the loser; and in cases—it is a bare possibility—where a person holds a stub which does not agree with the seat-number of the chair in which he’s sitting, a notation is also to be made. (book=book=the-roman-hat-mystery&ch=3&p=8)
- S: A man who has been a doorman for as many years as you have might forget something about the first act. But people do not often come into a theatre during the second act. (book=book=the-roman-hat-mystery&ch=3&p=123)
- S: All we have managed to derive from this evening’s entertainment is a plethora of suspicions and a poverty of facts. (book=book=the-roman-hat-mystery&ch=7&p=29)
- K: It is the peculiar gift of the truly great detective that he can apply to the inexorable rules of logic three catalyzers: an abnormal observation of events, a knowledge of the human mind and an insight into the human heart. ([book=book=the-roman-hat-mystery&ch=15&p=0](/read/?book=the-roman-hat-mystery&ch=15&p=0))
- S: Spent every evening at home. No suspicious mail, no suspicious calls. No evil habits. Leads sober, modest life. (book=book=the-roman-hat-mystery&ch=20&p=45)

## The Room in the Dragon Volant, J. Sheridan Le Fanu (1872): 4 kept of 8

- K: A man who has been posting all day long, and changing the air he breathes every half hour, who is well pleased with himself, and has nothing on earth to trouble him, and who sits alone by a fire in a comfortable chair after having eaten a hearty supper, may be pardoned if he takes an accidental nap. ([book=book=the-room-in-the-dragon-volant&ch=5&p=0](/read/?book=the-room-in-the-dragon-volant&ch=5&p=0))
- S: I have suffered extreme and protracted bodily pain, at different periods of my life, but anything like that misery, thank God, I never endured before or since. I earnestly hope it may not resemble any type of death, to which we are liable. (book=book=the-room-in-the-dragon-volant&ch=7&p=0)
- S: It is not worth turning back, however, because we should learn nothing. Those people always manage so adroitly. (book=book=the-room-in-the-dragon-volant&ch=7&p=25)
- K: Love, if not a religion, as the oracle had just pronounced it, is, at least, a superstition. How it exalts the imagination! How it enervates the reason! How credulous it makes us! ([book=book=the-room-in-the-dragon-volant&ch=12&p=58](/read/?book=the-room-in-the-dragon-volant&ch=12&p=58))
- K: The world is not so ungrateful as you suppose; or if it be, there are, nevertheless, a few hearts that redeem it. ([book=book=the-room-in-the-dragon-volant&ch=13&p=47](/read/?book=the-room-in-the-dragon-volant&ch=13&p=47))
- F: The rose-coloured light, couleur de rose, emblem of sanguine hope, and the dawn of a happy day. (book=book=the-room-in-the-dragon-volant&ch=21&p=9)
- K: No one who has not tried it knows the terror of the approach of death, when the mind is clear, the instincts of life unimpaired, and no excitement to disturb the appreciation of that entirely new horror. ([book=book=the-room-in-the-dragon-volant&ch=24&p=25](/read/?book=the-room-in-the-dragon-volant&ch=24&p=25))
- S: It is not fair to the people who have but moderate fees for night-work, to keep them hour after hour beyond the time. (book=book=the-room-in-the-dragon-volant&ch=25&p=40)

## The Roots of the Mountains, William Morris (1889): 0 kept of 6

- S: There is some lie abroad, that windeth about us as the gossamers in the lanes of an autumn morning. (book=book=the-roots-of-the-mountains&ch=25&p=28)
- S: For no man desireth certain and present death; and that is all that such a band may win at our hands in battle today; and all who come in peace are welcome to us. (book=book=the-roots-of-the-mountains&ch=31&p=27)
- S: Thou art such an one as might make the old man young, and the boy grow into manhood suddenly; and thy voice is as sweet as the voice of the songbirds singing in the dawn of early summer soundeth to him who hath been sick unto death, but who hath escaped it and is mending. (book=book=the-roots-of-the-mountains&ch=32&p=17)
- S: Yea surely, even so may all men do who can be called my friends—and thou art much my friend. (book=book=the-roots-of-the-mountains&ch=39&p=36)
- S: All increase throve / In the Dale of our love; / There the ox and the steed / Fed down the mead; / The grapes hung high / ’Twixt earth and sky, / And the apples fell / Round the orchard well. (book=book=the-roots-of-the-mountains&ch=47&p=12)
- S: Fell many a man / ’Neath the edges wan, / In the heat of the play / That fashioned the day. / Praise all ye then / The death of men, / And the gift of the aid / Of the unafraid! / O strong are the living men mighty to save, / And good is their giving, and gifts that we have! (book=book=the-roots-of-the-mountains&ch=47&p=15)

## The Rough Riders, Theodore Roosevelt (1899): 1 kept of 1

- K: Always when men have been lying down under cover for some time, and are required to advance, there is a little hesitation, each looking to see whether the others are going forward. ([book=book=the-rough-riders&ch=3&p=51](/read/?book=the-rough-riders&ch=3&p=51))

## The Rover, Joseph Conrad (1923): 1 kept of 5

- S: All sorts, men and women, barbers and noblemen, sailors and tradesmen; almost every kind of royalist one could think of; and his opinion was that a royalist never changed. (book=book=the-rover&ch=4&p=23)
- K: A man who is in such a frame of mind that a leaping goat makes him start cannot be happy. ([book=book=the-rover&ch=5&p=82](/read/?book=the-rover&ch=5&p=82))
- S: All I know is that you seem to have given up your share of the prize money. (book=book=the-rover&ch=7&p=42)
- S: All the children of the ci-devants and all the children of traitors should have been killed together with their fathers and mothers. Contempt for civic virtues and love of tyranny were inborn in them all. (book=book=the-rover&ch=10&p=34)
- S: Nothing you two can do will make any difference now. (book=book=the-rover&ch=10&p=115)

## The Sea Hawk, Rafael Sabatini (1915): 0 kept of 6

- S: A man’s mother is more sacred than his father. So we may cry quits on that score. Can we not cry quits on all else? (book=book=the-sea-hawk&ch=0&p=63)
- S: There is more than all your lies will ever serve to cloak. (book=book=the-sea-hawk&ch=4&p=30)
- S: Never fear for my loyalty. My life belongs to you, and worthless thing though it may be, ye may do with it as ye please. (book=book=the-sea-hawk&ch=13&p=70)
- S: Not a doubt but that lies will flow from you more readily than truth. But we shall have truth, too, in the end, never doubt it. (book=book=the-sea-hawk&ch=18&p=141)
- S: I lay to your charge the wasted years of my life, all the evil that has followed out of it, all that I have suffered, all that I have lost, all that I am become. (book=book=the-sea-hawk&ch=19&p=13)
- S: Thou wert never a man to fear anything, which is why I have loved thee as a son. (book=book=the-sea-hawk&ch=22&p=21)

## The Sea Mystery, Freeman Wills Crofts (1928): 1 kept of 4

- S: Always. The crate is specially made for the purpose. Unfortunately, it is an odd size and cannot be used for any of the other products. (book=book=the-sea-mystery&ch=5&p=28)
- K: It is wonderful what an effect a good night’s sleep and a bright morning will have on the mind of a healthy man. ([book=book=the-sea-mystery&ch=7&p=0](/read/?book=the-sea-mystery&ch=7&p=0))
- S: It is a matter of observation. Some small physical defect, a crooked finger, the scar of an old cut, or mole on the neck—there are scores of indications to the observant man. (book=book=the-sea-mystery&ch=8&p=66)
- S: There are day charabanc trips that let you see all these places and you don’t have the nuisance of packing and going to a fresh hotel every day. (book=book=the-sea-mystery&ch=16&p=144)

## The Second Mrs. Tanqueray, Arthur W. Pinero (1893): 1 kept of 2

- K: Love is not a feeling that is under one’s control. ([book=book=the-second-mrs-tanqueray&ch=1&p=113](/read/?book=the-second-mrs-tanqueray&ch=1&p=113))
- S: Do it, and hope that she’ll some day meet a good, honest fellow who’ll make her life complete, happy, secure. (book=book=the-second-mrs-tanqueray&ch=1&p=175)

## The Secret House, Edgar Wallace (1919): 0 kept of 2

- N: There is an axiom in the English language to which I subscribe most thoroughly, and it is that ‘all is fair in love and war.’ (book=book=the-secret-house&ch=9&p=25)
- S: There is sufficient to afford light all over the house, but not enough to give power. (book=book=the-secret-house&ch=20&p=35)

## The Secret of Chimneys, Agatha Christie (1925): 2 kept of 4

- S: Nothing—nothing—I only wondered, that’s all. Curious names these people have. (book=book=the-secret-of-chimneys&ch=2&p=32)
- S: All men propose when they’re bored and can’t think of anything to say. Remember my age and my widowed state, and go and make love to a pure young girl. (book=book=the-secret-of-chimneys&ch=20&p=120)
- K: Bad habit, lunch. A banana and a water biscuit is all any sane and healthy man should need in the middle of the day. ([book=book=the-secret-of-chimneys&ch=21&p=162](/read/?book=the-secret-of-chimneys&ch=21&p=162))
- K: No one will ever know. That is, a lot of people will know, but it won’t get about. ([book=book=the-secret-of-chimneys&ch=29&p=5](/read/?book=the-secret-of-chimneys&ch=29&p=5))

## The Secret of Father Brown, G. K. Chesterton (1927): 1 kept of 7

- K: All the best people seem to get over garden walls nowadays. ([book=book=the-secret-of-father-brown&ch=1&p=52](/read/?book=the-secret-of-father-brown&ch=1&p=52))
- S: There is some woman who is always visiting him; somebody that none of us knows. (book=book=the-secret-of-father-brown&ch=4&p=56)
- S: Shall we ever get to the bottom of this bottomless human heart, where such abominable imaginations can abide? God save us all from pride; but I cannot yet make any picture in my mind of hate and vengeance like that. (book=book=the-secret-of-father-brown&ch=5&p=138)
- S: One is rich and the other poor; and you guess at blackmail. You are quite right, at least to that extent. Where you are quite wrong is in guessing which is which. You assume that the poor man was blackmailing the rich man. (book=book=the-secret-of-father-brown&ch=5&p=145)
- S: Every scratch on the surface of his soul festered. And that is the meaning of that old story about throwing the man into the pigsty. (book=book=the-secret-of-father-brown&ch=5&p=156)
- S: There are explanations that are natural and not at all nonsensical; and yet the results are very amazing. Are you coming in to be operated on? (book=book=the-secret-of-father-brown&ch=7&p=32)
- S: Men like that always have their eye on jewels; they never could rise, with the higher humbugs, to despising jewels. Those criminals with small minds are always quite conventional. (book=book=the-secret-of-father-brown&ch=9&p=21)

## The Shore Road Mystery, Franklin W. Dixon (1928): 0 kept of 1

- S: All we need is a little capital, and we have that. Then if we have nerve enough to go through with the rest of it, we may be lucky enough to trap the thieves. (book=book=the-shore-road-mystery&ch=11&p=11)

## The Skylark of Space, E. E. Smith (1928): 0 kept of 10

- S: The world has never before seen anything like it, and you two men will rank as two of the greatest discoverers. (book=book=the-skylark-of-space&ch=3&p=85)
- S: The man who tried to do the research work is undoubtedly gone—but who is back of him? (book=book=the-skylark-of-space&ch=3&p=118)
- S: Let’s see—Scott hasn’t brains enough to do anything. Smith doesn’t know anything about anything except amines. Penfield is a pure scientist, who wouldn’t even quote an authority without asking permission. (book=book=the-skylark-of-space&ch=3&p=123)
- S: Every detail for the last two weeks, every move and every thought if possible. (book=book=the-skylark-of-space&ch=3&p=130)
- S: We will do both those things. But we should make the power-plant big enough to avert any possible contingency—say four hundred pounds—and we should have everything in duplicate, from power-plant to push-buttons. (book=book=the-skylark-of-space&ch=6&p=17)
- S: It is the greatest discovery the world has ever known, and if both Seaton and I, the only two men in the world who know how to handle it, drop out, it will be lost for perhaps hundreds of years. (book=book=the-skylark-of-space&ch=8&p=179)
- S: The only question is whether we will live through it—and that is not really a question, since certain death is the only alternative. (book=book=the-skylark-of-space&ch=9&p=99)
- S: All of our watches must be broken. We will have to repair them as soon as we get time. (book=book=the-skylark-of-space&ch=10&p=33)
- S: Peggy has known me only a short time, but nothing else in the world is as certain as our love. (book=book=the-skylark-of-space&ch=14&p=142)
- S: The old bus wouldn’t have, but this one can stand anything. We can go anywhere that thing can, that’s a cinch. If we have enough power on, we probably won’t even feel a jolt when we strike ground. (book=book=the-skylark-of-space&ch=16&p=79)

## The Small Bachelor, P. G. Wodehouse (1927): 2 kept of 8

- S: Never mind about your name. It’s your face I like. Say, listen, do you want to make a pile of money? (book=book=the-small-bachelor&ch=21&p=48)
- P: There are, as everybody knows, many ways of measuring time: and right through the ages learned men have argued heatedly in favour of their different systems. (book=book=the-small-bachelor&ch=25&p=0)
- N: Love rules the court, the camp, the grove, and men below and saints above; for love is heaven and heaven is love. (book=book=the-small-bachelor&ch=25&p=106)
- P: There is no other thing in the world that matters except love. (book=book=the-small-bachelor&ch=25&p=115)
- P: Love is the only thing worth while in the world. (book=book=the-small-bachelor&ch=28&p=24)
- K: There is no one who becomes so primitive, when gripped by love, as the man who all his life has dwelt in the cool empyrean of the intellect. ([book=book=the-small-bachelor&ch=28&p=100](/read/?book=the-small-bachelor&ch=28&p=100))
- S: There is. I wish to know who the young woman is who is in the apartment. (book=book=the-small-bachelor&ch=33&p=52)
- K: Everything in this world, every little experience which we undergo or even merely read about, is intended, philosophers tell us, to teach us something, to help to equip us for the battle of life. ([book=book=the-small-bachelor&ch=35&p=14](/read/?book=the-small-bachelor&ch=35&p=14))

## The Son of Tarzan, Edgar Rice Burroughs (1917): 1 kept of 2

- K: In the heart and soul of every son of woman lies the germ of manhood and honor. ([book=book=the-son-of-tarzan&ch=21&p=41](/read/?book=the-son-of-tarzan&ch=21&p=41))
- S: The world was all love and happiness and joy once more—the world that had been shrouded in the gloom of her great sorrow for so many years. (book=book=the-son-of-tarzan&ch=26&p=37)

## The Song of the Lark, Willa Cather (1915): 9 kept of 24

- S: To any other woman there, it would have meant that a child must have her hair curled every day and must play in public. (book=book=the-song-of-the-lark&ch=3&p=13)
- S: The ordinary incentives of pain and pleasure do not account for their behavior. They live like insects, absorbed in petty activities that seem to have nothing to do with any genial aspect of human life. (book=book=the-song-of-the-lark&ch=4&p=17)
- K: The old woman who can never learn not to put the kerosene can on the stove, may yet be able to tell fortunes, to persuade a backward child to grow, to cure warts, or to tell people what to do with a young girl who has gone melancholy. ([book=book=the-song-of-the-lark&ch=8&p=5](/read/?book=the-song-of-the-lark&ch=8&p=5))
- S: There is no such beautiful melody in the world. You can take the book for one week and learn something, to pass the time. It is good to know—always. (book=book=the-song-of-the-lark&ch=9&p=13)
- S: There is always a way. And if some day you are going to sing, it is necessary to know well the German language. (book=book=the-song-of-the-lark&ch=10&p=10)
- K: There is no work of art so big or so beautiful that it was not once all contained in some youthful body, like this one which lay on the floor in the moonlight, pulsing with ardor and anticipation. ([book=book=the-song-of-the-lark&ch=17&p=50](/read/?book=the-song-of-the-lark&ch=17&p=50))
- K: The only men who are incurably nervous about railway travel are the railroad operatives. A railroad man never forgets that the next run may be his turn. ([book=book=the-song-of-the-lark&ch=18&p=0](/read/?book=the-song-of-the-lark&ch=18&p=0))
- K: Every artist makes himself born. It is very much harder than the other time, and longer. Your mother did not bring anything into the world to play piano. That you must bring into the world yourself. ([book=book=the-song-of-the-lark&ch=22&p=9](/read/?book=the-song-of-the-lark&ch=22&p=9))
- S: At such times beauty is necessary, and in Packingtown there is no place to get it except at the saloons, where one can buy for a few hours the illusion of comfort, hope, love—whatever one most longs for. (book=book=the-song-of-the-lark&ch=24&p=26)
- S: There is a break in the middle voice, so that the voice does not all work together; an unevenness. (book=book=the-song-of-the-lark&ch=25&p=8)
- K: All the intelligence and talent in the world can’t make a singer. The voice is a wild thing. It can’t be bred in captivity. It is a sport, like the silver fox. ([book=book=the-song-of-the-lark&ch=25&p=20](/read/?book=the-song-of-the-lark&ch=25&p=20))
- K: The rich, noisy, city, fat with food and drink, is a spent thing; its chief concern is its digestion and its little game of hide-and-seek with the undertaker. Money and office and success are the consolations of impotence. ([book=book=the-song-of-the-lark&ch=32&p=36](/read/?book=the-song-of-the-lark&ch=32&p=36))
- S: Every woman, every interesting woman, has ulterior motives, many of ’em less creditable than yours. (book=book=the-song-of-the-lark&ch=42&p=16)
- F: Never anything big, but little things, the kind I’d never seen before and could never afford. (book=book=the-song-of-the-lark&ch=49&p=21)
- S: It is a glorious winter day. Denver, standing on her high plateau under a thrilling green-blue sky, is masked in snow and glittering with sunlight. (book=book=the-song-of-the-lark&ch=50&p=0)
- S: It’s almost like another gift—the rarest of all. The voice simply is the mind and is the heart. It can’t go wrong in interpretation, because it has in it the thing that makes all interpretation. (book=book=the-song-of-the-lark&ch=54&p=17)
- K: Your audience never knows its own mind, and its mind is never twice the same. ([book=book=the-song-of-the-lark&ch=55&p=50](/read/?book=the-song-of-the-lark&ch=55&p=50))
- S: Nobody there at night but theater people after the show, and a few bachelors. (book=book=the-song-of-the-lark&ch=56&p=48)
- S: If that part were sung well, as well as it ought to be, it would be one of the most beautiful things in the world. That’s why it never is sung right, and never will be. (book=book=the-song-of-the-lark&ch=58&p=16)
- S: It’s impossible to sing a part like that well for the first time, except for the sort who will never sing it any better. Everything hangs on that first night, and that’s bound to be bad. (book=book=the-song-of-the-lark&ch=58&p=17)
- K: If you love the good thing vitally, enough to give up for it all that one must give up for it, then you must hate the cheap thing just as hard. ([book=book=the-song-of-the-lark&ch=58&p=57](/read/?book=the-song-of-the-lark&ch=58&p=57))
- S: There are people whom one can trust for that. There is one way in which they will never fail. (book=book=the-song-of-the-lark&ch=60&p=42)
- S: It is a warm summer night of full moon. The paper lanterns which hang among the trees are foolish toys, only dimming, in little lurid circles, the great softness of the lunar light that floods the blue heavens and the high plateau. (book=book=the-song-of-the-lark&ch=61&p=0)
- K: If our dream comes true, we are almost afraid to believe it; for that is the best of all good fortune, and nothing better can happen to any of us. ([book=book=the-song-of-the-lark&ch=61&p=34](/read/?book=the-song-of-the-lark&ch=61&p=34))

## The Splendid Spur, Arthur Quiller-Couch (1889): 1 kept of 2

- K: Men are fools that wish to die! / Is’t not fine to laugh and sing / When the bells of death do ring? ([book=book=the-splendid-spur&ch=4&p=119](/read/?book=the-splendid-spur&ch=4&p=119))
- S: Never fear, young sir: am no such hero as to sell my life for that tag-rag. (book=book=the-splendid-spur&ch=16&p=79)

## The Spy in Black, J. Storer Clouston (1917): 0 kept of 2

- S: What is ahead, Heaven knows, but here is what is behind. (book=book=the-spy-in-black&ch=21&p=0)
- S: What is the good in planning ahead, with the house watched night and day? (book=book=the-spy-in-black&ch=23&p=15)

## The Square Emerald, Edgar Wallace (1926): 1 kept of 4

- K: It is a horrible thing to have been pretty once and to have produced certain reactions. You can never believe that the spirit has evaporated. ([book=book=the-square-emerald&ch=0&p=32](/read/?book=the-square-emerald&ch=0&p=32))
- S: The only way you can justify a refusal of money is to believe that you can never pay it back; that you’re going to belong to the bread lines and the park benches and the public charities. (book=book=the-square-emerald&ch=3&p=81)
- S: All the mud in the world will not take those wrinkles from under your eyes. Why, you’re old. (book=book=the-square-emerald&ch=10&p=69)
- P: There is no law to prevent anybody adopting a child, though the actual adoption is not recognized in law. (book=book=the-square-emerald&ch=13&p=75)

## The Starvel Hollow Tragedy, Freeman Wills Crofts (1927): 0 kept of 4

- S: It is a pity, however, that no one noticed it in time to give a warning, though indeed it is doubtful whether a warning would have been of any use. (book=book=the-starvel-hollow-tragedy&ch=1&p=35)
- S: For the same reason death from the shock of a sudden fright or start may be ruled out. It is of course true that certain kinds of poison might have been administered. A whiff of hydrocyanic acid gas would cause almost instantaneous death and produce the same appearance as death from natural causes. (book=book=the-starvel-hollow-tragedy&ch=12&p=33)
- S: A man with a suitcase is a more noticeable figure than one without. Would it not have been wise for a criminal fleeing from justice to hide the stuff, provided he could find a safe place in which to do so? (book=book=the-starvel-hollow-tragedy&ch=12&p=68)
- P: Every day that passes will make it more difficult to get the truth. (book=book=the-starvel-hollow-tragedy&ch=16&p=41)

## The Story of Doctor Dolittle, Hugh Lofting (1920): 1 kept of 4

- S: I think we all ought to do the housework ourselves. At least we can do that much. After all, it is for our sakes that the old man finds himself so lonely and so poor. (book=book=the-story-of-doctor-dolittle&ch=2&p=19)
- S: Never mind. So long as the hens lay eggs and the cow gives milk we can have omelettes and junket. (book=book=the-story-of-doctor-dolittle&ch=2&p=25)
- K: Nobody but a fool is ever rude to a good doctor. ([book=book=the-story-of-doctor-dolittle&ch=7&p=17](/read/?book=the-story-of-doctor-dolittle&ch=7&p=17))
- S: All he is taking is snuff—in large pinches. We are getting nearer to him all the time, because the smell grows stronger every minute. But make the ship go as fast as you can, for I am certain that the man is starving. (book=book=the-story-of-doctor-dolittle&ch=18&p=15)

## The Story of Ivy, Marie Belloc Lowndes (1927): 2 kept of 4

- S: Men and women will fight over you—the newspapers will record your every movement. (book=book=the-story-of-ivy&ch=1&p=124)
- S: Nothing can be settled till the postmortem has taken place, Mrs. Lexton. Once the cause of death has been ascertained, the funeral can, of course, take place at once. (book=book=the-story-of-ivy&ch=8&p=86)
- K: Hatred, as well as love, has sometimes the power of tearing asunder the most skilfully woven web of lies. ([book=book=the-story-of-ivy&ch=14&p=125](/read/?book=the-story-of-ivy&ch=14&p=125))
- K: Money can do anything nowadays, for everybody wants money, and spends money as they never did before. ([book=book=the-story-of-ivy&ch=17&p=38](/read/?book=the-story-of-ivy&ch=17&p=38))

## The Story of the Amulet, E. Nesbit (1906): 2 kept of 10

- S: Every man, woman, and child in the village fell on its face on the sand. (book=book=the-story-of-the-amulet&ch=4&p=37)
- S: We can’t do anything while that man is in there. Let’s all go out into the village again. We can come back later now we know the way in. (book=book=the-story-of-the-amulet&ch=4&p=46)
- S: It is a dream, and we’re bound to wake up all right and safe. (book=book=the-story-of-the-amulet&ch=6&p=143)
- K, cut: The great thing is to get people to love you by being generous. ([book=book=the-story-of-the-amulet&ch=10&p=31](/read/?book=the-story-of-the-amulet&ch=10&p=31); from: The great thing is to get people to love you by being generous. And that’s what we’ve got to do.)
- S: You are poor, your wives and children are pining for food. The barns of the rich are full to bursting with the corn we want, the corn our labour has grown. (book=book=the-story-of-the-amulet&ch=10&p=69)
- S: Why, the children are more than half of the people; it’s not much to have one room where they can have a good time and not hurt themselves. (book=book=the-story-of-the-amulet&ch=11&p=118)
- K: I must try in work and play / To make things beautiful every day. / I must be kind to everyone, / And never let cruel things be done. ([book=book=the-story-of-the-amulet&ch=11&p=139](/read/?book=the-story-of-the-amulet&ch=11&p=139))
- S: All wealthy nations know that our finest stuffs are twice dyed—dibaptha. (book=book=the-story-of-the-amulet&ch=12&p=62)
- S: It is a splendid secret we keep from all the world. (book=book=the-story-of-the-amulet&ch=12&p=136)
- P: All children, as well as a good many grownups, love conjuring. (book=book=the-story-of-the-amulet&ch=13&p=9)

## The Sundering Flood, William Morris (1897): 0 kept of 2

- S: I would no wise take thy pipe from thee, which saveth thee from blame and beating; and as to thy necklace, that is woman’s gear even as the whittle is man’s. Keep it safe till thou art become a great lady. (book=book=the-sundering-flood&ch=9&p=22)
- S: Never has there been an unfree man of our blood for generation after generation. (book=book=the-sundering-flood&ch=54&p=32)

## The Talleyrand Maxim, J. S. Fletcher (1920): 0 kept of 2

- S: Whatever pleasure in life could there be for me, knowing that at the back of all this there is that—what? (book=book=the-talleyrand-maxim&ch=20&p=18)
- S: Been honest up to now though poor, and intending to remain so our purpose is to make a clean breast of everything to the police first thing tomorrow morning for which you have nobody but yourself to blame for wickedness in tempting poor people to do wrong. (book=book=the-talleyrand-maxim&ch=23&p=71)

## The Third Round, H. C. McNeile (1924): 2 kept of 8

- S: What is the good? one mistake, and you will experiment no more. You and your house will go sky-high. (book=book=the-third-round&ch=2&p=140)
- S: Later on we might all have a chat on the subject, but just at present there’s rather too much of the fog of war about. In fact the only really definite fact that emerges from the gloom, except for the poor old chap’s death, is this. (book=book=the-third-round&ch=3&p=56)
- K: It is not the truth that counts, but what people think is the truth. ([book=book=the-third-round&ch=4&p=38](/read/?book=the-third-round&ch=4&p=38))
- K: Nothing is more fatal to any enterprise than the knowledge on the part of subordinates that the man in charge is shaken. ([book=book=the-third-round&ch=4&p=107](/read/?book=the-third-round&ch=4&p=107))
- S: It is a loss, gentlemen, to the world of science which can never be replaced. (book=book=the-third-round&ch=5&p=35)
- S: Whoever else may be picked up, our friend will not be amongst the survivors. He’s run unheard-of risks to pull this thing off, including a cold-blooded murder. And now officially he’s going to die himself in order to throw everyone off the scent. (book=book=the-third-round&ch=10&p=130)
- F: There are people who say that business men are hard. (book=book=the-third-round&ch=11&p=39)
- S: Nothing, I trust. But there is one thing which I have never done in the past during all our games of fun and laughter. I have never made the mistake of underrating you. (book=book=the-third-round&ch=11&p=103)

## The Three Just Men, Edgar Wallace (1925): 1 kept of 9

- K: All people are beautiful—just as all onions are beautiful. What is the difference between a lovely maid and the ugliest of duennas—what but a matter of pigmentation and activity of tissue? ([book=book=the-three-just-men&ch=9&p=57](/read/?book=the-three-just-men&ch=9&p=57))
- S: There is only one way now, and that’s the rough way. We have time—we can do a lot in six weeks. (book=book=the-three-just-men&ch=10&p=19)
- S: There is generally a good reason for everything he does. (book=book=the-three-just-men&ch=13&p=7)
- S: Nothing. There have been one or two queer people around. (book=book=the-three-just-men&ch=15&p=41)
- S: It is a nice place, for young people and for old. (book=book=the-three-just-men&ch=21&p=54)
- S: There are certain men, of all the most infamous, who have a design upon your life. (book=book=the-three-just-men&ch=21&p=67)
- D: A woman says death is not’ing, but a woman is afeard of death, isn’t it? (book=book=the-three-just-men&ch=26&p=55)
- S: There is always a little fog when the sun is setting and you can leave the house in a car. (book=book=the-three-just-men&ch=26&p=75)
- S: There are worse things than death, which is but sleep—many worse things, young miss. (book=book=the-three-just-men&ch=29&p=43)

## The Three Taps, Ronald A. Knox (1927): 0 kept of 3

- P: It is your essential altruism which preserves you. You women are always for helping out the conversation, not strangling it at birth. You humour us men, fool us to the top of our bent, yet you always restrain conversation from its worst extravagances—like a low organ accompaniment you unobtrusively give us the note. All praise to your unselfishness! (book=book=the-three-taps&ch=10&p=25)
- S: The ones in the books always are. Only what they say is always entirely incomprehensible, both to the other people in the book and to the reader. (book=book=the-three-taps&ch=10&p=37)
- S: My husband, of course, will have to write a report for those tiresome people at the office, and that will take a little time. Why do men always take a whole day to write a report? (book=book=the-three-taps&ch=12&p=1)

## The Time Machine, H. G. Wells (1895): 0 kept of 2

- S: The whole world will be intelligent, educated, and cooperating; things will move faster and faster towards the subjugation of Nature. In the end, wisely and carefully we shall readjust the balance of animal and vegetable life to suit our human needs. (book=book=the-time-machine&ch=3&p=48)
- S: There is a sentiment arising, and it will grow, against connubial jealousy, against fierce maternity, against passion of all sorts; unnecessary things now, and things that make us uncomfortable, savage survivals, discords in a refined and pleasant life. (book=book=the-time-machine&ch=3&p=55)

## The Tower Treasure, Franklin W. Dixon (1927): 0 kept of 3

- S: Never mind. It may have a great deal to do with it. (book=book=the-tower-treasure&ch=3&p=28)
- S: There is nothing any of us can do now unless by some lucky chance the loot is recovered. That would clear everything up, of course. But in the meantime we just have to wait and hope. (book=book=the-tower-treasure&ch=19&p=43)
- S: All the bonds and all the jewelry. There is nothing missing. (book=book=the-tower-treasure&ch=22&p=42)

## The Transformation of Philip Jettan, Georgette Heyer (1923): 0 kept of 4

- S: Always late, always eccentric. And grey lace! What an affectation! (book=book=the-transformation-of-philip-jettan&ch=8&p=51)
- S: It is neither food for merriment nor sighs. It is food for pure joy. My eye, chère mademoiselle, is susceptible to beauty, be it beauty of face, or beauty of foot; the eye whispers to the brain, and a madrigal blossoms. (book=book=the-transformation-of-philip-jettan&ch=11&p=63)
- S: A woman of my age don’t inquire too closely into a man’s past—we’ve learned wisdom. Cleone knows that you have trifled with a dozen other women. (book=book=the-transformation-of-philip-jettan&ch=15&p=121)
- S: It is a woman, without doubt it is a woman! I have known it depuis longtemps! Something terrible has happened! (book=book=the-transformation-of-philip-jettan&ch=16&p=115)

## The Truth About Tristrem Varick, Edgar Saltus (1888): 4 kept of 8

- K: The general opinion to the contrary notwithstanding, there are, after all, very few people who know what love really is. ([book=book=the-truth-about-tristrem-varick&ch=2&p=6](/read/?book=the-truth-about-tristrem-varick&ch=2&p=6))
- K: The fairest, truest, and best may be stricken in the flush of health; yet after the grave has opened and closed again does not memory still subsist, and to the mourner may not the old dreams return? ([book=book=the-truth-about-tristrem-varick&ch=4&p=17](/read/?book=the-truth-about-tristrem-varick&ch=4&p=17))
- K: Even in winter the sensation ought not to be disagreeable; yet when to the consciousness of being in love is added the belief that the love is returned, then the bleakest day of all the year must seem like a rose of June. ([book=book=the-truth-about-tristrem-varick&ch=5&p=1](/read/?book=the-truth-about-tristrem-varick&ch=5&p=1))
- S: Everybody is talking about you—everybody, men, women, and children, particularly the girls. When a fellow gives away a fortune like that! (book=book=the-truth-about-tristrem-varick&ch=10&p=25)
- K: What is art, after all, if it be not an imitation of nature? ([book=book=the-truth-about-tristrem-varick&ch=11&p=9](/read/?book=the-truth-about-tristrem-varick&ch=11&p=9))
- S: There is no fairer couch in the world than mine. A sister’s kiss is not more chaste. I am better than fame, serener than hope; I am more than love, I am peace. I am unforsakable, and I never forsake. (book=book=the-truth-about-tristrem-varick&ch=11&p=16)
- S: It is the speech of a man who can think himself in love over and over again, and who discovers in the end that through all his affairs he has loved no one but himself. (book=book=the-truth-about-tristrem-varick&ch=11&p=48)
- S: There is nothing, a Scandinavian poet has said, more beautiful than a beautiful revenge; yet when a man is so tender of heart that if it be raining he will hesitate to shoo a persistent fly out of the window, it is difficult for that man, however great the aggravation, to take another’s life. (book=book=the-truth-about-tristrem-varick&ch=15&p=2)

## The Tunnel, Dorothy M. Richardson (1919): 7 kept of 30

- S: English opera houses are small; there are fine things all over the world. If you see them all you can compare one with the other; but then you don’t see or hear anything at all. It seems strange to be American and at the same time stout and middle-aged. (book=book=the-tunnel&ch=0&p=51)
- S: We are brought up from the first to understand that we must never believe anything a man says. (book=book=the-tunnel&ch=0&p=53)
- N: Man’s love is of man’s life a thing apart—’tis woman’s whole existence. (book=book=the-tunnel&ch=1&p=31)
- F: Never really wanting it because the mere thought of that would take the beauty of the syringa and make it look sad. (book=book=the-tunnel&ch=1&p=57)
- S: It is awful—because we are all blunting our sensibilities all the time—are we not? (book=book=the-tunnel&ch=3&p=181)
- K: Freedom is life. We may be slaves all day and guttersnipes all the rest of the time but ach Gott, we are free. ([book=book=the-tunnel&ch=3&p=267](/read/?book=the-tunnel&ch=3&p=267))
- S: It makes God a failure and a fool. It’s a man’s idea. The men who take the hearthrug. Sitting on a throne judging everybody and passing sentence is a thing a man would do. (book=book=the-tunnel&ch=3&p=288)
- K: Whatever happens, whatever things look like, life is not a trick. ([book=book=the-tunnel&ch=3&p=326](/read/?book=the-tunnel&ch=3&p=326))
- F: To toss all the joys and happiness away and know that you are happy and free without anything. That you cannot escape being happy and free. It always comes. (book=book=the-tunnel&ch=3&p=332)
- K: All that has been said and known in the world is in language, in words; all we know of Christ is in Jewish words; all the dogmas of religion are words; the meanings of words change with people’s thoughts. ([book=book=the-tunnel&ch=3&p=336](/read/?book=the-tunnel&ch=3&p=336))
- S: Everything depends upon the way a thing is put, and that is a question of some particular civilisation. Culture comes through literature, which is a half-truth. People who are not cultured are isolated in barbaric darkness. (book=book=the-tunnel&ch=3&p=336)
- S: Whether you agree or not, language is the only way of expressing anything and it dims everything. So the Bible is not true; it is a culture. Religion is wrong in making word-dogmas out of it. (book=book=the-tunnel&ch=3&p=337)
- S: The thing men called the noblest work of God must be bigger than the work by a man. (book=book=the-tunnel&ch=4&p=43)
- S: To write books, knowing all about style would be to become like a man. Women who wrote books and learned these things would be absurd and would make men absurd. (book=book=the-tunnel&ch=5&p=125)
- S: There must be a plan for it all; so much work on the accounts to keep the whole ledger-full sent out to date, so much on the address books, and so much on the monthly cash books—a little of all these things every day in addition to the day’s work, whatever happened; that would do it. (book=book=the-tunnel&ch=5&p=135)
- K: It is always the unexpected that happens. Things you dread never happen. ([book=book=the-tunnel&ch=14&p=27](/read/?book=the-tunnel&ch=14&p=27))
- P: Women always despise men under the influence of passion or fatigue. (book=book=the-tunnel&ch=14&p=33)
- F: All the other things are invisible; nothing but their thoughts and feelings about men and bothers. (book=book=the-tunnel&ch=14&p=40)
- K: There are a million sides to every question; as many sides as there are people to see and feel them and in all big national struggles two clear sides, both right and both wrong. ([book=book=the-tunnel&ch=14&p=43](/read/?book=the-tunnel&ch=14&p=43))
- S: All the hospitals would employ ’em in the end. They’re more natty and conscientious than men and there’s nothing in the work they can’t manage. (book=book=the-tunnel&ch=16&p=1)
- S: Never, never could she belong to that world. It was a perfect little world; enclosed; something one would need to be born and trained into; the experience of it as an outsider was pure pain and misery; admiration, irritation and resentment running abreast in a fever. (book=book=the-tunnel&ch=18&p=2)
- S: The only thing to do is either to be silent or make cheerful noises. Bellow. If you do that too much people don’t like it. (book=book=the-tunnel&ch=21&p=7)
- K: Life is a chain of happy moments that cannot die. ([book=book=the-tunnel&ch=21&p=25](/read/?book=the-tunnel&ch=21&p=25))
- S: Every night the dreaming and tossing in the fierce, stifling, dusty heat, the awful waking, to know that presently the unbearable human sounds would begin again; the torment of walking through the streets the solitary torment of leisure to read again in the stillness of the office; the moments of hope of finding a fresh meaning; hope of having misread. (book=book=the-tunnel&ch=23&p=17)
- S: Life is poisoned, for women, at the very source. Science is true and will find out more and more and things will grow more and more horrible. (book=book=the-tunnel&ch=23&p=19)
- G: (not listed)
- S: Women have to be protected. But men explain it the wrong way. (book=book=the-tunnel&ch=25&p=26)
- S: Death shut in with one lonely person. Brisk nurses putting up the screen. Dying eyes cut off from all but those three dark surrounding walls, with death waiting inside them. Miriam’s eyes filled with tears. (book=book=the-tunnel&ch=29&p=47)
- K: To be very poor meant getting more and more social life with no appearances to keep up, getting up each day with a holiday feeling of one more day and the surprise of seeing everybody again; and the certainty that if you died somebody would do something. ([book=book=the-tunnel&ch=29&p=49](/read/?book=the-tunnel&ch=29&p=49))
- N: Nothing venture, nothing have. It’s no good to be backward in coming forward nowadays. (book=book=the-tunnel&ch=32&p=31)

## The Uncalled, Paul Laurence Dunbar (1898): 7 kept of 11

- K: The body politic is busy and has no time to waste on an inert human body. It does its duty to its own interest and to the pauper dead when the body is dropped with all celerity into the ground. ([book=book=the-uncalled&ch=1&p=0](/read/?book=the-uncalled&ch=1&p=0))
- K: Human beings are by nature evil: evil must be crushed: ergo, everything natural must be crushed. ([book=book=the-uncalled&ch=5&p=3](/read/?book=the-uncalled&ch=5&p=3))
- K: There is nothing so terrible as the just anger of a child—terrible in its very powerlessness. ([book=book=the-uncalled&ch=5&p=51](/read/?book=the-uncalled&ch=5&p=51))
- K: In life it is sometimes God and sometimes the devil that comes to the aid of oppressed humanity. From the means, it is often hard to tell whose handiwork are the results. ([book=book=the-uncalled&ch=5&p=57](/read/?book=the-uncalled&ch=5&p=57))
- K: There are two acids in the tea which cultured women take. There is only one in the beverage brewed by commonplace people. But that is enough. ([book=book=the-uncalled&ch=8&p=15](/read/?book=the-uncalled&ch=8&p=15))
- S: It is a terrible thing, this first effort before the home people, especially when home has not been kind. (book=book=the-uncalled&ch=10&p=48)
- S: Never did man struggle harder for brilliant success than this one for ignominious failure. (book=book=the-uncalled&ch=11&p=33)
- K: It is one of the defects of the provincial mind that it can never see any good in a great city. It concludes that, as many people are wicked, where large numbers of human beings are gathered together there must be a much greater amount of evil than in a smaller place. ([book=book=the-uncalled&ch=13&p=27](/read/?book=the-uncalled&ch=13&p=27))
- K: There are plenty of interesting characters in a small town. Its life is just what the life of a larger city is, only the scale is smaller. ([book=book=the-uncalled&ch=14&p=24](/read/?book=the-uncalled&ch=14&p=24))
- D: All of us pore mortals need a good deal o’ furgivin’, an’ it doesn’t matter ef one of us needs a little more or a little less than another: it puts us all on the same level. (book=book=the-uncalled&ch=15&p=65)
- S: Lost it all? Uncle ’Liph, why, I’ve just come to know what religion is. It’s to get bigger and broader and kinder, and to live and to love and be happy, so that people around you will be happy. (book=book=the-uncalled&ch=16&p=68)

## The Unicorn from the Stars, Lady Gregory and W. B. Yeats (1908): 5 kept of 15

- S: Nothing but prayer can reach a soul that is so far beyond the world as his soul is at this moment. (book=book=the-unicorn-from-the-stars&ch=0&p=7)
- S: There are some would answer you that it is to those who are awake that nothing happens, and it is they that know nothing. He is gone where all have gone for supreme truth. (book=book=the-unicorn-from-the-stars&ch=0&p=16)
- S: All this has nothing to do with the real case. It is all waste of time. (book=book=the-unicorn-from-the-stars&ch=0&p=43)
- S: There is no man doing business that can keep two things in his head. A Sunday or a holy-day, now, you might go see a good hurling or a thing of the kind, but to be spreading out your mind on anything outside of the workshop on common days, all coachbuilding would come to an end. (book=book=the-unicorn-from-the-stars&ch=0&p=92)
- K: What you are called to, and what everyone having no great estate is called to, is to work. Sure the world itself could not go on without work. ([book=book=the-unicorn-from-the-stars&ch=0&p=97](/read/?book=the-unicorn-from-the-stars&ch=0&p=97))
- K: Nature is a great sleep; there are dangerous and evil spirits in her dreams, but God is above Nature. ([book=book=the-unicorn-from-the-stars&ch=1&p=9](/read/?book=the-unicorn-from-the-stars&ch=1&p=9))
- S: All is clear now. I remember all, or all that matters to me. A poor man brought me a word, and I know what I have to do. (book=book=the-unicorn-from-the-stars&ch=1&p=10)
- S: It is strollers like yourselves should be for frolic and for fun. Have you ne’er a good song to sing, a song that will rise all our hearts? (book=book=the-unicorn-from-the-stars&ch=1&p=51)
- F: It is the law of the English is the only sin. (book=book=the-unicorn-from-the-stars&ch=1&p=96)
- K: Events that are not begotten in joy are misbegotten and darken the world, and nothing is begotten in joy if the joy of a thousand years has not been crushed into a moment. ([book=book=the-unicorn-from-the-stars&ch=1&p=118](/read/?book=the-unicorn-from-the-stars&ch=1&p=118))
- S: There is no priest is any good at all but a spoiled priest. A one that would take a drop of drink, it is he would have courage to face the hosts of trouble. (book=book=the-unicorn-from-the-stars&ch=2&p=38)
- S: The power of the earth will do it through its herbs, and the power of the air will do it kindling fire into flame. (book=book=the-unicorn-from-the-stars&ch=2&p=72)
- K: There is a fiery moment, perhaps once in a lifetime, and in that moment we see the only thing that matters. It is in that moment the great battles are lost and won, for in that moment we are a part of the host of heaven. ([book=book=the-unicorn-from-the-stars&ch=2&p=93](/read/?book=the-unicorn-from-the-stars&ch=2&p=93))
- S: The lover still loves but with a greater passion, and the rider still rides but the horse goes like the wind and leaps the ridges, and the battle goes on always, always. That is the joy of Heaven, continual battle. (book=book=the-unicorn-from-the-stars&ch=2&p=124)
- K: To be too headstrong and too open, that is the beginning of trouble. To keep to yourself the thing that you know, and to do in quiet the thing you want to do. There would be no disturbance at all in the world, all people to bear that in mind! ([book=book=the-unicorn-from-the-stars&ch=2&p=140](/read/?book=the-unicorn-from-the-stars&ch=2&p=140))

## The Valley of Fear, Arthur Conan Doyle (1914): 0 kept of 3

- S: All right, mate, no offense meant. The boys will think none the worse of you, whatever you may have done. (book=book=valley-of-fear&ch=7&p=50)
- S: Never mind the reward. You just do it for the honour of the thing. Maybe when it is done there will be a few odd dollars at the bottom of the box. (book=book=valley-of-fear&ch=9&p=85)
- S: I can’t get away; for all I have in the world is in my store. If I leave the society, I know well that it means murder to me, and God knows what to my wife and children. (book=book=valley-of-fear&ch=10&p=30)

## The Vampire, John William Polidori (1819): 0 kept of 1

- S: Swear by all your soul reveres, by all your nature fears, swear that, for a year and a day you will not impart your knowledge of my crimes or death to any living being in any way, whatever may happen, or whatever you may see. (book=book=the-vampire&ch=0&p=75)

## The Venetians, M. E. Braddon (1893): 10 kept of 44

- K, cut: We have done with romance and adventure. Life is pretty much the same all over Europe. ([book=book=the-venetians&ch=1&p=120](/read/?book=the-venetians&ch=1&p=120); from: All travelling is alike nowadays, Maud, and pleasure and comfort are only a question of good railway service and well-found hotels. We have done with romance and adventure. Life is pretty much the same all over Europe.)
- S: All scholarly ambition is a thing of the past. I shall never do anything in that line. (book=book=the-venetians&ch=1&p=157)
- S: There is nothing too microscopic or too feminine to interest that dear little man. (book=book=the-venetians&ch=3&p=56)
- K: Youth is as common as chickweed or groundsel, and it lasts such a short time; and if one has to spend that one bright little bit of life in a state of perpetual hard-uppishness, I am sure one deserves to be pitied. ([book=book=the-venetians&ch=4&p=69](/read/?book=the-venetians&ch=4&p=69))
- K: We have arrived at a state of things in which there is nothing respected or respectable except money. We pretend to honour rank and ancient lineage, but in our secret hearts we set no value on either unless sustained by wealth. ([book=book=the-venetians&ch=5&p=57](/read/?book=the-venetians&ch=5&p=57))
- S: All the tragedy of an unhappy love affair might be in those tears. (book=book=the-venetians&ch=5&p=90)
- S: From your point of view, no doubt; but lives as dreadful are being led by a good many families all over England, and out of lives as dreadful has come a good deal of the intellectual power of the country. (book=book=the-venetians&ch=5&p=150)
- K: What is this cloud of unseen witnesses which compasses about village life so that what a man owes, what a man eats, what a man thinks and purposes are common topics of conversation for people who never enter his house? ([book=book=the-venetians&ch=5&p=159](/read/?book=the-venetians&ch=5&p=159))
- S: There are so many of us; and we seem so shallow and silly to a man of the world. (book=book=the-venetians&ch=6&p=43)
- P: Men and women do not do that in England, unless they are blood relations or affianced lovers. (book=book=the-venetians&ch=9&p=35)
- S: There is always some folly or mischief when Hetty is one of our party. Peggy is ever so much more sensible. (book=book=the-venetians&ch=10&p=162)
- S: All we have to hope for is that we may go on loving each other to the end. (book=book=the-venetians&ch=12&p=36)
- K: It is better to love a good man ever so little than a scoundrel ever so much. ([book=book=the-venetians&ch=13&p=62](/read/?book=the-venetians&ch=13&p=62))
- S: There is nothing to forgive—I can sympathize with your feelings. Good night. (book=book=the-venetians&ch=14&p=117)
- S: It is not a miserable alliance—it is the marriage of true minds. (book=book=the-venetians&ch=14&p=139)
- S: Jack, Jack, love has made you blind. Is the existence of that wicked young man no impediment—a man who may at any day be tried for his life as a murderer? (book=book=the-venetians&ch=14&p=140)
- S: Every day of his life brought that union a day nearer. (book=book=the-venetians&ch=15&p=50)
- S: Nothing except that I love you—love you with all my heart and soul. (book=book=the-venetians&ch=15&p=116)
- S: Every day that I have lived since then has strengthened my love. (book=book=the-venetians&ch=15&p=118)
- S: You are a friend for whom I desire all good things that this world and the world that comes after death can give. (book=book=the-venetians&ch=15&p=119)
- S: There are some people who would think you the lovelier. Beauty is not all in all, Lisa. We love because we love. (book=book=the-venetians&ch=15&p=134)
- S: It is the happy soul forever singing to itself, like the lark up yonder in the fathomless blue. (book=book=the-venetians&ch=16&p=59)
- K: Perhaps in every man’s life there comes one such ordeal as that—love cast at his feet, love worthless to him; but true love all the same, and priceless. ([book=book=the-venetians&ch=16&p=74](/read/?book=the-venetians&ch=16&p=74))
- K: Life that seems like a happy dream seldom lasts very long. There is generally a rough awakening. Fate comes, like the servant bidden to call us of a morning, and shakes the sleeper by the shoulder. The dream vanishes through the ivory gate, and the waking world in all its harsh reality is there. ([book=book=the-venetians&ch=17&p=11](/read/?book=the-venetians&ch=17&p=11))
- S: Never mind lunch, my good soul. A crust of bread and cheese would be enough. (book=book=the-venetians&ch=17&p=65)
- S: No, no—only the blue sky, and the sea, and the hills jutting out, one beyond another, till they melt into the sky. It looks as if one could never come to the end of it all. It looks just like heaven. (book=book=the-venetians&ch=19&p=40)
- S: I shall be tabooed in the smart world where ignorance is de rigueur, and to know anything about books is a sign of inferiority. (book=book=the-venetians&ch=20&p=21)
- S: The heart must rebel sometimes; one must ask these questions. ‘The fool hath said in his heart, There is no God.’ Is it only the fool who says that? Is it not the bitter cry of all humanity at some time or other? (book=book=the-venetians&ch=20&p=38)
- S: No. There is no comfort in religion, or in unbelief. Religion only means obedience, and public worship, and kindness to the poor, and a good orderly life. (book=book=the-venetians&ch=20&p=40)
- K: Nobody has ever come back to tell us. Oh, if but once, only once, for one moment in a year, our dead could come back and look at us, and speak to us, death would not be death. ([book=book=the-venetians&ch=20&p=42](/read/?book=the-venetians&ch=20&p=42))
- S: There are those at Cannes who take a loving pride in that Garden of Death, whose care it is that this place of rest should be forever beautiful, a paradise of peace, the very memory whereof should be sweet in the thoughts of the bereaved. (book=book=the-venetians&ch=20&p=63)
- K: People are hopeful before the fact, and disappointed after the fact; the great chorus of humanity goes on. Such is life. A season of hope and disillusion. ([book=book=the-venetians&ch=21&p=1](/read/?book=the-venetians&ch=21&p=1))
- S: Sophy will be with you tomorrow, and will want no end of amusement—exhibitions all day and a theatre every night, with an evening party afterwards. I know what country cousins—or country sisters are. (book=book=the-venetians&ch=22&p=160)
- S: Nothing you can say will prevent my being miserable. That woman has come into my life and spoilt it. (book=book=the-venetians&ch=24&p=167)
- S: There is a stage in which a man who is inclined to fall in love lets himself drift, don’t you know, Eve? (book=book=the-venetians&ch=25&p=65)
- S: It has all the fire and freshness of an unsophisticated race, generations of fishermen, sailors, gondoliers, all that there is of a frank free life between sea and sky. You can’t get such beauty as that from a race reared indoors. (book=book=the-venetians&ch=25&p=117)
- F: It is better for you to know the truth, is it not? (book=book=the-venetians&ch=26&p=42)
- S: Life and death, good name, and honour, have no meaning for you. (book=book=the-venetians&ch=28&p=38)
- K: Every man must die somehow; and it may not be the worst doom to drop down in the fullness of youth and vigour, knowing not the slow agonies of gradual extinction, the torture of dying by inches. ([book=book=the-venetians&ch=29&p=6](/read/?book=the-venetians&ch=29&p=6))
- S: Danger from beasts of prey; danger from men as cruel; fever, starvation, death in many shapes—all the vicissitudes of a life between the desert and the sky. (book=book=the-venetians&ch=29&p=14)
- S: A man more careful of his life, with more to live for, might have hardly escaped scot-free from all the dangers of the hunter’s life in an unknown land. (book=book=the-venetians&ch=29&p=15)
- S: There is nothing gained by speculating about other people’s business. My husband and I have our own reason for taking different roads. We have never quarrelled; we have never ceased to care for each other. (book=book=the-venetians&ch=29&p=32)
- S: There is much excitement. Our people are good-natured, very good-natured, but they are hot-tempered, and a blow is quickly given, even a blow that may prove fatal. (book=book=the-venetians&ch=32&p=7)
- S: ‘We must really go and speak to the old people,’ some pert young visitor would say to a perter granddaughter of the house, ‘only one hardly knows what to say to people of that prodigious age.’ (book=book=the-venetians&ch=32&p=66)

## The Viaduct Murder, Ronald A. Knox (1925): 3 kept of 7

- K: Nothing is ever wasted. The death of the animal fertilizes the vegetable world: bees swarm in the disused pillar-box; sooner or later, somebody will find a use for the munition-factories. ([book=book=the-viaduct-murder&ch=0&p=0](/read/?book=the-viaduct-murder&ch=0&p=0))
- P: A man’s sleep is like the sleep of the horse; it imitates death. (book=book=the-viaduct-murder&ch=1&p=7)
- K: Always tell the truth, and people will never believe you. ([book=book=the-viaduct-murder&ch=8&p=19](/read/?book=the-viaduct-murder&ch=8&p=19))
- S: The man who is watching us; it may not be the murderer at all. (book=book=the-viaduct-murder&ch=10&p=38)
- N: Truth will out—there’s a lot in the old saying. (book=book=the-viaduct-murder&ch=14&p=20)
- K: Death will be a quiet sleep, to just and to unjust alike, nothing but a sleep. ([book=book=the-viaduct-murder&ch=18&p=49](/read/?book=the-viaduct-murder&ch=18&p=49))
- S: We ask ourselves, do we not? whether after all the story of our life will be continued elsewhere, whether after all there is a crown to be gained. And we persuade ourselves, perhaps, or think we have persuaded ourselves, that there is nothing beyond, nothing eternal that we can strive for. (book=book=the-viaduct-murder&ch=18&p=49)

## The Vicar of Bullhampton, Anthony Trollope (1870): 10 kept of 34

- D: Never fear, Squire; never fear. Me and Bone’m together is a’most too much for ’em, bugglars and all. (book=book=the-vicar-of-bullhampton&ch=2&p=16)
- S: Among the rich there is that difficulty of the needle’s eye; among the poor there is the difficulty of the hardness of their lives. And the miller loved this woman with a perfect love. (book=book=the-vicar-of-bullhampton&ch=4&p=16)
- S: Women will so speak—and other men. One sees something of a reason for it. But you and I, as Christian ministers, should never allow ourselves to speak so thoughtlessly of sinners. (book=book=the-vicar-of-bullhampton&ch=16&p=116)
- S: There are no touches put in to make effect. She does love the one man, and she doesn’t love the other. (book=book=the-vicar-of-bullhampton&ch=21&p=16)
- S: Some fellow with a moustache and a military strut—just the man that he had always hated; one of a class which, with nothing real to recommend it, is always interfering with the happiness of everybody. (book=book=the-vicar-of-bullhampton&ch=22&p=15)
- K: There is something mean to a man in the want of success in love. ([book=book=the-vicar-of-bullhampton&ch=22&p=20](/read/?book=the-vicar-of-bullhampton&ch=22&p=20))
- S: Never mind; let’s have dinner, and then you shall see it. (book=book=the-vicar-of-bullhampton&ch=25&p=33)
- S: Nothing can be so important as that which I have to say. For the love of God, Mr. Brattle—for the love you bear your wife and children, endure with me for ten minutes. (book=book=the-vicar-of-bullhampton&ch=26&p=46)
- S: Think how easy it is for a poor girl to fall—how great is the temptation and how quick, and how it comes without knowledge of the evil that is to follow! How small is the sin, and how terrible the punishment! (book=book=the-vicar-of-bullhampton&ch=26&p=50)
- S: There is a bloom on the flower which may rest there till the flower has utterly perished, if the handling of it be sufficiently delicate;—but no care, nothing that can be done by friends on earth, or even by better friendship from above, can replace that when once displaced. (book=book=the-vicar-of-bullhampton&ch=27&p=12)
- S: Men such as Mr. Chamberlaine have sources of information which are marvellous to the minds of those who are more secluded, and not the less marvellous because the information is invariably false. (book=book=the-vicar-of-bullhampton&ch=28&p=6)
- S: There is not, as a rule, a regular daily commercial repast; but when three or more gentlemen dine together at five o’clock, the dinner becomes a commercial dinner, and the commercial laws as to wine, etc., are enforced, with more or less restriction as circumstances may seem to demand. (book=book=the-vicar-of-bullhampton&ch=28&p=17)
- S: It is the old story of love and a cottage—only under the most unfavourable circumstances. A woman’s view of it is, of course, different from that of a man. (book=book=the-vicar-of-bullhampton&ch=29&p=28)
- S: It’s a very bad lesson for a young man to have to teach a young woman. Some women die in the learning. Some won’t learn it at all. Others do, and become dirty and rough themselves. (book=book=the-vicar-of-bullhampton&ch=29&p=56)
- K: We are apt to suppose that love should follow personal acquaintance; and yet love at third sight is probably as common as any love at all, and it takes a great many sights before one human being can know another. ([book=book=the-vicar-of-bullhampton&ch=30&p=1](/read/?book=the-vicar-of-bullhampton&ch=30&p=1))
- K: Such sorrow a woman feeds;—but a man starves it. Many will say that a woman feeds it, because she cannot but feed it; and that a man starves it, because his heart is of the starving kind. ([book=book=the-vicar-of-bullhampton&ch=36&p=5](/read/?book=the-vicar-of-bullhampton&ch=36&p=5))
- S: It is easier to feed a sorrow upon needle-and-thread and novels, than it is upon lawyers’ papers, or even the out-a-door occupations of a soldier home upon leave who has no work to do. (book=book=the-vicar-of-bullhampton&ch=36&p=6)
- S: It is a woman’s one career—let women rebel against the edict as they may; and though there may be word-rebellion here and there, women learn the truth early in their lives. (book=book=the-vicar-of-bullhampton&ch=36&p=8)
- S: Nature prompts the desire, the world acknowledges its ubiquity, circumstances show that it is reasonable, the whole theory of creation requires it; but it is required that the person most concerned should falsely repudiate it, in order that a mock modesty may be maintained, in which no human being can believe! (book=book=the-vicar-of-bullhampton&ch=36&p=10)
- S: It is all very well to say that, but one man can’t blow another up, as women do. Men don’t talk to each other about the things that concern them nearly—unless it be about money. (book=book=the-vicar-of-bullhampton&ch=37&p=19)
- K: Good law is not defined very clearly here in England; but good manners have never been defined at all. ([book=book=the-vicar-of-bullhampton&ch=41&p=57](/read/?book=the-vicar-of-bullhampton&ch=41&p=57))
- S: There is no one in the world whom he loves so well. Of course an old man loves a young woman best. (book=book=the-vicar-of-bullhampton&ch=43&p=31)
- S: You will do nothing, then, to save from perdition the sister of your own wife;—and will let your wife do nothing? (book=book=the-vicar-of-bullhampton&ch=45&p=56)
- K: It is hardly recognised that a sudden change from billiards to good books requires a strength of character which, if possessed, would probably have kept the young man altogether from falling into bad habits. ([book=book=the-vicar-of-bullhampton&ch=51&p=5](/read/?book=the-vicar-of-bullhampton&ch=51&p=5))
- K: Men can live upon poison, can learn to endure absolute solitude, can bear contumely, scorn, and shame, and never show it. ([book=book=the-vicar-of-bullhampton&ch=51&p=13](/read/?book=the-vicar-of-bullhampton&ch=51&p=13))
- S: Packer, and men like him, really know nothing. The truth is, in such matters nobody knows anything. You should always have documentary evidence. (book=book=the-vicar-of-bullhampton&ch=56&p=23)
- S: It is a case in which we must throw a little oil upon the waters. We’ve made a mistake, and when we’ve done that we should always throw oil upon the waters. (book=book=the-vicar-of-bullhampton&ch=56&p=51)
- K: It isn’t always easy to look at a man’s life. We are always looking at men’s lives, and always making mistakes. ([book=book=the-vicar-of-bullhampton&ch=59&p=9](/read/?book=the-vicar-of-bullhampton&ch=59&p=9))
- P: Women, who love each other as well, will always be expressing their love, always making plans to be together, always doing little things each for the gratification of the other, constantly making presents backwards and forwards. (book=book=the-vicar-of-bullhampton&ch=61&p=13)
- K: The matchmaking of mothers is the natural result of mother’s love; for the ambition of one woman for another is never other than this—that the one loved by her shall be given to a man to be loved more worthily. ([book=book=the-vicar-of-bullhampton&ch=66&p=14](/read/?book=the-vicar-of-bullhampton&ch=66&p=14))
- K: To be flattered by the love of a woman whom he does not love is almost equally unpleasant—if the man be anything of a man. ([book=book=the-vicar-of-bullhampton&ch=66&p=74](/read/?book=the-vicar-of-bullhampton&ch=66&p=74))
- S: Do you mean to say that you will yield up all your strength, all your duty, all your life, and throw over every purpose of your existence because you have been ill-used by a wench? (book=book=the-vicar-of-bullhampton&ch=67&p=37)
- K: There are debts you can only settle by daily payments. To every man living on your land you owe such a debt. To every friend connected with you by name, or blood, or love, you owe such a debt. ([book=book=the-vicar-of-bullhampton&ch=67&p=41](/read/?book=the-vicar-of-bullhampton&ch=67&p=41))
- F: What is the good of telling a lie about it? (book=book=the-vicar-of-bullhampton&ch=69&p=6)

## The Vortex, Noël Coward (1924): 0 kept of 2

- S: We’ve arrived at a crisis; wherever we go—whatever we do we can’t escape from it. I know we’re neither of us very strong-minded or capable, and we haven’t much hope of coming through successfully—but let’s try. It’s no good pretending any more—our lives are built up of pretenses all the time. (book=book=the-vortex&ch=2&p=168)
- S: All this will seem unreal—a nightmare—the machinery of our lives will go on again and gloss over the truth as it always does—and our chance will be gone forever. (book=book=the-vortex&ch=2&p=237)

## The Vultures, Henry Seton Merriman (1902): 14 kept of 45

- K: For human confidences must be mutual. It is only to God that man can continue telling, telling, telling, and getting never a word in return. ([book=book=the-vultures&ch=0&p=9](/read/?book=the-vultures&ch=0&p=9))
- S: There is nothing heavy, nothing large. There is also no insurance, you understand. What falls out of the slings and is lost overside is lost. (book=book=the-vultures&ch=1&p=47)
- K: Some will say that it is easy enough to be gay at the threshold of life; but experience tells that gayety is an inward sun which shines through all the changes and chances of a journey which has assuredly more bad weather than good. ([book=book=the-vultures&ch=2&p=15](/read/?book=the-vultures&ch=2&p=15))
- S: We can turn to and get our running tackle bent. It’ll moderate before the evening, and if it does we can work all night. (book=book=the-vultures&ch=2&p=48)
- K: Music and seamanship are two arts daily practised in harmony by men who have no common language. For a man is a seaman or a musician quite independently of speech. ([book=book=the-vultures&ch=2&p=54](/read/?book=the-vultures&ch=2&p=54))
- K: For it is a lamentable fact that all men and all women are painfully like each other; it is only their faces that differ. For God has made the faces, but men have manufactured their own thoughts. ([book=book=the-vultures&ch=3&p=9](/read/?book=the-vultures&ch=3&p=9))
- S: To love and to be consumed by anxiety—a woman’s life, my friend. (book=book=the-vultures&ch=3&p=28)
- S: There are always sentries on the outer side of the train. The platform is a prison-yard—the waiting rooms are prison-yards. (book=book=the-vultures&ch=6&p=2)
- S: All that, mon cher?—all that? Old enough to play the part of an old fool who excels all other fools. (book=book=the-vultures&ch=7&p=56)
- S: There are seats beneath the trees, overlooking the green turf and the flowers so dear to the Slavonian soul. Later in the morning these seats are occupied by nurses and children, as in any other park in any other city. (book=book=the-vultures&ch=10&p=1)
- S: It is a fine day—St. Martin’s summer. It is Sunday, but no matter. (book=book=the-vultures&ch=11&p=7)
- K: There is no moderation in principles. If a man has any at all, he always has some to spare for his neighbors. And who wants to act up to another man’s principles? ([book=book=the-vultures&ch=11&p=9](/read/?book=the-vultures&ch=11&p=9))
- P: It is only in books that women can do anything for the people of their country. (book=book=the-vultures&ch=12&p=39)
- S: The two men never compared notes, never helped each other, never exchanged the minutest confidence. (book=book=the-vultures&ch=13&p=41)
- S: We are playing a bigger game that that. It has always been agreed that no individual life must be allowed to stand in the way of success. (book=book=the-vultures&ch=14&p=36)
- K: If we contemplate our neighbour’s life with that calm indifference to his good or ill which is the only true philosophy, it will become apparent that the gods amuse themselves with men as children amuse themselves with toys. Most lives are marked by a series of events, a long roll of monotonous years, and perhaps another series of events. ([book=book=the-vultures&ch=15&p=0](/read/?book=the-vultures&ch=15&p=0))
- P: For half the trouble of this troubled world comes from the fact that, for one reason or another, women are not always able to look up to the men with whom they have dealings. (book=book=the-vultures&ch=15&p=23)
- K: Everybody is so kind. Do you not find it so? I hate people to be cynical. There is much more kindness in the world than anybody suspects. ([book=book=the-vultures&ch=16&p=18](/read/?book=the-vultures&ch=16&p=18))
- F: Which is usually accounted to her for righteousness by men, who, so far as women are concerned, are intensely conservative—such men, at all events, whose opinion it is worth a woman’s while to value. (book=book=the-vultures&ch=18&p=0)
- S: You think I am a poor man. That is as may be. But a poor man can love as well as a rich man—and perhaps better! (book=book=the-vultures&ch=18&p=12)
- S: There is no one more beautiful than you in all the world. Heaven knows it. (book=book=the-vultures&ch=18&p=46)
- P: Those who have seen a panther in liberty know there is nothing so graceful, so quick, so lithe and noiseless in animal life. (book=book=the-vultures&ch=19&p=23)
- K: The friendship that grows in absence and the love that comes to life between two people who are apart, are the love and friendship which raise men to such heights as human nature is permitted to attain. ([book=book=the-vultures&ch=20&p=40](/read/?book=the-vultures&ch=20&p=40))
- S: It is a very delicate sort of—thought, which is given to two people to take care of. And they never seem to succeed in keeping it even passably intact—and not one couple in a million carry it through life unhurt. And the injuries never come from the outer world, but from themselves. (book=book=the-vultures&ch=20&p=44)
- S: It is a national fault, remember. For an Englishman, you used to be singularly independent of the opinion of the man in the street or the woman at the tea-table. Afraid! What does it matter who thinks we are afraid? (book=book=the-vultures&ch=21&p=50)
- S: There are many reasons why mine remains unconfessed. But, my friend, if anything should happen—anything—anywhere—we keep each other advised. Is it not so? (book=book=the-vultures&ch=21&p=63)
- F: It is not always remembered by women, and very seldom by men. (book=book=the-vultures&ch=22&p=22)
- P: For the susceptibilities of men and women who have passed middle age are usually dull, and often quite dead, to the sensitiveness of younger hearts. (book=book=the-vultures&ch=22&p=30)
- S: It is not only in name that this great thoroughfare has the sound of the sea, the suggestion of a tarry atmosphere, and that mystery which hangs about the lives of simple sailor men. (book=book=the-vultures&ch=23&p=0)
- S: There is also a small importation of American fur to be dressed and treated and re-despatched to the Siberian fur dealers from whom the American globetrotter prefers to buy. A number of unhealthy work-people—men, women, and ancient children—also use this door, entering by it in the morning, and only coming into the air again after dark. (book=book=the-vultures&ch=23&p=8)
- K: There is no silence like that of a northern pinewood in winter; for the creatures living in the twilight there have been given by God silent feet and a stealthy habit—the smaller ones going in fear of the larger, and the beasts of prey ever alert for their natural enemy—man. ([book=book=the-vultures&ch=27&p=13](/read/?book=the-vultures&ch=27&p=13))
- S: It seems as if one could walk on and on forever, or drop from hunger and fatigue and lie unheeded for years in some forgotten corner. In the better-kept forests the paths are staked and numbered, or else it would be impossible to know the way amid such millions of trees—all alike, all of the same height. (book=book=the-vultures&ch=27&p=18)
- S: We are a great people. We tear down monarchies, and build up a new republic which is to last forever, and doesn’t. We make history so quickly that the world stands breathless—but we always breakfast before midday. (book=book=the-vultures&ch=28&p=5)
- S: With the others—nous autres—it is the evil deeds that form a sort of spinal column to our lives, rigid and strong, upon which to lean in old age when virtue is almost a necessity. (book=book=the-vultures&ch=28&p=39)
- S: It is a bad habit. It makes the world think that you have something on your mind. And having nothing on its own mind—or no mind to have anything on—it hates you for your airs of superiority. (book=book=the-vultures&ch=28&p=41)
- S: Men turn to look twice at one who comes from that stupendous empire. It is said that an hereditary melancholy broods beneath the weightiest earthly crown. History tells that none wearing it has ever reached a hale old age. (book=book=the-vultures&ch=29&p=11)
- K: There are many great and good men who will write a check readily enough and look twice at a penny. ([book=book=the-vultures&ch=29&p=20](/read/?book=the-vultures&ch=29&p=20))
- K: There is a silence that follows those great events brought about by a man which seems to call aloud for a word from God. ([book=book=the-vultures&ch=30&p=35](/read/?book=the-vultures&ch=30&p=35))
- K: It is a pity that the word nice as applied to the character of a young man dimly suggests a want of interest. ([book=book=the-vultures&ch=31&p=5](/read/?book=the-vultures&ch=31&p=5))
- K: All people engaging in the game of love should be warned that it is a game which never stands still, but must move onward or backward. You may play it one day in jest, and find that it must be played in earnest next time. ([book=book=the-vultures&ch=31&p=8](/read/?book=the-vultures&ch=31&p=8))
- S: Do not let us attempt to be anything but what God made us—plain men, with a few friends, whom one would regret; and a number of enemies, of whose death one naturally learns with equanimity. (book=book=the-vultures&ch=32&p=12)
- S: There is to this day no paved road across the plain that lies to the south of Warsaw. From the capital to the village of Wilanow there are three roads which are sandy in dry weather, and wet in spring and autumn. (book=book=the-vultures&ch=33&p=1)
- P: There is nothing so unmistakable as a man’s trick of coughing. (book=book=the-vultures&ch=33&p=8)
- S: We may do it. We may succeed. It is a good night for such work. (book=book=the-vultures&ch=33&p=60)
- K: It is not only the world which appears differently to two different people, even a letter may have two meanings to two readers. ([book=book=the-vultures&ch=36&p=46](/read/?book=the-vultures&ch=36&p=46))

## The Walls of Jericho, Rudolph Fisher (1928): 1 kept of 10

- S: Always have. Always will. Chief joy in life is making them uncomfortable. (book=book=the-walls-of-jericho&ch=3&p=13)
- D: Always want sump’m. Always got they hands out. Gimme. Any bird that really falls for a sheba is one half sap and th’ other half sucker. (book=book=the-walls-of-jericho&ch=7&p=20)
- S: Nobody needs worry over any of it—past, present, or future. Its course is unchangeable by anything so futile as people’s worry. (book=book=the-walls-of-jericho&ch=10&p=72)
- D: One day he’s good natured as a puppy-dawg, ’nother he’s evil as a black cat. Never seen a man change so. (book=book=the-walls-of-jericho&ch=12&p=67)
- D: Never see a man catch so much air so fas’. (book=book=the-walls-of-jericho&ch=13&p=26)
- K, cut: Self-revelation is the supreme experience, the chief victory, of a man’s life. ([book=book=the-walls-of-jericho&ch=15&p=26](/read/?book=the-walls-of-jericho&ch=15&p=26); from: It is not only possible—it must happen to all who would see things as they are. Self-revelation is the supreme experience, the chief victory, of a man’s life.)
- D: Nex’ thing is, he’s a big-time dickty. Dickties is evil—don’ never trust no dickty. (book=book=the-walls-of-jericho&ch=16&p=63)
- P: All women are funny, but you can overlook that—if they’re good-looking enough. (book=book=the-walls-of-jericho&ch=19&p=6)
- S: Never give in, never turn loose. Always get the other guy. (book=book=the-walls-of-jericho&ch=21&p=32)
- S: All you have to do is let folks think you’re hard. That’s all right. (book=book=the-walls-of-jericho&ch=21&p=44)

## The Well at the World’s End, William Morris (1896): 0 kept of 5

- P: It is good that thou shouldest do thy will in the season of youth and the days of thy pleasure. (book=book=the-well-at-the-worlds-end&ch=2&p=38)
- S: Why, neighbour, why! thy wit is none too hasty. The wool that a knight sheareth is war and battle; that is wounding and death; but the cry is the talk and boasting and minstrelsy that goeth before all this. (book=book=the-well-at-the-worlds-end&ch=3&p=23)
- S: We have been thinking of thee, young man, and have deemed thy lot to be somewhat of the hardest, if thou must needs be a thrall, since thou art both young and wellborn, and so good a man of thine hands. (book=book=the-well-at-the-worlds-end&ch=62&p=7)
- S: It is naught, fair lord, thou mayst lie down and sleep out the remnant of the night, and thou also, maiden: this is but an earth-fire breaking out on the flank of the mountains; it may be far away hence. (book=book=the-well-at-the-worlds-end&ch=73&p=7)
- S: Nay, old friend, and new vassal, this we may not do: we must on speedily, for belike there is work for us to do nearer home. (book=book=the-well-at-the-worlds-end&ch=102&p=37)

## The Wheels of Chance, H. G. Wells (1896): 2 kept of 8

- S: Never lose control of the machine, and always sound the bell on every possible opportunity. (book=book=the-wheels-of-chance&ch=2&p=9)
- P: Men of honour are not so common in the world—in any profession. (book=book=the-wheels-of-chance&ch=16&p=29)
- K: There is a magic quality in moonshine; it touches all that is sweet and beautiful, and the rest of the night is hidden. It has created the fairies, whom the sunlight kills, and fairyland rises again in our hearts at the sight of it, the voices of the filmy route, and their faint, soul-piercing melodies. ([book=book=the-wheels-of-chance&ch=23&p=8](/read/?book=the-wheels-of-chance&ch=23&p=8))
- K: There is very little deliberate wickedness in the world. The stupidity of our selfishness gives much the same results indeed, but in the ethical laboratory it shows a different nature. ([book=book=the-wheels-of-chance&ch=25&p=10](/read/?book=the-wheels-of-chance&ch=25&p=10))
- S: All that foolish happiness vanished like a dream. And there was nothing to show for it, as there is nothing to show for any spiteful remark that has ever been made. (book=book=the-wheels-of-chance&ch=31&p=20)
- S: Lies too. And all the reminiscences of the giraffes—lies too. I never rode on no giraffes. (book=book=the-wheels-of-chance&ch=34&p=19)
- S: I don’t know anything, and I can’t do anything, and all the learning time is over. (book=book=the-wheels-of-chance&ch=35&p=35)
- S: Never mind how or why, this conduct of yours will do you infinite harm, if once it is generally known. And not only that, it will cause infinite pain to those who care for you. (book=book=the-wheels-of-chance&ch=38&p=40)

## The White Company, Arthur Conan Doyle (1891): 2 kept of 13

- S: There is work in the world, man, and it is not by hiding behind stone walls that we shall do it. (book=book=the-white-company&ch=4&p=17)
- S: There is the whole song of it. It is but what you do yourselves for pleasure upon a Sunday evening at the parish village butts. (book=book=the-white-company&ch=5&p=39)
- S: It is the one thing that availeth. A man is but a beast as he lives from day to day, eating and drinking, breathing and sleeping. (book=book=the-white-company&ch=6&p=42)
- K: It is a fool’s plan to teach a man to be a cur in peace, and think that he will be a lion in war. ([book=book=the-white-company&ch=7&p=51](/read/?book=the-white-company&ch=7&p=51))
- S: There is ever some cursed sheepskin in their strong boxes to prove that the rich man should be richer and the poor man poorer. (book=book=the-white-company&ch=7&p=54)
- S: It is a sad thing that so small a thing as a woman should come between two who are of one blood. (book=book=the-white-company&ch=8&p=97)
- S: It is a most knightly largesse, and yet withouten money how can man rise? (book=book=the-white-company&ch=9&p=92)
- S: Through the late autumn and the early winter every road and country lane resounded with nakir and trumpet, with the neigh of the warhorse and the clatter of marching men. (book=book=the-white-company&ch=11&p=3)
- S: Every shaft well sent. Every stave well nocked. Every string well locked.’ (book=book=the-white-company&ch=14&p=65)
- S: All that may be done is already carried out, for we have stuffed the gape with sails and corded it without and within. Yet when we bale our bowline and veer the sheet our lives will hang upon the breach remaining blocked. (book=book=the-white-company&ch=16&p=20)
- S: There are some who might find some pleasure in these paintings, but I learn the art of war is the only art which is held in honor in your island. (book=book=the-white-company&ch=20&p=49)
- K: It is easy, lady, for a man to ride forth in the light of day, and do his devoir when all men have eyes for him. But in a woman’s heart there is a strength and truth which asks no praise, and can but be known to him whose treasure it is. ([book=book=the-white-company&ch=27&p=65](/read/?book=the-white-company&ch=27&p=65))
- S: There are many ways in which a man might die, but none better than this. (book=book=the-white-company&ch=29&p=57)

## The White Feather, P. G. Wodehouse (1907): 3 kept of 4

- K: It is always unpleasant to be the only survivor of an exceptionally good team. ([book=book=the-white-feather&ch=0&p=44](/read/?book=the-white-feather&ch=0&p=44))
- K: It is never pleasant to feel one has been bluffed. ([book=book=the-white-feather&ch=2&p=60](/read/?book=the-white-feather&ch=2&p=60))
- K: A man may be a fine boxer himself, up to every move of the game, and a champion of champions, but for all that he may not be a good teacher. ([book=book=the-white-feather&ch=8&p=30](/read/?book=the-white-feather&ch=8&p=30))
- S: It is not precisely funk. It is rather a desire to accelerate the flight of Time, and get to business quickly. All things come to him who waits, and among them is that unpleasant sensation of a cold hand upon the portion of the body which lies behind the third waistcoat button. (book=book=the-white-feather&ch=19&p=20)

## The Wind in the Willows, Kenneth Grahame (1908): 2 kept of 9

- K: All along the backwater, / Through the rushes tall, / Ducks are a-dabbling, / Up tails all! ([book=book=wind-in-the-willows&ch=1&p=5](/read/?book=wind-in-the-willows&ch=1&p=5))
- S: Always good-tempered, always glad to see you, always sorry when you go! (book=book=wind-in-the-willows&ch=1&p=15)
- S: All are sleepy—some actually asleep. All are weather-bound, more or less; and all are resting from arduous days and nights, during which every muscle in them has been severely tested, and every energy kept at full stretch. (book=book=wind-in-the-willows&ch=3&p=29)
- F: Lest the awful remembrance should remain and grow, and overshadow mirth and pleasure, and the great haunting memory should spoil all the after-lives of little animals helped out of difficulties, in order that they should be happy and lighthearted as before. (book=book=wind-in-the-willows&ch=6&p=50)
- S: All very true, no doubt, the others always reply; we quite envy you—and some other year perhaps—but just now we have engagements—and there’s the bus at the door—our time is up! (book=book=wind-in-the-willows&ch=8&p=5)
- S: In and out of harbour all the time—old friends everywhere—sleeping in some cool temple or ruined cistern during the heat of the day—feasting and song after sundown, under great stars set in a velvet sky! (book=book=wind-in-the-willows&ch=8&p=61)
- K: It is all very well, when you have a light heart, and a clear conscience, and money in your pocket, and nobody scouring the country for you to drag you off to prison again, to follow where the road beckons and points, not caring whither. ([book=book=wind-in-the-willows&ch=9&p=6](/read/?book=wind-in-the-willows&ch=9&p=6))
- S: Never mind; don’t take any notice; and don’t say anything to him just yet. He’s always rather low and despondent when he’s wanting his victuals. In half an hour’s time he’ll be quite a different animal. (book=book=wind-in-the-willows&ch=10&p=65)
- S: Never mind. Stop crying. We’re going to let bygones be bygones, and try and turn over a new leaf. (book=book=wind-in-the-willows&ch=10&p=84)

## The Windfairies, Mary De Morgan (1900): 0 kept of 4

- S: We blow the winds and sweep the earth. When there are many of us together we make a great hurricane, and human beings are frightened. We it is who turn your mill wheel for you, and make all the little waves on the sea. (book=book=the-windfairies&ch=0&p=6)
- S: We are very happy, and we love each other dearly, and we really have nothing else to wish for. (book=book=the-windfairies&ch=4&p=42)
- S: All your animals will do well, and in a little time, instead of being a poor ploughman, you will be the richest farmer in the countryside. (book=book=the-windfairies&ch=8&p=17)
- S: Never, never will I consent to have a skin like that—not for millions of pounds. (book=book=the-windfairies&ch=8&p=104)

## The Wings of the Dove, Henry James (1902): 1 kept of 3

- S: Nothing whatever, on my word of honour, that you mayn’t know or mightn’t then have known. (book=book=wings-of-dove&ch=5&p=11)
- K: Hard things have come to you in youth, but you mustn’t think life will be for you all hard things. You’ve the right to be happy. You must make up your mind to it. You must accept any form in which happiness may come. ([book=book=wings-of-dove&ch=11&p=73](/read/?book=wings-of-dove&ch=11&p=73))
- S: Never was a consciousness more rounded and fastened down over what filled it; which is precisely what we have spoken of as, in its degree, the oppression of success, the somewhat chilled state—tending to the solitary—of supreme recognition. (book=book=wings-of-dove&ch=28&p=13)

## The Wisdom of Father Brown, G. K. Chesterton (1914): 1 kept of 5

- K: Men who see the shortcut to good living will never go by the new elaborate roads. ([book=book=the-wisdom-of-father-brown&ch=1&p=13](/read/?book=the-wisdom-of-father-brown&ch=1&p=13))
- S: There is a point of human despair where the northern poor take to drink—and our own poor take to daggers. (book=book=the-wisdom-of-father-brown&ch=1&p=34)
- S: Whatever is the meaning of this odd little nook of grass and flowers, it is not an entrenched position. (book=book=the-wisdom-of-father-brown&ch=1&p=106)
- S: There is no reason why anybody in America should want to kill an English lord newly landed, except for the one reason mentioned in the pink paper—that the lord is paying his attentions to the millionaire’s daughter. (book=book=the-wisdom-of-father-brown&ch=4&p=61)
- S: Nobody could have explained to my husband. Nobody could do it now. (book=book=the-wisdom-of-father-brown&ch=10&p=115)

## The Wonderful Visit, H. G. Wells (1895): 0 kept of 8

- S: It is Wonderland, with glittering seas hanging in the sky, across which strange fleets go sailing, none know whither. There the flowers glow in Heaven and the stars shine about one’s feet and the breath of life is a delight. (book=book=the-wonderful-visit&ch=6&p=1)
- S: It is a land of law—for whatever is, is under the law—but its laws all, in some strange way, differ from ours. (book=book=the-wonderful-visit&ch=6&p=3)
- F: A man who’s more like an angel than anything else in heaven or earth. (book=book=the-wonderful-visit&ch=14&p=38)
- S: You see, people in the world, being men themselves, will almost certainly regard you as a man. If you say you are not, they will simply say you do not tell the truth. Only exceptional people appreciate the exceptional. (book=book=the-wonderful-visit&ch=16&p=16)
- S: The afterglow of the summer sunset in the northwest darkens into night and the Angel sleeps, dreaming himself back in the wonderful world where it is always light, and everyone is happy, where fire does not burn and ice does not chill; where rivulets of starlight go streaming through the amaranthine meadows, out to the seas of peace. (book=book=the-wonderful-visit&ch=20&p=3)
- S: The world is the world, and men are men. And the poor boy’s a cripple, eh? (book=book=the-wonderful-visit&ch=27&p=17)
- S: It is the very reverse of an Angelic world. Indeed, a number of people—excellent religious people—have been so impressed by the universality of pain that they think, after death, things will be even worse for a great many of us. (book=book=the-wonderful-visit&ch=32&p=21)
- S: A man sometimes forgets who he is and thinks he is someone else. Leaves home, friends, and everything, and leads a double life. (book=book=the-wonderful-visit&ch=40&p=32)

## The Wood Beyond the World, William Morris (1894): 0 kept of 1

- S: Thou art verily a fair squire before the hunt is up, and if thou be as good in the hunting, all will be better than well, and the guest will be welcome. (book=book=the-wood-beyond-the-world&ch=12&p=22)

## The Woodlanders, Thomas Hardy (1887): 3 kept of 9

- K: The countryman who is obliged to judge the time of day from changes in external nature sees a thousand successive tints and traits in the landscape which are never discerned by him who hears the regular chime of a clock, because they are never in request. ([book=book=the-woodlanders&ch=14&p=34](/read/?book=the-woodlanders&ch=14&p=34))
- K: Human love is a subjective thing—the essence itself of man, as that great thinker Spinoza the philosopher says—ipsa hominis essentia—it is joy accompanied by an idea which we project against any suitable object in the line of our vision, just as the rainbow iris is projected against an oak, ash, or elm tree indifferently. ([book=book=the-woodlanders&ch=15&p=38](/read/?book=the-woodlanders&ch=15&p=38))
- S: Winter in a solitary house in the country, without society, is tolerable, nay, even enjoyable and delightful, given certain conditions, but these are not the conditions which attach to the life of a professional man who drops down into such a place by mere accident. (book=book=the-woodlanders&ch=16&p=39)
- P: There is very good society in the county for those who have the privilege of entering it. (book=book=the-woodlanders&ch=25&p=45)
- S: You have got into a very good position to start with. You have been well educated, well tended, and you have become the wife of a professional man of unusually good family. (book=book=the-woodlanders&ch=29&p=53)
- K: There is no such thing as a stationary love: men are either loving more or loving less. ([book=book=the-woodlanders&ch=37&p=9](/read/?book=the-woodlanders&ch=37&p=9))
- S: It is not necessary for me to come. Good night! good night! (book=book=the-woodlanders&ch=40&p=82)
- S: Nothing can be done, by me or any other man. It will soon be all over. The extremities are dead already. (book=book=the-woodlanders&ch=42&p=11)
- S: It has nothing to do with the material conditions of the object at all; much to do with her character and goodness, as revealed by closer observation. ‘Love talks with better knowledge, and knowledge with dearer love.’ (book=book=the-woodlanders&ch=44&p=57)

## The Worm Ouroboros, E. R. Eddison (1922): 1 kept of 7

- S: The fifth day, and the sixth and the seventh, they journeyed by the southern margin of a gravelly sea, made all of sand and gravel and no drop of water, yet ebbing and flowing alway with great waves as another sea doth, never standing still and never at rest. (book=book=the-worm-ouroboros&ch=10&p=5)
- S: In sum, thou art a brave man when it comes to roaring and swearing: a big bubber of wine, as men say to drink drunk is an ordinary matter with thee every day in the week; but I fear thou durst not fight. (book=book=the-worm-ouroboros&ch=11&p=61)
- S: Meantime, that delicate and simple melody mounted from height to height, until in a while it burned with all the fires of summer, burned as summer to the uttermost ember, fierce and compulsive in its riot of love and beauty. (book=book=the-worm-ouroboros&ch=13&p=36)
- S: All night long the thunder roared in sullen intermission, and all night long new banks of thundercloud swung together and parted and swung together again. (book=book=the-worm-ouroboros&ch=19&p=44)
- K: Kings and governors that do exult in strength and beauty and lustihood and rich apparel, showing themselves for awhile upon the stage of the world and open dominion of high heaven, what are they but the gilded summer fly that decayeth with the dying day? ([book=book=the-worm-ouroboros&ch=27&p=82](/read/?book=the-worm-ouroboros&ch=27&p=82))
- F: For so should there yet be hope. But in this horror of Nothing is neither hope nor life nor death nor sleep nor waking, forever. (book=book=the-worm-ouroboros&ch=28&p=53)
- S: Youth I have and some poor beauty. Wilt thou conjure those three dead men alive again that ye have slain? (book=book=the-worm-ouroboros&ch=32&p=86)

## The Wrong Letter, Walter S. Masterman (1926): 0 kept of 4

- S: Send one of your men for a doctor, then, the old woman is no good. There are plenty of them round here. Hurry, man, it may be life or death. (book=book=the-wrong-letter&ch=0&p=107)
- S: There are some men with treble voices who sing falsetto like a boy. We cannot take anything for granted. (book=book=the-wrong-letter&ch=0&p=282)
- S: Nothing, sir, but we can search all the furniture and books. (book=book=the-wrong-letter&ch=3&p=24)
- P: A woman can imitate a man’s voice as a man can a woman’s. (book=book=the-wrong-letter&ch=11&p=80)

## Theodore Savage, Cicely Hamilton (1922): 1 kept of 1

- K: If the human animal must fight—and nothing seems to stop it—it should kill off its scientific men. ([book=book=theodore-savage&ch=3&p=13](/read/?book=theodore-savage&ch=3&p=13))

## There Is Confusion, Jessie Redmon Fauset (1924): 2 kept of 7

- S: Nature and God alike, instead of being disconcerted at this utter contravention of the laws of man, presented each couple with numerous children. (book=book=there-is-confusion&ch=4&p=12)
- D: H’m child, wouldn’t you do anything to get away f’um hard work, an’ ugly cloes an’ bills? Some w’ite folks has it most as bad as us poor colored people. (book=book=there-is-confusion&ch=7&p=13)
- P: Love is the most natural and ordinary thing in the world. (book=book=there-is-confusion&ch=11&p=14)
- K: Love is a wonderful, rare thing, very beautiful, very sweet, but you can do without it. ([book=book=there-is-confusion&ch=11&p=15](/read/?book=there-is-confusion&ch=11&p=15))
- F: People—the people one knows never do that sort of thing. (book=book=there-is-confusion&ch=24&p=101)
- S: All about stretched only sky, earth, and in the distance rows of trees rimming their pasture. (book=book=there-is-confusion&ch=26&p=6)
- K: There is nothing like humor to speed the wheels of life. ([book=book=there-is-confusion&ch=35&p=2](/read/?book=there-is-confusion&ch=35&p=2))

## These Old Shades, Georgette Heyer (1926): 1 kept of 4

- S: What is it that I am not to do, and why will you never sleep again? (book=book=these-old-shades&ch=5&p=40)
- K: It is a vulgarity. There are many sins, ma belle, but only one that is unforgivable. That is vulgarity. ([book=book=these-old-shades&ch=12&p=42](/read/?book=these-old-shades&ch=12&p=42))
- S: There are so many grand people coming, and everyone is so busy. (book=book=these-old-shades&ch=23&p=29)
- F: A certain cynicism, born of the life she has led; a streak of strange wisdom; the wistfulness behind the gaiety; sometimes fear; and nearly always the memory of loneliness that hurts the soul. (book=book=these-old-shades&ch=26&p=107)

## Through the Brazilian Wilderness, Theodore Roosevelt (1914): 1 kept of 16

- P: Every effort is made to teach the people at large by practical demonstration in the open field the lessons thus learned in the laboratory. (book=book=through-the-brazilian-wilderness&ch=0&p=59)
- P: There are other snakes, however, of which the mussurama is perhaps the best example, which are very good captives, and at the same time very fearless, showing a complete indifference not only to being observed but to being handled when they are feeding. (book=book=through-the-brazilian-wilderness&ch=0&p=81)
- S: Evidently in this one locality the habit of at least occasional man-eating has become chronic with a species which elsewhere is the most cowardly, and to man the least dangerous, of all the big cats. (book=book=through-the-brazilian-wilderness&ch=0&p=135)
- S: Every hawk, cat, or man must see it; no one can help seeing it. (book=book=through-the-brazilian-wilderness&ch=0&p=159)
- S: There is one long street. The one-story, daub-and-wattle houses have low eaves and steep sloping roofs of palm-leaves or of split palm-trunks. Under one or two old but small trees there are rude benches; and for a part of the length of the street there is a rough stone sidewalk. (book=book=through-the-brazilian-wilderness&ch=1&p=99)
- S: There are mines; there is waterpower; there is abundance of rich soil. The country will soon be opened by rail. (book=book=through-the-brazilian-wilderness&ch=3&p=5)
- S: It is a valiant and truculent little beast, nevertheless, and if given the chance will bite a piece the size of a teacup out of either man or dog. It is found singly or in small parties, feeds on roots, fruits, grass, and delights to make its home in hollow logs. (book=book=through-the-brazilian-wilderness&ch=3&p=52)
- S: It is readily accessible, it offers an almost virgin field for work, and the life would be healthy as well as delightfully attractive. The man should have a steam-launch. (book=book=through-the-brazilian-wilderness&ch=3&p=114)
- S: An immense amount will be done in education; using the word education in its broadest and most accurate sense, as applying to both mind and spirit, to both the child and the man. (book=book=through-the-brazilian-wilderness&ch=4&p=93)
- S: Wawasa and burity palms, cecropias, huge figs, feathery bamboos, strange yellow-stemmed trees, low trees with enormous leaves, tall trees with foliage as delicate as lace, trees with buttressed trunks, trees with boles rising smooth and straight to lofty heights, all woven together by a tangle of vines, crowded down to the edge of the river. (book=book=through-the-brazilian-wilderness&ch=4&p=113)
- S: It is a fine country for settlement. The heat is great at noon; but the nights are not uncomfortable. (book=book=through-the-brazilian-wilderness&ch=5&p=12)
- S: Anything approaching fair weather always put our men in good spirits; and the muleteers squatted in a circle, by a fire near a pile of packs, and listened to a long monotonously and rather mournfully chanted song about a dance and a love-affair. (book=book=through-the-brazilian-wilderness&ch=5&p=157)
- S: At this season it is a country in which writing, taking photographs, and preparing specimens are all works of difficulty, at least so far as concerns preserving and sending home the results of the labor; and a man’s clothing is never really dry. (book=book=through-the-brazilian-wilderness&ch=5&p=158)
- K: Travelling through a wild country where there is little food for man or beast is beset with difficulties almost inconceivable to the man who does not himself know this kind of wilderness, and especially to the man who only knows the ease of civilization. ([book=book=through-the-brazilian-wilderness&ch=6&p=30](/read/?book=through-the-brazilian-wilderness&ch=6&p=30))
- S: It is a beautiful city, nearly under the equator. But it is not merely beautiful. The docks, the dredging operations, the warehouses, the stores and shops, all tell of energy and success in commercial life. (book=book=through-the-brazilian-wilderness&ch=9&p=72)
- S: There are cavalry stables, where lights burn all night long to protect the horses from the vampire bats. The parks, the rows of palms and mango-trees, the open-air restaurants, the gay life under the lights at night, all give the city its own special quality and charm. (book=book=through-the-brazilian-wilderness&ch=9&p=73)

## Through the Looking-Glass, Lewis Carroll (1871): 1 kept of 1

- K: Never mind what they all say, my dear, but take a return-ticket every time the train stops. ([book=book=through-the-looking-glass&ch=2&p=20](/read/?book=through-the-looking-glass&ch=2&p=20))

## Thuvia, Maid of Mars, Edgar Rice Burroughs (1920): 0 kept of 2

- S: All that night and the following day and the second night they rode toward the northeast. (book=book=thuvia-maid-of-mars&ch=10&p=81)
- S: Fight, man! Fight as never man fought before. All that remains to us is to die fighting. (book=book=thuvia-maid-of-mars&ch=13&p=86)

## Tombstone, Walter Noble Burns (1927): 0 kept of 3

- S: All were stalwart blond men, the family resemblance strong in every face, all plainly whelped in the same lion’s litter. (book=book=tombstone&ch=2&p=41)
- S: A baile every night. Good hard liquor. You and these hombres of yours will have one high old time. (book=book=tombstone&ch=5&p=47)
- S: Now’s a good time to do it. We are all alone, man to man. Get out your gun and get to work. (book=book=tombstone&ch=12&p=8)

## Tragedy at Ravensthorpe, J. J. Connington (1927): 0 kept of 4

- S: All rot, you know. Nobody believes in it, really. But it’s quite an old-established tradition round about here. (book=book=tragedy-at-ravensthorpe&ch=0&p=184)
- S: All we have to do is to get the light in the room switched off, and the thing’s as good as done. (book=book=tragedy-at-ravensthorpe&ch=1&p=65)
- S: Nobody need know exactly what happened; and then we’ll be all right. If this story comes out, all our little family bickerings will be common talk; and one doesn’t want that. (book=book=tragedy-at-ravensthorpe&ch=5&p=67)
- S: All you have to do is to stick to your post there until you’re relieved. It’ll only be a matter of ten minutes or so. Don’t make the slightest sound unless anything goes wrong. (book=book=tragedy-at-ravensthorpe&ch=12&p=19)

## Typhoon, Joseph Conrad (1896): 0 kept of 1

- S: There are on sea and land such men thus fortunate—or thus disdained by destiny or by the sea. (book=book=typhoon&ch=0&p=91)

## Understood Betsy, Dorothy Canfield Fisher (1916): 0 kept of 1

- S: Never you mind, you’ll have some good times again, now. (book=book=understood-betsy&ch=7&p=3)

## Unnatural Death, Dorothy L. Sayers (1927): 1 kept of 10

- S: Do carry on. Have something to drink. It’s a poor heart that never rejoices. And begin right at the beginning, if you will, please. (book=book=unnatural-death&ch=1&p=26)
- S: Looks like the old, old story. Take care of that bottle, old man, it may have fingerprints on it. (book=book=unnatural-death&ch=6&p=114)
- S: Nothing. It appears to be in astonishingly good preservation, thanks to this admirable oak-tree. The stalwart oak—for so many centuries Britain’s bulwark against the invader! Heart of oak are our ships—not hearts, by the way, as it is usually misquoted. (book=book=unnatural-death&ch=6&p=117)
- S: Nothing wrong there, and no history of doping or anything. The prescription is a very mild one, and couldn’t possibly be fatal to anybody. (book=book=unnatural-death&ch=8&p=33)
- S: Never say die. And you must be tired to death. Take the day off and go to bed. (book=book=unnatural-death&ch=12&p=22)
- P: Always start the day with a pint of bitter, sir. (book=book=unnatural-death&ch=13&p=19)
- S: It’s got to be just everything to one. It’s wonderful the way it seems to colour all one’s thoughts. Instead of being centred in oneself, one’s centred in the other person. That’s what Christian love means—one’s ready to die for the other person. (book=book=unnatural-death&ch=17&p=41)
- N: There is nothing good or evil save in the will. (book=book=unnatural-death&ch=21&p=0)
- S: Always like it when somethin’ happens. My worst suspicions are goin’ to be justified. That always makes one feel so important and virtuous, don’t you think? (book=book=unnatural-death&ch=21&p=83)
- K: In those last weeks or hours of pain and unconsciousness, the soul may be undergoing some necessary part of its pilgrimage on earth. It isn’t our business to cut it short. Who are we to take life and death into our hands? ([book=book=unnatural-death&ch=21&p=116](/read/?book=unnatural-death&ch=21&p=116))

## Veiled Women, Marmaduke Pickthall (1913): 0 kept of 7

- S: Whatever may have happened—I mean whatever influences have been brought to bear—those people cannot hurt you now, or even reach you. (book=book=veiled-women&ch=3&p=22)
- S: Every one of all those women used strong scent, and the smoke of divers kinds of incense dimmed the air. (book=book=veiled-women&ch=8&p=6)
- S: All watched the screen. Up leapt an eerie note, sustained till it became a terror to the ear, when all at once it broke into a shower of trills like impish laughter. (book=book=veiled-women&ch=8&p=11)
- P: A woman’s life is of the feelings which are dulled, not quickened, by extensive interests. Their men too suffer, growing superficial, flippant, without depth of character. (book=book=veiled-women&ch=10&p=25)
- S: There is a wall between the women and the man more real than the mabeyn screen which man erected. (book=book=veiled-women&ch=13&p=40)
- S: Where are these balls at which distinguished women fling aside all shame? We have been to dances, but the women there are base and ribald, showing none of that refinement in depravity which charms the mind in writings of this country. (book=book=veiled-women&ch=16&p=15)
- S: There is no order kept except among the soldiers. All trade, all enterprise is at a standstill, and every public undertaking goes to ruin. Already all the people hate Arâbi. (book=book=veiled-women&ch=29&p=27)

## Vikram and the Vampire, Richard F. Burton (1870): 0 kept of 9

- L: To die, O man, is a passing pain; to be poor is an interminable anguish. Surely our present lot is the penalty of some great crime committed by us in a past state of being. Callest thou this state life? (book=book=vikram-and-the-vampire&ch=0&p=66)
- L: Never despair, O man! when woman’s spite / Detests thy name and sickens at thy sight: / Sometimes her heart shall learn to love thee more / For the wild hatred which it felt before, etc. (book=book=vikram-and-the-vampire&ch=2&p=85)
- L: Wisdom is exemption from attachment, and affection for children, wife, and home. (book=book=vikram-and-the-vampire&ch=2&p=95)
- L: Hate being a sister excitement will easily become, if man has wit enough to effect the change, love; and hate-love may perhaps last a little longer than love-love. (book=book=vikram-and-the-vampire&ch=2&p=141)
- L: For perfect love is perfect happiness, and the only perfection of man; and what is a demon but a being without love? And what makes man’s love truly divine, is the fact that it is bestowed upon such a thing as woman. (book=book=vikram-and-the-vampire&ch=2&p=153)
- L: Courage is tried in war; integrity in the payment of debt and interest; friendship in distress; and the faithfulness of a wife in the day of poverty. (book=book=vikram-and-the-vampire&ch=6&p=15)
- L: Of all precious things, knowledge is the most valuable; other riches may be stolen, or diminished by expenditure, but knowledge is immortal, and the greater the expenditure the greater the increase; it can be shared with none, and it defies the power of the thief. (book=book=vikram-and-the-vampire&ch=6&p=58)
- L: There are four different characters in the world: he who perfectly obeys the commands; he who practises the commands, but follows evil; he who does neither good nor evil; and he who does nothing but evil. (book=book=vikram-and-the-vampire&ch=7&p=33)
- L: Even the faces of the people are white; the men are white when not painted blue, the women are whiter, and the children are whitest: these indeed often have white hair. (book=book=vikram-and-the-vampire&ch=11&p=7)

## Vile Bodies, Evelyn Waugh (1930): 0 kept of 7

- S: Nothing has been omitted that would contribute to the meticulous accuracy of every detail. (book=book=vile-bodies&ch=8&p=70)
- S: It’s always good to work in a little atmosphere like that. Gives more educational value. Besides we hire the horses by the day so we might as well get all we can out of them while they’re here. (book=book=vile-bodies&ch=8&p=89)
- S: Never you mind, dearie, luck’ll turn one day. Well, now, how can we all fit in? (book=book=vile-bodies&ch=9&p=31)
- S: All you want to do is to brake right down to forty or forty-five at the white cottage, then rev. up opposite the pub and get straight away in second on the near side of the road. A child could do it. (book=book=vile-bodies&ch=9&p=62)
- S: Always a pew and a drink for old friends. So long everybody. (book=book=vile-bodies&ch=9&p=214)
- S: You must lie quiet or you’ll never get well. Everything’s quite all right. There’s nothing to worry about. Nothing at all. (book=book=vile-bodies&ch=11&p=235)
- S: Come all to church, good people; good people come to church. (book=book=vile-bodies&ch=12&p=123)

## Waverley, Walter Scott (1814): 3 kept of 4

- N: All those idle thoughts and fantasies, / Devices, dreams, opinions unsound, / Shows, visions, soothsays, and prophecies, / And all that feigned is, as leasings, tales, and lies. (book=book=waverley&ch=12&p=52)
- K: There is mist on the mountain, and night on the vale, / But more dark is the sleep of the sons of the Gael. / A stranger commanded—it sunk on the land, / It has frozen each heart, and benumb’d every hand! ([book=book=waverley&ch=21&p=46](/read/?book=waverley&ch=21&p=46))
- K: There are mists too in the mental as well as the natural horizon, to conceal what is less pleasing in distant objects, and there are happy lights, to stream in full glory upon those points which can profit by brilliant illumination. ([book=book=waverley&ch=28&p=5](/read/?book=waverley&ch=28&p=5))
- K: Love will subsist on wonderfully little hope, but not altogether without it. ([book=book=waverley&ch=53&p=23](/read/?book=waverley&ch=53&p=23))

## Wet Magic, E. Nesbit (1913): 0 kept of 4

- S: There is always a good deal of straw and torn paper and dust at this end of the village, and bits of dirty rag, and old boots and tins are found under the hedges where flowers ought to be. (book=book=wet-magic&ch=2&p=30)
- S: All these rocks are made of books really, and they exude learning from every crack. We cover them up with anemones and seaweed and pretty things as well as we can, but the learning will leak out. (book=book=wet-magic&ch=5&p=118)
- S: All is yours. Only beware that you do not touch the sky. If once profane hands touch the sky the whole heaven is overwhelmed. (book=book=wet-magic&ch=6&p=83)
- S: The rest will be easy and beautiful. We shall never forget you, and your hearts will remember us, though your minds must forget. (book=book=wet-magic&ch=11&p=87)

## When the World Shook, H. Rider Haggard (1919): 6 kept of 16

- S: Do we, I wonder, really understand that there are millions and billions of these alloys, so many indeed that Nature, or whatever is behind Nature, never uses the same twice over? (book=book=when-the-world-shook&ch=0&p=22)
- K: For if one had real faith one would always persevere, knowing that in every work undertaken with high aim, there is an element of nobility, however humble and unrecognised that work may seem to be. ([book=book=when-the-world-shook&ch=0&p=29](/read/?book=when-the-world-shook&ch=0&p=29))
- K: It is easy to make money on a rising market, but when it is falling the matter is very different. ([book=book=when-the-world-shook&ch=0&p=58](/read/?book=when-the-world-shook&ch=0&p=58))
- S: In that event everything would be at our disposal and we, with all our belongings, should become taboo, holy, not to be touched. None would attempt to harm us, nothing should be stolen under penalty of death. (book=book=when-the-world-shook&ch=6&p=14)
- S: It is the light of the Underworld which we know how to use. The earth is full of light, which is not wonderful, is it, seeing that its heart is fire? (book=book=when-the-world-shook&ch=13&p=56)
- S: Of these kings there must have been quite fifty, men of all colours and of various types, white men, black men, yellow men, red men. (book=book=when-the-world-shook&ch=15&p=6)
- S: Nothing, except that you must find your wife before you love again, and before I love again I must find him whom I wish to be my husband. (book=book=when-the-world-shook&ch=15&p=76)
- S: Sleep induced by secret arts is not death, and during that sleep the I within might wander and inhabit other shapes, because it is forbidden to be idle. Moreover, what seems to be death may not be death, only another form of sleep from which the I awakes again upon the world. (book=book=when-the-world-shook&ch=16&p=128)
- D: All think one woman beautiful when no other woman there. (book=book=when-the-world-shook&ch=17&p=95)
- K: Whatever else is false, at least the stars in their motions can never die. ([book=book=when-the-world-shook&ch=20&p=27](/read/?book=when-the-world-shook&ch=20&p=27))
- F: What man has always willed of woman—herself, body and soul. (book=book=when-the-world-shook&ch=21&p=40)
- K: What is the use of showing miracles to a man who could always work a bigger one himself? ([book=book=when-the-world-shook&ch=21&p=57](/read/?book=when-the-world-shook&ch=21&p=57))
- K: Life passes like breath fading from a mirror. So should all talk who breathe beneath the sun. ([book=book=when-the-world-shook&ch=22&p=83](/read/?book=when-the-world-shook&ch=22&p=83))
- S: Women do not sleep for two hundred thousand years. Women do not take dream journeys to the stars. Women do not make the dead past live again before the watcher’s eyes. (book=book=when-the-world-shook&ch=22&p=92)
- S: The love of man may avert the massacre of men. I hope so with all my heart. (book=book=when-the-world-shook&ch=22&p=129)
- K: It is a long road and the climb is steep, but at last it leads to the light of the blessed sun, nor are there any pitfalls in the path. ([book=book=when-the-world-shook&ch=23&p=118](/read/?book=when-the-world-shook&ch=23&p=118))

## While the Billy Boils, Henry Lawson (1896): 2 kept of 9

- S: Every time the cow kicks, a burr or a grass-seed or a bit of something else falls into the milk, and the boy drowns these things with a well-directed stream—on the principle that what’s out of sight is out of mind. (book=book=while-the-billy-boils&ch=9&p=15)
- S: It is not rainproof, but shearers do not work in rainy weather; shearing even slightly damp sheep is considered the surest and quickest way to get the worst kind of rheumatism. The floor is covered with rubbish from the roof, and here and there lies a rusty pair of shears. (book=book=while-the-billy-boils&ch=13&p=5)
- S: Time to turn in. It is very dark inside and bright moonlight without; every crack seems like a ghost peering in. Some of the men will roll up their swags on the morrow and depart; some will take another day’s spell. It is all according to the tucker. (book=book=while-the-billy-boils&ch=13&p=42)
- K: Nearly every man the traveller meets in the bush is about as dirty and ragged as himself, and just about as hard up; but in the city nearly every man the poor unemployed meets is a dude, or at least, well dressed, and the unemployed feels dirty and mean and degraded by the contrast—and despised. ([book=book=while-the-billy-boils&ch=27&p=13](/read/?book=while-the-billy-boils&ch=27&p=13))
- P: It is always the same where there is no competition. (book=book=while-the-billy-boils&ch=28&p=1)
- S: There is nothing to see, however, and not a soul to meet. You might walk for twenty miles along this track without being able to fix a point in your mind, unless you are a bushman. (book=book=while-the-billy-boils&ch=29&p=57)
- S: Whatever will me and the children do? Whatever will I do? Whatever will I do? My God! (book=book=while-the-billy-boils&ch=35&p=36)
- S: There’s a blessed lot of tommyrot about dead people in this world—a lot of damned old-woman nonsense. There’s more sympathy wasted over dead and rotten skunks than there is justice done to straight, honest-livin’ chaps. (book=book=while-the-billy-boils&ch=49&p=35)
- K: There is something sad and pathetic about that old practical joke—as indeed there is with all bush jokes. There seems a quiet sort of sadness always running through outback humour—whether alleged or otherwise. ([book=book=while-the-billy-boils&ch=50&p=11](/read/?book=while-the-billy-boils&ch=50&p=11))

## White Fang, Jack London (1906): 1 kept of 7

- S: Life is an offence to it, for life is movement; and the Wild aims always to destroy movement. (book=book=white-fang&ch=0&p=4)
- S: At midday the sky to the south warmed to rose-colour, and marked where the bulge of the earth intervened between the meridian sun and the northern world. (book=book=white-fang&ch=1&p=0)
- S: Life had become too populous. There were so many of the man-animals, men, women, and children, all making noises and irritations. (book=book=white-fang&ch=8&p=59)
- S: There is no getting away from it. There it stands, on its two hind legs, club in hand, immensely potential, passionate and wrathful and loving, god and mystery and power all wrapped up and around by flesh that bleeds when it is torn and that is good to eat like any flesh. (book=book=white-fang&ch=9&p=3)
- S: No effort of faith is necessary to believe in such a god; no effort of will can possibly induce disbelief in such a god. (book=book=white-fang&ch=9&p=3)
- K: With the simpler creatures, good and bad are things simply understood. The good stands for all things that bring easement and satisfaction and surcease from pain. Therefore, the good is liked. The bad stands for all things that are fraught with discomfort, menace, and hurt, and is hated accordingly. ([book=book=white-fang&ch=15&p=15](/read/?book=white-fang&ch=15&p=15))
- S: Never mind, father. It is good discipline. White Fang will have to learn many things, and it’s just as well that he begins now. He’ll adjust himself all right. (book=book=white-fang&ch=21&p=30)

## Whose Body?, Dorothy L. Sayers (1923): 1 kept of 7

- S: Wonderful what a little nip’ll do in case of need, and the less you’re used to it the more good it does you. Hope your girl is a sensible young woman, what? Nuisance to have women faintin’ and shriekin’ all over the place. (book=book=whose-body&ch=0&p=63)
- S: Always at your service. Ring me up any time of the day or night. (book=book=whose-body&ch=3&p=152)
- S: Every line of inquiry seems to peter out. It’s awfully exciting up to a point, you know, and then nothing comes of it. (book=book=whose-body&ch=6&p=141)
- S: The knowledge of good and evil is a phenomenon of the brain, and is removable, removable, removable. The knowledge of good and evil is removable. (book=book=whose-body&ch=7&p=31)
- S: Cummings: That’s it; there you are! But what’s a man to do with a nagging fool of a wife and a blasted scientific doctor for a governor, as sits up all night cutting up dead bodies and experimenting with frogs? (book=book=whose-body&ch=8&p=66)
- S: Whoever goes won’t get there in time. Sugg’s as good as another. (book=book=whose-body&ch=11&p=74)
- K: The really essential factors of success in any undertaking are money and opportunity, and as a rule, the man who can make the first can make the second. ([book=book=whose-body&ch=12&p=9](/read/?book=whose-body&ch=12&p=9))

## William—An Englishman, Cicely Hamilton (1919): 2 kept of 4

- K: It is a mistake to suppose that either nations or individuals will necessarily like the people they see most of; if you must know a man in order to love him, you seldom hate a man with whom you have not acquaintance. ([book=book=william-an-englishman&ch=1&p=10](/read/?book=william-an-englishman&ch=1&p=10))
- S: It is beautiful to sit here together and dream and forget the world—but is it a preparation for the life we are to lead? Is it a preparation for our work? (book=book=william-an-englishman&ch=3&p=18)
- S: Never mind—you will have a very good honeymoon with us and you will very soon be able to go back to England. (book=book=william-an-englishman&ch=7&p=25)
- K: There is, and always will be, the self-centred temperament that can shut its eyes to the fact and tread the pathways of the paradise of fools, even if it treads them alone; but on the whole humanity is reasonable and, given a fact, however surprising and savagely unpleasant, accepts it because it must. ([book=book=william-an-englishman&ch=14&p=0](/read/?book=william-an-englishman&ch=14&p=0))

## Wired Love, Ella Cheever Thayer (1880): 2 kept of 4

- S: What is the cause? You never used to be busy always, you know! (book=book=wired-love&ch=6&p=53)
- K: Love, it is said, is blind. So, to some things, perhaps, it is, but never to a rival. ([book=book=wired-love&ch=9&p=119](/read/?book=wired-love&ch=9&p=119))
- S: What is the use of a fellow falling in love with a girl that every other fellow is sure to fall in love with too, you know? (book=book=wired-love&ch=11&p=6)
- K: Love brings the most intense sorrows, the keenest joys of life. But there must always be some lives, into which comes only the sadness, and none of the bliss, of loving. ([book=book=wired-love&ch=14&p=172](/read/?book=wired-love&ch=14&p=172))

## With Edged Tools, Henry Seton Merriman (1894): 27 kept of 51

- K: Nothing succeeds like the success that knows how to draw a crowd. ([book=book=with-edged-tools&ch=0&p=18](/read/?book=with-edged-tools&ch=0&p=18))
- K: A man who never makes mistakes never makes anything else either. ([book=book=with-edged-tools&ch=1&p=0](/read/?book=with-edged-tools&ch=1&p=0))
- K: Youth has the upper hand in these cases, for life is a larger thing when we are young. As we get on in years, our eggs, to use a homely simile, have a way of accumulating into one basket. ([book=book=with-edged-tools&ch=2&p=2](/read/?book=with-edged-tools&ch=2&p=2))
- S: Two men with absolutely nothing in common—no taste, no past, no kinship—nothing but the future. Such men as Fate loves to bring together for her own strange purposes. What these purposes are none of us can tell. Some hold that Fate is wise. (book=book=with-edged-tools&ch=6&p=1)
- P: It is not, of course, for a poor limited masculine mind to utter heresies regarding the great question of woman’s rights. But as things stand at present, as, in fact, the forenamed rights are today situated, women have not found comprehension of the dual life. (book=book=with-edged-tools&ch=7&p=1)
- P: The dual life is led solely by men, and until women have found out its full compass and meaning, they can never lead in the world. (book=book=with-edged-tools&ch=7&p=1)
- P: There is the public life and the private; and the men who are most successful in the former are the most exclusive in the latter. Women have only learned to lead one life; they must be all public or all private, there is no medium. (book=book=with-edged-tools&ch=7&p=2)
- K: Men are in the habit of associating in daily, almost hourly, intercourse with others who are never really their friends and are always held at a distance. ([book=book=with-edged-tools&ch=7&p=4](/read/?book=with-edged-tools&ch=7&p=4))
- P: Women cannot understand that part of a man’s life which brings him into daily contact with men whom he does not bring home to dinner. (book=book=with-edged-tools&ch=7&p=4)
- K: Men have carried through a brilliant campaign—a world-affecting scheme—side by side, working with one mind and one heart; and when the result has been attained they drop out of each other’s lives forever. ([book=book=with-edged-tools&ch=7&p=8](/read/?book=with-edged-tools&ch=7&p=8))
- S: There is a black night above the trees, and a blacker beneath. (book=book=with-edged-tools&ch=11&p=1)
- S: Whatever comes of this expedition of ours—if we fight like hell, as we probably shall, before it is finished—if we hate each other ever afterwards, that skin ought to remind us that we are much of a muchness. (book=book=with-edged-tools&ch=11&p=37)
- K: There is nothing that brings men so close to each other as a common grievance or a common danger. Men who find pleasure in the same game or the same pursuit are drawn together by a common taste; but in the indulgence of it there is sure to arise, sooner or later, a spirit of competition. ([book=book=with-edged-tools&ch=14&p=1](/read/?book=with-edged-tools&ch=14&p=1))
- S: Nothing. People in books would mount on a very high pinnacle of virtue and cast off Mr. Durnovo and all his works; but it is much more practical to make what use we can of him. That is a worldly-wise, nineteenth-century way of looking at it; we cannot do without him. (book=book=with-edged-tools&ch=14&p=15)
- P: There is something in man’s nature that inclines him sympathetically—almost respectfully—towards a mental inferior. Moreover, the feeling, whatever it may be, is rarely, if ever, found in women. A man does not openly triumph in victory, as do women. (book=book=with-edged-tools&ch=14&p=48)
- K: There is no power so subtle and so strong as that of association. We have learnt to associate mustard with beef, and therefore mustard shall be eaten with beef until the day when the lion shall lie down with the lamb. ([book=book=with-edged-tools&ch=15&p=1](/read/?book=with-edged-tools&ch=15&p=1))
- K: It is the little trifle that betrays the man, and not the larger issues of life in which we usually follow precedent. ([book=book=with-edged-tools&ch=15&p=25](/read/?book=with-edged-tools&ch=15&p=25))
- P: There are some women who become suddenly beautiful—not by the glory of a beautiful thought, not by the exaltation of a lofty virtue, but by the mere practical human flush. (book=book=with-edged-tools&ch=16&p=55)
- P: Men have an esprit de sexe as well as women. (book=book=with-edged-tools&ch=17&p=22)
- K: The best way to take the world is to wring it dry—not to try and convert it and make it better, but to turn its vices to account. That method has the double advantage of serving one’s purpose at the time, and standing as a warning later. ([book=book=with-edged-tools&ch=17&p=28](/read/?book=with-edged-tools&ch=17&p=28))
- K: No man can define a true leader; for one is too autocratic and the next too easily led; one is too quick-tempered, another too reserved. ([book=book=with-edged-tools&ch=19&p=37](/read/?book=with-edged-tools&ch=19&p=37))
- K: The only novelty is the human heart—Central Man. That is never stale, and there are depths still unexplored, heights still unattained, warm rivers of love, cold streams of hatred, and vast plains where strange motives grow. ([book=book=with-edged-tools&ch=19&p=43](/read/?book=with-edged-tools&ch=19&p=43))
- K: Since all that I can ever do for thee / Is to do nothing, may’st thou never see, / Never divine, the all that nothing costeth me. ([book=book=with-edged-tools&ch=20&p=0](/read/?book=with-edged-tools&ch=20&p=0))
- K: It is not, after all, the life that makes the man. There are gentle backwoodsmen, and ruffians among those who live in drawing-rooms. ([book=book=with-edged-tools&ch=20&p=14](/read/?book=with-edged-tools&ch=20&p=14))
- S: Good luck, and all that. Hope you will find all right at home. (book=book=with-edged-tools&ch=20&p=38)
- S: There is nothing to wait for. We are both orphans, and, fortunately, we are fairly well off. (book=book=with-edged-tools&ch=20&p=71)
- K: Who has lost all hope has also lost all fear. ([book=book=with-edged-tools&ch=21&p=0](/read/?book=with-edged-tools&ch=21&p=0))
- P: Women understand these things better than we do. They understand each other, and they seem to have a practical way of accepting human nature as it is which we never learn to apply to our fellow-men. (book=book=with-edged-tools&ch=21&p=1)
- P: Jocelyn Gordon could not do this; and all the advanced females in the world, all the blue stockings and divided skirts, all the wild women and those who pant for burdens other than children, will never bring it to pass that women can say such things. (book=book=with-edged-tools&ch=21&p=8)
- K: There is nothing so wearing as a constant suspense, a never-resting fear; and if a man knows that both may be relieved by a slight overindulgence he must be a strong man indeed if he can turn aside. ([book=book=with-edged-tools&ch=24&p=3](/read/?book=with-edged-tools&ch=24&p=3))
- K: To be a thorough villain one must possess, first of all, good health; secondly, untiring energy; and thirdly, a certain enthusiasm for wrongdoing for its own sake. Criminals of the first standard have always loved crime. ([book=book=with-edged-tools&ch=24&p=15](/read/?book=with-edged-tools&ch=24&p=15))
- K: There is something in the spring of human muscles unlike any other motive power; the power of thought may be felt even on the pole of a litter, and one thing that modern invention can never equal is the comfort of being carried on the human shoulder. ([book=book=with-edged-tools&ch=26&p=14](/read/?book=with-edged-tools&ch=26&p=14))
- K: There are times when a man may actually be afraid for the want of a woman, but that is usually for the want of one particular woman. ([book=book=with-edged-tools&ch=26&p=56](/read/?book=with-edged-tools&ch=26&p=56))
- K: The great secret of success in the world is to be different from other people and conceal the fact. ([book=book=with-edged-tools&ch=28&p=19](/read/?book=with-edged-tools&ch=28&p=19))
- F: The world never says the other sort of thing, one finds. (book=book=with-edged-tools&ch=28&p=59)
- S: It is not often that one has the opportunity of doing a good action to which even one’s dearest friend cannot attribute an ulterior motive. Who is that man over there? (book=book=with-edged-tools&ch=28&p=66)
- S: There is nothing like a woman’s instinct. Jocelyn spoke at once. (book=book=with-edged-tools&ch=29&p=46)
- P: There is no doubt that women have the power of enjoying the present to a greater degree than men. (book=book=with-edged-tools&ch=31&p=15)
- S: There is a fine romance in carrying our lady’s kerchief in an inner pocket, but there is something higher and greater and much more durable in the darning of a sock; for within the handkerchief there is chiefly gratified vanity, while within the sock there is one of those small infantile boots which have but little meaning for us. (book=book=with-edged-tools&ch=31&p=18)
- P: There are some men who deteriorate in the wilds, while others are better, stronger, finer creatures away from the luxury of civilisation and the softening influence of female society. (book=book=with-edged-tools&ch=32&p=7)
- K: The human heart has a singular way of seeing farther than its astute friend and coadjutor, the brain. It sometimes refuses to be filled with glee, when outward circumstances most distinctly demand that state. And at other times, when outward things are strong, not to say opaque, the heart is joyful, and we know not why. ([book=book=with-edged-tools&ch=34&p=69](/read/?book=with-edged-tools&ch=34&p=69))
- K: It seems that there is such a thing as a humdrum happiness in marriage. I have seen quite elderly people who seem still to take pleasure in each other’s society. ([book=book=with-edged-tools&ch=35&p=57](/read/?book=with-edged-tools&ch=35&p=57))
- S: There are a certain number of trinkets which have always been handed on from generation to generation. (book=book=with-edged-tools&ch=36&p=3)
- S: There was the gushing, fervent letter of the friend whose joy was not marred by the knowledge that a wedding present must necessarily follow. Those among one’s friends who are not called upon to offer a more substantial token of joy than a letter are always the most keenly pleased to hear the news of an engagement. (book=book=with-edged-tools&ch=36&p=7)
- K: Men do not want to love so much as to be loved. ([book=book=with-edged-tools&ch=36&p=13](/read/?book=with-edged-tools&ch=36&p=13))
- K: There was no reason why the young people should wait. And when there is no reason why the young people should wait, there is every reason why they should not do so. ([book=book=with-edged-tools&ch=36&p=16](/read/?book=with-edged-tools&ch=36&p=16))
- K: There is a time that comes as surely as death will come in the life of every beautiful woman—a time wherein she suddenly realises how trivial a thing her beauty is—how limited, how useless, how ineffectual! ([book=book=with-edged-tools&ch=40&p=12](/read/?book=with-edged-tools&ch=40&p=12))
- P: The man who never forgets himself before a woman is likely to be an absolute master of women. (book=book=with-edged-tools&ch=40&p=44)
- K, cut: The ways of Nature are past comprehension, and no man can say who sows the seed that crops up in strange places. ([book=book=with-edged-tools&ch=41&p=79](/read/?book=with-edged-tools&ch=41&p=79); from: The ways of Nature are past comprehension, and no man can say who sows the seed that crops up in strange places. The wind bloweth where it listeth, and none can tell what germs it bears.)
- K: There is no patience like that of expectation in an old heart. ([book=book=with-edged-tools&ch=43&p=12](/read/?book=with-edged-tools&ch=43&p=12))
- K: The battle between old age and a stubborn will is long. But old age wins. It never raises the siege. ([book=book=with-edged-tools&ch=43&p=13](/read/?book=with-edged-tools&ch=43&p=13))

## Within and Without, George MacDonald (1855): 4 kept of 13

- K: Of noise alone is born the inward sense / Of silence; and from action springs alone / The inward knowledge of true love and faith. ([book=book=within-and-without&ch=9&p=1](/read/?book=within-and-without&ch=9&p=1))
- F: Can poverty make one of two hearts cold, / And warm the other with the love of God? (book=book=within-and-without&ch=35&p=3)
- K: And should the twilight darken into night, / And sorrow grow to anguish, be thou strong; / Thou art in God, and nothing can go wrong / Which a fresh life-pulse cannot set aright. / That thou dost know the darkness, proves the light. ([book=book=within-and-without&ch=41&p=0](/read/?book=within-and-without&ch=41&p=0))
- P: Love me, beloved; the thick clouds lower; A sleepiness filleth the earth and air; The rain has been falling for many an hour; A weary look the summer doth wear: Beautiful things that cannot be so; Loveliness clad in the garments of woe. (book=book=within-and-without&ch=42&p=1)
- P: Love me, beloved; for one must lie Motionless, lifeless, beneath the sky; The pale stiff lips return no kiss To the lips that never brought love amiss; And the dark brown earth be heaped above The head that lay on the bosom of love. (book=book=within-and-without&ch=42&p=1)
- S: How fail to love a man so like thyself, / Whose manhood sought thy fainting womanhood? / I brought thee pine-boughs, rich in hanging cones, / But never white flowers, rubied at the heart. (book=book=within-and-without&ch=60&p=4)
- S: Love be with thee! yea God, for he is Love. / Thou wilt need love, even God’s, to give thee joy. (book=book=within-and-without&ch=64&p=1)
- S: Nay, nay, my child, the light of rising suns / Is on thee! Joy is with thee—God is Joy; / Peace to himself, and unto us deep joy; / Joy to himself, in the reflex of our joy. (book=book=within-and-without&ch=64&p=1)
- F: All, all that we know by the name of power, / Transcending it as intellect transcends / The stone upon the ground—it may be more, / For these are both created—thou creator, / Lonely, supreme. Now it is almost over, / My spirit’s journey through this strange sad world; / This part is done, whatever cometh next. (book=book=within-and-without&ch=66&p=10)
- K: Each time we smell the autumn’s dying scent, / We know the primrose time will come again; / Not more we hope, nor less would soothe our pain. ([book=book=within-and-without&ch=67&p=0](/read/?book=within-and-without&ch=67&p=0))
- K: Work on. One day, beyond all thoughts of praise, / A sunny joy will crown thee with its rays; / Nor other than thy need, thy recompense. ([book=book=within-and-without&ch=67&p=1](/read/?book=within-and-without&ch=67&p=1))
- S: The soul that led a fairy life, athirst / For beauty only, passed into a woman’s: / In pain and tears was born the child-like need / For God, for Truth, and for essential Love. (book=book=within-and-without&ch=69&p=5)
- S: The stars are brilliant around a crescent moon, hanging halfway between the mountain and the zenith. Below lies a sea of vapour. Beyond rises a loftier pinnacle, across which is stretched a bar of cloud. Lily lies on the cloud, looking earnestly into the mist below. (book=book=within-and-without&ch=70&p=0)

## Wolf Solent, John Cowper Powys (1929): 4 kept of 18

- K: All history lies in selection. We can’t put in everything. We must put in only what’s got pith and sap and salt. ([book=book=wolf-solent&ch=2&p=55](/read/?book=wolf-solent&ch=2&p=55))
- S: All I know is that every one of those old books has its own atmosphere for me. (book=book=wolf-solent&ch=4&p=32)
- S: It is a sadness unlike all others, and has perhaps some mysterious connection with the swift, sudden recognition, by myriads and myriads of growing things, of the strange fatality that pursues all earthly life, whether clothed in flesh or clothed in vegetable fibre. (book=book=wolf-solent&ch=4&p=219)
- S: All about those white ankles and those white knees the greenness of the earth gathered—the greyness of the sky descended. (book=book=wolf-solent&ch=4&p=256)
- S: Of course, we know he wants to be the only man that any of the village-boys admire. It’s human nature—that’s what it is. These country clergymen are all the same. (book=book=wolf-solent&ch=5&p=4)
- S: Nothing beyond what everyone thinks sometimes; wild, crazy, outrageous nonsense! It must be her mother. That old trot must have come round, after all. (book=book=wolf-solent&ch=9&p=164)
- P: I only know from old experience that men never can be made to realize how susceptible women are except where they themselves are concerned. (book=book=wolf-solent&ch=10&p=94)
- S: Beauty as unusual as this was a high gift, like a poet’s genius, and ought to have the power of protecting a girl’s heart from the cruel inconstancies of love. (book=book=wolf-solent&ch=14&p=21)
- K: There is no reality but what the mind fashions out of itself. There is nothing but a mirror opposite a mirror, and a round crystal opposite a round crystal, and a sky in water opposite water in a sky. ([book=book=wolf-solent&ch=14&p=29](/read/?book=wolf-solent&ch=14&p=29))
- K: All the world over people say good night. They think it does something, I suppose. ([book=book=wolf-solent&ch=15&p=189](/read/?book=wolf-solent&ch=15&p=189))
- S: All other lovers in our position I know very well would be desperate to make love, to live together, to have a child; but here we are, in this field, perfectly content just to be side by side. (book=book=wolf-solent&ch=15&p=268)
- S: Our thoughts will always be able to find this silence. We shall always be able to reach each other with our thoughts, wherever we are. (book=book=wolf-solent&ch=15&p=291)
- S: All the sorrows in the world seemed incarnated in that face, all the oppressions that are done under the sun, all the outrages, all the wrongs! (book=book=wolf-solent&ch=19&p=96)
- S: Nature can right herself. Nature can justify herself. It’s these withdrawings and shirkings that do the harm! (book=book=wolf-solent&ch=19&p=130)
- S: You think your life is grand and devilish, when all you are is a silly old man with a boy’s death on your conscience. (book=book=wolf-solent&ch=20&p=262)
- K: Ay! the god of human sorrow is a man; but Love crucifies women. ([book=book=wolf-solent&ch=21&p=149](/read/?book=wolf-solent&ch=21&p=149))
- S: It is a new world! It is! It is! But it’s a beautiful world. (book=book=wolf-solent&ch=23&p=116)
- S: Death and Love! In those two alone lay the ultimate dignity of life. (book=book=wolf-solent&ch=24&p=203)

## Yashka, Maria Bochkareva (1919): 1 kept of 13

- S: All! all! all! High and low, you are all depraved. (book=book=yashka&ch=3&p=33)
- K: There is great satisfaction in helping a suffering human being. There is great reward in the gratitude of a man tortured with suffering whom one has saved. ([book=book=yashka&ch=6&p=79](/read/?book=yashka&ch=6&p=79))
- S: There is still hope that our comrades on the other side will come to our rescue. Only, every minute is precious. (book=book=yashka&ch=8&p=50)
- S: It is time to act. The time for talk is gone. Otherwise, it will be too late. Our country and freedom are perishing. (book=book=yashka&ch=9&p=102)
- S: I want women whose hearts are loyal, whose souls are pure, whose aims are high. With such women setting an example of self-sacrifice, you men will realize your duty in this grave hour! (book=book=yashka&ch=10&p=59)
- S: Surely you don’t like to see the poor people slaughtered for the sake of the few rich. Come, join our side, and let us all work for peace. (book=book=yashka&ch=10&p=109)
- S: Men will say that women are unfit for serious work, that they do not know how to carry through an enterprise and that they cannot help quarrelling. (book=book=yashka&ch=11&p=18)
- S: All night an argument raged between the three hundred loyal women and the mutineers. (book=book=yashka&ch=11&p=21)
- S: There is endless trouble. Every day, almost every hour, there come some impossible demands from the ranks. The front has lost almost all of its former strength. It is a farce, not war. (book=book=yashka&ch=12&p=126)
- S: Women are not like men. It is not customary for women to fight. (book=book=yashka&ch=15&p=57)
- S: How can you conclude peace without soldiers at the front? You are demobilizing the army already. You have got to make peace first and then let the men go home. (book=book=yashka&ch=16&p=27)
- S: All right, we will go. Come into the house. We will have tea and something to eat. (book=book=yashka&ch=16&p=160)
- S: All our chiefs are divided. Some are reputed to be monarchists. Others are said to be exploiters of the poor working people. (book=book=yashka&ch=19&p=51)

## Years of Grace, Margaret Ayer Barnes (1930): 1 kept of 10

- S: Nothing has happened, Jane. I’m very glad you haven’t read the book. It’s not at all a nice book for a child to read. (book=book=years-of-grace&ch=1&p=32)
- S: It is a splendid old song. And it always makes me think of rocking you to sleep. (book=book=years-of-grace&ch=5&p=66)
- S: Life shouldn’t be like this. Life shouldn’t force your hand. In moments of decision you should always be calm, untrammelled by circumstance. (book=book=years-of-grace&ch=24&p=45)
- S: It doesn’t do anybody any good for a man and woman who are in love with each other to go on sordidly living with people they don’t love. (book=book=years-of-grace&ch=49&p=60)
- S: Cicily’s always equal to any situation. She’s so much more dominating. Cicily’s one of the people you know will always come out on top. (book=book=years-of-grace&ch=55&p=4)
- P: A woman who takes a lover is always the underdog. (book=book=years-of-grace&ch=65&p=144)
- P: No woman is ever really happy trying to live with two men at once. And no woman is ever really happy without her marriage lines. (book=book=years-of-grace&ch=65&p=152)
- S: Women—good women—were getting divorced every day. Just as girls—good girls—were getting, well—gay, every night. (book=book=years-of-grace&ch=65&p=183)
- K: Love and fear, which always go hand in hand. When you love people, you are always really afraid—afraid of hurting them, afraid of disillusioning them, afraid of the spoken word which may upset the apple cart. ([book=book=years-of-grace&ch=66&p=24](/read/?book=years-of-grace&ch=66&p=24))
- S: Love, Jane, and sympathy, but never understanding. We must take our children’s ideas on faith. We can never make them our own. (book=book=years-of-grace&ch=80&p=21)

## Zuni Folktales, Frank Hamilton Cushing (1901): 0 kept of 16

- L: Is it not about time we should be going home? The stars must be all out. (book=book=zuni-folktales&ch=0&p=17)
- L: Witches are always jealous of the happiness and good fortune of others. (book=book=zuni-folktales&ch=0&p=74)
- L: There is small possibility of your regaining what you have forfeited—the love and affection of your wife. (book=book=zuni-folktales&ch=2&p=82)
- L: Only the rich ornaments worn by those who have many possessions are lacking to thee, O maiden mother. Wait a moment. We have keen eyes, and have gathered many valuable things—as such things, being small, though precious, are apt to be lost from time to time by men and maidens. (book=book=zuni-folktales&ch=3&p=21)
- L: There is none better in the whole country. Let me tell you what I will do. You don’t look very strong. You haven’t anything to cut the trees down with. (book=book=zuni-folktales&ch=4&p=23)
- L: Never open your eyes; if you do, the gods will teach you a lesson, and your poor old grandmother, too. (book=book=zuni-folktales&ch=4&p=177)
- L: It is the custom of our people and of all people, that they may possess dignity, that they may be the heads of households; therefore, young men and maidens marry and establish themselves in certain houses. (book=book=zuni-folktales&ch=7&p=38)
- L: Thou art but a mortal, and though thou might’st live on the roots of the trees and the bushes and plants that mature in autumn, yet surely in the winter time thou could’st not live, for my supply of milk will be withholden, and the fruits and the nuts will all be gone. (book=book=zuni-folktales&ch=8&p=24)
- L: The best thing that you can do is to go home and see your wife. (book=book=zuni-folktales&ch=13&p=91)
- L: There are children enough and to spare already. What in the world can we do with all of them, you fool? (book=book=zuni-folktales&ch=14&p=6)
- L: Now, there are two kinds of laugh with women. One of them is a very good sort of thing, and makes young men feel happy and conceited. The other kind is somewhat heartier, but makes young men feel depressed and very humble. (book=book=zuni-folktales&ch=23&p=8)
- L: Thou hast been a liar, and told a falsehood for every life thou hast taken in the world; therefore shall thou become a lying star, and each night thy guilt shall be seen of all men throughout the wide world. (book=book=zuni-folktales&ch=29&p=86)
- L: It is for this reason that ever since that time the medicine masters of that people never give cure without pay; never, for there is no virtue in medicine of no value. (book=book=zuni-folktales&ch=36&p=49)
- L: The first time our dance will come forth, and the second time our dance will come forth, and the third time our dance will come forth, but the fourth time our dance comes forth, it will happen as ye wish it. (book=book=zuni-folktales&ch=39&p=21)
- L: Never fear; I will wake thee at the right time. (book=book=zuni-folktales&ch=39&p=58)
- L: Make us a luncheon, and we will start early in the morning. We are swift runners and shall get there in one day; and the next day we will start back; and the next day, quite early, we will come home again with our mother. (book=book=zuni-folktales&ch=39&p=196)

## The books of the batch that gave no candidate

The finder proposed nothing from these: no line scored high enough to read (`MIN_SCORE`).

`the-bungalow-mystery`, `the-charing-cross-mystery`, `the-fall-of-robespierre`, `the-fifth-queen-crowned`, `the-hidden-staircase`, `the-man-from-the-clouds`, `the-middle-five`, `the-missing-chums`, `the-mystery-at-lilac-inn`, `the-night-land`, `the-playboy-of-the-western-world`, `the-secret-of-the-caves`, `the-secret-of-the-old-clock`, `the-secret-of-the-old-mill`, `the-shaving-of-shagpat`, `the-two-noble-kinsmen`, `the-well-of-the-saints`, `titus-andronicus`, `warlord-mars`.
