/* A page of all books (src/library-all.njk): its HTML holds its own
   hundred, which is the list without JavaScript, with a pager. This
   draws every other book round them (pages/library-list.js), so the
   search and Filters run over the whole library. */

import { bookList } from "./library-shelves.js";
import { mountLibraryList } from "./library-list.js";

const root = document.querySelector('[data-lc="library"]');
const results = document.querySelector("[data-lc-results]");
if (root && results) {
  bookList().then((data) => mountLibraryList({ root, results, data })).catch((e) => {
    console.warn("[library] list", e);
    /* The page's own hundred and its pager stay; the controls, which
       need every book, go. */
    results.removeAttribute("data-lc-wait");
    const bar = root.querySelector(".lc-bar"), count = root.querySelector("[data-lc-count]");
    if (bar) bar.style.display = "none";
    count.textContent += ". The rest of the list did not load, so search and the filters are off. Check your connection, then reload the page.";
  });
}
