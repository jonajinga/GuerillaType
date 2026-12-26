/* Music, unit 5: Scales, melody, and harmony (plans/music.md). Its words and its drawing are in
   art/stories/scale.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-music.md. */
import { story, scene } from "../stories/scale.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "music-scales", story, scene,
  lines: [["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "SONGS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "GROVE"], ["GEHRKENS", "SONGS"], ["GEHRKENS", "SONGS"], ["GEHRKENS", "GROVE"]],
  terms: [
    { term: "scale", means: "A row of tones going up or down, step by step.", line: 1, from: ["GEHRKENS"] },
    { term: "sharp", means: "A sign that makes a line or a space stand for a tone a half step higher.", line: 3, from: ["GEHRKENS"] },
    { term: "chord", means: "Several tones that sound at once.", line: 6, from: ["GEHRKENS"] },
    { term: "triad", means: "The simplest kind of chord: a tone, with the third and the fifth above it.", line: 7, from: ["GEHRKENS"] },
    { term: "harmony", means: "Several tones sounding at once, as chords do.", line: 8, from: ["GEHRKENS"] },
    { term: "round", means: "A tune for several voices, which start it in turn and can go on again and again.", line: 9, from: ["GEHRKENS", "GROVE"] },
  ],
  check: [
    { term: "scale", ask: "What is a row of tones that goes up or down, step by step, called?", keys: [[["scale", "scales"]]], not: ["what"], answer: "a scale", why: "The scale of G goes from one G, step by step, to the next.", from: ["GEHRKENS"] },
    { term: "sharp", ask: "Which sign makes a line or a space stand for a tone a half step higher?", keys: [[["sharp", "sharps"]]], not: ["which", "flat", "not"], answer: "a sharp", why: "With a sharp, the line of F stands for F sharp.", from: ["GEHRKENS"] },
    { term: "chord", ask: "Three notes stand one above another, to be sounded at once. What do they make?", keys: [[["chord", "chords", "harmony", "triad"]]], not: ["what", "not"], answer: "a chord", why: "Several tones that sound at once make a chord.", from: ["GEHRKENS"] },
    { term: "triad", ask: "How many tones are there in a triad?", keys: [[["three", "3"]]], not: ["how", "one", "two", "four", "five", "eight", "not"], answer: "three", why: "G, B, and D are a triad: a tone, with the third and the fifth above it.", from: ["GEHRKENS"] },
    { term: "harmony", ask: "Several tones sound at once. Is that melody or harmony?", keys: [[["harmony", "harmonies"]]], not: ["or", "melody", "both", "neither", "not"], answer: "harmony", why: "In a melody the tones come one after another. In harmony they sound together.", from: ["GEHRKENS"] },
    { term: "round", ask: "All voices sing one tune, but they start in turn. What is such a piece of music called?", keys: [[["round", "rounds", "canon"]]], not: ["what"], answer: "a round", why: "Each voice sings what the first voice has sung, and the tune can go round and round.", from: ["GEHRKENS", "GROVE"] },
  ],
  sources: {
    GEHRKENS: S("Music Notation and Terminology, by Karl Gehrkens", "Project Gutenberg", "https://www.gutenberg.org/ebooks/19499"),
    GROVE: S("Round, by William Barclay Squire, in A Dictionary of Music and Musicians", "Wikisource", "https://en.wikisource.org/wiki/A_Dictionary_of_Music_and_Musicians/Round"),
    SONGS: S("Vieilles chansons pour les petits enfants, with music by Charles-Marie Widor", "Project Gutenberg", "https://www.gutenberg.org/ebooks/42711"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
