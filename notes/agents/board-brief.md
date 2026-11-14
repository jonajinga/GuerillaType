# Design boards for later releases: the brief every board agent shares

The owner of GuerillaType (a free typing tutor) wants a design board for each release marked "board first" in TODO.md section 00, to choose from before anything is built. You make one or more boards. You change no code in the repository; this is design only.

## Read first (the repository is /home/user/GuerillaType; read, do not edit)
- CLAUDE.md: the rules that never bend (free, no payments; accounts optional and locking nothing; nothing public by default; Lucide icons only, no color emoji; no other typing site, person or business named; every sentence true with accounts on and off).
- plans/quiet.md, sections 1 to 3 and 7: the quiet standard every page must meet (44 px targets, no text under 12 px, at most two levels deep, no sheet opening a sheet, one setting one home, at most five tabs, a control shows its name and its value, fuller help in the guide), and the owner's earlier answers.
- TODO.md section 00: your release's line, including its "Quiet:" constraints.
- plans/copy.md: the voice for any words on the board's mockups (plain words, American spelling, no em or en dashes, no exclamation marks).
- The plan files your release names (for example plans/stats-and-profiles.md, plans/leaderboards.md, plans/endurance.md, plans/social.md, plans/adaptive-training.md), and the current pages and data the feature builds on (src/, src/assets/js/), so every choice is buildable and true to what exists.
- An earlier board, for its form: /root/.claude/projects/-home-user-GuerillaType/efb8a84a-deb1-5fbc-a963-f53bab20ec44/tool-results/artifact-edfe3811-1794596482-835d.html (the Stats board of 13 November; very large because of embedded fonts: read its structure and its questions with grep or offset/limit, not whole). Match its form: numbered questions with an id (for example L1, L2 for Leaderboards), two to four lettered choices each, each choice drawn as a small mockup in the site's look at phone size (and computer size where it matters), one marked Recommended with a one-line reason, and the trade-off of each choice in a sentence.

## What a board holds
- A short opening: what the release adds, in two or three plain sentences.
- 6 to 10 questions, the real decisions the build depends on (layout, where it lives, what shows first, what is one level down, defaults, privacy where a person's data is shown to others, wording only where it matters). Not questions the plans already settle; say in one line what is already decided.
- Every choice must meet the quiet standard; do not offer a choice that breaks it.
- At the end, a short list "Decided already" and "Questions not on this board" if any.
- The owner answers by sending the question ids and letters in chat (as "L1, B"), so number and letter everything clearly.

## Publishing
Use the Artifact tool. Before writing the page, do what its description says for a new artifact (quickstart with intent "other", then follow what it returns; load the artifact-design skill if it says to). Publish each board as its own private artifact, titled like "Leaderboards board (release 31)". The site's look: use the site's own colors and typefaces as the earlier board does (Inter for interface, the site's light theme), Lucide icons only (inline SVG paths), no color emoji. Keep each page under the size limit; do not embed whole font files unless needed (the system font stack is acceptable for a board).

## Report
For each board: its URL, its title, its question ids with one line each, and anything you could not settle. Keep it short.
