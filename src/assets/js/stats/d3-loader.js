/* Shared d3 loader for the stats page and the games. D3 is served from this site
   (src/assets/vendor/d3-7.9.0, built by scripts/vendor-libs.mjs).
   Single import-promise so multiple viz modules can await the same
   fetch without triggering parallel network requests. Returns null
   on failure so each caller can fall back to its hand-rolled viz. */

let _d3Promise = null;
let _failures = 0;

export function loadD3() {
  if (!_d3Promise) {
    /* A failed load is forgotten, so the next call (a game's Start
       pressed again) tries once more instead of failing for good. The
       browser remembers a failed module for the life of the page, so a
       second try asks for the same file under a new address. */
    const url = "/assets/vendor/d3-7.9.0/d3.js" + (_failures ? `?retry=${_failures}` : "");
    _d3Promise = import(url).catch((e) => {
      console.warn("[stats] d3 load failed:", e);
      _failures++;
      _d3Promise = null;
      return null;
    });
  }
  return _d3Promise;
}
