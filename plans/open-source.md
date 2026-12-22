# Open to everyone: the public domain, and building in the open

The owner's words, December 20, 2026: "Everything free to the public domain. Including the name and what not." This plan says what that means, what was decided, and what ships in which release. Files across the repository cite it by angle, question and release.

Release 581 did the first part: the project's own work is dedicated to the public domain under CC0 (`LICENSE`, `src/license.md`, `THIRD-PARTY-NOTICES.md`), and the repository gained its first documents for contributors.

## The owner's decisions of December 21, 2026

1. **The name.** No trademark claim. A published copy is asked, not required, to say plainly that it is not the site at guerillatype.com.
2. **Patents.** The owner holds no patent on anything here and will claim none.
3. **The history.** It will be tidied once, before the announcement.
4. **The organization.** The repository moves to an organization named for the project.
5. **Response times.** Seven days for a first answer, fourteen for a small fix, three for a security report.
6. **Drafted answers.** An answer a session drafted says so.
7. **Recognition.** A badge on the contributor's account, with its generated handle. It marks help with building the site, never a gift.
8. **The judging.** The judging of ranked runs and game rounds stays public. The account service reads the numbers that set off suspicion from its own settings, with defaults in `workers/api/src/judge.ts`.
9. **Discussions.** Not yet.
10. **The announcement.** Only after the releases below.

## 1. Legal

**What CC0 covers.** The code, the site's own words, the name, the mascot and every picture drawn for the site. It covers copyright alone, so the license page and `LICENSES.md` say the rest in plain words: no trademark claim, and no patent.

**Third-party work: the audit.** Fonts, libraries, icons, sounds, pictures, word lists and texts from others keep their own licenses. `LICENSES.md` says which folder holds what, and `THIRD-PARTY-NOTICES.md` gives each source. `npm run licenses` holds the lockfiles, the vendored libraries, the ShareAlike word lists and the credits to that. The texts are in the public domain in the United States; a person who runs a copy elsewhere should check their own country's law.

**Contributions.** Opening a pull request dedicates the work under CC0; no sign-off line is asked for. A contributor whose employer has a claim gets leave first, names anything made by someone else with its source and license, and may use any tool, answering for every line.

**People's data.** It is never in the repository, and no one outside gets a copy of it, for any reason. A bug report never needs one.

## 2. Keys

No key belongs in the repository. `docs/your-own-copy.md` says what a copy needs and where a key goes. If one is ever pushed by mistake, make a new one at the service and remove the old one there first.

## 3. Running it as a contributor

**A small build.** `GT_SMALL=1` builds every kind of page from a sample of the reading data, in a minute or two. `npm test` runs the gates a first change most often needs, and `npm run serve` serves the build on every system. `docs/start.md` walks through a first change and gives a lighter clone.

**The reading data stays in the repository** (decided December 21, 2026), so no build depends on a download. `GT_DATA_ORIGIN` names a host that serves the built data; a build that names none serves it from its own site. *A later option, not chosen:* keep the source files on a host too and fetch them for each build. Clones would be much smaller, and every build would depend on that host.

## 4. Quality gates for outside changes

**Checks on a pull request.** Quick runs first: the small build, `npm test`, and the account service's type check and tests when it changed. Changed follows: both builds, and the gates for the files that changed. Nightly runs the release run on main. None of them holds a secret or deploys anything.

**Careful paths.** A merge that touches the account service, its migrations, the Pages functions, the lockfiles, the vendored libraries or the checks themselves reaches every visitor at once. `CONTRIBUTING.md` lists these paths: a change there is welcome, is read more slowly, and is best discussed in an issue first. A `CODEOWNERS` file waits for the organization (question 4).

**From pull request to release.** A contributor never picks a release number. The pull request form asks for the What's new line, and the maintainer writes the entry and numbers it at merge.

**Claiming work.** The issue is the claim. An issue assigned for two weeks with no pull request is freed again. A pinned issue names the areas being rebuilt.

## 5. The project's own rules

`docs/rules.md` gives each rule with its reason, the gate that holds it, and whether it is the owner's decision or open to a better idea. `CLAUDE.md` holds the same rules for the coding sessions, and `npm run rules` keeps the two lists the same. A gate that fails says where its rule is explained.

## 6. Governance

One maintainer decides, in the open, with a reason (`GOVERNANCE.md`). The site's own board is for people who use the site; GitHub's issues are for people who work on it. The site's roadmap is the one roadmap.

## 7. Copies of the site, and reuse

An honest copy should be easy, and a copy that passes for this site by accident should be hard. The site's identity comes from the build's settings, so a plain build reports to no one and claims to be no one. `docs/your-own-copy.md` says what to set, what to write yourself and what to check again. `npm run identity` holds it.

## 8. Documentation

`docs/` holds short pages, each pointing into the code: the first change, the architecture, a map of the source, the typing engine, the gates, the data, the account service's routes, the rules, running a copy, and the runbook. The routes' page is made from the code, and `npm run accounts-api` fails when a route is missing from it.

## 9. Community

Say it first on the site itself, then once each in places where people build things for the web or care about the public domain. No campaign. Lead with content as a way in: mending a book or checking a text needs no knowledge of the code and matters to every visitor. A decline gives its reason and thanks the person.

## 10. Risks

- **A poisoned dependency.** `npm ci` installs from the lockfiles. `npm run lockfile` holds every package to the public registry and its hash, the pull request checks audit the packages when a lockfile changes, and a change to a lockfile is read line by line.
- **Low-effort pull requests.** Issues use forms. A pull request that only changes whitespace or rewords comments is declined.
- **A copy that passes for this site.** See angle 7.
- **Cheating on the boards.** The account service trusts nothing from the browser: it replays every ranked run itself.

## The releases

| | Release | What ships | State |
|---|---|---|---|
| OS1 | The words contributors read | `CONTRIBUTING.md`, `GOVERNANCE.md`, `SECURITY.md`, the forms | Shipped |
| OS2 | The legal words | `LICENSES.md` and its gate; the license, terms and privacy pages | The files shipped; the pages are release 605 |
| OS3 | Three records | The sources of two word lists and one package; the Scrabble trainer rebuilt from public-domain lists | The records shipped; the list is release 606 |
| OS4 | The fast first loop | The small build, `npm test`, `npm run serve`, `docs/start.md` | Shipped |
| OS5 | Data for contributors | `GT_DATA_ORIGIN` as a setting, the lighter clone | Shipped |
| OS6 | An honest copy | Identity from the build's settings, `docs/your-own-copy.md`, `docs/rules.md` | Release 607 |
| OS7 | Checks on pull requests | Quick, Changed and Nightly; the lockfile gate | With releases 605 to 609 |
| OS8 | The documents | The rest of `docs/`, and the plans' and notes' own guides | With releases 605 to 609 |
| | The judging's settings | Question 8 | Release 608 |
| | The contributor's badge | Question 7 | Release 609 |
| OS9 | Saying so | The announcement, on the site first | Waits for everything above |
