# Films of the site

The scripts that film the introduction video and the fifteen short films, with their captions and the words for their posts. Nothing here is served, and no video file is kept in the repository.

Every film is recorded from a local build of the real site, with made-up runs and generated codenames only. The captions carry the whole story, so a film works without sound. There is no music.

## The rules the films keep

- Film a local build. Never film or load the live site.
- Made-up runs and generated codenames only, never a real person's.
- No figure about other people on screen: no count of who is online, no board, no site total. `lib.cjs` blocks those requests while it records.
- Captions follow `plans/copy.md`: plain words, no counts that could go stale, no other site named.
- A film shows only what works today. A film of something under repair is made, and held until the repair is live.
- Video files stay out of the repository.

## What you need

- Node 22 and the repository's own packages (`npm ci` at the root and in `workers/api`).
- Chromium for Playwright. Set `GT_CHROMIUM_PATH` if it is not the one Playwright installs.
- `ffmpeg` and Python 3.
- The Inter and JetBrains Mono typefaces installed on the machine, for the captions and cards.

Everything is written to the folder named in `GT_FILMS_OUT`, or to `gt-films` in the system's temporary folder.

## Filming

Build the site with accounts on and the gates' made-up identity, then serve it:

```sh
GT_ACCOUNTS=1 OG_SKIP=1 GT_UMAMI_ID=00000000-0000-4000-8000-000000000000 GT_OWNER_HANDLE=AmberHeron101 GT_API_ORIGIN=http://localhost:8787 npx @11ty/eleventy
npm run serve
```

In a second terminal, start the account service on this machine. Only the race scene needs it:

```sh
art/films/start-api.sh
```

Record the takes, once for each shape. `wide` is 1920 by 1080 and `tall` is 1080 by 1920, filmed on the phone layout.

```sh
cd art/films
export NODE_PATH=../../node_modules
node scenes.cjs wide && node race.cjs wide      # the introduction's scenes, and the race
node shorts.cjs wide                             # the short films
node games.cjs wide star,catch,golf 100          # the three games, filmed far into a game
node keyboards.cjs wide                          # the keyboards
```

Then the same four lines with `tall`.

## Putting a film together

```sh
node overlays.cjs                                # the introduction's captions and cards
python3 compose.py wide share                    # or tall; or announce, which adds the license scene
python3 films.py captions
node overlays.cjs "$GT_FILMS_OUT/captions-shorts.json" overlays-shorts
python3 films.py build wide                      # every short film; name some to build only those
```

Each film comes out as an MP4 (H.264, 30 frames a second, a silent sound track), a cover still, and a caption file in the SubRip form.

Before a film is shown to anyone, look at its frames. `check.py` and `check_shorts.py` lay frames from every scene on one sheet:

```sh
python3 check.py wide share
python3 check_shorts.py tall book themes
```

## Where things are

- `lib.cjs`: the recorder. It opens the browser at the film's size, saves every frame with its time, types the text the page asks for at a person's pace, and signs in a made-up account.
- `scenes.cjs`, `race.cjs`: the takes for the introduction.
- `shorts.cjs`, `games.cjs`: the takes for the short films.
- `captions.json`: the introduction's captions and cards.
- `../keyboards/print-set.mjs`: the stickers, keyboards and single keys, as PNG and SVG.
- `keyboards.cjs`: the takes for the films of the keyboards. They need no account.
- `films.py`: each short film's captions and which stretches of which takes it uses.
- `compose.py`: the same for the introduction.
- `overlays.cjs`: draws the captions and cards as pictures.
- `posts.md`: words to post with each film.

## To film one again

Change the scene in `shorts.cjs` or the stretch in `films.py`, record that film alone, and build it alone:

```sh
node shorts.cjs wide lesson && node shorts.cjs tall lesson
python3 films.py build wide lesson && python3 films.py build tall lesson
```

A stretch is given as a take, a start and an end. A time is seconds from the take's start, or a mark the take set and an offset from it, such as `('done', -1.5)`.

## Held films

Two films were made and held on December 22, 2026:

- **A race, start to finish:** until a replay shows the right places before Play is pressed.
- **In the public domain:** for the announcement.

The first-lesson film was held too, and was made again the same day, once a passed lesson offered the next lesson first and the first lesson showed where the hands go.
