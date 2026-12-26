/* What only the end of a run needs (plans/front-page-speed.md, step 1): the
   recorder and the achievements it judges, and all that the results card is
   drawn with. One module, so that the page asks for it once: as soon as the
   first text is drawn, and before anybody could finish a run
   (practice-boot.js, loadLate). A run that ends sooner shows its figures at
   once, and is kept (engine/held-runs.js) until this has come.

   Nothing here may be asked for by the page before a run ends. */
export { countUp, COUNT_MS } from "../fx/count-up.js";
export { celebrateBest, stopFireworks, showAgain, fetchFireworks } from "../fx/best-fireworks.js";
export { offerAccount } from "../social/account-invite.js";
export { percentileLikely } from "../lb/percentile.js";
export { sendEvent, makeEvent, stageJustPassed } from "../engine/ticker.js";
export { slowKeyboardHtml, keyNumbers } from "../viz/results-keyboard.js";
export { leftIn } from "../stats/accuracy-view.js";
export { missionRowsHtml } from "../util/results-missions.js";
export { RESULT_ICONS, RESULT_SECTIONS, coachingHtml, actionHtml, detailRowHtml, sectionHtml, missedCountHtml, partsHtml, earnedStackNode, wordsRowHtml, namesHtml, slowestHtml } from "../util/results-card-view.js";
export { runCoaching } from "../engine/coach/run.js";
export { openDrop } from "../fx/supply-drop.js";
export { updateEarned, coinMark, playCoinLine } from "../fx/coin-line.js";
export { talliesHtml, xpStillHtml, rollWhenShown } from "../fx/tallies.js";
export { runLines, runRibbons } from "../engine/achievement-tiers.js";
export { quietLines } from "../util/quiet-lines.js";
export { breakRowHtml, wireBreakScreen } from "./break-screen.js";
export { recordSession, recheckAchievements } from "../engine/session-recorder.js";
export { mountRunDetail, whenWide, drawChart } from "../stats/run-detail.js";
export { xpEarnedFigure, xpTallyTip, levelPercent, speedChange } from "../stats/xp-view.js";
export { mountRunTags, mountQuoteMarks, mountCardFavorite } from "../marks-ui.js";
export { wireResultShare, setRunCard, setRunAlso, isOwnText as isOwnTextOf } from "../share/result-link.js";
export { textHash, warm as warmReplays } from "../engine/replay-store.js";
export { saveRunReplay } from "../share/session-link.js";
export * as achievements from "../engine/achievements.js";
export * as skill from "../engine/skill.js";
export * as skillRef from "../engine/skill-ref.js";
