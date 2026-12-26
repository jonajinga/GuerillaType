import { KEYED_LISTS, stampList } from "./engine/keyed-lists.js";
import { ensureZenBests } from "./engine/zen-bests.js";
import { nowIso as clockNowIso } from "./util/clock.js";
import { read, write, writeText, getMeta, setMeta, getDeviceId, clearOldBests, clearOldXp, dropRetiredFields, keepDamaged, KEY_PROFILES, KEY_ACTIVE, KEY_RUNNING, KEY_SYNC_DELETES, SCHEMA_VERSION } from "./storage.js";
import { upgradeCollection, upgradeCollections } from "./engine/collection-items.js";
import { PROFILES_SOFT_LIMIT, SESSIONS_SHRINK_STEPS } from "./engine/limits.js";
import { localDayIso } from "./util/format.js";
import { failRulesAlso, RULE_GROUP_IDS } from "./engine/test-rules.js";
import { cursorLook } from "./util/cursor-look.js";
import { DEEP_PREFERENCES, DROPPED_PARTS, dropLayout } from "./engine/pref-depth.js";
import { adultsOnly } from "./room.js";

const SHRINK_STEPS = SESSIONS_SHRINK_STEPS.length;

const DEFAULT_SETTINGS = {
  layout: "qwerty",
  language: "en-1k",
  theme: "system",
  punctuation: false,
  numbers: false,
  freedom: true,        // allow forward typing past errors
  blindMode: false,     // don't show correctness highlight (advanced)
  sound: false,
  caret: "line",        // the cursor's shape: util/cursor-look.js CURSOR_SHAPES
  showLiveWPM: false,   // timer only while typing (plans/app.md, decision 15); see liveSpeedOn()
  smoothCaret: true,
  dailyGoalSec: 600,    // never shown or read; the daily goal is preferences.dailyGoal
};

const DEFAULT_PREFERENCES = {
  stopOnError: false, forgiveErrors: false, spaceSkipsWords: false,
  whitespaceMark: "none", soundTheme: "off", soundVolume: 0.5,
  // The on-screen keyboard is OFF by default, lessons included (the
  // owner's decision of 31 October 2026, plans/app.md 39): one click
  // away on the practice page and in Settings, and remembered. Finger
  // colors stay on, so the keyboard looks right the day it is turned on.
  // A profile made before this keeps the value it has stored.
  showVirtualKeyboard: false, keyboardFingerColors: true,
  haptics: false,       // a buzz on a mistake, where the phone supports it (decision 38)
  gameLength: {},       // "timed" or "endless", by game, where a game has both (games/shell.js); empty until chosen
  gameMode: {},         // the mode last played, by game, where a game opens on it (games/shell.js, keepsMode); empty until played
  fireWords: "",        // the list a watch in Keep the Fire is kept on; empty, the common words (games/fire.js)
  gamePlace: {},        // where a game is set, by game, where it has places to choose (Fireworks); empty until chosen
  firePlace: "clearing", // where the fire is kept in Keep the Fire: a look, and no rule (games/fire-stage.js PLACES)
  fire: "wood",         // the fire that burns in Keep the Fire: a look, and no rule (games/fire-stage.js FIRES)
  gamePace: {},         // the pace chosen in each game's mode, by the mode's key; empty, near your own speed (games/pace.js)
  gameMusic: true, gameMusicVolume: 0.3,   // the games' music (games/score/music.js)
  gameSounds: true, gameSoundVolume: 0.3,   // the games' own sounds, on at a low volume (games/sounds.js; the owner, December 22, 2026)
  soundRelease: true,   // with the key sound Your keyboard: the quieter sound as a key comes up (release K4)
  showTicker: false,
  reportFrequency: "word",
  hideUI: false, hideToolbar: false, autoScroll: true, ignoreCapitalization: false,
  /* M7b. Type through the selected layout's key map instead of the OS
     layout. Off by default: existing behaviour is unchanged. */
  layoutEmulate: false,
  skipPunctuation: false,
  cursorStyle: "line",
  typingFont: "jetbrains-mono",
  customThemes: [],
  /* A random background picture after each run: "off" until chosen
     (engine/backgrounds.js, RANDOM_BACKGROUND_SETS). */
  randomBackground: "off",
  /* The background picture's brightness, saturation and opacity, in
     percent (engine/backgrounds.js, BRIGHTNESS_LEVELS and the rest): the
     picture as it is. With the dimming and blur, they apply to any
     picture, your own (own-picture.js) included. */
  backgroundBrightness: 100, backgroundSaturation: 100, backgroundOpacity: 100,
  // Per-mode auto-advance switches, keyed by the mode family the
  // practice page derives (time, words, quote, custom, book, lesson,
  // drill, challenge, adaptive, idiom, poem, parable). Missing = off.
  autoAdvance: {},
  /* "This device has a physical keyboard", the Settings switch under
     Auto-advance. The browser cannot tell an iPad with a Magic
     Keyboard from an iPad without one: both report the touch-first
     media query and a tablet user agent, so isMobileLike() in
     typing-engine.js says soft keyboard and the site waits for a tap
     before every run. This is the user overruling that, per device
     (it lives in the profile, which is per browser). Off by default:
     the tap-to-start path is the safe direction to be wrong in. */
  physicalKeyboard: false,
  /* The typing keyboard (engine/virtual-keyboard.js): the site's own
     keyboard, typed by touch, in place of the device's. "on" and "off" are a
     person's choices, and "auto" is none yet: which places start with it then
     is keyboards/touch-choice.js's to say. All three stay on the device
     (DEVICE_PREFERENCES in sync/merge.js). */
  mobileKeyboard: "auto",
  touchKeysSize: 0, touchKeysForm: "full",
  /* Test behaviour (Settings -> "Test behaviour"). Every default is
     "what the site did before the setting existed". Profiles written
     before these keys were added simply lack them, and every reader
     goes through testConfig() below, which fills the gaps, so no
     migration and no schema bump is needed.
     stopOnError (declared above as false) is now "off" | "word" |
     "letter"; an old profile's true reads as "letter", false as "off". */
  difficulty: "normal",       // normal | expert | master
  minWpm: 0, minAcc: 0, minBurst: 0,   // 0 = off
  /* The kinds of practice the four above also apply to (the owner's
     decision of 2 November 2026; engine/test-rules.js, RULE_GROUPS): a
     map of switches by group, { lessons: true }, like autoAdvance, so
     sync settles each switch on its own. Empty: tests only. */
  failRulesAlso: {},
  confidenceMode: "off",      // off | on | max
  lazyMode: false,
  strictSpace: false,
  strictMatching: false,      // each key against the text one place at a time, as before S3 of plans/slips.md
  /* The input extras (plans/options.md, sections 6 and 12), each off.
     Opposite-hand Shift: a capital counts only when typed with the
     Shift on the other hand (a "strict" test, engine/test-rules.js).
     Delete on error: a wrong key erases the letter or the whole word
     typed so far. British spelling: an English list's words in British
     spelling, a setup of its own (extras "b"). */
  oppositeShift: false,
  deleteOnError: "off",       // off | letter | word
  britishSpelling: false,
  blindMode: false,
  indicateTypos: "below",     // below | replace | off (below by default since 1 November 2026)
  quickRestart: "off",        // off | tab | esc | enter
  /* In a text from the library or one of your own: Tab takes the cursor
     back to the start of the paragraph (the owner's request of 7
     November 2026, for typing books). On from the start, since that
     is what was asked for; "off" gives Tab back to Quick restart. */
  paragraphRestart: "tab",    // tab | off
  /* A quick restart in the middle of a quote brings the same quote back
     (the owner's request of 9 November 2026, after the configurable
     test's "repeat quotes"). Off, as before: a restart draws another. */
  repeatQuotes: false,
  /* Readouts and basics (plans/options.md, section 1, group 1, the
     owner's decision of 1 November 2026). The caps lock warning is the
     one new setting that starts ON: a line above the text while Caps
     Lock is on, which costs nothing until it is needed. */
  capsLockWarning: true,
  liveStyle: "text",          // text | bar | corner: how the live numbers look
  /* The unit every speed is shown in (util/speed-unit.js, plans/options.md
     section 4): wpm | cpm | wps | cps | wph. Display only: runs, bests
     and every speed setting stay in wpm. */
  speedUnit: "wpm",
  /* The daily goal (engine/daily-goal.js, Settings > After a run > Daily
     goal): off until chosen, then minutes, words or runs a day. How many
     of each is dailyGoalMinutes, dailyGoalWords or dailyGoalRuns, absent
     until one is chosen. settings.dailyGoalSec above is older and shown
     nowhere. It stayed off when every feature started on (23 November
     2026; notes/defaults.md): its line on the results card pushes the
     fullest card past a phone's first screen. */
  dailyGoal: "off",
  /* The timer and the live numbers' color and strength, the results
     card's decimals and the speed charts' axis (util/number-look.js;
     plans/options.md, section 12, item 9): the site as it was before
     they existed. */
  liveColor: "accent",        // accent | text | faint
  liveFade: 100,              // 100 | 75 | 50 | 25 percent
  /* Whether the person has chosen a strength. Until then the quiet
     screen shows the timer and the live numbers at three quarters strength while
     a run goes (pages/practice.css); once chosen, the strength always
     applies, 100% included. Set by updateActive (noteLiveFadeChoice,
     below) whenever liveFade changes, wherever it is changed: Settings,
     Quick settings, the command line, a preset or a settings file; and
     by util/pref-write.js writePreference whenever a person writes it,
     even unchanged. Reset puts it back to false. */
  liveFadeChosen: false,
  /* Show decimals (util/number-look.js): every speed to two decimal
     places. On since release 257 (the owner, December 1, 2026); see
     ON_BY_DEFAULT below. */
  showDecimals: true,
  graphsFromZero: true,
  /* A few sentences in plain words at the top of Stats (stats/now-view.js).
     On (the owner, 23 November 2026; it was off until chosen from 12
     November 2026). See ON_BY_DEFAULT below. */
  statsSummary: true,
  /* A break reminder every 25 minutes of typing (engine/breaks.js), on
     by default since release 247; ON_BY_DEFAULT below. */
  breakReminder: "25",
  showAverage: "off",         // off | speed | acc | both: the recent average beside the timer
  /* How the text looks (group 3; util/text-look.js). Every one off.
     highlightWord was a switch for the current word and is now a choice
     (util/text-look.js highlightOf): off | current | next | next2 |
     next3, the current word and up to three after it. A profile's old
     true reads as "current", false as "off". */
  smoothLines: false, highlightWord: "off", flipColors: false, colorfulWords: false,
  typedEffect: "off",         // off | fade | glow
  wordEffect: "keep",         // keep | fade | hide | dots | burn | explode | float | shrink | balloon | firecracker | gravity | ice | sand | stamp (engine/word-effects.js)
  wordEffectOn: "word",       // word | letter: Play on, beside Finished words
  showAllLines: false,        // every line of a word test, not three
  /* The on-screen keyboard (group 4): what it lights, and how wide it
     is drawn (a fraction of its full width, 0.5 to 1). */
  keyboardMode: "next",       // next | react | static
  keyboardSize: 1,
  /* The hand guide (viz/hand-guide.js): in the lessons that teach the
     keys, unless chosen always or never. */
  handGuide: "lessons",       // lessons | on | off
  /* Spoken words (a11y/speech.js): off until chosen, at the voice's own
     rate and full volume. The voice chosen for each language,
     speechVoices, is left out until one is chosen; it stays on the
     device (DEVICE_PREFERENCES in sync/merge.js). */
  speech: "off",              // off | words | lesson-keys | keys | sentences
  speechRate: 1,              // 0.5 to 2
  speechVolume: 1,            // 0 to 1
  /* The cursor (Settings > Text and cursor > Cursor; util/cursor-look.js, the
     owner's request of 2 November 2026). Each default is the cursor as
     it was before the setting existed: the accent color, the blink it
     always had, each shape's own thickness and the text's height, and
     the tape's stop at 30 percent. cursorColorCustom is only read while
     cursorColor is "custom". */
  cursorColor: "accent",      // accent | text | error | custom
  cursorColorCustom: "#e8590c",
  cursorBlink: "normal",      // normal | slow | fast | fade | off
  cursorThickness: "shape",   // shape | 1 | 2 | 3 | 4 | 6 (pixels)
  cursorHeight: "text",       // text | line | letter
  cursorLetter: false, cursorShowsErrors: false, cursorTrail: false,
  tapeMargin: 30,             // percent of the width, 10 to 90
  paceCaretStyle: "line",     // line | thick | block | outline | underline | dot
  /* Its look (the owner's request of 2 November 2026), read through
     keyboardLook() in viz/keyboard-geometry.js, which turns anything
     else into these defaults: the board the site always drew. */
  keyboardShape: "staggered", // staggered | split | matrix | split-matrix | alice | steno | steno-matrix
  keyboardLabels: "fading",   // fading | lower | upper | blank | shift (fading since release 312)
  keyboardKeys: "numbers",    // letters | numbers | full
  /* Reduced motion on the keyboard (release 304): a mistake is a still
     mark and the next key does not pulse. Off; a device that asks for
     less motion gets it anyway (live-aids.css). */
  keyboardStill: false,
  /* Motion (release 431): on. Off, every fade, slide and moving picture
     comes to rest, as a device that asks for less motion already gets
     (util/motion.js). */
  motion: true,
  /* Hide the keyboard while I type (release 312): out of sight from the
     first key of a run, back at a mistake until two seconds without one
     (viz/live-keyboard.js). Off: a learner who turned the keyboard on to
     see the keys would otherwise watch it go. */
  keyboardHidden: false,
  /* The keyboard's lights while a test runs (release K6): "effects" lets
     every light play, as on the workbench, and is how it starts (the owner,
     December 23, 2026; until then it was "calm"); "calm" keeps to the lights
     that are quiet (Steady, Glow on press, Trail, Next key, Finger zones and
     Heat) and rests any other on Steady until the run ends. A choice of the person's, not
     part of a build (keyboards/build.js; viz/live-keyboard.js). */
  keyboardEffects: "effects",  // calm | effects
  /* Use the plain keyboard (release 306): the keyboard on your desk skins
     the on-screen keyboard and the key map in Stats unless this is on
     (keyboards/skin.js). Off. With no keyboard on the desk nothing changes. */
  plainKeyboard: false,
  /* The layout it draws: "" follows the keyboard layout (drawnLayout()
     in viz/keyboard-geometry.js); a layout id draws that one instead. */
  keyboardLayout: "",
  /* Test modifiers (plans/options.md, section 2; engine/modifiers.js,
     util/mods-pref.js). None on: a map of switches, one per modifier,
     so sync settles each one on its own. The choices below are
     engine/modifiers.js OPTION_DEFAULTS, written out here so that every
     page does not load the modifiers to make a profile;
     check-modifiers holds the two equal. */
  modifiers: {},
  modLayouts: ["qwerty", "dvorak", "colemak"],
  modLayoutEvery: 10,
  modAhead: 1,
  modReadAhead: 1,
  modLetter: "e",
  /* The test settings added on 9 November 2026. Each
     default is the site as it was before the setting existed, so
     nothing changes until a person chooses.
       lockCorrectWords  Backspace cannot go back into a word typed right
       ignoreLeadSpace   a space before a word's first letter does nothing
       minBurstMode      "fixed" | "flex": a lower burst bar for long words
       quickEnd          a fixed text ends on its last letter (true), or
                         waits for a wrong last word to be put right
       hideExtraLetters  a letter typed where a space belongs is not drawn
       liveBurst         "seconds" | "word": live burst over two seconds,
                         or the speed of the last word
       timerFlash        the timer shows for a moment at each mark, else hides
       tapeBy            "letter" | "word": how the tape moves
       showKeyTips       the line of keys under the text
       focusWarning      a line when the text loses the keyboard in a run
       focusBlur         the words blurred while the text lacks the keyboard
                         (release 221); off shows them sharp
       glarses           the results card hidden, the numbers in the console
       bestFireworks     fireworks on any new personal best
                         (fx/best-fireworks.js); a still mark with less motion
       bestSound         and their sound
       askCoach          the coach's field on /coach/, in the build with accounts
                         (release 433); off, the field and every word of it
                         leave the page and the account service is never asked
       coachCard         the advice in What to train on the results card (release 408)
       resultsJump       the page scrolls to the results card when a run ends;
                         off, it stays where it is (polish S1)
       replayColors      "letters" | "words": how the replay colors speed
                         (share/replay.js; polish S2)
       fpsLimit          0 (none) | 60 | 30 | 15: frames a second for the
                         live numbers, the timer bar and the pace cursor
       errorSoundAlone   the error sound plays with the key sounds off
       backgroundFit     "cover" | "contain" | "stretch"
       backgroundUrl     the address of a picture, used when background is "url"
       commandList       "flat" | "menus": the command line in Search
       recentSearches    the last three results opened from Search are kept
                         in this browser (gt:search-recent), outside the
                         profile; off keeps and shows none (release S2)
       teasing           a teasing remark on the results card */
  lockCorrectWords: false, ignoreLeadSpace: false, minBurstMode: "fixed", quickEnd: true,
  hideExtraLetters: false, liveBurst: "seconds", timerFlash: false, tapeBy: "letter",
  showKeyTips: true, focusWarning: false, focusBlur: true, glarses: false, bestFireworks: true, bestSound: true, coachCard: true, resultsJump: true, replayColors: "letters", fpsLimit: 0,
  errorSoundAlone: false, backgroundFit: "cover", backgroundUrl: "",
  commandList: "flat", recentSearches: true, teasing: false,   // stayed off on 23 November 2026, as the daily goal did (notes/defaults.md)
  /* Ghosts on the daily text (release 59; engine/crowd.js): faint
     cursors of earlier runs of the daily text from today. On. */
  crowdGhosts: true,
  /* The track above the text in a live race (live/track.js): lanes | strip
     | off. Lanes are a strip on a small screen or past four racers. */
  raceTrack: "lanes",
  /* The road in a live race (plans/racing.md, RC3; live/road-track.js): the
     painted stage of Typing Race in place of that track. On; off, the
     track above stands as it did. */
  raceRoad: true,
  raceAskLine: true,   // an ask to race shows as a line on the page you are on (social/ask-line.js)
  /* Ask the guide's button (plans/live-help.md, L1; help/switch.js), in
     the build with accounts. On. */
  helpButton: true,
  /* The coach's field on /coach/ (release 433), in the build with accounts. On. */
  askCoach: true,
};

/* One tolerant read of every cursor setting (util/cursor-look.js), for
   a profile or the active one. */
export function cursorConfig(profile) {
  const p = profile || getActive() || {};
  return cursorLook(p.preferences, p.settings);
}

/* stopOnError, whatever shape the profile holds it in. */
export function stopOnErrorMode(v) {
  if (v === true || v === "letter") return "letter";
  return v === "word" ? "word" : "off";
}

/* One tolerant read of every test-behaviour setting, for the practice
   page and anything else that builds an engine. Takes a profile (or
   nothing, for the active one). Unknown values fall back to the
   default rather than reaching the engine. blindMode also honours the
   old, never-wired settings.blindMode flag so a profile that somehow
   has it set is not silently ignored. stopOnError reads "letter" when
   settings.freedom is false (Allow forward typing past errors, off),
   which has always stopped the cursor the same way, so every control
   that shows the choice, and every engine, agrees with it. */
export function testConfig(profile) {
  const p = profile || getActive() || {};
  const prefs = p.preferences || {};
  const settings = p.settings || {};
  const oneOf = (v, list, dflt) => (list.indexOf(v) !== -1 ? v : dflt);
  const num = (v, max) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(max, n) : 0; };
  return {
    stopOnError: settings.freedom === false ? "letter" : stopOnErrorMode(prefs.stopOnError),
    difficulty: oneOf(prefs.difficulty, ["normal", "expert", "master"], "normal"),
    minWpm: num(prefs.minWpm, 400),
    minAcc: num(prefs.minAcc, 100),
    minBurst: num(prefs.minBurst, 400),
    minBurstMode: oneOf(prefs.minBurstMode, ["fixed", "flex"], "fixed"),
    /* Where the four above apply besides tests: known groups only. The
       practice page lays them aside for any other run (scopeRules). */
    failRulesAlso: failRulesAlso(prefs.failRulesAlso),
    confidenceMode: oneOf(prefs.confidenceMode, ["off", "on", "max"], "off"),
    lazyMode: !!prefs.lazyMode,
    strictSpace: !!prefs.strictSpace,
    strictMatching: prefs.strictMatching === true,
    ignoreLeadSpace: prefs.ignoreLeadSpace === true,
    lockCorrectWords: prefs.lockCorrectWords === true,
    quickEnd: prefs.quickEnd !== false,
    oppositeShift: prefs.oppositeShift === true,
    deleteOnError: oneOf(prefs.deleteOnError, ["off", "letter", "letterBefore", "letterHard", "word", "wordHard"], "off"),
    blindMode: !!(prefs.blindMode || settings.blindMode),
    raceTrack: oneOf(prefs.raceTrack, ["lanes", "strip", "off"], "lanes"),
    raceRoad: prefs.raceRoad !== false,
    raceAskLine: prefs.raceAskLine !== false,
    indicateTypos: oneOf(prefs.indicateTypos, ["replace", "below", "both", "off"], "below"),
    quickRestart: oneOf(prefs.quickRestart, ["off", "tab", "esc", "enter"], "off"),
    paragraphRestart: oneOf(prefs.paragraphRestart, ["tab", "off"], "tab"),
    repeatQuotes: prefs.repeatQuotes === true,
    punctuation: !!settings.punctuation,
    numbers: !!settings.numbers,
  };
}

/* Every feature starts on (the owner, 23 November 2026: "turn on all
   notifications and all features as default and then let people turn
   them off as they wish"). This preference started off before then,
   and a profile made before holds the old default, written in when it
   was made, not chosen. Unset means the new default: a preference the
   person never changed has no stamp in preferencesAt (stampChanges,
   below, stamps every change a person makes, with or without an
   account), and reads as the new default; one they changed keeps what
   they chose. Applied on every read of the stored profiles
   (readProfiles), so every reader sees the same; nothing is written
   until the next save, which stamps nothing it did not change. */
/* Break reminders joined it in release 247 (the owner, November 30,
   2026: on by default, every 25 minutes of typing), and Show decimals
   in release 257 (the owner, December 1, 2026: "Show exact speeds to
   two decimal places"), and Fading key labels in release 312: a letter
   keeps its label until Stats shows the key is learned, so a beginner
   sees every label; a profile that chose Lowercase keeps it. Lights
   while you type joined it on December 23, 2026: every light plays, and a
   person who set Calm themselves keeps it. */
export const ON_BY_DEFAULT = Object.freeze({ statsSummary: true, breakReminder: "25", showDecimals: true, keyboardLabels: "fading", keyboardEffects: "effects", helpButton: true, askCoach: true });
export function withNewDefaults(p) {
  if (!p || typeof p !== "object" || !p.preferences || typeof p.preferences !== "object") return p;
  const at = (p.preferencesAt && typeof p.preferencesAt === "object") ? p.preferencesAt : {};
  for (const [k, v] of Object.entries(ON_BY_DEFAULT)) {
    if (!at[k] && p.preferences[k] !== v) p.preferences[k] = v;
  }
  return p;
}

/* A copy of the defaults, for a gate that holds them against the
   modifiers' own (check-modifiers). */
export const defaultPreferences = () => JSON.parse(JSON.stringify(DEFAULT_PREFERENCES));

export function newProfile(name = "Default") {
  return {
    version: SCHEMA_VERSION,
    // crypto.randomUUID so two devices used anonymously can't mint the
    // same id. The old "p_" + 6 base36 chars was only ~2e9 wide and
    // non-crypto, which is a real collision risk once profiles from
    // several devices land in one account.
    id: newProfileId(),
    name,
    createdAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS },
    preferences: { ...DEFAULT_PREFERENCES },
    lifetime: {
      sessions: 0, chars: 0, correctChars: 0, totalMs: 0,
      /* The fastest counted test of any setup, and the best accuracy of
         one (engine/test-rules.js). Schema 7 removed the old bestWpm and
         bestAccuracy, which any run could set. */
      bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null,
    },
    perKey: {},
    perBigram: {},
    perTrigram: {},
    perFinger: {},
    perCharDetail: {},
    missedWords: {},
    /* Words that left missedWords after three clean typings, with the
       time (release 247; engine/session-recorder.js). */
    missedRetired: {},
    sessions: [],
    daily: {},
    hourly: {},
    achievements: [],
    challengeBests: {},
    /* A challenge tried and not cleared, { n, at } by id, and a drill's
       best done run (95% over 20 keys), { wpm, acc, at } by id
       (plans/challenges-drills.md, phase 0). A profile from before has
       neither, and every reader takes that as none. */
    challengeTries: {},
    drillBests: {},
    /* The daily and weekly challenges cleared: { d: { "YYYY-MM-DD": id },
       w: { "YYYY-Www": id } } (engine/catalog.js). */
    dailyChallenges: { d: {}, w: {} },
    /* The best run of each year's text: { "2026": { id, wpm, acc, at } }
       (engine/periodic.js). */
    yearText: {},
    /* Endurance bests by length: { "t:1800": { wpm, acc, at } }
       (pages/endurance-run.js). */
    enduranceBests: {},
    /* Zen's own bests (release 520): { long: { v, id, at }, words, s5,
       s15, s30, s60, acc, cons } (engine/zen-bests.js). */
    zenBests: {},
    /* The day's picks typed (today/marks.js). */
    todayPicks: {},
    /* The bests of the modes on /modes/ (release 114): { "proverb:standard":
       { wpm, acc, at } } (pages/puzzle-run.js); mental math's also hold
       ppm, the problems right a minute its best is judged by. */
    puzzleBests: {},
    /* The bests of the endless runs (plans/boards.md, "Endless runs"):
       { "pi:stop": { items, ms, chars, errors, rank, pace, at } }
       (pages/endless-mode.js; sequences/sequences.js seqBestKey). */
    sequenceBests: {},
    lessonResults: [],
    sessionsByLesson: {},
    bookProgress: {},
    corpusProgress: {},
    // These used to be created lazily at their write sites
    // (session-recorder, the game boots) and were absent here, so every
    // reader defended with "|| {}". Merging can't reason about a field
    // that may or may not exist, so the shape is declared in one place.
    // See storage.js migrateV4ToV5, which backfills them for existing
    // profiles.
    missedWordsPeak: 0,
    /* Schema 7: personal bests, one per test setup, keyed by
       engine/test-rules.js testKey(). It replaces modeBests, which
       schema 7 removed for everyone (storage.js migrateV6ToV7). */
    testBests: {},
    gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} },
    // Schema 6. Both used to be device-wide localStorage keys shared by
    // every profile: tt:lesson-best-<n> and tt:collections.
    lessonBests: {},
    storiesDone: {},           // picture stories finished: { <id>: { wpm, acc, at } }, the best run of each
    courseUnits: {},           // units of subjects typed and checked: { <id>: { typed, at, right, of, round, due } }
    courseTerms: {},           // the words missed in a check, each with its box and its day; never synced
    collections: [],
    /* Schema 8: XP and levels, measured from skill (engine/skill.js):
       a table per layout and kind of input, the last reading of each
       day, and the highest level reached. */
    skill: { tracks: {}, days: {}, peak: 0 },
    /* The Coach (engine/coach/plan.js): what the person asked to work on,
       the week's plan, and the last 12 weeks' results. A profile from
       before has none, and every reader takes that as these defaults. */
    coach: { aim: "auto", plan: null, log: [] },
  };
}

/* Profile ids cross device boundaries once accounts exist, so they need
   to be globally unique rather than merely unique within one array. */
export function newProfileId() {
  return (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

/* Is this thing a profile at all? The minimum every reader relies on is
   an object with a string id -- getActive(), updateActive(),
   renameProfile() and deleteProfile() all compare `p.id`, and `p.id` on
   a null throws. Arrays are objects to typeof, hence the explicit
   exclusion. */
function isProfile(p) {
  return !!p && typeof p === "object" && !Array.isArray(p)
    && typeof p.id === "string" && p.id !== "";
}

/* THE ONE DOOR. Every reader in this module goes through getProfiles(),
   so the array is cleaned here rather than at a call site.

   A single null element in tt:profiles used to take the practice page
   down: getActive() does `ps.find((p) => p.id === id)`, which throws a
   TypeError on the null, the boot never reaches the typing surface and
   the user sees an empty page with no text. Guarding getActive() alone
   would have left updateActive(), renameProfile(), deleteProfile() and
   importJson() holding the same loaded gun.

   The cleaned array is written back, once, when something was actually
   dropped. Three reasons: the two places that read the raw key without
   this module (main.js's nav profile card and the pre-paint touch check
   in typing-shell.njk) are then reading repaired data too; a bad
   element otherwise comes back on every page load forever, because
   nothing else rewrites the key until the user finishes a run; and
   it is a repair of data the person already has, not a first write.
   Only a load that finds damage writes -- a healthy array is never
   rewritten, and an empty one is not written at all (see below). */
/* The Default of a visitor with nothing stored yet, as JSON (see below),
   kept per storage object. A page has one localStorage; the node gates
   swap it to play several browsers, and each must keep its own unsaved
   Default, as each real browser does. */
const unsavedBy = new WeakMap();
const NO_STORAGE = {};
function storageKey() {
  try { return (typeof localStorage !== "undefined" && localStorage) || NO_STORAGE; } catch { return NO_STORAGE; }
}
/* One read for a pass that only reads (readingOnce, below). */
let held = null;
export function getProfiles() {
  if (held) return held.ps || (held.ps = readProfiles());
  return readProfiles();
}
/* Runs fn, a pass that only reads the profiles and writes nothing, with
   them read and parsed once rather than at each look: the command line
   in Search reads a setting's value for each command it shows, and with
   a long history each read took a phone 15 ms (owner, 17 November
   2026). Every reader inside fn shares one copy, so fn must not change
   it; nothing outside fn sees it.

   A save made inside fn is safe: it reads the profiles afresh, and the
   copy read before it is let go, so the next look sees what was saved.
   The end of a run and its card are such passes (pages/practice-boot.js):
   on a phone with a long history they read the same list forty times,
   and the card waited 0.8 s for that alone (plans/motion-2.md, M9). */
export function readingOnce(fn) {
  if (held) return fn();
  held = { ps: null };
  try { return fn(); } finally { held = null; }
}
/* A list to change and save: never the copy others are reading. */
function getProfilesToChange() {
  if (held) held.ps = null;
  return readProfiles();
}
/* A stored value that does not read as a list of profiles (a truncated
   or damaged write) is the person's data all the same. It is copied to
   tt:profiles-damaged before anything is written over it (release 245);
   until that copy is made, no save goes through (persistProfiles). */
let damagedRaw = null;
function noteDamaged(raw) {
  damagedRaw = keepDamaged(raw) ? null : raw;
}
function safeToWrite() {
  if (damagedRaw === null) return true;
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch { return true; }
  if (raw !== damagedRaw || keepDamaged(raw)) { damagedRaw = null; return true; }
  return false;
}
function readProfiles() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch {}
  let p = null;
  if (raw) {
    try { p = JSON.parse(raw); } catch { p = undefined; }
    if (p === undefined || !Array.isArray(p)) { noteDamaged(raw); p = null; }
  }
  if (Array.isArray(p) && p.length) {
    const clean = p.filter(isProfile);
    if (clean.length !== p.length) write(KEY_PROFILES, clean);
    p = clean;
  }
  if (!p || !Array.isArray(p) || !p.length) {
    /* Nothing stored: a visitor who has not done anything yet. They get a
       Default to type into, held in memory only, and the browser stores
       nothing until the first save (persistProfiles below), which is the
       first run, setting or bookmark. A visit to read the guide leaves no
       trace. The same Default is handed out for the life of the page, so
       its id holds still between two reads; storage is read first every
       time, so a save made in another tab is seen at once. Each read gets
       its own copy, as a read from storage does: callers change what they
       are handed (the adaptive model keeps the profile's counts and adds
       to them), and a shared object would carry one caller's changes into
       the next one's read, which counted keystrokes twice. */
    const k = storageKey();
    if (!unsavedBy.has(k)) unsavedBy.set(k, JSON.stringify([newProfile("Default")]));
    return JSON.parse(unsavedBy.get(k));
  }
  unsavedBy.delete(storageKey());
  for (const x of p) withNewDefaults(x);
  return p;
}
/* Whether this browser has stored profiles: false for a visitor who has
   not saved anything yet. */
export function hasStoredProfiles() {
  const p = read(KEY_PROFILES, null);
  return Array.isArray(p) && p.some(isProfile);
}
/* The same question asked on every save, without parsing what may be a
   few megabytes of profiles: a save always follows a getProfiles(),
   which has already cleaned an array of junk down to "[]", so anything
   that is not an array with something in it is nothing. */
function nothingStored() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch {}
  if (typeof raw !== "string") return true;
  return raw.charAt(0) !== "[" || raw === "[]";
}
/* Every write of the profiles goes through here, and announces itself.

   Sync listens for the announcement to learn that there is something to
   upload. An event rather than a call, because this module is loaded on
   every page and the sync code only when somebody is signed in: the
   core must not import it, and a signed-out page has no listener and
   pays nothing. `changedId` names the profile that changed when the
   caller knows; without it the listener assumes any of them did. */
/* Returns whether the browser took the write. It can refuse: every
   profile lives in one localStorage value, and the origin's quota is
   about 5 MB, which WebKit (Safari, and every browser on an iPhone or
   iPad) counts at two bytes a character. A refused write used to be a
   console warning and nothing else, while the caller carried on as if
   it had landed and sync was told there was something new to upload.
   Now the announcement goes out only for a write that happened, and
   the caller is told. */
export function saveProfiles(p, changedId) {
  return persistProfiles(JSON.stringify(p), changedId);
}
function persistProfiles(json, changedId) {
  /* The first save of a browser that had nothing stored. The profiles
     are at the current schema, and the marker has to say so in the same
     breath: with profiles and no marker, migrate() would take them for
     data from before schema 5 and run the v4 and v5 upgrades on them. A
     marker already there is left alone: a browser whose migration failed
     must keep its old version so that the next load retries. The device
     id is minted here too, as it was on a first visit before, so that it
     is there before anything is synced. The active id follows the list,
     after it, so that it never names a profile that was not stored. */
  if (!safeToWrite()) return false;
  const first = nothingStored();
  /* The marker goes first: a marker with no profiles is a brand-new
     browser, which is true, while profiles with no marker would be
     taken for old data if the second write were refused. */
  if (first && !getMeta()) setMeta({ version: SCHEMA_VERSION, migratedAt: new Date().toISOString() });
  if (!writeText(KEY_PROFILES, json)) return false;
  if (held) held.ps = null;
  if (first) {
    unsavedBy.delete(storageKey());
    getDeviceId();   // mints one only if there is none
    try {
      const ps = JSON.parse(json);
      const id = read(KEY_ACTIVE, null);
      if (Array.isArray(ps) && ps[0] && !ps.some((p) => p && p.id === id)) write(KEY_ACTIVE, ps[0].id);
    } catch { /* getActiveId repairs a missing or dangling id on the next read */ }
  }
  try {
    if (typeof window !== "undefined" && typeof CustomEvent === "function") {
      /* Everything that listens reads the list once between them. */
      readingOnce(() => window.dispatchEvent(new CustomEvent("gt:profiles-saved", { detail: { id: changedId || null } })));
    }
  } catch { /* an announcement must never cost the write */ }
  return true;
}
/* What a person is told when the browser has no room left for the
   profiles. One sentence for every place that has to say it. */
export const NO_ROOM_MESSAGE = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

/* The active profile's id. An id that names no stored profile is
   treated like no id at all: the first profile becomes active and the
   key is rewritten. That can happen when a write of the profile list
   was refused but the (much smaller) write of the active id was not,
   which is exactly what a sync that adopted an account's profiles on a
   full browser used to do; with a dangling id, updateActive found no
   profile and quietly dropped every run and every setting from then
   on, while the page still showed the first profile. */
export function getActiveId(list) {
  const id = read(KEY_ACTIVE, null);
  /* A caller that has just read the list passes it, so the (large)
     profiles value is parsed once rather than twice. */
  const ps = Array.isArray(list) ? list : getProfiles();
  if (id && ps.some((p) => p.id === id)) return id;
  // The unsaved Default of a visitor with nothing stored is not written down.
  if (ps[0] && unsavedBy.has(storageKey()) && !hasStoredProfiles()) return ps[0].id;
  if (ps[0]) { write(KEY_ACTIVE, ps[0].id); return ps[0].id; }
  return id || null;
}
export function setActiveId(id) { write(KEY_ACTIVE, id); }

/* A run in progress marks the profile it types into. The mark is refreshed
   while the run goes on; a closed tab's mark stops counting after a few
   seconds, so it cannot hold a profile forever. */
const RUN_FRESH_MS = 8000;
/* Per-person totals of runs (Stats): runs started (a first key),
   runs finished (recorded, not ended early) and restarts (a run begun
   again before its end). Counted in memory, since the first key must not
   wait on a write of the whole profile, and added to the profile when a
   run is recorded and when the page is hidden. */
const pendingRuns = { runsStarted: 0, runsFinished: 0, restarts: 0 };
export function noteRun(kind) {
  if (kind in pendingRuns) pendingRuns[kind] += 1;
}
export function takePendingRuns(lifetime) {
  for (const k of Object.keys(pendingRuns)) {
    if (pendingRuns[k]) { lifetime[k] = (Number(lifetime[k]) || 0) + pendingRuns[k]; pendingRuns[k] = 0; }
  }
}
export function flushPendingRuns() {
  if (!Object.values(pendingRuns).some((n) => n > 0)) return;
  try { updateActive((p) => { p.lifetime = p.lifetime || {}; takePendingRuns(p.lifetime); return p; }); } catch {}
}
if (typeof addEventListener === "function") {
  addEventListener("pagehide", flushPendingRuns);
}

/* The profile the run in progress was begun in, held for the run, so
   the mark keeps naming it even if another tab switches profiles. */
let runOwner = null;
export function markRunning(on) {
  try {
    if (!on) { runOwner = null; localStorage.removeItem(KEY_RUNNING); return; }
    if (runOwner) { write(KEY_RUNNING, { p: runOwner, at: Date.now() }); return; }
    // Read the stored id directly: this runs in the typing loop, and parsing
    // every profile here would cost a frame each time.
    let id = read(KEY_ACTIVE, null);
    /* A first run on a browser with nothing stored: typing is doing
       something, so the unsaved Default is stored now rather than when the
       run ends. Otherwise the mark would name no profile, and a sign-in in
       another tab (which has an unsaved Default of its own, with another
       id) could replace the profile this run is typing into before the
       run is saved. Once only: afterwards the active id is there (and
       getActiveId writes it for stored profiles that lack one). */
    if (!id) {
      if (!hasStoredProfiles()) saveProfiles(getProfiles());
      id = getActiveId();
    }
    runOwner = id || null;
    write(KEY_RUNNING, { p: id, at: Date.now() });
  } catch {}
}
export function runningProfileId() {
  const v = read(KEY_RUNNING, null);
  return v && typeof v === "object" && v.p && Date.now() - (v.at || 0) < RUN_FRESH_MS ? v.p : null;
}

export function getActive() {
  const ps = getProfiles();
  const id = getActiveId(ps);
  return ps.find((p) => p.id === id) || ps[0];
}
/* "This device has a physical keyboard", the Settings switch under
   Auto-advance, read fresh from the ACTIVE profile every time.

   It lives here rather than in practice-boot because more than one
   page builds a TypingEngine and every one of them has to ask the
   same question: the practice page, and the home page's tape sprint
   (which was the fifth call site nobody wired, verifier round 1).
   Fresh on every call on purpose -- a module-level copy read at boot
   is wrong the moment somebody changes the switch in another tab, and
   wrong for the whole session if they switch profiles. */
export function physicalKeyboardOn() {
  const p = getActive();
  return !!(p && p.preferences && p.preferences.physicalKeyboard === true);
}

/* When each setting was last changed.

   Two devices that sync have to settle settings one FIELD at a time:
   change the theme on a laptop and the sound on a phone and both must
   survive, which a whole-object "newest wins" would not allow. That
   needs a time per field, and there are forty-odd places that write a
   setting. Rather than teach each of them to stamp one, the stamping
   happens here, where every one of them already passes: compare the
   settings before and after the caller's change and stamp what moved.
   A write that changes no setting stamps nothing. */
function fieldJson(o) {
  const out = {};
  if (o && typeof o === "object") for (const k of Object.keys(o)) out[k] = JSON.stringify(o[k]);
  return out;
}
function snapshotForStamps(p) {
  return {
    settings: fieldJson(p.settings),
    preferences: fieldJson(p.preferences),
    collections: JSON.stringify(p.collections || []),
    collectionsAt: p.collectionsAt || "",
    prefsAt: { ...((p.preferencesAt && typeof p.preferencesAt === "object") ? p.preferencesAt : {}) },
    name: p.name,
  };
}
const isPlainMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const str0 = (v) => (typeof v === "string" ? v : "");
const parseMap = (json) => {
  try { const v = JSON.parse(json); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch { return null; }
};
function stampChanges(next, before) {
  const now = clockNowIso();
  for (const [field, tsField] of [["settings", "settingsAt"], ["preferences", "preferencesAt"]]) {
    const after = fieldJson(next[field]);
    let ts = null;
    for (const k of new Set([...Object.keys(after), ...Object.keys(before[field])])) {
      if (after[k] === before[field][k]) continue;
      ts = ts || { ...(next[tsField] || {}) };
      ts[k] = now;
      /* A value that is itself a map of switches (auto-advance, one per
         mode) gets a stamp per part as well, "autoAdvance.book", so that
         sync can keep the book switch turned on on the phone and the
         lessons switch turned on on the laptop, instead of whichever
         device saved last. The whole-key stamp stays for devices that
         know nothing of parts. */
      const av = parseMap(after[k]), bv = parseMap(before[field][k]);
      /* The stamps as they were before this write, for the backfill
         below. */
      const was = next[tsField] && typeof next[tsField] === "object" ? next[tsField] : {};
      if (av || bv) {
        for (const sub of new Set([...Object.keys(av || {}), ...Object.keys(bv || {})])) {
          const sa = (av || {})[sub], sb = (bv || {})[sub];
          if (JSON.stringify(sa) !== JSON.stringify(sb)) ts[k + "." + sub] = now;
          /* Your quarters (engine/pref-depth.js, release 248): a stamp
             for each place and each step too, so a thing placed on the
             phone and another on the desktop both stay. A place set
             before these stamps existed is given the time its map last
             changed, before this write moves that time on; otherwise
             it would look as new as this change. */
          if (field !== "preferences" || !DEEP_PREFERENCES.includes(k) || DROPPED_PARTS.includes(k + "." + sub)) continue;
          const ma = isPlainMap(sa) ? sa : null, mb = isPlainMap(sb) ? sb : null;
          if (!ma && !mb) continue;
          const old = str0(was[k + "." + sub]) || str0(was[k]);
          for (const leaf of new Set([...Object.keys(ma || {}), ...Object.keys(mb || {})])) {
            const p = k + "." + sub + "." + leaf;
            if (JSON.stringify((ma || {})[leaf]) !== JSON.stringify((mb || {})[leaf])) ts[p] = now;
            else if (!str0(was[p]) && old && mb && leaf in mb) ts[p] = old;
          }
        }
      }
    }
    if (ts) next[tsField] = ts;
  }
  /* Lists settled item by item (engine/keyed-lists.js, release 245): each
     item that changed is stamped, and each one taken out leaves a record,
     so two devices that change different items keep both. The whole
     stamp above (collectionsAt, preferencesAt) stays for older builds. */
  const collChanged = JSON.stringify(next.collections || []) !== before.collections;
  for (const [path, spec] of Object.entries(KEYED_LISTS)) {
    const now2 = spec.pref ? obj2(next.preferences)[spec.pref] : next.collections;
    const changed = spec.pref ? JSON.stringify(now2) !== before.preferences[spec.pref] : collChanged;
    if (!changed) continue;
    const prior = parseList(spec.pref ? before.preferences[spec.pref] : before.collections);
    const wholeBefore = spec.pref ? before.prefsAt[spec.pref] : before.collectionsAt;
    const all = { ...obj2(next.listStamps) };
    all[path] = stampList(all[path], prior, now2, spec.key, now, wholeBefore);
    next.listStamps = all;
  }
  if (collChanged) next.collectionsAt = now;
  if (next.name !== before.name) next.nameAt = now;
}
const obj2 = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
function parseList(json) {
  if (typeof json !== "string") return [];
  try { const v = JSON.parse(json); return Array.isArray(v) ? v : []; } catch { return []; }
}

/* Change the active profile and save. Returns the saved profile, or
   null when there was nothing to change or the browser refused the
   write: a caller that goes on to celebrate, file or show what it just
   wrote must check, because a refused write leaves storage as it was.

   `opts.shrink(list, activeIndex, step)` lets a caller whose write
   matters more than old history make room. It is asked once before
   the save when the profiles are over PROFILES_SOFT_LIMIT (step 0),
   and again after each refusal with a growing step until it says it
   has nothing left to give; it trims `list` in place and returns
   whether it removed anything. Only the session recorder passes one
   (engine/session-recorder.js says what it trims and why). */
export function updateActive(mut, opts = {}) {
  const ps = getProfilesToChange();
  /* `opts.id`: the profile to change when it is not necessarily the
     active one, such as the profile a run was begun in. A profile
     switched in another tab while the run went on must not receive it
     (release 245). An id that names no stored profile changes nothing. */
  const id = typeof opts.id === "string" && opts.id ? opts.id : getActiveId(ps);
  const i = ps.findIndex((p) => p.id === id);
  if (i < 0) return null;
  const before = snapshotForStamps(ps[i]);
  const fadeBefore = liveFadeOf(ps[i]);
  const next = mut(ps[i]) || ps[i];
  if (!opts.reset) noteLiveFadeChoice(next, fadeBefore);
  stampChanges(next, before);
  ps[i] = next;
  const shrink = typeof opts.shrink === "function" ? opts.shrink : null;
  let json = JSON.stringify(ps);
  if (shrink && json.length > PROFILES_SOFT_LIMIT && shrink(ps, i, 0)) json = JSON.stringify(ps);
  let saved = persistProfiles(json, next.id);
  for (let step = 0; !saved && shrink && step < SHRINK_STEPS; step++) {
    if (!shrink(ps, i, step)) continue;
    saved = persistProfiles(JSON.stringify(ps), next.id);
  }
  return saved ? ps[i] : null;
}

/* A strength for the timer and live numbers, once changed, was chosen
   (DEFAULT_PREFERENCES liveFadeChosen; util/number-look.js). Every
   writer of a preference goes through updateActive, so this one place
   sees a change from Settings, Quick settings, the command line, a
   preset and a settings file alike. Reset passes opts.reset and leaves
   the flag at its default. */
const liveFadeOf = (p) => (p && p.preferences ? Number(p.preferences.liveFade) : NaN);
function noteLiveFadeChoice(next, fadeBefore) {
  if (!next || !next.preferences) return;
  const after = liveFadeOf(next);
  if (after === fadeBefore || (Number.isNaN(after) && Number.isNaN(fadeBefore))) return;
  next.preferences.liveFadeChosen = true;
}

/* Turn the fail rules on or off for one kind of practice (engine/
   test-rules.js, RULE_GROUPS). The one writer Test rules and Settings
   both call, so the two cannot disagree. Only the part that changes is
   written, so sync settles it on its own (stampChanges). Returns the
   saved profile, or null when nothing changed or the write failed. */
export function setFailRulesFor(id, on) {
  if (!RULE_GROUP_IDS.includes(id)) return null;
  const want = on === true;
  if ((testConfig().failRulesAlso[id] === true) === want) return null;
  return updateActive((p) => {
    p.preferences = p.preferences || {};
    const cur = p.preferences.failRulesAlso;
    p.preferences.failRulesAlso = { ...(cur && typeof cur === "object" && !Array.isArray(cur) ? cur : {}), [id]: want };
    return p;
  });
}

/* ── Lesson bests ───────────────────────────────────────────────
   { "<lesson key>": { wpm, acc, at } }, where the key is a lesson
   number or "custom:<id>" for a custom text pinned as a lesson. In
   the profile since schema 6; before that, one localStorage key per
   lesson, shared by every profile and absent from every export. */
export function lessonBestsOf(profile) {
  const p = profile || getActive();
  return (p && p.lessonBests && typeof p.lessonBests === "object") ? p.lessonBests : {};
}
export function getLessonBest(key, profile) {
  return lessonBestsOf(profile)[String(key)] || null;
}
export function setLessonBest(key, record) {
  return updateActive((p) => {
    p.lessonBests = lessonBestsOf(p);
    p.lessonBests[String(key)] = record;
    return p;
  });
}

/* ── Your collections ────────────────────────────────────────── */
/* In the schema 9 shape (engine/collection-items.js), whatever wrote
   them: a list folded in from a device on an older build, or written by
   a tab still on one, still holds its quotes as `ids`. */
export function getCollections() {
  const p = getActive();
  return (p && Array.isArray(p.collections)) ? p.collections.map(upgradeCollection).filter((c) => c && Array.isArray(c.items)) : [];
}
export function saveCollections(list) {
  return updateActive((p) => { p.collections = Array.isArray(list) ? list : []; return p; });
}

/* ── Resets that travel ──────────────────────────────────────────
   Clearing something on this device has to clear it on the person's
   other devices too, or the next sync quietly brings it back: the fold
   that joins two devices' progress keeps anything either one has. So a
   reset leaves a note -- a path and the time -- and the fold drops any
   record older than a note that covers it (sync/merge.js).

   Paths: "missed"; "slow" (the slow words, release 256); "corpus:<kind>" and "corpus:<kind>:<id>";
   "book:<slug>" and "book:<slug>:<chapter>:<paragraph>"; "fav:<quote
   id>" for a quote taken off the favourites (personal.js); "read:<kind>"
   and "read:<kind>:<id>" for read marks (engine/reading.js);
   "letters:<language>:<layout>" for letter practice (pages/settings-
   letters.js). Call it
   inside the same updateActive() that does the clearing. Harmless for
   someone who never signs in: the notes are a few bytes each. */
export function markReset(p, path) {
  if (!p || typeof path !== "string" || !path) return p;
  p.resets = { ...(p.resets || {}), [path]: clockNowIso() };
  return p;
}

/* "Reset adaptive model". The model's reset is an EPOCH rather than a
   note, because the model is not a list of dated records: everything
   any device gathered before this moment is ignored from now on, by
   every device, including by this one about its own older data. The
   per-finger and per-character counts are sums across devices, so what
   was folded in from the others is forgotten here as well. */
export function resetAdaptiveModel() {
  const at = clockNowIso();
  return updateActive((p) => {
    p.perKey = {}; p.perBigram = {}; p.perTrigram = {};
    p.perFinger = {}; p.perCharDetail = {};
    /* What you type instead (release 256) is part of the key model. */
    if (p.typedInstead) p.typedInstead = {};
    /* And the day each slip was last made (release 272). */
    if (p.typedInsteadDay) p.typedInsteadDay = {};
    p.modelEpoch = at;
    p.modelAt = null;
    if (p.sync && p.sync.base) p.sync = { ...p.sync, base: { ...p.sync.base, perFinger: {}, perCharDetail: {}, typedInstead: {}, typedInsteadDay: {} } };
    return p;
  });
}

/* Announce something to whoever is listening. Sync is the listener, and
   it is only loaded for somebody signed in; see saveProfiles(). */
function announce(type, detail) {
  try {
    if (typeof window !== "undefined" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent(type, { detail }));
    }
  } catch { /* an announcement must never cost the write */ }
}

/* `local`: it stays in this browser, whoever is signed in (a pupil's on a
   shared computer, social/not-you.js; sync/reconcile.js, keep-local). */
export function addProfile(name, { local = false } = {}) {
  const ps = getProfilesToChange();
  const np = newProfile(name);
  if (local) np.sync = { mode: "local" };
  // Somebody made this one on purpose, and the stamp says so. It is what
  // tells it apart from the Default every browser makes for itself, which
  // sync may replace with the account's own profile if it was never used
  // (sync/reconcile.js, isEmptyProfile).
  np.nameAt = clockNowIso();
  ps.push(np);
  saveProfiles(ps, np.id);
  setActiveId(np.id);
  announce("gt:profile-added", { id: np.id });
  return np;
}

export function renameProfile(id, name) {
  const ps = getProfilesToChange();
  const i = ps.findIndex((p) => p.id === id);
  if (i < 0) return;
  if (ps[i].name !== name) ps[i].nameAt = clockNowIso();
  ps[i].name = name;
  saveProfiles(ps, id);
}

/* The list in a child's place holds every child's on the computer, so
   taking one off it, or a file into it, is the adult's to do. */
export function deleteProfile(id) {
  adultsOnly();
  let ps = getProfilesToChange();
  const gone = ps.find((p) => p.id === id);
  ps = ps.filter((p) => p.id !== id);
  if (!ps.length) ps = [newProfile("Default")];
  saveProfiles(ps, id);
  if (getActiveId() === id) setActiveId(ps[0].id);
  /* The library's Continue reading cards (pages/library-shelves.js). */
  try { if ((JSON.parse(localStorage.getItem("tt:library-reading") || "null") || {}).id === id) localStorage.removeItem("tt:library-reading"); } catch {}
  /* Deleting a profile that is in an account has to reach the account,
     or the next sync would bring it straight back. The deletion is
     queued HERE, in storage, not handed to the sync code: that code is
     only loaded while signed in, and a profile can be deleted while
     signed out or offline. The queue waits for the next sign-in to the
     same account. */
  const s = gone && gone.sync;
  if (s && s.mode === "account" && typeof s.account === "string" && s.account) {
    const queued = read(KEY_SYNC_DELETES, []);
    // `at` is when the deletion was made here: the server dates the deletion
    // by it, not by the moment the delete finally gets through.
    write(KEY_SYNC_DELETES, [...(Array.isArray(queued) ? queued : []), { id, account: s.account, at: clockNowIso() }]);
  }
  announce("gt:profile-deleted", { id });
  /* Its highlights and notes go with it (highlights/store.js). */
  import("./highlights/store.js").then((m) => m.removeProfile(id)).catch(() => {});
}

/* Fill in whatever a profile written by an older version lacks, so the
   rest of the app can read an imported one without defending against
   every field. Values the profile has are never replaced. */
export function upgradeProfile(p) {
  const fresh = newProfile(p.name);
  const out = { ...fresh, ...p };
  out.settings = { ...fresh.settings, ...(p.settings || {}) };
  out.preferences = { ...fresh.preferences, ...(p.preferences || {}) };
  out.lifetime = { ...fresh.lifetime, ...(p.lifetime || {}) };
  out.gameStats = { ...fresh.gameStats, ...(p.gameStats || {}) };
  /* A backup or a device from before schema 7 still has the old bests;
     they were removed for everyone, and an import must not bring them
     back (storage.js migrateV6ToV7). */
  clearOldBests(out);
  /* And from before schema 8, the old XP (storage.js migrateV7ToV8). */
  clearOldXp(out);
  /* And fields of things the site no longer has, such as the inbox's
     read mark (storage.js dropRetiredFields). */
  dropRetiredFields(out);
  /* And from before schema 9, quote collections, moved over unchanged
     (storage.js migrateV8ToV9). */
  upgradeCollections(out);
  /* And the zen bests (release 520), from the backup's zen runs when it
     has none of its own (engine/zen-bests.js). */
  if (!p.zenBests || typeof p.zenBests !== "object" || Array.isArray(p.zenBests)) { delete out.zenBests; ensureZenBests(out); }
  /* And the arrangement of quarters from before the flat picture
     (engine/pref-depth.js): dropped. The places stay as the backup has
     them, since a person who imports one asks for them. */
  if (out.preferences.quarters && typeof out.preferences.quarters === "object") {
    out.preferences.quarters = { ...out.preferences.quarters };
    dropLayout(out);
  }
  out.version = SCHEMA_VERSION;
  return out;
}

/* The backup file: every profile, in full.

   Not in it: `sync`, which is this browser's bookkeeping about what it
   has uploaded and would be wrong anywhere else; imported custom texts,
   which are too large for a JSON file (they live in IndexedDB); and
   keystroke replays, which never leave the device they were typed on.

   In it beside the profiles: each profile's highlights and notes
   (highlights/store.js, in IndexedDB), as `highlights`, keyed by the
   profile's id. Those on a person's own texts are in it too: the file
   is the person's own, and it goes only where they put it. */
export async function exportJson() {
  const ps = getProfiles().map((p) => { const { sync, ...rest } = p; return rest; });
  const data = { version: SCHEMA_VERSION, profiles: ps };
  try {
    const hs = await (await import("./highlights/store.js")).exportAll(ps.map((p) => p.id));
    if (Object.keys(hs).length) data.highlights = hs;
  } catch {}
  /* Named for the day where you are, as the history CSV is: the UTC
     date named an evening backup west of UTC for the next day. */
  downloadJson(data, `typing-tutor-profiles-${localDayIso(new Date())}.json`);
}
function downloadJson(data, name) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/* ── Reset settings, and the settings file ───────────────────────
   Settings > Start over > Reset settings, and Settings > Profile >
   Settings file (plans/options.md, section 1, group 1).

   A reset writes every setting the profile holds back to its default
   instead of deleting it. The difference matters once the profile
   syncs: the fold settles settings key by key, newest stamp wins
   (sync/merge.js, lwwFields), and a key that is simply missing never
   wins, so a deletion would stay on this device while the account
   kept the old value. A key with a default here gets the default; a
   key without one (the many readers that default in code) gets null,
   which every one of them reads as "not chosen", or an empty list for
   a list. A map of switches (auto-advance, one per mode) keeps its
   parts, each turned off, for the same reason.

   Kept through a reset: the keyboard layout and its emulation, and
   whether this device has a physical keyboard, which describe the
   machine rather than a taste; and the things a person made rather
   than set: saved themes and the stats page's saved filters. Runs,
   bests, presets and result tags live outside settings and preferences
   and are never touched. */
const KEEP_ON_RESET = {
  settings: ["layout"],
  /* Your picture (release 38) is who you are, not a setting: Reset
     leaves it as it is, and the settings file leaves it out. So with
     what it wears from the Supply Depot and the kits saved (social/
     my-outfit.js), which name items the profile owns. */
  preferences: ["layoutEmulate", "physicalKeyboard", "customThemes", "historyPresets", "picture", "body", "outfit", "kits", "kitLooks", "showWorn", "speaks", "speaksTold", "quarters", "keyboard", "keyJobs", "bridge", "freeBoards", "ownLayout", "capWear", "keyboardLife", "pad", "keyMonths", "hands",
    /* Your own tags (release 517) are words you wrote, not a setting:
       Reset keeps them. The tags on now and Save results go back to none
       and on, as settings do. */
    "ownTags",
    /* Your presets (release 518) are saved sets of settings, as a saved
       theme is: Reset puts the settings back and keeps the presets. */
    "settingPresets"],
};
function resetGroup(cur, defaults, keep) {
  const now = cur && typeof cur === "object" && !Array.isArray(cur) ? cur : {};
  const isMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const out = {};
  for (const k of new Set([...Object.keys(defaults), ...Object.keys(now)])) {
    if (keep.includes(k) && k in now) { out[k] = now[k]; continue; }
    const d = k in defaults ? defaults[k] : undefined;
    if (isMap(d)) out[k] = Object.fromEntries(Object.keys(isMap(now[k]) ? now[k] : {}).map((s) => [s, false]));
    else if (Array.isArray(d)) out[k] = d.slice();
    else if (d !== undefined) out[k] = d;
    else out[k] = Array.isArray(now[k]) ? [] : null;
  }
  return out;
}
export function resetSettings() {
  return updateActive((p) => {
    p.settings = resetGroup(p.settings, DEFAULT_SETTINGS, KEEP_ON_RESET.settings);
    p.preferences = resetGroup(p.preferences, DEFAULT_PREFERENCES, KEEP_ON_RESET.preferences);
    return p;
  }, { reset: true });
}

/* The settings file: the active profile's settings and preferences,
   nothing else. No runs, no stats, no presets. Left out: saved themes
   (the Custom theme card copies and imports those on their own), a
   built theme chosen as the theme (its colors are not in the file),
   two pieces of page state that are not settings at all, and your own
   background picture, which never leaves the browser it was chosen in
   (own-picture.js): with it chosen, the file names no picture and says
   why in its `note`. */
export const SETTINGS_FILE_KIND = "guerillatype-settings";
const LEAVE_OUT_OF_FILE = ["customThemes", "historyPresets", "resultDetailsOpen", "resultSections", "picture", "body", "outfit", "kits", "kitLooks", "showWorn", "speaks", "speaksTold", "keyboard", "settingPresets"];
/* A preset (setting-presets.js, release 518) holds what the file holds,
   less three things that are not how the site looks, sounds or tests:
   your own tags, the tags on now, and whether results are saved. A
   preset that turned saving off without a word would be a trap. */
export const LEAVE_OUT_OF_PRESET = [...LEAVE_OUT_OF_FILE, "ownTags", "runTags", "saveResults"];
const FILE_KEY = /^[A-Za-z][A-Za-z0-9]{0,40}$/;
/* A value a setting can hold: a switch, a number, null, a short string,
   or a small list or map of those (auto-advance). What was chosen on the
   charts is two maps deeper (util/chart-choices.js), `deep`. Anything
   larger is no setting and is not carried in, whatever the file says. */
const DEEP_IN_FILE = { charts: 2 };
function fileValue(v, nested = false, deep = 0) {
  if (v === null || typeof v === "boolean") return true;
  if (typeof v === "number") return Number.isFinite(v);
  if (typeof v === "string") return v.length <= 120;
  if ((nested && !(deep > 0)) || !v || typeof v !== "object") return false;
  const in1 = nested ? deep - 1 : deep;
  if (Array.isArray(v)) return v.length <= 100 && v.every((x) => fileValue(x, true));
  const ks = Object.keys(v);
  return ks.length <= 100 && ks.every((k) => FILE_KEY.test(k) && fileValue(v[k], true, in1));
}
function fileGroup(src, leave) {
  const out = {};
  if (!src || typeof src !== "object" || Array.isArray(src)) return out;
  for (const k of Object.keys(src).slice(0, 300)) {
    if (leave.includes(k) || !FILE_KEY.test(k) || !fileValue(src[k], false, Object.hasOwn(DEEP_IN_FILE, k) ? DEEP_IN_FILE[k] : 0)) continue;
    out[k] = src[k];
  }
  return out;
}
/* engine/backgrounds.js OWN_BACKGROUND, written out so that every page
   does not load the picture list to make a profile. */
const OWN_PICTURE_ID = "own";
export const OWN_PICTURE_NOTE = "Your own background picture is not in this file. It stays in the browser it was chosen in.";
const isBuiltThemePointer = (v) => typeof v === "string" && v.indexOf("custom:") === 0;
export function settingsFile(profile, leave = LEAVE_OUT_OF_FILE) {
  const p = profile || getActive() || {};
  const settings = fileGroup(p.settings, []);
  /* Live speed counts only when chosen (liveSpeedOn, below), so the
     file says what the person sees, not the bare stored value. */
  settings.showLiveWPM = liveSpeedOn(p);
  const preferences = fileGroup(p.preferences, leave);
  if (isBuiltThemePointer(preferences.theme)) delete preferences.theme;
  const out = { kind: SETTINGS_FILE_KIND, version: 1, savedAt: new Date().toISOString(), settings, preferences };
  if (preferences.background === OWN_PICTURE_ID) {
    delete preferences.background;
    out.note = OWN_PICTURE_NOTE;
  }
  return out;
}
export function exportSettings() {
  downloadJson(settingsFile(), `guerillatype-settings-${localDayIso(new Date())}.json`);
}
/* Load a settings file into the active profile. Each setting in the
   file replaces this profile's; a setting the file does not mention
   (one added to the site after it was saved) stays as it is. Resolves
   to the number of settings read; throws with a sentence to show. */
export async function importSettings(file) {
  adultsOnly();
  let data = null;
  try { data = JSON.parse(await file.text()); } catch { data = null; }
  if (data && Array.isArray(data.profiles)) throw new Error("This is a profile backup, not a settings file. Load it with Import JSON, above.");
  if (!data || data.kind !== SETTINGS_FILE_KIND) throw new Error("This is not a GuerillaType settings file. Choose a file saved with Export settings.");
  const settings = fileGroup(data.settings, []);
  const preferences = fileGroup(data.preferences, LEAVE_OUT_OF_FILE);
  const count = Object.keys(settings).length + Object.keys(preferences).length;
  if (!count) throw new Error("This settings file holds no settings. Choose a file saved with Export settings.");
  if (!applySettingsValues(settings, preferences)) throw new Error(NO_ROOM_MESSAGE);
  return { count };
}

/* Put a set of settings over the active profile's, as a settings file
   or a preset holds them: each one named replaces this profile's, and
   one not named stays as it is. Returns the saved profile, or null when
   the browser refused the write. */
export function applySettingsValues(settingsIn, preferencesIn, leave = LEAVE_OUT_OF_FILE) {
  const settings = fileGroup(settingsIn, []);
  const preferences = fileGroup(preferencesIn, leave);
  return updateActive((p) => {
    p.settings = { ...(p.settings || {}), ...settings };
    p.preferences = p.preferences || {};
    for (const k of Object.keys(preferences)) {
      /* A built theme named by the file but not saved here would leave
         the page with no theme at all: keep the current choice. */
      if (k === "theme" && isBuiltThemePointer(preferences.theme)) continue;
      p.preferences[k] = preferences[k];
    }
    /* A preset theme from the file replaces a built one chosen here,
       whose colors would otherwise cover it (util/custom-theme.js). */
    if (preferences.themePreset && isBuiltThemePointer(p.preferences.theme)) p.preferences.theme = null;
    if (settings.showLiveWPM === true) p.settingsAt = { ...(p.settingsAt || {}), showLiveWPM: clockNowIso() };
    return p;
  });
}

/* Import a backup. Resolves to { added, merged, skipped }.

   A profile the browser does not have is added. A profile it DOES have
   is merged, not replaced: import used to overwrite it wholesale, so
   importing last month's backup threw away this month's sessions. The
   file is a snapshot of the same profile at another moment, and
   sync/merge.js folds it in as exactly that -- history and bests
   join, and each total takes the larger side rather than the sum.

   A profile that is syncing keeps its totals: they are the sum of
   what its devices have uploaded, and a file must not change that.

   merge.js is fetched only when somebody imports. */
export async function importJson(file) {
  adultsOnly();
  const text = await file.text();
  /* A file that is not JSON at all says so in the site's words, not the
     browser's parser's ("Unexpected token...") (release 244). */
  let data = null;
  try { data = JSON.parse(text); } catch { data = null; }
  if (!data || !Array.isArray(data.profiles)) throw new Error("This is not a GuerillaType backup. Choose a file saved with Export in Settings.");
  const { mergeSnapshot } = await import("./sync/merge.js");
  const cur = getProfiles();
  const byId = new Map(cur.map((p) => [p.id, p]));
  const report = { added: 0, merged: 0, skipped: 0 };
  for (const raw of data.profiles) {
    // Same minimum as getProfiles(): a hand-edited or truncated export
    // can carry a null in its profiles array, and `p.id` on it throws
    // -- before anything is saved, so the import looked like a parse
    // failure. Entries that are not profiles are skipped, not fatal.
    if (!isProfile(raw)) { report.skipped++; continue; }
    const incoming = upgradeProfile(raw);
    // Never take another browser's upload bookkeeping from a file.
    delete incoming.sync;
    const mine = byId.get(incoming.id);
    if (!mine) { byId.set(incoming.id, incoming); report.added++; continue; }
    const syncing = !!(mine.sync && mine.sync.mode === "account");
    byId.set(incoming.id, mergeSnapshot(mine, incoming, { keepTotals: syncing }));
    report.merged++;
  }
  /* A refused write is a failed import, said as one. It used to report
     its counts as if every profile had landed, and the page reloaded
     onto the old data with "Imported." still on screen. */
  if (!saveProfiles(Array.from(byId.values()))) throw new Error(NO_ROOM_MESSAGE);
  /* The highlights in the file, folded into this device's: a later
     change made here wins. Only for profiles the file brought. */
  if (data.highlights && typeof data.highlights === "object" && !Array.isArray(data.highlights)) {
    const ids = new Set(Array.from(byId.keys()));
    const wanted = Object.fromEntries(Object.entries(data.highlights).filter(([id]) => ids.has(id)));
    try { report.highlights = await (await import("./highlights/store.js")).importAll(wanted); }
    catch { throw new Error("The profiles were imported, but this browser could not store their highlights. Free some space, then import the file again."); }
  }
  return report;
}

/* ── Live speed during a test ─────────────────────────────────────
   While typing, only the timer or the words left (plans/app.md,
   decision 15 of 31 October 2026); speed shows too only for someone
   who turned it on in Settings. It used to be on by default and every
   profile stored it as on, so the stored value alone cannot say who
   chose it: the choice is the value together with its stamp in
   settingsAt, which only a change made through updateActive writes.
   setLiveSpeed() stamps it even when the stored value is already
   true, so turning the switch on always counts. */
export function liveSpeedOn(p) {
  const prof = p || getActive() || {};
  return !!(prof.settings && prof.settings.showLiveWPM === true && prof.settingsAt && prof.settingsAt.showLiveWPM);
}
export function setLiveSpeed(on) {
  return updateActive((p) => {
    p.settings = p.settings || {};
    p.settings.showLiveWPM = !!on;
    p.settingsAt = { ...(p.settingsAt || {}), showLiveWPM: clockNowIso() };
    return p;
  });
}
