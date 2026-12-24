# Music and radio

Written December 23, 2026. The owner asked that day for more music and "a 'radio station' option". This is the plan as drawn before anything was built; what was decided after it comes first below.

- **The boards:** https://claude.ai/artifact/ThfAuq4khK7LzqBCG2d8Jm (private). They show ten screens at 390 and 1440 px in both themes, drawn over the site's own pages, and a sample station that plays.
- **The recordings, one by one:** `notes/data/music-candidates.tsv`, each with its work, composer, player, length, license, and source.
- **The icon's drawings:** `notes/boards/music/icon.mjs`.

## Decided, December 23, 2026

The owner, in the coordinating session, after seeing the plan's questions and their recommended answers: "I want to maximize the music available and poems available and books available." The owner did not answer the questions one by one. **The coordinating session** took the recommended answers in their place, and asked for more music than the 484: the rest of the CC0 catalog of the maker found, more classical recordings by named players, and the old discs and the bands one by one, each kept only where every author died in 1955 or earlier and the recording is free. Sung and noisy ones go on a shelf of their own, off the stations. All of it stays under 8 GB.

**Built:** release 1, the two stations and Stop after, joined as release 797 on `task/train-9`.

**Measured, not heard:** the calm pieces (`notes/data/music-measured.tsv`). **There are 134, not 142.** Eight are the same recording listed twice, sample for sample. So where this plan says 142 below, read 134 pieces and 11.0 hours, and where it says 484, read 476. The full catalog of 742 may hold more repeats.

- **Voices.** A sound classifier listened for speech and singing in all of them. It scored nothing on four recordings known to have no voice, and it found the talk in the cafe recording. In four pieces it heard speech for certain, and they are left out: "Waiting Around", "Puppy Love", "Mixed Signals", and "Not It". The speech may also be borrowed from a film or a record, which CC0 on the music does not free. Ten more may hold a voice, or a synthesizer that sounds like a choir. A person should hear them. The other 120 scored next to nothing.
- **Loudness.** They run from -29.6 to -8.2 LUFS, so each must be brought to one loudness. None ranges more than 14.7 LU. Four of the 120 have a rise of 12 LU or more within three seconds, and should be heard too: "One Night in France", "Forgotten Keep Sakes", "Something in the Air", and "Music Box 14".
- **So 116 pass every measure**, the pieces already on the site among them. Nobody has listened to the new ones. A measure can miss a voice, and it cannot tell whether a piece is pleasant to type to.

**The classical recordings, measured** (`notes/data/music-classical-measured.tsv`), by the same rules, on December 23, 2026: all 342 files came, 28.3 hours, each as long as its record says, and none twice. **230 pass every measure, 13.9 hours.** Nobody has listened to them.

| From | Recordings | Pass |
|---|---|---|
| The three open Bach projects | 99 | 96 |
| For Musopen, Chopin | 99 | 68 |
| Musopen, Bach | 32 | 28 |
| Musopen String Quartet | 37 | 21 |
| Musopen, Schubert | 26 | 12 |
| Czech National Symphony Orchestra | 49 | 5 |

- **The other 112 are as free as these.** They rise 12 LU or more within three seconds (70), range more than 15 LU (73), or scored above 0.1 for a voice (27); many do two of these. The voice score is mostly an orchestra taken for a choir. One should be heard: "La Malinconia", in Beethoven's sixth quartet, where the classifier heard speech at the 24th second.
- **So there is no Orchestra station.** An orchestra goes from a whisper to a shout, by as much as 33 LU at once. Those recordings belong on their composers' shelves, where a person chooses them.
- **Stations the 230 allow:** Bach at the keyboard (124 pieces), Quiet piano grown with the calm Chopin and Schubert, and Strings (21).

### The rest of the maker's catalog, measured

On December 24, 2026 the other 600 pieces by HoliznaCC0 were measured the same way (`notes/data/music-more-measured.tsv`). Every album's page says CC0. **355 pass, 17.5 hours.** Of the 245 left out, 232 scored above 0.1 for a voice, and most of those are songs. Nobody has listened to them. A shelf was given by the album a piece comes from:

| Shelf | Pieces | Hours | Proposed |
|---|---|---|---|
| Old games | 109 | 5.8 | A new station of game music and chip tunes. Four more were left out: their titles hint at a product |
| Synths | 70 | 3.4 | A new station |
| Lo-fi | 48 | 2.4 | Join Lo-fi on December 30, 2026, in a new entry |
| The seasons | 24 | 1.3 | Hold, for the rule below |
| None yet | 85 | 3.8 | Hold for the Music page |
| Left out for a title | 15 | 0.7 | Leave out: a drug, a death, or a joke not for a child |

The 227 pieces of the first three are made: 511 MB, which brings all the music to 1.48 GB of the 8 allowed. A checksum for each is in `notes/data/music-more-sha256.txt`.

### Stations for a season: a rule, not built

A seasonal station is a station like any other, shown for part of the year.

- **Christmas:** from December 1 to January 6. Seven pieces pass, 22 minutes, which is too few for a station. More carols must be found first, each free in both the tune and the recording.
- **Halloween:** from October 16 to October 31. Seventeen pieces pass, about an hour.
- **By the visitor's own calendar.** The clock says what is on, the same for everyone. The visitor's own date says only whether the station is offered.
- **When the season ends,** the station leaves the picker at the next page. A person who had chosen it keeps no silent choice: their sound goes to Lo-fi, and the line under the picker says so.
- **Off by a person's wish.** A seasonal station plays only when chosen, so it needs no switch of its own.
- **When to build it:** in the fall of 2027, for Halloween first.

### The ten to hear first

Nobody has listened to the 224 pieces that joined. These came nearest the limits: 12 LU for the steepest rise, 15 LU for the range, 0.1 for a voice.

| Piece | Hear it at | Why |
|---|---|---|
| Chopin, Impromptu No. 3 in G-flat major | 6:13 | rises 11.8 LU |
| Chopin, Polonaise in G minor, B. 1 | 0:24 | rises 11.7 LU |
| Haydn, "The Lark", Allegro moderato | 3:55 | rises 11.7 LU |
| Schubert, Sonata D. 568, Andante molto | 5:03 | rises 11.5 LU |
| Chopin, Prelude in G-sharp minor, Op. 28 No. 12 | 1:12 | rises 11.5 LU |
| Chopin, Impromptu No. 1 in A-flat major | 4:26 | rises 11.5 LU |
| Chopin, Mazurka in A-flat major, Op. 24 No. 3 | 1:05 | ranges 14.5 LU |
| Chopin, Waltz in A minor, Op. 34 No. 2 | 0:58 | ranges 14.2 LU |
| Chopin, Cello Sonata, Largo | 1:58 | ranges 14.0 LU; voice 0.06 |
| Borodin, Quartet No. 1, first movement | 0:41 | highest voice score, 0.08; rises 10.8 LU |

## To decide

| | Question | Recommended |
|---|---|---|
| 1 | Which music? | The 484 recordings that are CC0 or were put in the public domain by their makers. Leave out the 127 by military bands and the 594 old discs. |
| 2 | Where does it play from? | Our own data host. Not from the Internet Archive. |
| 3 | Stations of our own? | Yes: eight, kept to the clock, with no server. |
| 4 | Outside radio stations? | No. |
| 5 | Two-tone beats? | No. |
| 6 | More recordings of places? | Seven of the 39, once each is read on its own page. |
| 7 | The icon for Music | The field radio. |
| 8 | What ships first? | The player and two stations made from the music already here. |
| 9 | Four raised calm ceilings (section 8) | Yes. |

## Today

The site has 17 pieces of music, 4 recordings of places, and 6 sounds made in the browser. They are 39.2 MB, inside the repository, against a limit of 40 MB, so new files need another home. One sound plays at a time. It goes on from page to page, from the second where it was, and it never starts by itself.

## 1. More music

### What was checked

A catalog of 1,063 recordings had been gathered before. On December 23, 2026 the license on the Internet Archive's own record was read again for all 680 items that hold them, and the full record for the 86 items that are not old discs. Every item says CC0 or public domain. None is noncommercial, share-alike, or silent.

That label is not enough. The Archive says it does not vouch for it, and the person who uploads an item chooses it. A search there for CC0 music brought up a well-known game's soundtrack and a film's, so a label counts only when the maker can be shown to have given the recording away. For music, two things must be free: the work and the recording of it.

| Recordings | Count | The work | The recording | Use? |
|---|---|---|---|---|
| Bach, from three open projects | 99 | Free everywhere | CC0, by the player's own project | Yes |
| Chopin, for Musopen | 99 | Free everywhere | CC0, uploaded by Musopen's founder | Yes |
| Orchestra, string quartets, Schubert, and a second Goldberg, for Musopen | 144 | Free everywhere | Public domain: paid for by Musopen's backers so that it would be | Yes |
| Bands of the United States services | 127 | Some are not free outside the United States | Works of the United States government | No |
| Discs published from 1901 to 1925 | 594 | Some are not free outside the United States | Free in the United States by a law of its own | No |

So **342 of the 1,063** can be used: 198 are CC0 and 144 are public domain. They last 28.2 hours. **None asks for credit.** All will have it.

"Free everywhere" means free wherever copyright ends 70 years after a composer's death: the last of these composers, Josef Suk, died in 1935.

### Why not the old discs

A disc published through 1925 is free in the United States because a law of 2018 ends its protection there after 100 years. For a visitor elsewhere, two other questions decide.

- **The recording.** The European Union and the United Kingdom protected a recording for 50 years, and in 2013 made it 70 for those still protected. A disc of 1925 had run out long before. The recording is seldom the trouble. This rests on a search, not on the text of the laws.
- **The work.** Most of Europe counts 70 years from the death of the last author. A song of 1922 is free in the United States, and is not free there if its composer or lyricist died after 1955. Zez Confrey, whose piano pieces are among the discs, died in 1971, and Fritz Kreisler in 1962.

Each of the 594 would need every author's year of death. Nearly half (268) are sung, and all were made through a horn, with a steady hiss. They are history more than company for typing. A station of old instrumental records could come later, disc by disc.

### Why not the bands

The recordings are the government's, and so free in the United States. The marches are not all free: Karl King died in 1971, and Vasily Agapkin in 1964. A band also plays from an arrangement, which can have an owner that the record does not name. Marches are loud besides.

### New music for typing

The best source found is one maker, HoliznaCC0, who made 11 of the 17 pieces here now. On December 23, 2026 the maker's pages on the Free Music Archive listed **742 pieces on 86 albums, every album CC0**. The eight calm albums:

| | Pieces | Length |
|---|---|---|
| Lo-fi (six albums) | 108 | 4.9 hours |
| Long, still pieces with no beat | 16 | 6 hours |
| Music box | 18 | 24 minutes |

That is **142 pieces and 11.3 hours**. The 11 already here are among the 108. Albums that are loud, sad by name, or made for frightening games were left out. The titles were read and the music was not heard. Each piece must be heard for words, sudden loud places, and a borrowed sample before it joins.

Other places give little. One well-known site of public-domain music has closed. Another refuses automated visitors, so it was not read. Wikimedia Commons holds some CC0 piano, scattered and uneven.

### In all

**484 recordings, 39.5 hours.** Of these, 340 are CC0 and 144 are public domain. A few are the same recordings as pieces already here, and the page counts each once, from the data.

### Fit for typing

- **No words.** Studies of typing and writing with music are small and do not agree, but words in the music are what most often costs accuracy.
- **Loudness.** Every file is brought to the same loudness, as the 17 are now. A symphony also moves between a whisper and a shout. Measure each file's range when it is fetched. One that ranges widely stays on its composer's shelf and off the stations.

## 2. Where it plays from

**Recommended: our own data host, `data.guerillatype.com`.**

| | Our data host | The Internet Archive |
|---|---|---|
| Size | 484 files of about 98 kbit/s: **1.74 GB** (measured lengths, today's bit rate) | The same classical pieces are 2.2 GB there, at 157 to 175 kbit/s |
| Room | The host holds 7,315 files, **1.24 GB** (its manifest, December 23, 2026). With the music, about 3 GB of the 10 GB the free plan allows | None needed |
| Reads | 10 million a month are allowed. At 70 an hour of listening, my estimate, that is about 140,000 hours, before the cache takes its share | None of ours |
| Load on others | None | About 75 MB for each hour that each person listens, on a library that lives on gifts |
| If it is down or a file moves | Ours to mend | The music stops, and the clock's running order breaks |
| Who sees the visitor's address | The company that already serves this site | A second party, which the privacy page would have to name |

- **What the Archive asks.** Its help offers sites a player to embed and a share link. No rule for or against direct links was found, but its terms could not be opened from here. That it is not forbidden is no reason to lean on it for a radio that plays all day.
- **A slow phone.** Measured in Chromium with today's Goldberg Aria: on a slow line (400 kbit/s, 400 ms) sound starts in 1.7 seconds, or 2.8 when it must start in the middle, as a station does. On a fair line it is 0.5 and 0.8.
- **How the files travel.** A new script, `scripts/music-sync.mjs`, fetches each source once, slowly, matches loudness, encodes, and uploads under `audio/`, with a manifest of its own. No sound file enters git. `r2-sync --prune` must leave `audio/` alone, and its gate should say so.
- **A build without the data host,** such as another person's copy, has the 17 pieces and the two stations made from them. Every count comes from the list that build holds.

## 3. Radio

### Our own stations: yes

A station is a long running order that follows the clock. Everyone who tunes in hears the same moment of the same piece.

**No server is needed.** The page has the list and each length. It takes the seconds since a fixed date, divides by the length of the whole order, and shuffles the list by the station's name and the number of the round. Every browser works out the same answer. The sample on the boards does this: two browsers that pressed Play 1.2 seconds apart played the same piece **0.02 seconds** from each other.

- **A wrong clock.** The page reads the time from the site's own answer to a request it already makes, and corrects by it. A clock that is off is then right to about a second.
- **A change to the list.** A new list carries the moment it begins, at least two days ahead and at the end of a round. Pages opened in between agree.
- **A new page.** The station joins by the clock, so no place has to be remembered.
- **Pause** stops the sound. Play joins what is on now. There is no skipping: it is a radio. A piece from a shelf can be skipped, and played from its start.

| Station | Made of | Pieces | Hours |
|---|---|---|---|
| Lo-fi | Lo-fi by HoliznaCC0 | 108 | 4.9 |
| Quiet piano | Chopin's nocturnes, two Schubert sonatas | 23 | 2.3 |
| Bach at the keyboard | Goldberg Variations, The Well-Tempered Clavier, The Art of Fugue | 131 | 5.7 |
| Strings | String quartets, Suk's Meditation | 37 | 4.1 |
| Orchestra | Symphonies and overtures | 49 | 7.5 |
| Lively | The cheerful works of all | 61 | 5.2 |
| Long and still | Long pieces with no beat | 16 | 6.0 |
| Rain and piano | Quiet piano at another hour, with rain | 23 | 2.3 |

A piece may be on two stations. Works in several movements are shuffled by movement at first. If that jars, a whole work becomes one entry.

### Outside stations: no

I set out to test the coordinating session's leaning, and I agree with it.

- **The law.** A court in England held in 2019, and an appeal court in 2021, that a site offering links to foreign radio streams infringed where the stations had no license for its listeners. A station pays for its own country. This site is read in all of them.
- **The stations' terms.** They differ from one to the next. The addresses gathered are the ones players use, and nobody offered them for a page like ours. Each would have to be read, and read again.
- **Privacy.** Every station and its carrier would see the listener's address. The privacy page would have to name them all.
- **Our own rules.** The repository names no business, and nearly every station is one. They play advertisements, on a site that has none.
- **Children.** Children use the site, in classes and in a child's place. News, talk, and songs with coarse words cannot be answered for.
- **Upkeep.** Streams die. The list of 226 that was gathered needs a listen to each every two hours.
- **The typing.** Talk and songs have words.

An address a person types in themselves would avoid some of this, but not the privacy or the children. Not recommended now.

## 4. The player

- **From page to page.** Kept as it is. Pages load anew here, so the sound stops and starts again. Chrome and Edge go on by themselves. Firefox and Safari wait for the first key or tap. A station then rejoins by the clock.
- **Never by itself.** A first visit is silent and fetches nothing. **Start with my first key** stays off at first.
- **The lock screen.** It shows the piece, the composer, the player, and Pause. A station has no Next and no progress bar to drag. A piece from a shelf has both.
- **iPhone.** A page cannot set the volume of music there: the phone's buttons do. The silent switch does not stop music, and it does stop sounds made with Web Audio, the rain among them. With the phone locked the music goes on and the rain may stop. Try both on a real iPhone before the rain ships.
- **With it.** One sound of a place or a noise under the music, with half the music's volume at first. The rain is a loop in memory; the music is a stream.
- **Stop after:** 15 minutes, 30 minutes, 1 hour, 2 hours, or the end of this piece. It fades for 20 seconds. It is checked against the clock as the music plays, not by a page's timer, which a browser may slow in a hidden tab.
- **Favorites.** A heart on a piece. They play in order or shuffled, and are kept in the profile, so they sync with an account and work without one. Nobody else sees them.
- **What it leaves alone.** Listening earns nothing, appears on no page, and is not counted.

| Beside | What happens |
|---|---|
| Key sounds | Each has its own volume, as now |
| A game's sounds | The game's effects play over the music at their own volume |
| Spoken words | The music drops to a third while the voice speaks. On an iPhone, where it cannot, it pauses |
| Dictation, Morse code, and the 911 dispatcher | The music pauses, since the ear is doing the work. It goes on after |
| A class's lesson on the big screen | No sound, as the rule says. The music does not play there |
| The Sound switch | Off silences all of it, as now |

## 5. The typing

**No key may be slower.** Measured on December 23, 2026 in this container, 220 keys in a test of 100 words:

| | Middle key | Slowest in a hundred |
|---|---|---|
| Silence, twice | 0.6 ms, 0.6 ms | 1.7 ms, 1.3 ms |
| Music playing | 0.6 ms | 2.0 ms |

The gate's limit is 4 ms. One run is not proof, so the gate must hold it. `npm run typing-perf` gets three more cases, silence, a station, and a station with rain, taken in turn in one run. It fails if a case is over the limit, or if the middle key with music is more than 0.3 ms slower than in silence. A change of piece must fall inside the run, since that is when work is done.

- During a run nothing on the page is redrawn for the music. The player's words are written before a run and after it.
- **Ranked runs.** Music plays as it may today. Nothing is recorded, and no score, replay, or check reads it.

## 6. Two-tone beats

**Recommended: leave them out.** Two tones a few beats apart, one in each ear, are said to help the mind focus.

- A review in 2023 of 14 studies of brain waves found 5 for the idea, 8 against, and 1 mixed. Another review that year found a gain in memory and attention, near moderate in size, with results that conflict. A third, in 2024, called the evidence mixed or not enough.
- They need headphones, a warning for people with epilepsy, and care with the volume. Children use the site.
- The site has already set one piece of music aside because its name hinted at a claim about the brain that the site will not make.

If the owner wants them, call them what they are, "Two tones, for headphones," promise nothing, show the caution first, and keep them out of a child's place.

## 7. More places

Of the 39 recordings gathered, **7 name their maker and are CC0**: rain on a roof (PhilllChabbb), rain on leaves (soundrecorder7), a stream and a forest (Nox_Sound), crickets (sengjinn), a fireplace (ahriik), and a train (ProductionNow). That would make 11, and the fireplace is one the site has been waiting for.

The other 32 name no maker, and are said to be under one of two licenses without saying which. One of those does not let a file be offered by itself, which a public address does. Leave them out.

The seven rest on a notice in a package that carries them. The source site could not be reached from here. Read each page there first.

## 8. The words, the pages, and the ceilings

- **The Music page** (`/music/`) stands in the Library: a search, the stations, the composers, and the places and noise. Each station has a page (`/music/quiet-piano/`), and so has each composer. Credits are at `/music/credits/`, and /license/ links there.
- **Names.** Station, piece, composer. Never track, channel, playlist, or stream. "Background sound" stays the name in Settings, since the choice holds rain and fans too.
- **Titles** follow the manual: "Nocturne, Op. 9 No. 2 in E-flat major". Names a person gave, such as "The Lark", keep their quotation marks in a sentence and lose them in a list.
- **Counts** come from the list the build holds. Every sentence is true with accounts on and off, since none of this needs one. The sentence on favorites that sync sits inside the accounts test.
- **The guide.** The page on background sounds gains Stations, With it, Stop after, and Favorites. It says today that each file comes "from this site", which stays true.
- **Privacy.** Two lines change: what the profile keeps gains the station, the favorites, and the sound that goes with it. No new party sees anyone.
- **Settings, Sound.** Two rows: With it, and Stop after. The picker lists stations first. No single pieces stand in it beyond today's: they are on the Music page.
- **The typing page.** One row, Music, in Options. Between runs the corner's button also says the station and the piece. While a person types, the page is as it is today.
- **A child's place** has it all. Links that leave the site are left out there.
- **Calm.** The new pages get first ceilings. Four rise, and need the owner's yes: Options by one control, Settings' Sound page by two, the typing page's words between runs by about eight when a station is chosen, and the Library's menu by one link.

## 9. Releases

Each is small, and each leaves the site whole. Sizes: S is a day's work or less, M is two or three.

| | What it brings | Size | Checks |
|---|---|---|---|
| R1 | **Two stations** from the 17 pieces here: Lo-fi and Quiet piano, in Settings' picker, with what is on and what is next | M | `background-sound` with a station's clock held to a fixed time, `typing-perf` with its new cases, `offline`, `voice` |
| R2 | **The Music page,** its icon, the stations' pages, and Music in Options | M | `calm`, `menu-coverage`, `icons`, `anchors`, `no-cut`, `screen-reader` |
| R3 | **The data host.** `music-sync`, then Bach and Chopin: 198 pieces, the Bach station, a longer Quiet piano, two composers' shelves, credits | M | A gate for the manifest: each file has a source, a license, a player, a length that matches, and a loudness in range |
| R4 | **The rest of the classics:** 144 pieces, 13 more composers, the search, and the stations Strings, Orchestra, and Lively | S | The same, and the empty search |
| R5 | **More lo-fi, long pieces, music box,** each heard first, and the station Long and still | S | The same |
| R6 | **With it, and Stop after,** and the station Rain and piano | M | `background-sound`; an iPhone in the hand |
| R7 | **Favorites** | S | Both builds; `sync` with accounts |
| R8 | **Seven more places** | S | Each source page read |

R1 needs nothing new from outside. It shows whether people want a radio before two gigabytes are uploaded.

## Not checked

- **By ear.** None of the 484 was listened to. The files of the Internet Archive come from hosts that this container does not reach.
- **Read only through search results:** the Archive's rights page, the terms of the data host for sound, the European and British laws, the court's decisions, and Safari's rules. The data host's limits were read in its own documentation.
- **On a real iPhone:** the rain under music, the lock screen, and the silent switch.
- **The old discs' authors,** one by one, and who arranged what the bands play.
- **The places' source pages** (section 7).
