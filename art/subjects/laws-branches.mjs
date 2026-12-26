/* How laws are made, unit 3: The three branches. Its words and its drawing are in art/stories/branches.mjs; here are
   its terms, its check, and its sources. It tells only what the Constitution says outright, and one decision of 1803.
   What is in dispute now, such as what a President may do without Congress, is left out. */
import { story, scene } from "../stories/branches.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NA = "National Archives";
export const unit = {
  id: "laws-branches", story, scene,
  lines: [["SAYS"], ["SAYS"], ["CONST"], ["SAYS", "CONST"], ["MARBURY"], ["SAYS"], ["MARBURY", "CONST"], ["CONST"], ["CONST"], ["CONST"], ["CONST"], ["MARBURY"]],
  terms: [
    { term: "branch", means: "One of the three parts of the government that the Constitution sets up.", line: 1, from: ["SAYS"] },
    { term: "legislative", means: "Having the task of making laws. Congress is the legislative branch.", line: 2, from: ["SAYS"] },
    { term: "executive", means: "Having the task of seeing that the laws are carried out. The branch of the President is the executive branch.", line: 3, from: ["SAYS", "CONST"] },
    { term: "judicial", means: "Having the task of deciding cases. The federal courts are the judicial branch.", line: 4, from: ["SAYS", "CONST"] },
    { term: "checks and balances", means: "The system in which each branch has powers that limit the other two.", line: 6, from: ["SAYS", "MARBURY"] },
    { term: "Supreme Court", means: "The highest of the federal courts.", line: 9, from: ["SAYS"] },
  ],
  check: [
    { term: "branch", ask: "How many branches does the government of the United States have?", keys: [[["three", "3"]]], not: ["how", "not"], answer: "three", why: "They are Congress, the President, and the courts.", from: ["SAYS"] },
    { term: "legislative", ask: "What is the branch called that has the task of making laws?", keys: [[["legislative", "legislature", "congress"]]], not: ["what", "executive", "judicial", "not"], answer: "the legislative branch", why: "It is Congress, with the House of Representatives and the Senate.", from: ["SAYS"] },
    { term: "executive", ask: "What is the branch of the President called?", keys: [[["executive"]]], not: ["what", "legislative", "judicial", "not"], answer: "the executive branch", why: "The President has to see that the laws are carried out.", from: ["SAYS"] },
    { term: "judicial", ask: "What is the branch of the courts called?", keys: [[["judicial", "judiciary"]]], not: ["what", "legislative", "executive", "not"], answer: "the judicial branch", why: "The federal courts decide cases, and the highest of them is the Supreme Court.", from: ["SAYS"] },
    { term: "checks and balances", ask: "What is the system called in which each branch has powers that limit the other two?", keys: [[["check", "checks"], ["balance", "balances"]]], not: ["what", "not"], answer: "checks and balances", why: "A veto is a check on Congress, and a second vote of two thirds is a check on the veto.", from: ["SAYS", "MARBURY"] },
    { term: "Supreme Court", ask: "Which is the highest of the federal courts?", keys: [[["supreme"]]], not: ["which", "not"], answer: "the Supreme Court", why: "The President nominates its judges, and the Senate has to agree.", from: ["SAYS"] },
  ],
  sources: {
    SAYS: S("The Constitution: What Does it Say?", NA, "https://www.archives.gov/founding-docs/constitution/what-does-it-say"),
    CONST: S("The Constitution of the United States: A Transcription", NA, "https://www.archives.gov/founding-docs/constitution-transcript"),
    MARBURY: S("Marbury v. Madison (1803)", NA, "https://www.archives.gov/milestone-documents/marbury-v-madison"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
