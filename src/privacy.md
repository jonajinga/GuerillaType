---
layout: layouts/article.njk
title: "Privacy"
description: "What GuerillaType keeps, where it keeps it, and what it counts. No account needed, no cookies for tracking, and nothing that follows you from site to site."
---

## Privacy at a glance

- {% if site.accounts.enabled %}Accounts are optional. Signed out, there is no signup, no email collection, and nothing stored about you anywhere. Signing in stores an email address, a generated handle, and what your account keeps: the picture you chose, your profiles, your word lists and your texts; see [If you sign in](#if-you-sign-in).{% else %}No accounts. No signup. No email collection.{% endif %}
- {% if site.accounts.enabled %}No cookies for tracking, ever. Signed in, one first-party cookie holds your session and nothing else; signed out, there are none, apart from the few minutes a Google or GitHub sign-in is in progress.{% else %}No cookies for tracking, sessions, or anything else.{% endif %}
- No third-party trackers (no Google Analytics, Facebook Pixel, Hotjar, Segment).
- {% if site.accounts.enabled %}Signed out, nothing leaves your device unless you press Share, make a progress link, look up a Wikipedia article (the Wikipedia modifier looks one up for you), or choose a background picture from another site's address, apart from the anonymous requests for the [site totals](#site-totals), a ranked board's spread of speeds, a quote's board and today's daily board. Signed in, your profiles, word lists and texts also go to your own account, so your other devices can have them, and a ranked run goes to a leaderboard only if you press Submit. Nothing reaches another person's inbox unless you send it.{% else %}Nothing leaves your device unless you press Share, look up a Wikipedia article (the Wikipedia modifier looks one up for you), or choose a background picture from another site's address.{% endif %} The one thing running in the background is cookieless page-view analytics, and it never carries what you typed. Settings, under Privacy, turns it off for your device.

## What stays on your device

<details class="article-more"><summary>What is kept, and where</summary>

All of it:

- Profiles, settings, runs, daily activity, your texts and your word lists.
- Per-key and per-bigram timing data used by the adaptive engine.
- Your letter practice: for each language and keyboard layout, the letters you have unlocked and each letter's recent speed and accuracy.
- Theme preference, keyboard layout selection.
- The search, filters and sort you last chose on the lists of challenges, drills, lessons, word lists, quotes, poems, idioms, parables, stories and speeches.
- The keys that can delete the short links this browser made, if it made any.
{%- if site.accounts.enabled %}
- The key that can update or withdraw a progress link this browser made, one for each profile, if it made any.{% endif %}
- The Mastodon server you share to, if you gave one.
- Your pins, and Recent: the last five things you started.
{%- if site.accounts.enabled %}
- Whether Share without my name is on.{% endif %}
- Whether a background sound was playing when you left a page, and where it was, kept for this tab only, in its `sessionStorage`, so the next page can go on from the same spot.
- The Wikipedia articles you opened, so you can read and type them offline (see [Wikipedia articles](#wikipedia-articles)).

This is in your browser's `localStorage` under keys prefixed `tt:`. Open dev tools → Application → Local Storage to see it. Clearing browser storage clears it.

**Your background picture.** A picture you choose from your device in Settings → Look → Background is made smaller in your browser and kept in its IndexedDB storage, in a database named `gt-own-picture`, one per profile. Your browser shows it from there; it is never uploaded{% if site.accounts.enabled %}, never synced to your account{% endif %}, and never in a backup, a settings file, a preset or a share link. Its file name and any data the file carried, such as where a photo was taken, are not kept. Delete your picture, deleting the profile, or Delete everything in Settings deletes it.

**Your word lists.** The words you put in a list under Your texts are kept in this browser's `localStorage`{% if site.accounts.enabled %}, and signed in, in your own account too, so every device you sign in on has them{% else %} and nowhere else{% endif %}. A saved run on one keeps only the list's random id, never its words, and the analytics hear only that a run was on a list of your own. A run you choose to share carries the words in its link, after the `#`, which your browser does not send to this site.

**Highlights and notes.** The passages you highlight and the notes you write are kept in this browser's IndexedDB storage, in a database named `gt-highlights`, one set per profile. {% if site.accounts.enabled %}Signed in, they also go to your own account with the rest of the profile, so your other devices have them, apart from those on a text of yours kept on this device only. {% endif %}Nobody else can see them. They are never in a share link, a link preview, a public profile or the analytics. They are in the backup file Export JSON saves, and deleting the profile, or Delete everything, deletes them.

{% if site.accounts.enabled %}Signed in, a copy of each profile is kept in your account too, so that another device you sign in on can have it, unless you keep that profile on this device only, under You → Account. So are your word lists, the keys that delete your short links, the keystroke replay of each personal best, and your texts, up to 100,000 characters each and 1,000,000 in all. A text past that stays on this device, and Your texts marks it On this device only. Three things never go: the keystroke replays of other runs, the words you mistype in a text of your own, and your background picture. They stay on the device they were made on. So do Recent, the last five things you started, and a pin of one of your own texts.{% endif %}

</details>

<h2 id="wikipedia-articles">Wikipedia articles</h2>

<details class="article-more"><summary>How an article is fetched and kept</summary>

When you search Wikipedia here, open today's featured article or open an article, your browser asks this site, and this site asks Wikipedia. Wikipedia sees this site's request, not your address, your browser, your cookies or anything else about you: nothing from your request is passed on. This site keeps no record of who asked for what.

**The copy in Cloudflare's cache.** A copy of each answer from Wikipedia is kept in Cloudflare's cache, filed under the words searched, the article's number or the version's number, and nothing about who asked, so the next person who asks gets the copy: a search for a day, which version of an article is the newest for an hour, a version's text and its picture for 30 days, and each for up to a week more when Wikipedia cannot be reached. Cloudflare's standard edge logs record the request as they record any other page on the site. Your browser keeps none of these answers in its own cache.

**What stays on this device.** The articles you open are kept in your browser's IndexedDB storage, in a database named `gt-wikipedia`, so you can read and type them offline and the version you started on stays the same. Recent articles, on the [Wikipedia](/wikipedia/) page, has a Delete for each, and Delete everything in Settings deletes them all. Your profile keeps the list of articles you opened, with each one's title, the version you read and how many paragraphs each of its pages has (for the figure of how far you typed), your place in each and its read mark, as it keeps a book's; that list is in your backup file like the rest of the profile.{% if site.accounts.enabled %} Signed in, it goes to your own account with the rest of the profile, as a book's place does. The text of the articles does not, apart from the words you highlight in them.{% endif %}

**Analytics.** Search words and the names of articles never reach the analytics. A run of an article is counted as a run of "wikipedia", without its name, no word of it is reported as a most-missed word, and the reader and the practice page leave the article's name out of the page title the analytics script reads.

**Pictures.** An article's lead picture is shown only when its license allows it, and it comes through this site too, so Wikimedia's picture servers never see your address either.

</details>

<h2 id="sharing-a-result-or-a-page">Sharing a result or a page</h2>

<details class="article-more"><summary>What a link carries</summary>

{% if site.accounts.enabled %}Signed out, pressing Share and making a progress link are the only ways anything about your typing leaves this device, apart from the anonymous requests for the [site totals](#site-totals), a ranked board's spread of speeds, a quote's board and today's daily board, which carry nothing you typed but, for a timed or word test, one word of the site's own list. Signed in, sync is the other way, and it goes only to your own account. The inbox's Tell, Send to a friend, a duel, and a group race send a run only when you use them (see The inbox, under If you sign in), and your friends see a personal best, a book finished or an achievement only after you turn on Share with friends (see The friends feed), and a rival sees your speed this week and whether you typed today only after you turn on Find me a rival (see A rival).{% else %}Pressing Share is the only way anything about your typing leaves this device.{% endif %} Nothing is shared until you press it, and what gets built is a link.

**What the link carries where a server can see it.** Numbers: wpm, raw wpm, accuracy, consistency, duration, and character counts, and for a words test how many words it had. Then the mode, the word list, the keyboard layout, whether the run was a personal best, whether a challenge was cleared, the date, your picture if you chose one, {% if site.accounts.enabled %}your handle when you share signed in, {% endif %}a version number for the link format, and a public content id saying which quote, book page, poem, idiom, parable, lesson, challenge or drill you typed, or for a Wikipedia article its number, the version and the page of it.{% if site.accounts.enabled %}{% endif %} That is everything the site puts before the `#`. It never carries the text you typed, the title of one of your texts, or your keystrokes.

{% if site.accounts.enabled %}**Your name and your picture.** Signed in, a run you share names you by default: its link carries your handle and your picture, and the page it opens shows them, with Follow. To share without your name, turn on Share without my name on the share sheet; it stays on in this browser until you turn it off, and the link then carries your picture alone. Signed out, a run carries your picture, if you chose one, and no name. A short link keeps the handle and the picture beside it, and leaves out a picture shared without a name. When a run you open names someone, the page asks the account service, without a cookie, whether they have a public page, and links their handle to it only then.{% else %}**Your picture.** A run you share carries your picture, if you chose one, and no name, and the page it opens shows it. A short link leaves the picture out.{% endif %}

**What travels after the `#`.** When the text is not something this site already has (one of your own texts, or the random words of a timed or word-count test), the words ride in the fragment, the part of a link after `#`. So does the keystroke replay, when a run has one, and so do the eight practice settings the run used: stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, lazy mode, strict space, quick end. Without them the same keystrokes replay into a different screen. Browsers never send that part to this site: it goes to the share page and is decoded there, in the browser of whoever opened it. The one exception is a short link, below, which Share makes by sending the run to this site itself. The fragment travels with the link, though, so it reaches whoever you send the link to, and whatever service carries it on the way. Which is the other half of the point: anyone holding the link can read everything in it. A share link is public. Treat it that way.

**A short link, for a run of a public text.** When you share a run of something public, such as a word list, a quote, a lesson, a book page, a Wikipedia article, a drill or a challenge, Share may ask this site to keep the run so that its link can be short: guerillatype.com/s/ and ten letters and digits. To make one, your browser sends this site everything the long link carries, the part after the `#` included: the numbers, the words of a timed or word-count test, the keystroke replay, and the practice settings. The site keeps exactly that for a year, and then deletes it. Nothing {% if site.accounts.enabled %}else {% endif %}kept with it says who made it: no account, no IP address, no name. Anyone with the short link can open the run, as with the long one; it is listed nowhere, and nobody can find it without the link. When a short link cannot be made, Share uses the long link instead.

**Deleting a short link.** When this browser makes a short link, it keeps a key that can delete it, in `localStorage`{% if site.accounts.enabled %}, and signed in in your own account too, so any device you sign in on can delete it{% else %} and nowhere else{% endif %}. Delete this link, in the share sheet after you share, or beside the run on the stats page, deletes the run from this site at once; for about a minute after, a copy can still open in other parts of Cloudflare's network. Clear this browser's storage and the key goes with it{% if site.accounts.enabled %}, unless your account has it{% endif %}: the link then lasts out its year.

**Which buttons carry your words.** Not all of them do. Share on a run (on a computer it copies the link, and on a phone it opens your system's share sheet), Copy link, Telegram, Text message, and email get the whole link, fragment included, or the run's short link when Share made one, because those go to a person who has to be able to read what you typed. X, Bluesky, Mastodon, Threads, LinkedIn, Reddit, Facebook, and WhatsApp get a link with nothing after the `#`: the numbers and the public content id, and none of your words.

**The preview image.** The card that X, Slack or iMessage shows is a file written when the site is built. There is one per public quote, idiom, parable, poem, book, lesson, challenge, and drill, plus a grid of result cards covering every whole number of wpm up to 200, one card for anything faster, each crossed with an accuracy band. A short link shows the same card as its long link. Nothing is drawn per visitor, so no server has to receive your run in order to paint a picture of it. Cloudflare's standard edge logs record the request for a share link the same way they record the request for any other page on the site.

**Analytics and the share page.** The page a share link opens loads no analytics at all, so nothing about a shared result is counted or reported. Everywhere else on this site, the analytics script is told to record a page's address without its query and without the part after the `#`. Analytics never hear a short link or its code.

**A video of a run.** Under More ways to share, the sheet can make a video of a run: the typing at the speed it was typed, sped up only for a run longer than 20 seconds so the video stays short, with the speed shown on it, then the result. Your browser draws it from the replay in the link, and nothing is sent anywhere to make it. It goes only where you send the file.

**Typing a shared test.** On the share page, Type this test lets you type the same text against the sharer's run, shown as a second, fainter cursor. Your run is saved to your profile as your own, like any other run, and never as theirs. The page still loads no analytics.

**A Wikipedia article.** A link to a run of an article names the article and the page of it, never its words. The share page asks this site for that version of the article, as the [Wikipedia page](#wikipedia-articles) does, and shows it with Wikipedia's credit.

**Your texts.** {% if site.accounts.enabled %}One of your texts is kept on your device, and signed in in your own account, where nobody else can open it{% else %}One of your texts lives only on the device that made it{% endif %}, so only you can share it, and only your link carries the words, in the fragment. A run of one of your texts never gets a short link, so sharing it never sends its words to this site. The pre-built preview image can never show one of your texts: the machine that drew it never had the text.

**A collection.** A collection you share carries in its address which quotes, poems, idioms and parables it holds, in their order, and a name of two words this site chose, never the name you gave it.

{% if site.accounts.enabled %}
**The Daily's picture.** The picture of a finished Daily is drawn on your device. It shows your speed, your accuracy, a block for each word and the day, with no name and none of the words. Nothing about it is sent to this site: Share hands it to your device's own share, or copies or saves it, only when you choose.
{% endif %}

</details>

<h2 id="messages">Messages</h2>

<details class="article-more"><summary>What a message keeps, and for how long</summary>

**What is kept.** A message you send from the [contact page](/contact/) is kept by this site exactly as you wrote it, with a reference such as M-4821, the time, whether it is open, answered or closed, and the replies in its thread. Only you and I can read it. No IP address and nothing about your browser is kept with it. {% if site.accounts.enabled %}Signed in, it is kept with your account. Signed out, this{% else %}This{% endif %} browser keeps a private key for each message, in `localStorage` under `gt:messages`, and the service keeps only a hash of the key. A message's private link carries its key after the `#`.

**How long.** {% if site.accounts.enabled %}A closed message is deleted 180 days after it closes, and one sent signed out 180 days after it was last opened.{% else %}A message is deleted 180 days after it closes, or 180 days after it was last opened, whichever comes first.{% endif %} Delete, under its More, deletes it at once, with its replies and anything published in your words{% if site.accounts.enabled %}, and Delete account deletes every one{% endif %}.

**Spam.** Cloudflare Turnstile checks that a person is sending; it runs in your browser while you use the form, and most people never see it. What Turnstile collects, and what Cloudflare does with it, is in Cloudflare's [Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/). To allow five messages a day, the service counts each day's messages from this browser under a hash of a random number the browser keeps (`gt:browser`){% if site.accounts.enabled %}, and signed in, your account's{% endif %}, and deletes each day's count after two days.

**Reviews and notes of thanks.** One is published only if you tick the box that allows it, and only after I have read it: its words and the name you gave, nothing else.

**The board.** I may publish an idea, a problem or a request for something to type on [Ideas and problems](/board/) as a post: a title and a summary in my words, or in yours if you ticked the box that allows it, with its status, its labels, my response and my updates. A post never shows who sent the message, and a message about security or privacy is never published. Your thread shows the post. A post in your words goes when you delete the message; one in my words stays. I may also count your message on a post that asks for the same thing: the post then shows how many messages asked for it, from 10, never whose. The board's pages and the [roadmap](/roadmap/) ask this site's service for the latest posts without a cookie.{% if site.accounts.enabled %} Signed in, a vote or a follow on a post is kept with your account, and goes when you take it back or delete the account. The board shows only how many voted, from 10, never who. A post you follow tells your inbox when it changes, while Posts you follow is on there; one your message asked for while you were signed in always does.{% endif %}

**My alert.** When a message arrives, the service tells me its topic and its reference, never its words.

</details>

## Optional aggregate analytics, currently active

<details class="article-more"><summary>What is counted, and what is not</summary>

This site runs **[Umami](https://umami.is/)**, a privacy-friendly, cookieless aggregate analytics platform.

**What Umami records:**

- The address of the page, without its query and without the part after `#`. The tracker is loaded with `data-exclude-search` and `data-exclude-hash`, so `/practice/?book=custom:c_9f3a1b` is recorded as `/practice/`.
- Referrer URL (where you came from).
- Browser and operating system (for example, "Chrome on macOS").
- Screen size bucket.
- Country (derived from IP, then IP discarded).
- Event names and structural properties: which modes are picked, when runs start and finish, which library books are opened, which settings get toggled. Never a Wikipedia search or the name of an article: a run of one is counted as "wikipedia". None of these include user-typed text, the actual quote / paragraph content, or any string the user input. That still holds for a shared result, and the share page goes further: it loads no analytics at all, so nothing on it is counted or reported.

**What Umami does NOT record:**

- Cookies (none: Umami uses anonymous hash-based session keys).
- IP address (discarded after country lookup).
- Name, email, account, or any persistent identifier.
- Cross-site tracking. Nothing follows you off this domain.
- The background sound: which one you choose, or whether you play one at all.
- Keystroke content. For public texts only, a finished run reports its single most-missed character and word and per-finger accuracy buckets, so the community stats can show which keys are hardest. For your own texts, nothing about the content is sent.

Umami can be turned off for your device in Settings, under Privacy: with Count my visits off, the page does not load it at all. It can also be blocked by any privacy extension or by adding `umami.is` to a host blocklist; neither affects the typing experience.

**A background picture from an address.** Settings can put a picture from another site behind the page, if you give its address. Your browser then loads it from that site on every page, so that site sees your IP address and when you visit, as with any picture on the web. It is off unless you choose it, the picture is asked for with no referrer, and this site never sees it.

{% if held.modifiers %}**Words said aloud.** The Hear each word and Listen only modifiers use only your device's own voices, so the words of a test are not sent anywhere to be spoken.{% endif %}

Umami is the only analytics this site runs.

</details>

{% if site.accounts.enabled %}<h2 id="progress-link">A progress link</h2>

<details class="article-more"><summary>What a link keeps and shows</summary>

**What it sends.** Share my progress, in Stats, is off until you make a link. Make a link sends the account service a few of your stats from the profile you have open: your speed and accuracy over your last 30 runs, the days you practiced, and your five weakest keys, each with its accuracy and speed. Nothing you typed, none of your own texts, no keystrokes, no name and no handle. You need no account, and none is sent.

**What is kept.** The service keeps those numbers under a random code, with the day they were taken, the day the link ends, and a hash of a key this browser keeps. Nothing kept with them says who made the link: no account, no IP address. Anyone with the link can read it; it is listed nowhere, and nobody can find it without the link. Its page loads no analytics.

**How long.** A link lasts 30 days. Update with my latest stats replaces the numbers and starts the 30 days again, and Withdraw deletes them at once. A link past its end stops opening at once, and its numbers are deleted within the hour. Only this browser can update or withdraw it: clear its storage, and the link lasts out its 30 days.

</details>

{% endif %}
{% if site.accounts.enabled %}<h2 id="site-totals">Site totals</h2>

<details class="article-more"><summary>What a run sends</summary>

The [site totals](/totals/) page shows what everyone has typed here together. When a run ends, or is begun again before its end, your browser sends the account service a short record: how the run ended, its kind (a timed test, a quote, a lesson and so on), its word list and keyboard layout, how many characters and keystrokes it had and how many seconds it took, and its speed and accuracy rounded into bands (60 to 69 wpm, 97% to under 98%). A run of one of the site's own quotes, poems, parables or idioms, typed from its start to its end without modifiers, also says which one it was; your own texts are never named. A run that set a personal best says that it did, and nothing about the best. A timed or word test on one of the site's lists of common words, finished without modifiers, also names the one word of that list you mistyped most; a word of anything else, such as a book, a quote or your own word lists, is never sent. It carries no name, no account, no cookie and nothing else you typed, and it is sent the same way whether you are signed in or not.

The service adds the record to that day's counters at once, a named text's speed band to that text's counts, and a named word to that day's count for its language, which it keeps for 15 days, and does not keep the record. With the pace cursor set to The typical typist, the practice page asks the service for the middle speed of the text on screen, by the text's name alone, without a cookie. After a new personal best, the results card asks how many were set that day, without a cookie and with nothing about your run. The Drills and Today pages ask for the words everyone misses in the language of your word list, by the language alone, without a cookie. Your address is used only to stop one device from sending a flood of records, by a limit that forgets it within a minute, and it is never stored. No figure from fewer than ten runs is shown, and the shares on the page leave out the current day.

**From your synced profiles, if you sign in.** After a sync, your browser also works out a few facts from the profile you have open and sends them to the account service: your average speed in each of the profile's first five weeks, counted from its first run, the achievements it holds, the library books you read to their end, and its five hardest letter pairs. They carry no name, no date and nothing you typed. The service keeps them with your account, only for a profile in your account, and replaces them when they change. Once a day it adds everyone's up: how many people hold each achievement and read each book, the letter pairs most often among people's hardest, and, for People like you in Stats, the middle speed of each group of typists who started at the same speed, in each of their first five weeks. It shows only a figure from 10 people or more, and none names anyone. Your own line on People like you is drawn in your browser and is never sent. Opening People like you or the site totals page asks for these figures without a cookie. The facts are deleted when the profile leaves your account or you delete your account, and a browser that sends nothing, as below, deletes those it sent at its next sync.

Nothing is sent when Count my visits is off in Settings, under Privacy, or when your browser asks sites not to track you (Do Not Track or Global Privacy Control).

</details>

<h2 id="if-you-sign-in">If you sign in</h2>

<details class="article-more"><summary>What is stored, and for how long</summary>

Signing in is optional, and nothing on this site is locked behind it. It exists for one reason: to keep your profiles, word lists and texts the same on every device you use.

**What is stored about you.** Your email address; which provider you signed in with (Google, GitHub, or an emailed link) and the id that provider uses for you; a handle this site generates for you, which you can change for another generated one; and, per session, when it started, when it was last used and the browser it came from. Google and GitHub also offer your name and their picture of you. Neither is stored. If you add a passkey, the site stores its id and public key, a name taken from your browser, such as Chrome on Windows, and the dates it was added and last used. The passkey itself stays on your device or in your password manager.

**Your picture.** The picture you chose on You, as its name in the site's own list of drawings and pictures, never a file. Your browser sends it when you sign in and when you change it. Your friends see it always, wherever they see you: People, the feed, the inbox, groups, books together, duels, and your study partner. Nobody either of you has blocked sees it. Anyone else sees it only while your public page is on, there and on the leaderboards, and on a run you share. Choosing No picture keeps the letter of your handle instead, and deleting your account deletes it.

**What sync stores.** For each profile in your account, one compressed copy per device of what that device knows: settings and preferences, finished runs (numbers, mode, word list, date), personal bests, achievements, your level and XP with the per-key timing they are measured from, lesson and challenge progress, book and quote bookmarks, the Wikipedia articles you opened (their titles, the version you read and your place in each), daily activity, the adaptive model's per-key timing, your letter practice (the letters unlocked and each letter's recent timing), and the words you have mistyped in public texts. Also the small choices you make in the profile: the result tags you offer and the ones on each run, your settings presets, your pins, your favorites and ratings of quotes, poems, idioms, and parables. And your highlights, on texts from the library, on Wikipedia articles and on your texts in your account: the words highlighted, where they are in the text, their style and your notes on them. And the keystroke replay of each personal best, as Stats and Type this test use it, deleted from your account when the best is beaten.

For the account as a whole, every profile seeing them as every profile on a device does, one compressed copy per device of your word lists, the keys that can delete the short links you made, and the list of your texts with their titles and their settings (how a word test draws from one, whether it is saved as a lesson). Then the words of each of your texts, held once for all your devices, up to 100,000 characters a text and 1,000,000 in all, counted by the server; a text past that stays on its device, with its title and your highlights on it.

Tags come from a fixed list of words, settings presets are named by a letter or by their test, a pin is an address on this site and the name the page gives it, and favorites and ratings are an id from the site's lists and a number, so none of those holds words you typed. These do: the name of the profile, the names you give to saved history filters, the names of your collections, your notes, your word lists, and your texts and their titles. They travel so that every device you sign in on has them, and they are as private as the rest: nobody but you can see them, and nothing of them is ever shared through the account. The copies are merged in your browser, never on the server, which only holds them. Nothing in them is public, and nothing is shown to anyone else.

**What sync never stores.** The text you typed in a run, apart from your own texts and word lists. The keystroke replays of runs that are not personal bests. Your own background picture. The text of the Wikipedia articles you opened, apart from the words you highlight in them. A text of yours past 100,000 characters, or past the 1,000,000 your account holds, its title, and your highlights and notes on it. The words you mistype in your own texts. A profile you keep on this device only. The keyboard layout and keyboard settings of a device, and the text size and line width chosen on it, which describe the machine and its screen and stay with it.

<h3 id="public-profile">A public profile, if you turn one on</h3>

A public profile is off unless you turn it on, under You → Your public page. Nothing about you is public before that. When it is on, your browser publishes a short summary of the profile that was open when you turned it on, and sends it again after a sync when it has changed. The server does not work it out from your synced profiles; it shows what your browser sent and nothing more.

**What a public profile publishes.** Your level with the keyboard layout it is on, and its XP, your current streak, and how many achievements you have. Then what you choose under Show on my page: your best wpm and accuracy for timed and word-count tests, and how many runs you typed on each of the last 365 days, both on at first; the books of the library you typed in, with how many of their paragraphs you typed and whether you read each to its end; the achievements you earned, with up to three you pin; your favorites, a book of the library, a keyboard layout, a language and up to three test modifiers; your best speed for each length from 1 minute to 1 hour, as Stats shows it under Endurance; and whether the page shows your places on the leaderboards, which the server counts from its own boards. The server keeps each day's places for a year, or until you turn them off. A part you leave off is not sent at all. Every one of those is a number or a name from the site's own lists. The page at /u/ followed by your handle shows them with your handle, the date your account was made, the Early adopter badge if the account holds it, and any leaderboard run the server replayed and accepted itself. It never shows your email address, your profile's name, the text you typed, or anything you wrote: there is no field on it for words. The numbers from your browser are labeled as recorded there, because nothing checked them; only replayed leaderboard runs are labeled verified.

**Who can see it.** Anyone with the address. It is not listed anywhere on this site, there is no search for handles, and the page asks search engines not to index it. It has no analytics on it, so who looks at whose profile is not recorded.

**How to withdraw it.** Turn the switch off. The summary is deleted from the server at once, not hidden, and the address stops working; a copy a link preview already fetched can live for a minute in a cache. Choosing a new handle changes the address, and the old one stops working at the same moment. Deleting your account deletes the public profile with everything else.

**Leaderboards.** A run reaches a leaderboard only when you press Submit on its results card; nothing is sent when a run ends. A ranked run's ticket records your account, the board and the time, and is deleted once used or within two hours. Submitting sends the run's numbers, its keystroke log and the keyboard layout chosen in Settings. The server replays the keystrokes against its text and, wherever the run is your fastest (in each window and on the layout's board), keeps your handle, its own numbers, the layout, the time and the keystroke log. All of that is public: anyone can see the entry and watch the replay of the keystroke log. Remove my entries, under More on the leaderboards page, deletes every entry and every keystroke log of yours at once, and deleting your account does the same.

**The rating.** An accepted run of a quote or a passage also counts toward your rating for the season. For each season the server keeps, for each text you typed, your best speed on it, the board and the time, and the rating and tier worked out from them. It keeps whether the switch Show my rating on Your public page is on, and the time you turned it on. While that switch is off, only you see your rating and tier; while it is on, the Rating page lists your handle, rating and tier for the season, and your public page shows them. Remove my entries deletes your rating with your entries, and deleting your account deletes it too.

**Most improved.** An accepted run of a timed, word, quote, punctuation or code test also counts toward [Most improved](/most-improved/), your best or not. For each such run the server keeps the board, the week it was typed in, its own measure of the speed and the time, through that week and the four after it, and then deletes it. From them it works out each week's gains: your best this week against your average of the four weeks before. The board shows the handle and gain of the 20 largest gains, only for people with an entry on that board, and never anyone's speed. Signed in, the page also shows your own runs, best, average, gain and place, to you alone. Remove my entries deletes these runs with your entries, and deleting your account deletes them too.

**Looking at the boards.** Opening the leaderboards page asks the account service for the board on screen. Signed out, the request carries no cookie and nothing about you, and the service keeps no record of it; a limit on requests sees your address and forgets it within a minute. Signed in, it carries your sign-in cookie, for your own entry and your blocks. After a run with a ranked run's setup, the card asks, without a cookie, for its board's spread of speeds; your speed is not sent, and the comparison is made in your browser. After a quote, the card asks, without a cookie, for that quote's board, and so does the quote's More in the reader, so that each offers the board only once the service has one; your speed is not sent. On the daily text, with Ghosts on the daily text on, the practice page asks, without a cookie, for today's daily board and the replays of up to four runs on it; your speed is not sent, the runs near it are chosen in your browser, and no name from the board is shown.

**Reports, blocks and friends.** Report on someone's entry sends one of three fixed reasons, never words of your own. It records who reported which entry, the reason and the time, and only the site's owner sees it. Reports about your entries stay if you remove the entries, so removing and resubmitting does not clear them; deleting either account deletes them. Block hides a person's entries from you and ends any follow between you; it records the two accounts and the time, and the person is not told. The friends filter shows you and the people you follow who follow you back; a follow records the two accounts and the time. You see who you follow, who follows you, and who you blocked under You → Friends → People. You follow someone by typing their handle exactly there, or from their public profile or a run of theirs that you watch: there is no search and no list of anyone's handles to browse. Only you see those lists, and nobody is told when you follow or block them.

**The inbox.** Under You → Inbox, the account service keeps notices for you, and only you see them. Nothing in a notice is words anybody wrote: it is numbers, a phrase from the site's own short list, a run's link, a group's generated name, a book of the library, or which of the site's own things a friend suggests. What can arrive, and what each keeps:

- A race notice. When someone races a run you shared from your public page, the end of the race offers them Tell, and nothing is sent unless they press it. It keeps the account it came from, both speeds, their accuracy and the time. Your inbox names the sender only if you are friends; anyone else shows as Someone. It reaches you only while your public page is on. Race notices are on until you turn them off on the Inbox page.
- A duel. A friend asks you to type a fresh text the site picks, or the quote of a run of yours they opened, and each of you types it once. A duel keeps the two accounts, the text's number, the times, and each run's speed and accuracy, which the server works out by replaying the keystrokes; the keystrokes themselves are not kept. The result goes to both inboxes. A handicap duel also keeps each player's average speed, which the score is measured against: the average of your last 30 runs the server replayed, or, when it has too few, the average of your last 30 runs that your browser sends, marked as not replayed. The other player sees your average only after you accept the handicap, and declining ends the duel.
- A run from a friend. A friend presses Send to a friend in a results card's More, and the run's link, with its numbers and keystroke log, is kept in your inbox so you can race it. Only a run of the site's texts, or of a language's 1,000 most common words, can be sent; a run of your own text never can.
- A reaction or a phrase. A friend reacts to a race or a duel with a phrase from the site's list, or sends you one from behind your handle's three dots on their People page or from the More of a run of yours they opened. It keeps which phrase, the two accounts and the time.
- A suggestion. A friend presses Suggest to a friend on one of the site's books, quotes, poems, shelves, themes or tests, and a notice says what they suggest, with Open. It keeps the two accounts, the time, and which thing it is: the site's own id for a book, a quote, a poem, a shelf or a theme, or a test's length and word list. Your inbox names it by the site's own title for it, and shows nothing it cannot find.
- An invitation or an ask. A friend invites you to a group, asks you to be study partners, or asks you to type a book together, and a notice says so and links to the page where you answer. It keeps the two accounts, the group's name or the book, and the time, and it shows only while the ask stands.
- A reply. When I reply to a message you sent signed in, a notice says so and opens it. It keeps the message's reference and the time, and shows only while the message is there.

Duels, runs from friends, reactions and phrases, and suggestions from friends are off until you turn them on on the Inbox page (phrases come with Reactions), and only friends can send them. Invitations and asks have no switch: only friends can send them, and each waits on its own page whether or not you read the notice. Opening the inbox marks every notice there as seen. Your browser keeps a copy of the notices the inbox last showed you, so the page opens with them; signing out deletes it. One account can send at most 20 notices, group invitations and asks to be a study partner or to type a book together a day; a count of how many it sent each day is kept for two days. At most 5 of them can be suggestions, counted the same way. Block deletes every notice and duel between you and the person blocked, both ways, and nothing more reaches you from them while the block stands.

**The friends feed.** Under You → Friends, you see what your friends did in the last 14 days: a new personal best, a book finished or an achievement earned. Nothing of yours is shared until you turn on Share with friends there; it is off until you do. Beneath it, a switch for each of the three kinds says which go. While it is on and one of them happens, your browser sends the account service the speed and the kind of test, which book of the library it was, or which of the site's achievements, and never the text you typed. The account service keeps that with your account and the time, and only while the switch and its kind are on. Only your friends see it, and never anyone you have blocked or who has blocked you. Turning Share with friends off deletes everything you shared, and turning a kind off deletes what it shared.

**Groups.** Under Compete → Groups, you can make a small group of friends, up to eight people. The site names it with two words; nobody types a name. The account service keeps the group's name, who made it, who is in it or invited, and the times. The person who made it invites friends one at a time, and an invitation waits on the Groups page until it is joined or declined. The people in a group see each other's handles and time typed this week, and nobody else sees the group at all. Your time this week is worked out in your browser from your own record and sent when you open the Groups page; the account service keeps it, a number of seconds for the week, only while you are in a group. Leaving deletes your place in it, and closing a group deletes it. Block takes each of you out of the other's groups. A group race keeps each member's speed, which the server works out by replaying the keystrokes, and only the group sees it.

**Study partners.** Behind a friend's three dots on the People page, under You → Friends, you can ask them to be your study partner, and they say yes by asking you back. You can have one. The account service keeps the two accounts, the time, and the last day each of you typed, as your own device dates it; your browser sends that date when you type, and only while you have a partner. Your partner sees your handle and whether you typed today, at the top of You, and nothing else. Either of you can end it, which deletes it, and the other is not told.

**Books together.** Under You → Books together, you can ask a friend to type a book of the library with you. The account service keeps which book, the two accounts, the time, and the chapter each of you has reached, which your browser sends when you type in that book or open Books together or the book's page. Only the two of you see it, on Books together and on the book's page. Either of you can leave, which deletes it for both.

**A rival.** Under You → Rival, Find me a rival is off until you turn it on. While it is on, the account service keeps that it is on, and for each week the number of your ranked runs it replayed and the sum of their speeds, nothing else about them; once a week it pairs you with someone else who turned it on and types near your speed, never someone either of you follows or blocked. It keeps the two accounts and the time, and, while you have a rival, the last day you typed, as your own device dates it; your browser sends that date when you type. Your rival sees your handle, your speed this week and last week, and whether you typed today, on their Rival page and on Compete, and nothing else: no picture, no link and no way to send you anything. Either of you can end the pairing, which deletes it, and the other is told only that it ended; each of you keeps the other as your last rival, so you are not paired again straight away. Turning the switch off ends it too, and deletes everything kept for it.

**Where it lives.** On Cloudflare's network, in a database and an object store under this site's account. The emailed sign-in link is sent through Resend, which sees your address and the message and nothing else.

**How long.** A session lasts 30 days at most. Signing out deletes its record at once, and Sign out everywhere deletes every one; an expired session's record is deleted within the hour. A passkey's record is deleted when you remove the passkey or delete your account. A sign-in link works for 15 minutes. The record of a link that was used is deleted within about an hour and a half of sending; the record of one that was never used is kept for about a day, because it is what limits how many links one address can be sent in a day. A leaderboard entry, in any window, stays until you press Remove my entries or delete your account. A run kept for Most improved is deleted within an hour of the end of the fourth week after the week it was typed in, or sooner with Remove my entries. A notice in the inbox, and a duel, is deleted 30 days after it was made, or sooner when you delete it; deleting either account deletes everything between the two. A group stays until the person who made it closes it or deletes their account, and a race in it is deleted 30 days after it began; a week's time typed is deleted two weeks after the week began, or as soon as you are in no group. An item in the friends feed is deleted 14 days after it was made, or as soon as you turn off Share with friends or its kind. A study partner, and a book typed together, stays until either of you ends it or deletes their account, or until you stop being friends; Block deletes every one between you. A rival stays until either of you ends it, turns Find me a rival off or deletes their account, or until your speeds move apart; Block deletes it, and a week's count of your ranked runs is deleted five weeks after the week began. A profile's facts for the site totals stay until the profile leaves your account, a browser with Count my visits off deletes them, or you delete your account; the figures worked out from everyone's are replaced each day. A record that a profile was deleted, or kept on a device only (its id and the time, nothing else), is kept for up to a year, so a device that has not heard about it cannot bring the profile back. A deleted highlight leaves the same kind of record in the profile's copy (its id, its text and the time, nothing else) for up to a year, for the same reason, and so does a deleted word list or text in your devices' copies (its id and the time), and a deleted short link's key until the link would have expired. A text's words leave your account when you delete the text, or when it grows past 100,000 characters. A personal best's replay leaves it when the best is beaten. Your account and everything stored for it stay until you delete the account, which is immediate: every profile copy, every session, every link, and every text, word list and replay. The account's random id alone is kept for about a day afterwards, so its storage can be checked once more for anything an upload in flight left behind. The copy of your progress in your browser is not touched by any of this.

**Logs.** The account service keeps no log of ordinary requests. When a request fails with an error, Cloudflare keeps a record of that error for a few days so it can be fixed.

</details>

{% endif %}## Cookies

<details class="article-more"><summary>Cookies and your browser's storage</summary>

{% if site.accounts.enabled %}Signed out, this site uses no cookies. Signed in, one first-party cookie holds your session: it is HttpOnly, not readable by scripts, and sent only to this site's account service. Starting a Google or GitHub sign-in sets one more, short-lived cookie that ties the provider's answer to this browser; it lasts at most ten minutes and is removed when the sign-in completes. There is no other cookie, and nothing in either is used for tracking.{% else %}This site uses no cookies.{% endif %} Your settings live in `localStorage`, which is functionally similar but stays on your device and is not sent with HTTP requests.

</details>

## Your data, your call

<details class="article-more"><summary>Export, import, and delete</summary>

- **Export:** Settings → Export JSON gives you your full profile, with its highlights and notes. The [highlights page](/highlights/) also exports them, as Markdown or plain text.
- **Import:** Settings → Import JSON brings it back on another device.
- **Delete:** Settings → Delete everything deletes everything from this device.
{% if site.accounts.enabled %}- **Remove my entries:** Compete → Leaderboards → More → Remove my entries takes every entry and keystroke log of yours off every board, immediately.
- **Delete account:** You → Account → Delete account removes your account and everything stored for it, immediately. Your progress in this browser stays.{% endif %}

</details>
