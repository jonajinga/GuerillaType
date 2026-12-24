# Readings of the poems

The poems of release 803 were cut out of their books by a program. These are the draws in which second readers, who had no part in the cutting, set poems beside their books and compared them line by line. **The readers were coding agents, not people**, and the session that made the poems judged what they reported. A fault is serious when a reader would be misled or would get less, or other, than the poem; small when a mark, a break, or a line under the title is wrong.

The plan's bar (`plans/poems.md`, section 3) asked for 40 poems read from every book. The coordinating session, deciding in the owner's place on December 23, 2026, set this in its stead: 300 poems drawn at random by poem, none read before, with at most 3 serious faults. With more, the rule behind each is found and mended for every poem, and 300 others are drawn.

How a draw is made: every poem not held back and not read before is ranked by the SHA-256 sum of `<seed>:<id>`, and the first 300 are taken.

| Draw | Seed | Drawn from | Serious | Small | Result |
|---|---|---|---|---|---|
| First | 2026-12-23 | 22,735 | 8 | 6 | Over the limit. Mended by rule, and drawn again |
| Second | 2026-12-23-b | 22,422 | 1 | 8 | Within the limit |
| Third, 100 poems of the twelve books added next | 2026-12-24-more | the new books alone | 0 | 8 | Within the limit |

One serious fault in 300 does not prove that one in 300 is the rate. By the usual reckoning the true rate could be as high as about 1.6 in 100, or some 400 of the 24,000 poems.

## The first draw

- Two long poems by Burns, "Death and Doctor Hornbook" and "The Vision", each stood as two poems. A footnote printed in the middle of a poem left a space as wide as the one between poems.
- Two poems had another run on at the end: Burns's "A Bottle and Friend" and Hugo's "Roses and Butterflies".
- Two of Kendall's poems, "Arakoon" and "Extempore Lines", began with an editor's note set as verse.
- Longfellow's "On the Terrace of the Aigalades" had each stanza run into one line, as its page has it.
- Hugo's "The Fay and the Peri" went by half its name.

What was mended, for every poem:

- A note no longer parts a poem. More than thirty pieces of Burns went back into their poems, among them "The Holy Fair", "Halloween", and "The Twa Dogs", and "The Jolly Beggars" is whole.
- Every heading, and every line in capitals or named in its book's contents, that stood inside a poem was looked at. About 80 poems had been run on to the one before them, "Fuzzy-Wuzzy" to "Tommy" among them, and stand by themselves now (`scripts/verse/joined.mjs`).
- Kendall's notes, and the captions of pictures inside sixteen of Riley's poems, are out.
- Poems of a book whose lines run together are left out: 31 of Longfellow's.
- A few pages that were not poems, such as a publisher's list and two letters, are gone.

## The second draw

- The serious one: "The Flower-School", by Tagore, ended with the credit of a picture. It is mended, and no other poem has such a line.
- The small ones: two first lines set apart from their stanzas (a rule now, for some thirty poems), quotation marks that faced the wrong way after a dash (about seventy), one after a full stop that is lost, spaces within "we'll" in two old books, a row of dots, and two titles.

## The third draw

The twelve books added after release 803 were read by a draw of their own, 100 poems. No serious fault was found. The small ones pointed at more than themselves:

- Two of Cory's lines had been broken where the printed page turned a long line over. A rule now finds such lines (`unturn` in `scripts/verse/mended.mjs`): in a poem whose lines start with a capital, a line that starts with a small letter after a long one is the end of that line. It made about 2,710 lines whole, in 244 poems of 28 books, Whittier, Edgar Guest, and D. H. Lawrence most of all.
- A footnote's number, a stray quotation mark, and a printer's initials were left in a few poems. Those are mended one by one in the same file, with plain misprints of the pages, and the importer stops when a page no longer has what a mend names.
- Two poems had another run on at the end, and one had a second poem after it that its book gives no name.

Because the rule changes verse that was already on the site, 20 of the 224 poems its first form changed were drawn (seed `2026-12-24-turned`) and read beside their books, about 120 lines made whole. One was wrong: two short lines of a ballad stanza by Kipling had become one. The reading also found what the rule had left, and more than the rule:

- Turned lines it had been too careful to join. It now also joins two pieces that together are no longer than the poem's other lines, which made 20 more poems whole.
- The number of a line, printed at its end: 38 in Lowell's poems, and a few elsewhere. They are out.
- A star standing alone between stanzas, set as a line of the stanza. It parts them now.
- Two poems that were pieces of plays, from Dowson's "The Pierrot of the Minute" and Milton's "Samson Agonistes". They are off the site.

Those mends changed 65 poems after the 20 were read, so ten of them were drawn (seed `2026-12-24-later`) and read in their turn. No word was wrong or out of place but one: a date under a poem by Felicia Hemans had been joined to its last line. Eleven turned ends still stood alone, five of them in one poem, because the rule measured a line only by lines that had never been broken, and passed over an end that starts with an apostrophe or a capital. It now measures again after each joining, takes the apostrophe, and in six books of steady meter knows a turned name by its length. The session read each of the lines this last form changed, and took back six.

A second reader then compared every line changed since the ten were drawn, 118 in all, with their books. No line was wrongly joined. Four turned ends still stood alone, in "The Frost Spirit" and "Screw-Guns", and about ten misprints of the pages came to light. They are mended in `scripts/verse/mended.mjs`, and a line that ends in a dash takes its turned end with no space.

An address once given is kept: `MOVED_POEMS` and `GONE_POEMS` in `src/assets/js/engine/poem-id.js` say where an old one leads, and the importer stops if a poem would lose its address without a word there.

## The poem of the day

The poem of the day has 366 poems, one for every date of the year (`src/data/poem-days.json`). The session that chose them had read only 49 of them whole. On December 24, 2026, second readers who had not chosen them read all 366 whole, against five questions: a slur, contempt for a people, what a careful parent would keep from a child of nine, a word the site's word filter would stop in a lesson, and whether the poem fits its date and stands by itself. **The readers were coding agents, not people**, and the session judged what they reported.

- Every poem in doubt gave up its date: 73 dates changed, and 66 poems are new to the list. Most were doubts, not faults: a grave, a kiss, an old word, a misprint, a summer poem in December.
- Five poems out of season moved to a date that fits them, "Adlestrop" to June and "The Wild Swans at Coole" to October among them.
- The new poems were read in the same way. Of those, one told a child who fills the stockings, and it and a few others were changed before the list was kept.
- No poem on the list has a word that the word filter stops.
- The poems that gave up their dates stay in the library, where a reader chooses them.

## The poems of the first draw

walter-de-la-mare--song, alfred-lord-tennyson--i-held-it-truth-with-him-who-sings, kate-greenaway--tip-a-toe,
e-pauline-johnson--the-pilot-of-the-plains, george-macdonald--on-a-december-day, thomas-moore--sweet-innisfallen, anonymous--the-wife-to-her-husband,
emily-dickinson--may-flower, henry-van-dyke--christmas-tears, adelaide-crapsey--cradle-song, d-h-lawrence--the-punisher,
thomas-moore--but-who-shall-see, walter-de-la-mare--evening, bret-harte--jim, rodney-blake--hoch-der-kaiser, thomas-moore--love-and-reason,
richard-hovey--at-the-crossroads, paul-laurence-dunbar--ode-for-memorial-day, oscar-wilde--humanitad, henry-kendall--arakoon, walt-whitman--eidolons,
mother-goose--little-jumping-joan, james-russell-lowell--hebe, algernon-charles-swinburne--past-days, william-shakespeare--the-gracious-time,
robert-burns--o-saw-ye-bonny-lesley, mother-goose--come-out-to-play, robert-louis-stevenson--to-k-de-m, emily-dickinson--superfluous-were-the-sun,
robert-burns--that-when-i-looked-to-my-dart, rudyard-kipling--a-st-helena-lullaby, robert-burns--open-the-door-to-me-oh,
stephen-crane--upon-the-road-of-my-life, rose-fyleman--before, thomas-moore--thoughts-on-tar-barrels, dorothy-parker--interview,
sara-teasdale--the-cloud, george-gascoigne--a-lovers-lullaby, oscar-wilde--canzonet, phillis-wheatley--on-the-death-of-the-rev-dr-sewell-1769,
oliver-wendell-holmes--to-christian-gottfried-ehrenberg, thomas-hardy--the-unborn, robert-burns--fragment-leezie-lindsay,
rudyard-kipling--the-bell-buoy, john-keats--to-my-brothers, thomas-hardy--the-temporary-the-all, robert-herrick--her-bed,
james-stephens--the-college-of-science, poets-of-china--the-silver-spoon, john-henry-newman--warnings, walt-whitman--so-long,
elinor-wylie--the-lion-and-the-lamb, david-park-barnitz--hegel, eugene-field--hi-spy, john-banister-tabb--to-a-wood-violet,
christina-rossetti--and-there-was-no-more-sea, paul-laurence-dunbar--a-plantation-portrait, henry-wadsworth-longfellow--footsteps-of-angels,
george-macdonald--a-dream-within-a-dream, john-greenleaf-whittier--help, christina-rossetti--the-lowest-place, poets-of-china--the-prisoner,
thomas-moore--oh-call-it-by-some-better-name, henry-lawson--the-teams, edward-lear--there-was-an-old-man-of-the-wrekin,
henry-vaughan--upon-the-priory-grove, g-k-chesterton--on-the-downs, victor-hugo--the-peri, eugene-field--horace-iii-13, thomas-traherne--the-only-ill,
marianne-moore--he-wrote-the-history-book-it-said, henry-kendall--australian-war-song, a-e-housman--the-merry-guide, d-h-lawrence--st-matthew,
ring-lardner--dr-w-s-phillips, john-godfrey-saxe--too-candid-by-half, john-masefield--sea-change, walter-de-la-mare--the-gnomies,
isaac-rosenberg--far-away, henry-wadsworth-longfellow--in-the-churchyard-at-tarrytown, banjo-paterson--mulga-bills-bicycle, g-k-chesterton--e-c-b,
lee-wilson-dodd--the-comrade, paul-laurence-dunbar--the-old-apple-tree, james-weldon-johnson--the-white-witch,
james-russell-lowell--on-hearing-a-sonata-of-beethovens-played-in-the, henry-kendall--mooni, d-h-lawrence--suburbs-on-a-hazy-day,
edgar-lee-masters--faith-matheny, james-russell-lowell--al-fresco, mother-goose--two-birds, ring-lardner--his-imagination,
walter-j-gresham--let-me-walk-with-the-men-in-the-road, georgia-douglas-johnson--little-son, heinrich-heine--twilight, henry-newbolt--homeward-bound,
carl-sandburg--to-certain-journeymen, thomas-moore--on-the-death-of-a-friend, amy-lowell--the-dinner-party, john-greenleaf-whittier--marguerite,
langston-hughes--workin-man, robert-burns--lassie-wi-the-lint-white-locks, oliver-goldsmith--the-double-transformation,
heinrich-heine--my-child-we-two-were-children, carl-sandburg--handfuls, james-russell-lowell--the-brook-in-winter,
mrs-e-v-wilson--the-children-we-keep, robert-burns--lines-to-mr-john-kennedy, john-henry-newman--compline,
rabindranath-tagore--thy-gifts-to-us-mortals-fulfil-all-our-needs, william-cullen-bryant--oh-fairest-of-the-rural-maids, henry-king--the-exequy,
victor-hugo--an-autumnal-simile, willa-sibert-cather--spanish-johnny, dante-gabriel-rossetti--loves-baubles, joaquin-miller--tantalus-texas,
paul-laurence-dunbar--a-song-2, carl-sandburg--passers-by, w-b-yeats--to-a-young-girl, emily-dickinson--void, robert-herrick--the-invitation,
james-stephens--mary-ruane, rabindranath-tagore--when-it-was-day-they-came-into-my-house, stephen-crane--each-small-gleam-was-a-voice,
emily-dickinson--we-never-know-we-go-when-we-are-going, hilda-conkling--poplars, robert-louis-stevenson--epitaphium-erotii,
james-weldon-johnson--a-banjo-song, rudyard-kipling--the-sea-wife, robert-burns--my-bonie-bell, amy-lowell--before-the-altar,
bryan-waller-procter--the-poets-song-to-his-wife, james-russell-lowell--in-an-album, william-shakespeare--polonius-advice-to-laertes,
lena-lathrop--a-womans-question, christina-rossetti--a-chill, john-greenleaf-whittier--my-birthday, edgar-a-guest--at-pelletiers,
henry-vaughan--looking-back, william-wordsworth--the-thorn, robert-burns--remorse-a-fragment, henry-wadsworth-longfellow--rio-verde-rio-verde,
edward-thomas--home-3, edwin-arlington-robinson--two-sonnets, oscar-wilde--the-dole-of-the-kings-daughter, william-carlos-williams--play,
mary-carolyn-davies--moons, poets-of-china--woman, edgar-a-guest--our-house, ebenezer-elliott--plaint, henry-kendall--extempore-lines,
elizabeth-barrett-browning--i-thank-all-who-have-loved-me-in-their, thomas-moore--dear-yes, hildegarde-hawthorne--a-song,
henry-wadsworth-longfellow--on-the-terrace-of-the-aigalades, robert-louis-stevenson--ad-nepotem,
rabindranath-tagore--one-morning-in-the-flower-garden-a-blind-girl, adelaide-crapsey--youth, ring-lardner--f-l-bateman,
robert-w-service--the-junior-god, felicia-hemans--lines-written-for-the-album-at-rosanna, robert-burns--a-rose-bud-by-my-early-walk,
sara-teasdale--compensation, laura-e-richards--little-brown-bobby, e-pauline-johnson--the-kings-consort, dinah-maria-mulock-craik--too-late,
john-henry-newman--joseph, poets-of-china--on-his-baldness, james-russell-lowell--song,
rupert-brooke--on-the-death-of-smet-smet-the-hippopotamus-goddess, george-macdonald--the-human,
ralph-waldo-emerson--sonnet-of-michel-angelo-buonarotti, thomas-moore--the-sinking-fund-cried, robert-burns--lines-on-the-authors-death,
hamlin-garland--my-prairies, thomas-hardy--on-the-tune-called-the-old-hundred-and-fourth,
robert-louis-stevenson--in-the-highlands-in-the-country-places, edith-wharton--belgium, wallace-irwin--blow-me-eyes,
william-shakespeare--where-art-thou-muse-that-thou-forgetst-so-long, edgar-a-guest--the-call, henry-kendall--king-saul-at-gilboa,
thomas-moore--hymn-of-a-virgin-of-delphi, georgia-douglas-johnson--armageddon, laura-e-richards--the-seven-little-tigers-and-the-aged-cook,
christina-rossetti--before-the-paling-of-the-stars, mary-carolyn-davies--fairy-town, eugene-field--soldier-maiden-and-flower,
george-macdonald--two-rondels, henry-timrod--the-lily-confidante, victor-hugo--the-lesson-of-the-patriot-dead,
old-ballads--fair-margaret-and-sweet-william, rudyard-kipling--the-palace, anonymous--a-man-of-words, edward-lear--there-was-an-old-man-who-said-hush,
poets-of-china--the-letter, arthur-hugh-clough--say-not-the-struggle-naught-availeth, thomas-gray--on-a-favorite-cat-drowned-in-a-tub-of,
ameen-rihani--god-of-the-distances-hear-us, robert-louis-stevenson--the-canoe-speaks, siegfried-sassoon--glory-of-women,
robert-louis-stevenson--a-portrait, walt-whitman--i-dreamd-in-a-dream, james-russell-lowell--the-landlord, william-wordsworth--anecdote-for-fathers,
albert-gorton-greene--old-grimes, rabindranath-tagore--the-day-was-when-i-did-not-keep-myself, edgar-a-guest--my-job,
william-shakespeare--when-i-do-count-the-clock-that-tells-the, banjo-paterson--the-ballad-of-the-calliope,
robert-burns--divine-service-in-the-kirk-of-lamington, henry-wadsworth-longfellow--wapentake, elizabeth-madox-roberts--little-bush,
oliver-goldsmith--memory, robert-burns--gudewife-count-the-lawin, william-carlos-williams--love-song-3, hilda-conkling--shiny-brook,
ring-lardner--maclay-hoyne, william-schwenck-gilbert--ferdinando-and-elvira, edgar-a-guest--the-mother-on-the-sidewalk,
edna-st-vincent-millay--the-philosopher, heinrich-heine--i-fain-would-outpour-all-my-sorrows, paul-verlaine--lamour-par-terre,
james-whitcomb-riley--my-bachelor-chum, christina-rossetti--tuesday-in-holy-week, john-godfrey-saxe--early-rising, countee-cullen--tableau,
john-mccrae--the-harvest-of-the-sea, robert-bridges--my-delight-and-thy-delight, christina-rossetti--the-descent-from-the-cross,
vachel-lindsay--concerning-emperors, old-ballads--the-cruel-mother, mother-goose--this-is-the-way, george-meredith--marian, t-s-eliot--lune-de-miel,
william-allingham--the-abbot-of-inisfalen, edwin-arlington-robinson--thomas-hood, frances-ellen-watkins-harper--death-of-zombi, rupert-brooke--dawn,
john-masefield--a-song-at-parting, henry-kendall--the-voice-in-the-wild-oak, ben-king--the-pessimist, mary-weston-fordham--tribute-to-a-lost-steamer,
thomas-darcy-mcgee--the-irish-wife, robert-burns--duan-second, felicia-hemans--brandenburg-harvest-song, victor-hugo--the-preceptor,
john-masefield--what-am-i-life, william-wordsworth--lines, victor-hugo--indignation, edward-lear--there-was-an-old-person-of-jodd,
alfred-lord-tennyson--from-art-from-nature-from-the-schools, robert-louis-stevenson--the-morning-drum-call-on-my-eager-ear,
fernando-pessoa--we-never-joy-enjoy-to-that-full-point, john-henry-newman--messina, charles-baudelaire--the-joyous-defunct,
george-macdonald--o-do-not-leave-me, alfred-lord-tennyson--more-than-my-brothers-are-to-me, john-todhunter--aghadoe, w-b-yeats--the-hawk,
robert-burns--song-by-allan-stream, christina-rossetti--then-whose-shall-those-things-be, christina-rossetti--a-peal-of-bells,
lewis-carroll--some-hallucinations, charles-battell-loomis--o-u-g-h, robert-burns--elegy-on-stella,
james-russell-lowell--an-incident-of-the-fire-at-hamburg, robert-burns--song-a-bottle-and-friend, john-godfrey-saxe--wouldnt-you-like-to-know,
henry-wadsworth-longfellow--the-burial-of-the-poet, omar-khayyam--ah-with-the-grape-my-fading-life-provide, edgar-a-guest--selling-the-old-home,
robert-w-service--the-man-from-eldorado, oscar-wilde--flower-of-love, george-macdonald--the-moon, countee-cullen--mary-mother-of-christ,
john-donne--a-valediction-of-weeping, robert-herrick--a-hymn-to-love, victor-hugo--roses-and-butterflies, john-clare--song,
john-masefield--hells-pavement, james-russell-lowell--she-came-and-went, thomas-moore--as-vanquished-erin, william-blake--the-little-boy-lost,
john-henry-newman--reverence, henry-cuyler-bunner--strong-as-death, arthur-guiterman--the-legend-of-the-first-cam-u-el,
nixon-waterman--johnnys-histry-lesson, john-newton-and-william-cowper--jehovah-nissi-the-lord-my-banner, isaac-watts--a-cradle-hymn,
langston-hughes--minnie-sings-her-blues, amy-lowell--obligation, robert-louis-stevenson--soon-our-friends-perish, paul-laurence-dunbar--the-lesson,
mother-goose--oh-dear, rosa-mulholland--love-and-death, thomas-hardy--a-circular, old-ballads--the-bailiffs-daughter-of-islington,
paul-laurence-dunbar--hope, rabindranath-tagore--defamation

## The poems of the second draw

thomas-moore--woman, william-blake--earths-answer, thomas-moore--extract-iv, edna-st-vincent-millay--the-return-from-town,
henry-kendall--robert-parkes, james-edwin-campbell--de-cunjah-man, christina-rossetti--he-shall-go-no-more-out, bliss-carman--a-mountain-gateway,
leroy-f-jackson--the-party, w-h-davies--young-beauty, g-k-chesterton--the-myth-of-arthur, robert-frost--pea-brush,
paul-laurence-dunbar--howdy-honey-howdy, langston-hughes--down-an-out, carolyn-wells--styx-river-anthology, ella-wheeler-wilcox--romney,
edna-st-vincent-millay--epitaph, mother-goose--the-king-of-france, william-wordsworth--i-grievd-for-buonaparte-with-a-vain,
edward-lear--there-was-an-old-man-of-hong-kong, bayard-taylor--bedouin-song, john-godfrey-saxe--solomon-and-the-bees, alfred-noyes--summer,
victor-hugo--the-lovers-wish, henry-lawson--jack-dunn-of-nevertire, henry-vaughan--the-old-man-of-verona-out-of-claudian,
denis-a-mccarthy--the-land-where-hate-should-die, a-a-milne--the-friend, john-henry-newman--hora-novissima,
john-newton-and-william-cowper--invitation, james-russell-lowell--to-the-memory-of-hood, george-macdonald--blessed-are-the-pure-in-heart,
laura-e-richards--our-celebration, kate-greenaway--on-the-bridge, thomas-hood--a-plain-direction, ring-lardner--john-borden,
christina-rossetti--standing-afar-off-for-the-fear-of-her-torment, percy-bysshe-shelley--autumn-a-dirge, henry-simpson--in-february,
rabindranath-tagore--the-morning-sea-of-silence-broke-into-ripples-of, mina-loy--costa-magic, thomas-moore--ode-iv, felicia-hemans--the-switzers-wife,
mariana-griswold-van-rensselaer--loves-prisoner, henry-kendall--sitting-by-the-fire-2, henry-wadsworth-longfellow--monologue,
john-newton-and-william-cowper--looking-unto-jesus, francis-thompson--scala-jacobi-portaque-eburnea, edward-lear--there-was-an-old-man-of-dundee,
christina-rossetti--consider-the-lilies-of-the-field, thomas-moore--the-dawn-is-breaking-oer-us, john-nichols-wilder--stand-by-the-flag,
felicia-hemans--lope-de-vega, ameen-rihani--rest, amy-lowell--the-painted-ceiling, james-joyce--thou-leanest-to-the-shell-of-night,
thomas-moore--where-shall-we-bury-our-shame, robert-herrick--the-olive-branch, georgia-douglas-johnson--omega, georgia-douglas-johnson--footsteps,
thomas-moore--theres-something-strange, john-dryden--hidden-flame, e-pauline-johnson--the-mariner, stephen-crane--i-met-a-seer,
omar-khayyam--the-revelations-of-devout-and-learnd, francis-ledwidge--a-song-of-april, christina-rossetti--brown-and-furry, eugene-field--teeny-weeny,
alan-seeger--on-a-theme-in-the-greek-anthology, robert-frost--two-witches, william-cullen-bryant--the-white-footed-deer,
robert-herrick--the-coming-of-good-luck, rabindranath-tagore--deliverance-is-not-for-me-in-renunciation-i-feel, david-park-barnitz--the-defilers,
rabindranath-tagore--the-flower-school, william-carlos-williams--spring-strains, edgar-a-guest--little-master-mischievous,
elizabeth-barrett-browning--i-never-gave-a-lock-of-hair-away, laura-e-richards--babys-ways, henry-kendall--hunted-down,
rudyard-kipling--the-kings-task, william-cullen-bryant--inscription-for-the-entrance-to-a-wood, robert-burns--one-night-as-i-did-wander,
georgia-douglas-johnson--lethe, robert-tannahill--the-midges-dance-aboon-the-burn, emily-dickinson--water-is-taught-by-thirst,
langston-hughes--bound-noth-blues, edgar-lee-masters--edmund-pollard, rudyard-kipling--poor-honest-men, mother-goose--for-baby,
george-macdonald--love-is-strength, john-mccrae--the-dying-of-pere-pierre, robert-bridges--pater-filio, henry-van-dyke--master-of-music,
edgar-a-guest--the-first-steps, richard-lovelace--to-lucasta-going-beyond-the-seas, george-macdonald--blessed-are-they-that-mourn,
edward-thomas--out-in-the-dark, amy-lowell--the-poet, thomas-moore--song-4, john-keats--to-leigh-hunt-esq,
christina-rossetti--kookoorookoo-kookoorookoo, george-macdonald--consider-the-ravens, nathaniel-parker-willis--chamber-scene,
ralph-waldo-emerson--the-romany-girl, tobias-george-smollett--to-leven-water, john-newton-and-william-cowper--the-importunate-widow,
henry-wadsworth-longfellow--the-good-part, georgia-douglas-johnson--in-love, algernon-charles-swinburne--love-in-a-mist,
christina-rossetti--crying-my-little-one-footsore-and-weary, a-a-milne--bad-sir-brian-botany, countee-cullen--if-you-should-go,
felicia-hemans--to-miss-f-a-l-on-her-birth-day, omar-khayyam--and-if-the-wine-you-drink-the-lip-you, henry-wadsworth-longfellow--the-elected-knight,
james-stephens--a-visit-from-abroad, rudyard-kipling--romulus-and-remus, thomas-moore--odonohues-mistress, thomas-hood--faithless-sally-brown,
e-pauline-johnson--dawendine, edgar-lee-masters--enoch-dunlap, christina-rossetti--the-flowers-appear-on-the-earth,
aubrey-thomas-de-vere--evening-melody, ben-jonson--the-kiss, james-russell-lowell--elegy-on-the-death-of-dr-channing, emily-dickinson--friends,
poets-of-china--the-scholar-recruit, john-keats--sweet-peas, georgia-douglas-johnson--to-william-stanley-braithwaite,
margaret-widdemer--the-two-dyings, mother-goose--the-cock-and-the-hen, robert-burns--the-flowery-banks-of-cree, felicia-hemans--a-prayer-of-affection,
christina-rossetti--no-thank-you-john, ezra-pound--the-return, robert-louis-stevenson--to-my-wife, robert-louis-stevenson--the-piper,
george-birdseye--paradise-a-hindoo-legend, henry-kendall--james-lionel-michael, christina-rossetti--i-gave-a-sweet-smell, james-russell-lowell--ode-2,
john-keats--song-3, robert-frost--the-wood-pile, g-k-chesterton--ballade-dune-grande-dame, james-weldon-johnson--an-explanation,
james-russell-lowell--si-descendero-in-infernum-ades, emily-dickinson--the-mountain, rudyard-kipling--the-run-of-the-downs, d-h-lawrence--mystery,
john-newton-and-william-cowper--but-one-loaf, john-newton-and-william-cowper--home-in-view, rainer-maria-rilke--silent-hour,
henry-wadsworth-longfellow--the-musicians-tale-2, heinrich-heine--i-told-nor-man-nor-woman, poets-of-china--chin-chia,
thomas-hood--false-poets-and-true, thomas-carew--epitaph, matthew-arnold--obermann-once-more, heinrich-heine--the-maiden-sleeps-in-her-chamber,
walter-de-la-mare--a-widows-weeds, robert-louis-stevenson--home-from-the-daisied-meadows,
dorothy-parker--verse-reporting-late-arrival-at-a-conclusion, bliss-carman--the-wise-men-from-the-east, john-milton--another-on-the-same,
thomas-moore--to-julia-3, edgar-a-guest--story-telling, rainer-maria-rilke--thou-anxious-one-and-dost-thou-then-not-hear, robert-burns--tam-o-shanter,
thomas-moore--the-wreath-and-the-chain, percy-bysshe-shelley--dirge-for-the-year, thomas-moore--ode-xxxviii,
edward-lear--there-was-an-old-person-whose-habits, robert-burns--my-nanies-awa, paul-laurence-dunbar--an-ante-bellum-sermon,
victor-hugo--the-first-black-flag, leroy-f-jackson--i-went-to-town-on-monday, robert-burns--ill-meet-thee-on-the-lea-rig,
algernon-charles-swinburne--stanzas, alfred-lord-tennyson--still-onward-winds-the-dreary-way, percy-bysshe-shelley--an-exhortation,
g-k-chesterton--the-earths-shame, g-k-chesterton--the-feast-of-the-snow, john-drinkwater--sunrise-on-rydal-water,
oliver-wendell-holmes--a-loving-cup-song, mary-howitt--the-broom-flower, oscar-wilde--the-sphinx, fred-cape--the-tin-gee-gee,
ring-lardner--alexander-h-revell, a-a-milne--brownie, ezra-pound--the-condolence, a-a-milne--in-the-dark, william-wordsworth--a-complaint,
amy-lowell--the-way, john-newton-and-william-cowper--jacobs-ladder, sara-teasdale--never-again, edgar-a-guest--sues-got-a-baby,
percy-bysshe-shelley--the-tower-of-famine, robert-burns--song-on-chloris-being-ill, bliss-carman--now-the-lilac-trees-in-bud,
mary-weston-fordham--lines-to-mrs-isabel-peace, omar-khayyam--well-let-it-take-them-what-have-we-to, william-cullen-bryant--the-count-of-greiers,
rupert-brooke--success, alfred-lord-tennyson--i-hear-the-noise-about-thy-keel, anonymous--the-bailiffs-daughter-of-islington,
george-macdonald--obedience, edward-lear--there-was-an-old-man-of-thermopylae, walt-whitman--thick-sprinkled-bunting,
william-ernest-henley--what-is-to-come, edgar-lee-masters--carl-hamblin, amy-lowell--in-answer-to-a-request, bret-harte--the-mountain-hearts-ease,
christina-rossetti--life-and-death, e-pauline-johnson--the-happy-hunting-grounds, emily-dickinson--invisible, rudyard-kipling--the-only-son,
edgar-a-guest--at-the-door, mother-goose--the-old-woman-of-surrey, matthew-arnold--rome-sickness, alfred-lord-tennyson--nothing-will-die,
mother-goose--hot-codlins, wilfred-owen--a-terre, jane-and-ann-taylor--passion-and-penitence, ralph-waldo-emerson--politics,
alexander-laing--my-ain-wife, louisa-macartney-crawford--kathleen-mavourneen, cosmo-monkhouse--a-song-of-the-seasons, mother-goose--the-greedy-man,
anonymous--the-ultimate-joy, john-gay--the-council-of-horses, james-whitcomb-riley--a-song-of-long-ago, edgar-lee-masters--dora-williams,
anonymous--a-carol, oliver-wendell-holmes--union-and-liberty, thomas-hardy--the-chimes, w-b-yeats--the-cap-and-bells,
edgar-allan-poe--to-frances-s-osgood, robert-browning--rudel-to-the-lady-of-tripoli, carl-sandburg--blacklisted,
g-k-chesterton--the-ballad-of-god-makers, william-wetmore-story--snowdrop, georgia-douglas-johnson--the-vanished-road,
ameen-rihani--the-god-of-my-goddess, percy-bysshe-shelley--fragment-is-it-that-in-some-brighter-sphere, alfred-lord-tennyson--the-shell,
rainer-maria-rilke--growing-blind, ben-jonson--the-noble-balm, edward-hovell-thurlow--may, ella-wheeler-wilcox--a-pin,
anonymous--nursery-song-in-pidgin-english, edgar-a-guest--the-weaver, taras-shevchenko--topolia, ezra-pound--piccadilly,
george-washington-cable--the-new-arrival, f-c-burnand--the-fishermans-chant, ella-wheeler-wilcox--at-eleusis, henry-wadsworth-longfellow--the-warning,
dante-gabriel-rossetti--old-and-new-art, banjo-paterson--saltbush-bill, edgar-lee-masters--o-glorious-france, vachel-lindsay--incense,
john-henry-newman--heathenism, thomas-moore--lines-written-on-leaving-philadelphia, paul-laurence-dunbar--till-the-wind-gets-right,
edward-lear--there-was-an-old-man-of-vesuvius, w-b-yeats--the-danaan-quicken-tree, mother-goose--a-pig,
henry-timrod--hymn-sung-at-a-sacred-concert-at-columbia-s, vachel-lindsay--the-chinese-nightingale, matthew-arnold--a-nameless-epitaph,
john-newton-and-william-cowper--the-spider-and-bee, edward-lear--there-was-an-old-man-of-the-hague, amy-lowell--red-slippers,
victor-hugo--insult-not-the-fallen, rabindranath-tagore--why-did-the-lamp-go-out, emily-dickinson--talk-with-prudence-to-a-beggar,
amy-lowell--pickthorn-manor, felicia-hemans--we-return-no-more, henry-van-dyke--the-statue-of-sherman-by-st-gaudens,
john-newton-and-william-cowper--faiths-review-and-expectation, john-greenleaf-whittier--our-master, wilson-flagg--the-olincon-family,
elizabeth-madox-roberts--crescent-moon, francis-ledwidge--the-maid-in-low-moon-land, old-ballads--judas, paul-laurence-dunbar--in-the-morning,
emily-dickinson--till-the-end, rainer-maria-rilke--by-day-thou-are-the-legend-and-the-dream, vachel-lindsay--this-section-is-a-christmas-tree,
georgia-douglas-johnson--the-snarl, edgar-lee-masters--gustav-richter, james-whitcomb-riley--christmas-greeting, ralph-waldo-emerson--culture,
alan-seeger--oft-as-by-chance-a-little-while-apart, sara-teasdale--rispetto, oliver-wendell-holmes--the-angel-thief, sara-teasdale--midsummer-night,
alice-meynell--the-threshing-machine, christina-rossetti--love-me-i-love-you

## The poems of the third draw

kabir--who-are-you-and-whence-do-you-come, william-johnson-cory--a-song-for-a-parting, herman-melville--the-march-into-virginia,
violet-jacob--god-is-great, hafiz--wind-from-the-east-oh-lapwing-of-the-day, ruth-pitter--prayer-for-a-fair-people,
hafiz--singer-sweet-singer-fresh-notes-strew, herman-melville--an-uninscribed-monument, harriet-beecher-stowe--only-a-year,
kabir--o-how-may-i-ever-express-that-secret-word, herman-melville--the-portent, kabir--in-the-beginning-was-he-alone-sufficient-unto-himself,
ruth-pitter--think-thou-upon-the-bitter-strand, kabir--the-hidden-banner-is-planted-in-the-temple-of,
hafiz--forget-not-when-dear-friend-to-friend-returned, kabir--when-at-last-you-are-come-to-the-ocean, william-johnson-cory--prospero,
herman-melville--the-eagle-of-the-blue, toru-dutt--near-hastings, harriet-beecher-stowe--above, herman-melville--at-the-cannons-mouth,
william-johnson-cory--sapphics, adam-lindsay-gordon--thick-headed-thoughts, kabir--is-there-any-wise-man-who-will-listen-to, ruth-pitter--the-book,
william-johnson-cory--a-fable, kabir--the-lock-of-error-shuts-the-gate-open-it, william-johnson-cory--school-fencibles,
adam-lindsay-gordon--how-we-beat-the-favourite, kabir--the-jewel-is-lost-in-the-mud-and-all, kabir--came-with-my-lord-to-my-lords-home-but,
hafiz--the-jewel-of-the-secret-treasury, hafiz--from-out-the-street-of-so-and-so, kabir--i-played-day-and-night-with-my-comrades-and,
violet-jacob--with-military-honours, violet-jacob--in-a-mango-tope, william-johnson-cory--to-a-linnet,
herman-melville--commemorative-of-a-naval-victory, susanna-moodie--the-reapers-song, ruth-pitter--june,
herman-melville--battle-of-stone-river-tennessee, william-johnson-cory--a-dirge, susanna-moodie--the-sugar-bird,
kabir--to-thee-thou-hast-drawn-my-love-o-fakir, ruth-pitter--the-knightly-damoiseau, william-johnson-cory--europa, herman-melville--pipe-song,
kabir--when-i-am-parted-from-my-beloved-my-heart, kabir--dance-my-heart-dance-to-day-with-joy, kabir--where-is-the-need-of-words-when-love-has,
violet-jacob--the-call, ruth-pitter--thy-song-is-like-a-lemon-tree, herman-melville--the-haglets, kabir--he-is-the-real-sadhu-who-can-reveal-the,
violet-jacob--from-a-train-window, kabir--open-your-eyes-of-love-and-see-him-who, hafiz--oh-cup-bearer-set-my-glass-afire,
harriet-beecher-stowe--mary-at-the-cross, hafiz--arise-and-fill-a-golden-goblet-up, ruth-pitter--the-missal, herman-melville--the-muster,
adam-lindsay-gordon--wormwood-and-nightshade, herman-melville--we-fish, herman-melville--the-conflict-of-convictions,
kabir--the-middle-region-of-the-sky-wherein-the-spirit, adam-lindsay-gordon--a-legend-of-madrid, susanna-moodie--mrs-ewing,
kabir--between-the-poles-of-the-conscious-and-the-unconscious, william-johnson-cory--words-for-a-portuguese-air, susanna-moodie--enthusiasm,
kabir--i-have-learned-the-sanskrit-language-so-let-all, harriet-beecher-stowe--summer-studies, herman-melville--magnanimity-baffled,
violet-jacob--an-immortelle, herman-melville--stonewall-jackson-2, herman-melville--in-the-turret, herman-melville--far-off-shore,
violet-jacob--cherry-blossom-at-dagshai, herman-melville--john-marr-and-other-sailors, hafiz--oh-turkish-maid-of-shiraz-in-thy-hand,
harriet-beecher-stowe--consolation, adam-lindsay-gordon--from-the-wreck, herman-melville--rebel-color-bearers-at-shiloh,
adam-lindsay-gordon--laudamus, kabir--when-he-himself-reveals-himself-brahma-brings-into-manifestation, adam-lindsay-gordon--an-exiles-farewell,
harriet-beecher-stowe--midnight, herman-melville--lone-founts, friedrich-schiller--the-celebrated-woman, william-johnson-cory--amavi,
hafiz--the-breath-of-dawns-musk-strewing-wind-shall-blow, william-johnson-cory--on-livermead-sands, ruth-pitter--the-toiler-in-the-dark,
adam-lindsay-gordon--early-adieux, kabir--my-heart-cries-aloud-for-the-house-of-my, herman-melville--lines-traced-under-an-image-of-amor-threatening,
kabir--beneath-the-great-umbrella-of-my-king-millions-of, violet-jacob--the-lilacs, kabir--the-shadows-of-evening-fall-thick-and-deep-and,
friedrich-schiller--the-invincible-armada

The 20 whose turned lines were read: rudyard-kipling--the-ballad-of-fishers-boarding-house, d-h-lawrence--coming-awake, herbert-kaufman--the-hell-gate-of-soissons, henry-wadsworth-longfellow--king-christian, d-h-lawrence--winter-in-the-boulevard, d-h-lawrence--elegy, d-h-lawrence--ballad-of-another-ophelia, ernest-dowson--the-scene, edgar-a-guest--the-neighborly-man, stephen-crane--the-chatter-of-a-death-demon-from-a-tree, james-whitcomb-riley--when-the-frost-is-on-the-punkin, edgar-a-guest--the-man-who-couldnt-save, d-h-lawrence--a-spiritual-woman, edgar-a-guest--success-and-failure, d-h-lawrence--narcissus, edgar-a-guest--ma-and-her-check-book, stephen-crane--a-slant-of-sun-on-dull-brown-walls, rudyard-kipling--certain-maxims-of-hafiz, edgar-a-guest--an-easy-world, james-russell-lowell--fragments-of-an-unfinished-poem.

The ten read after them: james-russell-lowell--ode-recited-at-the-harvard-commemoration, vachel-lindsay--the-last-song-of-lucifer, rudyard-kipling--the-ballad-of-east-and-west, stephen-crane--when-the-prophet-a-complacent-fat, sarojini-naidu--coromandel-fishers, james-russell-lowell--prelude-to-part-second, alfred-lord-tennyson--northern-farmer, felicia-hemans--records-of-the-spring-of-1834, james-russell-lowell--ode-3, oliver-goldsmith--vidas-game-of-chess.

## The poems that came back, December 24, 2026

The rule that left out a poem for a slur was taken away by the owner's word (`plans/poems.md`, section 5), and 161 poems came out of the books again. Two second readers, who were coding agents, read 105 of them whole, and the session that made this release read 43 more, those with a people as their subject or a place on the children's shelf. The 13 of 2,500 words or more were compared with their books by the program and not read whole. The reading looked for two things: poems whose point is contempt for a people, which were put to the owner and are on the shelf by the owner's word (`plans/poems.md`, section 5), and faults of print. About 30 misprints of the books' pages were put right (`scripts/verse/mended.mjs`), among them "hen-ens" for "heavens" and "on tile Long Trail". Three places that read oddly were left as their books have them: "Death is that sight" in Hugo's "Marriage and Feasts", "the mail child" in Lowell's "The Voyage to Vinland", and "fend shadows" in Loy's "To You".

Four of them are from children's books and are not on the children's shelf, for what they are about: "The Delectable Ballad of the Waller Lot" and "An Indian Ballad" (killing as a game), "Gret Gran'f'ther" (a man maimed in battle), and "The little Negro" (a child stolen and hurt).
