# Everything on by default (23 November 2026)

The owner, 23 November 2026: "I think we should turn on all notifications and all features as default and then let people turn them off as they wish. This way much more users get use of all features." Asked about the rule "Nothing is public by default", the owner chose "Turn those on too": everything starts on, including what shows a person to others, and CLAUDE.md and the privacy page changed to match.

The rule for people who were here before: a switch they set keeps what they set; a switch they never touched takes the new default. Nothing stored is rewritten. How "never touched" is told apart is in the last column of each table, and the cases where it cannot be told are listed at the end.

## Turned on

### In both builds (the profile, or this device)

| Switch | Old default | New default | Where it is kept, and how unset is read |
| --- | --- | --- | --- |
| Summary in words (Stats) | Off | On | `preferences.statsSummary` in the profile. A preference the person changed has a stamp in `preferencesAt` (profiles.js, stampChanges, with or without an account); one without a stamp reads as the new default (profiles.js, `ON_BY_DEFAULT` and `withNewDefaults`, applied in readProfiles). |
| Count passages (Settings, Privacy; accounts build only) | Off | On | `tt:count-passages` on this device: nothing stored reads as on, "0" is the person's off (engine/popular-passages.js, switchOn). It still sends nothing while Count my visits is off, or with Do Not Track or Global Privacy Control. |

### With accounts (the account service, or the device's push switches)

| Switch | Old default | New default | Where it is kept, and how unset is read |
| --- | --- | --- | --- |
| Public page (You, Your public page) | Off | On: the browser publishes the open profile once signed in | `public_profiles` holds the page; `opt_outs` (what = `public_page`, migration 0063) holds a turn-off. GET /me/public answers `off`; the browser publishes with `auto: true` (sync/publish.js, startByDefault), which the service refuses once the person turned the page off, from any device. KEY_PUBLIC in localStorage gains `off`. |
| Show on my page: library, achievements, favorites, endurance, leaderboard places | Off (best runs and activity were on) | All on | `preferences.publicShow` in the profile; a part the profile does not hold reads as `SHOW_DEFAULT` (engine/public-summary.js). |
| Show my rating | Off | On | `opt_outs` (`rating`); `rating_public`, where a row meant on, is no longer read. A public page shows a rating only once there is a rated text that season. |
| Share with friends (the friends feed) | Off (its three kinds were on) | On | `feed_prefs`; `prefs_written` (what = `feed`) marks a row written since. In a row written before, `share` still at 0 reads as on. The browser's own copy (`gt:feed-share`) sends events when it has no record. |
| People your friends know | Off | On | `opt_outs` (`known`); `friends_known`, where a row meant on, is no longer read. |
| Post my runs to the boards (Account, and More on the leaderboards; 24 November 2026) | No switch: runs posted themselves | On | `opt_outs` (`boards`); POST /lb/submit refuses every run while it is off (reason `posting_off`), and the weekly hour's ticket is refused. The browser keeps a copy (`gt:lb-post`, lb/posting.js). |
| Weekly leagues | Off until joined | On: everyone with a ranked run the week before is placed each Monday | `opt_outs` (`leagues`); Leave deletes the league rows and records it, Join removes it. `league_members` is made at the Monday placing (lb/leagues.ts). |
| Group league (per group, its maker's switch) | Off until the maker turned it on | On for every group; placed from 5 members | `group_league`: no row now means on; a row with `on_now = 0` is the maker's off. `first_at = ''` marks a group turned off before it was ever big enough to enter, so its name is not final. |
| Show me in Discover (Settings, Privacy, and Discover; 28 November 2026) | No such switch | On | `opt_outs` (`discover`); no row means shown. GET and PUT /friends/discover/pref. A person who turned it off has a row; nobody else needs one. |
| List my open duels (Settings, Privacy; 28 November 2026) | Open duels were not listed anywhere | On | `opt_outs` (`open_duels_listed`); no row means listed. A single duel taken off the list has a row in `open_duel_unlisted` (migration 0075). GET and PUT /duels/listing. |
| Field Post, What can reach you: Duels, Runs from friends, Reactions (and phrases), Suggestions from friends, Starred boards reset | Off | On | `inbox_prefs`; `prefs_written` (what = `inbox`) marks a row written since. In a row written before, a switch still at its old default of off reads as on; Race dispatches and Posts you follow, which started on, keep any off. |
| Field Post: Race dispatches, Posts you follow, Field reports | On | On (unchanged) | As before. |
| Notifications, Tell me about: Reactions and runs, Board news | Off | On | `push_devices.kinds` (JSON), with social/push-rules.js `GROUPS` as the default for a group a device never chose. A device that turned notifications on before keeps the switches it saved then. |
| Notifications, the other four groups and the owner's own | On | On (unchanged) | As before. |
| Get these on this device (the Field Post's offer) | Shown only once a dispatch had arrived | Shown whenever this device has notifications off, until Turn on or Not now (30 days) | pages/inbox-page.js. The browser asks for permission only when Turn on is pressed, never on page load. |

## Left as they were, and why

| Switch or setting | Default | Why it stays |
| --- | --- | --- |
| Your rival (Find me a rival) | Off | Another branch (task/rival-always) makes it on by default; its files were left alone here, and the privacy page's rival paragraph is that branch's to change. |
| Device notifications themselves | Off until the browser allows them | A browser's permission cannot be granted by a site. Every kind starts on once it is allowed, and the offer is easy to find (above). |
| Submit on a ranked run, Tell after a race, Make a link (progress link), invites, duels, study partners, books together, open duels, teams, families and classes | Pressed on purpose | Each is an action a person takes once, not a switch that hides a feature. |
| Handicap and Best of three on a new duel, a bracket's handicap | Off | Rules of one match, chosen when it is made, like a test modifier. |
| Review and thanks boxes on the contact page | Unticked | They allow a person's own words to be published; consent to publish free text is never a default (scripts/check-contact.mjs). |
| Share without my name | Off (a shared run names you) | Already the shown-by-default side. |
| Count my visits, ghosts on the daily text, field reports, Show my line on People like you, the gorilla and fireworks on a new best, the caps lock warning | On | Already on. |
| Daily goal and Teasing remarks | Off | Turned on at first, then put back: each adds a line to the results card, and with them the fullest card (a quote's Repeat) no longer fits a 360 by 640 phone's first screen (scripts/check-results-card.mjs, A, B, J and K), and the goal adds a line under every test, the home page's included. The quiet standard (plans/quiet.md) is the owner's too; turning them on needs the card made shorter first. `ON_BY_DEFAULT` takes one line each when the owner wants them. |
| Break reminder | Off | It interrupts the results card in the middle of practice; a reminder nobody chose is the nagging the site avoids. |
| Spoken words, Buzz on a mistake, sound, background sound | Off | Sound and speech are look-and-feel and accessibility choices, and a page that speaks or plays on its own is unwelcome. |
| A new picture behind the page each day | On, unless a picture, None, or a random picture was chosen | The owner, December 23, 2026: "On, unless one is chosen", and "Every page but the test": the typing test, the games, and the races stay plain until a picture is chosen (plans/background-pictures.md). |
| On-screen keyboard, typing keyboard, ticker of your last keys, live speed and accuracy, pace cursor, text and cursor looks, the results card's extra numbers, decimals, theme and background choices | As before | Look and feel, not features that hide themselves; the quiet redesign (plans/quiet.md) keeps the page calm. |
| Results in the console | Off | It hides the results card; on, it would take a feature away. |
| Test modifiers, typing test rules, repeat quotes, auto-advance, quick restart | Off | They change how a run is typed or scored, so they are a person's choice of test, not a feature to discover. |
| Public page when signed out, and the build without accounts | Nothing published | There is no account to publish for. |

## Where "never touched" cannot be told

- An inbox or feed switch that someone turned on and then off again before 23 November 2026 reads as on, since its row holds the same 0 as one never touched. Anyone who sets it after the change keeps their choice.
- Show my rating, People your friends know, the weekly leagues: a person who turned one on and then off before the change left no row, the same as someone who never touched it, so it reads as on.
- The public page: a person who withdrew their page before the change left no row, so the browser publishes it again the next time they are signed in. This is the one case where someone's earlier choice to hide something can be undone. If the owner wants those people kept private, a one-line migration that adds an `opt_outs` row (`public_page`) for every account without a public page, made before 23 November 2026, would do it, at the cost of leaving every other existing account's page off too.
- Show on my page: a profile that saved its parts before the change holds false for the parts it left off, and those stay off. The Account card wrote every part at once, so an untouched part cannot be told from a chosen one; the safer reading keeps them off.
- A device that turned notifications on before the change saved all six groups then, so its Reactions and runs and Board news stay off until turned on in Settings.
