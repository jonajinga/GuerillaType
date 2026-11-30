# Transcription: typing books from page scans

Held. The owner asked on November 29, 2026 to record this idea and not to work on it. Nothing here is decided until the owner says so in their own words.

## The idea (owner, November 29, 2026)

A new mode puts up a scanned copy of a book. People type what they see, and when three or more people type the same text, that word, sentence, or paragraph counts as verified. The owner asked whether this could help Standard Ebooks, and why the mode could not also capture what proofreading needs, such as italics and footnotes.

## How Standard Ebooks works today

From their guide, "Producing an Ebook, Step by Step" (read November 29, 2026):

- They do not transcribe books. A producer starts from an existing transcription, nearly always from Project Gutenberg.
- The producer finds page scans of the original edition (they prefer the Internet Archive, then HathiTrust, then Google Books, with publication dates before January 1, 1931).
- The producer cleans the text, splits it at its divisions, sets the typography, checks for transcription errors, moves footnotes to endnotes, adds semantics, modernizes spelling, and proofreads repeatedly against the scans, because older transcriptions often drop italics and carry errors from OCR.
- Their wanted list is long; the limit is skilled producers' time, not raw text.
- Most Project Gutenberg transcriptions come from a volunteer project that corrects OCR text page by page, in several rounds, beside the scan.

## Would it help them?

- For older books, very little: transcriptions exist already, and markup and proofreading are the slow part.
- For a newly free book with no transcription at all (each January's works), it would. Their placeholder pages wait on books like these.
- It would help our own Library in the same way, either way.

## The design discussed

Not three people retyping every word from nothing, which triples the work and lets typing errors in. Instead:

1. **Type the line, with its marks.** OCR reads each page first. A person sees one line of the scan and types it, which is copy typing from a printed page and good practice. Ctrl+I turns italics on and off; another key marks small capitals; a footnote marker has its own key. A word broken at a line's end is typed whole, with one question: is the hyphen part of the word, or only the break? A typed line that matches the OCR needs one more matching person; a line that differs goes to more people until two or three agree, on the letters and the marks both.
2. **Mark the page.** A whole page with its lines outlined; the person sorts each part by clicking: heading, body text, footnote, block quotation, verse, a letter's greeting or signature, or page number and running head (thrown away). This step sends footnotes to the chapter's end and joins a paragraph that runs across two pages.
3. **Settle a disagreement.** The next person sees the word's image and the readings, and picks one or types their own.

## What it would take

- **Scans:** page images of the original edition from the Internet Archive, and OCR to find the lines and give a first reading. Lines are cut from the page image when shown, so there is no file per line. The images live outside the site, in Cloudflare R2 storage on the owner's account, because the site is near Cloudflare Pages' 20,000-file limit.
- **Accounts and the account service's database,** to store each person's lines and count different people. The mode needs accounts to be live.
- **Putting the book together:** a script joins confirmed lines into chapters, moves footnotes to endnotes, keeps the marks, and writes a form Standard Ebooks' tools can read. Those who type agree that their lines are in the public domain, as Standard Ebooks does with its own work.
- **Checks:** a gate for each task, a check that no one confirms their own line, and a guard against nonsense typed for rewards.
- **Accessibility:** the mode is about reading pictures of print, so a blind visitor cannot do it. The mode's i box says so plainly; every other mode stays open to them.

Standard Ebooks would still do its own typography, semantics, spelling, cover, and final proofread. The mode would hand them a clean text with its formatting marked, which is the part their producers now check against the scans by hand.

## Phases, if the owner goes ahead

1. A trial with one short book: the typing task with italics only, tried by the owner and a few others before anyone else sees it.
2. Marking the page, footnotes, hyphens, and settling disagreements.
3. Putting a whole book together and handing it on.
4. Open to everyone, with coins, missions, and achievements like the other modes.

## Open questions for the owner

- Ask Standard Ebooks, through their mailing list, whether they would take a text made this way and in what form. That message would come from the owner; the site carries no email.
- After accounts launch, or not at all.
- Which book for the trial: one free since January 1, 2026 with no transcription anywhere.
