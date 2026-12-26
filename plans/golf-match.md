# Typing Golf: a match for two to four

December 26, 2026. The owner, on December 25, 2026, given the order in which the games are to be played together: "yes, set that order and plan the golf match". This is that plan. Nothing in it is built. Its boards are on a private page, with one hole that can be typed.

It rests on [games-together.md](games-together.md) and section 7 of [games.md](games.md), and adds no second room.

## 1. In short

- **Two to four people play the same nine holes.** The texts are the same for all, drawn from one seed.
- **There are two ways to play it.** In their own time, by a link that waits, and together, all on the course at once.
- **In their own time comes first.** Two people here at once is still uncommon, a link needs no room, and the service can already play a round of golf again from its keys. Playing together comes second, in the room that Boss raid and Tug of War use.
- **The fewest strokes over par wins, counted over the round.** Time never counts, so a careful 30 wpm and a careful 90 wpm meet as equals.
- **A tie is a tie.**

## 2. Strokes over the round, and not hole by hole

Golf can be won by the total or by the holes. Both were tried on the short course: 20,000 rounds each, drawn from its ninety proverbs, about 291 keys a round, with typists who make one mistake in so many keys.

| The two typists, one mistake in | The better one wins, by the total | Tie, by the total | The better one wins, by holes | Tie, by holes |
|---|---|---|---|---|
| 30 keys and 30 keys | even | 10 percent | even | 16 percent |
| 60 and 60 | even | 13 percent | even | 17 percent |
| 45 and 30 | 75 percent | 7 percent | 70 percent | 13 percent |
| 60 and 30 | 88 percent | 5 percent | 84 percent | 8 percent |
| 100 and 50 | 80 percent | 9 percent | 76 percent | 12 percent |

By the total:

- **The better round wins more often,** and fewer matches end level.
- **It works for three and four.** Winning by holes is a rule for two.
- **Every hole matters to the end.** By holes a match is often over with one hole to play.
- **It is the count the game has already:** the daily course, its board, and the camp's card all say strokes over par.

The holes still have their moment. Whoever takes the fewest strokes on a hole plants their flag on the card, and the card shows who has how many. A flag wins nothing.

## 3. What is fair between 30 and 90 wpm

Speed is not in the score. What differs is how long a round takes, with 1.4 seconds between holes:

| Speed | One hole | The round |
|---|---|---|
| 30 wpm | 13 s | 128 s |
| 50 wpm | 8 s | 81 s |
| 70 wpm | 6 s | 61 s |
| 90 wpm | 4 s | 50 s |

- In their own time this costs nobody anything.
- Together, the quick one of 30 and 90 is done 78 seconds before the slow one. Section 5 says what they do.
- Time does not break a tie, and nobody is shown another person's speed. Shown, it would hurry a slow hand into mistakes.

## 4. In their own time, by a link

### How it goes

1. **Start.** On Typing Golf, **Match** stands with Short, Long, and Daily. It asks who: a friend, a camp, or anyone with the link. **Make** makes the match, copies its link, and opens it, as it does for a race. The maker then presses Start, or sends the link first.
2. **The first round.** It is a round of the short course. Its card goes with the match.
3. **The link waits seven days,** as an open duel's does. It opens on the match: who has played, how many places are left, and Start. It does not say the score to somebody who has not played, since that would tell them how safely to type.
4. **The friend's round.** On each hole the others' balls lie where they came down: in the cup, beside it, in the sand, or in the water. Yours flies among them. The card at the side fills with your strokes and theirs, hole by hole, so the match is close until you know it is not.
5. **The end card** (section 8). Whoever played before is told in the inbox, once for each round.

### The rules of a round

- **One round each.** The first one begun is the one that counts, as on the daily course.
- **A round broken off waits** on that device at the hole it had reached, until the match closes. One never finished is "Not finished" on the card, and has no place.
- **Two to four people.** When four have a round, the link says the match is full and offers a new one on other holes.
- **After it,** **Again** makes a match of nine other holes for the same people. The old holes are not offered for practice: that would be a second button for a small wish.

### What it rests on

| Needed | It is there already |
|---|---|
| Nine holes from a seed, the same for all | `course(pool, seeded(seed))` in `games/golf-rules.js` |
| A round begun once, with its seed | the board's ticket, `lb/ticket.ts` and `lb/games.ts` |
| Proof that a round was typed | `replayGolf()`, which the service runs for the golf boards in `games/game-check.js` |
| A link that waits seven days, one try each, and is swept away | open duels: `social/open-duels.ts` and `sweep.ts` |
| Asking a friend, and telling the maker | duels between friends, `social/duels.ts`, and the inbox |
| A guest with a codename and a signed note, and its limits | racing's guest, `live/guest-token.ts`, as it is |
| A code, its link, and its sweep | a row of the kind `golf` in `play_codes`, opened at `/d/<code>`, as a race is |

A duel itself cannot hold a match: it is one text for two people, decided by speed. So the match has two small tables of its own, and borrows the rest.

## 5. Together

### How it goes

- **The room is GameRoom,** on `/games/together/`, with golf as one more game in its list. Seats, links, friends, a camp's room, ready marks, the phrases, and coming back within 30 seconds are what they are there.
- **Everybody plays at their own pace.** Nobody waits on a tee. On each hole you see the balls of those who have played it, and a ball that comes down while you are there comes down in front of you.
- **Small flags on a map of the nine holes** show where each person is. The card stands beside it.

### What was weighed: all on one hole at a time

It would look the best, with four balls in the air at once. But the 90 wpm hand would wait about nine seconds on every hole for the 30, and the 30 would feel watched on each. It was dropped.

### The wait

Whoever is done first walks to the **practice green**:

- One short text after another, each a putt. Nothing there counts, and it says so.
- The others' balls keep coming down on the map and the card, and a phrase can be sent.
- When the last ball is in, the practice hole may be finished, and then the end card comes to everyone.
- Nobody has to stay. Whoever leaves after nine holes keeps their place, and finds the end card under their matches.

### Leaving

- **Gone for 30 seconds or less,** a person comes back to the hole they were on.
- **Gone for good,** their card shows the holes they played and "Not finished". It has no place.
- **The game does not play the seat on.** In a raid the others need the seat filled. Here nobody does, and strokes that no person typed would mean nothing.
- **With one person left,** the round goes on for them to its ninth hole.

An empty seat is not filled by the game either. A match needs two people, and one alone is offered the link of section 4.

## 6. A guest, and a camp

**A guest** opens the link without an account, wears a codename and the word Guest, and plays the round whole. A signed-out run of an open duel is never sent, and this would keep that rule: the guest sees the end card on their own device, and **Send my card** puts the round in the match, under the codename, so that the maker sees it. The page says so before they press.

**A camp's match** is made on the camp's page or by choosing the camp at Start. Every member may play it in the seven days, so it is the one match that may hold more than four. The card lists all, the fewest strokes first. On each hole four balls lie: yours, and those of the three who lead. It is beside the camp's card of the daily course, and not in place of it: that one is made each day by itself, on holes nobody chose.

**No strangers.** A match is not on any public list. **No words between people** but the site's phrases, and those only when together. **A child's place has none of it:** the Match choice, the link's page, and golf in the room are left out by `src/_data/childAway.js`, as the room is.

## 7. Ties

- Two or more with the fewest strokes are level, and the card says "Level".
- Time does not part them, and neither do flags.
- Together, those who are level may press **One more hole**: the same new hole for each of them, until one takes fewer strokes. In their own time there is no such hole, since it would ask people to come back.

## 8. The end card

- **The green of the ninth hole,** with every player's own gorilla on it, in what they wear, and the winner holding the flag. In their own time, those who have not played yet are a flag in the grass.
- **One line:** "You won by 2 strokes", "Level at 4 over", or "Otter 21 won by 1 stroke".
- **The card:** a row for each player, the fewest strokes first, with nine holes, the total over par, and flags on the holes they took. On a phone the nine holes are two rows, the front four and the back five, and no name is cut.
- **Again.** Together it is the shared end card of T4, with "Again, together".
- **Nothing is on a board.** The round is kept in your history of games, counts for your time and your day as any round does, and may set your own best on the short course.

## 9. What is kept, and where

| What | Where | How long |
|---|---|---|
| The match's code, its maker, and when it closes | `play_codes`, a row of the kind `golf` | until it is swept, as a race's is |
| The match: its seed, its camp, and who may play | `golf_matches`, a row under the same code | 30 days after it closes, or until the maker deletes it |
| A round: whose, nine counts of strokes, the total, when, and the key log | `golf_rounds`, a row for each person | with the match, or with the account |
| A guest's round, if they send it | the same, under the codename, with no network address | with the match |
| A round broken off | the player's own device | until it is finished or the match closes |
| A match together | the room's own storage | until the room closes; the card stays on each player's device |

The key log is about 4 KB and is needed once, to be played again. It is dropped as soon as it has been checked, and the nine counts stay. The privacy page gets one paragraph for this.

## 10. What a match costs

In the terms of section 7 of [games.md](games.md). These are estimates, and the first release measures them.

| One match | People | Messages in | Requests to a room | Requests to the service | Rows written | Running time of a room |
|---|---|---|---|---|---|---|
| In their own time | 2 | 0 | 0 | about 8 | 5 | 0 |
| | 4 | 0 | 0 | about 16 | 9 | 0 |
| Together, 50 wpm | 2 | about 40 | about 10 | 4 | about 15 | about 13 GB-s |
| | 4 | about 80 | about 17 | 8 | about 22 | about 13 GB-s |
| Together, the slowest at 30 wpm | 4 | about 80 | about 17 | 8 | about 22 | about 19 GB-s |

- Together, a person sends two messages a hole: begun, and in, with its strokes. The others' screens draw the ball's flight themselves.
- A match together is a short round. It fits the three and a half minutes a round is counted for, down to about 18 wpm. T3, a limit for each game, covers slower hands.
- Running time is what binds, as it is for every game in the room. A match in their own time uses none.

## 11. Releases

| # | Release | Size | Needs | Gates | Database |
|---|---|---|---|---|---|
| G1 | A match by a link: a friend, or anyone with the link, two to four, and guests | L | nothing | new `golf-match` (a match of two, three, and four, a guest, a tie, a broken round, full, closed; every size and both themes), its Worker tests, `typing-golf`, `golf-links`, `game-typing`, `calm`, `words`, `voice` | two small tables |
| G2 | A camp's match | S | G1 | `golf-match`, the camp's gates | one column |
| G3 | Together, in the room | M | T1, T3, and T4, and G1's balls and card | `together`, `rooms`, `play-cost`, `golf-match` | none |
| G4 | One more hole, and the practice green for matches by link while a friend is on the course | S | G3 | `golf-match`, `together` | none |

G1 is worth having alone, and it is most of the drawing: several balls on a hole, the card for four, and the gorillas on the green. The base's releases T1, T3, and T4 do not hold it up. Each release adds a few words, which must be found within the ceiling on the site's words.

## 12. After golf: three short sketches

The sketches are on the private page.

**Star Shooter, two to four against one sky.** One field of rocks falls over a wide horizon with a ship for each person. Every rock has its own word, and the sky is laid out from the seed, so all see the same. Rocks fall over each person's own part at that person's own pace, and anyone may shoot any rock. A rock that somebody has begun wears their color, so that two do not type one word. The shields are shared.

**Punctuation Storm, two to four against one sky.** One storm crosses a coast with a house for each person. The clouds carry lines with their marks, long ones over quick hands and short ones over slow ones. A cloud cleared over your own house may be followed by one over a neighbor's. The storm passes when every house still has its light.

**Catch the Word, two baskets.** Two people stand under one orchard, each with a basket. Most fruit falls on one side or the other, and some in the middle, which belongs to whoever ends its word first. The two baskets are weighed together against the season, and each person's part shows. It is for two, since four baskets under one tree on a phone cannot be told apart.

## 13. Decided, December 26, 2026

Settled as recommended by the coordinating session, in the owner's place.

1. **In their own time first, then together.** Yes. It needs nothing that is not built, and it is good on a day when no friend is here.
2. **The fewest strokes over the round wins,** with flags for the holes that win nothing. Yes.
3. **The others' scores are hidden until you have played,** and their balls are seen hole by hole. Yes.
4. **A guest's card is sent only when they press Send my card.** Yes.
5. **A match may be on the short course alone at first.** Yes. The long course's quotes are chosen by the browser, and would need a seed of their own.
6. **Seven days.** Recommended: yes, as an open duel.

And, the same day, so that the site has one way to play with somebody:

7. **One kind of code and one address.** A match is a row of `play_codes` and opens at `/d/<code>`, as a race does, and soon a competition.
8. **Five words:** Make, Join, Start, Leave, and Again.
9. **One kind of guest:** racing's, with its limits.
10. **Migration 0132.** 0130 is competing's, and 0131 the open track's.
11. **At most 60 new words** in the whole interface. The count is reported with G1.
12. **G1 is built after step 1 of the front page,** on the group that holds competing's release 5. Its drawing is shown before its gates: a hole for four and the end card, at 390 and 1440, in both themes.

## 14. Not verified

- The odds in section 2 come from typists who slip at an even rate. Real ones slip more on some words, which are the same words for all.
- Whether somebody at 30 wpm feels hurried when the others' flags run ahead on the map. Hands must say, before G3.
- The figures of section 10.
