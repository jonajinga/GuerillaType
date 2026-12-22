# Gifts, a wishlist, and Secret Santa, drawn before they are built

Drawings only. This branch is never merged. Each screen is at 390 and 1440 px, light and dark, drawn with the site's own styles and art; the codenames are made up.

This is the second drawing, after the owner's answer of December 22, 2026: fewer words, buttons in place of underlined words, and a Secret Santa.

## One card everywhere

A card holds the picture, the name, the price with the coins left, and its buttons: one main button and the rest quiet, two to a row, each with its icon. Before a press that cannot be undone there is one short line. Everything else (where a thing goes, when it was bought, who counts as a friend, the limits) is behind the i button beside the close button; `give-8` shows one opened.

Words on each card, before and after:

| Screen | Before | After |
|---|---|---|
| A thing you own | 28 | 15 |
| Choose a friend | 39 | 15 |
| Give it? | 36 | 19 |
| Buy it for a friend? | 42 | 23 |
| The friend's inbox | 38 | 20 |
| What can reach you | 36 | 20 |
| Finished | 42 | 30 |
| A thing in the Shop | 38 | 17 |
| Your wishlist | 93 | 29 |
| A thing on your wishlist | 31 | 19 |
| An empty wishlist | 17 | 9 |
| A friend's page | 47 | 31 |
| Told that one is listed | 24 | 16 |

## The screens

- `give-1` to `give-8`: from Your items, choose a friend, asked once, buy for a friend, the friend's inbox, the switch, Finished, and what the i opens.
- `card-1` to `card-7`: the cards the site has now, in the same form: the Shop, the Shop when coins are short, a thing worn, a thing earned, a listing in Trades, your own listing, an offer.
- `wish-1` to `wish-6`: your list, a thing on it, an empty list, what a friend sees, what a stranger sees, told that one is listed.
- `secret-1` to `secret-7`: a present sent without a name, how it arrives, how it opens, opened, one guess, guessed right, and the giver's own card with Show my name. `secret-3-it-opens-moving-light.webp` and `-dark.webp` move; for a person who asks for less motion the present is simply open, as in the fourth frame.
- `exchange-1` to `exchange-9`: start, invite, an invitation, the person you give to, waiting, everything opens, leaving, someone left, nothing chosen.

## How a secret present works

Any gift can be sent secretly. The friend sees a present from a secret friend. They have one guess, from their own friends; a right guess shows the name, and a wrong one shows nothing. The giver can show their name at any time. The account service always knows who gave it, so blocks, limits and the switch hold as for any gift.

## How an exchange works

It is Secret Santa in December and Gift exchange the rest of the year (`exchange-1b`).

- One person invites 3 to 20 friends and sets the most to spend and the day it opens. At least 3 people must be in.
- Joining sets that many coins aside. What is not spent comes back on the day.
- The service draws the names in one circle, so nobody has themselves and no two people simply trade presents.
- Each person sees their person's wishlist, and can give from it, from the Shop, or from their own items, up to the most to spend.
- Presents wait, wrapped, and all open at once on the day. Who gave what is shown then.
- Someone leaves: whoever gave to them now gives to the person they would have given to. Presents not yet opened and coins set aside go back to their owners. Below 3 people it is called off, and everything goes back.
- Someone blocks another: the two are never drawn for each other, and a block made later moves the pair in the same way. Nobody is told why.
- Someone chooses nothing: on the day, the first thing on their person's wishlist within the amount is bought from the coins set aside, or a thing from the Shop that the person does not have. Nobody is left without a present.
- No free text anywhere: only the short list of notes.
