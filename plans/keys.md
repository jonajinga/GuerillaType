# Where a key belongs

Written December 23, 2026. The owner chose the header as keys when touched, and asked: "evaluate where else we can use that same type of design/effect." This is the evaluation, a rule, and an order. The boards are on the owner's private page; the drawings are in `art/keys/`. **Decided, December 23, 2026.** The owner said yes to the first six, in the two releases recommended below: "yes to both, build the keys and the last page". Places 7 and 8 wait for the owner's word after some days of use.

## The rule

1. **A key does something the moment it is pressed: it picks one of a few choices side by side, works a tool, or starts typing.** What takes you somewhere, what is read, what is typed, and what is on or off is not a key.
2. **A key is quiet until it is touched.** It comes up under the pointer or the focus and goes down with the press. A choice that holds stays down.
3. **Only the button that starts typing is always up, and there is one on a screen at most.** The phone's bar is the one other row that is always up, since a phone has no pointer to show it.

So there are three levels, and each says something: at rest, a thing can be pressed; up on touch, this one is under your hand; always up, press here to type.

## Every kind of thing a person presses

| Kind | Helps, neutral, or harms | Level | Why |
|---|---|---|---|
| Start typing, Next, Play again, a game's Start | Helps most | Always up | It is the last thing pressed before the real keys. One on a screen, it leads the eye to the way in |
| The mode bar: time, words, and the lengths | Helps | Up on touch | A row of choices, and the chosen one is a key held down. It is used before every test |
| Segmented choices and tabs: difficulty, ranges in Stats, choices in Settings | Helps | Up on touch | The same thing as the mode bar, in one component, so one change serves the site |
| A run's tools: Restart, Pause, End test, Sound | Helps | Up on touch | Tools that answer at once. They are faded in a run and stay so |
| The results card's actions: Repeat, Practice my mistakes, More | Helps | Up on touch, beside Next, always up | The pair shows the two levels at their clearest |
| The reader's controls and other icon buttons: Listen, Save, Share | Helps a little | Up on touch | The icon alone says little; the cap shows how large the target is |
| Plain buttons in a dialog or a card: Cancel, Copy, Add | Helps a little | Up on touch | They have a fill already, so the change is the press |
| The Shop's Try on, Wear, and Add to wishlist | Helps a little | Up on touch | They are plain buttons |
| The Shop's Buy | Neutral | Stays filled and flat | It spends coins, so it should not ask to be pressed |
| Primary buttons that do not start typing: Save, Send, Sign in | Neutral | Stay filled and flat | Raising them too would make the start one of many |
| Filter chips and tags | Neutral | Leave | Small, many, and removed by a press. A row of caps reads as noise |
| Pagination: previous and next | Neutral | Leave | It goes somewhere. It takes the icon button's look where it is one |
| A game's cards and choices in play | Neutral | Leave | They carry two lines and a picture; a card is not a key, and a stage has its own look |
| Switches in Settings | Harms | Never | A key comes back up; a switch stays. Drawing one as the other says the wrong thing about what will happen |
| Links in text, menus' rows, lists, table rows, cards that open a page | Harms | Never | They go somewhere, and there are many. A page of raised rows is hard to read |
| Fields, and anything typed into | Harms | Never | A field waits for keys; it is not one |
| Delete and other presses that cannot be undone | Harms | Never up | A key asks to be pressed |
| The finger and key guides, and the keyboard on the screen | Harms | Never changed | They are drawings of keys and say which one to press. A button beside them that looks the same would be mistaken for one |
| The text of a test and the space round it | Harms | Never | Nothing there may ask for the eye |

## The best eight, in order

1. **The button that starts typing**, always up: Start typing, Next, Play again, Start.
2. **The mode bar**, up on touch.
3. **Segmented choices and tabs**, up on touch.
4. **The results card's actions**, up on touch beside Next.
5. **A run's tools**, up on touch.
6. **A game's start screen**, which joins 1 and 3.
7. **The reader's controls and other icon buttons**, up on touch.
8. **Plain buttons**: dialogs, and the Shop's Try on and Wear.

**Recommended, and chosen: 1 to 6, in two releases** (1, 4, and 6 first, since they are the start and the end of every run; then 2, 3, and 5), then a look at the whole site for a few days before 7 and 8. Those two touch the most places for the least gain, and it is there that keys everywhere would become keys nowhere.

## What a builder must know

- Three shared components carry nearly all of it: `.btn`, `.seg__opt` with its older names, and `.mode-bar__opt`. `.test-bar__btn` and `.btn--icon` are the icon buttons.
- The button that starts typing is marked in the markup (`data-start-key`), never guessed from its class: `.btn--primary` is also Save, Send, and Sign in.
- The colors, `--key-word`, `--t-key`, and `wireKeys` are the header's. Their styles belong in the component's own file, but `global.css` stands at 43.4 KB of its 44, and `buttons.css` and `segmented.css` are in it. All eight as drawn add about 740 bytes, which would take it to 44.4 KB. The footer's own sheet gives back about 540, so it comes first, and the rules for the mode bar and the run's tools can go in the typing page's own file.
- A segmented choice cuts what leaves its well, so its key is drawn inside the well. A small button's wider target is an `::after` and must stay.
- `.btn:active` moves a button by 1 px today, everywhere. The key's press takes its place.
- Gates that pin these looks: `mode-bar`, `targets`, `motion`, `calm`, `no-cut`, `results-layout`, and each game's.
- Motion off means a key changes and does not move.
