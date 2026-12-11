/* The guide's questions and sections, for the contact page: when
   somebody chooses "Ask a question", the page offers the three most like
   what they are typing (pages/contact-boot.js).

   Read from src/guide.md at build time, with each section's part in its
   place (scripts/lib/page-source.mjs), so the list can never drift from
   the page. The FAQ became the guide's "Questions and answers" on
   8 November 2026, and its other answers joined the sections they
   repeated, so every heading of the guide is a candidate: the questions
   first, then the sections in page order. A heading only one build shows
   ({% if site.accounts.enabled %} ... {% else %} ... {% endif %}, or
   {% if not site.accounts.enabled %}) is taken in the form this build
   shows. Each anchor is the heading's id where the guide gives one, and
   otherwise the one auto-toc.js gives it on the page (the same slug),
   so /guide/#<anchor> lands on it. `level` is 2 for a section and 3
   for a part of one; the site map lists the sections. */
import { pageSource } from "../../scripts/lib/page-source.mjs";
import { forThisBuild, headingsOf } from "../../scripts/lib/guide/heads.mjs";

export default function () {
  const md = forThisBuild(pageSource("src/guide.md"));
  const heads = headingsOf(md);
  const qa = heads.findIndex((h) => h.anchor === "faq");
  const end = heads.findIndex((h, i) => i > qa && /^Where to go next$/.test(h.q));
  const questions = qa === -1 ? [] : heads.slice(qa + 1, end === -1 ? undefined : end).filter((h) => /\?$/.test(h.q));
  const rest = heads.filter((h) => !questions.includes(h));
  return [...questions, ...rest];
}
