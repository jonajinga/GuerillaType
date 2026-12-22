/* The list a finish ends on (release 405; plans/duels-and-live-races.md,
   D4): who came first, second and so on, one row for each person. A duel
   ends on it with two rows; a live race will end on it with more, so
   the two finishes look alike, and nothing in it is a duel's own word.

   placeList(rows) -> <ol class="place-list">. A row is
     { place, handle, pic, rankNo, you, wpm, acc, ms, mark, won, note, rating }
   `place` is the number (a tie gives both rows 1; 0 is no place yet), `you` marks the
   viewer's own row with the word "You", `won` puts the trophy on the
   row, `ms` is the run's time as the service keeps it, shown to the
   thousandth ("0:06.802"; left out where there is none), and `note` is
   one short line under the row, or nothing.
   `mark` is the racer's mark in a race (util/racer-mark.js), beside the
   picture and named in the label.
   `rating` is the person's season rating when it is known and shown
   (social/ratings-of.js): a small line, "Rating 2,180", under the
   codename, and ", rating 2,180" in the row's label. The
   speed is in the person's own unit. Each row is labeled in words for a
   screen reader: "1st, CedarHeron219, 91 wpm, 98.4%". A codename is
   whole, and wraps onto a line of its own before it is cut.

   One line a person (release 564; the owner's approval of the duels and
   race board, December 19, 2026): the place, on a medal's color for the
   first three as the leaderboards draw them; the picture, with the rank's
   patch on it in place of the rank's name before the codename; the
   codename, or "You" on the viewer's own row (the codename stays in the
   row's label, and in the page for anything that reads it); and the
   figures at the row's end at every width. */
import { discNode } from "./person.js";
import { setCodename, PROVEN } from "./rank-tag.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { markName, markNode } from "../util/racer-mark.js";
import { exactTime, spokenTime } from "../util/exact-time.js";
import { icon } from "../util/icons.js";

/* 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st. */
export function ordinal(n) {
  const k = Math.max(0, Math.floor(Number(n) || 0));
  const t = k % 100;
  const suffix = t >= 11 && t <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[k % 10] || "th";
  return `${k}${suffix}`;
}
/* ", square": the racer's mark in a row's label, where the row has one. */
export const markWord = (r) => (Number.isInteger(r.mark) ? `, ${markName(r.mark)}` : "");
/* The start of a row's label, "2nd, ", or nothing while nobody leads and
   a row has no place yet (0). */
export const placeWord = (n) => (n > 0 ? `${ordinal(n)}, ` : "");
/* 98.4%, and 100% rather than 100.0%. */
export const accText = (acc) => `${Math.round((Number(acc) || 0) * 10) / 10}%`;

/* Two people's places: by `judged`, the service's own word ("a", "b" or
   "tie"; engine/places.js), or, for a duel judged before it was kept, by
   their speeds, a tie within `tie` wpm. `a` and `b` are rows without a
   place; the result is the two rows, the first first (`a` before `b` in a
   tie), with place, tied and won set. */
export function placeTwo(a, b, tie, judged = null) {
  const gap = judged === "a" ? 1 : judged === "b" ? -1 : (Number(a.wpm) || 0) - (Number(b.wpm) || 0);
  if (judged ? judged === "tie" : Math.abs(gap) < tie) return [{ ...a, place: 1, tied: true, won: false }, { ...b, place: 1, tied: true, won: false }];
  return gap > 0 ? [{ ...a, place: 1, won: true }, { ...b, place: 2, won: false }] : [{ ...b, place: 1, won: true }, { ...a, place: 2, won: false }];
}

/* A codename too long for its row breaks between its words, "Wandering"
   over "Meridian009", and not inside one. */
function breakable(el) {
  const t = el && el.firstChild;
  if (!t || t.nodeType !== 3) return;
  const parts = t.textContent.split(/(?<=[a-z])(?=[A-Z])/);
  if (parts.length > 1) t.replaceWith(...parts.flatMap((p, k) => (k ? [document.createElement("wbr"), p] : [p])));
}

export function placeList(rows) {
  const ol = document.createElement("ol");
  ol.className = "place-list";
  for (const r of rows) {
    const speed = speedText(Number(r.wpm) || 0, speedUnit());
    const li = document.createElement("li");
    li.className = "place-list__row";
    if (r.you) li.dataset.you = "";
    if (r.won) li.dataset.won = "";
    const rated = Number.isFinite(Number(r.rating)) && Number(r.rating) > 0 ? Math.round(Number(r.rating)) : 0;
    const ratedText = rated ? rated.toLocaleString("en-US") : "";
    li.setAttribute("aria-label", `${r.tied ? `Tied for ${placeWord(r.place)}` : placeWord(r.place)}${r.handle}${markWord(r)}${rated ? `, rating ${ratedText}` : ""}, ${speed}, ${accText(r.acc)}${Number(r.ms) > 0 ? `, ${spokenTime(r.ms)}` : ""}${r.verified ? ", verified" : ""}`);

    const place = document.createElement("span");
    place.className = "place-list__place";
    place.setAttribute("aria-hidden", "true");
    place.textContent = r.place > 0 ? String(r.place) : "";
    if (r.place >= 1 && r.place <= 3 && rows.length > 1) place.dataset.medal = String(r.place);

    const who = document.createElement("span");
    who.className = "place-list__who";
    const name = document.createElement("span");
    name.className = "place-list__name";
    setCodename(name, r.handle, undefined, PROVEN);
    breakable(name.querySelector(".codename"));
    who.append(discNode(r.handle, "place-list__disc", r.pic, r.rankNo, { patch: true, proven: true }));
    if (Number.isInteger(r.mark)) who.append(markNode(r.mark, "place-list__mark"));
    if (r.you) {
      /* "You" where the codename would be; the codename stays in the
         row's label, and in the page, not drawn, for anything that reads it. */
      const you = document.createElement("span");
      you.className = "place-list__name place-list__you";
      you.textContent = "You";
      name.hidden = true;
      who.append(you, name);
    } else who.append(name);
    if (rated) {
      const rt = document.createElement("span");
      rt.className = "place-list__rating";
      rt.textContent = `Rating ${ratedText}`;
      who.append(rt);
    }

    /* A tie is said in words, beside the name. */
    if (r.tied) {
      const t = document.createElement("span");
      t.className = "place-list__tied";
      t.textContent = `Tied for ${ordinal(r.place)}`;
      who.append(t);
    }

    const figures = document.createElement("span");
    figures.className = "place-list__figures";
    const wpm = document.createElement("b");
    wpm.className = "place-list__wpm";
    wpm.textContent = speed;
    const acc = document.createElement("small");
    acc.className = "place-list__acc";
    acc.textContent = accText(r.acc);
    /* The accuracy, and the exact time where the run has one, on one line
       under the speed. */
    const sub = document.createElement("span");
    sub.className = "place-list__sub";
    sub.append(acc);
    if (Number(r.ms) > 0) {
      const time = document.createElement("small");
      time.className = "place-list__time";
      time.textContent = exactTime(r.ms);
      sub.append(time);
    }
    figures.append(wpm, sub);

    li.append(place, who, figures);
    if (r.won) {
      const t = document.createElement("span");
      t.className = "place-list__trophy";
      t.setAttribute("role", "img");
      t.setAttribute("aria-label", "Winner");
      t.innerHTML = icon("trophy");
      /* Beside the name, so the row keeps three columns on a phone. */
      who.append(t);
    }
    if (r.note) {
      const n = document.createElement("span");
      n.className = "place-list__note";
      n.textContent = r.note;
      li.append(n);
    }
    ol.append(li);
  }
  return ol;
}
