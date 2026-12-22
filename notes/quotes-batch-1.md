# Quotes from the library, batch 1 (December 1, 2026)

Release 269. The owner, November 29, 2026: "be exhaustive and do not limit number of quotes from each book", confirmed December 1. The rules are those of November 8, 2026 (notes/quotes.md): quality first, 10 to 60 words, standing alone, worth typing, no near duplicates, nothing published after 1930, no crude lines.

## The batch

`scripts/find-quotes.mjs --batch=1` (rule at the top of the script). A book is in the rule when it is on the site, from a Standard Ebooks edition, written in English (the edition names no translator), published in 1930 or earlier, not one of two gatherings set aside (`SKIP`: songs of many hands, and a translation from Middle English the edition does not flag), and had no quote on the site before this batch (`scripts/lib/quotes-batch-books.json` keeps that list fixed). The books in the rule are put in the order of their slugs; batch 1 is the first 250 of them.

- In the rule: 491 books; batch 1: 250, `a-bride-of-a-summers-day` to `the-bellamy-trial`.
- The finder proposed 1,974 candidates from them; after two rules found while reviewing (below), it proposes 1,842 from 214 books. Before that it had left out 5 lines as near duplicates of a quote on the site and 8 as near duplicates of another candidate.
- Every one of the 1,974 was read. Kept: 533 from 153 books; 531 from 152 since release 273 (below, **T**). Some were cut to the sentences that stand alone; a cut line is still the book's own words from the start of a sentence (or a line of verse) to the end of one.

Rules found while reviewing, now in the finder, so later batches keep them:

- A site collection (Poetry, Short Fiction, a set of stories) files every piece under the year of its earliest, so a piece may be later than 1930. Its lines are proposed only when its author died in 1930 or earlier (`src/_data/authorNotes.json`); one collection of this batch holds stories of the 1950s. Seventeen collections of the batch give none.
- *Pinocchio* is a translation from the Italian that its edition does not flag; the year of the translation is not in the data, so it gives none (`NO_CANDIDATES`).
- A line that opens a quotation with ‘ must close it.

## Why a line was left out

- **S** (985): needs its scene: it names a person or a place of the story, answers someone in it, or speaks of what happened there.
- **P** (164): plain: true, but a description or a commonplace, not worth typing on its own.
- **F** (99): a fragment: not a whole thought, or a question or reply that needs its other half.
- **G** (28): its purpose or its effect is to demean a group, or it is written in a caricature of a group's speech. By the rule of November 8, these lines are counted here and not listed.
- **X** (5): crude; not listed.
- **D** (16): dialect or misspelling so thick that it reads as a puzzle.
- **N** (15): a near duplicate: a quotation of another work (a proverb, the Bible, another poet), not this author's own line.
- **Q** (126): from a collection whose pieces may be later than 1930: its author died after 1930, or the data gives no year.
- **L** (2): a translation the edition does not flag, of a year the data does not give.
- **M** (1): opens a quotation that does not close within the line.
- **T** (2): kept at first, then taken off in release 273: *Right Ho, Jeeves* was first published in 1934, though its edition's colophon gave 1922 (scripts/find-quotes.mjs, NO_CANDIDATES).

Kept lines are marked **K**; a cut line gives the words kept. Each line has its reader link.

## A Bride of a Summer’s Day, Catherine Louisa Pirkis (1891): 0 kept of 2

- S: There is no time to be lost. Search must be made in all directions before night. (book=a-bride-of-a-summers-day&ch=2&p=11)
- P: It is a narrow and somewhat noisy thoroughfare of tall seven-storied houses that are let and sublet to all sorts and conditions of men. (book=a-bride-of-a-summers-day&ch=14&p=12)

## A Christmas Carol, Charles Dickens (1843): 3 kept of 5

- P: Every room above, and every cask in the wine-merchant’s cellars below, appeared to have a separate peal of echoes of its own. (book=a-christmas-carol&ch=0&p=100)
- K: There is nothing on which it is so hard as poverty; and there is nothing it professes to condemn with such severity as the pursuit of wealth! ([book=a-christmas-carol&ch=1&p=128](/read/?book=a-christmas-carol&ch=1&p=128))
- K: Will you decide what men shall live, what men shall die? It may be that, in the sight of Heaven, you are more worthless and less fit to live than millions like this poor man’s child. ([book=a-christmas-carol&ch=2&p=95](/read/?book=a-christmas-carol&ch=2&p=95))
- K: It is not that the hand is heavy, and will fall down when released; it is not that the heart and pulse are still; but that the hand was open, generous, and true; the heart brave, warm, and tender, and the pulse a man’s. ([book=a-christmas-carol&ch=3&p=82](/read/?book=a-christmas-carol&ch=3&p=82))
- S: Nothing is past hope, if such a miracle has happened. (book=a-christmas-carol&ch=3&p=99)

## A Fighting Man of Mars, Edgar Rice Burroughs (1930): 1 kept of 9

- S: Fierce and terrible as are all green men, there are few whose cruel natures and bloody exploits have horrified the minds of red men to such an extent as have the green hordes of Torquas. (book=a-fighting-man-of-mars&ch=1&p=54)
- P: What a beautiful city it must have been in its time! Even today, after all the ages that have passed since its broad avenues surged with the life of happy, prosperous throngs, its great palaces still stand in all their glorious splendor, that time and the elements have softened and mellowed, but not yet destroyed. (book=a-fighting-man-of-mars&ch=1&p=57)
- S: It is the other conditions which no man of honor could accept. (book=a-fighting-man-of-mars&ch=7&p=103)
- S: There are, perhaps, six hundred people in the city and there is not one who knows happiness. A hundred of us form the court of the jed; the others are slaves. As a matter of fact, we are all slaves, subject to every mad whim or caprice of the maniac who is our master. (book=a-fighting-man-of-mars&ch=7&p=106)
- S: There is always hope. Let him think that you have half persuaded us to accept the life of luxury and ease that he has offered as an alternative to death or torture, and that if you are given a little more time you may succeed. In the meantime we may be able to work out some plan of escape. (book=a-fighting-man-of-mars&ch=7&p=117)
- S: It is true that most of us meet violent death long before we reach old age, but there are some who pass the allotted span of life and others who do not care for themselves so well and these few constitute the physically old among us; evidently of such was the little old man who confronted us. (book=a-fighting-man-of-mars&ch=8&p=69)
- S: All the torpedoes in the rear, strung out in line, are attracted by the combined masses of all the blue protecting coverings of the entire fleet. (book=a-fighting-man-of-mars&ch=9&p=12)
- F: How might one thus burdened have time for thoughts of love? (book=a-fighting-man-of-mars&ch=12&p=84)
- K: There are emergencies in which the mind functions with inconceivable celerity. Perceptions are received, judgments arrived at and reason operates to a definite conclusion all so swiftly that the three acts appear simultaneous. ([book=a-fighting-man-of-mars&ch=16&p=0](/read/?book=a-fighting-man-of-mars&ch=16&p=0))

## A General History of the Pirates, Captain Charles Johnson (1724): 0 kept of 3

- P: Every man shall obey civil command; the captain shall have one full share and a half in all prizes; the master, carpenter, boatswain and gunner shall have one share and quarter. (book=a-general-history-of-the-pirates&ch=16&p=6)
- S: We warn all people, and particularly young people, against such sins as these. We wish, all may take warning by us. (book=a-general-history-of-the-pirates&ch=16&p=65)
- P: We are not without hope, that God has been savingly at work upon our souls. (book=a-general-history-of-the-pirates&ch=16&p=69)

## A Gentleman of Leisure, P. G. Wodehouse (1921): 5 kept of 7

- K: Inherited wealth, of course, does not make a young man nobler or more admirable; but the young man does not always know this. ([book=a-gentleman-of-leisure&ch=0&p=31](/read/?book=a-gentleman-of-leisure&ch=0&p=31))
- F: All you’ve got to do is to search about a bit. Good night. (book=a-gentleman-of-leisure&ch=1&p=96)
- K, cut: Most men who, either from choice or necessity, have knocked about the world for any length of time are more or less fatalists. ([book=a-gentleman-of-leisure&ch=12&p=0](/read/?book=a-gentleman-of-leisure&ch=12&p=0); from: Life, so grey yesterday, now appeared full of colour and possibilities. Most men who, either from choice or necessity, have knocked about the world for any length of time are more or less fatalists.)
- P: A man who is burgling a house for a bet does not usually do it in the company of a professional burglar well known to the police. (book=a-gentleman-of-leisure&ch=13&p=54)
- K: For pure discomfort there are few things in the world that can compete with the final rehearsals of an amateur theatrical performance at a country house. Every day the atmosphere becomes more heavily charged with restlessness and depression. ([book=a-gentleman-of-leisure&ch=17&p=50](/read/?book=a-gentleman-of-leisure&ch=17&p=50))
- K: In making love, as in every other branch of life, consistency is the quality most to be aimed at. To hedge is fatal. ([book=a-gentleman-of-leisure&ch=18&p=0](/read/?book=a-gentleman-of-leisure&ch=18&p=0))
- K, cut: A man’s first crime is, as a rule, a shockingly amateurish affair. ([book=a-gentleman-of-leisure&ch=23&p=20](/read/?book=a-gentleman-of-leisure&ch=23&p=20); from: A man’s first crime is, as a rule, a shockingly amateurish affair. Now and then, it is true, we find beginners forging with the accuracy of old hands or breaking into houses with the finish of experts.)

## A High Wind in Jamaica, Richard Hughes (1929): 4 kept of 8

- K: It is a fact that it takes experience before one can realise what is a catastrophe and what is not. Children have little faculty of distinguishing between disaster and the ordinary course of their lives. ([book=a-high-wind-in-jamaica&ch=4&p=9](/read/?book=a-high-wind-in-jamaica&ch=4&p=9))
- S: It is a very unpleasant place; sparsely inhabited, and covered with labyrinthine woods. The only food available is a kind of tree. There is also a species of bean which looks tempting: but it is deadly poison. (book=a-high-wind-in-jamaica&ch=7&p=3)
- S: There is little reason that one can see why it should not have happened to her five years earlier, or even five later; and none, why it should have come that particular afternoon. (book=a-high-wind-in-jamaica&ch=15&p=2)
- P: There is a sailor saying which includes a peck of dirt in the mariner’s monthly rations: but the children on the schooner must have often consumed far more. (book=a-high-wind-in-jamaica&ch=18&p=14)
- K: Never throw anything to windward except hot water or ashes. ([book=a-high-wind-in-jamaica&ch=19&p=25](/read/?book=a-high-wind-in-jamaica&ch=19&p=25))
- K: There is something much more frightening about a man who is tied up than a man who is not tied up—I suppose it is the fear he may get loose. ([book=a-high-wind-in-jamaica&ch=19&p=68](/read/?book=a-high-wind-in-jamaica&ch=19&p=68))
- K: It is the novelist who is concerned with facts, whose job it is to say what a particular man did do on a particular occasion: the lawyer does not, cannot be expected to go further than to show what the ordinary man would be most likely to do under presumed circumstances. ([book=a-high-wind-in-jamaica&ch=33&p=50](/read/?book=a-high-wind-in-jamaica&ch=33&p=50))
- S: We shall certainly end our lives in this place: nothing can now save us. But in a few years we should die in any case. In a few years the judge who condemned us, all men now living, will be dead. (book=a-high-wind-in-jamaica&ch=35&p=4)

## A Man Could Stand Up—, Ford Madox Ford (1926): 0 kept of 3

- F: Never marry, say; or never know the joy of childbearing: if it was a joy! (book=a-man-could-stand-up&ch=0&p=27)
- P: All through that country, if you awake at night you hear the sound, and always it appears supernatural. You know it is the miners, at the pit-face, hundreds and hundreds of feet down. (book=a-man-could-stand-up&ch=3&p=114)
- S: All the same, this is no place for you. Nor for me. This is a young man’s war. We’re old uns. (book=a-man-could-stand-up&ch=7&p=52)

## A Popular Schoolgirl, Angela Brazil (1920): 0 kept of 6

- P: If each of us tries to help the world instead of hindering it, think what an asset each one may be to the country! It’s really a tremendous honor to know that we can all take our part in the reconstruction of England. (book=a-popular-schoolgirl&ch=5&p=51)
- F: Is the man who loves you first always as good as gold? (book=a-popular-schoolgirl&ch=8&p=58)
- S: Only we’d all made up our minds to do our ‘bit’ in ‘after the war work,’ and it seems such a pity if we forget, and let the tone of the school drop—as it certainly has dropped lately. (book=a-popular-schoolgirl&ch=10&p=94)
- P: There are limits, of course. We can’t let all our time be frittered away by idle friends, but we can generally manage tactfully without offending them. (book=a-popular-schoolgirl&ch=18&p=10)
- P: We have learnt the value here of simple pleasures, we’ve enjoyed the moors and the flowers and the birds and the stars and all the beautiful things that Nature can give us. (book=a-popular-schoolgirl&ch=20&p=60)
- P: All the sacrifices we have made for each other have drawn us far closer as a family, and linked us up so that we ought never to be able to drift apart now, which might have happened if we had all been able just to pursue our own line. (book=a-popular-schoolgirl&ch=20&p=60)

## A Prefect’s Uncle, P. G. Wodehouse (1903): 1 kept of 1

- K, cut: Nobody ever wants to do anything except what they are not allowed to do. ([book=a-prefects-uncle&ch=4&p=0](/read/?book=a-prefects-uncle&ch=4&p=0); from: Nobody ever wants to do anything except what they are not allowed to do. Otherwise there is no explaining the friendship that arose between them.)

## A Strange Disappearance, Anna Katharine Green (1879): 1 kept of 2

- S: All the agony, the hopelessness, the love, the passion of those last few months flashed up in that word. (book=a-strange-disappearance&ch=13&p=7)
- K: What is there in some women’s look, some women’s touch that more than all beauty goes to the heart and subdues it. ([book=a-strange-disappearance&ch=15&p=32](/read/?book=a-strange-disappearance&ch=15&p=32))

## A Voyage to Arcturus, David Lindsay (1920): 18 kept of 38

- S: All these precautions are quite needless and beside the matter in hand, as you will immediately see for yourselves. My reputation demands, however, that other people who are not present would not be able to say afterward that trickery has been resorted to. (book=a-voyage-to-arcturus&ch=0&p=67)
- F: By means of it what we love already we love more, and what we don’t love at all we begin to love. (book=a-voyage-to-arcturus&ch=5&p=125)
- P: The world is good and pure, but many men are corrupt. (book=a-voyage-to-arcturus&ch=5&p=151)
- K: Which is best—to love two or three, or to love all? ([book=a-voyage-to-arcturus&ch=5&p=157](/read/?book=a-voyage-to-arcturus&ch=5&p=157))
- S: It’s always waltzing, and always in a hurry, but it never seems to get anywhere. (book=a-voyage-to-arcturus&ch=5&p=173)
- K: Nature is still fluid—not yet rigid—and matter is plastic. The will forks and sports incessantly, and thus no two creatures are alike. ([book=a-voyage-to-arcturus&ch=6&p=48](/read/?book=a-voyage-to-arcturus&ch=6&p=48))
- S: There is the solution. If you hold that drude to your organs for a good while, perhaps it will start the change, and perhaps nature will do the rest during the night. (book=a-voyage-to-arcturus&ch=8&p=109)
- S: Nature is all hammer blows with us. Nothing soft and gradual. (book=a-voyage-to-arcturus&ch=9&p=81)
- K: Men and animals go about in flocks. Originality is a lost habit. ([book=a-voyage-to-arcturus&ch=9&p=86](/read/?book=a-voyage-to-arcturus&ch=9&p=86))
- K: Life is life, all the world over, and one form is as good as another. ([book=a-voyage-to-arcturus&ch=10&p=21](/read/?book=a-voyage-to-arcturus&ch=10&p=21))
- K: There are enough easygoing men. Hard knocks are a good medicine for vicious hearts. ([book=a-voyage-to-arcturus&ch=10&p=54](/read/?book=a-voyage-to-arcturus&ch=10&p=54))
- K: We have been fools. So near the light all the time, and we never guessed it. Always buried in the past or future—systematically ignoring the present—and now it turns out that apart from the present we have no life at all. ([book=a-voyage-to-arcturus&ch=12&p=3](/read/?book=a-voyage-to-arcturus&ch=12&p=3))
- K: He who studies himself at all is ignoble. Only by despising soul as well as body can a man enter into true life. ([book=a-voyage-to-arcturus&ch=12&p=45](/read/?book=a-voyage-to-arcturus&ch=12&p=45))
- F: Inasmuch as a woman has ideal love, and cannot live for herself. Love for another is pleasure for the loved one, and therefore injurious to him. (book=a-voyage-to-arcturus&ch=12&p=47)
- K: Hatred is passion, and all passion springs from the dark fires of self. Do not hate pleasure at all, but pass it by on one side, calm and undisturbed. ([book=a-voyage-to-arcturus&ch=12&p=58](/read/?book=a-voyage-to-arcturus&ch=12&p=58))
- P: What is the criterion of pleasure? How can we always recognise it, in order to avoid it? (book=a-voyage-to-arcturus&ch=12&p=59)
- P: Who knows what any man can do? This man can do one thing, that man can do another. (book=a-voyage-to-arcturus&ch=12&p=67)
- S: There is nothing tragical in death, Tydomin, nor in life. There is only right and wrong. What arises from right or wrong action does not matter. We are not gods, constructing a world, but simple men and women, doing our immediate duty. (book=a-voyage-to-arcturus&ch=12&p=72)
- K: Where a bad tree thrives, a good tree will flourish. But where no tree at all can be found, nothing will grow. ([book=a-voyage-to-arcturus&ch=12&p=74](/read/?book=a-voyage-to-arcturus&ch=12&p=74))
- S: All that you see is born from pleasure, and moves on, from pleasure to pleasure. (book=a-voyage-to-arcturus&ch=12&p=82)
- K: Pride is a pleasure. To kill pleasure, we must attach ourselves to duty. While the mind is planning right action, it has no time to think of pleasure. ([book=a-voyage-to-arcturus&ch=12&p=117](/read/?book=a-voyage-to-arcturus&ch=12&p=117))
- S: Tone is existence, without which nothing at all can be. Symmetry and Numbers are the manner in which tones exist, one with another. Emotion is the movement of our soul toward the wonderful world that is being created. (book=a-voyage-to-arcturus&ch=15&p=147)
- S: Ugliness is old, stale life, while yours every night issues fresh from the womb of nature. (book=a-voyage-to-arcturus&ch=15&p=158)
- K: The thoughts become shapes, and people the world. This outer world, therefore, which is lying all around us, is not outside at all, as it happens, but inside. ([book=a-voyage-to-arcturus&ch=16&p=124](/read/?book=a-voyage-to-arcturus&ch=16&p=124))
- S: A woman is the other half of life, but a phaen is the whole of life. Moreover, when life becomes split into halves, something else has dropped out of it—something that belongs only to the whole. (book=a-voyage-to-arcturus&ch=16&p=136)
- K: Without love, every individual would be entirely self-centred and unable deliberately to act on others. Without love, there would be no sympathy—not even hatred, anger, or revenge would be possible. These are all imperfect and distorted forms of pure love. ([book=a-voyage-to-arcturus&ch=17&p=103](/read/?book=a-voyage-to-arcturus&ch=17&p=103))
- K: Life and love without feeling produce shallow, superficial natures. Feeling is the need of men to stretch out toward their creator. ([book=a-voyage-to-arcturus&ch=17&p=107](/read/?book=a-voyage-to-arcturus&ch=17&p=107))
- K: Without life there can be no love, and without love there can be no religious feeling. ([book=a-voyage-to-arcturus&ch=17&p=157](/read/?book=a-voyage-to-arcturus&ch=17&p=157))
- S: There are men there, and there are women there, but there are no men-women, as with you. (book=a-voyage-to-arcturus&ch=18&p=55)
- S: All laws are female. A true male is an outlaw—outside the law. (book=a-voyage-to-arcturus&ch=18&p=86)
- S: There is nothing female in them; they are showering out male sparks all the time. These sparks devour all the female particles rising from the earth. (book=a-voyage-to-arcturus&ch=18&p=92)
- S: Nature tickles your people into marriage, but it tortures us. (book=a-voyage-to-arcturus&ch=18&p=149)
- S: The life of an absolute male is fierce. An excess of life is dangerous to the body. How can it be anything else than torturing? (book=a-voyage-to-arcturus&ch=18&p=167)
- K: Love is that which is perfectly willing to disappear and become nothing, for the sake of the beloved. ([book=a-voyage-to-arcturus&ch=19&p=48](/read/?book=a-voyage-to-arcturus&ch=19&p=48))
- K: Men who live by laws and rules are parasites. Others shed their strength to bring these laws out of nothing into the light of day, but the law-abiders live at their ease—they have conquered nothing for themselves. ([book=a-voyage-to-arcturus&ch=19&p=103](/read/?book=a-voyage-to-arcturus&ch=19&p=103))
- S: Small, and overcrowded with men and women. With all those people, confusion would result but for orderly laws, and therefore the laws are of iron. (book=a-voyage-to-arcturus&ch=19&p=112)
- K: There is a climax, but when the climax has been reached, love if it still wants to ascend must turn to sacrifice. ([book=a-voyage-to-arcturus&ch=19&p=185](/read/?book=a-voyage-to-arcturus&ch=19&p=185))
- K: Love is a strong drink. Perhaps it is too strong for human beings. ([book=a-voyage-to-arcturus&ch=19&p=212](/read/?book=a-voyage-to-arcturus&ch=19&p=212))

## Agnes Grey, Anne Brontë (1847): 2 kept of 4

- S: Every blow that shakes it will serve to harden it against a future stroke; as constant labour thickens the skin of the hand, and strengthens its muscles instead of wasting them away: so that a day of arduous toil, that might excoriate a lady’s palm, would make no sensible impression on that of a hardy ploughman. (book=agnes-grey&ch=12&p=26)
- K: It is foolish to wish for beauty. Sensible people never either desire it for themselves or care about it in others. If the mind be but well cultivated, and the heart well disposed, no one ever cares for the exterior. ([book=agnes-grey&ch=16&p=2](/read/?book=agnes-grey&ch=16&p=2))
- F: All very judicious and proper, no doubt; but are such assertions supported by actual experience? (book=agnes-grey&ch=16&p=2)
- K: We are naturally disposed to love what gives us pleasure, and what more pleasing than a beautiful face—when we know no harm of the possessor at least? ([book=agnes-grey&ch=16&p=3](/read/?book=agnes-grey&ch=16&p=3))

## Alice Adams, Booth Tarkington (1921): 2 kept of 6

- K: Youth can’t know everything by being intelligent, and by the time you could understand the answer you’re asking for you’d know it, and wouldn’t need to ask. ([book=alice-adams&ch=1&p=23](/read/?book=alice-adams&ch=1&p=23))
- P: Youth really believes what is running water to be a permanent crystallization and sees time fixed to a point: some people have dark hair, some people have blond hair, some people have gray hair. (book=alice-adams&ch=8&p=19)
- S: A good glue is one of the rarest things there is; and it would just sell itself, once it got started. Well, your father knows how to make as good a glue as there is in the world. (book=alice-adams&ch=10&p=97)
- S: Hasn’t that man made us all suffer every day of our lives? (book=alice-adams&ch=12&p=16)
- F: All you can do about it is think if there’s anything you can do; and that’s what you better be doin’ with this case. (book=alice-adams&ch=22&p=73)
- K: It seems to me a good deal as if the Lord really meant for the young people to have the good times, and for the old to have the troubles; and when anybody as young as you has trouble there’s a big mistake somewhere. ([book=alice-adams&ch=24&p=52](/read/?book=alice-adams&ch=24&p=52))

## Almayer’s Folly, Joseph Conrad (1895): 2 kept of 8

- P: Over the low river-mist hiding the boat with its freight of young passionate life and all-forgetful happiness, the stars paled, and a silvery-grey tint crept over the sky from the eastward. (book=almayers-folly&ch=4&p=50)
- P: All the seething life and movement of tropical nature seemed concentrated in the ardent eyes, in the tumultuously beating hearts of the two beings drifting in the canoe, under the white canopy of mist, over the smooth surface of the river. (book=almayers-folly&ch=4&p=51)
- S: In that supple figure straight as an arrow, so graceful and free in its walk, behind those soft eyes that spoke of nothing but of unconscious resignation, there slept all feelings and all passions, all hopes and all fears, the curse of life and the consolation of death. (book=almayers-folly&ch=7&p=32)
- S: Dain disappeared, and Taminah’s heart, where lay useless and barren the seeds of all love and of all hate, the possibilities of all passions and of all sacrifices, forgot its joys and its sufferings when deprived of the help of the senses. (book=almayers-folly&ch=7&p=49)
- S: Nothing that is not just and proper. He promised to deliver to us a man who in time of profound peace took the lives of innocent men to escape the punishment he deserved for breaking the law. (book=almayers-folly&ch=8&p=105)
- K: A man knows when to fight and when to tell peaceful lies. ([book=almayers-folly&ch=9&p=58](/read/?book=almayers-folly&ch=9&p=58))
- P: A sigh as of immense sorrow passed over the land in the last effort of the dying breeze, and in the deep silence which succeeded, the earth and the heavens were suddenly hushed up in the mournful contemplation of human love and human blindness. (book=almayers-folly&ch=10&p=40)
- K: It is easy to send out death, but can your wisdom recall the life? ([book=almayers-folly&ch=10&p=62](/read/?book=almayers-folly&ch=10&p=62))

## Amaryllis at the Fair, Richard Jefferies (1887): 7 kept of 17

- D: Never no good on to nobody, thaay thengs. You can’t eat ’em, can you, like you can potatoes? (book=amaryllis-at-the-fair&ch=0&p=37)
- F: Never do anything; nothing but sleep, sleep, sleep: talk, talk, talk; never do anything. (book=amaryllis-at-the-fair&ch=3&p=24)
- P: The best of husbands likes to have another woman—or two, or three—on a visit; there’s nothing wrong, it is innocent enough, and but gives a spice to the monotony of existence. (book=amaryllis-at-the-fair&ch=6&p=36)
- P: Hand-art is a term I have invented for the workmanship of good taste—it is not the sculptor’s art, nor the painter’s—not the art of the mind, but the art of the hand. (book=amaryllis-at-the-fair&ch=10&p=1)
- K: A writing and talking is always going on about the high place woman occupies in modern society, but the fact is, we have lost our reverence for woman as woman; it is after-dinner speech, nothing more, mere sham. ([book=amaryllis-at-the-fair&ch=14&p=29](/read/?book=amaryllis-at-the-fair&ch=14&p=29))
- S: Say what you will, the truth is, we all struggle on in hope of living in a dream some day. This is my dream. Dreadfully, horribly wicked, is it not, in an age that preaches thrift and—twaddle? (book=amaryllis-at-the-fair&ch=15&p=17)
- K: There is no one so cruel—so utterly inhuman—as an old man, to whom feeling, heart, hope have long been dead words. ([book=amaryllis-at-the-fair&ch=16&p=49](/read/?book=amaryllis-at-the-fair&ch=16&p=49))
- D: Never do no good at that, never do no good at that. (book=amaryllis-at-the-fair&ch=20&p=23)
- S: There are such, as George still among the labourer class, in despite of the change of circumstance and sentiment, men who would be as faithful as the faithfullest retainer who ever accompanied a knight of old time to the Crusade. But, observe, for a good man there must be a good master. (book=amaryllis-at-the-fair&ch=22&p=22)
- K: Nature never plants—nature is no gardener—no design, no proportion in the fields. ([book=amaryllis-at-the-fair&ch=27&p=4](/read/?book=amaryllis-at-the-fair&ch=27&p=4))
- K: What is life? you cannot even define it. The swallow’s wing has the motion of life—its tremble—its wonderful delicacy of vibration—the instant change—the slip of the air;—no man will ever be able to draw a flying swallow. ([book=amaryllis-at-the-fair&ch=27&p=11](/read/?book=amaryllis-at-the-fair&ch=27&p=11))
- S: Do you know, thoughtless, happy maiden, singing all the day, that one out of every five people who die in London, die in the workhouse or the hospital? (book=amaryllis-at-the-fair&ch=28&p=37)
- K: Nothing like saving money. And, besides, you walk about with a clear conscience. No matter how many maimed men, or disagreeable women, or ragged boys you see, you can stroll on comfortably and never think about them; your charity is organized. ([book=amaryllis-at-the-fair&ch=28&p=49](/read/?book=amaryllis-at-the-fair&ch=28&p=49))
- K: There is no medicine in nature, or made by man, like good ale. He who drinks ale is strong. ([book=amaryllis-at-the-fair&ch=29&p=13](/read/?book=amaryllis-at-the-fair&ch=29&p=13))
- P: It is a fact that nine out of ten of the medicines compounded are intended to produce exactly the same effects as are caused by a few glasses of good old ale. (book=amaryllis-at-the-fair&ch=29&p=24)
- F: All you can do is to stand and talk with the men. (book=amaryllis-at-the-fair&ch=31&p=26)
- K: A man who cannot live on bread is not fit to live. A family may live, laugh, love and be happy that eats bread in the morning with good water, and water and good bread at noon, and water and bread at night. ([book=amaryllis-at-the-fair&ch=31&p=42](/read/?book=amaryllis-at-the-fair&ch=31&p=42))

## An American Tragedy, Theodore Dreiser (1925): 1 kept of 11

- D: All they gotta do is pull that English stuff, an’ talk loud an’ order everybody about an’ they get by with it every time. (book=an-american-tragedy&ch=8&p=16)
- S: All the trees and flowers will be in bloom then and you can see how really nice it is. Good night. (book=an-american-tragedy&ch=28&p=44)
- S: There are others places I can go. I notice you never want to do anything I want to do, though. I’d like to know how you think we’re to do. We can’t walk the streets every night. (book=an-american-tragedy&ch=38&p=28)
- F: Somberness as opposed to happiness—success in love or failure in love. (book=an-american-tragedy&ch=47&p=39)
- S: Nothing doing with those until Christmas morning. Has anybody cut a Christmas tree yet? (book=an-american-tragedy&ch=47&p=47)
- S: We never seem to have any the less to do whether business is good or bad. I guess it must be good all the time. (book=an-american-tragedy&ch=47&p=61)
- S: All whytie? It’s just glorious up here. Lots of people already here and more coming every day. (book=an-american-tragedy&ch=60&p=3)
- F: All the better. The less people are likely to be there. (book=an-american-tragedy&ch=63&p=10)
- F: Death! But also a still, quiet, unprotesting type of death into which one, by reason of choice or hypnosis or unutterable weariness, might joyfully and gratefully sink. (book=an-american-tragedy&ch=65&p=86)
- K: A case of being bewitched, my poor boy—by beauty, love, wealth, by things that we sometimes think we want very, very much, and cannot ever have—that is what I mean, and that is what much of the love in the world amounts to. ([book=an-american-tragedy&ch=89&p=160](/read/?book=an-american-tragedy&ch=89&p=160))
- S: Never in my life have I faced a sadder duty. It will always be with me. (book=an-american-tragedy&ch=99&p=21)

## Anne of the Island, L. M. Montgomery (1915): 4 kept of 10

- K: Springs themselves are always so new, too. No spring is ever just like any other spring. It always has something of its own to be its own peculiar sweetness. ([book=anne-of-the-island&ch=8&p=37](/read/?book=anne-of-the-island&ch=8&p=37))
- K: Do your duty by God and your neighbour and yourself, and have a good time. That’s my philosophy and it’s always worked pretty well. ([book=anne-of-the-island&ch=18&p=4](/read/?book=anne-of-the-island&ch=18&p=4))
- S: There is no honeysuckle over the windows, but there is a lilac tree by the gate, and—yes, there are the muslin curtains in the windows. (book=anne-of-the-island&ch=20&p=6)
- K: We are getting very, very wise, and it is such a pity. We are never half so interesting when we have learned that language is given us to enable us to conceal our thoughts. ([book=anne-of-the-island&ch=22&p=19](/read/?book=anne-of-the-island&ch=22&p=19))
- N: Men have died and the worms have eaten them but not for love. (book=anne-of-the-island&ch=24&p=27)
- P: The night was so very still that one should have been able to hear the whisper of roses in blossom—the laughter of daisies—the piping of grasses—many sweet sounds, all tangled up together. The beauty of moonlight on familiar fields irradiated the world. (book=anne-of-the-island&ch=28&p=16)
- S: The only way to git him to do anything is to coax him to do the opposite. But there ain’t any love to smooth things down and it’s a poor way of living. (book=anne-of-the-island&ch=29&p=24)
- S: There are three old widowers at home who have been casting sheep’s eyes at me for some time. You children needn’t think you own all the romance in the world. (book=anne-of-the-island&ch=34&p=24)
- S: Anne tried to put all unsettling hopes out of her heart, and reconcile herself to a future where work and ambition must take the place of love. (book=anne-of-the-island&ch=40&p=15)
- K, cut: It wouldn’t do for us to have all our dreams fulfilled. We would be as good as dead if we had nothing left to dream about. ([book=anne-of-the-island&ch=40&p=24](/read/?book=anne-of-the-island&ch=40&p=24); from: Everybody has. It wouldn’t do for us to have all our dreams fulfilled. We would be as good as dead if we had nothing left to dream about. What a delicious aroma that low-descending sun is extracting from the asters and ferns.)

## Armed with Madness, Mary Butts (1928): 1 kept of 6

- F: A very different sort of affair, a state suggested if you like in a good work of art. The things down here seem hints of it, but there is nothing to make us sure that it is a reality. (book=armed-with-madness&ch=5&p=41)
- S: We get into trouble over it, it runs after us, runs away from us, runs away with us, makes fun of us and fools of us. Because of it we have no money, and the wrong lovers, and our instinct for power is starved. (book=armed-with-madness&ch=5&p=41)
- F: All we do know is what happens to faith based on catch-as-catch-can visions. (book=armed-with-madness&ch=5&p=44)
- F: Are we never to have any peace, only adventure and pain? (book=armed-with-madness&ch=7&p=21)
- S: If that cup is anything at all, if it was once an old cup of the sacrament people called ‘big magic,’ if it’s anything or nothing, we can’t hurt it, and it can’t hurt us. We have our courage and our imagination. (book=armed-with-madness&ch=7&p=44)
- K: There is no value in our passions and perceptions, or final differences between a life full of design and adventure and a life crawled out in a palace or a slum. ([book=armed-with-madness&ch=16&p=29](/read/?book=armed-with-madness&ch=16&p=29))

## As I Lay Dying, William Faulkner (1930): 0 kept of 3

- S: I should hope so. I have tried to live right in the sight of God and man, for the honour and comfort of my Christian husband and the love and respect of my Christian children. (book=as-i-lay-dying&ch=5&p=14)
- P: In a bed where people lie down all the time, the joints and seams are made sideways, because the stress is sideways. (book=as-i-lay-dying&ch=17&p=5)
- S: Every man will be equal there and it will be taken from them that have and give to them that have not by the Lord. (book=as-i-lay-dying&ch=27&p=1)

## Ashenden, W. Somerset Maugham (1927): 5 kept of 10

- P: It is a very disagreeable thing to have anyone die in a hotel. The other guests do not like it and we must do all we can to prevent their knowing. (book=ashenden&ch=2&p=112)
- K: Confidence, that is all you need. If you never fear a rebuff you will never have one. ([book=ashenden&ch=3&p=91](/read/?book=ashenden&ch=3&p=91))
- S: A man like me is capable of every folly and every crime when he is in love, si, Señor, and of heroism. (book=ashenden&ch=4&p=23)
- S: Never. I will do nothing more. I will not write another word. (book=ashenden&ch=7&p=170)
- S: It is not everyone who can flatter himself that he has made a fool of our secret service for a year. (book=ashenden&ch=8&p=40)
- K: It is never very difficult to get to know anyone who has a dog. ([book=ashenden&ch=9&p=30](/read/?book=ashenden&ch=9&p=30))
- K: There is something shameful in seeing grown men publicly make fools of themselves. ([book=ashenden&ch=11&p=139](/read/?book=ashenden&ch=11&p=139))
- K: Time can assuage the pangs of love, but only death can still the anguish of wounded vanity. Love is simple and seeks no subterfuge, but vanity cozens you with a hundred disguises. ([book=ashenden&ch=11&p=153](/read/?book=ashenden&ch=11&p=153))
- S: It has nothing to do with the case. You are uneasy at giving an order that will cause the death of a considerable number of people. (book=ashenden&ch=12&p=38)
- K: The specialists in this matter, those charming creatures who make a business of what philosophers know is but a diversion, assert that writers, painters and musicians, all in short who are connected with the arts, in the relation of love, cut no very conspicuous figure. ([book=ashenden&ch=14&p=23](/read/?book=ashenden&ch=14&p=23))

## Ashton-Kirk, Investigator, John T. McIntyre (1910): 0 kept of 1

- F: Out all night, sleep all day, and get blamed little for it, at that. (book=ashton-kirk-investigator&ch=5&p=26)

## At the Earth’s Core, Edgar Rice Burroughs (1914): 0 kept of 2

- S: The prospector renders that theory untenable—it, certainly, could never have gone to heaven. However I am willing to concede that we actually may be in another world from that which we have always known. If we are not on earth, there is every reason to believe that we may be in it. (book=at-earths-core&ch=2&p=23)
- S: There is nothing at all remarkable about their architecture. The rooms are sometimes rectangular, sometimes circular, and again oval in shape. The corridors which connect them are narrow and not always straight. (book=at-earths-core&ch=11&p=22)

## At the Villa Rose, A. E. W. Mason (1910): 1 kept of 2

- K: It is not pleasant to eat one’s soup in a false beard. Have you tried it? Besides, everybody stares so, seeing perfectly well that it is false. ([book=at-the-villa-rose&ch=11&p=3](/read/?book=at-the-villa-rose&ch=11&p=3))
- S: It is not the man of intellect and daring; it’s my peasant-woman who is at the bottom of it all. (book=at-the-villa-rose&ch=13&p=44)

## Back to Methuselah, George Bernard Shaw (1921): 20 kept of 51

- S: The rock and tree are on the border of a glade in which lies a dead fawn all awry, its neck being broken. Adam, crouching with one hand on the rock, is staring in consternation at the dead body. (book=back-to-methuselah&ch=0&p=1)
- K: Death is not an unhappy thing when you have learnt how to conquer it. ([book=back-to-methuselah&ch=0&p=65](/read/?book=back-to-methuselah&ch=0&p=65))
- S: Life must not cease. That comes before everything. It is silly to say you do not care. You do care. (book=back-to-methuselah&ch=0&p=139)
- K: There is no such day as tomorrow, and never can be. ([book=back-to-methuselah&ch=0&p=191](/read/?book=back-to-methuselah&ch=0&p=191))
- F: Love may be too long a word for so short a thing soon. But when it is short it will be very sweet. (book=back-to-methuselah&ch=0&p=223)
- S: Choose a day for your death; and resolve to die on that day. Then death is no longer uncertain but certain. Let Eve vow to love you until your death. Then love will be no longer uncertain. (book=back-to-methuselah&ch=0&p=239)
- K: Every man who has not seen it, heard it, felt it, risked it, will feel a humbled fool in the presence of the man who has. ([book=back-to-methuselah&ch=1&p=24](/read/?book=back-to-methuselah&ch=1&p=24))
- K: You can feel nothing but a torment, and believe nothing but a lie. You will not raise your head to look at all the miracles of life that surround you; but you will run ten miles to see a fight or a death. ([book=back-to-methuselah&ch=1&p=43](/read/?book=back-to-methuselah&ch=1&p=43))
- F: Without them courage would have no sense. And it is courage, courage, courage, that raises the blood of life to crimson splendor. (book=back-to-methuselah&ch=1&p=63)
- S: I am a man: you are only a grown-up child. One does not speak to a child as to a man. And a man does not listen and tremble in silence. (book=back-to-methuselah&ch=1&p=69)
- S: The heavens are empty, child. The earth is fruitful. The earth feeds us. It gives us the strength by which we made you and all mankind. (book=back-to-methuselah&ch=1&p=83)
- P: Poor mother! You see, life is too long. One tires of everything. There is nothing new under the sun. (book=back-to-methuselah&ch=1&p=99)
- K: There is something else. We do not yet know what it is; but some day we shall find out; and then we will live on that alone; and there shall be no more digging nor spinning, nor fighting nor killing. ([book=back-to-methuselah&ch=1&p=133](/read/?book=back-to-methuselah&ch=1&p=133))
- S: It goes deeper. She hasn’t time to form a genuine conscience at all. Some romantic points of honor and a few conventions. A world without conscience: that is the horror of our condition. (book=back-to-methuselah&ch=2&p=55)
- K: All law limits liberty of conscience: if a man’s conscience allows him to steal your watch or to shirk military service, how much liberty do you allow it? ([book=back-to-methuselah&ch=2&p=202](/read/?book=back-to-methuselah&ch=2&p=202))
- S: Nothing will induce me to say one word against the old man. I never have; and I never will. (book=back-to-methuselah&ch=2&p=218)
- S: You have no continuity; and a man without continuity can have neither conscience nor honor from one day to another. The result is that you have always been a damned bad minister; and you have sometimes been a damned bad friend. (book=back-to-methuselah&ch=2&p=444)
- K: Death is nothing but making room. That’s all there is in it or ever has been in it. ([book=back-to-methuselah&ch=2&p=490](/read/?book=back-to-methuselah&ch=2&p=490))
- K: Greater power and greater knowledge: these are what we are all pursuing even at the risk of our lives and the sacrifice of our pleasures. Evolution is that pursuit and nothing else. It is the path to godhead. A man differs from a microbe only in being further on the path. ([book=back-to-methuselah&ch=2&p=496](/read/?book=back-to-methuselah&ch=2&p=496))
- K: It’s only the politicians who improve the world so gradually that nobody can see the improvement. The notion that Nature does not proceed by jumps is only one of the budget of plausible lies that we call classical education. Nature always proceeds by jumps. ([book=back-to-methuselah&ch=2&p=540](/read/?book=back-to-methuselah&ch=2&p=540))
- K: We are not practical politicians. We are out to get something done. Practical politicians are people who have mastered the art of using parliament to prevent anything being done. ([book=back-to-methuselah&ch=2&p=554](/read/?book=back-to-methuselah&ch=2&p=554))
- K: It is socially impossible not to do what everybody else does. One must die at the usual time. ([book=back-to-methuselah&ch=3&p=256](/read/?book=back-to-methuselah&ch=3&p=256))
- S: You people nowadays can have no conception of the dread of poverty that hung over us then, or of the utter tiredness of forty years’ unending overwork and striving to make a shilling do the work of a pound. (book=back-to-methuselah&ch=3&p=384)
- S: Nothing like it. I know all about the old joint stock companies. (book=back-to-methuselah&ch=3&p=427)
- S: We die in boyhood: the maturity that should make us the greatest of all the nations lies beyond the grave for us. Either we shall go under as greybeards with golf clubs in our hands, or we must will to live longer. (book=back-to-methuselah&ch=3&p=439)
- S: There is time to send the lady to the lethal chamber before anything comes of your marriage. (book=back-to-methuselah&ch=3&p=460)
- S: Every mortal man and woman in the community will begin to count on living for three centuries. Things will happen which you do not foresee: terrible things. (book=back-to-methuselah&ch=3&p=487)
- S: Nothing that we can do will stop it. We cannot in our souls really want to stop it: the vital force that has produced this change would paralyse our opposition to it, if we were mad enough to oppose. (book=back-to-methuselah&ch=3&p=530)
- S: Nothing is quite safe. The air service is as safe as any other travelling service. The parachute is safe. But the water is not safe. (book=back-to-methuselah&ch=3&p=555)
- S: A woman in a silk tunic and sandals, wearing little else except a cap with the number two on it in gold, comes up the steps from the sea, and stares in astonishment at the sobbing man. (book=back-to-methuselah&ch=4&p=3)
- K: We cannot disclaim knowledge and shirk responsibility. We must proceed on assumptions of some sort or we cannot form a human society. ([book=back-to-methuselah&ch=4&p=213](/read/?book=back-to-methuselah&ch=4&p=213))
- F: Just so. And the greatest fool on earth, by merely looking at a mariners’ compass, may become conscious of the fact that the needle turns always to the pole. (book=back-to-methuselah&ch=4&p=224)
- K: It is a law of Nature that there is a fixed relation between conduct and length of life. ([book=back-to-methuselah&ch=4&p=340](/read/?book=back-to-methuselah&ch=4&p=340))
- K: One does not mind the accidental loss of an arm or a leg or an eye: after all, no one with two legs is unhappy because he has not three; so why should a man with one be unhappy because he has not two? But infirmities of mind and temper are quite another matter. ([book=back-to-methuselah&ch=4&p=353](/read/?book=back-to-methuselah&ch=4&p=353))
- S: We are easygoing people; and we are rich people. That will appeal to you. Turania is a poor place when all is said. (book=back-to-methuselah&ch=5&p=153)
- G: (not listed)
- S: Never mind the bribery and lies. The oracle knows all about that. (book=back-to-methuselah&ch=6&p=66)
- S: We can’t wait: we must start some question that will excite the public, and go to the country on it. But some of us say do it now. Others say wait till the spring. We can’t make up our minds one way or the other. (book=back-to-methuselah&ch=6&p=66)
- S: There are no children; and none of the dancers seems younger than eighteen. Some of the youths have beards. (book=back-to-methuselah&ch=7&p=2)
- S: It’s dreadful to see you ancients going about by yourselves, never noticing anything, never dancing, never laughing, never singing, never getting anything out of life. (book=back-to-methuselah&ch=7&p=11)
- S: The dog must have been a good sensible creature: it set you a very wise example. You should let yourself go occasionally and have a good time. (book=back-to-methuselah&ch=7&p=13)
- K, cut: Everything happens to everybody sooner or later if there is time enough. ([book=back-to-methuselah&ch=7&p=173](/read/?book=back-to-methuselah&ch=7&p=173); from: There is no why. They do. Everything happens to everybody sooner or later if there is time enough. And with us there is eternity.)
- K: In the end the intellectual conscience that tore you away from the fleeting in art to the eternal must tear you away from art altogether, because art is false and life alone is true. ([book=back-to-methuselah&ch=7&p=252](/read/?book=back-to-methuselah&ch=7&p=252))
- K: Nobody but a fool would make a wooden magnet, and expect it to attract anything. ([book=back-to-methuselah&ch=7&p=306](/read/?book=back-to-methuselah&ch=7&p=306))
- K: Truth is sometimes so artificial: so relative, as we say in the scientific world, that it is very hard to feel quite sure that what is false and even ridiculous to us may not be true to them. ([book=back-to-methuselah&ch=7&p=364](/read/?book=back-to-methuselah&ch=7&p=364))
- P: The best tissues we can manufacture will not take as high potentials as the natural product: that is where Nature beats us. (book=back-to-methuselah&ch=7&p=366)
- S: Life is not meant to be easy, my child; but take courage: it can be delightful. What I wanted to tell you is that ever since men existed, children have played with dolls. (book=back-to-methuselah&ch=7&p=526)
- F: There is a magic and mystery in art that you know nothing of. (book=back-to-methuselah&ch=7&p=586)
- P: In the hardpressed heart of the earth, where the inconceivable heat of the sun still glows, the stone lives in fierce atomic convulsion, as we live in our slower way. When it is cast out to the surface it dies like deep-sea fish: what you see is only its cold dead body. (book=back-to-methuselah&ch=7&p=599)
- K: Love is a simple thing and a deep thing: it is an act of life and not an illusion. Art is an illusion. ([book=back-to-methuselah&ch=7&p=641](/read/?book=back-to-methuselah&ch=7&p=641))
- K, cut: Nothing remains beautiful and interesting except thought, because the thought is the life. ([book=back-to-methuselah&ch=7&p=645](/read/?book=back-to-methuselah&ch=7&p=645); from: Nothing remains beautiful and interesting except thought, because the thought is the life. Which is just what this old gentleman and this old lady seem to think too.)

## Backwater, Dorothy M. Richardson (1916): 0 kept of 6

- S: No one smoking or talking in front; you can see out in front and you can see the shops if there are any, and you’re not falling off all the time. (book=backwater&ch=0&p=50)
- S: There are ten pegs out here and all the slab, and there’s hardly anything on the hall stand. That’s it. Don’t cram the window down so as to cut the paper. That’ll do. (book=backwater&ch=1&p=112)
- P: Every penny must be spent, if only on things for other people. (book=backwater&ch=4&p=44)
- F: Life, struggle, pain. Happy laughter with twisted lips—all waiting somewhere outside, beyond. It would come. It must be made to come. (book=backwater&ch=5&p=122)
- N: Never the time and the place and the loved one all together. (book=backwater&ch=6&p=49)
- S: Feu d’artifice artificial fire—all these noisy things. Why do people always like a noise? Men. All the things men have invented, trains and cannons and things make a frightful noise. (book=backwater&ch=8&p=45)

## Barnaby Rudge, Charles Dickens (1841): 7 kept of 25

- K: There are times when, the elements being in unusual commotion, those who are bent on daring enterprises, or agitated by great thoughts, whether of good or evil, feel a mysterious sympathy with the tumult of nature, and are roused into corresponding violence. ([book=barnaby-rudge&ch=1&p=28](/read/?book=barnaby-rudge&ch=1&p=28))
- S: Nothing will keep you at home, I know of old, if there are friends to serve or comfort, out of doors. (book=barnaby-rudge&ch=4&p=11)
- K: Death to all masters, life to all ’prentices, and love to all fair damsels. ([book=barnaby-rudge&ch=7&p=31](/read/?book=barnaby-rudge&ch=7&p=31))
- S: It is a poor heart that never rejoices—it must have been the poorest, weakest, and most watery heart that ever beat, which would not have warmed towards the Maypole bar. (book=barnaby-rudge&ch=18&p=69)
- K: The man who lives but in the breath of princes, has nothing in his sight but stars for courtiers’ breasts. ([book=barnaby-rudge&ch=28&p=2](/read/?book=barnaby-rudge&ch=28&p=2))
- S: It is not his nature to stab in the dark, nor is it mine to love such deeds. (book=barnaby-rudge&ch=28&p=51)
- S: Never believe it, master. One man’s no such matter as that comes to. (book=barnaby-rudge&ch=33&p=19)
- S: All the rest was weakness—sheer weakness; and it is the unhappy lot of thoroughly weak men, that their very sympathies, affections, confidences—all the qualities which in better constituted minds are virtues—dwindle into foibles, or turn into downright vices. (book=barnaby-rudge&ch=35&p=47)
- K: A man so gentlemanly should have been—but Fortune is capricious—born a Duke: just as some dukes should have been born labourers. ([book=barnaby-rudge&ch=39&p=23](/read/?book=barnaby-rudge&ch=39&p=23))
- S: No man who hammered on at a dull monotonous duty, could have brought such cheerful notes from steel and iron; none but a chirping, healthy, honest-hearted fellow, who made the best of everything, and felt kindly towards everybody, could have done it for an instant. (book=barnaby-rudge&ch=40&p=0)
- S: It is not a mere whim; it is not the casual revival of my old wishes and desires; but an earnest, solemn purpose. My thoughts and dreams all tend to it, and fix it in my mind. I have no rest by day or night; I have no peace or quiet; I am haunted. (book=barnaby-rudge&ch=41&p=13)
- S: Nothing bears so many stains of blood, as gold. Avoid it. None have such cause to hate its name as we have. Do not so much as think of it, dear love. (book=barnaby-rudge&ch=44&p=28)
- S: There is the blind confidence of youth, which is the blindness of young kittens, whose eyes have not yet opened on the world; and there is that physical blindness, ma’am, of which I am, contrairy to my own desire, a most illustrious example. (book=barnaby-rudge&ch=44&p=50)
- S: Every breath of wind sounded in her ears like that dreaded footstep at the door, or like that hand upon the latch, and made the calm summer night, a night of horror. At length the welcome day appeared. (book=barnaby-rudge&ch=45&p=64)
- S: It is a noble day for England, and for the great cause throughout the world. (book=barnaby-rudge&ch=47&p=54)
- S: Money, cocked hats and feathers, red coats and gold lace; all the fine things there are, ever were, or will be; will belong to us if we are true to that noble gentleman—the best man in the world—carry our flags for a few days, and keep ’em safe. That’s all we’ve got to do. (book=barnaby-rudge&ch=48&p=23)
- S: The great mass never reasoned or thought at all, but were stimulated by their own headlong passions, by poverty, by ignorance, by the love of mischief, and the hope of plunder. (book=barnaby-rudge&ch=52&p=6)
- S: All this, and Heaven knows how much more, was done amidst a noise, a hurry, and distraction, like nothing that we know of, even in our dreams; which seemed forever on the rise, and never to decrease for the space of a single instant. (book=barnaby-rudge&ch=64&p=19)
- K: Light hearts, light hearts, that float so gaily on a smooth stream, that are so sparkling and buoyant in the sunshine—down upon fruit, bloom upon flowers, blush in summer air, life of the winged insect, whose whole existence is a day—how soon ye sink in troubled water! ([book=barnaby-rudge&ch=70&p=8](/read/?book=barnaby-rudge&ch=70&p=8))
- S: We’ll eat and drink of the best, and sleep our best, and make the best of it every way. Anything can be got for money. (book=barnaby-rudge&ch=73&p=49)
- K: A man can die but once. If you wake in the night, sing that out lustily, and fall asleep again. ([book=barnaby-rudge&ch=75&p=38](/read/?book=barnaby-rudge&ch=75&p=38))
- S: A man with one arm, father, is not of much use in the busy world. (book=barnaby-rudge&ch=77&p=10)
- S: Never mingle thoughts of me—of me who owe you so much love and duty—with anything but undying affection and gratitude for the past, and bright hopes for the future. (book=barnaby-rudge&ch=78&p=33)
- K: All good ends can be worked out by good means. Those that cannot, are bad; and may be counted so at once, and left alone. ([book=barnaby-rudge&ch=78&p=39](/read/?book=barnaby-rudge&ch=78&p=39))
- S: There are wise men in the highways of the world who may learn something, even from this poor crazy lord who died in Newgate. (book=barnaby-rudge&ch=81&p=12)

## The Beasts of Tarzan, Edgar Rice Burroughs (1916): 0 kept of 7

- S: All he wishes is to live in peace in this country. Let us be friends. (book=beasts-of-tarzan&ch=2&p=46)
- S: The great tree with its entangling branches rose gradually from the panther, who, feeling the encumbering weight diminish, quickly crawled from beneath. Tarzan let the tree fall back to earth, and the two beasts turned to look upon one another. (book=beasts-of-tarzan&ch=3&p=60)
- S: All the balance of that night the ape-man swung rapidly through the upper and middle terraces of the forest. (book=beasts-of-tarzan&ch=6&p=48)
- S: All that night the creature pursued its lonely way, and the next day it halted only to make a single kill, which it tore to fragments and devoured with sullen, grumbling rumbles as though half famished for lack of food. (book=beasts-of-tarzan&ch=7&p=3)
- S: All that day the ship lay within the shelter of the mouth of the river; for, though night witnessed a lessening of the wind, it was thought safer to wait for daylight before attempting the navigation of the winding channel to the sea. (book=beasts-of-tarzan&ch=16&p=64)
- S: There is no telling but there may be other explosions, and as we cannot hope to save her, the safest thing which we can do is to take to the boats without further loss of time and make land. (book=beasts-of-tarzan&ch=18&p=17)
- P: There is always a certain element of risk to the assassin, for victims of deadly assault are seldom prone to die quietly and considerately. There is always a certain element of risk to go so far as to dispute the issue with the murderer. (book=beasts-of-tarzan&ch=19&p=13)

## Beautiful Stories from Shakespeare, E. Nesbit (1907): 0 kept of 1

- S: All I need are the eyes of a woman and the heart of a fool. (book=beautiful-stories-from-shakespeare&ch=14&p=83)

## Beauvallet, Georgette Heyer (1929): 0 kept of 2

- S: A man of no weight. We, and we alone have never failed in our undertakings. (book=beauvallet&ch=1&p=21)
- S: Every port will be stopped, and none allowed to set sail on any vessel. (book=beauvallet&ch=18&p=59)

## Behind a Mask, Louisa May Alcott (1866): 0 kept of 5

- F: Whatever you do you seem to do well, and that is such a comfort. (book=behind-a-mask&ch=0&p=66)
- S: Merci, old friend. You put heart and courage into me when nothing else will. Come, the curtain is down, so I may be myself for a few hours, if actresses ever are themselves. (book=behind-a-mask&ch=0&p=105)
- P: A stately old place, rich in oaks, well-kept shrubberies, gay gardens, sunny terraces, carved gables, spacious rooms, liveried servants, and every luxury befitting the ancestral home of a rich and honorable race. (book=behind-a-mask&ch=1&p=2)
- S: There is nothing to fear. It is late. I must go. (book=behind-a-mask&ch=4&p=130)
- S: All the next day, Jean was in a state of the most intense anxiety, as every hour brought the crisis nearer, and every hour might bring defeat, for the subtlest human skill is often thwarted by some unforeseen accident. (book=behind-a-mask&ch=7&p=0)

## Behind That Curtain, Earl Derr Biggers (1928): 1 kept of 17

- G: (not listed)
- G: (not listed)
- K, cut: We’re both living beyond our time, and there’s nothing cements friendship like that. ([book=behind-that-curtain&ch=2&p=56](/read/?book=behind-that-curtain&ch=2&p=56); from: A very good friend. We’re both living beyond our time, and there’s nothing cements friendship like that.)
- S: All, men as well as camels, are extremely weak. God help us.’ (book=behind-that-curtain&ch=2&p=95)
- G: (not listed)
- G: (not listed)
- S: It is not unprobable that shortly he will experience a feeling of acute disfavor in that seat of all wisdom, the stomach. (book=behind-that-curtain&ch=5&p=7)
- G: (not listed)
- F: I mean there are certain artifices which fool a man, but never fool a woman. (book=behind-that-curtain&ch=5&p=156)
- S: Love, marriage, home, still we cling to unfashionable things like that. Home is a sanctuary into which we retire, the father is high priest, the altar fires burn bright. (book=behind-that-curtain&ch=6&p=50)
- S: Every time I get all set to go at the thing in a reasonable way, I have to stop and hunt for a missing woman. (book=behind-that-curtain&ch=8&p=60)
- G: (not listed)
- S: There are so many other men—older men—on our force who would have been of much greater service. (book=behind-that-curtain&ch=11&p=95)
- S: I’d hate to lose Paradise, but I’d hate to lose myself even more. Imagine taking the glass of good old orange juice every morning from a hand that has been up to tricks with hydrocyanic acid. Not so good. (book=behind-that-curtain&ch=12&p=71)
- S: A man like Colonel Beetham—famous throughout the world—a man who has won all the medals and distinctions there are for gallant conduct—as though he could do anything base, anything despicable. (book=behind-that-curtain&ch=13&p=112)
- S: Never mind. You’ll leave when the law has finished with you. (book=behind-that-curtain&ch=15&p=16)
- S: Have a habit of writing indiscreet letters. And old habits are hard to break. But I always put ‘burn this’ at the bottom. (book=behind-that-curtain&ch=15&p=39)

## Bellarion the Fortunate, Rafael Sabatini (1926): 4 kept of 11

- K: Are not all things in the world from God? Is not God the fount of all goodness? Can, therefore, any created thing be other than good? ([book=bellarion-the-fortunate&ch=0&p=16](/read/?book=bellarion-the-fortunate&ch=0&p=16))
- S: There is not one amongst them who is not reduced in circumstances, whose state has not been diminished by lack of fortune or lack of worth. (book=bellarion-the-fortunate&ch=6&p=78)
- S: Always childish. Childish and meddlesome. Poking your long nose into everything. Some day you’ll poke it into something that’ll sting it. (book=bellarion-the-fortunate&ch=9&p=32)
- F: Whatever it may be, love it certainly is not, unless it be love of my own self. (book=bellarion-the-fortunate&ch=16&p=59)
- S: It is a great virtue, gratitude; and a rare. But you have all the virtues. (book=bellarion-the-fortunate&ch=16&p=80)
- S: All is in readiness. The men are resting between this and then. (book=bellarion-the-fortunate&ch=19&p=59)
- K: There are men to whom death has brought a glory that would never have been theirs in life. ([book=bellarion-the-fortunate&ch=22&p=0](/read/?book=bellarion-the-fortunate&ch=22&p=0))
- S: Always, always is it the same! I plan and build and whilst you seem to do no more than defend, you are preparing a death-stroke in an unexpected quarter. (book=bellarion-the-fortunate&ch=35&p=46)
- K: It is not what a man does or says that counts; but what a man intends. ([book=bellarion-the-fortunate&ch=44&p=25](/read/?book=bellarion-the-fortunate&ch=44&p=25))
- K: To be a dastard in the sight of a dastard is to be honourable in the sight of all upright men. ([book=bellarion-the-fortunate&ch=45&p=36](/read/?book=bellarion-the-fortunate&ch=45&p=36))
- F: A man may contain his soul for anything that is assured. (book=bellarion-the-fortunate&ch=46&p=9)

## Bertram Cope’s Year, Henry Blake Fuller (1919): 1 kept of 5

- P: Every hurricane cuts a wider and deeper gash, fills the air with clouds of loose sand, and gives sinister addition to the white shifting heaps and fields that steal slowly yet unrelentingly over the green hinterland of forest which lies below the southern slopes. (book=bertram-copes-year&ch=8&p=2)
- S: Never mind. Company’s the thing. A fellow finds it rather slow, going in alone. (book=bertram-copes-year&ch=8&p=24)
- K: Of course, there is no more reason for assuming that every man will make a good lover than that every woman will make a good mother or a good housekeeper. ([book=bertram-copes-year&ch=8&p=48](/read/?book=bertram-copes-year&ch=8&p=48))
- S: Nothing especially jolly about that—least of all when the poor wretch is held dead against his will. (book=bertram-copes-year&ch=19&p=41)
- S: Time’s passing. And a man can’t be expected to bestir himself much for another man he’s never even seen. (book=bertram-copes-year&ch=25&p=3)

## Betty Zane, Zane Grey (1903): 3 kept of 11

- K: It is the association which makes fishing so delightful. The canoe gliding down a swift stream, the open air, the blue sky, the birds and trees and flowers—these are what I love. ([book=betty-zane&ch=4&p=91](/read/?book=betty-zane&ch=4&p=91))
- P: There is the song of the oriole. Breaking in on the stillness it is mournful. The breeze is sad, the brook is sad, this dying Indian summer day is sad. Life itself is sad. (book=betty-zane&ch=4&p=204)
- S: There is no other woman. It is that I am wretched and sick at heart. Do you not see that this will end in a tragedy some day? (book=betty-zane&ch=5&p=109)
- K: No man should be made a prisoner for no other reason than that he is loved by a woman. ([book=betty-zane&ch=6&p=81](/read/?book=betty-zane&ch=6&p=81))
- S: All the young people are going. It is a long ride, but I guess it will be perfectly safe. (book=betty-zane&ch=7&p=51)
- P: There is a great need of education in all the pioneers’ homes. (book=betty-zane&ch=7&p=146)
- S: All that day we managed to keep our position, though we lost sixty men. (book=betty-zane&ch=10&p=5)
- K: There are times when a woman’s love is all motherliness. ([book=betty-zane&ch=12&p=9](/read/?book=betty-zane&ch=12&p=9))
- P: Every bush and every tree spouted little puffs of white smoke, and the leaden messengers of Death whistled through the air. (book=betty-zane&ch=13&p=38)
- S: Every moment is precious. Who knows? Perhaps Capt. Boggs is already near at hand with help. You cannot spare a man. (book=betty-zane&ch=14&p=85)
- S: Eons of time before human beings lived it flowed slowly toward the sea, and ages after men and their works are dust, it will roll on placidly with its eternal scheme of nature. (book=betty-zane&ch=16&p=9)

## Beyond Thirty, Edgar Rice Burroughs (1916): 1 kept of 5

- S: To remain at sea is to perish. None of us ever will see home again. Let us make the best of it, and enjoy while we do live that which is forbidden the balance of our race—the adventure and the mystery which lie beyond thirty. (book=beyond-thirty&ch=1&p=9)
- S: Nothing. I could not believe that any enlightened military nation, such as the ancient English are reputed to have been, would have voluntarily so deserted an exposed coast and an excellent harbor to the mercies of an enemy. (book=beyond-thirty&ch=1&p=29)
- S: Some escaped, and these our people followed—men, women, and even children, we followed them back. That is all. The legend says our people never returned. (book=beyond-thirty&ch=3&p=65)
- S: It is not a nice way to die—alone, with one’s hands fast bound, beneath the fangs and talons of a beast of prey. No, it is not a nice way to die, not a pretty way. (book=beyond-thirty&ch=3&p=189)
- K: War razed the works of man—war and pestilence razed man. God give that there shall never be such another war! ([book=beyond-thirty&ch=8&p=72](/read/?book=beyond-thirty&ch=8&p=72))

## Bleak House, Charles Dickens (1853): 5 kept of 47

- S: Innumerable children have been born into the cause; innumerable young people have married into it; innumerable old people have died out of it. (book=bleak-house&ch=0&p=20)
- K: In trickery, evasion, procrastination, spoliation, botheration, under false pretences of all sorts, there are influences that can never come to good. ([book=bleak-house&ch=0&p=26](/read/?book=bleak-house&ch=0&p=26))
- S: There is much good in it; there are many good and true people in it; it has its appointed place. (book=bleak-house&ch=1&p=2)
- S: The old gentleman is rusty to look at, but is reputed to have made good thrift out of aristocratic marriage settlements and aristocratic wills, and to be very rich. (book=bleak-house&ch=1&p=23)
- S: It is a good omen for youth, and hope, and beauty when they find themselves in this place, and don’t know what’s to come of it. (book=bleak-house&ch=2&p=192)
- S: There is a bright-eyed woman, of a strong will and immense power of business detail, who throws herself into objects with surprising ardour! (book=bleak-house&ch=5&p=100)
- S: Age or change should never wither it. The base word money should never be breathed near it! (book=bleak-house&ch=5&p=115)
- S: It should be strewn with roses; it should lie through bowers, where there was no spring, autumn, nor winter, but perpetual summer. (book=bleak-house&ch=5&p=115)
- S: Nobody but a child would have thought of singling you two out for parties in the affair! Nobody but a child would have thought of your having the money! (book=bleak-house&ch=5&p=187)
- S: I freely admit, I am a woman of business. I love hard work; I enjoy hard work. The excitement does me good. I am so accustomed and inured to hard work that I don’t know what fatigue is. (book=bleak-house&ch=7&p=101)
- K: I think the best side of such people is almost hidden from us. What the poor are to the poor is little known, excepting to themselves and God. ([book=bleak-house&ch=7&p=146](/read/?book=bleak-house&ch=7&p=146))
- F: Never mind! Plenty of people have had to do that before now, and have done it. (book=bleak-house&ch=8&p=8)
- P: In another corner a ragged old portmanteau on one of the two chairs serves for cabinet or wardrobe; no larger one is needed, for it collapses like the cheeks of a starved man. The floor is bare, except that one old mat, trodden to shreds of rope-yarn, lies perishing upon the hearth. (book=bleak-house&ch=9&p=85)
- S: There is not a morsel of an old letter or of any other writing in either. The young surgeon examines the dress on the law-writer. A knife and some odd halfpence are all he finds. Mr. Snagsby’s suggestion is the practical suggestion after all, and the beadle must be called in. (book=bleak-house&ch=10&p=61)
- S: There are a few dirty scraps of newspapers, all referring to coroners’ inquests; there is nothing else. (book=bleak-house&ch=10&p=61)
- S: Never been to school. What’s home? Knows a broom’s a broom, and knows it’s wicked to tell a lie. (book=bleak-house&ch=10&p=100)
- S: Nothing else that he knows on. Don’t know that everybody has two names. Never heerd of sich a think. (book=bleak-house&ch=10&p=100)
- S: The brilliant and distinguished circle comprehends within it no contracted amount of education, sense, courage, honour, beauty, and virtue. Yet there is something a little wrong about it in despite of its immense advantages. What can it be? (book=bleak-house&ch=11&p=67)
- P: There are also ladies and gentlemen of another fashion, not so new, but very elegant, who have agreed to put a smooth glaze on the world and to keep down all its realities. For whom everything must be languid and pretty. Who have found out the perpetual stoppage. Who are to rejoice at nothing and be sorry for nothing. (book=bleak-house&ch=11&p=72)
- S: It is a turret chamber of the third order of merit, plainly but comfortably furnished and having an old-fashioned business air. It is Mr. Tulkinghorn’s room, and is never bestowed on anybody else, for he may come at any time. (book=bleak-house&ch=11&p=84)
- S: If any real disadvantage can attach to your position in the mind of any man or woman worth a thought, it is right that you at least of all the world should not magnify it to yourself by having vague impressions of its nature. (book=bleak-house&ch=16&p=108)
- S: It is the most flagrant example of an abominable public vehicle that ever encumbered the face of the earth. It is twenty-five minutes after its time this afternoon. The coachman ought to be put to death! (book=bleak-house&ch=17&p=25)
- F: What is peace? Is it war? No. Is it strife? No. Is it lovely, and gentle, and beautiful, and pleasant, and serene, and joyful? (book=bleak-house&ch=18&p=35)
- S: There are a couple of benches and a higher bench by way of table. The men lie asleep where they stumbled down, but the women sit by the candle. Lying in the arms of the woman who has spoken is a very young child. (book=bleak-house&ch=21&p=77)
- S: Whatever you do on this side the grave, never give one lingering glance towards the horrible phantom that has haunted us so many years. Better to borrow, better to beg, better to die! (book=bleak-house&ch=23&p=23)
- K: It is a melancholy truth that even great men have their poor relations. ([book=bleak-house&ch=27&p=3](/read/?book=bleak-house&ch=27&p=3))
- S: My children, my home is yours, my heart is yours, my all is yours. I will never leave you; nothing but death shall part us. (book=bleak-house&ch=29&p=128)
- S: It is a close night, though the damp cold is searching too, and there is a laggard mist a little way up in the air. It is a fine steaming night to turn the slaughterhouses, the unwholesome trades, the sewerage, bad water, and burial-grounds to account, and give the registrar of deaths some extra business. (book=bleak-house&ch=31&p=8)
- S: All this time the two gentlemen before mentioned pop in and out of every house and assist at the philosophical disputations—go everywhere and listen to everybody—and yet are always diving into the Sol’s parlour and writing with the ravenous little pens on the tissue-paper. (book=bleak-house&ch=32&p=111)
- S: We never could associate, never could communicate, never probably from that time forth could interchange another word on earth. (book=bleak-house&ch=35&p=64)
- S: The old dear look, all love, all fondness, all affection. Nothing else in it—no, nothing, nothing! (book=bleak-house&ch=35&p=126)
- S: It’s all right. It does as well as anything else, for a time. I don’t know that I shall care about it when I come to be settled, but I can sell out then and—however, never mind all that botheration at present. (book=bleak-house&ch=36&p=36)
- S: We have reason to know by this time that there is no good in it and no hope, that there is nothing to be got from it but sorrow. (book=bleak-house&ch=36&p=128)
- S: All that prospect, which from the terrace looked so near, has moved solemnly away and changed—not the first nor the last of beautiful things that look so near and will so change—into a distant phantom. Light mists arise, and the dew falls, and all the sweet scents in the garden are heavy in the air. (book=bleak-house&ch=39&p=14)
- S: Thenceforth for some weeks backward and forward rush mysterious men with no names, who fly about all those particular parts of the country on which Doodle is at present throwing himself in an auriferous and malty shower, but who are merely persons of a restless disposition and never do anything anywhere. (book=bleak-house&ch=39&p=25)
- S: Time is no object here. We never know what o’clock it is, and we never care. (book=bleak-house&ch=42&p=44)
- S: Happy with your best friends, happy in your old home, happy in the power of doing a great deal of good, and happy in the undeserved love of the best of men. (book=bleak-house&ch=43&p=52)
- S: You know how good my guardian is and what a happy life we lead, and I have everything to be thankful for and nothing in the world to desire. (book=bleak-house&ch=44&p=91)
- S: It is the figure of a youth whose face is hollow and whose eyes have an emaciated glare. (book=bleak-house&ch=45&p=38)
- S: All you have to do at present is to be obedient and to get strong. And mind you tell us the truth here, whatever you do, Jo. (book=bleak-house&ch=46&p=52)
- S: All round the clock it labours up the broken steps, shattered and worn. Not many times can the sun rise and behold it still upon its weary road. (book=bleak-house&ch=46&p=120)
- K: Dead, right reverends and wrong reverends of every order. Dead, men and women, born with heavenly compassion in your hearts. And dying thus around us every day. ([book=bleak-house&ch=46&p=157](/read/?book=bleak-house&ch=46&p=157))
- S: Every kind of finer tendon and ligament that is in the nature of poultry to possess is developed in these specimens in the singular form of guitar-strings. (book=bleak-house&ch=48&p=28)
- P: There are powdered heads from time to time in the little windows of the hall, looking out at the untaxed powder falling all day from the sky; and in the same conservatory there is peach blossom turning itself exotically to the great hall fire from the nipping weather out of doors. (book=bleak-house&ch=57&p=0)
- S: Nothing less worthy can be seen through the lustre of such qualities in the commonest mechanic, nothing less worthy can be seen in the best-born gentleman. (book=bleak-house&ch=57&p=85)
- K, cut: Upon this wintry night it is so still that listening to the intense silence is like looking at intense darkness. ([book=bleak-house&ch=57&p=100](/read/?book=bleak-house&ch=57&p=100); from: The carriages in the streets are few, and other late sounds in that neighbourhood there are none, unless a man so very nomadically drunk as to stray into the frigid zone goes brawling and bellowing along the pavement. Upon this wintry night it is so still that listening to the intense silence is like looking at intense darkness.)
- S: There is a ruin of youth which is not like age, and into such a ruin Richard’s youth and youthful beauty had all fallen away. (book=bleak-house&ch=59&p=105)

## Blind Corner, Dornford Yates (1927): 1 kept of 4

- S: All wells should be cleaned from time to time. Never mind. Where does it lie? (book=blind-corner&ch=1&p=169)
- S: Disorder never won yet and never will. We went off the deep end last night, but we’re not going to do it again. From now on we’ll labour by shifts: there’ll always be four at work and one at rest. (book=blind-corner&ch=7&p=65)
- K: There is, I believe, a height at which a man’s heart will break: and so, I suppose, there is a pitch of excitement at which a man’s brain will balk. ([book=blind-corner&ch=7&p=138](/read/?book=blind-corner&ch=7&p=138))
- S: All the time the noise of the filing went steadily on, only ceasing from time to time to instantly recommence. (book=blind-corner&ch=7&p=142)

## Blind Mice, C. Kay Scott (1921): 1 kept of 6

- K: It’s the duty of citizens to think and act. The good men stay away from the polls and let things slide, and the bad element gets in its dirty work, and the poor suffer. ([book=blind-mice&ch=11&p=78](/read/?book=blind-mice&ch=11&p=78))
- S: There is absolutely no generous spirit in you. I have overlooked everything and never refer to it. (book=blind-mice&ch=15&p=12)
- S: Make all the responsibility yours. John must never be humiliated, never know that you have suffered. (book=blind-mice&ch=26&p=102)
- P: Women have to take the responsibility for life. Besides, the man is the potential father, and until the woman has children she worships the potential father. (book=blind-mice&ch=26&p=105)
- P: Women are always deceiving men for their own good, you know, dear. (book=blind-mice&ch=26&p=115)
- S: It’s a good thing to know more people. We have practically no friends at all. (book=blind-mice&ch=33&p=31)

## Blue Hand, Edgar Wallace (1925): 0 kept of 4

- P: A service rendered by a man to a woman may not lead very much farther to a better acquaintance. When a woman helps a man it is invariably the beginning of a friendship. Women are suspicious of the services which men give, and yet feel responsible for the man they have helped, even to the slightest extent. (book=blue-hand&ch=2&p=21)
- S: There is a great future for you, and I hope that you will not ruin that career by an infatuation which has the appearance at the moment of being love. (book=blue-hand&ch=18&p=37)
- S: For every blow, for every joint on every finger of the hand that struck the blow, she should have pain. Pain and terror. (book=blue-hand&ch=31&p=15)
- S: We shipmen have plenty of time to think, and that is the conclusion that I have reached, that a hundred thousand pounds would make all the difference between a life of work and a life of ease. (book=blue-hand&ch=45&p=24)

## Brewster’s Millions, George Barr McCutcheon (1902): 1 kept of 5

- S: All I have to do is to cut a few purse strings and there is but one natural conclusion. (book=brewsters-millions&ch=3&p=43)
- S: All I ask of you is to come to the party and put up a good imitation of having the time of your life. (book=brewsters-millions&ch=14&p=16)
- S: Every time I come near you, child, you seem to have something else to do. (book=brewsters-millions&ch=20&p=29)
- K: We never can be poor while we have love as a treasure. ([book=brewsters-millions&ch=29&p=26](/read/?book=brewsters-millions&ch=29&p=26))
- S: There is nothing now in the way of having the wedding at nine, instead of at seven. In fact, I have a reason for wanting my whole fortune to come to me then. You will be all that I have in the world, child, but I am the happiest man alive. (book=brewsters-millions&ch=33&p=16)

## Brood of the Witch-Queen, Sax Rohmer (1918): 1 kept of 3

- S: A man mentally overtired sleeps either dreamlessly, or dreams with a vividness greater than that characterising the dreams of normal slumber. Dr. Cairn dreamt a vivid dream. (book=brood-of-the-witch-queen&ch=14&p=0)
- S: There is not a moment to waste, and although I fear that we are too late, it is just possible we may be in time to prevent a dreadful crime. (book=brood-of-the-witch-queen&ch=17&p=55)
- K: There is a courage which is not physical, nor is it entirely moral; a courage often lacking in the most intrepid soldier. ([book=brood-of-the-witch-queen&ch=26&p=10](/read/?book=brood-of-the-witch-queen&ch=26&p=10))

## Brown on Resolution, C. S. Forester (1929): 1 kept of 3

- K: There is a sublime, hard satisfaction in awaiting death when one has done all that could be done to avert it. ([book=brown-on-resolution&ch=13&p=44](/read/?book=brown-on-resolution&ch=13&p=44))
- S: No one would dream of asking for anything else; there was nothing else in all this world one-millionth part as valuable as water. (book=brown-on-resolution&ch=18&p=14)
- S: German sailors must fight to the death, so that those that follow after might have at least a glorious failure to look back upon. Four hundred men must die for that sole purpose; at least let it be recorded that they died not unwillingly. (book=brown-on-resolution&ch=20&p=23)

## Bulldog Drummond, H. C. McNeile (1920): 0 kept of 3

- S: All that I have, dear old flick, is yours for the asking. What can I do? (book=bulldog-drummond&ch=8&p=28)
- S: All we can do is to put our noses inside that ledger, and see the book of the words. (book=bulldog-drummond&ch=28&p=2)
- S: In the lands that lie beyond the snows we have nothing to conceal. There is nothing that can be concealed, because all is known. (book=bulldog-drummond&ch=35&p=16)

## Call Mr. Fortune, H. C. Bailey (1920): 0 kept of 9

- S: Nobody noticed it. It’s a good way from the house, you see, and a mile from the farm. A shot or so—what’s that in the open country? (book=call-mr-fortune&ch=2&p=83)
- S: It is the truth. Don’t you know it’s the truth? O God! (book=call-mr-fortune&ch=2&p=230)
- S: Life is real, life is earnest, Lomas. And the grave is not the goal. That’s because of our filthy profession, which is always bothering the corpses. (book=call-mr-fortune&ch=3&p=162)
- S: All in good time. Only an admirer at present, darling. (book=call-mr-fortune&ch=4&p=130)
- S: A man who putts like that must have something on his conscience. And don’t you resign for all the politicians outside hell. (book=call-mr-fortune&ch=5&p=50)
- S: All burnt in that basket. Rather odd there is not so much as a book. (book=call-mr-fortune&ch=7&p=119)
- S: Human. Human greed, human lust, human hostility. But this is diabolical. Sheer evil for evil’s sake. (book=call-mr-fortune&ch=8&p=60)
- S: Always has. Temperate, very quiet style, a thorough good master, generous to his employees, and always ready to come down handsome for a good cause. (book=call-mr-fortune&ch=8&p=76)
- S: Men hate to see women eat, don’t they? But do men always make teas like this? (book=call-mr-fortune&ch=10&p=64)

## Cane, Jean Toomer (1923): 2 kept of 11

- S: Karintha is a woman. Young men run stills to make her money. Young men go to the big cities and run on the road. Young men go away to college. (book=cane&ch=0&p=8)
- K: In time, for though the sun is setting on / A song-lit race of slaves, it has not set; / Though late, O soil, it is not too late yet / To catch thy plaintive soul, leaving, soon gone, / Leaving, to catch thy plaintive soul soon gone. ([book=cane&ch=7&p=2](/read/?book=cane&ch=7&p=2))
- S: It is the mutter of powerful underground races. Dan has a picture of all the people rushing to put their ears against walls, to listen to it. The next world-savior is coming up that way. (book=cane&ch=28&p=14)
- S: It is a thing of wisdom and tenderness, of suffering and beauty. Dan looks down. The eyes are calm and luminous. (book=cane&ch=29&p=53)
- S: It is a healthy pink the blue of evening tints a purple pallor. Art is happy and confident in the good looks that his mirror gave him. Bubbling over with a joy he must spend now if the night is to contain it all. (book=cane&ch=34&p=0)
- S: Jesus, how still everything is. Does the world know how still it is? People make noise. (book=cane&ch=36&p=27)
- P: There is a seediness about it. It seems as though the fittings have given a frugal service to at least seven generations of middle-class shop-owners. An open grate burns cheerily in contrast to the gray cold changed autumn weather. (book=cane&ch=37&p=0)
- D: Have a drink. Thats right. Drink corn licker, love th girls, an listen t th old man mumblin sin. (book=cane&ch=40&p=34)
- S: Never seen signs of none. Death. Death. Sin an Death. (book=cane&ch=41&p=33)
- S: Youre an old man, a dead fish man, an black at that. Theyve put y here t die, damn fool y are not t know it. Do y know how many feet youre under ground? (book=cane&ch=41&p=36)
- K: Outside, the sun arises from its cradle in the treetops of the forest. Shadows of pines are dreams the sun shakes from its eyes. The sun arises. Gold-glowing child, it steps into the sky and sends a birth-song slanting down gray dust streets and sleepy windows of the southern town. ([book=cane&ch=41&p=87](/read/?book=cane&ch=41&p=87))

## Captains Courageous, Rudyard Kipling (1897): 0 kept of 1

- S: Never mind how the bait sets. They’ll bite on the bare hook. (book=captains-courageous&ch=2&p=150)

## Castle Rackrent, Maria Edgeworth (1800): 0 kept of 1

- S: Never did any gentleman live and die more beloved in the country by rich and poor. (book=castle-rackrent&ch=0&p=13)

## Catriona, Robert Louis Stevenson (1893): 1 kept of 2

- K: There is not anything more bitter than to lose a fancied friend. ([book=catriona&ch=20&p=61](/read/?book=catriona&ch=20&p=61))
- S: It is a good estate; what matters that to a lone man that has enough already? (book=catriona&ch=26&p=15)

## Charlotte Temple, Susanna Haswell Rowson (1791): 1 kept of 2

- K: In affairs of love, a young heart is never in more danger than when attempted by a handsome young soldier. ([book=charlotte-temple&ch=5&p=10](/read/?book=charlotte-temple&ch=5&p=10))
- N: Nature’s last, best gift: / Creature in whom excell’d, whatever could / To sight or thought be nam’d! / Holy, divine! good, amiable, and sweet! (book=charlotte-temple&ch=11&p=0)

## Children’s Stories, Oscar Wilde (1888): 8 kept of 10

- K: I have read all that the wise men have written, and all the secrets of philosophy are mine, yet for want of a red rose is my life made wretched. ([book=childrens-stories&ch=1&p=2](/read/?book=childrens-stories&ch=1&p=2))
- K: Sweet is the scent of the hawthorn, and sweet are the bluebells that hide in the valley, and the heather that blows on the hill. Yet Love is better than Life, and what is the heart of a bird compared to the heart of a man? ([book=childrens-stories&ch=1&p=30](/read/?book=childrens-stories&ch=1&p=30))
- S: It is not half as useful as Logic, for it does not prove anything, and it is always telling one of things that are not going to happen, and making one believe things that are not true. (book=childrens-stories&ch=1&p=61)
- K: Love is all very well in its way, but friendship is much higher. Indeed, I know of nothing in the world that is either nobler or rarer than a devoted friendship. ([book=childrens-stories&ch=3&p=4](/read/?book=childrens-stories&ch=3&p=4))
- K: Anybody can say charming things and try to please and to flatter, but a true friend always says unpleasant things, and does not mind giving pain. ([book=childrens-stories&ch=3&p=67](/read/?book=childrens-stories&ch=3&p=67))
- K, cut: Romance never dies. It is like the moon, and lives forever. ([book=childrens-stories&ch=4&p=16](/read/?book=childrens-stories&ch=4&p=16); from: Romance never dies. It is like the moon, and lives forever. The bride and bridegroom, for instance, love each other very dearly.)
- S: All his poor relations, to whom he would never speak, except with a sneer, shot up into the sky like wonderful golden flowers with blossoms of fire. (book=childrens-stories&ch=4&p=63)
- K: I have no sympathy myself with industry of any kind, least of all with such industries as you seem to recommend. Indeed, I have always been of opinion that hard work is simply the refuge of people who have nothing whatever to do. ([book=childrens-stories&ch=4&p=89](/read/?book=childrens-stories&ch=4&p=89))
- K: The world is wide, and there is Heaven also, and Hell, and that dim twilight house that lies between. ([book=childrens-stories&ch=7&p=98](/read/?book=childrens-stories&ch=7&p=98))
- K: Surely thou hast but little joy out of thy love. Thou art as one who in time of death pours water into a broken vessel. Thou givest away what thou hast, and nought is given to thee in return. ([book=childrens-stories&ch=7&p=259](/read/?book=childrens-stories&ch=7&p=259))

## Chivalry, James Branch Cabell (1921): 1 kept of 1

- K: Friend! ah, fair, sweet friend! the man is human and must die, but love, we read, is immortal. ([book=chivalry&ch=9&p=9](/read/?book=chivalry&ch=9&p=9))

## Cimarron, Edna Ferber (1930): 0 kept of 6

- S: Whatever in the world does it mean? Something romantic, I do hope. (book=cimarron&ch=1&p=19)
- S: Women with iron in ’em. Women who wanted land and a home. Pioneer women. (book=cimarron&ch=1&p=34)
- S: All that horrible shooting—all those people around you—Cim screaming—and then to find that woman smirking and talking. Bad enough if you’d never seen her before. (book=cimarron&ch=9&p=11)
- F: ‘Dreams of doing good for good-for-nothing people.’ (book=cimarron&ch=9&p=127)
- P: A man’s country it seemed to be, ruled by men for men. (book=cimarron&ch=17&p=1)
- P: Men fought, stole, killed, died for a piece of ground beneath whose arid surface lay who knew what wealth of fluid richness. Every barren sunbaked farm was a potential fortune; every ditch and draw and dried-up creek bed might conceal liquid treasure. (book=cimarron&ch=19&p=5)

## On the Duty of Civil Disobedience, Henry David Thoreau (1849): 11 kept of 13

- S: It is excellent, we must all allow; yet this government never of itself furthered any enterprise, but by the alacrity with which it got out of its way. It does not keep the country free. (book=civil-disobedience&ch=0&p=5)
- K, cut: I think that we should be men first, and subjects afterward. It is not desirable to cultivate a respect for the law, so much as for the right. ([book=civil-disobedience&ch=0&p=10](/read/?book=civil-disobedience&ch=0&p=10); from: Why has every man a conscience, then? I think that we should be men first, and subjects afterward. It is not desirable to cultivate a respect for the law, so much as for the right.)
- K: It is truly enough said that a corporation has no conscience; but a corporation of conscientious men is a corporation with a conscience. Law never made men a whit more just; and, by means of their respect for it, even the well-disposed are daily made the agents of injustice. ([book=civil-disobedience&ch=0&p=11](/read/?book=civil-disobedience&ch=0&p=11))
- F: Men at all? or small movable forts and magazines, at the service of some unscrupulous man in power? (book=civil-disobedience&ch=0&p=13)
- K, cut: All men recognize the right of revolution; that is, the right to refuse allegiance to and to resist the government, when its tyranny or its inefficiency are great and unendurable. ([book=civil-disobedience&ch=0&p=21](/read/?book=civil-disobedience&ch=0&p=21); from: All men recognize the right of revolution; that is, the right to refuse allegiance to and to resist the government, when its tyranny or its inefficiency are great and unendurable. But almost all say that such is not the case now.)
- K: In other words, when a sixth of the population of a nation which has undertaken to be the refuge of liberty are slaves, and a whole country is unjustly overrun and conquered by a foreign army, and subjected to military law, I think that it is not too soon for honest men to rebel and revolutionize. ([book=civil-disobedience&ch=0&p=23](/read/?book=civil-disobedience&ch=0&p=23))
- K: It is not so important that many should be as good as you, as that there be some absolute goodness somewhere; for that will leaven the whole lump. ([book=civil-disobedience&ch=0&p=31](/read/?book=civil-disobedience&ch=0&p=31))
- K: There are nine hundred and ninety-nine patrons of virtue to one virtuous man; but it is easier to deal with the real possessor of a thing than with the temporary guardian of it. ([book=civil-disobedience&ch=0&p=34](/read/?book=civil-disobedience&ch=0&p=34))
- K: All voting is a sort of gaming, like chequers or backgammon, with a slight moral tinge to it, a playing with right and wrong, with moral questions; and betting naturally accompanies it. The character of the voters is not staked. ([book=civil-disobedience&ch=0&p=35](/read/?book=civil-disobedience&ch=0&p=35))
- K, cut: A wise man will not leave the right to the mercy of chance, nor wish it to prevail through the power of the majority. There is but little virtue in the action of masses of men. ([book=civil-disobedience&ch=0&p=36](/read/?book=civil-disobedience&ch=0&p=36); from: It is only expressing to men feebly your desire that it should prevail. A wise man will not leave the right to the mercy of chance, nor wish it to prevail through the power of the majority. There is but little virtue in the action of masses of men.)
- K: A man has not everything to do, but something; and because he cannot do everything, it is not necessary that he should do something wrong. ([book=civil-disobedience&ch=0&p=56](/read/?book=civil-disobedience&ch=0&p=56))
- K, cut: The lawyer’s truth is not Truth, but consistency, or a consistent expediency. ([book=civil-disobedience&ch=0&p=128](/read/?book=civil-disobedience&ch=0&p=128); from: Comparatively, he is always strong, original, and, above all, practical. Still his quality is not wisdom, but prudence. The lawyer’s truth is not Truth, but consistency, or a consistent expediency.)
- K: Truth is always in harmony with herself, and is not concerned chiefly to reveal the justice that may consist with wrongdoing. ([book=civil-disobedience&ch=0&p=129](/read/?book=civil-disobedience&ch=0&p=129))

## Cousin Henry, Anthony Trollope (1879): 1 kept of 8

- S: A woman not born to be a Jones may have the luck to become one by marriage, but that will never be the case with me. (book=cousin-henry&ch=0&p=27)
- S: Whatever you do, never suggest that the money coming from it all is less than it ought to be. (book=cousin-henry&ch=2&p=55)
- S: Every will does that as a matter of course. But then there may always be another and a later will. (book=cousin-henry&ch=5&p=16)
- S: There is a man ready to marry you, and there is the money. Anybody can see with half an eye what is your duty. (book=cousin-henry&ch=11&p=33)
- F: How can a girl be angry with a man whose love is so good, so true? (book=cousin-henry&ch=11&p=41)
- P: Every human being who eats and wears clothes and earns nothing is a burden. (book=cousin-henry&ch=15&p=38)
- S: There are a few words which must be settled between you and me before the day comes, and no time has to be lost. (book=cousin-henry&ch=17&p=45)
- K: There are occasions in which the truth must be screwed out of a man. ([book=cousin-henry&ch=21&p=16](/read/?book=cousin-henry&ch=21&p=16))

## Craig Kennedy Stories, Arthur B. Reeve (1910): 0 kept of 6

- Q: The forcing of man’s secrets is like the forcing of nature’s secrets. Both are pieces of detective work. The methods employed in the detection of crime are, or rather should be, like the methods employed in the process of discovering scientific truth. (book=craig-kennedy-stories&ch=1&p=127)
- Q: Never—if in the end justice is done. Have you the will? (book=craig-kennedy-stories&ch=2&p=141)
- Q: One never has difficulty in getting up early in the country: it is so noisy, at least to a city-bred man. City noise at five a.m. is sepulchral silence compared with bucolic activity at that hour. (book=craig-kennedy-stories&ch=3&p=74)
- Q: It is not unreasonable to suppose that some day someone will be able to make large diamonds synthetically by the same process. (book=craig-kennedy-stories&ch=6&p=126)
- Q: Just think of it: so far we haven’t a clue, at least none that shows the slightest promise, although we have worked night and day for a week. It’s all darkness. The facts are so simple that they give us nothing to work on. (book=craig-kennedy-stories&ch=7&p=30)
- Q: All the evidence we shall get will be of an innocent social clubroom downstairs. The gambling is all on the second floor, beyond this door, in a room without a window in it. (book=craig-kennedy-stories&ch=12&p=22)

## Cup of Gold, John Steinbeck (1929): 5 kept of 13

- S: All this—all—is because of the dank breathing of the jungle. You cannot sleep in it nor lie in it, nor live in it at all but it breathes on you and withers you. (book=cup-of-gold&ch=0&p=54)
- K: There is a peace in the tropic oceans which passes a desire for understanding. Destination is no longer an end, but only to be sailing, sailing, out of the kingdom of time. ([book=cup-of-gold&ch=9&p=69](/read/?book=cup-of-gold&ch=9&p=69))
- K, cut: Experience is never wasted on the sharp albeit humble soul. ([book=cup-of-gold&ch=9&p=89](/read/?book=cup-of-gold&ch=9&p=89); from: You do your work and trust in God, and it may be a very good thing for you. Experience is never wasted on the sharp albeit humble soul.)
- F: There are books on the shelves that you have never read. (book=cup-of-gold&ch=13&p=24)
- S: Every man a hero! We shall have a mad riot of a time. (book=cup-of-gold&ch=19&p=26)
- S: Never speak of it—Elizabeth—you promise—never—never to speak of it? (book=cup-of-gold&ch=20&p=14)
- S: Every man of you will be rich if we succeed. (book=cup-of-gold&ch=25&p=12)
- G: (not listed)
- K: It is a small gift to a man to know what he has missed. Many people have no other gift during their whole lives. ([book=cup-of-gold&ch=27&p=15](/read/?book=cup-of-gold&ch=27&p=15))
- K: All men who break the bars of mediocrity commit frightful sins. ([book=cup-of-gold&ch=28&p=55](/read/?book=cup-of-gold&ch=28&p=55))
- S: It is not as though we were children to have secrets. We are men, brave men and strong. We may confide in each other. (book=cup-of-gold&ch=29&p=37)
- K: Nothing is as good or as bad as the telling of it. ([book=cup-of-gold&ch=31&p=50](/read/?book=cup-of-gold&ch=31&p=50))
- P: A man may do what it is profitable to do. (book=cup-of-gold&ch=32&p=19)

## Darby O’Gill and the Good People, Herminie Templeton Kavanagh (1903): 2 kept of 3

- D: Every woman proudly claimed to own an’ conthrol the handsomest, loikeliest man that ever throd in brogues. (book=darby-ogill-and-the-good-people&ch=7&p=1)
- K: There’s nothing puts so much high courage an’ clear, steadfast purpose in a man’s heart, if it be properly given, as a kiss from the woman he loves. ([book=darby-ogill-and-the-good-people&ch=8&p=72](/read/?book=darby-ogill-and-the-good-people&ch=8&p=72))
- K: There’s just so much fear in every man, just exactly as there is a certain amount of courage, an’ whin the fear is all spilt a man aither fights or dies. ([book=darby-ogill-and-the-good-people&ch=11&p=95](/read/?book=darby-ogill-and-the-good-people&ch=11&p=95))

## Death Comes for the Archbishop, Willa Cather (1927): 2 kept of 8

- P: All about it crowded the oven-shaped hills—nothing to hint of water until it rose miraculously out of the parched and thirsty sea of sand. (book=death-comes-for-the-archbishop&ch=2&p=30)
- S: Every time you think of these mules, you will feel pride in your good deed. (book=death-comes-for-the-archbishop&ch=5&p=58)
- S: Every stone in that structure, every handful of earth in those many thousand pounds of adobe, was carried up the trail on the backs of men and boys and women. (book=death-comes-for-the-archbishop&ch=9&p=33)
- P: In the grey dust of the enclosed garden two thin, half-dead peach trees still struggled with the drouth, the kind of unlikely tree that grows up from an old root and never bears. By the wall yellow suckers put out from an old vine stump, very thick and hard, which must once have borne its ripe clusters. (book=death-comes-for-the-archbishop&ch=9&p=40)
- S: It is not expedient to interfere. The church is strong, the people are devout. (book=death-comes-for-the-archbishop&ch=13&p=76)
- F: All in good time. But a man does not let go of this world so easily. (book=death-comes-for-the-archbishop&ch=14&p=45)
- K: Old people, who have felt blows and toil and known the world’s hard hand, need, even more than children do, a woman’s tenderness. Only a Woman, divine, could know all that a woman can suffer. ([book=death-comes-for-the-archbishop&ch=18&p=32](/read/?book=death-comes-for-the-archbishop&ch=18&p=32))
- K: To fulfil the dreams of one’s youth; that is the best that can happen to a man. No worldly success can take the place of that. ([book=death-comes-for-the-archbishop&ch=23&p=52](/read/?book=death-comes-for-the-archbishop&ch=23&p=52))

## Diverging Roads, Rose Wilder Lane (1919): 3 kept of 8

- K, cut: There is a peculiar quality in the somnolence of an old town in which little has occurred for many years. It is the unease of relaxation without repose, the unease of one who lies too late in bed, aware that he should be getting up. ([book=diverging-roads&ch=0&p=0](/read/?book=diverging-roads&ch=0&p=0); from: There is a peculiar quality in the somnolence of an old town in which little has occurred for many years. It is the unease of relaxation without repose, the unease of one who lies too late in bed, aware that he should be getting up. The men who lounge aimlessly about the street corners cannot be wholly idle.)
- S: All I want is just to dance all night long. That’s what I really love. (book=diverging-roads&ch=7&p=41)
- K: Truth is just simply truth, that’s all, and it’s up to us to tell it all the time. ([book=diverging-roads&ch=10&p=107](/read/?book=diverging-roads&ch=10&p=107))
- S: Nobody knows how I hate business—nothing but an exploiting of stupid people by people just a little less stupid. (book=diverging-roads&ch=16&p=62)
- K: Life clears itself, like running water. It will be all right somehow. ([book=diverging-roads&ch=17&p=7](/read/?book=diverging-roads&ch=17&p=7))
- S: A man that is a fool is a fool. But I want back some of the money, so I can move my family to the city and live till I get a job. It is no more than justice, and I come to ask you for it. (book=diverging-roads&ch=19&p=9)
- S: Think of all the women like us—thousands more every year—who don’t have children. We’re really the best type of women. We’re the women that ought to have them. (book=diverging-roads&ch=20&p=139)
- P: Every one of us has someone around in the background, sending us flowers. A woman without a man who loves her feels like a promissory note without an endorsement. But marriage! (book=diverging-roads&ch=20&p=145)

## Doctor Syn, Russell Thorndike (1915): 0 kept of 3

- S: Nothing else moved at all, except perhaps the light shed by the flickering candle, which danced shadows of the two weird men upon the whitewashed wall. (book=doctor-syn&ch=16&p=16)
- S: It is a fortified town, an ancient stronghold against whose walls the sea at one time used to beat but has long since receded. (book=doctor-syn&ch=32&p=9)
- S: There are so few who can give up all to this work. (book=doctor-syn&ch=35&p=7)

## Dodsworth, Sinclair Lewis (1929): 2 kept of 7

- S: Every stippling of soot on the lifeboats, every chair in the smoking-room, every table along one’s own aisle in the dining salon, to be noted and recalled, in an exhilarated and heightened observation. (book=dodsworth&ch=4&p=35)
- S: It is a joyous town, and its chief joy is in its jealousies. Every citizen is in rivalry with all the others in his knowledge of French, of museums, of wine, and of restaurants. (book=dodsworth&ch=11&p=61)
- S: Each of these castes is subdivided according to one’s preference for smart society or society so lofty that it need not be smart, society given to low bars and earnest drinking, the society of business exploitation, or that most important society of plain loafing. (book=dodsworth&ch=11&p=70)
- S: Nobody’s hired us to come here and be stylish! We haven’t got any duty involved! Back home there may have been a law against enjoying ourselves the way we wanted to, but there’s none here! (book=dodsworth&ch=11&p=92)
- K: It is the awful toil which is the most distressing phase of travel. If there is anything worse than the aching tedium of staring out of car windows, it is the irritation of getting tickets, packing, finding trains, lying in bouncing berths, washing without water, digging out passports, and fighting through customs. ([book=dodsworth&ch=20&p=6](/read/?book=dodsworth&ch=20&p=6))
- S: We love to make money, but we love to spend it. We’re all like sailors on a spree. We have to have every parrot that’s on sale on the waterfront. (book=dodsworth&ch=22&p=74)
- K: A man alone at a café table in the more intellectual portions of Paris, and not apparently expecting someone, is always a man suspect. ([book=dodsworth&ch=26&p=14](/read/?book=dodsworth&ch=26&p=14))

## Dorothy and the Wizard in Oz, L. Frank Baum (1908): 0 kept of 3

- F: What is your sorcery good for if it cannot tell us the truth? (book=dorothy-and-the-wizard-in-oz&ch=2&p=12)
- S: All people need rest, even if they are made of wood, and as there is no night here they select a certain time of the day in which to sleep or doze. (book=dorothy-and-the-wizard-in-oz&ch=11&p=28)
- S: All the piglets are exactly alike, so no one can dispute your word. This deception will save Eureka’s life, and then we may all be happy again. (book=dorothy-and-the-wizard-in-oz&ch=17&p=56)

## Edward III, William Shakespeare (1596): 4 kept of 5

- K: Why then, give sin a passport to offend, / And youth the dangerous rein of liberty: / Blot out the strict forbidding of the law; / And cancel every canon, that prescribes / A shame for shame or penance for offence. ([book=edward-iii&ch=2&p=100](/read/?book=edward-iii&ch=2&p=100))
- K, cut: Deep are the blows made with a mighty axe: / That sin doth ten times aggravate itself, / That is committed in a holy place: / An evil deed, done by authority, / Is sin and subornation: deck an ape / In tissue, and the beauty of the robe / Adds but the greater scorn unto the beast. ([book=edward-iii&ch=2&p=102](/read/?book=edward-iii&ch=2&p=102); from: The loathed carrion that it seems to kiss: / Deep are the blows made with a mighty axe: / That sin doth ten times aggravate itself, / That is committed in a holy place: / An evil deed, done by authority, / Is sin and subornation: deck an ape / In tissue, and the beauty of the robe / Adds but the greater scorn unto the beast.)
- S: As all the immodest poison of thy throat / Is scandalous and most notorious lies, / And our pretended quarrel is truly just, / So end the battle when we meet to day: / May either of us prosper and prevail / Or, luckless curst, receive eternal shame! (book=edward-iii&ch=6&p=23)
- K: If we do fear, with fear we do but aid / The thing we fear to seize on us the sooner: / If we fear not, then no resolved proffer / Can overthrow the limit of our fate: / For, whether ripe or rotten, drop we shall, / As we do draw the lottery of our doom. ([book=edward-iii&ch=12&p=25](/read/?book=edward-iii&ch=12&p=25))
- K: It is a glorious thing, to stablish peace; / And kings approach the nearest unto God, / By giving life and safety unto men. ([book=edward-iii&ch=16&p=10](/read/?book=edward-iii&ch=16&p=10))

## Emily of New Moon, L. M. Montgomery (1923): 0 kept of 5

- S: All we require of you is to be a good and contented child and to conduct yourself with becoming prudence and modesty. (book=emily-of-new-moon&ch=5&p=83)
- S: Everybody is unhappy by spells. But creatures who have pointed ears shouldn’t be unhappy. It’s only mortals who should be that. (book=emily-of-new-moon&ch=17&p=70)
- S: It is the most be-rhymed subject in the world—and always will be, because it is poetry incarnate itself. You can never be a real poet if you haven’t made at least one poem about spring. (book=emily-of-new-moon&ch=20&p=80)
- S: To lie there alone all night—to fancy the earth was slipping over—waiting for help that would never come—Emily could hardly restrain a shudder that might have been ruinous. (book=emily-of-new-moon&ch=25&p=6)
- S: We are going to be good friends—we are good friends. (book=emily-of-new-moon&ch=25&p=98)

## Eminent Victorians, Lytton Strachey (1918): 2 kept of 3

- K: A man may be of a scrupulous and impeccable honesty, and yet his respect for the truth—it cannot be denied—may be insufficient. ([book=eminent-victorians&ch=3&p=36](/read/?book=eminent-victorians&ch=3&p=36))
- K: To be happy, a man must be like a well-broken, willing horse, ready for anything. Events will go as God likes. ([book=eminent-victorians&ch=20&p=81](/read/?book=eminent-victorians&ch=20&p=81))
- S: I can do nothing more. Go, and collect all the people you can on the lines, and make a good stand. (book=eminent-victorians&ch=20&p=476)

## English as She Is Spoke, Pedro Carolino and José da Fonseca (1855): 0 kept of 1

- P: There is a reason for that, it is that you cannot to sell its. (book=english-as-she-is-spoke&ch=2&p=303)

## Ethan Frome, Edith Wharton (1911): 0 kept of 1

- S: It is a tricky place, though. The least swerve, and we’d never ha’ come up again. But I can measure distances to a hair’s-breadth—always could. (book=ethan-frome&ch=9&p=132)

## Exiles, James Joyce (1918): 0 kept of 2

- S: It is an act of union between man and woman. Even if we are often led to desire through the sense of beauty can you say that the beautiful is what we desire? (book=exiles&ch=0&p=421)
- S: There is one person in all this who is not a fool. And that is you. (book=exiles&ch=1&p=247)

## Father Henson’s Story of His Own Life, Josiah Henson (1858): 0 kept of 4

- P: I have no desire to represent the life of slavery as an experience of nothing but misery. God be praised, that however hedged in by circumstances, the joyful exuberance of youth will bound at times over them all. Ours is a lighthearted race. (book=father-hensons-story-of-his-own-life&ch=2&p=11)
- P: Sufficiency of food is a pretty important item in any man’s account of life; but is tenfold more so in that of the slave, whose appetite is always stimulated by as much labor as he can perform, and whose mind is little occupied by thought on subjects of deeper interest. (book=father-hensons-story-of-his-own-life&ch=6&p=3)
- P: There are many other settlements which are considerable; and, indeed, the colored population is scattered over a territory which does not fall far short of three hundred miles in extent, in each direction, and probably numbers not less than twenty thousand persons in all. (book=father-hensons-story-of-his-own-life&ch=17&p=18)
- P: No one who has never engaged in such business can have any idea of the many difficulties connected with so great an enterprise. (book=father-hensons-story-of-his-own-life&ch=19&p=1)

## Five Children and It, E. Nesbit (1902): 2 kept of 6

- S: The children built a castle, of course, but castle-building is rather poor fun when you have no hope of the swishing tide ever coming in to fill up the moat and wash away the drawbridge, and, at the happy last, to wet everybody up to the waist at least. (book=five-children-and-it&ch=0&p=29)
- S: It is not wrong for men to go into public houses, only for children. (book=five-children-and-it&ch=1&p=82)
- K: May he be brave, and have the strong head to think with, and the strong heart to love with, and the strong hands to work with, and the strong feet to travel with, and always come safe home to his own. ([book=five-children-and-it&ch=2&p=172](/read/?book=five-children-and-it&ch=2&p=172))
- K: Have you ever been up at five o’clock on a fine summer morning? It is very beautiful. The sunlight is pinky and yellowy, and all the grass and trees are covered with dew-diamonds. ([book=five-children-and-it&ch=3&p=24](/read/?book=five-children-and-it&ch=3&p=24))
- S: Father says we need never be afraid if we don’t do anything wrong and always speak the truth. (book=five-children-and-it&ch=10&p=23)
- S: Let’s put flowers in all the vases, and try not to think about diamonds. After all, everything has come right in the end all the other times. (book=five-children-and-it&ch=10&p=33)

## Flight, Walter White (1926): 1 kept of 6

- F: There are lots of women and men who’d fit into neither of the classes you’ve given. (book=flight&ch=5&p=77)
- S: Women do that everywhere, it seems to me, and I often think men do more gossiping than women. Does it ever occur to you there are a lot of things on the other side of the shield? (book=flight&ch=5&p=87)
- S: Young people like you haven’t much patience for the old ways and customs—you, too, would in time have become unhappy there. (book=flight&ch=9&p=88)
- P: Men are simple creatures after all though we women make of them in our own minds an insoluble riddle. (book=flight&ch=14&p=43)
- S: There are women who are being kept and men who live the same way, doctors and lawyers, and about every class in the world represented here. (book=flight&ch=15&p=26)
- K: The great nation or people or civilization is not that one which has the greatest brute strength but the one which can serve mankind best. The machine has been created—and it in turn is mastering its creators. ([book=flight&ch=21&p=52](/read/?book=flight&ch=21&p=52))

## Freckles, Gene Stratton-Porter (1904): 1 kept of 4

- S: My friend knows a dozen others we could get out in a few days, and all you’d have to do would be to keep out of sight. Then you could take your money and skip some night, and begin life like a gentleman somewhere else. (book=freckles&ch=3&p=106)
- S: We all dearly love the boy. We have millions among us to do anything that money can accomplish. (book=freckles&ch=16&p=109)
- S: I never have known anything else, in all my life, but to love everyone and to have everyone love me. (book=freckles&ch=16&p=134)
- K: Nothing could make me love you more, and you never will do anything that will make me love you less. ([book=freckles&ch=19&p=72](/read/?book=freckles&ch=19&p=72))

## Futility, William Gerhardie (1922): 2 kept of 6

- S: Never misses a day. Sits, reads, eats, and then goes. And all without uttering a word. (book=futility&ch=5&p=31)
- P: What is marriage? A piece of paper. It’s absurd. It means nothing. (book=futility&ch=8&p=8)
- K: To be always waiting to begin to live. When is that upward movement in happiness, that splendid life that we are always waiting for, to begin at last? Somehow you wait for the spring. ([book=futility&ch=13&p=3](/read/?book=futility&ch=13&p=3))
- S: All is tumbling, going to ruin. In a month or so all business will stop, works will close down. The rouble will be valueless. (book=futility&ch=14&p=33)
- K, cut: Perhaps there is nothing that brings home so clearly the conviction of the temporary nature of human things as the sight of a dead body. ([book=futility&ch=21&p=29](/read/?book=futility&ch=21&p=29); from: Men and women would stoop over them, gaze and wonder. Perhaps there is nothing that brings home so clearly the conviction of the temporary nature of human things as the sight of a dead body.)
- G: (not listed)

## Gallions Reach, H. M. Tomlinson (1927): 5 kept of 24

- S: It is not like the streets of jasper. It does not smell of myrrh. Its gates are not praise. There is no joy in it even for the privileged. (book=gallions-reach&ch=1&p=2)
- S: A life devoted to the cherishing of this treasure gives to a devotee a countenance as grave as would golf or the obsequies of a dear friend. One rose in the sunlight, or a snail on the thorn, might seem to be above its dry and papery fame. Still, its virtue is there, powerful, though abstract and incredible. (book=gallions-reach&ch=1&p=3)
- P: Astonishing, that men should be so incurious, should be satisfied with names, and never try to get hold of life, to learn the feel of it. Civilisation made eunuchs of men. (book=gallions-reach&ch=2&p=25)
- S: Didn’t seem to know anything. The hairs numbered of that tide of heads? Poor little man on a cross! Humanity poured through time like a senseless fluid. (book=gallions-reach&ch=2&p=28)
- K: There might be some unknown but inexorable law of being which would have obedience at all costs. Though it broke your heart, it would make you do some of its work. ([book=gallions-reach&ch=2&p=32](/read/?book=gallions-reach&ch=2&p=32))
- S: Nothing really matters. That’s all. But you ought to show good taste, though, and that is fairly easy if you consider other people’s preferences are very funny. (book=gallions-reach&ch=3&p=57)
- S: You waste feeling on what will never know it. No doubt about it, men are the sentimentalists. Haven’t you learned yet that the art of commerce is the art of doing without more feeling than you need for luck? (book=gallions-reach&ch=3&p=82)
- S: A man who could die so easily should have kept quiet. Bad as a swindle. He would never have believed it. (book=gallions-reach&ch=5&p=8)
- S: Do you think we ever see anything at all? There’s nothing but names in the world, captain. Most of the names are old. (book=gallions-reach&ch=6&p=31)
- F: All rot that! Reason could always justify fears and desires. (book=gallions-reach&ch=7&p=11)
- K: There is no chart for what is of enduring importance to us, and nobody talks of what is of most importance to us. Infinity cannot be charted. ([book=gallions-reach&ch=8&p=4](/read/?book=gallions-reach&ch=8&p=4))
- S: Nobody will mind if you round on God. But leave the engines alone. (book=gallions-reach&ch=12&p=29)
- S: Like the rest of the servants, he’s on a length of string, and doesn’t always know who is pulling it, nor why. But it’s no good complaining of the way the world goes. (book=gallions-reach&ch=14&p=12)
- S: The old man? Yes. Well, this ship’s got a master. Colet, the old man’s all right, if anyone wants to know. (book=gallions-reach&ch=16&p=12)
- S: A man of your intelligence isn’t a seaman for nothing, either. It’s against nature. (book=gallions-reach&ch=21&p=9)
- K: There is no such thing as humanity. There are men and women. ([book=gallions-reach&ch=21&p=29](/read/?book=gallions-reach&ch=21&p=29))
- S: Nothing good is typical. It’s a surprise. I don’t know where my corkscrew is. Where is yours? (book=gallions-reach&ch=25&p=25)
- S: There is more in the forest about us than these people would care to whisper, at this time of night. There’s a woman they know of, for one thing. (book=gallions-reach&ch=26&p=45)
- S: Your sort always do. They’re an infernal nuisance to the world. No good talking sense to a noble conscience. That will find all the reasons there are for pleasing itself. (book=gallions-reach&ch=33&p=32)
- F: All right. All right. But this is what will happen. (book=gallions-reach&ch=33&p=36)
- K: What is the good of a campfire anywhere without a pal the other side of it? Life without comradeship would be ashes. ([book=gallions-reach&ch=34&p=0](/read/?book=gallions-reach&ch=34&p=0))
- K: There is something in leadership, then, which the people behind never guess till the man who should be in front is not. ([book=gallions-reach&ch=34&p=7](/read/?book=gallions-reach&ch=34&p=7))
- S: Nothing there. Just as well not to worry when you can’t see anything. Wait till you do. It might be good fun to manoeuvre this party through to the sea; an attractive substitute for the loss of the tin. (book=gallions-reach&ch=34&p=8)
- S: Nothing like that for a long time. What a number of women, too, and all as cool and vivacious as the wind in the palms; perhaps not a shadow of the other world in the mind of one of them. (book=gallions-reach&ch=39&p=1)

## Giant’s Bread, Agatha Christie (1930): 4 kept of 23

- S: There are things in which I take pleasure—there are other things—such as the music of today—which do not give me pleasure. But all the same I know genius when I meet it. (book=giants-bread&ch=0&p=52)
- S: Nothing that can be put right. The horse that gets left at the post never has much chance of making good—and the fact that it’s the horse’s own fault doesn’t make matters any better. (book=giants-bread&ch=17&p=24)
- S: Always making love to some woman or other. Nursemaids, hospital nurses—it’s all one to you. (book=giants-bread&ch=18&p=10)
- S: Nobody knows that better than I do. But there’s give and take, you know. Give and take. That’s married life in a nutshell—give and take. (book=giants-bread&ch=21&p=10)
- P: Women are too good for us, not a doubt of it. (book=giants-bread&ch=21&p=53)
- P: Women are angels and men aren’t, and women have got to make allowances. Always have had to and always will. (book=giants-bread&ch=21&p=55)
- G: (not listed)
- S: The world never likes anything new—but I say it could be made to. Taken the right way, it could be made to. But you’ve got to know just what will go down and what won’t. (book=giants-bread&ch=35&p=10)
- S: You didn’t think of it as marrying for money. Nell, with the boundless optimism of youth, had always pictured herself falling in love with a nice, rich man. (book=giants-bread&ch=51&p=53)
- K: Time is only another dimension of space. You can move to and fro in time just as you can move to and fro in space. Half your dreams are only confused memories of the future. ([book=giants-bread&ch=57&p=99](/read/?book=giants-bread&ch=57&p=99))
- S: Men were like that—they never understood or cared. Love—that seemed to solve everything. But really it didn’t solve anything at all. (book=giants-bread&ch=64&p=14)
- S: It made much more difference to women—to be gay and pretty and admired and have a good time—none of those things affected men. (book=giants-bread&ch=67&p=4)
- F: Nobody ever does. Fortunately—or nothing ever would be finished. (book=giants-bread&ch=67&p=36)
- S: Money talks. I handle money—our relations in Russia handle money. We know. From the way money has been behaving for some time, we can guess what is in the wind. (book=giants-bread&ch=70&p=79)
- S: All the cruelty and the wickedness and the waste of war. And they’ll stand together so that such a thing shall never happen again. (book=giants-bread&ch=73&p=27)
- K: One has to live one’s life—to gain experience. Anything is better than shrinking from life. ([book=giants-bread&ch=73&p=66](/read/?book=giants-bread&ch=73&p=66))
- S: Nothing of the sort. You women are all alike. Carrie sulked for a week when I insisted on her making a proper will. We don’t want good money to go out of the family. (book=giants-bread&ch=80&p=25)
- K, cut: Poverty combined with love in a cottage was one thing. Poverty without love to soften it was another. ([book=giants-bread&ch=82&p=4](/read/?book=giants-bread&ch=82&p=4); from: Worried over money, not strong enough to undertake fresh work, nothing to do but sit and brood. Poverty combined with love in a cottage was one thing. Poverty without love to soften it was another.)
- S: Love will be a thing of beauty to you forever. (book=giants-bread&ch=88&p=109)
- S: All such beastly things. All the things that—really—I didn’t want to face. I seem to have been an awful coward all my life. Always turning away from things I didn’t want to look at. (book=giants-bread&ch=97&p=28)
- S: There will be thousands of millions of happy children and only a hundred thousand martyrs who have taken on themselves the curse of good and evil. (book=giants-bread&ch=102&p=2)
- K: It is the individualists who carry on the torch. Men welded into a vast machine must ultimately perish. For the machine is soulless and will end as scrap iron. ([book=giants-bread&ch=102&p=3](/read/?book=giants-bread&ch=102&p=3))
- P: We don’t know anything about the shape of music, We don’t know anything about the shape of anything, for that matter—because there’s always one side open to space. (book=giants-bread&ch=106&p=7)

## The Golden Bowl, Henry James (1904): 1 kept of 8

- F: The world, the beautiful, world—or everything in it that is beautiful. (book=golden-bowl&ch=0&p=48)
- K: One can never be ideally sure of anything. There are always possibilities. ([book=golden-bowl&ch=3&p=176](/read/?book=golden-bowl&ch=3&p=176))
- P: Amiability, of a truth, is an aid to success; it has even been known to be the principle of large accumulations; but the link, for the mind, is none the less fatally missing between proof, on such a scale, of continuity, if of nothing more insolent, in one field, and accessibility to distraction in every other. (book=golden-bowl&ch=6&p=13)
- S: Nothing—in spite of everything—will happen. Nothing has happened. Nothing is happening. (book=golden-bowl&ch=23&p=150)
- S: Do you consider that we are careless of mankind?—living as we do in the biggest crowd in the world, and running about always pursued and pursuing. (book=golden-bowl&ch=28&p=36)
- S: It is always more interesting to us than any other crime; it has at least that for it. (book=golden-bowl&ch=30&p=12)
- S: Nothing—you’re not worthy of any. One’s punishment is in what one feels, and what will make ours effective is that we shall feel. (book=golden-bowl&ch=30&p=100)
- S: The removal of everything is, after all, but a detail. That can always be done; with money, as he spends it, everything can. (book=golden-bowl&ch=38&p=111)

## Green Forest Stories, Thornton W. Burgess (1921): 0 kept of 10

- Q: Autumn is often called the sad time of the year, and it is the sad time. But it shouldn’t be. Old Mother Nature never intended that it should be. (book=green-forest-stories&ch=3&p=2)
- Q: It is the season when food is plentiful, and everyone is fat and is, or ought to be, care free. (book=green-forest-stories&ch=3&p=2)
- Q: Nothing is true fun which makes others uncomfortable, but somehow a great many people seem to forget this. (book=green-forest-stories&ch=47&p=8)
- Q: It is a queer thing, but a half right never is as good as a whole right, while a half wrong often, very often, is as bad as a whole wrong. (book=green-forest-stories&ch=51&p=2)
- Q: Nothing in this world worth having is gained without some risk. The thing to do is to make sure that the risk is as small as possible. (book=green-forest-stories&ch=69&p=6)
- Q: Whitefoot is one of those wise little people who never allow unpleasant things of the past to spoil their present happiness, and who never borrow trouble from the future. Whitefoot believes in getting the most from the present. The things which are past are past, and that is all there is to it. (book=green-forest-stories&ch=72&p=0)
- Q: Unhappiness without a cause you never, never find; / It may be in the stomach, or it may be in the mind. (book=green-forest-stories&ch=95&p=0)
- Q: There is nothing it will not attempt to do. There is no danger it will not face. There is no sacrifice it will not make. It is the most beautiful, the most perfect of all things. (book=green-forest-stories&ch=120&p=2)
- Q: The love of a mother is wonderful beyond all things. There is nothing to compare with it. (book=green-forest-stories&ch=120&p=2)
- Q: It is a great deal easier. To be brave when you are all alone is quite another matter. That is real bravery. (book=green-forest-stories&ch=129&p=2)

## Green Meadow Stories, Thornton W. Burgess (1918): 0 kept of 21

- Q: One and one are always two, / And two and two are four. / And just as true it is you’ll find / That love and love make more. (book=green-meadow-stories&ch=15&p=0)
- Q: It is never brave to do a thing that you are not afraid to do. (book=green-meadow-stories&ch=22&p=5)
- Q: Which is worse, to have a very beautiful dream never come true, or to have a bad dream really come true? (book=green-meadow-stories&ch=23&p=2)
- Q: Now most of us are creatures of habit. We do the thing that we have been in the habit of doing, and do it without thinking anything about it. That is why good habits are such a blessing. (book=green-meadow-stories&ch=24&p=3)
- Q: Happy Jack didn’t dare go home. Can you think of anything more dreadful than to be afraid to go to your own home? Why, home is the dearest place in the world, and it should be the safest. (book=green-meadow-stories&ch=26&p=2)
- Q: Somehow it seems as if always it is that way when people get into trouble. You know it is very easy to appear to be bold and brave when there is nothing to be afraid of. (book=green-meadow-stories&ch=29&p=9)
- Q: It is a fact, one of the biggest facts in all the world, that tongues make the greatest part of all the trouble that brings uncomfortable feelings, and bitterness and sadness and suffering and sorrow. (book=green-meadow-stories&ch=30&p=2)
- Q: Never say a thing is so / Unless you absolutely know. / Just remember every day / To be quite sure of what you say. (book=green-meadow-stories&ch=31&p=0)
- Q: Every day is different from every other day, / And always there is something new to see along the way. (book=green-meadow-stories&ch=39&p=0)
- Q: Nothing in all the world is so precious as a true friend. (book=green-meadow-stories&ch=50&p=0)
- Q: Love is a beautiful, wonderful thing. / There’s nothing quite like it on all the green earth. / ’Tis love in the heart teaches birdies to sing, / And gives the wide world all its joy and its mirth. (book=green-meadow-stories&ch=52&p=0)
- Q: Those who sleep through the day will have waked up, and those who sleep through the night will not have gone to bed. (book=green-meadow-stories&ch=55&p=10)
- Q: Nothing that you ever do, / Nothing good or nothing bad, / But has effect on other folks, / Gives them pain or makes them glad. (book=green-meadow-stories&ch=62&p=0)
- Q: With home, the home you call your own, / It really doesn’t matter where, / There is no place, in all the world, / That ever will or can compare. (book=green-meadow-stories&ch=64&p=0)
- Q: All of the feathered folks have to work and work hard to find food enough to keep them warm. You know it is food that makes heat in the body. (book=green-meadow-stories&ch=70&p=2)
- Q: There is as much difference in the voices of dogs as in the voices of human beings. For that matter, this is true of many of the little people who wear fur. (book=green-meadow-stories&ch=87&p=2)
- Q: To be artful is to be very clever. It is to do things in a way so clever that people will not see what you are really doing. (book=green-meadow-stories&ch=91&p=2)
- Q: One must always be fit if one is to get on in this life. The harder one must work, the more fit one should keep, and a proper amount of sleep is one of the most necessary things in keeping fit. (book=green-meadow-stories&ch=92&p=5)
- Q: There is nothing like a good appetite to make things taste good. (book=green-meadow-stories&ch=103&p=3)
- Q: The only way you will be able to get away from him will be by going into a hole in the ground, and when you do that you will have given away a secret that will mean we will never have any peace at all. (book=green-meadow-stories&ch=107&p=8)
- Q: Nothing ever simply happens; / Bear that point in mind. / If you look long and hard enough / A cause you’ll always find. (book=green-meadow-stories&ch=113&p=0)

## Greene Ferne Farm, Richard Jefferies (1880): 3 kept of 6

- K: Nature is always young. Earth was never younger than she is today. ([book=greene-ferne-farm&ch=1&p=4](/read/?book=greene-ferne-farm&ch=1&p=4))
- P: All the creed of life that has grown up in the mind is passed in review: will the half-formed scepticism, the firm dogma, the theory, stand before the new light thrown upon them by the love that is in itself a faith? (book=greene-ferne-farm&ch=1&p=8)
- P: Every branch and bush and blade of grass—the air above where the swallow floated, the furrow in the earth where the mice ran—all instinct with life; the glamour of the sunshine filling the field with a magic spell. (book=greene-ferne-farm&ch=1&p=11)
- S: It is the aged that should see ghosts; there should be a spectre in every chair. (book=greene-ferne-farm&ch=2&p=13)
- K: All the iron foundries, patent blasts, and Bessemer processes in the world cannot equal the melting power of the pewter tankard. When honest labour takes its well-earned draught it is one thing, or when friendship shares the glass; but the drinking for drinking’s sake is another. ([book=greene-ferne-farm&ch=2&p=77](/read/?book=greene-ferne-farm&ch=2&p=77))
- K: Who that has seen it can forget the wondrous beauty of the summer morning’s sky? It is blue—it is sapphire—it is like the eye of a lovely woman. ([book=greene-ferne-farm&ch=6&p=18](/read/?book=greene-ferne-farm&ch=6&p=18))

## Greenmantle, John Buchan (1916): 3 kept of 6

- G: (not listed)
- S: It is the kind of garment I have always desired to own. In two days it will be the holy Christmas, when gifts are given. Would that the good God sent me such a coat as yours! (book=greenmantle&ch=6&p=19)
- K: Now, for a man to whom courage is habitual, the taste of fear—naked, utter fear—is a horrible thing. It seems to wash away all his manhood. ([book=greenmantle&ch=19&p=42](/read/?book=greenmantle&ch=19&p=42))
- S: A man’s thoughts at a time like that seem to be double-powered, and the memory becomes very sharp and clear. (book=greenmantle&ch=21&p=28)
- K: I fancy it isn’t the men who get most out of the world and are always buoyant and cheerful that most fear to die. Rather it is the weak-engined souls who go about with dull eyes, that cling most fiercely to life. ([book=greenmantle&ch=21&p=29](/read/?book=greenmantle&ch=21&p=29))
- K: There is power in numbers, even though every unit is broken and fleeing. ([book=greenmantle&ch=21&p=68](/read/?book=greenmantle&ch=21&p=68))

## Gullible’s Travels, Ring Lardner (1917): 0 kept of 1

- S: I’d rather have a dummy wife that costs me forty cents an evenin’ than a female philanthropist that thinks every night is Christmas and the rest o’ the people round the table is the slums. (book=gullibles-travels&ch=14&p=5)

## Hamilton, Mary P. Hamlin and George Arliss (1917): 0 kept of 3

- G: (not listed)
- S: There are flowers about, accentuating the feeling that the woman of the house has come back. The furniture is all placed as at the rise of the second act. On the mantelpiece up stage end is a small vase of autumn flowers. On small table above fireplace large bowl of autumn flowers. (book=hamilton&ch=2&p=0)
- S: God knows there are few enough men who are willing to sacrifice everything for the truth. If you’re going, go. Go and join those men in there who are all waiting to take a peck at him. (book=hamilton&ch=3&p=59)

## Hard Times, Charles Dickens (1854): 5 kept of 8

- K: Teach these boys and girls nothing but Facts. Facts alone are wanted in life. Plant nothing else, and root out everything else. You can only form the minds of reasoning animals upon Facts: nothing else will ever be of any service to them. ([book=hard-times&ch=0&p=0](/read/?book=hard-times&ch=0&p=0))
- K: A man of realities. A man of facts and calculations. A man who proceeds upon the principle that two and two are four, and nothing over, and who is not to be talked into allowing for anything over. ([book=hard-times&ch=1&p=0](/read/?book=hard-times&ch=1&p=0))
- F: A man who could never sufficiently vaunt himself a self-made man. (book=hard-times&ch=3&p=3)
- K, cut: Never wonder. By means of addition, subtraction, multiplication, and division, settle everything somehow, and never wonder. ([book=hard-times&ch=7&p=2](/read/?book=hard-times&ch=7&p=2); from: Herein lay the spring of the mechanical art and mystery of educating the reason without stooping to the cultivation of the sentiments and affections. Never wonder. By means of addition, subtraction, multiplication, and division, settle everything somehow, and never wonder.)
- K: Never fear, good people of an anxious turn of mind, that Art will consign Nature to oblivion. ([book=hard-times&ch=10&p=1](/read/?book=hard-times&ch=10&p=1))
- S: Five and thirty, good-looking, good figure, good teeth, good voice, good breeding, well-dressed, dark hair, bold eyes. (book=hard-times&ch=16&p=88)
- S: It’s the pleasantest work there is, and it’s the lightest work there is, and it’s the best-paid work there is. (book=hard-times&ch=17&p=16)
- K: The only difference between us and the professors of virtue or benevolence, or philanthropy—never mind the name—is, that we know it is all meaningless, and say so; while they know it equally and will never say so. ([book=hard-times&ch=22&p=2](/read/?book=hard-times&ch=22&p=2))

## Harding’s Luck, E. Nesbit (1909): 2 kept of 6

- S: All those good fields and happy gardens are built over now. (book=hardings-luck&ch=0&p=0)
- S: Never mind, we’ll turn it over, and we’ll get some little seedses and some little plantses and we shan’t know ourselves. (book=hardings-luck&ch=0&p=20)
- S: Never mind what it is. You be a good boy, matey, and do what you’re told. That’s what you do. (book=hardings-luck&ch=1&p=120)
- D: An’ as for exercisin’ of ’em all every day, like the books say—well, ’ow’s one pair of ’ands to do it, let alone legs, and you in another line of business and not able to give yer time to ’em? (book=hardings-luck&ch=7&p=5)
- K: It is not an easy thing to walk into the courtyard of a ruined castle and ring the bell of a strange house and ask for people whom you have only met in dreams, or as good as dreams. ([book=hardings-luck&ch=8&p=3](/read/?book=hardings-luck&ch=8&p=3))
- K: It is not in the nature of any child to brood continually on the past or the future. The child lives in the present. ([book=hardings-luck&ch=10&p=8](/read/?book=hardings-luck&ch=10&p=8))

## Harry Heathcote of Gangoil, Anthony Trollope (1874): 2 kept of 11

- K: To ride with fair women over turf, through a forest—with a woman who may perhaps some day be wooed—can be a matter of indifference only to a very lethargic man. ([book=harry-heathcote-of-gangoil&ch=2&p=52](/read/?book=harry-heathcote-of-gangoil&ch=2&p=52))
- S: Mr. William Nokes is the gentleman who intends to burn us all out of house and home, and Mr. Medlicot is the gentleman whose pleasure it is to keep Mr. Nokes in the neighbourhood. (book=harry-heathcote-of-gangoil&ch=2&p=82)
- S: Such fires pass on, leaving the standing trees unscathed, avoiding even the scrub, which is too moist with the sap of life for consumption, but licking up with fearful rapidity everything that the sun has dried. (book=harry-heathcote-of-gangoil&ch=3&p=2)
- S: There is no use in it. Lord love you, what can you do? You can’t be every side at once. (book=harry-heathcote-of-gangoil&ch=4&p=27)
- S: All the same, I feel that I know nothing about it—nothing at all. (book=harry-heathcote-of-gangoil&ch=7&p=6)
- S: It’s killing work for men, and then all for no good! To think that men—creatures that call themselves men—should do such a thing as this! (book=harry-heathcote-of-gangoil&ch=8&p=29)
- K: Nature is so good to us that we are sometimes disposed to think we might have dispensed with art. ([book=harry-heathcote-of-gangoil&ch=9&p=48](/read/?book=harry-heathcote-of-gangoil&ch=9&p=48))
- S: It is nothing. In the bush everybody, of course, does anything for everybody. (book=harry-heathcote-of-gangoil&ch=9&p=50)
- G: (not listed)
- P: Men are fairly plentiful, and if one man does not come, another will. (book=harry-heathcote-of-gangoil&ch=11&p=7)
- S: It may be that there is no young man available within fifty miles—no possible lover or future husband, unless Heaven should interfere almost with a miracle. (book=harry-heathcote-of-gangoil&ch=11&p=7)

## Hay Fever, Noël Coward (1925): 0 kept of 2

- S: Never mind; you can fake it, as long as it conveys an idea of the word. (book=hay-fever&ch=1&p=13)
- S: Never mind—it doesn’t matter. You just fell a victim to the atmosphere, that’s all. (book=hay-fever&ch=1&p=333)

## Heart of Darkness, Joseph Conrad (1899): 2 kept of 4

- K: There is a taint of death, a flavour of mortality in lies—which is exactly what I hate and detest in the world—what I want to forget. ([book=heart-of-darkness&ch=0&p=180](/read/?book=heart-of-darkness&ch=0&p=180))
- S: No one may know of it, but you never forget the thump—eh? A blow on the very heart. You remember it, you dream of it, you wake up at night and think of it—years after—and go hot and cold all over. (book=heart-of-darkness&ch=1&p=27)
- K: The mind of man is capable of anything—because everything is in it, all the past as well as all the future. ([book=heart-of-darkness&ch=1&p=38](/read/?book=heart-of-darkness&ch=1&p=38))
- S: Joy, fear, sorrow, devotion, valour, rage—who can tell?—but truth—truth stripped of its cloak of time. Let the fool gape and shudder—the man knows, and can look on without a wink. (book=heart-of-darkness&ch=1&p=39)

## Hindu Tales from the Sanskrit, S. M. Mitra (1919): 0 kept of 2

- S: Whatever is the matter? We don’t care to keep unhappy people here. If you can’t enjoy life as we do, you had better go home. (book=hindu-tales-from-the-sanskrit&ch=5&p=2)
- S: There is nothing in the world I will not do for you, if you will only be friends with me. (book=hindu-tales-from-the-sanskrit&ch=19&p=5)

## His Family, Ernest Poole (1917): 3 kept of 9

- S: A school is nothing nowadays—just by itself alone, I mean—it’s only a part of a city’s life—which for most tenement children is either very dull and hard, or cheap and false and overexciting. And behind all that lie the reasons for that. (book=his-family&ch=8&p=24)
- K: It’s because you have never grown old—because you’ve never allowed yourself to grow absolutely certain about anything in life. ([book=his-family&ch=8&p=32](/read/?book=his-family&ch=8&p=32))
- S: Every nation at war is doing it, dad—become like one big family—with everyone helping, doing his share. Must a nation be at war to do that? (book=his-family&ch=23&p=63)
- S: Can’t you see that we’re all of us stunned, and trying to see what war will mean to all the children in the world? (book=his-family&ch=23&p=63)
- G: (not listed)
- K: The world may reach a stage at last where we shall live on in the lives of all—we may all be one big family. But that time is still far off—we hold to our own flesh and blood. ([book=his-family&ch=35&p=64](/read/?book=his-family&ch=35&p=64))
- K: Humanity is still a child. Our parents are all people who have lived upon the earth—our children, all who are to come. ([book=his-family&ch=38&p=59](/read/?book=his-family&ch=38&p=59))
- S: Women in motors from uptown and humbler visitors young and old kept coming to make inquiries. (book=his-family&ch=40&p=14)
- S: Never a time when every man and woman and child could grow so much—and hand it on—and hand it on—as you will do to your small son. (book=his-family&ch=42&p=48)

## Home to Harlem, Claude McKay (1928): 3 kept of 9

- D: Never lived off no womens and never will. I always works. (book=home-to-harlem&ch=3&p=72)
- S: Just as women never really see a man until he’s looking good to another woman and the hussies want to steal him, it’s the same thing with men, mah dear. (book=home-to-harlem&ch=6&p=63)
- K: Love is like a cocktail cherry, / Just a fruity little bit, / And you’ve never yet been merry, / If you’ve not been drunk on it. ([book=home-to-harlem&ch=7&p=18](/read/?book=home-to-harlem&ch=7&p=18))
- S: To be the white citizen of a nation that can say bold, challenging things like a strong man. Something very different from the keen ecstatic joy a man feels in the romance of being black. (book=home-to-harlem&ch=10&p=82)
- P: Nothing can be worse on a dining-car than trouble between the pantry and the kitchen, for one is as necessary to the other as oil is to salad. (book=home-to-harlem&ch=11&p=17)
- F: Women hurrying home from day’s work to get dinner ready for husbands who worked at night. (book=home-to-harlem&ch=13&p=1)
- K: Men working on a train have something of the spirit of men working on a ship. ([book=home-to-harlem&ch=13&p=18](/read/?book=home-to-harlem&ch=13&p=18))
- S: A man’s heart is cold dead when he has women doing that for him. How can a man live that way and strut in public, instead of hiding himself underground like a worm? (book=home-to-harlem&ch=15&p=65)
- K: Love should be joy lifting man out of the humdrum ways of life. ([book=home-to-harlem&ch=20&p=59](/read/?book=home-to-harlem&ch=20&p=59))

## Honeycomb, Dorothy M. Richardson (1917): 1 kept of 4

- S: People with money could make the spring come as soon as the days lengthened. Clear bright rooms, bright clean paint, soft coloured hangings, spring flowers in the bright light on landings. (book=honeycomb&ch=2&p=2)
- K: The love of God was like the love of a mother; always forgiving you, ready to die for you, always waiting for you to be good. ([book=honeycomb&ch=3&p=15](/read/?book=honeycomb&ch=3&p=15))
- G: (not listed)
- G: (not listed)

## The Hound of the Baskervilles, Arthur Conan Doyle (1902): 3 kept of 9

- K: The world is full of obvious things which nobody by any chance ever observes. ([book=hound-of-the-baskervilles&ch=2&p=109](/read/?book=hound-of-the-baskervilles&ch=2&p=109))
- S: It is the scientific use of the imagination, but we have always some material basis on which to start our speculation. (book=hound-of-the-baskervilles&ch=3&p=50)
- K: There is nothing more stimulating than a case where everything goes against you. We must cast round for another scent. ([book=hound-of-the-baskervilles&ch=4&p=102](/read/?book=hound-of-the-baskervilles&ch=4&p=102))
- S: All this, however, is foreign to the mission on which you sent me and will probably be very uninteresting to your severely practical mind. I can still remember your complete indifference as to whether the sun moved round the earth or the earth round the sun. (book=hound-of-the-baskervilles&ch=7&p=6)
- S: There are one maid, an old manservant, the sister, and the brother, the latter not a very strong man. (book=hound-of-the-baskervilles&ch=7&p=10)
- S: There is an opening between two trees which enables one from this point of view to look right down upon it, while from all the other windows it is only a distant glimpse which can be obtained. (book=hound-of-the-baskervilles&ch=8&p=6)
- K: There is nothing so deceptive as the distance of a light upon a pitch-dark night, and sometimes the glimmer seemed to be far away upon the horizon and sometimes it might have been within a few yards of us. ([book=hound-of-the-baskervilles&ch=8&p=150](/read/?book=hound-of-the-baskervilles&ch=8&p=150))
- S: Never in the delirious dream of a disordered brain could anything more savage, more appalling, more hellish be conceived than that dark form and savage face which broke upon us out of the wall of fog. (book=hound-of-the-baskervilles&ch=13&p=46)
- S: There is an old tin mine on an island in the heart of the mire. (book=hound-of-the-baskervilles&ch=13&p=86)

## Hypatia, Charles Kingsley (1853): 4 kept of 24

- F: Always falling sick, or running away, or breaking one’s peace of mind in some way or other. (book=hypatia&ch=1&p=91)
- S: All I say is, that my people are great fools, like the rest of the world; and have, for aught I know or care, some such intention. (book=hypatia&ch=1&p=105)
- S: Philammon quietly submitted—if submission have anything to do with that state of mind in which sheer astonishment and novelty have broken up all the custom of man’s nature, till the strangest deeds and sufferings are taken as matters of course. (book=hypatia&ch=2&p=93)
- S: Every soul in Alexandria is mine, if the kingdom of God means anything; and you shall find it out. (book=hypatia&ch=4&p=208)
- S: There is no use resisting destiny. They are the strong men of the time, after all, and the little Exodus must needs have its course. (book=hypatia&ch=5&p=45)
- K: As in men, so in books, the soul is all with which our souls must deal; and the soul of the book is whatsoever beautiful, and true, and noble we can find in it. ([book=hypatia&ch=7&p=52](/read/?book=hypatia&ch=7&p=52))
- S: Nothing, at all events, has been revealed to thee upon thy bed, except that which thou knowest already far better than Satan does, namely, that thou art a sinner. But for me, my friend, though I doubt not that such things are, it is the day, and not the night, which brings revelations. (book=hypatia&ch=10&p=22)
- S: Go, and God be with thee! Thou wilt be none the worse for it. Thou art too old to fall in love, too poor to buy a bishopric, and too righteous to have one given thee. (book=hypatia&ch=10&p=88)
- S: Never mind if she did. We can afford to pay like men, if we earn like men. (book=hypatia&ch=11&p=17)
- K: What is truth? Why should a thing be the worse for being illogical? Why should there be any logic at all? ([book=hypatia&ch=12&p=35](/read/?book=hypatia&ch=12&p=35))
- N: As one dies, so dies the other; so that they have all one breath, and a man has no preeminence over a beast; for all is vanity. All go to one place; all are of the dust, and turn to dust again. (book=hypatia&ch=12&p=66)
- S: It is not often that, out of a routed army, twenty gallant men will volunteer to ride back into the enemy’s ranks, on the chance of an old man’s breathing still. (book=hypatia&ch=12&p=215)
- S: Never mind the hands and feet, old fellow, they are none of yours! (book=hypatia&ch=17&p=31)
- F: Beauty? What’s body without soul? What’s beauty without wisdom? What’s beauty without chastity? (book=hypatia&ch=17&p=91)
- S: There is no time or money for repairing it; and besides, how pitiful a poor hundred of combatants will look in an arena built to hold two thousand! (book=hypatia&ch=19&p=155)
- S: It is the desecration which it has undergone already which has provoked the god to withdraw the poetic inspiration. (book=hypatia&ch=19&p=156)
- S: It is a base coward fear, in one who never before feared man or devil, and is now fallen low enough to be afraid of a helpless girl! (book=hypatia&ch=20&p=85)
- S: Never—never! father of my spirit as well as of my flesh!—the parent who has trained me, taught me, educated my soul from the cradle to use her wings!—the only human being who never misunderstood me—never thwarted me—never deceived me! (book=hypatia&ch=24&p=22)
- S: What is his name? Old maids are always cross and jealous, you know. (book=hypatia&ch=24&p=77)
- K: Self-will and pride see nothing, know nothing. If you do not give up yourself, neither God nor devil will care to approach. ([book=hypatia&ch=24&p=99](/read/?book=hypatia&ch=24&p=99))
- F: Why are we ripe, but to fall? / Dream not that duty can bar thee from beauty, / Like water and sunshine, the heirloom of all. (book=hypatia&ch=25&p=48)
- S: What mad maiden has come to beg a love-charm of the poor old witch at this time of night? (book=hypatia&ch=25&p=54)
- K: Approach, and learn that that which man despises, God hath highly esteemed; that that which man rejects, God accepts; that that which man punishes, God rewards. ([book=hypatia&ch=25&p=102](/read/?book=hypatia&ch=25&p=102))
- N: There is nothing new under the sun. The thing which has been, it is that which shall be. (book=hypatia&ch=29&p=145)

## I Will Repay, Baroness Orczy (1906): 2 kept of 7

- P: Love, the great, the strong, the conquering god—Love that subdues a world, and rides roughshod over principle, virtue, tradition, over home, kindred, and religion—what cares he for the easy conquest of the pathetic being, who appeals to his sympathy? (book=i-will-repay&ch=9&p=70)
- K: Love means equality—the same height of heroism or of sin. When Love stoops to pity, he has ceased to soar in the boundless space, that rarefied atmosphere wherein man feels himself made at last truly in the image of God. ([book=i-will-repay&ch=9&p=71](/read/?book=i-will-repay&ch=9&p=71))
- S: Women, men, children—all were herded together, for one day, perhaps two, and a night or so, and then death would obliterate the petty annoyances, the womanly blushes caused by this sordid propinquity. (book=i-will-repay&ch=19&p=6)
- S: Women with a single ragged kirtle and shift, through the interstices of which the naked, grime-covered flesh shows shamelessly: with bare legs, and feet thrust into heavy sabots, hair dishevelled, and evil, spirit-sodden faces: women without a semblance of womanhood, with shrivelled, barren breasts, and dry, parched lips, that have never known how to kiss. (book=i-will-repay&ch=24&p=28)
- S: Not beautiful, peaceful death, a slumber or a dream, a loved parent or fond sister or brother lying all in white amidst a wealth of flowers, but death in its most awesome aspect, violent, lurid, horrible. (book=i-will-repay&ch=24&p=32)
- S: Life was beautiful, and in the soul of these two human creatures there was perfect peace, almost perfect happiness. (book=i-will-repay&ch=29&p=7)
- K: Love is Love—whole, trustful, passionate. Love is perfect understanding and perfect peace. ([book=i-will-repay&ch=29&p=10](/read/?book=i-will-repay&ch=29&p=10))

## Idylls of the King, Alfred, Lord Tennyson (1859): 1 kept of 4

- K: The world will not believe a man repents: / And this wise world of ours is mainly right. / Full seldom doth a man repent, or use / Both grace and will to pick the vicious quitch / Of blood and custom wholly out of him, / And make all clean, and plant himself afresh. ([book=idylls-of-the-king&ch=3&p=111](/read/?book=idylls-of-the-king&ch=3&p=111))
- M: ‘In Love, if Love be Love, if Love be ours, / Faith and unfaith can ne’er be equal powers: / Unfaith in aught is want of faith in all. (book=idylls-of-the-king&ch=5&p=44)
- S: Farewell, fair lily. ‘Jealousy in love?’ / Not rather dead love’s harsh heir, jealous pride? / Queen, if I grant the jealousy as of love, / May not your crescent fear for name and fame / Speak, as it waxes, of a love that wanes? (book=idylls-of-the-king&ch=6&p=165)
- S: All over covered with a luminous cloud. / And none might see who bare it, and it past. (book=idylls-of-the-king&ch=7&p=25)

## If I Had a Father, George MacDonald (1882): 1 kept of 4

- K: Every individual aspect of nature looks to me as if about to give birth to a human form, embodying that of which itself only dreams. ([book=if-i-had-a-father&ch=0&p=32](/read/?book=if-i-had-a-father&ch=0&p=32))
- D: Never mind: we don’t seem likely to be bothered wi’ choosin’. (book=if-i-had-a-father&ch=2&p=4)
- S: Life ain’t to us what it is to you. The grave is the only place we have any right to. (book=if-i-had-a-father&ch=2&p=134)
- S: The best servant in the world, but always vanishing! Call your James—will you, aunt? We must have the old man put to bed. But the poor girl looks the worse of the two! (book=if-i-had-a-father&ch=3&p=336)

## In the Days of the Comet, H. G. Wells (1906): 3 kept of 19

- S: The great Change has come forever more, happiness and beauty are our atmosphere, there is peace on earth and good will to all men. (book=in-the-days-of-the-comet&ch=2&p=17)
- K: Every age becomes mitigated and a little ennobled in our minds as it recedes into the past. It is the part of those who like myself have stories of that time to tell, to supply, by a scrupulous spiritual realism, some antidote to that glamour. ([book=in-the-days-of-the-comet&ch=3&p=45](/read/?book=in-the-days-of-the-comet&ch=3&p=45))
- P: Poor people, overworked people, had constantly to submit to petty wrongs because of the intolerable uncertainty not only of law but of cost, and of the demands upon time and energy, proceedings might make. (book=in-the-days-of-the-comet&ch=14&p=25)
- S: Never at any time did it assume the conventional tailed outline, comets are supposed to have. (book=in-the-days-of-the-comet&ch=15&p=23)
- K: Never a city, never a night the whole year round, but amidst those who slept were those who waked, plumbing the deeps of wrath and misery. ([book=in-the-days-of-the-comet&ch=16&p=4](/read/?book=in-the-days-of-the-comet&ch=16&p=4))
- S: Faith we can understand today, all men live by faith, but in the old time everyone confused quite hopelessly faith and a forced, incredible belief in certain pseudo-concrete statements. (book=in-the-days-of-the-comet&ch=23&p=17)
- S: Always it rose brighter than one had dared to think, always larger and with some wonderful change in its outline, and now with a strange, less luminous, greener disk upon it that grew with its growth, the umbra of the earth. (book=in-the-days-of-the-comet&ch=26&p=3)
- S: It might be the old world indeed, but something new lay upon all things, a glowing certitude of health and happiness. It might be the old world, but the dust and fury of the old life was certainly done. (book=in-the-days-of-the-comet&ch=33&p=25)
- S: All my life has been foolishness and pettiness, gross pleasures and mean discretions—all. (book=in-the-days-of-the-comet&ch=37&p=32)
- S: All the old scheme of human life had dissolved and passed away, the narrow competitiveness, the greed and base aggression, the jealous aloofness of soul from soul. (book=in-the-days-of-the-comet&ch=50&p=1)
- S: It is the dawn of the new time, but we bear, all three of us, the marks and liveries of the old. (book=in-the-days-of-the-comet&ch=51&p=2)
- S: The world storm is over. And each chicken coop has changed by a miracle to a vessel that makes head against the sea. (book=in-the-days-of-the-comet&ch=51&p=47)
- G: (not listed)
- K: A man’s love is not devotion—it is a demand, a challenge. ([book=in-the-days-of-the-comet&ch=52&p=75](/read/?book=in-the-days-of-the-comet&ch=52&p=75))
- S: Something of that wider love, that will carry our descendants at last out of all the limits, the hard, clear obligations of our personal life, moved us, like the first breath of a coming wind out of heaven that stirs and passes away. (book=in-the-days-of-the-comet&ch=53&p=18)
- S: We burnt and destroyed most of our private buildings and all the woodwork, all our furniture, except a few score thousand pieces of distinct and intentional beauty, from which our present forms have developed, nearly all our hangings and carpets, and also we destroyed almost every scrap of old-world clothing. (book=in-the-days-of-the-comet&ch=59&p=10)
- S: No one will have a difficulty now in understanding how that could be, but in the evil days of the world malaria, that would have been held to be the most impossible thing. (book=in-the-days-of-the-comet&ch=62&p=3)
- S: Life is so rich and generous now, giving friendship, and a thousand tender interests and helps and comforts, that no one stints another of the full realization of all possibilities of beauty. (book=in-the-days-of-the-comet&ch=62&p=8)
- S: It qualified our mutual love not at all, since now in our changed world love is unstinted; it is a golden net about our globe that nets all humanity together. (book=in-the-days-of-the-comet&ch=62&p=10)

## Indian Fairy Tales, Joseph Jacobs (1892): 0 kept of 3

- S: An old woman! an old woman! always an old woman! (book=indian-fairy-tales&ch=7&p=44)
- S: Why do you never go out hunting as my sisters’ husbands do every day, and every day they bring home quantities of all kinds of game? (book=indian-fairy-tales&ch=21&p=70)
- S: No one will ever see the mark of the pice, as it will be covered by our clothes; and we shall die if we have no water to drink. (book=indian-fairy-tales&ch=21&p=82)

## Indian Summer, William Dean Howells (1886): 5 kept of 10

- S: Nothing will happen, and who should know us if anything did? (book=indian-summer&ch=8&p=14)
- S: Men don’t go about nowadays trying to break girls’ hearts. But very good men can be thoughtless and selfish. (book=indian-summer&ch=9&p=101)
- K: A bachelor of forty is always flattered by any suggestion of marriage; the suggestion that a beautiful and charming woman would marry him is too much for whatever reserves of modesty and wisdom he may have stored up. ([book=indian-summer&ch=10&p=70](/read/?book=indian-summer&ch=10&p=70))
- K: The worst thing about suicide—and this must always rank it below political assassination—is that its interest is purely personal. No man ever kills himself for the good of others. ([book=indian-summer&ch=12&p=75](/read/?book=indian-summer&ch=12&p=75))
- K: A weak will means inconstancy. It means, even in good, good attempted and relinquished, which is always a terrible thing, because it is sure to betray someone who relied upon its accomplishment. ([book=indian-summer&ch=12&p=118](/read/?book=indian-summer&ch=12&p=118))
- K: There is something very mysterious in what we call evil. Apparently it has infinitely greater force and persistence than good. I don’t know why it should be so. ([book=indian-summer&ch=12&p=120](/read/?book=indian-summer&ch=12&p=120))
- S: All that I ask is to be with you, and try to make you forget what’s been sad in your life, and try to be of use to you in whatever you are doing, and I shall be prouder and gladder of that than anything that people call happiness. (book=indian-summer&ch=13&p=67)
- P: A man never quite gets used to the tearfulness of women. (book=indian-summer&ch=16&p=25)
- K: Life is rather a long affair—if you live. There appears to be plenty of time, though people say not, and I think it would be rather odious to make every day of use. ([book=indian-summer&ch=18&p=23](/read/?book=indian-summer&ch=18&p=23))
- S: All summer it is, then. Mr. Waters is going to stay, and he is such a very cool old gentleman that I don’t think one need fear the wildest antics of the mercury where he is. (book=indian-summer&ch=22&p=32)

## Indiscretions of Archie, P. G. Wodehouse (1921): 1 kept of 3

- S: Nothing like it, dear heart! No good at all, friend of my youth! (book=indiscretions-of-archie&ch=15&p=67)
- K: Life is short and time is flying. Suppose we cut out the crosstalk. ([book=indiscretions-of-archie&ch=18&p=134](/read/?book=indiscretions-of-archie&ch=18&p=134))
- S: All the comforts of home! Look on the bright side, old bean. No good getting the wind up. Cherrio, old companion! (book=indiscretions-of-archie&ch=20&p=18)

## The Innocence of Father Brown, G. K. Chesterton (1911): 7 kept of 14

- K: Only a man who knows nothing of motors talks of motoring without petrol; only a man who knows nothing of reason talks of reasoning without strong, undisputed first principles. ([book=innocence-father-brown&ch=0&p=22](/read/?book=innocence-father-brown&ch=0&p=22))
- S: All we can do is to keep our eyes skinned for a queer thing. (book=innocence-father-brown&ch=0&p=64)
- K: Has it never struck you that a man who does next to nothing but hear men’s real sins is not likely to be wholly unaware of human evil? ([book=innocence-father-brown&ch=0&p=166](/read/?book=innocence-father-brown&ch=0&p=166))
- S: It is the combination of modern humanitarianism with the horrible modern abyss between the souls of the rich and poor. A genuine historic aristocrat would have thrown things at the waiter, beginning with empty bottles, and very probably ending with money. (book=innocence-father-brown&ch=2&p=72)
- K: Do you know that every man who sleeps believes in God? It is a sacrament; for it is an act of faith and it is a food. ([book=innocence-father-brown&ch=5&p=96](/read/?book=innocence-father-brown&ch=5&p=96))
- S: Friends, we have passed a night in hell; but now the sun is risen, the birds are singing, and the radiant form of the dentist consoles the world. (book=innocence-father-brown&ch=5&p=114)
- S: It is a long, low house, running parallel with the road, painted mostly white and pale green, with a veranda and sun-blinds, and porches capped with those quaint sort of cupolas like wooden umbrellas that one sees in some old-fashioned houses. (book=innocence-father-brown&ch=6&p=1)
- K: Never mind; one can sometimes do good by being the right person in the wrong place. ([book=innocence-father-brown&ch=7&p=32](/read/?book=innocence-father-brown&ch=7&p=32))
- S: There is only one man for forty miles round that could have struck such a blow as that, and he’s the man that had most reason to. (book=innocence-father-brown&ch=8&p=41)
- S: It is not a question of force or courage between the sexes. It’s a question of lifting power in the shoulders. A bold woman could commit ten murders with a light hammer and never turn a hair. (book=innocence-father-brown&ch=8&p=82)
- K, cut: Nine times out of ten the person who most hates the wife’s lover is the wife. ([book=innocence-father-brown&ch=8&p=84](/read/?book=innocence-father-brown&ch=8&p=84); from: Why do these idiots always assume that the only person who hates the wife’s lover is the wife’s husband? Nine times out of ten the person who most hates the wife’s lover is the wife.)
- K: We are taught that if a man has really bad first principles, that must be partly his fault. But, for all that, we can make some difference between a man who insults his quite clear conscience and a man with a conscience more or less clouded with sophistries. ([book=innocence-father-brown&ch=9&p=58](/read/?book=innocence-father-brown&ch=9&p=58))
- K: One of the wisest men in the world acted like an idiot for no reason. One of the best men in the world acted like a fiend for no reason. ([book=innocence-father-brown&ch=10&p=34](/read/?book=innocence-father-brown&ch=10&p=34))
- S: There is nobody one can suspect. Magnus is a solemn old fool; far too much of a fool to be an assassin. (book=innocence-father-brown&ch=11&p=15)

## Inspector French’s Greatest Case, Freeman Wills Crofts (1924): 1 kept of 3

- S: Nothing could have been kinder than that constable who came round last night with the news. Indeed everyone has been more than good. Mr. Duke has just been round himself to inquire. A time like this shows what people are. (book=inspector-frenchs-greatest-case&ch=2&p=45)
- K: Nothing would be easier than to spend time on side issues, and in this case a few hours might make all the difference between success and failure. ([book=inspector-frenchs-greatest-case&ch=15&p=0](/read/?book=inspector-frenchs-greatest-case&ch=15&p=0))
- S: There is a steamer all the way, but you would scarcely have time for that; it is rather slow. (book=inspector-frenchs-greatest-case&ch=17&p=62)

## Ivanhoe, Walter Scott (1820): 3 kept of 5

- K: All must perish! / The sword cleaveth the helmet; / The strong armour is pierced by the lance; / Fire devoureth the dwelling of princes, / Engines break down the fences of the battle. / All must perish! ([book=ivanhoe&ch=30&p=112](/read/?book=ivanhoe&ch=30&p=112))
- K: There are things most necessary to be done, the perpetrator of which we neither love nor honour; and there may be refusals to serve us, which shall rather exalt in our estimation those who deny our request. ([book=ivanhoe&ch=33&p=72](/read/?book=ivanhoe&ch=33&p=72))
- N: Life and death are in the power of the tongue. (book=ivanhoe&ch=34&p=24)
- S: There are noble things which cross over thy powerful mind; but it is the garden of the sluggard, and the weeds have rushed up, and conspired to choke the fair and wholesome blossom. (book=ivanhoe&ch=38&p=72)
- K: All hail to the lordlings of high degree, / Who live not more happy, though greater than we! / Our pastimes to see, / Under every green tree, / In all the gay woodland, right welcome ye be. ([book=ivanhoe&ch=40&p=0](/read/?book=ivanhoe&ch=40&p=0))

## Jack Keefe Stories, Ring Lardner (1914): 0 kept of 2

- Q: A man hates to have everybody stareing at you but you got to be pleasant or they will think you are swelled up and besides a man can afford to put themself out a little if its going to give the boys any pleasure. (book=jack-keefe-stories&ch=11&p=52)
- Q: No one is in a better position to know all about inside baseball then a man like I who have been a pitcher in the big league because it is the pitchers that has to do most of the thinking and pull off the smart plays that is what wins ball games. (book=jack-keefe-stories&ch=17&p=28)

## John Brown’s Body, Stephen Vincent Benét (1928): 14 kept of 27

- K: All these you are, and each is partly you, / And none is false, and none is wholly true. ([book=john-browns-body&ch=0&p=18](/read/?book=john-browns-body&ch=0&p=18))
- K: For money is sullen / And wisdom is sly, / But youth is the pollen / That blows through the sky / And does not ask why. ([book=john-browns-body&ch=2&p=5](/read/?book=john-browns-body&ch=2&p=5))
- K: There is a ghost, when the night is old. / There is a ghost who walks in the cold. ([book=john-browns-body&ch=2&p=13](/read/?book=john-browns-body&ch=2&p=13))
- K: It is not lucky to dream such stuff— / Dreaming men are haunted men. ([book=john-browns-body&ch=2&p=37](/read/?book=john-browns-body&ch=2&p=37))
- K, cut: At the time of death, most men turn back toward the child. ([book=john-browns-body&ch=2&p=76](/read/?book=john-browns-body&ch=2&p=76); from: A hurt like a child’s, at punishment unexplained / That makes the whole child-universe fall to pieces. / At the time of death, most men turn back toward the child.)
- K: There are too many roads where I must go. / There are too many beds where I have slept / For a night unweeping, to quit unwept, / And it needs a king to marry the sea. ([book=john-browns-body&ch=3&p=56](/read/?book=john-browns-body&ch=3&p=56))
- K: There is no panic at first. There is merely a moment when men have borne enough and begin to go home. ([book=john-browns-body&ch=3&p=195](/read/?book=john-browns-body&ch=3&p=195))
- P: All night, living and dead sleep under it, without moving, on the field; the surgeons work in the church; the wounded moan; the dissevered fragments of companies and regiments look for each other, trying to come together. (book=john-browns-body&ch=3&p=211)
- P: All night from the hour of three, the dead man’s hour, the rain falls in heavy gusts, in black irresistible streams as if the whole sky were falling in one wet huddle. (book=john-browns-body&ch=3&p=211)
- P: Two old women, white-haired, stand all day in the rain, giving coffee and soup and bread to the passing men. (book=john-browns-body&ch=3&p=224)
- K: The dough didn’t rise that time—maybe it will next time. God must have tried and discarded a lot of experiment-worlds before he got one even good enough to whirl for a minute—it is the same with a belief, with a cause. ([book=john-browns-body&ch=3&p=231](/read/?book=john-browns-body&ch=3&p=231))
- K: I know what comes of it and how it lies / And how, long afterwards, at the split core / Of the prodigious and self-eaten lie, / A little grain of truth lies undissolved / By all the acids of philosophy. ([book=john-browns-body&ch=4&p=130](/read/?book=john-browns-body&ch=4&p=130))
- S: It is a habit of living. For the boy / I do not know but will not stand between. (book=john-browns-body&ch=4&p=133)
- K: The night is a sparkling pit / Where Time no longer has power / But only vast cadence surging / Toward an instant of tiny death. / Then, with the slow withdrawal / Of seas from a rock of moonlight, / The clasping bodies unlock / And the lovers have little words. ([book=john-browns-body&ch=4&p=152](/read/?book=john-browns-body&ch=4&p=152))
- S: Glistering girls from a silver mirror, / Everyone talking, everyone scurrying, / Upstairs and downstairs, laughing and hurrying, / Everyone giving and none denying, / There is only living, there is no dying. / War is a place but it is not here, / The peace and the victory are too near. (book=john-browns-body&ch=5&p=34)
- K: If the tree grows till bark and iron touch / And then stops growing, ring and tree are matched / And the fulfillment fits. But, if by some / Unlikely chance, the growing still keeps on, / The tree must burst the binding-ring or die. ([book=john-browns-body&ch=6&p=30](/read/?book=john-browns-body&ch=6&p=30))
- F: All I can do is trust the men who are. (book=john-browns-body&ch=6&p=45)
- K: What fools we are to wait the wheel of the year, / The year will not help our trouble. What fools we are / To give our parti-colored hearts to the rain. ([book=john-browns-body&ch=7&p=13](/read/?book=john-browns-body&ch=7&p=13))
- K: The South is an old high house full of charming ladies, / The war is a righteous war full of gallant actions, / And love is a white camellia worn in the hair. ([book=john-browns-body&ch=7&p=15](/read/?book=john-browns-body&ch=7&p=15))
- F: Men who go looking for the wilderness-stone, / Eaters of life who run away from bread / And are not satisfied with lucky days! (book=john-browns-body&ch=7&p=61)
- F: Refusal or compunction or the safe / Road between little houses and old gates / Where Death lies sleepy as a dog in the sun / And the slow cows come home with evening bells / Into the tired peace that’s good for pain. (book=john-browns-body&ch=7&p=63)
- S: War, to her, is a good day when papers sell / Or a bad day when papers don’t. War is fat black type. (book=john-browns-body&ch=7&p=89)
- F: Will save more lives than all these war-months have spent, / And never inhabit a railway-station tomb. (book=john-browns-body&ch=7&p=93)
- F: All night till the round sun comes and the morning breaks, / Three double miles of live men. (book=john-browns-body&ch=8&p=74)
- P: It is a chance. All war is a chance like that. (book=john-browns-body&ch=8&p=130)
- K: There are love and hate and delusion and all the tricks of the maze. / There are always losers and finders. There is no abiding-place / And the years are unreturning. But, here and there, there were days. ([book=john-browns-body&ch=9&p=60](/read/?book=john-browns-body&ch=9&p=60))
- F: To be in love and give it up for rest, / To live serene without a knife at heart. (book=john-browns-body&ch=9&p=90)

## June Moon, Ring Lardner and George S. Kaufman (1930): 1 kept of 2

- F: All right, all right. Let’s have it. What’s the name of it? (book=june-moon&ch=2&p=255)
- K: Because he’s never been there. A songwriter never goes anywhere for the first time—they’re always going back to places. ([book=june-moon&ch=3&p=125](/read/?book=june-moon&ch=3&p=125))

## Jungle Tales of Tarzan, Edgar Rice Burroughs (1919): 1 kept of 4

- G: (not listed)
- S: Nothing less than a stomachful would allay the gnawing craving of that great emptiness. He must therefore have ample time to forage in peace. (book=jungle-tales-of-tarzan&ch=8&p=9)
- K, cut: Even where there is sameness there cannot be monotony if most of the sameness consists in dodging death first in one form and then in another; or in inflicting death upon others. ([book=jungle-tales-of-tarzan&ch=10&p=0](/read/?book=jungle-tales-of-tarzan&ch=10&p=0); from: Time seldom hung heavily upon Tarzan’s hands. Even where there is sameness there cannot be monotony if most of the sameness consists in dodging death first in one form and then in another; or in inflicting death upon others.)
- S: Such is life, such is fame, such is power—in the center of the world’s highest civilization, or in the depths of the black, primeval jungle. (book=jungle-tales-of-tarzan&ch=10&p=54)

## Jurgen, James Branch Cabell (1919): 3 kept of 17

- S: It is astounding that a demon so much talked about should be so poor an impersonator. It raises the staggering supposition that the majority of married women must go to Heaven. (book=jurgen&ch=9&p=31)
- S: For thus is every woman for a little while, and thus is every man for all time. (book=jurgen&ch=12&p=34)
- P: With listless lore of love woo Death resistlessly, resistless Love, in place of her that saith such scorn of love as lends to Death the lure and grace I love. (book=jurgen&ch=13&p=18)
- S: It is a habit with me, a very bad habit formed in early infancy, and I have never been able to break myself of it. (book=jurgen&ch=15&p=28)
- S: All night I lie awake in my tumbled bed, and think of the miserable day which is past, and of what is to happen in that equally miserable day whose dawn I watch with a sick heart. (book=jurgen&ch=17&p=28)
- K: For it is a world wherein all men that live have but a little while to live, and none knows his fate thereafter. So that a man possesses nothing certainly save a brief loan of his own body: and yet the body of man is capable of much curious pleasure. ([book=jurgen&ch=19&p=39](/read/?book=jurgen&ch=19&p=39))
- S: I too am life and the giver of life, and in me too is death. Wherein art thou better than I? I am alone: my will is justice: and there comes no other god where I am. (book=jurgen&ch=21&p=35)
- S: Death ends all things for all, they contended, and life is brief: for how few years do men endure, and how quickly is the most subtle and appalling nature myth explained away by the Philologists! (book=jurgen&ch=22&p=79)
- S: Nobody ever heard of a man being an ancestress. Men are ancestors. Why, whatever are you talking about? (book=jurgen&ch=26&p=14)
- K: For is not Love a god, and a jealous god that has wings with which to leave us? ([book=jurgen&ch=26&p=49](/read/?book=jurgen&ch=26&p=49))
- S: Nobody but Jugatinus can really marry people. And so of course nobody else does. (book=jurgen&ch=27&p=23)
- N: For men, it is best of all never to be born; but, being born, to die very quickly. (book=jurgen&ch=27&p=79)
- S: Why, it is expected that women and priests should behave unaccountably. Therefore all we who are women or priests do what we will in Philistia, and the men there obey us. (book=jurgen&ch=31&p=6)
- S: Koshchei will do almost anything to humor love, since love is one of the two things which are impossible to Koshchei. (book=jurgen&ch=40&p=49)
- S: There is no discernible order, all to the onlooker is manifestly in confusion: but to the player there is a meaning in the disposition of the pieces. (book=jurgen&ch=42&p=27)
- K: All moves. All moves uncomprehendingly, and to the sound of laughter. For all moves in consonance with a higher power that understands the meaning of the movement. ([book=jurgen&ch=42&p=33](/read/?book=jurgen&ch=42&p=33))
- S: All fairly erudite persons know you cannot do the thing you threaten: and it is notorious that the weakest wheel of every cart creaks loudest. So do you cultivate a judicious taciturnity! for really nobody is going to put up with petulance in an ugly and toothless woman of your age, as I tell you for your own good. (book=jurgen&ch=42&p=68)

## Just William, Richmal Crompton (1922): 1 kept of 1

- K: It is a great gift to be able to lie so as to convince other people. It is a still greater gift to be able to lie so as to convince oneself. ([book=just-william&ch=9&p=136](/read/?book=just-william&ch=9&p=136))

## Kate Plus 10, Edgar Wallace (1917): 3 kept of 8

- S: You have no sleepless nights, no agony of mind which you have to conceal with whatever skill you possess at every knock at the door, no fear of the police, no wondering what the next day is going to bring forth. (book=kate-plus-10&ch=3&p=67)
- K: Nature always produces antidotes. When criminals are stupid they have stupid policemen to deal with them. When criminals are extraordinarily clever, Nature provides the police force with an officer of unusual intelligence. ([book=kate-plus-10&ch=5&p=112](/read/?book=kate-plus-10&ch=5&p=112))
- G: (not listed)
- K: It is a mistake to believe that rich people do not care for money or that a man with two millions is wholly indifferent as to whether he has two or three. ([book=kate-plus-10&ch=11&p=62](/read/?book=kate-plus-10&ch=11&p=62))
- K: The man who thinks in thousands is indifferent to a figure or two, the man who counts his fortune in shillings seldom knows the number of shillings he has. Only your two-millionaire realizes the full value of money. The thrift of the millionaire might well serve as an example to the improvident poor. ([book=kate-plus-10&ch=11&p=62](/read/?book=kate-plus-10&ch=11&p=62))
- S: You know there is no reason in the world why we should not settle down. We have enough money. (book=kate-plus-10&ch=15&p=10)
- S: The only time when any of us have been caught is when we have gone out on a side line of our own. (book=kate-plus-10&ch=15&p=34)
- S: There is one man in the world who is worth the whole crowd of you. (book=kate-plus-10&ch=15&p=68)

## Khaled, F. Marion Crawford (1891): 7 kept of 9

- K: For though many have asked what love is, no one has ever been able to find an answer in words to satisfy the questioner, seeing that the answer can have no more to do with words than love itself, a matter sufficiently explained by a certain wise man, who understood the heart of man. ([book=khaled&ch=2&p=33](/read/?book=khaled&ch=2&p=33))
- K: For the heart of a woman who does not love is like the desert, when the wind blows over it, and there are neither tracks nor landmarks. ([book=khaled&ch=2&p=56](/read/?book=khaled&ch=2&p=56))
- K: The body is what it is in the eyes of others, but the soul is what it thinks itself to be, happy or unhappy, loving or not loving. ([book=khaled&ch=3&p=23](/read/?book=khaled&ch=3&p=23))
- K: What is all the happiness of the world without love? ([book=khaled&ch=4&p=82](/read/?book=khaled&ch=4&p=82))
- G: (not listed)
- K: What is power? A net with which to draw wealth and fame from the waters of life? To what end? We must die. ([book=khaled&ch=6&p=87](/read/?book=khaled&ch=6&p=87))
- K: What is gold that it should be weighed in the balance with the life of a man? ([book=khaled&ch=8&p=17](/read/?book=khaled&ch=8&p=17))
- K: The wing of night is lifted for a moment, and the false dawn is seen, and afterwards it is night again. But the true dawn will come by and by, when night folds her wings before the day. ([book=khaled&ch=8&p=20](/read/?book=khaled&ch=8&p=20))
- F: The one is the spring of truth, the other is the fountain of lies. (book=khaled&ch=9&p=16)

## King Coal, Upton Sinclair (1917): 4 kept of 17

- F: There is a poetry-book that tells us to ‘leave the wild-rose on its stalk.’ (book=king-coal&ch=6&p=35)
- S: The poor old lady has troubles enough, God knows. Her man’s not much good—he’s troubled with the drink; and she’s got eleven childer, and that’s too many for one woman. (book=king-coal&ch=11&p=27)
- F: A woman! Is it only the women that can have courage? (book=king-coal&ch=17&p=22)
- S: Someone’s always troublin’ us women! Always! Never a day but we hear it. (book=king-coal&ch=18&p=11)
- K: There are, in truth, many kinds of women, with many arts, and no man has time to learn them all. ([book=king-coal&ch=22&p=2](/read/?book=king-coal&ch=22&p=2))
- S: All right, but we’ll get young fellows for that too—men who have no families. (book=king-coal&ch=29&p=11)
- K: It is a man’s duty in such cases to take the blame upon himself; but a man does not like to take blame upon himself, and he tries to make it as light as possible. ([book=king-coal&ch=30&p=5](/read/?book=king-coal&ch=30&p=5))
- S: All right. Now, there’s nobody that works in this mine but knows the men don’t get their weight. It would cost the company several hundred dollars a day to give us our weight, and nobody should be so foolish as to imagine they’ll do it without a struggle. We’ve got to make up our minds to stand together. (book=king-coal&ch=36&p=19)
- S: There’s nothing you can do! There’s nothing anybody can do yet! Go home! Go home! (book=king-coal&ch=53&p=19)
- P: The law required a certain number of openings to every mine, also an escape-way with ladders by which men could come out; but it cost good money to dig holes in the ground. (book=king-coal&ch=54&p=6)
- S: There are a hundred and seven people entombed in the mine, and the company officials have sealed it, and are sacrificing those lives. (book=king-coal&ch=66&p=7)
- S: There are company thugs watching the place all the time. (book=king-coal&ch=68&p=28)
- S: Nobody believes that women in coal-camps have any virtue. God knows, I don’t see how they do have, considering the sort of men who run the camps, and the power they have. (book=king-coal&ch=70&p=18)
- S: There is one old man in that mine, an Irishman who has a wife and eight children waiting to learn about his fate. I know one woman who has a husband and three sons in the mine. (book=king-coal&ch=74&p=27)
- S: The reason is, there’s a fire in the mine; if the fan is set to working, the coal will burn. But at the same time, some of the passages could be got clear of smoke, and some of the men could be rescued. So it’s a question of property against lives; and the criminal has decided for the property. (book=king-coal&ch=74&p=31)
- K: We’re men—and we’ll live as men! We’ll work as men—or we’ll not work at all! ([book=king-coal&ch=91&p=15](/read/?book=king-coal&ch=91&p=15))
- K: You teach it to the new men, you never let it die in your hearts! In union there is strength, in union there is hope! Never forget it, men—Union! ([book=king-coal&ch=111&p=28](/read/?book=king-coal&ch=111&p=28))

## Lady Rose’s Daughter, Mary Augusta Ward (1903): 2 kept of 9

- S: Your home must be with her till we can all settle what is best. You know very well you have devoted friends. But now good night. Try to sleep. (book=lady-roses-daughter&ch=8&p=128)
- S: Every day and all day. Ah, you don’t know—none of you. You haven’t seen all the little things as I have. (book=lady-roses-daughter&ch=11&p=82)
- K: The English aristocratic class, as we all know, is no longer exclusive. It mingles freely with the commoner world on apparently equal terms. But all the while its personal and family cohesion is perhaps greater than ever. ([book=lady-roses-daughter&ch=12&p=18](/read/?book=lady-roses-daughter&ch=12&p=18))
- S: All the winter, when we used to meet, you never—you never loved me then? (book=lady-roses-daughter&ch=17&p=50)
- S: All my business can be got through the day before you come. I have two men to see. A day will be ample. (book=lady-roses-daughter&ch=17&p=107)
- S: It is not by such forces, she thought, that the true world of men and women is governed. (book=lady-roses-daughter&ch=17&p=123)
- S: Very likely what one hears is a pack of lies. If not, I hope this woman will have the good taste to drop it. (book=lady-roses-daughter&ch=19&p=177)
- K: The heart can be silenced—nerves steadied—strength restored. Will and idea remain—the eternal spectacle of the world, and the eternal thirst of man to see, to know, to feel, to realize himself, if not in one passion, then in another. If not in love, then in patriotism—art—thought. ([book=lady-roses-daughter&ch=20&p=45](/read/?book=lady-roses-daughter&ch=20&p=45))
- S: For if there are men who are flirts and egotists—who ought to be, yet never are, divined by the sensible woman at a glance—so also there are men too well equipped for this wicked world, too good, too well born, too desirable. (book=lady-roses-daughter&ch=20&p=119)

## Legends of Vancouver, E. Pauline Johnson (1911): 1 kept of 5

- G: (not listed)
- S: No one can ever move the love of chickimin from the white man’s heart, no one can ever make him divide all with the poor. (book=legends-of-vancouver&ch=5&p=23)
- P: Youth and the pulse of rioting blood are yours again, until, as you near the heights, you become strangely calmed by the voiceless silence of it all—a silence so holy that it seems the whole world about you is swinging its censer before an altar in some dim remote cathedral! (book=legends-of-vancouver&ch=8&p=4)
- K, cut: It is the greed to rule; the one barbarous instinct that civilization has never yet been able to eradicate from armed nations. ([book=legends-of-vancouver&ch=8&p=11](/read/?book=legends-of-vancouver&ch=8&p=11); from: It is the greed to rule; the one barbarous instinct that civilization has never yet been able to eradicate from armed nations. This war of the tribes of the valley lands was of years in duration; men fought, and women mourned, and children wept, as all have done since time began.)
- G: (not listed)

## Little Caesar, W. R. Burnett (1929): 0 kept of 3

- S: Every night I stand here while other people have a good time. (book=little-caesar&ch=9&p=30)
- S: All right, wise boy. Let’s see what you can do. (book=little-caesar&ch=18&p=8)
- P: Women in disreputable housedresses carrying dirty children; pregnant women; old men with crinkly grey hair and seamed brown faces; young girls trying to look up-to-date and American. (book=little-caesar&ch=19&p=29)

## Little Lord Fauntleroy, Frances Hodgson Burnett (1886): 1 kept of 2

- S: Nothing in the world is so strong as a kind heart, and somehow this kind little heart, though it was only the heart of a child, seemed to clear all the atmosphere of the big gloomy room and make it brighter. (book=little-lord-fauntleroy&ch=5&p=97)
- K, cut: Dearest says that is the best kind of goodness; not to think about yourself, but to think about other people. ([book=little-lord-fauntleroy&ch=5&p=180](/read/?book=little-lord-fauntleroy&ch=5&p=180); from: You are always doing good, aren’t you?—and thinking about other people. Dearest says that is the best kind of goodness; not to think about yourself, but to think about other people.)

## Lolly Willowes, Sylvia Townsend Warner (1926): 2 kept of 4

- K: There is nothing more endangering to a young woman’s normal inclination towards young men than an intimacy with a man twice her own age. ([book=lolly-willowes&ch=0&p=90](/read/?book=lolly-willowes&ch=0&p=90))
- K: Women have such vivid imaginations, and lead such dull lives. ([book=lolly-willowes&ch=2&p=342](/read/?book=lolly-willowes&ch=2&p=342))
- S: It’s not malice, or wickedness—well, perhaps it is wickedness, for most women love that—but certainly not malice, not wanting to plague cattle and make horrid children spout up pins and—what is it?—‘blight the genial bed.’ (book=lolly-willowes&ch=2&p=356)
- S: It’s to escape all that—to have a life of one’s own, not an existence doled out to you by others, charitable refuse of their thoughts, so many ounces of stale bread of life a day, the workhouse dietary is scientifically calculated to support life. (book=lolly-willowes&ch=2&p=357)

## Lord Jim, Joseph Conrad (1900): 6 kept of 12

- S: It is a beautiful and humane occupation. Therefore good water-clerks are scarce. (book=lord-jim&ch=0&p=5)
- K: A certain readiness to perish is not so very rare, but it is seldom that you meet men whose souls, steeled in the impenetrable armour of resolution, are ready to fight a losing battle to the last; the desire of peace waxes stronger as hope declines, till at last it conquers the very desire of life. ([book=lord-jim&ch=6&p=57](/read/?book=lord-jim&ch=6&p=57))
- S: Men have been known to float for hours—in the open sea—and be picked up not much the worse for it. I might have lasted it out better than many others. There’s nothing the matter with my heart.’ (book=lord-jim&ch=10&p=19)
- K: It would have been so much in accordance with the wisdom of life, which consists in putting out of sight all the reminders of our folly, of our weakness, of our mortality; all that makes against our efficiency—the memory of our failures, the hints of our undying fears, the bodies of our dead friends. ([book=lord-jim&ch=14&p=19](/read/?book=lord-jim&ch=14&p=19))
- K, cut: All this may seem to you sheer sentimentalism; and indeed very few of us have the will or the capacity to look consciously under the surface of familiar emotions. ([book=lord-jim&ch=20&p=21](/read/?book=lord-jim&ch=20&p=21); from: All this may seem to you sheer sentimentalism; and indeed very few of us have the will or the capacity to look consciously under the surface of familiar emotions. There are the girls we love, the men we look up to, the tenderness, the friendships, the opportunities, the pleasures!)
- K, cut: There is never time to say our last word—the last word of our love, of our desire, faith, remorse, submission, revolt. ([book=lord-jim&ch=20&p=35](/read/?book=lord-jim&ch=20&p=35); from: There is never time to say our last word—the last word of our love, of our desire, faith, remorse, submission, revolt. The heaven and the earth must not be shaken.)
- K: Youth is insolent; it is its right—its necessity; it has got to assert itself, and all assertion in this world of doubts is a defiance, is an insolence. ([book=lord-jim&ch=22&p=12](/read/?book=lord-jim&ch=22&p=12))
- S: Every day added a link to the fetters of that strange freedom. (book=lord-jim&ch=25&p=18)
- S: Good wife—old though; started a confounded long story about some brass pots. Been living together for fifteen years—twenty years—could not tell. A long, long time. Good wife. (book=lord-jim&ch=26&p=10)
- S: The need—the infinite need—of all this for the aching heart, for the bewildered mind—the promptings of youth—the necessity of the moment. What would you have? One understands—unless one is incapable of understanding anything under the sun. (book=lord-jim&ch=32&p=11)
- K: Virtue is one all over the world, and there is only one faith, one conceivable conduct of life, one manner of dying. ([book=lord-jim&ch=35&p=22](/read/?book=lord-jim&ch=35&p=22))
- S: Nobody even dreamed that the white men could have any knowledge of the narrow channel at the back of the island. (book=lord-jim&ch=43&p=12)

## Lord Peter Views the Body, Dorothy L. Sayers (1928): 1 kept of 10

- K: Nobody minds coarseness but one must draw the line at cruelty. ([book=lord-peter-views-the-body&ch=0&p=2](/read/?book=lord-peter-views-the-body&ch=0&p=2))
- S: Nothing to do with one’s self. All right to run up for a day or two and see a theatre now and again, but how you people stick it week in and week out beats me. (book=lord-peter-views-the-body&ch=5&p=50)
- S: All the people round here believe in it, of course. It’s rather a good thing. Keeps the servants indoors at night. Well, let’s go and have some grub, shall we? (book=lord-peter-views-the-body&ch=5&p=181)
- S: Always a pleasure to assist a fellow-sleuth, don’t you know. Trackin’ down murderers—all in the same way of business and all that. All finished? Good egg! (book=lord-peter-views-the-body&ch=6&p=5)
- N: Never mind. On with the dance—let joy be unconfined! (book=lord-peter-views-the-body&ch=6&p=166)
- S: There is also, I fancy, in the neighbourhood, a spur of rock running out into the sea, quite possibly with a handy diving-pool. It must run out pretty far; at any rate, one can bathe there before it is high water on the beach. (book=lord-peter-views-the-body&ch=10&p=46)
- S: Always delighted to have a finger in any pie, don’t you know. (book=lord-peter-views-the-body&ch=10&p=91)
- P: Women or money—or women and money—it mostly comes down to one or the other. (book=lord-peter-views-the-body&ch=10&p=122)
- S: It makes it more mysterious and pathetic. Just as girls who disappear are always bright and home-loving and have no men friends. (book=lord-peter-views-the-body&ch=10&p=230)
- S: All you have to do is to let us know where the stuff is and how to get it. (book=lord-peter-views-the-body&ch=11&p=26)

## Lord Tony’s Wife, Baroness Orczy (1917): 1 kept of 5

- S: Never you fear! There will be more than four hundred of us and a company of paid soldiers is not like to frighten us. (book=lord-tonys-wife&ch=2&p=19)
- S: Men do go crazy with joy sometimes, you know, and I feel that in another moment I shall stand up and shout at the top of my voice to all the people in the room that within the next few hours the loveliest girl in all the world is going to be my wife. (book=lord-tonys-wife&ch=20&p=36)
- S: Death, swift and sure and unerring. Nothing better has yet been invented for traitors. (book=lord-tonys-wife&ch=49&p=43)
- K: The man who buys—be it goods, consciences or services—is always for the moment master of the man who sells. ([book=lord-tonys-wife&ch=50&p=38](/read/?book=lord-tonys-wife&ch=50&p=38))
- S: The place will be swept clean of every man, woman and child who is inside. (book=lord-tonys-wife&ch=51&p=46)

## Love Among the Chickens, P. G. Wodehouse (1921): 5 kept of 9

- K: Have you ever seen a man, woman, or child who wasn’t eating an egg or just going to eat an egg or just coming away from eating an egg? I tell you, the good old egg is the foundation of daily life. ([book=love-among-the-chickens&ch=5&p=10](/read/?book=love-among-the-chickens&ch=5&p=10))
- K: It is never pleasant to be cut dead, even when you have done something to deserve it. It is like treading on nothing where one imagined a stair to be. ([book=love-among-the-chickens&ch=8&p=17](/read/?book=love-among-the-chickens&ch=8&p=17))
- K: Golf is the game of disappointed lovers. On the other hand, it does not follow that because a man is a failure as a lover he will be any good at all on the links. ([book=love-among-the-chickens&ch=8&p=41](/read/?book=love-among-the-chickens&ch=8&p=41))
- S: It is a peculiarity of situations of this kind that the ideas of debtor and creditor as to what constitutes a good time never coincide. (book=love-among-the-chickens&ch=11&p=14)
- K: A man in love needs much tobacco. A man thinking out a novel needs much tobacco. ([book=love-among-the-chickens&ch=11&p=16](/read/?book=love-among-the-chickens&ch=11&p=16))
- S: A man, she would reflect, who could be so feeble and miserable a failure at tennis, could not be good for much in any department of life. (book=love-among-the-chickens&ch=12&p=50)
- S: All this is quite true, but it’s beside the point. We are not disputing about what happened. What I want to know—for the third time—is what made you let the cat out of the bag? (book=love-among-the-chickens&ch=15&p=28)
- S: Poor father would never get over it. We’ve always been such friends. (book=love-among-the-chickens&ch=17&p=54)
- K: It is the duty of every good citizen to do his best to score off men with whiskers. ([book=love-among-the-chickens&ch=21&p=29](/read/?book=love-among-the-chickens&ch=21&p=29))

## Magnolia Leaves, Mary Weston Fordham (1897): 5 kept of 5

- K: O Sun, bright ruler of the day, / When first thy power thou did’st display, / Earth must have shrank in fear, / When like a meteor burst thy light, / Turning to day the long, long night, / With radiance wondrous fair. ([book=magnolia-leaves&ch=0&p=2](/read/?book=magnolia-leaves&ch=0&p=2))
- K: Home of the free, the brave! / From the eastern shores to the western plains, / Let thy banner proudly wave. / Nations beyond the seas / Shall worship at thy shrine; / Honor and wealth, and matchless power, / Columbia! be thine. ([book=magnolia-leaves&ch=10&p=6](/read/?book=magnolia-leaves&ch=10&p=6))
- K: The die is cast, come weal, come woe, / Two lives are joined together, / For better or for worse, the link / Which naught but death can sever. / The die is cast, come grief, come joy. ([book=magnolia-leaves&ch=43&p=0](/read/?book=magnolia-leaves&ch=43&p=0))
- K: I’ll think of thee when joy doth cast / Its gladness o’er my heart, / As peace, and love and happiness / Seem new life to impart. ([book=magnolia-leaves&ch=49&p=2](/read/?book=magnolia-leaves&ch=49&p=2))
- K: Sleep, Christian warrior, sleep, / Life’s fitful dream is o’er, / Thy pain-tossed bark is anchored / Safe on the golden shore. / ’Neath the green sward we lay thee / Thus early to thy rest, / And press the sod thus lightly, / Upon thy gentle breast. ([book=magnolia-leaves&ch=53&p=0](/read/?book=magnolia-leaves&ch=53&p=0))

## The Man Who Was Thursday, G. K. Chesterton (1908): 4 kept of 9

- K: Our digestions, for instance, going sacredly and silently right, that is the foundation of all poetry. Yes, the most poetical thing, more poetical than the flowers, more poetical than the stars—the most poetical thing in the world is not being sick. ([book=man-who-was-thursday&ch=0&p=34](/read/?book=man-who-was-thursday&ch=0&p=34))
- S: There is your precious order, that lean, iron lamp, ugly and barren; and there is anarchy, rich, living, reproducing itself—there is anarchy, splendid in green and gold. (book=man-who-was-thursday&ch=0&p=69)
- S: The man who has always heard that we are walking plagues has never heard our reply. (book=man-who-was-thursday&ch=2&p=37)
- S: The outer ring—the main mass of their supporters—are merely anarchists; that is, men who believe that rules and formulas have destroyed human happiness. They believe that all the evil results of human crime are the results of the system that has called it crime. (book=man-who-was-thursday&ch=3&p=45)
- S: It is a fundamental rule of our society that all plans shall be debated in full council. (book=man-who-was-thursday&ch=6&p=18)
- K: We think of a wicked man as vigilant. We can’t think of a wicked man who is honestly and sincerely dreamy, because we daren’t think of a wicked man alone with himself. An absentminded man means a good-natured man. ([book=man-who-was-thursday&ch=13&p=24](/read/?book=man-who-was-thursday&ch=13&p=24))
- K: It is that we have only known the back of the world. We see everything from behind, and it looks brutal. That is not a tree, but the back of a tree. That is not a cloud, but the back of a cloud. ([book=man-who-was-thursday&ch=13&p=55](/read/?book=man-who-was-thursday&ch=13&p=55))
- K: The philosopher may sometimes love the infinite; the poet always loves the finite. ([book=man-who-was-thursday&ch=14&p=3](/read/?book=man-who-was-thursday&ch=14&p=3))
- S: It is not true that we have never been broken. We have been broken upon the wheel. It is not true that we have never descended from these thrones. (book=man-who-was-thursday&ch=14&p=59)

## Manhattan Transfer, John Dos Passos (1925): 2 kept of 11

- S: Never mind dear, it’s just for a day or two. (book=manhattan-transfer&ch=0&p=49)
- N: There is one glory of the sun and another glory of the moon and another glory of the stars: for one star differeth from another star in glory. (book=manhattan-transfer&ch=4&p=5)
- P: A woman nearby smells of sandalwood. A woman with orange lips and a chalk face under an orange turban passes talking to a man with a pointed beard. (book=manhattan-transfer&ch=7&p=183)
- K: Nobody ever writes any music or starts any revolutions or falls in love. All anybody ever does is to get drunk and tell smutty stories. ([book=manhattan-transfer&ch=7&p=305](/read/?book=manhattan-transfer&ch=7&p=305))
- K: I know that every sentence, every word, every picayune punctuation that appears in the public press is perused and revised and deleted in the interests of advertisers and bondholders. The fountain of national life is poisoned at the source. ([book=manhattan-transfer&ch=7&p=333](/read/?book=manhattan-transfer&ch=7&p=333))
- S: All I do is sit in the office and let the young fellows do the work. (book=manhattan-transfer&ch=9&p=43)
- F: All we can do is go round and round in a squirrel cage. (book=manhattan-transfer&ch=9&p=45)
- P: The great principles of democracy, of that commercial freedom upon which our whole civilization depends are more than ever at stake. Now as at no other time we need men of established ability and unblemished integrity in public office, particularly in the offices requiring expert judicial and legal knowledge. (book=manhattan-transfer&ch=13&p=229)
- P: All the world loves natural beauty. Love’s bargain that suit at Gumpel’s best value in town. (book=manhattan-transfer&ch=16&p=3)
- P: Whatever goes up comes down, but not for weeks, months. Spring rich in gluten. (book=manhattan-transfer&ch=16&p=4)
- P: A man in a position like that’s always likely to be blackmailed. (book=manhattan-transfer&ch=17&p=129)

## Martin Chuzzlewit, Charles Dickens (1844): 10 kept of 32

- K: Every pleasure is transitory. We can’t even eat, long. If we indulge in harmless fluids, we get the dropsy; if in exciting liquids, we get drunk. ([book=martin-chuzzlewit&ch=1&p=54](/read/?book=martin-chuzzlewit&ch=1&p=54))
- K: There is disinterestedness in the world, I hope? We are not all arrayed in two opposite ranks; the offensive and the defensive. ([book=martin-chuzzlewit&ch=1&p=71](/read/?book=martin-chuzzlewit&ch=1&p=71))
- S: Dear heart alive, there is no harm in the word, sir, if it is an old one. Folks in good health have their fancies, too, and strange ones, every day. (book=martin-chuzzlewit&ch=2&p=48)
- S: It is a spectre walking before me through the world, and making every social pleasure hideous. (book=martin-chuzzlewit&ch=2&p=121)
- S: In other hands, I have known money do good; in other hands I have known it triumphed in, and boasted of with reason, as the master-key to all the brazen gates that close upon the paths to worldly honour, fortune, and enjoyment. (book=martin-chuzzlewit&ch=2&p=124)
- S: We have our pleasure, and our business too, before us. All in good time. All in good time! (book=martin-chuzzlewit&ch=7&p=107)
- K: There is no such passion in human nature, as the passion for gravy among commercial gentlemen. It’s nothing to say a joint won’t yield—a whole animal wouldn’t yield—the amount of gravy they expect each day at dinner. ([book=martin-chuzzlewit&ch=8&p=39](/read/?book=martin-chuzzlewit&ch=8&p=39))
- S: Nothing. More punch is called for, and produced, and drunk. Enthusiasm mounts still higher. Every man comes out freely in his own character. (book=martin-chuzzlewit&ch=8&p=174)
- K: Time and tide will wait for no man, saith the adage. But all men have to wait for time and tide. ([book=martin-chuzzlewit&ch=9&p=2](/read/?book=martin-chuzzlewit&ch=9&p=2))
- K: It is not a caprice. It is built up on reason, proof, and cool comparison. Caprices never are. ([book=martin-chuzzlewit&ch=9&p=22](/read/?book=martin-chuzzlewit&ch=9&p=22))
- S: There is no reason why you should give way to any gentleman. Everybody must be well aware of that. (book=martin-chuzzlewit&ch=9&p=130)
- S: There are some falsehoods, Tom, on which men mount, as on bright wings, towards Heaven. There are some truths, cold bitter taunting truths, wherein your worldly scholars are very apt and punctual, which bind men down to earth with leaden chains. (book=martin-chuzzlewit&ch=12&p=8)
- S: It never knows what to do with itself. It hasn’t got no employment for its mind, and is always in a state of vacancy. (book=martin-chuzzlewit&ch=14&p=17)
- K: The artificial barriers set up between man and man; the division of the human race into court cards and plain cards, of every denomination—into clubs, diamonds, spades, anything but hearts! ([book=martin-chuzzlewit&ch=16&p=111](/read/?book=martin-chuzzlewit&ch=16&p=111))
- K: It’s because the laying out of money with a well-conducted establishment, where the thing is performed upon the very best scale, binds the broken heart, and sheds balm upon the wounded spirit. Hearts want binding, and spirits want balming when people die; not when people are born. ([book=martin-chuzzlewit&ch=18&p=94](/read/?book=martin-chuzzlewit&ch=18&p=94))
- K: The heart is not always a royal mint, with patent machinery to work its metal into current coin. Sometimes it throws it out in strange forms, not easily recognized as coin at all. But it is sterling gold. It has at least that merit. ([book=martin-chuzzlewit&ch=19&p=10](/read/?book=martin-chuzzlewit&ch=19&p=10))
- D: It is a lot as should be rose in price. It is. (book=martin-chuzzlewit&ch=20&p=184)
- S: Don’t do that, sir! Anything but that! It never helped man, woman, or child, over the lowest fence yet, sir, and it never will. (book=martin-chuzzlewit&ch=22&p=56)
- F: Showing that old friends may not only appear with new faces, but in false colours. That people are prone to bite, and that biters may sometimes be bitten. (book=martin-chuzzlewit&ch=26&p=0)
- F: Men of the world, my dear sir—men of the world. (book=martin-chuzzlewit&ch=27&p=21)
- S: To be sure you will. We shall all do better. What we’ve got to do is, to keep up our spirits, and be neighbourly. We shall come all right in the end, never fear. (book=martin-chuzzlewit&ch=32&p=25)
- S: Mark, fatigued in mind and body; working all the day and sitting up at night; worn with hard living and the unaccustomed toil of his new life; surrounded by dismal and discouraging circumstances of every kind; never complained or yielded in the least degree. (book=martin-chuzzlewit&ch=32&p=124)
- K: Such things are much too common to be widely known or cared for. Smart citizens grow rich, and friendless victims smart and die, and are forgotten. That is all. ([book=martin-chuzzlewit&ch=32&p=188](/read/?book=martin-chuzzlewit&ch=32&p=188))
- S: Every day brought one recurring, never-failing source of speculation. (book=martin-chuzzlewit&ch=39&p=5)
- K: There is nothing like building our fortune on the weaknesses of mankind. ([book=martin-chuzzlewit&ch=43&p=50](/read/?book=martin-chuzzlewit&ch=43&p=50))
- S: Happy time, happy walk, happy parting, happy dreams! But there are some sweet daydreams, so there are that put the visions of the night to shame. (book=martin-chuzzlewit&ch=44&p=98)
- S: There are such men. One of ’em is a friend of mine. (book=martin-chuzzlewit&ch=45&p=68)
- S: Never mind him. It’s hard to hear, but never mind him. He’ll die one day. (book=martin-chuzzlewit&ch=45&p=96)
- F: All night! It is a common fancy that nature seems to sleep by night. (book=martin-chuzzlewit&ch=46&p=6)
- S: There is no truth whatever in the impression under which you labour. (book=martin-chuzzlewit&ch=49&p=16)
- S: There are not many fathers who marry two such daughters on the same day; but we will overlook the improbability for the gratification of an old man’s fancy. (book=martin-chuzzlewit&ch=52&p=69)
- S: In the soft strain which ever and again comes stealing back upon the ear, the memory of thine old love may find a voice perhaps; but it is a pleasant, softened, whispering memory, like that in which we sometimes hold the dead, and does not pain or grieve thee, God be thanked. (book=martin-chuzzlewit&ch=53&p=112)

## Mary Olivier: A Life, May Sinclair (1919): 3 kept of 10

- S: Nobody has any innate ideas. Children and savages and idiots haven’t any, so grown-up people can’t have, Mr. Locke says. (book=mary-olivier-a-life&ch=10&p=1)
- K: There is a moral law and a law of honour. You are not living by yourself. ([book=mary-olivier-a-life&ch=12&p=100](/read/?book=mary-olivier-a-life&ch=12&p=100))
- K: It mattered more than anything in the whole world, the truth about God, the truth about anything; just the truth. ([book=mary-olivier-a-life&ch=20&p=183](/read/?book=mary-olivier-a-life&ch=20&p=183))
- S: It dragged a corpse-like soul, dull and heavy; a soul that would never be excited again, never lift itself up again in any ecstasy. (book=mary-olivier-a-life&ch=23&p=44)
- S: Truth matters. You’d die rather than lie or do anything dishonourable. (book=mary-olivier-a-life&ch=24&p=101)
- N: He who loves God cannot endeavour that God should love him in return. (book=mary-olivier-a-life&ch=25&p=181)
- K: There are millions of kind people in the world. It’s possible to be kind and at the same time not entirely brainless. ([book=mary-olivier-a-life&ch=30&p=76](/read/?book=mary-olivier-a-life&ch=30&p=76))
- S: Nobody ever comes in. It has never happened. It isn’t going to happen now. (book=mary-olivier-a-life&ch=32&p=77)
- P: All intense moments of danger are the same. It’s always the same feeling. (book=mary-olivier-a-life&ch=32&p=110)
- S: Every time it’s the same. Every time; exactly as if something had happened. (book=mary-olivier-a-life&ch=33&p=45)

## McTeague, Frank Norris (1899): 0 kept of 10

- S: All at once he grew obstinate, resolving, with all the strength of a crude and primitive man, to conquer the difficulty in spite of everything. (book=mcteague&ch=1&p=64)
- S: Nothing could have been more horribly constrained, more awkward. The two old people suffered veritable torture. (book=mcteague&ch=2&p=27)
- S: Never mind, old man. Never mind me. Go, be happy. (book=mcteague&ch=4&p=154)
- S: To know every individual piece as an old friend; to feel its weight; to be dazzled by its glitter; to call it one’s own, own; to have it to oneself, hugged to the breast; and then to start, to wake, to come down to the horrible reality. (book=mcteague&ch=6&p=151)
- S: Never mind all that! Oh, Mac, do you truly, really love me—love me big? (book=mcteague&ch=7&p=26)
- S: Never mind, Marcus would have to come home some time that night. (book=mcteague&ch=7&p=118)
- S: Nothing, nothing, only love me, love me always and always. (book=mcteague&ch=9&p=26)
- S: Never, never, never should a penny of that miraculous fortune be spent; rather should it be added to. (book=mcteague&ch=9&p=37)
- S: Every pot, every stewpan, every knife and fork, was an old friend. (book=mcteague&ch=13&p=40)
- S: Always the same measureless leagues of white-hot alkali stretched away toward the horizon on every hand. (book=mcteague&ch=20&p=256)

## Memoirs of a Foxhunting Man, Siegfried Sassoon (1928): 1 kept of 2

- S: All the sanguine guesswork of youth is there, and the silliness; all the novelty of being alive and impressed by the urgency of tremendous trivialities. (book=memoirs-of-a-foxhunting-man&ch=22&p=30)
- K: All squalid, abject, and inglorious elements in war should be remembered. ([book=memoirs-of-a-foxhunting-man&ch=37&p=30](/read/?book=memoirs-of-a-foxhunting-man&ch=37&p=30))

## Memoirs of an Infantry Officer, Siegfried Sassoon (1930): 2 kept of 3

- K: Time seems to have obliterated the laughter of the war. ([book=memoirs-of-an-infantry-officer&ch=9&p=23](/read/?book=memoirs-of-an-infantry-officer&ch=9&p=23))
- K: There are worse things than falling asleep under a summer sky. ([book=memoirs-of-an-infantry-officer&ch=11&p=4](/read/?book=memoirs-of-an-infantry-officer&ch=11&p=4))
- S: There is nothing in all this, the reader will expostulate. (book=memoirs-of-an-infantry-officer&ch=22&p=36)

## The Memoirs of Sherlock Holmes, Arthur Conan Doyle (1893): 1 kept of 7

- S: There is the great standing perennial problem to which human reason is as far from an answer as ever. (book=memoirs-sherlock-holmes&ch=1&p=184)
- S: A man can tell easily enough when a woman loves him. But there’s this secret between us, and we can never be the same until it is cleared. (book=memoirs-sherlock-holmes&ch=2&p=42)
- K: A man always finds it hard to realize that he may have finally lost a woman’s love, however badly he may have treated her. ([book=memoirs-sherlock-holmes&ch=5&p=154](/read/?book=memoirs-sherlock-holmes&ch=5&p=154))
- S: We know that a man is being done to death, and every hour may be vital. (book=memoirs-sherlock-holmes&ch=9&p=163)
- S: No, a woman’s, and a woman of rare character. You see, at the commencement of an investigation it is something to know that your client is in close contact with someone who, for good or evil, has an exceptional nature. (book=memoirs-sherlock-holmes&ch=10&p=27)
- S: Whoever rang it must have come right up to the desk to do it. But why should any criminal wish to ring the bell? (book=memoirs-sherlock-holmes&ch=10&p=105)
- S: Never have I risen to such a height, and never have I been so hard pressed by an opponent. (book=memoirs-sherlock-holmes&ch=11&p=41)

## Miss Marjoribanks, Margaret Oliphant (1866): 5 kept of 13

- S: It is one of my principles never to laugh about anything that has to do with religion. I always think it my duty to speak with respect. It has such a bad effect upon some minds. (book=miss-marjoribanks&ch=6&p=42)
- S: It is always a great thing to find two voices that suit. I never would choose to have professional singers, for my part. (book=miss-marjoribanks&ch=10&p=1)
- K: To be sure, when a crisis arrives there is always a certain excitement which keeps one up; but afterwards, when the excitement is over, then is the time when it becomes really trying. ([book=miss-marjoribanks&ch=15&p=0](/read/?book=miss-marjoribanks&ch=15&p=0))
- K: I dare say you will all fall in love with somebody sooner or later, and be very happy and good for nothing; but you are no assistance in any way to society. ([book=miss-marjoribanks&ch=16&p=22](/read/?book=miss-marjoribanks&ch=16&p=22))
- S: Never mind what he is like; you gentlemen can never describe anybody—you always keep to generals; tell us what he has done. (book=miss-marjoribanks&ch=17&p=19)
- S: There are so many people in the world who hold, or are tempted to hold, an entirely different opinion, that it is pleasant to linger over the spectacle of a mind so perfectly well regulated. (book=miss-marjoribanks&ch=20&p=31)
- S: It is but in rare cases, as has been said, that the reward of virtue is given so promptly, and with such beautiful discrimination: and there are even people in the world who profess to have no faith in any prompt or visible recompense. (book=miss-marjoribanks&ch=24&p=53)
- P: At the same time, it is quite true that a man may feel himself at liberty to forget a woman when other matters of more immediate interest are absorbing his attention, and yet be driven furious by the idea suddenly presented to him that somebody else, who has nothing earthly to do with it, is about to interfere. (book=miss-marjoribanks&ch=28&p=20)
- P: Such a fate may be accepted when people make up their minds to it; but when, so far from making up one’s mind, one fixes one’s thoughts upon the life outside, and fancies that every moment the call may come, and one may find one’s place again in the active world, the tedium grows more and more insupportable. (book=miss-marjoribanks&ch=30&p=15)
- K: There are times when the stream runs low, and when there is nothing to be seen but the dull sandbanks, or even mud-banks, for months, or even years together; and then all at once the waters swell, and come rushing twice a day like the sea, carrying life and movement with them. ([book=miss-marjoribanks&ch=37&p=0](/read/?book=miss-marjoribanks&ch=37&p=0))
- K: Life with most people is little more than a succession of high and low tides. ([book=miss-marjoribanks&ch=37&p=0](/read/?book=miss-marjoribanks&ch=37&p=0))
- K: Perhaps, on the whole, embarrassment and perplexity are a kind of natural accompaniment to life and movement; and it is better to be driven out of your senses with thinking which of two things you ought to do than to do nothing whatever, and be utterly uninteresting to all the world. ([book=miss-marjoribanks&ch=37&p=61](/read/?book=miss-marjoribanks&ch=37&p=61))
- S: What is the good of a man if he can’t save the woman he is fond of from all that? (book=miss-marjoribanks&ch=50&p=20)

## Miss Mole, E. H. Young (1930): 2 kept of 3

- K: All life could be likened to that episode, and all human beings, and the worst sorrows came from the failure to accept imperfection, knowing it for the alloy it was and yet, by some strange spiritual alchemy, seeing it as pure gold. ([book=miss-mole&ch=11&p=44](/read/?book=miss-mole&ch=11&p=44))
- S: Never mind, never mind! Don’t cry. You cry far too easily and it’s not becoming and they’ll know you’ve been doing it when you go into the other room. (book=miss-mole&ch=20&p=40)
- K: A woman can always do two things at once. If she couldn’t, she’d have a dreary time of it. ([book=miss-mole&ch=20&p=72](/read/?book=miss-mole&ch=20&p=72))

## Moving the Mountain, Charlotte Perkins Gilman (1911): 5 kept of 35

- S: In the first place, we can. In the second place, we do. In the third place, there isn’t so much alteration needed as we used to think. Human nature is a pretty good thing. (book=moving-the-mountain&ch=2&p=20)
- S: No country on earth offers so much happiness to its people. Nowhere else—yet—is there as good opportunity to be helped up, to have real scientific care, real loving study and assistance! Everybody likes to be made the most of! (book=moving-the-mountain&ch=2&p=44)
- S: No one—except those who don’t work in the morning. Some kinds of work can’t stop, of course; but most kinds can. I told you before—no one has to work more than two hours a day; most people work four. (book=moving-the-mountain&ch=2&p=87)
- P: A big sheltered garden, every wall space surrounding it a joy to the eye—rich masses of climbing vines, a few trees, a quiet fountain, beautiful stone seats and winding walks, flowers in profusion, and birds singing. (book=moving-the-mountain&ch=2&p=122)
- S: The people are not required to know everything. All the food is watched and tested by specialists; what goes into the market is good—all of it. (book=moving-the-mountain&ch=3&p=44)
- S: It is not what you call ‘equally distributed,’ but everyone has enough. There is no economic danger any more; there is economic peace. (book=moving-the-mountain&ch=3&p=52)
- S: Every home, every room almost, has these little dust-tight, insect-proof wall cases. Concrete construction has helped very much in all such matters. (book=moving-the-mountain&ch=3&p=64)
- P: The best scientific knowledge is used to study food values, to improve old materials and develop new ones; there’s a tremendous gain. (book=moving-the-mountain&ch=3&p=113)
- P: Women run some businesses and are in practically all, but men still do the bulk of the world’s work. There is a natural division of labor, after all. (book=moving-the-mountain&ch=4&p=26)
- P: Men do almost all the violent plain work—digging and hewing and hammering; women, as a class, prefer the administrative and constructive kinds. But all that is open yet, and settling itself gradually; men and women are working everywhere. (book=moving-the-mountain&ch=4&p=28)
- S: There are various kinds of over-developed and morbidly developed women as there are men, and we haven’t weeded them out entirely. But the whole thing is now recognized as pathological—cases for medical treatment, or perhaps surgical. Besides, wantonness is not prostitution. (book=moving-the-mountain&ch=4&p=96)
- S: No woman marries except for love—and good judgment, too; all women are more desirable—more men want to marry them—and that improves the men! (book=moving-the-mountain&ch=4&p=145)
- P: Men like tobacco, but they like love better, old man. (book=moving-the-mountain&ch=4&p=151)
- K, cut: We think it is still more wonderful that a world of even partially sane people could have borne poverty so long. ([book=moving-the-mountain&ch=5&p=3](/read/?book=moving-the-mountain&ch=5&p=3); from: Now you think it is so wonderful that we have no poverty. We think it is still more wonderful that a world of even partially sane people could have borne poverty so long.)
- S: Any kind of human work, John; that is, work a man gives his whole time to and does not himself consume, is world work—is social service. (book=moving-the-mountain&ch=5&p=76)
- S: Every city has its municipal pastures and dairies, and every village or residence group. (book=moving-the-mountain&ch=6&p=1)
- S: Wages have risen, all the work is better done and it costs much less. You can see all that. But what you can’t possibly realize is the difference it makes to women. All the change the men feel is in better food, no fret and worry at home, and smaller bills. (book=moving-the-mountain&ch=6&p=73)
- K, cut: Why shouldn’t people work in palaces? It doesn’t cost any more to make a beautiful building than an ugly one. ([book=moving-the-mountain&ch=7&p=25](/read/?book=moving-the-mountain&ch=7&p=25); from: Why shouldn’t people work in palaces? It doesn’t cost any more to make a beautiful building than an ugly one. Remember, we are much richer, now—and have plenty of time, and the spirit of beauty is encouraged.)
- S: There are all kinds of storage batteries now. Huge ones for mills, little ones for houses; and there are ever so many people whose work does not give them bodily exercise, and who do not care much for games. (book=moving-the-mountain&ch=7&p=30)
- S: So we have both hand and foot attachments; and a vigorous man, or woman—or child, for that matter, can work away for half an hour, and have the pleasant feeling that the power used will heat the house or run the motor. (book=moving-the-mountain&ch=7&p=30)
- S: Every little village has its town house, with club rooms of all sorts; the people flock together freely, for games, for talk, for lectures, and plays, and dances, and sermons—it is universal. (book=moving-the-mountain&ch=7&p=89)
- S: The babies, all the babies, mind you, get the benefit of the best wisdom we have. And it grows fast. We are learning by doing it. Every year we do better. (book=moving-the-mountain&ch=8&p=39)
- S: The child mind, opening to this lovely world, is no longer filled with horrible or ridiculous old ideas—it learns to know the lovely truth of life. (book=moving-the-mountain&ch=8&p=47)
- S: In the mind of every child is a clear view of how life has grown on earth. (book=moving-the-mountain&ch=8&p=58)
- S: Never any more. Did you never hear ‘a burnt child dreads the fire’? (book=moving-the-mountain&ch=8&p=114)
- S: We have increased our output and lowered our expenses at the same time. One of our big present problems is what to do with our big surplus; we quarrel roundly over that. But meanwhile it is a very poor nation indeed that does not provide full education for its children. (book=moving-the-mountain&ch=8&p=122)
- S: We find it an excellent preparation for life work. You see, we all work at what we like now. That is one reason we do so much better work. (book=moving-the-mountain&ch=8&p=130)
- K, cut: It is a rest to be alone part of the time. But living, real human living, requires a larger group than one family. ([book=moving-the-mountain&ch=9&p=17](/read/?book=moving-the-mountain&ch=9&p=17); from: It is a rest to be alone part of the time. But living, real human living, requires a larger group than one family. You can see the results.)
- S: All our young folks are racing and chasing to break the record; to do more work, better work, new work. (book=moving-the-mountain&ch=9&p=47)
- K: Humanity, man in social relation, is the best expression of the energy that we know. This energy is what the human mind has been conscious of ever since it was conscious at all; and calls God. ([book=moving-the-mountain&ch=10&p=15](/read/?book=moving-the-mountain&ch=10&p=15))
- P: The relation between this God and this humanity is in reality a very simple one. In common with all other life forms, the human being must express itself in normal functioning. (book=moving-the-mountain&ch=10&p=15)
- K: Love, the real thing we had in mind when we said ‘God is love,’ is beneficent energy. ([book=moving-the-mountain&ch=10&p=39](/read/?book=moving-the-mountain&ch=10&p=39))
- F: All that is gone by. Our religion rests on life. (book=moving-the-mountain&ch=10&p=71)
- S: We have no quarrel with anyone’s belief as to what may happen after death, that is a free field; but the glory and power of our religion is that it rests with assurance on common knowledge of the beautiful facts of life. (book=moving-the-mountain&ch=10&p=73)
- S: Its line of advance is clear. That which makes humanity stronger, wiser and happier is evidently what is right for it to do. We do teach it to all our children. (book=moving-the-mountain&ch=10&p=73)

## Mr. Mulliner Stories, P. G. Wodehouse (1927): 0 kept of 12

- Q: It is a curious thing that, in spite of the railway companies’ sporting willingness to let their patrons have a tug at the extremely moderate price of five pounds a go, very few people have ever either pulled a communication-cord or seen one pulled. There is, thus, a widespread ignorance as to what precisely happens on such occasions. (book=mr-mulliner-stories&ch=0&p=132)
- Q: Always glad to do a pal a good turn. We clergymen must stick together. (book=mr-mulliner-stories&ch=2&p=82)
- Q: I shall enjoy seeing the old, familiar scenes once again. After all, Mulliner, to whatever eminence we may soar, howsoever great may be the prizes which life has bestowed upon us, we never wholly lose our sentiment for the dear old school. (book=mr-mulliner-stories&ch=3&p=40)
- Q: A man impossible to deceive. The last man the bishop would have wished to be conducting the present investigations. (book=mr-mulliner-stories&ch=3&p=223)
- Q: Tempests may lower and a strong man stand face to face with his soul, but hope, like a healing herb, will show the silver lining where beckons joy and life and happiness. (book=mr-mulliner-stories&ch=4&p=194)
- Q: Never in my life have I met men whose faces I liked so much. More like brothers than anything is the way I regard you. (book=mr-mulliner-stories&ch=5&p=98)
- Q: A man with a little home is all right, whereas a man without a little home is just a bit of flotsam on the ocean of life. (book=mr-mulliner-stories&ch=5&p=113)
- Q: Never mind. A little gentleman must always take the blame. (book=mr-mulliner-stories&ch=6&p=133)
- Q: I know of none of the world’s workers whom I pity more sincerely than the fashionable photographer; and yet—by one of those strokes of irony which make the thoughtful man waver between sardonic laughter and sympathetic tears—it is the ambition of every youngster who enters the profession some day to become one. (book=mr-mulliner-stories&ch=7&p=4)
- Q: I am a man of volcanic passions, and now that love has come to me there is no power in heaven or earth that can keep me from the object of my love. (book=mr-mulliner-stories&ch=7&p=191)
- Q: The story needs it. After all, what is there greater in the world than love? Love—love—aye, it’s the sweetest word in the language. (book=mr-mulliner-stories&ch=8&p=161)
- Q: Youth to youth. I am an old man. I should have known—I should have foreseen—yes, youth to youth. (book=mr-mulliner-stories&ch=8&p=249)

## Murder by the Clock, Rufus King (1929): 0 kept of 2

- F: Always, at any time at all. One never could tell. (book=murder-by-the-clock&ch=15&p=39)
- S: All that I can do in advance is to create an atmosphere and then do whatever occurs to me as being best when the proper time comes. There won’t be anything complicated about it. (book=murder-by-the-clock&ch=21&p=56)

## Murder in the Maze, J. J. Connington (1927): 0 kept of 3

- S: All right, even yet; but not quite the same, somehow. Moody at times; and apt to loaf about doing nothing for half the day. (book=murder-in-the-maze&ch=1&p=46)
- P: Nothing ever does happen between the last time and the next time. (book=murder-in-the-maze&ch=11&p=16)
- S: All this business of struggling for the declaration, and all that. And if one gets keen on it one’s apt to get very keen; and perhaps then one spends a lot of time over it. And one might spend that time in other ways, perhaps better, don’t you think? (book=murder-in-the-maze&ch=11&p=23)

## My Life in China and America, Yung Wing (1909): 0 kept of 1

- P: It has been an immemorial custom, adopted by almost every dynasty, that the people should go to the country, and the soldiers be quartered in the city. When a city is captured or taken, it is easy to subjugate the surrounding country. (book=my-life-in-china-and-america&ch=9&p=24)

## Mystery at Lynden Sands, J. J. Connington (1928): 1 kept of 6

- S: Nothing that I can see on the body, sir, except the marks we noted already. No wounds of any sort, no bruises—nothing suspicious whatever. (book=mystery-at-lynden-sands&ch=2&p=167)
- S: All these tracks will be washed out in an hour or two. We’ll be none the worse of having an extra witness to anything we find; and your fishermen pals would never understand what was important and what wasn’t. (book=mystery-at-lynden-sands&ch=5&p=33)
- S: Time’s getting short. Another half-hour and the water will be up near that rock. We’ll need to take the seaward tracks first of all. (book=mystery-at-lynden-sands&ch=5&p=109)
- S: We never seem to get any time to do our work thoroughly in this place, with all that water slopping up and down twice a day. (book=mystery-at-lynden-sands&ch=11&p=55)
- K: There’s a flaw in almost every case that depends purely on circumstantial evidence, squire; and one can never guess how big that flaw is till one has the whole of the evidence together. It’s safest to wait for all the evidence before publishing any conclusions; that’s what I always bear in mind. ([book=mystery-at-lynden-sands&ch=12&p=154](/read/?book=mystery-at-lynden-sands&ch=12&p=154))
- S: Nothing else is any good. And, if you overshoot the time, even the Pasteur Institute can do nothing for you. You just go on till you froth at the mouth, get cramp in the throat, and die that rather disgusting death. (book=mystery-at-lynden-sands&ch=14&p=58)

## National Avenue, Booth Tarkington (1923): 3 kept of 10

- S: Never did. Never will have. Otherwise she’s charming—when she’s in a mood to be! (book=national-avenue&ch=1&p=60)
- S: Why, because we aren’t in love with each other and never could be! Never in the world! (book=national-avenue&ch=3&p=43)
- K: You don’t know anything about the girl, and you don’t know anything about yourself. At your age you don’t know anything about anything. You don’t even know you don’t know. ([book=national-avenue&ch=3&p=142](/read/?book=national-avenue&ch=3&p=142))
- P: Nobody can tell anything at all from a photograph. Not a thing! (book=national-avenue&ch=4&p=68)
- K: Nature, in general, has a way of taking liberties with us that we wouldn’t tolerate from our most intimate friends. I suspect if we got at the truth of things we’d find that most of our legislation is really an attempt to prevent Nature from getting the better of us. ([book=national-avenue&ch=5&p=5](/read/?book=national-avenue&ch=5&p=5))
- K: The present is only a fraction of a second, if it’s even that much; the past isn’t any time at all—it’s gone; everything that amounts to anything is in the future. The future is all that’s worth anybody’s thinkin’ about. ([book=national-avenue&ch=5&p=103](/read/?book=national-avenue&ch=5&p=103))
- S: It is a wonderful piece of land, with superb trees and good clean air, though I have to cut down many of the trees, which I hate to do, in order to lay out the building lots. (book=national-avenue&ch=6&p=53)
- S: Nobody thinks anything about anything grandma does. You see she’s a good deal what people call a ‘privileged character.’ (book=national-avenue&ch=8&p=149)
- S: For a time the silent old face is seen framed there every day, or it may be a pale and wistful child looking out gravely upon the noisy world. (book=national-avenue&ch=11&p=1)
- S: All long thoroughfares and many of even the shortest have such windows; and the people who repeatedly pass that way will often find the portrait window becoming a part, however slight, of their own lives; but it will seldom be an enduring part, except as a fugitive, pathetic memory. (book=national-avenue&ch=11&p=1)

## Nicholas Nickleby, Charles Dickens (1839): 8 kept of 17

- K: The beauty of the earth is but a breath, and man is but a shadow. What sympathy should a holy preacher have with either? ([book=nicholas-nickleby&ch=5&p=55](/read/?book=nicholas-nickleby&ch=5&p=55))
- S: It must have its romance; and the less of real, hard, struggling work-a-day life there is in that romance, the better. (book=nicholas-nickleby&ch=17&p=4)
- S: It is a great blessing to me, in my misfortunes, to have a child, who knows neither pride nor vanity, and whose bringing-up might very well have excused a little of both at first. (book=nicholas-nickleby&ch=17&p=43)
- F: Never mind, don’t let us talk any more about it. (book=nicholas-nickleby&ch=19&p=95)
- S: There is nothing in the place, my dear—nothing, nothing. (book=nicholas-nickleby&ch=26&p=119)
- S: What is it after all? We have all our trials, and this is one of yours. (book=nicholas-nickleby&ch=27&p=142)
- K: It is a pleasant thing to reflect upon, and furnishes a complete answer to those who contend for the gradual degeneration of the human species, that every baby born into the world is a finer one than the last. ([book=nicholas-nickleby&ch=35&p=12](/read/?book=nicholas-nickleby&ch=35&p=12))
- K: Love, however, is very materially assisted by a warm and active imagination: which has a long memory, and will thrive, for a considerable time, on very slight and sparing food. ([book=nicholas-nickleby&ch=39&p=96](/read/?book=nicholas-nickleby&ch=39&p=96))
- S: Never mind that. Keep up your spirits. It’s all right. (book=nicholas-nickleby&ch=39&p=111)
- K: It is an exquisite and beautiful thing in our nature, that when the heart is touched and softened by some tranquil happiness or affectionate feeling, the memory of the dead comes over it most powerfully and irresistibly. ([book=nicholas-nickleby&ch=42&p=89](/read/?book=nicholas-nickleby&ch=42&p=89))
- K: Pride is one of the seven deadly sins; but it cannot be the pride of a mother in her children, for that is a compound of two cardinal virtues—faith and hope. ([book=nicholas-nickleby&ch=42&p=100](/read/?book=nicholas-nickleby&ch=42&p=100))
- K: There are many pleasant fictions of the law in constant operation, but there is not one so pleasant or practically humorous as that which supposes every man to be of equal value in its impartial eye, and the benefits of all laws to be equally attainable by all men, without the smallest reference to the furniture of their pockets. ([book=nicholas-nickleby&ch=45&p=75](/read/?book=nicholas-nickleby&ch=45&p=75))
- K: Time is money, and very good money too, to those who reckon interest by it. Time is money! ([book=nicholas-nickleby&ch=46&p=38](/read/?book=nicholas-nickleby&ch=46&p=38))
- S: Always hope; that’s a dear boy. Never leave off hoping; it don’t answer. (book=nicholas-nickleby&ch=51&p=20)
- K: Although, to restless and ardent minds, morning may be the fitting season for exertion and activity, it is not always at that time that hope is strongest or the spirit most sanguine and buoyant. ([book=nicholas-nickleby&ch=52&p=2](/read/?book=nicholas-nickleby&ch=52&p=2))
- S: You should never keep things as may lead to discovery. Always mind that. (book=nicholas-nickleby&ch=56&p=78)
- S: If I sleep, what rest is that which is disturbed by constant dreams of the same detested faces crowding round me—of the same detested people, in every variety of action, mingling with all I say and do, and always to my defeat? (book=nicholas-nickleby&ch=58&p=7)

## Night and Day, Virginia Woolf (1919): 3 kept of 10

- S: We’ve got no money and we never shall have any money. We shall just turn round in the mill every day of our lives until we drop and die, worn out, as most people do, when one comes to think of it. (book=night-and-day&ch=1&p=71)
- S: It’s dreadful what a tyrant one still is, in spite of all one’s efforts. One tries to lead a decent life, but one can’t. Of course, directly one thinks of it, one sees that all squares should be open to everyone. (book=night-and-day&ch=5&p=68)
- K: One doesn’t know any more, does one? One hasn’t any advice to give one’s children. One can only hope that they will have the same vision and the same power to believe, without which life would be so meaningless. ([book=night-and-day&ch=10&p=66](/read/?book=night-and-day&ch=10&p=66))
- K: The best of life is built on what we say when we’re in love. ([book=night-and-day&ch=23&p=21](/read/?book=night-and-day&ch=23&p=21))
- K: The rules which should govern the behavior of an unmarried woman are written in red ink, graved upon marble, if, by some freak of nature, it should fall out that the unmarried woman has not the same writing scored upon her heart. ([book=night-and-day&ch=23&p=60](/read/?book=night-and-day&ch=23&p=60))
- G: (not listed)
- S: Nothing would have made me say these things but your own good. I have not wished to interfere; I have not wished to give you pain. I am a useless old woman. I have no children of my own. (book=night-and-day&ch=28&p=94)
- P: The love of husband and wife is the most holy we know. (book=night-and-day&ch=28&p=101)
- F: Nothing would ever make up—not success, or happiness, or oblivion. (book=night-and-day&ch=30&p=237)
- S: Whatever the exact nature of the program that night, it fulfilled the highest purposes of dramatic art, so far, at least, as four of the audience were concerned. (book=night-and-day&ch=31&p=19)

## No Name, Wilkie Collins (1862): 8 kept of 23

- K: Nothing in this world is hidden forever. The gold which has lain for centuries unsuspected in the ground, reveals itself one day on the surface. Sand turns traitor, and betrays the footstep that has passed over it; water gives back to the telltale surface the body that has been drowned. ([book=no-name&ch=4&p=2](/read/?book=no-name&ch=4&p=2))
- K: Look where we will, the inevitable law of revelation is one of the laws of nature: the lasting preservation of a secret is a miracle which the world has never yet seen. ([book=no-name&ch=4&p=3](/read/?book=no-name&ch=4&p=3))
- S: All the friends of the family suddenly became unreliable people, for the first time in their lives. (book=no-name&ch=5&p=6)
- F: There is no reason why he should say anything else—is there? (book=no-name&ch=9&p=114)
- K: Custom that never yields, and Death that never spares, met on the wreck of human happiness—and Death gave way. ([book=no-name&ch=11&p=2](/read/?book=no-name&ch=11&p=2))
- S: All that can be done has been done. The next four-and-twenty hours, at most, will end your suspense. If Nature makes no effort in that time—I grieve to say it—you must prepare yourself for the worst. (book=no-name&ch=11&p=74)
- K: There is no hope, if we look back at the past: there may be hope, if we look on to the future. ([book=no-name&ch=13&p=98](/read/?book=no-name&ch=13&p=98))
- K: Does there exist in every human being, beneath that outward and visible character which is shaped into form by the social influences surrounding us, an inward, invisible disposition, which is part of ourselves, which education may indirectly modify, but can never hope to change? ([book=no-name&ch=14&p=48](/read/?book=no-name&ch=14&p=48))
- S: All her little experience of society had been experience among people who possessed a common sense of honor, and a common responsibility of social position. (book=no-name&ch=22&p=98)
- K: All the world over, the man who has not got the thing, obtains it, on one pretense or another, of the man who has—and, in nine cases out of ten, the pretense is a false one. ([book=no-name&ch=23&p=78](/read/?book=no-name&ch=23&p=78))
- K: All difficulties are provided for, but the one eternal difficulty of money. ([book=no-name&ch=26&p=1](/read/?book=no-name&ch=26&p=1))
- S: Nothing but the gown remained; a gaudily-flowered silk, useful enough for dramatic purposes, but too extravagant in color and pattern to bear inspection by daylight. The other parts of the dress are sufficiently quiet to pass muster; the bonnet and veil are only old-fashioned, and the cloak is of a sober gray color. (book=no-name&ch=33&p=37)
- S: All I know is, he’s going into the country the day after tomorrow. (book=no-name&ch=35&p=29)
- S: The heart labored over its work as if it had been the heart of a worn-out old man. (book=no-name&ch=38&p=18)
- S: Your way of life, however pure your conduct may be—and I will do you the justice to believe it pure—is a suspicious way of life to all respectable people. (book=no-name&ch=42&p=8)
- K: Examples may be found every day of a fool who is no coward; examples may be found occasionally of a fool who is not cunning; but it may reasonably be doubted whether there is a producible instance anywhere of a fool who is not cruel. ([book=no-name&ch=60&p=100](/read/?book=no-name&ch=60&p=100))
- F: Nothing can be clearer—nothing can be easier to do. (book=no-name&ch=61&p=106)
- S: All we have any right to do is to tell you what the doctor says. (book=no-name&ch=67&p=12)
- P: There is surely a wise submission to those weaknesses in human nature which must be respected and not reproved, in the sympathizing rapidity with which servants in places of public refreshment clear away all signs of the customer in the past, from the eyes of the customer in the present. (book=no-name&ch=82&p=1)
- S: Whatever distinctions there might once have been between us are now at an end. I am a lonely woman thrown helpless on my own resources, without rank or place in the world. I may or may not keep you as my friend. (book=no-name&ch=95&p=34)
- S: Never mind why—never mind me—think of yourself. I won’t take advantage of the confession you have made to me; I won’t influence you against your will. Do as you yourself think best. But remember one thing—my mind is made up; nothing you can say or do will change it. (book=no-name&ch=96&p=65)
- S: All I wish to say is that I am old enough by this time to know my own mind, and that my mind is made up. (book=no-name&ch=104&p=53)
- S: Whatever misgivings I may feel in my own mind, I will say nothing, and do nothing, adverse to your wishes. (book=no-name&ch=104&p=89)

## Not Without Laughter, Langston Hughes (1930): 0 kept of 5

- S: All that work for five dollars a week with what little tips those pikers give you. And white men insulting you besides, asking you to sleep with ’em. (book=not-without-laughter&ch=3&p=22)
- S: The earth rolls relentlessly, and the sun blazes forever on the earth, breeding, breeding. But why do you insist like the earth, music? Rolling and breeding, earth and sun forever, relentlessly. (book=not-without-laughter&ch=7&p=65)
- S: Stop being lazy, stop singing all the time, stop attending revivals, and learn to get the dollar—because money buys everything, even the respect of white people. (book=not-without-laughter&ch=22&p=25)
- N: Love, O love, O careless Love— / Goes to your head like wine! (book=not-without-laughter&ch=26&p=17)
- S: Clowns, jazzers, just a band of dancers—that’s why they never have anything. Never be anything but servants to the white people. (book=not-without-laughter&ch=28&p=18)

## Oberland, Dorothy M. Richardson (1927): 0 kept of 4

- P: Every day, even those that are called ordinary days, with its miracle of return from sleep, is heralded by soap, summoning its retinue of companion days. (book=oberland&ch=2&p=111)
- S: All these must count even if the players think only of the science of the game, only of excelling an opponent. Even in safe and easy games there is an element of eternity, something of the quality there must be in sports that include the thrill of the life-risk. (book=oberland&ch=3&p=49)
- S: There is no evening social centre in this hotel, no large room. That is why these sports-people like it. The day is concentrated within the daylight. The falling away after dinner is a turning towards the next day’s work. (book=oberland&ch=4&p=15)
- F: Never a void. Where even sorrow and suffering are softened by beautiful surroundings. (book=oberland&ch=5&p=19)

## Old Indian Legends, Zitkála-Šá (1901): 0 kept of 1

- P: There are night people on the plain who love the dark. (book=old-indian-legends&ch=9&p=1)

## Oliver Twist, Charles Dickens (1838): 7 kept of 13

- S: Never mind; send some bread—only a loaf of bread and a cup of water. Shall we have some bread, dear? (book=oliver-twist&ch=4&p=84)
- K: Dead men never repent; dead men never bring awkward stories to light. ([book=oliver-twist&ch=8&p=9](/read/?book=oliver-twist&ch=8&p=9))
- K: It is the custom on the stage, in all good murderous melodramas, to present the tragic and the comic scenes, in as regular alternation, as the layers of red and white in a side of streaky bacon. ([book=oliver-twist&ch=16&p=0](/read/?book=oliver-twist&ch=16&p=0))
- S: Never let me hear the boy’s name again. I rang to tell you that. Never. Never, on any pretence, mind! (book=oliver-twist&ch=16&p=105)
- S: The worst of these women is, that a very little thing serves to call up some long-forgotten feeling; and, the best of them is, that it never lasts. Ha! ha! The man against the child, for a bag of gold! (book=oliver-twist&ch=18&p=107)
- K: Men who look on nature, and their fellow-men, and cry that all is dark and gloomy, are in the right; but the sombre colours are reflections from their own jaundiced eyes and hearts. ([book=oliver-twist&ch=33&p=67](/read/?book=oliver-twist&ch=33&p=67))
- K: There is a kind of sleep that steals upon us sometimes, which, while it holds the body prisoner, does not free the mind from a sense of things about it, and enable it to ramble at its pleasure. ([book=oliver-twist&ch=33&p=76](/read/?book=oliver-twist&ch=33&p=76))
- S: It is not an idle thing to do so much, by the utterance of a few brief words, for one who loves you beyond all else. (book=oliver-twist&ch=34&p=59)
- K, cut: Dignity, and even holiness too, sometimes, are more questions of coat and waistcoat than some people imagine. ([book=oliver-twist&ch=36&p=4](/read/?book=oliver-twist&ch=36&p=4); from: Men. Mere men. Dignity, and even holiness too, sometimes, are more questions of coat and waistcoat than some people imagine.)
- S: If the sea ever gives up its dead, as books say it will, it will keep its gold and silver to itself, and that trash among it. We have nothing more to say, and may break up our pleasant party. (book=oliver-twist&ch=37&p=106)
- K, cut: The sun—the bright sun, that brings back, not light alone, but new life, and hope, and freshness to man—burst upon the crowded city in clear and radiant glory. Through costly-coloured glass and paper-mended window, through cathedral dome and rotten crevice, it shed its equal ray. ([book=oliver-twist&ch=47&p=1](/read/?book=oliver-twist&ch=47&p=1); from: The sun—the bright sun, that brings back, not light alone, but new life, and hope, and freshness to man—burst upon the crowded city in clear and radiant glory. Through costly-coloured glass and paper-mended window, through cathedral dome and rotten crevice, it shed its equal ray. It lighted up the room where the murdered woman lay.)
- S: Women and children shrieked, and men encouraged each other with noisy shouts and cheers. (book=oliver-twist&ch=47&p=57)
- K: It is a world of disappointment: often to the hopes we most cherish, and hopes that do our nature the greatest honour. ([book=oliver-twist&ch=50&p=120](/read/?book=oliver-twist&ch=50&p=120))

## Ozma of Oz, L. Frank Baum (1907): 0 kept of 4

- P: All this mad dashing and splashing of the waters of the big ocean, which the mischievous wind caused without any good reason whatever, resulted in a terrible storm, and a storm on the ocean is liable to cut many queer pranks and do a lot of damage. (book=ozma-of-oz&ch=0&p=1)
- S: It is the law here that whoever picks a dinner-pail without our permission must die immediately. (book=ozma-of-oz&ch=2&p=56)
- S: All you can do is to yell and shout, and that does not hurt an-y-one at all. (book=ozma-of-oz&ch=5&p=18)
- S: There is neither night nor day in my kingdom, because it is under the earth’s surface, where the sun does not shine. (book=ozma-of-oz&ch=12&p=27)

## Parnassus on Wheels, Christopher Morley (1917): 1 kept of 2

- S: There is no doubt in our minds that so spirited an account of the joys of sane country living should meet with popular approval, and, with the exception of a few revisions and abbreviations, we would be glad to publish the book practically as it stands. (book=parnassus-on-wheels&ch=0&p=22)
- K: There are three ingredients in the good life: learning, earning, and yearning. ([book=parnassus-on-wheels&ch=9&p=57](/read/?book=parnassus-on-wheels&ch=9&p=57))

## Partners in Crime, Agatha Christie (1929): 0 kept of 4

- S: Always suspecting burglars is around. Always asking me to have a look around the place. Middle-aged women get like that. (book=partners-in-crime&ch=10&p=98)
- D: Man can hang up hishhat every night—every night, sir. (book=partners-in-crime&ch=13&p=50)
- D: Never sheen a man wearing two hatsh before. Mushtbe effectclimate. (book=partners-in-crime&ch=13&p=50)
- S: No reward like the love of a good woman—and the love of a good woman awaits me at home—that is I hope it does, but one never knows nowadays. (book=partners-in-crime&ch=13&p=115)

## Pastors and Masters, Ivy Compton-Burnett (1925): 4 kept of 10

- S: It is a frosty day. That is why we are a little late. Frost makes good appetites; that is one good thing that it does. (book=pastors-and-masters&ch=0&p=59)
- S: Another ship in the night. One never knows if anything will come of it. And a third of what comes out of one more boy won’t overflow our coffers, will it? (book=pastors-and-masters&ch=0&p=117)
- S: The man has struggled to get work until he is hopeless, just to get work, just that, poor soul! Hopeless and distrustful of everything. (book=pastors-and-masters&ch=2&p=131)
- S: It is all a matter of the time people take. There are those hundreds of helpless children, coming up from that cellar that we have never seen. (book=pastors-and-masters&ch=3&p=70)
- S: Whatever on earth are those boys doing? Palavering about, handing cups to people they have never seen! (book=pastors-and-masters&ch=4&p=158)
- K: All opening sentences are much on a line, aren’t they? All books have got to begin. ([book=pastors-and-masters&ch=5&p=26](/read/?book=pastors-and-masters&ch=5&p=26))
- K: Think how it is with everything; how tolerance, for example, is only condensed intolerance, and how it holds more intolerance than anything else. It is just a case for intolerance to be kept in. And think how religion holds more dislike of religion than anything else! ([book=pastors-and-masters&ch=6&p=42](/read/?book=pastors-and-masters&ch=6&p=42))
- K: It has been a happy, happy time. But the end of all good things will come. We must look for it. It is that, that makes them so good. ([book=pastors-and-masters&ch=6&p=68](/read/?book=pastors-and-masters&ch=6&p=68))
- S: With seventy years of safe life behind you, when most people have the risk of having so much less! And all the life in front of you, that people of seventy always have! (book=pastors-and-masters&ch=6&p=201)
- K, cut: It sometimes happens that the end of a man’s life sums him up. There is no great wrong about being an exception. Exceptions are more worthy of interest in a way. ([book=pastors-and-masters&ch=6&p=202](/read/?book=pastors-and-masters&ch=6&p=202); from: Time to do something in. It sometimes happens that the end of a man’s life sums him up. There is no great wrong about being an exception. Exceptions are more worthy of interest in a way.)

## Payment Deferred, C. S. Forester (1926): 0 kept of 2

- S: Go home just for the night and get all the books and things you want. Of course, if father doesn’t mind, you can stay longer if you like. But you mustn’t do anything that might make him cross. (book=payment-deferred&ch=9&p=62)
- P: Death is practically instantaneous. The patient utters a loud cry and falls heavily. There may be some foam at the lips, and after death the body often retains the appearance of life, the cheeks being red and the expression unaltered. (book=payment-deferred&ch=10&p=32)

## Pellucidar, Edgar Rice Burroughs (1915): 1 kept of 5

- S: Always and steadily the needle remained rigidly fixed upon a point straight out to sea, apparently pointing toward a large island some ten or twenty miles distant. (book=pellucidar&ch=1&p=51)
- S: Never, from birth to death, are those great bellies sufficiently filled, so always are their mighty owners prowling about in search of meat. (book=pellucidar&ch=2&p=86)
- S: Never in my life have I seen a more surprised mortal than this poor cave man. (book=pellucidar&ch=10&p=0)
- K: It is always a foolish thing to contemplate suicide; for no matter how dark the future may appear today, tomorrow may hold for us that which will alter our whole life in an instant, revealing to us nothing but sunshine and happiness. ([book=pellucidar&ch=11&p=36](/read/?book=pellucidar&ch=11&p=36))
- S: There is no money, nor is any money value placed upon any commodity. (book=pellucidar&ch=15&p=74)

## Phineas Finn, Anthony Trollope (1869): 18 kept of 54

- K: There are girls so cold-looking—pretty girls, too, ladylike, discreet, and armed with all accomplishments—whom to attack seems to require the same sort of courage, and the same sort of preparation, as a journey in quest of the northwest passage. ([book=phineas-finn&ch=1&p=60](/read/?book=phineas-finn&ch=1&p=60))
- S: Nothing but that. Why, the thing is a study in itself. As for learning it in a year, that is out of the question. (book=phineas-finn&ch=4&p=73)
- G: (not listed)
- K: It is for the hermits of society to indulge in personal dislikings—for men who have never been active and never mean to be active. ([book=phineas-finn&ch=7&p=56](/read/?book=phineas-finn&ch=7&p=56))
- S: There is nothing like it in any other country—nothing as yet. Nowhere else is there the same good-humoured, affectionate, prizefighting ferocity in politics. (book=phineas-finn&ch=8&p=7)
- K: It is best always to have the truth among friends. Of course you will hear it some day. ([book=phineas-finn&ch=8&p=42](/read/?book=phineas-finn&ch=8&p=42))
- S: There is nothing settled—or any beginning of anything that ever can be settled. (book=phineas-finn&ch=9&p=25)
- S: There are no favourites, and I will not say that any man may have a chance. (book=phineas-finn&ch=9&p=55)
- P: Women are not actuated in the same way, and are accustomed to look deeper into men at the first sight than other men will trouble themselves to do. (book=phineas-finn&ch=10&p=0)
- K: There are but few horses which you cannot put into harness, and those of the highest spirit will generally do your work the best. ([book=phineas-finn&ch=13&p=85](/read/?book=phineas-finn&ch=13&p=85))
- K: A man who can vote hard, as I call it; and who will speak a few words now and then as they’re wanted, without any ambition that way, may always have his price. ([book=phineas-finn&ch=13&p=87](/read/?book=phineas-finn&ch=13&p=87))
- K: A man who can kill more salmon than anybody else, can rarely do anything else. ([book=phineas-finn&ch=14&p=37](/read/?book=phineas-finn&ch=14&p=37))
- S: Nothing is hateful to me. I have never spoken of hate. I shall always feel the strongest regard for my old friend and playfellow. (book=phineas-finn&ch=18&p=113)
- S: Whatever be the man’s character;—whatever be the circumstances? Must she do so, whatever friends may say to the contrary? Is there to be no prudence in marriage? (book=phineas-finn&ch=18&p=126)
- K: There is certainly too much prudence if a woman marries prudently, but without love. ([book=phineas-finn&ch=18&p=128](/read/?book=phineas-finn&ch=18&p=128))
- K, cut: The value of love is that it overlooks faults, and forgives even crimes. ([book=phineas-finn&ch=19&p=73](/read/?book=phineas-finn&ch=19&p=73); from: I know that justice would condemn me. But love and friendship know nothing of justice. The value of love is that it overlooks faults, and forgives even crimes.)
- K: All the virtues in the calendar, though they exist on each side, will not make a man and woman happy together, unless there be sympathy. ([book=phineas-finn&ch=22&p=20](/read/?book=phineas-finn&ch=22&p=20))
- K: Heart should never have anything to do with politics; should it? ([book=phineas-finn&ch=22&p=29](/read/?book=phineas-finn&ch=22&p=29))
- S: There is a point beyond which a man shouldn’t go. There are many reasons why it would be a good marriage. (book=phineas-finn&ch=23&p=38)
- P: No man can tell aught but they who will tell nothing. (book=phineas-finn&ch=28&p=3)
- S: Nothing serious. One can’t always help having a headache, you know. (book=phineas-finn&ch=31&p=107)
- S: It is the prospect of a quiet decent life, to which would be attached the performance of certain homely duties. Dr. Macnuthrie is a learned man, but I doubt whether he can do anything for such a malady. (book=phineas-finn&ch=31&p=128)
- S: In such a case a man is bound to do all that a woman asks him, and no man has a truer spirit of chivalry than yourself. That is all. (book=phineas-finn&ch=35&p=44)
- S: Nothing is to be done. Everything has been done. I may as well tell you all. (book=phineas-finn&ch=38&p=81)
- S: What is such a man to do, but to marry money? He’s a deuced good-looking fellow, too, and will be sure to do it. (book=phineas-finn&ch=41&p=22)
- S: It is always well to be careful;—is it not, mamma? (book=phineas-finn&ch=41&p=29)
- P: It is the duty of a guardian, no doubt, to look after the ward; but if this cannot be done, the ward’s money should at least be held with as close a fist as possible. (book=phineas-finn&ch=41&p=33)
- S: Nothing for a long time has given me greater pleasure than hearing of your appointment. It is equally honourable to yourself and to Mr. Mildmay. It is a great step to have gained so early. (book=phineas-finn&ch=43&p=84)
- S: All that you have said about this man’s want of money and of family is nothing. (book=phineas-finn&ch=44&p=68)
- F: No—you are always in good time. But there is a limit beyond which good time ends, and being shamefully late at once begins. (book=phineas-finn&ch=52&p=49)
- S: A man who has never done anything, with all his advantages in the world—and never will. (book=phineas-finn&ch=52&p=108)
- K: Women sympathise most effectually with men, as men do with women. But it is, perhaps, a little odd that a man when he wants consolation because his heart has been broken, always likes to receive it from a pretty woman. ([book=phineas-finn&ch=53&p=9](/read/?book=phineas-finn&ch=53&p=9))
- K: We are very apt to think that we men and women understand one another; but most probably you know nothing even of the modes of thought of the man who lives next door to you. ([book=phineas-finn&ch=57&p=3](/read/?book=phineas-finn&ch=57&p=3))
- K: There is nothing in the world so difficult as that task of making up one’s mind. ([book=phineas-finn&ch=59&p=42](/read/?book=phineas-finn&ch=59&p=42))
- S: Never think, Duke. I am convinced that it does no good. It simply means doubting, and doubt always leads to error. The safest way in the world is to do nothing. (book=phineas-finn&ch=59&p=54)
- K: What man likes to be denied anything by a woman at any age? A woman who denies anything is called cruel at once—even though it be her very soul. ([book=phineas-finn&ch=59&p=68](/read/?book=phineas-finn&ch=59&p=68))
- S: Whatever you do I hope will tend to make you happy. (book=phineas-finn&ch=60&p=8)
- S: There is none. I have nothing on my conscience which I could not tell you—or to another man; nothing that I need fear to tell to all the world. (book=phineas-finn&ch=61&p=26)
- K: A woman who is alone in the world is ever regarded with suspicion. ([book=phineas-finn&ch=61&p=33](/read/?book=phineas-finn&ch=61&p=33))
- S: There are more women than one in the world, you know, and you must not consider yourself to be out of the wood because you have escaped from a single danger. (book=phineas-finn&ch=61&p=52)
- S: It is not so easy as it seems. The very necessity of sitting still in the boat is in itself irksome—very irksome. And then there comes some crisis in which a man cannot sit still. (book=phineas-finn&ch=62&p=30)
- S: A man who is ready to vote black white because somebody tells him, is dishonest. Never mind, old fellow. (book=phineas-finn&ch=62&p=38)
- P: Frail human nature must be supported—and human nature, having gone so far in pursuit of the beautiful, is entitled to what best support the unaccustomed circumstances will allow. (book=phineas-finn&ch=62&p=71)
- K: For, though of all parties a garden party is the nicest, everybody is always anxious to get out of the garden as quick as may be. ([book=phineas-finn&ch=62&p=75](/read/?book=phineas-finn&ch=62&p=75))
- N: Faint heart never won fair lady. But your heart is never faint. (book=phineas-finn&ch=63&p=49)
- S: All that your friends here want to see now is, that you should marry some nice English girl, with a little money, if possible. Rumours have reached us, you know. (book=phineas-finn&ch=64&p=53)
- S: Every man should marry as soon as he can, and especially a man in your position. (book=phineas-finn&ch=64&p=57)
- S: Of course we are friends. We have always been friends. (book=phineas-finn&ch=65&p=39)
- K: Love is involuntary. It does not often run in a yoke with prudence. ([book=phineas-finn&ch=65&p=56](/read/?book=phineas-finn&ch=65&p=56))
- S: It is because you are a woman, and young, and beautiful, that no man may take wealth from your hands. (book=phineas-finn&ch=71&p=76)
- S: A man so thin-skinned as you are must choose for himself a wife with a softer tongue than mine. (book=phineas-finn&ch=72&p=39)
- K: Love on one side only is a poor affair at best. ([book=phineas-finn&ch=72&p=44](/read/?book=phineas-finn&ch=72&p=44))
- S: It is better to bear anything than to try and make out life with that. Some of you women never want to love anyone. (book=phineas-finn&ch=72&p=46)
- P: A man desires to win a virgin heart, and is happy to know—or at least to believe—that he has won it. (book=phineas-finn&ch=75&p=22)

## Phineas Redux, Anthony Trollope (1874): 24 kept of 63

- K: Distance in time and place, but especially in time, will diminish friendship. It is a rule of nature that it should be so, and thus the friendships which a man most fosters are those which he can best enjoy. ([book=phineas-redux&ch=1&p=82](/read/?book=phineas-redux&ch=1&p=82))
- S: Because a man has plenty of horses, and nothing else to do, and rides twelve stone, and doesn’t care how he’s sworn at, he’s always to be over the scent, and spoil everyone’s sport. (book=phineas-redux&ch=2&p=13)
- P: Men are so seldom really good. They are so little sympathetic. What man thinks of changing himself so as to suit his wife? (book=phineas-redux&ch=2&p=55)
- K: It is the necessary nature of a political party in this country to avoid, as long as it can be avoided, the consideration of any question which involves a great change. ([book=phineas-redux&ch=3&p=23](/read/?book=phineas-redux&ch=3&p=23))
- K: Men like hunting better than anything else, and yet I never find any man contented. ([book=phineas-redux&ch=6&p=15](/read/?book=phineas-redux&ch=6&p=15))
- S: Nothing will ever do any good. As for offending him, you might as well swear at a tree, and think to offend it. (book=phineas-redux&ch=6&p=51)
- K, cut: There is nothing so prejudicial to a cause as temper. ([book=phineas-redux&ch=8&p=1](/read/?book=phineas-redux&ch=8&p=1); from: There is nothing so prejudicial to a cause as temper. This man is declared to be unfit for any position of note, because he always shows temper.)
- S: Nothing can put you right but the fear of God; and when a woman is too proud to ask for that, evils like these are sure to come. (book=phineas-redux&ch=9&p=50)
- K: Let sorrow be ever so deep, and love ever so true, a man will be cold who travels by winter, and hungry who has travelled by night. ([book=phineas-redux&ch=10&p=20](/read/?book=phineas-redux&ch=10&p=20))
- P: A woman can be true as steel and cunning at the same time. (book=phineas-redux&ch=10&p=57)
- S: A woman should marry only for love. You will do it yet, and will not fail. (book=phineas-redux&ch=11&p=74)
- S: All that kind of thing is clean done for—with one or two exceptions. We got much better men while it lasted than we do now. (book=phineas-redux&ch=12&p=54)
- S: All the men say so, but I never can see it. (book=phineas-redux&ch=14&p=49)
- S: Don’t you be a fool, and make us all uncomfortable. Everybody rides here;—every man, woman, and child about the place. (book=phineas-redux&ch=15&p=8)
- K: Why is it that when men and women congregate, though the men may beat the women in numbers by ten to one, and though they certainly speak the louder, the concrete sound that meets the ears of any outside listener is always a sound of women’s voices? ([book=phineas-redux&ch=15&p=47](/read/?book=phineas-redux&ch=15&p=47))
- S: It is not a question of wealth or poverty, but of an utterly lack-a-daisical indifference to everything in the world. (book=phineas-redux&ch=17&p=29)
- S: It is a little sudden, but what is a man to do? (book=phineas-redux&ch=18&p=54)
- S: I have a conscience in the matter, a conscience that is very far from being at ease. I have done wrong, and have shipwrecked every hope in this world. (book=phineas-redux&ch=19&p=8)
- G: (not listed)
- S: There is nothing little or dirty about us. We go in for morals and purity of life, and we mean to do our duty by the public without fear or favour. (book=phineas-redux&ch=21&p=57)
- S: Never mind what I call myself. That has nothing to do with what we’re about now. (book=phineas-redux&ch=21&p=57)
- S: Never mind about dressing. Do you go up and tell Georgiana all about it;—and have dinner put off half-an-hour. (book=phineas-redux&ch=22&p=64)
- K: Men will love to the last, but they love what is fresh and new. ([book=phineas-redux&ch=24&p=77](/read/?book=phineas-redux&ch=24&p=77))
- P: It is the circulation, the profitable circulation—of forty, fifty, sixty, or a hundred thousand copies through all the arteries and veins of the public body which is beneficent. And how can such circulation be effected unless the taste of the public be consulted? (book=phineas-redux&ch=26&p=26)
- S: There are disparities of course which may make the privilege questionable—disparities of age, rank, and means. (book=phineas-redux&ch=28&p=76)
- K: A man may make himself a fool by putting himself in the way of certain refusal; but I take it the broad rule is that a man may fall in love with any lady who habitually sits in his company. ([book=phineas-redux&ch=28&p=78](/read/?book=phineas-redux&ch=28&p=78))
- K: The grace and beauty of life will be clean gone when we all become useful men. ([book=phineas-redux&ch=29&p=43](/read/?book=phineas-redux&ch=29&p=43))
- S: What is wanted, is that keepers should know that there are to be foxes. When keepers know that foxes are really expected, there always are foxes. The men latterly have known just the contrary. It is all a question of shooting. (book=phineas-redux&ch=30&p=27)
- K: Men and not measures are, no doubt, the very life of politics. But then it is not the fashion to say so in public places. ([book=phineas-redux&ch=30&p=36](/read/?book=phineas-redux&ch=30&p=36))
- S: There are so many things that one must do that one doesn’t do. He never perceives that everything gets changed every five years. (book=phineas-redux&ch=30&p=55)
- K: A man who is supposed to have caused a disturbance between two married people, in a certain rank of life, does generally receive a certain meed of admiration. ([book=phineas-redux&ch=31&p=6](/read/?book=phineas-redux&ch=31&p=6))
- S: No one has received more kindness from friends than I have, and few perhaps more favours from fortune. (book=phineas-redux&ch=31&p=78)
- S: The great debate was commenced with all the solemnities which are customary on such occasions, and which make men think for the day that no moment of greater excitement has ever blessed or cursed the country. (book=phineas-redux&ch=32&p=0)
- S: We do believe—the majority among us does so—that if we live and die in sin we shall after some fashion come to great punishment, and we believe also that by having pastors among us who shall be men of God, we may best aid ourselves and our children in avoiding this bitter end. (book=phineas-redux&ch=32&p=6)
- S: Of all good fellows he is the best good fellow. He is genial, hospitable, well-educated, and always has either a pretty wife or pretty daughters. (book=phineas-redux&ch=32&p=12)
- K, cut: The apostle of Christianity and the infidel can meet without a chance of a quarrel; but it is never safe to bring together two men who differ about a saint or a surplice. ([book=phineas-redux&ch=32&p=34](/read/?book=phineas-redux&ch=32&p=34); from: It is the same in religion. The apostle of Christianity and the infidel can meet without a chance of a quarrel; but it is never safe to bring together two men who differ about a saint or a surplice.)
- F: There is not a spark of truth in all that. (book=phineas-redux&ch=36&p=112)
- S: A man’s love is so easily transferred;—as easily as a woman’s hand;—is it not, Phineas? Say the word, for it is what you are thinking. (book=phineas-redux&ch=37&p=87)
- K: Can a man and woman feel no friendship without being in love with each other? ([book=phineas-redux&ch=39&p=79](/read/?book=phineas-redux&ch=39&p=79))
- P: Men with such incomes always do owe a little money. (book=phineas-redux&ch=41&p=2)
- S: Every kind of accusation might then be lavished without restraint, and every evil practice imputed. (book=phineas-redux&ch=43&p=4)
- K: Anyone prominent in affairs can always see when a man may steal a horse and when a man may not look over a hedge. ([book=phineas-redux&ch=43&p=17](/read/?book=phineas-redux&ch=43&p=17))
- K, cut: The heart will follow the thoughts, and they may be controlled. ([book=phineas-redux&ch=50&p=88](/read/?book=phineas-redux&ch=50&p=88); from: The heart will follow the thoughts, and they may be controlled. I am not passionate, perhaps, as you are, and I think I can control my heart. But my fortune has been kind to me, and I have never been tempted.)
- S: May God make me thankful. I have every good thing on earth that God can give. (book=phineas-redux&ch=50&p=90)
- S: All history, all romance, all poetry and all prose, taught him that perseverance in love was generally crowned with success—that true love rarely was crowned with success except by perseverance. (book=phineas-redux&ch=52&p=24)
- K: It’s very odd that these coincidences always are happening to some men and never do happen to others. ([book=phineas-redux&ch=52&p=40](/read/?book=phineas-redux&ch=52&p=40))
- K: What can purple do for us, and fine linen, and rich jewels, without love and a contented heart? ([book=phineas-redux&ch=58&p=26](/read/?book=phineas-redux&ch=58&p=26))
- S: Women do not get frantic about men in these days. They have been very old friends, and have known each other for many years. (book=phineas-redux&ch=65&p=37)
- S: Nothing has happened to alter your outward position as a man. No doubt many will flock round you to congratulate you, and your first half-hour will be disagreeable; but then the thing will have been done. (book=phineas-redux&ch=67&p=12)
- K: A man should be made of better stuff;—but one is only what one is. ([book=phineas-redux&ch=67&p=14](/read/?book=phineas-redux&ch=67&p=14))
- P: Women’s virtues, all feminine attributes, may be marred by affectation, but the virtues and the vice may coexist. An affected man, too, may be honest, may be generous, may be pious;—but surely he cannot be manly. (book=phineas-redux&ch=67&p=36)
- K: A man cannot become faithful to his friends, unsuspicious before the world, gentle with women, loving with children, considerate to his inferiors, kindly with servants, tenderhearted with all—and at the same time be frank, of open speech, with springing eager energies—simply because he desires it. ([book=phineas-redux&ch=67&p=38](/read/?book=phineas-redux&ch=67&p=38))
- S: It is not possible that I should remain all alone in that great house. The people all around would hate and despise me. (book=phineas-redux&ch=67&p=73)
- S: A great deal poorer people than you are married every day. Of course people can’t be equally rich. (book=phineas-redux&ch=68&p=17)
- K: It is a very sad thing for any human being to have to say to himself—with an earnest belief in his own assertion—that all the joy of this world is over for him; and is the sadder because such conviction is apt to exclude the hope of other joy. ([book=phineas-redux&ch=69&p=14](/read/?book=phineas-redux&ch=69&p=14))
- S: It is the natural assumption when the police and magistrates and lawyers, who have been at work upon the matter carefully, have come to that conclusion, and nothing but private knowledge or personal affection will stand against such evidence. (book=phineas-redux&ch=70&p=1)
- K: One always buys bad horses there for a lot of money, and sells good ones for nothing. Where the difference goes to I never could make out. ([book=phineas-redux&ch=75&p=92](/read/?book=phineas-redux&ch=75&p=92))
- P: A man may have always desired that which is worthless. (book=phineas-redux&ch=76&p=25)
- S: A man is not fit for office who is prone to do so. (book=phineas-redux&ch=76&p=27)
- K: Men act together in office constantly, and with constancy, who are known to hate each other. ([book=phineas-redux&ch=76&p=47](/read/?book=phineas-redux&ch=76&p=47))
- S: The world would say that such a duty in life is fit for a widowed childless daughter; but to you I cannot pretend to say that my bereavements or misfortunes reconcile me to such a fate. I cannot cease to remember my age, my ambition, and I will say, my love. (book=phineas-redux&ch=76&p=51)
- K: There are men who are destined always to occupy second-rate places, and who seem also to know their fate. ([book=phineas-redux&ch=77&p=41](/read/?book=phineas-redux&ch=77&p=41))
- K: A man who takes to parliamentary office for a living may live by it, but he will have but a dog’s life of it. ([book=phineas-redux&ch=78&p=22](/read/?book=phineas-redux&ch=78&p=22))

## Phoebe, Junior, Margaret Oliphant (1876): 5 kept of 23

- K: Never to be at a loss for what you have to say is a prodigious advantage to all men in all positions, but doubly so to a popular minister. ([book=phoebe-junior&ch=0&p=15](/read/?book=phoebe-junior&ch=0&p=15))
- S: There is no sort of hurry. We may be thrown together in afterlife, and of course no one can tell what may happen, but in the meantime there is nothing of the sort in my mind—nor in anyone else’s. (book=phoebe-junior&ch=4&p=25)
- S: Never mind, you will not be like us. You will marry, most likely, a clergyman, in a pretty parsonage in the country. (book=phoebe-junior&ch=7&p=35)
- S: The flowers are used for the seed, and everything in the world is intended to keep the world going. Yes, even I, that is the good of me. I shall never be a mother, but what does that matter? (book=phoebe-junior&ch=7&p=47)
- K: Nobody is of any consequence who does not do something. ([book=phoebe-junior&ch=7&p=49](/read/?book=phoebe-junior&ch=7&p=49))
- S: To be without a housemaid is dreadful. The moment you think of that, you see how important the people who work are; everything comes to a standstill without Mary, whereas there are ladies whose absence would make no difference. (book=phoebe-junior&ch=7&p=51)
- S: A woman who understands children is always a valuable friend for a man in my position—and also, Ursula, for a girl in yours. (book=phoebe-junior&ch=9&p=46)
- S: What a good thing the new fashion of five o’clock tea is for people who have connections in an inferior path of life who make tea a meal, and don’t dine, or dine in the middle of the day! (book=phoebe-junior&ch=11&p=55)
- S: You don’t know the plague of relations, and how people have got to humble themselves to keep money in the family, or keep up appearances, especially people that have risen in the world. (book=phoebe-junior&ch=13&p=13)
- S: Never mind; a walk is better than nothing. Walk fast, and let us try how far we can go before tea. (book=phoebe-junior&ch=13&p=22)
- S: It is hard to have that woman next door; one can’t go anywhere or do anything! (book=phoebe-junior&ch=13&p=22)
- S: It is not honest work—it is no work. It is a waste of money that might be better employed; it is a sinecure. (book=phoebe-junior&ch=14&p=31)
- S: Nobody else as Phoebe could have married would have got up in the world like that; you may make a deal more money in trade, but it ain’t so genteel, there’s always that to be said. (book=phoebe-junior&ch=16&p=6)
- S: I might die, that is what you mean; very true, though not quite so kind as I might have expected from an old friend—a very old friend. (book=phoebe-junior&ch=17&p=31)
- K: It is a dreadful thing for a girl never to have had any education. ([book=phoebe-junior&ch=18&p=18](/read/?book=phoebe-junior&ch=18&p=18))
- S: Nobody within hearing? I have not brought you the money, but a piece of paper that is as good as the money. (book=phoebe-junior&ch=22&p=23)
- K: The worst of going abroad is that you’ve always got to look at things of that sort. To have to do it at home would be beyond a joke. ([book=phoebe-junior&ch=25&p=47](/read/?book=phoebe-junior&ch=25&p=47))
- K: A home for the old and poor is surely as fine a kind of benevolence as one could think of—if benevolence is to be tolerated at all. ([book=phoebe-junior&ch=26&p=8](/read/?book=phoebe-junior&ch=26&p=8))
- S: Whatever is against him is against us all; we have never had any separate interests. (book=phoebe-junior&ch=32&p=46)
- P: Gratified vanity is not a pretty title to give to any feeling, and yet that mixture of gratification and gratitude, and penetrating pleasure in the fact of being elevated from an often-scolded and imperfect child to an admired and worshipped woman is, perhaps, of all the sensations that feminine youth is conscious of, the most poignant in its sweetness. (book=phoebe-junior&ch=35&p=6)
- S: Grandpapa, you have always been so kind, always so good to everybody. (book=phoebe-junior&ch=39&p=72)
- S: Nobody must hear; and remember, you are never, never to talk of this to anyone else; but tell me plainly, that there may be no mistake. (book=phoebe-junior&ch=40&p=49)
- S: A poor clod of a fellow that can’t work, and will be hanging upon you every day, keeping you from working—that you will never be able to make anything of. (book=phoebe-junior&ch=43&p=53)

## Piccadilly Jim, P. G. Wodehouse (1917): 5 kept of 14

- K: It is a peculiarity of the human mind that, with whatever apprehension it may be regarding the distant future, it must return after a while to face the minor troubles of the future that is immediate. ([book=piccadilly-jim&ch=2&p=0](/read/?book=piccadilly-jim&ch=2&p=0))
- S: Never go about with newspaper men. It all comes back to me. (book=piccadilly-jim&ch=4&p=21)
- S: A man may lie hid there with some success as a rule. (book=piccadilly-jim&ch=4&p=57)
- S: Nobody but a fool like me would go about beating people up. But don’t worry, dad. It’s going to be all right. (book=piccadilly-jim&ch=4&p=106)
- K: Every book you read and every song that you see in the shopwindows is all about Love. ([book=piccadilly-jim&ch=6&p=55](/read/?book=piccadilly-jim&ch=6&p=55))
- K: The whole world has united in making itself imagine that there is something called love which is the most wonderful happening in life. ([book=piccadilly-jim&ch=6&p=67](/read/?book=piccadilly-jim&ch=6&p=67))
- K: The right way of looking at marriage is to realise, first of all, that there are no thrills, no romances, and then to pick out someone who is nice and kind and amusing and full of life and willing to do things to make you happy. ([book=piccadilly-jim&ch=6&p=72](/read/?book=piccadilly-jim&ch=6&p=72))
- S: It is a wonderful country for a man who wants to succeed. (book=piccadilly-jim&ch=6&p=95)
- K: Nothing is so capable of diversity as the emotion we feel on seeing our name unexpectedly in print. We may soar to the heights or we may sink to the depths. ([book=piccadilly-jim&ch=7&p=15](/read/?book=piccadilly-jim&ch=7&p=15))
- P: Every country has its men whose only duty it is to handle this sort of work. (book=piccadilly-jim&ch=8&p=73)
- F: All the difference in the world, all the difference between the sordid and the poetical. (book=piccadilly-jim&ch=11&p=86)
- S: All we can tell is that there is some plot going on. (book=piccadilly-jim&ch=16&p=116)
- D: All rich people ’ve trouble. Noth’ t’do with their time ’cept get ’nto trouble. (book=piccadilly-jim&ch=16&p=153)
- D: Men’ll do anything. If y’ put all the men in th’ world in th’ cooler, wouldn’t be ’ny more crime. (book=piccadilly-jim&ch=16&p=180)

## The Pickwick Papers, Charles Dickens (1836): 6 kept of 15

- K: Man is but mortal; and there is a point beyond which human courage cannot extend. ([book=pickwick-papers&ch=3&p=33](/read/?book=pickwick-papers&ch=3&p=33))
- S: Love—best love—kindest regards—unalterable affection. Can I say anything for you? (book=pickwick-papers&ch=7&p=167)
- K: All men whom mighty genius has raised to a proud eminence in the world, have usually some little weakness which appears the more conspicuous from the contrast it presents to their general character. ([book=pickwick-papers&ch=12&p=75](/read/?book=pickwick-papers&ch=12&p=75))
- S: There are twenty washed men at the street door for you to shake hands with; and six children in arms that you’re to pat on the head, and inquire the age of; be particular about the children, my dear sir—it has always a great effect, that sort of thing. (book=pickwick-papers&ch=12&p=144)
- K: There is no month in the whole year in which nature wears a more beautiful appearance than in the month of August. Spring has many beauties, and May is a fresh and blooming month, but the charms of this time of year are enhanced by their contrast with the winter season. August has no such advantage. ([book=pickwick-papers&ch=15&p=1](/read/?book=pickwick-papers&ch=15&p=1))
- S: No man as is a man, ma’am, could refuse to do it. (book=pickwick-papers&ch=17&p=64)
- S: What is it, Sir? There’s nothing to be ashamed of; it’s a matter of mutual accommodation, nothing more. Husband on one side, wife on the other. (book=pickwick-papers&ch=23&p=10)
- K: Death, self-interest, and fortune’s changes, are every day breaking up many a happy group, and scattering them far and wide; and the boys and girls never come back again. ([book=pickwick-papers&ch=29&p=136](/read/?book=pickwick-papers&ch=29&p=136))
- S: There is the middle-aged copying clerk, with a large family, who is always shabby, and often drunk. (book=pickwick-papers&ch=30&p=3)
- S: There are always a good many houses to let in the street: it is a by-street too, and its dullness is soothing. (book=pickwick-papers&ch=31&p=1)
- S: The chief features in the still life of the street are green shutters, lodging-bills, brass doorplates, and bell-handles; the principal specimens of animated nature, the potboy, the muffin youth, and the baked-potato man. The population is migratory, usually disappearing on the verge of quarter-day, and generally by night. (book=pickwick-papers&ch=31&p=4)
- N: It is a very ill wind that blows nobody any good. (book=pickwick-papers&ch=31&p=87)
- S: Nothing soon—lie in bed—starve—die—inquest—little bone-house—poor prisoner—common necessaries—hush it up—gentlemen of the jury—warden’s tradesmen—keep it snug—natural death—coroner’s order—workhouse funeral—serve him right—all over—drop the curtain. (book=pickwick-papers&ch=41&p=139)
- K: There are dark shadows on the earth, but its lights are stronger in the contrast. Some men, like bats or owls, have better eyes for the darkness than for the light. ([book=pickwick-papers&ch=56&p=34](/read/?book=pickwick-papers&ch=56&p=34))
- K: It is the fate of most men who mingle with the world, and attain even the prime of life, to make many real friends, and lose them in the course of nature. ([book=pickwick-papers&ch=56&p=36](/read/?book=pickwick-papers&ch=56&p=36))

## Pimpernel and Rosemary, Baroness Orczy (1925): 0 kept of 6

- S: Jasper, she reflected, would never make a dancer, but he would make a kind, considerate, always thoughtful husband. The kindest husband any woman could wish for. (book=pimpernel-and-rosemary&ch=5&p=5)
- S: Whatever put that quaint notion into your head? The heat must have been too much for you this afternoon. You never will wear a cap. (book=pimpernel-and-rosemary&ch=5&p=44)
- S: It is a feeling that eyes—eyes—are always watching me and Philip—cruel eyes—eyes that wish us evil—that will us to do something foolish, unconsidered, something that will get us again into trouble, and for good this time. (book=pimpernel-and-rosemary&ch=17&p=18)
- S: We can’t expect to be always, always together, every day for the rest of our natural lives. (book=pimpernel-and-rosemary&ch=29&p=14)
- S: Which is very flattering, sir. But isn’t it natural that a man should covet a beautiful property and seize the cheapest means to become possessed of it? That sort of thing has been largely done by the conquering nations since the war. (book=pimpernel-and-rosemary&ch=36&p=3)
- S: There is nothing to be done—really, darling, nothing. And, after all, it may only mean a delay of eight to ten hours. (book=pimpernel-and-rosemary&ch=40&p=38)

## The Adventures of Pinocchio, Carlo Collodi (1883): 0 kept of 2

- L: There are lies that have short legs, and lies that have long noses. Your lie, as it happens, is one of those that have a long nose. (book=pinocchio&ch=16&p=74)
- L: Woe to those who lead slothful lives. Sloth is a dreadful illness and must be cured at once, in childhood. If not, when we are old it can never be cured. (book=pinocchio&ch=24&p=46)

## Poems on Various Subjects, Religious and Moral, Phillis Wheatley (1773): 2 kept of 5

- S: Enough thou never yet wast known to say, / Though millions die, the vassals of thy sway: / Nor youth, nor science, not the ties of love, / Nor ought on earth thy flinty heart can move. (book=poems-on-various-subjects-religious-and-moral&ch=9&p=0)
- S: This mental voice shall man regardless hear, / And never, never raise the filial pray’r? / To-day, O hearken, nor your folly mourn / For time mispent, that never will return. (book=poems-on-various-subjects-religious-and-moral&ch=11&p=9)
- K: All-wise Almighty Providence we trace / In trees, and plants, and all the flow’ry race; / As clear as in the nobler frame of man, / All lovely copies of the Maker’s plan. ([book=poems-on-various-subjects-religious-and-moral&ch=11&p=10](/read/?book=poems-on-various-subjects-religious-and-moral&ch=11&p=10))
- K: How merciful our God who thus imparts / O’erflowing tides of joy to human hearts, / When wants and woes might be our righteous lot, / Our God forgetting, by our God forgot! ([book=poems-on-various-subjects-religious-and-moral&ch=11&p=13](/read/?book=poems-on-various-subjects-religious-and-moral&ch=11&p=13))
- S: Lost in our woe for thee, blest shade, we mourn / In vain; to earth thou never must return. / Thy sisters too, fair mourner, feel the dart / Of Death, and with fresh torture rend thine heart. (book=poems-on-various-subjects-religious-and-moral&ch=12&p=1)

## Poetry, Voltairine de Cleyre (1914): 10 kept of 15

- K: For out of sorrow joy comes uppermost; / Where breaks the thunder soon the sky smiles blue; / A better love replaces what is lost, / And phantom sunlight pales before the true! ([book=poetry-cleyre&ch=0&p=5](/read/?book=poetry-cleyre&ch=0&p=5))
- K: The soul that knows no God can know no peace. / Thus speaketh light, the herald of our God! ([book=poetry-cleyre&ch=2&p=2](/read/?book=poetry-cleyre&ch=2&p=2))
- S: Like promised morning after night of age / Thy dawning youth breaks in the distant east! / Thy cloudy robes like silken curtains creased / And swung in folds are floating fair and free! / The shadows of the cycles turn and flee; / The budding stars, bright minds that gemmed the night, / Are bursting into broad, bright-petaled light! (book=poetry-cleyre&ch=3&p=0)
- K: The sea of life is dimpled o’er with smiles, / The sun of love the cloud of woe beguiles, / And turns its heavy brow to forehead fair, / Framed in the glory of its sun-gilt hair. ([book=poetry-cleyre&ch=3&p=8](/read/?book=poetry-cleyre&ch=3&p=8))
- K: Be filled with love, for love is Nature’s God; / The God which trembles in the tender sod, / The God which tints the sunset, lights the dew, / Sprinkles with stars the firmament’s broad blue, / And draws all hearts together in a free / Wide sweep of love, broad as the ether-sea. ([book=poetry-cleyre&ch=3&p=13](/read/?book=poetry-cleyre&ch=3&p=13))
- K: Go down into the felon’s gloomy cell; / Send there the ray of love: as tree-buds swell / When spring’s warm breath bids the cold winter cease, / So will his heart swell with the hope of peace. ([book=poetry-cleyre&ch=3&p=13](/read/?book=poetry-cleyre&ch=3&p=13))
- K: No love is wasted, no heart beats vainly, / There’s a vast perfection beyond the grave; / Up the bays of heaven the stars shine plainly, / The stars lying dim on the brow of the wave. ([book=poetry-cleyre&ch=6&p=1](/read/?book=poetry-cleyre&ch=6&p=1))
- S: Death hides / Thy faithless sight! / The flowing tides / Of thy heart are still; / Yet are wrecks thy brides, / For it is my will / That that which on earth made thy heaven, my own, / May strew around / Thy eternal throne! (book=poetry-cleyre&ch=10&p=6)
- K: We know that the heavens are empty, / That friendship and love are names; / That truth is an ashen cinder, / The end of life’s burnt-out flames. ([book=poetry-cleyre&ch=16&p=1](/read/?book=poetry-cleyre&ch=16&p=1))
- K: God is a lie, and Faith is a lie, / And a tenfold lie is Love; / Life is a problem without a why, / And never a thing to prove. ([book=poetry-cleyre&ch=16&p=6](/read/?book=poetry-cleyre&ch=16&p=6))
- K: Help for earth is not in heaven, / Nor the hope of man in God, / Nor the truth that shall deliver / To be bought with another’s blood. ([book=poetry-cleyre&ch=17&p=15](/read/?book=poetry-cleyre&ch=17&p=15))
- S: The dust of a hundred years / Is on thy breast, / And thy day and thy night of tears / Are centurine rest. / Thou to whom joy was dumb, / Life a broken rhyme, / Lo, thy smiling time is come, / And our weeping time. (book=poetry-cleyre&ch=20&p=0)
- S: What is that wondrous peace / Vouchsafed to the child of dust, / For whom all doubt shall cease / In the light of thy perfect trust? (book=poetry-cleyre&ch=21&p=3)
- K: Why then live on since our lives are fruitless, / Since peace is certain and death is rest; / Since our masters tell us the strife is bootless, / And Nature scorns her unwelcome guest? ([book=poetry-cleyre&ch=23&p=4](/read/?book=poetry-cleyre&ch=23&p=4))
- S: May we not linger till the day is broad? / Nay, none are stirring in this stinging dawn— / None but poor wretches that make no moan to God: / What use are these, O thou with dagger drawn? (book=poetry-cleyre&ch=30&p=3)

## Poetry, Georgia Douglas Johnson (1905): 0 kept of 15

- Q: The heart of a woman goes forth with the dawn, / As a lone bird, soft winging, so restlessly on, / Afar o’er life’s turrets and vales does it roam / In the wake of those echoes the heart calls home. (book=poetry-georgia-douglas-johnson&ch=4&p=0)
- Q: The heart of a woman falls back with the night, / And enters some alien cage in its plight, / And tries to forget it has dreamed of the stars / While it breaks, breaks, breaks on the sheltering bars. (book=poetry-georgia-douglas-johnson&ch=4&p=1)
- Q: There are highways in the soul, / Heights like pyramids that rise / Far beyond earth-veilèd eyes, / Sweeping through the barless skies / O’er the line where daylight dies— / There are highways in the soul! (book=poetry-georgia-douglas-johnson&ch=11&p=0)
- Q: Winter—aback sweeps the inward eye, / Fleet o’er the trail to a rose-wreathed sky, / Girt by a cordon of dreams I dwell / Deep in the heart of the old-time spell. (book=poetry-georgia-douglas-johnson&ch=22&p=0)
- Q: All in vain the rain-drops cry, / Dead things never make reply. (book=poetry-georgia-douglas-johnson&ch=29&p=0)
- Q: There are tears sweet, refreshing like dewdrops that rise, / There are tears far too deep for the lakes of the eyes. (book=poetry-georgia-douglas-johnson&ch=31&p=0)
- Q: The fairest lips are those we kiss, / With greatest ecstasy and bliss; / The brightest eyes, are those that shine, / Unchangingly through changing time; / The greatest love is that we know, / When life is just an afterglow. (book=poetry-georgia-douglas-johnson&ch=46&p=0)
- Q: Roses after rain, / Pleasure after pain, / Happiness will soothe the sigh, / Smiles await the tear-dimmed eye— / Bloom will follow blight, / Daylight trails the night, / Life is sweeter / Love is deeper / In the heart’s twilight! (book=poetry-georgia-douglas-johnson&ch=48&p=0)
- Q: None, none, are so benighted, / Who journey up life’s hill, / But have some treasured memory, / Which lives all vibrant still. (book=poetry-georgia-douglas-johnson&ch=52&p=1)
- Q: Smiles do not always echo cheer, / Nor tear-drops measure grief, / For sorrow seeks a gilded mask, / And joy in tears, relief. (book=poetry-georgia-douglas-johnson&ch=54&p=0)
- Q: I believe that the key to the life-mystery / Lies deeper than reason and further than death. / I believe that the rhythmical conscience within / Is guidance enough for the conduct of men. (book=poetry-georgia-douglas-johnson&ch=93&p=0)
- Q: Frail children of sorrow, dethroned by a hue, / The shadows are flecked by the rose sifting through, / The world has its motion, all things pass away, / No night is omnipotent, there must be day. (book=poetry-georgia-douglas-johnson&ch=96&p=0)
- Q: Life’s little hour is fleet, so fleet / But love’s is fleeter still, / So let us lift the chalice dear / And drink, and drink until / The shadows lengthen to repose / And fierce desires still, / Then may our souls view tranquilly / The low-light o’er the hill! (book=poetry-georgia-douglas-johnson&ch=131&p=0)
- Q: There’s nothing certain, nothing sure / Save sorrow. Fragile happiness / Was never fashioned to endure; / For joy repels the perfect claim / And answers to no certain name; / How furtively we scan the mist / Perchance amid the gloom to find / Some moments rare and rapture-kist. (book=poetry-georgia-douglas-johnson&ch=172&p=0)
- Q: Break, break my heart / For love is done, / The pale light trails the dying sun— / And night awaits—no hope—no stars / Darkness / Hide my scars! (book=poetry-georgia-douglas-johnson&ch=194&p=0)

## Poetry, C. S. Lewis (1919): 0 kept of 3

- Q: There is a house that most of all on earth I hate. (book=poetry-lewis&ch=23&p=0)
- Q: Atoms dead could never thus / Stir the human heart of us / Unless the beauty that we see / The veil of endless beauty be, / Filled full of spirits that have trod / Far hence along the heavenly sod / And see the bright footprints of God. (book=poetry-lewis&ch=26&p=1)
- Q: We could revel day and night / In all power and all delight / If we learn to think aright. (book=poetry-lewis&ch=31&p=9)

## Poetry, Mina Loy (1914): 0 kept of 1

- Q: All the virgin eyes in the world are made of glass. (book=poetry-loy&ch=7&p=5)

## Poetry, James McIntyre (1884): 1 kept of 8

- S: All decked in green, yet very soon, / Alas my beauty will be faded / And my charms be all degraded, / For is my time of glory brief, / So often flattered is my leaf. (book=poetry-mcintyre&ch=4&p=3)
- S: Delineator of mankind, / Who shows the workings of the mind, / And in review in nature’s glass, / Portrays the thoughts of every class. (book=poetry-mcintyre&ch=100&p=4)
- P: Nature our province doth endow, / With hardy sons to guide the plow, / In south we have the fruitful soil, / Where nature’s bounties on us smile. (book=poetry-mcintyre&ch=161&p=12)
- S: Greatest blessing, hope of heaven, / For our comfort it is given, / Indented deep in mind of wise / Are glories of the heavenly prize. (book=poetry-mcintyre&ch=210&p=5)
- P: There is a peculiar snake, / You might almost call it squatter, / It loves to dive in pond or lake, / At home on either land or water. (book=poetry-mcintyre&ch=235&p=0)
- K: Life is greatly what we make it, / Through good and ill we must take it; / And we should not troubles borrow, / But strive to banish all our sorrow. ([book=poetry-mcintyre&ch=275&p=0](/read/?book=poetry-mcintyre&ch=275&p=0))
- P: Each man for life should choose a mate, / And true love should cultivate; / For women unto us are given, / To transform the earth to Heaven. (book=poetry-mcintyre&ch=275&p=1)
- P: Abroad the men should never roam, / But make a Paradise of home; / Domestic bliss is truest joy, / With wife and little girl and boy. (book=poetry-mcintyre&ch=275&p=2)

## Poetry, Wilfred Owen (1920): 2 kept of 4

- K: Happy the soldier home, with not a notion / How somewhere, every dawn, some men attack, / And many sighs are drained. / Happy the lad whose mind was never trained: / His days are worth forgetting more than not. ([book=poetry-owen&ch=10&p=0](/read/?book=poetry-owen&ch=10&p=0))
- S: Beauty is yours and you have mastery, / Wisdom is mine, and I have mystery. / We two will stay behind and keep our troth. / Let us forego men’s minds that are brute’s natures, / Let us not sup the blood which some say nurtures, / Be we not swift with swiftness of the tigress. (book=poetry-owen&ch=15&p=0)
- K: Dead men may envy living mites in cheese, / Or good germs even. Microbes have their joys, / And subdivide, and never come to death, / Certainly flowers have the easiest time on earth. ([book=poetry-owen&ch=23&p=5](/read/?book=poetry-owen&ch=23&p=5))
- S: Since we believe not otherwise can kind fires burn; / Nor ever suns smile true on child, or field, or fruit. / For God’s invincible spring our love is made afraid; / Therefore, not loath, we lie out here; therefore were born, / For love of God seems dying. (book=poetry-owen&ch=28&p=2)

## Poetry, Fernando Pessoa (1918): 0 kept of 13

- Q: Whether we write or speak or do but look / We are ever unapparent. What we are / Cannot be transfused into word or book. / Our soul from us is infinitely far. / However much we give our thoughts the will / To be our soul and gesture it abroad, / Our hearts are incommunicable still. (book=poetry-pessoa&ch=0&p=0)
- Q: Unto our very selves we are abridged / When we would utter to our thought our being. / We are our dreams of ourselves, souls by gleams, / And each to each other dreams of others’ dreams. (book=poetry-pessoa&ch=0&p=1)
- Q: All is either the irrational world we see / Or some aught-else whose being-unknown doth rot / Its use for our thought’s use. Whence taketh me / A qualm-like ache of life, a body-deep / Soul-hate of what we seek and what we weep. (book=poetry-pessoa&ch=1&p=1)
- Q: We are born at sunset and we die ere morn, / And the whole darkness of the world we know, / How can we guess its truth, to darkness born, / The obscure consequence of absent glow? (book=poetry-pessoa&ch=13&p=0)
- Q: Beauty and love let no one separate, / Whom exact Nature did to each other fit, / Giving to Beauty love as finishing fate / And to Love beauty as true colour of it. (book=poetry-pessoa&ch=18&p=0)
- Q: The world is woven all of dream and error / And but one sureness in our truth may lie— / That when we hold to aught our thinking’s mirror / We know it not by knowing it thereby. (book=poetry-pessoa&ch=25&p=0)
- Q: Thought clouds our life’s day-sense with strangeness, yet / Never from strangeness more than that it’s strange / Doth buy our perplexed thinking, for we get / But the words’ sense from words—knowledge, truth, change. / We know the world is false, not what is true. (book=poetry-pessoa&ch=25&p=1)
- Q: Age, duty, gods weigh on our conscious bliss. / Hope for the best and for the worst prepare. / That sum of purposed wisdom speaks in this. (book=poetry-pessoa&ch=36&p=0)
- Q: There is a silence where the town was old. / Grass grows where not a memory lies below. / We that dined loud are sand. The tale is told. (book=poetry-pessoa&ch=44&p=0)
- Q: Let not a nook of useless shade compel / Thoughts of the night, or tell / The mind’s comparing that some things are sad, / For this day all are glad! / ’Tis morn, ’tis open morn, the full sun is / Risen from out the abyss / Where last night lay beyond the unseen rim / Of the horizon dim. (book=poetry-pessoa&ch=50&p=0)
- X: (not listed)
- X: (not listed)
- X: (not listed)

## Poetry, Sarah Louisa Forten Purvis (1831): 3 kept of 3

- K: Poor slave! shall we sorrow that death was thy friend, / The last, and the kindest, that heaven could send? / The grave to the weary is welcomed and blest; / And death, to the captive, is freedom and rest. ([book=poetry-purvis&ch=0&p=3](/read/?book=poetry-purvis&ch=0&p=3))
- K: Such is our life. How full of change! / How much of hope or fears! / Scarce on the cheek is seen the smile, / Ere it is lost in tears. ([book=poetry-purvis&ch=8&p=2](/read/?book=poetry-purvis&ch=8&p=2))
- K: Unshaken faith, unwavering trust, / Are all that we can bring; / We are thy children, though in dust, / To thee we dare to cling. ([book=poetry-purvis&ch=14&p=1](/read/?book=poetry-purvis&ch=14&p=1))

## Poetry, Ameen Rihani (1905): 0 kept of 14

- Q: Love, love, love— / What sendest thou with Spring? / Love, love, love— / What tidings these birds bring! (book=poetry-rihani&ch=4&p=2)
- Q: All the sorrow earth contains I can support, / All the agony and pain I can endure; / Years of misery will seem surprising short, / If to me thou leav’st her, though without a cure. (book=poetry-rihani&ch=5&p=6)
- Q: I love thy color and thy symmetry; / I love the art that wrought thy glittering arms, / Thy canopy, thy satin portieres too; / I love the silks and feathers on thy breast— / The cushions and the pillows and the quilts: / I love thine every part. (book=poetry-rihani&ch=24&p=0)
- Q: Beauty and Pain! / Death will not come with thee, O Pain! / Life will not come with thee, O Beauty! (book=poetry-rihani&ch=24&p=5)
- Q: In thy life as in thy death, / In thy heart as in thy breath, / On the earth as in the skies / Restless Motion never dies. / Always raging, always spinning, / Endless and without beginning. (book=poetry-rihani&ch=38&p=2)
- Q: How much one stakes upon thy dream, / How much for but thy name we pay; / How cheap the passing ages seem, / When years are given for thy day. / How many still would fight and die / In thine old cause and for thy weal! (book=poetry-rihani&ch=72&p=1)
- Q: Of a truth, we are kin to the sun, / The infinite source of all splendors; / We are one / With the world’s riddles and wonders. / But not of the world nor the sun is the breath / That lingers awhile in the regions of Death. (book=poetry-rihani&ch=81&p=3)
- Q: Life and the world we abandon / That the Life of the world we may see. (book=poetry-rihani&ch=81&p=15)
- Q: We are not wrought of fire or of foam; / Nor the sun nor the sea is our home; / Nor the angel our kin nor the gnome: / We are free. (book=poetry-rihani&ch=81&p=23)
- Q: There is nothing that we would conceal in the seeking; / Our love is the sun and our passion its flame; / To dance-hall or tavern, we come not a-sneaking; / For the right and the wrong of the world are the same. (book=poetry-rihani&ch=81&p=32)
- Q: For the heart is the bird of a world made holy by song; / ’Tis the love-lorn and love-guided bulbul the owls among. / And when it wings all exultant its way over mountain and moor, / It dreads nor the depths nor the heights nor the transcending lure. (book=poetry-rihani&ch=81&p=38)
- Q: The heart is a treasure of gold in the dust-pit of things; / ’Tis the rebec of love and of love forever it sings; / ’Tis the pearl in the sea and the phare on the shore of the Mind; / ’Tis the ear of the deaf and the all-seeing eye of the blind. (book=poetry-rihani&ch=81&p=39)
- Q: The heart is the maker of dreams, the alembic of power: / ’Tis the gate to all beauty, the key to the ivory tower; / ’Tis the crown of the Budha, the Christ, ’tis the sword of the Prophet; / ’T the flame in the temple of faith, and of reason, the flower. (book=poetry-rihani&ch=81&p=40)
- Q: Night is crawling, / Stars are falling, / Souls are calling— / Allah, Allah! (book=poetry-rihani&ch=81&p=67)

## Poetry, William Carlos Williams (1913): 0 kept of 15

- Q: There is hunting in heaven— / Sleep safe till to-morrow. (book=poetry-williams&ch=0&p=0)
- Q: There is a bird in the poplars! / It is the sun! / The leaves are little yellow fish / swimming in the river. (book=poetry-williams&ch=26&p=0)
- Q: Love rubbed on a bald head will make / hair—and after? Love is / a lice comber! (book=poetry-williams&ch=50&p=2)
- Q: Life is good—enjoy it! / A walk in the park while the day lasts. (book=poetry-williams&ch=53&p=0)
- Q: The world is young, surely! Young / and colored like—a girl that has come upon / a lover! Will that do? (book=poetry-williams&ch=53&p=1)
- Q: Love is like water or the air / my townspeople; / it cleanses, and dissipates evil gases. / It is like poetry too / and for the same reasons. (book=poetry-williams&ch=67&p=0)
- Q: Old men who have studied / every leg show / in the city / Old men cut from touch / by the perfumed music— / polished or fleeced skulls / that stand before / the whole theater / in silent attitudes / of attention,— / old men who have taken precedence / over young men / and even over dark-faced / husbands whose minds / are a street with arc-lights. (book=poetry-williams&ch=68&p=0)
- Q: Must you be always sinking backward / into your grey-brown landscapes—and trees / always in the distance, always against / a grey sky? (book=poetry-williams&ch=72&p=0)
- Q: It is the sting of snow, the burning liquor of / the moonlight, the rush of rain in the gutters packed / with dead leaves: go to sleep, go to sleep. (book=poetry-williams&ch=110&p=6)
- Q: Men are not friends where it concerns / a woman? Fighters. Playfellows. (book=poetry-williams&ch=113&p=7)
- Q: Rain and light, mountain and rain, / rain and river. Will you love me always? / —A car overturned and two crushed bodies / under it.—Always! Always! (book=poetry-williams&ch=113&p=10)
- Q: It is a willow when summer is over, / a willow by the river / from which no leaf has fallen nor / bitten by the sun / turned orange or crimson. (book=poetry-williams&ch=115&p=0)
- Q: All the complicated details / of the attiring and / the disattiring are completed! / A liquid moon / moves gently among / the long branches. / Thus having prepared their buds / against a sure winter / the wise trees / stand sleeping in the cold. (book=poetry-williams&ch=120&p=0)
- Q: The sky has given over / its bitterness. / Out of the dark change / all day long / rain falls and falls / as if it would never end. (book=poetry-williams&ch=123&p=0)
- Q: It is not a color. / It is summer! / It is the wind on a willow, / the lap of waves, the shadow / under a bush, a bird, a bluebird, / three herons, a dead hawk / rotting on a pole— / Clear yellow! (book=poetry-williams&ch=139&p=0)

## Pointed Roofs, Dorothy M. Richardson (1915): 0 kept of 3

- D: Peectures always are beautiful. All towns are beautiful, perhaps. Not? (book=pointed-roofs&ch=5&p=191)
- S: Beauty is what you see and is not for everyone the same. It is an affaire de goût. So you must tell us why to you the old towns of England are more beautiful than the old towns of Germany. (book=pointed-roofs&ch=5&p=196)
- S: It is, it should be for you the most beautiful occasion. Can you find anything more terrible than that such occasion where all may work and influence each other—for all life—in purity and goodness—that such occasion should be used—impurely? (book=pointed-roofs&ch=9&p=234)

## Poirot Investigates, Agatha Christie (1924): 0 kept of 5

- S: Never do they bolt these doors in the daytime. And yet anyone could mount or descend as we have done. At night yes—though not always then—and it is against that that we are going to make provision. (book=poirot-investigates&ch=2&p=103)
- S: You have the good heart to think of an old man. And the good heart, it is in the end worth all the little grey cells. (book=poirot-investigates&ch=6&p=7)
- P: A woman nearly always knows her husband, though the rest of the world may be deceived! (book=poirot-investigates&ch=8&p=166)
- S: Never mind, the title of count is often useful in the profession of blackmailing. (book=poirot-investigates&ch=9&p=117)
- S: Never mind, I cannot be mistaken. We must return at once. (book=poirot-investigates&ch=10&p=91)

## Pollyanna Grows Up, Eleanor H. Porter (1915): 0 kept of 3

- P: For one who is tired of everything to be in so intimate a companionship with one to whom everything is a fresh and fascinating joy must needs result in annoyance, to say the least. (book=pollyanna-grows-up&ch=3&p=30)
- S: We have tried to have something done, but it’s never amounted to anything. We never see anybody but the agent, of course; and he says the rents are too low for the owner to put out any more money on repairs. (book=pollyanna-grows-up&ch=9&p=65)
- S: Up here everything is so real and true that we, too, can be our real true selves—not what the world says we are because we are rich, or poor, or great, or humble; but what we really are, ourselves. (book=pollyanna-grows-up&ch=21&p=5)

## Polynesian Mythology, George Grey (1855): 1 kept of 3

- S: It is better to rend them apart, and to let the heaven stand far above us, and the earth lie beneath our feet. Let the sky become as a stranger to us, but the earth remain close to us as a nursing mother. (book=polynesian-mythology&ch=0&p=5)
- K: It is better for us, oh, brothers, to be kind to other people; these are the ways by which men gain influence in the world—by labouring for abundance of food to feed others—by collecting property to give to others, and by similar means by which you promote the good of others, so that peace spreads through the world. ([book=polynesian-mythology&ch=1&p=18](/read/?book=polynesian-mythology&ch=1&p=18))
- S: No, no, it is deep night—it is lasting night; ’tis still night; sleep soundly, sleep on. (book=polynesian-mythology&ch=2&p=31)

## The Prince and the Pauper, Mark Twain (1881): 1 kept of 10

- S: True, true—that is well—be comforted, tremble not so; there is none here would hurt thee; there is none here but loves thee. Thou art better now; thy ill dream passeth—is’t not so? (book=prince-and-pauper&ch=4&p=34)
- S: Come hither, child; there, rest thy poor troubled head upon thy father’s heart, and be at peace. Thou’lt soon be well: ’tis but a passing fantasy. Fear thou not; thou’lt soon be well. (book=prince-and-pauper&ch=4&p=53)
- S: We’ll have a right hearty sup and bite, now, for everything is savory and smoking hot, and that and thy nap together will make thee a little man again, never fear! (book=prince-and-pauper&ch=11&p=40)
- S: Thou art a good lad, and a deserving; thy distresses shall end, for the day of thy reward is come. Dig here every seventh day, and thou shalt find always the same treasure, twelve bright new pennies. (book=prince-and-pauper&ch=13&p=9)
- S: Never fear—thou shalt be blameless. More—thou shalt go free—none shall touch thee. Exert thy power. (book=prince-and-pauper&ch=14&p=107)
- S: Mind not thy mischance, good man; there be others in the world whose identity is denied, and whose claims are derided. (book=prince-and-pauper&ch=24&p=47)
- K: The power that can command one lifelong friend to betray and disown another, and be obeyed, may well look to be obeyed in quarters where bread and life are on the stake and no cobweb ties of loyalty and honor are concerned. ([book=prince-and-pauper&ch=25&p=25](/read/?book=prince-and-pauper&ch=25&p=25))
- S: All stir has ceased for some time, for every gallery has long ago been packed. (book=prince-and-pauper&ch=31&p=2)
- S: All features of the noble building are distinct now, but soft and dreamy, for the sun is lightly veiled with clouds. (book=prince-and-pauper&ch=31&p=5)
- S: There is stir and life, and shifting color everywhere. After a time, quiet reigns again; for the peeresses are all come and are all in their places, a solid acre or such a matter, of human flowers, resplendent in variegated colors, and frosted like a Milky Way with diamonds. (book=prince-and-pauper&ch=31&p=8)

## Prince Otto, Robert Louis Stevenson (1885): 4 kept of 11

- P: A man is not yet old at six-and-thirty. (book=prince-otto&ch=1&p=56)
- K: There is nothing that so apes the external bearing of free will as that unconscious bustle, obscurely following liquid laws, with which a river contends among obstructions. ([book=prince-otto&ch=2&p=4](/read/?book=prince-otto&ch=2&p=4))
- K: Every man loves in his soul to play the part of the stage deity. ([book=prince-otto&ch=2&p=44](/read/?book=prince-otto&ch=2&p=44))
- G: (not listed)
- P: There are rights of nature; power to the powerful is the law. (book=prince-otto&ch=8&p=11)
- K: The woman who can manage, like the man who can fight, must never shrink from an encounter. ([book=prince-otto&ch=8&p=35](/read/?book=prince-otto&ch=8&p=35))
- K: There is nothing ridiculous, even from a husband, in a love that owns itself unhappy and that asks no more. ([book=prince-otto&ch=9&p=21](/read/?book=prince-otto&ch=9&p=21))
- S: Never a house! But it cannot be difficult; sins are so unromantically easy! What are we to break? (book=prince-otto&ch=12&p=35)
- F: Love? And what has love to do with being sent to gaol? (book=prince-otto&ch=15&p=35)
- S: There is a day coming when your vain dreams will roll away like clouds, and you will find yourself alone. (book=prince-otto&ch=17&p=10)
- P: All around were other hilltops, big and little; sable vales of forest between; overhead the open heaven and the brilliancy of countless stars; and along the western sky the dim forms of mountains. (book=prince-otto&ch=18&p=4)

## The Princess and the Goblin, George MacDonald (1872): 1 kept of 3

- P: Again and again there would be a glorious morning followed by a pouring afternoon, and sometimes, for a week together, there would be rain, nothing but rain, all day, and then the most lovely cloudless night, with the sky all out in full-blown stars—not one missing. (book=princess-and-goblin&ch=10&p=1)
- S: It is a gift born with you. And one day I hope everybody will have it. (book=princess-and-goblin&ch=14&p=38)
- K, cut: The right old age means strength and beauty and mirth and courage and clear eyes and strong painless limbs. ([book=princess-and-goblin&ch=14&p=99](/read/?book=princess-and-goblin&ch=14&p=99); from: Old age has nothing whatever to do with all that. The right old age means strength and beauty and mirth and courage and clear eyes and strong painless limbs.)

## Privy Seal, Ford Madox Ford (1907): 0 kept of 4

- S: There is no rich man now but is rich with stolen riches; there is no man now up that was not so set up. And the men that be down have lost their heads. Go dig in graves to find men that shall help thee. (book=privy-seal&ch=4&p=98)
- S: There is no true man. Hope not for one. Hope not for any one. (book=privy-seal&ch=9&p=32)
- S: It is as fair as my own country. In summer it is more cool, in the winter time more temperate. Meats here are good; cooks are better than with us. (book=privy-seal&ch=12&p=39)
- S: What a woman and a princess in this world would have is here all at the best, save only its men, and the most dangerous of all its men is the King. (book=privy-seal&ch=12&p=39)

## Psmith, Journalist, P. G. Wodehouse (1923): 1 kept of 7

- K: There are worse places than the mountains of America in which to spend ten weeks of the tail-end of summer, when the sun has ceased to grill and the mosquitoes have relaxed their exertions. ([book=psmith-journalist&ch=0&p=13](/read/?book=psmith-journalist&ch=0&p=13))
- S: Nothing has buoyed us up more strongly during the hours of doubt through which we have passed than the knowledge that you wish us well. (book=psmith-journalist&ch=9&p=47)
- S: The world is full of us. These are the perils of the journalistic life. (book=psmith-journalist&ch=10&p=21)
- S: It is only five cents a go, and we have money in our purses. We are two young men out for reckless dissipation. By all means let us have it. (book=psmith-journalist&ch=11&p=45)
- S: Never mind. Cut off. We’ll tell you all about it tomorrow. (book=psmith-journalist&ch=18&p=43)
- S: All we have to do is to get off this roof, and fate cannot touch us. Are two mammoth minds such as ours unequal to such a feat? (book=psmith-journalist&ch=20&p=80)
- S: All will be well with the paper. You have left a good man at the helm. (book=psmith-journalist&ch=22&p=85)

## Quicksand, Nella Larsen (1928): 0 kept of 1

- D: Laws, chile, we’s all ti’ed. An’ Ah reckons we’s all gwine a be ti’ed till kingdom come. Jes’ make de bes’ of et, honey. Jes’ make de bes’ yuh can. (book=quicksand&ch=22&p=16)

## Racundra’s First Cruise, Arthur Ransome (1923): 1 kept of 2

- S: It is always new, always a miracle, never in the common ruck of absolutely predictable events. (book=racundras-first-cruise&ch=3&p=15)
- K: One can always find a good enough reason for doing anything that one has made up one’s mind to do. ([book=racundras-first-cruise&ch=18&p=4](/read/?book=racundras-first-cruise&ch=18&p=4))

## Ragged Dick, Horatio Alger Jr. (1868): 1 kept of 2

- P: Men are frequently injured by smoking, and boys always. But large numbers of the newsboys and bootblacks form the habit. (book=ragged-dick&ch=1&p=54)
- K: If you’ll try to be somebody, and grow up into a respectable member of society, you will. You may not become rich—it isn’t everybody that becomes rich, you know—but you can obtain a good position, and be respected. ([book=ragged-dick&ch=6&p=60](/read/?book=ragged-dick&ch=6&p=60))

## Red Harvest, Dashiell Hammett (1929): 0 kept of 1

- S: Naturally. But that is of not the least importance in any degree. None whatever. Any time will do for that, any time up to ten o’clock tomorrow morning. (book=red-harvest&ch=21&p=141)

## The Return of Sherlock Holmes, Arthur Conan Doyle (1905): 0 kept of 6

- S: There is less dust in this corner of the shelf than elsewhere. It may have been a book lying on its side. It may have been a box. (book=return-of-sherlock-holmes&ch=5&p=109)
- S: There is nothing in that. Many men do it when they are trying to learn anything by heart. (book=return-of-sherlock-holmes&ch=8&p=154)
- S: Nothing that would help a thief. Family papers, letters from my poor wife, diplomas of universities which have done me honour. Here is the key. You can look for yourself. (book=return-of-sherlock-holmes&ch=9&p=143)
- S: To be with such a man for an hour is unpleasant. Can you imagine what it means for a sensitive and high-spirited woman to be tied to him for day and night? It is a sacrilege, a crime, a villainy to hold that such a marriage is binding. (book=return-of-sherlock-holmes&ch=11&p=36)
- S: It is not too much to say that peace or war may hang upon the issue. Unless its recovery can be attended with the utmost secrecy, then it may as well not be recovered at all, for all that is aimed at by those who have taken it is that its contents should be generally known. (book=return-of-sherlock-holmes&ch=12&p=11)
- S: Nothing has been moved. Officer in charge here day and night. (book=return-of-sherlock-holmes&ch=12&p=168)

## The Return of Tarzan, Edgar Rice Burroughs (1915): 0 kept of 4

- S: All mine, monsieur. Your wife is a very pure woman. (book=return-of-tarzan&ch=5&p=61)
- S: All that I care to know is that you do not love another. (book=return-of-tarzan&ch=12&p=57)
- S: Never before has a human sacrifice escaped the altar. Already fifty have gone forth to track you down. (book=return-of-tarzan&ch=21&p=2)
- S: It is the duty of a high priestess to instruct, to interpret—according to the creed that others, wiser than herself, have laid down; but there is nothing in the creed which says that she must believe. (book=return-of-tarzan&ch=21&p=9)

## Revolving Lights, Dorothy M. Richardson (1923): 8 kept of 42

- K: A shape of truth makes you at the moment want to die, full of gratitude and happiness. It fills everything with a music to which you could die. The next piece of life comes as a superfluity. ([book=revolving-lights&ch=0&p=17](/read/?book=revolving-lights&ch=0&p=17))
- P: Women, everybody knows nowadays, have made civilisation, the thing civilisation is so proud of—social life. (book=revolving-lights&ch=0&p=175)
- P: All that men have done, since the beginning of the world, is to find out and give names to and do, the things that were in women from the beginning, and that the best of them have been doing all the time. (book=revolving-lights&ch=0&p=179)
- P: In speaking of male art it is called self-realisation. That’s men all over. They get an illuminating theory—man must die, to live—and apply it only to themselves. If a theory is true, you may be sure it applies in a most thoroughgoing way to women. (book=revolving-lights&ch=0&p=206)
- P: Women only want to be men before they begin their careers. It’s a longing for exemptions. Young women envy men, as young men, faced with the hard work of life, envy dogs. (book=revolving-lights&ch=0&p=209)
- F: Women see things when they are not there. That’s creativeness. What is meant by women ‘making’ men. (book=revolving-lights&ch=0&p=217)
- F: Men call it ‘incurable’ in women. Men’s curiosity, about things, science and so forth, is called divine. There you are. (book=revolving-lights&ch=0&p=228)
- S: You ought to marry and have children. You’d have good children. Good shapes and good brains. (book=revolving-lights&ch=0&p=247)
- S: The acting of the play had been all carefully according to the love-stories of the sentimental books, would always be, for good kind people brought up on the old traditions. (book=revolving-lights&ch=0&p=334)
- F: Men have no natural rank. A woman can become a waitress and remain herself. (book=revolving-lights&ch=0&p=372)
- P: Men weave golden things; thought, science, art, religion upon a black background. They never are. They only make or do; unconscious of the quality of life as it passes. (book=revolving-lights&ch=0&p=375)
- P: But there is a moment in meeting a woman, any woman, the first moment, before speech, when everything becomes new; the utter astonishment of life is there, speech seems superfluous, even with women who have not consciously realised that life is astonishing. (book=revolving-lights&ch=0&p=375)
- K: How not be struck by the inside pattern of life? It is so obvious that everything is arranged. Whether by God or some deep wisdom in oneself does not matter. There is something that does not alter. ([book=revolving-lights&ch=0&p=386](/read/?book=revolving-lights&ch=0&p=386))
- K, cut: There is something always plucking you back into your own life. After the first pain there is relief, a sense of being once more in a truth. ([book=revolving-lights&ch=0&p=388](/read/?book=revolving-lights&ch=0&p=388); from: There is something always plucking you back into your own life. After the first pain there is relief, a sense of being once more in a truth. Then why is it so difficult to remember that things deliberately done, with a direct movement of the will, always have a falseness? Never meet the desire that prompted the action.)
- F: Always in being thrown back from outside happiness, there seem to be two. (book=revolving-lights&ch=0&p=389)
- F: All the busy married women are creating it all the time, helplessly. (book=revolving-lights&ch=1&p=80)
- S: The men have it and are careless about everything else. I believe they think it worth realising if everybody in the world died at the moment of realisation. The women know that humanity is two groups. (book=revolving-lights&ch=1&p=85)
- F: It is not that the women are heartless; that is an appearance. (book=revolving-lights&ch=1&p=87)
- S: No one to be seen; a humbled life-worn old voice, coming out of the heart of the gathering, carrying with it, gently, all the soreness and groaning that might be there. (book=revolving-lights&ch=1&p=268)
- S: Life dropped away from it; leaving a tiresome old gentleman in full blast; thoughts coming in to shape carefully the biblical phrases describing God; to God. (book=revolving-lights&ch=1&p=270)
- F: Life going so wonderfully on. And people being helplessly picked out and put into books. (book=revolving-lights&ch=2&p=92)
- F: The secret joy in everyone pouring through the close pattern of life, going on forever, the end in the first small phrase, every phrase a fresh end and a beginning. (book=revolving-lights&ch=2&p=134)
- K: Time, visible, pouring itself out. Day, not night, is forgetfulness of time. Its movement is a dream. Only in its noise is real silence and peace. ([book=revolving-lights&ch=2&p=236](/read/?book=revolving-lights&ch=2&p=236))
- K: To be alive, and to know it, makes a selfless life impossible. Any kind of life accompanied by that stupendous knowledge, is selfish. ([book=revolving-lights&ch=2&p=240](/read/?book=revolving-lights&ch=2&p=240))
- K: There is an answer or there would be no question. Night is torment. That is why people go to sleep. ([book=revolving-lights&ch=2&p=242](/read/?book=revolving-lights&ch=2&p=242))
- F: Except for married people. Who are all a little absurd, to themselves and to all other married people. That is why they always talk so hard when two couples are together? (book=revolving-lights&ch=2&p=302)
- P: Always describing and destroying, filtering down, as time goes on to quite simple people, poisoning their lives, because men must have a formula. Men are gossips. (book=revolving-lights&ch=2&p=303)
- P: Science, the way of thinking and writing that makes everybody seem small, in all these new books. Biology, Darwin. The way men, who have no inner convictions, no self, fasten upon an idea and let it describe life for them. Always a new idea. (book=revolving-lights&ch=2&p=303)
- F: Always there. In everybody. That is why the things one hears about people are like stories, not referring to life. Why I always forget them when the people themselves are there. (book=revolving-lights&ch=2&p=308)
- P: All metaphysicians, artists and pious people are sensualists. All living in unnatural excesses. (book=revolving-lights&ch=2&p=392)
- P: What is the glory of man? Unimaginable to town slaves. They go through life ignorant of manhood, and the metaphysicians wallow in pleasures. Men and women are divine. (book=revolving-lights&ch=2&p=393)
- K: People ought not to meet at lunch time. If the bleakness is overcome it is only by borrowing from the later hours. And the loan is wasted by the absence of after-time, the business of filling up the afternoon with activities; leaving everything to be begun all over again later on. ([book=revolving-lights&ch=2&p=438](/read/?book=revolving-lights&ch=2&p=438))
- X: (not listed)
- S: The thing to do was to go out into the world; leave everything behind, wife, and child and things; go all over the world and come back; experienced. (book=revolving-lights&ch=2&p=462)
- S: All the next day was in space; a day taken out of life; standing by itself. (book=revolving-lights&ch=3&p=19)
- P: Men would always rather be made love to than talked at. (book=revolving-lights&ch=3&p=27)
- P: There is no expert knowledge about women. Men and women are very much alike. But there’s the honest clean red-blooded people and the posers and rotters and anaemic people. And there are for your comfort a few genuine monogamists. (book=revolving-lights&ch=3&p=29)
- F: There always is between people who evade what is after all only the development of the friendly handshake. (book=revolving-lights&ch=3&p=31)
- K, cut: You always think people’s minds are blank when they are silent. It’s just the other way round. Only of course there are so many kinds of silence. ([book=revolving-lights&ch=3&p=62](/read/?book=revolving-lights&ch=3&p=62); from: You hate silence and you hate opposition. You always think people’s minds are blank when they are silent. It’s just the other way round. Only of course there are so many kinds of silence.)
- P: Life comes in; strikes through. Everything comes in if you are set in a pattern and always in one place. Changed circumstances bring quickly, but imperfectly, without a background, the things that would be discovered slowly and perfectly, on a background, in calm daily air. All lives are the same life. (book=revolving-lights&ch=3&p=89)
- P: Women see in terms of life. Men in terms of things, because their lives are passed amongst scraps. (book=revolving-lights&ch=3&p=99)
- P: Never, since the beginning of the world has a woman been mastered. (book=revolving-lights&ch=3&p=112)

## Riceyman Steps, Arnold Bennett (1923): 0 kept of 2

- S: Nothing can burn away if it’s out. Where are your brains, wasting time? (book=riceyman-steps&ch=32&p=49)
- S: Nothing unusual therein except thick strings stretched across it and an orange box in the bath. A bedroom, well furnished, the bed unmade; a cup and saucer on the night-table; one door of the wardrobe ajar. Everything still, expectant. (book=riceyman-steps&ch=47&p=25)

## Riders of the Purple Sage, Zane Grey (1912): 1 kept of 6

- S: A woman like you can do anything with a man. That would be well, and would atone in some measure for the errors you have made. (book=riders-of-the-purple-sage&ch=6&p=15)
- F: Love of man for woman—love of woman for man. (book=riders-of-the-purple-sage&ch=12&p=65)
- S: Nothing on earth, barring the chances of life, can keep me away. (book=riders-of-the-purple-sage&ch=13&p=49)
- S: Never mind that. I’m all right. There’s nothing for you to be scared about. Things are going to turn out just as we have planned. (book=riders-of-the-purple-sage&ch=17&p=99)
- K: Greed, power, oppression, fanaticism, love, hate, revenge, justice, freedom—for these, men killed one another. ([book=riders-of-the-purple-sage&ch=22&p=29](/read/?book=riders-of-the-purple-sage&ch=22&p=29))
- S: All of life, of good, of use in the world, of hope in heaven entered in Lassiter’s ride with little Fay to safety. (book=riders-of-the-purple-sage&ch=22&p=65)

## Right Ho, Jeeves, P. G. Wodehouse (1934): 0 kept of 8

- S: We may have exchanged an occasional remark about it taking all sorts to make a world, but nothing more. You can guess the sequel. (book=right-ho-jeeves&ch=0&p=53)
- S: It’s having the dickens of a time. Can’t eat, can’t sleep—all for love of you. And what makes it all so particularly rotten is that it—this aching heart—can’t bring itself up to the scratch and tell you the position of affairs, because your profile has gone and given it cold feet. (book=right-ho-jeeves&ch=9&p=51)
- S: A girl who could make cracks about human pythons who ate nine or ten meals a day and ought to be careful not to hurry upstairs because of the danger of apoplectic fits is a girl, many people would say, in whose heart love is dead. (book=right-ho-jeeves&ch=12&p=8)
- T: It is not always a simple matter to gauge the effect of alcohol on a subject unaccustomed to such stimulant. I have known it to have distressing results in the case of parrots. (book=right-ho-jeeves&ch=12&p=92)
- T: There is a time for studying beetles and a time for not studying beetles. (book=right-ho-jeeves&ch=14&p=5)
- S: All right. Never mind about being careful, then. Just answer me that question. (book=right-ho-jeeves&ch=14&p=51)
- S: I mean ladies and gentlemen and, of course, boys, what a beautiful world this is. A beautiful world, full of happiness on every side. (book=right-ho-jeeves&ch=16&p=83)
- N: Never be a pessimist. Everything is for the best in this best of all possible worlds. It’s a long lane that has no turning. It’s always darkest before the dawn. (book=right-ho-jeeves&ch=18&p=95)

## Room 13, Edgar Wallace (1924): 0 kept of 4

- S: Every man for himself—well, that’s the law of nature, ain’t it? (book=room-13&ch=2&p=46)
- S: What a thousand pities! But there is no sea view from that establishment, no painted ships upon a painted ocean—which is a quotation from a well-known poem; no delightful sense of freedom; nothing really that makes life durable for a man under sentence, let us say, of fifteen or twenty years. (book=room-13&ch=17&p=60)
- P: There are very few women who take an intelligent interest in such matters. Men are ever so much more interested in chickens. (book=room-13&ch=20&p=57)
- S: Nobody at all. It is part of my general knowledge. (book=room-13&ch=30&p=47)

## Running a Thousand Miles for Freedom, William Craft and Ellen Craft (1860): 1 kept of 2

- K: It is a fact worthy of remark, that nothing seems to give the slaveholders so much pleasure as the catching and torturing of fugitives. ([book=running-a-thousand-miles-for-freedom&ch=0&p=115](/read/?book=running-a-thousand-miles-for-freedom&ch=0&p=115))
- F: There is not one that is not equally inseparable from depraved human nature in other lawful relations. (book=running-a-thousand-miles-for-freedom&ch=1&p=51)

## Savrola, Winston Churchill (1900): 7 kept of 16

- S: I hope we shall get material as well as moral good out of it. The country is rich; there is paying gold; that explains the note. Of course we must reply severely. (book=savrola&ch=1&p=35)
- S: It is a strange thing, the love of these women. Perhaps it is the only disinterested affection in the world. The mother loves her child; that is material nature. (book=savrola&ch=2&p=40)
- S: All the problems would be solved, all the obstacles overcome; life would attain perfect developement. And then fancy, overleaping space and time, carried the story to periods still more remote. (book=savrola&ch=2&p=48)
- K, cut: Every woman is secretly flattered by the jealousy of the man she loves, even if he be her husband. ([book=savrola&ch=4&p=29](/read/?book=savrola&ch=4&p=29); from: It is the only chance that I can see, and it need cost you nothing. Every woman is secretly flattered by the jealousy of the man she loves, even if he be her husband.)
- S: At one time it is thought more honourable to kill the man you have wronged than to make amends; at another it is more important to pay a bookmaker than a butcher. Like art it changes with human caprice, and like art it comes from opulence and luxury. (book=savrola&ch=7&p=4)
- K: We cannot say that a good man will always overcome a knave; but the evolutionist will not hesitate to affirm that the nation with the highest ideals would succeed. ([book=savrola&ch=7&p=8](/read/?book=savrola&ch=7&p=8))
- S: Over relative unfitness, yes. But decay will involve all, victors and vanquished. The fire of life will die out, the spirit of vitality become extinct. (book=savrola&ch=7&p=22)
- K: All the universe is cooling—dying, that is—and as it cools, life for a spell becomes possible on the surface of its spheres, and plays strange antics. ([book=savrola&ch=7&p=24](/read/?book=savrola&ch=7&p=24))
- K: Life is very cheap. Nature has no exaggerated idea of its value. ([book=savrola&ch=7&p=53](/read/?book=savrola&ch=7&p=53))
- S: Your brilliancy and beauty will always make you the luckiest of women, and your husband the luckiest of men. (book=savrola&ch=7&p=63)
- K: Fate will often throw double or quits. But on these hazards men should not embark with levity; the gentleman will always think of settling-day. ([book=savrola&ch=11&p=15](/read/?book=savrola&ch=11&p=15))
- S: Poor broken creatures would be carried bleeding to the houses, whose doors terrified women would close in the uncharitable haste of fear. Others, flicked out of human ken from solid concrete earth to unknown, unformulated abstractions, would lie limp and reproachful on the paving-stones. (book=savrola&ch=11&p=38)
- K: All men, from such moods and reflections, are recalled to earth by hard matters of fact. ([book=savrola&ch=11&p=40](/read/?book=savrola&ch=11&p=40))
- K: Pain and love make sport of us and all our theories. We cannot conquer ourselves or rise above our state. ([book=savrola&ch=14&p=27](/read/?book=savrola&ch=14&p=27))
- S: The lives of men are at stake; the time is short. Besides, this is an educational experience. (book=savrola&ch=18&p=63)
- S: Women and children will be safe in the cellars, and it may be possible to bring some of the guns of the forts to bear on the harbour. (book=savrola&ch=20&p=32)

## Scarhaven Keep, J. S. Fletcher (1922): 0 kept of 6

- S: Nobody does. He’s a newcomer, and nobody knows anything about him. (book=scarhaven-keep&ch=4&p=46)
- S: For all one knows, somebody in this village may know something, and may at present feel it wisest to keep the knowledge to himself. But if money—what would seem a lot of money—comes into question—ah! (book=scarhaven-keep&ch=6&p=51)
- S: Men, women and children were swarming about the door in the curtain wall, all manifesting an eager desire to pass through. (book=scarhaven-keep&ch=10&p=0)
- S: Always ready to talk, theatrical landladies, when they’ve nothing to do. (book=scarhaven-keep&ch=16&p=27)
- S: Swallow is now moving everything to find that man—to find anybody who knows our man—and something will come of it, in the end—must do. (book=scarhaven-keep&ch=24&p=45)
- S: There are two of you here who are getting on, you know—it doesn’t become old men to be so hard. (book=scarhaven-keep&ch=30&p=10)

## The Scarlet Pimpernel, Baroness Orczy (1905): 1 kept of 4

- S: Time, m’dear? There is plenty of time for any gentleman to get drunk and get on board before the turn of the tide. (book=scarlet-pimpernel&ch=5&p=69)
- S: Whoever the man may be, he is brave and noble, and never—do you hear me?—never would I lend a hand to such villainy. (book=scarlet-pimpernel&ch=7&p=89)
- K: A woman’s heart is such a complex problem—the owner thereof is often most incompetent to find the solution of this puzzle. ([book=scarlet-pimpernel&ch=16&p=15](/read/?book=scarlet-pimpernel&ch=16&p=15))
- S: All the roads which converge to this place have been patrolled night and day ever since: and the beach and cliffs have been most rigorously searched and guarded. (book=scarlet-pimpernel&ch=23&p=30)

## School Stories, P. G. Wodehouse (1900): 0 kept of 10

- Q: The only thing that can possibly make Work anything but an unmitigated nuisance is the prospect of a ’Varsity scholarship, and the thought that, in the event of failure, a ’Varsity career will be out of the question. (book=school-stories&ch=0&p=21)
- Q: To be an object of interest is sometimes pleasant, but when ten fieldsmen, a bowler, two umpires, and countless spectators are eagerly watching your every movement, the thing becomes embarrassing. (book=school-stories&ch=2&p=21)
- Q: Could a man capable of describing a fight as that fight is described, also be capable of stopping it just as the man the reader has backed all through is winning? (book=school-stories&ch=3&p=41)
- Q: To be kept in on a half-holiday is annoying, but it is one of those ills which the flesh is heir to, and your true philosopher can always take his gruel like a man. (book=school-stories&ch=28&p=13)
- Q: Never does anything else. You’ll be as safe as anything if you do them. (book=school-stories&ch=31&p=36)
- Q: We shall need to pitch in pretty hard for about a week or ten days. That will give us a good big stock, and after that if we turn out a hundred each every day it will be all right. (book=school-stories&ch=31&p=63)
- Q: There are few more disturbing sensations than that of suddenly discovering that one has no means of telling the time. This is especially so when one has to be in a certain place by a certain hour. (book=school-stories&ch=37&p=50)
- Q: Every schoolboy, as Honble. Macaulay would have put it, knows the sensation of being ducked. It is always unpleasant—sometimes more, sometimes less. (book=school-stories&ch=38&p=151)
- Q: Never mind, then. Perhaps it’s all for the best. What are those? (book=school-stories&ch=39&p=15)
- Q: The worst mistake a detective can make is to get switched off on to another track while he’s working on a case. This match is a clue to something else. You can’t work on it. (book=school-stories&ch=39&p=191)

## The Secret Adversary, Agatha Christie (1922): 1 kept of 2

- S: Men usually seem to have. Just like we have hairpins and powder-puffs. (book=secret-adversary&ch=1&p=94)
- K: Never tell all you know—not even to the person you know best. ([book=secret-adversary&ch=15&p=42](/read/?book=secret-adversary&ch=15&p=42))

## The Secret Agent, Joseph Conrad (1907): 2 kept of 15

- S: All this is used up; it is no longer instructive as an object lesson in revolutionary anarchism. Every newspaper has ready-made phrases to explain such manifestations away. (book=secret-agent&ch=1&p=135)
- S: Nobody minds what they say. But there is learning—science. Any imbecile that has got an income believes in that. (book=secret-agent&ch=1&p=138)
- S: Murder is always with us. It is almost an institution. The demonstration must be against learning—science. But not every science will do. (book=secret-agent&ch=1&p=141)
- S: No pity for anything on earth, including themselves, and death enlisted for good and all in the service of humanity—that’s what I would have liked to see. (book=secret-agent&ch=2&p=9)
- K: For history is made with tools, not with ideas; and everything is changed by economic conditions—art, philosophy, love, virtue—truth itself! ([book=secret-agent&ch=2&p=51](/read/?book=secret-agent&ch=2&p=51))
- S: There is no law and no certainty. The teaching propaganda be hanged. What the people knows does not matter, were its knowledge ever so accurate. The only thing that matters to us is the emotional state of the masses. (book=secret-agent&ch=2&p=55)
- S: The worst is that the manner of exploding is always the weak point with us. (book=secret-agent&ch=3&p=49)
- S: There are very few people in the world whose character is as well established as mine. (book=secret-agent&ch=3&p=55)
- S: It is a good definition. You couldn’t find anything half so precise to define the nature of your activity with all your committees and delegations. (book=secret-agent&ch=3&p=76)
- S: All round fragments of a man’s body blown to pieces. That’s all. (book=secret-agent&ch=3&p=81)
- P: Men with grey moustaches and full, healthy, vaguely smiling countenances approached, circling round the screen; two mature women with a matronly air of gracious resolution; a clean-shaved individual with sunken cheeks, and dangling a gold-mounted eyeglass on a broad black ribbon with an old-world, dandified effect. (book=secret-agent&ch=5&p=24)
- K: No man engaged in a work he does not like can preserve many saving illusions about himself. The distaste, the absence of glamour, extend from the occupation to the personality. It is only when our appointed activities seem by a lucky accident to obey the particular earnestness of our temperament that we can taste the comfort of complete self-deception. ([book=secret-agent&ch=5&p=44](/read/?book=secret-agent&ch=5&p=44))
- S: There is no need to have the woman here all day. (book=secret-agent&ch=7&p=194)
- S: All that’s wanted now is to do away with the agent provocateur to make everything safe. (book=secret-agent&ch=9&p=135)
- S: Nothing brings them back, neither love nor hate. They can do nothing to you. They are as nothing. (book=secret-agent&ch=11&p=2)

## His Last Bow, Arthur Conan Doyle (1917): 2 kept of 7

- K: Life is commonplace, the papers are sterile; audacity and romance seem to have passed forever from the criminal world. ([book=sherlock-his-last-bow&ch=0&p=14](/read/?book=sherlock-his-last-bow&ch=0&p=14))
- S: It is a woman’s writing, done with a sharp-pointed pen, but the address is either done with another pen or by someone else. It is thicker and bolder, as you see. (book=sherlock-his-last-bow&ch=0&p=78)
- S: There is the signal station all right. We know the place, and we know the code; so surely our task should be simple. (book=sherlock-his-last-bow&ch=2&p=90)
- K, cut: We must fall back upon the old axiom that when all other contingencies fail, whatever remains, however improbable, must be the truth. ([book=sherlock-his-last-bow&ch=4&p=246](/read/?book=sherlock-his-last-bow&ch=4&p=246); from: We must fall back upon the old axiom that when all other contingencies fail, whatever remains, however improbable, must be the truth. Here all other contingencies have failed.)
- S: It’s life or death—a hundred chances on death to one on life. I’ll never forgive myself, never, if we are too late! (book=sherlock-his-last-bow&ch=6&p=189)
- S: It is the most unheard-of business. We can only regard it as a special Providence that you should chance to be here at the time, for in all England you are the one man we need. (book=sherlock-his-last-bow&ch=7&p=20)
- S: It is not of this world. Something has come into that room which has dashed the light of reason from their minds. What human contrivance could do that? (book=sherlock-his-last-bow&ch=7&p=43)

## Short Fiction, Kate Chopin (1890): 2 kept of 4

- K: If we only have patience to wait through the night, children, be sure that day will break at the close of it. ([book=short-fiction-chopin&ch=0&p=32](/read/?book=short-fiction-chopin&ch=0&p=32))
- S: Men, women, and children seemed suddenly possessed with demoniac strength to demolish. Doors, windows, and flooring; everything that could serve in building up the new was rifled from the old. (book=short-fiction-chopin&ch=11&p=39)
- S: All afternoon the searching party kept returning, singly and in couples, and in a more or less bedraggled condition. All brought unfavorable reports. Nothing could be seen of the missing fowls. (book=short-fiction-chopin&ch=22&p=15)
- K: There are women whose perception of passion is very keen; they are the women who most inspire it. ([book=short-fiction-chopin&ch=45&p=5](/read/?book=short-fiction-chopin&ch=45&p=5))

## Short Fiction, Nella Larsen (1929): 0 kept of 4

- Q: Our place is probably full up—Jim’s wife has a way of collecting mobs of the most impossible people—but we can always manage to find room for one more. And you’ll see absolutely everybody. (book=short-fiction-larsen&ch=2&p=98)
- Q: All sorts of people go, anybody who can pay a dollar, even ladies of easy virtue looking for trade. (book=short-fiction-larsen&ch=6&p=83)
- Q: Young men, old men, white men, black men; youthful women, older women, pink women, golden women; fat men, thin men, tall men, short men; stout women, slim women, stately women, small women moved by. (book=short-fiction-larsen&ch=7&p=11)
- Q: Time enough for that after. All the time in the world. (book=short-fiction-larsen&ch=9&p=67)

## Short Fiction, Daphne du Maurier (1928): 0 kept of 1

- Q: After all, we are happy in our fashion, aren’t we? We see each other every day; we love each other; and there is no danger. No one will find out. (book=short-fiction-maurier&ch=3&p=73)

## Short Fiction, Cordwainer Smith (1928): 0 kept of 2

- Q: A man who has been killed and kept alive for duty. (book=short-fiction-smith&ch=2&p=47)
- Q: The other people ceased to be people and became small glowing heaps of fire, embers, dark red fire, with the consciousness of life burning like old red coals in a country fireplace. (book=short-fiction-smith&ch=9&p=13)

## Short Fiction, Anthony Trollope (1861): 30 kept of 80

- K: There are some evils which seem utterly to crush a man; and if there be any misfortune to which a man may be allowed to succumb without imputation on his manliness, surely it is such as this. ([book=short-fiction-trollope&ch=0&p=64](/read/?book=short-fiction-trollope&ch=0&p=64))
- S: It is not every man that can walk down to dinner, in a strange house full of ladies, wearing such boots as those I have described. (book=short-fiction-trollope&ch=1&p=58)
- S: Jamaica was one of those spots on which fortune shone with the full warmth of all her noonday splendour. That sun has set;—whether forever or no none but a prophet can tell; but as far as a plain man may see, there are at present but few signs of a coming morrow, or of another summer. (book=short-fiction-trollope&ch=5&p=1)
- S: There are no roads there for wheeled carriages, nor are there carriages with or without wheels. All journeys are made on horseback. Every visit paid from house to house is performed in this manner. Ladies young and old live before dinner in their riding-habits. (book=short-fiction-trollope&ch=5&p=37)
- K: We invest female beauty with impossible attributes, and are angry because our women have not the spiritualised souls of angels, anxious as we are that they should also be human in the flesh. ([book=short-fiction-trollope&ch=6&p=95](/read/?book=short-fiction-trollope&ch=6&p=95))
- K: A man looks at her he would love as at a distant landscape in a mountainous land. The peaks are glorious with more than the beauty of earth and rock and vegetation. ([book=short-fiction-trollope&ch=6&p=95](/read/?book=short-fiction-trollope&ch=6&p=95))
- S: Beneath those deep black eyes there lay a well of love, good, honest, homely love, love of father and husband and children that were to come—of that love which loves to see the loved ones prospering in honesty. (book=short-fiction-trollope&ch=6&p=97)
- K: In this vale of tears we cannot have everything; as we shall have some day, when our poor wicked souls have been purged of all their wickedness. ([book=short-fiction-trollope&ch=7&p=126](/read/?book=short-fiction-trollope&ch=7&p=126))
- S: There is no such movement. Everything is perfectly still, and the fluid seems hardly to be displaced by the entrance of the body; but the effect is that one’s feet are tripped up, and that one falls prostrate on to the surface. (book=short-fiction-trollope&ch=8&p=119)
- K: A man always thinks at the moment of each misfortune that that special misery will last his lifetime; but God is too good for that. ([book=short-fiction-trollope&ch=8&p=148](/read/?book=short-fiction-trollope&ch=8&p=148))
- P: The heart at your time of life is not worn out, and has strength and soundness left wherewith to throw off its maladies. (book=short-fiction-trollope&ch=8&p=151)
- F: There are two qualities to which the best of mankind are much subject, which are nearly related to each other, and as to which the world has not yet decided whether they are to be classed among the good or evil attributes of our nature. (book=short-fiction-trollope&ch=9&p=6)
- S: Men and women are under the influence of them both, but men oftenest undergo the former, and women the latter. They are ambition and enthusiasm. (book=short-fiction-trollope&ch=9&p=6)
- K: There is, however, no knowing the inside of another man’s house, or reading the riddles of another man’s joy and sorrow. ([book=short-fiction-trollope&ch=9&p=20](/read/?book=short-fiction-trollope&ch=9&p=20))
- K: There are men who consider themselves bound to make love to a woman under certain circumstances, let the age of the lady be what it may. ([book=short-fiction-trollope&ch=9&p=80](/read/?book=short-fiction-trollope&ch=9&p=80))
- K: Some people are always being robbed, and are always locking up everything; while others wander safe over the world and never lock up anything. ([book=short-fiction-trollope&ch=11&p=138](/read/?book=short-fiction-trollope&ch=11&p=138))
- K: A poor man always presumes that a rich man is indifferent about his money. ([book=short-fiction-trollope&ch=11&p=169](/read/?book=short-fiction-trollope&ch=11&p=169))
- F: Each has its own charm, its own excellence, its own Heaven-given grace, whereby men are led up to purer thoughts and sweet desires; and each may possibly have its own defect. (book=short-fiction-trollope&ch=12&p=11)
- K: Life, of course, was slipping away; but then is it not the destiny of man that life should slip away? ([book=short-fiction-trollope&ch=12&p=35](/read/?book=short-fiction-trollope&ch=12&p=35))
- F: It is generally supposed that people who live at home—good domestic people, who love tea and their armchairs, and who keep the parlour hearthrug ever warm—it is generally supposed that these are the people who value home the most, and best appreciate all the comforts of that cherished institution. (book=short-fiction-trollope&ch=13&p=0)
- S: It is a dull place, with little to interest either the eye or the ear. Although the heat of the tropics is but little felt there on account of its altitude, men and women become too lifeless for much enterprise. There is no society. (book=short-fiction-trollope&ch=13&p=10)
- F: It is not that any active exertion is necessary—that there is anything which requires doing. (book=short-fiction-trollope&ch=13&p=62)
- S: If one were to inquire on the spot one might probably find that the ladies all believe it, and the old men; that all the young men know exactly how much of it is false and how much true; and that the steady, middle-aged, well-to-do islanders are quite convinced that it is romance from beginning to end. (book=short-fiction-trollope&ch=14&p=8)
- S: You are good, and would not wish that a man should die so horrid a death. I know you are good. (book=short-fiction-trollope&ch=14&p=91)
- K: A man who has work to do can never be dull; can he? ([book=short-fiction-trollope&ch=15&p=164](/read/?book=short-fiction-trollope&ch=15&p=164))
- S: There are no women there, no water, and no vegetation. It is surrounded, and indeed often filled, by a world of sand. (book=short-fiction-trollope&ch=16&p=0)
- S: A scorching sun is always overhead; and one is domiciled in a huge cavernous hotel, which seems to have been made purposely destitute of all the comforts of civilised life. (book=short-fiction-trollope&ch=16&p=1)
- K: It is not, as a rule, the man who gives grace and honour to the position, but the position which confers the grace and honour upon the man. ([book=short-fiction-trollope&ch=16&p=80](/read/?book=short-fiction-trollope&ch=16&p=80))
- K: There is perhaps no form of life in which men and women of the present day frequently find themselves for a time existing, so unlike their customary conventional life, as that experienced on board the large ocean steamers. On the voyages so made, separate friendships are formed and separate enmities are endured. ([book=short-fiction-trollope&ch=17&p=0](/read/?book=short-fiction-trollope&ch=17&p=0))
- K: A woman should never marry a man unless she loves him. ([book=short-fiction-trollope&ch=17&p=89](/read/?book=short-fiction-trollope&ch=17&p=89))
- K: It is easy to say that a woman should not marry without love, as easy as it is to say that a man should not starve. But there are men who starve—starve although they work hard. ([book=short-fiction-trollope&ch=17&p=92](/read/?book=short-fiction-trollope&ch=17&p=92))
- S: There are moments when a man may venture to propose that which under ordinary circumstances would be a liberty. Money, in a small moderate way, is not greatly an object to me. (book=short-fiction-trollope&ch=17&p=130)
- F: A woman should, or she will always be getting into difficulty. (book=short-fiction-trollope&ch=17&p=142)
- S: Whatever is my husband’s country must be mine. And you know how well I love your country; do you not? (book=short-fiction-trollope&ch=18&p=227)
- K: It is not always easy, Sir, for a man to see what is his duty. ([book=short-fiction-trollope&ch=19&p=117](/read/?book=short-fiction-trollope&ch=19&p=117))
- P: Life is wretched now to a man who can do nothing. (book=short-fiction-trollope&ch=19&p=138)
- F: What is it, and whence does it come? Education does not give it, nor intelligence, nor birth, not even the highest. The thing, which in its presence or absence is so well known and understood, may be wanting to the most polished manners, to the sweetest disposition, to the truest heart. (book=short-fiction-trollope&ch=20&p=0)
- S: All my money at all the banks cannot prolong my life one hour. No, nor my beeves and swine, though they outnumber the stars of heaven, and are fatter than a butter-tub. (book=short-fiction-trollope&ch=27&p=4)
- K: Never mind; let us be happy now. If a bad time comes by-and-by, we must make the best of it. ([book=short-fiction-trollope&ch=32&p=50](/read/?book=short-fiction-trollope&ch=32&p=50))
- S: There are no dowagers, though there may probably be a policeman somewhere about the place. To a stranger it is very remarkable that there is so little of what we call flirting;—almost none of it. (book=short-fiction-trollope&ch=32&p=155)
- S: The time has come, mother, in which no woman should grudge either husband or son to the cause. But the thing is settled. (book=short-fiction-trollope&ch=34&p=90)
- K: Do you not know that success in great matters always trembles in the balance before it turns the beam, thinking, fearing, all but knowing that failure has weighed down the scale? ([book=short-fiction-trollope&ch=34&p=221](/read/?book=short-fiction-trollope&ch=34&p=221))
- S: The world would know nothing of that; and if it did, would the world buy your book out of pity? (book=short-fiction-trollope&ch=36&p=117)
- K: There are those who will think that such a triumph, as connected with literature, must be sordid. For ourselves, we are ready to acknowledge that money payment for work done is the best and most honest test of success. ([book=short-fiction-trollope&ch=36&p=120](/read/?book=short-fiction-trollope&ch=36&p=120))
- S: We know nothing sadder than such hope founded on such source. For does not the winter follow the summer, and then again comes the killing spring? (book=short-fiction-trollope&ch=36&p=124)
- K: Young women are very nice; pretty young women are especially nice; and of all pretty young women, clever young women who write novels are perhaps as nice as any;—but to an editor they are dangerous. ([book=short-fiction-trollope&ch=37&p=25](/read/?book=short-fiction-trollope&ch=37&p=25))
- F: What is a man against a woman in such a matter? (book=short-fiction-trollope&ch=37&p=220)
- S: Our hearts are bound together in the work. We are all in earnest in the good cause of political reform and social regeneration. (book=short-fiction-trollope&ch=38&p=58)
- K: There are men with whom one comes by the worst in any contest, let justice on one’s own side be ever so strong and ever so manifest. ([book=short-fiction-trollope&ch=38&p=61](/read/?book=short-fiction-trollope&ch=38&p=61))
- K: Is there anything so stupid and pigheaded as that insular feeling which makes us think nothing to be good that is not homegrown? ([book=short-fiction-trollope&ch=38&p=71](/read/?book=short-fiction-trollope&ch=38&p=71))
- G: (not listed)
- P: A man should be a man, of course. There are some things which a man can’t bear. (book=short-fiction-trollope&ch=41&p=15)
- S: It is not great grief that does it;—nor is it excessive fear; but the unpleasant operation comes from the mixture of the two. (book=short-fiction-trollope&ch=41&p=113)
- P: There is nothing for a headache like having twelve hours round of sleep. (book=short-fiction-trollope&ch=45&p=8)
- K: There are things which one has to say which seem to be so very difficult when the time comes. ([book=short-fiction-trollope&ch=45&p=19](/read/?book=short-fiction-trollope&ch=45&p=19))
- S: It is convenient, as inducing that gentle lethargy which will sometimes follow the pleasant act of eating at a time when the work of the day is done; and it is both fashionable and comfortable. But to dine at four is almost worse than not to dine at all. (book=short-fiction-trollope&ch=46&p=16)
- S: How can an old woman say? It is all very bad. The world, I suppose, is getting worse. But it is so. (book=short-fiction-trollope&ch=64&p=33)
- S: It is not that which mainly produces the comfortable condition of mind which attends success. It is the sense of respect which it engenders. (book=short-fiction-trollope&ch=65&p=41)
- K: A man, or a woman, should retire when no longer able to do the work of the world. ([book=short-fiction-trollope&ch=67&p=35](/read/?book=short-fiction-trollope&ch=67&p=35))
- K: To be able to earn one’s bread without personal suffering is very good. To be tempted by prettiness to ribbons, pomatum, and vanities which one cannot afford is very bad. ([book=short-fiction-trollope&ch=71&p=33](/read/?book=short-fiction-trollope&ch=71&p=33))
- K: I think there is one thing poor people ought never to do. They ought never to be ashamed of being poor among themselves. ([book=short-fiction-trollope&ch=71&p=66](/read/?book=short-fiction-trollope&ch=71&p=66))
- K: It may be doubted whether grief or pain ever does of itself produce tears, which are rather the outcome of some emotional feeling. ([book=short-fiction-trollope&ch=72&p=0](/read/?book=short-fiction-trollope&ch=72&p=0))
- K: There are cases in which it is very hard to say what is right and what is wrong. Some things seem right because people have been wrong so long. To give and take among friends ought to be right. ([book=short-fiction-trollope&ch=72&p=27](/read/?book=short-fiction-trollope&ch=72&p=27))
- K: How great is the difference between doing our duty and desiring to do it; between doing our duty and a conscientious struggle to do it; between duty really done and that satisfactory state of mind which comes from a conviction that it has been performed. ([book=short-fiction-trollope&ch=74&p=0](/read/?book=short-fiction-trollope&ch=74&p=0))
- P: A woman hardly ever does know how omnipotent may be the attraction which some feminine natures, and some feminine forms, diffuse unconsciously on the young men around them. (book=short-fiction-trollope&ch=75&p=33)
- S: It is not nice. It’s the sort of stuff which people who ain’t ladies and gentlemen put into books. (book=short-fiction-trollope&ch=75&p=47)
- S: One is a kind of love that is always welcome. The other comes first as a shock, and one struggles to avoid it. But when it has come, how can it be helped? I do love him, better than all the world. (book=short-fiction-trollope&ch=79&p=26)
- K: What is it though our hearts do break—what is it though we die—if we do our duty? ([book=short-fiction-trollope&ch=79&p=54](/read/?book=short-fiction-trollope&ch=79&p=54))
- S: We have been sent into this world, my child, that we may do our duties, independent of that fleeting feeling which we call happiness. In the smaller affairs of life I am sure you would never seek a pleasure at the cost of your conscience. (book=short-fiction-trollope&ch=81&p=3)
- P: Men who are called upon to work may gratify their passions and still be heroes. A woman can soar only by suffering. (book=short-fiction-trollope&ch=81&p=4)
- S: You may say it, and all the world will know that you have been actuated only by a sense of duty. It will be acknowledged that you have sacrificed yourself—as it becomes a woman to do. (book=short-fiction-trollope&ch=81&p=11)
- S: Every day—after the old plan. The carriage toddles round to the door at three, and then toddles about the parish at the rate of four miles an hour, and toddles home exactly at five. (book=short-fiction-trollope&ch=84&p=11)
- S: It is the old story, Miss Gregory. Young people and old people very often will not think alike: but it is the young people who generally have their way. (book=short-fiction-trollope&ch=84&p=30)
- S: Men who make the most of themselves in the world do think of these things. I am the last woman in the world to recommend my boy to look after money in marriage. (book=short-fiction-trollope&ch=87&p=40)
- S: It must be so. How can the employment of every hour in the day on menial work leave time for the mind to fill itself? Making children’s frocks may be a duty, but it must also be an impediment. (book=short-fiction-trollope&ch=87&p=45)
- S: I do not know that that would do any good. We have been old friends, and of course I hope that you may be happy. (book=short-fiction-trollope&ch=92&p=61)
- S: The parson ought to do all that is necessary, and the sooner the better. Then there would not be such paraphernalia of presents and gowns and eatings and drinkings, all of which is got up for the good of the tradesmen. (book=short-fiction-trollope&ch=93&p=50)
- S: Jack? He’s all sugar and promises. They always are for a time. It takes a deal of learning to know whether a young man can be true. (book=short-fiction-trollope&ch=97&p=20)
- F: A man can always say as much as that for himself. (book=short-fiction-trollope&ch=99&p=22)
- S: All the town will know all about it before it goes to bed tonight. It is better so. There should never be a mystery about such matters. (book=short-fiction-trollope&ch=102&p=121)

## The Sign of the Four, Arthur Conan Doyle (1890): 0 kept of 5

- F: A man of business habits and some force of character. (book=sign-of-four&ch=1&p=45)
- S: Never be ashamed to own up. But what is all this? (book=sign-of-four&ch=5&p=49)
- S: There is always one about there; but I can step across the road and telephone to make sure. (book=sign-of-four&ch=8&p=97)
- S: There is a modern part, which took all our garrison, women, children, stores, and everything else, with plenty of room over. But the modern part is nothing like the size of the old quarter, where nobody goes, and which is given over to the scorpions and the centipedes. (book=sign-of-four&ch=11&p=36)
- S: Every two hours the officer of the night used to come round to all the posts, to make sure that all was well. (book=sign-of-four&ch=11&p=42)

## Simon the Coldheart, Georgette Heyer (1925): 0 kept of 3

- S: Love is all. One day thou’lt find that I speak sooth. (book=simon-the-coldheart&ch=1&p=39)
- S: There are several reasons, sire, but the greatest of all is that its name is very like to mine. (book=simon-the-coldheart&ch=6&p=92)
- S: What is it they do find to love in thee? What do any of us find? Thou art stern, and cold, and hast no love for any man. (book=simon-the-coldheart&ch=9&p=108)

## Sir Nigel, Arthur Conan Doyle (1905): 4 kept of 22

- P: All day it rained, and all the night and all the week and all the month, until folk had forgotten the blue heavens and the gleam of the sunshine. (book=sir-nigel&ch=0&p=3)
- P: Always the same thick evil cloud flowed from east to west with the rain beneath it. (book=sir-nigel&ch=0&p=3)
- S: Men died, and women and children, the baron of the castle, the franklin on the farm, the monk in the abbey, and the villein in his wattle-and-daub cottage. All breathed the same polluted reek and all died the same death of corruption. (book=sir-nigel&ch=0&p=7)
- S: Every book read, every picture seen, every tale heard from nurse or mother, all taught the same lesson. (book=sir-nigel&ch=2&p=2)
- K: It is the question of all sin, of all suffering, of all injustice—why it should pass without the rain of fire and the lightnings of Sinai. The wisdom of God is beyond our understanding. ([book=sir-nigel&ch=7&p=40](/read/?book=sir-nigel&ch=7&p=40))
- S: Nay, there is ever danger when a woman speaks like that. Hot hate is twin brother to hot love. (book=sir-nigel&ch=11&p=25)
- S: Nay, then all is in honour, and God will see to the rest. If you are man and wife before the altar, then indeed why should I, or any other, stand between you? (book=sir-nigel&ch=11&p=81)
- S: We are man and wife in the eyes of God. Soon also we shall be wedded before all the world. (book=sir-nigel&ch=11&p=82)
- S: There are two places you may mark; there is the service of marriage, and there is the prayer for the dying. (book=sir-nigel&ch=11&p=103)
- P: There are two seasons of colour in those parts: the yellow, when the countryside is flaming with the gorse-blossoms, and the crimson, when all the long slopes are smouldering with the heather. (book=sir-nigel&ch=12&p=9)
- S: You have that which is the first thing of all, a heart of fire from which other colder hearts may catch a spark. But you must have knowledge also of that which warfare has taught us in olden times. We know, par exemple, that horsemen alone cannot hope to win against good foot-soldiers. (book=sir-nigel&ch=13&p=27)
- P: In the midst of the immense beauty and peace of nature the two little dark specks with the white sail and the purple rose and fell, so small upon the vast shining bosom of the waters, and yet so charged with all the unrest and the passion of life. (book=sir-nigel&ch=13&p=110)
- S: There is no one to hear, since we are alone upon the rampart, nor can it do scathe, since it points to sea. (book=sir-nigel&ch=15&p=9)
- S: A woman, it is true—an old peasant out of the fields, with a face as yellow as a kite’s claw. (book=sir-nigel&ch=17&p=37)
- S: Ten lie dead upon the ground, and twenty are worse than dead in yonder castle. And all because you must needs show all men how bold you are, and ride into a bushment such as a child could see. (book=sir-nigel&ch=19&p=13)
- S: Never has a man dared to speak to me as you have done this day. (book=sir-nigel&ch=19&p=14)
- S: There are not two such ken-speckled men in the world. (book=sir-nigel&ch=20&p=24)
- K: There are times when the fiery heart of a man must overbear the cold brain of a soldier. ([book=sir-nigel&ch=20&p=119](/read/?book=sir-nigel&ch=20&p=119))
- S: All this and more we might indeed have done. But of a truth you are too late. (book=sir-nigel&ch=21&p=20)
- S: Take heart, my friends, for if we conquer we shall carry the glory ever with us; but if we be slain then we die most worshipfully and in high honour, as we have ever prayed that we might die, and we leave behind us our brothers and kinsmen who will assuredly avenge us. (book=sir-nigel&ch=25&p=63)
- K: There is a heroism of women to which no valour of man can attain. ([book=sir-nigel&ch=26&p=28](/read/?book=sir-nigel&ch=26&p=28))
- K: The body may lie in mouldering chancel, or in crumbling vault, but the rumour of noble lives, the record of valour and truth, can never die, but lives on in the soul of the people. ([book=sir-nigel&ch=26&p=48](/read/?book=sir-nigel&ch=26&p=48))

## Sir Percy Hits Back, Baroness Orczy (1927): 1 kept of 4

- P: Nature in her kindest, most gentle mood. Spring in the air and life stirring in the entrails of the earth in travail. (book=sir-percy-hits-back&ch=0&p=51)
- S: All we can gather from this confused tale is that all traces of the English spies have completely vanished. (book=sir-percy-hits-back&ch=16&p=92)
- S: All around there appeared to be a sea of faces. And eyes. Innumerable eyes that glared, and mouths that grinned and derided. And above the faces, a sea of red caps with tricolour cockades. (book=sir-percy-hits-back&ch=33&p=10)
- K, cut: The most fickle entity in the world is a multitude, and of all the multitudes, an audience watching the suffering of a fellow-creature is the most fickle and the most callous. ([book=sir-percy-hits-back&ch=34&p=95](/read/?book=sir-percy-hits-back&ch=34&p=95); from: What would have happened afterwards nobody can say. The most fickle entity in the world is a multitude, and of all the multitudes, an audience watching the suffering of a fellow-creature is the most fickle and the most callous.)

## Smoky the Cowhorse, Will James (1926): 0 kept of 2

- D: All that would of happened, and mighty quick a year or so before; but this time the outlaw didn’t seem to notice the man. (book=smoky-the-cowhorse&ch=11&p=86)
- S: Any kind of a horse, fat or thin, could always be used by the chicken man, and in trade, he’d always take one of the fattest to take the place of the one he’d just starved near to death. (book=smoky-the-cowhorse&ch=13&p=19)

## So Big, Edna Ferber (1924): 2 kept of 12

- F: There are only two kinds of people in the world that really count. (book=so-big&ch=0&p=48)
- S: There are gas lights. The men play dice and cards. At four in the morning you are ready when they come, the commission men and the peddlers and the grocery men. (book=so-big&ch=3&p=61)
- S: All the time, wet; or in summer baked before I can loosen it again. (book=so-big&ch=5&p=22)
- S: All the west sixteen isn’t clay. Part of it’s muckland. All it needs is draining and manure. (book=so-big&ch=7&p=24)
- K: Women’s work! Housework’s the hardest work in the world. That’s why men won’t do it. ([book=so-big&ch=7&p=103](/read/?book=so-big&ch=7&p=103))
- S: All the expenses, large and small, of the poor little farm holding. Nothing to laugh at, certainly. (book=so-big&ch=9&p=60)
- S: All kind of things can happen. All kinds of people. People in disguise in the Haymarket. Caliphs, and princes, and slaves, and thieves, and good fairies, and witches. (book=so-big&ch=9&p=71)
- P: People—all kinds of people. Work that you love. And growth—growth and watching people grow. Feeling very strongly about things and then developing that feeling to—to make something fine come of it. (book=so-big&ch=11&p=41)
- F: All the worthwhile things in life. All mixed up. Rooms in candlelight. (book=so-big&ch=11&p=41)
- N: Rich man, poor man, beggar-man, thief, / Doctor, lawyer, merchant, chief. (book=so-big&ch=12&p=40)
- S: We’re out of debt, the land’s in good shape, the crop promises well if we don’t have another rainy cold spring like last year’s. But no truck garden is going to make its owner rich these days, with labour so high and the market what it is, and the expense of hauling and all. (book=so-big&ch=13&p=66)
- K: You don’t get the full flavour of life. You’ve got to have a vulgar curiosity about people and things. All kinds of people. All kinds of things. ([book=so-big&ch=16&p=32](/read/?book=so-big&ch=16&p=32))

## Songs of a Sourdough, Robert W. Service (1907): 5 kept of 6

- K: From love’s close kiss to hell’s abyss is one sheer flight, I trow; / And wedding-ring and bridal bell are will-o’-wisps of woe; / And ’tis not wise to love too well, and this all women know. ([book=songs-of-a-sourdough&ch=8&p=7](/read/?book=songs-of-a-sourdough&ch=8&p=7))
- K: Time has got a little bill—get wise while yet you may, / For the debit side’s increasing in a most alarming way; / The things you had no right to do, the things you should have done, / They’re all put down: it’s up to you to pay for every one. ([book=songs-of-a-sourdough&ch=16&p=2](/read/?book=songs-of-a-sourdough&ch=16&p=2))
- K: We are fated serfs to freedom—sky and sea; / We have failed where slummy cities overflow; / But the stranger ways of earth know our pride and know our worth, / And we go into the dark as fighters go. ([book=songs-of-a-sourdough&ch=27&p=4](/read/?book=songs-of-a-sourdough&ch=27&p=4))
- K: We are wild as colts unbroke, but never mean; / Of our sins we’ve shoulders broad to bear the blame; / But we’ll never stay in town, and we’ll never settle down, / And we’ll never have an object or an aim. ([book=songs-of-a-sourdough&ch=27&p=7](/read/?book=songs-of-a-sourdough&ch=27&p=7))
- S: No, there’s that in us that time can never tame; / And life will always seem a careless game; / And they’d better far forget— / Those who say they love us yet— / Forget, blot out with bitterness our name. (book=songs-of-a-sourdough&ch=27&p=8)
- K: What! you’re tired and broke and beaten?— / Why, you’re rich—you’ve got the earth! / Yes, if you’re a tramp in tatters, / While the blue sky bends above, / You’ve got nearly all that matters, / You’ve got God, and God is love. ([book=songs-of-a-sourdough&ch=29&p=2](/read/?book=songs-of-a-sourdough&ch=29&p=2))

## Stover at Yale, Owen Johnson (1912): 1 kept of 8

- S: ‘Lame ducks’ is the word: the fellows who would never make a society if it weren’t for pulls, for the men ahead—the cripples that all you big men will be trying to bolster up and carry along with you into a senior society. (book=stover-at-yale&ch=3&p=66)
- S: I have to work like sin over every line. It’s all hammered out. Brockhurst is the fellow who can do the stuff. (book=stover-at-yale&ch=12&p=85)
- P: All the crowding and the stirring was gone, and over all a strange silence, the silence of exhaustion. (book=stover-at-yale&ch=13&p=247)
- K: The great fault of the American nation, which is the fault of republics, is the reduction of everything to the average. Our universities are simply the expression of the forces that are operating outside. We are business colleges purely and simply, because we as a nation have only one ideal—the business ideal. ([book=stover-at-yale&ch=15&p=108](/read/?book=stover-at-yale&ch=15&p=108))
- S: There are a great many sides to it. I’ve listened to a good many opinions, but haven’t yet chosen mine. Everyone is talking about the effect on the college, but what has impressed me most is the effect on the sophomore society men themselves. (book=stover-at-yale&ch=17&p=57)
- P: The biggest thing we can do is to reflect the nation, to be the inspiration of the democracy of the country, to be alive to the fight among the people for real political independence. (book=stover-at-yale&ch=17&p=64)
- S: Never drink to excess—understand. You beginning college—school of character—hold on yourself—lead a good life—self-control’s the great thing—take it from me—understand? (book=stover-at-yale&ch=19&p=154)
- S: Always manage get home. That’s the point, that’s it—see? (book=stover-at-yale&ch=20&p=113)

## Strong Poison, Dorothy L. Sayers (1930): 2 kept of 14

- S: There are five months between the quarrel and the death, and four months between the first illness and the death, and you may think that there is some significance in these dates. (book=strong-poison&ch=1&p=38)
- P: Especially where the parties are husband and wife, or have lived together as husband and wife, there are likely to be passionate feelings which may tend to crimes of violence in persons with inadequate moral standards and of unbalanced mind. (book=strong-poison&ch=1&p=48)
- K, cut: A person who can believe all the articles of the Christian faith is not going to boggle over a trifle of adverse evidence. ([book=strong-poison&ch=3&p=9](/read/?book=strong-poison&ch=3&p=9); from: A person who can believe all the articles of the Christian faith is not going to boggle over a trifle of adverse evidence. But we can never hope for a whole jury box full of ecclesiastical diehards. How about the other woman and the man?)
- S: Lots of people go off the rails a bit—no real harm in ’em at all. Just can’t see eye to eye with the older people. It generally wears off in time. Nobody really to blame. (book=strong-poison&ch=5&p=12)
- S: Nothing whatever. There has never been any money in our family, Lord Peter, nor yet in my wife’s. (book=strong-poison&ch=5&p=49)
- S: Nothing must interfere with the expansion of my friend the genius. (book=strong-poison&ch=7&p=70)
- S: Never mind about saying goodbye. Nobody marks you. It’s good luck about Sylvia, because she’ll be at home and can’t escape us, I sometimes wish they’d all sprain their ankles. And yet, you know, nearly all those people are doing very good work. (book=strong-poison&ch=7&p=149)
- S: All the same, the women are just as bad, or they wouldn’t put up with it. Thank Heaven, I’ve never borrowed and never lent—except to women, and they pay back. (book=strong-poison&ch=7&p=214)
- K: Nothing goes so well with a hot fire and buttered crumpets as a wet day without and a good dose of comfortable horrors within. The heavier the lashing of the rain and the ghastlier the details, the better the flavour seems to be. ([book=strong-poison&ch=8&p=1](/read/?book=strong-poison&ch=8&p=1))
- P: A wretched life—dragging on like that, a misery to herself and everybody else. It always seems to me a cruel thing that one may not put these poor old people out of the way, as one would a favourite animal—but the law will not let us be so merciful. (book=strong-poison&ch=9&p=88)
- F: All the people one hates most gathered together in the name of goodwill and all that. (book=strong-poison&ch=11&p=41)
- S: There is a limit to the number of eggs which can be spun by human hands. One day an egg slipped and smashed—then another—then a whole omelette of eggs. (book=strong-poison&ch=12&p=2)
- S: Nothing would happen. Bunter would come in, unmoved and unsurprised, would sweep up the debris in a dustpan, would prescribe a hot bath and massage. And next day a new mirror would be ordered, because people would come in and ask questions, and civilly regret the accidental damage to the old one. (book=strong-poison&ch=14&p=10)
- S: Never mind. Let’s have it. Who wills the end, wills the means. (book=strong-poison&ch=19&p=174)

## Styrbiorn the Strong, E. R. Eddison (1926): 1 kept of 3

- X: (not listed)
- K: There is but one way for a man, and that is to remember that none may avoid his fate. This is to a man as the due ballast to the ship, which maketh the vessel indeed loom somewhat deeper, but keepeth it from tossing too lightly upon the uncertain waters. ([book=styrbiorn-the-strong&ch=5&p=43](/read/?book=styrbiorn-the-strong&ch=5&p=43))
- S: Men of lore will tell thee that adulterers when they come to die must wander in streams of venom, at the strand of corpses remote from the sun, in that castle which is woven of the spines of snakes. (book=styrbiorn-the-strong&ch=10&p=18)

## Summer, Edith Wharton (1917): 0 kept of 1

- S: There are things it is hard to explain, much less to justify; but your generosity makes everything easier. (book=summer&ch=14&p=80)

## Sunshine Sketches of a Little Town, Stephen Leacock (1912): 1 kept of 12

- F: Not that the little town is always gay or always bright in the sunshine. There never was such a place for changing its character with the season. Dark enough and dull it seems of a winter night, the wooden sidewalks creaking with the frost, and the lights burning dim behind the shop windows. (book=sunshine-sketches-of-a-little-town&ch=0&p=24)
- S: All day in the street you could hear men talking of veins, and smelters and dips and deposits and faults—the town hummed with it like a geology class on examination day. (book=sunshine-sketches-of-a-little-town&ch=1&p=30)
- S: Jeff has to work pretty late, but that’s nothing—nothing at all, if you’ve worked hard all your lifetime. (book=sunshine-sketches-of-a-little-town&ch=1&p=106)
- S: There is in it all the new life of the land of the silent pine and the moving waters. (book=sunshine-sketches-of-a-little-town&ch=2&p=4)
- P: In the morning everybody is so restless and animated and moves to and fro all over the boat and asks questions. But coming home, as the afternoon gets later and the sun sinks beyond the hills, all the people seem to get so still and quiet and drowsy. (book=sunshine-sketches-of-a-little-town&ch=2&p=93)
- K: Death, you know, to the clergy is a different thing from what it is to us. ([book=sunshine-sketches-of-a-little-town&ch=3&p=16](/read/?book=sunshine-sketches-of-a-little-town&ch=3&p=16))
- S: In the city it is all different. To the onlooker, at any rate, a fire is only a spectacle, nothing more. Everything is arranged, organized, certain. (book=sunshine-sketches-of-a-little-town&ch=5&p=31)
- S: Card playing, after all, is a slow business, unless you put money on it, and, besides, if you are in a bank and are handling money all day, gambling has a fascination. (book=sunshine-sketches-of-a-little-town&ch=6&p=57)
- S: You think it doesn’t matter, that honesty and kindliness of heart are all that counts. That only shows that you have never known some of the bitterest feelings of people less fortunate than yourself. (book=sunshine-sketches-of-a-little-town&ch=7&p=55)
- S: All of this must have happened at about three o’clock in the night. (book=sunshine-sketches-of-a-little-town&ch=8&p=57)
- S: There are speakers there, lots of them that can talk two or three hours at a stretch, but the old war horse could beat them all. (book=sunshine-sketches-of-a-little-town&ch=9&p=42)
- S: All those people that are crowding into it with golf clubs, and wearing knickerbockers and flat caps, would deceive anybody. That crowd of suburban people going home on commutation tickets and sometimes standing thick in the aisles, those are, of course, not Mariposa people. (book=sunshine-sketches-of-a-little-town&ch=11&p=14)

## Suspense, Joseph Conrad (1925): 1 kept of 7

- F: All I can do is to give you all the room. (book=suspense-conrad&ch=0&p=73)
- S: For wouldn’t a ghost be a thing of spirit, a man’s soul itself made restless by grief or love, or remorse or anger? Such are the stories that one hears. But the old hermit of the plain, of whom I spoke, assured me that the dead are too glad to be done with life to make trouble on earth. (book=suspense-conrad&ch=0&p=114)
- K: Gluttony is an odious vice, but an ambition to dine well is about the only one which can be indulged at no cost to one’s fellow men. ([book=suspense-conrad&ch=4&p=54](/read/?book=suspense-conrad&ch=4&p=54))
- S: The world is full of vanities and scandals, rumours of conspiracies. Very poor stuff. I don’t know any of those people the papers mention every day. (book=suspense-conrad&ch=7&p=17)
- S: There is something in me that does not appeal to the people with whom I live. My father, of course, loves me; but that is not quite the same thing. Your father, I believe, sympathized with the child and I am touched to see that the son seems to understand something of the woman; of an almost old woman. (book=suspense-conrad&ch=9&p=17)
- S: Never mind, a man like me can be master under any reign. (book=suspense-conrad&ch=10&p=44)
- S: It is not so easy at this time to get rid of a travelling carriage. Nor yet to have an opportunity to hire a dependable man with four good horses if you want to go by land. I mean at a time like this when anything may happen any day. (book=suspense-conrad&ch=12&p=31)

## Swallows and Amazons, Arthur Ransome (1930): 2 kept of 6

- S: We will keep it burning, all our lives, and then our children, and then their children. It’ll be like the fire in a savage temple that never goes out at all. (book=swallows-and-amazons&ch=14&p=12)
- K: It is never safe to say that nothing more can happen. ([book=swallows-and-amazons&ch=19&p=63](/read/?book=swallows-and-amazons&ch=19&p=63))
- K: There is nothing like sea-room to cheer a sailor’s heart. ([book=swallows-and-amazons&ch=20&p=68](/read/?book=swallows-and-amazons&ch=20&p=68))
- S: No one knows we’re here. We’re supposed to be in bed. And we must get home in time to get up for breakfast when we’re called. (book=swallows-and-amazons&ch=21&p=73)
- S: Mother had a party last night at home, and there are people coming today, you know, the sort of people we have to be best-frocked for. So the only thing was to have the war last night. (book=swallows-and-amazons&ch=21&p=85)
- S: The mate meant, don’t waste time. We won’t waste time, but looking for treasure you never can tell to a year or two. We must face our dangers. We must keep together. (book=swallows-and-amazons&ch=27&p=39)

## Tarzan and the Golden Lion, Edgar Rice Burroughs (1923): 0 kept of 5

- G: (not listed)
- S: To be always fearing, then, would not avert it, and would make life miserable. We shall go the short way, then, and perhaps we shall see enough to make the risk well worth while. (book=tarzan-and-the-golden-lion&ch=7&p=56)
- S: No, sir, we’ve lost, and all we can do is to get out of the country, and thank our lucky stars if we manage to get out alive. The ape-man will watch us. (book=tarzan-and-the-golden-lion&ch=9&p=98)
- S: It is a good plan, Bwana, but we cannot do it, because we have nothing with which to pay our porters. (book=tarzan-and-the-golden-lion&ch=14&p=4)
- S: There is but one hope, and that is in flight. You and the white men must escape into the jungle. (book=tarzan-and-the-golden-lion&ch=14&p=64)

## Tarzan and the Jewels of Opar, Edgar Rice Burroughs (1916): 1 kept of 4

- P: In the clash of arms, in the battle for survival, amid hunger and death and danger, in the face of God as manifested in the display of Nature’s most terrific forces, is born all that is fine stand best in the human heart and mind. (book=tarzan-and-the-jewels-of-opar&ch=1&p=31)
- S: It is not necessary that we both return for the gold. You shall go north with the woman, carrying a letter to a friend of mine who is always in touch with the best markets for such merchandise, while I return for the gold. (book=tarzan-and-the-jewels-of-opar&ch=9&p=24)
- K: Death is no great adventure to the jungle bred who walk hand-in-hand with the grim specter by day and lie down at his side by night through all the years of their lives. ([book=tarzan-and-the-jewels-of-opar&ch=12&p=33](/read/?book=tarzan-and-the-jewels-of-opar&ch=12&p=33))
- S: It is romance which lures men to lead wild lives of outlawry and crime. The ruse will succeed—never fear. (book=tarzan-and-the-jewels-of-opar&ch=20&p=37)

## Tarzan, Lord of the Jungle, Edgar Rice Burroughs (1928): 2 kept of 5

- K: Man, who holds the unique distinction among created things of making war on all living creatures, even to his own kind. Man, the ruthless; man, the pitiless; man, the most hated living organism that Nature has evolved. ([book=tarzan-lord-of-the-jungle&ch=0&p=1](/read/?book=tarzan-lord-of-the-jungle&ch=0&p=1))
- S: There is no other in all the jungle who could do that. This white man is a bad master. There is one other white man with him. (book=tarzan-lord-of-the-jungle&ch=3&p=66)
- S: Always in my heart has been the hope of returning to the mountains of my own country, to the house of my father. I love my own people, Tabo. (book=tarzan-lord-of-the-jungle&ch=9&p=106)
- S: As far back as goes the memory of man or the tales of our fathers and our fathers’ fathers it is known that many men have entered the forbidden valley, and it is also known that no man has ever come out of it. (book=tarzan-lord-of-the-jungle&ch=11&p=10)
- K: In utter darkness and in utter silence there is no time, for there is no means by which one may compute the passage of time. ([book=tarzan-lord-of-the-jungle&ch=21&p=2](/read/?book=tarzan-lord-of-the-jungle&ch=21&p=2))

## Tarzan the Terrible, Edgar Rice Burroughs (1921): 1 kept of 8

- S: Nothing, however, could have been farther from the truth than such an assumption since every muscle in the ape-man’s giant frame obeyed the dictates of the cunning mind that long experience had trained to meet every exigency of such an encounter. (book=tarzan-the-terrible&ch=1&p=15)
- K: In all jungles lies death, for life and death go hand in hand and where life teems death reaps his fullest harvest. ([book=tarzan-the-terrible&ch=5&p=51](/read/?book=tarzan-the-terrible&ch=5&p=51))
- S: Wherever we go it will follow and always it will be ready at the foot of each tree when we would descend. It will never give us up. (book=tarzan-the-terrible&ch=5&p=92)
- S: Always is the palace of Ko-tan filled with rumors, but how much fact and how much fancy how may a woman of the palace know? (book=tarzan-the-terrible&ch=9&p=83)
- S: Nothing very useful to you or me, perhaps; but nothing useless to the savage life of the ape-man. (book=tarzan-the-terrible&ch=19&p=18)
- S: It is a savage country, but we have crossed it once and we can cross it again. (book=tarzan-the-terrible&ch=20&p=42)
- S: The only hope we have lies in that little brain more than in us. (book=tarzan-the-terrible&ch=21&p=15)
- P: Never is a warrior loath to be relieved of sentry duty. (book=tarzan-the-terrible&ch=22&p=12)

## Tarzan the Untamed, Edgar Rice Burroughs (1920): 1 kept of 6

- S: Dango might have charged sooner but for the savage growls of the ape-man—growls which, coming from human lips, raised a question and a fear in the hyena’s heart. (book=tarzan-the-untamed&ch=2&p=16)
- S: It is a terrible thing which filled the hearts of our soldiers with terror, for it flew over our camps at night and dropped bombs upon us. (book=tarzan-the-untamed&ch=8&p=36)
- S: There is only a brief period of pain before you lose consciousness. I have seen it many times before. It is as good a way to go as another. We must die sometime. (book=tarzan-the-untamed&ch=9&p=23)
- S: All that I can hope for now, all that I ask for, is a speedy fulfillment of the death sentence. (book=tarzan-the-untamed&ch=14&p=29)
- K: There can be no bravery where there is no fear. A child might walk into a lion’s den, but it would take a very brave man to go to its rescue. ([book=tarzan-the-untamed&ch=14&p=31](/read/?book=tarzan-the-untamed&ch=14&p=31))
- S: You are all dressed as are the people of this wicked city so perhaps we may pass unnoticed, but at the gate it will be a different matter, for none is permitted to leave the city at night. (book=tarzan-the-untamed&ch=22&p=46)

## Ten Days That Shook the World, John Reed (1919): 0 kept of 7

- S: Russia is a great power. Russia will remain a great power, whatever happens. We must all defend her, we must show that we are defenders of a great ideal, and children of a great power. (book=ten-days-that-shook-the-world&ch=1&p=39)
- S: In all the barracks meetings every night, and all day long interminable hot arguments. (book=ten-days-that-shook-the-world&ch=1&p=160)
- F: The time will come when your surrendered life will count / That time is near; when tyranny falls the people will rise, great and free! (book=ten-days-that-shook-the-world&ch=4&p=141)
- S: The men who began their stroke of treachery in the night, who have suppressed the newspapers, will not keep the country in ignorance long. The country will know the truth! (book=ten-days-that-shook-the-world&ch=5&p=32)
- S: All the necessary orders have been given to crush mercilessly the counterrevolutionary attempt against the people and its conquests. (book=ten-days-that-shook-the-world&ch=6&p=76)
- S: All that night the commission wrangled, and all the next day, and the next night. (book=ten-days-that-shook-the-world&ch=7&p=84)
- S: All workers’ movements in the past have been defeated. But the present movement is international, and that is why it is invincible. (book=ten-days-that-shook-the-world&ch=11&p=120)

## That Affair Next Door, Anna Katharine Green (1897): 0 kept of 2

- S: Is a momentary display of spirit on the part of a young man of doubtful principles, enough to make you forget the dictates of good sense which have always governed you up to this time? (book=that-affair-next-door&ch=15&p=33)
- S: The world, and by that I mean both good people and bad, will believe all this. (book=that-affair-next-door&ch=32&p=80)

## The Able McLaughlins, Margaret Wilson (1923): 0 kept of 2

- S: There is always a place for you, whatever you elect to do. (book=the-able-mclaughlins&ch=6&p=46)
- P: There are those who say a man owning eight hundred and forty acres of land should be happy. (book=the-able-mclaughlins&ch=11&p=0)

## The Adventures of Sally, P. G. Wodehouse (1922): 3 kept of 6

- K: The world of the theatre is simply a large nursery and its inhabitants children who readily become fretful if anything goes wrong. ([book=the-adventures-of-sally&ch=15&p=12](/read/?book=the-adventures-of-sally&ch=15&p=12))
- S: A man in my position can always command money for a new venture. (book=the-adventures-of-sally&ch=24&p=18)
- K: All the unhappy marriages come from the husband having brains. What good are brains to a man? ([book=the-adventures-of-sally&ch=24&p=72](/read/?book=the-adventures-of-sally&ch=24&p=72))
- S: Always pleasant and always smiling, and never anything but the lady. (book=the-adventures-of-sally&ch=34&p=7)
- S: Nobody can understand it. Girl’s simply after your money. Anyone can see that. (book=the-adventures-of-sally&ch=35&p=37)
- K: Nothing is harder than to know what to do next when defied. ([book=the-adventures-of-sally&ch=35&p=54](/read/?book=the-adventures-of-sally&ch=35&p=54))

## The American Senator, Anthony Trollope (1877): 6 kept of 29

- S: It is not surrounded by beauty of scenery strong enough to bring tourists and holiday travellers. There is no cathedral there to form, with its bishops, prebendaries, and minor canons, the nucleus of a clerical circle. It manufactures nothing specially. (book=the-american-senator&ch=0&p=2)
- S: There is a lawn, at the back, with gravel walks round it; but it is only a small lawn; and then divided from the lawn by a ha-ha fence, is the park. The place, too, has that sad look which always comes to a house from the want of a tenant. (book=the-american-senator&ch=1&p=33)
- K: Everybody from whom work is expected should be paid. Then the work will be done, or those who pay will know the reason why. ([book=the-american-senator&ch=8&p=39](/read/?book=the-american-senator&ch=8&p=39))
- S: A man may wish to have a little conversation with a very old friend without being interrupted, and yet not be grand. (book=the-american-senator&ch=14&p=39)
- S: All we can hope here is that one poor man may have an act of justice done him though in seeking for it he has to struggle against so wealthy a magnate as Lord Rufford. (book=the-american-senator&ch=18&p=11)
- S: It may be that England is a country in which a poor man should not attempt to hold a few acres of land. (book=the-american-senator&ch=18&p=19)
- S: The gentlemen have so much to say about hunting which nobody can understand! But now this delightful man has scattered poison all over the country there is something that comes home to our understanding. (book=the-american-senator&ch=20&p=17)
- K: I never like to talk about any pleasure because it always vanishes as soon as it has come;—and when it has been real pleasure it never comes back again. ([book=the-american-senator&ch=23&p=38](/read/?book=the-american-senator&ch=23&p=38))
- P: A man likes sometimes to be sure how the land lies. (book=the-american-senator&ch=23&p=53)
- S: Of course it’s all very nice. What’s the good of going on in that way? What a shame it is that a man like that should have so much and that a girl like me should have nothing at all. (book=the-american-senator&ch=24&p=73)
- S: It is not only that. That is reasonable enough and you ought to go. Mamma would say nothing more about that—if you would make up your mind to one thing. (book=the-american-senator&ch=25&p=22)
- S: Young women should be quiet and wait till they’re sought after. But here is a young man seeking you whom we all like and approve. A good house is a very good thing when it’s fairly come by. (book=the-american-senator&ch=25&p=24)
- S: Never mind, Mr. Green. If you’ll take the opinion of a good deal older man than yourself and one who has perhaps worked harder, you’ll understand that there’s no knowledge got so thoroughly as that for which a man pays. (book=the-american-senator&ch=27&p=50)
- S: There is nothing in England more ugly or perhaps more comfortable. It stands in a huge park which, as it is quite flat, never shows its size and is altogether unattractive. (book=the-american-senator&ch=35&p=11)
- S: Nothing on earth so jolly if your pastors and masters and all that will let you. (book=the-american-senator&ch=36&p=11)
- S: Ladies always like to see a meet, and perhaps we could make a party. If not we must put a good face on it and go in anything we can get. (book=the-american-senator&ch=36&p=29)
- S: It is a matter in which a man must not tell the truth. (book=the-american-senator&ch=44&p=50)
- S: Nothing more that is material. Of course one cannot tell it all down to each mawkish word of humbugging sentiment. (book=the-american-senator&ch=44&p=56)
- S: It is the falsest, the most impudent, and the most scandalous letter that a man ever wrote to a woman. (book=the-american-senator&ch=48&p=39)
- P: Women can always do that kind of thing if they choose. (book=the-american-senator&ch=55&p=56)
- K: There are times in one’s life in which the absence of all savour seems to be sufficient for life in this world. ([book=the-american-senator&ch=58&p=9](/read/?book=the-american-senator&ch=58&p=9))
- S: It is a great deal, Larry, but not enough;—not enough to bring together a man and woman as husband and wife. (book=the-american-senator&ch=58&p=23)
- K: A man’s courage lies in his heart;—but if his heart is broken where will his courage be then? ([book=the-american-senator&ch=58&p=48](/read/?book=the-american-senator&ch=58&p=48))
- S: I shall always watch you. I shall always love you—always—always—always. (book=the-american-senator&ch=58&p=57)
- K: As far as I know the world a man is always more prone to be led in such matters by a woman than by another man. ([book=the-american-senator&ch=59&p=21](/read/?book=the-american-senator&ch=59&p=21))
- K: There are for most of us moments of unhappiness in which we are tempted by our misery to think that we are relieved at any rate from the burden of caution, because nothing that can occur to us can make us worse than we are. ([book=the-american-senator&ch=65&p=39](/read/?book=the-american-senator&ch=65&p=39))
- P: A man who goes into trade and loses by it, cannot be doing good to himself or to others. (book=the-american-senator&ch=67&p=40)
- S: Mary has been looking about the house and learning her duty already. She’ll be able to have every bedstead and every chair by heart, which is an advantage ladies seldom possess. (book=the-american-senator&ch=70&p=54)
- S: It is the doctrine by which you should regulate everything you do and every word you utter. (book=the-american-senator&ch=72&p=25)

## The Autobiography of Ma-Ka-Tai-Me-She-Kia-Kiak, or Black Hawk, Black Hawk (1833): 3 kept of 8

- K: The whites may do wrong all their lives, and then if they are sorry for it when about to die, all is well, but with us it is different. We must continue to do good throughout our lives. ([book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=234](/read/?book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=234))
- K: There is no place like that where the bones of our forefathers lie to go to when in grief. ([book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=247](/read/?book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=247))
- S: A part of our old men and women go to the lead mines to make lead, and the remainder of our people start to fish and get meat stuff. Everyone leaves the village and remains away about forty days. (book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=262)
- S: All leave our encampment and appoint a place to meet on the Mississippi, so that we may return together to our village in the spring. We always spend our time pleasantly at the sugar camp. (book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=280)
- S: We have never sold our country. We never received any annuities from our American father, and we are determined to hold on to our village. (book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=382)
- S: The great road over the mountains will bear no comparison to it, although it has given the white people much trouble to make. (book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=558)
- K: It has always been our custom to receive all strangers that come to our village or camps in time of peace on terms of friendship, to share with them the best provisions we have, and give them all the assistance in our power. ([book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=622](/read/?book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=0&p=622))
- F: Whatever of truth this story may contain we cannot say, and it may be no one knows. (book=the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk&ch=2&p=8)

## The Avenger, Edgar Wallace (1926): 2 kept of 4

- S: The newspapers have carefully observed, and every newspaper manager in the country has promised to notify us the moment such an advertisement is inserted. But there has been no ad of any suspicious character. (book=the-avenger&ch=22&p=10)
- K: Life is largely made up of little things, but perspective in human affairs is not a gift common to youth. ([book=the-avenger&ch=24&p=0](/read/?book=the-avenger&ch=24&p=0))
- K: Men who are worth knowing require something more than beauty. ([book=the-avenger&ch=24&p=15](/read/?book=the-avenger&ch=24&p=15))
- F: Not if your sense of values hasn’t got all tangled up, and you ascribe to him virtues which are not virtues—unless duty is a virtue—and confuse that which is great with that which is terrible. (book=the-avenger&ch=38&p=35)

## The Bellamy Trial, Frances Noyes Hart (1927): 1 kept of 5

- S: All the obviously undesirables are weeded out, so it saves an enormous amount of time. (book=the-bellamy-trial&ch=0&p=86)
- S: Never mind that. I only want the facts that are in your actual knowledge. (book=the-bellamy-trial&ch=1&p=299)
- S: Never loved anyone else? Never in all your life? What is this that you have done? (book=the-bellamy-trial&ch=3&p=662)
- K: It is not the gold that we hold in our hands that is a menace and a curse, gentlemen—not the shining counters that we may change for joy and beauty and health and mercy—it is the cold metal that has grown into our hearts. ([book=the-bellamy-trial&ch=6&p=309](/read/?book=the-bellamy-trial&ch=6&p=309))
- S: It seems strange that still we who bear that name should rise to the old familiar sunlight and sleep by the old familiar starlight; that bread should still be good to us, and flowers sweet; that we should say good morning and good night in voices that no man shudders to hear. (book=the-bellamy-trial&ch=7&p=471)

## The books of the batch that gave no candidate

The finder proposed nothing from these: no line scored high enough to read (`MIN_SCORE`), or the book is a collection or a translation set aside above.

`a-tangled-tale`, `alice-in-wonderland`, `allan-quatermain-stories`, `fred-gross-stories`, `henry-vi-part-i`, `how-to-tell-the-birds-from-the-flowers-and-other-woodcuts`, `hunting-for-hidden-gold`, `maiwas-revenge`, `our-american-cousin`, `our-baseball-club-and-how-it-won-the-championship`, `perishable-goods`, `poetry-lardner`, `poetry-lowell`, `short-plays-synge`, `simon`, `tarzan-and-the-ant-men`, `terror-keep`, `the-airlords-of-han`, `the-alchemist-jonson`, `the-amateur-cracksman`.
