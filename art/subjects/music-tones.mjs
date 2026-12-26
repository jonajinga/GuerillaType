/* Music, unit 1: Tones (plans/music.md). Its words and its drawing are in
   art/stories/tones.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-music.md. */
import { story, scene } from "../stories/tones.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "music-tones", story, scene,
  lines: [["VIBRATE", "GEHRKENS"], ["SEEING", "GEHRKENS"], ["VIBRATE", "GEHRKENS"], ["GEHRKENS"], ["VIBRATE", "GEHRKENS", "SOUND"], ["VIBRATE"], ["GEHRKENS", "SOUND"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["GEHRKENS"], ["SONGS"]],
  terms: [
    { term: "vibration", means: "A quick movement to and fro, again and again.", line: 2, from: ["VIBRATE"] },
    { term: "tone", means: "A sound made by regular vibrations.", line: 2, from: ["GEHRKENS", "SEEING"] },
    { term: "noise", means: "A sound made by irregular vibrations, with no set pattern.", line: 3, from: ["VIBRATE", "GEHRKENS"] },
    { term: "pitch", means: "How high or low a tone is.", line: 5, from: ["VIBRATE", "GEHRKENS"] },
    { term: "rest", means: "A sign for a silence in music.", line: 10, from: ["GEHRKENS"] },
    { term: "melody", means: "Single tones, one after another, that make one whole.", line: 11, from: ["GEHRKENS"] },
  ],
  check: [
    { term: "vibration", ask: "What is a quick movement to and fro, again and again, called?", keys: [[["vibration", "vibrations", "vibrating", "vibrate"]]], not: ["what"], answer: "a vibration", why: "A plucked string goes to and fro many times, and each time is a vibration.", from: ["VIBRATE"] },
    { term: "tone", ask: "Regular vibrations make one kind of sound. Is it a tone or a noise?", keys: [[["tone", "tones"]]], not: ["or", "noise", "noises", "both", "neither", "not"], answer: "a tone", why: "When every swing takes as long as the one before it, the sound is a tone.", from: ["GEHRKENS", "SEEING"] },
    { term: "noise", ask: "A stone hits the side of a barn. Does it make a tone or a noise?", keys: [[["noise", "noises"]]], not: ["or", "tone", "tones", "both", "neither", "not"], answer: "a noise", why: "The side of the barn vibrates with no set pattern.", from: ["VIBRATE", "GEHRKENS"] },
    { term: "pitch", ask: "What is it about a tone that is high or low?", keys: [[["pitch", "pitches"]]], not: ["what"], answer: "its pitch", why: "A whistle has a high pitch, and the beat of a kettledrum has a low one.", from: ["VIBRATE", "SOUND", "GEHRKENS"] },
    { term: "rest", ask: "What is the sign for a silence in music called?", keys: [[["rest", "rests"]]], not: ["what"], answer: "a rest", why: "A rest is written where nothing is to sound.", from: ["GEHRKENS"] },
    { term: "melody", ask: "What do single tones make when they follow one another and make one whole?", keys: [[["melody", "melodies", "tune", "tunes"]]], not: ["what"], answer: "a melody", why: "The tones of a melody belong together.", from: ["GEHRKENS"] },
  ],
  sources: {
    GEHRKENS: S("Music Notation and Terminology, by Karl Gehrkens", "Project Gutenberg", "https://www.gutenberg.org/ebooks/19499"),
    VIBRATE: S("Good Vibrations", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/07/good_vibrations_9-12.pdf"),
    SEEING: S("Seeing Sound", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/07/seeing_sound_k-8-v2_0.pdf"),
    SOUND: S("Understanding Sound", "National Park Service", "https://www.nps.gov/subjects/sound/understandingsound.htm"),
    SONGS: S("Vieilles chansons pour les petits enfants, with music by Charles-Marie Widor", "Project Gutenberg", "https://www.gutenberg.org/ebooks/42711"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
