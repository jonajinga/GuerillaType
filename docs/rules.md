# The rules, and why

GuerillaType keeps a short list of standing rules. This page gives each one in a sentence, the reason for it, what checks it, and one of two marks:

- **The owner's decision.** It changes only when the site's owner says so. An issue that asks to change one is answered kindly and closed.
- **Open to a better idea.** How the rule is measured, a gate's number, a word in the glossary: argue for a change in an issue.

The same rules, in the form the maintainer's coding sessions read, are in `CLAUDE.md`, "Rules that never bend". Each rule below names the words it starts with there, and `npm run rules` fails if one file has a rule the other lacks.

## The owner's decisions

**Free for everyone.** Every feature is there for everyone, and nothing is ever bought, unlocked or marked by money. The one exception is a single gift link, shown in one yearly campaign, which buys nothing. *Why:* a typing site should be open to anyone who wants to learn. A child's place on a shared computer leaves some features out, and shows no campaign. *Checked by:* `npm run support`, `npm run public-clean`. (CLAUDE.md: "Free, with one gift link")

**Accounts are optional, and lock nothing.** Everything works without signing in, and handles are generated, never typed. *Why:* no one should have to hand over an address to practice, and a generated handle cannot be used to insult or impersonate. *Checked by:* the gates that run in both builds. (CLAUDE.md: "Accounts are optional and lock")

**Everything starts on, and each part can be turned off.** Every feature and notification starts on, including what shows a person to others; each has its own switch, and the privacy page says where. *Why:* a site full of switches that start off is a site nobody finds; a switch that works is the person's control. *Checked by:* the gates of each feature, and the privacy page. (CLAUDE.md: "Every feature and notification starts")

**Write every line yourself.** Never copy code from elsewhere, and never from any GPL or AGPL source; learn from ideas and write fresh. *Why:* the project is in the public domain, and copied code would not be ours to give. *Checked by:* review, and `npm run licenses` for packages. (CLAUDE.md: "Never copy code from other")

**What's new never names Apple.** The design rules the site follows have a working name in the plans, which stays there. *Why:* the site speaks of its own features. *Checked by:* review. (CLAUDE.md: "What's new never names Apple")

**The roadmap and What's new are public; the owner's desk is not.** *Why:* people deserve to see what is coming and what changed; internal figures are not theirs to read. *Checked by:* `npm run changelog`. (CLAUDE.md: "The roadmap and the changelog")

**Every sentence is true in every build.** The site is built with accounts on and with accounts off, and each sentence must be true in both. *Why:* a sentence that is false in one build misleads everyone who sees that build. *Checked by:* every gate that runs in both builds. (CLAUDE.md: "Every sentence on the site")

**A sentence a gate pins changes with the gate.** *Why:* a gate that pins old words fails, and weakening it instead hides the rule it held. *Checked by:* the gates themselves. (CLAUDE.md: "A sentence that a gate")

**Icons are our own only, and there is no color emoji.** They are the family in `art/icons/`, drawn to `art/icons/STANDARD.md`: a link's icon is the one its address has, no two addresses share one, and none is traced from another set or a logo. A drawing that shows something, such as the mascot, is a picture and is allowed. *Why:* one family of icons reads as one site, and an icon of our own can mean one place and nothing else (the owner, December 22, 2026; until then the icons came from an open set). *Checked by:* `npm run icons`. (CLAUDE.md: "Icons are our own only")

**Colors a person chooses read in both themes.** Avatars and the things in a person's quarters may take any color the site offers, and every color offered must read on light and dark. The bandana's eight colors are free; a further color is an item, sold for GuerillaCoin, held and never worn, which colors the bandana, the cloth of a hat, and a scarf, and a solid bandana gives its color the same way (the owner, December 13, 2026; the coordinating session in the owner's place, December 25, 2026). A coat for a person's own character is a measured pair: one fur for a light ground and one for a dark, the same hue at two depths, and every thing worn is measured on each. Other colors stay as they are (the coordinating session in the owner's place, December 25, 2026, under the owner's approval of the body's plan that day). *Why:* a choice should never make something unreadable. *Checked by:* `art/STANDARD.md`, the art gates, `npm run body-worn`, `npm run palette`, and `npm run dye`. (CLAUDE.md: "Avatars and quarters items may")

**The beret keeps its red and gold.** *Why:* it is one of the site's unique items. *Checked by:* the shop's gates. (CLAUDE.md: "The beret (release 135) keeps")

**The repository names no person and no business, and does not talk about money.** *Why:* the project is about typing, and a public repository is read by everyone. *Checked by:* `npm run public-clean`, with its terms in `scripts/lib/public-clean-terms.json`, the names among them as hashes. A hit prints the words it found, so you can mend it without knowing the list. Off the Earth may name people of the public record, in its own files alone, for what they did and as an agency's own page names them (the owner, December 24, 2026); its pictures of people are figures, never likenesses. (CLAUDE.md: "The repository is public")

**Keyboards are earned with coins, never money.** A keyboard maker may partner with the site, but its keyboard is bought with the site's coins and is open to everyone, and no partner's name is written into the repository. *Why:* the same rule as above: free, and no talk of money. *Checked by:* review. (CLAUDE.md: "Partner keyboards are bought")

**The G board is the one in the gorilla.** A keyboard a person owns sits on their desk and skins the live keyboard; the gorilla always holds the G board. *Why:* it is the one that looks right there. *Checked by:* the art gates. (CLAUDE.md: "Keyboards are owned, not worn")

**One black button on a page.** The filled button is the one thing a page asks for. Every other action is quiet, and an underlined link that stands alone as an action is a quiet button. A window over a page keeps its own. *Why:* four heavy buttons ask for four things at once, and a person has to read them all to choose. *Checked by:* `npm run one-button-signed` for the pages of a person signed in, and `npm run one-button`, with a list of the pages still to be mended that only shrinks. (CLAUDE.md: "One black button on a page")

**Text is never cut off.** No ellipsis or clipping on words a person reads; a long name or label wraps onto another line. Only text a person typed into a field may scroll inside it. *Why:* a word you cannot read is a word the site did not say. *Checked by:* `npm run no-cut`. (CLAUDE.md: "Text is never cut off")

**The fewer words on a page, the better.** Take a sentence out where the page is clear without it, or draw it. Say the same thing in the same words everywhere, so that one translation serves many places. Never build a sentence from pieces: a line with a number in it is one line with a place for the number. Moving a sentence behind an information button makes a page calmer, but it saves a translator nothing. Names a screen reader needs, what an error says to do next, and what a page says about privacy, giving, coins, or deleting stay. *Why:* the site is to be read in other languages, and every sentence is one more to translate and keep true ([plans/languages.md](../plans/languages.md)). *Checked by:* `npm run calm`, which holds a ceiling of words for each page. (CLAUDE.md: "The fewer words on a page, the better")

**One way to reach the owner.** The contact form, and live chat while the founder is online. No email address on the site, ever. *Why:* one place to answer keeps the answers kept. *Checked by:* `npm run contact`. (CLAUDE.md: "The contact form and live")

**Everything the project made is in the public domain.** The code, the words, the name and the pictures are CC0; what came from others keeps its license. Speak only to GuerillaType's own features and what they do. *Why:* the owner's wish, and the clearest way to let anyone build on the work. *Checked by:* `npm run licenses`, `npm run public-clean`. (CLAUDE.md: "Open to contributors")

**Games have a little more room.** Their sounds start on, low, with a switch on every start screen. A stage is painted in full color, with its own light and weather, to the standard in `plans/games-art.md`. The words, plates, and marks that lie over it keep to five colors, each 3 to 1 or better on its ground. The mascot may act in Keep the Fire, and the player's own gorilla in the redrawn games: Typing Race, Typing Golf, Boss Battle, Boss raid, Tug of War, Skyline Guard, Star Shooter, Catch the Word, Punctuation Storm, and Ciphers. The bridge in a class's lesson on the big screen is a stage too, where the gorilla walks along the keys and nothing makes a sound. A camp's picture may use about a dozen flat colors, with its people sitting in it, still, and a head turned to face the fire. *Why:* a hit you can hear and a fire with some warmth are half of a game, while everything around the stage stays quiet. *Checked by:* `npm run games`, `npm run class-lesson`, and review. (CLAUDE.md: "In games, sounds start on")

**A picture story is a picture book.** Its drawing may use about a dozen flat colors of its own in each theme. It may have a few low sounds, which start on, with a switch on the story's page. The gorilla stands on the first page and the last, and nowhere between. Nothing in the picture moves unless a word caused it. *Why:* a tale needs a sky and a dusk, which five colors cannot give, and the picture should tell the story and never pull the eye from the next word. *Checked by:* `npm run picture-story`, and review. (CLAUDE.md: "A picture story (`/picture-stories/`)")

**The foot of the page is a camp.** The footer is a scene drawn in full light, to the standard of the Fireworks game's places (the owner, December 23, 2026): its colors blend by the hour, with a glow and a haze, where a camp's own picture keeps to about a dozen flat colors. It may move without end while it is in view. With motion off, by the switch or the device, and on a device that falls behind, it is the same scene, still. What would move in life moves, the leaves, the flag, the water, and the smoke, each in a slow time of its own and by the day's wind, and the fire's light never flashes. The gorilla lives there. He is the person's own character, in what their picture wears but its frame, in a child's place too; for somebody who has chosen none he is the logo's. Once they have made a body, he stands there in it, in their own build, coat, and stance. He breathes and blinks, slow and small. He may nod as the day's line is typed and wink when it is done, and at night moonlight and firelight edge him, while his ink and paper follow the theme. The date chooses the weather, and nothing calls it the weather outside. *Why:* the owner found the old footer underwhelming, and the end of a page is where a person has time to look. Nothing of it is loaded until it is near, so it takes nothing from the typing. *Checked by:* `npm run footer`. (CLAUDE.md: "The footer is a camp")

**A subject teaches and never advises.** A unit is drawn and sounded as a picture story is, without the gorilla. Every sentence, term, and question names its sources, which are pages of public bodies (for Writing well, one old book in the public domain), and somebody who did not write the unit reads all of it against them before it ships. The page shows the day. *Why:* a person learning a thing for the first time cannot tell when it is wrong. *Checked by:* `npm run courses`. (CLAUDE.md: "A picture story")

**The word filter stops at literature.** It cleans word lists, lessons, drills and games, and never touches public-domain books, quotes, poems or a person's own texts. *Why:* a filter has no business rewriting Dickens or your own words. *Checked by:* `npm run word-filter`. (CLAUDE.md: "The word filter applies")

**Some things are never public.** The owner's desk, internal figures and the owner's notes stay off the public site and out of the repository. Please do not propose adding them.

## Open to a better idea

**Calm pages.** Each page is measured against a standard (`plans/quiet.md`) and has a ceiling for each measure in `scripts/lib/calm/ceilings/`. A ceiling only goes down. If your change needs a page to grow, say in your pull request what you added and why; the maintainer decides. *Checked by:* `npm run calm`.

**The voice.** Plain words, short sentences, active voice, American spelling, no em or en dashes in the site's own words, and one word for one thing (`plans/copy.md`). The words of the glossary can be argued. *Checked by:* `npm run voice`.

**Ids that people link to are kept.** An id on Settings or a heading in the guide is never lost without an alias. *Checked by:* `npm run anchors`.

**Every change a visitor would notice has a line in What's new.** *Checked by:* `npm run changelog`.

**A browser that used the site keeps working after a release.** *Checked by:* `npm run upgrade` and `npm run handover`.

**How each gate measures.** A gate that seems wrong can be argued in an issue. A gate is never weakened in a pull request to make that pull request pass.

## How the decisions changed

The rules above are how things stand. These are the ones that replaced an earlier rule, and when.

- **November 14, 2026.** A drawing that shows something, such as a stretch or the mascot, is a picture and not an icon, so it is allowed.
- **November 15, 2026.** The roadmap and What's new became public pages.
- **November 22, 2026.** Before a push, only the gates the change needs are run.
- **November 23, 2026.** Everything starts on, with a switch for each. Until then nothing was public by default.
- **November 24, 2026.** The beret, until then kept for the owner, joined the shop as a Unique item at 400 coins.
- **November 28, 2026.** Keyboards moved from the gorilla's body to the person's desk, and keyboard makers may partner with the site.
- **November 29, 2026.** Text is never cut off.
- **December 1, 2026.** Avatars and the things in a person's quarters may take any color. Until then an avatar's ink and paper followed the viewer's theme, as the mascot's still do.
- **December 8 and 9, 2026.** The contact form and live chat became the only ways to reach the owner. The privacy page names the model provider behind Ask the guide.
- **December 10, 2026.** One gift link and one campaign a year. Until then the rule was no payments of any kind. The campaign's banner is the one thing without a switch. The privacy page names the browsers' speech services.
- **December 13 and 16, 2026.** The comparison pages may name what they compare, and they are in the site map.
- **December 13 and 25, 2026.** "Any color a person chooses" became "any color the site offers": the bandana's eight are free, and a further color is an item sold for GuerillaCoin, which colors the bandana, the cloth of a hat, and a scarf.
- **December 20, 2026.** Everything the project made is in the public domain, its name included, and anyone may contribute.
- **December 22, 2026.** The owner's GitHub account name may stand in the files. Coins from a trade arrive at once; before, they waited three days.
- **December 22, 2026.** Games. Their sounds start on, low, in games only, with a switch on every start screen; until then game sound was off. A game's stage may keep a ground of its own in both themes, with up to five colors kept in that game's stylesheet, each 3 to 1 or better on its ground, while everything around the stage follows the theme. The mascot may act in a game's stage, at first only in Keep the Fire, never over the text and never with reduced motion. A start screen carries one rule line of at most 14 words and, where a game has a pace, one stepper for it, and its ceilings rise once by that much (`plans/games.md`, section 9).
- **December 22, 2026.** A gift between friends is allowed, sent openly or secretly. A wishlist shows on a person's public page to begin with, with a switch.
- **December 23, 2026.** Classes. The bridge that a class builds in its lesson on the big screen may be a stage of its own, with a ground in each theme and up to five colors, and the gorilla may walk along it. A class is quiet: the lesson makes no sound (`plans/groups.md`).
- **December 23, 2026.** Keep the Fire's ground. The owner set the limit of five colors aside for this game's ground ("do not limit this based on any rules i have made") and named the Fireworks game's art as the standard for it. The clearing is painted in full color, lit by its fire, seen from high up at a slant. The five kept colors remain for what lies over it: the words, their plates and the marks of the game. The keeper is the player's own gorilla in what it wears, and with motion off it stands still by the fire (`plans/keep-the-fire.md`, sections 31c, 31d and 33).
- **December 23, 2026.** Camps. The picture of a camp may use about a dozen flat colors in each theme, where a stage has five. Its people sit by the fire as still pictures, and a head may be turned to face it. A camp's name stays the site's (`plans/groups.md`).
- **December 23, 2026.** Picture stories. The drawing of a story may use about a dozen flat colors in each theme, a story may have a few low sounds with a switch, though it is not a game, and the gorilla may stand on its first page and its last. Until then a stage had five colors, sounds were for games, and the mascot acted only in Keep the Fire (`plans/stories-and-courses.md`, decision 6).
- **December 23, 2026.** A child's place on a shared computer. For a child alone, three rules bend: some features are left out (boards, strangers, friends, chat, sharing, answers from a model, and giving), the yearly campaign does not show, and the lock on the adult's own place has no switch while a child's place is there. The account service is told nothing of the child (`plans/groups.md`, `plans/families.md`).
- **December 23, 2026.** The footer. The owner chose the camp and approved its plan "entirely". Five rules bend there and nowhere else: a scene in full light, where a camp's picture has about a dozen flat colors and the art standard allows no gradient over a whole form; motion that goes on while the scene is in view, where nothing in the interface loops; the gorilla nodding and winking, where he acted in one game and on the bridge of a class's lesson; an edge of moonlight and firelight on him at night; and one rise in the calm ceilings (`plans/footer.md`, C1 to C5).
- **December 23, 2026.** One black button on a page. Until then a page could have several of equal weight (`plans/plain-to-seen.md`).
- **December 23, 2026.** The fewer words on a page, the better, so that the site is easier to put into other languages. Until then a page was kept calm for its own sake.
- **December 23, 2026.** Every game's stage. The owner asked for the art, motion, and sound of Fireworks and Keep the Fire in every other game as well. The limit of five colors now holds only for what lies over a stage. The standard is `plans/games-art.md`.
- **December 26, 2026.** A lesson's place in First keys. The coordinating session, deciding in the owner's place at the owner's word of December 24 ("make all decisions for me"), chose that a lesson's place there counts as a stage: it is painted in full light, as the camp at the foot of the page is, and not held to a picture story's dozen flat colors. The flat drawing stays for a device that falls behind and for print. The boards showed the same place both ways (`plans/young-children.md`).
- **December 24, 2026.** The footer's camp. The owner asked "is it animated nicely?", then said "yes and make sure things like the flag is also animated with motion", and to the gorilla's breathing and blinking, "yes definitely". Until then he only nodded and winked, and most of the camp stood still.
- **December 24, 2026.** The mascot in games. The owner approved the redrawn games as they stand, and with them that the player's own gorilla acts there: it drives, plays golf, and has its part in the others. Until then the mascot acted only in Keep the Fire. It still never acts over the text or with reduced motion.
- **December 24, 2026.** People of the public record. The owner was asked whether a story of the people who went into space may name them, and said "Yes". Off the Earth names them in its own files, and in the guide's part about it. Until then no person was named but the authors of public-domain works and those a fact is about (`plans/off-the-earth.md`).
- **December 25, 2026.** The person's own character at the camp. The owner saw the camp's bare gorilla under a picture in a hat, and said "the gorilla should reflect the users profile with what it's wearing its type etc." A child's own character sits there too, in what it wears, where a child's place had shown no beret: it comes from that computer alone, and nobody else sees it.
- **December 26, 2026.** The person's own body at the camp. The owner was shown two ways, standing in the person's stance and seated by the fire, and took the recommendation: he stands, since that shows the stance and the board. Somebody who has made no body keeps the mark's walking gorilla.
