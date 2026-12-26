# A body of one's own

Written December 25, 2026, from design boards and from the code on `task/train-17`. Nothing here is built into the site. The boards are a private page kept by the session that drew them; their source is `art/gorilla-body/`, outside the built site. Every number below was measured on that day in the work container and will move.

Where this page says "mine", the choice is the drawing session's and waits for the owner. Where it gives the owner's words, they are word for word.

## The owner's words

December 25, 2026:

- "I think perhaps we allow folks to customize the body of their gorilla too? perhaps this is for another fable agent and their team of agents?"
- "yes, start the fable session but do it now, make sure it plans on using their full bodies in games and elsewhere on the site too as we can"
- Asked whether a person's own gorilla may have a second tone, and whether six builds are the right direction: "yes to the second tone and the six builds also what about the orangatan?"
- "can we do custom bodies for each character?"
- "dont wait for my allowance to reset, just go now its ok"

So these are decided: a person may choose the body of their own character; the whole body is to be used in games and across the site wherever it can be; there are six builds; a person's own character may carry a second tone of its coat; every character has a body of its own. The logo and the mascot stay as they are, in two values.

## 1. What stands from December 13, and what has been overtaken

The owner chose one engine with drawings as data on December 13, 2026 (`plans/avatar-engine.md` on `task/avatar-engine-plan`), and then put it on hold.

Still standing:

- **Drawings as data.** A build, a kind, a stance, a coat, and a garment are rows of data here, and one small module draws them.
- **One record of what a person shows**, checked by the account service against what the person holds. The body joins it as one more part (section 4).
- **One order of layers**, and a piece that may hide another.
- **What is worn is seen by others.** The body is seen wherever the picture is.
- **A spoken name for the whole look** (section 8).
- **A gate that pins drawings**, so no body changes unless a commit says so.

Overtaken:

- **"The body" was a character, a face, and a cut.** It is now a kind, a build, a shape, a coat, and a stance as well.
- **A picture never moved.** Since December 23 and 24 the player's own gorilla acts in the redrawn games and lives in the camp at the foot of the page.
- **One body for all.** `lib/og/figure.js` draws one gorilla body in three views; the other characters borrow it in their own color. Each kind now has its own.
- **Two values for every character.** A person's own character may carry a second tone (the owner, December 25, 2026).

Colors: the decision of December 13 (measured palettes) and CLAUDE.md's present rule (any color a person chooses) differ. This plan follows December 13 for coats, because a coat lies under the face's features and beside worn things, and a free color can make either unreadable. A coat is a measured pair, one fur for each theme. It is put to the owner again as question 2, since CLAUDE.md has not been reworded.

## 2. The drawing

### One skeleton

A body is filled shapes in the coat's color with paper lines where one form passes over another, as the figures of the games are drawn today, and fur that breaks the edge. It is drawn from joints: hips, knees, feet, the shoulder line, shoulders, elbows, hands, and the head's place. Limbs are tapered pieces between joints; the trunk is one smooth outline through points placed from the same numbers.

The head is today's drawing, unchanged, laid on the neck. So every hat, bandana, face piece, and thing at the neck fits every body by construction.

Three views share the numbers:

| View | Source | Used for |
|---|---|---|
| Three quarters, from the front | `art/gorilla-body/rig.mjs`, `body()` | Standing figures: the profile, the results card, the Shop, games seen from the front |
| From the side | `art/gorilla-body/side.mjs`, `side()` | Races, the rope, the seat at a wheel, a walk, a throw |
| From high up at a slant | The front view, drawn shorter | Keep the Fire |

### Six builds

A build is one row of numbers: lengths of leg, trunk, and arm; widths at the shoulder, chest, waist, and hip; and how the head and the back are carried. The names are mine, taken from trees and stone so that none is a word for a body: **Oak, Cedar, Reed, Boulder, Sapling, Ridge**. None is tied to being male or female, and none is the lesser one. Sapling is young in its proportions, not only shorter. Ridge is old and heavy in the shoulder.

### Six kinds

A kind is a second row laid over a build's row, with drawn parts of its own where the animal differs. Every build is open to every kind.

| Kind | Its own |
|---|---|
| Gorilla | The base. A grown male may carry a silver back |
| Female gorilla, and the one with a tuft | A little smaller at the same build, shoulders lighter against the hips, a lower back, a longer line of neck |
| Orangutan | Very long arms, short bowed legs, narrow hips, sloping shoulders, a round belly, long hair in locks from arm, back, and flank; one arm hangs to the ground; hair keeps #B0521F in both themes, with its own second tones |
| Orangutan with cheek pads | Heavier, the throat's line, the longest hair |
| Chimpanzee | Lighter, narrower in the shoulder, longer hands, thinner legs |

### Choices that belong to a kind

Only what the animal truly varies in is offered:

- **Gorilla:** a silver back, narrow or reaching the hip. Never on a female or on Sapling.
- **Orangutans:** hair short, long, or longest.
- **Later, because they live in the head's drawing:** a chimpanzee's ears and its pale, freckled, or dark face; the size of an orangutan's cheek pads and its beard; a gorilla's crown. Changing the head means fitting every hat and face piece again, so it is a release of its own (section 11).

Never offered, because the animal has none: a silver back on an orangutan or a chimpanzee, cheek pads on a female or a young orangutan, a tail.

The facts behind these were read at their sources on December 25, 2026: a national zoo's pages on the western lowland gorilla and the orangutan, and papers in a public library of medicine.

- Stated there: a grown male gorilla carries a saddle of white hair across the back, which in western lowland gorillas may reach the rump and thighs; grown females have the skull's crest too, much less marked, and may go gray at the ears, neck, and crown; an orangutan's arms are much longer than its legs, its hair is long, sparse, and orange or reddish, and its hands and feet grasp, with long curved fingers and toes; some fully grown male orangutans have cheek pads, and both sexes have a throat sac, which grows very large in grown males; a chimpanzee is far lighter than a gorilla, with long forelimbs; a young chimpanzee's face is pale and a grown one's dark; gorillas and chimpanzees walk on their knuckles, and an orangutan on the sides of its clenched fists.
- Not found stated there: the age at which the silver first shows, that a female never carries it, that a female or a young orangutan has no cheek pads, an orangutan's arm span, and a chimpanzee's large ears. Nothing on the site says any of these until a source does.
- So the drawing follows: the orangutan's hair is long and hangs in locks, and "shaggy" is a style of hair a person may choose on any coat, not a claim about an animal.

### Five sliders

Under a build: **height, shoulders, belly, arms, legs**, each from least to most. Each moves a few of the build's numbers by a bounded share, so no setting can break a drawing or a garment. Five is my count of those worth their words; a sixth, for how the head is carried, changed too little to be read.

A slider changes the look only. Section 6 says why it can never change a game.

### Coats, hair, and the second tone

- **A coat** is two furs of one hue, a deep one for the light theme and a pale one for the dark. Eight are drawn (Umber, Chestnut, Russet, Sand, Ash, Slate, Moss, Plum), beside Ink, which is the theme's own. The least any of them stands from the page or from a card in its own theme is 4.8 to 1; the art standard asks 3 to 1. The face stays the theme's paper.
- **A second color** may lie on the chest and forearms.
- **Hair** may be short or shaggy.
- **The second tone:** the far arm and leg are a step darker or lighter than the coat, a shade lies under the belly on a pale coat, and at 96 px and up a sparing band models the near arm and thigh. Below 64 px these fall away.

Every build, kind, coat, hair, slider, and stance is free from the start and for everyone.

### Clothing

Seven kinds are drawn: a vest, a sweater, a jacket, a sash, a belt, gloves, and boots. A garment is made of the skeleton's own parts, and what lies on the trunk is cut by the trunk's own outline. So one definition fits every build, every kind, and every setting of the sliders, and nothing can stand off a body. A jacket, a vest, and a sash carry a place for ribbons and medals on the chest.

Clothing is an item like any other: bought with GuerillaCoin or earned, never anything else, open to everyone, and traded like any item. It gives no advantage in any game. A purchase, a gift, or a trade already made keeps its worth: nothing owned today is replaced or made less by a garment.

### Stances

Four: ready (the board in both hands at the belly), leaning in to type, proud (a fist on the hip, the board stood on end), and relaxed. A fifth, arms folded with the board slung on the back, was drawn and left out, since it did not read. He always holds the G board. A keyboard a person owns is never worn in the body.

## 3. What is worn today, on every body

86 things can be worn on a picture today: bandanas, things on the head, on the face, at the neck, on the back, and flags.

- Bandanas and what is on the head, the face, and at the neck ride on the head's drawing.
- **Seven things worn on the back did not fit.** Beside a head they hang where a body now stands. Each has a place on a body by one row of data: a pack, a radio, and a map tube behind a shoulder; a canteen and gloves at the hip; a strap on the chest. An antenna, a string of flags, and wings stay beside the head.

Measured: a script (`art/gorilla-body/check-ends.mjs`) drew every face, neck, back, and flag item on every kind, in every build, at four far ends of the sliders (all least, all most, and two mixed): 6,912 figures. Every piece lay inside its figure's box. Things on the head lie in the head's own square, which the box always holds. All 86 were also looked at, one by one, on the six builds of the gorilla.

Not measured: the contrast of each worn thing against each coat, and clothing at the far ends of the sliders.

## 4. The record

One short value, as the picture's id is:

```
b1:<build>:<shape>:<coat>:<second>:<own>:<stance>
b1:oak:kkkkk:ink:-:-:ready
b1:ridge:mhkkf:ash:-:broad:proud
```

- `b1` is the version. A later form gets a new number, and every value made before means what it always meant.
- `<build>` is one of six words. `<shape>` is five letters, one a slider, `a` to `u` for 21 steps, `k` the middle. `<coat>` and `<second>` are words from the list of coats, or `ink` and `-`. `<own>` is the kind's own choice or `-`. `<stance>` is one of four words.
- The kind is not in it. It is the character of the picture's own id (`m:head:grin:teal:orangutan`), so the two can never disagree.
- Clothing is not in it. A garment is an item, and what is worn stays where it is today, in the list of what is worn.

**Without an account** it is `preferences.body` in the browser, beside `preferences.picture` and `preferences.outfit`. Nothing checks it, since nobody else sees it. With nothing stored, a person's whole figure is their own kind in Oak, in that kind's own coat, ready. For the gorilla that is today's figure. For another character it is that kind's own body, where today it is the gorilla's body in another color; this takes effect in each place in the release that brings bodies there (the coordinating session, December 25, 2026). The picture's code and the head never change.

**With an account** it is one column beside the picture, carried in the public summary, so that a race, a profile, and a camp can draw another person whole.

## 5. Where the gorilla and a person's picture are drawn, and what each place should show

From a reading of the code. Sizes are CSS pixels as the code or the stylesheet gives them.

| Place | Today | With a body | Why |
|---|---|---|---|
| Lists: boards, friends, people, places in a race, the inbox, the header, chat (24 to 40 px) | Head | **Head** | A whole body stops reading near 32 px by eye. A row is a name and a number |
| Results card, the line of who ran (28 to 32 px) | Head | Head there; a **whole body, still, at about 96 px** on the card itself | The moment a person looks at themselves |
| Your own head on You (36 px; 120 px on a section page) | Head | **Whole body, still**, at 120 px and up; head below | Room exists only on the large one |
| Public profile (160 px, 200 px on a wide screen) | Head | **Whole body, still**, in the stance chosen | The place to be seen |
| Picture chooser (144 px) and the Shop's trying-on (176 to 240 px) | Head | **Whole body, still**; it is where a body is made and where a garment is tried | Section 12 |
| Your items, Trades, an item's sheet (96 to 200 px) | Head | Whole body for a garment; head for what is worn on a head | A hat is judged on a head |
| Camp's picture (heads over a drawing) | Heads | **Half figures, still**, seated | The camp's picture has people sitting, and a rule that they are still |
| The camp at the foot of the page | The person's own character, in parts that breathe and blink | **Whole body, breathing**, as today | Already whole; it takes the build, and stands in the person's stance (the owner, December 26, 2026) |
| Classes: roster and the lesson's heads | Heads | Head | A class is quiet and rows are small |
| A child's place | No boards, no profile | Section 10 | |
| Live races, race lists (24 to 28 px) | Head | Head in lists; **whole body from the side, acting**, in the lanes of a race where lanes are 56 px or taller | A lane is the one list with room |
| Typing Race, race of two | Head on a body painted by the game, seated | **Whole body, seated, acting** | The game's own body gives way to the person's |
| Typing Golf | Head on a painted body | **Whole body from the side, acting** (the swing) | |
| Tug of War | Whole body from the side, pulling; others bare | The same, each in their own build | Others gain their bodies |
| Boss Battle, Boss raid | Whole body from front and behind; the party bare | The same, in their builds | |
| Skyline Guard (35 to 105 px), Catch the Word, Punctuation Storm, Ciphers | Whole body from the front | The same, in the build | |
| Star Shooter (27 to 46 px, under glass) | Bust | **Bust** | Under 48 px in a round window |
| Keep the Fire (50 to 115 px) | Whole body, by view | The same, with a true side body for sitting and throwing | Fills a gap its session named |
| All Hands | Bust in a window | **Bust** | A window is a window |
| Link-preview cards and shared run cards (40 to 60 px) | Head | Head now; a whole body on the profile's card later | A card is drawn at build time or on one request; a body adds work there |
| Picture stories, first and last page | The mascot | **The mascot, unchanged** | He is the site's, not a person's |
| 404, offline, first keys, empty boards | The mascot | **Unchanged** | The same |

What each costs is in section 7.

## 6. How bodies move, and why a body gives no advantage

**One skeleton for every build and kind.** An action is a row of angles through time: a walk, a run, a pull, a throw, a seat at the wheel, a swing, a cheer. It is written once. A build changes lengths and widths; a kind changes proportions; neither changes the action. A planted foot is solved from the hip, so feet stay on the ground on every build.

**A game never reads the body.** Each view has one box for play that is the same for every build, kind, and slider: what can be hit, where a word stands, and where a car sits on the road come from that box and from the points the figure hands back (head, hands, feet), never from the drawing's own size. A tall build is drawn tall inside the same place. `scripts/check-figure.mjs` is to prove it: for every build and far end, the points a game uses must be the same to the unit, except the hands and the head in a pull, which move with the lean as today.

**`lib/og/figure.js` stays the one call.** Its owner agreed on December 25, 2026: the call and its `{ svg, box, points }` stay; one option is added, a body record; with none given it draws exactly today's figure, so no game has to move at once. Its owner answered again on December 25, 2026, once the plan was approved: release 1 stands beside the file and touches no line of it; the change inside it comes in the release for games, as a diff its owner reviews; the new option is called `frame`, since `body: false` already means the head with no torso, limbs, or board, and with `body: false` and a frame given the head is drawn alone still; the test that pins today's figures compares them with the ids a head makes afresh on each call set aside; and the gate's browser half stays in batches as it grows. Today's pull has the box [-40, -24, 560, 488] and its feet at [270, 456], and with no frame given the figure stands where it stood.

What games lean on, and the plan keeps:

1. The result's shape, with `points.head`, `points.hand`, and `points.feet` in every view and `points.hands` for a pull. A build may change the box; the true one is returned, and the feet's point stays where the figure stands.
2. In a pull, `lean` is degrees from 0 to 40; the feet do not move with it and the hands and head do.
3. What is worn rides on the head's drawing and is placed by `SLOTS`. Clothing must not hide or double it, and a flag keeps its hand when the figure turns left.
4. `crop: "bust"`, `body: false`, and `plainBelow` keep their meaning with a record given.
5. `npm run figure` draws every item in every view and pose and finds nothing outside the box; with a record it does so for each build.

**The camp at the foot of the page** parts the figure's drawing so that the bandana's ends turn, the body breathes, the eyes blink, and he winks. The new body names its shapes as the figure does today (`data-part`: body, keyboard, and the head's own parts), and keeps the head as one group, so the camp takes a body without being written again. Its session is asked before any change there.

**Motion keeps its rules.** A figure never acts over the text or with reduced motion; with motion off it is one still frame that reads alone.

## 7. Weight and speed

Measured in Node on December 25, 2026, with warm code. A browser will differ; the order of size will not.

| Thing | Measure |
|---|---|
| The rig for the front view, as source | 52.7 KB, 16.1 KB compressed |
| The side view, as source | 22.6 KB, 8.1 KB compressed |
| Writing one body from the front | 0.27 ms |
| Writing one body from the side | 0.57 ms |
| A body's markup at 200 px, without its head | 10.2 KB on average, 13.1 KB at most |
| The same, clothed in four garments | 13.3 KB |
| A body's markup at 32 px | 4.0 KB |
| The record | 26 to about 40 characters |

A head with what is worn is 15 to 40 KB of markup today, so a body adds a quarter to a half to one figure.

What the plan holds to:

- **Nothing on a first page.** The body's module is loaded by a page that shows a body, when that part of the page is near, as the camp is loaded today. The typing page loads none of it.
- **Nothing on a key.** A body is never written in answer to a key. A game writes each pose once before play, keeps it as a picture in memory, and lays that down each frame, as `lib/og/figure.js` asks today.
- **Lists stay heads.** No list writes a body.
- **Budgets in the gate:** a body under 14 KB at 200 px and under 5 KB at 32 px; a game's frame check and `npm run typing-perf` pass as they do today.

A browser's cost on a slowed phone is in section 15, with what it means for games.

## 8. What a screen reader says

A picture's name today is its character, face, and bandana. A body adds short whole sentences, each from one list, never a sentence built from pieces:

> Gorilla, grinning, teal bandana. Oak build. Chestnut coat. Proud.

- A build is said by its name, "Oak build". No sentence describes a body's size.
- Sliders are not said. They are fine tuning, and a spoken list of five numbers tells nobody anything.
- What is worn follows, from the items' own names, as December 13 planned.
- In the maker, each control has a name of its own, and one polite live region says the body when it changes.

Each sentence is one string, so each is translated once.

## 9. What the account service must check

A body is shown to other people, so the service takes nothing on trust:

1. **The shape of the value:** one pattern, as `PICTURE_RE` is for a picture (`workers/api/src/social/common.ts`): the version, a build from the list, five letters `a` to `u`, coats from the list, a stance from the list. Anything else is refused, and the person keeps what they had.
2. **The kind's own choice against the picture's character:** a silver back only on the gorilla, hair only on the orangutans. A choice that does not belong is dropped, not refused, so changing character never fails.
3. **No free text and no free color.** Every part is a word from a list or a letter in a range, so a body cannot carry a message, and no color can be unreadable.
4. **Clothing against holdings,** as every worn thing is.
5. **Size:** at most 64 characters.
6. **A child's place sends nothing** (section 10).

The site draws only the values it knows, so a value of the right shape that it does not know shows as the plain body.

It is on from the start, and it follows the switch that already governs whether what a person wears is shown. The privacy page says so in the release that first shows a body to others.

## 10. A child's place

A child's place has no boards, strangers, friends, chat, sharing, or giving, and the account service is told nothing of the child.

- A child may choose a build, a kind, a coat, a stance, and the sliders. They are free, and they are kept in that place in the browser only.
- Nothing of it is sent anywhere.
- Clothing follows whatever the Shop is in a child's place on the day; this plan adds no way to buy.
- The camp at the foot of the page and the games draw the child's own body, as they draw the picture today.

## 11. The releases, in order

Each is small, whole, and safe to stop after. The coordinating session gives the numbers, and set this order on December 25, 2026, so that the making is whole early and the games come soon.

| | What ships | A visitor sees | Before it ships |
|---|---|---|---|
| 1 | **Choose a build.** The body in `lib/og/`, the record, the six builds for all six kinds, the maker's first two steps on the picture page, the whole body on a person's own pages. `art/STANDARD.md`, section 3, takes the second tone, with the owner's words | A body of their own, at once | Contrast of every worn thing on Ink and on the orangutan's hair, measured |
| 2 | **Coats, a second color, hair, the kinds' own choices, the sliders, and the stances.** One record and nearly no bytes; split in two if the gates make it large. CLAUDE.md and `docs/rules.md` say that a coat is a measured pair and other colors stay as they are | The making, whole | Every worn thing on every coat, in both themes, with an outline where one fails |
| 3 | **Games from the front,** through `lib/og/figure.js` | Their body in six games | Each game's frame check, with poses kept as pictures |
| 4 | **Seen by others.** The column, the public summary, the service's checks, the public profile and the results card; the privacy page's line | Their body where others see it | Both builds, the privacy page's gate |
| 5 | **The side body.** The rope, the swing, the seat at the wheel, the lanes of a race | Their body pulling, driving, swinging | Standing upright from the side, Boulder against Oak, and the orangutan going on its fists, drawn again |
| 6 | **The camp at the foot of the page,** with its session | Their own body by the fire | `footer` |
| 7 | **Clothing,** after its own board of portraits | Garments to earn and wear | `shop-art`, `depot-fit`, `one-button` |
| Later | The head's own choices for each kind; a whole body on a profile's link preview | | |

The maker replaces choices the picture page has now, where it can, so that the page's calm and its count of words go down or stay. A ceiling is raised only after it is measured and the coordinating session has seen the number.

Release 1 alone is something a visitor would be glad of: a body they chose, on their own page.

What each must keep true: free for everyone; the mark and the mascot unchanged; every sentence true with accounts on and off; text never cut off; the fewest words, with the page's ceilings lowered where a picture replaces a word.

### The order as it changed, December 25, 2026

Release 2 shipped as release 973. With it a person's round picture stood in the theme's ink beside a body in its coat on the same page, so the coordinating session put a small release before the games:

- **The head in the coat.** The round picture of a person's head wears the body's coat, for the person and for others. The body travels as worn things do: `PUT /me/body`, one column (`users.body`, migration 0127), read by the site's own reader, returned beside every picture in the query that already reads what the picture wears, under the Show what I wear switch. This is the column of "Seen by others", brought forward; that release now only draws.
- A person who chose no coat, and an orangutan, are drawn exactly as before, and a picture's code is unchanged. The head's coat is a mark on the drawing (`data-coat`), and the site's styles give it its fur for the ground, so "the picture's code and the head never change" (section 4) still holds for the code, and the head's shapes are today's.

**Open after it:**

- **Live race rooms.** A seat's row is read exactly by a page (`live/messages.js`), so a new key would make an open tab on older code drop what people wear and their flags. The head there stays in the theme's ink until the rows can carry a body safely.
- **Link cards and shared runs.** A shared run names its picture in its link, which carries no body, so the card and the page it opens draw the head in ink.
- **The artisan key, and the games' figures** still draw the head in ink.

### Keep the Fire with friends waits on the side view (December 26, 2026)

At a fire kept by several people each seat's own character sits by the fire (`games/fire-stage.js`, `keepers`). A person's own body there is written and held back behind one line, `BODIES` in `games/fire.js` (the coordinating session, in the owner's place): the figure draws a body from the front only, and a person who changed coat, build and posture as they turned would look like two people. When the figure draws the body from the side and the back, that line turns it on **for every seat and for the player at the same time**, so nobody at one fire is drawn two ways. The stage already takes the framed figure at the sitters' size, with `dark: true`, and gives a pale coat a third of the fire's warm light.

## 12. The making of it

Four steps, named, with pictures in place of every other word: **Character** (six figures), **Build** (six figures of that character), **Shape** (five sliders and the kind's own choice), **Look** (the coats as swatches and the stance as four small figures). On a phone they are four tabs, and the figure stays in view while a slider moves; on a computer all four stand beside the figure. Clothing is not in the maker: it is worn from the place the site already has for what is worn, so that one thing is worn from one place.

Each choice shows at once on a large figure and in two places where it will appear: a results card and a lane of a race. One filled button, to save.

## 13. The questions, and how they were decided

The owner approved the work and its plans on December 25, 2026: "I APPROVE ALL GORILLA BODY WORK AND PLANS". The coordinating session then decided these in the owner's place, on the same day.

1. **The names of the builds.** Kept: Oak, Cedar, Reed, Boulder, Sapling, Ridge.
2. **Coats.** Measured pairs, all free. CLAUDE.md and `docs/rules.md` are reworded in the release that ships coats: a coat is a measured pair, and other colors stay as they are.
3. **Colors of clothing.** Each garment in a few colors of its own, as items are today.
4. **The second tone on the head.** The head stays in two values for now.
5. **The sliders.** They ship, and are not to be dropped: the owner asked for shaping.
6. **The head's own choices.** Yes, later, with a board of their own.
7. **A silver back on the female gorillas.** Not offered, and nothing said of it.
8. **Which stance others see.** The one chosen, on the profile and the results card; in a game, the game's own action.
9. **A whole body on the profile's link preview.** Wait.

No fact that section 2 lists as not found is said anywhere on the site.

## 14. What is weak, and what is not measured

Said plainly, so that nobody takes a board for more than it is:

- From the side, the gorilla and the chimpanzee now go on their knuckles and the pull is braced, and these read. Standing upright from the side is still bent, the orangutan's walk with its arms held high can read as a wave, Boulder is close to Oak in profile, and the board along the back can read as a rim more than a keyboard.
- The female gorillas' crown is the head's own drawing and was not changed.
- Measured since (releases 973 and after): every thing worn on every coat in both themes, and at the far ends of the builds and sliders in all four stances (`npm run body-worn`, with `BODY_WORN_WIDE=1` and `BODY_WORN_STANCES=1`). Still not measured: clothing on each coat. Whether a garment's own cloth leaves the box was not measured either; only what is worn over it was.
- Five facts about the animals were not found at the sources that could be read (section 2).

## 15. What each release costs

Measured December 25, 2026, in a headless browser set to a phone's screen with the processor slowed four times, as the games' standard asks. Bytes are the module as served, compressed. Times are medians of fifteen.

### What one body costs on that phone

| Thing | Write the markup | Put it in the page | Markup |
|---|---|---|---|
| A bare body from the front at 200 px | 2.3 ms | 6.1 ms | 9.2 KB |
| A clothed orangutan with a hat, tags, and a pack | 3.5 ms | 13.0 ms | 17.7 KB |
| A runner from the side at 64 px | 4.9 ms | 5.5 ms | 10.2 KB |
| A body at 32 px | 1.8 ms | 4.9 ms | 4.4 KB |

Loading the modules took 9 ms once they had arrived.

### What a moving scene costs, and what follows from it

The three scenes on the board write their figures again as markup while they move. On that slowed phone they ran at a median of 117 to 133 ms a frame, about eight frames a second. That is the board's way, and it is too slow for a game. It proves what `lib/og/figure.js` already says: **a game draws each pose once into memory before play and lays that picture down each frame.** A cycle of 24 poses costs about a quarter of a second of drawing before a round begins, off the path of any key, and nothing of it after. The first release that moves a body carries a frame check of its own, and its measure is the game's, not the board's.

### The releases, by what they add

The order they ship in is section 11's. The rows below keep the names.

| | Release | Sent to a browser | When it is paid | The service stores | A visitor's old picture |
|---|---|---|---|---|---|
| 1 | Choose a build, seen on your own pages | 19 KB (the front body and the figure's markup), and 8 KB for the maker on the picture page alone | Only on a page that shows a body, when that part is near; about 9 ms for one body | Nothing new | Unchanged; with no body chosen a whole figure is the person's own kind in Oak, ready |
| 2 | Seen by others | Nothing more | The same | One short text column beside the picture, at most 64 characters, empty for everyone at first; the public summary and a race's list of people grow by that much a person | Unchanged |
| 3 | Games from the front | Nothing more; the games load the body as they load the figure today | Before a round, once a pose | Nothing more | Unchanged |
| 4 | The side body | 10.5 KB more, in the games and lanes that use it | Before a round | Nothing more | Unchanged |
| 5 | The camp at the foot of the page | Nothing more | When the camp is near | Nothing more | Unchanged |
| 6 | Coats, a second color, hair, the kinds' own choices | Under 1 KB of lists | With the body | Nothing more: they are parts of the same value | Unchanged |
| 7 | Sliders and stances | Nothing more | With the body | Nothing more | Unchanged |
| 8 | Clothing | A garment's drawing is a few lines of the body's own module; its portrait for the Shop is under 6 KB, as every portrait is | In the Shop and where it is worn | Nothing more: a garment is an item in the list of what is worn | Unchanged |

### What an old picture code becomes

Nothing changes in it, ever. `m:head:grin:teal` and `m:head:grin:teal:orangutan` mean what they always meant, and a picture that is a background or a book's cover stays that. The body is a second value beside it. A person who never chooses one has no body value at all: their picture and their head are drawn as today, and a whole figure of theirs is their own kind in Oak, in each place from the release that brings bodies there. A picture with the cut `whole` stays the mark as it walks, where a picture is shown as a picture; the body is what stands in a game, on the profile's large figure, and wherever section 5 says a whole body goes.

A browser that used the site before keeps working: it has no `preferences.body`, and nothing reads one that is missing as anything but the plain body.
