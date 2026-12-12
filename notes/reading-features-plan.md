# Reading features: a plan (Wikipedia, highlights and notes, background sound)

Status: part B is built (B8); parts A and C are plans. Written on 7 November 2026, for the owner's requests of the same day. Each named a site for reading and typing books and articles, called the reading site below:

- "[The reading site] allows users to type pretty much all of Wikipedia. I'd like that feature as well, create a plan and present it to me but don't enact anything yet."
- "[The reading site] also allows users to highlight and take notes on texts; our users should be able to do this cleanly as well."
- "[The reading site] allows for background tracks to be played (think brown noise, open source music, etc.). Make a plan to implement that cleanly and professionally." Planned on `task/ambient-plan` (`notes/background-audio-plan.md`) and folded in here as part C.

The owner asked for one plan. Part A is Wikipedia, part B is highlights and notes, part C is background sound, and part D holds what the three share, the phased order, the effort, and every question for the owner in one numbered list. Every claim about another site or service has a source; the sources for parts A and B are numbered at the end ([S1] and so on), and part C's follow them. All requests made for this research used a plain User-Agent (`GuerillaType-research/1.0`) and carried no personal details.

## Summary

- **Wikipedia.** A new kind of text under Library: search any English article, today's featured article, a random pick from a curated list, and the articles you opened recently. An article opens in the reader with its sections as chapters, and types on the practice page as a book does, with resume spots and read marks. Requests go through a small Pages Function of our own, so Wikipedia never sees a visitor's address, and the answers are cached at Cloudflare's edge. The text is cleaned in the browser (references, tables, infoboxes, math, pronunciations and foreign-script glosses go), the revision a person starts on is kept on their device so their place never shifts under them, and every article carries Wikipedia's attribution: the title linked to the revision, the contributors, CC BY-SA 4.0, and a line saying what was left out. About 12 working days.
- **Highlights and notes.** Free for everyone, no account needed, on every library text, Wikipedia article and your own texts. Select text in the reader, or on the practice page when no run is going; choose one of four highlight styles; add a note. A list per text and one page across everything, with search and export as Markdown or plain text. Anchors carry the quoted text with its context and its position (the W3C Web Annotation model), so they survive a re-imported book, the coming change to curly quotes and real dashes, and an edited article; an anchor that cannot be found is kept and listed, never dropped. Stored per profile, in the backup file, and in sync when accounts are on; a highlight on a text of your own goes with the profile only while the text itself is in the account (release 41c, reversing answer 6, below), and on one kept on this device only it never leaves the device. About 13.5 working days.
- **Background sound.** Noise made in the browser, recorded ambience and calm CC0 music, under the typing and the reader, off until a person presses play, with its own volume and a credit line for every recording. Free, no new service, no file fetched before play. About 9.5 working days (part C, from `task/ambient-plan`).
- **What they share.** The reader and its zen mode (being built now on `task/reader-paragraphs`), Settings (a new Reading section; background sound goes in Sound), the service worker (two new network-only paths), storage and sync, the privacy and license pages, and the plain-key typing rule.
- **All three:** about 35.5 working days, in the order in D2, with 39 questions for the owner in D3.

---

# Part A. Wikipedia

## A1. What the reading site offers

The reading site is a Next.js site whose free plan includes "Type Wikipedia articles" [S1][S2]. What a visitor sees and chooses, read from its public pages and the scripts they load:

- **The page /wiki** has one search box ("Search Wikipedia articles…"), a language menu with eight Wikipedias (Deutsch, English, Español, Français, Italiano, Nederlands, Português, Русский), and three cards under "Start with one of these featured articles" [S3].
- **The "featured" cards are not Wikipedia's featured articles.** The browser asks Wikipedia's Action API for ten random articles (`generator=random`) with their lead extracts and thumbnails, and shows the first three that have a picture [S3]. Anything on Wikipedia can come up.
- **Search** runs in the visitor's browser, straight to `{lang}.wikipedia.org/w/api.php?action=query&list=search&...&origin=*`, ten results a page, each with its lead extract and thumbnail [S3]. So Wikipedia receives the visitor's IP address and their search words.
- **An article** is at `/wiki/{lang}/{pageId}`. Its server fetches the whole article as plain text (TextExtracts, `explaintext`) plus a two-sentence intro, caches it for a day (`revalidate: 86400`), and sends a User-Agent with its site and an email address [S4]. It splits the text on the `== Heading ==` markers, drops sections named References, Notes, External links, Further reading, See also, Sources, Bibliography, Citations and Footnotes, and strips LaTeX math with a chain of regular expressions [S4].
- **What the article page shows** before typing: the title, word count and reading time (Albert Einstein: "17,539 words, 1h 28m read"), the two-sentence intro, "Article text from Wikipedia (CC BY-SA)", Start Typing, and a Friends panel [S5]. The page tells search engines `noindex` and gives Wikipedia's article as its canonical address [S5].
- **What it does not offer**, as far as its pages show: no choice of section or length before starting, no filter on what comes up at random, no link to the revision or the page history, no note of what was changed.

## A2. Wikipedia's terms

**The text license.** Contributors license their text under CC BY-SA 4.0 and the GFDL (unversioned, no invariant sections); a reuser may follow either or both [S6, section 7]. We follow CC BY-SA 4.0 alone, which is simpler on a web page. Pictures and other media are not covered: "Each media file has its own licensing statement which must be verified" [S7]. The plan shows no pictures (question 12).

**What attribution needs** [S6, section 7; S7]:

1. Credit to the authors, in one of three ways: a link or URL to the page reused ("each page has a history page that lists all contributors"), a link to a stable copy that credits them equally, or a list of all authors. We link the article at the exact revision (`?oldid=`), and its history.
2. A notice that the work is under CC BY-SA, with a link to the license.
3. A reasonable indication that the text was modified. We say what was left out and what was changed.
4. Share-alike: our modified version (the cleaned text) is under CC BY-SA 4.0 too. That is a line on the page, nothing more, since we sell nothing and claim nothing.

The attribution line under every article, in the reader and on the practice page (drafted in the site's voice; the license page gets a matching paragraph):

> From the Wikipedia article "Albert Einstein" (the version of November 3, 2026), by its contributors. CC BY-SA 4.0. References, tables, pictures, math and pronunciation guides are left out.

"Albert Einstein" links to the revision, "its contributors" to the history, "CC BY-SA 4.0" to the license.

**The API rules.**

- *User-Agent.* Every client must identify itself: `<client name>/<version> (<contact information>)`, the contact being a website, an email address or a wiki user page [S8]. A browser cannot set User-Agent, so browser code should send `Api-User-Agent` instead [S8][S9]. A request with no or a generic User-Agent can fail with 403 [S8].
- *Etiquette.* Send requests one after another, not in parallel; batch where possible; cache what can be reused, "since some clients, especially JavaScript ones, can't cache on their own"; use GET for reads; on a rate-limit answer, back off [S9].
- *Usage guidelines.* Honor throttling, follow the license when republishing cached data, no traffic spikes, no hiding behind several User-Agents. Operators "may not sublicense, lease, assign, or guarantee" the API or white-label it as their own; reuse of the content under its free license is not limited [S10].
- *Rate limits, new in 2026* and "subject to experimentation and change", per minute [S11]: 10 for a client known only by its IP address; 200 for an unauthenticated request from a web browser; 200 for an unauthenticated bot with a compliant User-Agent; more for logged-in editors and flagged bots. Over the limit the answer is 429 with `Retry-After`; keep concurrency to "3 or fewer" [S11].
- *Observed.* On the third request of this research, from a sandbox whose outgoing address is shared, the Action API answered 429 with `Retry-After: 42` and pointed at the rate-limits page and bot-traffic@wikimedia.org. The REST endpoints answered normally a second earlier. A Cloudflare Function's outgoing addresses are shared too, so the Function must honor `Retry-After`, serve a stale copy when it has one, and the first phase measures it before anything else is built (phase W0).
- *Which API.* The Action API's TextExtracts is "under code stewardship review and not actively maintained", may leave citations in plain text, drops line breaks after lists, and loses math [S12]. The MediaWiki REST API is maintained and gives Parsoid HTML, which marks references, infoboxes, IPA, math and sections with classes and attributes a cleaner can rely on: `/w/rest.php/v1/search/page?q=&limit=`, `/w/rest.php/v1/page/{title}/html`, `/w/rest.php/v1/revision/{id}/html`, `/w/rest.php/v1/page/{title}/history` [S13]. Both send `Access-Control-Allow-Origin` (checked: the REST page HTML sends `*`). The featured feed (`/api/rest_v1/feed/featured/YYYY/MM/DD`, which carries today's featured article, the most read and more) works today with `s-maxage=300` [checked], but RESTBase, which serves it, is being retired and the feed is moving to Wikifeeds behind the API gateway [S14]. Our Function is the one place that would need changing.

**Direct from the browser, or through our own Function?** Wikimedia allows both: browsers have their own limit (200 a minute each) and `Api-User-Agent` exists for them [S8][S11]. The choice turns on privacy and on control, below.

## A3. Privacy

What Wikimedia receives from a request: "the IP address of the device (or your proxy server)", the browser and device details, the referring site, which pages were requested and when; most of it is "deleted, aggregated or de-identified after 90 days" [S15].

| | Who sees the visitor's address | Who sees the search words and articles | Fits "Nothing leaves your device unless you press Share"? | Notes |
|---|---|---|---|---|
| **Browser fetches from Wikipedia** (the reading site's search) | Wikimedia | Wikimedia, for up to 90 days | No: a third party receives the address and what was searched | No cache of ours; the visitor's own 200-a-minute limit; breaks if an endpoint moves |
| **Our Pages Function, cached** | Cloudflare only, as for every page of the site | Our Function, in passing; Cloudflare's cache under the words or the title, with nothing about who asked | No, but only to this site, which keeps nothing; the sentence changes to say so | One place for the User-Agent, back-off, cache and endpoint changes; counts against the Functions quota (A6) |
| **Snapshots built ahead** (a set of articles committed to the repo) | Nobody beyond the page load | Nobody | Yes | Not "pretty much all of Wikipedia"; large; goes stale |

**Recommendation: the Function, cached, with no log.** It keeps the visitor's address and interests away from a third party, keeps the site's promise of "no third-party" requests, and is the only option that both covers all of Wikipedia and can be held to Wikimedia's etiquette. Rules for it: GET only, so the cache works; it forwards nothing from the visitor (no cookie, no address, no headers but `Accept`); it writes no log and persistent logs stay off; its cache keys hold the language and the words or the title and nothing else; analytics never hear a search word or an article's name (the Umami event, if any, is "wikipedia article opened" with the language).

A starter set built ahead is still useful for the curated random pick (A5), but as a list of titles, not of texts.

**What the privacy page would need to say** (draft, true in both builds; accounts change only the last sentence):

- In "Privacy at a glance": "Nothing leaves your device unless you press Share or look up a Wikipedia article."
- A new section:

> **Wikipedia articles.** When you search Wikipedia here or open an article, your browser asks this site, and this site asks Wikipedia. Wikipedia sees this site's request, not your address or your browser. This site keeps no record of who asked for what. A copy of Wikipedia's answer is kept in Cloudflare's cache for up to a day, filed under the words searched or the article's name and nothing about you, so the next person who asks gets the copy. Cloudflare's standard edge logs record the request as they record any other page. The article you open is kept on this device so you can read and type it offline; Recent articles has a Delete for each. Search words and article names never reach the analytics. {% if accounts %}Signed in, your place in an article and its read mark go to your own account with the rest of the profile, as a book's do.{% endif %}

## A4. Turning an article into typing text

**Source.** Parsoid HTML from the REST API, for a title (the newest revision) or a revision id. The Function passes it through gzipped and cached; the browser cleans it with `DOMParser`. The cleaning lives in one module (in `lib/` so node can run it, as `lib/og/short-run.js` is shared today) and a gate runs it over saved fixtures. The reason it runs in the browser and not in the Function: a big article is large (Albert Einstein: 1.58 MB of HTML, 1,222 reference marks, 433 transclusions [checked]) and the free plan gives a Function 10 ms of CPU [S16].

**What is kept.** Paragraphs (`<p>`) inside each `<section data-mw-section-id>`, in order. The lead is the first chapter, titled with the article's name. Each `h2` section is a chapter; an `h3` or deeper becomes a heading inside it, as a book's chapter shows its paragraphs. A prototype on the Einstein article kept 153 paragraphs, 85,222 characters, from 12 sections [checked]; at 60 wpm that is close to five hours of typing.

**What goes.**

- Reference marks (`sup.mw-ref`), the reference lists, `role="note"` hatnotes ("For other uses, see…"), infoboxes, navboxes, sidebars, tables, figures and captions, edit links, `noprint` and `metadata` items.
- Whole sections that are lists of sources or links: See also, Notes, Footnotes, References, Citations, Sources, Works cited, Bibliography, Further reading, External links, Gallery. Matched by name in English, and per language later.
- Pronunciation: IPA spans (`.IPA`), the "listen" links, and the parenthetical that holds them when nothing else is left in it.
- Glosses in other scripts: a parenthetical such as "(Chinese: 毛泽东; pinyin: Máo Zédōng)" goes when its letters are not in the article's own script.
- Math: a paragraph holding a `<math>` or `.mwe-math-element` is shown in the reader but left out of typing, with a quiet "a formula is left out here" in the reader. A superscript or subscript that is not a reference keeps its characters ("CO2"; the prototype showed that dropping every `sup` turns "E = mc²" into "E = mc", so only reference marks may go).
- Lists: left out in the first version, except a list whose items are full sentences (eight words or more, ending in a period), which become paragraphs.
- A paragraph left with fewer than five words goes.

**What is typed, under the site's typing rules.** The owner's latest decision (`plans/copy.md`, Typography, on `task/style-review`, 7 November): literature is shown as written and typed with the plain key; a hyphen types an em or en dash, `'` and `"` type curly marks, a plain letter types its accented form, and "..." is typed for an ellipsis. Wikipedia itself uses straight quotation marks and apostrophes by its Manual of Style [S17], so most of its text is plain already; it does use real dashes ("14 March 1879 – 18 April 1955") and accented names (the prototype found Ü á ä è é ï ó ö ü ć İ – — in the Einstein article [checked]). An article is shown and typed by the same rule as a book, which needs the plain-key matching in the engine that the style decision calls for (it is not on main yet; `typing-engine.js _same` today matches accents only in lazy mode). Additions this text needs: the minus sign (−) and the multiplication sign (×) typed with `-` and `x`, primes (′ ″) with `'` and `"`, a non-breaking or thin space as a space. A character still not typeable on the chosen keyboard layout leaves its paragraph out of typing; the reader still shows it.

**Splitting and paging.** Chapters are sections; paragraphs are pages' contents exactly as a library book's are, so the practice page's paging, resume spots (`resume-spot.js`), read marks (`reading.js`) and the structure fingerprint (`book-structure.js`) work unchanged. The address is `?book=wiki:en:<pageId>`, as your texts use `?book=custom:<id>`.

**Content safety.** Wikipedia "contains images and videos that some readers may find objectionable", including "graphic depictions of violence, human anatomy, or sexual acts", and "None of these articles contain warnings" [S18]. Categories are not a reliable filter: they are added by hand, are inconsistent across articles, and there are tens of thousands of them. What the plan does instead:

- **Search** shows what the person asked for. Results show the title and Wikipedia's own short description, so nothing is opened by surprise.
- **Random** draws from a curated list, not from all of Wikipedia: Wikipedia's Vital articles, level 4, which editors keep as the 10,013 most important topics (level 3 has 999) [S19]. The list is built by a script run by hand and committed, like the word lists; the word filter removes any title it matches (question 3).
- **Today's featured article** comes from Wikipedia's feed. Featured articles are the 7,032 best on English Wikipedia [S20], but a featured article can still be about a war or a crime. It shows as a card (title and first sentence) and opens only when pressed.
- **Report this article**, on the article's page, opens the contact form filled in with the article's name and language; nothing is sent until the person presses Send (question 4).
- One line under the search box, true in both builds: "Wikipedia is written for adults, and nothing here filters it."

**The word filter.** The standing rule: the filter applies to word lists, lessons, drills and games, and never touches public-domain texts or a person's own texts (`CLAUDE.md`; `wordfilter.js`). A Wikipedia article is neither: it is a third-party text the person chose. Filtering words inside it would change facts ("sexual reproduction", the name of a crime) and break the license's promise of a faithful copy with changes noted. The recommendation is to leave the text as written and use the filter only on what the site itself suggests (the random list and the featured card). This is question 3 for the owner.

**Languages.** English first. The language is in every address and cache key from the start, so adding one is the section-name list, a check that its script is typeable on the keyboard layouts the site has, and its Vital articles list where one exists. Candidates: the languages that already have word lists here, or the eight the reading site offers (question 9).

## A5. How it fits the site

- **Navigation.** "Wikipedia" in the Library menu and the phone's Library sheet, after Fables and parables (question 10). The page is `/wikipedia/`.
- **The Wikipedia page.** Drawn in the HTML, as the library's pages are, so nothing shifts: a search box (search on Enter, not on every key, to spare the quota and Wikimedia); Today's featured article as one card; Random article; Recent articles (opened on this device, newest first, each with its progress and a Delete). Results are a calm list like the library's: title, short description, length in characters.
- **The article.** The reader (`reader/reader.js`) with sections as chapters, the attribution line, the length and a time estimate from the person's own average speed (computed, or left out when there is none). Type this article starts at the reader's paragraph, as Type this book does on `task/reader-paragraphs`. Zen reading works unchanged.
- **Typing.** Book-style paged typing with the resume spot and read marks, keyed `wiki:en:<pageId>`.
- **When the article changes.** The revision a person opens is kept on the device (IndexedDB, as your texts are) with its id, and is what they read and type until they choose otherwise. When they open it again online, the page checks the newest revision id (one small request) and offers "A newer version of this article is available" with Get it. Their place carries over by the anchoring in B4; a place that cannot be found starts the chapter again. On another device, the profile's record names the revision, which is fetched by its id, so both devices type the same text (question 6).
- **Offline.** An article already opened works offline, from IndexedDB. Search, featured and random say "You are offline. Articles you opened before are under Recent articles." The service worker never stores `/wikipedia-api/*` answers, so no search words sit in its cache.
- **Caching.** At the edge, with the Cache API in the Function: a revision for 30 days (it never changes); an article by title for 6 hours; a search for a day; the featured feed until the end of the UTC day. The browser keeps the article itself. The Cache API is per data center, so a popular article is fetched once per data center, which is fine at these numbers.
- **Share links.** A run of an article is shared as a public text: the link carries the language, page id, revision id, chapter and paragraph range, never the words. The share page fetches the same revision through the Function to replay it, and links to the article on Wikipedia. A short link is allowed, as for a book page (question 13). The link preview is the pre-built result card; no picture is drawn per article.
- **Stats.** A Wikipedia run is its own mode ("Wikipedia") in history and the stats page, counts toward totals, streaks and XP, and sets no personal best (a different text every time, as a book page). It does not count toward the library's book badges, which are about the public-domain library; Wikipedia badges could come later (question 8).

## A6. Costs and limits

- **Cloudflare.** Workers Free gives 100,000 requests a day, counted together for Workers and Pages Functions, reset at midnight UTC; static assets are free and unlimited [S16][S21]. The site's Functions today are the short links, the replay and the public profile pages (`src/_routes.json`). A Wikipedia visit costs about two Function requests (a search and an article; the featured card is cached by the browser), so about 40,000 visits a day fit beside the rest. A request over the quota fails (Cloudflare's error 1027) [S16]; the page then says "Wikipedia cannot be reached through this site right now. Try again tomorrow, or read the article on Wikipedia," with the link. If it is ever needed, Workers Paid is $5 a month; the plan does not assume it.
- **Wikimedia.** Every cache miss is one request. Even a busy day stays far under 200 a minute, and the edge cache absorbs repeats. If Wikimedia ever throttles the shared addresses, the Function serves stale copies and the owner can ask bot-traffic@wikimedia.org for an exemption, which the rate-limit page provides for [S11].
- **Build.** None from articles. The Vital articles list is about 250 KB of titles, built by hand with a script and loaded only when Random is pressed. A snapshot of texts, if ever wanted, would be large: the library's 271 books are 187 MB today [checked], and 500 articles at about 60 KB each would add about 30 MB.
- **The device.** An article's clean text is 20 KB to 100 KB in IndexedDB. Recent articles keeps the last 50.

## A7. Phases and effort (working days)

| Phase | What | Days |
|---|---|---|
| W0 | A spike: the Function on a preview deploy, its User-Agent, cache and back-off, and measured answers from Wikimedia from Cloudflare's addresses. Stop and report if Wikimedia throttles it. | 0.5 |
| W1 | The Function (`functions/wikipedia-api/`) for search, article, revision and featured; the cleaning module with a node gate over ten saved articles (a long biography, a math article, a list-heavy one, one with a non-Latin name, one in a disambiguation-heavy area) | 3 |
| W2 | `/wikipedia/`: search, featured, random from the Vital list (and its script), recent; the article in the reader with attribution; the license and privacy pages; the guide | 3 |
| W3 | Typing: `?book=wiki:`, paging, resume spots, read marks, revision kept on the device, newer-version check, the stats mode, share links and replay | 4 |
| W4 | Both builds, `voice`, no layout shift, Lighthouse, offline, screen reader hand tests, CHANGELOG | 1.5 |
| W5 (later) | Each further language | 1 each |

About 12 days for English.

---

# Part B. Highlights and notes

## B1. What the reading site offers

On the reading site, "Personal notes & highlights" are held back for members, with uploads and sync [S2][S22]. From its home page and scripts:

- "In-Paragraph Highlights: Mark key passages while you type. Highlights stay anchored to the text." [S1]
- Five colors: yellow (the default), green, blue, pink and purple [S23].
- A highlight is stored as a paragraph index with start and end offsets [S23]. One may not cross paragraphs ("Highlights across paragraphs are not allowed.") or overlap another ("Overlapping highlights are not allowed.") [S23].
- A highlight can be copied ("Highlight copied to clipboard") and removed after a confirmation ("This will remove the saved highlight from this passage.") [S23].
- A book's page has tabs: Chapters, Notes, Highlights, Friends [S24]. Notes are one Markdown document per book, written in a rich editor, with a soft length limit for everyone and "long notes" for members [S23].

What we can do better: free for everyone; a note on each highlight, not only one per book; highlights across paragraphs; anchors that survive changes to the text; a list across everything with search and export; keyboard and screen reader ways in.

## B2. What a person can do

- **Make a highlight.** Select text in the reader (the reader page, Read on the practice page, zen reading included) or on the practice page while no run is going (before it starts, or on the results card's text). A small bar offers the four styles, Note, and Copy. On a computer the bar sits just under the selection; on a phone it sits at the bottom of the screen, clear of the system's own selection menu.
- **Four styles** (question 15). The site's look is flat ink on paper with 190 themes, so a highlight cannot be a fixed yellow. Each style pairs a tint taken from the theme with a line, so they differ without color: a soft fill; a fill with a solid underline; a fill with a dotted underline; an underline alone. A gate checks each against every theme for contrast, as the cursor color is checked today.
- **A note on a highlight.** Plain text, line breaks kept, up to 2,000 characters (question 17). A highlight with a note shows a small mark at its end; hovering, focusing or tapping it shows the note.
- **A note on the whole text** (question 16): one per text, at the top of its list.
- **Change or delete.** Selecting inside a highlight, or tapping it, offers its style, its note, Copy and Delete. Delete is immediate with Undo for a few seconds, since it is gone for good.
- **Across paragraphs**, within one chapter (a book's chapter, an article's section). No overlaps: a selection over part of a highlight extends or restyles it.
- **Copy** gives the quote with its source: "…" (Charles Dickens, *A Christmas Carol*, Stave 1). For Wikipedia, the article, its link and "CC BY-SA 4.0".

## B3. Lists, search and export

- **Per text:** a Highlights and notes button in the reader's bar opens a panel (a side panel on a wide screen, a sheet on a phone): the whole-text note, then each highlight in reading order with its quote, note and style, Go to, Edit and Delete.
- **Across everything:** a page, `/highlights/`, under You (question 22). Grouped by text (books, Wikipedia, poems, parables, quotes, idioms, your texts), newest first or in reading order. A search over quotes and notes; filters by kind of text and by style. Highlights that could not be found in the current text are listed in their own group (B4).
- **Export:** one text or everything, as Markdown (headings per text and chapter, quotes as blockquotes, notes under them, the source line) or plain text, downloaded as a file. They also travel in Settings → Export JSON, as the rest of the profile does.
- **Print:** Print in the reader can include highlights (as underlines, which print in black and white) and notes (as numbered notes after the chapter), behind a "With my highlights and notes" choice (question 24). The highlights page prints as a clean list.

## B4. Anchoring that survives changes

The texts will change under the highlights: books are being re-ingested and re-split (`TODO.md` 1b), the style review is about to switch the library to curly quotes and real dashes, and Wikipedia articles are edited. Offsets alone break, as the reading site's would. The plan follows the W3C Web Annotation model: each highlight stores both a quote with its context and a position [S25], and is found again in steps, as Hypothesis (the web annotation tool) does [S26]. Every line of it is written fresh.

**What is stored** for each highlight:

```
{ id, at, text: "book:a-christmas-carol", ch: 0, sig, rev,
  start, end,                       position in the chapter's text
  exact, prefix, suffix,            the quote and 32 characters either side
  style: 1, note: "…", noteAt }
```

`sig` is the book's structure fingerprint (`book-structure.js`), `rev` the Wikipedia revision. Positions count code points of the chapter's text after the matching normalization below, as the W3C model asks [S25]. A quote over 500 characters keeps its first and last 200 and its length.

**The matching normalization.** Text is compared after NFC, folding curly quotes to straight, en and em dashes and "--" to one dash, the ellipsis to "...", and runs of white space to one space. So the coming switch from "--" to "—" and from straight to curly quotes moves no highlight.

**Finding it again**, in order:

1. Same `sig` or `rev`, and the text at `start..end` equals `exact`: done. This is nearly every case.
2. `exact` occurs in the same chapter: take the occurrence whose prefix and suffix match best, nearest the old position.
3. Search the other chapters the same way (a book that was re-split).
4. Close match: the prefix and suffix found near each other with text between them close to `exact` (a small edit distance, scaled to its length). Written for this site; diff-match-patch (Apache 2.0) would also be allowed, but is not needed for this size.
5. Not found: the highlight is kept, marked "Not found in the current text", and listed with its quote and note. Find it again lets the person select the passage to reattach it; Delete removes it. It is never dropped on its own (question 27).

A highlight found by steps 2 to 4 is saved again with its new position and `sig` or `rev`, so the search runs once.

## B5. Storage, sync and limits

- **Where.** Not in the profile's one localStorage value: the profile is sized against a 5 MB origin quota and already has a soft limit of two million characters across profiles (`engine/limits.js`). Highlights live in IndexedDB, one store per profile, beside your texts. Export JSON and Import JSON carry them with the profile.
- **Limits** (question 21): 5,000 highlights per profile; a note up to 2,000 characters; a whole-text note up to 10,000. At about 300 bytes a highlight without a note, 5,000 are about 1.5 MB.
- **Sync, when accounts are on.** Highlights on library texts and Wikipedia go to the person's own account with the profile, as their reading places do (question 20). The fold is per highlight: the later `at` wins; Delete leaves `{ id, at, deleted: true }` for a year so a device that missed it cannot bring it back, as deleted profiles are handled today. The sync blob is at most 8 MB and an account 32 MB (`workers/api/src/sync/routes.ts`), which these limits fit.
- **Your own texts** (question 19): their highlights stay on the device, as the texts do. A highlight holds a quote of the text, and the privacy page promised "the texts you import" never leave the device. Reversed by release 41c: a person's own texts sync up to a cap (2,000,000 characters a text and 20,000,000 an account since release 490), so a highlight on a text in the account goes with the profile, and one on a text kept on this device only never leaves it.
- **Nothing public.** Highlights and notes are never in a share link, a link preview, a public page or the analytics.
- **Privacy page** (draft, one paragraph, under "What stays on your device"):

> **Highlights and notes** stay on this device. {% if accounts %}Signed in, those on library texts and Wikipedia articles also go to your own account with the rest of the profile, so your other devices have them; those on your own texts go too, unless the text is kept on this device only. {% endif %}Nobody else can see them. They are never in a share link, a link preview or the analytics.

## B6. Accessibility, phones and the practice page

- **Drawing them.** The CSS Custom Highlight API draws a highlight over a range without changing the page's elements, and is Baseline since June 2025 [S27]. That matters on the practice page, whose text is one element per character and must not be disturbed, and in the reader, where wrapping words in `<mark>` would fight the new paragraph view. Older browsers get `<mark>` in the reader only.
- **Screen readers.** Custom highlights carry no meaning for assistive technology [S27]. So: a paragraph with highlights says so ("2 highlights, 1 with a note") through its description; the per-text panel is the main way to read them, each item a button that moves focus to its paragraph; making or deleting one is announced ("Highlighted 6 words").
- **Keyboard.** In the reader's paragraph view (`task/reader-paragraphs`), H highlights the focused paragraph and N adds a note to it. Select text (S, or a button) enters a mode where Left and Right move by word and Shift with them extends the selection; Enter opens the bar, Escape leaves. H, N and S follow the switch for one-key shortcuts and join the list under Reading in the shortcuts sheet. The browser's own caret browsing also works, since the bar follows any selection.
- **Phones.** The system's long press and handles make the selection; the page listens for the selection to change. The reader's new tap-to-read-a-paragraph-alone must ignore a tap that ends a selection or a long press.
- **The practice page.** Highlights show on the text before a run and after it. During a run they are hidden by default (they would compete with the typed, untyped and error colors); a setting shows them as an underline while typing (question 25). Selecting is off during a run, since the keys belong to the typing.

## B7. Phases and effort (working days)

| Phase | What | Days |
|---|---|---|
| H1 | The anchoring module and its normalization, with a node gate: a book re-split, the straight-to-curly change, a Wikipedia edit, a repeated phrase, a deleted passage | 2.5 |
| H2 | The store (IndexedDB per profile), limits, Export and Import JSON, the sync fold with deletion records, and gates for both builds | 2.5 |
| H3 | The reader: selection, the bar, the four styles in every theme, notes, the per-text panel, keyboard and screen reader paths, phones, zen reading | 4 |
| H4 | The practice page before and after a run; the `/highlights/` page with search, filters, Markdown and text export | 3 |
| H5 | Print, the privacy page and guide, screen reader hand tests (`notes/screen-reader-hand-tests.md`), CHANGELOG | 1.5 |

About 13.5 days.

---

## B8. Built (8 November 2026, `task/highlights-notes`)

All of part B, H1 to H5, with the owner's answers of 7 November, the shared Settings > Reading section (D1, D2 step 3) and the reader bar's More on a phone (D1).

**What was built**

- `src/assets/js/highlights/`: `anchor.js` (the matching form, describe, find, findIn: steps 1 to 4 of B4), `fold.js` (records, the per-highlight fold with deletion records, what syncs), `store.js` (IndexedDB `gt-highlights`, one store keyed by profile and id), `markdown.js` (notes), `surface.js` (a chapter as drawn: offsets to ranges and back, drawing with the CSS Custom Highlight API or `<mark>`), `controller.js` (the bar, the note dialog, making, restyling, deleting with Undo, Copy, taps), `reader-hl.js` (the reader: H, N, S, the per-text list, print, Find it again), `practice-hl.js` (the practice page), `export.js` (Markdown and plain text), `sources.js` (the kinds of text, and `registerSource()` for any other).
- The reader (`reader/reader.js`): a Highlights and notes button with a count; More on a phone with the text size and Print; the tap that reads a paragraph alone ignores a tap that ends or clears a selection and a tap on a highlight; H, N and S; the rest loads after the first paint.
- The practice page (`pages/practice-boot.js`, one hook, `syncHighlights()`): highlights on a library piece, a book's page or one of your texts before and after a run; selecting with the mouse or a finger while no run is going; hidden during a run, or a thin line with the setting.
- `/highlights/` (`src/highlights.njk`, `pages/highlights-boot.js`) under You: grouped by kind and text, search over quotes, notes and titles, filters by kind, style and "with a note", newest first or reading order, Delete with Undo, export of everything, a print style. Not-found highlights have their own group with Find it again.
- Settings > Reading after Look (`pages/settings-reading.js`): the reader's text size, Zen, highlights while typing, and a preview of the four styles. The command line finds and sets all three.
- Sync (`sync/engine.js`): each upload carries the profile's highlights as `highlights`; each download folds them in, per profile, in one IndexedDB transaction, before the upload. A highlight on a text of your own is sent only while that text's words are in the account (`forSync`, told by `textsInAccount`); on a text kept on this device only it is never sent. (Changed by release 41c; this line said "never sent" for any text of your own.) The backup file (`profiles.js`) carries every profile's highlights and Import folds them in. Deleting a profile, and Delete everything, delete them.
- The privacy page (one pass, both builds), the guide (Reading > Highlights and notes, Settings > Reading, Backups), the shortcuts list (H, N, S), the CHANGELOG, screen reader hand test 13.
- Gates: `check-highlights` (node: anchoring, a real chapter edited as a release would, the fold's laws, hostile Markdown, export, the four tints in all themes, sync and backup wiring; browser: the reader, keys, taps, the list, re-anchoring and Find it again, `/highlights/`, the practice page, print, a phone, Settings, the backup file) and a new section D2 in `check-sync-e2e` (two browsers, the local Worker: a library highlight and its note travel; one on your own text is in no blob; a restyle and a delete travel; more syncs bring nothing back).

**Where it differs from the plan, and why**

- *Limits.* None set (answer 8). A note and a text's note are capped only at sizes no real note reaches (100,000 and 200,000 characters), so a damaged record cannot fill a device.
- *Notes* are Markdown (answer 4), drawn by a renderer written for the site: no HTML, no pictures, links only to http, https and mailto, each opened apart with `rel="noopener noreferrer nofollow ugc"`.
- *Styles.* Four tints from the theme's accent, good, warn and secondary colors, each with its own line: solid, double, dotted, wavy (answer 2). Some themes have barely 4.5:1 between ink and paper, so any tint at all fell under it; the words over a tint are drawn half way from the ink to black (white in a dark theme), and every tint of every theme then reaches 4.5:1.
- *Positions* count UTF-16 units of the matching form, not code points: every part of the site and the browser counts that way, and positions are only the fourth thing looked at (the fingerprint, then the words, then their context come first).
- *`sig`* is a fingerprint of the chapter's own text, not the book's structure fingerprint: it says whether the very text changed, and it works the same for a book, a poem or an article. `rev` is kept when a text source gives one.
- *Which page saves a found-again place.* The reader and your own texts on the practice page save it; the practice page does not for a quote it may type tidied, so the two pages never take turns moving a highlight.
- *A book split again.* When a highlight is not in its chapter, the reader looks in the others (loading them), then marks it not found. Not found ones are tried again in every chapter shown.
- *The practice page's keyboard way in* is Read, where H, N and S work: on the practice page every key starts the run.
- *Print* is a choice when the text has any highlight or note; a text without them prints at once as before.
- *Zen* hides the reader's row, so the per-text list is not reachable in Zen; selecting, the bar, H, N and S all work there.
- *The You menu.* With accounts on the panels already held 30 links and You 8, the most `check-menu-coverage` G allows. Highlights and notes took the place of Personal bests, a part of Stats that Stats' own list of sections reaches. The owner may prefer another trade. (The owner's decision of 8 November 2026: the cap is 32 with accounts on, and Personal bests is back in You beside Highlights and notes; plans/navigation.md, section 15.)
- *Wikipedia.* `sources.js` registers a `wiki` kind and the reader takes highlights on any kind it is mounted with; the privacy page says "texts from the library" until Wikipedia ships and its own pass names it.

# Part C. Background sound

Written on `task/ambient-plan` (`notes/background-audio-plan.md`, commit `cbcd24a`) from the owner's request of 7 November: "[The reading site] allows for background tracks to be played (think brown noise, open source music, etc.). Make a plan to implement that cleanly and professionally." It is folded in here whole, with its section and question numbers changed to fit this document; its sources are listed at the end, after those of parts A and B. How it was checked: the reading site's public pages and the 44 scripts its book page loads, signed out, with a plain request; each recording's license on its own page; Cloudflare's Pages limits, Chrome's autoplay policy and caniuse; and the site's own `sounds.js`, `sw.njk`, `_headers`, Settings, Quick settings and license pages.

**Name.** "Background sound" throughout, to sit beside "Background picture" and "Key sound". A recorded piece of music is a "track". Nothing on the site may claim that a sound improves focus or speed: no study on the site backs that, and the copy guide forbids hype.

**In short.** Three steps, all free, all off until a person presses play: (1) noise made in the browser (white, pink, brown, and rain, fan and waves textures), no download, works offline, about 3 days; (2) recorded ambience (rain, a forest) from CC0 loops that crossfade into themselves, about 2.5 MB, about 2 days; (3) music, 8 to 12 calm CC0 tracks (HoliznaCC0's lo-fi, The Cynic Project's ambient piano, Kimiko Ishizaka's Open Goldberg Variations, Musopen's Chopin nocturnes), about 25 to 30 MB, streamed, about 3 days. Half a day of measurement on real browsers and phones comes first. One choice, its own volume (30% at first), play and pause, and a line naming what plays and who made it; in Settings (Sound), in the practice page's More menu, and as a small button in the practice and reader toolbars while something plays. Because the site is many pages, the sound stops when a page is left, and the next typing page resumes it with one press (or the first key, for those who ask). About 9.5 days, no new service.

## C1. What other sites offer

#### The reading site (checked 7 November 2026)

- **What is promised.** The copy that offers its membership, in the script for the book page, lists `ambient_sounds` among the members' features, beside highlights, notes and advanced stats: "Focus with ambient sound", "Type to rain, a cafe, or white noise.", "Ambient sounds while you type".
- **What ships.** The sound list in the same scripts holds one sound:
  - `rain`, labeled "Rain", "Soft indoor rain with distant thunder.", marked `access: "free"`.
  - One MP3 of 4,189,622 bytes (`/audio/ambient/soft-rain-distant-thunders.mp3`), served from its own site, fetched with `cache: "force-cache"`, with a cache version in the row.
  - Credited to a Pixabay page under the "Pixabay Content License".
  - The choice is "off" or "rain"; the default is "off".
- **Where.** A button named `ambient-noise-button` on the typing surface (the script calls it the "slate"). A locked item carries a badge, and a click on it opens the membership dialog.
- **Not seen.** A volume of its own, a mix with key sounds, music, or any sign that it keeps playing across pages. The reading site is a single-page app (Next.js), so a sound there can outlive a change of page; GuerillaType's pages are real pages, which matters in C4.3.
- **The license it uses.** Pixabay's summary says "You cannot sell or distribute Content (either in digital or physical form) on a Standalone basis", Standalone meaning content "in substantially the same form as it exists on our website". A loop served as a file is close to that. It is not a Creative Commons license and does not fit this site's rule (CC0 first, CC BY with credit). Nothing from Pixabay is proposed here.

#### The configurable test

Four sound settings: volume, a sound on each key (26 sounds), a sound on an error, and a time warning (`notes/settings-parity.md`, section "sound"). No background sound or music.

#### Others, briefly

- **The racing game** plays music during a race, and the race window has icons that mute the music and the effects (a guide to the racing game on a help site). It has no choice of track that I could find.
- **Ambient mixers** that are not typing sites, such as neal.fun's Ambient Chaos and Moodist, let a person layer several sounds, each with its own volume. That is a useful idea for later (question 34), but it is a larger interface than a typing site needs at first.
- **An old desktop typing tutor** (desktop software) lets a person choose built-in music or an audio file of their own (its help pages, found by search).

**What GuerillaType can do better.** Everything is free for everyone, as the owner's rules require. It offers more than one sound, and the noise downloads nothing. Every recording is CC0 or CC BY, credited where it plays. The controls are labeled and reachable by keyboard.

---

## C2. Where the sounds come from

### C2.1 Made in the browser (no files)

These are written fresh for this site, the way the key sounds are. Nothing is copied from any project.

| Sound | How it is made | Convincing? |
|---|---|---|
| White noise | Random samples, flat spectrum. | Yes |
| Pink noise | Spectrum falling 3 dB per octave. | Yes |
| Brown noise | Spectrum falling 6 dB per octave (a deep rumble). | Yes |
| Rain | A soft pink bed, a high hiss, and many short filtered clicks at random times and pitches for drops. | Fair. A recording is better (C2.2). |
| Fan | Brown noise through a low-pass filter, a faint hum at the blade rate, and a very slow wobble in level. | Yes |
| Waves | Pink noise whose level and brightness rise and fall in slow, uneven swells of 6 to 12 seconds. | Yes |
| Cafe | Murmur and clinks could be faked with filtered noise, but they sound artificial. | No. Recording only, or not at all. |

**The method for white, pink and brown.** Build one buffer of about 24 seconds (2^20 samples) in the frequency domain: each frequency gets the right strength (flat, 1/f or 1/f²) and a random phase, and an inverse FFT turns it into sound. A buffer made that way repeats with no seam by construction, so it loops forever with no click and no audible repeat. Each ear gets its own buffer, so the noise sounds wide rather than in the middle of the head. Building it takes a fraction of a second, once, on the first press of play (in a worker, so the page never stutters). The memory cost is about 8 MB while playing. The FFT is about 40 lines written here.

**The textures** (rain, fan, waves) run on top of that noise with a few filters and gain changes scheduled ahead, the way `sounds.js` schedules key sounds. The parameters are tuned by ear and kept in one table.

**Level.** Each noise is set to the same loudness as the recorded loops and the music, so changing the choice does not jump in volume.

### C2.2 Recorded ambience

Short CC0 loops, cut and crossfaded. Every license below was read on the item's own page on 7 November 2026.

| Candidate | Source page | Author | License (as the page states it) | What it is |
|---|---|---|---|---|
| Rain (loopable) | https://opengameart.org/content/rain-loopable | Ylmir | CC0 | Four rain loops of 25 to 45 s, recorded at a window; MP3 192 kbps and Ogg 160 kbps zips (3.2 MB, 2.7 MB). |
| Forest Ambience | https://opengameart.org/content/forest-ambience | TinyWorlds | CC0 | A forest loop made for Ludum Dare 29; "It loops seamlessly"; MP3, 716.7 KB. |
| AMB Rain Loop 1 | https://opengameart.org/content/amb-rain-loop-1 | Kresiek The Furry | CC0 | A rain loop; the author says "it's not the best quality". Second choice. |
| Rain on Window Loop | https://opengameart.org/content/rain-on-window-loop | alxl | CC-BY 4.0, CC-BY 3.0, OGA-BY 3.0 and CC0 all listed; the notice reads "Available under CC0; attribution is appreciated but not necessary." | 11 s of rain on a window, WAV. Too short to loop without the repeat showing. |
| 30 CC0 SFX loops | https://opengameart.org/content/30-cc0-sfx-loops | rubberduck | CC0 | Machines, noise, water, rain; loops of up to 8 s. Too short. |

**Not found yet:** a CC0 cafe and a CC0 fireplace of good quality. freesound.org has many CC0 field recordings, but its downloads need an account, and in November its servers refused this machine (THIRD-PARTY-NOTICES.md, "Recorded key sounds"). The owner could download a few CC0 recordings from Freesound by hand (question 33). Wikimedia Commons is the other place to look: its API answered once today and then refused, as it did on 2 November, so its rain and cafe files are not listed here.

### C2.3 Music

CC0 first, then CC BY with an easy credit. Nothing NonCommercial (NC), NoDerivatives (ND) or ShareAlike (SA): the site cuts and re-encodes every file, which is a change. ND forbids that, and SA would bind the cut to SA terms.

| Candidate | Source page | Creator | License (as the page states it) | Length and feel |
|---|---|---|---|---|
| Washed Up | https://freemusicarchive.org/music/holiznacc0/ocean-memory-lo-fi-chill/washed-up/ | HoliznaCC0 | "licensed under a CC0 1.0 Universal License" | 3:54, lo-fi |
| Calm Currents (Lofi, Relax, Calm) | https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/calm-currents-lofi-relax-calm/ | HoliznaCC0 | "licensed under a CC0 1.0 Universal License" | 2:27, lo-fi |
| The album "Public Domain Lofi" (about 20 tracks: Peaceful Drift, Tranquil Mindscape, Lucid, Tokyo Sunset, Theta Frequency and others) | https://freemusicarchive.org/music/holiznacc0/public-domain-lofi | HoliznaCC0 | Album text: "This music is completely Public Domain, so use it how you want!" Each track's page must be read before use, as for the two above. | lo-fi |
| Calm Piano 1 (Vaporware) | https://opengameart.org/content/calm-piano-1-vaporware | The Cynic Project (cynicmusic) | CC0; the notice asks for "The Cynic Project / cynicmusic.com / pixelsphere.org" | Pads and a slow piano melody; MP3 6.6 MB |
| Calm Ambient 2 (Synthwave 15k) | https://opengameart.org/content/calm-ambient-2-synthwave-15k | The Cynic Project | CC0, same notice | Ambient pads; MP3 8.3 MB. The author himself mentions "some annoying plucky sound". |
| Another August | https://opengameart.org/content/another-august | The Cynic Project | CC0, same notice ("CC0 Public Domain music from my game Pixelsphere") | Serene ambient; MP3 8.3 MB |
| Open Goldberg Variations (Bach, BWV 988): the Aria and the slower variations | Commons, e.g. "File:Kimiko Ishizaka - J.S. Bach- -Open- Goldberg Variations, BWV 988 (Piano) - 01 Aria.mp3"; https://www.opengoldbergvariations.org/ | Kimiko Ishizaka (piano), J. S. Bach | Commons: CC0 on every file checked (ten). The project's site: "free of copyright (all uses allowed)". | Solo piano |
| Chopin nocturnes (Musopen) | Commons, e.g. "File:Chopin- Nocturne op. 37 no. 1.ogg", "File:Chopin - Nocturne-op-55-no-1.ogg", "File:Chopin - Nocturne Op. 15 no. 1 in F major.ogg", "File:Frederic Chopin - nocturne no. 1 in b major, op. 62.oga" (Olga Gurevich) | Musopen's performers | Commons: CC0 on these. But "File:Chopin, Nocturne in C-sharp minor, Op. Posth.ogg" is CC BY 3.0, so each file is read on its own. Internet Archive's "Musopen - The Complete Works of Frédéric Chopin (FLAC)" says CC0, but a private account uploaded it, not Musopen. | Solo piano, 3 to 8 min |
| Meditation Impromptu 01, 02; Clean Soul; Fresh Air; Dreamer | https://incompetech.com (catalog entries USUAN1100163, USUAN1100162, USUAN1300033, USUAN1500084, USUAN1600043) | Kevin MacLeod | Incompetech's license page, under its free "Creative Commons" option: "No charge. Requires that you credit the music." Its generator writes: `"Title" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 http://creativecommons.org/licenses/by/4.0/` | 3:24 to 5:07, catalog feel "Calming, Relaxed" |

**Recordings of public-domain music.** Bach and Chopin are long out of copyright, but a recording has its own copyright, held by the performer or the label, for decades. A recording is free only when its maker frees it, as Kimiko Ishizaka and Musopen did. The rows above rest on the recording's license, not the composer's dates.

**Internet Archive's old 78s.** In the United States, sound recordings published before 1926 entered the public domain by 1 January 2026 under the Music Modernization Act, but that is not true in every country, and the surface noise of a 78 does not suit a calm background. Not proposed.

**Musopen directly.** musopen.org refused a plain request today. Its downloads have been limited for visitors who are not members. The Commons copies, each with its own license and a link back to Musopen, are the safer source.

**Proposed first set** (owner to choose, question 30): four lo-fi tracks by HoliznaCC0, two ambient pieces by The Cynic Project, the Goldberg Aria and two slow variations, and two or three Chopin nocturnes. All CC0, about 10 tracks and 25 to 30 MB at the bitrates in C3. Kevin MacLeod's pieces are kept in reserve.

---

## C3. Delivery

### C3.1 Formats

- **Music: AAC-LC in `.m4a`, 96 kbps stereo** (about 0.72 MB a minute). Every current browser plays it, old iPhones included. Opus is smaller for the same quality, but caniuse lists Safari's support as only partial before iOS 18.4, and partial on macOS today, so it would have to ship beside AAC. Two copies of every file is more work and weight for little gain. ffmpeg on the build machine has both the `aac` and `libopus` encoders.
- **Ambience: AAC-LC `.m4a`, 80 kbps stereo**, 45 to 60 seconds a loop, about 0.5 to 0.6 MB each.
- **Not MP3.** Each MP3 starts with a few milliseconds of encoder silence that decoders do not all remove (`sounds.js` already works around this for the key sounds). For music that does not matter. For loops it would, which is one more reason to crossfade (C3.3).
- **Loudness.** Every file is evened to the same loudness, measured over the whole piece (ffmpeg's `loudnorm`, two passes), and the noise is set to match, so that changing the choice never jumps.

### C3.2 Streaming or downloading

- **Music streams.** A track plays through an `<audio>` element made only when play is pressed, with `preload="none"`, so the browser fetches it in parts (range requests) as it plays. A track a person never plays is never fetched, and a long track starts at once.
- **Ambience downloads whole.** A loop is fetched once (about 0.6 MB), decoded and played from memory. That is the only way to join its end to its start smoothly. While playing, a decoded minute of stereo takes about 21 MB of memory; it is freed when stopped.
- **Noise downloads nothing.**
- **Save-Data.** `prefers-reduced-data` is not shipped in any browser without a flag, so it cannot be relied on. The site already reads `navigator.connection.saveData` (`src/assets/js/prefetch.js`). When it is on, the music and ambience rows show their size ("Washed Up, 2.8 MB") and the noise rows say they download nothing. Nothing else changes: a person who presses play has asked for it.

### C3.3 Gapless looping

- **Noise.** Gapless by construction (C2.1).
- **Ambience.** Two copies of the decoded loop play in turn, each fading in over the last 2 seconds of the other (an equal-power crossfade, scheduled ahead on the audio clock). This hides any seam and any encoder padding, whatever the browser's decoder does. The cutting script also bakes a crossfade into each file, so the join is smooth even before the runtime crossfade.
- **Music** is not looped track by track. The player moves to the next track in a shuffled order when one ends. A breath between tracks is normal for music.

### C3.4 Caching and the service worker

The service worker's last rule (`src/sw.njk`, "Cache-first for everything else") would catch audio files today, and that is wrong for them in three ways:

1. An `<audio>` element asks for ranges, and the answer to a range is a 206. `cache.put()` refuses a 206, so the worker would try and fail on every piece of every track.
2. The worker's runtime cache is named for the build (`gt-runtime-` plus `cssVersion`) and deleted at each deploy, so a cached track would be fetched again after every push to main, several times a day.
3. Safari is strict about range answers for media, and a full 200 from the cache in answer to a range request is a known source of trouble there.

**So:** a new rule passes `/assets/audio/` straight to the network, as the worker already does for `/og/` and `/assets/vendor/`. A new `src/_headers` rule gives `/assets/audio/*` a year's `immutable` cache, as `/assets/sounds/*` has. Each file carries a number in its name (`washed-up-1.m4a`), and a changed file gets the next number, so a file at an address never changes. The browser's own cache then keeps a played track for a year, across deploys, with no worker code.

**Offline.** Noise works offline. A track or loop played before is usually still in the browser's cache, but nothing promises that. A "keep for offline" button would need range handling in the worker. Not proposed (question 36).

### C3.5 Cloudflare Pages limits and the weight budget

- Pages allows 25 MiB per file and 20,000 files per site on the free plan (Cloudflare's Pages limits page). The 1 November build has 9,777 files. A dozen tracks change neither number much.
- **Budget:** no file over 8 MiB (a track over about 10 minutes is cut or left out; Incompetech's "Dewdrop Fantasy" runs 34:58 and is not a candidate), and 40 MiB in all for `/assets/audio/`. A gate checks both (C6).
- **Bandwidth.** The limits page states no limit on static requests. A person who plays every track downloads about 30 MB once in a year. A person who never presses play downloads nothing.
- **The repository.** Git keeps every version of every file forever, so 30 MB of music makes every clone 30 MB larger, for good. If the catalog grows past about 50 MB, a Cloudflare R2 bucket on its own address would be better. R2 brings a cross-origin host, CORS headers for the ambience loops and a second place to deploy, so it is not worth it at this size (question 35).

### C3.6 Lazy loading

- No audio script loads on a page until it is needed. A small module (about 3 KB) draws the toolbar button and the More menu item. The engine (noise generators, loop player, music player, about 8 KB) is imported on the first press of play, or on the first key when "start with my first key" is on.
- No `AudioContext` is created before a press or a key, as `sounds.js` already ensures (its `activated()` check), so the look gate's "no autoplay warning" stays true.
- No file is fetched before play. The new gate checks that the practice page makes no request under `/assets/audio/` until play is pressed.

---

## C4. Behavior

### C4.1 The player

- **One choice**, grouped in the picker:
  - Off.
  - Made in your browser: white noise, pink noise, brown noise, rain, fan, waves.
  - Recorded: rain, forest (and more as found).
  - Music: each track by name, and "All music, shuffled".
- **Play and pause.** One button, a toggle (`aria-pressed`), named "Background sound". Pause fades out over half a second and play fades in over a second, so nothing starts or stops with a jolt.
- **Volume**, its own slider, 30% at first, separate from the key sound volume. Key sounds are short and sharp and the background is steady, so one volume for both would always be wrong for one of them.
- **Next track**, for music only.
- **The now-playing line**, as text under the controls: "Washed Up by HoliznaCC0. CC0." with a link to the source page. For CC BY: "Meditation Impromptu 02 by Kevin MacLeod (incompetech.com). CC BY 4.0. Shortened and re-encoded." For noise: "Brown noise, made in your browser."
- **Mix with key sounds: no ducking.** Lowering the background on each key makes it pump in time with the typing, which is the opposite of calm. Lowering it for a whole run adds a rule a person has to discover. Two volumes are enough (question 32).
- **Stop timer: not at first.** A typing run is minutes long, and a person can press pause. If people ask, a "stop after 25 or 50 minutes" choice with a 10-second fade is half a day of work (phase 4).
- **When a run ends,** the sound keeps playing. It is a background, not part of the run.
- **When the tab is hidden,** it keeps playing; the person chose it. Phones may stop it anyway (C4.4).

### C4.2 Shared audio

`sounds.js` makes its own `AudioContext` (`ensureCtx()`, `latencyHint: "interactive"`). The background uses the same context, through a small new module (`engine/audio-context.js`) that both import, with two gain stages: key sounds and background. iOS limits how many contexts a page may hold, and one context keeps one audio session. Music plays through an `<audio>` element, not through the context (4.4 explains why). When nothing is playing, the context is suspended, so the audio hardware can sleep and save battery. `live()` in `sounds.js` already resumes it before a key sound.

### C4.3 Across pages: the honest trade-offs

GuerillaType is many real pages. When a person follows a link, the browser throws the old page away, and any sound in it stops. The options:

| Option | What it means | For | Against |
|---|---|---|---|
| A. Typing pages only, with a resume (recommended) | The player lives on practice (zen included), lessons, drills, your texts and the reader. Leaving one stops the sound. The next typing page shows the toolbar button in its "paused" state with the now-playing line, and one press resumes. With "Start with my first key" on (off at first), the first key of the next run starts it. A key press counts as a gesture, so no browser blocks it. | Small, fits the site as it is, no surprise sound on a page that is not for typing, honest. | A pause at each page change. Moving between typing pages costs one press, or nothing with the first-key choice. |
| B. Every page, resuming on its own | A small player on every page that tries to resume after each navigation. | Sound follows the person everywhere, where allowed. | Chrome allows sound on a later page once "the user has interacted with the domain" (Chrome's autoplay policy), so it would often work there. Safari and Firefox are stricter and often refuse. The result would work in one browser and not another, still with a gap at each page, plus a resume button on every page for the browsers that refuse. |
| C. A pop-out player window | "Open the player in its own window": a small same-site page in a separate window that keeps playing while the main tab moves. | Truly continuous, in every browser. | A second window to manage. Popup blockers. Poor on phones, where it becomes a second tab. Document Picture-in-Picture (Chrome, desktop) does not help: its window closes when the page that opened it navigates. |
| D. Make the site a single-page app | Intercept every link and swap content in place, as the reading site does. | Continuous everywhere. | A rewrite of navigation, history, focus and every page's start-up for one feature. It would break the offline and upgrade guarantees the gates check. Not worth it. |

**Back and forward.** A page restored from the browser's back-forward cache comes back with its sound paused. On `pageshow` it shows the resume state, the same as A.

**Media Session.** For music (an `<audio>` element), `navigator.mediaSession` gives the track and artist to the system. The lock screen, a phone's notification shade and a keyboard's media keys can then play, pause and skip, with the site's icon as artwork. Chrome shows this only for media elements, so noise made with Web Audio gets no system controls. That is acceptable; a page could fake it with a silent `<audio>`, but that is a hack and is not proposed.

### C4.4 Phones

What is known, and what step 0 must measure on real devices:

- **iPhone, silent switch.** Web Audio follows the ring and silent switch, so with the switch on silent, the noise and the loops are muted, as the key sounds are today. An `<audio>` element plays regardless, so music plays. WebKit has an early version of the W3C Audio Session API (`navigator.audioSession`). Whether setting its type to "playback" lets Web Audio play through the silent switch must be tried on an iPhone before the site relies on it. Until then, the Settings hint says so plainly: "On an iPhone, the silent switch mutes sounds made in your browser."
- **iPhone, volume.** iOS does not let a page set an `<audio>` element's volume; the phone's buttons rule it. Routing music through Web Audio would make the slider work, but would also put music under the silent switch. Proposal: on iOS, leave music on the element and say under the slider "On an iPhone, use the phone's volume buttons for music." Step 0 confirms.
- **Background and locked screen.** Mobile browsers often suspend Web Audio when the screen locks or another app comes forward. An `<audio>` element with Media Session usually keeps going on Android and may on iOS. The site does not promise either; it resumes cleanly when the page returns (the context's state change shows the paused button).
- **Battery.** A running context keeps the audio hardware awake. It is suspended whenever nothing plays.

### C4.5 Accessibility

- **No sound on load, ever.** Sound starts only from a press of play, or from the first key when the person has turned on "Start with my first key". That meets WCAG 1.4.2 (Audio Control): there is always a pause button and a separate volume, and nothing starts by itself.
- **Screen readers.** A background sound can mask speech. The volume starts low (30%), and the Settings hint says the sound can be paused from the More menu at any time. The toolbar button is in the Tab order and is never inside the typing input's key capture (`input-capture.js` skips menus and buttons).
- **Labels.** The picker is a labeled `<select>` with `<optgroup>`s (as Sound theme is). The volume is a labeled range with `aria-valuetext` ("30%"). The toggle has `aria-pressed`. The now-playing line is plain text; a change of track is announced once through a polite status, and nothing is announced while it plays.
- **Keyboard.** Everything is reachable by Tab, and the More menu item follows the menu pattern quick-settings.js already uses. A keyboard shortcut is not proposed; the site's shortcuts are few and each has a reason.
- **Reduced motion.** Irrelevant: the player has no animation beyond the menu's own.
- **Icons.** Lucide only. `play`, `pause`, `volume-2` and `timer` are in `src/assets/img/icons/` already. `music`, `volume-x`, `cloud-rain` and `waves` would be added from lucide-static the same way the others were.

### C4.6 Where the controls live

- **Settings, Sound section:** a new group "Background sound" after the key sound group. It holds the picker, Play and Pause, the volume, "Start with my first key" (off), the now-playing line with its credit, and the hints about size and phones. The section's subtitle "Sounds for each key, for a mistake and for the end of a timed test. Sound starts off." becomes "Sounds for each key, for a mistake, for the end of a timed test, and a background sound. Sound starts off." If a gate pins that sentence, the gate changes in the same commit.
- **Quick settings (the practice page's More menu):** the owner decided on eight items on 1 November. Proposal: rename the "Key sound" item to "Sound" and give its submenu two short lists, key sound and background sound (Off, Brown noise, Rain, Music shuffled, and the one in use), plus the background volume and Play or Pause. That keeps the item count at eight (question 31). The More menu hides this group during a run, as it does now, so the toolbar button is how a person pauses mid-run.
- **The toolbar button:** shown on the typing pages only while a background sound is chosen and was playing (or is playing). It is one Lucide icon button (`volume-2` playing, `volume-x` paused) beside More. It fades with focus mode, like the rest of the toolbar.
- **The reader:** the same button in the reader's bar, beside Type this book, the text size, Print and Zen reading (`task/reader-paragraphs`). It stays reachable in zen reading, as in practice zen, and it is the one control of part C that is shared with parts A and B (D1).

### C4.7 Saved choices

- **Profile preferences**, saved through `util/pref-write.js` like the key sound, so they follow a profile and sync with an account: `bgSound` ("off" at first), `bgVolume` (0.3), `bgFirstKey` (false). The background keys are added to `SOUND_KEYS` beside `soundTheme`.
- **Per tab, not saved for good:** whether it was playing when the page was left (`sessionStorage`, read inside `try`). That is what makes the next typing page offer a resume rather than start silently.
- **No analytics event** (question 37).

---

## C5. Credits

- **`THIRD-PARTY-NOTICES.md`:**
  - A row in the top table: "Background sound: N recordings from ..., CC0 (n) and CC BY 4.0 (m)". The counts come from the data, not typed by hand.
  - A new section, "Background sound", in the form of "Recorded key sounds". Each file gets its source page, author, license (quoted as the page states it), the date checked, the source file name, and what was changed: the cut points, the crossfade, the loudness change, the re-encoding.
  - The Cynic Project's requested credit line, quoted as given.
- **`/license/`:** a "Background sound" item generated from the same data as the Settings picker (a new `src/_data/bgSounds.js` reading the catalog, as `soundThemes.js` reads `SOUND_THEMES`). It names each track, its creator, its source page and its license. CC BY rows also say "changed: shortened and re-encoded", which CC BY 4.0 asks for. It says "Each file is downloaded only when you play it", which is true in both builds.
- **The now-playing line** (C4.1) names the track and its creator wherever it plays, with a link to the source. For CC BY that is the credit "reasonable to the medium" the license asks for. The /license/ page and the notices carry the full record.
- **CHANGELOG.md:** one entry per phase.

---

## C6. How it is built

**Files** (names indicative):

- `src/assets/js/engine/audio-context.js`: the shared, lazily created context (moved out of `sounds.js`, which imports it).
- `src/assets/js/engine/bg-sound.js`: the catalog (`BG_SOUNDS`, rows like `SOUND_THEMES`: id, name, kind `noise` / `loop` / `music`, file, bytes, seconds, credit), plus start, stop, volume, next and state.
- `src/assets/js/engine/bg-noise.js`: the FFT, the colored-noise buffers and the rain, fan and waves textures, run in a worker for the buffer build.
- `src/assets/js/bg-sound-ui.js`: the toolbar button, the now-playing line and the resume state.
- `src/assets/audio/`: the files.
- `scripts/make-bg-audio.mjs`: from the source files (kept out of the repository), the cut, the crossfade, `loudnorm` and the encode, with each step recorded in a table the notices quote.

**Gate:** `scripts/check-bg-sound.mjs`, `npm run bg-sound`.

- *Node half:*
  - Every catalog row has a file that exists, under 8 MiB, with all of `/assets/audio/` under 40 MiB.
  - Every row has a credit with a license in the allowed set (CC0 1.0, CC BY 3.0, CC BY 4.0), a source URL and a check date.
  - Every file has a section row in THIRD-PARTY-NOTICES.md.
  - No license string contains NC, ND or SA.
  - The noise generator's spectrum falls by the right slope (0, 3 and 6 dB per octave, within tolerance), and its buffer joins its end to its start with no step.
- *Browser half:*
  - The practice page loads with no request under `/assets/audio/` and no `AudioContext`.
  - Play creates the context, and the background gain follows its own volume while the key sound volume is untouched.
  - Leaving the page and coming back shows the resume state, not sound.
  - Every control has an accessible name and is reachable by Tab.
  - The service worker never stores a file under `/assets/audio/`.
  - The music player asks for ranges (206) and plays.

**Other gates touched:** `look` (no autoplay warning), `upgrade` (an old page with the old worker meets the new audio rule), the Settings and quick-menu gates (the new group and the renamed item), `voice` (the new copy), `screen-reader`.

---

## C7. Phases and costs

| Phase | What | Work | New weight |
|---|---|---|---|
| 0. Measure | On Chrome, Firefox and Safari (desktop), and on an iPhone and an Android phone: resume after a same-site page change, the silent switch with Web Audio and with `<audio>`, `navigator.audioSession`, play with the screen locked, and Media Session. A short table in this note. | 0.5 day | none |
| 1. Noise | The shared context, the noise engine (white, pink, brown, rain, fan, waves), the Settings group, the More menu change, the toolbar button, resume, preferences, the gate's node half and most of its browser half, copy and changelog. | 3 days | about 11 KB of script, loaded only on play |
| 2. Recorded ambience | The cutting script, 2 to 4 loops (rain and forest at least), the crossfading loop player, the service worker rule and `_headers`, the notices section, the /license/ item and the now-playing line. | 2 days | about 2.5 MB |
| 3. Music | 8 to 12 tracks, the streaming player, shuffle and next, Media Session, the iOS volume note, credits and the rest of the gate. | 3 days | about 25 to 30 MB |
| 4. Later, if wanted | A stop timer; two layers at once (noise under music), each with its own volume; a cafe or fire if a CC0 recording is found. | 1 day | small |
| **Total** | | **about 9.5 days** | **about 28 to 33 MB** |

**Running cost:** none. Pages serves static files without a stated limit, and nothing new runs on a server.

## C8. Built (8 November 2026, `task/background-sound`)

Phases 0 to 3, as the owner answered on 7 November. Phase 4 (a stop timer, layers) is not built.

**Phase 0, what could be measured here.** No phone or Mac was at hand, so the measurements on real devices are left for the owner (the list below). Measured in Chromium 153 (headless, the gates' browser): the AAC files decode with the encoder's priming already removed (the decoder honors the file's edit list: `rain-1.m4a` decodes to exactly 46.000 s, its 45 s and the repeated second); music asks for ranges (`bytes=0-`) and plays from a 206; a press makes one running AudioContext and a page change leaves none; the back-forward cache brings the page back with the sound stopped and offered again. Still to try on devices: the silent switch with Web Audio and with `<audio>` on an iPhone (Settings says the switch mutes every background sound but the music, as WebKit documents it), `navigator.audioSession` (not used), play with the screen locked, Media Session on Android and iOS, and whether Safari starts a sound when the player had to be loaded inside the press (it is loaded ahead, when a sound is chosen, so that is rare).

**What a visitor gets.**
- Settings > Sound > Background sound: the picker (Off; Made in your browser: brown, pink, white noise, rain, fan, waves; Recorded: rain, forest, cafe, waves; Music: All music, shuffled, and each track), Play or Pause, Next track while the music is shuffled, the background volume (30% at first), Start with my first key (off at first), and a line naming what plays with a link to its source. Sound's subtitle now names the background sound.
- More > Quick settings: "Key sound" is now "Sound", with the key sound and its volume, then the background sound (Off, Brown noise, Rain recorded, All music shuffled, and the one in use) and its volume, then Play a sample, Play or Pause the background, and More sounds. Still eight items. Picking a background sound plays it.
- A sound button beside More on the typing pages (practice, its zen mode, lessons, drills, your texts, books), and in the reader's bar before Zen, shown only while a sound is chosen (html[data-bg-sound], set in the head from `tt:bg`, so it is there at the first paint and nothing moves). Volume icon on, crossed off when paused; aria-pressed; the accent when the last page left it playing. In Zen reading (the reader, or Read on the practice page) the same button sits in the top left corner, shown on a hover, a focus or a tap, like Leave Zen.
- Leaving a page stops the sound (pagehide); the next typing page or the reader offers it with one press, and music goes on from its track and second (sessionStorage `tt:bg-resume`). Paused by the person, it stays paused in that tab (`tt:bg-paused`), first key or not. A tab in the background keeps playing, as C4.1 decided.
- No analytics: `writePreference` never counts bgSound, bgVolume or bgFirstKey, and nothing in the player calls the tracker. The privacy page says both.

**How.** `engine/audio-context.js` (one context, a gain for the key sounds and one for the background; `sounds.js` uses it, and a closed context is replaced); `engine/bg-noise.js` (FFT synthesis, 2^20 samples, 2^21 for the waves, both ears from one FFT, built in `bg-noise-worker.js`, on the page if no module worker); `engine/bg-sound.js` (the three players, fades of 1 s in and 0.5 s out, the context suspended once nothing plays and no key sound is on, Media Session for music); `engine/bg-catalog.js` (the list, from `engine/bg-tracks.js`); `bg-sound-ui.js` (the buttons, Settings, the resume and the first key); `src/_data/bgSounds.js` (the picker and /license/). The loops loop by Web Audio between two points, sample for sample, rather than by two crossfading copies (C3.3): the crossfade is baked into each file by the script, and the file carries its first second again after its end, so neither the encoder's priming nor its padding reaches the join; `loopPoints()` moves the start by the priming only if a decoder kept it.

**The files.** `scripts/bg-audio-sources.json` is the list to change: every candidate with its source page, author, license as its page states it, and the date read; `"site": true` ships it. `scripts/make-bg-audio.mjs` downloads, cuts, evens every file to -20 LUFS with one gain (true peak at most -1.5 dBTP), encodes AAC-LC (80 kbps loops, 96 kbps music, as C3.1 chose), copies the chosen ones into `src/assets/audio/`, and writes `engine/bg-tracks.js`, the THIRD-PARTY-NOTICES.md section and table row, and `notes/background-music-candidates.md`. The noise is set to the same -20 LUFS (measured with ffmpeg's EBU R128 meter). On the site now: 4 loops and 10 pieces of music, 27.2 MB of the 40 MB budget, the largest file 3.6 MB. `/assets/audio/` passes straight through the service worker and has a year, immutable, in `src/_headers`.

**Sources.** All CC0 or public domain, each read on its own page on 8 November 2026. The cafe is on Commons ("Cafe ambiance" by Marble Toast, CC0, own work), so it did not wait for Freesound. A fire is still waiting for the owner's Freesound download (no CC0 or public-domain fire of good quality was found on Commons or OpenGameArt). Two CC0 water recordings on Commons by "Jarrod stanley" were left out: they are nominated for deletion as copied from YouTube. The music is my recommended 10 of 18 candidates; the owner listens and picks (`notes/background-music-candidates.md`). No CC BY music was needed, so no Kevin MacLeod.

**Gate.** `npm run background-sound` (`scripts/check-background-sound.mjs`): the node half (the list, the sources and licenses, the credits generated, the size budget, the noise's slopes, loudness and seamless join, the service worker and headers, no analytics, the pinned copy) and, with `_site` built, a browser half that serves the site itself with ranges: a new visitor, Quick settings, the volumes, across pages and the back-forward cache, the first key, a loop's points, music by ranges and Next, Settings, the reader and Zen, phones at 390 and 320 px, screen reader names, and offline noise with the server shut down. Only the gate's Chromium gets `--autoplay-policy=no-user-gesture-required`.

---

# Part D. Together

## D1. What the three share

- **The reader and zen reading** (`task/reader-paragraphs`, in progress). Wikipedia articles open in it; highlights are drawn and made in it; the background sound button sits in its bar. All three must work inside zen reading, which hides the site's header, menus and footer, so their controls belong to the reader, not to the header. The reader's keys are Enter, the arrows, J, K, Z and Escape; part B adds H, N and S, and part C adds none. A tap that reads a paragraph alone must not fire when a selection ends.
- **The reader's bar** gets crowded: Type this book, chapters, text size, Print, Zen reading, then Highlights and notes (part B) and the background sound button (part C, only while a sound is chosen). On a phone the less used of them (Print, text size) move into a More button in the bar, as the practice page does.
- **Settings.** A new section, **Reading**, after Look: the reader's text size (now only in the reader's bar), zen reading, highlights while typing, and a preview of the highlight styles. **Background sound** goes in **Sound**, as part C proposes: it plays under typing as well as reading, and it sits with the key sound's volume. **Quick settings** (the More menu, eight items since 1 November) gets nothing for Wikipedia or highlights; part C renames "Key sound" to "Sound" with both lists inside, so the count stays eight (question 31).
- **The service worker** (`src/sw.njk`). Two new paths go straight to the network and are never stored: `/wikipedia-api/` (no search words in a cache; part A) and `/assets/audio/` (range answers cannot be cached, and the runtime cache is emptied every deploy; part C). One change, one gate check for both.
- **Storage and sync.** Small choices are profile preferences, synced as today: background sound's `bgSound`, `bgVolume` and `bgFirstKey`, the highlight settings. Anything large goes to IndexedDB per profile, not the profile's one localStorage value: highlights, and a Wikipedia article's text (device only). Every new synced record is folded per item by its time, with deletion records, as `sync/merge.js` does for reading places. Device-only items (your texts and their highlights, a downloaded article's text) never enter the profile.
- **The privacy page.** One pass covering parts A and B, true with accounts on and off. Part C needs no change: nothing leaves the device, and its files come from this site.
- **The license page and THIRD-PARTY-NOTICES.md.** Wikipedia's CC BY-SA 4.0 (part A) and the background recordings (part C) each get an entry, generated from data where the site already does that.
- **Analytics.** None of the three sends anything that names what a person reads, searches, highlights or listens to (questions 1, 37).
- **The plain-key typing rule** from the style review, which Wikipedia needs and highlights' matching anticipates.

## D2. One order

1. Zen reading and the paragraph view land (`task/reader-paragraphs`), and the plain-key typing rule (`task/style-review`). Both are under way and outside this plan.
2. **The two measurements, 1 day:** W0 (does Wikimedia answer our Function from Cloudflare's addresses?) and part C's phase 0 (sound across pages and on phones). Each can change its part's plan, so both come before any building.
3. **Settings' Reading section and the service worker change**, 0.5 day, shared by everything after.
4. **Wikipedia to search and read**, W1 and W2, 6 days. The owner's first request.
5. **Highlights' foundations**, H1 and H2, 5 days: anchoring and storage, needed before any highlight is shown.
6. **Highlights in the reader**, H3, 4 days, on every library text and Wikipedia.
7. **Typing Wikipedia**, W3 and W4, 5.5 days.
8. **Background noise**, part C phase 1, 3 days: small, independent, nothing to download.
9. **Highlights on the practice page, the highlights page, print**, H4 and H5, 4.5 days.
10. **Recorded ambience and music**, part C phases 2 and 3, 5 days, once the owner has chosen the tracks (question 30).
11. **Later:** more Wikipedia languages (W5, a day each) and part C's phase 4 (a stop timer, layers), if wanted.

| Part | Days |
|---|---|
| A. Wikipedia (English) | 12 |
| B. Highlights and notes | 13.5 |
| C. Background sound | 9.5 |
| Shared (Reading section, service worker) | 0.5 |
| **All three** | **about 35.5** |

Each step ships on its own `task/` branch, with its gates, its CHANGELOG entry and its copy, so the owner can stop after any of them.

## D3. Questions for the owner

Each has options and a recommendation (marked).

**Wikipedia**

1. **Where requests go.** (a) The browser asks Wikipedia directly; (b) **our own Function, cached, with no log** (recommended: Wikipedia never sees a visitor's address, one place to follow Wikimedia's rules); (c) only a set of articles built ahead.
2. **What the page offers.** (a) Search only; (b) **search, today's featured article, and Random from Wikipedia's Vital articles, level 4 (10,013 topics)** (recommended); (c) the same with Random from all of Wikipedia, as the reading site does.
3. **The word filter.** (a) Not applied: articles are typed as written; (b) **applied only to what the site suggests (the random list and the featured card), never to an article's words** (recommended); (c) words masked in every article; (d) an article whose title has a filtered word is hidden from search too.
4. **Report this article.** (a) None; (b) **a Report button that opens the contact form filled in with the article, sent only when pressed** (recommended); (c) (b) and a Hide this article list per profile.
5. **How much to type.** (a) The introduction only; (b) **the whole article, its sections as chapters, with paging and resume spots, and the introduction alone as a quick choice** (recommended); (c) one section at a time.
6. **When an article changes.** (a) Always the newest version; (b) **the version you started on, kept on the device, with "A newer version is available" when there is one** (recommended).
7. **Accounts on: Wikipedia places and read marks.** (a) **Go to your account with the profile, as a book's do (the article's id, revision and title)** (recommended); (b) stay on the device.
8. **Stats and badges.** (a) **Its own mode; counts toward totals, streaks and XP; no personal best; no library badges** (recommended); (b) the same plus Wikipedia badges later; (c) counts toward the library badges.
9. **Languages after English.** (a) **The languages that have word lists here, one at a time, as asked** (recommended); (b) the reading site's eight; (c) English only.
10. **Its name in the menu.** (a) **"Wikipedia", in Library** (recommended); (b) "Articles".
11. **The contact Wikimedia asks for in the Function's User-Agent.** (a) **The site's contact page address** (recommended: no personal detail); (b) an email address made for it.
12. **Pictures.** (a) **None** (recommended: each has its own license, and they load from Wikimedia's servers); (b) the article's lead picture, sent through the Function.
13. **Short links for a Wikipedia run.** (a) **Allowed, as for a book page: the run and the article's reference, never its words** (recommended); (b) long links only.

**Highlights and notes**

14. **Where they can be made.** (a) The reader only; (b) **the reader and the practice page when no run is going** (recommended); (c) also during a run, with a key.
15. **How many styles.** (a) One; (b) **four, tinted from the theme and told apart by their lines** (recommended); (c) five colors, as the reading site.
16. **A note on the whole text,** as the reading site's per-book notes. (a) **Yes, one per text, above its highlights** (recommended); (b) notes on highlights only.
17. **A note's length.** (a) 1,000 characters; (b) **2,000, plain text with line breaks** (recommended); (c) longer, with Markdown.
18. **Across paragraphs and overlaps.** (a) **Across paragraphs within a chapter; no overlaps, a selection over a highlight extends or restyles it** (recommended); (b) within one paragraph only, as the reading site.
19. **Highlights on your own texts, with accounts on.** (a) **Stay on the device, as the texts do** (recommended); (b) synced without their quotes; (c) synced in full. Answered (a); reversed for a text that is in the account by release 41c, when the texts themselves began to sync.
20. **Highlights on library texts and Wikipedia, with accounts on.** (a) **Synced to your own account, private** (recommended); (b) device only.
21. **Limits.** (a) **5,000 highlights per profile, 2,000 characters a note, 10,000 for a whole-text note** (recommended); (b) other numbers.
22. **Where the list of all highlights lives.** (a) **`/highlights/`, under You** (recommended); (b) under Library; (c) only in each text's panel.
23. **Export.** (a) **Markdown and plain text, per text and all, plus the backup file** (recommended); (b) the backup file only.
24. **Print.** (a) **A "With my highlights and notes" choice when printing from the reader** (recommended); (b) never printed.
25. **Highlights while typing.** (a) **Hidden during a run, with a setting to show them as an underline** (recommended); (b) always shown; (c) never shown.
26. **Settings.** (a) **A new Reading section after Look (text size, zen reading, highlights); background sound in Sound; nothing new in Quick settings for Wikipedia or highlights** (recommended); (b) everything of the three in one Reading section, background sound included; (c) no new section, spread into Look.
27. **A highlight that cannot be found after a text changes.** (a) **Kept and listed, with Find it again and Delete** (recommended); (b) deleted after a time.

**Background sound**

28. **How much to build first?**
   - (a) Noise only (C7, phases 0 and 1).
   - (b) Noise and recorded ambience (0 to 2).
   - (c) All three (0 to 3).

   *Recommendation: (c), shipped in that order. Noise alone already beats the reading site's one rain loop, and each phase stands on its own.*
29. **Where does the sound play?**
   - (a) Typing pages only, with a one-press resume on the next one.
   - (b) Every page, resuming on its own where the browser allows.
   - (c) Also a pop-out player window for those who want it truly continuous.

   *Recommendation: (a). It works the same in every browser and never surprises anyone on a page that is not for typing. Add (c) later only if people ask.*
30. **Which music?**
   - (a) CC0 only: lo-fi (HoliznaCC0), ambient piano (The Cynic Project), classical piano (Open Goldberg, Musopen's Chopin).
   - (b) Also Kevin MacLeod's CC BY 4.0 pieces.
   - (c) No music, noise and ambience only.

   *Recommendation: (a), about 10 tracks, with (b) only where (a) leaves a gap. The owner listens and picks; I can prepare a short list of 15 with links.*
31. **The More menu.**
   - (a) Rename "Key sound" to "Sound", with both lists inside, so it keeps eight items.
   - (b) A ninth item, "Background sound".

   *Recommendation: (a). It keeps the 1 November decision of eight items.*
32. **Mixing with key sounds.**
   - (a) Two separate volumes, no ducking.
   - (b) The background drops a little during a run.
   - (c) It dips on each key.

   *Recommendation: (a).*
33. **A cafe and a fire.** No good CC0 recording was found where this machine could reach. Options:
   - (a) The owner downloads two or three CC0 recordings from freesound.org with their own account (I would list candidates and check each license).
   - (b) Leave them out.
   - (c) Synthesize a cafe. It would sound artificial.

   *Recommendation: (a) if convenient, otherwise (b). Not (c).*
34. **One sound or layers?**
   - (a) One background sound at a time.
   - (b) Layers, such as brown noise under rain, each with its own volume, like the ambient mixers.

   *Recommendation: (a) now, (b) as phase 4 if asked for.*
35. **Where the files live.**
   - (a) In the repository, served by Pages, under a 40 MiB budget.
   - (b) A Cloudflare R2 bucket on its own address.

   *Recommendation: (a). Move to (b) only if the catalog passes about 50 MB.*
36. **Offline.**
   - (a) Noise offline, recordings from the browser's ordinary cache.
   - (b) A "keep for offline" button that stores chosen tracks.

   *Recommendation: (a).*
37. **Counting use.**
    - (a) No analytics event.
    - (b) One anonymous Umami event when a background sound starts, with only its kind (noise, loop or music).

    *Recommendation: (a). Nothing in the plan needs the number.*
38. **"Start with my first key."**
    - (a) Offer it, off at first.
    - (b) Don't offer it; always press play.

    *Recommendation: (a). It is the only way to keep sound going from page to page with no press, and the person opts in.*
39. **Stop timer.**
    - (a) Not now.
    - (b) "Stop after 25 or 50 minutes", with a fade.

    *Recommendation: (a), revisit after launch.*

## Sources

Checked on 7 November 2026. [checked] marks a fact measured in this research rather than read on a page.

- [S1] The reading site's home page
- [S2] The reading site's pricing page and FAQ
- [S3] The reading site's Wikipedia page and the scripts it loads (search, the "featured" cards from `generator=random`, the language menu)
- [S4] The script loaded by an article page on the reading site (fetch, cache, User-Agent, section split, math stripping)
- [S5] The reading site's article page for Albert Einstein
- [S6] Wikimedia Terms of Use, section 7, https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use (in effect since June 7, 2023)
- [S7] Wikipedia:Reusing Wikipedia content, https://en.wikipedia.org/wiki/Wikipedia:Reusing_Wikipedia_content
- [S8] Wikimedia User-Agent policy, https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy
- [S9] API:Etiquette, https://www.mediawiki.org/wiki/API:Etiquette
- [S10] Wikimedia Foundation API Usage Guidelines, https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_API_Usage_Guidelines (version 1.0, August 26, 2024)
- [S11] Wikimedia APIs/Rate limits, https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits, and Access policy, https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy
- [S12] Extension:TextExtracts, https://www.mediawiki.org/wiki/Extension:TextExtracts
- [S13] API:REST API/Reference, https://www.mediawiki.org/wiki/API:REST_API/Reference
- [S14] RESTBase deprecation, https://www.mediawiki.org/wiki/RESTBase/deprecation; the featured feed's move to Wikifeeds, https://phabricator.wikimedia.org/T263133 and https://phabricator.wikimedia.org/T336759
- [S15] Wikimedia Foundation Privacy Policy, https://foundation.wikimedia.org/wiki/Policy:Privacy_policy
- [S16] Cloudflare Workers limits, https://developers.cloudflare.com/workers/platform/limits/
- [S17] Wikipedia Manual of Style, Apostrophes and Quotation characters, https://en.wikipedia.org/wiki/Wikipedia:Manual_of_Style
- [S18] Wikipedia:Content disclaimer, https://en.wikipedia.org/wiki/Wikipedia:Content_disclaimer
- [S19] Wikipedia:Vital articles, https://en.wikipedia.org/wiki/Wikipedia:Vital_articles (counts as of November 1, 2026)
- [S20] Wikipedia:Featured articles, https://en.wikipedia.org/wiki/Wikipedia:Featured_articles
- [S21] Cloudflare Pages Functions pricing, https://developers.cloudflare.com/pages/functions/pricing/
- [S22] The reading site's plan list in its scripts: members get "Personal notes & highlights", "Cloud storage & sync"
- [S23] The scripts loaded by a book page on the reading site (highlight colors, `paragraphIndex` with `startOffset` and `endOffset`, the messages quoted, the notes editor and its limit)
- [S24] A book page on the reading site
- [S25] W3C Web Annotation Data Model, sections 4.2.4 (Text Quote Selector) and 4.2.5 (Text Position Selector), https://www.w3.org/TR/annotation-model/
- [S26] Hypothesis, "Fuzzy Anchoring", https://web.hypothes.is/blog/fuzzy-anchoring/
- [S27] MDN, CSS Custom Highlight API, https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API

Measured in this research [checked]: the featured feed's headers and contents for November 7, 2026 (today's featured article: "Premise"); the REST page HTML for Albert Einstein (1,580,586 bytes, revision 1383620073, `Access-Control-Allow-Origin: *`); a 429 with `Retry-After: 42` from the Action API on the third request; a prototype cleaning of that HTML (153 paragraphs, 85,222 characters); the size of `src/data/books` (187 MB, 271 files).

### Sources for part C

All read on 7 November 2026.

- The reading site: its home, pricing, FAQ, llms.txt, key-sound and book pages and the scripts they load (the membership copy for `ambient_sounds`, and the sound list with its one `rain` row).
- The configurable test: `notes/settings-parity.md` (1 November 2026).
- The racing game: a guide on a help site
- Pixabay Content License summary: https://pixabay.com/service/license-summary/
- Free Music Archive, HoliznaCC0: https://freemusicarchive.org/music/holiznacc0/ and the track and album pages in 2.3.
- OpenGameArt item pages in 2.2 and 2.3.
- Wikimedia Commons API (`action=query`, `prop=imageinfo`, `extmetadata` LicenseShortName) for the Open Goldberg and Musopen Chopin files.
- Open Goldberg Variations: https://www.opengoldbergvariations.org/
- Internet Archive metadata: https://archive.org/metadata/musopen-chopin-complete-works-flac
- Incompetech license page: https://incompetech.com/music/royalty-free/licenses/ and its catalog, https://incompetech.com/music/royalty-free/pieces.json
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Chrome autoplay policy: https://developer.chrome.com/blog/autoplay
- Opus support: https://caniuse.com/opus

## The owner's answers (November 7, 2026)

Wikipedia
1. Fetching: the option that costs nothing and is best in class: our own Cloudflare Pages Function with caching and no logs, on the free plan (which cannot bill; at its daily limit it refuses requests). Visitors stay private from Wikipedia.
2. Offer: search, today's featured article, and a random pick from the vital articles.
3. Word filter: not applied to Wikipedia at all.
4. Report button: none.
5. Typing: the whole article, sections as chapters; the introduction alone as a quick choice.
6. Article changes: keep the version started on, with a note when a newer one exists.
7. Sync (accounts on): place and read marks sync like books.
8. Stats: its own mode; counts toward totals, streaks and the new skill XP; no personal best; no library badges.
9. Languages: the site's word-list languages, one at a time, after English.
10. Name: "Wikipedia", in Library.
11. Contact in the User-Agent: the site's contact page address (never an email address).
12. Pictures: the lead picture, through our Function, only when its license allows (check each file's license; credit it).
13. Short links: allowed.

Highlights and notes
1. Where: the reader, and the practice page when no run is going.
2. Styles: four, tinted from the theme, each with its own underline.
3. A note on the whole text: yes, one per text.
4. Notes: longer, with Markdown.
5. Span: across paragraphs within a chapter, no overlaps.
6. Own texts (accounts on): highlights stay on the device. (Reversed by release 41c for a text that is in the account; on one kept on this device only they still stay.)
7. Library texts and Wikipedia (accounts on): sync privately.
8. Limits: no set limit beyond the browser's storage.
9. List of all highlights: /highlights/ under You.
10. Export: Markdown and plain text, plus the backup file.
11. Print: optional, with or without highlights and notes.
12. While typing: hidden during a run, with a setting to show them as an underline.
13. Settings: a new Reading section; background sound stays under Sound.
14. A highlight that can no longer be found: kept and listed with "Find it again".

Background sound
1. Scope: noise, then recorded ambience, then music.
2. Where: typing pages only, with a one-press resume.
3. Music: CC0 only, about 10 tracks; Kevin MacLeod (CC BY) only to fill a gap; the owner listens and picks.
4. More menu: "Key sound" becomes "Sound", with both lists; still eight items.
5. Mix: two volumes, no dipping.
6. Cafe and fire: the owner fetches CC0 recordings from Freesound; otherwise left out.
7. One sound at a time for now.
8. Files: in the site, under 40 MB.
9. Offline: noise works offline; recordings use the browser's cache.
10. Analytics: none.
11. "Start with my first key": offered, off at first.
12. Stop timer: not now.

## Built: Part A, Wikipedia (November 8, 2026, `task/wikipedia`)

English only (W0 to W4). W5, more languages, is not started: the language is in every address, cache key and slug, so a language is its host in `lib/wikipedia/api.js` `LANGS`, its section names in `src/assets/js/wikipedia/clean.js` `DROP_SECTIONS` and `LEAD_TITLE`, its vital list, and its word on the page.

### What a visitor gets

- **/wikipedia/** (Library menu and the phone's Library sheet, after Fables and parables): a search box (Enter or Search, never per key), Today's featured article as a card (title, short description, first lines, Read and Type), Random article (one of the vital articles, level 4, from `src/data/wikipedia/vital-en.json`, fetched only when pressed), Recent articles (newest first, read mark, paragraphs typed, Delete with a confirmation), and the line "Wikipedia is written for adults, and nothing here filters it."
- **The reader**, `/read/?wiki=en:<pageId>`: sections as chapters ("Introduction" first), the lead picture with its credit when its license allows, the short description, sections and words, a time at the person's own average speed (last twenty runs, three at least, else left out), Type the introduction, Read it on Wikipedia, and the attribution under the text. A note and Get the newer version when Wikipedia has a newer revision; the place is carried to the same paragraph of the same-named section when it can be found.
- **Typing**, `/practice/?book=wiki:en:<pageId>&ch=N&page=M` (and `&intro=1` for the introduction in one run): a book in every way (pages cut by length, resume spots, typed marks, Read in the bar, auto-advance under its own key "wikipedia"), with the attribution in the caption under the text.
- **Stats**: the run is recorded as mode `wikipedia` ("Wikipedia" on the stats page); it counts toward totals, streaks, daily activity and skill XP; `TEST_MODES` does not include it, so no personal best; `achievements.js libraryProgress` skips `wiki:` slugs and the book badges need mode `book`, so no library badge.
- **Share**: a run that started at the top of its page shares `src=wk:<lang>-<pageId>-<rev>:<ch>:<page>` and `mode=wikipedia`, no words; the share page fetches that revision through the relay, cuts the page (`lib/og/resolve.js`) and shows it with the credit. Such a link may be shortened (it carries no words). A run resumed mid-page has no page to name and carries its words in the fragment, as a word test does; it is not shortened. The pre-built preview card names no article (the build cannot fetch one).

### How it works

- **The relay**, `functions/wikipedia-api/[[path]].js` over `lib/wikipedia/api.js` (pure, run by the gate in node): `search`, `about/<id>` (Action API: title, newest revision and time, description, lead picture with its license), `revision/<rev>` (Parsoid HTML, passed through after a look at its namespace; served with `Content-Security-Policy: sandbox; default-src 'none'`), `featured/<date>` (yesterday, today or tomorrow UTC only) and `picture/<id>` (only the thumbnail its own stored `about` named, from upload.wikimedia.org or thumb.wikimedia.org). Cache API keys hold the language and the words, page id or revision only; fresh for a day (search), an hour (about), 30 days (revision, picture), the rest of the UTC day (featured, five minutes to six hours), and a week longer as a stale stand-in. Nothing from the visitor's request is forwarded; the User-Agent and Api-User-Agent are `GuerillaType/1.0 (https://guerillatype.com/contact/; Wikipedia articles for typing practice)`. `maxlag=5` on the Action API; a 429 or 503 sets a per-instance wait from Retry-After (60 s when absent, 600 s at most); at most three upstream requests at once per instance, a line of eight, then 503. No console call anywhere. The browser never caches an answer (`Cache-Control: no-store`; the picture is `private, max-age=2592000`) and the service worker leaves `/wikipedia-api/` alone, before its HTML rule.
- **The cleaning**, in the browser with `DOMParser`, `src/assets/js/wikipedia/clean.js`. Kept: paragraphs, block quotations, and lists whose every item is a sentence of eight words or more that is not a citation. Dropped and counted: reference marks and lists, tables and boxes, pictures, code, other lists, pronunciation (IPA, respellings, listen links, and brackets left empty), glosses in other scripts in brackets, paragraphs under five words, paragraphs a plain key cannot type, and sections by name (See also, Notes, References, Further reading, External links, Gallery, Publications, Works, Discography, Filmography and their kin). Formulas: a simple one is written out from its TeX ("a² + b² = c²", "H₂O", "1/2"); anything harder (roots, Greek letters, sums) leaves its paragraph out. Superscript and subscript digits are typed with the digit (`plain-keys.js` gained ², ₂ and kin, × with x, ′ and ″ with ' and ").
- **Storage**: the profile's `wikipedia` map (`"en:<id>": { at, title, key, rev }`, 50 kept) and the reading place under `reading["wiki:en:<id>"]`, typed marks under `bookProgress["wiki:en:<id>"]`, spots under `resume["b:wiki:en:<id>:..."]`; the cleaned text per revision in IndexedDB `gt-wikipedia`, device only. Delete leaves reset notes `wiki:`, `read:wiki:` and `book:wiki:`. Delete everything in Settings deletes `gt-wikipedia` too.
- **Sync** (accounts on): `toBlob` carries `wikipedia`; `mergeWiki` folds per article by `at` (the record opened last wins, revision and title with it), resets applied to each side first, damaged records dropped, 50 kept; `READ_KEY` accepts `wiki:<lang>:<id>`; reconcile counts it as activity.
- **Hooks for the other branches**: the reader takes `lead`, `foot` and `source`, and sets `data-text-source` on `.reader` (`wiki:en:<id>:<rev>` for an article, `<kind>:<id>` for the rest) for highlights to attach to; `practice-read.js` takes `readAs`. Nothing else in the reader changed (its leave-Zen control, its bar and its keys are as they were).

### Where this differs from the plan, and why

- **The reader shows only what is typed.** The plan showed formulas in the reader and left them out of typing. Reader and practice page share paragraph indices for places, pages and typed marks, so both read one list of paragraphs; a formula's paragraph is left out of both, and the attribution says so. Simple formulas are written out instead, which kept most of the Pythagorean theorem article (87 paragraphs instead of 35).
- **Subsections are not headings.** An h3 or deeper runs on inside its h2's chapter without its heading: the reader has no headings inside a chapter, and typing a heading as a paragraph would fail the five-word rule anyway.
- **Straight quotation marks stay straight.** Wikipedia's Manual of Style uses them; curling them would be a guess (feet and inches) and one more change to note. Real dashes, curly marks and accents Wikipedia does use are kept and typed with plain keys.
- **Characters with no plain key** (°, ±, ß, ø, Greek and other scripts outside brackets) leave their paragraph out rather than stop a run halfway. Water loses about two dozen of its 150 paragraphs, most to the degree sign. If the owner wants those back, the choice is between writing ° out ("degrees") and letting the engine pass over a character with no key.
- **"Introduction"**, not the article's name, for the first chapter: the chapter list reads "1. Introduction, 2. Early life", and the quick choice is "Type the introduction".
- **Tab titles**: the reader's and the practice page's titles are "A Wikipedia article", because Umami sends `document.title` with every page view and event. The page's own heading names the article.
- **Analytics**: besides the plan's rules, no most-missed character or word is reported for a Wikipedia run (a word of an article says what was read), as for your own texts.
- **The word filter and the report button** are not applied or built (the owner's answers 3 and 4).
- **Pictures** (answer 12): only the lead picture, through the relay, when its own license is the public domain, CC0, CC BY or CC BY-SA and it is not marked non-free. Every recorded article but the featured one had an allowed picture.
- **Past runs on the stats page** share with numbers only: a stored session keeps the slug, not the revision, so its link names no page.

### W0: what was measured, and what the owner must check after release

Measured from this machine (one shared outgoing address, through a proxy), with the site's User-Agent, at one request every eight seconds or slower:

- Wikipedia answered every kind of request the relay makes: REST search, the Action API query and imageinfo, Parsoid revision HTML (Albert Einstein 1,588,293 bytes), the featured feed, and thumb.wikimedia.org for a picture.
- **Rate limits are real.** About one request in three got 429 with Retry-After of 13 to 52 seconds, even at that pace, and upload.wikimedia.org answered one picture with 429 and a Retry-After of more than 300 seconds, four times running. A shared address is treated as one client; Cloudflare's outgoing addresses will be shared too. The relay honors every Retry-After and serves cached copies meanwhile.
- `wrangler pages dev` ran the Function locally (workerd, through `scripts/wikipedia-dev.mjs relay`, since workerd cannot use this machine's proxy): search, about, a 1.6 MB revision, a picture, a cache hit on the second ask, the date refusal. It could not measure CPU time against the Free plan's 10 ms or the answers Cloudflare's own addresses get.

After the first deploy, the owner should check, on guerillatype.com itself (the Cache API stores nothing on *.pages.dev):

1. `/wikipedia/` shows today's featured article, and a search works. If either says "Wikipedia cannot be reached through this site right now", open `/wikipedia-api/en/search?q=test` in a browser: `{"error":"unreachable"}` with a Retry-After means Wikimedia is throttling Cloudflare's addresses; an HTML 1027 page means the day's 100,000 Function requests are used up.
2. Pages > Functions > the Function's metrics: CPU time per request for `/wikipedia-api/en/revision/*` (a long article is the heaviest), and errors.
3. A second search for the same words answers with `X-GT-Cache: hit` (the edge cache works).
4. Workers Logs and Logpush stay off for the Pages project, so nothing about requests is kept (the privacy page says the site keeps no record of who asked).
5. If Wikimedia throttles steadily, the remedy its rate-limit page names: write to Wikimedia's bot-traffic contact (on mediawiki.org's Rate limits page) asking for a higher limit for the User-Agent above, or use the API gateway with an access token (a secret binding the Function would read; no change to the page).
6. The featured feed lives on RESTBase, which Wikimedia is retiring (A2); when it moves, only `featuredPath` in `lib/wikipedia/api.js` changes.

### Gates

`npm run wikipedia` (`scripts/check-wikipedia.mjs`): node half (the relay against recorded answers in `scripts/fixtures/wikipedia/`, the cleaning of nine recorded articles in a bare Chromium page, sync) and, with BASE_URL, the browser half with `/wikipedia-api/` answered by the relay itself in node (search, featured, random, read, place, type the introduction to its end, the share link and page, resume, offline, failures, Delete, no request to Wikimedia from the browser, nothing in the service worker's caches). Fixtures are re-recorded with `node scripts/wikipedia-dev.mjs record`; the vital list is rebuilt with `node scripts/build-wikipedia-vital.mjs`.
