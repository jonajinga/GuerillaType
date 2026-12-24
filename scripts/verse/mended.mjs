/* Plain misprints of a book's page, and lines it wrapped, put right one by
   one: the poem's id, what the page has, and what it should have. A tab is
   one step of indent, and an empty line parts two stanzas. The importer
   stops if a page no longer has what is named here, so that a mend is
   taken out when its book is corrected. */

/** @type {[string, string, string][]} */
export const MENDED = [
  ["james-russell-lowell--the-cathedral", "Cordially yours,\n\n\0{\"h\":\"J.r. Lowell\"}\n\nCAMBRIDGE, _November_ 29, 1869.\n\n\0{\"h\":\"\"}\n\n", ""],
  ["alan-seeger--the-torture-of-cuauhtemoc", "am -I- then", "am _I_ then"],
  ["charles-and-mary-lamb--a-farewell-to-tobacco", "contrain’d", "constrain’d"],
  ["g-k-chesterton--a-song-of-defeat", "found ray youth", "found my youth"],
  ["james-russell-lowell--the-voyage-to-vinland", "muttered,’is", "muttered, ‘is"],
  ["james-whitcomb-riley--kingrys-mill", "josslln’", "josslin’"],
  ["john-donne--satire-iv", "and said; were “Nay", "and said, “Nay"],
  ["john-greenleaf-whittier--how-the-robin-came", "corning spring", "coming spring"],
  ["john-greenleaf-whittier--the-bashaba", "bear-skin over bead", "bear-skin over head"],
  ["john-greenleaf-whittier--the-bashaba", "Feels, or bears", "Feels, or hears"],
  ["john-greenleaf-whittier--the-new-home", "dark-eyed\nWeetamoo", "dark-eyed Weetamoo"],
  ["john-greenleaf-whittier--the-new-home", "round the\nSachem", "round the Sachem"],
  ["john-greenleaf-whittier--the-new-home", "green-banked\nPennacook", "green-banked Pennacook"],
  ["john-greenleaf-whittier--the-ranger", "Robert rawlin", "Robert Rawlin"],
  ["john-greenleaf-whittier--the-ranger", "Leave, your", "Leave your"],
  ["john-greenleaf-whittier--the-wedding", "of the bills", "of the hills"],
  ["john-greenleaf-whittier--the-wedding", "\nin the gravelly", "\nIn the gravelly"],
  ["john-greenleaf-whittier--the-wedding", "\nfrom the banks", "\nFrom the banks"],
  ["oliver-wendell-holmes--a-family-record", "hell-hounds of calm", "hell-hounds of Montcalm"],
  ["oliver-wendell-holmes--vestigia-quinque-retrorsum", "ere be flies", "ere he flies"],
  ["robert-burns--the-ordination", "the Ligh Kirk", "the Laigh Kirk"],
  ["robert-w-service--the-ballad-of-the-northern-lights", "I’ts a", "It’s a"],
  ["rudyard-kipling--the-long-trail", "on tile Long", "on the Long"],
  ["thomas-hood--ode-to-sir-andrew-agnew-bart", "Yeas, all", "Yea, all"],
  ["thomas-hood--ode-to-sir-andrew-agnew-bart", "Right know I", "Right glad I"],
  ["vachel-lindsay--epitaphs-for-two-players", "An old actor at the Player’s Club told me that Edwin Booth\nfirst impersonated Hamlet when a barnstormer in California.\nThere were few theatres, but the hotels were provided\nwith crude assembly rooms for strolling players.", "\0{\"e\": [\"An old actor at the Player’s Club told me that Edwin Booth first impersonated Hamlet when a barnstormer in California. There were few theatres, but the hotels were provided with crude assembly rooms for strolling players.\"]}"],
  ["vachel-lindsay--epitaphs-for-two-players", "In which he is remembered in similitude, by reference to Yorick,\nthe king’s jester, who died when Hamlet and Ophelia were children.", "\0{\"e\": [\"In which he is remembered in similitude, by reference to Yorick, the king’s jester, who died when Hamlet and Ophelia were children.\"]}"],
  ["william-bell-scott--the-witchs-ballad", "miminy mouth;\n\nElspie", "miminy mouth;\nElspie"],
  ["william-bell-scott--the-witchs-ballad", "only son;\n\nThere", "only son;\nThere"],
  ["g-k-chesterton--the-new-freethinker", "well known.\nDoes", "well known,\nDoes"],
  ["g-k-chesterton--the-new-freethinker", "the hen-ens shook", "the heavens shook"],
  ["g-k-chesterton--the-new-freethinker", "all sores of things", "all sorts of things"],
  ["john-masefield--cape-horn-gospel-ii", "an ’tacks", "an’ tacks"],
  ["laura-e-richards--an-indian-ballad", "Take Peeksy Wiggin", "Take Pecksy Wiggin"],
  ["oliver-wendell-holmes--a-song", "the but of the old rams horn", "the butt of the old ram’s horn"],
  ["rudyard-kipling--the-rhyme-of-the-three-captains", "This ballad appears to refer to one of the exploits of the notorious Paul\nJones, the American pirate. It is founded on fact.", "\0{\"e\": [\"This ballad appears to refer to one of the exploits of the notorious Paul Jones, the American pirate. It is founded on fact.\"]}"],
  ["sidney-lanier--the-power-of-prayer-or-the-first-steamboat-up", "By Sidney and Clifford Lanier.", "\0{\"e\": [\"By Sidney and Clifford Lanier.\"]}"],
  ["bliss-carman--a-vagabond-song", "rise and-follow", "rise and follow"],
  ["bliss-carman--winter-streams", "from there icy bells", "from their icy bells"],
  ["charlotte-druitt-cole--christmas-eve", "In Christmas Eve", "On Christmas Eve"],
  ["christina-rossetti--a-royal-princess", "waxing higher; 91", "waxing higher;"],
  ["countee-cullen--for-a-lady-i-know", "heaven\n\nHer", "heaven\nHer"],
  ["friedrich-schiller--the-celebrated-woman", "Steinberg hock! 13", "Steinberg hock!"],
  ["g-k-chesterton--the-wife-of-flanders", "owe?34", "owe?"],
  ["george-arnold--sweet-september", "dry leafs rustle", "dry leaf’s rustle"],
  ["harriet-prescott-spofford--a-snowdrop", "But march himself", "But March himself"],
  ["henry-wadsworth-longfellow--elegiac", "AU have vanished", "All have vanished"],
  ["herman-melville--stonewall-jackson-2", "_My Maryland!_“", "_My Maryland!_”"],
  ["herman-melville--the-haglets", "aim foretold:\n\n", "aim foretold:\n"],
  ["hilaire-belloc--the-frog", "people say Who keep", "people say\n\tWho keep"],
  ["hilaire-belloc--the-vulture", "reason why\n\nHe very, very rarely feels\n\t\tAs", "reason why\nHe very, very rarely feels\n\tAs"],
  ["hilaire-belloc--the-vulture", "\n\t\tHis neck", "\n\tHis neck"],
  ["hilaire-belloc--the-vulture", "\n\t\tTo only", "\n\tTo only"],
  ["laura-e-richards--swing-song", "come work with me.\n\nLearn", "come work with me.\nLearn"],
  ["mother-goose--the-mulberry-bush", "round the mulberry bush.\nOn", "round the mulberry bush,\nOn"],
  ["mother-goose--the-mulberry-bush", "wash our clothes.\nWash", "wash our clothes,\nWash"],
  ["rudyard-kipling--certain-maxims-of-hafiz", "young ferash?\nDoes", "young ferash? Does"],
  ["rudyard-kipling--certain-maxims-of-hafiz", "get out!\n\tShe has", "get out! She has"],
  ["rupert-brooke--the-old-vicarage-grantchester", "\n\n* epsilon-iota’/-theta-epsilon gamma-epsilon-nu-omicron-iota /-mu-eta-nu\n\n", "\n\n"],
  ["robert-browning--fra-lippo-lippi", "Into shreds it went, 61", "Into shreds it went,"],
  ["alfred-lord-tennyson--northern-farmer", "Northern farmer.\n\t\t\t\told style.\n\t\t—\n\n", ""],
  ["e-pauline-johnson--the-cattle-thief", "the famous\nEagle Chief", "the famous Eagle Chief"],
  ["e-pauline-johnson--the-cattle-thief", "desperate Cattle\nThief", "desperate Cattle Thief"],
  ["e-pauline-johnson--the-cattle-thief", "unarmed, the\nCattle Thief", "unarmed, the Cattle Thief"],
  ["edgar-a-guest--ma-and-the-auto", "Pa says to Ma:\n“My dear,", "Pa says to Ma: “My dear,"],
  ["edgar-a-guest--ma-and-the-auto", "cries Ma.\n“Now do go slow.", "cries Ma. “Now do go slow."],
  ["edgar-a-guest--ma-and-the-auto", "And Pa says:\n“I dunno,", "And Pa says: “I dunno,"],
  ["edgar-a-guest--understanding", "“My boy,\nI understand.”", "“My boy, I understand.”"],
  ["john-greenleaf-whittier--the-vaudois-teacher", "earnest call,—\n“My gentle", "earnest call,— “My gentle"],
  ["robert-browning--up-at-a-villa-down-in-the-city", "the skirts of\nSt. Paul", "the skirts of St. Paul"],
  ["robert-burns--auld-lang-syne", "o’kindness", "o’ kindness"],
  ["rudyard-kipling--the-ballad-of-east-and-west", "Judgment\nSeat;", "Judgment Seat;"],
  ["rudyard-kipling--the-ballad-of-east-and-west", "Colonel’s son.\n“Put up", "Colonel’s son. “Put up"],
  ["rudyard-kipling--the-ballad-of-fishers-boarding-house", "men called her Salem", "men called\n\tHer Salem"],
  ["rudyard-kipling--the-ballad-of-fishers-boarding-house", "his girl, I know.\n\n", "his girl, I know.\n"],
  ["rudyard-kipling--the-ballad-of-fishers-boarding-house", "betide the man.\n\n", "betide the man.\n"],
  ["rudyard-kipling--gunga-din", "lao!1", "lao!"],
  ["rudyard-kipling--gunga-din", "“Harry By!” 2", "“Harry By!”"],
  ["rudyard-kipling--the-way-through-the-woods", "ring-dove broods.\nAnd", "ring-dove broods,\nAnd"],
  ["rudyard-kipling--the-way-through-the-woods", "whistles his mate.\n(They fear not men in the woods.\nBecause they see so few)\n", "whistles his mate,\n(They fear not men in the woods,\nBecause they see so few.)\n"],
  ["stephen-crane--the-chatter-of-a-death-demon-from-a-tree", "from a treetop.", "from a tree-top."],
  ["rudyard-kipling--tomlinson", "of the Outer\nDark", "of the Outer Dark"],
  ["rudyard-kipling--tomlinson", "Ye have hampered\nHeaven’s Gate", "Ye have hampered Heaven’s Gate"],
  ["samuel-taylor-coleridge--the-eolian-harp", "broad-leaved\nMyrtle", "broad-leaved Myrtle"],
  ["samuel-taylor-coleridge--the-eolian-harp", "dear honoured\nMaid", "dear honoured Maid"],
  ["thomas-nashe--spring", "to-witta-too!", "to-witta-woo!"],
  ["walter-de-la-mare--the-song-of-the-soldiers", "the murmur\nOf the sea", "the murmur of the sea"],
  ["walter-de-la-mare--tit-for-tat", "shrill to Dame\nNature", "shrill to Dame Nature"],
  ["walter-de-la-mare--silver", "sleeps the dog\n", "sleeps the dog;\n"],
  ["william-johnson-cory--school-fencibles", "pierce our\nQueen", "pierce our Queen"],
  ["william-johnson-cory--school-fencibles", "corsair crews?", "corsair crews?”"],
  ["william-shakespeare--when-daffodils-begin-to-peer", "The, lark", "The lark"],
  ["alfred-lord-tennyson--northern-farmer", "I’ve ‘ed", "I’ve ’ed"],
  ["alfred-lord-tennyson--northern-farmer", "‘a said", "’a said"],
  ["edgar-a-guest--james-whitcomb-riley", "ever-lasting", "everlasting"],
  ["james-whitcomb-riley--how-john-quit-the-farm", "better chance-\n", "better chance—\n"],
  ["john-greenleaf-whittier--cassandra-southwick", "Cassandra?-Bethink", "Cassandra?—Bethink"],
  ["john-greenleaf-whittier--marguerite", "work of her bands", "work of her hands"],
  ["john-greenleaf-whittier--mary-garvin", "Saco’s’ falls", "Saco’s falls"],
  ["john-greenleaf-whittier--mary-garvin", "pararphrase", "paraphrase"],
  ["john-greenleaf-whittier--mary-garvin", "maiden-hood", "maidenhood"],
  ["john-greenleaf-whittier--mary-garvin", "Oh, forbear to chide", "“Oh, forbear to chide"],
  ["john-greenleaf-whittier--the-frost-spirit", "Frost Spirit comes\nYou may trace", "Frost Spirit comes! You may trace"],
  ["john-greenleaf-whittier--the-frost-spirit", "Frost Spirit comes!\nLet us meet", "Frost Spirit comes! Let us meet"],
  ["rudyard-kipling--screw-guns", "field-guns?\nBy God", "field-guns? By God"],
  ["rudyard-kipling--screw-guns", "old darlin’s!\nOut drag-ropes", "old darlin’s! Out drag-ropes"],
  ["walter-de-la-mare--the-song-of-the-soldiers", "but ten —-", "but ten—"],
  // Another poem follows this one in its book, with no name over it.
  ["william-wordsworth--she-dwelt-among-th-untrodden-ways", "\n\nA slumber did my spirit seal;\n\tI had no human fears:\nShe seemed a thing that could not feel\n\tThe touch of earthly years.\n\nNo motion has she now, no force;\n\tShe neither hears nor sees,\nRolled round in earth’s diurnal course\n\tWith rocks and stones and trees!", ""],
];

/* Books whose printer turned the end of a long line over onto a line of
   its own. Every line of their verse starts with a capital, so a line that
   starts with a small letter after a long one is the end of that line. */
export const TURNED = new Set([262, 328, 579, 680, 1358, 1365, 2622, 3753, 4783, 5625, 7400, 7846, 8208, 8497, 8820, 9567, 9574, 9870, 13310, 21766, 22531, 22726, 33417, 36661, 59474, 59726, 66785, 69969]);

/** A poem with its turned lines whole again, or as it was where the lines do not all fit the rule. */
export function unturn(/** @type {any[]} */ body, /** @type {{ has(w: string): boolean }} */ lexicon) {
  const low = (/** @type {string} */ s) => /^[^\p{L}\d]*\p{Ll}/u.test(s), all = body.filter(Array.isArray).flat();
  const full = all.filter((l) => !low(l));
  if (all.length < 4 || full.length < all.length / 2) return body;
  let most = Math.max(...full.map((l) => l.trim().length)), out = body;
  /* A line made whole may be longer than any seen before it, and the
     others are then measured by it. */
  for (;;) {
    let whole = 0, odd = 0, longest = most;
    out = body.map((b) => {
      if (!Array.isArray(b)) return b;
      /** @type {string[]} */
      const lines = [];
      b.forEach((l, i) => {
        const was = i ? b[i - 1].trim().length : 0, end = l.trim();
        if (!i || !low(l)) return lines.push(l);
        const at = lines.length - 1, half = /(\p{L}+)-$/u.exec(lines[at])?.[1], start = /^\p{L}+/u.exec(end)?.[0] || "";
        const one = half && lexicon.has((half + start).toLowerCase());
        /* After a long line, or where the two together are no longer than the poem's own lines. */
        const fits = (was >= Math.max(36, 0.72 * Math.max(...full.map((x) => x.trim().length))) && end.length <= 0.75 * was) || (was >= 24 && lines[at].trim().length + end.length < 1.1 * most);
        if (!fits || end[0] === "…" || (half && !one && !lexicon.has(half.toLowerCase()))) { odd++; return lines.push(l); }
        whole++;
        /* A word parted at the turn is one word; "land-breeze" keeps its hyphen. */
        if (one) lines[at] = lines[at].slice(0, -1);
        lines[at] += (half || lines[at].endsWith("—") ? "" : " ") + end;
        longest = Math.max(longest, lines[at].trim().length);
      });
      return lines;
    });
    if (whole < odd) return body;
    if (longest === most) return out;
    most = longest;
  }
}

/* Of those, the books of steady meter, where a turned end that happens to
   start with a capital ("for the word of / God is free!") shows by its
   length: it is far shorter than the poem's lines, the line before it has
   no stop, and the two together are as long as the others. */
export const STEADY = new Set([328, 1358, 4783, 9567, 9574, 21766]);

/** A steady poem with its turned ends that start with a capital put back. */
export function unturnNames(/** @type {any[]} */ body) {
  const all = body.filter(Array.isArray).flat().map((/** @type {string} */ l) => l.trim()), by = all.map((l) => l.length).sort((a, b) => a - b), usual = by[Math.floor(by.length * 0.6)];
  if (all.length < 8 || usual < 50) return body;
  return body.map((b) => {
    if (!Array.isArray(b)) return b;
    /** @type {string[]} */
    const lines = [];
    for (const l of b) {
      const last = lines.at(-1)?.trimEnd() || "", end = l.trim(), both = last.trim().length + 1 + end.length;
      if (last && !/[.,;:!?—”)]$|(?<!\bo)’$/.test(last) && end.length < 0.42 * usual && last.trim().length > 0.5 * usual && both > 0.78 * usual && both < 1.25 * usual && all.filter((x) => x === end).length < 3) lines[lines.length - 1] = `${last}${last.endsWith("-") ? "" : " "}${end}`;
      else lines.push(l);
    }
    return lines;
  });
}

/* Books that print the number of every tenth line, or so, at its end. */
export const COUNTED = new Set([3545, 13310]);
