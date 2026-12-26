/* Music, unit 3: Notes on the staff (plans/music.md). Its words and its drawing are in
   art/stories/staff.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-music.md. */
import { story, scene } from "../stories/staff.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "music-staff", story, scene,
  lines: [["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "SONGS"], ["GEHRKENS"]],
  terms: [
    { term: "staff", means: "Five lines and their spaces, on which music is written.", line: 1, from: ["GEHRKENS"] },
    { term: "clef", means: "A sign at the start of a staff that shows which tones its lines and spaces stand for.", line: 2, from: ["GEHRKENS"] },
    { term: "note", means: "A sign for a tone. Its place shows the pitch, and its shape shows how long the tone lasts.", line: 4, from: ["GEHRKENS"] },
    { term: "half note", means: "A note with an open head and a stem. It lasts as long as two quarter notes.", line: 9, from: ["GEHRKENS"] },
    { term: "quarter note", means: "A note with a filled head and a stem.", line: 9, from: ["GEHRKENS"] },
    { term: "eighth note", means: "A note with a filled head, a stem, and one hook. It lasts half as long as a quarter note.", line: 10, from: ["GEHRKENS"] },
  ],
  check: [
    { term: "staff", ask: "What are the five lines and their spaces, on which music is written, called?", keys: [[["staff", "staffs", "stave", "staves"]]], not: ["what"], answer: "a staff", why: "Notes are written on the lines of a staff and in its spaces.", from: ["GEHRKENS"] },
    { term: "clef", ask: "The clef in this unit curls around the second line from the bottom. Which letter does that line stand for?", keys: [[["g"]]], not: ["which", "or", "not", "b", "c", "d", "e", "f"], answer: "G", why: "This clef marks the line of G, and the other letters are counted from there.", from: ["GEHRKENS"] },
    { term: "note", ask: "Does the place of a note on the staff show its pitch, or how long it lasts?", keys: [[["pitch", "high", "tone"]]], not: ["long", "length", "lasts", "loud", "both", "neither", "not"], answer: "its pitch", why: "The place shows the pitch, and the shape shows how long the tone lasts.", from: ["GEHRKENS"] },
    { term: "quarter note", ask: "Which lasts longer, a quarter note or an eighth note?", keys: [[["quarter", "quarters"]]], not: ["or", "eighth", "half", "both", "neither", "not"], answer: "a quarter note", why: "A quarter note lasts as long as two eighth notes.", from: ["GEHRKENS"] },
    { term: "half note", ask: "How many quarter notes last as long as one half note?", keys: [[["two", "2"]]], not: ["how", "one", "three", "four", "not"], answer: "two", why: "A half note lasts twice as long as a quarter note.", from: ["GEHRKENS"] },
    { term: "eighth note", ask: "What is at the end of the stem of an eighth note, but not of a quarter note?", keys: [[["hook", "hooks", "tail", "flag"]]], not: ["what", "no", "not"], answer: "a hook", why: "An eighth note has a filled head, a stem, and one hook, and a quarter note has no hook.", from: ["GEHRKENS"] },
  ],
  sources: {
    GEHRKENS: S("Music Notation and Terminology, by Karl Gehrkens", "Project Gutenberg", "https://www.gutenberg.org/ebooks/19499"),
    SONGS: S("Vieilles chansons pour les petits enfants, with music by Charles-Marie Widor", "Project Gutenberg", "https://www.gutenberg.org/ebooks/42711"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
