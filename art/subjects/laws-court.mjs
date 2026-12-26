/* How laws are made, unit 4: An appeal, and a decision that binds. Its words and its drawing are in
   art/stories/court.mjs; here are its terms, its check, and its sources. It has nine lines, since the pages carry no more:
   who may appeal, how many judges sit, and how the made-up case ends are left out. */
import { story, scene } from "../stories/court.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NA = "National Archives", LC = "Library of Congress";
export const unit = {
  id: "laws-court", story, scene,
  lines: [["SAYS", "CASE"], ["CASE"], ["APPEALS", "CASE"], ["CASE"], ["CASE"], ["SAYS", "SUPREME"], ["CASE", "COURTS"], ["CASE"], ["CASE"]],
  terms: [
    { term: "trial court", means: "The court that finds the facts of a case and applies the law to them.", line: 2, from: ["CASE"] },
    { term: "appeal", means: "It takes a case to a higher court, after a lower court has decided it.", line: 3, from: ["APPEALS"] },
    { term: "appellate court", means: "A court that reviews what a lower court decided, to see whether the law was applied correctly.", line: 4, from: ["CASE"] },
    { term: "District Court", means: "A federal trial court.", line: 5, from: ["COURTS"] },
    { term: "court of appeals", means: "A federal court on the level between the District Courts and the Supreme Court.", line: 5, from: ["COURTS"] },
    { term: "binding precedent", means: "An earlier decision that a court must follow.", line: 7, from: ["CASE"] },
  ],
  check: [
    { term: "trial court", ask: "Which court finds the facts of a case, a trial court or an appellate court?", keys: [[["trial"]]], not: ["appellate", "or", "both", "neither", "not"], answer: "a trial court", why: "It applies the law to the facts as well.", from: ["CASE"] },
    { term: "appeal", ask: "What takes a case to a higher court?", keys: [[["appeal", "appeals"]]], not: ["what", "not"], answer: "an appeal", why: "By then a trial court has decided the case.", from: ["APPEALS"] },
    { term: "appellate court", ask: "What does an appellate court ask, whether the law was applied correctly or who was there?", keys: [[["law", "correctly", "correct"]]], not: ["who", "facts", "fact", "or", "both", "neither", "not"], answer: "whether the law was applied correctly", why: "It reviews what the trial court decided.", from: ["CASE"] },
    { term: "District Court", ask: "What are the federal trial courts called?", keys: [[["district", "districts"]]], not: ["what", "not"], answer: "District Courts", why: "They are on the lowest of the three levels.", from: ["COURTS"] },
    { term: "court of appeals", ask: "Into how many circuits are the federal courts of appeals divided?", keys: [[["13", "thirteen"]]], not: ["how", "not"], answer: "13", why: "Twelve are for one region each, and the other is the Federal Circuit.", from: ["CASE"] },
    { term: "binding precedent", ask: "What is an earlier decision called that a court must follow?", keys: [[["precedent", "precedents"]]], not: ["what", "president", "not"], answer: "a binding precedent", why: "A published decision of a higher court binds the courts below it.", from: ["CASE"] },
  ],
  sources: {
    CASE: S("Legal Research: A Guide to Case Law", LC, "https://guides.loc.gov/case-law"),
    COURTS: S("Federal Court Decisions", LC, "https://guides.loc.gov/case-law/federal-courts"),
    SAYS: S("The Constitution: What Does it Say?", NA, "https://www.archives.gov/founding-docs/constitution/what-does-it-say"),
    APPEALS: S("Records of the United States Courts of Appeals", NA, "https://www.archives.gov/research/guide-fed-records/groups/276.html"),
    SUPREME: S("Records of the Supreme Court of the United States", NA, "https://www.archives.gov/research/guide-fed-records/groups/267.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
