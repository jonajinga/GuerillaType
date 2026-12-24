/* How computers work, unit 6: The web (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/web.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-computers.md. */
import { story, scene } from "../stories/web.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "computers-web", story, scene,
  lines: [["HISTORY", "LINKS"], ["GUIDE", "HTTP"], ["GUIDE", "HTTP"], ["ADDRESS", "GUIDE"], ["ADDRESS", "HTTP"], ["HTTP"], ["GUIDE"], ["GUIDE"], ["GUIDE"], ["HTTP", "SECRET"], ["SECRET"], ["GUIDE", "HISTORY"]],
  terms: [
    { term: "server", means: "A computer that keeps pages and sends out copies of them.", line: 2, from: ["GUIDE", "HTTP"] },
    { term: "browser", means: "A program that asks for pages and shows them.", line: 3, from: ["GUIDE", "HTTP"] },
    { term: "web address", means: "Where a page is, such as https://pond.example/frogs. It is also called a URL.", line: 4, from: ["ADDRESS", "GUIDE"] },
    { term: "tag", means: "A mark such as <p> that says what a part of a page is.", line: 7, from: ["GUIDE"] },
    { term: "link", means: "A word on a page that leads to another page.", line: 9, from: ["GUIDE"] },
    { term: "https", means: "The protocol that sends pages in a secret code. The s is for secure.", line: 10, from: ["HTTP", "SECRET"] },
  ],
  check: [
    { term: "server", ask: "What do we call a computer that keeps pages and sends out copies?", keys: [[["server", "servers"]]], not: ["what", "browser"], answer: "a server", why: "The page stays where it is, and a copy goes to whoever asks.", from: ["GUIDE", "HTTP"] },
    { term: "browser", ask: "Which program asks for a page and shows it?", keys: [[["browser", "browsers"]]], not: ["which", "server"], answer: "a browser", why: "It follows the tags, and draws the page from them.", from: ["GUIDE"] },
    { term: "web address", ask: "In https://pond.example/toads, which part is the name of the server?", keys: [[["pond example", "pondexample", "pond"]]], not: ["which", "https", "toads"], answer: "pond.example", why: "https is the protocol, and /toads is the page.", from: ["ADDRESS"] },
    { term: "tag", ask: "Does the tag </p> start a paragraph, or end it?", keys: [[["end", "ends", "ending", "stop", "stops"]]], not: ["does", "start", "starts", "begin", "begins"], answer: "it ends it", why: "The slash after the < means that something ends.", from: ["GUIDE"] },
    { term: "link", ask: "What do we call a word on a page that leads to another page?", keys: [[["link", "links", "hyperlink"]]], not: ["what"], answer: "a link", why: "The address of the other page is in its tag.", from: ["GUIDE"] },
    { term: "https", ask: "A page comes by https. Is what it says sure to be true?", keys: [[["no", "nope", "it is not", "it isnt", "not always"]]], not: ["yes", "idea"], answer: "no", why: "The code hides a page on its way. It does not check what the page says.", from: ["SECRET"] },
  ],
  sources: {
    HISTORY: S("A short history of the Web", "CERN", "https://home.cern/science/computing/the-birth-of-the-web/short-history-web/"),
    GUIDE: S("Getting started with HTML", "W3C", "https://www.w3.org/MarkUp/Guide/"),
    HTTP: S("HTTP Semantics (RFC 9110)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc9110"),
    ADDRESS: S("Uniform Resource Identifier (RFC 3986)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc3986"),
    SECRET: S("Transport Layer Security (RFC 8446)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc8446"),
    LINKS: S("Architecture of the World Wide Web", "W3C", "https://www.w3.org/TR/webarch/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
