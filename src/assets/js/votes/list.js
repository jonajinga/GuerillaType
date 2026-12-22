/* The votes with fixed answers (release 71; plans/social.md, section 6,
   and plans/boards.md, "Release 71"): the owner's own list. Each vote is
   a question and its answers, written here and nowhere else; the account
   service counts only these answers (workers/api, src/votes/routes.ts),
   and the board's vote page shows only what the service sends.

   How to add one:
   - `id`: lower-case letters, digits and hyphens, never used before,
     since the service counts under it. The id of an answer the same way,
     unique within its vote.
   - `question`: at most 120 characters. `answers`: two to six, each at
     most 40 characters, in the order the page shows them.
   - `opens` and `closes`: days in UTC, "YYYY-MM-DD". A vote opens at the
     start of `opens` and closes at the end of `closes`. Its result stays
     in the same place until the next vote opens (71.4 A), so the votes
     never overlap: each opens after the one before has closed.
   - The account service reads this file when it is deployed: after a
     change here, `npx wrangler deploy` in workers/api, as well as the
     push that builds the site. `npm run fixed-votes` checks the list.

   Once a vote has opened, never change its answers' ids: the counts are
   kept under them. */

export const VOTES = Object.freeze([
  {
    id: "layout-2026-11",
    question: "Which keyboard layout do you use?",
    answers: [
      { id: "qwerty", label: "QWERTY" },
      { id: "dvorak", label: "Dvorak" },
      { id: "colemak", label: "Colemak" },
      { id: "other", label: "Another layout" },
    ],
    opens: "2026-11-23",
    closes: "2026-11-29",
  },
]);
