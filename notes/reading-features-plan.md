# Reading features: a plan (Wikipedia, highlights and notes, background audio)

Status: a plan only. Nothing here is built. Written on 7 November 2026, for the owner's requests of the same day:

- "TypersGuild allows users to type pretty much all of Wikipedia. I'd like that feature as well, create a plan and present it to me but don't enact anything yet."
- "TypersGuild also allows users to highlight and take notes on texts; our users should be able to do this cleanly as well."
- Background audio, planned on `task/ambient-plan` (`notes/background-audio-plan.md`), folded in here as part C.

The owner asked for one plan. Part A is Wikipedia, part B is highlights and notes, part C is background audio, and part D holds what the three share, the phased order, the effort, and every question for the owner in one numbered list. Every claim about another site or service has a source; the sources are numbered at the end ([S1] and so on). All requests made for this research used a plain User-Agent (`GuerillaType-research/1.0`) and carried no personal details.

## Summary

- **Wikipedia.** A new kind of text under Library: search any English article, today's featured article, a random pick from a curated list, and the articles you opened recently. An article opens in the reader with its sections as chapters, and types on the practice page as a book does, with resume spots and read marks. Requests go through a small Pages Function of our own, so Wikipedia never sees a visitor's address, and the answers are cached at Cloudflare's edge. The text is cleaned in the browser (references, tables, infoboxes, math, pronunciations and foreign-script glosses go), the revision a person starts on is kept on their device so their place never shifts under them, and every article carries Wikipedia's attribution: the title linked to the revision, the contributors, CC BY-SA 4.0, and a line saying what was left out. About 12 working days.
- **Highlights and notes.** Free for everyone, no account needed, on every library text, Wikipedia article and your own texts. Select text in the reader, or on the practice page when no run is going; choose one of four highlight styles; add a note. A list per text and one page across everything, with search and export as Markdown or plain text. Anchors carry the quoted text with its context and its position (the W3C Web Annotation model), so they survive a re-imported book, the coming change to curly quotes and real dashes, and an edited article; an anchor that cannot be found is kept and listed, never dropped. Stored per profile, in the backup file, and in sync when accounts are on; highlights in your own texts never leave the device. About 14 working days.
- **Background audio.** Part C, from `task/ambient-plan`.
- **What they share.** The reader and its zen mode (being built now on `task/reader-paragraphs`), a new Reading section in Settings, storage outside the one-value profile for anything large, and the sync fold.

---

# Part A. Wikipedia

## A1. What TypersGuild offers

TypersGuild is a Next.js site whose free plan includes "Type Wikipedia articles" [S1][S2]. What a visitor sees and chooses, read from its public pages and the scripts they load:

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
| **Browser fetches from Wikipedia** (TypersGuild's search) | Wikimedia | Wikimedia, for up to 90 days | No: a third party receives the address and what was searched | No cache of ours; the visitor's own 200-a-minute limit; breaks if an endpoint moves |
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

**Languages.** English first. The language is in every address and cache key from the start, so adding one is the section-name list, a check that its script is typeable on the keyboard layouts the site has, and its Vital articles list where one exists. Candidates: the languages that already have word lists here, or the eight TypersGuild offers (question 9).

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

## B1. What TypersGuild offers

On TypersGuild, "Personal notes & highlights" are a Premium feature ($4.99 a month), with uploads and sync [S2][S22]. From its home page and scripts:

- "In-Paragraph Highlights: Mark key passages while you type. Highlights stay anchored to the text." [S1]
- Five colors: yellow (the default), green, blue, pink and purple [S23].
- A highlight is stored as a paragraph index with start and end offsets [S23]. One may not cross paragraphs ("Highlights across paragraphs are not allowed.") or overlap another ("Overlapping highlights are not allowed.") [S23].
- A highlight can be copied ("Highlight copied to clipboard") and removed after a confirmation ("This will remove the saved highlight from this passage.") [S23].
- A book's page has tabs: Chapters, Notes, Highlights, Friends [S24]. Notes are one Markdown document per book, written in a rich editor, with a soft length limit on the free plan and "long notes" for Premium [S23].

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

The texts will change under the highlights: books are being re-ingested and re-split (`TODO.md` 1b), the style review is about to switch the library to curly quotes and real dashes, and Wikipedia articles are edited. Offsets alone break, as TypersGuild's would. The plan follows the W3C Web Annotation model: each highlight stores both a quote with its context and a position [S25], and is found again in steps, as Hypothesis (the web annotation tool) does [S26]. Every line of it is written fresh.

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
- **Your own texts** (question 19): their highlights stay on the device, as the texts do. A highlight holds a quote of the text, and the privacy page promises "the texts you import" never leave the device.
- **Nothing public.** Highlights and notes are never in a share link, a link preview, a public page or the analytics.
- **Privacy page** (draft, one paragraph, under "What stays on your device"):

> **Highlights and notes** stay on this device. {% if accounts %}Signed in, those on library texts and Wikipedia articles also go to your own account with the rest of the profile, so your other devices have them; those on your own texts never leave this device. {% endif %}Nobody else can see them. They are never in a share link, a link preview or the analytics.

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

# Part C. Background audio

(To be folded in from `notes/background-audio-plan.md` on `task/ambient-plan` when it is pushed.)

---

# Part D. Together

## D1. What the three share

- **The reader and zen reading** (`task/reader-paragraphs`, in progress). Wikipedia articles open in it; highlights are drawn and made in it; the highlight bar, the panel and their keys must work inside zen reading, which hides the site's header, menus and footer. Its keys today are Enter, the arrows, J, K, Z and Escape; this plan adds H, N and S. A tap that reads a paragraph alone must not fire when a selection ends.
- **Settings.** A new section, Reading, beside Look and Sound: reader text size (now only in the reader's bar), zen reading, highlights while typing, the highlight styles' preview, and the ones part C needs. Quick settings (the test's More menu) gets nothing for highlights or Wikipedia.
- **Storage and sync.** Anything large goes to IndexedDB per profile, not the profile's one localStorage value. Every new record is folded per item by its time with deletion records, as `sync/merge.js` does for reading places. Device-only items (your texts and their highlights, a downloaded article's text) never enter the profile.
- **The privacy page.** One pass covering all three, true with accounts on and off.
- **The plain-key typing rule** from the style review, which Wikipedia needs and highlights' matching anticipates.

## D2. One order

1. Zen reading and the paragraph view land (`task/reader-paragraphs`).
2. The plain-key typing rule lands (`task/style-review`).
3. W0, the Wikipedia spike: half a day that decides whether part A goes ahead as planned.
4. H1 and H2: anchoring and storage, which every later phase relies on.
5. W1 and W2: Wikipedia to search and read.
6. H3: highlights in the reader, Wikipedia articles included.
7. W3 and W4: typing Wikipedia.
8. H4 and H5: the practice page, the highlights page, print.
9. Part C's phases, where they fit (to be set when it is folded in).
10. W5: more languages.

Wikipedia and highlights together: about 26 working days, plus part C.

## D3. Questions for the owner

Each has options and a recommendation (marked).

**Wikipedia**

1. **Where requests go.** (a) The browser asks Wikipedia directly; (b) **our own Function, cached, with no log** (recommended: Wikipedia never sees a visitor's address, one place to follow Wikimedia's rules); (c) only a set of articles built ahead.
2. **What the page offers.** (a) Search only; (b) **search, today's featured article, and Random from Wikipedia's Vital articles, level 4 (10,013 topics)** (recommended); (c) the same with Random from all of Wikipedia, as TypersGuild does.
3. **The word filter.** (a) Not applied: articles are typed as written; (b) **applied only to what the site suggests (the random list and the featured card), never to an article's words** (recommended); (c) words masked in every article; (d) an article whose title has a filtered word is hidden from search too.
4. **Report this article.** (a) None; (b) **a Report button that opens the contact form filled in with the article, sent only when pressed** (recommended); (c) (b) and a Hide this article list per profile.
5. **How much to type.** (a) The introduction only; (b) **the whole article, its sections as chapters, with paging and resume spots, and the introduction alone as a quick choice** (recommended); (c) one section at a time.
6. **When an article changes.** (a) Always the newest version; (b) **the version you started on, kept on the device, with "A newer version is available" when there is one** (recommended).
7. **Accounts on: Wikipedia places and read marks.** (a) **Go to your account with the profile, as a book's do (the article's id, revision and title)** (recommended); (b) stay on the device.
8. **Stats and badges.** (a) **Its own mode; counts toward totals, streaks and XP; no personal best; no library badges** (recommended); (b) the same plus Wikipedia badges later; (c) counts toward the library badges.
9. **Languages after English.** (a) **The languages that have word lists here, one at a time, as asked** (recommended); (b) TypersGuild's eight; (c) English only.
10. **Its name in the menu.** (a) **"Wikipedia", in Library** (recommended); (b) "Articles".
11. **The contact Wikimedia asks for in the Function's User-Agent.** (a) **The site's contact page address** (recommended: no personal detail); (b) an email address made for it.
12. **Pictures.** (a) **None** (recommended: each has its own license, and they load from Wikimedia's servers); (b) the article's lead picture, sent through the Function.
13. **Short links for a Wikipedia run.** (a) **Allowed, as for a book page: the run and the article's reference, never its words** (recommended); (b) long links only.

**Highlights and notes**

14. **Where they can be made.** (a) The reader only; (b) **the reader and the practice page when no run is going** (recommended); (c) also during a run, with a key.
15. **How many styles.** (a) One; (b) **four, tinted from the theme and told apart by their lines** (recommended); (c) five colors, as TypersGuild.
16. **A note on the whole text,** as TypersGuild's per-book notes. (a) **Yes, one per text, above its highlights** (recommended); (b) notes on highlights only.
17. **A note's length.** (a) 1,000 characters; (b) **2,000, plain text with line breaks** (recommended); (c) longer, with Markdown.
18. **Across paragraphs and overlaps.** (a) **Across paragraphs within a chapter; no overlaps, a selection over a highlight extends or restyles it** (recommended); (b) within one paragraph only, as TypersGuild.
19. **Highlights on your own texts, with accounts on.** (a) **Stay on the device, as the texts do** (recommended); (b) synced without their quotes; (c) synced in full.
20. **Highlights on library texts and Wikipedia, with accounts on.** (a) **Synced to your own account, private** (recommended); (b) device only.
21. **Limits.** (a) **5,000 highlights per profile, 2,000 characters a note, 10,000 for a whole-text note** (recommended); (b) other numbers.
22. **Where the list of all highlights lives.** (a) **`/highlights/`, under You** (recommended); (b) under Library; (c) only in each text's panel.
23. **Export.** (a) **Markdown and plain text, per text and all, plus the backup file** (recommended); (b) the backup file only.
24. **Print.** (a) **A "With my highlights and notes" choice when printing from the reader** (recommended); (b) never printed.
25. **Highlights while typing.** (a) **Hidden during a run, with a setting to show them as an underline** (recommended); (b) always shown; (c) never shown.
26. **Settings.** (a) **A new Reading section (text size, zen reading, highlights, and part C's settings); nothing new in Quick settings** (recommended); (b) spread into Look and Sound.
27. **A highlight that cannot be found after a text changes.** (a) **Kept and listed, with Find it again and Delete** (recommended); (b) deleted after a time.

**Background audio**

(Part C's questions, renumbered from 28, when it is folded in.)

## Sources

Checked on 7 November 2026. [checked] marks a fact measured in this research rather than read on a page.

- [S1] TypersGuild home page, https://typersguild.com/
- [S2] TypersGuild pricing, https://typersguild.com/pricing, and FAQ, https://typersguild.com/faq
- [S3] TypersGuild /wiki, https://typersguild.com/wiki, and the scripts it loads (search, the "featured" cards from `generator=random`, the language menu)
- [S4] The script loaded by a TypersGuild article page (fetch, cache, User-Agent, section split, math stripping)
- [S5] TypersGuild article page for Albert Einstein, https://typersguild.com/wiki/en/736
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
- [S22] TypersGuild's plan list in its scripts: Premium has "Personal notes & highlights", "Cloud storage & sync"
- [S23] The scripts loaded by a TypersGuild book page (highlight colors, `paragraphIndex` with `startOffset` and `endOffset`, the messages quoted, the notes editor and its limit)
- [S24] TypersGuild book page, https://typersguild.com/books/alice-in-wonderland
- [S25] W3C Web Annotation Data Model, sections 4.2.4 (Text Quote Selector) and 4.2.5 (Text Position Selector), https://www.w3.org/TR/annotation-model/
- [S26] Hypothesis, "Fuzzy Anchoring", https://web.hypothes.is/blog/fuzzy-anchoring/
- [S27] MDN, CSS Custom Highlight API, https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API

Measured in this research [checked]: the featured feed's headers and contents for November 7, 2026 (today's featured article: "Premise"); the REST page HTML for Albert Einstein (1,580,586 bytes, revision 1383620073, `Access-Control-Allow-Origin: *`); a 429 with `Retry-After: 42` from the Action API on the third request; a prototype cleaning of that HTML (153 paragraphs, 85,222 characters); the size of `src/data/books` (187 MB, 271 files).
