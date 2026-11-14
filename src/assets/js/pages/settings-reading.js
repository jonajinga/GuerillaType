/* Settings > Reading (src/settings.njk; the owner's answer 13 of 7
   November 2026): the reader's text size, Zen, and how highlights show
   while typing. The size is the reader's own preference, readerSize
   (reader/reader.js), which stays on this device (sync/merge.js,
   DEVICE_PREFERENCES); Zen is this device's tt:reader-zen, the choice
   the reader remembers; highlightsWhileTyping is the profile's, read by
   the practice page (highlights/practice-hl.js). Swipe to turn pages
   is the profile's swipePages, on unless it is false
   (util/page-swipe.js). The font for long texts (readingFont: "typing"
   for the typing font in the reader too, "site" for EB Garamond as you
   type)
   is the profile's; the reader's width
   (readerWidth) stays on this device, as its text size does. Both are
   put on the page by look.js (applyTextLayout). */

import { getActive } from "../profiles.js";
import { writePreference, applyPreference } from "../util/pref-write.js";

/* reader/reader.js's own numbers and key, written here so this page does
   not load the reader. check-settings-page compares them. */
export const READER_SIZES = 5;
export const READER_SIZE_DEFAULT = 3;
export const ZEN_KEY = "tt:reader-zen";
const zenRemembered = () => { try { return localStorage.getItem(ZEN_KEY) === "1"; } catch { return false; } };
const TYPING_SHOWS = ["hidden", "underline"];
const WIDTHS = ["narrow", "medium", "wide", "wider"];
/* The font for long texts: "test" (or nothing stored) is the default,
   the typing font as you type; "site", the book face as you type (EB
   Garamond, as in the reader), was the default until 14 November 2026,
   when it meant Inter on the practice page, and is stored only for
   whoever picked it; "typing", the typing font in the reader too. */
const FONTS = ["test", "site", "typing"];

export function mountReadingSettings() {
  const size = document.getElementById("pref-readerSize");
  const zen = document.getElementById("pref-readerZen");
  const typing = document.getElementById("pref-highlightsWhileTyping");
  const swipe = document.getElementById("pref-swipePages");
  const font = document.getElementById("pref-readingFont");
  const width = document.getElementById("pref-readerWidth");
  function sync() {
    const p = getActive() || {};
    const prefs = p.preferences || {};
    const v = Number(prefs.readerSize);
    if (size) size.value = String(Number.isInteger(v) && v >= 1 && v <= READER_SIZES ? v : READER_SIZE_DEFAULT);
    if (zen) zen.checked = zenRemembered();
    if (swipe) swipe.checked = prefs.swipePages !== false;
    if (typing) typing.value = TYPING_SHOWS.includes(prefs.highlightsWhileTyping) ? prefs.highlightsWhileTyping : "hidden";
    if (font) font.value = FONTS.includes(prefs.readingFont) ? prefs.readingFont : "test";
    if (width) width.value = WIDTHS.includes(prefs.readerWidth) ? prefs.readerWidth : "medium";
  }
  sync();
  if (size) size.addEventListener("change", () => writePreference("readerSize", Number(size.value) || READER_SIZE_DEFAULT));
  if (zen) zen.addEventListener("change", () => { try { localStorage.setItem(ZEN_KEY, zen.checked ? "1" : "0"); } catch {} });
  if (typing) typing.addEventListener("change", () => writePreference("highlightsWhileTyping", typing.value));
  if (swipe) swipe.addEventListener("change", () => writePreference("swipePages", swipe.checked));
  if (font) font.addEventListener("change", () => { writePreference("readingFont", font.value); applyPreference("readingFont"); });
  if (width) width.addEventListener("change", () => { writePreference("readerWidth", width.value); applyPreference("readerWidth"); });
  /* Another profile chosen, or a sync: show what it holds. */
  addEventListener("gt:profiles-saved", () => { if (!document.activeElement || ![size, zen, typing, swipe, font, width].includes(document.activeElement)) sync(); });
  return { sync };
}
