/* What is typed in Star by Star (plans/constellations.md): a figure's story,
   a line for each star, in the order the stars go up. [the star's letter,
   the line]. `after` is what the end card says. The words are the site's own;
   where each line's facts were read, and by whom a second time, is in
   art/constellations/sources.json, which the gate (scripts/
   check-star-by-star.mjs) holds to this file line for line. */
const S = (con, lines, after) => Object.freeze({ con, lines: lines.trim().split("\n").map((v) => { const t = v.trim(), i = t.indexOf(" "); return [t.slice(0, i), t.slice(i + 1)]; }), after });
export const STORIES = Object.freeze([
  S("Ori", `
    a Betelgeuse is the red star at Orion's shoulder.
    g At the other is Bellatrix, the woman warrior.
    l The Greeks said that this hunter could walk on the sea.
    d He said that he would kill every beast on earth,
    e so the Earth sent a great scorpion to sting him.
    z Zeus set the hunter among the stars,
    k and the scorpion too, in memory of what happened.
    b Below his belt, a bright cloud is making new stars.`,
  "In Homer's <i>Odyssey</i>, Orion drives the ghosts of the beasts he killed through the land of the dead, with a club of bronze that can never be broken."),
  S("UMa", `
    a Callisto lived in the mountains of Arcadia,
    b and hunted there with the goddess Artemis.
    g When she was to have a child by Zeus, the goddess was angry,
    d and turned the huntress into a bear.
    e The bear had a son, and his name was Arcas.
    z Goatherds caught them both, and gave them to her father.
    h Some time later she walked into a holy place of Zeus.
    o No one was allowed in, but how could a bear know the law?
    u The people came to kill her, and her own son was with them.
    q Zeus saved her, and set her among the stars.
    i Homer says that she turns in one place,
    k and never goes down into the sea.
    c A goddess told Odysseus to keep her on his left
    y as he sailed for home.
    l The first two stars you lit point to the North Star.
    m Follow them on any clear night,
    n and you will know which way is north.`,
  "Seven of her stars are the Big Dipper. Homer says that people called the Bear the Wagon too."),
  S("Leo", `
    a Regulus has long been called the lion's heart.
    h The curve of stars above it is his head and mane.
    g He lived in a den near Nemea, and arrows fell from his hide.
    z Heracles broke a club on the lion's head,
    m then caught him by the neck and held on.
    e No steel could cut the skin afterward,
    d so he cut it with the lion's own claws
    q and wore it to keep himself from harm.
    b Denebola, the last star, means the lion's tail.`,
  "In April, look for a question mark turned backward. Regulus is the point at the foot of it."),
  S("Cru", `
    g Four bright stars and a faint one make the Cross.
    a Its long arm points toward the south pole of the sky.
    b It stands almost upright when it is highest, and then it leans,
    d so people who knew it could tell the hour by it.
    e In South America, guides saw it lean and said that midnight was past.`,
  "It is best seen from the south of the world, and it is on the flags of Australia and New Zealand."),
  S("Sco", `
    a Antares, at the heart, means the rival of Mars.
    s Beside it is a ball of many thousand stars.
    d The scorpion's claws once took in the stars of the Scales.
    b The Earth sent this scorpion against Orion,
    p the hunter who meant to kill every animal.
    t It was very large, and he died of its sting.
    e Artemis and Leto asked Zeus to set him in the sky,
    m and Zeus set the scorpion there as well.
    z In old China it was part of a great dragon,
    h the Azure Dragon, who stood for spring and the east,
    q and Antares was called the Great Fire.
    i Arab astronomers saw a sting in the tail,
    k and their word for it most likely lives on
    l in Shaula, the bright star that marks it.`,
  "With a small telescope, the ball of stars beside Antares is a soft spot of light. July is the best month to look for it."),
  S("Lyr", `
    a Vega is the brightest star of a small harp.
    z Hermes made the first one from the shell of a tortoise,
    d with seven strings, and he sang as he tried them.
    g That evening he stole the cattle of Apollo.
    b Apollo was angry until he heard Hermes play,
    e and Hermes gave him the harp, and they became friends.`,
  "Vega was the pole star about 14,000 years ago, and in 12,000 years it will be the pole star again."),
  S("Cyg", `
    a Deneb is an Arabic word that means the tail.
    g It is the tail of a swan with its wings spread.
    h Ovid tells how a king named Cycnus became a swan.
    e His friend fell burning from the chariot of the sun,
    z and Cycnus wept for him beside the river
    d until his hair turned to gray feathers.
    i His neck grew long, and his feet grew webs.
    k Now he keeps to wide lakes, far from fire.
    b Albireo, his beak, is two stars, one gold and one blue.`,
  "Far from city lights, you can see that the swan's neck lies along the Milky Way. A telescope parts the gold star from the blue."),
  S("Del", `
    e Arion, a harper, was sailing back to Corinth
    b when the crew planned to throw him over for his money.
    a He asked to sing one last time, and then he jumped.
    d A dolphin took him on its back and carried him to land.
    g He appeared before the crew as they were lying about him.`,
  "Herodotus wrote the story down. He says that a small bronze of a man on a dolphin stood at Tainaron, where Arion came ashore."),
  S("CMa", `
    b Mirzam, the announcer, rises just before Sirius.
    a Sirius is the brightest star in the night sky.
    g The Greeks long ago called this Orion's dog,
    i or Laelaps, a hound that belonged to Cephalus.
    o He ran so fast that Jupiter set him in the sky.
    d In old Egypt, when Sirius came up just before the summer sun,
    e the new year began, and the Nile started to rise.
    h The Romans blamed the star for the heat of the dog days.`,
  "Sirius has a companion, the small, faint remains of a star that used up its fuel. The two go around each other every 50 years."),
  S("Tau", `
    a Aldebaran, the follower, comes after the Pleiades.
    e Near it is Ain, the Arabic word for an eye.
    g Jupiter took the shape of a bull as white as snow.
    d Europa, a king's daughter, hung flowers on his horns,
    l and when she sat on his back, he walked into the sea.
    z He carried her far out, and she held on by a horn.
    b El Nath, the butting one, is the tip of the other horn.`,
  "In 1054, astronomers in China saw what looked like a new star by the southern horn. For nearly a month it showed in the daytime. What is left of it is the Crab Nebula."),
]);
