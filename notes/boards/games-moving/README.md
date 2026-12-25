# The games in moving tiles: a trial

The owner, December 25, 2026: "it would be cool to have GIFs play/playable for each game." This is a page to try it on, and no part of the site.

    python3 -m http.server 8765 -d _site        # a build with GT_ACCOUNTS=1
    python3 -m http.server 8766                 # this folder, for Play together's still
    node scripts/record-games.mjs               # the frames, about a minute
    node scripts/encode-games.mjs               # stills (WebP) and loops (MP4)
    node notes/boards/games-moving/build.mjs    # the page, in .cache/games-moving/page

What each tile shows is in `scripts/lib/game-loops.mjs`: `--sheet` draws a second-by-second sheet for choosing where a loop begins. ffmpeg is used as a tool and is not shipped. The words that a game keeps under its stage are laid over the foot of the picture or close under it, and enlarged; the numbers, the header, and the hints are left out.
