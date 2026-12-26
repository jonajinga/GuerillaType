/* A rank beside a codename (plans/guerrilla-theme.md, items 1 and 2; the
   owner, 22 November 2026: "Definitely add their ranks to their
   handles").

   Wherever a codename is shown, the rank's name and its 16 px insignia
   come before it: "Scout BrassKestrel482". The rank's number comes from
   the account service beside the codename (`rankNo`, workers/api/src/
   social/ranks.ts); with none, the codename shows alone. The insignia
   says nothing to a screen reader: the rank's name beside it does.

   Ink and paper are the theme's (--rank-ink, --rank-paper, set in
   components/social.css); brass is the one fixed color.

   After the codename, the country flag its owner shows, if any (release
   flags; social/name-flags.js): "Scout BrassKestrel482" and a 16 by 12
   flag on the same line, named for a screen reader. */

import { rankByNo, nextRankText, paceLine, gradeOf } from "../engine/rank.js";
import { ownShown } from "../engine/kept-rank.js";
import { insigniaSvg, patchSvg } from "../og/rank-art.js";
import { getActive } from "../profiles.js";
import { myCodename } from "./worn.js";
import { ownStanding, waitLine } from "./own-standing.js";
import { ownFlag, flagOfHandle, flagNode } from "./name-flags.js";

/* Your own rank, from this browser: the rank kept in the open profile
   (engine/rank.js), earned by ten qualifying runs and never lost. */
export function ownRankNo() {
  try {
    const s = ownShown(getActive());
    return s ? s.rank.n : null;
  } catch { return null; }
}

/* The rank to show beside a codename. The account service's rank stands
   on the level a profile last published, which can trail what you have
   typed since; so your own codename always takes this browser's rank,
   the one You shows (the owner, 23 November 2026: "my profile/account
   has me as two different ranks"). Everyone else's comes from the
   service.

   PROVEN, on ranked boards, in duels and in live races (release 612d):
   there the service sends the rank ranked runs earned, and your own row
   shows it as everyone's does. */
export const PROVEN = Object.freeze({ proven: true });
export function rankFor(codename, rankNo, { proven = false } = {}) {
  if (proven) return rankNo;
  let me = "";
  try { me = myCodename(); } catch { /* no session */ }
  if (me && codename && String(codename) === me) { const own = ownRankNo(); if (own) return own; }
  return rankNo;
}

/* The rank tag: the insignia and the rank's name, or null. */
export function rankTag(rankNo, { size = 16 } = {}) {
  const r = rankByNo(rankNo);
  if (!r) return null;
  const s = document.createElement("span");
  s.className = "rank-tag";
  s.dataset.rank = r.id;
  s.innerHTML = insigniaSvg(r.n, { size });
  const name = document.createElement("span");
  name.className = "rank-tag__name";
  name.textContent = r.name;
  s.append(name);
  return s;
}

/* Write a codename into `el`, with its rank before it when there is
   one. `el` keeps its own class and attributes; only its contents change. */
export function setCodename(el, codename, rankNo, opts) {
  if (!el) return el;
  rankNo = rankFor(codename, rankNo, opts);
  el.textContent = "";
  const tag = rankTag(rankNo);
  if (tag) el.append(tag, " ");
  const name = document.createElement("span");
  name.className = "codename";
  // A codename is a name: a browser's translator leaves it alone.
  name.setAttribute("translate", "no");
  name.textContent = String(codename || "");
  el.append(name);
  if (tag) el.dataset.rank = tag.dataset.rank; else delete el.dataset.rank;
  /* The country flag its owner shows beside it, if any (release flags;
     social/name-flags.js), inline after the codename on its baseline. */
  const flag = flagNode(flagFor(codename));
  if (flag) name.append(flag);
  return el;
}

/* The country flag beside a codename: your own from this browser's
   choice, everyone else's from the account service; "" for none. */
export function flagFor(codename) {
  let me = "";
  try { me = myCodename(); } catch { /* no session */ }
  if (me && codename && String(codename) === me) { try { return ownFlag(getActive()); } catch { return ""; } }
  return flagOfHandle(codename);
}

/* A new span holding a rank and a codename. */
export function codenameNode(codename, rankNo, cls = "", opts) {
  const s = document.createElement("span");
  if (cls) s.className = cls;
  return setCodename(s, codename, rankNo, opts);
}

/* "Scout BrassKestrel482", in words: for a label or a message. */
export function codenameText(codename, rankNo, opts) {
  const r = rankByNo(rankFor(codename, rankNo, opts));
  return r ? `${r.name} ${codename}` : String(codename || "");
}

/* The rank's patch at the lower left of a picture (social/person.js),
   on pictures 32 px and larger; a smaller disc hides it (social.css).
   Only where the rank is not written beside the picture: one insignia
   for a person in one place (release 252). */
export function patchNode(rankNo) {
  const r = rankByNo(rankNo);
  if (!r) return null;
  const s = document.createElement("span");
  s.className = "disc__patch";
  s.setAttribute("aria-hidden", "true");
  s.dataset.rank = r.id;
  s.innerHTML = patchSvg(r.n, { width: 28 });
  return s;
}

/* Your own rank, large (You and Stats): the 48 px insignia, the rank's
   name, the grade as pips under it and where the next one begins ("Courier at 40 wpm"), from this
   browser's kept rank (engine/rank.js), in both builds, and under them
   the pace when it is another rank ("Typing at Squad Leader pace this
   week"). `el` holds [data-rank-own-mark], [data-rank-own-name],
   [data-rank-own-next], [data-rank-own-pace] and
   [data-rank-own-wait]; it is hidden while
   there is no level (`level` 0). `profile` is the open one by default.
   `speed` writes a
   speed in the person's unit (util/speed-unit.js speedText). */
export function paintOwnRank(el, level, speed, profile = getActive()) {
  if (!el) return null;
  const s = level ? ownShown(profile) : null;
  const r = s && s.level ? s.rank : null;
  el.hidden = !r;
  if (!r) return null;
  el.dataset.rank = r.id;
  const q = (k) => el.querySelector(`[data-rank-own-${k}]`);
  q("mark").innerHTML = insigniaSvg(r.n, { size: 48, pips: gradeOf(r.n, s.level) });
  q("name").textContent = r.name;
  const next = nextRankText(r.from, speed);
  q("next").textContent = next || "The highest rank";
  const pace = q("pace");
  if (pace) { pace.textContent = paceLine(s); pace.hidden = !pace.textContent; }
  /* A rank others do not see yet says when they will (release 612d). */
  const wait = q("wait");
  if (wait) { wait.textContent = waitLine(ownStanding(), r.n); wait.hidden = !wait.textContent; }
  return r;
}

/* A line of words that names someone: the rank tag goes in before the
   first place it names them. Words that already say the rank ("Scout
   BrassKestrel482 asked you to a duel.") lose it to the tag, which
   carries the name itself; words with the codename alone gain it. Text
   nodes only; nothing else in `root` changes. True when the tag went in,
   so the caller's picture can leave its patch off (release 252). */
export function insigniaInLine(root, codename, rankNo) {
  const r = rankByNo(rankFor(codename, rankNo));
  if (!root || !r || !codename) return false;
  const doc = root.ownerDocument;
  for (const words of [`${r.name} ${codename}`, String(codename)]) {
    const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const at = t.nodeValue.indexOf(words);
      if (at < 0) continue;
      const rest = t.splitText(at);
      if (words === String(codename)) rest.before(rankTag(r.n), " ");
      else {
        rest.nodeValue = rest.nodeValue.slice(r.name.length);
        rest.before(rankTag(r.n));
      }
      return true;
    }
  }
  return false;
}

/* For a line of words with a codename in it: the rank and codename as a
   node when there is a rank, or the codename as plain words when there
   is none, so a row without one is just as it was. */
export const codenameBits = (codename, rankNo, opts) => (rankByNo(rankFor(codename, rankNo, opts)) || flagFor(codename) ? codenameNode(codename, rankNo, "", opts) : String(codename || ""));

/* A codename too long for its row breaks where its words meet, "Wandering"
   over "Meridian009", or before its figures, and never inside a word or
   inside the figures. `el` is the codename's own element (rank-tag.js). */
export function breakable(el) {
  const t = el && el.firstChild;
  if (!t || t.nodeType !== 3) return;
  const parts = t.textContent.split(/(?<=[a-z])(?=[A-Z0-9])/);
  if (parts.length > 1) t.replaceWith(...parts.flatMap((p, k) => (k ? [document.createElement("wbr"), p] : [p])));
}
