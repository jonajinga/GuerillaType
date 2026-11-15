/* The reviews page and the thanks wall (release 46; plans/boards.md,
   46.10 A). The page holds the build's copy of what the owner published;
   this asks the account service for the latest when the page opens and
   puts it in place, so a review shows as soon as it is published. When
   the service cannot be reached, the build's copy stays. Each card is
   the words and the name the writer chose, set as text. */

import { published } from "../messages/api.js";

const box = document.querySelector("[data-published]");
if (box) {
  const topic = box.dataset.published;
  published(topic).then((r) => {
    if (!r || !Array.isArray(r.notes)) return;
    box.textContent = "";
    for (const n of r.notes) box.append(card(topic, n));
    const none = document.querySelector("[data-published-none]");
    if (none) none.hidden = r.notes.length > 0;
  }, () => {});
}

function dateText(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function card(topic, n) {
  const a = document.createElement("article");
  a.className = topic === "review" ? "review-card" : "thanks-card";
  const words = document.createElement("p");
  if (topic === "review") words.className = "review-card__quote";
  words.textContent = n.body;
  const by = document.createElement("p");
  by.className = topic === "review" ? "review-card__byline" : "thanks-card__byline";
  const name = document.createElement("strong");
  name.textContent = n.name || "Anonymous";
  const when = document.createElement("span");
  when.textContent = dateText(n.at);
  if (topic === "review") by.append(name, document.createElement("br"), when);
  else by.append(name, " · ", when);
  a.append(words, by);
  return a;
}
