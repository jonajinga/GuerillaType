/* The pictures of Coming to Light by name, and the day's (plans/
   coming-to-light.md): one story for everyone, from midnight UTC, dealt from
   a deck as Star by Star's day is (constellations-day.js, which says why a
   row is never taken out, moved, or given another day). A new story goes in
   with a day after its release, and comes with the next shuffle.

   Small and pure, since the Today page and Settings read it too: `con` is
   the story's id, `name` what it is called, and `pic` the library's name for
   its picture (engine/daily-picture.js), by which the picture behind a page
   is known to have a story. */
import { dealOfDay } from "./constellations-day.js";

const FIRST = "2026-12-24";
const from = (day, rows) => rows.map(([con, name, pic]) => Object.freeze({ con, name, pic, from: day }));
export const DECK = Object.freeze([
  ...from(FIRST, [
    ["rainier", "Mount Rainier", "mount-rainier-and-the-nisqually-glacier-1"],
    ["venice", "Old Venice", "piazza-san-marco-venice-1"],
    ["mars", "Sunset on Mars", "nasa-pia07997-1"],
    ["forest", "In the Forest", "in-the-forest-1"],
    ["alps", "The Handegg", "alpine-landscape-the-handegg-switzerland-1"],
    ["golden", "The Golden Hour", "the-golden-hour-1"],
    ["paris", "Paris Sky", "sky-study-paris-1"],
    ["peacock", "The Peacock", "peacocks-and-bamboo-1"],
    ["poplars", "Wind on the Poplars", "gust-of-wind-on-the-poplars-1"],
    ["molokai", "The Molokai Light", "the-molokai-light-1"],
    ["prairiedog", "Prairie Dog", "prairie-dog-2-1"],
    ["caperoyal", "Cape Royal", "cover-3-1"],
    ["europa", "Europa", "nasa-pia19048-1"],
    ["glacier", "Matusevich Glacier", "nasa-gsfc-20171208-archive-e001938-1"],
    ["limb", "Sunset from Space", "nasa-iss023e057948-1"],
    ["zambezi", "The Zambezi", "nasa-pia18155-1"],
    ["spoonbill", "Spoonbill", "nasa-ksc-2009-2854-1"],
    ["lakes", "The Great Lakes", "nasa-iss031e123071-1"],
    ["heron", "Green Heron", "green-heron-1"],
    ["ospreys", "Young Ospreys", "nasa-2010-3209-1"],
  ]),
]);
const BY = new Map(DECK.map((r) => [r.con, r])), PIC = new Map(DECK.map((r) => [r.pic, r]));
export const nameOf = (id) => (BY.get(id) || {}).name || "";
export const pictureOf = (id) => (BY.get(id) || {}).pic || "";
/* The story of a picture in the library, or "". */
export const storyOfPicture = (key) => (PIC.get(key) || {}).con || "";
export const storyOfDay = (day, deck = DECK) => dealOfDay(day, deck, FIRST, "coming-to-light-day-v1");
export const addressOf = (id) => `/practice/coming-to-light/?picture=${encodeURIComponent(id)}`;
