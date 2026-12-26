/* How laws are made, unit 6: Laws in a state and a town. Its words and its drawing are in art/stories/towns.mjs; here
   are its terms, its check, and its sources. It says that the law can change where a road crosses a state line, and never
   that the one state's law is better, or what a driver should do. */
import { story, scene } from "../stories/towns.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NA = "National Archives", LC = "Library of Congress";
export const unit = {
  id: "laws-towns", story, scene,
  lines: [["STATES"], ["CONST", "SAYS"], ["OHIO", "NEBRASKA"], ["OHIOEXEC", "CONST"], ["CASE", "CONST"], ["SAYS"], ["SAYS"], ["TEN"], ["SAYS"], ["CODES", "FEDERALISM"], ["CODES"], ["FEDERALISM", "SAYS"]],
  terms: [
    { term: "state legislature", means: "The body that makes laws for a state.", line: 2, from: ["CONST", "SAYS"] },
    { term: "governor", means: "The officer who has the executive power in a state, and is elected.", line: 4, from: ["OHIOEXEC", "CONST"] },
    { term: "federal", means: "Of the whole country, and not of one state.", line: 8, from: ["FEDERALISM"] },
    { term: "supreme law", means: "The Constitution, the federal laws made under it, and treaties, which come before the law of any state.", line: 9, from: ["CONST"] },
    { term: "ordinance", means: "A law made by a city, a town, a county, or another such place.", line: 10, from: ["CODES", "FEDERALISM"] },
    { term: "municipal code", means: "The collection of the ordinances of one place.", line: 11, from: ["CODES"] },
  ],
  check: [
    { term: "state legislature", ask: "Which body makes laws for a state, its legislature or Congress?", keys: [[["legislature", "legislatures"]]], not: ["congress", "or", "both", "neither", "not"], answer: "its legislature", why: "Each state has a legislature. Congress makes laws for the whole country.", from: ["CONST", "SAYS"] },
    { term: "governor", ask: "To which branch of a state does the governor belong?", keys: [[["executive"]]], not: ["legislative", "judicial", "which", "or", "not"], answer: "the executive branch", why: "In Ohio this branch has a treasurer as well, and the agencies of the state.", from: ["OHIOEXEC"] },
    { term: "federal", ask: "Which comes first when they conflict, a state law or a federal law?", keys: [[["federal"]]], not: ["state", "or", "both", "neither", "not"], answer: "the federal law", why: "Article VI of the Constitution says so. Federal means of the whole country.", from: ["SAYS"] },
    { term: "supreme law", ask: "What are the Constitution, the federal laws made under it, and treaties called together?", keys: [[["supreme"], ["law", "laws"]]], not: ["what", "court", "not"], answer: "the supreme law of the land", why: "It binds the judges in every state.", from: ["CONST"] },
    { term: "ordinance", ask: "What is a law made by a city, town, or county called?", keys: [[["ordinance", "ordinances", "bylaw", "bylaws", "by law", "by laws"]]], not: ["what", "not"], answer: "an ordinance", why: "It has the force of law in that place, if it does not conflict with state law.", from: ["CODES", "FEDERALISM"] },
    { term: "municipal code", ask: "What is the collection of the ordinances of one place called?", keys: [[["code", "codes"]]], not: ["what", "united", "federal", "not"], answer: "a municipal code", why: "Municipal means of a city, a town, or another such place.", from: ["CODES"] },
  ],
  sources: {
    SAYS: S("The Constitution: What Does it Say?", NA, "https://www.archives.gov/founding-docs/constitution/what-does-it-say"),
    CONST: S("The Constitution of the United States: A Transcription", NA, "https://www.archives.gov/founding-docs/constitution-transcript"),
    TEN: S("The Bill of Rights: A Transcription", NA, "https://www.archives.gov/founding-docs/bill-of-rights-transcript"),
    FEDERALISM: S("Understanding Federalism: Worksheets", NA, "https://www.archives.gov/files/legislative/resources/education/federalism/worksheets.pdf"),
    CODES: S("Municipal Codes: A Beginner's Guide", LC, "https://guides.loc.gov/municipal-codes"),
    STATES: S("Current State Constitutions", LC, "https://guides.loc.gov/state-constitutions/current-state-constitutions"),
    OHIO: S("Guide to Law Online: U.S. Ohio, Legislative", LC, "https://guides.loc.gov/law-us-ohio/legislative"),
    OHIOEXEC: S("Guide to Law Online: U.S. Ohio, Executive", LC, "https://guides.loc.gov/law-us-ohio/executive"),
    NEBRASKA: S("Guide to Law Online: U.S. Nebraska, Legislative", LC, "https://guides.loc.gov/law-us-nebraska/legislative"),
    CASE: S("Legal Research: A Guide to Case Law", LC, "https://guides.loc.gov/case-law"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
