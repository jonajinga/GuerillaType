/* The command line, inside Search (plans/options.md, section 8; the
   owner's decision). Search finds pages; with this it also finds every
   setting and a few actions, and a setting's name or one of its values
   ("dark", "tape", "dvorak", "words 50", "theme nord", "sound off")
   offers to change it on the spot. A result says what Enter will do
   ("Turn on punctuation", "Theme: Nord", "Keyboard layout: Dvorak"),
   and Enter does it.

   Where the commands come from. Nothing here lists settings by hand:
   - every setting is a row of the Settings page, read from the built
     page with its name, section, choices, default and search words
     (/data/commands.json; scripts/lib/command-index.mjs, with
     util/settings-meta.js, the table the Settings page uses itself);
   - the themes are /data/themes.json, the list the theme grid shows;
   - the tests, punctuation, numbers and tape are the practice page's
     mode bar, read from the built page into the same file.
   Both files are fetched the first time Search opens.

   How a change is made. Through the writers Settings and Quick
   settings use (util/pref-write.js, util/theme-choose.js,
   util/mods-pref.js), into the very field Settings writes, with the
   same kind of value. The page is then told ("gt:settings-changed"):
   the Settings page shows the new value, the practice page draws its
   test again, and look.js and the sounds put theirs on at once. A toast
   says what changed, with Undo; "undo" in Search does the same.

   While a run is going nothing changes under it: a setting chosen then
   is kept, the toast says so, and it is made when the run ends. Starting
   a test, restarting and repeating are the person's own call and act at
   once. */

import { tapChoice } from "./util/pref-write.js";
import { getActive, liveSpeedOn, testConfig, NO_ROOM_MESSAGE, readingOnce } from "./profiles.js";
import { writePreference, writeLiveSpeed, applyPreference, writeSetting, cursorChoice, isDepotCursor, writeStopOnError, writeAutoAdvance } from "./util/pref-write.js";
import { chooseTheme } from "./util/theme-choose.js";
import { isCustomThemeChoice, restoreCustomTheme, THEME_TOKENS } from "./util/custom-theme.js";
import { profileMods, writeModifier, writeWholeSet } from "./util/mods-pref.js";
import { patchFirstTest } from "./util/first-test.js";
import { highlightOf } from "./util/text-look.js";
import { toast } from "./util/dom.js";
import { cardWriter } from "./util/results-layout.js";

/* ---------------------------------------------------------------- *
 * Words                                                              *
 * ---------------------------------------------------------------- */
/* Plain ASCII, nearly every name here, skips NFD, the slow part, which
   leaves it as it is anyway. */
const ASCII = /^[\x00-\x7f]*$/;
const norm = (s) => {
  let t = String(s == null ? "" : s).toLowerCase();
  if (!ASCII.test(t)) t = t.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return t.replace(/[^a-z0-9]+/g, " ").trim();
};
const words = (s) => norm(s).split(" ").filter(Boolean);
/* Words in a query that say nothing about which command: "set theme to
   nord", "change the font". "on" and "off" are kept: they say which
   way a switch goes, and are a value of some lists ("Sound theme: Off"). */
const FILLER = new Set(["a", "an", "the", "to", "set", "change", "use", "make", "my", "turn", "switch", "please", "open", "go", "at", "settings", "setting"]);
/* "Open Settings at" a setting that can be changed here is offered when
   the query asks for Settings; any other setting is offered always. */
const ASKS_SETTINGS = /^(open|go to)\b|\bsettings?\b/;
const STATE = { on: true, off: false };
/* A name as it reads inside a sentence: "Blind mode" becomes "blind
   mode", while "Caps Lock warning" and "UI" keep their capitals. */
function inSentence(name) {
  const [first, second] = name.split(" ");
  if (/^[A-Z][a-z-]+$/.test(first) && !(second && /^[A-Z]/.test(second))) return name.charAt(0).toLowerCase() + name.slice(1);
  return name;
}
/* The short name of a choice, as Quick settings shows it: "Off: silent"
   is Off, "Thud: low and short (default)" is Thud, "Code: C: Symbols-
   heavy." is Code: C. */
const shortOf = (label) => {
  const s = String(label);
  const i = s.lastIndexOf(": ");
  return (i > 0 ? s.slice(0, i) : s).replace(/\s*\(default\)$/, "").trim();
};
const lastWord = (s) => { const w = words(s); return w[w.length - 1] || ""; };
/* A setting's names: its own, and its first and last words, which a
   person often uses alone ("layout", "font", "sound"). */
const nicknames = (name) => { const w = words(name); return w.length > 1 ? [...new Set([w[0], w[w.length - 1]])] : []; };

/* ---------------------------------------------------------------- *
 * The page                                                           *
 * ---------------------------------------------------------------- */
const hooks = () => window.ttCommandHooks || null;   // the practice page (practice-boot.js)
const onSettings = () => !!document.getElementById("settings-main");
const running = () => document.body.hasAttribute("data-running");
const prefs = () => ((getActive() || {}).preferences) || {};
const settings = () => ((getActive() || {}).settings) || {};

/* Tell the page; the next practice page's first paint follows too. */
function changed(key) {
  if (!hooks() && !onSettings()) patchFirstTest();
  if (/^keyboard(Shape|Labels|Keys)$|^showVirtualKeyboard$|^mobileKeyboard$|^layout$/.test(key)) {
    import("./pages/settings-keyboard.js").then((m) => m.patchKeyboardBox()).catch(() => {});
  }
  if (key === "themeFollowSystem") window.dispatchEvent(new Event("gt:theme-follow"));
  window.dispatchEvent(new CustomEvent("gt:settings-changed", { detail: { key } }));
}

/* ---------------------------------------------------------------- *
 * Changes, undo, and runs                                            *
 * ---------------------------------------------------------------- */
/* A change: { label, key, apply(), undo() }. apply() answers false
   when the browser kept nothing, null when it said why itself. */
let lastUndo = null;
/* A change from a writer that answers { key, ok, undo } once it has
   saved (writerFor, below). */
function change(label, write) {
  const c = { label, key: null, undoFn: null };
  c.apply = () => { const r = write(); c.key = r.key; c.undoFn = r.undo; return r.ok; };
  c.undo = () => c.undoFn && c.undoFn();
  return c;
}
const waiting = [];
let watching = null;

function make(change, { quietToast = false } = {}) {
  return Promise.resolve(change.apply()).then((ok) => {
    if (ok === false) toast(NO_ROOM_MESSAGE, "bad");
    if (ok === false || ok === null) return false;
    changed(change.key);
    const undo = () => {
      lastUndo = null;
      return Promise.resolve(change.undo()).then(() => { changed(change.key); toast(`Undone: ${change.label}.`); });
    };
    lastUndo = { label: change.label, run: undo };
    if (!quietToast) toast(`${change.label}.`, null, { action: { label: "Undo", run: undo } });
    return true;
  });
}

/* During a run a change waits for the run to end. */
function request(change) {
  if (!running()) return make(change);
  waiting.push(change);
  const mine = change;
  toast(`After this run: ${change.label}.`, null, { action: { label: "Undo", run: () => {
    const i = waiting.indexOf(mine);
    if (i >= 0) waiting.splice(i, 1);
    toast(`Undone: ${mine.label}.`);
  } } });
  if (!watching) {
    watching = new MutationObserver(() => {
      if (running() || !waiting.length) return;
      const list = waiting.splice(0);
      watching.disconnect();
      watching = null;
      list.reduce((p, c, i) => p.then(() => make(c, { quietToast: i < list.length - 1 })), Promise.resolve());
    });
    watching.observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
  }
  return Promise.resolve(true);
}

/* ---------------------------------------------------------------- *
 * The commands                                                       *
 * ---------------------------------------------------------------- */
/* Each entry: what it matches on (name, value and other words, and
   whole phrases), what it says (view, read at the moment of the
   search, so it shows the profile as it is), and what it does (run).
   `of` names the setting a choice belongs to, for listing a setting's
   choices; `needsValue` keeps a choice out of a search that names only
   its setting ("font" lists the setting once, not twenty-nine fonts). */
let entries = [];
let scopes = [];       // [{ id, names: [full name, nicknames...] }] for listing choices
/* Submenus (Settings > Search > Command line list, "menus"): each
   section of Settings, with the commands of its settings in order. */
let menus = [];        // [{ id, title, name (normalized), ids: [entry id] }]
let loading = null;
let ready = false;

function entry(e) {
  e.nameW = new Set(e.name ? words(e.name) : []);
  e.valueW = new Set(e.value ? words(e.value) : []);
  e.kwW = new Set(e.kw ? words(e.kw) : []);
  e.phrases = (e.phrases || []).map((p) => (typeof p === "string" ? [norm(p), 300] : [norm(p[0]), p[1]])).filter(([p]) => p);
  entries.push(e);
  return e;
}

const NUMBER_PREFS = new Set(["liveFade", "backgroundBrightness", "backgroundSaturation", "backgroundOpacity", "fpsLimit",
  /* The reader's text size, 1 to 5 (reader/reader.js). */
  "readerSize",
  /* The paragraph indent in em (look.js applyTextLayout). */
  "textIndent"]);
/* A setting's value now, read as the command line reads it, without the
   Settings page open: for Show only changed on the list of Settings'
   groups (pages/settings-changed.js). undefined for a setting read only
   on its page. */
export function readSetting(row) {
  const w = writerFor(row);
  return w ? w.get() : undefined;
}

/* Change one setting by its row, as Enter on its command does, with no
   toast: for the Settings and Sound windows of your picture's menu
   (picture-menu-windows.js), so they save each setting by the same
   writer, into the same field, and tell the page the same way.
   Resolves to whether it was made. */
export function changeSetting(row, value) {
  const w = writerFor(row);
  if (!w) return Promise.resolve(false);
  return make(change(row.name, () => w.set(value)), { quietToast: true });
}

/* How each kind of setting is read and saved, by its id, as
   settings-boot.js saves it. A setting not described here is opened in
   Settings instead. */
function writerFor(row) {
  const id = row.id;
  if (row.mod) return {
    get: () => profileMods().on.includes(row.mod),
    set: (on) => {
      const h = hooks();
      if (h) h.adoptMods();
      const before = profileMods();
      writeModifier(row.mod, on);
      return { key: "modifiers", undo: () => writeWholeSet(before) };
    },
  };
  if (row.modOption || (row.kind === "select" && !(row.options || []).length)) return null;
  /* The results card's layout is saved as one layout, not one key per
     control (util/results-layout.js). */
  const card = cardWriter(id);
  if (card) return card;
  const pref = id.startsWith("pref-") ? id.slice(5) : null;
  const plain = (key, read) => ({
    get: read,
    set: (v) => {
      const had = prefs()[key];
      /* Lists Settings saves as numbers (settings-boot.js PREF_NUMBERS),
         saved here the same way. */
      const ok = writePreference(key, NUMBER_PREFS.has(key) && v !== "" && Number.isFinite(Number(v)) ? Number(v) : v);
      applyPreference(key);
      return { key, ok, undo: () => { writePreference(key, had); applyPreference(key); } };
    },
  });
  const setting = (key, read) => ({
    get: read,
    set: (v) => {
      const had = settings()[key];
      const ok = writeSetting(key, v);
      return { key, ok, undo: () => writeSetting(key, had) };
    },
  });
  const stop = (read, toMode) => ({
    get: read,
    set: (v) => {
      const had = testConfig().stopOnError;
      const ok = writeStopOnError(toMode(v));
      return { key: "stopOnError", ok, undo: () => writeStopOnError(had) };
    },
  });
  switch (id) {
    case "set-language": return setting("language", () => settings().language || row.dflt);
    case "set-layout": return setting("layout", () => settings().layout || row.dflt);
    /* One cursor choice (util/pref-write.js): a shape taken here takes a
       worn Depot cursor off, and undo puts it back. */
    case "set-caret": return {
      get: () => cursorChoice(getActive()) || row.dflt,
      set: (v) => {
        const had = cursorChoice(getActive());
        const hadShape = settings().caret;
        const ok = writeSetting("caret", v);
        return { key: "caret", ok, undo: () => { writeSetting("caret", hadShape); if (isDepotCursor(had)) import("./social/my-outfit.js").then((m) => m.toggleItem(had)).catch(() => {}); } };
      },
    };
    case "set-smooth-caret": return setting("smoothCaret", () => settings().smoothCaret !== false);
    case "set-live-wpm": return {
      get: () => liveSpeedOn(getActive()),
      set: (on) => { const had = liveSpeedOn(getActive()); const ok = writeLiveSpeed(on); return { key: "showLiveWPM", ok, undo: () => writeLiveSpeed(had) }; },
    };
    case "set-freedom": return stop(() => testConfig().stopOnError !== "letter", (on) => (on ? (testConfig().stopOnError === "letter" ? "off" : testConfig().stopOnError) : "letter"));
    case "pref-stopOnError": return stop(() => testConfig().stopOnError === "letter", (on) => (on ? "letter" : "off"));
    case "pref-stopOnErrorMode": return stop(() => testConfig().stopOnError, (v) => v);
    case "pref-blindMode": return plain("blindMode", () => testConfig().blindMode);
    /* The voices are the device's, listed by settings-speech.js once the
       page is open, and kept per language: opened in Settings. */
    case "pref-speechVoice": return null;
    /* Count my visits is this device's own answer (Settings > Privacy;
       partials/analytics/umami.njk), not a preference. */
    case "pref-countVisits": {
      /* A child's place counts nothing, and has no such switch. */
      if (document.documentElement.hasAttribute("data-child")) return null;
      const on = () => { try { return localStorage.getItem("tt:count-visits") !== "0"; } catch { return true; } };
      const put = (v) => {
        try {
          localStorage.setItem("tt:count-visits", v ? "1" : "0");
          if (v) localStorage.removeItem("umami.disabled"); else localStorage.setItem("umami.disabled", "1");
          return true;
        } catch { return false; }
      };
      return { get: on, set: (v) => { const had = on(); return { key: "countVisits", ok: put(v), undo: () => put(had) }; } };
    }
    /* Count passages (release 74) is this device's own answer too, off
       until turned on (engine/popular-passages.js). */
    case "pref-countPassages": {
      if (document.documentElement.hasAttribute("data-child")) return null;
      const on = () => { try { return localStorage.getItem("tt:count-passages") !== "0"; } catch { return false; } };
      const put = (v) => { try { localStorage.setItem("tt:count-passages", v ? "1" : "0"); return true; } catch { return false; } };
      return { get: on, set: (v) => { const had = on(); return { key: "countPassages", ok: put(v), undo: () => put(had) }; } };
    }
    /* Zen in the reader is this device's choice, which the reader keeps
       (reader/reader.js, tt:reader-zen), not a preference. */
    case "pref-readerZen": {
      const zenOn = () => { try { return localStorage.getItem("tt:reader-zen") === "1"; } catch { return false; } };
      const zenSet = (on) => { try { localStorage.setItem("tt:reader-zen", on ? "1" : "0"); return true; } catch { return false; } };
      return { get: zenOn, set: (on) => { const had = zenOn(); return { key: "readerZen", ok: zenSet(on), undo: () => zenSet(had) }; } };
    }
  }
  const auto = /^pref-autoAdvance-(.+)$/.exec(id);
  if (auto) return {
    get: () => { const m = prefs().autoAdvance; return !!(m && typeof m === "object" && m[auto[1]] === true); },
    set: (on) => {
      const m = prefs().autoAdvance;
      const had = !!(m && typeof m === "object" && m[auto[1]] === true);
      const ok = writeAutoAdvance(auto[1], on);
      return { key: "autoAdvance", ok, undo: () => writeAutoAdvance(auto[1], had) };
    },
  };
  if (!pref) return null;
  if (row.kind === "switch") return plain(pref, () => (prefs()[pref] === undefined ? row.dflt === true : prefs()[pref] === true));
  if (row.kind === "select") {
    /* Highlight was a switch; an old profile's true reads as the
       current word (util/text-look.js). */
    if (pref === "highlightWord") return plain(pref, () => highlightOf(prefs().highlightWord));
    if (pref === "mobileKeyboard") return plain(pref, () => tapChoice(prefs().mobileKeyboard));
    if (/^keyboard(Shape|Labels|Keys)$/.test(pref)) {
      return plain(pref, () => {
        const v = prefs()[pref];
        return (row.options.some((o) => o.value === v) ? v : row.dflt);
      });
    }
    return plain(pref, () => {
      const v = prefs()[pref];
      return v === undefined || v === null || v === "" && row.dflt !== "" ? row.dflt : String(v);
    });
  }
  return null;
}

/* A switch's two sentences. Names that read as a phrase of their own
   ("Show ticker", "Caps Lock warning") say "on" or "off" after it;
   a short name reads in a sentence ("Turn on blind mode"). */
const VERBS = /^(show|hide|allow|color|colour|turn|race|emulate|buzz|flip|highlight|stop|forgive|ignore|skip|follow|read|this)\b/i;
function switchTitles(row, group) {
  if (row.mod) return { on: `Turn on modifier: ${row.name}`, off: `Turn off modifier: ${row.name}` };
  if (row.group === "auto-advance" && group) return { on: `Turn on ${inSentence(group.title)} for ${inSentence(row.name)}`, off: `Turn off ${inSentence(group.title)} for ${inSentence(row.name)}` };
  if (/^Turn off /.test(row.name)) return { on: row.name, off: row.name.replace(/^Turn off /, "Turn on "), inverted: true };
  if (VERBS.test(row.name) || row.name.split(" ").length >= 3) return { on: `${row.name}: on`, off: `${row.name}: off` };
  return { on: `Turn on ${inSentence(row.name)}`, off: `Turn off ${inSentence(row.name)}` };
}

/* Each group of Settings is a page of its own (release 128): a setting's
   address is its page's, from the index; /settings/#<id> sends any
   other on. */
const pageOf = new Map();
const settingsAt = (id) => `${pageOf.get(id) || "/settings/"}#${id}`;
function openInSettings(id) {
  const url = settingsAt(id);
  if (onSettings() && window.gtSearchGoTo && window.gtSearchGoTo(url)) return;
  window.location.href = url;
}

function* buildSettings(data) {
  const section = new Map((data.sections || []).map((s) => [s.id, s]));
  const group = new Map((data.groups || []).map((g) => [g.id, g]));
  const where = (row) => (section.get(row.section) || {}).title || "Settings";
  const ctx = (row) => [(group.get(row.group) || {}).title, row.keywords].filter(Boolean).join(" ");

  for (const x of [...(data.sections || []), ...(data.groups || []), ...(data.rows || [])]) if (x.page) pageOf.set(x.id, x.page);
  const menuOf = new Map();
  for (const s of data.sections || []) {
    const m = { id: s.id, title: s.title, name: norm(s.title), ids: [] };
    menus.push(m);
    menuOf.set(s.id, m);
  }
  for (const row of data.rows || []) {
    /* A pause is possible between settings (loadCommands). */
    yield;
    /* The modifiers' own choices are found under Modifiers. */
    if (row.modOption) continue;
    const w = writerFor(row);
    const menu = menuOf.get(row.section);
    if (menu) menu.ids.push(w && row.kind === "switch" ? "set:" + row.id : w && row.kind === "select" ? "list:" + row.id : "open:" + row.id);
    const g = group.get(row.group);
    entry({
      id: "open:" + row.id, name: row.name, kw: ctx(row), openOnly: !!w,
      phrases: [[row.name, 200]],
      view: () => ({ title: `Open Settings at ${inSentence(row.name)}`, sub: `Settings · ${where(row)}` }),
      run: () => openInSettings(row.id),
    });
    if (!w) continue;
    if (row.kind === "switch") {
      const t = switchTitles(row, g);
      const name = row.group === "auto-advance" && g ? `${g.title} ${row.name}` : row.name;
      entry({
        id: "set:" + row.id, kind: "switch", name, kw: ctx(row),
        phrases: [name, [lastWord(name), 150]],
        view: (want) => {
          const on = !!w.get();
          const to = want === undefined ? !on : want;
          const title = to ? t.on : t.off;
          if (to === on) {
            /* "Blind mode: on now"; the one switch named for turning
               something off says how that thing is. */
            const what = t.inverted ? row.name.replace(/^Turn off (the )?/, "") : name;
            const state = t.inverted ? !on : on;
            return { title: `${what.charAt(0).toUpperCase() + what.slice(1)}: ${state ? "on" : "off"} now`, sub: `Setting · ${where(row)} · already so`, same: true };
          }
          return { title, sub: `Setting · ${where(row)}` };
        },
        run: (want) => {
          const on = !!w.get();
          const to = want === undefined ? !on : want;
          if (to === on) return openInSettings(row.id);
          return request(change(to ? t.on : t.off, () => w.set(to)));
        },
      });
      continue;
    }
    if (row.kind !== "select") continue;
    /* A list: its choices, and the setting itself, which lists them. */
    const opts = row.options || [];
    const shorts = opts.map((o) => shortOf(o.label));
    /* Two choices of one name (a sound made in the browser and its
       recording) are told apart by the rest of their labels. */
    const label = (o, i) => (shorts.filter((s) => s === shorts[i]).length > 1 ? o.label.replace(/: (?!.*: )/, ", ") : shorts[i]);
    const nick = nicknames(row.name);
    scopes.push({ id: row.id, names: [norm(row.name), ...nick] });
    entry({
      id: "list:" + row.id, kind: "list", name: row.name, kw: ctx(row), of: null,
      phrases: [[row.name, 250], ...nick.map((n) => [n, 240])],
      view: () => {
        const cur = opts.findIndex((o) => o.value === w.get());
        return { title: `${row.name}: show the choices`, sub: `Setting · ${where(row)}${cur >= 0 ? ` · ${label(opts[cur], cur)} now` : ""}` };
      },
      stay: () => row.name,
    });
    opts.forEach((o, i) => {
      const short = label(o, i);
      entry({
        id: `opt:${row.id}:${o.value}`, kind: "option", of: row.id, order: i, needsValue: true,
        name: row.name, value: short, kw: [o.label, o.group, ctx(row)].filter(Boolean).join(" "),
        phrases: [`${row.name} ${short}`, short, ...nick.map((n) => [`${n} ${short}`, 200])],
        view: () => {
          const same = w.get() === o.value;
          return { title: `${row.name}: ${short}`, sub: `Setting · ${where(row)}${same ? " · in use now" : ""}`, same };
        },
        run: () => {
          if (w.get() === o.value) { toast(`${row.name} is ${short} already.`); return; }
          return request(change(`${row.name}: ${short}`, () => w.set(o.value)));
        },
      });
    });
  }

  for (const g of data.groups || []) {
    entry({
      id: "open:" + g.id, name: g.title, kw: [g.keywords, (section.get(g.section) || {}).title].filter(Boolean).join(" "), weight: 0.8,
      phrases: [[g.title, 200]],
      view: () => ({ title: `Open Settings at ${inSentence(g.title)}`, sub: `Settings · ${(section.get(g.section) || {}).title || "Settings"}` }),
      run: () => openInSettings(g.id),
    });
  }
  for (const s of data.sections || []) {
    entry({
      id: "open:" + s.id, name: s.title, weight: 0.8, phrases: [[s.title, 200]],
      view: () => ({ title: `Open Settings at ${inSentence(s.title)}`, sub: "Settings" }),
      run: () => openInSettings(s.id),
    });
  }
}

/* ---- Themes ---- */
function themeNow() {
  const p = prefs();
  return isCustomThemeChoice(p) ? null : document.documentElement.getAttribute("data-theme");
}
function buildThemes(list, keywords) {
  const themes = (Array.isArray(list) ? list : []).filter((t) => t && t.id && t.name);
  if (!themes.length) return;
  scopes.push({ id: "theme", names: ["theme"] });
  entry({
    id: "list:theme", kind: "list", name: "Theme", kw: keywords, phrases: [["theme", 250], ["themes", 250]],
    view: () => {
      const t = themes.find((x) => x.id === themeNow());
      return { title: "Theme: show the choices", sub: `Setting · Look${t ? ` · ${t.name} now` : ""}` };
    },
    stay: () => "Theme",
  });
  themes.forEach((t, i) => entry({
    id: "theme:" + t.id, kind: "option", of: "theme", order: i, needsValue: true,
    name: "Theme", value: t.name, kw: `${t.mode || ""} ${keywords || ""}`,
    phrases: [`theme ${t.name}`, t.name, `${t.name} theme`],
    view: () => {
      const same = themeNow() === t.id;
      return { title: `Theme: ${t.name}`, sub: `Setting · Look${same ? " · in use now" : ""}`, same };
    },
    run: () => {
      if (themeNow() === t.id) { toast(`Theme is ${t.name} already.`); return; }
      const root = document.documentElement;
      const p0 = prefs();
      const was = { attr: root.getAttribute("data-theme"), preset: p0.themePreset, theme: p0.theme, custom: isCustomThemeChoice(p0) ? THEME_TOKENS.reduce((o, k) => { const v = root.style.getPropertyValue(k); if (v) o[k] = v; return o; }, {}) : null };
      return request({
        label: `Theme: ${t.name}`, key: "themePreset",
        apply: () => chooseTheme(t.id).then((how) => {
          if (how === "failed") { toast("This did not load. Check your connection and try again.", "bad"); return null; }
          return true;
        }),
        undo: () => chooseTheme(was.attr || "light").then(() => {
          import("./profiles.js").then(({ updateActive }) => updateActive((p) => {
            p.preferences = p.preferences || {};
            p.preferences.themePreset = was.preset;
            p.preferences.theme = was.theme;
            return p;
          }));
          if (was.custom) restoreCustomTheme(was.custom);
        }),
      });
    },
  }));
}

/* ---- The mode bar: tests, punctuation, numbers, tape ---- */
let bar = null;
function testUrl(c) {
  const q = new URLSearchParams({ mode: c.mode });
  if (c.duration) q.set("duration", String(c.duration));
  if (c.words) q.set("words", String(c.words));
  if (c.quote) q.set("quote", c.quote);
  if (c.dialogue) q.set("dialogue", c.dialogue);
  if (c.dictionary) q.set("dictionary", c.dictionary);
  return `/practice/?${q}`;
}
function startTest(c) {
  const h = hooks();
  if (h) return h.start(c);
  window.location.href = testUrl(c);
}
const testTitle = (c) => (c.mode === "time" ? `Start a ${c.duration}-second test`
  : c.mode === "words" ? `Start a ${c.words}-word test`
  : c.mode === "quote" ? (c.quote === "any" ? "Start a quote test of any length" : c.quote ? `Start a ${c.quote} quote test` : "Start a quote test")
  : c.mode === "dialogue" ? (c.dialogue === "any" ? "Start a dialogue test of any length" : c.dialogue ? `Start a ${c.dialogue} dialogue test` : "Start a dialogue test")
  : c.mode === "dictionary" ? (c.dictionary === "today" ? "Type today's word" : c.dictionary === "any" ? "Start a dictionary test of any length" : c.dictionary ? `Start a ${c.dictionary} dictionary test` : "Start a dictionary test")
  : `Start ${c.mode} practice`);
function testEntry(c, phrases, extra = {}) {
  const practice = !!(bar.modes.find((m) => m.id === c.mode) || {}).practice;
  return entry({
    id: `test:${c.mode}:${c.duration || c.words || c.quote || c.dialogue || c.dictionary || ""}`, kind: "test", name: `${c.mode} test`, value: String(c.duration || c.words || c.quote || c.dialogue || c.dictionary || ""),
    kw: c.mode === "time" ? "seconds timed" : c.mode === "words" ? "words count" : "",
    phrases, ...extra,
    view: () => ({ title: testTitle(c), sub: practice ? "Practice" : "Test" }),
    run: () => startTest(c),
  });
}
function buildBar(b) {
  if (!b || !Array.isArray(b.modes)) return;
  bar = b;
  for (const m of b.modes) {
    if (m.id === "time" || m.id === "words" || m.id === "quote" || m.id === "dialogue" || m.id === "dictionary") continue;
    testEntry({ mode: m.id }, [m.name, `${m.name} mode`, `${m.name} practice`]);
  }
  testEntry({ mode: "quote" }, ["quote", "quote test", "quote mode"]);
  for (const q of b.quotes || []) testEntry({ mode: "quote", quote: q }, [`quote ${q}`, `${q} quote`, `${q} quotes`]);
  /* Dialogue (release 82), and each of its lengths. */
  if ((b.modes || []).some((m) => m.id === "dialogue")) testEntry({ mode: "dialogue" }, ["dialogue", "dialogue test", "dialogue mode", "conversation"]);
  for (const g of b.dialogues || []) testEntry({ mode: "dialogue", dialogue: g }, [`dialogue ${g}`, `${g} dialogue`]);
  /* Dictionary (release 90): today's word, and each length. */
  if ((b.modes || []).some((m) => m.id === "dictionary")) testEntry({ mode: "dictionary" }, ["dictionary", "dictionary test", "dictionary mode", "definitions", "webster"]);
  for (const g of b.dictionaries || []) testEntry({ mode: "dictionary", dictionary: g }, g === "today" ? ["today's word", "word of the day", "dictionary today"] : [`dictionary ${g}`, `${g} dictionary`, `${g} definition`]);
  for (const d of b.durations || []) testEntry({ mode: "time", duration: d }, [String(d), `${d}s`, `${d} seconds`, `${d} second`, `time ${d}`, `${d} second test`]);
  for (const n of b.words || []) testEntry({ mode: "words", words: n }, [`${n} words`, `words ${n}`, `word ${n}`, `${n} word test`, [String(n), 260]]);
  /* Punctuation, numbers and tape, as the bar names them. */
  const extra = (key, name, read, write) => entry({
    id: "extra:" + key, kind: "switch", name, kw: key === "tape" ? "display one line slides ticker" : "extras word test",
    phrases: [name],
    view: (want) => {
      const on = read();
      const to = want === undefined ? !on : want;
      if (to === on) return { title: `${name.charAt(0).toUpperCase() + name.slice(1)}: ${on ? "on" : "off"} now`, sub: "Test · already so", same: true };
      return { title: `Turn ${to ? "on" : "off"} ${name}`, sub: key === "tape" ? "Test · one line that slides past the cursor" : "Test · time and word tests" };
    },
    run: (want) => {
      const on = read();
      const to = want === undefined ? !on : want;
      if (to === on) return;
      return request({ label: `Turn ${to ? "on" : "off"} ${name}`, key: key === "tape" ? "tapeDisplay" : key, apply: () => write(to, true), undo: () => write(on, false) });
    },
  });
  const ex = b.extras || {};
  for (const key of ["punctuation", "numbers"]) {
    if (!ex[key]) continue;
    extra(key, ex[key], () => { const h = hooks(); return h ? !!h.extras()[key] : !!testConfig()[key]; }, (to) => {
      const h = hooks();
      /* On the practice page, between runs, its own switch, which also
         gives the test new words; otherwise the field it saves. */
      if (h && h.extras().applies && !running() && !!h.extras()[key] !== to) { h.toggleExtra(key); return true; }
      return writeSetting(key, to);
    });
  }
  if (ex.tape) {
    extra("tape", ex.tape, () => { const h = hooks(); return h ? h.tape().on : prefs().tapeDisplay === true; }, (to) => {
      const h = hooks();
      if (h && h.tape().allowed && !running() && h.tape().on !== to) { h.toggleTape(); return true; }
      return writePreference("tapeDisplay", to);
    });
  }
}

/* ---- Actions ---- */
function buildActions() {
  const action = (id, phrases, kw, view, run, available = () => true) => entry({ id: "do:" + id, kind: "action", name: phrases[0], kw, phrases, view, run, available });
  action("restart", ["restart", "restart the test", "new test", "next test"], "again reset",
    () => ({ title: "Restart the test", sub: "Action · new words" }), () => window.ttRestart(), () => !!hooks() && typeof window.ttRestart === "function");
  action("repeat", ["repeat", "repeat the test", "same words"], "again",
    () => ({ title: "Repeat this test", sub: "Action · the same words again" }), () => window.ttRepeat(), () => !!hooks() && hooks().canRepeat() && typeof window.ttRepeat === "function");
  action("rules", ["test rules", "rules"], "difficulty strict mistakes assists fail",
    () => ({ title: "Open Test rules", sub: "Action · how strict the test is" }), () => hooks().openRules(), () => !!hooks() && hooks().canRules() && !running());
  action("mods", ["modifiers", "test modifiers"], "mods fun",
    () => ({ title: "Open Modifiers", sub: "Action · change the test's words, view, or layout" }), () => hooks().openMods(), () => !!hooks() && hooks().canMods() && !running());
  action("quote-search", ["search quotes", "find a quote", "quote search"], "quote author book passage",
    () => ({ title: "Search quotes", sub: "Action · find a quote and type it" }), () => hooks().openQuoteSearch(), () => !!hooks() && typeof hooks().canSearchQuotes === "function" && hooks().canSearchQuotes() && !running());
  action("shortcuts", ["keyboard shortcuts", "shortcuts", "show the keyboard shortcuts"], "keys hotkeys help",
    () => ({ title: "Show the keyboard shortcuts", sub: "Action" }), () => window.openShortcuts(), () => typeof window.openShortcuts === "function");
  action("light-dark", ["light and dark", "switch between light and dark", "toggle theme"], "light dark mode",
    () => ({ title: "Switch between your light and dark themes", sub: "Action" }), () => window.toggleTheme(), () => typeof window.toggleTheme === "function");
  action("undo", ["undo"], "back revert",
    () => ({ title: `Undo: ${lastUndo ? lastUndo.label : ""}`, sub: "Action · the last change made here" }), () => lastUndo && lastUndo.run(), () => !!lastUndo);
}

/* ---------------------------------------------------------------- *
 * Loading                                                            *
 * ---------------------------------------------------------------- */
export function loadCommands() {
  if (loading) return loading;
  const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  loading = Promise.all([get("/data/commands.json"), get("/data/themes.json")]).then(async ([data, themes]) => {
    entries = [];
    scopes = [];
    menus = [];
    /* Made a few milliseconds at a time, with the page free between: in
       one go it held a phone a fifth of a second, just as the first
       letters were typed into Search (owner, 17 November 2026). Until it
       is made, a search finds no commands. */
    const steps = (function* () {
      if (data) {
        buildBar(data.modeBar);
        yield* buildSettings(data);
      }
      yield;
      buildThemes(themes, data ? data.themeKeywords : "");
      buildActions();
    })();
    let t = performance.now();
    for (const _ of steps) {
      if (performance.now() - t > 8) { await new Promise((r) => setTimeout(r, 0)); t = performance.now(); }
    }
    /* And Search's first draw with them is a task of its own. */
    await new Promise((r) => setTimeout(r, 0));
    ready = true;
    /* Offline with nothing cached: try again at the next search. */
    if (!data) loading = null;
  });
  return loading;
}
export const commandsReady = () => ready;

/* ---------------------------------------------------------------- *
 * Matching                                                           *
 * ---------------------------------------------------------------- */
/* Each word of the query must be found: in the command's name (12 for
   the word, 8 for its start), in its value (the same) or in its other
   words (5 and 3). */
function tokenScore(e, toks) {
  let sum = 0, value = false;
  for (const t of toks) {
    let best = 0;
    const look = (set, exact, part, isValue) => {
      for (const w of set) {
        const s = w === t ? exact : (t.length >= 2 || /^\d$/.test(t)) && w.startsWith(t) ? part : 0;
        if (s > best) { best = s; if (isValue) value = true; }
      }
    };
    look(e.nameW, 12, 8, false);
    look(e.valueW, 12, 8, true);
    look(e.kwW, 5, 3, false);
    if (!best) return { score: 0, value: false };
    sum += best;
  }
  /* Between two names that hold every word asked for, the one with less
     besides comes first: "block cursor" is the cursor, then the pace
     cursor. Under a tenth of a point a word, so it only settles a tie. */
  const besides = [...e.nameW].filter((w) => !toks.some((t) => w.startsWith(t))).length;
  return { score: toks.length ? 60 + sum - Math.min(9, besides) * 0.05 : 0, value };
}
function phraseScore(e, q, exactOnly = false) {
  let best = 0;
  for (const [p, w] of e.phrases) {
    if (p === q) best = Math.max(best, w);
    else if (!exactOnly && q.length >= 2 && p.startsWith(q)) {
      /* The start of a phrase, better when it ends on a whole word. */
      const whole = p.charAt(q.length) === " " ? 30 : 0;
      /* A choice whose name only starts with the query ("code" for
         Code: C) ranks below a page whose title does. */
      const top = e.kind === "option" ? 70 : Math.min(180, w * 0.6);
      best = Math.max(best, top + (e.kind === "option" ? whole * 0.6 : whole) - Math.min(40, p.length - q.length));
    }
  }
  return best;
}

/* A bare number, or "time 45", "45 words": a test of that length within
   the custom fields' limits, when the bar has no such button. */
function numberTests(q) {
  if (!bar) return [];
  const m = /^(time|words?)?\s*(\d{1,6})\s*(s|secs?|seconds?|words?)?$/.exec(q);
  if (!m) return [];
  const n = Number(m[2]);
  const said = m[1] || m[3] || "";
  const time = !/^w/.test(said);
  const wordsToo = !said || /^w/.test(said);
  const lim = bar.limits || {};
  /* A limit of null is none: a time has no upper limit (release 516). */
  const within = ([a, b] = [1, 9999]) => n >= a && (b == null || n <= b);
  const out = [];
  if (time && !(bar.durations || []).includes(n) && within(lim.duration)) out.push({ c: { mode: "time", duration: n }, score: said ? 300 : 190 });
  if (wordsToo && !(bar.words || []).includes(n) && within(lim.words)) out.push({ c: { mode: "words", words: n }, score: said ? 300 : 150 });
  return out.map(({ c, score }) => ({
    id: `test:${c.mode}:${c.duration || c.words}`, score,
    title: testTitle(c), sub: "Test", act: () => startTest(c),
  }));
}

/* The commands for a query, best first: { id, title, sub, score, act,
   stay }. `stay` is a new query for the field (a setting's choices)
   instead of an act. `listing` says the query names one setting, whose
   choices are all listed. */
/* Is the command line set to submenus? Settings > Search, "Command
   line list". Flat, the way it always was, unless chosen. */
export const menusOn = () => prefs().commandList === "menus";
const asRow = (e, score = 0) => {
  const v = e.view(undefined);
  return { id: e.id, title: v.title, sub: v.sub, score, act: e.run ? () => e.run(undefined) : null, stay: e.stay ? e.stay() : null };
};
/* The first list of the submenus: Settings' sections, each opening its
   settings; then the tests and actions, as they are. */
export function menuCommands() {
  return readingOnce(menuCommandsNow);
}
function menuCommandsNow() {
  if (!ready) return [];
  const out = menus.filter((m) => m.ids.length).map((m, i) => ({
    id: "menu:" + m.id, title: `${m.title}: show its settings`, sub: "Settings", score: 1000 - i, act: null, stay: m.title,
  }));
  for (const e of entries) if (e.kind === "action" && (!e.available || e.available())) out.push(asRow(e, 1));
  return out;
}

/* `limits`, when given, is how many the caller shows, { top, listing }:
   the list then holds at least those, best first, and may stop there. */
export function findCommands(query, limits = null) {
  /* Every value it shows read from one read of the profile. */
  return readingOnce(() => findCommandsNow(query, limits));
}
function findCommandsNow(query, limits) {
  if (!ready) return { list: [], listing: false };
  const q = norm(query);
  if (!q) return { list: [], listing: false };
  /* Submenus: a section's name lists its settings, in the page's order. */
  if (menusOn()) {
    const m = menus.find((x) => x.name === q);
    if (m) {
      const byId = new Map(entries.map((e) => [e.id, e]));
      const list = m.ids.map((id) => byId.get(id)).filter((e) => e && (!e.available || e.available())).map((e, i) => asRow(e, 500 - i));
      return { list, listing: true };
    }
  }
  const all = words(query);
  const stateTok = all.length > 1 && all[all.length - 1] in STATE ? all[all.length - 1] : (all.length > 1 && all[0] in STATE ? all[0] : null);
  const toks = all.filter((t) => !FILLER.has(t));
  const switchToks = stateTok ? toks.filter((t) => t !== stateTok) : toks;
  const want = stateTok ? STATE[stateTok] : undefined;

  /* A query that names a list ("theme", "keyboard layout", "font
     jet"): its choices, in order, filtered by the rest. */
  const listed = new Map();
  for (const s of scopes) {
    for (const [i, name] of s.names.entries()) {
      if (!name) continue;
      const full = i === 0;
      let rest = null;
      if (full && q === name) rest = "";
      else if (q.startsWith(name + " ")) rest = q.slice(name.length + 1);
      if (rest === null) continue;
      const prev = listed.get(s.id);
      if (prev == null || rest.length < prev.length) listed.set(s.id, rest);
    }
  }

  const out = [];
  const asksSettings = ASKS_SETTINGS.test(q);
  /* Read once, not once a choice: each read parses the profile, and
     with ~2,000 choices that held each key a sixth of a second on a
     phone (owner, 17 November 2026). */
  const menuMode = menusOn();
  for (const e of entries) {
    if (e.available && !e.available()) continue;
    if (e.openOnly && !asksSettings) continue;
    let score = 0;
    /* Submenus: a setting's choices show only under the setting. */
    if (e.kind === "option" && !listed.has(e.of) && menuMode) continue;
    if (e.kind === "option" && listed.has(e.of)) {
      const rest = listed.get(e.of);
      const rt = words(rest).filter((t) => !FILLER.has(t));
      if (!rt.length) score = 250 - e.order * 0.01;
      else {
        const ts = tokenScore({ nameW: new Set(), valueW: e.valueW, kwW: new Set() }, rt);
        /* A choice whose name starts with the rest comes first. */
        if (ts.score) score = 250 + ts.score - 60 + ([...e.valueW].join(" ").startsWith(rt.join(" ")) ? 5 : 0);
      }
    } else {
      const ts = tokenScore(e, e.kind === "switch" ? switchToks : toks);
      let tsc = ts.score;
      /* A choice is offered only when the query names it ("layout"
         alone is the setting, not its first choice). */
      const ph = e.needsValue && !ts.value ? phraseScore(e, q, true) : phraseScore(e, q);
      if (e.needsValue && !ts.value) tsc = 0;
      if (e.kind === "switch" && stateTok && switchToks.length) {
        const ph2 = phraseScore(e, norm(switchToks.join(" ")));
        score = Math.max(ph2, tsc);
      } else score = Math.max(ph, tsc);
      if (e.weight) score *= e.weight;
    }
    if (score <= 0) continue;
    out.push({ e, score, i: out.length });
  }
  /* What each says (view) is read only for those that can be shown:
     each read parses the profile, and a short query ("th") matches a
     hundred choices (owner, 17 November 2026). A choice in use now
     drops 30, so the next is read until none left can reach the last
     place shown. */
  const listing = listed.size > 0;
  const k = limits ? (listing ? limits.listing : limits.top) || 0 : 0;
  out.sort((a, b) => b.score - a.score || a.i - b.i);
  const rows = [];
  let kth = -Infinity;
  for (const { e, score, i } of out) {
    if (k > 0 && rows.length >= k && score < kth) break;
    const v = e.view(e.kind === "switch" ? want : undefined);
    rows.push({
      id: e.id, title: v.title, sub: v.sub, score: v.same ? score - 30 : score, i,
      act: e.run ? () => e.run(e.kind === "switch" ? want : undefined) : null,
      stay: e.stay ? e.stay() : null,
    });
    if (k > 0 && rows.length >= k) kth = rows.map((r) => r.score).sort((a, b) => b - a)[k - 1];
  }
  for (const r of numberTests(q)) rows.push({ ...r, i: Infinity });
  rows.sort((a, b) => b.score - a.score || a.i - b.i);
  for (const r of rows) delete r.i;
  return { list: rows, listing };
}
