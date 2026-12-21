# Open to everyone: the public domain, and building in the open

Written December 21, 2026. This is a plan. Nothing in it is built, and nothing in it is decided until the owner says so.

The owner's words, December 20, 2026: "Everything free to the public domain. Including the name and what not." The owner then asked for a plan that looks at the opening of the project from every side.

A one-screen summary for a phone, with the owner's list and the questions, is the owner's private page: https://claude.ai/artifact/LsuTHPqCQm63N4JQNj8Smz

Release 581 did the first part. The project's own work is dedicated to the public domain under CC0 (`LICENSE`, `src/license.md`, `THIRD-PARTY-NOTICES.md`), and the repository has a `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, two issue forms and a pull request form (`.github/`). This plan covers what is left.

## How this was checked

Every "Today" line below was checked on December 21, 2026, in a fresh cloud container (4 cores, 15 GB of memory, Linux, Node 22), against main at release 584 (commit c7c54faf), and against the repository's public settings as GitHub reports them. Where something could not be checked, the line says so.

- Installed with `npm ci` at the root and in `workers/api`.
- Built once with `OG_SKIP=1 npm run build`.
- Ran `npm run public-clean`, `npm run voice -- --report`, and the account service's tests.
- Searched all 18,187 tracked files for the shapes of keys and tokens.
- Fetched the whole history (3,750 commits) without file contents, and read every author, every commit message and every path ever added.
- Wrangler was never run.

## The owner's decisions of December 21, 2026

The owner answered the questions at the end of this plan on December 21, 2026, through the coordinating session. Each answer is as the plan recommended. These are decided; the rest of the plan is still a plan, and nothing is built.

1. **The name.** No trademark claim. A published copy is asked, not required, to say plainly that it is not the site at guerillatype.com.
2. **Patents.** The promise is made: the owner holds no patent on anything here and will claim none.
3. **The history.** Rewrite it once, after the reading data moves to the data bucket and before any announcement. The coordinating session alone does the rewrite, at a moment when no other session holds unmerged work, since it changes the base of every branch.
4. **The organization.** The repository moves to an organization named for the project.
5. **Response times.** Seven days for a first answer, fourteen for a small fix, three for a security report.
6. **Drafted answers.** An answer a session drafted says so.
7. **Recognition.** A badge on the contributor's account, with its generated handle.
8. **The judging.** Keep the judging logic public, and move the exact numbers that set off suspicion out of the repository into the account service's private settings (answered later the same day). The service reads each from a `JUDGE_` setting, with today's value as the default when it is unset (`workers/api/src/judge.ts`). The defaults in `judge.ts` are public; a private setting takes effect only when it is set to another value. None is set yet: the values are to be chosen later from the spread of real ranked runs in the database, and never published. The speed ceiling (`JUDGE_FLAG_WPM`) stays unset, a public rule the guide prints.
9. **Discussions.** Not yet.
10. **The announcement.** Only after the owner's list and releases OS1 to OS7.

## The ten findings that matter most

1. **The history names a business.** 341 commits, from November 8 to November 17, 2026, carry a business's name and an address at its domain as author and committer. Four commit messages hold a term from the owner group of `scripts/lib/public-clean-terms.json`, and five name a product the repository is not to name. `npm run public-clean` reads the files and the built site, never the history, so it passes. See angle 2.
2. **577 branches are public.** 543 `task/` branches, 21 `art/`, 10 from cloud sessions, and one named `backup`. No gate reads them. Each is a place where an old sentence, an old file or an old name can still be read. See angle 2.
3. **The repository's settings still say it is closed.** Issues are off, so the issue forms cannot be used. The Wiki is on. Private vulnerability reporting is off, though `SECURITY.md` tells people to use it. The description calls the site "a self-hosted typing tutor", which it is not. There is no website link and no topic. See the owner's list at the end.
4. **CC0 does not do what the owner said about the name.** CC0 gives up copyright and nothing else. Its own text says that trademark and patent rights are not affected (section 4a). A name is not protected by copyright in the first place. So "the name is in the public domain" is true of copyright, and says nothing about whether the owner may later stop someone from using the name. The owner must decide that in plain words. See angle 1.
5. **A merge is a deploy, of the database too.** Cloudflare builds main on every push, and the account service applies its own migrations on every push (`notes/working-method.md`, "Commits and pushes"). A merged pull request that touches `workers/api/migrations/` changes the live database within minutes. Nothing in the repository marks those paths as needing more care. See angle 4.
6. **No check runs on a pull request.** There is no `.github/workflows/` folder. The 344 gates in `scripts/` run only where someone runs them. See angle 4.
7. **A first change takes too long.** A clean build took 7 minutes and wrote 2.1 GB (17,675 files). The checkout is 2.0 GB, of which the books and the encyclopedia are 1.2 GB. A newcomer who wants to fix one word waits a long time. See angle 3.
8. **A copy of the site reports into the owner's analytics.** `src/_data/site.js`, line 25, switches the analytics on and holds the site's own id. Anyone who builds and publishes a copy sends their visitors' page views to the owner's account. The site's address is written into 18 files under `src/`, 34 under `workers/` and 10 under `lib/`. See angle 7.
9. **Release numbers will collide every time.** `CONTRIBUTING.md` tells a contributor to take the next free release number. Main moved from 581 to 584 in one day, with 590 already on a branch. A contributor's number will be taken before the pull request is read. See angle 4.
10. **Some documents are out of date in ways a newcomer will trip on.** `workers/api/README.md` says "Status. Not deployed", and its table of routes stops at friends and blocks. `plans/README.md` says there are six plans and lists about twenty of the sixty. The newest `notes/handoff-*.md` is from December 13. See angle 8.

No key, token or password was found in the files or in any commit message. That is good news, and angle 2 says what was not checked.

## 1. Legal

### What CC0 covers

**Today.** `LICENSE` is the CC0 1.0 legal code, whole and unchanged. GitHub reads it and shows the repository as CC0. `package.json` says `"license": "CC0-1.0"`. `src/license.md` and the head of `THIRD-PARTY-NOTICES.md` say what the dedication covers (the code, the site's own words, the name, the mascot, the avatars, the keyboards and every picture drawn for the site) and that everything from others keeps its own license. `src/terms.md`, line 7 and line 44, says only that the site's "own words" are in the public domain.

**Missing.**

- The repository holds much that is not CC0, and GitHub's one label cannot say so. A person who reads only the label may take a CC BY-SA word list for a public-domain one. The README says it in its last paragraph; nothing nearer the files does.
- The terms page speaks of the words alone. The license page speaks of everything. They should agree.
- Most of the code was written by AI coding sessions under the owner's direction (3,384 of 3,750 commits). In the United States, work with no human author may have no copyright at all. This does no harm here: CC0 is written to work either way, and what has no copyright is already free to all. But the license page should not promise more than is so. It says the work "is dedicated to the public domain", which is true in both cases. No change is needed, and the point is recorded here so the question does not surprise anyone later.
- CC0 is a waiver the owner cannot take back. This is as the owner wants. It is said here once so that it is known.

**Recommendation.** Keep `LICENSE` exactly as it is, so GitHub still reads it. Add a short file, `LICENSES.md`, at the root: one screen that says which folders hold work under which license, and points to `THIRD-PARTY-NOTICES.md` for the full list. Change the two lines of the terms page to match the license page.

**Who.** A release (OS2).

### Third-party work: the audit

**Today.** `THIRD-PARTY-NOTICES.md` is 2,824 lines and is careful. It was read against the folders it names. The table gives each kind, where it is, its license, and whether it sits well in a public-domain project. "Fits" means the work may be shipped beside CC0 work as long as its own notice travels with it. None of it becomes CC0, and none of it forces a license on the project's code.

| What | Where | License | Fits | Noticed |
|---|---|---|---|---|
| Fonts for the site and for typing | `src/assets/fonts/`, the rest from a font host | OFL 1.1, Apache-2.0, UFL 1.0 | Yes | Yes; license texts in `src/assets/fonts/licenses/`, reserved names handled in `src/assets/fonts/README.md` |
| Libraries sent to browsers (charts, tooltips, zip, PDF, scanned text, motion, fireworks) | `src/assets/vendor/` | ISC, MIT, Apache-2.0, and BSD parts | Yes | Yes; a license file beside each |
| The picture maker for results cards | `src/assets/vendor/satori/` | MPL-2.0 | Yes, while the files are unchanged | Yes |
| Flags | `src/assets/vendor/flags-7.6.0/` | MIT | Yes | Yes |
| Icons | `src/assets/img/icons/` | ISC | Yes | Yes |
| Recorded key sounds | `src/assets/sounds/` | CC0 (ten sets), CC BY 3.0 (one) | Yes; the one set needs its credit kept | Yes, on the license page from data |
| Background sound and music | `src/assets/audio/` | CC0 (twenty), public domain (one) | Yes | Yes |
| Background and myth pictures | `src/assets/img/backgrounds/`, `myths/` | CC0 or public domain | Yes | Yes |
| Space pictures | `src/assets/img/space/` | CC BY 4.0, or free of copyright in the United States | Yes; each credit line must be kept as written | Yes |
| Covers | `src/assets/img/covers/` | CC0 or public domain | Yes | Yes |
| Books, stories, poems, speeches, songs, letters, myths, recipes, rhymes | `src/data/`, `src/content/` | Public domain in the United States | Yes, with the limit below | Yes; each with its edition |
| The 1911 encyclopedia | `src/data/eb1911/` | Public domain in the United States | Yes | Yes |
| The 1913 dictionary | `src/content/dictionary/`, `src/data/dictionary/` | Public domain in the United States | Yes | Yes |
| Word lists from sentence counts | `src/data/words/` | CC BY 2.0 FR | Yes, with credit | Yes |
| Word lists from frequency data, the misspellings list, "English, every word", the word chain and ladder lists | `src/data/words/` | CC BY-SA 4.0 | Yes as separate data files; each file must say so, and does | Yes |
| British spelling pairs | built by `scripts/build-british-spelling.mjs` | Permissive, with notices to reprint | Yes | Yes; the notices are printed on the license page |
| Color palettes of named themes | theme data | MIT, one Apache-2.0 | Yes | Yes |
| Keyboard layouts | layout data | Facts; one layout's maker asks CC BY-SA | Yes | Yes |
| Encyclopedia articles fetched live | none kept; `functions/wikipedia-api/` | CC BY-SA 4.0 | Yes; credit shown with each article | Yes |
| Test fixtures of those articles | `scripts/fixtures/wikipedia/` | CC BY-SA 4.0 | Yes | Yes |
| Build tools | `node_modules` only | MIT, ISC, Apache-2.0, BSD, MPL-2.0, LGPL-3.0 | Yes; never shipped | Yes |

The two lockfiles were counted by license: 291 packages at the root and 199 in `workers/api`. None is GPL or AGPL. The LGPL packages are the image tool's compiled library, used at build time and never sent to a browser. One root package states no license in the lockfile.

**Missing.** Six things, none of them urgent, all of them worth closing before the project asks strangers to rely on the notices.

1. **Public domain means the United States.** Every text is free in the United States by its date. In countries that count from the author's death, some of these authors are still in copyright. The license page says "in the United States" each time, which is honest. A person who runs a copy of the site from another country should be told plainly. Put one sentence in the guide for copies (angle 7).
2. **`en-advanced` has no recorded source.** The notices say so themselves: it "was picked by hand", and "there is no record of what it was picked from". An audit found every word in other free lists. A list of single words chosen by hand is thin ground for anyone's copyright, but the record should end with a decision: keep it and call it the project's own, or rebuild it from a named source.
3. **The Scrabble list.** The notices say only that it "carries a trademark note on its page". Where its words came from is not recorded in `THIRD-PARTY-NOTICES.md`. Record the source and its license, or rebuild the list from one that can be named.
4. **One package with no stated license** in the root lockfile. Find it and record what its repository says.
5. **Nothing checks the notices.** No gate reads the lockfiles for a license the project refuses, checks that each folder under `src/assets/vendor/` has its license file, or checks that each ShareAlike word list still says so. The care is in the notices file and in people's memory.
6. **The comparison pages** state what was seen on named sites on a given day (`plans/compare.md`). That is the owner's decision and stands. It is a legal matter only in this way: a statement of fact about a named product should be true on the day it is read. The pages carry the day each cell was checked. Keep a date in the plan for checking them again.

**Recommendation.** One gate, `check-licenses`, node only: every package in both lockfiles has a license on an allowed list; every vendor folder has a license file; every word list file from a ShareAlike source names its license; every sound, picture and font in the data has a credit. Close items 2, 3 and 4 by research and one small release.

**Who.** A release (OS2 for the gate, OS3 for the three records).

### The name and the mark

**Today.** The README, the license page and the notices all say the name GuerillaType is dedicated to the public domain under CC0. No trademark is registered, as far as the repository shows. The domain, the GitHub repository and the Cloudflare account are the owner's.

**What a CC0 dedication of a name does.** It gives up any copyright in the name and in the drawn wordmark. A bare name has no copyright to give up, so for the name itself CC0 does nothing. For the mascot and the wordmark as drawings, it does a great deal: anyone may copy and change them.

**What it does not do.** It does not touch trademark. CC0 says so in section 4a. The owner has used the name in public for a service, which in many places gives some rights in the name without registering anything. After release 581 those rights are still the owner's, whatever the README implies. And no document of the owner's can give up the law against passing off: a person who runs a copy that pretends to be the real site and misleads its visitors can be answered by the visitors and the authorities, whatever the owner has waived.

**Missing.** A plain statement of what the owner means. The owner said "including the name". Read simply, that means: I will never use trademark law against anyone for using this name. If that is what is meant, the repository should say it in those words, since CC0 does not. If the owner means something narrower (use the name freely, but do not pose as the site at guerillatype.com), that should be said instead.

**Recommendation.** Say this, in `LICENSES.md` and on the license page: "The name GuerillaType is free for anyone to use. I claim no trademark in it and will not use trademark law against anyone who uses it. One request, which is not a condition: if you run your own copy for the public, say plainly that it is not the site at guerillatype.com, so that no one signs in to the wrong place." This keeps the owner's word whole, and it protects visitors by a request and by the things that cannot be copied: the domain, and the link to the site on the repository's front page. Do not register the name. Registering it and then promising not to enforce it would cost fees and buy nothing.

**Who.** The owner decides (question 1). A release writes the words (OS2).

### Contributions

**Today.** `CONTRIBUTING.md`, "Your contribution is public domain too", says that opening a pull request dedicates the contribution under CC0 and confirms it is the contributor's to dedicate. The pull request form has a box for it. Nothing asks for a sign-off on each commit.

**Missing.**

- The words do not cover a contributor whose employer owns what they write.
- They do not say what to do with a contribution that includes someone else's work (a font, a list, a recording).
- They do not say whether a contributor may use an AI coding tool, which most will.

**Recommendation.** Do not ask for a sign-off line on commits. A sign-off is a promise about the right to send the work under the project's license; the box in the form already makes that promise once, in plainer words, and a second ritual turns away the person who came to fix a typo. Add three sentences to `CONTRIBUTING.md`: if your employer has a claim on what you write, get its leave first; anything you did not make yourself must be named in the pull request with its source and license, and added to `THIRD-PARTY-NOTICES.md`; you may use any tool to write your change, and you answer for every line of it as if you had typed it, including the rule against copying from other projects.

**Who.** A release (OS1).

### Patents

**Today.** CC0 grants no patent license and says so. The owner holds no patent that the repository shows. The site uses no method known to be patented: it compares keystrokes with text, draws charts and stores settings.

**Missing.** Nothing that matters in practice. Some companies will not let their staff use or send code under CC0, because it carries no patent grant. This will cost a few contributors.

**Recommendation.** Keep CC0; it is the owner's decision, and a change would bring back a license the owner meant to be rid of. Add one sentence beside the name statement: "I hold no patent on anything here and will claim none." It is a promise, it costs nothing, and it answers the question before it is asked.

**Who.** The owner decides (question 2). A release writes it (OS2).

### The privacy policy and people's data

**Today.** People's data is never in the repository. It lives in the browser, and, for a person who signs in, in the account service's database and storage, which only the owner's Cloudflare account can read. `src/privacy.md` describes it all and speaks as the owner. Tests use made-up addresses.

**Missing.**

- A rule, written down, that no one outside ever gets a copy of the live database or its logs, for any reason, and that a bug report never needs one.
- A warning in the bug form not to paste an email address or a sign-in link.
- A sentence in the privacy page that the code is public and what that changes for a visitor: nothing about their data, and anyone can now check what the site does with it.
- A copy of the site published by someone else would carry the owner's privacy page, terms and contact page word for word, and those pages would then be false. See angle 7.

**Recommendation.** Add the rule to `SECURITY.md` and `CONTRIBUTING.md`, the warning to `.github/ISSUE_TEMPLATE/bug.yml`, and the sentence to the privacy page.

**Who.** A release (OS1 for the files, OS2 for the privacy page).

## 2. Secrets and history

### The files

**Today.** A search of all 18,187 tracked files for the shapes of cloud keys, source host tokens, model keys, mail keys, chat tokens, sign-in secrets and private keys found none. `.gitignore` keeps out `.env`, `.env.local`, `.dev.vars` and `.wrangler/`. The account service's secrets are named in a comment at the foot of `workers/api/wrangler.jsonc` and set in Cloudflare, never in the file. `workers/api/.dev.vars.example` holds only made-up values and says so.

These are in the files, and are not secrets:

| What | Where | Why it is safe, and what to know |
|---|---|---|
| The database's id | `workers/api/wrangler.jsonc`, line 98 | Useless without the owner's Cloudflare sign-in. A copy must put its own here. |
| The analytics id | `src/_data/site.js`, line 25 | Public on every page of the site already. A copy must not reuse it (angle 7). |
| The key for telling search engines of new pages | `src/_data/indexnow.json` | Public by design: the same key is served as a file on the site. |
| The owner's generated handle | `src/_data/site.js`, line 51 | A generated handle, public on the site. Not the founder's typed handle, which the rules keep out. |
| The sender of sign-in mail | `workers/api/wrangler.jsonc`, `EMAIL_FROM` | A sender, not a way to reach anyone. It is not on the site. |
| Daily limits and switches | `workers/api/wrangler.jsonc`, `vars` | Knowing a limit does not lift it. |

No Cloudflare account id was found.

**Missing.** GitHub's own secret scanning and push protection are not confirmed on. They are free for a public repository and stop a key at the moment someone tries to push it.

### The history

**Today.** The public history holds 3,750 commits and begins on November 8, 2026.

- **Authors.** 3,384 commits are by the coding sessions' own name. 25 are by "GuerillaType contributors" at an address that cannot receive mail. 341, all from November 8 to November 17, carry a business's name and an address at its domain, as author and as committer.
- **Messages.** No key shape in any message. Four messages hold a term from the "owner" group of the public-clean terms. Five name a product from the group the repository is not to name.
- **Paths.** No `.env`, key file, database file or dump was ever added. Two files that release 581 removed, to keep the rule that the repository speaks only of its own features, are still in the history. The terms file names one of them under `exceptFiles`.
- **Branches.** 577, all public. Three tags.
- **Size.** GitHub reports about 2 GB. A clone of only the last 50 commits is 750 MB.

**What was not checked.** The contents of old versions of files. That needs a full clone and a scanner, which did not fit this session. Until it is done, "no secret in the history" is true of paths and messages only.

**What to do if a key is ever found.** Treat it as spent from the moment it is seen. First make a new key at the service and remove the old one there; that is the only step that makes anyone safe, and it takes minutes. Only then think about the history. Removing a key from history does not make it secret again, since copies and caches exist.

**The choice about the names in the history.** The rule in CLAUDE.md is that the repository names no person and no business. The files keep it. The history does not, and anyone who types `git log` sees it. There are three ways to go.

- **Leave it.** No work. The name stays readable for good, and every fork carries it.
- **Rewrite the history once.** Replace the 341 author and committer lines with the "GuerillaType contributors" line the later commits use, reword the nine messages, and at the same pass drop the reading data that will by then live in the data bucket (below). Every commit hash changes. The plans and notes cite hashes in many places; those citations would point at nothing unless a table of old and new hashes is kept. Every open branch would need to be rebuilt or dropped.
- **Start a new history.** One first commit holding today's files, with the old repository kept private as the record. Simplest and cleanest; the story of how the site was built leaves public view.

**Recommendation.** Rewrite the history once, and do it before the project is announced. Today the repository has no forks and no stars, so no one's copy breaks. Each week of contributors makes a rewrite cost more, and after the first fork it cannot be fully done. Do it right after the release that moves the reading data to the data bucket, so one rewrite fixes three things: the names, the nine messages, and the size (the books and encyclopedia would leave the history, and a clone should fall to a few hundred megabytes; measure it then). Keep the old history in a private copy, with the table of old and new hashes in `notes/`. Before the rewrite, delete every branch that is merged or abandoned, and keep the rest in the private copy. Afterward, ask GitHub's support to clear the old commits from its caches, since a commit can otherwise still be opened by its hash for some time.

This is a large step with one moment when it is cheap. It is the owner's to decide (question 3).

**Who.** Decided by the owner on December 21, 2026: rewrite once. The coordinating session alone prepares the rewrite on a private copy and proves the result, with `public-clean` extended to read every author, committer and message. No other session does any part of it. It is done at a moment when no other session holds unmerged work, since the rewrite changes the base of every branch, and work begun on the old history could not be merged afterward. The owner does the force push and the request to GitHub by hand.

### What a copy needs, and must never commit

**Today.** The names of the secrets are in the comment in `wrangler.jsonc` and in `workers/api/README.md`.

**Missing.** One list a newcomer can trust. Write it in the guide for copies (angle 7):

- Set in Cloudflare as secrets, never in a file: the state secret, the two sign-in providers' ids and secrets, the mail key, the owner's account id, the alert address, the spam challenge's secret, and the model key.
- Set in the Pages build, never in a file: the spam challenge's site key, the switch for accounts, the site's address.
- Local only, in `.dev.vars`, which Git ignores: copy `.dev.vars.example` and change nothing.

**Who.** A release (OS6).

## 3. Running it as a contributor

**Today, measured.**

| Step | Result |
|---|---|
| Clone | 2.0 GB of files; 750 MB of history at 50 commits deep |
| `npm ci` at the root | Under a minute; 129 MB |
| `npm ci` in `workers/api` | 12 seconds; 591 MB |
| `OG_SKIP=1 npm run build` | 7 minutes; 2.1 GB; 17,675 files |
| `npm run public-clean` | 65 seconds, with a built site |
| `npm run voice -- --report` | Seconds; 30 checks pass |
| The account service's tests | Did not finish in 15 minutes here; see the note under this table |
| Cloudflare account needed | No |
| Secrets needed | No |
| Network needed to build | No. With accounts on, two data files ask the account service for the board's posts, wait at most four seconds each, and carry on without an answer (`src/_data/boardPosts.js`, `src/_data/published.js`) |
| Network needed for gates | Once, to download the browser. A few gates need a font host and the live site, and say so |

The account service's tests run in a local copy of Cloudflare's runtime with no account (`workers/api/README.md`, "Local development"). In this container the run did not finish: it was stopped after fifteen minutes, having reported one test file, in which one timing test failed (`test/game-boards.test.ts`, the Sprint clock). The machine was busy with a build for part of that time, so this proves little about the tests and something about the first try: a newcomer must not meet a run that hangs without a word. Run it again on a quiet machine before OS7, set a time limit in `vitest.config.ts`, and make the clock test steady, since a slow free runner will fail it too.

Disk for a first change is about 5 GB: the checkout, the history, the modules and one build. The full release run wants about 8 GB more, since it keeps a second build and its caches.

**Today, read but not run.**

- **Accounts on a laptop.** `workers/api/README.md` gives the steps: copy `.dev.vars.example`, apply the migrations to a local database, start the service on port 8791, and build the site with `GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791`. Sign-in by emailed link works with no mail provider: the link is handed back to the page. A service in this local mode refuses every request that does not come from the same machine, so the setting can do no harm if it is ever deployed by mistake. This is well made. It was not run for this plan, by instruction.
- **Windows and Mac.** The owner builds on Windows (TODO.md, section 7, speaks of "this Windows machine"), and `.gitattributes` pins line ends where a gate compares bytes. The gates are Node scripts. So all three systems should work. One step in the README is not at home on Windows: serving the build with `python3 -m http.server`.
- **The reading data.** Today the books (925 MB), the encyclopedia (239 MB) and the dictionary are in the repository, so a clone has them and needs no network. A release now being built moves them to a data bucket at data.guerillatype.com.

**Missing.**

1. **A fast first loop.** Seven minutes to see a changed word is too long. There is no switch for a small build.
2. **The data, once it leaves the repository.** A contributor with no network must still be able to build and run the gates. A copy of the site must be able to point at its own data.
3. **Pages functions on a laptop.** `functions/` holds the short links, the link previews and the encyclopedia fetch. The README does not say how to run them locally, and without them those addresses answer "not found" on a local server.
4. **Small things a newcomer needs.** No `engines` field in `package.json` and no `.nvmrc`, so the wrong Node version fails in a confusing way. No `npm run serve`. No `npm test`, which is the first thing many people type. `npm run audit` is the project's own picture gate, which will surprise anyone who expects the package manager's audit.
5. **A stale line.** `workers/api/README.md` says the service is not deployed. It has been live since November 9, 2026.

**Recommendation.**

- **A small build.** `GT_SMALL=1` builds the whole site with a sample of the data: a dozen books, a hundred encyclopedia articles, one letter of the dictionary, every word list. Aim for under one minute and under 300 MB. Every page template is still built, so most gates still mean something. The sample lives in the repository (a few megabytes), so the small build needs no network. This also answers the data question: after the move to the bucket, the repository keeps the sample, and `npm run data` fetches the full set for the few who need it. (Not chosen: the data stays in the repository; see the decision below.)
- **`GT_DATA_ORIGIN`** names where the built site reads its data, with the owner's bucket as the default for the owner's build only (angle 7).
- **`npm run serve`**, a twenty-line Node server for `_site`, so the same command works on every system. **`npm test`** runs the node-only gates a first change most often needs: `public-clean`, `voice`, `changelog`, `anchors`, and the new `check-licenses`.
- **An `engines` field and an `.nvmrc`** for Node 22.
- **One page, `docs/start.md`**, with the loop below, and a line on running the Pages functions locally.

**The first change, as it should be after this work.**

1. Fork, clone, `npm ci`.
2. `GT_SMALL=1 npm run dev`, and open the address it prints.
3. Change the file. The page reloads.
4. `npm test`.
5. If a visitor would notice, write one line for What's new in the pull request form.
6. Open the pull request. The checks run by themselves.

**Who.** Releases (OS4 for the small build and scripts, OS5 for the data, which rides with the bucket release).

**Decided December 21, 2026: the data stays in the repository.** Release 585 serves the reading data from the data host, but the host holds only the built files, and Cloudflare's build reads the source files from its clone of the repository. So the books, the encyclopedia and the dictionary stay in the repository, and the live build never depends on a download. `GT_DATA_ORIGIN` names the host; the live site's build sets it, and a copy's build reads no one else's host. A contributor who does not want 2 GB uses the small build with a partial clone and sparse checkout (`docs/start.md`, "A lighter clone"). The history rewrite then cleans the names and messages, and a full clone stays about 2 GB.

*A later option, not chosen:* move the source files to the bucket too, under a prefix of their own, and have the build download them (about 1.2 GB) on every build, with `npm run data` doing the same on a contributor's machine; the repository would keep only the small build's sample. Clones would shrink to a few hundred megabytes. The cost: every live build would depend on the bucket, and a failed download would have to stop the build.

## 4. Quality gates for outside changes

### Checks on a pull request

**Today.** None. There is no workflow. `npm run release-check -- --changed` exists and does the right thing on a laptop: both builds, the gates for the changed files, and a core set.

**Missing.** Everything that makes a stranger's pull request safe to read: the checks run on the maintainer's word alone.

**Recommendation.** Three workflows. GitHub's standard runners are free for a public repository, each job may run for hours, and a repository may keep some gigabytes of cache; these limits were so in late 2026 and should be read again when the workflows are written.

| Workflow | When | What | Time aimed for |
|---|---|---|---|
| Quick | Every pull request, every push | `npm ci`; `npm test` (the node-only gates); the account service's type check and tests when `workers/api/` changed | 5 minutes |
| Changed | Every pull request, after Quick passes | `npm run release-check -- --changed`, both builds, with the page cache, the card cache and the browser kept between runs | 25 minutes; stop at 45 |
| Nightly | Once a night, on main, and by hand | The whole release run and the package audit, leaving out `upgrade` (the live site) and `look` (the real fonts), as `release-check` does when a host cannot be reached; it can only read, so a failed night is a failed run, not an issue (decided December 21, 2026) | Under the free runners' six hours |

Rules for the workflows themselves:

- A pull request from a fork gets no secret and a token that can only read. The gates need no secret, so nothing is lost. Never use the kind of workflow that runs a stranger's code with the repository's own rights.
- A first-time contributor's workflow waits for the maintainer to press a button. Keep that setting.
- Pin every outside action to a commit, not a tag. Give each workflow the least rights it needs.
- The Changed workflow needs the small build's opposite: the real data. Until the data leaves the repository it is in the checkout. After, the workflow fetches it once and keeps it in the cache.
- Mark as "may fail" the gates known to be unsteady under load, and fix each one rather than leave it so. A gate that cries wolf teaches people to ignore gates.

**Who.** A release (OS7), after OS4 so that Quick is quick.

### Protecting main

**Today.** Main is the live site. Whether main is protected could not be read with this session's access. The owner's coordinating sessions push to main many times a day.

**Missing.** A rule that lets the owner and the sessions keep working as they do, and lets no one else push.

**Recommendation.** One ruleset on main, in the repository's settings: no force push, no deletion, and changes only by pull request with the Quick and Changed checks passing. Give the owner's account, and the app the coordinating sessions push through, leave to bypass. On a repository owned by one person, only that person can push anyway; the ruleset matters on the day a second maintainer is added, and it is easier to set now than to remember then. Add a `CODEOWNERS` file that names the maintainer for the paths where a merge reaches people's data or every visitor at once:

- `workers/api/` (above all `migrations/` and `wrangler.jsonc`)
- `functions/`
- `src/_headers`, `src/_redirects`, the service worker
- the analytics partial, `src/_data/site.js`
- `package.json`, both lockfiles, `src/assets/vendor/`
- `.github/`, `scripts/release-check.mjs`, `scripts/lib/public-clean-terms.json`, `scripts/lib/calm/ceilings/`
- `LICENSE`, `CLAUDE.md`

`CONTRIBUTING.md` should say what the list means: a change there is welcome, is read more slowly, and is best discussed in an issue first.

**Who.** The owner sets the ruleset by hand. `CODEOWNERS` waits for the project's organization (question 4): the coordinating session decided on December 21, 2026 that the repository names no person's account, so the file comes with a team of the organization, not a personal handle. Until then `CONTRIBUTING.md` lists the same paths.

### From pull request to release

**Today.** `CONTRIBUTING.md`, "What's new": a contributor adds `src/changelog/release-<number>.md` with the next free number, a date, an `order`, a title, labels and lines. "The maintainer renumbers at merge if two pull requests meet." `CHANGELOG.md` is not mentioned to contributors.

**Missing.** A way that does not ask the contributor to guess a number that will be wrong by evening.

**Recommendation.** The contributor never picks a number. The pull request form gets one more field, "What's new line", holding one or two lines that start `New:`, `Better:` or `Fixed:`, or the words "no visitor would notice". At merge, the maintainer (in practice a coordinating session) writes the entry file with the next number and order, adds the `CHANGELOG.md` entry, and squashes the pull request into one commit whose message says why and names the pull request. The contributor stays the commit's author, so the history credits them. `npm run changelog` is unchanged. Change `CONTRIBUTING.md` and the form to say this.

**Who.** A release (OS1).

### Keeping the sessions and contributors out of each other's way

**Today.** The coordinating session reads `notes/working-method.md` and the newest handoff, and works on `task/` branches. Nothing tells it that outside work exists.

**Missing.** A shared place where work is claimed.

**Recommendation.**

- **The issue is the claim.** A person who means to build something says so on the issue, and the maintainer assigns it. An issue assigned for two weeks with no pull request is freed again, with a kind word.
- **Sessions read the issues.** Add to `notes/working-method.md`, "Start of a session": list the open pull requests and the assigned issues, and do not change the files of an open pull request without saying so on it.
- **Small pull requests are merged quickly.** Main moves several releases a day; a pull request left a week no longer applies. The response times in angle 6 are set with this in mind.
- **Large areas in flight are named.** One pinned issue, "Being rebuilt now", lists the pages and folders a session is in the middle of, so a contributor does not start on a page that is about to be replaced. The session updates it when it updates the handoff.
- **Branches.** Sessions delete a `task/` branch when it merges. The 577 should not grow back.

**Who.** A release edits the working method (OS1). The owner pins the issue.

## 5. The project's own rules

**Today.** The rules are in CLAUDE.md, "Rules that never bend" and "How the site is written". `CONTRIBUTING.md` carries nine of them in short form, and points to `plans/copy.md` for the voice. Gates hold many of them:

| Rule | Where a person learns it | What holds it |
|---|---|---|
| Plain voice, no dashes, one word for one thing | `plans/copy.md`, CONTRIBUTING | `npm run voice` |
| Names no person and no business, no talk of money, no allusion to other typing products | CONTRIBUTING, in one line | `npm run public-clean`, with its terms file |
| Calm pages | `plans/quiet.md` | `npm run calm`, with a ceiling for each page |
| Text is never cut off | CONTRIBUTING | `npm run no-cut` |
| Every sentence true in both builds | CONTRIBUTING, README | The gates run in both builds; no one gate reads for it |
| Lucide only, no emoji | CONTRIBUTING | No gate by that name was found; to confirm |
| The word filter and where it stops | CONTRIBUTING | `npm run word-filter` |
| Ids on Settings and in the guide are kept | CLAUDE.md only | `npm run anchors` |
| Every release has its entry | CONTRIBUTING | `npm run changelog` |
| Giving buys nothing | CLAUDE.md, `plans/support.md` | `npm run support` |
| A used browser keeps working | README | `npm run upgrade` |

**Missing.**

- **The reasons.** CLAUDE.md is written for the owner's coding sessions. It is dense, it is dated by decision, and it assumes the reader has the plans in mind. A person reading it cold learns what the rules are and not why. People keep rules they understand.
- **Which rules are closed.** A contributor cannot tell a rule that is open to argument (how a gate measures calm) from one that is the owner's alone (free, private, no names).
- **What CLAUDE.md is.** A visitor to the repository will wonder at a file by that name at the root. Nothing says it is the standing brief for the maintainer's coding sessions.
- **The hard rule to meet from outside.** "Speak only to what GuerillaType does" forbids phrases a newcomer will write without thinking, and the gate's message is the first they hear of it. The same goes for a calm ceiling: a contributor who adds one helpful sentence to a page fails `calm` and does not know that ceilings only go down.

**Recommendation.**

- **One page for people, `docs/rules.md`.** Each rule in a sentence, the reason in a sentence, the gate that holds it, and one of two marks: "the owner's decision" or "open to a better idea". The owner's decisions are: free, with the one gift link; accounts optional and locking nothing; generated handles and no free text between people; everything starts on and can be turned off; no names of people or businesses and no talk of money; no allusion to other typing products; Lucide only; text never cut off; the public domain; the ways to reach the owner; the word filter's limits. These change only when the owner says so, and an issue that asks for a change is answered kindly and closed. Everything else (how a rule is measured, a ceiling's number, a word in the glossary) can be argued in an issue.
- **Keep CLAUDE.md as it is**, with two lines at its top saying what it is and pointing people to `docs/rules.md`. It is the file the sessions load, and splitting it risks a session missing a rule. When a rule changes, both files change in the same commit; add a small check that every rule heading in one is named in the other.
- **Kinder gate messages.** When `public-clean`, `voice`, `calm` or `no-cut` fails, the last line it prints should say where the rule is explained and what to do: for `calm`, "this page is at its ceiling; say in your pull request what you added and why, and the maintainer decides". A contributor never raises a ceiling.
- **Do not move the plans.** They are the project's memory, and their addresses are cited everywhere. Fix `plans/README.md` so it lists every plan with one line and marks each as done, in work, or waiting.

**Who.** A release (OS6 for the rules page and messages).

## 6. Governance

**Today.** One owner decides everything. `CODE_OF_CONDUCT.md` says the maintainer may edit, close and block. `CONTRIBUTING.md` says only the maintainer merges. The site itself has places for visitors' ideas and votes, and a public page of what is planned. `TODO.md` holds the decided work in order.

**Missing.**

- A short statement of who decides and how.
- Which place is for what: the site's own board for ideas, and GitHub's issues.
- Labels. The forms apply `bug` and `idea`; the labels do not exist until the owner makes them.
- Promised response times.
- What happens if the owner is away for a month, or for good.

**Recommendation.**

**Who decides.** Write `GOVERNANCE.md`, half a page. The owner is the maintainer and decides. Decisions are made in the open, on the issue, with a reason. A declined idea gets its reason and the label `declined`, and may be raised again only with something new. If the owner ever adds a second maintainer, the file says so. Nothing more elaborate is honest for a project of one.

**Two doors, one list.** The site's board is for people who use the site: ideas and votes, with no GitHub account. GitHub issues are for people who work on it: bugs with steps, and ideas someone is ready to build. When the owner accepts an idea from the board, a session opens an issue for it and labels it `help wanted`. The public plan on the site stays the one roadmap; the repository links to it and does not keep a second.

**Labels.** `bug`, `idea`, `text` (a wrong word in something to type), `accessibility`, `good first issue`, `help wanted`, `accounts`, `gate`, `docs`, `needs the owner`, `declined`, `duplicate`.

**Response times.** Promise only what will be kept through a busy month. Recommended: a first answer to an issue or pull request within seven days; a small fix merged or declined within fourteen; a security report acknowledged within three days. Put these in `CONTRIBUTING.md` and `SECURITY.md`. A coordinating session can read new issues at the start of each day and draft the answers for the owner, which is how these times stay true. The owner decides whether such an answer says it was drafted by a session (question 6).

**Security.** `SECURITY.md` is good. Add the response time, add that a fix is credited in the release notes if the reporter wishes and by a name they choose, and turn on the private reporting it promises.

**Moderation.** Keep Discussions off at first. One place to watch is enough for one person, and issues with forms are harder to fill with noise. Limit interaction to prior contributors for a day if a wave of spam comes; the setting is under the repository's moderation options.

**If the owner steps away.** CC0 means the work itself can never be lost: anyone may carry it on from a copy. What cannot pass by itself is the domain, the Cloudflare account, the GitHub repository, the sign-in providers, the mail service, the model key, and people's accounts. Four steps:

1. Move the repository to a GitHub organization named for the project. An organization can have a second owner; a personal repository cannot. It also takes the owner's own name out of the repository's address, which the rule on names now allows only as an exception. GitHub redirects the old address. Today, with no forks and no stars, the move costs least. It needs the Cloudflare builds linked again, by hand, and the address changed in `src/license.md`, the README and the terms file's `allowed` list.
2. Name one trusted person as a second owner of the organization, and keep, outside the repository, a sealed list of the accounts the site depends on and how to reach them.
3. Write `docs/runbook.md`: how the site deploys, what each service does, what to check when it breaks. It names no secret.
4. Say on the privacy page what a person can count on if the site ever closes: a notice on the site at least thirty days before, and the export of their data working until the end.

**A dozen first issues.** Each is real, small enough for a first pull request, and named in the repository today.

1. Mend one held-back book. `TODO.md`, section 1b, lists what each of 198 draft books needs, one line each: "Adventures of Huckleberry Finn (`huckleberry-finn`): Re-split at the real chapter heads." One book is one issue, and there are many.
2. `scripts/ingest-books.mjs` takes the line after "CHAPTER I." as the chapter's title even when it is the first line of the story (38 books; TODO.md, section 1b, item 1).
3. The same script drops entries titled Preface, Prolog or Introduction even when they are part of the story.
4. Verse is joined into prose on ingest (the Aeneid and Beowulf lines in section 1b).
5. `check-suggest-handicap` reads an inbox the moment after a send, and fails now and then (TODO.md, section 7). Make it wait for the rows.
6. The Sprint clock test in `workers/api/test/game-boards.test.ts` fails on a busy machine. Make it steady.
7. `workers/api/README.md` says the service is not deployed, and its table of routes stops at friends and blocks. Bring both up to date from `workers/api/src/index.ts`.
8. `plans/README.md` says "six plans" and lists about a third of them. List them all, one line each.
9. Pages with a line under the title and no information button: contact, The Wire, the Battle Plans, reviews, the thanks wall, the site map (TODO.md, "the Assembly's line"). One page is one issue. The Assembly's own line waits on the owner.
10. Twinkling stars on the new isometric outsides (TODO.md, "Later: stars that twinkle").
11. One screen reader hand test from `notes/screen-reader-hand-tests.md`, done with a real screen reader and written up word for word. No code; a person with the right tool can do what no gate can.
12. `npm run serve`, so the README need not ask Windows users for another language's server (angle 3).
13. Record the source of the `en-advanced` list, or of the Scrabble list, in `THIRD-PARTY-NOTICES.md` (angle 1).
14. A wrong word, a missing line or a broken accent in any text: the standing invitation in `CONTRIBUTING.md`, "Check a text". Give it the `text` label and a form of its own.

**Who.** The owner makes the labels, opens the first issues (a session can draft them), and decides on the organization (question 4) and the times (question 5). A release writes `GOVERNANCE.md`, the runbook and the text form (OS1, OS8).

## 7. Copies of the site, and reuse

**Today.** Anyone may take everything and run it under any name. In practice a copy inherits the owner's identity in many places:

- `src/_data/site.js`: the site's address (which `SITE_URL` can change), the analytics switched on with the owner's id, the owner's handle, and the account service's address.
- The site's address written out in 18 files under `src/`, 34 under `workers/`, 10 under `lib/` and 48 under `scripts/`.
- `workers/api/wrangler.jsonc`: the route at the owner's domain, the owner's database id, the sender of mail.
- `src/privacy.md`, `src/terms.md`, the contact page and About: written as the owner, about the owner's services. Published by anyone else, they are false.
- The comparison pages: statements about named sites on a day the owner checked. A copy that republishes them a year later states things no one has checked.
- The gift link: the address comes from the build (`GT_SUPPORT_ADDRESS`), so a copy does not point at the owner's by accident. Good.
- The link preview cards, the mascot and the name: all free to use, by the dedication.

The account service answers only the site's own address for signed-in requests, so a copy cannot use the owner's accounts. Whether its public reads (boards and public pages) answer other addresses was not checked.

**Missing.** A decision on how easy to make it, and a guide.

**Recommendation.** Make an honest copy easy, and an accidental impersonation hard. That serves the owner's wish (everything free) and the visitors (no one signs in to the wrong place, and no one's visits are counted by a stranger).

- **Identity in one place.** Every address, id and handle is read from `src/_data/site.js`, and that file reads them from the build's settings. The analytics are off unless the build names an id. The owner's handle is empty unless the build names one. The live site's values move into the Pages build settings. A plain build then makes a site that reports to no one and claims to be no one.
- **A gate** that fails if the site's address appears in `src/` outside that file and the pages that are about the site itself.
- **`docs/your-own-copy.md`.** What to change (name, address, colors if wished), what to write yourself (privacy, terms, contact, About), what to remove or check again (the comparison pages, the gift link), what to set up for accounts (a Cloudflare account, a database, a bucket, the secrets by name), where the data comes from (`GT_DATA_ORIGIN`, and how to fill a bucket of one's own), that the public domain of the texts is the United States', and the one request about the name.
- **How the project's identity stays clear.** By what cannot be copied: the domain; the link to the site on the repository's front page; and a line in the site's footer and About that the site at guerillatype.com is the one its maker runs. Not by a license term, since there is none.

**Who.** A release (OS6). The owner moves the live values into the Pages settings by hand first, or the live site loses its analytics on the day the release ships.

## 8. Documentation

**Today.** The README gives one paragraph on how the site is built and a short map of folders. `workers/api/README.md` has good design notes and a table of routes that covers sign-in, sync, public pages, boards, friends and blocks; the service has since grown a board of ideas, chat, duels, live races, teams and more (`workers/api/test/` has a test file for each). The gates explain themselves at the top of each file. `plans/copy.md` and `art/STANDARD.md` are good guides. There is no `docs/` folder.

**Missing.** An overview a person can read in ten minutes, and a guide to the parts a contributor most often touches.

**Recommendation.** A `docs/` folder with eight short pages. Short matters more than complete: each page under two screens, each pointing into the code for detail.

| Page | What it answers |
|---|---|
| `start.md` | The first change, start to finish (angle 3) |
| `architecture.md` | One drawing and a page: the static site, the browser's storage, the service worker, the Pages functions, the account service, the data bucket, and what talks to what |
| `source-map.md` | Every top folder and the important ones under `src/`, a line each |
| `engine.md` | How a keystroke becomes a result: `src/assets/js/engine/`, the verifier the account service shares, how a mode plugs in |
| `gates.md` | What a gate is, how to run one, how `release-check` chooses, how to write one, and what to do when one fails |
| `data.md` | Where each kind of text comes from and the script that brings it in: books, stories, the encyclopedia, the dictionary, word lists; and the rule for adding a text |
| `accounts-api.md` | Every route, made from the code so it cannot go stale, with a gate that fails when a route is missing from the page |
| `rules.md`, `your-own-copy.md`, `runbook.md` | From angles 5, 7 and 6 |

**Which existing files serve contributors.**

- **Useful as they are:** `plans/copy.md` (the voice), `art/STANDARD.md` (drawings), `plans/quiet.md` (the standard for a page), `plans/accessibility.md`, `plans/design-system.md`, `plans/icons.md`, `notes/screen-reader-hand-tests.md`, `notes/wordlist-sources.md`, `notes/standard-ebooks.md`, `notes/gate-timings.md`.
- **The project's working record, public but not written for newcomers:** `notes/handoff-*.md`, `notes/decisions-*.md`, `notes/working-method.md`, the design boards and screenshots under `notes/` (64 MB), `TODO.md`, and most plans of features. Add a `notes/README.md` of five lines that says so, and that nothing there is a promise.
- **By the owner's rule, never public:** the owner's desk, internal figures and the owner's notes. These are not in the repository, and the rule should be said once in `docs/rules.md` so no contributor proposes to add them.

**Who.** Releases (OS8, which can be split by page; the pages are independent, and several are good first issues for a contributor who has just found their way around).

## 9. Community and growth

**Today.** No one outside knows the repository is open. The site's license page links to it.

**Recommendation.**

**Do not announce until the house is in order.** The order of work at the end puts the announcement after the settings, the history, the checks and the fast first loop. A newcomer's first hour decides whether they come back, and today that hour holds a 2 GB clone, a 7 minute build, issues that are switched off, and no checks.

**Where to say it, when ready.** First on the site itself, where the people who care already are: a What's new entry, a line on About, and a post on the site's own board. Then the places where people who build things for the web and people who care about the public domain read. One honest post each, written in the site's voice, by the owner, saying what the site is, that all of it is free to take, and what help is wanted. No campaign.

**What makes a first contribution succeed.**

- A list of first issues that are truly small, each with the file to open and the gate to run (angle 6).
- A first loop of minutes (angle 3).
- An answer within the promised days, and a merge within the promised days.
- A decline that gives its reason and thanks the person.
- Content as a way in. Fixing a book or checking a text needs no knowledge of the code and matters to every visitor. The project has hundreds of these and should lead with them.

**Recognition.** The site names no person, and the repository's files name none. Git itself records each contributor's chosen name on their commits, as it does everywhere; that is theirs and is not the site speaking. Beyond that, recommend recognition in the site's own terms and not by name: a badge on the contributor's account, with its generated handle, given by the owner from the desk as the Early adopter badge is. It marks help with building the site, never a gift of money, so it stays inside the giving rule. A contributor who has no account gets thanks on the pull request. The owner decides (question 7).

**The voice in issues.** The same as the site: plain, short, kind, active. Thank first. Say what will happen and when. No stock replies that read like a machine wrote them, even when a session drafted them. Never argue about a rule that is the owner's decision; say that it is one, and link `docs/rules.md`.

**Who.** The owner speaks for the project. Sessions draft.

## 10. Risks

| Risk | Today | Recommendation | Who |
|---|---|---|---|
| Spam and low-effort pull requests | No guard | Forms only (blank issues are already off); first-time workflows wait for approval; close with one kind line and no debate; a rule in CONTRIBUTING that a pull request of whitespace or reworded comments is declined | Owner sets; OS1 writes |
| A harmful change slips through review | A merge is live in minutes, database included | `CODEOWNERS` for the paths in angle 4; never merge on green checks alone; a change to migrations ships only from the owner's sessions | OS7 |
| A poisoned dependency | Both lockfiles are committed and `npm ci` is used, which is right. Ranges use carets. No automatic updates, no audit on a schedule. Libraries sent to browsers are pinned copies in `src/assets/vendor/` | Turn on Dependabot for security fixes only, not for every new version, which would be a stream of pull requests each needing the gates. A weekly workflow runs the package manager's audit. A gate checks that every lockfile entry comes from the public registry. A pull request that changes a lockfile or `vendor/` is read line by line | Owner turns on; OS7 |
| A key is pushed by mistake | Nothing stops it | GitHub's secret scanning and push protection | Owner |
| The checks themselves are attacked | No workflows yet | The workflow rules in angle 4 | OS7 |
| Abuse of the account service by a changed client | The service trusts nothing from the browser: it replays every ranked run with its own verifier, limits each route, caps mail and model calls by the day, and challenges messages (`workers/api/wrangler.jsonc`, `workers/api/README.md`) | Opening the code shows a cheat how a run is judged. That was always discoverable by trying, and the replay is the real defense. Keep the judging logic public and move the few numbers that are thresholds for suspicion from code to the service's settings, so they can change without a release. Add a check that every new route has a limit | Owner decides (question 8); a release |
| The model key is drained | Daily caps for each person and in total; a switch | Enough. Keep the total cap low until the bill is known | None |
| Cost on the free plans | The Pages build count is a monthly allowance, and the project already pushes many times a day. Preview builds for branches would add to it | In the Pages project, build previews for no branch, or only for named ones. Fork pull requests should never build on the owner's account. Watch the dashboard's usage page for the first month | Owner |
| The data bucket is hammered | Not yet live | Serve it only through the domain with caching on; no listing; read only | The bucket's release |
| A report exposes a person | The bug form asks for steps and a browser | Add the warning about addresses and sign-in links (angle 1); the maintainer edits a report that holds one | OS1 |
| A copy poses as the site | Possible, and lawful as to copyright | Angle 7: identity in one place, analytics off by default, the request about the name | OS6 |
| A stranger's deployed copy points people at the owner's service | A copy built with accounts on asks the owner's service by default (`src/_data/site.js`, line 106) | Default to no account service unless the build names one | OS6 |
| The owner is the only one who can do anything | True | Angle 6, "If the owner steps away" | Owner |
| The rewrite of history goes wrong | Not started | Do it on a private copy first; keep the old history; prove the new tree is byte for byte the old tree before the push | Session prepares; owner pushes |

## The order of work

### The owner, by hand

Each step says where. Steps 1 to 6 can be done today and take about fifteen minutes together.

1. **Switch Issues on.** GitHub, the repository, Settings, General, Features: tick Issues. Untick Wikis. Leave Discussions and Projects off.
2. **Turn on private vulnerability reporting.** Settings, Advanced Security (named Code security on some accounts): Private vulnerability reporting, Enable.
3. **Turn on secret scanning and push protection.** The same page: Secret Protection, Enable; then Push protection, Enable.
4. **Turn on Dependabot for security fixes only.** The same page: Dependabot alerts, Enable; Dependabot security updates, Enable. Leave version updates off.
5. **Fix the front page.** The repository's main page, the gear beside About: a description in the site's voice ("A free, all-in-one typing site. Everything it made is in the public domain."), the website (https://guerillatype.com), and topics (typing, typing-practice, touch-typing, public-domain, cc0, eleventy, cloudflare-workers, accessibility).
6. **Make the labels.** Issues, Labels: the twelve in angle 6.
7. **Hold first-time workflows for approval.** Settings, Actions, General: "Require approval for first-time contributors", or the stricter choice for all outside contributors.
8. **Stop preview builds.** Cloudflare dashboard, Workers and Pages, the Pages project, Settings, Builds, Branch control: Preview branch, None. In the Worker's build settings, confirm that only main is built.
9. **Answer the questions below.**
10. **After the history decision:** the force push, the deletion of old branches (the repository's Branches page), and the request to GitHub's support to clear cached commits.
11. **After question 4:** create the organization (GitHub, your picture, Your organizations, New organization, the free plan), transfer the repository (Settings, General, Danger Zone, Transfer), then link the builds again (Cloudflare dashboard, the Pages project, Settings, Builds, Git repository; and the same for the Worker).
12. **Before OS6 ships:** put the analytics id, the owner's handle and the account service's address into the Pages build settings (the Pages project, Settings, Variables and Secrets).
13. **After OS7 ships:** the ruleset. Settings, Rules, Rulesets, New branch ruleset, target main: Restrict deletions, Block force pushes, Require a pull request before merging, Require status checks to pass (Quick and Changed). Bypass list: your own account, and the app your sessions push through.
14. **Open the first issues** from the drafts a session prepares, and pin "Being rebuilt now".
15. **Announce,** when steps 1 to 14 and releases OS1 to OS7 are done.

### The releases

Sizes: S is an hour or two of a session, M is half a day, L is a day or more. Numbers are given when each ships.

| | Release | Size | What ships | Needs first |
|---|---|---|---|---|
| OS1 | The words contributors read | S | CONTRIBUTING (the three sentences on contributions, the What's new line in place of a number, response times, the data rule, careful paths), the pull request form's new field, the warning in the bug form, a `text` issue form, `GOVERNANCE.md`, SECURITY's times, the working method's line on issues | Questions 5 and 6 |
| OS2 | The legal words | S | `LICENSES.md`, the name and patent statements, the terms page brought in line, the privacy page's sentences, `check-licenses` | Questions 1 and 2 |
| OS3 | Three records | S | The sources of `en-advanced` and the Scrabble list, and the one unlicensed package, recorded or replaced | None |
| OS4 | The fast first loop | M | `GT_SMALL=1` with its sample data, `npm run serve`, `npm test`, `engines` and `.nvmrc`, `docs/start.md`, the steady clock test | None |
| OS5 | Data for contributors | S | `GT_DATA_ORIGIN` names the data host, with no default on Cloudflare; the data stays in the repository (decided December 21, 2026, below); a lighter clone for contributors by partial clone and sparse checkout (`docs/start.md`) | The bucket's release |
| | The history rewrite | L | Not a release of the site. Decided December 21, 2026. Prepared by the coordinating session alone on a private copy, when no other session holds unmerged work; proved, then pushed by the owner. `public-clean` learns to read authors and messages | Question 3; OS5, so the data leaves the history in the same pass |
| OS6 | An honest copy | M | Identity in one file, analytics and the account service off unless named, the address gate, `docs/your-own-copy.md`, `docs/rules.md`, kinder gate messages, the two lines atop CLAUDE.md | The owner's step 12 |
| OS7 | Checks on pull requests | M | The three workflows, `CODEOWNERS`, the lockfile gate, the weekly audit | OS4 |
| OS8 | The documents | M, in parts | `docs/architecture.md`, `source-map.md`, `engine.md`, `gates.md`, `data.md`, `accounts-api.md` with its gate, `runbook.md`; `plans/README.md` and `workers/api/README.md` brought up to date; `notes/README.md` | None; parts can be first issues |
| OS9 | Saying so | S | The What's new entry, the line on About and in the footer, the post on the site's board | Everything above |

OS1, OS2, OS3 and OS4 touch different files and can be built side by side. The gates each needs: `public-clean` and `voice` for all of them; `changelog` for those a visitor would notice (OS2, OS6, OS9); `calm`, `no-cut` and `screen-reader` for any page whose words change (the license, terms, privacy and About pages), in both builds; `upgrade` for OS6, since it changes what every page loads.

### Questions for the owner

Answered on December 21, 2026, all as recommended. See "The owner's decisions of December 21, 2026" near the top.

Each has a recommendation and its reason.

1. **What do you mean by giving away the name?** Recommended: say in plain words that you claim no trademark and will never use trademark law against anyone who uses the name, with one request that a public copy say it is not the site at guerillatype.com. Reason: CC0 does not touch trademark, so without this sentence your stated wish is not yet true; the request protects visitors without taking anything back.
2. **Add a promise that you hold and will claim no patent?** Recommended: yes. Reason: CC0 gives no patent license, some people will not touch CC0 code for that reason, and the promise costs nothing.
3. **Rewrite the public history once, now?** Recommended: yes, right after the reading data moves to the bucket, with the old history kept in private. Reason: 341 commits name a business and nine messages break the rule the files keep; a rewrite also shrinks every future clone; and it is nearly free today, with no forks, and will never be this cheap again. If you would rather not, the second choice is to leave it and accept that the history is not held to the rule.
4. **Move the repository to an organization named for the project?** Recommended: yes, before the announcement. Reason: it allows a second owner if you are ever away, and takes a personal name out of the project's address. It costs one careful hour of linking the builds again.
5. **Which response times will you promise?** Recommended: seven days for a first answer, fourteen for a small fix, three for a security report. Reason: these can be kept in a busy month with a session drafting, and a kept modest promise is worth more than a broken fast one.
6. **Should an answer a session drafted say so?** Recommended: yes, one short line at its foot, and the README should say plainly that the site is built with AI coding sessions under your direction. Reason: the history already shows it, people trust what is said plainly, and it tells contributors they may use such tools too.
7. **Recognize contributors with a badge on their account?** Recommended: yes, given from the desk to a generated handle, marking help with building the site and never a gift. Reason: it thanks people in the site's own terms, names no one, and keeps the giving rule whole.
8. **Keep every part of the judging of ranked runs public?** Recommended: keep the logic public, and move only the numbers that set off suspicion into the service's settings. Reason: the server's replay is the real defense and loses nothing by being read; the numbers are the one thing a cheat gains from, and in settings they can change without a release.
9. **Turn Discussions on?** Recommended: not yet. Reason: one place to watch is enough for one maintainer; the site's own board already serves visitors.
10. **When to announce?** Recommended: only after the owner's steps and OS1 to OS7. Reason: a newcomer's first hour decides whether they return, and today that hour is slow and unanswered.
