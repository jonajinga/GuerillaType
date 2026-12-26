# One drawing engine: pictures, items, honors and the room

Written December 13, 2026, from the code on main, the art standard (`art/STANDARD.md`), the plans for the Shop's items, ranks and honors, and the return to 2D, and from a study of an open avatar library's public documentation and source, checked against its live site by the coordinating session on December 13, 2026. Nothing here is built. Every number was counted from the modules on that day and will move.

The owner, December 13, 2026, asked for a full evaluation of what it would take to match an open avatar library in our pictures, Your room, the Shop, Your items, Trades, ribbons and medals, and achievements, what that would give us, and how to be the best of our kind.

The board, with pictures of today's art, a sample of seeded pictures and diagrams, is a private page kept by the coordinating session.

The library is called "the library" below. Nothing of its code or its drawings is used or proposed for use (section 4, option E).

## The short answer

Our drawings are already better suited to this site than anything the library offers: they are one family, they follow the two themes, they stack several items on one head, and they know what a person owns. The library is ahead of us in four things, and each is worth having:

1. **A picture for everyone from a seed.** It turns any string into a whole picture. We turn a profile's id into one of eight bandana colors.
2. **A drawing as data.** Each of its styles is one file of data that one small engine draws. We have four kits and about fifteen generated modules of code, and only keyboards are data.
3. **Pictures served from an address.** It answers a web address with a picture. We draw only in the page, so a profile's link preview shows the site's default card.
4. **Rules of color in the data.** It can keep a color from matching, or from sitting too close to, another. We check contrast in gates, after the fact.

And one thing we lack that the library does not have either, found while counting: **nobody else ever sees what a person wears.** Gear from the Shop is drawn only on your own picture (`social/person.js`: "for your own picture only"). On a profile, a board, a race and a chat, everyone is the bare head.

The owner chose option C on December 13, 2026 (section 5), asked that what is worn be seen across the site, chose palettes with colors sold in the Shop (section 8), and asked how every part fits together (section 7). Option C in section 4: keep every drawing, borrow five ideas, and put one engine and one data format under all of it, in phases that are each safe to stop after.

## 1. Where we stand

### The numbers

| Area | What there is | How it is drawn | Where it is kept |
|---|---|---|---|
| Pictures | 6 characters, 10 faces, 9 bandanas, 2 cuts: 630 pictures. One id of at most 39 characters (`m:head:grin:teal:chimpanzee`) | `lib/og/picture.js` and `characters.js`, plain modules with no browser code, shared by the site, the build, the cards and the gates | `preferences.picture`; with accounts, one column in the account service |
| What is worn | 165 drawn items and 249 country flags, in frame, bandana, head, face, neck, back, flag and looks; at most four pieces of gear | `lib/og/outfit-core.js` over drawings written by `scripts/depot-art.mjs` from `art/depot/` | `preferences.outfit`, a list of ids, never sent to anyone else |
| Shop | 463 items: 341 standard, 101 rare, 16 unique, 5 revolutionary; 36 seasonal | 338 portraits from one kit (`art/shop/kit.mjs`), 2,979 bytes on average, held by `shop-art` | The catalogs, in the build |
| Your items | Everything bought, earned or traded | The same portraits | `depot.bought` in the browser; with accounts, the trade ledger's holdings |
| Trades | Listings and offers, accounts only | The same portraits | The account service; an item is its catalog id |
| Your room | 106 things in 14 places, 13 kinds, 12 styles, 6 frames, 11 pets | Flat, from `art/quarters/` through its own kit | `preferences.quarters.places`, one thing to a place |
| Keyboards | 49 boards and parts | From data: `art/keyboards/schema.json`, the only art defined this way | The catalog; a partner's definition in the account service |
| Ribbons and medals | 11 family ribbons with up to four devices, a campaign ribbon a year, 11 medals, 17 ranks | `honors/ribbon-art.js`, `honors/medal-art.js`, `lib/og/rank-art.js` | Computed from achievements; worn ribbons in the public summary |
| Achievements | 541, in 11 families, 17 secret | No drawing of their own: a family's icon and tier dots, and one shared mark | Computed |

### Size and speed, measured

Measured in Node in the work container on December 13, 2026, with warm code. A browser will differ; the order of size will not.

| Thing | Markup | Time to write |
|---|---|---|
| A bare picture at 40 px | 5.7 KB | 0.03 ms |
| A picture with a frame, a hat, glasses and a compass at 128 px | 22.4 KB | 0.02 ms |
| The same at 24 px (the frame and bandana only) | 12.6 KB | 0.02 ms |
| A Shop portrait on the 48 grid | 3.0 KB on average | 0.03 ms |

| Code a page must load | Bytes of source |
|---|---|
| To draw another person's bare picture (picture, characters, rank art, gear reach) | about 97 KB |
| Every worn drawing in one module (`depot-art.js`), which Your items and Trades load | 702 KB |
| The same as one file an item, loaded only for what is worn | 165 files, 868 KB in all |
| Shop portraits, room art, keyboard art and pet art, as shipped | 573 KB |

### What is strong

- **One family, drawn by code, in both themes.** The art standard, the tokens and the kits make every drawing agree on light, line and tone. The library has no idea of a theme.
- **The drawing code already runs anywhere.** `lib/og` has no imports from the browser, so the same code can run in the account service today.
- **Items, grades, ownership and trades exist.** The library has none of these: a picture there is a seed and options, and nothing is owned.
- **Several things on one head, on six heads.** Anchors move a piece to each head's eye, mouth or cheek, and `fits` leaves a piece off a head it does not suit. The library draws one variant of each part.
- **Gates.** About nineteen gates hold the art: freshness, fit on every head, budgets, the line, contrast in both themes, clean paths, and that two cards can be told apart.

### The limits

1. **Worn gear is private.** It shows on your own picture only. Nothing a person buys for their picture is seen by anyone else, on any page.
2. **A new person is nearly anonymous.** The default is the gorilla with one of eight bandanas. A board of new accounts is one face in eight colors, and a browser with nothing stored shows the plain mark.
3. **No picture outside the page.** Nothing is drawn by a server. A link to a profile previews as the site's default card; a share card draws the bare head.
4. **Four kits, two dark-theme rules, many shapes of data.** Pictures, worn gear, portraits, room things, keyboards, ribbons, medals and ranks each have their own module shape and their own script. A new kind of thing means a new script and a new gate.
5. **Heavy lists.** A 24 px picture with a frame is 12.6 KB of markup. Fifty rows of them would be over 600 KB in the page, so showing gear in lists needs a budget first.
6. **Colors are fixed.** The owner allowed any color on an avatar and on room items on December 1, 2026. No control for it was found in the code: a person chooses among eight bandana colors and the items' own.
7. **Achievements have no badges.** 541 achievements share one mark.
8. **Nothing pins a drawing.** A gate checks that generated files are fresh, but none says "this id drew this picture yesterday and draws it today". The library changed some pictures between versions for want of the same thing.

## 2. What matching the library would mean

For each capability: what the library does, what we have, what it would give us, what it takes, what could go wrong, and whether it fits the rules.

### 2.1 A picture from a seed

- **The library:** hashes the seed, and for each choice hashes the seed again with the choice's name, so adding a part never changes the other choices. Options may carry weights.
- **We have:** a bandana color from the profile's id.
- **It would give us:** a distinct picture for every guest, every new account and every opponent the site makes up, from the first visit: 480 from the free parts (6 characters, 10 faces, 8 colors). Boards, races and chat stop looking like one person.
- **It takes:** one small module beside `util/default-picture.js`, the same pick in the account service, and a gate that pins a list of seeds to their pictures. One release.
- **Could go wrong:** people who never chose a picture see theirs change once. Few accounts exist. The seed must use only free parts, never an item that is sold or earned.
- **Fits the rules:** yes. Nothing is bought; a seeded picture is drawn in the theme's ink and paper; a person can still choose, or choose none.

### 2.2 A drawing as data

- **The library:** a style is one file with its canvas, parts, colors and rules. The engine holds all the logic, is about 14 KB in its light form, and draws the same bytes in seven programming languages.
- **We have:** this for keyboards. Everything else is a module of drawing code or of strings in a shape of its own.
- **It would give us:** one renderer for every kind of thing; one gate for all art; items the account service can draw and check; a new kind of thing (a patch, a badge, a room item) without a new script.
- **It takes:** a schema, and a change to each art script so that it writes definitions instead of its own module shape. The drawings are still written by the kits; only what the scripts emit changes. Two or three releases, with no change a visitor can see.
- **Could go wrong:** a format that tries to describe everything becomes a second language to keep up. It should describe only what is drawn today: layers, sizes, anchors, color roles, and what a piece declares about itself.
- **Fits the rules:** yes. Partner keyboards already work this way and stay as they are.

### 2.3 Layered parts with options

- **The library:** an ordered tree of parts; a part may show by chance; a variant may hide another part (a scarf hides a beard); variants carry tags.
- **We have:** more. Slots, four pieces of gear at once, anchors for six heads, `fits`, small versions for small sizes.
- **Worth borrowing:** the rule that a piece may hide another, written in the data, in place of the special cases in `outfit-core.js`.
- **It takes:** part of 2.2.

### 2.4 Palettes and color by part

- **The library:** each color group is a list of colors, solid or a gradient; a group may be told never to match another, or to keep a set contrast from it. It knows nothing of light and dark themes.
- **We have:** tokens, three tones made from a base, a rim light for dark things, and gates that measure 3:1 on both grounds.
- **It would give us:** color by part: a person colors a bandana, a hat's cloth, a frame, a rug, from a palette. Each color is measured against both themes when the palette is made, and carries its rim light where it is dark.
- **The owner's decision, December 13, 2026:** measured palettes for each part, and further colors sold in the Shop as items for GuerillaCoin. Section 8 plans them. This replaces the rule of December 1 that an avatar and a room item may take any color a person chooses; the rule's text in CLAUDE.md and `art/STANDARD.md` changes in the release that ships colors, not before.
- **It takes:** color roles in the definition (2.2), the palettes in the tokens, a control on the picture page and in Your room, a Colors shelf. Two releases.
- **Could go wrong:** two parts in nearly the same color run together, so a palette is measured against the parts it can sit beside as well as the grounds.
- **Fits the rules:** yes. A color is bought with GuerillaCoin only and is open to everyone; the mark and the mascot keep ink and paper and their named colors; the beret keeps its red and gold.

### 2.5 Drawing on the server, as SVG and as PNG

- **The library:** the same engine in the browser and on a server; a converter makes PNG and other raster formats, by a canvas in the browser and by a native renderer on a server.
- **We have:** the engine that can run on a server, and no route that uses it. Link-preview cards are drawn at build time.
- **SVG:** cheap. Writing a picture takes a few hundredths of a millisecond, so the account service can answer with one. Part of 2.6.
- **PNG:** costly in work for each request, and beyond what the site's hosting allows a request today (`functions/og/[[path]].js` records why). It waits, or is done once when a person saves a picture and kept, which the owner decides (decision 5).

### 2.6 A picture from an address

- **The library:** an address with the style, the seed and the options answers with the picture; cached for a year; limited by rate; raster output capped in size.
- **We have:** nothing.
- **It would give us:** a person's picture, with what they wear, at an address of their own, for a forum signature, a stream overlay or a group chat; a profile link that shows the person; one place where the service checks that what is worn is owned.
- **It takes:** one route in the account service that reads the person's look and holdings and writes the SVG with a long cache, keyed by the look so a change shows at once. One or two releases.
- **Could go wrong:** it shows a person to others, so it follows the public-profile switch and the privacy page says so. A picture in an image tag cannot follow the site's theme switch, so it is drawn on its own paper disc, and the pages themselves keep drawing in place.
- **Fits the rules:** yes: on from the start, with its switch, as the owner's rule of November 23, 2026 asks.

### 2.7 Size and caching

- **The library:** one avatar, one file, cached by its address.
- **We need:** a budget for a picture at each size (as portraits have), shared shapes in a list so fifty frames are one frame drawn fifty times, and an address that changes when the look does.
- **It takes:** part of the phase that shows gear to others.

### 2.8 Accessibility

- **The library:** hidden from a screen reader unless given a title; motion inside a reduced-motion rule.
- **We have:** the same, and `markLabel` names a picture ("Chimpanzee, grinning, teal bandana").
- **Beyond:** the name includes what is worn, written from the items' names, so a profile says what a sighted visitor sees.

### 2.9 A format for people who make drawings

- **The library:** a plugin for a design tool names parts and colors by a convention and exports the data file; a new style goes through a public review.
- **We have:** kits in code, which is how the family stays one family, and a schema for a partner's keyboard.
- **Worth borrowing:** its plugin is a pipeline from a drawing to data. It reads named parts and colors and writes the data file, and it can draw any seed back into layers for an artist to inspect. Our art scripts should do both for our format: write a definition from a kit's drawing, and lay any look out on a board at every size in both themes.
- **Recommended:** the format is for the owner's desk and for partners, not for drawings sent in by the public. Every drawing is original, approved from a board and dedicated to the public domain; outside art would have to meet all three.

### 2.10 Motion

- **The library:** 22 of its 69 styles can move, by transforms and opacity only, inside a reduced-motion rule; a raster picture holds still.
- **We have:** the art standard's section 7 (motion only where it shows something, a still frame that reads alone), word effects, and things in the room that move. A picture never moves.
- **It would give us:** a blink, a flag that stirs, a lantern that flickers, on the large picture only: the profile's head and the Shop's try-on.
- **It takes:** a motion entry in a definition that names one of a few moves the engine knows. One release, after the format, and after a board.
- **Could go wrong:** motion in a list distracts from typing. It stays off every surface under 96 px and off the typing page, and reduced motion shows the still frame.
- **Fits the rules:** yes, on with a switch.

### 2.11 Licenses

The library's engine is under a permissive license. Its styles are under several: most are dedicated to the public domain, some require that the artist be credited wherever the picture shows, and a few have terms of their own. Its hosted address for pictures is offered for non-commercial use, with no promise that it stays up or that an address always gives the same picture, so a site should not depend on it; we would serve our own (2.6). None of this matters if we take ideas only, which is the recommendation: a seed hashed once for each choice, a drawing as data, rules of color in the data, a piece that hides another, and a picture from an address are ideas, and every line is written fresh.

## 3. Beyond matching it

What would make this the best of its kind for a site like ours, where the library cannot follow because it has no items, no themes and no people.

1. **One format for everything drawn.** A definition is an id, a version, a kind, a grid, layers of paths with color roles, the sizes that are drawn apart, where it sits on each head or in each place, what it hides, and what it declares for the gates (its body, its outline, its rim). A picture, a hat, a rug, a keyboard, a ribbon and a badge are all definitions, and `art/keyboards/schema.json` becomes one kind among them.
2. **A person's look, in one record.** The picture, what is worn and any colors chosen, as one short value in the public summary. The account service keeps only what the person's holdings allow, so a look cannot show a thing that is not owned.
3. **What you wear is seen.** On your profile first, then on boards, in races and in chat at sizes where a piece can be read, each with its small drawing. This is the change a visitor would notice most, and it is what gives the Shop its point.
4. **A seeded picture for everyone,** and for the opponents the site invents.
5. **Earned and owned by one engine.** A ribbon on a profile, a medal in a case in Your room, a rank's patch on a picture and a hat are drawn by the same code from the same kind of data, so a new honor is data and a design board, not a new module.
6. **A badge for every achievement, made from data.** A family's shape (the eleven medal shapes exist), the tier's device and the achievement's own symbol make 541 badges from a few dozen parts. This is the library's central idea put to our own use.
7. **One art gate.** `npm run art` reads every definition and holds the whole standard: schema, budget, the line, contrast on four grounds, clean paths, told apart, fit on every head, and a pinned picture for each id at each size, so no drawing changes unless a commit says so.
8. **Your picture as a file.** A person saves their own picture as SVG or PNG from the picture page, drawn in the browser, for use anywhere.
9. **A try-on everywhere a thing is shown.** The Shop tries an item on. Your items and a Trades listing can do the same, since one engine draws both the portrait and the worn piece.

## 4. The options

Effort is in releases of the usual size. Each option includes the ones before it only where it says so.

| Option | What is done | Releases | What a visitor notices | Risk |
|---|---|---|---|---|
| **A. Nothing** | The art stays as it is. | 0 | Nothing. | Gear stays private; each new kind of art adds a script and a gate. |
| **B. The ideas, in place** | A seeded picture for everyone; what is worn shown to others; a spoken name for a whole look; a gate that pins pictures. No new format. | 4 to 5 | New people look different from one another. Gear is seen. | Low. The four kits and the heavy modules stay, so the service still cannot draw an item it has not been given. |
| **C. One engine, drawings as data** (recommended) | B, then: one definition format written by the scripts we have, one renderer, a picture from an address, color by part with colors sold in the Shop, badges for achievements, one art gate. | 13 to 16, in phases | All of B; pictures on profile links; colors of their own; a badge for each achievement. | Medium. The format must stay small. Pinned pictures prove nothing changed when the engine is swapped. |
| **D. A full rebuild** | Every drawing made again in a new format by a new tool, kits retired. | 25 or more | Nothing beyond C, and months of art re-approved from boards. | High: the approved family is put at risk for no gain a visitor sees. |
| **E. Use the library itself** | Its engine and some of its styles in place of ours. | 2 to 3 | Pictures in a style that is not ours, the same in both themes. | Breaks the art standard (original, one family, right in both themes); some styles require credit wherever shown; none knows items. Not recommended in any form. |

**D is set aside.** The owner asked on December 13, 2026 what D would give. Its one real gain is drawings made by hand in a design tool, which matters only with an illustrator, and the owner answered: "No illustrator in the plans." Once C's format exists, any one family can still be redrawn into it when it needs it.

**Recommended: C.** We are behind in a seed, a format, an address and showing what is worn. We are ahead in the drawings, the themes, the items and the gates. C closes the first list without redrawing anything in the second, and every phase ships something on its own.

## 5. Decisions for the owner

Each with the recommendation and its reason. The owner answered three on December 13, 2026, and asked how every part fits together; section 7 answers that.

1. **Which option.** Decided by the owner, December 13, 2026: C.
2. **Should others see what a person wears?** Decided by the owner, December 13, 2026: yes, across the site. The profile first, then at 32 px and up on boards, in races and in chat, on from the start with a switch.
3. **The seeded picture: how much varies.** Recommended: the character, the face and the bandana color, from the handle with an account and from the profile's id without one, for everyone who has not chosen. Eight bandanas on one face do not tell people apart; 480 pictures do. The mark stays the gorilla everywhere the site speaks for itself.
4. **A picture at an address.** Recommended: yes, as SVG, following the public-profile switch, named on the privacy page. It is cheap to serve and it is where the service checks ownership.
5. **A PNG of a person for link previews.** Recommended: wait. Drawing a PNG for each request is more work than the hosting allows a request today. When that changes, or if the owner prefers, draw it once when a look is saved and keep it.
6. **Colors.** Decided by the owner, December 13, 2026: measured palettes for each part, and further colors sold in the Shop for GuerillaCoin only, open to everyone and traded like any item. Section 8 plans it and leaves three smaller choices (decisions 10 to 12).
7. **A badge for every achievement.** Recommended: yes, generated from the family's shape, the tier and a symbol, after a design board. 541 achievements with one shared mark is the widest gap between what is earned and what is shown.
8. **Drawings from outside.** Recommended: no. The format serves the owner's desk and partners' keyboards. Every drawing stays original and approved from a board.
9. **The library's code or styles.** Recommended: neither. Ideas only, every line written fresh, as the rules already ask of any code that is not ours.
10. **A color: for one part or for every part.** Recommended: bought once, used on every part that takes color. One shelf, one price, nothing to buy twice (section 8).
11. **What a color sells for.** Recommended: 50 GuerillaCoin, the standard grade, for every plain color, with a few rare ones at 150 sold in their season.
12. **Does a character's own coat take colors.** Recommended: yes, later, as measured pairs of ink and paper approved from a board, never as two free colors. A face in two close colors loses its features. The mascot and the mark never change.

## 6. The phases of option C

Each phase is safe to stop after. Numbers are set at ship.

| Phase | What ships | Releases | Seen by a visitor | Gates |
|---|---|---|---|---|
| 0. Pin what exists | A gate that records, for every picture id, every worn item and every portrait, a hash of what is drawn at each size. `npm run art` as the one command. | 1 | No | The new gate; `pictures`, `depot`, `shop-art` |
| 1. A picture for everyone | The seeded picture in the browser and the account service, from free parts only, for guests, new accounts and made-up opponents. | 1 | Yes | `pictures`, `you-picture`, `picture-menu`, `public-profile` |
| 2. The look | One public record of everything a person shows (section 7); the service keeps only what is owned or earned. Worn gear, the plate, the ribbons and the keyboard drawn together on the profile by one call. A spoken name for the whole look. | 2 | Yes | `public-profile`, `depot-fit`, `screen-reader`, `sync-e2e` |
| 3. Gear in lists | Small drawings and a budget for each size; shared shapes in a list; gear on boards, in races and in chat at 32 px and up. | 1 to 2 | Yes | `typing-perf`, `calm` for the pages, the art gate's budgets |
| 4. The format | The schema; the art scripts write definitions; each surface of section 7 becomes a definition too; one renderer under pictures, worn gear and portraits. The pinned hashes of phase 0 must not change. | 2 to 3 | No | The art gate; `depot`, `depot-fit`, `shop-art`, `keyboards` |
| 5. A picture at an address | The route in the account service, cached by the look; "Save my picture" on the picture page. | 1 to 2 | Yes | `public-profile`, `share-page`, the privacy page's gate |
| 6. Colors | Color roles in the definitions that take them; the free palettes; the Colors shelf in the Shop, Your items and Trades (section 8); CLAUDE.md's rule and the art standard reworded. | 2 | Yes | The art gate's contrast on four grounds; `theme-grid` |
| 7. Honors and badges | Ribbons, medals and ranks as definitions; a badge for each achievement, after its board. | 2 | Yes | `ribbons`, `ranks`, `one-insignia`, the art gate |
| 8. The room and keyboards | Room things and keyboards as kinds of definition; the keyboard schema folded in, partners' definitions unchanged. | 2 | No | `quarters`, `quarters-items`, `keyboards`, `pets` |
| Later | A PNG of a person on profile links and share cards with what is worn, when decision 5 allows. | 1 | Yes | `og-images`, `share-page` |
| Later | Motion on the large picture (2.10), after its board. | 1 | Yes | `screen-reader`, the reduced-motion checks |

### What each phase must keep true

- Free for everyone: nothing in any phase is bought with anything but GuerillaCoin, and a seeded picture uses only free parts.
- The mark and the mascot keep ink and paper; only the named colors keep their color.
- Every color offered, free or sold, reads in both themes, measured in the gate when its palette is made.
- Text is never cut off: a look's spoken name and a badge's caption wrap.
- Every sentence is true in both builds. Without accounts there is no address for a picture and no look seen by others; the pages say only what the build does.
- A partner's keyboard is still never written into the repository.
- Nothing is copied. The ideas named in section 2.11 are written fresh.

### The first step

Phase 0 and phase 1 need only decisions 1 and 3; the owner has answered the first. They change no approved drawing, and together they are two releases.

## 7. How the parts fit together

The owner, December 13, 2026, asked whether the plan joins the face, the gear, the ribbons, the badges and the rest. The first draft joined how they are drawn and left them as separate records. This section joins them fully: one record, one order of layers, one call.

### One record: the look

A look is everything a person shows, as one short value. It holds choices only. What is earned is not written by the person; the service adds it.

| Part of the look | What it holds | Where it comes from | Checked by the service against |
|---|---|---|---|
| The body | The character, the face, the cut | Chosen, free | The lists of free parts |
| What is worn | Frame, bandana, head, face, neck, back, flag, looks | Chosen from what is owned | Holdings |
| Colors | A color for each part that takes one | Chosen from the free palettes and the colors owned | Holdings |
| The plate | The nameplate | Chosen from what is owned | Holdings |
| The rank | The patch and its pips | Earned, never chosen | The rank the service computes |
| Honors | Up to twelve ribbons in order, or miniature medals in Dress | Chosen from what is earned | The ribbons held |
| The badge | One achievement badge to show first | Chosen from what is earned | The achievements held |
| The keyboard | The board on the desk and its layout | Chosen from what is owned | Holdings |
| The room | The kind, the style, what stands in each place, the pet | Chosen from what is owned | Holdings |

Without an account the same record lives in the browser and nothing checks it, since nobody else sees it. With an account it replaces the separate fields a public summary carries today (the picture, the ribbons worn, the room, the keyboard).

### One order of layers

Every definition names its layer. The engine draws them in this order, and a piece may say that it hides another.

On the picture, back to front:

1. The ground: the paper disc, or a background that is owned.
2. Behind the head: the flag, and gear on the back.
3. The head: the character, in the theme's ink and paper.
4. On the skin: face paint, scars, beards.
5. The bandana.
6. On the face: glasses, a monocle, a stem of grass.
7. At the neck.
8. On the head: a hat, headphones.
9. The frame.
10. The rank's patch, at the lower left, over the frame's edge.

Beside the picture, never on it:

- **The plate**, under the picture, with the codename.
- **The rack**, under the plate: ribbons in rows of three, or miniature medals in Dress.
- **The badge**, at the end of the rack.
- **The keyboard**, on the desk. The body always holds the G board, so a keyboard a person owns is never drawn in the picture.
- **The room**, as its own picture, with the person's picture on its wall and the medals in their case.

### One call, and what each surface shows

The engine has one entry: draw this look, on this surface, at this size, in this theme. A surface is a definition too: it says which parts of the look it shows and where. The same look is cut down by rule as the surface shrinks, with each piece's own small drawing.

| Surface | Size | On the picture | Beside it |
|---|---|---|---|
| A line of chat, a dense list | 16 to 24 px | Head, bandana, frame, flat | Nothing |
| A board's row, a race's lane, the header | 32 to 64 px | The same, and looks, the rank's patch, and gear in its small drawings | The codename |
| The profile's head, the Shop's try-on, a result | 96 px and up | Everything worn, in full | The plate, the rack, the badge |
| A card: a share card, a link preview, the picture's address | 128 px and up | Everything worn | The plate, the rank's name, one row of the rack, the badge |
| The profile | The page | Everything worn | All of the above, the keyboard, the room, every badge |
| Your room | The page | The picture on the wall, as worn | The medals' case, the keyboard on the desk, the pet |

So a hat bought in the Shop, a ribbon earned from an achievement family, a rank held, a plate and a keyboard are five entries in one record, checked in one place, and drawn by one call that knows how much of each to show.

### What this changes in the phases

Phase 2 carries the whole look, not only what is worn, and the profile is the first surface drawn by the one call. Phase 4 writes the surfaces as definitions. Phases 7 and 8 bring honors, badges, the room and keyboards under the same call; until then the call hands those parts to the modules that draw them today, so nothing waits on the format.

## 8. Colors as items

The owner's decision of December 13, 2026: measured palettes for each part, and further colors sold in the Shop for GuerillaCoin.

### What a color is

- **A color is an item** like any other: an id, a name in the site's voice, a grade, a price in GuerillaCoin, and its value. It is never bought with money and is open to everyone.
- **Each part that takes color has a free palette.** The bandana's eight colors stay free. Every other part starts in the colors it is drawn in today.
- **A color that is owned can be used on every part that takes color** (decision 10): a bandana, the cloth of a hat or a scarf, a frame, a plate, a rug, a wall. It is bought once.
- **Every color is measured when it is made.** For each of the four grounds (the page and a card, light and dark) and beside the parts it can touch, it holds 3:1 or carries its rim light, as a portrait does. A color that cannot pass is not offered. The art gate holds this.
- **Some colors are never offered:** the rank brass, the coin's brass, the beret's red and gold, and the orangutan's hair, which the owner has named for one use each.

### Where a color shows

| Place | What a person sees |
|---|---|
| The Shop | A Colors shelf. Each color's portrait is a thing in that color, a tin of dye, drawn to the portrait standard, so two colors are told apart at a glance. Colors a person owns are not on the shelf, as with every item. |
| Your items | A Colors part. A row opens the one sheet: the parts worn now that can take it, and sell back at half. |
| Trades | Listed and offered by its id, like any item, and held in the ledger. |
| The picture page and Your room | A part that takes color shows its free colors and the colors owned, and a row that goes to the Shop's shelf. |

### The rules of use

- A color is chosen for a part of a thing that is worn or placed; the look records the color's id, never a value, so the service can check it against holdings.
- A color sold or traded away returns each part that used it to its own color, and the page says so.
- Colors may be seasonal, sold in their season and kept after, as items are.
- Prices follow the grades (decision 11). The count of colors shown anywhere is computed from the catalog.
- A partner's keyboard keeps its maker's colors and takes none of these.

### What changes in the rules' text

In the release that ships colors, and not before: CLAUDE.md's rule on avatars and room items is reworded from "any color a person chooses" to measured palettes with further colors sold for GuerillaCoin, dated December 13, 2026, and `art/STANDARD.md`, sections 3 and 6, follow it.


## 9. What is done, and what is left out

Where the plan stands on December 26, 2026, and four things it will not do. The decisions are the coordinating session's, in the owner's place, of that day.

### Done

| What | Release |
|---|---|
| A picture for everyone from a seed, the same in the browser and the account service | 977, 981 |
| One record of a look, one order of layers, one call that draws a person, drawings as data in one format, and a gate that pins every drawing | 985, 993 |
| Your own character at the camp, and wherever the gorilla stood in for somebody who never chose | 987 |
| A person's picture at an address of its own, and pictures for link previews | 985, 988 |
| The rules of color as data; colors as items for the bandana, the cloth of a hat, and a scarf | 997 |
| A way back after a shuffle; a kit keeps the whole look | 1006 |
| A badge for every achievement, made from data | 1018 |

### The share card and the link preview

Both draw their person through the one call (`lib/og/look.js`, `drawLook`), and they do not show the same amount.

- **The share card shows everything.** It is drawn in the person's own browser, at the moment they share, so it can draw any look: what is worn, the colors on the parts, and the coat, in its fur for the card's theme (`share/local-card.js`; gate `share-local-png`, section F2).
- **The link preview shows the coat and not what is worn.** A preview must be a PNG at an address, and nothing here draws a PNG when it is asked for (see 3 below). So the cards are drawn ahead of time and kept on the data host: each head as it is, and each head once more in each coat, 4,230 cards in all (`lib/og/head-picture.js`, `scripts/head-pictures.mjs`; gate `head-pictures`, section 6). A character with fur of its own takes no coat and has the one card. What is worn cannot be drawn ahead: the things a person may wear, with their colors, make more looks than could be kept. A person who chose no coat keeps the address their card had.
- **Refused: a preview made by the person's browser and sent up.** It would let a browser put any picture at an address that carries the site's name, and the site would have to check each one. The site draws its own pictures.

### Left out, with the reason

1. **No gallery of ready-made looks.** The free parts make 480 heads, and a gallery of twelve would show a fortieth of them. The Character and Face tabs already show every character and every face at once, each one press away. A ready-made look can hold nothing a person does not hold, so it could only be what the shuffle already gives. The one real want a gallery would meet is a way back to a picture already seen, and Undo meets it without a tab, a heading, or a dozen names.
2. **No symbol of its own for each achievement.** A badge says its family and its grade. A symbol for each of 568 achievements would be 568 drawings to make, check, and keep, and a tier's number cannot be drawn without type. Two achievements of one family at one grade share a drawing, and their names tell them apart.
3. **No service that makes picture files.** A person's picture is served as SVG from the page's own Function, at no cost to the account service, and the pictures for link previews are drawn at build. A service that drew a PNG for every look on request would add a cost for each picture and a second place where a drawing could differ.
4. **No motion on the large picture.** The picture is still everywhere. Motion would need its own board, a still form for motion off, and a place among the page's ceilings, and nothing a visitor has asked for waits on it.
5. **The art gates stay apart.** Seven of them run in Node alone, and together they take about three seconds: `palette` (the rules of color), `dye` (a color on a part), `art-pins` (every drawing of a person, pinned), `person-look` (the look as one value, the order of layers, the one call), `badges` (a badge for every achievement), `head-pictures` (the cards for link previews), and `picture-address` (a person's picture at its own address). Joined, they would save no time a person could feel, and a failure would name one large gate where it now names the thing that broke. The gates that open pages (`pictures`, `you-picture`, `depot`) each check a page and not the art.
6. **Ribbons, medals, ranks, room things, and keyboards are not made into definitions.** A definition (section 3) keeps a drawing as stored paths, because a head and a thing worn are each drawn by hand, one at a time. These five are not. What a change would save was looked at for each, and it is nothing:
   - *Ribbons* are 115 lines that draw every ribbon from a short table: a family's material, its bars, its pattern, and one to four keycaps. *Medals* are 152 lines of the same kind, and the 17 *ranks* are 281, drawn at four sizes. Each is already data and one small drawer. Stored as paths they would be many times the bytes, and a change of brass would be made in every record and not in one line.
   - *Keyboards* are one definition already (`art/keyboards/schema.json`), by a rule of their own.
   - *Room things* are drawn at build by their kinds (`art/quarters/`), a table and a drawer for each kind, and what the page loads is the finished drawing.
   - No fault was found that a definition would mend. One small thing is repeated: the three tones of brass are written out where ribbons and medals are drawn and worked out where ranks are. They are the same tones, and a check that held them equal would cost more than the three lines.

### Still to do, in the order a visitor would see it

1. The camp's friends and the games' figures through the one call, with the session that draws the body.
