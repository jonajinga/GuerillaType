/* The last page of a picture story and of a unit, drawn alike
   (src/_includes/partials/story-last.njk; plans/stories-and-courses.md):
   its figures in the form the person chose, and small pictures of the
   moments worth another look. Pressing one takes the large picture back
   to that moment; pressing it again brings the end back. What the
   figures are is story/last-run.js.

     const page = lastPage({ story, drawing, scene, whole });
     page.show({ run, against, first, cards, title })

   run      readRun's, or null (a check taken alone has none)
   against  { best, was }, or null where no best is kept (a unit)
   first    a figure that leads the row: { figure, small, label }
   cards    [{ word, note, quiet, done }]: `quiet` keeps the note in the
            gentler form too; `done` is the moment, in words typed */

import { getActive } from "../profiles.js";
import { inChildRoom } from "../room.js";
import { writePreference } from "../util/pref-write.js";
import { speedUnit, speedValue } from "../util/speed-unit.js";
import { shownAccuracy, showDecimals } from "../util/number-look.js";
import { clock, formOf } from "./last-run.js";
import { draw, stateAt } from "./shape.js";

const $ = (id) => document.getElementById(id);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function lastPage({ story, drawing, scene, whole }) {
  const prefs = () => (getActive() || {}).preferences || {};
  const opts = [...document.querySelectorAll("[data-story-figures]")], figs = $("story-figs"), list = $("story-cards"), moment = $("story-moment");
  let now = null;

  const figure = ({ figure: n, small, label, was }) => {
    const box = make("div", "story-fig"), dd = make("dd", "story-fig__n", n);
    if (small) dd.append(" ", make("small", "", small));
    box.append(make("dt", "", label), dd);
    if (was) box.append(make("dd", "story-fig__was", was));
    return box;
  };
  function figures(form) {
    const out = now.first ? [now.first] : [], { run, against } = now;
    if (run && form === "words") out.push({ figure: String(run.words), label: "Words typed" }, { figure: String(run.clean), label: "Without a slip" });
    else if (run) {
      const unit = speedUnit(), places = showDecimals(prefs()), was = (against || {}).was, acc = (n) => `${shownAccuracy(n, places)}%`;
      const then = (v, what) => (was && v != null ? `${against.best ? "Before" : what}: ${v}` : "");
      out.push(
        { figure: speedValue(run.wpm, unit), small: unit, label: "Speed", was: then(was && speedValue(was.wpm, unit), "Best") },
        { figure: acc(run.acc), label: "Accuracy", was: then(was && was.acc != null ? acc(was.acc) : null, "Best run") },
      );
      if (now.timed) out.push({ figure: clock(run.ms), label: "Time", was: then(was && was.ms > 0 ? clock(was.ms) : null, "Best run") });
    }
    figs.replaceChildren(...out.map(figure));
    figs.hidden = !out.length;
    $("story-best").hidden = !(form === "speed" && against && against.best);
  }
  function press(button, card) {
    const on = button.getAttribute("aria-pressed") !== "true";
    for (const b of list.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === button && on));
    const at = stateAt(story, card.done);
    scene.show(on ? { ...whole, ...at.set } : whole);
    moment.textContent = on ? at.look : "";
  }
  function cards(form) {
    list.replaceChildren(...now.cards.map((c, i) => {
      const li = make("li"), b = make("button", "story-card"), pic = make("span", "story-card__pic"), words = make("span", "story-card__words");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      pic.setAttribute("aria-hidden", "true");
      /* A small picture carries no words of its own: they could not be read. */
      pic.innerHTML = draw(drawing, stateAt(story, c.done).set, { box: "cover", uid: `card${i}` }).replace(/<text[^>]*>.*?<\/text>/gs, "");
      words.append(make("strong", "", c.word));
      if (c.note && (c.quiet || form === "speed")) words.append(" ", make("span", "story-card__note", c.note));
      b.append(pic, words);
      b.addEventListener("click", () => press(b, c));
      li.append(b);
      return li;
    }));
    $("story-again-look").hidden = !now.cards.length;
  }
  function paint() {
    if (!now) return;
    const form = formOf(prefs(), inChildRoom());
    for (const b of opts) b.setAttribute("aria-pressed", String(b.dataset.storyFigures === form));
    $("story-form").hidden = !now.run;
    moment.textContent = "";
    figures(form);
    cards(form);
  }
  for (const b of opts) b.addEventListener("click", () => {
    writePreference("storyFigures", b.dataset.storyFigures);
    if (now) scene.show(whole);
    paint();
  });
  return { show(what) { now = { cards: [], first: null, against: null, timed: true, ...what }; paint(); } };
}
