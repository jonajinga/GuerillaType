# Song stanzas left out of the rated pool

Rating plan, P7 (plans/rating-and-competition.md). The rated songs pool, `src/assets/js/engine/ranked-songs.js`, is 1,200 stanzas drawn fairly, with a fixed seed, from the stanzas of the songs: 400 short, 400 medium and 400 long (the cuts are at the top of `scripts/build-ranked-songs.mjs`). A chorus that repeats in a song counts once. Each stanza is read once before the pool is frozen.

The rule: a stanza unfit to set before every racer is left out by its id, with its reason. Unfit means cruelty aimed at a people, slurs (including dialect written to mock a people), sexual content, or gore. The songs are never edited, and a stanza left out here stays on the Songs page for anyone to type unrated.

A stanza listed here is skipped by `scripts/build-ranked-songs.mjs` and replaced by the next fair pick, so the pool stays 400 of each length. Once the pool is frozen, this list is a record: the gate (`npm run rating`) fails if a listed id is in the pool.

A stanza's id is its song's id, the chapter's place and the verse's place in the chapter, with dots between: `the-unquiet-grave.0.2`.

Add one line for each stanza under "Left out": a hyphen, a space, the id in backticks, a colon, and the reason. The builder reads only lines of that shape.

## Left out

Read once each on December 21, 2026, by two readers of 600 stanzas, with the rule above; where a reader was unsure, the stanza was left out. Seven entries left out were not verses of the song: six were notes the printings set after a song, and one is a verse with a line the printing marks missing. The notes have since been taken out of the songs themselves (release RATING-P7, notes/songs.md); the gapped verse stays on the Songs page without the marker and stays out of the rated pool, since a racer would type a verse with a line gone.

- `the-white-cockade.0.2`: a death told in gore; unsure, so left out.
- `the-last-longhorn.0.1`: a crude term; unsure, so left out.
- `sir-aldingar.0.4`: a woman called a whore.
- `the-old-scouts-lament.0.7`: a slur for Native Americans.
- `the-downfall-of-piracy.0.2`: gore; unsure, so left out.
- `her-white-bosom-bare.0.0`: a sexual scene; unsure, so left out.
- `sweet-kate.0.2`: sexual innuendo; unsure, so left out.
- `robin-hoods-progress-to-nottingham.0.13`: a head split in two; unsure, so left out.
- `brigham-young-ii.0.1`: mockery of a religion.
- `on-a-time-the-amorous-silvy.0.1`: a bedroom scene.
- `life-in-a-half-breed-shack.0.4`: a slur and dialect written to mock; unsure, so left out.
- `the-knight-and-shepherds-daughter.0.18`: sexual coercion; unsure, so left out.
- `sally-brown.0.0`: a racial slur and dialect written to mock.
- `by-markenturas-flowery-marge.0.4`: condescension to Native Americans; unsure, so left out.
- `the-mormon-bishops-lament.0.9`: hatred of a religion.
- `o-say-dear-life-when-shall-these-twin-born-berries.0.0`: sexual imagery.
- `a-new-song-on-the-blandford-privateer.0.2`: an insult used as a slur.
- `the-russians-wont-come-out.0.4`: mockery of a nation; unsure, so left out.
- `the-russians-wont-come-out.0.1`: mockery of a nation; unsure, so left out.
- `the-farmers-boy.0.1`: an ethnic stereotype; unsure, so left out.
- `the-marigold.0.0`: an insult to a nation.
- `the-dutch-damnified-or-the-butter-boxes-bobd.0.3`: mockery of the Dutch; unsure, so left out.
- `the-dutch-damnified-or-the-butter-boxes-bobd.0.2`: mockery of the Dutch; unsure, so left out.
- `the-mormon-bishops-lament.0.1`: mockery of a religion; unsure, so left out.
- `muster-out-the-ranger.0.0`: contempt for a people.
- `the-downfall-of-piracy.0.7`: a beheading in bodily detail.
- `the-horse-wrangler.0.6`: jokes about cutting one's own throat; unsure, so left out.
- `the-farmers-son.0.5`: women called harlots; unsure, so left out.
- `the-useful-plow.0.3`: harlots; unsure, so left out.
- `brigham-young-ii.0.3`: mockery of a religion; unsure, so left out.
- `brigham-young-ii.0.5`: mockery of a religion; unsure, so left out.
- `the-star-spangled-banner.0.2`: contempt in the verse about hirelings and slaves; unsure, so left out.
- `the-sea-fight-or-the-french-prize-taken-a-ballad.0.5`: mangled limbs in detail.
- `brigham-young-ii.0.0`: mockery of a religion.
- `the-u-s-a-recruit.0.3`: a slur, and gore.
- `tit-for-tat-a-sea-kick-for-a-land-cuff.0.7`: contempt for Catholics; unsure, so left out.
- `holland-turnd-to-tinder-or-englands-third-great-royal-victor.0.1`: contempt for Jews and the Dutch.
- `fuller-and-warren.0.5`: women called harlots, and a hanging.
- `on-the-battle-of-sheriffmuir.0.1`: battle gore.
- `brigham-young-ii.0.4`: mockery of a religion.
- `the-broken-down-squatter.0.7`: a slur against Jews.
- `the-dutch-damnified-or-the-butter-boxes-bobd.0.9`: mockery of the Dutch; unsure, so left out.
- `harry-bale.0.1`: a wound in bodily detail.
- `holland-turnd-to-tinder-or-englands-third-great-royal-victor.0.9`: contempt for a nation.
- `new-sea-song.0.1`: a sexual scene.
- `the-taking-of-the-princissa.0.7`: gore.
- `the-dutch-damnified-or-the-butter-boxes-bobd.0.12`: mockery of a nation.
- `the-cowboys-meditation.0.1`: contempt for Native Americans; unsure, so left out.
- `brigham-young-ii.0.2`: mockery of a religion; unsure, so left out.
- `durham-field.0.87`: not a verse: a note the printing sets after the song, since taken out of the song.
- `river-bend.0.4`: not a verse: a note the printing sets after the song, since taken out of the song.
- `jimmy-sago-jackaroo.0.5`: not a verse: a note the printing sets after the song, since taken out of the song.
- `flash-jack-from-gundagai.0.7`: not a verse: a note the printing sets after the song, since taken out of the song.
- `another-fall-of-rain.0.8`: not a verse: a note the printing sets after the song, since taken out of the song.
- `flash-jack-from-gundagai.0.6`: not a verse: a note the printing sets after the song, since taken out of the song.
- `the-english-sailors-resolution-to-fight-the-spaniards.0.5`: a verse with a line the printing marks missing.
- `foreman-monroe.0.4`: mangled and bleeding bodies.
- `the-baffled-knight.0.10`: sexual coercion.
- `the-squatters-man.0.8`: a crude word.
- `the-squatters-man.0.0`: a racial phrase.
- `billy-venero.0.8`: blood spurting from a wound.
- `a-new-song-composed-on-the-death-of-lord-nelson.0.2`: decks covered with blood; unsure, so left out.
- `holland-turnd-to-tinder-or-englands-third-great-royal-victor.0.10`: enmity to a nation, as in the song's other verses; unsure, so left out.
- `the-taking-of-the-princissa.0.10`: contempt for the Irish and the Spanish.
- `the-dutch-damnified-or-the-butter-boxes-bobd.0.1`: mockery of the Dutch.
