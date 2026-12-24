/* More sentences for an endless Fireworks show (games/fireworks.js),
   loaded only for one: eighty for each place, written for the game and
   held to the same limits as fireworks-lines.js. With the three acts'
   own, a show types for about 27 minutes at 100 wpm before one returns. */
import { PLACES } from "./fireworks-lines.js";
import { MORE_PLACES } from "./fireworks-far.js";

const MORE = {
  square: `
A tall candle burns in the cafe window.
The barber has left his chair on the walk.
Someone saved us a seat by the well.
The notes of a waltz drift down the lane.
A tired waiter leans on the lamp post.
Four old friends argue about the rain.
The bank steps make a good row of seats.
A girl counts the seconds between the bursts.
The stone lion has a scarf around his neck.
Snow would look fine on these roofs.
The milk cart rattles home without a load.
A loose shutter taps in the breeze.
The post office clock has its own ideas.
My neighbor knits without looking down.
A stray balloon climbs past the steeple.
The cobbler sings while he locks his door.
Bread is cooling on the bakery sill.
A small crowd gathers at the corner.
The puddles hold a second sky.
Our breath makes clouds of its own.
A paper boat sails around the fountain.
The twins have climbed the wagon wheel.
Everybody claps for the lamplighter.
The grocer gives away his last pears.
A door swings open and laughter spills out.
The painter forgot his ladder again.
Red petals blow across the paving stones.
A coachman pats his patient horse.
The school bell hangs quiet until Monday.
Lanterns swing between the plane trees.
A visitor asks the way to the station.
The dog has returned the other glove.
Two boys trade marbles under a cart.
The librarian reads by the open window.
A bold sparrow finishes our crumbs.
The iron gate sings on its hinges.
Someone has chalked a sun on the walk.
The choir hums before it begins.
A kettle whistles on the third floor.
The watchmaker winds every clock in the shop.
Coats are piled high on the bench.
A soft rain comes and goes without harm.
The old well has not run dry in years.
A tall man gives his place to a child.
The wind turns a page in the open book.
Our street has never looked so wide.
The chess players finish by candlelight.
A mother hums the tune from memory.
The awning drips on a sleeping cat.
Somebody rings the bell on the tram.
The square empties and then fills again.
A tailor waves from the upper floor.
Warm air rises from the bakery grate.
The poet at the next table looks up.
An empty swing moves in the small park.
The mayor dances with the baker.
A lost hat finds its owner at last.
The bricks glow red and then blue.
We share one umbrella between five.
A late train calls from the valley.
The fiddle has only three strings left.
Every chimney wears a little smoke.
A young couple dances past the statue.
The gardener leaves a rose on each step.
A clerk writes the date in blue ink.
The ice cart leaves a trail of drops.
Nobody hears the clock strike ten.
The last shop turns its sign around.
A basket of plums goes from hand to hand.
The drummer keeps time on a crate.
The arch throws its shadow over us.
A neighbor lends us a thick blanket.
The bridge at the end of town is lit.
Every window has a face in it.
The printer hangs fresh pages to dry.
A soldier writes home from the cafe.
The fountain runs again at midnight.
The street sweeper bows and moves on.
A child asks for one more and gets it.
The town will talk about this for years.`,
  harbor: `
The harbor smells of tar and oranges.
A seal looks at us and dives.
The night boat sounds its horn once.
Crabs hurry along the bottom of the wall.
A fisherman mends his net by feel.
The buoy bell rings with every swell.
Our feet hang over the edge of the dock.
A sailor teaches the children a knot.
The moon draws a road across the bay.
Fresh paint dries on an upturned boat.
The tide has left a star on the sand.
A gull steals bread from the cook.
The anchor comes up covered in weed.
Every rope has its own hook.
The old pier leans a little to the left.
A canvas sail dries in the yard.
The pilot boat runs out to meet a ship.
Lamps nod at the top of each mast.
The harbor cat waits for the fleet.
Cold spray lands on the back of my hand.
A row of shells marks the garden path.
The ferry carries more songs than people.
Someone whistles from the end of the pier.
The boat builder sweeps up the cedar chips.
A green wave folds under the dock.
The captain points out her favorite star.
An empty bottle rolls along the deck.
The water is black and then all gold.
A small crab has claimed my boot.
The oars drip while the rowers rest.
The gulls have given up on sleep.
We warm our hands around tin cups.
A flat stone skips six times and sinks.
The sea wall keeps the heat of the sun.
A bright kite is caught in the rigging.
The cook on the tug is frying onions.
A lone swimmer waves from the ladder.
The chart is held down with a mug.
The beach fires burn low and orange.
Every hull has a name and a story.
The night heron stands on one leg.
A wet dog shakes beside the best coats.
The crane bows over the quiet barges.
The harbor has seen worse weather than this.
A steady hand guides us to the slip.
The lamp room smells of oil and brass.
The breeze brings a tune from the yacht.
An eel slides away between the stones.
The dock boards count our steps.
A boy sells lemonade from a barrel.
The mist lifts just in time to see.
The sails are furled and tied for the night.
A pelican lands without any grace.
The keeper climbs his stairs once more.
Two rowboats race for the far steps.
The tide table is nailed to the door.
A bucket of clams sits in the shade.
The boatswain keeps his whistle in his cap.
Long shadows cross the drying nets.
The swell lifts every boat in turn.
A whale once came as far as the point.
The sea is never the same color twice.
The deck hand waves his cap at us.
We leave our shoes in a neat row.
The rope burns are worth the ride.
A ship in a bottle guards the bar.
The channel lights blink red and green.
The wake spreads out and disappears.
A storm lamp hangs from the last post.
The oyster beds lie bare at low tide.
The skipper trusts his knees about rain.
A warm wind comes in off the water.
The harbor wall is older than the town.
A raft of ducks drifts by in the dark.
The gangway bounces under our feet.
The last mooring line is made fast.
The smell of coffee crosses the water.
A child names every boat she sees.
The night tide is higher than the day.
The bay holds its breath along with us.`,
  fair: `
The ticket seller stamps our hands blue.
A pig in a bow tie wins the race.
The music starts before the horses move.
Somebody has let the geese out again.
The candle maker works in the open air.
A tall pie sits in the judging tent.
The wheel creaks and carries us up.
Our tickets blow away over the hedge.
A magician loses his own rabbit.
The cider is sharp and very cold.
Straw sticks to the hem of her coat.
A boy walks the fence like a rope.
The hill holds the last of the light.
The baker sells buns shaped like bears.
Two brass horns answer each other.
A sheep looks bored with its ribbon.
The tent pole hums in the wind.
The swing boats rise above the oaks.
Grandmother beats us all at ring toss.
The band takes off its heavy coats.
A lost child is found eating plums.
The big drum shakes the lemonade.
Someone juggles pears and drops only one.
The path down is steeper in the dark.
A tame crow tells fortunes for a nut.
The best view is from the hay cart.
Yellow flags snap along the ridge.
The potter lets me spin the wheel.
A pony refuses to be hurried.
We hear the crowd before we see it.
The weaver has sold her last blanket.
A string of bulbs swings over the stalls.
The tallest hat belongs to the smallest man.
The apples shine like polished stones.
The sky is wide from up here.
Our mittens hang from strings in our sleeves.
The dancers leave a ring in the grass.
A warm potato is as good as a glove.
The clown has the saddest eyes.
The mirror tent makes giants of us.
The farmer guesses the weight of the cake.
A blue balloon follows us home.
The wheel turns slower for the last ride.
Smoke from the chestnut stall drifts by.
The judges cannot agree on a pumpkin.
The puppet bows and then his master does.
A goat stands on the roof of its shed.
The gate squeaks a tune of its own.
Children roll down the hill in coats.
Every stall has a lantern and a stool.
The fiddler plays faster than we can dance.
A drop of honey falls on my sleeve.
The hay is stacked higher than the barn.
The old mule knows the way without us.
The ring master has lost his voice.
We trade a scarf for a jar of jam.
A single swallow circles the big tent.
The stars come out above the parking field.
The pancake line goes around the pond.
A shy girl wins the singing prize.
The scarecrow wears a better coat than I do.
The candy maker pulls sugar into ropes.
A lamb sleeps in the crook of his arm.
The whole hill leans in to listen.
The kettle drum starts the parade.
The mud has taken one of my boots.
A cheer goes up from the pie table.
The brook runs under the wooden steps.
The tents glow like lamps in a row.
An empty cart rolls down on its own.
The bee keeper sells candles by weight.
Our shadows are long and very thin.
The trumpet player saves his breath.
A quilt hangs from every rail.
The meadow is silver with dew.
We ride the wheel until the money is gone.
The harvest moon is late but welcome.
The night air tastes of smoke and mint.
A small band of owls joins the choir.
The road home begins at the oak.`,
};
export const MORE_LINES = Object.freeze(Object.fromEntries(Object.entries(MORE).map(([id, text]) => [id, Object.freeze(text.trim().split("\n"))])));
/* Every place, each with all its sentences. */
export const ENDLESS_PLACES = Object.freeze([...PLACES, ...MORE_PLACES].map((p) => ({ id: p.id, name: p.name, lines: [...p.acts.flatMap((a) => a.lines), ...(MORE_LINES[p.id] || [])] })));
/* An endless show's way round them: the one chosen, then the rest in an
   order of its own. */
export function routeFrom(id, rand = Math.random) {
  const rest = ENDLESS_PLACES.filter((p) => p.id !== id);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  return [ENDLESS_PLACES.find((p) => p.id === id) || ENDLESS_PLACES[0], ...rest];
}
