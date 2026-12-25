# The site's keyboard on phones and tablets

December 25, 2026. The owner: "I wonder if we should build our own keyboard on screen for mobile for some of these games? We can't seem to get rid of the mobile keyboards arrows and check mark"; "With our site keyboard we could actually offer all of the different keyboard layouts as well right?"; and "Yes make the sites keyboard the one that comes up first on all games and other modes as well, make sure our keyboard(s) are world class/best in class. The sky's the limit. And yes to the layout button."

The keyboard has been in the site since November 2, 2026, off by default. This plan makes it good enough to come up first.

## 1. How it types

1. **A key types as the finger lands.** A phone's own waits for the finger to lift, so that a slide can correct the letter. Landing is faster, and it settles two thumbs that overlap: the letters come in the order the fingers came. A slide after landing neither adds a letter nor takes one back, as on a real keyboard.
2. **A long press slows nothing.** A key waits to see whether it is held only when the text's next letter is one of its accents. In Zen, which has no text, it types at once and the accent takes the letter's place.
3. **Each touch goes to the nearest key.** The gaps, the ends of a short row, and the strip under the space bar all belong to a key.
4. **It never helps.** The keyboard knows the text's next letter, and must not use it to decide which key was meant. That would make every speed and every accuracy a little untrue.
5. **The keys stay in the page.** Shift writes new letters on them. A set of symbols takes the letters' place, and the set it replaces stays, out of sight, until no finger is down, since a browser stops telling of a finger whose key was taken away.
6. **Nothing is measured at a tap.** Where the keys are is read once, when they are drawn. Only a key's place moves over time; a fading color was paid for by the next letter.

`engine/touch-keys.js` holds the rules, with no page in it; `engine/virtual-keyboard.js` draws the keys; `engine/keyboard-layers.js` says which keys a layout has; `keyboards/touch-choice.js` says where the keyboard comes up; `keyboards/tapped.js` puts the person's build on it.

## 2. Where it comes up

- `mobileKeyboard` is "auto", "on", or "off", kept on the device. The false in older profiles was a default and reads as "auto".
- Under "auto", a touch screen starts with it in the places in `FIRST`. The first release has the games. The test, lessons, books, stories, and races follow in the second (the owner, December 25, 2026: "yes, bring it up first in the other modes too").
- Close writes "off". In a game the way back is on the start screen and in the pause menu. The test needs one in sight before it joins `FIRST`.
- A device set as having a real keyboard starts without it, and one whose joined keyboard types a key puts it away for the visit, until the page is tapped.
- A text that no layout here can type, or that puts more than eight letters under one key, keeps the device's own. Chinese, Japanese, Korean, Thai, Hindi, and Vietnamese are among them.
- Search, forms, and every other field keep the device's keyboard.

## 3. Fair numbers

Nothing changes for bests and boards. A run already knows whether it was typed by touch, and speed is tracked apart for touch and for a keyboard. A note of which touch keyboard typed a run would let Stats compare the two. It is not built, and the owner is to be asked first.

## 3a. The size, and the person's own keyboard

The owner asked on the same day for keys close to those of their own phone, and that the keyboard a person builds on the workbench be the one they tap, with the artisan key on Enter. A row is 54 px on a phone held upright, a cap 43 px tall and 6 px from the next, and a letter 24 px at a light weight. `CANNOT` in `scripts/check-touch-keyboard.mjs` names what the workbench offers that has no place here: the form, the shift marks, the cable, the wrist rest, the mat, and the typewriter's carriage. The gate goes through every other choice.

## 4. What a browser does not allow

- An iPhone's Safari gives a page no vibration. Android has it, through the switch in Settings.
- iOS may hold back a touch at the very edge of the screen for its swipe. How much that costs Q, A, and P is to be judged on a real iPhone.

## 5. To come

- First paint for the test: the keys drawn, and taps kept, before the page's script has loaded.
- Learning how far a person's thumbs land from the middle of the keys, on the device only, and moving the borders by it. It would learn from where touches land, never from the text.
