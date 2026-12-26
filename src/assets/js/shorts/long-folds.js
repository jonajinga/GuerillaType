/* The long facts at /facts/ (src/facts.njk): Short and Long, and a fold for
   each topic. A topic's facts come from the data host the first time its
   fold stands open in view (shorts/data.js, longFacts), and are drawn as the
   rows of the topic's own page (src/facts-topic.njk). When they do not come,
   the fold says so and offers to try again. */

import { longFacts } from "./data.js";
import { readingForm } from "../util/typeset.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const row = (f) => `<li class="lib-item lc-row short-row"><div class="lib-item__main">`
  + `<a class="lib-item__title short-row__text" id="${esc(f.id)}" href="/practice/?book=fact:${esc(f.id)}">${esc(readingForm(f.text))}</a>`
  + `<p class="lib-item__line">${Number(f.words)} words · Source: <a href="${esc(f.source.url)}" rel="noopener">${esc(f.source.title)}</a>, ${esc(f.source.publisher)}</p></div>`
  + `<a class="btn btn--small lib-item__type" href="/read/?fact=${esc(f.id)}" aria-describedby="${esc(f.id)}">Read</a></li>`;

/* The next file of the fold's topic, drawn under what is there. A fold of a
   topic in several files shows the first and offers the rest a file at a
   time; a file with nothing for this shelf is passed over. */
async function fill(fold) {
  if (fold.dataset.longState) return;
  fold.dataset.longState = "wait";
  const shelf = fold.dataset.longTopic, topic = fold.dataset.longOf, body = fold.querySelector("[data-long-body]");
  let ul = body.querySelector("ul");
  const again = body.contains(document.activeElement);
  let foot = body.querySelector("[data-long-foot]");
  if (!ul) { body.innerHTML = "<div data-long-foot></div>"; foot = body.firstChild; }
  foot.innerHTML = '<p class="lib-item__line" role="status">Loading the facts.</p>';
  try {
    let part = Number(fold.dataset.longPart || 0), got;
    do { part += 1; got = await longFacts(topic, part, shelf); } while (!got.facts.length && part < got.parts);
    if (!ul) {
      ul = document.createElement("ul");
      ul.className = "lib-list lc-list";
      ul.setAttribute("aria-labelledby", `facts-long-${shelf}`);
      foot.before(ul);
    }
    const at = ul.children.length;
    ul.insertAdjacentHTML("beforeend", got.facts.map(row).join(""));
    fold.dataset.longPart = part;
    const more = part < got.parts;
    foot.innerHTML = more ? '<p class="lc-more"><button type="button" class="btn">Show more</button></p>' : "";
    if (more) { delete fold.dataset.longState; foot.querySelector("button").addEventListener("click", () => fill(fold)); }
    else fold.dataset.longState = "done";
    if (again) ul.children[at]?.querySelector("a").focus();
  } catch {
    foot.innerHTML = '<p class="lib-item__line" role="status">These facts did not load. Check your connection and try again.</p><p><button type="button" class="btn btn--small">Try again</button></p>';
    delete fold.dataset.longState;
    const b = foot.querySelector("button");
    b.addEventListener("click", () => fill(fold));
    if (again) b.focus();
  }
}

export function mountLongFolds() {
  const seg = document.getElementById("facts-kind"), long = document.getElementById("facts-long");
  const short = document.querySelector("[data-lc-results]"), bar = document.querySelector('[data-lc="facts"]');
  const folds = [...long.querySelectorAll("[data-long-topic]")];
  const fillOpen = () => { if (!long.hidden) for (const d of folds) if (d.open && !d.dataset.longPart) fill(d); };
  for (const d of folds) d.addEventListener("toggle", fillOpen);
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("[data-facts-kind]");
    if (!b) return;
    const isLong = b.dataset.factsKind === "long";
    seg.querySelectorAll("[data-facts-kind]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    long.hidden = !isLong; short.hidden = isLong; if (bar) bar.hidden = isLong;
    fillOpen();
  });
}
