/* A poem as it stood before it was made whole.

   Until the day named in /data/poetry-before.json, some of the site's
   poems stopped before their end, and a few had the words of another
   printing. Each is whole now, under the same id. Two things still need
   the words as they were:

     - a day of Today's picks before that day, which names the pick's
       words and its time (src/_data/dailyPicks.js) and opens it as it
       was (pages/practice-boot.js, and the early script in
       partials/practice/typing-shell.njk, a hand copy of the rule);
     - a shared run typed before it, whose keystrokes are read against
       the words that were typed (share/run-link.js).

   `before` is that file's contents, `day` a date as "2026-12-01".
   Returns { title, text, year?, source? }, or null when the poem was not
   changed, the day is not before the change, or there is no day.

   No imports and no DOM: the build and the gates read it too. */
export function poemBefore(before, id, day) {
  if (!before || typeof before.day !== "string" || !before.poems || !/^\d{4}-\d{2}-\d{2}$/.test(String(day || ""))) return null;
  return day < before.day && Object.hasOwn(before.poems, id) ? before.poems[id] : null;
}
