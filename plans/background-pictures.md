# More pictures behind the page

The owner, December 23, 2026: they want many more background pictures here. Today there are 231 museum pictures, 163 space pictures, and the site's own covers.

**Where it stands, December 23, 2026.** The owner on the boards: "build as drawn, maximize number of pictures added". On the daily picture: "On, unless one is chosen", and "Every page but the test". The chooser, the daily picture, the guide, and the gates are built on this branch. The first pictures wait for their upload. More are looked for in batches after it, with no number to stop at but quality.

## 1. What the pictures are

About 11,000 pictures were found and passed through a first sieve of rights, size, shape, and words. About 1,500 of them were looked at as small copies, and 463 of the ones kept made the first batch. The second, on December 24, added 254, so there are 717. Sixteen more from the Park Service were left out: of the eight tried, five are too small, and its file server answered 504 for the other three.

| Kind | Pictures |
| --- | --- |
| Mountains | 52 |
| Sea and shore | 48 |
| Forests and trees | 34 |
| Deserts and canyons | 19 |
| Rivers, lakes, and waterfalls | 55 |
| Weather and sky | 18 |
| Night skies | 33 |
| Snow and ice | 38 |
| Volcanoes and hot springs | 21 |
| Fields and grasslands | 24 |
| Animals | 27 |
| Birds | 37 |
| Plants close up | 29 |
| Under the sea | 13 |
| The Earth from above | 32 |
| Planets and moons | 15 |
| Towns, bridges, and lighthouses | 25 |
| Textures and patterns | 6 |
| Paintings from China and Japan | 58 |
| Early photographs | 110 |
| Old maps | 23 |

301 are from the National Park Service, 137 from the Metropolitan Museum of Art, 117 from the J. Paul Getty Museum, 75 from NASA, 47 from the Library of Congress, and 40 from the Cleveland Museum of Art. The brown and gray photographs of the first hundred years stand in a kind of their own, so the other kinds stay in color; the search still finds each by what it shows. The picture of the day is one of them at most one day in any five. Textures are thin, and the 17 patterns and papers the site already has join them.

A picture is kept only when it is calm: large quiet shapes, or an even texture. It has no person near enough to know, no crowd, no sign or caption, nothing grim, and nothing for sale. Old maps are the one exception to "no words": their lettering is small and even, and reads as texture under the dimming. Maps with large titles were left out.

## 2. Rights, read again at each source

Every row in `scripts/lib/pictures-source.json` has the picture's title, maker, date, holder, and the page its rights were read on.

| Holder | What is taken | Why it is free |
| --- | --- | --- |
| National Park Service | Photographs its index marks "Public domain", with full rights granted, and credits to the Service | A work of the United States government has no copyright in the United States (17 U.S.C. 105) |
| NASA | Photographs by NASA, its centers and its crews | The same. NASA says its content is generally not under copyright |
| Library of Congress | Color prints of the 1890s and 1900s, and maps made before 1905 | Published before 1931, so out of copyright in the United States by age |
| Cleveland Museum of Art | Paintings, drawings, prints, and screens | Its own record for each says CC0 |
| Metropolitan Museum of Art | Works its own record of the object marks as public domain | The museum gives its pictures of them under Open Access, free for any use |
| J. Paul Getty Museum | Works whose image is marked CC0 in the record of the image itself (the IIIF manifest). The CC0 in the record of the object covers its words alone | The museum gives them to the public domain |

**"No known restrictions" is not the same as free.** The Library of Congress does not own the rights to what it holds. "No known restrictions on publication" means that it looked and found no claim. It does not promise that there is none, and it leaves the judgment to the person who uses the picture. So a picture from the Library is taken only when there is a second reason: it is old enough to be out of copyright. Modern photographs that rest on that phrase alone were left out, 17 of them.

**What "generally" hides.** Five pictures of Jupiter in NASA's library were made by members of the public from NASA's data. One is under a Creative Commons license that forbids commercial use. All five were left out. Pictures credited as a courtesy of someone else, or to a volunteer or a partner, were left out by rule.

**Outside the United States.** A work of the United States government may have copyright in other countries, though the agencies do not claim it. The space pictures here already rest on the same footing, and the license page says so.

## 3. What was left out, and why

- **The Art Institute of Chicago**, 73 paintings. Its file host answered 403. It refused this project in November too. It is left alone.
- **The Metropolitan Museum of Art**, 39 paintings. Its files now come from a second host, which this environment does not allow.
- **The National Gallery of Art**, 9 paintings. Its record of rights could not be read again from an open host.
- **Modern photographs from the Library of Congress**, 17, for the reason above.
- **Statens Museum for Kunst** dropped every connection, and the photograph library of the National Oceanic and Atmospheric Administration is no longer at its old address. Neither was pressed.
- **Three paintings from Cleveland** that the site already has, found by comparing the pictures themselves.
- **Two pictures from the space station** by an astronaut of the European Space Agency, whose pictures may carry that agency's terms.
- People, crowds, signs, ceremonies, wildfires, and hurricanes that did harm.

NASA's file host answered 403 once. NASA's own index showed that the file asked for does not exist, so that was a missing file and not a refusal. The other 57 pictures were then fetched from the files the index lists, and none was refused.

## 4. Where they live, and what they weigh

The picture files go to the data host, under `assets/img/pictures/`. Neither git nor the site's own deploy holds them, so they add nothing to the 20,000 files a deploy may have. The site itself gains one file, the catalog, read only when a person opens the chooser or has one of these pictures on. It is kept in `src/data/held/`, and a build with a data host publishes it as `/data/pictures.json`.

Measured on the 717:

| File | Size | Middle | Largest |
| --- | --- | --- | --- |
| Computer | 1920 by 1200, AVIF | 41 KB | 238 KB |
| Phone | 900 by 1600, AVIF | 24 KB | 139 KB |
| Thumbnail | 240 by 150, in a sheet of forty | 3.6 KB a picture | |

They are 1,461 files and 60.7 MB. The catalog is 178 KB, less when compressed.

A person who picks no picture downloads one a day, and none after pressing None. The thumbnails come forty to a sheet, and a sheet is asked for only when one of its pictures comes into view.

- `scripts/fetch-pictures.mjs` fetches each picture from its holder, one at a time to a host with a rest between, cuts it, measures whether it is light or dark, and writes the sheets and the catalog. It stops asking a host that answers 403 or 429.
- `npm run r2-sync` uploads the library with the reading data, from `.cache/pictures`, since no build holds it. `--dry-run` says what would go. On a machine without the library it keeps the pictures the host has in the manifest, and `--prune` never deletes one. It stops if a name already on the host would get another file.

**Order.** Upload first, then ship the site that names the pictures.

**A copy of this repository with no data host** offers the museum and space pictures alone, as today. The guide's counts must follow, so they are written only in a build that names a data host.

## 5. The chooser

The boards showed it, and the owner said to build it as drawn (`src/assets/js/picture-chooser.js`).

1. **Kinds.** The first view shows one row of each kind, with its name and its count. Press the name to see them all. A pop-up button beside Light and Dark goes straight to a kind.
2. **One list.** The museum pictures join the kinds they belong to, so a person who wants the sea finds paintings and photographs of it together. Space and the covers keep places of their own.
3. **Search** reads the title, the maker, the place, and the kind. Titles that match come first, then kinds, then places, so "lake" gives lakes before pictures from a park with Lake in its name.
4. **Names.** Inside a kind and in a search, each picture's name shows under it, since a phone has no pointer to hover with.

### The credit a visitor sees

A person who has one of these pictures behind the page can always find out what it is, in the same place and the same form as for a museum picture today.

- **In the chooser:** once a picture is chosen, one line stands under the grid: its title in italics, its maker, and its date where the holder gives one. For a photograph with a known place, the place follows the title, as in "*Sundog on the Range*, Denali National Park and Preserve, National Park Service".
- **Behind the i button beside it:** the holder's name, linked to the picture's own page there, and why the picture is free, in the holder's own terms.
- **When the picture changes by itself,** each day or after a run, the same line changes with it. A person who wonders what they are looking at opens Settings, Look, Picture behind the page.
- **On the license page and in `THIRD-PARTY-NOTICES.md`:** every picture, with its maker, date, holder, page, and rights.

A living or recent photographer is not named: the credit is the body alone, such as National Park Service or NASA, and the link leads to the picture's own page, where the name stands. The repository names no person, and only the owner can make an exception. No source used here requires the name. The makers of old works, such as painters and engravers, are named, as authors are. The page behind the text itself carries no caption, so nothing is added to what a person types over.

### A new picture each day

The owner, December 23, 2026: "On, unless one is chosen". `engine/daily-picture.js` holds the rule:

- A profile that has never chosen a picture, None, or a random picture after each run gets the day's picture. So does one whose switch is on.
- Choosing a picture, None, or a random picture turns it off, and so does the switch. The chooser and the guide say so.
- A profile keeps no value for the picture until something is chosen, and an empty one after None, so the two are told apart. One case cannot be: a person who pressed None without ever having had a picture left no trace, and gets the daily one once.

- It stands on "every page but the test" (the owner, December 23, 2026). The home page, the practice page with its lessons and drills, the games, the races, and the few other pages where a run is typed stay plain until the person chooses a picture, which then stands everywhere. Turning the switch on is not choosing a picture, so those pages stay plain then too. Such a page says `typed: true` in its front matter.
- The picture changes at the first page opened after midnight, by the clock of the person's device. It never changes while a page is open, so never during a run.
- The day decides the picture, the same for everyone. The build names the next ninety in one small file (`/data/picture-days.json`, about 3 KB), and none comes back within 120 days. Old maps and pictures that are nearly black are left out.
- A person may keep it to one kind, or to light or dark pictures: with the switch on, what the chooser shows is what it draws from.
- It fades in as any picture does, or appears at once when motion is off.
- It comes after the page has loaded, when the browser is idle, two seconds after the last key, and never in a run. Nothing is kept for a first visit, which still stores nothing.
- It costs one picture a day, and none where the browser asks sites to save data.

The setting that changes the picture after each run stays. A person has one of the three: each day, after each run, or one that stays.

## 6. Reading over them

At the starting dimming (Medium), the page's color covers 88 percent of the picture. `contrastPlan()` in `src/assets/js/engine/backgrounds.js` then moves any text color that would fall short, for a picture that could hold anything from white to black. So every picture passes by design. The boards measure it for the pictures shown.

Measured on the first 295 pictures, with the lightest and darkest points of each, on the site's Light and Dark themes:

| Text | Needs | Worst on Light | Worst on Dark |
| --- | --- | --- | --- |
| Main text | 4.5 | 14.4 | 11.7 |
| Fainter text | 4.5 | 8.6 | 8.2 |
| A mistake | 3 | 5.0 | 4.2 |

## 7. Phases

1. The list, the scripts, the chooser, and the daily picture (this branch).
2. The upload, by the coordinating session, before the site that names the pictures: `npm run r2-sync -- --dry-run`, then without it.
3. More pictures, in batches, each a release of data only. The whole stays under 2 GB on the data host.

Before each upload every finished picture is looked at by eye, both cuts side by side, for a recognizable living person, a private name, lettering, and a near copy of another. That was done for the first 463 on December 23, 2026. No recognizable living person and no private name was found. Six pictures were taken out as near copies, dull, or cut badly, and 59 were cut again to lose a caption, a white edge, or the mount of a screen. It was done for the 254 of the second batch by December 24, and 59 were taken out in the last look: stained or torn prints, photographs of paintings, near copies, crowds, scenes of war and whaling, works the site already shows, and photographs with a person near enough to know.

