# Support: one gift link, once a year

The owner decided this plan on November 29, 2026, and held it until the site's rules changed. On December 10, 2026 the owner changed the rules ("Change all four") and chose "Everything next December": build all of it now, switched off until the first campaign opens on Giving Tuesday 2027, November 30, 2027.

## The rules (CLAUDE.md, "Rules that never bend", December 10, 2026)

1. Free, with one gift link to Ko-fi. Giving buys, unlocks and marks nothing, and every feature stays there for everyone.
2. The repository does not talk about money, except that Ko-fi's name and the gift wording are allowed in the files that draw the support places (listed under "Files" below). `npm run public-clean` lets the name through in those files alone, never site-wide.
3. Every feature can be turned off, with one exception: the yearly campaign banner has no off switch, and shows only from Giving Tuesday to December 31.
4. Icons stay Lucide only: the heart beside the words, never an icon alone, and no Ko-fi logo.

One campaign a year, the same for everyone.

## The switch

`src/_data/support.js` holds the one switch: the Ko-fi address, which it reads from the build setting `GT_SUPPORT_ADDRESS` (unset until the owner sets it; since December 21, 2026, plans/open-source.md, OS6), and the first campaign's date (`FIRST_CAMPAIGN` in `src/assets/support/campaign.js`). Until the address is set and the build's date has reached November 30, 2027, nothing about giving is built: no page, no link, no line, no banner, no appeal, no script, no stylesheet, no sitemap or search entry, nothing on the privacy page or the desk. `/support/` is not reachable or listed while off. `npm run support` proves it by searching the whole built site.

The date is read when the site is built, so the first campaign needs a build on or after November 30, 2027: any push that day.

To switch it on: set `GT_SUPPORT_ADDRESS` on the Pages project to `https://ko-fi.com/<name>`. It is a build setting, never written in the repository, so a copy carries no one's gift link. A wrong address stops the build rather than send people somewhere unexpected.

Gates build it on with a made-up `GT_SUPPORT_ADDRESS` and with `GT_SUPPORT_TODAY`, which only gates set.

## What shows, once on

Ko-fi as plain links only: no widget, no script, no logo.

Always, signed in or out:
- `/support/`, the one page that explains it: a short letter in the owner's voice, signed "the maker of GuerillaType", then the ask for a small gift, "the price of a coffee", the button, and under it one line of small print: "Opens Ko-fi, an outside site, where you can give once or monthly. Every feature stays free for everyone." and "Or give a little each month". The usual questions are answered in the page's information box, "About giving".
- A Support row at the foot of your picture's menu, and Support in the footer.
- One line on About, Contact, the Guide and What's new, and on the home page: "GuerillaType is free, with no ads. Help it grow."
- The privacy page says the site sends nothing to Ko-fi.
- `/support/thanks/` thanks the giver and hides the banner on that device until next December (signed in, on every device, through the profile's sync). Ko-fi sends the site nothing, and giving marks no one.

The campaign, from Giving Tuesday to December 31 each year, by the visitor's own calendar, the same for everyone, opened and closed by the dates and from the owner's desk (By the dates, Open, Closed):
- The banner, from the first visit: "GuerillaType is free, with no ads and nothing for sale. Once a year I ask for help with the cost of building it. If you can, give on Ko-fi." Its one control besides Support is Close, which hides it for the rest of the day. The full message on a person's first page view of the day, one line on later views that day.
- Two wordings of the banner each campaign, chosen once per device; Support clicks are counted in total only, by the site's cookieless analytics, with the wording.
- The appeal, a full-page letter, twice a campaign on a device: the first visit after the campaign opens, and once from December 28 to 31. Give a coffee, Give monthly and Maybe later; one press closes it. Never while typing, never to someone who reached `/support/thanks/`.
- One Inbox letter per campaign for someone signed in, and one line at the foot of What's new.

## Words

Development costs, and nothing else. No amount raised, no goal, no count of givers, and no number about giving anywhere. Every word is in `src/assets/support/words.js`, one source for the pages, the banner, the appeal and the account service.

## Never

During a run; on the results card; on a typing page; pop-ups other than the twice-a-campaign appeal; sounds; marks on people who give; anything for sale; false urgency.

## Accessible

Words on every link; 44 px targets; the banner is a labeled region, announced politely, that takes no focus and covers nothing; Close works from the keyboard; the Ko-fi button tells a screen reader it opens an outside site; contrast in every theme; no motion with reduced motion; the appeal is a native dialog.

## Files

The files that draw the support places, and so the only ones where Ko-fi's name is allowed (`support` in `scripts/lib/public-clean-terms.json`):

- `src/_data/support.js`, the switch
- `src/assets/support/` (the words, the dates, the browser's script, the appeal and the page's styles)
- `src/support.njk`, `src/support-thanks.njk`, `src/support-banner-js.njk`, `src/_includes/partials/support-banner.njk`
- the privacy page as built (its words come from `words.js`)
- `CLAUDE.md` and this plan, which record the rule, and `scripts/check-support.mjs`, which checks it

The About page itself (`src/about.njk`, the owner's decision of December 13, 2026) shows the About line under its promises, with the heart beside the words, once the switch is on. Other files only read the switch and the words: the menu and footer row (`src/_data/navigation.js`), the lines on About, the Guide, Contact and What's new, the account service's routes, and the desk.

## Gate

`npm run support` (scripts/check-support.mjs), in both builds and in `release-check`: while switched off, nothing about giving appears anywhere in the built site; with a test address and a date inside the campaign, every placement links to `/support/`, there is no Ko-fi script anywhere, nothing shows on a typing page or the results card, no number about giving appears, Close hides the banner for the day, the appeal follows its rules, and the typing pages' calm is measured with the banner hidden.
