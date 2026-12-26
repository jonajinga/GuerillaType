/* A page with known answers, for check-calm.mjs to measure before it
 * measures the site: if the rules in measure.mjs are ever changed by
 * mistake, or a new browser reads a box differently, the gate says so
 * here, in one line, instead of in sixty pages of numbers that moved.
 *
 * Every box has its size written out, so no number here depends on a
 * font. The page is 1440 px wide and two screens tall at 1440x900. Each
 * case says what it must count as; EXPECT adds them up. */

export const FIXTURE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  body{margin:0;font:16px/20px sans-serif}
  main{position:relative;height:1800px;overflow:hidden}
  main > *{position:absolute;margin:0}
  button,a.box,[role=button]{display:block;padding:0;border:0;overflow:hidden;font-size:16px}
  .sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
  .row{position:relative;width:300px;height:60px}
  .stretch::after{content:"";position:absolute;inset:0}
  .held{position:relative;width:30px;height:30px}
  p{width:600px}
  p a{display:inline-block;width:60px;height:18px;overflow:hidden;vertical-align:top}
</style></head><body>
<nav data-tab-bar style="position:fixed;left:0;bottom:0;width:300px;height:56px;display:flex">
  <a href="#a" style="width:100px;height:56px">One</a><!-- tab; control, 100x56 -->
  <a href="#b" style="width:100px;height:56px">Two</a><!-- tab; control -->
  <button type="button" style="width:100px;height:56px">Three</button><!-- tab; control -->
  <button type="button" hidden>Four</button><!-- not shown: no tab, no control, no word -->
</nav>
<main>
  <!-- target sizes -->
  <button type="button" style="left:0;top:0;width:44px;height:44px">Fits</button><!-- control -->
  <button type="button" style="left:60px;top:0;width:43px;height:44px">Narrow</button><!-- control, SMALL -->
  <button type="button" style="left:120px;top:0;width:44px;height:30px">Short</button><!-- control, SMALL -->
  <button type="button" style="left:180px;top:0;width:43.6px;height:43.6px">Near</button><!-- control: 43.6 is 44 -->
  <div role="button" tabindex="0" style="left:240px;top:0;width:20px;height:20px">Role</div><!-- control, SMALL -->
  <div role="region" tabindex="0" style="left:280px;top:0;width:20px;height:20px">Region</div><!-- in the Tab order, not a control -->
  <div tabindex="-1" style="left:320px;top:0;width:20px;height:20px">Out</div><!-- not a control -->

  <!-- labels -->
  <label style="left:0;top:60px;width:200px;height:44px;display:block"><input type="checkbox" style="width:16px;height:16px;margin:0"> Wrapped</label><!-- control, by its label 200x44 -->
  <input type="checkbox" id="fx-for" style="left:0;top:120px;width:16px;height:16px;margin:0"><label for="fx-for" style="left:20px;top:120px;width:100px;height:20px;display:block">Beside</label><!-- control, SMALL: 120x20 with its label -->
  <label style="left:0;top:160px;width:30px;height:30px;display:block;overflow:hidden"><input type="radio" name="fx" class="sr-only"> Dot</label><!-- control, SMALL: its label is 30x30 -->

  <!-- stretched over a row -->
  <div class="row" style="left:0;top:200px"><a class="stretch" href="#c" style="display:inline-block;width:50px;height:20px">Open</a></div><!-- control: the row, 300x60 -->
  <div class="row" style="left:320px;top:200px"><a class="stretch held" href="#d" style="display:block">Held</a></div><!-- control, SMALL: it holds its own ::after, 30x30 -->

  <!-- links in a line of text -->
  <p style="left:0;top:280px;line-height:30px">Read the <a href="#e">guide</a> for more of it.</p><!-- control: 18 px tall, with clear space -->
  <p style="left:0;top:330px;line-height:16px">One <a href="#f">first</a> and<br>two <a href="#g">next</a> here.</p><!-- 2 controls, both SMALL: one under the other, 18 px apart -->
  <ul style="left:0;top:380px;width:200px;padding:0;list-style:none"><li><a href="#h" style="display:inline-block;width:100px;height:20px">Listed</a></li></ul><!-- control, SMALL: no words beside it, so 44 px -->

  <!-- not shown: none of these is a control, a word or a piece of text -->
  <button type="button" style="left:0;top:420px;width:10px;height:10px;display:none">Gone</button>
  <button type="button" style="left:20px;top:420px;width:10px;height:10px;visibility:hidden">Hidden</button>
  <button type="button" style="left:40px;top:420px;width:10px;height:10px;opacity:0">Clear</button>
  <a class="box" href="#i" style="left:-9999px;top:420px;width:10px;height:10px">Skip</a>
  <details style="left:60px;top:420px"><summary style="display:block;width:44px;height:44px;overflow:hidden">More</summary><button type="button" style="width:10px;height:10px">Inside</button></details><!-- the summary is a control; what it hides is not -->
  <span class="sr-only" style="font-size:8px">Spoken only</span>
  <div style="left:120px;top:420px;width:50px;height:0;overflow:hidden"><button type="button" style="width:10px;height:10px">Folded</button></div>

  <!-- text sizes -->
  <span style="left:0;top:480px;font-size:11px">tiny text</span><!-- TINY, 2 words -->
  <span style="left:100px;top:480px;font-size:12px">fine text</span><!-- 2 words -->
  <span style="left:200px;top:480px;font-size:11.96px">close text</span><!-- 2 words: 11.96 is 12 -->
  <span style="left:300px;top:480px;font-size:9px">·</span><!-- no letter or digit: not text -->
  <svg style="left:0;top:500px" width="100" height="50" viewBox="0 0 200 100"><title>Not drawn</title><text x="0" y="40" font-size="20">Half</text></svg><!-- TINY: 20 in a picture at half scale is 10 px; 1 word -->

  <!-- words -->
  <p style="left:0;top:560px">Five words of the interface</p><!-- 5 words -->
  <div data-calm-content style="left:0;top:590px;width:600px">Seven words of content are not counted <button type="button" style="display:inline-block;width:44px;height:44px">Go</button></div><!-- content: no words, but its button is a control -->
  <input type="search" placeholder="Search the books" style="left:0;top:650px;width:200px;height:44px"><!-- control; 3 words -->
  <input type="text" value="typed" placeholder="Not shown now" style="left:220px;top:650px;width:200px;height:44px"><!-- control; 1 word -->
  <select style="left:440px;top:650px;width:200px;height:44px"><option>First choice</option><option selected>Twenty seconds</option></select><!-- control; 2 words -->
  <input type="password" value="secret words" style="left:660px;top:650px;width:200px;height:44px"><!-- control; no words -->

  <!-- the card rules: a title on two lines (1 wrapped), a count in words (1 counts; the hidden one is not),
       the same words twice and the same figure twice (2 twice); 16 words -->
  <div class="lib-item" style="left:0;top:720px;width:300px"><span class="lib-item__title">Two<br>lines</span> <span>4 of 15 tiers</span> <span class="sr-only">9 of 28 earned</span> <span>62 wpm</span> <span>62 wpm</span> <span>Same three words</span> <span>Same three words</span></div>

  <!-- grids: a good one counts once, a bad one counts every member and is listed -->
  <div data-calm-grid role="group" aria-label="Good grid" style="left:0;top:1100px;width:200px;height:60px;display:flex"><div role="button" tabindex="0" aria-label="One" style="width:30px;height:30px"></div><div role="button" tabindex="-1" aria-label="Two" style="width:30px;height:30px"></div><div role="button" tabindex="-1" aria-label="Three" style="width:30px;height:30px"></div></div><!-- control: the grid once, 200x60 -->
  <div data-calm-grid role="group" aria-label="Bad grid" style="left:300px;top:1100px;width:200px;height:60px;display:flex"><div role="button" tabindex="0" aria-label="One" style="width:44px;height:44px"></div><div role="button" tabindex="0" aria-label="Two" style="width:44px;height:44px"></div></div><!-- 2 controls, and one bad grid: two members are in the Tab order -->

  <!-- a day's list: a good one counts its titles once in the first screen, a bad one counts each and is listed -->
  <ol data-calm-list aria-label="Good day" style="left:900px;top:560px;width:200px;margin:0;padding:0;list-style:none"><li style="height:44px"><details><summary style="display:block;height:44px"><h3 style="margin:0;font-size:16px">Alpha</h3></summary></details></li><li style="height:44px"><details><summary style="display:block;height:44px"><h3 style="margin:0;font-size:16px">Beta</h3></summary></details></li><li style="height:44px"><details><summary style="display:block;height:44px"><h3 style="margin:0;font-size:16px">Gamma</h3></summary></details></li></ol><!-- 3 controls, once in the first screen; 3 words -->
  <ol data-calm-list aria-label="Bad day" style="left:1150px;top:560px;width:200px;margin:0;padding:0;list-style:none"><li style="height:44px"><details><summary style="display:block;height:44px"><h3 style="margin:0;font-size:16px">Delta</h3></summary></details></li><li style="height:44px"><details><summary tabindex="-1" style="display:block;height:44px"><h3 style="margin:0;font-size:16px">Kappa</h3></summary></details></li></ol><!-- 2 controls, and one bad list: Tab does not reach the second title; 2 words -->

  <!-- below the first screen -->
  <button type="button" style="left:0;top:1000px;width:44px;height:44px">Below</button><!-- control, not in the first screen -->
  <button type="button" style="left:60px;top:880px;width:44px;height:44px">Edge</button><!-- control: 20 of its 44 px show, under half -->
  <button type="button" style="left:120px;top:870px;width:44px;height:44px">Half</button><!-- control: 30 of its 44 px show -->
</main>
</body></html>`;

/* The cases above, added up, at 1440x900. */
export const EXPECT = {
  sideways: 0,
  /* Narrow, Short, Role, Beside, Dot, Held, first, next, Listed */
  small: 9,
  /* "tiny text", and "Half" in the picture */
  tiny: 2,
  /* One Two Three (3) + Fits Narrow Short Near Role Region Out (7) + Wrapped Beside Dot (3) + Open Held (2)
     + "Read the guide for more of it." (7) + "One first and two next here." (6) + Listed (1) + More (1)
     + tiny text, fine text, close text (6) + Half (1) + Five words of the interface (5)
     + Search the books (3) + typed (1) + Twenty seconds (2) + Below Edge Half (3) + Go is in content (0)
     + the card rules' card (16) + the good day's titles (3) + the bad day's (2) */
  words: 72,
  /* 3 tabs + Fits Narrow Short Near Role (5) + 3 with labels + Open Held (2) + guide first next Listed (4)
     + More (1) + Go (1) + the 4 fields + Half (1) + the good day, once (1) + the bad day's titles (2); Below and Edge are not */
  first: 27,
  screens: 2,
  tabs: 3,
  /* the 26 above + the good grid (1) + the bad grid's two members (2) + the good day's titles (3) + the bad day's (2) */
  controls: 34,
  badGrids: 1,
  badLists: 1,
  /* the card above: a title on two lines, one count, two things said twice */
  wrapped: 1,
  counts: 1,
  twice: 2,
};

/* A line of text with a known width: the one number above that a font
 * could move is where a line breaks, and that is decided by how wide the
 * browser makes each letter. The site's own Inter (the file a visitor is
 * sent), in the weight of a title in a list (500), at 16 px, sets this line 191.47 px wide when the browser goes by
 * the widths in the font file, as a visitor's does, and 191 px when it
 * hints each letter to a whole pixel, as Chromium 147 without a window
 * does on Linux when left to itself. The gate starts its browser unhinted
 * (measure.mjs, BROWSER_ARGS); if that is ever lost, or a new browser
 * sets text another way, this says so before sixty pages of numbers do.
 * `within` allows for a browser that keeps a width to a 64th of a pixel. */
export const TEXT = {
  font: "src/assets/fonts/site/inter-latin-500-normal.woff2",
  line: "The Crab and His Mother",
  px: 16,
  width: 191.47,
  within: 0.05,
};
export const textFixture = (fontBase64) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<style>
  @font-face{font-family:"Calm Inter";font-weight:500;src:url(data:font/woff2;base64,${fontBase64}) format("woff2")}
  body{margin:0}
  span{font:500 ${TEXT.px}px/1 "Calm Inter";white-space:nowrap;letter-spacing:0;font-kerning:auto}
</style></head><body><span id="line">${TEXT.line}</span></body></html>`;
