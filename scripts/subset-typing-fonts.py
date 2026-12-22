#!/usr/bin/env python3
"""The self-hosted typing fonts (src/assets/fonts/typing/), made from the
upstream @fontsource releases. Run by hand, roughly never, in a throwaway
venv with fonttools and brotli (neither is a project dependency):

    python3 -m venv /tmp/ft && /tmp/ft/bin/pip install fonttools brotli
    /tmp/ft/bin/python scripts/subset-typing-fonts.py <download dir>

<download dir> is where the files are fetched to; nothing in it is kept.

Two kinds of family, by their licence:

- WHOLE: the font names a Reserved Font Name in its OFL licence (Maple
  Mono, Monaspace, mononoki, OpenDyslexic, iA Writer). A subset is a
  Modified Version under the OFL, and a Modified Version may not carry a
  reserved name, so these are served exactly as @fontsource ships them:
  one woff2, byte for byte, as <id>-all.woff2.
- SPLIT: the rest, which reserve no name. Cut into three files on the
  unicode-range boundaries in LATIN, EXT and CG below, so a visitor
  typing English fetches only the first: <id>-latin.woff2, <id>-ext.woff2
  and <id>-cg.woff2 (Cyrillic and Greek). A part with no letters of its
  range is not written.

engine/typing-fonts.js lists, for each self-hosted row, the parts that
exist (`self`) and look.js builds one FontFace per part with the same
ranges (SELF_RANGES there). Keep the three in step.

/assets/fonts/* is served immutable for a year: a changed file needs a
new name (assets/fonts/README.md)."""
import os, sys, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

VERSION = "5.3.0"
WHOLE = ["ia-writer-mono", "maple-mono", "monaspace-argon", "monaspace-krypton", "monaspace-neon",
         "monaspace-radon", "monaspace-xenon", "mononoki", "opendyslexic"]
SPLIT = ["adwaita-mono", "iosevka-curly", "league-mono", "pitagon-sans-mono"]
LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
EXT = "U+0100-024F,U+0259,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0300-0303,U+0309,U+0323,U+1EA0-1EF9,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"
CG = "U+0370-03FF,U+0400-052F,U+1C80-1C8F,U+1F00-1FFF,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F"
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "fonts", "typing")

def fetch(dl, fid, ext):
    p = os.path.join(dl, f"{fid}.{ext}")
    if not os.path.exists(p):
        url = f"https://cdn.jsdelivr.net/fontsource/fonts/{fid}@{VERSION}/latin-400-normal.{ext}"
        with urllib.request.urlopen(url, timeout=60) as r: open(p, "wb").write(r.read())
    return p

def ranges(spec):
    out = []
    for part in spec.split(","):
        a, _, b = part[2:].partition("-")
        out.append((int(a, 16), int(b or a, 16)))
    return out

def main(dl):
    os.makedirs(OUT, exist_ok=True)
    for fid in WHOLE:
        data = open(fetch(dl, fid, "woff2"), "rb").read()
        open(os.path.join(OUT, f"{fid}-all.woff2"), "wb").write(data)
        print(fid, "all", len(data))
    for fid in SPLIT:
        src = fetch(dl, fid, "ttf")
        cmap = set(TTFont(src).getBestCmap())
        for name, spec in (("latin", LATIN), ("ext", EXT), ("cg", CG)):
            # Only letters count: punctuation in a range is not a reason for a file.
            have = [c for a, b in ranges(spec) for c in range(a, b + 1) if c in cmap and chr(c).isalpha()]
            if not have:
                continue
            dest = os.path.join(OUT, f"{fid}-{name}.woff2")
            opts = subset.Options()
            opts.flavor = "woff2"
            opts.layout_features = ["ccmp", "locl", "mark", "mkmk"]
            opts.hinting = False
            opts.desubroutinize = True
            opts.drop_tables += ["DSIG"]
            opts.name_IDs = ["*"]
            font = subset.load_font(src, opts)
            s = subset.Subsetter(opts)
            s.populate(unicodes=[c for a, b in ranges(spec) for c in range(a, b + 1)])
            s.subset(font)
            subset.save_font(font, dest, opts)
            print(fid, name, os.path.getsize(dest))

if __name__ == "__main__":
    main(sys.argv[1])
