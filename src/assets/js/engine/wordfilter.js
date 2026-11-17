/* The word filter: words the site never puts in front of anyone to type.

   The owner's rule (2026-10-15): no obscene, offensive or sexual words in
   any word list, generated test, lesson, drill, challenge, game or page of
   the site's own. Two things are never filtered: public-domain texts
   (books, quotes, idioms, poems, parables, and the literary passages among
   the lessons), which are typed as their authors wrote them, and a
   person's own texts, which are theirs.

   How a word is matched: whole words only, compared in lower case after
   the punctuation around it is stripped, and each part of a hyphenated or
   apostrophized word on its own. There is no stemming and no matching
   inside words, so "assess", "Scunthorpe" and "cocktail" are never caught;
   the forms of a word that matter are listed one by one instead.

   Written for this site, not copied from any published list.

   Where it applies:
     - scripts/filter-words.mjs removes these words from the word lists in
       src/data/words/ (English everywhere, other languages from
       wordfilter-langs.js), and scripts/check-word-filter.mjs fails the
       build while any is left there or in the lessons, drills,
       challenges, games or site copy;
     - in the browser, lesson-text.js rejects a generated practice word
       that happens to spell one of these (the home-row lessons build
       words out of a handful of letters, and a s s are all on it). */

const EN = `
fuck fucks fucked fucker fuckers fucking fuckin fuckhead fuckheads fuckface fuckwit fuckup
motherfucker motherfuckers motherfucking mothafucka
shit shits shitty shitting shitted shithead shitheads shithole shitholes bullshit horseshit dipshit apeshit shite
piss pissed pisses pissing pisser
crap crappy crapping
turd turds fart farts farted farting
ass asses asshole assholes arse arses arsehole arseholes jackass jackasses dumbass smartass badass asshat butthole buttholes
bastard bastards bitch bitches bitchy bitching biatch
dick dicks dickhead dickheads cock cocks cocksucker cocksuckers prick pricks
cunt cunts twat twats pussy pussies
tit tits titty titties boob boobs boobies knockers
wank wanks wanker wankers wanking jerkoff bollocks bugger buggers buggered
goddamn goddamned goddam douche douchebag douchebags
slut sluts slutty whore whores whorehouse skank skanks hooker hookers
jizz cum cumming semen dildo dildos vibrator
porn porno pornography pornographic
sex sexy sexual sexually sexuality horny orgasm orgasms orgy orgies
erotic erotica bondage threesome threesomes busty nudist nudists squirting voyeur voyeurs twinks bestiality spanking
penis penises vagina vaginas clitoris scrotum testicle testicles erection boner boners
blowjob blowjobs handjob rimjob anal anus nipple nipples
masturbate masturbating masturbation fetish
rape raped rapes raping rapist rapists molest molested molester pedophile pedophiles paedophile incest
nigger niggers nigga niggas negro negroes darkie darkies coon coons sambo golliwog
chink chinks gook gooks jap japs paki pakis spic spics wetback wetbacks beaner beaners
kike kikes kyke hymie yid wop wops dago dagos polack kraut krauts
raghead ragheads towelhead towelheads redskin redskins injun squaw honky
gyp gypped gyppo chinaman
fag fags faggot faggots dyke dykes tranny trannies shemale homo homos
retard retards retarded tard spaz spastic mongoloid midget midgets
clit lube dong dongs foreplay hottie hotties perv pervs pedophilia
mick wog poof poofs hajji limey coolie coolies gringo gringos wussy gimpy
`;

const set = (s) => new Set(s.trim().split(/\s+/).map((w) => w.normalize("NFC").toLowerCase()));
export const BLOCKED_EN = set(EN);

/* The English words checked in the other languages' lists too: only
   those that are no ordinary word anywhere else. The full English list
   would take out Danish "tit" (often), German "dick" (thick), Swedish
   "slut" (end), French "tard" and "douche" (late, shower), Romanian
   "cum" (how) and Spanish "negro" (black). */
export const BLOCKED_INTL = set(`
fuck fucks fucked fucker fuckers fucking fuckin motherfucker motherfuckers motherfucking
shit shits shitty bullshit bitch bitches asshole assholes cunt cunts whore whores
porn porno pornography dildo dildos blowjob blowjobs handjob
nigger niggers nigga niggas faggot faggots
`);

/* The parts of a word to test: the whole of it, lower-cased, with the
   punctuation around it gone, and each piece between hyphens,
   apostrophes or any other mark ("bull-shit", "fuck's", and "a;ass",
   which the home-row lessons can generate because ";" is one of
   their keys). */
export function wordParts(word) {
  const w = String(word).normalize("NFC").toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  if (!w) return [];
  const parts = w.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return parts.length > 1 ? [w, ...parts] : [w];
}

/* Is this word one the site never shows? With no `other`, the word is
   English. With `other`, another language's set (wordfilter-langs.js),
   the word is checked against that set and BLOCKED_INTL instead. */
export function isBlocked(word, other = null) {
  const sets = other ? [other, BLOCKED_INTL] : [BLOCKED_EN];
  for (const p of wordParts(word)) {
    if (sets.some((s) => s.has(p))) return true;
  }
  return false;
}

/* Every blocked word in a run of text: whole words, split on anything
   that is not a letter, digit, hyphen or apostrophe. */
export function blockedIn(text, other = null) {
  const out = [];
  for (const tok of String(text).split(/[^\p{L}\p{N}'’-]+/u)) {
    if (tok && isBlocked(tok, other)) out.push(tok);
  }
  return out;
}
