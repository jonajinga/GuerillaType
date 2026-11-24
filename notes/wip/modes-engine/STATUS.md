# More modes engine: status, 24 November 2026

Branch task/modes-engine, saved here as patches (apply with `git am` on a branch from the BASE commit, after release 181).

- Release 182, endless runs in the typing test: complete in code (/practice/?mode=<id>, memory=1, back=1, rule=death; mode=periodic; pages/endless-mode.js; the mode panel shell/mode-pick.njk and src/_data/modePanel.js; Stop on error and Sudden death as test rules; /endless/ forwards). Node checks pass (check-sequences 74). NOT yet run in a browser or a build: run check-sequences, mode-bar, rules-scope, results-card, typing-perf and anchors on both builds, and write calm ceilings for practice-pi and practice-capitals with CALM_WRITE=1.
- Release 183, quizzes and Word chain: work in progress (commit message starts "WIP:"). Done: puzzles/quiz-modes.js, pages/quiz-mode.js, shell/prompt.njk, quiz choices in the bar, /modes/<quiz>/ forwarding, guide sections, release-183.md. Left: rewrite check-quizzes sections F and H for the new page and forwarding addresses; the CHANGELOG.md entry.
- Release 184, mental math and Morse code choices in the test bar: not started. Must refuse a run with no operation and remember the last choices in preferences.mentalMath, with check-mental-math checking both in the bar (release 185 removed those checks with the /modes/ form).
- Release 185 (notes/wip/modes-list) ships after 184; expect merge conflicts in src/modes.njk and pages/modes-math.js.
