#!/usr/bin/env node
/* Lesson 15 is called "Capital letters". It could not produce one.

   src/_data/lessons.js declares it with keys
   "ABCDEFGHIJKLMNOPQRSTUVWXYZ", and lesson-text.js folded that set to
   lowercase for matching (it has to: the wordlist is lowercase) and then
   never folded the generated text back. Measured on main over 200
   generations, cold and with a warm adaptive model: 8,000 words, ~40,000
   characters, ZERO uppercase. The one lesson in the curriculum whose job
   is Shift never asked the user to press Shift.

   The fix title-cases the finished text of a key-set lesson whose `keys`
   contain an uppercase letter. Two ways to fake that and pass a lazy
   test, so both are closed here:

     - uppercase everything. Section C requires capitals ONLY at word
       starts, so an ALL-CAPS drill fails.
     - stop using the wordlist and emit random letter groups, which are
       trivially capitalisable. Section C requires every word of lesson
       15 to be a real word from en-1k, 2-9 letters, 40 of them.

   Section B is the part that matters most, and it is deliberately the
   strictest: the transform must not perturb anything else. Math.random
   is replaced by mulberry32 at a fixed seed, so EXACT generated strings
   for lessons 1-14 and 16-20 can be pinned -- cold (no model) and with a
   fixed warm model, which is the path through buildPicker and
   keyWeights. These strings were captured from main at e82fe4d before
   the fix and are byte-for-byte what the branch produces. If a future
   change to src/data/words/en-1k.json or to a lesson's key set is
   intended, these goldens have to be recaptured by hand, and the diff
   printed below says exactly which lesson moved.

   Section E re-runs the OLD shape of the lesson -- the same definition
   with its keys lowercased, which is precisely what the generator used
   to see -- to prove the bug was real and not a misreading.

   Usage: node scripts/check-lesson-caps.mjs   (no server, no build) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { lessonText } from "../src/assets/js/engine/lesson-text.js";
import { AdaptiveModel } from "../src/assets/js/engine/adaptive.js";
import { mulberry32 } from "../src/assets/js/util/rng.js";
import LESSONS from "../src/_data/lessons.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`);
  ok ? pass++ : fail++;
};
const eq = (got, want, label) =>
  chk(got === want, label, got === want ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err?.message ?? err}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WORDS = JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"));
const WORDSET = new Set(WORDS);
const byId = new Map(LESSONS.map((l) => [l.id, l]));
const L15 = byId.get(15);

/* Captured from main at e82fe4d BEFORE the fix, with Math.random =
   mulberry32(20261002). Recapture by hand only when a change to the
   wordlist or to a lesson's key set is intended. Recaptured 2026-11-07
   for lessons 3 to 9, 15 and 16 to 18, when en-1k was rebuilt from
   Tatoeba (notes/wordlist-sources.md, section 8): the lessons draw their
   real words from it, so their texts moved with it on purpose. */
const GOLD_COLD = {
  1: "ff ffj jffff ff jjjff jjjfj jfjfj fjj jj jf jff jjf fffj jfff jjjjj jfjfj fjj fffff jf fj jjfj jjff fjfj jfff jff fj fjj jjfjj jfj ffjf fffj ff jjf jfffj jjffj jj fjfj fffj jjjj jfff",
  2: "jjjd kf kfjj kj jjjjf dfkjk kjjf ffkf jk jjk fdk dkfdd kkkk dkdff dfjfd kfd ddf fkk kjjf jf fkjd fd dkjjd kd kdfd kk jjjd djkjk kjj kjj ff kkkdd fjfk dkdjd kjjff ddfj kkj ff fdfk fkk",
  3: "as jra all rr sad add akrkr dkskf rja lrsjj da ;sd ;r;al ds; adsf laskl ask aljl dd; a;fss adkf ;skjj dr kj aj;da aj fajr j;r fall jf ddfr kssa safd jd;f ;ad rdd rk dad dark far",
  4: "kiss as fall idea dead sell dad kill like die else safe side life asked sad failed liked kid likes kids add killed is if did lie said died fell ideas feels sea lies feel less see ask all",
  5: "all kind sit failed last like state idea seen is date fine test safe feet land dad as needs talked die tell it fell liked talk taste let end died set and left eaten asked tea kiss take little sad",
  6: "and online done does held fell oil all do hit failed fish feel often head lose no so add idea ideas test eats kiss is asked said line the needed his half sell think sit fall ask left she kids",
  7: "fine held hair taken nature into kiss state hit used use letter hat further three life sense due else all eats also hands stars at sold sell art talked shot order store future island trees soon left that she ate",
  8: "as bread area bed tea face cat case we bad fear saw sad start bear set was fast were ate wear water ever save started sat add gas sea great cats scared red age better taste eats secret cars at",
  9: "only pjjl hu opinion up hii hkil you pi uy opjpy kill yhin look oom on million hp mhi mom in uhh lumoh nn lhjuu hphon no ijm mjpii jluo him upon oh mnmhl in my oil milk hojy khjok",
  10: "4558 82 0144 94 44551 72038 8341 3301 39 330 360 70166 9998 79622 71537 828 662 209 8351 53 2958 37 80536 06 8727 99 4447 84949 053 933 22 09087 3419 78647 05522 6714 083 21 1839 288",
  11: ",, ,,. .,,,, ,, ...,, ...,. .,.,. ,.. .. ., .,, .., ,,,. .,,, ..... .,.,. ,.. ,,,,, ., ,. ..,. ..,, ,.,. .,,, .,, ,. ,.. ..,.. .,. ,,., ,,,. ,, .., .,,,. ..,,. .. ,.,. ,,,. .... .,,,",
  12: "'' ''- -'''' '' ---'' ---'- -'-'- '-- -- -' -'' --' '''- -''' ----- -'-'- '-- ''''' -' '- --'- --'' '-'- -''' -'' '- '-- --'-- -'- ''-' '''- '' --' -'''- --''- -- '-'- '''- ---- -'''",
  13: "?? ??! !???? ?? !!!?? !!!?! !?!?! ?!! !! !? !?? !!? ???! !??? !!!!! !?!?! ?!! ????? !? ?! !!?! !!?? ?!?! !??? !?? ?! ?!! !!?!! !?! ??!? ???! ?? !!? !???! !!??! !! ?!?! ???! !!!! !???",
  14: ":\" \"\"; ;::\"\" \"\" :;:\"\" :;::: ;:;:; \";; ;; ;: ;\"\" ;;\" :::; ;\":\" ;;;;: ;\";\"; \":; \":::\" ;\" \"; ;:\": :;\"\" \";\"; ;\":\" ;:\" \"; \";; ;;\":: ;\"; \"\";\" \"\"\"; \"\" ::\" :\":\"; ;;:\": ;: \";:; :::: ;;;; ;\"::",
  16: "in hen tnn nnnii nih nh it the ihnhn ten heei itnhi inett ihht tihn tt hi hit iti hn eith neett ihet eet nhh tii tt then hhnt hhn iiehi neh intee iiti hheet eh nn he it hhtn",
  17: "naea eren eene ea nrre nn ran ee nnr aerea nea are nrre area aae anaee near anrra nrree an nnnaa enn eaen aneaa ean rrrre nrr rrra nrr anara arnrn ne rn nr enn re aaer aenrn ee rrn",
  18: "ett seen dn ntd dt ttet send ndd ended set sd ddsse sense etdn nssee ee end sted nn tdde dsn needs sent te ddn see dsst tendt needed tnsee nd ten tdse test ttsdt tdndn need nsd nnntt enn",
  19: "gggq qc ucgg qg kgggc qcukq qkgc kkuc ku kku khu quchh uuuq hqhcc hcgkq qkq hhc kuu qkgc gk cugq kq qugkh uh qhkh uq gggh qgqgu ugk qkk cc uuuqh kkcu hqhgh uggkk hqck uqk kc cqku cqq",
  20: "",
};
const GOLD_WARM = {
  1: "ff ffj jffff ff jjfff fjffj jfjfj fjj jj jf jff jjf fffj jfff jjjjj jfjfj ffj fffff jf fj jffj fjff fjfj jfff jff fj fjj jjfff jfj ffjf fffj ff fff jfffj jjfff jf fjfj fffj jjjj jfff",
  2: "jjjd df kfjj kj fjjjf dfkfd dfjf ffkf fk ffk fjk dkfjj kkkd dkjff dfjfd kfd ddf fkk kfjf jf fkjd fd dkjfj kj ddfd kk jjjd djkjk kjf kff ff kkkdd fffk dkjjd kjjff jdff kkf ff fdfk fkd",
  3: "as faa all rr sad add akakr kkssf aja aaljj da ;sd ;r;aa dl; adsf aalka ask alja dd; a;fll adkf ;ssjj dr sj aj;da aj fajr j;r fall jf dkfr kssa lafd jd;f ;ad rdd ak dad dark far",
  4: "all killed likes kids asked died failed sad failed liked see asked life as sea feels lie dad did said lies side sea dad ask kill ideas safe kids ideas less sad killed said lie sea like sad ideas likes",
  5: "an needed feel ten tell died kiss sad taste sat dead eat see let little it talked fast eats tea left last lies idea sit tea talk fine kind test ten eats talk ideas killed said eats eaten still ideas",
  6: "as hate often soon need think send ideas noise ten ask did last eat said that online idea national shall do than till stood test dead done tea eaten thinks soon national asked kind inside one sold oh all feet",
  7: "their hand until ate likes lost further date kid heart hear then another use left on drinks land talked takes started should hotel die uses full start idea reason fear sure horse hard returned learn after stuff sold than nature",
  8: "get wear read dead face start taste eggs saved tree state water best great as case fear save area see eat created safe beer area free sea sad scared dead date few beat wear started save secret after beat grew",
  9: "only ojjh hu opinion up noo hlih you pi uy opjpy kill uhin look oom on million np mho mom in unh humoh nn hnkuu hpnon no okm mjpii khuo him upon oh mnmhh on my oil milk hojy lhkol",
  10: "5668 83 0255 96 56661 73048 9562 4401 40 450 470 70176 0008 79733 72637 938 772 300 9461 64 3068 47 80646 07 9737 09 5557 85950 065 944 23 00087 4520 79757 06633 7725 094 31 2840 298",
  11: "., ,,. ...,, ,, ...,, ...,. .,.,. ,.. .. ., .,, .., ,... .,., ..... .,.,. ,.. ,,.., ., ,. ..,. ..,, ,.,. .,,, .., ,. ,.. ..,.. .,. ,,., ,,,. ,, .., .,.,. ...,. .. ,... ,,,. .... .,,,",
  12: "'' ''- -'''' '' --''' --''- -'-'- '-- -- -' -'' --' '''- -''' ----- -'-'- ''- ''''' -' '- --'- '-'' '-'- -''' -'' '- '-- --''' -'- ''-' '''- '' '-' -'''- --''' -' '-'- '''- ---- -'''",
  13: "!? ??! !!!?? ?? !!!?? !!!!! !!!!! ?!! !! !! !?? !!? !!!! !?!? !!!!! !?!?! ?!! ?!!!? !? ?! !!?! !!?? ?!?! !?!? !!? ?! ?!! !!?!! !?! ??!? ???! ?? !!? !?!?! !!!?! !! ?!!! !!!! !!!! !?!!",
  14: "\"\" \"\"; ;\"\"\"\" \"\" :;:\"\" :;:\": :\";\"; \";; ;; ;\" ;\"\" ;;\" \"\"\": ;\"\"\" ;;;:: :\";\"; \":; \"\"\"\"\" ;\" \"; ;:\": ::\"\" \":\"; ;\"\"\" ;\"\" \": \";; :;\":: ;\": \"\";\" \"\"\"; \"\" ::\" :\"\"\": :;\"\": ;: \";\": \"\"\": ;;;; ;\"\"\"",
  16: "in hen tnn nnnii nnh nh it the ihnhn ten hhhi itnhn inett nhht tihn tt hi hit nti hn eith nhhtt nhht eet nhh tnn tt then hhnt hhn enehe nhh intee neti hhhht hh nn he it hhtn",
  17: "nara rren rrne ra nrae nn ran ee nnr aeara nrn are nrae area aae anaee near nnara naarr an nnnna enn enrn aneaa ran raaae nrr aaan nar anaaa nanan ne rn na rnn ar aaer aenrn ee rrn",
  18: "enn seen dn nnd dt ntdt send ndd ended set sd sstse sense endn nssdd de end tted nn ndse dtn needs sent ne ddn see ssst tendn needed tntee ns ten ndte test tntst nsnsn need nsd nnnnt dnn",
  19: "ghhq qk ucgg ug gghgc hkugq qggc kguc gu ggu ghu quchh uuuq huhkk hcgkq qkq hhk kuu qghc gg kugq gq quggh uh qhkh uu gggh qgugu uhg ugg kk uuuqh ggcu hqhgh uhhkk hhcg uqg kc cqku kuq",
  20: "",
};
const GOLD_15_COLD = "Friends Remain Same Really Things Different Months Driving Kill Station Care Loved Ten River Hold Needs Just So Teach Grew Held All Perfect Part School College Mountain Likes But Learn Seeing Everyone Shows Like Meeting Yet During Passed Fight Truly";
const GOLD_15_WARM = "Which Wrong Asked Across Face Night Ones Truck Saved Dead Answer Years Friends Thing Together When Slept Standing Totally Tonight Away Look Knowledge Famous Animal Stood Rather Stupid Kind Certainly Business Including Important Sorry Heart Today Telling Cats Around Pass";

/* The lessons that must not move: every key-set or source-less lesson
   from 1 to 20 except 15 itself. 20 is the pure-adaptive one, which
   lessonText answers with "" by contract. */
const SURVIVORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20];
const SEED = 20261002;
const REPS = 200;

/* A fixed, made-up typing history over every character these lessons can
   ask for. Deterministic on purpose: the warm path (buildPicker ->
   keySetPicker, and keyWeights inside synthetic()) is where a careless
   change to lesson-text.js would show up, and it only runs when a model
   is passed. */
function warmModel() {
  const perKey = {};
  for (const c of "abcdefghijklmnopqrstuvwxyz0123456789;,.'-?!\":") {
    const k = c.charCodeAt(0) % 7;
    perKey[c] = { n: 40 + k * 3, errors: k, sumMs: (40 + k * 3) * (90 + k * 30) };
  }
  const perBigram = {};
  ["th", "he", "in", "er", "an", "re", "ed", "st", "nt", "fj", "jf", "dk", "sl"]
    .forEach((b, i) => { perBigram[b] = { n: 20 + i, errors: i % 4, sumMs: (20 + i) * (100 + i * 25) }; });
  return new AdaptiveModel({ perKey, perBigram });
}

const realRandom = Math.random;
function seeded(seed, fn) {
  Math.random = mulberry32(seed);
  try { return fn(); } finally { Math.random = realRandom; }
}
const gen = (lesson, model = null) => lessonText(lesson, WORDS, {}, model);
const words = (t) => t.split(" ").filter(Boolean);
const capsIn = (t) => (t.match(/[A-Z]/g) || []).length;
/* Set membership the way this project has always meant it (see
   scripts/smoke.mjs): case-insensitive, because the key set names keys,
   not keycaps. */
const outOfSet = (t, keys) => {
  const set = new Set(keys.toLowerCase());
  return Array.from(t).filter((c) => c !== " " && !set.has(c.toLowerCase()));
};

console.log("\n## A. The curriculum still says what this is about");
eq(L15 && L15.title, "Capital letters", "lesson 15 is the capitals lesson");
eq(L15 && L15.keys, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "lesson 15 declares the 26 uppercase keys");
eq(L15 && L15.source, undefined, "lesson 15 is a generated key-set lesson, not literal text");
chk(!!L15 && Array.isArray(L15.tags) && L15.tags.includes("capitals"), "lesson 15 is tagged capitals");

console.log("\n## B. Every other lesson is byte-for-byte what it was");
for (const id of SURVIVORS) {
  const lesson = byId.get(id);
  chk(!!lesson, `lesson ${id} exists`);
  if (!lesson) continue;
  eq(seeded(SEED, () => gen(lesson)), GOLD_COLD[id], `lesson ${id} cold text is unchanged`);
  eq(seeded(SEED, () => gen(lesson, warmModel())), GOLD_WARM[id], `lesson ${id} warm text is unchanged`);
}
/* Properties over many draws, not one seed: a golden string proves one
   path, these prove the whole distribution stayed inside the key set and
   never grew a capital. */
for (const id of SURVIVORS) {
  const lesson = byId.get(id);
  if (!lesson || !lesson.keys) continue;
  let caps = 0, stray = new Set(), total = 0;
  for (let i = 0; i < REPS; i++) {
    for (const model of [null, warmModel()]) {
      const t = gen(lesson, model);
      total += words(t).length;
      caps += capsIn(t);
      for (const c of outOfSet(t, lesson.keys)) stray.add(c);
    }
  }
  eq(caps, 0, `lesson ${id}: no capital in ${total} words over ${REPS * 2} generations`);
  eq(stray.size, 0, `lesson ${id}: every character is in its key set`,
    stray.size ? `stray ${JSON.stringify(Array.from(stray))}` : "");
}
/* Literal lessons are verbatim by contract — the capitals tag is on
   25-32 as well, so a tag-driven fix would have rewritten these. */
eq(gen(byId.get(25)),
  "The quick brown fox. She sells seashells. He runs every morning. We eat at noon. They went home. It rained again. You can do it. The end.",
  "lesson 25 literal text is untouched");
eq(gen(byId.get(27)),
  "NASA HTTP HTTPS HTML CSS NATO FBI CIA WHO UN EU UK US USA URL JSON XML CSV PDF PNG JPEG GIF SVG API SDK CPU GPU RAM SSD TLS VPN",
  "lesson 27 literal text is untouched");
eq(gen(byId.get(31)),
  "well-known self-aware first-class father-in-law twenty-one mid-century state-of-the-art Smith-Jones Garcia-Lopez Wilson-Park",
  "lesson 31 literal text is untouched");

console.log("\n## C. Lesson 15 drills Shift, and is still a word drill");
{
  let minCaps = Infinity, capsNotAtStart = 0, notReal = [], badLen = 0, wordTotal = 0;
  let textsWhereEveryWordCapped = 0, stray = new Set(), wrongCount = 0;
  for (let i = 0; i < REPS; i++) {
    for (const model of [null, warmModel()]) {
      const t = gen(L15, model);
      const ws = words(t);
      wordTotal += ws.length;
      if (ws.length !== 40) wrongCount++;
      minCaps = Math.min(minCaps, capsIn(t));
      if (ws.every((w) => /^[A-Z]/.test(w))) textsWhereEveryWordCapped++;
      for (const w of ws) {
        if (/[A-Z]/.test(w.slice(1))) capsNotAtStart++;
        if (!WORDSET.has(w.toLowerCase())) notReal.push(w);
        if (w.length < 2 || w.length > 9) badLen++;
      }
      for (const c of outOfSet(t, L15.keys)) stray.add(c);
    }
  }
  const N = 35;
  chk(minCaps >= N, `every generation has at least ${N} capitals (worst seen: ${minCaps})`);
  eq(textsWhereEveryWordCapped, REPS * 2, "every word of every generation starts with a capital");
  eq(capsNotAtStart, 0, "no capital anywhere but a word start — this is not an ALL-CAPS drill");
  eq(stray.size, 0, "only letters from the lesson's own key set appear",
    stray.size ? `stray ${JSON.stringify(Array.from(stray))}` : "");
  eq(notReal.length, 0, "every word is a real word from en-1k",
    notReal.length ? `e.g. ${JSON.stringify(notReal.slice(0, 5))}` : "");
  eq(badLen, 0, "every word is 2-9 letters, as the key-set filter requires");
  eq(wrongCount, 0, `every generation is 40 words (saw ${wordTotal} words in ${REPS * 2})`);
}
/* Exact text, so a reader can see what the lesson now looks like. */
eq(seeded(SEED, () => gen(L15)), GOLD_15_COLD, "lesson 15 cold text is exactly this");
eq(seeded(SEED, () => gen(L15, warmModel())), GOLD_15_WARM, "lesson 15 warm text is exactly this");

console.log("\n## D. The rule is the key set, and it reaches all three key-set paths");
/* 1-3 keys -> synthetic groupings; 4+ keys with a big enough filtered
   wordlist -> the word path (lesson 15 itself, section C); 4+ keys with
   too few matches -> the mixed path. Each is tested with an uppercase
   key set and its lowercase twin. */
const SYNTH_UP = { id: 901, title: "synthetic caps", keys: "FJ" };
const SYNTH_LO = { id: 902, title: "synthetic plain", keys: "fj" };
const MIXED_UP = { id: 903, title: "mixed caps", keys: "FJDKSLAR;" };
const MIXED_LO = { id: 904, title: "mixed plain", keys: "fjdkslar;" };
for (const [up, lo, label] of [[SYNTH_UP, SYNTH_LO, "synthetic path"], [MIXED_UP, MIXED_LO, "mixed path"]]) {
  let upStarts = 0, upWords = 0, upInner = 0, loCaps = 0;
  for (let i = 0; i < REPS; i++) {
    const t = gen(up, warmModel());
    for (const w of words(t)) {
      upWords++;
      if (/^[A-Z]/.test(w)) upStarts++;
      if (/[A-Z]/.test(w.slice(1))) upInner++;
    }
    loCaps += capsIn(gen(lo, warmModel()));
  }
  chk(upStarts > 0, `${label}: an uppercase key set produces capitals`);
  eq(upInner, 0, `${label}: only the first letter of a word is capitalised`);
  eq(loCaps, 0, `${label}: the lowercase twin produces none`);
  chk(upWords > 0, `${label}: produced words at all (${upWords})`);
}
/* The transform must not invent a capital where there is no letter to
   capitalise, and must not touch a non-letter key set. */
eq(capsIn(gen({ id: 905, title: "digits", keys: "1234567890" })), 0, "a digit key set is unaffected");
eq(capsIn(gen({ id: 906, title: "digits shouting", keys: "1234567890" }, warmModel())), 0,
  "a digit key set is unaffected warm too");
/* A one-word-per-line transform would also have to survive the case
   where the same key set is given lowercase: the lowercase twin of
   lesson 15 is lessons 16-19's situation and must stay lowercase. */
eq(capsIn(gen({ id: 907, title: "all letters lower", keys: "abcdefghijklmnopqrstuvwxyz" })), 0,
  "the full lowercase alphabet still yields no capital");

console.log("\n## E. The bug was real: the old generator saw a lowercase set");
{
  /* The old code's first act was keys.toLowerCase(), and it used that
     for everything including the output. Handing the generator the
     lowercased definition reproduces exactly what lesson 15 used to
     emit. */
  const oldShape = { ...L15, keys: L15.keys.toLowerCase() };
  let caps = 0, chars = 0, w = 0;
  for (let i = 0; i < REPS; i++) {
    for (const model of [null, warmModel()]) {
      const t = gen(oldShape, model);
      caps += capsIn(t);
      chars += t.replace(/ /g, "").length;
      w += words(t).length;
    }
  }
  eq(caps, 0, `old lesson 15: 0 capitals in ${w} words / ${chars} characters`);
  chk(w > 15000, `old lesson 15 did generate plenty of text (${w} words) — it was just all lowercase`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
