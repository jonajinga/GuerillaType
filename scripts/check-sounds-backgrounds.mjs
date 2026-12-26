#!/usr/bin/env node
/* check-sounds-backgrounds: the key sounds and the background pictures
   of plans/options.md, section 10, do what Settings says they do.

   Without a browser (always):
     - the sound list: at least twenty-eight themes made in the browser
       and at least eleven recorded sets, ids unique, every recorded
       set's file on disk, its credit complete (with the site it came
       from), its licence CC0 or CC BY and its fallback a theme made in
       the browser; every file in src/assets/sounds/ belongs to a set;
       the recorded files together well under 1 MB;
     - the pictures: over two hundred, each with a kind, a museum and a
       tone, a wide and a tall AVIF (no JPEG since December 21, 2026) and a thumbnail (a view of a sheet of sixteen since then) of a few
       KB, all on disk and within budget, and nothing else in the
       folder; a picture from the Met, the National Gallery of Art,
       Statens Museum for Kunst or the Rijksmuseum names its own image
       file on that museum's image server;
     - the Space pictures (engine/space-backgrounds.js): forty or more,
       each with its source, its page's id, its image file on that
       source, its credit as given, the date it was fetched, a tone and
       a focus, NASA's credited to NASA or its centers alone; ESA/Webb's
       and ESA/Hubble's CC BY 4.0, NASA's public domain; a wide and a
       tall AVIF each within budget, the thumbnails in a few sheets,
       nothing else in the folder, under 60 MB in all; each listed in
       THIRD-PARTY-NOTICES.md with its credit, page, license and date;
     - a random picture after each run: the sets it offers, each one's
       pictures, and a pick that never repeats the picture showing;
     - a new picture each day (engine/daily-picture.js): who gets one, the
       same picture for the same day, none again within the gap, few days
       changed by new pictures, one for a day the plan does not reach;
       every kind a museum group joins is one the chooser has;
     - every recorded file and every picture is credited in
       THIRD-PARTY-NOTICES.md, with its source page;
     - contrast, worked out with this file's own arithmetic (a copy, so
       a bug in engine/backgrounds.js cannot vouch for itself): for
       every theme and each of the three dimmed choices (None is left
       out on purpose, and moves nothing), the colors contrastPlan() hands
       the page reach 4.5:1 (text) or 3:1 (the cursor, errors, rules)
       against the paper mixed with white and with black at that
       dimming, so over any picture at all; and the dimming offered is
       the dimming used;
     - the service worker does not precache a sound or a picture, and
       src/_headers caches the sound files.

   With BASE_URL (a built site served locally):
     - every made-in-the-browser theme plays after a gesture without an
       error, and no two make the same sound (with Math.random pinned);
     - every sound, made or recorded, is about as loud as the rest
       (rendered offline, its first 100 ms), and Settings has a Play a
       sample button that plays whichever sound is chosen;
     - a recorded set is fetched only when chosen, from this site, once;
       it decodes, and each key plays one cut that starts at its sound;
       when the file cannot be had, the fallback plays, the file is not
       asked for again on each key, and Settings says what happened;
     - a first visit gets the day's picture and stores nothing; nothing is
       asked for it while keys go down; a page that is typed on shows none
       and asks for none, and keeps the day's copy for the next plain page; None and its switch take it away,
       on this page and the next; a chosen picture or a random one ends
       it; with None chosen, no request for backdrop.js or an image; with
       a picture chosen, it shows from this
       site (the wide cut on a computer, the tall one on a phone), the
       body lets it through, and text holds its contrast over it on a
       light, a dark and a built theme, also after a live theme change;
     - no fade with reduced motion, no picture on paper, and switching
       it off in Settings takes it away at once;
     - with a picture and a recorded set on, no new host is contacted;
     - the chooser: Your picture, None and An address above (check-
       look-extras has Your picture), one row of each kind with its
       count, one card in the Tab order, the chosen one marked; no
       thumbnail loads until it is in sight, then only those near the
       view; nothing above the pictures moves as they are drawn; the arrow
       keys move, Enter and Space choose, a focused card shows its
       title and artist; a kind's name opens all of it, with each name
       under its picture; Light, Dark and the search narrow it, title
       matches first; a choice made through the select moves the mark;
     - the chooser and the You page's picker draw quickly, and a credit names each
       museum and its terms;
     - a random picture after each run: off, a run changes nothing; on,
       each run puts on a different picture from the chosen set (dark
       pictures, one kind, any picture over None), saved as the choice,
       with the dimming and blur kept and one picture file fetched;
     - None: data-backdrop-dim="0", the layer at opacity 0, no color
       moved, a halo on the typing text (none on fields and filled
       buttons, none in high contrast mode, none under Medium), and a
       Dimming hint that names None;
     - the Space group: after the museum's kinds and before the covers,
       every picture, nothing of it loaded until it is in the grid's
       view and then a sheet or two; the search finds a picture by an
       object's name and by its telescope; choosing one saves it, fetches
       its one file (the wide cut on a computer, the tall on a phone),
       shows its credit, page and license under the picker, and text
       holds its contrast over it at the default dimming on a light and
       a dark theme; A space picture after a
       run puts one on;
     - Settings and /license/ show the credits.

   Usage: node scripts/check-sounds-backgrounds.mjs
          BASE_URL=http://127.0.0.1:8778 node scripts/check-sounds-backgrounds.mjs */
import { pageModules } from "./lib/page-module.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
/* Since the quiet redesign (plans/quiet.md, decision 3) a row of Settings
   is a name and a value: what it said under the name is kept in
   util/settings-copy.js, where Search reads it, and the guide explains
   the setting. A check of those words reads them there. */
const SAID = (await import(new URL("../src/assets/js/util/settings-copy.js", import.meta.url).href)).controls;
const said = (id) => String((SAID[id] || {}).hint || "").replace(/<[^>]+>/g, "");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

const S = await imp("src/assets/js/engine/sounds.js");
const D = await imp("src/assets/js/engine/daily-picture.js");
const K = await imp("src/assets/js/engine/picture-kinds.js");
const B = await imp("src/assets/js/engine/backgrounds.js");
const themesData = (await imp("src/_data/themes.js")).default;
const notices = fs.readFileSync(path.join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");

/* ---------------- sounds, without a browser ---------------- */
console.log("sounds");
const synth = S.SOUND_THEMES.filter((t) => t.kind === "synth");
const recorded = S.SOUND_THEMES.filter((t) => t.kind === "recorded");
chk(synth.length >= 28, `at least 28 themes made in the browser (${synth.length})`);
chk(recorded.length >= 11, `at least 11 recorded sets (${recorded.length})`);
chk(S.SOUND_THEMES.filter((t) => t.kind === "keyboard").map((t) => t.id).join() === "keyboard" && S.SOUND_THEMES[1].id === "keyboard", "Your keyboard is one sound, right after Off, and is neither made nor recorded")
chk(new Set(S.SOUND_THEMES.map((t) => t.id)).size === S.SOUND_THEMES.length, "sound theme ids are unique");
chk(S.SOUND_THEMES.every((t) => ["off", "keyboard", "synth", "recorded"].includes(t.kind)), "every theme says what kind it is");
const soundDir = path.join(ROOT, "src/assets/sounds");
const soundFiles = fs.readdirSync(soundDir);
let soundBytes = 0;
for (const t of recorded) {
  const rel = t.file.replace(/^\/assets\/sounds\//, "");
  const full = path.join(soundDir, rel);
  const exists = t.file.startsWith("/assets/sounds/") && fs.existsSync(full);
  chk(exists, `${t.id}: its file is served from this site (${t.file})`);
  if (exists) soundBytes += fs.statSync(full).size;
  chk(/-\d+\.mp3$/.test(rel), `${t.id}: the file name carries a version number`, rel);
  chk(Array.isArray(t.clips) && t.clips.length >= 4 && t.clips.every(([a, d]) => a >= 0 && d > 0.03 && d <= 0.2), `${t.id}: at least four cuts, each 30 to 200 ms`);
  const c = t.credit || {};
  chk(!!(c.by && c.site && c.title && /^https:\/\//.test(c.url) && /^https:\/\/creativecommons\.org\//.test(c.licenseUrl)), `${t.id}: credit names author, site, title, source and licence link`);
  chk(c.license === "CC0" || /^CC BY \d\.\d$/.test(c.license), `${t.id}: licence is CC0 or CC BY (${c.license})`);
  chk(synth.some((s) => s.id === t.fallback), `${t.id}: falls back to a theme made in the browser (${t.fallback})`);
  chk(notices.includes("`" + rel + "`") && notices.includes(c.url) && notices.includes(c.by), `${t.id}: THIRD-PARTY-NOTICES.md lists ${rel} with its source and author`);
}
chk(soundFiles.every((f) => recorded.some((t) => t.file === "/assets/sounds/" + f)), "every file in src/assets/sounds belongs to a recorded set", soundFiles.join(" "));
chk(soundBytes > 0 && soundBytes < 300 * 1024, `the recorded files total well under 1 MB (${(soundBytes / 1024).toFixed(0)} KB)`);

/* ---------------- pictures, without a browser ---------------- */
console.log("background pictures");
const N = B.BACKGROUNDS.length;
chk(N >= 200 && N <= 320, `over two hundred pictures (${N})`);
chk(new Set(B.BACKGROUNDS.map((b) => b.id)).size === N, "picture ids are unique");
const groupIds = new Set(B.BACKGROUND_GROUPS.map((g) => g.id));
const badRows = B.BACKGROUNDS.filter((b) => !groupIds.has(b.group) || !(b.source in B.SOURCES) || !["light", "dark"].includes(b.tone)
  || !/^[a-z0-9-]+$/.test(b.id) || !(b.v >= 1) || !Array.isArray(b.trim) || b.trim.length !== 4 || !Array.isArray(b.focus)
  || (b.source === "met" && !/^https:\/\/images\.metmuseum\.org\//.test(b.img || "")) || (b.source === "met" && !/^\d+$/.test(b.ref))
  || (b.source === "nga" && (!/^https:\/\/api\.nga\.gov\/iiif\/[0-9a-f-]{36}\/full\//.test(b.img || "") || !/^\d+$/.test(b.ref)))
  || (b.source === "smk" && (!/^https:\/\/iip\.smk\.dk\/iiif\/jp2\//.test(b.img || "") || !/^[A-Za-z0-9-]+$/.test(b.ref)))
  || (b.source === "rijks" && (!/^https:\/\/iiif\.micr\.io\/[A-Za-z0-9]+\/full\//.test(b.img || "") || !/^[A-Z]+(-[A-Z0-9]+)+$/.test(b.ref))));
chk(badRows.length === 0, "every picture has a kind, a museum, a tone, a version, a trim and a focus (and a picture from the Met, the National Gallery, SMK or the Rijksmuseum its museum's image file)", badRows.map((b) => b.id).join(" "));
const perGroup = B.BACKGROUND_GROUPS.map((g) => [g.id, B.BACKGROUNDS.filter((b) => b.group === g.id).length]);
chk(perGroup.every(([, n]) => n >= 4), "every kind holds at least four pictures", perGroup.map(([g, n]) => `${g} ${n}`).join(", "));
const tones = { light: B.BACKGROUNDS.filter((b) => b.tone === "light").length, dark: B.BACKGROUNDS.filter((b) => b.tone === "dark").length };
chk(tones.light >= 10 && tones.dark >= 10, `light and dark pictures both (${tones.light} light, ${tones.dark} dark)`);
chk(Object.keys(B.SOURCES).every((k) => B.BACKGROUNDS.some((b) => b.source === k)), "every museum listed gives at least one picture");
const imgDir = path.join(ROOT, "src/assets/img/backgrounds");
const imgFiles = fs.readdirSync(imgDir).filter((f) => f !== "sheets").concat(fs.readdirSync(path.join(imgDir, "sheets")).map((f) => "sheets/" + f));
/* A thumbnail is a view of a sheet of sixteen (engine/backgrounds.js,
   thumbOf): its budget is the sheet's. */
const BUDGET = { wideAvif: 160, tallAvif: 120, thumb: 120 };
const sheetText = new Map();
const sheetHas = (file, view) => {
  if (!sheetText.has(file)) sheetText.set(file, fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");
  return sheetText.get(file).includes(`<view id="${view}" `);
};
const expected = new Set();
let imgBytes = 0, thumbBytes = 0, sizeFails = [], noticeFails = [];
for (const b of B.BACKGROUNDS) {
  const f = B.backgroundFiles(b);
  chk(Object.keys(f).join() === "wideAvif,tallAvif,thumb", `${b.id}: a wide and a tall AVIF and a thumbnail, and no JPEG`);
  for (const [k, url] of Object.entries(f)) {
    const [name, view] = url.replace(/^\/assets\/img\/backgrounds\//, "").split("#");
    if (k === "thumb" && !(name.startsWith("sheets/") && view === `${b.id}-${b.v}`)) { sizeFails.push(`${b.id}: its thumbnail is not a view of a sheet (${url})`); continue; }
    const counted = expected.has(name);
    expected.add(name);
    const full = path.join(imgDir, name);
    if (!fs.existsSync(full)) { sizeFails.push(`${name} missing`); continue; }
    if (k === "thumb" && !sheetHas(full, view)) { sizeFails.push(`${name} has no view ${view}`); continue; }
    const kb = fs.statSync(full).size / 1024;
    if (!counted) imgBytes += kb;
    if (k === "thumb" && !counted) thumbBytes += kb;
    if (kb > BUDGET[k]) sizeFails.push(`${name} ${kb.toFixed(0)} KB > ${BUDGET[k]}`);
  }
  if (!(notices.includes(`\`${b.id}-${b.v}-*\``) && notices.includes(`\`sheets/*.svg#${b.id}-${b.v}\``) && notices.includes(B.museumPage(b) + " "))) noticeFails.push(b.id);
  chk(b.year && !/[\u2013\u2014]/.test(b.title + b.artist + b.year), `${b.id}: title, artist and date have no dash`);
}
chk(sizeFails.length === 0, `every file is on disk and within its budget (wide AVIF ${BUDGET.wideAvif} KB, tall ${BUDGET.tallAvif}, a sheet of thumbnails ${BUDGET.thumb}), and each thumbnail is a view of its sheet`, sizeFails.slice(0, 6).join("; "));
chk(noticeFails.length === 0, "THIRD-PARTY-NOTICES.md lists every picture's files, thumbnail and museum page", noticeFails.join(" "));
chk(imgFiles.every((f) => expected.has(f)), "nothing else in src/assets/img/backgrounds", imgFiles.filter((f) => !expected.has(f)).join(" "));
chk(thumbBytes / N < 8, `the thumbnails are a few KB each (${(thumbBytes / N).toFixed(1)} KB on average)`);
console.log(`  (pictures: ${(imgBytes / 1024).toFixed(2)} MB in all, ${(thumbBytes / 1024).toFixed(2)} MB of it thumbnails; a visitor downloads one picture file)`);

/* ---------------- the covers as backgrounds, without a browser ---------------- */
/* Every cover on the site can be the background (the owner's decision
   of 8 November 2026). check-covers.mjs holds the covers themselves and
   their lists; this holds the background's side of them. */
console.log("covers as backgrounds");
const coverRec = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/lib/covers.json"), "utf8"));
const coverKeys = Object.entries(coverRec.images).filter(([, r]) => r.avif && r.cell).map(([k]) => k);
{
  chk(B.isCoverBackground("cover:a-a-milne_winnie-the-pooh") && !B.isCoverBackground("cover:") && !B.isCoverBackground("cover:../x") && !B.isCoverBackground("twilight") && B.coverKeyOf("cover:aesop-winter-i001") === "aesop-winter-i001",
    'a cover is chosen as "cover:<key>", and nothing else reads as one');
  chk(!coverKeys.some((k) => B.backgroundById(k) || B.backgroundById(B.coverBackgroundId(k))), "no cover key is also a museum picture's id");
  const k = coverKeys.find((x) => coverRec.images[x].source === "Standard Ebooks");
  const r = coverRec.images[k];
  chk(B.coverFile(k, r.v) === r.avif, "a cover background is its page's own AVIF", `${B.coverFile(k, r.v)} ${r.avif}`);
  const c = B.coverCredit({ key: k, title: "T", work: r.work, picTitle: r.picture.title, artist: r.picture.artist, year: r.picture.year });
  chk(c.join("").includes(r.picture.artist) && c.join("").includes("CC0") && c[2] === r.edition, "a Standard Ebooks cover's credit names its painting, its artist and CC0, and links its edition", c.join(" | "));
  const a = coverKeys.find((x) => /^aesop-winter-/.test(x));
  const ca = a ? B.coverCredit({ key: a, picTitle: coverRec.images[a].picture.title, artist: "Milo Winter", year: "1919" }) : [];
  chk(!!a && ca[2] === coverRec.images[a].edition && /public domain/.test(ca[3]) && ca[1] === "The Aesop for Children", "a fable picture's credit names its artist and links the scanned book", ca.join(" | "));
  /* Over a cover, the text colors are worked out as over any museum
     picture: for a picture that may hold anything from white to black. */
  const ext = B.pictureExtremes(null, { brightness: 100, saturation: 100 });
  chk(ext[0].join() === "255,255,255" && ext[1].join() === "0,0,0", "the contrast plan over a cover assumes white and black, as over a museum picture");
}

/* ---------------- the Space pictures, without a browser ---------------- */
/* The owner's request of 8 November 2026: "Add NASA and James Webb
   telescope images as background image options". */
console.log("space pictures");
const SP = await imp("src/assets/js/engine/space-backgrounds.js");
const SN = SP.SPACE_BACKGROUNDS.length;
{
  const L = SP.SPACE_BACKGROUNDS;
  chk(SN >= 40 && SN <= 220, `a Space group of forty to two hundred and twenty pictures (${SN})`);
  chk(new Set(L.map((b) => b.id)).size === SN && !L.some((b) => B.BACKGROUNDS.some((m) => m.id === b.id)), "Space ids are unique, and none is a museum picture's");
  chk(L.every((b) => B.backgroundById(b.id) === b && B.isSpaceBackground(b) && !B.isSpaceBackground(B.BACKGROUNDS[0])), "a Space picture is found by its id, as a museum picture is");
  const hosts = { webb: /^https:\/\/cdn\.esawebb\.org\/archives\/images\//, hubble: /^https:\/\/cdn\.esahubble\.org\/archives\/images\//, nasa: /^https:\/\/images-assets\.nasa\.gov\/image\// };
  const refs = { webb: /^[A-Za-z0-9_-]+$/, hubble: /^[a-z0-9]+$/, nasa: /^[A-Za-z0-9_-]+$/ };
  /* NASA's own pictures only: credited to NASA or one of its centers alone. */
  const nasaCredit = /^NASA(\/(JPL|JPL-Caltech|GSFC|Goddard|JSC|SDO))*$/;
  const bad = L.filter((b) => !/^(webb|hubble|nasa)-[a-z0-9-]+$/.test(b.id) || !b.id.startsWith(b.source + "-") || !(b.source in SP.SPACE_SOURCES)
    || !refs[b.source].test(b.ref) || !hosts[b.source].test(b.img) || !/^\d{4}-\d{2}-\d{2}$/.test(b.fetched) || !["light", "dark"].includes(b.tone)
    || !(b.v >= 1) || !Array.isArray(b.focus) || b.focus.length !== 2 || b.focus.some((v) => !(v >= 0 && v <= 1))
    || !b.title || !b.sourceTitle || !b.credit || b.credit !== b.credit.trim() || /[\u2013\u2014]/.test(b.title + b.object)
    || (b.source === "nasa" && !nasaCredit.test(b.credit)));
  chk(bad.length === 0, "every Space picture has a title (no dash), its source's title, a credit, a source, its page's id, its image file on that source, the date it was fetched, a tone, a version and a focus; NASA's are credited to NASA or its centers alone", bad.map((b) => b.id).join(" "));
  chk(SP.SPACE_SOURCES.webb.license === "CC BY 4.0" && SP.SPACE_SOURCES.hubble.license === "CC BY 4.0" && SP.SPACE_SOURCES.webb.licenseUrl === "https://creativecommons.org/licenses/by/4.0/" && SP.SPACE_SOURCES.hubble.licenseUrl === SP.SPACE_SOURCES.webb.licenseUrl && /public domain/.test(SP.SPACE_SOURCES.nasa.license),
    "ESA/Webb's and ESA/Hubble's pictures are CC BY 4.0, with the license's address; NASA's are public domain");
  chk(Object.keys(SP.SPACE_SOURCES).every((k) => L.some((b) => b.source === k)), `every source gives at least one picture (${Object.keys(SP.SPACE_SOURCES).map((k) => `${k} ${L.filter((b) => b.source === k).length}`).join(", ")})`);
  const tonesS = { light: L.filter((b) => b.tone === "light").length, dark: L.filter((b) => b.tone === "dark").length };
  console.log(`  (space: ${tonesS.dark} dark, ${tonesS.light} light)`);
  /* The files: a wide and a tall AVIF each, and the sheets. */
  const dir = path.join(ROOT, "src/assets/img/space");
  const SBUDGET = { wideAvif: 400, tallAvif: 200 };
  const expected = new Set(["sheets"]);
  let bytes = 0;
  const sizeFails = [], noticeFails = [];
  for (const b of L) {
    const f = B.backgroundFiles(b);
    if (Object.keys(f).join() !== "wideAvif,tallAvif") sizeFails.push(`${b.id}: ${Object.keys(f).join()}`);
    for (const [k, url] of Object.entries(f)) {
      const name = url.replace(/^\/assets\/img\/space\//, "");
      expected.add(name);
      const full = path.join(dir, name);
      if (!fs.existsSync(full)) { sizeFails.push(`${name} missing`); continue; }
      const kb = fs.statSync(full).size / 1024;
      bytes += kb;
      if (kb > SBUDGET[k]) sizeFails.push(`${name} ${kb.toFixed(0)} KB > ${SBUDGET[k]}`);
    }
    const t = SP.spaceThumb(b);
    if (!t || !SP.SPACE_SHEETS.some((n) => t.url === `/assets/img/space/sheets/${n}.webp`)) sizeFails.push(`${b.id}: no thumbnail cell`);
    const row = notices.split("\n").find((l) => l.includes(`\`${b.id}-${b.v}-*\``)) || "";
    if (!(row.includes(SP.spacePage(b) + " ") && row.includes(b.credit.replace(/\|/g, "\\|")) && row.includes(b.fetched) && row.includes(SP.SPACE_SOURCES[b.source].license))) noticeFails.push(b.id);
  }
  chk(sizeFails.length === 0, `every Space picture is a wide and a tall AVIF, on disk and within budget (wide ${SBUDGET.wideAvif} KB, tall ${SBUDGET.tallAvif}), with a thumbnail cell in a sheet`, sizeFails.slice(0, 6).join("; "));
  const files = fs.readdirSync(dir);
  chk(files.every((f) => expected.has(f)), "nothing else in src/assets/img/space", files.filter((f) => !expected.has(f)).join(" "));
  const plan = SP.spaceSheetPlan(SN);
  const sheetFiles = fs.readdirSync(path.join(dir, "sheets"));
  let sheetBytes = 0;
  for (const f of sheetFiles) sheetBytes += fs.statSync(path.join(dir, "sheets", f)).size / 1024;
  chk(SP.SPACE_SHEETS.length === plan.length && sheetFiles.length === plan.length && SP.SPACE_SHEETS.every((n) => sheetFiles.includes(n + ".webp")) && sheetBytes / plan.length < 300,
    `the thumbnails are ${plan.length} sheets of up to forty, nothing else, under 300 KB each (${(sheetBytes / plan.length).toFixed(0)} KB on average)`, sheetFiles.join(" "));
  chk(noticeFails.length === 0, "THIRD-PARTY-NOTICES.md lists every Space picture's files with its credit as given, its page, its license and the date it was fetched", noticeFails.join(" "));
  chk(bytes + sheetBytes < 60 * 1024, `the Space pictures stay under 60 MB (${((bytes + sheetBytes) / 1024).toFixed(1)} MB)`);
  console.log(`  (space pictures: ${((bytes + sheetBytes) / 1024).toFixed(2)} MB in ${SN * 2 + plan.length} files; a visitor downloads one picture file)`);
}

/* ---------------- a random picture after each run, without a browser ---------------- */
console.log("a random picture after each run");
{
  const sets = [...B.RANDOM_BACKGROUND_SETS.map((r) => r.id), ...B.BACKGROUND_GROUPS.map((g) => B.randomKindValue(g.id))];
  chk(JSON.stringify(B.RANDOM_BACKGROUND_SETS.map((r) => r.id)) === JSON.stringify(["off", "any", "light", "dark", "space", "covers", "everything"]), "the sets are Off, Any picture, A light picture, A dark picture, A space picture, A cover and Any picture or cover, then each kind");
  chk(B.randomBackgroundPool("space", coverKeys).length === SN && B.randomBackgroundPool("space").every((b) => B.isSpaceBackground(b)) && !B.randomBackgroundPool("any", coverKeys).some((b) => B.isSpaceBackground(b)) && !B.randomBackgroundPool("everything", coverKeys).some((b) => B.isSpaceBackground(b)),
    "A space picture holds every Space picture, and Any picture, Light, Dark and Any picture or cover keep to the museum's pictures (and the covers)");
  chk(B.randomBackgroundSet(undefined) === "off" && B.randomBackgroundSet("kind:nowhere") === "off" && B.randomBackgroundSet("sepia") === "off" && B.randomBackgroundSet("kind:water") === "kind:water", "an unknown value counts as off");
  chk(B.randomBackgroundPool("off").length === 0 && B.pickRandomBackground("off", "") === null, "off picks nothing");
  chk(B.randomBackgroundPool("any", coverKeys).length === N && B.randomBackgroundPool("light", coverKeys).length === tones.light && B.randomBackgroundPool("dark", coverKeys).length === tones.dark, "Any holds every museum picture and no cover, Light and Dark the pictures of that tone");
  chk(coverKeys.length > 1000 && B.randomBackgroundPool("covers", coverKeys).length === coverKeys.length && B.randomBackgroundPool("covers", coverKeys).every((b) => B.isCoverBackground(b.id))
    && B.randomBackgroundPool("everything", coverKeys).length === N + coverKeys.length && B.randomBackgroundPool("covers").length === 0,
    `A cover holds every cover on the site (${coverKeys.length}), Any picture or cover the pictures and the covers, and a set of covers holds nothing until their list has loaded`);
  const empty = sets.filter((v) => v !== "off" && B.randomBackgroundPool(v, coverKeys).length < 2);
  chk(empty.length === 0, "every set offers at least two pictures, so a run can always change the picture", empty.join(" "));
  let wrong = 0, repeats = 0;
  for (const v of sets.filter((x) => x !== "off")) {
    const pool = new Set(B.randomBackgroundPool(v, coverKeys).map((b) => b.id));
    let cur = [...pool][0];
    for (let k = 0; k < 40; k++) {
      const next = B.pickRandomBackground(v, cur, Math.random, coverKeys);
      if (!next || !pool.has(next.id)) wrong++;
      else if (next.id === cur) repeats++;
      cur = next ? next.id : cur;
    }
  }
  chk(wrong === 0 && repeats === 0, "a pick always comes from the set and is never the picture showing", `${wrong} outside, ${repeats} repeats`);
  const first = B.pickRandomBackground("any", "", () => 0), last = B.pickRandomBackground("any", "", () => 0.9999);
  chk(first && last && first.id === B.BACKGROUNDS[0].id && last.id === B.BACKGROUNDS[N - 1].id, "the pick reaches both ends of the list");
  const prof = fs.readFileSync(path.join(ROOT, "src/assets/js/profiles.js"), "utf8");
  chk(/randomBackground: "off"/.test(prof), "a new profile starts with it off");
  /* It travels like any shared setting: in a settings file, and by sync
     (field by field, last change wins), not kept to one device. */
  const P = await imp("src/assets/js/profiles.js");
  const M = await imp("src/assets/js/sync/merge.js");
  const file = P.settingsFile({ settings: {}, preferences: { randomBackground: "kind:night" } });
  chk(file.preferences.randomBackground === "kind:night", "a settings file carries it");
  chk(!M.DEVICE_PREFERENCES.includes("randomBackground"), "sync carries it to the profile's other devices");
  const sp = fs.readFileSync(path.join(ROOT, "src/assets/js/util/settings-meta.js"), "utf8");
  chk(/"pref-randomBackground": "off"/.test(sp) && /"pref-randomBackground": "[^"]*random[^"]*"/.test(sp), "Settings knows its default (for Reset) and its search words");
}

/* ---------------- a new picture each day, without a browser ---------------- */
console.log("a new picture each day");
{
  const cases = [
    ["never chosen", {}, true], ["no preferences at all", undefined, true], ["random after each run off", { randomBackground: "off" }, true],
    ["None", { background: "" }, false], ["a picture", { background: B.BACKGROUNDS[0].id }, false], ["a library picture", { background: "pic:a-1" }, false],
    ["random after each run", { randomBackground: "any" }, false], ["the switch on over None", { background: "", dailyPicture: true }, true],
    ["the switch off, nothing chosen", { dailyPicture: false }, false],
  ];
  const wrong = cases.filter(([, p, want]) => D.dailyOn(p) !== want).map(([n]) => n);
  chk(wrong.length === 0, "who gets one: a person who never chose a picture, None or a random one, and otherwise what the switch says", wrong.join(", "));
  /* A new game or typed page says so in its front matter, or the day's
     picture would stand behind it. */
  const src = path.join(ROOT, "src"), typedPages = ["index.njk", "practice.njk", "picture-story.njk", "dispatcher.njk", "bridge.njk", "together.njk", "course-unit.njk", "first-keys.njk", ...fs.readdirSync(path.join(src, "practice")).filter((n) => n.endsWith(".njk")).map((n) => `practice/${n}`)];
  const silent = typedPages.filter((n) => !/^\s*typed: true,?$/m.test(fs.readFileSync(path.join(src, n), "utf8").split("\n---")[0]));
  chk(typedPages.length > 10 && silent.length === 0, "every page a test, a game or a race is typed on says so (typed: true)", silent.join(", "));
  const names = Array.from({ length: 300 }, (_, i) => `picture-${i}-1`);
  const from = D.FIRST_DAY + 40, plan = D.dayPlan(names, from, 200), later = D.dayPlan(names, from + 30, 170);
  chk(plan.length === 200 && plan.every((n) => names.includes(n)) && JSON.stringify(plan.slice(30)) === JSON.stringify(later) && D.pickOfDay(names, from) === D.pickOfDay([...names].reverse(), from),
    "the same day gives the same picture, from whichever day a plan is built and in whatever order the list is");
  const near = (list, gap) => list.filter((n, i) => list.slice(Math.max(0, i - gap), i).includes(n)).length;
  const short = names.slice(0, 10);
  chk(near(D.dayPlan(names, D.FIRST_DAY, 400), 120) === 0 && near(D.dayPlan(short, D.FIRST_DAY, 60), 5) === 0, "no picture comes back within 120 days, or within half a short list");
  const rare = new Set(names.slice(0, 120)), mixed = D.dayPlan(names, D.FIRST_DAY, 400, 120, rare), old = mixed.map((n) => rare.has(n));
  chk(old.some(Boolean) && old.every((x, i) => !x || !old.slice(Math.max(0, i - 4), i).some(Boolean)), "an early photograph comes at most one day in any five, however many there are");
  const more = D.dayPlan([...names, ...Array.from({ length: 6 }, (_, i) => `new-${i}-1`)], D.FIRST_DAY, 90);
  const changed = D.dayPlan(names, D.FIRST_DAY, 90).filter((n, i) => more[i] !== n).length;
  chk(changed <= 9, "two percent more pictures change few days", `${changed} of 90`);
  const pl = { from, days: plan.slice(0, 90) };
  chk(D.fromPlan(pl, from) === plan[0] && D.fromPlan(pl, from + 89) === plan[89] && [from + 90, from + 1000, from - 1, from - 500].every((d) => pl.days.includes(D.fromPlan(pl, d))) && D.fromPlan({ from, days: [] }, from) === "" && D.pickOfDay([], from) === "",
    "a day the plan does not reach still takes one from it, and an empty plan none");
  const ids = new Set(K.PICTURE_KINDS.map((k) => k.id));
  const lost = B.BACKGROUND_GROUPS.filter((g) => !ids.has(K.MUSEUM_KINDS[g.id])).map((g) => g.id);
  chk(lost.length === 0 && Object.values(K.MUSEUM_KINDS).every((k) => ids.has(k)), "every museum group joins a kind the chooser has", lost.join(" "));
}

/* ---------------- contrast, without a browser ---------------- */
console.log("contrast over any picture");
function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function L(c) { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function cr(a, b) { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
const over = (pic, paper, dim) => pic.map((v, i) => dim * paper[i] + (1 - dim) * v);
const NEED = [["fg-0", 4.5], ["fg-1", 4.5], ["fg-2", 4.5], ["fg-3", 4.5], ["accent", 3], ["bad", 3], ["good", 3], ["warn", 3], ["focus", 3], ["rule", 3], ["secondary", 3]];
/* worst: the least ratio of any checked color over white or black at this dimming. */
function worstRatio(tok, dim) {
  const paper = rgb(tok["bg-0"]);
  const backs = [over([255, 255, 255], paper, dim), over([0, 0, 0], paper, dim), paper];
  let worst = Infinity, which = "";
  for (const [k, min] of NEED) for (const back of backs) {
    const r = cr(rgb(tok[k]), back) / min;
    if (r < worst) { worst = r; which = `${k} ${tok[k]} at ${(r * min).toFixed(2)}:1, needs ${min}`; }
  }
  return { ok: worst >= 1, which };
}
chk(JSON.stringify(B.CHECKED_TOKENS) === JSON.stringify(NEED), "the plan checks the colors and ratios check-themes.mjs holds the paper to");
/* The three dimmed choices only. None (a dimming of 0) is left out on
   purpose: with nothing over the picture no color can keep its ratio
   over every picture, so None moves no color and gives the words a thin
   edge instead, which the browser half checks is there. */
const DIMMED = B.DIM_LEVELS.filter((d) => d.value > 0);
let planFails = [], raised = [], moved = 0, total = 0;
for (const t of themesData.rows) {
  const tok = themesData.expand(t);
  for (const lvl of DIMMED) {
    const plan = B.contrastPlan(tok, lvl.value);
    const used = { ...tok, ...plan.overrides };
    const w = worstRatio(used, plan.dim);
    if (!w.ok) planFails.push(`${t.id}@${lvl.id}: ${w.which}`);
    if (plan.dim !== lvl.value) raised.push(`${t.id}@${lvl.id}=${plan.dim}`);
    moved += Object.keys(plan.overrides).length; total += NEED.length;
    /* Only colors that needed it moved, and only away from the paper. */
    for (const [k, v] of Object.entries(plan.overrides)) {
      const paper = L(rgb(tok["bg-0"]));
      const before = Math.abs(L(rgb(tok[k])) - paper), after = Math.abs(L(rgb(v)) - paper);
      if (after < before) planFails.push(`${t.id}@${lvl.id}: ${k} moved toward the paper`);
    }
  }
}
chk(planFails.length === 0, `every theme at every dimmed choice keeps every color readable over any picture (${themesData.rows.length} themes x ${DIMMED.length} dimmings; None is left out on purpose)`, planFails.slice(0, 4).join("; "));
chk(raised.length === 0, "no theme needs more dimming than the one chosen", raised.slice(0, 6).join(" "));
console.log(`  (${moved} of ${total} theme colors moved a little; the rest pass as they are)`);
chk(DIMMED.length === 3 && DIMMED.every((d) => d.value >= 0.8 && d.value < 1), "the three dimmed choices sit between 80 and 100 percent", DIMMED.map((d) => `${d.id} ${d.value}`).join(", "));
const none = B.DIM_LEVELS.find((d) => d.id === "none");
chk(!!none && none.value === 0 && B.DIM_LEVELS[B.DIM_LEVELS.length - 1] === none, "None is exactly 0, listed after Light");
chk(B.DEFAULT_DIM === "medium", "Medium is the default");
{
  const tok = themesData.expand(themesData.rows[0]);
  const p0 = B.contrastPlan(tok, 0);
  chk(p0.dim === 0 && Object.keys(p0.overrides).length === 0, "under None the plan raises nothing and moves no color", JSON.stringify(p0));
}
chk(B.DEFAULT_BLUR === "off", "blur starts off");

/* ---------------- offline and caching ---------------- */
console.log("offline and caching");
const sw = fs.readFileSync(path.join(ROOT, "src/sw.njk"), "utf8");
const shell = (sw.match(/const SHELL_URLS = \[([\s\S]*?)\];/) || [, ""])[1];
chk(shell && !/sounds|backgrounds|backdrop/.test(shell), "the service worker precaches no sound, picture or backdrop.js");
const headers = fs.readFileSync(path.join(ROOT, "src/_headers"), "utf8");
chk(/\/assets\/sounds\/\*\s*\n\s*Cache-Control: public, max-age=31536000, immutable/.test(headers), "src/_headers caches /assets/sounds/ for a year");
chk(/\/assets\/img\/\*\s*\n\s*Cache-Control: public, max-age=31536000, immutable/.test(headers), "src/_headers caches /assets/img/ (the pictures) for a year");

/* ---------------- in the browser ---------------- */
if (!BASE) {
  console.log("  (no BASE_URL: the browser checks were skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const origin = new URL(BASE).origin;

  /* Counts every audio node a page makes, and what each recorded cut
     looks like as it starts. Installed before any script runs. */
  const AUDIO_SPY = () => {
    const spy = window.__audio = { osc: 0, buf: 0, log: [], cuts: [] };
    const BA = (window.BaseAudioContext || window.AudioContext).prototype;
    const wrap = (name, fn) => { const o = BA[name]; BA[name] = function (...a) { const n = o.apply(this, a); fn(n, a); return n; }; };
    wrap("createOscillator", (n) => { spy.osc++; spy.log.push("osc"); const set = n.frequency.setValueAtTime.bind(n.frequency); n.frequency.setValueAtTime = (v, t) => { spy.log.push(`${n.type}:${Math.round(v)}`); return set(v, t); }; });
    wrap("createBufferSource", (n) => { spy.buf++; spy.log.push("buf"); });
    wrap("createBiquadFilter", (n) => { spy.log.push("filter"); });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) {
      const b = this.buffer;
      if (b && b.duration > 0.02 && b.numberOfChannels === 1 && b.length < b.sampleRate) {
        const d = b.getChannelData(0); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
        let i = 0; while (i < d.length && Math.abs(d[i]) < peak * 0.1) i++;
        spy.cuts.push({ dur: b.duration, onsetMs: (i / b.sampleRate) * 1000, peak });
      }
      return start.apply(this, a);
    };
  };

  async function fresh(viewport = { width: 1280, height: 900 }) {
    const context = await browser.newContext({ viewport });
    await context.addInitScript(AUDIO_SPY);
    await pageModules(context);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const requests = [];
    page.on("request", (r) => requests.push(r.url()));
    return { context, page, errors, requests };
  }
  async function setPrefs(page, prefs) {
    if (!page.url().startsWith(origin)) await page.goto(BASE + "/privacy/");
    await page.evaluate(async (p) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((prof) => { prof.preferences = prof.preferences || {}; Object.assign(prof.preferences, p); return prof; });
    }, prefs);
  }
  /* Settings is ready when its controls are wired: the line-width
     readout has its text, and so has the changed count where the page
     wires its controls after load. */
  const settled = (page) => page.waitForFunction(() => {
    const c = document.getElementById("settings-shell");
    return (document.getElementById("pref-maxLineWidth-out") || {}).textContent && (!c || c.hasAttribute("data-mounted"));
  }, null, { timeout: 15000 }).catch(() => {});

  /* The build's data host, if it has one, and then the library's pictures. */
  let DATA = "", LIB = [];
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(BASE + "/privacy/");
    DATA = await page.evaluate(() => (document.querySelector('meta[name="gt-data"]') || { content: "" }).content);
    if (DATA) LIB = (await (await fetch(BASE + "/data/pictures.json")).json()).pictures;
    await context.close();
  }
  const libId = (p) => `pic:${p.id}-${p.v}`;
  /* The chooser's kinds, worked out here: the library's pictures and the
     museum's take turns, then Space, then the covers. */
  const coverChoices = await (await fetch(BASE + "/data/cover-backgrounds.json")).json();
  const inTurns = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean);
  const KINDS = [
    ...K.PICTURE_KINDS.map((k) => ({ ...k, items: inTurns(
      LIB.filter((p) => p.g === k.id).map((p) => ({ id: libId(p), title: p.t, tone: p.tone })),
      B.BACKGROUNDS.filter((b) => K.MUSEUM_KINDS[b.group] === k.id)) })),
    { ...SP.SPACE_GROUP, items: SP.SPACE_BACKGROUNDS },
    ...B.COVER_GROUPS.map((g) => ({ ...g, cover: true, items: coverChoices.items.filter((r) => r[2] === g.id).map((r) => ({ id: B.coverBackgroundId(r[0]), title: r[3] })) })),
  ].filter((k) => k.items.length);
  const plural = (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "picture" : "pictures"}`;
  const ready = (page) => page.waitForFunction((n) => document.querySelectorAll("#bg-grid .bg-grid__open").length === n, KINDS.length, { timeout: 15000 }).catch(() => {});
  /* The first view: each row's kind, count and cards. */
  const rows = (page) => page.evaluate(() => [...document.querySelectorAll("#bg-grid .bg-grid__open")].map((b) => ({
    kind: b.dataset.kind, count: b.querySelector(".bg-grid__count").textContent,
    ids: [...b.closest("h4").nextElementSibling.querySelectorAll(".bg-card")].map((c) => c.dataset.backgroundId),
    tones: [...b.closest("h4").nextElementSibling.querySelectorAll(".bg-card:not(.bg-card--cover)")].map((c) => c.dataset.tone),
  })));
  const cardIds = (page) => page.evaluate(() => [...document.querySelectorAll("#bg-grid .bg-card")].map((c) => c.dataset.backgroundId));
  /* Every card of a long list, drawn by End on its first. */
  const drawAll = async (page) => { await page.focus("#bg-grid .bg-card__pick[tabindex='0']"); await page.keyboard.press("End"); };
  const openKind = async (page, id) => { await page.selectOption("#bg-grid-kind", id); };
  const prefsOf = (page) => page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return (m.getActive() || {}).preferences || {}; });

  /* ---- made in the browser: every theme plays, and each is its own ---- */
  console.log("sounds in the browser");
  {
    const { context, page, errors } = await fresh();
    await page.goto(BASE + "/privacy/");
    await page.mouse.click(5, 300); // a gesture, so the page may make sound
    const r = await page.evaluate(async () => {
      const S = await import("/assets/js/engine/sounds.js");
      const real = Math.random; Math.random = () => 0.37;
      const out = { themes: {}, threw: null };
      try {
        for (const t of S.SOUND_THEMES.filter((x) => x.kind === "synth")) {
          window.__audio.log = []; const before = window.__audio.osc + window.__audio.buf;
          S.setSoundPrefs({ theme: t.id, volume: 0.5, errorSound: "thud" });
          S.playKey();
          out.themes[t.id] = { nodes: window.__audio.osc + window.__audio.buf - before, sig: window.__audio.log.join(",") };
        }
        S.setSoundPrefs({ theme: "click" }); S.playMistake(); S.playFinish(); S.playTimeWarning();
      } catch (e) { out.threw = String(e); }
      Math.random = real;
      return out;
    });
    chk(r.threw === null, "every theme made in the browser plays without an error", r.threw || "");
    const silent = Object.entries(r.themes).filter(([, v]) => v.nodes < 1).map(([k]) => k);
    chk(silent.length === 0, `every theme made in the browser makes a sound (${Object.keys(r.themes).length})`, silent.join(" "));
    const sigs = new Map();
    for (const [id, v] of Object.entries(r.themes)) { const prev = sigs.get(v.sig); if (prev) sigs.set(v.sig, prev + " = " + id); else sigs.set(v.sig, id); }
    const same = [...sigs.values()].filter((v) => v.includes("="));
    chk(same.length === 0, "no two themes make the same sound", same.join("; "));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- every sound about as loud as the rest ---- */
  {
    const { context, page } = await fresh();
    await page.goto(BASE + "/privacy/");
    await page.mouse.click(5, 300);
    const r = await page.evaluate(async () => {
      /* Each sound into an offline context of its own, the noise from a
         seeded generator so a hiss is a hiss and not a flat line. */
      let made = [];
      window.AudioContext = function () { const c = new OfflineAudioContext(1, 44100 * 0.6, 44100); made.push(c); return c; };
      const list = (await import("/assets/js/engine/sounds.js")).SOUND_THEMES.filter((t) => t.kind !== "off");
      const out = {};
      let n = 0;
      /* Six strokes of each, every one in a context of its own, and
         their mean: a recorded set plays a different cut each time, and
         some themes pick a note at random. */
      const real = Math.random;
      { let s = 12345 >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
      for (const t of list) {
        let total = 0;
        for (let k = 0; k < 6; k++) {
          const S = await import(`/assets/js/engine/sounds.js?loud=${n++}`);
          if (t.kind === "recorded") await S.loadSoundSet(t.id);
          S.setSoundPrefs({ theme: t.id, volume: 1 });
          made = [];
          S.playKey();
          if (!made[0]) continue;
          const d = (await made[0].startRendering()).getChannelData(0);
          let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v));
          let on = 0; while (on < d.length && Math.abs(d[on]) < pk * 0.1) on++;
          let sum = 0; const len = Math.floor(0.1 * 44100);
          for (let i = on; i < on + len && i < d.length; i++) sum += d[i] * d[i];
          total += Math.sqrt(sum / len);
        }
        out[t.id] = total / 6;
      }
      Math.random = real;
      return out;
    });
    const off = Object.entries(r).filter(([, v]) => !(v >= 0.004 && v <= 0.05)).map(([k, v]) => `${k} ${v.toFixed(4)}`);
    const vals = Object.values(r).sort((a, b) => a - b);
    chk(off.length === 0 && vals.length === S.SOUND_THEMES.length - 1, `every sound, made or recorded, is about as loud as the rest (first 100 ms at full volume between 0.004 and 0.05 RMS; ${vals.length} sounds, ${vals[0].toFixed(4)} to ${vals[vals.length - 1].toFixed(4)})`, off.join(", "));
    await context.close();
  }
  /* ---- Settings: a Play a sample button for every sound ---- */
  {
    const { context, page, errors } = await fresh();
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.waitForFunction(() => { const b = document.getElementById("sound-sample"); return b && b.disabled; }, null, { timeout: 10000 }).catch(() => {});
    const offState = await page.evaluate(() => { const b = document.getElementById("sound-sample"); return b ? { disabled: b.disabled, text: b.textContent.trim() } : null; });
    chk(!!offState && offState.disabled && offState.text === "Play a sample", "Settings has a Play a sample button, with nothing to play while the sound is Off", JSON.stringify(offState));
    const silent = [], standIn = [];
    for (const t of S.SOUND_THEMES.filter((x) => x.kind !== "off")) {
      await page.selectOption("#pref-soundTheme", t.id);
      /* The page's own copy of the module, so this waits on the very
         download the choice started. */
      if (t.kind === "recorded") await page.evaluate(async (id) => { const M = await import("/assets/js/engine/sounds.js"); await M.loadSoundSet(id); }, t.id);
      const before = await page.evaluate(() => ({ n: window.__audio.osc + window.__audio.buf, cuts: window.__audio.cuts.length }));
      await page.click("#sound-sample");
      await page.waitForTimeout(30);
      const after = await page.evaluate((k) => ({ n: window.__audio.osc + window.__audio.buf, cuts: window.__audio.cuts.slice(k).map((c) => c.dur) }), before.cuts);
      if (after.n <= before.n) silent.push(t.id);
      /* A recorded set's own cut has the length its table gives (the
         stand-in's noise does not). */
      if (t.kind === "recorded" && !after.cuts.some((d) => t.clips.some(([, len]) => Math.abs(d - len) < 0.004))) standIn.push(t.id);
    }
    chk(silent.length === 0, `Play a sample plays every sound in the list (${S.SOUND_THEMES.length - 1})`, silent.join(" "));
    chk(standIn.length === 0, `for each recorded set (${recorded.length}) it plays one of the set's own cuts, not the stand-in`, standIn.join(" "));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- Your keyboard (release K4): a voice for each feel, colored by the case ---- */
  {
    const { context, page, errors } = await fresh();
    await page.goto(BASE + "/privacy/");
    await page.mouse.click(5, 300);
    const r = await page.evaluate(async () => {
      const S = await import("/assets/js/engine/sounds.js");
      const nodes = (f) => { const b = window.__audio.osc + window.__audio.buf; f(); return window.__audio.osc + window.__audio.buf - b; };
      const real = Math.random; Math.random = () => 0.37;
      const out = { feel: {}, key: {}, material: {}, up: {}, pitch: [], tone: {}, toneUp: {}, threw: null };
      try {
        S.setSoundPrefs({ theme: "keyboard", volume: 0.5, release: true, haptics: false });
        for (const feel of ["linear", "tactile", "clicky"]) out.feel[feel] = nodes(() => S.previewKeyboardKey("a", { feel, material: "plastic" }));
        for (const k of ["a", " ", "Enter", "Shift", "Backspace"]) out.key[k] = nodes(() => S.previewKeyboardKey(k, { feel: "linear", material: "plastic" }));
        for (const m of ["plastic", "wood", "metal", "acrylic"]) out.material[m] = nodes(() => S.previewKeyboardKey("a", { feel: "linear", material: m }));
        /* the voices sold in the Supply Depot (release K5), each a few nodes a key, in place of the feel's */
        for (const tone of ["deep", "quiet", "typewriter"]) {
          out.tone[tone] = { a: nodes(() => S.previewKeyboardKey("a", { feel: "linear", material: "plastic", tone })), space: nodes(() => S.previewKeyboardKey(" ", { feel: "linear", material: "plastic", tone })), enter: nodes(() => S.previewKeyboardKey("Enter", { feel: "linear", material: "plastic", tone })), metal: nodes(() => S.previewKeyboardKey("a", { feel: "linear", material: "metal", tone })) };
          out.toneUp[tone] = nodes(() => S.previewKeyboardKey("a", { feel: "linear", material: "plastic", tone }, true));
        }
        out.toneUnknown = nodes(() => S.previewKeyboardKey("a", { feel: "linear", material: "plastic", tone: "loud" })) === out.feel.linear;
        out.up.on = nodes(() => S.playRelease("a"));
        S.setSoundPrefs({ release: false });
        out.up.off = nodes(() => S.playRelease("a"));
        out.up.offPreview = nodes(() => S.previewKeyboardKey("a", { feel: "linear", material: "plastic" }, true));
        S.setSoundPrefs({ release: true, volume: 0 });
        out.up.mute = nodes(() => S.playKey("a")) + nodes(() => S.playRelease("a"));
        S.setSoundPrefs({ theme: "click", volume: 0.5 });
        out.up.other = nodes(() => S.playRelease("a"));
        out.up.otherOn = S.releaseSoundOn();
        /* a vibration pattern for each feel, only with haptics on */
        S.setSoundPrefs({ theme: "keyboard", volume: 0.5, haptics: true });
        const buzzes = [];
        Object.defineProperty(navigator, "vibrate", { value: (p) => { buzzes.push(JSON.stringify(p)); return true; }, configurable: true });
        for (const feel of ["linear", "tactile", "clicky"]) { S.setSoundPrefs({ feel }); S.playKey("a"); }
        out.buzz = buzzes.slice();
        S.setSoundPrefs({ haptics: false }); buzzes.length = 0; S.playKey("a");
        out.buzzOff = buzzes.length;
        out.prefs = S.soundPrefsOf({ soundTheme: "keyboard", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings: { feel: "clicky" } }] } });
        out.prefsDefault = S.soundPrefsOf({ soundTheme: "keyboard" });
      } catch (e) { out.threw = String(e); }
      Math.random = real;
      return out;
    });
    chk(!r.threw, "Your keyboard plays without an error", r.threw);
    chk(Object.values(r.feel).every((n) => n >= 2 && n <= 8), `each feel is a few nodes a key (${JSON.stringify(r.feel)})`);
    chk(r.key[" "] > r.key.a && r.key.Enter > r.key.a && r.key.Shift > r.key.a && r.key.Backspace > r.key.a, `the space bar, Enter, Shift, and Backspace add a rattle (${JSON.stringify(r.key)})`);
    chk(r.material.metal > r.material.plastic && r.material.acrylic > r.material.plastic && r.material.wood >= 2, `metal rings and acrylic sounds hollow, with a note more than plastic (${JSON.stringify(r.material)})`);
    chk(["deep", "quiet", "typewriter"].every((t) => Object.values(r.tone[t]).every((n) => n >= 2 && n <= 8) && r.toneUp[t] >= 1 && r.toneUp[t] <= 3) && r.toneUnknown, `each sold voice is a few nodes a key, down and up, and a voice that is not one is the feel's own (${JSON.stringify(r.tone)})`);
    chk(r.tone.typewriter.space !== r.tone.typewriter.a && r.tone.deep.metal > r.tone.deep.a && r.tone.quiet.a === 2, `Typewriter's space bar is its own sound, the case still colors a voice, and Quiet is the lightest, two nodes (${JSON.stringify(r.tone)})`);
    chk(r.up.on >= 2 && r.up.off === 0 && r.up.offPreview === 0, `the release sound plays, and does not with its switch off (${JSON.stringify(r.up)})`);
    chk(r.up.mute === 0 && r.up.other === 0 && r.up.otherOn === false, "at volume 0 or with another key sound, Your keyboard makes no sound");
    chk(JSON.stringify(r.buzz) === JSON.stringify(["[8]", "[10,16,6]", "[5,14,5]"]) && r.buzzOff === 0, `each feel has its own buzz with haptics on, and none with them off (${r.buzz})`);
    chk(r.prefs.feel === "clicky" && r.prefs.release === true && r.prefsDefault.feel === "linear", `the build's feel reaches the sound's settings (${r.prefs.feel}, then ${r.prefsDefault.feel} with no build)`);
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- recorded: fetched only when chosen, once, from this site ---- */
  {
    const { context, page, errors, requests } = await fresh();
    await setPrefs(page, { soundTheme: "click" });
    await page.goto(BASE + "/practice/");
    await page.waitForTimeout(800);
    await page.goto(BASE + "/settings/");
    await settled(page);
    chk(!requests.some((u) => u.includes("/assets/sounds/")), "with a made-in-the-browser theme, no sound file is fetched");
    const set = recorded.find((t) => t.id === "rec-typewriter") || recorded[0];
    await setPrefs(page, { soundTheme: set.id });
    requests.length = 0;
    await page.goto(BASE + "/practice/");
    await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 }).catch(() => {});
    await page.waitForFunction(async (id) => { const S = await import(__mod("/assets/js/engine/sounds.js")); return S.soundSetStatus(id).state === "ready"; }, set.id, { timeout: 10000 }).catch(() => {});
    const fetched = requests.filter((u) => u.includes("/assets/sounds/"));
    chk(fetched.length === 1 && fetched[0].startsWith(origin + set.file), `with ${set.name} chosen, its one file is fetched from this site, once`, fetched.join(" "));
    await page.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 12, null, { timeout: 10000 }).catch(() => {});
    const target = await page.evaluate(() => { const t = window.__tt.target; return (Array.isArray(t) ? t.join("") : String(t)).slice(0, 9); });
    await page.keyboard.type(target, { delay: 40 });
    const cuts = await page.evaluate(() => window.__audio.cuts);
    chk(cuts.length >= 5, `typing plays the recorded cuts (${cuts.length} of 9 keys)`);
    chk(cuts.every((c) => c.dur > 0.03 && c.dur <= 0.2), "each cut is a single keystroke, 30 to 200 ms long", cuts.map((c) => c.dur.toFixed(3)).join(" "));
    chk(cuts.every((c) => c.onsetMs <= 5), "each cut starts at its sound, not after silence", cuts.map((c) => c.onsetMs.toFixed(1)).join(" "));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }
  /* Every recorded set decodes in this browser and cuts into the number of keys its table lists. */
  {
    const { context, page } = await fresh();
    await page.goto(BASE + "/privacy/");
    await page.mouse.click(5, 300);
    const r = await page.evaluate(async () => {
      const S = await import("/assets/js/engine/sounds.js");
      const out = {};
      for (const t of S.SOUND_THEMES.filter((x) => x.kind === "recorded")) {
        const state = await S.loadSoundSet(t.id);
        S.setSoundPrefs({ theme: t.id, volume: 0.5 });
        const seen = new Set(); window.__audio.cuts = [];
        for (let i = 0; i < 200; i++) S.playKey();
        for (const c of window.__audio.cuts) seen.add(c.dur.toFixed(4) + ":" + c.peak.toFixed(4));
        out[t.id] = { state, distinct: seen.size, want: t.clips.length, late: window.__audio.cuts.filter((c) => c.onsetMs > 5).length };
      }
      return out;
    });
    for (const [id, v] of Object.entries(r)) {
      chk(v.state === "ready" && v.distinct === v.want && v.late === 0, `${id} decodes into its ${v.want} keystrokes, each starting at its sound`, JSON.stringify(v));
    }
    await context.close();
  }
  /* A file that cannot be had: the fallback plays, and keys do not ask again. */
  {
    const { context, page, requests } = await fresh();
    await context.route("**/assets/sounds/**", (route) => route.abort());
    const set = recorded[0];
    await setPrefs(page, { soundTheme: set.id });
    requests.length = 0;
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.waitForFunction(() => { const p = document.getElementById("pref-soundTheme-credit"); return p && !p.hidden; }, null, { timeout: 10000 }).catch(() => {});
    const said = await page.evaluate(() => document.getElementById("pref-soundTheme-credit").textContent);
    const fb = synth.find((s) => s.id === set.fallback);
    chk(said === `Did not load. Playing ${fb.name}.` && !(await page.isVisible("#pref-soundTheme-info")), "Settings says in one short line that the set did not load and what plays instead, with no i box for a sound that is not playing", said);
    await page.click("#sound-preview");
    const before = requests.filter((u) => u.includes("/assets/sounds/")).length;
    const osc0 = await page.evaluate(() => window.__audio.osc);
    await page.keyboard.type("abcdefgh", { delay: 30 });
    const after = requests.filter((u) => u.includes("/assets/sounds/")).length;
    const osc1 = await page.evaluate(() => window.__audio.osc);
    chk(osc1 - osc0 >= 8, `the fallback (${fb.name}) plays on each key meanwhile`, `${osc1 - osc0} oscillators for 8 keys`);
    chk(after === before, "a key does not ask for the missing file again", `${before} then ${after}`);
    await context.close();
  }

  /* ---- a new picture each day ---- */
  console.log("a new picture each day in the browser");
  const dailyAsk = /\/data\/picture-days\.json|\/data\/pictures\.json|\/assets\/img\/(pictures|backgrounds)\/[^/]+\.avif|backdrop\.js/;
  const imgShown = (page) => page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 20000 }).catch(() => {});
  const behind = (page) => page.evaluate(() => {
    const i = document.querySelector(".backdrop__img");
    return { attr: document.documentElement.getAttribute("data-backdrop"), layer: !!document.querySelector(".backdrop"), src: i ? i.currentSrc : "", day: document.documentElement.getAttribute("data-backdrop-day") };
  });
  {
    const { context, page, requests, errors } = await fresh();
    await page.goto(BASE + "/about/");
    await imgShown(page);
    const st = await behind(page);
    const today = await page.evaluate(async () => (await import("/assets/js/engine/daily-picture.js")).dayOf());
    const plan = await (await fetch(BASE + "/data/picture-days.json")).json();
    const key = D.fromPlan(plan, today);
    chk(st.attr === "daily" && Number(st.day) === today && !!key && st.src.endsWith(`${plan.dir}${key}-wide.avif`), "a first visit shows the day's picture, the one the plan names", JSON.stringify(st));
    chk(plan.days.length === 90 && plan.dir === (DATA ? D.LIBRARY_DIR : "/assets/img/backgrounds/") && plan.days.every((n) => (DATA ? LIB.some((p) => `${p.id}-${p.v}` === n && p.g !== "maps" && !p.q) : B.BACKGROUNDS.some((b) => `${b.id}-${b.v}` === n))),
      `the plan holds 90 days, from ${DATA ? "the library, with no old map and no nearly black picture" : "the museum pictures this site serves"}`);
    if (DATA) {
      const old = plan.days.map((n) => (LIB.find((p) => `${p.id}-${p.v}` === n) || {}).g === D.RARE_KIND);
      chk(old.every((x, i) => !x || !old.slice(Math.max(0, i - 4), i).some(Boolean)), `the plan has an early photograph at most one day in any five (${old.filter(Boolean).length} of 90)`);
      const early = LIB.filter((p) => p.g === D.RARE_KIND);
      chk(early.length > 50 && early.every((p) => /^photograph \w+/.test(p.w || "")), "each early photograph has words for what it shows, so a search for sea or forest finds it", early.filter((p) => !/^photograph \w+/.test(p.w || "")).map((p) => p.id).slice(0, 5).join(", "));
    }
    await page.waitForTimeout(800);
    const kept = await page.evaluate(() => Object.keys(localStorage));
    chk(kept.length === 0, "and stores nothing in localStorage", kept.join(" "));
    await page.goto(BASE + "/privacy/");
    await imgShown(page);
    chk((await behind(page)).src === st.src, "the next page shows the same one");
    chk(requests.filter((u) => /-(wide|tall)\.avif/.test(u)).every((u) => u === st.src) && errors.length === 0, "no other picture is asked for, and no uncaught error", errors.join(" | "));
    await context.close();
  }
  /* Beside a scroll bar the picture does not fill the window, and a
     browser counts a picture as the page's largest paint (backdrop.js,
     drawDay). Playwright hides the bars, so this browser keeps them. */
  {
    const barred = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
    const seen = [];
    for (let i = 0; i < 6; i++) {
      const context = await barred.newContext({ viewport: { width: 1350, height: 940 }, serviceWorkers: "block" });
      await context.route((u) => !u.href.startsWith(BASE) && !(DATA && u.href.startsWith(DATA)), (route) => route.abort());
      await context.addInitScript(() => {
        window.__largest = [];
        new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__largest.push(!!(e.element && e.element.closest(".backdrop"))); }).observe({ type: "largest-contentful-paint", buffered: true });
      });
      const page = await context.newPage();
      const shown = () => page.waitForSelector("body > .backdrop canvas.is-loaded", { state: "attached", timeout: 15000 }).then(() => page.waitForTimeout(700)).catch(() => {});
      const look = (how) => page.evaluate((how) => ({
        how, bar: innerWidth - document.documentElement.clientWidth, drawn: !!document.querySelector("body > .backdrop canvas.is-loaded"),
        early: !!document.querySelector("body > .backdrop[data-early]"), entries: window.__largest.length, counted: window.__largest.filter(Boolean).length,
      }), how);
      await page.goto(BASE + "/rhymes/");
      await shown();
      seen.push(await look("first"));
      await setPrefs(page, { dailyPicture: true });
      await page.goto(BASE + "/rhymes/");
      await shown();
      await page.waitForFunction(() => { const m = JSON.parse(localStorage.getItem("tt:paint") || "null"); return !!(m && m.p && m.p.day); }, null, { timeout: 8000 }).catch(() => {});
      await page.goto(BASE + "/rhymes/");
      await shown();
      seen.push(await look("saved"));
      await context.close();
    }
    await barred.close();
    chk(seen.every((s) => s.bar > 0 && s.entries > 0 && s.drawn && s.counted === 0 && s.early === (s.how === "saved")),
      "beside a scroll bar the day's picture is never the page's largest paint, fetched or laid in early (six visits each)", JSON.stringify(seen.filter((s) => !(s.bar > 0 && s.entries > 0 && s.drawn && s.counted === 0 && s.early === (s.how === "saved")))));
  }
  /* The picture's coming restyles its own layer and not the whole page:
     on the Library each full pass took a slow phone about 0.15 s. The page
     is at rest first; then every style pass is counted. */
  {
    const { context, page } = await fresh();
    let go;
    const held = new Promise((r) => { go = r; });
    await context.route("**/data/picture-days.json*", async (route) => { await held; await route.continue(); });
    await page.goto(BASE + "/library/");
    await page.waitForTimeout(2500);
    const cdp = await context.newCDPSession(page), seen = [];
    cdp.on("Tracing.dataCollected", (e) => seen.push(...e.value));
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline"] } });
    go();
    await page.waitForFunction(() => document.querySelector(".backdrop") && document.documentElement.hasAttribute("data-backdrop-dim"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const ended = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await ended;
    const passes = seen.filter((e) => e.name === "UpdateLayoutTree" && e.args && e.args.elementCount).map((e) => e.args.elementCount);
    const drawn = await page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => e.getClientRects().length).length);
    chk((await behind(page)).layer && passes.length > 0 && drawn > 1000 && Math.max(...passes) < drawn / 4, "the day's picture comes to the Library without the whole page being styled again", `passes over ${passes.join(", ")} elements; ${drawn} are drawn`);
    await context.close();
  }
  /* Nothing is fetched under a person's hands. */
  {
    const { context, page, requests } = await fresh();
    /* The page's load is held until the keys are going, so the picture
       cannot be asked for before the first one. */
    let release;
    const held = new Promise((r) => { release = r; });
    await context.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { const i = new Image(); i.src = "/__hold.png"; i.hidden = true; document.body.append(i); }));
    await context.route("**/__hold.png", async (route) => { await held; await route.fulfill({ status: 404, body: "" }); });
    await page.goto(BASE + "/about/", { waitUntil: "domcontentloaded" });
    for (let i = 0; i < 70; i++) { await page.keyboard.type("asdf"[i % 4], { delay: 30 }); if (i === 10) release(); }
    const asked = requests.filter((u) => dailyAsk.test(u));
    chk(asked.length === 0, "nothing is asked for the day's picture while keys go down", asked.join(" "));
    await imgShown(page);
    chk((await behind(page)).attr === "daily", "and it comes once the keys have stopped");
    await context.close();
  }
  /* A page that is typed on stays plain until a picture is chosen. */
  {
    const { context, page, requests, errors } = await fresh();
    const TYPED = ["/", "/practice/", "/practice/game/"];
    const plainAt = async (path) => {
      requests.length = 0;
      await page.goto(BASE + path);
      await page.waitForTimeout(3500);
      return { path, ...(await behind(page)), typed: await page.evaluate(() => document.documentElement.hasAttribute("data-typing-page")), asked: requests.filter((u) => dailyAsk.test(u)) };
    };
    for (const path of TYPED) {
      const st = await plainAt(path);
      chk(st.typed && !st.layer && st.attr === null && st.asked.length === 0, `with nothing chosen, ${path} shows no picture and asks for none`, JSON.stringify(st));
    }
    /* The switch turned on by hand changes nothing there. */
    await setPrefs(page, { dailyPicture: true });
    const byHand = await plainAt("/practice/");
    chk(!byHand.layer && byHand.asked.length === 0, "nor with the switch turned on by hand", JSON.stringify(byHand));
    /* With the day's copy from a plain page in tt:paint. */
    await page.goto(BASE + "/about/");
    await imgShown(page);
    await page.waitForFunction(() => { const m = JSON.parse(localStorage.getItem("tt:paint") || "null"); return !!(m && m.p && m.p.day); }, null, { timeout: 8000 }).catch(() => {});
    const copy = () => page.evaluate(() => JSON.stringify((JSON.parse(localStorage.getItem("tt:paint") || "null") || {}).p || null));
    const kept = await copy();
    chk(/"day":\d+/.test(kept), "a plain page keeps a copy of the day's picture, with its day", kept);
    for (const path of TYPED) {
      const st = await plainAt(path);
      const still = await copy();
      chk(!st.layer && st.attr === null && st.asked.length === 0 && still === kept, `${path} lays the day's copy in nowhere, and keeps it`, `${JSON.stringify(st)} ${still}`);
    }
    /* daily.js held back, so only the copy can have put the picture there. */
    await context.route(/\/assets\/js\/daily\.js/, (route) => route.abort());
    await page.goto(BASE + "/about/", { waitUntil: "domcontentloaded" });
    const early = await behind(page);
    chk(early.layer && early.day !== null && kept.includes(early.attr), "the next plain page lays it in early, from the copy", JSON.stringify(early));
    await context.unroute(/\/assets\/js\/daily\.js/);
    /* A chosen picture shows where a person types, too. */
    await setPrefs(page, { background: B.BACKGROUNDS[0].id, dailyPicture: false });
    await page.goto(BASE + "/practice/");
    await imgShown(page);
    const chosen = await behind(page);
    chk(chosen.attr === B.BACKGROUNDS[0].id && chosen.layer, "a chosen picture shows on /practice/", JSON.stringify(chosen));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }
  /* None and the switch take it away, and it stays away. */
  for (const how of ["None", "the switch"]) {
    const { context, page, requests, errors } = await fresh();
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await ready(page);
    await imgShown(page);
    await page.waitForSelector("[data-background-credit]", { timeout: 10000 }).catch(() => {});
    const before = await page.evaluate(() => {
      const t = document.getElementById("pref-dailyPicture"), note = document.getElementById("pref-dailyPicture-note");
      return {
        on: t.checked, note: note.textContent, described: (t.getAttribute("aria-describedby") || "").includes(note.id), value: document.getElementById("pref-background-value").textContent,
        credit: (document.querySelector("[data-background-credit]") || {}).textContent || "",
        src: document.querySelector(".backdrop__img").currentSrc,
        dim: document.getElementById("pref-backgroundDim-row").hidden,
        marked: document.querySelectorAll("#bg-grid [aria-pressed=true]:not([data-bg-filter])").length,
      };
    });
    if (how === "None") {
      chk(before.on && before.value === "Daily" && !before.dim && before.marked === 0, "with nothing chosen the switch is on, the row reads New each day, its dimming shows, and no picture is marked", JSON.stringify({ ...before, note: "", credit: "" }));
      chk(before.described && /turn this off/.test(before.note) && /press None/.test(before.note), "the switch's note tells how to have no picture", before.note);
      const named = DATA ? (LIB.find((p) => before.src.includes(`/${p.id}-${p.v}-`)) || {}).t : (B.BACKGROUNDS.find((b) => before.src.includes(`/${b.id}-${b.v}-`)) || {}).title;
      chk(!!named && before.credit.includes(named), "the chooser credits the day's picture", `${named} | ${before.credit}`);
      await page.click('#bg-grid [data-first="none"]');
    } else await page.evaluate(() => document.getElementById("pref-dailyPicture").click());
    await page.waitForTimeout(500);
    const off = { ...(await behind(page)), ...(await page.evaluate(() => ({ on: document.getElementById("pref-dailyPicture").checked, dim: document.getElementById("pref-backgroundDim-row").hidden }))), p: await prefsOf(page) };
    chk(!off.layer && off.attr === null && !off.on && off.dim && off.p.dailyPicture === false, `${how} takes the day's picture away at once, and the switch is off`, JSON.stringify({ ...off, p: off.p.dailyPicture }));
    requests.length = 0;
    await page.goto(BASE + "/about/");
    await page.waitForTimeout(3500);
    const next = await behind(page);
    chk(!next.layer && next.attr === null && !requests.some((u) => dailyAsk.test(u)), `and after ${how} the next page has no picture and asks for none`, JSON.stringify(next));
    if (how === "the switch") {
      await page.goto(BASE + "/settings/");
      await settled(page);
      await page.selectOption("#pref-randomBackground", "any");
      await page.evaluate(() => document.getElementById("pref-dailyPicture").click());
      await imgShown(page);
      const again = await prefsOf(page);
      chk((await behind(page)).attr === "daily" && again.dailyPicture === true && again.randomBackground === "off", "turned on again it brings the picture back at once, and ends the one after each run", JSON.stringify([again.dailyPicture, again.randomBackground]));
      await page.selectOption("#pref-randomBackground", "any");
      await page.waitForTimeout(300);
      const rand = await prefsOf(page);
      chk(rand.dailyPicture === false && (await behind(page)).attr !== "daily" && !(await page.evaluate(() => document.getElementById("pref-dailyPicture").checked)), "a random picture after each run ends the daily one", JSON.stringify([rand.dailyPicture, rand.randomBackground]));
    }
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }
  /* A chosen picture ends it; a kind and a tone narrow it. */
  {
    const { context, page, errors } = await fresh();
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await ready(page);
    await imgShown(page);
    await page.click("#bg-grid [data-bg-filter='dark']");
    await page.waitForTimeout(800);
    const narrowed = await prefsOf(page);
    const src = (await behind(page)).src;
    const dark = ([...LIB, ...B.BACKGROUNDS].find((p) => src.includes(`/${p.id}-${p.v}-`)) || {}).tone === "dark";
    chk(narrowed.dailyTone === "dark" && narrowed.dailyPicture !== false && dark, `Dark, chosen while it is on, is saved for it, and the day's picture is a dark one`, `${narrowed.dailyTone} ${src}`);
    await page.click("#bg-grid [data-bg-filter='all']");
    const id = (await cardIds(page))[0];
    await page.click(`#bg-grid [data-background-id="${id}"] .bg-card__pick`);
    await page.waitForFunction((v) => document.documentElement.getAttribute("data-backdrop") === v, id, { timeout: 10000 }).catch(() => {});
    const p = await prefsOf(page);
    chk(p.background === id && p.dailyPicture === false && !(await page.evaluate(() => document.getElementById("pref-dailyPicture").checked)), "a chosen picture ends the daily one", JSON.stringify([p.background, p.dailyPicture]));
    await page.goto(BASE + "/about/");
    await page.waitForTimeout(3500);
    const next = await behind(page);
    chk(next.attr === id && next.day === null, "and stays on the next page", JSON.stringify(next));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- None chosen: no picture, nothing fetched ---- */
  console.log("background in the browser");
  const externalHosts = (reqs) => new Set(reqs.map((u) => new URL(u)).filter((u) => u.origin !== origin && /^https?:$/.test(u.protocol)).map((u) => u.host));
  let hostsOff;
  {
    const { context, page, requests, errors } = await fresh();
    await setPrefs(page, { background: "" });
    /* The page before it, opened with nothing chosen, asks for a picture. */
    await page.goto("about:blank");
    requests.length = 0;
    await page.goto(BASE + "/practice/");
    await page.waitForTimeout(3500);
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.waitForTimeout(800);
    const st = await page.evaluate(() => ({ attr: document.documentElement.getAttribute("data-backdrop"), layer: !!document.querySelector(".backdrop"), value: document.getElementById("pref-background").value, dimHidden: document.getElementById("pref-backgroundDim-row").hidden }));
    chk(st.attr === null && !st.layer && st.value === "", "with None chosen there is no background, and Settings holds None");
    chk(st.dimHidden, "the dimming and blur rows wait until a picture is chosen");
    chk(!requests.some((u) => /\/assets\/img\/(backgrounds|pictures)\/|backdrop\.js|picture-days/.test(u)), "no picture, thumbnail or backdrop.js is fetched while it is off and the picker is out of sight", requests.filter((u) => /\/assets\/img\/(backgrounds|pictures)\/|backdrop\.js|picture-days/.test(u)).join(" "));
    hostsOff = externalHosts(requests);
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- background on: computer and phone ---- */
  async function contrastOnPage(page) {
    return page.evaluate(() => {
      const root = document.documentElement;
      const probe = document.createElement("span"); document.body.appendChild(probe);
      const get = (name) => { probe.style.color = `var(--${name})`; const m = getComputedStyle(probe).color.match(/[\d.]+/g); return m.slice(0, 3).map(Number); };
      const names = ["bg-0", "fg-0", "fg-1", "fg-2", "fg-3", "accent", "bad", "good", "warn", "focus", "rule", "secondary"];
      const tok = Object.fromEntries(names.map((n) => [n, get(n)]));
      probe.remove();
      const layer = document.querySelector(".backdrop");
      const dim = layer ? Number(getComputedStyle(layer, "::after").opacity) : 1;
      const layerColor = layer ? getComputedStyle(layer, "::after").backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number) : null;
      return { tok, dim, layerColor, theme: root.getAttribute("data-theme") };
    });
  }
  function judge({ tok, dim, layerColor }) {
    const paper = tok["bg-0"];
    const backs = [over([255, 255, 255], paper, dim), over([0, 0, 0], paper, dim)];
    const bad = [];
    for (const [k, min] of NEED) for (const back of backs) { const r = cr(tok[k], back); if (r < min) bad.push(`${k} ${r.toFixed(2)}`); }
    if (layerColor && layerColor.join() !== paper.join()) bad.push("the layer is not the page color");
    return bad;
  }
  {
    const { context, page, requests, errors } = await fresh();
    const pick = B.BACKGROUNDS[3];
    await setPrefs(page, { background: pick.id, backgroundDim: "light", soundTheme: "rec-office" });
    requests.length = 0;
    await page.goto(BASE + "/practice/");
    await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    const st = await page.evaluate(() => {
      const img = document.querySelector(".backdrop__img");
      return {
        attr: document.documentElement.getAttribute("data-backdrop"), src: img && img.currentSrc, w: img && img.naturalWidth,
        body: getComputedStyle(document.body).backgroundColor, z: getComputedStyle(document.querySelector(".backdrop")).zIndex,
        hidden: document.querySelector(".backdrop").getAttribute("aria-hidden"), alt: img && img.getAttribute("alt"),
      };
    });
    const f = B.backgroundFiles(pick);
    chk(st.attr === pick.id && st.src === (DATA || origin) + f.wideAvif && st.w === 1920, `on a computer, ${pick.title} shows from this site, the wide AVIF`, `${st.src} ${st.w}`);
    chk(st.body === "rgba(0, 0, 0, 0)" && st.z === "-1", "the picture sits behind the page and the body lets it through", `${st.body} z ${st.z}`);
    chk(st.hidden === "true" && st.alt === "", "the picture is hidden from screen readers, with an empty alt");
    const pics = requests.filter((u) => u.includes("/assets/img/backgrounds/"));
    chk(pics.length === 1, "one picture file is fetched, no more", pics.join(" "));
    const c = await contrastOnPage(page);
    const bad = judge(c);
    chk(c.dim >= 0.82 && bad.length === 0, `light theme: every color holds its contrast over the picture at ${c.dim}`, bad.join(", "));
    /* A live theme change works the colors out again. */
    for (const theme of ["dark", "tokyonight-day", "cobalt2", "solarized-dark"]) {
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await page.waitForTimeout(150);
      const ct = await contrastOnPage(page);
      const b = judge(ct);
      chk(b.length === 0, `${theme}: every color holds its contrast over the picture after a live switch`, b.join(", "));
    }
    /* A theme built in Settings, painted on <html> itself. */
    await page.evaluate(() => {
      const s = document.documentElement.style;
      s.setProperty("--bg-0", "#1d2a24"); s.setProperty("--fg-0", "#d8e2dc"); s.setProperty("--fg-2", "#7d9186"); s.setProperty("--accent", "#c97b4a");
    });
    await page.waitForTimeout(150);
    const cc = await contrastOnPage(page);
    const bc = judge(cc);
    chk(bc.length === 0, "a built theme: every color holds its contrast over the picture", bc.join(", "));
    const hosts = externalHosts(requests);
    const added = [...hosts].filter((h) => !hostsOff.has(h) && !(DATA && h === new URL(DATA).host));
    chk(added.length === 0, "with a picture and a recorded set on, no new host is contacted", added.join(" "));
    chk(requests.filter((u) => /\.(mp3|avif|jpe?g)(\?|$)/.test(u)).every((u) => u.startsWith(origin) || (!!DATA && u.startsWith(DATA))), "every sound and picture comes from this site");
    /* Reduced motion and paper. */
    await page.emulateMedia({ reducedMotion: "reduce" });
    const tr = await page.evaluate(() => getComputedStyle(document.querySelector(".backdrop__img")).transitionDuration);
    chk(parseFloat(tr) < 0.001, "with reduced motion the picture does not fade in", tr);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const tr2 = await page.evaluate(() => getComputedStyle(document.querySelector(".backdrop__img")).transitionDuration);
    chk(parseFloat(tr2) >= 0.1, "otherwise it fades in", tr2);
    await page.emulateMedia({ media: "print" });
    const pr = await page.evaluate(() => getComputedStyle(document.querySelector(".backdrop")).display);
    chk(pr === "none", "no picture on paper", pr);
    await page.emulateMedia({ media: "screen", forcedColors: "active" });
    const fc = await page.evaluate(() => getComputedStyle(document.querySelector(".backdrop")).display);
    chk(fc === "none", "no picture in a high contrast mode", fc);
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }
  {
    const { context, page } = await fresh({ width: 390, height: 844 });
    const pick = B.BACKGROUNDS[0];
    await setPrefs(page, { background: pick.id, backgroundDim: "strong", backgroundBlur: "soft", themePreset: "dark" });
    await page.goto(BASE + "/practice/");
    await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    const st = await page.evaluate(() => ({ src: document.querySelector(".backdrop__img").currentSrc, filter: getComputedStyle(document.querySelector(".backdrop__img")).filter }));
    chk(st.src === (DATA || origin) + B.backgroundFiles(pick).tallAvif, "on a phone held upright, the tall cut", st.src);
    chk(/blur\(6px\)/.test(st.filter), "Soft blur blurs the picture", st.filter);
    const c = await contrastOnPage(page);
    chk(Math.abs(c.dim - 0.94) < 0.001 && judge(c).length === 0, "Strong dimming on a dark theme holds every color's contrast", `${c.dim} ${judge(c).join(", ")}`);
    await context.close();
  }

  /* ---- Settings: live, credited, and off at once ---- */
  {
    const { context, page, requests, errors } = await fresh();
    await page.goto(BASE + "/settings/");
    await settled(page);
    const pick = B.BACKGROUNDS[1];
    await page.selectOption("#pref-background", pick.id);
    await page.waitForFunction(() => !!document.querySelector(".backdrop__img"), null, { timeout: 10000 }).catch(() => {});
    const on = await page.evaluate(() => ({
      layer: !!document.querySelector(".backdrop"),
      credit: [...document.querySelectorAll("[data-background-credit]")].filter((p) => p.offsetParent !== null).map((p) => p.textContent),
      dimHidden: document.getElementById("pref-backgroundDim-row").hidden,
    }));
    chk(on.layer, "choosing a picture in Settings shows it behind the page at once");
    chk(on.credit.length === 1 && on.credit[0].includes(pick.title) && on.credit[0].includes(pick.artist) && on.credit[0].includes("CC0"), "its credit, and only its credit, shows under the picker", on.credit.join(" | "));
    chk(!on.dimHidden, "the dimming and blur rows appear");
    const prof = await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences; });
    chk(prof.background === pick.id, "the choice is saved in the profile");
    await page.evaluate(() => { document.querySelector("#background-look details").open = true; });
    await page.selectOption("#pref-backgroundDim", "strong");
    /* A fixed tenth of a second was too short on a busy machine. */
    await page.waitForFunction(() => document.documentElement.getAttribute("data-backdrop-dim") === "0.94", null, { timeout: 2000 }).catch(() => {});
    const dim = await page.evaluate(() => document.documentElement.getAttribute("data-backdrop-dim"));
    chk(dim === "0.94", "changing the dimming applies at once", dim);
    await page.selectOption("#pref-background", "");
    await page.waitForTimeout(200);
    const off = await page.evaluate(() => ({ layer: !!document.querySelector(".backdrop"), attr: document.documentElement.getAttribute("data-backdrop"), style: !!document.getElementById("backdrop-style") }));
    chk(!off.layer && off.attr === null && !off.style, "choosing None takes the picture and its colors away at once");
    /* The recorded set's credit. */
    const cc = recorded.find((t) => t.credit.license !== "CC0") || recorded[0];
    await page.selectOption("#pref-soundTheme", cc.id);
    await page.waitForFunction(() => { const p = document.getElementById("pref-soundTheme-credit"); return p && !p.hidden; }, null, { timeout: 10000 }).catch(() => {});
    const credit = await page.evaluate(() => { const p = document.getElementById("pref-soundTheme-credit"); const r = document.getElementById("sound-rights-text"); return { line: document.getElementById("pref-soundTheme-credit-text").textContent, info: !document.getElementById("pref-soundTheme-info").hidden, text: r.textContent, links: [...r.querySelectorAll("a")].map((a) => a.href), lineLinks: p.querySelectorAll("#pref-soundTheme-credit-text a").length }; });
    chk(credit.line === `Sound by ${cc.credit.by}` && credit.info && credit.lineLinks === 0, `${cc.name}: Settings gives one line, "Sound by ..." and the author, with an i button beside it`, credit.line);
    chk(credit.text.includes(cc.credit.license) && credit.links.includes(cc.credit.url) && credit.links.includes(cc.credit.licenseUrl) && /Cut into single keys/.test(credit.text),
      `${cc.name}: its i box credits the work, the license and the change`, credit.text);
    await page.selectOption("#pref-soundTheme", "click");
    await page.waitForTimeout(100);
    chk(await page.evaluate(() => document.getElementById("pref-soundTheme-credit").hidden), "no credit line for a theme made in the browser");
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    void requests;
    await context.close();
  }

  /* ---- the chooser: lazy thumbnails, rows, keys, the chosen mark ---- */
  console.log("the picture chooser");
  {
    const { context, page, requests, errors } = await fresh();
    await setPrefs(page, { background: "" });
    requests.length = 0;
    await page.goto(BASE + "/settings/");
    await settled(page);
    const thumbs = () => requests.filter((u) => /\/assets\/img\/(backgrounds|pictures)\/sheets\//.test(u));
    const head = () => page.evaluate(() => {
      const top = document.getElementById("bg-grid").getBoundingClientRect().top;
      return [".bg-grid__tools", "#pref-dailyPicture", "#pref-dailyPicture-note", ".bg-grid__first", "#bg-grid-pictures"].map((s) => Math.round(document.querySelector("#bg-grid " + s).getBoundingClientRect().top - top)).join(" ");
    });
    const early = { cards: await page.evaluate(() => document.querySelectorAll("#bg-grid .bg-card").length), head: await head() };
    chk(thumbs().length === 0 && early.cards === 0, "while the chooser is out of sight, no card is drawn and no thumbnail loads", `${early.cards} cards, ${thumbs().length} thumbnails`);
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await ready(page);
    await page.waitForTimeout(800);
    const got = await rows(page);
    const want = KINDS.map((k) => ({ kind: k.id, count: plural(k.items.length), ids: k.items.slice(0, 4).map((x) => x.id) }));
    chk(JSON.stringify(got.map(({ kind, count, ids }) => ({ kind, count, ids }))) === JSON.stringify(want), `one row of each kind, ${KINDS.length} in all, with its count and its first four: the museum's and the library's kinds, then Space, then the covers`, JSON.stringify(got.map((r) => `${r.kind} ${r.count}`)));
    const st = await page.evaluate(() => ({
      first: [...document.querySelectorAll("#bg-grid .bg-grid__first [data-first]")].map((b) => b.dataset.first + ":" + b.getAttribute("aria-pressed")).join(" "),
      above: !!(document.querySelector("#bg-grid .bg-grid__first").compareDocumentPosition(document.getElementById("bg-grid-pictures")) & Node.DOCUMENT_POSITION_FOLLOWING),
      pressed: document.querySelectorAll("#bg-grid .bg-card__pick[aria-pressed=true]").length,
      tabbable: [...document.querySelectorAll("#bg-grid .bg-card__pick")].filter((b) => b.tabIndex === 0).length,
      kinds: [...document.getElementById("bg-grid-kind").options].map((o) => o.value),
      box: (() => { const b = document.getElementById("bg-grid-pictures"); return { overflow: getComputedStyle(b).overflowY, cut: b.scrollHeight - b.clientHeight }; })(),
      selectHidden: (() => { const s = document.getElementById("pref-background"); return s.getAttribute("aria-hidden") === "true" && s.tabIndex === -1; })(),
      frames: [...document.querySelectorAll("#bg-grid .bg-card__frame")].filter((f) => f.offsetParent).map((f) => f.getBoundingClientRect().height),
      drawn: [...document.querySelectorAll("#bg-grid .bg-card__frame")].filter((f) => f.offsetParent).map((f) => ({ top: f.getBoundingClientRect().top, bottom: f.getBoundingClientRect().bottom, drawn: !!f.dataset.drawn, h: innerHeight })),
    }));
    chk(st.first === "own:false none:true url:false" && st.above, "Your picture, None and An address stand above the pictures, and None is marked chosen", st.first);
    chk(st.pressed === 0 && st.tabbable === 1, "no picture is marked, and one card is in the Tab order");
    chk(JSON.stringify(st.kinds) === JSON.stringify(["", ...KINDS.map((k) => k.id)]), "the list of kinds holds All kinds and every kind", st.kinds.join(" "));
    chk(st.box.overflow === "visible" && st.box.cut <= 1, "the pictures scroll with the page, not in a box of their own", JSON.stringify(st.box));
    chk(said("pref-background").includes("{pictures} paintings, prints, photographs, and papers") && /one of \{\{ pictureLibrary\.all \| num \}\} pictures/.test(fs.readFileSync(new URL("../src/_includes/partials/guide/background-pictures.md", import.meta.url), "utf8")), "the guide counts the pictures from the data, and Search still knows the row by what it said");
    chk(st.selectHidden, "the select behind the chooser is hidden from screen readers and from Tab");
    const now = await head();
    chk(now === early.head && st.frames.every((h) => h > 20), "nothing above the pictures moves as they are drawn, and each card has its shape before its thumbnail loads", `${early.head} | ${now}`);
    const inView = st.drawn.filter((f) => f.bottom > 0 && f.top < f.h), far = st.drawn.filter((f) => f.top > f.h + 400);
    chk(inView.length > 0 && inView.every((f) => f.drawn) && far.length > 0 && far.every((f) => !f.drawn), "only the cards near the view are drawn", `${inView.length} in view, ${far.length} far below`);
    const seen = thumbs().length;
    await page.evaluate(() => [...document.querySelectorAll("#bg-grid .bg-grid__open")].pop().scrollIntoView());
    await page.evaluate(async () => { for (const h of document.querySelectorAll("#bg-grid .bg-grid__open")) { h.scrollIntoView(); await new Promise((r) => setTimeout(r, 60)); } });
    await page.waitForTimeout(600);
    chk(seen > 0 && thumbs().length > seen, `scrolling down the page loads more sheets (${seen}, then ${thumbs().length})`);
    chk(thumbs().every((u) => u.startsWith(origin) || (!!DATA && u.startsWith(DATA))) && requests.every((u) => !/\.(avif|webp|jpe?g)(\?|$)/.test(u) || u.startsWith(origin) || (!!DATA && u.startsWith(DATA))), `every thumbnail comes from this site${DATA ? " or its data host" : ""}`);
    chk(!requests.some((u) => /-(wide|tall)\.(avif|jpg)/.test(u)), "the thumbnails load, never a full picture, until one is chosen");
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    /* Keys, in the rows. */
    const at = () => page.evaluate(() => { const c = document.activeElement.closest(".bg-card"); const r = c && c.getBoundingClientRect(); return c ? { id: c.dataset.backgroundId, top: r.top + scrollY, left: r.left, tab: document.activeElement.tabIndex } : {}; });
    await page.focus("#bg-grid .bg-card__pick[tabindex='0']");
    const one = await at();
    await page.keyboard.press("ArrowRight");
    const two = await at();
    chk(one.id === want[0].ids[0] && two.id === want[0].ids[1] && two.tab === 0, "ArrowRight moves to the next card, which takes the place in the Tab order", `${one.id} ${two.id}`);
    await page.waitForTimeout(300); // the name fades in over 120 ms
    const shown = await page.evaluate(() => getComputedStyle(document.activeElement.querySelector(".bg-card__name")).opacity);
    chk(Number(shown) === 1, "the focused picture shows its title and artist", shown);
    const hiddenName = await page.evaluate(() => { const c = [...document.querySelectorAll("#bg-grid .bg-card")].find((x) => x !== document.activeElement.closest(".bg-card")); return getComputedStyle(c.querySelector(".bg-card__name")).opacity; });
    chk(Number(hiddenName) === 0, "in the rows, a picture not pointed at or focused keeps its name hidden", hiddenName);
    await page.keyboard.press("ArrowDown");
    const down = await at();
    chk(down.id === want[1].ids[1] && down.top > two.top + 1 && Math.abs(down.left - two.left) < 2, "ArrowDown moves to the card below, in the next kind", down.id);
    await page.keyboard.press("ArrowUp");
    const up = await at();
    await page.keyboard.press("ArrowLeft");
    const left = await at();
    await page.keyboard.press("End");
    const last = await at();
    await page.keyboard.press("Home");
    const home = await at();
    chk(up.id === two.id && left.id === one.id && last.id === want[want.length - 1].ids.slice(-1)[0] && home.id === one.id, "ArrowUp and ArrowLeft go back, End goes to the last card and Home to the first", `${up.id} ${left.id} ${last.id} ${home.id}`);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => !!document.querySelector(".backdrop__img"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(300);
    const read = async () => ({
      ...(await page.evaluate(() => ({
        value: document.getElementById("pref-background").value,
        pressed: [...document.querySelectorAll("#bg-grid .bg-card__pick[aria-pressed=true]")].map((b) => b.closest(".bg-card").dataset.backgroundId),
        firsts: [...document.querySelectorAll("#bg-grid [data-first][aria-pressed=true]")].map((b) => b.dataset.first),
        layer: document.documentElement.getAttribute("data-backdrop"),
        credit: [...document.querySelectorAll("[data-background-credit]")].filter((p) => !p.hidden).map((p) => p.dataset.backgroundCredit),
        changed: document.getElementById("pref-background-row").hasAttribute("data-changed"),
      }))),
      saved: (await prefsOf(page)).background,
    });
    const chosen = await read();
    chk(chosen.value === two.id && chosen.saved === two.id && chosen.layer === two.id, "Enter chooses the focused picture: saved, and shown behind the page", JSON.stringify(chosen));
    chk(chosen.pressed.length === 1 && chosen.pressed[0] === two.id && chosen.firsts.length === 0, "only the chosen picture is marked");
    chk(chosen.credit.length === 1 && chosen.credit[0] === two.id, "its credit shows in the chooser", chosen.credit.join(" "));
    chk(chosen.changed, "the setting shows as changed, with its Reset");
    await page.focus('#bg-grid [data-first="none"]');
    await page.keyboard.press(" ");
    await page.waitForTimeout(200);
    const back = await read();
    chk(back.value === "" && !(await page.evaluate(() => !!document.querySelector("body > .backdrop"))) && back.pressed.length === 0 && back.firsts.join() === "none", "Space on None chooses it, and the mark moves to it", JSON.stringify(back));
    await page.focus("#bg-grid .bg-card__pick[tabindex='0']");
    await page.keyboard.press(" ");
    await page.waitForTimeout(300);
    chk((await read()).saved === two.id, "Space chooses a card too");
    await page.click('#bg-grid [data-first="none"]');
    /* A choice made through the select moves the mark. */
    await page.selectOption("#pref-background", B.BACKGROUNDS.find((b) => got.some((r) => r.ids.includes(b.id))).id);
    await page.waitForTimeout(150);
    const thru = await read();
    chk(thru.pressed.length === 1 && thru.pressed[0] === thru.value && thru.firsts.length === 0, "a choice made through the select (Reset, a preset) moves the mark too", JSON.stringify(thru));
    await page.selectOption("#pref-background", "");

    /* A kind's name opens all of it, each name under its picture. */
    const open = KINDS.find((k) => k.id === "sea") || KINDS[0];
    await page.click(`#bg-grid .bg-grid__open[data-kind="${open.id}"]`);
    await drawAll(page);
    await page.waitForTimeout(400);
    const inKind = await page.evaluate(() => ({
      ids: [...document.querySelectorAll("#bg-grid .bg-card")].map((c) => c.dataset.backgroundId), headings: document.querySelectorAll("#bg-grid .bg-grid__open").length,
      kind: document.getElementById("bg-grid-kind").value, status: document.getElementById("bg-grid-status").textContent,
      under: [...document.querySelectorAll("#bg-grid .bg-card")].every((c) => { const n = c.querySelector(".bg-card__name"), f = c.querySelector(".bg-card__frame"); return getComputedStyle(n).opacity === "1" && n.getBoundingClientRect().top >= f.getBoundingClientRect().bottom - 1 && n.textContent.trim().length > 2; }),
    }));
    chk(inKind.kind === open.id && inKind.headings === 0 && inKind.status === plural(open.items.length) && JSON.stringify(inKind.ids) === JSON.stringify(open.items.map((x) => x.id)), `a kind's name opens all of it (${open.name}, ${open.items.length}), and the list of kinds names it`, JSON.stringify({ ...inKind, ids: inKind.ids.length }));
    chk(inKind.under, "in a kind, each picture's name shows under it");
    await openKind(page, "");
    await ready(page);
    chk((await rows(page)).length === KINDS.length, "All kinds goes back to the rows");

    /* Light and Dark. */
    for (const tone of ["light", "dark"]) {
      await page.click(`#bg-grid [data-bg-filter='${tone}']`);
      const t = await rows(page);
      const wantT = KINDS.filter((k) => !k.cover).map((k) => [k.id, k.items.filter((x) => x.tone === tone)]).filter(([, l]) => l.length).map(([id, l]) => `${id} ${plural(l.length)}`);
      const gotT = t.filter((r) => KINDS.some((k) => k.id === r.kind && !k.cover)).map((r) => `${r.kind} ${r.count}`);
      chk(JSON.stringify(gotT) === JSON.stringify(wantT) && t.every((r) => r.tones.every((x) => x === tone)), `${tone === "light" ? "Light" : "Dark"} narrows every row and its count to that tone`, gotT.join(", "));
    }
    await page.click("#bg-grid [data-bg-filter='all']");

    /* The search. */
    await page.fill("#bg-grid-search", "hokusai");
    const hok = await cardIds(page);
    const wantHok = B.BACKGROUNDS.filter((b) => /hokusai/i.test(b.artist)).map((b) => b.id);
    chk(JSON.stringify(hok.filter((id) => !id.startsWith("pic:")).sort()) === JSON.stringify(wantHok.sort()), "typing an artist's name narrows the chooser to their pictures", hok.join(" "));
    const word = "lake";
    await page.fill("#bg-grid-search", word);
    await drawAll(page);
    const found = (await cardIds(page)).filter((id) => !id.startsWith("cover:"));
    const rank = (id) => { const k = KINDS.find((x) => x.items.some((i) => i.id === id)); const item = k.items.find((i) => i.id === id); return item.title.toLowerCase().includes(word) ? 0 : k.name.toLowerCase().includes(word) ? 1 : 2; };
    const ranks = found.map(rank);
    chk(ranks.includes(0) && ranks.includes(1) && ranks.every((r, i) => !i || r >= ranks[i - 1]), `a search puts title matches first, then the kind's pictures, then the rest ("${word}", ${found.length})`, ranks.join(""));
    const named = await page.evaluate(() => [...document.querySelectorAll("#bg-grid .bg-card:not(.bg-card--cover) .bg-card__name")].every((n) => getComputedStyle(n).opacity === "1" && getComputedStyle(n).position === "static"));
    chk(named, "in a search, each picture's name shows under it");
    await page.fill("#bg-grid-search", "zzzzqqqq");
    const none0 = await page.evaluate(() => ({ n: document.querySelectorAll("#bg-grid .bg-card").length, s: document.getElementById("bg-grid-status").textContent }));
    chk(none0.n === 0 && none0.s === "No picture has that name, maker, or place.", "a search that finds nothing says so", JSON.stringify(none0));
    await page.fill("#bg-grid-search", "");

    /* A Met picture's credit names the Met and Open Access. */
    const met = B.BACKGROUNDS.find((b) => b.source === "met");
    await page.selectOption("#pref-background", met.id);
    await page.waitForTimeout(150);
    const mc = await page.evaluate((id) => document.querySelector(`[data-background-credit="${id}"]`).textContent, met.id);
    chk(mc.includes("Metropolitan Museum of Art") && mc.includes("Open Access") && mc.includes(met.artist), "a Met picture is credited to the Met, public domain (Open Access)", mc);
    /* Release 296: the picture viewer's rule, in Settings: one line (the work in italics, the artist, the year) and an i button for the source and license. */
    const bl = await page.evaluate((id) => { const l = document.querySelector(`[data-background-credit="${id}"] .background-credit__line`); return { first: l.firstChild.tagName, text: l.textContent.replace(/\s+/g, " ").trim(), btn: !!l.querySelector('a.info-btn[data-opens="bg-rights"][aria-label]'), links: l.querySelectorAll("a:not(.info-btn)").length, h: Math.round(l.getBoundingClientRect().height) }; }, met.id);
    chk(bl.first === "I" && bl.text.includes(met.artist) && bl.btn && bl.links === 0, "a museum picture's credit is one line, the work in italics and the artist, with an i button beside it", JSON.stringify(bl));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }
  /* On a phone, two of each row show, and the keys keep to them. */
  {
    const { context, page } = await fresh({ width: 390, height: 844 });
    await setPrefs(page, { background: "" });
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await ready(page);
    const vis = await page.evaluate(() => [...document.querySelectorAll("#bg-grid .bg-grid__list--row")].map((u) => [...u.children].filter((c) => c.offsetParent).length));
    await page.focus("#bg-grid .bg-card__pick[tabindex='0']");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    const at = await page.evaluate(() => document.activeElement.closest(".bg-card").dataset.backgroundId);
    chk(vis.length === KINDS.length && vis.every((n, i) => n === Math.min(2, KINDS[i].items.length)) && at === KINDS[1].items[0].id, "on a phone each row shows two, and the arrow keys pass over the rest", `${vis.join("")} ${at}`);
    await context.close();
  }

  /* ---- fast, and each museum credited ---- */
  {
    const { context, page, errors } = await fresh();
    await page.goto(BASE + "/settings/");
    await settled(page);
    const first = await page.evaluate(async (data) => {
      const m = await import("/assets/js/picture-chooser.js");
      const cat = data ? await (await fetch("/data/pictures.json")).json() : null;
      const covers = await (await import("/assets/js/engine/cover-backgrounds.js")).loadCoverChoices();
      const times = [];
      for (let k = 0; k < 3; k++) {
        const root = document.createElement("div");
        root.innerHTML = '<select class="bg-grid__kind"></select><input class="bg-grid__search"><p class="bg-grid__status"></p><div class="bg-grid__pictures"></div>';
        const sel = document.createElement("select");
        document.body.append(root, sel);
        const t0 = performance.now();
        const c = m.mountPictureChooser(root, { select: sel });
        if (cat) c.addLibrary(cat);
        c.addCovers(covers);
        c.filterTo("book-covers", "");
        c.filterTo("", "");
        void root.scrollHeight;
        times.push(performance.now() - t0);
        root.remove(); sel.remove();
      }
      return Math.min(...times);
    }, !!DATA);
    chk(first < 250, `the chooser draws its rows, a long kind and its rows again in under a quarter of a second (${first.toFixed(0)} ms)`);
    /* The picker the You page's picture uses (background-picker.js). */
    const ms = await page.evaluate(async () => {
      const m = await import("/assets/js/background-picker.js");
      const times = [];
      for (let k = 0; k < 3; k++) {
        const root = document.createElement("div");
        root.innerHTML = '<div class="bg-grid__scroll"></div>';
        const sel = document.createElement("select");
        document.body.append(root, sel);
        const t0 = performance.now();
        m.renderBackgroundGrid(root.firstChild, { idPrefix: "t" + k });
        m.mountBackgroundPicker(root, { select: sel });
        void root.firstChild.scrollHeight; // the layout of every card, too
        times.push(performance.now() - t0);
        root.remove(); sel.remove();
      }
      return Math.min(...times);
    });
    chk(ms < 250, `the You picture's picker draws all ${N + 1} cards in well under a quarter of a second (${ms.toFixed(0)} ms)`);
    for (const src of Object.keys(B.SOURCES)) {
      const b = B.BACKGROUNDS.find((x) => x.source === src);
      await page.selectOption("#pref-background", b.id);
      await page.waitForTimeout(80);
      const c = await page.evaluate((id) => { const p = document.querySelector(`[data-background-credit="${id}"]`); return { text: p.textContent, href: (p.querySelector(".bg-rights__text a") || {}).href }; }, b.id);
      chk(c.text.includes(B.SOURCES[src].name) && c.text.includes(B.SOURCES[src].license) && c.text.includes(b.title) && c.href === B.museumPage(b), `a picture from the ${B.SOURCES[src].name} is credited to it, ${B.SOURCES[src].license}, with a link to its page`, c.text);
    }
    await page.selectOption("#pref-background", "");
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- the covers: in the picker, behind the page, credited ---- */
  console.log("covers as backgrounds in the browser");
  {
    const pickData = coverChoices;
    const files = await (await fetch(BASE + "/data/cover-files.json")).json();
    const total = pickData.items.length;
    const groups = KINDS.filter((k) => k.cover);
    const want = groups.map((g) => [g.name, g.items.length]);
    const { context, page, requests, errors } = await fresh();
    await setPrefs(page, { background: "" });
    requests.length = 0;
    await page.goto(BASE + "/settings/");
    await settled(page);
    const coverReq = () => requests.filter((u) => /\/data\/cover-|\/assets\/img\/covers\//.test(u)).map((u) => new URL(u).pathname);
    chk(coverReq().length === 0, "while the picker is out of sight, nothing of the covers is fetched", coverReq().join(" "));
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await ready(page);
    await page.waitForTimeout(800);
    const early = coverReq();
    chk(early.includes("/data/cover-backgrounds.json") && !early.some((u) => u.includes("/sheets/")), "drawing the chooser fetches the list of covers; no sheet loads while the cover rows are far below", early.join(" "));
    const t = await rows(page);
    const tail = t.slice(-groups.length);
    chk(JSON.stringify(tail.map((r) => r.kind)) === JSON.stringify(groups.map((g) => g.id)) && tail.every((r, k) => r.count === plural(want[k][1]) && r.ids.every((id) => id.startsWith("cover:"))) && want.reduce((n, [, c]) => n + c, 0) === total && t.slice(0, -groups.length).every((r) => r.ids.every((id) => !id.startsWith("cover:"))),
      `every cover on the site follows the other kinds, ${total} in all, under ${want.map(([g, n]) => `${g} (${n})`).join(", ")}`, JSON.stringify(tail.map((r) => r.count)));
    const look = () => page.evaluate(() => ({
      named: [...document.querySelectorAll("#bg-grid .bg-card--cover")].every((c) => { const b = c.querySelector(".bg-card__pick"); return b.textContent.trim().length > 2 && getComputedStyle(c.querySelector(".bg-card__name")).opacity === "1"; }),
      frame: (() => { const f = [...document.querySelectorAll("#bg-grid .bg-card--cover:not(.bg-card--art) .bg-card__frame")].find((x) => x.offsetParent); const r = f.getBoundingClientRect(); return [r.width, r.height]; })(),
    }));
    const inRows = await look();
    chk(inRows.named && inRows.frame[0] === 48 && inRows.frame[1] === 72, "a cover's card names its book and author beside its thumbnail, 48 by 72, always shown", JSON.stringify(inRows.frame));
    /* Into the covers: their sheets load, a few, never a cover file. */
    await page.evaluate((id) => document.querySelector(`#bg-grid .bg-grid__open[data-kind="${id}"]`).scrollIntoView(), groups[0].id);
    await page.waitForTimeout(900);
    const sheets = coverReq().filter((u) => u.includes("/sheets/"));
    chk(sheets.length >= 1 && sheets.length <= 3 && sheets.every((u) => /\/sheets\/(picker|fables)-\d+-/.test(u)) && !coverReq().some((u) => u.endsWith(".avif")),
      `in view, the covers' thumbnails come from ${sheets.length} sheet${sheets.length === 1 ? "" : "s"} of a hundred`, sheets.join(" "));
    /* A long kind is drawn as it is scrolled to. */
    const long = groups.reduce((a, g) => (g.items.length > a.items.length ? g : a));
    await openKind(page, long.id);
    await page.waitForTimeout(600);
    const some = await page.evaluate(() => ({ cards: document.querySelectorAll("#bg-grid .bg-card").length, drawn: [...document.querySelectorAll("#bg-grid .bg-card__frame")].filter((f) => f.dataset.drawn).length }));
    await page.evaluate(() => document.querySelector("#bg-grid .bg-grid__more").scrollIntoView());
    await page.waitForFunction((n) => document.querySelectorAll("#bg-grid .bg-card").length > n, some.cards, { timeout: 5000 }).catch(() => {});
    const after = await page.evaluate(() => document.querySelectorAll("#bg-grid .bg-card").length);
    await drawAll(page);
    const all = await cardIds(page);
    chk(some.cards < long.items.length && some.drawn < some.cards && after > some.cards && JSON.stringify(all) === JSON.stringify(long.items.map((x) => x.id)) && (await look()).named,
      `a long kind (${long.name}, ${long.items.length}) is drawn some cards at a time: scrolling and End bring the rest, each named`, JSON.stringify({ some, after, all: all.length }));
    await openKind(page, "");
    /* Search: by title, and by the painting's painter. */
    const pooh = pickData.items.find((r) => /Winnie-the-Pooh/.test(r[3])) || pickData.items[0];
    await page.fill("#bg-grid-search", pooh[3].slice(0, 12));
    await page.waitForTimeout(250);
    const found = await cardIds(page);
    chk(found.includes(B.coverBackgroundId(pooh[0])) && found.length < 40, `typing part of a title finds its cover (${found.length} shown)`, found.slice(0, 5).join(" "));
    if (pooh[11]) {
      await page.fill("#bg-grid-search", pooh[11]);
      await page.waitForTimeout(250);
      await drawAll(page);
      const byPainter = await cardIds(page);
      chk(byPainter.includes(B.coverBackgroundId(pooh[0])), `typing the painter's name finds the cover too (${pooh[11]})`, byPainter.slice(0, 5).join(" "));
    }
    await page.fill("#bg-grid-search", "");
    const dark = await page.evaluate(() => { document.querySelector("[data-bg-filter='dark']").click(); const c = [...document.querySelectorAll("#bg-grid .bg-card--cover")]; return c.length > 0 && c.every((x) => x.dataset.tone === "dark"); });
    await page.click("[data-bg-filter='all']");
    chk(dark, "Dark pictures narrows the covers to the dark ones too");
    /* Choose it. */
    await page.fill("#bg-grid-search", pooh[3].slice(0, 12));
    await page.waitForTimeout(250);
    const mark = requests.length;
    await page.click(`#bg-grid [data-background-id="${B.coverBackgroundId(pooh[0])}"] .bg-card__pick`);
    await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const on = await page.evaluate(() => {
      const img = document.querySelector(".backdrop__img");
      const credit = document.querySelector("[data-cover-credit]");
      return {
        value: document.getElementById("pref-background").value, layer: document.documentElement.getAttribute("data-backdrop"),
        src: img && img.currentSrc, w: img && img.naturalWidth, alt: img && img.getAttribute("alt"),
        pressed: [...document.querySelectorAll("#bg-grid .bg-card__pick[aria-pressed=true]")].map((b) => b.closest(".bg-card").dataset.backgroundId),
        credit: credit && !credit.hidden ? { text: credit.textContent, href: (credit.querySelector(".bg-rights__text a") || {}).href } : null,
        museumCredits: [...document.querySelectorAll("[data-background-credit]")].filter((p) => !p.hidden).length,
        dimHidden: document.getElementById("pref-backgroundDim-row").hidden,
      };
    });
    const id = B.coverBackgroundId(pooh[0]);
    const option = await page.evaluate((v) => ([...document.getElementById("pref-background").options].find((o) => o.value === v) || {}).textContent || "", id);
    chk(option.includes(pooh[3]), "the hidden select gains an option naming the chosen cover, so the row and Reset know it", option);
    const prof = await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences.background; });
    chk(on.value === id && prof === id && on.layer === id && on.pressed.length === 1 && on.pressed[0] === id, "choosing a cover saves it, marks it, and puts it behind the page", JSON.stringify({ value: on.value, layer: on.layer, pressed: on.pressed }));
    chk(on.src === new URL(B.coverFile(pooh[0], files[pooh[0]]), DATA || origin).href && on.w === 1000 && on.alt === "", "the background is the cover's own AVIF, 1000 pixels wide, from where this build keeps the covers, with an empty alt", `${on.src} ${on.w}`);
    const fetched = requests.slice(mark).filter((u) => /\/assets\/img\/covers\/[^/]+\.avif/.test(u));
    chk(fetched.length === 1, "one cover file is fetched, no more", fetched.join(" "));
    chk(!!on.credit && on.credit.text.includes(pooh[11] || "") && /CC0/.test(on.credit.text) && on.credit.href === `https://standardebooks.org/ebooks/${pooh[0].replace(/_/g, "/")}` && on.museumCredits === 0,
      "its credit shows under the picker, where a museum picture's does, with its painter, CC0 and a link to the edition", JSON.stringify(on.credit));
    chk(!on.dimHidden, "the dimming, blur, brightness, saturation, and opacity rows appear for a cover");
    /* The text over it, at the default dimming, on a light and a dark theme. */
    for (const theme of ["light", "dark"]) {
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await page.waitForTimeout(200);
      const c = await contrastOnPage(page);
      const bad = judge(c);
      chk(Math.abs(c.dim - 0.88) < 0.02 || c.dim > 0.88, `${theme} theme: at the default dimming (${c.dim}), every color holds its contrast over the cover`, bad.join(", "));
      chk(bad.length === 0, `${theme} theme: text, the cursor, errors and rules over the cover reach 4.5:1 and 3:1`, bad.join(", "));
    }
    /* Opened again, with the cover chosen: the page shows it with no
       picker list, and Settings marks it and credits it. */
    requests.length = 0;
    await page.goto(BASE + "/practice/");
    await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    const again = await page.evaluate(() => document.documentElement.getAttribute("data-backdrop"));
    const lists = requests.filter((u) => /\/data\/cover-/.test(u)).map((u) => new URL(u).pathname);
    chk(again === id && lists.join() === "/data/cover-files.json", "on another page the cover shows, with the list of files fetched and not the picker's", `${again} ${lists.join(" ")}`);
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await page.waitForSelector("[data-cover-credit]", { timeout: 10000 }).catch(() => {});
    const back = await page.evaluate(() => ({ value: document.getElementById("pref-background").value, credit: !!document.querySelector("[data-cover-credit]"), dimHidden: document.getElementById("pref-backgroundDim-row").hidden }));
    chk(back.value === id && back.credit && !back.dimHidden, "Settings opened with a cover chosen holds it, credits it and shows its dimming", JSON.stringify(back));
    /* (Quick settings offered this too, until it went on 13 November 2026: plans/quiet.md, S3.) */
    /* A cover since removed from the site counts as none. */
    await setPrefs(page, { background: "cover:no-such-cover" });
    await page.goto(BASE + "/about/");
    await page.waitForTimeout(800);
    chk(!(await page.evaluate(() => !!document.querySelector(".backdrop"))), "a cover the site no longer has shows no picture");
    /* Drawing every cover's card. */
    const ms = await page.evaluate(async () => {
      const m = await import("/assets/js/background-picker.js");
      const C = await import("/assets/js/engine/cover-backgrounds.js");
      const data = await C.loadCoverChoices();
      const times = [];
      for (let k = 0; k < 3; k++) {
        const root = document.createElement("div");
        root.innerHTML = '<div class="bg-grid__scroll" style="height:400px;overflow:auto"></div>';
        document.body.append(root);
        const t0 = performance.now();
        m.renderCoverGroups(root.firstChild, data, { idPrefix: "c" + k });
        void root.firstChild.scrollHeight;
        times.push(performance.now() - t0);
        root.remove();
      }
      return Math.min(...times);
    });
    chk(ms < 600, `the picker draws all ${total} covers' cards in ${ms.toFixed(0)} ms (under 600)`);
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- the Space pictures: in the picker, behind the page, credited ---- */
  console.log("space pictures in the browser");
  {
    const { context, page, requests, errors } = await fresh();
    const spaceReq = () => requests.filter((u) => u.includes("/assets/img/space/")).map((u) => new URL(u).pathname);
    await setPrefs(page, { background: "" });
    requests.length = 0;
    await page.goto(BASE + "/settings/");
    await settled(page);
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView({ block: "start" }));
    await ready(page);
    await page.waitForTimeout(800);
    chk(spaceReq().length === 0, "while the Space row is far below, none of its sheets or pictures loads", spaceReq().join(" "));
    const t = await rows(page);
    const k = t.findIndex((r) => r.kind === "space");
    const st = await page.evaluate(() => {
      const b = document.querySelector('#bg-grid .bg-grid__open[data-kind="space"]');
      return { labelled: b.closest("h4").nextElementSibling.getAttribute("aria-labelledby") === b.id, options: document.querySelectorAll('#pref-background optgroup[label="Space"] option').length };
    });
    chk(k === K.PICTURE_KINDS.filter((x) => KINDS.some((y) => y.id === x.id)).length && t[k].count === plural(SN) && st.labelled, `the chooser has a Space row, after the other pictures' kinds and before the covers, counting all ${SN}`, JSON.stringify(t[k]));
    chk(st.options === SN, "the hidden select holds an option for each, so the page's Reset and search know them", st.options);
    chk(said("pref-background").includes("{space} pictures of space"), "Search knows the row by the pictures of space too");
    /* Open Space: its sheets load, a sheet for many cards, and never a full picture. */
    await openKind(page, "space");
    await page.waitForTimeout(800);
    const sheets = spaceReq();
    const drawn = await page.evaluate(() => [...document.querySelectorAll("#bg-grid .bg-card__frame")].filter((f) => f.dataset.drawn).length);
    chk(sheets.length >= 1 && sheets.length <= 2 && sheets.every((u) => /^\/assets\/img\/space\/sheets\/space-\d+-[0-9a-f]{10}\.webp$/.test(u)) && drawn > 0 && drawn < SN,
      `in view, the Space thumbnails come from ${sheets.length} sheet${sheets.length === 1 ? "" : "s"}, and only the cards near the view are drawn (${drawn})`, sheets.join(" "));
    const frame = await page.evaluate(() => { const f = document.querySelector("#bg-grid .bg-card__frame[data-drawn]"); const r = f.getBoundingClientRect(); return { w: r.width, h: r.height, bg: f.querySelector(".bg-card__cell").style.backgroundSize }; });
    chk(Math.abs(frame.w / frame.h - 1.6) < 0.05 && /%/.test(frame.bg), "a Space card has a museum card's shape, its cell scaled to fit", JSON.stringify(frame));
    await drawAll(page);
    chk(JSON.stringify(await cardIds(page)) === JSON.stringify(SP.SPACE_BACKGROUNDS.map((b) => b.id)), `Space opened holds all ${SN} pictures`);
    await openKind(page, "");
    /* The search finds a picture by what it shows, and by its telescope. */
    const pick = SP.SPACE_BACKGROUNDS.find((b) => b.object && b.source === "webb") || SP.SPACE_BACKGROUNDS[0];
    const objName = pick.object.split(",")[0].trim();
    await page.fill("#bg-grid-search", objName);
    await page.waitForTimeout(250);
    const found = (await cardIds(page)).filter((id) => !id.startsWith("pic:"));
    chk(found.includes(pick.id) && found.length < 20, `typing an object's name finds its picture ("${objName}", ${found.length} shown)`, found.slice(0, 6).join(" "));
    await page.fill("#bg-grid-search", "James Webb");
    await page.waitForTimeout(250);
    await drawAll(page);
    const webb = await cardIds(page);
    chk(webb.length === SP.SPACE_BACKGROUNDS.filter((b) => b.source === "webb").length && webb.every((id) => id.startsWith("webb-")), `typing "James Webb" finds the Webb pictures (${webb.length})`);
    await page.fill("#bg-grid-search", objName);
    await page.waitForTimeout(250);
    /* Choosing one: saved, behind the page, its file alone, credited. */
    const mark = requests.length;
    await page.click(`#bg-grid [data-background-id="${pick.id}"] .bg-card__pick`);
    await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const on = await page.evaluate((id) => {
      const img = document.querySelector(".backdrop__img");
      const credit = document.querySelector(`[data-background-credit="${id}"]`);
      return {
        value: document.getElementById("pref-background").value, layer: document.documentElement.getAttribute("data-backdrop"),
        src: img && img.currentSrc, w: img && img.naturalWidth, alt: img && img.getAttribute("alt"),
        credit: credit && !credit.hidden ? { text: credit.textContent, links: [...credit.querySelectorAll(".bg-rights__text a")].map((a) => a.href) } : null,
        others: [...document.querySelectorAll("[data-background-credit]")].filter((p) => !p.hidden).length,
        dimHidden: document.getElementById("pref-backgroundDim-row").hidden,
      };
    }, pick.id);
    const prof = await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences.background; });
    chk(on.value === pick.id && prof === pick.id && on.layer === pick.id, "choosing a Space picture saves it and puts it behind the page", JSON.stringify({ value: on.value, layer: on.layer }));
    const files = B.backgroundFiles(pick);
    const got = requests.slice(mark).filter((u) => /\/assets\/img\/(space|backgrounds)\/[^/]+\.(avif|jpg)/.test(u)).map((u) => new URL(u).pathname);
    chk(on.src === (DATA || origin) + files.wideAvif && on.w === SP.SPACE_SIZES.wide[0] && on.alt === "" && got.length === 1 && got[0] === files.wideAvif,
      `on a computer, its wide AVIF alone is fetched, ${SP.SPACE_SIZES.wide[0]} pixels wide, from this site, with an empty alt`, `${on.src} ${on.w} ${got.join(" ")}`);
    const straight = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    chk(!!on.credit && on.others === 1 && straight(on.credit.text).includes(straight(pick.credit)) && on.credit.links.includes(SP.spacePage(pick)) && on.credit.links.includes("https://creativecommons.org/licenses/by/4.0/") && /CC BY 4\.0/.test(on.credit.text),
      "its credit shows under the picker: the credit line as its page gives it, a link to the page and to CC BY 4.0", JSON.stringify(on.credit));
    chk(!on.dimHidden, "the dimming, blur, brightness, saturation, and opacity rows appear for a Space picture");
    for (const theme of ["light", "dark"]) {
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await page.waitForTimeout(200);
      const c = await contrastOnPage(page);
      const bad = judge(c);
      chk(Math.abs(c.dim - 0.88) < 0.02 || c.dim > 0.88, `${theme} theme: at the default dimming (${c.dim}), every color holds its contrast over a Space picture`, bad.join(", "));
      chk(bad.length === 0, `${theme} theme: text, the cursor, errors and rules over a Space picture reach 4.5:1 and 3:1`, bad.join(", "));
    }
    /* A NASA picture's credit says public domain and links its page. */
    const nasa = SP.SPACE_BACKGROUNDS.find((b) => b.source === "nasa");
    /* Settings draws the chosen picture's credit alone (16 November
       2026), so the NASA picture is chosen first. */
    await page.evaluate((id) => { const s = document.getElementById("pref-background"); s.value = id; s.dispatchEvent(new Event("change", { bubbles: true })); }, nasa.id);
    await page.waitForTimeout(200);
    const nc = await page.evaluate((id) => { const p = document.querySelector(`[data-background-credit="${id}"]`); return p && { text: p.textContent, links: [...p.querySelectorAll(".bg-rights__text a")].map((a) => a.href) }; }, nasa.id);
    chk(!!nc && straight(nc.text).includes(straight(nasa.credit)) && /public domain/.test(nc.text) && nc.links.join() === SP.spacePage(nasa), "a NASA picture's credit names NASA's credit, says public domain and links its page", JSON.stringify(nc));
    /* (Quick settings offered this too, until it went on 13 November 2026: plans/quiet.md, S3.) */
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
    /* On a phone, the tall cut. */
    {
      const { context: c2, page: p2, requests: r2 } = await fresh({ width: 390, height: 844 });
      await p2.goto(BASE + "/about/");
      await setPrefs(p2, { background: pick.id });
      await p2.goto(BASE + "/privacy/");
      await p2.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
      const src = await p2.evaluate(() => { const i = document.querySelector(".backdrop__img"); return i && { src: i.currentSrc, w: i.naturalWidth }; });
      const got2 = r2.filter((u) => /\/assets\/img\/space\/[^/]+\.avif/.test(u)).map((u) => new URL(u).pathname);
      chk(!!src && src.src === (DATA || origin) + files.tallAvif && src.w === SP.SPACE_SIZES.tall[0] && got2.join() === files.tallAvif, "on a phone, its tall AVIF alone is fetched", JSON.stringify(src) + " " + got2.join(" "));
      await c2.close();
    }
  }

  /* ---- a random picture after each run ---- */
  console.log("a random picture after each run");
  {
    const surfaceText = (page) => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    async function typeRun(page, ready = () => {}) {
      await page.goto(BASE + "/practice/?mode=words&words=10", { waitUntil: "load" });
      await page.waitForSelector(".tt-char", { timeout: 15000 });
      await page.waitForFunction(() => { const b = document.documentElement.getAttribute("data-backdrop"); const i = document.querySelector(".backdrop__img"); return !b || (i && i.complete); }, null, { timeout: 10000 }).catch(() => {});
      ready();
      await page.click(".tt-stage").catch(() => {});
      const t = await surfaceText(page);
      for (const ch of t) await page.keyboard.type(ch, { delay: 40 });
      await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    }
    const shown = (page) => page.evaluate(() => document.documentElement.getAttribute("data-backdrop"));
    const saved = (page) => page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences; });
    const { context, page, errors, requests } = await fresh();
    await page.goto(BASE + "/settings/");
    await settled(page);
    const row = await page.evaluate(() => {
      const sel = document.getElementById("pref-randomBackground");
      return sel && { value: sel.value, opts: [...sel.options].map((o) => o.value), hint: "", label: document.querySelector('label[for="pref-randomBackground"]').textContent };
    });
    chk(!!row && row.value === "off" && row.label === "Random picture after each run", "Settings has Random picture after each run beside the picture, and it starts off", JSON.stringify(row && { value: row.value, label: row.label }));
    chk(!!row && JSON.stringify(row.opts) === JSON.stringify(["off", "any", "light", "dark", "space", "covers", "everything", ...B.BACKGROUND_GROUPS.map((g) => "kind:" + g.id)]), "its choices are Off, Any picture, a light or a dark picture, a space picture, a cover, any picture or cover, and each kind", row && row.opts.join(" "));
    if (row) row.hint = said("pref-randomBackground");
    chk(!!row && /the Space pictures join in only with A space picture/.test(row.hint), "its hint says Any picture leaves the Space pictures out", row && row.hint);
    chk(!!row && /the covers join in only with A cover or Any picture or cover/.test(row.hint), "its hint says Any picture leaves the covers out", row && row.hint);
    chk(!!row && /picked at random from this set/.test(row.hint) && /dimming and blur stay/.test(row.hint), "its hint says what happens, and that the dimming and blur stay", row && row.hint);
    const start = B.BACKGROUNDS.find((b) => b.tone === "light");
    await setPrefs(page, { background: start.id, backgroundDim: "strong", backgroundBlur: "soft", randomBackground: "off" });
    await typeRun(page);
    await page.waitForTimeout(600);
    chk(await shown(page) === start.id, "off: a run leaves the picture as it is", await shown(page));
    await setPrefs(page, { randomBackground: "dark" });
    const seen = [];
    for (let k = 0; k < 2; k++) {
      const before = await shown(page);
      let mark = 0;
      /* Counted from once the test is on screen, with the picture
         already behind it: what the run itself asks for. */
      await typeRun(page, () => { mark = requests.length; });
      await page.waitForFunction((b) => document.documentElement.getAttribute("data-backdrop") !== b, before, { timeout: 8000 }).catch(() => {});
      await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
      const after = await shown(page);
      const pic = B.backgroundById(after);
      const p = await saved(page);
      const files = requests.slice(mark).filter((u) => /\/assets\/img\/backgrounds\/[^/]+\.(avif|jpg)/.test(u));
      const st = await page.evaluate(() => ({ dim: document.documentElement.getAttribute("data-backdrop-dim"), blur: document.documentElement.getAttribute("data-backdrop-blur") }));
      chk(after !== before && pic && pic.tone === "dark", `dark pictures, run ${k + 1}: a different picture, and a dark one`, `${before} -> ${after}`);
      chk(p.background === after, "the new picture is saved as the choice", p.background);
      chk(p.backgroundDim === "strong" && p.backgroundBlur === "soft" && st.dim === "0.94" && st.blur === "6", "the dimming and blur stay as they were", JSON.stringify(st));
      chk(files.length === 1 && files[0].startsWith((DATA || origin) + "/assets/img/backgrounds/" + after + "-"), "one picture file is fetched for the change, the new one, from this site", files.join(" "));
      seen.push(after);
    }
    await page.goto(BASE + "/privacy/");
    await page.waitForFunction(() => !!document.documentElement.getAttribute("data-backdrop"), null, { timeout: 8000 }).catch(() => {});
    chk(await shown(page) === seen[seen.length - 1], "the picture picked stays on the next page", await shown(page));
    await setPrefs(page, { randomBackground: "kind:night" });
    {
      const before = await shown(page);
      await typeRun(page);
      await page.waitForFunction((b) => document.documentElement.getAttribute("data-backdrop") !== b, before, { timeout: 8000 }).catch(() => {});
      const pic = B.backgroundById(await shown(page));
      chk(!!pic && pic.group === "night" && pic.id !== before, "one kind: the new picture is of that kind", pic && pic.id);
    }
    await setPrefs(page, { background: "", randomBackground: "any" });
    await typeRun(page);
    await page.waitForFunction(() => !!document.documentElement.getAttribute("data-backdrop"), null, { timeout: 8000 }).catch(() => {});
    chk(!!B.backgroundById(await shown(page)), "with None chosen, a run puts a picture on", await shown(page));
    /* A cover: a run puts on a cover, fetching the list of covers' files
       and the one cover. */
    await setPrefs(page, { background: "", randomBackground: "covers" });
    {
      let mark = 0;
      await typeRun(page, () => { mark = requests.length; });
      await page.waitForFunction(() => /^cover:/.test(document.documentElement.getAttribute("data-backdrop") || ""), null, { timeout: 10000 }).catch(() => {});
      await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
      const now = await shown(page);
      const got = requests.slice(mark).filter((u) => /\/assets\/img\/covers\/[^/]+\.avif|\/data\/cover-/.test(u)).map((u) => new URL(u).pathname);
      const key = B.coverKeyOf(now || "");
      chk(!!key && (await saved(page)).background === now && got.includes("/data/cover-files.json") && got.filter((u) => u.endsWith(".avif")).length === 1 && got.some((u) => u.startsWith(`/assets/img/covers/${key}-`)) && !got.includes("/data/cover-backgrounds.json"),
        "A cover: a run puts a cover on, saved, with the list of covers' files and the one cover fetched, not the picker's list", `${now} ${got.join(" ")}`);
    }
    /* A space picture: a run puts on a Space picture, one file. */
    await setPrefs(page, { background: "", randomBackground: "space" });
    {
      let mark = 0;
      await typeRun(page, () => { mark = requests.length; });
      await page.waitForFunction(() => /^(webb|hubble|nasa)-/.test(document.documentElement.getAttribute("data-backdrop") || ""), null, { timeout: 10000 }).catch(() => {});
      await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
      const now = await shown(page);
      const got = requests.slice(mark).filter((u) => /\/assets\/img\/(space|backgrounds)\/[^/]+\.(avif|jpg)/.test(u)).map((u) => new URL(u).pathname);
      chk(B.isSpaceBackground(now) && (await saved(page)).background === now && got.length === 1 && got[0] === `/assets/img/space/${now}-${B.backgroundById(now).v}-wide.avif`,
        "A space picture: a run puts a Space picture on, saved, with its one wide file fetched", `${now} ${got.join(" ")}`);
    }
    /* (Quick settings offered this too, until it went on 13 November 2026: plans/quiet.md, S3.) */
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- None: the picture at full strength, with a halo on the text ---- */
  console.log("no dimming");
  {
    const { context, page, errors } = await fresh();
    const busy = B.backgroundById("strawberry-thief") || B.BACKGROUNDS[0];
    await setPrefs(page, { background: busy.id, backgroundDim: "none", themePreset: "" });
    await page.goto(BASE + "/practice/");
    await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 }).catch(() => {});
    await page.waitForFunction(() => document.documentElement.getAttribute("data-backdrop-dim") !== null, null, { timeout: 10000 }).catch(() => {});
    const st = await page.evaluate(() => {
      const layer = document.querySelector(".backdrop");
      const ch = document.querySelector(".tt-char");
      const btn = document.querySelector(".site-main input, .site-main .btn");
      return {
        dim: document.documentElement.getAttribute("data-backdrop-dim"),
        opacity: layer ? getComputedStyle(layer, "::after").opacity : null,
        style: (document.getElementById("backdrop-style") || {}).textContent || "",
        halo: ch ? getComputedStyle(ch).textShadow : "no .tt-char",
        filled: btn ? getComputedStyle(btn).textShadow : "none",
      };
    });
    chk(st.dim === "0", 'None paints data-backdrop-dim="0"', st.dim);
    chk(st.opacity === "0", "the layer over the picture has opacity 0", st.opacity);
    chk(!/--fg-|--accent|--bad/.test(st.style), "no color is moved under None", st.style);
    chk(st.halo && st.halo !== "none", "the typing text has a halo of the page color under None", st.halo);
    chk(st.filled === "none", "a field or a filled button has no halo", st.filled);
    await page.waitForFunction(() => !!document.querySelector(".backdrop__img.is-loaded"), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(600); // the picture fades in over 0.4 s
    await page.screenshot({ path: path.join(process.env.SHOT_DIR || "/tmp", "bg-none-light.png") });
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(process.env.SHOT_DIR || "/tmp", "bg-none-dark.png") });
    await page.emulateMedia({ forcedColors: "active" });
    const fc = await page.evaluate(() => getComputedStyle(document.querySelector(".tt-char")).textShadow);
    chk(fc === "none", "no halo in a high contrast mode", fc);
    await page.emulateMedia({ forcedColors: "none" });
    await setPrefs(page, { backgroundDim: "medium" });
    await page.goto(BASE + "/practice/");
    await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 }).catch(() => {});
    await page.waitForFunction(() => document.documentElement.getAttribute("data-backdrop-dim") !== null, null, { timeout: 10000 }).catch(() => {});
    const med = await page.evaluate(() => ({ dim: document.documentElement.getAttribute("data-backdrop-dim"), halo: getComputedStyle(document.querySelector(".tt-char")).textShadow }));
    chk(med.dim === "0.88" && med.halo === "none", "under Medium there is no halo", JSON.stringify(med));
    await page.goto(BASE + "/settings/");
    await settled(page);
    const hint = await page.evaluate(() => ({ text: "", opts: [...document.getElementById("pref-backgroundDim").options].map((o) => o.value) }));
    hint.text = said("pref-backgroundDim");
    chk(/None shows the picture at full strength/.test(hint.text) && /At Strong, Medium, and Light/.test(hint.text), "the Dimming hint names None and says what it does", hint.text);
    chk(JSON.stringify(hint.opts) === JSON.stringify(B.DIM_LEVELS.map((d) => d.id)), "the Dimming choices are Strong, Medium, Light and None", hint.opts.join(" "));
    chk(errors.length === 0, "no uncaught error", errors.join(" | "));
    await context.close();
  }

  /* ---- /license/ credits every set and picture ---- */
  {
    const { context, page } = await fresh();
    await page.goto(BASE + "/license/");
    /* The build sets curly quotes in page text (the style review's
       curly-copy); the records keep them straight ("Villa d'Este"). */
    const text = (await page.evaluate(() => document.querySelector("main").innerText)).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    const links = await page.evaluate(() => [...document.querySelectorAll("main a")].map((a) => a.href));
    const missing = [];
    for (const t of recorded) if (!text.includes(t.credit.by) || !links.includes(t.credit.url)) missing.push(t.id);
    for (const b of B.BACKGROUNDS) if (!text.includes(b.title) || !links.includes(B.museumPage(b))) missing.push(b.id);
    chk(missing.length === 0, "/license/ credits every recorded set and every picture, with links", missing.join(" "));
    const straight = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    const spaceMissing = SP.SPACE_BACKGROUNDS.filter((b) => !text.includes(straight(b.title)) || !text.includes(straight(b.credit)) || !links.includes(SP.spacePage(b))).map((b) => b.id);
    chk(spaceMissing.length === 0 && links.includes("https://creativecommons.org/licenses/by/4.0/") && /does not mean that NASA, ESA, or the Canadian Space Agency endorses/.test(text),
      "/license/ credits every Space picture with its credit line and a link to its page, links CC BY 4.0, and says no agency endorses the site", spaceMissing.join(" "));
    await context.close();
  }
  await browser.close();
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
