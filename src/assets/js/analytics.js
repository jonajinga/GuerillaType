/* Umami analytics wrapper.
   No-op when umami isn't loaded (which is the default). Call
   sites stay clean; if site.umami.enabled is toggled on in
   _data/site.js + an umami snippet appears in <head>, every
   wrapped track() / pageview() reaches umami.

   Privacy contract: NEVER send user-typed content. NEVER send
   PII. Only mode names, structural keys (mode/lang/layout),
   numeric metrics, and stable public identifiers (book slugs,
   lesson IDs, achievement IDs). Anything that smells like
   user-generated text gets dropped at the call site, not here. */

let _debug = false;
try { _debug = localStorage.getItem("tt:analytics-debug") === "true"; } catch {}

/* Categorical bucket helpers. Umami treats event PROPERTIES as
   string dimensions, so to chart distributions (WPM histogram,
   accuracy distribution) we emit one event per session with a
   bucket label. The /community-stats/ page reads these via the
   Umami share dashboard. */
export function wpmBucket(wpm) {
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
export function accBucket(acc) {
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
export function practiceVolumeBucket(sessions) {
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

/* One of a person's own word lists (engine/own-lists.js) has an id of
   its own, "own-" and eight letters; it goes out as "own", so no list
   can be told from another, or followed from run to run. A mix of lists
   goes out as "mix": which ones a person chose together is theirs. */
function scrub(props) {
  if (!props || typeof props !== "object") return props;
  let out = props;
  for (const k of ["lang", "list", "wordlist"]) {
    const said = typeof props[k] !== "string" ? "" : /^own-/.test(props[k]) ? "own" : /^mix\./.test(props[k]) ? "mix" : "";
    if (said) { if (out === props) out = { ...props }; out[k] = said; }
  }
  return out;
}

/* Count my visits, off (Settings > Privacy): read at every event, so
   turning it off in another tab stops a page that had already loaded
   Umami from sending a run's numbers (release 244). A child's place
   (html[data-child]) is counted nowhere. */
function countingOff() {
  if (document.documentElement?.hasAttribute?.("data-child")) return true;
  try { return localStorage.getItem("tt:count-visits") === "0"; } catch { return false; }
}

function track(name, props) {
  if (countingOff()) return;
  props = scrub(props);
  if (_debug) console.log("[analytics]", name, props || {});
  try {
    if (window.umami && typeof window.umami.track === "function") {
      window.umami.track(name, props || {});
    }
  } catch {}
}

/* Convenience helpers for the most common events the codebase
   wants to fire. Keeping them as named functions makes the call
   sites self-documenting and centralises the schema. */
export const Analytics = {
  /* A test opened by a link with no page load (practice-boot.js,
     goInPlace), counted as the page view it was. The tracker sends an
     address only when it has changed without its query, and this one has
     not; umami.track() alone sends the page it is on. */
  testInPlace: () => {
    if (countingOff()) return;
    try { if (window.umami && typeof window.umami.track === "function") window.umami.track(); } catch {}
  },

  // Engine lifecycle
  sessionStart: (props) => track("session_start", props),
  sessionFinish: (props) => track("session_finish", props),
  sessionStopped: (props) => track("session_stopped", props),
  sessionRestart: (props) => track("session_restart", props),
  sessionPaused: (props) => track("session_paused", props),
  sessionResumed: (props) => track("session_resumed", props),
  autoAdvance: (props) => track("auto_advance", props),
  autoAdvanceCancelled: (props) => track("auto_advance_cancelled", props),
  perfectSession: (props) => track("perfect_session", props),       // 100 % accuracy

  // Mode / config UI
  modeSelected: (props) => track("mode_selected", props),
  variantSelected: (props) => track("variant_selected", props),     // duration/words/quote-length
  sourceSelected: (props) => track("source_selected", props),       // lang / wordlist
  dropdownOpened: (props) => track("dropdown_opened", props),
  dropdownOptionSelected: (props) => track("dropdown_option_selected", props),
  randomMode: (props) => track("random_mode", props),
  mobileSheetOpened: (props) => track("mobile_sheet_opened", props),

  // Game
  gameStart: (props) => track("game_start", props),
  gameOver: (props) => track("game_over", props),
  gameModeSwitched: (props) => track("game_mode_switched", props),
  gameSpeedChanged: (props) => track("game_speed_changed", props),
  gameNewBest: (props) => track("game_new_best", props),

  // Library + corpus
  bookOpened: (props) => track("library_book_opened", props),       // book detail page view
  bookStarted: (props) => track("library_book_started", props),     // begin typing a chapter
  bookContinued: (props) => track("library_book_continued", props), // resume via "continue"
  bookChapterFinished: (props) => track("library_chapter_finished", props),
  corpusOpened: (props) => track("corpus_opened", props),           // /quotes/, /idioms/, /poetry/, /parables/
  corpusItemSelected: (props) => track("corpus_item_selected", props),
  corpusCompleted: (props) => track("corpus_completed", props),

  // Wordlists + drills + lessons + challenges
  wordlistOpened: (props) => track("wordlist_opened", props),
  drillStarted: (props) => track("drill_started", props),
  lessonStarted: (props) => track("lesson_started", props),
  lessonPassed: (props) => track("lesson_passed", props),
  lessonFailed: (props) => track("lesson_failed", props),
  challengeStarted: (props) => track("challenge_started", props),
  challengeCompleted: (props) => track("challenge_completed", props),
  challengeFailed: (props) => track("challenge_failed", props),

  // Achievements + streaks
  achievementUnlocked: (props) => track("achievement_unlocked", props),
  streakMilestone: (props) => track("streak_milestone", props),     // 7 / 30 / 100 / 365
  speedMilestone: (props) => track("speed_milestone", props),       // 50 / 75 / 100 wpm

  // Stats / dashboard
  statsViewed: (props) => track("stats_viewed", props),
  statsTabSwitched: (props) => track("stats_tab_switched", props),
  contribDayOpened: (props) => track("contrib_day_opened", props),
  statsExported: (props) => track("stats_exported", props),
  statsImported: (props) => track("stats_imported", props),
  statsReset: (props) => track("stats_reset", props),
  statsPrinted: (props) => track("stats_printed", props),

  // Profile management
  profileCreated: (props) => track("profile_created", props),
  profileSwitched: (props) => track("profile_switched", props),
  profileRenamed: (props) => track("profile_renamed", props),

  // Settings + theme + identity
  themeChanged: (props) => track("theme_changed", props),
  fontChanged: (props) => track("font_changed", props),
  caretStyleChanged: (props) => track("caret_style_changed", props),
  layoutChanged: (props) => track("layout_changed", props),
  prefToggled: (props) => track("pref_toggled", props),
  settingsViewed: (props) => track("settings_viewed", props),

  // Custom text
  customTextSaved: (props) => track("custom_text_saved", props),
  customTextLoaded: (props) => track("custom_text_loaded", props),
  customTextDeleted: (props) => track("custom_text_deleted", props),

  // Sharing. Structural only -- surface is the page family the sheet
  // was opened from, kind is the thing being shared, target is the
  // destination, variant says whether it got the short (query-only)
  // or full (fragment-carrying) URL. Never a title, never the text,
  // never a URL, never a custom text's id.
  shareOpened: (props) => track("share_opened", props),           // { surface, kind, mode }
  shareTarget: (props) => track("share_target", props),           // { target, kind, mode, variant }
  shareCopied: (props) => track("share_copied", props),           // { kind, mode }
  shareImageSaved: (props) => track("share_image_saved", props),  // { kind, mode, method }
  shareVideoSaved: (props) => track("share_video_saved", props),  // { kind, mode, how }

  // Contributions + feedback
  contributeFormOpened: (props) => track("contribute_form_opened", props),
  contributeFormSubmitted: (props) => track("contribute_form_submitted", props),
  feedbackSent: (props) => track("feedback_sent", props),
  testimonialSubmitted: (props) => track("testimonial_submitted", props),
  thanksNoteSubmitted: (props) => track("thanks_note_submitted", props),

  // Navigation + discovery
  searchOpened: (props) => track("search_opened", props),
  searchPerformed: (props) => track("search_performed", props),
  megaMenuOpened: (props) => track("megamenu_opened", props),
  navItemClicked: (props) => track("nav_item_clicked", props),
  ctaClicked: (props) => track("cta_clicked", props),               // hero CTAs
  externalLinkClicked: (props) => track("external_link_clicked", props),

  // PWA / offline
  pwaInstalled: (props) => track("pwa_installed", props),
  offlineFallbackShown: (props) => track("offline_fallback_shown", props),

  // Daily ritual
  dailyQuoteCompleted: (props) => track("daily_quote_completed", props),
  dailyIdiomCompleted: (props) => track("daily_idiom_completed", props),
  dailyChallengeCompleted: (props) => track("daily_challenge_completed", props),

  // Performance / health
  perfTiming: (props) => track("perf_timing", props),               // LCP / FCP / TTI buckets
  jsError: (props) => track("js_error", props),

  // Bucketed distribution events for the public /community-stats/ page.
  // Each fired once per session_finish so Umami can chart them as
  // categorical histograms.
  wpmBucket: (props) => track("wpm_bucket", props),                 // { bucket: "40-50", mode }
  accBucket: (props) => track("acc_bucket", props),                 // { bucket: "94-95", mode }
  modeCompleted: (props) => track("mode_completed", props),         // { mode }
  langUsed: (props) => track("lang_used", props),                   // { lang }
  practiceVolume: (props) => track("practice_volume_bucket", props),// { bucket }
  bookCompletion: (props) => track("book_completion", props),       // { book, event }
  // Compound session distribution -- wpm + acc + mode + volume on
  // a single event so cross-tabs (speed vs accuracy, speed vs
  // practice tier, accuracy by mode) can be derived without a JOIN
  // Umami's event-data endpoint can't perform on its own.
  sessionDist: (props) => track("session_dist", props),             // { wpm, acc, mode, volume }

  // Per-session "weakest" surface. At session_finish, the engine
  // emits the SINGLE most-missed character on the qwerty keyboard
  // and the SINGLE worst finger (by accuracy). Umami's categorical
  // aggregation then surfaces the community-wide weakest spots.
  worstChar: (props) => track("worst_char", props),                 // { char: "e", missCount }
  worstFinger: (props) => track("worst_finger", props),             // { finger: "l-pinky" | ... | "thumb", accBucket }
  // Per-finger accuracy bucket. Fires once per finger per session
  // (8 events per session at most) so Umami can cross-tab
  // finger × accuracy bracket across the whole community.
  fingerAcc: (props) => track("finger_acc", props),                 // { finger, bucket }
  // Most-missed-word events. Each finished session emits ONE
  // worst_word with the top word from this session's missed list.
  worstWord: (props) => track("worst_word", props),                 // { word, missCount }

  // Catch-all for ad-hoc tracking. Use only with stable schemas.
  custom: (name, props) => track(name, props),
};

// Expose for inline onclicks in markup that want one-line tracking.
try { window.tt_track = (name, props) => track(name, props || {}); } catch {}
