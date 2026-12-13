# Launch plans

Six plans for making GuerillaType ready for launch, written on 15 October 2026 from a survey of the code on main and the `task/polish-and-plans` branch. Decided work belongs in [TODO.md](../TODO.md); these plans explain the larger efforts behind several of its items, and each one will feed TODO.md a section at a time as its phases are agreed.

| Plan | What it covers |
|---|---|
| [Accessibility](accessibility.md) | Keyboard, screen readers, low vision, motion, themes, games, and the tests that keep it all true. |
| [Achievements](achievements.md) | Finishing the inspection, fixing the defects, one honest catalog, a display worth looking at. |
| [Lessons](lessons.md) | A new course: cumulative, layout-aware, graded, adaptive, and never memorized. |
| [Design system and style guide](design-system.md) | Brand, tokens, components, layout, clean-up, and a living style guide. |
| [Icons](icons.md) | One icon set, one meaning per symbol, complete app icons. |
| [Copy](copy.md) | The voice, a glossary, and a revision of every word on the site. |
| [Minimal UI](minimal-ui.md) | Four sections, a home page that is the test, a mode bar, focus mode, and a flatter look; two clicks to anywhere. Decided 17 October 2026. |
| [Challenges and drills](challenges-drills.md) | What the 38 challenges and 72 drills do today, and a plan to grow them into large catalogs made from data: challenge ladders, daily and weekly challenges, drills that follow every layout, weak-key drills; monthly and yearly challenges and a text of the year (added 12 November). Written 8 November 2026; twelve decisions open. |
| [Leaderboards](leaderboards.md) | Growing the boards: time windows, languages, layouts, a board per quote, a rating of our own, racing the board's replays, percentiles without an account, seasons and tiers, private group boards, a reset countdown for each language's daily board, and a design for the boards that leads the field. Written 9 November 2026, extended 12 November; five decisions open. |
| [Modes and content](content-modes.md) | Growing what there is to type: plays, letters, founding documents, myths, recipes and science writing; numbers, code and technical text; dictation, typing along with recordings, from memory, proofreading, definitions, flashcards and translation pairs; courses, a children's path, reading programs, new games, daily picks and themed shelves. Written 9 November 2026; five decisions open. |
| [Social, without moderation](social.md) | Where the gorilla mascot appears (avatars, badges, tiers, empty pages, the results card), and social features built only from fixed choices: reactions, preset phrases, "beat my run" links, duels, typing a book together, study buddies, groups, a friends feed, a profile showcase, community goals and seasons, with caps, mute and mutual friends. Written 9 November 2026; five decisions open. |
| [Endurance mode](endurance.md) | Long runs from 5 minutes to 2 hours or a whole book: splits, fatigue, keys that tire first, a speed-duration curve of best sustained speeds, breaks and stretches, runs that survive a closed tab, stamina training, intervals and tempo runs, records and boards. Written 9 November 2026; four decisions open. |
| [Adaptive training](adaptive-training.md) | A course that builds itself, beside the scripted one: letters in a sensible order for each language and layout, confidence for every key, one letter unlocked at a time with the weakest in every word, made-up then real words, short lessons with a summary, then capitals, punctuation, numbers and symbols. Written 12 November 2026; four decisions open. |
| [Stats, profiles and site totals](stats-and-profiles.md) | Accuracy that means something (best accuracy removed), a Stats page that says what changed and what to work on, public profiles built only from the site's own data, and a page of totals for the whole site that never points to a person. Written 12 November 2026; four decisions open. |
| [The quiet redesign](quiet.md) | The whole interface made calm, by the owner's decisions of 13 November 2026 and the answers on four design boards: five bar tabs, each opening a section page, Settings in ten groups, a calmer test bar and results card, stats as today and trend, and centered profiles. Sets the standard for every page (44 px targets, 12 px text, two levels at most) and the calm gate that holds each phase to it. Phases 0 to 4 and 6 done and live on 14 November 2026; phase 7 built, its proof still to come. Phase 8, the sweep of every remaining page and mode, is next (section 7). |
| [Sharing, friends and duels](sharing-friends-duels.md) | The roadmap's five posts (time typed today, vote and follow counts, reset countdowns with seconds, starred boards, on this day), a share card drawn for every run with the handle and full stats in three sizes, invite links, QR codes and friend codes, and open duels anyone can take from a link. Releases 91 to 99. Written 21 November 2026; every question answered the same day. |
| [Languages](languages.md) | The site in other languages, and typing in them: what exists (44 typing languages, 70 layouts), what is English only, how the engine compares keystrokes in each script, sources for texts, extracting every string without moving an English page, translation that is never stale, the account service, the first languages (Spanish, Portuguese, French, German) and what each costs. Written December 11, 2026. Stage 1, the site made safe for a browser's own translator, shipped as release 417; everything else is held by the owner; fifteen decisions open. |
| [Your texts](your-texts.md) | Your own texts made the best place to type them: an audit of 34 findings, a page that opens on your texts, one place in each text, a page for each text with its stats, folders, search, edit, export, removal with a way back, sync of the whole text, and sending a text by link or file. Written December 12, 2026; fourteen releases, thirteen decisions open. |

## What "best in class" means here

It is not a slogan. Each plan names the standard it must meet, the sites it must beat, and the automated check (a gate, in this project's terms) that fails the build if the work slips back. Where a plan compares GuerillaType with another site from general knowledge rather than from a check made that day, it says so.

## The order across plans

The plans depend on one another, so the work should go in this order.

1. **Accessibility, phase 1.** The home page traps keyboard users, and closed menus, unlabelled switches and hidden file inputs shut people out today. These are failures of the most basic level of the accessibility standard, and they are live.
2. **Achievements, phase 1.** Earned achievements are taken away on later runs, and a run with no typing can unlock a dozen. This corrupts people's records every day it stays.
3. **Copy, phase 0.** The style sheet and glossary. Every later piece of writing, in every plan, is written against it, so it comes before any large rewrite.
4. **Design system, phases 1 and 2.** The brand decision and the tokens. Icons, components and the style guide all build on them.
5. **Icons.** One set, built on the design tokens.
6. **Lessons.** The largest piece of work. It needs the glossary, the components, and the accessible typing surface from accessibility phase 2.
7. **Everything else in parallel.** The later phases of achievements, copy, accessibility and design can run side by side once the foundations above are in.

## Rules every plan follows

These are your standing decisions, and nothing in any plan may break them.

- Free, with no payments of any kind. Every feature is there for everyone.
- Accounts are optional and lock nothing.
- Every feature and notification starts on, including what shows a person to others; each can be turned off, and the privacy page says how (owner, 23 November 2026).
- Generated handles only, and no free text from one person that another can see.
- Never copy from other typing sites or from any GPL or AGPL source. Their ideas may be learned from, but every line must be written fresh.
- Every sentence on the site must be true in both builds, with accounts switched on and without.
- A sentence that a gate pins is changed in the same commit as the gate.
- Behind-the-scenes pages stay off the public site.

## Decisions waiting on you

Each plan ends with the decisions only you can make, with a recommendation for each. Decided on 15 October: American spelling for all site copy; Lucide icons only, and no color emoji; a run counts only with at least 20 keystrokes and 5 seconds of typing. Decided on 16 October: the copy plan's glossary and rules as written (see [Copy](copy.md#decisions-for-you)); the analytics sentence; the word filter keeps mild everyday words (damn, hell, bloody, balls, screw, naked); and a screen reader reads each word during a test, with mistakes off unless the person turns them on. The ones still open that block the most work are these.

- **Brand:** which mark is the logo: the gorilla, the serif "G", or a new one. ([Design system](design-system.md#decisions-for-you))
- **Lessons:** how lessons are graded, and the speed and accuracy targets. ([Lessons](lessons.md#decisions-for-you))
- **Icons:** stroke width, share-sheet logos and arrows in links. (The set is decided: Lucide only, and no color emoji.) ([Icons](icons.md#decisions-for-you))
