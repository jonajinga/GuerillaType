/* A race of two at one keyboard (plans/families.md, F7), without a page.

   Two people share the keys. The left half of the keyboard is one player's
   and the right half the other's, so each has words that their own half can
   type, and a key says by itself who pressed it.

   Each one's road is as long as what they usually type in RACE seconds, so a
   child of six and a grown person reach the line together when both do as
   they usually do. The train goes at that pace. Nothing is kept or sent. */
export const RACE = 30, WARM = 10, LATE = 1.8;
export const HALVES = [["qwert", "asdfg", "zxcvb"], ["yuiop", "hjkl", "nm"]];
export const sideOf = (ch) => HALVES.findIndex((h) => h.some((r) => r.includes(ch)));
const list = (s) => s.trim().split(/\s+/);
/* Words a child knows, by the half that types them. */
export const LEFT = list("cat red bed bee tree bear water seed feet sweet street crab bat rat wet car cart face race grass great dear deer read bread tea eat ate free web egg bag tag dad sea seat best west rest test fast vest wave cave brave save date gate star tart art bar crew tweet beard wax eggs dew add sad base greet breeze zebra feed tease");
export const RIGHT = list("moon milk hill lion pink look hook pool plum pony hop jump puppy holly jolly lily pull oil hum yolk pin lip lollipop onion pillow noon mini him you jam hoop loop my joy kin ink limp lump pump plump bull hilly mum pop moo no oh on up in million opinion ply phony lull nip hip pip link kiln union pupil poppy molly".replace(/pillow|bull|jam/g, ""));
export const BOTH = list("dog fish bird house apple cake ball train river cloud rain snow bread tiger monkey rabbit honey garden window pencil summer winter happy little yellow purple orange friend mother sister brother dragon castle ship island pirate rocket planet flower music dance button jungle frog duck horse sheep whale banana cookie pancake kitten blanket tunnel bridge");

/* Words without end, none twice until all have come. `most` keeps them short
   for somebody slow, to whom a long word is a long time. */
export function picker(words, most = 9, rand = Math.random) {
  const fit = words.filter((w) => w.length <= most); let bag = [], last = "";
  return () => { if (!bag.length) { bag = fit.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === last) bag.unshift(bag.pop()); } return (last = bag.pop()); };
}

/* Keys a second from a warm-up: from the first key to the last, so that a
   slow start is not held against anyone. Too few keys say little, and then a
   beginner's pace stands in. */
export const paceOf = (n, secs) => (n >= 4 && secs > 1 ? Math.max(0.35, Math.min(14, (n - 1) / secs)) : 0.6);
const middle = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/* The usual: the middle of the warm-up and every race since, the last ten. */
export const usualOf = (paces) => middle(paces.slice(-10));
export const roadOf = (usual) => Math.max(8, usual * RACE);

/* What is said at the end. Who was first is in the picture, and the train is
   what there was to beat. */
export function said(names, beat) {
  if (beat[0] && beat[1]) return "You both beat the train!";
  const i = beat.indexOf(true); return i < 0 ? "The train got there first." : `${names[i] || ["Left", "Right"][i]} beat the train!`;
}
