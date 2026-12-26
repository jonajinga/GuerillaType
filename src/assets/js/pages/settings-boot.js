/* Settings page boot. Profile CRUD, preferences, danger zone.

   mountSettings() wires the page's markup wherever it is: on /settings/
   (main.js calls it once), and in the Settings dialog that opens over
   any other page (panels.js), which puts a fresh copy of the same markup
   in the dialog each time it opens and calls it again. Everything it
   starts that is not part of that markup, a listener on the window or a
   timer, ends when `signal` aborts, as the dialog closes. */

import { tapChoice } from "../util/pref-write.js";
import { storyOfPicture, addressOf } from "../games/light-day.js";
import { childsPlace, dbName, NOT_HERE, readRoom } from "../room.js";
import { listOption, carryMixedLanguages } from "../word-mixes.js";
import { themeOf, settleTheme } from "../util/open-profile.js";
import { getProfiles, getActive, getActiveId, setActiveId, addProfile, renameProfile, deleteProfile, exportJson, importJson, updateActive, testConfig, resetAdaptiveModel, liveSpeedOn, resetSettings, exportSettings, importSettings, setFailRulesFor, runningProfileId } from "../profiles.js";
import { listWordLists } from "../engine/own-lists.js";
import { ownedIds, itemById } from "../engine/depot.js";
import { toggleItem, OUTFIT_EVENT } from "../social/my-outfit.js";
import { quotaUsed, clearAllAppData } from "../storage.js";
import { onMotionChange } from "../util/motion.js";
import { $, toast, htmlEscape } from "../util/dom.js";
import { confirmModal, promptModal } from "../util/modal.js";
import { Analytics } from "../analytics.js";
import { mountThemeBuilder } from "../theme-builder.js";
import { mountThemeGrid } from "./settings-themes.js";
import { liftCustomTheme, isCustomThemeChoice } from "../util/custom-theme.js";
import { syncModControls, mountModControls } from "./settings-mods.js";
import { mountSettingsPage } from "./settings-page.js";
import { ensureBackgroundOption } from "../background-picker.js";
import { mountPictureChooser } from "../picture-chooser.js";
import { dailyOn, isLibraryBackground, libraryKey } from "../engine/daily-picture.js";
import { isCoverBackground, coverLine, coverRights, BACKGROUNDS, museumPage, sourceOf } from "../engine/backgrounds.js";
import { icon } from "../util/icons.js";
import { SPACE_BACKGROUNDS, spacePage, spaceSource } from "../engine/space-backgrounds.js";
import { TAGS } from "../engine/social.js";
import { patchFirstTest } from "../util/first-test.js";
import { highlightOf } from "../util/text-look.js";
import { mountCursorSettings } from "./settings-cursor.js";
import { CARET_SPEED } from "../util/cursor-look.js";
import { mountReadingSettings } from "./settings-reading.js";
import { mountGoalSettings } from "./settings-goal.js";
import { mountTextLayoutSettings } from "./settings-text-layout.js";
import { mountCardSettings } from "./settings-card.js";
import { writePreference, writeLiveSpeed, applyPreference, writeSetting, cursorChoice, isDepotCursor, writeStopOnError, writeAutoAdvance } from "../util/pref-write.js";
import { mountKeyboardSettings } from "./settings-keyboard.js";
import { mountSpeechSettings } from "./settings-speech.js";
import { mountLettersSettings } from "./settings-letters.js";
import { mountSettingsBg } from "../bg-sound-ui.js";
import { scrollerOf } from "../util/scroller.js";
import { speedUnit, fillUnitLabels, inputValue, inputWpm, setSpeedInput } from "../util/speed-unit.js";

/* The page opens in a few short tasks, not one long one, so a tap or a
   key is never kept waiting behind the whole page's setup (Lighthouse's
   Total Blocking Time; the owner's request of 2 November 2026). Each
   part binds its controls before the next begins; the changed markers,
   the search and links to a setting come last, once every control shows
   the profile's values (settings-page.js). */
const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0));

/* The parts run inside mountSettings(), not at the module's top level:
   a top-level await is past the es2020 target scripts/minify-js.mjs
   builds for, and the file then shipped unminified; and the dialog runs
   them again each time it opens. The parts and their order are as they
   were. */
export async function mountSettings({ signal } = {}) {
  const gone = () => !!(signal && signal.aborted);
  Analytics.settingsViewed({});
  /* /settings/ is the list of the groups and Find a setting
     (release 128): no control is on it, so nothing here is wired. */
  if (!document.getElementById("settings-main")) return { page: mountSettingsPage({ signal }), refresh() {} };
  mountThemeBuilder();
  mountModControls();
  function syncProfileSelect() {
    const sel = $("#profile-select");
    if (!sel) return;
    const ps = getProfiles();
    const active = getActiveId();
    /* Escaped: a profile's name is text a person typed, and it can arrive
       from an imported file. Unescaped, a crafted backup ran its own
       script on this page. */
    sel.innerHTML = ps.map((p) => `<option value="${htmlEscape(p.id)}"${p.id === active ? " selected" : ""}>${htmlEscape(p.name)}</option>`).join("");
    const sw = $("#profile-switch");
    if (sw) sw.disabled = true;
  }

  /* Choosing in the list changes nothing until Switch is pressed. Switching
     reloads the page, and a reload on "change" fired on every arrow key
     under Windows, so a keyboard user could never get past the first
     profile below the open one (WCAG 3.2.2). */
  $("#profile-select")?.addEventListener("change", (e) => {
    const sw = $("#profile-switch");
    if (sw) sw.disabled = e.target.value === getActiveId();
  });
  {
    const sw = $("#profile-switch");
    if (sw) sw.addEventListener("click", () => {
      const id = $("#profile-select").value;
      if (id && id !== getActiveId()) {
        /* A run going on in another tab is saved to the profile it was
           begun in either way (release 245), but switching under it would
           leave that tab typing in one profile while every other page
           shows another. */
        if (runningProfileId()) { toast("A run is going on in another tab. Finish it first.", "bad"); return; }
        const before = themeOf();
        setActiveId(id);
        settleTheme(before);
        window.location.reload();
      }
    });
  }
  $("#profile-add")?.addEventListener("click", async () => {
    const name = await promptModal({
      title: "New profile",
      label: "Profile name",
      initial: "New profile",
      placeholder: "",
      confirmLabel: "Create profile",
    });
    if (!name) return;
    /* Signed in, whose it is: only a profile of the same person speaks for
       the account (social/speaks.js). Closed without an answer, it does not. */
    const { accountId } = await import("../social/speaks.js");
    const mine = accountId() && await confirmModal({
      title: `Is ${name.trim()} for you or for someone else?`,
      message: "A profile of yours speaks for your account: others see its picture, rank, and runs. Someone else’s keeps its runs, bests, and coins to itself. You can change this under You, Account.",
      confirmLabel: "For me",
      cancelLabel: "Someone else",
    });
    const before = themeOf();
    const np = addProfile(name.trim());
    if (accountId()) (await import("../social/speaks-settle.js")).noteNew(np.id, !!mine);
    settleTheme(before);
    window.location.reload();
  });
  $("#profile-rename")?.addEventListener("click", async () => {
    const id = getActiveId();
    const cur = getActive();
    const name = await promptModal({
      title: "Rename profile",
      label: "New name",
      initial: cur.name,
      confirmLabel: "Rename",
    });
    if (!name) return;
    renameProfile(id, name.trim());
    syncProfileSelect();
  });
  $("#profile-delete")?.addEventListener("click", async () => {
    if (childsPlace()) { toast(NOT_HERE, "bad"); return; }
    // A profile in an account is deleted everywhere, and the confirmation
    // has to say so before, not after.
    const synced = !!((getActive().sync || {}).mode === "account");
    const ok = await confirmModal({
      title: "Delete this profile?",
      message: synced
        ? "This profile is in your account. Deleting it removes it from your account and from every device you sign in on, the next time each one syncs. This cannot be undone."
        : "Its runs, achievements and settings will be deleted from this browser. This cannot be undone.",
      confirmLabel: "Delete profile",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    if (childsPlace()) { toast(NOT_HERE, "bad"); return; }
    const before = themeOf();
    /* Its own background picture goes with it (own-picture.js). */
    const gone = getActiveId();
    try { await (await import("../own-picture.js")).removeOwnPicture(gone); } catch {}
    /* And its font file (own-font.js). */
    try { await (await import("../own-font.js")).removeOwnFont(gone); } catch {}
    /* And its highlights and notes (highlights/store.js). */
    try { await (await import("../highlights/store.js")).removeProfile(gone); } catch {}
    /* And the counts of its letters, if it is a child's (key-weeks.js). */
    try { if (localStorage.getItem("gt:key-weeks")) (await import("../key-weeks.js")).forgetChild(gone); } catch {}
    deleteProfile(gone);
    settleTheme(before);
    window.location.reload();
  });
  $("#profile-export")?.addEventListener("click", async () => {
    Analytics.statsExported({ source: "settings" });
    await exportJson();
    /* The backup holds profiles, and never held your texts. With texts
       saved, say so and offer them as a file of their own (release 481;
       engine/texts-backup.js makes it, and Your texts reads it back). */
    try {
      const { listSaved } = await import("../engine/custom-text.js");
      const n = listSaved().length;
      if (!n) return;
      const ok = await confirmModal({
        title: "Save your texts too?",
        message: `Your texts are not in the backup. Save them as a second file? ${n.toLocaleString("en-US")} ${n === 1 ? "text" : "texts"}.`,
        confirmLabel: "Save texts too",
        cancelLabel: "Profiles only",
      });
      if (!ok) return;
      const [{ exportAll }, { saveFile }] = await Promise.all([import("../engine/texts-backup.js"), import("../util/save-file.js")]);
      const out = await exportAll();
      if (!out.count) { toast("Your texts were not saved. Open Your texts and use Export all.", "bad"); return; }
      saveFile(out.blob, out.name);
      toast(`Exported ${out.count.toLocaleString("en-US")} ${out.count === 1 ? "text" : "texts"} as ${out.name}.`);
    } catch {}
  });
  {
    const importButton = $("#profile-import-button");
    if (importButton) importButton.addEventListener("click", () => $("#profile-import").click());
  }
  $("#profile-import")?.addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      /* Take the account's copy first, this device's own copy included, so
         the file merges into what the account holds rather than over it.
         Signed out, syncNow() returns at once. */
      await import("../sync/engine.js").then((engine) => engine.syncNow());
      await importJson(f);
      Analytics.statsImported({ source: "settings" }); toast("Imported. Reloading the page…"); setTimeout(() => location.reload(), 800);
    }
    catch (err) { toast(err.message || "This file could not be imported. Choose a backup saved from GuerillaType.", "bad"); }
  });

  /* Settings alone, as a file, and back to the defaults (plans/options.md,
     section 1). Both change many settings at once, the theme among them,
     so the page reloads afterwards: every part of it, the header's theme
     included, then reads the profile afresh. The sentence that says what
     happened is kept for the reloaded page (sessionStorage, this tab
     only) and shown there. */
  const NOTE_KEY = "tt:settings-note";
  function reloadWith(note) {
    try { sessionStorage.setItem(NOTE_KEY, note); } catch {}
    patchFirstTest();
    location.reload();
  }
  try {
    const note = sessionStorage.getItem(NOTE_KEY);
    if (note) { sessionStorage.removeItem(NOTE_KEY); toast(note); }
  } catch {}
  $("#settings-export")?.addEventListener("click", () => {
    exportSettings();
    Analytics.prefToggled({ key: "settingsFile", value: "export" });
    /* Your own background picture is never in the file (profiles.js
       settingsFile, which says so in the file too). */
    if ((getActive().preferences || {}).background === "own") toast("Settings saved to a file. Your own background picture is not in it.");
  });
  $("#settings-import-button")?.addEventListener("click", () => $("#settings-import").click());
  $("#settings-import")?.addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    e.target.value = "";
    const before = (getActive().preferences || {}).themePreset || "";
    try {
      const { count } = await importSettings(f);
      settleTheme(before);
      Analytics.prefToggled({ key: "settingsFile", value: "import" });
      reloadWith(`Loaded ${count} setting${count === 1 ? "" : "s"} from the file.`);
    } catch (err) {
      toast(err.message || "This file could not be read. Choose a file saved with Export settings.", "bad");
    }
  });

  // Practice settings
  const setLang = $("#set-language");
  const setLayout = $("#set-layout");
  const setCaret = $("#set-caret");
  const setFreedom = $("#set-freedom");
  const setLiveWpm = $("#set-live-wpm");
  const setSmoothCaret = $("#set-smooth-caret");

  /* Your word lists (engine/own-lists.js, made under Your texts), as a
     group of their own at the end, read from this browser. */
  function ownListGroup() {
    if (!setLang) return;
    const lists = listWordLists();
    let g = setLang.querySelector("optgroup[data-own]");
    if (g) g.remove();
    if (!lists.length) return;
    g = document.createElement("optgroup");
    g.label = "Your word lists";
    g.dataset.own = "";
    for (const l of lists) { const o = document.createElement("option"); o.value = l.id; o.textContent = l.name; g.appendChild(o); }
    setLang.appendChild(g);
  }
  /* One cursor choice (the owner, December 5, 2026): the cursors you own
     from the Supply Depot are options of Cursor style, in a group at the
     end. The worn one shows as chosen here and in the Depot; choosing a
     shape takes it off (util/pref-write.js writeSetting). */
  function depotCursorGroup(p) {
    if (!setCaret) return;
    let g = setCaret.querySelector("optgroup[data-depot]");
    if (g) g.remove();
    let ids = [];
    try { ids = ownedIds(p).filter(isDepotCursor); } catch { ids = []; }
    if (!ids.length) return;
    g = document.createElement("optgroup");
    g.label = "From the Shop";
    g.dataset.depot = "";
    for (const id of ids) {
      const it = itemById(id);
      if (!it) continue;
      const o = document.createElement("option");
      o.value = id;
      o.textContent = it.name;
      g.appendChild(o);
    }
    if (g.children.length) setCaret.appendChild(g);
  }
  function syncSettings() {
    const p = getActive();
    ownListGroup();
    /* Each group is a page of its own (release 128): a control on
       another group's page is not here. */
    if (setLang) {
      listOption(setLang, p.settings.language);
      setLang.value = p.settings.language;
      // A list held back is not an option here; the practice page moves the
      // profile to English 1k with a note, and this shows what it will use.
      if (setLang.value !== p.settings.language) setLang.value = "en-1k";
    }
    if (setLayout) {
      /* A step of the bridge is a layout no list holds: shown by its own name. */
      if (String(p.settings.layout).includes("~") && ![...setLayout.options].some((o) => o.value === p.settings.layout)) { setLayout.prepend(new Option("A step to a new layout", p.settings.layout)); }
      setLayout.value = p.settings.layout;
    }
    if (setCaret) { depotCursorGroup(p); setCaret.value = cursorChoice(p); }
    /* The same choice as Stop on error, Letter (profiles.js testConfig). */
    if (setFreedom) setFreedom.checked = testConfig(p).stopOnError !== "letter";
    if (setLiveWpm) setLiveWpm.checked = liveSpeedOn(p);
    if (setSmoothCaret) setSmoothCaret.checked = p.settings.smoothCaret !== false;
  }
  /* util/pref-write.js saves it, as the command line in Search does. */
  function bindSetting(el, key, parse = (v) => v) {
    if (!el) return;
    el.addEventListener("change", () => {
      writeSetting(key, parse(el.type === "checkbox" ? el.checked : el.value));
    });
  }
  /* Find a list, the menu's first choice, opens the search over every
     list, the themed ones included (pages/wordlist-find.js); it is
     wired first, so the empty value is never written. */
  if (setLang) setLang.addEventListener("change", (e) => {
    if (setLang.value) return;
    e.stopImmediatePropagation();
    syncSettings();
    import("./wordlist-find.js").then(({ openFind }) => openFind((id) => {
      if (!listOption(setLang, id) && ![...setLang.options].some((o) => o.value === id)) return;
      setLang.value = id;
      setLang.dispatchEvent(new Event("change", { bubbles: true }));
    }, ((getActive() || {}).settings || {}).language));
  });
  bindSetting(setLang, "language");
  bindSetting(setLayout, "layout");
  if (setCaret) {
    setCaret.addEventListener("change", () => {
      if (isDepotCursor(setCaret.value)) {
        if (cursorChoice(getActive()) !== setCaret.value) toggleItem(setCaret.value);
      } else writeSetting("caret", setCaret.value);
    });
    /* The Depot, another tab or a synced device may change the worn cursor. */
    for (const ev of [OUTFIT_EVENT, "gt:synced"]) window.addEventListener(ev, () => { if (setCaret.isConnected) syncSettings(); });
  }
  /* Allow forward typing past errors: off is Stop on error, Letter. It
     writes that one preference, so the three controls that show it (this
     switch, "Stop cursor on error" and the Stop on error list), and Test
     rules beside a test, never disagree; bindStopOnError, below, saves
     it. */
  /* Live speed: off unless chosen (profiles.js, liveSpeedOn). Saved by
     util/pref-write.js, as Live readouts in the test's Quick settings
     saves it. */
  if (setLiveWpm) setLiveWpm.addEventListener("change", () => {
    writeLiveSpeed(setLiveWpm.checked);
    /* Defined further down; runs after the page has loaded. */
    patchFirstTest();
  });
  bindSetting(setSmoothCaret, "smoothCaret");
  /* Here, in the first part, so the controls at the top of the page show
     the profile's values as soon as anything does. */
  syncSettings();

  /* v2 preferences — same pattern as settings, but lives in
     profile.preferences instead of profile.settings. Mirrored to the
     #pref-<key> inputs, wherever on the page their rows sit. */
  /* stopOnError is no longer in this list: it stopped being a boolean
     ("off" | "word" | "letter") and has its own two-control wiring
     further down, bindStopOnError(). */
  const PREF_BOOLS = [
    "forgiveErrors",
    "capsLockWarning",   // on by default: see DEFAULT_ON below
    "singleKeyShortcutsOff",   // the ? and / keys; WCAG 2.1.4
    /* Test behaviour card. */
    "lazyMode", "strictSpace", "strictMatching", "blindMode",
    "ignoreCapitalization", "skipPunctuation",
    /* The input extras (plans/options.md, section 6), off by default. */
    "oppositeShift", "britishSpelling",
    "layoutEmulate",   // M7b: type through the selected layout's key map
    "showVirtualKeyboard", "keyboardFingerColors", "keyboardStill", "keyboardHidden", "plainKeyboard",
    "showTicker", "hideUI", "hideToolbar", "autoScroll",
    "raceRoad",  // the road in a live race (RC3)
    "raceAskLine",  // an ask to race, as a line on the page you are on (Asking)
    /* Auto-advance group. Not part of the per-mode autoAdvance map
       below: it is one answer about this device, and the practice page
       reads it beside isMobileLike() rather than per mode. */
    "physicalKeyboard",
    /* M7a live readouts, both off until turned on (plans/app.md,
       decision 15: while typing, only the timer or the words left). */
    "showLiveAccuracy", "showLiveBurst",
    "haptics",   // a buzz on a mistake (decision 38)
    /* Follow my system (theme-auto.js). Off until turned on. */
    "themeFollowSystem",
    "paceRepeat",   // a pace cursor at the last try's speed on Repeat
    "crowdGhosts",  // ghosts on the daily text (release 59), on
    "helpButton",   // Ask the guide's button (plans/live-help.md, L1), on
    "askCoach",     // the coach's field on /coach/ (release 433, accounts build), on
    "motion",       // fades, slides and moving pictures (release 431), on
    "repeatQuotes", // a quick restart mid-quote keeps the quote
    /* How the text looks (util/text-look.js), every one off by default.
       Highlight is a choice now, with the selects below. */
    "smoothLines", "flipColors", "colorfulWords", "showAllLines",
    /* The cursor (util/cursor-look.js), every one off by default. */
    "cursorLetter", "cursorShowsErrors", "cursorTrail",
    /* Show decimals, on since release 257, and the speed charts from
       zero, on (util/number-look.js; DEFAULT_ON below). */
    "showDecimals", "graphsFromZero", "statsSummary",
    /* The test settings added on 9 November 2026, each
       off unless noted: showKeyTips and quickEnd are on (DEFAULT_ON). */
    /* Search's list of recent results (release S2), on. */
    "recentSearches",
    "lockCorrectWords", "ignoreLeadSpace", "quickEnd", "hideExtraLetters",
    "timerFlash", "showKeyTips", "focusWarning", "glarses",
    /* The words blurred until the text has the keyboard (release 221), on. */
    "focusBlur",
    /* Fireworks on a new personal best, on. */
    "bestFireworks", "bestSound",
    /* Save results (the owner, December 13, 2026), on. */
    "saveResults",
    /* Move to the results (plans/race-and-replay-polish.md, S1), on. */
    "resultsJump",
    "errorSoundAlone", "teasing",
    /* The quieter sound as a key comes up, with Your keyboard (release K4), on. */
    "soundRelease",
    /* The games' sounds (games/sounds.js), on. */
    "gameSounds", "gameMusic",
    /* Mute all sounds (util/sound-switch.js), off. */
    "soundMuted",
  ];
  const PREF_SELECTS = ["whitespaceMark", "reportFrequency", "soundTheme", "typingFont",
    /* M7a look and feel. */
    "errorSound", "timeWarning", "timerStyle", "caretSmoothSpeed", "paceCaret",
    /* Test behaviour card. */
    "raceTrack",  // the track in a live race (RR6)
    "difficulty", "confidenceMode", "indicateTypos", "quickRestart", "paragraphRestart",
    /* Delete on error: off, the letter, or the word (typing-engine.js). */
    "deleteOnError",
    /* What a screen reader hears during a test (a11y/test-reader.js). */
    "readAloud",
    /* Spoken words (a11y/speech.js) and the hand guide (viz/hand-guide.js). */
    "speech", "handGuide",
    /* The keyboard tapped on this device (keyboards/touch-choice.js). */
    "mobileKeyboard",
    /* Random theme after each run (theme-auto.js): "off" until chosen. */
    "randomTheme",
    /* The background picture, its dimming and its blur (look.js), and a
       random picture after each run: "off" until chosen. */
    "background", "backgroundDim", "backgroundBlur", "randomBackground",
    /* Readouts (plans/options.md, section 1): their style, and the recent
       average beside the timer. */
    "liveStyle", "showAverage",
    /* The tag a "best among runs with a tag" pace cursor measures. */
    "paceCaretTag",
    /* Break reminders (engine/breaks.js): "off" until chosen. */
    "breakReminder",
    /* How the text looks: the effect on each typed letter, and on each
       finished word, and how many words are highlighted. */
    "typedEffect", "wordEffect", "wordEffectOn", "highlightWord",
    /* What the on-screen keyboard lights (viz/live-keyboard.js). */
    "keyboardMode", "keyboardEffects",
    /* The cursor's color, blink, thickness and height, and the pace
       cursor's shape (util/cursor-look.js). */
    "cursorColor", "cursorBlink", "cursorThickness", "cursorHeight", "paceCaretStyle",
    /* The unit every speed is shown in (util/speed-unit.js). */
    "speedUnit",
    /* The timer and live numbers' color (util/number-look.js). */
    "liveColor",
    /* 9 November 2026: the burst minimum's kind, live burst, the tape,
       the background picture's fit, and the command line's list. */
    "minBurstMode", "liveBurst", "tapeBy", "backgroundFit", "commandList",
    /* How the replay colors speed: each letter or each word (polish S2). */
    "replayColors"];
  /* Lists whose values are numbers, saved as numbers: the timer and live
     numbers' strength, and the background picture's brightness,
     saturation and opacity, in percent. 100 when not chosen. */
  const PREF_NUMBERS = ["liveFade", "backgroundBrightness", "backgroundSaturation", "backgroundOpacity"];
  /* Lists whose values are numbers, saved as numbers, 0 when not chosen:
     the frame-rate limit (0 is none). */
  const PREF_COUNTS = ["fpsLimit"];
  /* The three minimums: number inputs where empty or 0 means off. The
     two speeds are typed in the person's unit and kept in wpm. */
  const PREF_FLOORS = { minWpm: 400, minAcc: 100, minBurst: 400 };
  const SPEED_FLOORS = new Set(["minWpm", "minBurst"]);
  /* Every speed this page shows or takes, in the unit chosen now: the
     labels and hints (the first paint wrote them already, from
     the inline script in base.njk), and the three speed inputs, whose bounds
     and values follow the unit. */
  function syncSpeedUnit() {
    const unit = speedUnit();
    fillUnitLabels(document, unit);
    const p = getActive();
    const tc = testConfig(p);
    for (const k of SPEED_FLOORS) {
      const el = document.getElementById(`pref-${k}`);
      if (!el) continue;
      setSpeedInput(el, unit, 1, PREF_FLOORS[k]);
      el.min = "0";
      if (document.activeElement !== el) el.value = tc[k] ? inputValue(tc[k], unit) : "";
    }
    const pace = document.getElementById("pref-paceCaretWpm");
    if (pace) {
      setSpeedInput(pace, unit, 5, 300);
      if (document.activeElement !== pace) pace.value = inputValue((p.preferences || {}).paceCaretWpm || 60, unit);
    }
    /* Letter practice's target speed (settings-letters.js), the same way. */
    const letters = document.getElementById("pref-lettersWpm");
    if (letters) {
      setSpeedInput(letters, unit, 10, 150);
      const v = Number((p.preferences || {}).lettersWpm);
      if (document.activeElement !== letters) letters.value = inputValue(v >= 10 && v <= 150 ? v : 35, unit);
    }
  }

  /* The pace cursor's tag choices are the result tags, in their own
     order (engine/social.js), so the select is filled from that list
     before anything reads or binds it. */
  {
    const tagSel = document.getElementById("pref-paceCaretTag");
    if (tagSel && !tagSel.options.length) {
      for (const t of TAGS) {
        const o = document.createElement("option");
        o.value = t.id;
        o.textContent = t.label;
        tagSel.append(o);
      }
    }
  }
  /* Motion (release 431): a device that asks for less motion gets it
     whatever the switch says, so the switch shows off and cannot be
     pressed, with a note that says why. The saved choice is not touched:
     it comes back when the device stops asking. */
  const deviceReduces = () => { try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };
  function paintMotionSwitch(prefs) {
    const el = document.getElementById("pref-motion");
    if (!el) return;
    const note = document.getElementById("pref-motion-note");
    const forced = deviceReduces();
    el.disabled = forced;
    if (forced) el.setAttribute("aria-disabled", "true"); else el.removeAttribute("aria-disabled");
    el.checked = forced ? false : (prefs || (getActive().preferences || {})).motion !== false;
    /* No status sentence on screen (the owner, December 9, 2026): the
       reason is the switch's tooltip and its description, which a screen
       reader hears. The note stays hidden; aria-describedby reads it. */
    const why = forced ? "This device asks for less motion, so motion is off." : "";
    if (note) note.textContent = why;
    const hit = el.closest("label") || el;
    if (why) hit.setAttribute("title", why); else hit.removeAttribute("title");
  }
  if (document.getElementById("pref-motion")) onMotionChange(() => paintMotionSwitch());
  function syncPreferences() {
    const p = getActive();
    const prefs = p.preferences || {};
    // Preferences that default to ON instead of OFF when undefined.
    // Each is true unless explicitly set to false in the profile.
    const DEFAULT_ON = new Set(["autoScroll", "capsLockWarning", "showDecimals", "graphsFromZero", "quickEnd", "showKeyTips", "bestFireworks", "bestSound", "saveResults", "resultsJump", "recentSearches", "crowdGhosts", "helpButton", "askCoach", "focusBlur", "soundRelease", "gameSounds", "gameMusic", "motion"]);
    PREF_BOOLS.forEach((k) => {
      const el = document.getElementById(`pref-${k}`);
      if (!el) return;
      if (DEFAULT_ON.has(k)) {
        el.checked = prefs[k] !== false;
      } else {
        el.checked = !!prefs[k];
      }
    });
    paintMotionSwitch(prefs);
    PREF_SELECTS.forEach((k) => {
      const el = document.getElementById(`pref-${k}`);
      /* A cover chosen as the background: its option first (the list of
         covers comes later, background-picker.js). */
      if (k === "background" && el && prefs[k]) ensureBackgroundOption(el, prefs[k]);
      if (el && prefs[k]) el.value = k === "mobileKeyboard" ? tapChoice(prefs[k]) : prefs[k];
    });
    PREF_NUMBERS.forEach((k) => {
      const el = document.getElementById(`pref-${k}`);
      if (!el) return;
      /* 0 is a value (a gray picture), not a missing one. */
      const n = Number(prefs[k]);
      const v = String(prefs[k] != null && Number.isFinite(n) ? n : 100);
      el.value = [...el.options].some((o) => o.value === v) ? v : "100";
    });
    PREF_COUNTS.forEach((k) => {
      const el = document.getElementById(`pref-${k}`);
      if (!el) return;
      const v = String(Number(prefs[k]) || 0);
      el.value = [...el.options].some((o) => o.value === v) ? v : "0";
    });
    const vol = document.getElementById("pref-soundVolume");
    /* 0 is a volume (silence), not a missing one. */
    if (vol) vol.value = Math.round((typeof prefs.soundVolume === "number" ? prefs.soundVolume : 0.5) * 100);
    const gameVol = document.getElementById("pref-gameSoundVolume");
    if (gameVol) gameVol.value = Math.round((typeof prefs.gameSoundVolume === "number" ? prefs.gameSoundVolume : 0.3) * 100);
    const musicVol = document.getElementById("pref-gameMusicVolume");
    if (musicVol) musicVol.value = Math.round((typeof prefs.gameMusicVolume === "number" ? prefs.gameMusicVolume : 0.3) * 100);
    /* Highlight was a switch: a profile's true is the current word
       (util/text-look.js highlightOf). */
    const hlSel = document.getElementById("pref-highlightWord");
    if (hlSel) hlSel.value = highlightOf(prefs.highlightWord);
    const tc = testConfig(p);
    /* blindMode can also arrive from the old settings.blindMode flag. */
    const blind = document.getElementById("pref-blindMode");
    if (blind) blind.checked = tc.blindMode;
    Object.keys(PREF_FLOORS).forEach((k) => {
      const el = document.getElementById(`pref-${k}`);
      if (el && document.activeElement !== el && !SPEED_FLOORS.has(k)) el.value = tc[k] ? String(tc[k]) : "";
    });
    syncSpeedUnit();
    /* One preference, two controls: the old switch, "Stop cursor on
       error" (on = "letter"), and the three-way select, Stop on error. */
    const soeBox = document.getElementById("pref-stopOnError");
    if (soeBox) soeBox.checked = tc.stopOnError === "letter";
    const soeSel = document.getElementById("pref-stopOnErrorMode");
    if (soeSel) soeSel.value = tc.stopOnError;
    syncFailRulesAlso(tc);
  }
  function bindPreference(el, key, parse = (v) => v) {
    if (!el) return;
    // Mobile Safari/Chrome sometimes skip "change" on toggle-styled
    // checkboxes (the label wraps the box; tap registers on the
    // label, not the input). Listen on change + input + click so
    // every reasonable interaction path saves the preference.
    /* util/pref-write.js saves it, the same code Quick settings in the
       test's More menu uses, so the two cannot disagree. */
    const save = () => {
      if (el.disabled) return;
      writePreference(key, parse(el.type === "checkbox" ? el.checked : el.value));
    };
    el.addEventListener("change", save);
    el.addEventListener("input", save);
    // For checkboxes, also catch the click on the wrapping label so
    // we save even if the synthetic change/input is suppressed.
    if (el.type === "checkbox") {
      const wrap = el.closest("label");
      if (wrap) {
        wrap.addEventListener("click", () => {
          // Defer one tick so the checkbox's checked state has
          // updated before we read it.
          setTimeout(save, 0);
        });
      }
    }
  }
  PREF_BOOLS.forEach((k) => bindPreference(document.getElementById(`pref-${k}`), k));
  PREF_SELECTS.forEach((k) => bindPreference(document.getElementById(`pref-${k}`), k));
  PREF_NUMBERS.forEach((k) => bindPreference(document.getElementById(`pref-${k}`), k, (v) => { const n = Number(v); return v !== "" && Number.isFinite(n) ? n : 100; }));
  PREF_COUNTS.forEach((k) => bindPreference(document.getElementById(`pref-${k}`), k, (v) => Number(v) || 0));
  /* The practice page draws its first paint before any module loads,
     from tt:first-test; a change made here reaches that record at once
     (util/first-test.js). */
  ["smoothLines", "highlightWord", "flipColors", "colorfulWords", "showAllLines", "typedEffect", "showVirtualKeyboard",
    /* The readouts above the text and the bar, which decide the room
       above the text on a narrow screen. */
    "showLiveAccuracy", "showLiveBurst", "timerStyle", "liveStyle", "showAverage", "hideUI", "hideToolbar", "keyboardFingerColors",
    /* The timer and live numbers' color and strength. */
    "liveColor", "liveFade",
    /* The cursor, which the first paint draws. */
    "cursorColor", "cursorColorCustom", "cursorBlink", "cursorThickness", "cursorHeight", "cursorLetter", "tapeMargin",
    /* British spelling, which the first paint's words follow. */
    "britishSpelling",
    /* The hand guide, whose room the first paint keeps. */
    "handGuide",
    /* The blur until the text has the keyboard (release 221). */
    "focusBlur"].forEach((k) => {
    const el = document.getElementById(`pref-${k}`);
    if (el) el.addEventListener("change", () => setTimeout(patchFirstTest, 0));
  });
  /* The shape is a setting rather than a preference, with its own id. */
  if (setCaret) setCaret.addEventListener("change", () => setTimeout(patchFirstTest, 0));
  const cursorSettings = mountCursorSettings({ signal });
  /* Settings > Reading (settings-reading.js). */
  const readingSettings = mountReadingSettings();
  /* Settings > Text and cursor: finding a font, your font file and the
     text layout (settings-text-layout.js). */
  const textLayoutSettings = mountTextLayoutSettings({ signal });
  /* Settings > After a run > Daily goal (settings-goal.js). */
  mountGoalSettings();
  /* Settings > Privacy > Count my visits: this device's own answer, kept
     in tt:count-visits, which the Umami loader reads before it loads
     anything (partials/analytics/umami.njk). umami.disabled is the
     tracker's own switch, so a tracker already loaded on this page stops
     at once too. */
  {
    const cv = document.getElementById("pref-countVisits");
    if (cv) {
      let on = true;
      try { on = localStorage.getItem("tt:count-visits") !== "0"; } catch {}
      cv.checked = on;
      cv.addEventListener("change", () => {
        try {
          localStorage.setItem("tt:count-visits", cv.checked ? "1" : "0");
          if (cv.checked) localStorage.removeItem("umami.disabled");
          else localStorage.setItem("umami.disabled", "1");
        } catch {}
      });
    }
    /* Count passages (release 74), with accounts only: this device's own
       answer too, on unless turned off (since 23 November 2026), in
       tt:count-passages (engine/popular-passages.js). */
    const cp = document.getElementById("pref-countPassages");
    if (cp) {
      try { cp.checked = localStorage.getItem("tt:count-passages") !== "0"; } catch { cp.checked = false; }
      cp.addEventListener("change", () => {
        try { localStorage.setItem("tt:count-passages", cp.checked ? "1" : "0"); } catch {}
      });
    }
  }
  /* Settings > After a run > Results card (settings-card.js). A move
     changes no control, so it asks for the changed markers itself. */
  let pageForCard = null;
  const cardSettings = mountCardSettings({ signal, changed: () => { if (pageForCard) pageForCard.refresh(); } });
  bindPreference(document.getElementById("pref-soundVolume"), "soundVolume", (v) => parseInt(v, 10) / 100);
  /* One show of the fireworks on a new best, behind its own rows. */
  const preview = document.getElementById("best-preview");
  if (preview) preview.addEventListener("click", () => {
    import("../fx/best-fireworks.js").then((m) => m.previewFireworks(((getActive() || {}).preferences) || {}, preview.closest(".settings-group"))).catch(() => {});
  });
  bindPreference(document.getElementById("pref-gameSoundVolume"), "gameSoundVolume", (v) => parseInt(v, 10) / 100);
  bindPreference(document.getElementById("pref-gameMusicVolume"), "gameMusicVolume", (v) => parseInt(v, 10) / 100);
  Object.keys(PREF_FLOORS).forEach((k) => bindPreference(document.getElementById(`pref-${k}`), k, (v) => {
    const n = SPEED_FLOORS.has(k) ? inputWpm(parseFloat(v), speedUnit()) : parseInt(v, 10);
    return Number.isFinite(n) && n > 0 ? Math.min(PREF_FLOORS[k], n) : 0;
  }));
  /* A new unit: every speed on the page follows at once. Deferred a tick
     so the choice is saved first (bindPreference's own listener). */
  {
    const unitSel = document.getElementById("pref-speedUnit");
    /* settingsPage is mounted further down, before anyone can choose. */
    if (unitSel) unitSel.addEventListener("change", () => setTimeout(() => { syncSpeedUnit(); settingsPage.refresh(); }, 0));
  }
  /* stopOnError: written as a string by both controls from now on (an
     old profile's boolean is only ever read, by testConfig). Each
     control re-syncs the other after it saves. */
  (function bindStopOnError() {
    const box = document.getElementById("pref-stopOnError");
    const sel = document.getElementById("pref-stopOnErrorMode");
    const save = (mode) => {
      if (testConfig(getActive()).stopOnError === mode) return;
      writeStopOnError(mode);
      syncPreferences();
      syncSettings();
    };
    if (setFreedom) {
      /* On leaves a mistake behind you: Off, unless the list says Word. */
      const fromFreedom = () => {
        const now = testConfig(getActive()).stopOnError;
        save(setFreedom.checked ? (now === "letter" ? "off" : now) : "letter");
      };
      setFreedom.addEventListener("change", fromFreedom);
      const wrap = setFreedom.closest("label");
      if (wrap) wrap.addEventListener("click", () => setTimeout(fromFreedom, 0));
    }
    if (box) {
      const fromBox = () => save(box.checked ? "letter" : "off");
      box.addEventListener("change", fromBox);
      const wrap = box.closest("label");
      if (wrap) wrap.addEventListener("click", () => setTimeout(fromBox, 0));
    }
    if (sel) sel.addEventListener("change", () => save(sel.value));
  })();
  /* Difficulty and minimums in practice (engine/test-rules.js, "Where
     the fail rules apply"): a box per kind of practice, each written
     through setFailRulesFor, the writer Test rules uses too. The row's
     hidden input holds the groups that are on as one list, which is the
     value settings-page.js marks as changed and resets ("" is none). */
  function syncFailRulesAlso(tc = testConfig(getActive())) {
    const row = document.getElementById("fail-rules-also");
    const list = document.getElementById("pref-failRulesAlso");
    if (!row || !list) return;
    const on = tc.failRulesAlso;
    for (const box of row.querySelectorAll('input[name="failRulesAlso"]')) box.checked = on[box.value] === true;
    list.value = Object.keys(on).filter((k) => on[k]).join(" ");
  }
  {
    const row = document.getElementById("fail-rules-also");
    const list = document.getElementById("pref-failRulesAlso");
    const write = (id, value) => {
      if (setFailRulesFor(id, value)) Analytics.prefToggled({ key: `failRulesAlso.${id}`, value });
    };
    if (row && list) {
      for (const box of row.querySelectorAll('input[name="failRulesAlso"]')) {
        box.addEventListener("change", () => { write(box.value, box.checked); syncFailRulesAlso(); });
      }
      /* Reset sets the list and fires change on it: every group named
         goes on and the rest off. Focus then goes to the first box, as
         it goes to the control on any other row. */
      list.addEventListener("change", () => {
        const fromReset = !!(document.activeElement && document.activeElement.closest && document.activeElement.closest("#fail-rules-also .settings-reset"));
        const want = new Set(list.value.split(/\s+/).filter(Boolean));
        for (const box of row.querySelectorAll('input[name="failRulesAlso"]')) write(box.value, want.has(box.value));
        syncFailRulesAlso();
        const first = row.querySelector('input[name="failRulesAlso"]');
        if (fromReset && first) setTimeout(() => first.focus({ preventScroll: true }), 0);
      });
    }
  }
  syncPreferences();

  /* Auto-advance is one preference holding a per-mode map, not a flat
     boolean per row, so the practice page can look up "is it on for
     the mode I am in" with a single key. Same event wiring as
     bindPreference (change + input + deferred label click). */
  const AUTO_ADVANCE_KEYS = [
    "time", "words", "quote", "adaptive", "letters", "custom", "book",
    "lesson", "drill", "challenge", "idiom", "poem", "parable",
  ];
  function syncAutoAdvance() {
    const prefs = getActive().preferences || {};
    const map = (prefs.autoAdvance && typeof prefs.autoAdvance === "object") ? prefs.autoAdvance : {};
    AUTO_ADVANCE_KEYS.forEach((k) => {
      const el = document.getElementById(`pref-autoAdvance-${k}`);
      if (el) el.checked = map[k] === true;
    });
  }
  AUTO_ADVANCE_KEYS.forEach((k) => {
    const el = document.getElementById(`pref-autoAdvance-${k}`);
    if (!el) return;
    const save = () => writeAutoAdvance(k, el.checked);
    el.addEventListener("change", save);
    el.addEventListener("input", save);
    const wrap = el.closest("label");
    if (wrap) wrap.addEventListener("click", () => setTimeout(save, 0));
  });
  syncAutoAdvance();
  await nextTask();
  if (gone()) return null;

  /* The theme grid (settings-themes.js). Choosing a card saves it as the
     profile's theme and puts it on at once, so the page is the preview. */
  const themeGrid = mountThemeGrid({ signal });
  /* A theme built in Settings covers the chosen card; the grid looks
     again after the builder's buttons have done their work. */
  {
    const builder = document.getElementById("theme-builder");
    if (builder && themeGrid) builder.addEventListener("click", () => setTimeout(themeGrid.refresh, 0));
  }
  /* Follow my system acts as soon as it is switched on: theme-auto.js,
     running on every page, hears this once the switch has saved. */
  {
    const follow = document.getElementById("pref-themeFollowSystem");
    if (follow) follow.addEventListener("change", () => setTimeout(() => window.dispatchEvent(new Event("gt:theme-follow")), 0));
  }

  // Typing-font preview: apply immediately so the user sees the change
  // in the typing surface, and in the page under the Settings dialog.
  const fontPicker = document.getElementById("pref-typingFont");
  if (fontPicker) {
    fontPicker.addEventListener("change", () => {
      applyPreference("typingFont");
    });
  }
  /* M7a: the rest of the look preferences, with live preview where it
     is cheap (every one of these is a CSS variable or attribute on
     <html>, applied by look.js, so the preview is the real thing). */
  (function bindLook() {
    const prefs = () => (getActive().preferences || {});
    const local = document.getElementById("pref-typingFontLocal");
    if (local) {
      local.value = prefs().typingFontLocal || "";
      const save = () => {
        const v = local.value.trim().slice(0, 60);
        updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.typingFontLocal = v; return p; });
        if (window.applyTypingFont) window.applyTypingFont(fontPicker ? fontPicker.value : "jetbrains-mono", v);
      };
      local.addEventListener("change", save);
      local.addEventListener("input", save);
    }
    /* Keyboard size: a fraction of the keyboard's full width, shown and
       chosen as a percent. */
    const kbSize = document.getElementById("pref-keyboardSize");
    const kbOut = document.getElementById("pref-keyboardSize-out");
    if (kbSize) {
      const show = () => { if (kbOut) kbOut.textContent = kbSize.value + "%"; };
      const cur = Number(prefs().keyboardSize);
      kbSize.value = String(Math.round((cur >= 0.5 && cur <= 1 ? cur : 1) * 100));
      show();
      const save = () => {
        const v = Math.max(50, Math.min(100, parseInt(kbSize.value, 10) || 100)) / 100;
        updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.keyboardSize = v; return p; });
        show();
        patchFirstTest();
      };
      kbSize.addEventListener("input", save);
      kbSize.addEventListener("change", save);
    }
    const ranges = [["fontSize", (v) => v.toFixed(1) + " rem", 1.8], ["maxLineWidth", (v) => v + " ch", 120]];
    ranges.forEach(([key, fmt, dflt]) => {
      const el = document.getElementById("pref-" + key);
      const out = document.getElementById("pref-" + key + "-out");
      if (!el) return;
      const cur = Number(prefs()[key]);
      el.value = cur ? String(cur) : String(dflt);
      const show = () => { if (out) out.textContent = prefs()[key] ? fmt(Number(el.value)) : "auto"; };
      show();
      const save = () => {
        const v = Number(el.value);
        writePreference(key, v, { quiet: true });
        if (window.applyTypingSizing) window.applyTypingSizing(getActive().preferences);
        show();
      };
      el.addEventListener("input", save);
      el.addEventListener("change", save);
      /* Back to the stylesheet's own value: once the slider has been
         touched there was no other way to get "auto" back. */
      const auto = document.querySelector(`[data-pref-auto="${key}"]`);
      if (auto) auto.addEventListener("click", () => {
        writePreference(key, null, { quiet: true });
        if (window.applyTypingSizing) window.applyTypingSizing(getActive().preferences);
        el.value = String(dflt);
        show();
      });
    });
    /* Pace caret: the custom speed row only matters for "custom", and
       the tag row only for "tag". */
    const pace = document.getElementById("pref-paceCaret");
    const paceRow = document.getElementById("pref-paceCaretWpm-row");
    const paceWpm = document.getElementById("pref-paceCaretWpm");
    const tagRow = document.getElementById("pref-paceCaretTag-row");
    const tagSel = document.getElementById("pref-paceCaretTag");
    if (pace && tagRow && tagSel) {
      const syncTag = () => {
        tagRow.hidden = pace.value !== "tag";
        /* A tag chosen for the first time is saved as it shows, so the
           pace cursor measures the tag the page names. */
        if (pace.value === "tag" && !prefs().paceCaretTag && tagSel.value) {
          updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.paceCaretTag = tagSel.value; return p; });
        }
      };
      syncTag();
      pace.addEventListener("change", syncTag);
    }
    if (pace && paceRow && paceWpm) {
      const sync = () => { paceRow.hidden = pace.value !== "custom"; };
      setSpeedInput(paceWpm, speedUnit(), 5, 300);
      paceWpm.value = inputValue(prefs().paceCaretWpm || 60, speedUnit());
      sync();
      pace.addEventListener("change", sync);
      /* Typed in the person's speed unit, kept in wpm. */
      const saveWpm = () => {
        const v = Math.max(5, Math.min(300, inputWpm(parseFloat(paceWpm.value), speedUnit()) || 60));
        writePreference("paceCaretWpm", v, { quiet: true });
      };
      paceWpm.addEventListener("change", saveWpm);
      paceWpm.addEventListener("input", saveWpm);
    }
    /* Caret glide preview on this page's own caret-less surface is
       meaningless, but the attribute must still follow the choice so
       /practice/ picks it up without a reload. */
    const speed = document.getElementById("pref-caretSmoothSpeed");
    if (speed) {
      speed.value = prefs().caretSmoothSpeed || CARET_SPEED;
    }
    /* Sound preview box: every key typed in it plays the theme as it
       is currently chosen; Backspace plays the error sound. Keystrokes
       are user gestures, so the AudioContext may start here. */
    /* The release sound's row shows only with Your keyboard (release K4). */
    const relRow = document.getElementById("pref-soundRelease-row");
    const keySound = document.getElementById("pref-soundTheme");
    if (relRow && keySound) {
      const showRelease = () => { relRow.hidden = keySound.value !== "keyboard"; };
      keySound.addEventListener("change", showRelease);
      showRelease();
    }
    const box = document.getElementById("sound-preview");
    if (box) {
      import("../engine/sounds.js").then((S) => {
        const apply = () => S.setSoundPrefs({
          theme: (document.getElementById("pref-soundTheme") || {}).value || "off",
          errorSound: (document.getElementById("pref-errorSound") || {}).value || "thud",
          volume: (parseInt((document.getElementById("pref-soundVolume") || {}).value, 10) || 0) / 100,
          haptics: !!(document.getElementById("pref-haptics") || {}).checked,
          errorAlone: !!(document.getElementById("pref-errorSoundAlone") || {}).checked,
          release: (document.getElementById("pref-soundRelease") || { checked: true }).checked,
        });
        apply();
        ["pref-soundTheme", "pref-errorSound", "pref-soundVolume", "pref-haptics", "pref-errorSoundAlone", "pref-soundRelease"].forEach((id) => {
          const el = document.getElementById(id);
          if (el) { el.addEventListener("change", apply); el.addEventListener("input", apply); }
        });
        const themeSel = document.getElementById("pref-soundTheme");
        if (themeSel) themeSel.addEventListener("change", () => S.playKey());
        /* Under the picker: who recorded the chosen set and under which
           license (CC BY asks for the credit where the sound is used),
           or, when its file could not be loaded, what plays instead. */
        const credit = document.getElementById("pref-soundTheme-credit");
        const creditText = document.getElementById("pref-soundTheme-credit-text");
        const creditInfo = document.getElementById("pref-soundTheme-info");
        const rightsText = document.getElementById("sound-rights-text");
        const paintCredit = async () => {
          if (!credit || !themeSel || !creditText) return;
          const id = themeSel.value;
          const row = S.SOUND_THEMES.find((t) => t.id === id);
          if (!row || row.kind !== "recorded") { credit.hidden = true; creditText.textContent = ""; if (creditInfo) creditInfo.hidden = true; return; }
          const state = await S.loadSoundSet(id);
          if (themeSel.value !== id) return;
          creditText.textContent = "";
          if (state === "failed") {
            /* One short line, and what to do is to choose the set again. */
            const fb = S.SOUND_THEMES.find((t) => t.id === row.fallback);
            creditText.textContent = `Did not load. Playing ${fb ? fb.name : "Click"}.`;
            if (creditInfo) creditInfo.hidden = true;
          } else {
            /* One line: who made it. Where it is from and its license wait
               behind the i beside it (release 296). */
            const c = row.credit;
            const link = (href, text) => { const a = document.createElement("a"); a.href = href; a.rel = "noopener"; a.textContent = text; return a; };
            creditText.textContent = `Sound by ${c.by}`;
            if (rightsText) {
              rightsText.textContent = "";
              rightsText.append(
                link(c.url, c.title), ` on ${c.site || "OpenGameArt"}, `,
                link(c.licenseUrl, c.license === "CC0" ? "CC0, public domain" : c.license),
                ". Cut into single keys for this site.");
            }
            if (creditInfo) creditInfo.hidden = false;
          }
          credit.hidden = false;
        };
        if (themeSel) themeSel.addEventListener("change", paintCredit);
        paintCredit();
        /* Play a sample: one key of the chosen sound, for every sound in
           the list, and nothing to press while the sound is Off. */
        const sample = document.getElementById("sound-sample");
        if (sample && themeSel) {
          const syncSample = () => { sample.disabled = themeSel.value === "off"; };
          themeSel.addEventListener("change", syncSample);
          syncSample();
          sample.addEventListener("click", () => { apply(); S.playKey(); });
        }
        box.addEventListener("keydown", (e) => {
          if (e.key === "Backspace") S.playMistake();
          else if (e.key === "Shift" && S.keyboardSoundOn()) S.playKey(e.key);
          else if (e.key.length === 1 || (e.key === "Enter" && S.keyboardSoundOn())) S.playKey(e.key);
        });
        /* With Your keyboard, keys come up with their quieter sound too. */
        box.addEventListener("keyup", (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey || (e.key.length !== 1 && !["Enter", "Shift"].includes(e.key))) return;
          S.playRelease(e.key);
        });
      }).catch(() => {});
    }
  })();
  /* Sound > Background sound (bg-sound-ui.js): saved quietly, as no
     analytics event names what a person listens to. */
  const bgSettings = mountSettingsBg({ save: (k, v) => writePreference(k, v, { quiet: true }), signal });
  /* Sound > Mute all sounds (util/sound-switch.js), the preference the
     Sound switch in the phone menu and in the You panel changes: the
     sounds stop or come back at once, and the switch follows a change
     made elsewhere (a sound chosen while muted ends the mute). */
  {
    const mute = document.getElementById("pref-soundMuted");
    if (mute) {
      mute.addEventListener("change", () => setTimeout(() => { applyPreference("soundMuted").then(() => bgSettings.sync()); }, 0), { signal });
      window.addEventListener("gt:profiles-saved", () => {
        const on = (((getActive() || {}).preferences) || {}).soundMuted === true;
        if (mute.checked !== on && document.activeElement !== mute) mute.checked = on;
      }, { signal });
    }
  }
  /* Background picture: a grid of small pictures (background-picker.js)
     that writes the choice to the hidden #pref-background select, which
     bindPreference saved by the time this runs, since it was bound first.
     The picture shows live behind this page, with its credit under the
     grid. The dimming and blur rows only matter with a picture, so they
     show only then. */
  let syncBackground = () => {};
  (function bindBackground() {
    const pick = document.getElementById("pref-background");
    if (!pick) return;
    const gridRoot = document.getElementById("bg-grid");
    /* The cards are drawn when the picker nears the screen, not while the
       page opens: over two hundred cards are work a phone need not do for a
       visitor who never scrolls this far. The box keeps its height either
       way, so drawing them moves nothing. A link to the setting
       (/settings/#pref-background) focuses the select, which draws them
       at once and hands the focus to the chosen card. */
    let picker = null;
    /* Your picture (own-picture.js): kept in this browser's own store for
       this profile, never in the profile itself. ownUrl is its blob:
       address for the grid's thumbnail while this page is open. */
    const fileInput = document.getElementById("own-picture-file");
    const chooseBtn = document.getElementById("own-picture-choose");
    const deleteBtn = document.getElementById("own-picture-delete");
    const status = document.getElementById("own-picture-status");
    let ownUrl = null;
    let ownKept = false;
    const ownModule = () => import("../own-picture.js");
    const askFile = () => { if (fileInput) fileInput.click(); };
    /* The covers (engine/cover-backgrounds.js): their list is fetched
       when the grid is drawn, or at once when a cover is the choice, for
       its credit. Their cards join the grid when it arrives. */
    let coverData = null, coverAsk = null;
    const gridStatus = gridRoot && gridRoot.querySelector(".bg-grid__status");
    const prefsNow = () => (getActive() || {}).preferences || {};
    const loadCovers = () => {
      if (!coverAsk) {
        coverAsk = import("../engine/cover-backgrounds.js").then((m) => m.loadCoverChoices()).then((data) => {
          coverData = data;
          if (picker) picker.addCovers(data);
          sync();
        }).catch(() => {
          coverAsk = null;
          if (gridStatus && picker) gridStatus.textContent = "This did not load. Check your connection and try again.";
        });
      }
      return coverAsk;
    };
    /* The library (/data/pictures.json), in a build with a data host. */
    let libraryAsk = null, library = null;
    const loadLibrary = () => {
      if (!libraryAsk) {
        libraryAsk = fetch("/data/pictures.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((cat) => {
          library = cat;
          if (picker && cat.pictures.length) picker.addLibrary(cat);
          sync();
        }).catch(() => {
          libraryAsk = null;
          if (gridStatus && picker) gridStatus.textContent = "This did not load. Check your connection and try again.";
        });
      }
      return libraryAsk;
    };
    const dailyBox = document.getElementById("pref-dailyPicture");
    const address = document.getElementById("own-address");
    const ownActions = gridRoot && gridRoot.querySelector(".own-picture__actions");
    const draw = () => {
      if (picker || !gridRoot) return picker;
      picker = mountPictureChooser(gridRoot, {
        select: pick,
        isDaily: () => dailyOn(prefsNow()),
        /* With none kept here yet, Your picture asks for a file. */
        onOwn: (choose) => { if (ownActions) ownActions.hidden = false; if (ownKept) choose(); else askFile(); },
        onAddress: () => { if (address) { address.hidden = false; const f = document.getElementById("pref-backgroundUrl"); if (f) f.focus(); } },
        /* The kind and the tone shown are the daily picture's too. */
        onFilter: ({ kind, tone }) => {
          if (!dailyOn(prefsNow())) return;
          writePreference("dailyKind", kind);
          writePreference("dailyTone", tone);
          applyPreference("dailyKind");
          setTimeout(sync, 0);
        },
      });
      const p = prefsNow();
      if (dailyOn(p) && (p.dailyKind || p.dailyTone)) picker.filterTo(p.dailyKind, p.dailyTone);
      /* Read already, for the credit of a picture of its own. */
      if (library && library.pictures.length) picker.addLibrary(library); else loadLibrary();
      if (coverData) picker.addCovers(coverData); else loadCovers();
      sync();
      return picker;
    };
    if (dailyBox) dailyBox.addEventListener("change", () => {
      writePreference("dailyPicture", dailyBox.checked);
      applyPreference("dailyPicture");
      sync();
      if (picker) picker.refresh();
    });
    function showOwnState(rec) {
      if (ownUrl) { URL.revokeObjectURL(ownUrl); ownUrl = null; }
      ownKept = !!rec;
      if (rec) ownUrl = URL.createObjectURL(rec.blob);
      if (deleteBtn) deleteBtn.hidden = !rec;
      if (chooseBtn) chooseBtn.textContent = rec ? "Choose another picture" : "Choose a picture";
      if (status) {
        if (rec) status.textContent = `Your picture is kept in this browser, ${rec.w} by ${rec.h} pixels.`;
        else if (pick.value === "own") status.textContent = "Your picture is not in this browser.";
        else status.textContent = "";
      }
    }
    const readOwn = () => ownModule().then((m) => m.loadOwnPicture(getActiveId())).then(showOwnState).catch(() => showOwnState(null));
    readOwn();
    if (chooseBtn) chooseBtn.addEventListener("click", askFile);
    if (fileInput) fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = "";
      if (!file) return;
      if (status) status.textContent = "Reading the picture.";
      const m = await ownModule();
      const res = await m.saveOwnPicture(getActiveId(), file);
      if (!res.ok) {
        if (status) status.textContent = res.message;
        return;
      }
      showOwnState(res.record);
      /* Chosen as the background, as a card press would. */
      if (pick.value !== "own") {
        pick.value = "own";
        pick.dispatchEvent(new Event("input", { bubbles: true }));
        pick.dispatchEvent(new Event("change", { bubbles: true }));
      } else {
        applyPreference("background");
      }
      if (picker) picker.refresh();
      Analytics.prefToggled({ key: "ownPicture", value: "chosen" });
    });
    if (deleteBtn) deleteBtn.addEventListener("click", async () => {
      const ok = await confirmModal({
        title: "Delete your picture?",
        message: "It is deleted from this browser. The file on your device stays where it is.",
        confirmLabel: "Delete it",
        danger: true,
        typed: "delete",
      });
      if (!ok) return;
      const m = await ownModule();
      await m.removeOwnPicture(getActiveId());
      /* With it gone, no picture: None, as the grid shows. */
      if (pick.value === "own") {
        pick.value = "";
        pick.dispatchEvent(new Event("input", { bubbles: true }));
        pick.dispatchEvent(new Event("change", { bubbles: true }));
      }
      showOwnState(null);
      if (status) status.textContent = "Your picture is deleted from this browser.";
      if (picker) picker.refresh();
      if (chooseBtn) chooseBtn.focus();
    });
    if (gridRoot) {
      if ("IntersectionObserver" in window) {
        /* In the Settings dialog its box scrolls, not the window. */
        const near = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) { near.disconnect(); draw(); }
        }, { root: scrollerOf(gridRoot).el, rootMargin: "600px 0px" });
        near.observe(gridRoot);
        if (signal) signal.addEventListener("abort", () => near.disconnect());
      } else draw();
      pick.addEventListener("focus", () => { if (!picker && draw()) pick.dispatchEvent(new Event("focus")); });
      /* The browser may have focused it already, on the way to the link's
         target, before any of this was listening. */
      if (document.activeElement === pick && draw()) pick.dispatchEvent(new Event("focus"));
    }
    const ids = ["pref-background", "pref-backgroundDim", "pref-backgroundBlur", "pref-backgroundBrightness", "pref-backgroundSaturation", "pref-backgroundOpacity", "pref-backgroundFit"];
    const sync = () => {
      const p = prefsNow(), daily = dailyOn(p);
      const on = !!pick.value || daily;
      if (dailyBox) dailyBox.checked = daily;
      const rand = document.getElementById("pref-randomBackground");
      if (rand && daily) rand.value = "off";
      if (address && pick.value === "url") address.hidden = false;
      if (ownActions && (pick.value === "own" || ownKept)) ownActions.hidden = false;
      const said = document.getElementById("pref-background-value");
      if (said && dailyBox) said.textContent = daily ? "Daily" : (pick.options[pick.selectedIndex] || { textContent: "" }).textContent.split(/[:,]/)[0].trim();
      ["pref-backgroundDim-row", "pref-backgroundBlur-row", "pref-backgroundBrightness-row", "pref-backgroundSaturation-row", "pref-backgroundOpacity-row", "pref-backgroundFit-row"].forEach((id) => { const row = document.getElementById(id); if (row) row.hidden = !on; });
      const looks = document.getElementById("background-look");
      if (looks) looks.hidden = !on;
      if (status && !ownKept) status.textContent = pick.value === "own" ? "Your picture is not in this browser." : "";
      if (picker && isLibraryBackground(pick.value) && !library) loadLibrary();
      pictureCredit();
      coverCredit();
    };
    /* A museum or Space picture's credit, one line, drawn for the
       chosen picture alone from the same lists the build reads
       (_data/backgrounds.js, _data/spaceBackgrounds.js), as it was
       written for every picture in the page before (owner, 16 November
       2026: Settings loaded slowly; the ~400 hidden credits were more
       than a quarter of the page). */
    /* The same rule as the picture viewer (release 296, the owner's
       "plainer pages"): one line, the work in italics, the artist and the
       year, and an i button beside it for where the picture is from and
       why it is free. The sheet is part of the credit's box, so it goes
       when the picture changes. */
    function creditBox(kind, id, work, rest, rights) {
      const box = document.createElement("div");
      box.className = "settings-note background-credit";
      box.dataset[kind] = id;
      const line = document.createElement("p");
      line.className = "background-credit__line";
      const it = document.createElement("i");
      it.textContent = work;
      line.append(it);
      if (rest) line.append(`, ${rest}`);
      const btn = document.createElement("a");
      btn.className = "info-btn info-btn--hang";
      btn.href = "/guide/background-pictures/";
      btn.setAttribute("data-opens", "bg-rights");
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-label", "About this picture");
      btn.innerHTML = icon("info");
      line.append(" ", btn);
      const sheet = document.createElement("dialog");
      sheet.className = "dialog info-sheet";
      sheet.id = "bg-rights";
      sheet.setAttribute("aria-labelledby", "bg-rights-title");
      sheet.innerHTML = `<div class="sheet__grip info-sheet__grip" aria-hidden="true"></div>
        <div class="dialog__head info-sheet__head">
          <h2 class="dialog__title info-sheet__title" id="bg-rights-title">About this picture</h2>
          <button type="button" class="dialog__close info-sheet__close" data-closes>${icon("x")}<span class="visually-hidden">Close</span></button>
        </div>
        <div class="dialog__body info-sheet__body"><div class="info-sheet__text"><p class="bg-rights__text"></p></div><p class="info-sheet__more"><a class="info-sheet__link" href="/guide/background-pictures/">More in the guide</a></p></div>`;
      sheet.querySelector(".bg-rights__text").append(...rights);
      box.append(line, sheet);
      const own = document.getElementById("own-picture");
      if (own) own.after(box);
    }
    /* What is behind the page now: the choice, or the day's picture, named
       by the file daily.js put there. */
    let todays = null;
    function pictureCredit() {
      const daily = dailyOn(prefsNow());
      if (daily) {
        /* Named once the chooser, where the credit is, has been drawn. */
        if (!picker) return;
        /* A line in its place at once, so the pictures under it stay put. */
        if (!document.querySelector("[data-background-credit]")) creditBox("backgroundCredit", "today", "The picture of the day", "", ["Its source is on the way."]);
        import("../daily.js").then((m) => m.dailyPicture(prefsNow(), { now: true })).then((t) => {
          const key = t ? t.key : "";
          if (todays === key && document.querySelector("[data-background-credit]")) return;
          todays = key;
          if (key && t.dir.endsWith("/pictures/") && !library) { loadLibrary().then(() => { if (dailyOn(prefsNow())) creditOf(`pic:${key}`); }); return; }
          if (dailyOn(prefsNow())) creditOf(!key ? "" : t.dir.endsWith("/pictures/") ? `pic:${key}` : key.replace(/-\d+$/, ""));
        }).catch(() => {});
        return;
      }
      todays = null;
      creditOf(pick.value);
    }
    function creditOf(id) {
      const old = document.querySelector("[data-background-credit]");
      if (old && old.dataset.backgroundCredit === id) return;
      if (old) old.remove();
      const link = (href, text, rel = "noopener") => { const a = document.createElement("a"); a.href = href; a.rel = rel; a.textContent = text; return a; };
      const m = BACKGROUNDS.find((b) => b.id === id);
      const sp = m ? null : SPACE_BACKGROUNDS.find((b) => b.id === id);
      const key = libraryKey(id), lib = key && library && library.pictures.find((x) => `${x.id}-${x.v}` === key);
      if (m) {
        const src = sourceOf(m);
        creditBox("backgroundCredit", id, m.title, [m.artist, m.year].filter(Boolean).join(", "), [link(museumPage(m), src.name), `, ${src.license}.`]);
      } else if (sp) {
        const src = spaceSource(sp);
        const line = /[.]$/.test(sp.credit) ? sp.credit : sp.credit + ".";
        creditBox("backgroundCredit", id, sp.title, "", [`Credit: ${line} `, link(spacePage(sp), src.name), ", ", src.licenseUrl ? link(src.licenseUrl, src.license, "noopener license") : src.license, "."]);
      } else if (lib) {
        const h = library.holders[lib.h];
        creditBox("backgroundCredit", id, lib.t, [lib.w, lib.by, lib.d].filter(Boolean).join(", "), [link(lib.p, h.name), `, ${h.rights}.`]);
        /* Its story, where Coming to Light tells one (games/light-day.js). */
        const story = storyOfPicture(key), line = story && document.querySelector("[data-background-credit] .background-credit__line");
        if (line) { const go = document.createElement("a"); go.className = "background-credit__story"; go.href = addressOf(story); go.textContent = "Type its story"; line.append(" ", go); }
      }
    }
    /* A cover's credit, in the same place and form as a museum
       picture's: one line, drawn from the list of covers. */
    function coverCredit() {
      const old = document.querySelector("[data-cover-credit]");
      if (!isCoverBackground(pick.value)) { if (old) old.remove(); return; }
      if (!coverData) { loadCovers(); return; }
      const c = coverData.choices.find((x) => x.id === pick.value);
      if (old && old.dataset.coverCredit === pick.value) return;
      if (old) old.remove();
      if (!c) return;
      const [work, rest] = coverLine(c);
      const [before, label, href, after] = coverRights(c);
      const a = document.createElement("a");
      a.href = href;
      a.rel = "noopener";
      a.textContent = label;
      creditBox("coverCredit", pick.value, work, rest, [before, a, after]);
    }
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", () => {
        sync();
        applyPreference(id.slice(5));
      });
    });
    { const r = document.getElementById("pref-randomBackground"); if (r) r.addEventListener("change", () => setTimeout(() => { sync(); applyPreference("background"); if (picker) picker.refresh(); }, 0)); }
    sync();
    /* A picture from an address (the owner's decision of 9 November
       2026): saved, and chosen, only when the person presses Use this
       picture; an address that is not https is refused, and the line
       says why. */
    {
      const urlIn = document.getElementById("pref-backgroundUrl");
      const useBtn = document.getElementById("pref-backgroundUrl-use");
      const urlSay = document.getElementById("pref-backgroundUrl-status");
      if (urlIn) urlIn.value = (getActive().preferences || {}).backgroundUrl || "";
      /* Emptied (by hand, or Reset): the address is forgotten, and the
         picture from it goes. */
      if (urlIn) urlIn.addEventListener("change", () => {
        if (urlIn.value.trim()) return;
        const p = getActive().preferences || {};
        if (!p.backgroundUrl && p.background !== "url") return;
        writePreference("backgroundUrl", "");
        if (p.background === "url") {
          writePreference("background", "");
          pick.value = "";
          sync();
          if (picker) picker.refresh();
        }
        applyPreference("background");
        if (urlSay) urlSay.textContent = "";
      });
      if (useBtn && urlIn) useBtn.addEventListener("click", () => {
        let u = null;
        try { u = new URL(urlIn.value.trim()); } catch {}
        if (!u || u.protocol !== "https:") {
          if (urlSay) urlSay.textContent = "Paste an address that starts with https://.";
          return;
        }
        writePreference("backgroundUrl", u.href);
        writePreference("background", "url");
        ensureBackgroundOption(pick, "url");
        pick.value = "url";
        sync();
        if (picker) picker.refresh();
        applyPreference("background");
        if (urlSay) urlSay.textContent = "If no picture shows, try another address.";
      });
    }
    syncBackground = () => {
      const now = (getActive().preferences || {}).background || "";
      ensureBackgroundOption(pick, now);
      pick.value = now;
      sync();
      if (picker) picker.refresh();
    };
  })();
  // Quota hint + visual bar (5 MB cap is the typical localStorage origin floor).
  const hint = $("#quota-hint");
  const fill = $("#quota-fill");
  const used = quotaUsed();
  const cap = 5 * 1024 * 1024;
  const pct = Math.min(100, (used / cap) * 100);
  const usedKb = (used / 1024).toFixed(1);
  if (hint) hint.textContent = `${usedKb} KB used · ${pct.toFixed(2)}% of ~5 MB cap`;
  if (fill) fill.style.transform = `scaleX(${Math.max(1.5, pct) / 100})`;

  // Danger zone
  $("#reset-settings")?.addEventListener("click", async () => {
    const ok = await confirmModal({
      title: "Reset every setting?",
      message: "Every setting on this page goes back to its default, the theme included. The keyboard layout, Emulate this layout and This device has a physical keyboard stay as they are, and so do your runs, personal bests, presets, result tags and saved themes.",
      confirmLabel: "Reset settings",
      danger: true,
    });
    if (!ok) return;
    const before = (getActive().preferences || {}).themePreset || "";
    if (!resetSettings()) { toast("Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.", "bad"); return; }
    settleTheme(before);
    Analytics.prefToggled({ key: "resetSettings", value: true });
    reloadWith("Every setting is back to its default.");
  });
  $("#reset-model")?.addEventListener("click", async () => {
    const ok = await confirmModal({
      title: "Forget which keys give you trouble?",
      message: "Practice will stop favoring your weak keys until you have typed for a while. Your runs, achievements and personal bests stay.",
      confirmLabel: "Forget them",
      danger: true,
      typed: "forget",
    });
    if (!ok) return;
    // In profiles.js because a reset has to be remembered, not just done:
    // see resetAdaptiveModel().
    resetAdaptiveModel();
    toast("Done.");
  });
  /* Deleting everything also empties the saved texts and the replays,
     whose code is fetched while the page is idle rather than while it
     opens, and is in hand before anything is deleted. */
  let wipeStores = null;
  const loadWipeStores = () => wipeStores || (wipeStores = Promise.all([import("../engine/custom-text.js"), import("../engine/replay-store.js"), import("../own-picture.js"), import("../own-font.js")])
    .catch((e) => { wipeStores = null; throw e; }));
  if ("requestIdleCallback" in window) requestIdleCallback(() => loadWipeStores().catch(() => {}), { timeout: 5000 });
  else setTimeout(() => loadWipeStores().catch(() => {}), 3000);
  $("#reset-all")?.addEventListener("click", async () => {
    if (childsPlace()) { toast(NOT_HERE, "bad"); return; }
    const inAccount = getProfiles().some((p) => p && p.sync && p.sync.mode === "account");
    /* Signed in? Only builds with accounts carry the API tag, and only a
       signed-in browser holds a session cache. Read straight from
       storage so a build without accounts loads no account code here. */
    let signedIn = false;
    try { signedIn = !!document.querySelector('meta[name="gt-api"]') && !!JSON.parse(localStorage.getItem("tt:session.v1") || "null"); } catch {}
    /* Short links this browser made (share/short-link.js): the runs are on
       the site, and the keys that delete them are among the keys about to
       go. Said only when there are any. */
    let shortLinks = false;
    try { shortLinks = !!localStorage.getItem("tt:short-links"); } catch {}
    /* A progress link (release 73, pages/progress-link-page.js): the
       same, for the key that withdraws it. */
    let progressLink = false;
    try { progressLink = !!localStorage.getItem("tt:progress-links"); } catch {}
    /* A place in a class (release 75, social/class-place.js): the same,
       for the key that sends the summary and leaves. */
    let inClass = false;
    try { inClass = !!localStorage.getItem("tt:classes"); } catch {}
    /* A child's place in a family (release 70, social/family-place.js),
       the same. */
    let inFamily = false;
    try { inFamily = !!localStorage.getItem("tt:families"); } catch {}
    const ok = await confirmModal({
      title: "Delete everything in this browser?",
      message: "Every profile, run, achievement, replay and saved text will be deleted, with the picture books typed here, your theme, your background picture, the Wikipedia articles kept here and lesson bests. This cannot be undone."
        + (signedIn ? " It also signs you out of your account on this device." : "")
        + (inAccount ? " Your account is not touched: the profiles in it stay there and come back when you sign in again." : "")
        + (shortLinks ? " The short links you made stay on this site until they expire, and this browser can no longer delete them." : "")
        + (progressLink ? " A progress link you made stays until it ends, and this browser can no longer withdraw it." : "")
        + (inClass ? " Your place in a class stays until your teacher takes it out, and this browser can no longer leave it." : "")
        + (inFamily ? " A place in a family joined without an account stays until the person who made it takes it out." : ""),
      confirmLabel: "Delete everything",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    /* Asked again: another tab may have put the adult's place away since. */
    if (childsPlace()) { toast(NOT_HERE, "bad"); return; }
    const [{ deleteAllSaved }, { clear: clearReplays }, { clearOwnPictures }, { clearOwnFonts }] = await loadWipeStores();
    /* Sign out first, for real. Clearing the session cache alone left the
       session cookie valid on the server, so on a shared computer the
       next person to land on a sign-in return could find themselves
       signed in as the previous one, with their profiles pulled back in.
       The revoke is asked of the server before anything is erased; if
       it cannot be reached, the person is told, because "wiped" should
       not quietly mean "still signed in somewhere". */
    if (signedIn) {
      let revoked = false;
      try {
        const api = await import("../net/api.js");
        await api.logout();
        revoked = true;
      } catch (e) {
        revoked = !!(e && e.status === 401);   // already ended
      }
      try {
        const account = await import("../account.js");
        const engine = await account.loadSync();
        if (engine) engine.stopSync();
        account.forgetLocally();
      } catch {}
      if (!revoked) {
        const go = await confirmModal({
          title: "Could not sign out on the server",
          message: "The server could not be reached, so you are still signed in there until it expires. Delete everything in this browser anyway? You can sign out later with Sign out everywhere.",
          confirmLabel: "Delete anyway",
          danger: true,
        });
        if (!go) return;
      }
    }
    // Every tt:* key, not a named handful. The old list left the theme,
    // about 500 lesson bests, collections, drafts and flags behind, so a
    // "wiped" browser still showed mastered lessons. A wiped browser is
    // a fresh browser, so the sample text comes back too: its dismissed
    // marker is one of the keys this removes.
    clearAllAppData();
    // Imported book bodies live in IndexedDB, not localStorage. Clearing
    // only the tt:* keys would leave every uploaded text on disk after a
    // wipe that promised to erase them.
    await deleteAllSaved();
    // Keystroke replays are the most personal thing the site stores, and
    // they live in their own IndexedDB database that the old wipe never
    // touched.
    await clearReplays();
    // Your own background pictures, kept in their own IndexedDB
    // database, one per profile (own-picture.js).
    await clearOwnPictures();
    // And your own font files, the same way (own-font.js).
    await clearOwnFonts();
    // The Wikipedia articles kept for reading offline (wikipedia/store.js).
    await new Promise((done) => {
      try { const r = indexedDB.deleteDatabase(dbName("gt-wikipedia")); r.onsuccess = r.onerror = r.onblocked = () => done(); } catch { done(); }
    });
    // Any child's place on this computer (child-room.js).
    // An adult's things put aside and never put back (room-recover.js) go
    // first, since taking the children's places out would keep them, and
    // the empty database that leaves goes last.
    const forgetAside = async () => { try { await (await import("../room-move.js")).forgetAside(); } catch {} };
    await forgetAside();
    if (readRoom()) { try { await (await import("../child-room.js")).wipeChildren(); } catch {} await forgetAside(); }
    // Highlights and notes, in their own IndexedDB database.
    try { await (await import("../highlights/store.js")).clearAll(); } catch {}
    // The picture books kept on this computer (story/book.js).
    try { localStorage.removeItem("gt:books"); } catch {}
    // The two names of a race at one keyboard (games/two/rules.js).
    try { localStorage.removeItem("gt:two"); } catch {}
    // The stops of First keys that are done (firstkeys/kept.js).
    try { localStorage.removeItem("gt:first-keys"); } catch {}
    // And the counts of a child's letters (key-weeks.js).
    try { localStorage.removeItem("gt:key-weeks"); } catch {}
    location.reload();
  });

  syncProfileSelect();
  /* The on-screen keyboard's shape, labels and keys, and its first-paint
     box (settings-keyboard.js). */
  const keyboardSettings = mountKeyboardSettings();
  /* Spoken words: the voice, its rate and volume (settings-speech.js). */
  const speechSettings = mountSpeechSettings({ signal });
  /* Letter practice: its targets and progress (settings-letters.js). */
  const lettersSettings = mountLettersSettings() || { sync() {} };
  await nextTask();
  if (gone()) return null;

  /* Search, the list of categories, changed markers and Reset, links to a
     setting, Start here and the preview (settings-page.js). Mounted now,
     when every control shows the profile's values. */
  const settingsPage = mountSettingsPage({ signal });
  pageForCard = settingsPage;

  /* Presets and result tags (M9). Applying a preset changes a couple of
     dozen settings at once, so the cards get a way to repaint every
     control from the profile: the same sync functions the page runs at
     load, plus the few controls that only read the profile once (the
     two sliders, the pace speed, the typing font), each re-read here and
     applied live the way their own handlers apply them. */
  function refreshAll() {
    syncSettings();
    syncPreferences();
    cursorSettings.sync();
    keyboardSettings.sync();
    speechSettings.sync();
    lettersSettings.sync();
    bgSettings.sync();
    syncAutoAdvance();
    syncModControls();
    cardSettings.sync();
    readingSettings.sync();
    textLayoutSettings.sync();
    const prefs = getActive().preferences || {};
    for (const [key, dflt, fmt] of [["fontSize", 1.8, (v) => v.toFixed(1) + " rem"], ["maxLineWidth", 120, (v) => v + " ch"]]) {
      const el = document.getElementById("pref-" + key);
      const out = document.getElementById("pref-" + key + "-out");
      if (el) el.value = String(Number(prefs[key]) || dflt);
      if (out) out.textContent = prefs[key] ? fmt(Number(prefs[key])) : "auto";
    }
    const paceWpm = document.getElementById("pref-paceCaretWpm");
    if (paceWpm) paceWpm.value = inputValue(prefs.paceCaretWpm || 60, speedUnit());
    const kbSize = document.getElementById("pref-keyboardSize");
    const kbOut = document.getElementById("pref-keyboardSize-out");
    const kb = Number(prefs.keyboardSize);
    if (kbSize) kbSize.value = String(Math.round((kb >= 0.5 && kb <= 1 ? kb : 1) * 100));
    if (kbOut && kbSize) kbOut.textContent = kbSize.value + "%";
    const pace = document.getElementById("pref-paceCaret");
    const paceRow = document.getElementById("pref-paceCaretWpm-row");
    if (pace && paceRow) paceRow.hidden = pace.value !== "custom";
    const tagRow = document.getElementById("pref-paceCaretTag-row");
    if (pace && tagRow) tagRow.hidden = pace.value !== "tag";
    const relRow = document.getElementById("pref-soundRelease-row");
    const keySound = document.getElementById("pref-soundTheme");
    if (relRow && keySound) relRow.hidden = keySound.value !== "keyboard";
    if (window.applyTypingSizing) window.applyTypingSizing(prefs);
    if (window.applyTypingFont) window.applyTypingFont(prefs.typingFont || "jetbrains-mono", prefs.typingFontLocal || "");
    if (window.applyTextLayout) window.applyTextLayout(prefs);
    patchFirstTest();
    syncBackground();
    settingsPage.refresh();
  }
  /* A setting changed by the command line in Search (command-line.js),
     on this page: every control shows the profile again, the theme grid
     marks the theme in use, and the changed markers follow. */
  window.addEventListener("gt:settings-changed", () => {
    refreshAll();
    if (themeGrid && themeGrid.refresh) themeGrid.refresh();
  });
  /* Presets and tags fill in after the page has opened; a #link to a
     setting below them is settled again once they have (settings-page.js
     keeps it in place unless the person has moved). */
  import("./settings-personal.js").then((m) => { if (gone()) return; m.mountPersonal({ refresh: refreshAll }); settingsPage.settle(); }).catch((e) => console.warn("[settings] presets and tags", e));
  /* Presets (release 518): applying one reloads the page with a note,
     as Import settings does, with its theme settled first. */
  import("./settings-presets.js").then((m) => {
    if (gone()) return;
    let themeBefore = "";
    m.mountSettingPresets({
      beforeApply: () => { themeBefore = (getActive().preferences || {}).themePreset || ""; },
      afterApply: (note) => { settleTheme(themeBefore); reloadWith(note); },
    });
  }).catch((e) => console.warn("[settings] presets", e));

  /* The Account card is only in builds with accounts switched on, and its
     code is only fetched when the card is on the page. */
  if (document.getElementById("account-card")) import("./account-panel.js").then((m) => { if (!gone()) m.mountAccountPanel({ signal }); }).catch(() => {});
  /* What shows you to other people (release 203), the same way. */
  if (document.getElementById("privacy-people")) import("./privacy-switches.js").then((m) => { if (!gone()) m.mountPrivacySwitches({ signal }); }).catch(() => {});
  /* Notifications on this device (release 78), the same way. */
  if (document.getElementById("push-device")) import("./push-settings.js").then((m) => { if (!gone()) m.mountPushSettings({ signal }); }).catch(() => {});

  return { page: settingsPage, refresh: refreshAll };
}
