/* The second half of a unit (src/course-unit.njk; plans/stories-and-courses.md,
   C1): its terms, each typed once beside its meaning, and its check, with
   the sentences and the names in the drawing taken away. The rules of an
   answer and of coming back are in story/check.js.

   What is kept: profile.courseUnits, { <id>: { typed, at, right, of, round,
   due } }, and profile.courseTerms, the words missed, each with its box
   and its day. The second never leaves this browser (sync/merge.js reads
   no such field). An answer is compared here and is kept nowhere. */

import { getActive, updateActive } from "../profiles.js";
import { afterAnswers, afterCheck, dueUnits, mark, questionsFor, tidy } from "../story/check.js";
import { momentOf } from "../story/last-run.js";
import { named } from "../story/mend.js";

const $ = (id) => document.getElementById(id);
const day = (iso) => new Date(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

export function openUnit({ root, unit, story, scene, go, last, full, whole }) {
  const ask = $("unit-ask"), means = $("unit-means"), form = $("unit-form"), answer = $("unit-answer"), told = $("unit-told"), next = $("unit-next"), hint = $("unit-hint");
  const prefs = () => (getActive() || {}).preferences || {};
  const kept = () => ((getActive() || {}).courseUnits || {})[unit.id];
  const keeps = () => prefs().saveResults !== false;
  let list = [], at = 0, answers = [], phase = "", turning = 0, run = null;

  const show = (names, picture = true) => { root.dataset.unitPicture = picture ? "on" : "off"; scene.show({ ...(names ? full : whole), names: names ? "on" : "off" }); };
  const place = (word) => { $("story-place").textContent = `${word} ${at + 1} of ${list.length}`; };
  const reveal = () => { $("unit-study").hidden = false; scrollTo(0, 0); };

  /* ---- the terms ---- */
  function terms() {
    phase = "terms"; $("story-describe").hidden = false; list = unit.terms; at = 0;
    show(true);
    $("unit-mark").textContent = "Go to the check";
    hint.hidden = true; next.hidden = true; told.replaceChildren();
    reveal();
    term();
  }
  function term() {
    if (at >= list.length) { check(false); return; }
    place("Word");
    ask.textContent = list[at].term;
    means.textContent = list[at].means;
    answer.value = "";
    root.removeAttribute("data-right");
    answer.focus({ preventScroll: true });
  }
  answer.addEventListener("input", () => {
    if (phase !== "terms" || turning || tidy(answer.value) !== tidy(list[at].term)) return;
    root.dataset.right = "";
    turning = setTimeout(() => { turning = 0; at++; term(); }, 450);
  });

  /* ---- the check ---- */
  function check(again) {
    phase = "check"; $("story-describe").hidden = true; at = 0; answers = [];
    clearTimeout(turning); turning = 0;
    list = questionsFor(unit.check, { again, terms: (getActive() || {}).courseTerms || {}, unit: unit.id });
    $("unit-mark").textContent = "Check";
    go("study");
    reveal();
    question();
  }
  function question() {
    const q = list[at];
    place("Question");
    show(false, !!q.part);
    ask.textContent = q.ask;
    sentence(q);
    answer.value = ""; answer.readOnly = false;
    form.hidden = false; hint.hidden = !!q.mend; next.hidden = true;
    root.removeAttribute("data-right");
    told.replaceChildren();
    answer.focus({ preventScroll: true });
  }
  /* The words a question is about. Where they are a sentence to mend, its
     marks are said by name. */
  function sentence(q) {
    root.toggleAttribute("data-mend", !!q.mend);
    if (!q.mend) { means.textContent = q.seen || ""; return; }
    const shown = document.createElement("span"), said = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    shown.textContent = q.seen;
    said.className = "sr-only";
    said.textContent = named(q.seen);
    means.replaceChildren(shown, said);
  }
  const say = (head, text) => {
    const b = document.createElement("strong");
    b.textContent = head;
    told.replaceChildren(b, ` ${text}`);
  };
  hint.addEventListener("click", () => {
    say("First letter:", list[at].answer[0].toUpperCase());
    hint.hidden = true;
    answer.focus({ preventScroll: true });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (phase === "terms") { check(false); return; }
    if (!answer.value.trim()) { say("Nothing typed yet.", list[at].mend ? "Type your answer in full." : "Type your answer, or ask for its first letter."); answer.focus({ preventScroll: true }); return; }
    const q = list[at], { right, spelled, unknown } = mark(answer.value, q);
    if (!unknown) answers.push({ term: q.term, right, why: (unit.terms.find((t) => t.term === q.term) || {}).means || q.why });
    root.dataset.right = right ? "yes" : unknown ? "unknown" : "no";
    const mended = q.mend && !right ? `${q.answer} ` : "";
    say(right ? "Right." : unknown ? "One right answer:" : "Not this time.", `${spelled ? `It is spelled "${spelled}". ` : ""}${mended}${q.why}`);
    /* Beside a right sentence stands the person's own, to compare. */
    if (mended) {
      const own = document.createElement("span");
      own.className = "unit__own";
      own.textContent = `You typed: ${answer.value.trim()}`;
      told.append(own);
    }
    form.hidden = true;
    next.hidden = false;
    next.textContent = at + 1 < list.length ? "Next" : "Finish";
    next.focus({ preventScroll: true });
  });
  next.addEventListener("click", () => { at++; if (at < list.length) question(); else end(); });

  /* ---- the end ---- */
  function end() {
    const right = answers.filter((a) => a.right).length, of = answers.length, now = Date.now();
    const back = prefs().checksBack !== false;
    let record = afterCheck(kept(), { right, of, now });
    if (!back) record = { ...record, due: null };
    if (keeps()) updateActive((p) => {
      p.courseUnits = { ...(p.courseUnits || {}), [unit.id]: { typed: record.at, ...record } };
      p.courseTerms = back ? afterAnswers(p.courseTerms || {}, unit.id, answers, now) : (p.courseTerms || {});
      return p;
    });
    phase = "";
    $("story-describe").hidden = false;
    $("unit-study").hidden = true;
    show(true);
    root.removeAttribute("data-right");
    go("end");
    $("story-place").textContent = "";
    $("story-end-line").textContent = keeps() && record.due ? `The check comes back on ${day(record.due)}.` : "";
    /* A term missed once is looked at again, though another question on it was right. */
    const missed = [...new Map(answers.filter((a) => !a.right).map((a) => [a.term, a])).values()];
    const known = [...new Map(answers.filter((a) => a.right && !missed.some((m) => m.term === a.term)).map((a) => [a.term, a])).values()];
    last.show({ run, timed: false, first: { figure: String(right), small: `of ${of}`, label: "Right" }, cards: missed.map((a) => ({ word: a.term, note: a.why, quiet: true, done: momentOf(story, a.term, (unit.terms.find((t) => t.term === a.term) || {}).line) })) });
    $("unit-known-list").replaceChildren(...known.map((a) => {
      const li = document.createElement("li"), b = document.createElement("strong");
      b.textContent = a.term;
      li.append(b, ` ${a.why}`);
      return li;
    }));
    $("unit-known").hidden = !known.length;
    run = null;                              // a check taken alone after this has no speed
    $("story-end-title").focus({ preventScroll: true });
  }

  if (unit.close) { $("unit-close").textContent = unit.close; $("unit-close").hidden = false; }
  $("unit-read").textContent = `Checked against ${unit.sources.length} ${unit.sources.length === 1 ? "source" : "sources"} on ${new Date(`${unit.day}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
  $("unit-sources").replaceChildren(...unit.sources.map((s) => {
    const li = document.createElement("li"), a = document.createElement(s.url ? "a" : "span");
    if (s.url) { a.href = s.url; a.rel = "noopener"; }
    a.textContent = s.title;
    li.append(a, `, ${s.publisher}`);
    return li;
  }));
  $("unit-all").hidden = !unit.next;
  if (unit.next) { $("unit-on").href = unit.next.href; $("unit-on").textContent = `Next: ${unit.next.title}`; }
  /* Typed before: the check can be taken alone, and it leads when it has come back. */
  const again = $("unit-again");
  if (kept()) {
    again.hidden = false;
    if (dueUnits((getActive() || {}).courseUnits, (getActive() || {}).courseTerms, Date.now()).includes(unit.id)) { again.classList.add("btn--primary"); $("story-go").classList.remove("btn--primary"); again.after($("story-go")); }
  }
  $("unit-recheck").addEventListener("click", () => check(true));
  again.addEventListener("click", () => { document.documentElement.removeAttribute("data-story-run"); check(true); });
  addEventListener("pagehide", () => clearTimeout(turning));

  return {
    id: unit.id,
    /* The last sentence is typed. */
    typed(typedRun) {
      run = typedRun;
      if (keeps()) updateActive((p) => { p.courseUnits = { ...(p.courseUnits || {}), [unit.id]: { ...((p.courseUnits || {})[unit.id] || {}), typed: new Date().toISOString() } }; return p; });
      terms();
    },
  };
}
