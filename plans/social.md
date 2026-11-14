# Social features without moderation, and where the mascot appears

Written 9 November 2026, at the owner's request. Nothing here is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time. The avatars, expressions and emoji it uses are prototyped in `design/brand/` and described in TODO.md (section 5a).

## The idea

Moderation is needed only when one person can put something of their own in front of another: words, pictures or names. GuerillaType already rules all three out. Handles are generated, nobody writes text that others read, and nobody uploads pictures. Every feature here keeps it that way: what a person sends or shows is chosen from a fixed set the site provides. So the site never has to judge what someone wrote.

## The rules this plan keeps

- Free, with every feature open to everyone. Nothing is sold and nothing is given by hand.
- Accounts are optional and lock nothing that exists today. The features between people need an account, because they need to know who your friends are.
- Nothing is public by default. Every social feature starts off and turns off again in one step.
- Generated handles only, and no free text from one person that another can see. No uploads.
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
- **Off by default, off in one step.** Reactions, phrases, nudges, the feed and the showcase each have their own switch.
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

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Releases 35, 38 and 39 start with a design board for the owner. In particular: the inbox, the feed, groups and typing a book together live under You or Compete, never as a new bar tab; the new switches have one home, in Settings or on the You pages; no sheet opens another sheet (a duel from the share sheet, phrases from a friend's sheet); every picker target is 44 px.
