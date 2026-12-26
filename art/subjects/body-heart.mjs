/* The body, unit 2: The heart and the blood (plans/the-body.md). Its words and its drawing are in
   art/stories/heart.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-body.md. */
import { story, scene } from "../stories/heart.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "body-heart", story, scene,
  lines: [["STATION"], ["STATION", "SIGNALS"], ["STATION"], ["STATION"], ["STATION"], ["STATION"], ["STATION", "AORTA"], ["STATION"], ["STATION"], ["STATION"], ["SIGNALS", "STATION"], ["BLOOD"]],
  terms: [
    { term: "atrium", means: "One of the two upper chambers of the heart. It receives blood.", line: 2, from: ["STATION", "SIGNALS"] },
    { term: "ventricle", means: "One of the two lower chambers of the heart. It pumps blood out.", line: 2, from: ["STATION", "SIGNALS"] },
    { term: "artery", means: "A blood vessel that carries blood away from the heart.", line: 8, from: ["STATION"] },
    { term: "capillary", means: "A tiny blood vessel, with a wall one cell thick.", line: 9, from: ["STATION"] },
    { term: "vein", means: "A blood vessel that carries blood back to the heart.", line: 10, from: ["STATION"] },
    { term: "valve", means: "A part, often like a flap, that opens to let blood through. In a vein it helps to stop blood from flowing backward.", line: 10, from: ["STATION"] },
  ],
  check: [
    { term: "atrium", ask: "What are the two upper chambers of the heart called?", keys: [[["atria", "atrium", "atriums"]]], not: ["ventricle", "ventricles", "what"], answer: "atria", why: "The two atria receive the blood that comes to the heart.", from: ["STATION", "SIGNALS"] },
    { term: "ventricle", ask: "Which ventricle pumps blood out to the body, the right or the left?", keys: [[["left"]]], not: ["right", "both", "neither", "not", "which"], answer: "the left", why: "The right ventricle pumps blood to the lungs, and the left one pumps it out to the body.", from: ["STATION"] },
    { term: "artery", ask: "Do arteries carry blood away from the heart, or back to it?", keys: [[["away"]]], not: ["back", "both", "neither", "not", "or"], answer: "away from the heart", why: "Veins bring it back.", from: ["STATION"] },
    { term: "capillary", ask: "What are the tiny blood vessels with walls one cell thick called?", keys: [[["capillary", "capillaries"]]], not: ["what"], answer: "capillaries", why: "Oxygen passes through their thin walls to the cells of the body.", from: ["STATION"] },
    { term: "vein", ask: "Where do veins carry the blood?", keys: [[["heart"]]], not: ["away", "from", "where", "not"], answer: "back to the heart", why: "Arteries carry blood away from the heart, and veins carry it back.", from: ["STATION"] },
    { term: "valve", ask: "What keeps blood in the veins of the legs from flowing backward?", keys: [[["valve", "valves", "flap", "flaps"]]], not: ["what"], answer: "valves", why: "Veins in the arms and legs have valves like little flaps.", from: ["STATION"] },
  ],
  sources: {
    STATION: S("Circulation Station", "National Library of Medicine", "https://www.nlm.nih.gov/exhibition/changing-the-face-of-medicine/resources/circulation-station.html"),
    BLOOD: S("Blood", "MedlinePlus", "https://medlineplus.gov/blood.html"),
    SIGNALS: S("Electrocardiogram", "MedlinePlus", "https://medlineplus.gov/lab-tests/electrocardiogram/"),
    AORTA: S("Heart Health Tests", "MedlinePlus", "https://medlineplus.gov/hearthealthtests.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
