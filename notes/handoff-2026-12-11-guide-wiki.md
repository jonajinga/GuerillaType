# Handoff, December 11, 2026: the guide as a wiki

A session of its own, under a coordinating session that decides for the owner. The owner's request of December 11: rebuild the guide as a wiki, thorough enough for Ask the guide to answer any question, with screenshots, charts, flow charts and tabs.

## State

- Phase 1 is approved. The owner approved the board on December 11, 2026 and chose answers of up to five sentences for Ask the guide; the coordinating session settled the other questions (plans/guide-wiki.md, section 7a). A Guide group in the search panel is agreed with the search session, and the entry format is recorded there.
- **W0, the corrections: accepted** by the coordinating session and taken into its release train as release 412 (order 440). Branch `task/guide-w0`.
- **W1, pictures in the guide: ready, not merged.** `task/guide-w1`, two commits on main at 0ad8e37b, numbered 418 (order 446) until renumbered. It holds the picture maker (`npm run guide-shots`), the `guide-media` gate, tabs, a chart and a flow chart, used in seven parts of the guide; 28 pictures, 939 KB. The guide's calm `pace` was raised to the measured values with the coordinating session's approval. All its gates pass in both builds but `changelog`, which waits for 408 to 417.
  - Computer pictures are taken at 1024 by 640, not 1440, and pictures show the page below the site's header; both accepted.
  - Settings' pictures are held back: the gates' browser (`scripts/lib/gate-browser.mjs`) lays Settings out as one page, so the maker must open Settings a visitor's way first.
  - To make pictures: build both ways, serve each, then `BASE_URL_OFF=... BASE_URL_ON=... npm run guide-shots` (`--stale` retakes only the ones the gate would fail).
- **W2, the addresses: next.** Not started.
- W2 ships on today's search and takes the search plan's index when it lands.
- The board's pictures were made by the scripts in `notes/guide-wiki-proto/`.

## Not verified

- calm has not measured the prototype; neither have screen-reader or no-cut.
- The picture gate's fingerprint is designed, not built.
- `plans/search.md` and `plans/live-help.md` were read from their branches (`task/search-plan`, `claude/festive-euler-qfpj8d`); the plan's section 2.7 fits the search plan's site index. The size the guide adds to that index is an estimate until measured.
- Two items of the plan's section 1.4 need a look at the page before they are changed: the count of places in a quarters room, and the sentence about themes still being fixed.
