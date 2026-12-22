# GuerillaType style guide

Private: kept in notes/, never published (the owner's answer I9, November 24, 2026, and the owner's decision of October 8, 2026 to keep the style guide off the site). This page is the guide's first part, the principles and where each rule lives. The rest, built from the site's real CSS with its own command and never deployed, is planned in plans/design-system.md, phase 6.

## The principles

1. **One idea a screen.** A page opens on the one thing most people came for, in large type; the rest is below, smaller. Nothing is removed to make a page quiet: every link and setting stays, one level in if it must (plans/apple-sitewide.md).
2. **Quiet.** No chips. A segmented control picks one of up to three short choices; a pop-up button (a name and a chevron) opens a list for more. Plain text links, no boxes or arrows unless something opens. Each page measured by `npm run calm` against its ceiling (plans/quiet.md).
3. **One line a label.** Every label, name, button and row sits on one line at 360 px and up, cut with an ellipsis if it must. Only prose wraps (notes/working-method.md, "Designs and the Apple rules"; the owner, November 28, 2026).
4. **Exact.** Every value from a token in src/assets/css/partials/tokens.css. Numbers in tabular figures wherever they line up.
5. **Readable.** Body text at 16 px or more; nothing a person must read under 12 px (proposed November 28: Apple's scale, 11 px only for ticks and counts; see the Look and Access design). The browser's text size scales everything.
6. **The same in every theme.** Each color is a token with a light and a dark value; a picture's fixed colors are only the ones the owner has named (the bandana, the orangutan's hair, the beret, the coin's brass).
7. **Shown, not explained.** No line explains a link: its name does. A count is computed from data or left out. A chart with no data is not shown.
8. **A look is drawn first.** A change to the look is a design page for the owner before it is built (the owner, November 28, 2026).

## Where each rule lives

| Part | Source |
|---|---|
| Tokens: color, type, space, radius, motion, layers | src/assets/css/partials/tokens.css, src/_data/themes.js |
| Components and their states | plans/design-system.md, phase 3; src/_includes/partials/ |
| Type scale | tokens.css (`--fs-*`) |
| Icons: Lucide only, one stroke, one meaning each | plans/icons.md; src/assets/img/icons/ |
| Pictures: the mascot, characters, items, flags, the coin, badges | art/ (the vector style: art/vector-best/), plans/boards.md, Characters |
| The coin: the drawing, never the word, beside every amount | art/depot/items/coin.svg, `depotArt.coin(size)` |
| Voice, typography, glossary | plans/copy.md; `npm run voice` |
| Accessibility: focus, 44 px targets, motion, contrast, screen readers | plans/accessibility.md; notes/ (the hand tests) |
| Page layout, menus, the bottom bar | plans/apple-sitewide.md, plans/navigation.md |
| The calm standard and each page's ceiling | plans/quiet.md, scripts/lib/calm/ceilings/ |
| Brand: the mark, clear space, sizes, seasonal logos | the owner's answers E1 to E6 (notes/decisions-2026-11-24.md) |

## Do and don't, from this week

- Do: a pop-up button "Timed ▾" for a choice among eleven kinds. Don't: a row of eleven chips.
- Do: "Everything in Practice" as one last row to a section's page. Don't: every link of a section in its header menu.
- Do: the coin drawing and "+50 for today's mission". Don't: "+50 GuerillaCoin".
- Do: hide a chart with nothing to show. Don't: an empty frame with "Today's runs show here tomorrow."
- Do: one centered block for the new letter, every letter in even rows. Don't: a title at the edge, notes indented, a strip at the left.
