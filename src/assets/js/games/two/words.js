/* The words of the race of two (games/two/rules.js), for English: plain ones
   a child knows, and short, since one hand's half of a keyboard types them.
   The race asks for those a half can type in the layout chosen, so the list
   is one, and which half a word belongs to is worked out. In another
   language the words are that language's commonest (games/words.js).
   scripts/check-race-of-two.mjs reads them against the word filter. */
export default `
cat red bed bee tree bear water seed feet sweet street crab bat rat wet car cart face race grass great dear deer read
eat ate free web egg bag tag dad sea seat best west rest test fast vest wave cave brave save date gate star tart art
bar crew beard wax dew add sad base greet breeze zebra feed taste bread
moon milk hill lion pink look hook pool plum pony hop jump puppy holly jolly lily pull oil hum lip lollipop onion noon
mini him you hoop loop my joy pin ink lump pump hilly mum pop moo no oh on up in million opinion hip pip link union
pupil poppy yolk
dog fish bird house apple cake ball train river cloud rain snow tiger monkey rabbit honey garden window pencil summer
winter happy little yellow purple orange friend mother sister brother dragon castle ship island pirate rocket planet
flower music dance button jungle frog duck horse sheep whale banana kitten blanket tunnel bridge
sand hand land tea ten net nut hat hen tin tent nest sun sit sing song son stone note hot toast teeth tooth one two three
this that these those then and ant hand eight night sea shoe sheet need seen tennis nose rose road robin rose
dad bad drag glad pat tap trap start grab card draw wag rag fat raft craft past scarf brass swap wrap far tar warp wasp tax
mat map ham math dash crash trash march chart smart arm warm bath watch catch match star
hen hole home honk join knee like lime line mile mine money mole more nine oil only hello hi knee jelly
fun pine pie open fly funny penny fine file life knife pile pole poke joke eye key fill full pull
`.trim().split(/\s+/).filter((w, i, all) => all.indexOf(w) === i);
