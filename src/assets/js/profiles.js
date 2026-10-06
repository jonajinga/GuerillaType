import { read, write, KEY_PROFILES, KEY_ACTIVE, SCHEMA_VERSION } from "./storage.js";

const DEFAULT_SETTINGS = {
  layout: "qwerty",
  language: "en-1k",
  theme: "system",
  punctuation: false,
  numbers: false,
  freedom: true,        // allow forward typing past errors
  blindMode: false,     // don't show correctness highlight (advanced)
  sound: false,
  caret: "line",        // line | block | underline
  showLiveWPM: true,
  smoothCaret: true,
  dailyGoalSec: 600,    // 10 minutes
};

const DEFAULT_PREFERENCES = {
  stopOnError: false, forgiveErrors: false, spaceSkipsWords: false,
  whitespaceMark: "none", soundTheme: "off", soundVolume: 0.5,
  // Default the virtual keyboard + finger colors ON. They're the
  // signature visual aid; users can turn them off in Settings.
  showVirtualKeyboard: true, keyboardFingerColors: true,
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
  /* Test behaviour (Settings -> "Test behaviour"). Every default is
     "what the site did before the setting existed". Profiles written
     before these keys were added simply lack them, and every reader
     goes through testConfig() below, which fills the gaps, so no
     migration and no schema bump is needed.
     stopOnError (declared above as false) is now "off" | "word" |
     "letter"; an old profile's true reads as "letter", false as "off". */
  difficulty: "normal",       // normal | expert | master
  minWpm: 0, minAcc: 0, minBurst: 0,   // 0 = off
  confidenceMode: "off",      // off | on | max
  lazyMode: false,
  strictSpace: false,
  blindMode: false,
  indicateTypos: "replace",   // replace | below | off
  quickRestart: "off",        // off | tab | esc | enter
};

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
   has it set is not silently ignored. */
export function testConfig(profile) {
  const p = profile || getActive() || {};
  const prefs = p.preferences || {};
  const settings = p.settings || {};
  const oneOf = (v, list, dflt) => (list.indexOf(v) !== -1 ? v : dflt);
  const num = (v, max) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(max, n) : 0; };
  return {
    stopOnError: stopOnErrorMode(prefs.stopOnError),
    difficulty: oneOf(prefs.difficulty, ["normal", "expert", "master"], "normal"),
    minWpm: num(prefs.minWpm, 400),
    minAcc: num(prefs.minAcc, 100),
    minBurst: num(prefs.minBurst, 400),
    confidenceMode: oneOf(prefs.confidenceMode, ["off", "on", "max"], "off"),
    lazyMode: !!prefs.lazyMode,
    strictSpace: !!prefs.strictSpace,
    blindMode: !!(prefs.blindMode || settings.blindMode),
    indicateTypos: oneOf(prefs.indicateTypos, ["replace", "below", "off"], "replace"),
    quickRestart: oneOf(prefs.quickRestart, ["off", "tab", "esc", "enter"], "off"),
    punctuation: !!settings.punctuation,
    numbers: !!settings.numbers,
  };
}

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
      bestWpm: 0, bestAccuracy: 0, streakDays: 0, lastDay: null,
    },
    perKey: {},
    perBigram: {},
    perTrigram: {},
    perFinger: {},
    perCharDetail: {},
    missedWords: {},
    sessions: [],
    daily: {},
    hourly: {},
    achievements: [],
    challengeBests: {},
    lessonResults: [],
    sessionsByLesson: {},
    bookProgress: {},
    corpusProgress: {},
    // These three used to be created lazily at their write sites
    // (session-recorder for the first two, the game boots for the
    // third) and were absent here, so every reader defended with
    // "|| {}". Merging can't reason about a field that may or may not
    // exist, so the shape is declared in one place. See storage.js
    // migrateV4ToV5, which backfills them for existing profiles.
    modeBests: {},
    missedWordsPeak: 0,
    gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} },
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
   getProfiles() already writes on the empty path below, so writing on
   read is not a new behaviour here. `dirty` keeps it to the one load
   that finds damage -- a healthy array is never rewritten. */
export function getProfiles() {
  let p = read(KEY_PROFILES, null);
  if (Array.isArray(p) && p.length) {
    const clean = p.filter(isProfile);
    if (clean.length !== p.length) write(KEY_PROFILES, clean);
    p = clean;
  }
  if (!p || !Array.isArray(p) || !p.length) {
    const init = [newProfile("Default")];
    write(KEY_PROFILES, init);
    write(KEY_ACTIVE, init[0].id);
    return init;
  }
  return p;
}
export function saveProfiles(p) { write(KEY_PROFILES, p); }
export function getActiveId() {
  const id = read(KEY_ACTIVE, null);
  if (id) return id;
  const ps = getProfiles();
  if (ps[0]) { write(KEY_ACTIVE, ps[0].id); return ps[0].id; }
  return null;
}
export function setActiveId(id) { write(KEY_ACTIVE, id); }

export function getActive() {
  const ps = getProfiles();
  const id = getActiveId();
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

export function updateActive(mut) {
  const ps = getProfiles();
  const id = getActiveId();
  const i = ps.findIndex((p) => p.id === id);
  if (i < 0) return null;
  const next = mut(ps[i]) || ps[i];
  ps[i] = next;
  saveProfiles(ps);
  return next;
}

export function addProfile(name) {
  const ps = getProfiles();
  const np = newProfile(name);
  ps.push(np);
  saveProfiles(ps);
  setActiveId(np.id);
  return np;
}

export function renameProfile(id, name) {
  const ps = getProfiles();
  const i = ps.findIndex((p) => p.id === id);
  if (i < 0) return;
  ps[i].name = name;
  saveProfiles(ps);
}

export function deleteProfile(id) {
  let ps = getProfiles();
  ps = ps.filter((p) => p.id !== id);
  if (!ps.length) ps = [newProfile("Default")];
  saveProfiles(ps);
  if (getActiveId() === id) setActiveId(ps[0].id);
}

export function exportJson() {
  const ps = getProfiles();
  const blob = new Blob([JSON.stringify({ version: SCHEMA_VERSION, profiles: ps }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `typing-tutor-profiles-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importJson(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.profiles)) throw new Error("Invalid file");
  const cur = getProfiles();
  // Merge by id; new ids get appended.
  const byId = new Map(cur.map((p) => [p.id, p]));
  // Same minimum as getProfiles(): a hand-edited or truncated export can
  // carry a null in its profiles array, and `p.id` on it throws here
  // too -- before anything is saved, so the import looked like a parse
  // failure. Entries that are not profiles are skipped, not fatal.
  for (const p of data.profiles) if (isProfile(p)) byId.set(p.id, p);
  saveProfiles(Array.from(byId.values()));
}
