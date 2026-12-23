# More pictures behind the page

The owner, December 23, 2026: they want many more background pictures here. Today there are 231 museum pictures, 163 space pictures, and the site's own covers.

**Where it stands, December 23, 2026.** The list is made: 485 pictures, each with its rights read at its source. The scripts to fetch, cut, and upload them are written. The cutting is under way, slowly, because the Park Service's file host answers slowly. Nothing is uploaded, and the site still offers what it did. The boards wait for the owner.

## 1. What the pictures are

About 11,000 pictures were found and passed through a first sieve of rights, size, shape, and words. About 1,500 of them were looked at as small copies, and 485 were kept.

| Kind | Pictures |
| --- | --- |
| Mountains | 49 |
| Sea and shore | 33 |
| Forests and trees | 21 |
| Deserts and canyons | 22 |
| Rivers, lakes, and waterfalls | 40 |
| Weather and sky | 14 |
| Night skies | 26 |
| Snow and ice | 32 |
| Volcanoes and hot springs | 21 |
| Fields and grasslands | 8 |
| Animals | 31 |
| Birds | 38 |
| Plants close up | 25 |
| Under the sea | 13 |
| The Earth from above | 33 |
| Planets and moons | 15 |
| Towns, bridges, and lighthouses | 12 |
| Textures and patterns | 2 |
| Paintings from China and Japan | 25 |
| Old maps | 25 |

318 are from the National Park Service, 77 from NASA, 49 from the Library of Congress, and 41 from the Cleveland Museum of Art. Textures are thin, and the 17 patterns and papers the site already has join them.

A picture is kept only when it is calm: large quiet shapes, or an even texture. It has no person near enough to know, no crowd, no sign or caption, nothing grim, and nothing for sale. Old maps are the one exception to "no words": their lettering is small and even, and reads as texture under the dimming. Maps with large titles were left out.

## 2. Rights, read again at each source

Every row in `scripts/lib/pictures-source.json` has the picture's title, maker, date, holder, and the page its rights were read on.

| Holder | What is taken | Why it is free |
| --- | --- | --- |
| National Park Service | Photographs its index marks "Public domain", with full rights granted, and credits to the Service | A work of the United States government has no copyright in the United States (17 U.S.C. 105) |
| NASA | Photographs by NASA, its centers and its crews | The same. NASA says its content is generally not under copyright |
| Library of Congress | Color prints of the 1890s and 1900s, and maps made before 1905 | Published before 1931, so out of copyright in the United States by age |
| Cleveland Museum of Art | Paintings, drawings, prints, and screens | Its own record for each says CC0 |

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

The picture files go to the data host, under `assets/img/pictures/`. Neither git nor the site's own deploy holds them, so they add nothing to the 20,000 files a deploy may have. The site itself gains one file, the catalog, read only when a person opens the chooser or has one of these pictures on. Until the chooser is built it waits in `src/data/held/`, which the build does not publish.

Measured on the first 298 pictures cut:

| File | Size | Middle | Largest |
| --- | --- | --- | --- |
| Computer | 1920 by 1200, AVIF | 42 KB | 207 KB |
| Phone | 900 by 1600, AVIF | 24 KB | 139 KB |
| Thumbnail | 240 by 150, in a sheet of forty | 3.5 KB a picture | |

298 pictures are 615 files and 23.8 MB. All 485 will be about 1,000 files and 40 MB. The catalog is 73 KB now and will be about 120 KB, less when compressed.

A person who picks no picture downloads none. The thumbnails come forty to a sheet, and a sheet is asked for only when one of its pictures comes into view.

- `scripts/fetch-pictures.mjs` fetches each picture from its holder, one at a time to a host with a rest between, cuts it, measures whether it is light or dark, and writes the sheets and the catalog. It stops asking a host that answers 403 or 429.
- `scripts/pictures-sync.mjs` uploads what the data host lacks. `--dry-run` says what would go. It keeps a manifest of its own, so an upload of the reading data can never delete a picture. It refuses to change a file under a name already served.

**Order.** Upload first, then ship the site that names the pictures.

**A copy of this repository with no data host** offers the museum and space pictures alone, as today. The guide's counts must follow, so they are written only in a build that names a data host.

## 5. The chooser

The boards show it. Nothing of its look is built until the owner says so.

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

One switch, off at first in the boards' proposal, though the standing rule is that every feature starts on. It changes something a person has chosen, and it would put a picture behind the page of someone who chose none. So the proposal is that it can be turned on only once a picture is chosen, and that choosing a picture by hand turns it off.

- The picture changes at the first page opened after midnight, by the clock of the person's device. It never changes while a page is open, so never during a run.
- The day and the profile decide the picture, so every page and every tab shows the same one all day, and a picture does not come back until the others of its kind have had their turn.
- It draws from the kind and the tone chosen.
- It fades in as any picture does, or appears at once when motion is off.
- It costs one picture a day.

The setting that changes the picture after each run stays. The two are one choice: never, each day, or after each run.

## 6. Reading over them

At the starting dimming (Medium), the page's color covers 88 percent of the picture. `contrastPlan()` in `src/assets/js/engine/backgrounds.js` then moves any text color that would fall short, for a picture that could hold anything from white to black. So every picture passes by design. The boards measure it for the pictures shown.

Measured on the first 295 pictures, with the lightest and darkest points of each, on the site's Light and Dark themes:

| Text | Needs | Worst on Light | Worst on Dark |
| --- | --- | --- | --- |
| Main text | 4.5 | 14.4 | 11.7 |
| Fainter text | 4.5 | 8.6 | 8.2 |
| A mistake | 3 | 5.0 | 4.2 |

## 7. Phases

1. The list, the scripts, and the files (this branch).
2. The upload, by the coordinating session: `node scripts/pictures-sync.mjs --dry-run`, then without it.
3. The chooser, after the owner's word: the catalog's loader, `backgroundById` and the credit for a library picture, the kinds, the search, and the names. The gates `sounds-backgrounds`, `r2-data`, `settings-page`, `calm`, `anchors`, and `voice` read it.
4. A new picture each day.
5. The guide, the license page, and What's new, in the same commit as phase 3.

## Open, for the owner

1. **The chooser as drawn?** Recommended: yes.
2. **Do the museum pictures join the new kinds?** Recommended: yes, one list. A person looks for the sea, not for a museum.
3. **Does A new picture each day start on?** The standing rule says every feature starts on. Recommended: an exception, off until a person turns it on, since it would replace a picture they chose.
4. **Old maps, whose small lettering breaks "no words behind the text"?** Recommended: keep the 25. Under the dimming the lettering reads as texture.
5. **More museum paintings?** Recommended: not now. The Met's second host could be allowed later, for 39.
