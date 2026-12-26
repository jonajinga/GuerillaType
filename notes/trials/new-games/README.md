# Trials of the new games

Playable pages for `plans/new-games.md`. None of this is site code, and none of it is in the build. Each trial is one page of four files: `<name>.html`, `<name>.js`, `kit.js`, and `kit.css`.

Serve this folder (`python3 -m http.server 8770 -d notes/trials/new-games`) and open `<name>.html`. `?pace=60` sets the pace, and `?sound=off` starts with no sound.

## What every trial keeps

- **The typing is the play.** Real keys, real scoring, a round with an end, and a card that says what happened.
- **A place, painted:** a far, a middle, and a near; an hour; one source of light; something small alive in it. One hour in the light theme and another in the dark. Canvas only, drawn from numbers, no pictures loaded.
- **The words come first.** They sit on plates, 4.5 to 1, and nothing passes over the word being typed. The words, plates, and marks over the stage keep to five colors.
- **Low sound, on at the start, with the switch in the head.** A sound is never the only sign of anything.
- **With motion off,** nothing drifts or shakes; what must move to be played moves plainly.
- **Never by color alone:** a side, a state, or a kind has a shape or a word as well.
- **It reads at 390 px,** and nothing is cut off. It plays from a keyboard and from the keyboard on the page, which stands in for the site's own.
- **Nothing flashes** more than twice in a second.
- **Whoever the page plays is called so:** "Pacer, run by the page" or "Crew, run by the page".
- `window.__demo` holds `state` ("start", "play", or "end") and `next()`, the keys a scripted player should type next, so that a trial can be played by a script at 25, 60, and 120 wpm.
- No other game, site, person, or business is named or alluded to. Every line and drawing is new.
