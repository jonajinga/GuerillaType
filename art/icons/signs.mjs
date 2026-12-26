/* The signs on buttons and beside states. They keep the shapes everyone knows, in the family's hand. */
import { capA } from "./draw.mjs";
import { EXTRA } from "./extra.mjs";
import { rect, circ, poly, round, star, bar, union, both, less, rim, grow, open } from "./kit.mjs";
import { turn, boxPts, ring } from "./versions.mjs";
const R = rect, C = circ, U = union, W = 2.3;
const S = (name, idea, words, draw) => ({ name, idea, words, draw });
const arrow = (a) => (t) => { const q = (p) => turn(p, a, 12, 12); t.ink(t.l(open(q([[12, 21.6], [12, 5]])), W), t.l(open(q([[4.4, 11], [12, 3.2], [19.6, 11]])), W)); };
const chev = (a) => (t) => t.ink(t.l(open(turn([[4, 16], [12, 8], [20, 16]], a, 12, 12)), W));
const eye = (t) => { t.ink(t.l("M1.6,12C4,7 7.6,4.8 12,4.8C16.4,4.8 20,7 22.4,12C20,17 16.4,19.2 12,19.2C7.6,19.2 4,17 1.6,12Z", 1.7)); t.ink(t.o(12, 12, 3.3)); };
const slash = (t) => { const s = bar(3, 3, 21.4, 21.4, 2 * t.thin); t.cut(grow(s, t.g)).ink(s); };
const spk = (t) => t.form(round([[1.2, 8], [6, 8], [12, 2.5], [12, 21.5], [6, 16], [1.2, 16]], 1.2), { foot: true, low: 0 });
const key = (t, m) => t.form(R(1.2, 1.8, 21.6, 20.4, 3.4), { marks: m });
const spin = (t) => t.ink(t.l("M5.4,7.4A8.6,8.6 0 1 1 3.6,14.4", W), poly([[2.2, 1.8], [10.6, 9.6], [2.2, 10.4]]));

/* Keep the Fire's nights: one flame at any size, the candle's dish, and a crescent. */
const flame = (x,y,k=1)=>{const q=(a,b)=>`${(x+a*k).toFixed(2)},${(y+b*k).toFixed(2)}`;return `M${q(0.3,0)}C${q(0.8,2.2)} ${q(3.3,3.4)} ${q(3.3,5.8)}C${q(3.3,7.8)} ${q(1.8,8.9)} ${q(0,8.9)}C${q(-1.8,8.9)} ${q(-3.3,7.8)} ${q(-3.3,5.8)}C${q(-3.3,3.6)} ${q(-0.6,2.6)} ${q(0.3,0)}Z`};
const dish = (t) => t.ink(t.b(3.2, 20.8, 17.6, 2.4, 1.1));
const moon = (x, y, r) => less(C(x, y, r), C(x + r * 0.55, y - r * 0.35, r * 0.86));
/* Stars joined by lines, and the land they stand over: Star by Star's nights. */
const joined = (t, p, links, w) => t.ink(...links.map(([a, b]) => bar(...p[a], ...p[b], w * t.thin)));
const LAND = "M0.8,23.4V21.2C4.6,19.2 8.6,18.8 12,19.4C15.8,20 19.6,19.8 23.2,18.4V23.4Z";
export const SIGNS = {
  check: S("Check", "Done, or chosen", "yes done selected", (t) => t.ink(t.l("M3,12.8L9.2,19L21.2,5.6", 2.5))),
  close: S("Close", "Shut this", "x remove", (t) => t.ink(t.l("M4.6,4.6L19.4,19.4M19.4,4.6L4.6,19.4", 2.4))),
  "chevron-right": S("Onward", "This leads on", "next open", chev(90)),
  "chevron-left": S("Back", "The way back", "previous", chev(-90)),
  "chevron-down": S("Open below", "This opens", "expand", chev(180)),
  "chevron-up": S("Close above", "This closes", "collapse", chev(0)),
  "arrow-right": S("Next", "The next one", "go", arrow(90)),
  "arrow-left": S("Previous", "The one before", "back", arrow(-90)),
  "arrow-up": S("Up", "It rose", "more higher", arrow(0)),
  "arrow-down": S("Down", "It fell", "less lower", arrow(180)),
  search: S("Search", "The glass", "find", (t) => t.ink(ring(10, 10, 8.6, 8.6 - 1.9 * t.thin), t.l("M17.6,17.6L21.4,21.4", 3.3))),
  play: S("Play", "Start", "go resume", (t) => t.form(round([[4.6, 1.8], [21.8, 12], [4.6, 22.2]], 2.2), {})),
  pause: S("Pause", "Wait here", "hold", (t) => { t.form(R(3.6, 2, 6.4, 20, 1.8), {}); t.form(R(14, 2, 6.4, 20, 1.8), {}); }),
  stop: S("Stop", "End it", "end", (t) => t.form(R(2.8, 2.8, 18.4, 18.4, 3), {})),
  "skip-paragraph": S("Skip the paragraph", "Two steps on", "forward", (t) => { t.form(round([[1.2, 4], [11.4, 12], [1.2, 20]], 1.4), { foot: false }); t.form(round([[12.2, 4], [22.4, 12], [12.2, 20]], 1.4), { foot: false }); }),
  "skip-track": S("Next track", "On to the next", "music", (t) => { t.form(round([[2.4, 2.6], [17, 12], [2.4, 21.4]], 1.8), {}); t.ink(R(18.8, 3, 2.6 * Math.sqrt(t.thin), 18, 1)); }),
  "skip-sentence": S("Skip the sentence", "One step on", "forward", (t) => { t.ink(R(2.6, 3, 2.6 * Math.sqrt(t.thin), 18, 1)); t.form(round([[8, 2.6], [22.4, 12], [8, 21.4]], 1.8), {}); }),
  restart: S("Start again", "Round to the beginning", "again repeat", spin),
  undo: S("Restart the paragraph", "Back the way you came", "undo", (t) => t.ink(t.l("M7,8.4H14.8A6.2,6.2 0 0 1 14.8,20.8H8", W), poly([[8.4, 2.4], [8.4, 14.4], [1.4, 8.4]]))),
  replay: S("Replay", "A run played again", "history recorded", (t) => { spin(t); t.ink(round([[10, 9.4], [15.6, 12.8], [10, 16.2]], 0.6)); }),
  sync: S("Synced", "The same on every device", "refresh", (t) => { t.ink(t.l("M3.4,10.6A8.8,8.8 0 0 1 18.8,6.6M20.6,13.4A8.8,8.8 0 0 1 5.2,17.4", W, "butt"), poly([[21.8, 2], [21.8, 10], [14, 8.4]]), poly([[2.2, 22], [2.2, 14], [10, 15.6]])); }),
  shuffle: S("Shuffle", "Any one of them", "random", (t) => { t.ink(t.l("M1.6,6.4H5.6C10,6.4 12.4,17.6 17,17.6M1.6,17.6H5.6C7.4,17.6 8.8,16 10,13.8M13.6,9C14.6,7.4 15.8,6.4 17,6.4", W, "butt"), poly([[16.4, 2], [22.8, 6.4], [16.4, 10.8]]), poly([[16.4, 13.2], [22.8, 17.6], [16.4, 22]])); }),
  switch: S("Switch over", "One for the other", "exchange", (t) => t.ink(t.l("M2,7.4H16M22,16.6H8", W, "butt"), poly([[15, 2.2], [22.4, 7.4], [15, 12.6]].map(([x, y]) => [x, y])), poly([[9, 11.4], [1.6, 16.6], [9, 21.8]]))),
  plus: S("Add", "One more", "increase", (t) => t.ink(t.l("M12,3V21M3,12H21", 2.5))),
  minus: S("Less", "One fewer", "decrease no", (t) => t.ink(t.l("M3,12H21", 2.6))),
  more: S("More", "What else there is", "ellipsis menu", (t) => t.ink(...[4, 12, 20].map((x) => t.o(x, 12, 2.4)))),
  drag: S("Drag", "Hold here to move it", "grip reorder", (t) => t.ink(...[8, 16].flatMap((x) => [4.4, 12, 19.6].map((y) => t.o(x, y, 2))))),
  info: S("Information", "More about this", "about", (t) => { t.form(C(12, 12, 10.8), { marks: [t.o(12, 6.6, 1.5), R(12 - 1.2 * t.thin, 9.8, 2.4 * t.thin, 7.2, 1)] }); }),
  question: S("What is this", "A question", "help", (t) => t.form(C(12, 12, 10.8), { marks: [t.l("M8.8,8.8C8.8,4.8 15.2,4.8 15.2,8.8C15.2,11.2 12,11.2 12,13.4", 2, "butt"), t.o(12, 16.2, 1.3)] })),
  alert: S("Something went wrong", "Take note", "error warning", (t) => t.form(round([[12, 1], [23.4, 21.8], [0.6, 21.8]], 2.4), { marks: [R(12 - 1.2 * t.thin, 7.4, 2.4 * t.thin, 6.4, 1), t.o(12, 16.4, 1.35)] })),
  worked: S("It worked", "All is well", "success ok", (t) => t.form(C(12, 12, 10.8), { marks: [t.l("M7.2,11.4L10.8,14.8L17,7.8", 2.2)] })),
  clock: S("Time", "When, or how long ago", "recent", (t) => t.form(C(12, 12, 10.8), { marks: [t.l("M12,6V12L15.6,14", 2)] })),
  timer: S("Timer", "A timed test", "seconds", (t) => { t.ink(R(8.6, 0.7, 6.8, 2.5, 1), R(11, 2, 2, 3), bar(18.2, 6.8, 20.9, 4.1, 2.2 * t.thin)); t.form(C(12, 13.8, 9.2), { marks: [t.l("M12,14L15.4,9.8", 2.1)] }); }),
  alarm: S("Deadline", "Time is nearly up", "boss alarm", (t) => { t.ink(R(9.6, 0.8, 4.8, 2.4, 1), R(1, 19.4, 22, 3.4, 1.4)); t.form("M4,18.4V12.4A8,8 0 0 1 20,12.4V18.4Z", { foot: false, marks: [t.o(12, 12.4, 2)] }); }),
  copy: S("Copy", "A second one", "clipboard", (t) => { t.ink(t.l("M5.4,16.4H4.4C2.8,16.4 1.8,15.4 1.8,13.8V4.4C1.8,2.8 2.8,1.8 4.4,1.8H13.4C15,1.8 16,2.8 16,4.4V5", 1.7, "butt")); t.form(R(7.4, 7.2, 15.6, 15.6, 2.6), {}); }),
  download: S("Save", "Down to your device", "export file", (t) => { t.ink(R(10.8, 1.4, 2.4 * Math.sqrt(t.thin), 9), poly([[5.6, 8.6], [18.4, 8.6], [12, 15.6]])); t.ink(t.l("M2.2,15.4V19.2C2.2,20.6 3,21.4 4.4,21.4H19.6C21,21.4 21.8,20.6 21.8,19.2V15.4", W)); }),
  share: S("Share", "Send it on", "send", (t) => { t.ink(R(10.9, 5.6, 2.2 * Math.sqrt(t.thin), 9.4), poly([[5.8, 7.4], [12, 0.8], [18.2, 7.4]])); t.ink(t.l("M7,10.4H4.8C3.4,10.4 2.6,11.2 2.6,12.6V19.4C2.6,20.8 3.4,21.6 4.8,21.6H19.2C20.6,21.6 21.4,20.8 21.4,19.4V12.6C21.4,11.2 20.6,10.4 19.2,10.4H17", 2)); }),
  link: S("Link", "Its address", "url chain", (t) => { const h = 2.2 * t.thin, T = (x, y) => round(turn(boxPts(x, y, 12.4, 7.4), -45, x + 6.2, y + 3.7), 3.6); const a = rim(T(1, 12.2), h), b = rim(T(10.6, 4.4), h); t.ink(less(b, grow(a, t.g * 0.7)), a); }),
  print: S("Print", "On paper", "printer", (t) => { t.ink(R(6, 1.2, 12, 4, 0.8)); t.form(R(1, 6.6, 22, 11.4, 2.2), { foot: false, marks: [t.o(18.6, 10.2, 1.2)] }); t.cut(R(5, 13, 14, 12)); t.form(R(6.2, 13.6, 11.6, 9.2, 1), { foot: false, marks: t.z ? [t.b(8.8, 17.4, 6.4, 1.6)] : [] }); }),
  trash: S("Delete", "Gone for good", "bin", (t) => { t.ink(t.b(2, 4, 20, 2.2), R(8, 1, 8, 3.6, 1.2)); t.form(round([[4.2, 7.6], [19.8, 7.6], [18.6, 23], [5.4, 23]], [0.5, 0.5, 2, 2]), { foot: false, marks: [t.v(9, 11, 1.7, 8), t.v(13.4, 11, 1.7, 8)] }); }),
  eraser: S("Clear", "Rubbed out", "reset", (t) => { const g = round(turn(boxPts(4, 5.6, 17, 9.4), -40, 12.5, 10), 2), h = both(g, poly([[-4, 12], [6.4, 4.2], [17, 17], [8, 26]])); t.form(g, { foot: false }); t.ink(h, R(9, 20.6, 13.6, 2.2 * t.thin, 1)); }),
  eye: S("Watching", "Seen", "show", eye),
  "eye-off": S("Hidden", "Not seen", "hide", (t) => { eye(t); slash(t); }),
  lock: S("Locked", "Not yet yours", "closed", (t) => { t.ink(t.l("M6.8,11V7.4A5.2,5.2 0 0 1 17.2,7.4V11", 2.1, "butt")); t.form(R(3, 10, 18, 13, 2.6), { marks: [t.v(11.1, 13.4, 1.8, 4)] }); }),
  passkey: S("Passkey", "The key to your door", "sign in key", (t) => { t.form(C(9, 7.2, 6.5), { foot: false }); t.ink(R(7.7, 13, 2.6 * Math.sqrt(t.thin), 10.4, 0.5), R(9, 15.4, 7.6, 2.3 * Math.sqrt(t.thin), 0.4), R(9, 20.4, 5.6, 2.3 * Math.sqrt(t.thin), 0.4)); }),
  signin: S("Sign in", "Through the door", "enter log", EXTRA.signin),
  maximize: S("Fill the screen", "Out to the corners", "zen full", (t) => t.ink(t.l("M8.6,2.6H4.8C3.4,2.6 2.6,3.4 2.6,4.8V8.6M15.4,2.6H19.2C20.6,2.6 21.4,3.4 21.4,4.8V8.6M2.6,15.4V19.2C2.6,20.6 3.4,21.4 4.8,21.4H8.6M21.4,15.4V19.2C21.4,20.6 20.6,21.4 19.2,21.4H15.4", W))),
  options: S("Options", "Set it to your liking", "filters sliders", (t) => { for (const [y, x] of [[4.4, 15.6], [12, 7.4], [19.6, 14]]) { t.ink(t.b(1.4, y - 0.85, 21.2, 1.7)); t.cut(R(x - 2.6 - t.g, y - 4, 5.2 + 2 * t.g, 8)); t.ink(R(x - 2.6, y - 3.1, 5.2, 6.2, 1.5)); } }),
  heart: S("Favorite", "You love it", "like life gift", (t) => t.form("M12,22C4.2,16.6 1.2,12.6 1.2,8.4C1.2,4.8 3.8,2.4 6.8,2.4C9.2,2.4 11,3.6 12,5.6C13,3.6 14.8,2.4 17.2,2.4C20.2,2.4 22.8,4.8 22.8,8.4C22.8,12.6 19.8,16.6 12,22Z", { low: 10 })),
  suggest: S("Suggest", "Given by hand", "kind friend", (t) => { t.ink("M12,12.6C8,9.8 6.4,7.8 6.4,5.4C6.4,3.2 8,1.8 9.7,1.8C10.8,1.8 11.6,2.4 12,3.4C12.4,2.4 13.2,1.8 14.3,1.8C16,1.8 17.6,3.2 17.6,5.4C17.6,7.8 16,9.8 12,12.6Z", t.l("M1.4,16.6C5,14.4 7.6,15.4 9.4,16.8H13.6C15.4,16.8 15.4,19.2 13.6,19.2H9.4M14.8,18.4L20,15.2C21.8,14.2 23.2,16 21.6,17.4L16,21.8H1.4", 1.8)); }),
  star: S("Star", "Marked", "favorite rating", (t) => t.form(round(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 5.6 : 11.6; return [12 + r * Math.cos(a), 12.8 + r * Math.sin(a)]; }), 0.7), { foot: false })),
  flame: S("Streak", "Days in a row", "fire", (t) => t.form("M12.8,0.8C13.2,6 20.4,8.6 20.4,15C20.4,20 16.8,23.2 12,23.2C7.2,23.2 3.6,20 3.6,15.4C3.6,12 5.6,9.8 7.2,7.4C8,9.4 8.8,10.2 9.8,10.4C11.6,7.6 11.2,4.2 12.8,0.8Z", { foot: false, marks: ["M12.2,13C12.8,14.8 15.4,15.6 15.4,17.8C15.4,19.4 14,20.4 12,20.4C10,20.4 8.6,19.4 8.6,17.8C8.6,15.6 11.4,15.2 12.2,13Z"] })),
  sparkle: S("Something special", "A gleam", "new delight", (t) => { const g = (x, y, r) => `M${x},${y - r}C${x + r * 0.14},${y - r * 0.3} ${x + r * 0.3},${y - r * 0.14} ${x + r},${y}C${x + r * 0.3},${y + r * 0.14} ${x + r * 0.14},${y + r * 0.3} ${x},${y + r}C${x - r * 0.14},${y + r * 0.3} ${x - r * 0.3},${y + r * 0.14} ${x - r},${y}C${x - r * 0.3},${y - r * 0.14} ${x - r * 0.14},${y - r * 0.3} ${x},${y - r}Z`; t.ink(g(9.6, 13.4, 9.4), g(19.2, 5, 4.6)); }),
  modifier: S("Modifiers", "The text, changed", "wand", (t) => { t.ink(bar(2, 22, 13.4, 10.6, 3 * Math.sqrt(t.thin)), bar(14.6, 9.4, 16.6, 7.4, 3 * Math.sqrt(t.thin))); for (const [x, y] of [[17, 1.4], [21.6, 7.2], [9.8, 3.8], [20, 14]]) t.ink(star(x, y + 0.6, 2.3 * Math.sqrt(t.thin), 0.5)); }),
  snowflake: S("Frozen", "Ice on the words", "cold", (t) => t.ink(...[0, 60, 120].flatMap((a) => { const q = (p) => turn(p, a, 12, 12); return [t.l(open(q([[12, 1.4], [12, 22.6]])), 1.9), ...(t.z ? [t.l(open(q([[8.8, 3], [12, 6.2], [15.2, 3]])), 1.7), t.l(open(q([[8.8, 21], [12, 17.8], [15.2, 21]])), 1.7)] : [t.l(open(q([[9, 2.6], [12, 5.4], [15, 2.6]])), 1.6), t.l(open(q([[9, 21.4], [12, 18.6], [15, 21.4]])), 1.6)])]; }))),
  pacer: S("Pacer", "A metronome: what the site plays, at a pace of its own", "site crew metronome company", (t) => {
    const d = round([[8.6, 1.6], [15.4, 1.6], [20.4, 22.4], [3.6, 22.4]], 1.6), arm = union(bar(12, 15.4, 17.6, 2.2, 2 * t.thin), t.o(16.2, 5.4, 2.1));
    t.form(d);
    if (t.on) t.cut(grow(arm, t.g)).ink(less(arm, d));
    else t.ink(arm);
  }),
  ghost: S("Ghost", "The run you are racing", "racer recorded", (t) => t.form("M3,22.4V11.4C3,5.2 6.8,1.4 12,1.4C17.2,1.4 21,5.2 21,11.4V22.4L17.8,19.6L14.8,22.4L12,19.6L9.2,22.4L6.2,19.6Z", { foot: false, marks: [t.o(8.6, 10.4, 1.7), t.o(15.4, 10.4, 1.7)] })),
  bug: S("Typo", "The bug in the text", "boss error", (t) => { t.ink(t.l("M6,9.6L2,7M18,9.6L22,7M5.4,14.4H1.4M18.6,14.4H22.6M6.6,18.4L2.8,21.6M17.4,18.4L21.2,21.6M9.2,5L7.2,1.8M14.8,5L16.8,1.8", 1.8)); t.form(R(5.6, 4, 12.8, 18.8, 6.2), { foot: false, over: false, marks: [t.b(5.6, 9.4, 12.8, 1.7, 0), t.v(11.15, 10, 1.7, 12, 0)] }); }),
  sword: S("Duel", "One sword", "race fight", (t) => { t.form(poly([[21.8, 2.2], [21.4, 6.6], [10.4, 17], [7, 13.6], [17.4, 2.6]]), { foot: false }); t.ink(bar(4, 11.4, 12.6, 20, 2.4 * Math.sqrt(t.thin)), bar(7.4, 16.6, 3, 21, 2.4 * Math.sqrt(t.thin)), t.o(2.8, 21.2, 1.7)); }),
  aim: S("Accuracy", "On the mark", "crosshair", (t) => { t.ink(ring(12, 12, 8.2, 8.2 - 1.9 * t.thin), t.v(11, 0.8, 2, 6.4), t.v(11, 16.8, 2, 6.4), t.b(0.8, 11, 6.4, 2), t.b(16.8, 11, 6.4, 2), t.o(12, 12, 1.5)); }),
  goal: S("Goal", "What you aim at", "target", (t) => t.form(C(12, 12, 10.9), { marks: [ring(12, 11.4, 6, 6 - 1.8 * t.thin), t.o(12, 11.4, 1.6)] })),
  finish: S("Finish", "The end of the run", "flag", (t) => { t.ink(R(3, 1, 2.2 * Math.sqrt(t.thin), 22, 0.8)); t.form(round([[5.2, 2.4], [21.6, 2.4], [17.6, 8.4], [21.6, 14.4], [5.2, 14.4]], [0.2, 1, 0.5, 1, 0.2]), {}); }),
  honor: S("Honor", "It was earned", "award ribbon", (t) => { t.form(C(12, 8.6, 7.8), { foot: false, marks: [star(12, 9, 4.2, 0.5)] }); const r = poly([[7, 14.6], [17, 14.6], [17.6, 23.4], [12, 20.4], [6.4, 23.4]]); t.ink(less(r, grow(C(12, 8.6, 7.8), t.g * 0.8))); }),
  verified: S("Confirmed", "Known to be you", "badge", (t) => { const n = 10; t.form(round(Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n, r = i % 2 ? 9.2 : 11.4; return [12 + r * Math.cos(a), 12 + r * Math.sin(a)]; }), 1.4), { foot: false, marks: [t.l("M7.4,12.2L10.8,15.4L16.8,8.6", 2.2)] }); }),
  "trend-up": S("Improving", "Above your usual", "rise", (t) => t.ink(t.l("M2,18.4L8.6,11.8L12.6,15.8L20,8", W), poly([[14, 4.4], [22.6, 4.4], [22.6, 13]]))),
  "trend-down": S("Below your usual", "It slipped", "fall", (t) => t.ink(t.l("M2,5.6L8.6,12.2L12.6,8.2L20,16", W), poly([[14, 19.6], [22.6, 19.6], [22.6, 11]]))),
  table: S("As a table", "The figures in rows", "show numbers", (t) => t.form(R(1.4, 2, 21.2, 20, 2.4), { foot: false, marks: [R(1.4, 2, 21.2, 5.6, 2.2), t.b(1.4, 13.8, 21.2, 1.6, 0), t.v(9, 7, 1.6, 15, 0)] })),
  tag: S("Tag", "What you called it", "label run", (t) => t.form(round([[1.6, 1.6], [12, 1.6], [22.8, 12.4], [12.4, 22.8], [1.6, 12]], [2.4, 1, 1.8, 1.8, 1]), { foot: false, marks: [t.o(7.2, 7.2, 1.8)] })),
  note: S("Note", "Something written here", "sticky", (t) => { t.form(round([[2.2, 2.2], [21.8, 2.2], [21.8, 14.4], [14.4, 21.8], [2.2, 21.8]], [2.6, 2.6, 0.6, 0.6, 2.6]), { foot: false }); t.ink(poly([[13.6, 21.8], [13.6, 13.6], [21.8, 13.6]])); }),
  collect: S("Add to a collection", "One more in the list", "list plus", (t) => t.ink(t.b(1.6, 4, 20.8, 2.1), t.b(1.6, 10.9, 9.6, 2.1), t.b(1.6, 17.8, 9.6, 2.1), t.l("M18,11V21M13,16H23", 2.2))),
  mute: S("Sound off", "Silent", "mute quiet", (t) => { spk(t); t.ink(t.l("M16,8.8L22.2,15.2M22.2,8.8L16,15.2", 2.1)); }),
  offline: S("Connection lost", "No signal", "wifi", (t) => { t.ink(t.l("M1.8,9.2A14.6,14.6 0 0 1 22.2,9.2M5.6,13.6A9,9 0 0 1 18.4,13.6", 2), t.o(12, 18.8, 2.2)); slash(t); }),
  live: S("Live", "Happening now", "signal air", (t) => { t.ink(t.o(12, 12, 2.6), t.l("M7.4,7A7,7 0 0 0 7.4,17M16.6,7A7,7 0 0 1 16.6,17M3.8,3.6A11.8,11.8 0 0 0 3.8,20.4M20.2,3.6A11.8,11.8 0 0 1 20.2,20.4", 1.9)); }),
  video: S("Make a video", "The camera", "film", (t) => { t.form(R(1, 4.4, 15, 15.2, 2.6), {}); t.ink(round([[17.4, 10], [23, 6], [23, 18], [17.4, 14]], 0.8)); }),
  shift: S("Shift", "The shift key", "capital", (t) => t.form(round([[12, 1.4], [22.6, 12.4], [17, 12.4], [17, 21.6], [7, 21.6], [7, 12.4], [1.4, 12.4]], [0.8, 0.8, 0.3, 1.2, 1.2, 0.3, 0.8]), { foot: false })),
  caps: S("Caps Lock", "It is on", "capitals", (t) => { t.form(round([[12, 0.8], [22.6, 11.4], [17, 11.4], [17, 17.4], [7, 17.4], [7, 11.4], [1.4, 11.4]], [0.8, 0.8, 0.3, 0.8, 0.8, 0.3, 0.8]), { foot: false }); t.ink(R(7, 19.6, 10, 3, 1)); }),
  return: S("Return", "The return key", "enter", (t) => t.ink(t.l("M20.6,3.4V11.4C20.6,13 19.8,13.8 18.2,13.8H7", W, "butt"), poly([[8.4, 7.6], [8.4, 20], [1.2, 13.8]]))),
  backspace: S("Backspace", "Take the last letter back", "delete key", (t) => t.form(round([[8, 3.6], [23, 3.6], [23, 20.4], [8, 20.4], [0.8, 12]], [1.4, 2.4, 2.4, 1.4, 1.4]), { foot: false, marks: [t.l("M11.8,8.6L18.4,15.4M18.4,8.6L11.8,15.4", 2)] })),
  quarters: S("Your quarters", "Your cot, made up", "room bed house", (t) => { t.ink(R(1, 4, 2.4 * Math.sqrt(t.thin), 18, 0.8), R(20.8, 9.6, 2.4 * Math.sqrt(t.thin), 12.4, 0.8)); t.form(R(3.2, 11.4, 17.8, 7.4, 0.8), { low: 13 }); t.ink(R(4.8, 6.6, 6.6, 3.4, 1.4)); }),
  gift: S("Give", "A present with its bow", "gift present friend box", (t) => { t.form(R(2.6, 11.4, 18.8, 11.4, 1.6), { foot: false, marks: [t.v(10.8, 11.4, 2.4, 11.4, 0)] }); t.z ? t.form(R(0.9, 6.8, 22.2, 5, 1.2), { foot: false, marks: [t.v(10.8, 6.8, 2.4, 5, 0)] }) : t.ink(R(0.9, 6.8, 22.2, 4.2, 1.2)); t.ink(t.l("M12,6.4C10.6,2.6 8.6,1.2 6.9,1.5C4.8,1.9 4.9,5 7.2,6M12,6.4C13.4,2.6 15.4,1.2 17.1,1.5C19.2,1.9 19.1,5 16.8,6", 1.9)); }),
  wear: S("Wear it", "The shirt", "clothes put on", (t) => { const shirt = round([[7.6, 1.8], [16.4, 1.8], [23, 6.4], [20, 11.4], [17.6, 10.2], [17.6, 22.4], [6.4, 22.4], [6.4, 10.2], [4, 11.4], [1, 6.4]], [0.8, 0.8, 1, 1, 0.3, 1.4, 1.4, 0.3, 1, 1]); t.form(shirt, { marks: [both(C(12, 1.4, 4.2), shirt)] }); }),
  buy: S("Buy", "A bag from the Shop", "shopping get coins", (t) => { t.form(round([[3.2, 7.4], [20.8, 7.4], [22.2, 22.8], [1.8, 22.8]], [1.2, 1.2, 2, 2]), {}); t.ink(t.l("M7.6,11.4V6.2A4.4,4.4 0 0 1 16.4,6.2V11.4", 1.9)); }),
  unwish: S("Take off the wishlist", "The heart, struck through", "remove unlike", (t) => { SIGNS.heart.draw(t); slash(t); }),
  edit: S("Change", "The pencil", "edit write price", (t) => { t.form(round(turn([[8.6, 0.8], [15.4, 0.8], [15.4, 16.6], [12, 23.4], [8.6, 16.6]], 45, 12, 12), [1.4, 1.4, 0.3, 0.4, 0.3]), { foot: false }); t.ink(both(poly(turn([[8, 4.4], [16, 4.4], [16, 6.6], [8, 6.6]], 45, 12, 12)), poly(turn([[8.6, 0], [15.4, 0], [15.4, 17], [8.6, 17]], 45, 12, 12))), poly(turn([[10.2, 19.8], [13.8, 19.8], [12, 23.4]], 45, 12, 12))); }),
  "tell-me": S("Tell me", "The bell", "notify when listed alert", (t) => { t.ink(t.o(12, 2.3, 1.6), t.l("M9.2,21.6A3,3 0 0 0 14.8,21.6", 2)); t.form("M2.4,18.8C4.4,16.6 4.8,14 4.8,10.4C4.8,6 7.8,3 12,3C16.2,3 19.2,6 19.2,10.4C19.2,14 19.6,16.6 21.6,18.8Z", { foot: true }); }),
  date: S("A date", "A leaf of the calendar", "day when opens", (t) => { t.form(R(1.7, 3.3, 20.6, 19.3, 2.8), {}); t.ink(R(1.7, 5.3, 20.6, 2.7), R(6.2, 0.7, 1.8, 4.6, 0.9), R(16, 0.7, 1.8, 4.6, 0.9), ...(t.z ? [6.4, 11, 15.6].flatMap((x) => [R(x, 10.8, 2.2, 2.2, 0.4), R(x, 15.2, 2.2, 2.2, 0.4)]).slice(0, 5) : [R(6.4, 12, 4, 4, 0.5)])); }),
  leave: S("Leave", "Out by the door", "exit quit sign out", (t) => t.ink(t.l("M13,2.6H5.4C3.8,2.6 2.8,3.6 2.8,5.2V18.8C2.8,20.4 3.8,21.4 5.4,21.4H13", 2.1), t.l("M8.8,12H17", 2.2, "butt"), poly([[15.4, 6.4], [22.6, 12], [15.4, 17.6]]))),
  offer: S("Make an offer", "Coins in an open hand", "trade bid pay", (t) => { t.form(C(12.6, 6.2, 5.4), { foot: false, marks: [t.v(11.6, 3.8, 2, 4.8, 0.4)] }); t.ink(t.l("M1.4,16.6C5,14.4 7.6,15.4 9.4,16.8H13.6C15.4,16.8 15.4,19.2 13.6,19.2H9.4M14.8,18.4L20,15.2C21.8,14.2 23.2,16 21.6,17.4L16,21.8H1.4", 1.8)); }),
  "fire-short": S("Short night", "A short candle", "keep the fire night camp five waves candle", (t)=>{t.ink(flame(12,6.4,.84));t.form(R(7,15,10,6.8,1.4),{foot:false});dish(t)}),
  "fire-long": S("Long night", "A tall candle", "keep the fire night camp eight waves candle", (t)=>{t.ink(flame(12,0.3,.8));t.form(R(8.4,8.6,7.2,13,1.4),{foot:false});dish(t)}),
  "fire-calm": S("One at a time", "A moth at rest", "keep the fire night camp moth calm creature", (t)=>{t.ink(t.l('M10.8,6.4C10.2,3.8 8.6,2.2 6.4,1.8',1.4),t.l('M13.2,6.4C13.8,3.8 15.4,2.2 17.6,1.8',1.4));const L='M12.4,7.2C8,7.6 2.4,12.6 0.9,18.2C0.6,19.6 1.6,20.6 3,20.4C6.4,20 9.4,20.6 12.4,22.4Z',Rr='M11.6,7.2C16,7.6 21.6,12.6 23.1,18.2C23.4,19.6 22.4,20.6 21,20.4C17.6,20 14.6,20.6 11.6,22.4Z';t.form(L,{foot:false,marks:t.z?[t.o(6.7,15.6,1.6)]:[]});t.form(Rr,{foot:false,marks:t.z?[t.o(17.3,15.6,1.6)]:[]});t.cut(R(9.9,4.4,4.2,18.6,2.1)).ink(R(10.6,5.2,2.8,17.4,1.4))}),
  "fire-tonight": S("Tonight", "The moon on a calendar's leaf", "keep the fire night camp daily date moon calendar", (t)=>{for(const x of [7.2,16.8])t.ink(t.v(x-1,.6,2,4.4,1));t.form(R(1.4,3,21.2,20,3.4));t.ink(moon(11.4,12.2,t.at3(5.2,5.2,5.2)))}),
  "fire-watch": S("The watch", "A lantern kept burning", "keep the fire night camp lantern endless", (t)=>{t.ink(t.on?C(12,2.6,2.2):less(C(12,2.7,2.5),C(12,2.7,t.at3(.9,1,1.1))));t.ink(round([[9.2,4.6],[14.8,4.6],[19.4,8.8],[4.6,8.8]],[.5,.5,1,1]));t.form(round([[6.2,8],[17.8,8],[18.8,20.4],[5.2,20.4]],[.6,.6,1,1]),{foot:false});t.ink(flame(12,10,t.at3(.94,.96,.98)));t.ink(R(3.6,20,16.8,3.2,1.2))}),
  "one-figure": S("One constellation", "One figure of joined stars", "star by star night kite", (t) => { const p = [[12, 3], [19.8, 10], [12, 16], [4.2, 10], [12, 21.4]]; joined(t, p, [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]], 1.5); t.ink(...p.map((q) => t.o(...q, 2.3))); }),
  "day-figure": S("Daily constellation", "Joined stars on a calendar's leaf", "star by star daily day calendar", (t) => { for (const x of [7.2, 16.8]) t.ink(t.v(x - 1, 0.6, 2, 4.4, 1)); t.form(R(1.4, 3, 21.2, 20, 3.4)); const p = [[6.6, 9.2], [16.8, 7.8], [12.6, 15.2]]; joined(t, p, [[0, 1], [1, 2], [2, 0]], 1.4); t.ink(...p.map((q) => t.o(...q, 2.1))); }),
  "north-night": S("Northern night", "The Dipper over the land", "star by star night north sky", (t) => { const p = t.z ? [[2.4, 2.6], [7.4, 3.8], [11, 7.8], [12.6, 14.8], [19.6, 14.6], [21.6, 6.8]] : [[2.4, 2.8], [8.6, 5.8], [11.6, 14.2], [19.8, 14], [21.4, 5.8]], n = p.length - 1; joined(t, p, [...p.slice(1).map((_, k) => [k, k + 1]), [n, t.z ? 2 : 1]], 1.4); t.ink(...p.map((q) => t.o(...q, t.z ? 1.85 : 2)), LAND); }),
  "south-night": S("Southern night", "The Southern Cross over the land", "star by star night south sky", (t) => { const p = [[12.8, 2.4], [11.2, 15.6], [4.8, 8.4], [19.2, 6.4]]; joined(t, p, [[0, 1], [2, 3]], 1.4); t.ink(...p.map((q) => t.o(...q, 2.2)), LAND); }),
  "town-square": S("Town square", "The town clock between two trees", "fireworks scene tower", (t) => { for (const x of [3.9, 20.1]) t.ink(t.o(x, 14.4, 3.2), t.v(x - 0.9, 16, 1.8, 6)); t.form(poly([[8.4, 22], [8.4, 7.8], [7.2, 7.8], [12, 0.7], [16.8, 7.8], [15.6, 7.8], [15.6, 22]]), { foot: false, over: true, marks: [t.o(12, 11, t.z ? 2 : 1.8), ...(t.z ? [t.b(8.4, 15.4, 7.2, 1.7, 0)] : [])] }); t.ink(R(0.8, 21, 22.4, 2.2, 0.6)); }),
  harbor: S("Harbor", "A sailboat on the water", "fireworks scene boat sea", (t) => { t.ink(t.v(11, 1, 2, 14.4, 0.4)); t.form(round([[14.2, 3.2], [21.2, 13], [14.2, 13]], [0.4, 0.8, 0.4]), { foot: false }); t.form(round([[9.8, 5.6], [9.8, 13], [4.2, 13]], [0.4, 0.4, 0.8]), { foot: false }); t.form(round([[1.6, 14.8], [22.4, 14.8], [19, 19.6], [5, 19.6]], [0.6, 0.6, 1.8, 1.8]), { foot: false }); t.ink(t.l("M1,22.2C3.6,20.8 5.8,20.8 8.4,22.2C11,23.4 13,23.4 15.6,22.2C18.2,20.8 20.4,20.8 23,22.2", 1.7)); }),
  "hill-fair": S("Hill fair", "The big wheel on its rise", "fireworks scene ferris", (t) => { const n = t.z ? 8 : 6, at = (r, i) => { const a = ((i * 360) / n + (t.z ? 22.5 : 30)) * Math.PI / 180; return [12 + r * Math.cos(a), 9.6 + r * Math.sin(a)]; }; t.ink(ring(12, 9.6, 6.9, 6.9 - 1.6 * t.thin)); for (let i = 0; i < n; i++) { if (i < n / 2) t.ink(bar(...at(6.4, i), ...at(-6.4, i), t.at3(1.7, 1.2, 1.1))); t.ink(C(...at(7.4, i), t.z ? 1.65 : 1.9)); } t.ink(bar(12, 9.6, 7.4, 20.6, 1.8 * t.thin), bar(12, 9.6, 16.6, 20.6, 1.8 * t.thin), "M0.8,23.2C4,20.4 8,19.2 12,19.2C16,19.2 20,20.4 23.2,23.2Z"); }),
  endless: S("Endless", "A rocket's trail that never ends", "fireworks forever again", (t) => { t.ink(t.l("M18,8.2C13,8.6 11.4,18.2 6.2,18.2A4.9,4.9 0 0 1 6.2,8.4C11.2,8.4 12.8,18.2 18,18.2C21,18.2 22.8,16.4 22.8,14", 2.2)); t.cut(C(18.8, 6.6, 4.7 + t.g * 0.5)).ink(star(18.8, 6.8, 5, 0.45)); }),
  /* The sections of a result's Details. Replay and Missions there show the family's own. */
  "to-train": S("What to train", "A key in the sights", "coaching practice next focus", (t) => { t.ink(t.l("M1.9,6.4V4.4C1.9,2.8 2.8,1.9 4.4,1.9H6.4M17.6,1.9H19.6C21.2,1.9 22.1,2.8 22.1,4.4V6.4M1.9,17.6V19.6C1.9,21.2 2.8,22.1 4.4,22.1H6.4M22.1,17.6V19.6C22.1,21.2 21.2,22.1 19.6,22.1H17.6", 2)); t.form(R(5.4, 5.4, 13.2, 13.2, 2.6), {}); }),
  "against-record": S("Against your record", "This run, and the mark it is set against", "compared best usual", (t) => { t.form(R(2.6, t.z ? 9 : 9.4, 7.6, t.z ? 13.8 : 13.4, 1.4), {}); t.form(R(13.8, 3.4, 7.6, 19.4, 1.4), {}); t.ink(...(t.z ? [1.2, 5.2, 9.2] : [1.2, 6.6]).map((x) => R(x, 3.4, t.z ? 2.5 : 3.6, 2 * t.thin, 0.4))); }),
  "speed-line": S("Speed", "The run's line in its frame", "chart graph wpm", (t) => t.ink(t.l("M2,1.6V19.4C2,20.8 2.8,21.6 4.2,21.6H22.4", 2.1), t.l("M6.4,15.4L10.6,8.4L14.8,12.6L21.6,4", 2.2))),
  words: S("Words", "Three words, the middle one underlined", "missed slow typed", (t) => t.ink(t.b(1, 2.2, 11, 3.6, 1.2), t.b(1, 8.8, 21.6, 3.6, 1.2), t.b(1, 14.2, 21.6, 1.7, 0.3), t.b(1, 19, 14.6, 3.6, 1.2))),
  earned: S("Earned", "A coin beside a ribbon", "coins honors medal pay", (t) => { t.form(C(8.2, 8.2, 7.4), { foot: false, marks: [t.v(7.2, 5, 2, 6.4, 0.4)] }); t.form(poly([[14, 9.4], [22.8, 9.4], [22.8, 23.2], [18.4, 19.6], [14, 23.2]]), { foot: false, over: true }); }),
  "run-log": S("Run log", "The clipboard, two lines filled in", "this run settings details", (t) => { t.form(R(2.8, 3, 18.4, 19.8, 2.4), { marks: [t.b(6.8, 10, 10.4, 1.9), t.b(6.8, 14.2, 6.6, 1.9)] }); t.form(R(7.6, 0.8, 8.8, 5, 1.4), { foot: false, over: true }); }),
  mountain: S("As land", "High ground and low", "hills slow keys map", (t) => { t.form(round([[8.6, 3], [16.8, 21.6], [0.8, 21.6]], [1, 1.2, 1.2]), { foot: true, low: 12 }); t.form(round([[16.6, 9.6], [23.2, 21.6], [10.4, 21.6]], [1, 1.2, 1.2]), { over: true, foot: true, low: 14 }); }),
  bolt: S("Quick", "A stroke of lightning", "power fast", (t) => t.form(round([[14.6, 0.8], [3.4, 13.6], [10.6, 13.6], [8.6, 23.2], [20.6, 9.6], [13.2, 9.6]], 0.7), { foot: false })),
  outside: S("Another site", "Out of the box", "external leaves link", (t) => { t.ink(t.l("M10,4.6H5.2C3.6,4.6 2.6,5.6 2.6,7.2V18.8C2.6,20.4 3.6,21.4 5.2,21.4H16.8C18.4,21.4 19.4,20.4 19.4,18.8V14", 2)); t.ink(t.l("M10.6,13.4L19,5", 2.2), poly([[13.4, 1.6], [22.4, 1.6], [22.4, 10.6]])); }),
  finished: S("Read to its end", "The open book, checked", "read done", (t) => { t.ink(t.l("M2,3.6C6,2.8 9.6,3.2 12,5.2C14.4,3.2 18,2.8 22,3.6V10M2,3.6V18.4C5.4,17.8 8.4,18 10.6,19.4", 2), t.v(11, 5, 2, 9), t.l("M13,18.2L16.2,21.4L22.4,14.4", 2.3)); }),
  "keyboard-off": S("Close the keyboard", "Put it away", "hide", (t) => { t.form(R(1, 1.6, 22, 13, 2.4), { foot: false, marks: [...[4.4, 8.8, 13.2, 17.6].map((x) => R(x, 5, 2, 2)), t.b(7, 9.6, 10, 1.8)] }); t.ink(poly([[6.8, 17], [17.2, 17], [12, 22.8]])); }),
};
