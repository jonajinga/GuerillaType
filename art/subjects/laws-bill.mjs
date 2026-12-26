/* How laws are made, unit 2: How a bill becomes a law. Its words and its drawing are in art/stories/bill.mjs; here
   are its terms, its check, and its sources. It tells how it works in the United States, and never who is right: no
   person, no party, and no matter in dispute is named. The bill in it is made up.
   Two of its sources are named and not linked ("credit"): notes/boards/stories/unit-bill.md says why. */
import { story, scene } from "../stories/bill.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const NA = "National Archives", LC = "Library of Congress";
export const unit = {
  id: "laws-bill", story, scene,
  lines: [["SAYS"], ["SAYS"], ["BILLS", "RACE"], ["RACE", "HEAR"], ["MARK"], ["DEBATE", "RACE"], ["RACE"], ["RACE"], ["RACE"], ["CONST"], ["CONST"], ["SLIP"]],
  terms: [
    { term: "Congress", means: "The part of the government of the United States that has the task of making laws.", line: 1, from: ["SAYS"] },
    { term: "bill", means: "A proposal brought in by a member of Congress, which may become a law.", line: 3, from: ["BILLS", "RACE"] },
    { term: "committee", means: "A group of members of Congress that studies a bill before the whole house does.", line: 4, from: ["RACE"] },
    { term: "markup", means: "A meeting in which a committee votes on changes to a bill.", line: 5, from: ["MARK"] },
    { term: "veto", means: "The act of the President in sending a bill back, unsigned, with objections.", line: 8, from: ["CONST", "RACE"] },
    { term: "slip law", means: "A new law, printed by itself in a pamphlet.", line: 12, from: ["SLIP"] },
  ],
  check: [
    { term: "Congress", ask: "Who has the task of making federal laws, the President or Congress?", keys: [[["congress"]]], not: ["president", "or", "both", "neither", "not"], answer: "Congress", why: "The Constitution gives this task to Congress. The President can sign a bill or veto it.", from: ["SAYS"] },
    { term: "bill", ask: "What is a proposal called that may become a law?", keys: [[["bill", "bills"]]], not: ["what", "not"], answer: "a bill", why: "Any member of Congress can bring one in. Few of them become laws.", from: ["BILLS", "RACE"] },
    { term: "committee", ask: "Which group studies a bill before the whole house votes on it?", keys: [[["committee", "committees"]]], not: ["which", "not"], answer: "a committee", why: "It may hold a hearing, to gather information and opinions on the bill.", from: ["RACE"] },
    { term: "markup", ask: "What is the meeting called in which a committee votes on changes to a bill?", keys: [[["markup", "markups", "mark up"]]], not: ["what", "hearing", "not"], answer: "a markup", why: "The committee recommends the changes. It does not change the bill itself.", from: ["MARK"] },
    { term: "veto", ask: "How much of each house must vote for a bill to make it a law after a veto?", keys: [[["two thirds", "two third", "2 3", "2 3rds", "2 thirds", "two out of three", "2 out of 3", "four out of six", "4 out of 6"]]], not: ["how", "not"], answer: "two thirds", why: "This is called overriding a veto. The President does not have to sign the bill.", from: ["CONST"] },
    { term: "slip law", ask: "What is the pamphlet called in which a new law is printed by itself?", keys: [[["slip", "slips"]]], not: ["what", "not"], answer: "a slip law", why: "It is the first form in which a new law comes out.", from: ["SLIP"] },
  ],
  sources: {
    SAYS: S("The Constitution: What Does it Say?", NA, "https://www.archives.gov/founding-docs/constitution/what-does-it-say"),
    RACE: S("The Legislative Race", NA, "https://www.archives.gov/legislative/resources/education/legislative-race"),
    CONST: S("The Constitution of the United States: A Transcription", NA, "https://www.archives.gov/founding-docs/constitution-transcript"),
    BILLS: S("Federal Statutes: Bills and Resolutions", LC, "https://guides.loc.gov/federal-statutes/bills-resolutions"),
    HEAR: { ...S("Compiling a Federal Legislative History: Published Congressional Hearings", LC, "https://guides.loc.gov/legislative-history/published-congressional-hearings"), credit: true },
    MARK: { ...S("Compiling a Federal Legislative History: Markup Sessions", LC, "https://guides.loc.gov/legislative-history/markup-sessions"), credit: true },
    DEBATE: S("Compiling a Federal Legislative History: Debates of Congress", LC, "https://guides.loc.gov/legislative-history/debates-of-congress"),
    SLIP: S("Federal Statutes: Slip Laws", LC, "https://guides.loc.gov/federal-statutes/slip-laws"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
