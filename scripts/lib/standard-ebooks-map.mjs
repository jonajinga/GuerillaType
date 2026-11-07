/* Which Standard Ebooks edition stands for each book of the library.

   The owner's decision of 7 November 2026: every book we have that
   Standard Ebooks has is read from their edition (notes/standard-ebooks.md).
   Each key is a book's slug, its address on the site, kept as it was so
   links and saved places still find it. "se" is the book's address at
   standardebooks.org/ebooks/, which is also its repository name at
   github.com/standardebooks with "_" for "/". "only" takes one work out of
   one of their collections (scripts/import-standard-ebooks.mjs), and
   "title" names it where the collection's own heading would not.

   Drawn up from the matching in notes/standard-ebooks.md: by Project
   Gutenberg number, then by title and author, then read by hand. */

export default {
  "39-steps": {
    "se": "john-buchan/the-thirty-nine-steps"
  },
  "a-christmas-carol": {
    "se": "charles-dickens/a-christmas-carol"
  },
  "a-tale-of-two-cities": {
    "se": "charles-dickens/a-tale-of-two-cities"
  },
  "aeneid": {
    "se": "virgil/the-aeneid/john-dryden"
  },
  "aesops-fables": {
    "se": "aesop/fables/v-s-vernon-jones"
  },
  "agamemnon": {
    "se": "aeschylus/agamemnon/gilbert-murray"
  },
  "age-of-innocence": {
    "se": "edith-wharton/the-age-of-innocence"
  },
  "alice-in-wonderland": {
    "se": "lewis-carroll/alices-adventures-in-wonderland/john-tenniel"
  },
  "ambassadors": {
    "se": "henry-james/the-ambassadors"
  },
  "anna-karenina": {
    "se": "leo-tolstoy/anna-karenina/constance-garnett"
  },
  "anne-of-avonlea": {
    "se": "l-m-montgomery/anne-of-avonlea"
  },
  "anne-of-green-gables": {
    "se": "l-m-montgomery/anne-of-green-gables"
  },
  "antigone": {
    "se": "sophocles/antigone/francis-storr"
  },
  "apology": {
    "only": [
      "apology.xhtml#apology-text"
    ],
    "se": "plato/dialogues/benjamin-jowett"
  },
  "arms-and-the-man": {
    "se": "george-bernard-shaw/arms-and-the-man"
  },
  "around-the-world-eighty-days": {
    "se": "jules-verne/around-the-world-in-eighty-days/george-makepeace-towle"
  },
  "art-of-war": {
    "se": "sun-tzu/the-art-of-war/lionel-giles"
  },
  "at-earths-core": {
    "se": "edgar-rice-burroughs/at-the-earths-core"
  },
  "barnaby-rudge": {
    "se": "charles-dickens/barnaby-rudge"
  },
  "bartleby": {
    "only": [
      "bartleby.xhtml"
    ],
    "se": "herman-melville/short-fiction"
  },
  "beasts-of-tarzan": {
    "se": "edgar-rice-burroughs/the-beasts-of-tarzan"
  },
  "beowulf": {
    "se": "anonymous/beowulf/john-lesslie-hall"
  },
  "beyond-good-and-evil": {
    "se": "friedrich-nietzsche/beyond-good-and-evil/helen-zimmern"
  },
  "billy-budd": {
    "only": [
      "billy-budd-foretopman.xhtml"
    ],
    "se": "herman-melville/short-fiction"
  },
  "black-beauty": {
    "se": "anna-sewell/black-beauty"
  },
  "black-tulip": {
    "se": "alexandre-dumas/the-black-tulip/p-f-collier-and-son"
  },
  "bleak-house": {
    "se": "charles-dickens/bleak-house"
  },
  "brothers-karamazov": {
    "se": "fyodor-dostoevsky/the-brothers-karamazov/constance-garnett"
  },
  "call-of-the-wild": {
    "se": "jack-london/the-call-of-the-wild"
  },
  "candide": {
    "se": "voltaire/candide/the-modern-library"
  },
  "canterbury-tales": {
    "se": "geoffrey-chaucer/the-canterbury-tales"
  },
  "captains-courageous": {
    "se": "rudyard-kipling/captains-courageous"
  },
  "civil-disobedience": {
    "only": [
      "on-the-duty-of-civil-disobedience.xhtml"
    ],
    "se": "henry-david-thoreau/essays"
  },
  "common-sense": {
    "only": [
      "common-sense.xhtml"
    ],
    "se": "thomas-paine/essays"
  },
  "communist-manifesto": {
    "se": "karl-marx_friedrich-engels/the-communist-manifesto/samuel-moore"
  },
  "connecticut-yankee": {
    "se": "mark-twain/a-connecticut-yankee-in-king-arthurs-court"
  },
  "count-of-monte-cristo": {
    "se": "alexandre-dumas/the-count-of-monte-cristo/chapman-and-hall"
  },
  "country-of-blind-wells": {
    "se": "h-g-wells/short-fiction"
  },
  "country-pointed-firs": {
    "se": "sarah-orne-jewett/the-country-of-the-pointed-firs"
  },
  "crime-and-punishment": {
    "se": "fyodor-dostoevsky/crime-and-punishment/constance-garnett"
  },
  "david-copperfield": {
    "se": "charles-dickens/david-copperfield"
  },
  "dead-souls": {
    "se": "nikolai-gogol/dead-souls/c-j-hogarth"
  },
  "demons": {
    "se": "fyodor-dostoevsky/demons/constance-garnett"
  },
  "doctor-faustus-marlowe": {
    "se": "christopher-marlowe/the-tragical-history-of-doctor-faustus"
  },
  "doctor-moreau": {
    "se": "h-g-wells/the-island-of-doctor-moreau"
  },
  "dolls-house": {
    "se": "henrik-ibsen/a-dolls-house/r-farquharson-sharp"
  },
  "dombey-and-son": {
    "se": "charles-dickens/dombey-and-son"
  },
  "don-quixote": {
    "se": "miguel-de-cervantes-saavedra/don-quixote/john-ormsby"
  },
  "dorian-gray": {
    "se": "oscar-wilde/the-picture-of-dorian-gray"
  },
  "dracula": {
    "se": "bram-stoker/dracula"
  },
  "dubliners": {
    "se": "james-joyce/dubliners"
  },
  "earnest": {
    "se": "oscar-wilde/the-importance-of-being-earnest"
  },
  "earth-to-moon": {
    "se": "jules-verne/from-the-earth-to-the-moon/ward-lock-co"
  },
  "emma": {
    "se": "jane-austen/emma"
  },
  "erewhon": {
    "se": "samuel-butler/erewhon"
  },
  "ethan-frome": {
    "se": "edith-wharton/ethan-frome"
  },
  "eugenie-grandet": {
    "se": "honore-de-balzac/eugenie-grandet/clara-bell"
  },
  "evelina": {
    "se": "fanny-burney/evelina"
  },
  "fathers-and-sons": {
    "se": "ivan-turgenev/fathers-and-children/constance-garnett"
  },
  "federalist-papers": {
    "se": "alexander-hamilton_john-jay_james-madison/the-federalist-papers"
  },
  "financier-dreiser": {
    "se": "theodore-dreiser/the-financier"
  },
  "first-men-moon": {
    "se": "h-g-wells/the-first-men-in-the-moon"
  },
  "five-weeks-balloon": {
    "se": "jules-verne/five-weeks-in-a-balloon/william-lackland"
  },
  "food-of-the-gods": {
    "se": "h-g-wells/the-food-of-the-gods"
  },
  "frankenstein": {
    "se": "mary-shelley/frankenstein"
  },
  "frederick-douglass": {
    "se": "frederick-douglass/narrative-of-the-life-of-frederick-douglass"
  },
  "gitanjali": {
    "se": "rabindranath-tagore/gitanjali"
  },
  "gods-of-mars": {
    "se": "edgar-rice-burroughs/the-gods-of-mars"
  },
  "golden-bowl": {
    "se": "henry-james/the-golden-bowl"
  },
  "great-expectations": {
    "se": "charles-dickens/great-expectations"
  },
  "gullivers-travels": {
    "se": "jonathan-swift/gullivers-travels"
  },
  "hamlet": {
    "se": "william-shakespeare/hamlet"
  },
  "hard-times": {
    "se": "charles-dickens/hard-times"
  },
  "heart-of-darkness": {
    "only": [
      "heart-of-darkness.xhtml"
    ],
    "se": "joseph-conrad/short-fiction"
  },
  "heartbreak-house": {
    "se": "george-bernard-shaw/heartbreak-house"
  },
  "hedda-gabler": {
    "se": "henrik-ibsen/hedda-gabler/edmund-gosse_william-archer"
  },
  "heidi": {
    "se": "johanna-spyri/heidi/elisabeth-p-stork"
  },
  "herodotus-histories": {
    "se": "herodotus/histories/g-c-macaulay"
  },
  "hound-of-the-baskervilles": {
    "se": "arthur-conan-doyle/the-hound-of-the-baskervilles"
  },
  "house-of-mirth": {
    "se": "edith-wharton/the-house-of-mirth"
  },
  "howards-end": {
    "se": "e-m-forster/howards-end"
  },
  "huckleberry-finn": {
    "se": "mark-twain/the-adventures-of-huckleberry-finn"
  },
  "hunchback-notre-dame": {
    "se": "victor-hugo/notre-dame-de-paris/isabel-f-hapgood"
  },
  "innocence-father-brown": {
    "se": "g-k-chesterton/the-innocence-of-father-brown"
  },
  "innocents-abroad": {
    "se": "mark-twain/the-innocents-abroad"
  },
  "invisible-man": {
    "se": "h-g-wells/the-invisible-man"
  },
  "ivanhoe": {
    "se": "walter-scott/ivanhoe"
  },
  "jane-eyre": {
    "se": "charlotte-bronte/jane-eyre"
  },
  "jekyll-and-hyde": {
    "se": "robert-louis-stevenson/the-strange-case-of-dr-jekyll-and-mr-hyde"
  },
  "joan-of-arc-twain": {
    "se": "mark-twain/personal-recollections-of-joan-of-arc"
  },
  "journey-center-earth": {
    "se": "jules-verne/journey-to-the-center-of-the-earth/f-a-malleson"
  },
  "julius-caesar": {
    "se": "william-shakespeare/julius-caesar"
  },
  "just-so-stories": {
    "se": "rudyard-kipling/just-so-stories"
  },
  "kidnapped": {
    "se": "robert-louis-stevenson/kidnapped"
  },
  "kim": {
    "se": "rudyard-kipling/kim"
  },
  "king-lear": {
    "se": "william-shakespeare/king-lear"
  },
  "land-of-oz": {
    "se": "l-frank-baum/the-marvelous-land-of-oz"
  },
  "land-time-forgot": {
    "se": "edgar-rice-burroughs/the-land-that-time-forgot"
  },
  "last-of-the-mohicans": {
    "se": "james-fenimore-cooper/the-last-of-the-mohicans"
  },
  "legend-sleepy-hollow": {
    "only": [
      "the-legend-of-sleepy-hollow.xhtml"
    ],
    "se": "washington-irving/the-sketchbook-of-geoffrey-crayon-gent"
  },
  "les-miserables": {
    "se": "victor-hugo/les-miserables/isabel-f-hapgood"
  },
  "little-dorrit": {
    "se": "charles-dickens/little-dorrit"
  },
  "little-lord-fauntleroy": {
    "se": "frances-hodgson-burnett/little-lord-fauntleroy"
  },
  "little-princess": {
    "se": "frances-hodgson-burnett/a-little-princess"
  },
  "little-women": {
    "se": "louisa-may-alcott/little-women"
  },
  "lord-jim": {
    "se": "joseph-conrad/lord-jim"
  },
  "macbeth": {
    "se": "william-shakespeare/macbeth"
  },
  "madame-bovary": {
    "se": "gustave-flaubert/madame-bovary/eleanor-marx-aveling"
  },
  "magnificent-ambersons": {
    "se": "booth-tarkington/the-magnificent-ambersons"
  },
  "man-and-superman": {
    "se": "george-bernard-shaw/man-and-superman"
  },
  "man-iron-mask": {
    "only": [
      "part-3.xhtml"
    ],
    "se": "alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co",
    "title": "The Man in the Iron Mask"
  },
  "man-who-was-thursday": {
    "se": "g-k-chesterton/the-man-who-was-thursday"
  },
  "mansfield-park": {
    "se": "jane-austen/mansfield-park"
  },
  "martin-chuzzlewit": {
    "se": "charles-dickens/martin-chuzzlewit"
  },
  "martin-eden": {
    "se": "jack-london/martin-eden"
  },
  "meditations": {
    "se": "marcus-aurelius/meditations/george-long"
  },
  "memoirs-sherlock-holmes": {
    "se": "arthur-conan-doyle/the-memoirs-of-sherlock-holmes"
  },
  "merchant-of-venice": {
    "se": "william-shakespeare/the-merchant-of-venice"
  },
  "metamorphoses": {
    "se": "ovid/metamorphoses/various-translators"
  },
  "middlemarch": {
    "se": "george-eliot/middlemarch"
  },
  "midsummer-nights-dream": {
    "se": "william-shakespeare/a-midsummer-nights-dream"
  },
  "mill-on-the-floss": {
    "se": "george-eliot/the-mill-on-the-floss"
  },
  "moby-dick": {
    "se": "herman-melville/moby-dick"
  },
  "moll-flanders": {
    "se": "daniel-defoe/moll-flanders"
  },
  "moon-and-sixpence": {
    "se": "w-somerset-maugham/the-moon-and-sixpence"
  },
  "mountains-of-madness": {
    "se": "h-p-lovecraft/at-the-mountains-of-madness"
  },
  "mrs-warrens-profession": {
    "se": "george-bernard-shaw/mrs-warrens-profession"
  },
  "my-antonia": {
    "se": "willa-cather/my-antonia"
  },
  "mysterious-affair-styles": {
    "se": "agatha-christie/the-mysterious-affair-at-styles"
  },
  "mysterious-island": {
    "se": "jules-verne/the-mysterious-island/stephen-w-white"
  },
  "nicholas-nickleby": {
    "se": "charles-dickens/nicholas-nickleby"
  },
  "nicomachean-ethics": {
    "se": "aristotle/nicomachean-ethics/f-h-peters"
  },
  "northanger-abbey": {
    "se": "jane-austen/northanger-abbey"
  },
  "notes-from-underground": {
    "se": "fyodor-dostoevsky/notes-from-underground/constance-garnett"
  },
  "o-pioneers": {
    "se": "willa-cather/o-pioneers"
  },
  "oedipus-at-colonus": {
    "se": "sophocles/oedipus-at-colonus/francis-storr"
  },
  "oedipus-rex": {
    "se": "sophocles/oedipus-rex/francis-storr"
  },
  "of-human-bondage": {
    "se": "w-somerset-maugham/of-human-bondage"
  },
  "old-curiosity-shop": {
    "se": "charles-dickens/the-old-curiosity-shop"
  },
  "oliver-goldsmith-vicar": {
    "se": "oliver-goldsmith/the-vicar-of-wakefield"
  },
  "oliver-twist": {
    "se": "charles-dickens/oliver-twist"
  },
  "on-liberty-mill": {
    "se": "john-stuart-mill/on-liberty"
  },
  "origin-of-species": {
    "se": "charles-darwin/the-origin-of-species"
  },
  "othello": {
    "se": "william-shakespeare/othello"
  },
  "our-mutual-friend": {
    "se": "charles-dickens/our-mutual-friend"
  },
  "paradise-lost": {
    "se": "john-milton/paradise-lost"
  },
  "penguin-island": {
    "se": "anatole-france/penguin-island/a-w-evans"
  },
  "persuasion": {
    "se": "jane-austen/persuasion"
  },
  "peter-pan": {
    "se": "j-m-barrie/peter-and-wendy"
  },
  "phantom-of-opera": {
    "se": "gaston-leroux/the-phantom-of-the-opera/alexander-teixeira-de-mattos"
  },
  "pickwick-papers": {
    "se": "charles-dickens/the-pickwick-papers"
  },
  "pinocchio": {
    "se": "carlo-collodi/the-adventures-of-pinocchio"
  },
  "pollyanna": {
    "se": "eleanor-h-porter/pollyanna"
  },
  "portrait-artist": {
    "se": "james-joyce/a-portrait-of-the-artist-as-a-young-man"
  },
  "portrait-of-a-lady": {
    "se": "henry-james/the-portrait-of-a-lady"
  },
  "pride-and-prejudice": {
    "se": "jane-austen/pride-and-prejudice"
  },
  "prince-and-pauper": {
    "se": "mark-twain/the-prince-and-the-pauper"
  },
  "princess-and-goblin": {
    "se": "george-macdonald/the-princess-and-the-goblin"
  },
  "princess-of-mars": {
    "se": "edgar-rice-burroughs/a-princess-of-mars"
  },
  "prisoner-of-zenda": {
    "se": "anthony-hope/the-prisoner-of-zenda"
  },
  "puddnhead-wilson": {
    "se": "mark-twain/puddnhead-wilson"
  },
  "pygmalion": {
    "se": "george-bernard-shaw/pygmalion"
  },
  "railway-children": {
    "se": "e-nesbit/the-railway-children"
  },
  "red-badge-of-courage": {
    "se": "stephen-crane/the-red-badge-of-courage"
  },
  "return-of-sherlock-holmes": {
    "se": "arthur-conan-doyle/the-return-of-sherlock-holmes"
  },
  "return-of-tarzan": {
    "se": "edgar-rice-burroughs/the-return-of-tarzan"
  },
  "riddle-of-sands": {
    "se": "erskine-childers/the-riddle-of-the-sands"
  },
  "robinson-crusoe": {
    "se": "daniel-defoe/the-life-and-adventures-of-robinson-crusoe"
  },
  "romeo-and-juliet": {
    "se": "william-shakespeare/romeo-and-juliet"
  },
  "roughing-it": {
    "se": "mark-twain/roughing-it"
  },
  "scarlet-pimpernel": {
    "se": "baroness-orczy/the-scarlet-pimpernel"
  },
  "sea-wolf": {
    "se": "jack-london/the-sea-wolf"
  },
  "seagull-chekhov": {
    "se": "anton-chekhov/the-seagull/constance-garnett"
  },
  "secret-adversary": {
    "se": "agatha-christie/the-secret-adversary"
  },
  "secret-agent": {
    "se": "joseph-conrad/the-secret-agent"
  },
  "self-reliance": {
    "se": "ralph-waldo-emerson/essays"
  },
  "sense-and-sensibility": {
    "se": "jane-austen/sense-and-sensibility"
  },
  "sherlock-his-last-bow": {
    "se": "arthur-conan-doyle/his-last-bow"
  },
  "sherlock-holmes": {
    "se": "arthur-conan-doyle/the-adventures-of-sherlock-holmes"
  },
  "short-stories-poe": {
    "se": "edgar-allan-poe/short-fiction"
  },
  "sign-of-four": {
    "se": "arthur-conan-doyle/the-sign-of-the-four"
  },
  "silas-marner": {
    "se": "george-eliot/silas-marner"
  },
  "sister-carrie": {
    "se": "theodore-dreiser/sister-carrie"
  },
  "souls-of-black-folk": {
    "se": "w-e-b-du-bois/the-souls-of-black-folk"
  },
  "spoon-river-anthology": {
    "se": "edgar-lee-masters/spoon-river-anthology"
  },
  "study-in-scarlet": {
    "se": "arthur-conan-doyle/a-study-in-scarlet"
  },
  "taras-bulba": {
    "only": [
      "taras-bulba.xhtml"
    ],
    "se": "nikolai-gogol/short-fiction/various-translators"
  },
  "tartuffe": {
    "se": "moliere/tartuffe/curtis-hidden-page"
  },
  "tarzan-of-the-apes": {
    "se": "edgar-rice-burroughs/tarzan-of-the-apes"
  },
  "tess-dubervilles": {
    "se": "thomas-hardy/tess-of-the-durbervilles"
  },
  "the-awakening": {
    "se": "kate-chopin/the-awakening"
  },
  "the-call-of-cthulhu": {
    "only": [
      "the-call-of-cthulhu.xhtml"
    ],
    "se": "h-p-lovecraft/short-fiction"
  },
  "the-coral-island": {
    "se": "r-m-ballantyne/the-coral-island"
  },
  "the-eumenides": {
    "se": "aeschylus/the-eumenides/gilbert-murray"
  },
  "the-good-soldier": {
    "se": "ford-madox-ford/the-good-soldier"
  },
  "the-idiot": {
    "se": "fyodor-dostoevsky/the-idiot/eva-m-martin"
  },
  "the-iliad": {
    "se": "homer/the-iliad/william-cullen-bryant"
  },
  "the-iron-heel": {
    "se": "jack-london/the-iron-heel"
  },
  "the-jungle": {
    "se": "upton-sinclair/the-jungle"
  },
  "the-jungle-book": {
    "se": "rudyard-kipling/the-jungle-book"
  },
  "the-libation-bearers": {
    "se": "aeschylus/the-libation-bearers/gilbert-murray"
  },
  "the-lost-world": {
    "se": "arthur-conan-doyle/the-lost-world"
  },
  "the-moonstone": {
    "se": "wilkie-collins/the-moonstone"
  },
  "the-odyssey": {
    "se": "homer/the-odyssey/william-cullen-bryant"
  },
  "the-overcoat": {
    "se": "nikolai-gogol/short-fiction/various-translators"
  },
  "the-prince": {
    "se": "niccolo-machiavelli/the-prince/w-k-marriott"
  },
  "the-prophet": {
    "se": "kahlil-gibran/the-prophet"
  },
  "the-republic": {
    "only": [
      "republic.xhtml#republic-text"
    ],
    "se": "plato/dialogues/benjamin-jowett"
  },
  "the-scarlet-letter": {
    "se": "nathaniel-hawthorne/the-scarlet-letter"
  },
  "the-secret-garden": {
    "se": "frances-hodgson-burnett/the-secret-garden"
  },
  "the-tempest": {
    "se": "william-shakespeare/the-tempest"
  },
  "the-time-machine": {
    "se": "h-g-wells/the-time-machine"
  },
  "three-men-in-boat": {
    "se": "jerome-k-jerome/three-men-in-a-boat"
  },
  "three-musketeers": {
    "se": "alexandre-dumas/the-three-musketeers/william-robson"
  },
  "through-the-looking-glass": {
    "se": "lewis-carroll/through-the-looking-glass/john-tenniel"
  },
  "thus-spoke-zarathustra": {
    "se": "friedrich-nietzsche/thus-spake-zarathustra/thomas-common"
  },
  "tom-jones": {
    "se": "henry-fielding/the-history-of-tom-jones-a-foundling"
  },
  "tom-sawyer": {
    "se": "mark-twain/the-adventures-of-tom-sawyer"
  },
  "tono-bungay": {
    "se": "h-g-wells/tono-bungay"
  },
  "treasure-island": {
    "se": "robert-louis-stevenson/treasure-island"
  },
  "tristram-shandy": {
    "se": "laurence-sterne/the-life-and-opinions-of-tristram-shandy-gentleman"
  },
  "turn-of-the-screw": {
    "se": "henry-james/the-turn-of-the-screw"
  },
  "twelfth-night": {
    "se": "william-shakespeare/twelfth-night"
  },
  "twenty-years-after": {
    "se": "alexandre-dumas/twenty-years-after/estes-and-lauriat"
  },
  "typee": {
    "se": "herman-melville/typee"
  },
  "typhoon": {
    "only": [
      "typhoon.xhtml"
    ],
    "se": "joseph-conrad/short-fiction"
  },
  "ulysses": {
    "se": "james-joyce/ulysses"
  },
  "uncle-vanya": {
    "se": "anton-chekhov/uncle-vanya/constance-garnett"
  },
  "up-from-slavery": {
    "se": "booker-t-washington/up-from-slavery"
  },
  "valley-of-fear": {
    "se": "arthur-conan-doyle/the-valley-of-fear"
  },
  "vanity-fair": {
    "se": "william-makepeace-thackeray/vanity-fair"
  },
  "vicomte-bragelonne": {
    "se": "alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co"
  },
  "walden": {
    "se": "henry-david-thoreau/walden"
  },
  "war-and-peace": {
    "se": "leo-tolstoy/war-and-peace/louise-maude_aylmer-maude"
  },
  "war-of-the-worlds": {
    "se": "h-g-wells/the-war-of-the-worlds"
  },
  "warlord-mars": {
    "se": "edgar-rice-burroughs/the-warlord-of-mars"
  },
  "washington-square": {
    "se": "henry-james/washington-square"
  },
  "way-of-all-flesh": {
    "se": "samuel-butler/the-way-of-all-flesh"
  },
  "werther": {
    "se": "j-w-von-goethe/the-sorrows-of-young-werther/r-d-boylan"
  },
  "where-angels-fear": {
    "se": "e-m-forster/where-angels-fear-to-tread"
  },
  "white-fang": {
    "se": "jack-london/white-fang"
  },
  "wind-in-the-willows": {
    "se": "kenneth-grahame/the-wind-in-the-willows"
  },
  "wings-of-dove": {
    "se": "henry-james/the-wings-of-the-dove"
  },
  "wizard-of-oz": {
    "se": "l-frank-baum/the-wonderful-wizard-of-oz"
  },
  "woman-in-white": {
    "se": "wilkie-collins/the-woman-in-white"
  },
  "wuthering-heights": {
    "se": "emily-bronte/wuthering-heights"
  }
};

/* Slugs the library no longer has, and where their address now leads
   (src/_redirects carries the same): The Oresteia was Agamemnon alone,
   and Standard Ebooks has its three plays as three books; turn-of-screw
   was turn-of-the-screw filed twice. */
export const retired = {
  "oresteia": "agamemnon",
  "turn-of-screw": "turn-of-the-screw"
};

/* Books Standard Ebooks does not have, which stay Project Gutenberg
   texts (Metamorphosis among them, which is held back: Project Gutenberg
   marks David Wyllie's translation as copyrighted). */
export const kept = [
  "20000-leagues",
  "a-modest-proposal",
  "adam-bede",
  "caesar-cleopatra",
  "daisy-miller",
  "descent-of-man",
  "faust",
  "following-the-equator",
  "hans-brinker",
  "john-barleycorn",
  "life-on-mississippi",
  "maggie-girl-streets",
  "metamorphosis",
  "mysterious-stranger",
  "penrod",
  "plutarchs-lives",
  "poetics",
  "red-and-black",
  "roderick-hudson",
  "seventeen",
  "six-records",
  "star-rover",
  "tales-from-shakespeare",
  "the-yellow-wallpaper",
  "therese-raquin",
  "tom-sawyer-abroad",
  "what-maisie-knew",
  "when-sleeper-wakes"
];
