/* Music, unit 6: The instruments (plans/music.md). Its words and its drawing are in
   art/stories/band.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-music.md. */
import { story, scene } from "../stories/band.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "music-instruments", story, scene,
  lines: [["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "VIBRATE"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "VIBRATE"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "VIBRATE"], ["GEHRKENS"], ["GEHRKENS"]],
  terms: [
    { term: "bow", means: "What a player draws across the strings of a violin to make them sound.", line: 3, from: ["GEHRKENS"] },
    { term: "woodwind", means: "One of the family of the flute, the oboe, the clarinet, and the bassoon.", line: 5, from: ["GEHRKENS"] },
    { term: "reed", means: "A thin strip of cane that vibrates when a player blows.", line: 7, from: ["GEHRKENS", "VIBRATE"] },
    { term: "brass", means: "The family of the horn, the trumpet, the trombone, and the tuba.", line: 8, from: ["GEHRKENS"] },
    { term: "percussion", means: "The family of the drums, the cymbals, the triangle, and the bells.", line: 11, from: ["GEHRKENS"] },
    { term: "quality", means: "The kind of sound that tells one instrument from another when both give the same tone.", line: 12, from: ["GEHRKENS"] },
  ],
  check: [
    { term: "bow", ask: "What does a player draw across the strings of a violin?", keys: [[["bow", "bows"]]], not: ["what", "not"], answer: "a bow", why: "The bow makes the string sound. A player can also pluck it.", from: ["GEHRKENS"] },
    { term: "woodwind", ask: "A flute may be made of metal. To which family does it belong?", keys: [[["woodwind", "woodwinds", "wood wind", "wood winds"]]], not: ["which", "or", "brass", "strings", "percussion", "not"], answer: "the woodwinds", why: "Flutes were once always made of wood, and they are woodwinds still.", from: ["GEHRKENS"] },
    { term: "reed", ask: "What is the thin strip of cane on a clarinet called?", keys: [[["reed", "reeds"]]], not: ["what", "not"], answer: "a reed", why: "The reed vibrates when the player blows.", from: ["GEHRKENS"] },
    { term: "brass", ask: "The player stretches the lips across a mouthpiece that has no reed. Is the instrument a woodwind or a brass one?", keys: [[["brass"]]], not: ["or", "woodwind", "woodwinds", "both", "neither", "not"], answer: "a brass one", why: "The horn, the trumpet, the trombone, and the tuba have no reed.", from: ["GEHRKENS"] },
    { term: "percussion", ask: "To which family do the drums, the triangle, and the bells belong?", keys: [[["percussion", "percussions"]]], not: ["which", "or", "brass", "strings", "woodwinds", "not"], answer: "the percussion", why: "Drums, cymbals, the triangle, and the bells are all percussion.", from: ["GEHRKENS"] },
    { term: "quality", ask: "A violin and a horn give the same tone. What is it about the sound that still tells them apart?", keys: [[["quality", "qualities", "timbre", "tone color"]]], not: ["what", "pitch", "loudness", "not"], answer: "its quality", why: "Quality is the kind of sound that an instrument has, and not how good it is.", from: ["GEHRKENS"] },
  ],
  sources: {
    GEHRKENS: S("Music Notation and Terminology, by Karl Gehrkens", "Project Gutenberg", "https://www.gutenberg.org/ebooks/19499"),
    VIBRATE: S("Good Vibrations", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/07/good_vibrations_9-12.pdf"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
