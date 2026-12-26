/* The body, unit 5: Seeing and hearing (plans/the-body.md). Its words and its drawing are in art/stories/see.mjs;
   here are its terms, its check, and its sources. The page made for children stands first. No line, term, or
   question says that anybody sees or hears: they tell what an eye and an ear do. */
import { story, scene } from "../stories/see.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "body-senses", story, scene,
  lines: [["EYES"], ["EYES"], ["EYES", "KIDS"], ["EYES"], ["EYES"], ["EYES", "KIDS"], ["EAR"], ["EAR"], ["EAR"], ["EAR"], ["EAR"], ["EAR"]],
  terms: [
    { term: "cornea", means: "The clear front layer of the eye, shaped like a dome.", line: 1, from: ["EYES"] },
    { term: "pupil", means: "The opening at the center of the iris, through which light enters the eye.", line: 3, from: ["EYES", "KIDS"] },
    { term: "retina", means: "The layer at the back of the eye where light is turned into electrical signals.", line: 4, from: ["EYES"] },
    { term: "optic nerve", means: "The nerve that carries signals from the retina to the brain.", line: 6, from: ["EYES", "KIDS"] },
    { term: "eardrum", means: "The part at the end of the ear canal that vibrates when sound waves come to it.", line: 7, from: ["EAR"] },
    { term: "cochlea", means: "A part of the inner ear, shaped like a snail and filled with fluid.", line: 9, from: ["EAR"] },
  ],
  check: [
    { term: "cornea", ask: "What is the clear front layer of the eye called?", keys: [[["cornea", "corneas"]]], not: ["what", "not"], answer: "the cornea", why: "Light passes through the cornea first. It is shaped like a dome, and bends the light.", from: ["EYES"] },
    { term: "pupil", ask: "Is the pupil a spot on the iris, or an opening in it?", keys: [[["opening", "hole"]]], not: ["spot", "or", "both", "neither", "not"], answer: "an opening", why: "Light enters the eye through it.", from: ["EYES", "KIDS"] },
    { term: "retina", ask: "In which part of the eye is light turned into electrical signals?", keys: [[["retina", "retinas"]]], not: ["which", "not"], answer: "the retina", why: "Special cells in the retina do it.", from: ["EYES"] },
    { term: "optic nerve", ask: "What carries the signals from the eye to the brain?", keys: [[["optic"]], [["nerve", "nerves"]]], not: ["what", "auditory", "not"], answer: "the optic nerve", why: "The brain turns the signals into images. Seeing depends on the brain as much as on the eyes.", from: ["EYES", "KIDS"] },
    { term: "eardrum", ask: "Sound waves go through the ear canal. What do they make vibrate at the end of it?", keys: [[["eardrum", "eardrums", "ear drum"]]], not: ["what", "not"], answer: "the eardrum", why: "The eardrum sends the vibrations on to three tiny bones.", from: ["EAR"] },
    { term: "cochlea", ask: "Which part of the ear is shaped like a snail?", keys: [[["cochlea", "cochleas", "cochlear"]]], not: ["which", "not"], answer: "the cochlea", why: "The fluid in the cochlea ripples, and its hair cells make an electrical signal.", from: ["EAR"] },
  ],
  sources: {
    KIDS: S("About the Eye", "National Eye Institute", "https://www.nei.nih.gov/eye-health-information/healthy-vision/nei-for-kids/about-eye"),
    EYES: S("How the Eyes Work", "National Eye Institute", "https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work"),
    EAR: S("How Do We Hear?", "National Institute on Deafness and Other Communication Disorders", "https://www.nidcd.nih.gov/health/how-do-we-hear"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
