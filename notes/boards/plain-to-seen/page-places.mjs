/* The second half of the boards' page: the family, the ten places, what is
   left alone, and the decisions. */
import * as P from "./pieces.mjs";
const row = (k, acc) => ({ k, acc });
export const FAMILY = [
  ["Against", "A figure beside its usual, on one scale from zero. A tick marks the usual, or hatching fills the gap.", P.against([{ name: "Before", v: 76, text: "76 wpm" }, { name: "After", v: 71, text: "71 wpm" }], { gap: "gap" }), "Coach; This month; Accuracy; By kind; Early and late", "The bar and tick of Slowest keys in Stats"],
  ["Key", "A key as a cap, and on a small keyboard when its place matters.", P.keys([row("y", 85), row("b", 86)], 96), "Coach; Slowest letter pairs; Reports", "The key cap, and the keyboard of the results card"],
  ["Pair", "The key wanted, and the key pressed with a dashed edge.", P.pairs([{ want: "y", typed: "t", n: 8 }, { want: "e", typed: "w", n: 6 }]), "Coach; Errors", "The key cap"],
  ["Line", "A speed over a run or over weeks, with its last figure.", P.line([60, 57, 55, 52], { from: "60", to: "52 wpm" }), "Coach; Reports", "The shared chart of the results sections, at its smallest"],
  ["Marks", "A small count as marks, up to 30. More than that is a bar.", P.marks(3, 5, { big: true }), "Coach&rsquo;s sittings and steps; Missions; Endurance", "The circles of Today and of the week&rsquo;s campaign"],
  ["One main action", "One black button on a page. Every other action is quiet, and a bare underlined link becomes a quiet button.", '<div class="demo"><b>Start today&rsquo;s practice</b><span>New plan</span></div>', "Coach; Ranked runs; Errors; Slowest letter pairs", "The buttons there are"],
];
export const TEN = [
  ["month", "This month, in Progress", "Six rows of label and figure. Last month&rsquo;s figures are there, hidden in tips. Now each bar carries a tick at last month.", "You, Stats, Progress", "High"],
  ["accuracy", "Accuracy, in Progress", "Five rows that must be read one by one. Now one large figure, then four bars.", "You, Stats, Progress", "High"],
  ["reports", "The list of reports, in Stats", "Names with a scrap of text. Now each name shows a small drawing of what is inside. On a computer the list is a sidebar, and it stays as it is.", "You, Stats", "High"],
  ["errors", "Errors", "A row of three small chips, a sentence, and three rows. Now pairs of keys with their counts, and two bars.", "You, Stats, Errors", "High"],
  ["ranked", "Ranked runs, signed out", "Seven black Sign in buttons, and &ldquo;None yet&rdquo; and &ldquo;Not ranked&rdquo; seven times over. Now one button, once.", "Compete, Ranked runs", "High"],
  ["pairs", "Slowest letter pairs", "Ten tall rows of small print. Now the same bars as Slowest keys, and the first practice for them on the page.", "You, Stats, Letters and words", "Middle"],
  ["kinds", "By kind of typing", "Two columns of figures. Now bars, the fastest first, against your average.", "You, Stats, By kind", "Middle"],
  ["endurance", "Speed by length", "&ldquo;None yet&rdquo; five times under an empty chart. Now six places to fill, and a button for the next.", "You, Stats, Endurance", "Middle"],
  ["ranks", "Ranks", "A long list where you must find yourself. Now a rail climbs to your rank, with the way to the next.", "You, Ranks", "Middle"],
  ["missions", "Missions", "0/2 and 0/3 as text. Now marks that fill. The smallest change here, and the smallest gain.", "You, Missions", "Low"],
];
export const html = (sizes) => `<section id="family"><h2>Six pieces, not a design for each page</h2>
<p>Coach and all ten places below are made of these. The site has most of them already.</p>
<div class="fam">${FAMILY.map(([n, d, h, w, r]) => `<article><h3>${n}</h3><div class="ps">${h}</div><p>${d}</p><p class="s"><b>Used in</b> ${w}.<br><b>Made from</b> ${r}.</p></article>`).join("")}</div></section>
<section id="places"><h2>The ten places that would gain most</h2>
<p>I visited 192 pages and views at two sizes, with an empty profile and a full one, and six more reports of Stats. The order is my judgment: how near a page is to the bar at the foot, and how much a shape would tell. I have no visitor figures to go by.</p>
<div class="form">${["390:Phone", "1440:Computer"].map((x, i) => { const [v, t] = x.split(":"); return `<label><input type="radio" name="psize" id="psize-${v}" value="${v}"${i ? "" : " checked"}><span>${t}</span></label>`; }).join("")}<i></i>${["light:Light", "dark:Dark"].map((x, i) => { const [v, t] = x.split(":"); return `<label><input type="radio" name="ptheme" id="ptheme-${v}" value="${v}"${i ? "" : " checked"}><span>${t}</span></label>`; }).join("")}</div>
${TEN.map(([id, n, d, w, g], i) => { const a = sizes[`${id}-before-390-light`], b = sizes[`${id}-after-390-light`]; return `<article class="place" id="${id}"><h3>${i + 1}. ${n}</h3><p>${d}</p><p class="s">${w}. Gain: ${g.toLowerCase()}. Words on a phone ${a.words} to ${b.words}, height ${a.height.toLocaleString("en-US")} to ${b.height.toLocaleString("en-US")} px.</p><div class="pair"><figure><figcaption>Now</figcaption><img data-place="${id}-before" alt="${n}, as it is"></figure><figure><figcaption>Proposed</figcaption><img data-place="${id}-after" alt="${n}, as proposed"></figure></div></article>`; }).join("")}</section>
<section id="leave"><h2>Where plain rows are right</h2>
<ul><li><b>Settings</b>, the Workbench, and the menus. A name and its value is what a person came for.</li>
<li><b>Long lists:</b> books, quotes, lessons, drills, word lists, shelves, authors, and the Pay and Service books&rsquo; entries. You look one thing up.</li>
<li><b>Legal pages, About, What&rsquo;s new, and the guide.</b> They are for reading.</li>
<li><b>Already drawn well:</b> Today, Challenges, Achievements, Habits, Activity, Slowest keys, the Service book, and the games.</li></ul>
<h3>Smaller things I noticed</h3>
<ul><li>On a shared collection, the word &ldquo;Quote&rdquo; breaks into &ldquo;Qu&rdquo; and &ldquo;ote&rdquo; on a phone.</li>
<li>Games and By work, in Stats, open to a bare title when they hold nothing. A line and a button belong there.</li></ul>
<h3>What I could not judge</h3>
<p>I saw account pages signed out only: profiles, friends, camps, classes, families, boards, and Site stats with its figures. They need a second look with a signed-in stand-in.</p></section>
<section id="ask"><h2>For you to decide</h2><ol class="ask">
<li><b>Coach: direction A or B?</b> Recommended: A, the week first.</li>
<li><b>May Coach grow taller, closed, from 896 to 1,271 px on a phone?</b> Recommended: yes, once, since it loses words and black buttons.</li>
<li><b>With no findings, should the week&rsquo;s plan still show?</b> Today the page is empty then. Recommended: yes.</li>
<li><b>May the list of reports in Stats grow by 235 px on a phone, to hold its drawings?</b> Recommended: yes. If not, leave it out; no other place grows by more than 22 px.</li>
<li><b>May three places gain a few words?</b> Accuracy 4, By kind 7, Ranks 2, for units and names; the other seven lose 159 between them. Recommended: yes, or I trim until they do not.</li>
<li><b>One black button on a page: a rule for the whole site?</b> Recommended: yes, for pages. A window over a page keeps its own.</li>
<li><b>Which goes first?</b> Recommended: Coach, then Progress, then Errors and Ranked runs. Each is worth having alone.</li>
<li><b>Signed-in pages: a second sweep?</b> Recommended: yes, after the first releases.</li></ol></section>`;
