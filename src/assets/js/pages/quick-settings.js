/* Quick settings, in the test's More menu (plans/parity.md, section 11,
   item 5; the owner's decision of 1 November 2026).

   Eight items, each a submenu that opens a short list in its own place,
   so the menu stays short: Theme, Background picture, Sound (the key
   sound and the background sound, one list each), Typing font and size, Live readouts, On-screen keyboard, How the text looks
   and Pace cursor. The markup of the eight is in
   partials/practice/typing-shell.njk; each list is drawn here, from the
   profile, when it opens, and drawn again after each choice, so it
   always shows what is saved.

   Every choice saves the very field the Settings page saves, with the
   same kind of value, through the same code (util/pref-write.js, and
   util/theme-choose.js for a theme), and is put on the page the way
   Settings puts it on. Opening Settings afterwards shows the choice;
   a choice made in Settings shows here the next time a list opens.

   The menu pattern (WAI-ARIA menu button with submenus): on an item,
   Right, Enter or Space opens its list and moves into it; in a list, Up
   and Down move (Left and Right too, along a row of short choices),
   Home and End go to the ends, Enter or Space chooses, and Left or
   Escape goes back to the item. Escape there closes the menu, and Tab
   closes it from anywhere (practice-boot.js, the More section).

   While a run is going the group is not shown: a new font, keyboard or
   set of readouts would move the text under the person typing, and the
   menu has never been able to disturb a run. */

import { getActive, getActiveId, liveSpeedOn } from "../profiles.js";
import { writePreference, writeLiveSpeed, applyPreference } from "../util/pref-write.js";
import { SPEED_UNITS, speedUnit, speedUnitOf, speedText, speedNumber, inputWpm, unitValueText } from "../util/speed-unit.js";

/* The pace cursor's step in each speed unit: 5 wpm, and a round number
   near it in the others, so a set speed stays a round number in the
   unit it is shown in. */
const PACE_STEP = { wpm: 5, cpm: 25, wps: 0.1, cps: 0.5, wph: 300 };
import { chooseTheme } from "../util/theme-choose.js";
import { isCustomThemeChoice } from "../util/custom-theme.js";
import { favoriteThemes } from "../theme-auto.js";
import { BACKGROUNDS, DIM_LEVELS, DEFAULT_DIM, RANDOM_BACKGROUND_SETS, OWN_BACKGROUND, OWN_BACKGROUND_NAME, backgroundById, randomBackgroundSet, randomBackgroundName, isCoverBackground } from "../engine/backgrounds.js";
import { SOUND_THEMES, playKey } from "../engine/sounds.js";
import { BG_SOUNDS, bgById, bgName, bgPrefsOf } from "../engine/bg-catalog.js";
import { playBg, pauseBg, bgStatus, applyBgPrefs } from "../bg-sound-ui.js";
import { TYPING_FONTS, fontById } from "../engine/typing-fonts.js";
import { icon } from "../util/icons.js";
import { toast, htmlEscape } from "../util/dom.js";
import { highlightOf } from "../util/text-look.js";
import { keyboardLook } from "../viz/keyboard-geometry.js";
import { liveLook } from "../util/number-look.js";

const prefs = () => ((getActive() || {}).preferences) || {};

/* The words of the settings (util/settings-copy.js): each list names a
   setting as that file does, in the shorter words it keeps for this
   menu where the two differ. Asked for when the More menu opens, not
   when the page does: the file holds every setting's words and
   explanations, and a test does not need them to start. */
let copy = null;
let copyAsked = null;
function askCopy() {
  if (!copyAsked) copyAsked = import("../util/settings-copy.js").then((m) => { copy = m; return m; }).catch(() => { copyAsked = null; return null; });
  return copyAsked;
}
const named = (id) => copy.labelOf(id, "quick");
const title = (id) => copy.titleOf(id, true);
const choice = (id, value) => copy.choiceOf(id, value, true);
/* [value, words] for each of these choices of a list, in this order. */
const choices = (id, values) => values.map((v) => [v, choice(id, v)]);
/* Whether this browser keeps a picture of your own for this profile
   (own-picture.js), asked each time the menu opens. Your picture is
   offered only then, or while it is the choice. */
let ownKept = false;

/* ---- the short lists ---- */

/* How many favorites the Theme list shows; the rest are a press away
   in Settings. */
const MAX_FAVORITES = 8;
/* Pictures besides the one in use: the first of each of the first few
   kinds, so the short list is varied. The list (engine/backgrounds.js)
   has over two hundred, and Settings shows them all. */
const PICTURES_SHOWN = 4;
function picturesToShow(now) {
  const seen = new Set(), out = [];
  for (const b of BACKGROUNDS) {
    if (out.length >= PICTURES_SHOWN) break;
    if (b.id === now) continue;
    const kind = b.group || b.id;
    if (seen.has(kind)) continue;
    seen.add(kind);
    out.push(b);
  }
  return out;
}
/* A short list of sounds: Off, three made in the browser and two
   recorded sets, one of them from the sets added on 2 November 2026.
   The sound in use joins it when it is another; Settings has them all. */
const SOUNDS_SHOWN = ["off", "click", "typewriter", "thock", "rec-mechanical", "rec-switches"];
/* The background sounds the short list offers (the owner's answer of
   7 November 2026): Off, Brown noise, the recorded rain and all the
   music, shuffled; the one in use joins it. Settings has them all. */
const BG_SHOWN = ["off", "brown", "rec-rain", "music"];
const BG_VOLUMES = [0.1, 0.3, 0.5, 0.75];
const FONTS_SHOWN = ["jetbrains-mono", "fira-code", "roboto-mono", "source-code-pro", "atkinson-hyperlegible-mono"];
const VOLUMES = [0.25, 0.5, 0.75, 1];
/* The typing font size in rem, as the Settings slider writes it; null is
   Automatic, a size that follows the window. */
const SIZES = [[null, "Automatic"], [1.4, "Small"], [1.8, "Medium"], [2.4, "Large"], [3.2, "Largest"]];

/* Theme names, from /data/themes.json (generated from src/_data/themes.js).
   Asked for the first time the menu opens; until it arrives, or offline,
   a name is made from the id. */
let themeNames = null;
let themeNamesAsked = null;
function askThemeNames() {
  if (themeNamesAsked) return themeNamesAsked;
  themeNamesAsked = fetch("/data/themes.json")
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      themeNames = new Map((Array.isArray(rows) ? rows : []).filter((t) => t && t.id && t.name).map((t) => [t.id, t.name]));
      return themeNames;
    })
    .catch(() => { themeNamesAsked = null; return null; });
  return themeNamesAsked;
}
const themeName = (id) => (themeNames && themeNames.get(id)) || (id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " "));

const soundName = (row) => {
  const twin = SOUND_THEMES.some((t) => t !== row && t.name === row.name);
  return twin && row.kind === "recorded" ? `${row.name}, recorded` : row.name;
};
const fontName = (row) => row.family || "System mono";

/* Each list: an array of groups. A group has an optional label, `row`
   for short choices laid side by side, and items. An item is a radio
   (one of a set), a check (on or off), an action or a link. */
const LISTS = {
  theme() {
    const p = prefs();
    const now = isCustomThemeChoice(p) ? null : document.documentElement.getAttribute("data-theme");
    const favs = favoriteThemes(p).filter((id) => id !== "light" && id !== "dark").slice(0, MAX_FAVORITES);
    const pick = (id) => ({ kind: "radio", id: "theme:" + id, label: themeName(id), checked: now === id, pick: () => pickTheme(id) });
    const main = [pick("light"), pick("dark")];
    /* The theme in use, when it is neither of these nor a favorite, so
       the list says what is on. */
    if (now && now !== "light" && now !== "dark" && !favs.includes(now)) main.push(pick(now));
    const groups = [{ label: title("theme"), hideLabel: true, items: main }];
    if (favs.length) groups.push({ label: "Favorites", items: favs.map(pick) });
    groups.push({ items: [{ kind: "link", id: "theme:more", label: "More themes", href: "/settings/#theme" }] });
    return groups;
  },

  background() {
    const p = prefs();
    const own = p.background === OWN_BACKGROUND;
    /* A cover chosen in Settings shows here as one choice, by what it
       is: its title is in a list this menu does not fetch. */
    const cover = isCoverBackground(p.background);
    /* A picture from an address, chosen in Settings, shows as one choice. */
    const fromUrl = p.background === "url" && !!p.backgroundUrl;
    const now = backgroundById(p.background) || own || cover || fromUrl ? p.background : "";
    const shown = picturesToShow(now);
    if (now && !own && !cover && !fromUrl) shown.unshift(backgroundById(now));
    const pick = (id, label) => ({ kind: "radio", id: "bg:" + (id || "none"), label, checked: now === id, pick: () => save("background", id) });
    const first = own || ownKept ? [pick(OWN_BACKGROUND, OWN_BACKGROUND_NAME)] : [];
    if (cover) first.push(pick(now, "The cover you chose"));
    if (fromUrl) first.push(pick("url", "Your picture from an address"));
    const groups = [{ label: named("pref-background"), hideLabel: true, items: [...first, pick("", choice("pref-background", "")), ...shown.map((b) => pick(b.id, b.title))] }];
    /* The dimming matters only with a picture, as in Settings. Its
       choices come from the same list. */
    if (now) {
      const dim = DIM_LEVELS.some((d) => d.id === p.backgroundDim) ? p.backgroundDim : DEFAULT_DIM;
      groups.push({ label: named("pref-backgroundDim"), row: true, items: DIM_LEVELS.map((d) => ({ kind: "radio", id: "dim:" + d.id, label: d.name, checked: dim === d.id, pick: () => save("backgroundDim", d.id) })) });
    }
    /* A random picture after each run: Off and the three sets by tone,
       and the one kind in use when a kind was chosen in Settings. */
    const rnd = randomBackgroundSet(p.randomBackground);
    const sets = RANDOM_BACKGROUND_SETS.map((r) => r.id);
    if (!sets.includes(rnd)) sets.push(rnd);
    groups.push({ label: named("pref-randomBackground"), items: sets.map((id) => ({ kind: "radio", id: "bgrnd:" + id, label: randomBackgroundName(id), checked: rnd === id, pick: () => save("randomBackground", id) })) });
    groups.push({ items: [{ kind: "link", id: "bg:more", label: "More pictures", href: "/settings/#pref-background" }] });
    return groups;
  },

  sound() {
    const p = prefs();
    const now = SOUND_THEMES.some((t) => t.id === p.soundTheme) ? p.soundTheme : "off";
    const ids = SOUNDS_SHOWN.includes(now) ? SOUNDS_SHOWN : [...SOUNDS_SHOWN, now];
    const rows = ids.map((id) => SOUND_THEMES.find((t) => t.id === id)).filter(Boolean);
    const vol = typeof p.soundVolume === "number" ? p.soundVolume : 0.5;
    const vols = VOLUMES.includes(vol) ? VOLUMES : [...VOLUMES, vol].sort((a, b) => a - b);
    /* The background sound: its own list and its own volume. */
    const bg = bgPrefsOf(p);
    const bgIds = (BG_SHOWN.includes(bg.sound) ? BG_SHOWN : [...BG_SHOWN, bg.sound]).filter((id) => bgById(id));
    const bgVols = BG_VOLUMES.includes(bg.volume) ? BG_VOLUMES : [...BG_VOLUMES, bg.volume].sort((a, b) => a - b);
    const playing = bgStatus().playing;
    const bgGroups = [
      { label: named("pref-bgSound"), items: bgIds.map((id) => ({ kind: "radio", id: "bgs:" + id, label: bgName(bgById(id)), checked: bg.sound === id, pick: () => saveBg(id) })) },
      { label: named("pref-bgVolume"), row: true, items: bgVols.map((v) => ({ kind: "radio", id: "bgvol:" + v, label: `${Math.round(v * 100)}%`, checked: bg.volume === v, pick: () => { save("bgVolume", v); } })) },
    ];
    return [
      { label: named("pref-soundTheme"), items: rows.map((t) => ({ kind: "radio", id: "sound:" + t.id, label: soundName(t), checked: now === t.id, pick: () => save("soundTheme", t.id).then(() => playKey()) })) },
      { label: named("pref-soundVolume"), row: true, items: vols.map((v) => ({ kind: "radio", id: "vol:" + v, label: `${Math.round(v * 100)}%`, checked: vol === v, pick: () => save("soundVolume", v).then(() => playKey()) })) },
      ...bgGroups,
      { items: [
        { kind: "action", id: "sound:sample", label: "Play a sample", icon: "play", disabled: now === "off", pick: () => playKey() },
        { kind: "action", id: "bgs:toggle", label: playing ? "Pause the background" : "Play the background", icon: playing ? "pause" : "play", disabled: bg.sound === "off", pick: () => (playing ? pauseBg() : playBg()).then(() => redraw()) },
        { kind: "link", id: "sound:more", label: "More sounds", href: "/settings/#sound" },
      ] },
    ];
  },

  font() {
    const p = prefs();
    const now = fontById(p.typingFont) ? p.typingFont : "jetbrains-mono";
    const ids = FONTS_SHOWN.includes(now) ? FONTS_SHOWN : [...FONTS_SHOWN, now];
    const fontItems = ids.map((id) => fontById(id)).filter(Boolean).map((f) => ({ kind: "radio", id: "font:" + f.id, label: fontName(f), checked: !p.typingFontLocal && p.typingFont !== "file" && now === f.id, pick: () => save("typingFont", f.id) }));
    /* A font installed on this computer wins over the list, in Settings
       as here; it shows as the one in use, and is changed in Settings. */
    if (p.typingFontLocal) fontItems.unshift({ kind: "radio", id: "font:local", label: `${p.typingFontLocal}, on this computer`, checked: true, pick: () => {} });
    /* Your font file (own-font.js), when it is the choice: shown as the
       one in use; it is chosen and changed in Settings. */
    else if (p.typingFont === "file") fontItems.unshift({ kind: "radio", id: "font:file", label: choice("pref-typingFont", "file"), checked: true, pick: () => {} });
    const size = Number(p.fontSize) || null;
    const sizes = SIZES.some(([v]) => v === size) ? SIZES : [...SIZES, [size, `${size.toFixed(1)} rem`]];
    return [
      { label: named("pref-typingFont"), hideLabel: true, items: fontItems },
      { label: named("pref-fontSize"), row: true, items: sizes.map(([v, name]) => ({ kind: "radio", id: "size:" + (v || "auto"), label: name, checked: size === v, pick: () => save("fontSize", v) })) },
      { items: [{ kind: "link", id: "font:more", label: "More fonts", href: "/settings/#typing-text" }] },
    ];
  },

  readouts() {
    const a = getActive() || {};
    const p = a.preferences || {};
    const avg = ["speed", "acc", "both"].includes(p.showAverage) ? p.showAverage : "off";
    const style = p.liveStyle === "bar" || p.liveStyle === "corner" ? p.liveStyle : "text";
    const look = liveLook(p);
    return [
      { label: "Show", hideLabel: true, items: [
        { kind: "check", id: "ro:speed", label: named("set-live-wpm"), checked: liveSpeedOn(a), pick: (on) => { writeLiveSpeed(on); return changed("showLiveWPM"); } },
        { kind: "check", id: "ro:acc", label: named("pref-showLiveAccuracy"), checked: p.showLiveAccuracy === true, pick: (on) => save("showLiveAccuracy", on) },
      ] },
      { label: named("pref-showAverage"), row: true, items: choices("pref-showAverage", ["off", "speed", "acc", "both"]).map(([v, name]) => ({ kind: "radio", id: "avg:" + v, label: name, checked: avg === v, pick: () => save("showAverage", v) })) },
      { label: named("pref-liveStyle"), row: true, items: choices("pref-liveStyle", ["text", "bar", "corner"]).map(([v, name]) => ({ kind: "radio", id: "style:" + v, label: name, checked: style === v, pick: () => save("liveStyle", v) })) },
      /* Settings > While you type > Speed unit (util/speed-unit.js). */
      { label: named("pref-speedUnit"), row: true, items: SPEED_UNITS.map((u) => ({ kind: "radio", id: "unit:" + u, label: u, checked: speedUnitOf(p.speedUnit) === u, pick: () => save("speedUnit", u) })) },
      /* Their color and strength (util/number-look.js), as Settings
         names them. */
      { label: named("pref-liveColor"), row: true, items: choices("pref-liveColor", ["accent", "text", "faint"]).map(([v, name]) => ({ kind: "radio", id: "lcolor:" + v, label: name, checked: look.color === v, pick: () => save("liveColor", v) })) },
      { label: named("pref-liveFade"), row: true, items: [100, 75, 50, 25].map((v) => ({ kind: "radio", id: "lfade:" + v, label: `${v}%`, checked: look.fade === v, pick: () => save("liveFade", v) })) },
    ];
  },

  keyboard() {
    const p = prefs();
    const mode = ["next", "react", "static"].includes(p.keyboardMode) ? p.keyboardMode : "next";
    const look = keyboardLook(p);
    /* Its look, as Settings words it, shorter: the same fields and values. */
    const row = (id, key, part, values) => ({ label: named(id), row: true, items: choices(id, values).map(([v, name]) => ({ kind: "radio", id: `${part}:${v}`, label: name, checked: look[part] === v, pick: () => save(key, v) })) });
    return [
      { label: "Keyboard", hideLabel: true, items: [
        { kind: "check", id: "kb:on", label: named("pref-showVirtualKeyboard"), checked: !!p.showVirtualKeyboard, pick: (on) => save("showVirtualKeyboard", on) },
        /* The typing keyboard: Settings > Keyboard > This device. */
        { kind: "check", id: "kb:type", label: named("pref-mobileKeyboard"), checked: p.mobileKeyboard === true, pick: (on) => save("mobileKeyboard", on) },
      ] },
      { label: named("pref-keyboardMode"), items: choices("pref-keyboardMode", ["next", "react", "static"]).map(([v, name]) => ({ kind: "radio", id: "kbm:" + v, label: name, checked: mode === v, pick: () => save("keyboardMode", v) })) },
      row("pref-keyboardShape", "keyboardShape", "shape", ["staggered", "split", "matrix", "split-matrix", "alice", "steno", "steno-matrix"]),
      row("pref-keyboardLabels", "keyboardLabels", "labels", ["lower", "upper", "shift", "blank"]),
      row("pref-keyboardKeys", "keyboardKeys", "keys", ["letters", "numbers", "full"]),
      /* The hand guide (viz/hand-guide.js), as Settings words it, shorter;
         only where the page has its box (held for release 17). */
      ...(!document.getElementById("tt-hands") ? [] : [{ label: named("pref-handGuide"), row: true, items: choices("pref-handGuide", ["lessons", "on", "off"]).map(([v, name]) => ({ kind: "radio", id: "hands:" + v, label: name, checked: (["on", "off"].includes(p.handGuide) ? p.handGuide : "lessons") === v, pick: () => save("handGuide", v) })) }]),
    ];
  },

  look() {
    const p = prefs();
    const check = (key) => ({ kind: "check", id: "look:" + key, label: named("pref-" + key), checked: p[key] === true, pick: (on) => save(key, on) });
    /* Finished words: the common choices, and Settings' others when one
       of them is in use (engine/word-effects.js). */
    const fx = ["keep", "fade", "hide", "dots", "burn", "explode", "float", "shrink"].includes(p.wordEffect) ? p.wordEffect : "keep";
    const fxValues = ["keep", "fade", "hide", "burn", "explode"];
    if (!fxValues.includes(fx)) fxValues.push(fx);
    const fxChoices = choices("pref-wordEffect", fxValues);
    /* Highlight: the current word, and up to three after it, as
       Settings words it, shorter (util/text-look.js). */
    const hl = highlightOf(p.highlightWord);
    const hlChoices = choices("pref-highlightWord", ["off", "current", "next", "next2", "next3"]);
    return [{ label: title("text-look"), hideLabel: true, items: [
      check("flipColors"),
      check("colorfulWords"),
      check("smoothLines"),
    ] }, { label: named("pref-highlightWord"), items: hlChoices.map(([v, name]) => ({ kind: "radio", id: "hl:" + v, label: name, checked: hl === v, pick: () => save("highlightWord", v) })) },
    { label: named("pref-wordEffect"), items: fxChoices.map(([v, name]) => ({ kind: "radio", id: "wfx:" + v, label: name, checked: fx === v, pick: () => save("wordEffect", v) })) }];
  },

  pace() {
    const p = prefs();
    const now = ["off", "average", "best", "last", "today", "tag", "custom"].includes(p.paceCaret) ? p.paceCaret : "off";
    const wpm = Math.max(5, Math.min(300, Number(p.paceCaretWpm) || 60));
    /* Shown in the person's speed unit; kept in wpm. */
    const unit = speedUnit();
    /* Settings has two more; one of them in use shows here too. */
    const values = ["off", ...(now === "average" || now === "tag" ? [now] : []), "best", "last", "today", "custom"];
    const list = choices("pref-paceCaret", values).map(([v, name]) => [v, v === "custom" ? `${name}: ${speedText(wpm, unit)}` : name]);
    const groups = [{ label: named("pref-paceCaret"), hideLabel: true, items: list.map(([v, name]) => ({ kind: "radio", id: "pace:" + v, label: name, checked: now === v, pick: () => save("paceCaret", v) })) }];
    if (now === "custom") {
      /* The speed itself, five wpm at a time (or the unit's own step),
         within Settings' limits. */
      const by = PACE_STEP[unit];
      const shown = speedNumber(wpm, unit);
      const step = (d) => save("paceCaretWpm", Math.max(5, Math.min(300, inputWpm(Math.round((shown + d) * 10) / 10, unit))));
      const stepText = `${unitValueText(by, unit)} ${unit}`;
      groups.push({ label: named("pref-paceCaretWpm"), hideLabel: true, row: true, items: [
        { kind: "action", id: "pace:slower", label: "Slower", ariaLabel: `${stepText} slower`, icon: "minus", disabled: wpm <= 5, pick: () => step(-by) },
        { kind: "action", id: "pace:faster", label: "Faster", ariaLabel: `${stepText} faster`, icon: "plus", disabled: wpm >= 300, pick: () => step(by) },
      ] });
    }
    return groups;
  },
};

/* ---- saving ---- */

let onChange = () => {};
let redraw = () => {};
/* Save a preference, put it on the page, tell the test, draw the list
   again. */
function save(key, value) {
  if (!writePreference(key, value)) {
    toast("Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.", "bad");
    redraw();
    return Promise.resolve();
  }
  return changed(key);
}
/* A background sound picked from the list plays at once: the pick is a
   press, so the browser lets it start. Off stops it. */
function saveBg(id) {
  if (!writePreference("bgSound", id)) { toast("Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.", "bad"); redraw(); return Promise.resolve(); }
  const started = applyBgPrefs("bgSound", { play: id !== "off" });
  try { onChange("bgSound"); } catch {}
  redraw();
  return started.then(() => redraw());
}
function changed(key) {
  const applied = applyPreference(key);
  try { onChange(key); } catch (e) { console.warn("[quick settings]", e); }
  redraw();
  return Promise.resolve(applied);
}
function pickTheme(id) {
  return chooseTheme(id).then((how) => {
    if (how === "failed") toast("This theme could not be loaded. Check your connection, then choose it again.", "bad");
    if (how === "on") { try { onChange("themePreset"); } catch {} }
    redraw();
  });
}

/* ---- drawing a list ---- */

function itemHtml(it, inRow) {
  const label = `<span class="more-menu__label">${htmlEscape(it.label)}</span>`;
  const cls = `more-menu__item qs-opt${inRow ? " qs-chip" : ""}${it.kind === "link" ? " qs-opt--link" : ""}`;
  const data = `data-qs-id="${htmlEscape(it.id)}" tabindex="-1"`;
  if (it.kind === "link") {
    return `<a class="${cls}" role="menuitem" href="${htmlEscape(it.href)}" ${data}>${label}<span class="more-menu__icon qs-opt__end">${icon("settings")}</span></a>`;
  }
  const aria = it.ariaLabel ? ` aria-label="${htmlEscape(it.ariaLabel)}"` : "";
  const off = it.disabled ? ` aria-disabled="true"` : "";
  if (it.kind === "action") {
    const lead = it.icon ? `<span class="more-menu__icon">${icon(it.icon)}</span>` : "";
    return `<button type="button" class="${cls} qs-opt--action" role="menuitem" ${data}${aria}${off}>${lead}${label}</button>`;
  }
  const role = it.kind === "check" ? "menuitemcheckbox" : "menuitemradio";
  const mark = inRow ? "" : `<span class="more-menu__check">${icon("check")}</span>`;
  return `<button type="button" class="${cls}" role="${role}" aria-checked="${it.checked ? "true" : "false"}" ${data}${aria}${off}>${label}${mark}</button>`;
}
function groupHtml(g, n) {
  const id = `qs-g-${n}`;
  const label = g.label && !g.hideLabel ? `<span class="qs-group__label" id="${id}" aria-hidden="true">${htmlEscape(g.label)}</span>` : "";
  const name = g.label ? (g.hideLabel ? ` aria-label="${htmlEscape(g.label)}"` : ` aria-labelledby="${id}"`) : "";
  const items = g.items.map((it) => itemHtml(it, !!g.row)).join("");
  if (!g.label) return `<div class="qs-group" role="none">${items}</div>`;
  return `<div class="qs-group${g.row ? " qs-group--row" : ""}" role="group"${name}>${label}${g.row ? `<div class="qs-chips" role="none">${items}</div>` : items}</div>`;
}

/* ---- the menu ---- */

export function mountQuickSettings({ menu, change } = {}) {
  const group = menu && menu.querySelector("#tt-qs");
  if (!group) return null;
  if (typeof change === "function") onChange = change;
  let openId = null;
  const parts = (id) => {
    const item = group.querySelector(`[data-qs-item="${id}"]`);
    return item ? { item, btn: item.querySelector(".qs-item__open"), panel: item.querySelector(".qs-panel") } : null;
  };
  const panelItems = (panel) => [...panel.querySelectorAll(".qs-opt")];
  /* Focus, and scroll the menu (not the page) to show it. */
  const focusItem = (el) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    try { el.scrollIntoView({ block: "nearest" }); } catch {}
  };
  let lists = {};

  function draw(id, keepFocus) {
    const pp = parts(id);
    if (!pp) return;
    const focusedId = keepFocus && document.activeElement && pp.panel.contains(document.activeElement) ? document.activeElement.dataset.qsId : null;
    const groups = LISTS[id]();
    lists = {};
    for (const g of groups) for (const it of g.items) lists[it.id] = it;
    pp.panel.innerHTML = groups.map(groupHtml).join("");
    if (focusedId) {
      const again = pp.panel.querySelector(`[data-qs-id="${CSS.escape(focusedId)}"]`);
      focusItem(again && again.getAttribute("aria-disabled") !== "true" ? again : panelItems(pp.panel)[0]);
    }
  }
  redraw = () => { if (openId) draw(openId, true); };

  function open(id, focusWhere = "start") {
    if (openId === id) return;
    /* The words are asked for as the More menu opens (sync, below), so
       they are nearly always here; a list pressed before they arrive
       opens when they do. */
    if (!copy) { askCopy().then((m) => { if (m) open(id, focusWhere); }); return; }
    if (openId) close(false);
    const pp = parts(id);
    if (!pp) return;
    openId = id;
    draw(id, false);
    pp.panel.hidden = false;
    pp.btn.setAttribute("aria-expanded", "true");
    pp.item.classList.add("is-open");
    menu.setAttribute("data-qs-open", id);
    menu.scrollTop = 0;
    if (focusWhere === "none") return;
    const items = panelItems(pp.panel);
    /* The choice in use, so Enter keeps it and the arrows start there;
       otherwise the first item. */
    const start = focusWhere === "end" ? items[items.length - 1] : (pp.panel.querySelector('.qs-opt[aria-checked="true"]') || items[0]);
    focusItem(start);
  }
  function close(returnFocus) {
    if (!openId) return;
    const pp = parts(openId);
    openId = null;
    lists = {};
    menu.removeAttribute("data-qs-open");
    if (!pp) return;
    pp.panel.hidden = true;
    pp.panel.textContent = "";
    pp.btn.setAttribute("aria-expanded", "false");
    pp.item.classList.remove("is-open");
    if (returnFocus) focusItem(pp.btn);
  }

  /* Clicks: an item opens or closes its list; a choice is made. Kept
     from the page's own click listeners (the menu's "a choice closes
     it" and "a click outside closes it"): the list is drawn again at
     once, and the button pressed is no longer in the menu by the time
     they would ask where the click was. */
  group.addEventListener("click", (e) => {
    const btn = e.target.closest(".qs-item__open");
    if (btn) {
      e.stopPropagation();
      const id = btn.closest("[data-qs-item]").dataset.qsItem;
      if (openId === id) close(true);
      else open(id);
      return;
    }
    const opt = e.target.closest(".qs-opt");
    if (!opt || opt.tagName === "A") return;
    e.preventDefault();
    e.stopPropagation();
    if (opt.getAttribute("aria-disabled") === "true") return;
    const it = lists[opt.dataset.qsId];
    if (!it) return;
    if (it.kind === "check") it.pick(opt.getAttribute("aria-checked") !== "true");
    else it.pick();
  });

  group.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    /* On an item in the menu: Right opens its list. */
    if (t.classList && t.classList.contains("qs-item__open")) {
      if (e.key === "ArrowRight") {
        e.preventDefault(); e.stopPropagation();
        open(t.closest("[data-qs-item]").dataset.qsItem);
      } else if (e.key === "ArrowLeft" && openId) {
        e.preventDefault(); e.stopPropagation();
        close(true);
      }
      return;
    }
    const panel = t.closest && t.closest(".qs-panel");
    if (!panel) return;
    const items = panelItems(panel);
    const i = items.indexOf(t);
    const row = t.closest(".qs-chips");
    const inRow = row ? [...row.querySelectorAll(".qs-opt")] : null;
    const k = inRow ? inRow.indexOf(t) : -1;
    let next = null;
    switch (e.key) {
      case "ArrowDown": next = items[(i + 1) % items.length]; break;
      case "ArrowUp": next = items[(i - 1 + items.length) % items.length]; break;
      case "Home": next = items[0]; break;
      case "End": next = items[items.length - 1]; break;
      case "ArrowRight":
        if (inRow && k < inRow.length - 1) next = inRow[k + 1];
        else { e.preventDefault(); e.stopPropagation(); return; }
        break;
      case "ArrowLeft":
        if (inRow && k > 0) next = inRow[k - 1];
        else { e.preventDefault(); e.stopPropagation(); close(true); return; }
        break;
      case "Escape":
        e.preventDefault(); e.stopPropagation(); close(true); return;
      case " ":
      case "Spacebar":
        /* Space chooses a link too, as on any menu item. */
        if (t.tagName === "A") { e.preventDefault(); e.stopPropagation(); t.click(); }
        return;
      default: return;
    }
    e.preventDefault(); e.stopPropagation();
    focusItem(next);
  });

  return {
    /* Called as the More menu opens: the group shows unless a run is
       going, and the theme names are asked for. */
    sync() {
      const running = document.body.hasAttribute("data-running");
      group.hidden = running;
      menu.toggleAttribute("data-qs-hidden", running);
      if (running) close(false);
      if (!running) askCopy();
      if (!running) askThemeNames().then(() => { if (openId === "theme") redraw(); });
      if (!running) import("../own-picture.js").then((m) => m.hasOwnPicture(getActiveId())).then((has) => {
        if (has === ownKept) return;
        ownKept = has;
        if (openId === "background") redraw();
      }).catch(() => {});
    },
    close,
    isOpen: () => !!openId,
  };
}
