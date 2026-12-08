# Ask the guide, and talk with the founder

The design board was approved by the owner as drawn on December 8, 2026.

Decided in principle by the owner on December 8, 2026. Nothing here is built yet, and it comes after the results card (release 343), the service mark (344) and the Pay and Service books.

## The owner's decisions

- A chat box on the site that answers from the site's own pages, using the owner's own model account, which the owner confirmed covers it.
- The owner can also chat live with visitors while online.
- The owner amends the contact rule: the contact form and live chat, while the founder is online, are the only ways to reach the owner. Still no email address on the site, and nothing that invites people to email.
- In chat, the owner shows their own avatar and a custom handle, marked as the founder. "Founder" is the word on the site, not "owner".

## Rules this touches, and how each holds

- **Handles are generated, never typed.** The founder's handle is the one exception. It is set from the desk and kept in the account service, never in the repository or the built site, as partner names are. It is never the owner's personal name. CLAUDE.md changes in the release that ships it.
- **The contact rule.** Amended as above; CLAUDE.md changes in the same release.
- **A visit stores nothing until the first save.** Nothing is stored until a visitor sends a first message. The privacy page says what is kept, for how long, that questions to the guide go to an outside service, and how to turn the chat off.
- **Every feature starts on, and each can be turned off.** The chat box starts on; Settings turns it off.
- **The public repository names no business.** The feature's names are plain: "Ask the guide" and "Talk with the founder".
- **Every sentence true in both builds.** The guide works without an account. Live chat needs the account service, so it shows only in the build with accounts.
- **Accounts lock nothing.** A visitor without an account can ask the guide and talk with the founder, with lower daily caps.

## Part 1: Ask the guide

1. **The index.** The build writes an index of the site's own words, in passages: the guide, help, privacy, What's new, the course, Settings' help text.
2. **The Worker** (`workers/api/`) holds the key, finds the passages that best match a question, and sends only those to the small model, with firm instructions: answer from these passages alone, say plainly when they do not hold the answer, never guess, and write in the site's voice (plans/copy.md).
3. **Citations.** Each answer links to the pages it came from, so a reader can check it.
4. **Limits.** A daily cap per visitor (lower without an account), an abuse check, short answers, a short memory of the conversation, a ceiling on the total questions answered each day in the Worker, and a hard monthly limit on the model account.
5. **Handing over.** When the guide cannot answer, it offers to pass the question to the founder: live if the founder is online, otherwise to the contact-form inbox with the conversation attached.

## Part 2: Talk with the founder

1. **Being online.** The desk gains a chat panel. Opening it marks the founder online; closing it, or a few minutes idle, marks them offline. The chat box says when the founder is here.
2. **Live conversations** run on a Durable Object in the account Worker, with WebSockets.
3. **Alerts.** A new conversation can alert the founder's phone.
4. **The founder's look.** The founder's avatar and handle, with a "Founder" mark beside the handle. The mark is the site's own drawing or a Lucide icon, never an emoji.
5. **Safety.** The founder can end a conversation and block a visitor from the desk. The same caps and abuse check apply.

## Decided on December 8, 2026

- The founder's handle is entered at the desk and kept in the account service.
- Chat records are kept 30 days, then deleted.
- The way in is a subtle floating button at the bottom right of the screen: the gorilla head logo. It opens a small chat panel. A design board comes first: the button at rest, with the founder online, with an unread reply, the open panel (Ask the guide, an answer with its sources, the hand-over, Talk with the founder), on desktop and phone, in both themes.

## Proposed with the design board, for the owner's approval

- The button hides during a run and on the typing page while the typing area has focus, so it never sits over the words or the keyboard.
- The mascot rule holds: the head's ink and paper follow the theme. A small dot shows when the founder is online.
- On phones it sits above the screen's safe area and never covers a page's own buttons.
- Settings turns it off; the keyboard reaches it; its name is read aloud; it does not move for people who ask for reduced motion.
- It adds one control to every page, so each page's calm ceiling rises by one. Approved by the owner on December 8, 2026, for this button only.

## Decided later on December 8, 2026

- A reply from the contact inbox reaches a signed-in visitor in their notices. A visitor without an account is told plainly that no reply can reach them.
- While the founder is online, the floating button shows the founder's own avatar, with the dot, and changes at once if the founder changes it. Offline, it is the gorilla head.
- The panel's two tabs fit on one line: "Guide" and "Founder".

## Part 3 (an idea, to be decided): the guide changes settings

- A person asks in plain words ("turn off the background pictures", "change my cursor"). The guide answers with the setting's real choices as buttons, and a field to type an answer.
- Nothing changes until the person presses Change. Every change can be undone, and the answer links to the setting itself in Settings.
- It changes settings only, from a fixed list the site defines, never anything else: no purchases, trades, account changes or deletions.
- The change is made in the person's own browser, as Settings makes it, so it works without an account.

## Ideas raised by the owner on December 8, 2026, to be decided

**Questions about a person's own stats.**
- Signed in, a person's runs and stats are saved in the browser first and then synced to their account, so they are the same on every device; signed out, they live in the browser only. Either way the page already holds them, so the page works out a short summary on the person's device, such as recent speed, accuracy, the keys that slow them, and their best for a test. It sends that summary only with a question that needs it.
- The first time, the guide asks before it sends anything, and says what the summary holds. The privacy page says so too.
- Answers link to the Stats view that shows the same numbers, so the person can check them.

**Questions about the books on the site.**
- The books are public-domain texts the site already holds, so the guide answers from the text itself: the passages that match the question, with links to the chapter.
- "What is this book about" needs a short summary of each book. It is written once, kept with the book, and read before it goes live, rather than made up for each question.
- No spoilers by default. The site knows how far a person has typed in a book, so the guide answers up to that point and asks before telling what comes later.
