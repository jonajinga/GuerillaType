/* The "Level and measured speed" section of /stats/ (engine/skill.js).

   What it says, top to bottom: the level of the track used most lately
   and its measured speed, how far to the next level, when it was last
   measured; what changed in the last
   month, hand by hand and row by row; which keys are solid and how many
   words of each list typed on the track lately are mastered, at the
   next level's speed; the other tracks; and how all of it works, in a
   paragraph (stats.njk).

   The level and the measured speed are the stored reading (what the results
   card said after the last run), so this page and the card cannot
   disagree. Mastery is worked out here from the table and the word
   lists, which this page fetches (engine/skill-ref.js and the lists
   themselves). Every count is computed from the data.

   skillLines() is the whole of what the section says, as plain strings,
   from a profile and the word lists it was handed: pure, so the
   simulator (scripts/check-xp-levels.mjs) holds the page to the
   engine's own numbers in Node and again in the browser. paintSkill()
   draws it, text only, through textContent. */

import { mainTrack, daysSince, masteryTarget, parseTrackId, keyMastery, listMastery, describeChanges, listLanguage, langScript, runTrack, trackLang, PARAMS } from "../engine/skill.js";
import { isOwnList, getWordList, ownListName } from "../engine/own-lists.js";
import { themedName, wordsFor } from "../engine/themed-lists.js";
import { loadReference, referenceList } from "../engine/skill-ref.js";
import { trackLabel, bandWords, toNext, levelMeterHtml, effSpeed, languageName } from "./xp-view.js";
import { speedText, speedValue, speedUnit, ruleText } from "../util/speed-unit.js";
import { partFailed } from "./part-error.js";
import { measuredReadings, trendOf, rankCardWeeks } from "./measured-view.js";
import { ownShown } from "../engine/kept-rank.js";

/* Your rank, large (social/rank-tag.js). Loaded with the page, not with
   this file, which the simulator also reads in Node. */
const paintOwnRank = (el, level, speed, profile) =>
  import("../social/rank-tag.js").then((m) => m.paintOwnRank(el, level, speed, profile)).catch(() => {});

export { languageName };

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const pct = (x) => `${Math.round((Number(x) || 0) * 100)}%`;
const list = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export function lastMeasured(atMin, now = Date.now()) {
  const d = daysSince(atMin, now);
  return d === 0 ? "Last measured today." : d === 1 ? "Last measured yesterday." : `Last measured ${fmt(d)} days ago.`;
}

/* The day reading closest to a month before the newest one, for "in the
   last month": at least a week back, or none. */
function monthAgo(days, tid) {
  const have = Object.keys(days || {}).filter((d) => days[d] && Array.isArray(days[d][tid])).sort();
  if (have.length < 2) return null;
  const last = have[have.length - 1];
  const lastT = Date.parse(last + "T00:00:00Z");
  let pick = null;
  for (const d of have) {
    const age = (lastT - Date.parse(d + "T00:00:00Z")) / 86400000;
    if (age < 7) continue;
    if (!pick || Math.abs(age - 30) < Math.abs(pick.age - 30)) pick = { d, age };
  }
  return pick ? { before: days[pick.d][tid][4], after: days[last][tid][4], age: Math.round(pick.age) } : null;
}

const LIST_MODES = new Set(["time", "words", "zen", "adaptive"]);
/* The word lists whose mastery the section shows for a track: the
   language's 1k list it is read in, then up to three more typed on the
   track in the last 30 days, most runs first. A list in another
   alphabet than the track's is typed on another track. */
export function listsFor(profile, tid, now = Date.now()) {
  const t = parseTrackId(tid);
  const track = profile && profile.skill && profile.skill.tracks && profile.skill.tracks[tid];
  if (!t || !track) return [];
  const main = referenceList(trackLang(tid, track));
  const since = now - 30 * 86400000;
  const count = new Map();
  for (const s of Array.isArray(profile.sessions) ? profile.sessions : []) {
    if (!s || s.suspect || !LIST_MODES.has(s.mode) || typeof s.lang !== "string" || !/^[a-z0-9-]{1,40}$/.test(s.lang)) continue;
    if (!(Date.parse(s.at) >= since) || runTrack(s) !== tid || s.lang === main) continue;
    const lang = listLanguage(s.lang);
    if (lang ? langScript(lang) !== t.script : t.script !== "latn") continue;
    count.set(s.lang, (count.get(s.lang) || 0) + 1);
  }
  const more = [...count].sort((a, b) => (b[1] - a[1]) || (a[0] < b[0] ? -1 : 1)).slice(0, 3).map(([id]) => id);
  return [main, ...more];
}

/* What the section says. `ref` is the reference of the track's
   language (engine/skill-ref.js); `words` maps a list id to its words,
   for the lists listsFor names (a list missing from it is left out);
   `listName` names a list id. Returns null when there is no level yet. */
export function skillLines(profile, { ref = null, words = new Map(), listName = (id) => id, now = Date.now(), unit = speedUnit(profile) } = {}) {
  const tracks = (profile && profile.skill && profile.skill.tracks) || {};
  const tid = mainTrack(profile, now);
  if (!tid) return null;
  const t = tracks[tid];
  const cur = t.cur;
  const lang = trackLang(tid, t);
  const out = {
    track: tid,
    level: cur.l,
    xp: cur.x,
    wpm: cur.w,
    line: `${effSpeed(cur.w, unit)} measured speed on everyday ${languageName(lang)}, mistakes included, on ${trackLabel(tid)}. Level ${fmt(cur.l)} is ${bandWords(cur.l, unit)}; ${toNext(cur.l, cur.w, unit)}.`,
    sub: lastMeasured(cur.at, now),
    changes: null,
    mastery: null,
    others: [],
  };
  const change = monthAgo(profile.skill.days, tid);
  if (change) {
    const lines = describeChanges(change.before, change.after, 3);
    if (lines.length) out.changes = { head: `In the last ${change.age >= 25 ? "month" : `${fmt(change.age)} days`}:`, lines };
  }
  /* Mastery, at the next level's floor (the owner's decision 7). */
  if (ref) {
    const target = masteryTarget(cur.l);
    const at = ruleText(target, unit);
    const km = keyMastery(t, ref, target, PARAMS);
    const k = km.kinds;
    const seen = km.letters.filter((x) => x.n >= PARAMS.SOLID_KEY_N);
    const avg = seen.length ? seen.reduce((a, x) => a + x.wpm, 0) / seen.length : null;
    const keys = `Solid keys: ${fmt(k.letters.solid)} of ${fmt(k.letters.of)} letters${k.letters.keys.length ? ` (${list(k.letters.keys)})` : ""}, ${fmt(k.digits.solid)} of ${fmt(k.digits.of)} digits, ${fmt(k.punctuation.solid)} of ${fmt(k.punctuation.of)} punctuation keys.`
      + (avg != null ? ` Your letters average ${speedText(avg, unit)}.` : "")
      + (km.slowest.length ? ` Slowest letters: ${list(km.slowest)}.` : "");
    const wordLines = [];
    for (const id of listsFor(profile, tid, now)) {
      const w = words.get(id);
      if (!Array.isArray(w) || !w.length) continue;
      const lm = listMastery(t, w, target, PARAMS);
      wordLines.push({ id, mastered: lm.mastered, of: lm.of, text: `In ${listName(id)}, ${pct(lm.share)} of the words are mastered (${fmt(lm.mastered)} of ${fmt(lm.of)}).` });
    }
    out.mastery = {
      target,
      head: `At ${at}, the floor of level ${fmt(cur.l + 1)}:`,
      keys,
      solid: { letters: k.letters.solid, digits: k.digits.solid, punctuation: k.punctuation.solid, of: k.letters.of, names: k.letters.keys },
      letterAvg: avg,
      words: wordLines,
    };
  }
  /* The other tracks with a level, newest first. */
  const others = Object.keys(tracks).filter((id) => id !== tid && parseTrackId(id) && tracks[id].cur)
    .sort((a, b) => (tracks[b].cur.at - tracks[a].cur.at) || (a < b ? -1 : 1));
  for (const id of others) {
    const c = tracks[id].cur;
    out.others.push({ track: id, level: c.l, xp: c.x, text: `Level ${fmt(c.l)} on ${trackLabel(id)}: ${effSpeed(c.w, unit)} measured speed. ${lastMeasured(c.at, now)}` });
  }
  return out;
}

const li = (text) => { const el = document.createElement("li"); el.textContent = text; return el; };

/* A word list's words, fetched once; the 1k lists come with their
   reference. A failed fetch is forgotten, so Try again asks again. */
const wordCache = new Map();
function loadWords(id) {
  /* One of your word lists is in this browser, not on the site. */
  if (isOwnList(id)) { const l = getWordList(id); return l ? Promise.resolve(l.items) : Promise.reject(new Error("not here")); }
  if (!wordCache.has(id)) {
    const p = fetch(`/data/words/${wordsFor(id).file}.json`, { cache: "default" })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((j) => (Array.isArray(j) ? j : j && Array.isArray(j.words) ? j.words : []))
      .then((words) => { const { top } = wordsFor(id); return top ? words.slice(0, top) : words; });
    p.catch(() => wordCache.delete(id));
    wordCache.set(id, p);
  }
  return wordCache.get(id);
}

function listNamer(root) {
  let names = {};
  try {
    const el = (root && root.ownerDocument || document).getElementById("mode-bests-names");
    names = (JSON.parse(el.textContent) || {}).lists || {};
  } catch {}
  return (id) => names[id] || themedName(id) || ownListName(id) || id;
}

/* Fill the section. `root` is the <section>; returns a promise that
   settles once the mastery lines are in (the gates wait for it through
   the section's data-state: "ready", or "failed" with a way to try
   again). */
/* A card's tooltip, or none: kept in step if the tooltip is built. */
function setTip(el, text) {
  if (text) el.setAttribute("data-tip", text); else el.removeAttribute("data-tip");
  if (el._tippy) el._tippy.setContent(text);
}
export async function paintSkill(root, profile, now = Date.now()) {
  if (!root) return;
  const q = (k) => root.querySelector(`[data-xp="${k}"]`);
  root.hidden = false;
  /* The page's contents (contents.js) mark the section in view as the
     page scrolls; tell them this one has appeared above the others. */
  try { window.dispatchEvent(new Event("scroll")); } catch {}
  const detail = q("detail");
  detail.textContent = "";
  const first = skillLines(profile, { now });
  const ownRank = root.querySelector("[data-rank-own]");
  if (!first) {
    paintOwnRank(ownRank, 0);
    q("level").textContent = "None yet";
    /* Said in a tooltip on the card, not as a line (the declutter,
       December 9, 2026). */
    q("line").textContent = "";
    const card = q("level").closest(".stats-level");
    if (card) setTip(card, "Your level shows after a few runs of 30 seconds or more. Each one measures how fast and how accurately you press each key.");
    q("meter").innerHTML = "";
    q("sub").textContent = "";
    root.dataset.state = "ready";
    return;
  }
  const tracks = profile.skill.tracks;
  const t = tracks[first.track];
  /* Your rank, over the level (engine/rank.js). */
  const unit = speedUnit(profile);
  /* How long the next rank may take (release 256; stats/measured-view.js),
     after "to go", only when the last weeks are clearly rising. */
  const shown = ownShown(profile);
  const weeks = rankCardWeeks(trendOf(measuredReadings(profile, now).points, now), first.wpm, shown ? shown.rank.from : first.level);
  paintOwnRank(ownRank, first.level, (w) => ruleText(w, unit), profile).then(() => {
    const next = weeks && ownRank && ownRank.querySelector("[data-rank-own-next]");
    if (next && next.textContent && !next.textContent.endsWith(weeks) && next.textContent !== "The highest rank") next.textContent += weeks;
  });
  { const card = q("level").closest(".stats-level"); if (card) setTip(card, ""); }
  q("level").textContent = fmt(first.level);
  q("line").textContent = first.line;
  q("meter").innerHTML = levelMeterHtml(first.level, first.wpm);
  q("sub").textContent = first.sub;
  if (first.changes) {
    const h = document.createElement("p");
    h.className = "stats-level__head";
    h.textContent = first.changes.head;
    const changes = document.createElement("ul");
    changes.className = "stats-level__list";
    for (const l of first.changes.lines) changes.append(li(l));
    detail.append(h, changes);
  }
  const masteryBox = document.createElement("div");
  masteryBox.dataset.xp = "mastery";
  detail.append(masteryBox);
  const othersUl = document.createElement("ul");
  othersUl.className = "stats-level__list";
  othersUl.dataset.xp = "others";
  for (const o of first.others) othersUl.append(li(o.text));
  if (first.others.length) {
    const h = document.createElement("p");
    h.className = "stats-level__head";
    h.textContent = "Your other levels:";
    detail.append(h, othersUl);
  }

  /* Mastery needs the word lists, fetched here. If one does not come,
     the rest of the section stands, with a line that says so and a way
     to try again. */
  const fill = async () => {
    root.dataset.state = "loading";
    masteryBox.textContent = "";
    const lang = trackLang(first.track, t);
    const ids = listsFor(profile, first.track, now);
    const [ref, ...lists] = await Promise.all([
      loadReference(lang).then((r) => { if (!r) throw new Error("no reference"); return r; }),
      ...ids.slice(1).map((id) => loadWords(id).then((w) => [id, w], () => null)),
    ]);
    const words = new Map([[ids[0], ref.words], ...lists.filter(Boolean)]);
    const lines = skillLines(profile, { ref, words, listName: listNamer(root), now });
    if (!root.isConnected) return;
    const m = lines.mastery;
    const h = document.createElement("p");
    h.className = "stats-level__head";
    h.textContent = m.head;
    const ul = document.createElement("ul");
    ul.className = "stats-level__list";
    ul.append(li(m.keys));
    for (const w of m.words) ul.append(li(w.text));
    masteryBox.append(h, ul);
    root.dataset.state = "ready";
  };
  try {
    await fill();
  } catch (e) {
    if (!root.isConnected) return;
    partFailed(masteryBox, {
      text: "Which keys are solid and which words are mastered could not be worked out, because a word list did not load.",
      retry: async () => { await fill(); },
      error: e,
    });
    root.dataset.state = "failed";
  }
}
