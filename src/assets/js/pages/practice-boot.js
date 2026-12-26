/* Practice page bootstrap. Wires the typing-engine, mode bar, results
   card, and adaptive engine. Reads ?mode= ?duration= ?words= ?quote=
   from the URL on load to support deep links from the homepage. */

/* isMobileLike is imported under another name on purpose. This file
   defines its own isMobileLike() further down, which is the engine's
   answer AND the "This device has a physical keyboard" preference:
   every decision on this page means "cannot type without a tap",
   never "has a touch screen". See physicalKeyboardOn(). */
import { poemHref } from "../engine/poem-id.js";
import { reducedMotion } from "../util/motion.js";
import { afterClose } from "../util/close-after-fade.js";
import { sendRecord, siteTextKey, typicalSpeed, pbToday, othersLine } from "../engine/site-totals.js";
import { readLog, PIECE_MS } from "../engine/active-time.js";
import { FLAG_WPM, PASSAGE_SECONDS, PASSAGE_CHARS, DICTATION_CHARS, HARD_WORDS_DRILL } from "../engine/limits.js";
import { hardWords, firstUntyped } from "../engine/text-stats.js";
import { PD_BEFORE } from "../engine/public-domain.js";
import { readOnce } from "../engine/text-once.js";
import { readCustomLength, customLine, hintLine } from "../engine/custom-length.js";
import { zenBestLine } from "../engine/zen-bests.js";
import { reportService, markRunPoints } from "../service-report.js";
import { runBookKey, cardLine, SITE_BOOK_PATH } from "../engine/site-book.js";
import { runMissedWord, listLanguage, everyoneWords, personLanguage } from "../engine/missed-words.js";
import { isQuizMode, hasLength, quizChoicesFromParams, quizAddress } from "../puzzles/quiz-modes.js";
import { isPuzzleMode, KINDS as PUZZLE_KINDS } from "../puzzles/kinds.js";
import { runLinesUp } from "../engine/word-line.js";
import { normalChoices, choicesLine as mathChoices } from "../puzzles/math.js";
import { hasMathChoices, mathFromParams, keptMath, toggleOp, mathAddress, mathPill, mathOptionsWord, morseFromParams, morseAddress, morseOptionsWord, padFromParams, padAddress, padPill, padOptionsWord } from "../puzzles/puzzle-bar.js";
import { isSeqMode, choicesFromParams as seqChoicesFromParams, seqOfMode, modeOfSeq, variantOf, variantWords, pillText, seqAddress } from "../sequences/seq-modes.js";
import { keyMaps } from "../engine/keys-by.js";
import { TypingEngine, isMobileLike as isTouchFirstDevice, SHORT_RUN_MESSAGE, MIN_COUNTED_KEYS } from "../engine/typing-engine.js";
import { AdaptiveModel } from "../engine/adaptive.js";
import { setPaused } from "../util/run-state.js";
import { firstNotSlash, leadingSlashes } from "../engine/first-key.js";
import { buildPicker, uniformText, testText, drillText, decorate } from "../engine/wordpicker.js";
import { charStats } from "../engine/metrics.js";
import { errorKinds } from "../engine/error-kinds.js";
import { keyFor, LIBRARY_MODES, typeableChar } from "../engine/plain-keys.js";
import { readingForm } from "../util/typeset.js";
import { heldMark } from "../keyboards/jobs-keys.js";
import { fingerForKey, keyCellFor, layoutTitle } from "../engine/layouts.js";
import { LANG_SCRIPT, LAYOUT_LANG } from "../engine/layout-langs.js";
import { isPositional, positionalText, positionalChars, untypeable, resolveDrillId, drillRecipe, generatedDrillText, resolveChallengeId, dailyChallenge, weeklyChallenge, dayKey, weekKey } from "../engine/catalog.js";
import { exactTime } from "../util/exact-time.js";
import { attachTestReader, readAloudLevel, spokenFinger, spokenKey } from "../a11y/test-reader.js";
import { createSpeaker, speechPrefs, levelFor, guessLang } from "../a11y/speech.js";
import { createEmulator, createMismatchDetector } from "../engine/layout-emulation.js";
import { localeForList } from "../engine/case-fold.js";
import { dirForList, dirOfText } from "../engine/text-direction.js";
import { themedName, themedTag, wordsFor } from "../engine/themed-lists.js";
import { isMix, mixLists, mixId, oneOfMix, sharedOut, mixer } from "../engine/list-mix.js";
import { listOption, mixName, oneListName, carryMixedLanguages } from "../word-mixes.js";
import { poemToLines, parableParts, workName, quoteToTarget } from "../engine/piece-target.js";
import { kindOf as ownKindOf, typedChapters, indentsOf } from "../engine/text-kind.js";
import { bookStructureSig, isCustomBookSlug as isCustomBook, customBookId, customBookSlug, PARAS_PER_PAGE, paragraphBlocks, pageStarts, lineJoins, isWikiBookSlug, isSongBookSlug, rhymeKindOf, shortKindOf, isShortBookSlug, isEbBookSlug } from "../engine/book-structure.js";
import { setSoundPrefs, soundPrefsOf, playKey, playMistake, playFinish, playTimeWarning, playRelease, releaseSoundOn, keyboardSoundOn, refreshKeyboardVoice } from "../engine/sounds.js";
import { PaceCaret, paceTargetWpm, recentAverage, runsInMode } from "../engine/pace-caret.js";
import { getActive, getActiveId, updateActive, physicalKeyboardOn, testConfig, getLessonBest, setLessonBest, lessonBestsOf, NO_ROOM_MESSAGE, markRunning, noteRun, liveSpeedOn, readingOnce } from "../profiles.js";
import { runTagsOf, cleanTags } from "../engine/social.js";
import { mountPracticeTags } from "./practice-tags.js";
import { noteModelLoaded } from "../engine/model-seen.js";
import { spotKey, sliceTarget, textBefore, readSpot, saveSpot, targetLength, bookPlace, typedShare } from "../engine/resume-spot.js";
import { chapterParas, placeInChapter } from "../reader/doc.js";
import { paintOwnHead, paintOwnBar } from "./own-head.js";
import { loadQuotes, pickQuote, quoteById, todaysQuote, randomQuote, normalize as normalizeQuote, bucket as quoteBucket, loadQuoteSources, quoteSourceNow, DICTIONARIES as QUOTE_DICTIONARIES } from "../engine/quotes.js";
import { goneQuoteIds } from "../engine/gone-quotes.js";
import { GONE_BOOK, goneBook } from "../engine/gone-books.js";
/* Dialogue mode (release 82): a passage of spoken lines from a book or
   a short story on the site. */
import { DIALOGUE_CHOICES, dialogueById, randomDialogue, dialogueBucket, dialogueHref } from "../engine/dialogue.js";
/* Dictionary mode (release 90): an entry of Webster's Revised
   Unabridged Dictionary (1913), with today's word and the missed words
   that come back on a schedule kept on this device. */
import { DICTIONARY_CHOICES, DICTIONARY_CREDIT, REVIEW_DAYS, REVIEW_ACCURACY, dictionaryById, randomDictionary, wordOfTheDay, dictionaryBucket, dictionaryLine, dueReviews, recordReview, azAfter } from "../engine/dictionary.js";
import { entriesOf, nextInCollection, readPlaying } from "../engine/collection-items.js";
import { loadLinks, linksNow, authorLinksHtml, workLinkHtml, linkText, sourceHref as linkHref } from "../util/work-links.js";
import { markIsCurrent } from "../engine/stale-marks.js";
import { getLessonById, wordsOfLesson, loadCourseOrder, loadLessons, reviewText, keysTaughtBy } from "../engine/lesson-text.js";
import { weakestKeys } from "../engine/weak-keys.js";
import { passRule, missedRule, lessonPassed, nextInCourse, courseNumber, isRetiredLesson, RETIRED_LINE, reviewAfter } from "../engine/course.js";
import { buildSourceText, evaluateGoal, challengeRules, sourceLists, sourceCount, streamPool, drillOutcome } from "../engine/challenge-runner.js";
import { showLiveKeyboard, highlightChar, setKeyboardSkin, markMistake, setKeyboardFade, setKeyboardTaught, setKeyboardHidden, beginKeyboardVeil, endKeyboardVeil, setKeyboardBuild, setKeyboardAlive } from "../viz/live-keyboard.js";
import { resolveBuild } from "../keyboards/build.js";
import { showBuild, lookFor } from "../keyboards/shown.js";
import { fingerColorsOf } from "../keyboards/aids.js";
import { wornFor } from "../keyboards/parts.js";
import { blankLetters } from "../viz/key-fade.js";
import { skinLater, aliveOf } from "../keyboards/skin.js";
import { knowDeskPartner } from "../keyboards/desk-partner.js";
import { mountHandGuide, showHandGuide, handGuideNext, handGuideWanted, handGuideShown, lessonKeyboardWanted } from "../viz/hand-guide.js";
import { boxKey, drawnLayout } from "../viz/keyboard-geometry.js";
import { mountLiveTicker, showLiveTicker, recordKeystroke, resetTicker, updateWpm as updateTickerWpm, setTickerUnit } from "../viz/live-ticker.js";
import { siteKeyboard, layoutToTap, usePhones, useSites, onPhones, touchLook, keepLook, firstKeys, putKeys, dropKeys, lightKey } from "../keyboards/touch-choice.js";
import { Analytics } from "../analytics.js";
import { prefsMask, prefsFromMask, storedMask, MARK_BACKSPACE, MARK_WORD_BACKSPACE } from "../share/codec.js";
import { noBestText, noBestReason, ruleWord, extrasCode, lengthWords, setupWords, testKey, quoteBestKey, TEST_MODES, scopeRules, failRulesApply, ruleGroupNoun, wordCount, RULE_LEVELS, levelRules, setupOfRun, ASSISTS } from "../engine/test-rules.js";
import { slowScore } from "../engine/slow-words.js";
import { parsePairs, confusionDrill, seedOf, runPairs, drillHref } from "../engine/confusions.js";
import { makeSet, activeIds, cleanOn, modifierById, decodeMods, mixedLists, encodeMods, modsNote, noteForCode, modWords, changesWords, makesNewWords, withoutLetter, layoutFor, textSourceOf, textWords, orderedSource, ARROW_KEYS, MIRROR_CODES } from "../engine/modifiers.js";
import { isBlocked } from "../engine/wordfilter.js";
import * as Letters from "../engine/letters.js";
import { lessonsToNextLetter, nextLetterLine } from "../engine/next-letter.js";
import { profileMods, knownIds, writeWholeSet } from "../util/mods-pref.js";
import { paintView, startMemory, needsWordMarks, mountModsDialog, paintModsButton, speakWord, stopSpeaking, speechAvailable } from "./practice-mods.js";

/* ── What a run needs only once it has ended ─────────────────────────
   Loaded after the first text is drawn, not before it: a phone used to
   load all 65 of this page's modules before it could show a lesson's
   text (plans/app.md, section 5). Each is the same module, at the same
   address, that any other page imports, so nothing loads twice.

   - the recorder, and the achievements it judges (engine/
     session-recorder.js, engine/achievements.js);
   - the card's run detail (stats/run-detail.js) and its XP line
     (stats/xp-view.js: the recorder works it out, that only draws the
     line, so the card and the stats page cannot word it differently),
     with the skill model and the reference text XP is read against
     (engine/skill.js, engine/skill-ref.js), fetched here so it is in
     hand when the run is recorded;
   - the tag chips and a quote's favourite and rating (marks-ui.js);
   - everything the card's Share button needs: the /r/ query, the
     public `src` id, the accuracy band that names the pre-rendered
     card, and the fragment that carries the text and the keystroke
     replay (share/result-link.js), with the one rule that says whether
     a text is the person's own (isOwnText);
   - the fingerprint of what a run was typed against (engine/
     replay-store.js) and the writer that files its keystrokes
     (share/session-link.js, saveRunReplay, which decides what target is
     worth keeping on this device; the rules live next to the adapter
     that reads them back).

   handleFinish waits for them in the rare case that a run ends first.
   The custom-text store (engine/custom-text.js) loads with them, and at
   once for a text of your own, which needs it to draw anything. */
let recordSession, recheckAchievements, achievementsPassing, achievementsQuietHtml, mountRunDetail, whenWide, drawChart, xpEarnedFigure, xpTallyTip, levelPercent, speedChange, mountRunTags, mountQuoteMarks, mountCardFavorite,
  achievementById, achievementsCount, wireResultShare, setRunCard, setRunAlso, isOwnTextOf, textHash, warmReplays, saveRunReplay, skillMod, skillRef,
  countUp, COUNT_MS, celebrateBest, showAgain, fetchFireworks, offerAccount, percentileLikely, sendEvent, makeEvent, stageJustPassed, slowKeyboardHtml, keyNumbers, leftIn, missionRowsHtml,
  RESULT_ICONS, RESULT_SECTIONS, coachingHtml, actionHtml, detailRowHtml, sectionHtml, missedCountHtml, partsHtml, earnedStackNode, wordsRowHtml, namesHtml, slowestHtml, runCoaching, openDrop,
  updateEarned, coinMark, playCoinLine, talliesHtml, xpStillHtml, rollWhenShown, runLines, runRibbons, quietLines, breakRowHtml;
/* No show can be on before its file has come. */
let stopFireworks = () => {};
let lateLoaded = false;
let lateLoading = null;
function loadLate() {
  if (!lateLoading) {
    lateLoading = Promise.all([import("./practice-end.js"), loadCustomText()]).then(([end]) => {
      skillMod = end.skill;
      skillRef = end.skillRef;
      // Not awaited: the run is long enough, as a rule, for it to land.
      for (const l of skillLangs()) skillRef.loadReference(l);
      ({ recordSession, recheckAchievements, mountRunDetail, whenWide, drawChart, xpEarnedFigure, xpTallyTip, levelPercent, speedChange, mountRunTags, mountQuoteMarks, mountCardFavorite,
        wireResultShare, setRunCard, setRunAlso, isOwnTextOf, textHash, warmReplays, saveRunReplay,
        countUp, COUNT_MS, celebrateBest, stopFireworks, showAgain, fetchFireworks, offerAccount, percentileLikely, sendEvent, makeEvent, stageJustPassed, slowKeyboardHtml, keyNumbers, leftIn, missionRowsHtml,
        RESULT_ICONS, RESULT_SECTIONS, coachingHtml, actionHtml, detailRowHtml, sectionHtml, missedCountHtml, partsHtml, earnedStackNode, wordsRowHtml, namesHtml, slowestHtml, runCoaching, openDrop,
        updateEarned, coinMark, playCoinLine, talliesHtml, xpStillHtml, rollWhenShown, runLines, runRibbons, quietLines, breakRowHtml } = end);
      const ach = end.achievements;
      achievementById = ach.byId;
      achievementsPassing = ach.passing;
      achievementsQuietHtml = ach.quietHtml;
      achievementsCount = (p) => ach.earnedCount(ach.ACHIEVEMENTS, p);
      end.wireBreakScreen(resultsEl);
      lateLoaded = true;
    });
    lateLoading.catch(() => { lateLoading = null; });
  }
  return lateLoading;
}
/* Before anybody asks for it, the same part in pieces, so that no one of them
   holds a slow phone up while somebody types. */
async function loadLateQuietly() {
  for (const piece of [() => import("../engine/session-recorder.js"), () => import("../share/result-link.js"), () => import("../engine/coach/run.js"), () => import("../lb/percentile.js"), () => import("../share/session-link.js")]) {
    if (lateLoading) return;
    await piece();
    await new Promise((done) => setTimeout(done, 0));
  }
  await loadLate();
}
/* The languages of the reference texts this run's XP may be read
   against (engine/skill.js): the language its track is read in now (the
   one typed most on it; for a new track in another alphabet, that
   alphabet's), and the run's word list's, which may become it. */
function skillLangs() {
  const out = new Set();
  const listLang = state.mode === "time" || state.mode === "words" || state.mode === "zen" || state.mode === "adaptive" ? skillMod.listLanguage(state.language)
    : state.mode === "letters" ? skillMod.listLanguage(lettersListId()) : null;
  if (listLang) out.add(listLang);
  const script = skillMod.textScript(runPresses);
  const p = getActive();
  const t = p && p.skill && p.skill.tracks && p.skill.tracks[skillMod.trackId(state.layout, isMobileLike() ? "touch" : "keyboard", script)];
  out.add((t && t.lang) || (Object.hasOwn(skillMod.SCRIPTS, script) ? skillMod.SCRIPTS[script].lang : "en"));
  return [...out];
}

/* The custom-text store: your texts' segments and chapters, the word
   tests built from them, and the bookmarks. */
let customText = null;
let customTextLoading = null;
function loadCustomText() {
  if (!customTextLoading) {
    customTextLoading = import("../engine/custom-text.js").then((m) => (customText = m));
    customTextLoading.catch(() => { customTextLoading = null; });
  }
  return customTextLoading;
}

/* A Wikipedia article typed as a book (?book=wiki:<lang>:<pageId>; the
   owner's answers of 7 November 2026). Its modules load only for one, so
   no other run pays for them. */
let wikiLoading = null;
function loadWiki() {
  if (!wikiLoading) {
    wikiLoading = Promise.all([import("../wikipedia/client.js"), import("../wikipedia/credit.js"), import("../wikipedia/store.js"), import("../wikipedia/clean.js")])
      .then(([client, credit, store, clean]) => ({ client, credit, store, clean }));
    wikiLoading.catch(() => { wikiLoading = null; });
  }
  return wikiLoading;
}
const isWiki = () => isWikiBookSlug(state.bookSlug);
/* The article in the reader, at the chapter being typed. */
const wikiReadUrl = (slug) => `/read/?wiki=${encodeURIComponent(String(slug || state.bookSlug).slice(5))}&ch=${state.bookCh || 0}`;
/* The page of the article (or text of your own) where typing stopped
   (engine/resume-spot.js, bookPlace: a page left part way, or the
   paragraph after the last one typed), and the character on it; the
   start for a text not typed yet, or typed to its end. The address then
   names that page, so a reload, a new tab or Back comes to it again. */
function continueBook(book) {
  let ch = 0, page = 0, at = 0, paraId = null;
  const place = bookPlace(getActive(), state.bookSlug, bookSig(book));
  const c = place && book.chapters[place.ch];
  if (c && Array.isArray(c.paragraphs)) {
    const got = placeInChapter(place, chapterParas(c.paragraphs.map((p) => p.text), state.bookSlug));
    if (got && !(got.next && !book.chapters[got.ch])) {
      ({ ch, page, at } = got);
      /* A text of your own typed a chapter or a part at a time: the same
         place (a paragraph and a character in it), told in that unit. */
      const own = isCustomBook(state.bookSlug) && state._pace !== "page" ? book.chapters[got.ch] : null;
      if (own && Array.isArray(own.paragraphs)) {
        if (state._pace === "part") {
          const para = own.paragraphs[got.para];
          if (para) { paraId = para.id; page = null; at = got.char; }
        } else {
          let start = 0;
          for (let i = 0; i < got.para; i++) start += String(own.paragraphs[i].text).length + 1;
          page = 0;
          at = start + got.char;
        }
      }
    }
  }
  state.bookCh = ch;
  state.bookPage = paraId == null ? page : null;
  state.bookParaId = paraId;
  params.set("ch", String(ch));
  if (paraId == null) { params.set("page", String(page)); params.delete("p"); } else { params.set("p", paraId); params.delete("page"); }
  try {
    const u = new URL(location.href);
    u.searchParams.set("ch", String(ch));
    if (paraId == null) { u.searchParams.set("page", String(page)); u.searchParams.delete("p"); } else { u.searchParams.set("p", paraId); u.searchParams.delete("page"); }
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  } catch {}
  if (at > 0) startAt = { key: spotKey(paraId == null ? { book: state.bookSlug, ch, page } : { book: state.bookSlug, ch, para: paraId }), at, back: true };
}
/* How far through the article typing is: "Page 3 of 12, part 2 of 4 ·
   41% typed". A Wikipedia article's pages are its sections; a long
   section is typed in parts. */
function wikiParts() {
  const c = state._book && state._book.chapters[state.bookCh || 0];
  return c ? chapterPageStarts(c).length : 1;
}
function wikiWhere() {
  const book = state._book;
  if (!book) return "";
  const parts = wikiParts();
  return `Page ${(state.bookCh || 0) + 1} of ${book.chapters.length}${parts > 1 ? `, part ${(state.bookPage || 0) + 1} of ${parts}` : ""}`;
}
function wikiTypedPct() {
  const book = state._book;
  if (!book) return 0;
  return typedShare(getActive(), state.bookSlug, book.chapters.map((c) => chapterSize(c)), bookSig(book)).pct;
}

/* A song typed as a book (?book=song:<id>; the owner's decisions of 8
   November 2026, notes/songs.md): its words from the songs' files, its
   way back to the song in the reader. */
let songLoading = null;
function loadSongs() {
  if (!songLoading) {
    songLoading = import("../songs/data.js");
    songLoading.catch(() => { songLoading = null; });
  }
  return songLoading;
}
const isSong = () => isSongBookSlug(state.bookSlug);
const songReadUrl = (slug) => `/read/?song=${encodeURIComponent(String(slug || state.bookSlug).slice(5))}${state.bookCh ? `&ch=${state.bookCh}` : ""}`;

/* An article of the 1911 encyclopedia typed as a book (?book=eb:<id>;
   release 264, eb1911/data.js), as a song is: its sections the
   chapters, its way back to it in the reader, its runs their own mode
   ("encyclopedia"). Its opening paragraph alone is ?book=eb:<id>&ch=0&p=p0,
   and Encyclopedia on the mode bar (?mode=encyclopedia) types the
   opening paragraph of an article drawn at random. */
let ebLoading = null;
function loadEb() {
  if (!ebLoading) {
    ebLoading = import("../eb1911/data.js");
    ebLoading.catch(() => { ebLoading = null; });
  }
  return ebLoading;
}
const isEb = () => isEbBookSlug(state.bookSlug);
const ebReadUrl = (slug) => `/read/?eb=${encodeURIComponent(String(slug || state.bookSlug).slice(3))}${state.bookCh ? `&ch=${state.bookCh}` : ""}`;

/* A self-talk line or a fact typed as a book (?book=selftalk:<id>,
   ?book=fact:<id>; shorts/data.js), as a song is: its words from its
   kind's files, its way back to it in the reader. */
let shortsLoading = null;
function loadShorts() {
  if (!shortsLoading) {
    shortsLoading = import("../shorts/data.js");
    shortsLoading.catch(() => { shortsLoading = null; });
  }
  return shortsLoading;
}
const shortKind = () => shortKindOf(state.bookSlug);
const SHORT_NOUN = { selftalk: "line", fact: "fact" };
const SHORT_LIST = { selftalk: ["self-talk", "/self-talk/"], fact: ["facts", "/facts/"] };
const shortReadUrl = (slug) => {
  const s = String(slug || state.bookSlug);
  const k = shortKindOf(s);
  return k ? `/read/?${k}=${encodeURIComponent(s.slice(k.length + 1))}` : "/library/";
};

/* A rhyme or a tongue twister typed as a book (?book=rhyme:<id>,
   ?book=twister:<id>; notes/rhymes.md), as a song is: its words from its
   kind's files, its way back to it in the reader, its runs their own
   mode. A riddle's answer shows on the results card once it is typed. */
const RHYME_NAMES = {
  rhyme: { noun: "rhyme", nouns: "rhymes", Noun: "Rhyme", list: "/rhymes/" },
  twister: { noun: "tongue twister", nouns: "tongue twisters", Noun: "Tongue twister", list: "/tongue-twisters/" },
};
let rhymeLoading = null;
function loadRhymes() {
  if (!rhymeLoading) {
    rhymeLoading = import("../rhymes/data.js");
    rhymeLoading.catch(() => { rhymeLoading = null; });
  }
  return rhymeLoading;
}
const rhymeKind = () => rhymeKindOf(state.bookSlug);
const isRhyme = () => !!rhymeKind();
const rhymeNames = () => RHYME_NAMES[rhymeKind()] || RHYME_NAMES.rhyme;
const rhymeReadUrl = (slug) => {
  const s = String(slug || state.bookSlug);
  const k = rhymeKindOf(s) || "rhyme";
  return `/read/?${k}=${encodeURIComponent(s.slice(k.length + 1))}${state.bookCh ? `&ch=${state.bookCh}` : ""}`;
};

/* The ids and settings session-recorder files beside the numbers.
   Everything here is read from `state`, the same object the results
   card's own Share button is built from, so the link a row on /stats/
   offers is the link the card offered.

   `state.lessonId` and not lessonKeyOf(): a text of your own pinned as
   a lesson is recorded against "custom:<id>", which is a private
   handle and not a lesson anybody can open. The card does not call it
   a lesson either. */
function linkRecordFor(result, challengeOutcome) {
  const cm = state._customMeta || {};
  return {
    mode: state.mode,
    language: state.language,
    layout: state.layout,
    words: state.mode === "words" ? state.words : null,
    duration: state.mode === "time" ? state.duration : null,
    bookSlug: state.bookSlug || null,
    bookCh: state.bookSlug ? state.bookCh : null,
    bookPage: state.bookSlug ? state.bookPage : null,
    bookParaId: state.bookSlug ? state.bookParaId : null,
    lessonId: state.lessonId,
    drillId: state.drillId || null,
    customId: state.customId || null,
    /* How a text of your own was typed when it was not read as a book: a
       word test, a passage or Hard words. */
    via: state.mode === "custom" && state.customId ? (ownWay() || (params.get("cm") === "1" ? "words" : null)) : null,
    /* Typed once from a file: the run keeps its numbers and no word of the text. */
    once: onceRun(),
    // The recorder's privacy decision, made by the same rule sharing
    // and analytics use. Not stored with the run.
    own: isOwnText(),
    kind: cm.kind || null,
    sourceId: cm.sourceId || null,
    /* A dialogue passage's book or story, so the run counts toward it
       (engine/work-stats.js). */
    workSlug: cm.kind === "dialogue" ? cm.slug || null : null,
    workCh: cm.kind === "dialogue" && Number.isInteger(cm.ch) ? cm.ch : null,
    challengeId: (activeChallenge && activeChallenge.id) || null,
    challengeOk: challengeOutcome ? !!challengeOutcome.passed : null,
    prefs: prefsMask(runPrefs),
    textHash: textHash ? textHash(result.target) : null,
  };
}

/* Inlined bucket helpers. These also live in analytics.js as named
   exports, but importing them from there would tie practice-boot
   to a specific version of analytics.js -- and browsers heavily
   cache /assets/js/analytics.js (1-year immutable, set on a prior
   deploy). The stale cached analytics.js doesn't export these,
   which kills the whole import chain and leaves the page stuck on
   "Loading...". Defining them locally severs that dependency. */
function _wpmBucket(wpm) {
  const v = Math.max(0, Math.round(wpm || 0));
  if (v < 10) return "0-10";
  if (v < 20) return "10-20";
  if (v < 30) return "20-30";
  if (v < 40) return "30-40";
  if (v < 50) return "40-50";
  if (v < 60) return "50-60";
  if (v < 70) return "60-70";
  if (v < 80) return "70-80";
  if (v < 90) return "80-90";
  if (v < 100) return "90-100";
  if (v < 120) return "100-120";
  if (v < 140) return "120-140";
  if (v < 150) return "140-150";
  return "150+";
}
function _accBucket(acc) {
  const v = Math.max(0, Math.round(acc || 0));
  if (v < 80) return "<80";
  if (v < 85) return "80-85";
  if (v < 90) return "85-90";
  if (v < 92) return "90-92";
  if (v < 94) return "92-94";
  if (v < 95) return "94-95";
  if (v < 96) return "95-96";
  if (v < 97) return "96-97";
  if (v < 98) return "97-98";
  if (v < 99) return "98-99";
  return "99-100";
}
function _practiceVolumeBucket(sessions) {
  const v = Math.max(0, Math.round(sessions || 0));
  if (v < 6) return "1-5";
  if (v < 11) return "5-10";
  if (v < 26) return "10-25";
  if (v < 51) return "25-50";
  if (v < 101) return "50-100";
  if (v < 201) return "100-200";
  if (v < 501) return "200-500";
  if (v < 1001) return "500-1000";
  return "1000+";
}
import { $, htmlEscape, toast } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { bestChipHtml } from "../util/best-chip.js";
import { lookTokens, firstPaintLook, readableAccent, highlightOf } from "../util/text-look.js";
import { cursorLook, applyCursorLook, watchCursorInks, needsInks, rendererCursor, firstPaintCursor, CARET_SPEED } from "../util/cursor-look.js";
import { wordEffectOf, wordEffectOnOf } from "../engine/word-effects.js";
import { goalToday, mountGoalLine, typedTodayText } from "../engine/daily-goal.js";
import { reviewStore } from "../dictionary-review.js";
/* A challenge's or a drill's verdict on the results card: a badge with
   its mark in a filled circle, the verdict in bold, and under it the
   challenge's name or what was missed (owner, December 12, 2026: "a
   prettier/fancier more bold challenge cleared"). */
function verdictHtml(pass, word, line) {
  return `<p class="results__challenge ${pass ? "results__challenge--pass" : "results__challenge--fail"}"><span class="results__challenge-mark" aria-hidden="true">${pass ? RESULT_ICONS.check : RESULT_ICONS.x}</span><span class="results__challenge-text"><strong class="results__challenge-word">${htmlEscape(word)}</strong>${line ? `<span class="results__challenge-name">${htmlEscape(line)}</span>` : ""}</span></p>`;
}
import { doneIds as missionsDone, freshIds, missionSnap, moves as missionMoves, nearestTask, faceNotes } from "../engine/missions.js";
import { dropFor, withDrop, ledgerOf, coinsEarned, depotOf, bankStamp, REWARDS, PRICES, FIRST_RUN } from "../engine/depot.js";
/* Read only once an account's purse has been seen in this browser, so
   nobody else loads it. */
let purseKept = null;
try { if (localStorage.getItem("tt:trade-purse")) import("../social/purse-kept.js").then((m) => { purseKept = m; }).catch(() => {}); } catch { /* storage off */ }
import { mountPracticeBg } from "../bg-sound-ui.js";
import { writePreference, writeSetting } from "../util/pref-write.js";
import { showDepotCursor } from "../util/depot-cursor.js";
import { speedUnit, speedValue, speedText, ruleText, inUnit, fillUnitLabels, toUnit, UNIT_NAMES, speedBelow, runWpm, unitValueText } from "../util/speed-unit.js";
import { tipButton } from "../util/tip-button.js";
import { middleOf, shownGap, gainOver, againstUsual } from "../util/results-verdict.js";
import { readSession } from "../auth/session.js";
import { liveLook, applyLiveLook, showDecimals, shownNumber, shownAccuracy, wholeAccuracy, graphsFromZero, belowPair, shownConsistency, consistencyHtml, CONSISTENCY_NONE } from "../util/number-look.js";
import { inChildRoom } from "../room.js";
import { hiddenParts, hiddenSections, cardLayout, arrangeCard, chartInput } from "../util/results-layout.js";
import { keepRunChoices, choicesOf, keepChoices } from "../util/chart-choices.js";
import { isOwnList, getWordList, listWordLists, ownDraw } from "../engine/own-lists.js";
/* Teasing remarks wait for release 16 (src/_data/held.js). */
import { TEASING_RELEASED } from "../engine/teasing.js";
/* The Supply Depot's cursor and personal best effect (release 195): read
   straight from the outfit you chose (preferences.outfit), so the page
   loads the Depot's catalog never, and an item's own drawing only while it
   is worn (lib/og/outfit-lazy.js, lib/og/item-views.js). */
const wornOf = (prefs, kind) => ((prefs && Array.isArray(prefs.outfit) ? prefs.outfit : []).find((id) => typeof id === "string" && id.startsWith(`${kind}-`)) || "");
/* The cursor's image takes the theme's light or dark colors, so it is
   drawn again when the theme changes (watchCursorInks sees that). */
let depotCursorWatch = null;
function paintDepotCursor(stage, prefs) {
  if (!stage) return;
  const id = wornOf(prefs, "cursor");
  if (!id) {
    showDepotCursor(stage, "");
    if (depotCursorWatch) { depotCursorWatch(); depotCursorWatch = null; }
    return;
  }
  if (!depotCursorWatch) depotCursorWatch = watchCursorInks(stage, () => { paintDepotCursor(stage, (getActive() || {}).preferences); return cursorLook((getActive() || {}).preferences || {}, settings); });
  showDepotCursor(stage, id);
}
/* A new personal best plays the effect you wear once over the card, then
   holds its still frame; a card drawn again for the same run, or a device
   that asks for less motion, shows only the still frame. */
function paintBestEffect(r) {
  const id = wornOf((getActive() || {}).preferences, "effect");
  if (!id || !resultsEl) return;
  Promise.all([import("../og/outfit-lazy.js"), import("../og/item-views.js")]).then(async ([lazy, views]) => {
    await lazy.loadDepotItems([id]);
    const art = lazy.depotItemArt(id);
    const head = resultsEl.querySelector(".results__head");
    const card = resultsEl._card;
    if (!art || art.kind !== "effect" || !head || !card || card.fx || head.querySelector(".results__fx")) return;
    const play = !r._fxPlayed && !(reducedMotion());
    r._fxPlayed = true;
    const el = document.createElement("span");
    el.className = "results__fx";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = views.effectSvg(art, { width: 240, seed: "fx", play, withCss: true });
    /* Kept on the card's data, so a card laid out again (util/results-
       layout.js) puts this same node back and resumes it. */
    el._fxAt = document.timeline.currentTime;
    card.fx = el;
    head.appendChild(el);
  }).catch(() => {});
}
/* Break reminders (release 40): the count, and the card's row and
   stretch screen. */
import { countRun } from "../engine/breaks.js";
import { holdRun, dropHeld, leaveHeld, newRunId } from "../engine/held-runs.js";
/* Pinned (release 43): Pin in Options (More until release 80), the row at the top of Options and
   of the phone's sheet, and Recent (pins-ui.js, pins.js). */
import { mountPracticePins } from "../pins-ui.js";
import { noteStarted } from "../pins.js";
import { leadFor, freshHref } from "../util/back-trail.js";
import { textUrl } from "./texts-shared.js";
/* Shared test links (release 45): Share this test on the card, and the
   line above the text when a test link is opened (pages/test-link.js,
   engine/shared-test.js). */
import { testLinkOffer, shareThisTest, mountTestLink, testLinkRunEnded, syncTestLink } from "./test-link.js";
/* Suggest to a friend on the results card (release 57; in the test's
   More until release 80): the test as an
   item a friend's inbox can hold (social/suggest-item.js). */
import { cleanItem as cleanSuggestItem } from "../social/suggest-item.js";
import { dataUrl } from "../engine/data-url.js";

/* Each results card by its run, for the site's book's line (release 64,
   paintSiteBook). */
const cardOfRun = new WeakMap();

/* A speed or a share as the card shows it: the record keeps one decimal
   (session-recorder.js), so the card rounds that, not the raw measure.
   Otherwise 189.47 shows as 189 here and 190 on the stats page. */
const shownWhole = (n) => Math.round(Math.round((Number(n) || 0) * 10) / 10);
/* The person's speed unit (util/speed-unit.js), read again as each run
   starts, so a change in Settings applies to the next
   run. Speeds are kept in wpm; `sp` and `spv` show one in the unit,
   rounded once from the value given, to two places or whole (Show
   decimals; release 257). `ruleSp` writes a speed a rule sets, a target
   or a pass mark, with no zeros after the point ("40 wpm"). */
let unitNow = speedUnit();
const sp = (wpm) => speedText(wpm, unitNow);
const spv = (wpm) => speedValue(wpm, unitNow);
const ruleSp = (wpm) => ruleText(wpm, unitNow);
/* A non-speed share on the card (problems a minute), whole or to the
   one decimal the record keeps (Show decimals, util/number-look.js). */
const cardNumber = (n) => shownNumber(n, showDecimals(prefs));
/* A finished run's exact speed and raw speed, unrounded (roundRun keeps
   them beside the two decimals the record keeps): every speed the card and
   its lines show is rounded once from these (release 257), so 39.47
   wpm reads 39.47, and history, worked out from the run's characters
   and time, agrees. */
const exactWpm = (r) => (r && Number.isFinite(r._wpmExact) ? r._wpmExact : Number(r && r.wpm) || 0);
const exactRaw = (r) => (r && Number.isFinite(r._rawExact) ? r._rawExact : Number(r && r.raw) || 0);
const cardSpeed = (wpm, exact) => spv(Number.isFinite(exact) ? exact : wpm);

/* The text of each year, { "2026": { id, ... } } (/data/year-texts.json,
   engine/periodic.js), fetched once when a quote test starts, so the
   run's end can tell whether it typed this year's text. */
let _yearTexts = null, _yearTextsAsked = false;
function loadYearTexts() {
  if (_yearTextsAsked) return;
  _yearTextsAsked = true;
  fetch("/data/year-texts.json").then((r) => (r.ok ? r.json() : null)).then((j) => { _yearTexts = j && typeof j === "object" ? j : {}; }).catch(() => { _yearTexts = {}; });
}
let _challengesCache = null;
async function loadChallenges() {
  if (_challengesCache) return _challengesCache;
  const res = await fetch("/data/challenges.json", { cache: "default" });
  if (!res.ok) throw new Error(`Could not load the challenge list (HTTP ${res.status}).`);
  /* The challenges, without the old ids' entries ({ id, alias }), which
     resolveChallengeId answers from engine/catalog.js. */
  _challengesCache = (await res.json()).filter((c) => c && !c.alias);
  return _challengesCache;
}

/* A library book, a part at a time (scripts/lib/book-parts.mjs): its
   outline (title, author, and each chapter's title, paragraph count and
   part) and the part that holds the open chapter, a few tens of
   kilobytes where the whole book is up to 3.8 MB. The same shape as the
   whole file, {title, author, chapters: [{title, paragraphs}]}, except
   that a chapter not fetched yet has `n` and `part` and no paragraphs;
   loadBookPart fills one in. The site no longer ships a book as one
   whole file (notes/standard-ebooks.md, phase 2), so there is nothing
   to fall back to: a book whose outline will not load is not found. */
async function fetchJson(url) {
  const res = await fetch(url, { cache: "default" });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}
async function loadLibraryBook(slug, ch) {
  const base = `/data/books/${encodeURIComponent(slug)}/`;
  try {
    const index = await fetchJson(dataUrl(base + "index.json"));
    const book = {
      slug, title: index.title, alone: index.alone || null, author: index.author || null, year: index.year || null, home: index.home || null, kind: index.kind || null, _base: base,
      chapters: index.chapters.map((c) => ({ title: c.title, n: c.n, part: c.part, pages: c.pages })),
      /* A book in one part carries it in its outline (book-parts.mjs). */
      _text: index.text && Array.isArray(index.text.chapters) ? index.text : null,
    };
    const at = ch != null && book.chapters[ch] ? ch : 0;
    if (book.chapters[at] && !(await loadBookPart(book, at))) throw new Error("part");
    return book;
  } catch {
    return null;
  }
}
async function loadBookPart(book, ch) {
  const c = book && book.chapters[ch];
  if (!c) return false;
  if (Array.isArray(c.paragraphs)) return true;
  if (!book._base || c.part == null) return false;
  try {
    const part = c.part === 0 && book._text ? book._text : await fetchJson(dataUrl(`${book._base}${c.part}.json`));
    part.chapters.forEach((paras, i) => {
      const into = book.chapters[part.first + i];
      if (into && !Array.isArray(into.paragraphs)) {
        into.paragraphs = paras.map((p, k) => (typeof p === "string" ? { id: `p${k}`, text: p } : p));
      }
    });
    return Array.isArray(c.paragraphs);
  } catch { return false; }
}
/* How many paragraphs a chapter has, fetched or not. */
const chapterSize = (c) => (c ? (Array.isArray(c.paragraphs) ? c.paragraphs.length : (c.n || 0)) : 0);
/* Where a chapter's pages start. A library book's pages are cut by length
   (engine/book-structure.js pageStarts): the outline carries them, or they
   are worked out from the text. A text of your own read by chapter keeps
   six paragraphs to a page. */
function chapterPageStarts(c) {
  if (!c) return [0];
  if (isCustomBook(state.bookSlug)) {
    /* A text typed a chapter at a time: the chapter is one page (release
       488, "How much at a time"). */
    if (state._pace === "chapter") return [0];
    const s = [];
    for (let i = 0; i < Math.max(chapterSize(c), 1); i += PARAS_PER_PAGE) s.push(i);
    return s;
  }
  /* "Type the introduction" (&intro=1): an article's first chapter in one
     run, the quick choice beside typing the whole article. */
  if (isWiki() && state._wikiIntro && state._book && c === state._book.chapters[0]) return [0];
  if (Array.isArray(c.pages) && c.pages.length) return c.pages;
  if (Array.isArray(c.paragraphs)) return pageStarts(c.paragraphs.map((p) => p.text));
  return [0];
}
/* The book's structure fingerprint (engine/book-structure.js), from
   titles and paragraph counts, which the outline has for every chapter. */
const bookSig = (book) => bookStructureSig(book.chapters.map((c) => ({ title: c.title, paragraphs: { length: chapterSize(c) } })));
/* The page a library text lives on: /library/<slug>/ for a book, and
   the page its outline names for a short story (/stories/<slug>/). */
const bookHome = (slug) => (isWikiBookSlug(slug) ? wikiReadUrl(slug) : isSongBookSlug(slug) ? songReadUrl(slug) : isEbBookSlug(slug) ? ebReadUrl(slug) : rhymeKindOf(slug) ? rhymeReadUrl(slug) : isShortBookSlug(slug) ? shortReadUrl(slug) : (state._book && typeof state._book.home === "string" && state._book.home) || `/library/${encodeURIComponent(slug)}/`);
/* A short story is typed as a book (src/_data/stories.js); what the
   page calls it is the one difference. */
const isStory = () => !!(state._book && state._book.kind === "story");
/* A speech likewise (src/_data/speeches.js), and its runs are their own
   mode in history and on the stats page, as Wikipedia's are. */
const isSpeech = () => !!(state._book && state._book.kind === "speech");
/* A play likewise (src/_data/plays.js, notes/plays.md): a scene or a
   short play, typed as a story is, its runs a book's. */
const isPlay = () => !!(state._book && state._book.kind === "play");
/* What a text typed as a book is called on this page. */
const bookNoun = () => (isStory() ? "story" : isSpeech() ? "speech" : isPlay() ? "play" : isSong() ? "song" : isEb() ? "article" : isRhyme() ? rhymeNames().noun : shortKind() ? SHORT_NOUN[shortKind()] : "book");

const stage = $("#tt-stage");
const inputEl = $("#tt-input");
const textEl = $("#tt-text");
const liveEl = $("#tt-live");
const hintEl = $("#tt-hint");
const timerFill = document.getElementById("tt-progress-fill") || $("#tt-timer-fill");
const resultsEl = $("#tt-results");
/* The results card takes the text's place (test-bar.css): the stage
   carries data-results while the card shows. The rule used to ask
   .practice-page:has(> #tt-results:not([hidden])) itself, and Chrome
   checked it again on every key over every letter of the text: a myth
   of 33,000 characters spent 40 ms a key on style alone (release 392). */
if (resultsEl && stage) {
  const mirror = () => stage.toggleAttribute("data-results", !resultsEl.hidden);
  mirror();
  new MutationObserver(mirror).observe(resultsEl, { attributes: true, attributeFilter: ["hidden"] });
}
/* A pull that lands while a card is shown brings the other devices'
   typing today (release 248): the line under the time says so at once,
   rather than at the next run. Only a card that has the line (a run
   saved) is touched. */
window.addEventListener("gt:synced", () => {
  const line = resultsEl && resultsEl.querySelector("#results-today");
  const text = line ? typedTodayText() : "";
  if (text) line.textContent = todayWords(text);
});
/* Under its own title, Today, the line needs no "today" of its own. */
const todayWords = (text) => String(text).replace(/ today$/, "");

// Guard: if any required element is missing, the practice surface
// isn't on this page. Bail out cleanly instead of crashing.
if (!stage || !inputEl || !textEl || !hintEl || !resultsEl) {
  console.warn("[practice-boot] required elements missing; bailing.");
  // Stop module evaluation. Re-export nothing so callers get a no-op.
  // eslint-disable-next-line no-throw-literal
  throw new Error("__practice_boot_no_surface__");
}

const params = new URLSearchParams(location.search);
/* The Coach's plan, for a run begun from it alone. */
const coachPlan = params.get("coach") ? await import("../engine/coach/plan.js").catch(() => null) : null;
/* A pick of the day's set (plans/todays-picks.md, T3): the Today page
   names the pick in the address, pick=<day>.<slot> (today/marks.js).
   The day's set is read once, here, so the end of the run can mark the
   pick and the results card can offer the next one without waiting.
   The run is taken for the pick only where this address is the one the
   set gives that slot; any other address with the word in it marks
   nothing. Loaded only for such an address, so a plain run pays
   nothing for it. */
let todayPick = null;
if (params.get("pick")) {
  Promise.all([import("../today/marks.js"), import("../today/set.js")]).then(async ([marks, set]) => {
    const at = marks.parsePick(params.get("pick"));
    if (!at) return;
    const res = await fetch(set.monthFileOf(at.day), { headers: { accept: "application/json" } });
    if (!res.ok) return;
    const day = (await res.json())[set.dayOfMonth(at.day) - 1];
    const picks = day && Array.isArray(day.p) ? day.p.filter(Boolean) : null;
    if (!picks) return;
    const hrefOf = (slot) => (slot === "daily" ? set.KINDS.daily.list : (picks.find((x) => x.s === slot) || {}).href);
    const here = new URLSearchParams(location.search);
    here.delete("pick");
    const want = new URL(hrefOf(at.slot) || "/", location.origin);
    const same = want.pathname === location.pathname && [...want.searchParams].every(([k, v]) => here.get(k) === v);
    if (!same) return;
    todayPick = { day: at.day, slot: at.slot, picks, marks, set, hrefOf };
  }).catch(() => {});
}
carryMixedLanguages();
const profile = getActive();
const settings = profile.settings;

const prefs = profile.preferences || {};
// Apply body classes for prefs that hide chrome -- CSS does the work.
// Hide UI implies hiding the toolbar (it's the broader option).
document.body.classList.toggle("is-hide-toolbar", !!(prefs.hideToolbar || prefs.hideUI));
document.body.classList.toggle("is-hide-ui", !!prefs.hideUI);
/* M7a look preferences that CSS applies by attribute. Set once at
   boot, before the first paint of the surface, so turning a readout
   on or off never moves anything mid-run. The live-stats markup
   (partials/practice/live-stats.njk) carries one metric per readout
   and live-stats.css hides by these attributes. Run again when Quick
   settings, in More, changes one of them before a run (quickChanged,
   below), which is the person's own doing and never mid-run. */
let colorfulWatch = null;   // paintColorful's one observer of the theme
function applyLookPrefs() {
  const body = document.body;
  /* While typing, only the timer or the words left (plans/app.md,
     decision 15); speed and accuracy too when turned on in Settings. */
  const live = document.getElementById("tt-live");
  if (live) {
    live.setAttribute("data-show-wpm", liveSpeedOn(profile) ? "true" : "false");
    live.setAttribute("data-show-acc", prefs.showLiveAccuracy === true ? "true" : "false");
    live.setAttribute("data-show-burst", prefs.showLiveBurst === true ? "true" : "false");
    /* Readout style (plans/options.md, section 1): text, bar or corner. */
    live.setAttribute("data-style", liveStyleOf(prefs));
  }
  body.setAttribute("data-timer-style", prefs.timerStyle || "both");
  /* The line of keys under the text (Settings > Around the text). */
  body.classList.toggle("is-hide-keytips", prefs.showKeyTips === false);
  /* The timer and live numbers' color and strength (util/number-look.js),
     as the inline script in live-stats.njk put them before the first
     paint. */
  applyLiveLook(body, liveLook(prefs));
  /* Caret glide: settings.smoothCaret is the switch the Settings page
     has shown for a long time without anything reading it; the speed
     is a separate preference so the switch keeps meaning on/off. */
  const smooth = settings.smoothCaret !== false ? (prefs.caretSmoothSpeed || CARET_SPEED) : "off";
  if (smooth === "off") document.documentElement.removeAttribute("data-caret-smooth");
  else document.documentElement.setAttribute("data-caret-smooth", smooth);
  /* How the text looks (plans/options.md, section 1, group 3): tokens
     on the stage that typing-surface.css reads. The inline script in
     typing-shell.njk has put the same ones there before the first
     paint (writeFirstTest keeps it told), so this changes nothing on
     screen unless Settings changed since. */
  const look = lookTokens(prefs);
  if (look) stage.setAttribute("data-look", look);
  else stage.removeAttribute("data-look");
  if (prefs.colorfulWords === true) paintColorful();
  /* The cursor's look (util/cursor-look.js): the same tokens and colors
     the inline script put on the stage before the first paint, worked
     out again whenever the theme or a picture changes the colors. */
  const cursor = cursorLook(prefs, settings);
  applyCursorLook(stage, cursor);
  paintDepotCursor(stage, prefs);
  if (!cursorWatch && needsInks(cursor)) cursorWatch = watchCursorInks(stage, () => cursorLook(prefs, settings));
  /* Finished words (engine/word-effects.js): its name on the stage, for
     CSS. The test's own renderer is told by quickChanged. */
  const fx = wordEffectOf(prefs.wordEffect);
  if (fx === "keep") stage.removeAttribute("data-word-fx");
  else stage.setAttribute("data-word-fx", fx);
}
let cursorWatch = null;
applyLookPrefs();
/* Colorful words: the accent, or as near to it as reads at 4.5:1 on
   the page and on the current word's band (util/text-look.js), worked
   out from the theme in use, and again whenever the theme changes (the
   header's light and dark button, or a theme built in Settings). */
function paintColorful() {
  const read = () => {
    const cs = getComputedStyle(document.documentElement);
    const v = (k) => cs.getPropertyValue(k).trim();
    const c = readableAccent(v("--accent"), v("--fg-0"), [v("--bg-0"), v("--bg-2")]);
    if (c) stage.style.setProperty("--tt-colorful", c);
    else stage.style.removeProperty("--tt-colorful");
  };
  read();
  if (colorfulWatch) return;
  colorfulWatch = new MutationObserver(read);
  colorfulWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "class"] });
}
/* Settings > How the text looks > Show all lines in word tests. */
const allLinesOn = () => ((getActive() || profile).preferences || {}).showAllLines === true;
function liveStyleOf(p) {
  const v = p && p.liveStyle;
  return v === "bar" || v === "corner" ? v : "text";
}
/* Caps Lock warning (Settings > Practice, on unless turned off; plans/
   options.md, section 1). Every key pressed on the page says whether
   Caps Lock is on (KeyboardEvent.getModifierState), so the line above
   the text follows it from the first key, before a run or during one;
   the results card hides it (test-bar.css). Capture phase, so no other
   handler can swallow the key first. The switch is read at boot and
   again at the start of each run, never per key: reading the profile
   parses all of it. */
let capsWarn = prefs.capsLockWarning !== false;
const capsEl = document.getElementById("tt-caps");
let capsShown = false;
function showCaps(on) {
  on = !!(on && capsWarn);
  if (!capsEl || on === capsShown) return;
  capsShown = on;
  capsEl.innerHTML = on ? `${icon("arrow-big-up-dash")}<span>Caps Lock is on</span>` : "";
}
if (capsEl) {
  const fromKey = (e) => { if (e && typeof e.getModifierState === "function") showCaps(e.getModifierState("CapsLock")); };
  document.addEventListener("keydown", fromKey, true);
  document.addEventListener("keyup", fromKey, true);
}
/* Your keyboard (release K4; engine/sounds.js): the keys that make no
   letter, Shift and Backspace, sound as keys too, and every key makes its
   quieter sound as it comes up, while a run is going. Each handler asks
   one question and leaves at once when the sound is another, so a
   keypress costs nothing more; the sound itself is scheduled on the audio
   clock. */
const typingRun = () => !!(engine && engine.running && engine.host && engine.host.dataset.state === "running");
const RELEASED = new Set(["Enter", "Backspace", "Shift", " "]);
document.addEventListener("keydown", (e) => {
  if (e.repeat || (e.key !== "Shift" && e.key !== "Backspace") || !keyboardSoundOn() || !typingRun()) return;
  if (e.key === "Backspace" || !(e.ctrlKey || e.metaKey || e.altKey)) playKey(e.key);
}, true);
document.addEventListener("keyup", (e) => {
  if (!releaseSoundOn() || e.ctrlKey || e.metaKey || e.altKey || (e.key.length !== 1 && !RELEASED.has(e.key)) || !typingRun()) return;
  playRelease(e.key);
}, true);
/* Out-of-focus warning (Settings > While you type > Around the text,
   off by default): while a run is going and the text has lost the
   keyboard, a line says so where the readouts are, until it has the
   keyboard back or the run ends. */
const focusLostEl = document.getElementById("tt-focus-lost");
function showFocusLost(on) {
  if (!focusLostEl) return;
  const want = !!on && ((getActive() || profile).preferences || {}).focusWarning === true;
  const text = want ? "Out of focus. Click or press a key to carry on." : "";
  if (focusLostEl.textContent !== text) focusLostEl.textContent = text;
}
inputEl.addEventListener("blur", () => setTimeout(() => {
  if (engine && engine.running && !engine.finished && document.activeElement !== inputEl) showFocusLost(true);
}, 150));
inputEl.addEventListener("focus", () => showFocusLost(false));

/* The recent average beside the timer (Settings > Practice > Recent
   average): the last ten runs in this mode, recorded before this one,
   as one readout, "54 wpm · 86%", labeled "last 10". Its room is kept
   whenever the setting is on (data-avg), even in a mode with no run
   yet, where it stays empty: that way the line above the text is as
   tall in every mode and at the first paint (typing-shell.njk). */
/* The speed unit on the readouts above the text: their labels, their
   room, the tip, and the ticker. As each run starts, and when the command
   line changes it. The first paint already showed it (the inline
   script in base.njk). */
const LIVE_SPEED_TIP = "Speed";
function applySpeedUnit() {
  unitNow = speedUnit();
  setTickerUnit(unitNow);
  if (!liveEl) return;
  fillUnitLabels(liveEl, unitNow);
  const m = liveEl.querySelector(".live-stats__metric--wpm");
  if (m) m.setAttribute("data-tip", unitNow === "wpm" ? LIVE_SPEED_TIP : `Speed, in ${UNIT_NAMES[unitNow]}`);
}
function paintRecentAverage(p) {
  const live = liveEl;
  if (!live) return;
  const want = (p.preferences || {}).showAverage;
  const kind = want === "speed" || want === "acc" || want === "both" ? want : "";
  const avg = kind ? recentAverage(p, state.mode, 10) : null;
  const unit = (u) => `<span class="live-stats__suffix">${u}</span>`;
  const w = avg ? `${spv(avg.wpm)}${unit(" " + unitNow)}` : "";
  const a = avg && avg.acc != null ? `${wholeAccuracy(avg.acc)}${unit("%")}` : "";
  const value = !avg ? "" : kind === "speed" ? w : kind === "acc" ? a : (a ? `${w} · ${a}` : w);
  const v = live.querySelector("[data-live='avg']");
  const l = live.querySelector("[data-live-label='avg']");
  /* Empty, it keeps an unseen stand-in, so it is as tall as when full. */
  if (v) v.innerHTML = value || "0";
  if (l) l.textContent = !value ? "last 10" : avg.count === 1 ? "last run" : `last ${avg.count}`;
  live.setAttribute("data-show-avg", kind ? "true" : "false");
  if (kind) live.setAttribute("data-avg", kind); else live.removeAttribute("data-avg");
  live.setAttribute("data-avg-empty", value ? "false" : "true");
}
/* Bar readouts (Readout style: bar). Each bar's fill is a number from
   0 to 1 in --fill, written only when it moves by a percent. The
   speed bar fills toward the best speed recorded in this mode, or
   100 wpm before there is one; set at the start of each run. */
let barScaleWpm = 100;
const barLast = { time: -1, wpm: -1, acc: -1 };
function setBar(key, frac) {
  const f = Math.round(Math.max(0, Math.min(1, frac || 0)) * 100) / 100;
  if (barLast[key] === f || !liveEl) return;
  barLast[key] = f;
  const m = liveEl.querySelector(`.live-stats__metric--${key}`);
  if (m) m.style.setProperty("--fill", String(f));
}
/* Script coverage for the active word list (look.js): a font without
   the Cyrillic, Greek or Vietnamese glyphs, or without some letters of
   the list's language, is swapped for one that has them, and the swap
   is announced under the surface. */
function reconcileFont() {
  /* A training run types the list it settled on (lettersListId): the
     layout's own language when the chosen list is in another script. */
  const note = window.reconcileFontForWordlist ? window.reconcileFontForWordlist(state.mode === "letters" ? lettersListId() : state.language, prefs) : null;
  const el = document.getElementById("tt-font-notice");
  if (el) { el.textContent = note || ""; el.hidden = !note; }
}
let paceCaret = null;
/* A crowd of ghosts on the daily text (release 59; pages/crowd-run.js). */
let crowd = null;
/* Live burst: the speed of the last two seconds. Samples of
   (ms, correct chars) arrive from onTick at frame rate; the queue is
   trimmed to the window, so the cost per tick is constant. */
const burstQ = [];
let warned = false;
/* Flash the timer (Settings, 9 November 2026): while a run is going the
   time hides, and shows for a moment and a half at each mark: every 15
   seconds of a timed test, every 10 words of a word test, every quarter
   of any other text. */
let flashMark = -1, flashTimerId = 0;
function flashTheTimer(ms) {
  if (prefs.timerFlash !== true || !engine || !engine.running) return;
  const e = engine;
  let mark;
  if (e.mode === "time" || e.mode === "tape" || e.timed) mark = Math.floor((ms || 0) / 15000);
  else if (e.mode === "words") mark = Math.floor((e._wordsDone || 0) / 10);
  else mark = e.targetArr && e.targetArr.length ? Math.floor((4 * e.cursor) / e.targetArr.length) : 0;
  if (mark === flashMark) return;
  flashMark = mark;
  document.body.dataset.timerFlash = "show";
  clearTimeout(flashTimerId);
  flashTimerId = setTimeout(() => { if (engine && engine.running) document.body.dataset.timerFlash = "hide"; }, 1500);
}
function stopFlash() {
  flashMark = -1;
  clearTimeout(flashTimerId);
  delete document.body.dataset.timerFlash;
}
function onEngineTick({ wpm, accuracy, ms }) {
  updateTickerWpm(wpm);
  if (!engine) return;
  /* Frame rate, so: no lookup unless the readout is on, and no DOM
     write unless the number changed (an identical textContent write
     still replaces the text node and invalidates style). */
  const burstEl = prefs.showLiveBurst && liveEl ? liveEl.querySelector("[data-live='burst']") : null;
  flashTheTimer(ms);
  if (burstEl && prefs.liveBurst === "word") {
    /* Burst by word (Settings): the speed of the last word finished. */
    const pw = engine.perWordWpm;
    const v = pw && pw.length ? spv(pw[pw.length - 1]) : null;
    if (v !== null && burstEl.textContent !== v) burstEl.textContent = v;
  } else if (burstEl) {
    burstQ.push({ ms, chars: engine.correctChars });
    while (burstQ.length > 1 && ms - burstQ[0].ms > 2000) burstQ.shift();
    const first = burstQ[0];
    const dt = ms - first.ms;
    if (dt >= 400) {
      /* Speed counts what stands, so a backspace can take the count
         down; a burst is never below nothing. */
      const v = spv(Math.max(0, (engine.correctChars - first.chars) / 5) / (dt / 60000));
      if (burstEl.textContent !== v) burstEl.textContent = v;
    }
  }
  if (liveEl && liveEl.dataset.style === "bar") {
    const e = engine;
    const timed = (e.mode === "time" || e.mode === "tape" || e.timed) && e.duration;
    setBar("time", timed ? ms / e.duration : (e.targetArr && e.targetArr.length ? e.cursor / e.targetArr.length : 0));
    /* The numbers as the readouts show them, which refresh by word, line
       or page (Settings), so a bar never runs ahead of its number. */
    const shown = e.shown || { wpm, acc: accuracy };
    setBar("wpm", shown.wpm / barScaleWpm);
    setBar("acc", (Number(shown.acc) || 0) / 100);
  }
  const warnAt = Number(prefs.timeWarning) || 0;
  if (warnAt && !warned && engine.duration && (engine.mode === "time" || engine.mode === "tape" || engine.timed)) {
    if (engine.duration - ms <= warnAt * 1000) { warned = true; playTimeWarning(); }
  }
}
/* Encyclopedia on the mode bar (?mode=encyclopedia; release 264): the
   opening paragraph of an article of the 1911 encyclopedia drawn at
   random, as a dictionary test draws an entry. The address becomes the
   article's own opening paragraph (?book=eb:<id>&ch=0&p=p0), so Restart,
   a reload and a shared link type the same one. */
if (params.get("mode") === "encyclopedia" && !params.get("book")) {
  try {
    const id = await (await loadEb()).randomArticleId();
    if (id) {
      params.delete("mode");
      params.set("book", `eb:${id}`);
      params.set("ch", "0");
      params.set("p", "p0");
      try { history.replaceState(history.state, "", `${location.pathname}?${params}${location.hash}`); } catch {}
    }
  } catch {}
}
const bookSlug = params.get("book") || null;
const bookCh = params.get("ch") != null ? parseInt(params.get("ch"), 10) : null;
const bookParaId = params.get("p") || null;
const bookPage = params.get("page") != null ? parseInt(params.get("page"), 10) : null;

/* A custom text read by chapter IS a book, as far as this page is
   concerned: ?book=custom:<id>. The slug prefix is the only thing that
   tells the two apart, and it decides four things -- where the chapters
   come from (IndexedDB, not /data/books/), what the header calls it,
   where "back" goes, and whether the run counts toward the library's
   achievements (it must not; see achievements.js). Everything between
   those is the library reader, unchanged.

   isCustomBook / customBookId come from engine/book-structure.js so
   that this file, custom-text.js and achievements.js cannot disagree
   about what a custom slug looks like. */
/* Where "back to the chapter list" goes for an imported text. There is
   no /library/<slug>/ page for one, so it is the text's own page
   (release 487, /texts/text/#<id>), whose Contents lists its chapters
   and pages. The id rides after the #, so no server sees it. */
const customChapterListUrl = () => textUrl(customBookId(state.bookSlug));

/* Ways to type a text of your own that are not reading it (release 491):
   a passage, "p", and Hard words, "h"; and a dictation, "d" (release 505,
   with ?dictation=1). The address names the text by its id and the way,
   nothing of its words. Null for anything else. */
function ownWay() {
  if (state.mode !== "custom") return null;
  const cm = params.get("cm");
  return cm === "p" ? "passage" : cm === "h" ? "hard" : cm === "o" ? "once" : cm === "d" ? "dictation" : null;
}
/* A text sent as a file and typed once (release 12): held in this tab's
   session storage (engine/text-once.js), never in the texts' store, and
   no word of it is kept by a run. */
const onceRun = () => state.mode === "custom" && ownWay() === "once";
/* The words of a passage or of Hard words, or the sentence that says why
   there are none. A passage is a minute of the text from the first
   paragraph not yet typed (the start when none is, or all are); it is a
   timed test of the word test's kind, so it moves no place and marks no
   paragraph typed. Hard words are the words missed most in this text,
   most missed first, each once. */
async function ownWayText() {
  if (ownWay() === "once") {
    const held = readOnce();
    state._customMeta = null;
    state._timeLimitSec = 0;
    if (!held) return "This text was typed once and is not kept. Add the file again under Add a text.";
    state._customTitle = held.title;
    state._ownKind = held.kind || null;
    return held.blocks.length > 1 ? held.blocks : held.blocks[0];
  }
  const item = customText.getSaved(state.customId);
  /* A dictation of a text that is gone or cannot be said speaks nothing:
     the sentence is shown, as it is for a passage. */
  state._dictLines = false;
  state._dictBlocked = ownWay() === "dictation";
  if (!item) return "That text is not in this browser. Your texts lists the ones that are.";
  state._customTitle = item.title;
  state._customMeta = null;
  state._timeLimitSec = 0;
  state._ownKind = ownKindOf(item);
  if (ownWay() === "dictation" && state._ownKind === "code") return "A voice cannot say code, so there is no dictation for this text.";
  if (ownWay() === "hard") {
    const words = hardWords(getActive(), item.id).slice(0, HARD_WORDS_DRILL).map((w) => w.word);
    if (!words.length) return "No hard words in this text yet. Miss a few words in it and they are listed here.";
    return words.join(" ");
  }
  let chapters = [];
  try { chapters = await customText.getChapters(item.id); } catch {}
  const bp = (getActive().bookProgress || {})[customBookSlug(item.id)] || null;
  /* A passage is a minute of words in a row, so lines run on as words
     do, and indentation is left out as it is when the text is typed. */
  const own = ownKindOf(item);
  /* A dictation: a few sentences, or a few lines of verse or a list,
     from the first paragraph not yet typed (the start when none is, or all
     are); untimed, it moves no place and marks no paragraph typed. A line
     break is neither said nor typed, and a chapter's title is not among the
     paragraphs. */
  if (ownWay() === "dictation") {
    const said = chapters.length ? customText.dictationText(typedChapters(chapters, own), firstUntyped(chapters, bp), own, DICTATION_CHARS) : null;
    if (!said) return "This text could not be read back from this browser's storage. Import it again under Your texts.";
    state._dictBlocked = false;
    state._dictLines = Array.isArray(said);
    return said;
  }
  const text = chapters.length ? (customText.passageText(typedChapters(chapters, own), firstUntyped(chapters, bp), PASSAGE_CHARS) || "").replace(/\n/g, " ") || null : null;
  if (!text) return "This text could not be read back from this browser's storage. Import it again under Your texts.";
  state._timeLimitSec = PASSAGE_SECONDS;
  return text;
}

/* The book reader's address for an old ?mode=custom&custom=<id> address
   (release 486): the text's place, or, with ?seg=N, part N (a part is a
   paragraph) in the reader's paragraph mode, N counted from 0 over every
   paragraph of the text and held to the last. A text not moved yet still
   has its old segments, so N is turned into the part those words are in
   (engine/texts-move.js, partOfSegment). Null when the text could not
   be read. */
async function readerAddressOf(item) {
  const base = `/practice/?book=${encodeURIComponent(customBookSlug(item.id))}`;
  if (!params.has("seg")) return base;
  const moved = item.v === 2;
  let chapters = [];
  try { chapters = await customText.getChapters(item.id); } catch {}
  if (!chapters.length) return null;
  let n = Math.max(0, parseInt(params.get("seg"), 10) || 0);
  let part = null;
  try {
    const mv = await import("../engine/texts-move.js");
    const flat = mv.flatParts(chapters);
    if (!moved) {
      let old = Array.isArray(item.segments) && item.segments.length ? item.segments : null;
      if (!old) { try { old = await (await import("../engine/custom-store.js")).getSegments(item.id); } catch { old = null; } }
      if (old && old.length) n = mv.partOfSegment(chapters, old, n);
    }
    part = flat[Math.min(n, flat.length - 1)] || null;
  } catch {}
  if (!part) return base;
  return `${base}&ch=${part.ch}&p=${encodeURIComponent(part.id == null ? `p${part.para}` : part.id)}`;
}
/* Anything that arrived in the query string is a string a visitor
   chose, and session_start puts four of them on the wire: mode, lang,
   quote and drill. A real one is a slug -- "time", "en-1k", "medium",
   "home-row", "alice-in-wonderland". Anything else is free text: a
   pasted title, a search phrase, a sentence. ?quote=SECRET%20ZEBRA
   reached Umami verbatim, and it did not have to be a word anyone would
   want there.

   A shape test rather than an allowlist, so a new wordlist or drill does
   not have to be added here to be counted -- and it is applied where the
   value ENTERS the page rather than at the analytics call, because
   state.mode alone is echoed by a dozen later events and patching one
   call site would have left the other eleven. Every id the site itself
   ships passes it: every wordlist, every drill (a language's letter
   pair is in its own letters, "bg-ru-ст"), every mode, every book slug.
   An unknown value behaves exactly as it did before -- "other" resolves
   to no wordlist and no drill, same as the garbage did. */
const PUBLIC_PARAM = /^[\p{Ll}\p{Lo}\p{M}0-9-]{1,80}$/u;
const publicParam = (v, fallback = "other") => {
  if (v == null || v === "") return null;
  const s = String(v);
  return PUBLIC_PARAM.test(s) ? s : fallback;
};
/* The word list an address names: one list, or a mix of them
   (engine/list-mix.js), whose id is lists' ids and nothing else. An
   address from before release 616 names a mix as the modifier Mixed
   languages ("mods=mixed_en-1k_es-1k"), and opens it as a mix. */
function listFromAddress() {
  const lang = params.get("lang");
  if (String(lang || "").startsWith("mix.")) return mixId(mixLists(lang)) || "other";
  return (params.has("mods") && mixedLists(params.get("mods"))) || publicParam(lang);
}
/* The test the page starts with (plans/app.md, decision 14): the one
   in the address; or, with none there, the one last chosen in the mode
   bar on this browser; or the first test of all, 30 seconds, timed.
   The choice is kept in localStorage under tt:first-test, beside what
   the inline script in typing-shell.njk needs to draw the same test's
   words before this module loads (see writeFirstTest below); the two
   read it by the same rules. */
const FIRST_TEST_KEY = "tt:first-test";
/* Adaptive and letters have no row in the Mode chooser (release 192); the
   mode button names them as Learn does. */
const PRACTICE_NAMES = { adaptive: "Adaptive practice", letters: "Letter practice" };
const PLAIN_MODES = new Set(["time", "words", "quote", "dialogue", "dictionary", "zen", "adaptive", "letters"]);
let remembered = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(FIRST_TEST_KEY) || "null");
    if (v && typeof v === "object" && PLAIN_MODES.has(v.m)) return v;
  } catch {}
  return null;
})();
const fromUrl = params.has("mode");
const startMode = fromUrl ? params.get("mode") : ((remembered && remembered.m) || "time");
/* Punctuation and numbers named in the address (?punctuation=1), for
   this visit only, as the word list in ?lang= always was: an address
   opens that test and stores nothing until the person makes a choice
   (notes/test-mode-proposal.md, 4.6). null where the address says
   nothing, and the profile's own choice stands. A toggle in the bar
   stores its choice and drops the address's for it (ttToggleDecor). */
const flagParam = (k) => { const v = params.get(k); return v === "1" ? true : v === "0" ? false : null; };
const urlExtras = { punctuation: flagParam("punctuation"), numbers: flagParam("numbers") };
/* Test modifiers named in the address (?mods=backward.mirror), for this
   visit only, as the extras are: an address opens that test and stores
   nothing until the person changes a modifier, and then the address's
   set becomes theirs (pages/practice-mods.js, adopt). An address that
   names none that this page knows (?mods=none) opens with none. Without
   ?mods, the visitor's own (engine/modifiers.js; util/mods-pref.js). */
let urlMods = params.has("mods") ? (decodeMods(params.get("mods"), knownIds(), profileMods()) || makeSet([])) : null;
function modsNow() { return urlMods || profileMods(); }
const state = {
  mode: publicParam(startMode) || "time",
  duration: parseInt((fromUrl ? params.get("duration") : remembered && remembered.d) || "30", 10) || 30,
  words: parseInt((fromUrl ? params.get("words") : remembered && remembered.w) || "25", 10) || 25,
  quote: publicParam(fromUrl ? params.get("quote") : remembered && remembered.q) || "medium",
  /* Dialogue's length: short, medium, long or any (engine/dialogue.js);
     kept in tt:first-test as dl. */
  dialogue: (() => { const v = fromUrl ? params.get("dialogue") : remembered && remembered.dl; return DIALOGUE_CHOICES.includes(v) ? v : "medium"; })(),
  /* Dictionary's choice: today's word, or short, medium, long or any
     (engine/dictionary.js); kept in tt:first-test as xl. */
  dictionary: (() => { const v = fromUrl ? params.get("dictionary") : remembered && remembered.xl; return v === "today" || DICTIONARY_CHOICES.includes(v) ? v : "medium"; })(),
  quoteTag: params.get("tag") || "",
  language: listFromAddress() || settings.language || "en-1k",
  layout: settings.layout || "qwerty",
  // stopOnError preference overrides freedom: when on, freedom is false
  // (cursor refuses to advance until you hit the right key).
  // (stopOnError is "off" | "word" | "letter" now; testConfig reads an
  // old profile's boolean as "letter" / "off". Only "letter" stops the
  // caret. startEngine() re-derives this per run, because a challenge
  // can impose its own rule.)
  freedom: testConfig(profile).stopOnError === "letter" ? false : settings.freedom !== false,
  forgiveErrors: !!prefs.forgiveErrors,
  ignoreCapitalization: !!prefs.ignoreCapitalization,
  skipPunctuation: !!prefs.skipPunctuation,
  customId: params.get("custom") || null,
  bookSlug, bookCh, bookParaId, bookPage,
  lessonId: params.get("lesson") ? parseInt(params.get("lesson"), 10) : null,
  /* A review lesson (release 247): ?review=<id>, the keys the course has
     taught up to lesson <id>, built when it is typed. Practice: it passes
     no lesson and counts toward no stage. */
  _reviewAfter: params.get("review") && !params.get("lesson") ? parseInt(params.get("review"), 10) || null : null,
  drillId: publicParam(params.get("drill")),
};
/* Endurance mode (pages/endurance-run.js; release 25), for a run opened
   with ?endurance=1. */
let endurance = null;
/* Dictation (pages/dictation-run.js; release 26), for a run opened with
   ?dictation=1: the voice reads, the text stays hidden to the end. */
let dictation = null;
/* The key hints (the keyboard's next key, the hand guide) show nothing
   while a dictation hides the text. */
/* The modes on /modes/ (pages/puzzle-run.js; release 114 on): a
   proverb, and the modes that hide their text behind a prompt. */
let puzzle = null;
/* The endless runs (release 182; pages/endless-mode.js, sequences/
   seq-modes.js): /practice/?mode=pi and the rest. Their runs are not
   the engine's: while one is chosen, the typing area is that module's,
   loaded when it is first needed, and the engine is set aside. The
   choice is the mode and its address (memory=1, back=1, rule=death). */
let seqChoice = seqChoicesFromParams(params);
let endlessRun = null;
let endlessLoading = null;
const SEQ_RULE_WORDS = { stop: "Stop on error", death: "Sudden death" };
/* Is the page typing an endless run? Not inside a lesson, a book, a
   challenge or a ranked run, which have no modes to choose. */
function seqTest() {
  if (!seqChoice || !isSeqMode(state.mode)) return false;
  if (ranked || rankedParam || activeChallenge || challengeId) return false;
  return !(state.lessonId != null || state.drillId || state.bookSlug || state.customId);
}
/* The quizzes and Word chain (release 183; pages/quiz-mode.js,
   puzzles/quiz-modes.js): /practice/?mode=capitals and the rest, typed
   in the typing area as an endless run is, by a module of their own. */
let quizChoice = quizChoicesFromParams(params);
let quizRun = null;
let quizLoading = null;
function quizTest() {
  if (!quizChoice || !isQuizMode(state.mode)) return false;
  if (ranked || rankedParam || activeChallenge || challengeId) return false;
  return !(state.lessonId != null || state.drillId || state.bookSlug || state.customId);
}
/* The typing area's keys go to the run, when one is on the page. */
function seqFocus() {
  const own = endlessRun && endlessRun.active ? endlessRun : quizRun && quizRun.active ? quizRun : null;
  if (!own) return false;
  if (!needsTap()) own.focus();
  return true;
}
const hintKey = (ch) => ((dictation && dictation.hiding) || (puzzle && puzzle.hiding) ? null : ch);
/* Tape (decision 16 of 31 October 2026) is a way of showing a test, not
   a test of its own: one line of words that slides past a still cursor.
   Since 1 November 2026 (the owner's request) it is for every test but
   a ranked run, which always uses the default settings: a quote, a
   lesson, a drill, a challenge, a book page, a poem, idiom or parable,
   a text of your own, as well as a timed test, a word test, zen and
   adaptive practice. Paragraphs run on along the one line. It is chosen
   in Options, or in the phone sheet, and remembered in the profile
   (preferences.tapeDisplay), with a copy in tt:first-test so the first
   paint draws it (writeFirstTest). An old ?mode=tape address is a timed
   test on tape, and ?mode=tape-zen is zen on tape, for as long as the
   page is open; the runs are recorded as what they are, time and zen. */
/* A word list held back until it has a source that passes the bar
   (notes/wordlist-sources.md, lib/wordlist-registry.js): its file is not
   published, so a saved setting or an address that still names it gets
   English 1k instead. The profile's choice moves to English 1k, and a
   note says so once per list; history and personal bests set on the old
   list are kept. The names come from typing-shell.njk. */
const HELD_BACK = (() => {
  try { return JSON.parse(document.getElementById("tt-held-back-lists").textContent || "{}"); } catch { return {}; }
})();
const HELD_BACK_NOTED = "tt:held-back-noted";
if (Object.prototype.hasOwnProperty.call(HELD_BACK, state.language)) {
  const was = state.language;
  state.language = "en-1k";
  if (settings.language === was) updateActive((p) => { p.settings = p.settings || {}; p.settings.language = "en-1k"; return p; });
  let noted = [];
  try { noted = JSON.parse(localStorage.getItem(HELD_BACK_NOTED) || "[]"); } catch {}
  if (!Array.isArray(noted)) noted = [];
  if (!noted.includes(was)) {
    setTimeout(() => toast(`${HELD_BACK[was]} is held back until it has a better source, so this test uses English 1k. Your history and personal bests are kept.`), 0);
    try { localStorage.setItem(HELD_BACK_NOTED, JSON.stringify([...noted, was])); } catch {}
  }
}
/* A mix keeps the lists there are, less any that is not here: one of
   your word lists from another browser, or a name no list has. */
if (String(state.language).startsWith("mix.")) {
  const known = knownIds().lists;
  const was = mixLists(state.language);
  const here = was.filter((id) => (isOwnList(id) ? !!getWordList(id) : !known || known.has(id)));
  if (here.length < was.length) {
    const left = was.length - here.length;
    setTimeout(() => toast(`${left === 1 ? "One list of the mix is" : `${left} lists of the mix are`} not in this browser, so this test uses ${here.length ? "the rest" : "English 1k"}.`), 0);
  }
  state.language = mixId(here) || "en-1k";
}
/* One of your word lists (engine/own-lists.js) that is not in this
   browser (deleted, or named by an address or a profile from another
   device): English 1k, and a line that says why. */
if (isOwnList(state.language) && !getWordList(state.language)) {
  if (settings.language === state.language) updateActive((p) => { p.settings = p.settings || {}; p.settings.language = "en-1k"; return p; });
  state.language = "en-1k";
  setTimeout(() => toast("That word list of yours is not in this browser, so this test uses English 1k. Your word lists are under Your texts."), 0);
}
const TAPE_MODES = new Set(["time", "words", "zen", "adaptive", "letters", "quote", "dialogue", "dictionary", "lesson", "drill", "book", "custom", "idiom", "poem", "parable"]);
let tapeFromUrl = startMode === "tape" || startMode === "tape-zen";
if (state.mode === "tape") state.mode = "time";
if (state.mode === "tape-zen") state.mode = "zen";
function tapePref() {
  const p = getActive() || profile;
  return !!(p && p.preferences && p.preferences.tapeDisplay === true);
}
/* May this test be shown on tape? Any test but a ranked run. */
function tapeAllowed() {
  return TAPE_MODES.has(state.mode) && !(ranked || rankedParam);
}
function tapeOn() {
  return tapeAllowed() && (tapeFromUrl || tapePref());
}
/* Does the lesson set its own text (a poem, a speech, a page of code)
   rather than drawing keys or words? The same rule as buildText's
   lesson branch, and the early script's. */
function lessonSetsText(lesson) {
  return !!(lesson && lesson.source === "literal" && lesson.text && !(lesson.adaptive && !lesson.keys));
}
// If a lesson was requested, override mode to "lesson" so the runner knows.
if (state.lessonId) state.mode = "lesson";
if (state.drillId) state.mode = "drill";
if (state.bookSlug) state.mode = "book";
/* A Wikipedia article's introduction alone, the reader's quick choice. */
state._wikiIntro = isWikiBookSlug(state.bookSlug) && params.get("intro") === "1";
/* A Wikipedia article, or a text of your own by chapter, named without a
   page (Type on the Wikipedia page, Continue typing in the reader):
   typed from where typing stopped in it, to
   the character, found once its text is here (continueBook). */
state._continue = (isWikiBookSlug(state.bookSlug) || isSongBookSlug(state.bookSlug) || isEbBookSlug(state.bookSlug) || rhymeKindOf(state.bookSlug) || isShortBookSlug(state.bookSlug) || isCustomBook(state.bookSlug)) && state.bookCh == null && state.bookPage == null && !state.bookParaId;
if (state._continue) { state.bookCh = 0; state.bookPage = 0; }

// "Corpus" modes have an attribution card above the typing surface
// (idiom title + meaning, quote source, book chapter, etc.). They
// shouldn't get the big top-padding push that plain word modes use
// when chrome is hidden -- the card already takes up that space.
const CORPUS_MODES = new Set(["idiom", "quote", "dialogue", "dictionary", "parable", "poem", "book", "custom", "lesson", "drill", "fable"]);
document.body.classList.toggle("is-corpus-mode", CORPUS_MODES.has(state.mode));

let challengeId = params.get("challenge");
/* Zen left the challenges (it is a mode, and any run "cleared" it): an
   old link to it opens Zen, which its address already asks for. */
if (challengeId === "zen") challengeId = null;
let activeChallenge = null;

/* Ranked mode (M5 leaderboards): /practice/?ranked=<board>.

   Everything about it lives in pages/ranked-run.js, which is imported
   only when the address asks for it, so an ordinary practice page loads
   none of it. `ranked` is that module's controller once boot() has
   loaded it, and null on every other page. The hooks in this file are
   few and each is one line: boot() asks the controller for the text
   instead of buildText(), runConfig() takes the controller's fixed
   settings, Pause and auto-advance are off, and the results card gets
   the board's line, which posts the run, in place of the word-practice
   buttons. */
/* A duel (release 35, /practice/?duel=<id>) is driven the same way by
   pages/duel-run.js: the account service's text, the default settings,
   and its own block on the results card. So is a group race (release
   41e, /practice/?grouprace=<id>), by the same module, and a bracket's
   duel and a relay's part (release 68, ?bracket=<id> and ?relay=<id>). */
const duelParam = params.get("duel");
const groupRaceParam = duelParam ? null : params.get("grouprace");
const bracketParam = duelParam || groupRaceParam ? null : params.get("bracket");
const relayParam = duelParam || groupRaceParam || bracketParam ? null : params.get("relay");
/* An open duel (release 97): /practice/?open=<code>. */
const openParam = duelParam || groupRaceParam || bracketParam || relayParam ? null : params.get("open");
/* The duel of the day (release 418): /practice/?dailyduel=1. */
const dailyDuelParam = duelParam || groupRaceParam || bracketParam || relayParam || openParam ? null : params.get("dailyduel");
/* A live duel (release 479, L2): /practice/?live=<code>, run by
   pages/live-run.js, which is imported only when the address asks for it. */
const liveParam = duelParam || groupRaceParam || bracketParam || relayParam || openParam || dailyDuelParam ? null : params.get("live");
/* Race now without an account (release RR7): /practice/?race=now, the same
   page with live/solo-race.js in the room's place. */
const soloParam = !params.get("ranked") && !duelParam && !groupRaceParam && !bracketParam && !relayParam && !openParam && !dailyDuelParam && !liveParam && params.get("race") === "now";
const rankedParam = params.get("ranked") || (duelParam ? "duel" : groupRaceParam ? "grouprace" : bracketParam ? "bracket" : relayParam ? "relay" : openParam ? "open" : dailyDuelParam ? "dailyduel" : liveParam || soloParam ? "live" : null);
let ranked = null;
let rankedTried = false;
async function loadRanked() {
  if (rankedTried) return ranked;
  rankedTried = true;
  try {
    if (duelParam) ranked = (await import("./duel-run.js")).createDuelRun({ id: duelParam, stage, hintEl });
    else if (groupRaceParam) ranked = (await import("./duel-run.js")).createGroupRaceRun({ id: groupRaceParam, stage, hintEl });
    else if (bracketParam) ranked = (await import("./duel-run.js")).createBracketRun({ id: bracketParam, stage, hintEl });
    else if (relayParam) ranked = (await import("./duel-run.js")).createRelayRun({ id: relayParam, stage, hintEl });
    else if (openParam) ranked = (await import("./duel-run.js")).createOpenDuelRun({ id: openParam, stage, hintEl });
    else if (dailyDuelParam) ranked = (await import("./duel-run.js")).createDailyDuelRun({ id: dailyDuelParam, stage, hintEl });
    else if (liveParam) ranked = (await import("./live-run.js")).createLiveRun({ id: liveParam, stage, hintEl });
    else if (soloParam) ranked = (await import("./live-run.js")).createLiveRun({ solo: true, stage, hintEl });
    else {
      const rr = await import("./ranked-run.js");
      /* A quote's own board (a text of a competition): its id is known
         only once the frozen quotes are in. */
      if (/^q-/.test(rankedParam)) await rr.readyQuoteBoards();
      ranked = rr.createRankedRun({ board: rankedParam, stage, hintEl });
    }
    if (ranked) ranked.applyState(state);
  } catch (err) {
    console.warn("[ranked]", err);
    ranked = null;
  }
  return ranked;
}

/* A qualifying run (release 87; pages/qualifying-run.js): signed in, a
   test with a ranked board's exact settings types that board's text
   from a ticket already in hand, and its card posts it. Loaded
   only in a build with accounts and never on a ranked run's own page.
   Four hooks, each one line: buildText() takes the board's text,
   prepare() asks for a ticket for the page's first test, the card is
   decorated, and a run on a ticket does not auto-advance. */
let qualify = null;
function qualifySetup() {
  const x = extrasNow();
  return {
    plain: plainTest() && !cycle && !state._dailyText && !state._hourText && !state._wordPractice && !state._isRepeat
      && !params.has("daily") && params.get("hour") !== "1" && params.get("dictation") !== "1" && params.get("endurance") !== "1",
    mode: state.mode, duration: state.duration, words: state.words, language: state.language,
    punctuation: x.punctuation, numbers: x.numbers, british: britishNow(),
    mods: activeIds(modsNow(), state.mode), layout: state.layout, engine: runConfig(),
  };
}
if (!rankedParam && document.querySelector('meta[name="gt-api"]')) {
  import("./qualifying-run.js").then((m) => { qualify = m.createQualifying(); qualify.prepare(qualifySetup()); }).catch(() => {});
}

/* The drills (/data/drills.json), once a visit. */
let _drillsCache = null;
async function loadDrills() {
  if (_drillsCache) return _drillsCache;
  const res = await fetch("/data/drills.json", { cache: "default" }).catch(() => null);
  _drillsCache = res && res.ok ? await res.json() : [];
  return _drillsCache;
}
/* The words a drill of places draws from: the 5,000-word list of the
   language of the word list chosen in the bar (English when it is not a
   language's list), else its 1,000-word list. A layout in a script that
   language is not written in gives way to its own language, as Training
   does (engine/letters.js, trainingList; engine/layout-langs.js). */
async function drillWords(layout) {
  const lang = Letters.trainingList(state.language, layout || state.layout).lang;
  for (const id of [`${lang}-5k`, `${lang}-1k`, "en-5k"]) {
    try { return await loadWordlist(id); } catch {}
  }
  return [];
}

const wordlistCache = {};
async function loadWordlist(id) {
  // Special case: the "missed" list is sourced from the user's own
  // profile.missedWords map -- words they've typed wrong recently,
  // weighted by miss count and recency so the words they're worst at
  // appear most often. Cold-start (no missed words yet) falls back to
  // the static missed.json which has a sane mix of common words.
  if (id === "missed") {
    const fresh = readMissedWordsFromProfile();
    if (fresh && fresh.length >= 12) return fresh;
    // Fall through to fetch the bootstrap fallback.
  }
  /* One of your word lists: its items, read again each time, so a
     change under Your texts shows in the next test. */
  if (isOwnList(id)) {
    const own = getWordList(id);
    if (!own) throw new Error("That word list is not in this browser");
    wordlistCache[id] = own.items;
    return own.items;
  }
  if (wordlistCache[id]) return wordlistCache[id];
  /* The best known of a deep themed list are the head of its file. */
  const { file, top } = wordsFor(id);
  const res = await fetch(`/data/words/${file}.json`, { cache: "default" });
  if (!res.ok) throw new Error(`Failed to load wordlist ${id}`);
  // A list under ShareAlike carries its licence beside the words:
  // { licence, ..., words } (lib/word-sources.js).
  const json = await res.json();
  const list = Array.isArray(json) ? json : (json && Array.isArray(json.words) ? json.words : []);
  wordlistCache[id] = top ? list.slice(0, top) : list;
  return wordlistCache[id];
}

/* British spelling (Settings > Typing test; plans/options.md, sections 6
   and 12): the words of an English list, as a word test draws them, in
   British spelling (colour, organise, centre, travelled). The map is
   /data/spelling/en-gb.json, built from VarCon by
   scripts/build-british-spelling.mjs; a word whose spelling depends on
   its meaning is not in it and stays as it is. Lessons, drills,
   challenges and every text (books, quotes, poems) keep their own
   spelling. A test in British spelling is a setup of its own (its
   extras end in "b", engine/test-rules.js). */
const isEnglishList = (id) => /^en-/.test(id || "");
function britishNow() {
  const pr = ((getActive() || profile).preferences) || {};
  return pr.britishSpelling === true && mixLists(state.language).some(isEnglishList);
}
let britishMap = null;
const britishLists = {};
async function testWords(id) {
  const list = await loadWordlist(id);
  const pr = ((getActive() || profile).preferences) || {};
  if (pr.britishSpelling !== true || !isEnglishList(id)) return list;
  if (britishLists[id]) return britishLists[id];
  if (!britishMap) {
    /* A map that does not arrive leaves this draw as the list has it,
       and the next draw asks again. */
    try {
      const res = await fetch("/data/spelling/en-gb.json", { cache: "default" });
      const json = res.ok ? await res.json() : null;
      if (json && json.words && typeof json.words === "object") britishMap = json.words;
    } catch { /* below */ }
    if (!britishMap) return list;
  }
  const map = britishMap;
  britishLists[id] = list.map((w) => (Object.prototype.hasOwnProperty.call(map, w) ? map[w] : w));
  return britishLists[id];
}

/* Read the active profile's missedWords map and return a flat array
   of words sorted by recency-weighted miss score. The result is
   skewed toward the worst offenders -- each word appears in the list
   N times proportional to its score, so uniform sampling from this
   list naturally biases practice toward your weak spots. */
function readMissedWordsFromProfile() {
  try {
    const p = profile;
    const map = p && p.missedWords;
    if (!map) return null;
    const now = Date.now();
    const halfLifeMs = 14 * 24 * 60 * 60 * 1000;
    const scored = Object.entries(map).map(([word, entry]) => {
      const ageMs = Math.max(0, now - (entry.last || 0));
      const decay = Math.pow(0.5, ageMs / halfLifeMs);
      return [word, (entry.n || 0) * decay];
    }).filter(([w, s]) => w && s > 0.05);
    if (!scored.length) return null;
    // Build a weighted bag: each word repeats `round(score * 4)` times
    // (capped 1-12 per word). Uniform sampling from the bag then
    // approximates proportional sampling.
    const bag = [];
    for (const [w, s] of scored) {
      const reps = Math.max(1, Math.min(12, Math.round(s * 4)));
      for (let i = 0; i < reps; i++) bag.push(w);
    }
    return bag;
  } catch {
    return null;
  }
}

/* The slow words to practice (release 256; engine/slow-words.js): the
   twenty that score highest, the score being the pauses, weighted by how
   recent they are. */
function slowPracticeWords() {
  try {
    const map = (getActive() || profile).slowWords || {};
    const now = Date.now();
    return Object.entries(map).filter(([w, e]) => w && e && Number(e.n) > 0)
      .sort((a, b) => (slowScore(b[1], now) - slowScore(a[1], now)) || (a[0] < b[0] ? -1 : 1))
      .slice(0, 20).map(([w]) => w);
  } catch { return []; }
}

/* The pairs a finished run's slips belong to that are worth a drill
   (release 260): its keys typed in another's place (errorKinds' tx),
   read against the profile's map, which this run has joined. */
/* A standing duel (release 477): runs already sent, and this tab's memory
   that Standing duels is off. Nothing here is shown or retried. */
const standingSent = new WeakSet();
const STANDING_OFF = "gt-standing-off";
function sendStanding(run) {
  try { if (sessionStorage.getItem(STANDING_OFF) === "1") return; } catch { /* no storage: ask the service */ }
  Promise.all([import("../social/duel-sheet.js"), import("../social/add-friend.js"), import("../engine/word-numbers.js")]).then(async ([m, who, wn]) => {
    if (!who.signedInHandle()) return;
    const sent = m.duelRunOf(run);
    if (!sent) return;
    const a = await import("../net/inbox-api.js");
    const out = await a.makeStandingDuel({ list: wn.DUEL_LIST, words: sent.numbers, log: sent.log });
    if (out && out.off) { try { sessionStorage.setItem(STANDING_OFF, "1"); } catch { /* the service answers off again */ } }
  }).catch(() => { /* quiet: a standing duel is never worth an error */ });
}

function mixedPairs(r) {
  try {
    const tx = r && r.errorKinds && Array.isArray(r.errorKinds.tx) ? r.errorKinds.tx : null;
    if (!tx || !tx.length) return [];
    const p = getActive() || profile;
    return runPairs(tx, p.typedInstead, { layout: state.layout || "qwerty", last: p.typedInsteadDay, max: 3 });
  } catch { return []; }
}

/* The text of a drill of the pairs you mix up (release 260;
   engine/confusions.js): words from the 5,000-word list of your word
   list's language, through its word filter, and while you are in
   Training on this layout, only words of the letters you have opened.
   "" when no pair asked for can be drilled. */
async function confusionText(pairsParam) {
  const ids = parsePairs(pairsParam);
  if (!ids.length) return "";
  const layout = state.layout || "qwerty";
  const { lang } = Letters.trainingList(state.language, layout);
  let allowed = null;
  try {
    const p = getActive() || profile;
    const key = Letters.progressKey(lang, layout);
    if (p.letters && p.letters[key]) {
      const L = await lettersSetup();
      const open = new Set([...L.rec.open]);
      if (!L.letters.every((c) => open.has(c))) allowed = [...open].join("");
    }
  } catch { allowed = null; }
  const words = await drillWords(layout);
  const blocked = await lettersBlocked(lang);
  return confusionDrill(ids, words, { layout, allowed, blocked, seed: seedOf(`${ids.join(",")}|${lang}|${layout}`) });
}

const model = new AdaptiveModel(profile, { layout: state.layout });
/* Its keys as they stand now, so a run writes back only what this page
   typed (engine/model-seen.js, release 245). */
noteModelLoaded(model);
/* The profile the run in progress was begun in: the run is saved there
   even if another tab switches profiles before it ends (release 245). */
let runProfileId = null;

/* What counts as "a lesson" for RECORDING purposes: a curriculum lesson,
   or a custom text the user pinned as one.

   Deliberately not state.lessonId itself. That value also drives the
   "Next lesson" link (lessonId + 1, which is nonsense for "custom:c_ab"),
   the back-link destination, and the lessonPassed/lessonFailed analytics
   events — none of which should change for a custom text, and the last
   of which would put the text's id into an analytics payload. Only the
   three recording sites use this. */
const lessonKeyOf = () =>
  (state.lessonId != null ? state.lessonId : (state._customLessonId || null));

/* Is the text on the surface one the reader imported themselves?

   Two URL shapes reach the same private import: ?mode=custom&custom=<id>
   (the word test, and the old address, which goes on to the reader),
   and ?book=custom:<id>&ch=N&page=M, the reader -- and the second sets
   state.mode = "book", so neither test alone covers both. Analytics must answer this question before
   sending anything that came OUT of the text: its slug, its id, its
   title, or a character or word lifted from its body.

   Corpus items (quote / idiom / poem / parable) run through the same
   "custom" pipeline and are public, so this predicate is occasionally
   more careful than it strictly needs to be. That is deliberate: the
   share payload draws the line in exactly this place already
   (see the results-card ownText), and one predicate that is sometimes
   too cautious beats two that can disagree about what is private.

   And so there IS only one: the body of it lives in
   share/result-link.js, which needs the same answer to decide whether
   a run may name a public `src`. This wrapper exists because every
   call site in this file already reads the module-level `state`. Two
   copies of a privacy predicate is how they end up disagreeing. */
function isOwnText() {
  /* The rule itself comes with the end of a run (share/result-link.js); until then, the same by what it reads. */
  return isOwnTextOf ? isOwnTextOf(state) : isCustomBook(state.bookSlug) || state.mode === "custom" || /^own-/.test(String(state.language || ""));
}

let engine = null;
/* True while the run about to start types against the words the inline
   script drew before this module loaded (see buildText), so the keys
   typed in that time belong to it (see startEngine). */
let adoptedFirst = false;
/* What a screen reader hears during the run (a11y/test-reader.js);
   attached to each engine as it starts, detached from the last. */
let srReader = null;
/* Spoken words (a11y/speech.js): the browser's own voice reading the
   run's words, keys or sentences, made for each run, silenced on pause,
   at the end and on leaving the page. */
let speaker = null;
let noVoiceSaid = "";
function noVoiceNote(message) {
  if (!message || noVoiceSaid === message) return;
  noVoiceSaid = message;
  toast(message);
}
/* The text's language, for the voice: the word list's, a Wikipedia
   article's, or the alphabet's; English otherwise. */
function textLang() {
  const l = listLang();
  if (l) return l;
  if (isWiki() && state.bookSlug) return state.bookSlug.split(":")[1] || "en";
  const m = /^([a-z]{2})-/.exec(state.language || "");
  if (m && ["time", "words", "tape", "tape-zen", "zen", "adaptive"].includes(state.mode)) return m[1];
  return guessLang(engine && engine.target) || "en";
}
/* What the speaker is told after each key: the run's text and where
   the cursor is in it, as a string offset. */
function speakAt() {
  if (!speaker || speaker.level === "off" || !engine || !Array.isArray(engine.targetArr)) return;
  const arr = engine.targetArr;
  const cur = Math.min(Number(engine.cursor) || 0, arr.length);
  speaker.at(arr.join(""), arr.slice(0, cur).join("").length);
}

/* The settings the CURRENT run is actually typed under, in the shape
   share/codec.js turns into the link's bitmask. Not the profile's
   preferences: a challenge can impose its own rules over them (see
   runConfig), and a link has to describe the run that happened.
   startEngine() replaces this for every run. */
let runPrefs = prefs;

/* Which kind of run this is, for the fail rules (engine/test-rules.js,
   "Where the fail rules apply"): "test" for a timed, word or quote test
   from the mode bar (a Repeat of one too), the group of a kind of
   practice, or null for a challenge or a ranked run, which bring rules
   of their own. Read the way autoAdvanceKey() reads the page: a text of
   yours opened by chapter, or pinned as a lesson, is one of your texts. */
const TEXT_MODES = new Set(["custom", "book", "idiom", "poem", "parable", "fable"]);
/* A myth, a recipe or a letter is a long text as a poem is (release 281,
   the owner's request of December 5, 2026): the bar has no Mode button
   for it, but Options, Pin, the paragraph actions, Read and Restart. They
   run as puzzle modes (pages/puzzle-run.js) for their texts and bests. */
const LONG_PD_MODES = new Set(["myth", "recipe", "correspondence"]);
function ruleScope() {
  if (ranked || rankedParam || activeChallenge || challengeId) return null;
  if (state._wordPractice) return "mistakes";
  if (state.lessonId != null) return "lessons";
  if (state.drillId) return "drills";
  if (state.bookSlug || state.customId || TEXT_MODES.has(state.mode) || LONG_PD_MODES.has(state.mode)) return "texts";
  const m = barMode();
  if (m === "zen" || m === "adaptive" || m === "letters") return "zen";
  return TEST_MODES.has(m) ? "test" : null;
}

/* Is this run a long text, one with paragraphs and sentences to go
   back over or skip (the owner's request of 7 November 2026, for
   typing books)? A book, a poem, a parable, an idiom or one of your
   texts, read as itself: not a word test drawn from your text, a
   lesson, a drill, a challenge or a ranked run. Read per keypress by
   the engine, through a function. */
function longTextRun() {
  if (ranked || rankedParam || activeChallenge || challengeId) return false;
  if (state._wordPractice || state.lessonId != null || state.drillId) return false;
  if (state.mode === "custom" && (params.get("cm") === "1" || ownWay())) return false;
  return !!(state.bookSlug || state.customId || TEXT_MODES.has(state.mode) || LONG_PD_MODES.has(state.mode));
}

/* Everything the engine needs to know about test behaviour for the
   run about to start: the profile's settings, read fresh so a change
   made in Settings applies to the next run without a reload, with the
   difficulty and minimums laid aside where they do not apply (a lesson,
   say, that the person has not added to them), and the active
   challenge's declared rules laid over the rest. */
function runConfig() {
  const tc = testConfig(getActive() || profile);
  const cfg = scopeRules(tc, ruleScope(), tc.failRulesAlso);
  const rules = activeChallenge ? challengeRules(activeChallenge) : {};
  /* A challenge turns the assists off for its run (the owner's
     decision of 8 November 2026): Forgive errors, Ignore capitalization
     and Skip punctuation would each clear a goal the card does not mean. Its own rules are laid over that. */
  const assists = activeChallenge
    ? { forgiveErrors: false, ignoreCapitalization: false, skipPunctuation: false }
    : { forgiveErrors: state.forgiveErrors, ignoreCapitalization: state.ignoreCapitalization, skipPunctuation: state.skipPunctuation };
  /* Dictation: a voice says neither punctuation nor capitals, so both
     are passed over unless the person asked to type them. */
  if (!activeChallenge && dictation && dictation.assists) { assists.ignoreCapitalization = true; assists.skipPunctuation = true; }
  /* A riddle's answer and Morse code (pages/puzzle-run.js): the same two. */
  if (!activeChallenge && puzzle && puzzle.owns(state.mode) && puzzle.assists) { assists.ignoreCapitalization = true; assists.skipPunctuation = true; }
  /* Typing lines up again at each space (engine/word-line.js), unless the
     person chose Strict matching, or this kind of run is matched place by
     place. A ranked run, a race and a duel say their own rule below. */
  const lineUp = runLinesUp({ strict: cfg.strictMatching, kind: puzzle && puzzle.owns(state.mode) ? PUZZLE_KINDS[state.mode] : null });
  const out = Object.assign({}, cfg, assists, { splitAt: 0, lineUp }, rules);
  if (ranked) return Object.assign(out, ranked.engineConfig());
  /* testConfig reads an old "Allow forward typing past errors" turned
     off as "letter", fresh from the profile (this page's own copy of
     the settings is read once, at load). */
  out.freedom = out.stopOnError !== "letter";
  /* The rule level counts every assist that is switched on
     (engine/test-rules.js). */
  out.rule = ruleWord(out);
  /* Stop on error, Letter: the cursor waits for the right key. Forgive
     errors, which would carry it past a wrong letter, does not act, as
     Word refuses it at the space (typing-engine.js, _spaceBlocked). Turned off
     here, not in the engine, so the run's share mask says what the
     engine did and a replay of it agrees. */
  if (!out.freedom) out.forgiveErrors = false;
  /* Delete on error does the same, for the same reason: each assist
     would leave a mistake behind a key that is there to be typed again
     (the input extras, plans/options.md section 6). */
  if (out.deleteOnError !== "off") out.forgiveErrors = false;
  /* A run that can fail is the only kind that needs undoing. */
  out.canFail = out.difficulty !== "normal" || !!(out.minWpm || out.minAcc || out.minBurst);
  return out;
}

/* The adaptive model as it stood when a run that can fail began, so a
   failed run can be taken back out of it (see handleFailed). Null for
   every ordinary run: nobody pays for a snapshot they cannot need. */
let modelBeforeRun = null;

/* Two targets (a string, or an array of paragraphs) that type the same. */
/* Coming back to the spot where a long text was left (the owner's
   request of 1 November 2026; engine/resume-spot.js). `full` is the
   whole text; what is returned is the rest of it from the saved spot,
   or all of it. Only when the page has just opened this text, or moved
   to it: Restart and Repeat on the same text start it from the top. */
let lastSpotKey = null;
/* The lines of one verse paragraph are drawn close together
   (engine/book-structure.js lineJoins; renderer.js reads target.joins). A
   page opened part way through starts some blocks in, so the marks are
   cut to match: the blocks dropped from the front are counted from the
   end, since resuming only ever drops blocks from the front. */
function withLineJoins(target, joins, indents = null) {
  /* The whole text's marks, for the paragraphs a resumed run draws
     ahead of it (spotBefore). */
  state._spotJoins = joins;
  state._spotIndents = indents && indents.some(Boolean) ? indents : null;
  if (!Array.isArray(target)) return target;
  if (joins.some(Boolean)) Object.defineProperty(target, "joins", { value: joins.slice(joins.length - target.length), enumerable: false });
  /* A line of verse or code that starts in from the edge: the space is
     drawn, and is not in the words that are typed. */
  if (state._spotIndents) Object.defineProperty(target, "indents", { value: indents.slice(indents.length - target.length), enumerable: false });
  return target;
}
/* Type this book (the reader, src/read.njk, and Read on this page; the
   owner's request of 2 November 2026): a spot a person chose, used once
   by the text whose key it names, ahead of any saved spot, and saved as
   that text's spot. From the address (&at=) for the text the address
   opens, or set by Read (typeFromSpot, below) for the text it is
   switching back to. The early script in typing-shell.njk cuts the
   address's text at the same spot, so the first paint is this text. */
let startAt = (() => {
  const at = parseInt(params.get("at"), 10);
  if (!(at > 0)) return null;
  const key = spotKey({ book: params.get("book"), ch: params.get("ch"), page: params.get("page"), para: params.get("p"), kind: params.get("mode"), id: params.get("pid") || params.get("qid") || params.get("iid") || params.get("pz") });
  /* back=1: the place where typing stopped (a book's Type this page),
     said as such, not as a spot the person chose. */
  return key ? { key, at, back: params.get("back") === "1" } : null;
})();
function dropAtParam() {
  if (!params.has("at")) return;
  params.delete("at");
  params.delete("back");
  try {
    const u = new URL(location.href);
    u.searchParams.delete("at");
    u.searchParams.delete("back");
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  } catch {}
}
/* A page typed from part way in: the paragraphs that end before the cut
   were typed before, and the rest are measured from the cut. Counted by
   offset, not by the blocks the cut dropped: a paragraph of verse is a
   block a line (paragraphBlocks), so a stanza cut in its fifth line had
   dropped five paragraphs' ids, and a page of verse finished after a
   reload marked nothing typed. */
function dropParasBefore(offset) {
  if (!(Array.isArray(state._pageParaIds) && Array.isArray(state._pageParaEnds) && state._pageParaIds.length === state._pageParaEnds.length)) return;
  const before = state._pageParaEnds.filter((e) => e <= offset).length;
  state._pageParaIds = state._pageParaIds.slice(before);
  state._pageParaEnds = state._pageParaEnds.slice(before).map((e) => e - offset);
}
/* A book's page with no spot of its own, whose first paragraphs were
   already typed (alone, from the reader, or on another page run): it
   starts at the first paragraph not yet typed, with those above drawn
   as typed (the owner, 24 November 2026: a paragraph typed alone was
   not remembered by Type this page). A page typed through, or with
   nothing typed at its top, starts from the top as before. */
function typedLeadSpot() {
  if (state.bookPage == null || !state.bookSlug) return null;
  const ids = state._pageParaIds, ends = state._pageParaEnds;
  if (!(Array.isArray(ids) && Array.isArray(ends) && ids.length === ends.length && ids.length > 1)) return null;
  const p = getActive();
  const bp = p && p.bookProgress && p.bookProgress[state.bookSlug];
  if (!bp || !bp.typed) return null;
  const sig = state._book ? bookSig(state._book) : null;
  if (sig && bp.sig !== sig) return null;
  const ch = state.bookCh || 0;
  let k = 0;
  while (k < ids.length && bp.typed[`${ch}:${ids[k]}`]) k++;
  if (k === 0 || k >= ids.length) return null;
  return { offset: ends[k - 1] + 1, lead: true };
}
/* The paragraphs of the page that a run resumed at `offset` leaves behind
   and that were typed, in an earlier visit that was left before the end:
   those that end at or before the offset and start at or after `skip`, the
   part left out on purpose. Their ids, for the marks a finished run writes
   (a page typed in two visits is wholly typed). */
function paraIdsBefore(offset, skip) {
  const ids = state._pageParaIds, ends = state._pageParaEnds;
  if (!(Array.isArray(ids) && Array.isArray(ends) && ids.length === ends.length)) return [];
  const out = [];
  for (let i = 0; i < ids.length; i++) {
    const start = i === 0 ? 0 : (ends[i - 1] || 0) + 1;
    if ((ends[i] || 0) <= offset && start >= skip) out.push(ids[i]);
  }
  return out;
}
function resumeAt(key, full) {
  state._spotKey = key;
  state._spotFull = full;
  state._spotFullLen = targetLength(full);
  state._resumeFrom = 0;
  state._spotResumed = false;
  state._skipBefore = 0;
  state._typedBeforeIds = [];
  if (!key) return full;
  const fresh = key !== lastSpotKey;
  lastSpotKey = key;
  const chosen = startAt && startAt.key === key ? startAt : null;
  startAt = null;
  if (!chosen && !fresh) return full;
  const own = chosen && !chosen.back;   // a spot the person chose to start from
  const saved = own ? null : readSpot(key, state._spotFullLen);
  const spot = chosen ? { offset: chosen.at } : (saved || typedLeadSpot());
  const cut = spot ? sliceTarget(full, spot.offset) : null;
  if (chosen) dropAtParam();
  if (!cut) return full;
  state._resumeFrom = cut.offset;
  state._spotResumed = true;
  /* What lies before a spot that a run of the person's own left is typed;
     what lies before a spot they chose to start from is not (the marks a
     run writes at its end; a first paragraph not yet typed, `lead`, was
     marked already). */
  state._skipBefore = own ? cut.offset : (saved && saved.skip) || 0;
  state._typedBeforeIds = own || spot.lead ? [] : paraIdsBefore(cut.offset, state._skipBefore);
  dropParasBefore(cut.offset);
  const pct = Math.round((cut.offset / state._spotFullLen) * 100);
  /* Where typing stopped, found for an address that named no page
     (a Wikipedia article's Type and Continue typing): the person's own
     place, said as one. */
  if (chosen && chosen.back) {
    saveSpot(key, cut.offset, state._spotFullLen, state._skipBefore);
    setTimeout(() => toast(`Back where you stopped, ${pct}% of the way in. Restart begins it from the top.`), 0);
  } else if (chosen) {
    saveSpot(key, cut.offset, state._spotFullLen, state._skipBefore);
    setTimeout(() => toast(`Typing from the spot you chose, ${pct}% of the way in. Restart begins it from the top.`), 0);
  } else if (spot.lead) {
    /* Kept as the page's spot, so the next visit draws from it before
       this module loads, and nothing jumps. */
    saveSpot(key, cut.offset, state._spotFullLen);
    setTimeout(() => toast("Starting at the first paragraph you have not typed. Restart begins the page from the top."), 0);
  } else {
    setTimeout(() => toast(`Back where you stopped, ${pct}% of the way in. Restart begins it from the top.`), 0);
  }
  return cut.target;
}

/* What a run resumed from a spot leaves behind: the text before the
   spot, which the renderer draws as typed ahead of the run (the owner's
   report of 9 November 2026: the words typed before were cut off the
   page). Null for a run from the top, a restart and a repeat. The run
   types the whole text from state._resumeFrom on, so this is all of it
   before there. */
function spotBefore() {
  if (!state._spotResumed || !(state._resumeFrom > 0) || state._spotFull == null) return null;
  const b = textBefore(state._spotFull, state._resumeFrom);
  if (b && Array.isArray(state._spotJoins)) b.joins = state._spotJoins.slice(0, b.paras.length);
  if (b && Array.isArray(state._spotIndents)) b.indents = state._spotIndents.slice(0, b.paras.length);
  return b;
}

/* Save where the current run is, if it is a text with a place to come
   back to and the cursor has moved: called when the page is left and
   when another text replaces this one before it ends. */
function saveSpotOfRun() {
  try {
    const key = state._spotKey;
    if (!key || !engine || !state._spotFullLen) return;
    const st = stage && stage.dataset.state;
    if (st !== "running" && st !== "ready") return;
    const cur = Number(engine.cursor) || 0;
    if (cur <= 0 || cur === state._spotSaved) return;
    state._spotSaved = cur;
    saveSpot(key, (state._resumeFrom || 0) + cur, state._spotFullLen, state._skipBefore);
  } catch {}
}
/* A finished ranked run that waits for its answer (handleFinish) is
   saved at once when the page is left or hidden, so none is lost. */
const settleRun = () => { if (ranked && ranked.settleNow) ranked.settleNow(); };
addEventListener("pagehide", settleRun);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") settleRun(); });
addEventListener("pagehide", saveSpotOfRun);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveSpotOfRun(); });

/* One measure of time typing (release 311; engine/active-time.js): each
   run's active time, a gap between keys counted as one second at most
   and a pause as nothing, read from the engine's keystroke log. It goes
   to the profile's totals (Stats), to Service (service-report.js) and to
   site totals, once: when the run ends (handleFinish), when it is begun
   again (boot), or when the page is closed with it still going. A long
   run reports a piece about every half hour of typing as it goes
   (meterTick), and its end only the rest, so no run is dropped for being
   long. A meter is kept for each engine: what its pieces have sent. */
const meters = new WeakMap();
function meterOf(e) {
  if (!e) return null;
  let m = meters.get(e);
  if (!m) { m = { next: 0, ms: 0, chars: 0, keys: 0, ok: 0, secs: 0, closed: false }; meters.set(e, m); }
  return m;
}
const meterInfo = () => ({ mode: state.mode, lang: state.mode === "letters" ? lettersListId() : state.language, layout: state.layout });
/* The keys, right keys, characters and seconds of an engine since its
   last piece, and the accuracy and whether the speed is a person's. */
function meterSpan(e, m) {
  const keys = Math.max(0, (Number(e.totalKeystrokes) || 0) - m.keys);
  const okNow = (Number(e.correctKeys) || 0) - (Number(e.autoCorrect) || 0);
  const ok = Math.max(0, okNow - m.ok);
  const chars = Math.max(0, (Number(e.correctChars) || 0) - m.chars);
  const secsNow = Math.max(0, Math.floor(((e._pauseAt || e.now()) - e.startTs) / 1000));
  const secs = Math.max(0, secsNow - m.secs);
  const acc = keys > 0 ? Math.max(0, Math.min(100, (ok / keys) * 100)) : 0;
  const suspect = secs > 0 && (chars / 5) / (secs / 60) > FLAG_WPM;
  return { keys, ok, okNow, chars, secs, secsNow, acc, suspect };
}
function meterTick() {
  const e = engine;
  if (!e || !e.running || e.finished || !e.startTs || !savingOn()) return;
  const m = meterOf(e);
  if (m.closed) return;
  const r = readLog(e.keylog, m.next);
  if (r.ms < PIECE_MS) return;
  const sp = meterSpan(e, m);
  if (!sp.suspect) sendRecord({ outcome: "piece", ...meterInfo(), chars: sp.chars, keys: sp.keys, seconds: sp.secs, active: r.ms / 1000 });
  const piece = reportService({ activeMs: r.ms, acc: sp.acc, keys: sp.keys, suspect: sp.suspect, even: r.even, run: false, profileId: runProfileId || undefined });
  /* The points the pieces earned, kept with the run when it is saved (release 349). */
  m.pts = (m.pts || 0) + (piece && piece.b && !piece.b.why ? Math.max(0, Math.round(Number(piece.b.points) || 0)) : 0);
  Object.assign(m, { next: r.next, ms: m.ms + r.ms, chars: Number(e.correctChars) || 0, keys: Number(e.totalKeystrokes) || 0, ok: sp.okNow, secs: sp.secsNow });
}
setInterval(meterTick, 60000);
/* A run that ends as no run: begun again ("restart"), or left with the
   page ("time"). Its active time since the last piece is reported. */
function meterLeave(outcome) {
  const e = engine;
  if (!e || !e.running || e.finished || !e.startTs || !savingOn()) return;
  const m = meterOf(e);
  if (m.closed) return;
  m.closed = true;
  const r = readLog(e.keylog, m.next);
  const sp = meterSpan(e, m);
  if (!sp.suspect) sendRecord({ outcome, active: r.ms / 1000 });
  else if (outcome === "restart") sendRecord({ outcome });
  if (r.ms > 0) reportService({ activeMs: r.ms, acc: sp.acc, keys: sp.keys, suspect: sp.suspect, even: r.even, run: true, profileId: runProfileId || undefined });
}
addEventListener("pagehide", () => { if (engine && engine.host && engine.host.dataset.state === "running") meterLeave("time"); });
/* A finished run's active time, once: the pieces sent and the rest of
   its log. Kept on the result for the recorder (`activeMs`) and for
   what handleFinish sends (`_meter`). */
function meterFinish(result) {
  if (result._meter) return;
  const m = meterOf(engine) || { next: 0, ms: 0, chars: 0, keys: 0, ok: 0, secs: 0 };
  const rest = m.closed ? { ms: 0, even: false, keys: 0 } : readLog(result.keylog, m.next);
  m.closed = true;
  result._meter = { rest, sent: { ...m } };
  result.activeMs = m.ms + rest.ms;
}
/* A finished (or failed) run's rest, to Service, and for a failed run
   to site totals too (a finished run's record goes with its numbers,
   below). Once a run. */
function reportRunTime(result, { failed = false } = {}) {
  if (!result._meter || result._serviceDone) return;
  result._serviceDone = true;
  const { rest, sent } = result._meter;
  const keys = Math.max(0, (Number(result.chars) || 0) - (sent.keys || 0));
  const okAll = Math.round(((Number(result.accuracy) || 0) / 100) * (Number(result.chars) || 0));
  const ok = Math.max(0, okAll - (sent.ok || 0));
  /* The rest's own accuracy when pieces went before it; the run's own
     otherwise, as the card shows it. */
  const acc = sent.keys > 0 ? (keys > 0 ? (ok / keys) * 100 : 0) : Number(result.accuracy) || 0;
  if (failed && !result.suspect && rest.ms > 0) sendRecord({ outcome: "time", active: rest.ms / 1000 });
  if (!(rest.ms > 0)) { if (!failed && result._runId) markRunPoints(result._runId, sent.pts || 0, runProfileId || undefined); return; }
  /* A saved run keeps its points with it (release 349): this part's and its pieces'. */
  const got = reportService({ activeMs: rest.ms, acc, keys, suspect: !!result.suspect, even: !!rest.even || !!result.uncounted, run: true, profileId: runProfileId || undefined, runId: failed ? "" : result._runId || "", sentPts: sent.pts || 0 });
  result._service = got.b;
  result._serviceLine = failed ? null : got.line;
  result._serviceText = failed ? null : got.text;
  /* The numbers behind them, for the card's one earned line. */
  result._servicePoints = failed || !got.text || !got.b || got.b.why ? 0 : Math.max(0, Math.round(Number(got.b.points) || 0));
  result._milestoneCoins = failed ? 0 : got.coins || 0;
  /* The week's and all time's points after the run, for the Earned
     section's service tally (release 346). */
  result._serviceWeek = failed ? null : got.week;
  result._serviceAll = failed ? null : got.all;
}

function sameTarget(a, b) {
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((s, i) => s === b[i]);
  }
  return typeof a === "string" && a === b;
}

/* Punctuation and numbers for the two plain word tests: the ones in
   force for this visit. */
function extrasNow() {
  const cfg = testConfig(getActive() || profile);
  return {
    punctuation: urlExtras.punctuation != null ? urlExtras.punctuation : !!cfg.punctuation,
    numbers: urlExtras.numbers != null ? urlExtras.numbers : !!cfg.numbers,
  };
}
function decorated(text) {
  const x = extrasNow();
  if (!x.punctuation && !x.numbers) return text;
  return decorate(String(text).split(" "), { punctuation: x.punctuation, numbers: x.numbers, lang: listLang() }).join(" ");
}

/* Today's daily text for the address's ?daily= (release 59), loaded only
   when an address asks for it, so no other run downloads the frozen
   words: { board, text, label }, or null for a board that is not a daily
   one, or words that would not load. */
async function dailyTextNow(v) {
  try {
    const crowdRules = await import("../engine/crowd.js");
    const board = crowdRules.dailyParamBoard(v);
    if (!board) return null;
    const lang = crowdRules.dailyLang(board);
    if (lang !== "en") {
      const rk = await import("../engine/ranked.js");
      if (!rk.hasRankedWords(lang)) rk.useRankedWords(lang, (await import(`../engine/ranked-words/${lang}.js`)).default);
    }
    const text = crowdRules.dailyTextFor(board, new Date().toISOString().slice(0, 10));
    return text ? { board, text, label: crowdRules.dailyLabel(board) } : null;
  } catch (err) {
    console.warn("[daily]", err);
    return null;
  }
}

/* The weekly hour's text (release 63; engine/hour.js, lb/hour.js) for
   the address's ?hour=1: while the hour is open, the account service
   gives its seed to anyone, and the text is built here from it, the very
   words of the hour's ranked run. Asked once a page; null outside the
   hour, in a build without accounts, or with no answer, and the run is
   then an ordinary timed test. */
let hourTextAsked = null;
function hourTextNow() {
  if (!hourTextAsked) {
    hourTextAsked = (async () => {
      if (!document.querySelector('meta[name="gt-api"]')) return null;
      try {
        const [lb, rk] = await Promise.all([import("../net/lb-api.js"), import("../engine/ranked.js")]);
        const d = await lb.getHour();
        return d && d.state === "open" && rk.isSeed(d.seed) ? rk.rankedText("hour", d.seed) : null;
      } catch (err) {
        console.warn("[hour]", err);
        return null;
      }
    })();
  }
  return hourTextAsked;
}
const HOUR_LABEL = "Weekly hour text";

async function buildText() {
  /* Which text this run types, for coming back to the spot where it
     stops (engine/resume-spot.js). Set below for a book page or
     paragraph and a poem or parable by its id; null for the rest. */
  state._spotKey = null;
  state._spotFull = null;
  state._spotFullLen = 0;
  state._resumeFrom = 0;
  state._skipBefore = 0;
  state._typedBeforeIds = [];
  state._spotSaved = 0;
  state._spotResumed = false;
  state._spotJoins = null;
  /* "Repeat test": the identical text again, with everything that
     describes it (title, page, part) left exactly as it is, which
     is why this sits above the resets below. One use only. */
  if (state._repeatTarget != null) {
    const again = state._repeatTarget;
    state._repeatTarget = null;
    /* The same words keep the modifiers that made them; a change of view
       or layout made since (the Modifiers dialog, before the run began)
       applies to them. */
    {
      const madeBy = (state._mods || []).filter((id) => (modifierById(id) || {}).kind === "words");
      state._modSet = modsNow();
      const now = plainTest() ? activeIds(state._modSet, state.mode).filter((id) => (modifierById(id) || {}).kind !== "words") : [];
      state._mods = cleanOn([...madeBy, ...now]);
    }
    /* Repeat (ttRepeat) makes this run the same words again, which sets
       no best (engine/test-rules.js). A change of display (tape) keeps
       the words of a run not yet begun, and whatever that run was. */
    if (state._repeatAsked) state._isRepeat = true;
    state._repeatAsked = false;
    return again;
  }
  /* A fresh text: not a repeat, and not word practice until the branch
     below says so. */
  state._isRepeat = false;
  /* The test modifiers this run is typed under (engine/modifiers.js):
     those in force that change a test of this mode, and only for a
     test from the mode bar. A Repeat, above, keeps the run's. */
  state._modSet = modsNow();
  state._mods = plainTest() ? activeIds(state._modSet, state.mode) : [];
  state._repeatAsked = false;
  state._wordPractice = false;
  /* Which word practice this is, kept on the run (release 497): "missed",
     "slow", "mixups" or "review". */
  state._practiceKind = "";
  /* The daily text (release 59), set below when the address asks for it. */
  state._dailyText = null;
  state._dailyLabel = null;
  /* The weekly hour's text, unranked (release 63), set below likewise. */
  state._hourText = false;
  /* The extras this text was drawn with ("p", "n", "pn" or ""), kept
     with the run; set below for the two tests that use them. */
  state._extras = "";
  // Clear stale per-source metadata before resolving a fresh target.
  // _customMeta + _customTitle are only repopulated inside the
  // corpus-mode branches (quote/custom/idiom/parable/poem/book);
  // without this reset, switching from a corpus mode to a plain
  // mode (time/words/zen/adaptive) would carry the previous
  // attribution title forward and renderAttributionHeader would
  // keep showing it. Same for the book-specific page metadata.
  state._customMeta = null;
  state._customTitle = null;
  state._customLessonId = null;
  state._pageParaIds = null;
  state._pageParaEnds = null;
  state._totalPages = null;
  state._bookTitle = null;
  state._bookAlone = null;
  state._bookAuthor = null;

  /* "Practice missed words" / "Practice slow words": a short run built
     from the last result, handed over by startWordPractice(). Below the
     resets, so it carries no title or source from the text it came
     out of. One use only. */
  if (state._oneShotText) {
    const text = state._oneShotText;
    state._oneShotText = null;
    state._mods = [];
    /* Practice, though it runs as a word test: its words are the ones
       this person just missed, so it sets no test best. */
    state._wordPractice = true;
    state._practiceKind = "missed";
    return text;
  }

  /* Previous text, or Next text after one (ttTextStep, textHist): a text
     of this visit again, with what describes it. One use only. */
  if (state._histPick) {
    const h = state._histPick;
    state._histPick = null;
    state._histUsed = true;
    Object.assign(state, h.meta);
    return h.target;
  }

  /* Practice these, from Stats' slow words (release 256): a short run of
     the words you pause before, the slowest most often, typed as word
     practice, so it sets no best. Once for the address. */
  if (params.get("practice") === "slow" && !state._slowPracticeDone) {
    state._slowPracticeDone = true;
    const list = slowPracticeWords();
    if (list.length) {
      const text = practiceTextFrom(list);
      state.mode = "words";
      state._mods = [];
      state._wordPractice = true;
      state._practiceKind = "slow";
      state.words = text.split(" ").length;
      return text;
    }
  }

  /* Drills from your own mistakes (release 260; engine/confusions.js):
     /practice/?practice=confusions&pairs=rt,ei, from Stats or the
     results card, the pairs of keys you mix up, in contrast and in
     words that hold both, typed as word practice, so it sets no best.
     The text is seeded from the address, so a restart brings the same
     run back; a choice in the test bar drops it with the address. */
  if (params.get("practice") === "confusions") {
    const text = await confusionText(params.get("pairs"));
    if (text) {
      state.mode = "words";
      state._mods = [];
      state._wordPractice = true;
      state._practiceKind = "mixups";
      state.words = text.split(" ").length;
      return text;
    }
  }

  /* A review lesson (release 247; engine/course.js, REVIEW_EVERY): the
     keys taught up to the lesson it follows, with about half the words
     holding one of this person's weakest among them (engine/weak-keys.js),
     typed as word practice, so it sets no best and passes no lesson. */
  if (state._reviewAfter != null) {
    const [all, order] = await Promise.all([loadLessons(), loadCourseOrder()]);
    state._course = order;
    const taught = keysTaughtBy(state._reviewAfter, all, order);
    const weak = weakestKeys(model.perKey, { allowed: taught, layout: state.layout, max: 4 }).map((r) => r.ch);
    const text = reviewText(taught, await loadWordlist("en-1k"), weak);
    if (text) {
      state.mode = "words";
      state._mods = [];
      state._wordPractice = true;
      state._practiceKind = "review";
      state.words = text.split(" ").length;
      return text;
    }
    state._reviewAfter = null;
  }

  /* The daily text (release 59; engine/crowd.js): today's 50 words of a
     daily board, the same for everyone and the very words its ranked
     run has today, typed as an ordinary run under the person's own
     settings, from /practice/?mode=words&words=50&lang=en-1k&daily=1 (or
     daily=<a language's daily board>). It needs no account: the words
     are built in this browser from the date. It sets no personal best,
     since one fixed text typed again and again is a rehearsed run, and
     a choice in the test bar drops it with the address. */
  if (params.has("daily") && state.mode === "words" && !challengeId) {
    const daily = await dailyTextNow(params.get("daily"));
    if (daily) {
      state._dailyText = daily.board;
      state._dailyLabel = daily.label;
      state._mods = [];
      state.words = daily.text.split(" ").length;
      return daily.text;
    }
  }

  /* The weekly hour's text, unranked (release 63): the 60 seconds of
     text everyone types this hour, from /practice/?mode=time&duration=60&hour=1,
     under the person's own settings. It is ranked only from the Weekly
     hour page, signed in; here it sets no personal best, since everyone
     types the same words all hour, and a choice in the test bar drops it
     with the address. Outside the hour it is an ordinary timed test. */
  if (params.get("hour") === "1" && state.mode === "time" && !challengeId) {
    const text = await hourTextNow();
    if (text) {
      state._hourText = true;
      state._mods = [];
      state.duration = 60;
      return text;
    }
  }

  // Resolve the challenge first — it overrides mode + source.
  if (challengeId && !activeChallenge) {
    const all = await loadChallenges();
    /* An old id opens the recipe it became (engine/catalog.js). */
    activeChallenge = all.find((c) => c.id === resolveChallengeId(challengeId)) || null;
    if (activeChallenge) {
      state.mode = activeChallenge.mode || state.mode;
      if (activeChallenge.durationSec) state.duration = activeChallenge.durationSec;
      if (activeChallenge.words) state.words = activeChallenge.words;
    }
  }
  if (activeChallenge) {
    const src = activeChallenge.source || {};
    /* Words in the language chosen in the test bar, for a challenge whose
       words are not a list of its own. */
    const lm = /^([a-z]{2})-/.exec(state.language || "");
    let wordlist = null, pangrams;
    for (const id of sourceLists(src, lm ? lm[1] : "en")) {
      try { wordlist = await loadWordlist(id); break; } catch (e) { console.warn("[challenge] list", id, e); }
    }
    /* Your keys: the words the adaptive picker chooses for the keys this
       profile types slowest or misses most (engine/wordpicker.js). */
    if (src.type === "yours" && wordlist) {
      state._challengePool = null;
      return buildPicker(wordlist, model).next(sourceCount(activeChallenge));
    }
    try {
      if (src.type === "pangrams") pangrams = await (await fetch("/data/pangrams.json")).json();
    } catch {}
    /* A timed challenge streams more words as the cursor nears the end,
       as a timed test does, so "60 seconds" is always 60 seconds. */
    state._challengePool = streamPool(activeChallenge, wordlist);
    return buildSourceText(src, { wordlist, pangrams, count: sourceCount(activeChallenge) });
  }
  if (state.mode === "quote") {
    /* A test types one quote, read from its own small file
       (engine/quotes.js); the whole list is loaded only for your
       favorites, a collection or a tag, which choose among many. */
    const all = params.get("collection") || state.quote === "favorites" || state.quoteTag ? await loadQuotes() : null;
    /* A quote taken off the site (engine/gone-quotes.js) leaves the
       trail of this tab, so Previous and Next never land on it. */
    if (quoteTrail.ids.length) { const gone = await goneQuoteIds(); pruneQuoteTrail((id) => !gone.has(id)); }
    let q;
    /* Previous quote or Next quote (ttQuoteStep): a quote of this visit,
       by its id, whatever the address or the length chosen. */
    /* Whichever way the quote comes, it may be the text of the year. */
    loadYearTexts();
    const fromTrail = state._quoteFromTrail || null;
    state._quoteFromTrail = null;
    if (fromTrail) q = await quoteById(fromTrail);
    /* A quote chosen in Search quotes (pages/quote-search.js): typed at
       once, and it joins the trail like one drawn fresh. */
    const searched = state._quotePick || null;
    state._quotePick = null;
    if (!q && searched) q = await quoteById(searched);
    /* The quote the early script drew before this module loaded (today's,
       one by its id, or one of the chosen length, picked there), when it
       answers this same choice: the test types the quote on screen. */
    const early = window.__ttFirst && window.__ttFirst.variant === "quote" ? window.__ttFirst : null;
    const sel = params.get("qid") ? "id" : state.quote;
    if (!q && early && early.sel === sel && (sel !== "id" || early.qid === params.get("qid")) && !params.get("collection") && sel !== "favorites") {
      const hit = await quoteById(early.qid);
      /* Tidied the way todaysQuote and pickQuote tidy theirs; a quote by
         its id, or one picked from the whole list, stands as stored. */
      const tidied = sel !== "id";
      if (hit) q = tidied ? normalizeQuote(hit) : hit;
    }
    if (q) {
      // Adopted, or taken from the trail: nothing to pick.
    } else if (params.get("qid")) {
      q = await quoteById(params.get("qid"));
      /* A link to a quote taken off the site: say so plainly, and type
         another (the fallback below picks one). */
      if (!q && (await goneQuoteIds()).has(params.get("qid"))) toast("What that link opened is no longer on the site, so here is another one.");
    } else if (params.get("collection")) {
      /* The older address, a collection's quotes in turn (before release
         44, Type collection opened it; an address kept from then still
         works). Type in order now goes from entry to entry instead
         (collectionStep, below). */
      const { collectionQuoteIds, getActiveIndex, advanceActiveIndex, setActiveCollection } = await import("../engine/collections.js");
      const collId = params.get("collection");
      // Activate the collection if it's not already active.
      const cur = (function(){ try { return JSON.parse(localStorage.getItem("tt:active-collection") || "null"); } catch { return null; } })();
      if (cur !== collId) setActiveCollection(collId);
      /* Only the quotes still on the site: one taken off since it was
         added is passed over (the quotes page lets it go). */
      const live = collectionQuoteIds(collId).filter((id) => all.some((x) => x.id === id));
      if (live.length) {
        const idx = getActiveIndex();
        const qid = live[idx % live.length];
        q = all.find((x) => x.id === qid);
        // Pre-advance for next session.
        advanceActiveIndex();
      }
    } else if (state.quote === "favorites") {
      /* "My favourite quotes" (M9): a random one of the quotes this
         profile has favourited, never the one just typed when there is
         another. With none favourited yet, any quote, and the person is
         told why, rather than an empty surface. */
      const { favoriteIds } = await import("../engine/social.js");
      const ids = new Set(favoriteIds(getActive()));
      const pool = all.filter((x) => ids.has(x.id));
      const lastId = (state._lastCorpusId && state._lastCorpusId.quote) || null;
      q = pool.length ? pickQuote(pool, "all", "", lastId) : null;
      if (!pool.length) toast("You have no favorite quotes yet, so this one is picked at random. Add favorites in the reader, under a quote, or on its results card.");
    } else {
      // Non-daily quote mode (length bucket / tag): re-pick on every
      // restart and ALSO skip the previously-served quote so Next
      // test reliably produces a different one. pickQuote already
      // accepts an exclude-id arg; we feed it state._lastCorpusId.quote.
      const lastId = (state._lastCorpusId && state._lastCorpusId.quote) || null;
      q = state.quote === "daily"
        ? await todaysQuote()
        : all ? pickQuote(all, state.quote, state.quoteTag || "", lastId) : await randomQuote(state.quote, lastId);
    }
    // Fallback: if no quote resolved (qid not found, daily empty,
    // pickQuote miss), grab any quote from the corpus.
    if (!q && all && all.length) {
      const lastId = state._lastCorpusId && state._lastCorpusId.quote;
      const pool = all.length > 1 && lastId ? all.filter((x) => x.id !== lastId) : all;
      q = pool[Math.floor(Math.random() * pool.length)];
    } else if (!q) {
      q = await randomQuote("random", state._lastCorpusId && state._lastCorpusId.quote);
    }
    // Remember which quote we just served so the next pick can
    // explicitly skip it.
    if (q && q.id) {
      state._lastCorpusId = state._lastCorpusId || {};
      state._lastCorpusId.quote = q.id;
      /* A quote drawn fresh joins the trail of this visit; one reached
         by Previous or Next is already in it. */
      if (!fromTrail) noteQuote(q.id);
    }
    if (q) {
      // Stash meta so the attribution header can render — author,
      // year, source/work as available from the quote record. The
      // sourceId is required to record corpus-item completion when
      // the session finishes cleanly.
      state._customMeta = {
        kind: "quote",
        sourceId: q.id || null,
        author: q.author || null,
        year: q.year || null,
        source: q.source || null,
        sourceKind: q.sourceKind || null,
      };
    }
    /* Where it was found, for the results card's Source row: the file
       comes while the quote is typed. */
    if (q) loadQuoteSources();
    /* A quote from verse keeps its lines (plans/copy.md, Typography):
       typed as a poem is, one block per line, a space between lines. */
    const qt = q ? (/\n/.test(q.text) ? quoteToTarget(q.text) : q.text) : "the quick brown fox jumps over the lazy dog";
    /* A quote by its id keeps the spot where it was left, as a poem
       does; one picked at random has no place to come back to. */
    return q && q.id && params.get("qid") === q.id ? resumeAt(spotKey({ kind: "quote", id: q.id }), qt) : qt;
  }
  /* Dialogue (release 82; every exchange since release 266): one
     passage of spoken lines from a book or a short story on the site, of
     the length chosen (engine/dialogue.js), its words read from the
     work's own text. One by its id (?did=) when the address names it;
     otherwise one by the fair pick (a work first, then a passage in it),
     never the one just typed. The early script (typing-shell.njk) may
     have drawn one already, the one early-data.njk picked: the test
     types that one. */
  if (state.mode === "dialogue") {
    const lastId = (state._lastCorpusId && state._lastCorpusId.dialogue) || null;
    /* The early script's passage is still on its way (its work's text is
       fetched in three steps): wait for it, a moment at most, and type that
       one. Picking another here would let the early script draw its own a
       moment later, and the text would change under the reader's eyes. */
    if (!(window.__ttFirst && window.__ttFirst.variant === "dialogue") && window.__ttDialogue && window.__ttWait && !window.__ttBooted) {
      await Promise.race([window.__ttWait, new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
    }
    const early = window.__ttFirst && window.__ttFirst.variant === "dialogue" ? window.__ttFirst : null;
    const did = params.get("did");
    let d = null;
    if (early && (did ? early.sel === "id" : early.sel === state.dialogue)) d = await dialogueById(early.did);
    if (!d && did) {
      d = await dialogueById(did);
      if (!d) toast("What that link opened is no longer on the site, so here is another one.");
    }
    if (!d) d = await randomDialogue(state.dialogue, lastId);
    if (!d) {
      state._customMeta = null;
      toast("The dialogue passages did not load. Check your connection, then press Restart.");
      return "the quick brown fox jumps over the lazy dog";
    }
    state._lastCorpusId = state._lastCorpusId || {};
    state._lastCorpusId.dialogue = d.id;
    /* The caption names the author and the work, as a quote's does; the
       results card's Source row gives the chapter and the link to the
       place in the reader (sourceCreditLines). */
    state._customMeta = {
      kind: "dialogue",
      sourceId: d.id,
      author: d.author || null,
      source: d.title || null,
      slug: d.slug,
      workKind: d.kind,
      ch: d.ch,
      chapter: d.chapter || "",
      page: d.page,
      /* A long exchange is typed in parts (release 266): which part this
         is, and the next one's id. */
      part: d.part || 1,
      parts: d.parts || 1,
      nextId: d.nextId || "",
    };
    state._dialogueLen = dialogueBucket(d.text);
    /* Each speech its own paragraph, crossed with one typed space, as a
       book's page is typed. */
    return d.text.length > 1 ? d.text.slice() : d.text[0];
  }
  /* Dictionary (release 90): one entry of Webster's Revised Unabridged
     Dictionary (1913), typed as one line, "lucid (adj.): Shining;
     bright; resplendent." (engine/dictionary.js). By its id (?wid=)
     when the address names one; today's word, the same for everyone by
     the UTC day; a word missed before that is due again, on this
     device's schedule; or one of the length at random, never the one
     just typed. The early script (typing-shell.njk) may have drawn one
     already, from the file early-data.njk asked for: the test types
     that one. */
  if (state.mode === "dictionary") {
    const lastId = (state._lastCorpusId && state._lastCorpusId.dictionary) || null;
    const early = window.__ttFirst && window.__ttFirst.variant === "dictionary" ? window.__ttFirst : null;
    const wid = params.get("wid");
    const sel = state.dictionary;
    let d = null, review = false;
    if (early && (wid ? early.wid === wid : early.sel === sel)) { d = await dictionaryById(early.wid); review = !!(d && early.review); }
    if (!d && wid) {
      d = await dictionaryById(wid);
      if (!d) toast("What that link opened is no longer on the site, so here is another one.");
    }
    if (!d && !wid && sel === "today") d = await wordOfTheDay();
    if (!d && !wid && sel !== "today") {
      /* The schedule is the profile's since release 249 (dictionary-review.js). */
      for (const id of dueReviews(sel, Date.now(), reviewStore())) {
        if (id === lastId) continue;
        d = await dictionaryById(id);
        if (d) { review = true; break; }
      }
    }
    if (!d) d = await randomDictionary(sel === "today" ? "any" : sel, lastId);
    if (!d) {
      state._customMeta = null;
      toast("The dictionary did not load. Check your connection, then press Restart.");
      return "the quick brown fox jumps over the lazy dog";
    }
    state._lastCorpusId = state._lastCorpusId || {};
    state._lastCorpusId.dictionary = d.id;
    /* The caption names the dictionary, and says when the word is
       today's or one missed before; the results card's Source row
       credits the edition (sourceCreditLines). */
    state._customMeta = {
      kind: "dictionary",
      sourceId: d.id,
      author: null,
      source: DICTIONARY_CREDIT,
      word: d.w,
      today: !wid && sel === "today",
      review,
    };
    state._dictionaryLen = dictionaryBucket(d);
    /* Typed from the dictionary's A to Z page (release 233): the entry
       after this one in that order, looked up while the run goes on, for
       Next word and for moving on by itself. */
    state._dictNext = null;
    if (wid && d.id === wid && params.get("from") === "dictionary") {
      const at = d.id;
      dictionaryAfter(at, dictionaryView()).then((v) => { if (state._customMeta && state._customMeta.sourceId === at) state._dictNext = v; }).catch(() => {});
    }
    return dictionaryLine(d);
  }
  // Random idiom / poem modes -- pick from the public-domain
  // corpus and surface as a typing session with attribution.
  // pickFresh excludes the previously-shown item (state._lastCorpusId)
  // when the pool has more than one entry, so "Next test" actually
  // shows a different one instead of a repeat by Math.random() coincidence.
  /* poemToLines lives in engine/piece-target.js now, because the /r/
     page has to rebuild the same string from the same poem to read a
     shared run back against it. */


  /* Split an imported text into paragraph blocks.

     User-uploaded text used to be handed to the renderer as one string
     with its newlines still in it. The renderer's string path makes a
     typeable character out of every character it is given, so each
     newline became a glyph no key could satisfy: space scored a miss,
     Enter did nothing, and the break sat inline instead of breaking the
     line. On the Alice sample that cost an error at the chapter title
     and one at every paragraph after it.

     Books, poems and parables already avoid this by handing over an
     ARRAY -- the renderer then builds real paragraph blocks joined by a
     hidden separator that is typed as a single space. This routes
     imported text through that same path.

     A single newline inside a paragraph is a wrap in the source file,
     not an intended break, so it collapses to a space; blank lines
     separate paragraphs. */
  function textToParagraphs(text) {
    if (!text) return text;
    // Run the same normalization the importer does. sanitize() already
    // did this for anything saved since it landed, but a book imported
    // BEFORE it is still sitting in IndexedDB full of non-breaking
    // spaces and hyphen-broken words. Doing it here too repairs those
    // in place, so nobody has to re-import a 600-page PDF to get a
    // typeable target.
    const paras = customText.normalizeTypeable(text)
      .replace(/\r\n?/g, "\n")
      .split(/\n[ \t]*\n+/)
      .map((b) => b.replace(/\n/g, " ").replace(/[ \t]{2,}/g, " ").trim())
      .filter(Boolean);
    if (paras.length > 1) return paras;
    // One block: hand back a plain string, and make sure no stray
    // newline survives to become an untypeable glyph.
    return paras[0] || customText.normalizeTypeable(text).replace(/\s+/g, " ").trim();
  }

  function pickFresh(all, kind) {
    if (!all || !all.length) return null;
    const lastId = state._lastCorpusId && state._lastCorpusId[kind];
    const pool = (all.length > 1 && lastId)
      ? all.filter((x) => x.id !== lastId)
      : all;
    const item = pool[Math.floor(Math.random() * pool.length)];
    if (item && item.id) {
      state._lastCorpusId = state._lastCorpusId || {};
      state._lastCorpusId[kind] = item.id;
    }
    return item;
  }
  /* A deep link pins one item by its public id: /idioms/<id>/ and
     /poetry/<id>/ and /parables/<id>/ all send the reader here with
     ?iid= / ?pid=. An id that no longer exists in the corpus (a piece
     was pulled, or somebody typed it by hand) falls back to a fresh
     pick rather than to an empty typing surface. Pinning also records
     the item as "last seen" so the next fresh pick excludes it. */
  function pinOrFresh(all, kind, pinnedId) {
    if (pinnedId && Array.isArray(all)) {
      /* `was`: a poem that was listed twice keeps the other's id. */
      const hit = all.find((x) => x && x.id === pinnedId) || all.find((x) => x && Array.isArray(x.was) && x.was.includes(pinnedId));
      if (hit) {
        state._lastCorpusId = state._lastCorpusId || {};
        state._lastCorpusId[kind] = hit.id;
        return hit;
      }
    }
    return pickFresh(all, kind);
  }
  /* The modes on /modes/ (release 114 on): one round of the mode. */
  if (isPuzzleMode(state.mode) && !puzzle) { state._missingText = "This did not load. Check your connection and reload the page."; return null; }
  if (puzzle && puzzle.owns(state.mode)) {
    state._missingText = "";
    const text = await puzzle.text();
    /* A letter or a myth (release 262) names itself over the text and
       its writer and edition under it, as a poem does, and a run typed
       to its end marks it typed on its list (corpusProgress, below). */
    const round = puzzle.round;
    if (round && round.meta && puzzle.kind && puzzle.kind.pd) state._customMeta = { ...round.meta };
    /* A long text typed from a spot, or back to where it was left (the
       reader's Type this, a list's address with ?pz=): as a poem is. */
    if (round && LONG_PD_MODES.has(state.mode) && params.get("pz") === round.id) {
      const cut = resumeAt(spotKey({ kind: state.mode, id: round.id }), text);
      /* A recipe's ingredients sit close together (the text's own marks). */
      return text && text.joins && cut !== text ? withLineJoins(cut, Array.from(text.joins)) : cut;
    }
    return text;
  }
  if (state.mode === "idiom") {
    try {
      const res = await fetch("/data/idioms.json", { cache: "default" });
      const all = await res.json();
      const item = pinOrFresh(all, "idiom", params.get("iid"));
      if (item) {
        state._customMeta = {
          kind: "idiom",
          sourceId: item.id || null,
          // No "source" field for idioms -- the renderer would
          // print "from <source>" which doesn't make sense for an
          // idiom. The meaning shows below via the meaning slot.
          meaning: item.meaning || null,
        };
        state._customTitle = item.text;
        return params.get("iid") === item.id ? resumeAt(spotKey({ kind: "idiom", id: item.id }), item.text) : item.text;
      }
    } catch {}
    return "the early bird catches the worm";
  }
  if (state.mode === "poem") {
    try {
      /* A poem from the shared files (engine/poem-store.js), a part at a
         time when it is long: the part the address names, or the one
         that holds the spot it names, or the one left last time. */
      const pid = params.get("pid"), store = await import("../engine/poem-store.js");
      let item = null;
      if (store.gonePoem(pid)) { location.replace(store.poemMovedTo(pid)); return await new Promise(() => {}); }
      if (store.isShared(pid)) {
        const whole = await store.poemById(pid);
        if (whole && whole.parts && !params.get("part") && startAt && startAt.key === spotKey({ kind: "poem", id: pid })) {
          const spot = store.partAt(whole, startAt.at);
          params.set("part", String(spot.part));
          startAt = spot.at > 0 ? { ...startAt, key: spotKey({ kind: "poem", id: store.partId(pid, spot.part) }), at: spot.at } : null;
        }
        item = store.partOf(whole, params.get("part") || store.lastPart(pid));
        if (item) { state._lastCorpusId = { ...(state._lastCorpusId || {}), poem: item.id }; if (item.of) store.keepPart(pid, item.part); }
      }
      /* In a child's place a poem drawn at random is from the children's shelf. */
      if (!item && !pid && store.childsPlace()) {
        const shelf = await store.poemFile("on/children").catch(() => []), row = pickFresh(shelf.map((r) => ({ id: r[0] })), "poem");
        item = row && store.partOf(await store.poemById(row.id), 1);
      }
      if (!item) item = pinOrFresh(await store.firstPoems(), "poem", pid);
      /* A pick of a day before the poem was made whole opens as it was
         that day (engine/poem-before.js). */
      const pickDay = /^(\d{4}-\d{2}-\d{2})\./.exec(params.get("pick") || "");
      if (item && pickDay && item.id === params.get("pid")) {
        const [{ poemBefore }, before] = await Promise.all([import("../engine/poem-before.js"), fetch("/data/poetry-before.json", { cache: "default" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
        item = { ...item, ...poemBefore(before, item.id, pickDay[1]) };
      }
      if (item) {
        state._customMeta = {
          kind: "poem",
          sourceId: item.id || null,
          /* Which part of a long poem this is, and how many there are. */
          ...(item.of ? { part: item.part, of: item.of, spot: store.partId(item.id, item.part) } : {}),
          author: item.author || null,
          year: item.year || null,
          source: item.source || null,
        };
        state._customTitle = item.title;
        // Preserve intended line / stanza formatting. Source poems
        // carry newlines that mark line breaks and double-newlines
        // that mark stanza breaks. Splitting the text into an array
        // of lines lets the renderer render each line as its own
        // paragraph block -- visual line breaks land in the right
        // places and the user types a space between lines (same
        // mechanic as inter-paragraph spaces in book mode).
        const lines = poemToLines(item.text);
        return params.get("pid") === item.id || (item.was || []).includes(params.get("pid")) ? resumeAt(spotKey({ kind: "poem", id: store.partId(item.id, item.part || 1) }), lines) : lines;
      }
    } catch {}
    return "Hope is the thing with feathers";
  }
  /* Parables became a real engine mode here. Until now a parable was
     typed only by saving a throwaway copy of it into the user's own
     custom texts -- which put a piece of public-domain text into their
     storage every time they clicked Type, and made the URL a local id
     that means nothing on another device. ?mode=parable&pid=<id> is
     resolvable from repo data alone, so /parables/<id>/ can link
     straight to it. */
  if (state.mode === "parable") {
    try {
      const res = await fetch("/data/parables.json", { cache: "default" });
      const all = await res.json();
      const item = pinOrFresh(all, "parable", params.get("pid"));
      if (item) {
        state._customMeta = {
          kind: "parable",
          sourceId: item.id || null,
          title: item.title || null,
          source: item.source || null,
          credit: item.credit || null,
          sourceYear: item.year || null,
          // The moral is rendered as its own centered paragraph by
          // .tt-text[data-kind="parable"] .tt-paragraph:last-child.
          moral: item.moral || null,
          // Whose moral it is, when not the text's own edition's.
          moralSource: item.moralSource || null,
          // When its typed text last changed (engine/stale-marks.js).
          changed: item.changed || null,
        };
        state._customTitle = item.title;
        // Two paragraphs when there is a moral -- the renderer turns
        // an array into paragraph blocks and the engine joins them
        // with one typed space, exactly as the custom-text route did.
        // A parable with no moral stays one block.
        const parts = parableParts(item.text, item.moral);
        return params.get("pid") === item.id ? resumeAt(spotKey({ kind: "parable", id: item.id }), parts) : parts;
      }
    } catch {}
    return "Slow but steady wins the race.";
  }
  if (state.mode === "custom") {
    /* Its kind, where it is known below (code is always drawn left to right). */
    state._ownKind = null;
    // The bodies live in IndexedDB now (custom-store.js) -- reading
    // localStorage directly here would see the index record only and
    // report every imported book as empty.
    await loadCustomText();
    /* A passage (&cm=p) or Hard words (&cm=h) of a text, named by its id
       alone; the words are read from this browser's store (release 491). */
    if (ownWay()) return await ownWayText();
    const item = customText.getSaved(state.customId) || customText.listSaved()[0];
    if (!item) return "You have no texts of your own yet. Add one under Your texts, then come back.";
    /* A text of yours is read one way, the book reader (release 486).
       The old address, ?mode=custom&custom=<id>&seg=N, which bookmarks,
       pinned lessons and results links still carry, opens part N of the
       text in the reader; with no part named, the text's place. Only the
       word test (&cm=1) and a quote, idiom, parable or poem kept as a
       text stay on this address. */
    const pieceKinds = ["quote", "idiom", "parable", "poem"];
    if (params.get("cm") !== "1" && !(item.meta && pieceKinds.indexOf(item.meta.kind) !== -1)) {
      const to = await readerAddressOf(item);
      if (to) { location.replace(to); await new Promise(() => {}); }
      return "This text could not be read back from this browser's storage. Import it again under Your texts.";
    }
    const segments = await customText.getSegments(item.id);
    if (!segments.length) return "This text could not be read back from this browser's storage. Import it again under Your texts.";
    // Stash meta + title so renderAttributionHeader can paint
    // author/year/source above the typing surface.
    state._customTitle = item.title;
    state._customMeta = item.meta || null;
    state._ownKind = ownKindOf(item);
    /* A word test built from this text (repeat / random / shuffle, with
       a limit and an optional filter; see buildPlayText). Returned
       before anything below so it is not a read of the text: it moves no
       place, is not counted toward a pinned lesson, and the results card
       offers "Next test" (a fresh draw) after it. state.mode stays
       "custom", which is what keeps every word of it out of analytics. */
    state._timeLimitSec = 0;
    if (params.get("cm") === "1") {
      const built = customText.buildPlayText(segments, item.play);
      if (built.error) return "This text's word filter is not valid. Fix it under Your texts.";
      if (!built.text) return "No words in this text match its filter. Change the filter under Your texts.";
      state._timeLimitSec = built.timeSec;
      return built.text;
    }
    /* A text pinned as a lesson is tracked like one: its sessions are
       recorded against a lesson id, so it gets a WPM history, a mastery
       state and its own panel on the stats page. Pinning and resuming
       already worked; being counted as a lesson did not.

       Namespaced so it can never collide with the curriculum.
       achievements.js counts lessonBests[<n>] for numeric n only and
       must not start counting someone's imported novel toward "finish
       every lesson". nav.js reads the same numeric keys for the menus'
       Next lesson. */
    state._customLessonId = item.forLesson ? "custom:" + item.id : null;
    // Corpus content (quote / idiom / parable / poem) was stored
    // through the same chunk() pipeline as user-uploaded text, but
    // these are short pieces meant to be typed in full. Concatenate
    // every segment back into one continuous target so the user
    // sees the WHOLE parable / quote / poem on the typing surface.
    const corpusKinds = ["quote","idiom","parable","poem"];
    if (item.meta && corpusKinds.indexOf(item.meta.kind) !== -1) {
      const body = segments.join(item.meta.kind === "poem" ? "\n" : " ").trim();
      // Poems: preserve line/stanza formatting by passing an array
      // of lines instead of one flat string. Each line becomes its
      // own paragraph block in the renderer.
      if (item.meta.kind === "poem") {
        const lines = poemToLines(body);
        if (lines.length > 1) return lines;
        return body;
      }
      // Parables: when a moral exists, render it as its own paragraph
      // (centered, italic) at the end of the body. The renderer
      // accepts an array of paragraph strings; the engine joins them
      // with spaces in the typing target so the user types through
      // both. The visual paragraph break + centering comes from CSS.
      if (item.meta.kind === "parable" && item.meta.moral) {
        return [body, String(item.meta.moral).trim()];
      }
      return body;
    }
    /* Nothing else reaches here: the rest went to the book reader above. */
    return "This text could not be read back from this browser's storage. Import it again under Your texts.";
  }
  if (state.mode === "lesson") {
    /* The lesson's own small file and the course order (2 KB), not the
       whole list of 500 lessons. */
    const [lesson, order] = await Promise.all([getLessonById(state.lessonId), loadCourseOrder()]);
    if (!lesson) return isRetiredLesson(state.lessonId) ? `${RETIRED_LINE} Choose one from the list of lessons.` : "There is no lesson at this address. Choose one from the list of lessons.";
    /* Kept for the lesson header, the "Lesson n passed" strip and the
       Next lesson link, which all go by the course, not the id. */
    state._lesson = lesson;
    state._course = order;
    /* A lesson whose words are made has them drawn already, as a rule,
       or in a moment: the early script asked for them first (typing-
       shell.njk). Those are the ones typed. Once this has made its own,
       the early script draws none. */
    if (!lessonSetsText(lesson) && !window.__ttBooted) {
      if (!window.__ttFirst && window.__ttWait) await Promise.race([window.__ttWait, new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
      const drawn = window.__ttFirst;
      if (drawn && drawn.made && drawn.id === state.lessonId && typeof drawn.target === "string") return drawn.target;
      window.__ttLessonOwn = true;
    }
    return wordsOfLesson(lesson, model, loadWordlist);
  }
  if (state.mode === "book" && state.bookSlug) {
    // Public-domain library — fetch the book's JSON (cached on state
    // so renderResults can compute next-page URLs without a refetch).
    if (!state._book) {
      if (isWiki()) {
        /* A Wikipedia article: the revision this person reads, from this
           device's copy or through the site's relay (wikipedia/client.js),
           as a book: its sections are the chapters. */
        const [, lang, id] = state.bookSlug.split(":");
        const w = await loadWiki();
        let got;
        try {
          got = await w.client.loadArticle(lang, Number(id));
        } catch (e) {
          state._bookMissing = true;
          const kind = e && e.kind;
          if (kind === "offline") return "You are offline, and this article is not on this device yet. Open it again once you are online.";
          if (kind === "missing") return "Wikipedia has no article at this address. Search for another on the Wikipedia page.";
          if (kind === "empty") return "This article has no paragraphs to type here. Search for another on the Wikipedia page.";
          return "Wikipedia cannot be reached through this site right now. Try again later.";
        }
        const a = got.article;
        w.store.noteOpened({ lang, id: a.id || Number(id), title: a.title, key: a.key, rev: a.rev, paras: a.chapters.map((c) => c.paragraphs.length), chars: a.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + String(p.text || "").length, 0), 0) });
        state._wiki = a;
        state._book = { title: a.title, author: "Wikipedia", chapters: a.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs })) };
        state._wikiCredit = w.credit.creditHtml(a).line;
        /* A sign no key types, left as Wikipedia wrote it, is passed over
           while typing (engine/typing-engine.js, autoSkip). */
        state._keyless = (ch) => !w.clean.typeableChar(ch);
      } else if (isSong()) {
        /* A song: its verses from the songs' files, as a book of one
           chapter, or of a few parts for a long ballad. */
        const id = state.bookSlug.slice(5);
        const m = await loadSongs();
        let song;
        try { song = await m.loadSong(id); } catch {
          state._bookMissing = true;
          return "This did not load. Check your connection and reload the page.";
        }
        if (!song) {
          state._bookMissing = true;
          return "There is no song at this address. Choose one from the list of songs.";
        }
        state._song = song;
        state._book = { title: song.title, author: m.songByline(song), chapters: song.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs })) };
      } else if (isEb()) {
        /* An article of the 1911 encyclopedia: its sections as the
           chapters (eb1911/data.js). A sign no key types, a Greek word
           say, is passed over while typing, as in a Wikipedia article. */
        const id = state.bookSlug.slice(3);
        const m = await loadEb();
        let art;
        try { art = await m.loadArticle(id); } catch {
          state._bookMissing = true;
          return "This did not load. Check your connection and reload the page.";
        }
        if (!art) {
          state._bookMissing = true;
          return "There is no article at this address. Choose one from the 1911 encyclopedia.";
        }
        state._eb = art;
        state._book = { title: art.title, author: m.ebByline(art), chapters: art.chapters };
        const { typeableChar } = await import("../wikipedia/clean.js");
        state._keyless = (ch) => !typeableChar(ch);
      } else if (shortKind()) {
        /* A self-talk line or a fact: one paragraph, as a book of one
           chapter. */
        const kind = shortKind();
        const m = await loadShorts();
        let rec;
        try { rec = await m.loadShort(kind, state.bookSlug.slice(kind.length + 1)); } catch {
          state._bookMissing = true;
          return "This did not load. Check your connection and reload the page.";
        }
        if (!rec) {
          state._bookMissing = true;
          return `There is no ${SHORT_NOUN[kind]} at this address. Choose one from the list of ${SHORT_LIST[kind][0]}.`;
        }
        state._short = rec;
        /* The next in the list's order (reader/siblings.js), for Next on
           the results card: a long fact's among the long facts
           (/data/long-facts.json), in the order /facts/ shows them, and
           the list itself after the last. */
        state._shortNext = null;
        const longOne = kind === "fact" && m.isLongId(rec.id);
        fetch(`/data/${longOne ? m.SHORTS.fact.longDir : m.SHORTS[kind].dir}.json`, { cache: "default" }).then((r) => (r.ok ? r.json() : [])).then(async (rows) => {
          const { siblingsOf } = await import("../reader/siblings.js");
          const ids = (Array.isArray(rows) ? rows : []).map((x) => x && x.id).filter(Boolean);
          const sib = siblingsOf(kind, rec.id, ids, (x) => `/practice/?book=${encodeURIComponent(`${kind}:${x}`)}`, null);
          state._shortNext = sib.next ? sib.next.href : null;
        }).catch(() => {});
        state._book = { title: rec.title, author: m.shortByline(kind, rec), chapters: rec.chapters };
      } else if (isRhyme()) {
        /* A rhyme or a tongue twister, as a song: one chapter of verses. */
        const kind = rhymeKind();
        const names = rhymeNames();
        const m = await loadRhymes();
        let item;
        try { item = await m.loadItem(kind, state.bookSlug.slice(kind.length + 1)); } catch {
          state._bookMissing = true;
          return "This did not load. Check your connection and reload the page.";
        }
        if (!item) {
          state._bookMissing = true;
          return `There is no ${names.noun} at this address. Choose one from the list of ${names.nouns}.`;
        }
        state._rhyme = item;
        state._book = { title: item.title, author: m.byline(item), chapters: item.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs })) };
      } else if (isCustomBook(state.bookSlug)) {
        /* A text the user imported, read by chapter. Same JSON shape as
           a library book -- {title, author, chapters:[{title,
           paragraphs:[{id,text}]}]} -- so everything below this point,
           including paging, the reader header, per-paragraph progress
           and auto-advance, is the library code path with no branch in
           it. Only where the chapters come from is different. */
        const cid = customBookId(state.bookSlug);
        await loadCustomText();
        const item = customText.getSaved(cid);
        /* How much at a time (release 491): a page, a chapter or a part. */
        state._pace = customText.paceOf(item);
        /* Verse, code or a list (release 10): typed a line at a time, and
           for verse and code with the indentation left out of what is
           typed and drawn as space (engine/text-kind.js). */
        state._ownKind = ownKindOf(item);
        const chapters = typedChapters(await customText.getChapters(cid).catch(() => []), state._ownKind);
        if (!chapters.length) {
          return "This text could not be read back from this browser's storage. Import it again under Your texts.";
        }
        state._book = {
          title: (item && item.title) || "Your text",
          author: (item && item.meta && item.meta.author) || null,
          chapters,
        };
        // The title and any author line the header and the caption show,
        // so they have them without a second lookup.
        state._customTitle = state._book.title;
        state._customMeta = (item && item.meta) || null;
        /* A text saved as a lesson is tracked as one, in whichever way it
           is read: its runs are recorded against "custom:<id>". */
        state._customLessonId = item && item.forLesson ? "custom:" + cid : null;
      } else {
        state._book = await loadLibraryBook(state.bookSlug, state.bookCh);
        /* No such book in the library: a mistyped address, or a book
           held back until its text is clean (src/_data/bookDrafts.js),
           whose files are not on the site. The way back and the end of
           the run then lead to the library, not to the book's page,
           which does not exist. */
        if (!state._book) {
          state._bookMissing = true;
          return goneBook(state.bookSlug)
            ? `${GONE_BOOK} Choose another from the library. What you typed in it still counts in your stats.`
            : "There is no book at this address in the library. Choose one from the library.";
        }
      }
    }
    const book = state._book;
    if (state._continue) { state._continue = false; continueBook(book); }
    const chIx = (state.bookCh != null && book.chapters[state.bookCh]) ? state.bookCh : 0;
    /* The chapter on screen, for the site's book (release 64; siteBookRun
       below). */
    state._bookChIx = chIx;
    // A library book arrives a part at a time: fetch the part that holds
    // this chapter if it is not here yet (the next chapter, say).
    if (book.chapters[chIx] && !Array.isArray(book.chapters[chIx].paragraphs)) {
      if (!(await loadBookPart(book, chIx))) return "This book has no such chapter. Open the book's page and choose a chapter.";
    }
    const ch = book.chapters[chIx];
    if (!ch) return "This book has no such chapter. Open the book's page and choose a chapter.";
    // Cache chapter context so the reader header in renderBookHeader()
    // has it without another lookup.
    /* Set for reading (real dashes, curly quotes); the stored title
       stays as it is for the book's fingerprint. The early script in
       typing-shell.njk draws the outline's `display`, the same text. */
    state._chapterTitle = readingForm(ch.title || "");
    state._bookTitle = book.title;
    /* The title where it stands alone: "Poetry, by John Keats" for a
       bare title (lib/book-title.js), in the way back and the heading. */
    state._bookAlone = book.alone || book.title;
    state._bookAuthor = book.author;
    rememberBookName(state.bookSlug, book);
    const starts = chapterPageStarts(ch);
    const pages = starts.length;
    state._totalPages = pages;

    // Page mode: type the whole page (all paragraphs joined with a
    // Unicode paragraph separator so the engine + renderer can show
    // visible paragraph breaks while the user types continuously
    // across them — the engine auto-skips the separator chars.
    if (state.bookPage != null) {
      const start = starts[state.bookPage];
      const slice = start == null ? [] : ch.paragraphs.slice(start, state.bookPage + 1 < starts.length ? starts[state.bookPage + 1] : ch.paragraphs.length);
      if (!slice.length) return "That place is not in this book. Open the book's page and choose where to start.";
      state._pageParaIds = slice.map((p) => p.id);
      // Cumulative end-cursor for each paragraph in the joined target
      // (paragraphs are joined with one space). Used at finish time to
      // mark only paragraphs the user ACTUALLY typed past, not all of
      // them on Esc.
      const ends = [];
      let acc = 0;
      slice.forEach((p, i) => {
        if (i > 0) acc += 1;     // inter-paragraph join space
        acc += p.text.length;
        ends.push(acc);
      });
      state._pageParaEnds = ends;
      return withLineJoins(resumeAt(spotKey({ book: state.bookSlug, ch: chIx, page: state.bookPage }), slice.flatMap((p) => paragraphBlocks(p.text))), lineJoins(slice.map((p) => p.text)), indentsOf(slice));
    }

    // Single-paragraph mode (legacy click-a-paragraph).
    const para = state.bookParaId
      ? ch.paragraphs.find((p) => p.id === state.bookParaId)
      : ch.paragraphs[0];
    if (!para) return "That place is not in this book. Open the book's page and choose where to start.";
    state._pageParaIds = [para.id];
    /* Its end, as on a page. Without it the finish handler read a
       missing end as 0, and marked the paragraph typed however little
       of it was (the owner's report of 1 November 2026). */
    state._pageParaEnds = [para.text.length];
    const blocks = paragraphBlocks(para.text);
    const ins = indentsOf([para]);
    return withLineJoins(resumeAt(spotKey({ book: state.bookSlug, ch: chIx, para: para.id }), blocks.length > 1 || ins.some(Boolean) ? blocks : para.text), lineJoins([para.text]), ins);
  }
  if (state.mode === "drill") {
    // Drill content always comes from the drill itself. We explicitly do
    // NOT draw from state.language's list as it stands -- that would
    // cause every drill to render whatever wordlist the user last
    // practiced (typically "numbers"), which was the bug.
    const drills = await loadDrills();
    /* An old id opens the drill it became (bigram-th, the English pair
       "th"; engine/catalog.js). */
    state.drillId = resolveDrillId(state.drillId);
    const drill = drills.find((d) => d.id === state.drillId) || (isPositional(state.drillId) ? { id: state.drillId } : null);
    state._drillNote = "";
    /* A recipe made from the data (a language's pair, a band of words, a
       symbol, a code list's part, your keys): its text is made now, from
       its id and the list it names. */
    const recipe = drillRecipe(state.drillId);
    /* Words everyone misses (release 53; engine/missed-words.js): this
       week's 20 words of the language of the person's word list, from
       the account service. Without them (no service, no answer, too few
       words yet) the drill says so and types the list's common words. */
    if (recipe && recipe.family === "everyone") {
      const lay = (getActive() && getActive().settings && getActive().settings.layout) || state.layout || "qwerty";
      const lang = personLanguage(getActive() && getActive().settings);
      const got = lang ? await everyoneWords(lang) : null;
      /* The word filter in that language, here as well as at the
         service. */
      const blocked = got ? await lettersBlocked(lang) : null;
      const words = got ? got.words.filter((w) => !blocked(w)) : [];
      if (words.length) return generatedDrillText(state.drillId, { words });
      state._drillNote = "The words everyone misses did not load, so this drill types common words instead. Try it again later.";
      toast(state._drillNote);
      return generatedDrillText(state.drillId, { words: (await drillWords(lay)).slice(0, 200) });
    }
    if (recipe && recipe.family !== "places") {
      const lay = (getActive() && getActive().settings && getActive().settings.layout) || state.layout || "qwerty";
      let words = [];
      try {
        words = recipe.list === "lang" ? await drillWords(lay) : recipe.list ? await loadWordlist(recipe.list) : [];
      } catch (e) { console.warn("[drill] list", recipe.list, e); }
      /* A drill on your own keys or pairs reads the keys of this layout
         and this kind of input (engine/keys-by.js, release 510), as the
         Coach does, so the drill types the keys the Coach named; the
         Coach's link may name them too (&keys=). */
      let drillModel = model;
      if (recipe.family === "yours") {
        const km = keyMaps(getActive() || profile, { layout: lay, touch: isMobileLike() });
        if (km.scoped) drillModel = new AdaptiveModel({ perKey: km.perKey, perBigram: km.perBigram }, { layout: lay });
      }
      const text = generatedDrillText(state.drillId, { layout: lay, words, model: drillModel, picker: (n) => buildPicker(words, drillModel).next(n), keys: params.get("keys") || "" });
      if (lay !== "numpad") {
        const missing = untypeable(text, lay, keyCellFor);
        if (missing.length) {
          const name = layoutName(lay);
          state._drillNote = `This drill types ${missing.length === 1 ? "a character" : "characters"} the ${name} layout does not have (${missing.slice(0, 8).join(" ")}). Choose another drill, or another layout in Settings.`;
          toast(state._drillNote);
        }
      }
      if (text) return text;
    }
    /* A drill of places (a row, a hand, a finger) follows the layout
       chosen in Settings: its keys are that layout's keys there, and its
       words are words of the person's language that use only them
       (engine/catalog.js). On Dvorak, Home row drills a o e u i d h t n s. */
    if (drill && isPositional(drill.id)) {
      let lay = (getActive() && getActive().settings && getActive().settings.layout) || state.layout || "qwerty";
      if (lay === "numpad") lay = "qwerty";
      if (!positionalChars(drill.id, lay).length) {
        /* A one-handed layout puts no keys under the other hand. */
        const name = layoutName(lay);
        state._drillNote = `The ${name} layout puts no keys under this drill's fingers, so this is its home row. Choose another drill, or another layout in Settings.`;
        toast(state._drillNote);
        return positionalText("home-row", lay, await drillWords(lay));
      }
      return positionalText(drill.id, lay, await drillWords(lay));
    }
    if (drill && Array.isArray(drill.words) && drill.words.length) {
      /* A drill whose characters the chosen layout does not have says
         so, rather than ask for keys the keyboard cannot type. */
      const lay = (getActive() && getActive().settings && getActive().settings.layout) || state.layout || "qwerty";
      if (lay !== "numpad") {
        const missing = untypeable(drill.words.join(""), lay, keyCellFor);
        if (missing.length) {
          const name = layoutName(lay);
          state._drillNote = `This drill types ${missing.length === 1 ? "a character" : "characters"} the ${name} layout does not have (${missing.slice(0, 8).join(" ")}). Choose another drill, or another layout in Settings.`;
          toast(state._drillNote);
        }
      }
      // Ordered drills (A→Z, Z→A, a twister read in order) preserve
      // sequence -- uniformText would shuffle and defeat the purpose.
      if (drill.ordered) return drill.words.slice(0, 40).join(" ");
      /* Weight repetitions toward the characters in THIS drill the user
         is worst at. `allowed` is the drill's own character inventory,
         which is what makes the ranking happen inside the drill --
         without it the picker ranks against the whole keyboard, where a
         restricted drill's keys are usually absent from the global
         top-15 -- leaving only scoreWord's length term, so the draw is
         biased by word length and says nothing about the drill.

         `adaptive: false` on a drill opts out, matching lessons. No
         bundled drill sets it; it exists so a drill whose sequence is
         meaningful can decline without needing `ordered`. */
      /* The same 40 items either way: the plain drill repeats its words
         to fill them, and the adaptive one spends the repeats on the
         words with the keys you are worst at. (A 10-word drill used to
         run 20 items once it adapted, half the plain drill's 40.) */
      const DRILL_ITEMS = 40;
      if (drill.adaptive !== false) {
        const allowed = Array.from(new Set(drill.words.join(""))).join("").replace(/\s/g, "");
        const adaptive = drillText(drill.words, model, allowed, DRILL_ITEMS);
        if (adaptive) return adaptive;
      }
      return testText(drill.words, DRILL_ITEMS);
    }
    // Drill missing or malformed — defensive fallback to en-1k, never
    // to the active language.
    return uniformText((await loadWordlist("en-1k")), 25);
  }
  /* Endurance (release 25): a resumed run goes on from its own text. */
  if (endurance && endurance.active) { const t = endurance.takeResumeText(); if (t) return t; }
  /* The first test's words, drawn before this module loaded (the inline
     script in typing-shell.njk), when they are this test's: the same
     mode, list and count, and no punctuation or numbers to add. Typed
     against as they stand, so nothing on screen is redrawn. Once only.
     The list itself still loads, for the words a run streams in. */
  const first = window.__ttFirst;
  adoptedFirst = false;
  if (first) {
    window.__ttFirst = null;
    const x = extrasNow();
    const fits = first.mode === state.mode && first.lang === state.language
      && (state.mode !== "words" || first.n === state.words)
      && (state.mode === "zen" || (!x.punctuation && !x.numbers))
      && !!first.gb === britishNow()
      && !changesWords(state._mods);
    if (fits && typeof first.text === "string" && first.text) {
      testWords(state.language).catch(() => {});
      adoptedFirst = true;
      if (state.mode === "time" || state.mode === "words") state._extras = extrasCode({ british: britishNow() });
      return first.text;
    }
  }
  /* A qualifying run (release 87): the board's text, from a ticket in hand. */
  { const q = qualify && qualify.take(qualifySetup()); if (q) { state._extras = q.extras; testWords(state.language).catch(() => {}); return q.text; } }
  /* Modifiers that change the words: the same draw, through them
     (modText, below). */
  if (changesWords(state._mods)) {
    await loadModPools(state._modSet, state._mods);
    await loadModSource(state._mods);
    if (state.mode === "time" || state.mode === "words") state._extras = extrasCode({ ...extrasNow(), british: britishNow() });
    if (state.mode === "adaptive") return modText(60, modPicker());
    return modText(state.mode === "words" ? state.words : state.mode === "zen" ? 50 : 80);
  }
  /* Letter practice draws from the open letters alone, and modifiers
     have no say in it (engine/letters.js). */
  if (state.mode === "letters") return lettersText(lettersWords);
  if (isMix(state.language)) return mixText();
  const list = await testWords(state.language);
  if (state.mode === "adaptive") {
    const picker = buildPicker(list, model);
    return picker.next(60);
  }
  /* One of your word lists draws in its own order (shuffled, at random
     or as written; engine/own-lists.js), carried on as a timed test
     asks for more. */
  state._ownDraw = isOwnList(state.language) ? ownDraw(list, (getWordList(state.language) || {}).order) : null;
  const draw = (n) => (state._ownDraw ? state._ownDraw.next(n) : testText(list, n));
  if (state.mode === "zen") return draw(50);
  state._extras = extrasCode({ ...extrasNow(), british: britishNow() });
  /* Every word the test asks for, the list shuffled again once it runs
     out (engine/wordpicker.js, testText). */
  if (state.mode === "words") return decorated(draw(state.words));
  // Time mode (on tape too, which is only a way of showing it): a long
  // stream that the engine extends as the cursor nears its end.
  return decorated(draw(80));
}

/* ── A mix of word lists (engine/list-mix.js) ──────────────────────
   Up to ten lists, each giving the same share of the words, whatever
   its size. Only the chosen lists are fetched. One that does not arrive
   (a phone offline, with that list never fetched before) is left out of
   the test, and the page says so; state._mixRun is the mix that was
   typed, which is what the run's record names. */
let mixPools = null;    // { key, pools, draw, base }
async function loadMix(id) {
  const key = `${id}|${britishNow()}`;
  if (mixPools && mixPools.key === key && !mixPools.short) return mixPools;
  const got = await Promise.all(mixLists(id).map((x) => testWords(x).then((words) => ({ id: x, words }), (err) => { console.warn("[mix]", x, err); return { id: x, words: [] }; })));
  const lost = got.filter((p) => !p.words.length);
  if (lost.length === got.length) throw new Error("Failed to load any list of the mix");
  if (lost.length) toast(`${lost.map((p) => oneListName(p.id)).join(", ")} did not load, so this test uses the rest of the mix. Check your connection, then start a new test.`);
  const pools = sharedOut(got);
  mixPools = { key, pools, short: !!lost.length, draw: mixer(pools) };
  state._mixRun = mixId(got.filter((p) => p.words.length).map((p) => p.id));
  return mixPools;
}
/* Adaptive practice on a mix: the picker of each list in turn, so the
   weak keys lead in every list and the shares stay equal. */
function adaptiveFrom(pools) {
  const pick = pools.map((p) => buildPicker(p.words, model));
  const turns = mixer([{ id: "", words: pools.map((_, i) => i) }]);
  return (n) => {
    const at = turns.next(n).words;
    return { words: at.map((i) => pick[i].next(1)), from: at.map((i) => pools[i].id) };
  };
}
async function mixText() {
  const mix = await loadMix(state.language);
  if (state.mode === "adaptive") return (mix.adaptive = adaptiveFrom(mix.pools))(60).words.join(" ");
  const draw = (n) => mix.draw.next(n).words.join(" ");
  if (state.mode === "zen") return draw(50);
  state._extras = extrasCode({ ...extrasNow(), british: britishNow() });
  return decorated(draw(state.mode === "words" ? state.words : 80));
}
/* The list a run's words came from: the one in the bar, or the lists of a
   mix that arrived. */
function typedList() {
  return isMix(state.language) && state._mixRun ? state._mixRun : state.language;
}
/* The next words of a mix while a run goes on, or null for no mix. */
function moreOfMix(n) {
  if (!mixPools || !isMix(state.language)) return null;
  return (state.mode === "adaptive" && mixPools.adaptive ? mixPools.adaptive(n) : mixPools.draw.next(n)).words.join(" ");
}

/* ── Test modifiers: the words (engine/modifiers.js) ───────────────
   The lists a run's words come from, loaded once for its setup: the
   word list in the bar, or each list of a mix; with a letter held back,
   without the words that use it (unless that leaves too few to make a
   test of, when the list stays whole). When a modifier makes words a
   list never had (backward, made-up words), the word filter reads each
   one in its list's language, and the other languages' filter lists
   (engine/wordfilter-langs.js) are fetched for that, and only then. */
let modPools = null;
const filterSets = {};
const NO_WORDS = new Set();
const langCode = (id) => { const m = /^([a-z]{2})-/.exec(id || ""); return m && m[1] !== "en" ? m[1] : null; };
async function loadModPools(set, ids) {
  const key = JSON.stringify([state.language, britishNow(), ids.includes("noLetter") ? set.letter : ""]);
  if (modPools && modPools.key === key) return modPools.pools;
  const mixed = isMix(state.language) ? await loadMix(state.language) : null;
  const pools = (mixed ? mixed.pools : [{ id: state.language, words: await testWords(state.language) }]).map(({ id, words }) => {
    const left = ids.includes("noLetter") ? withoutLetter(words, set.letter) : words;
    return { id, words: left.length >= 5 ? left : words };
  });
  const codes = [...new Set(pools.map((p) => langCode(p.id)).filter((c) => c && !filterSets[c]))];
  if (codes.length && makesNewWords(ids)) {
    try {
      const m = await import("../engine/wordfilter-langs.js");
      for (const c of codes) filterSets[c] = m.BLOCKED_BY_LANG[c] || NO_WORDS;
    } catch (err) { console.warn("[modifiers] filter", err); }
  }
  modPools = { key: mixed && mixed.short ? "" : key, pools, mix: pools.length > 1 ? mixer(pools) : null };
  return pools;
}
/* Poems and Wikipedia (engine/modifiers.js, TEXT_SOURCES): the words
   of a text, in order. The source is kept from run to run, so the next
   run goes on where the last one stopped, and only a change of modifier
   starts a new one. A poem is from the library (/data/poetry.json); an
   article is one of the vital articles, fetched through this site's
   Wikipedia relay, as the Wikipedia page fetches one, and credited
   under the text. If it cannot be had, the run uses the word list, and
   says so. */
let modSource = null;   // { kind, next(n), credit() }
async function loadModSource(ids) {
  const kind = textSourceOf(ids);
  if (!kind) { modSource = null; return; }
  if (modSource && modSource.kind === kind) return;
  try {
    if (kind === "poems") {
      const res = await fetch("/data/poetry.json", { cache: "default" });
      const all = await res.json();
      const order = all.slice().sort(() => Math.random() - 0.5);
      const words = [], marks = [];
      for (const p of order) {
        if (!p || typeof p.text !== "string") continue;
        marks.push({ at: words.length, title: p.title || "", author: p.author || "" });
        words.push(...textWords(p.text));
      }
      const next = orderedSource(words);
      let handed = 0;
      modSource = {
        kind,
        next: (n) => { const out = next(n); handed += out.length; return out; },
        /* The poems whose words this run has reached. */
        credit: () => {
          const used = marks.filter((m) => m.at < Math.min(handed, words.length)).slice(-3);
          return used.length ? `Poems: ${used.map((m) => `${htmlEscape(m.title)}${m.author ? ` by ${htmlEscape(m.author)}` : ""}`).join("; ")}.` : "";
        },
      };
      return;
    }
    const [{ loadArticle, articleUrl, LICENSE_URL }, { typeable }] = await Promise.all([import("../wikipedia/client.js"), import("../wikipedia/clean.js")]);
    const vital = await (await fetch("/data/wikipedia/vital-en.json", { cache: "default" })).json();
    const pick = vital[Math.floor(Math.random() * vital.length)];
    const { article } = await loadArticle("en", pick[0]);
    const words = [];
    for (const c of article.chapters || []) for (const para of c.paragraphs || []) words.push(...textWords(para.text).filter((w) => typeable(w)));
    if (words.length < 20) throw new Error("short");
    const href = articleUrl("en", article.key || article.title);
    modSource = {
      kind,
      next: orderedSource(words),
      credit: () => `From the Wikipedia article <a href="${htmlEscape(href)}" rel="noopener">${htmlEscape(article.title)}</a>, <a href="${htmlEscape(LICENSE_URL)}" rel="noopener license">CC BY-SA 4.0</a>.`,
    };
  } catch (err) {
    console.warn("[modifiers] text", kind, err);
    modSource = null;
    toast(kind === "wiki" ? "This did not load, so this test uses the word list. Check your connection, then start a new test." : "This did not load, so this test uses the word list. Check your connection, then start a new test.");
  }
}
/* The word filter, in the language of the list a word came from. */
function modBlocked(word, listId) {
  /* A person's own words are theirs, whatever a modifier makes of them. */
  if (isOwnList(listId)) return false;
  const c = langCode(listId);
  return c ? isBlocked(word, filterSets[c] || NO_WORDS) : isBlocked(word);
}
/* `n` words through the run's modifiers, with the extras of a timed or
   word test between the two halves (modWords). `base` draws the plain
   words for adaptive practice. */
function modText(n, base = null) {
  const pools = (modPools && modPools.pools) || [];
  const extras = state.mode === "time" || state.mode === "words" ? extrasNow() : {};
  const ids = state._mods || [];
  /* Weak keys: adaptive practice's own draw, in any test. */
  if (!base && ids.includes("weakKeys")) base = modPicker();
  const textSource = modSource && ids.includes(modSource.kind) ? modSource.next : null;
  return modWords(n, ids, { pools, base, extras, blocked: modBlocked, locale: runLocale(), textSource, mix: modPools && modPools.mix }).words.join(" ");
}
/* Adaptive practice's own draw, from the run's list, or each list of a
   mix in turn. */
function modPicker() {
  const pools = (modPools && modPools.pools) || [];
  if (pools.length > 1) return adaptiveFrom(pools);
  const words = pools.length ? pools[0].words : [];
  return (n) => buildPicker(words, model).next(n).split(" ");
}

/* ── Letter practice (engine/letters.js) ───────────────────────────
   A few letters to start, one more when every open letter is fast and
   accurate enough, and the focus letter in every word. The words come
   from the word list in the bar when it is a language's list the
   layout types, from the layout's own language when it is not (release
   32), and from English 1k for a list that is not a language; the
   letters open in the order the language's 1k list and the layout give
   them, then the stages switched on in Settings (capitals,
   punctuation, numbers, symbols); the progress is the profile's own,
   one record per language and layout (profile.letters). */
const lettersCtx = {};
/* The list a letter run draws from. */
function lettersListId() {
  return Letters.trainingList(state.language, state.layout).list;
}
/* The word filter in a language (engine/wordfilter-langs.js for any
   but English), as a test of one word. */
async function lettersBlocked(lang) {
  if (lang === "en") return (w) => isBlocked(w);
  if (!filterSets[lang]) {
    try { filterSets[lang] = (await import("../engine/wordfilter-langs.js")).BLOCKED_BY_LANG[lang] || NO_WORDS; } catch (err) { console.warn("[letters] filter", err); }
  }
  const set = filterSets[lang] || NO_WORDS;
  return (w) => isBlocked(w, set);
}
/* Everything a letter run needs: the order, the word model, the
   progress record and the target, and from them the focus letter. */
async function lettersSetup() {
  const t = Letters.trainingList(state.language, state.layout);
  const { list, lang } = t;
  const layout = state.layout || "qwerty";
  const ck = `${list}|${layout}`;
  let ctx = lettersCtx[ck];
  if (!ctx) {
    const orderId = Letters.orderListFor(lang);
    const orderWords = await loadWordlist(orderId);
    const words = list === orderId ? orderWords : await loadWordlist(list);
    ctx = lettersCtx[ck] = { letters: Letters.letterOrder(orderWords, layout), model: Letters.wordModel(words) };
  }
  const p = getActive() || profile;
  const key = Letters.progressKey(lang, layout);
  const T = Letters.trainingState(null, layout, lang, p.preferences, p.letters && p.letters[key], undefined, ctx.letters);
  return { list, lang, layout, key, order: T.order, full: T.full, model: ctx.model, rec: T.rec, target: T.target, focus: T.focus, fellBack: t.fellBack, switched: t.switched, from: t.from };
}
/* The open keys of the stages switched on. */
const lettersOpen = (L) => { const inOrder = new Set(L.order); return [...L.rec.open].filter((c) => inOrder.has(c)).join(""); };
/* A lesson of about the chosen length (Settings, Training, Lesson length;
   about 45 seconds at first): as many words as the person's open letters
   take that long at their own speed (engine/letters.js lessonWords). */
function lettersWords(L) {
  const p = getActive() || {};
  const rows = L && L.rec ? Letters.letterRows(L.rec, L.order, L.target) : [];
  return Letters.lessonWords(rows, Letters.lessonSeconds(p.preferences));
}
async function lettersText(n) {
  const L = await lettersSetup();
  state._letters = L;
  const blocked = await lettersBlocked(L.lang);
  const count = typeof n === "function" ? n(L) : n;
  return Letters.makeWords(L.model, lettersOpen(L), L.focus, count, { blocked, lang: L.lang }).join(" ");
}
/* A finished letter run into the profile: its presses into each
   letter's window, and the next letter opened when every open letter is
   ready. What the card shows comes back. */
function saveLettersRun() {
  const L = state._letters;
  if (!L || state.mode !== "letters") return null;
  let out = null;
  updateActive((p) => {
    const all = p.letters && typeof p.letters === "object" && !Array.isArray(p.letters) ? p.letters : {};
    const target = Letters.lettersTarget(p.preferences);
    const rec = Letters.cleanProgress(all[L.key], L.order, undefined, L.full);
    const before = Letters.letterRows(rec, L.order, target);
    const { rec: next, added } = Letters.applyRun(rec, runPresses, L.order, target);
    p.letters = { ...all, [L.key]: next };
    const rows = Letters.letterRows(next, L.order, target);
    out = { added, target, rows, stage: Letters.currentStage(next, L.order, target), next: Letters.nextLetter(next, L.order), ready: Letters.allReady(next, target, L.order), gains: Letters.confidenceGains(before, rows) };
    /* The next-unlock estimate (release 40, P9; engine/next-letter.js),
       in lessons, from this record's readings, for a letter still to
       open. */
    out.est = out.next && Letters.keyStage(out.next) === "letters" ? lessonsToNextLetter(next.r) : null;
    /* What the caption shows until the next run is drawn (a Repeat
       types the same words again). */
    Object.assign(L, { rec: next, target, focus: Letters.focusLetter(next, target, L.order) });
    return p;
  });
  return out;
}
/* The person who typed it (social/run-who.js), drawn ahead of the card
   so the card never waits for it: when a test starts, and again when the
   profile or the sign-in changes. Accounts builds only. */
let whoNow = null;
function warmWho() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  import("../social/run-who.js").then((m) => m.whoLine()).then((n) => { whoNow = n; }).catch(() => { whoNow = null; });
}
window.addEventListener("gt:account", warmWho);
window.addEventListener("gt:picture", warmWho);
window.addEventListener("gt:outfit", warmWho);
/* A Depot cursor put on or taken off elsewhere (Settings, the command line) shows at once. */
window.addEventListener("gt:outfit", () => paintDepotCursor(stage, (getActive() || {}).preferences));
/* What the run earned, under the numbers, in one line (December 7,
   2026; fx/coin-line.js): coins, measured speed, service points and achievements,
   with a supply drop's crate above it (release 229), its coins counted
   in the line. The same four, itemized, are the Earned section of More
   about this run. */
function earnedParts(r) {
  const xp = r._meta && r._meta.xp;
  const ch = xp && !xp.skipped && !xp.pending && !xp.provisional && speedChange ? speedChange(xp, unitNow) : null;
  const gain = ch && ch.up && !r._firstRun ? { value: speedValue(ch.d, unitNow), unit: unitNow } : null;
  const coins = (r._coins ? r._coins.n : r._drop ? r._drop.n : 0) + (r._milestoneCoins || 0);
  return { coins, speed: gain, service: r._servicePoints || 0, achievements: r._achCount || 0 };
}
function earnedNode(r) {
  /* A first run's crate stays out of its one line; its coins are in the
     figure (holdFirstRewards). */
  return earnedStackNode(earnedParts(r), r._drop && !r._firstRun ? r._drop.n : null);
}
/* An amount of coins: the coin drawing and the number (the owner, 28
   November 2026: every amount of GuerillaCoin shows the drawing, never
   the word). The drawing is named GuerillaCoin for a screen reader. */
function coinFigure(n) {
  const mark = coinMark();
  const svg = mark ? mark.outerHTML : "";
  return `<span class="results__coins">${svg}<span>${Number(n).toLocaleString("en-US")}</span></span>`;
}
/* A letter in words a screen reader says plainly: "e", "é", "ß". */
const letterSaid = (ch) => spokenKey(ch);
/* The strip of letters under the text and on the card: each letter,
   open, the focus or still to come, with a bar for its confidence. The
   strip is drawn for the eye; `said` is the same in words. */
/* Rows of equal length: the fewest that fit 360 px, 13 letters across at
   the most, and the column count worked out from how many there are (26
   letters are two rows of 13). */
const LETTER_COLS_MAX = 13;
function letterColumns(n) {
  const rows = Math.max(1, Math.ceil(n / LETTER_COLS_MAX));
  return Math.max(1, Math.ceil(n / rows));
}
function lettersStrip(rows, { card = false, cols = 0, rtl: rtlRun = false } = {}) {
  const items = rows.map((r) => {
    const conf = r.conf == null ? 0 : r.conf;
    const speed = r.wpm == null ? "" : sp(r.wpm);
    const tip = r.state === "locked" ? "Locked." : r.conf == null ? `Not enough presses yet: ${Math.round(r.n)} of ${Letters.MIN_PRESSES}.` : `${speed}, ${wholeAccuracy(r.acc)}% accuracy, ${Math.round(conf * 100)}% confidence.`;
    return `<span class="letter-strip__key letter-strip__key--${r.state}${r.ready ? " letter-strip__key--ready" : ""}" style="--conf:${conf.toFixed(2)}"${card ? ` data-tip="${htmlEscape(`${r.state === "focus" ? "Focus letter. " : ""}${tip}`)}"` : ""}><span class="letter-strip__ch">${htmlEscape(r.ch)}</span><span class="letter-strip__bar"></span></span>`;
  }).join("");
  /* Arabic and Hebrew letters run right to left, the first at the right,
     and so do the later stages' keys of a run in those languages. */
  const rtl = rtlRun || (rows.length && /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(rows[0].ch)) ? ' dir="rtl"' : "";
  return `<span class="letter-strip${card ? " letter-strip--card" : ""}"${rtl}${cols ? ` style="--cols:${cols}"` : ""} aria-hidden="true">${items}</span>`;
}
/* The letters in words: which are unlocked, the focus, how many are
   still locked. */
function lettersSaid(rows, stage = "letters") {
  const [one, many] = Letters.STAGE_NOUN[stage] || Letters.STAGE_NOUN.letters;
  const open = rows.filter((r) => r.state !== "locked").map((r) => letterSaid(r.ch));
  const focus = rows.find((r) => r.state === "focus");
  const left = rows.filter((r) => r.state === "locked").length;
  return `Unlocked ${many}: ${open.join(", ")}.${focus ? ` Focus ${one}: ${letterSaid(focus.ch)}.` : ""} ${left ? `${left} ${left === 1 ? one : many} still locked.` : `Every ${one} is unlocked.`}`;
}
/* A language's name in English, for the line under a run whose list
   gave way to the layout's language. */
function languageName(lang) {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(lang) || lang; } catch { return lang; }
}
/* The caption under the text of a letter run. */
function lettersCaption() {
  const L = state._letters;
  if (!L) return [];
  const stage = Letters.currentStage(L.rec, L.order, L.target);
  const [one] = Letters.STAGE_NOUN[stage];
  const rows = Letters.stageRows(Letters.letterRows(L.rec, L.order, L.target), stage);
  const next = Letters.nextLetter(L.rec, L.order);
  const rule = next
    ? `The next ${Letters.keyStage(next) === "letters" ? "letter" : "key"} unlocks when the newest unlocked ${one} reaches ${ruleSp(L.target.wpm)} and every unlocked ${one} ${L.target.acc}% accuracy.`
    : `Every ${one} is unlocked. Aim for ${ruleSp(L.target.wpm)} at ${L.target.acc}% accuracy on each.`;
  const rtl = dirForList(L.list) === "rtl";
  /* One line (the quiet sweep): the letters, the focus underlined among
     them. The rule is said to a screen reader; the guide and the
     results card give it, and the card each letter's speed. */
  return [
    ["tt-letters", `${lettersStrip(rows, { rtl })}<span class="sr-only">${htmlEscape(lettersSaid(rows, stage))}</span>`],
    ["tt-letters-rule sr-only", htmlEscape(rule)],
    ["tt-letters-list", L.fellBack ? "Letter practice needs a language&#39;s word list, so this run uses English 1k."
      : L.switched ? htmlEscape(`This layout does not type ${languageName(L.from)}, so this run is in ${languageName(L.lang)}.`) : ""],
  ];
}
/* The card's part for a letter run: what opened, what is next, every
   letter with its confidence, and a table of the open ones. */
function lettersCardHtml(out) {
  if (!out) return { block: "", detail: "" };
  /* The card shows the stage the run is in: the letters, then each
     later stage switched on (release 32). */
  const stage = out.stage || "letters";
  const rows = Letters.stageRows(out.rows, stage);
  const noun = (ch) => (ch && Letters.keyStage(ch) === "letters" ? "letter" : "key");
  const [one, many] = Letters.STAGE_NOUN[stage];
  const focus = out.rows.find((r) => r.state === "focus");
  const t = out.target;
  /* A right-to-left letter is set apart, so the sentence keeps its order. */
  const iso = (c) => (/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(c || "") ? `\u2068${c}\u2069` : c);
  let line;
  if (out.added) line = `New ${noun(out.added)} unlocked: ${iso(out.added)}. It is the focus ${noun(out.added)}, in ${Letters.focusOnWord(out.added, 1) ? "every word" : "every other word"}, until it is as fast as the rest.`;
  else if (out.next) line = `Next ${noun(out.next)}: ${iso(out.next)}. It unlocks when the newest unlocked ${one} reaches ${ruleSp(t.wpm)} and every unlocked ${one} ${t.acc}% accuracy.${focus ? ` Focus ${noun(focus.ch)}: ${iso(focus.ch)}.` : ""}`;
  else line = `Every ${noun(out.rows.length ? out.rows[out.rows.length - 1].ch : "")} is unlocked.${focus ? ` Focus ${noun(focus.ch)}: ${iso(focus.ch)}.` : ""}`;
  const open = rows.filter((r) => r.state !== "locked");
  /* The lesson's summary (release 24): the keys that gained, and how
     many still stand between this and the next letter. */
  const under = open.filter((r) => !r.ready).length;
  const gained = (out.gains || []).slice(0, 4).map((g) => `${g.ch} (up ${g.points} ${g.points === 1 ? "point" : "points"})`);
  const summary = [
    gained.length ? `Gained confidence: ${gained.join(", ")}.` : `No ${one} gained confidence this time.`,
    out.next ? (under ? `${under} ${under === 1 ? `${one} is` : `${many} are`} still under the target before ${out.next} unlocks.` : `Every unlocked ${one} is at the target: ${out.next} unlocks next.`) : "",
    /* P9: "Next letter in about 3 lessons.", once there are five
       lessons to go on, while the next letter waits. */
    out.next && under ? nextLetterLine(out.est) : "",
  ].filter(Boolean).join(" ");
  const cell = (r) => (r.conf == null ? `<td colspan="3">Not enough presses yet: ${Math.round(r.n)} of ${Letters.MIN_PRESSES}.</td>` : `<td class="r">${htmlEscape(sp(r.wpm))}</td><td class="r">${wholeAccuracy(r.acc)}%</td><td class="r">${Math.round(r.conf * 100)}%</td>`);
  const table = `<table class="letters-table"><caption class="sr-only">Each unlocked ${one}</caption><thead><tr><th scope="col">${one === "letter" ? "Letter" : "Key"}</th><th scope="col" class="r">Speed</th><th scope="col" class="r">Accuracy</th><th scope="col" class="r">Confidence</th></tr></thead><tbody>${open.map((r) => `<tr${r.state === "focus" ? ` class="letters-table__focus"` : ""}><th scope="row">${htmlEscape(r.ch)}${r.state === "focus" ? ` <span class="letters-table__tag">focus</span>` : ""}</th>${cell(r)}</tr>`).join("")}</tbody></table>`;
  /* One block, centered like the rest of the card (release 201; the owner's
     approval of 28 November 2026): its title, every letter of the
     alphabet in rows of equal length, and one short line. What the
     "Each letter" toggle held is a row of Details
     (below), closed with it. */
  const cols = letterColumns(rows.length);
  const keep = out.added || (focus && focus.ch) || "";
  const short = keep ? `${iso(keep)} is in ${Letters.focusOnWord(keep, 1) ? "every word" : "every other word"} until it catches up.` : "";
  const block = `<section class="results__letters" id="tt-letters-card" aria-labelledby="tt-letters-title" data-added="${htmlEscape(out.added || "")}">
      <h3 class="results__letters-title" id="tt-letters-title">${out.added ? `New ${noun(out.added)}: ${htmlEscape(iso(out.added))}` : stage === "letters" ? "Your letters" : `Your ${many}`}</h3>
      ${lettersStrip(rows, { card: true, cols, rtl: !!(state._letters && dirForList(state._letters.list) === "rtl") })}<p class="sr-only">${htmlEscape(lettersSaid(rows, stage))}</p>
      ${short ? `<p class="results__letters-line" id="tt-letters-line">${htmlEscape(short)}</p>` : ""}
    </section>`;
  const detail = `<p class="results__note" id="tt-letters-next">${htmlEscape(line)}</p>
        <p class="results__note" id="tt-letters-summary">${htmlEscape(summary)}</p>
        ${table}<p class="results__letters-hint">Confidence is how close a ${one} is to your target: its speed as a share of ${htmlEscape(ruleSp(t.wpm))}, held back when its accuracy is under ${t.acc}%. <a href="/settings/#letters">Change the target</a></p>`;
  return { block, detail };
}

/* This run's own keys: for each expected character, how often it came
   up, how often it was missed, and the time it took (the gap since the
   key before it; a gap over two seconds is a pause, not the key, and is
   left out of the time). Reset as each test starts; read by the results
   card's "Keys that slowed you down", which shows these numbers. */
let runKeyStats = {};
/* Every key of the run, as the adaptive model saw it, for the skill
   model (engine/skill.js) the recorder feeds. Kept in memory only. */
let runPresses = [];
const KEY_PAUSE_MS = 2000;

/* The texts told, this visit, that their opening "/" is left out. */
const toldLeadSlash = new Set();
/* A text typed as itself that begins with "/" (one of your texts, or a
   book from a spot in it) starts at its first other character: "/"
   opens search until a run begins (engine/first-key.js). The slashes
   and the spaces after them are left out of the run's text, as a spot
   to come back to leaves out what comes before it: the run starts
   further in (state._resumeFrom), so a place saved, Read and the
   paragraph marks still point at the whole text. They are not a skip:
   the person skipped nothing, so no card line, no record of a skip, no
   skip in the replay, and a paragraph typed to its end is marked. */
function dropLeadSlashes(target) {
  if (ranked || !longTextRun()) return target;
  const chars = Array.from(Array.isArray(target) ? target.map(String).join(" ") : typeof target === "string" ? target : "");
  const lead = leadingSlashes(chars);
  if (!lead) {
    if (chars.length && chars.every((ch) => ch === "/" || /\s/.test(ch))) {
      setTimeout(() => toast("This text has nothing in it but /, which opens search before a test, so it cannot be typed. Add some words to it in your texts."), 0);
    }
    return target;
  }
  const cut = sliceTarget(target, lead);
  if (!cut) return target;
  state._resumeFrom = (state._resumeFrom || 0) + cut.offset;
  dropParasBefore(cut.offset);
  const key = state._spotKey || state.customId || state.bookSlug || "text";
  if (!toldLeadSlash.has(key)) {
    toldLeadSlash.add(key);
    setTimeout(() => toast("This text begins with /, which opens search before a test, so the test starts after it."), 0);
  }
  return cut.target;
}
let tapNeeds = "", tapping = "";
/* The same for the test the front page draws first, a list's words: null until one
   has been made on this visit (writeFirstTest). */
let listTaps = null;
function startEngine(target) {
  /* Another text by another way than Next: the test has changed already, so
     only the run itself is left to be recorded. */
  leaveWaiting(true);
  /* Retire the previous engine completely, not just its clock. It
     shares #tt-input, the stage and the text element with the one
     about to be built, and until destroy() existed it kept its
     keyboard listeners: after any restart two engines typed, and the
     stale one saved a junk session when its old text or timer ran
     out. scripts/check-engine-restart.mjs holds this. */
  if (engine) engine.destroy();
  warmWho();
  /* From here the surface is this module's: the early script in
     typing-shell.njk draws nothing more, however late its data. */
  window.__ttBooted = true;
  /* The keys typed before this module was ready (typing-shell.njk keeps
     them), taken now, before the new engine starts listening. */
  const early = typeof window.__ttEarlyStop === "function" ? window.__ttEarlyStop() : null;
  window.__ttEarlyStop = null;
  dropResultsReplay();
  resultsEl.hidden = true;
  resultsEl.innerHTML = "";
  resetTicker();

  // Apply layout-affecting classes BEFORE the engine renders, so the
  // first call to renderer.moveCaretTo(0) sees the correct padding /
  // sizing. Otherwise the caret lands at (0,0) of the unstyled box.
  /* A long text shows whole, with no three-line window. A lesson is one
     when it sets its own text (a poem, a speech, a page of code); its
     drills of keys and words keep the window, like any word test. That
     was decided by the length of the drawn words before (over 200
     characters), so the box could change height when the words arrived;
     the lesson itself decides it now, and the early script in
     partials/practice/typing-shell.njk lays out the same box. Mental
     math, which shows one problem at a time, keeps the window too: its
     hidden answers would otherwise fill the page with blank lines; so
     does Number pad, whose timed runs draw hundreds of figures. */
  const isLongFormPre = state.mode === "custom" || state.mode === "book"
    || state.mode === "quote" || state.mode === "dialogue" || state.mode === "dictionary" || state.mode === "idiom" || state.mode === "poem"
    || state.mode === "parable" || (puzzle && puzzle.owns(state.mode) && !(puzzle.kind && (puzzle.kind.one || puzzle.kind.window)))
    || (state.mode === "lesson" && lessonSetsText(state._lesson))
    /* A word test shows whole too when Settings says so (How the text
       looks > Show all lines in word tests); the first paint lays out
       the same box (typing-shell.njk, tt:first-test "a"). */
    || (state.mode === "words" && allLinesOn());
  textEl.classList.toggle("tt-text--full", !!isLongFormPre);
  /* A word test shown whole by choice keeps every line on a phone too;
     every other long text shows four lines there (phoneWindow). */
  textEl.classList.toggle("tt-text--all-lines", state.mode === "words" && !!isLongFormPre);
  // Mark every literary target (books, quotes, and the idioms, parables
  // and poems the corpus pages route through custom mode): shown in full.
  textEl.classList.toggle("tt-text--reader", isLiteraryText());
  /* Tape (decision 16): one line that slides left past a still cursor,
     a way of showing a timed test, a word test or zen. CSS lays it out
     (.tt-text--tape); the renderer slides it. */
  textEl.classList.toggle("tt-text--tape", tapeOn());
  /* The view of the run's test modifiers (pages/practice-mods.js), and
     its layout when layout cycling is on: both before the engine draws
     and measures the words. */
  const modIds = state._mods || [];
  paintView(textEl, modIds, state._modSet || makeSet([]));
  startCycle(modIds);
  // Tag the typing surface with the literary kind so kind-specific
  // styling (e.g. a centered, italic moral on parables) can target
  // just the last .tt-paragraph block via CSS.
  if (state.mode === "book" && state._ownKind && state._ownKind !== "prose" && state.bookSlug && isCustomBook(state.bookSlug)) {
    /* A text of verse is set as the site's poems are, and code in its
       own face (typing-surface.css). */
    if (state._ownKind === "verse") textEl.dataset.kind = "poem";
    else if (state._ownKind === "code") textEl.dataset.kind = "code";
    else delete textEl.dataset.kind;
  } else if (state.mode === "custom" && state._customMeta && state._customMeta.kind) {
    textEl.dataset.kind = state._customMeta.kind;
  } else if (state.mode === "quote" || state.mode === "dialogue" || state.mode === "dictionary" || state.mode === "idiom"
          || state.mode === "poem" || state.mode === "parable") {
    // Native corpus modes name themselves. Parable is the one that
    // needs it: without data-kind="parable" the moral renders as an
    // ordinary last paragraph instead of a centered italic line, so
    // the native route would look wrong next to the custom route.
    textEl.dataset.kind = state.mode;
  } else if (state.mode === "book") {
    textEl.dataset.kind = "book";
  } else if (puzzle && puzzle.owns(state.mode)) {
    textEl.dataset.kind = state.mode;
  } else {
    delete textEl.dataset.kind;
  }

  // Wrap the per-keystroke callback so it also drives the live aids:
  // the model still gets every sample, the ticker pushes a green/red
  // cell, and the live keyboard re-highlights the next expected char.
  runKeyStats = {};
  runPresses = [];
  const onCharShared = (prev, ch, ok, ms, prev2) => {
    if (!retyping) model.record(prev, ch, ok, ms, prev2);
    if (typeof ch === "string" && ch.length === 1 && runPresses.length < 20000) runPresses.push({ prev: typeof prev === "string" && prev.length === 1 ? prev : null, ch, ok: !!ok, ms });
    if (typeof ch === "string" && ch.length === 1) {
      const e = runKeyStats[ch] || (runKeyStats[ch] = { n: 0, missed: 0, timed: 0, sumMs: 0 });
      e.n++;
      if (!ok) e.missed++;
      if (ms > 0 && ms <= KEY_PAUSE_MS) { e.timed++; e.sumMs += ms; }
    }
  };
  /* Every key as it falls: what is seen and heard. What is learned from
     it comes through onCharShared, which a run that lines up at each space
     calls a word at a time (engine/typing-engine.js, _feedWord). */
  const onKeyShared = (ch, ok, ms) => {
    recordKeystroke(ok, ms);
    // The last-run strip belongs to the gap between runs; the first
    // keystroke of the new one clears it.
    hideLastRun();
    // Per-keystroke audio feedback. setSoundPrefs is called once
    // at boot from the user's settings so playKey/playMistake know
    // which theme + volume to use.
    if (retyping) { /* heard already */ } else if (ok) playKey(ch); else playMistake();
    // After advancement (engine.cursor moved), the next expected char
    // is at engine.targetArr[engine.cursor]. Defer to next tick so the
    // engine has finished updating the cursor.
    requestAnimationFrame(() => {
      if (!engine || !engine.targetArr) return;
      if (cycle) cycleStep();
      if (spokenAt !== null) speakStep();
      if (dictation && dictation.active) dictation.step();
      if (puzzle && puzzle.active) puzzle.step();
      /* The key that types it: a hyphen for a dash, ' for a curly
         apostrophe, e for an é in a library text (engine/plain-keys.js). */
      const nextCh = hintKey(keyFor(engine.targetArr[engine.cursor] || null, engine.plainLetters));
      highlightChar(nextCh);
      lightKey(nextCh);
      handGuideNext(nextCh);
      speakAt();
    });
  };

  const adaptiveStream = state.mode === "adaptive" || state.mode === "zen" ? {
    onChar: onCharShared, onKey: onKeyShared,
    nextWords: (n) => {
      if (changesWords(state._mods)) return modText(n, modPicker());
      const more = moreOfMix(n);
      if (more != null) return more;
      const list = wordlistCache[state.language];
      if (!list) return null;
      const picker = buildPicker(list, model);
      return picker.next(n);
    },
  } : state.mode === "time" && activeChallenge && state._challengePool ? {
    /* A timed challenge streams its own list's words (or symbols), as a
       timed test streams the bar's list. */
    onChar: onCharShared, onKey: onKeyShared,
    nextWords: (n) => testText(state._challengePool, n),
  } : state.mode === "time" && !activeChallenge && !ranked ? {
    /* A timed test streams more words as the cursor nears the end, so a
       120-second test (or a custom hour) never runs out of text. The
       same draw as its first words: the list, shuffled, with
       punctuation and numbers if they are on. */
    onChar: onCharShared, onKey: onKeyShared,
    nextWords: (n) => {
      if (changesWords(state._mods)) return modText(n);
      const more = moreOfMix(n);
      if (more != null) return decorated(more);
      const list = wordlistCache[state.language];
      if (list && state._ownDraw && isOwnList(state.language)) return decorated(state._ownDraw.next(n));
      if (list) return decorated(testText(list, n));
      // The list still on its way (a fast start on a slow connection):
      // the run's own words, shuffled, for now.
      return engine && engine.target ? testText(engine.target.split(" "), n) : null;
    },
  } : {
    onChar: onCharShared, onKey: onKeyShared,
  };

  const rc = runConfig();
  state.freedom = rc.freedom;
  state.lazyMode = rc.lazyMode;
  state.strictSpace = rc.strictSpace;
  runPrefs = {
    stopOnError: rc.freedom ? "off" : "letter",
    forgiveErrors: rc.forgiveErrors,
    ignoreCapitalization: rc.ignoreCapitalization,
    skipPunctuation: rc.skipPunctuation,
    lazyMode: rc.lazyMode,
    strictSpace: rc.strictSpace,
    quickEndOff: rc.quickEnd === false,
  };
  modelBeforeRun = rc.canFail ? JSON.stringify(model.serialize()) : null;
  /* The rule level this run is typed under (engine/test-rules.js):
     part of its setup, and of the key its best is kept under. */
  state._runRule = rc.rule || ruleWord(rc);
  /* What kind of run it is, for the card of one that fails, and the
     rule word in the bar, now that the run is known (a challenge, or
     Practice my mistakes, is only known once its text is). */
  state._runScope = ruleScope();
  syncRulesButton();
  /* What "Repeat test" types again. */
  state._lastTarget = target;

  if (paceCaret) { paceCaret.destroy(); paceCaret = null; }
  if (crowd) { crowd.destroy(); crowd = null; window.__ttCrowd = null; }
  burstQ.length = 0;
  warned = false;
  stopFlash();
  applySpeedUnit();
  /* An Arabic, Hebrew, Persian or Urdu list runs right to left. Set
     before the engine draws the text, so the renderer measures it
     that way from the first letter. A mix of lists that run both ways
     takes its direction from its words, and each word keeps its own,
     as a person's own text does (below). The progress line under the text fills the same
     way, from the right; take it out of this list to have it fill from
     the left like the rest of the page. */
  /* A person's own text (a chapter or page read, a part, a passage, Hard
     words, the word test, a lesson made from a text, Type once) takes
     its direction from its own words, a paragraph at a time (the
     renderer's autoDir); the progress line follows the text as a whole. */
  const ownDir = (state.mode === "custom" || (state.mode === "book" && !!state.bookSlug && isCustomBook(state.bookSlug)) || (WORD_STREAM_MODES.has(state.mode) && state.mode !== "letters" && !activeChallenge && !ranked && new Set(mixLists(state.language).map(dirForList)).size > 1)) && state._ownKind !== "code";
  const rtl = ownDir
    ? dirOfText(Array.isArray(target) ? target.join(" ") : target) === "rtl"
    : dirForList(listLang() ? (state.mode === "letters" ? lettersListId() : state.language) : "") === "rtl";
  for (const el of ownDir ? [document.querySelector(".tt-progress")] : [textEl, document.querySelector(".tt-progress")]) {
    if (!el) continue;
    if (rtl) el.setAttribute("dir", "rtl");
    else el.removeAttribute("dir");
  }
  /* How a key is read under this person's layout and modifiers: by the
     engine, and for the keys kept from before it came (below). */
  const keyOptions = heldKeys(modKeys(layoutInputOptions(), modIds));
  /* The keys to tap for this text, or none: its letters, and those of the list
     where it is made of one, since a timed test draws more words. Known before
     the engine is, which then waits for no tap to raise a keyboard. */
  tapNeeds = (Array.isArray(target) ? target.join(" ") : String(target || "")) + (listRun() ? mixLists(state.language).map(listChars).join("") : "");
  tapping = siteKeyboard("text", (getActive() || profile).preferences || {}) ? layoutToTap(runLayout(), tapNeeds, listRun() && /^[a-z]{2}-/.test(state.language) ? state.language.slice(0, 2) : "") : "";
  if (tapping) inputEl.setAttribute("inputmode", "none"), inputEl.setAttribute("readonly", "");
  engine = new TypingEngine({
    /* A Wikipedia article's signs no key types: passed over. */
    autoSkip: runAutoSkip(modIds),
    /* Underscores for spaces (engine/modifiers.js): "_" is the key
       between words. */
    underscoreSpace: modIds.includes("underscores"),
    /* Number pad (puzzles/kinds.js, `enter`): Enter ends each figure. */
    enterBreaks: !!(puzzle && puzzle.active && puzzle.kind && puzzle.kind.enter),
    host: stage,
    inputEl,
    textEl,
    liveEl,
    hintEl,
    timerEl: timerFill,
    mode: state.mode,
    /* A library text takes the plain letter for an accented one; so do a
       passage and Hard words of a text of your own (release 11c). A
       ranked run, a race and a duel take their board's rule instead
       (ranked.js boardPlainLetters, through the run's engineConfig), so
       the server's replay reads the run as it was typed. */
    plainLetters: typeof rc.plainLetters === "boolean" ? rc.plainLetters : LIBRARY_MODES.has(state.mode) || !!ownWay(),
    autoDir: ownDir,
    durationSec: state.duration,
    words: state.words,
    freedom: rc.freedom,
    stopOnError: rc.stopOnError,
    difficulty: rc.difficulty,
    minWpm: rc.minWpm,
    minAcc: rc.minAcc,
    minBurst: rc.minBurst,
    minBurstMode: rc.minBurstMode,
    confidenceMode: rc.confidenceMode,
    lazyMode: rc.lazyMode,
    strictSpace: rc.strictSpace,
    ignoreLeadSpace: rc.ignoreLeadSpace,
    lockCorrectWords: rc.lockCorrectWords,
    quickEnd: rc.quickEnd,
    /* A live race and a duel (lb/boards.js RACE_ENGINE): every mistake
       must be fixed before the run can finish. */
    fixToFinish: rc.fixToFinish === true,
    blindMode: rc.blindMode,
    indicateTypos: rc.indicateTypos,
    /* Display only (How the text looks): the word the cursor is in is
       marked for CSS. Read at boot, like the rest of that group. */
    markWord: highlightOf((profile.preferences || {}).highlightWord) !== "off" || needsWordMarks(modIds),
    /* Settings > Text and cursor > Text layout > Justify: the renderer
       puts a stretchable gap between words (renderer.js). Display only. */
    justify: ((getActive() || profile).preferences || {}).textJustify === true,
    /* Settings > Live numbers > Update speed and accuracy every: word,
       line or page. Read fresh, as each run starts. */
    reportEvery: ((getActive() || profile).preferences || {}).reportFrequency || "word",
    /* Settings > While you type > Speed unit: display only. */
    speedUnit: unitNow,
    splitAt: rc.splitAt,
    /* A custom word test limited by time: still mode "custom", ended
       by the clock; and mental math against the clock
       (pages/puzzle-run.js). 0 everywhere else. */
    timeLimitSec: state.mode === "custom" ? (state._timeLimitSec || 0) : (puzzle && puzzle.owns(state.mode) ? puzzle.timeLimit : 0),
    /* A function: read at the keypress, so the choice follows Settings. */
    quickRestart: () => testConfig(getActive() || profile).quickRestart,
    /* A long text's keys: Tab restarts the paragraph (Settings ->
       Restart paragraph), Shift+Enter skips a sentence, Ctrl+Enter a
       paragraph. Read at the keypress, like Quick restart. */
    longText: () => longTextRun(),
    paragraphRestart: () => testConfig(getActive() || profile).paragraphRestart,
    onLongText: (name, out) => toldLongText(name, out),
    caret: settings.caret || "line",
    /* Settings > Text and cursor > Cursor: the next letter's color, a mistake shown
       in the cursor, the trail and the tape stop. Read fresh at each
       boot, like the shape above, so a change in Settings applies to
       the next test. */
    cursor: rendererCursor(cursorLook((getActive() || profile).preferences, (getActive() || profile).settings)),
    /* Settings > How the text looks > Finished words. */
    wordEffect: wordEffectOf(((getActive() || profile).preferences || {}).wordEffect),
    wordEffectOn: wordEffectOnOf(((getActive() || profile).preferences || {}).wordEffectOn),
    /* Settings > Mistakes > Hide extra letters, and Text and cursor >
       the tape by word. Display only. */
    hideExtraLetters: ((getActive() || profile).preferences || {}).hideExtraLetters === true,
    tapeBy: ((getActive() || profile).preferences || {}).tapeBy === "word" ? "word" : "letter",
    /* Settings > While you type > Frame rate: the live numbers' and the
       timer bar's redraws a second, 0 for as many as the screen draws. */
    fpsLimit: Number(((getActive() || profile).preferences || {}).fpsLimit) || 0,
    lineUp: rc.lineUp === true,
    forgiveErrors: rc.forgiveErrors,
    /* The input extras (plans/options.md, section 6): a capital typed
       with the wrong Shift is a wrong key, judged by the hand the
       layout's finger map gives its letter (the layout being typed in,
       the emulated one included, and the cycled one under the layouts
       modifier); and a wrong key that erases itself. */
    oppositeShift: rc.oppositeShift,
    handOf: shiftHand,
    deleteOnError: rc.deleteOnError,
    // Read fresh so the Settings switch applies on the next boot without a reload.
    autoScroll: ((getActive() || {}).preferences || {}).autoScroll !== false,
    /* A function, not a boolean: the engine outlives a trip to
       Settings in another tab, and the preference decides whether it
       may take focus on every start(). */
    physicalKeyboard: () => physicalKeyboardOn() || !!tapping,
    /* As the run is configured (runConfig): a challenge turns both off. */
    ignoreCapitalization: rc.ignoreCapitalization,
    skipPunctuation: rc.skipPunctuation,
    ...keyOptions,
    adaptive: adaptiveStream,
    onTick: onEngineTick,
    /* A wrong key shows on the on-screen keyboard (viz/live-keyboard.js,
       markMistake): the key that was meant and the key that was pressed.
       The key handler only passes the two characters on; the marks are
       drawn in the next frame. */
    onError: (ch, expected) => {
      if (engine) markMistake(ch, hintKey(keyFor(expected, engine.plainLetters)));
    },
    onFinish: finishRun,
    onRunning: markRunning,
    onBegin: () => { if (document.documentElement.hasAttribute("data-tap-hint")) { document.documentElement.removeAttribute("data-tap-hint"); try { localStorage.setItem("tt:tapped", "1"); } catch {} } runProfileId = getActiveId(); if (retyping) { beginKeyboardVeil(); return; } if (savingOn()) noteRun("runsStarted"); if (endurance && endurance.active) endurance.begin(window.__tt || engine); startedPending = true; beginKeyboardVeil(); },
    onResume: () => paintPauseButton(engine),
    onRestart: () => { if (restartRefused()) return; keepQuoteOnRestart(); boot(); },
    onEscape: () => {
      // Esc ends the run and shows its card. Before the first key
      // there is no run to end: Esc only lets go of the text
      // (engine/input-capture.js blurs it), so Tab moves on through
      // the page, and the next key starts the test as ever.
      if (!engine) return;
      const st = stage.dataset.state;
      if (st !== "running" && st !== "ready") return;
      if (untouched(st)) return;
      if (engine.startTs === 0) engine.startTs = performance.now();
      if (engine._pauseAt) engine.resumeTimer();
      engine._stopped = true;
      engine.finish();
    },
  });
  /* M7a pace caret: a ghost at the target speed, drawn from the
     renderer cache and never recorded. Off unless the preference says
     otherwise; blind mode keeps it, since it reveals nothing about
     correctness.
     The profile is read fresh here, and under its own names, for two
     reasons. Fresh, because "average" and "best" are computed from the
     sessions recorded so far, which include the run that has just
     finished when Repeat or Next calls this again. Its own names,
     because this function declares `const prefs` further down (the
     live aids read it), and a bare `prefs` here would resolve to that
     binding while it is still uninitialised: a ReferenceError that left
     every practice page on "Could not load". */
  {
    const paceProfile = getActive() || profile;
    const pacePrefs = paceProfile.preferences || {};
    let paceWpm = paceTargetWpm(paceProfile, pacePrefs, state.mode, paceBestKeys(target));
    /* Repeat with "Race your last try on Repeat" on (plans/options.md,
       section 1): this one run races the try just finished, in place of
       the usual target. One use: the next run, of any kind, is back to
       the usual one. */
    const repeatWpm = state._repeatPaceWpm || 0;
    state._repeatPaceWpm = 0;
    if (repeatWpm > 0 && pacePrefs.paceRepeat === true) paceWpm = Math.max(1, Math.round(repeatWpm));
    /* An interval or tempo run (release 40, P3; pages/endurance-run.js)
       has a pace cursor whatever the setting, at each block's speed. */
    const trainPace = endurance && endurance.active ? endurance.pace() : null;
    /* An open duel (open duels, part two; pages/duel-run.js): a
       challenger races the maker's run as the pace cursor, whatever the
       setting, in place of the usual target. */
    const duelGhost = ranked && typeof ranked.ghost === "function" ? ranked.ghost() : null;
    if (duelGhost && engine.renderer) {
      paceCaret = new PaceCaret(engine, duelGhost.wpm, cursorLook(pacePrefs, paceProfile.settings).pace, duelGhost.charsAt);
      paceCaret.duel = duelGhost.from;
      /* A live duel puts the other person's picture on their cursor. */
      if (typeof duelGhost.decorate === "function") duelGhost.decorate(paceCaret.el);
    } else if (trainPace && engine.renderer) paceCaret = new PaceCaret(engine, trainPace.wpm, cursorLook(pacePrefs, paceProfile.settings).pace, trainPace.charsAt);
    else if (paceWpm > 0 && engine.renderer) paceCaret = new PaceCaret(engine, paceWpm, cursorLook(pacePrefs, paceProfile.settings).pace);
    window.__ttPaceCaret = paceCaret;
    /* The typical typist (release 51; engine/site-totals.js): on one of
       the site's own texts, the ghost races the middle speed of everyone
       who typed it, once the account service has it from ten runs or
       more. It comes when the answer does, and runs from the time the
       test began, as any pace cursor does; with no answer, no service
       (a build without accounts), or any other text, there is none. */
    const typicalKey = !trainPace && !paceCaret && pacePrefs.paceCaret === "typical" && engine.renderer ? siteText() : null;
    if (typicalKey) {
      const eng = engine;
      const shape = cursorLook(pacePrefs, paceProfile.settings).pace;
      typicalSpeed(typicalKey).then((wpm) => {
        if (!wpm || engine !== eng || eng.finished || paceCaret) return;
        paceCaret = new PaceCaret(eng, wpm, shape);
        paceCaret.typical = typicalKey;
        window.__ttPaceCaret = paceCaret;
      }).catch(() => {});
    }
    /* A crowd of ghosts (release 59; pages/crowd-run.js): on the daily
       text, the ranked Daily or the same words typed as an ordinary run,
       up to four faint cursors race beside any pace cursor: runs already
       submitted to today's daily board near this person's speed, with no
       names. They come when they are ready and run from the time the
       test began. A build without accounts, Ghosts on the daily text off,
       or any other text: none, and nothing is loaded; no answer from the
       service: none, and nothing says so. */
    const crowdBoard = ranked ? (ranked.spec && ranked.spec.daily ? ranked.board : null) : state._dailyText;
    if (crowdBoard && engine.renderer && pacePrefs.crowdGhosts !== false && document.querySelector('meta[name="gt-api"]')) {
      const eng = engine;
      import("./crowd-run.js")
        .then((m) => m.startCrowd({ engine: eng, board: crowdBoard, text: target, profile: paceProfile, current: () => engine === eng && !eng.finished }))
        .then((c) => {
          if (!c) return;
          if (engine !== eng || crowd) { c.destroy(); return; }
          crowd = c;
          window.__ttCrowd = crowd;
        })
        .catch((err) => console.warn("[crowd]", err));
    }
  }
  /* What else depends on the runs recorded so far, read fresh for the
     same reason: the recent average, the speed bar's scale, and the
     Caps Lock switch (plans/options.md, section 1). Before engine.start,
     while the line above the text is still hidden. */
  {
    const fresh = getActive() || profile;
    capsWarn = (fresh.preferences || {}).capsLockWarning !== false;
    if (!capsWarn) showCaps(false);
    paintRecentAverage(fresh);
    const best = runsInMode(fresh, state.mode).reduce((m, s) => Math.max(m, s.wpm), 0);
    barScaleWpm = best > 0 ? best : 100;
    barLast.time = barLast.wpm = barLast.acc = -1;
    for (const k of ["time", "wpm", "acc"]) setBar(k, 0);
  }
  engine.start(target, { before: spotBefore() });
  /* Number pad: each column as wide as the round's longest figure, so
     a round of short figures sits close (owner, December 19, 2026). */
  if (state.mode === "numpad") {
    let longest = 1, run = 0;
    for (const c of engine.targetArr) { run = c === " " ? 0 : run + 1; if (run > longest) longest = run; }
    textEl.style.setProperty("--pad-w", `${longest}ch`);
  } else textEl.style.removeProperty("--pad-w");
  /* A quote with a board of its own: a ticket is asked for now, before
     the run begins, so the run can post (release 246, lb/quote-board.js). */
  if (!ranked && resultQuoteId() && document.querySelector('meta[name="gt-api"]')) {
    const qid = resultQuoteId();
    import("../lb/quote-board.js").then((m) => m.armQuoteTicket(qid)).catch(() => {});
  }
  /* Spoken words and Listen only: the first word is said now (a browser
     that waits for a key says it with the first one). */
  stopSpeaking();
  spokenAt = (modIds.includes("speak") || modIds.includes("listenOnly")) && !(dictation && dictation.active) ? -1 : null;
  if (spokenAt !== null) speakStep();
  /* Typed into the test they were typed against, each at the moment it
     was pressed: the engine's clock is lent the key's own time. */
  if (early && early.length && adoptedFirst) {
    const realNow = engine.now;
    let escaped = false;
    try {
      for (const key of early) {
        /* Escape ends the run (or restarts it, by the setting) the way a
           real Escape does, through the input's own handler, once this
           function has finished setting the run up. */
        if (key.k === "Escape") { escaped = true; break; }
        engine.now = () => key.t;
        /* Translated as the engine's own keys are (engine/input-capture.js):
           null is a key the translation leaves alone, and "" one that types
           nothing yet. */
        const out = key.e && keyOptions.emulateKey ? keyOptions.emulateKey(key.e) : null;
        if (out !== null && out !== undefined) for (const c of out) engine.onChar(c, key.t, key.i);
        else if (key.k === "Backspace") engine.onBackspace(false);
        else if (key.k.length === 1) engine.onChar(key.k, key.t, key.i);
      }
    } finally { engine.now = realNow; }
    if (escaped) setTimeout(() => inputEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })), 0);
  }
  /* The kept keys are typed and the run is going (or there were none):
     "/" is the test's or search's by data-running from here
     (layouts/base.njk). Cleared only now, so no "/" between the early
     script letting go and the run starting opens search. */
  window.__ttEarlyTyped = false;
  adoptedFirst = false;
  hintEl.textContent = "";
  hintEl.dataset.state = "ready";
  /* Memory: the words show for a few seconds, then hide. */
  state._memorySecs = modIds.includes("memory") ? startMemory(textEl, wordCount(target)) : 0;

  // Each startEngine() reassigns this so the global Stop listener
  // (bound once below at module load) always finds the current
  // engine. Direct closure references would go stale on restart.
  window.__tt = engine;
  /* A new run is not paused: Pause, in the run's line and in a phone's header,
     says so again after a run that ended paused. */
  paintPauseButton(engine);

  // The title above the text, the way back, and the caption under it.
  // Layout classes were already applied before engine.start() so the
  // caret is positioned correctly within the padded reader card.
  renderHead();
  renderBackLink();
  renderCaption();
  /* The page's heading and title name the test, the words of a
     non-English list carry their language, and a screen reader is
     told the word to type, the next one, and how the run went
     (accessibility plan, phase 2). After the title and caption, so the
     input can be described by them: a lesson's keys and their fingers,
     what a challenge takes, the page of a book. */
  {
    const name = testLabel();
    const h = document.getElementById("tt-heading");
    if (h) h.textContent = name;
    /* The home page keeps its own title; the practice page's names the test. */
    /* A Wikipedia article is not named in the tab's title: the analytics
       script reads the title with every page view and event. */
    if (document.body.dataset.page !== "home") document.title = `${isWiki() ? "A Wikipedia article" : name} | GuerillaType`;
    const lang = listLang();
    if (lang) textEl.setAttribute("lang", lang); else textEl.removeAttribute("lang");
    if (srReader) srReader.detach();
    /* Spoken words, when on, is the one voice during the run: the
       screen reader is told only the start and the end (a11y/speech.js). */
    const nowPrefs = (getActive() || profile).preferences || {};
    const sp = speechPrefs(nowPrefs);
    const dictating = !!(dictation && dictation.active);
    const speaking = dictating || levelFor(sp.level, state.mode) !== "off";
    /* A mode that hides its text (pages/puzzle-run.js) shows its prompt
       in place of the text: the input is described by the prompt, and
       the reader says no word of the hidden text. */
    if (puzzle) puzzle.start(engine);
    const puzzleHides = !!(puzzle && puzzle.shieldsText);
    srReader = attachTestReader(engine, {
      host: stage, input: inputEl, label: name, lang,
      level: speaking || puzzleHides ? "results" : readAloudLevel(nowPrefs),
      /* The text is the answer here: the reader never names it. */
      answer: puzzleHides || dictating,
      extraDescribedBy: puzzleHides ? ["tt-puzzle-label", "tt-puzzle-prompt", "tt-lesson-header", "tt-caption"] : [...(dictating ? ["tt-dictation-status"] : []), "tt-lesson-header", "tt-caption"],
    });
    if (speaker) speaker.stop();
    /* In a dictation the one voice is the dictation's own. */
    const dictSpeaker = dictation ? dictation.start(engine, { lang: textLang(), prefs: nowPrefs, lines: !!state._dictLines }) : null;
    speaker = dictSpeaker || createSpeaker({
      ...sp, mode: state.mode, lang: textLang(), layout: runLayout(),
      mistakes: speaking && readAloudLevel(nowPrefs) === "words-errors",
      onNoVoice: noVoiceNote,
    });
    if (speaking && !dictating) {
      const eng = engine;
      const prevErr = eng.onError;
      eng.onError = (ch, expected, cur) => {
        try { prevErr(ch, expected, cur); } finally { if (speaker && engine === eng) speaker.mistake(expected); }
      };
      speakAt();
    }
  }
  // The toggle's key depends on what buildText() just resolved (a
  // corpus piece vs. a plain custom text), so sync it here, not at
  // module load.
  syncAutoAdvanceButton();
  syncDecorButtons();
  syncLongTextItems();
  syncQuoteSteps();
  hideLastRun();
  syncHighlights();

  // Live aids — driven by per-profile preferences. Re-read profile
  // fresh each start so toggles made in Settings (potentially in a
  // different tab) apply on next session boot. URL param ?vkbd=1
  // turns the typing keyboard on even if the preference is off,
  // useful for quick testing without going through Settings.
  const freshProfile = getActive();
  const prefs = (freshProfile && freshProfile.preferences) || profile.preferences || {};
  const typingKb = !!tapping;
  // target may be a string or paragraph array — derive first char.
  const firstCh = hintKey(keyFor(Array.isArray(target) ? (target[0] && target[0][0]) : (target && target[0]), LIBRARY_MODES.has(state.mode) || !!ownWay()));
  /* The finger colors: over the caps, or resting on a build with colors of its
     own, where a lesson that teaches the keys shows them as marks. */
  const lessonKeys = lessonKeyboardWanted(prefs.handGuide, { mode: state.mode, lessonId: state.lessonId }), fingers = fingerColorsOf(freshProfile || profile), html = document.documentElement;
  if (fingers === "on") html.setAttribute("data-finger-colors", "true"); else html.removeAttribute("data-finger-colors");
  html.toggleAttribute("data-finger-marks", fingers === "rest" && lessonKeys);
  /* The typing keyboard takes the drawing's place: it marks the next
     key itself, and two keyboards would only push the text up. */
  if ((prefs.showVirtualKeyboard || lessonKeys) && !typingKb) {
    /* The build as the workbench draws it (keyboards/shown.js), with the aids
       of the person's own over it. */
    const { look } = drawTypedKeyboard(freshProfile || profile, runLayout());
    document.getElementById("tt-live-keyboard")?.toggleAttribute("data-lesson", !prefs.showVirtualKeyboard);
    setKeyboardHidden(prefs.keyboardHidden === true);
    /* A partner keyboard as the board (release K9) lends its voice and lights to what the build leaves unset. Its definition comes from the account service, so the typing page asks once, only when a build names a board it does not know, and draws it when it arrives. */
    knowDeskPartner(freshProfile).then((known) => {
      if (!known) return;
      const again = getActive() || freshProfile, pr = (again && again.preferences) || prefs, w = wornFor(again);
      /* never in the middle of a run: the keys do not move under a person's hands */
      if (lookFor(again, undefined, w).board !== look.board && !typingRun()) rememberKeyboardBox(boxKey(drawnLayout(pr, runLayout()), drawTypedKeyboard(again, runLayout()).look));
      else { setKeyboardBuild(resolveBuild(pr, undefined, w)); skinLater(again).then((sk) => { if (sk) setKeyboardSkin(sk); }).catch(() => {}); setKeyboardAlive(aliveOf(again)); }
      refreshKeyboardVoice();
    }).catch(() => {});
    rememberKeyboardBox(boxKey(drawnLayout(prefs, runLayout()), look));
    highlightChar(firstCh || null);
  } else {
    showLiveKeyboard(false);
  }
  /* The hand guide (viz/hand-guide.js): in the lessons that teach the
     keys unless Settings says always or never. The typing keyboard is
     tapped, not touch typed, so the hands step aside for it. */
  if (handGuideWanted(prefs.handGuide, { mode: state.mode, lessonId: state.lessonId }) && !typingKb) {
    mountHandGuide(runLayout());
    showHandGuide(true);
    handGuideNext(firstCh || null);
  } else {
    showHandGuide(false);
  }
  paintUseKeys();
  if (listRun() && listTaps !== tapping) { listTaps = tapping; if (isTouchFirstDevice() || tapping) writeFirstTest(); }
  offerKeyCard();
  if (prefs.showTicker) {
    mountLiveTicker();
    showLiveTicker(true);
  } else {
    showLiveTicker(false);
  }

  /* The typing keyboard (Settings > Keyboard > This device): the site's
     own keyboard, in the chosen layout, typed by touch in place of the
     device's. Off by default everywhere, a computer included. Its keys
     cover every character the text can ask for: this text's, and for a
     word list the whole list's, since a timed test draws more words. */
  if (typingKb) {
    /* A mix draws from every list in it, so the keys cover each. */
    typingKbOpts = {
      needed: tapNeeds,
      free: !(Array.isArray(target) ? target.length : target),
      look: touchLook(), onLook: (look) => { keepLook(look); if (typingKbOpts) typingKbOpts.look = look; },
      onLayout: (id) => { writeSetting("layout", id); dispatchEvent(new CustomEvent("gt:settings-changed", { detail: { key: "layout" } })); },
      locked: typingRun,
      /* The next key is marked where that is the build's light. */
      /* A lesson that teaches keys always marks it, in the color of the finger
         for it, as the drawing under the text does (release 922). */
      lights: lessonKeys || resolveBuild(prefs, undefined, wornFor(freshProfile || profile)).light.mode === "next" ? "next" : "static",
      fingers: lessonKeys && fingers !== "off",
      onClose: () => {
        typingKbOpts = null;
        tapping = "";
        listTaps = null;
        usePhones();
        Object.assign(prefs, { mobileKeyboard: "off" });
        writeFirstTest();
        paintUseKeys();
      },
    };
    /* In the run's layout, which layout cycling moves on (cycleStep). */
    putKeys({ ...typingKbOpts, layout: tapping });
    if (firstCh) lightKey(firstCh);
  } else {
    typingKbOpts = null;
    dropKeys();
  }
}

/* The keyboard under the text: the active build, drawn by the workbench's own
   function, and over it what the person chose in Settings. Fading reads which
   letters are learned here, once, from the numbers the key map in Stats reads
   (viz/key-fade.js); a lesson labels only the keys it has taught. */
function drawTypedKeyboard(who, typed) {
  const pr = (who && who.preferences) || {}, layout = drawnLayout(pr, typed), shown = showBuild(who, { layout, marks: document.documentElement.hasAttribute("data-finger-marks") });
  setKeyboardFade(shown.look.labels === "fading" ? blankLetters(who, layout) : null);
  setKeyboardTaught(taughtKeys(pr));
  const host = document.getElementById("tt-live-keyboard"), svg = document.getElementById("tt-live-keyboard-svg"), knobbed = shown.look.board === "75";
  if (host) { if (knobbed) host.dataset.knob = shown.look.stage.rest ? "rest" : "below"; else host.removeAttribute("data-knob"); }
  if (host && layout !== "numpad") import("../keyboards/controls.js").then((m) => m.showControls(host, svg, { knobbed })).catch(() => {});
  return shown;
}

/* What the typing keyboard was last mounted with, while it is up, so
   layout cycling can draw it again in the next layout. */
let typingKbOpts = null;

/* Every character of a word list already loaded, for the typing
   keyboard. Kept per list. */
const listCharCache = {};
function listChars(id) {
  if (!id || !Array.isArray(wordlistCache[id])) return "";
  if (listCharCache[id] == null) listCharCache[id] = Array.from(new Set(Array.from(wordlistCache[id].join("")))).join("");
  return listCharCache[id];
}

/* For a run too short to count: which of the two it fell short of. */
function shortfallText(r) {
  const keys = Number(r.failed && r.failed.value) || 0;
  if (keys < MIN_COUNTED_KEYS) return keys === 0 ? "This one had none." : `This one had ${keys} keystroke${keys === 1 ? "" : "s"}.`;
  return `This one lasted ${(Math.max(0, Number(r.ms) || 0) / 1000).toFixed(1)} seconds.`;
}

/* Why a run failed, as a sentence fragment for the results card. */
function failReasonText(f) {
  const r = f || {};
  if (r.reason === "master") return "a wrong key, on master difficulty";
  if (r.reason === "expert") return "a word left with an error in it, on expert difficulty";
  /* In the person's unit, rounded down, with a decimal where the two
     whole numbers would read the same (util/number-look.js belowPair). */
  if (r.reason === "minWpm") { const [v, m] = speedBelow(r.value, r.min, unitNow); return `speed fell to ${v}, under your ${m} minimum`; }
  if (r.reason === "minAcc") { const [v, m] = belowPair(r.value, r.min, 0); return `accuracy fell to ${v}%, under your ${m}% minimum`; }
  if (r.reason === "minBurst") { const [v, m] = speedBelow(r.value, r.min, unitNow); return `a word typed at ${v}, under your ${m} burst minimum`; }
  return "the run did not meet its rules";
}

/* For a run of practice that failed (a lesson, a drill, a book page):
   why the test's rules applied to it, since by default they do not. */
function failedScopeText() {
  const scope = state._runScope;
  if (!scope || scope === "test" || !failRulesApply(scope, testConfig(getActive() || profile).failRulesAlso)) return "";
  return ` You chose to have your difficulty and minimums apply to ${ruleGroupNoun(scope)}. Test rules can change that.`;
}

/* A failed run: shown, then forgotten.

   It gets the results card, with the reason, because the numbers are
   still worth a look. It gets nothing else. recordSession is not
   called, so there is no session row, no personal best, no streak
   day, no achievement and no missed-word entry; the challenge, lesson,
   book and corpus blocks of handleFinish are never reached, so it
   clears nothing; no replay is stored and the card has no Share button
   (a link says "this is a run I did", and this one does not count);
   it never auto-advances; and the keystrokes it fed the in-memory
   adaptive model are taken back out, so the next run that IS recorded
   does not carry them into the profile. No analytics event either:
   the finish events describe completed sessions. */
function handleFailed(result) {
  roundRun(result);
  quietAids();
  /* A failed run is not a run, but its typing was typing (release 311):
     its active time goes to site totals and to Service. */
  meterFinish(result);
  reportRunTime(result, { failed: true });
  if (dictation && dictation.active) dictation.finish(null);
  if (puzzle && puzzle.active) puzzle.finish(null);
  if (srReader) srReader.finish(result);
  result.lang = state.mode === "letters" ? lettersListId() : typedList();
  result.layout = state.layout;
  result._meta = {};
  result._earnedAchievements = [];
  if (modelBeforeRun) {
    try { Object.assign(model, JSON.parse(modelBeforeRun)); } catch {}
  }
  showCard(result);
}

/* Save results (the owner, December 13, 2026): on unless turned off,
   in Settings, After a run, or in the test's Options. Off, a run is
   shown and then forgotten, as a failed run is, and nothing of it is
   sent either: not to Service, not to site totals, not to the
   analytics. A ranked run, a duel and a race are the exception: typing
   one is the choice to send it, so they count as they always do. */
function savingOn() {
  if (ranked || rankedParam) return true;
  try { return ((getActive() || {}).preferences || {}).saveResults !== false; } catch { return true; }
}

/* A run finished while Save results is off: its card, and nothing else.
   recordSession is not called, so there is no run in Stats, no personal
   best, no streak day, no achievement, no mission and no coin; no board,
   Service or site total hears of it; the keystrokes it fed the adaptive
   model are taken back out. The card says so at the top. */
function handleUnsaved(result) {
  quietAids();
  if (dictation && dictation.active) dictation.finish(null);
  if (puzzle && puzzle.active) puzzle.finish(null);
  if (srReader) srReader.finish(result);
  result.lang = state.mode === "letters" ? lettersListId() : typedList();
  result.layout = state.layout;
  result._meta = {};
  result._earnedAchievements = [];
  result._notSaved = true;
  result._saveOff = true;
  result._autoAdvance = false;
  if (modelBeforeRun) {
    try { Object.assign(model, JSON.parse(modelBeforeRun)); } catch {}
  }
  showCard(result);
}

/* A finished run's speed and raw speed to the two decimals the record
   keeps (release 346; session-recorder.js), and its accuracy and
   consistency to one, before anything reads them: the card, the share
   picture and link, the video, the pace and the bests then all see the
   figure the card shows, so a run of 82.16 wpm cannot read 82.20 on its
   daily picture. */
function roundRun(result) {
  /* The unrounded speeds stay beside them, for a unit other than wpm,
     which is converted before it is rounded (cardSpeed). */
  if (result._wpmExact === undefined && Number.isFinite(result.wpm)) result._wpmExact = result.wpm;
  if (result._rawExact === undefined && Number.isFinite(result.raw)) result._rawExact = result.raw;
  for (const k of ["wpm", "raw"]) {
    if (Number.isFinite(result[k])) result[k] = Math.round(result[k] * 100) / 100;
  }
  if (Number.isFinite(result.consistency)) result.consistency = Math.round(result.consistency * 10) / 10;
  /* Accuracy is rounded down, never to the nearest (release 241,
     number-look.js shownAccuracy): 96.97% is 96.9, not 97.0, so the card
     and the link never say more than the keys were, and the replay of the
     same keys reads the same. */
  if (Number.isFinite(result.accuracy)) result.accuracy = Number(shownAccuracy(result.accuracy, true));
}

/* The end of a run: the voice stops and the hands rest. */
function quietAids() {
  if (speaker) speaker.stop();
  endKeyboardVeil();
  handGuideNext(null);
}

/* The end of a run and its card each read the profile dozens of times
   over. Each is one pass, with one reading between its saves
   (profiles.js, readingOnce). */
function finishRun(result) { readingOnce(() => handleFinish(result)); }
function showCard(result) {
  if (lateLoaded) { readingOnce(() => renderResults(result)); return; }
  /* A run that is not kept, ended before the card's parts have come. */
  quickCard(result);
  loadLate().then(() => { if (resultsEl._quick === result) showCard(result); }, (err) => console.warn("[results]", err));
}
/* The card's own head: why a run is not kept, where it is not. In the first
   look too, so that nothing under it moves when the whole card comes. */
function introHtml(r) {
  return `<header class="results__intro">
      ${r.failed && r.failed.reason === "short" ? `
      <h2 class="results__heading" id="tt-failed" data-reason="short">Too short to count</h2>
      <p class="results__sub">${htmlEscape(SHORT_RUN_MESSAGE)} ${htmlEscape(shortfallText(r))}</p>` : r.failed ? `
      <h2 class="results__heading" id="tt-failed" data-reason="${htmlEscape(r.failed.reason || "")}">Failed: ${htmlEscape(failReasonText(r.failed))}</h2>
      <p class="results__sub">This run is not saved: it sets no best and counts toward nothing.${htmlEscape(failedScopeText())}</p>` : r._saveOff ? `
      <h2 class="results__heading" id="tt-save-off">Not saved</h2>
      <p class="results__sub">Save results is off, so this run is not in your stats and counts toward nothing. <button type="button" class="tt-flags__btn" id="tt-save-on" data-save-on>Turn saving on</button></p>` : r._notSaved ? `
      <h2 class="results__heading sr-only">Here's how you did</h2>
      <p class="results__sub results__sub--warn" id="tt-not-saved" role="alert">${htmlEscape(NO_ROOM_MESSAGE)}</p>` : `
      <h2 class="results__heading sr-only">Here's how you did</h2>`}
    </header>`;
}
/* The card's first look, before its parts have come: the figures of the top
   row, laid out by the same code in the same places, and what comes next. The
   verdict and what was earned have their room, so that nothing moves when
   the whole card takes its place. */
function quickCard(r, line = "") {
  const prefs = ((getActive() || profile).preferences) || {}, secs = Math.max(0, Number(r.ms) || 0) / 1000, whole = Math.round(secs);
  const button = (label, attrs, main) => `<button class="btn results__btn${main ? " btn--primary" : ""}" type="button" ${attrs}><span class="results__btn-label">${label}</span></button>`;
  const meta = bestAhead(r);
  /* What is next in a book, a course, or a challenge is the whole card's to say. */
  const plain = !state.bookSlug && !state.lessonId && !state.drillId && !activeChallenge && !state.customId && state.mode !== "custom" && !state._customLessonId;
  const next = plain ? button("Next test", 'onclick="window.ttRestart && window.ttRestart()"', true) : "";
  dropResultsReplay();
  resultsEl._quick = r;
  resultsEl._quickLate = lateGuess(r, meta);
  resultsEl._quickRoom = null;
  resultsEl.innerHTML = `${introHtml(r)}<div class="results__head"></div>${line ? `<p class="results__note" role="status">${htmlEscape(line)}</p>` : ""}
    <div class="results__parts"><div class="results__actions" data-part="actions">${ranked ? "" : next + button("Repeat", 'id="tt-repeat" onclick="window.ttRepeat && window.ttRepeat()"', !next)}</div></div>`;
  const spot = document.createElement("div");
  spot.className = `results__room${(getActive() || profile).lifetime?.sessions ? "" : " results__room--first"}`;
  if (!r.failed && !r._notSaved) resultsEl._quickRoom = spot;
  resultsEl._card = {
    measures: {
      speed: { value: cardSpeed(r.wpm, r._wpmExact), label: unitNow }, cpm: { value: speedValue(exactWpm(r), "cpm"), label: "cpm" },
      accuracy: { value: `${shownAccuracy(r.accuracy, showDecimals(prefs))}%`, label: "accuracy" }, raw: { value: cardSpeed(r.raw, r._rawExact), label: `${unitNow} raw` },
      time: { value: secs < 9.95 ? `${Math.round(secs * 10) / 10}s` : whole < 60 ? `${whole}s` : `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`, label: "time" },
    },
    pbHtml: verdictLine(r, meta), whyHtml: whyHtml(meta, whyLine(r, meta)),
    leadHtml: `<p class="results__meta">${htmlEscape(cardLineFor(r))}</p>`,
    metaHtml: "", coins: resultsEl._quickRoom, late: resultsEl._quickLate,
  };
  layoutCard();
  resultsEl.dataset.guard = "";
  cardArmed = false;
  keptEnter = false;
  resultsShownAt = performance.now();
  resultsEl.hidden = false;
  setTimeout(armCardWhenQuiet, GUARD_MIN_MS);
}

function handleFinish(result) {
  flushStarted();
  testLinkRunEnded();
  roundRun(result);
  /* Its active time (release 311), before anything records it. */
  meterFinish(result);
  quietAids();
  stopFlash();
  showFocusLost(false);
  stopSpeaking();
  /* A ranked run is posted first, and waits a moment to hear whether it
     counts, so that all it earns is settled once (engine/paid.js). */
  if (ranked && ranked.judge && !result._judged && !result.failed && savingOn()) {
    result._judged = true;
    ranked.judge(result, { stopped: !!(engine && engine._stopped), layout: state.layout }, (no) => { result.uncounted = no; finishRun(result); });
    return;
  }
  /* Where this run stopped in the whole text, for Read (below): the
     start of the text when it was typed to the end. */
  {
    const reached = Number(result.endCursor) || 0;
    state._afterRunAt = reached >= (Number(result.targetLen) || 0) ? 0 : (state._resumeFrom || 0) + reached;
  }
  /* Where this run stopped, for coming back to it; a run typed to the
     end clears the spot. Before anything that may end here: a run too short to
     count, or failed, still moved the cursor. */
  if (state._spotKey && state._spotFullLen) {
    const reached = Number(result.endCursor) || 0;
    const done = reached >= (Number(result.targetLen) || 0);
    if (done) saveSpot(state._spotKey, 0, state._spotFullLen);
    else if (reached > 0) saveSpot(state._spotKey, (state._resumeFrom || 0) + reached, state._spotFullLen, state._skipBefore);
    state._spotSaved = reached;
  }
  /* The speed a Repeat races, when that is turned on: this try's,
     failed or not, since Repeat is offered either way. */
  state._lastRunWpm = Number(result.wpm) || 0;
  /* The run's test modifiers, as their code (engine/modifiers.js): kept
     with the run, named on its card and in history, and the reason it
     sets no best (engine/test-rules.js, "modified"). With layout
     cycling the run is filed under the layout it began in. */
  const modIds = state._mods || [];
  result.mods = modIds.length ? encodeMods(state._modSet, modIds) : "";
  if (result.failed) { handleFailed(result); return; }
  if (!savingOn()) { handleUnsaved(result); return; }
  /* The tags chosen before the test go on the run (engine/social.js,
     runTagsOf). */
  try { result.tags = runTagsOf(getActive()); } catch { result.tags = []; }
  /* What the profile proved before this run wrote anything (an
     endurance or a More modes best, a book's paragraphs, a piece typed
     to its end): those achievements were earned earlier, and the card
     gives them one line, not a list (engine/achievements.js, passing). */
  let achBefore = null, provedBefore = null;
  try { if (achievementsPassing) achBefore = achievementsPassing(getActive()); else provedBefore = JSON.parse(JSON.stringify(getActive())); } catch { achBefore = null; }
  /* Endurance (release 25): the whole run's numbers, a resumed part
     included, its splits and its record, before anything reads them. */
  result._endurance = endurance && endurance.active ? endurance.finish(result, !!(engine && engine._stopped)) : null;
  /* Dictation (release 26): the text shows, and the words are counted. */
  result._dictation = dictation && dictation.active ? dictation.finish(result) : null;
  /* The modes on /modes/ (release 114 on): the text shows, the best is kept. */
  result._puzzle = puzzle && puzzle.active ? puzzle.finish(result) : null;
  /* A live race says its end once the service has answered, with the
     service's figure, so the run is heard and shown at one speed. */
  const reader = srReader;
  if (reader && ranked && ranked.holdFinish) ranked.holdFinish((own) => reader.finish(own ? { ...result, _wpmExact: own.wpm, accuracy: own.acc } : result));
  /* Said once the run is recorded, a moment on, so it can say a best. */
  else if (reader) setTimeout(() => reader.finish(result, { newBest: !!(result._meta && result._meta.newBest) && !result.failed && !result._notSaved }), 0);
  result.lang = state.mode === "letters" ? lettersListId() : typedList();
  result.layout = state.layout;
  if (cycle) result.layout = cycle.first;
  const wpm = Math.round(result.wpm || 0);
  const acc = Math.round(result.accuracy || 0);
  const stopped = !!(engine && engine._stopped);
  // Two-note completion chime (respects sound-theme=off and the
  // volume preference; both checked inside playFinish).
  if (!stopped) playFinish();
  Analytics.sessionFinish({
    mode: state.mode,
    lang: state.language,
    layout: state.layout,
    wpm, acc,
    duration: state.duration || null,
    words: state.words || null,
    chars: result.chars || 0,
    stopped,
  });
  if (stopped) Analytics.sessionStopped({ mode: state.mode, wpm, acc });
  // Bucketed distribution events feeding /community-stats/. Wrapped
  // in try/catch + Analytics.custom fallback so a stale cached
  // analytics.js (without these named helpers) can't crash the
  // post-session flow. Even when Analytics.wpmBucket is undefined,
  // Analytics.custom always exists.
  try {
    const EMIT_FALLBACK_NAMES = {
      wpmBucket: "wpm_bucket",
      accBucket: "acc_bucket",
      modeCompleted: "mode_completed",
      langUsed: "lang_used",
      practiceVolume: "practice_volume_bucket",
      bookCompletion: "book_completion",
      sessionDist: "session_dist",
      worstChar: "worst_char",
      worstFinger: "worst_finger",
      fingerAcc: "finger_acc",
      worstWord: "worst_word",
    };
    const emit = (name, props) => {
      const fn = Analytics && Analytics[name];
      if (typeof fn === "function") fn(props);
      else if (Analytics && typeof Analytics.custom === "function") {
        Analytics.custom(EMIT_FALLBACK_NAMES[name] || name, props);
      }
    };
    emit("wpmBucket", { bucket: _wpmBucket(wpm), mode: state.mode });
    emit("accBucket", { bucket: _accBucket(acc), mode: state.mode });
    emit("modeCompleted", { mode: state.mode });
    if (state.language) emit("langUsed", { lang: state.language });
    const prof = profile || {};
    const sessions = ((prof.lifetime && prof.lifetime.sessions) || 0) + 1;
    const volumeBucket = _practiceVolumeBucket(sessions);
    emit("practiceVolume", { bucket: volumeBucket });
    // Compound event for cross-tab derivations -- avg accuracy per
    // wpm bracket, wpm distribution per practice tier, etc. Single
    // event with all four buckets so Umami's event-data view can
    // group on any combination.
    emit("sessionDist", {
      wpm: _wpmBucket(wpm),
      acc: _accBucket(acc),
      mode: state.mode,
      volume: volumeBucket,
    });
  if (state.bookSlug) {
      const completed = (result.endCursor || 0) >= (result.targetLen || 0) && acc >= 80 && !(result.skipped && result.skipped.chars > 0);
      /* A library slug is a public book id and says something useful in
         aggregate. A custom slug is "custom:c_9f3a1b" -- an id for a
         file on one person's device, which tells the analytics nothing
         and is not ours to send. Report the kind instead. */
      emit("bookCompletion", {
        book: isCustomBook(state.bookSlug) ? "custom" : isWiki() ? "wikipedia" : isSong() ? "song" : isEb() ? "encyclopedia" : isRhyme() ? rhymeKind() : shortKind() || publicParam(state.bookSlug),
        event: completed ? "finished" : "started",
      });
    }

    // ── Most-missed character / finger / word ──────────────────
    // Per-session "weakest spots". Each fires once at session-
    // finish; Umami's categorical aggregation turns the firehose
    // into a community-wide ranking on /community-stats/.
    const target = String(result.target || "");
    const errorCursors = Array.isArray(result.erroredCursors) ? result.erroredCursors : [];
    if (target && errorCursors.length) {
      // Worst character.
      const charMiss = {};
      for (const c of errorCursors) {
        const ch = target[c];
        if (!ch || ch === " ") continue;
        charMiss[ch] = (charMiss[ch] || 0) + 1;
      }
      let worstCh = null, worstChCount = 0;
      for (const k of Object.keys(charMiss)) {
        if (charMiss[k] > worstChCount) { worstCh = k; worstChCount = charMiss[k]; }
      }
      /* char and word below are literally cut out of the target. For a
         library book or a wordlist that is public text; for someone's
         own import it is a piece of their document, so it does not go.
         finger_acc / worst_finger stay either way -- a finger name comes
         from the keyboard layout, not from the text. */
      /* The "my missed words" drill is made of words from this list,
         and some of them are words of the person's own texts. It is
         treated as own text here for that reason. */
      /* A Wikipedia article is kept out the same way: a word cut from it
         would say what the person reads, which analytics never do. */
      const ownText = isOwnText() || state.language === "missed" || isOwnList(state.language) || isWiki();
      if (worstCh && !ownText) emit("worstChar", { char: worstCh, missCount: worstChCount });

      // Per-finger totals + misses.
      const layout = state.layout || "qwerty";
      const fingerTotal = {}, fingerMiss = {};
      for (let i = 0; i < target.length; i++) {
        const f = fingerForKey(target[i], layout);
        if (!f) continue;
        fingerTotal[f] = (fingerTotal[f] || 0) + 1;
      }
      for (const c of errorCursors) {
        const f = fingerForKey(target[c], layout);
        if (!f) continue;
        fingerMiss[f] = (fingerMiss[f] || 0) + 1;
      }
      let worstFinger = null, worstFingerAcc = 101;
      for (const f of Object.keys(fingerTotal)) {
        const tot = fingerTotal[f];
        const errs = fingerMiss[f] || 0;
        const a = tot > 0 ? Math.round(((tot - errs) / tot) * 100) : 100;
        emit("fingerAcc", { finger: f, bucket: _accBucket(a) });
        if (a < worstFingerAcc) { worstFinger = f; worstFingerAcc = a; }
      }
      if (worstFinger) {
        emit("worstFinger", { finger: worstFinger, accBucket: _accBucket(worstFingerAcc) });
      }

      // Worst word.
      const wordRanges = [];
      let inW = false, wStart = 0;
      for (let i = 0; i <= target.length; i++) {
        const ch = i < target.length ? target[i] : " ";
        const isW = ch !== " " && i < target.length;
        if (isW && !inW) { wStart = i; inW = true; }
        else if (!isW && inW) { wordRanges.push([wStart, i]); inW = false; }
      }
      const wordMiss = {};
      for (const c of errorCursors) {
        for (let i = 0; i < wordRanges.length; i++) {
          const a = wordRanges[i][0], b = wordRanges[i][1];
          if (c >= a && c < b) {
            const w = target.slice(a, b).toLowerCase();
            if (w.length >= 2) wordMiss[w] = (wordMiss[w] || 0) + 1;
            break;
          }
        }
      }
      let worstWord = null, worstWordCount = 0;
      for (const k of Object.keys(wordMiss)) {
        if (wordMiss[k] > worstWordCount) { worstWord = k; worstWordCount = wordMiss[k]; }
      }
      if (worstWord && !ownText) emit("worstWord", { word: worstWord, missCount: worstWordCount });
    }
  } catch {}
  // 100 % accuracy + non-trivial length is a celebration event.
  if (acc === 100 && (result.chars || 0) >= 80) {
    Analytics.perfectSession({ mode: state.mode, wpm, chars: result.chars });
  }
  // Speed milestones (50 / 75 / 100 / 125 / 150 wpm).
  if (wpm >= 50) {
    const tier = wpm >= 150 ? 150 : wpm >= 125 ? 125 : wpm >= 100 ? 100 : wpm >= 75 ? 75 : 50;
    Analytics.speedMilestone({ mode: state.mode, tier, wpm });
  }
  // Lesson + challenge outcome (passed/failed semantics derived from
  // the engine's pass criteria when state.lessonId or activeChallenge
  // is set).
  if (state.lessonId != null) {
    const passed = lessonPassed(wpm, acc, state.lessonId);
    if (passed) Analytics.lessonPassed({ lesson: state.lessonId, wpm, acc });
    else Analytics.lessonFailed({ lesson: state.lessonId, wpm, acc });
  }
  if (activeChallenge && activeChallenge.id) {
    /* One verdict, the same one the card and the bests use below, so a
       challenge that scores only part of the run reports that part. */
    const passed = evaluateGoal(activeChallenge.goal, result, activeChallenge.rules, unitNow).passed;
    if (passed) Analytics.challengeCompleted({ challenge: activeChallenge.id, wpm, acc });
    else Analytics.challengeFailed({ challenge: activeChallenge.id, wpm, acc });
  }
  {
    // session-recorder appends a lessonResults entry and indexes
    // sessionsByLesson off this field, generically — a pinned custom
    // text needs nothing more than to be named here.
    const lk = lessonKeyOf();
    if (lk != null) result.lessonId = lk;
  }
  if (state.drillId != null) result.drillId = state.drillId;
  if (state.bookSlug) {
    // Record per-paragraph progress, but ONLY for paragraphs the user
    // actually typed past. result.endCursor is how far the cursor
    // advanced into the joined target. We compare against each
    // paragraph's cumulative end offset (state._pageParaEnds) and
    // only mark paragraphs whose end is at-or-before endCursor.
    const ids = Array.isArray(state._pageParaIds) ? state._pageParaIds : [];
    const ends = Array.isArray(state._pageParaEnds) ? state._pageParaEnds : [];
    const reached = result.endCursor || 0;
    let completedIds = [];
    if (state.bookParaId && !ids.length) {
      // Single-paragraph mode — completed if cursor reached end.
      if (reached >= (result.targetLen || 0) && !skippedWithin(result, 0, result.targetLen || 0)) completedIds = [state.bookParaId];
    } else {
      // Page mode — walk paragraphs and check each end offset. A
      // paragraph with any part skipped (Skip sentence, Skip paragraph)
      // was not typed, and is not marked.
      ids.forEach((pid, i) => {
        const start = i === 0 ? 0 : (ends[i - 1] || 0) + 1;
        if ((ends[i] || 0) <= reached && !skippedWithin(result, start, ends[i] || 0)) completedIds.push(pid);
      });
      /* A page left part way and finished on a later visit: the paragraphs
         typed on the first visit, before the spot the run resumed at, are
         typed too (the same as a page typed straight through). */
      if (Array.isArray(state._typedBeforeIds) && state._typedBeforeIds.length) {
        completedIds = state._typedBeforeIds.filter((pid) => !completedIds.includes(pid)).concat(completedIds);
      }
    }
    /* Popular passages (release 74): each paragraph typed to the end, of
       a site book, counts once for this device, by the book's own
       numbers alone, only with Count passages on and the service in the
       build, and never from a run flagged as faster than a person types
       (engine/popular-passages.js). */
    if (completedIds.length && !result.suspect && document.querySelector('meta[name="gt-api"]')) {
      const slug = state.bookSlug, ch = state.bookCh || 0, done = completedIds.slice();
      import("../engine/popular-passages.js").then((m) => { if (m.isSiteBook(slug)) m.countPassages(slug, ch, done); }).catch(() => {});
    }
    updateActive((p) => {
      p.bookProgress = p.bookProgress || {};
      let bp = p.bookProgress[state.bookSlug] = p.bookProgress[state.bookSlug] || { typed: {}, lastChapter: 0, lastParagraphId: null };
      // Same rule as the reader: marks saved against a different chapter
      // structure no longer point at the text they were made for.
      const sig = state._book ? bookSig(state._book) : null;
      if (sig && bp.sig !== sig) {
        bp = p.bookProgress[state.bookSlug] = { typed: {}, lastChapter: 0, lastParagraphId: null, sig };
      }
      for (const pid of completedIds) {
        bp.typed[`${state.bookCh}:${pid}`] = { wpm: result.wpm, acc: result.accuracy, at: new Date().toISOString() };
      }
      bp.lastChapter = state.bookCh;
      /* Which PAGE the reader was on, not only which paragraph. The
         library page recomputes a page from lastParagraphId when it
         opens, but /texts/ paints its "Resume" link before it has the
         chapters in hand, and a resume that always landed on page 1 of
         the right chapter is not a resume. Written in page mode only;
         paragraph mode has no page to record. */
      if (state.bookPage != null) bp.lastPage = state.bookPage;
      if (completedIds.length) bp.lastParagraphId = completedIds[completedIds.length - 1];
      return p;
    });
    /* A run of one of your texts, read by chapter: note when, so Your
       texts can open on the one typed last (engine/custom-text.js). */
    if (isCustomBook(state.bookSlug) && customText) {
      try { paintOwnNow(document.getElementById("tt-book-header")); } catch {}
      try {
        if (customText.noteTyped(customBookId(state.bookSlug), "chapter") === false && !state._placeNotKeptSaid) {
          state._placeNotKeptSaid = true;
          toast(customText.notKept("Your place in this text"), "bad");
        }
      } catch {}
    }
  }
  // Auto-advance is an opt-in, per-mode preference (the Auto button
  // in the toolbar, or /settings/). Never on a run the user ended
  // with Esc/Stop -- they asked to see the card -- and never on a
  // result the engine flagged as suspect. Phones and tablets have it
  // too (the owner's decision of 1 November 2026; it used to be
  // refused there): when the text still has the phone's keyboard, the
  // engine keeps it and the next key types (TypingEngine.start), and
  // otherwise one tap on the text starts the next run. The old 10 s
  // countdown is gone: when it fires, the next run loads in place and
  // waits for a keystroke.
  result._autoAdvance = !ranked && !stopped && !result.suspect && autoAdvanceOn() && !(qualify && qualify.holds(result, qualifySetup()));
  // Corpus item completion (quotes / idioms / parables / poetry).
  // Recorded only when the user typed all the way through AND
  // accuracy was at least 80% — same threshold as book auto-advance.
  // Driven by state._customMeta which carries kind + sourceId from
  // the corpus page click-through (or from quote mode's qid resolver).
  const cm = state._customMeta;
  if (cm && cm.kind && cm.sourceId
      && (result.endCursor || 0) >= (result.targetLen || 0)
      && !(result.skipped && result.skipped.chars > 0)
      && result.accuracy >= 80
      /* A poem typed in parts is typed when its last part is. */
      && !(cm.of && cm.part < cm.of)) {
    updateActive((p) => {
      p.corpusProgress = p.corpusProgress || {};
      const bucket = p.corpusProgress[cm.kind] = p.corpusProgress[cm.kind] || {};
      /* A piece whose typed text changed marks which text was typed
         (engine/stale-marks.js). */
      bucket[cm.sourceId] = { wpm: result.wpm, acc: result.accuracy, at: new Date().toISOString(), ...(cm.changed ? { v: cm.changed } : {}) };
      return p;
    });
  }
  /* Evaluated here rather than in the challenge block below because
     the record is written first and a link says whether the challenge
     was cleared. evaluateGoal is pure -- goal plus numbers in, a
     verdict out -- so reading it early changes nothing. */
  const challengeOutcome = activeChallenge ? evaluateGoal(activeChallenge.goal, result, activeChallenge.rules, unitNow) : null;
  /* The four character counts the history table shows, read off the
     keystroke log the same way the card below reads it, so the row
     and the card cannot disagree. Four small integers, which is all
     a stored session has room for. */
  try { result.charStats = charStats(result.keylog, result.target, { ms: result.ms, prefs: runPrefs, locale: runLocale(), mode: state.mode, plainLetters: engine ? engine.plainLetters : undefined }); } catch {}
  /* The kinds of error (engine/error-kinds.js; release 30), read off
     the same log: each wrong key named, kept with the run. */
  try { result.errorKinds = errorKinds(result.keylog, result.target, { ms: result.ms, prefs: runPrefs, locale: runLocale(), mode: state.mode, layout: runLayout(), plainLetters: engine ? engine.plainLetters : undefined }); } catch {}
  result.context = runContext();
  /* A ranked run's board (release 235), so the Ranked runs page can show
     your result on its card: only a run started from ?ranked=, not a
     duel or a race. */
  result.rankedBoard = params.get("ranked") && ranked && typeof ranked.board === "string" ? ranked.board : null;
  /* A race or a duel (release 538; the owner, December 16, 2026: races
     are "counted in their stats"): which, so Stats can show them as a
     kind of their own. A live race is "live"; every recorded duel (a
     friend's, an open one, the daily duel, a group race, a bracket's,
     a relay's) is "duel". */
  result.vs = liveParam || soloParam ? "live" : rankedParam && rankedParam !== params.get("ranked") ? "duel" : null;
  /* For the skill model (engine/skill.js): the keys, whether a touch
     screen typed them, and whether an input method did, which a phone
     reports on every tap and so only counts on a keyboard. */
  result.skillPresses = runPresses;
  /* The word list the run drew its words from, which says the language
     its XP may be read in; none for a text that is not from a list (a
     book, a quote, a lesson), whatever list the bar shows. */
  result.skillList = state.mode === "time" || state.mode === "words" || state.mode === "zen" || state.mode === "adaptive" ? state.language
    : state.mode === "letters" ? lettersListId() : null;
  result.touch = isMobileLike();
  result.ime = !!result.ime && !result.touch;
  result.rule = state._runRule || "standard";
  /* Which word practice the run was, for the Coach's plan (engine/coach/plan.js). */
  if (state._wordPractice && state._practiceKind) result.practiceKind = state._practiceKind;
  result.extras = state._extras || "";
  /* Which of the site's quotes a quote test typed, for that quote's own
     best (engine/test-rules.js, quoteBestKey), and its author to name
     it by. */
  {
    const qm = state.mode === "quote" && state._customMeta && state._customMeta.kind === "quote" ? state._customMeta : null;
    result.quoteId = qm && typeof qm.sourceId === "string" ? qm.sourceId : null;
    result.quoteBy = qm && typeof qm.author === "string" ? qm.author : null;
    /* A dialogue test's length, for its best (engine/test-rules.js):
       the length of the passage typed, as a quote's is. */
    result.dialogueLen = state.mode === "dialogue" && state._customMeta && state._customMeta.kind === "dialogue" ? state._dialogueLen || null : null;
    /* A dictionary test's length, the same way (release 90), and the
       word's place on this device's schedule of missed words: typed under
       REVIEW_ACCURACY percent, or left unfinished, it comes back
       (engine/dictionary.js, recordReview). The card says when
       (sourceCreditLines). */
    const xm = state.mode === "dictionary" && state._customMeta && state._customMeta.kind === "dictionary" ? state._customMeta : null;
    result.dictionaryLen = xm ? state._dictionaryLen || null : null;
    state._dictReview = xm && !activeChallenge ? recordReview({ id: xm.sourceId, len: state._dictionaryLen }, result.accuracy, !result.stopped && result.endCursor >= String(result.target || "").length, Date.now(), reviewStore()) : null;
    /* The text of the year (engine/periodic.js): its best run of the
       year is kept when this quote is it. */
    const yr = String(new Date().getFullYear());
    const yt = _yearTexts && _yearTexts[yr];
    result.yearText = result.quoteId && yt && yt.id === result.quoteId ? yr : null;
  }
  /* A Wikipedia run is its own mode in history and on the stats page
     (the owner's answers of 7 November 2026): it counts toward the
     totals, the streak and XP, and, like a book page, sets no personal
     best and earns no library badge. */
  if (isWiki()) result.mode = "wikipedia";
  if (isSpeech()) result.mode = "speech";
  /* A song's run is its own mode too ("song"; notes/songs.md), counted
     like a Wikipedia article's. */
  if (isSong()) result.mode = "song";
  /* An encyclopedia article's ("encyclopedia"; release 264). */
  if (isEb()) result.mode = "encyclopedia";
  /* A self-talk line's or a fact's too ("selftalk", "fact"). */
  if (shortKind()) result.mode = shortKind();
  /* A rhyme's and a tongue twister's likewise ("rhyme", "twister"). */
  if (isRhyme()) result.mode = rhymeKind();
  /* Missions (engine/missions.js): what was done before this run, so
     the card can say in one line what the run completed. */
  let missionsBefore = null;
  try { missionsBefore = missionsDone(getActive()); } catch {}
  /* And how far each task had come, to say which the run moved
     (release 350; the Missions row under Earned). */
  const missionAccounts = !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
  let missionsSnapBefore = null;
  try { missionsSnapBefore = missionSnap(getActive(), new Date(), { accounts: missionAccounts }); } catch {}
  /* The purse before the run, to say what the run added to it (the coin
     line under the card's numbers; engine/depot.js coinsEarned). */
  let purseBefore = null;
  try { purseBefore = ledgerOf(getActive()); } catch {}
  /* All that is written from here on is one step. With the recorder in hand
     it is taken now; otherwise the run is kept first, whole, under the
     number it will have, and taken when the recorder has come. */
  const run = { id: newRunId(), at: new Date().toISOString(), model: model.serializeForSave(), link: linkRecordFor(result, challengeOutcome), opts: { profileId: runProfileId || undefined, modelOwner: profile && profile.id } };
  const step = () => recordRun(result, { run, achBefore: provedBefore ? achievementsPassing(provedBefore) : achBefore, challengeOutcome, missionsBefore, missionsSnapBefore, missionAccounts, purseBefore, stopped });
  if (lateLoaded && !skillLangs().some((l) => !skillRef.referenceFor(l))) step();
  else keepAndWait(result, run, step, { challengeOutcome });
}

/* A run whose recorder has not come yet (engine/held-runs.js): kept on this
   device at once, its figures shown, and taken as soon as it can be. Left
   before that, for another run or another page, it stays kept, and the next
   page that opens records it (engine/held-settle.js). Either way it counts
   once: it is recorded under the number it was kept with. */
let waiting = null;
function keepAndWait(result, run, step, { challengeOutcome }) {
  const mine = (waiting = { result, run, challengeOutcome });
  holdRun(heldRun(result, run));
  if (!lateLoaded) quickCard(result);
  const go = () => {
    if (waiting !== mine) return;
    waiting = null;
    dropHeld(run.id);
    readingOnce(step);
  };
  /* The reference XP is read against, once (offline, the run is recorded
     without a reading, and the next one has it). */
  loadLate().then(() => Promise.all(skillLangs().map((l) => skillRef.loadReference(l))).then(go, go), (err) => {
    console.warn("[results]", err);
    if (waiting !== mine) return;
    leaveWaiting();
    if (resultsEl._quick === result) quickCard(result, "This run is kept here, and counts once you are online.");
  });
}
/* What of a run is kept: no word of a text typed once from a file. */
function heldRun(result, run) {
  const { _meter, ...rest } = result, once = onceRun();
  const slim = Object.fromEntries(Object.entries(rest).filter(([k, v]) => !k.startsWith("_") || k === "_wpmExact" || k === "_rawExact" ? typeof v !== "function" : false));
  if (once) Object.assign(slim, { target: "", keylog: [], skillPresses: [], erroredCursors: [] });
  return { ...run, result: slim, prefs: prefsMask(runPrefs), once, text: { mode: state.mode, language: state.language, bookSlug: state.bookSlug || null, customId: state.customId || null, _customMeta: state._customMeta ? { kind: state._customMeta.kind, sourceId: state._customMeta.sourceId } : null } };
}
/* The page goes on without waiting: the run's own bests are written now, and
   the rest when it is recorded. */
function leaveWaiting(moved = false) {
  const w = waiting;
  if (!w) return;
  waiting = null;
  w.result._runId = w.run.id;
  try { reportRunTime(w.result); if (moved !== true) writeBests(w.result, w.challengeOutcome); } catch (err) { console.warn("[results]", err); }
  leaveHeld(w.run.id, { points: w.result._servicePoints || 0 });
  loadLate().then(() => import("../engine/held-settle.js")).then((m) => m.settleHeld()).catch(() => { /* the next page will */ });
}
addEventListener("pagehide", leaveWaiting);

function recordRun(result, { run, achBefore, challengeOutcome, missionsBefore, missionsSnapBefore, missionAccounts, purseBefore, stopped }) {
  const rec = recordSession(result, run.model, { ...run.link, own: isOwnText(), textHash: textHash(result.target) }, { ...run.opts, id: run.id, at: run.at, before: achBefore });
  /* Service (release 311; service-report.js): the run's points, and the
     card's quiet line when they land a milestone. */
  result._runId = rec && rec.saved !== false ? rec.id || "" : "";
  reportRunTime(result);
  const { meta, id: sessionId } = rec;
  result._meta = meta || {};
  /* The line and, beside it, what the missions it completed earn
     (plans/missions.md, M1, item 6), from the rewards table. */
  result._missionCoins = 0;
  try {
    const after = rec.profile && missionsBefore ? missionsDone(rec.profile) : null;
    const face = after ? faceNotes(missionsBefore, after) : { line: "", day: "" };
    result._missionLine = face.line;
    if (result._missionLine) result._missionCoins = freshIds(missionsBefore, after).reduce((n, id) => n + (REWARDS[id.split(":")[0]] || 0), 0);
    result._campaignDay = face.day;
    result._missionMoves = rec.profile && missionsSnapBefore && !result.failed && rec.saved !== false
      ? (() => {
        const now = missionSnap(rec.profile, new Date(), { accounts: missionAccounts }), moved = missionMoves(missionsSnapBefore, now);
        /* A run that moved none shows the task nearest its end instead. */
        return { ...moved, nearest: moved.rows.length ? null : nearestTask(now) };
      })() : null;
  } catch { result._missionLine = ""; result._campaignDay = ""; result._missionMoves = null; }
  /* A supply drop (engine/depot.js, plans/guerrilla-theme.md item 6):
     the day's first good run brings the same few GuerillaCoin for
     everyone. Kept in the profile with the run that brought it. */
  result._drop = null;
  try {
    const run = rec.profile && Array.isArray(rec.profile.sessions) ? rec.profile.sessions[0] : null;
    if (run && run.id === sessionId && !result.failed) {
      const drop = dropFor(rec.profile, run, meta);
      if (drop && updateActive((p) => { const w = withDrop(p, drop); if (w) p.depot = w.depot; return p; })) result._drop = drop;
    }
  } catch { result._drop = null; }
  /* Site totals (engine/site-totals.js): an anonymous record, without
     credentials, unless Count my visits is off or the browser asks not
     to be tracked. A run flagged as faster than a person types is not
     counted, as it counts toward nothing else. A run of one of the
     site's own texts, typed from its start to its end with no
     modifiers, names the text, for its typical typist (release 51); a
     run that set a personal best says so, and nothing more, for the
     day's count (release 52); a finished timed or word test on one of
     the site's frequency lists names the one word of the list it
     mistyped most, for the words everyone misses (release 53,
     runMissed below); a run of the site's book names its chapter, and
     the service's answer gives the card its line (release 64,
     siteBookRun and paintSiteBook below). Sent here, once the recorder has said
     whether it was a best; `_pbCounted` tells the card the flag went. */
  result._pbCounted = false;
  if (!result.suspect) {
    const whole = !stopped && !result.mods && !((Number(state._resumeFrom) || 0) > 0);
    const pb = !stopped && !!result._meta.newBest;
    /* What the run's pieces sent already is taken off (release 311), and
       its active time goes with it. */
    const sentBefore = (result._meter && result._meter.sent) || { chars: 0, keys: 0, secs: 0 };
    const restMs = result._meter ? result._meter.rest.ms : 0;
    const sent = sendRecord({ outcome: stopped ? "early" : "done", mode: state.mode, lang: result.lang, layout: result.layout,
      chars: Math.max(0, result.correctChars - sentBefore.chars), keys: Math.max(0, result.chars - sentBefore.keys), seconds: Math.max(0, (Number(result.ms) || 0) / 1000 - sentBefore.secs), active: restMs / 1000,
      wpm: result.wpm, acc: result.accuracy, miss: whole ? runMissed(result) : null,
      text: whole ? siteText() : null, pb, book: siteBookRun() },
    { onBook: (answer) => { result._siteBook = answer; paintSiteBook(result); } });
    result._pbCounted = sent && pb;
  }
  /* The run's id, for the tag chips on its card (marks-ui.js): a tag is
     filed against the session the recorder just wrote. */
  result._sessionId = rec.saved === false ? null : (sessionId || null);
  /* The browser had no room for the run even after the recorder trimmed
     old history to make some (engine/session-recorder.js makeRoom).
     The card says so at the top, in place of "saved to this profile",
     and claims no best and no achievement (the recorder hands back
     none). It is never skipped by auto-advance, because this is the
     one place the person can learn that the run is gone. */
  result._notSaved = rec.saved === false;
  if (result._notSaved) result._autoAdvance = false;
  /* File the keystroke log against this session, on this device only.
     Started here so it overlaps the bookkeeping below, and AWAITED
     before the card is drawn (see presentResults). Every failure
     inside is swallowed: a browser with no IndexedDB, or a full one,
     must cost somebody a replay and never the session that earned
     it. A run that was not saved has no session to file it under. */
  /* A text typed once from a file keeps no replay: the store would keep its words. */
  const replayWrite = result._notSaved || onceRun() ? Promise.resolve() : saveRunReplay({ id: sessionId, state, result, prefs: runPrefs });
  const lessonKey = writeBests(result, challengeOutcome);
  /* The challenge, drill and lesson bests above are written after recordSession
     judged this run's achievements, so the ones that read them arrived a
     run late, or never if this was the last run. Judge again now that
     they are in, with this run as the context. */
  let earnedIds = (meta && meta.achievementsEarned) || [];
  if (!result._notSaved && !result.suspect && (activeChallenge || lessonKey || state.drillId)) {
    try {
      const thisRun = rec.profile && Array.isArray(rec.profile.sessions) ? rec.profile.sessions[0] : null;
      const more = recheckAchievements(thisRun);
      earnedIds = [...new Set([...earnedIds, ...more])];
    } catch (e) { console.warn("[achievements] recheck", e); }
  }
  /* The coins the run brought, counted last: a challenge's, a drill's and
     a lesson's best, and the achievements they earn, are in the profile
     only now (scripts/check-depot.mjs, K). */
  result._coins = null;
  try {
    if (!result.failed && purseBefore) {
      const purseAfter = ledgerOf(getActive());
      result._coins = coinsEarned(purseBefore, purseAfter);
      /* The balance either side of the run, for the card's Earned section. */
      result._purse = { before: purseBefore.balance, after: purseAfter.balance };
      /* Once the account service keeps the coins, the balance is its own
         (social/purse-kept.js), with what this run earned. */
      if (purseKept) {
        const had = new Set(purseBefore.earned.map((e) => e.id)), hadDrop = new Set(purseBefore.drops.map((d) => d.day));
        const got = [...purseAfter.earned.filter((e) => !had.has(e.id)), ...purseAfter.drops.filter((d) => !hadDrop.has(d.day)).map((d) => ({ id: `drop:${d.day}`, coins: d.coins }))];
        result._purse = purseKept.earnedHere(got) || result._purse;
      }
      /* The first run a person finishes pays, and this one card says
         what the coins are for. */
      if (purseAfter.earned.some((e) => e.id === FIRST_RUN) && !purseBefore.earned.some((e) => e.id === FIRST_RUN)) result._firstCoins = result._purse.after;
      /* Bank what this run completed (engine/depot.js, banked), so a
         mission done today stays done when a later run changes what it
         was counted from (a personal best beaten again, say). */
      if (purseAfter.fresh.length) updateActive((p) => { const dep = depotOf(p); const at = bankStamp(); for (const f of purseAfter.fresh) if (!dep.banked[f]) dep.banked[f] = at; p.depot = dep; return p; });
    }
  } catch { result._coins = null; }
  // Pass freshly-earned achievements through to the results card so
  // they render INSIDE the modal instead of as drifting toasts.
  result._earnedAchievements = earnedIds
    .map((id) => achievementById(id))
    .filter(Boolean);
  /* The ones the history had already earned: a count, for one line. */
  result._quietAchievements = ((meta && meta.achievementsQuiet) || []).filter((id) => !earnedIds.includes(id)).length;
  try { holdFirstRewards(result, rec.profile); } catch (err) { console.warn("[first run]", err); }
  presentResults(result, replayWrite);
}

/* What a run writes outside its own record: a pick of the day, the letters,
   the wear of the keys, and a challenge's, a drill's, and a lesson's best. */
function writeBests(result, challengeOutcome) {
  /* A pick of the day's set, typed to its end and saved, is marked
     (today/marks.js): its speed, kept with the profile as a run is. */
  if (todayPick && !result._notSaved && !result.failed && (Number(result.endCursor) || 0) >= (Number(result.targetLen) || 0)) {
    try {
      const { marks, set, day, slot } = todayPick;
      updateActive((p) => { marks.markPick(p, day, slot, result.wpm, set.dayKey(new Date())); return p; });
      result._todayPick = { day, slot };
    } catch (err) { console.warn("[today]", err); }
  }
  /* A letter run: its presses into each letter, and the next letter
     opened when every open letter is ready (engine/letters.js). */
  if (state.mode === "letters" && !result._notSaved) {
    try { result._letters = saveLettersRun(); } catch (err) { console.warn("[letters]", err); }
  }
  /* The presses of a run, on the caps they wore (keyboards/wear.js). */
  if (!result._notSaved && !isMobileLike()) { const typed = runPresses, on = state.layout; import("./wear-run.js").then((m) => m.noteWearRun(typed, on)).catch(() => {}); }
  /* A run typed on a step of the bridge: its letters into the record of the crossing. */
  if (!result._notSaved && String(state.layout).includes("~")) { const typed = runPresses; import("./bridge-run.js").then((m) => m.noteBridgeRun(typed, state.layout)).catch(() => {}); }
  // Challenge: evaluate goal and update bests.
  let challengesForDate = null;
  if (activeChallenge) {
    /* The list is in hand: the challenge was found in it. */
    try { const all = _challengesCache || []; challengesForDate = { day: dailyChallenge(all), week: weeklyChallenge(all) }; } catch {}
    const evalRes = challengeOutcome || evaluateGoal(activeChallenge.goal, result, activeChallenge.rules, unitNow);
    result._challenge = { id: activeChallenge.id, name: activeChallenge.name, goal: activeChallenge.goal, passed: evalRes.passed, reasons: evalRes.reasons };
    if (!result._notSaved) updateActive((p) => {
      p.challengeBests = p.challengeBests || {};
      const cur = p.challengeBests[activeChallenge.id];
      if (evalRes.passed && (!cur || result.wpm > cur.wpm)) {
        p.challengeBests[activeChallenge.id] = { wpm: result.wpm, acc: result.accuracy, at: new Date().toISOString() };
      }
      /* A challenge tried and not cleared is kept too, so its list can
         say "Tried" after the run has left history. */
      /* Today's challenge and this week's, picked by the date alone
         (engine/catalog.js): cleared, the day or the week is kept. */
      if (evalRes.passed && challengesForDate) {
        const now = new Date();
        const dc = p.dailyChallenges && typeof p.dailyChallenges === "object" ? p.dailyChallenges : {};
        const d = { ...(dc.d || {}) }, w = { ...(dc.w || {}) };
        if (challengesForDate.day && challengesForDate.day.id === activeChallenge.id) d[dayKey(now)] = activeChallenge.id;
        if (challengesForDate.week && challengesForDate.week.id === activeChallenge.id) w[weekKey(now)] = activeChallenge.id;
        p.dailyChallenges = { d, w };
      }
      if (!evalRes.passed) {
        p.challengeTries = p.challengeTries && typeof p.challengeTries === "object" ? p.challengeTries : {};
        const t = p.challengeTries[activeChallenge.id] || {};
        p.challengeTries[activeChallenge.id] = { n: (Number(t.n) || 0) + 1, at: new Date().toISOString() };
      }
      return p;
    });
  }
  /* A drill is done at 95% accuracy over at least 20 keys, by a fair
     run (engine/challenge-runner.js, drillOutcome); its best is the
     fastest such run. */
  if (state.drillId) {
    const d = drillOutcome(result);
    result._drill = d;
    if (d.done && !result._notSaved) updateActive((p) => {
      p.drillBests = p.drillBests && typeof p.drillBests === "object" ? p.drillBests : {};
      const cur = p.drillBests[state.drillId];
      if (!cur || result.wpm > cur.wpm) p.drillBests[state.drillId] = { wpm: result.wpm, acc: result.accuracy, at: new Date().toISOString() };
      return p;
    });
  }
  const lessonKey = lessonKeyOf();
  if (lessonKey) {
    // In the profile since schema 6 (profiles.js), so a lesson cleared
    // here is cleared in an export and on the person's other devices.
    const best = getLessonBest(lessonKey);
    /* Judged on the run's exact speed, the one the card shows (release
       257), so 59.96 wpm never passes a 60 wpm rule its card says it
       missed. */
    const passed = lessonPassed(exactWpm(result), result.accuracy, state.lessonId);
    /* A quiet ticker (release 72; engine/ticker.js): the run that passes
       the last lesson of a stage still to pass says so, and which stage
       not, unless Count my visits is off. Read before this run's best is
       written. A lesson of one's own text is in no stage. */
    if (passed && !best && state.lessonId != null && !result.suspect && !result._notSaved && stageJustPassed && stageJustPassed(state.lessonId, lessonBestsOf())) {
      sendEvent(makeEvent("stage"));
    }
    /* A flagged run (engine/limits.js, FLAG_WPM) counts toward nothing,
       so it sets no lesson best, which the lesson achievements read
       (release 243: "Clear a lesson at 80 wpm" was earned by one). */
    if (passed && !result.suspect && (!best || result.wpm > best.wpm)) {
      setLessonBest(lessonKey, { wpm: result.wpm, acc: result.accuracy, at: new Date().toISOString() });
    }
    result.lessonPassed = passed;
  }
  return lessonKey;
}

/* The very first run's rewards. It earns coins, service points and a
   handful of achievements at once, which nothing has explained yet, so
   its card shows one line, the coins, and the rest waits for the second
   run's card. Everything is in the profile the moment it is earned, and
   Stats shows it there: only the card waits. What waits is kept beside
   the profile, by its id, until a second run is saved, today or later. */
const FIRST_KEY = "tt:first-rewards";
function holdFirstRewards(result, p) {
  const id = runProfileId || getActiveId();
  if (!id || !p || result.failed || result._notSaved || result.suspect) return;
  let held = {};
  try { held = JSON.parse(localStorage.getItem(FIRST_KEY) || "null") || {}; } catch {}
  const mine = held[id];
  if (Number(p.lifetime && p.lifetime.sessions) === 1) {
    held[id] = { a: result._earnedAchievements.map((a) => a.id), s: result._servicePoints || 0, m: result._missionLine || "", c: result._missionCoins || 0 };
    /* With no room to keep it, nothing is held back. */
    try { localStorage.setItem(FIRST_KEY, JSON.stringify(held)); } catch { return; }
    result._firstRun = true;
    result._earnedAchievements = [];
    result._servicePoints = 0;
    result._quietAchievements = 0;
    result._missionLine = ""; result._missionCoins = 0; result._campaignDay = ""; result._missionMoves = null;
    return;
  }
  if (!mine) return;
  delete held[id];
  try { if (Object.keys(held).length) localStorage.setItem(FIRST_KEY, JSON.stringify(held)); else localStorage.removeItem(FIRST_KEY); } catch {}
  const have = new Set(result._earnedAchievements.map((a) => a.id));
  const first = (Array.isArray(mine.a) ? mine.a : []).filter((x) => !have.has(x)).map((x) => achievementById(x)).filter(Boolean);
  const points = Math.max(0, Math.round(Number(mine.s) || 0));
  result._earnedAchievements = [...first, ...result._earnedAchievements];
  result._servicePoints = (result._servicePoints || 0) + points;
  if (!result._missionLine && mine.m) { result._missionLine = String(mine.m); result._missionCoins = Number(mine.c) || 0; }
  const parts = [points ? "service points" : "", first.length ? "achievements" : ""].filter(Boolean);
  result._withFirst = parts.length ? `The ${parts.join(" and ")} here include those of your first run.` : "";
}

/* How long the card will wait for the replay store, at the very most.

   Nothing on the far side of this await is a navigation: the results
   card is painted in place over a page that is already loaded, so a
   frame or two spent waiting for an IndexedDB write costs a user
   nothing and buys the thing that was wrong before it: a /stats/ page
   opened in the same breath as a finish read the store before the
   record landed, and that row shared numbers only until the next
   load. Now it reads a store that already has the run in it.

   But "at the very most" is the operative phrase. openDb() can sit
   unresolved in a browser that exposes indexedDB and then never
   answers (private windows, locked down enterprise profiles), and a
   results card that never appears because a database would not answer
   is exactly the trade this file refuses everywhere else. So the wait
   has a ceiling and the card goes up regardless; /stats/ has its own
   short retry for the case where the ceiling is hit. */
const REPLAY_WRITE_WAIT_MS = 1500;

/* The results card, once the keystroke log is safely filed.

   Split out of handleFinish so that everything above stays
   synchronous -- the profile write, the achievements, the challenge
   bests all still happen in the same turn the run ends in, and only
   the drawing waits. */
async function presentResults(result, replayWrite) {
  try {
    await Promise.race([
      replayWrite,
      new Promise((done) => setTimeout(done, REPLAY_WRITE_WAIT_MS)),
    ]);
  } catch {}
  // Everything above has already been persisted; skipping the card
  // loses nothing. autoAdvance() returns false when there is nothing
  // to advance to (end of a text, the last lesson or challenge), and
  // the card shows exactly as it would with the switch off. A break
  // reminder that fell due in this run keeps the card (engine/breaks.js),
  // since the card is where it waits.
  countBreak(result);
  if (result._autoAdvance && !result._breakDue) {
    autoAdvance(result)
      .then((done) => { if (!done) showCard(result); })
      .catch((err) => { console.warn("[auto-advance]", err); showCard(result); });
    return;
  }
  showCard(result);
}

/* ── Auto-advance ──────────────────────────────────────────────────
   Which preference key governs the current session. Corpus pieces
   (idiom / poem / parable) run through custom mode, so the kind on
   the custom meta decides, not state.mode. Null means the mode has
   no "next" (zen) and the toggle is hidden. */
function autoAdvanceKey() {
  if (activeChallenge) return "challenge";
  /* One switch per text, whichever way it is being read. A custom text
     opened by chapter is book mode internally, but "Auto-advance for
     this book" is the library's switch and turning it on for an
     imported PDF would turn it on for Moby-Dick too. */
  if (state.bookSlug) return isCustomBook(state.bookSlug) ? "custom" : isWiki() ? "wikipedia" : isSong() ? "song" : isEb() ? "encyclopedia" : isRhyme() ? rhymeKind() : shortKind() || "book";
  if (state.lessonId != null) return "lesson";
  if (state.drillId) return "drill";
  if (state.mode === "custom") {
    const kind = state._customMeta && state._customMeta.kind;
    if (kind === "idiom" || kind === "poem" || kind === "parable") return kind;
    if (kind === "quote") return "quote";
    return "custom";
  }
  if (state.mode === "zen" || state.mode === "tape-zen") return null;
  if (state.mode === "tape") return "time";
  return state.mode;
}
/* physicalKeyboardOn() is imported from profiles.js (see the import
   block at the top): the home page's tape sprint needs the same answer
   and a second copy is how one of them ends up stale.

   The browser has no way to tell an iPad with a Magic Keyboard from an
   iPad without one: both report (hover: none) and (pointer: coarse)
   and a tablet user agent, so isTouchFirstDevice() says soft keyboard
   for both and the site waits for a tap before every run, shows the
   results card, and greys the Auto button out. The preference is the
   user saying otherwise, per device. Off by default.

   Shadows the engine's export deliberately (imported above as
   isTouchFirstDevice). Every caller in this file is asking the same
   question -- "can the next run be typed without a tap first?" -- and
   the answer has two halves: what the hardware reports, and what the
   user told us about it. Keeping both behind one name is what stops a
   later call site from being wired to only one of them. */
function isMobileLike() {
  return isTouchFirstDevice() && !physicalKeyboardOn();
}
/* Must the text be tapped before it can be typed? Not with the site's own keys up,
   which need no keyboard raised. */
const needsTap = () => isMobileLike() && !tapping;
/* The way back to them, for who chose the phone's own (keyboards/touch-choice.js):
   under the text, before a run. */
const useKeysBtn = document.getElementById("tt-use-keys");
function paintUseKeys() {
  if (!useKeysBtn) return;
  useKeysBtn.hidden = !onPhones();
  /* Its room was kept from the first paint, and the text is in its place now. */
  if (useKeysBtn.style.visibility) requestAnimationFrame(() => requestAnimationFrame(() => { useKeysBtn.style.visibility = ""; }));
}
if (useKeysBtn) useKeysBtn.addEventListener("click", () => {
  useSites();
  paintUseKeys();
  dispatchEvent(new CustomEvent("gt:settings-changed", { detail: { key: "mobileKeyboard" } }));
});
function readAutoAdvanceMap() {
  const p = getActive();
  const map = p && p.preferences && p.preferences.autoAdvance;
  return (map && typeof map === "object") ? map : {};
}
function autoAdvanceOn() {
  const key = autoAdvanceKey();
  return !!key && readAutoAdvanceMap()[key] === true;
}
function setAutoAdvance(on) {
  const key = autoAdvanceKey();
  if (!key) return;
  updateActive((p) => {
    p.preferences = p.preferences || {};
    const cur = p.preferences.autoAdvance;
    p.preferences.autoAdvance = (cur && typeof cur === "object") ? cur : {};
    p.preferences.autoAdvance[key] = !!on;
    return p;
  });
}
const AUTO_ADVANCE_LABELS = {
  time: "time tests", words: "word tests", quote: "quotes", dialogue: "dialogue passages", dictionary: "dictionary entries", adaptive: "adaptive runs", letters: "letter practice",
  custom: "this text", book: "this book", lesson: "lessons", drill: "drills",
  challenge: "challenges", idiom: "idioms", poem: "poems", parable: "parables", wikipedia: "Wikipedia articles", song: "songs", encyclopedia: "encyclopedia articles", rhyme: "rhymes", twister: "tongue twisters", selftalk: "self-talk lines", fact: "facts",
};
function syncAutoAdvanceButton() {
  const btn = document.getElementById("tt-autoadvance");
  if (!btn) return;
  const key = autoAdvanceKey();
  btn.hidden = !key;
  if (!key) return;
  // A live switch on every device, phones and tablets included.
  btn.removeAttribute("aria-disabled");
  const on = autoAdvanceOn();
  btn.setAttribute("aria-checked", on ? "true" : "false");
}
window.ttToggleAutoAdvance = () => {
  const key = autoAdvanceKey();
  if (!key) return;
  const next = !autoAdvanceOn();
  setAutoAdvance(next);
  syncAutoAdvanceButton();
  Analytics.prefToggled({ key: `autoAdvance.${key}`, value: next });
  const what = key === "book" && (isStory() || isSpeech() || isPlay()) ? `this ${bookNoun()}` : (AUTO_ADVANCE_LABELS[key] || key);
  toast(next ? `Auto-advance on for ${what}. Esc or End test still shows your results.` : `Auto-advance off for ${what}.`);
  // Keep the keyboard on the typing surface; the click just took it.
  if (!seqFocus() && engine && engine.capture && !needsTap()) engine.capture.focus();
};

/* Resolve what "next" means for the run that just ended. Returns a
   plain action object, or null when the card should show instead:
   the end of a text or book, a lone custom text, zen. (A missed
   challenge or a lesson that was not passed still advances; the strip
   says so.) Lookups
   that need data (drills, challenges, corpus lists, lesson 501)
   happen in applyAdvance, which can also come back empty. */
function getAutoAdvanceAction(result) {
  // Challenges and lessons advance whether or not the goal was met; the
  // last-run strip says "missed" or "not passed" so nothing is hidden.
  // (Bests and lesson mastery are still recorded only on a clear/pass.)
  if (activeChallenge) return { kind: "challenge" };
  if (state.bookSlug) {
    const next = nextBookPos();
    return next ? { kind: "book", ch: next.ch, page: next.page, para: next.para } : null;
  }
  if (state.lessonId != null) {
    /* The next lesson in the course (engine/course.js), not the next id:
       after lesson 9 comes lesson 81, the first single-key drill, not
       lesson 10, which is the numbers row and number 175 in the course.
       At the end of the course there is nothing to advance to. */
    const next = state._course ? nextInCourse(state.lessonId, state._course) : null;
    /* Every REVIEW_EVERY lessons, a review first (release 247). */
    if (next != null && reviewAfter(state.lessonId, state._course)) return { kind: "review", id: state.lessonId };
    return next != null ? { kind: "lesson", id: next } : null;
  }
  if (state._reviewAfter != null) {
    const next = state._course ? nextInCourse(state._reviewAfter, state._course) : null;
    return next != null ? { kind: "lesson", id: next } : null;
  }
  if (state.drillId) return { kind: "drill" };
  /* Native corpus modes. These used to fall through to "restart",
     which re-runs buildText -- and buildText honours ?iid= / ?pid=,
     so a session opened from /idioms/<id>/ would have served the SAME
     idiom forever. Routing them through the corpus action instead
     also keeps the behaviour the custom route had: advance to the
     next piece you have not completed, not to a random one. */
  if (state.mode === "idiom" || state.mode === "poem" || state.mode === "parable") {
    return { kind: "corpus", corpus: state.mode };
  }
  if (state.mode === "custom") {
    const kind = state._customMeta && state._customMeta.kind;
    if (kind === "idiom" || kind === "poem" || kind === "parable" || kind === "quote") return { kind: "corpus", corpus: kind };
    // A word test is a fresh draw each time: there is nothing to go on to.
    return null;
  }
  if (state.mode === "zen" || state.mode === "tape-zen") return null;
  /* From the dictionary's A to Z page (release 233): on to the next
     entry in that order; after the last, or before the order has
     loaded, the card, with its way back. */
  if (state.mode === "dictionary" && params.get("from") === "dictionary" && params.get("wid")) {
    return state._dictNext && state._dictNext.id ? { kind: "dictionary-next" } : null;
  }
  // time / words / quote / adaptive / tape: buildText() draws fresh
  // text for the same settings on every boot.
  return { kind: "restart" };
}

/* The dictionary, A to Z (release 233; the whole dictionary since
   release 236): the sense after `id` in the alphabetical order of
   /library/dictionary/ (engine/dictionary.js, azAfter, reading the
   files lib/dictionary-az.js writes), in the view the page showed: all,
   your favorites, the ones typed, or the ones not yet typed. On into the
   next letter at a letter's end; { last: true } after the last; null
   when the order did not load or no longer holds the sense. */
const azFiles = new Map();
function azFile(name) {
  if (!azFiles.has(name)) {
    const p = fetch(dataUrl(`/data/dictionary/az/${name}.json`), { cache: "default" }).then((r) => {
      /* A letter with no entries has no file. */
      if (r.status === 404 || (r.ok && !/json/.test(r.headers.get("content-type") || ""))) return null;
      if (!r.ok) throw new Error(`az/${name}.json: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => azFiles.delete(name));
    azFiles.set(name, p);
  }
  return azFiles.get(name);
}
const dictionaryView = () => { const v = params.get("view"); return v === "fav" || v === "typed" || v === "todo" ? v : "all"; };
async function dictionaryAfter(id, view) {
  const prof = getActive() || profile || {};
  const typed = (prof.corpusProgress && prof.corpusProgress.dictionary) || {};
  let keep = null;
  if (view === "fav") {
    const { itemFavoritesOf } = await import("../engine/social.js");
    keep = new Set(itemFavoritesOf(prof).filter((f) => f.id.startsWith("dictionary:")).map((f) => f.id.slice(11)));
  } else if (view === "typed") keep = new Set(Object.keys(typed));
  const shows = (x) => x !== id && (keep ? keep.has(x) : view === "todo" ? !typed[x] : true);
  return azAfter(id, { shows, keep, get: azFile });
}
const dictionaryNextUrl = (id) => `/practice/?mode=dictionary&wid=${encodeURIComponent(id)}&from=dictionary${dictionaryView() === "all" ? "" : `&view=${dictionaryView()}`}`;

/* Mutate state so the next boot() lands on the next item, and
   rewrite the URL to match so refresh and back-button agree.
   Returns false when there is no next item. Shared by the automatic
   path and the "Next drill" / "Next challenge" card buttons. */
async function applyAdvance(action) {
  const from = params.get("from");
  const fromQ = from ? `&from=${encodeURIComponent(from)}` : "";
  let url = null;
  if (action.kind === "book") {
    state.bookCh = action.ch;
    if (action.para != null) {
      state.bookParaId = action.para;
      state.bookPage = null;
      url = `/practice/?book=${encodeURIComponent(state.bookSlug)}&ch=${action.ch}&p=${encodeURIComponent(action.para)}`;
    } else {
      state.bookPage = action.page;
      state.bookParaId = null;
      url = `/practice/?book=${encodeURIComponent(state.bookSlug)}&ch=${action.ch}&page=${action.page}`;
    }
  } else if (action.kind === "lesson") {
    const lesson = await getLessonById(action.id);
    if (!lesson) return false;
    state._reviewAfter = null;
    state.lessonId = action.id;
    state.mode = "lesson";
    url = `/practice/?lesson=${action.id}`;
  } else if (action.kind === "review") {
    state._reviewAfter = action.id;
    state.lessonId = null;
    url = `/practice/?review=${action.id}`;
  } else if (action.kind === "drill") {
    const res = await fetch("/data/drills.json", { cache: "default" }).catch(() => null);
    const drills = res && res.ok ? await res.json() : [];
    const i = drills.findIndex((d) => d.id === state.drillId);
    const next = i >= 0 ? drills[i + 1] : null;
    if (!next) return false;
    state.drillId = next.id;
    state.mode = "drill";
    url = `/practice/?mode=words&words=20&drill=${encodeURIComponent(next.id)}`;
  } else if (action.kind === "challenge") {
    const all = await loadChallenges();
    const i = all.findIndex((c) => c.id === (activeChallenge && activeChallenge.id));
    const next = i >= 0 ? all[i + 1] : null;
    if (!next) return false;
    activeChallenge = next;
    state.mode = next.mode || state.mode;
    if (next.durationSec) state.duration = next.durationSec;
    if (next.words) state.words = next.words;
    const q = new URLSearchParams();
    q.set("mode", state.mode);
    if (next.durationSec) q.set("duration", String(next.durationSec));
    if (next.words) q.set("words", String(next.words));
    q.set("challenge", next.id);
    url = `/practice/?${q.toString()}`;
  } else if (action.kind === "corpus") {
    const kind = action.corpus;
    const file = kind === "poem" ? "poetry" : `${kind}s`;   // idioms, parables, quotes
    const res = await fetch(`/data/${file}.json`, { cache: "default" }).catch(() => null);
    const items = res && res.ok ? await res.json() : [];
    if (!Array.isArray(items) || items.length < 2) return false;
    const curId = state._customMeta && state._customMeta.sourceId;
    const prof = getActive();
    const done = (prof && prof.corpusProgress && prof.corpusProgress[kind]) || {};
    const start = Math.max(0, items.findIndex((it) => it.id === curId));
    // Walk forward from the current item, wrapping, and take the first
    // piece not yet completed. Falls back to the next item in order
    // when everything is done, so the loop never stalls.
    let next = null;
    for (let k = 1; k < items.length; k++) {
      const it = items[(start + k) % items.length];
      if (it && it.id !== curId && !(done[it.id] && markIsCurrent(done[it.id], it.changed))) { next = it; break; }
    }
    if (!next) next = items[(start + 1) % items.length];
    if (!next || next.id === curId) return false;
    /* Native modes (?mode=idiom&iid= / ?mode=poem&pid= /
       ?mode=parable&pid=) advance by rewriting the public id in the
       URL and letting buildText resolve it from /data/. Nothing is
       written to the user's storage, and the resulting link is the
       same one the item page publishes. The custom route below stays
       for sessions that really did come from a saved text. */
    if (kind === state.mode) {
      const key = kind === "idiom" ? "iid" : "pid";
      // buildText() reads the pinned id straight off `params`, so
      // updating it here is what makes the next boot() serve the next
      // piece. The URL rewrite at the end of this function keeps the
      // address bar, a refresh and the back button agreeing with it.
      params.set(key, next.id);
      state._lastCorpusId = state._lastCorpusId || {};
      state._lastCorpusId[kind] = next.id;
      url = `/practice/?mode=${kind}&${key}=${encodeURIComponent(next.id)}${fromQ}`;
    } else {
      const title = next.title || (kind === "idiom" ? next.text : kind === "quote" && next.author ? next.author : (next.text || "").slice(0, 60));
      await loadCustomText();
      const item = await customText.saveText({
        title,
        raw: next.text,
        meta: {
          kind, sourceId: next.id || null, title: next.title || null, author: next.author || null,
          year: next.year || null, source: next.source || null, meaning: next.meaning || null, moral: next.moral || null,
          moralSource: next.moralSource || null,
        },
      });
      if (!item || !item.id) return false;
      state.customId = item.id;
      state.mode = "custom";
      url = `/practice/?mode=custom&custom=${encodeURIComponent(item.id)}&from=${encodeURIComponent(kind)}`;
    }
  } else if (action.kind === "dictionary-next") {
    const next = state._dictNext;
    if (!next || !next.id) return false;
    params.set("wid", next.id);
    url = dictionaryNextUrl(next.id);
  } else if (action.kind === "restart") {
    // A single quote deep-linked by id would come back identical;
    // drop the pin so the bucket picker draws a fresh one. Daily
    // quote likewise: the day's quote is the same on every boot.
    if (state.mode === "quote") {
      params.delete("qid");
      if (state.quote === "daily") state.quote = "random";
    }
    if (state.mode === "dialogue") params.delete("did");
    if (state.mode === "dictionary") { params.delete("wid"); if (state.dictionary === "today") state.dictionary = "any"; }
  } else {
    return false;
  }
  if (url) { try { history.replaceState(null, "", url); } catch {} }
  return true;
}

/* Run the advance: swap the text in place, paint the last-run strip,
   surface anything the card would have celebrated as a toast. */
async function autoAdvance(result) {
  const action = getAutoAdvanceAction(result);
  if (!action) return false;
  const summary = lastRunSummary(result, action);
  if (!(await applyAdvance(action))) return false;
  Analytics.autoAdvance({ mode: state.mode, kind: action.kind });
  const meta = result._meta || {};
  const earned = result._earnedAchievements || [];
  const notes = [];
  if (meta.newBest) notes.push(`${firstResult(meta) ? "Your first result" : "New personal best"}: ${sp(exactWpm(result))}`);
  if (Array.isArray(meta.zenBests) && meta.zenBests.length) notes.push(zenBestLine(meta.zenBests[0].key, meta.zenBests[0].v, (w) => sp(w)));
  /* With no card to say it, the first sentence of why a test set no
     best ("Paused, so this run sets no best."). */
  const why = noBestText(meta.noBest, result);
  if (why) notes.push(why.slice(0, why.indexOf(".") + 1));
  /* A count, not the names: a first run earns thirty, and their names
     covered a third of a phone. */
  if (earned.length) notes.push(`${earned.length.toLocaleString("en-US")} ${earned.length === 1 ? "achievement" : "achievements"}`);
  if (notes.length) toast(notes.join(" · "));
  resultsEl.hidden = true;
  await boot();
  if (engine) engine._ignoreUntil = performance.now() + 400;
  showLastRun(summary);
  scrollStageIntoView();
  return true;
}

function lastRunSummary(result, action) {
  const wpm = spv(exactWpm(result));
  const acc = wholeAccuracy(result.accuracy || 0);
  let label = "Last run";
  if (action.kind === "book") {
    const pos = bookParaPos();
    const part = isCustomBook(state.bookSlug) ? ownPartPos() : null;
    label = part ? `Part ${part.n} of ${part.total} done` : pos ? `Paragraph ${pos.n} of ${pos.total} done` : isWiki() ? `${wikiWhere()} done` : isCustomBook(state.bookSlug) && state._pace === "chapter" ? `Chapter ${(state.bookCh || 0) + 1} of ${state._book ? state._book.chapters.length : "?"} done` : `Page ${(state.bookPage || 0) + 1} of ${state._totalPages || "?"} done`;
  }
  else if (action.kind === "lesson" && state.lessonId == null) label = "Review done";
  else if (action.kind === "lesson" || action.kind === "review") {
    const num = lessonNumber();
    label = result.lessonPassed
      ? `Lesson ${num} passed`
      : `Lesson ${num} not passed (aim for ${passRule(state.lessonId).acc}% at ${ruleSp(passRule(state.lessonId).wpm)})`;
  }
  else if (action.kind === "drill") label = result._drill && !result._drill.done ? `Drill not done yet · ${(result._drill.reasons || []).join("; ")}` : "Drill done";
  else if (action.kind === "challenge") {
    const name = (activeChallenge && activeChallenge.name) || "Challenge";
    const c = result._challenge;
    label = c && !c.passed
      ? `${name} missed · ${inUnit((c.reasons || []).join("; "), unitNow) || "goal not met"}`
      : `${name} cleared`;
  }
  else if (action.kind === "corpus") label = `${action.corpus[0].toUpperCase()}${action.corpus.slice(1)} done`;
  return { label, wpm, acc };
}
let _lastRunTimer = 0;
function showLastRun({ label, wpm, acc }) {
  const el = document.getElementById("tt-last-run");
  if (!el) return;
  el.innerHTML = `${htmlEscape(label)} <span class="tt-last-run__stat">· <b>${wpm}</b> ${unitNow} · <b>${acc}%</b> accuracy</span>`;
  el.hidden = false;
  clearTimeout(_lastRunTimer);
  _lastRunTimer = setTimeout(hideLastRun, 8000);
}
function hideLastRun() {
  const el = document.getElementById("tt-last-run");
  if (el && !el.hidden) el.hidden = true;
  clearTimeout(_lastRunTimer);
}

/* Manual "next" from the results card for the two modes that had no
   next button at all (drills, challenges). Same in-place path as
   auto-advance, minus the gating. */
window.ttAdvance = async (kind) => {
  const ok = await applyAdvance({ kind }).catch(() => false);
  if (!ok) { toast("That was the last one."); return; }
  resultsEl.hidden = true;
  await boot();
  scrollStageIntoView();
};

function scrollStageIntoView() {
  // The page is about to move under the engine; drop any follow target
  // so the first keystroke measures from where the page actually is.
  if (engine && engine.renderer && engine.renderer.resetFollow) engine.renderer.resetFollow();
  requestAnimationFrame(() => {
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 58;
    // The bar sits right above the text: bring both into view. On a
    // phone the bar is in the header (typing-shell.njk), always in view,
    // so the text is what is brought up.
    const bar = document.getElementById("tt-bar");
    const anchor = bar && bar.offsetParent && !bar.closest(".site-header") ? bar : stage;
    const top = anchor.getBoundingClientRect().top + window.scrollY - headerH - 12;
    const still = reducedMotion();
    window.scrollTo({ top: Math.max(0, top), behavior: still ? "auto" : "smooth" });
  });
}

/* The way back to where the test came from, first in the test bar: the
   book, the quotes, idioms, parables or poetry, the lessons, the
   drills, the challenges, or your texts. Hidden for a test chosen in
   the mode bar, which came from nowhere in particular (a quote chosen
   there used to say "Back to quotes" all the same). The early script
   in partials/practice/typing-shell.njk lays out the same link before
   the first paint: change both. */
function renderBackLink() {
  const el = document.getElementById("tt-back-link");
  if (!el) return;
  let place = "";
  let href = "";
  /* The title of a text of yours is the way back as it stands, with no
     "Back to" before it. */
  let ownLabel = false;
  /* A way back to a list (quotes, idioms, poetry, parables) is where the
     person came from when that page leads here, else the list as it is
     (release 284; util/back-trail.js). */
  let listBack = false;
  // ?from= tells us the corpus page the user came from when they
  // clicked "Type this" — overrides the generic /texts/ fallback.
  const from = params.get("from");
  if (from === "idiom") { place = "idioms"; href = "/idioms/"; listBack = true; }
  else if (from === "parable") { place = "parables"; href = "/parables/"; listBack = true; }
  else if (from === "poem") { place = "poetry"; href = "/poetry/"; listBack = true; }
  else if (from === "quote") { place = "quotes"; href = "/quotes/"; listBack = true; }
  /* The dictionary, A to Z (release 214): back to the entry typed. */
  /* The proverbs' and the riddles' lists (release 215). */
  else if (from === "proverb") { place = "proverbs"; href = "/proverbs/"; }
  else if (from === "riddle") { place = "riddles"; href = "/riddles/"; }
  /* The letters' and the myths' lists (release 262). */
  else if (from === "correspondence") { place = "correspondence"; href = "/correspondence/"; }
  else if (from === "myth") { place = "myths"; href = "/myths/"; }
  /* The recipes, by chapter (release 263). */
  else if (from === "recipe") { place = "recipes"; href = "/recipes/"; }
  else if (from === "dictionary") { place = "the dictionary"; href = "/library/dictionary/" + (/^[a-z0-9-]{1,80}$/.test(params.get("wid") || "") ? "#" + params.get("wid") : ""); }
  /* The dialogue page (release 267): back to the exchange typed, in its
     work. */
  else if (from === "dialogue") { const dm = /^([a-z0-9-]{1,120})\.(\d+)\.(\d+(?::\d+)?)$/.exec(params.get("did") || ""); place = "dialogue"; href = "/dialogue/" + (dm ? `#w=${dm[1]}&x=${dm[2]}.${dm[3]}` : ""); }
  else if (state.bookSlug && state._bookMissing && isWiki()) { place = "Wikipedia"; href = "/wikipedia/"; }
  else if (state.bookSlug && state._bookMissing && isSong()) { place = "songs"; href = "/songs/"; }
  else if (state.bookSlug && state._bookMissing && isEb()) { place = "the 1911 encyclopedia"; href = "/library/encyclopedia/"; }
  else if (state.bookSlug && state._bookMissing && shortKind()) { [place, href] = SHORT_LIST[shortKind()]; }
  else if (state.bookSlug && state._bookMissing && isRhyme()) { place = rhymeNames().nouns; href = rhymeNames().list; }
  else if (state.bookSlug && state._bookMissing) { place = "the library"; href = "/library/"; }
  else if (state.bookSlug) {
    if (isCustomBook(state.bookSlug)) { place = state._bookTitle || "your texts"; href = state._bookTitle ? textUrl(customBookId(state.bookSlug)) : "/texts/"; ownLabel = !!state._bookTitle; }
    else if (isWiki()) { place = "the article"; href = wikiReadUrl(); }
    else if (isSong()) { place = "the song"; href = songReadUrl(); }
    else if (isEb()) { place = "the article"; href = ebReadUrl(); }
    else if (shortKind()) { place = `the ${SHORT_NOUN[shortKind()]}`; href = shortReadUrl(); }
    else if (isRhyme()) { place = `the ${rhymeNames().noun}`; href = rhymeReadUrl(); }
    /* The book by name once it is known, so the page says which book
       this is without a line of its own. */
    else { place = state._bookAlone || state._bookTitle || "book"; href = bookHome(state.bookSlug); }
  } else if (state.lessonId != null) { place = "lessons"; href = "/lessons/"; }
  else if (state.drillId) { place = "drills"; href = "/drills/"; }
  /* A passage or Hard words of a text: the title is the way back to the
     text's page, as for a text read as a book. */
  else if (state.customId && ownWay() && state._customTitle) { place = state._customTitle; href = textUrl(state.customId); ownLabel = true; }
  else if (state.customId) { place = "your texts"; href = "/texts/"; }
  else if (onceRun()) { place = "Add a text"; href = "/texts/add/"; }
  else if (activeChallenge) { place = "challenges"; href = "/challenges/"; }
  else if (state.mode === "idiom") { place = "idioms"; href = "/idioms/"; listBack = true; }
  else if (state.mode === "poem") { place = "poetry"; href = "/poetry/"; listBack = true; }
  else if (state.mode === "parable") { place = "parables"; href = "/parables/"; listBack = true; }
  /* Myths, recipes and letters are long texts, as a poem is (release
     281): a way back to their list, whether or not the address says
     where the test came from. */
  else if (state.mode === "myth") { place = "myths"; href = "/myths/"; }
  else if (state.mode === "recipe") { place = "recipes"; href = "/recipes/"; }
  else if (state.mode === "correspondence") { place = "correspondence"; href = "/correspondence/"; }
  /* The mode's own button in the test bar names it now (release 184,
     decision 19), so there is no way back to the list from here. */
  else if (puzzle && puzzle.owns(state.mode) && !puzzleBarTest()) { place = "more modes"; href = "/modes/"; }
  if (listBack) {
    const lead = leadFor(href, place);
    if (lead) { href = lead.href; place = lead.place; } else href = freshHref(href);
  }
  const label = el.querySelector(".tt-back-link__label") || el;
  if (!href) {
    el.hidden = true;
    el.removeAttribute("href");
    label.textContent = "";
    return;
  }
  el.hidden = false;
  el.href = href;
  label.textContent = ownLabel ? place : `Back to ${place}`;
  /* A long name takes the smaller size in a phone's header, where it
     wraps to three lines (test-bar.css); the early script says so too. */
  label.toggleAttribute("data-long", label.textContent.length > 36);
}

/* The library books this browser has opened, the last thirty, by
   name (tt:book-first): the early script in the test bar
   (partials/practice/typing-shell.njk) names the way back from them
   before the first paint, so the name never arrives late and moves it.
   The early script under the stage writes the same list, and keeps the
   caption of the page it drew there too, which this leaves as it is
   for the same book. */
function rememberBookName(slug, book) {
  if (!slug || !/^[a-z0-9-]+$/.test(slug) || !book || !book.title) return;
  try {
    /* A visit stores nothing until the first save (storage.js). */
    if (!localStorage.getItem("tt:profiles")) return;
    const KEY = "tt:book-first";
    const had = localStorage.getItem(KEY);
    const seen = JSON.parse(had || "[]") || [];
    const prev = seen.find((x) => x && x.s === slug) || {};
    const e = { ...prev, s: slug, n: book.alone || book.title, t: book.title, a: book.author || "" };
    const out = [e, ...seen.filter((x) => x && x.s !== slug)].slice(0, 30);
    const json = JSON.stringify(out);
    if (json !== had) localStorage.setItem(KEY, json);
  } catch {}
}

/* Is the text on the surface one for reading (a book, a quote, a poem,
   a parable, an idiom, or one of those kept in your texts)? It shows in
   full, in the test's own look (typing-surface.css, .tt-text--reader),
   and in EB Garamond if Settings asks for the book face while typing. */
function isLiteraryText() {
  return state.mode === "book"
    || state.mode === "quote"
    || state.mode === "dialogue"
    || state.mode === "dictionary"
    || state.mode === "idiom"
    || state.mode === "poem"
    || state.mode === "parable"
    || (state.mode === "custom" && !!state._customMeta && ["quote", "idiom", "parable", "poem"].indexOf(state._customMeta.kind) !== -1)
    /* A proverb, and the other modes on /modes/ whose texts are a book's. */
    || !!(puzzle && puzzle.owns(state.mode) && (puzzle.kind || {}).literary);
}

/* 1-based position of the open paragraph within its chapter, or null
   when not in the reader's single-paragraph mode. */
function bookParaPos() {
  if (state.mode !== "book" || state.bookPage != null || !state._book) return null;
  const ch = state._book.chapters[state.bookCh != null ? state.bookCh : 0];
  const paras = (ch && ch.paragraphs) || [];
  if (!paras.length) return null;
  const i = state.bookParaId ? paras.findIndex((p) => p.id === state.bookParaId) : 0;
  return { n: (i < 0 ? 0 : i) + 1, total: paras.length };
}

/* ── The title and the caption (the owner's request of 1 November
   2026: fewer parts on the practice modes, and no shifting) ──────────
   A test that is more than a test (a lesson, a challenge, a book, a
   poem, a text of your own) gets ONE line above the text, its title,
   and ONE quiet line under it, the caption: what passing takes, where
   the text is from, or how far through it you are. Before this a
   lesson had four lines above the text (its number in the course, its
   title, its keys, the pass rule), a book four, a text of your own up
   to five, and a challenge repeated its goal in its blurb.

   The title is one line, cut short rather than wrapped, so filling it
   moves nothing; the caption is under the text, so nothing it does
   moves the text. A quote, a drill and an idiom have no title: the
   text says what it is. The early script in
   partials/practice/typing-shell.njk draws the same title and caption
   before this module has loaded, from the same data; change both. */
const HEAD_IDS = ["tt-lesson-header", "tt-challenge-header", "tt-book-header", "tt-custom-header", "tt-attribution"];

/* Does a challenge's blurb say something its goal does not? Only when
   the challenge has rules of its own (no backspace, the cursor stops,
   only the second half counts) or no goal at all. */
function challengeBlurbCounts(c) {
  return !!(c && ((c.rules && Object.keys(c.rules).length) || c.stopOnError === true || !c.goal || !(c.goal.wpm || c.goal.acc)));
}

function headFor() {
  if (activeChallenge) return { id: "tt-challenge-header", cls: "tt-attribution__title", title: activeChallenge.name || "" };
  const lesson = state.lessonId != null ? state._lesson : null;
  if (lesson && lesson.id === Number(state.lessonId)) return { id: "tt-lesson-header", cls: "tt-custom-title", title: `Lesson ${lessonNumber()}: ${lesson.title || ""}` };
  if (state.mode === "book" && isCustomBook(state.bookSlug)) {
    /* A text of yours: the chapter's name, or the text's own for a text
       of one chapter, with the chapter menu and the bar under it
       (pages/own-head.js). */
    const many = state._book && state._book.chapters.length > 1;
    return { id: "tt-book-header", cls: "tt-book-chapter", reader: true, own: true, title: (many ? state._chapterTitle : state._bookTitle) || state._bookTitle || "" };
  }
  if (state.mode === "book") return { id: "tt-book-header", cls: "tt-book-chapter", reader: true, title: state._chapterTitle || "" };
  const meta = state._customMeta;
  const title = state._customTitle || (meta && meta.title) || "";
  if (meta && title && meta.kind !== "idiom") return { id: "tt-attribution", cls: "tt-attribution__title", reader: isLiteraryText(), title };
  return null;
}

function renderHead() {
  const want = headFor();
  for (const id of HEAD_IDS) {
    if (want && want.id === id) continue;
    const old = document.getElementById(id);
    if (old) old.remove();
  }
  if (!want) return;
  let el = document.getElementById(want.id);
  if (!el) {
    el = document.createElement("header");
    el.id = want.id;
    el.className = "tt-head";
    /* Above the text. */
    stage.parentNode.insertBefore(el, stage);
  }
  el.toggleAttribute("data-reader", !!want.reader);
  const h = el.querySelector("h2") || el.appendChild(document.createElement("h2"));
  const cls = `tt-head__title ${want.cls}`;
  if (h.className !== cls) h.className = cls;
  const text = want.title || " ";
  if (h.textContent !== text) h.textContent = text;
  if (want.own) paintOwnNow(el);
  else el.removeAttribute("data-mine");
}

/* The chapter menu and the bar of a text of yours, from the chapters on
   the page and the marks the profile keeps. Drawn again after a run, so
   the bar moves as the text is typed. */
function ownTextPct() {
  const book = state._book;
  if (!book) return 0;
  return typedShare(getActive(), state.bookSlug, book.chapters.map((c) => chapterSize(c)), bookSig(book)).pct;
}
function paintOwnNow(el) {
  const book = state._book;
  if (!el || !book || !isCustomBook(state.bookSlug)) return;
  el.setAttribute("data-mine", "");
  const slug = encodeURIComponent(state.bookSlug);
  paintOwnHead(el, { chapters: book.chapters, ch: state._bookChIx || 0, href: (i) => {
    /* A chapter opens at its first run: its first page (a chapter is one
       page when typed a chapter at a time), or its first part. */
    const first = state._pace === "part" && book.chapters[i] && Array.isArray(book.chapters[i].paragraphs) ? book.chapters[i].paragraphs[0] : null;
    return first ? `/practice/?book=${slug}&ch=${i}&p=${encodeURIComponent(first.id)}` : `/practice/?book=${slug}&ch=${i}&page=0`;
  } });
  paintOwnBar(el, { title: book.title, pct: ownTextPct() });
}
/* The part on the page, over every part of the whole text: { n, total },
   or null in page mode. */
function ownPartPos() {
  const book = state._book;
  const pos = book ? bookParaPos() : null;
  if (!pos) return null;
  let before = 0, total = 0;
  book.chapters.forEach((c, i) => { const n = chapterSize(c); total += n; if (i < (state.bookCh || 0)) before += n; });
  return { n: before + pos.n, total };
}
/* "Page 2/5" in page mode; "Part 12/481" in part mode, the part's number
   in the whole text. */
function ownCounter() {
  const book = state._book;
  if (!book) return "";
  const nf = (n) => Number(n).toLocaleString("en-US");
  const part = ownPartPos();
  if (part) return `Part ${nf(part.n)}/${nf(part.total)}`;
  /* Typed a chapter at a time, the counter is the chapter's, as the
     text's page says it (pages/text-place.js, whereOf). */
  if (state._pace === "chapter") return `Chapter ${nf((state.bookCh || 0) + 1)}/${nf(book.chapters.length)}`;
  return `Page ${nf((state.bookPage != null ? state.bookPage : 0) + 1)}/${nf(state._totalPages || 1)}`;
}

/* Where a text is from, for the caption: "from" and the work's title,
   in italics when the work stands alone and in quotation marks when it
   is part of something larger (the Standard Ebooks manual, 8.2.11),
   then who made the English and when. The early script in
   partials/practice/typing-shell.njk draws the same line (srcLine). */
/* The caption under the text names the work only (the owner's request
   of November 7, 2026: no credit while someone types or reads); the
   results card's Source row gives the whole line, with the translator
   and year (sourceCreditLines, `withCredit`). */
/* The work is a link to its page here when it has one (util/work-links.js,
   matched at build time by lib/authors.js). */
function sourceLine(meta, withCredit = false) {
  if (!meta || !meta.source) return "";
  const t = htmlEscape(workName(meta.source) || meta.source);
  const cite = meta.sourceKind === "part" ? `<cite class="work work--part">\u201C${t}\u201D</cite>` : `<cite class="work">${t}</cite>`;
  const title = workLinkHtml(linksNow(), cite, meta.source, meta.kind === "parable" ? "Aesop" : meta.author || "", meta.sourceId ? `${meta.kind}:${meta.sourceId}` : "");
  if (!withCredit) return `from ${title}`;
  const credit = meta.credit ? `, ${htmlEscape(meta.credit)}` : "";
  const year = meta.credit && meta.sourceYear ? ` (${htmlEscape(String(meta.sourceYear))})` : "";
  return `from ${title}${credit}${year}`;
}

/* A book's title and its author line in the caption, with the names and
   works in them linked to their pages here (util/work-links.js): a
   book's, a story's or a speech's author; a song's writers; a self-talk
   line's writer (its title) and work; a rhyme's writer. */
function bookTitleHtml() {
  const L = linksNow();
  const title = state._bookTitle || "";
  if (shortKind() === "selftalk" && state._short && title === state._short.writer) return authorLinksHtml(L, title);
  return `<cite class="work" dir="auto">${htmlEscape(title)}</cite>`;
}
function bookAuthorHtml() {
  const L = linksNow();
  const by = state._bookAuthor || "";
  if (!L || !by) return htmlEscape(by);
  if (isSong() && state._song) return linkText(L, by, { names: [state._song.writer, state._song.music] });
  if (shortKind() === "selftalk" && state._short) {
    const r = state._short;
    return linkText(L, by, { works: [[r.work, r.writer, `selftalk:${r.id}`]], names: [r.translator] });
  }
  if (shortKind()) return htmlEscape(by);
  if (isRhyme() && state._rhyme) return linkText(L, by, { names: [state._rhyme.writer] });
  return authorLinksHtml(L, by);
}

/* The caption's parts, each [class, html], in order. Empty parts are
   left out. */
function captionParts() {
  const esc = htmlEscape;
  /* A ranked run, once on the surface: one line naming its board
     (plans/quiet.md, section 7, the owner's answer of 14 November). */
  if (ranked) return [["tt-ranked-caption", esc(ranked.caption || `Ranked: ${ranked.label}`)]];
  /* The daily text as an ordinary run (release 59): its name, so it is
     not taken for a word test of the person's own. */
  if (state._dailyText) return [["tt-attribution__cite", esc(state._dailyLabel || "Daily text")]];
  if (state._hourText) return [["tt-attribution__cite", esc(HOUR_LABEL)]];
  if (state.mode === "letters" && plainTest()) return lettersCaption();
  if (activeChallenge) {
    const g = activeChallenge.goal || {};
    const goal = [];
    if (g.wpm) goal.push(ruleSp(g.wpm));
    if (g.acc) goal.push(`${g.acc}% accuracy`);
    return [
      ["tt-attribution__cite", goal.length ? `Goal: ${goal.join(" · ")}` : ""],
      ["tt-attribution__source tt-challenge-rules", challengeBlurbCounts(activeChallenge) && activeChallenge.blurb ? esc(activeChallenge.blurb) : ""],
    ];
  }
  if (state._reviewAfter != null && state.lessonId == null) {
    return [["tt-lesson-rule", "Review: the keys taught so far, with more of the ones you miss most. It counts toward no lesson."]];
  }
  const lesson = state.lessonId != null ? state._lesson : null;
  if (lesson && lesson.id === Number(state.lessonId)) {
    /* On a layout in another script the lesson cannot be typed: one
       sentence, and Training as its one button (release 32). */
    if (!Letters.courseTypes(state.layout)) return [["tt-lesson-latin", `${esc(Letters.COURSE_LATIN)} <a class="btn btn--primary" data-start-key href="/practice/?mode=letters">Start training</a>`]];
    const keys = lesson.keys ? [...lesson.keys] : [];
    const pairs = Array.isArray(lesson.pairs) ? lesson.pairs : [];
    /* A reading passage (release 247) is credited as a library text is:
       its title is the work's, and its author and year on the line under
       it, once. */
    const cite = lesson.author ? [authorLinksHtml(linksNow(), lesson.author), lesson.year ? esc(String(lesson.year)) : ""].filter(Boolean).join(" · ") : "";
    return [
      ...(cite ? [["tt-attribution__cite", cite]] : []),
      ["tt-lesson-keys", keys.length ? `Keys: <span class="tt-lesson-keys__set">${esc(keys.join(" "))}</span><span class="sr-only">. ${esc(keys.map((k) => `${spokenKey(k)}: ${spokenFinger(fingerForKey(k, state.layout))}`).join("; "))}.</span>` : pairs.length ? `Pairs: <span class="tt-lesson-keys__set">${esc(pairs.join(" "))}</span>` : ""],
      ["tt-lesson-rule tt-lesson-pass", `<span aria-hidden="true">To pass</span> <b aria-hidden="true">${ruleSp(passRule(lesson.id).wpm)}</b> <b aria-hidden="true">${passRule(lesson.id).acc}%</b><span class="sr-only">Pass at ${ruleSp(passRule(lesson.id).wpm)} and ${passRule(lesson.id).acc}% accuracy.</span>`],
    ];
  }
  if (state.mode === "book") {
    /* Paragraph mode counts paragraphs within the chapter; page mode
       counts pages. */
    const pos = bookParaPos();
    const counter = pos ? `Paragraph ${pos.n} of ${pos.total}` : `Page ${(state.bookPage != null ? state.bookPage : 0) + 1} of ${state._totalPages || 1}`;
    if (isWiki()) {
      /* A Wikipedia article: its title, and Wikipedia's attribution
         (wikipedia/credit.js), which goes wherever an article is shown.
         Its pages are its sections, a long one typed in parts, so the
         counter names both, and how much of the article is typed. */
      const where = pos ? `Page ${(state.bookCh || 0) + 1}, paragraph ${pos.n} of ${pos.total}` : wikiWhere();
      return [["tt-book-title", esc(state._bookTitle || "")], ["tt-book-author tt-wiki-credit", state._wikiCredit || ""], ["tt-book-page", `${where} · ${wikiTypedPct()}% typed`]];
    }
    if (isCustomBook(state.bookSlug)) {
      /* A text of your own: its author when it has one, and where the
         page or part is in the whole text. The title is the way back, and
         the chapter and the bar are the header (pages/own-head.js). */
      const meta = state._customMeta || {};
      const cite = [meta.author || state._bookAuthor, meta.year].filter(Boolean).join(" · ");
      return [["tt-custom-author", esc(cite)], ["tt-book-page", ownCounter()]];
    }
    /* A library book's title, in italics as the title of a work
       (plans/copy.md, Typography). */
    return [["tt-book-title", bookTitleHtml()], ["tt-book-author", bookAuthorHtml()], ["tt-book-page", counter]];
  }
  /* A passage or Hard words of a text of your own: the caption says which
     it is, and what stays as it was. */
  if (state.mode === "custom" && ownWay()) {
    if (ownWay() === "once") return [["tt-book-page", "A text from a file. It is not saved."]];
    if (ownWay() === "dictation") return [["tt-book-page", "Dictation. Your place stays."]];
    return [["tt-book-page", ownWay() === "passage" ? "A passage. One minute, and your place stays." : "Hard words, most missed first."]];
  }
  const meta = state._customMeta;
  /* A dictionary entry (release 90): the dictionary, as the early
     script draws it (typing-shell.njk), and whether the word is today's
     or one missed before. */
  if (meta && meta.kind === "dictionary" && state.mode === "dictionary") {
    return [
      ["tt-attribution__cite", meta.review ? "A word you missed" : meta.today ? "Today’s word" : ""],
      ["tt-attribution__source", 'from <cite class="work">Webster’s Revised Unabridged Dictionary</cite> (1913)'],
    ];
  }
  if (meta) {
    return [
      ["tt-attribution__cite", [meta.author ? authorLinksHtml(linksNow(), meta.author) : "", meta.year ? esc(String(meta.year)) : ""].filter(Boolean).join(" · ")],
      ["tt-attribution__source", sourceLine(meta)],
      ["tt-attribution__meaning", meta.meaning ? `<strong>Meaning:</strong> ${esc(meta.meaning)}` : ""],
    ];
  }
  return [];
}

/* The run's test modifiers, under the text: what they are, the layout
   in use when layout cycling is on, and when Memory hides the words.
   The text's input is described by the caption, so a screen reader
   hears this before the run starts. */
function modsCaption() {
  const ids = state._mods || [];
  if (!ids.length) return "";
  const note = modsNote(state._modSet, ids);
  const parts = [`${note.charAt(0).toUpperCase()}${note.slice(1)}.`];
  if (cycle) parts.push(`Layout: ${layoutName(cycle.layout)}.`);
  if (state._memorySecs) parts.push(`The words hide ${state._memorySecs} seconds after they appear.`);
  if ((ids.includes("speak") || ids.includes("listenOnly")) && !speechAvailable()) parts.push("This browser cannot speak, so no word is said aloud.");
  return parts.join(" ");
}
/* The credit for a poem's or an article's words, as HTML (a link and
   its license for Wikipedia). */
function modsCredit() {
  const ids = state._mods || [];
  return modSource && ids.includes(modSource.kind) ? modSource.credit() : "";
}
/* The Coach's one line (engine/coach/plan.js aimLine), for a run begun
   from a step of the week's plan (?coach=<step id>): "Coach: aim for 96%
   or better." Read once, when the caption is first drawn; it is the
   caption's only line when nothing else fills it, so there is never a
   second caption, and nothing here runs for a key press. */
let coachLineText = null;
function coachLine() {
  if (coachLineText !== null) return coachLineText;
  coachLineText = "";
  const id = params.get("coach");
  if (!id) return coachLineText;
  try {
    const t = coachPlan.aimLine(id, getActive() || profile, { now: Date.now() });
    if (typeof t === "string") coachLineText = t;
  } catch { coachLineText = ""; }
  return coachLineText;
}
/* The words of a list in another script than the layout in use, a themed
   list too: which keyboard they need. */
function scriptLine() {
  if (!WORD_STREAM_MODES.has(state.mode)) return "";
  const lang = (/^([a-z]{2})-/.exec((state.mode === "letters" ? lettersListId() : state.language) || "") || [])[1];
  const script = LANG_SCRIPT[lang];
  if (!script || script === "Latn" || script === (LAYOUT_LANG[state.layout || "qwerty"] || LAYOUT_LANG.qwerty).script) return "";
  let name = "";
  try { name = new Intl.DisplayNames(["en"], { type: "language" }).of(lang); } catch {}
  return name && name !== lang ? `Keyboard needed: ${name}.` : "";
}
function renderCaption() {
  const cap = document.getElementById("tt-caption");
  if (!cap) return;
  const parts = captionParts();
  const script = scriptLine();
  if (script) parts.push(["tt-script-note", htmlEscape(script)]);
  const mods = modsCaption();
  if (mods) parts.push(["tt-mods-note", htmlEscape(mods)]);
  const credit = modsCredit();
  if (credit) parts.push(["tt-mods-note tt-mods-credit", credit]);
  if (!parts.some((p) => p && p[1])) {
    const line = coachLine();
    if (line) parts.push(["tt-mods-note tt-coach-line", htmlEscape(line)]);
  }
  const html = parts.filter((p) => p && p[1]).map(([cls, h]) => `<span class="${cls}">${h}</span>`).join("");
  cap.innerHTML = html;
  cap.hidden = !html;
  /* The names and works in it become links once /data/links.json is
     here (util/work-links.js), fetched only for a text that names any. */
  if (!linksNow() && (state.mode === "book" || (state._customMeta && (state._customMeta.author || state._customMeta.source)))) loadLinks().then((L) => { if (L) renderCaption(); });
}

/* A name or a work in the caption opens its page here. Followed in the
   middle of a run, the run is paused first, as Pause does, so it waits
   where it was (and leaving the page keeps its place, saveSpotOfRun). */
document.getElementById("tt-caption")?.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a.src-link");
  const eng = window.__tt || engine;
  if (!a || !eng || ranked || !eng.running || eng._pauseAt) return;
  eng._userPaused = true;
  eng.pauseTimer("user-pause");
  paintPauseButton(eng);
});

/* The test on the page, in words: the page's heading and title, and
   what a screen reader says when it starts; with its test modifiers
   when it has any ("Timed test, 30 seconds, with backward, mirrored"). */
function testLabel() {
  const name = testLabelPlain();
  const note = (state._mods || []).length ? modsNote(state._modSet, state._mods) : "";
  return note ? `${name}, ${note}` : name;
}
function testLabelPlain() {
  const span = (sec) => (sec >= 60 && sec % 60 === 0 ? `${sec / 60} ${sec === 60 ? "minute" : "minutes"}` : `${sec} seconds`);
  if (state.lessonId != null && state._lesson) return `Lesson ${lessonNumber()}: ${state._lesson.title}`;
  if (activeChallenge) return `Challenge: ${activeChallenge.name}`;
  if (state.drillId) return "Drill";
  if (state.bookSlug) return [state._bookAlone || state._bookTitle, state._chapterTitle].filter(Boolean).join(", ") || "A book";
  /* Named without the text's title: the tab's title is what an analytics
     tracker reads. */
  if (state.mode === "custom" && ownWay() === "once") return "A text from a file";
  if (state.mode === "custom" && ownWay()) return ownWay() === "passage" ? "A passage from your text" : ownWay() === "dictation" ? "Dictation from your text" : "Hard words from your text";
  if (state.mode === "custom") return state._customTitle ? `Your text: ${state._customTitle}` : "Your text";
  /* Tape is a way of showing a test (decision 16), and the name says so. */
  const tape = tapeOn() ? "on tape" : "";
  if (state.mode === "time") return [`Timed test, ${span(state.duration || 30)}`, tape].filter(Boolean).join(", ");
  if (state.mode === "words") return [`Word count test, ${state.words || 25} words`, tape].filter(Boolean).join(", ");
  if (state.mode === "zen") return [tape ? "Zen on tape" : "Zen", "with no clock"].join(", ");
  if (state.mode === "adaptive") return "Adaptive practice";
  if (state.mode === "letters") return "Letter practice";
  if (state.mode === "quote") return "A quote";
  if (state.mode === "dialogue") return "A dialogue passage";
  if (state.mode === "dictionary") return "A dictionary entry";
  if (state.mode === "idiom") return "An idiom";
  if (state.mode === "poem") return "A poem";
  if (state.mode === "parable") return "A parable";
  if (puzzle && puzzle.owns(state.mode)) return puzzle.label;
  if (seqTest()) return seqPill();
  if (quizTest()) return quizPill();
  return "Practice";
}

/* Is the run made of a list's words? */
function listRun() { return ["time", "words", "tape", "tape-zen", "zen", "adaptive", "letters"].includes(state.mode); }
/* The language of the run's words when they come from a non-English
   list ("es" for es-1k), so they can be marked for a screen reader;
   "" otherwise. */
function listLang() {
  if (!listRun()) return "";
  const id = (state.mode === "letters" ? lettersListId() : state.language) || "";
  /* A mix is marked only when its lists are all in one language. */
  const tags = new Set(mixLists(id).map((x) => { const m = /^([a-z]{2})-\d+k$/.exec(x); return m ? m[1] : themedTag(x); }));
  const tag = tags.size === 1 ? [...tags][0] : "";
  return tag !== "en" ? tag : "";
}

/* The open lesson's number in the course, or its id while the course
   has not loaded. */
function lessonNumber() {
  return (state._course && courseNumber(state.lessonId, state._course)) || state.lessonId;
}

/* Compute the URL of the next page in the active book, wrapping
   chapter to chapter and bottoming out on the book index when the
   whole book is done. Returns "" when not in book mode. */
/* Next page position in the active book: within the chapter, then the
   next chapter's first page, or null at the end of the book (or when
   the book JSON is not cached / page mode is not active). */
function nextBookPos() {
  if (!state.bookSlug || !state._book) return null;
  const book = state._book;
  const ch = state.bookCh != null ? state.bookCh : 0;
  const chapter = book.chapters[ch];
  if (!chapter) return null;
  // Paragraph mode (the reader's click-one-paragraph link): walk
  // paragraph by paragraph, then into the next chapter's first one.
  if (state.bookPage == null) {
    const paras = chapter.paragraphs || [];
    const i = state.bookParaId ? paras.findIndex((p) => p.id === state.bookParaId) : 0;
    if (i >= 0 && i + 1 < paras.length) return { ch, para: paras[i + 1].id };
    const nextCh = book.chapters[ch + 1];
    // A chapter not fetched yet opens on its first paragraph, p0.
    if (chapterSize(nextCh) > 0) return { ch: ch + 1, para: Array.isArray(nextCh.paragraphs) ? nextCh.paragraphs[0].id : "p0" };
    return null;
  }
  const page = state.bookPage;
  const starts = chapterPageStarts(chapter);
  /* A text typed a part at a time, reached by a page (an old link, or a
     chapter's first page): what follows is the paragraph after the last
     of this page, and then the chapters' first paragraphs. */
  if (isCustomBook(state.bookSlug) && state._pace === "part") {
    const paras = chapter.paragraphs || [];
    const last = (page + 1 < starts.length ? starts[page + 1] : paras.length) - 1;
    if (last + 1 < paras.length) return { ch, para: paras[last + 1].id };
    const nextCh = book.chapters[ch + 1];
    if (chapterSize(nextCh) > 0) return { ch: ch + 1, para: Array.isArray(nextCh.paragraphs) ? nextCh.paragraphs[0].id : "p0" };
    return null;
  }
  if (page + 1 < starts.length) return { ch, page: page + 1 };
  if (ch + 1 < book.chapters.length) return { ch: ch + 1, page: 0 };
  return null;
}

/* The page (or paragraph) typed now, as the practice page's address:
   opened again, it comes back to the spot where the run stopped
   (resumeAt). */
function hereBookUrl() {
  const b = `/practice/?book=${encodeURIComponent(state.bookSlug)}&ch=${state.bookCh || 0}`;
  return state.bookPage == null ? `${b}&p=${encodeURIComponent(state.bookParaId || "p0")}` : `${b}&page=${state.bookPage}`;
}

function nextBookUrl() {
  if (!state.bookSlug) return "";
  const book = state._book;
  const ch = state.bookCh != null ? state.bookCh : 0;
  const page = state.bookPage != null ? state.bookPage : 0;
  // No cached book yet — best-effort: increment within current chapter.
  if (!book) {
    return `/practice/?book=${encodeURIComponent(state.bookSlug)}&ch=${ch}&page=${page + 1}`;
  }
  const next = nextBookPos();
  if (next && next.para != null) return `/practice/?book=${encodeURIComponent(state.bookSlug)}&ch=${next.ch}&p=${encodeURIComponent(next.para)}`;
  if (next) return `/practice/?book=${encodeURIComponent(state.bookSlug)}&ch=${next.ch}&page=${next.page}`;
  // End of book — back to the index it came from.
  return isCustomBook(state.bookSlug)
    ? customChapterListUrl()
    : bookHome(state.bookSlug);
  /* (bookHome is the article in the reader for a Wikipedia article.) */
}

/* The site text on screen, as the site totals name it (release 51;
   engine/site-totals.js, siteTextKey): a quote, poem, parable or idiom
   of the site's own, typed in its own mode. Null for anything else,
   a person's own texts above all (a quote saved to My texts keeps its
   id, but is typed as a text of one's own). */
function siteText() {
  const cm = state._customMeta;
  return cm && cm.kind === state.mode ? siteTextKey(cm.kind, cm.sourceId) : null;
}

/* The site's book (release 64; engine/site-book.js, runBookKey): on a
   run of this season's book, "slug:chapter", for the record; null for
   any other run, so no other book is ever named. */
function siteBookRun() {
  if (state.mode !== "book" || !state.bookSlug || !state._book) return null;
  return runBookKey(state.bookSlug, state._bookChIx);
}

/* The word everyone misses this run adds to (release 53;
   engine/missed-words.js): on a timed or word test drawn from one of the
   site's frequency lists ("en-1k", "de-10k"), never your own lists, the
   one word of that list the run mistyped most, as the list writes it.
   A word the list does not hold (British spelling, a number, added
   punctuation) is passed over. Null for any other run. */
function runMissed(result) {
  if (state.mode !== "time" && state.mode !== "words") return null;
  const id = state.language;
  if (!listLanguage(id) || isOwnList(id)) return null;
  const list = wordlistCache[id];
  if (!Array.isArray(list) || !list.length) return null;
  const words = new Set(list);
  return runMissedWord(result.target, result.erroredCursors, (w) => words.has(w));
}

/* The quote this run typed, when it typed one of the site's quotes (from
   quote mode, or a quote saved to My texts, which keeps its id), so its
   card can offer the favourite switch and the rating. */
function resultQuoteId() {
  const cm = state._customMeta;
  return cm && cm.kind === "quote" && typeof cm.sourceId === "string" ? cm.sourceId : null;
}

/* The replay player inside the card's Details, when one has been
   mounted. Torn down with the card, so a replay left playing does not
   keep running against a card that is gone. */
let resultsReplay = null;
function dropResultsReplay() {
  if (resultsReplay) { try { resultsReplay.destroy(); } catch {} }
  resultsReplay = null;
}

/* Whether the card's Details section was left open. In the profile's
   preferences, beside the other remembered choices of this page (the
   auto-advance switches); missing means closed. */
function resultDetailsOpen() {
  const p = getActive() || profile;
  return !!(p && p.preferences && p.preferences.resultDetailsOpen === true);
}
function rememberResultDetails(open) {
  if (resultDetailsOpen() === !!open) return;
  updateActive((p) => {
    p.preferences = p.preferences || {};
    p.preferences.resultDetailsOpen = !!open;
    return p;
  });
}

/* The sections of Details, in order (December 7, 2026; eight of them
   since December 23, 2026). Each is a <details>; whether it opens when
   the card is drawn is kept per section in the preference resultSections
   ({ id: true|false }), except What to train, and a section can be hidden for
   good in Settings, After a run, Results card (cardSections:
   util/results-layout.js, hiddenParts). */
/* RESULT_SECTIONS: util/results-card-view.js. */
const resultPrefs = () => ((getActive() || profile || {}).preferences) || {};
/* Under this accuracy a run is one that What to train was made for. */
const ROUGH_ACC = 90;
function sectionOpen(id, r) {
  /* What to train is not kept (the owner, December 12, 2026; release 430 had it
     open): it starts closed, and open after a rough run (December 22). */
  if (id === "coaching") return !!r && !r.failed && Number(r.accuracy) < ROUGH_ACC;
  const v = resultPrefs().resultSections;
  if (!v || typeof v !== "object") return false;
  if (typeof v[id] === "boolean") return v[id];
  /* Missions was a section, then for a day the last part of Earned, and is a
     section again. A person who left either open then has the other open too,
     until they press one of them (rememberSection). */
  return (id === "earned" && v.missions === true) || (id === "missions" && v.earned === true);
}
const cardSectionHidden = (id) => hiddenSections(resultPrefs()).includes(id);
function rememberSection(id, open) {
  if (id === "coaching") return;
  if (sectionOpen(id) === !!open) return;
  /* From the first press on, Earned and Missions each keep their own. */
  const pair = id === "earned" ? { missions: sectionOpen("missions") } : id === "missions" ? { earned: sectionOpen("earned") } : {};
  updateActive((p) => {
    p.preferences = p.preferences || {};
    const was = p.preferences.resultSections;
    p.preferences.resultSections = { ...(was && typeof was === "object" && !Array.isArray(was) ? was : {}), ...pair, [id]: !!open };
    return p;
  });
}

/* Keys typed past the end of a run. A timed test ends on the clock,
   often mid-word, and the next key or two land on the card: a space
   there scrolled the page and took the card off the screen. For a
   moment after the card appears, a key that types something does
   nothing at all. Enter is not one of them: it is the card's own. */
let resultsShownAt = 0;
/* The card's guard (the owner's request of 2 November 2026: "sometimes
   I am typing still when it pops up and I accidentally push a button
   on the card"). For a moment after the card appears, and for as long
   as keys or taps keep arriving, nothing on it can be pressed: a key
   that types something, Enter, Space, and a click or tap on any of its
   controls all do nothing. It lasts at least GUARD_MIN_MS, then ends
   once GUARD_QUIET_MS pass with no key or tap, and never longer than
   GUARD_MAX_MS. While it holds, the card's buttons are dimmed
   (data-guard on the card, results-card.css), so the moment they wake
   can be seen.
   The least of it was 900 ms until December 22, 2026 (the owner's yes to
   plans/motion-2.md, question 3). An Enter pressed sooner is kept, and
   acts when the wait ends, if it was meant for the card: a person who has
   typed past the end strikes it at the pace of the text, close behind
   another key or with more keys after it, and a person who means it has
   stopped first. The stop is nearly twice the time the run took a key, so
   it is a stop for a slow typist too. In a run where Enter is itself typed (an answer sent, a
   line ended), none is kept. */
const GUARD_MIN_MS = 500;
const GUARD_QUIET_MS = 450;
const GUARD_MAX_MS = 2500;
const ENTER_GAP_MS = { least: 200, most: 400 };
let enterGap = ENTER_GAP_MS.least;
let keptEnter = false;
let lastWasLetter = false;
let enterTyped = false;
let lastInputAt = 0;
/* Whether a key or tap is still part of the typing: it is when the card
   has only just appeared, or when it came within GUARD_QUIET_MS of the
   input before it. Judged against the input BEFORE this one, so a
   deliberate press after a pause is never held back by itself. */
/* Once the guard lets go it stays let go until the next card: a quick
   second click (open Details, then a button in it) is never held back. */
let cardArmed = false;
function guardedSince(prevInputAt) {
  if (cardArmed || resultsEl.hidden || stage.dataset.state !== "done") return false;
  const now = performance.now();
  const since = now - resultsShownAt;
  const held = since < GUARD_MAX_MS && (since < GUARD_MIN_MS || now - prevInputAt < GUARD_QUIET_MS);
  if (!held) cardArmed = true;
  return held;
}
const cardGuarded = () => guardedSince(lastInputAt);
function armCardWhenQuiet() {
  if (cardGuarded()) { setTimeout(armCardWhenQuiet, 50); return; }
  delete resultsEl.dataset.guard;
  if (keptEnter) { keptEnter = false; pressCardAction(); }
}
/* While a finished ranked run waits for its answer, the text stands as
   it was typed and a key does nothing. The keys that restart a test
   (Tab then Enter, or the one chosen as Quick restart) are kept, and
   start the next one when the card shows, once the run is saved. */
let keysKept = "";
const restartKept = () => {
  const keys = keysKept;
  keysKept = "";
  const one = { tab: "Tab", esc: "Escape", enter: "Enter" }[testConfig(getActive() || profile).quickRestart];
  return !!keys && (one ? keys.includes(one) : keys.includes("Tab Enter"));
};
document.addEventListener("keydown", (e) => {
  if (!(ranked && ranked.waiting && ranked.waiting()) || e.ctrlKey || e.metaKey || e.altKey) return;
  const a = document.activeElement;
  if (a && a.closest && a.closest("dialog")) return;
  if (!(typeof e.key === "string" && (e.key.length === 1 || ["Enter", "Tab", "Escape", "Backspace"].includes(e.key)))) return;
  lastInputAt = performance.now();
  if (!e.shiftKey && !e.repeat) keysKept += `${e.key} `;
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);
/* The key guard decides by the previous input's time, then notes this
   key's, even when it holds the key back. */
document.addEventListener("keydown", (e) => {
  const guarded = cardGuarded();
  const before = lastInputAt;
  lastInputAt = performance.now();
  const now = stage.dataset.state;
  if (now !== "running" && now !== "done") enterTyped = false;
  else if (now === "running" && e.key === "Enter") enterTyped = true;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const typed = typeof e.key === "string" && (e.key.length === 1 || e.key === "Enter");
  /* Somebody typing past the end for longer than the guard holds: a Space
     that follows a letter is still the text's, and would scroll the card
     off the screen. It is left alone on a control and in a window. */
  const letterBefore = lastWasLetter && lastInputAt - before < 2000;
  if (e.key !== "Shift") lastWasLetter = typed && e.key !== " " && e.key !== "Enter";
  if (!guarded && e.key === " " && letterBefore && now === "done" && !resultsEl.hidden) {
    const on = document.activeElement;
    if (!(on && on.closest && on.closest("a[href], button, input, textarea, select, summary, [contenteditable], dialog"))) e.preventDefault();
  }
  if (!typed || !guarded) return;
  const a = document.activeElement;
  if (a && a.closest && a.closest("input, textarea, select, [contenteditable], dialog")) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.repeat) return;
  keptEnter = e.key === "Enter" && !e.shiftKey && !enterTyped && lastInputAt - before >= enterGap;
  /* A kept Enter does not draw the wait out. */
  if (keptEnter) lastInputAt = before;
}, true);
/* A tap's pointerdown comes before its click: the click is judged by
   the input before that pointerdown. */
let tapPrevInputAt = 0;
document.addEventListener("pointerdown", () => { tapPrevInputAt = lastInputAt; lastInputAt = performance.now(); keptEnter = false; }, true);
/* A click or tap on the card's controls while the guard holds. Taken
   in the capture phase at the document, so it never reaches the
   button's own handler or follows a link. */
document.addEventListener("click", (e) => {
  if (!guardedSince(tapPrevInputAt)) return;
  const t = e.target;
  if (!t || !t.closest || !resultsEl.contains(t)) return;
  if (!t.closest("a[href], button, summary, input, select, label, [role='button'], [role='tab']")) return;
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);

/* Enter on the results card presses its first action: Next test, or
   whatever comes next in that kind of test (nextAction). Only when focus is on nothing that
   takes Enter itself: the card's heading (where focus lands when the
   card appears), the card, or the page. A focused button, link, field
   or disclosure keeps its own Enter. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  pressCardAction(e);
});
function pressCardAction(e) {
  if (resultsEl.hidden || stage.dataset.state !== "done") return;
  const a = document.activeElement;
  const free = !a || a === document.body || a === resultsEl
    || (resultsEl.contains(a) && !a.closest("a[href], button, input, select, textarea, summary, [role], [contenteditable], [tabindex='0']"));
  if (!free) return;
  /* The action that carries Enter; on a ranked run's card that is
     Another ranked run. */
  const primary = resultsEl.querySelector('.results__actions [aria-keyshortcuts="Enter"]') || resultsEl.querySelector(".results__actions .btn--primary");
  /* A race's or a duel's finish leaves Next test out (release 564), so
     Enter does not press it there; elsewhere a hidden action still
     answers Enter (Settings can hide the card's actions). */
  if (!primary || (resultsEl.classList.contains("is-head-to-head") && primary.matches('[onclick*="ttRestart"]'))) return;
  if (e) e.preventDefault();
  primary.click();
}

/* The results card (plans/app.md, decisions 20 to 23 of 31 October
   2026): one screen, details below.

   The first screen (plans/quiet.md, S8) holds the speed, large, with
   accuracy and time beside it; the speed chart under them; and at most
   three actions: the next thing (Next test, or the next page, part
   or quote, on Enter), Repeat, and Practice my mistakes or Practice
   slow words; then Details. A run that failed, was too short or could not be saved
   says so in a heading above the numbers; any other run has no words
   there (its heading is for a screen reader). New achievements
   are one line that opens to the ones this run earned. Everything
   else (the characters, raw speed and consistency, XP, the speed of
   each word, the keys that slowed you down, tags, the replay, and the
   rest of the actions) is in a Details section, closed until the
   person opens it from More, and open on later runs if they left it
   open. A new
   personal best is said once, beside the speed. */
/* Where this run's text came from, for the Source row in the card's
   Details. Until 7 November 2026 a word list's credit was a line under
   the typing surface; the owner asked for it out of sight, because it
   pulled the eye from the words, and Creative Commons lets the credit
   sit wherever is reasonable for the medium (notes/credit-placement.md).
   So no credit shows while someone types or reads, and the card says it
   after the run, with a link to the page that carries the full
   statement.

   A word list has no line here (the owner, December 8, 2026: each list
   is credited on its own page under Word lists and on the License
   page). #tt-list-credits in typing-shell.njk is kept for the quiz.

   A poem or a parable whose source carries a credit after the work's
   name (a translator, "public domain"): the full source, which the
   caption under the text shortens to the work (workName). And a
   parable's moral taken from another edition or written for the site:
   whose it is, which the typing screen does not say. */
function sourceCreditLines() {
  const out = [];
  /* A mark after a short link (a semicolon, a comma, a period) stays on
     the line with the link and its external-link icon. */
  const line = (html) => `<p class="results__credit">${html.replace(/(<a [^>]*>[^<]{1,28}<\/a>)([;,.:)!?])/g, '<span class="results__nowrap">$1$2</span>')}</p>`;
  const meta = state._customMeta;
  const pages = { poem: ["poetry", "poem"], parable: ["parables", "parable"] };
  if (meta && pages[meta.kind] && state.mode === meta.kind && meta.source && (meta.credit || workName(meta.source) !== meta.source)) {
    const [dir, noun] = pages[meta.kind];
    const more = meta.sourceId ? ` <a href="${meta.kind === "poem" ? poemHref(meta.sourceId) : `/${dir}/${encodeURIComponent(meta.sourceId)}/`}" data-credit-more>About this ${noun}</a>` : "";
    /* The edition with its credit (sourceLine), or, for an old source
       written as one string, that string. */
    const full = meta.credit ? sourceLine(meta, true).replace(/^from /, "From ") : htmlEscape(meta.source);
    out.push(line(`${full.replace(/\.?$/, ".")}${more}`));
  }
  /* A quote's source (notes/quotes.md): the place in its work, the text
     on this site or the early printing its words are checked against,
     the dictionary it was found in, and why it may be here. Out of the
     way of the words, as a song's is. */
  if (meta && meta.kind === "quote" && state.mode === "quote" && meta.sourceId) {
    const qs = quoteSourceNow(meta.sourceId);
    if (qs) {
      /* The work links to its page here, at the chapter the quote is
         in when its record reads it there (quote-sources.json `link`,
         /read/?book=<slug>&ch=<n>, and the work is that book). */
      const L = linksNow();
      const at = typeof qs.link === "string" ? qs.link.match(/^\/read\/\?book=([a-z0-9-]+)&ch=(\d+)/) : null;
      const href = linkHref(L, meta.source, meta.author || "", `quote:${meta.sourceId}`);
      const hash = at && href.endsWith(`/${at[1]}/`) ? `#ch=${at[2]}&page=0` : "";
      const work = meta.source ? workLinkHtml(L, meta.sourceKind === "part" ? `\u201C${htmlEscape(meta.source)}\u201D` : `<cite class="work">${htmlEscape(meta.source)}</cite>`, meta.source, meta.author || "", `quote:${meta.sourceId}`, hash) : "";
      const where = [work, qs.where ? htmlEscape(qs.where) : ""].filter(Boolean).join(", ");
      const link = typeof qs.link === "string" && /^\/[a-z]/.test(qs.link) ? ` <a href="${htmlEscape(qs.link)}" data-credit-more>Read it on this site</a>` : "";
      const print = qs.print && qs.print.title ? `, as printed in <cite class="work">${htmlEscape(qs.print.title)}</cite>${qs.print.url ? ` (<a href="${htmlEscape(qs.print.url)}" rel="noopener">Project Gutenberg</a>)` : ""}` : "";
      /* A passage names the edition its words are typed from. */
      const edName = qs.ed && typeof qs.ed.name === "string" ? qs.ed.name : "";
      const ed = !edName ? "" : `, in the ${typeof qs.ed.url === "string" && /^https:\/\//.test(qs.ed.url) ? `<a href="${htmlEscape(qs.ed.url)}" rel="noopener">${htmlEscape(edName)}</a>` : htmlEscape(edName)} edition`;
      if (where) out.push(line(`From ${where}${print}${ed}.${link}`));
      const d = qs.found && QUOTE_DICTIONARIES[qs.found.in];
      const found = d ? `Found in ${htmlEscape(d.name)} (${htmlEscape(d.edition)})${qs.found.page ? `, ${/-/.test(String(qs.found.page)) ? `pages ${htmlEscape(String(qs.found.page).replace("-", " to "))}` : `page ${htmlEscape(String(qs.found.page))}`}` : ""}. ` : "";
      if (found || qs.pd) out.push(line(`${found}${htmlEscape(qs.pd || "")}`));
    }
  }
  /* A dialogue passage (release 82): its work and author, the chapter it
     is in, and a link to that place in the reader, where the passage
     reads in its scene. */
  if (meta && meta.kind === "dialogue" && state.mode === "dialogue" && meta.slug) {
    const L = linksNow();
    /* The work's own page here, which the passage came from. */
    const home = meta.workKind === "story" ? `/stories/${meta.slug}/` : `/library/${meta.slug}/`;
    const work = `<a href="${htmlEscape(home)}" class="src-link"><cite class="work">${htmlEscape(meta.source || "")}</cite></a>`;
    const by = meta.author ? `, by ${authorLinksHtml(L, meta.author)}` : "";
    /* A chapter's own title, when it has one short enough to read in a
       line; a story of one part has none. */
    const ch = meta.chapter && meta.chapter.length <= 70 && meta.chapter !== meta.source ? `, ${htmlEscape(meta.chapter)}` : "";
    const where = meta.workKind === "story" ? "Read it in the story" : "Read it in the book";
    const href = dialogueHref({ kind: meta.workKind, slug: meta.slug, ch: meta.ch, page: meta.page });
    /* A long exchange, typed in parts (release 266). */
    const part = meta.parts > 1 ? ` Part ${meta.part} of ${meta.parts}.` : "";
    out.push(line(`From ${work}${by}${ch}.${part} <a href="${htmlEscape(href)}" data-credit-more data-dialogue-link>${where}</a>`));
  }
  /* A dictionary entry (release 90): the edition, and where the words
     came from; then, for a word missed, when it comes back. */
  if (meta && meta.kind === "dictionary" && state.mode === "dictionary") {
    out.push(line(`From <cite class="work">Webster’s Revised Unabridged Dictionary</cite> (1913), in the public domain, from the text of <a href="https://www.gutenberg.org/ebooks/29765" rel="noopener" data-credit-more data-dictionary-link>Project Gutenberg</a>.`));
    const rv = state._dictReview;
    if (rv && rv.due && (rv.what === "missed" || rv.what === "next")) {
      const days = Math.max(1, Math.round((rv.due - Date.now()) / 86400000));
      const when = days === 1 ? "tomorrow" : `in ${days} days`;
      const review = (html) => `<p class="results__credit" data-dictionary-review>${html}</p>`;
      out.push(review(rv.what === "missed"
        ? `Typed under ${REVIEW_ACCURACY}% accuracy, this word comes back ${when} on this device. Typed well each time it comes back, it returns after ${REVIEW_DAYS.slice(1).join(" days, then ")} days, and then it is learned.`
        : `Typed well: this word comes back ${when}.`));
    } else if (rv && rv.what === "learned") {
      out.push(`<p class="results__credit" data-dictionary-review>Typed well each time it came back: this word is learned, and does not come back on its own.</p>`);
    }
  }
  /* A song's source and why it may be here (notes/songs.md), out of the
     way of the words, as a poem's edition is. */
  if (isSong() && state._song) {
    const sg = state._song;
    out.push(line(`From ${workLinkHtml(linksNow(), `<cite class="work">${htmlEscape(sg.source)}</cite>`, sg.source, sg.writer || "", `song:${sg.id}`)} (${htmlEscape(sg.printed || "")}), <a href="${htmlEscape(sg.sourceUrl)}" rel="noopener">Project Gutenberg</a>. ${htmlEscape(sg.rights || "")}`));
  }
  /* An encyclopedia article's printing and transcription (release 264;
     notes/eb1911.md): the 1911 encyclopedia, its volume and page, the
     contributor Wikisource credits, and that it is a reference of 1911. */
  if (isEb() && state._eb) {
    const a = state._eb;
    const src = `https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/${encodeURIComponent(String(a.title).replace(/ /g, "_"))}`;
    out.push(line(`From <cite class="work">Encyclopedia Britannica</cite>, eleventh edition (1911)${a.volume ? `, volume ${a.volume}${a.page ? `, page ${a.page}` : ""}` : ""}${a.by ? `, by ${htmlEscape(a.by)}` : ""}, as printed, from the transcription on <a href="${htmlEscape(src)}" rel="noopener">Wikisource</a>. In the public domain. A reference work of 1911: later knowledge has overtaken it in places.`));
  }
  /* A self-talk line's book and printing, and a fact's source (notes/
     self-talk.md, notes/facts.md), out of the way of the words. */
  if (shortKind() === "selftalk" && state._short) {
    const r = state._short;
    const by = r.translator ? `, translated by ${htmlEscape(r.translator)}` : "";
    const checked = r.checkedAgainst ? `, checked word for word against <a href="${htmlEscape(r.checkedAgainst)}" rel="noopener">this printing</a>` : "";
    const L = linksNow();
    out.push(line(`${authorLinksHtml(L, r.writer)}, ${workLinkHtml(L, `<cite class="work">${htmlEscape(r.work)}</cite>`, r.work, r.writer, `selftalk:${r.id}`)}${by}${r.chapter ? `, ${htmlEscape(r.chapter)}` : ""}. Printed ${htmlEscape(r.printing)}; the words from <a href="${htmlEscape(r.sourceUrl)}" rel="noopener">Project Gutenberg</a>${checked}. Published before ${PD_BEFORE}, so in the public domain in the United States.`));
  }
  if (shortKind() === "fact" && state._short && state._short.source) {
    const src = state._short.source;
    out.push(line(`Source: <a href="${htmlEscape(src.url)}" rel="noopener">${htmlEscape(src.title)}</a>, ${htmlEscape(src.publisher)}, checked ${htmlEscape(src.checked)}. The fact is in this site's own words.`));
  }
  /* A rhyme's or a tongue twister's the same way (notes/rhymes.md). */
  if (isRhyme() && state._rhyme) {
    const rh = state._rhyme;
    out.push(line(`From ${workLinkHtml(linksNow(), `<cite class="work">${htmlEscape(rh.source)}</cite>`, rh.source, rh.writer || "", `${rhymeKind()}:${rh.id}`)} (${htmlEscape(rh.printed || "")}), <a href="${htmlEscape(rh.sourceUrl)}" rel="noopener">${htmlEscape(rh.host || "Project Gutenberg")}</a>. ${htmlEscape(rh.rights || "")}`));
  }
  /* A parable's moral that is not its own edition's says whose it is
     here, out of the way of the words (the owner: credits off the
     typing screen), as the parable's page and the reader say it beside
     the text (engine/moral-credit.js). */
  if (meta && meta.kind === "parable" && state.mode === "parable" && meta.moral && meta.moralSource) {
    out.push(line(`Moral from <cite class="work">${htmlEscape(meta.moralSource)}</cite>.`));
  }
  return out;
}

/* The keys that slowed this run down, from its own numbers (runKeyStats):
   a key typed at least twice, ranked by how often it was missed and how
   much slower than the run's average key it was (the same weighting as
   the adaptive model, 0.6 and 0.4), keeping those missed at least once
   or at least 15% slower than average; eight at most. Spaces and line
   ends are left out of the ranking: a pause before a word is reading,
   not the key. `meanMs`, the line under them, is the true average of
   every keystroke of the run, spaces included, leaving out gaps over
   KEY_PAUSE_MS (release 241; before, it averaged each key's average,
   a key typed twice weighing as much as one typed a hundred times). */
function slowKeysOfRun() {
  /* At least five presses (release 247): one slip in two presses said
     nothing about a key. */
  let allMs = 0, allN = 0;
  for (const e of Object.values(runKeyStats)) { allMs += e.sumMs; allN += e.timed; }
  const meanAll = allN ? Math.round(allMs / allN) : 0;
  /* Every key of the run, for the table. */
  const all = Object.entries(runKeyStats).map(([ch, e]) => ({ ch, n: e.n, missed: e.missed, ms: e.timed ? Math.round(e.sumMs / e.timed) : 0 }));
  const none = { keys: [], missed: [], slow: [], all, meanMs: 0 };
  const rows = Object.entries(runKeyStats).filter(([ch, e]) => !/\s/.test(ch) && e.n >= 5);
  const timed = rows.filter(([, e]) => e.timed > 0).map(([, e]) => e.sumMs / e.timed);
  if (rows.length < 3 || !timed.length) return none;
  const meanMs = timed.reduce((a, b) => a + b, 0) / timed.length;
  const sd = Math.sqrt(timed.reduce((a, b) => a + (b - meanMs) ** 2, 0) / timed.length) || 1;
  const keys = rows.map(([ch, e]) => {
    const avg = e.timed ? e.sumMs / e.timed : 0;
    const z = avg ? Math.max(0, Math.min(3, (avg - meanMs) / sd)) / 3 : 0;
    return { ch, ms: Math.round(avg), n: e.n, missed: e.missed, score: 0.6 * (e.missed / e.n) + 0.4 * z };
  }).filter((k) => k.missed > 0 || k.ms >= meanMs * 1.15)
    .sort((a, b) => b.score - a.score || b.ms - a.ms);
  /* The same keys apart: those missed, each as warm as its share of misses, and
     those slow, as warm as the time it took over the average. */
  const apart = (is, score) => keys.filter(is).map((k) => ({ ...k, score: score(k) })).sort((a, b) => b.score - a.score || b.ms - a.ms).slice(0, MARKED_KEYS);
  return { keys: keys.slice(0, MARKED_KEYS), missed: apart((k) => k.missed > 0, (k) => k.missed / k.n), slow: apart((k) => k.ms >= meanMs * 1.15, (k) => k.ms - meanMs), all, meanMs: meanAll };
}
const MARKED_KEYS = 8;

/* A break reminder that fell due during this run waits for its end, as
   a row of the card (engine/breaks.js). Each run is counted once, even
   when its card is drawn again. */
function countBreak(r) {
  if (!r || r._breakCounted) return;
  r._breakCounted = true;
  r._breakDue = countRun(((getActive() || profile).preferences) || {}, r.ms);
}

/* What the four figures count, behind the i at the end of the setup line.
   Raw is often far above the speed, and nothing on the card said why. */
const FIGURES_TIP = "Speed counts whole words with no mistake left in them. Raw counts every key. Accuracy is the share of keys right the first time.";

/* The bold face of the card's large number is used nowhere before the
   first card of a visit, so that card was drawn in another face for some
   frames and its number then grew by a digit's width. It is asked for a
   second into the first run, when it holds up nothing, and so is the
   store the run's replay goes to (engine/replay-store.js, warm). */
{
  const seen = new MutationObserver(() => {
    if (!document.body.hasAttribute("data-running")) return;
    seen.disconnect();
    setTimeout(() => {
      try { document.fonts.load('700 1em "Inter GT"', "0").catch(() => {}); } catch { /* the card asks for it itself */ }
      if (warmReplays && savingOn() && !onceRun()) warmReplays();
    }, 1000);
  });
  seen.observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
}
/* A press on the words "New personal best" gives the last show again. */
if (resultsEl) resultsEl.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-best-again]")) showAgain(); });
/* What the run did, for the show (fx/best-show.js, stepOf). A mode's own
   best, in problems a minute or keystrokes an hour, has no round numbers. */
function deedOf(r) {
  const m = r._meta || {};
  if (m.newBest) {
    const u = (v) => toUnit(v, unitNow), gain = bestGain(r, m);
    return { now: u(exactWpm(r)), prev: u(m.prevBest || 0), top: u(m.prevTop || 0), kinds: m.kinds || 1, unit: unitNow, gain: gain ? gain.gap.split(" ")[0] : "", figure: cardSpeed(r.wpm, r._wpmExact) };
  }
  const o = (r._endurance && r._endurance.best) ? r._endurance : r._puzzle;
  const n = (b) => (b ? Number(b.ppm) || Number(b.kph) || Number(b.wpm) || 0 : 0);
  return { now: n(o.best), prev: n(o.prevBest), unit: "" };
}
const runBest = (r) => !r.failed && !r._notSaved && !!((r._meta && r._meta.newBest) || (r._endurance && r._endurance.best) || (r._puzzle && r._puzzle.best));

/* The line under the speed: a new best and what it beat, or how far the run
   was from the person's usual. The first look of the card has it as the whole
   card does. */
function verdictLine(r, meta, again = false) {
  const gain = meta.newBest && !r.failed && !r._notSaved ? bestGain(r, meta) : null;
  /* Zen's own bests (release 520; engine/zen-bests.js), in the same
     place, worded for zen: a zen run is practice and sets no personal
     best. "Longest zen run: 42 minutes", each one it set. */
  const zenSet = !r.failed && !r._notSaved && Array.isArray(meta.zenBests) ? meta.zenBests : [];
  const bestWords = firstResult(meta) ? "Your first result" : "New personal best";
  return meta.newBest
    ? `${again ? `<button type="button" class="results__pr results__pr--lifetime results__pr--again" data-best-again aria-description="Plays the fireworks again">${bestWords}</button>` : `<span class="results__pr results__pr--lifetime">${bestWords}</span>`}${gain ? `<span class="results__gain" id="tt-best-gain">${gainHtml(gain)}</span>` : ""}`
    : zenSet.length
    ? `<span class="results__pr results__pr--lifetime">${zenSet.length === 1 ? "New zen best" : "New zen bests"}</span><span class="results__gain" id="tt-zen-best">${zenSet.map((z) => htmlEscape(zenBestLine(z.key, z.v, (w) => sp(w)))).join(" · ")}</span>`
    : (() => { const v = r.failed || r._notSaved ? null : usualVerdict(r, meta); return v ? `<span class="results__usual" id="tt-verdict" data-side="${v.side}">${usualHtml(v)}</span>` : ""; })();
}
const whyLine = (r, meta) => (r.failed || r._notSaved ? null : noBestText(meta.noBest, r));
const whyHtml = (meta, line) => (line ? `<p class="results__sub" id="tt-no-best" data-reason="${htmlEscape(meta.noBest)}">Saved. ${htmlEscape(line)}</p>` : "");
/* What the recorder will say of a timed or a word test's best, read from the
   same keys and the same record. */
function bestAhead(r) {
  if (r.failed || (r.mode !== "time" && r.mode !== "words")) return {};
  const noBest = noBestReason(r);
  if (noBest || r.suspect) return { noBest };
  const bestKey = testKey(setupOfRun({ mode: r.mode, duration: r.duration, lang: r.lang, layout: r.layout, rule: r.rule, extras: r.extras, mods: r.mods, len: r.mode === "words" ? `w:${state.words}` : undefined }));
  const best = ((getActive() || profile).testBests || {})[bestKey], prevBest = best ? runWpm(best) : null;
  return { bestKey, prevBest, newBest: !best || exactWpm(r) > prevBest };
}
function renderResults(r) {
  if (runBest(r) && !r._showGiven) fetchFireworks(resultPrefs());
  cardCount = null;
  /* The blank room the cursor's follow made below a long text goes with the text. */
  if (engine && engine.renderer && engine.renderer.resetFollow) engine.renderer.resetFollow();
  dropResultsReplay();
  // "Keys that slowed you down" comes from this run's own keys
  // (slowKeysOfRun), each shown with its time and misses. Practice weak
  // keys, in Details, is the place for lifetime weak-key practice.
  const targetStr = Array.isArray(r.target) ? r.target.join(" ") : (r.target || "");
  const slowKeys = slowKeysOfRun();
  const weak = slowKeys.keys;
  const meta = r._meta || {};
  const earned = Array.isArray(r._earnedAchievements) ? r._earnedAchievements : [];
  r._achCount = earned.length;
  // Human-readable key labels used in weak-key tooltips. Falls back to
  // the literal character.
  const keyLabel = (c) => {
    if (c === " ") return "space";
    if (c === "\t") return "tab";
    if (c === "\n") return "newline";
    return c;
  };
  /* Icons: the card's own (util/results-card-view.js). */
  const ICONS = RESULT_ICONS;
  /* One badge (the owner's decision of 1 November 2026): a new best for
     this setup, the length, word list, extras, rules and keyboard layout
     together (engine/test-rules.js). */
  /* The words alone (the owner, November 30, 2026: no picture beside
     them), in capitals by CSS (results-card.css), so a screen reader
     reads words, not letters. */
  /* With it (release 256), what it beat: "2.47 wpm faster than your old
     best, 68.00 wpm". A test that could set a best and did not says how
     far it was from your usual, in the same place, under the speed
     (util/results-verdict.js): one line, never two. */
  /* The words are a button where there was a show: one press gives it again. */
  const again = runBest(r) && resultPrefs().bestFireworks !== false && !reducedMotion();
  const prBadge = verdictLine(r, meta, again);
  /* A test that set no best says why, and what would set one
     (engine/test-rules.js). Practice keeps its own words. A run that
     is saved and has nothing else to say says nothing: the guide says
     where a run is kept. */
  const noBestLine = whyLine(r, meta);
  const leftInNote = leftInLine(r);
  /* A quote's own best, one quiet line: a new one, or the one to beat. */
  const quoteBestLine = r.failed || r._notSaved || !meta.quoteBestKey ? ""
    : meta.newQuoteBest ? `A new best on this quote: ${sp(exactWpm(r))}.`
      : meta.quoteBest ? `Your best on this quote: ${sp(meta.quoteBest)}.` : "";
  /* Opposite-hand Shift: how many capitals used the wrong Shift, of
     those judged (typing-engine.js). Nothing when the rule was off or
     the run had no capital to judge. */
  const shiftLine = shiftLineFor(r);
  /* The daily goal, one quiet line, when one is set and this run was
     saved (engine/daily-goal.js): the card is drawn after the save, so
     today's count already holds this run. */
  const goal = r.failed || r._notSaved ? null : goalToday();
  countBreak(r);
  /* How long the run took: tenths under ten seconds, whole seconds to
     a minute, then minutes and seconds, as the chart's own ticks. */
  const secs = Math.max(0, Number(r.ms) || 0) / 1000;
  const whole = Math.round(secs);
  const timeText = secs < 9.95 ? `${Math.round(secs * 10) / 10}s`
    : whole < 60 ? `${whole}s` : `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  /* The run's setup in words: "60 seconds · English 1k · punctuation",
     with the rules when they are not standard. */
  const testLine = [setupLineFor(r), r.suspect ? "flagged" : ""].filter(Boolean).join(" · ");
  const cardLine = [cardLineFor(r), r.suspect ? "flagged" : ""].filter(Boolean).join(" · ");
  /* ── The actions. ─────────────────────────────────────────────────
     `row` is the first screen: the next thing (Enter), Repeat, and a
     third that depends on the test. `more` is the Details list:
     every other action the card has ever offered, so that none is lost.
     A button shows its name, so it has no tooltip (the tips these
     functions are given stay in the code as notes).
     The word practice buttons are for plain tests (time, words, quote
     and the like). A lesson, drill, challenge, book page or text of
     your own keeps its identity in `state` for the whole page, and a
     word drill started from there would be recorded against it. A
     failed run always gets Repeat: trying the same text again is the
     point of failing it. */
  const wrap = (ico, label, attrs, tip, primary) => actionHtml(ico, label, attrs, primary);
  const moreBtn = (label, attrs) => `<${attrs.tag || "a"} class="btn btn--small results__more-btn" ${attrs.attrs || ""}>${label}</${attrs.tag || "a"}>`;
  /* Nor after a mode of its own (mental math, the number pad, a cipher):
     its "words" are numbers and answers, not words to practice. */
  const ownMode = !!(puzzle && puzzle.owns(state.mode));
  const plain = !state.bookSlug && !state.lessonId && !state.drillId && !activeChallenge
    && !state.customId && state.mode !== "custom" && !state._customLessonId && !ownMode;
  const { missed, slow } = plain ? wordsWorthPractising(r) : { missed: [], slow: [] };
  /* The first action names what comes next in the words of the test
     (the owner's request of 1 November 2026): another quote, idiom,
     poem or parable; the same drill, lesson or challenge again; or a
     new test. A piece opened from its own page is pinned by its id in
     the address, and Restart would bring the same one back, so there
     it is a link to a fresh one of the same kind. Where Restart can
     only bring back the same text (a lesson that sets its text, a text
     of your own in one part), the first action is Repeat itself. */
  const repeatAttrs = `id="tt-repeat" type="button" onclick="window.ttRepeat && window.ttRepeat()"`;
  /* Where a run typed from a collection goes next (release 44): the
     address names the collection (in=<its id>, or "shared" for a shared
     link not saved, kept for this tab by the shared page) and the place
     (ci=). Only while this run typed that very entry: after Previous
     quote or a fresh draw, the card offers what it always did. */
  function collectionStep() {
    const coll = params.get("in");
    if (!coll) return null;
    const at = Number(params.get("ci"));
    let entries = [], back = "/you/collections/";
    if (coll === "shared") {
      const playing = readPlaying();
      if (!playing) return null;
      entries = playing.entries;
      back = playing.back;
    } else {
      entries = entriesOf((getActive().collections || []).find((c) => c && c.id === coll));
    }
    const here = entries[at];
    const typed = state.mode === "quote" ? resultQuoteId() : state.mode === "idiom" ? params.get("iid") : params.get("pid");
    if (!here || here.kind !== state.mode || here.id !== typed) return null;
    return nextInCollection(entries, coll, at, back);
  }

  /* A pick of the day's set (today/marks.js): the next pick of that
     day not yet typed, in the page's order; after the last, the way
     back to Today. Null for any other run. */
  function todayStep() {
    if (!todayPick) return null;
    const { marks, set, day, hrefOf } = todayPick;
    const next = marks.nextSlot(marks.marksOf(getActive() || profile, day));
    const href = next && hrefOf(next);
    /* After the last pick: Share today, on the Today page of that day,
       where the button waits in view (T4). */
    if (!href) return { label: "Share today", href: `/today/?day=${day}&share=1`, tip: "You have typed every pick of this day. Open it to share a picture of it." };
    const kind = next === "daily" ? set.KINDS.daily : set.KINDS[(todayPick.picks.find((x) => x.s === next) || {}).k];
    return { label: "Next pick", href: marks.withPick(href, day, next), tip: `Type the next of the day's picks: ${kind ? kind.one : "the next one"}.` };
  }
  /* The whole text a pick is one paragraph of: a book, a story or a
     speech (plans/todays-picks.md: the whole book and the whole speech
     left the Today page's list for the pick's results card). */
  function todayWhole() {
    const pick = todayPick && todayPick.picks.find((x) => x.s === todayPick.slot);
    const at = pick && { book: ["The whole book", "/library/", "Open the book this paragraph is from."], story: ["The whole story", "/stories/", "Open the story this paragraph is from."], speech: ["The whole speech", "/speeches/", "Open the speech on its own page."] }[pick.k];
    return at ? { label: at[0], href: `${at[1]}${encodeURIComponent(pick.id)}/`, tip: at[2] } : null;
  }

  /* What follows a lesson that was passed, or a review: the course's next
     step, as the card's first action. Null for a lesson not passed, a
     failed run, the last lesson and anything else. */
  function lessonStep() {
    if (r.failed || !state._course) return null;
    const review = state._reviewAfter != null;
    const from = review ? state._reviewAfter : state.lessonId;
    if (from == null || (!review && !r.lessonPassed)) return null;
    const next = nextInCourse(from, state._course);
    if (next == null) return null;
    return !review && reviewAfter(from, state._course)
      ? { icon: ICONS.next, label: "Review", tip: "A short review of the keys so far, before the next lesson.", href: `/practice/?review=${from}`, id: "tt-review", cleared: true }
      : { icon: ICONS.next, label: "Next lesson", tip: "Move on to the next lesson in the course.", href: `/practice/?lesson=${next}`, id: "tt-next-lesson", cleared: true };
  }

  function nextAction() {
    const fresh = (label, tip) => ({ icon: ICONS.next, label, tip, attrs: restartAttrs });
    const link = (label, href, tip) => ({ icon: ICONS.next, label, tip, href });
    const again = (tip) => ({ icon: ICONS.repeat, label: "Repeat", tip, attrs: repeatAttrs, repeat: true });
    if (ranked) return fresh("Next test", "Start again, with the same kind of test, length and word list.");
    // A challenge, lesson or drill is what the run is, whatever text it uses.
    /* Cleared or done, the next one takes the first place and Enter, and
       Try again or Drill again moves to where Next stood (the owner's
       request of December 13, 2026). */
    if (activeChallenge && r._challenge && r._challenge.passed) return { icon: ICONS.next, label: "Next challenge", tip: "Move on to the next challenge in the list.", attrs: `id="tt-next-challenge" type="button" onclick="window.ttAdvance && window.ttAdvance('challenge')"`, cleared: true };
    if (activeChallenge) return fresh("Try again", "Take the same challenge again.");
    /* Passed, a lesson does the same: the next lesson, or the review that
       comes before it (engine/course.js, reviewAfter), takes the first
       place and Enter, and so does the lesson after a review. */
    const upNext = lessonStep();
    if (upNext) return upNext;
    if (state.lessonId) {
      return lessonSetsText(state._lesson) ? again("Type this lesson again from the start.") : fresh(r.lessonPassed ? "New words" : "Try again", "The same lesson again, with new words.");
    }
    if (state.drillId && r._drill && r._drill.done) return { icon: ICONS.next, label: "Next drill", tip: "Move on to the next drill in the list.", attrs: `id="tt-next-drill" type="button" onclick="window.ttAdvance && window.ttAdvance('drill')"`, cleared: true };
    if (state.drillId) return fresh("Drill again", "The same drill again, in a new order.");
    /* Training (the letters mode; release 24): the next lesson at once. */
    if (state.mode === "letters") return fresh("Next lesson", "The next training lesson, with the focus letter in every word.");
    /* Typed from a collection (Type in order; release 44): the next entry
       in it, whatever its kind, and after the last, the collection. */
    const inColl = collectionStep();
    if (inColl) return inColl.last
      ? link("Back to the collection", inColl.href, "That was the last one in this collection.")
      : link("Next in the collection", inColl.href, "Type the next one in this collection.");
    if (state.mode === "quote") {
      /* Next quote goes on through the quotes of this visit after a
         Previous quote, as the one in More does (ttQuoteStep), and past
         the newest draws a fresh one. */
      const ahead = quoteTrail.pos < quoteTrail.ids.length - 1;
      const step = (tip) => ({ icon: ICONS.next, label: "Next quote", tip, attrs: `type="button" onclick="window.ttQuoteStep && window.ttQuoteStep(1)"` });
      if (ahead) return step("Type the quote you had after this one.");
      if (state.quote === "daily" || params.get("qid")) return link("Next quote", "/practice/?mode=quote&quote=random", "Type another quote, chosen at random.");
      if (params.get("collection")) return step("Type the next quote in this collection.");
      if (state.quote === "favorites") return step("Type another of your favorite quotes.");
      if (/^(short|medium|long|very-long)$/.test(state.quote || "")) return step(state.quote === "very-long" ? "Type another very long quote, a passage from a book, a story or a speech." : `Type another ${state.quote} quote.`);
      return step("Type another quote, chosen at random.");
    }
    /* Dialogue (release 82): another passage of the length chosen; after
       one opened by its id, any passage of that length. */
    if (state.mode === "dialogue") {
      /* The next part of a long exchange, when there is one (release 266). */
      const cm = state._customMeta;
      if (cm && cm.kind === "dialogue" && cm.nextId) return link("Next part", `/practice/?mode=dialogue&dialogue=${encodeURIComponent(state.dialogue)}&did=${encodeURIComponent(cm.nextId)}`, `Type part ${cm.part + 1} of ${cm.parts} of this conversation.`);
      const tip = state.dialogue === "any" ? "Type another passage of dialogue, of any length." : `Type another ${state.dialogue} passage of dialogue.`;
      return params.get("did") ? link("Next passage", `/practice/?mode=dialogue&dialogue=${encodeURIComponent(state.dialogue)}`, tip) : fresh("Next passage", tip);
    }
    /* Dictionary (release 90): another entry of the length chosen; after
       today's word or one opened by its id, an entry of any length. */
    if (state.mode === "dictionary") {
      /* From the dictionary's A to Z page (release 233): the next entry
         in its order, in the view it showed, and after the last, the
         way back. Until the order loads, or if it cannot, another word
         at random, as below. */
      const az = params.get("from") === "dictionary" && params.get("wid") ? state._dictNext : null;
      if (az && az.last) {
        const view = dictionaryView();
        return link("Back to the dictionary", `/library/dictionary/#${encodeURIComponent(params.get("wid"))}`,
          view === "fav" ? "That was the last of your favorites in the dictionary." : view === "typed" ? "That was the last word you typed in the dictionary." : view === "todo" ? "That was the last word you have not typed in the dictionary." : "That was the last word in the dictionary.");
      }
      if (az && az.id) {
        const view = dictionaryView();
        return link("Next word", dictionaryNextUrl(az.id),
          view === "fav" ? `Type the next of your favorites in the dictionary, ${az.word}.` : view === "typed" ? `Type the next word you typed in the dictionary, ${az.word}.` : view === "todo" ? `Type the next word you have not typed in the dictionary, ${az.word}.` : `Type the next word in the dictionary, ${az.word}.`);
      }
      if (state.dictionary === "today" || params.get("wid")) {
        const next = state.dictionary === "today" ? "any" : state.dictionary;
        return link("Next word", `/practice/?mode=dictionary&dictionary=${encodeURIComponent(next)}`, next === "any" ? "Type another word from the dictionary, of any length." : `Type another ${next} entry from the dictionary.`);
      }
      return fresh("Next word", state.dictionary === "any" ? "Type another word from the dictionary, of any length." : `Type another ${state.dictionary} entry from the dictionary.`);
    }
    /* The modes on /modes/ (release 114 on): another of the same mode. */
    if (puzzle && puzzle.owns(state.mode) && puzzle.kind) {
      const k = puzzle.kind;
      const tip = `Type another ${k.noun}, chosen at random.`;
      return puzzle.pinned ? link(`Next ${k.noun}`, puzzle.freshUrl(), tip) : fresh(`Next ${k.noun}`, tip);
    }
    for (const [mode, noun, pin] of [["idiom", "idiom", "iid"], ["poem", "poem", "pid"], ["parable", "parable", "pid"]]) {
      if (state.mode !== mode) continue;
      const cm = state._customMeta;
      if (mode === "poem" && cm && cm.of && cm.part < cm.of) return link("Next part", `/practice/?mode=poem&pid=${encodeURIComponent(cm.sourceId)}&part=${cm.part + 1}&from=poem`, `Type part ${cm.part + 1} of ${cm.of}.`);
      const tip = `Type another ${noun}, chosen at random.`;
      return params.get(pin) ? link(`Next ${noun}`, `/practice/?mode=${mode}`, tip) : fresh(`Next ${noun}`, tip);
    }
    if (state.mode === "custom") {
      if (ownWay() === "passage") return again("Type this passage again from the start.");
      if (ownWay() === "dictation") return again("Hear this dictation and type it again from the start.");
      if (ownWay() === "once") return again("Type this text again from the start.");
      if (ownWay() === "hard") return fresh("Drill again", "The words you missed most in this text, again, with any you have mastered gone.");
      return params.get("cm") === "1" ? fresh("New words", "Another draw of words from this text.") : again("Type this text again from the start.");
    }
    return fresh("Next test", "Start again, with the same kind of test, length and word list.");
  }
  const row = [];
  /* The card's other buttons, each beside what it acts on (the owner,
     December 23, 2026; plans/results-sections.md, section 8): `more` stands
     with the text in Run log, and `keysMore` under the keys to work on. */
  const more = [], keysMore = [];
  let mixedKeys = "";
  /* Share, the second of the card's two main buttons (the board's card,
     plans/apple-sitewide.md, phase 3: Next test and Share, equal). The
     button is emitted bare; every data-share-* attribute on
     it is written by wireResultShare() in share/result-link.js after
     this card is in the DOM. That is one call, below, and it is
     deliberately the only thing this file knows about share links: the
     query schema, the public `src` ids, the accuracy band and the
     fragment that carries the text and the replay all live in that
     module, next to the validator that has to accept them. A failed
     run is not shareable: a link says "this is a run I did", and this
     one does not count. */
  const shareBtn = r.failed || r._saveOff ? "" : wrap(ICONS.share, "Share", { attrs: `id="tt-share" type="button" data-main data-share data-share-kind="result" data-share-surface="result"` }, "Share this run: a link, and a picture of it.");
  /* Share this test (release 45, plans/boards.md): a link
     to the test as it is set up, not to the run (pages/test-link.js).
     For a test of your own text or word list it is there and says why
     it cannot; for anything a link cannot set up (a lesson, a book, a
     ranked run, zen) it is not there. */
  /* The daily text (release 59) is the same for everyone already: its
     own address is the link, and a test's link would carry other words. */
  const testOffer = state._dailyText || state._hourText ? null : (() => { try { return testLinkOffer(pinTarget()); } catch { return null; } })();
  /* In the Share sheet, under More ways to share (share/share.js,
     setRunAlso); on a card with no Share, among Details' last buttons. */
  if (testOffer && !shareBtn) more.push(moreBtn("Share this test", { tag: "button", attrs: `id="tt-share-test" type="button"` }));
  /* Suggest to a friend (release 57), in the Share sheet too: the test as it was set up, in a build with
     accounts, signed in (data-signed-in-only), for a timed or a words
     test of one of the site's own lists (suggestTest). main.js opens
     its sheet (social/suggest.js). */
  let suggestItem = null;
  try { suggestItem = document.querySelector('meta[name="gt-api"]') ? suggestTest() : null; } catch {}
  const restartAttrs = `type="button" onclick="window.ttRestart && window.ttRestart()"`;
  /* A paged text left part way (Esc, or the time up): Continue goes back
     to the spot, which the run has just saved (handleFinish), not on to
     the next page (the owner's request of 22 November 2026: a person
     can stop anywhere, so the button says Continue, not Next page). */
  const stoppedShort = (Number(r.endCursor) || 0) < (Number(r.targetLen) || 0) && (Number(r.endCursor) || 0) > 0;
  /* A pick of the day's set (today/marks.js), whatever its kind: the
     next pick of that day, the same text again, and, after a paragraph
     of a book, a story or a speech, the whole text in More. */
  const pickStep = todayStep();
  if (pickStep) {
    row.push(wrap(ICONS.next, pickStep.label, { tag: "a", attrs: `id="tt-next-pick" href="${htmlEscape(pickStep.href)}"` }, pickStep.tip, true));
    row.push(wrap(ICONS.repeat, "Repeat", { attrs: state.bookSlug ? `id="tt-repeat" ${restartAttrs}` : `id="tt-repeat" type="button" onclick="window.ttRepeat && window.ttRepeat()"` }, "Type this pick again from the start."));
    const whole = todayWhole();
    if (whole) more.push(moreBtn(whole.label, { attrs: `id="tt-today-whole" href="${htmlEscape(whole.href)}"` }, whole.tip));
  } else if (state.bookSlug && !state._bookMissing) {
    // A book: the next page or paragraph, the same passage again, and
    // the chapter list in Details.
    const paraMode = state.bookPage == null;
    const whole = bookNoun();
    if (shortKind()) {
      /* A self-talk line or a fact: the next in its list, or the same
         one again. */
      const noun = SHORT_NOUN[shortKind()];
      row.push(wrap(ICONS.next, `Next ${noun}`, { tag: "a", attrs: `id="tt-next-page" href="${state._shortNext || SHORT_LIST[shortKind()][1]}"` }, `Move on to the next ${noun} in the list.`, true));
      row.push(wrap(ICONS.repeat, "Repeat", { attrs: `id="tt-repeat" ${restartAttrs}` }, `Type this ${noun} again from the start.`));
    } else if (isWiki() && !paraMode) {
      /* A Wikipedia article's pages are its sections, and a long one is
         typed in parts: the next is a part of this page, or the next page. */
      const parts = wikiParts() > 1;
      row.push(wrap(ICONS.next, "Continue", { tag: "a", attrs: `id="tt-next-page" href="${stoppedShort ? hereBookUrl() : nextBookUrl()}"` }, stoppedShort ? "Go on from where you stopped." : "Go on to the next part.", true));
      row.push(wrap(ICONS.repeat, "Repeat", { attrs: `id="tt-repeat" ${restartAttrs}` }, parts ? "Type this part again from the start." : "Type this page again from the start."));
    } else {
    const ownBook = isCustomBook(state.bookSlug);
    row.push(wrap(ICONS.next, "Continue", { tag: "a", attrs: `id="tt-next-page" href="${stoppedShort ? hereBookUrl() : nextBookUrl()}"` }, stoppedShort ? "Go on from where you stopped." : ownBook && paraMode ? "Go on to the next part." : paraMode ? `Go on to the next ${isSong() || isRhyme() ? "verse" : "paragraph"} in this ${isWiki() ? "page" : isEb() ? (state._book && state._book.chapters.length > 1 ? "section" : whole) : isStory() || isSpeech() || isPlay() || isSong() || isRhyme() ? whole : "chapter"}.` : ownBook && state._pace === "chapter" ? "Go on to the next part." : `Go on to the next page in this ${whole}.`, true));
    row.push(wrap(ICONS.repeat, "Repeat", { attrs: `id="tt-repeat" ${restartAttrs}` }, paraMode ? `Type this ${ownBook ? "part" : "paragraph"} again from the start.` : ownBook && state._pace === "chapter" ? "Type this chapter again from the start." : "Type this page again from the start."));
    }
    if (isStory() || isSpeech() || isPlay()) more.push(moreBtn(`Back to the ${whole}`, { attrs: `href="${bookHome(state.bookSlug)}"` }, `Return to the ${whole}'s page.`));
    else if (isWiki()) more.push(moreBtn("Back to the article", { attrs: `href="${bookHome(state.bookSlug)}"` }, "Return to the article in the reader."));
    else if (isSong()) more.push(moreBtn("Back to the song", { attrs: `href="${bookHome(state.bookSlug)}"` }, "Return to the song in the reader."));
    else if (isEb()) more.push(moreBtn("Back to the article", { attrs: `href="${bookHome(state.bookSlug)}"` }, "Return to the article in the reader."));
    else if (shortKind()) more.push(moreBtn(`Back to the ${SHORT_NOUN[shortKind()]}`, { attrs: `href="${bookHome(state.bookSlug)}"` }, `Return to the ${SHORT_NOUN[shortKind()]} in the reader.`));
    else if (isRhyme()) more.push(moreBtn(`Back to the ${rhymeNames().noun}`, { attrs: `href="${bookHome(state.bookSlug)}"` }, `Return to the ${rhymeNames().noun} in the reader.`));
    else {
      /* A text of yours has one way back: its page, where the chapters
         and the pages are listed (release 487). */
      if (isCustomBook(state.bookSlug)) more.push(moreBtn("Contents", { attrs: `id="tt-contents" href="${customChapterListUrl()}"` }, "Open this text's page, with its chapters and pages."));
      else more.push(moreBtn("Back to chapter list", { attrs: `href="${bookHome(state.bookSlug)}"` }, "Return to the book's chapter index."));
    }
  } else {
    const nx = nextAction();
    row.push(wrap(nx.icon, nx.label, { tag: nx.href ? "a" : "button", attrs: nx.href ? `${nx.id ? `id="${nx.id}" ` : ""}href="${nx.href}"` : nx.attrs }, nx.tip, true));
    if (!ranked && !nx.repeat) row.push(wrap(ICONS.repeat, "Repeat", { attrs: `id="tt-repeat" type="button" onclick="window.ttRepeat && window.ttRepeat()"` }, "Type exactly the same text again."));
    const nextLesson = state.lessonId && state._course ? nextInCourse(state.lessonId, state._course) : null;
    if (state.lessonId) {
      /* Every REVIEW_EVERY lessons, a review comes first (release 247;
         engine/course.js). */
      if (nx.cleared) { if (!lessonSetsText(state._lesson)) row.push(wrap(ICONS.repeat, "New words", { attrs: restartAttrs }, "The same lesson again, with new words.")); }
      else if (nextLesson != null && reviewAfter(state.lessonId, state._course)) row.push(wrap(ICONS.skip, "Review", { tag: "a", attrs: `id="tt-review" href="/practice/?review=${state.lessonId}"` }, "A short review of the keys so far, before the next lesson."));
      else if (nextLesson != null) row.push(wrap(ICONS.skip, "Next lesson", { tag: "a", attrs: `href="/practice/?lesson=${nextLesson}"` }, "Move on to the next lesson in the course."));
      more.push(moreBtn("All lessons", { attrs: `href="/lessons/"` }, "See every lesson available."));
    } else if (state._reviewAfter != null) {
      const after = state._course ? nextInCourse(state._reviewAfter, state._course) : null;
      if (nx.cleared) row.push(wrap(ICONS.repeat, "New words", { attrs: restartAttrs }, "Another review of the same keys, with new words."));
      else if (after != null) row.push(wrap(ICONS.skip, "Next lesson", { tag: "a", attrs: `href="/practice/?lesson=${after}"` }, "Move on to the next lesson in the course."));
      more.push(moreBtn("All lessons", { attrs: `href="/lessons/"` }, "See every lesson available."));
    } else if (state.drillId) {
      if (nx.cleared) row.push(wrap(ICONS.repeat, "Drill again", { attrs: restartAttrs }, "The same drill again, in a new order."));
      else row.push(wrap(ICONS.skip, "Next drill", { attrs: `id="tt-next-drill" type="button" onclick="window.ttAdvance && window.ttAdvance('drill')"` }, "Move on to the next drill in the list."));
      more.push(moreBtn("All drills", { attrs: `href="/drills/"` }, "See every drill available."));
    } else if (activeChallenge) {
      if (nx.cleared) row.push(wrap(ICONS.repeat, "Try again", { attrs: restartAttrs }, "Take the same challenge again."));
      else row.push(wrap(ICONS.skip, "Next challenge", { attrs: `id="tt-next-challenge" type="button" onclick="window.ttAdvance && window.ttAdvance('challenge')"` }, "Move on to the next challenge in the list."));
      more.push(moreBtn("All challenges", { attrs: `href="/challenges/"` }, "See every challenge available."));
    } else if (!ranked) {
      /* Previous quote, in Details: back through the quotes of this
         visit, as in the bar. */
      if (quoteTest() && quoteTrail.pos > 0) more.push(moreBtn("Previous quote", { tag: "button", attrs: `id="tt-prev-quote-card" type="button" onclick="window.ttQuoteStep && window.ttQuoteStep(-1)"` }, "Type the quote you had before this one."));
      /* Practice my mistakes: a short run of the words this run had a
         wrong key in. A clean run has none, and the third place goes to
         the slowest words instead. */
      if (missed.length) {
        row.push(wrap(ICONS.target, "Practice my mistakes", { attrs: `id="tt-practice-missed" type="button"` }, "A short run made of the words you hit a wrong key in."));
        /* Practice slow words is beside the slowest words, in Words. With
           that section hidden it is here. */
        if (slow.length && cardSectionHidden("words")) more.push(moreBtn("Practice slow words", { tag: "button", attrs: `id="tt-practice-slow" type="button"` }, "A short run made of the words you typed slowest."));
      } else if (state.mode === "quote" && resultQuoteId()) {
        /* A quote typed with no mistake: the thing to do is keep it. The
           slowest words keep their button in Words. */
        row.push(wrap("", "Add to favorites", { attrs: `id="tt-card-favorite" type="button"` }, "Keep this quote."));
        if (slow.length && cardSectionHidden("words")) more.push(moreBtn("Practice slow words", { tag: "button", attrs: `id="tt-practice-slow" type="button"` }));
      } else if (slow.length) {
        row.push(wrap(ICONS.timer, "Practice slow words", { attrs: `id="tt-practice-slow" type="button"` }, "A short run made of the words you typed slowest."));
      }
    }
    if ((plain || ranked) && state.mode !== "adaptive") {
      keysMore.push(moreBtn("Practice weak keys", { attrs: `href="/practice/?mode=adaptive"` }, "Practice that gives you more of the keys that slow you down."));
    }
    /* Drills from your own mistakes (release 260; engine/confusions.js):
       when a key this run typed in another's place makes a pair you
       have mixed up often enough to drill, counted with this run. */
    const mixed = mixedPairs(r);
    if (mixed.length) {
      /* It has a row of its own when no key was slow enough to work on. */
      mixedKeys = moreBtn("Practice the keys you mixed up", { attrs: `id="tt-practice-confusions" href="${htmlEscape(drillHref(mixed))}"` }, "A short drill of the pairs of keys you mixed up, in words that hold both.");
      keysMore.push(mixedKeys);
    }
  }
  /* A failed run in a lesson, a book or a text of its own still gets
     the same text again, the reason it can be failed at all. */
  if (r.failed && !row.some((b) => b.includes(`id="tt-repeat"`))) {
    row.splice(1, 0, wrap(ICONS.repeat, "Repeat", { attrs: `id="tt-repeat" type="button" onclick="window.ttRepeat && window.ttRepeat()"` }, "Type exactly the same text again."));
  }
  /* Share stands beside the first action, as large; the rest of the row
     (Repeat, Practice my mistakes and the like, and More) is a quiet
     row under the two (results-card.css). */
  if (shareBtn) row.splice(1, 0, shareBtn);
  /* Previous text, first in the quiet row under Next and Share, so the
     two main buttons stay a pair (plans/race-and-replay-polish.md, S4). */
  if (!ranked && (!state.bookSlug || pageTrailOn()) && !state.lessonId && !state.drillId && !activeChallenge && !pickStep && canTextBack()) row.splice(shareBtn ? 2 : 1, 0, wrap(ICONS.prev, "Previous text", { attrs: `id="tt-prev-text" type="button" onclick="window.ttTextStep && window.ttTextStep(-1)"` }, "Type the text you had before this one."));
  /* With Previous text on the card, Previous quote in More would say the
     same thing twice. */
  if (row.some((b) => b.includes(`id="tt-prev-text"`))) {
    for (let i = more.length - 1; i >= 0; i--) if (more[i].includes(`id="tt-prev-quote-card"`)) more.splice(i, 1);
  }
  /* Duel (D1; plans/duels-and-live-races.md): right after Repeat, on the
     card of a saved plain test in a build with accounts. Never after a
     failed or unsaved run, a ranked run, a duel, an open duel, the duel of the day, a race, a
     bracket, a relay, a lesson, a drill, a book, a text of your own,
     dictation, endurance, the daily or hourly text, or a short run made
     of your words. Its sheet (social/duel-sheet.js) is loaded when it is
     pressed. It shows signed in (data-signed-in-only): signed out, it
     led to a sheet that said only that a duel needs an account. */
  const plainRun = !r.failed && !r._notSaved
    && !rankedParam && !ranked && !duelParam && !openParam && !liveParam && !soloParam && !dailyDuelParam && !groupRaceParam && !bracketParam && !relayParam
    && plain && plainTest()
    && params.get("dictation") !== "1" && params.get("endurance") !== "1" && !params.has("daily") && params.get("hour") !== "1"
    && !state._dailyText && !state._hourText && !state._wordPractice && !state.customId && state.mode !== "custom";
  const duelBase = plainRun && !!document.querySelector('meta[name="gt-api"]');
  /* The lessons, for a slow run or one with many mistakes, in either
     build: "Start the lessons" until one has been passed. */
  const lessonsOk = plainRun && (barMode() === "words" || barMode() === "time") && needsLessons(r);
  const duelOk = duelBase && (barMode() === "words" || barMode() === "time");
  /* A quote with a board of its own (release 476, D9) has Duel too, but
     only once the quote board's own check accepts the run (paintQuoteDuel). */
  const quoteDuelOk = duelBase && barMode() === "quote" && !!resultQuoteId();
  const afterRepeat = (btn) => {
    const at = row.findIndex((b) => b.includes(`id="tt-repeat"`));
    row.splice(at >= 0 ? at + 1 : Math.min(2, row.length), 0, btn);
  };
  if (lessonsOk) {
    const begun = Object.keys((getActive() || profile || {}).lessonBests || {}).length > 0;
    const lessons = wrap(ICONS.lessons, begun ? "Go on with the lessons" : "Start the lessons", { tag: "a", attrs: `id="tt-lessons" href="/lessons/"` }, "The course, from the home row up.");
    if (firstResult(meta) && !begun && shareBtn) {
      /* A beginner's first result: the lessons are the one filled button,
         and Next test stands beside them, still on Enter. Share goes to
         the line below. */
      row[0] = row[0].replace(" btn--primary", "").replace(" data-start-key", " data-start-key data-main");
      row[row.indexOf(shareBtn)] = shareBtn.replace(" data-main", "");
      row.unshift(lessons.replace('results__btn"', 'results__btn btn--primary"'));
    } else afterRepeat(lessons);
  } else if (duelOk) {
    /* Race me (release 548; plans/races-more.md, change 12): signed in,
       after a words test that beat your best or your recent average by 5
       percent, the same button makes a link to this run at once. */
    const raceMe = raceMeOk(r, meta);
    afterRepeat(raceMe
      ? wrap(ICONS.swords, "Race me", { attrs: `id="tt-duel" type="button" data-race-me="" data-signed-in-only` }, "Make a link anyone can race, with this run to beat.")
      : wrap(ICONS.swords, "Duel", { attrs: `id="tt-duel" type="button" aria-haspopup="dialog" data-signed-in-only` }, "Challenge a friend, or anyone with a link, to the same length of test."));
  }
  /* A standing duel (release 477, D10): a personal best on a plain words test
     of 10, 25, 50 or 100 words, under every exclusion of the Duel button,
     is sent to the account service without being asked, quietly: no line
     on the card, no error shown, no second try. The service replays it and
     judges whether it is the best; a person who turned Standing duels off
     is answered `off`, which this tab then remembers. */
  if (duelOk && meta.newBest && barMode() === "words" && !standingSent.has(r)) {
    standingSent.add(r);
    sendStanding({ text: targetStr, keylog: r.keylog, wpm: exactWpm(r) });
  }
  /* The card's own layout, in Settings, over the card
     (util/results-layout.js, pages/settings-card.js). */
  const arrange = moreBtn("Arrange this card", { attrs: `id="tt-card-edit" href="/settings/#results-card"` });

  /* Details rows. Each is a title and its content; a row with nothing
     to show is left out. */
  const errs = Math.max(0, Number(r.errors) || 0);
  /* How many of them were fixed (release 256): the wrong keys against the
     characters still wrong at the end, as Stats' Accuracy counts them
     (stats/accuracy-view.js, leftIn). */
  const csNow = r.charStats ? [r.charStats.correct, r.charStats.incorrect, r.charStats.extra, r.charStats.missed] : null;
  const leftNow = errs > 0 ? leftIn(errs, csNow) : null;
  const fixedText = leftNow == null ? "" : `${(errs - leftNow).toLocaleString("en-US")} fixed`;
  const detailRow = detailRowHtml;
  const detailsOpen = resultDetailsOpen();
  const credits = sourceCreditLines();
  /* A riddle's answer, once the riddle is typed to its end (notes/rhymes.md). */
  /* Settings > After a run: a teasing remark (engine/teasing.js), and
     Results in the console, which hides the card's numbers and writes
     them to the browser's console. Both off by default. */
  const cardPrefs = ((getActive() || profile).preferences) || {};
  /* Held for release 16 (src/_data/held.js): Settings has no switch for
     it yet, so nothing turns it on. */
  const teasingOn = TEASING_RELEASED && cardPrefs.teasing === true && !(r.failed && r.failed.reason === "short");
  const glarsesOn = cardPrefs.glarses === true;
  const lettersCard = r._letters ? lettersCardHtml(r._letters) : { block: "", detail: "" };
  const riddleLine = isRhyme() && state._rhyme && state._rhyme.answer && (r.endCursor || 0) >= (r.targetLen || 0) && !nextBookPos() ? `The answer: ${state._rhyme.answer}.` : "";
  /* Details, in sections (December 7, 2026; the owner's
     decision): what the run earned, its words, its chart, its keys,
     what to compare it with, and the run itself. A section with no
     rows for this run is left out; each opens and closes on its own,
     and the choice is kept per section (resultSections). */
  const earnedOk = !r.failed && !r._notSaved;
  /* The Earned section (release 346; fx/tallies.js): each total the run
     added to, its mark, the new total and the gain, rolling up once when
     the section first shows. The words are in each total's tooltip: the
     coins' reasons, the level, the week. A total the run added nothing
     to is left out. */
  const coinReasons = [];
  if (earnedOk) {
    if (r._drop) coinReasons.push(`${r._drop.n.toLocaleString("en-US")} from a supply drop`);
    if (r._coins && r._coins.rest) coinReasons.push(`${r._coins.rest.n.toLocaleString("en-US")} ${r._coins.rest.reason}`);
    if (r._milestoneCoins > 0) coinReasons.push(`${r._milestoneCoins.toLocaleString("en-US")} for a service milestone`);
  }
  const xpMeta = meta.xp;
  /* The measured speed rose by a figure that shows (stats/xp-view.js). */
  const xpMove = earnedOk && xpMeta && !xpMeta.skipped && !xpMeta.pending && !xpMeta.provisional && speedChange ? speedChange(xpMeta, unitNow) : null;
  const xpUp = !r._firstRun && xpMove && xpMove.up && xpTallyTip;
  /* The achievements held, as Stats counts them, once for the run. */
  if (r._achTotal === undefined) { try { r._achTotal = earnedOk && earned.length && achievementsCount ? achievementsCount(getActive()) : null; } catch { r._achTotal = null; } }
  const tallies = earnedOk ? talliesHtml({
    coins: r._purse ? { before: r._purse.before, after: r._purse.after, later: r._purse.later || 0, reasons: coinReasons } : null,
    xp: xpUp ? {
      speed: sp(xpMeta.wpm), gain: xpMove.text, tip: xpTallyTip(xpMeta, unitNow),
      bar: xpMeta.level >= 1 && Number.isFinite(Number(xpMeta.wpm)) ? { from: Number.isFinite(Number(xpMeta.wpmBefore)) ? levelPercent(xpMeta.level, xpMeta.wpmBefore) : 0, to: levelPercent(xpMeta.level, xpMeta.wpm) } : null,
    } : null,
    service: r._servicePoints > 0 && Number.isFinite(r._serviceAll) && Number.isFinite(r._serviceWeek) ? { allBefore: r._serviceAll - r._servicePoints, all: r._serviceAll, week: r._serviceWeek, gain: r._servicePoints, since: r._withFirst ? "your first run" : "" } : null,
    honor: Number.isFinite(r._achTotal) && earned.length ? { since: r._withFirst ? "your first run" : "", before: Math.max(0, r._achTotal - earned.length), after: r._achTotal, ...runLines(earned.map((a) => a.id), unitNow), ribbons: (() => { try { return runRibbons(earned.map((a) => a.id), getActive()); } catch { return []; } })() } : null,
  }) : "";
  /* Keys to work on: the last row of What to train, with the runs that
     practice them under it. A keyboard with the keys
     marked, each with its own numbers in a tooltip; a layout or a text the
     board cannot draw gets the keys as a row of their own. */
  const offParts = hiddenParts(resultPrefs());
  const keysAs = choicesOf("keys"), boardOf = (keys, what) => slowKeyboardHtml(keys, drawnLayout(prefs, runLayout()), what);
  const keyBoards = { missed: boardOf(slowKeys.missed, "the keys you missed"), slow: boardOf(slowKeys.slow, "your slow keys") };
  /* Missed or Slow, where there are both; else the one there is. */
  const bothBoards = !!(keyBoards.missed && keyBoards.slow);
  if (!bothBoards) keysAs.view = keyBoards.missed ? "missed" : "slow";
  const weakBoard = weak.length ? keyBoards[keysAs.view] : "";
  const weakList = weakBoard ? "" : `<div class="results__weakkeys">${weak.map((k) => {
    const name = htmlEscape(keyLabel(k.ch));
    return `<span class="results__weakkey" data-tip="'${name}': ${keyNumbers(k)}" aria-label="${name}: ${k.ms ? `${k.ms} ms` : ""}${k.missed ? `, ${k.missed} missed` : ""}"><span class="results__weakkey-key" aria-hidden="true">${name}</span><span class="results__weakkey-ms" aria-hidden="true">${k.ms ? `${k.ms} ms` : "&nbsp;"}</span>${k.missed ? `<span class="results__weakkey-miss" aria-hidden="true">${k.missed} missed</span>` : ""}</span>`;
  }).join("")}</div>`;
  const slowestKey = slowKeys.all.filter((k) => k.ms && k.n >= 5 && !/\s/.test(k.ch)).sort((a, b) => b.ms - a.ms)[0];
  const weakTip = `${weakBoard ? "The warmer the key, the more often you missed it, or the longer it took. A dashed edge means you missed it. Press a marked key for its numbers. " : ""}The average leaves out pauses over ${KEY_PAUSE_MS / 1000} seconds.${slowestKey ? " Slowest counts only keys you pressed five times or more." : ""}`;
  const segHtml = (label, name, list, on) => `<div class="seg run-chart__views" role="group" aria-label="${label}">${list.map(([v, t]) => `<button type="button" class="seg__opt" aria-pressed="${v === on}" data-${name}="${v}">${t}</button>`).join("")}</div>`;
  const weakRow = weak.length && !offParts.has("keys") ? `<div class="results__row results__row--wide" id="results-keys-row"><div class="results__row-head"><h4 class="results__row-title results__weaklabel">Keys to work on</h4>${tipButton(weakTip, "About these keys")}</div><div class="results__row-body"><div class="run-chart__bar">${bothBoards ? segHtml("What the keyboard shows", "keys-view", [["missed", "Missed"], ["slow", "Slow"]], keysAs.view) : ""}<button type="button" class="btn run-chart__btn" data-keys-as-table aria-pressed="false">Table</button></div><div data-keys-board>${weakBoard}${weakList}</div><div data-keys-table hidden></div><p class="results__facts results__weakavg"><span>Average key <b class="results__fig">${slowKeys.meanMs} ms</b></span>${slowestKey ? ` <span>Slowest <b class="results__fig">${htmlEscape(keyLabel(slowestKey.ch))} ${slowestKey.ms} ms</b></span>` : ""}</p>${keysMore.length ? `<div class="results__more">${keysMore.join("")}</div>` : ""}</div></div>` : mixedKeys && !weak.length && !offParts.has("keys") ? `<div class="results__row" id="results-keys-row"><div class="results__row-body"><div class="results__more">${mixedKeys}</div></div></div>` : "";
  /* Coaching (release 408): up to three items from this run's saved
     record and its own keys, none for a failed or unsaved run, nor with
     the switch off; a short or lesson run has only its place in the week's
     plan, when it is one of its steps. */
  let coachItems = [];
  try {
    const rec = earnedOk && r._sessionId && !offParts.has("coaching")
      ? ((getActive() || profile || {}).sessions || []).find((x) => x && x.id === r._sessionId) : null;
    if (rec) coachItems = runCoaching(rec, getActive() || profile, { now: Date.now(), unit: unitNow, words: !ownMode, runKeys: weak.map((k) => ({ k: k.ch, ms: k.ms, n: k.n, missed: k.missed })) });
  } catch { coachItems = []; }
  /* XP in Earned (the owner, December 12, 2026): a rise is its tally
     above; any other outcome is one row, a short figure with the words
     in its tooltip, so the measured speed is said once and only here. */
  const xpFigure = earnedOk && !xpUp && xpEarnedFigure ? xpEarnedFigure(xpMeta, unitNow) : null;
  /* Drawn as the rising tally is, with the rank's insignia (the owner,
     December 14, 2026), the change on the right. */
  const xpSettled = xpFigure && !xpMeta.skipped && !xpMeta.pending && !xpMeta.provisional && Number.isFinite(Number(xpMeta.wpm));
  const xpRow = xpFigure ? xpStillHtml({
    speed: xpSettled ? xpFigure.value : "",
    gain: xpSettled ? xpFigure.gain : "",
    label: xpSettled ? null : xpFigure.value,
    tip: xpFigure.tip,
    why: xpFigure.why,
    bar: xpSettled && xpMeta.level >= 1 && Number.isFinite(Number(xpMeta.wpm)) ? { from: levelPercent(xpMeta.level, xpMeta.wpm), to: levelPercent(xpMeta.level, xpMeta.wpm) } : null,
  }) : "";
  /* A run that does not count has no chart, no words and no replay: six
     keys have no shape, and the card says what happened and what to do. */
  const counted = !r.failed;
  /* Missions, a section of its own: the tasks the run moved, or the one
     nearest its end when it moved none. */
  const missions = earnedOk && !offParts.has("missions") && r._missionMoves && (r._missionMoves.rows.length || r._missionMoves.nearest)
    ? `<div class="results__missions" id="results-missions">${missionRowsHtml({ rows: r._missionMoves.rows, nearest: r._missionMoves.nearest, arrow: ICONS.next, pays: (kind) => coinFigure(REWARDS[kind]) })}</div>` : "";
  /* The quiet lines under the figures. They stacked, and pushed the buttons
     off a phone's first screen, so two show at most, the most important
     first: the verdict of a lesson, a drill, or a challenge; a mission or
     a goal met; a break that is due; then the rest. The line that says why
     a run set no best is one of the two. Any other is in Details, in
     Run log (the owner, December 22, 2026). */
  const saved = !r.failed && !r._notSaved;
  const missionLine = (id, text, coins, href = "/you/missions/") => `<p class="results__note results__mission" id="${id}"><a class="results__row-link" href="${href}"><span>${htmlEscape(text)}</span>${coins > 0 ? ` ${coinFigure(coins)}` : ""}${icon("chevron-right")}</a></p>`;
  const quiet = quietLines([
    [1, leftInNote ? `<p class="results__note" id="tt-left-in">${leftInNote}</p>` : ""],
    [1, state.lessonId ? lessonVerdictHtml(r) : ""],
    [1, r._drill ? verdictHtml(r._drill.done, r._drill.done ? "Drill done" : "Drill not done yet", r._drill.done ? "" : (r._drill.reasons || []).join("; ")) : ""],
    [1, r._challenge ? verdictHtml(r._challenge.passed, r._challenge.passed ? "Challenge cleared" : "Challenge missed", r._challenge.passed ? r._challenge.name : inUnit((r._challenge.reasons || []).join("; "), unitNow)) : ""],
    [5, quoteBestLine ? `<p class="results__note results__bestline" id="tt-quote-best" data-new="${meta.newQuoteBest ? "true" : "false"}">${bestChipHtml(quoteBestLine)}</p>` : ""],
    [2, riddleLine ? `<p class="results__note" id="tt-riddle-answer">${htmlEscape(riddleLine)}</p>` : ""],
    [goal && goal.met ? 3 : 7, goal ? `<p class="results__note results__goal" id="tt-goal-note"${goal.met ? " data-met" : ""}>${htmlEscape(goal.text)}</p>` : ""],
    [3, r._missionLine && saved ? missionLine("tt-mission-note", r._missionLine, r._missionCoins) : ""],
    [6, r._campaignDay && saved ? missionLine("tt-campaign-day", r._campaignDay, 0) : ""],
    [4, r._firstCoins > 0 && saved ? missionLine("tt-first-coins", `The Shop has gear from ${Math.min(...Object.values(PRICES).filter(Boolean))}.`, 0, "/you/shop/") : ""],
    [4, breakRowHtml(r._breakDue)],
    [5, shiftLine ? `<p class="results__note" id="tt-wrong-shift" data-wrong="${Number(r.wrongShift) || 0}">${htmlEscape(shiftLine)}</p>` : ""],
    [5, skippedText(r.skipped) ? `<p class="results__note" id="tt-skipped" data-chars="${Number(r.skipped.chars) || 0}">${htmlEscape(skippedText(r.skipped))}</p>` : ""],
  ], noBestLine ? 1 : 2);
  const sectionRows = {
    coaching: [coachItems.length ? `<div class="results__row results__row--wide"><div class="results__row-body">${coachingHtml(coachItems)}</div></div>` : "", weakRow],
    earned: [...(offParts.has("earned") ? [] : [tallies, r._firstRun ? "" : xpRow, r._withFirst ? `<p class="results__note" id="tt-with-first">${htmlEscape(r._withFirst)}</p>` : ""])],
    missions: [missions],
    words: !counted ? [] : [
      /* The answer first (the owner, December 22, 2026): the words that went
         wrong and the slowest, by name, each with the run that practices
         them; then the counts, and every word. Filled once the run is
         measured (fillWords). */
      detailRow("Missed words", "", `id="results-missed-row" hidden`),
      detailRow("Slowest words", "", `id="results-slowest-row" hidden`),
      detailRow("Characters", `<div class="results__chars"><p class="run-detail__chars" id="results-errors-row" data-errors-row><span class="run-detail__stat"><strong>${errs.toLocaleString("en-US")}</strong> ${errs === 1 ? "mistake" : "mistakes"}</span></p><div id="results-chars"></div></div>`, `id="results-chars-row"`),
      lettersCard.detail ? detailRow("Letters", lettersCard.detail, `id="results-letters-row"`) : "",
      detailRow("Every word", `<div class="run-chart__bar">${segHtml("Every word as", "words-as", [["strip", "In order"], ["table", "Table"]], choicesOf("words").table ? "table" : "strip")}</div>
          <div data-words-strip><button type="button" class="btn btn--small results__more-btn" id="results-words-all" aria-expanded="false" aria-controls="results-words" hidden></button>
          <div id="results-words"></div></div><div data-words-table hidden></div>`, `id="results-words-row"`, { tip: "The darker the word, the faster you typed it. A wavy line is a mistake left in, and a dotted line is one you fixed.", label: "What the marks mean" }),
    ],
    chart: !counted ? [] : [
      /* The run second by second, as wide as the section (the owner,
         December 8, 2026: the chart belongs in Chart, not on the card's
         face). Drawn once the section has a width (see chartWatch). */
      `<div class="results__row results__row--wide" id="results-chart-row"><div class="results__row-body"><div class="results__chart" id="results-speed"></div></div></div>`,
      /* One quiet line of figures. The exact time (plans/race-results.md,
         section 2) is left out of a timed test, whose time is its clock. */
      `<div class="results__row results__row--wide" id="results-figures-row"><div class="results__row-body results__facts"><span>Raw <b class="results__fig">${cardSpeed(r.raw, r._rawExact)}</b></span> <span id="results-consistency">Consistency <b class="results__fig">${consistencyHtml(r.consistency, showDecimals(prefs))}</b></span> <span id="results-fastest" hidden></span>${state.mode !== "time" && Number(r.ms) > 0 ? ` <span>Exact time <b class="results__fig" id="results-exact-time">${exactTime(r.ms)}</b></span>` : ""}${tipButton("Consistency is how even your speed was from word to word. The fastest second counts every key in it, as raw speed does.", "What these figures mean")}</div></div>`,
    ],
    compared: comparedRows(r, meta, detailRow, moreBtn),
    replay: counted ? [`<div class="results__row results__row--wide" id="results-replay-row" hidden><div class="results__row-body"><div class="results__replay" id="tt-results-replay"></div></div></div>`] : [],
    /* The record of the run: what was typed, with its credit, its marks, and
       the way back to it; the rules it was typed under; when; its tags. */
    run: [
      detailRow("Text", `<p class="results__note" id="results-text">${htmlEscape(textLineFor(r))}</p>${credits.length ? `<div id="results-source-row">${credits.join("")}</div>` : ""}${resultQuoteId() ? `<div id="tt-quote-marks"></div>` : ""}${more.length ? `<div class="results__more">${more.join("")}</div>` : ""}`, `id="results-text-row"`),
      factsRow("Setup", setupFacts(r), `id="results-setup-row"`),
      factsRow("Typed", typedFacts(r), `id="results-typed-row"`),
      r.failed || r._notSaved || !r._sessionId ? "" : `<div id="tt-run-tags" class="results__row results__row--tags"></div>`,
      r.failed || r._notSaved || !r._sessionId || inChildRoom() ? "" : `<div id="tt-run-note" class="results__row"></div>`,
      quiet.rest ? detailRow("Notes", quiet.rest, `id="results-notes-row"`) : "",
      `<div class="results__row results__row--wide"><div class="results__row-body results__more">${arrange}</div></div>`,
    ],
  };
  const sectionsHtml = RESULT_SECTIONS.map(([id, title]) => {
    const rows = sectionRows[id].filter(Boolean);
    /* Against your record stays, empty and hidden, in the build with
       accounts: the lines that arrive after the card is drawn (the
       rank, the crowd) are added to it (toCompared). */
    if (!rows.length && !(id === "compared" && document.querySelector('meta[name="gt-api"]'))) return "";
    return sectionHtml({ id, title, rows, open: sectionOpen(id, r), hidden: cardSectionHidden(id) });
  }).join("");
  resultsEl.innerHTML = `
    ${introHtml(r)}
    <div class="results__head"></div>
    ${teasingOn ? `<p class="results__note results__tease" id="tt-tease" hidden></p>` : ""}
    ${glarsesOn ? `<p class="results__note results__glarses" id="tt-glarses">Results in the console is on. To see them here, turn it off in Settings, under After a run.</p>` : ""}
    ${quiet.shown}
    ${lettersCard.block}
    ${r._endurance ? endurance.cardHtml(r._endurance, r._sessionId) : ""}
    ${r._dictation ? dictation.cardHtml(r._dictation) : ""}
    ${r._puzzle ? puzzle.cardHtml(r._puzzle) : ""}
    ${partsHtml({
      actions: row,
      afterActions: `${r._quietAchievements > 0 && achievementsQuietHtml ? `<p class="results__note" id="tt-ach-quiet" data-count="${Number(r._quietAchievements)}">${achievementsQuietHtml(Number(r._quietAchievements))}</p>` : ""}`,
      detailsOpen,
      sections: sectionsHtml,
    })}
  `;
  /* The numbers the card can show, each in the person's unit and with
     their decimals, for its top row and its row of smaller numbers
     (util/results-layout.js lays the card out from these). */
  const xp = meta.xp;
  const xpKnown = !r.failed && !r._notSaved && xp && !xp.skipped && !xp.pending && !xp.provisional && Number.isFinite(Number(xp.wpm));
  resultsEl._card = {
    /* Each number shows its name; what a name means is in the guide. */
    measures: {
      speed: { value: cardSpeed(r.wpm, r._wpmExact), label: unitNow },
      cpm: { value: speedValue(exactWpm(r), "cpm"), label: "cpm" },
      accuracy: { value: `${shownAccuracy(r.accuracy, showDecimals(prefs))}%`, label: "accuracy" },
      raw: { value: cardSpeed(r.raw, r._rawExact), label: `${unitNow} raw` },
      /* A run with fewer than two finished words has no consistency: a
         dash, with its reason as the tip and for a screen reader. */
      consistency: shownConsistency(r.consistency) === null
        ? { value: "\u2013", valueHtml: consistencyHtml(null), tip: CONSISTENCY_NONE, label: "consistency" }
        : { value: `${shownConsistency(r.consistency, showDecimals(prefs))}%`, label: "consistency" },
      errors: { value: errs.toLocaleString("en-US"), label: errs === 1 ? "mistake" : "mistakes", sub: fixedText },
      time: { value: timeText, label: "time" },
      /* The card's number named "xp" in the settings is the measured speed. */
      xp: xpKnown ? { value: spv(xp.wpm), label: `${unitNow} measured speed`, tip: (() => { const ch = speedChange && speedChange(xp, unitNow); return !ch || ch.none ? "" : `${ch.up ? "Up" : "Down"} ${speedValue(Math.abs(ch.d), unitNow)} ${unitNow}`; })() } : null,
    },
    pbHtml: prBadge,
    /* What the run was, in one short line over the speed, with the
       personal best beside it (util/results-layout.js, headHtml); the
       quiet lines under the numbers are added to metaHtml as they come. */
    leadHtml: `<p class="results__meta" id="tt-setup-line">${htmlEscape(cardLine)}</p>${r._puzzle ? "" : tipButton(FIGURES_TIP, "What the figures mean")}`,
    metaHtml: "",
    /* Why the run set no best, under the figures: it explains the result
       and does not hold it up. */
    /* A run that does not count shows its figures small and gray, under
       the sentence that says so. */
    uncounted: !!r.failed || !!r.uncounted,
    whyHtml: whyHtml(meta, noBestLine),
    /* As its first look had it, if it had one. */
    late: resultsEl._quick === r ? resultsEl._quickLate : lateDue(r),
    lateHtml: "",
  };
  /* Mental math (pages/puzzle-run.js) is measured in problems, not
     speed: its large figure is the problems right a minute, beside it
     the share of answers right, and the typing speed and key accuracy
     are one small line under them. Every other run keeps its own. */
  /* Number pad: keystrokes per hour beside the speed, which stays the
     large figure (pages/puzzle-run.js, finishPad). */
  const padRun = r._puzzle && r._puzzle.pad;
  if (padRun) {
    resultsEl._card.measures.kph = { value: Math.round(padRun.kph).toLocaleString("en-US"), label: "KPH" };
    resultsEl._card.beside = ["kph"];
  }
  const mathRun = r._puzzle && r._puzzle.math;
  if (mathRun) {
    const share = mathRun.answered ? Math.round((mathRun.right / mathRun.answered) * 100) : 0;
    resultsEl._card.measures.speed = { value: cardNumber(mathRun.ppm), label: "problems a minute" };
    resultsEl._card.measures.accuracy = { value: `${share}%`, label: "answers right" };
    /* One typing speed, on the line under the figures: raw would be a second. */
    resultsEl._card.measures.raw = null;
    resultsEl._card.metaHtml = `<p class="results__meta" id="tt-math-typing">Typed at <b class="results__fig">${htmlEscape(cardSpeed(r.wpm, r._wpmExact))} ${htmlEscape(unitNow)}</b>, <b class="results__fig">${htmlEscape(shownAccuracy(r.accuracy, showDecimals(prefs)))}%</b> of keys right.</p>`;
  }
  /* Who typed it, and what the run added to the purse (the card's first
     line, and the line under its numbers); both are nodes that
     util/results-layout.js keeps across a new layout. */
  if (r._who === undefined) r._who = whoNow ? whoNow.cloneNode(true) : null;
  if (r._who) resultsEl._card.who = r._who;
  if (!r.failed && !r._notSaved) {
    if (r._coinNode === undefined) r._coinNode = earnedNode(r);
    if (r._coinNode) resultsEl._card.coins = r._coinNode;
  }
  /* A run that earned nothing keeps the room its first look had for what it
     might, so the buttons stay where they were (quickCard). */
  if (!resultsEl._card.coins && resultsEl._quick === r) resultsEl._card.coins = resultsEl._quickRoom;
  layoutCard();
  /* The Earned section's tallies roll once, when it first shows. */
  rollWhenShown(resultsEl.querySelector("#tt-results-details"), resultsEl.querySelector("#results-sec-earned"));
  if (meta.newBest) paintBestEffect(r);
  const place = rankedPlace(r);
  if (ranked) ranked.decorateResults(resultsEl, r, { stopped: !!(engine && engine._stopped), place });
  else if (qualify) qualify.decorate(resultsEl, r, { stopped: !!(engine && engine._stopped), setup: qualifySetup(), place });
  paintPercentile(r);
  paintNotAlone(r);
  paintServiceLine(r);
  cardOfRun.set(r, resultsEl._card);
  paintSiteBook(r);
  paintQuoteBoard(r);
  const practice = (id, list) => {
    const b = document.getElementById(id);
    if (b && list.length) b.addEventListener("click", () => startWordPractice(list));
  };
  practice("tt-practice-missed", missed);
  practice("tt-practice-slow", slow);
  /* Duel: the same length of test, when a duel can be that long. */
  const duelBtn = document.getElementById("tt-duel");
  if (duelBtn) duelBtn.addEventListener("click", () => {
    const words = barMode() === "words" ? Number(state.words) : 25;
    /* D5: a plain words test the service can rebuild is the duel itself,
       with no second run; any other falls back to a fresh text. The
       sheet checks the run again by its own replay. */
    import("../social/duel-sheet.js").then((m) => {
      const run = barMode() === "words" ? m.duelRunOf({ text: targetStr, keylog: r.keylog, wpm: exactWpm(r) }) : null;
      /* Race me (release 548): no sheet, the link at once. */
      if (duelBtn.hasAttribute("data-race-me") && run) { duelBtn.disabled = true; m.raceMe({ words, run, card: resultsEl }).finally(() => { duelBtn.disabled = false; }); return; }
      m.openDuelSheet(run ? { words, run, card: resultsEl } : { words });
    }).catch((err) => console.warn("[duel]", err));
  });
  if (quoteDuelOk) paintQuoteDuel(r);
  /* Tags and the quote's marks. Mounted after the card is in the DOM;
     each draws from the profile and writes back through personal.js. */
  /* The note's field, once Run log opens (run-note-ui.js). */
  const noteRow = document.getElementById("tt-run-note");
  if (noteRow && whenWide) whenWide(noteRow, () => import("../run-note-ui.js").then((m) => { if (noteRow.isConnected) m.mountRunNote(noteRow, r._sessionId); }).catch((e) => console.warn("[results] note", e)));
  mountRunTags(document.getElementById("tt-run-tags"), r._sessionId, { usualWith: (tag) => usualWithTag(r, meta, tag) });
  mountQuoteMarks(document.getElementById("tt-quote-marks"), resultQuoteId());
  mountCardFavorite(document.getElementById("tt-card-favorite"), resultQuoteId(), document.getElementById("tt-quote-marks"));
  /* The results-card Share button gets its three URLs from one call.
     Fire and forget: the short link is written synchronously inside,
     the fragment-bearing one a promise later. A failed run has no
     button, and wireResultShare(null) only clears the previous run's
     local card. */
  const shareTest = document.getElementById("tt-share-test");
  if (shareTest) shareTest.addEventListener("click", () => { shareThisTest(pinTarget(), shareTest); });
  wireResultShare(document.getElementById("tt-share"), { result: r, state, profile, prefs: runPrefs, setup: testLine });
  /* The sheet of the run's Share also shares the test, and suggests it to
     a friend: `refuse` is a test of your own text, which says why not. */
  shareAlso = [
    ...shareAlso,
    testOffer ? { id: "tt-share-test", icon: ICONS.link, label: "Share this test", closes: testOffer === "refuse", pick: () => shareThisTest(pinTarget(), document.getElementById("tt-share")) } : null,
    suggestItem ? { id: "tt-suggest", icon: ICONS.suggest, label: "Suggest to a friend", closes: true, attrs: { "aria-haspopup": "dialog", "data-signed-in-only": "", "data-suggest": "", "data-suggest-item": JSON.stringify(suggestItem) } } : null,
  ].filter(Boolean);
  if (setRunAlso) setRunAlso(shareAlso);
  if (glarsesOn) {
    resultsEl.dataset.glarses = "true";
    try {
      console.log("[GuerillaType] Results", {
        speed: sp(exactWpm(r)), raw: sp(exactRaw(r)),
        accuracy: `${shownAccuracy(r.accuracy, false)}%`, consistency: shownConsistency(r.consistency) === null ? CONSISTENCY_NONE : `${shownConsistency(r.consistency)}%`,
        time: timeText, test: testLine, failed: r.failed ? r.failed.reason : null,
      });
    } catch {}
  } else delete resultsEl.dataset.glarses;
  if (teasingOn) {
    import("../engine/teasing.js").then((T) => {
      const el = document.getElementById("tt-tease");
      if (!el) return;
      el.textContent = T.teasingLine({ wpm: r.wpm, accuracy: r.accuracy, failed: !!r.failed, newBest: !!meta.newBest });
      el.hidden = false;
    }).catch(() => {});
  }
  resultsEl.dataset.guard = "";
  cardArmed = false;
  keptEnter = false;
  const strokes = Array.isArray(r.keylog) ? r.keylog.length : 0;
  enterGap = Math.max(ENTER_GAP_MS.least, Math.min(ENTER_GAP_MS.most, strokes ? 1.8 * r.ms / strokes : 0));
  resultsEl.hidden = false;
  /* The room for the rank is kept only where its line will fit; a longer
     one goes under Against your record, and leaves no empty line behind. */
  const roomFor = resultsEl._card.late && !(r._meta && r._meta.newBest) ? likelyRank(r) : "";
  if (roomFor && resultsEl._quick !== r && !lateFits(rankLineHtml(roomFor))) { resultsEl._card.late = false; layoutCard(); }
  resultsShownAt = performance.now();
  if (restartKept()) setTimeout(() => window.ttRestart(), 0);
  /* The coin line plays, and a supply drop falls and opens, once, as
     the card first shows. */
  playCoinLine(resultsEl.querySelector("#tt-coins"), !!r._coinsShown);
  if (r._coinNode) r._coinsShown = true;
  /* In turn (plans/motion-2.md, M4): the card, its numbers, then the drop;
     after the fireworks when the run is a best. */
  openDrop(resultsEl.querySelector("#tt-drop"), !!r._dropShown, { delay: runBest(r) ? 2500 : COUNT_MS });
  if (r._drop) r._dropShown = true;
  setTimeout(armCardWhenQuiet, GUARD_MIN_MS);
  /* Hand the keyboard to the card. Until this line focus stayed on the
     hidden typing input, which is why none of these buttons could be
     reached without a mouse: the input's own keydown handler swallowed
     Tab for the restart chord (now released once the run is done, in
     engine/input-capture.js). The heading takes focus (a11y phase 2)
     rather than the first button, so an accidental Enter is the card's
     own shortcut for its first action and nothing else, and so a
     screen reader starts at "Here's how you did" and the numbers under
     it; Tab from it walks the card's buttons in order. preventScroll
     because the scroll below owns the scrolling; without it the
     browser jumps first and then animates. */
  const resultsHeading = resultsEl.querySelector(".results__heading");
  if (resultsHeading) resultsHeading.setAttribute("tabindex", "-1");
  try { (resultsHeading || resultsEl).focus({ preventScroll: true }); } catch {}
  /* The chart on the first screen, the characters and the word strip
     in Details, all from the keystroke log. A failed run gets them too:
     the card is the one place its numbers are ever seen. */
  let detail = null;
  const runInput = { keylog: r.keylog, target: r.target, ms: r.ms, prefs: runPrefs, locale: runLocale(), unit: unitNow, fromZero: graphsFromZero(prefs), mode: state.mode, plainLetters: engine ? engine.plainLetters : undefined };
  runInput.replay = replayTie();
  if (!r.failed && !r._notSaved) {
    const speeds = recentRunsOfTest(r, meta).map((s) => runWpm(s));
    if (speeds.length >= USUAL_MIN) runInput.usual = middleOf(speeds);
    runInput.others = () => otherRuns(r, meta, runInput.locale);
  }
  const chartNow = () => chartInput((getActive() || profile).preferences);
  /* A choice made on the chart is kept; the chart has drawn it already, so
     the card is told not to draw it again (layoutCard). */
  const onChoice = (next) => { keepRunChoices(next); if (resultsEl._card) resultsEl._card.chart = JSON.stringify(chartNow()); };
  try {
    detail = mountRunDetail(null, {
      ...runInput, ...chartNow(), onChoice,
      slots: {
        chart: document.getElementById("results-speed"),
        chars: document.getElementById("results-chars"),
        words: document.getElementById("results-words"),
      },
    });
  } catch (e) { console.warn("[results] run detail failed", e); }
  drawRecord(r, meta);
  /* The chart again, alone, when Settings asks for other smoothing or other
     lines while the card shows (layoutCard). It follows its box's width and
     height by itself (viz/chart.js). */
  resultsEl._card.chart = JSON.stringify(chartNow());
  resultsEl._card.run = runInput;
  resultsEl._card.redrawChart = (opts) => {
    const slot = document.getElementById("results-speed");
    if (!detail || !slot || !slot.querySelector("[data-run-chart]")) return;
    try { mountRunDetail(null, { ...runInput, ...opts, onChoice, slots: { chart: slot } }); } catch (e) { console.warn("[results] chart", e); }
  };
  /* Missed words: how many of the run's words had a wrong key, as 4/15,
     and each such word once, in the order typed (engine/metrics.js,
     analyseRun); the figure's tooltip names them all. Then the slowest. */
  const words = detail && Array.isArray(detail.words) ? detail.words.filter((w) => w && w.word) : [];
  const fillRow = (id, html) => { const row = document.getElementById(id); if (row && html) { row.querySelector(".results__row-body").innerHTML = html; row.hidden = false; } };
  if (words.length) {
    const wrong = words.filter((w) => w.errors > 0), list = [...new Set(wrong.map((w) => w.word))];
    fillRow("results-missed-row", wordsRowHtml({ lead: missedCountHtml(list, wrong.length, words.length), names: list.length ? namesHtml(list) : "", button: missed.length ? { id: "missed", label: "Practice my mistakes" } : null }));
    resultsEl._card.missed = list;
    const slowest = words.length >= 4 ? slowestHtml(words, (v) => speedValue(v, unitNow, 0)) : "";
    fillRow("results-slowest-row", slowest && wordsRowHtml({ names: slowest, button: slow.length ? { id: "slow", label: "Practice slow words" } : null }));
    for (const b of resultsEl.querySelectorAll("[data-practice-words]")) b.addEventListener("click", () => startWordPractice(b.dataset.practiceWords === "slow" ? slow : missed));
    /* Many words fold behind a button that says how many. */
    const all = document.getElementById("results-words-all"), tiles = document.getElementById("results-words");
    if (all && tiles && words.length > 50) {
      all.textContent = `All ${words.length.toLocaleString("en-US")} words`;
      all.hidden = false;
      tiles.hidden = true;
      all.addEventListener("click", () => { tiles.hidden = !tiles.hidden; all.setAttribute("aria-expanded", String(!tiles.hidden)); });
    }
  }
  /* The two tables and their controls: their code comes when a section that has
     one opens (stats/run-tables.js). */
  const tableIn = (id, start) => { const row = document.getElementById(id); if (row && whenWide) whenWide(row, () => import("../stats/run-tables.js").then((m) => { if (row.isConnected) start(m, row); }).catch((e) => console.warn("[results] tables", e))); };
  /* The row can hold the keys mixed up alone, with no keyboard to draw. */
  if (document.querySelector("#results-keys-row [data-keys-as-table]")) tableIn("results-keys-row", (m, row) => m.mountKeys(row, { boards: keyBoards, keys: slowKeys.all.map((k) => ({ ...k, name: keyLabel(k.ch) })), choices: keysAs, keep: (c) => keepChoices("keys", c) }));
  if (words.length) tableIn("results-words-row", (m, row) => m.mountWords(row, { words, unit: unitNow, choices: choicesOf("words"), keep: (c) => keepChoices("words", c) }));
  const peak = detail && detail.series ? Math.max(0, ...detail.series.burst) : 0;
  const fastest = document.getElementById("results-fastest");
  if (fastest && peak > 0) { fastest.innerHTML = `Fastest second <b class="results__fig">${htmlEscape(spv(peak))}</b>`; fastest.hidden = false; }
  /* The run card (release 94; share/share.js setRunCard): the numbers
     the Share button's link holds, the speed second by second and the
     speed in the person's unit. The words go only for a text of your
     own or a public text, never a list of random words. */
  try {
    const sb = document.getElementById("tt-share");
    const link = sb && sb.getAttribute("data-share-short-url");
    if (setRunCard && link) {
      const stats = new URL(link, location.origin).search.slice(1);
      const words = /(?:^|&)src=/.test(stats) || sb.getAttribute("data-share-private") === "1";
      setRunCard({
        stats, unit: unitNow, speed: spv(exactWpm(r)), raw: spv(exactRaw(r)),
        series: detail && detail.series && Array.isArray(detail.series.wpm) ? detail.series.wpm.map((v) => toUnit(v, unitNow)) : [],
        rawSeries: detail && detail.series && Array.isArray(detail.series.raw) ? detail.series.raw.map((v) => toUnit(v, unitNow)) : [],
        text: words ? targetStr : "",
      });
    }
  } catch (e) { console.warn("[results] run card", e); }
  const speedSlot = document.getElementById("results-speed");
  /* A run under five seconds has no shape to draw: the chart goes. */
  if (detail && detail.series && detail.series.seconds < 5 && speedSlot) speedSlot.textContent = "";
  if (speedSlot && !speedSlot.children.length) speedSlot.hidden = true;
  syncChartRow();
  /* Laid out again now the chart and the missed words are drawn: an
     empty chart takes no room, so the personal best can sit by the
     speed. */
  layoutCard();
  /* The card's numbers count up as it opens (the owner, 22 November
     2026: "apply the anime.js count up across all games, results cards"):
     the large speed, the numbers beside it and the row of measures. Not
     with reduced motion; a screen reader hears the final values. After
     the last layout, which draws the numbers afresh: started before it,
     they counted on nodes that had left the page. */
  cardCount = countUp(countedOnCard());
  const charsRow = document.getElementById("results-chars-row");
  if (charsRow) charsRow.hidden = !detail && !errs;
  const wordsRow = document.getElementById("results-words-row");
  if (wordsRow) wordsRow.hidden = !wordsRow.querySelector(".run-words");
  /* The replay of the run just typed, through the same player /r/
     uses, from the keystroke log in hand. Built when Details first
     opens, not before: most cards are never opened, and the player
     runs a whole engine. */
  const replayRow = document.getElementById("results-replay-row");
  const canReplay = Array.isArray(r.keylog) && r.keylog.length > 0 && !!targetStr && !!replayRow;
  if (replayRow) replayRow.hidden = !canReplay;
  syncSections();
  const details = document.getElementById("tt-results-details");
  const replaySec = document.getElementById("results-sec-replay");
  let replayAsked = false;
  const mountReplayHere = async () => {
    if (!canReplay || replayAsked || !details || !details.open || !details.isConnected || (replaySec && !replaySec.open)) return;
    replayAsked = true;
    try {
      const { mountReplay } = await import("../share/replay.js");
      if (!details.isConnected) return;
      dropResultsReplay();
      resultsReplay = mountReplay({
        root: document.getElementById("tt-results-replay"),
        entries: r.keylog,
        text: targetStr,
        prefs: prefsFromMask(prefsMask(runPrefs)),
        model: { mode: r.mode, dur: (r.mode === "time" || r.mode === "tape") ? r.duration : Math.round(secs), lang: r.lang },
        own: true,
        onMove: (ms) => { if (runInput.replay.follow) runInput.replay.follow(ms); },
      });
    } catch (e) { console.warn("[results] replay", e); resultsReplay = null; replayRow.hidden = true; syncSections(); }
  };
  if (details) {
    details.addEventListener("toggle", () => {
      if (!details.isConnected) return;
      rememberResultDetails(details.open);
      mountReplayHere();
    });
    /* Each section keeps its own choice; the chart and the replay are
       drawn once the section that holds them is open. */
    resultsEl.querySelectorAll(".results__section").forEach((sec) => {
      sec.addEventListener("toggle", () => {
        if (!sec.isConnected) return;
        rememberSection(sec.dataset.section, sec.open);
        if (sec.open) mountReplayHere();
      });
    });
    mountReplayHere();
  }
  // Scroll the results card to the top of the viewport, accounting for
  // the sticky site header + practice toolbar so the card's heading isn't
  // hidden underneath them. No smooth scroll for someone who has asked
  // for less motion.
  /* Placed once in the next frame, and again when the card has settled
     (its chart drawn, the text's area gone above it), unless the
     visitor has scrolled since: placed once, a quote's Repeat ended
     with its first line under the header (check-results-card, K;
     release 186). */
  let moved = false;
  const mark = () => { moved = true; };
  window.addEventListener("wheel", mark, { once: true, passive: true });
  window.addEventListener("touchmove", mark, { once: true, passive: true });
  const placeCard = (again) => {
    if (again && (moved || resultsEl.hidden || !resultsEl.isConnected)) return;
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 58;
    /* Where the card comes to rest, and not where its arrival has it in this
       frame: measured on its way up, it was placed 16 px too low, and the
       second placing below moved the buttons under a thumb
       (plans/motion-2.md, M4). */
    const tf = getComputedStyle(resultsEl).transform;
    const rise = tf && tf !== "none" ? new DOMMatrix(tf).m42 : 0;
    /* The card takes the text's place, under the test bar. The bar stays
       in view with it when the card's first screen still fits below it;
       otherwise the card comes first. */
    let top = resultsEl.getBoundingClientRect().top - rise + window.scrollY - headerH - 12;
    const bar = document.getElementById("tt-bar");
    const actions = resultsEl.querySelector(".results__actions:not([data-off])") || resultsEl.querySelector(".results__head");
    if (bar && bar.offsetParent && !bar.closest(".site-header") && actions) {
      const barTop = bar.getBoundingClientRect().top + window.scrollY - headerH - 12;
      const need = actions.getBoundingClientRect().bottom - rise + window.scrollY - barTop;
      if (need <= window.innerHeight - headerH - 24) top = barTop;
    }
    const still = reducedMotion();
    window.scrollTo({ top: Math.max(0, top), behavior: still || again ? "auto" : "smooth" });
  };
  /* Move to the results (plans/race-and-replay-polish.md, S1): on, as
     above; off, the page stays where it is, and a line at the foot of
     the window leads to the card while it is out of view. */
  if (resultPrefs().resultsJump === false) {
    window.removeEventListener("wheel", mark);
    window.removeEventListener("touchmove", mark);
    import("../util/results-pointer.js").then((m) => {
      if (!resultsEl.hidden && resultsEl.isConnected) m.pointToResults(resultsEl, () => placeCard(false));
    }).catch(() => {});
  } else {
    requestAnimationFrame(() => placeCard(false));
    setTimeout(() => {
      placeCard(true);
      window.removeEventListener("wheel", mark);
      window.removeEventListener("touchmove", mark);
    }, 700);
  }
  /* What an account adds, once a week after a good run, signed out (release 106). */
  offerAccount(resultsEl, r, { runs: Number(((getActive() || profile || {}).lifetime || {}).sessions) || 0 });
  /* Fireworks on any new personal best: the test's, an endurance length's
     or a mode's (fx/best-fireworks.js). */
  if (runBest(r) && !r._showGiven && resultsEl.dataset.glarses !== "true") {
    r._showGiven = true;
    celebrateBest({ prefs: ((getActive() || profile).preferences) || null, deed: deedOf(r), host: resultsEl }).catch(() => {});
  }
}

/* Lay the card out as the profile asks (util/results-layout.js): when
   it is drawn, and again whenever the layout changes while it is on
   screen, from the editor in Settings opened over it ("gt:results-card"
   as each change is made) or from the command line in Search. The
   chart is drawn again only for other smoothing or another height. */
/* "Faster than 74% of the people on the 60-second board", one line
   under the figures, for a run typed with a ranked test's setup
   (lb/percentile.js; plans/boards.md, L8 and L9). Only with accounts;
   the run's speed stays in this browser. A card drawn again before the
   answer comes keeps its own line out. */
function percentileRun(r) {
  return { mode: state.mode, duration: state.duration, words: state.words, quote: state.quote, list: state.language, extras: r.extras, rule: r.rule, mods: r.mods, context: r.context, prefsMask: prefsMask(runPrefs) };
}
function paintPercentile(r) {
  if (!document.querySelector('meta[name="gt-api"]') || !r || r.failed || r._notSaved || (engine && engine._stopped)) return;
  if (resultsEl.dataset.glarses === "true") return;
  const card = resultsEl._card;
  /* A ranked run says its place, which answers the same question. */
  if (!card || (ranked && ranked.board) || card.rankedVerdict) return;
  const run = percentileRun(r);
  import("../lb/percentile.js")
    .then((m) => m.percentileLine({ run, wpm: r.wpm, userId: myId() }))
    .then((line) => {
      if (!line || resultsEl._card !== card || card.rankedVerdict || resultsEl.hidden) return;
      /* The share in bold, beside a rising line (owner, December 12,
         2026: "fancier/prettier yet still subtle"); the words are
         unchanged. */
      addLate(card, rankLineHtml(line), "percentile");
    })
    .catch(() => {});
}

/* Lines that arrive after the card is drawn (the rank, the crowd, the
   site's book) never move it (the owner, December 7, 2026). The card
   keeps one line of room for them from its first paint, when one is
   due (`late`, util/results-layout.js); the first to arrive fills it,
   if it fits on one line, measured out of sight first. Any other goes
   under Against your record, in Details, which is below the
   first screen or closed. */
/* Whether a line may come, asked before lb/percentile.js is here to say: a
   best, or a plain run in a mode that has boards. Where it guesses wrong the
   card keeps one empty line. */
function lateGuess(r, meta) {
  if (!document.querySelector('meta[name="gt-api"]') || r.failed || (engine && engine._stopped) || resultsEl.dataset.glarses === "true" || (ranked && ranked.board)) return false;
  return !!meta.newBest || (["time", "words", "quote"].includes(state.mode) && !r.mods && (!r.rule || r.rule === "standard") && (!r.context || r.context === "repeat"));
}
function lateDue(r) {
  if (!document.querySelector('meta[name="gt-api"]') || !r || r.failed || r._notSaved || (engine && engine._stopped)) return false;
  if (resultsEl.dataset.glarses === "true") return false;
  return !!(r._meta && r._meta.newBest) || (!(ranked && ranked.board) && !!likelyRank(r));
}
const myId = () => { const s = readSession(); return (s && s.user && s.user.id) || null; };
const likelyRank = (r) => percentileLikely({ run: percentileRun(r), wpm: r.wpm, userId: myId() });
const rankLineHtml = (line) => `<p class="results__meta results__rank" id="tt-percentile"><span class="results__rank-mark" aria-hidden="true">${icon("trending-up")}</span><span>${htmlEscape(line).replace(/(\d+%|everyone)/, '<strong class="results__rank-fig">$1</strong>')}</span></p>`;

/* Where a ranked run's card puts its own (pages/ranked-run.js,
   decorateResults): its place in the verdict's room under the speed, and
   what it did to the rating under the figures, both live nodes the layout
   keeps; its source in Details; and a choice in the Share sheet. */
let shareAlso = [];
function rankedPlace(r) {
  const card = resultsEl._card;
  shareAlso = [];
  return {
    put({ verdict, note, lead }) {
      card.rankedVerdict = verdict;
      card.rankedNote = note;
      card.leadHtml = card.leadHtml.replace(/(id="tt-setup-line">)[^<]*/, (_, a) => a + htmlEscape(r.suspect ? `${lead} · flagged` : lead));
      /* One verdict: the place, not how far the run was from your usual. */
      const m = r._meta || {};
      if (!m.newBest) { card.pbHtml = ""; card.late = false; card.lateHtml = ""; }
      layoutCard();
    },
    source(html) {
      const also = resultsEl.querySelector("#results-sec-run .results__more");
      if (also) also.closest(".results__row").insertAdjacentHTML("beforebegin", detailRowHtml("Source", html, `id="results-source-row"`));
    },
    also(item) {
      if (resultsEl._card !== card) return;
      shareAlso = [item, ...shareAlso];
      if (setRunAlso) setRunAlso(shareAlso);
    },
  };
}
function lateFits(html) {
  const slot = resultsEl.querySelector("[data-late]");
  if (!slot) return false;
  const probe = document.createElement("div");
  probe.className = "results__late-probe";
  probe.innerHTML = html;
  slot.append(probe);
  const line = parseFloat(getComputedStyle(probe).lineHeight) || 20;
  const fits = probe.offsetHeight <= line * 1.5;
  probe.remove();
  return fits;
}
function addLate(card, html, id) {
  if (resultsEl._card !== card) return;
  /* Each line is added once, however often it is asked for. */
  card.lateSeen = card.lateSeen || new Set();
  if (card.lateSeen.has(id)) return;
  card.lateSeen.add(id);
  if (card.late && lateFits(html)) {
    /* The rank is the line the room is for: when it comes second, the
       line that took the room goes under Against your record instead. */
    const old = card.lateHtml, oldId = card.lateId;
    if (!old || id === "percentile") {
      card.lateHtml = html;
      card.lateId = id;
      /* Into its room alone: the rest of the card is not drawn again for
         it (plans/motion-2.md, M4). */
      resultsEl.querySelector("[data-late]").innerHTML = html;
      if (old) toCompared(old, oldId);
      return;
    }
  }
  toCompared(html, id);
}
function toCompared(html, id) {
  const body = resultsEl.querySelector("#results-sec-compared > .results__section-body");
  if (!body || body.querySelector(`[data-late-row="${id}"]`)) return;
  const row = document.createElement("div");
  row.className = "results__row";
  row.dataset.lateRow = id;
  row.innerHTML = `<div class="results__row-body">${html}</div>`;
  /* Before the way to all your runs, which stays last. */
  body.insertBefore(row, body.querySelector(":scope > [data-row-last]"));
  syncSections();
}

/* "41 others set a personal best today", one line under the figures
   after a new personal best, and only then (release 52; plans/boards.md;
   engine/site-totals.js, othersLine). Only with accounts, and only once
   the service answers with ten others or more; this run's own flag is
   taken out when it was sent. Nothing else is asked, and without an
   answer the card stays as it is. */
/* Service (release 311; engine/service.js): one quiet line under the
   figures when the run lands a milestone, "Service milestone: +20
   coins". Nothing on any other run. The run's own points and the
   week's total ("+120 service points, 1,840 this week", or why it
   earned none; release 323, util/service-line.js) are the Service row
   of Details, drawn with the card: the first screen holds
   no more lines (plans/quiet.md, S8; check-results-card, A, B, J, K). */
function paintServiceLine(r) {
  if (!r || r.failed || r._notSaved) return;
  const card = resultsEl._card;
  if (!card) return;
  /* The points join the earned line (fx/coin-line.js) when they arrive
     after the card is drawn; a milestone's coins are in it too. */
  if (r._coinNode) {
    const box = r._coinNode.querySelector(".results__earned-box");
    if (box) updateEarned(box, earnedParts(r));
    return;
  }
  const node = earnedNode(r);
  if (!node) return;
  r._coinNode = node;
  card.coins = node;
  layoutCard();
}

/* The sections of Details: each is left out of the page when
   it has no rows, hidden when Settings says so, and gone from sight when
   every row in it is hidden (a replay a run has none of). The link in the
   earned line follows. */
function syncSections() {
  const secs = [...resultsEl.querySelectorAll(".results__section")];
  for (const sec of secs) {
    const rows = [...sec.querySelectorAll(":scope > .results__section-body > :is(.results__row, .results__missions)")];
    const empty = !rows.some((row) => !row.hidden && !row.hasAttribute("data-row-last") && !(row.id === "tt-run-tags" && !row.children.length));
    sec.hidden = empty || cardSectionHidden(sec.dataset.section);
  }
  const earnedSec = resultsEl.querySelector("#results-sec-earned");
  const details = resultsEl.querySelector("#tt-results-details");
  const off = !earnedSec || earnedSec.hidden || !details || details.hasAttribute("data-off");
  resultsEl.querySelectorAll(".results__earned-link").forEach((a) => { a.disabled = off; });
}
resultsEl.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest(".results__earned-link");
  if (!a) return;
  e.preventDefault();
  const details = resultsEl.querySelector("#tt-results-details");
  const sec = resultsEl.querySelector("#results-sec-earned");
  if (!details || !sec || sec.hidden) return;
  details.open = true;
  sec.open = true;
  const h = sec.querySelector(".results__section-title");
  if (h) { try { h.focus({ preventScroll: true }); } catch {} try { h.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); } catch {} }
});

function paintNotAlone(r) {
  if (!document.querySelector('meta[name="gt-api"]') || !r || r.failed || r._notSaved || !(r._meta && r._meta.newBest)) return;
  if (resultsEl.dataset.glarses === "true") return;
  const card = resultsEl._card;
  if (!card) return;
  pbToday()
    .then((total) => {
      const line = othersLine(total, !!r._pbCounted);
      if (!line || resultsEl._card !== card || resultsEl.hidden) return;
      addLate(card, `<p class="results__meta" id="tt-not-alone">${htmlEscape(line)}</p>`, "not-alone");
    })
    .catch(() => {});
}

/* The site's book (release 64; plans/boards.md, "Release 64"): after a
   run of this season's book, one line under the figures saying what the
   service counted ("Your run added 1,204 characters to the site's book.
   It is 41% typed."), with a link to the book's page; or, for a chapter
   that is not the open one, which chapter counts now (engine/site-book.js,
   cardLine). Painted when both the card and the service's answer are
   here, whichever comes last, and once. Without an answer, nothing.
   cardOfRun (at the top) pairs a run with its card. */
function paintSiteBook(r) {
  const card = cardOfRun.get(r);
  /* Not resultsEl.hidden: the card is made while the results are still
     hidden, and a quick answer is painted then. A card no longer shown
     is no longer resultsEl._card. */
  if (!card || resultsEl._card !== card || !r._siteBook || r._siteBookShown) return;
  const line = cardLine(r._siteBook);
  if (!line) return;
  r._siteBookShown = true;
  const html = htmlEscape(line).replace("the site’s book", `<a href="${SITE_BOOK_PATH}">the site’s book</a>`);
  addLate(card, `<p class="results__meta" id="tt-site-book">${html}</p>`, "site-book");
}

/* A quote's own board (release 37; plans/boards.md, Q1 to Q3): See the
   board in the card's More, and a run the server would take posts
   itself, signed in, with a line under the card's buttons saying where
   it went (lb/quote-board.js). Only once the account service has
   answered for the quote's board, so a build without accounts, or an
   older service, shows nothing new. */
function paintQuoteBoard(r) {
  const quoteId = resultQuoteId();
  if (ranked || !quoteId || !document.querySelector('meta[name="gt-api"]') || !r || r.failed || r._notSaved) return;
  const card = resultsEl._card;
  import("../lb/quote-board.js")
    .then((m) => m.decorateQuoteCard({
      resultsEl, r, quoteId, stopped: !!(engine && engine._stopped), prefsMask: prefsMask(runPrefs),
      isCurrent: () => resultsEl._card === card && !resultsEl.hidden,
    }))
    .catch(() => {});
}

/* Duel on a quote with a board of its own (release 476, D9): the same
   button, in the same place, once the quote board's own check has
   accepted this run (social/duel-sheet.js quoteDuelRun: plain keys, a
   board the account service knows, a replay that reads the card's own
   numbers). A run it would not take has no Duel. The run just typed is
   the duel, so no second run is typed. */
function paintQuoteDuel(r) {
  const quoteId = resultQuoteId();
  if (!quoteId || !r || r.failed || r._notSaved) return;
  const card = resultsEl._card;
  import("../social/duel-sheet.js").then(async (m) => {
    const run = await m.quoteDuelRun({ id: quoteId, result: r, wpm: exactWpm(r), stopped: !!(engine && engine._stopped), mask: prefsMask(runPrefs) });
    if (!run || resultsEl._card !== card || resultsEl.hidden || resultsEl.querySelector("#tt-duel")) return;
    const row = resultsEl.querySelector(".results__actions");
    if (!row) return;
    const html = actionHtml(RESULT_ICONS.swords, "Duel", { attrs: `id="tt-duel" type="button" aria-haspopup="dialog" data-signed-in-only` }, false);
    const at = row.querySelector("#tt-repeat");
    if (at) at.insertAdjacentHTML("afterend", html);
    else row.insertAdjacentHTML("beforeend", html);
    const cm = state._customMeta || {};
    const name = cm.author ? `a quote by ${cm.author}` : "";
    resultsEl.querySelector("#tt-duel").addEventListener("click", () => m.openDuelSheet({ quote: quoteId, name, run, card: resultsEl }));
  }).catch((err) => console.warn("[duel]", err));
}

/* The chart's row in the Chart section is left out when the chart has
   nothing to show: a run of a second or so, or every line turned off in
   Settings, under After a run, Results card. */
function syncChartRow() {
  const row = resultsEl.querySelector("#results-chart-row");
  const slot = resultsEl.querySelector("#results-speed");
  if (!row || !slot) return;
  const c = cardLayout((getActive() || profile).preferences).chart;
  row.hidden = slot.hidden || !slot.children.length || !(c.speed || c.raw || c.errors);
  syncSections();
}

/* The card's numbers that count up (fx/count-up.js), and the count under
   way: a card laid out again while it counts carries it on. */
let cardCount = null;
const countedOnCard = () => resultsEl.querySelectorAll(".results__title-num, .results__head .results__value, .results__numbers .results__value");

function layoutCard() {
  const data = resultsEl._card;
  if (!data || !resultsEl.querySelector(".results__parts")) return;
  const layout = cardLayout((getActive() || profile).preferences);
  arrangeCard(resultsEl, layout, data);
  if (cardCount) cardCount.rebind(countedOnCard());
  syncSections();
  if (data.who && !resultsEl.hidden) import("../social/run-who.js").then((m) => m.fitWho(resultsEl)).catch(() => {});
  syncChartRow();
  const want = chartInput((getActive() || profile).preferences);
  const key = JSON.stringify(want);
  if (data.redrawChart && key !== data.chart) {
    data.chart = key;
    data.redrawChart(want);
  }
}
window.addEventListener("gt:results-card", layoutCard);
/* The card on screen, for the editor's preview when it opens over it
   (pages/settings-card.js): its numbers and its run, to draw the
   preview from this run rather than a sample. */
window.ttCardPreview = () => {
  if (resultsEl.hidden || stage.dataset.state !== "done" || !resultsEl._card) return null;
  const c = resultsEl._card;
  /* Its sections of Details, closed, as the preview's own
     (pages/settings-card.js takes their ids out). */
  const body = resultsEl.querySelector("#results-detail");
  let sectionsHtml = "";
  if (body) { const copy = body.cloneNode(true); copy.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open")); sectionsHtml = copy.innerHTML; }
  return { measures: c.measures, pbHtml: c.pbHtml, missed: c.missed || null, leadHtml: (c.leadHtml || "").replace(/ id="[^"]*"/g, ""), metaHtml: (c.metaHtml + (c.lateHtml || "")).replace(/ id="[^"]*"/g, ""), coins: c.coins || null, sectionsHtml, run: c.run || null };
};

/* What a run was, in words, for the line over the speed on its card
   (engine/test-rules.js, setupWords): a test by its setup ("60 seconds
   · English 1k · punctuation · assisted"), anything else by what it
   is, with the rules when they are not standard. A list is named as
   the word list picker names it. */
/* Opposite-hand Shift on the card: "2 of 9 capitals used the wrong
   Shift." Counted by the engine; nothing to say when it judged none. */
/* The lesson's line on the card (release 247): passed, or which half of
   the rule this run missed. Accuracy first: when both are short, the
   advice is to slow down, since speed comes back once the mistakes stop
   (the guide, Accuracy before speed). */
function lessonAdvice(r) {
  const rule = passRule(state.lessonId);
  if (r.lessonPassed) return "Lesson passed. You are ready for the next one.";
  const miss = missedRule(exactWpm(r), r.accuracy, state.lessonId);
  /* Rounded down, in the person's unit, with a decimal where the two
     whole numbers would read the same (util/number-look.js belowPair,
     release 241), so 94.6% never reads "95%" beside a rule of 95%. */
  if (miss.includes("acc")) { const [v, m] = belowPair(r.accuracy, rule.acc, 0); return `Accuracy was ${v}%. Slow down until it reaches ${m}%.`; }
  if (miss.includes("wpm")) { const [v, m] = speedBelow(exactWpm(r), rule.wpm, unitNow); return `Speed was ${v}. Keep your accuracy and aim for ${m}.`; }
  return "This run is not counted as a pass.";
}
/* The lesson's line as a badge, as a challenge's and a drill's verdict
   are (release 470s; the owner, December 12, 2026): its first sentence
   in bold beside a mark, the rest under it. A pass has the green check.
   A run short of the rule has a plain target, not a red cross: the line
   says what to aim for, and a learner is not marked wrong. The words
   and the id are the same, with the space between the sentences kept,
   so the line reads and is read aloud as before. */
function lessonVerdictHtml(r) {
  const text = lessonAdvice(r);
  const cut = text.indexOf(". ");
  const head = cut < 0 ? text : text.slice(0, cut + 1), rest = cut < 0 ? "" : text.slice(cut + 2);
  const pass = !!r.lessonPassed;
  return `<p class="results__note results__challenge ${pass ? "results__challenge--pass" : "results__challenge--aim"}" id="tt-lesson-advice"><span class="results__challenge-mark" aria-hidden="true">${pass ? RESULT_ICONS.check : icon("target")}</span><span class="results__challenge-text"><strong class="results__challenge-word">${htmlEscape(head)}</strong>${rest ? ` <span class="results__challenge-name">${htmlEscape(rest)}</span>` : ""}</span></p>`;
}
function shiftLineFor(r) {
  const n = Number(r && r.shiftJudged) || 0;
  if (!n) return "";
  const w = Math.min(n, Number(r.wrongShift) || 0);
  if (n === 1) return w ? "The one capital used the wrong Shift." : "The one capital used the Shift on the other hand.";
  if (!w) return `All ${n.toLocaleString("en-US")} capitals used the Shift on the other hand.`;
  return `${w.toLocaleString("en-US")} of ${n.toLocaleString("en-US")} capitals used the wrong Shift.`;
}
function setupLineFor(r) {
  const line = setupLinePlain(r);
  /* "with backward, mirrored": the run's test modifiers. */
  const note = typeof r.mods === "string" && r.mods ? noteForCode(r.mods) : "";
  return note ? `${line} · ${note}` : line;
}
function listNameOf(id) {
  let opt = null;
  try { opt = document.querySelector(`#tt-wordlist option[value="${CSS.escape(id || "")}"]`); } catch {}
  return isMix(id) ? mixName(id, { whole: true }) : opt ? opt.textContent.trim() : themedName(id) || id;
}
function setupLinePlain(r) {
  const rule = r.rule && r.rule !== "standard" ? r.rule : "";
  const listName = listNameOf;
  const target = Array.isArray(r.target) ? r.target.join(" ") : String(r.target || "");
  const plainRun = !activeChallenge && !state._wordPractice && !state._dailyText && !state._hourText && (ranked || plainTest());
  if (plainRun && (r.mode === "time" || r.mode === "words" || r.mode === "quote" || r.mode === "dialogue" || r.mode === "dictionary")) {
    return setupWords({
      mode: r.mode,
      length: r.mode === "time" ? r.duration : r.mode === "words" ? state.words : r.mode === "dialogue" ? (state._dialogueLen || dialogueBucket(r.target)) : r.mode === "dictionary" ? (state._dictionaryLen || "medium") : quoteBucket({ text: target }),
      list: typedList(),
      extras: state._extras || "",
      rule: r.rule,
    }, { listName });
  }
  let what;
  if (activeChallenge) what = "Challenge";
  else if (state._wordPractice) what = `Practice · ${lengthWords("words", state.words)}`;
  else if (state._dailyText) what = state._dailyLabel || "Daily text";
  else if (state._hourText) what = HOUR_LABEL;
  else if (state.lessonId != null) what = `Lesson ${lessonNumber()}`;
  else if (state.drillId) what = "Drill";
  else if (state.bookSlug) what = isCustomBook(state.bookSlug) ? "Your text" : isWiki() ? "Wikipedia" : isSpeech() ? "Speech" : isPlay() ? "Play" : isSong() ? "Song" : isEb() ? "Encyclopedia" : isRhyme() ? rhymeNames().Noun : shortKind() === "selftalk" ? "Self-talk" : shortKind() === "fact" ? "Fact" : "Book";
  else if (state.mode === "zen") what = `Zen · ${listName(typedList())}`;
  else if (state.mode === "adaptive") what = `Adaptive practice · ${listName(typedList())}`;
  else if (state.mode === "letters") what = `Letter practice · ${listName(lettersListId())}`;
  else if (state.mode === "custom") {
    const kind = state._customMeta && state._customMeta.kind;
    what = kind === "quote" || kind === "idiom" || kind === "poem" || kind === "parable" ? kind.charAt(0).toUpperCase() + kind.slice(1) : "Your text";
  } else if (state.mode === "idiom" || state.mode === "poem" || state.mode === "parable") what = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
  else what = "Practice";
  return [what, rule].filter(Boolean).join(" · ");
}

/* The line over the speed: the same, and the name of the thing where it
   has one (the owner, December 22, 2026): the book and the place in it,
   who wrote the quote, the lesson, what the sums were. On the card alone:
   what is shared keeps setupLineFor, so the name of a text of your own
   goes nowhere. */
function cardLineFor(r) {
  const line = setupLineFor(r);
  const meta = state._customMeta;
  if (r._puzzle && r._puzzle.math) return `Mental math · ${mathChoices(r._puzzle.round.choices)}`;
  if (activeChallenge || state._wordPractice || state._dailyText || state._hourText) return line;
  if (state.lessonId != null && state._lesson && state._lesson.title) return `${line} · ${state._lesson.title}`;
  if (state.bookSlug && state._book && state._book.title) {
    const ch = state._book.chapters[state.bookCh || 0], many = state._book.chapters.length > 1;
    const page = state.bookPage != null ? `page ${state.bookPage + 1}` : "";
    return [state._book.title, [many ? (ch && ch.title && ch.title.length <= 24 ? ch.title : `chapter ${(state.bookCh || 0) + 1}`) : "", page].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  }
  if ((r.mode === "quote" || (meta && meta.kind === "quote" && state.mode === "custom")) && meta && meta.author) return `${line} · ${meta.author}`;
  return line;
}

/* The words of a finished run that are worth another go.
     missed  every word with at least one position in erroredCursors
             (a wrong key there at some point, corrected or not);
     slow    the slowest quarter of the words that have a per-word wpm,
             and only those under the run's own average.
   perWordWpm has one entry per word completed with a correct space, so
   its index lines up with the word order in all but the rare run where
   an entry was dropped as implausible; close enough to pick a drill. */
function wordsWorthPractising(r) {
  const target = Array.isArray(r.target) ? r.target.join(" ") : String(r.target || "");
  const words = [];
  let start = 0;
  for (let i = 0; i <= target.length; i++) {
    if (i === target.length || target[i] === " ") {
      if (i > start) words.push({ w: target.slice(start, i), a: start, b: i });
      start = i + 1;
    }
  }
  const uniq = (list) => [...new Set(list.filter((w) => w.length >= 2))];
  const errs = r.erroredCursors || [];
  const missed = uniq(words.filter((x) => errs.some((c) => c >= x.a && c < x.b)).map((x) => x.w));
  /* Each speed knows its word by the place of the space that ended it
     (perWordAt, release 241); a run from before reads them in order. */
  const at = Array.isArray(r.perWordAt) && r.perWordAt.length === (r.perWordWpm || []).length ? r.perWordAt : null;
  const byEnd = at ? new Map(words.map((x) => [x.b, x.w])) : null;
  const per = (r.perWordWpm || []).map((wpm, i) => ({ wpm, w: at ? byEnd.get(at[i]) : words[i] && words[i].w })).filter((x) => x.w);
  let slow = [];
  if (per.length >= 4) {
    const avg = per.reduce((s, x) => s + x.wpm, 0) / per.length;
    const ranked = per.filter((x) => x.wpm < avg).sort((a, b) => a.wpm - b.wpm);
    slow = uniq(ranked.slice(0, Math.max(1, Math.ceil(per.length / 4))).map((x) => x.w));
  }
  return { missed, slow };
}

/* Lay a handful of words out as a short run: each word three times
   (at least 12 words, at most 40), shuffled, no word twice in a row
   when there is more than one. Same idea as the "missed" word source
   near the top of this file, which weights by repetition too. */
function practiceTextFrom(list) {
  const reps = Math.max(3, Math.ceil(12 / list.length));
  let bag = [];
  for (let k = 0; k < reps; k++) bag = bag.concat(list);
  bag = bag.slice(0, 40);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  for (let i = 1; i < bag.length; i++) {
    if (bag[i] !== bag[i - 1]) continue;
    const j = bag.findIndex((w, k) => k > i && w !== bag[i]);
    if (j !== -1) [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag.join(" ");
}

/* The line under the speed, its words from util/results-verdict.js: the
   figure in bold after a small line that rises or falls, the rest
   quieter (the owner, December 12, 2026: "fancier/prettier yet still
   subtle"). */
function gainHtml(g) {
  const old = g.rest.replace(/^faster /, "");
  return `<span class="results__gain-mark" aria-hidden="true">${icon("trending-up")}</span><strong class="results__gain-fig">${htmlEscape(g.gap)}</strong> faster <span class="results__gain-old">${htmlEscape(old)}</span>`;
}
function usualHtml(v) {
  return v.side === "about" ? htmlEscape(v.rest)
    : `<span class="results__verdict-mark" aria-hidden="true">${icon(v.side === "over" ? "trending-up" : "trending-down")}</span><strong class="results__gain-fig">${htmlEscape(v.gap)}</strong> ${htmlEscape(v.rest)}`;
}
/* The first run of a setup beat nothing, so its badge does not call it a
   best: "Your first result". It is still the best to beat from then on. */
const firstResult = (meta) => !!meta && !!meta.newBest && !(Number(meta.prevBest) > 0);
/* Why the speed is far under the raw speed, when it is because words were
   left with a mistake in them (engine/metrics.js, whole-word credit): said
   only when a wrong character still stood at the end, and the speed is
   both 3 wpm and a fifth under the raw. A mistake that was fixed costs
   time too, but the word counts, so it is not the reason. */
const LEFT_IN_LINE = "Words with a mistake left in do not count toward your speed.";
function leftInLine(r) {
  if (r.failed || r._puzzle || !r.charStats) return "";
  const left = (Number(r.charStats.incorrect) || 0) + (Number(r.charStats.extra) || 0);
  const wpm = exactWpm(r), raw = exactRaw(r);
  return left > 0 && raw - wpm >= 3 && wpm <= raw * 0.8 ? LEFT_IN_LINE : "";
}
/* A slow or an unsteady run of a plain test is offered the lessons, in the
   place Duel has: under 25 wpm or under 90% accuracy. */
const LESSONS_WPM = 25, LESSONS_ACC = 90;
const needsLessons = (r) => exactWpm(r) < LESSONS_WPM || Number(r.accuracy) < LESSONS_ACC;
/* What a new best beat; null for a first best. */
const bestGain = (r, meta) => gainOver(exactWpm(r), Number(meta.prevBest), unitNow);
/* A test that could set a best and did not, against your usual: the
   middle speed of the last USUAL_RUNS counted runs of the same setup
   before this one, once there are USUAL_MIN of them. */
const USUAL_RUNS = 10, USUAL_MIN = 3;
/* Race me (release 548): signed in, a words test, and a run worth racing:
   a new personal best over an earlier one, or 5 percent over the average
   of the recent runs of the same test. */
const RACE_ME_GAIN = 1.05;
function raceMeOk(r, meta) {
  if (barMode() !== "words" || !readSession()) return false;
  if (meta.newBest && Number(meta.prevBest) > 0 && !meta.noBest) return true;
  const recent = recentRunsOfTest(r, meta).map((s) => runWpm(s)).filter((v) => Number.isFinite(v) && v > 0);
  if (recent.length < USUAL_MIN) return false;
  return exactWpm(r) >= RACE_ME_GAIN * (recent.reduce((a, b) => a + b, 0) / recent.length);
}
/* The last USUAL_RUNS counted runs of the same test before this one. */
function recentRunsOfTest(r, meta, most = USUAL_RUNS) {
  const p = getActive() || profile;
  const runs = [];
  if (!meta.bestKey) return runs;
  for (const s of (p && Array.isArray(p.sessions) ? p.sessions : [])) {
    if (!s || s.id === r._sessionId || s.suspect || s.noBest) continue;
    let key = null;
    try { key = testKey(setupOfRun(s)); } catch {}
    if (key !== meta.bestKey) continue;
    runs.push(s);
    if (runs.length >= most) break;
  }
  return runs;
}
function usualVerdict(r, meta) {
  if (!meta.bestKey || meta.noBest || meta.newBest) return null;
  const speeds = recentRunsOfTest(r, meta).map((s) => runWpm(s));
  return speeds.length < USUAL_MIN ? null : againstUsual(exactWpm(r), middleOf(speeds), unitNow);
}

/* Against your record (December 8, 2026): this run against your own runs
   of the same test. Each row is there only when there is something to
   compare, and none for a run that failed or was not saved. The lines
   about other typists arrive later (addLate, toCompared). Returns the
   section's rows as markup, made with the card's own detailRow. */
/* The time typed today, this run in it: the tests' time as Stats counts
   it, on every device in the account. It was a line under the run's own
   time on the card's face until December 22, 2026, where it was not about
   the run. A sync brings it up to date (gt:synced, near the top). */
function comparedRows(r, meta, detailRow, moreBtn) {
  if (r.failed || r._notSaved) return [];
  /* A first run or a second has nothing to stand against. */
  const recent = recentRunsOfTest(r, meta);
  if (recent.length < USUAL_MIN) return [];
  /* The chart of the test's runs is drawn when the section opens (drawRecord),
     and under it stand the figures, one quiet line. */
  const speeds = recent.map((s) => runWpm(s)), accs = recent.map((s) => Number(s.acc)).filter((v) => Number.isFinite(v)), decimals = showDecimals(resultPrefs());
  const usual = middleOf(speeds), usualAcc = accs.length >= USUAL_MIN ? middleOf(accs) : 0, best = bestOfTest(r, meta);
  const fig = (name, value, id) => `<span${id ? ` id="${id}"` : ""}>${name} <b class="results__fig">${htmlEscape(value)}</b></span>`;
  const today = typedTodayText();
  return [
    `<div class="results__row results__row--wide" id="results-record-row"><div class="results__row-body"><div class="results__chart" id="results-record"></div></div></div>`,
    `<div class="results__row results__row--wide" id="results-against-row"><p class="results__row-body results__facts">${[
      fig("This run", spv(exactWpm(r)), "results-against-now"), fig("Usual", spv(usual), "results-against-usual"), fig("Best", spv(best), "results-against-best"),
      `<span id="results-against-acc">Accuracy <b class="results__fig">${shownAccuracy(r.accuracy, decimals)}%</b>${usualAcc ? `, usual <b class="results__fig">${shownAccuracy(usualAcc, decimals)}%</b>` : ""}</span>`,
      today ? `<span>Typed today <b class="results__fig" id="results-today">${htmlEscape(todayWords(today))}</b></span>` : "",
    ].filter(Boolean).join(" ")}</p></div>`,
    `<div class="results__row results__row--wide" data-row-last><div class="results__row-body results__more">${moreBtn("All your runs", { attrs: `href="/stats/#history"` })}</div></div>`,
  ];
}
/* The best speed of the test, this run's when it is the best. */
function bestOfTest(r, meta) {
  const b = ((getActive() || profile).testBests || {})[meta.bestKey];
  return Math.max(meta.newBest ? exactWpm(r) : 0, b ? runWpm(b) : 0, Number(meta.prevBest) || 0);
}
/* The chart in Against your record: every kept run of this test, this one
   last. Its code is asked for when the section opens. */
function drawRecord(r, meta) {
  const slot = document.getElementById("results-record");
  if (!slot || !whenWide) return;
  slot.innerHTML = `<figure class="run-detail__figure" data-record-chart><div class="run-chart__bar"></div><div class="run-detail__chart"></div><figcaption class="run-detail__legend"></figcaption></figure>`;
  const figure = slot.firstElementChild;
  whenWide(figure, async () => {
    const runs = recentRunsOfTest(r, meta, Infinity), recent = runs.slice(0, USUAL_RUNS), accs = recent.map((s) => Number(s.acc)).filter((v) => Number.isFinite(v));
    try {
      const { recordChart } = await import("../stats/record-chart.js");
      if (!figure.isConnected) return;
      drawChart(figure, recordChart({
        runs: [...runs.reverse().map((s) => ({ at: s.at, wpm: runWpm(s), acc: Number(s.acc) || 0 })), { at: Date.now(), wpm: exactWpm(r), acc: r.accuracy }],
        usual: middleOf(recent.map((s) => runWpm(s))), usualAcc: accs.length >= USUAL_MIN ? middleOf(accs) : 0, best: bestOfTest(r, meta),
        unit: unitNow, decimals: showDecimals(resultPrefs()), choices: choicesOf("record"), onChoice: (c) => keepChoices("record", c),
      }));
    } catch (e) { console.warn("[results] record", e); const row = document.getElementById("results-record-row"); if (row) row.hidden = true; }
  });
}
/* The chart and the replay below it follow each other (stats/run-detail.js,
   `replay`). A place read on the chart moves the replay there, when its section
   is open. While it plays, only a press or a key does, so that a mouse passing
   over the chart leaves it alone. The replay types the run again from its start
   to reach a moment, so a place is asked for no oftener than it takes. */
function replayTie() {
  let to = 0, timer = 0, cost = 0;
  return {
    follow: null,
    ask(ms, pressed) {
      const sec = document.getElementById("results-sec-replay");
      if (!resultsReplay || !sec || !sec.open || (resultsReplay.playing && !pressed)) return;
      to = ms;
      if (!timer) timer = setTimeout(() => { timer = 0; if (!resultsReplay) return; const t0 = performance.now(); resultsReplay.seekTime(to); cost = performance.now() - t0; }, Math.min(500, 16 + cost * 4));
    },
  };
}
/* The runs the chart can stand beside this one (stats/run-detail.js, `others`):
   the best of the same test, unless this is it, and the one typed before.
   Each needs its keystrokes, which this browser keeps for its newest runs and
   for every best, and its text; one without them is not offered. */
async function otherRuns(r, meta, locale) {
  if (!meta.bestKey) return [];
  const p = getActive() || profile, best = meta.newBest ? null : (p.testBests || {})[meta.bestKey], last = recentRunsOfTest(r, meta)[0];
  const { get } = await import("../engine/replay-store.js"), out = [];
  for (const [id, name, run] of [["best", "Your best run", best && best.id], ["last", "Your last run", last && last.id]]) {
    if (!run || run === r._sessionId || out.some((o) => o.from === run)) continue;
    const kept = await get(run).catch(() => null), s = (p.sessions || []).find((x) => x && x.id === run) || {};
    const th = s.link && s.link.th;
    if (!kept || !Array.isArray(kept.keylog) || !kept.keylog.length || typeof kept.text !== "string" || !kept.text || (th && kept.textHash && th !== kept.textHash)) continue;
    out.push({ id, name, short: id, from: run, run: { keylog: kept.keylog, target: kept.text, ms: Number(s.ms) || undefined, prefs: s.link && s.link.prefs != null ? prefsFromMask(storedMask(s.link.prefs)) : {}, locale, mode: state.mode } });
  }
  return out;
}
/* The usual speed of this test's runs that carry a tag, for the line under
   the tag in Run log, or "" with too few of them to have a usual. */
function usualWithTag(r, meta, tag) {
  if (!meta.bestKey) return "";
  const speeds = [];
  for (const s of (getActive() || {}).sessions || []) {
    if (!s || s.suspect || s.noBest || !cleanTags(s.tags).includes(tag)) continue;
    let key = null;
    try { key = testKey(setupOfRun(s)); } catch {}
    if (key === meta.bestKey) speeds.push(runWpm(s));
    if (speeds.length >= USUAL_RUNS) break;
  }
  return speeds.length < USUAL_MIN ? "" : sp(middleOf(speeds));
}
/* ---- Run log's rows ---- */
const factsRow = (title, facts, attrs) => (facts.length ? detailRowHtml(title, `<p class="results__facts">${facts.map(([name, value]) => `<span>${name ? `${htmlEscape(name)} ` : ""}<b class="results__fig">${htmlEscape(value)}</b></span>`).join(" ")}</p>`, attrs) : "");
/* What was typed: the word list by its name, or the piece by its own, and how
   many words of it. The rules it was typed under are the row below. */
function textLineFor(r) {
  const target = Array.isArray(r.target) ? r.target.join(" ") : String(r.target || ""), end = Number(r.endCursor);
  const n = (Number.isFinite(end) && end > 0 ? target.slice(0, end) : target).split(/\s+/).filter(Boolean).length;
  const fromList = !state.bookSlug && !state.lessonId && !state.drillId && !activeChallenge && !state._wordPractice && !state._dailyText && !state._hourText
    && ["time", "words", "tape", "zen", "adaptive"].includes(state.mode);
  const what = fromList ? listNameOf(typedList()) : cardLineFor({ ...r, rule: "standard", mods: "" });
  return n ? `${what}, ${n.toLocaleString("en-US")} ${n === 1 ? "word" : "words"}` : what;
}
/* The keyboard, then what differs from the standard test. Punctuation and
   numbers are said either way, but only for the two tests that have those
   switches; the list and its language are in Text. */
function setupFacts(r) {
  const out = [["Keyboard", layoutName(state.layout)]], c = runPrefs || {};
  if (["time", "words"].includes(state.mode) && !state.bookSlug && !state.lessonId && !r.lessonId) {
    const x = String(state._extras || "");
    out.push(["Punctuation", x.includes("p") ? "on" : "off"], ["Numbers", x.includes("n") ? "on" : "off"]);
    if (x.includes("b")) out.push(["Spelling", "British"]);
  }
  const level = RULE_LEVELS.find((l) => l.id === r.rule);
  if (level) out.push(["Rules", level.name.toLowerCase()]);
  for (const [key, name] of [["forgiveErrors", "Forgive errors"], ["ignoreCapitalization", "Ignore capitalization"], ["skipPunctuation", "Skip punctuation"], ["blindMode", "Blind mode"]]) if (c[key]) out.push([name, "on"]);
  if (c.stopOnError && c.stopOnError !== "off") out.push(["Stop on error", c.stopOnError === "word" ? "word" : "letter"]);
  const mods = typeof r.mods === "string" && r.mods ? noteForCode(r.mods).replace(/^with /, "") : "";
  if (mods) out.push(["Modifiers", mods]);
  return out;
}
/* When, by the person's own clock, and for how long. A timed test's time is
   its clock, as on the line under the chart. */
function typedFacts(r) {
  const s = r._sessionId ? ((getActive() || {}).sessions || []).find((x) => x && x.id === r._sessionId) : null;
  const at = new Date(s && s.at ? s.at : Date.now());
  const out = [["", `${at.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}, ${at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`]];
  if (state.mode !== "time" && Number(r.ms) > 0) out.push(["Exact time", exactTime(r.ms)]);
  return out;
}

function startWordPractice(list) {
  if (!list || !list.length) return;
  const text = practiceTextFrom(list);
  activeChallenge = null;
  state._practiceFrom = state._practiceFrom || { mode: state.mode, words: state.words };
  state.mode = "words";
  state.words = text.split(" ").length;
  state._oneShotText = text;
  window.ttRestart();
}
/* The test a short run of your words was made from comes back after it:
   its kind and its length are lent to the practice run, not given up. A
   Repeat of the practice run is still that run. Called before any new
   test, and before a choice in the test bar is applied to one. */
function endWordPractice() {
  const from = state._practiceFrom;
  if (!from || state._oneShotText || state._repeatTarget != null) return;
  state._practiceFrom = null;
  Object.assign(state, from);
}

window.ttRepeat = () => {
  if (state._lastTarget == null) return;
  state._repeatTarget = state._lastTarget;
  state._repeatAsked = true;
  state._repeatPaceWpm = state._lastRunWpm || 0;
  window.ttRestart();
};
/* Every Repeat on the results card, a book page's and a part's too
   (they restart the same text their own way), carries the try's speed
   to the next run for the pace cursor. Capture phase, so it is set
   before the button's own handler starts that run. */
document.addEventListener("click", (e) => {
  if (e.target && e.target.closest && e.target.closest("#tt-repeat")) state._repeatPaceWpm = state._lastRunWpm || 0;
}, true);

/* The personal bests the pace cursor's "best" may race, most particular
   first: for a test, the quote's own best (a quote), then its setup's
   (engine/test-rules.js). None for practice. */
function paceBestKeys(target) {
  if (!(state.mode === "time" || state.mode === "words" || state.mode === "quote" || state.mode === "dialogue" || state.mode === "dictionary")) return null;
  if (ranked || activeChallenge || state._wordPractice || !plainTest()) return null;
  const text = Array.isArray(target) ? target.join(" ") : String(target || "");
  const rule = state._runRule || "standard";
  const keys = [];
  const qm = state.mode === "quote" && state._customMeta && state._customMeta.kind === "quote" ? state._customMeta : null;
  if (qm && qm.sourceId) keys.push(quoteBestKey({ id: qm.sourceId, rule, layout: state.layout }));
  keys.push(testKey({
    mode: state.mode,
    length: state.mode === "time" ? state.duration : state.mode === "words" ? state.words : state.mode === "dialogue" ? dialogueBucket(target) : state.mode === "dictionary" ? (state._dictionaryLen || "medium") : quoteBucket({ text }),
    list: typedList(), extras: state._extras || "", rule, layout: state.layout,
  }));
  return keys.filter(Boolean);
}

/* What the run on the page is, for the rules that decide whether it may
   set a personal best (engine/test-rules.js): a ranked run, practice (a
   challenge, Practice my mistakes or slow words, or anything that is not
   a test from the mode bar), the same words again, or a test (null). */
function runContext() {
  if (ranked || rankedParam) return "ranked";
  if (activeChallenge || state._wordPractice || !plainTest()) return "practice";
  /* The daily text (release 59): one fixed text for the whole day. */
  if (state._dailyText) return "practice";
  /* The weekly hour's text (release 63): one fixed text for the hour. */
  if (state._hourText) return "practice";
  if (state._isRepeat) return "repeat";
  return null;
}

/* The two word-test toggles in the practice bar. They show only where
   they do something: a plain time or words test (a challenge builds
   its own text). Stored in profile.settings.punctuation / .numbers,
   which existed long before anything read them. */
function decorApplies() {
  return !ranked && !activeChallenge && (state.mode === "time" || state.mode === "words");
}
function syncDecorButtons() {
  const x = extrasNow();
  for (const [id, on] of [["tt-punct", x.punctuation], ["tt-nums", x.numbers]]) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.hidden = !decorApplies();
    btn.setAttribute("aria-checked", on ? "true" : "false");
  }
}
/* `viaKeyboard`: pressed with Enter or Space, so focus stays on the
   switch (as in the rest of the mode bar); a click hands the keyboard
   to the new text. */
window.ttToggleDecor = async (key, viaKeyboard = false) => {
  if (key !== "punctuation" && key !== "numbers") return;
  if (!decorApplies()) return;
  endWordPractice();
  const keep = viaKeyboard ? document.activeElement : null;
  /* From what the test shows, which may be the address's choice. The
     person's choice is stored, and the address's gives way to it. */
  const next = !extrasNow()[key];
  urlExtras[key] = null;
  updateActive((p) => {
    p.settings = p.settings || {};
    p.settings[key] = next;
    return p;
  });
  Analytics.prefToggled({ key, value: next });
  syncDecorButtons();
  /* The address carries the extras, so it follows the switch. */
  rewriteAddress();
  // New text for the new setting.
  resultsEl.hidden = true;
  const mine = await boot();
  if (mine && keep && keep.isConnected) keep.focus({ preventScroll: true });
};

/* ── M7b: layout emulation, mismatch hint, list locale ─────────────
   Engine options that depend on the layout setting, built fresh for
   every engine so a change in Settings applies on the next run.

   emulateKey is only handed over when the preference is on, and
   observeKey only when it is off: with emulation on the OS layout is
   ignored, so there is nothing to disagree with. Both are decided HERE
   rather than per key press because reading the profile parses
   localStorage, and nothing on the keystroke path may do that. */
const WORD_STREAM_MODES = new Set(["time", "words", "zen", "adaptive", "letters", "tape"]);
/* The locale "ignore capitalization" folds case with, for this run.
   One function, because three things must agree on it: the engine
   that scores the keys, the character counts stored with the session
   (charStats in handleFinish) and the run detail on the card. They
   used to differ outside the word-stream modes: a quote typed with a
   Turkish list still selected was scored by the engine with ordinary
   folding and read back by the other two with Turkish folding, so an
   "i" typed for "I" was right on the card and wrong in its counts. */
function runLocale() {
  return WORD_STREAM_MODES.has(state.mode) ? localeForList(state.language) : undefined;
}
/* The second layer: a mark typed with the hold key down (keyboards/jobs-keys.js). */
function heldKeys(opts) {
  const k = ((getActive() || {}).preferences || {}).keyJobs, inner = opts.emulateKey;
  if (!k || !k.hold || !k.types) return opts;
  return { ...opts, emulateKey: (e) => (!e.ctrlKey && !e.metaKey && !e.altKey && heldMark(e.code)) || (inner ? inner(e) : null) };
}
function layoutInputOptions() {
  const fresh = (getActive() || {}).preferences || {};
  const layoutId = state.layout || "qwerty";
  const out = {
    // Case rules follow the word list's language, and only while the
    // text on screen actually comes from that list.
    locale: runLocale(),
  };
  /* Layout cycling types through each layout's key map whatever the
     computer's own layout is, so it always emulates, and asks which
     layout at each key (cycle, below). */
  if (cycle) {
    out.emulateKey = createEmulator({ getLayoutId: () => runLayout(), isEnabled: () => true }).translate;
    return out;
  }
  /* A step of the bridge (engine/bridge.js) is on no computer, so it is always translated. */
  if (fresh.layoutEmulate || layoutId.includes("~")) {
    out.emulateKey = createEmulator({ getLayoutId: () => layoutId, isEnabled: () => true }).translate;
    return out;
  }
  let hinted = false;
  try { hinted = sessionStorage.getItem("tt:layoutHint") === "1"; } catch {}
  if (!hinted && layoutId !== "numpad") {
    out.observeKey = createMismatchDetector({
      getLayoutId: () => layoutId,
      onMismatch: () => {
        try { sessionStorage.setItem("tt:layoutHint", "1"); } catch {}
        toast("These keys do not match your layout, so the heatmap and finger stats will be wrong. Change it in Settings.");
      },
    });
  }
  return out;
}

/* ── The keys a modifier changes (engine/modifiers.js) ─────────────
   No spaces: the cursor passes each space for you, as it passes a sign
   no key types in a text of the library (libraryKeyless). Arrow keys: each arrow key types
   its arrow. Mirrored keys: a key of the letter rows or the number row
   types what the key across from it types, on the layout in use. */
/* A text of the library keeps its author's Greek words, pound signs and
   degrees as printed. One the layout in use cannot type is passed over,
   as in an article of the encyclopedia, so it costs no accuracy and never
   holds a run that stops on a mistake. Not in a person's own text, which
   may be there to type those very letters, and not in a run the account
   service judges, which allows no skip (engine/verify.js). */
function libraryKeyless() {
  if (!LIBRARY_MODES.has(state.mode) || ranked || rankedParam) return null;
  if (state.bookSlug && isCustomBook(state.bookSlug)) return null;
  const layout = runLayout();
  return (ch) => ch !== "\n" && !typeableChar(ch) && !keyCellFor(ch, layout);
}
function runAutoSkip(ids) {
  const keyless = (isWiki() || isEb()) && state._keyless ? state._keyless : libraryKeyless();
  if (!(ids || []).includes("noSpace")) return keyless;
  return keyless ? (ch) => ch === " " || keyless(ch) : (ch) => ch === " ";
}
function modKeys(opts, ids) {
  const on = new Set(ids || []);
  if (!on.has("arrows") && !on.has("mirrorKeys")) return opts;
  const inner = opts.emulateKey || null;
  let mirror = null;
  if (on.has("mirrorKeys")) {
    const emu = createEmulator({ getLayoutId: () => state.layout || "qwerty", isEnabled: () => true }).translate;
    mirror = (e) => {
      const to = MIRROR_CODES[e.code];
      if (!to || e.ctrlKey || e.metaKey || e.altKey) return null;
      /* The same press, on the key across the board. */
      return emu({ key: e.key, code: to, shiftKey: e.shiftKey, ctrlKey: false, metaKey: false, altKey: false, isComposing: e.isComposing, keyCode: e.keyCode, getModifierState: (k) => (e.getModifierState ? e.getModifierState(k) : false) });
    };
  }
  return {
    ...opts,
    emulateKey: (e) => {
      if (on.has("arrows") && ARROW_KEYS[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) return ARROW_KEYS[e.key];
      if (mirror) { const out = mirror(e); if (out !== null && out !== undefined) return out; }
      return inner ? inner(e) : null;
    },
  };
}
/* Spoken words (practice-mods.js): the word the cursor is in, said once
   as the cursor reaches it, in the language of the run's list. */
let spokenAt = null;
function speakStep() {
  if (!engine || !engine.targetArr) return;
  const t = engine.targetArr;
  let a = Math.min(engine.cursor, t.length - 1);
  if (a < 0) return;
  if (t[a] === " ") a++;
  while (a > 0 && t[a - 1] !== " ") a--;
  if (a === spokenAt) return;
  let b = a;
  while (b < t.length && t[b] !== " ") b++;
  const word = t.slice(a, b).join("");
  if (word && speakWord(word, runLocale())) spokenAt = a;
}

/* No restart: while a run is going, Restart does nothing, and says so
   once. Esc and End test still end the run. */
let refusedToldAt = 0;
function restartRefused(why) {
  /* A live race is never restarted from the keys or a button: everyone
     races the same text, and only the race itself starts a new round
     ("live", pages/live-run.js) (the owner, December 16, 2026). */
  if (document.body.classList.contains("is-live-room") && why !== "live") return true;
  if (!engine || !engine.running || engine.finished || !(state._mods || []).includes("noRestart")) return false;
  const now = Date.now();
  if (now - refusedToldAt > 4000) {
    refusedToldAt = now;
    toast("No restart is on, so this run cannot be restarted. Press Esc or End test to end it.");
  }
  return true;
}

/* ── Layout cycling (engine/modifiers.js) ──────────────────────────
   The layout a run starts in, and, when it moves on every few words,
   the layout of the word the cursor has reached. The emulator, the
   on-screen keyboard and the caption under the text read runLayout().
   Once a run, each new run takes the next layout in the list. */
let cycle = null;
let cycleRuns = 0;
const layoutName = layoutTitle;
function runLayout() { return (cycle && cycle.layout) || state.layout || "qwerty"; }
/* Opposite-hand Shift (typing-engine.js): the hand a letter is typed
   with, "L" or "R", from the finger map of the layout being typed now
   (engine/layouts.js, the map the on-screen keyboard and emulation
   read), or null for a letter the layout does not have. */
function shiftHand(ch) {
  const f = fingerForKey(ch, runLayout());
  return f ? f.charAt(0) : null;
}
function startCycle(ids) {
  if (!ids.includes("layouts")) { cycle = null; return; }
  const set = state._modSet || makeSet([]);
  const run = cycleRuns++;
  const layout = layoutFor(set, 0, run) || state.layout || "qwerty";
  cycle = { set, run, words: 0, at: 0, layout, first: layout };
}
/* After a key: count the words the cursor has moved past (only ever
   forward), and move on to the next layout when it is time. */
function cycleStep() {
  if (!cycle || !cycle.set.every || !engine) return;
  const cur = Number(engine.cursor) || 0;
  if (cur <= cycle.at) return;
  const arr = engine.targetArr || [];
  for (let i = cycle.at; i < cur && i < arr.length; i++) if (arr[i] === " ") cycle.words++;
  cycle.at = cur;
  const next = layoutFor(cycle.set, cycle.words, cycle.run);
  if (!next || next === cycle.layout) return;
  cycle.layout = next;
  const pr = ((getActive() || profile).preferences) || {};
  /* The typing keyboard, when it is up, takes the drawing's place
     (startEngine); either one is drawn again in the next layout, the
     drawing in its own shape, labels and keys. */
  if (typingKbOpts) {
    putKeys({ ...typingKbOpts, layout: next });
    const ch = engine.targetArr ? keyFor(engine.targetArr[engine.cursor], engine.plainLetters) : null;
    if (ch) lightKey(ch);
  } else if (pr.showVirtualKeyboard || lessonKeyboardWanted(pr.handGuide, { mode: state.mode, lessonId: state.lessonId })) {
    drawTypedKeyboard(getActive() || profile, next);
  }
  if (handGuideShown()) {
    mountHandGuide(next);
    handGuideNext(engine.targetArr ? hintKey(keyFor(engine.targetArr[engine.cursor], engine.plainLetters)) : null);
  }
  renderCaption();
  if (srReader) srReader.describe(`Layout now ${layoutName(next)}.`);
}

/* The word-list picker in the practice bar (typing-shell.njk). One
   native select with a group per kind, so sixty-odd language lists cost
   one control. It only shows while the text comes from a word list. */
function syncWordlistPicker() {
  const wrap = document.getElementById("tt-wordlist-pick");
  const sel = document.getElementById("tt-wordlist");
  if (!wrap || !sel) return;
  ownListOptions(sel);
  listOption(sel, state.language);
  const show = WORD_STREAM_MODES.has(state.mode) && !activeChallenge && !ranked;
  wrap.hidden = !show;
  if (show && sel.value !== state.language) sel.value = state.language;
  /* Options names the word list in use (S5). */
  const named = document.getElementById("tt-options-value");
  const opt = show ? sel.options[sel.selectedIndex] : null;
  if (named && opt && named.textContent !== opt.textContent) named.textContent = opt.textContent;
}
/* Your word lists (engine/own-lists.js), as a group of their own at the
   end of the menu, read from this browser each time the menu is synced;
   none, no group. The option's words are the list's name, which is what
   the results card and a best call it (listName). */
function ownListOptions(sel) {
  const lists = listWordLists();
  let group = sel.querySelector("optgroup[data-own]");
  const sig = JSON.stringify(lists.map((l) => [l.id, l.name]));
  if (group && group.dataset.sig === sig) return;
  if (group) group.remove();
  if (!lists.length) return;
  group = document.createElement("optgroup");
  group.label = "Your word lists";
  group.dataset.own = "";
  group.dataset.sig = sig;
  for (const l of lists) {
    const o = document.createElement("option");
    o.value = l.id;
    o.textContent = l.name;
    group.appendChild(o);
  }
  sel.appendChild(group);
}
/* ── The mode bar (plans/app.md, 4b; decisions 15 to 19) ─────────────
   One quiet line above the text (plans/quiet.md, S5): the mode (time,
   words, quote, zen, adaptive, letters), the lengths for that mode with
   a custom value, and Options, which holds punctuation and numbers, the
   word list, the rules and the modifiers. Markup and the first paint's
   state are in partials/practice/shell/test-bar.njk and
   typing-shell.njk; looks in test-bar.css.

   - The modes and the lengths are radio groups: one Tab stop (the
     checked option), and the arrow keys, Home and End move inside it
     and choose, as the ARIA radio group pattern has it.
   - Options is a button that shows and hides its panel (a disclosure):
     Escape, a press outside it, or focus leaving it closes it. The two
     extras are switches; a press leaves the panel open and the focus
     on the switch, so both can be set.
   - A choice starts a new test at once, puts the test in the address
     (/?mode=time&duration=60, so it can be bookmarked and shared) and is
     remembered on this browser for the next visit (decision 14).
   - A choice made by mouse hands the keyboard to the text; one made
     from the keyboard leaves focus where it was, so the arrows can go
     on moving.
   - Tape is a display, not a mode (decision 16): an old ?mode=tape
     address still types as tape, and the bar shows it as a time test.
   - A lesson, drill, book, text of your own, challenge or ranked run has
     no mode to choose, and the bar shows only Options (the rules, the
     modifiers and the switches that set up a test), Restart and sound. */
const modeBar = document.getElementById("tt-mode-bar");
const testBar = document.getElementById("tt-bar");
const PRESET_DURATIONS = new Set([15, 30, 60, 120]);
const PRESET_WORDS = new Set([10, 25, 50, 100]);
const QUOTE_LENGTHS = new Set(["short", "medium", "long", "very-long", "any"]);

/* The mode as the bar shows it: tape is a time test on one line. */
function barMode() {
  if (state.mode === "tape") return "time";
  if (state.mode === "tape-zen") return "zen";
  return state.mode;
}
/* Is this a test the bar can describe? Not a lesson, drill, book, text
   of your own, challenge or ranked run, nor an idiom, poem or parable. */
function plainTest() {
  if (ranked || rankedParam || activeChallenge || challengeId) return false;
  if (state.lessonId != null || state.drillId || state.bookSlug || state.customId) return false;
  return PLAIN_MODES.has(barMode());
}
/* "Time · 30 s": the phone button's words for the current test. */
function summaryLabel() {
  const m = barMode();
  if (m === "time") return `Time · ${state.duration >= 3600 && state.duration % 3600 === 0 ? `${state.duration / 3600} h` : state.duration >= 600 && state.duration % 60 === 0 ? `${state.duration / 60} min` : `${state.duration} s`}`;
  if (m === "words") return `Words · ${state.words}`;
  if (m === "quote") return `Quote · ${state.quote === "daily" ? "today's" : (QUOTE_LENGTHS.has(state.quote) ? state.quote.replace("-", " ") : "chosen")}`;
  if (m === "dialogue") return `Dialogue · ${params.get("did") ? "chosen" : state.dialogue}`;
  if (m === "dictionary") return `Dictionary · ${params.get("wid") ? "chosen" : state.dictionary === "today" ? "today's" : state.dictionary}`;
  if (m === "zen") return "Zen";
  if (m === "adaptive") return "Adaptive";
  if (m === "letters") return "Letters";
  return "Test";
}
/* The label under 360 px when the whole one does not fit (release 80,
   H.6): the length without the mode's name, and the name alone where
   the name is what matters (a quote, a dialogue, zen). */
function summaryShort() {
  const full = summaryLabel();
  const m = barMode();
  if (m === "time") return full.replace(/^Time · /, "");
  if (m === "words") return `${state.words} words`;
  if (m === "quote") return "Quote";
  if (m === "dialogue") return "Dialogue";
  if (m === "dictionary") return "Dictionary";
  return full;
}

/* What the inline script needs on the next visit: the remembered
   test, and the list, the two extras and the cursor's shape from the
   profile, so its words and its cursor are the ones this module would
   draw. Brought up to date at every boot, so a change made in Settings
   reaches the next first paint; but a visit stores nothing until there
   is something to keep (profiles.js holds the same rule), so with
   nothing chosen and every setting at its default it writes nothing. */
/* Whether a letter typed under this person's rules is judged and drawn
   as it is for someone who changed nothing. The rules that never touch
   a letter (the failing ones, how a restart works, the extras) are left
   out, and what is left is compared with an untouched profile's. */
const NOT_MARKS = ["difficulty", "minWpm", "minAcc", "minBurst", "minBurstMode", "failRulesAlso", "quickEnd", "quickRestart", "paragraphRestart", "repeatQuotes", "punctuation", "numbers"];
/* Whether the site translates every key into the layout chosen
   (layoutInputOptions, above). */
function translatesKeys(p) {
  return !!(p.preferences || {}).layoutEmulate || String((p.settings || {}).layout || "").includes("~");
}
function plainMarks(p) {
  const kept = (who) => { const c = testConfig(who); for (const k of NOT_MARKS) delete c[k]; return JSON.stringify(c); };
  const pr = p.preferences || {};
  return kept(p) === kept({ preferences: {}, settings: {} }) && !ASSISTS.some((k) => !!pr[k]) && !translatesKeys(p) && !pr.hideExtraLetters;
}
function writeFirstTest() {
  const p = getActive() || profile;
  const set = p.settings || {};
  const pr = p.preferences || {};
  const r = remembered || { m: "time", d: 30 };
  /* The site's keys for that test: "" for none, null where this visit has not made
     one yet, and the record keeps what it said of the same list. */
  const taps = siteKeyboard("text", pr) ? listTaps : "";
  /* t: tape, so the first paint draws the words on one line; k: the
     on-screen keyboard, so its room is kept from the first paint. */
  const out = { m: r.m, d: r.d, w: r.w, q: r.q, dl: r.dl, xl: r.xl, l: set.language || "en-1k", p: set.punctuation ? 1 : 0, n: set.numbers ? 1 : 0, c: set.caret || "line", t: pr.tapeDisplay === true ? 1 : 0, k: pr.showVirtualKeyboard && !(taps || taps === null) ? 1 : 0 };
  /* ln: a themed list's name, or a mix's, which the menu does not carry until the
     page's script adds it, so the first paint can name it. */
  if (themedName(out.l) || mixName(out.l)) out.ln = themedName(out.l) || mixName(out.l);
  /* tk: the typing keyboard is on, so the first paint keeps the
     device's own keyboard closed from the first tap. */
  if (taps === null) {
    let was = {};
    try { was = JSON.parse(localStorage.getItem(FIRST_TEST_KEY) || "{}") || {}; } catch { /* none kept */ }
    if (was.l === out.l) { if (was.tk !== undefined) out.tk = was.tk; if (was.kd) out.kd = was.kd; }
  }
  if (taps !== "" && !isTouchFirstDevice()) out.tk = 1;
  else if (taps === "" && isMobileLike()) out.tk = onPhones(pr) ? 0 : -1;
  /* kd: its keys, where they are not the ones it comes with, so the first paint
     can draw them and keep what is tapped. */
  if (taps) { const kd = firstKeys(taps); if (kd) out.kd = kd; }
  /* v, a, z, r, h, b, lc, lo: how the text, the readouts, the keyboard
     and the bar look (util/text-look.js), only when chosen, so the record of
     someone who chose none is the one it always was. */
  Object.assign(out, firstPaintLook(pr, { speed: liveSpeedOn(p), fingers: fingerColorsOf(p) }));
  /* c, x, xc, tm: the cursor's shape, look, own color and tape stop
     (util/cursor-look.js). */
  Object.assign(out, firstPaintCursor(pr, set));
  /* u: the rule level of a test when it is not standard, so the first
     paint names it in the bar (typing-shell.njk) rather than "standard"
     for a moment; uz: the same for zen and adaptive, where difficulty
     and the minimums count only when the person has added them. Both
     are written whatever this page is, so a visit to a lesson leaves
     the next test's first paint right. */
  const rule = ruleNow("test");
  if (rule !== "standard") out.u = rule;
  const ruleZen = ruleNow("zen");
  if (ruleZen !== "standard") out.uz = ruleZen;
  /* mo: test modifiers are on, so the first paint leaves the words to
     this module, which draws them through the modifiers. (Not x, which
     is the cursor's look.) */
  if (profileMods(p).on.length) out.mo = 1;
  /* nm: a rule or a look is chosen that changes how a typed letter is
     judged or drawn, so the first paint, which marks the keys typed
     before this module loads, marks none (typing-shell.njk). */
  if (!plainMarks(p)) out.nm = 1;
  /* te: the site translates the keys, so the first paint keeps a dead key
     too, for the engine to translate. */
  if (translatesKeys(p)) out.te = 1;
  try {
    const had = localStorage.getItem(FIRST_TEST_KEY);
    /* kv, kl: the on-screen keyboard's drawing box, kept from when it
       was last drawn for this layout (rememberKeyboardBox). */
    const prev = had ? JSON.parse(had) : null;
    if (out.k && prev && prev.kv && prev.kl === boxKey(drawnLayout(pr, set.layout || "qwerty"), lookFor(p, undefined, wornFor(p)))) { out.kv = prev.kv; out.kl = prev.kl; }
  } catch {}
  const json = JSON.stringify(out);
  try {
    const had = localStorage.getItem(FIRST_TEST_KEY);
    if (had === json) return;
    const plain = !remembered && out.l === "en-1k" && !out.p && !out.n && out.c === "line" && !out.t && !out.k && out.tk === undefined && !out.kd && !out.v && !out.a && !out.z && !out.f && !out.nf && !out.r && !out.h && !out.b && !out.u && !out.uz && !out.x && !out.xc && !out.tm && !out.mo && !out.lc && !out.lo && !out.g && !out.hg && !out.nm;
    if (plain && had == null) return;
    localStorage.setItem(FIRST_TEST_KEY, json);
  } catch {}
}

/* The card before a lesson that brings in new keys (viz/key-card.js):
   where the hands rest, the finger for each new key, and a keyboard. For
   a lesson not passed yet, once a visit, where the hand guide shows (or would,
   but for the keys tapped on a phone, which wait below the screen till it is put
   away), and never over a run that has begun. Its code is asked for only then. */
const cardsShown = new Set();
/* The keys a lesson's own keyboard labels: those taught so far. Null, for
   every label, with On-screen keyboard on, where the person has asked for
   the whole of it, and on a layout the course does not type. */
function taughtKeys(prefs) {
  const lesson = state.mode === "lesson" && !prefs.showVirtualKeyboard ? state._lesson : null;
  return lesson && lesson.tk && Letters.courseTypes(state.layout) ? lesson.tk : null;
}
function offerKeyCard() {
  const lesson = state.mode === "lesson" ? state._lesson : null;
  const id = state.lessonId;
  if (!lesson || !lesson.nk || cardsShown.has(id) || getLessonBest(id)) return;
  if (!lessonKeyboardWanted(((getActive() || profile).preferences || {}).handGuide, { mode: "lesson", lessonId: id }) || !Letters.courseTypes(state.layout)) return;
  const mine = engine;
  const untyped = () => engine === mine && stage.dataset.state === "ready" && !mine.totalKeystrokes;
  import("../viz/key-card.js").then((m) => {
    if (!untyped()) return;
    if (m.openKeyCard({ keys: lesson.nk, first: lesson.n === 1, layoutId: runLayout(), start: () => { if (engine && engine.capture) engine.capture.focus(); } })) cardsShown.add(id);
  }).catch((err) => console.warn("[lesson]", err));
}

/* The keyboard's drawing box depends on the layout (an ISO board, the
   numpad) and on its shape and key count, and the markup can only guess
   it, so the box the keyboard was last drawn in is kept for the first
   paint (tt:first-test kv), with what it was drawn for (kl, boxKey() in
   viz/keyboard-geometry.js), which draws the keyboard's room at its
   true height. */
function rememberKeyboardBox(layout) {
  const svgEl = document.getElementById("tt-live-keyboard-svg");
  const vb = svgEl && svgEl.getAttribute("viewBox");
  if (!vb) return;
  try {
    const had = localStorage.getItem(FIRST_TEST_KEY);
    const rec = had ? JSON.parse(had) : null;
    if (!rec || typeof rec !== "object" || (rec.kv === vb && rec.kl === layout)) return;
    rec.kv = vb;
    rec.kl = layout;
    localStorage.setItem(FIRST_TEST_KEY, JSON.stringify(rec));
  } catch {}
}

/* The address for the current test, and only what describes it: any
   other part of the address (a quote's id, a challenge) belonged to the
   test that came before. It names the whole test the text is drawn
   for (the owner's decision of 1 November 2026): the mode and length,
   the word list where the words come from one, and punctuation and
   numbers for a timed or word test, on or off, so a bookmark or a link
   opens the same test. Never the rules: a link must not switch on
   somebody's assists. An address from before, without these, still
   opens with the visitor's own list and extras. */
function addressFor() {
  const q = new URLSearchParams();
  const m = barMode();
  q.set("mode", m);
  if (m === "time") q.set("duration", String(state.duration));
  if (m === "words") q.set("words", String(state.words));
  if (m === "quote") q.set("quote", state.quote);
  if (m === "dialogue") q.set("dialogue", state.dialogue);
  if (m === "dictionary") q.set("dictionary", state.dictionary);
  if (WORD_STREAM_MODES.has(m) && state.language) q.set("lang", state.language);
  if (m === "time" || m === "words") {
    const x = extrasNow();
    q.set("punctuation", x.punctuation ? "1" : "0");
    q.set("numbers", x.numbers ? "1" : "0");
  }
  /* The test modifiers in force, when there are any (engine/modifiers.js,
     encodeMods): ?mods=backward.mirror. */
  const mods = encodeMods(modsNow());
  if (mods) q.set("mods", mods);
  return `${location.pathname}?${q.toString()}${location.hash}`;
}
/* What Pin keeps, and what Recent records (release 43, engine/pins.js):
   the address of what this page is typing and its name. A test the
   bar describes is its address as addressFor() writes it, with its
   word list named; anything else (a lesson, a drill, a challenge, a
   book at its page, a ranked run, dictation, endurance, a text of your
   own) is the address it was opened with, which already says all of
   it. A duel is one run between two people, and is not kept, nor is a
   bracket's duel or a relay's part (release 68). */
function pinTarget() {
  if (duelParam || bracketParam || relayParam || openParam || dailyDuelParam || liveParam || soloParam) return null;
  /* The daily text (release 59): its own address, which brings the day's
     words back, and its name. */
  if (state._dailyText && params.has("daily")) return { url: "/practice/" + location.search, label: state._dailyLabel || "Daily text" };
  /* The weekly hour's text (release 63): its address, which types it
     again while the hour is open. */
  if (state._hourText && params.has("hour")) return { url: "/practice/" + location.search, label: HOUR_LABEL };
  const special = params.get("dictation") === "1" || params.get("endurance") === "1";
  const plain = plainTest() && !special;
  /* The practice page's address, from the home page too, so a test
     pinned on either is one pin. */
  const url = "/practice/" + (plain ? "?" + addressFor().split("#")[0].split("?")[1] : location.search);
  let label = testLabel(), said = "";
  /* A drill is named by its id, which is its name in words. */
  if (state.drillId && !state.lessonId) label = `Drill: ${String(state.drillId).replace(/-/g, " ")}`;
  if (plain && WORD_STREAM_MODES.has(barMode())) {
    const sel = document.getElementById("tt-wordlist");
    const name = sel && sel.value === state.language && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "";
    if (name) label += `, ${name}`;
    /* What Share says of a mix: its lists, never the name you gave it. */
    if (isMix(state.language)) said = `${testLabel()}, ${mixName(state.language, { given: false })}`;
  }
  if (rankedParam) label = `Ranked: ${label}`;
  else if (params.get("dictation") === "1") label = `Dictation: ${label}`;
  else if (params.get("endurance") === "1") label = `Endurance: ${label}`;
  return said ? { url, label, said } : { url, label };
}
/* Keep these settings, on the line of a test link (release 228;
   pages/test-link.js): the link's test becomes the visitor's own, as if
   chosen in the bar: the mode and its length are the test the page opens
   on next, and the word list, punctuation, numbers and modifiers are
   stored in the profile. Nothing was stored until this press. */
function keepAddressTest() {
  const m = barMode();
  remembered = { m, d: state.duration, w: state.words, q: state.quote, dl: state.dialogue, xl: state.dictionary };
  const x = extrasNow();
  const ok = updateActive((p) => {
    p.settings = p.settings || {};
    if (WORD_STREAM_MODES.has(m) && state.language) p.settings.language = state.language;
    if (m === "time" || m === "words") { p.settings.punctuation = !!x.punctuation; p.settings.numbers = !!x.numbers; }
    return p;
  });
  urlExtras.punctuation = null;
  urlExtras.numbers = null;
  if (urlMods) { writeWholeSet(urlMods); urlMods = null; }
  writeFirstTest();
  return ok !== false;
}
/* Recent is written when the run ends, or the page moves on to another
   test or away, never on the key that begins it: writing it reads the
   profile, which is too slow for that key. */
let startedPending = false;
function flushStarted() {
  if (!startedPending) return;
  startedPending = false;
  try { noteStarted(pinTarget()); } catch {}
}
window.addEventListener("pagehide", flushStarted);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushStarted(); });
/* Put the current test in the address, and nothing left over. */
function rewriteAddress() {
  /* A choice: a test link's line goes with the link (pages/test-link.js). */
  syncTestLink({ choice: true });
  [...params.keys()].forEach((k) => params.delete(k));
  try { history.replaceState(history.state, "", addressFor()); } catch {}
  new URLSearchParams(location.search).forEach((v, k) => params.set(k, v));
}

/* Draw the bar from `state`. */
function syncModeBar() {
  wireWordlistPicker();
  syncWordlistPicker();
  if (!modeBar || !testBar) return;
  const plain = plainTest();
  /* An endless run (release 182) has a bar of its own: its name, its
     choice and Options (syncSeqBar). */
  const ownSeq = seqTest(), ownQuiz = quizTest(), ownPuzzle = puzzleBarTest();
  const own = ownSeq || ownQuiz || ownPuzzle;
  testBar.dataset.plain = plain || own ? "true" : "false";
  const m = barMode();
  modeBar.dataset.mode = plain ? m : ownSeq ? "seq" : ownQuiz ? "quiz" : ownPuzzle ? "puzzle" : "";
  if (ownSeq) syncSeqBar();
  if (ownQuiz) syncQuizBar();
  /* Options is there for a mode that has choices under it (release 184);
     the rest of the puzzle modes have the mode button alone. */
  const optGroup = modeBar.querySelector(".mode-bar__options");
  if (optGroup) optGroup.hidden = ownPuzzle && state.mode !== "math" && state.mode !== "morse" && state.mode !== "numpad";
  if (ownPuzzle) syncPuzzleBar();
  /* The Mode row in the phone's sheet names a test too (release 187). */
  if (plain) {
    const nmRow = modePanel && modePanel.querySelector(`[data-mode-row="${m}"]`);
    const nm = nmRow ? nmRow.textContent.trim() : (PRACTICE_NAMES[m] || m);
    const pickName = document.getElementById("tt-mode-pick-name");
    if (pickName) pickName.textContent = nm;
    if (modePickBtn) modePickBtn.setAttribute("aria-label", `Mode: ${nm}. Every mode`);
    for (const a of document.querySelectorAll("[data-mode-row]")) {
      if (a.dataset.modeRow === m) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    }
  }
  const check = (attr, val) => {
    const opts = modeBar.querySelectorAll(`[role="radio"][${attr}]`);
    let hit = null;
    opts.forEach((o) => {
      const on = plain && o.getAttribute(attr) === String(val);
      o.setAttribute("aria-checked", on ? "true" : "false");
      o.tabIndex = on ? 0 : -1;
      if (on) hit = o;
    });
    if (!hit && opts.length) opts[0].tabIndex = 0;
    return hit;
  };
  const durHit = check("data-duration", state.duration);
  const wordsHit = check("data-words", state.words);
  check("data-quote", state.quote);
  check("data-dialogue", state.dialogue);
  check("data-dictionary", state.dictionary);
  const custom = (kind, hit, val) => {
    const inp = modeBar.querySelector(`.mode-bar__custom[data-custom="${kind}"]`);
    if (!inp || document.activeElement === inp) return;
    const active = plain && !hit;
    inp.value = active ? String(val) : "";
    inp.dataset.active = active ? "true" : "false";
  };
  custom("duration", durHit, state.duration);
  custom("words", wordsHit, state.words);
  syncDecorButtons();
  syncTapeControls();
  syncRulesButton();
  paintModsButton(modsNow());
  /* The phone's mode label, whole, and its short form for the
     narrowest phones (release 80, H.6; the inline script under the bar
     fits it). A test with no modes to choose says Options, behind the
     sliders. */
  const sum = document.getElementById("tt-mode-summary-text");
  if (sum) {
    const full = plain ? summaryLabel() : ownSeq ? seqPill() : ownQuiz ? quizPill() : ownPuzzle ? puzzlePill() : "Options";
    sum.dataset.full = full;
    sum.dataset.short = plain ? summaryShort() : own ? seqModeName() : full;
    if (window.ttFitSummary) window.ttFitSummary(); else sum.textContent = full;
  }
  /* A ranked run uses the default settings whatever these say. */
  const mods = document.getElementById("tt-mods");
  if (mods) mods.hidden = !!(ranked || rankedParam);
}

/* ── An endless run in the bar (release 182; art/more-modes/plan.md,
   decisions 5, 8, 12 and 14) ───────────────────────────────────────
   The bar's first button names the run and opens the panel of every
   mode (shell/mode-pick.njk); then its one choice, where it has one
   (shown or from memory, forward or backward); then Options, which
   names its rule (Stop on error or Sudden death, in Test rules) and
   holds Ghost of your best. Each choice rewrites the address in place
   and starts the run again. */
var modePickBtn = document.getElementById("tt-mode-pick");
var modePanel = document.getElementById("tt-mode-panel");
/* The mode's name, as the panel of every mode has it: "Pi". */
function seqModeName() {
  const row = modePanel && modePanel.querySelector(`[data-mode-row="${state.mode}"]`);
  return row ? row.textContent.trim() : (PRACTICE_NAMES[state.mode] || state.mode);
}
/* "Pi · Shown", "Pi · Memory", "Count up". */
function seqPill() { return seqChoice ? pillText(seqChoice.seq, seqModeName()) : seqModeName(); }
function seqGhostOn() { return (((getActive() || profile).preferences) || {}).seqGhost !== false; }
function syncSeqBar() {
  const name = document.getElementById("tt-mode-pick-name");
  if (name) name.textContent = seqModeName();
  if (modePickBtn) modePickBtn.setAttribute("aria-label", `Mode: ${seqModeName()}. Every mode`);
  for (const a of document.querySelectorAll("[data-mode-row]")) {
    if (a.dataset.modeRow === state.mode) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }
  const words = variantWords(state.mode);
  const box = document.getElementById("tt-seq-choice");
  if (box) box.hidden = !words;
  if (words && box) {
    const m = modeOfSeq(seqChoice.seq) || {};
    const on = !!(m.memory || m.back);
    const lab = document.getElementById("tt-mb-variant");
    if (lab) lab.textContent = words.label;
    for (const b of box.querySelectorAll("[data-variant]")) {
      const mine = (b.dataset.variant === "1") === on;
      b.textContent = b.dataset.variant === "1" ? words.on : words.off;
      b.setAttribute("aria-checked", mine ? "true" : "false");
      b.tabIndex = mine ? 0 : -1;
    }
  }
  const ruleWord = SEQ_RULE_WORDS[seqChoice.rule] || SEQ_RULE_WORDS.stop;
  const rv = document.getElementById("tt-options-rule");
  if (rv) rv.textContent = ruleWord;
  const ghost = document.getElementById("tt-seq-ghost");
  if (ghost) ghost.setAttribute("aria-checked", seqGhostOn() ? "true" : "false");
}
/* A choice: the variant, the rule, or another endless mode. */
async function chooseSeq(change, { viaKeyboard = false } = {}) {
  flushStarted();
  const keep = viaKeyboard ? document.activeElement : null;
  const mode = change.mode || state.mode;
  const was = seqChoice ? modeOfSeq(seqChoice.seq) || {} : {};
  const v = change.variant != null ? change.variant : change.mode ? false : !!(was.memory || was.back);
  const kind = variantOf(mode);
  const seq = seqOfMode(mode, { memory: v && kind === "memory", back: v && kind === "back" });
  if (!seq) return;
  setTextAside();
  const rule = change.rule || (seqChoice && seqChoice.rule) || "stop";
  activeChallenge = null;
  challengeId = null;
  state.lessonId = null;
  state._reviewAfter = null;
  state.drillId = null;
  state.bookSlug = null;
  state.customId = null;
  state.mode = mode;
  seqChoice = { mode, seq, rule };
  Analytics.modeSelected({ mode });
  closeModePanel(false);
  await closeModeSheet();
  syncTestLink({ choice: true });
  [...params.keys()].forEach((k) => params.delete(k));
  try { history.replaceState(history.state, "", `${location.pathname}${seqAddress(seq, rule).slice("/practice/".length)}${location.hash}`); } catch {}
  new URLSearchParams(location.search).forEach((val, k) => params.set(k, val));
  syncModeBar();
  const mine = await boot();
  if (mine && keep && keep.isConnected && document.contains(keep)) keep.focus({ preventScroll: true });
}
async function bootEndless(turn) {
  /* The engine is set aside, and the first paint's words with it. */
  window.__ttBooted = true;
  if (typeof window.__ttEarlyStop === "function") { try { window.__ttEarlyStop(); } catch {} }
  window.__ttEarlyStop = null;
  if (engine) engine.destroy();
  dropResultsReplay();
  resultsEl.hidden = true;
  resultsEl.innerHTML = "";
  if (!endlessRun) {
    endlessLoading = endlessLoading || import("./endless-mode.js").then((m) => m.createEndless({ resultsEl, stage }));
    try { endlessRun = await endlessLoading; } catch (err) {
      console.error(err);
      endlessLoading = null;
      clearTimeout(slowTimer);
      hintEl.textContent = "This did not load. Check your connection and reload the page.";
      return;
    }
  }
  if (turn !== bootTurn || !seqTest()) return;
  textIsHere();
  if (quizRun && quizRun.active) quizRun.stop();
  if (puzzle) puzzle.start(null);
  stage.dataset.mode = "seq";
  const heading = document.getElementById("tt-heading");
  if (heading) heading.textContent = seqPill();
  if (document.body.dataset.page !== "home") document.title = `${seqPill()} | GuerillaType`;
  endlessRun.start({ seq: seqChoice.seq, rule: seqChoice.rule, ghost: seqGhostOn() });
  renderBackLink();
}
function openModePanel() {
  if (!modePanel || !modePickBtn || !modePanel.hidden) return;
  closeOptions(false);
  modePanel.hidden = false;
  modePickBtn.setAttribute("aria-expanded", "true");
  const here = modePanel.querySelector('[aria-current="true"]') || modePanel.querySelector("a");
  if (here) here.focus({ preventScroll: true });
}
function closeModePanel(returnFocus) {
  if (!modePanel || modePanel.hidden) return;
  modePanel.hidden = true;
  if (modePickBtn) modePickBtn.setAttribute("aria-expanded", "false");
  if (returnFocus && modePickBtn) modePickBtn.focus({ preventScroll: true });
}
if (modePickBtn && modePanel) {
  /* In the phone's sheet the row opens the sheet's Mode page (release
     189); the panel under the row is for a computer's bar. */
  modePickBtn.addEventListener("click", () => {
    if (sheet && sheet.open && sheet.contains(modePickBtn)) { openModePage(); return; }
    if (modePanel.hidden) openModePanel(); else closeModePanel(false);
  });
  const group = modePickBtn.parentNode;
  /* The keyboard (release 193): Down or Up on the button opens the list
     at the current mode; in the list Up and Down move a row, Left and
     Right go to the nearest row of the other column, Home and End to the
     first and the last, Enter or Space chooses, and Escape closes it,
     back on the button. */
  const panelLinks = () => [...modePanel.querySelectorAll("a")];
  group.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target === modePickBtn) {
      if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || (sheet && sheet.open && sheet.contains(modePickBtn))) return;
      e.preventDefault(); e.stopPropagation();
      if (modePanel.hidden) openModePanel();
      else (modePanel.querySelector('[aria-current="true"]') || panelLinks()[0])?.focus({ preventScroll: false });
      return;
    }
    if (modePanel.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeModePanel(true); return; }
    const links = panelLinks();
    const i = links.indexOf(e.target);
    if (i < 0) return;
    let next = null;
    if (e.key === "ArrowDown") next = links[(i + 1) % links.length];
    else if (e.key === "ArrowUp") next = links[(i - 1 + links.length) % links.length];
    else if (e.key === "Home") next = links[0];
    else if (e.key === "End") next = links[links.length - 1];
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const at = e.target.getBoundingClientRect();
      const other = links.filter((a) => { const r = a.getBoundingClientRect(); return e.key === "ArrowRight" ? r.left > at.right - 1 : r.right < at.left + 1; });
      next = other.sort((a, b) => Math.abs(a.getBoundingClientRect().top - at.top) - Math.abs(b.getBoundingClientRect().top - at.top))[0] || null;
      if (!next) { e.preventDefault(); e.stopPropagation(); return; }
    } else if (e.key === " ") { e.preventDefault(); e.stopPropagation(); e.target.click(); return; }
    if (!next) return;
    e.preventDefault(); e.stopPropagation();
    next.focus();
  });
  group.addEventListener("focusout", (e) => { if (e.relatedTarget && !group.contains(e.relatedTarget)) closeModePanel(false); });
  document.addEventListener("pointerdown", (e) => { if (!modePanel.hidden && !group.contains(e.target)) closeModePanel(false); });
  /* A row of a mode this page types (a test, or an endless run) starts
     it here at once; any other row opens its address. A press with a
     modifier key opens it as a link does. */
  modePanel.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-mode-row]");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.dataset.modeRow;
    const viaKeyboard = e.detail === 0;
    const here = isSeqMode(id) || isQuizMode(id) || PLAIN_MODES.has(id);
    if (!here) return;
    e.preventDefault();
    /* From the keyboard, focus goes back to the button first, so it is
       where it stays once the new test has started. */
    closeModePanel(viaKeyboard);
    if (isSeqMode(id)) { chooseSeq({ mode: id }, { viaKeyboard }); return; }
    if (isQuizMode(id)) { chooseQuiz({ mode: id }, { viaKeyboard }); return; }
    /* The test already on: the list closes, and the test stays as it is. */
    if (id === barMode() && plainTest()) return;
    applyChoice({ mode: id }, { viaKeyboard });
  });
}
/* A row of the sheet's Mode page. Release 189 (the owner's report of
   November 28, 2026, "choosing does nothing", on his iPhone): each row
   is a button with its own handler, not a link caught by a handler on a
   list, and the document's pointerdown and the group's focusout, which
   close the panel in the bar, do not see it, because the page is not in
   the group. A row chooses its mode by the functions the panel's rows
   use; a mode this page does not type opens its address once the sheet
   has closed. */
async function chooseModeRow(id, href, viaKeyboard) {
  if (isSeqMode(id)) return chooseSeq({ mode: id }, { viaKeyboard });
  if (isQuizMode(id)) return chooseQuiz({ mode: id }, { viaKeyboard });
  if (PLAIN_MODES.has(id)) return applyChoice({ mode: id }, { viaKeyboard });
  /* Before the sheet has closed: closing waits for the history to settle,
     a moment in which the old test was on the screen and took a key. */
  if (href) holdForLeaving();
  await closeModeSheet();
  if (href) location.assign(href);
}
document.getElementById("tt-mode-page-list")?.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-mode-row]");
  if (!b) return;
  chooseModeRow(b.dataset.modeRow, b.dataset.href, e.detail === 0);
});
/* ── A quiz in the bar (release 183; art/more-modes/plan.md, board C) ──
   The mode button, then what the quiz asks and its length, each
   rewriting the address in place; Word chain has the button alone, and
   Word ladder (release 263) its choice of ladder and no length. */
const QUIZ_LENGTH_WORDS = { q10: "10", q20: "20", t60: "1 min", t120: "2 min" };
function quizPill() {
  const name = seqModeName();
  return quizChoice && quizChoice.length ? `${name} · ${QUIZ_LENGTH_WORDS[quizChoice.length] || quizChoice.length}` : name;
}
function syncQuizBar() {
  const name = document.getElementById("tt-mode-pick-name");
  if (name) name.textContent = seqModeName();
  if (modePickBtn) modePickBtn.setAttribute("aria-label", `Mode: ${seqModeName()}. Every mode`);
  for (const a of document.querySelectorAll("[data-mode-row]")) {
    if (a.dataset.modeRow === state.mode) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }
  const mark = (sel, attr, val) => {
    for (const b of modeBar.querySelectorAll(sel)) {
      const on = b.getAttribute(attr) === val;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    }
  };
  for (const c of modeBar.querySelectorAll('.mode-bar__cluster[data-quiz]')) c.hidden = c.dataset.quiz !== state.mode;
  const lens = document.getElementById("tt-quiz-lengths");
  if (lens) lens.hidden = !hasLength(state.mode);
  mark(`[data-quiz="${state.mode}"] [data-quiz-pick]`, "data-quiz-pick", quizChoice.pick);
  mark("#tt-quiz-lengths [data-quiz-length]", "data-quiz-length", quizChoice.length);
}
async function chooseQuiz(change, { viaKeyboard = false } = {}) {
  flushStarted();
  const keep = viaKeyboard ? document.activeElement : null;
  const mode = change.mode || state.mode;
  if (!isQuizMode(mode)) return;
  setTextAside();
  const same = !change.mode && quizChoice && quizChoice.mode === mode;
  const pick = change.pick || (same ? quizChoice.pick : "");
  const length = change.length || (same || (quizChoice && hasLength(mode)) ? (quizChoice && quizChoice.length) || "" : "");
  activeChallenge = null;
  challengeId = null;
  state.lessonId = null;
  state._reviewAfter = null;
  state.drillId = null;
  state.bookSlug = null;
  state.customId = null;
  state.mode = mode;
  const url = quizAddress(mode, pick, length);
  quizChoice = quizChoicesFromParams(new URL(url, location.origin).searchParams);
  Analytics.modeSelected({ mode });
  closeModePanel(false);
  await closeModeSheet();
  syncTestLink({ choice: true });
  [...params.keys()].forEach((k) => params.delete(k));
  try { history.replaceState(history.state, "", `${location.pathname}${url.slice("/practice/".length)}${location.hash}`); } catch {}
  new URLSearchParams(location.search).forEach((val, k) => params.set(k, val));
  syncModeBar();
  const mine = await boot();
  if (mine && keep && keep.isConnected && document.contains(keep)) keep.focus({ preventScroll: true });
}
async function bootQuiz(turn) {
  window.__ttBooted = true;
  if (typeof window.__ttEarlyStop === "function") { try { window.__ttEarlyStop(); } catch {} }
  window.__ttEarlyStop = null;
  if (engine) engine.destroy();
  dropResultsReplay();
  resultsEl.hidden = true;
  resultsEl.innerHTML = "";
  if (!quizRun) {
    quizLoading = quizLoading || import("./quiz-mode.js").then((m) => m.createQuizRun({ resultsEl, stage }));
    try { quizRun = await quizLoading; } catch (err) {
      console.error(err);
      quizLoading = null;
      clearTimeout(slowTimer);
      hintEl.textContent = "This did not load. Check your connection and reload the page.";
      return;
    }
  }
  if (turn !== bootTurn || !quizTest()) return;
  textIsHere();
  if (endlessRun && endlessRun.active) endlessRun.stop();
  if (puzzle) puzzle.start(null);
  stage.dataset.mode = "quiz";
  const heading = document.getElementById("tt-heading");
  if (heading) heading.textContent = quizPill();
  if (document.body.dataset.page !== "home") document.title = `${quizPill()} | GuerillaType`;
  quizRun.start(quizChoice);
  renderBackLink();
}
document.getElementById("tt-seq-ghost")?.addEventListener("click", () => {
  const on = !seqGhostOn();
  updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.seqGhost = on; return p; });
  syncSeqBar();
  if (endlessRun && endlessRun.active && !endlessRun.running) { closeOptions(false); boot(); }
});

/* ── Mental math and Morse code in the bar (release 184;
   art/more-modes/plan.md, decisions 6, 14 and 19) ───────────────────
   The mode button names the mode (every puzzle mode has it; Back to more
   modes is gone), and Mental math and Morse code have their choices
   beside it: the operations and the seconds, or what the code is for
   and how it is shown or played, the rest under Options (puzzles/
   puzzle-bar.js). Each choice rewrites the address in place, naming only
   what differs from the start, and starts the run again. The choices of
   mental math are kept in preferences.mentalMath, as the form on
   /modes/ keeps them (pages/modes-math.js), and an address with none of
   its names takes them. A run with no operation chosen is refused. */
var mathNone = false;
const MATH_NONE = "Choose at least one operation, then start again.";
function puzzleBarTest() {
  if (!isPuzzleMode(state.mode) || LONG_PD_MODES.has(state.mode)) return false;
  if (ranked || rankedParam || activeChallenge || challengeId) return false;
  return !(state.lessonId != null || state.drillId || state.bookSlug || state.customId);
}
/* The choices in force: the address's, less every operation if the bar
   has turned them all off. */
function mathNow() {
  const c = mathFromParams(params);
  if (mathNone) c.ops = [];
  return c;
}
function puzzlePill() {
  const name = seqModeName();
  return state.mode === "math" ? mathPill(name, mathNow()) : state.mode === "numpad" ? padPill(name, padFromParams(params)) : name;
}
function keepMath(c) {
  try {
    updateActive((p) => {
      p.preferences = p.preferences || {};
      p.preferences.mentalMath = normalChoices({ ops: c.ops, size: c.size, neg: c.neg, len: c.len });
      return p;
    });
  } catch { /* the run starts all the same */ }
}
/* An address for mental math with none of its names takes the last
   choices kept, and says so in the address, as a choice does. */
function takeKeptMath() {
  if (state.mode !== "math" || hasMathChoices(params) || !puzzleBarTest()) return;
  const kept = keptMath(getActive() || profile);
  if (!kept) return;
  const url = new URL(mathAddress(kept), location.origin);
  for (const [k, v] of url.searchParams) if (k !== "mode") params.append(k, v);
  const q = new URLSearchParams(params);
  try { history.replaceState(history.state, "", `${location.pathname}?${q}${location.hash}`); } catch {}
}
function markGroup(sel, attr, val) {
  const bs = [...modeBar.querySelectorAll(sel)];
  const hit = bs.some((b) => b.getAttribute(attr) === val);
  bs.forEach((b, i) => {
    const on = hit ? b.getAttribute(attr) === val : false;
    b.setAttribute("aria-checked", on ? "true" : "false");
    b.tabIndex = on || (!hit && i === 0) ? 0 : -1;
  });
}
function syncPuzzleBar() {
  const name = document.getElementById("tt-mode-pick-name");
  if (name) name.textContent = seqModeName();
  if (modePickBtn) modePickBtn.setAttribute("aria-label", `Mode: ${seqModeName()}. Every mode`);
  for (const a of document.querySelectorAll("[data-mode-row]")) {
    if (a.dataset.modeRow === state.mode) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }
  for (const n of modeBar.querySelectorAll("[data-puzzle]")) n.hidden = n.dataset.puzzle !== state.mode;
  let word = "";
  if (state.mode === "math") {
    const c = mathNow();
    for (const b of modeBar.querySelectorAll("[data-math-op]")) b.setAttribute("aria-checked", c.ops.includes(b.dataset.mathOp) ? "true" : "false");
    if (c.len[0] === "t") lastSeconds = c.len;
    markGroup("[data-math-secs]", "data-math-secs", c.len);
    const size = document.getElementById("tt-math-size"), neg = document.getElementById("tt-math-neg"), count = document.getElementById("tt-math-count");
    if (size) size.value = String(c.size);
    if (neg) neg.setAttribute("aria-checked", c.neg ? "true" : "false");
    if (count) count.value = c.len[0] === "n" ? c.len : "";
    word = mathOptionsWord(c);
  } else if (state.mode === "morse") {
    const c = morseFromParams(params);
    markGroup("[data-morse-what]", "data-morse-what", c.morse);
    markGroup("[data-morse-how]", "data-morse-how", c.how);
    const speed = document.getElementById("tt-morse-speed");
    if (speed) speed.value = String(c.speed);
    word = morseOptionsWord(c);
  } else if (state.mode === "numpad") {
    const c = padFromParams(params);
    markGroup("[data-pad-figures]", "data-pad-figures", c.figures);
    if (c.len[0] === "t") lastPadTime = c.len;
    markGroup("[data-pad-time]", "data-pad-time", c.len);
    const count = document.getElementById("tt-pad-count");
    if (count) count.value = c.len[0] === "n" ? c.len : "";
    word = padOptionsWord(c);
  }
  const ow = document.getElementById("tt-options-puzzle");
  if (ow) ow.textContent = word;
}
/* A choice: the operations (which may be none), the seconds, the size,
   below zero, a length in problems; or Morse code's. The phone's sheet
   stays open for the choices that go together (the operations, and
   what Options holds), and closes for the rest, as a choice does. */
async function choosePuzzle(change, { viaKeyboard = false, keepSheet = false } = {}) {
  if (!puzzleBarTest() || (state.mode !== "math" && state.mode !== "morse" && state.mode !== "numpad")) return;
  flushStarted();
  const keep = viaKeyboard ? document.activeElement : null;
  let url;
  if (state.mode === "math") {
    const c = { ...mathNow(), ...change };
    mathNone = !c.ops.length;
    if (!mathNone) keepMath(c);
    url = mathAddress(c);
  } else if (state.mode === "numpad") {
    url = padAddress({ ...padFromParams(params), ...change });
  } else {
    url = morseAddress({ ...morseFromParams(params), ...change });
  }
  closeModePanel(false);
  if (!keepSheet) await closeModeSheet();
  syncTestLink({ choice: true });
  [...params.keys()].forEach((k) => params.delete(k));
  try { history.replaceState(history.state, "", `${location.pathname}${url.slice("/practice/".length)}${location.hash}`); } catch {}
  new URLSearchParams(location.search).forEach((val, k) => params.append(k, val));
  syncModeBar();
  optionsHold = true;
  let mine = false;
  try { mine = await boot(); } finally { optionsHold = false; }
  if (mine && !mathNone && keep && keep.isConnected && document.contains(keep)) keep.focus({ preventScroll: true });
}
function choosePuzzleOption(b, viaKeyboard) {
  const d = b.dataset;
  if (d.mathOp) {
    const on = b.getAttribute("aria-checked") !== "true";
    choosePuzzle({ ops: toggleOp(mathNow().ops, d.mathOp, on) }, { viaKeyboard, keepSheet: true });
  } else if (d.mathSecs) choosePuzzle({ len: d.mathSecs }, { viaKeyboard });
  else if (b.id === "tt-math-neg") choosePuzzle({ neg: b.getAttribute("aria-checked") !== "true" }, { viaKeyboard, keepSheet: true });
  else if (d.morseWhat) choosePuzzle({ morse: d.morseWhat }, { viaKeyboard });
  else if (d.morseHow) choosePuzzle({ how: d.morseHow }, { viaKeyboard });
  else if (d.padFigures) choosePuzzle({ figures: d.padFigures }, { viaKeyboard });
  else if (d.padTime) choosePuzzle({ len: d.padTime }, { viaKeyboard });
}
/* What Options holds is chosen from a list. */
document.getElementById("tt-math-size")?.addEventListener("change", (e) => choosePuzzle({ size: Number(e.target.value) }, { keepSheet: true }));
document.getElementById("tt-math-count")?.addEventListener("change", (e) => {
  /* A length in problems takes the place of the seconds; none puts back
     the seconds the bar had, or the start's. */
  choosePuzzle({ len: e.target.value || lastSeconds }, { keepSheet: true });
});
document.getElementById("tt-morse-speed")?.addEventListener("change", (e) => choosePuzzle({ speed: Number(e.target.value) }, { keepSheet: true }));
var lastSeconds = "t60";
/* Number pad's length in figures takes the place of the time; none puts
   back the time the bar had (release 217). */
document.getElementById("tt-pad-count")?.addEventListener("change", (e) => choosePuzzle({ len: e.target.value || lastPadTime }, { keepSheet: true }));
var lastPadTime = "t60";
/* A run with no operation chosen is not started: the text is gone, a
   plain line says what to do, and focus goes to the first operation. */
function refuseRun() {
  if (engine) engine.destroy();
  dropResultsReplay();
  resultsEl.hidden = true;
  resultsEl.innerHTML = "";
  if (puzzle) puzzle.start(null);
  textEl.replaceChildren();
  for (const id of ["tt-puzzle-prompt", "tt-puzzle-label"]) { const n = document.getElementById(id); if (n) n.textContent = ""; }
  const first = modeBar.querySelector('[data-math-op]');
  if (first && first.offsetParent) first.focus({ preventScroll: true });
}

/* A choice from the bar or the sheet. `change` holds what changed:
   mode, duration, words, quote or language. */
async function applyChoice(change, { viaKeyboard = false } = {}) {
  flushStarted();
  endWordPractice();
  setTextAside();
  const keep = viaKeyboard ? document.activeElement : null;
  // Whatever the page was showing, it is now a plain test.
  activeChallenge = null;
  challengeId = null;
  state.lessonId = null;
  state._reviewAfter = null;
  state.drillId = null;
  state.bookSlug = null;
  state.customId = null;
  state._repeatTarget = null;
  state._oneShotText = null;
  state.quoteTag = "";
  if (state.mode === "tape") state.mode = "time";
  if (state.mode === "tape-zen") state.mode = "zen";
  if (change.mode) { state.mode = change.mode; Analytics.modeSelected({ mode: state.mode }); }
  if (change.duration) { state.duration = change.duration; Analytics.variantSelected({ kind: "duration", value: state.duration }); }
  if (change.words) { state.words = change.words; Analytics.variantSelected({ kind: "words", value: state.words }); }
  if (change.quote) { state.quote = change.quote; Analytics.variantSelected({ kind: "quote", value: state.quote }); }
  if (change.dialogue) { state.dialogue = change.dialogue; Analytics.variantSelected({ kind: "dialogue", value: state.dialogue }); }
  if (change.dictionary) { state.dictionary = change.dictionary; Analytics.variantSelected({ kind: "dictionary", value: state.dictionary }); }
  if (change.language) {
    state.language = change.language;
    Analytics.sourceSelected({ lang: state.language, mode: state.mode });
    // Remembered like the rest of the choice: the profile's word list.
    updateActive((p) => { p.settings = p.settings || {}; p.settings.language = state.language; return p; });
  }
  if (!QUOTE_LENGTHS.has(state.quote)) state.quote = "medium";
  document.body.classList.toggle("is-corpus-mode", CORPUS_MODES.has(state.mode));
  // The address, and nothing left over from the test before it.
  await closeModeSheet();
  rewriteAddress();
  remembered = { m: barMode(), d: state.duration, w: state.words, q: state.quote, dl: state.dialogue, xl: state.dictionary };
  writeFirstTest();
  syncModeBar();
  resultsEl.hidden = true;
  const mine = await boot();
  if (mine && keep && keep.isConnected && document.contains(keep)) keep.focus({ preventScroll: true });
}

/* Roving focus inside a group: the arrows, Home and End. */
function moveInGroup(e) {
  const group = e.target.closest(".mode-bar__group");
  if (!group) return;
  const opts = [...group.querySelectorAll(".mode-bar__opt")];
  const i = opts.indexOf(e.target);
  if (i < 0) return;
  let j = null;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % opts.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + opts.length) % opts.length;
  else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = opts.length - 1;
  if (j == null) return;
  e.preventDefault();
  const next = opts[j];
  if (next.getAttribute("role") === "radio") {
    // A radio group chooses as it moves; focus goes first, so it is
    // where focus returns once the new test has started.
    next.focus();
    chooseOption(next, true);
  } else {
    opts.forEach((o) => { o.tabIndex = o === next ? 0 : -1; });
    next.focus();
  }
}

function chooseOption(btn, viaKeyboard) {
  const d = btn.dataset;
  /* A quiz's choices (release 183). */
  if (d.quizPick) { chooseQuiz({ pick: d.quizPick }, { viaKeyboard }); return; }
  if (d.quizLength) { chooseQuiz({ length: d.quizLength }, { viaKeyboard }); return; }
  /* An endless run's choice (release 182). */
  if (d.variant != null) { chooseSeq({ variant: d.variant === "1" }, { viaKeyboard }); return; }
  if (d.duration) { applyChoice({ duration: parseInt(d.duration, 10) }, { viaKeyboard }); return; }
  if (d.words) { applyChoice({ words: parseInt(d.words, 10) }, { viaKeyboard }); return; }
  if (d.quote) { applyChoice({ quote: d.quote }, { viaKeyboard }); return; }
  if (d.dialogue) { applyChoice({ dialogue: d.dialogue }, { viaKeyboard }); return; }
  if (d.dictionary) applyChoice({ dictionary: d.dictionary }, { viaKeyboard });
}

function bindModeBar() {
  if (!modeBar || modeBar.dataset.wired) return;
  modeBar.dataset.wired = "1";
  modeBar.addEventListener("click", (e) => {
    // e.detail is 0 for a click made with Enter or Space.
    const viaKeyboard = e.detail === 0;
    if (e.target.closest("#tt-options")) { toggleOptions(); return; }
    const decor = e.target.closest("#tt-punct, #tt-nums");
    /* Focus stays on the switch, so the other one can be set too. */
    if (decor) {
      /* The new test takes the keyboard for a moment as it is drawn;
         Options stays open through that. */
      optionsHold = true;
      Promise.resolve(window.ttToggleDecor(decor.id === "tt-punct" ? "punctuation" : "numbers", true)).finally(() => { optionsHold = false; });
      return;
    }
    /* A dialog takes the panel's place; focus comes back to Options
       (or, from the phone sheet, to the button that opens it). */
    if (e.target.closest("#tt-rules")) { closeOptions(false); openRules(optionsBtn, viaKeyboard); return; }
    if (e.target.closest("#tt-mods")) { closeOptions(false); openMods(optionsBtn, viaKeyboard); return; }
    if (e.target.closest("#tt-tags")) { closeOptions(false); openTags(optionsBtn, viaKeyboard); return; }
    /* Mental math's and Morse code's choices (release 184). */
    const pz = e.target.closest("[data-puzzle-opt]");
    if (pz) { choosePuzzleOption(pz, viaKeyboard); return; }
    const btn = e.target.closest(".mode-bar__opt[role='radio']");
    if (!btn) return;
    chooseOption(btn, viaKeyboard);
  });
  modeBar.addEventListener("keydown", (e) => {
    if (e.target.classList && e.target.classList.contains("mode-bar__opt")) moveInGroup(e);
  });
  /* The custom value: applied on Enter or when the field is left, kept
     within its limits; Escape puts back the value in use. Since release
     516 a time takes hours and minutes ("1h30m", "90m", "45s", "2h"), 0
     in either field starts zen, and a value that cannot be read says so
     in the line under the field, and is not applied (the owner,
     December 13, 2026). The line says what the field takes while it has
     focus. */
  modeBar.querySelectorAll(".mode-bar__custom").forEach((inp) => {
    const kind = inp.dataset.custom;
    const line = document.getElementById(`tt-custom-line-${kind}`);
    const say = (text, wrong) => {
      if (!line) return;
      line.textContent = text;
      line.hidden = !text;
      line.dataset.wrong = wrong ? "true" : "false";
      if (wrong) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid");
    };
    /* An error left behind when the field is left stays until the next
       key or press anywhere, then the value in use comes back. */
    let after = null;
    const clearAfter = () => { if (after) { document.removeEventListener("pointerdown", after, true); document.removeEventListener("keydown", after, true); after = null; } };
    const keepUntilNext = () => {
      clearAfter();
      after = (e) => {
        if (e.target === inp) return;
        clearAfter();
        say("", false);
        if (document.activeElement !== inp) { inp.value = ""; syncModeBar(); }
      };
      document.addEventListener("pointerdown", after, true);
      document.addEventListener("keydown", after, true);
    };
    const apply = (viaKeyboard) => {
      /* One rule for a custom length, shared with Custom in a menu
         (engine/custom-length.js). */
      const read = readCustomLength(kind, inp.value);
      if (!read) { say("", false); syncModeBar(); return true; }
      if (read.unread) { say(customLine(kind, read), true); return false; }
      say("", false);
      /* 0: zen, the site's endless practice, as the mode list opens it. */
      if (read.zen) { inp.value = ""; applyChoice({ mode: "zen" }, { viaKeyboard }); return true; }
      const v = read.value;
      const same = kind === "duration" ? state.duration === v && barMode() === "time" : state.words === v && barMode() === "words";
      if (same && plainTest()) { syncModeBar(); return true; }
      applyChoice(kind === "duration" ? { mode: "time", duration: v } : { mode: "words", words: v }, { viaKeyboard });
      return true;
    };
    inp.addEventListener("focus", () => { clearAfter(); if (inp.getAttribute("aria-invalid") !== "true") say(hintLine(kind), false); });
    inp.addEventListener("input", () => { if (inp.getAttribute("aria-invalid") === "true") say(hintLine(kind), false); });
    inp.addEventListener("keydown", (e) => {
      /* Enter on a value that cannot be read keeps the field, with the
         error under it. */
      if (e.key === "Enter") { e.preventDefault(); if (!apply(false)) { inp.select(); return; } inp.dataset.applied = "1"; inp.blur(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); inp.value = ""; say("", false); inp.blur(); }
    });
    inp.addEventListener("blur", () => {
      if (inp.dataset.applied) { delete inp.dataset.applied; say("", false); return; }
      if (!inp.value) { say("", false); syncModeBar(); return; }
      if (apply(true)) say("", false); else keepUntilNext();
    });
  });
}

/* Options (S5): the panel under its button. In the phone sheet the
   panel is always shown (test-bar.css) and the button is not there. */
const optionsBtn = document.getElementById("tt-options");
const optionsPanel = document.getElementById("tt-options-panel");
let optionsHold = false;
function closeOptions(returnFocus) {
  if (!optionsPanel || optionsPanel.hidden) return;
  optionsPanel.hidden = true;
  optionsBtn.setAttribute("aria-expanded", "false");
  if (returnFocus) optionsBtn.focus({ preventScroll: true });
}
function toggleOptions() {
  if (!optionsPanel || !optionsBtn) return;
  if (!optionsPanel.hidden) { closeOptions(false); return; }
  optionsPanel.hidden = false;
  optionsBtn.setAttribute("aria-expanded", "true");
}
if (optionsBtn && optionsPanel) {
  const group = optionsBtn.parentNode;
  group.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || optionsPanel.hidden || (sheet && sheet.open)) return;
    e.preventDefault(); e.stopPropagation();
    closeOptions(true);
  });
  /* Focus that leaves for the text (a key typed) or for anything else
     closes it; a native list that is open keeps the focus inside. */
  group.addEventListener("focusout", (e) => {
    if (!optionsHold && e.relatedTarget && !group.contains(e.relatedTarget)) closeOptions(false);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!optionsPanel.hidden && !group.contains(e.target)) closeOptions(false);
  });
}
/* What a dialog opened from the keyboard or the command line returns
   to: Options in the bar, or the phone's mode button. */
const barOpener = () => (optionsBtn && optionsBtn.offsetParent ? optionsBtn : summaryBtn && summaryBtn.offsetParent ? summaryBtn : null);

/* The word list: one native select. */
function wireWordlistPicker() {
  const sel = document.getElementById("tt-wordlist");
  if (!sel || sel.dataset.wired) return;
  sel.dataset.wired = "1";
  sel.addEventListener("change", () => {
    /* Find a list: put the menu back on the list in use, and open the
       search; the list it picks is chosen as if from the menu. */
    if (sel.selectedOptions[0] && sel.selectedOptions[0].hasAttribute("data-find")) {
      sel.value = state.language;
      /* No sheet opens another (plans/quiet.md, standard 6): the panel,
         or the phone's sheet, closes first. */
      closeOptions(false);
      closeModeSheet().then(() => import("./wordlist-find.js")).then(({ openFind }) => openFind((id) => {
        if (!id || id === state.language) return;
        if (!listOption(sel, id) && !sel.querySelector(`option[value="${CSS.escape(id)}"]`)) return;
        sel.value = id;
        closeOptions(false);
        applyChoice({ language: id });
      }, state.language));
      return;
    }
    if (!sel.value || sel.value === state.language) return;
    closeOptions(false);
    applyChoice({ language: sel.value });
  });
}

/* ── The phone sheet (decision 18) ─────────────────────────────────
   One button ("Time · 30 s") opens the same groups as large rows (on a
   phone, under 768 px, over the whole screen; pages/practice.css): the
   mode bar itself moves into the sheet, and back when it closes. It
   closes on a choice, on Escape (the dialog's own), on a swipe down,
   and on the phone's back gesture: opening it adds an entry to the
   history, so Back closes the sheet instead of leaving the page. */
const sheet = document.getElementById("tt-mode-sheet");
const sheetBody = document.getElementById("tt-mode-sheet-body");
const modeSlot = document.getElementById("tt-mode-slot");
const summaryBtn = document.getElementById("tt-mode-summary");
let sheetHistory = false;
let sheetClosed = null;
function openModeSheet() {
  if (!sheet || !modeBar || sheet.open) return;
  dropSheetPicture();
  sheetBody.appendChild(modeBar);
  sheet.showModal();
  summaryBtn && summaryBtn.setAttribute("aria-expanded", "true");
  try { history.pushState({ ttSheet: true }, "", location.href); sheetHistory = true; } catch { sheetHistory = false; }
  /* The Mode row is the sheet's first choice (release 187); a lesson, a
     book or a drill has no such row, and starts on its current test. */
  const first = (modePickBtn && modePickBtn.offsetParent ? modePickBtn : null) || modeBar.querySelector('[role="radio"][aria-checked="true"]') || modeBar.querySelector(".mode-bar__opt");
  if (first) first.focus();
}
/* A menu's Custom choice (the menus' contents, December 10, 2026):
   /practice/?mode=time&custom=duration, or mode=words&custom=words,
   opens the page with that length's own field ready to type in. Where
   the test's setup is a sheet (a phone), the sheet opens first, since
   the field lives in it. Nothing else reads the parameter. */
function readyCustomField() {
  const kind = params.get("custom");
  if (!modeBar || (kind !== "duration" && kind !== "words")) return;
  /* With a length, the test has begun at it (takeAskedLength). A length
     outside the limits is not applied, and the field is readied. */
  const inp = modeBar.querySelector(`.mode-bar__custom[data-custom="${kind}"]`);
  if (!inp) return;
  if (!inp.offsetParent && summaryBtn && summaryBtn.offsetParent) openModeSheet();
  if (inp.offsetParent) inp.focus({ preventScroll: true });
}
/* With a length (release 409: Custom in a menu takes the count there,
   /practice/?mode=time&custom=duration&length=45), the first test is of
   that length, as if it had been typed in this page's own field: it is
   kept as the person's own length and the address is rewritten. Before
   the first text is drawn, so it is drawn once: it used to be applied
   afterward, and a test already begun was replaced. */
function takeAskedLength() {
  /* The head has read a plain number already (partials/practice/
     early-data.njk), and the address is that test's own. */
  if (!window.__ttAskedLength) {
    const kind = params.get("custom");
    if ((kind !== "duration" && kind !== "words") || !params.has("length")) return;
    const asked = readCustomLength(kind, params.get("length"));
    if (!asked || !asked.ok) return;
    state.customId = null;
    /* 0 is zen (release 516), as the field reads it. */
    if (asked.zen) state.mode = "zen";
    else if (kind === "duration") { state.mode = "time"; state.duration = asked.value; }
    else { state.mode = "words"; state.words = asked.value; }
  }
  rewriteAddress();
  remembered = { m: barMode(), d: state.duration, w: state.words, q: state.quote, dl: state.dialogue, xl: state.dictionary };
}
/* After the first test is ready, which puts focus in the typing field:
   the field asked for takes it from there. */
if (params.get("custom")) {
  const t0 = Date.now();
  const wait = () => { if ((hintEl && hintEl.dataset.state === "ready") || Date.now() - t0 > 8000) setTimeout(readyCustomField, 80); else setTimeout(wait, 80); };
  wait();
}
/* The sheet's Mode page (release 189; Mode Picker Design, approved
   November 28, 2026): the first page slides left and the page of every
   mode slides in. Focus goes to its Back button and returns to the Mode
   row; Escape goes back before it closes the sheet. A tall sheet grows
   to its full height as the page comes in, and settles back after. */
const modePage = document.getElementById("tt-mode-page");
const modeMain = document.getElementById("tt-mode-sheet-main");
const modeBack = document.getElementById("tt-mode-page-back");
const onModePage = () => !!sheet && sheet.dataset.page === "mode";
let sheetHeight = null;
function openModePage() {
  if (!sheet || !modePage || onModePage()) return;
  const calm = reducedMotion();
  if (!calm) { sheetHeight = sheet.offsetHeight; sheet.style.height = `${sheetHeight}px`; void sheet.offsetHeight; }
  modePage.inert = false;
  if (modeMain) modeMain.inert = true;
  sheet.dataset.page = "mode";
  sheet.style.height = "";
  if (modePickBtn) modePickBtn.setAttribute("aria-expanded", "true");
  const list = document.getElementById("tt-mode-page-list");
  if (list) list.scrollTop = 0;
  if (modeBack) modeBack.focus({ preventScroll: true });
  const here = modePage.querySelector('[aria-current="true"]');
  if (here && list) list.scrollTop = Math.max(0, here.offsetTop - list.clientHeight / 2);
}
function closeModePage(returnFocus = true, instant = false) {
  if (!sheet || !onModePage()) return;
  delete sheet.dataset.page;
  if (instant) sheet.dataset.still = "1";
  if (modeMain) modeMain.inert = false;
  modePage.inert = true;
  if (modePickBtn) modePickBtn.setAttribute("aria-expanded", "false");
  const settle = () => { sheet.style.height = ""; delete sheet.dataset.still; sheetHeight = null; };
  if (sheetHeight != null && !instant) { sheet.style.height = `${sheetHeight}px`; setTimeout(settle, 400); } else settle();
  if (returnFocus && modePickBtn) modePickBtn.focus({ preventScroll: true });
}
/* Closes the sheet, and settles once the history entry it added is
   gone, so the address a choice writes lands on the page's own entry. */
/* The sheet fades for a moment after it closes, and the bar goes back to
   the page at once. A picture of the bar stands in the sheet for that
   moment, with no ids and out of reach, so the sheet keeps its height and
   its look while it fades (plans/motion-2.md, fault 4). */
let sheetPicture = null;
function dropSheetPicture() {
  if (sheetPicture) { sheetPicture.remove(); sheetPicture = null; }
}
function leaveSheetPicture() {
  dropSheetPicture();
  if (reducedMotion() || !sheetBody || !modeBar) return;
  const pic = modeBar.cloneNode(true);
  pic.removeAttribute("id");
  for (const el of pic.querySelectorAll("[id]")) el.removeAttribute("id");
  for (const el of pic.querySelectorAll("[name]")) el.removeAttribute("name");
  pic.setAttribute("aria-hidden", "true");
  pic.inert = true;
  sheetPicture = pic;
  sheetBody.appendChild(pic);
  afterClose(sheet, () => { if (sheetPicture === pic) dropSheetPicture(); });
}
function closeModeSheet() {
  if (!sheet || !sheet.open) return Promise.resolve();
  return new Promise((resolve) => { sheetClosed = resolve; sheet.close(); });
}
if (sheet) {
  sheet.addEventListener("close", () => {
    closeModePage(false, true);
    if (modeSlot && modeBar && modeBar.parentNode !== modeSlot) { leaveSheetPicture(); modeSlot.appendChild(modeBar); }
    summaryBtn && summaryBtn.setAttribute("aria-expanded", "false");
    const settle = () => { if (sheetClosed) { const done = sheetClosed; sheetClosed = null; done(); } };
    if (sheetHistory && history.state && history.state.ttSheet) {
      sheetHistory = false;
      const onPop = () => { window.removeEventListener("popstate", onPop); settle(); };
      window.addEventListener("popstate", onPop);
      history.back();
      setTimeout(onPop, 500);
    } else {
      sheetHistory = false;
      settle();
    }
    const a = document.activeElement;
    if (summaryBtn && (!a || a === document.body || sheet.contains(a))) summaryBtn.focus({ preventScroll: true });
  });
  modeBack?.addEventListener("click", () => closeModePage(true));
  /* Escape on the Mode page goes back to the first page; the dialog's
     own close waits for the next one. */
  sheet.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !onModePage()) return;
    e.preventDefault(); e.stopPropagation();
    closeModePage(true);
  });
  sheet.addEventListener("cancel", (e) => { if (onModePage()) { e.preventDefault(); closeModePage(true); } });
  // A tap on the dimmed page around the sheet closes it.
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeModeSheet(); });
  document.getElementById("tt-mode-sheet-close")?.addEventListener("click", () => { closeModeSheet(); });
  /* Done, at the foot (the board's B4): the same as Close. */
  document.getElementById("tt-mode-sheet-done")?.addEventListener("click", () => { closeModeSheet(); });
  // The phone's back gesture: the sheet's history entry is gone.
  window.addEventListener("popstate", () => {
    if (sheet.open && sheetHistory) { sheetHistory = false; sheet.close(); }
  });
}
summaryBtn && summaryBtn.addEventListener("click", openModeSheet);
/* The Pinned and recent menu (release 228; pins-ui.js), with Share this
   setup, which makes the same link as Share this test on the card. */
try {
  mountPracticePins({
    target: pinTarget,
    canShare: () => { try { return testLinkOffer(pinTarget()); } catch { return null; } },
    share: (opener) => shareThisTest(pinTarget(), opener, { heading: "Share this setup" }),
    beforeOpen: () => { closeOptions(false); return closeModeSheet(); },
  });
} catch (e) { console.warn("[pins]", e); }
try { mountTestLink({ target: pinTarget, keep: keepAddressTest }); } catch (e) { console.warn("[test link]", e); }
/* The line's own script names a list from the menu's markup, which holds
   no theme and no mix. */
{
  const out = document.getElementById("tt-test-link-name");
  const list = WORD_STREAM_MODES.has(state.mode) ? themedName(state.language) || mixName(state.language, { whole: true, given: false }) : "";
  if (out && list && document.documentElement.getAttribute("data-test-link") === "test") {
    const [first, second, ...rest] = out.textContent.split(", ");
    out.textContent = [first, second, isMix(state.language) ? `a m${list.slice(1)}` : list, ...rest].filter(Boolean).join(", ");
  }
}

/* Suggest to a friend (release 57), on the results card since release
   80 (H.2: beside Share, in the card's More), in a build with accounts
   and signed in: a timed or a words test of one of the site's
   1,000-word lists, as it was set up. Anything else (a lesson, a book,
   a ranked run, a duel, a text of your own, a list of your own) has no
   such row. Read as the card is drawn, never while somebody types;
   main.js opens the sheet (social/suggest.js). */
function suggestTest() {
  if (duelParam || groupRaceParam || rankedParam || params.get("dictation") === "1" || params.get("endurance") === "1" || !plainTest()) return null;
  const m = barMode();
  if (m !== "time" && m !== "words") return null;
  return cleanSuggestItem({ kind: "test", mode: m, n: Number(m === "time" ? state.duration : state.words), lang: state.language });
}

/* ── The run's own controls (release 80, H.2, H.3 and H.5) ──────────
   The More menu (decision 17) went in release 80: what sets up a test
   is in Options (the sheet on a phone), Pause and End test are the
   run's own controls, Search, Settings, the guide and feedback are in
   the main menu, and Suggest to a friend is on the results card. The
   run's line above the text (typing-shell.njk, .tt-live-acts) holds
   Restart, Pause, End test and sound from 768 px while a run goes. A
   press there keeps the text's keyboard, as the bar's Pause does, so
   the next key goes on typing; Restart takes it back itself. */
for (const id of ["tt-live-pause", "tt-live-sound", "tt-live-bg", "tt-live-restart"]) {
  const b = document.getElementById(id);
  if (b) b.addEventListener("mousedown", (e) => e.preventDefault());
}
/* The background sound's button beside Restart, its twin in the run's
   line, and "Start with my first key" (bg-sound-ui.js;
   notes/reading-features-plan.md, part C). */
try { mountPracticeBg(); } catch (e) { console.warn("[background sound]", e); }
/* The daily goal's line under the text (engine/daily-goal.js), when one
   is set; the first paint wrote it already (typing-shell.njk), and this
   keeps it in step with each run and with Settings. */
try { mountGoalLine(document.getElementById("tt-goal")); } catch (e) { console.warn("[daily goal]", e); }

/* ── A setting changed from outside this file ─────────────────────
   The command line in Search (below) has saved the choice, as Settings
   saves it, and put on the page what the page shows at once (the
   theme, the picture, the sound, the font). What the test reads for
   itself is brought up to date here: this page's copy of the
   preferences, the readouts and the look of the text now, and the next
   first paint. A new font, size, keyboard or pace cursor needs the test
   drawn again, with the words of a run not yet begun. A finished run's
   card stays; the next test has the change. (Quick settings in More
   called this too, until 13 November 2026.) */
let quickReboot = false;
/* The current word is marked by the engine's renderer, which reads the
   switch as the test is drawn, so Highlight the current word needs the
   test drawn again too. */
const QUICK_REDRAW = new Set(["typingFont", "fontSize", "showVirtualKeyboard", "keyboardMode", "paceCaret", "paceCaretWpm", "highlightWord",
  "keyboardShape", "keyboardLabels", "keyboardKeys", "keyboardLayout", "mobileKeyboard", "handGuide", "plainKeyboard", "keyboardHidden", "keyboard", "keyboardFingerColors", "keyboardEffects", "keyboardStill",
  /* Justify puts gaps between the words as they are drawn (renderer.js). */
  "textJustify"]);
const QUICK_LOOK = new Set(["speedUnit", "showLiveWPM", "showLiveAccuracy", "showAverage", "liveStyle", "liveColor", "liveFade", "highlightWord", "flipColors", "colorfulWords", "smoothLines", "wordEffect", "wordEffectOn",
  /* The cursor's glide (applyLookPrefs), which the command line can turn on or off. */
  "smoothCaret", "caretSmoothSpeed"]);
function quickChanged(key) {
  const fresh = getActive() || profile;
  /* The module's own copy, read at load, is what the rest of this file
     reads (the readouts, the sounds at each boot, the font check). */
  Object.assign(prefs, fresh.preferences || {});
  if (settings && fresh.settings) Object.assign(settings, fresh.settings);
  if (fresh.settingsAt) profile.settingsAt = { ...fresh.settingsAt };
  if (key === "typingFont") reconcileFont();
  if (QUICK_LOOK.has(key)) {
    applyLookPrefs();
    if (key === "speedUnit") applySpeedUnit();
    paintRecentAverage(fresh);
  }
  /* Finished words applies to the test on screen at once. */
  if ((key === "wordEffect" || key === "wordEffectOn") && engine && engine.renderer) engine.renderer.setWordEffect(wordEffectOf(prefs.wordEffect), wordEffectOnOf(prefs.wordEffectOn));
  if (QUICK_REDRAW.has(key)) quickReboot = true;
  writeFirstTest();
}
async function rebootForQuick() {
  if (!engine || engine.running || stage.dataset.state === "done") return;
  const keep = document.activeElement;
  if (state._lastTarget != null) state._repeatTarget = state._lastTarget;
  await boot();
  if (keep && keep !== document.body && keep !== inputEl && keep.isConnected) keep.focus({ preventScroll: true });
}

/* ── The command line in Search (command-line.js; plans/options.md,
   section 8) ───────────────────────────────────────────────────────
   It saves a setting the way Settings saves it (util/pref-write.js)
   and then says so with "gt:settings-changed". The test follows here
   (quickChanged, above), and is drawn again at once, with the
   words of a run not yet begun. Never during a run: the command line
   holds a change until the run has ended, and a finished run's card
   stays (the next test has the change). The tests it starts and the
   rest of what it does go through this page's own code, below. */
window.addEventListener("gt:settings-changed", (e) => {
  const key = (e.detail && e.detail.key) || "";
  /* The results card's layout: the card on screen follows; the test
     is not touched. */
  if (key === "resultsCard") { layoutCard(); return; }
  const fresh = getActive() || profile;
  if (key === "language" && fresh.settings && fresh.settings.language && fresh.settings.language !== state.language) {
    applyChoice({ language: fresh.settings.language });
    return;
  }
  quickChanged(key);
  state.layout = (fresh.settings && fresh.settings.layout) || "qwerty";
  document.body.classList.toggle("is-hide-toolbar", !!(prefs.hideToolbar || prefs.hideUI));
  document.body.classList.toggle("is-hide-ui", !!prefs.hideUI);
  if (key === "modifiers") { paintModsButton(modsNow()); rewriteAddress(); }
  syncRulesButton();
  syncDecorButtons();
  syncTapeControls();
  quickReboot = false;
  /* The extras and tape have drawn the test already when they could
     (their own switches); the theme, the sounds, the picture and what
     happens after a run do not touch the test on screen. */
  if (COMMAND_KEEPS_TEST.has(key)) return;
  rebootForQuick();
});
const COMMAND_KEEPS_TEST = new Set(["punctuation", "numbers", "tapeDisplay", "themePreset", "themeFollowSystem", "randomTheme",
  "soundTheme", "errorSound", "soundVolume", "haptics", "timeWarning", "background", "backgroundDim", "backgroundBlur", "randomBackground",
  "autoAdvance", "paceRepeat", "singleKeyShortcutsOff", "readAloud", "quickRestart", "bgSound", "bgVolume", "bgFirstKey", "bgStopAfter", "soundMuted",
  "breakReminder"]);
window.ttCommandHooks = {
  /* A test from the mode bar: { mode, duration, words, quote }. */
  start: (change) => applyChoice(change),
  canRepeat: () => state._lastTarget != null,
  extras: () => ({ ...extrasNow(), applies: decorApplies() }),
  toggleExtra: (key) => window.ttToggleDecor(key, false),
  tape: () => ({ on: tapeOn(), allowed: tapeAllowed() }),
  toggleTape: () => toggleTape(false),
  /* The address's modifiers become the person's own before a change,
     as at their first change in the Modifiers dialog. */
  adoptMods: () => { if (urlMods) { writeWholeSet(urlMods); urlMods = null; } },
  canRules: () => !!rulesDialog && !(ranked || rankedParam),
  openRules: () => openRules(barOpener(), true),
  canMods: () => !!document.getElementById("tt-mods-dialog") && !(ranked || rankedParam),
  openMods: () => openMods(barOpener(), true),
  canSearchQuotes: () => quoteTest(),
  openQuoteSearch: () => openQuoteSearchFrom(quoteSearchBtn && quoteSearchBtn.offsetParent ? quoteSearchBtn : null),
};

/* The on-screen keyboard is off by default everywhere (decision 39) and
   turned on in Settings, never by a button
   in the bar (the owner's request of 1 November 2026); each test reads
   the preference as it starts (the live aids, in startSession). */

/* ── Tape (decision 16) ─────────────────────────────────────────────
   A way of showing any test but a ranked run: one line of words that
   slides past a still cursor. In Options, and in the phone sheet; remembered
   in the profile (tapeOn, near the top of this file). Turning it on or off keeps the
   words when the run has not begun, and draws them the other way. */
function syncTapeControls() {
  const on = tapeOn();
  const item = document.getElementById("tt-tape");
  if (item) {
    item.hidden = !tapeAllowed();
    item.setAttribute("aria-checked", on ? "true" : "false");
  }
}
async function toggleTape(viaKeyboard = false) {
  if (!tapeAllowed()) return;
  const keep = viaKeyboard ? document.activeElement : null;
  const next = !tapeOn();
  tapeFromUrl = false;
  updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.tapeDisplay = next; return p; });
  Analytics.prefToggled({ key: "tapeDisplay", value: next });
  writeFirstTest();
  syncTapeControls();
  if (engine && !engine.running && stage.dataset.state !== "done" && state._lastTarget != null) state._repeatTarget = state._lastTarget;
  resultsEl.hidden = true;
  const mine = await boot();
  if (mine && keep && keep.isConnected) keep.focus({ preventScroll: true });
}
window.ttToggleTape = toggleTape;
document.getElementById("tt-tape")?.addEventListener("click", () => { toggleTape(false); });

/* ── Test rules (the owner's decisions of 1 and 13 November 2026) ─────
   The level a test is judged at (engine/test-rules.js: standard,
   assisted, strict, expert or master), one press from the test: a quiet
   button in the bar that names the level, the same button in the phone
   sheet, which a lesson or a book has too (release 80). Each opens one dialog (shell/
   test-rules.njk) that offers the five levels as one choice (plans/
   quiet.md, S7). Choosing one writes the rules behind it into the very
   profile fields Settings writes; the rules themselves live in
   Settings, Typing test, which Customize opens over the test. A change
   takes effect when the dialog closes: the test starts again, with the
   same words if it had not begun. */
const rulesBtn = document.getElementById("tt-rules");
const rulesDialog = document.getElementById("tt-rules-dialog");
const rulesForm = document.getElementById("tt-rules-form");
let rulesOpener = null;
let rulesByKeyboard = false;
let rulesChanged = false;

/* The four assists the page keeps in `state` (runConfig reads them
   there), read fresh from the profile, so a change made here or in
   Settings applies to the next test without a reload. */
function refreshAssists() {
  const pr = ((getActive() || profile).preferences) || {};
  state.forgiveErrors = !!pr.forgiveErrors;
  state.ignoreCapitalization = !!pr.ignoreCapitalization;
  state.skipPunctuation = !!pr.skipPunctuation;
}
/* The rule level a new run of this kind would be typed under: of the
   run on the page, or of `scope` when given ("test", "zen"). Expert and
   master count only where the fail rules apply (scopeRules). */
function ruleNow(scope) {
  const cfg = testConfig(getActive() || profile);
  const pr = ((getActive() || profile).preferences) || {};
  const run = scopeRules(cfg, scope === undefined ? ruleScope() : scope, cfg.failRulesAlso);
  return ruleWord({ ...run, forgiveErrors: !!pr.forgiveErrors, ignoreCapitalization: !!pr.ignoreCapitalization, skipPunctuation: !!pr.skipPunctuation });
}
function syncRulesButton() {
  /* An endless run's rule (release 182): Stop on error or Sudden death. */
  const word = seqTest() ? SEQ_RULE_WORDS[seqChoice.rule].toLowerCase() : ruleNow();
  if (rulesBtn) {
    const w = document.getElementById("tt-rules-word");
    if (w && w.textContent !== word) w.textContent = word;
    rulesBtn.setAttribute("aria-label", `Test rules: ${word}`);
    rulesBtn.dataset.rule = word;
  }
  /* A ranked run uses the default settings whatever these say. */
  if (rulesBtn) rulesBtn.hidden = !!(ranked || rankedParam);
}
/* The dialog from the profile: the level a test is typed at is the one
   chosen. Where the run on the page is practice that Expert and Master
   do not reach, the line under the levels says how it is typed. */
function fillRules() {
  if (!rulesForm) return;
  const level = ruleNow("test");
  for (const r of rulesForm.querySelectorAll('input[name="level"]')) {
    r.checked = r.value === level;
    /* Assisted is any assist on: it can be kept, and left, but which
       assist to turn on is chosen in Settings. */
    if (r.value === "assisted") r.disabled = level !== "assisted";
  }
  const hint = rulesForm.querySelector("[data-rules-assisted-note]");
  if (hint) hint.hidden = level === "assisted";
  const note = rulesForm.querySelector("[data-rules-note]");
  if (note) {
    const here = ruleNow();
    const row = RULE_LEVELS.find((l) => l.id === level);
    const text = here !== level
      ? `This practice is typed as ${here}: Expert and Master apply to tests, and to the practice you add under Customize.`
      : row ? row.note : "";
    if (note.textContent !== text) note.textContent = text;
    /* Said aloud always; shown only when the practice is typed at a
       level other than the one chosen. */
    const foot = note.closest("#tt-rules-now");
    if (foot) foot.classList.toggle("visually-hidden", here === level);
  }
  /* An endless run (release 182): its two rules in place of the five
     levels, and nothing to customize. */
  const seqOn = seqTest();
  const levels = rulesForm.querySelector(".rules-levels:not(.rules-endless)");
  /* The two rules are in the dialog only for an endless run: any other
     test holds the five levels and nothing else (the template keeps
     them). */
  let endless = document.getElementById("tt-rules-endless");
  const tpl = document.getElementById("tt-rules-endless-tpl");
  if (seqOn && !endless && tpl && levels) { levels.after(tpl.content.cloneNode(true)); endless = document.getElementById("tt-rules-endless"); }
  if (!seqOn && endless) { endless.remove(); endless = null; }
  const custom = document.getElementById("tt-rules-custom");
  if (levels) levels.hidden = seqOn;
  if (custom) custom.hidden = seqOn;
  if (endless) {
    endless.hidden = false;
    if (seqOn) for (const r of endless.querySelectorAll('input[name="endless-rule"]')) r.checked = r.value === (seqRulePending || seqChoice.rule);
  }
  syncRulesButton();
}
/* An endless run's rule, chosen in the dialog and put in force when
   it closes. */
let seqRulePending = null;
/* A level chosen: the rules behind it into the profile, as Settings
   writes each of them. */
function saveLevel(el) {
  if (el && el.name === "endless-rule" && el.checked) {
    seqRulePending = el.value === "death" ? "death" : "stop";
    rulesChanged = seqRulePending !== seqChoice.rule;
    return;
  }
  if (!el || el.name !== "level" || !el.checked) return;
  const want = levelRules(el.value);
  if (!want || ruleNow("test") === el.value) return;
  updateActive((p) => {
    p.preferences = p.preferences || {};
    Object.assign(p.preferences, want);
    return p;
  });
  Analytics.prefToggled({ key: "ruleLevel", value: el.value });
  rulesChanged = true;
  fillRules();
}
async function openRules(opener, viaKeyboard = false) {
  if (!rulesDialog || rulesDialog.open || ranked || rankedParam) return;
  /* From the phone sheet: the sheet closes first, and focus comes back
     to the button that opens it. */
  if (sheet && sheet.open) { await closeModeSheet(); opener = summaryBtn; }
  rulesOpener = opener || null;
  rulesByKeyboard = !!viaKeyboard;
  rulesChanged = false;
  seqRulePending = null;
  fillRules();
  rulesDialog.showModal();
  if (rulesBtn) rulesBtn.setAttribute("aria-expanded", "true");
  const first = rulesForm && (seqTest() ? rulesForm.querySelector('input[name="endless-rule"]:checked') : rulesForm.querySelector('input[name="level"]:checked') || rulesForm.querySelector("input:not(:disabled)"));
  if (first) first.focus({ preventScroll: true });
}
if (rulesDialog && rulesForm) {
  rulesForm.addEventListener("change", (e) => saveLevel(e.target));
  rulesForm.addEventListener("submit", (e) => e.preventDefault());
  document.getElementById("tt-rules-close")?.addEventListener("click", () => rulesDialog.close());
  // A click on the dimmed page around the dialog closes it.
  rulesDialog.addEventListener("click", (e) => { if (e.target === rulesDialog) rulesDialog.close(); });
  /* Customize: this dialog closes, and Settings opens over the test at
     Typing test (panel-links.js), so one dialog is open at a time. A
     click with a modifier key follows the link as any link. */
  document.getElementById("tt-rules-customize")?.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.currentTarget;
    e.preventDefault();
    const opener = rulesOpener && rulesOpener.isConnected ? rulesOpener : null;
    rulesByKeyboard = false;
    rulesDialog.close();
    if (!(typeof window.gtOpenPanel === "function" && window.gtOpenPanel(a.href, opener))) location.href = a.href;
  });
  rulesDialog.addEventListener("close", async () => {
    if (rulesBtn) rulesBtn.setAttribute("aria-expanded", "false");
    const changed = rulesChanged;
    rulesChanged = false;
    syncRulesButton();
    const back = rulesOpener && rulesOpener.isConnected && rulesOpener.offsetParent ? rulesOpener : null;
    const seqRule = seqRulePending;
    seqRulePending = null;
    if (changed && seqRule && seqTest()) await chooseSeq({ rule: seqRule });
    else if (changed) {
      refreshAssists();
      /* The words of a run not yet begun stay; a run under way, or a
         finished one, makes way for a new test. */
      if (engine && !engine.running && stage.dataset.state !== "done" && state._lastTarget != null) state._repeatTarget = state._lastTarget;
      resultsEl.hidden = true;
      await boot();
    }
    if (document.documentElement.hasAttribute("data-panel-open")) return;
    if (rulesByKeyboard && back) back.focus({ preventScroll: true });
    else if (!seqFocus() && engine && engine.capture && !needsTap()) engine.capture.focus();
  });
}

/* ── Modifiers (pages/practice-mods.js) ─────────────────────────────
   The dialog, opened from the wand after the rules (and the phone
   sheet). Its switches save at once (util/mods-pref.js);
   when it closes after a change, the address follows and the test
   starts again: with the same words when only the view or the layout
   changed and the run had not begun, with new words otherwise. */
const modsUi = mountModsDialog({
  dialog: document.getElementById("tt-mods-dialog"),
  form: document.getElementById("tt-mods-form"),
  mode: () => barMode(),
  current: () => modsNow(),
  /* The address's modifiers, in force for this visit, become the
     person's own at their first change, as an extra's toggle does. */
  adopt: () => { if (urlMods) { writeWholeSet(urlMods); urlMods = null; } },
  onClose: async ({ words, any }, { back }) => {
    paintModsButton(modsNow());
    if (any) {
      rewriteAddress();
      writeFirstTest();
      if (!words && engine && !engine.running && stage.dataset.state !== "done" && state._lastTarget != null) state._repeatTarget = state._lastTarget;
      resultsEl.hidden = true;
      await boot();
    }
    if (back) back.focus({ preventScroll: true });
    else if (!seqFocus() && engine && engine.capture && !needsTap()) engine.capture.focus();
  },
});
/* ── Tags and Save results (pages/practice-tags.js) ─────────────────
   The tags that go on every run, chosen in a dialog from Options and
   from the line above the test; Save results, a switch in Options.
   Neither changes the text, so closing the dialog starts nothing. */
const tagsUi = mountPracticeTags({
  counted: () => !!(ranked || rankedParam),
  onClose: ({ back }) => {
    if (back) back.focus({ preventScroll: true });
    else if (!seqFocus() && engine && engine.capture && !needsTap()) engine.capture.focus();
  },
});
async function openTags(opener, viaKeyboard = false) {
  if (sheet && sheet.open) { await closeModeSheet(); opener = summaryBtn; }
  tagsUi.open(opener, viaKeyboard);
}

async function openMods(opener, viaKeyboard = false) {
  if (ranked || rankedParam) return;
  if (sheet && sheet.open) { await closeModeSheet(); opener = summaryBtn; }
  modsUi.open(opener, viaKeyboard);
}

/* ── One switch, one text (the owner, December 22, 2026: "sometimes when
   i switch modes it switches then reloads") ─────────────────────────
   A new text can take a moment to arrive, a quote's file or a word list
   over a slow connection. Until it does, the old text is set aside: it
   goes from the screen and takes no key, so nobody begins to type a text
   that is about to be replaced. It used to stay, live, under the new
   mode's name, and every letter typed into it was lost.

   And only the last choice draws. Each boot takes a turn; one that a
   later choice overtook ends quietly when its text comes in, where it
   used to replace the test already being typed. */
let bootTurn = 0;
let drawnTurn = 0;      // the turn whose text is on the page
let mixedTurn = false;  // an overtaken text came in while this one was on its way
/* What describes the text on the page: an overtaken text writes its own
   over it as it comes in, and these are put back. */
const TEXT_FACTS = ["_ownKind", "_missingText", "_timeLimitSec", "_challengePool", "_spotKey", "_spotFull", "_spotFullLen", "_spotJoins", "_spotIndents", "_spotResumed", "_resumeFrom", "_skipBefore", "_typedBeforeIds"];
let textFacts = null;
/* A run that has begun and is not over, put back at the top or left for
   another test: a restart, for Stats' totals (the Stats page says what
   counts), and its place in a long text kept. */
function leaveRun(gone = false) {
  /* `gone`: left by a link or by Back, as when the page itself is left. */
  if (engine && engine.running && engine.host && engine.host.dataset.state === "running") { if (gone) meterLeave("time"); else { if (savingOn()) noteRun("restarts"); meterLeave("restart"); } }
  /* A new run puts the text back where Read had it (below). */
  closeRead({ focus: false });
  saveSpotOfRun();
}
function setTextAside(gone = false) {
  bootTurn++;   // whatever was still on its way is overtaken
  leaveRun(gone);
  if (engine) engine.destroy();
  state._lastTarget = null;
  stage.dataset.state = "idle";
  stage.setAttribute("data-swap", "");
  saySlow();
  /* A press on the bar leaves the keyboard with the page, where Space
     would scroll it. */
  if (!needsTap() && !document.querySelector("dialog[open]") && document.activeElement === document.body) inputEl.focus({ preventScroll: true });
}
/* A text a few seconds late says so, in the line under it, rather than
   leave the place blank with no word. */
const SLOW_TEXT = "This test is slow to arrive. Wait a little, or choose another.";
let slowTimer = 0;
function saySlow() {
  clearTimeout(slowTimer);
  slowTimer = setTimeout(() => { if (stage.hasAttribute("data-swap")) hintEl.textContent = SLOW_TEXT; }, 3000);
}
/* The new text is up. */
function textIsHere() {
  clearTimeout(slowTimer);
  if (hintEl.textContent === SLOW_TEXT) hintEl.textContent = "";
  stage.removeAttribute("data-swap");
  /* Letters pressed while nothing was there belong to no test. */
  if (inputEl.value) inputEl.value = "";
}
/* This turn's text, or undefined when a later choice overtook it. */
async function textForTurn(turn) {
  for (;;) {
    mixedTurn = false;
    let target;
    try { target = await buildText(); } finally {
      if (turn !== bootTurn) {
        if (drawnTurn === bootTurn) Object.assign(state, textFacts);
        else mixedTurn = true;
      }
    }
    if (turn !== bootTurn) return undefined;
    /* Words drawn from a list set nothing of their own that would cover
       what the overtaken text left behind, so they are drawn again: the
       list is here by now. */
    if (!mixedTurn || !WORD_STREAM_MODES.has(state.mode)) return target;
  }
}
/* A link to another test, pressed: until its page arrives, this one takes
   no key, for the same reason. It is itself again as it leaves, so the
   back button finds it whole, and after a while if the page never came. */
let leavingTimer = 0;
function holdForLeaving() {
  if (ranked || rankedParam || !engine || engine._destroyed || stage.dataset.state === "done") return;
  engine._ignoreUntil = Infinity;
  stage.setAttribute("data-swap", "");
  saySlow();
  clearTimeout(leavingTimer);
  leavingTimer = setTimeout(stayHere, 10000);
}
function stayHere() {
  if (!leavingTimer) return;
  clearTimeout(leavingTimer);
  leavingTimer = 0;
  if (engine) engine._ignoreUntil = 0;
  textIsHere();
}
window.addEventListener("pagehide", stayHere);
/* Escape stops a page on its way, so the test is back at once; it does
   not end the test as well. */
window.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !leavingTimer) return;
  e.stopPropagation();
  stayHere();
}, true);
/* On the window, after every handler on the document: a press that one of
   them answers in place goes nowhere, and holds nothing. */
window.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
  if (a.origin !== location.origin || a.pathname !== "/practice/" || a.hash) return;
  if (goInPlace(a)) { e.preventDefault(); return; }
  holdForLeaving();
});

/* ── From one mode to another with no page load ─────────────────────
   A link on the typing page to another plain test (a menu's, a pin's)
   starts it here: the address and the history are the ones a page load
   would leave, and Back and Forward start the test of the entry they
   reach. Anything this page cannot start exactly as a fresh page would
   loads a page as ever: a lesson, a book, a race, a shared link, a name
   in the address it does not know, a page of an older build, or a link
   pressed while a run is going.

   Each entry carries its place in the row, history.state.ttTest. An
   entry without one is a sheet's or a dialog's over the test, which
   see to themselves. */
const IN_PLACE_MODES = new Set(["time", "words", "quote", "dialogue", "dictionary", "zen"]);
const PLAIN_ADDRESS = new Set(["mode", "duration", "words", "quote", "dialogue", "dictionary", "lang", "punctuation", "numbers"]);
/* The plain test an address names, read as the page reads its own at
   load, or null. */
function testOfAddress(search) {
  const q = new URLSearchParams(search);
  const mode = q.get("mode");
  if (!IN_PLACE_MODES.has(mode) || [...q.keys()].some((k) => !PLAIN_ADDRESS.has(k))) return null;
  const one = (k, ok, dflt) => { const v = q.get(k); return v == null ? dflt : ok(v) ? v : null; };
  const count = (v) => /^[1-9]\d{0,8}$/.test(v);
  const flag = (v) => v === "0" || v === "1";
  const list = document.getElementById("tt-wordlist");
  const t = {
    mode,
    duration: Number(one("duration", count, "30")),
    words: Number(one("words", count, "25")),
    quote: one("quote", (v) => /^(short|medium|long|very-long|any|daily|random)$/.test(v), "medium"),
    dialogue: one("dialogue", (v) => DIALOGUE_CHOICES.includes(v), "medium"),
    dictionary: one("dictionary", (v) => v === "today" || DICTIONARY_CHOICES.includes(v), "medium"),
    lang: one("lang", (v) => !isOwnList(v) && !!list && [...list.options].some((o) => o.value === v), ""),
    punctuation: one("punctuation", flag, ""),
    numbers: one("numbers", flag, ""),
  };
  return Object.values(t).some((v) => v === null || v === 0) ? null : t;
}
/* Is this page showing a test that another can follow in place? */
function canGoInPlace() {
  if (location.pathname !== "/practice/" || window.__gtOldBuild || ranked || rankedParam || document.querySelector("dialog[open]")) return false;
  if (seqTest() || quizTest() || puzzleBarTest()) return true;
  return plainTest() && [...params.keys()].every((k) => k === "mods" || PLAIN_ADDRESS.has(k));
}
const runGoing = () => !!(engine && engine.running && !engine.finished && !engine._destroyed && stage.dataset.state === "running");
let shownEntry = Number.isInteger((history.state || {}).ttTest) ? history.state.ttTest : 0;
function goInPlace(a) {
  if (runGoing() || !canGoInPlace()) return false;
  const t = testOfAddress(a.search);
  if (!t) return false;
  try {
    history.replaceState({ ...(history.state || {}), ttTest: shownEntry }, "");
    history.pushState({ ttTest: shownEntry + 1 }, "", a.pathname + a.search);
  } catch { return false; }
  /* The entries ahead are gone, and the runs left on them. */
  for (const k of leftRuns.keys()) if (k > shownEntry) leftRuns.delete(k);
  shownEntry++;
  Analytics.testInPlace();
  startInPlace(t);
  return true;
}
async function startInPlace(t, left = null) {
  flushStarted();
  setTextAside(true);
  activeChallenge = null;
  challengeId = null;
  for (const k of ["lessonId", "_reviewAfter", "drillId", "bookSlug", "customId", "_repeatTarget", "_oneShotText"]) state[k] = null;
  state.quoteTag = "";
  tapeFromUrl = false;
  for (const k of ["mode", "duration", "words", "quote", "dialogue", "dictionary"]) state[k] = t[k];
  state.language = t.lang || ((getActive() || profile).settings || {}).language || "en-1k";
  urlExtras.punctuation = t.punctuation === "" ? null : t.punctuation === "1";
  urlExtras.numbers = t.numbers === "" ? null : t.numbers === "1";
  urlMods = null;
  [...params.keys()].forEach((k) => params.delete(k));
  new URLSearchParams(location.search).forEach((v, k) => params.set(k, v));
  document.body.classList.toggle("is-corpus-mode", CORPUS_MODES.has(state.mode));
  resultsEl.hidden = true;
  syncTestLink({ choice: true });
  window.dispatchEvent(new Event("gt:test-in-place"));
  window.scrollTo(0, 0);
  if (left) { Object.assign(state, left.facts); state._repeatTarget = left.target; }
  if (!await boot()) return;
  if (left && !typeAgain(left)) { state._repeatTarget = left.target; await boot(); }
  sayTest();
}
/* A page load is read out by its title; in place, the test's name is said
   once, when its text is here. */
function sayTest() {
  let p = document.getElementById("tt-test-said");
  if (!p) {
    p = document.createElement("p");
    p.id = "tt-test-said";
    p.className = "visually-hidden";
    p.setAttribute("role", "status");
    stage.before(p);
  }
  p.textContent = "";
  const turn = bootTurn;
  setTimeout(() => { if (turn === bootTurn) p.textContent = `${testLabel()}.`; }, 100);
}
/* Back and Forward. Back goes at once, a run going or not, as a mode
   chosen in the bar does. A page left for Back was kept by the browser
   with its run, and Forward brought it back paused, so a run left here is
   set aside for its entry: its words, and its keys with their times, which
   are typed again into a new engine when Forward comes to it. Only in
   memory, and only for as long as the entry can be reached. */
const leftRuns = new Map();
let retyping = false;   // the keys being typed were typed, and counted, before
function setRunAside() {
  if (!runGoing()) return;
  /* `params` is still the test left: the address bar is on the next one
     already when Back is heard. */
  if (!engine._pauseAt) engine.pauseTimer("panel");
  const facts = Object.fromEntries([...TEXT_HIST_META, ...TEXT_FACTS, "_isRepeat"].map((k) => [k, state[k]]));
  leftRuns.set(shownEntry, { address: params.toString(), target: engine.target, log: engine.keylog.slice(), ms: engine._pauseAt - engine.startTs, cursor: engine.cursor, keys: engine.totalKeystrokes, facts, meter: meterOf(engine) });
}
function typeAgain(left) {
  const e = engine, realNow = e.now, from = performance.now() - left.ms;
  let at = from;
  retyping = true;
  try {
    for (const [op, dt] of left.log) {
      at += dt;
      const now = at;
      e.now = () => now;
      if (op === MARK_BACKSPACE || op === MARK_WORD_BACKSPACE) e.onBackspace(op === MARK_WORD_BACKSPACE);
      else if (typeof op === "string" && op >= " ") e.onChar(op, now);   // the other marks are pauses
    }
  } finally { e.now = realNow; retyping = false; }
  /* Not the same run (a rule changed since): a fresh one of the same words. */
  if (e.finished || e.cursor !== left.cursor || e.totalKeystrokes !== left.keys) return false;
  meters.set(e, left.meter);
  e._userPaused = true;
  e.pauseTimer("panel");
  paintPauseButton(e);
  return true;
}
function onEntry() {
  const at = (history.state || {}).ttTest;
  if (!Number.isInteger(at) || at === shownEntry) return;
  setRunAside();
  shownEntry = at;
  const t = testOfAddress(location.search);
  if (t && canGoInPlace()) {
    const left = leftRuns.get(at);
    leftRuns.delete(at);
    startInPlace(t, left && left.address === new URLSearchParams(location.search).toString() ? left : null);
    return;
  }
  holdForLeaving();
  location.reload();
}
window.addEventListener("popstate", onEntry);
window.addEventListener("pageshow", (e) => { if (e.persisted) onEntry(); });

/* Draws the test chosen. False when a later choice overtook it. */
async function boot() {
  settleRun();
  flushStarted();
  /* A test link's line goes once its run is over (pages/test-link.js). */
  syncTestLink();
  params.delete("shared");
  /* A ranked run has its own way between runs (it waits for Start), and
     the first text of a page has none before it. */
  const counted = !!(ranked || rankedParam);
  if (bootTurn > 0 && !counted) setTextAside();
  else leaveRun();
  const turn = ++bootTurn;
  if (isPuzzleMode(state.mode) && !puzzle) { await loadPuzzle().catch((err) => console.warn("[puzzle]", err)); if (turn !== bootTurn) return false; }
  refreshAssists();
  if (rankedParam) await loadRanked();
  syncModeBar();
  writeFirstTest();
  reconcileFont();
  /* The sounds, from this page's copy of the preferences (Quick
     settings keeps it up to date). */
  setSoundPrefs(soundPrefsOf(prefs));
  /* No "Loading": the text of a plain test is already on screen (the
     inline script in typing-shell.njk), and anything else arrives in
     a box of the same height. */
  hintEl.textContent = "";
  /* An endless run (release 182) types in its own lines; any other
     test takes the typing area back. */
  if (seqTest()) { await bootEndless(turn); return turn === bootTurn; }
  if (endlessRun && endlessRun.active) endlessRun.stop();
  if (quizTest()) { await bootQuiz(turn); return turn === bootTurn; }
  if (quizRun && quizRun.active) quizRun.stop();
  try {
    /* A ranked run waits for its Start button and a ticket; until
       then the previous run must not keep typing on a hidden surface. */
    if (ranked && engine) engine.destroy();
    let target = ranked ? await ranked.nextText() : await textForTurn(turn);
    if (turn !== bootTurn && !counted) return false;
    if (target == null) {
      clearTimeout(slowTimer);
      hintEl.textContent = state._missingText || "";
      if (puzzle && puzzle.refusal) refuseRun();
      return true;
    }
    /* Words in a random order never begin with "/", which opens search
       until a run begins (engine/first-key.js). A lesson's own text
       never begins with one (scripts/check-first-key.mjs). A text typed
       as itself starts after its opening slashes (dropLeadSlashes). */
    if (!ranked && !state._dailyText && !state._hourText && typeof target === "string" && !longTextRun() && !(state.mode === "lesson" && lessonSetsText(state._lesson))) target = firstNotSlash(target);
    else target = dropLeadSlashes(target);
    /* The early script's text (a quote, a book page, a lesson's set
       text, a poem) is this run's when it is the very same text: the
       keys pressed while it waited for this module are typed into it.
       Once only. */
    const ev = window.__ttFirst && window.__ttFirst.variant ? window.__ttFirst : null;
    if (ev) {
      window.__ttFirst = null;
      if (!ranked && sameTarget(target, ev.target)) adoptedFirst = true;
    }
    textIsHere();
    startEngine(target);
    drawnTurn = turn;
    textFacts = Object.fromEntries([...TEXT_HIST_META, ...TEXT_FACTS].map((k) => [k, state[k]]));
    noteText(target);
    notePage();
    /* What only the end of a run needs, once the text has been painted. */
    if (!lateLoading) requestAnimationFrame(() => setTimeout(() => { loadLateQuietly().catch((err) => { /* A file of another build is boot-recovery's to put right; for a line that is down, the end of a run asks again. */ if (err instanceof SyntaxError) throw err; }); }, 0));
    if (ranked) ranked.started(engine);
    Analytics.sessionStart({
      mode: state.mode,
      lang: state.language,
      layout: state.layout,
      duration: state.duration || null,
      words: state.words || null,
      quote: state.quote || null,
      lessonId: state.lessonId || null,
      drillId: state.drillId || null,
      challenge: (activeChallenge && activeChallenge.id) || null,
      /* A library slug is a public book id: "moby-dick" means something
         in aggregate and is ours to send. A custom slug is
         "custom:c_9f3a1b" -- the id of a file on one person's device.
         It means nothing in aggregate, and the server is only ever
         supposed to see allowlisted public ids. Report the kind, the
         same substitution book_completion makes at the end of this very
         run (see handleFinish). */
      /* A Wikipedia article is reported as "wikipedia" and never by its
         id or name: analytics never say what a person reads. */
      bookSlug: state.bookSlug ? (isCustomBook(state.bookSlug) ? "custom" : isWiki() ? "wikipedia" : isSong() ? "song" : isEb() ? "encyclopedia" : isRhyme() ? rhymeKind() : shortKind() || publicParam(state.bookSlug)) : null,
    });
    syncReadButton();
  } catch (err) {
    if (turn !== bootTurn && !counted) return false;
    console.error(err);
    clearTimeout(slowTimer);
    hintEl.textContent = "This test did not load. Reload the page to try again.";
  }
  return turn === bootTurn;
}

/* End the current session and commit a partial result. Same path as
   pressing Esc on desktop -- but exposed as window.ttFinish so a UI
   button (used on mobile, where there's no physical Esc key) can
   trigger it. Permissive: fires from "ready" or "running" states.
   In "ready" we stamp startTs to now so finish() doesn't compute a
   nonsense ms duration. In "idle" / "done" we no-op. */
/* Toggle pause state. Freezes the engine clock + live stats.
   Sets engine._userPaused so the auto-resume on input-focus
   (which fires constantly during virtual-keyboard refocus
   cycles) can't immediately unpause the session. The user
   stays paused until they explicitly hit Resume. */
window.ttPause = () => {
  const eng = window.__tt || engine;
  if (!eng) return;
  // A ranked run cannot pause: the server refuses a paused run.
  if (ranked) return;
  // Pre-session guard: if the engine hasn't received a first
  // keystroke yet (running === false), Pause is meaningless --
  // there's nothing to pause. Reject so a soft-keyboard tap that
  // bleeds onto the Pause button can't put the session in a
  // pre-typing-paused state the user can't escape from.
  if (!eng.running) return;
  // Definitive tap-to-type guard: if the user typed within the last
  // 450 ms, this Pause "click" is almost certainly a soft-keyboard
  // tap that bled onto the button. Refuse to pause -- AND if we're
  // currently in a paused state we resume, because the user clearly
  // never meant to pause in the first place.
  const lastTyped = eng._lastTypedAt || 0;
  const now = performance.now();
  if (lastTyped && now - lastTyped < 450) {
    if (eng._pauseAt) {
      eng._userPaused = false;
      eng.resumeTimer();
    }
    return;
  }
  if (eng._pauseAt && eng._userPaused) {
    // Currently user-paused -- resume.
    eng._userPaused = false;
    eng.resumeTimer();
    Analytics.sessionResumed({ mode: state.mode });
  } else {
    // Pause + mark as user-driven so onFocus can't auto-resume.
    // The "user-pause" reason token is the ONLY way pauseTimer
    // honors the call -- every other entry point is rejected at
    // the engine. See typing-engine.js pauseTimer().
    eng._userPaused = true;
    eng.pauseTimer("user-pause");
    if (speaker) speaker.stop();
    Analytics.sessionPaused({ mode: state.mode });
  }
  paintPauseButton(eng);
};
/* The Pause button says what pressing it will do. Painted from the
   engine's own flag, by ttPause above and by the engine's onResume
   when a key typed during a pause ends it (typing-engine.js
   _resumeOnKey), so the button never offers "Resume" on a run that is
   already running. */
function paintPauseButton(eng) {
  if (!eng) return;
  /* For "/" (shortcuts.js): a paused run lets it open search. */
  setPaused(!!eng._userPaused);
  /* The phone header's Pause and the run line's (release 80), each
     shown only while a run is going: the icon and the name say the
     same. A ranked run never pauses. */
  for (const bar of document.querySelectorAll("[data-tt-pause]")) {
    bar.dataset.paused = eng._userPaused ? "true" : "false";
    bar.setAttribute("aria-label", eng._userPaused ? "Resume the test" : "Pause the test");
    bar.hidden = !!ranked;
  }
}

window.ttFinish = () => {
  const e = window.__tt || engine;
  if (!e) return false;
  const st = stage.dataset.state;
  if (st !== "running" && st !== "ready") return false;
  if (e.startTs === 0) e.startTs = performance.now();
  if (e._pauseAt) e.resumeTimer();
  // The user asked to stop: this run must end at the card, never
  // auto-advance. The pointer listeners in wireStopButton set the
  // same flag, but a bare click() (assistive tech, scripts) reaches
  // only this handler.
  e._stopped = true;
  e.finish();
  return true;
};

/* Settings > Restart > Repeat quotes (the owner's request of 9 November
   2026): a restart while
   a quote is being typed brings the same quote back, with its source
   and its own best, as Repeat does but as a fresh try, so it can set a
   best. Before the first key, or once the quote is finished, a restart
   draws another quote as it always has. Off by default. */
function keepQuoteOnRestart() {
  if (state.mode !== "quote" || state._lastTarget == null || stage.dataset.state !== "running") return;
  if (!testConfig(getActive() || profile).repeatQuotes) return;
  state._repeatTarget = state._lastTarget;
}

window.ttRestart = (why) => {
  if (restartRefused(why)) return;
  leaveWaiting();
  /* No burst from the last run over the words of this one
     (plans/motion-2.md, fault 13). */
  stopFireworks();
  endWordPractice();
  /* Next on the card, after Previous text: the text that came after this
     one, before any new draw (textHist). */
  if (!why && stage.dataset.state === "done" && textHistOn() && textHist.sig === textHistSig() && textHist.pos < textHist.items.length - 1) {
    textHist.pos++;
    state._histPick = textHist.items[textHist.pos];
  }
  resultsEl.hidden = true;
  /* Previous and Next quote come through here too, and go where they
     say whatever Repeat quotes says. */
  if (why !== "quote-step") keepQuoteOnRestart();
  boot();
  // Scroll the typing stage to the top of the viewport (accounting
  // for the sticky site header + practice toolbar) so the user sees
  // the fresh target instead of staying parked at the previous
  // results card.
  scrollStageIntoView();
};

/* Scroll ahead (plans/race-and-replay-polish.md, S4): before the first
   key, a text taller than its box (four lines on a phone, the lines of
   a word test) scrolls with the wheel, a swipe or the arrow keys, so a
   person can read on. The first key brings it back (typing-engine.js,
   beginRunning). Nothing here runs once a test has begun. */
(function wirePeek() {
  const renderer = () => (engine && engine.renderer && engine.renderer.peekBy ? engine.renderer : null);
  const before = () => !!engine && !engine.running && (stage.dataset.state === "ready" || stage.dataset.state === "idle") && !!renderer();
  const line = () => parseFloat(getComputedStyle(textEl).lineHeight) || 28;
  textEl.addEventListener("wheel", (e) => {
    if (!before() || e.ctrlKey || e.deltaY === 0) return;
    const r = renderer();
    const dy = e.deltaMode === 1 ? e.deltaY * line() : e.deltaMode === 2 ? e.deltaY * textEl.clientHeight : e.deltaY;
    if (r.peekBy(dy)) e.preventDefault();
  }, { passive: false });
  let lastY = null;
  textEl.addEventListener("touchstart", (e) => { lastY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  textEl.addEventListener("touchmove", (e) => {
    if (lastY == null || e.touches.length !== 1 || !before()) return;
    const y = e.touches[0].clientY;
    const moved = renderer().peekBy(lastY - y);
    lastY = y;
    if (moved && e.cancelable) e.preventDefault();
  }, { passive: false });
  textEl.addEventListener("touchend", () => { lastY = null; }, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const k = e.key;
    if (k !== "ArrowDown" && k !== "ArrowUp" && k !== "PageDown" && k !== "PageUp") return;
    const a = document.activeElement;
    if (a && a !== document.body && a !== inputEl) return;
    if (!before()) return;
    const down = k === "ArrowDown" || k === "PageDown";
    const px = k.startsWith("Page") ? Math.max(line(), textEl.clientHeight - line()) : line();
    if (renderer().peekBy(down ? px : -px)) e.preventDefault();
  });
})();

bindModeBar();

/* Stop chip wiring — bound ONCE at module load. Each startEngine()
   updates window.__tt with the live engine reference, so the
   handlers below always finish the current session even after
   restarts. Three event types in case one of them gets eaten on a
   given platform: click (desktop + most mobile), touchend (iOS
   sometimes prefers it), pointerup (Android Chrome edge cases). */
(function wireStopButtons() {
  document.querySelectorAll("[data-tt-stop]").forEach(wireStopButton);
  /* The bar's Pause, on a computer: a press keeps the typing input's
     focus, as End test does, so the next key typed resumes the run. */
  const pause = document.getElementById("tt-bar-pause");
  if (pause) pause.addEventListener("mousedown", (e) => e.preventDefault());
})();
function wireStopButton(stopBtn) {
  if (!stopBtn) return;
  // Desktop: prevent input blur on mousedown so the engine doesn't
  // pause when clicking the chip. Don't preventDefault on
  // touch/pointer down -- that suppresses the click on mobile.
  stopBtn.addEventListener("mousedown", (e) => { e.preventDefault(); });
  let lastFire = 0;
  const doFinish = (e) => {
    // Debounce double-fires (touchend + click on the same tap).
    const now = Date.now();
    if (now - lastFire < 300) { if (e) e.preventDefault(); return; }
    lastFire = now;
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const eng = window.__tt;
    if (!eng) return;
    const st = stage.dataset.state;
    if (st !== "running" && st !== "ready") return;
    if (eng.startTs === 0) eng.startTs = performance.now();
    if (eng._pauseAt) eng.resumeTimer();
    eng._stopped = true;
    eng.finish();
  };
  stopBtn.addEventListener("click", doFinish);
  stopBtn.addEventListener("touchend", doFinish, { passive: false });
  stopBtn.addEventListener("pointerup", doFinish);
}

/* Random Mode button -- presents the user with a random mode +
   variant combo to keep practice fresh. Hooked to the toolbar. */
window.ttRandomMode = () => {
  const modes = [
    { mode: "time", duration: 30 },
    { mode: "time", duration: 60 },
    { mode: "time", duration: 120 },
    { mode: "words", words: 25 },
    { mode: "words", words: 50 },
    { mode: "words", words: 100 },
    { mode: "quote", quote: "short" },
    { mode: "quote", quote: "medium" },
    { mode: "quote", quote: "long" },
    { mode: "dialogue", dialogue: "short" },
    { mode: "dialogue", dialogue: "medium" },
    { mode: "dictionary", dictionary: "short" },
    { mode: "dictionary", dictionary: "medium" },
    { mode: "idiom" },
    { mode: "poem" },
    { mode: "zen" },
    { mode: "adaptive" },
  ];
  const pick = modes[Math.floor(Math.random() * modes.length)];
  const params = new URLSearchParams();
  params.set("mode", pick.mode);
  if (pick.duration) params.set("duration", String(pick.duration));
  if (pick.words) params.set("words", String(pick.words));
  if (pick.quote) params.set("quote", pick.quote);
  if (pick.dialogue) params.set("dialogue", pick.dialogue);
  if (pick.dictionary) params.set("dictionary", pick.dictionary);
  holdForLeaving();
  window.location.href = "/practice/?" + params.toString();
};

/* Settings and Stats open over this page, in a dialog (panels.js), and
   the page stays as it was underneath. A run going on is paused, as
   Pause pauses it: every key typed so far is kept, the clock stops, and
   the first key typed after the dialog closes carries on, as after
   Pause. It is never ended. A ranked run cannot pause (the server
   refuses a paused run), so it is left as it is. */
let panelProfile = "";
const profileNow = () => { try { const p = getActive() || profile; return JSON.stringify([p.settings, p.preferences]); } catch { return ""; } };
window.addEventListener("gt:panel-open", () => {
  panelProfile = profileNow();
  /* Spoken words stops while a panel is open, run or no run. */
  if (speaker) speaker.stop();
  const eng = window.__tt || engine;
  if (!eng || ranked || !eng.running || eng._pauseAt || stage.dataset.state !== "running") return;
  eng._userPaused = true;
  eng.pauseTimer("panel");
  paintPauseButton(eng);
});
/* A test whose tab is hidden is paused, as Pause pauses it, and the
   first key after the tab is back carries on (release 241). A browser
   stops a hidden tab's frames, and the bell of a timed test rang only
   on a frame, so a test left in another tab used to run on for as long
   as it was away. A ranked run cannot pause; its timed test still ends
   on time, since the engine refuses a key after the bell and caps the
   time at the test's length. */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden") return;
  const eng = window.__tt || engine;
  if (!eng || ranked || !eng.running || eng.finished || eng._pauseAt || stage.dataset.state !== "running") return;
  eng.pauseTimer("hidden");
  if (eng._pauseAt) {
    eng._userPaused = true;
    if (speaker) speaker.stop();
    paintPauseButton(eng);
  }
});

/* A change made in Settings: the theme, the picture, the fonts and the
   sounds are on the page already (Settings puts them there). What the
   test reads for itself is brought up to date when the dialog closes,
   as after the command line: the readouts and the look of the text at
   once, and a test not yet begun is drawn again, with the same words,
   so the cursor, the keyboard and the rules are the new ones. A run
   that is paused keeps the rules it began with; the next test has the
   change. */
window.addEventListener("gt:panel-close", (e) => {
  if (!e.detail || e.detail.kind !== "settings" || profileNow() === panelProfile) return;
  layoutCard();
  const fresh = getActive() || profile;
  Object.assign(prefs, fresh.preferences || {});
  if (settings && fresh.settings) Object.assign(settings, fresh.settings);
  if (fresh.settingsAt) profile.settingsAt = { ...fresh.settingsAt };
  reconcileFont();
  applyLookPrefs();
  /* A speed unit chosen in the Settings dialog: the readouts, the
     recent average and the next run's card use it at once, as they do
     after the command line (quickChanged). */
  applySpeedUnit();
  paintRecentAverage(fresh);
  writeFirstTest();
  rebootForQuick();
});
/* ── Read (the owner's request of 2 November 2026) ─────────────────
   A library text (a quote, idiom, poem, parable or book page) can be
   read in place of being typed: Read in the test bar, a toggle button
   (aria-pressed), shows the text from where the cursor is, and pressing
   it again types from there. Type this book (or poem, parable and so on)
   in it types from the paragraph being read. reader/practice-read.js draws the reader; it loads on
   the first press, so a run never waits for it.

   Read is off while a run is going, paused or not: a run measures the
   time between keys, and reading in the middle of one would either
   count the reading as typing or need a pause, and a paused test sets
   no best. So the button says it is unavailable (aria-disabled) from
   the first key until the run ends; ending it (Esc, End test) keeps the
   place, and Read then opens there. After a run, pressing Read first
   sets up the next run from where the last one stopped (the start of
   the text when it was finished), then shows the text: switching back
   is then only showing the text again.

   The button is in the HTML, shown only for a text from the library
   (html[data-read-text]): the head sets that from the address before
   anything is drawn (partials/practice/early-data.njk), and
   syncReadButton keeps it right after each new text, so it never
   appears late and moves nothing. */
const readBtn = document.getElementById("tt-read-btn");
const readHost = document.getElementById("tt-read");
const practicePage = stage.closest(".practice-page");
let readModule = null;
let readCtl = null;
let readOpening = false;
/* Counts the presses that close Read, so a reader still on its way when
   Read is pressed again is not drawn after all. */
let readToken = 0;
let firstTextUp = false;
const READ_MODES = new Set(["quote", "idiom", "poem", "parable"]);
/* The id of the library text on the page: a piece's own, or the myth's,
   the recipe's or the letter's, which the puzzle run holds. */
function readItemId() {
  if (LONG_PD_MODES.has(state.mode)) return puzzle && puzzle.round && puzzle.round.id ? puzzle.round.id : null;
  return state._customMeta && state._customMeta.sourceId ? state._customMeta.sourceId : null;
}
function readKind() {
  if (ranked || activeChallenge) return null;
  if (LONG_PD_MODES.has(state.mode)) return readItemId() ? state.mode : null;
  if (READ_MODES.has(state.mode)) return state._customMeta && state._customMeta.sourceId ? state.mode : null;
  if (state.mode === "book" && state.bookSlug && !isCustomBook(state.bookSlug) && state._book) return "book";
  return null;
}
function paintReadBusy() {
  if (!readBtn) return;
  const busy = document.body.hasAttribute("data-running");
  if (busy) readBtn.setAttribute("aria-disabled", "true");
  else readBtn.removeAttribute("aria-disabled");
}
function syncReadButton() {
  if (!readBtn) return;
  document.documentElement.toggleAttribute("data-read-text", !!readKind());
  paintReadBusy();
}
if (readBtn) new MutationObserver(paintReadBusy).observe(document.body, { attributes: true, attributeFilter: ["data-running"] });

/* Where the cursor is in the whole text: before a run, where the text
   starts (a saved spot, or the top) plus what has been typed; after
   one, where it stopped. */
function cursorSpot() {
  const full = state._spotFull != null ? state._spotFull : state._lastTarget;
  const at = stage.dataset.state === "done"
    ? Number(state._afterRunAt) || 0
    : (state._resumeFrom || 0) + (Number(engine && engine.cursor) || 0);
  return { full, at };
}

/* Set up the next run from a spot: { at } in the text on the page, or
   for a book { ch, page, at } (a page of a chapter) or { at } in the
   page or paragraph on the page. Resolves once the text is drawn. */
async function typeFromSpot(spec) {
  const kind = readKind();
  if (!kind) return;
  const at = Math.max(0, Number(spec.at) || 0);
  if (kind === "book") {
    const ch = spec.ch != null ? spec.ch : state.bookCh || 0;
    if (spec.page != null && (spec.page !== state.bookPage || ch !== state.bookCh)) {
      await applyAdvance({ kind: "book", ch, page: spec.page });
    }
    const key = spotKey({ book: state.bookSlug, ch: state.bookCh, page: state.bookPage, para: state.bookParaId });
    startAt = at > 0 ? { key, at } : null;
    /* From the top of the page: the same page, not the saved spot. */
    if (!(at > 0)) lastSpotKey = key;
  } else if (LONG_PD_MODES.has(kind)) {
    /* A myth, a recipe or a letter: pinned by its id (?pz=), as a poem is
       by its own, so the next run types the same one from the spot. */
    const sid = readItemId();
    if (params.get("pz") !== sid) {
      params.set("pz", sid);
      const from = params.get("from");
      try { history.replaceState(null, "", `/practice/?mode=${kind}&pz=${encodeURIComponent(sid)}${from ? `&from=${encodeURIComponent(from)}` : ""}`); } catch {}
    }
    const key = spotKey({ kind, id: sid });
    startAt = at > 0 ? { key, at } : null;
    if (!(at > 0)) lastSpotKey = key;
  } else if (kind === "poem" || kind === "parable" || ((kind === "quote" || kind === "idiom") && at > 0 && state._customMeta && state._customMeta.sourceId)) {
    /* A piece picked at random is pinned by its id first, as Next does
       (applyAdvance), so the next run types the same one and the spot
       has a text to belong to. A quote or an idiom too, typed from a
       spot inside it. */
    const sid = state._customMeta.sourceId;
    const idParam = kind === "quote" ? "qid" : kind === "idiom" ? "iid" : "pid";
    if (params.get(idParam) !== sid) {
      params.set(idParam, sid);
      const from = params.get("from");
      const q = kind === "quote" ? `mode=quote&quote=id&qid=${encodeURIComponent(sid)}` : `mode=${kind}&${idParam}=${encodeURIComponent(sid)}`;
      try { history.replaceState(null, "", `/practice/?${q}${from ? `&from=${encodeURIComponent(from)}` : ""}`); } catch {}
    }
    const key = spotKey({ kind, id: state._customMeta.spot || sid });
    startAt = at > 0 ? { key, at } : null;
    if (!(at > 0)) lastSpotKey = key;
  } else {
    /* A quote or an idiom from its start: the same text again, from the
       top, with everything that describes it. */
    const full = state._spotFull != null ? state._spotFull : state._lastTarget;
    if (full != null) state._repeatTarget = full;
  }
  resultsEl.hidden = true;
  await boot();
}

/* ── Highlights and notes on the text (highlights/practice-hl.js) ──
   A library piece, a book's page or one of your texts takes highlights
   before and after a run; the module loads with the first such text. */
let hlModule = null;
function highlightText() {
  if (ranked || activeChallenge || state.lessonId != null || state.drillId) return null;
  const full = state._spotFull != null ? state._spotFull : state._lastTarget;
  if (state.mode === "book" && state.bookSlug && state._book) {
    const book = state._book;
    const c = state.bookCh != null && book.chapters[state.bookCh] ? state.bookCh : 0;
    const ch = book.chapters[c];
    if (!ch || !Array.isArray(ch.paragraphs)) return null;
    const ids = ch.paragraphs.map((p) => p.id);
    /* The page as drawn: from its first paragraph (before a saved spot
       cut it), as many as the page holds. */
    let start = -1, count = 0;
    if (state.bookPage != null) {
      const starts = chapterPageStarts(ch);
      start = starts[state.bookPage] != null ? starts[state.bookPage] : -1;
      count = start >= 0 ? (state.bookPage + 1 < starts.length ? starts[state.bookPage + 1] : ch.paragraphs.length) - start : 0;
    } else {
      start = ids.indexOf(state.bookParaId || ids[0]);
      count = start >= 0 ? 1 : 0;
    }
    if (start < 0 || !count) return null;
    const custom = isCustomBook(state.bookSlug);
    return {
      text: custom ? `own:${customBookId(state.bookSlug)}` : `book:${state.bookSlug}`,
      ch: c, title: book.title || "", by: book.author || "", where: readingForm(ch.title || ""),
      chapter: ch.paragraphs.map((p) => p.text), first: start, count, canonical: true,
    };
  }
  if (full == null) return null;
  const blocks = Array.isArray(full) ? full.map(String) : [String(full)];
  const meta = state._customMeta || {};
  if (READ_MODES.has(state.mode) && meta.sourceId) return { text: `${state.mode}:${meta.sourceId}`, ch: 0, title: state._customTitle || meta.title || "", by: meta.author || "", blocks };
  if (state.mode === "custom" && meta.kind && meta.sourceId && READ_MODES.has(meta.kind)) return { text: `${meta.kind}:${meta.sourceId}`, ch: 0, title: state._customTitle || meta.title || "", by: meta.author || "", blocks };
  return null;
}
/* The characters drawn before a resumed run line up with the text from
   its start (one per UTF-16 unit, which a letter outside the Basic
   Multilingual Plane is not). */
function hlBeforeFits(r) {
  return Array.isArray(r.before) && r.before.length > 0 && r.before.length === (state._resumeFrom || 0);
}
function syncHighlights() {
  const next = highlightText();
  if (!next && !hlModule) return;
  const host = {
    textEl,
    /* With the text a resumed run leaves behind (renderer.before), which
       is the whole text up to the spot, so a highlight there shows too. */
    getChars: () => {
      const r = engine && engine.renderer;
      if (!r) return null;
      return hlBeforeFits(r) ? r.before.concat(r.chars) : r.chars;
    },
    resumeFrom: () => {
      const r = engine && engine.renderer;
      return r && hlBeforeFits(r) ? 0 : state._resumeFrom || 0;
    },
    focusInput: () => { if (!seqFocus() && engine && engine.capture) engine.capture.focus(); },
  };
  (hlModule ? Promise.resolve(hlModule) : import("../highlights/practice-hl.js").then((m) => (hlModule = m)))
    .then((m) => m.setText(next, host))
    .catch((err) => console.error(err));
}

/* Show the reader in the text's place. */
async function openRead() {
  const kind = readKind();
  if (!kind || readCtl || readOpening || !readHost) return;
  if (document.body.hasAttribute("data-running")) return;
  readOpening = true;
  const token = readToken;
  try {
    let spot = cursorSpot();
    if (stage.dataset.state === "done") {
      await typeFromSpot({ at: spot.at });
      spot = cursorSpot();
    }
    if (!readKind() || token !== readToken) return;
    if (!readModule) readModule = await import("../reader/practice-read.js");
    if (token !== readToken) return;
    const book = state._book;
    const ctx = {
      host: readHost,
      kind,
      id: kind === "book" ? state.bookSlug : readItemId(),
      full: spot.full,
      at: spot.at,
      meta: state._customMeta ? { ...state._customMeta, title: state._customTitle || state._customMeta.title } : null,
      onTypeFrom: (spec) => { closeRead({ focus: false }); typeFromSpot(spec).then(focusText); },
    };
    if (kind === "book") {
      ctx.book = {
        title: book.title, author: book.author,
        chapters: book.chapters.map((c) => ({ title: c.title, n: chapterSize(c) })),
        sig: bookSig(book),
        ch: state.bookCh || 0, page: state.bookPage, paraId: state.bookParaId,
        load: async (c) => ((await loadBookPart(book, c)) ? book.chapters[c].paragraphs.map((x) => x.text) : null),
      };
      /* A Wikipedia article's place is the article's ("wiki:<lang>:<id>",
         engine/reading.js), as in the reader page. */
      if (isWiki()) ctx.readAs = { kind: "wiki", id: state.bookSlug.slice(5) };
      /* A song's place is the song's ("song:<id>"), as in the reader. */
      if (isSong()) ctx.readAs = { kind: "song", id: state.bookSlug.slice(5) };
      if (isEb()) ctx.readAs = { kind: "eb", id: state.bookSlug.slice(3) };
      if (shortKind()) ctx.readAs = { kind: shortKind(), id: state.bookSlug.slice(shortKind().length + 1) };
      /* A rhyme's and a tongue twister's, theirs ("rhyme:<id>", "twister:<id>"). */
      if (isRhyme()) ctx.readAs = { kind: rhymeKind(), id: state.bookSlug.slice(rhymeKind().length + 1) };
    }
    practicePage.setAttribute("data-reading", "");
    /* The test bar's typing controls step aside (reader.css): on a phone
       the bar is in the header, outside the page. */
    document.documentElement.setAttribute("data-read-mode", "");
    stage.dataset.reading = "true";
    readHost.hidden = false;
    readBtn.setAttribute("aria-pressed", "true");
    if (document.activeElement === inputEl) inputEl.blur();
    readCtl = await readModule.openRead(ctx);
    if (!readCtl || token !== readToken) closeRead({ focus: token === readToken });
  } catch (err) {
    console.error(err);
    closeRead({ focus: true });
    toast("The text could not be shown to read. Check your connection, then press Read again.", "bad");
  } finally {
    readOpening = false;
  }
}
/* Put the text back. The run waiting behind the reader is the one from
   the spot, so this is all switching back takes. */
function closeRead({ focus } = {}) {
  if (!readCtl && !(practicePage && practicePage.hasAttribute("data-reading"))) return;
  if (readCtl) { readCtl.destroy(); readCtl = null; }
  if (practicePage) practicePage.removeAttribute("data-reading");
  document.documentElement.removeAttribute("data-read-mode");
  delete stage.dataset.reading;
  if (readHost) readHost.hidden = true;
  if (readBtn) readBtn.setAttribute("aria-pressed", "false");
  if (focus) focusText();
}
function focusText() {
  if (!seqFocus() && engine && engine.capture && !needsTap()) engine.capture.focus();
  else if (readBtn && readBtn.offsetParent) readBtn.focus({ preventScroll: true });
}
if (readBtn) {
  readBtn.addEventListener("click", () => {
    if (readBtn.getAttribute("aria-disabled") === "true") {
      toast("Read waits until the test ends. End it, and Read opens where you stopped.");
      return;
    }
    /* The first text is still being set up: the press is kept, as one made
       before this listener is, and the end of the first boot opens it. */
    if (!firstTextUp) { window.ttReadAsked = true; return; }
    if (readCtl || readOpening) { readToken++; closeRead({ focus: true }); }
    else openRead();
  });
  /* From here this listener answers; the button's own onclick (the
     test bar) keeps a press made before it, for the first boot below. */
  window.ttReadReady = true;
}
/* Escape while reading switches back to the text. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !readCtl) return;
  if (e.target && e.target.closest && e.target.closest("dialog, [role='menu']")) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  readToken++;
  closeRead({ focus: true });
}, true);

/* A test no key has reached: Escape has nothing to end. */
function untouched(st) {
  return st === "ready" && !!engine && !engine.totalKeystrokes;
}
/* Document-level Escape fallback. The engine's input-capture
   listens for Escape on the inputEl only, so once focus moves away
   (e.g. user clicked Stop, then clicked outside, then tried Esc),
   the engine's handler stops firing. Catch Esc on document so the
   keystroke always gets a chance to end the session. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!engine) return;
  /* Reading (above): no run to end. */
  if (stage.dataset.reading === "true") return;
  /* An Escape inside a dialog or a menu (the phone sheet) closes
     that, and nothing else. */
  if (e.target && e.target.closest && e.target.closest("dialog, [role='menu']")) return;
  const st = stage.dataset.state;
  /* Quick restart on Esc. Esc then RESTARTS and must not also end the
     run: ending is what saves a session. The typing input handles its
     own Esc and stops it from reaching here (input-capture.js); this
     is the same answer for an Esc pressed while focus is elsewhere.
     On the results card it restarts too, but only from the card or
     the bare page, so an Esc that closes a dialog stays just that. */
  if (testConfig(getActive() || profile).quickRestart === "esc") {
    const onCard = st === "done" && (resultsEl.contains(document.activeElement) || document.activeElement === document.body);
    if (st === "running" || st === "ready" || onCard) {
      e.preventDefault();
      window.ttRestart();
    }
    return;
  }
  if (st !== "running" && st !== "ready") return;
  if (untouched(st)) return;
  e.preventDefault();
  if (engine.startTs === 0) engine.startTs = performance.now();
  /* As the other stop paths do: a paused run is resumed first, so the
     pause is not counted and is marked in the log. */
  if (engine._pauseAt) engine.resumeTimer();
  engine._stopped = true;
  engine.finish();
});


/* ── A long text: restart the paragraph, skip a sentence or a paragraph
   (the owner's request of 7 November 2026, for typing books) ─
   The keys are the typing input's (engine/input-capture.js: Tab,
   Shift+Enter, Ctrl+Enter or Cmd+Enter); the same three are buttons
   beside Restart, or over the text on a phone. The engine does the work and the log keeps
   it (TypingEngine.restartParagraph and skip); this page says what
   happened, marks no skipped paragraph typed, and says on the card how
   much was skipped. */
const longTextItems = [...document.querySelectorAll("[data-long-text-action]")];
/* The three are buttons with the text's other actions (typing-shell.njk,
   #tt-mode-acts), shown by html[data-long-text], which the head sets
   from the address first (early-data.njk). The ? list (shortcuts.js)
   reads it too, and names these keys only then. */
function syncLongTextItems() {
  document.documentElement.toggleAttribute("data-long-text", longTextRun());
}
for (const el of longTextItems) {
  el.addEventListener("click", () => {
    const eng = window.__tt || engine;
    if (!eng || stage.dataset.state === "done") return;
    eng.longTextAction(el.dataset.longTextAction);
    /* Back to the text, once the menu has closed, so the next key types. */
    setTimeout(focusText, 0);
  });
}
/* A short line over the text, read by a screen reader too, gone after a
   moment or at the next restart prompt. */
let flashTimer = 0;
function flashPrompt(line) {
  const p = stage.querySelector(".tt-restart-prompt");
  if (!p || stage.dataset.restartArmed || stage.dataset.state === "done") return;
  p.textContent = line;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { if (p.textContent === line && !stage.dataset.restartArmed) p.textContent = ""; }, 1800);
}
function toldLongText(name, out) {
  if (name === "restart-paragraph") {
    if (out === "refused") toast("Backspace is limited. Set it to Allowed in Settings to use Restart paragraph.");
    else if (out === "restarted") flashPrompt("Back to the start of the paragraph");
    else if (out === "start") flashPrompt("The cursor is at the start of the paragraph already.");
    return;
  }
  if (!(out > 0)) {
    flashPrompt("There is nothing left to skip.");
    return;
  }
  flashPrompt(name === "skip-sentence" ? "Sentence skipped. It counts toward nothing." : "Paragraph skipped. It counts toward nothing.");
}
/* "2 sentences and 1 paragraph", for the card. */
function skippedText(sk) {
  if (!sk || !(sk.chars > 0)) return "";
  const n = (k, word) => `${k} ${word}${k === 1 ? "" : "s"}`;
  const parts = [];
  if (sk.sentences) parts.push(n(sk.sentences, "sentence"));
  if (sk.paragraphs) parts.push(n(sk.paragraphs, "paragraph"));
  if (sk.parts) parts.push(n(sk.parts, "part"));
  const what = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0] || "part of the text";
  return `You skipped ${what}, ${n(sk.chars, "character")} in all. They count toward nothing, and a paragraph with a skipped part is not marked typed.`;
}
/* Does a run's skipped part fall in [a, b)? */
function skippedWithin(result, a, b) {
  const spans = Array.isArray(result && result.skippedSpans) ? result.skippedSpans : [];
  return spans.some(([from, to]) => from < b && to > a);
}

/* ── Previous quote and Next quote ────────────────────────────────────
   The quotes of this visit, in the order they came, and where in them
   the test is: Previous goes back one, Next goes forward again, and
   past the newest one Next draws a fresh quote of the chosen length,
   as Restart and the card's Next quote always have. Kept for the tab
   (sessionStorage), so a Next quote that loads a page, from today's
   quote or one opened by its id, keeps the way back. The length chosen
   stays as it is either way. */
const QUOTE_TRAIL_KEY = "tt:quote-trail";
const QUOTE_TRAIL_MAX = 50;
const quoteTrail = (() => {
  try {
    const t = JSON.parse(sessionStorage.getItem(QUOTE_TRAIL_KEY) || "null");
    if (t && Array.isArray(t.ids)) {
      const ids = t.ids.filter((x) => typeof x === "string" && x.length < 80).slice(-QUOTE_TRAIL_MAX);
      const pos = Number.isInteger(t.pos) ? Math.min(Math.max(-1, t.pos), ids.length - 1) : ids.length - 1;
      return { ids, pos };
    }
  } catch {}
  return { ids: [], pos: -1 };
})();
function saveQuoteTrail() {
  try { sessionStorage.setItem(QUOTE_TRAIL_KEY, JSON.stringify(quoteTrail)); } catch {}
}
/* Drop from the trail every id that is not a quote on the site now (one
   taken off since this tab had it), keeping the place on the quote the
   test is at, or the nearest one before it. */
function pruneQuoteTrail(isLive) {
  if (!quoteTrail.ids.length) return;
  const live = { has: isLive };
  if (quoteTrail.ids.every((id) => live.has(id))) return;
  let pos = -1;
  const ids = [];
  quoteTrail.ids.forEach((id, i) => {
    if (!live.has(id)) return;
    ids.push(id);
    if (i <= quoteTrail.pos) pos = ids.length - 1;
  });
  quoteTrail.ids = ids;
  quoteTrail.pos = ids.length ? Math.max(pos, 0) : -1;
  saveQuoteTrail();
  syncQuoteSteps();
}
/* A quote drawn fresh (not by Previous or Next): it becomes the newest,
   and any quotes after the place the test was at are let go, as a
   browser's Forward is after a new page. */
function noteQuote(id) {
  if (!id || quoteTrail.ids[quoteTrail.pos] === id) return;
  quoteTrail.ids = quoteTrail.ids.slice(0, quoteTrail.pos + 1);
  quoteTrail.ids.push(id);
  if (quoteTrail.ids.length > QUOTE_TRAIL_MAX) quoteTrail.ids.splice(0, quoteTrail.ids.length - QUOTE_TRAIL_MAX);
  quoteTrail.pos = quoteTrail.ids.length - 1;
  saveQuoteTrail();
}
const quoteTest = () => state.mode === "quote" && !ranked && !rankedParam && !activeChallenge && !challengeId;
const quoteStepEls = [...document.querySelectorAll("[data-quote-step]")];
function syncQuoteSteps() {
  const on = quoteTest();
  document.documentElement.toggleAttribute("data-quote-test", on);
  for (const el of quoteStepEls) {
    if (el.dataset.quoteStep === "prev") {
      if (quoteTrail.pos > 0) el.removeAttribute("aria-disabled");
      else el.setAttribute("aria-disabled", "true");
    }
  }
}
window.ttQuoteStep = (dir) => {
  if (!quoteTest()) return;
  if (dir < 0) {
    if (quoteTrail.pos <= 0) {
      toast("This is the first quote you have had in this tab, so there is no quote before it.");
      return;
    }
    quoteTrail.pos--;
    state._quoteFromTrail = quoteTrail.ids[quoteTrail.pos];
  } else if (quoteTrail.pos < quoteTrail.ids.length - 1) {
    quoteTrail.pos++;
    state._quoteFromTrail = quoteTrail.ids[quoteTrail.pos];
  } else if (state.quote === "daily" || params.get("qid")) {
    /* Today's quote, or one by its id: Restart would bring the same one
       back, so the next is a random one, as the card's Next quote has
       always been. */
    location.href = "/practice/?mode=quote&quote=random";
    return;
  }
  saveQuoteTrail();
  window.ttRestart("quote-step");
  setTimeout(focusText, 0);
};
/* Back to a text just skipped (plans/race-and-replay-polish.md, S4). The
   texts this page drew this visit, in order, for the tests whose Next
   draws another in the page: words and time tests, dialogue, a
   dictionary entry, an idiom, a poem and a parable, and the rest that
   restart for it. Quotes keep their own trail above, which this does
   not touch. Kept in memory only, so a reload or another test starts
   it afresh. A text whose Next is a link to the next one in a list (a
   fact, a song) is a page each time and has its own trail (pageTrailOn). Each entry is the text and what describes it. */
const TEXT_HIST_MAX = 50;
const TEXT_HIST_META = ["_customMeta", "_customTitle", "_customLessonId", "_pageParaIds", "_pageParaEnds", "_totalPages", "_bookTitle", "_bookAlone", "_bookAuthor", "_extras", "_dictNext", "_mods", "_modSet", "_wordPractice", "_practiceKind"];
const textHist = { sig: "", items: [], pos: -1 };
function textHistOn() {
  return !ranked && !rankedParam && !activeChallenge && !challengeId && !state.lessonId && !state.drillId && state._reviewAfter == null
    && !state.bookSlug && !state.customId && state.mode !== "custom" && state.mode !== "quote" && !state._dailyText && !state._hourText
    && !state._wordPractice && !state._customLessonId && !(puzzle && puzzle.owns(state.mode))
    && !["in", "did", "iid", "pid", "wid", "qid", "collection", "practice", "daily", "hour"].some((k) => params.has(k));
}
function textHistSig() {
  return [state.mode, state.language, state.words, state.duration, state.dialogue, state.dictionary, state.layout].join("|");
}
function noteText(target) {
  if (state._histUsed) { state._histUsed = false; return; }
  if (!textHistOn() || state._isRepeat || typeof target !== "string") return;
  const sig = textHistSig();
  if (textHist.sig !== sig) { textHist.sig = sig; textHist.items = []; textHist.pos = -1; }
  const meta = {};
  for (const k of TEXT_HIST_META) meta[k] = state[k];
  textHist.items = textHist.items.slice(0, textHist.pos + 1);
  textHist.items.push({ target, meta });
  if (textHist.items.length > TEXT_HIST_MAX) textHist.items.splice(0, textHist.items.length - TEXT_HIST_MAX);
  textHist.pos = textHist.items.length - 1;
}
/* The same for a text whose Next opens a page of its own (a fact, a
   self-talk line, a song): the addresses of the pages typed in this tab,
   in order, kept in sessionStorage as the quote trail is (and in memory
   where storage is refused, which a new page loses). It starts afresh
   when the kind changes. */
const PAGE_TRAIL_KEY = "gt-page-trail";
let pageTrailMem = null;
function pageTrailOn() {
  return !ranked && !rankedParam && !activeChallenge && !challengeId && !state.lessonId && !state.drillId
    && !!state.bookSlug && !state._bookMissing && !state.customId && !isCustomBook(state.bookSlug) && !!(shortKind() || isSong())
    && !todayPick;
}
const pageKind = () => (isSong() ? "song" : shortKind() || "");
function readPageTrail() {
  let t = null;
  try { t = JSON.parse(sessionStorage.getItem(PAGE_TRAIL_KEY) || "null"); } catch {}
  if (!t || !Array.isArray(t.urls)) t = pageTrailMem;
  if (!t || t.kind !== pageKind() || !Array.isArray(t.urls) || !Number.isInteger(t.pos)) return { kind: pageKind(), urls: [], pos: -1 };
  return t;
}
function writePageTrail(t) {
  pageTrailMem = t;
  try { sessionStorage.setItem(PAGE_TRAIL_KEY, JSON.stringify(t)); } catch {}
}
function notePage() {
  if (!pageTrailOn() || state._isRepeat) return;
  const here = location.pathname + location.search;
  const t = readPageTrail();
  if (t.urls[t.pos] === here) return;
  if (t.urls[t.pos - 1] === here) t.pos--;
  else if (t.urls[t.pos + 1] === here) t.pos++;
  else {
    t.urls = t.urls.slice(0, t.pos + 1);
    t.urls.push(here);
    if (t.urls.length > TEXT_HIST_MAX) t.urls.splice(0, t.urls.length - TEXT_HIST_MAX);
    t.pos = t.urls.length - 1;
  }
  writePageTrail(t);
}
/* Next on such a card goes on through the pages already visited, in
   order, before the list's own next. */
document.addEventListener("click", (e) => {
  const a = e.target && e.target.closest && e.target.closest("#tt-next-page");
  if (!a || !pageTrailOn() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  const t = readPageTrail();
  if (t.pos < 0 || t.pos >= t.urls.length - 1 || t.urls[t.pos] !== location.pathname + location.search) return;
  e.preventDefault();
  t.pos++;
  writePageTrail(t);
  location.href = t.urls[t.pos];
}, true);

/* Whether the card can go back one text: through the quote trail for a
   quote, the page trail for a fact, a line or a song, textHist for the
   rest. */
function canTextBack() {
  if (quoteTest()) return quoteTrail.pos > 0;
  if (pageTrailOn()) { const t = readPageTrail(); return t.pos > 0 && t.urls[t.pos] === location.pathname + location.search; }
  return textHistOn() && textHist.sig === textHistSig() && textHist.pos > 0;
}
window.ttTextStep = (dir) => {
  if (dir >= 0) return;
  if (quoteTest()) { window.ttQuoteStep(-1); return; }
  if (!canTextBack()) return;
  if (pageTrailOn()) {
    const t = readPageTrail();
    t.pos--;
    writePageTrail(t);
    location.href = t.urls[t.pos];
    return;
  }
  textHist.pos--;
  state._histPick = textHist.items[textHist.pos];
  window.ttRestart("text-step");
  setTimeout(focusText, 0);
};
/* Shift + Enter on the results card goes back one text, as Enter goes on
   to the next. Only there: in a book it skips a sentence while typing. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !e.shiftKey || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (resultsEl.hidden || stage.dataset.state !== "done") return;
  const a = document.activeElement;
  const free = !a || a === document.body || a === resultsEl
    || (resultsEl.contains(a) && !a.closest("a[href], button, input, select, textarea, summary, [role], [contenteditable], [tabindex='0']"));
  if (!free || !canTextBack()) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  window.ttTextStep(-1);
}, true);
/* Search quotes (pages/quote-search.js, loaded on the first press): a
   dialog that finds a quote by its words, author, work or year, and
   types the one chosen here, at once. */
window.ttTypeQuote = (id) => {
  if (!quoteTest() || !id) return;
  state._quotePick = String(id);
  state._repeatTarget = null;
  window.ttRestart("quote-step");
  setTimeout(focusText, 0);
};
async function openQuoteSearchFrom(from) {
  if (!quoteTest()) return false;
  try {
    const m = await import("./quote-search.js");
    await m.openQuoteSearch({ from, typeQuote: window.ttTypeQuote });
    return true;
  } catch (e) {
    console.warn("[quote search]", e);
    toast("Search quotes did not load. Check your connection, then try again.");
    return false;
  }
}
const quoteSearchBtn = document.getElementById("tt-bar-search-quote");
if (quoteSearchBtn) quoteSearchBtn.addEventListener("click", () => openQuoteSearchFrom(quoteSearchBtn));
for (const el of quoteStepEls) {
  el.addEventListener("click", () => {
    if (el.getAttribute("aria-disabled") === "true") {
      toast("This is the first quote you have had in this tab, so there is no quote before it.");
      return;
    }
    window.ttQuoteStep(el.dataset.quoteStep === "prev" ? -1 : 1);
  });
}

/* Show the word, in words, for a screen reader (a11y/test-reader.js). */
function sayShown(what, text) { if (srReader) srReader.describe(`The ${what} is ${text}.`); }
/* What a run of its own kind needs is asked for by that kind: a puzzle, a
   dictation, an endurance run (plans/front-page-speed.md, step 2). The
   address names each, so it is here before the first text or not at all.
   boot() asks for the puzzles' part again if a change made without a new
   page ends on one. */
let puzzleComing = null;
function loadPuzzle() {
  puzzleComing ||= import("./puzzle-run.js").then(({ createPuzzle }) => { puzzle = createPuzzle({ params, state, onShown: sayShown, blocked: () => !!(ranked || rankedParam || activeChallenge || challengeId), esc: htmlEscape, speed: (w) => sp(w), onMissing: (t) => { state._missingText = t; }, refuse: (mode) => (mode === "math" && mathNone ? MATH_NONE : "") }); });
  puzzleComing.catch(() => { puzzleComing = null; });
  return puzzleComing;
}
await Promise.all([
  isPuzzleMode(state.mode) ? loadPuzzle().catch(() => { /* boot() says so */ }) : null,
  params.get("dictation") === "1" ? import("./dictation-run.js").then(({ createDictation }) => { dictation = createDictation({ params, state, onShown: sayShown, blocked: () => !!(ranked || rankedParam || activeChallenge || challengeId || state._dictBlocked), esc: htmlEscape }); }) : null,
  params.get("endurance") === "1" ? import("./endurance-run.js").then(({ createEndurance }) => { endurance = createEndurance({ params, state, restart: () => boot(), updateActive, getActive, speedText: (w) => sp(w), speedValue: (w) => spv(w), esc: htmlEscape }); }) : null,
]);
takeKeptMath();
takeAskedLength();
/* Read pressed while the page was still loading (the test bar keeps the
   press): it opens once the first text is set up. */
boot().then(() => {
  firstTextUp = true;
  if (!window.ttReadAsked) return;
  window.ttReadAsked = false;
  openRead();
});
