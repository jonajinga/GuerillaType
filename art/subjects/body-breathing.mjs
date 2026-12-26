/* The body, unit 3: Breathing (plans/the-body.md). Its words and its drawing are in art/stories/air.mjs; here are
   its terms, its check, and its sources. The page made for schools stands first. The institute asks to be named in
   these words, so they stand as the publisher. Nobody is told how to breathe, and no figure says how often. */
import { story, scene } from "../stories/air.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NHLBI = "National Heart, Lung, and Blood Institute; National Institutes of Health; U.S. Department of Health and Human Services";
export const unit = {
  id: "body-breathing", story, scene,
  lines: [["BREATH"], ["BREATH"], ["BREATH"], ["BREATH"], ["WAY"], ["WAY"], ["WAY", "STATION"], ["WAY"], ["WAY"], ["BREATH"], ["BREATH"], ["LUNGS"]],
  terms: [
    { term: "diaphragm", means: "A muscle that tightens and moves down when air is breathed in.", line: 1, from: ["BREATH"] },
    { term: "rib cage", means: "The ribs, which muscles pull up and outward when air is breathed in.", line: 3, from: ["BREATH"] },
    { term: "windpipe", means: "The tube that carries air from the voice box to the bronchial tubes. Another name for it is the trachea.", line: 6, from: ["WAY"] },
    { term: "bronchial tubes", means: "The two tubes that branch off the windpipe and carry air to the lungs.", line: 6, from: ["WAY"] },
    { term: "alveoli", means: "Tiny air sacs in the lungs, where oxygen passes into the blood.", line: 8, from: ["WAY"] },
    { term: "oxygen", means: "A gas in the air that passes from the lungs into the blood.", line: 9, from: ["LUNGS"] },
  ],
  check: [
    { term: "diaphragm", ask: "Does the diaphragm move up or down when air is breathed in?", keys: [[["down", "downward", "downwards"]]], not: ["up", "upward", "upwards", "or", "both", "neither", "not"], answer: "down", why: "It moves down as it tightens. The space in the chest grows, and the lungs expand into it.", from: ["BREATH"] },
    { term: "rib cage", ask: "What do muscles in the chest pull up and outward when air is breathed in?", keys: [[["cage", "ribcage", "ribs", "rib"]]], not: ["what", "between", "lungs", "diaphragm", "not"], answer: "the rib cage", why: "This makes the space in the chest larger still.", from: ["BREATH"] },
    { term: "windpipe", ask: "Which tube branches into the two bronchial tubes?", keys: [[["windpipe", "wind pipe", "trachea"]]], not: ["which", "esophagus", "not"], answer: "the windpipe", why: "The windpipe is like the trunk of a tree that is upside down. Its other name is the trachea.", from: ["WAY"] },
    { term: "bronchial tubes", ask: "What are the two tubes called that branch off the windpipe?", keys: [[["bronchial", "bronchi", "bronchus"]]], not: ["what", "windpipe", "trachea", "bronchiole", "bronchioles", "not"], answer: "the bronchial tubes", why: "There is one for each lung. They are also called bronchi.", from: ["WAY"] },
    { term: "alveoli", ask: "What are the tiny air sacs in the lungs called?", keys: [[["alveoli", "alveolus"]]], not: ["what", "not"], answer: "alveoli", why: "They are in clusters, at the ends of the thinner tubes.", from: ["WAY"] },
    { term: "oxygen", ask: "Which gas passes from the air in the lungs into the blood?", keys: [[["oxygen", "o2"]]], not: ["which", "carbon", "dioxide", "not"], answer: "oxygen", why: "Red blood cells pick it up. Carbon dioxide goes the other way, from the blood into the air.", from: ["LUNGS"] },
  ],
  sources: {
    STATION: S("Circulation Station", "National Library of Medicine", "https://www.nlm.nih.gov/exhibition/changing-the-face-of-medicine/resources/circulation-station.html"),
    LUNGS: S("How the Lungs Work: The Lungs", NHLBI, "https://www.nhlbi.nih.gov/health/lungs"),
    WAY: S("How the Lungs Work: The Respiratory System", NHLBI, "https://www.nhlbi.nih.gov/health/lungs/respiratory-system"),
    BREATH: S("How the Lungs Work: What Breathing Does for the Body", NHLBI, "https://www.nhlbi.nih.gov/health/lungs/breathing-benefits"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
