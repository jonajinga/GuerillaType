# The games in moving tiles: a trial

The owner, December 25, 2026: "it would be cool to have GIFs play/playable for each game." This is a page to try it on, and no part of the site.

    python3 -m http.server 8765 -d _site        # a build with GT_ACCOUNTS=1
    node art/bout/page/build.mjs .cache/bout/index.html && python3 -m http.server 8766   # Tug of War's board
    node scripts/record-games.mjs && node scripts/encode-games.mjs                       # the wide ones, a few minutes
    node scripts/record-games.mjs --square && node scripts/encode-games.mjs --square     # two columns on a phone
    node notes/boards/games-moving/build.mjs    # the page, in .cache/games-moving/page

What each tile shows is in `scripts/lib/game-loops.mjs`: `--sheet` draws a second-by-second sheet for choosing where a loop begins. ffmpeg is used as a tool and is not shipped. The words that a game keeps under its stage are laid over the foot of the picture or close under it, and enlarged; the numbers, the header, and the hints are left out.

A loop with a grim word in it, or a person's word where words are struck, is played again on another seed. Some games draw other words each time, so look at a new loop before it is used.
