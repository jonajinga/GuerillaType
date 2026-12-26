/* How laws are made, unit 1: What a law is. Its words and its drawing are in art/stories/what.mjs; here are its
   terms, its check, and its sources. It tells how it works in the United States, and never who is right. The laws about
   boats in it are made up. How far an agency's power reaches is in dispute, and only what the page says of it is told. */
import { story, scene } from "../stories/what.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NA = "National Archives", LC = "Library of Congress";
export const unit = {
  id: "laws-what", story, scene,
  lines: [["CASES"], ["STATUTES"], ["CODE"], ["RULES"], ["RULES"], ["RULES"], ["CASES"], ["CASES"], ["CASES"], ["CASES"], ["SAYS"], ["MARBURY"]],
  terms: [
    { term: "statute", means: "A law that Congress or another legislature has passed.", line: 2, from: ["STATUTES"] },
    { term: "United States Code", means: "The collection of the general and permanent statutes of the United States, arranged by subject.", line: 3, from: ["CODE"] },
    { term: "agency", means: "A part of the government that Congress creates to carry out the law.", line: 4, from: ["RULES"] },
    { term: "regulation", means: "A rule made by an agency, with the force of law.", line: 6, from: ["RULES"] },
    { term: "case law", means: "The law that grows out of the decisions of courts.", line: 10, from: ["CASES"] },
    { term: "Constitution", means: "The supreme law of the United States, which sets up the government and its three branches.", line: 11, from: ["SAYS"] },
  ],
  check: [
    { term: "statute", ask: "What is a law that Congress passes called?", keys: [[["statute", "statutes", "act", "acts"]]], not: ["what", "not"], answer: "a statute", why: "Congress is one of the three branches, and each makes its own kind of law.", from: ["STATUTES"] },
    { term: "United States Code", ask: "Is the United States Code arranged by date, or by subject?", keys: [[["subject", "subjects", "topic", "topics"]]], not: ["date", "dates", "or", "both", "neither", "not"], answer: "by subject", why: "The part for one subject is called a title. One title is about space programs.", from: ["CODE"] },
    { term: "agency", ask: "What is a part of the government called that Congress creates to carry out the law?", keys: [[["agency", "agencies"]]], not: ["what", "not"], answer: "an agency", why: "Congress can let an agency make rules, which fill in the details of a statute.", from: ["RULES"] },
    { term: "regulation", ask: "What is another name for the rules of an agency, which have the force of law?", keys: [[["regulation", "regulations"]]], not: ["what", "not"], answer: "regulations", why: "They are not only advice. They have a code of their own, arranged by subject.", from: ["RULES"] },
    { term: "case law", ask: "What is the law called that grows out of the decisions of courts?", keys: [[["case", "cases"], ["law", "laws"]], [["caselaw"]]], not: ["what", "not"], answer: "case law", why: "When the same question comes up again, courts follow earlier decisions.", from: ["CASES"] },
    { term: "Constitution", ask: "What is the supreme law of the land in the United States?", keys: [[["constitution"]]], not: ["what", "not"], answer: "the Constitution", why: "It sets up the three branches. A law that goes against it is void.", from: ["SAYS"] },
  ],
  sources: {
    SAYS: S("The Constitution: What Does it Say?", NA, "https://www.archives.gov/founding-docs/constitution/what-does-it-say"),
    STATUTES: S("Federal Statutes: A Beginner's Guide", LC, "https://guides.loc.gov/federal-statutes"),
    CODE: S("Federal Statutes: United States Code", LC, "https://guides.loc.gov/federal-statutes/united-states-code"),
    RULES: S("Legal Research: A Guide to Administrative Law: Rules and Rulemaking", LC, "https://guides.loc.gov/administrative-law/rules"),
    CASES: S("Legal Research: A Guide to Case Law", LC, "https://guides.loc.gov/case-law"),
    MARBURY: S("Marbury v. Madison (1803)", NA, "https://www.archives.gov/milestone-documents/marbury-v-madison"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
