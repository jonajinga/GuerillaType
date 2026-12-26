/* The Earth, unit 4: Water (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/water.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-earth.md. */
import { story, scene } from "../stories/water.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "earth-water", story, scene,
  lines: [["CYCLE"], ["CYCLE", "WHERE"], ["KIDS", "CYCLE"], ["SALT"], ["LAND", "CYCLE"], ["LAND", "CYCLE"], ["GLACIERS", "CYCLE"], ["CYCLE", "FOLLOW"], ["CYCLE"], ["CYCLE"], ["CYCLE"], ["CYCLE"]],
  terms: [
    { term: "evaporate", means: "To turn from a liquid into a gas, as water does in the Sun.", line: 3, from: ["KIDS", "CYCLE"] },
    { term: "water vapor", means: "Water that is a gas. It cannot be seen.", line: 4, from: ["KIDS"] },
    { term: "condense", means: "To turn from a gas into a liquid, as vapor does in cold air.", line: 5, from: ["CYCLE", "LAND"] },
    { term: "precipitation", means: "Water that falls from clouds as rain, snow, or hail.", line: 6, from: ["CYCLE"] },
    { term: "glacier", means: "A great body of ice, made of pressed snow, that flows slowly downhill.", line: 7, from: ["GLACIERS"] },
    { term: "groundwater", means: "Water that fills the gaps and cracks in the ground.", line: 9, from: ["CYCLE"] },
  ],
  check: [
    { term: "water vapor", ask: "What is water called when it is a gas?", keys: [[["vapor", "vapour"]]], not: ["what", "cloud", "clouds"], answer: "water vapor", why: "It is in the air all around, and cannot be seen.", from: ["KIDS"] },
    { term: "evaporate", ask: "When the sea evaporates, what stays behind?", keys: [[["salt", "salts"]]], not: ["what", "vapor"], answer: "the salt", why: "Only the water goes up, and so rain is fresh.", from: ["SALT"] },
    { term: "condense", ask: "High in cold air, vapor condenses into tiny drops. What do the drops make?", keys: [[["cloud", "clouds"]]], not: ["what"], answer: "a cloud", why: "A cloud is made of drops or bits of ice, and not of vapor.", from: ["LAND", "CYCLE"] },
    { term: "precipitation", ask: "Which one word means rain, snow, and hail together?", keys: [[["precipitation"]]], not: ["which"], answer: "precipitation", why: "It is all the water that falls from clouds.", from: ["CYCLE"] },
    { term: "glacier", ask: "Where is most of the fresh water on Earth?", keys: [[["ice", "glacier", "glaciers", "icecaps"]]], not: ["where", "lakes", "rivers", "sea", "ocean", "oceans"], answer: "in ice", why: "Glaciers and the great ice of the far south and north hold about 69% of it.", from: ["CYCLE", "GLACIERS"] },
    { term: "groundwater", ask: "What do we call the water that fills the gaps between grains under our feet?", keys: [[["groundwater", "ground water"]]], not: ["what"], answer: "groundwater", why: "It is not a lake. It lies in small gaps and cracks.", from: ["CYCLE"] },
  ],
  sources: {
    CYCLE: S("The Water Cycle", "NASA Science", "https://science.nasa.gov/earth/earth-observatory/the-water-cycle/"),
    KIDS: S("What Is the Water Cycle?", "NASA Science", "https://science.nasa.gov/kids/earth/what-is-the-water-cycle/"),
    LAND: S("The Water Cycle: Watering The Land", "NASA Science", "https://science.nasa.gov/svs/the-water-cycle-watering-the-land/"),
    FOLLOW: S("The Water Cycle: Following The Water", "NASA Science", "https://science.nasa.gov/svs/the-water-cycle-following-the-water/"),
    WHERE: S("Where is all of the Earth's water?", "NOAA", "https://oceanservice.noaa.gov/facts/wherewater.html"),
    SALT: S("Salt Flats", "National Park Service", "https://www.nps.gov/deva/learn/nature/salt-flats.htm"),
    GLACIERS: S("Glaciers", "National Park Service", "https://www.nps.gov/subjects/glaciers/index.htm"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
