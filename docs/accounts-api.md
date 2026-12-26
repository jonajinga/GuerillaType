# The account service

GuerillaType has optional accounts. The service behind them is a Cloudflare Worker in `workers/api/`. It keeps its data in a D1 database and keeps sync blobs in an R2 bucket. It answers at `api.guerillatype.com`. The site works without it: a build without `GT_ACCOUNTS=1` has no account markup, and asks the service only for messages (the contact form, reviews and the thanks wall); a build without `GT_API_ORIGIN` asks it nothing at all. Every feature stays open to a visitor who never signs in.

## Signing in

A person signs in with Google, with GitHub, with an emailed link, or with a passkey. Every account starts from an email address the person has proved. The service keeps the address and the provider's id, and nothing else the provider offers. It then makes a session: an opaque token, stored as a hash, sent to the browser in a first-party `HttpOnly` cookie (`__Host-gt_session`, `SameSite=Lax`) that lasts 30 days by default. Signing out ends the session at once. The person's handle is generated, never typed, and can be rerolled.

## How a request is checked

- **Origin.** The service answers cross-origin requests only for an exact list of origins: the site's own, plus any in `EXTRA_ORIGINS`. A request that changes something and has no bearer token must carry one of them in its `Origin` header, or it gets 403.
- **Rate limits.** Routes limit by account, or by client network when nobody is signed in. Sign-in routes allow 20 requests a minute per network. Sync allows 60 a minute per account. Past a limit the answer is 429.
- **Size.** Bodies are counted as they arrive and refused with 413 past the limit for that route.
- **Errors.** Every error is JSON, `{ error, message }`, and the message says what to do next.
- **The owner's desk.** Routes under `/desk/` answer 404 to everyone but the owner's account.

## Routes

The table is made from the code by `node scripts/accounts-api-doc.mjs`, and `npm run accounts-api` fails when it is out of date. Do not edit it by hand. Where a path has a `:name`, that segment is a value.

To run the service on your own machine, read `workers/api/README.md`.

<!-- routes:start -->

### Health and sign-in

| Method | Path | What it does |
|---|---|---|
| DELETE | `/auth/account` | Erases the account and everything stored for it. |
| GET | `/auth/callback/:provider` | Where the provider sends the person back. Checks the state, exchanges the code, sets the session cookie, and redirects to the site. |
| GET | `/auth/callback/email` | The page the emailed link opens. It shows a button and changes nothing. |
| POST | `/auth/email` | Mails a one-use sign-in link, once the check that a person is asking passes. Answers the same for every address. With only, the link makes no account. |
| POST | `/auth/email/verify` | That page's button. Claims the link, sets the session cookie, and redirects to the site. |
| POST | `/auth/handle/reroll` | Gives the account a new generated handle. Handles are never typed. |
| GET | `/auth/login` | Starts a Google or GitHub sign-in. Signs the state, sets its nonce cookie, and redirects to the provider. With only=1, makes no account. |
| POST | `/auth/logout` | Ends this session. Safe to repeat. |
| POST | `/auth/logout-all` | Ends every session of the account. |
| GET | `/auth/me` | The signed-in account: handle, sign-in methods, and when the session ends. 401 when signed out. |
| POST | `/auth/passkey` | Checks the passkey's answer and sets the session cookie. |
| POST | `/auth/passkey/options` | A signed challenge for signing in with a passkey. |
| GET | `/auth/passkeys` | The account's passkeys: name, when added, and when last used. |
| POST | `/auth/passkeys` | Keeps the passkey the browser just made. Ten at most. |
| DELETE | `/auth/passkeys/:id` | Removes one passkey. |
| POST | `/auth/passkeys/options` | A signed challenge for adding a passkey. Signed in. |
| GET | `/auth/place` | The places put away in this browser, and how each account could come back. |
| POST | `/auth/place/away` | Puts this sign-in's place away: its session ends, and the place waits for its owner. |
| POST | `/auth/place/mail` | Mails a link to the address of an account put away in this browser. |
| PUT | `/auth/place/numbers` | Keeps the hash of the secret made from this browser's six numbers. Signed in. |
| POST | `/auth/place/open` | Opens a place with the secret, five tries, or with nothing once its owner has let it in. |
| GET | `/auth/places` | Where the account is put away. Signed in. |
| POST | `/auth/places/end` | Forgets a place put away. That browser keeps it closed, and takes only a sign-in that proves who it is. |
| POST | `/auth/places/let-in` | Lets one of those computers open the place, for a quarter of an hour. |
| GET | `/health` | Answers `{ ok: true }`. Liveness check. |

### Sync

| Method | Path | What it does |
|---|---|---|
| GET | `/sync` | The manifest: which profile copies the account holds, which profiles were deleted, and the account's revision. Answers `{ unchanged: true }` when `rev` is current. |
| DELETE | `/sync/:profileId` | Forgets a profile on every device and records that it was forgotten. |
| PUT | `/sync/:profileId` | Writes this device's copy of a profile. 409 when the profile was deleted, unless `resurrect=1`. |
| GET | `/sync/:profileId/:deviceId` | Reads one device's copy of a profile. |
| DELETE | `/sync/:profileId/replays/:runId` | Removes a kept replay, because a better run replaced it. |
| GET | `/sync/:profileId/replays/:runId` | Reads a kept replay. |
| PUT | `/sync/:profileId/replays/:runId` | Keeps the replay of one best run. |
| PUT | `/sync/account` | Writes this device's copy of what the account keeps beside its profiles. |
| GET | `/sync/account/:deviceId` | Reads one device's copy of that. |
| DELETE | `/sync/texts/:textId` | Removes a kept text, because it was deleted or grew too large. |
| GET | `/sync/texts/:textId` | Reads one kept text. |
| PUT | `/sync/texts/:textId` | Keeps the words of one of the person's own texts. |

### Your account and public profile

| Method | Path | What it does |
|---|---|---|
| GET | `/honors/me` | The seasonal honors the account has earned, and whether they show publicly. |
| PUT | `/honors/public` | Turns the public display of honors on or off. |
| GET | `/me/badges` | The badges the account holds, with the day each was granted. |
| PUT | `/me/body` | Sets the body of the account's character, or clears it. Only a value the site's own reader accepts is kept. |
| PUT | `/me/flag` | Sets the country flag shown beside the codename, or clears it. |
| PUT | `/me/picture` | Sets the account's picture, or clears it. |
| DELETE | `/me/public` | Withdraws the public profile. |
| GET | `/me/public` | Whether the public profile is on, and which profile it shows. |
| PUT | `/me/public` | Publishes a profile summary. The summary is checked and cut to size. |
| PUT | `/me/rank` | Folds the rank a browser has kept into the account's. |
| PUT | `/me/worn` | me/worn { worn: [ids] } -> { worn }. |
| GET | `/ribbons/rarity` | How many people hold each ribbon. |
| GET | `/u/:handle` | A public profile by handle: summary, badges, rank and more. 404 unless the profile is on. Cached for a minute. |

### Leaderboards, ratings and Service

| Method | Path | What it does |
|---|---|---|
| GET | `/lb/:board` | The top entries of one board, and the caller's own place when signed in. Public and cached for a minute when signed out. |
| GET | `/lb/:board/proof/:handle` | An entry's stored keystroke log, seed and text. |
| GET | `/lb/:board/spread` | How a board's entries spread across speeds. |
| GET | `/lb/find` | One person's place on a board, with the two places above and the two below. |
| GET | `/lb/flags` | The Flags board: each flag flown by someone with a rating, with how many people and their average. |
| GET | `/lb/flags/:cc` | The people who fly one flag, by rating. |
| GET | `/lb/games/:board` | One game board. |
| GET | `/lb/games/golf-daily/camps` | Today's Typing Golf course in each of your camps: every member's strokes over par, or none yet. |
| GET | `/lb/games/hub` | Every game board at once: its count and its leader. |
| POST | `/lb/games/submit` | Sends a game run's log. The service replays it and ranks the score. |
| POST | `/lb/games/ticket` | Starts a ranked game run and returns its signed ticket. |
| GET | `/lb/hour` | The hour board: its state, its text, and its results. |
| GET | `/lb/hub` | Every test's board in one language at once: its count and its leader. |
| GET | `/lb/improved` | The most improved board of the week. |
| DELETE | `/lb/me` | Removes all of the account's entries and proofs from every board. |
| GET | `/lb/mine` | The account's entries on every board, in the period each board is on. |
| GET | `/lb/posting` | Whether Post my runs to the boards is on. |
| PUT | `/lb/posting` | Turns Post my runs to the boards on or off. |
| POST | `/lb/report` | Reports a leaderboard entry, a race or duel run, or a public page. Ten a day. |
| GET | `/lb/sequences/:board` | One sequence board. |
| GET | `/lb/sequences/hub` | Every sequence board at once: its count and its leader. |
| POST | `/lb/sequences/submit` | Sends a sequence run's log for replay and ranking. |
| POST | `/lb/sequences/ticket` | Starts a sequence run and returns its signed ticket. |
| GET | `/lb/skill` | The skill board, by language and layout. |
| GET | `/lb/stars` | The boards the account has starred. |
| PUT | `/lb/stars` | Replaces the starred boards. Twelve at most. |
| POST | `/lb/submit` | Sends a ranked run's keystroke log. The service replays it, compares the claimed numbers, and ranks it. |
| POST | `/lb/ticket` | Starts a ranked run. Returns a signed, single-use ticket that fixes the text. |
| GET | `/lb/time-typed` | The board of time typed. |
| GET | `/leagues` | The leagues: the public table, or the caller's own when signed in. |
| PUT | `/leagues` | Turns the caller's league play on or off. |
| GET | `/rating` | The season's rating board. |
| GET | `/rating/me` | The caller's rating, points and place for a season. |
| GET | `/rating/of` | The ratings of the people named, for a race's lobby and results. Anyone who hides theirs is left out. |
| PUT | `/rating/public` | Turns the rating's public listing on or off. |
| GET | `/service` | The Service board for a week or a day. |
| POST | `/service/run` | Posts one run's active time for the Service effort board. The service works out the points itself. |

### Site totals

| Method | Path | What it does |
|---|---|---|
| GET | `/totals` | Site totals for a day, week, month, year, all time, or a range of days. |
| GET | `/totals/book` | The site's book: the season's progress. |
| POST | `/totals/event` | Adds one event to the quiet ticker. |
| POST | `/totals/passages` | Counts a typed passage of a book. |
| GET | `/totals/passages/:book` | A book's popular passages. |
| GET | `/totals/pb` | The day's personal bests. |
| DELETE | `/totals/profile/:profileId` | Removes them. |
| PUT | `/totals/profile/:profileId` | Keeps the facts a profile shares for those totals. |
| GET | `/totals/profiles` | Totals from synced profiles, for People like you. |
| POST | `/totals/run` | Counts one finished run in the site's totals. No account. |
| GET | `/totals/text/:key` | The typical typist of one site text. |
| GET | `/totals/ticker` | The ticker's events. The same for everyone. |
| GET | `/totals/words/:lang` | The words everyone misses in one language. |

### Friends, blocks and pairs

| Method | Path | What it does |
|---|---|---|
| GET | `/blocks` | The handles the account has blocked. |
| DELETE | `/blocks/:handle` | Unblocks a person. Earlier follows do not come back. |
| POST | `/blocks/:handle` | Blocks a person. Hides their entries and removes follows both ways. |
| GET | `/feed` | Friends' events, newest first, with the account's sharing choices. |
| POST | `/feed` | Posts one of the person's own events. |
| DELETE | `/feed/:id` | Deletes one of the person's own events. |
| PUT | `/feed/prefs` | Sets which kinds of event the person shares. |
| GET | `/friends` | The people the account follows and the people who follow it. |
| DELETE | `/friends/:handle` | Unfollows a person. Safe to repeat. |
| POST | `/friends/:handle` | Follows a person. A hundred at most. |
| POST | `/friends/:handle/ask` | One press of Add friend, or of Accept. |
| POST | `/friends/:handle/decline` | Declines a friend request. |
| GET | `/friends/discover` | People the account might type with, each with a reason. |
| GET | `/friends/discover/pref` | Whether Discover is on. |
| PUT | `/friends/discover/pref` | Turns Discover on or off. |
| DELETE | `/friends/invite` | Cancels the invite code. |
| GET | `/friends/invite` | The account's friend invite code, if it has one. |
| POST | `/friends/invite` | Makes a friend invite code. |
| GET | `/friends/invite/:code` | Whose code it is. Public, so a signed-out visitor can see who invites them. |
| POST | `/friends/invite/:code` | Accepts an invite. |
| GET | `/friends/invite/:code/preview` | The handle a link preview of an invite shows. |
| GET | `/friends/known` | People your friends know. |
| PUT | `/friends/known` | Turns that list on or off. |
| GET | `/friends/state` | The friend state of a list of handles. |
| GET | `/partner` | The study partner, and any asks. |
| POST | `/partner` | Asks a friend to be study partners, or accepts their ask. |
| DELETE | `/partner/:handle` | Ends the pair, declines an ask, or takes an ask back. |
| PUT | `/partner/day` | Tells the service which day the device typed on. |
| GET | `/rival` | The account's rival pairing. |
| PUT | `/rival` | Turns rival pairing on or off. |
| PUT | `/rival/day` | Tells the service which day the device typed on. |
| DELETE | `/rival/pair` | Ends the pairing and pairs each person again. |
| GET | `/shared-achievements` | The achievements earned together with each friend. |
| GET | `/suggest` | The friends the account may suggest a practice to, and how many suggestions are left today. |
| POST | `/suggest` | Suggests a practice to a friend. |
| GET | `/teams` | The team standings and the account's team. |
| DELETE | `/teams/me` | Leaves the team. |
| PUT | `/teams/me` | Joins a team by bandana color, or any team. |
| GET | `/together` | The books the account is typing together with friends. |
| POST | `/together` | Asks a friend to type a book together. |
| DELETE | `/together/:id` | Leaves, declines or takes back a shared book. |
| POST | `/together/:id/join` | The friend who was asked joins. |
| PUT | `/together/progress` | Reports how far the person has typed in a shared book. |

### Inbox and notifications

| Method | Path | What it does |
|---|---|---|
| GET | `/inbox` | The account's notices, newest first, with its notice switches. |
| DELETE | `/inbox/:id` | Deletes one notice. |
| POST | `/inbox/:id/reply` | Sends a phrase back on a notice. |
| GET | `/inbox/count` | The unseen count, and how many groups the account is in. |
| POST | `/inbox/phrase` | Sends a short phrase to a friend. |
| PUT | `/inbox/prefs` | Sets which kinds of notice the account receives. |
| POST | `/inbox/race` | Tells a person how a race against their shared run went. |
| POST | `/inbox/seen` | Marks every notice seen. |
| DELETE | `/push/subscription` | Turns notifications off for this device. |
| GET | `/push/subscription` | This device's notification settings and the public key a browser needs to subscribe. |
| PUT | `/push/subscription` | Turns notifications on for this device and sets what it receives. |

### Duels

| Method | Path | What it does |
|---|---|---|
| POST | `/duels` | Starts a duel with a friend. The run just typed is the first run. |
| GET | `/duels/:id` | One duel, for either of its two people. |
| POST | `/duels/:id/accept` | Accepts a duel. |
| POST | `/duels/:id/decline` | Declines a duel. |
| POST | `/duels/:id/rematch` | Asks for a rematch. |
| GET | `/duels/:id/replay` | The two runs of a finished duel, to play back together. |
| POST | `/duels/:id/run` | Sends the account's run for a duel. |
| GET | `/duels/average` | The average speed the service would record for the account now. |
| GET | `/duels/daily` | Today's daily duel for the account. |
| GET | `/duels/daily/ghost` | The opponent's kept run, for the second cursor. |
| POST | `/duels/daily/run` | Sends the account's run for the daily duel. |
| GET | `/duels/daily/sharing` | Whether others may duel the account's daily run. |
| PUT | `/duels/daily/sharing` | Turns that on or off. |
| GET | `/duels/listing` | Whether the account's open duels are listed. |
| PUT | `/duels/listing` | Turns listing on or off. |
| GET | `/duels/open` | The public list of open duels. |
| POST | `/duels/open` | Makes an open duel anyone with the link can take. |
| GET | `/duels/open/:code` | One open duel. |
| GET | `/duels/open/:code/ghost` | The maker's run, for the second cursor. |
| PUT | `/duels/open/:code/listed` | Lists or unlists an open duel. Its maker only. |
| POST | `/duels/open/:code/pass` | Turns a challenger's run into their own open duel on the same text. |
| GET | `/duels/open/:code/preview` | What a link preview of an open duel shows. |
| POST | `/duels/open/:code/rematch` | Asks the other person for a rematch on a fresh text. |
| GET | `/duels/open/:code/replay` | The maker's run and a challenger's, to play back together. |
| POST | `/duels/open/:code/run` | Sends a run for an open duel. |
| GET | `/duels/open/by/:handle` | One person's open duels. |
| GET | `/duels/record` | The account's duel record against each person, newest first. |
| GET | `/duels/record/:handle` | The record with one person, and the last ten results. |
| GET | `/duels/recording` | Whether the duel record is kept. |
| PUT | `/duels/recording` | Turns the duel record on or off. |
| GET | `/duels/rematches` | Whether rematch asks are on. |
| PUT | `/duels/rematches` | Turns rematch asks on or off. |
| POST | `/duels/standing` | Sends a personal-best run as the account's standing duel for that test length. |
| GET | `/duels/standing/switch` | Whether standing duels are on. |
| PUT | `/duels/standing/switch` | Turns standing duels on or off. Off deletes them. |
| GET | `/duels/waiting` | Duels with friends that are open and not yet typed. |

### Competitions

| Method | Path | What it does |
|---|---|---|
| POST | `/comp` | Makes a competition: five quotes for a day, with a code to send. |
| POST | `/comp/:code/guest-run` | Takes a guest's finished run in a competition, with its keystrokes, and returns the place. |
| POST | `/comp/:code/guest-ticket` | Gives a guest a ticket and a text for one run in a competition. |
| POST | `/comp/:code/leave` | Takes the person out of a competition. |
| POST | `/comp/guest-make` | Makes a competition for a person who is not signed in, under a codename made for the visit, and returns its code. |

### Golf matches

| Method | Path | What it does |
|---|---|---|
| GET | `/golf` | Lists the golf matches a person made or has a round in. |
| POST | `/golf` | Makes a golf match for seven days, with a code to send. |
| POST | `/golf/:code/ask` | Tells a friend of a golf match. |
| POST | `/golf/:code/card` | Takes a finished round with its keystrokes, plays it again, and returns the match. |
| POST | `/golf/:code/leave` | Takes a person's round out of a golf match. |
| POST | `/golf/:code/see` | Shows a golf match to a guest who has a round in it. |
| POST | `/golf/:code/start` | Gives the holes of a golf match for a person's one round. |

### Live races

| Method | Path | What it does |
|---|---|---|
| POST | `/live/again/:id` | Races again with the same people after a room has closed. |
| GET | `/live/challenge-switch` | Whether anyone may challenge the account. |
| PUT | `/live/challenge-switch` | Turns that on or off. |
| GET | `/live/daily` | Today's daily race. |
| GET | `/live/daily-switch` | Whether the daily race reminder is on. |
| PUT | `/live/daily-switch` | Turns it on or off. |
| POST | `/live/guest` | A guest token, so a person without an account can join a race. |
| POST | `/live/guest-make` | Makes a race of eight for a person who is not signed in, under a codename made for the visit, and returns its code. |
| POST | `/live/guest-race` | A race against recordings for someone who is not signed in. Keeps a day's count and nothing else. |
| POST | `/live/guest-race/run` | Replays that race's run and answers its place. |
| GET | `/live/mine` | Your averages over your last races, and how many you raced today. |
| GET | `/live/names-switch` | Whether the codename shows on others' result cards. |
| PUT | `/live/names-switch` | Turns that on or off. |
| POST | `/live/now` | Race now: finds or makes a race. |
| GET | `/live/now/:id` | The recordings behind a Race now room. |
| GET | `/live/now/:id/track` | live/now/<code>/track. |
| POST | `/live/now/:id/wait` | Waits longer for someone to join. |
| GET | `/live/online` | Who is online now to race. |
| GET | `/live/online-switch` | Whether the account shows as online. |
| PUT | `/live/online-switch` | Turns that on or off. |
| GET | `/live/online/:id` | Whether one person is online, and whether the caller may ask them to race. |
| GET | `/live/open` | The lobby's open races. |
| GET | `/live/open-switch` | Whether the account's races are open by default. |
| PUT | `/live/open-switch` | Turns that on or off. |
| POST | `/live/past/:id` | Races a past race. |
| POST | `/live/race` | Makes the room for a duel's code. Signed in, and only the duel's maker. |
| GET | `/live/race/:id` | The room's public facts, or the room's socket when asked as a WebSocket. |
| POST | `/live/race/:id/ask` | The maker asks a friend to race now. |
| PUT | `/live/race/:id/board` | The maker sets the race's length, before its first start. |
| GET | `/live/race/:id/open` | Whether the room is open to anyone. |
| PUT | `/live/race/:id/open` | Opens or closes the room to anyone. |
| POST | `/live/race/:id/run` | Sends a run. The service replays it, then tells the room. |
| GET | `/live/recent` | Races to watch. |
| POST | `/live/record` | A ranked text and the fastest posted run on it that the asker may race, for Typing Race. Keeps a visitor's count for the day and nothing else. |
| GET | `/live/replay-switch` | Whether others may replay the account's races. |
| PUT | `/live/replay-switch` | Turns that on or off. |
| GET | `/live/replay/:id` | A finished race, to play back. |
| GET | `/live/status` | Answers yes when live races are on. Every live route answers 404 when they are off. |
| GET | `/live/today` | Today's count and any race on now. |
| GET | `/live/visitors-switch` | Whether visitors may race the account's posted runs. |
| PUT | `/live/visitors-switch` | Turns that on or off. |
| GET | `/live/watch` | Whether others may watch the account's races. |
| PUT | `/live/watch` | Turns that on or off. |

### Camps (groups)

| Method | Path | What it does |
|---|---|---|
| GET | `/bracket-matches/:id` | One bracket match, for its two people. |
| POST | `/bracket-matches/:id/run` | Sends a run for a bracket match. |
| POST | `/brackets/:id/leave` | Leaves a bracket. The opponent goes through. |
| GET | `/group-races/:id` | One group race, for a member of its camp. |
| POST | `/group-races/:id/run` | Sends a run for a group race. |
| GET | `/groups` | The camps the account is in, with members, invitations, and this week's totals. |
| POST | `/groups` | Makes a camp, with its maker in it. |
| DELETE | `/groups/:id` | Leaves a camp. Its maker passes it on with `?pass=1`, or closes it when nobody else is in it. |
| DELETE | `/groups/:id/boss` | Stops the boss and deletes this week's damage. |
| GET | `/groups/:id/boss` | The camp's weekly boss. |
| POST | `/groups/:id/boss` | Starts a boss for the camp, at once. |
| GET | `/groups/:id/bracket` | The camp's bracket, under way or latest. |
| POST | `/groups/:id/bracket` | Starts a bracket for the camp. |
| PUT | `/groups/:id/color` | Sets the camp's banner color. |
| POST | `/groups/:id/invite` | Invites a friend to the camp. |
| POST | `/groups/:id/join` | An invited friend joins. |
| PUT | `/groups/:id/league` | Turns the camp's league play on or off. |
| DELETE | `/groups/:id/members/:handle` | Removes a member or takes back an invitation. |
| POST | `/groups/:id/name` | Renames a camp. |
| POST | `/groups/:id/race` | Starts a group race. The camp's maker only. |
| DELETE | `/groups/:id/reading` | Stops the camp's open reading and deletes its progress. |
| POST | `/groups/:id/reading` | Starts a reading of a book for the camp. |
| GET | `/groups/:id/relay` | The camp's relay, under way or latest. |
| POST | `/groups/:id/relay` | Starts a relay for the camp. |
| PUT | `/groups/counting` | Turns Count me in camp totals on or off. |
| GET | `/groups/league` | The camp league table. |
| GET | `/groups/races` | The group race of each camp the account is in. |
| PUT | `/groups/reading/progress` | Reports how far the person has typed in a book. |
| GET | `/groups/readings` | The open readings of each camp the account is in. |
| PUT | `/groups/time` | Reports the time the person typed this week, for camp totals. |
| GET | `/relays/:id` | One relay, with whose turn it is. |
| POST | `/relays/:id/leave` | Leaves a relay. The next member takes any part not yet typed. |
| POST | `/relays/:id/run` | Sends a run for the person's part of a relay. |

### Classes and families

| Method | Path | What it does |
|---|---|---|
| GET | `/classes` | The teacher's classes. |
| POST | `/classes` | Makes a class. Signed in, as a teacher. |
| DELETE | `/classes/:id` | Closes a class and deletes it. |
| GET | `/classes/:id` | One class with its pupils' summaries. Its teacher only. |
| POST | `/classes/:id/name` | Renames a class. |
| DELETE | `/classes/:id/pupils/:pupil` | Removes a pupil. |
| DELETE | `/classes/:id/work` | Clears the class's work. |
| PUT | `/classes/:id/work` | Sets the class's work. |
| POST | `/classes/find` | Looks a class up by its code. No account. |
| POST | `/classes/join` | A pupil joins with the code. No account. Returns the pupil's key. |
| GET | `/families` | The families the account made or is in. |
| POST | `/families` | Makes a family. Signed in, as an adult in the household. |
| DELETE | `/families/:id` | Closes a family. |
| GET | `/families/:id` | One family with its members' summaries. |
| POST | `/families/:id/code` | Makes a new join code. |
| PUT | `/families/:id/goal` | Sets the weekly goal in minutes. |
| DELETE | `/families/:id/me` | A signed-in member leaves. |
| PUT | `/families/:id/me` | A signed-in member sends their summary. |
| DELETE | `/families/:id/members/:member` | Removes a member. |
| DELETE | `/families/:id/work` | Clears the family's work. |
| PUT | `/families/:id/work` | Sets the family's work. |
| POST | `/families/find` | Looks a family up by its code. |
| POST | `/families/join` | Joins with a code, signed in or with a key for a young child. |
| DELETE | `/family-members/me` | A child leaves. |
| PUT | `/family-members/me` | A child's browser sends their summary. Needs their key. |
| POST | `/join/find` | Says whether a code is a class's or a family's, and its name. No account. |
| DELETE | `/pupils/me` | A pupil leaves. Their row is deleted. |
| PUT | `/pupils/me` | A pupil's browser sends the pupil's summary. Needs the pupil's key. |

### Gifts, gift exchanges and wishlists

| Method | Path | What it does |
|---|---|---|
| GET | `/exchanges` | The gift exchanges you are in or asked to, newest first, 20 at most, without those called off or over for a month. |
| POST | `/exchanges` | Starts a gift exchange among friends, with the most a present may cost and the day it opens. |
| GET | `/exchanges/:id` | One gift exchange, as you may see it. |
| POST | `/exchanges/:id/draw` | Draws the names now, for whoever started the exchange. |
| POST | `/exchanges/:id/give` | Chooses the present you give, or another in its place. |
| POST | `/exchanges/:id/join` | Joins a gift exchange you were asked to. |
| POST | `/exchanges/:id/leave` | Declines an invitation, or leaves before the exchange opens. |
| GET | `/gifts` | The gifts the account gave and got, the newest 100 of each. A secret one is left out until it is opened; until then it waits in the inbox. |
| POST | `/gifts` | Gives a friend a thing, from your own items or bought from the Shop. |
| POST | `/gifts/:id/guess` | Your one guess at which friend gave a secret gift. |
| POST | `/gifts/:id/name` | Shows your name on a secret gift you gave. |
| POST | `/gifts/:id/open` | Opens a present, which then joins your items. |
| POST | `/gifts/:id/thanks` | Says thank you, once, to whoever gave it. |
| GET | `/gifts/friends` | The friends you may give to, those who wish for the thing first, with the reason when one cannot be given it now. |
| GET | `/wishlist` | Your wishlist, and whether it shows on your public page. |
| PUT | `/wishlist` | Saves the whole list, in its order. |
| GET | `/wishlist/counts` | How many people wish for each thing, once enough do. Anyone may read it, and it names no one. |
| POST | `/wishlist/shown` | Shows or hides the list on your public page. |
| POST | `/wishlist/tell` | Turns on or off being told when a thing on your list is listed in Trades. |

### Trading Post and keyboards

| Method | Path | What it does |
|---|---|---|
| GET | `/keyboards/partners` | The partner keyboards on sale. Public. |
| GET | `/keyboards/shelf` | The keyboards on the shelf, newest first, each read from its maker's public page. Anyone may read it. |
| GET | `/trade` | The Trading Post as the account sees it: coins, items, listings, offers and trades. |
| POST | `/trade/add` | Adds, once, the count of a profile that joined the account after its ledger had started. |
| POST | `/trade/buy` | Buys an item from the Supply Depot with coins. |
| POST | `/trade/earn` | Credits coins for missions and achievements earned. |
| GET | `/trade/listings` | The open listings that anyone may see, for a reader who is not signed in: each thing and what is wanted for it. No one is named. |
| POST | `/trade/listings` | Lists an item for trade. |
| POST | `/trade/listings/:id/offer` | Makes an offer on a listing. |
| POST | `/trade/listings/:id/price` | trade/listings/:id/price { want: { coins } } -> the view. |
| POST | `/trade/listings/:id/withdraw` | Withdraws a listing. |
| POST | `/trade/offers/:id/accept` | Accepts an offer. |
| POST | `/trade/offers/:id/counter` | Answers an offer with a counter-offer. |
| POST | `/trade/offers/:id/decline` | Declines an offer. |
| POST | `/trade/quarters` | Buys a quarters item with coins. |
| POST | `/trade/sell` | Sells an item back for coins. |
| POST | `/trade/start` | Starts the account's coin ledger from what the browser holds. |

### Messages

| Method | Path | What it does |
|---|---|---|
| GET | `/messages` | The signed-in sender's messages, newest first. |
| POST | `/messages` | Sends a message through the contact form. |
| DELETE | `/messages/:id` | Deletes a message the sender wrote. |
| POST | `/messages/:id/open` | Opens a message and marks the owner's reply read. |
| POST | `/messages/:id/reply` | The sender answers in their own thread. |
| POST | `/messages/claim` | Moves the messages a browser sent signed out to the account. |
| POST | `/messages/read` | Reads the messages a browser holds keys for, signed in or not. |
| GET | `/published` | The reviews and thanks the owner chose to publish. Public. |

### Requests board

| Method | Path | What it does |
|---|---|---|
| GET | `/board` | The requests board: every post, newest first, with its updates. Public. |
| GET | `/board/:n` | One post. |
| PUT | `/board/:n/follow` | Follows or unfollows a post. |
| GET | `/board/:n/me` | The caller's own vote and follow on a post. |
| DELETE | `/board/:n/vote` | Takes the vote back. |
| POST | `/board/:n/vote` | Votes for a post. |

### Votes

| Method | Path | What it does |
|---|---|---|
| GET | `/votes` | The vote now open, with its result once closed. Public. |
| POST | `/votes/:id` | Casts a vote. |
| GET | `/votes/me` | Whether the caller has voted on it, and the result once they have. |

### Ask the guide, the coach and the founder

| Method | Path | What it does |
|---|---|---|
| POST | `/coach/ask` | Asks the coach. Answers with steps and practice buttons. |
| POST | `/help/ask` | Asks the guide a question. Answers from the site's own pages, with links. |
| GET | `/help/chat` | A WebSocket: the hub to hear the founder come and go, or one conversation's room. |
| POST | `/help/chat/delete` | Deletes a conversation the visitor started. |
| POST | `/help/chat/start` | Starts a chat with the founder, while the founder is here. |
| GET | `/help/presence` | Whether the guide can answer, and whether the founder is here. |

### Progress links

| Method | Path | What it does |
|---|---|---|
| GET | `/progress` | How long a progress link lasts. |
| POST | `/progress` | Makes a private progress link. No account. Returns the code and the key. |
| DELETE | `/progress/:code` | Withdraws the link at once. Needs the key. |
| GET | `/progress/:code` | Reads a link's snapshot. 404 once withdrawn or expired. |
| PUT | `/progress/:code` | Updates the snapshot. Needs the key. |

### Yearly campaign

| Method | Path | What it does |
|---|---|---|
| POST | `/support/letter` | Puts the campaign's letter in the caller's inbox, once each year. |
| GET | `/support/state` | The yearly campaign's state: auto, open or closed. Public. |

### The owner's desk

| Method | Path | What it does |
|---|---|---|
| DELETE | `/desk/badges` | desk/badges { handle, badge } -> { badges, known } |
| GET | `/desk/badges` | desk/badges -> { badges: [{ handle, badge, givenAt }], known: [id] } |
| POST | `/desk/badges` | desk/badges { handle, badge } -> { badges, known } |
| GET | `/desk/board` | Every requests-board post, with private notes. |
| POST | `/desk/board` | Makes a post. |
| DELETE | `/desk/board/:n` | Deletes a post with its updates. |
| GET | `/desk/board/:n` | One post. |
| PUT | `/desk/board/:n` | Edits a post. |
| DELETE | `/desk/board/:n/archive` | Brings it back. |
| POST | `/desk/board/:n/archive` | Archives a post. |
| POST | `/desk/board/:n/asks` | Records that a message asked for this post. |
| DELETE | `/desk/board/:n/asks/:id` | Removes that record. |
| POST | `/desk/board/:n/merge` | Merges a post into another. |
| PUT | `/desk/board/:n/plan` | Sets a post's size, notes and estimate. |
| POST | `/desk/board/:n/updates` | Adds a dated update to a post. |
| GET | `/desk/chat` | The founder's chat conversations, or one conversation's messages. |
| POST | `/desk/chat/block` | Blocks a visitor from chat. |
| POST | `/desk/chat/end` | Ends a conversation. |
| PUT | `/desk/chat/handle` | Sets the handle the founder shows in chat. |
| POST | `/desk/chat/say` | Says something in a conversation. |
| POST | `/desk/chat/seen` | Marks a conversation seen. |
| GET | `/desk/chat/socket` | A WebSocket to the chat hub, as the founder. |
| POST | `/desk/chat/unblock` | Unblocks a visitor. |
| GET | `/desk/count` | The number of new threads. |
| GET | `/desk/insights` | Counts and the newest handles. |
| GET | `/desk/keyboard-shelf` | Whose keyboards are on the shelf, and whether each shows now. |
| POST | `/desk/keyboard-shelf` | Puts a codename's keyboard on the shelf. |
| POST | `/desk/keyboard-shelf/remove` | Takes a codename's keyboard off the shelf. |
| GET | `/desk/messages` | Every message thread, with counts. |
| DELETE | `/desk/messages/:id` | Deletes a thread. |
| GET | `/desk/messages/:id` | One thread. |
| DELETE | `/desk/messages/:id/archive` | Brings a thread back from the archive. |
| POST | `/desk/messages/:id/archive` | Archives a thread. |
| POST | `/desk/messages/:id/close` | Closes a thread. |
| DELETE | `/desk/messages/:id/publish` | Takes it down. |
| POST | `/desk/messages/:id/publish` | Publishes a review or thanks the sender allowed. |
| POST | `/desk/messages/:id/reply` | Replies to a thread. |
| POST | `/desk/messages/:id/security` | Marks a thread as about security or privacy. |
| GET | `/desk/partner-keyboards` | Every partner keyboard, retired ones included. |
| POST | `/desk/partner-keyboards` | Adds a partner keyboard from its definition. |
| PUT | `/desk/partner-keyboards/:id` | Replaces a keyboard's definition. |
| POST | `/desk/partner-keyboards/:id/restore` | Puts it back on sale. |
| POST | `/desk/partner-keyboards/:id/retire` | Retires a keyboard from sale. |
| GET | `/desk/planner` | Draft posts for the next days, with saved edits. |
| PUT | `/desk/planner/:day` | Saves an edit to a day's draft. |
| DELETE | `/desk/planner/:day/posted` | Unmarks it. |
| POST | `/desk/planner/:day/posted` | Marks a day posted. |
| GET | `/desk/reports` | Lists the runs people reported. |
| POST | `/desk/reports` | Decides a reported run. |
| GET | `/desk/review` | Runs held for review. |
| POST | `/desk/review/:id` | Clears a held run onto the boards, or removes it. |
| GET | `/desk/review/:id/proof` | A held run's proof, to watch. |
| GET | `/desk/support` | The campaign state, for the owner. |
| PUT | `/desk/support` | Sets the campaign state. |
| GET | `/desk/test-coins` | Coins granted for testing. |
| POST | `/desk/test-coins` | Grants test coins to a handle. |
| POST | `/desk/test-coins/remove` | Removes a grant. |

<!-- routes:end -->
