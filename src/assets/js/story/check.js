/* The check at the end of a unit (plans/stories-and-courses.md, C1): what
   makes a typed answer right, and when a check comes back. Pure, so the
   gate (npm run courses) and the page read the same rules.

     mark(text, question) -> { right, spelled, unknown }

   A question's `keys` is a list of ways to be right. A way is a list of
   groups, and an answer must hold a word of every group:

     [["nucleus"]]                             the word alone will do
     [["nucleus"], ["no", "not", "lack"]]      both, in any order

   So "Bacteria lack a nucleus" and "they have no nucleus" are both right,
   and no sentence has to be matched. A question's `not` lists words that
   make an answer wrong ("nuclear", where the cell's own membrane is
   meant). A slip of spelling in a long word is right, and `spelled` says
   how the word is written.

   A question's `alone` is an answer that is right only by itself, such as
   ";", which holds no word.

   A question with `mend`, a list of right sentences, is answered with a
   whole sentence, and there the marks and the capitals inside it count:
   the fault may be a comma. The first capital, the last period, curly
   marks, and a slip of spelling in a long word are forgiven. `seen` is
   the sentence at fault. An answer made of its words that is on no list
   is `unknown`: it may be right, so nobody is told that it is wrong, and
   it is not counted.

     afterCheck(unit, { right, of, missed, now }) -> the unit's record
     dueUnits(units, now) -> the ids whose check has come back

   A unit is done when it is typed and checked, whatever the count. Its
   check comes back two days later and again a week after that, which is
   where the learning is. A word missed is asked first the next time, and
   goes up a box each time it is right (TERM_DAYS); after the second check
   the unit comes back only while such a word is due. */

const DAY = 864e5;
export const UNIT_DAYS = [2, 7];
export const TERM_DAYS = [2, 7, 21, 60];       // boxes one to four; right in the last, it is learned
export const SHORT = 4;                        // questions in a check that came back

export const tidy = (s) => String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/* How many letters are wrong, missing, extra, or changed about. */
export function slips(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const allowed = (word) => (word.length >= 8 ? 2 : word.length >= 5 ? 1 : 0);

/* A sentence as its words and its marks, in order. */
const parts = (s) => String(s).normalize("NFKC").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').trim().replace(/\s*[.]$/, "")
  .match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu) || [];
const isWord = (w) => /[\p{L}\p{N}]/u.test(w), capital = (w) => w[0] !== w[0].toLowerCase();
/* The apostrophe of a word and what follows it. It is a mark, so it is never a slip of spelling. */
const apostrophe = (w) => (w.includes("'") ? w.slice(w.indexOf("'")) : "");
/* Whether two sentences are one: null, or the words that slipped. */
function sameSentence(a, b) {
  if (a.length !== b.length) return null;
  const off = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (!isWord(a[i]) || !isWord(b[i]) || (i > 0 && capital(a[i]) !== capital(b[i]))) return null;
    const x = a[i].toLowerCase(), y = b[i].toLowerCase();
    if (x === y) continue;
    if (apostrophe(x) !== apostrophe(y) || slips(x, y) > allowed(y)) return null;
    off.push(b[i]);
  }
  return off;
}
function markMend(text, question) {
  const said = parts(text), low = said.map((w) => w.toLowerCase());
  for (const good of question.mend) {
    const off = sameSentence(said, parts(good));
    if (off) return { right: true, spelled: off[0] || "" };
  }
  const old = parts(question.seen), words = old.filter(isWord).map((w) => w.toLowerCase());
  const shared = words.filter((w) => low.includes(w)).length;
  return { right: false, spelled: "", unknown: !sameSentence(said, old) && shared * 3 >= words.length * 2 };
}

export function mark(text, question) {
  if (question.mend) return markMend(text, question);
  if (question.alone && String(text).trim() === question.alone) return { right: true, spelled: "" };
  const said = tidy(text), words = said.split(" ").filter(Boolean);
  if (!words.length || (question.not || []).some((w) => words.includes(tidy(w)))) return { right: false, spelled: "" };
  for (const way of question.keys) {
    let spelled = "";
    const holds = way.every((group) => {
      if (group.some((w) => ` ${said} `.includes(` ${tidy(w)} `))) return true;
      const near = group.find((w) => !tidy(w).includes(" ") && words.some((x) => slips(x, tidy(w)) <= allowed(tidy(w))));
      if (near) spelled = near;
      return !!near;
    });
    if (holds) return { right: true, spelled };
  }
  return { right: false, spelled: "" };
}

/* The questions of a check: all of them the first time, in their order;
   a few when it comes back, the missed ones first. */
export function questionsFor(check, { again = false, terms = {}, unit = "" } = {}) {
  if (!again) return check;
  const missed = (q) => (terms[`${unit}:${q.term}`] ? 0 : 1);
  return check.map((q, i) => [q, i]).sort((a, b) => missed(a[0]) - missed(b[0]) || a[1] - b[1]).map(([q]) => q).slice(0, SHORT);
}

const iso = (t) => new Date(t).toISOString();
export function afterCheck(before, { right, of, now }) {
  const round = Math.min(UNIT_DAYS.length, (before && before.round) || 0);
  return { ...(before || {}), at: iso(now), right, of, round: Math.min(UNIT_DAYS.length, round + 1), due: round < UNIT_DAYS.length ? iso(now + UNIT_DAYS[round] * DAY) : null };
}
/* The words missed. A right answer moves a word that was missed up a box,
   and out of the last; a wrong one puts it in the first. */
export function afterAnswers(terms, unit, answers, now) {
  const out = { ...terms };
  for (const { term, right } of answers) {
    const id = `${unit}:${term}`, box = out[id] ? out[id].box : 0;
    if (!right) out[id] = { box: 1, due: iso(now + TERM_DAYS[0] * DAY) };
    else if (box >= TERM_DAYS.length) delete out[id];
    else if (box) out[id] = { box: box + 1, due: iso(now + TERM_DAYS[box] * DAY) };
  }
  return out;
}
export function dueUnits(units, terms, now) {
  const past = (d) => !!d && Date.parse(d) <= now;
  const ids = new Set(Object.keys(units || {}).filter((id) => past(units[id].due)));
  for (const [id, t] of Object.entries(terms || {})) { const u = id.split(":")[0]; if (units && units[u] && units[u].round >= UNIT_DAYS.length && past(t.due)) ids.add(u); }
  return [...ids];
}
