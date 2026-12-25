/* Eighteen more places a Fireworks show can be typed in, seven of them here,
   six in fireworks-beyond.js, and five in fireworks-wider.js, in the form of
   fireworks-lines.js and under its limits: three acts each, fourteen
   sentences to an act, written for the game. Loaded only when one of them is
   chosen, or for an endless show. What is said of the Moon and of Mars is true
   of them. */
import { T as BEYOND } from "./fireworks-beyond.js";
import { T as WIDER } from "./fireworks-wider.js";

const T = {
  village: ["Snow village", [
["The lane", `
Snow has closed the road to the valley.
A sled waits at every front door.
The baker clears his step with a broom.
Icicles hang in a row from the eaves.
Our boots squeak on the packed snow.
A cat watches from a warm window.
Someone has put a hat on the pump.
The postman comes on skis this week.
Smoke goes straight up from the chimneys.
Two boys roll the head of a snowman.
The well has a white cap on it.
Mittens dry on the rail of the stove.
Every fence post wears a little hat.
The church path was dug before noon.`],
["The pond", `
The pond has been hard since Sunday.
Skates scratch long curves in the ice.
A lantern hangs from the lowest branch.
The smallest skater holds on to a chair.
Somebody sells hot cider by the bank.
Two old friends skate arm in arm.
A red scarf trails behind her.
The dog slides farther than he meant to.
Pine trees stand close around the shore.
He falls down and laughs about it.
A bench is buried up to its seat.
The ice sings a low note at dusk.
Children pull each other in a line.
We blow on our hands and go again.`],
["The mountain", `
The peaks turn blue after sunset.
One light burns in the hut up there.
A bell rings somewhere below the ridge.
The echo takes a while to come home.
Old snow slides softly from a roof.
Stars come out above the high pass.
The guide points to the safest way down.
A fox leaves small prints by the barn.
The wind has drawn waves in the snow.
We share the last of the warm bread.
The valley is full of quiet.
Our lamps make a string down the hill.
The moon is bright enough to read by.
Tomorrow we will have to dig again.`],
  ]],
  rooftops: ["City rooftops", [
["The stairs", `
We carry the blankets up six floors.
The last door sticks and then gives way.
A pigeon moves over to let us pass.
Someone has left us two folding chairs.
The water tank drips in the corner.
Laundry flaps on the next roof over.
The elevator has been resting all week.
Our neighbor brings a bowl of cherries.
The tar is still warm under our feet.
A radio plays in the flat below.
Tomatoes grow here in old paint cans.
You can see the park from the ledge.
The super hands out paper cups.
Nobody has remembered the bottle opener.`],
["The skyline", `
Windows light up one floor at a time.
A train crosses the bridge without a sound.
The tallest tower blinks at the planes.
Yellow cabs run like beads on a wire.
One office is still lit with nobody inside.
The river bends behind the warehouses.
A crane sleeps with its arm held out.
Steam rises from a grate on the corner.
Somebody waves from another roof.
The old clock and the new one disagree.
A cook takes his break on the fire stairs.
The theater lets out into the street.
Ten thousand kitchens are washing up.
The billboard changes and the wall turns blue.`],
["The late hour", `
The streets grow quiet one by one.
A sweeper hums along the empty avenue.
The bakery trucks are already out.
Someone is learning the trumpet slowly.
We put the cherry stones in a cup.
A cat walks the wall between the roofs.
The bridge keeps all of its lights on.
Our chairs are the last ones out.
The moon stands on top of a chimney.
A window closes and another one opens.
The night bus carries three people home.
We fold the blankets in the dark.
The city never quite holds still.
Six floors down feel shorter than six up.`],
  ]],
  lanterns: ["River of lanterns", [
["The bank", `
Paper lanterns wait in rows on the grass.
A girl folds the corners of hers twice.
The glue is made from rice and water.
Each family writes a word on its lamp.
The river is slow at this time of year.
Boats are tied two and two at the steps.
An old man lights the first candle.
He shields it from the wind with his hat.
The tea seller has set out small stools.
Reeds bow a little when a boat goes by.
Someone hangs a string of bells.
The bridge fills from both ends.
We take off our shoes to reach the edge.
The water is colder than it looks.`],
["The water", `
The first lantern turns once and is gone.
More of them follow it around the bend.
They bump together like ducks at bread.
A child runs along to keep up with hers.
Gold light shakes on every ripple.
The oars come up and drip and wait.
Two lamps go down the river side by side.
A carp rises to look at one.
The singer in the long boat begins.
Her song goes under the bridge and returns.
One lamp is caught in the willow roots.
A boatman frees it with his pole.
Nobody speaks above a whisper now.
The far bank answers with lights of its own.`],
["Downstream", `
Below the town the river opens wide.
The lamps spread out and look like stars.
A heron stands still among them.
Farmers come down from the fields to see.
The mill wheel has been stopped for the night.
Some candles have burned to the end.
Others will reach the sea by morning.
We walk back along the towpath.
The bells are still ringing in the wind.
Our own lamp went by an hour ago.
The tea is cold and nobody minds.
A boat brings the last of the singers home.
Mist comes up and covers the steps.
The river goes on without us.`],
  ]],
  castle: ["Castle", [
["The gate", `
The bridge is down and the gate is open.
Torches burn on both sides of the road.
A guard yawns behind his tall shield.
Carts bring apples and barrels of cider.
The moat is full of sleepy geese.
A page runs past with one shoe untied.
Flags hang from every tower but one.
The cook wants more onions at once.
Horses stamp on the cold stones.
A juggler shows the guard an egg.
Three cousins have come over the hill.
The steward counts the guests again.
Somebody has polished the great bell.
We go in under the iron teeth.`],
["The hall", `
The long table seats two hundred.
Candles drip on the silver plates.
A dog waits below the best chair.
The harper plays with her eyes closed.
Shields of forgotten knights line the wall.
The pie is carried in by four people.
A tall window shows the first stars.
The queen laughs before the joke is over.
Someone has hidden the other royal glove.
The fire is large enough to roast an ox.
A minstrel has lost his place in the song.
The youngest prince is asleep in his soup.
Dancers make two rings and change hands.
The floor shakes a little and holds.`],
["The towers", `
The stair winds up and up to the left.
An arrow slit shows one slice of the lake.
Bats leave the north tower all together.
The watchman shares his bench with us.
From here the forest has no end.
A light moves along the far shore.
The wind has a voice in the chimney.
Old stones keep the warmth of the sun.
Someone carved a name here long ago.
The moon stands over the highest roof.
A trumpet sounds from the lower wall.
The lake holds the castle upside down.
An owl has the best room of all.
We go down by counting the steps.`],
  ]],
  moon: ["The Moon", [
["The base", `
The door closes and the air goes out.
We check all the boots and gloves twice.
There is no wind here and no weather.
The first step makes a slow puff of dust.
A footprint can last for a very long time.
The lamps throw shadows with sharp edges.
Six wheels carry us over the gray plain.
The garden dome is green from the inside.
Someone has grown the first good tomato.
A hop takes you higher than you planned.
The flag has a rod to hold it out.
We talk by radio even side by side.
The mechanic sings while she works.
Her tools float down when she drops them.`],
["The plain", `
The hills here are smooth and very old.
Rocks lie where they landed long ago.
The sky is black in the day as well.
A crater holds a lake of shadow.
The dust smells of spent matches indoors.
We follow our own tracks to get home.
The horizon is closer than you expect.
Nothing here has ever heard a sound.
A stone rolls and does not seem to hurry.
Night lasts for about two weeks.
We leave a lamp on the crater rim.
The rover waits with its arm folded.
Every star is steady and not one blinks.
He jumps the ditch with room to spare.`],
["The view of home", `
The Earth hangs over the hills and turns.
It never rises here and it never sets.
A white storm curls across the ocean.
We find the coast where we grew up.
All the people we know are over there.
Clouds hide the desert and then uncover it.
The night side has a net of city lights.
It is daytime now in half the world.
Somebody down there is looking up at us.
A message takes about a second to arrive.
The blue is brighter than in the pictures.
We take turns at the best window.
Nobody talks much while it is full.
The bursts light the dust and then our faces.`],
  ]],
  mars: ["Mars", [
["The town", `
The sun looks smaller here than at home.
Our domes stand in the shelter of a cliff.
Red dust finds its way into everything.
The greenhouse smells of beans and wet soil.
A robot sweeps the panels every morning.
The school has nine children and one bell.
Water comes up from the ice below.
Dinner is potatoes again and we cheer.
The radio brings news some minutes late.
Somebody painted a sea on the back wall.
The doctor also cuts hair on Fridays.
Two moons cross the sky and both are small.
The airlock has a mat to wipe your boots.
We wave at the ones going out.`],
["The canyon", `
The canyon is longer than most countries.
Its walls are striped like a layer cake.
A river ran through here once.
The sand has ripples and no sea.
Our wheels leave two lines to the edge.
The wind is fast and pushes very little.
A dust devil walks across the far floor.
She picks up a round gray pebble.
It may have been smoothed by water.
Echoes are faint in the thin air.
The map still has room for new names.
We name a small hill after the cook.
The shadows climb the eastern wall.
Everyone wants one more look over.`],
["The evening", `
The sunset turns blue around the small sun.
The cold comes down soon after dark.
Frost makes the red ground pale.
A bright blue star is the Earth.
We point it out to the little ones.
Lights go on in the row of domes.
The last rover backs into its shed.
Someone tunes a guitar made from a crate.
The heater ticks and the kettle sings.
Our year has nearly seven hundred days.
So birthdays here are worth the wait.
The sparks fall slowly past the cliff.
Dust in the air turns every color soft.
Tomorrow we plant the second orchard.`],
  ]],
  bend: ["River bend", [
["The viaduct", `
The late train crosses on its tall stone legs.
Its windows make a row of gold.
We count the arches and lose our place.
The river passes under without looking up.
A signal drops and then lifts again.
The engine sends a white cloud over the trees.
Someone aboard is waving a hat.
Swallows sleep in the cracks of the stone.
The rails hum long after it has gone.
Our picnic is spread below the ninth arch.
A lantern swings from the last car.
The mail for the coast is on that train.
The bridge was built before our oldest oak.
Goats graze where the masons once camped.`],
["The fields", `
The wheat leans one way and then the other.
A scarecrow has been given a better coat.
Rows of vines run up to the ridge.
The farmer leaves his gate unlocked tonight.
Crickets start and stop all together.
A hay cart rests its arms on the ground.
Sheep look up once and go on chewing.
The pond holds the moon and two ducks.
Someone has left a kite in the hedge.
The path is soft with fallen needles.
Fireflies rise out of the long grass.
A windmill turns although nobody asked it to.
The cows have the best seats on the hill.
We sit on the wall and swing our feet.`],
["The far road", `
The road goes over the hill and keeps going.
A cyclist climbs with one small light.
Milestones stand along the verge like teeth.
The next village has lit its lamps.
Somebody is walking home with a ladder.
A caravan has stopped beside the stream.
The kettle there is already whistling.
Beyond the last ridge there is another.
The map calls this place nothing at all.
Clouds move off and leave the sky swept.
A late cart rattles down to the ford.
The driver hums and the horse knows the way.
Every hill has a taller one behind it.
We will find out tomorrow where it ends.`],
  ]],
};
export const MORE_PLACES = Object.freeze(Object.entries({ ...T, ...BEYOND, ...WIDER }).map(([id, [name, acts]]) => ({ id, name, acts: acts.map(([act, text]) => ({ name: act, lines: text.trim().split("\n") })) })));
