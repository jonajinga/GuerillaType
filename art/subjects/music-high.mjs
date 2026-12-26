/* Music, unit 2: High and low (plans/music.md). Its words and its drawing are in
   art/stories/high.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-music.md. */
import { story, scene } from "../stories/high.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "music-high", story, scene,
  lines: [["GEHRKENS", "YOUNGER"], ["VIBRATE", "SPEED"], ["VIBRATE"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "VIBRATE"], ["GEHRKENS"]],
  terms: [
    { term: "fingerboard", means: "The strip under a string that a player holds the string down against.", line: 1, from: ["GEHRKENS"] },
    { term: "letter", means: "One of the seven names of the tones, from A to G.", line: 4, from: ["GEHRKENS"] },
    { term: "interval", means: "How far apart two tones are in pitch.", line: 6, from: ["GEHRKENS"] },
    { term: "half step", means: "The small step, as from E to F, and from B to C.", line: 7, from: ["GEHRKENS"] },
    { term: "whole step", means: "A step worth two half steps, as from C to D.", line: 8, from: ["GEHRKENS"] },
    { term: "octave", means: "The interval from a letter up to the next one that is the same.", line: 9, from: ["GEHRKENS"] },
  ],
  check: [
    { term: "fingerboard", ask: "A finger holds a string down on the fingerboard, and a shorter part is plucked. Is the pitch higher or lower than before?", keys: [[["higher", "high", "up"]]], not: ["or", "lower", "low", "both", "neither", "not", "same"], answer: "higher", why: "The shorter the part that is plucked, the higher the pitch.", from: ["GEHRKENS", "VIBRATE"] },
    { term: "letter", ask: "How many letters are used to name the tones?", keys: [[["seven", "7"]]], not: ["how", "eight", "six", "twelve", "not"], answer: "seven", why: "They are A, B, C, D, E, F, and G, and then A comes again.", from: ["GEHRKENS"] },
    { term: "interval", ask: "What is the word for how far apart two tones are in pitch?", keys: [[["interval", "intervals"]]], not: ["what"], answer: "an interval", why: "A half step, a whole step, and an octave are all intervals.", from: ["GEHRKENS"] },
    { term: "half step", ask: "Is it a half step or a whole step from B to C?", keys: [[["half"]]], not: ["or", "whole", "both", "neither", "not"], answer: "a half step", why: "From B to C is a half step, and so is E to F.", from: ["GEHRKENS"] },
    { term: "whole step", ask: "How many half steps are there in one whole step?", keys: [[["two", "2"]]], not: ["how", "one", "three", "four", "not"], answer: "two", why: "A whole step is worth two half steps.", from: ["GEHRKENS"] },
    { term: "octave", ask: "What is the interval from D up to the next D called?", keys: [[["octave", "octaves"]]], not: ["what"], answer: "an octave", why: "From any letter up to the next one that is the same is an octave.", from: ["GEHRKENS"] },
  ],
  sources: {
    GEHRKENS: S("Music Notation and Terminology, by Karl Gehrkens", "Project Gutenberg", "https://www.gutenberg.org/ebooks/19499"),
    VIBRATE: S("Good Vibrations", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/07/good_vibrations_9-12.pdf"),
    YOUNGER: S("Good Vibrations, for younger readers", "NASA", "https://www.nasa.gov/wp-content/uploads/2020/04/good_vibrations.pdf"),
    SPEED: S("Speed of Sound", "NASA", "https://www.nasa.gov/wp-content/uploads/2023/02/speed_of_sound_9-12.pdf"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
