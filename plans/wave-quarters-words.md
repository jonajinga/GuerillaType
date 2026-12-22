# Words for the Quarters wave and the keyboards

The names, labels and messages the Quarters wave (plans/wave-quarters.md) and the keyboards (plans/keyboards.md) put on the site, and a draft What's new entry for each release, written December 5, 2026. They follow plans/copy.md: plain words in the manner of Strunk and White, American spelling, no em or en dashes, sentence case, the serial comma, "test" or "run" (never "session"), "cursor" (never "caret"), "stats", and "delete" only for what is gone for good. Pages speak as the owner ("I"); buttons, labels and messages have no speaker. Every sentence must be true in both builds; a line that only the build with accounts can show is marked **(accounts)** and sits inside `{% if site.accounts.enabled -%}` when it ships.

These are drafts. Each release checks its words with `npm run voice` and changes a word in the same commit as any gate that pins it.

## Names

### Rooms

| Id | Name | Comes with |
|---|---|---|
| main | Main room | every step |
| bunk | Bunk room | the Hut |
| study | Study | the Bungalow |
| workshop | Workshop | the Lodge |
| hall | Trophy hall | Field headquarters |
| deck | Deck | bought at Field headquarters |
| cellar | Cellar | bought at Field headquarters |

### Pet names

Chosen from this list, never typed (answer 4). Short, friendly, plain, and fit for any pet; no real person's name and nothing that could be a brand. The list is checked by the word filter and `voice` when it ships (src/_data/pet-names.js).

Acorn, Anchor, Apple, Biscuit, Bramble, Breeze, Brick, Button, Cedar, Clover, Cocoa, Comet, Cricket, Daisy, Dusty, Ember, Fig, Flint, Ginger, Gravel, Hazel, Honey, Juniper, Kettle, Lark, Maple, Marble, Mocha, Moss, Nutmeg, Oat, Olive, Pebble, Pepper, Pickle, Pine, Plum, Puddle, Rocket, Rusty, Saffron, Scout, Sprout, Sunny, Taffy, Thistle, Tumble, Waffle, Willow, Ziggy.

### Builds of a keyboard

A build's name comes from a list, as a pet's does: Field olive, Night watch, Desert dawn, River stone, Pine ridge, Harbor blue, Ember glow, Quiet hours, Snow line, Copper trail, Moss bank, First light.

## Labels

### Your quarters

| Where | Label |
|---|---|
| The view's buttons | Turn left, Turn right, Go outside, Go inside, Show the whole house, Show one room, Show the cellar |
| The rooms list | each room's name, from the table above |
| The gorilla's menu | Moves: Wave, Cheer, Dance, Stretch, Sit on the floor |
| Things | Things (a list of what the gorilla can use in this room) |
| The pet's menu | Pet, Throw the ball, Call, Send to bed, Fill the bowls, Tricks |
| A switch on a thing | On (in the item sheet); the room says "Desk lamp, on" |
| The life switch | Life of its own |
| A photo | Save a photo |
| Edit | Edit, Done, Undo, Redo, Turn, Put away, Put back the suggestions |
| A thing that does not fit | "There is no room for the desk here. Try another spot or turn it." |
| Put back the suggestions, confirm | "Put every thing back where it started? Things you placed move back too." Buttons: Put back, Cancel |
| Describe the room | "Main room. A desk under the window with your keyboard and a radio, on. A bookcase on the left wall. Your dog is asleep on its bed. It is evening." (built from the room, each thing once) |

### The first pet

Title: "Choose your first pet". Line: "It is yours to keep, free. You can add others later." Buttons: each pet's name. After: "Name your pet" with the list, and Choose.

### Visits (accounts)

| Where | Words |
|---|---|
| The public page's row | Visit |
| Stickers | Nice room, Great shelf, Race me, Keep it up |
| After a sticker | "Sticker left. You can leave one a day." |
| Knock | Knock |
| After a knock | "You knocked. They will see it in their Inbox." |
| A knock already today | "You already knocked today." |
| The owner's limit reached | "They have had all the knocks they take today. Try tomorrow." |
| The Inbox notice | "Quiet Falcon knocked on your door." (the visitor's handle) |
| Settings, Your public page | Let people visit my quarters; Let visitors leave stickers |
| Settings, Inbox | Knocks on your door |

### The workbench

| Where | Words |
|---|---|
| Title | Workbench |
| Information window | "Build a keyboard, then type on it. The teaching aids, Calm or Effects, reduced motion and volume are in Settings." |
| Buttons | Type on it, Share |
| Rows | Form, Case, Keycaps, Legends, Switches and sound, Lights, Settings keys, Extras |
| A legend color that is too faint | "That color is too faint on these keycaps, so the legend is drawn in near black." |
| Trying a part | "Trying it. Not yours yet." |
| Settings, Keyboard | Build your keyboard; While typing a test: Calm, Effects; Mistakes on the keys; Home row bumps; Finger zones; Fade the legends as you learn; Blank keycaps; Hide the keyboard while typing |
| Settings, Sound | Your keyboard (a choice among the key sounds) |
| Settings, footnote under Lights | "Calm keeps the lights steady while you type. Nothing flashes more than three times a second." |

### The privacy page (each in the page's own voice)

- "Your quarters are kept in this browser. With an account, they are kept the same on every device you sign in on."
- **(accounts)** "If you leave Let people visit my quarters on, anyone who opens your public page can see your rooms, your yard, your pet and your keyboard. Turn it off on Your public page in Settings."
- **(accounts)** "When someone knocks or leaves a sticker, I keep their account and the day, nothing more. Turn off Knocks on your door in Settings, Inbox."
- **(accounts)** "Show my keyboard puts your keyboard on your public page. Turn it off in Settings."

## What's new, drafted

Each entry is a file `src/changelog/release-<number>.md` with the next `order` when it ships. Dates are left for the day it ships.

### WQ1. Wallpaper and flooring

```
title: "Walls and floors for your quarters"
labels: [profiles]
- New: Eight wallpapers and six floors are in the Supply Depot, for your quarters.
```

### WQ2. The room shows your practice, I

```
title: "Your quarters keep your days"
labels: [profiles]
- New: A calendar on the wall of your quarters marks the days you practiced this month.
- New: From the Bungalow up, today's mission is pinned above your desk and ticked as you go.
```

### WQ3. The room shows your practice, II

```
title: "Your bests on the shelf"
labels: [profiles, library]
- New: From the Hut up, your best speed for each kind of test stands on the trophy shelf, in the places your trophies leave free.
- New: A ribbon marks your place in the book you are reading, and the library shelf has a link that opens it there.
```

### WQ4. One sheet for every thing

```
title: "One sheet for every thing"
labels: [profiles]
- Better: A thing opens the same sheet everywhere: in the Supply Depot, Your cache, the Trading Post and Your quarters.
- Better: The Supply Depot and Your cache open on a switch: You or Quarters.
```

### WQ5. Your cache holds quarters things

```
title: "Quarters things in Your cache"
labels: [profiles]
- New: Your cache lists every quarters thing you own and where it is, with Place it and Put away.
- New: Bought quarters things can be sold back for half their price.
{% if site.accounts.enabled -%}
- New: You can list quarters things on the Trading Post.
{%- endif %}
```

### WQ6 and WQ7. Keyboards

```
title: "Keyboards of your own"
labels: [profiles, typing-test, stats]
- New: Keyboards are in the Supply Depot: thirty-seven, with their cases, keycaps and cables.
- New: Your keyboard sits on the desk in your quarters.
{% if site.accounts.enabled -%}
- New: It shows on your public page, unless you turn Show my keyboard off.
{%- endif %}
- New: It is drawn under the typing text and in the key map in Stats, in the layout you type on.
```

(The count is computed from the data when it ships, as the rules require.)

### WQ9. Pets

```
title: "A pet for your quarters"
labels: [profiles]
- New: When you build the Hut, you choose a first pet, free: a dog, a cat, a tortoise, a gecko or a fish.
- New: More pets are in the Supply Depot, and three are earned.
- New: Your pet sleeps at night and wakes in the day, in a bed you choose.
```

### WQ10. The new view

```
title: "Your quarters, room by room"
labels: [profiles, accessibility]
- New: Your quarters are drawn anew: you can turn the view, step inside, and walk from room to room.
- New: Each step adds a room: a bunk room, a study, a workshop and a trophy hall.
- New: Describe the room reads out what is in each room.
```

### WQ11. Free placement

```
title: "Put things anywhere"
labels: [profiles, accessibility]
- New: Edit lets you move, turn and put away any thing, on the floor, a wall or the ceiling, with undo.
- New: Lamps, the radio, the stove and other things have a switch; press one to turn it on.
- New: Everything can be placed with the keyboard alone.
```

### WQ12 to WQ17. Outsides

```
title: "The outside of the [kind] and the [kind]"
labels: [profiles]
- New: The [kind] and the [kind] are drawn anew outside, at every step, by day and by night.
- New: (first of these) You can dress the outside: walls, roof, trim, the door's color and a porch light.
- New: (first of these) The yard has its own spots for benches, lanterns and the rest.
```

### WQ18. The door

```
title: "The door"
labels: [profiles]
- New: The door opens as you step in and out, and knockers and bells are in the Supply Depot.
```

### WQ19 to WQ22. Your gorilla, and the other apes

```
title: "Your gorilla, at home"
labels: [profiles]
- New: Your gorilla lives in your quarters: it walks, sits at the desk, reads, stretches and sleeps.
- New: Press a spot and it walks there; press a thing and it uses it. A Moves menu has a wave, a cheer and a dance.
- New: It wears your gear and the coat color you choose.
- Better: With reduced motion it keeps still poses.
```

The orangutan, the chimpanzee and the mandrill follow with one line each: "- New: The orangutan lives in your quarters too, if it is your picture."

### WQ23 and WQ23a. Garments and gear

```
title: "Gloves, boots and capes"
labels: [profiles]
- New: Gloves, footwear, wrist things, belts and sashes, held things, and capes and cloaks are in the Supply Depot.
- New: What you wear shows in your quarters and in your picture.
```

### WQ24. Pets, II

```
title: "Your pet comes along"
labels: [profiles]
- New: Your pet follows you from room to room and greets you at the door.
- New: Pet it, throw a ball, call it or send it to bed. It learns tricks as you practice.
- New: Your gorilla fills its bowls.
```

### WQ25. The garden

```
title: "A garden that grows as you practice"
labels: [profiles]
- New: A garden bed in the yard grows with the minutes you practice.
- New: When you are away it rests, and it never dies.
- New: Seeds are in the Supply Depot.
```

### WQ26. The desk computer

```
title: "Type at the desk"
labels: [profiles, typing-test]
- New: Press the computer in your quarters to type a test there, in any mode. It counts like any other run.
- New: Your gorilla's fingers follow your keys.
- New: Three old machines are in the Supply Depot.
```

### WQ27. Visits (accounts)

```
title: "Visits"
labels: [profiles, friends]
accounts: true
- New: You can visit another person's quarters from their public page, and leave a sticker once a day.
- New: You can knock, and they see it in their Inbox.
- New: Turn visits, stickers and knocks off in Settings.
```

### WQ28 to WQ30. The Deck, the Cellar and the plot

```
title: "The Deck and the Cellar"
labels: [profiles]
- New: At Field headquarters you can build a deck and dig a cellar.
- New: (WQ30) A larger plot, with a path, a fence and a gate.
```

### K1 to K9. The keyboards

```
K1  title: "The keyboard shows your mistakes"   labels: [typing-test, accessibility]
- New: A missed key glows on the on-screen keyboard, and the key you meant is outlined.
- New: F and J have bumps, and finger zones can tint the keys.
- New: A setting to reduce motion on the site.

K2  title: "A keyboard that fades as you learn"   labels: [typing-test, lessons]
- New: The legends can fade as you learn each key, until you type on blank keys.
- New: The keyboard can hide while you type and come back on a mistake.
- New: After a run, the keyboard shows where you slowed or slipped.

K3  title: "The workbench"   labels: [typing-test, look-and-sound]
- New: Build your own on-screen keyboard at the workbench: its form, keycaps, legends, switches and lights.

K4  title: "Your keyboard's sound"   labels: [look-and-sound]
- New: Your keyboard has a sound of its own. Choose it under Sound.

K5  title: "Keyboard parts in the Supply Depot"   labels: [profiles, look-and-sound]
- New: Keycaps, cases, switch sounds, artisan keys, cables and desk mats are in the Supply Depot.

K6  title: "More lights"   labels: [look-and-sound, accessibility]
- New: Ripple, Wave, Breathing and Color cycle lights, a light under the case, and an Fn key for settings.
- Better: The keyboard stays calm while you type unless you turn on Effects.

K7  title: "Your keyboard on your page"   labels: [profiles, sharing]   accounts: true (the Play on your own page line, for the build without accounts, goes in a second entry if it ships then)
- New: Your public page shows your keyboard, and Play types out your best run on it.

K8  title: "Unique keyboards"   labels: [profiles]
- New: Three keyboards with something alive in them, and keyboards earned by your practice.
```

K9 (partner builds) adds no line of its own: a partner's keyboard appears in the Depot as any keyboard does, and What's new names no maker.
