# Social features without moderation, and where the mascot appears

Written 9 November 2026, at the owner's request. Nothing here is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time. The avatars, expressions and emoji it uses are prototyped in `design/brand/` and described in TODO.md (section 5a).

## The idea

Moderation is needed only when one person can put something of their own in front of another: words, pictures or names. GuerillaType already rules all three out. Handles are generated, nobody writes text that others read, and nobody uploads pictures. Every feature here keeps it that way: what a person sends or shows is chosen from a fixed set the site provides. So the site never has to judge what someone wrote.

## The rules this plan keeps

- Free, with every feature open to everyone. Nothing is sold and nothing is given by hand.
- Accounts are optional and lock nothing that exists today. The features between people need an account, because they need to know who your friends are.
- Every social feature starts on and turns off in one step (owner, 23 November 2026; it was "nothing is public by default").
- Generated handles only. No free text from one person reaches another unless the owner has read and published it (owner, 15 November 2026; the reviews page and the thanks wall already work this way). No uploads.
- Friends are mutual follows. Only mutual friends can reach each other. Strangers can never send anything to anyone, which matters for children who use the site.
- No direct messages, not even preset ones in a private thread, since a run of preset phrases could still be used to harass.

## 1. Where the mascot appears

**On a person's own screens** (no account needed):

- **Results card.** The gorilla reacts to the run: shocked at a personal best, determined on a ranked run, tired after a long one, proud when a goal is met. A setting, so the card can stay plain.
- **Profile picture.** The avatars in TODO.md: a cut, an expression, the theme's colors and a bandana color.
- **Achievements.** Each badge a face with its own bandana color.
- **Season tiers.** The bandana colors of [the leaderboards plan](leaderboards.md).
- **Empty and error pages.** A confused face on "page not found", a sleepy one offline, a calm one when there is nothing to show yet.
- **Daily goal and streak.** The face follows the day's progress, calm at the start and proud when the goal is met, never scolding.
- **Guide and first visit.** Small figures beside the steps.
- **Share cards.** The preview image of a shared run shows the matching expression.

**The color rule.** CLAUDE.md says "no color emoji anywhere". These are the site's own drawings, not the standard emoji that rule was aimed at. They are drawn in each theme's own two colors so they never clash with the page; the bandana adds one color for badges, tiers and reactions. The owner decides whether this is allowed, and CLAUDE.md is changed to say so before any of it is built (decision 1).

## 2. Social features

1. **Reactions.** A friend can react to your personal best, a finished book or a new achievement with one of the gorilla emoji. You see the faces and their counts. Nothing is typed.
2. **Preset phrases.** Short phrases written by the site, sent to a friend as a one-off note that shows once and is gone: see the list below.
3. **"Beat my run" links.** Send a friend a run; they race its replay on the same text. Works without live servers.
4. **Duels.** Two friends type the same text within 24 hours; the site shows who won and by how much. Both must accept.
5. **Typing a book together.** Friends choose a book and see each other's progress side by side, chapter by chapter.
6. **Study buddy.** Two friends pair their daily goals and can see whether the other has practiced today, with one nudge button that sends a preset reminder.
7. **Groups.** A club or class with a generated name, a join code, a shared weekly goal, a group leaderboard and a group streak. The maker can remove members and close the group. Boards are in the leaderboards plan.
8. **Friends feed.** Plain events: "Ada finished *Moby-Dick*", "Sam set a 92 wpm best". Each person chooses which kinds of event their friends see; none are shared until chosen.
9. **Profile showcase.** Chosen from site data only: pinned achievements, avatar and expression, a favorite book from the library, best runs.
10. **Community goals.** Shared totals with no names: "readers typed 40 books this week".
11. **Seasonal events.** A shared theme and a season's bandana color, earned by the same rule for everyone.

## 3. Preset phrases (for the owner to approve)

Every phrase is kind and none can be read as an insult in any order. The owner approves the list; nothing else can be sent.

- Nice run!
- New best? Well done.
- Rematch?
- Your turn.
- Good luck today.
- See you tomorrow.
- Keep going.
- That was close.
- Thanks!
- Same time tomorrow?
- I typed today. Did you?
- Finished the chapter.
- Want to type a book together?
- Good game.
- Welcome back.

## 4. Guardrails

- **Daily caps** on everything one person can send another: for example 10 reactions, 5 phrases and 3 nudges a day to each friend, and duels one at a time. Caps are kept on the server.
- **Mute** beside the existing Block: mute stops a friend's reactions, phrases and nudges without telling them. Block ends the friendship.
- **On by default, off in one step** (owner, 23 November 2026; it was off by default). Reactions, phrases, nudges, the feed and the showcase each have their own switch.
- **Nothing kept that need not be.** A phrase or nudge shows once and is deleted; reactions are counts; the feed keeps 30 days.
- **Deleting the account deletes all of it at once**, as today.
- **Children.** No feature lets a stranger reach a person. Groups are joined only by a code the maker shares.

## 5. Cost

Reactions, phrases, nudges, duels and the feed are small rows in the account service's database, written rarely. The free Cloudflare plan should carry them. Groups with shared boards may push toward Workers Paid ($5 a month) along with the leaderboards plan; measure first.

## Phases

1. Mascot on a person's own screens: avatars, achievement badges, empty and error pages, the results card reaction (section 1). No account needed.
2. Reactions, "beat my run" links and duels (section 2, items 1, 3 and 4).
3. Preset phrases, mute and daily caps; the friends feed and the profile showcase (items 2, 8 and 9).
4. Groups, study buddies and typing a book together (items 5, 6 and 7).
5. Seasonal events and community goals, with the leaderboards plan (items 10 and 11).

## Gates

- A new `check-social-safety`: no endpoint accepts free text or an upload from a person for another to see; every phrase sent is one of the approved list; only mutual friends can reach each other; the daily caps hold; mute hides everything from the muted friend without telling them.
- `check-social` and `check-public-profile` grow with each phase; `check-voice` covers every phrase and label; `check-screen-reader` covers reactions and the feed.
- The mascot on a person's screens respects reduced motion and the "plain results card" setting.

## Decisions open

1. Allow the mascot faces and bandana colors on the site, as an exception to "no color emoji anywhere", and change CLAUDE.md to match.
2. Approve the preset phrases, or edit the list.
3. The daily caps.
4. Whether the friends feed keeps 30 days or less.
5. Whether groups come before or after the school features in [the lessons plan](lessons.md).


## 6. More social features (15 November 2026)

The owner's release order of 15 November 2026 (TODO.md, section 00, tiers 8 to 11): releases 51 to 74. Releases 51 to 56 are built (16 November 2026; plans/boards.md, "Release 51", "Release 52", "Release 53", "Release 54", "Release 55, weekly leagues" and "Release 56"); nothing else here is built yet. The rules of plans/board.md, "Rules every release keeps", hold for every one of them, with this plan's rules above. Each release that adds a page, a sheet or a section starts with a design board for the owner; the open decisions below are asked there. Release 74 is not built until the owner decides on the change to the privacy promise.

### Tier 8: competing and comparing

#### 51. The typical typist (S)

**What it gives.** On any site text that enough people have typed, race a ghost that types at the middle speed of everyone who typed it.

**How it works.** The anonymous end-of-run record gains a speed band per text, for the site's own texts only. The Worker keeps the median speed per text. The race uses the pace cursor at that speed. No other person's keystrokes are used or kept.

**Needs.** Site totals (release 19), the pace cursor, and Typing Race's ghost display. No account.

**Rules.** No ghost for a text with fewer than 10 runs. Never for a person's own texts. Nothing is sent when "Count my visits" is off, or when Do Not Track or Global Privacy Control is on.

**Gate.** The ghost appears only past 10 runs, runs at the stored median, and never for a person's texts.

#### 52. You are not alone (S)

**What it gives.** After a personal best, the results card adds one line: "41 others set a personal best today."

**How it works.** The anonymous end-of-run record gains one flag: this run was a personal best. The Worker counts the flags per UTC day. The results card asks for today's count only after a personal best.

**Needs.** Site totals (release 19). No account.

**Rules.** No line under 10. The flag carries nothing else. Nothing is sent when "Count my visits" is off, or when Do Not Track or Global Privacy Control is on.

**Gate.** The line never shows under 10, never shows without a personal best, and the record carries only the flag.

**Open decision.** The exact wording.

#### 53. Words everyone misses (M)

**What it gives.** A drill made of the words people mistype most, and a "hardest word of the day" on the Today line.

**How it works.** The end-of-run record already reports a run's most-missed word for public texts. Count them in the Worker, for the site's own word lists only, per language. Build a weekly drill from the top words, run through the word filter.

**Needs.** Site totals (release 19). No account.

**Rules.** Only words from the site's own word lists. Never from books, quotes, Wikipedia or a person's texts. A word counts only once it has been missed in 10 or more runs.

**Gate.** No word outside the site's lists enters the counts; the word filter applies; nothing under 10 is shown.

#### 54. Most improved (M)

**What it gives.** A weekly board that ranks gains over your own past speed, not top speed. A beginner can win it.

**How it works.** Each ranked player's gain is their best replayed speed this week against their average from the four weeks before. Players need a set number of ranked runs in both periods to appear.

**Needs.** Ranked boards and their windows (release 31). Account.

**Rules.** Replayed runs only. The guide says how the gain is measured.

**Gate.** The gain is computed from replayed runs only, and players without enough runs are left off.

**Decided** (the tier 8 board, 15 November 2026): 5 runs in each period. Built 16 November 2026 (plans/boards.md, "Release 54").

#### 55. Weekly leagues (L)

**What it gives.** Each week the site places you in a small board of about 30 typists near your speed. The top few move up a league and the bottom few move down.

**How it works.** The hourly cron builds the leagues each Monday from the last week's ranked players. Scores come from replayed ranked runs. Leagues carry the seasons' tiers as their levels.

**Needs.** Ranked boards (release 31), and seasons and tiers (the rest of release 37). Account.

**Rules.** Generated handles only. Off until a person joins. Strangers in a league can send nothing to one another.

**Gate.** Leagues are built and moved as described, from replayed runs, and nothing can be sent between strangers.

**Decided** (the tier 8 board, 15 November 2026): the top 5 move up and the bottom 5 down; three groups, Moves up, Stays and Moves down; one line on the page after a move; a week with no ranked run keeps your league; a group under 10 joins the nearest by speed. Built 16 November 2026 (plans/boards.md, "Release 55, weekly leagues").

#### 56. A daily result to share (M)

**What it gives.** A short daily test, the same for everyone, whose result is a small picture of the run that people can post wherever they like.

**How it works.** The daily text comes from the daily picks. The result picture shows the speed, the accuracy and a simple row of blocks for each word, clean or missed, without the words themselves. It uses the existing share image code. Share copies the picture and a link to today's test.

**Needs.** Daily picks (release 27) and sharing. No account.

**Rules.** The picture carries no handle and no text from the run. No color emoji: the blocks are drawn, not typed.

**Gate.** One text per day for everyone, and the picture holds only the allowed parts.

**Open decision.** Whether this is the existing daily ranked run with a new picture, or a separate daily test. Recommended: the existing daily run, so there is one daily thing.

### Tier 9: friends and rivals

#### 57. Suggest to a friend (S)

**What it gives.** Send a friend a book, quote, poem, collection, theme or test from the site with one tap. They see "Sam suggests *Walden*" in their inbox, with Open and Dismiss.

**How it works.** A new kind of inbox notice that holds only an item number, a theme number or a shared test link. It sits under the friend's sheet and the item's own page, in one place each.

**Needs.** The inbox (release 35). Friends only. Account.

**Rules.** Mutual friends only. A daily cap, kept on the server. Its own switch on the Inbox page, off by default. Mute and Block apply.

**Gate.** Only site items can be sent, only to mutual friends, within the cap, and only when the friend's switch is on.

#### 58. Handicap duels (S)

**What it gives.** A duel option where each friend is scored against their own recent average rather than raw speed, so a beginner and an expert can duel fairly.

**How it works.** When the duel is made, the server records each player's average from their last 30 ranked or counted runs. The winner is the one who beats their own average by the larger share. The result says so plainly: "Ada beat her average by 12%, Sam by 7%."

**Needs.** Duels (release 35). Account.

**Rules.** Both players must accept the handicap. The averages come from the server's replayed runs where it has them, and the result says which.

**Gate.** The score is computed as described, both must accept, and a plain duel is unchanged.

#### 59. A crowd of ghosts (M)

**What it gives.** On the daily ranked text, faint cursors show earlier runs from that day, with no names.

**How it works.** Use the replays already on the daily board. Pick a handful near the typist's own speed and play them as faint ghosts, without handles.

**Needs.** The daily board and its replays. No account to watch; the runs come from players who submitted them.

**Rules.** Only runs already submitted to a board, whose replays are public. No handle shown. A Settings switch to hide ghosts.

**Gate.** Ghosts come only from submitted board runs and never show a handle.

**Built** 16 November 2026, not yet live (plans/boards.md, "Release 59"): the board's answers, with ghosts only from today's daily board, and, since racing them needs no account, the daily text typed as an ordinary run from the Today page as well as the ranked Daily. Gate: `ghost-crowd`.

#### 60. A rival (M)

**What it gives.** The site pairs you with an anonymous typist near your speed. You see when your rival practiced and how their speed is changing. Neither of you can contact the other.

**How it works.** Both players turn the feature on. The Worker pairs people in the same speed band once a week. Each sees the other's generated handle, a weekly speed and whether they practiced today.

**Needs.** Account, and ranked runs for speed.

**Rules.** Both must opt in. No messages, reactions or duels between rivals unless they become friends by the usual mutual follow. Either can end the pairing at once.

**Gate.** Only opted-in players are paired, and nothing can be sent between rivals.

#### 61. People like you (M)

First step: finish release 19's totals worked out from synced profiles, which this release needs.

**What it gives.** A chart that shows how typists who started at your speed improved over their first month, from anonymous totals. It gives a new typist an honest goal.

**How it works.** The Worker groups account holders by their speed in their first week and keeps the middle speed of each group at each later week. The chart sits in Stats.

**Needs.** Totals worked out from synced profiles (the unfinished part of release 19). Account for the data; the chart can be shown to everyone.

**Rules.** A group under 10 people is left out. No person's own line is shown to anyone else.

**Gate.** No group under 10, and nothing in the chart points to a person.

#### 62. Shared achievements (M)

**What it gives.** Achievements that two friends earn together, such as ten duels finished or a book typed side by side.

**How it works.** New achievements in the catalog, earned from duels and from typing a book together. Both friends earn them at the same moment.

**Needs.** Duels (release 35) and typing a book together (release 39). Account.

**Rules.** The achievements plan's rules: an honest catalog, nothing taken away once earned.

**Gate.** Both friends earn the achievement once, from real events only.

### Tier 10: events, teams and groups

#### 63. A weekly typing hour (L)

**What it gives.** At a fixed time each week, everyone types the same text within one hour. The results appear when the hour closes.

**How it works.** A board with a one-hour window, its text fixed by the server, and a countdown on Compete before it opens.

**Needs.** Ranked boards. Account to rank; anyone can type it unranked.

**Rules.** The hour suits several time zones over a season, or rotates.

**Gate.** Runs count only inside the hour, and the board publishes only after it closes.

**Decided** (the tier 10 board, 15 November 2026): every Sunday from 16:00 to 17:00 UTC, shown in each person's own time; one counted run; a timed 60 seconds; the top ten and your own place, with the count only at 10 or more. Built 16 November 2026 (plans/boards.md, "Release 63").

#### 64. A site-wide book (L)

**What it gives.** Everyone types toward one book together, a chapter at a time, with a progress bar for the whole site.

**How it works.** The owner picks a book each season. Every run on that book adds its characters to a shared total, through the anonymous end-of-run record. The page shows the progress and the chapter now open.

**Needs.** Site totals (release 19). No account.

**Rules.** Totals only, no names.

**Gate.** Only runs of that book count, and the total is computed from the records.

#### 65. Teams by bandana color (L)

**What it gives.** Each person joins one of a few colored teams, and the teams compete on weekly totals.

**How it works.** A handful of teams, each a bandana color from release 38. A person picks one, or the site assigns one at random. The weekly totals come from replayed ranked runs and counted runs.

**Needs.** Avatars and bandana colors (release 38). Account.

**Rules.** Totals only; no member list. A person can change team once a season.

**Gate.** Totals are computed from the allowed runs, and no member list is shown.

**Built** 16 November 2026, not yet live (plans/boards.md, "Release 65"): the board's answers, every recommendation: four teams, a color picked or Choose for me, a week's score divided by the members who typed, from the runs the server replayed (ranked runs, duels and group races). The page is /teams/, reached from a row on Compete's page signed in, since Compete's panel is full. Gate: `teams`.

#### 66. Group reading schedules (M)

**What it gives.** A group picks a book and the site sets one chapter a week. Each member's progress shows beside the others', and the group earns a mark when everyone finishes.

**How it works.** An option on typing a book together (release 39), with a weekly chapter.

**Needs.** Groups and typing a book together (release 39). Account.

**Rules.** Members only see one another's progress. No messages.

**Gate.** The schedule moves weekly, and progress shows only to members.

**Built** 16 November 2026, not yet live (plans/boards.md, "Release 66"): the board's answers, on a Reading together page reached from each group on Groups, with the maker's sheet as drawn. Gate: `reading-schedules`.

#### 67. Group against group (M)

**What it gives.** Groups compete on weekly totals in their own league.

**How it works.** The league engine of release 55, with groups in place of people. A group's score is its members' combined replayed runs, divided by its size.

**Needs.** Groups (release 39) and weekly leagues (release 55). Account.

**Rules.** The group's maker turns it on. Group names are generated.

**Gate.** Only groups that opted in are placed, and scores are fair to group size.

**Built** 16 November 2026, not yet live (plans/boards.md, "Release 67"): the board's answers, every recommendation: 5 members to enter, every member the divisor, one league, a new generated name until the group first enters. A score is the characters typed correctly in ranked runs the server replayed. The page is /group-league/, reached from a row in each group on Groups, since Compete's panel is full. Gate: `group-vs-group`.

#### 68. Brackets and relays (L)

**What it gives.** Inside a group, friends play an elimination bracket of duels. In a relay, each member types one part of a text and the times add up.

**How it works.** A bracket is a set of duels made by the group's maker. A relay splits a server-picked text into parts, one per member.

**Needs.** Groups (release 39) and duels (release 35). Account.

**Rules.** Members only. Each person can leave a bracket at any time.

**Gate.** The bracket advances only on finished duels, and relay times are the sum of replayed parts.

**Built** 16 November 2026, not yet live (plans/boards.md, "Release 68"): the board's answers, every recommendation: random seeding, three days a round, a random relay order, the handicap off unless the maker turns it on, the next member taking the part of one who leaves. The pages are /bracket/ and /relay/, reached from each group's rows on Groups, since Compete's panel is full. Gate: `brackets`.

#### 69. A shared boss (L)

**What it gives.** Boss Battle played by a whole group across a week. Every run a member types does damage to one shared boss, and the group wins if it falls by Sunday.

**How it works.** The group's maker starts a boss. Each member's counted runs that week add damage. The game shows the boss and the group's total.

**Needs.** Groups (release 39) and Boss Battle. Account.

**Rules.** Members see the group's total, not a ranking of members.

**Gate.** Damage is computed from counted runs only, and the boss resets weekly.

**Built** 16 November 2026, not yet live (plans/boards.md, "Release 69"): the board's answers, every recommendation: 2,000 health per member, one point a correct character up to 500 a run, each member sees only their own part and the group's total, the maker picks one of Boss Battle's five, and a win leaves a mark while a loss costs nothing. Counted runs are the runs the server replayed: ranked runs with a ticket, duels and group races. The page is /group-boss/, reached from a Boss row in each group on Groups, since Compete's panel is full. Gate: `shared-boss`.

#### 70. Family groups (L)

**What it gives.** A household joins by code. Parents see their children's progress and set a shared weekly goal.

**How it works.** A kind of group in which the maker can see each member's stats summary.

**Needs.** Groups (release 39) and the school features board, since both handle children.

**Rules.** No stranger can join; the code is shared by the maker only. Members are told plainly that the maker sees their stats. A member can leave at any time.

**Gate.** Only the maker sees summaries, and every member is told so.

**Open decision.** Whether this waits for the school features or comes before them.

**Decided and built.** After the school features, on a class's rules (70.6 A and 70.7 A, 16 November 2026), on `task/70-family-groups` (plans/boards.md, "Release 70, as built").

### Tier 11: last, or after a decision

#### 71. Votes with fixed answers (M)

**What it gives.** Small votes such as "Choose next week's text from these three" or "Which layout do you use?" The results show as percentages.

**How it works.** The owner writes each question and its answers in a data file. One vote per account, counted in the Worker. Results show after you vote, or when the vote closes.

**Needs.** Account, at least a day old, as for ranked runs.

**Rules.** Fixed answers only. No result under 10 votes. No one's vote is shown to anyone.

**Gate.** One vote per account, fixed answers only, and nothing shown under 10.

**Open decision.** Where votes live. Recommended: beside the board (release 47), one at a time.

#### 72. A quiet ticker (M)

**What it gives.** One line that shows anonymous events as they happen: "Someone just finished *Moby-Dick*."

**How it works.** The Worker keeps the last few anonymous events of a few fixed kinds: a book finished, a personal best, a lesson stage passed. The line shows them, a few minutes late.

**Needs.** Site totals (release 19). No account.

**Rules.** No handle, no place, no time closer than a few minutes, and no event about a person's texts. Respects reduced motion: the line changes without moving.

**Gate.** Events carry nothing that points to a person; reduced motion is respected; the calm ceiling holds.

**Open decision.** Where it goes. Recommended: the site totals page, not the home page, which is the quietest page on the site.

#### 73. A private progress link (M)

**What it gives.** A read-only link to your stats that you give to a teacher, parent or friend. They see your weak keys and your progress. You can withdraw it at any time.

**How it works.** Pressing Make a link uploads a snapshot of your stats, without any text or keystrokes, under a random code. The link shows the snapshot. Withdraw deletes it at once. The snapshot can be refreshed by hand.

**Needs.** The short-link store or the account service.

**Rules.** Off until made. Expires after a set time. Holds no keystrokes, no typed text, and nothing from a person's own texts. Never listed or searchable.

**Gate.** The snapshot holds only the allowed parts, is deleted on Withdraw, and expires.

**Open decision.** How long a link lasts. Recommended: 30 days.

#### 74. Popular passages (L)

**What it gives.** A book's page shows the passages that most people have highlighted or typed, as counts only.

**How it works.** Highlights and typed passages now stay on the device or in a person's own account. This would send an anonymous count for a passage of a site book, and nothing else. The Worker keeps counts per passage.

**Needs.** A change to the privacy promise, which the owner must approve first. Do not build until he does.

**Rules.** Site books only. No passage under 10. Its own switch, and nothing sent when "Count my visits" is off.

**Gate.** Only site books are counted; nothing under 10 is shown; the switch stops the sending.

**Open decision.** Whether to make this change to the privacy promise at all.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Releases 35, 38 and 39 start with a design board for the owner. In particular: the inbox, the feed, groups and typing a book together live under You or Compete, never as a new bar tab; the new switches have one home, in Settings or on the You pages; no sheet opens another sheet (a duel from the share sheet, phrases from a friend's sheet); every picker target is 44 px.
