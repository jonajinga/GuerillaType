/* The "Level and XP" section of /stats/ (engine/skill.js).

   What it says, top to bottom: the level of the track used most lately
   and its effective speed, how far to the next level, the XP and its
   four parts, when it was last measured; what changed in the last
   month, hand by hand and row by row; how much of the word list and
   which keys are mastered at the next level's speed; the other tracks;
   and how all of it works, in a paragraph.

   The level, XP and speed are the stored reading (what the results
   card said after the last run), so this page and the card cannot
   disagree. Mastery is worked out here from the table and the
   language's reference list, which this page fetches (engine/
   skill-ref.js). Every count is computed from the data. Text only,
   through textContent. */

import { mainTrack, daysSince, masteryTarget, parseTrackId, keyMastery, listMastery, describeChanges, PARAMS } from "../engine/skill.js";
import { loadReference } from "../engine/skill-ref.js";
import { trackLabel, bandWords, toNext, levelMeterHtml, effSpeed } from "./xp-view.js";
import { speedText, speedUnit } from "../util/speed-unit.js";

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const pct = (x) => `${Math.round((Number(x) || 0) * 100)}%`;
const list = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export function languageName(code) {
  try {
    const n = new Intl.DisplayNames(["en"], { type: "language" }).of(code);
    if (n && n !== code) return n;
  } catch {}
  return code === "en" ? "English" : String(code || "English");
}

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

const li = (text) => { const el = document.createElement("li"); el.textContent = text; return el; };

/* Fill the section. `root` is the <section>; returns a promise that
   settles once the mastery lines are in (the gates wait for it through
   the section's data-state). */
export async function paintSkill(root, profile, now = Date.now()) {
  if (!root) return;
  const q = (k) => root.querySelector(`[data-xp="${k}"]`);
  const tracks = (profile && profile.skill && profile.skill.tracks) || {};
  const tid = mainTrack(profile, now);
  root.hidden = false;
  /* The page's contents (contents.js) mark the section in view as the
     page scrolls; tell them this one has appeared above the others. */
  try { window.dispatchEvent(new Event("scroll")); } catch {}
  const detail = q("detail");
  detail.textContent = "";
  if (!tid) {
    q("level").textContent = "None yet";
    q("line").textContent = "Your level shows after a few runs of 30 seconds or more. Each one measures how fast and how accurately you press each key.";
    q("meter").innerHTML = "";
    q("sub").textContent = "";
    root.dataset.state = "ready";
    return;
  }
  const t = tracks[tid];
  const cur = t.cur;
  const lang = t.lang || "en";
  q("level").textContent = fmt(cur.l);
  q("line").textContent = `${effSpeed(cur.w)} effective speed on everyday ${languageName(lang)}, mistakes included, on ${trackLabel(tid)}. Level ${fmt(cur.l)} is ${bandWords(cur.l)}; ${toNext(cur.l, cur.w)}.`;
  q("meter").innerHTML = levelMeterHtml(cur.l, cur.w);
  q("sub").textContent = `${fmt(cur.x)} XP: ${fmt(cur.p[0])} for speed, ${fmt(cur.p[1])} for keys, ${fmt(cur.p[2])} for words, ${fmt(cur.p[3])} for consistency. ${lastMeasured(cur.at, now)}`;

  const ul = document.createElement("ul");
  ul.className = "stats-level__list";
  const change = monthAgo(profile.skill.days, tid);
  if (change) {
    const lines = describeChanges(change.before, change.after, 3);
    if (lines.length) {
      const h = document.createElement("p");
      h.className = "stats-level__head";
      h.textContent = `In the last ${change.age >= 25 ? "month" : `${fmt(change.age)} days`}:`;
      detail.append(h);
      const changes = document.createElement("ul");
      changes.className = "stats-level__list";
      for (const l of lines) changes.append(li(l));
      detail.append(changes);
    }
  }
  detail.append(ul);

  /* Mastery, at the next level's floor (the owner's decision 7). */
  root.dataset.state = "loading";
  const ref = await loadReference(lang);
  const target = masteryTarget(cur.l);
  if (ref) {
    const missed = new Set();
    const cutoff = now - 14 * 86400000;
    for (const [w, e] of Object.entries(profile.missedWords || {})) if (e && Number(e.last) >= cutoff) missed.add(w);
    const lm = listMastery(t, ref.words, target, PARAMS, missed);
    const km = keyMastery(t, ref, target, PARAMS);
    ul.append(li(`Mastery of ${languageName(lang)} 1k at ${speedText(target, speedUnit())}: ${pct(lm.share)} (${fmt(lm.mastered)} of ${fmt(lm.of)} words, at 95% accuracy or better).`));
    const k = km.kinds;
    ul.append(li(`Solid keys at ${speedText(target, speedUnit())}: ${fmt(k.letters.solid)} of ${fmt(k.letters.of)} letters, ${fmt(k.digits.solid)} of ${fmt(k.digits.of)} digits, ${fmt(k.punctuation.solid)} of ${fmt(k.punctuation.of)} punctuation keys.${km.slowest.length ? ` Slowest letters: ${list(km.slowest)}.` : ""}`));
  }
  /* The other tracks, measured or not, newest first. */
  const others = Object.keys(tracks).filter((id) => id !== tid && parseTrackId(id) && tracks[id].cur)
    .sort((a, b) => (tracks[b].cur.at - tracks[a].cur.at) || (a < b ? -1 : 1));
  for (const id of others) {
    const c = tracks[id].cur;
    ul.append(li(`Level ${fmt(c.l)} on ${trackLabel(id)}: ${effSpeed(c.w)}, ${fmt(c.x)} XP. ${lastMeasured(c.at, now)}`));
  }
  root.dataset.state = "ready";
}
