/* How laws are made, unit 5: The Constitution and its amendments. Its words and its drawing are in
   art/stories/constitution.mjs; here are its terms, its check, and its sources. It says what each amendment told of
   is about, in the words of its page, and never what one of them means today, which is argued over in court. */
import { story, scene } from "../stories/constitution.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NA = "National Archives";
export const unit = {
  id: "laws-constitution", story, scene,
  lines: [["MADE", "CONST"], ["CONST", "SAYS"], ["SAYS"], ["SAYS"], ["SAYS"], ["PROCESS", "SAYS"], ["PROCESS"], ["PROCESS"], ["BILL", "TEN"], ["THIRTEENTH"], ["LATER", "PROCESS"], ["LATER", "PROCESS"]],
  terms: [
    { term: "preamble", means: "The first words of the Constitution, which say what it is for.", line: 2, from: ["CONST", "SAYS"] },
    { term: "article", means: "One of the seven parts of the Constitution that come after the preamble.", line: 3, from: ["SAYS"] },
    { term: "amendment", means: "A change to the Constitution.", line: 4, from: ["SAYS"] },
    { term: "propose", means: "To put forward an amendment, so that the states can vote on it.", line: 6, from: ["PROCESS"] },
    { term: "ratify", means: "To agree to an amendment by a vote.", line: 8, from: ["SAYS"] },
    { term: "Bill of Rights", means: "The first ten amendments to the Constitution.", line: 9, from: ["BILL"] },
  ],
  check: [
    { term: "preamble", ask: "What are the first words of the Constitution called?", keys: [[["preamble"]]], not: ["what", "not"], answer: "the preamble", why: "They speak in the name of the people of the United States.", from: ["CONST", "SAYS"] },
    { term: "article", ask: "What is each of the seven parts called that come after the preamble?", keys: [[["article", "articles"]]], not: ["what", "not"], answer: "an article", why: "The first three are on the branches, and the fifth tells how the Constitution can be changed.", from: ["SAYS"] },
    { term: "amendment", ask: "What is a change to the Constitution called?", keys: [[["amendment", "amendments"]]], not: ["what", "not"], answer: "an amendment", why: "The old words stay, and the new ones say what has changed.", from: ["SAYS"] },
    { term: "propose", ask: "Who can propose an amendment with two thirds of the votes, Congress or the President?", keys: [[["congress"]]], not: ["president", "or", "both", "neither", "not"], answer: "Congress", why: "It takes two thirds of the votes in each house. The President has no part.", from: ["PROCESS"] },
    { term: "ratify", ask: "How many of the 50 states must ratify an amendment?", keys: [[["38", "thirty eight", "three fourths", "3 4", "3 4ths", "three quarters"]]], not: ["how", "not"], answer: "38", why: "That is three fourths of the states. To ratify is to agree to it by a vote.", from: ["PROCESS"] },
    { term: "Bill of Rights", ask: "What are the first ten amendments called?", keys: [[["bill"], ["rights", "right"]]], not: ["what", "not"], answer: "the Bill of Rights", why: "They were ratified in 1791.", from: ["BILL"] },
  ],
  sources: {
    SAYS: S("The Constitution: What Does it Say?", NA, "https://www.archives.gov/founding-docs/constitution/what-does-it-say"),
    MADE: S("The Constitution: How Was it Made?", NA, "https://www.archives.gov/founding-docs/constitution/how-was-it-made"),
    CONST: S("The Constitution of the United States: A Transcription", NA, "https://www.archives.gov/founding-docs/constitution-transcript"),
    PROCESS: S("Constitutional Amendment Process", NA, "https://www.archives.gov/federal-register/constitution"),
    BILL: S("The Bill of Rights: What Does it Say?", NA, "https://www.archives.gov/founding-docs/bill-of-rights/what-does-it-say"),
    TEN: S("The Bill of Rights: A Transcription", NA, "https://www.archives.gov/founding-docs/bill-of-rights-transcript"),
    THIRTEENTH: S("13th Amendment to the U.S. Constitution: Abolition of Slavery (1865)", NA, "https://www.archives.gov/milestone-documents/13th-amendment"),
    LATER: S("The Constitution: Amendments 11-27", NA, "https://www.archives.gov/founding-docs/amendments-11-27"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
