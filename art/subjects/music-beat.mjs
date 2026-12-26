/* Music, unit 4: Beat and measure (plans/music.md). Its words and its drawing are in
   art/stories/beat.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-music.md. */
import { story, scene } from "../stories/beat.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "music-beat", story, scene,
  lines: [["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "SONGS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS", "SONGS"], ["GEHRKENS"], ["GEHRKENS", "SONGS"]],
  terms: [
    { term: "beat", means: "One of the even throbs of music, such as a person taps along to.", line: 1, from: ["GEHRKENS"] },
    { term: "accent", means: "The extra strength of a beat that is stronger than the others.", line: 2, from: ["GEHRKENS"] },
    { term: "measure", means: "One group of beats, of which the first is the strongest.", line: 3, from: ["GEHRKENS"] },
    { term: "bar", means: "An upright line across the staff, between two measures.", line: 4, from: ["GEHRKENS"] },
    { term: "measure sign", means: "The sign at the start that tells how many beats a measure has. It is also called a time signature.", line: 8, from: ["GEHRKENS"] },
    { term: "tempo", means: "How fast the beats of a piece of music go.", line: 9, from: ["GEHRKENS"] },
  ],
  check: [
    { term: "beat", ask: "What is each one of the even taps along to a tune called?", keys: [[["beat", "beats", "pulse", "pulses"]]], not: ["what"], answer: "a beat", why: "The beats of a tune come evenly, one after another.", from: ["GEHRKENS"] },
    { term: "accent", ask: "The first beat of a group is stronger than the others. What is that extra strength called?", keys: [[["accent", "accents", "accented"]]], not: ["what"], answer: "an accent", why: "A beat with an accent is stronger than the beats around it.", from: ["GEHRKENS"] },
    { term: "measure", ask: "How many beats are there in each measure of this tune?", keys: [[["four", "4"]]], not: ["how", "one", "two", "three", "five", "six", "eight", "not"], answer: "four", why: "Its measures are groups of four beats, and the first of the four is the strongest.", from: ["GEHRKENS", "SONGS"] },
    { term: "bar", ask: "Does the strongest beat come right before a bar, or right after it?", keys: [[["after", "follows", "following"]]], not: ["or", "before", "both", "neither", "not"], answer: "right after it", why: "A bar stands between two measures, and the first beat of a measure is the strongest.", from: ["GEHRKENS"] },
    { term: "measure sign", ask: "What is the sign after the clef called, which tells how many beats there are?", keys: [[["sign", "signs", "signature"], ["measure", "time", "meter"]]], not: ["what", "key", "tempo"], answer: "the measure sign", why: "The measure sign tells how many beats a measure has. It is also called a time signature.", from: ["GEHRKENS"] },
    { term: "tempo", ask: "What is the word for how fast the beats go?", keys: [[["tempo", "tempos", "tempi"]]], not: ["what"], answer: "tempo", why: "In a faster tempo the beats come closer together.", from: ["GEHRKENS"] },
  ],
  sources: {
    GEHRKENS: S("Music Notation and Terminology, by Karl Gehrkens", "Project Gutenberg", "https://www.gutenberg.org/ebooks/19499"),
    SONGS: S("Vieilles chansons pour les petits enfants, with music by Charles-Marie Widor", "Project Gutenberg", "https://www.gutenberg.org/ebooks/42711"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
