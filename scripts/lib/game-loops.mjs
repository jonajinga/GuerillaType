/* What each game's tile shows (scripts/record-games.mjs): the window it is
   played in, the part of it that is kept, the seed that sets its chance,
   the second a loop begins, and how long the keys are apart, in ms. */
export const FPS = 30;
const FW = `.gx-fw__held,.gx-fw__fuse,.gx-fw__next,.gx-fw__off,.gx-fw__title{display:none!important}.gx-arena>.gx-stage{height:auto!important}.gx-arena>.gx-line{position:relative!important;background:#04060c;height:66px}.gx-fw__now{margin:0!important;min-height:0!important;padding:3px 10px 0;text-align:center!important;font-size:22px!important;line-height:1.3!important}`;
/* The box that is typed in, where the words are on the stage: there, and unseen. */
const OVER = `.gx-line{opacity:0!important}`;
/* The words under the stage, as the game has them, in its dark theme. */
const FOOT = `.gx-arena>.gx-stage{height:auto!important}.gx-arena>.gx-line{position:relative!important}`;
const SBS = `.gx-sbs__next{display:none!important}.gx-sbs__now{margin:0!important;padding:4px 10px 8px;font-size:22px!important;line-height:1.3!important;text-align:center!important}`;
/* `poster` is the second of the still. */
export const LOOPS = [
  { id: "fire", url: "/practice/keep-the-fire/", view: [480, 300], seed: 7, from: 3, secs: 5.6, poster: 3.6, gap: 190, sheet: 12,
    css: `.gx-line{opacity:0!important}.gx-fire__title{display:none!important}.gx-fire__flare{visibility:hidden!important}.gx-fire__plate{font-size:28px!important}.gx-fire__gnat{font-size:23px!important}` },
  { id: "fireworks", url: "/practice/fireworks/", view: [480, 300], seed: 13, from: 52, secs: 5.6, poster: 53.8, gap: 170, sheet: 76, sheetFrom: 56, fine: 2, theme: "dark", css: FW },
  { id: "race", url: "/practice/race/", view: [479, 299], clip: [30, 38, 417, 261], seed: 7, from: 1.6, secs: 5.6, poster: 2.4, wait: 2000, gap: 185, sheet: 8,
    css: `.gx-arena>.gx-line{left:30px!important;right:auto!important;width:417px!important}.gx-arena>.gx-stage{height:calc(100% - 26px)!important;flex:none!important}.gx-typed{border:0!important;border-radius:0!important;height:46px!important;padding:6px 0!important}` },
  { id: "offtheearth", url: "/practice/off-the-earth/", view: [480, 300], seed: 7, from: 2.2, secs: 5.6, poster: 7.4, gap: 110, sheet: 44, theme: "dark", css: FOOT + SBS },
  { id: "crew", url: "/practice/all-hands/", view: [480, 300], seed: 8, from: 18.2, secs: 5.6, poster: 20.4, gap: 165, sheet: 28,
    css: `.gx-crew__console,.gx-crew__gauge,.gx-crew__calls,.gx-crew__top,.gx-crew__waiting,.gx-crew__orderhead,.gx-crew__hint{display:none!important}.gx-crew__flight{--scene-h:100vh!important;--under:0px!important}.gx-crew__mine{position:absolute!important;left:8px;right:8px;bottom:8px;margin:0!important}.gx-crew__order{padding:5px 10px 7px!important;height:46px!important;min-height:0!important}.gx-crew__sentence{font-size:27px!important;min-height:0!important;margin:0!important;white-space:nowrap;letter-spacing:-.6px}` },
  { id: "catch", url: "/practice/game/", view: [480, 300], seed: 7, from: 4.6, secs: 5.6, poster: 7, gap: 190, sheet: 16, css: OVER + `.gx-fall{font-size:28px!important}` },
  { id: "boss", url: "/practice/boss/", view: [480, 300], seed: 7, from: 6.2, secs: 5.6, poster: 9.6, gap: 190, sheet: 16, theme: "dark",
    css: FOOT + `.gx-boss__top,.gx-bl__strike,.gx-bl__left{display:none!important}.gx-bl__side{visibility:hidden!important}.gx-arena>.gx-line{padding:4px 0 8px!important}` },
  { id: "storm", url: "/practice/storm/", view: [480, 300], seed: 12, from: 3, secs: 5.6, poster: 4.2, gap: 190, sheet: 18, css: OVER + `.gx-storm__hint{display:none!important}.gx-fall{font-size:28px!important}` },
  { id: "stars", url: "/practice/star-shooter/", view: [480, 300], seed: 7, from: 7.6, secs: 4.8, poster: 11.1, gap: 190, sheet: 16, css: OVER + `.gx-stars [class*=word],.gx-stars .gx-fall{font-size:28px!important}` },
  { id: "golf", url: "/practice/typing-golf/", view: [480, 300], seed: 10, from: 9.3, secs: 5.6, poster: 14.2, gap: 190, sheet: 20,
    css: `.gx-line{opacity:0!important}.gx-golf__plate{display:none!important}.gx-golf__box{padding:6px!important;text-align:center}.gx-golf__text{font-size:25px!important;white-space:nowrap}` },
  { id: "skyline", url: "/practice/guard/", view: [480, 300], seed: 9, from: 4.6, secs: 5.6, poster: 7.0, gap: 190, sheet: 18, css: OVER + `.gx-sky .gx-fall{font-size:28px!important}` },
  { id: "ciphers", url: "/practice/ciphers/", view: [480, 300], seed: 7, from: 1.2, secs: 5.6, poster: 4, gap: 190, sheet: 14, css: OVER },
  { id: "starbystar", url: "/practice/star-by-star/", view: [480, 300], seed: 7, from: 7.5, secs: 5.6, poster: 10.3, gap: 190, sheet: 40, theme: "dark", css: FOOT + SBS },
  { id: "worldbyworld", url: "/practice/world-by-world/", view: [480, 300], seed: 7, from: 11.6, secs: 5.6, poster: 16.4, gap: 110, sheet: 40, theme: "dark", css: FOOT + SBS },
  { id: "comingtolight", url: "/practice/coming-to-light/", view: [480, 366], clip: [2, 64, 476, 298], seed: 7, from: 25, secs: 5.6, poster: 30, gap: 110, sheet: 70, theme: "dark", css: FOOT + SBS },
  { id: "two", words: ".duo__word,.duo__next", url: "/games/race-of-two/", view: [480, 420], clip: [13, 96, 454, 284], seed: 7, from: 16, secs: 5.6, poster: 19.6, sheet: 24,
    async open(p) {
      await p.goto((process.env.BASE_URL || "http://127.0.0.1:8765") + this.url); await p.addStyleTag({ content: ".duo__cue,.duo__count,.duo__left{display:none!important}" + (this.css || "") }); await p.waitForTimeout(900);
      await p.evaluate(() => { __clock.hold(); document.getElementById("duo-go").disabled = false; document.getElementById("duo-go").click(); }); await p.waitForTimeout(400); this.due = [0, 0];
    },
    async keys(p, at) {
      const want = await p.evaluate(() => (document.getElementById("duo").classList.contains("is-held") ? ["", ""] : [0, 1].map((i) => (document.querySelector(`#duo-p${i} .is-now`) || {}).textContent || "")));
      for (const i of [0, 1]) if (want[i] && at >= this.due[i]) { await p.keyboard.press(want[i] === " " ? "Space" : want[i]); this.due[i] = at + [185, 225][i]; }
    } },
  { id: "together", words: ".tw-word.is-on span", view: [480, 900], clip: [16, 304, 448, 280], seed: 7, from: 13.6, secs: 5.6, poster: 16, sheet: 24,
    async open(p) {
      await p.goto(process.env.BOUT_URL || "http://127.0.0.1:8766/.cache/bout/index.html"); await p.click('[data-game="tug"]');
      await p.addStyleTag({ content: "#cab{position:relative}#hud,#note,.gx-bl__strike,.tw-bar,.tw-word:not(.is-on),.tw-word b{display:none!important}#gx-typed{z-index:9;position:absolute!important;left:10px;right:10px;top:240px;padding:0!important}.tw-words{margin:0!important;min-height:0!important}.tw-word{justify-content:center;min-height:48px!important;background:var(--bg-0);font-size:23px!important;white-space:nowrap}" }); await p.waitForTimeout(1500);
      await p.evaluate(() => { __clock.hold(); document.getElementById("watch").click(); }); await p.waitForTimeout(500);
    },
    async keys() {} },
];

/* The same games in a square window, for two columns on a phone. Each lays
   itself out for it, so a sentence wraps and is not cut. */
const SQ = `.gx-fw__now,.gx-sbs__now{font-size:23px!important;padding:3px 6px 5px!important;line-height:1.25!important}.gx-arena>.gx-line{height:auto!important}.gx-fw-line{height:92px!important}.gx-golf__text{white-space:normal!important;line-height:1.3!important}.gx-crew__sentence{white-space:normal!important}.gx-crew__order{height:auto!important}`;
const square = { race: { view: [320, 358], clip: [0, 38, 320, 320], css: `.gx-arena>.gx-line{left:0!important;width:320px!important;height:46px!important}` }, two: { view: [320, 420], clip: [0, 96, 320, 320], css: `.duo__word{font-size:25px!important}.duo__next{font-size:16px!important}` }, storm: { css: `.gx-fall{font-size:17px!important;padding-inline:8px!important}` }, together: { view: [352, 900], clip: [16, 304, 320, 320] }, comingtolight: { view: [420, 400], clip: [50, 80, 320, 320], css: `.gx-sbs__now{margin:0 50px!important;padding-inline:4px!important}` } };
export const SQUARES = LOOPS.map((g) => ({ ...g, view: [320, 320], clip: null, ...square[g.id], css: (g.css || "") + SQ + ((square[g.id] || {}).css || "") }));
