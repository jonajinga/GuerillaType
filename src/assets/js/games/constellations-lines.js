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
  S("And", `
    a Alpheratz is the head of Andromeda, the woman in chains.
    d Her mother boasted that she was lovelier than the sea nymphs,
    b and so the daughter was chained to a rock for a sea monster.
    g Perseus saw her from the air, and almost forgot to fly.
    m He killed the monster with his sword, and they were married.
    n Among her stars is the nearest large galaxy to our own.`,
  "Away from city lights, you can see the Andromeda Galaxy without a telescope. It is 2.5 million light-years from here. November is the best month to look for it."),
  S("Per", `
    h Perseus had to bring King Polydectes the head of a Gorgon.
    g Snakes grew in Medusa's hair, and those who saw her face
    a were turned to stone, the wild beasts too.
    d He came while she and her snakes were fast asleep,
    e and looked only at her reflection in his shield
    x as he cut off her head.
    z The wings on his feet carried him over the whole world.
    o He showed the head to the giant Atlas, who became a mountain.
    k In the sky Perseus still holds it in his left hand.
    b Algol, the demon's head, is a star that fades for some hours
    r and then comes back, every three days or a little sooner.`,
  "A companion goes around Algol and cuts off some of its light. Look too for the Double Cluster, a hazy patch about halfway from Perseus to Cassiopeia, which binoculars part in two."),
  S("Cas", `
    b Queen Cassiopeia sits in her chair among the stars.
    a Schedar, named from the Arabic, is the star at her breast.
    g She had called herself more beautiful than the sea nymphs,
    d so they chose this place for her, close to the pole,
    e where she must go around it with her head down.`,
  "Her five stars make a W when she is below the pole, and an M when she is above it. In 1572 a new star appeared near them, so bright that it was seen in full daylight."),
  S("Peg", `
    b Pegasus, the winged horse, sprang from the blood of Medusa.
    h He left the earth and flew up to the house of Zeus,
    And:a and there he brings the god his thunder and lightning.
    g Where his hoof struck the ground, a spring came up,
    a and the Muses loved him for it.
    z Bellerophon once rode him, and tried to reach heaven,
    q but Zeus sent an insect to sting the horse, and the man fell.
    e Enif, the last star, comes from the Arabic for the nose.`,
  "Four bright stars make the Great Square of Pegasus. One of them, Alpheratz, is also the head of Andromeda. In September, binoculars will show you Messier 15, a ball of stars about 12 billion years old."),
  S("Gem", `
    a Castor and Pollux were the sons of Leda.
    t They sailed with the crew of the ship Argo,
    e and helped to save her when a storm nearly sank her.
    m Sailors in a gale called on the two of them,
    h and saw the brothers fly over the waves with yellow wings,
    i and then the wind fell and the sea was still.
    b Pollux could not die, but his brother could.
    u Castor was killed with a sword in a fight.
    d Pollux was offered a place in heaven,
    z but he asked to share it with his brother,
    g so the two of them take turns there,
    l and both are stars that help a ship in trouble.`,
  "Castor is a double star. The Geminids, one of the best showers of meteors in the year, come from this part of the sky in the middle of December."),
  S("Aql", `
    g The eagle was the bird of Zeus, and carried his lightning.
    a Altair is from the Arabic for the flying eagle.
    b Ganymede was the son of Tros, a king of Troy.
    d Zeus wanted him to pour the drink of the gods,
    z so he sent the eagle down to carry the boy to heaven.
    l The father wept until Zeus gave him horses
    h of the kind that carry the gods,
    q and told him that his son would never grow old.`,
  "Altair is one corner of the Summer Triangle. The other two are Vega, in the Lyre, and Deneb, in the Swan."),
  S("CrB", `
    q Ariadne was the daughter of Minos, king of Crete.
    b She gave Theseus a thread to follow
    a out of the maze where the Minotaur lived.
    g He sailed away with her, and then left her on an island.
    d The god Bacchus found her there in tears.
    e He sent her crown up into the sky, and on the way
    i each jewel began to burn, and became a star.`,
  "The ring of the crown is not closed. The old Arabs saw a dish in it, and the Persians called it the Broken Platter."),
  S("Ari", `
    41 Phrixus and Helle fled from Ino, their stepmother,
    a on a ram whose wool was gold.
    b Helle fell into the sea, and it was named for her.
    g When the ram reached the shore, it became these stars.`,
  "The sea where she fell was the Hellespont. The golden fleece was hung in a grove, and the crew of the Argo set out to find it."),
  S("Sgr", `
    g The Archer is half man and half horse.
    d The middle of his bow is an orange star,
    e and the south end of it is the brightest star he has.
    l He aims his arrow at Antares, the heart of the Scorpion.
    f He is older than the Greeks. On the Euphrates,
    s long before them, he was called the Strong One
    t and the Giant King of War.
    z Far beyond his stars is the crowded middle of our galaxy.`,
  "In August, look here with binoculars for the Lagoon Nebula, a cloud where new stars are being made."),
  S("Cen", `
    a No other centaur was as wise, or as just, as Chiron.
    b He lived in an old cave of stone on Mount Pelion,
    e and taught the young Achilles music there.
    z Heracles came to visit, with his club and his lion's skin.
    n The old man was handling the guest's poisoned arrows
    q when one slipped and went into his left foot.
    i He mixed herbs from the hills, but the poison was too strong.
    h Achilles wept by him as if for a father,
    g and begged him to live, and not to leave him.
    d On the ninth day he was in the sky,
    p with fourteen stars around him.`,
  "His bright front foot is Alpha Centauri. It is three stars, not one, and they are the nearest to our sun, about four light-years away."),
]);
