/* The body, unit 4: Eating (plans/the-body.md). Its words and its drawing are in art/stories/eat.mjs; here
   are its terms, its check, and its source. All twelve lines stand on one page. The pages that only
   captions use are about illness, and are named in notes/boards/stories/unit-eating.md and not here. */
import { story, scene } from "../stories/eat.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "body-eating", story, scene,
  lines: Array.from({ length: 12 }, () => ["DIGEST"]),
  terms: [
    { term: "saliva", means: "A juice made in the mouth. It makes food moist, and begins to break down starch.", line: 1, from: ["DIGEST"] },
    { term: "esophagus", means: "The tube that carries food from the throat to the stomach.", line: 4, from: ["DIGEST"] },
    { term: "peristalsis", means: "The movement of muscle that pushes food through the digestive tract.", line: 6, from: ["DIGEST"] },
    { term: "digestive tract", means: "The long, twisting tube of hollow organs that food goes through, from the mouth on.", line: 6, from: ["DIGEST"] },
    { term: "enzyme", means: "A substance in a digestive juice that breaks down food.", line: 8, from: ["DIGEST"] },
    { term: "nutrient", means: "A part of food and drink that the body needs, such as protein, fat, or starch.", line: 11, from: ["DIGEST"] },
  ],
  check: [
    { term: "saliva", ask: "Which juice in the mouth makes food moist?", keys: [[["saliva", "spit"]]], not: ["which", "not"], answer: "saliva", why: "Saliva makes the food moist, and begins to break down the starch in it.", from: ["DIGEST"] },
    { term: "esophagus", ask: "Which tube carries food from the throat to the stomach?", keys: [[["esophagus", "oesophagus", "gullet"]]], not: ["which", "windpipe", "trachea", "not"], answer: "the esophagus", why: "The windpipe is for air, and a flap folds over it when food is swallowed.", from: ["DIGEST"] },
    { term: "peristalsis", ask: "What is the movement of muscle that pushes food through the digestive tract called?", keys: [[["peristalsis", "peristaltic"]]], not: ["what", "not"], answer: "peristalsis", why: "Muscle behind the food squeezes, and muscle in front of it relaxes.", from: ["DIGEST"] },
    { term: "digestive tract", ask: "Only one of these is a part of the digestive tract: the liver, the stomach, or the pancreas. Which one?", keys: [[["stomach"]]], not: ["which", "or", "liver", "pancreas", "both", "not"], answer: "the stomach", why: "Food goes through the stomach. The liver and the pancreas are beside the tract, and send their juices into it.", from: ["DIGEST"] },
    { term: "enzyme", ask: "In the stomach, food is mixed with acid and with something else that breaks it down. What is it?", keys: [[["enzyme", "enzymes"]]], not: ["what", "not"], answer: "enzymes", why: "Glands in the lining of the stomach make both the acid and the enzymes.", from: ["DIGEST"] },
    { term: "nutrient", ask: "Where do most of the nutrients in food pass into the body: the stomach, the small intestine, or the large intestine?", keys: [[["small"]]], not: ["where", "or", "large", "stomach", "both", "not"], answer: "the small intestine", why: "Its walls let the nutrients through. The large intestine takes in water.", from: ["DIGEST"] },
  ],
  sources: {
    DIGEST: S("Your Digestive System and How it Works", "National Institute of Diabetes and Digestive and Kidney Diseases", "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
