# A community on a chat service

Written December 25, 2026, at the owner's request: a place off the site where typists talk, run with as much automation as can honestly be had. Nothing here is built, no server is open, and no rule has changed. The boards are on a private page. This file calls the place "the server" and its host "the chat service"; the service's name stays out of the repository until the owner decides question 3.

## In one sentence

A small server with six rooms, a bot that lives on the site's own account service and cannot read what people write, a trial with a few invited people before any link appears on the site, and about 45 minutes of the owner's week once it is public.

## What was read, and how far to trust it

- **Seen by the session itself:** the chat service's developer documentation, in its public repository, as it stood on December 23, 2026 (commands sent to a web address, the open connection, limits, automatic rules, events, linked roles). Every statement about what the bot can do rests on it.
- **Also seen, on December 25, 2026, at the service's own pages:** its terms (in force since December 15, 2026) and its community guidelines (in force since September 29, 2025).
- **Not seen:** the service's policy and terms for bots, and its help pages on the least age country by country. They sit on its help desk, which refused an automated reader, and the session stopped there. The owner must read the policy for bots before C1; what section 6 keeps is planned to be less than any such policy could ask.
- **Only read about, over years, and not checked this week:** how communities live and die. Section 1 is judgment, not measurement.

## 1. What it is for

The site already has the work of a community that needs no talk: the board and its votes, the roadmap, What's new, camps, open races, the daily race, seasons, and leagues. What it lacks, by design, is free talk. The server gives a typist four things the site cannot:

1. **Company at a known hour.** A call ten minutes before the daily race, and people in the room who answer it.
2. **Talk about the craft.** Layouts, keyboards, plateaus, sore hands, a run someone is proud of.
3. **Help from other people,** sooner than the owner can answer, and kinder than a search.
4. **The owner in the room,** now and then, as the founder.

**Why such places die.** They open with thirty rooms and five people, so every room is empty. The only voice is a bot. Nothing happens at a set time, so nobody meets. The founder stops coming.

**Why they turn sour.** Rank is shown off and beginners are mocked. Accusations of cheating are argued in public. Rules are long and unevenly kept. Moderators are friends of the founder. A few loud people are there at every hour.

**What the good ones do.** Few rooms, opened only when a room overflows. One fixed event a day. Rules a person can read in twenty seconds. A first message within a minute of joining, answered by a person. Disputes taken out of the room at once. The founder present a little, often, and never arguing.

## 2. The shape of the server

**Rooms at the start: six, and one that only keepers see.**

| Room | Kind | Who writes | What it holds |
|---|---|---|---|
| welcome | read only | nobody | The rules and the three things to do first |
| news | announcement | the bot | Each What's new entry, the season's end |
| races | talk | everyone, the bot | The daily race's call, races people make, results |
| talk | talk | everyone | Everything else about typing |
| help | forum | everyone | One question to a thread, marked answered |
| board | read only | the bot | Each post published on the site's board, with its status and a link to vote |
| keepers | hidden | keepers, the bot | Reports and the automatic rules' alerts |

No voice room: nobody can keep one safe at night. No room for chatter off the subject until talk overflows.

**Growth without redoing.** A room is added when its subject fills a tenth of talk for two weeks, and never before. Likely order: bests (at about 100 people), keyboards (300), a room for each language the site is translated into, and events (1,000). Past 1,000, help's forum gets tags by subject. Past 2,000, a second talk room moves slowly (one message a minute) for newcomers. The roles and the bot do not change.

**Roles: as few as will do.**

- **Founder:** the owner, under the founder's handle.
- **Keeper:** a volunteer moderator (section 4).
- **Linked:** given by the bot to a person who joined their site account (section 6). It lets them post pictures and links, which a new arrival cannot.
- **Rank roles:** the site's own ranks, worn only by a linked person who chose to show theirs.
- **Three call roles,** chosen in the welcome: daily race, events, news. Only these are ever called by name.
- No role for a gift, for time served, or for the number of messages written.

**The welcome.** The service's own welcome screen asks two questions (which calls do you want; are you new to typing or after speed) and shows the rules to accept. A person can speak ten minutes after joining. The first thing asked of them is small: say what you type on and what you are after.

**The rules, in full.**

1. Be kind. Beginners are the point.
2. Keep to typing.
3. Do not accuse anyone of cheating in the room. Use Report; the site replays every ranked run itself.
4. No selling, no asking for gifts, no invitations to other servers.
5. You must be old enough for this chat service: 13, or older where your country says so.
6. Keepers may remove a message or a person. To appeal, write through the contact form on the site.

**Events.** The daily race at 17:00 UTC and the weekly hour on Sunday at 16:00 UTC, both entered once as repeating events in the service's own calendar. A season's last day is a third. Nothing else is promised.

**Opening an empty server.** In this order:

1. The owner alone, with the bot posting news and the race call for a week, so that the rooms have a past.
2. Ten to twenty-five people asked one by one: contributors to the repository, people who follow posts on the board, friends who type. One invitation that ends after 25 uses.
3. The owner in the room at the daily race on most days of the trial. This is the part no bot can do.
4. A link on the site only when the measure in section 8 is met.

## 3. The bot, piece by piece

**The one fact that shapes it.** The chat service sends commands, buttons, and forms to an ordinary web address, signed, and expects an answer within three seconds. That fits the account service as it stands: one request for each command. Reading the messages people write is different. It needs a connection held open day and night, which the free plan cannot hold: an object kept awake around the clock would spend most of a day's allowance by itself. So the bot does not read the room, and the plan gains from it: the bot keeps no message because it never sees one.

**What the service does by itself, used before anything is built:** the welcome screen and rule acceptance; announcement rooms that other servers can follow; the calendar of repeating events; automatic rules for spam, set words, and crowds of mentions; slow mode; the least time a newcomer must wait; the pause on invitations during a raid.

| Piece | How it works | Where it runs | When it fails |
|---|---|---|---|
| Release news | The hourly task reads the site's own feed of What's new and posts each new entry once in news, then publishes it to followers | The existing hourly task | The entry is posted the next hour; a marker of the last one posted prevents doubles |
| The daily race's call | Ten minutes before, the race hall's own alarm posts one line in races with a link that seats a person at once, with or without an account; afterward the same message is changed to show the result | The existing alarm | No call that day; the race runs as ever |
| Make a race | A command answers with the link to a new room, made by the same one press the site uses | The command address | The answer says the site could not make a room, and gives the Race page's link |
| Make a competition | The same, for a competition | The command address | The same |
| Bests and results | Posted in races only for a linked person who chose it; a season's close is one post for all | The account service, when a best is kept | Nothing is posted; nothing is lost on the site |
| An idea | A command opens a short form; what is written goes to the owner's desk as a message does. When the owner publishes a post, the bot shows it in board with its link, and changes it as its status changes | The command address, then the desk | The form says it was not sent, and gives the contact page's link |
| A fault | The same form with a second label. A fault of security is sent only through the site | The same | The same |
| A question | A command searches the guide's own index and answers with up to three articles, seen only by the asker | The command address | It gives the guide's link |
| Report | A choice on any message's menu sends that one message to keepers | The command address | The service's own report remains |
| Night | The hourly task slows talk and races to one message a minute through the owner's night | The existing hourly task | The rooms stay at their daytime pace |

**Limits.** Each command is one request of the account's 100,000 a day; at 10,000 members and 2,000 commands a day that is 2 percent. The bot may send the chat service 50 requests a second, far above its need. The answer to a command must leave within three seconds, so a slow lookup first answers "one moment" and fills in within fifteen minutes, which the service allows.

**What is given up by not reading the room:** answering a question nobody asked the bot, counting messages, and rules of the bot's own against spam. The service's automatic rules cover the last; the first two are not wanted.

**The bot's words** are the site's words: written to `plans/copy.md`, kept in one file, with no emoji. The server's own small pictures are the site's gorilla faces.

## 4. Moderation without a staff

- **Automatic rules, set once:** the service's spam filter; its set lists of slurs and sexual words; a block on mentions of more than five people; a list of the site's own for scam phrases and invitations to other servers; the same lists applied to names. Each blocks the message and tells keepers.
- **What they catch:** floods, copied scams, links from newcomers, the plain slur. **What they miss:** cruelty in clean words, a slow quarrel, a picture, anything said in a private message.
- **Newcomers:** ten minutes before a first word, no pictures or links until linked, slow mode at night.
- **A raid:** the service's own alarm pauses invitations and private messages for an hour. The owner's one act is to press it again if it goes on.
- **Appeals:** through the contact form. The owner decides once and does not argue it in the room.
- **Keepers:** none before 300 members. Then two or three adults in different time zones, asked by the owner from people who have been kind there for 60 days. Nobody applies. A keeper can time a person out and remove a message; only the owner bans. Keepers get nothing on the site.
- **Something serious** (a threat, a person in danger, anything sexual about a minor): remove nothing that is evidence, report it to the chat service through its own form, ban, and where a person is in danger, tell the police of that place. The service's guidelines say that it reports the abuse of children to the proper body itself, and that it may act against members who investigate on their own, so nobody in the server does. This is the owner's alone and cannot be handed to a bot.

**The honest hours.** For eight hours of every day nobody is watching. The automatic rules and the night's slow pace hold the room, and what slips past stays until morning. A public chat will, a few times a year, ask for an hour at a bad time. If that is more than the owner will give, the answer is the announcement-only form in section 8.

## 5. Children

- The chat service sets its own least age. Its terms, read December 25, 2026, ask each person to confirm that they are at least 13 and of the least age their own country's law sets, say the service is not made for anyone under 13, and say the service may itself take steps to learn whether a person is old enough. A person under the age of majority needs a parent's agreement to those terms. So some members will be 13 to 17, and the server must be fit for them.
- The server repeats the age in rule 5 and asks nobody's age: finding it out is the service's part.
- Nothing in the server is ever for adults only. The guidelines forbid making sexual content available to anyone under 18 and forbid any place that helps teenagers to date; the automatic rules and rule 2 keep both out.
- **The link may stand** on one page of the site made for it, and that page may be linked from About, What's new, the Race page, the board, and the roadmap.
- **The link must never stand** in a child's place, on a class's or a family's pages, in a lesson, a picture story, or a subject, on the home page, on the typing page, or in the footer's camp, which every page carries. The page joins `src/_data/childAway.js`, so a child's place is turned away from it and every link to it is hidden there.
- The pages for classes say nothing of it, and no teacher is invited to bring a class.
- In the server: a person who says they are under the age is removed, told why, kindly, and reported to the service through its own form. Keepers are adults. The site's place for children is not discussed there as a place to meet them.

## 6. Privacy and the link between accounts

- **Joining needs no account on the site,** and the site learns nothing of who joined.
- **Linking is a choice,** made in three presses: a command in the server gives a link good for ten minutes; the person, signed in on the site, sees the two names and says yes. No password of the chat service passes through the site.
- **At that moment the person picks what shows:** the rank as a role, bests posted in races, season results. All three are shown ticked, and each can be changed later in Settings.
- **Undone from either side,** at once: the row is deleted and the roles are taken off. Deleting the site account does the same.
- The site never shows a person's name on the chat service, and the server shows a site codename only for a linked person who chose it.
- **What the bot keeps:** for a linked person, one row (the account, the chat service's number for the person, three switches, the day). For everyone: the marker of the last news posted, and the numbers of its own posts for a day so that it can change them. No message, no list of members, no record of who ran which command.
- **Unread, and to be read before C1:** the service's policy for bots. The plan assumes it asks for a privacy statement for the bot and for no more to be kept than is needed; the row above is the whole of it.
- **The privacy page would say:** that the community is on another company's service under that company's terms; what linking joins and how to undo it; what the row holds; that an idea or fault sent by command is kept as any message to the owner is.

## 7. The standing rules this touches

Each is laid before the owner. None is bent in this plan.

| Rule | What the server does to it | Recommendation |
|---|---|---|
| The contact form and live chat are the only ways to reach the owner | The founder is present in a third place | **Bend, narrowly.** The server is where typists talk to each other. The owner takes no requests there; the idea and fault commands carry them to the same desk, so one place still holds the answers. The rule gains one sentence saying so |
| The repository names no business | The service's name must appear on one page, on the privacy page, and in the bot's code | **Bend,** as for the gift link: the name only in files listed under a new group in the public-clean terms |
| No free text between people on the site | People write freely, but off the site | **Keep.** Nothing written in the server ever shows on the site, and nothing passes from it except to the owner's desk |
| Handles are generated; the founder's handle is the one typed, never a personal name | On the chat service people choose their names | **Keep.** The owner makes a separate account there under the founder's handle, used for nothing else. It is never written into the repository |
| Giving buys and marks nothing | The chat service lets a person pay it to "boost" a server, and marks that person itself | **Lay before the owner.** The mark cannot be turned off. The plan gives it nothing: no color, no room, no thanks, its notices off, and it is never asked for. The campaign is not announced in the server beyond What's new |
| Every feature starts on, and each can be turned off | A link between accounts cannot start on | **Keep in spirit.** Linking is an act; what it shows starts ticked, with a switch for each |
| Icons are our own only; no other company's logo | A link to a company's service | **Keep.** A new icon of the family for the page's address. The server's picture and banner are the site's own art. The service's terms allow its marks only under its own brand rules, which is one more reason to use none |
| No color emoji anywhere | The service is full of them | **Keep in what is ours:** the bot writes none, and the server's own set is the site's gorilla faces |
| The fewer words on a page, the better; the words ceiling only goes down | One new page, and a paragraph on the privacy page | **One rise,** by exactly what the approved page measures, recorded as earlier rises were |
| The repository speaks only of GuerillaType's own features | The wish for a community began with a look elsewhere | **Keep.** No pushed file says more than that |
| Internal stats and the owner's desk stay private | Keepers see reports | **Keep.** The keepers' room shows reports only; no figure the site does not already publish is ever posted |
| A count shown is computed, and none about people under 10 | The bot posts results | **Keep,** in every bot message |
| A child's place | Section 5 | **Keep,** and add the page to the list |
| Every sentence true in both builds | The page speaks of races | **Keep.** Sentences on races sit inside the accounts condition |
| Answers from a model are named on the privacy page | A question command could ask the model | **Keep it out for now.** The command searches the guide; no question leaves for a model |

## 8. The plan in steps

**Step 0. The owner's first hour, by hand.** The private page gives this as a list to tick, with every setting named. In short: a new account under the founder's handle, with two-step sign-in; a server from no template; community features on; the seven rooms; the roles; the welcome screen and rules; the automatic rules; the least wait of ten minutes; the two repeating events; the bot's application made and its three secrets put into the account service; one invitation of 25 uses.

**C1. The bot speaks.** News from the feed and the daily race's call. One way only; no command address yet. Tested with the clock set, against a second server of the owner's.

**The trial begins** after C1, with the invited few.

**C2. The bot answers.** The command address, with race, competition, question, idea, fault, and report. Tested with signed requests made in the tests, and a refusal of every unsigned one.

**C3. The link between accounts.** The row, the page of two names, the three switches, the roles, bests in races, the privacy page's paragraph.

**C4. The page on the site,** its icon, and its links, only if the measure below is met. The rules in `CLAUDE.md` and `docs/rules.md` change in this commit.

**C5. Keepers' tools and the night's pace,** when the server nears 300.

**Cost.** Nothing in money. On the free plan: a few requests an hour for news, one alarm a day, one request for each command.

**The measure for a link on the site.** After four weeks of trial: at least 15 people, 8 of whom wrote in a given week; the daily race's call answered by 3 or more on most days; no week above 60 minutes of the owner's time.

**The owner's week, once public and under about 500 people.**

| What | Minutes |
|---|---|
| A look at the keepers' room each day (2 minutes, 7 days) | 15 |
| In the room at the daily race, twice | 20 |
| Publishing ideas to the board (already the desk's work) | 5 |
| Appeals and the odd judgment | 5 |
| **A usual week** | **45** |

In the trial, about 30. Past 2,000 people, about 60 with keepers, and without them it cannot be done by one person. The few serious events a year are outside this count.

**What cannot be automated:** judging a report, an appeal, a serious event, choosing keepers, and being there.

**After a month in public, close it or change it if:** fewer than 10 people wrote in the fourth week; more than half of all messages are the bot's; the owner's time passed 90 minutes in two weeks running; or something happened to a young person that the settings could not have stopped. The change short of closing is **announcement-only**: news, races, and board stay, written by the bot alone, and talk and help close. That form asks nothing of anyone and still calls people to the race.

## 9. What is decided, and what waits

The owner, December 25, 2026: "I'll trust you to make all of the correct decisions." So the session settled what it could in the owner's place, as it had advised. What changes a standing rule, and what only the owner can do by hand, still waits.

**Settled, by the session in the owner's place.**

1. **A trial first.** The site's races are still few, and a room needs about ten people who speak. No link stands on the site until the measure in section 8 is met, however long that takes.
2. **A separate account for the founder** on the chat service, under the founder's handle.
3. **A person may link the two accounts,** by choice, in C3 and not in the trial, as section 6 lays out.
4. **The mark the service gives to people who pay it** is given nothing and never asked for.
5. **No keepers until 300 people;** then two or three adults, asked by the owner.
6. **No voice room,** and no question sent to a model.
7. **The server's picture** is the site's mark, ink on paper; its banner is a camp at night in about a dozen flat colors.

**Waiting for the owner.** Nothing that names the service enters the repository, and no code for the bot is joined, until both rules are answered.

1. **May the founder be present in the server, with requests still going only to the desk?** It bends "the contact form and live chat are the only ways to reach the owner." *Recommended:* yes, with one sentence added to the rule.
2. **May the chat service be named in a listed set of files,** as the gift link's service is? *Recommended:* yes. Without it the page cannot say where it leads.
3. **By hand:** read the service's policy and terms for bots; make the account and open the server by the list on the private page; ask the first people.
