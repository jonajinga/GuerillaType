# Words removed by the filter, 16 October 2026

Each line: the list, how many words came out, and the words. Lists marked "refilled" kept their length with the next-ranked words.

- **cs-5k** (2): sex, sexy
- **de-5k** (3): scheiße, sex, arsch
- **en-10k** (23, refilled): incest, fucking, porno, sexual, shemale, blowjob, dildo, blowjobs, fetish, cocks, nipples, horny, pissing, fucked, dildos, dicks, vibrator, sluts, handjob, nipple, masturbating, sexuality, sexually
- **en-20k** (42, refilled): incest, fucking, porno, sexual, shemale, blowjob, dildo, blowjobs, fetish, cocks, nipples, horny, pissing, fucked, dildos, dicks, vibrator, sluts, handjob, nipple, masturbating, sexuality, sexually, orgies, asses, pornography, fucks, pussies, erection, bitches, cumming, pissed, orgasms, raped, fuckin, whores, midget, bullshit, hooker, fuckers, redskins, vaginas
- **en-50k** (94): incest, fucking, porno, sexual, shemale, blowjob, dildo, blowjobs, fetish, cocks, nipples, horny, pissing, fucked, dildos, dicks, vibrator, sluts, handjob, nipple, masturbating, sexuality, sexually, orgies, asses, pornography, fucks, pussies, erection, bitches, cumming, pissed, orgasms, raped, fuckin, whores, midget, bullshit, hooker, fuckers, redskins, vaginas, crappy, anus, titties, jizz, cunts, pornographic, fucker, twat, bastards, arse, slutty, butthole, dykes, titty, fart, knockers, coon, prick, wanking, boobies, jackass, testicles, wank, midgets, shitty, assholes, trannies, rapes, goddamn, shitting, wop, niggas, honky, douche, raping, hookers, cocksuckers, negroes, squaw, bugger, badass, spastic, bitching, cocksucker, dumbass, motherfucker, shite, rapists, penises, testicle, farting, pisses
- **en-5k** (10, refilled): incest, fucking, porno, sexual, shemale, blowjob, dildo, blowjobs, fetish, cocks
- **es-5k** (5): mierda, sexo, puta, cojones, culo
- **fi-1k** (1, refilled): vitun
- **fi-5k** (3): vitun, vittu, paska
- **fr-5k** (9): merde, cul, con, sexe, putain, chier, sexuelle, nique, cons
- **hu-1k** (1, refilled): szar
- **hu-5k** (3): szar, kurva, fasz
- **it-5k** (6): cazzo, sesso, merda, culo, cazzate, sessuale
- **nl-5k** (3): seks, sexy, klootzak
- **pl-5k** (1): kurwa
- **pt-5k** (3): sexo, sexual, merda
- **scrabble** (5): gyp, sex, tit, wop, yid
- **tl-5k** (2): titi, ulol
- **tr-5k** (1): seks
- **uk-5k** (1): хуй

## 14 November 2026

- **he-1k** (1): מין ("kind", and also "sex"), taken out as Arabic جنس was, by the owner's decision of this date. The list is 999 words long; it was not refilled, because the wordfreq ranking it came from is not in the repository.

## 17 November 2026

Release 90's check of the English lists against Webster's dictionary of 1913 found slurs and sexual words that the filter's rule covers but its list lacked (plans/boards.md, "Release 90, Webster's words and Dictionary mode"). The owner said yes to adding them all on this date. Added to `wordfilter.js` (English only, not BLOCKED_INTL): mick, clit, lube, dong, dongs, pedophilia, wog, poof, poofs, hajji, limey, coolie, coolies, gringo, gringos, foreplay, perv, pervs, hottie, hotties, wussy and gimpy, the twenty words named there and the two plurals English 50k also held ("gringos", "hotties"). "lubes" and "lubed" were not added: "lubed" is a keyboard word (the site's sound of a lubed switch), and neither was on the list. `scripts/filter-words.mjs --write` took them out; `scripts/import-webster.mjs` was run again after it, since English, every word holds English 1k to 50k.

- **en-20k** (5, refilled): mick, dong, lube, clit, pedophilia; the next five of the ranking came in (resented, revue, rigor, rioters, robins), so it is still 19,983 words
- **en-50k** (22): mick, dong, lube, clit, pedophilia, hottie, foreplay, poof, perv, hotties, gringo, coolie, dongs, pervs, gringos, hajji, limey, wog, coolies, wussy, gimpy, poofs; 49,896 words now

No other list held any of them: English 1k to 10k, advanced, the Webster lists and Dictionary mode's entries are unchanged (the import already held back "coolie" by HOLD_TERMS).
