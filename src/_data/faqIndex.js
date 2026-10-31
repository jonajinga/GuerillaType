/* The FAQ's questions, for the contact page: when somebody chooses
   "Ask a question", the page offers the three answers most like what
   they are typing (pages/contact-boot.js).

   Read from src/faq.md at build time, so the list can never drift from
   the page. A heading that differs between the builds ({% if
   site.accounts.enabled %} ... {% else %} ... {% endif %}) is taken in
   the form this build shows. Each anchor is the one auto-toc.js gives the
   heading on the FAQ page (the same slug), and that script scrolls to it
   once it has, so /faq/#<anchor> lands on the answer. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const accounts = process.env.GT_ACCOUNTS === "1";

const slugify = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
function pick(heading) {
  return heading.replace(/\{%\s*if site\.accounts\.enabled\s*%\}(.*?)\{%\s*else\s*%\}(.*?)\{%\s*endif\s*%\}/g, (_, on, off) => (accounts ? on : off))
    .replace(/\{%\s*if site\.accounts\.enabled\s*%\}(.*?)\{%\s*endif\s*%\}/g, (_, on) => (accounts ? on : ""))
    .trim();
}

export default function () {
  const md = readFileSync(resolve(here, "..", "faq.md"), "utf8");
  return md.split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => pick(l.slice(3)))
    .filter(Boolean)
    .map((q) => ({ q, anchor: slugify(q) }));
}
