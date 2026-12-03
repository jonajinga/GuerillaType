# Ideas

Things that might be worth building, not decided. When one is decided, move it to [TODO.md](TODO.md). Gaps against other typing sites are tracked in [PARITY.md](PARITY.md); the ideas that close them are listed here too.

Every idea must respect the owner's decisions: free, with no payments of any kind and every feature for everyone, generated handles only and no free text from people that others can see, accounts optional and locking nothing, nothing public by default, and never copying from another typing site or any GPL source.

## Racing and competing

- **Real-time races.** Type the same text against others with live cursors, as several racing and typing sites do. Needs Durable Objects (Workers Paid) or WebSockets. Matchmaking by speed band; bots to fill quiet lobbies, held to the same replay validation as people.
- **Ghost races with no server.** Race a friend's or your own best run replayed from its keystroke log, using the replay and pace-caret code that already exists. Works signed out.
- **Private rooms** for friends or a class, with a code to join.
- **Competitions:** weekly and monthly boards beside the daily one; a quote of the day.
- **More boards:** time 30 and 120, words 10, 25 and 100, quote boards, and boards in other languages once the site moves to Workers Paid.
- **A weekly XP board**, as some typing tests have.
- **Performance points:** a rating that rewards scores across many texts, as competitive quote sites have.

## Learning

- **Classes:** a teacher's view with a class code, assigned lessons, progress reports and printable certificates, as school typing curricula and some racing sites offer. Needs accounts and careful privacy for children.
- **Placement test** that suggests where in the 500 lessons to start.
- **One-handed courses** (left or right hand), as some school curricula have.
- **Certificates** for a verified speed (a leaderboard-style replayed run), shareable as an image.

## Content

- More languages (the largest typing tests have over 100), including right-to-left scripts, Greek, Hindi, Korean and Japanese with an input method.
- More keyboard layouts: BÉPO, Neo, Colemak-DH ISO and others (the longest list elsewhere has about 197).
- More test modifiers, written fresh: mirrored text, hidden letters, a word-by-word mode, a typo-only mode.
- OCR for scanned PDFs, so image-only PDFs can be imported.
- Corpus fixes: two books whose sources look mismatched (Penguin Island, John Barleycorn), stray italic tags in two others, a duplicated Turn of the Screw.
- More games: Word Boss variants, Punctuation Storm variants (a code-only pool, a quotes-and-brackets pool).
- Quote submissions graded ranked and unranked by source, as competitive quote sites do.

## Look and feel

- Theme sharing: publish a saved theme so others can import it, without needing an account.
- A pace-caret colour token, and per-theme caret colours.
- Earned cosmetics (caret trails, sounds, themes) unlocked by play. Check this against the rule that every feature is there for everyone before doing it.

## Accounts and sync

- Passkeys; Discord and Apple sign-in.
- Cloud backup of imported texts, encrypted in the browser so the server never reads them.
- A public API with keys, for people who build their own dashboards.
- The site's interface in other languages.
- Worker-rendered profile pages instead of a client-rendered shell.
- Replacing Umami with first-party analytics.

## Giveaways

- **A monthly giveaway of game keys** (owner, December 3, 2026, saved for later). Entries are earned by typing, never bought: for example one entry for each day the daily goal is met that month. The winner is drawn at random by a method anyone can check (the draw's seed published before the month closes), shown by codename only, with a switch to stay off the list. The key reaches the winner privately on the site, in the Field Post, revealed only to them, with a date to claim it by before it is drawn again. Needs official rules (who may enter, age, where it is void), keys that work in every region, and games suited to every age who may win. The storefront and the games are named only in data the owner adds from the desk, never in the repository, as partner keyboards are.
  - **Qualifying (owner, December 3, 2026):** a qualifying day is at least 10 minutes of active typing in one day (the Service measure: gaps count a second at most, runs at 85% accuracy or better). One entry a qualifying day; at least 5 qualifying days to enter; at most 20 entries a person; one entry list an account, the account at least 14 days old by the draw; the month in UTC. Keys come as gift links where the game offers one, checked for region locks, all-ages games only.
  - **Unclaimed (owner, December 3, 2026: 30 days to claim):** reminders in the Field Post and by push on days 1, 14 and 25; after 30 days the key is drawn again from the same month's entries, the first winner left out; after two unclaimed redraws it joins next month's draw as a second prize.
  - **Bringing people in:** a public giveaway page (this month's prize, the entries so far, a countdown, last month's winner by codename); a line on the results card ("This run made today a qualifying day: 3 entries this month"); and for a visitor without an account, qualifying days already typed this month in the browser count once they sign in, so the giveaway is a reason to make an account.
