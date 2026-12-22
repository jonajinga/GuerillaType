# Quote copyright audit

I checked all 441 quotes in `src/data/quotes.json` on 1 November 2026 against United States law as of that date. A work first published in 1930 or earlier is in the public domain; a work first published in 1931 or later is not, unless it is a work of the US government made in an official capacity, such as a president's inaugural address. A translation has its own copyright, so a line by Seneca or Lao Tzu counts as free only when its English comes from a translation published in 1930 or earlier. The result: 204 to remove, 40 to check and 197 to keep. Every count here is computed from the tables below. Fair use would probably cover any single short line, but these verdicts use the stricter public-domain rule; for every line under Remove, fair use is the only defense.

**Outcome, 8 November 2026.** The owner: "Remove the 204, check the 40." All 204 under Remove are off the site, and so are 38 of the 40 under Check, whose wording I could not trace to a print of 1930 or earlier; the two that stay are under Kept after checking, with the print that keeps each. The 242 ids are in `src/data/quotes-removed.json`, which `scripts/apply-quote-removals.mjs` applies to `src/data/quotes.json` and to `src/_redirects` (each removed quote's page goes to `/quotes/?gone=1`, which says the quote is no longer on the site). `npm run quotes` holds the list, this file and the corpus together. The tables below are the audit as it was made; a quote listed under Keep is still on the site.

How I judged:

- **Dates.** A letter, diary or notebook counts from the year it was first printed, not the year it was written. I did not look up copyright renewals, so a few US works from 1931 to 1963 under Remove may in fact be free; the rule treats them as protected. Two 1931 items (Gandhi and T. S. Eliot) should be free on 1 January 2027.
- **Translations.** I compared the English wording with the old translations themselves, mostly the texts on Project Gutenberg, Wikisource and the Internet Archive. If the wording matches a modern translation (one first published in 1931 or later), it is under Remove. If I could not find its translator, it is under Check, with the old wording that would make it safe. A word-for-word rendering of a line of a few words is under Keep, since so few words leave nothing to protect.
- **Reworded lines.** A light rewording of an old English source by the same writer is under Keep, with the original noted. A later, unsigned rewording of an old saying, whose own origin is unknown, is under Check.
- **Attribution.** The tables give the real source where the corpus names the wrong person or where the line is better known under another name. Origins of disputed lines come mostly from the Quote Investigator, Wikiquote and wist.info.

## Remove

204 quotes. The wording comes from a work first published in 1931 or later, or from a modern translation, and is not a US government work.

| id | Author | Quote | Source and year | Reason |
|---|---|---|---|---|
| `q-rich-honor` | Adrienne Rich | Lying is done with words and also with silence. | "Women and Honor: Some Notes on Lying," 1975 | After 1930. |
| `q-drucker-future` | Alan Kay | The best way to predict the future is to create it. | Alan Kay, Xerox PARC, 1971, printed later | After 1930. Also credited to Peter Drucker. |
| `q-camus-rock` | Albert Camus | One must imagine Sisyphus happy. | The Myth of Sisyphus, 1942; trans. Justin O'Brien, 1955 | Work and translation both after 1930. |
| `q-camus-summer` | Albert Camus | In the depth of winter, I finally learned that within me there lay an ... | "Return to Tipasa," 1952 (reworded) | After 1930. |
| `q-camus-rebel` | Albert Camus | I rebel; therefore we exist. | The Rebel, 1951; trans. Anthony Bower, 1953 | After 1930. |
| `q-camus-absurd` | Albert Camus | There is but one truly serious philosophical problem, and that is suicide. | The Myth of Sisyphus, 1942; trans. O'Brien, 1955 | After 1930. |
| `q-albert-camus-the-struggle-itself-toward-the-heights-i` | Albert Camus | The struggle itself toward the heights is enough to fill a man's heart. | The Myth of Sisyphus, 1942; trans. O'Brien, 1955 | After 1930. |
| `q-shoulders-giants-3` | Albert Einstein | The important thing is not to stop questioning. | LIFE, 2 May 1955 ("Old Man's Advice to Youth") | First published 1955. |
| `q-einstein-curious` | Albert Einstein | I have no special talents. I am only passionately curious. | Letter to Carl Seelig, 11 March 1952 | After 1930. |
| `q-einstein-bicycle` | Albert Einstein | Life is like riding a bicycle. To keep your balance, you must keep moving. | Letter to his son Eduard, 1930, in Walter Isaacson's translation, 2007 | The English is a modern translation of a letter printed long after 1930. |
| `q-albert-einstein-try-not-to-become-a-man-of-success-but-r` | Albert Einstein | Try not to become a man of success, but rather try to become a man of value. | LIFE, 2 May 1955 | After 1930. |
| `q-albert-einstein-pure-mathematics-is-in-its-way-the-poetr` | Albert Einstein | Pure mathematics is, in its way, the poetry of logical ideas. | Letter on Emmy Noether, New York Times, May 1935 | Published 1935. |
| `q-huxley-experience` | Aldous Huxley | Experience is not what happens to you; it's what you do with what happens to ... | Texts and Pretexts, 1932 | Published 1932. |
| `q-huxley-time` | Aldous Huxley | There is only one corner of the universe you can be certain of improving, and ... | Time Must Have a Stop, 1944 | Published 1944. |
| `q-walker-purple` | Alice Walker | I think it pisses God off if you walk by the color purple in a field somewhere ... | The Color Purple, 1982 | After 1930. |
| `q-ana-s-nin-we-dont-see-things-as-they-are-we-see-th` | Anaïs Nin | We don't see things as they are, we see them as we are. | Seduction of the Minotaur, 1961 | After 1930. Nin credits the Talmud, but the wording is hers. |
| `q-ana-s-nin-life-shrinks-or-expands-in-proportion-to` | Anaïs Nin | Life shrinks or expands in proportion to one's courage. | The Diary of Anaïs Nin, vol. 3, 1969 | After 1930. |
| `q-anne-frank-how-wonderful-it-is-that-nobody-need-wai` | Anne Frank | How wonderful it is that nobody need wait a single moment before starting to ... | The Diary of a Young Girl, 1947; English 1952 | After 1930. |
| `q-anne-frank-whoever-is-happy-will-make-others-happy-` | Anne Frank | Whoever is happy will make others happy too. | The Diary of a Young Girl, 1947; English 1952 | After 1930. |
| `q-anne-frank-think-of-all-the-beauty-still-left-aroun` | Anne Frank | Think of all the beauty still left around you and be happy. | The Diary of a Young Girl, 1947; English 1952 | After 1930. |
| `q-clarke-magic` | Arthur C. Clarke | Any sufficiently advanced technology is indistinguishable from magic. | Profiles of the Future, 1962 and 1973 | After 1930. |
| `q-clarke-imagination` | Arthur C. Clarke | The only way of discovering the limits of the possible is to venture a little ... | Profiles of the Future, 1962 | After 1930. |
| `q-lorde-tools` | Audre Lorde | The master's tools will never dismantle the master's house. | 1979 talk, printed in Sister Outsider, 1984 | After 1930. |
| `q-skinner-shaping` | B. F. Skinner | A failure is not always a mistake; it may simply be the best one can do under ... | Skinner; his books date from 1938 on | After 1930. |
| `q-peter-drucker-management-is-doing-things-right-leaders` | Bennis and Nanus | Management is doing things right; leadership is doing the right things. | Warren Bennis and Burt Nanus, Leaders, 1985 | After 1930. Also credited to Peter Drucker. |
| `q-russell-fanatic` | Bertrand Russell | Do not feel absolutely certain of anything. | "A Liberal Decalogue," New York Times Magazine, 1951 | After 1930. |
| `q-bertrand-russell-to-conquer-fear-is-the-beginning-of-wisd` | Bertrand Russell | To conquer fear is the beginning of wisdom. | Unpopular Essays, 1950 | After 1930. |
| `q-bertrand-russell-three-passions-simple-but-overwhelmingly` | Bertrand Russell | Three passions, simple but overwhelmingly strong, have governed my life: the ... | Autobiography, 1967 | After 1930. |
| `q-bruce-lee-be-water-my-friend` | Bruce Lee | Be water, my friend. | Longstreet (television), 1971 | After 1930. |
| `q-bruce-lee-a-goal-is-not-always-meant-to-be-reached` | Bruce Lee | A goal is not always meant to be reached, it often serves simply as something ... | Bruce Lee's notes, printed after 1973 | After 1930. |
| `q-buddha-better-than-a-thousand-hollow-words-is-o` | Buddha | Better than a thousand hollow words is one word that brings peace. | Dhammapada 100, trans. Thomas Byrom, 1976 | Modern translation. Max Müller (1881) is free but reads differently. |
| `q-c-s-lewis-friendship-is-born-at-that-moment-when-o` | C.S. Lewis | Friendship is born at that moment when one person says to another, 'What! You ... | The Four Loves, 1960 | After 1930. |
| `q-carl-jung-knowing-your-own-darkness-is-the-best-me` | Carl Jung | Knowing your own darkness is the best method for dealing with the darknesses of ... | Letter, 1937, in Letters, 1973 | After 1930. |
| `q-carl-jung-where-love-rules-there-is-no-will-to-pow` | Carl Jung | Where love rules, there is no will to power; and where power predominates ... | Two Essays, Collected Works vol. 7, trans. R. F. C. Hull, 1953 | Modern translation; not in the 1928 Baynes edition. |
| `q-carl-jung-the-shoe-that-fits-one-person-pinches-an` | Carl Jung | The shoe that fits one person pinches another; there is no recipe for living ... | Modern Man in Search of a Soul, trans. Dell and Baynes, 1933 | Published 1933. |
| `q-rogers-good` | Carl Rogers | The good life is a process, not a state of being. It is a direction not a ... | On Becoming a Person, 1961 | After 1930. |
| `q-carl-rogers-the-only-person-who-is-educated-is-the-o` | Carl Rogers | The only person who is educated is the one who has learned how to learn and ... | Freedom to Learn, 1969 | After 1930. |
| `q-carl-rogers-what-i-am-is-good-enough-if-i-would-only` | Carl Rogers | What I am is good enough if I would only be it openly. | Rogers, 1960s or later | After 1930. |
| `q-carl-rogers-the-curious-paradox-is-that-when-i-accep` | Carl Rogers | The curious paradox is that when I accept myself just as I am, then I can ... | On Becoming a Person, 1961 | After 1930. |
| `q-sagan-pale-dot` | Carl Sagan | Look again at that dot. That's here. That's home. That's us. | Pale Blue Dot, 1994 | After 1930. |
| `q-sagan-extra-evidence` | Carl Sagan | Extraordinary claims require extraordinary evidence. | Cosmos (television), 1980 | After 1930; his wording of an older idea. |
| `q-sagan-candle` | Carl Sagan | Science is a way of thinking much more than it is a body of knowledge. | "Why We Need to Understand Science," Skeptical Inquirer, 1990 | After 1930. |
| `q-sagan-cosmos` | Carl Sagan | We are made of star-stuff. We are a way for the universe to know itself. | Cosmos, 1980 | After 1930. |
| `q-sagan-pale` | Carl Sagan | For small creatures such as we, the vastness is bearable only through love. | Contact, 1985 | After 1930. |
| `q-carl-sagan-we-are-made-of-star-stuff` | Carl Sagan | We are made of star-stuff. | The Cosmic Connection, 1973; Cosmos, 1980 | After 1930. |
| `q-carl-sagan-imagination-will-often-carry-us-to-world` | Carl Sagan | Imagination will often carry us to worlds that never were, but without it we go ... | Cosmos, 1980 | After 1930. |
| `q-carl-sagan-books-are-key-to-understanding-the-world` | Carl Sagan | Books are key to understanding the world. | Sagan; source not pinned | After 1930. |
| `q-carl-sagan-we-are-a-way-for-the-cosmos-to-know-itse` | Carl Sagan | We are a way for the cosmos to know itself. | Cosmos, 1980 | After 1930. |
| `q-carl-sandburg-time-is-the-coin-of-your-life-it-is-the-` | Carl Sandburg | Time is the coin of your life. It is the only coin you have, and only you can ... | Ralph McGill's column recalling Sandburg, 1959 or 1966 | After 1930. |
| `q-carl-sandburg-a-baby-is-gods-opinion-that-the-world-sh` | Carl Sandburg | A baby is God's opinion that the world should go on. | Remembrance Rock, 1948 | After 1930. |
| `q-angelou-treat` | Carl W. Buehner | I've learned that people will forget what you said, people will forget what you ... | Carl W. Buehner, in Richard Evans' Quote Book, 1971; this wording later, credited to Angelou | First published 1971 or later. Often misattributed to Angelou. |
| `q-hitchens-evidence` | Christopher Hitchens | What can be asserted without evidence can also be dismissed without evidence. | Slate, 2003; God Is Not Great, 2007 | After 1930. |
| `q-cicero-history` | Cicero | To be ignorant of what occurred before you were born is to remain always a ... | Orator 120, apparently H. M. Hubbell's Loeb translation, 1939 | Modern translation. Older versions are free, such as Yonge (1853): "not to know what happened before one was born, is to be a boy all one's life." |
| `q-theodore-roosevelt-the-more-you-read-the-more-things-you-wi` | Dr. Seuss | The more you read, the more things you will know. | Dr. Seuss, I Can Read with My Eyes Shut!, 1978 | After 1930. The id shows it was once filed under Theodore Roosevelt. |
| `q-e-e-cummings-to-be-nobody-but-yourself-in-a-world-whi` | E.E. Cummings | To be nobody but yourself in a world which is doing its best to make you ... | "A Poet's Advice to Students," 1955 | After 1930. |
| `q-eleanor-roosevelt-you-must-do-the-things-you-think-you-can` | Eleanor Roosevelt | You must do the things you think you cannot do. | You Learn by Living, 1960 | After 1930. |
| `q-ana-s-nin-and-the-day-came-when-the-risk-to-remain` | Elizabeth Appell | And the day came when the risk to remain tight in a bud was more painful than ... | Elizabeth Appell, John F. Kennedy University class schedule, 1979 | After 1930. Misattributed to Nin. |
| `q-dorothy-parker-the-cure-for-boredom-is-curiosity-there-` | Ellen Parr | The cure for boredom is curiosity. There is no cure for curiosity. | Ellen Parr, Reader's Digest, December 1980 | After 1930. Misattributed to Dorothy Parker. |
| `q-musk-impossible` | Elon Musk | When something is important enough, you do it even if the odds are not in your ... | Interview, 2000s | After 1930. |
| `q-dickinson-truth-slant` | Emily Dickinson | Tell all the truth but tell it slant. | First published in Bolts of Melody, 1945 | First published 1945, though written about 1868. |
| `q-emily-dickinson-the-truth-must-dazzle-gradually-or-every` | Emily Dickinson | The truth must dazzle gradually or every man be blind. | Same poem as "Tell all the truth," first published 1945 | First published 1945. |
| `q-buddha-holding-onto-anger-is-like-drinking-pois` | Emmet Fox | Holding onto anger is like drinking poison and expecting the other person to ... | Modern saying; Emmet Fox's books date from the 1930s and 1940s | No pre-1931 source. Misattributed to the Buddha. |
| `q-hemingway-iceberg` | Ernest Hemingway | The dignity of movement of an iceberg is due to only one-eighth of it being ... | Death in the Afternoon, 1932 | Published 1932. |
| `q-hemingway-bell` | Ernest Hemingway | But man is not made for defeat. A man can be destroyed but not defeated. | The Old Man and the Sea, 1952 | After 1930. |
| `q-ernest-hemingway-when-people-talk-listen-completely` | Ernest Hemingway | When people talk, listen completely. | "Monologue to the Maestro," Esquire, 1935 | Published 1935. |
| `q-fitzgerald-action` | F. Scott Fitzgerald | Action is character. | Notes for The Last Tycoon, 1941 | Published 1941. |
| `q-fitzgerald-decade` | F. Scott Fitzgerald | There are no second acts in American lives. | Notes for The Last Tycoon, 1941 | Published 1941. |
| `q-fitzgerald-soul` | F. Scott Fitzgerald | Show me a hero and I'll write you a tragedy. | The Crack-Up (notebooks), 1945 | Published 1945. |
| `q-kafka-cage` | Franz Kafka | A book must be the axe for the frozen sea inside us. | Letter to Oskar Pollak, 1904, first printed 1958; English translations later | Modern translation. |
| `q-kahlo-paint` | Frida Kahlo | I paint myself because I am so often alone and because I am the subject I know ... | Remark in Spanish, known from later biographies | No pre-1931 source; any English wording is a modern translation. |
| `q-nietzsche-abyss` | Friedrich Nietzsche | He who fights with monsters should look to it that he himself does not become a ... | Beyond Good and Evil, trans. R. J. Hollingdale, 1973 | The wording matches Hollingdale. Helen Zimmern (1907) is free: "He who fights with monsters should be careful lest he thereby become a monster. And if thou gaze long into an abyss, the abyss will also gaze into thee." |
| `q-nietzsche-monsters` | Friedrich Nietzsche | Whoever fights monsters should see to it that in the process he does not become ... | Beyond Good and Evil, trans. Walter Kaufmann, 1966 | Modern translation. Zimmern (1907) is free (see q-nietzsche-abyss). |
| `q-frankl-meaning` | Friedrich Nietzsche | Those who have a why to live, can bear with almost any how. | Frankl's rendering in Man's Search for Meaning, 1959 | The "why ... how" wording is Frankl's English. Ludovici's 1911 Nietzsche is free: "If a man knows the wherefore of his existence, then the manner of it can take care of itself." |
| `q-friedrich-nietzsche-he-who-has-a-why-to-live-for-can-bear-al` | Friedrich Nietzsche | He who has a why to live for can bear almost any how. | Frankl's rendering in Man's Search for Meaning, 1959 | Modern wording (see q-frankl-meaning). |
| `q-dostoevsky-suffer` | Fyodor Dostoevsky | The mystery of human existence lies not in just staying alive, but in finding ... | The Brothers Karamazov, trans. Andrew MacAndrew, 1970 | Modern translation. Garnett (1912) is free: "the secret of man's being is not only to live but to have something to live for." |
| `q-many-years-later` | Gabriel García Márquez | Many years later, as he faced the firing squad, Colonel Aureliano Buendia was ... | One Hundred Years of Solitude, 1967; trans. Gregory Rabassa, 1970 | Novel and translation both after 1930. |
| `q-marquez-write` | Gabriel García Márquez | What matters in life is not what happens to you but what you remember and how ... | Living to Tell the Tale, 2002 (reworded epigraph) | After 1930. |
| `q-marquez-solitude` | Gabriel García Márquez | There is always something left to love. | Lorraine Hansberry, A Raisin in the Sun, 1959 | Misattributed to García Márquez; it is Mama's line in Hansberry's play. Modern either way. |
| `q-shaw-progress` | George Bernard Shaw | Progress is impossible without change, and those who cannot change their minds ... | Everybody's Political What's What?, 1944 | Published 1944. |
| `q-orwell-control` | George Orwell | Who controls the past controls the future. Who controls the present controls ... | Nineteen Eighty-Four, 1949 | After 1930. |
| `q-orwell-doublethink` | George Orwell | Doublethink means the power of holding two contradictory beliefs in one's mind ... | Nineteen Eighty-Four, 1949 | After 1930. |
| `q-orwell-language` | George Orwell | If thought corrupts language, language can also corrupt thought. | "Politics and the English Language," 1946 | After 1930. |
| `q-orwell-pigs` | George Orwell | All animals are equal, but some animals are more equal than others. | Animal Farm, 1945 | After 1930. |
| `q-orwell-saint` | George Orwell | Saints should always be judged guilty until they are proved innocent. | "Reflections on Gandhi," 1949 | After 1930. |
| `q-orwell-1984-power` | George Orwell | If you want a picture of the future, imagine a boot stamping on a human face -- ... | Nineteen Eighty-Four, 1949 | After 1930. |
| `q-turing-machine` | Graham Moore | Sometimes it is the people no one imagines anything of who do the things that ... | The Imitation Game (film), 2014 | After 1930. Often misattributed to Alan Turing. |
| `q-arendt-banality` | Hannah Arendt | The sad truth is that most evil is done by people who never make up their minds ... | The Life of the Mind, 1978 | After 1930. |
| `q-arendt-totalitarian` | Hannah Arendt | Totalitarianism appeals to the very dangerous emotional needs of people who ... | Source not found; Arendt's books in English date from 1951 on | After 1930. |
| `q-arendt-action` | Hannah Arendt | Storytelling reveals meaning without committing the error of defining it. | Men in Dark Times, 1968 | After 1930. |
| `q-hannah-arendt-the-most-radical-revolutionary-will-beco` | Hannah Arendt | The most radical revolutionary will become a conservative the day after the ... | The New Yorker, 1970 | After 1930. |
| `q-isaac-asimov-those-people-who-think-they-know-everyth` | Harold Coffin | Those people who think they know everything are a great annoyance to those of ... | Harold Coffin, Saturday Evening Post, 1961, in other words; this wording later | After 1930. Misattributed to Asimov. |
| `q-helen-keller-life-is-either-a-daring-adventure-or-not` | Helen Keller | Life is either a daring adventure or nothing at all. | Let Us Have Faith, 1940 | Published 1940. |
| `q-henry-james-three-things-in-human-life-are-important` | Henry James | Three things in human life are important. The first is to be kind. The second ... | Leon Edel, Henry James: The Master, 1972 | First printed 1972, as remembered by James's nephew. |
| `q-emerson-deep` | Henry Stanley Haskins | What lies behind us and what lies before us are tiny matters compared to what ... | Henry Stanley Haskins, Meditations in Wall Street, 1940 | First published 1940. Often misattributed to Emerson. |
| `q-asimov-violence` | Isaac Asimov | Violence is the last refuge of the incompetent. | Foundation, 1951 (story 1942) | After 1930. |
| `q-asimov-history` | Isaac Asimov | The saddest aspect of life right now is that science gathers knowledge faster ... | Isaac Asimov's Book of Science and Nature Quotations, 1988 | After 1930. |
| `q-calvino-classics` | Italo Calvino | A classic is a book that has never finished saying what it has to say. | "Why Read the Classics?", 1981; English 1986 | After 1930. |
| `q-calvino-cities` | Italo Calvino | The inferno of the living is not something that will be; if there is one, it is ... | Invisible Cities, 1972; trans. William Weaver, 1974 | After 1930. |
| `q-j-k-rowling-i-solemnly-swear-that-i-am-up-to-no-good` | J.K. Rowling | I solemnly swear that I am up to no good. | Harry Potter and the Prisoner of Azkaban, 1999 | After 1930. |
| `q-j-k-rowling-it-does-not-do-to-dwell-on-dreams-and-fo` | J.K. Rowling | It does not do to dwell on dreams and forget to live. | Harry Potter and the Philosopher's Stone, 1997 | After 1930. |
| `q-j-k-rowling-it-is-our-choices-that-show-what-we-trul` | J.K. Rowling | It is our choices that show what we truly are, far more than our abilities. | Harry Potter and the Chamber of Secrets, 1998 | After 1930. |
| `q-j-r-r-tolkien-not-all-those-who-wander-are-lost` | J.R.R. Tolkien | Not all those who wander are lost. | The Fellowship of the Ring, 1954 | After 1930. |
| `q-j-r-r-tolkien-all-we-have-to-decide-is-what-to-do-with` | J.R.R. Tolkien | All we have to decide is what to do with the time that is given us. | The Fellowship of the Ring, 1954 | After 1930. |
| `q-j-r-r-tolkien-faithless-is-he-that-says-farewell-when-` | J.R.R. Tolkien | Faithless is he that says farewell when the road darkens. | The Fellowship of the Ring, 1954 | After 1930. |
| `q-baldwin-face` | James Baldwin | Not everything that is faced can be changed, but nothing can be changed until ... | "As Much Truth as One Can Bear," New York Times Book Review, 1962 | After 1930. |
| `q-baldwin-children` | James Baldwin | Children have never been very good at listening to their elders, but they have ... | Nobody Knows My Name, 1961 | After 1930. |
| `q-baldwin-moment` | James Baldwin | The moment we cease to hold each other, the moment we break faith with one ... | Nothing Personal, 1964 | After 1930. |
| `q-baldwin-fire` | James Baldwin | Love takes off masks that we fear we cannot live without and know we cannot ... | The Fire Next Time, 1963 | After 1930. |
| `q-james-baldwin-the-most-dangerous-creation-of-any-socie` | James Baldwin | The most dangerous creation of any society is the man who has nothing to lose. | "Fifth Avenue, Uptown," 1960, in Nobody Knows My Name, 1961 | After 1930. |
| `q-sartre-hell` | Jean-Paul Sartre | Hell is other people. | No Exit, 1944; trans. Stuart Gilbert, 1946 | After 1930. |
| `q-sartre-freedom` | Jean-Paul Sartre | Man is condemned to be free. | Existentialism Is a Humanism, 1946; trans. Philip Mairet, 1948 | After 1930. |
| `q-sartre-existence` | Jean-Paul Sartre | Existence precedes essence. | Existentialism Is a Humanism, 1946; trans. Mairet, 1948 | After 1930. |
| `q-bezos-customers` | Jeff Bezos | We see our customers as invited guests to a party, and we are the hosts. | Bezos, 1990s or later | After 1930. |
| `q-joan-baez-action-is-the-antidote-to-despair` | Joan Baez | Action is the antidote to despair. | Baez, 1980s | After 1930. |
| `q-hume-experience` | John Hume | It's when we start working together that the real healing takes place. | John Hume, Northern Irish politician, 1990s | After 1930. The id suggests it was once filed under David Hume. |
| `q-steinbeck-grapes` | John Steinbeck | Whenever they's a fight so hungry people can eat, I'll be there. | The Grapes of Wrath, 1939 | Published 1939. |
| `q-steinbeck-east` | John Steinbeck | All war is a symptom of man's failure as a thinking animal. | Usually cited to Once There Was a War, 1958 | After 1930; Steinbeck's only pre-1931 book is Cup of Gold. |
| `q-john-steinbeck-i-have-come-to-believe-that-a-great-teac` | John Steinbeck | I have come to believe that a great teacher is a great artist and that there ... | "... like captured fireflies," 1955 | After 1930. |
| `q-john-steinbeck-a-journey-is-a-person-in-itself-no-two-a` | John Steinbeck | A journey is a person in itself; no two are alike. | Travels with Charley, 1962 | After 1930. |
| `q-borges-paradise` | Jorge Luis Borges | I have always imagined that paradise will be a kind of library. | "Poem of the Gifts," 1960, and later talks; English translations later | Work and translation both after 1930. |
| `q-borges-time` | Jorge Luis Borges | Time is the substance from which I am made. | "A New Refutation of Time," 1946; English in Labyrinths, 1962 | After 1930. |
| `q-borges-library` | Jorge Luis Borges | When writers die they become books, which is, after all, not too bad an ... | Borges interview; source not pinned | After 1930; any English wording is a modern translation. |
| `q-jung-self` | Joseph Campbell | The privilege of a lifetime is to become who you truly are. | Joseph Campbell's talks, printed 1991 or later | After 1930. Misattributed to Jung. |
| `q-vonnegut-purpose` | Kurt Vonnegut | We are what we pretend to be, so we must be careful about what we pretend to be. | Mother Night, 1961 | After 1930. |
| `q-vonnegut-laughing` | Kurt Vonnegut | Laughter and tears are both responses to frustration and exhaustion. I myself ... | Palm Sunday, 1981 | After 1930. |
| `q-vonnegut-listen` | Kurt Vonnegut | If this isn't nice, what is? | A Man Without a Country, 2005 | After 1930. |
| `q-vonnegut-tiger` | Kurt Vonnegut | I am a humanist, which means, in part, that I have tried to behave decently ... | God Bless You, Dr. Kevorkian, 1999 | After 1930. |
| `q-kurt-vonnegut-so-it-goes` | Kurt Vonnegut | So it goes. | Slaughterhouse-Five, 1969 | After 1930. |
| `q-lao-tzu-knowing` | Lao Tzu | Knowing others is intelligence; knowing yourself is true wisdom. | Tao Te Ching ch. 33, trans. Stephen Mitchell, 1988 | Modern translation. Giles (1904) is free: "He who knows others is clever, but he who knows himself is enlightened." |
| `q-lao-tzu-knowing-others-is-intelligence-knowing-y` | Lao Tzu | Knowing others is intelligence; knowing yourself is true wisdom. Mastering ... | Tao Te Ching ch. 33, trans. Stephen Mitchell, 1988 | Modern translation (see q-lao-tzu-knowing). |
| `q-lao-tzu-a-good-traveler-has-no-fixed-plans-and-i` | Lao Tzu | A good traveler has no fixed plans and is not intent on arriving. | Tao Te Ching ch. 27, trans. Stephen Mitchell, 1988 | Modern translation. |
| `q-lao-tzu-a-leader-is-best-when-people-barely-know` | Lao Tzu | A leader is best when people barely know he exists. | Tao Te Ching ch. 17, trans. Witter Bynner, 1944 | Modern translation. |
| `q-happy-families` | Leo Tolstoy | All happy families are alike; each unhappy family is unhappy in its own way. | Anna Karenina, trans. Pevear and Volokhonsky, 2000 | The wording matches the 2000 translation. Constance Garnett (1901) is free: "Happy families are all alike; every unhappy family is unhappy in its own way." |
| `q-darwin-survives` | Leon C. Megginson | It is not the strongest of the species that survives, nor the most intelligent ... | Leon C. Megginson, Southwestern Social Science Quarterly, 1963, later condensed | First published 1963 or later. Misattributed to Darwin. |
| `q-darwin-survive` | Leon C. Megginson | It is not the strongest of the species that survives, but the most adaptable. | Leon C. Megginson, 1963, later condensed | First published 1963 or later. Misattributed to Darwin. |
| `q-leonardo-da-vinci-obstacles-cannot-crush-me-every-obstacle` | Leonardo da Vinci | Obstacles cannot crush me; every obstacle yields to stern resolve. | Edward MacCurdy, The Notebooks of Leonardo da Vinci, 1938 | Modern translation. MacCurdy's 1906 edition is free: "Obstacles cannot bend me. Every obstacle yields to effort." |
| `q-mahatma-gandhi-the-weak-can-never-forgive-forgiveness-i` | Mahatma Gandhi | The weak can never forgive. Forgiveness is the attribute of the strong. | Young India, 2 April 1931 | Published 1931. Its US term should run out at the end of 2026, so it could return on 1 January 2027. |
| `q-marcus-waste-no-more` | Marcus Aurelius | Waste no more time arguing what a good man should be. Be one. | Meditations 10.16, trans. Maxwell Staniforth, 1964 | Modern translation. Long (1862) is free: "No longer talk at all about the kind of man that a good man ought to be, but be such." |
| `q-marcus-aurelius-begin-each-day-by-telling-yourself-today` | Marcus Aurelius | Begin each day by telling yourself: today I shall be meeting with interference ... | Meditations 2.1, trans. Maxwell Staniforth, 1964 | Modern translation. |
| `q-atwood-power` | Margaret Atwood | A word after a word after a word is power. | "Spelling," True Stories, 1981 | After 1930. |
| `q-atwood-context` | Margaret Atwood | Context is all. | The Handmaid's Tale, 1985 | After 1930. |
| `q-thatcher-victory` | Margaret Thatcher | I am extraordinarily patient, provided I get my own way in the end. | The Observer, 1989 | After 1930. |
| `q-twain-mark` | Mark Twain | Whenever you find yourself on the side of the majority, it is time to pause and ... | Notebook entry, 1904, first published in Mark Twain's Notebook, 1935 | First published 1935. |
| `q-mlk-injustice` | Martin Luther King Jr. | Injustice anywhere is a threat to justice everywhere. | "Letter from Birmingham Jail," 1963 | After 1930; the King estate enforces its copyrights. |
| `q-mlk-judged` | Martin Luther King Jr. | I have a dream that my four little children will one day live in a nation where ... | "I Have a Dream," 1963 | After 1930; the estate has sued over this speech. |
| `q-mlk-darkness` | Martin Luther King Jr. | Darkness cannot drive out darkness; only light can do that. | Strength to Love, 1963 | After 1930. |
| `q-mlk-bend` | Martin Luther King Jr. | The arc of the moral universe is long, but it bends toward justice. | King's articles and speeches, 1958 on | After 1930. The idea comes from Theodore Parker (1853), in other words. |
| `q-angelou-rise` | Maya Angelou | You may encounter many defeats, but you must not be defeated. | Maya Angelou, late interviews; source not pinned | After 1930; all her work dates from after 1950. |
| `q-angelou-still` | Maya Angelou | You may write me down in history with your bitter, twisted lies, You may trod ... | "Still I Rise," 1978 | After 1930. |
| `q-maya-angelou-try-to-be-a-rainbow-in-someones-cloud` | Maya Angelou | Try to be a rainbow in someone's cloud. | Angelou, late interviews | After 1930. |
| `q-maya-angelou-my-mission-in-life-is-not-merely-to-surv` | Maya Angelou | My mission in life is not merely to survive, but to thrive. | Angelou, late interviews | After 1930. |
| `q-tyson-cosmic` | Neil deGrasse Tyson | The good thing about science is that it's true whether or not you believe in it. | Real Time with Bill Maher, 2011 | After 1930. |
| `q-nelson-mandela-education-is-the-most-powerful-weapon-wh` | Nelson Mandela | Education is the most powerful weapon which you can use to change the world. | Speech, 2003 | After 1930. |
| `q-tesla-think` | Nikola Tesla | Be alone, that is the secret of invention; be alone, that is when ideas are ... | New York Times interview, 1934; this wording from Thomas P. Hughes, American Genesis, 1989 | After 1930. |
| `q-rilke-questions` | Rainer Maria Rilke | Be patient toward all that is unsolved in your heart and try to love the ... | Letters to a Young Poet, trans. M. D. Herter Norton, 1934 | Modern translation; the German (1929) is free. |
| `q-rilke-difficult` | Rainer Maria Rilke | The point of marriage is not to create a quick commonality by tearing down all ... | Letter to Emanuel von Bodman, 1901; trans. Greene and Norton, 1945 | Modern translation. |
| `q-rainer-maria-rilke-perhaps-all-the-dragons-in-our-lives-are` | Rainer Maria Rilke | Perhaps all the dragons in our lives are princesses who are only waiting to see ... | Letters to a Young Poet, trans. Stephen Mitchell, 1984 | Modern translation. |
| `q-bradbury-burn` | Ray Bradbury | You don't have to burn books to destroy a culture. Just get people to stop ... | Attributed to Bradbury; no early source | After 1930; his work dates from 1938 on. |
| `q-ray-bradbury-stuff-your-eyes-with-wonder-live-as-if-y` | Ray Bradbury | Stuff your eyes with wonder, live as if you'd drop dead in ten seconds. | Bradbury, 1970s or later | After 1930. |
| `q-feynman-pleasure` | Richard Feynman | The first principle is that you must not fool yourself, and you are the easiest ... | "Cargo Cult Science," Caltech commencement, 1974 | After 1930. |
| `q-feynman-imagination` | Richard Feynman | What I cannot create, I do not understand. | Feynman's blackboard at his death, 1988 | After 1930. |
| `q-feynman-honest` | Richard Feynman | It doesn't matter how beautiful your theory is, it doesn't matter how smart you ... | Messenger Lectures, 1964 (reworded) | After 1930. |
| `q-richard-feynman-i-think-its-much-more-interesting-to-liv` | Richard Feynman | I think it's much more interesting to live not knowing than to have answers ... | BBC Horizon, 1981 | After 1930. |
| `q-richard-feynman-nobody-ever-figures-out-what-life-is-all` | Richard Feynman | Nobody ever figures out what life is all about, and it doesn't matter. Explore ... | Feynman, 1980s | After 1930. |
| `q-robert-frost-in-three-words-i-can-sum-up-everything-i` | Robert Frost | In three words I can sum up everything I've learned about life: it goes on. | Interview with Ray Josephs, 1954 | After 1930. |
| `q-robert-frost-freedom-lies-in-being-bold` | Robert Frost | Freedom lies in being bold. | Television interview, 1952 | After 1930. |
| `q-twain-twenty-years` | Sarah Frances Brown | Twenty years from now you will be more disappointed by the things that you ... | H. Jackson Brown Jr., P.S. I Love You, 1990 | First printed 1990, credited to Brown's mother. Often misattributed to Mark Twain. |
| `q-seneca-time` | Seneca | It is not that we have a short time to live, but that we waste a lot of it. | On the Shortness of Life 1, trans. C. D. N. Costa, 1997 | Modern translation. Aubrey Stewart (1900) is free: "We do not have a very short time assigned to us, but we lose a great deal of it." |
| `q-beauvoir-become` | Simone de Beauvoir | One is not born, but rather becomes, a woman. | The Second Sex, 1949; trans. H. M. Parshley, 1953 | After 1930. |
| `q-beauvoir-old` | Simone de Beauvoir | One's life has value so long as one attributes value to the life of others. | The Coming of Age, 1970 | After 1930. |
| `q-kubrick-light` | Stanley Kubrick | However vast the darkness, we must supply our own light. | Playboy interview, 1968 | After 1930. |
| `q-stephen-hawking-look-up-at-the-stars-and-not-down-at-you` | Stephen Hawking | Look up at the stars and not down at your feet. | Paralympics opening, 2012 | After 1930. |
| `q-stephen-hawking-however-difficult-life-may-seem-there-is` | Stephen Hawking | However difficult life may seem, there is always something you can do and ... | Hawking, 2000s | After 1930. |
| `q-do-love` | Steve Jobs | The only way to do great work is to love what you do. | Stanford commencement address, 2005 | Modern speech. |
| `q-jobs-die` | Steve Jobs | Remembering that I'll be dead soon is the most important tool I've ever ... | Stanford commencement, 2005 | After 1930. |
| `q-steve-jobs-your-time-is-limited-so-dont-waste-it-li` | Steve Jobs | Your time is limited, so don't waste it living someone else's life. | Stanford commencement, 2005 | After 1930. |
| `q-steve-jobs-sometimes-life-hits-you-in-the-head-with` | Steve Jobs | Sometimes life hits you in the head with a brick. Don't lose faith. | Stanford commencement, 2005 | After 1930. |
| `q-steve-jobs-design-is-not-just-what-it-looks-like-an` | Steve Jobs | Design is not just what it looks like and feels like. Design is how it works. | New York Times Magazine, 2003 | After 1930. |
| `q-kierkegaard-life` | Søren Kierkegaard | Life can only be understood backwards; but it must be lived forwards. | Journals, 1843; first English translation by Alexander Dru, 1938 | No English version before 1931. |
| `q-s-ren-kierkegaard-anxiety-is-the-dizziness-of-freedom` | Søren Kierkegaard | Anxiety is the dizziness of freedom. | The Concept of Anxiety, 1844; trans. Reidar Thomte, 1980 | Modern translation; no English version before 1944. |
| `q-eliot-end` | T. S. Eliot | What we call the beginning is often the end. | "Little Gidding," 1942 | Published 1942. |
| `q-eliot-ts-time` | T. S. Eliot | Time present and time past are both perhaps present in time future. | "Burnt Norton," 1936 | Published 1936. |
| `q-eliot-ts-love` | T. S. Eliot | We shall not cease from exploration, and the end of all our exploring will be ... | "Little Gidding," 1942 | Published 1942. |
| `q-t-s-eliot-only-those-who-will-risk-going-too-far-c` | T. S. Eliot | Only those who will risk going too far can possibly find out how far one can go. | Preface to Harry Crosby, Transit of Venus, 1931 | Published 1931; free on 1 January 2027 at the latest. |
| `q-t-s-eliot-the-only-wisdom-we-can-hope-to-acquire-i` | T. S. Eliot | The only wisdom we can hope to acquire is the wisdom of humility. | "East Coker," 1940 | Published 1940. |
| `q-morrison-freedom` | Toni Morrison | If you want to fly, you have to give up the things that weigh you down. | Song of Solomon, 1977 (cleaned up) | After 1930. |
| `q-morrison-language` | Toni Morrison | If there's a book that you want to read, but it hasn't been written yet, then ... | Speech to the Ohio Arts Council, 1981 | After 1930. |
| `q-morrison-write` | Toni Morrison | Make a difference about something other than yourselves. | Morrison speech; source not pinned | After 1930; her work dates from 1970 on. |
| `q-morrison-bird` | Toni Morrison | If you are free, you need to free somebody else. | Interview in O, The Oprah Magazine, 2003 | After 1930. |
| `q-toni-morrison-you-wanna-fly-you-got-to-give-up-the-shi` | Toni Morrison | You wanna fly, you got to give up the shit that weighs you down. | Song of Solomon, 1977 | After 1930. |
| `q-eco-rose` | Umberto Eco | I have come to believe that the whole world is an enigma, a harmless enigma ... | Foucault's Pendulum, 1988; trans. William Weaver, 1989 | After 1930. |
| `q-eco-name` | Umberto Eco | We live for books. A sweet mission in this world dominated by disorder and ... | The Name of the Rose, 1980; trans. Weaver, 1983 | After 1930. |
| `q-leguin-hard` | Ursula K. Le Guin | It is good to have an end to journey toward; but it is the journey that matters ... | The Left Hand of Darkness, 1969 | After 1930. |
| `q-leguin-light` | Ursula K. Le Guin | The only thing that makes life possible is permanent, intolerable uncertainty ... | The Left Hand of Darkness, 1969 | After 1930. |
| `q-leguin-dragons` | Ursula K. Le Guin | We read books to find out who we are. | The Language of the Night, 1979 | After 1930. |
| `q-frankl-suffering` | Viktor Frankl | When we are no longer able to change a situation, we are challenged to change ... | Man's Search for Meaning, English 1959 | After 1930. |
| `q-virginia-woolf-no-need-to-hurry-no-need-to-sparkle-no-n` | Virginia Woolf | No need to hurry. No need to sparkle. No need to be anybody but oneself. | Diary, 2 January 1931, published much later | Written and published after 1930. |
| `q-stevens-boredom` | Walter Benjamin | Boredom is the dream bird that hatches the egg of experience. | Walter Benjamin, "The Storyteller," 1936; English 1968 | After 1930. The id suggests it was once filed under Wallace Stevens. |
| `q-buffett-price` | Warren Buffett | Price is what you pay. Value is what you get. | Berkshire Hathaway letter, 2008 | After 1930. |
| `q-buffett-rule1` | Warren Buffett | Rule No. 1: Never lose money. Rule No. 2: Never forget Rule No. 1. | Buffett interviews, 1980s on | After 1930. |
| `q-faulkner-past` | William Faulkner | The past is never dead. It's not even past. | Requiem for a Nun, 1951 | After 1930. |
| `q-faulkner-immortal` | William Faulkner | I believe that man will not merely endure: he will prevail. | Nobel Prize speech, 1950 | After 1930. |
| `q-dostoevsky-love` | Woody Allen | To love is to suffer and there can be no love otherwise. | Woody Allen, Love and Death (film), 1975 | After 1930. Misattributed to Dostoevsky; it is Allen's parody. |
| `q-maya-angelou-there-is-no-greater-agony-than-bearing-a` | Zora Neale Hurston | There is no greater agony than bearing an untold story inside you. | Zora Neale Hurston, Dust Tracks on a Road, 1942 | Published 1942, as "There is no agony like bearing an untold story inside you." Often misattributed to Angelou. |

## Check

40 quotes. The source or translation could not be pinned down, or the wording is a later version of an older line.

| id | Author | Quote | Source and year | Why it is uncertain | What would settle it |
|---|---|---|---|---|---|
| `q-schopenhauer-talent` | Arthur Schopenhauer | Talent hits a target no one else can hit; genius hits a target no one else can ... | The World as Will and Representation, vol. 2, ch. 31 | A popular rewording; translator unknown. Haldane and Kemp (1909) give the image at more length. | Use the 1909 Haldane and Kemp wording. |
| `q-spinoza-peace` | Baruch Spinoza | Peace is not an absence of war, it is a virtue, a state of mind, a disposition ... | Political Treatise 5.4, loosely | A modern blend. R. H. M. Elwes (1883) reads "peace is not mere absence of war, but is a virtue that springs from force of character." | Use Elwes's 1883 wording. |
| `q-winston-churchill-a-pessimist-sees-the-difficulty-in-every` | Bertram Carr | A pessimist sees the difficulty in every opportunity; an optimist sees the ... | Bertram Carr, speech, 1919, in different words | Carr spoke of the pessimist "to whom every opportunity presents some difficulty" and "the optimist to whom every difficulty is an opportunity." This polished form is later and unsigned. Not Churchill's. | Use Carr's 1919 wording, or drop it. |
| `q-pascal-room` | Blaise Pascal | All of humanity's problems stem from man's inability to sit quietly in a room ... | Pensées 139 | A modern rewording. Trotter (1910) reads "all the unhappiness of men arises from one single fact, that they cannot stay quietly in their own chamber." | Use Trotter's 1910 wording. |
| `q-buddha-lamp` | Buddha | Be a lamp unto yourself. Work out your own salvation. Do not depend on others. | Mahaparinibbana Sutta, loosely | A blend of two passages and a modern last sentence; no translation found. | Use Rhys Davids's wording ("Be ye lamps unto yourselves"), or drop it. |
| `q-twain-kindness` | Christian Nestell Bovee | Kindness is the language which the deaf can hear and the blind can see. | Bovee's original: Thoughts, Feelings, and Fancies, 1857 | Not Bovee's wording. He wrote "a language which the dumb can speak, and the deaf can understand." The "blind can see" form shows up unsigned in the 1960s and was later pinned on Twain (Quote Investigator). | Use Bovee's 1857 wording, or drop it. |
| `q-cicero-friendship` | Cicero | Friendship makes prosperity more shining and lessens adversity by dividing and ... | On Friendship 22 | Close to W. A. Falconer's Loeb (1923), "adds a brighter radiance to prosperity and lessens the burden of adversity by dividing and sharing it," but not the same. | Use Falconer's 1923 wording. |
| `q-coco-chanel-in-order-to-be-irreplaceable-one-must-al` | Coco Chanel | In order to be irreplaceable, one must always be different. | No source found | Chanel worked before and after 1930; the French original and the English are both undated, and probably later. | Find a pre-1931 source, or remove. |
| `q-ezra-pound-make-it-new` | Ezra Pound | Make it new. | Pound's slogan: Make It New, 1934; Canto LIII, 1940 | Three words rendering an ancient Chinese inscription. Short phrases are not protected by copyright, but as Pound's slogan it dates from 1934. | Owner's call. |
| `q-friedrich-nietzsche-in-every-real-man-a-child-is-hidden-that` | Friedrich Nietzsche | In every real man a child is hidden that wants to play. | Thus Spoke Zarathustra, "Old and Young Women" | Not Common's wording (1909: "In the true man there is a child hidden: it wanteth to play"); translator unknown. | Use Common's wording. |
| `q-hopper-permission` | Grace Hopper | It's easier to ask forgiveness than it is to get permission. | Hopper interviews, 1982 to 1986; the saying is older | Hopper was a serving Navy officer, but her interview remarks are not clearly government works. The saying also circulated before her, unsigned. | Owner's call: treat it as a proverb, or remove. |
| `q-hopper-clock` | Grace Hopper | The most dangerous phrase in the language is, we've always done it this way. | Computerworld interview, 1976; later versions to 1987 | A serving officer quoted in a trade paper; not clearly a government work. | Owner's call; otherwise remove. |
| `q-keller-character` | Helen Keller | Character cannot be developed in ease and quiet. Only through experience of ... | No source found | Keller wrote before and after 1930, and the line is quoted everywhere without a source. | Find it in a pre-1931 Keller book, or remove. |
| `q-socrates-strong-minds` | Henry Thomas Buckle | Strong minds discuss ideas, average minds discuss events, weak minds discuss ... | Idea credited to Buckle in Charles Stewart, Haud Immemor, 1901 | The 1901 source words it differently, and Quote Investigator found no early print of the "strong minds ... weak minds" form. | Find a pre-1931 print of this wording, or drop it. |
| `q-eleanor-roosevelt-great-minds-discuss-ideas-average-minds-` | Henry Thomas Buckle | Great minds discuss ideas; average minds discuss events; small minds discuss ... | Idea from Buckle, 1901; this wording first found in a New York Times reader's query, 19 April 1931 | Unsigned. It was already circulating in 1931, but no earlier print is known. Not Eleanor Roosevelt's. | Owner's call: treat it as an anonymous saying, or drop it. |
| `q-heraclitus-no-man-ever-steps-in-the-same-river-twic` | Heraclitus | No man ever steps in the same river twice, for it's not the same river and he's ... | Heraclitus fragment, via Plato's Cratylus | The second half is a modern addition, and the wording has no known translator. | Use an old wording, such as John Burnet's (1892): "You cannot step twice into the same rivers." |
| `q-kant-imperative` | Immanuel Kant | Act only according to that maxim by which you can also will that it would ... | Groundwork of the Metaphysics of Morals, 1785 | Not T. K. Abbott's wording (1873: "Act only on that maxim whereby thou canst at the same time will that it should become a universal law"); translator unknown. | Use Abbott's wording. |
| `q-heisenberg-knowledge` | J.B.S. Haldane | Not only is the universe stranger than we think, it is stranger than we can ... | J. B. S. Haldane, Possible Worlds, 1927, in different words | Haldane wrote "queerer than we suppose, but queerer than we can suppose." This wording is the later version credited to Heisenberg, with no source found. | Use Haldane's 1927 wording. |
| `q-bruce-lee-knowing-is-not-enough-we-must-apply-will` | Johann Wolfgang von Goethe | Knowing is not enough; we must apply. Willing is not enough; we must do. | Goethe, Wilhelm Meister's Journeyman Years, 1829 | This is Bruce Lee's restatement (Tao of Jeet Kune Do, 1975). T. Bailey Saunders (1893) reads "It is not enough to know, we must also apply; it is not enough to will, we must also do." | Use Saunders's 1893 wording. |
| `q-johann-wolfgang-von-goethe-knowing-is-not-enough-we-must-apply-wish` | Johann Wolfgang von Goethe | Knowing is not enough; we must apply. Wishing is not enough; we must do. | Goethe, 1829 | A loose form of the same maxim; "wishing" is not in Saunders (1893). | Use Saunders's wording; this and the Bruce Lee entry could become one. |
| `q-twain-think` | Josh Billings | It ain't what you don't know that gets you into trouble. It's what you know for ... | Josh Billings, 1874, in different words | This wording is modern and unsigned; the film The Big Short (2015) opens with it, credited to Twain. Billings wrote "I honestly beleave it iz better tew know nothing than two know what ain't so." | Use Billings's own line, or drop it. |
| `q-london-imagination` | Josh Billings | Life is not always a matter of holding good cards, but sometimes, playing a ... | Josh Billings, Josh Billings on Ice, 1868, in different words | Billings wrote that the game of life "is not so much in holding a good hand as playing a poor hand well." This wording is credited to Jack London in modern books, with no early print found. | Use Billings's 1868 wording. |
| `q-tolstoy-everyone-thinks` | Leo Tolstoy | Everyone thinks of changing the world, but no one thinks of changing himself. | "Three Methods of Reform," Pamphlets, trans. Aylmer Maude, 1900 | Maude's text reads "everybody thinks of changing humanity, and nobody thinks of changing himself." The popular wording has no known translator. | Use Maude's 1900 wording. |
| `q-tolstoy-war` | Leo Tolstoy | The strongest of all warriors are these two -- Time and Patience. | War and Peace, Book 10 | The Maude translation (1922 to 1923) reads "there is nothing stronger than those two: patience and time." I could not find which translation has this wording. | Name the translation, or use Maude's. |
| `q-marcus-aurelius-the-object-of-life-is-not-to-be-on-the-s` | Leo Tolstoy | The object of life is not to be on the side of the majority, but to escape ... | No source found | Not in the Meditations (Long, 1862), and I found no printing under Tolstoy either. It may come from a modern translation of Tolstoy's A Calendar of Wisdom, first in English in 1997. | Find the source, or remove. |
| `q-leo-tolstoy-the-two-most-powerful-warriors-are-patie` | Leo Tolstoy | The two most powerful warriors are patience and time. | War and Peace | A modern rewording with no known translator; Maude (1922 to 1923) differs. It also repeats q-tolstoy-war. | Drop it as a near duplicate. |
| `q-marcus-very-little` | Marcus Aurelius | Very little is needed to make a happy life; it is all within yourself, in your ... | Meditations 7.67 | No translator found. George Long (1862) has only "very little indeed is necessary for living a happy life"; the rest is a later addition. | Use Long's wording, or name the translation. |
| `q-aurelius-best` | Marcus Aurelius | The best revenge is to be unlike him who performed the injury. | Meditations 6.6 | None of the 16 translations listed on wist.info uses this wording. | Use Long's 1862 wording: "The best way of avenging thyself is not to become like the wrong-doer." |
| `q-marcus-aurelius-accept-the-things-to-which-fate-binds-yo` | Marcus Aurelius | Accept the things to which fate binds you, and love the people with whom fate ... | Meditations 6.39 | Translator unknown, probably modern. Long (1862) reads "Adapt thyself to the things with which thy lot has been cast: and the men among whom thou hast received thy portion, love them." | Use Long's wording. |
| `q-machiavelli-prince` | Niccolò Machiavelli | It is better to be feared than loved, if you cannot be both. | The Prince, ch. 17 | A paraphrase. W. K. Marriott (1908) reads "it is much safer to be feared than loved, when, of the two, either must be dispensed with." | Use Marriott's 1908 wording. |
| `q-mahatma-gandhi-first-they-ignore-you-then-they-laugh-at` | Nicholas Klein | First they ignore you, then they laugh at you, then they fight you, then you ... | Nicholas Klein, union convention speech, 1918, in different words | Klein said "First they ignore you. Then they ridicule you. And then they attack you and want to burn you. And then they build monuments to you." This short form is later and unsigned. Not Gandhi's. | Use Klein's 1918 wording, or drop it. |
| `q-e-e-cummings-the-most-wasted-of-all-days-is-one-witho` | Nicolas Chamfort | The most wasted of all days is one without laughter. | Chamfort, Maximes et pensées, 1795 | A loose modern wording. Old translations exist, such as W. G. Hutchinson (1902): "Of all days, the day on which one has not laughed is the one most surely wasted." | Use an old translation. |
| `q-plato-tyrant` | Plato | Dictatorship naturally arises out of democracy. | Republic 8.564a | Jowett (1871) has "tyranny naturally arises out of democracy"; "Dictatorship" suggests a later version. | Use Jowett's wording. |
| `q-plutarch-the-mind-is-not-a-vessel-to-be-filled-bu` | Plutarch | The mind is not a vessel to be filled, but a fire to be kindled. | "On Listening to Lectures," Moralia | A modern paraphrase. F. C. Babbitt's Loeb (1927) reads "the mind does not require filling like a bottle, but rather, like wood, it only requires kindling." | Use Babbitt's 1927 wording. |
| `q-seneca-while-we-wait` | Seneca | While we wait for life, life passes. | Letters to Lucilius 1.3 | Not Gummere's wording (1917: "While we are postponing, life speeds by"); translator unknown. | Use Gummere's 1917 wording. |
| `q-seneca-difficult` | Seneca | It is not because things are difficult that we do not dare; it is because we do ... | Letters to Lucilius 104.26 | Not Gummere's wording (1925: "Our lack of confidence is not the result of difficulty; the difficulty comes from our lack of confidence"). Translator unknown, though close to literal. | Use Gummere's wording, or accept it as a literal rendering. |
| `q-seneca-sometimes-even-to-live-is-an-act-of-cour` | Seneca | Sometimes even to live is an act of courage. | Letters to Lucilius 78.2 | Not Gummere's wording (1920: "sometimes it is an act of bravery even to live"); translator unknown. | Use Gummere's wording. |
| `q-vangogh-sea` | Vincent van Gogh | The fishermen know that the sea is dangerous and the storm terrible, but they ... | Letter to Theo, 14 May 1882 (letter 193) | Johanna van Gogh-Bonger's translation, first published in English in 1927, reads "Fishermen know that the sea is dangerous and the storm terrible, but they have never found these dangers sufficient to keep them ashore" (as reprinted on webexhibits.org). This wording's translator is unknown. | Use her wording, after checking it against the 1927 edition. |
| `q-john-ruskin-quality-is-never-an-accident-it-is-alway` | Will A. Foster | Quality is never an accident; it is always the result of intelligent effort. | No dated source found | Credited to Will A. Foster, and before that to John Ruskin, with no source for either. | Find a pre-1931 print, or remove. |
| `q-epictetus-two-ears` | Zeno of Citium | We have two ears and one mouth so that we can listen twice as much as we speak. | Zeno, in Diogenes Laertius 7.23 | Reworded; translator unknown. Hicks (1925) reads "The reason why we have two ears and only one mouth is that we may listen the more and talk the less." | Use Hicks's 1925 or Yonge's 1853 wording. |

## Kept after checking

Checked on 8 November 2026 by searching the full text of the Internet Archive's scans for the quote's own words, earliest first, and reading the page each early hit came from (a scan's catalogue date is often the date of the work, not of the printing, so every hit was read before it counted). A quote stays only when its exact wording is in a print of 1930 or earlier.

| id | Author | Quote | Print that keeps it |
|---|---|---|---|
| `q-machiavelli-prince` | Niccolò Machiavelli | It is better to be feared than loved, if you cannot be both. | *The Port Folio*, Philadelphia, new series, vol. 1, no. 3, March 1809, in an essay on Machiavelli: "If in The Prince he says, it is better to be feared than loved, if you cannot be both, yet in his history ..." (Internet Archive sim_port-folio_1809-03_1_3). Published in the United States in 1809. |
| `q-tolstoy-war` | Leo Tolstoy | The strongest of all warriors are these two—Time and Patience. | Constance Garnett's translation of *War and Peace* (book 10, chapter 16): "The strongest of all warriors are these two—time and patience." First published by Heinemann, London, in 1904 (the 1925 Heinemann reprint says so: "First published in Library edition ... 1904", Internet Archive 30081000790570); the wording read in the Modern Library printing of the same translation (Internet Archive warpeace0000unse_j9s8). The 1904 volume that holds book 10 is not scanned there; volume III is (WarAndPeaceVolIII), and starts after it. |

## Removed after checking

The other 38 under Check. For each, the earliest print of this wording I found, which is too late, or what the old print says instead.

| id | Earliest print of this wording found, or the old wording |
|---|---|
| `q-schopenhauer-talent` | *The Pocket Book of Blessings*, 1956. |
| `q-spinoza-peace` | *St. Louis Post-Dispatch*, 10 February 1935, and *Lincoln Steffens Speaking*, 1936. |
| `q-winston-churchill-a-pessimist-sees-the-difficulty-in-every` | *Sanguinist Magazine*, 25 November 1947; *A Treasury of Sermon Illustrations*, 1950, credited to L. P. Jacks. |
| `q-pascal-room` | *Higher Education in Nazi Germany*, 1944. |
| `q-buddha-lamp` | *Wisdom for Our Time*, 1961. |
| `q-twain-kindness` | *The Daily Universe*, 1969. |
| `q-cicero-friendship` | *Speaker's Lifetime Library*, 1979. *The Popular Educator* (1854) has "friendship makes prosperity more shining and adversity more light", which is not this wording. |
| `q-coco-chanel-in-order-to-be-irreplaceable-one-must-al` | *Coco Chanel, Her Life, Her Secrets*, 1972. |
| `q-ezra-pound-make-it-new` | Pound's own use of it: *Make It New*, 1934. No print of 1930 or earlier found in full view. |
| `q-friedrich-nietzsche-in-every-real-man-a-child-is-hidden-that` | *Civilized Man's Eight Deadly Sins*, 1974. |
| `q-hopper-permission` | *Power to Follow, Grace to Lead*, 1989. Not a work of the US government. |
| `q-hopper-clock` | Hopper's interviews of 1976 and later. Not a work of the US government. |
| `q-keller-character` | *Helen Keller's Journal*, 1938. |
| `q-socrates-strong-minds` | No print before 2012 found. |
| `q-eleanor-roosevelt-great-minds-discuss-ideas-average-minds-` | The New York Times query of 19 April 1931 is still the earliest; *Stevenson's Book of Quotations* has it from 1934. |
| `q-heraclitus-no-man-ever-steps-in-the-same-river-twic` | *Words of Wisdom: A 60-Year Compilation*, 1963. |
| `q-kant-imperative` | No print before 2008 found; Abbott (1873) words it differently. |
| `q-heisenberg-knowledge` | *The Way of Science*, 1970; Haldane (1927) words it differently. |
| `q-bruce-lee-knowing-is-not-enough-we-must-apply-will` | *Wisdom* magazine, 1956; Saunders (1893) words it differently. |
| `q-johann-wolfgang-von-goethe-knowing-is-not-enough-we-must-apply-wish` | No print before 2008 found. |
| `q-twain-think` | *Coca-Cola: An Illustrated History*, 1978; Billings (1874) words it differently. |
| `q-london-imagination` | Not found before 1931. *Josh Billings on Ice* (1868) has "not so mutch in winning, as in playing a poor hand well". |
| `q-tolstoy-everyone-thinks` | *Luminarian*, 1952; *St. Louis Post-Dispatch*, 5 October 1958. |
| `q-marcus-aurelius-the-object-of-life-is-not-to-be-on-the-s` | Tolstoy, *Recollections and Essays*, translated by Aylmer Maude, 1937. |
| `q-leo-tolstoy-the-two-most-powerful-warriors-are-patie` | Rosemary Edmonds's translation of *War and Peace*, Penguin, 1957. |
| `q-marcus-very-little` | *Light from Many Lamps*, 1951. |
| `q-aurelius-best` | *10,000 Jokes, Toasts and Stories*, 1965. |
| `q-marcus-aurelius-accept-the-things-to-which-fate-binds-yo` | No print before 1970 found. |
| `q-mahatma-gandhi-first-they-ignore-you-then-they-laugh-at` | *Words of Wisdom: A 60-Year Compilation*, 1963. |
| `q-e-e-cummings-the-most-wasted-of-all-days-is-one-witho` | No print before the 1960s found; *Gifts from the Heart*, 1982. |
| `q-plato-tyrant` | Will and Ariel Durant, *The Lessons of History*, 1968. |
| `q-plutarch-the-mind-is-not-a-vessel-to-be-filled-bu` | No print before 1931 found; *The Westminster Normal Outlines* (1881) has "the mind is not a vessel to be filled, but an organism to be ...", which is not this line. |
| `q-seneca-while-we-wait` | Luc Ferry, *Learning to Live*, 2010. |
| `q-seneca-difficult` | 1981 (several books). *Great Thoughts from Latin Authors* (1884) has "It is not because things are difficult that we do not dare to attempt them, but they are difficult because we do not dare", which is not this wording. |
| `q-seneca-sometimes-even-to-live-is-an-act-of-cour` | *The American Scholar*, 1932. |
| `q-vangogh-sea` | *The Crown Treasury of Relevant Quotations*, 1978. |
| `q-john-ruskin-quality-is-never-an-accident-it-is-alway` | *The Volta Review*, August 1939. |
| `q-epictetus-two-ears` | *Minden Progress*, 5 October 1977; Hicks (1925) words it differently. |

## Keep

197 quotes. The source is known and was published in 1930 or earlier, or it is a US government work or a traditional proverb.

| id | Author | Source and year |
|---|---|---|
| `q-lincoln-stand` | Abraham Lincoln | "House Divided" speech, 1858 |
| `q-lincoln-better-angels` | Abraham Lincoln | First inaugural address, 1861 |
| `q-lincoln-liberty` | Abraham Lincoln | Letter to Henry L. Pierce, 6 April 1859 |
| `q-einstein-imagination` | Albert Einstein | G. S. Viereck, "What Life Means to Einstein," Saturday Evening Post, 26 October 1929 |
| `q-huxley-facts` | Aldous Huxley | "A Note on Dogma," Proper Studies, 1927 |
| `q-aristotle-friend` | Aristotle | Diogenes Laertius, Lives, trans. R. D. Hicks, 1925 |
| `q-aristotle-the-educated-differ-from-the-uneducated-` | Aristotle | Diogenes Laertius, Lives, trans. R. D. Hicks, 1925 |
| `q-arthur-schopenhauer-compassion-is-the-basis-of-morality` | Arthur Schopenhauer | On the Basis of Morality, 1840; trans. A. B. Bullock, 1903 (a five-word summary) |
| `q-franklin-time` | Benjamin Franklin | Poor Richard's Almanack, 1748 |
| `q-franklin-early` | Benjamin Franklin | Poor Richard's Almanack, 1735 |
| `q-franklin-good-deed` | Benjamin Franklin | Poor Richard's Almanack, 1737 |
| `q-franklin-empty` | Benjamin Franklin | Poor Richard's Almanack, 1740 |
| `q-benjamin-franklin-he-that-can-have-patience-can-have-what-` | Benjamin Franklin | Poor Richard's Almanack, 1736 |
| `q-russell-content` | Bertrand Russell | The Conquest of Happiness, 1930 |
| `q-bertrand-russell-the-good-life-is-one-inspired-by-love-an` | Bertrand Russell | What I Believe, 1925 |
| `q-pascal-letter` | Blaise Pascal | Provincial Letters 16, 1657; trans. Thomas M'Crie, 1847 |
| `q-pascal-heart` | Blaise Pascal | Pensées 277; close to W. F. Trotter, 1910 ("The heart has its reasons, which reason does not know") |
| `q-jung-shadow` | Carl Jung | "Marriage as a Psychological Relationship," Contributions to Analytical Psychology, trans. H. G. and Cary F. Baynes, 1928 |
| `q-carl-sagan-the-absence-of-evidence-is-not-evidence-` | Carl Sagan | Saying in print by 1895 (Quote Investigator); not Sagan's |
| `q-carl-sandburg-poetry-is-the-synthesis-of-hyacinths-and` | Carl Sandburg | "Tentative (First Model) Definitions of Poetry," Good Morning, America, 1928 |
| `q-darwin-ignorance` | Charles Darwin | The Descent of Man, 1871 |
| `q-darwin-mistake` | Charles Darwin | Letter to Susan Darwin, 4 August 1836, in Life and Letters of Charles Darwin, 1887 |
| `q-darwin-mystery` | Charles Darwin | On the Origin of Species, 1859 |
| `q-best-of-times` | Charles Dickens | A Tale of Two Cities, 1859 |
| `q-dickens-best` | Charles Dickens | A Tale of Two Cities, 1859 |
| `q-dickens-pleasure` | Charles Dickens | A Christmas Carol, 1843 |
| `q-bronte-am-no-bird` | Charlotte Brontë | Jane Eyre, 1847 |
| `q-kahlil-gibran-out-of-suffering-have-emerged-the-strong` | Edwin Hubbell Chapin | Edwin Hubbell Chapin (died 1880); in print by 1895 (wording varies) |
| `q-marcus-aurelius-when-you-arise-in-the-morning-think-of-w` | Elbert Hubbard | Elbert Hubbard, The Fra, March 1914 (wording varies slightly) |
| `q-bronte-emily` | Emily Brontë | Wuthering Heights, 1847 |
| `q-dickinson-hope` | Emily Dickinson | Poems, Second Series, 1891 |
| `q-emily-dickinson-bird` | Emily Dickinson | Poems, Second Series, 1891 |
| `q-emily-dickinson-if-i-can-stop-one-heart-from-breaking-i-` | Emily Dickinson | Poems, 1890 |
| `q-epictetus-disturb` | Epictetus | Enchiridion 5, trans. George Long, 1877 |
| `q-epictetus-first-say-to-yourself-what-you-would-be-` | Epictetus | Discourses 3.23, trans. George Long, 1877 |
| `q-hemingway-courage` | Ernest Hemingway | Dorothy Parker, "The Artist's Reward," The New Yorker, 30 November 1929 (Hemingway's phrase "grace under pressure"; "Courage is" is a later paraphrase) |
| `q-ernest-hemingway-the-world-breaks-everyone-and-afterward-` | Ernest Hemingway | A Farewell to Arms, 1929 (the novel has "many are strong") |
| `q-voltaire-disagree` | Evelyn Beatrice Hall | Evelyn Beatrice Hall (as S. G. Tallentyre), The Friends of Voltaire, 1906 |
| `q-fitzgerald-summer` | F. Scott Fitzgerald | The Great Gatsby, 1925 |
| `q-fitzgerald-beat` | F. Scott Fitzgerald | The Great Gatsby, 1925 |
| `q-fdr-fear` | Franklin D. Roosevelt | First inaugural address, 1933: US government work |
| `q-douglass-power` | Frederick Douglass | West India Emancipation speech, 1857 |
| `q-nietzsche-stronger` | Friedrich Nietzsche | Twilight of the Idols, trans. A. M. Ludovici, 1911 ("That which does not kill me, makes me stronger") |
| `q-nietzsche-without` | Friedrich Nietzsche | Twilight of the Idols, trans. Ludovici, 1911 |
| `q-friedrich-nietzsche-the-man-of-knowledge-must-be-able-not-on` | Friedrich Nietzsche | Thus Spake Zarathustra, trans. Thomas Common, 1909 |
| `q-dostoevsky-future` | Fyodor Dostoevsky | Crime and Punishment, trans. Constance Garnett, 1914 |
| `q-fyodor-dostoevsky-above-all-dont-lie-to-yourself` | Fyodor Dostoevsky | The Brothers Karamazov, trans. Garnett, 1912 |
| `q-shaw-write` | George Bernard Shaw | Man and Superman, "Maxims for Revolutionists," 1903 |
| `q-eliot-george-time` | George Eliot | Adam Bede, 1859 |
| `q-russell-fanatic2` | George Santayana | George Santayana, The Life of Reason, 1905 |
| `q-santayana-history` | George Santayana | The Life of Reason, 1905 |
| `q-truman-buck` | Harry S. Truman | Truman's speeches as president, 1952 and 1953: US government work |
| `q-keller-window` | Helen Keller | We Bereaved, 1929 |
| `q-helen-keller-optimism-is-the-faith-that-leads-to-achi` | Helen Keller | Optimism, 1903 |
| `q-helen-keller-the-best-and-most-beautiful-things-in-th` | Helen Keller | Letter of 1891, in The Story of My Life, 1903 (reworded; she wrote "cannot be seen nor even touched, but just felt in the heart") |
| `q-helen-keller-although-the-world-is-full-of-suffering-` | Helen Keller | Optimism, 1903 |
| `q-thoreau-march` | Henry David Thoreau | Walden, 1854 |
| `q-thoreau-deliberately` | Henry David Thoreau | Walden, 1854 |
| `q-thoreau-rich` | Henry David Thoreau | Journal, 11 March 1856, printed 1906 |
| `q-thoreau-castles` | Henry David Thoreau | Walden, 1854 |
| `q-thoreau-pace` | Henry David Thoreau | Walden, 1854 (condensed) |
| `q-thoreau-genius` | Henry David Thoreau | Walden, 1854 |
| `q-thoreau-time` | Henry David Thoreau | Walden, 1854 |
| `q-henry-david-thoreau-live-each-season-as-it-passes-breathe-th` | Henry David Thoreau | Journal, 23 August 1853, printed 1906 |
| `q-henry-david-thoreau-i-went-to-the-woods-because-i-wished-to-` | Henry David Thoreau | Walden, 1854 (near duplicate of q-thoreau-deliberately) |
| `q-henry-ford-failure-is-simply-the-opportunity-to-beg` | Henry Ford | My Life and Work, 1922 (reworded; he wrote "Failure is only the opportunity more intelligently to begin again") |
| `q-james-h-experience` | Henry James | The Ambassadors, 1903 |
| `q-call-me` | Herman Melville | Moby-Dick, 1851 |
| `q-melville-call` | Herman Melville | Moby-Dick, 1851 |
| `q-melville-better` | Herman Melville | "Hawthorne and His Mosses," 1850 |
| `q-plato-be-kind-for-everyone-you-meet-is-fightin` | Ian Maclaren | Ian Maclaren, 1897 ("Be pitiful, for every man is fighting a hard battle"); the "Be kind" form was in print by 1908 |
| `q-shoulders-giants-1` | Isaac Newton | Letter to Robert Hooke, 1676, printed 1855 |
| `q-newton-shoulders` | Isaac Newton | Letter to Robert Hooke, 1676, printed 1855 |
| `q-james-joyce-mistakes-are-the-portals-of-discovery` | James Joyce | Ulysses, 1922 (condensed from "His errors are volitional and are the portals of discovery") |
| `q-truth-universally` | Jane Austen | Pride and Prejudice, 1813 |
| `q-austen-fancy` | Jane Austen | Emma, 1815 |
| `q-austen-die-of` | Jane Austen | Pride and Prejudice, 1813 |
| `q-austen-confess` | Jane Austen | Pride and Prejudice, 1813 |
| `q-jane-austen-the-person-be-it-gentleman-or-lady-who-h` | Jane Austen | Northanger Abbey, 1817 |
| `q-japanese-proverb-fall-seven-times-stand-up-eight` | Japanese Proverb | Traditional proverb |
| `q-rousseau-chains` | Jean-Jacques Rousseau | The Social Contract, trans. G. D. H. Cole, 1913 |
| `q-dewey-democracy` | John Dewey | "The Need of an Industrial Education in an Industrial Democracy," 1916 (original: "has to be born anew") |
| `q-john-donne-no-man-is-an-island-entire-of-itself-eve` | John Donne | Devotions upon Emergent Occasions, 1624 |
| `q-jfk-ask` | John F. Kennedy | Inaugural address, 1961: US government work |
| `q-keats-thing-of-beauty` | John Keats | Endymion, 1818 |
| `q-keats-truth` | John Keats | "Ode on a Grecian Urn," 1820 |
| `q-keats-truth-beauty` | John Keats | "Ode on a Grecian Urn," 1820 (near duplicate of q-keats-truth) |
| `q-mill-experiment` | John Stuart Mill | On Liberty, 1859 |
| `q-mill-opinion` | John Stuart Mill | On Liberty, 1859 |
| `q-mill-experiments` | John Stuart Mill | On Liberty, 1859 |
| `q-kahlil-gibran-beauty-is-eternity-gazing-at-itself-in-a` | Kahlil Gibran | The Prophet, 1923 |
| `q-kahlil-gibran-work-is-love-made-visible` | Kahlil Gibran | The Prophet, 1923 |
| `q-kahlil-gibran-the-deeper-that-sorrow-carves-into-your-` | Kahlil Gibran | The Prophet, 1923 |
| `q-leo-tolstoy-if-you-want-to-be-happy-be` | Kozma Prutkov | Kozma Prutkov, Fruits of Reflection, 1850s (literal rendering of five words) |
| `q-thousand-miles` | Lao Tzu | Tao Te Ching ch. 64, trans. Lionel Giles, 1904 ("A journey of a thousand miles began with a single step") |
| `q-laotzu-thousand-miles` | Lao Tzu | Tao Te Ching ch. 64, trans. Lionel Giles, 1904 (near duplicate of q-thousand-miles) |
| `q-lao-tzu-he-who-knows-does-not-speak-he-who-speak` | Lao Tzu | Tao Te Ching ch. 56, close to Lionel Giles, 1904 ("Those who know do not speak; those who speak do not know") |
| `q-lao-tzu-the-wise-man-does-not-lay-up-his-own-tre` | Lao Tzu | Tao Te Ching ch. 81, trans. John Chalmers, 1868 (condensed: "The sage does not lay up treasures. The more he does for others, the more he has of his own") |
| `q-tolstoy-art` | Leo Tolstoy | What Is Art?, trans. Aylmer Maude, 1898 |
| `q-leonardo-da-vinci-he-who-thinks-little-errs-much` | Leonardo da Vinci | Thoughts on Art and Life, trans. Maurice Baring, 1906 |
| `q-leonardo-da-vinci-iron-rusts-from-disuse-water-loses-its-p` | Leonardo da Vinci | Edward MacCurdy, Leonardo da Vinci's Note-Books, 1906 (condensed) |
| `q-byron-mad` | Lord Byron | "She Walks in Beauty," 1815 |
| `q-pasteur-prepared` | Louis Pasteur | Lecture at Lille, 1854; English in Vallery-Radot, The Life of Pasteur, from 1902 ("chance favours only the prepared mind") |
| `q-marcus-aurelius-if-it-is-not-right-do-not-do-it-if-it-is` | Marcus Aurelius | Meditations 12.17, trans. George Long, 1862 |
| `q-marie-curie-i-was-taught-that-the-way-of-progress-wa` | Marie Curie | Pierre Curie, with her autobiographical notes, trans. Charlotte and Vernon Kellogg, 1923 (original: "is neither swift nor easy") |
| `q-twain-truth` | Mark Twain | Following the Equator, 1897 |
| `q-twain-courage` | Mark Twain | Pudd'nhead Wilson, 1894 |
| `q-twain-easier` | Mark Twain | Following the Equator, 1897 |
| `q-twain-clothes` | Mark Twain | More Maxims of Mark, compiled by Merle Johnson, 1927 |
| `q-twain-traveling` | Mark Twain | The Innocents Abroad, 1869 |
| `q-trail-1` | Muriel Strode | "Wind-Wafted Wild Flowers," The Open Court, 1903 (reworded; she wrote "I will not follow where the path may lead, but I will go where there is no path, and I will leave a trail") |
| `q-small-step` | Neil Armstrong | Apollo 11, 1969: US government work (a NASA astronaut on duty) |
| `q-nikola-tesla-i-do-not-think-there-is-any-thrill-that-` | Nikola Tesla | "My Inventions," Electrical Experimenter, 1919 |
| `q-rising-1` | Oliver Goldsmith | Oliver Goldsmith, The Bee, 1759 (reworded in the form often credited to Mandela; near duplicate of q-confucius-our-greatest-glory) |
| `q-confucius-our-greatest-glory` | Oliver Goldsmith | Oliver Goldsmith, The Bee, 1759 |
| `q-wilde-stars` | Oscar Wilde | Lady Windermere's Fan, 1892 |
| `q-wilde-experience` | Oscar Wilde | Lady Windermere's Fan, 1892 (reworded; the play has "Experience is the name every one gives to their mistakes") |
| `q-wilde-nothing-prepare` | Oscar Wilde | Lady Windermere's Fan, 1892 (reworded; near duplicate of q-wilde-nothing) |
| `q-wilde-nothing` | Oscar Wilde | Lady Windermere's Fan, 1892 |
| `q-wilde-truth` | Oscar Wilde | The Importance of Being Earnest, 1895 |
| `q-wilde-life` | Oscar Wilde | "The Soul of Man under Socialism," 1891 |
| `q-oscar-wilde-i-am-so-clever-that-sometimes-i-dont-und` | Oscar Wilde | "The Remarkable Rocket," 1888 |
| `q-oscar-wilde-the-only-way-to-get-rid-of-a-temptation-` | Oscar Wilde | The Picture of Dorian Gray, 1890 |
| `q-ovid-dripping-water-hollows-out-stone-not-thr` | Ovid | Latin proverb after Ovid, Letters from the Black Sea 4.10 (the "not through force" half is a medieval addition) |
| `q-shelley-power` | Percy Bysshe Shelley | "Ozymandias," 1818 |
| `q-plato-beginning` | Plato | Republic, trans. Jowett, 1871 |
| `q-plato-at-the-touch-of-love-everyone-becomes-a-` | Plato | Symposium, trans. Jowett, 1871 ("at the touch of him every one becomes a poet") |
| `q-plutarch-painting-is-silent-poetry-and-poetry-is-` | Plutarch | Moralia 346f, quoting Simonides (literal rendering of the classical maxim) |
| `q-tagore-faith` | Rabindranath Tagore | Fireflies, 1928, written in English (the original adds "and sings") |
| `q-emerson-friend` | Ralph Waldo Emerson | "Friendship," Essays: First Series, 1841 |
| `q-emerson-trust` | Ralph Waldo Emerson | "Self-Reliance," 1841 |
| `q-emerson-day` | Ralph Waldo Emerson | "Works and Days," Society and Solitude, 1870 |
| `q-ralph-waldo-emerson-the-earth-laughs-in-flowers` | Ralph Waldo Emerson | "Hamatreya," Poems, 1847 |
| `q-burns-mice` | Robert Burns | "To a Mouse," 1786 (anglicized) |
| `q-roads-diverged` | Robert Frost | "The Road Not Taken," Mountain Interval, 1916 |
| `q-frost-road` | Robert Frost | "The Road Not Taken," Mountain Interval, 1916 |
| `q-frost-poem-comma` | Robert Frost | "Acquainted with the Night," West-Running Brook, 1928 |
| `q-frost-fences` | Robert Frost | "Mending Wall," North of Boston, 1914 |
| `q-robert-frost-the-best-way-out-is-always-through` | Robert Frost | "A Servant to Servants," North of Boston, 1914 |
| `q-ingersoll-happiness` | Robert G. Ingersoll | Ingersoll's lectures, 1870s and 1880s (he died in 1899) |
| `q-coleridge-water` | Samuel Taylor Coleridge | The Rime of the Ancient Mariner, 1798 |
| `q-seneca-anger` | Seneca | On Anger 2.29, trans. Aubrey Stewart, 1900 |
| `q-seneca-we-suffer-more-often-in-imagination-than` | Seneca | Letters to Lucilius 13.4, trans. R. M. Gummere, 1917 |
| `q-seneca-as-long-as-you-live-keep-learning-how-to` | Seneca | Letters to Lucilius 76.3, trans. Gummere, 1920 |
| `q-seneca-it-is-not-the-man-who-has-too-little-but` | Seneca | Letters to Lucilius 2.6, trans. Gummere, 1917 |
| `q-unexamined-life-1` | Socrates | Plato, Apology, trans. Benjamin Jowett, 1871 |
| `q-socrates-self` | Socrates | Plato, Apology, trans. Jowett, 1871 (near duplicate of q-unexamined-life-1) |
| `q-anthony-failure` | Susan B. Anthony | Speech at her 86th birthday, February 1906, reported in the press |
| `q-roosevelt-arena` | Theodore Roosevelt | "Citizenship in a Republic," Paris, 1910 |
| `q-roosevelt-do-what-you-can` | Theodore Roosevelt | Theodore Roosevelt: An Autobiography, 1913 (he credits Squire Bill Widener) |
| `q-roosevelt-tr` | Theodore Roosevelt | Minnesota State Fair speech, 1901 |
| `q-theodore-roosevelt-far-and-away-the-best-prize-that-life-ha` | Theodore Roosevelt | Labor Day speech, Syracuse, 1903 (also a US government work) |
| `q-theodore-roosevelt-nothing-in-the-world-is-worth-having-or-` | Theodore Roosevelt | Roosevelt speech, 1903 (he died in 1919) |
| `q-edison-perspiration` | Thomas Edison | Idaho Daily Statesman, 6 May 1901; Dyer and Martin, Edison: His Life and Inventions, 1910 |
| `q-jefferson-i-like-the-dreams` | Thomas Jefferson | Letter to John Adams, 1 August 1816 |
| `q-jefferson-honesty` | Thomas Jefferson | Letter to Nathaniel Macon, 12 January 1819 |
| `q-jefferson-question` | Thomas Jefferson | Letter to Peter Carr, 10 August 1787 |
| `q-jefferson-truth` | Thomas Jefferson | Virginia Statute for Religious Freedom, 1786 |
| `q-jefferson-tree` | Thomas Jefferson | Letter to William Smith, 13 November 1787 |
| `q-paine-summer-soldier` | Thomas Paine | The American Crisis I, 1776 |
| `q-paine-character` | Thomas Paine | The American Crisis XIII, 1783 |
| `q-paine-times` | Thomas Paine | The American Crisis I, 1776 |
| `q-thucydides-strong` | Thucydides | History of the Peloponnesian War, trans. Richard Crawley, 1874 |
| `q-woolf-room` | Virginia Woolf | A Room of One's Own, 1929 |
| `q-woolf-lock` | Virginia Woolf | A Room of One's Own, 1929 |
| `q-voltaire-doubt` | Voltaire | Letter to Frederick the Great, 6 April 1767 (near-literal rendering of one line) |
| `q-voltaire-garden` | Voltaire | Candide, 1759; English translations from 1759 |
| `q-voltaire-the-secret-of-being-a-bore-is-to-tell-ev` | Voltaire | "Discours en vers sur l'homme," 1738 (literal rendering of one line) |
| `q-voltaire-common-sense-is-not-so-common` | Voltaire | Philosophical Dictionary, 1764 (literal rendering) |
| `q-voltaire-the-best-is-the-enemy-of-the-good` | Voltaire | "La Bégueule," 1772, after an older Italian proverb (literal rendering) |
| `q-dubois-color` | W. E. B. Du Bois | John Brown, 1909 |
| `q-whitman-multitudes` | Walt Whitman | "Song of Myself," Leaves of Grass, 1855 |
| `q-walt-whitman-i-exist-as-i-am-that-is-enough` | Walt Whitman | "Song of Myself," Leaves of Grass, 1855 |
| `q-walt-whitman-resist-much-obey-little` | Walt Whitman | "To the States," Leaves of Grass, 1860 |
| `q-ernest-hemingway-there-is-nothing-noble-in-being-superior` | Walter L. Sheldon | W. L. Sheldon, Ethical Addresses, April 1897 (wording varies slightly) |
| `q-excellence-habit` | Will Durant | Will Durant, The Story of Philosophy, 1926 |
| `q-aristotle-habit` | Will Durant | Will Durant, The Story of Philosophy, 1926 (near duplicate of q-excellence-habit) |
| `q-aristotle-quality-is-not-an-act-it-is-a-habit` | Will Durant | Will Durant, The Story of Philosophy, 1926, misquoted (he wrote "Excellence, then, is not an act, but a habit") |
| `q-cather-life` | Willa Cather | The Song of the Lark, 1915 |
| `q-huxley-doors` | William Blake | William Blake, The Marriage of Heaven and Hell, 1790 |
| `q-william-blake-the-road-of-excess-leads-to-the-palace-o` | William Blake | The Marriage of Heaven and Hell, 1790 |
| `q-william-blake-a-truth-thats-told-with-bad-intent-beats` | William Blake | "Auguries of Innocence," printed 1863 |
| `q-yeats-dance` | William Butler Yeats | "Among School Children," The Tower, 1928 |
| `q-hamlet` | William Shakespeare | Hamlet, 1603 |
| `q-shakespeare-this-above` | William Shakespeare | Hamlet, 1603 |
| `q-shakespeare-no-legacy` | William Shakespeare | All's Well That Ends Well, 1623 |
| `q-shakespeare-sweets` | William Shakespeare | The Merchant of Venice, 1600 |
| `q-william-shakespeare-some-are-born-great-some-achieve-greatne` | William Shakespeare | Twelfth Night, 1623 |
| `q-william-shakespeare-the-fool-doth-think-he-is-wise-but-the-w` | William Shakespeare | As You Like It, 1623 |
| `q-william-shakespeare-brevity-is-the-soul-of-wit` | William Shakespeare | Hamlet, 1603 |
| `q-william-shakespeare-cowards-die-many-times-before-their-deat` | William Shakespeare | Julius Caesar, 1623 |
| `q-william-shakespeare-whats-done-cannot-be-undone` | William Shakespeare | Macbeth, 1623 |
| `q-william-shakespeare-better-three-hours-too-soon-than-a-minut` | William Shakespeare | The Merry Wives of Windsor, 1602 |
| `q-william-shakespeare-the-course-of-true-love-never-did-run-sm` | William Shakespeare | A Midsummer Night's Dream, 1600 |
| `q-william-shakespeare-love-all-trust-a-few-do-wrong-to-none` | William Shakespeare | All's Well That Ends Well, 1623 |
| `q-william-shakespeare-our-doubts-are-traitors-and-make-us-lose` | William Shakespeare | Measure for Measure, 1623 |
| `q-wordsworth-emotion` | William Wordsworth | Preface to Lyrical Ballads, 1800 |

## Authors in a single verdict

The corpus credits 180 authors. These authors have two or more quotes, all with the same verdict, so each can be settled in one decision:

- **All Remove** (35 authors): Albert Camus (5), Anaïs Nin (2), Anne Frank (3), Arthur C. Clarke (2), Bruce Lee (2), Carl Rogers (4), Gabriel García Márquez (3), George Orwell (6), Hannah Arendt (4), Isaac Asimov (2), Italo Calvino (2), J.K. Rowling (3), J.R.R. Tolkien (3), James Baldwin (5), Jean-Paul Sartre (3), John Steinbeck (4), Jorge Luis Borges (3), Kurt Vonnegut (5), Leon C. Megginson (2), Margaret Atwood (2), Martin Luther King Jr. (4), Maya Angelou (4), Rainer Maria Rilke (3), Ray Bradbury (2), Richard Feynman (5), Simone de Beauvoir (2), Stephen Hawking (2), Steve Jobs (5), Søren Kierkegaard (2), T. S. Eliot (5), Toni Morrison (5), Umberto Eco (2), Ursula K. Le Guin (3), Warren Buffett (2), William Faulkner (2).
- **All Check** (4 authors): Grace Hopper (2), Henry Thomas Buckle (2), Johann Wolfgang von Goethe (2), Josh Billings (2).
- **All Keep** (26 authors): Abraham Lincoln (3), Aristotle (2), Benjamin Franklin (5), Charles Darwin (3), Charles Dickens (3), Epictetus (2), George Santayana (2), Henry David Thoreau (9), Herman Melville (3), Isaac Newton (2), Jane Austen (5), John Keats (3), John Stuart Mill (3), Kahlil Gibran (3), Oliver Goldsmith (2), Oscar Wilde (8), Ralph Waldo Emerson (4), Socrates (2), Theodore Roosevelt (5), Thomas Jefferson (5), Thomas Paine (3), Voltaire (5), Walt Whitman (3), Will Durant (3), William Blake (3), William Shakespeare (13).

These 29 authors are split and need a look line by line: Albert Einstein (5 Remove, 1 Keep); Aldous Huxley (2 Remove, 1 Keep); Arthur Schopenhauer (1 Check, 1 Keep); Bertrand Russell (3 Remove, 2 Keep); Blaise Pascal (1 Check, 2 Keep); Buddha (1 Remove, 1 Check); Carl Jung (3 Remove, 1 Keep); Carl Sagan (9 Remove, 1 Keep); Carl Sandburg (2 Remove, 1 Keep); Cicero (1 Remove, 1 Check); Emily Dickinson (2 Remove, 3 Keep); Ernest Hemingway (3 Remove, 2 Keep); F. Scott Fitzgerald (3 Remove, 2 Keep); Friedrich Nietzsche (4 Remove, 1 Check, 3 Keep); Fyodor Dostoevsky (1 Remove, 2 Keep); George Bernard Shaw (1 Remove, 1 Keep); Helen Keller (1 Remove, 1 Check, 4 Keep); Henry James (1 Remove, 1 Keep); Lao Tzu (4 Remove, 4 Keep); Leo Tolstoy (1 Remove, 4 Check, 1 Keep); Leonardo da Vinci (1 Remove, 2 Keep); Marcus Aurelius (2 Remove, 3 Check, 1 Keep); Mark Twain (1 Remove, 5 Keep); Nikola Tesla (1 Remove, 1 Keep); Plato (1 Check, 2 Keep); Plutarch (1 Check, 1 Keep); Robert Frost (2 Remove, 5 Keep); Seneca (1 Remove, 3 Check, 4 Keep); Virginia Woolf (1 Remove, 2 Keep).

The other 86 authors have one quote each: 35 under Remove, 14 under Check and 37 under Keep.

## Removed on December 22, 2026

Not for copyright: for the words. Each of these had a note in `src/data/quote-sources.json` saying that the credit or the wording was not right. Seven more like them were put into their author's own words, and `npm run quotes` now fails when a source note speaks against the quote it belongs to.

| Quote | Why it went |
| --- | --- |
| `q-carl-sagan-the-absence-of-evidence-is-not-evidence-` | A saying in print by 1895; the person credited did not say it first, and the site names no quote as anonymous. |
| `q-rising-1` | A later wording of `q-confucius-our-greatest-glory`, which has the author's own. |
| `q-wilde-nothing-prepare` | A slip for `q-wilde-nothing`, which has the play's words. |
| `q-aristotle-quality-is-not-an-act-it-is-a-habit` | A misquotation of `q-excellence-habit`. |
| `q-james-joyce-mistakes-are-the-portals-of-discovery` | Cut down from `q-joyce-a-man-of-genius-makes-no-mistakes-his-er`. |
| `q-helen-keller-the-best-and-most-beautiful-things-in-th` | A rewording of a line in `q-keller-if-the-light-were-not-in-your-eyes-dear`. |
