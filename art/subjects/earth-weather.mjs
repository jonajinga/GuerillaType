/* The Earth, unit 5: Weather (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/weather.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-earth.md. */
import { story, scene } from "../stories/weather.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "earth-weather", story, scene,
  lines: [["FACTS", "CAVE"], ["CAVE", "BAROMETER"], ["BAROMETER", "CAVE"], ["CAVE", "LAYERS"], ["CAVE"], ["FRONT"], ["FRONT"], ["FRONT"], ["FRONT"], ["FRONT"], ["FRONT", "CAVE"], ["CLIMATE", "YEARS"]],
  terms: [
    { term: "atmosphere", means: "All the air around the Earth.", line: 1, from: ["PLACE"] },
    { term: "air pressure", means: "The push of the air on everything, made by the weight of the air above.", line: 2, from: ["CAVE", "BAROMETER"] },
    { term: "barometer", means: "An instrument that measures air pressure.", line: 3, from: ["BAROMETER", "CAVE"] },
    { term: "wind", means: "Air that moves from high pressure toward low.", line: 5, from: ["CAVE"] },
    { term: "front", means: "The edge where warm air and cold air meet.", line: 8, from: ["FRONT"] },
    { term: "climate", means: "The average weather of a place over 30 years or more.", line: 12, from: ["YEARS", "CLIMATE"] },
  ],
  check: [
    { term: "atmosphere", ask: "Which gas is most of the air?", keys: [[["nitrogen"]]], not: ["which", "oxygen"], answer: "nitrogen", why: "About 78% of dry air is nitrogen, and about 21% is oxygen.", from: ["FACTS"] },
    { term: "air pressure", ask: "Is air pressure greater on a mountain, or by the sea?", keys: [[["sea", "seaside", "beach"]]], not: ["mountain", "both", "neither", "not"], answer: "by the sea", why: "By the sea there is more air above to press.", from: ["CAVE", "BAROMETER"] },
    { term: "barometer", ask: "Which instrument measures air pressure?", keys: [[["barometer", "barometers"]]], not: ["which"], answer: "a barometer", why: "Its needle swings to the right when the pressure rises.", from: ["BAROMETER", "CAVE"] },
    { term: "wind", ask: "Does wind blow toward high pressure, or toward low?", keys: [[["low", "lower"]]], not: ["high", "higher", "both", "neither"], answer: "toward low", why: "The greater pressure pushes the air toward the place where it is less.", from: ["CAVE"] },
    { term: "front", ask: "What do we call the edge where warm air and cold air meet?", keys: [[["front", "fronts"]]], not: ["what"], answer: "a front", why: "At a cold front, the cold air slides under the warm.", from: ["FRONT"] },
    { term: "climate", ask: "Today is cold. Is that the weather, or the climate?", keys: [[["weather"]]], not: ["climate", "both", "neither"], answer: "the weather", why: "The climate is the average of many years, and one day cannot tell it.", from: ["CLIMATE", "YEARS"] },
  ],
  sources: {
    FACTS: S("Facts About Earth", "NASA Science", "https://science.nasa.gov/earth/facts/"),
    CAVE: S("What Causes the Wind of Wind Cave", "National Park Service", "https://www.nps.gov/wica/learn/education/what-causes-the-wind-of-wind-cave.htm"),
    BAROMETER: S("Make Your Own Barometer", "National Park Service", "https://www.nps.gov/teachers/classrooms/make-your-own-barometer.htm"),
    LAYERS: S("Earth's Atmosphere: A Multi-layered Cake", "NASA Science", "https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/"),
    FRONT: S("A Textbook Weather Front", "NASA Science", "https://science.nasa.gov/earth/earth-atmosphere/a-textbook-weather-front-146392/"),
    CLIMATE: S("What is the difference between weather and climate?", "NOAA", "https://oceanservice.noaa.gov/facts/weather_climate.html"),
    YEARS: S("What Is Climate Change?", "NASA Science", "https://science.nasa.gov/climate-change/what-is-climate-change/"),
    PLACE: S("Earth's Atmosphere", "NASA Space Place", "https://spaceplace.nasa.gov/atmosphere/en/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
