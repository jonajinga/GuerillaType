# Menu review, November 22, 2026

The owner's request of November 22, 2026, looking at the Library panel:
"Poems and songs should include the Poetry link, Words and facts should
include Dictionary. Review the links in each submenu and make sure it is
sensical."

The menus are the ones built "the Apple way" (release 131): each section
leads with a few large places (`big` in `src/_data/navigation.js`) and
then its groups of small links. A large place is taken out of its group,
so the review reads each group as a visitor sees it, after its large
places have left, in both builds (accounts off, and on with
`GT_ACCOUNTS=1`). "(acc)" marks a link only the build with accounts has.

The test for each group: its title says what is in it; every link
belongs under that title; no group holds one lonely link when it could
sensibly join another; related things sit together; a large place is
the most used of its kind and leaves its group making sense; labels are
short; no link twice in a section; every link stays reachable.

## Practice

| Group | Before | After | Reason |
| --- | --- | --- | --- |
| Large places (Type a test) | Start typing, Today's quote, Your texts, Dialogue, Dictionary; under them More modes | Start typing, Today's quote, Your texts, Dialogue; under them More modes | The owner: the Dictionary belongs in the Library's Words and facts. Four large places remain. |
| Type a test | (emptied into the large places) | (emptied into the large places) | No change; the large places keep its anchor, `#type`. |
| Other ways to type | Endurance, Dictation | Endurance, Dictation | No change. |

## Learn

| Group | Before | After | Reason |
| --- | --- | --- | --- |
| Large places (Learn to type) | Start lessons, All lessons, Letter practice, Adaptive practice, All drills, All challenges | Start lessons, All lessons, All drills, All challenges | Taking Letter practice and Adaptive practice out left Training holding one link, named Training. They go back to their group. |
| Lessons | (emptied into the large places) | (emptied into the large places) | No change; the large places keep its anchor, `#lessons`. |
| Training | Training | Letter practice, Adaptive practice, Training | A group titled Training that held only a link titled Training made no sense at a glance. |
| Drills | Home row, Top row, Bottom row | Home row, Top row, Bottom row | No change; All drills is the large place. |
| Challenges | Sprint, Distance, Accuracy, Endurance, No fixing | Sprint, Distance, Accuracy, Stamina, No fixing | "Endurance" also names Practice's Endurance page, a different place; one label must lead to one place (check-menu-coverage, F). Stamina is the word the challenges page uses. |
| Together (acc) | Groups, Teams, Classes, Families | Groups, Teams, Classes, Families | No change. |

## Library

| Group | Before | After | Reason |
| --- | --- | --- | --- |
| Large places (Explore the Library) | Books, Short stories, Poetry, Quotes, Speeches, Today | Books, Short stories, Quotes, Speeches | The owner: Poetry belongs in Poems and songs. Today goes back to Browse (next row). Four large places remain, the most used first. |
| Browse | Shelves; (acc) Shelves, This season's book | Today, Shelves; (acc) Today, Shelves, This season's book | Without accounts Browse held Shelves alone. Today is the other way to browse, and with it the group reads as one. |
| Long texts | First and last lines, Wikipedia | Plays, Wikipedia | First and last lines are a sentence each, not a long text. Plays are typed a page at a time, as Wikipedia's articles are, which is why Wikipedia sits here. |
| Short texts | Idioms, Fables and parables, Self-talk, Plays | First and last lines, Idioms, Fables and parables, Self-talk | Each of these is a line or a paragraph. Plays went to Long texts. |
| Poems and songs | Songs, Rhymes | Poetry, Songs, Rhymes | The owner's word. Without Poetry the group's title named a link it did not hold. |
| Words and facts | Word lists, Facts | Word lists, Dictionary, Facts | The owner's word: the dictionary's entries are words and their meanings. |

The Dictionary is still a mode of the typing test, at the same address;
since this review the header marks Library, not Practice, on that mode,
as it marks Learn on Letter practice.

## Play

| Group | Before | After | Reason |
| --- | --- | --- | --- |
| Large places (Games) | Catch the Word, Star Shooter, Typing Race, Boss Battle, Skyline Guard; under them All games | the same | No change. |
| More games | Punctuation Storm, Typing Golf | the same | No change. |

## Compete (accounts only)

| Group | Before | After | Reason |
| --- | --- | --- | --- |
| Large places (Compete with others) | Ranked runs, Leaderboards, Weekly leagues, Open duel | the same | No change. |
| Duels | (emptied into the large places) | the same | No change; the large places keep its anchor, `#duels`. |
| Leaderboards | Rating, Most improved | the same | No change: both are boards of a kind. See the questions. |
| This week | Weekly hour, Your rival | the same | No change. |

## You

You has no large places; its page and the phone menu list every group.

| Group | Before | After | Reason |
| --- | --- | --- | --- |
| Dispatches | Dispatches, Ideas and problems; (acc) Field Post, Dispatches, Ideas and problems | the same | No change; the owner named it. See the questions. |
| Your progress | Stats, Personal bests, Achievements, Highlights and notes; (acc) and Share my progress | Stats, Personal bests, Achievements; (acc) and Share my progress | Highlights and notes are passages you kept, not progress. |
| People (acc) | Friends, Books together, Your public page | the same | No change. |
| Yours | Pinned, Your collections, Your picture | Pinned, Your collections, Highlights and notes, Your picture | Highlights and notes sit with the other things you keep. |
| Account | Settings; (acc) Account, Settings | titled Settings without accounts: Settings; (acc) Account, Settings | Without accounts the site has no account, so a title "Account" over Settings was not true. The group's id, `#account`, stays. |

## Checked and left as they are

- Every link the site had is still in a menu, in one place: the moves
  change only the group a link sits in. No link appears twice in a
  section, and no label leads to two places.
- Every group holds at least two links but You's Settings without
  accounts (see the questions), and none is left empty but the groups
  whose links all became large places, whose anchors the large places
  keep.
- Labels are short; the gates check that none wraps in a panel or on a
  section's page.

## Questions for the owner

1. Today. The design board made Today one of the Library's large
   places. It is back in Browse so that Shelves is not alone there in
   the build without accounts, which leaves the Library four large
   places. Should Today be large again, with Browse holding Shelves
   alone (and This season's book with accounts)?
2. Letter practice and Adaptive practice. They were large places on
   Learn by our reasoning, not by the board. They are back in Training
   so the group makes sense. Would you rather they were large, with the
   Training link moved somewhere else (or renamed, for example to
   "Your letters")?
3. Social things are in two places: Together (groups, teams, classes
   and families) is in Learn since your word of November 22, and
   People (friends, books together, your public page) is in You.
   Should they sit together?
4. Ideas and problems is the public board, not one of your dispatches,
   but it sits in the Dispatches group. Should it move, for example to
   the footer or to its own group, or is the group's title to change?
5. Without accounts You's last group is Settings, holding one link,
   Settings. Should Settings join Yours in that build instead?
6. Compete's Leaderboards group holds Rating and Most improved once
   Leaderboards, Ranked runs and Weekly leagues are large. Should it be
   called "More boards", as Play's leftover games are "More games"?

## The owner's answers (November 22, 2026)

The owner approved the recommendations on all six questions, and then
asked for more on the fourth: "Ideas and problems needs a fun
revolutionary name and to be positioned so people actually use it."

1. Today stays in Browse. No change.
2. Letter practice and Adaptive practice stay in Training. No change.
3. Together (accounts only) moves from Learn to You, beside People:
   both are about other people. You's groups with accounts are now
   Dispatches, Your progress, People, Together, Yours and Account. The
   group pages, the header and the bottom bar mark You on Groups,
   Teams, Classes and Families, and the Field Manual and the privacy
   page say You → Together.
4. Ideas and problems is now **The Assembly**, at the same address,
   with its old name among its search words. It is placed where people
   will use it:
   - first in the footer, and first under More in the phone menu;
   - a row of You's Dispatches group, with the short form of its line
     beside it ("Suggest, report, and vote" with accounts, "Suggest and
     report" without), left out of the phone menu's You rows because
     More already leads with it;
   - one line under its heading: "Suggest an idea, report a problem,
     and vote on what I build next." Voting needs an account, so without
     accounts it says "see what I build next";
   - a line at the top of The Wire and the Battle Plans: "Have an idea?
     Bring it to the Assembly.";
   - on the results card, one quiet line under the actions, "Idea or
     problem? The Assembly", on the first card of the day on this device
     only (never during a run, since the card shows after one);
   - in the Field Manual's Contact and suggestions.
5. Without accounts, Settings ends Yours, and there is no Account group.
6. Compete's leftover boards are titled More boards, as Play's leftover
   games are More games.

### After the answers

| Section | Group | Accounts off | Accounts on |
| --- | --- | --- | --- |
| Learn | Training, Drills, Challenges | as above | as above, and no Together |
| Compete | More boards (was Leaderboards) | (no Compete) | Rating, Most improved |
| You | Dispatches | Dispatches, The Assembly | Field Post, Dispatches, The Assembly |
| You | Your progress | Stats, Personal bests, Achievements | and Share my progress |
| You | People | (none) | Friends, Books together, Your public page |
| You | Together | (none) | Groups, Teams, Classes, Families |
| You | Yours | Pinned, Your collections, Highlights and notes, Your picture, Settings | Pinned, Your collections, Highlights and notes, Your picture |
| You | Account | (none) | Account, Settings |
| Footer | | The Assembly, The Wire, Dead Drop, Privacy, Terrain | The Assembly, The Wire, Dead Drop, Privacy, Strength in Numbers, Terrain |
