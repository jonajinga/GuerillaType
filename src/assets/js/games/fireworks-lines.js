/* What a Fireworks show is typed from (games/fireworks.js): three
   places, each a skyline and three acts of plain sentences written for
   the game, and the finale's short words. A place is one entry here and
   one drawing in games/fireworks-sky.js.

   A sentence has letters, spaces and one period, five to nine words,
   and nothing the word filter blocks (scripts/check-fireworks.mjs holds
   them to that). */

export const PLACES = Object.freeze([
  {
    id: "square", name: "Town square",
    acts: [
      { name: "The square", lines: [
        "Neighbors bring chairs out to the square.", "The baker hands out the last warm buns.",
        "A dog trots past with a stolen glove.", "Someone tunes a fiddle under the arch.",
        "The clock is slow but nobody minds.", "Children race around the dry fountain.",
        "Two sisters share a bench and a scarf.", "The lamps go out one after another.",
        "A man lifts his son onto his shoulders.", "The mayor forgets the end of her speech.",
        "Pigeons settle along the library roof.", "Everyone turns to face the north road.",
        "The flower stall is packing up its pails.", "A quiet falls and then a cheer.",
      ] },
      { name: "The streets", lines: [
        "Every balcony on Mill Street is full.", "The tailor watches from his front step.",
        "A bicycle leans against the green door.", "Light slides down the wet stones.",
        "The tram has stopped to let us look.", "Cats leave the wall for somewhere calm.",
        "A window opens and a radio plays.", "The butcher waves his apron at the sky.",
        "Smoke drifts over the row of shops.", "Three friends sit along the curb.",
        "The street smells of chestnuts and rain.", "A cook leans out to see the colors.",
        "Old posters flap on the corner wall.", "Even the night watchman looks up.",
      ] },
      { name: "The rooftops", lines: [
        "We climb the ladder with a full basket.", "The tiles still hold the heat of the day.",
        "From up here the river is a ribbon.", "Chimneys stand like people in a line.",
        "Someone has strung lights between the posts.", "The bell tower is close enough to touch.",
        "A kite from last spring hangs on a wire.", "Grandfather names each color as it falls.",
        "The whole valley answers with an echo.", "We pass the bread and count the bursts.",
        "The wind carries the smoke to the hills.", "Our shadows jump on the wall behind us.",
        "Nobody wants to be the first to leave.", "The last stair creaks as we go down.",
      ] },
    ],
  },
  {
    id: "harbor", name: "Harbor",
    acts: [
      { name: "The pier", lines: [
        "The planks are wet and the rail is cold.", "A boy drops his line between the posts.",
        "Nets hang to dry along the shed.", "The harbor master checks her watch.",
        "Green lamps mark the way to the steps.", "A gull walks the rail like a guard.",
        "Barrels stand in a row by the crane.", "The tide pulls softly at the ladder.",
        "Somebody sells hot soup from a cart.", "We find a place behind the coiled rope.",
        "The boards hum when the ferry docks.", "Salt dries white on our sleeves.",
        "An old sailor saves us two seats.", "The water repeats every light.",
      ] },
      { name: "The boats", lines: [
        "Small boats bump against their tires.", "The red tug has a new coat of paint.",
        "Flags hang still above the wide decks.", "A captain drinks tea in the wheelhouse.",
        "Ropes creak as the hulls lift and settle.", "The crew sits along the rail in a line.",
        "One mast is taller than the church.", "A lantern swings at the end of a boom.",
        "The fishing fleet is home for the night.", "Someone plays cards on a hatch cover.",
        "Ripples run from the bow to the wall.", "The cook throws scraps to the seals.",
        "Every deck has turned its lights down.", "A horn sounds twice across the bay.",
      ] },
      { name: "The far shore", lines: [
        "The lighthouse turns and never tires.", "Dark dunes rise behind the long beach.",
        "A fire burns where the campers sit.", "The point is a black line on the water.",
        "Waves fold over and slide back again.", "Two horses stand in the shallow surf.",
        "The sand gives back the colors above it.", "Somebody on the rocks swings a lamp.",
        "The last ferry crosses with a full deck.", "Clouds part and leave room for the stars.",
        "We hear each burst after we see it.", "The bay is smooth from shore to shore.",
        "Fog waits politely beyond the buoys.", "The lamp on the point winks good night.",
      ] },
    ],
  },
  {
    id: "fair", name: "Hill fair",
    acts: [
      { name: "The climb", lines: [
        "The path to the fair is lined with jars.", "Each jar holds a candle and some sand.",
        "Our boots are wet from the long grass.", "The wheel shows above the last fence.",
        "A donkey carries the drums up the hill.", "Somebody ahead of us starts a song.",
        "The gate is held open with a stone.", "We can hear the band before we see it.",
        "A paper lantern lights the ticket table.", "The hill is steeper than it was last year.",
        "Moths circle the lamp at the bend.", "She counts our coins and waves us in.",
        "The whole field smells of apples.", "A cold wind follows us to the top.",
      ] },
      { name: "The fair", lines: [
        "The wheel stops with us at the very top.", "A clown on stilts bows to the baby.",
        "The band knows four songs and plays them all.", "Warm sugar spins into a pink cloud.",
        "A goat has eaten the prize ribbon.", "The strong man is afraid of the geese.",
        "Every tent flap glows from the inside.", "He wins a spoon and holds it high.",
        "The painted horses go around once more.", "Someone wins a cake and shares it.",
        "A line forms for the smallest train.", "The juggler drops one and laughs.",
        "Bells ring when the hammer lands.", "The fortune teller wants to go home.",
      ] },
      { name: "The way home", lines: [
        "The tents come down in the lamplight.", "We walk home with straw in our hair.",
        "My little cousin sleeps through it all.", "The road is pale under a thin moon.",
        "Our pockets are heavy with walnuts.", "An owl follows us along the hedge.",
        "The music fades behind the first hill.", "We stop at the bridge and look back.",
        "One last spark falls into the wheat.", "The farm dog barks and then knows us.",
        "Someone left the porch lamp burning.", "The kettle is already on the stove.",
        "We hang our coats and say very little.", "The hill is dark and still again.",
      ] },
    ],
  },
]);
export const placeOf = (id) => PLACES.find((p) => p.id === id) || PLACES[0];

/* The finale's words: short, plain and quick under the hands. */
export const FINALE_WORDS = Object.freeze((
  "all and arch back ball band bell big blue boat bold both bright bring burn burst call cheer city clap clear cloud color come crowd dance dark dash day drum each east end every fall far fast fire flag flash fly gold good grand great green hall hand high hill home hour joy jump kite lamp land last late laugh left light line long look loud moon more near new night north now one open over park pink play red rise river road roof room round row sail sea shine show side sing sky small song south spark spin star stay street summer sun sweep tall time top torch tower town tree turn two up wall warm watch wave way west wheel white wide wild wind wing wish yard year yellow"
).split(" "));
