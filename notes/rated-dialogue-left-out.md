# Dialogue passages left out of the rated pool

Rating plan, P6 (plans/rating-and-competition.md). The rated dialogue pool, `src/assets/js/engine/ranked-dialogue.js`, is 1,200 passages drawn by the fair pick of the Dialogue page, 400 short, 400 medium and 400 long. Each passage is read once before the pool is frozen.

The rule: a passage unfit to set before every racer is left out by its id, with its reason. Unfit means cruelty aimed at a people, slurs, sexual content, or gore. The books are never edited, and a passage left out here stays on the Dialogue page for anyone to type unrated.

A passage listed here is skipped by `scripts/build-ranked-dialogue.mjs` and replaced by the next fair pick, so the pool stays 400 of each length. Once the pool is frozen, this list is a record: the gate (`npm run rating`) fails if a listed id is in the pool.

Add one line for each passage under "Left out": a hyphen, a space, the id in backticks, a colon, and the reason. The builder reads only lines of that shape.

## Left out

Read once each on December 21, 2026: the 1,200 by four readers of 300 passages each, then the 55 passages that replaced those left out, then the 5 that replaced those, all by the rule above. Where a reader was unsure, the passage was left out. The pool was frozen after the last read.

- `call-of-the-wild.3.7`: written French-Canadian dialect played for effect; unsure, so left out.
- `the-sound-and-the-fury.0.10`: written Black dialect; unsure, so left out.
- `little-women.33.68`: a German accent written out for laughs; unsure, so left out.
- `taras-bulba.10.52`: a Jewish character drawn as a stereotype.
- `psmith-journalist.19.8`: a slur for Italians.
- `the-book-of-khalid.2.25`: mockery of a religious leader; unsure, so left out.
- `running-a-thousand-miles-for-freedom.0.248`: a racial slur in a character's mouth.
- `the-adventure-of-the-dying-detective.0.23`: a slur-like name for a disease after a people.
- `tristram-shandy.56.12`: a long curse naming the body's private parts.
- `diverging-roads.4.113`: an older man pressing money on a young woman for favors.
- `the-nigger-of-the-narcissus.0.2`: the book's own title, shown with the text, is a slur. The owner decided on December 21, 2026 that the library keeps the title as published; the passage stays out of the rated pool.
- `soldiers-pay.38.66`: groping during a dance.
- `the-book-of-khalid.5.27`: an ethnic slur for the Irish.
- `summer.10.57`: refers to a sexual assault.
- `the-ghost-in-master-bs-room.0.34`: boys planning a seraglio.
- `the-treasure-in-the-forest.0.58`: a swollen dead body in detail, and a slur.
- `the-lost-girl.6.262`: an ethnic slur.
- `noli-me-tangere.25.22`: mockery of a Chinese character.
- `the-adventure-of-the-western-star.0.202`: an ethnic term near a slur for an attacker.
- `death-comes-for-the-archbishop.0.55`: a slur for Native Americans.
- `the-sound-and-the-fury.2.42`: a woman dragged and half undressed in a struggle.
- `a-matter-of-prejudice.0.17`: contempt for a people's speech; unsure, so left out.
- `puddnhead-wilson.15.12`: heavy written Black dialect in a slavery scene; unsure, so left out.
- `the-grand-babylon-hotel.7.2`: a foreign accent written out for laughs; unsure, so left out.
- `the-adventure-of-the-sussex-vampire.0.141`: blood on a mother's lips; unsure, so left out.
- `short-fiction-hardy.100.30`: a forced marriage after a pregnancy; unsure, so left out.
- `how-the-leopard-got-his-spots.0.48`: jokes about skin color; unsure, so left out.
- `scarlet-sister-mary.21.73`: heavy written Gullah dialect; unsure, so left out.
- `orlando.3.192`: sensual bodily detail; unsure, so left out.
- `the-sport-of-the-gods.14.6`: condescending talk about Black people; unsure, so left out.
- `two-friends.0.22`: hatred of a nation, with talk of massacre.
- `women.1.175`: adultery and a husband's sexual remarks; unsure, so left out.
- `the-chessmen-of-mars.20.84`: implied sexual violence and a dead body.
- `the-adventure-of-the-abbey-grange.0.48`: blood and brains over a room.
- `three-musketeers.16.159`: torture in bodily detail.
- `scarlet-sister-mary.13.58`: heavy written Gullah dialect; unsure, so left out.
- `darby-ogill-and-the-good-people.4.60`: Irish dialect written to mock; unsure, so left out.
- `right-ho-jeeves.6.14`: a racial joke.
- `the-unexpected.0.149`: contempt for Native Americans, and murder.
- `miss-harriet.3.56`: a corpse's decay in detail; unsure, so left out.
- `the-adventure-of-the-western-star.0.41`: a slur for Chinese people, more than once.
- `scarlet-sister-mary.18.33`: heavy written dialect for Black speakers; unsure, so left out.
- `the-colour-out-of-space.0.112`: a dying man's face in grotesque detail.
- `the-jewess.0.43`: a Jewish innkeeper drawn as a stereotype; unsure, so left out.
- `can-such-things-be.24.33`: a dated racial term; unsure, so left out.
- `the-insidious-dr-fu-manchu.2.16`: a caricature of Chinese people; unsure, so left out.
- `hed-come-back.0.19`: a racial slur.
- `the-picture-in-the-house.0.45`: a butchered body in detail.
- `man-who-was-thursday.5.42`: a Polish accent written out to mock; unsure, so left out.
- `a-mother-of-monsters.0.4`: children bred as monsters, with talk of abortion.
- `doctor-syn.29.59`: racial contempt, with calls to hang a man.
- `the-blacker-the-berry.1.101`: a demeaning account of a Black man's features; unsure, so left out.
- `there-is-confusion.31.36`: a woman offering to become a man's mistress.
- `the-fire-in-the-flint.6.61`: a racial slur.
- `cogewea-the-half-blood.24.43`: slurs for Native Americans.
- `iola-leroy.17.50`: a money stereotype about Jews, in written dialect.
- `a-day-in-the-country.0.36`: a folk tale blaming Jews for the crucifixion.
- `women-in-love.5.161`: contempt for a man for being a Jew.
- `the-coming-out-of-maggie.0.57`: two slurs for Italians.
- `the-coral-island.29.87`: contempt for island peoples.
