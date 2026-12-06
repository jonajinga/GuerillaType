/* The 911 dispatcher mode (release 265; plans/modes.md, item 2): the
   calls, how one is put together, and how it is scored. No page here,
   so the gate (scripts/check-dispatcher.mjs) and the build
   (src/_data/dispatcher.js) read the same file the page does
   (pages/dispatcher.js).

   Every figure and every rule of order is taken from two published
   standards, read when this was built; notes/dispatcher-standards.md
   says which section each came from and what was left out. In short:

     ORDER   Where the help is needed comes first, then the number to
             call back, then what happened and the details, and the
             caller's name last (the national 911 call-processing
             standard, 2026: sections 4.1.2, 5.2, 5.3).
     SEND    A call is ready to send help only when its location and
             callback number are right, so a wrong character in either
             fails the call (the same standard, 5.1 and 5.2.1).
     POINTS  Each item is right or wrong, worth the points the sample
             score sheets of the national quality-assurance standard
             for emergency communications (2025, Addendum 2) give it,
             and the score is the share of the points possible.
     TIME    From the start of the call to Send, against 60 seconds for
             a call with a threat to life, a serious injury or a risk to
             property, and 90 for any other (call processing, 5.1).

   The calls are made up. Each is a SCENARIO (what happened, in the
   caller's words) given a made-up address, callback number and name
   from the lists below, drawn by a seed. Streets, names and numbers are
   invented: every phone number is in 555-0100 to 555-0199, the range
   kept for fiction. Calm, never graphic, no medical instructions and
   no codes: the caller says what is happening in plain words. */

/* ---------------------------------------------------------------- the standards */

/* Answer to ready to send, in seconds (call processing, 5.1). */
export const TARGET = { high: 60, other: 90 };

/* Points for each item, from the sample score sheets for police, fire
   and medical calls (quality assurance, Addendum 2), which agree on
   every one used here. */
export const POINTS = {
  address: 200,   // Verified address of occurrence (cross streets and unit with it)
  callback: 30,   // Caller's telephone number verified
  what: 20,       // Asked other incident specific questions
  hurt: 15,       // Questioned about the number of injured persons (how many need care)
  name: 10,       // Caller's name obtained, spelling verified
  complete: 50,   // Complete info added to the record
  accurate: 50,   // Accurate info added to the record
};
export const ITEMS = ["address", "callback", "what", "hurt", "name", "complete", "accurate"];

/* The fields, in the standard order (call processing, 4.1.2 and 5.2):
   [id, label, hint]. */
export const FIELDS = [
  ["address", "Address", "Number, direction, street, type, unit: 418 N Alder St Apt 2B"],
  ["cross", "Cross street", "Only if the caller names one: Elm Ave"],
  ["callback", "Callback number", "The number the caller gives"],
  ["what", "What happened", "A few words"],
  ["hurt", "How many need care", "A number, 0 if no one"],
  ["hazards", "Hazards", "Anything the crews should know before they arrive"],
  ["name", "Caller's name", "First and last"],
];

/* ---------------------------------------------------------------- the Postal Service's forms */

/* Street types, directions and unit words, each [spoken, standard
   abbreviation], from the Postal Service's list of standard
   abbreviations. */
export const STREET_TYPES = [
  ["Avenue", "Ave"], ["Boulevard", "Blvd"], ["Circle", "Cir"], ["Court", "Ct"], ["Drive", "Dr"], ["Lane", "Ln"],
  ["Parkway", "Pkwy"], ["Place", "Pl"], ["Road", "Rd"], ["Street", "St"], ["Terrace", "Ter"], ["Trail", "Trl"], ["Way", "Way"],
];
export const DIRECTIONS = [
  ["North", "N"], ["South", "S"], ["East", "E"], ["West", "W"],
  ["Northeast", "NE"], ["Northwest", "NW"], ["Southeast", "SE"], ["Southwest", "SW"],
];
export const UNITS = { home: [["apartment", "Apt"], ["unit", "Unit"]], business: [["suite", "Ste"]] };

/* Made-up street names. */
export const STREETS = [
  "Alderbrook", "Ashcombe", "Bellhaven", "Birchmont", "Bramblewood", "Brightwater", "Cedarfall", "Clearmeadow", "Copperleaf",
  "Cottonwick", "Driftstone", "Elderglen", "Fairhollow", "Fernhollow", "Foxmere", "Glenmarrow", "Goldfinch", "Hazelmere",
  "Hollowbrook", "Ironbark", "Juniperhill", "Kestrel", "Larkspur", "Linnetfield", "Maplecrest", "Marrowdale", "Millbeck",
  "Mossgrove", "Northwick", "Oakhaven", "Orchardine", "Pebblecreek", "Quarryview", "Ravensworth", "Redfern", "Rillstone",
  "Sablewood", "Silverbirch", "Stonecrop", "Sweetbriar", "Thistledown", "Timberly", "Underhill", "Westmarch", "Willowmere",
];

/* Made-up callers: common first names, and family names chosen so no
   pair names anyone in particular. */
export const FIRST = [
  "Alex", "Avery", "Blake", "Cameron", "Carmen", "Casey", "Dana", "Devon", "Elena", "Ellis", "Farah", "Gabe", "Hana", "Imani",
  "Ines", "Jamie", "Jordan", "Kai", "Lena", "Leo", "Mara", "Marcus", "Morgan", "Nadia", "Noel", "Omar", "Priya", "Quinn",
  "Rafael", "Reese", "Rosa", "Sam", "Sasha", "Tariq", "Tess", "Uma", "Victor", "Wren", "Yusuf", "Zoe",
];
export const LAST = [
  "Ashby", "Barlow", "Brannock", "Castell", "Dunmore", "Elwin", "Ferro", "Galloway", "Hadley", "Ibarra", "Jessup", "Kowal",
  "Lindqvist", "Marsh", "Nakamura", "Okafor", "Pell", "Quillen", "Rios", "Sutter", "Thorne", "Underwood", "Vance", "Whitlow",
  "Yates", "Zeller", "Amari", "Bexley", "Corrigan", "Delmar", "Eastman", "Fairley", "Grove", "Hollis", "Ivers", "Kemble",
  "Larkin", "Mendel", "Norcross", "Ostrow",
];
/* Area codes for the made-up numbers: any will do, since the 555-01
   numbers after them are kept for fiction. */
export const AREA = ["207", "218", "309", "341", "406", "458", "520", "541", "608", "715", "803", "919"];

/* ---------------------------------------------------------------- spelling aloud */

/* A name is spelled a letter at a time in the person's choice of
   spelling alphabet: the international one, or the older police one.
   Each word is written here as a voice should say it (Alfa and Juliett
   are spelled so in the alphabet itself, and said Alpha and Juliet). */
const NATO = "Alpha Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliet Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu";
const POLICE = "Adam Boy Charles David Edward Frank George Henry Ida John King Lincoln Mary Nora Ocean Paul Queen Robert Sam Tom Union Victor William X-ray Young Zebra";
export const ALPHABETS = {
  nato: { name: "NATO", words: NATO.split(" ") },
  police: { name: "Police", words: POLICE.split(" ") },
};
export const alphabetOf = (v) => (ALPHABETS[v] ? v : "nato");
export function spell(word, alphabet = "nato") {
  const words = ALPHABETS[alphabetOf(alphabet)].words;
  return Array.from(String(word).toUpperCase()).filter((c) => c >= "A" && c <= "Z").map((c) => words[c.charCodeAt(0) - 65]);
}

/* ---------------------------------------------------------------- the calls */

/* Each scenario: id; high, true for a threat to life, a serious injury
   or a risk to property (60 seconds), else 90; open, the caller's first
   words; place, "home", "business" or "outside" (whether a unit may
   follow the street); what, the sentences that say what happened;
   nature and natureWords, the record's words and the words that show it
   was caught; hurt and hurtLine; urgent, urgentWords and urgentLine,
   the one detail the crews must not miss; early, true when the caller
   says it before how many are hurt. */
const S = (id, high, place, open, what, nature, natureWords, hurt, hurtLine, urgent, urgentWords, urgentLine, early = false) =>
  ({ id, high, place, open, what, nature, natureWords, hurt, hurtLine, urgent, urgentWords, urgentLine, early });

export const SCENARIOS = [
  S("kitchen-fire", true, "home", "I need the fire department.", ["There's smoke coming out of my neighbor's kitchen window.", "I can see flames on the stove."], "Kitchen fire", ["fire", "flames", "smoke", "kitchen"], 0, "Nobody is hurt that I know of.", "Oxygen tanks in the house", ["oxygen"], "She keeps oxygen tanks in the house."),
  S("shed-fire", true, "outside", "My garden shed is on fire.", ["The fire is close to the back fence."], "Shed fire", ["shed", "fire"], 0, "No one is hurt.", "Gas cans in the shed", ["gas", "gasoline", "fuel"], "There are two gas cans in that shed.", true),
  S("wheelchair-smoke", true, "home", "There's smoke in our hallway.", ["The alarm is going off and the hallway is gray with smoke."], "Smoke in building", ["smoke", "alarm"], 0, "Nobody is hurt.", "Neighbor in a wheelchair still inside", ["wheelchair"], "The man next door uses a wheelchair, and he's still inside."),
  S("car-fire", true, "outside", "A car is on fire on my street.", ["It's parked by the curb and smoke is pouring from under the hood."], "Car fire", ["car", "vehicle", "fire", "smoke"], 0, "No one was in it.", "Parked against a house", ["house"], "It's parked right against the side of a house.", true),
  S("chimney", true, "home", "I think my chimney is on fire.", ["There are sparks coming out of the top and a roaring sound."], "Chimney fire", ["chimney", "fire", "sparks"], 0, "We're all outside and fine.", "Dry leaves on the roof", ["leaves", "roof"], "The roof is covered in dry leaves."),
  S("dumpster", false, "business", "There's a dumpster burning behind our store.", ["The flames are about as high as the lid."], "Dumpster fire", ["dumpster", "fire", "burning"], 0, "No one is hurt.", "Propane tanks nearby", ["propane"], "There's a cage of propane tanks a few feet away.", true),
  S("wires-sparking", true, "outside", "A power line came down in the storm.", ["It's lying across the sidewalk and sparking."], "Power line down", ["power", "line", "wire", "wires", "sparking"], 0, "Nobody is hurt.", "Children playing nearby", ["children", "kids"], "There are children playing in the yard right next to it."),
  S("gas-smell", true, "home", "I smell gas in my apartment building.", ["It's strongest on the stairs, and it's been getting worse."], "Gas smell", ["gas", "smell", "leak"], 0, "Everyone seems fine.", "Tenant lighting candles upstairs", ["candles", "candle"], "Someone upstairs always has candles lit."),
  S("fender", false, "outside", "There's been a car crash in front of my house.", ["Two cars bumped at the stop sign."], "Two car crash", ["crash", "collision", "accident", "cars"], 1, "One driver says her neck is sore.", "Fuel leaking", ["fuel", "gas", "leaking", "leak"], "One of the cars is leaking fuel onto the road."),
  S("ditch", false, "outside", "A car slid off the road into the ditch.", ["The driver got out and is standing by it."], "Car in ditch", ["car", "ditch"], 0, "He says he's not hurt.", "Car is on its side", ["side"], "The car is tipped up on its side.", true),
  S("cyclist", true, "outside", "A car hit a cyclist at the corner.", ["The rider is sitting on the curb and talking to us."], "Car hit cyclist", ["cyclist", "bike", "bicycle", "hit"], 1, "Just the rider, his arm looks hurt.", "Driver left the scene", ["left", "drove", "gone"], "The driver didn't stop and drove off.", true),
  S("tree-road", false, "outside", "A big tree fell across the road.", ["It's blocking both lanes."], "Tree down on road", ["tree", "road", "blocking"], 0, "No one is hurt.", "Around a blind curve", ["curve"], "It's right after a blind curve, so cars won't see it in time."),
  S("water-main", false, "outside", "Water is spraying up out of the street.", ["It looks like a pipe broke under the road."], "Water main break", ["water", "pipe", "main"], 0, "Nobody's hurt.", "Water running into a basement", ["basement"], "It's running down into a neighbor's basement window."),
  S("fall-elder", false, "home", "My father fell in the kitchen.", ["He can't get up by himself."], "Fall", ["fell", "fall"], 1, "Just my father.", "Takes blood thinners", ["thinners", "thinner"], "He takes blood thinners every day."),
  S("faint-bus", false, "outside", "A woman fainted at the bus stop.", ["She's awake now and sitting on the bench."], "Woman fainted", ["fainted", "faint", "passed"], 1, "Only her.", "She is pregnant", ["pregnant"], "She told me she's pregnant.", true),
  S("breathing", true, "home", "My husband is having trouble breathing.", ["He's sitting up and talking, but slowly."], "Trouble breathing", ["breathing", "breath"], 1, "Just him.", "Front door locked, key under mat", ["key", "mat", "locked"], "The front door is locked, and the key is under the mat."),
  S("allergy", true, "business", "A customer is having an allergic reaction.", ["Her face is swelling and she says her throat feels tight."], "Allergic reaction", ["allergic", "allergy", "reaction"], 1, "Only her.", "Peanuts in the food", ["peanut", "peanuts", "nuts"], "She ate something with peanuts in it.", true),
  S("child-car", true, "outside", "There's a baby locked in a car.", ["The parents are inside the store and the windows are up."], "Child locked in car", ["baby", "child", "locked"], 1, "Just the baby.", "Hot day, engine off", ["hot", "heat", "engine"], "It's a hot day and the engine is off."),
  S("elevator", false, "business", "Three people are stuck in our elevator.", ["It stopped between floors."], "Elevator stuck", ["elevator", "stuck"], 0, "They say they're fine.", "One has a heart condition", ["heart"], "One of them has a heart condition.", true),
  S("hiker", false, "outside", "My friend twisted her ankle on the trail.", ["We're at the trailhead lot at the end of the road."], "Hiker hurt ankle", ["ankle", "hiker", "trail"], 1, "Just her ankle.", "Getting dark soon", ["dark"], "It's going to be dark in half an hour."),
  S("kayak", true, "outside", "A kayak tipped over on the lake.", ["The man is holding on to it about fifty feet out."], "Kayaker in water", ["kayak", "kayaker", "water", "lake"], 1, "Just him.", "No life jacket", ["jacket", "lifejacket"], "He isn't wearing a life jacket."),
  S("ice", true, "outside", "A dog went through the ice on the pond.", ["Its owner is walking out to get it."], "Dog through ice", ["ice", "dog", "pond"], 0, "Nobody's hurt yet.", "Owner going onto the ice", ["owner", "walking"], "The owner is going out onto the ice after it.", true),
  S("break-in", true, "home", "I think someone is breaking into the house next door.", ["I heard glass break and saw a flashlight inside."], "Break in", ["break", "breaking", "burglary", "breakin"], 0, "No one is hurt.", "Neighbors are away", ["away", "vacation"], "The family is away on vacation."),
  S("car-doors", false, "outside", "Someone is trying the doors of parked cars.", ["He's going down the row one by one."], "Someone trying car doors", ["doors", "cars", "car"], 0, "No one is hurt.", "Red backpack, walking north", ["backpack", "red"], "He has a red backpack, and he's walking north."),
  S("lost-child", true, "business", "A little boy is lost in our store.", ["His mother can't find him anywhere."], "Lost child", ["lost", "child", "boy"], 0, "Nobody is hurt.", "Store is next to a busy road", ["road", "busy"], "The store's doors open right onto a busy road.", true),
  S("wandered", true, "home", "My grandmother has wandered off.", ["She has memory trouble and left about an hour ago."], "Missing woman", ["missing", "wandered", "grandmother"], 0, "As far as we know, she isn't hurt.", "Wearing a blue coat, no shoes", ["coat", "blue", "shoes"], "She's wearing a blue coat and no shoes."),
  S("mailbox", false, "outside", "A truck just knocked down my mailbox and kept going.", ["It left tire marks across the lawn."], "Hit and run, property", ["hit", "mailbox", "truck"], 0, "Nobody was hurt.", "Plate partly seen", ["plate"], "I saw part of the plate, it started with K 4.", true),
  S("horse", true, "outside", "There's a horse loose on the road.", ["It's walking down the middle of the lane."], "Horse on road", ["horse", "loose"], 0, "Nothing has hit it yet.", "Near the highway on ramp", ["highway", "ramp"], "It's heading toward the highway on ramp."),
  S("smoke-alarm-old", false, "home", "My neighbor's smoke alarm has been going for an hour.", ["She doesn't answer the door."], "Alarm, no answer", ["alarm", "smoke"], 0, "As far as I know, no one is hurt.", "She lives alone and is elderly", ["alone", "elderly", "old"], "She's in her eighties and lives alone.", true),
  S("co-alarm", true, "home", "Our carbon monoxide alarm went off.", ["Two of us have headaches."], "Carbon monoxide alarm", ["carbon", "monoxide", "alarm"], 2, "Two of us, with headaches.", "Furnace just serviced", ["furnace"], "The furnace was worked on yesterday."),
  S("seizure", false, "business", "A man is having a seizure in our waiting room.", ["Someone moved the chairs away from him."], "Seizure", ["seizure"], 1, "Just him.", "Has a medical bracelet", ["bracelet"], "He's wearing a medical bracelet.", true),
  S("roof-fall", true, "home", "A worker fell off a ladder at my house.", ["He's lying on the grass and talking to me."], "Fall from ladder", ["fell", "ladder", "fall"], 1, "Just the worker.", "Power line near the ladder", ["power", "line", "wire"], "The ladder is touching the power line to the house."),
  S("bus-stuck", false, "outside", "A school bus is stuck in the snow.", ["It slid into a snowbank on the hill."], "School bus stuck", ["bus", "stuck", "snow"], 0, "The driver says no one is hurt.", "Fourteen children on board", ["children", "kids", "fourteen", "14"], "There are fourteen children on the bus.", true),
  S("flood-car", true, "outside", "A car drove into the flooded underpass.", ["The water is up to its doors."], "Car in flood water", ["car", "flood", "flooded", "water"], 0, "The driver says he's okay.", "Water is rising", ["rising"], "The water is still rising."),
  S("fireworks", false, "outside", "Some kids set a field on fire with fireworks.", ["It's a patch of grass about the size of a room."], "Grass fire", ["grass", "fire", "field", "brush"], 0, "Nobody's hurt.", "Wind toward the houses", ["wind", "houses"], "The wind is blowing it toward the houses.", true),
  S("laundry", false, "business", "Our dryer at the laundromat is smoking.", ["We turned it off but the smoke hasn't stopped."], "Smoking dryer", ["dryer", "smoke", "smoking"], 0, "No one is hurt.", "Apartments upstairs", ["apartments", "upstairs"], "There are apartments right above us."),
  S("chest-pain", true, "home", "My mother has pain in her chest.", ["She's sitting down and sweating."], "Chest pain", ["chest", "pain"], 1, "Just my mother.", "Stairs are narrow", ["stairs", "narrow"], "She's upstairs, and the stairs are very narrow.", true),
  S("garage-door", false, "home", "My son's hand got caught in the garage door.", ["It's free now, but his fingers are swollen."], "Hand caught in door", ["hand", "fingers", "door", "caught"], 1, "Just my son.", "Large dog in the yard", ["dog"], "We have a big dog in the yard, and he doesn't like strangers."),
  S("boat-dock", false, "outside", "A boat came loose from the dock.", ["It's drifting out with nobody in it."], "Boat adrift", ["boat", "drifting", "adrift", "loose"], 0, "Nobody is hurt.", "Leaking fuel on the water", ["fuel", "leaking", "oil"], "There's fuel on the water around it.", true),
  S("construction", true, "outside", "A trench collapsed at the building site.", ["A worker is in it up to his waist."], "Trench collapse", ["trench", "collapse", "collapsed"], 1, "Just the one worker.", "Gate code 4 1 7 2", ["gate", "code", "4172"], "The site gate is locked, and the code is 4 1 7 2."),
  S("stove-pot", false, "home", "A pot caught fire on my stove.", ["I put the lid on it and the flames are out."], "Stove fire, out", ["pot", "stove", "fire"], 0, "No one is hurt.", "Smoke in the baby's room", ["baby", "smoke"], "The smoke went into the baby's room, and she's asleep in there.", true),
  S("sinkhole", false, "outside", "A hole opened up in the middle of the road.", ["It's about as wide as a car."], "Hole in road", ["hole", "sinkhole", "road"], 0, "Nobody's hurt.", "Car stuck at the edge", ["car", "edge"], "A car is stuck with one wheel over the edge."),
  S("balcony", true, "home", "Our balcony railing broke.", ["My brother was leaning on it and fell into the bushes below."], "Fall from balcony", ["fell", "balcony", "fall"], 1, "Just my brother.", "Second floor", ["second", "floor"], "It was from the second floor.", true),
  S("chemical", true, "business", "Something spilled in our back room and it smells strong.", ["Two of my workers feel dizzy."], "Chemical spill", ["chemical", "spill", "spilled"], 2, "Two people feel dizzy.", "Bleach and cleaner mixed", ["bleach", "cleaner"], "I think bleach got mixed with another cleaner."),
];

/* ---------------------------------------------------------------- putting a call together */

/* A small seeded generator, so a seed draws the same call again. */
export function rng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
/* Digits one at a time, as a caller reads them out: "4 1 8". */
const digits = (s) => Array.from(String(s)).join(" ");

/* A street: { record: "N Alderbrook Ave", spoken: "North Alderbrook Avenue" }. */
function street(r, withDir) {
  const name = pick(r, STREETS), type = pick(r, STREET_TYPES);
  const dir = withDir ? pick(r, DIRECTIONS) : null;
  return {
    name,
    record: [dir && dir[1], name, type[1]].filter(Boolean).join(" "),
    spoken: [dir && dir[0], name, type[0]].filter(Boolean).join(" "),
  };
}
function phone(r) {
  const area = pick(r, AREA), line = `01${String(Math.floor(r() * 100)).padStart(2, "0")}`;
  return { record: `${area}-555-${line}`, spoken: `${digits(area)}, 5 5 5, ${digits(line)}` };
}

/* The call for a scenario and a seed. alphabet: "nato" or "police". */
export function makeCall(index, seed, alphabet = "nato") {
  const sc = SCENARIOS[((Number(index) % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length];
  const r = rng(seed);
  const num = 100 + Math.floor(r() * 9800);
  const st = street(r, r() < 0.5);
  let unit = null;
  if (sc.place !== "outside" && r() < 0.6) {
    const u = pick(r, UNITS[sc.place]);
    const no = sc.place === "business" ? String(100 + Math.floor(r() * 400)) : `${1 + Math.floor(r() * 4)}${pick(r, ["", "A", "B", "C"])}`;
    unit = { record: `${u[1]} ${no}`, spoken: `${u[0]} ${digits(no)}` };
  }
  let cross = r() < 0.5 ? street(r, r() < 0.3) : null;
  if (cross && cross.name === st.name) cross = null;
  const address = {
    record: [String(num), st.record, unit && unit.record].filter(Boolean).join(" "),
    spoken: `${digits(num)} ${st.spoken}${unit ? `, ${unit.spoken}` : ""}`,
  };
  const back = phone(r);
  /* The number the call equipment shows: the caller's own, or, about one
     call in four, the phone of whoever lent it (call processing, 5.2.1:
     a number that differs from the screen is asked for again). */
  let screen = back;
  if (r() < 0.25) { do screen = phone(r); while (screen.record === back.record); }
  const first = pick(r, FIRST), last = pick(r, LAST);
  const call = {
    id: sc.id, index: SCENARIOS.indexOf(sc), seed, high: sc.high, target: sc.high ? TARGET.high : TARGET.other,
    address, cross: cross && { record: cross.record, spoken: cross.spoken }, callback: back, screen,
    name: { first, last, record: `${first} ${last}` },
    nature: sc.nature, natureWords: sc.natureWords, hurt: sc.hurt,
    urgent: sc.urgent, urgentWords: sc.urgentWords, alphabet: alphabetOf(alphabet),
  };
  call.lines = linesOf(call, sc);
  return call;
}

/* What the caller says, in the standard order: where, the number, what
   happened, the details, and the name. */
export function linesOf(call, sc = SCENARIOS[call.index]) {
  const where = `The address is ${call.address.spoken}.`;
  const lines = [sc.open, call.cross ? `${where} It's near ${call.cross.spoken}.` : where, `Yes, that's right, ${call.address.spoken}.`];
  if (call.screen.record === call.callback.record) lines.push(`My number is ${call.callback.spoken}.`);
  else lines.push(`This isn't my phone. My own number is ${call.callback.spoken}.`, `Again, that's ${call.callback.spoken}.`);
  lines.push(...sc.what);
  if (sc.early) lines.push(sc.urgentLine, sc.hurtLine); else lines.push(sc.hurtLine, sc.urgentLine);
  lines.push(`My name is ${call.name.record}.`, `${call.name.last} is spelled ${spell(call.name.last, call.alphabet).join(", ")}.`);
  return lines;
}

/* ---------------------------------------------------------------- scoring */

/* The standard form compared as a person would check it by eye: case,
   periods and commas, and extra spaces do not count; every other
   character does. */
export const plain = (s) => String(s || "").toUpperCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim();
export const digitsOf = (s) => String(s || "").replace(/\D/g, "");

const WORD_NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/* "2", "two", "none", "no one" and "0" are read as counts; anything
   else is not a count. */
export function countOf(s) {
  const t = String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (/^\d+$/.test(t)) return Number(t);
  if (["none", "no one", "noone", "nobody", "no"].includes(t)) return 0;
  const i = WORD_NUMBERS.indexOf(t);
  return i >= 0 ? i : null;
}

/* Edit distance, for a key word typed with a slip: a letter wrong,
   missing or extra, or two letters swapped, each counts one. */
export function distance(a, b) {
  const m = a.length, n = b.length;
  if (!m || !n) return m + n;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
/* Whether a field's words hold one of the key words: "clean" (spelled
   right, or as its plural), "slip" (one wrong letter, or two in a word
   of eight letters or more, the first letter right), or "" (missed). A
   word of three letters or fewer counts only spelled right. */
export function caught(text, words) {
  const tokens = String(text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
  let best = "";
  for (const w of words) {
    const kw = w.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const t of tokens) {
      if (t === kw || t === `${kw}s` || t === `${kw}es`) return "clean";
      if (kw.length >= 4 && t.length >= 3 && t[0] === kw[0] && distance(t, kw) <= (kw.length >= 8 ? 2 : 1)) best = "slip";
    }
  }
  return best;
}

/* An address as its words, each street type, direction and unit word in
   the Postal Service's abbreviation: "1375 Timberly Parkway" and "1375
   timberly pkwy." read the same, as do "North" and "N". */
const ABBR = new Map([...STREET_TYPES, ...DIRECTIONS, ...Object.values(UNITS).flat()].map(([w, a]) => [w.toUpperCase(), a.toUpperCase()]));
export const addressWords = (s) => plain(s).split(" ").filter(Boolean).map((w) => ABBR.get(w) || w);
/* "exact", "close" or "wrong". The house number and every word must
   match, with a street's name allowed one slip when it is five letters
   or more. A person who spelled a type or a direction out is not marked
   down for it. */
export function addressGrade(typed, record) {
  const t = addressWords(typed), r = addressWords(record);
  if (!r.length || t.length !== r.length) return "wrong";
  const off = r.map((w, i) => (w === t[i] ? -1 : i)).filter((i) => i >= 0);
  if (!off.length) return "exact";
  const i = off[0];
  if (off.length === 1 && /^[A-Z]{5,}$/.test(r[i]) && /^[A-Z]+$/.test(t[i]) && distance(t[i], r[i]) <= 1) return "close";
  return "wrong";
}
/* The caller's name: the last name, spelled aloud, must match; the first
   name, only spoken, may be a letter off or two letters swapped. "full",
   "half" (the last name right, the first not) or "none". */
export function nameGrade(typed, record) {
  const t = plain(typed).split(" ").filter(Boolean), r = plain(record).split(" ").filter(Boolean);
  if (!t.length || !r.length || t.at(-1) !== r.at(-1)) return "none";
  const a = t.slice(0, -1).join(" "), b = r.slice(0, -1).join(" ");
  const swapped = a.length === b.length && distance(a, b) === 1 && [...a].sort().join("") === [...b].sort().join("");
  return a === b || swapped || (b.length >= 4 && a.length >= 3 && distance(a, b) <= 1) ? "full" : "half";
}

/* The score of a call. typed = { address, cross, callback, what, hurt,
   hazards, name }; seconds from the start of the call to Send. Returns
   each item with its points, the total, the share, whether help could be
   sent, and why not. An address or a name that is close earns half the
   points. */
export function scoreCall(call, typed = {}, seconds = 0) {
  const t = Object.fromEntries(FIELDS.map(([id]) => [id, String(typed[id] || "")]));
  const crossGrade = call.cross ? addressGrade(t.cross, call.cross.record) : "exact";
  const streetGrade = addressGrade(t.address, call.address.record);
  /* The street address sends help. A cross street the caller named and
     the record misses or gets wrong costs the address half its points,
     as a slip in the street's name does, but help can still be sent. */
  const crossRight = crossGrade !== "wrong";
  const streetRight = streetGrade !== "wrong";
  const addressRight = streetRight;
  const addressClose = addressRight && (streetGrade === "close" || crossGrade !== "exact");
  const callbackRight = digitsOf(t.callback) === digitsOf(call.callback.record) && digitsOf(t.callback).length === 10;
  const what = caught(t.what, call.natureWords);
  /* The urgent detail counts wherever the person recorded it. */
  const urgent = caught(`${t.what} ${t.hazards}`, call.urgentWords);
  const hurtRight = countOf(t.hurt) === call.hurt;
  const nameGrd = nameGrade(t.name, call.name.record);
  const filled = FIELDS.every(([id]) => id === "cross" || id === "hazards" || t[id].trim() !== "");
  const keys = [what, urgent].filter(Boolean);
  const full = {
    address: addressRight && !addressClose,
    callback: callbackRight,
    what: !!what,
    hurt: hurtRight,
    name: nameGrd === "full",
    complete: filled && !!urgent,
    accurate: keys.length > 0 && keys.every((k) => k === "clean"),
  };
  const close = { address: addressClose, name: nameGrd === "half" };
  const items = ITEMS.map((id) => ({
    id, ok: full[id], close: !!close[id], possible: POINTS[id],
    points: full[id] ? POINTS[id] : close[id] ? Math.round(POINTS[id] / 2) : 0,
  }));
  const points = items.reduce((n, i) => n + i.points, 0);
  const possible = items.reduce((n, i) => n + i.possible, 0);
  const why = [];
  if (!streetRight) why.push("address");
  if (!callbackRight) why.push("callback");
  const secs = Math.max(0, Math.round(Number(seconds) || 0));
  return {
    items, points, possible, percent: possible ? Math.round((points / possible) * 100) : 0,
    dispatchable: addressRight && callbackRight, why, addressClose,
    streetClose: streetGrade === "close", crossOff: crossGrade !== "exact",
    urgentCaught: !!urgent, natureCaught: !!what, slips: keys.filter((k) => k === "slip").length,
    seconds: secs, target: call.target, inTime: secs <= call.target,
  };
}

/* Speed: the characters typed into the fields, five to a word, over the
   time from the start of the call. */
export const callWpm = (chars, seconds) => (seconds > 0 ? (Number(chars) || 0) / 5 / (seconds / 60) : 0);

/* The right answers, as the record should read (the results, and the gate). */
export function answers(call) {
  return {
    address: call.address.record, cross: call.cross ? call.cross.record : "", callback: call.callback.record,
    what: call.nature, hurt: String(call.hurt), hazards: call.urgent, name: call.name.record,
  };
}
