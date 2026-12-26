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
/* Thirty more come in with the second deck, well after their release. */
const SECOND = "2027-01-13";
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
  ...from(SECOND, [
    ["seasons", "The Four Seasons", "the-four-seasons-1"],
    ["southern", "Southern Lights", "nasa-iss023e058455-1"],
    ["nightclouds", "Clouds That Shine at Night", "nasa-iss031e116058-1"],
    ["seaice", "Arctic Ice", "nasa-gsfc-20171208-archive-e001711-1"],
    ["geese", "Wild Geese", "wild-geese-1"],
    ["storms", "Storms over Brazil", "nasa-iss020e047807-1"],
    ["italy", "An Italian View", "italian-landscape-1"],
    ["dunes", "Dunes on Mars", "nasa-pia23849-1"],
    ["grasses", "Flowers and Grasses", "flowers-and-grasses-1"],
    ["pathway", "The Forest Path", "pathway-in-the-forest-of-fontainebleau-1"],
    ["fisherman", "The Fisherman", "the-fisherman-le-pecheur-1"],
    ["cyclops", "Cyclops Rock", "cyclops-rock-star-trails-1"],
    ["autumn", "Autumn Mountains", "landscape-album-in-various-styles-traveling-1"],
    ["moonlit", "Moonlit Landscape", "moonlit-landscape-one-of-a-pair-1"],
    ["buspa", "A Himalayan Valley", "the-upper-himmalayahs-view-in-the-buspa-vall-1"],
    ["moon", "The Moon through the Air", "nasa-iss002e9767-1"],
    ["emmerich", "View of Emmerich", "view-of-emmerich-1"],
    ["pepin", "Lake Pepin", "view-of-lake-pepin-minnesota-1"],
    ["milkyway", "The Milky Way", "milky-way-landscape-1"],
    ["sinai", "Sinai from Space", "nasa-s40-152-180-1"],
    ["musashi", "Musashi Plain", "autumn-evening-with-full-moon-on-musashino-p-1"],
    ["pelicans", "White Pelicans", "nasa-ksc-04pd0897-1"],
    ["island", "A Small Island", "nasa-iss047e141619-1"],
    ["sequoia", "A Young Sequoia", "hope-for-the-future-sequoia-seedling-survive-1"],
    ["ranch", "The Ranch by the River", "back-to-prairie-1"],
    ["flour", "Glacier Flour", "glacier-landforms-glacier-flour-1"],
    ["osprey", "The Osprey", "nasa-ksc-04pd1258-1"],
    ["greenland", "South Greenland", "nasa-s45-152-105-1"],
    ["bahamas", "The Bahamas", "nasa-sts052-153-102-1"],
    ["eagle", "The Bald Eagle", "nasa-ksc-20230410-ph-jbs01-0040-1"],
  ]),
]);
const BY = new Map(DECK.map((r) => [r.con, r])), PIC = new Map(DECK.map((r) => [r.pic, r]));
export const nameOf = (id) => (BY.get(id) || {}).name || "";
export const pictureOf = (id) => (BY.get(id) || {}).pic || "";
/* The story of a picture in the library, or "". */
export const storyOfPicture = (key) => (PIC.get(key) || {}).con || "";
export const storyOfDay = (day, deck = DECK) => dealOfDay(day, deck, FIRST, "coming-to-light-day-v1");
export const addressOf = (id) => `/practice/coming-to-light/?picture=${encodeURIComponent(id)}`;
