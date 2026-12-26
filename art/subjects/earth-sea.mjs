/* The Earth, unit 6: The sea (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/ocean.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-earth.md. */
import { story, scene } from "../stories/ocean.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "earth-sea", story, scene,
  lines: [["ONE", "FACTS"], ["DEPTH", "FACTS", "RIDGE"], ["DEPTH"], ["PRESSURE"], ["LIGHT"], ["BLUE"], ["SALT", "RIVERS"], ["COLD", "ICE", "CURRENT"], ["WAVES"], ["WAVES"], ["TIDES", "MOON"], ["TWICE"]],
  terms: [
    { term: "trench", means: "A long, narrow, very deep valley in the sea floor.", line: 3, from: ["DEPTH"] },
    { term: "sunlight zone", means: "The top 200 meters of the sea, where there is light enough for plants to grow.", line: 5, from: ["LIGHT"] },
    { term: "salinity", means: "How much salt there is in water.", line: 8, from: ["SALT"] },
    { term: "current", means: "Water that moves from one place to another in the sea.", line: 8, from: ["CURRENT"] },
    { term: "wave", means: "A rise and fall of the water that travels, and carries energy with it.", line: 10, from: ["WAVES"] },
    { term: "tide", means: "The regular rise and fall of the sea, caused by the pulls of the Moon and the Sun.", line: 11, from: ["TIDES"] },
  ],
  check: [
    { term: "trench", ask: "What is a long, narrow, very deep valley in the sea floor called?", keys: [[["trench", "trenches"]]], not: ["what"], answer: "a trench", why: "The deepest known place in the sea is in a trench, about 10,935 meters down.", from: ["DEPTH"] },
    { term: "sunlight zone", ask: "At noon, is it light or dark 2,000 meters down in the sea?", keys: [[["dark", "darkness", "black"]], [["no"], ["light", "sunlight"]]], not: ["or", "not", "noon"], answer: "dark", why: "No sunlight goes below 1,000 meters.", from: ["LIGHT"] },
    { term: "salinity", ask: "Rain and rivers bring salt to the sea. What does the rain wear it from?", keys: [[["rock", "rocks", "stone", "stones", "land"]]], not: ["what", "not"], answer: "rocks", why: "Rain wears a very little salt from rocks on land, and rivers carry it down.", from: ["SALT", "RIVERS"] },
    { term: "current", ask: "Which water sinks in the sea: warm and fresh, or cold and salty?", keys: [[["cold", "colder", "salty"]]], not: ["which", "warm", "warmer", "fresh", "both", "neither", "not"], answer: "cold and salty", why: "Cold, salty water is heavier, for its size, than warm or fresh water.", from: ["COLD"] },
    { term: "wave", ask: "What does a wave carry across the sea: water, or energy?", keys: [[["energy"]]], not: ["what", "or", "and", "both", "neither", "not"], answer: "energy", why: "The water only goes around in a circle, and ends nearly where it began.", from: ["WAVES"] },
    { term: "tide", ask: "On most shores, how many times is the tide high in about a day?", keys: [[["two", "twice", "2"]]], not: ["one", "once", "three", "four", "how", "not"], answer: "two", why: "High tides come about 12 hours and 25 minutes apart.", from: ["TWICE"] },
  ],
  sources: {
    ONE: S("How many oceans are there?", "NOAA", "https://oceanservice.noaa.gov/facts/howmanyoceans.html"),
    FACTS: S("Facts About Earth", "NASA Science", "https://science.nasa.gov/earth/facts/"),
    DEPTH: S("How deep is the ocean?", "NOAA", "https://oceanservice.noaa.gov/facts/oceandepth.html"),
    RIDGE: S("What is the longest mountain range on earth?", "NOAA", "https://oceanservice.noaa.gov/facts/midoceanridge.html"),
    PRESSURE: S("How does pressure change with ocean depth?", "NOAA", "https://oceanservice.noaa.gov/facts/pressure.html"),
    LIGHT: S("How far does light travel in the ocean?", "NOAA", "https://oceanservice.noaa.gov/facts/light_travel.html"),
    BLUE: S("Why is the ocean blue?", "NOAA", "https://oceanservice.noaa.gov/facts/oceanblue.html"),
    SALT: S("Why is the ocean salty?", "NOAA", "https://oceanservice.noaa.gov/facts/whysalty.html"),
    RIVERS: S("Why is the ocean salty, but rivers flowing into it are not?", "NOAA", "https://oceanservice.noaa.gov/facts/riversnotsalty.html"),
    COLD: S("Why does the ocean get colder at depth?", "NOAA", "https://oceanservice.noaa.gov/facts/coldocean.html"),
    ICE: S("Thermohaline Circulation", "NOAA", "https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor1.html"),
    CURRENT: S("What is a current?", "NOAA", "https://oceanservice.noaa.gov/facts/current.html"),
    WAVES: S("Why does the ocean have waves?", "NOAA", "https://oceanservice.noaa.gov/facts/wavesinocean.html"),
    TIDES: S("What are tides?", "NOAA", "https://oceanservice.noaa.gov/facts/tides.html"),
    MOON: S("Tides", "NASA Science", "https://science.nasa.gov/moon/tides/"),
    TWICE: S("Frequency of Tides: The Lunar Day", "NOAA", "https://oceanservice.noaa.gov/education/tutorial_tides/tides05_lunarday.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
