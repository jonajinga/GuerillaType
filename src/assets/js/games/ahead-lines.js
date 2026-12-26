/* The passages of Eyes Ahead (plans/new-games.md, section 10): our own, a
   night drive each, in small letters with no marks, since the race is typed
   so. Sentences and not loose words: reading ahead is a skill of reading. A
   passage is cut at a word's end to about LENGTH words. Loaded for this way
   to play alone. */
export const LENGTH = 50;
export const PASSAGES = [
  "the road runs out of town past the mill and the last lamp and then there is only the dark and the white line and what the lights can find a gate a hare a sign for a place you have never been and the hills come up slowly on the left like something waking",
  "after the bridge the road bends down to the river and follows it for an hour the water shows now and then between the trees flat and pale under the moon a heron stands in the shallows and does not look up as you pass and the reeds lean over in the wind",
  "the pass is closed in winter but tonight it is clear and the stars sit close on the ridge you climb in low gear past the snow poles and the stone hut where the road men sleep and at the top you stop for a moment to look at the valley below",
  "you pass a barn with one window lit and a dog that runs beside you to the end of its fence and then the fields open and the wind comes across them smelling of cut hay and rain the radio finds a station and loses it and finds it again",
  "the engine is warm and the night is long and nobody is waiting so you let the miles go by one after another a town comes up out of the dark with its square and its clock and one cafe still open and then it is behind you and the road is yours again",
  "there is a place where the road meets the sea and runs beside it on a low wall the waves come in white out of the dark and fall back and the lights of a boat move slowly along the edge of the world you open the window to hear it",
  "rain begins on the far side of the forest a few drops at first and then all at once and the road shines like a river the wipers keep their slow time and the trees stand close on both sides and somewhere ahead a single light shows where the road turns",
  "near midnight the road crosses the plain as straight as a ruled line and the sky is so wide that you can watch a storm a long way off and never hear it the fence posts go by and a train keeps pace for a while with all its windows bright",
  "you remember this road from years ago in daylight the orchard on the hill the white house the pond where the geese stood now it is all shapes and the lights pick out one thing at a time a mailbox a branch a pair of eyes low in the grass",
  "the fuel is low so you stop at a station that stands alone under its one tall lamp a boy comes out to work the pump and asks where you are going and you tell him and he nods as if he knew the place and wishes you a good road",
  "past the last farm the road begins to climb and the air turns cold and thin the lights of the valley drop away behind you until they are a handful of sparks and ahead there is the dark shape of the mountain and above it more stars than you can count",
  "toward morning the sky ahead turns from black to deep blue and then to gray and the first birds cross the road you see the fields again and the hedges and a farmer walking out to his gate and you find that you are smiling and nearly home",
];
/* One passage by chance, cut to LENGTH words. */
export function aheadText(rand = Math.random) {
  return PASSAGES[Math.floor(rand() * PASSAGES.length) % PASSAGES.length].split(" ").slice(0, LENGTH).join(" ");
}
