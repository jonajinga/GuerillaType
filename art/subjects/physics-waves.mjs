/* Physics, unit 4: Waves (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/waves.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-physics.md. */
import { story, scene } from "../stories/waves.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "physics-waves", story, scene,
  lines: [["ANATOMY", "OCEAN"], ["ANATOMY"], ["NPS"], ["ANATOMY", "NPS", "ECL"], ["ANATOMY", "SPEED"], ["ANATOMY", "SPEED"], ["SPEED", "NPS"], ["SPEED", "NPS", "ECL"], ["SPEED", "SOUND", "NPS"], ["NPS", "ECL"], ["NPS", "ANATOMY", "SPEED"], ["ANATOMY", "SPEED"]],
  terms: [
    { term: "wave", means: "A shaking that travels, and carries energy from place to place.", line: 1, from: ["ANATOMY"] },
    { term: "wavelength", means: "How far it is from one crest to the next.", line: 4, from: ["ECL", "ANATOMY"] },
    { term: "frequency", means: "How many waves go past a place each second.", line: 5, from: ["ANATOMY", "SPEED"] },
    { term: "hertz", means: "The unit of frequency. One wave each second is 1 hertz.", line: 6, from: ["ANATOMY", "SPEED"] },
    { term: "pitch", means: "How high or low a note is. The faster a thing shakes, the higher its pitch.", line: 9, from: ["NPS", "SOUND"] },
    { term: "medium", means: "What a sound travels through, such as air, water, or wood.", line: 11, from: ["ANATOMY", "NPS"] },
  ],
  check: [
    { term: "wave", ask: "What does a wave carry across a pond, the water or energy?", keys: [[["energy"]]], not: ["what", "or", "both"], answer: "energy", why: "The water only goes round in small circles as the wave passes.", from: ["ANATOMY", "OCEAN"] },
    { term: "wavelength", ask: "One crest of a wave is at the 2 meter mark, and the next is at the 5 meter mark. What is the wavelength, in meters?", keys: [[["3", "three", "3m"]]], not: ["what"], answer: "3 meters", why: "From 2 to 5 is 3 meters.", from: ["ANATOMY", "ECL"] },
    { term: "hertz", ask: "Ten waves go past a post in 2 seconds. What is their frequency, in hertz?", keys: [[["5", "five", "5hz"]]], not: ["what"], answer: "5 hertz", why: "Ten waves in 2 seconds are 5 each second.", from: ["ANATOMY", "SPEED"] },
    { term: "frequency", ask: "A wave has a wavelength of 3 meters and a frequency of 2 hertz. What is its speed, in meters per second?", keys: [[["6", "six", "6m", "6ms", "6mps"]]], not: ["what"], answer: "6 meters per second", why: "Multiply the two: 3 times 2 is 6.", from: ["SPEED", "NPS"] },
    { term: "pitch", ask: "A string is plucked harder, but it shakes just as fast as before. Is its sound higher or louder?", keys: [[["louder", "loud", "volume"]]], not: ["or", "both"], answer: "louder", why: "The pitch depends on how fast it shakes, and that has not changed.", from: ["NPS", "ECL"] },
    { term: "medium", ask: "Two astronauts float in empty space, and one rings a bell. Can its sound cross the space to the other? Answer yes or no.", keys: [[["no", "nope", "cannot", "cant", "can not"]]], not: ["yes", "yeah", "yep"], answer: "no", why: "Sound needs something to travel through, and there is nothing between them.", from: ["ANATOMY", "SPEED"] },
  ],
  sources: {
    ANATOMY: S("Anatomy of an Electromagnetic Wave", "NASA Science", "https://science.nasa.gov/ems/02_anatomy/"),
    OCEAN: S("Why does the ocean have waves?", "NOAA, National Ocean Service", "https://oceanservice.noaa.gov/facts/wavesinocean.html"),
    SPEED: S("Speed of Sound, Grades 9-12", "NASA, Museum in a Box", "https://www.nasa.gov/wp-content/uploads/2023/02/speed_of_sound_9-12.pdf"),
    SOUND: S("Sound Waves Interactive", "NASA", "https://www.nasa.gov/aeronautics/aeronautics-stem/bga/sound-waves/"),
    NPS: S("Heat, Light, and Sound", "National Park Service", "https://www.nps.gov/teachers/classrooms/heat-light-and-sound.htm"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
