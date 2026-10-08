# Ideas

Things that might be worth building, not decided. When one is decided, move it to [TODO.md](TODO.md). Gaps against other typing sites are tracked in [PARITY.md](PARITY.md); the ideas that close them are listed here too.

Every idea must respect the owner's decisions: donations only (no paid tier, no perks for donors), generated handles only and no free text from people that others can see, accounts optional and locking nothing, nothing public by default, and never copying from MonkeyType or any GPL source.

## Racing and competing

- **Real-time races.** Type the same text against others with live cursors, as TypeRacer, TypeGG Quickplay, Nitro Type, 10FastFingers and keybr do. Needs Durable Objects (Workers Paid) or WebSockets. Matchmaking by speed band; bots to fill quiet lobbies, held to the same replay validation as people.
- **Ghost races with no server.** Race a friend's or your own best run replayed from its keystroke log, using the replay and pace-caret code that already exists. Works signed out.
- **Private rooms** for friends or a class, with a code to join.
- **Competitions:** weekly and monthly boards beside the daily one; a quote of the day.
- **More boards:** time 30 and 120, words 10, 25 and 100, quote boards, and boards in other languages once Workers Paid is funded.
- **A weekly XP board**, as MonkeyType has.
- **Performance points:** a rating that rewards scores across many texts, as TypeGG does.

## Learning

- **Classes:** a teacher's view with a class code, assigned lessons, progress reports and printable certificates, as TypingClub, Typing.com and TypeRacer's racetracks offer. Needs accounts and careful privacy for children.
- **Placement test** that suggests where in the 500 lessons to start.
- **One-handed courses** (left or right hand), as TypingClub has.
- **Certificates** for a verified speed (a leaderboard-style replayed run), shareable as an image.

## Content

- More languages (MonkeyType has about 119; 10FastFingers over 40), including right-to-left scripts, Greek, Hindi, Korean and Japanese with an input method.
- More keyboard layouts: BÉPO, Neo, Colemak-DH ISO and others (MonkeyType lists about 197).
- Test modifiers ("funbox" style), written fresh: mirrored text, hidden letters, a word-by-word mode, a typo-only mode.
- OCR for scanned PDFs, so image-only PDFs can be imported.
- Corpus fixes: two books whose sources look mismatched (Penguin Island, John Barleycorn), stray italic tags in two others, a duplicated Turn of the Screw.
- More games: Word Boss variants, Punctuation Storm variants (a code-only pool, a quotes-and-brackets pool).
- Quote submissions graded ranked and unranked by source, as TypeGG does.

## Look and feel

- Theme sharing: publish a saved theme so others can import it, without needing an account.
- A pace-caret colour token, and per-theme caret colours.
- Earned cosmetics (caret trails, sounds, themes) unlocked by play, never by money. Check this against the no-perks rule before doing it.

## Accounts and sync

- Passkeys; Discord and Apple sign-in.
- Cloud backup of imported texts, encrypted in the browser so the server never reads them.
- A public API with keys, for people who build their own dashboards.
- The site's interface in other languages.
- Worker-rendered profile pages instead of a client-rendered shell.
- Replacing Umami with first-party analytics.
