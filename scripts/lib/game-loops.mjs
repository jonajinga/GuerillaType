/* What each game's tile shows (scripts/record-games.mjs): the window it is
   played in, the part of it that is kept, the seed that sets its chance,
   the second a loop begins, and how long the keys are apart, in ms. */
export const FPS = 30;
const FW = `.gx-fw__held,.gx-fw__fuse,.gx-fw__next,.gx-fw__off,.gx-fw__title{display:none!important}.gx-arena>.gx-stage{height:auto!important}.gx-arena>.gx-line{position:relative!important;background:#04060c;height:52px}.gx-fw__now{margin:0!important;min-height:0!important;padding:7px 6px 9px;text-align:center!important;font-size:25px!important;white-space:nowrap;letter-spacing:-.5px}`;
/* The box that is typed in, where the words are on the stage: there, and unseen. */
const OVER = `.gx-line{opacity:0!important}`;
/* The words under the stage, as the game has them, in its dark theme. */
const FOOT = `.gx-arena>.gx-stage{height:auto!important}.gx-arena>.gx-line{position:relative!important}`;
const SBS = `.gx-sbs__next{display:none!important}.gx-sbs__now{margin:0!important;padding:4px 10px 8px;font-size:22px!important;line-height:1.3!important;text-align:center!important}`;
/* `still` in place of `from`: a picture alone, at that second. */
export const LOOPS = [
  { id: "fire", url: "/practice/keep-the-fire/", view: [480, 300], seed: 7, from: 3, secs: 5.6, gap: 190, sheet: 12,
    css: `.gx-line{opacity:0!important}.gx-fire__title{display:none!important}.gx-fire__flare{visibility:hidden!important}.gx-fire__plate{font-size:28px!important}.gx-fire__gnat{font-size:23px!important}` },
  { id: "fireworks", url: "/practice/fireworks/", view: [480, 300], seed: 7, from: 78.2, secs: 5.6, gap: 170, sheet: 100, sheetFrom: 66, theme: "dark", css: FW },
  { id: "race", url: "/practice/race/", view: [479, 299], clip: [30, 38, 417, 261], seed: 7, wait: 2000, from: 1.6, secs: 5.6, gap: 185, sheet: 8,
    css: `.gx-arena>.gx-line{left:30px!important;right:auto!important;width:417px!important}.gx-arena>.gx-stage{height:calc(100% - 26px)!important;flex:none!important}.gx-typed{border:0!important;border-radius:0!important;height:46px!important;padding:6px 0!important}` },
  { id: "crew", url: "/practice/all-hands/", view: [480, 300], seed: 7, from: 19.4, secs: 5.6, gap: 165, sheet: 28,
    css: `.gx-crew__console,.gx-crew__gauge,.gx-crew__calls,.gx-crew__top,.gx-crew__waiting,.gx-crew__orderhead,.gx-crew__hint{display:none!important}.gx-crew__flight{--scene-h:100vh!important;--under:0px!important}.gx-crew__mine{position:absolute!important;left:8px;right:8px;bottom:8px;margin:0!important}.gx-crew__order{padding:5px 10px 7px!important;height:46px!important;min-height:0!important}.gx-crew__sentence{font-size:27px!important;min-height:0!important;margin:0!important;white-space:nowrap;letter-spacing:-.6px}` },
  { id: "catch", url: "/practice/game/", view: [480, 300], seed: 7, still: 2, sheet: 12, gap: 190, css: OVER + `.gx-fall{font-size:28px!important}` },
  { id: "boss", url: "/practice/boss/", view: [480, 300], seed: 7, still: 8.3, sheet: 15, gap: 190, theme: "dark",
    css: FOOT + `.gx-boss__top,.gx-bl__strike,.gx-bl__left{display:none!important}.gx-bl__side{visibility:hidden!important}.gx-arena>.gx-line{padding:4px 0 8px!important}` },
  { id: "storm", url: "/practice/storm/", view: [480, 300], seed: 7, still: 7.2, gap: 190, css: OVER + `.gx-storm__hint{display:none!important}.gx-fall{font-size:28px!important}` },
  { id: "stars", url: "/practice/star-shooter/", view: [480, 300], seed: 7, sheet: 9, still: 2.9, gap: 190, css: OVER + `.gx-stars [class*=word],.gx-stars .gx-fall{font-size:28px!important}` },
  { id: "golf", url: "/practice/typing-golf/", view: [480, 300], seed: 7, still: 14, gap: 190,
    css: `.gx-line{opacity:0!important}.gx-golf__plate{display:none!important}.gx-golf__box{padding:6px!important;text-align:center}.gx-golf__text{font-size:25px!important;white-space:nowrap}` },
  { id: "skyline", url: "/practice/guard/", view: [480, 300], seed: 7, still: 5.4, sheet: 15, gap: 190, css: OVER + `.gx-sky .gx-fall{font-size:28px!important}` },
  { id: "ciphers", url: "/practice/ciphers/", view: [480, 300], seed: 7, still: 3.6, gap: 190, css: OVER },
  { id: "starbystar", url: "/practice/star-by-star/", view: [480, 300], seed: 7, still: 24.4, gap: 190, theme: "dark", css: FOOT + SBS },
  { id: "worldbyworld", url: "/practice/world-by-world/", view: [480, 300], seed: 7, still: 28, gap: 190, theme: "dark", css: FOOT + SBS },
  { id: "comingtolight", url: "/practice/coming-to-light/", view: [480, 366], clip: [2, 64, 476, 298], seed: 7, still: 62, gap: 190, theme: "dark", css: FOOT + SBS },
];
