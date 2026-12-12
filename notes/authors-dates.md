**Live since November 22, 2026:** the owner approved the list as written ("go ahead as written"); every entry has `review: false`.

# Authors' dates for On this day: a draft for the owner

Drafted November 22, 2026, on `task/authors`, for the owner's answer Q14 (TODO.md, "Authors' dates for On this day"; notes/on-this-day.md). Nothing here is live.

## What it is for

Thirty-three days of the year have no speech of the library within three days, and the Today page's On this day row says "No speech in the library was given this week." On those days alone, the row would instead name an author of the library born or died on that date, with a text of theirs to open:

- On the day itself: "Born on this day in 1775, Jane Austen", with *Pride and Prejudice* on the line under it.
- Within three days: "Born this week in 1811, William Makepeace Thackeray", with *Vanity Fair*.

A day with a speech near keeps its speech. Where several authors are equally near, the years take them in turn, as several speeches on one day do.

## How it stays off

The entries are in `src/data/author-dates.json`, read by `src/_data/dailyPicks.js` (through `lib/author-dates.js`; until the day's set of December 12, 2026 by `src/_data/authorDays.js`, for a row of its own). Each carries `"review": true`. An entry under review is built only when the build is given `GT_AUTHOR_DATES=1`, so the live site's `/data/on-this-day.json` is the speeches alone, byte for byte as before. To put an entry live, check its date and text below and set its `review` to `false`; once all are checked, the flag is no longer needed. A public What's new entry goes with the first live entry.

`npm run author-dates` (`scripts/check-author-dates.mjs`) checks the list: every date real, every author and text in the library with a page, every entry in this note, and with the flag on every one of the empty days filled and every link a page of the build. With a build in `_site` and a server at `BASE_URL`, it also opens /today/ with the clock set to December 16 and to March 27.

## The source

Each date is from general reference knowledge of these authors, and only well-known figures whose dates are settled are listed. The owner asked for a source to review; please check each row against a reference you trust (an encyclopedia or the author's national biography) before clearing `review`. Fyodor Dostoevsky's birth is given in the Gregorian calendar (November 11, 1821; October 30 in the Russian calendar of the day).

## The entries (35, by date)

| Date | | Author | Text linked | Fills these empty days |
|---|---|---|---|---|
| March 26, 1874 | Born | Robert Frost | *North of Boston* (/library/north-of-boston/) | March 27 (near) |
| March 26, 1892 | Died | Walt Whitman | *Leaves of Grass* (/library/leaves-of-grass/) | March 27 (near) |
| March 28, 1941 | Died | Virginia Woolf | *Mrs. Dalloway* (/library/mrs-dalloway/) | March 27 (near) |
| May 14, 1912 | Died | August Strindberg | *The Red Room* (/library/the-red-room-strindberg/) | May 14 |
| May 15, 1856 | Born | L. Frank Baum | *The Wonderful Wizard of Oz* (/library/wizard-of-oz/) | May 15, May 16 (near) |
| May 15, 1886 | Died | Emily Dickinson | *Because I could not stop for Death* (/poetry/p-dickinson-because-i-could-not-stop/) | May 16 (near), May 15 |
| May 17, 1873 | Born | Dorothy M. Richardson | *Pointed Roofs* (/library/pointed-roofs/) | May 17, May 16 (near) |
| May 18, 1872 | Born | Bertrand Russell | *The Problems of Philosophy* (/library/the-problems-of-philosophy/) | May 18 |
| June 17, 1957 | Died | Dorothy M. Richardson | *Pointed Roofs* (/library/pointed-roofs/) | June 16 (near), June 17, June 18 (near) |
| June 19, 1937 | Died | J. M. Barrie | *Peter and Wendy* (/library/peter-pan/) | June 19, June 18 (near) |
| July 18, 1811 | Born | William Makepeace Thackeray | *Vanity Fair* (/library/vanity-fair/) | July 19 (near) |
| July 18, 1817 | Died | Jane Austen | *Persuasion* (/library/persuasion/) | July 19 (near) |
| August 20, 1890 | Born | H. P. Lovecraft | *The Call of Cthulhu* (/library/the-call-of-cthulhu/) | August 19 (near), August 20, August 21 (near) |
| August 22, 1904 | Died | Kate Chopin | *The Awakening* (/library/the-awakening/) | August 22, August 23 (near), August 21 (near) |
| August 24, 1872 | Born | Max Beerbohm | *Zuleika Dobson* (/library/zuleika-dobson/) | August 24, August 23 (near) |
| August 25, 1776 | Died | David Hume | *An Enquiry Concerning Human Understanding* (/library/an-enquiry-concerning-human-understanding/) | August 25 |
| August 25, 1900 | Died | Friedrich Nietzsche | *Beyond Good and Evil* (/library/beyond-good-and-evil/) | August 25 |
| August 26, 1910 | Died | William James | *Pragmatism* (/library/pragmatism/) | August 26 |
| August 27, 1871 | Born | Theodore Dreiser | *Sister Carrie* (/library/sister-carrie/) | August 27 |
| November 11, 1821 | Born | Fyodor Dostoevsky | *Crime and Punishment* (/library/crime-and-punishment/) | November 10 (near), November 11 |
| November 12, 1815 | Born | Elizabeth Cady Stanton | *The Solitude of Self* (/speeches/solitude-of-self/) | November 12 |
| November 12, 1865 | Died | Elizabeth Gaskell | *North and South* (/library/north-and-south/) | November 12 |
| November 13, 1850 | Born | Robert Louis Stevenson | *Treasure Island* (/library/treasure-island/) | November 13 |
| November 14, 1915 | Died | Booker T. Washington | *Up from Slavery* (/library/up-from-slavery/) | November 14 |
| December 16, 1775 | Born | Jane Austen | *Pride and Prejudice* (/library/pride-and-prejudice/) | December 16 |
| December 16, 1899 | Born | Noël Coward | *Hay Fever* (/library/hay-fever/) | December 16 |
| December 17, 1873 | Born | Ford Madox Ford | *The Good Soldier* (/library/the-good-soldier/) | December 17 |
| December 17, 1957 | Died | Dorothy L. Sayers | *Whose Body?* (/library/whose-body/) | December 17 |
| December 18, 1870 | Born | Saki | *Tobermory* (/stories/tobermory/) | December 18 |
| December 19, 1848 | Died | Emily Brontë | *Wuthering Heights* (/library/wuthering-heights/) | December 19, December 20 (near) |
| December 21, 1804 | Born | Benjamin Disraeli | *Sybil* (/library/sybil/) | December 20 (near) |
| December 28, 1856 | Born | Woodrow Wilson | *The New Freedom* (/library/the-new-freedom/) | December 28 |
| December 29, 1809 | Born | William Ewart Gladstone | *On Domestic and Foreign Affairs* (/speeches/gladstone-west-calder/) | December 29 |
| December 29, 1894 | Died | Christina Rossetti | *Remember* (/poetry/po-rossetti-remember/) | December 29 |
| December 30, 1865 | Born | Rudyard Kipling | *The Jungle Book* (/library/the-jungle-book/) | December 30 |

"(near)" means the day takes the entry as "this week", not "on this day". In a year when two or three entries are equally near, the year chooses among them, so an entry listed only with "(near)" days shows in some years and not others.

## The 33 empty days and what fills them

- On the day itself (23): May 14, 15, 17 and 18; June 17 and 19; August 20, 22, 24, 25, 26 and 27; November 11, 12, 13 and 14; December 16, 17, 18, 19, 28, 29 and 30.
- Within three days (10): March 27; May 16; June 16 and 18; July 19; August 19, 21 and 23; November 10; December 20.

## Left out

- Omar Khayyám (May 18, 1048): his birth date comes from a later astrological reckoning and is not settled. May 18 has Bertrand Russell.
- Oliver Goldsmith (November 10): the year of his birth is uncertain (1728 or 1730).
- Augustine of Hippo (November 13, 354): an ancient date; November 13 has Robert Louis Stevenson.
- Jules Verne (died March 24, 1905): three days from March 27, where three nearer entries already stand.
- Robert Burns (died July 21, 1796), Ernest Hemingway (born July 21, 1899) and George Eliot (died December 22, 1880): two days from an empty day that has an entry one day away, so they would never show.
- Days that already have a speech near were not looked at; authors' dates are only for the empty days.
