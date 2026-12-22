# The board, messages, the roadmap and What's new (releases 42 and 46 to 50)

Written 15 November 2026 from the owner's release order (TODO.md, section 00, tiers 6 and 7). Nothing here is built yet. Each release that adds a page, a sheet or a section starts with a design board for the owner; the decisions the owner made on 15 November 2026 are marked.

## Rules every release keeps

- The contact form stays the only way to reach the owner. No email address appears on the site.
- Every name is a generated handle. No uploads. No free text from one person reaches another unless the owner has read and published it.
- No feature lets a stranger reach a person. Strangers may appear only as a generated handle or as "Someone," and can send nothing.
- Each feature that shows a person to others starts on, and turns off in one step (owner, 23 November 2026; it was "nothing is public by default").
- A count shown to visitors is computed from the data. Counts about people are never shown under 10. The one exception is a post's votes and follows, shown from 1 (owner, 21 November 2026, release 92), since a vote on an idea says nothing about a person; the asks through the contact form stay at 10.
- Nothing about a person's own texts ever leaves the device.
- Every sentence is true with accounts on and off. A feature that needs an account says so, and the rest of the page still works without one.
- The quiet standard (plans/quiet.md, section 3): 44 px targets, no text under 12 px, at most two levels, one primary action, no sheet opened from another sheet, no new tab in the phone's bottom bar, and the calm gate passed. A ceiling may rise only by exactly what the release's own approved content measures, each raise recorded in plans/boards.md (owner, 15 November 2026). Mobile first, with the same components reflowed on tablet and computer.
- The privacy page describes every new thing that leaves the browser, in the same release.
- Each release adds a public changelog entry (from release 42 on) and a `CHANGELOG.md` entry, and has a gate that proves its rules, added to `release-check`.

Sizes: **S** half a day, **M** a day or two, **L** several days.

## 42. A public changelog (S)

**What it gives.** A page, What's new, that lists every change a visitor would notice, newest first, in plain words.

**How it works.**

- The public entries are their own files in the repository, one Markdown file per release in a new folder (for example `src/changelog/`), built by Eleventy. `CHANGELOG.md` stays as the project's private notes, since it mixes visitor news with by-hand steps and internals.
- Write public entries for the releases already live, from release 1 on, in the site's voice, leaving out anything behind the scenes. Each entry has a date, a title and a few short lines. Labels (Lessons, Library, Stats, Games, Settings and so on) are shared with the board (release 47), and the page filters by them, and by New, Better and Fixed.
- From now on, every release adds its public entry in the same commit as the change. Add this to CLAUDE.md under "Where the work stands."
- A link to What's new sits in the footer and in the guide. A small "New" mark on the link, for a visitor who has not opened the page since the latest entry, is optional and kept on the device.
- An RSS feed of the entries, so people can follow without an account.

**Needs.** Nothing. No account.

**Gate.** Every release since 1 has an entry; entries pass `npm run voice` and `npm run public-clean`; no entry mentions a secret, a by-hand step or a service setting (a list of banned terms in the gate); the redirects are gone; the feed is valid.

**Decided (owner, 15 November 2026).** The page is called What's new, at `/changelog/`. The four `/roadmap` and `/changelog` redirects in `src/_redirects` go: the `/changelog` pair in this release, the `/roadmap` pair in release 49, so neither address is ever a dead page.

## How the leading feedback services compare, and what this site does instead

| What they offer | Here |
|---|---|
| A board of posts, with categories | Yes: Ideas, Problems, and Things to type. |
| Public comments under each post | **No.** Only the owner's response and the owner's updates. A sender can add to their own message privately. |
| Votes | Yes, one per account, counts only. |
| Status (under review, planned, in progress, complete) | Yes: Under review, Planned, Building, Live, Not planned. |
| A public roadmap | Yes (release 49). |
| A changelog, linked to the posts it closes | Yes (releases 42 and 47). |
| Status updates by email | **No email.** An inbox notice to the sender and to everyone who voted or follows the post. |
| Merging duplicates | Yes, by the owner; votes combine. |
| Similar posts shown while writing | Yes, on the contact form, as the guide's answers are shown today. |
| Tags and labels, filters | Yes, set by the owner, shared with the changelog. |
| Prioritization and scoring | Yes, in the owner's own view, private. |
| Internal comments | Yes, as the owner's private notes. |
| Pinned responses | Yes: the owner's response sits at the top of each post. |
| Date estimates | Optional and rough, set by the owner: "this month" or "this season." |
| Scheduled releases | Not needed: main goes live on push. |
| Vote on behalf of a customer | A count only: "Also asked for through the contact form by 3 people." |
| Identifying users | The owner sees a signed-in sender's handle. Nobody else does. |
| Private boards | Problems about security or privacy never leave the owner's view. |
| User segments by payment | **No.** The site has no payments and keeps no segments. |
| Branding and custom domains | Not needed. The board is part of the site. |

## 46. Messages kept on the site (L)

**What it gives.** A message sent through the contact form stays with the sender, exactly as sent. The owner reads it and replies on the site, and the reply appears beside the message. No email is needed in either direction.

**Read first.** `src/contact.njk`, `src/assets/js/pages/contact-boot.js`, `src/_data/reviews.js`, `src/_data/thanks_notes.js`, the inbox (`workers/api/migrations/0014_inbox.sql`) and the privacy page.

**How it works.**

- The form sends to the account service (`workers/api`) in place of the outside form service. A new table holds each message: its kind (problem, idea, something to type, review, thanks, question, other), its fields as sent, a reference such as M-4821, the account it came from if the sender was signed in, the time, and a status (open, answered, closed). Leave out IP addresses, and store nothing about the browser.
- **Signed in:** the message appears under You, then Messages, with every reply.
- **Signed out:** the browser keeps a private key for the message, as share links keep a deletion token today, and shows the message under You, then Messages, on that device. The page also offers a private link to the message, to keep or bookmark, and says plainly that clearing the browser loses it unless the link is kept. Signing in later offers to add the device's messages to the account.
- **The owner's desk:** a page only the owner can open, at an address that is not linked from the site and is never in the sitemap. The Worker knows the owner by an account number set as a Worker secret (`OWNER_ACCOUNT`), so no name or address is written in the repository. The desk lists messages, newest first, with filters by kind and status. The owner reads, replies, closes and deletes.
- A reply creates an inbox notice for a signed-in sender and marks the message as answered for a signed-out one. The sender can answer back in the same thread. A thread holds at most a set number of messages, so it cannot become a chat.
- The owner is told of new messages by one mail a day, or at once, sent by the Worker through the sign-in mail service to an address kept only as a Worker secret (`OWNER_ALERT_TO`).
- Reviews and thanks keep their publish box. The owner publishes them from the desk instead of editing `reviews.js` and `thanks_notes.js` by hand, and the build reads the published ones from the Worker.
- The email field leaves the form, with its hint "Only if you want a reply."
- Spam: a hidden field that people never fill, a daily limit per account and per browser, and a Cloudflare rate-limiting rule on the form's address, as the short links recommend.

**Keeping and deleting.** A closed thread is deleted after a set time. The sender can delete a thread at any time; Delete account deletes every thread. A signed-out sender's thread is deleted after a set time without visits.

**Needs.** The inbox (release 35). No account to send.

**Gate.** A message round-trips with every field; only the sender and the owner can read it; the desk refuses everyone but the owner; a signed-out sender reads it only with the key; deletion removes it at once; nothing in the form asks for an email address; the privacy page describes it.

**Decided (owner, 15 November 2026).** A closed thread is kept 180 days, and a signed-out thread 180 days without visits. The owner is told of each new message at once. The form has a spam challenge from the start, beside the hidden field, the daily limits and the rate-limiting rule.

**Deploy order.** The live site runs with accounts off, so from this release the contact form depends on the Worker in both builds. The form keeps today's form service as its fallback until the owner has deployed the Worker and confirmed that a message reaches the desk; a later commit then removes the old service and its settings.

**Built (16 November 2026, `task/46-messages`, not yet live).** As the board answered (plans/boards.md, "Release 46"); the owner's steps by hand are in TODO.md, section 00, item 46.

## 47. The board (L)

**What it gives.** A public page where anyone can read the ideas, problems and requests for things to type that the owner has published, with each one's status and the owner's response.

**How it works.**

- From any message on the desk, the owner presses Publish to board. He writes the post's title and a short summary in his own words, or keeps the sender's words if the sender ticked a new box: "You may publish this on the board." The post never shows who sent it. The owner can also write a post of his own, with no message behind it, for work he plans himself.
- Three boards: Ideas, Problems, and Things to type. The owner adds labels, the same as the changelog's.
- Each post shows its title, summary, status, labels and the owner's response at the top. The owner can add dated updates under it.
- Statuses: Under review, Planned, Building, Live and Not planned. Not planned always comes with a reason. A post set to Live links to its changelog entry.
- The page lists posts by Top (votes), New and Status, and filters by board, label and status. Search finds posts by their words.
- The message stays linked to its post, so the sender sees "Published as: Word lists for Welsh" in their thread, and every later status change.
- A post that touches security or privacy can never be published.

**Needs.** Releases 42 and 46.

**Gate.** Nothing is public until published; no post shows a sender; a security problem cannot be published; filters, sorting and search return the right posts; the calm gate holds.

**Decided (owner, 15 November 2026).** The board lives under You, as Ideas and problems, with links from the contact page, the guide and the roadmap.

**Built (16 November 2026, `task/47-board`, not yet live).** As the board answered (plans/boards.md, "Release 47"); the roadmap's link comes with release 49. The owner's steps by hand are in TODO.md, section 00, item 47.

## 48. Votes, following and merging (M)

**What it gives.** People with an account vote for the posts they want and follow posts to hear when they change. The owner merges duplicates.

**How it works.**

- One vote per account per post, from an account at least a day old, as for ranked runs. A vote can be taken back. Only counts are shown, never voters.
- Following a post sends an inbox notice when its status changes or the owner adds an update. Voting follows a post; it can be turned off per post. The sender of the original message always hears.
- The owner can add a count of people who asked for the same thing through the contact form. It shows apart from votes: "Also asked for through the contact form by 3 people."
- The owner merges one post into another. Votes and followers combine, each account counted once, and the old post's address leads to the new one.

**Needs.** Releases 46 and 47, and the inbox (release 35).

**Gate.** One vote per account; counts are correct after a merge; no voter is ever shown; notices go only to followers whose switch is on.

**Built (16 November 2026, `task/48-votes`, not yet live).** As the board answered (plans/boards.md, "Release 48": every recommendation). Vote, Follow and Most votes are in the build with accounts; the count of asks shows in both. The owner's steps by hand are in TODO.md, section 00, item 48.

## 49. A public roadmap (M)

**What it gives.** A page, Roadmap, that shows what is planned, what is being built, and what went live lately, so visitors can see where the site is going.

**How it works.**

- Three groups: Planned, Building, and Live lately (the last 60 days). On a phone they are one list with a choice of group at the top; on a tablet or computer the same groups sit side by side. Each item shows its title, labels, votes and any rough estimate, and opens its board post.
- The roadmap shows board posts only. The owner puts his own planned work on it by writing a post of his own on the desk (release 47). TODO.md stays private: it holds by-hand steps and internals.
- Live items link to their changelog entries. The changelog links back to the roadmap.
- The page reads the posts from the account service when it opens, and the build keeps a copy from the last deploy, so the page still shows something offline and in the build with accounts off. It says when its copy was made if the service cannot be reached. A build that cannot reach the service carries on with the copy it has, and never fails for it.

**Needs.** Releases 42, 47 and 48.

**Gate.** Only published posts appear; each group holds the right statuses; the page works from the build's copy when the service is down; the layout is the same components on phone, tablet and computer; the calm gate holds.

**Built (16 November 2026, `task/49-roadmap`, not yet live).** As the board answered (plans/boards.md, "Release 49"): three short lists, one under another on a phone and side by side from a tablet up, in place of the plan's choice of group (49.1 A). No rough estimate shows yet: it comes with release 50.

## 50. Similar posts while writing, and the owner's priorities (M)

**What it gives.** While someone writes an idea or a problem on the contact form, posts like it appear, so they can vote for one instead of writing it again. The owner gets a private view for deciding what to build next.

**How it works.**

- The contact form already shows the guide's answers while someone writes a question. The same matching shows up to five published posts while someone writes an idea, a problem or a request for something to type, with Vote and Follow beside each.
- The owner's view, on the desk only, sorts posts by votes, by contact-form asks, by age and by the owner's own rough size (small, medium, large). Each post can carry private notes, which only the owner sees.
- An optional rough estimate for a post ("this month," "this season") shows on the board and the roadmap when the owner sets one.

**Needs.** Releases 47 and 48.

**Gate.** Similar posts appear only from published posts; private notes never leave the desk; estimates show only when set.

**Built (16 November 2026, `task/50-similar`, not yet live).** As the board answered (plans/boards.md, "Release 50": every recommendation): one Vote per row, the matching in the browser against the build's copy, five topics, "Expected this month." or "Expected by the end of December.", and a passed estimate that stops showing and is marked on the desk. The owner's steps by hand are in TODO.md, section 00, item 50.
