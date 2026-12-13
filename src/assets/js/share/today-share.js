/* Share today (plans/todays-picks.md, "Sharing and comparing"; T4): the
   button on the Today page shares the picture of the day's picks as
   the person has typed them (share/today-picture.js), with the day's
   address, /today/?day=<date>, which opens that day's set for anyone.

   As the daily run's does (share/daily-share.js): the device's own
   share where it has one, with the picture and the link; where it has
   none, the same sheet: Copy picture and link, Save picture, Copy link
   only. The picture is drawn here, in the browser, and nothing about it
   is sent to this site: it leaves only through the device's share, the
   clipboard or a saved file, when the person chooses one.

   Loaded only when Share today is pressed. */

import { todayModel, todayPng, pictureAlt } from "./today-picture.js";
import { openSheet } from "./daily-share.js";
import { SLOTS, KINDS } from "../today/set.js";
import { speedText } from "../util/speed-unit.js";

/* The address of a day's set. */
export const todayLink = (day, origin) => `${origin}/today/?day=${day}`;
export const fileName = (day) => `guerillatype-today-${day}.png`;
export const ABOUT = "The picture shows the date, which picks you typed, and your speeds. It has no name and none of the words.";

/* The picture's rows: for each slot of the set its kind's word, from
   the day's picks, and the speed of its mark in the person's unit. */
export function rowsOf(picks, marks, unit) {
  return SLOTS.map((slot) => {
    const pick = (picks || []).find((x) => x && x.s === slot.id);
    const kind = slot.id === "daily" ? KINDS.daily : KINDS[pick && pick.k];
    const m = marks && marks[slot.id];
    return { kind: kind ? kind.label : slot.label, speed: m ? speedText(m.wpm, unit) : null };
  });
}

/* shareToday({ day, marks, picks, unit, returnTo }): makes the picture
   and shares it. Returns the model, or null where it does not hold. */
export async function shareToday({ day, marks, picks, unit, returnTo = null }) {
  const model = todayModel({ day, rows: rowsOf(picks, marks, unit) });
  if (!model) return null;
  const link = todayLink(day, location.origin);
  let blob;
  try { blob = await todayPng(model); } catch { return null; }
  const file = new File([blob], fileName(day), { type: "image/png" });
  const nav = navigator;
  if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: model.title, url: link });
      return model;
    } catch (e) {
      if (e && e.name === "AbortError") return model;
    }
  }
  const img = document.createElement("img");
  img.className = "daily-result__picture";
  img.id = "today-picture";
  img.width = 1080;
  img.height = 1080;
  img.alt = pictureAlt(model);
  const url = URL.createObjectURL(blob);
  img.src = url;
  openSheet({ blob, url, link, day, returnTo, picture: img, about: ABOUT, file: fileName(day) });
  return model;
}
