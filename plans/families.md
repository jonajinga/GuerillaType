# Families

Written December 22, 2026. The owner's decisions of December 23, 2026, and what they hold back, are in [groups.md](groups.md) and stand over this plan. [Groups](groups.md) holds what families share with camps and classes. The boards are in `notes/boards/groups/`.

## What it is for

A family is a place where a child starts typing safely, and where people of any age and speed make one thing together, near or far.

## Who it serves

A child still learning letters, a child who can read a verse, a teenager who will not be watched without asking, a parent with little time, a grandparent who will press one button, and a child with two homes.

## As it is today

| Journey | Presses | Time |
|---|---|---|
| A parent makes a family | 5 | 30 seconds to a code |
| A child joins on their own device | 6, and 7 keys | 1 minute to a name, and 2 more presses to type |
| A grandmother joins with an account | 6 | 45 seconds, to her own row |

**What works.** The notice of what is seen comes before the code. A child needs no account, and their run reached the parent about 4 seconds after it ended.

**What is missing.** There is nothing to do together. A grandmother sees her own row, and the work set for the child. No link can be sent. A second parent cannot see the family. Each Monday the week vanishes.

## Faults in what is live

- Each profile will say whether it speaks for the account; that work goes first.
- **Being mended now, in another branch.** A child cannot join on a computer where the person who made the family is signed in. "Join without my account" answers it. Each profile will also say whether it speaks for the account, and whom it is for.
- A closed family disappears without the word its dialog promises (`social/family-place.js`).
- At 390 px the family's code breaks over two lines (`grouped-list.css`).
- The maker is sent the time of each member's last summary, which no page needs.

## The first five minutes

1. **The adult** presses Make a family, ticks the box, and presses Add someone. They write "Mia" and her age, and the child chooses a face.
2. **The lock** is set once, at that moment: a passkey, or six numbers.
3. **The child** presses their face. A child of 5 or 6 hears "Find the M," sees one large key, and presses it. A child of 7 to 9 finds F and J by their bumps, one finger at a time.
4. **Together.** The child types a word, the adult the line around it, and a ship sails.
5. **The link.** The adult sends a grandmother her verse.

It ends by itself after about five minutes, with **Done for today**.

### A young child's start

- **Almost nothing to read.** A voice on the device says each step. Where there is none, a hand taps the key on the picture of the keyboard.
- **Ages 5 and 6: find the key.** The letters of the child's own name come first, in capitals as on the real keys, with the small letter beside each. The name is never sent. Any finger will do.
- **Ages 7 to 9: F and J,** then their neighbors.
- **No timer, no speed, no error sound.** A wrong key shows the right one again. One short celebration.
- **On a tablet with its keyboard on the screen,** the page shows large keys of its own. That teaches where letters are, and not fingers, so F and J wait for a real keyboard.

## What brings a person back

- **A day.** "The ship needs a captain." A turn never expires, and nobody is told that anyone is late.
- **A week.** A finished book, and a note of one thing that got better.
- **A season.** A row of small books on a real shelf.

## The pages

| Board | What it is |
|---|---|
| `families-who` | Who is typing? Large faces, one press each. An adult's and a teenager's have a lock. |
| `families-lock` | Coming back to an adult's place: a passkey first, then the six numbers. |
| `families-key`, `families-child` | The first key for a child of five, and a page for a child of eight. |
| `families-book-a` | **The pick.** The picture book. Each verse typed adds to the picture. |
| `families-book-after` | The book is done: choose a stamp, save it for Grandma, or print it. |
| `families-print` | **The end of every book.** The paper, as printed: a cover, a title page, and a page for each verse. |
| `families-book-b` | The long walk. Everyone's minutes move the family. |
| `families-book-c` | Side by side: two people, one keyboard. The adult types the line, the child one word. |
| `families-race-a` | Two equal tracks. |
| `families-race-b`, `families-finish` | The first pick; see below. Two kites, and a line of cloud that is each one's usual. |
| `families-home` | The family as an adult sees it, with Send Grandma her verse and the quiet note. |
| `families-sees` | What your family sees, for a teenager. A child has the same page. |
| `families-new`, `families-grandmother`, `families-thirteen` | Adding a child, what a link opens, and moving up at 13. |

### The heart of it: a picture book the family types

**Alone, by turns, or side by side.** At the start the book asks who types it: One person, or Take turns. The choice can be changed at any verse, nobody waits for anybody, and one person may type the whole book or finish one begun together. The title page names whoever typed it: "Made by Mia", or "Made by Mia and Dad".

The first book is "I Saw a Ship A-Sailing", in four verses. They draw the ship, then its silk sails and apples, then its white mice, and last its captain, a duck.

**Why it wins.** The reward is the thing itself. Every verse is needed, so a slow typist is worth as much as a fast one.

**It is printed and kept.** A finished book prints on two sheets, folded into eight pages: a cover; a title page, "Made by Mia, Dad, and Grandma"; each verse with its picture and the name of whoever typed it; and the end. The browser puts in the names, which are never sent.

**Every person's turn fits them.** A child of 5 types one word in a verse, a child of 8 a line or the whole verse, and an adult the rest. An adult can pass a waiting turn to someone else, and nothing is said about it.

**The walk** rewards minutes and not one another. **Side by side** is the same book for two people in one room, and ships first.

**The shelf.** Six rhymes are ready before a book can be passed on. The Library holds each, and none has a verse longer than 30 words: "I Saw a Ship A-Sailing", "Little Bo-Peep", "Just Like Me", "Sing a Song of Sixpence", "Cock a doodle doo", and "Simple Simon". This project draws the pictures, to `art/STANDARD.md`, and the owner approves each.

### A race of two usuals

**Decided on December 24, 2026,** by the coordinating session in the owner's place, after a trial: a train takes the place of the kites and the cloud. Two cars drive the coast road of Typing Race, and the train on the shore goes at your usual, whoever you are. Each road is 30 seconds of its driver's usual, so one train is both's. No winner is named in words: "You both beat the train!", or "Mia beat the train!".

At one computer the two type at once, each on half of the keyboard with words that half can type, or by turns where a layout's half has too few. A warm-up finds each one's usual, since half a keyboard has a usual of its own, and each race refines it. No speed is kept.

- **Your usual** is the better of two medians: your last 10 runs, and the 30 before them.
- A least accuracy of 90 percent, or 80 for a child under 10. Kites within 3 points are level.
- It is raced in turns on one computer, at different times, or live in the site's rooms.

Simulated on December 22, 2026: 40,000 races a line, with 40 earlier runs each. The child varies by 20 percent and the adult by 5.

| In 100 races | Child above | Adult above | Child higher | Adult higher |
|---|---|---|---|---|
| Both steady | 43 | 44 | 39 | 49 |
| The child improves 1 percent a run | 61 | 44 | 57 | 34 |
| The adult typed 15 percent slow for 10 runs | 44 | 50 | 38 | 50 |
| The same, by the last 10 runs alone | 50 | 100 | 16 | 74 |

So ten slow runs gain almost nothing. Twenty would put the adult above in 74. By the single best of the last 10 runs, neither kite passed the cloud in 83 races of 100. Real runs must confirm it.

## The lock

An adult's or a teenager's place on a shared computer closes when another face is pressed, or after 30 minutes with no key pressed.

**What closes.** Messages, account, friends, texts, stats, settings, and the family's own page, in every tab. The service holds the lock: it marks that session as put away and answers nothing for it.

**What opens it,** in the order offered:

1. **A passkey.** F2 requires that the person be verified, by finger, face, or the computer's number, and the service checks that they were.
2. **Six numbers,** chosen for this computer. They unwrap a random secret kept in the browser, and the service checks that secret. After five wrong guesses the session ends and the numbers no longer work.
3. **A link by email,** which also answers forgotten numbers.

**Every way of signing in meets the lock.** While someone else's place is on the computer, the service knows that computer by a cookie the page cannot read. A provider's button there asks for a fresh sign-in, where that provider allows it (to be checked), and always for the six numbers.

**What leaves the browser.** First the account's changes are synced. Once the service has confirmed them, these go: the adult's own part of `tt:profiles`, texts (`tt-texts`, `tt-custom`), highlights, word lists, replays, own picture and font, short and progress links, trades, recent searches, the kept inbox and You page, and this device's notifications. What did not sync stays, hidden, until it does: better kept than lost, though a browser's own tools could show it.

**With no connection.** The adult's place closes at once, and the service is told first when the connection returns. It cannot open until then, so the adult types as a visitor and keeps the runs. A child's place works as usual.

**What the lock cannot stop.** A child who has watched the numbers, can open the adult's mail, or has a finger the computer knows; or who clears the browser, or opens another, and finds a provider that signs in without asking. The page suggests a separate user on the computer where that matters.

**A child's own place has no lock.** A brother can press Mia's face. That is accepted: a child of five cannot keep a secret, nothing private is there to read, and the cost is a run or a verse that was not Mia's.

**Who never meets it.** Anyone with no place on the computer for someone else. A second profile of your own does not count. An adult who lives alone sees nothing of it.

## Roles, two homes, and moving up

- **Two adults,** with the same powers and the same note. Neither can remove the other, and the site never says at which home a child typed.
- **A family outlives its maker.** When the maker leaves or deletes their account, the family passes to the other adult. With two adults, closing the family or deleting a child's record hides it from both at once and takes seven days, and either can save a file or stop the closing.
- **A child's place cannot remove itself.** A child has no Leave. In its place is "Stop showing my week", which works at once and tells the adults, and an adult takes the place out. The lawyer first.
- **A helper** opens a link, and that browser becomes her lasting place. The first use spends the link. When she opens it again there, the next verse is waiting. An adult can replace it, which ends the old one. The key and the words "Mia" and "Grandma" stand after the `#`, so no server receives them. Her first verse reaches the family when an adult answers "Is this Grandma?".
- **Who sends what.** The child's button is "Save it for Grandma". The adult's page offers "Send Grandma her verse", which copies a link for that turn. In her browser it opens her place; anywhere else it opens nothing.
- **A teenager** agrees before a number is shown and can stop at any time. The adults then see "Not shown".
- **At 13** the place offers itself. The teenager chooses what goes with them: runs, books, and the family. Showing the week starts off.

### The quiet note

Once a week, on the family's page and never by email: the days typed, one thing that got better, and one sentence an adult might say. The child sees the very same note.

**Built, as Gains (December 24, 2026).** The owner allowed the counts, for four weeks and in the browser alone, so nothing of this is sent, and the service keeps no row of it. The family's page names one letter for a child who has a place on that computer. Only the adult sees it: that the child would see the same note was set aside the same day. What follows is the plan as it was first drawn.

It needs each key's right and wrong presses, week by week, which nothing keeps today. F6 first keeps those counts in the child's browser, for four weeks, and the first note comes after two. It names one gain, on a key pressed at least 30 times in each week, and only that gain is sent. The sentence claims no more than was counted: "You found B more often this week than last." No red, and no brother or sister beside it.

## Features in order of worth

Estimates. The size is of the Worker, compressed.

| Feature | Why | Cost for a family of 6 | Size | Release |
|---|---|---|---|---|
| Who is typing, and the lock | Safety first | 2 requests and 2 rows each time it closes and opens | 4 KB | F2 |
| The young child's start | The first success | None | 0 | F3 |
| The picture book, side by side, and printed | A thing to keep | None | 0 | F4 |
| The picture book, passed on | A reason to return | 1 request and 2 rows a turn: 4 and 9 for a book of four verses | 6 KB | F5 |
| Helpers and a second adult | Grandparents, and two homes | 2 requests and about 6 rows to join, once; none for a link sent again | 5 KB | F5 |
| The quiet note, and what is seen | One kind sentence | 6 rows a week, inside the summary's own request | 3 KB | F6 |
| A race of two usuals | Any two ages | 2 requests, 2 rows; live, a race room | 3 KB | F7 |
| Moving up at 13 | A choice | About 8 rows, once | 3 KB | F8 |

An evening's summaries are about 24 requests and 24 rows. A hundred families at once take a hundred times as much: 2,400 of each, and 400 requests and 900 rows for a book each. Only a live race uses GB-seconds: under 5, to be measured first.

## Left out, and why

- **A goal in minutes for each person.** It makes typing a duty. Days this week take its place, and never break.
- **Coins, prizes, and any order of brothers and sisters.**
- **Alerts that a child has not typed,** and the hour anyone did.
- **Voice messages, photographs, and free words.** Stamps and set phrases carry the greeting.

## Safety

- **Child mode** holds on every page a child can reach: no boards, strangers, chat with the founder, answers from a model, public page, or campaign.
- **On the device:** a child's runs, name, age, and each key's counts, and everyone's labels.
- **On the service:** the site-made name, the face, the week's summary, the turns taken, the stamps, and twelve weeks of notes. Leaving deletes these; the verses stay, with no name.
- **Until a lawyer settles consent,** a child's full progress stays in the browser, and is lost if that is cleared. A return card (G5) brings back the place and the books; a file saved by an adult brings back the rest.
- **F5 and everything after it wait for the lawyer.** F2 to F4 send nothing new about a child to the service.

## Rules it would break

| The rule | What breaking it gains | The best version that keeps it | Recommendation |
|---|---|---|---|
| "Handles are generated, never typed." | A child sees Grandma and not Brave Otter. | Site-made names and faces alone. | **Yes,** as labels kept in the browser and the family's own link. |
| "every feature stays there for everyone" | A child meets no stranger. | The whole site, with a warning. | **Yes,** for children alone. |
| "One campaign a year, from Giving Tuesday to December 31, the same for everyone" | No child is asked to give. | The campaign for all. | **Yes.** |
| "Every feature and notification starts on, including what shows a person to others." | A teenager agrees first. | None that good practice allows. | **Yes.** |
| "Each can be turned off, and the privacy page says how." | A child's press never opens an adult's messages. | A switch, with a warning beside it. | **Yes.** |
| "a stage may keep its own ground and up to five colors" | A picture book needs about a dozen flat colors. | Five colors, as in the games. | **Yes,** for picture books alone. |

Two earlier decisions would change: 70.2, that only the maker sees the numbers, and 70.5, one goal in minutes. The others stand. Set work never goes to a helper.

## Releases

F1 can ship now. F2 needs the mending above, and child mode (G4) before it or with it. F5 needs batched summaries, Together, and labels (G2, G3, and G6). Every release also runs `families`, `voice`, `changelog`, `calm`, `no-cut`, `screen-reader`, and `public-clean`.

| | What a visitor notices | Files | Migration | Gates beyond those | Done when |
|---|---|---|---|---|---|
| F1 | A closed family says so. The code stays on one line. | `family-place.js`, `family-join-page.js`, `grouped-list.css`, `families.ts` | None | None | Each fault has a check that failed before. |
| F2 | Who is typing, and the lock. | The worker's `auth/`, `auth/session.js`, `profiles.js`, a page | One migration, number to be given: when a session was put away, its tries, and two hashes. Additive. | New `family-lock`: every account address, in two tabs; every way of signing in; a passkey with no one verified; six wrong guesses; each store gone after a sync, and hidden when the sync fails | No account address answers, and nothing unsynced is lost. One profile never sees it. |
| F3 | The young child's start, and a child's page. | A page, `a11y/speech.js` | None | New `child-start`: with and without a voice, nothing sent, no timer | Three young children press the first key without help. |
| F4 | The first picture book, side by side, and printed. | A page, the book's drawing, a print style | None | New `family-book`: every verse adds its part, in both themes; the paper folds in order; no name is sent | Two people finish it, print it, and keep it. |
| F5 | The book passed on, stamps, a link for a grandmother, a second adult. | `families.ts`, `net/families-api.js`, Join | One migration, number to be given: the second adult, the day a closing takes effect, roles, helpers' keys, books, and turns. Additive; see below. | `group-cost`, `child-mode`; `families` deletes a maker's account and finds the family with the other adult | Six books are ready. A grandmother types her verse from a link in under a minute, with one button. |
| F6 | The quiet note, and what your family sees. The note is built in the browser alone (Gains); the rest is not. | The family's page, `class-summary.js` | One migration, number to be given: a row a week for each person, deleted after twelve. Additive. | `child-gains` | What is kept stays in that browser, goes after four weeks, and names a gain, never a loss. |
| F7 | A race of two usuals. | `handicap.js`, the race page | None for one computer. For different times, one migration, number to be given. Additive. | New `fair-race`: replays mixed pairs | On real runs, neither age is above its usual 15 races in 100 more often than the other. |
| F8 | Moving up at 13. | Account, the family's page | None | `sync-merge` | Only what was chosen moves. |

**How a family passes on.** Today `families.owner_id` may not be empty, and the family is deleted with its maker's account. The F5 migration rebuilds nothing. It adds `second_id` and `closes_at`, and a trigger that, before an account is deleted, gives its families to the second adult. This held in a small SQLite test, and must be tried on the service's own database.

## Open decisions

1. **What do families do together?** Recommended: the picture book.
2. **How many books at first?** Recommended: one for F4, and six before F5.
3. **Does the goal in minutes go?** Recommended: yes, replaced by days this week.
4. **Is the lock required beside a child's place?** Recommended: yes, with a passkey offered first.
5. **How is a helper let in?** Recommended: she types at once, and an adult says who she is before anyone sees it.
6. **What if two adults disagree?** Recommended: seven days, as under Roles.
