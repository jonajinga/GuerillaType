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
   Gutenberg number, then by title and author, then read by hand.

   Phase 2 (the owner's decision of 7 November 2026, all of Standard
   Ebooks) added every other book they publish, 1,307 of them: each under
   the title part of its address ("the-red-house-mystery"), with the
   author's surname added where two books share a title or the title is
   taken ("short-fiction-chekhov"). The collections we took one work out
   of come in whole as well, under their own slugs. */

export default {
  "813": {
    "se": "maurice-leblanc/813/alexander-teixeira-de-mattos"
  },
  "39-steps": {
    "se": "john-buchan/the-thirty-nine-steps"
  },
  "a-bid-for-fortune": {
    "se": "guy-boothby/a-bid-for-fortune"
  },
  "a-book-lovers-holidays-in-the-open": {
    "se": "theodore-roosevelt/a-book-lovers-holidays-in-the-open"
  },
  "a-bride-of-a-summers-day": {
    "se": "catherine-louisa-pirkis/a-bride-of-a-summers-day"
  },
  "a-christmas-carol": {
    "se": "charles-dickens/a-christmas-carol"
  },
  "a-confession": {
    "se": "leo-tolstoy/a-confession/aylmer-maude"
  },
  "a-country-gentleman-and-his-family": {
    "se": "margaret-oliphant/a-country-gentleman-and-his-family"
  },
  "a-cycle-of-the-west": {
    "se": "john-g-neihardt/a-cycle-of-the-west"
  },
  "a-damsel-in-distress": {
    "se": "p-g-wodehouse/a-damsel-in-distress"
  },
  "a-daughter-of-eve": {
    "se": "honore-de-balzac/a-daughter-of-eve/ellen-marriage"
  },
  "a-daughter-of-the-samurai": {
    "se": "etsu-inagaki-sugimoto/a-daughter-of-the-samurai"
  },
  "a-day-at-a-time": {
    "se": "archibald-alexander/a-day-at-a-time"
  },
  "a-farewell-to-arms": {
    "se": "ernest-hemingway/a-farewell-to-arms"
  },
  "a-fighting-man-of-mars": {
    "se": "edgar-rice-burroughs/a-fighting-man-of-mars"
  },
  "a-general-history-of-the-pirates": {
    "se": "captain-charles-johnson/a-general-history-of-the-pirates"
  },
  "a-general-view-of-positivism": {
    "se": "auguste-comte/a-general-view-of-positivism/j-h-bridges"
  },
  "a-gentleman-of-leisure": {
    "se": "p-g-wodehouse/a-gentleman-of-leisure"
  },
  "a-hazard-of-new-fortunes": {
    "se": "william-dean-howells/a-hazard-of-new-fortunes"
  },
  "a-high-wind-in-jamaica": {
    "se": "richard-hughes/a-high-wind-in-jamaica"
  },
  "a-house-of-gentlefolk": {
    "se": "ivan-turgenev/a-house-of-gentlefolk/constance-garnett"
  },
  "a-journal-of-the-plague-year": {
    "se": "daniel-defoe/a-journal-of-the-plague-year"
  },
  "a-man-could-stand-up": {
    "se": "ford-madox-ford/a-man-could-stand-up"
  },
  "a-marriage-settlement": {
    "se": "honore-de-balzac/a-marriage-settlement/clara-bell"
  },
  "a-negro-explorer-at-the-north-pole": {
    "se": "matthew-henson/a-negro-explorer-at-the-north-pole"
  },
  "a-pair-of-blue-eyes": {
    "se": "thomas-hardy/a-pair-of-blue-eyes"
  },
  "a-passage-to-india": {
    "se": "e-m-forster/a-passage-to-india"
  },
  "a-personal-record": {
    "se": "joseph-conrad/a-personal-record"
  },
  "a-pluralistic-universe": {
    "se": "william-james/a-pluralistic-universe"
  },
  "a-popular-schoolgirl": {
    "se": "angela-brazil/a-popular-schoolgirl"
  },
  "a-prefects-uncle": {
    "se": "p-g-wodehouse/a-prefects-uncle"
  },
  "a-room-with-a-view": {
    "se": "e-m-forster/a-room-with-a-view"
  },
  "a-sicilian-romance": {
    "se": "ann-radcliffe/a-sicilian-romance"
  },
  "a-start-in-life": {
    "se": "honore-de-balzac/a-start-in-life/clara-bell"
  },
  "a-strange-disappearance": {
    "se": "anna-katharine-green/a-strange-disappearance"
  },
  "a-strange-manuscript-found-in-a-copper-cylinder": {
    "se": "james-de-mille/a-strange-manuscript-found-in-a-copper-cylinder"
  },
  "a-tale-of-two-cities": {
    "se": "charles-dickens/a-tale-of-two-cities"
  },
  "a-tangled-tale": {
    "se": "lewis-carroll/a-tangled-tale"
  },
  "a-thief-in-the-night": {
    "se": "e-w-hornung/a-thief-in-the-night"
  },
  "a-treatise-of-human-nature": {
    "se": "david-hume/a-treatise-of-human-nature"
  },
  "a-vindication-of-the-rights-of-woman": {
    "se": "mary-wollstonecraft/a-vindication-of-the-rights-of-woman"
  },
  "a-voice-from-the-south": {
    "se": "anna-julia-cooper/a-voice-from-the-south"
  },
  "a-voyage-to-arcturus": {
    "se": "david-lindsay/a-voyage-to-arcturus"
  },
  "a-week-on-the-concord-and-merrimack-rivers": {
    "se": "henry-david-thoreau/a-week-on-the-concord-and-merrimack-rivers"
  },
  "a-woman-of-no-importance": {
    "se": "oscar-wilde/a-woman-of-no-importance"
  },
  "a-woman-of-thirty": {
    "se": "honore-de-balzac/a-woman-of-thirty/ellen-marriage"
  },
  "a-yankee-in-the-trenches": {
    "se": "robert-derby-holmes/a-yankee-in-the-trenches"
  },
  "adams-breed": {
    "se": "radclyffe-hall/adams-breed"
  },
  "aeneid": {
    "se": "virgil/the-aeneid/john-dryden"
  },
  "aesops-fables": {
    "se": "aesop/fables/v-s-vernon-jones"
  },
  "after-london": {
    "se": "richard-jefferies/after-london"
  },
  "after-the-divorce": {
    "se": "grazia-deledda/after-the-divorce/maria-hornor-lansdale"
  },
  "against-the-grain": {
    "se": "j-k-huysmans/against-the-grain/groves-michaux"
  },
  "agamemnon": {
    "se": "aeschylus/agamemnon/gilbert-murray"
  },
  "age-of-innocence": {
    "se": "edith-wharton/the-age-of-innocence"
  },
  "agnes-grey": {
    "se": "anne-bronte/agnes-grey"
  },
  "ajax": {
    "se": "sophocles/ajax/francis-storr"
  },
  "albert-savarus": {
    "se": "honore-de-balzac/albert-savarus/ellen-marriage"
  },
  "alice-adams": {
    "se": "booth-tarkington/alice-adams"
  },
  "alice-in-wonderland": {
    "se": "lewis-carroll/alices-adventures-in-wonderland/john-tenniel"
  },
  "all-quiet-on-the-western-front": {
    "se": "erich-maria-remarque/all-quiet-on-the-western-front/a-w-wheen"
  },
  "allan-quatermain": {
    "se": "h-rider-haggard/allan-quatermain"
  },
  "allan-quatermain-stories": {
    "se": "h-rider-haggard/allan-quatermain-stories"
  },
  "alls-well-that-ends-well": {
    "se": "william-shakespeare/alls-well-that-ends-well"
  },
  "almayers-folly": {
    "se": "joseph-conrad/almayers-folly"
  },
  "amaryllis-at-the-fair": {
    "se": "richard-jefferies/amaryllis-at-the-fair"
  },
  "ambassadors": {
    "se": "henry-james/the-ambassadors"
  },
  "american-indian-stories": {
    "se": "zitkala-sa/american-indian-stories"
  },
  "an-american-tragedy": {
    "se": "theodore-dreiser/an-american-tragedy"
  },
  "an-antarctic-mystery": {
    "se": "jules-verne/an-antarctic-mystery/frances-cashel-hoey"
  },
  "an-autobiography": {
    "se": "theodore-roosevelt/an-autobiography"
  },
  "an-enquiry-concerning-human-understanding": {
    "se": "david-hume/an-enquiry-concerning-human-understanding"
  },
  "an-ideal-husband": {
    "se": "oscar-wilde/an-ideal-husband"
  },
  "an-inquiry-into-the-accordancy-of-war-with-the-principles-of-christianity": {
    "se": "jonathan-dymond/an-inquiry-into-the-accordancy-of-war-with-the-principles-of-christianity"
  },
  "an-outback-marriage": {
    "se": "banjo-paterson/an-outback-marriage"
  },
  "an-outcast-of-the-islands": {
    "se": "joseph-conrad/an-outcast-of-the-islands"
  },
  "analects": {
    "se": "confucius/analects/james-legge"
  },
  "anna-karenina": {
    "se": "leo-tolstoy/anna-karenina/constance-garnett"
  },
  "anna-of-the-five-towns": {
    "se": "arnold-bennett/anna-of-the-five-towns"
  },
  "anne-of-avonlea": {
    "se": "l-m-montgomery/anne-of-avonlea"
  },
  "anne-of-green-gables": {
    "se": "l-m-montgomery/anne-of-green-gables"
  },
  "anne-of-the-island": {
    "se": "l-m-montgomery/anne-of-the-island"
  },
  "antic-hay": {
    "se": "aldous-huxley/antic-hay"
  },
  "antigone": {
    "se": "sophocles/antigone/francis-storr"
  },
  "antony-and-cleopatra": {
    "se": "william-shakespeare/antony-and-cleopatra"
  },
  "apology": {
    "only": [
      "apology.xhtml#apology-text"
    ],
    "se": "plato/dialogues/benjamin-jowett"
  },
  "armageddon-2419-a-d": {
    "se": "philip-francis-nowlan/armageddon-2419-a-d"
  },
  "armed-with-madness": {
    "se": "mary-butts/armed-with-madness"
  },
  "arms-and-the-man": {
    "se": "george-bernard-shaw/arms-and-the-man"
  },
  "around-the-world-eighty-days": {
    "se": "jules-verne/around-the-world-in-eighty-days/george-makepeace-towle"
  },
  "arrowsmith": {
    "se": "sinclair-lewis/arrowsmith"
  },
  "arsene-lupin-versus-herlock-sholmes": {
    "se": "maurice-leblanc/arsene-lupin-versus-herlock-sholmes/george-morehead"
  },
  "art-of-war": {
    "se": "sun-tzu/the-art-of-war/lionel-giles"
  },
  "as-i-lay-dying": {
    "se": "william-faulkner/as-i-lay-dying"
  },
  "as-you-like-it": {
    "se": "william-shakespeare/as-you-like-it"
  },
  "ashenden": {
    "se": "w-somerset-maugham/ashenden"
  },
  "ashton-kirk-investigator": {
    "se": "john-t-mcintyre/ashton-kirk-investigator"
  },
  "aspects-of-the-novel": {
    "se": "e-m-forster/aspects-of-the-novel"
  },
  "at-earths-core": {
    "se": "edgar-rice-burroughs/at-the-earths-core"
  },
  "at-the-back-of-the-north-wind": {
    "se": "george-macdonald/at-the-back-of-the-north-wind"
  },
  "at-the-villa-rose": {
    "se": "a-e-w-mason/at-the-villa-rose"
  },
  "aurora-floyd": {
    "se": "m-e-braddon/aurora-floyd"
  },
  "babbitt": {
    "se": "sinclair-lewis/babbitt"
  },
  "back-to-methuselah": {
    "se": "george-bernard-shaw/back-to-methuselah"
  },
  "backwater": {
    "se": "dorothy-m-richardson/backwater"
  },
  "bambi": {
    "se": "felix-salten/bambi/whittaker-chambers"
  },
  "banjo": {
    "se": "claude-mckay/banjo"
  },
  "barchester-towers": {
    "se": "anthony-trollope/barchester-towers"
  },
  "barlaam-and-ioasaph": {
    "se": "anonymous/barlaam-and-ioasaph/george-ratcliffe-woodward_harold-mattingly"
  },
  "barlasch-of-the-guard": {
    "se": "henry-seton-merriman/barlasch-of-the-guard"
  },
  "barnaby-rudge": {
    "se": "charles-dickens/barnaby-rudge"
  },
  "barriers-burned-away": {
    "se": "edward-payson-roe/barriers-burned-away"
  },
  "bartleby": {
    "only": [
      "bartleby.xhtml"
    ],
    "se": "herman-melville/short-fiction"
  },
  "basil": {
    "se": "wilkie-collins/basil"
  },
  "beasts-of-tarzan": {
    "se": "edgar-rice-burroughs/the-beasts-of-tarzan"
  },
  "beatrix": {
    "se": "honore-de-balzac/beatrix/james-waring"
  },
  "beautiful-stories-from-shakespeare": {
    "se": "e-nesbit/beautiful-stories-from-shakespeare"
  },
  "beauvallet": {
    "se": "georgette-heyer/beauvallet"
  },
  "before-adam": {
    "se": "jack-london/before-adam"
  },
  "behind-a-mask": {
    "se": "louisa-may-alcott/behind-a-mask"
  },
  "behind-that-curtain": {
    "se": "earl-derr-biggers/behind-that-curtain"
  },
  "bel-ami": {
    "se": "guy-de-maupassant/bel-ami/vizetelly-and-company"
  },
  "bellarion-the-fortunate": {
    "se": "rafael-sabatini/bellarion-the-fortunate"
  },
  "ben-hur": {
    "se": "lew-wallace/ben-hur"
  },
  "beowulf": {
    "se": "anonymous/beowulf/john-lesslie-hall"
  },
  "beric-the-briton": {
    "se": "g-a-henty/beric-the-briton"
  },
  "bertram-copes-year": {
    "se": "henry-blake-fuller/bertram-copes-year"
  },
  "betty-zane": {
    "se": "zane-grey/betty-zane"
  },
  "beyond-good-and-evil": {
    "se": "friedrich-nietzsche/beyond-good-and-evil/helen-zimmern"
  },
  "beyond-thirty": {
    "se": "edgar-rice-burroughs/beyond-thirty"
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
  "black-no-more": {
    "se": "george-schuyler/black-no-more"
  },
  "black-tulip": {
    "se": "alexandre-dumas/the-black-tulip/p-f-collier-and-son"
  },
  "bleak-house": {
    "se": "charles-dickens/bleak-house"
  },
  "blind-corner": {
    "se": "dornford-yates/blind-corner"
  },
  "blind-mice": {
    "se": "c-kay-scott/blind-mice"
  },
  "blue-hand": {
    "se": "edgar-wallace/blue-hand"
  },
  "brewsters-millions": {
    "se": "george-barr-mccutcheon/brewsters-millions"
  },
  "brigadier-gerard-stories": {
    "se": "arthur-conan-doyle/brigadier-gerard-stories"
  },
  "brood-of-the-witch-queen": {
    "se": "sax-rohmer/brood-of-the-witch-queen"
  },
  "brothers-karamazov": {
    "se": "fyodor-dostoevsky/the-brothers-karamazov/constance-garnett"
  },
  "brown-on-resolution": {
    "se": "c-s-forester/brown-on-resolution"
  },
  "buddenbrooks": {
    "se": "thomas-mann/buddenbrooks/h-t-lowe-porter"
  },
  "bulfinchs-mythology": {
    "se": "thomas-bulfinch/bulfinchs-mythology"
  },
  "bulldog-drummond": {
    "se": "h-c-mcneile/bulldog-drummond"
  },
  "cakes-and-ale": {
    "se": "w-somerset-maugham/cakes-and-ale"
  },
  "call-mr-fortune": {
    "se": "h-c-bailey/call-mr-fortune"
  },
  "call-of-the-wild": {
    "se": "jack-london/the-call-of-the-wild"
  },
  "calvary": {
    "se": "octave-mirbeau/calvary/louis-rich"
  },
  "can-such-things-be": {
    "se": "ambrose-bierce/can-such-things-be"
  },
  "can-you-forgive-her": {
    "se": "anthony-trollope/can-you-forgive-her"
  },
  "candida": {
    "se": "george-bernard-shaw/candida"
  },
  "candide": {
    "se": "voltaire/candide/the-modern-library"
  },
  "cane": {
    "se": "jean-toomer/cane"
  },
  "canterbury-tales": {
    "se": "geoffrey-chaucer/the-canterbury-tales"
  },
  "captain-blood": {
    "se": "rafael-sabatini/captain-blood"
  },
  "captain-jinks-hero": {
    "se": "ernest-howard-crosby/captain-jinks-hero"
  },
  "captains-courageous": {
    "se": "rudyard-kipling/captains-courageous"
  },
  "castle-rackrent": {
    "se": "maria-edgeworth/castle-rackrent"
  },
  "catriona": {
    "se": "robert-louis-stevenson/catriona"
  },
  "chance": {
    "se": "joseph-conrad/chance"
  },
  "charlotte-temple": {
    "se": "susanna-haswell-rowson/charlotte-temple"
  },
  "childrens-stories": {
    "se": "oscar-wilde/childrens-stories"
  },
  "chivalry": {
    "se": "james-branch-cabell/chivalry"
  },
  "cimarron": {
    "se": "edna-ferber/cimarron"
  },
  "civil-disobedience": {
    "only": [
      "on-the-duty-of-civil-disobedience.xhtml"
    ],
    "se": "henry-david-thoreau/essays"
  },
  "clarissa": {
    "se": "samuel-richardson/clarissa"
  },
  "cleopatra": {
    "se": "h-rider-haggard/cleopatra"
  },
  "clerambault": {
    "se": "romain-rolland/clerambault/katherine-miller"
  },
  "clotel": {
    "se": "william-wells-brown/clotel"
  },
  "clouds-of-witness": {
    "se": "dorothy-l-sayers/clouds-of-witness"
  },
  "cogewea-the-half-blood": {
    "se": "mourning-dove/cogewea-the-half-blood"
  },
  "commentaries-on-the-gallic-war": {
    "se": "julius-caesar/commentaries-on-the-gallic-war/w-a-mcdevitte_w-s-bohn"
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
  "conan-stories": {
    "se": "robert-e-howard/conan-stories"
  },
  "confessions-of-an-english-opium-eater": {
    "se": "thomas-de-quincey/confessions-of-an-english-opium-eater"
  },
  "confessions-of-zeno": {
    "se": "italo-svevo/confessions-of-zeno/beryl-de-zoete"
  },
  "connecticut-yankee": {
    "se": "mark-twain/a-connecticut-yankee-in-king-arthurs-court"
  },
  "contending-forces": {
    "se": "pauline-e-hopkins/contending-forces"
  },
  "continental-op-stories": {
    "se": "dashiell-hammett/continental-op-stories"
  },
  "coriolanus": {
    "se": "william-shakespeare/coriolanus"
  },
  "cornelli": {
    "se": "johanna-spyri/cornelli/elisabeth-p-stork"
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
  "cousin-henry": {
    "se": "anthony-trollope/cousin-henry"
  },
  "craig-kennedy-stories": {
    "se": "arthur-b-reeve/craig-kennedy-stories"
  },
  "cranford": {
    "se": "elizabeth-gaskell/cranford"
  },
  "crime-and-punishment": {
    "se": "fyodor-dostoevsky/crime-and-punishment/constance-garnett"
  },
  "crome-yellow": {
    "se": "aldous-huxley/crome-yellow"
  },
  "culture-and-anarchy": {
    "se": "matthew-arnold/culture-and-anarchy"
  },
  "cup-of-gold": {
    "se": "john-steinbeck/cup-of-gold"
  },
  "cymbeline": {
    "se": "william-shakespeare/cymbeline"
  },
  "dangerous-ages": {
    "se": "rose-macaulay/dangerous-ages"
  },
  "dangerous-liaisons": {
    "se": "pierre-choderlos-de-laclos/dangerous-liaisons/thomas-moore"
  },
  "daniel-deronda": {
    "se": "george-eliot/daniel-deronda"
  },
  "darby-ogill-and-the-good-people": {
    "se": "herminie-templeton-kavanagh/darby-ogill-and-the-good-people"
  },
  "dark-princess": {
    "se": "w-e-b-du-bois/dark-princess"
  },
  "darkwater": {
    "se": "w-e-b-du-bois/darkwater"
  },
  "david-copperfield": {
    "se": "charles-dickens/david-copperfield"
  },
  "david-harum": {
    "se": "edward-noyes-westcott/david-harum"
  },
  "dead-souls": {
    "se": "nikolai-gogol/dead-souls/c-j-hogarth"
  },
  "deadlock": {
    "se": "dorothy-m-richardson/deadlock"
  },
  "death-comes-for-the-archbishop": {
    "se": "willa-cather/death-comes-for-the-archbishop"
  },
  "decline-and-fall": {
    "se": "evelyn-waugh/decline-and-fall"
  },
  "demian": {
    "se": "hermann-hesse/demian/n-h-priday"
  },
  "democracy": {
    "se": "henry-adams/democracy"
  },
  "democracy-and-education": {
    "se": "john-dewey/democracy-and-education"
  },
  "democracy-and-social-ethics": {
    "se": "jane-addams/democracy-and-social-ethics"
  },
  "demons": {
    "se": "fyodor-dostoevsky/demons/constance-garnett"
  },
  "dialogues-plato": {
    "se": "plato/dialogues/benjamin-jowett"
  },
  "dialogues-seneca": {
    "se": "seneca/dialogues/aubrey-stewart"
  },
  "dick-sands-the-boy-captain": {
    "se": "jules-verne/dick-sands-the-boy-captain/ellen-e-frewer"
  },
  "discourses": {
    "se": "epictetus/discourses/george-long"
  },
  "discourses-on-livy": {
    "se": "niccolo-machiavelli/discourses-on-livy/ninian-hill-thomson"
  },
  "disenchantment": {
    "se": "c-e-montague/disenchantment"
  },
  "diverging-roads": {
    "se": "rose-wilder-lane/diverging-roads"
  },
  "doctor-faustus-marlowe": {
    "se": "christopher-marlowe/the-tragical-history-of-doctor-faustus"
  },
  "doctor-moreau": {
    "se": "h-g-wells/the-island-of-doctor-moreau"
  },
  "doctor-syn": {
    "se": "russell-thorndike/doctor-syn"
  },
  "doctor-thorne": {
    "se": "anthony-trollope/doctor-thorne"
  },
  "dodsworth": {
    "se": "sinclair-lewis/dodsworth"
  },
  "dolls-house": {
    "se": "henrik-ibsen/a-dolls-house/r-farquharson-sharp"
  },
  "dombey-and-son": {
    "se": "charles-dickens/dombey-and-son"
  },
  "domnei": {
    "se": "james-branch-cabell/domnei"
  },
  "don-juan": {
    "se": "lord-byron/don-juan"
  },
  "don-quixote": {
    "se": "miguel-de-cervantes-saavedra/don-quixote/john-ormsby"
  },
  "dorian-gray": {
    "se": "oscar-wilde/the-picture-of-dorian-gray"
  },
  "dorothy-and-the-wizard-in-oz": {
    "se": "l-frank-baum/dorothy-and-the-wizard-in-oz"
  },
  "downstream": {
    "se": "sigfrid-siwertz/downstream/e-classen"
  },
  "dr-mabuse-the-gambler": {
    "se": "norbert-jacques/dr-mabuse-the-gambler/lilian-a-clare"
  },
  "dr-wortles-school": {
    "se": "anthony-trollope/dr-wortles-school"
  },
  "dracula": {
    "se": "bram-stoker/dracula"
  },
  "driven-back-to-eden": {
    "se": "edward-payson-roe/driven-back-to-eden"
  },
  "dubliners": {
    "se": "james-joyce/dubliners"
  },
  "early-autumn": {
    "se": "louis-bromfield/early-autumn"
  },
  "earnest": {
    "se": "oscar-wilde/the-importance-of-being-earnest"
  },
  "earth-to-moon": {
    "se": "jules-verne/from-the-earth-to-the-moon/louis-mercier"
  },
  "edward-ii": {
    "se": "christopher-marlowe/edward-ii"
  },
  "edward-iii": {
    "se": "william-shakespeare/edward-iii"
  },
  "el-dorado": {
    "se": "baroness-orczy/el-dorado"
  },
  "el-filibusterismo": {
    "se": "jose-rizal/el-filibusterismo/charles-e-derbyshire"
  },
  "electra": {
    "se": "sophocles/electra/francis-storr"
  },
  "elizabeth-and-her-german-garden": {
    "se": "elizabeth-von-arnim/elizabeth-and-her-german-garden"
  },
  "elmer-gantry": {
    "se": "sinclair-lewis/elmer-gantry"
  },
  "emily-of-new-moon": {
    "se": "l-m-montgomery/emily-of-new-moon"
  },
  "eminent-victorians": {
    "se": "lytton-strachey/eminent-victorians"
  },
  "emma": {
    "se": "jane-austen/emma"
  },
  "english-as-she-is-spoke": {
    "se": "pedro-carolino_jose-da-fonseca/english-as-she-is-spoke"
  },
  "erewhon": {
    "se": "samuel-butler/erewhon"
  },
  "erewhon-revisited": {
    "se": "samuel-butler/erewhon-revisited"
  },
  "essays-malatesta": {
    "se": "errico-malatesta/essays/various-translators"
  },
  "essays-paine": {
    "se": "thomas-paine/essays"
  },
  "essays-thoreau": {
    "se": "henry-david-thoreau/essays"
  },
  "ethan-frome": {
    "se": "edith-wharton/ethan-frome"
  },
  "eugene-onegin": {
    "se": "alexander-pushkin/eugene-onegin/henry-spalding"
  },
  "eugenie-grandet": {
    "se": "honore-de-balzac/eugenie-grandet/clara-bell"
  },
  "evelina": {
    "se": "fanny-burney/evelina"
  },
  "exiles": {
    "se": "james-joyce/exiles"
  },
  "facing-the-flag": {
    "se": "jules-verne/facing-the-flag/f-tennyson-neely"
  },
  "fannys-first-play": {
    "se": "george-bernard-shaw/fannys-first-play"
  },
  "fantomas": {
    "se": "pierre-souvestre_marcel-allain/fantomas/cranstoun-metcalfe"
  },
  "far-from-the-madding-crowd": {
    "se": "thomas-hardy/far-from-the-madding-crowd"
  },
  "father-goriot": {
    "se": "honore-de-balzac/father-goriot/ellen-marriage"
  },
  "father-hensons-story-of-his-own-life": {
    "se": "josiah-henson/father-hensons-story-of-his-own-life"
  },
  "fathers-and-sons": {
    "se": "ivan-turgenev/fathers-and-children/constance-garnett"
  },
  "federalist-papers": {
    "se": "alexander-hamilton_john-jay_james-madison/the-federalist-papers"
  },
  "festus": {
    "se": "philip-james-bailey/festus"
  },
  "fifty-one-tales": {
    "se": "lord-dunsany/fifty-one-tales"
  },
  "figures-of-earth": {
    "se": "james-branch-cabell/figures-of-earth"
  },
  "file-no-113": {
    "se": "emile-gaboriau/file-no-113/james-r-osgood-and-company"
  },
  "financier-dreiser": {
    "se": "theodore-dreiser/the-financier"
  },
  "first-lensman": {
    "se": "e-e-smith/first-lensman"
  },
  "first-men-moon": {
    "se": "h-g-wells/the-first-men-in-the-moon"
  },
  "five-children-and-it": {
    "se": "e-nesbit/five-children-and-it"
  },
  "five-weeks-balloon": {
    "se": "jules-verne/five-weeks-in-a-balloon/william-lackland"
  },
  "flatland": {
    "se": "edwin-a-abbott/flatland"
  },
  "flight": {
    "se": "walter-white/flight"
  },
  "food-of-the-gods": {
    "se": "h-g-wells/the-food-of-the-gods"
  },
  "four-day-planet": {
    "se": "h-beam-piper/four-day-planet"
  },
  "framley-parsonage": {
    "se": "anthony-trollope/framley-parsonage"
  },
  "frankenstein": {
    "se": "mary-shelley/frankenstein"
  },
  "freckles": {
    "se": "gene-stratton-porter/freckles"
  },
  "fred-gross-stories": {
    "se": "ring-lardner/fred-gross-stories"
  },
  "frederick-douglass": {
    "se": "frederick-douglass/narrative-of-the-life-of-frederick-douglass"
  },
  "futility": {
    "se": "william-gerhardie/futility"
  },
  "gallions-reach": {
    "se": "h-m-tomlinson/gallions-reach"
  },
  "gentlemen-prefer-blondes": {
    "se": "anita-loos/gentlemen-prefer-blondes"
  },
  "germinal": {
    "se": "emile-zola/germinal/havelock-ellis"
  },
  "germinie-lacerteux": {
    "se": "edmond-de-goncourt_jules-de-goncourt/germinie-lacerteux/john-chestershire"
  },
  "geronimos-story-of-his-life": {
    "se": "geronimo/geronimos-story-of-his-life"
  },
  "getting-married": {
    "se": "george-bernard-shaw/getting-married"
  },
  "ghost-stories": {
    "se": "e-f-benson/ghost-stories"
  },
  "ghosts": {
    "se": "henrik-ibsen/ghosts/william-archer"
  },
  "giants-bread": {
    "se": "agatha-christie/giants-bread"
  },
  "gil-blas": {
    "se": "alain-rene-lesage/gil-blas/tobias-smollett"
  },
  "gitanjali": {
    "se": "rabindranath-tagore/gitanjali"
  },
  "gladiator": {
    "se": "philip-wylie/gladiator"
  },
  "gods-of-mars": {
    "se": "edgar-rice-burroughs/the-gods-of-mars"
  },
  "golden-bowl": {
    "se": "henry-james/the-golden-bowl"
  },
  "golf-stories": {
    "se": "p-g-wodehouse/golf-stories"
  },
  "great-expectations": {
    "se": "charles-dickens/great-expectations"
  },
  "green-forest-stories": {
    "se": "thornton-w-burgess/green-forest-stories"
  },
  "green-meadow-stories": {
    "se": "thornton-w-burgess/green-meadow-stories"
  },
  "greene-ferne-farm": {
    "se": "richard-jefferies/greene-ferne-farm"
  },
  "greenmantle": {
    "se": "john-buchan/greenmantle"
  },
  "growth-of-the-soil": {
    "se": "knut-hamsun/growth-of-the-soil/w-w-worster"
  },
  "gudrun": {
    "se": "anonymous/gudrun/mary-pickering-nichols"
  },
  "gullibles-travels": {
    "se": "ring-lardner/gullibles-travels"
  },
  "gullivers-travels": {
    "se": "jonathan-swift/gullivers-travels"
  },
  "hadji-murad": {
    "se": "leo-tolstoy/hadji-murad/aylmer-maude"
  },
  "hadrian-the-seventh": {
    "se": "frederick-rolfe/hadrian-the-seventh"
  },
  "hamilton": {
    "se": "mary-p-hamlin_george-arliss/hamilton"
  },
  "hamlet": {
    "se": "william-shakespeare/hamlet"
  },
  "hand-and-ring": {
    "se": "anna-katharine-green/hand-and-ring"
  },
  "hard-times": {
    "se": "charles-dickens/hard-times"
  },
  "hardings-luck": {
    "se": "e-nesbit/hardings-luck"
  },
  "harry-heathcote-of-gangoil": {
    "se": "anthony-trollope/harry-heathcote-of-gangoil"
  },
  "hay-fever": {
    "se": "noel-coward/hay-fever"
  },
  "he-knew-he-was-right": {
    "se": "anthony-trollope/he-knew-he-was-right"
  },
  "he-who-gets-slapped": {
    "se": "leonid-andreyev/he-who-gets-slapped/gregory-zilboorg"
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
  "henry-iv-part-i": {
    "se": "william-shakespeare/henry-iv-part-i"
  },
  "henry-iv-part-ii": {
    "se": "william-shakespeare/henry-iv-part-ii"
  },
  "henry-v": {
    "se": "william-shakespeare/henry-v"
  },
  "henry-vi-part-i": {
    "se": "william-shakespeare/henry-vi-part-i"
  },
  "henry-vi-part-ii": {
    "se": "william-shakespeare/henry-vi-part-ii"
  },
  "henry-vi-part-iii": {
    "se": "william-shakespeare/henry-vi-part-iii"
  },
  "henry-viii": {
    "se": "william-shakespeare/henry-viii"
  },
  "heretics": {
    "se": "g-k-chesterton/heretics"
  },
  "herland": {
    "se": "charlotte-perkins-gilman/herland"
  },
  "herodotus-histories": {
    "se": "herodotus/histories/g-c-macaulay"
  },
  "hester": {
    "se": "margaret-oliphant/hester"
  },
  "hindu-tales-from-the-sanskrit": {
    "se": "s-m-mitra/hindu-tales-from-the-sanskrit"
  },
  "his-family": {
    "se": "ernest-poole/his-family"
  },
  "his-masterpiece": {
    "se": "emile-zola/his-masterpiece/ernest-alfred-vizetelly"
  },
  "his-royal-nibs": {
    "se": "winnifred-eaton-reeve/his-royal-nibs"
  },
  "history-of-the-peloponnesian-war": {
    "se": "thucydides/history-of-the-peloponnesian-war/richard-crawley"
  },
  "home-to-harlem": {
    "se": "claude-mckay/home-to-harlem"
  },
  "honeycomb": {
    "se": "dorothy-m-richardson/honeycomb"
  },
  "hound-of-the-baskervilles": {
    "se": "arthur-conan-doyle/the-hound-of-the-baskervilles"
  },
  "house-of-mirth": {
    "se": "edith-wharton/the-house-of-mirth"
  },
  "household-tales": {
    "se": "jacob-grimm_wilhelm-grimm/household-tales/margaret-hunt"
  },
  "how-the-other-half-lives": {
    "se": "jacob-riis/how-the-other-half-lives"
  },
  "how-to-tell-the-birds-from-the-flowers-and-other-woodcuts": {
    "se": "robert-williams-wood/how-to-tell-the-birds-from-the-flowers-and-other-woodcuts"
  },
  "howards-end": {
    "se": "e-m-forster/howards-end"
  },
  "huckleberry-finn": {
    "se": "mark-twain/the-adventures-of-huckleberry-finn"
  },
  "hudibras": {
    "se": "samuel-butler-1612-1680/hudibras"
  },
  "hudson-river-bracketed": {
    "se": "edith-wharton/hudson-river-bracketed"
  },
  "human-nature-and-conduct": {
    "se": "john-dewey/human-nature-and-conduct"
  },
  "hunchback-notre-dame": {
    "se": "victor-hugo/notre-dame-de-paris/isabel-f-hapgood"
  },
  "hunger": {
    "se": "knut-hamsun/hunger/george-egerton"
  },
  "hunting-for-hidden-gold": {
    "se": "franklin-w-dixon/hunting-for-hidden-gold"
  },
  "huntingtower": {
    "se": "john-buchan/huntingtower"
  },
  "hypatia": {
    "se": "charles-kingsley/hypatia"
  },
  "i-will-repay": {
    "se": "baroness-orczy/i-will-repay"
  },
  "idylls-of-the-king": {
    "se": "alfred-lord-tennyson/idylls-of-the-king"
  },
  "if-i-had-a-father": {
    "se": "george-macdonald/if-i-had-a-father"
  },
  "in-darkest-london": {
    "se": "ada-elizabeth-chesterton/in-darkest-london"
  },
  "in-search-of-lost-time": {
    "se": "marcel-proust/in-search-of-lost-time/c-k-scott-moncrieff"
  },
  "in-search-of-the-castaways": {
    "se": "jules-verne/in-search-of-the-castaways/j-b-lippincott-co"
  },
  "in-the-days-of-the-comet": {
    "se": "h-g-wells/in-the-days-of-the-comet"
  },
  "in-the-midst-of-life": {
    "se": "ambrose-bierce/in-the-midst-of-life"
  },
  "incidents-in-the-life-of-a-slave-girl": {
    "se": "linda-brent/incidents-in-the-life-of-a-slave-girl"
  },
  "indian-fairy-tales": {
    "se": "joseph-jacobs/indian-fairy-tales"
  },
  "indian-summer": {
    "se": "william-dean-howells/indian-summer"
  },
  "indiscretions-of-archie": {
    "se": "p-g-wodehouse/indiscretions-of-archie"
  },
  "innocence-father-brown": {
    "se": "g-k-chesterton/the-innocence-of-father-brown"
  },
  "innocents-abroad": {
    "se": "mark-twain/the-innocents-abroad"
  },
  "inspector-frenchs-greatest-case": {
    "se": "freeman-wills-crofts/inspector-frenchs-greatest-case"
  },
  "interim": {
    "se": "dorothy-m-richardson/interim"
  },
  "invaders-from-the-infinite": {
    "se": "john-w-campbell/invaders-from-the-infinite"
  },
  "invisible-man": {
    "se": "h-g-wells/the-invisible-man"
  },
  "iola-leroy": {
    "se": "frances-ellen-watkins-harper/iola-leroy"
  },
  "irish-fairy-tales": {
    "se": "james-stephens/irish-fairy-tales"
  },
  "islands-of-space": {
    "se": "john-w-campbell/islands-of-space"
  },
  "ivanhoe": {
    "se": "walter-scott/ivanhoe"
  },
  "ivanov": {
    "se": "anton-chekhov/ivanov/constance-garnett"
  },
  "jack-keefe-stories": {
    "se": "ring-lardner/jack-keefe-stories"
  },
  "jacobs-room": {
    "se": "virginia-woolf/jacobs-room"
  },
  "jane-eyre": {
    "se": "charlotte-bronte/jane-eyre"
  },
  "jean-christophe": {
    "se": "romain-rolland/jean-christophe/gilbert-cannan"
  },
  "jeeves-stories": {
    "se": "p-g-wodehouse/jeeves-stories"
  },
  "jekyll-and-hyde": {
    "se": "robert-louis-stevenson/the-strange-case-of-dr-jekyll-and-mr-hyde"
  },
  "jenny": {
    "se": "sigrid-undset/jenny/w-emme"
  },
  "jesus-the-son-of-man": {
    "se": "kahlil-gibran/jesus-the-son-of-man"
  },
  "jibby-jones": {
    "se": "ellis-parker-butler/jibby-jones"
  },
  "joan-of-arc-twain": {
    "se": "mark-twain/personal-recollections-of-joan-of-arc"
  },
  "john-browns-body": {
    "se": "stephen-vincent-benet/john-browns-body"
  },
  "john-silence-stories": {
    "se": "algernon-blackwood/john-silence-stories"
  },
  "journals": {
    "se": "alexander-mackenzie/journals"
  },
  "journey-center-earth": {
    "se": "jules-verne/journey-to-the-center-of-the-earth/f-a-malleson"
  },
  "jude-the-obscure": {
    "se": "thomas-hardy/jude-the-obscure"
  },
  "julius-caesar": {
    "se": "william-shakespeare/julius-caesar"
  },
  "june-moon": {
    "se": "ring-lardner_george-s-kaufman/june-moon"
  },
  "jungle-tales-of-tarzan": {
    "se": "edgar-rice-burroughs/jungle-tales-of-tarzan"
  },
  "jurgen": {
    "se": "james-branch-cabell/jurgen"
  },
  "just-so-stories": {
    "se": "rudyard-kipling/just-so-stories"
  },
  "just-william": {
    "se": "richmal-crompton/just-william"
  },
  "kai-lungs-golden-hours": {
    "se": "ernest-bramah/kai-lungs-golden-hours"
  },
  "kate-plus-10": {
    "se": "edgar-wallace/kate-plus-10"
  },
  "key-out-of-time": {
    "se": "andre-norton/key-out-of-time"
  },
  "khaled": {
    "se": "f-marion-crawford/khaled"
  },
  "kidnapped": {
    "se": "robert-louis-stevenson/kidnapped"
  },
  "kim": {
    "se": "rudyard-kipling/kim"
  },
  "king-coal": {
    "se": "upton-sinclair/king-coal"
  },
  "king-john": {
    "se": "william-shakespeare/king-john"
  },
  "king-lear": {
    "se": "william-shakespeare/king-lear"
  },
  "king-solomons-mines": {
    "se": "h-rider-haggard/king-solomons-mines"
  },
  "kipps": {
    "se": "h-g-wells/kipps"
  },
  "krakatit": {
    "se": "karel-capek/krakatit/lawrence-hyde"
  },
  "kusamakura": {
    "se": "natsume-soseki/kusamakura/takahashi-kazutomo"
  },
  "la-bas": {
    "se": "j-k-huysmans/la-bas/keene-wallace"
  },
  "lady-audleys-secret": {
    "se": "m-e-braddon/lady-audleys-secret"
  },
  "lady-chatterleys-lover": {
    "se": "d-h-lawrence/lady-chatterleys-lover"
  },
  "lady-into-fox": {
    "se": "david-garnett/lady-into-fox"
  },
  "lady-roses-daughter": {
    "se": "mary-augusta-ward/lady-roses-daughter"
  },
  "lady-windermeres-fan": {
    "se": "oscar-wilde/lady-windermeres-fan"
  },
  "lais": {
    "se": "marie-de-france/lais/eugene-mason"
  },
  "land-of-oz": {
    "se": "l-frank-baum/the-marvelous-land-of-oz"
  },
  "land-time-forgot": {
    "se": "edgar-rice-burroughs/the-land-that-time-forgot"
  },
  "last-and-first-men": {
    "se": "olaf-stapledon/last-and-first-men"
  },
  "last-of-the-mohicans": {
    "se": "james-fenimore-cooper/the-last-of-the-mohicans"
  },
  "laughing-boy": {
    "se": "oliver-la-farge/laughing-boy"
  },
  "lavengro": {
    "se": "george-borrow/lavengro"
  },
  "lay-down-your-arms": {
    "se": "bertha-von-suttner/lay-down-your-arms/t-holmes"
  },
  "le-morte-darthur": {
    "se": "thomas-malory/le-morte-darthur"
  },
  "leave-it-to-psmith": {
    "se": "p-g-wodehouse/leave-it-to-psmith"
  },
  "leaves-of-grass": {
    "se": "walt-whitman/leaves-of-grass"
  },
  "legend-sleepy-hollow": {
    "only": [
      "the-legend-of-sleepy-hollow.xhtml"
    ],
    "se": "washington-irving/the-sketchbook-of-geoffrey-crayon-gent"
  },
  "legends-of-vancouver": {
    "se": "e-pauline-johnson/legends-of-vancouver"
  },
  "les-miserables": {
    "se": "victor-hugo/les-miserables/isabel-f-hapgood"
  },
  "letters-of-two-brides": {
    "se": "honore-de-balzac/letters-of-two-brides/r-s-scott"
  },
  "letters-written-during-a-short-residence-in-sweden-norway-and-denmark": {
    "se": "mary-wollstonecraft/letters-written-during-a-short-residence-in-sweden-norway-and-denmark"
  },
  "leviathan": {
    "se": "thomas-hobbes/leviathan"
  },
  "liberalism": {
    "se": "l-t-hobhouse/liberalism"
  },
  "lilith": {
    "se": "george-macdonald/lilith"
  },
  "little-caesar": {
    "se": "w-r-burnett/little-caesar"
  },
  "little-dorrit": {
    "se": "charles-dickens/little-dorrit"
  },
  "little-fuzzy": {
    "se": "h-beam-piper/little-fuzzy"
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
  "lolly-willowes": {
    "se": "sylvia-townsend-warner/lolly-willowes"
  },
  "look-homeward-angel": {
    "se": "thomas-wolfe/look-homeward-angel"
  },
  "looking-backward": {
    "se": "edward-bellamy/looking-backward"
  },
  "lord-arthur-saviles-crime-and-other-stories": {
    "se": "oscar-wilde/lord-arthur-saviles-crime-and-other-stories"
  },
  "lord-jim": {
    "se": "joseph-conrad/lord-jim"
  },
  "lord-peter-views-the-body": {
    "se": "dorothy-l-sayers/lord-peter-views-the-body"
  },
  "lord-tonys-wife": {
    "se": "baroness-orczy/lord-tonys-wife"
  },
  "lorna-doone": {
    "se": "r-d-blackmore/lorna-doone"
  },
  "lost-face": {
    "se": "jack-london/lost-face"
  },
  "lost-illusions": {
    "se": "honore-de-balzac/lost-illusions/ellen-marriage"
  },
  "lost-mans-lane": {
    "se": "anna-katharine-green/lost-mans-lane"
  },
  "love-among-the-chickens": {
    "se": "p-g-wodehouse/love-among-the-chickens"
  },
  "loves-labours-lost": {
    "se": "william-shakespeare/loves-labours-lost"
  },
  "lud-in-the-mist": {
    "se": "hope-mirrlees/lud-in-the-mist"
  },
  "lyrical-ballads": {
    "se": "william-wordsworth_samuel-taylor-coleridge/lyrical-ballads"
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
  "magnificent-obsession": {
    "se": "lloyd-c-douglas/magnificent-obsession"
  },
  "magnolia-leaves": {
    "se": "mary-weston-fordham/magnolia-leaves"
  },
  "main-street": {
    "se": "sinclair-lewis/main-street"
  },
  "maiwas-revenge": {
    "se": "h-rider-haggard/maiwas-revenge"
  },
  "major-barbara": {
    "se": "george-bernard-shaw/major-barbara"
  },
  "malleus-maleficarum": {
    "se": "heinrich-kramer/malleus-maleficarum/montague-summers"
  },
  "man-and-superman": {
    "se": "george-bernard-shaw/man-and-superman"
  },
  "man-and-wife": {
    "se": "wilkie-collins/man-and-wife"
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
  "manalive": {
    "se": "g-k-chesterton/manalive"
  },
  "manhattan-transfer": {
    "se": "john-dos-passos/manhattan-transfer"
  },
  "mansfield-park": {
    "se": "jane-austen/mansfield-park"
  },
  "maria": {
    "se": "jorge-isaacs/maria/rollo-ogden"
  },
  "maria-chapdelaine": {
    "se": "louis-hemon/maria-chapdelaine/w-h-blake"
  },
  "marius-the-epicurean": {
    "se": "walter-pater/marius-the-epicurean"
  },
  "mark-rutherfords-deliverance": {
    "se": "mark-rutherford/mark-rutherfords-deliverance"
  },
  "martin-bircks-youth": {
    "se": "hjalmar-soderberg/martin-bircks-youth/charles-wharton-stork"
  },
  "martin-chuzzlewit": {
    "se": "charles-dickens/martin-chuzzlewit"
  },
  "martin-eden": {
    "se": "jack-london/martin-eden"
  },
  "mary-mary": {
    "se": "james-stephens/mary-mary"
  },
  "mary-olivier-a-life": {
    "se": "may-sinclair/mary-olivier-a-life"
  },
  "master-flea": {
    "se": "e-t-a-hoffmann/master-flea/george-soane"
  },
  "mauprat": {
    "se": "george-sand/mauprat/stanley-young"
  },
  "mcteague": {
    "se": "frank-norris/mcteague"
  },
  "measure-for-measure": {
    "se": "william-shakespeare/measure-for-measure"
  },
  "meditations": {
    "se": "marcus-aurelius/meditations/george-long"
  },
  "melmoth-the-wanderer": {
    "se": "charles-robert-maturin/melmoth-the-wanderer"
  },
  "memoirs-of-a-foxhunting-man": {
    "se": "siegfried-sassoon/memoirs-of-a-foxhunting-man"
  },
  "memoirs-of-a-midget": {
    "se": "walter-de-la-mare/memoirs-of-a-midget"
  },
  "memoirs-of-a-revolutionist": {
    "se": "peter-kropotkin/memoirs-of-a-revolutionist"
  },
  "memoirs-of-an-infantry-officer": {
    "se": "siegfried-sassoon/memoirs-of-an-infantry-officer"
  },
  "memoirs-of-arsene-lupin": {
    "se": "maurice-leblanc/memoirs-of-arsene-lupin/alexander-teixeira-de-mattos"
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
  "metropolis": {
    "se": "thea-von-harbou/metropolis/the-readers-library"
  },
  "michael-strogoff": {
    "se": "jules-verne/michael-strogoff/w-h-g-kingston"
  },
  "middlemarch": {
    "se": "george-eliot/middlemarch"
  },
  "midst-the-wild-carpathians": {
    "se": "mor-jokai/midst-the-wild-carpathians/robert-nisbet-bain"
  },
  "midsummer-nights-dream": {
    "se": "william-shakespeare/a-midsummer-nights-dream"
  },
  "midwinter": {
    "se": "john-buchan/midwinter"
  },
  "mike": {
    "se": "p-g-wodehouse/mike"
  },
  "mill-on-the-floss": {
    "se": "george-eliot/the-mill-on-the-floss"
  },
  "mireio": {
    "se": "frederic-mistral/mireio/harriet-waters-preston"
  },
  "misalliance": {
    "se": "george-bernard-shaw/misalliance"
  },
  "miss-marjoribanks": {
    "se": "margaret-oliphant/miss-marjoribanks"
  },
  "miss-mole": {
    "se": "e-h-young/miss-mole"
  },
  "moby-dick": {
    "se": "herman-melville/moby-dick"
  },
  "modeste-mignon": {
    "se": "honore-de-balzac/modeste-mignon/clara-bell"
  },
  "moll-flanders": {
    "se": "daniel-defoe/moll-flanders"
  },
  "monsieur-lecoq": {
    "se": "emile-gaboriau/monsieur-lecoq/laura-e-kendall"
  },
  "moon-and-sixpence": {
    "se": "w-somerset-maugham/the-moon-and-sixpence"
  },
  "moonfleet": {
    "se": "john-meade-falkner/moonfleet"
  },
  "moral-letters-to-lucilius": {
    "se": "seneca/moral-letters-to-lucilius/richard-m-gummere"
  },
  "moribund-society-and-anarchy": {
    "se": "jean-grave/moribund-society-and-anarchy/voltairine-de-cleyre"
  },
  "mountains-of-madness": {
    "se": "h-p-lovecraft/at-the-mountains-of-madness"
  },
  "moving-the-mountain": {
    "se": "charlotte-perkins-gilman/moving-the-mountain"
  },
  "mr-britling-sees-it-through": {
    "se": "h-g-wells/mr-britling-sees-it-through"
  },
  "mr-incouls-misadventure": {
    "se": "edgar-saltus/mr-incouls-misadventure"
  },
  "mr-mulliner-stories": {
    "se": "p-g-wodehouse/mr-mulliner-stories"
  },
  "mr-standfast": {
    "se": "john-buchan/mr-standfast"
  },
  "mrs-dalloway": {
    "se": "virginia-woolf/mrs-dalloway"
  },
  "mrs-warrens-profession": {
    "se": "george-bernard-shaw/mrs-warrens-profession"
  },
  "much-ado-about-nothing": {
    "se": "william-shakespeare/much-ado-about-nothing"
  },
  "murder-by-the-clock": {
    "se": "rufus-king/murder-by-the-clock"
  },
  "murder-in-the-gunroom": {
    "se": "h-beam-piper/murder-in-the-gunroom"
  },
  "murder-in-the-maze": {
    "se": "j-j-connington/murder-in-the-maze"
  },
  "mutual-aid": {
    "se": "peter-kropotkin/mutual-aid"
  },
  "my-antonia": {
    "se": "willa-cather/my-antonia"
  },
  "my-brilliant-career": {
    "se": "miles-franklin/my-brilliant-career"
  },
  "my-disillusionment-in-russia": {
    "se": "emma-goldman/my-disillusionment-in-russia"
  },
  "my-first-summer-in-the-sierra": {
    "se": "john-muir/my-first-summer-in-the-sierra"
  },
  "my-four-weeks-in-france": {
    "se": "ring-lardner/my-four-weeks-in-france"
  },
  "my-life-in-china-and-america": {
    "se": "yung-wing/my-life-in-china-and-america"
  },
  "my-reminiscences": {
    "se": "rabindranath-tagore/my-reminiscences/the-macmillan-company"
  },
  "mysterious-affair-styles": {
    "se": "agatha-christie/the-mysterious-affair-at-styles"
  },
  "mysterious-island": {
    "se": "jules-verne/the-mysterious-island/stephen-w-white"
  },
  "mystery-at-lynden-sands": {
    "se": "j-j-connington/mystery-at-lynden-sands"
  },
  "national-avenue": {
    "se": "booth-tarkington/national-avenue"
  },
  "new-grub-street": {
    "se": "george-gissing/new-grub-street"
  },
  "new-hampshire": {
    "se": "robert-frost/new-hampshire"
  },
  "news-from-nowhere": {
    "se": "william-morris/news-from-nowhere"
  },
  "nicholas-nickleby": {
    "se": "charles-dickens/nicholas-nickleby"
  },
  "nicomachean-ethics": {
    "se": "aristotle/nicomachean-ethics/f-h-peters"
  },
  "niels-lyhne": {
    "se": "j-p-jacobsen/niels-lyhne/hanna-astrup-larsen"
  },
  "night-and-day": {
    "se": "virginia-woolf/night-and-day"
  },
  "nightmare-abbey": {
    "se": "thomas-love-peacock/nightmare-abbey"
  },
  "no-more-parades": {
    "se": "ford-madox-ford/no-more-parades"
  },
  "no-name": {
    "se": "wilkie-collins/no-name"
  },
  "no-treason": {
    "se": "lysander-spooner/no-treason"
  },
  "noli-me-tangere": {
    "se": "jose-rizal/noli-me-tangere/charles-e-derbyshire"
  },
  "nonsense-books": {
    "se": "edward-lear/nonsense-books"
  },
  "nordenholts-million": {
    "se": "j-j-connington/nordenholts-million"
  },
  "north-and-south": {
    "se": "elizabeth-gaskell/north-and-south"
  },
  "north-of-boston": {
    "se": "robert-frost/north-of-boston"
  },
  "northanger-abbey": {
    "se": "jane-austen/northanger-abbey"
  },
  "nostromo": {
    "se": "joseph-conrad/nostromo"
  },
  "not-without-laughter": {
    "se": "langston-hughes/not-without-laughter"
  },
  "notes-from-underground": {
    "se": "fyodor-dostoevsky/notes-from-underground/constance-garnett"
  },
  "now-it-can-be-told": {
    "se": "philip-gibbs/now-it-can-be-told"
  },
  "o-pioneers": {
    "se": "willa-cather/o-pioneers"
  },
  "oberland": {
    "se": "dorothy-m-richardson/oberland"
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
  "of-one-blood": {
    "se": "pauline-e-hopkins/of-one-blood"
  },
  "oil": {
    "se": "upton-sinclair/oil"
  },
  "old-curiosity-shop": {
    "se": "charles-dickens/the-old-curiosity-shop"
  },
  "old-indian-legends": {
    "se": "zitkala-sa/old-indian-legends"
  },
  "oliver-goldsmith-vicar": {
    "se": "oliver-goldsmith/the-vicar-of-wakefield"
  },
  "oliver-twist": {
    "se": "charles-dickens/oliver-twist"
  },
  "olney-hymns": {
    "se": "john-newton_william-cowper/olney-hymns"
  },
  "omega": {
    "se": "camille-flammarion/omega/j-b-walker"
  },
  "on-a-chinese-screen": {
    "se": "w-somerset-maugham/on-a-chinese-screen"
  },
  "on-a-pincushion": {
    "se": "mary-de-morgan/on-a-pincushion"
  },
  "on-liberty-mill": {
    "se": "john-stuart-mill/on-liberty"
  },
  "on-the-art-of-reading": {
    "se": "arthur-quiller-couch/on-the-art-of-reading"
  },
  "on-the-art-of-writing": {
    "se": "arthur-quiller-couch/on-the-art-of-writing"
  },
  "on-the-eve": {
    "se": "ivan-turgenev/on-the-eve/constance-garnett"
  },
  "on-the-making-of-man": {
    "se": "gregory-of-nyssa/on-the-making-of-man/william-moore_henry-austin-wilson"
  },
  "one-of-ours": {
    "se": "willa-cather/one-of-ours"
  },
  "origin-of-species": {
    "se": "charles-darwin/the-origin-of-species"
  },
  "orlando": {
    "se": "virginia-woolf/orlando"
  },
  "orlando-furioso": {
    "se": "ludovico-ariosto/orlando-furioso/william-stewart-rose"
  },
  "orley-farm": {
    "se": "anthony-trollope/orley-farm"
  },
  "orthodoxy": {
    "se": "g-k-chesterton/orthodoxy"
  },
  "othello": {
    "se": "william-shakespeare/othello"
  },
  "our-american-cousin": {
    "se": "tom-taylor/our-american-cousin"
  },
  "our-baseball-club-and-how-it-won-the-championship": {
    "se": "noah-brooks/our-baseball-club-and-how-it-won-the-championship"
  },
  "our-mutual-friend": {
    "se": "charles-dickens/our-mutual-friend"
  },
  "our-nig": {
    "se": "harriet-e-wilson/our-nig"
  },
  "ozma-of-oz": {
    "se": "l-frank-baum/ozma-of-oz"
  },
  "pablo-de-segovia-the-spanish-sharper": {
    "se": "francisco-de-quevedo/pablo-de-segovia-the-spanish-sharper/pedro-pineda"
  },
  "pan-michael": {
    "se": "henryk-sienkiewicz/pan-michael/jeremiah-curtin"
  },
  "pan-tadeusz": {
    "se": "adam-mickiewicz/pan-tadeusz/maude-ashurst-biggs"
  },
  "paradise-lost": {
    "se": "john-milton/paradise-lost"
  },
  "parisians-in-the-country": {
    "se": "honore-de-balzac/parisians-in-the-country/ellen-marriage"
  },
  "parnassus-on-wheels": {
    "se": "christopher-morley/parnassus-on-wheels"
  },
  "partners-in-crime": {
    "se": "agatha-christie/partners-in-crime"
  },
  "passages-from-the-life-of-a-philosopher": {
    "se": "charles-babbage/passages-from-the-life-of-a-philosopher"
  },
  "pastors-and-masters": {
    "se": "ivy-compton-burnett/pastors-and-masters"
  },
  "payment-deferred": {
    "se": "c-s-forester/payment-deferred"
  },
  "pelle-the-conqueror": {
    "se": "martin-andersen-nexo/pelle-the-conqueror/jessie-muir_bernard-miall"
  },
  "pellucidar": {
    "se": "edgar-rice-burroughs/pellucidar"
  },
  "penguin-island": {
    "se": "anatole-france/penguin-island/a-w-evans"
  },
  "pericles": {
    "se": "william-shakespeare/pericles"
  },
  "perishable-goods": {
    "se": "dornford-yates/perishable-goods"
  },
  "personal-memoirs-of-ulysses-s-grant": {
    "se": "ulysses-s-grant/personal-memoirs-of-ulysses-s-grant"
  },
  "persuasion": {
    "se": "jane-austen/persuasion"
  },
  "peter-pan": {
    "se": "j-m-barrie/peter-and-wendy"
  },
  "phantastes": {
    "se": "george-macdonald/phantastes"
  },
  "phantom-of-opera": {
    "se": "gaston-leroux/the-phantom-of-the-opera/alexander-teixeira-de-mattos"
  },
  "philoctetes": {
    "se": "sophocles/philoctetes/francis-storr"
  },
  "philosophical-works": {
    "se": "rene-descartes/philosophical-works/john-veitch"
  },
  "phineas-finn": {
    "se": "anthony-trollope/phineas-finn"
  },
  "phineas-redux": {
    "se": "anthony-trollope/phineas-redux"
  },
  "phoebe-junior": {
    "se": "margaret-oliphant/phoebe-junior"
  },
  "piccadilly-jim": {
    "se": "p-g-wodehouse/piccadilly-jim"
  },
  "pickwick-papers": {
    "se": "charles-dickens/the-pickwick-papers"
  },
  "pierre-and-jean": {
    "se": "guy-de-maupassant/pierre-and-jean/clara-bell"
  },
  "pimpernel-and-rosemary": {
    "se": "baroness-orczy/pimpernel-and-rosemary"
  },
  "pinocchio": {
    "se": "carlo-collodi/the-adventures-of-pinocchio"
  },
  "pirates-of-venus": {
    "se": "edgar-rice-burroughs/pirates-of-venus"
  },
  "plague-of-pythons": {
    "se": "frederik-pohl/plague-of-pythons"
  },
  "plague-ship": {
    "se": "andre-norton/plague-ship"
  },
  "planet-of-the-damned": {
    "se": "harry-harrison/planet-of-the-damned"
  },
  "plays-gandersheim": {
    "se": "roswitha-of-gandersheim/plays/christopher-st-john"
  },
  "plays-motokiyo": {
    "se": "zeami-motokiyo/plays/various-translators"
  },
  "plum-bun": {
    "se": "jessie-redmon-fauset/plum-bun"
  },
  "poems-on-various-subjects-religious-and-moral": {
    "se": "phillis-wheatley/poems-on-various-subjects-religious-and-moral"
  },
  "poetry-arnold": {
    "se": "matthew-arnold/poetry"
  },
  "poetry-bierce": {
    "se": "ambrose-bierce/poetry"
  },
  "poetry-cleyre": {
    "se": "voltairine-de-cleyre/poetry"
  },
  "poetry-donne": {
    "se": "john-donne/poetry"
  },
  "poetry-eliot": {
    "se": "t-s-eliot/poetry"
  },
  "poetry-georgia-douglas-johnson": {
    "se": "georgia-douglas-johnson/poetry"
  },
  "poetry-gray": {
    "se": "thomas-gray/poetry"
  },
  "poetry-harper": {
    "se": "frances-ellen-watkins-harper/poetry"
  },
  "poetry-hughes": {
    "se": "langston-hughes/poetry"
  },
  "poetry-johnson": {
    "se": "james-weldon-johnson/poetry"
  },
  "poetry-joyce": {
    "se": "james-joyce/poetry"
  },
  "poetry-jr": {
    "se": "henry-van-dyke-jr/poetry"
  },
  "poetry-keats": {
    "se": "john-keats/poetry"
  },
  "poetry-lardner": {
    "se": "ring-lardner/poetry"
  },
  "poetry-lewis": {
    "se": "c-s-lewis/poetry"
  },
  "poetry-lowell": {
    "se": "maria-lowell/poetry"
  },
  "poetry-loy": {
    "se": "mina-loy/poetry"
  },
  "poetry-macdonald": {
    "se": "george-macdonald/poetry"
  },
  "poetry-mcintyre": {
    "se": "james-mcintyre/poetry"
  },
  "poetry-owen": {
    "se": "wilfred-owen/poetry"
  },
  "poetry-pessoa": {
    "se": "fernando-pessoa/poetry"
  },
  "poetry-poe": {
    "se": "edgar-allan-poe/poetry"
  },
  "poetry-purvis": {
    "se": "sarah-louisa-forten-purvis/poetry"
  },
  "poetry-rihani": {
    "se": "ameen-rihani/poetry"
  },
  "poetry-shakespeare": {
    "se": "william-shakespeare/poetry"
  },
  "poetry-shevchenko": {
    "se": "taras-shevchenko/poetry/various-translators"
  },
  "poetry-stevenson": {
    "se": "robert-louis-stevenson/poetry"
  },
  "poetry-thomas": {
    "se": "edward-thomas/poetry"
  },
  "poetry-wilde": {
    "se": "oscar-wilde/poetry"
  },
  "poetry-williams": {
    "se": "william-carlos-williams/poetry"
  },
  "poetry-yeats": {
    "se": "w-b-yeats/poetry"
  },
  "point-counter-point": {
    "se": "aldous-huxley/point-counter-point"
  },
  "pointed-roofs": {
    "se": "dorothy-m-richardson/pointed-roofs"
  },
  "poirot-investigates": {
    "se": "agatha-christie/poirot-investigates"
  },
  "pollyanna": {
    "se": "eleanor-h-porter/pollyanna"
  },
  "pollyanna-grows-up": {
    "se": "eleanor-h-porter/pollyanna-grows-up"
  },
  "polynesian-mythology": {
    "se": "george-grey/polynesian-mythology"
  },
  "poor-folk": {
    "se": "fyodor-dostoevsky/poor-folk/c-j-hogarth"
  },
  "portrait-artist": {
    "se": "james-joyce/a-portrait-of-the-artist-as-a-young-man"
  },
  "portrait-of-a-lady": {
    "se": "henry-james/the-portrait-of-a-lady"
  },
  "practical-mysticism": {
    "se": "evelyn-underhill/practical-mysticism"
  },
  "pragmatism": {
    "se": "william-james/pragmatism"
  },
  "pride-and-prejudice": {
    "se": "jane-austen/pride-and-prejudice"
  },
  "prince-and-pauper": {
    "se": "mark-twain/the-prince-and-the-pauper"
  },
  "prince-otto": {
    "se": "robert-louis-stevenson/prince-otto"
  },
  "princess-and-goblin": {
    "se": "george-macdonald/the-princess-and-the-goblin"
  },
  "princess-of-mars": {
    "se": "edgar-rice-burroughs/a-princess-of-mars"
  },
  "principia-ethica": {
    "se": "g-e-moore/principia-ethica"
  },
  "prisoner-of-zenda": {
    "se": "anthony-hope/the-prisoner-of-zenda"
  },
  "privy-seal": {
    "se": "ford-madox-ford/privy-seal"
  },
  "progress-and-poverty": {
    "se": "henry-george/progress-and-poverty"
  },
  "psmith-in-the-city": {
    "se": "p-g-wodehouse/psmith-in-the-city"
  },
  "psmith-journalist": {
    "se": "p-g-wodehouse/psmith-journalist"
  },
  "puddnhead-wilson": {
    "se": "mark-twain/puddnhead-wilson"
  },
  "pygmalion": {
    "se": "george-bernard-shaw/pygmalion"
  },
  "queen-victoria": {
    "se": "lytton-strachey/queen-victoria"
  },
  "quicksand": {
    "se": "nella-larsen/quicksand"
  },
  "quo-vadis": {
    "se": "henryk-sienkiewicz/quo-vadis/jeremiah-curtin"
  },
  "r-u-r": {
    "se": "karel-capek/r-u-r/paul-selver_nigel-playfair"
  },
  "rachel-ray": {
    "se": "anthony-trollope/rachel-ray"
  },
  "racundras-first-cruise": {
    "se": "arthur-ransome/racundras-first-cruise"
  },
  "ragged-dick": {
    "se": "horatio-alger-jr/ragged-dick"
  },
  "railway-children": {
    "se": "e-nesbit/the-railway-children"
  },
  "ralestone-luck": {
    "se": "andre-norton/ralestone-luck"
  },
  "recollections-of-full-years": {
    "se": "helen-herron-taft/recollections-of-full-years"
  },
  "red-badge-of-courage": {
    "se": "stephen-crane/the-red-badge-of-courage"
  },
  "red-dusk-and-the-morrow": {
    "se": "paul-dukes/red-dusk-and-the-morrow"
  },
  "red-harvest": {
    "se": "dashiell-hammett/red-harvest"
  },
  "reflections-on-the-revolution-in-france": {
    "se": "edmund-burke/reflections-on-the-revolution-in-france"
  },
  "religion-and-the-rise-of-capitalism": {
    "se": "r-h-tawney/religion-and-the-rise-of-capitalism"
  },
  "representative-men": {
    "se": "ralph-waldo-emerson/representative-men"
  },
  "resurrection": {
    "se": "leo-tolstoy/resurrection/louise-maude"
  },
  "return-of-sherlock-holmes": {
    "se": "arthur-conan-doyle/the-return-of-sherlock-holmes"
  },
  "return-of-tarzan": {
    "se": "edgar-rice-burroughs/the-return-of-tarzan"
  },
  "revolving-lights": {
    "se": "dorothy-m-richardson/revolving-lights"
  },
  "riceyman-steps": {
    "se": "arnold-bennett/riceyman-steps"
  },
  "richard-ii": {
    "se": "william-shakespeare/richard-ii"
  },
  "richard-iii": {
    "se": "william-shakespeare/richard-iii"
  },
  "riddle-of-sands": {
    "se": "erskine-childers/the-riddle-of-the-sands"
  },
  "riders-of-the-purple-sage": {
    "se": "zane-grey/riders-of-the-purple-sage"
  },
  "right-ho-jeeves": {
    "se": "p-g-wodehouse/right-ho-jeeves"
  },
  "roads-to-freedom": {
    "se": "bertrand-russell/roads-to-freedom"
  },
  "robbery-under-arms": {
    "se": "rolf-boldrewood/robbery-under-arms"
  },
  "robinson-crusoe": {
    "se": "daniel-defoe/the-life-and-adventures-of-robinson-crusoe"
  },
  "robur-the-conqueror": {
    "se": "jules-verne/robur-the-conqueror/sampson-low-marston-searle-rivington"
  },
  "romance": {
    "se": "joseph-conrad_ford-madox-ford/romance"
  },
  "romeo-and-juliet": {
    "se": "william-shakespeare/romeo-and-juliet"
  },
  "romola": {
    "se": "george-eliot/romola"
  },
  "room-13": {
    "se": "edgar-wallace/room-13"
  },
  "roughing-it": {
    "se": "mark-twain/roughing-it"
  },
  "round-the-moon": {
    "se": "jules-verne/round-the-moon/louis-mercier"
  },
  "running-a-thousand-miles-for-freedom": {
    "se": "william-craft_ellen-craft/running-a-thousand-miles-for-freedom"
  },
  "russian-folktales": {
    "se": "a-n-afanasyev/russian-folktales/leonard-a-magnus"
  },
  "said-the-fisherman": {
    "se": "marmaduke-pickthall/said-the-fisherman"
  },
  "sailing-alone-around-the-world": {
    "se": "joshua-slocum/sailing-alone-around-the-world"
  },
  "saint-joan": {
    "se": "george-bernard-shaw/saint-joan"
  },
  "salammbo": {
    "se": "gustave-flaubert/salammbo/j-s-chartres"
  },
  "salem-chapel": {
    "se": "margaret-oliphant/salem-chapel"
  },
  "sanine": {
    "se": "mikhail-artsybashev/sanine/percy-pinkerton"
  },
  "saragossa": {
    "se": "benito-perez-galdos/saragossa/minna-caroline-smith"
  },
  "sartor-resartus": {
    "se": "thomas-carlyle/sartor-resartus"
  },
  "satans-diary": {
    "se": "leonid-andreyev/satans-diary/herman-bernstein"
  },
  "savrola": {
    "se": "winston-churchill/savrola"
  },
  "scaramouche": {
    "se": "rafael-sabatini/scaramouche"
  },
  "scarhaven-keep": {
    "se": "j-s-fletcher/scarhaven-keep"
  },
  "scarlet-pimpernel": {
    "se": "baroness-orczy/the-scarlet-pimpernel"
  },
  "scarlet-sister-mary": {
    "se": "julia-peterkin/scarlet-sister-mary"
  },
  "school-stories": {
    "se": "p-g-wodehouse/school-stories"
  },
  "scrambles-amongst-the-alps-in-the-years-1860-69": {
    "se": "edward-whymper/scrambles-amongst-the-alps-in-the-years-1860-69"
  },
  "sea-wolf": {
    "se": "jack-london/the-sea-wolf"
  },
  "seagull-chekhov": {
    "se": "anton-chekhov/the-seagull/constance-garnett"
  },
  "search-the-sky": {
    "se": "frederik-pohl_c-m-kornbluth/search-the-sky"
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
  "sentimental-education": {
    "se": "gustave-flaubert/sentimental-education/m-walter-dunne"
  },
  "seven-pillars-of-wisdom": {
    "se": "t-e-lawrence/seven-pillars-of-wisdom"
  },
  "she": {
    "se": "h-rider-haggard/she"
  },
  "she-stoops-to-conquer": {
    "se": "oliver-goldsmith/she-stoops-to-conquer"
  },
  "shepherds-of-the-wild": {
    "se": "edison-marshall/shepherds-of-the-wild"
  },
  "sherlock-his-last-bow": {
    "se": "arthur-conan-doyle/his-last-bow"
  },
  "sherlock-holmes": {
    "se": "arthur-conan-doyle/the-adventures-of-sherlock-holmes"
  },
  "shirley": {
    "se": "charlotte-bronte/shirley"
  },
  "short-fiction-anderson": {
    "se": "poul-anderson/short-fiction"
  },
  "short-fiction-andreyev": {
    "se": "leonid-andreyev/short-fiction/various-translators"
  },
  "short-fiction-beaumont": {
    "se": "charles-beaumont/short-fiction"
  },
  "short-fiction-bradbury": {
    "se": "ray-bradbury/short-fiction"
  },
  "short-fiction-buchan": {
    "se": "john-buchan/short-fiction"
  },
  "short-fiction-budrys": {
    "se": "algis-budrys/short-fiction"
  },
  "short-fiction-bunin": {
    "se": "ivan-bunin/short-fiction/various-translators"
  },
  "short-fiction-chekhov": {
    "se": "anton-chekhov/short-fiction/constance-garnett"
  },
  "short-fiction-chopin": {
    "se": "kate-chopin/short-fiction"
  },
  "short-fiction-clark-ashton-smith": {
    "se": "clark-ashton-smith/short-fiction"
  },
  "short-fiction-cleyre": {
    "se": "voltairine-de-cleyre/short-fiction"
  },
  "short-fiction-conrad": {
    "se": "joseph-conrad/short-fiction"
  },
  "short-fiction-dick": {
    "se": "philip-k-dick/short-fiction"
  },
  "short-fiction-fanu": {
    "se": "j-sheridan-le-fanu/short-fiction"
  },
  "short-fiction-fitzgerald": {
    "se": "f-scott-fitzgerald/short-fiction"
  },
  "short-fiction-flaubert": {
    "se": "gustave-flaubert/short-fiction/m-walter-dunne"
  },
  "short-fiction-forster": {
    "se": "e-m-forster/short-fiction"
  },
  "short-fiction-garshin": {
    "se": "vsevolod-garshin/short-fiction/rowland-smith"
  },
  "short-fiction-hardy": {
    "se": "thomas-hardy/short-fiction"
  },
  "short-fiction-harrison": {
    "se": "harry-harrison/short-fiction"
  },
  "short-fiction-hemingway": {
    "se": "ernest-hemingway/short-fiction"
  },
  "short-fiction-henry": {
    "se": "o-henry/short-fiction"
  },
  "short-fiction-howard": {
    "se": "robert-e-howard/short-fiction"
  },
  "short-fiction-james": {
    "se": "m-r-james/short-fiction"
  },
  "short-fiction-jr": {
    "se": "walter-m-miller-jr/short-fiction"
  },
  "short-fiction-junichiro": {
    "se": "tanizaki-junichiro/short-fiction/various-translators"
  },
  "short-fiction-korolenko": {
    "se": "vladimir-korolenko/short-fiction/various-translators"
  },
  "short-fiction-kuprin": {
    "se": "aleksandr-kuprin/short-fiction/various-translators"
  },
  "short-fiction-kuttner": {
    "se": "henry-kuttner/short-fiction"
  },
  "short-fiction-lafferty": {
    "se": "r-a-lafferty/short-fiction"
  },
  "short-fiction-lagerlof": {
    "se": "selma-lagerlof/short-fiction/various-translators"
  },
  "short-fiction-lardner": {
    "se": "ring-lardner/short-fiction"
  },
  "short-fiction-larsen": {
    "se": "nella-larsen/short-fiction"
  },
  "short-fiction-leiber": {
    "se": "fritz-leiber/short-fiction"
  },
  "short-fiction-lie": {
    "se": "jonas-lie/short-fiction/various-translators"
  },
  "short-fiction-long": {
    "se": "frank-belknap-long/short-fiction"
  },
  "short-fiction-lovecraft": {
    "se": "h-p-lovecraft/short-fiction"
  },
  "short-fiction-macdonald": {
    "se": "george-macdonald/short-fiction"
  },
  "short-fiction-machen": {
    "se": "arthur-machen/short-fiction"
  },
  "short-fiction-maistre": {
    "se": "xavier-de-maistre/short-fiction/various-translators"
  },
  "short-fiction-mann": {
    "se": "thomas-mann/short-fiction/various-translators"
  },
  "short-fiction-maupassant": {
    "se": "guy-de-maupassant/short-fiction/various-translators"
  },
  "short-fiction-maurier": {
    "se": "daphne-du-maurier/short-fiction"
  },
  "short-fiction-melville": {
    "se": "herman-melville/short-fiction"
  },
  "short-fiction-norton": {
    "se": "andre-norton/short-fiction"
  },
  "short-fiction-piper": {
    "se": "h-beam-piper/short-fiction"
  },
  "short-fiction-pirkis": {
    "se": "catherine-louisa-pirkis/short-fiction"
  },
  "short-fiction-pohl": {
    "se": "frederik-pohl/short-fiction"
  },
  "short-fiction-potter": {
    "se": "beatrix-potter/short-fiction"
  },
  "short-fiction-reynolds": {
    "se": "mack-reynolds/short-fiction"
  },
  "short-fiction-ryunosuke": {
    "se": "akutagawa-ryunosuke/short-fiction/various-translators"
  },
  "short-fiction-saki": {
    "se": "saki/short-fiction"
  },
  "short-fiction-saltus": {
    "se": "edgar-saltus/short-fiction"
  },
  "short-fiction-sheckley": {
    "se": "robert-sheckley/short-fiction"
  },
  "short-fiction-shelley": {
    "se": "mary-shelley/short-fiction"
  },
  "short-fiction-simak": {
    "se": "clifford-d-simak/short-fiction"
  },
  "short-fiction-smith": {
    "se": "cordwainer-smith/short-fiction"
  },
  "short-fiction-soderberg": {
    "se": "hjalmar-soderberg/short-fiction/various-translators"
  },
  "short-fiction-sologub": {
    "se": "fyodor-sologub/short-fiction/various-translators"
  },
  "short-fiction-tolstoy": {
    "se": "leo-tolstoy/short-fiction/various-translators"
  },
  "short-fiction-trollope": {
    "se": "anthony-trollope/short-fiction"
  },
  "short-fiction-weinbaum": {
    "se": "stanley-g-weinbaum/short-fiction"
  },
  "short-fiction-wellman": {
    "se": "manly-wade-wellman/short-fiction"
  },
  "short-fiction-wodehouse": {
    "se": "p-g-wodehouse/short-fiction"
  },
  "short-plays-shaw": {
    "se": "george-bernard-shaw/short-plays"
  },
  "short-plays-synge": {
    "se": "j-m-synge/short-plays"
  },
  "short-science-fiction-asimov": {
    "se": "isaac-asimov/short-science-fiction"
  },
  "short-science-fiction-loomis": {
    "se": "noel-loomis/short-science-fiction"
  },
  "short-stories-poe": {
    "se": "edgar-allan-poe/short-fiction"
  },
  "short-works": {
    "se": "epictetus/short-works/george-long"
  },
  "shorts-from-scenes-from-private-life": {
    "se": "honore-de-balzac/shorts-from-scenes-from-private-life/various-translators"
  },
  "siddhartha": {
    "se": "hermann-hesse/siddhartha/various-translators"
  },
  "sign-of-four": {
    "se": "arthur-conan-doyle/the-sign-of-the-four"
  },
  "silas-marner": {
    "se": "george-eliot/silas-marner"
  },
  "simon": {
    "se": "j-storer-clouston/simon"
  },
  "simon-the-coldheart": {
    "se": "georgette-heyer/simon-the-coldheart"
  },
  "sinister-street": {
    "se": "compton-mackenzie/sinister-street"
  },
  "sir-gawain-and-the-green-knight": {
    "se": "anonymous/sir-gawain-and-the-green-knight/s-o-andrew"
  },
  "sir-nigel": {
    "se": "arthur-conan-doyle/sir-nigel"
  },
  "sir-percy-hits-back": {
    "se": "baroness-orczy/sir-percy-hits-back"
  },
  "sister-carrie": {
    "se": "theodore-dreiser/sister-carrie"
  },
  "six-characters-in-search-of-an-author": {
    "se": "luigi-pirandello/six-characters-in-search-of-an-author/edward-storer"
  },
  "smoky-the-cowhorse": {
    "se": "will-james/smoky-the-cowhorse"
  },
  "so-big": {
    "se": "edna-ferber/so-big"
  },
  "soldiers-pay": {
    "se": "william-faulkner/soldiers-pay"
  },
  "some-do-not": {
    "se": "ford-madox-ford/some-do-not"
  },
  "some-thoughts-concerning-education": {
    "se": "john-locke/some-thoughts-concerning-education"
  },
  "something-new": {
    "se": "p-g-wodehouse/something-new"
  },
  "songs-of-a-sourdough": {
    "se": "robert-w-service/songs-of-a-sourdough"
  },
  "songs-of-the-cattle-trail-and-cow-camp": {
    "se": "john-a-lomax/songs-of-the-cattle-trail-and-cow-camp"
  },
  "sonnets-from-the-portuguese": {
    "se": "elizabeth-barrett-browning/sonnets-from-the-portuguese"
  },
  "sons-and-lovers": {
    "se": "d-h-lawrence/sons-and-lovers"
  },
  "souls-of-black-folk": {
    "se": "w-e-b-du-bois/the-souls-of-black-folk"
  },
  "south": {
    "se": "ernest-shackleton/south"
  },
  "space-viking": {
    "se": "h-beam-piper/space-viking"
  },
  "spoon-river-anthology": {
    "se": "edgar-lee-masters/spoon-river-anthology"
  },
  "stand-by-for-mars": {
    "se": "carey-rockwell/stand-by-for-mars"
  },
  "star-born": {
    "se": "andre-norton/star-born"
  },
  "star-hunter": {
    "se": "andre-norton/star-hunter"
  },
  "steppenwolf": {
    "se": "hermann-hesse/steppenwolf/basil-creighton"
  },
  "sticks-and-stones": {
    "se": "lewis-mumford/sticks-and-stones"
  },
  "storm-over-warlock": {
    "se": "andre-norton/storm-over-warlock"
  },
  "stover-at-yale": {
    "se": "owen-johnson/stover-at-yale"
  },
  "strong-poison": {
    "se": "dorothy-l-sayers/strong-poison"
  },
  "struggles-and-triumphs": {
    "se": "p-t-barnum/struggles-and-triumphs"
  },
  "study-in-scarlet": {
    "se": "arthur-conan-doyle/a-study-in-scarlet"
  },
  "styrbiorn-the-strong": {
    "se": "e-r-eddison/styrbiorn-the-strong"
  },
  "such-is-life": {
    "se": "joseph-furphy/such-is-life"
  },
  "summer": {
    "se": "edith-wharton/summer"
  },
  "sunshine-sketches-of-a-little-town": {
    "se": "stephen-leacock/sunshine-sketches-of-a-little-town"
  },
  "suspense-conrad": {
    "se": "joseph-conrad/suspense"
  },
  "suspense-merriman": {
    "se": "henry-seton-merriman/suspense"
  },
  "suspiria-de-profundis": {
    "se": "thomas-de-quincey/suspiria-de-profundis"
  },
  "swallows-and-amazons": {
    "se": "arthur-ransome/swallows-and-amazons"
  },
  "sybil": {
    "se": "benjamin-disraeli/sybil"
  },
  "sylvie-and-bruno": {
    "se": "lewis-carroll/sylvie-and-bruno"
  },
  "table-talk": {
    "se": "william-hazlitt/table-talk"
  },
  "tao-te-ching": {
    "se": "laozi/tao-te-ching/james-legge"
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
  "tarzan-and-the-ant-men": {
    "se": "edgar-rice-burroughs/tarzan-and-the-ant-men"
  },
  "tarzan-and-the-golden-lion": {
    "se": "edgar-rice-burroughs/tarzan-and-the-golden-lion"
  },
  "tarzan-and-the-jewels-of-opar": {
    "se": "edgar-rice-burroughs/tarzan-and-the-jewels-of-opar"
  },
  "tarzan-lord-of-the-jungle": {
    "se": "edgar-rice-burroughs/tarzan-lord-of-the-jungle"
  },
  "tarzan-of-the-apes": {
    "se": "edgar-rice-burroughs/tarzan-of-the-apes"
  },
  "tarzan-the-terrible": {
    "se": "edgar-rice-burroughs/tarzan-the-terrible"
  },
  "tarzan-the-untamed": {
    "se": "edgar-rice-burroughs/tarzan-the-untamed"
  },
  "ten-days-that-shook-the-world": {
    "se": "john-reed/ten-days-that-shook-the-world"
  },
  "terror-keep": {
    "se": "edgar-wallace/terror-keep"
  },
  "tess-dubervilles": {
    "se": "thomas-hardy/tess-of-the-durbervilles"
  },
  "that-affair-next-door": {
    "se": "anna-katharine-green/that-affair-next-door"
  },
  "the-able-mclaughlins": {
    "se": "margaret-wilson/the-able-mclaughlins"
  },
  "the-absolute-at-large": {
    "se": "karel-capek/the-absolute-at-large/sarka-b-hrbkova"
  },
  "the-acquisitive-society": {
    "se": "r-h-tawney/the-acquisitive-society"
  },
  "the-adventures-of-captain-hatteras": {
    "se": "jules-verne/the-adventures-of-captain-hatteras/james-r-osgood-and-company"
  },
  "the-adventures-of-sally": {
    "se": "p-g-wodehouse/the-adventures-of-sally"
  },
  "the-age-of-reason": {
    "se": "thomas-paine/the-age-of-reason"
  },
  "the-airlords-of-han": {
    "se": "philip-francis-nowlan/the-airlords-of-han"
  },
  "the-alchemist-jonson": {
    "se": "ben-jonson/the-alchemist"
  },
  "the-amateur-cracksman": {
    "se": "e-w-hornung/the-amateur-cracksman"
  },
  "the-american-crisis": {
    "se": "thomas-paine/the-american-crisis"
  },
  "the-american-senator": {
    "se": "anthony-trollope/the-american-senator"
  },
  "the-apple-cart": {
    "se": "george-bernard-shaw/the-apple-cart"
  },
  "the-argonautica": {
    "se": "apollonius-of-rhodes/the-argonautica/arthur-s-way"
  },
  "the-arrow-of-gold": {
    "se": "joseph-conrad/the-arrow-of-gold"
  },
  "the-art-of-illustration": {
    "se": "c-h-spurgeon/the-art-of-illustration"
  },
  "the-art-of-money-getting": {
    "se": "p-t-barnum/the-art-of-money-getting"
  },
  "the-autobiography-of-a-super-tramp": {
    "se": "w-h-davies/the-autobiography-of-a-super-tramp"
  },
  "the-autobiography-of-an-ex-colored-man": {
    "se": "james-weldon-johnson/the-autobiography-of-an-ex-colored-man"
  },
  "the-autobiography-of-an-idea": {
    "se": "louis-h-sullivan/the-autobiography-of-an-idea"
  },
  "the-autobiography-of-benjamin-franklin": {
    "se": "benjamin-franklin/the-autobiography-of-benjamin-franklin"
  },
  "the-autobiography-of-calvin-coolidge": {
    "se": "calvin-coolidge/the-autobiography-of-calvin-coolidge"
  },
  "the-autobiography-of-john-stuart-mill": {
    "se": "john-stuart-mill/the-autobiography-of-john-stuart-mill"
  },
  "the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk": {
    "se": "black-hawk/the-autobiography-of-ma-ka-tai-me-she-kia-kiak-or-black-hawk"
  },
  "the-autobiography-of-mark-rutherford": {
    "se": "mark-rutherford/the-autobiography-of-mark-rutherford"
  },
  "the-autobiography-of-mark-twain": {
    "se": "mark-twain/the-autobiography-of-mark-twain"
  },
  "the-avenger": {
    "se": "edgar-wallace/the-avenger"
  },
  "the-awakening": {
    "se": "kate-chopin/the-awakening"
  },
  "the-beautiful-and-damned": {
    "se": "f-scott-fitzgerald/the-beautiful-and-damned"
  },
  "the-beetle": {
    "se": "richard-marsh/the-beetle"
  },
  "the-beggars-opera": {
    "se": "john-gay/the-beggars-opera"
  },
  "the-bellamy-trial": {
    "se": "frances-noyes-hart/the-bellamy-trial"
  },
  "the-benson-murder-case": {
    "se": "s-s-van-dine/the-benson-murder-case"
  },
  "the-big-bow-mystery": {
    "se": "israel-zangwill/the-big-bow-mystery"
  },
  "the-big-four": {
    "se": "agatha-christie/the-big-four"
  },
  "the-big-time": {
    "se": "fritz-leiber/the-big-time"
  },
  "the-birds": {
    "se": "aristophanes/the-birds/the-athenian-society"
  },
  "the-black-arrow": {
    "se": "robert-louis-stevenson/the-black-arrow"
  },
  "the-black-gang": {
    "se": "h-c-mcneile/the-black-gang"
  },
  "the-black-mask": {
    "se": "e-w-hornung/the-black-mask"
  },
  "the-black-moth": {
    "se": "georgette-heyer/the-black-moth"
  },
  "the-black-opal": {
    "se": "katharine-susannah-prichard/the-black-opal"
  },
  "the-black-star-passes": {
    "se": "john-w-campbell/the-black-star-passes"
  },
  "the-blacker-the-berry": {
    "se": "wallace-thurman/the-blacker-the-berry"
  },
  "the-blazing-world": {
    "se": "margaret-cavendish/the-blazing-world"
  },
  "the-blithedale-romance": {
    "se": "nathaniel-hawthorne/the-blithedale-romance"
  },
  "the-blue-bird": {
    "se": "maurice-maeterlinck_georgette-leblanc/the-blue-bird/alexander-teixeira-de-mattos"
  },
  "the-blue-castle": {
    "se": "l-m-montgomery/the-blue-castle"
  },
  "the-blue-lagoon": {
    "se": "h-de-vere-stacpoole/the-blue-lagoon"
  },
  "the-bolshevik-myth": {
    "se": "alexander-berkman/the-bolshevik-myth"
  },
  "the-book-of-jade": {
    "se": "david-park-barnitz/the-book-of-jade"
  },
  "the-book-of-khalid": {
    "se": "ameen-rihani/the-book-of-khalid"
  },
  "the-book-of-tea": {
    "se": "okakura-kakuzo/the-book-of-tea"
  },
  "the-book-of-wonder": {
    "se": "lord-dunsany/the-book-of-wonder/sidney-h-sime"
  },
  "the-borough-treasurer": {
    "se": "j-s-fletcher/the-borough-treasurer"
  },
  "the-box-office-murders": {
    "se": "freeman-wills-crofts/the-box-office-murders"
  },
  "the-breaking-of-the-storm": {
    "se": "friedrich-spielhagen/the-breaking-of-the-storm/s-e-a-h-stephenson"
  },
  "the-bridal-wreath": {
    "se": "sigrid-undset/the-bridal-wreath/charles-archer_j-s-scott"
  },
  "the-bridge-of-san-luis-rey": {
    "se": "thornton-wilder/the-bridge-of-san-luis-rey"
  },
  "the-brooklyn-murders": {
    "se": "g-d-h-cole/the-brooklyn-murders"
  },
  "the-bungalow-mystery": {
    "se": "carolyn-keene/the-bungalow-mystery"
  },
  "the-call-of-cthulhu": {
    "only": [
      "the-call-of-cthulhu.xhtml"
    ],
    "se": "h-p-lovecraft/short-fiction"
  },
  "the-canary-murder-case": {
    "se": "s-s-van-dine/the-canary-murder-case"
  },
  "the-case-of-charles-dexter-ward": {
    "se": "h-p-lovecraft/the-case-of-charles-dexter-ward"
  },
  "the-case-with-nine-solutions": {
    "se": "j-j-connington/the-case-with-nine-solutions"
  },
  "the-casebook-of-sherlock-holmes": {
    "se": "arthur-conan-doyle/the-casebook-of-sherlock-holmes"
  },
  "the-cask": {
    "se": "freeman-wills-crofts/the-cask"
  },
  "the-castle": {
    "se": "franz-kafka/the-castle/willa-muir_edwin-muir"
  },
  "the-castle-of-otranto": {
    "se": "horace-walpole/the-castle-of-otranto"
  },
  "the-cave-girl": {
    "se": "edgar-rice-burroughs/the-cave-girl"
  },
  "the-celibates": {
    "se": "honore-de-balzac/the-celibates/clara-bell"
  },
  "the-charing-cross-mystery": {
    "se": "j-s-fletcher/the-charing-cross-mystery"
  },
  "the-charterhouse-of-parma": {
    "se": "stendhal/the-charterhouse-of-parma/c-k-scott-moncrieff"
  },
  "the-charwomans-shadow": {
    "se": "lord-dunsany/the-charwomans-shadow"
  },
  "the-cherry-orchard": {
    "se": "anton-chekhov/the-cherry-orchard/constance-garnett"
  },
  "the-chessmen-of-mars": {
    "se": "edgar-rice-burroughs/the-chessmen-of-mars"
  },
  "the-cheyne-mystery": {
    "se": "freeman-wills-crofts/the-cheyne-mystery"
  },
  "the-child-of-the-cavern": {
    "se": "jules-verne/the-child-of-the-cavern/vincent-parke-and-company"
  },
  "the-chinese-parrot": {
    "se": "earl-derr-biggers/the-chinese-parrot"
  },
  "the-chink-in-the-armour": {
    "se": "marie-belloc-lowndes/the-chink-in-the-armour"
  },
  "the-circular-staircase": {
    "se": "mary-roberts-rinehart/the-circular-staircase"
  },
  "the-city-of-god": {
    "se": "augustine-of-hippo/the-city-of-god/marcus-dods_george-wilson_j-j-smith"
  },
  "the-claverings": {
    "se": "anthony-trollope/the-claverings"
  },
  "the-clever-woman-of-the-family": {
    "se": "charlotte-m-yonge/the-clever-woman-of-the-family"
  },
  "the-cloven-foot": {
    "se": "m-e-braddon/the-cloven-foot"
  },
  "the-club-of-queer-trades": {
    "se": "g-k-chesterton/the-club-of-queer-trades"
  },
  "the-clue": {
    "se": "carolyn-wells/the-clue"
  },
  "the-clue-of-the-new-pin": {
    "se": "edgar-wallace/the-clue-of-the-new-pin"
  },
  "the-clue-of-the-twisted-candle": {
    "se": "edgar-wallace/the-clue-of-the-twisted-candle"
  },
  "the-columbiad": {
    "se": "joel-barlow/the-columbiad"
  },
  "the-comedy-of-errors": {
    "se": "william-shakespeare/the-comedy-of-errors"
  },
  "the-coming-of-bill": {
    "se": "p-g-wodehouse/the-coming-of-bill"
  },
  "the-coming-race": {
    "se": "edward-bulwer-lytton/the-coming-race"
  },
  "the-condition-of-the-working-class-in-england": {
    "se": "friedrich-engels/the-condition-of-the-working-class-in-england/florence-kelley-wischnewetzky"
  },
  "the-confessions-of-arsene-lupin": {
    "se": "maurice-leblanc/the-confessions-of-arsene-lupin/alexander-teixeira-de-mattos"
  },
  "the-conjure-woman": {
    "se": "charles-w-chesnutt/the-conjure-woman"
  },
  "the-conquest-of-bread": {
    "se": "peter-kropotkin/the-conquest-of-bread/chapman-and-hall"
  },
  "the-conscience-of-a-conservative": {
    "se": "barry-goldwater/the-conscience-of-a-conservative"
  },
  "the-conscious-lovers": {
    "se": "richard-steele/the-conscious-lovers"
  },
  "the-consolation-of-philosophy": {
    "se": "boethius/the-consolation-of-philosophy/h-r-james"
  },
  "the-coral-island": {
    "se": "r-m-ballantyne/the-coral-island"
  },
  "the-cords-of-vanity": {
    "se": "james-branch-cabell/the-cords-of-vanity"
  },
  "the-cosmic-computer": {
    "se": "h-beam-piper/the-cosmic-computer"
  },
  "the-council-of-justice": {
    "se": "edgar-wallace/the-council-of-justice"
  },
  "the-counterfeiters": {
    "se": "andre-gide/the-counterfeiters/dorothy-bussy"
  },
  "the-country-wife": {
    "se": "william-wycherley/the-country-wife"
  },
  "the-courts-of-the-morning": {
    "se": "john-buchan/the-courts-of-the-morning"
  },
  "the-cream-of-the-jest": {
    "se": "james-branch-cabell/the-cream-of-the-jest"
  },
  "the-created-legend": {
    "se": "fyodor-sologub/the-created-legend/john-cournos"
  },
  "the-crime-at-black-dudley": {
    "se": "margery-allingham/the-crime-at-black-dudley"
  },
  "the-crimson-circle": {
    "se": "edgar-wallace/the-crimson-circle"
  },
  "the-crock-of-gold": {
    "se": "james-stephens/the-crock-of-gold"
  },
  "the-crowd": {
    "se": "gustave-le-bon/the-crowd/t-fisher-unwin-ltd"
  },
  "the-cruise-of-the-alerte": {
    "se": "e-f-knight/the-cruise-of-the-alerte"
  },
  "the-cruise-of-the-nona": {
    "se": "hilaire-belloc/the-cruise-of-the-nona"
  },
  "the-crystal-stopper": {
    "se": "maurice-leblanc/the-crystal-stopper/alexander-teixeira-de-mattos"
  },
  "the-dain-curse": {
    "se": "dashiell-hammett/the-dain-curse"
  },
  "the-damnation-of-theron-ware": {
    "se": "harold-frederic/the-damnation-of-theron-ware"
  },
  "the-darblay-mystery": {
    "se": "r-austin-freeman/the-darblay-mystery"
  },
  "the-dark-forest": {
    "se": "hugh-walpole/the-dark-forest"
  },
  "the-dark-other": {
    "se": "stanley-g-weinbaum/the-dark-other"
  },
  "the-dead-letter": {
    "se": "metta-victor/the-dead-letter"
  },
  "the-dead-secret": {
    "se": "wilkie-collins/the-dead-secret"
  },
  "the-decameron": {
    "se": "giovanni-boccaccio/the-decameron/john-payne"
  },
  "the-defiant-agents": {
    "se": "andre-norton/the-defiant-agents"
  },
  "the-deluge": {
    "se": "henryk-sienkiewicz/the-deluge/jeremiah-curtin"
  },
  "the-demi-gods": {
    "se": "james-stephens/the-demi-gods"
  },
  "the-devils-dictionary": {
    "se": "ambrose-bierce/the-devils-dictionary"
  },
  "the-devils-pool": {
    "se": "george-sand/the-devils-pool/jane-minot-sedgwick_ellery-sedgwick"
  },
  "the-dewy-morn": {
    "se": "richard-jefferies/the-dewy-morn"
  },
  "the-diary": {
    "se": "samuel-pepys/the-diary"
  },
  "the-divine-comedy": {
    "se": "dante-alighieri/the-divine-comedy/henry-wadsworth-longfellow"
  },
  "the-doctors-dilemma": {
    "se": "george-bernard-shaw/the-doctors-dilemma"
  },
  "the-documents-in-the-case": {
    "se": "dorothy-l-sayers_robert-eustace/the-documents-in-the-case"
  },
  "the-door-with-seven-locks": {
    "se": "edgar-wallace/the-door-with-seven-locks"
  },
  "the-duchess-of-malfi": {
    "se": "john-webster/the-duchess-of-malfi"
  },
  "the-duel-chekhov": {
    "se": "anton-chekhov/the-duel/constance-garnett"
  },
  "the-duel-kuprin": {
    "se": "aleksandr-kuprin/the-duel/george-allen-unwin"
  },
  "the-duke-of-yorks-steps": {
    "se": "henry-wade/the-duke-of-yorks-steps"
  },
  "the-dukes-children": {
    "se": "anthony-trollope/the-dukes-children"
  },
  "the-eclogues": {
    "se": "virgil/the-eclogues/john-dryden"
  },
  "the-economic-consequences-of-the-peace": {
    "se": "john-maynard-keynes/the-economic-consequences-of-the-peace"
  },
  "the-education-of-henry-adams": {
    "se": "henry-adams/the-education-of-henry-adams"
  },
  "the-eight-strokes-of-the-clock": {
    "se": "maurice-leblanc/the-eight-strokes-of-the-clock/alexander-teixeira-de-mattos"
  },
  "the-eleventh-virgin": {
    "se": "dorothy-day/the-eleventh-virgin"
  },
  "the-elusive-pimpernel": {
    "se": "baroness-orczy/the-elusive-pimpernel"
  },
  "the-emperor-of-portugallia": {
    "se": "selma-lagerlof/the-emperor-of-portugallia/velma-swanston-howard"
  },
  "the-enchanted-april": {
    "se": "elizabeth-von-arnim/the-enchanted-april"
  },
  "the-enchanted-castle": {
    "se": "e-nesbit/the-enchanted-castle"
  },
  "the-end-of-the-tether": {
    "se": "joseph-conrad/the-end-of-the-tether"
  },
  "the-end-of-the-world": {
    "se": "geoffrey-dennis/the-end-of-the-world"
  },
  "the-english-constitution": {
    "se": "walter-bagehot/the-english-constitution"
  },
  "the-enormous-room": {
    "se": "e-e-cummings/the-enormous-room"
  },
  "the-eumenides": {
    "se": "aeschylus/the-eumenides/gilbert-murray"
  },
  "the-eustace-diamonds": {
    "se": "anthony-trollope/the-eustace-diamonds"
  },
  "the-everlasting-man": {
    "se": "g-k-chesterton/the-everlasting-man"
  },
  "the-experiences-of-loveday-brooke-lady-detective": {
    "se": "catherine-louisa-pirkis/the-experiences-of-loveday-brooke-lady-detective"
  },
  "the-extraordinary-adventures-of-arsene-lupin-gentleman-burglar": {
    "se": "maurice-leblanc/the-extraordinary-adventures-of-arsene-lupin-gentleman-burglar/george-morehead"
  },
  "the-eye-of-osiris": {
    "se": "r-austin-freeman/the-eye-of-osiris"
  },
  "the-faerie-queene": {
    "se": "edmund-spenser/the-faerie-queene"
  },
  "the-fall-of-robespierre": {
    "se": "samuel-taylor-coleridge_robert-southey/the-fall-of-robespierre"
  },
  "the-faraway-bride": {
    "se": "stella-benson/the-faraway-bride"
  },
  "the-fifth-queen": {
    "se": "ford-madox-ford/the-fifth-queen"
  },
  "the-fifth-queen-crowned": {
    "se": "ford-madox-ford/the-fifth-queen-crowned"
  },
  "the-final-count": {
    "se": "h-c-mcneile/the-final-count"
  },
  "the-fire-in-the-flint": {
    "se": "walter-white/the-fire-in-the-flint"
  },
  "the-first-sir-percy": {
    "se": "baroness-orczy/the-first-sir-percy"
  },
  "the-footsteps-at-the-lock": {
    "se": "ronald-a-knox/the-footsteps-at-the-lock"
  },
  "the-forerunner": {
    "se": "kahlil-gibran/the-forerunner"
  },
  "the-forsyte-saga": {
    "se": "john-galsworthy/the-forsyte-saga"
  },
  "the-four-feathers": {
    "se": "a-e-w-mason/the-four-feathers"
  },
  "the-four-just-men": {
    "se": "edgar-wallace/the-four-just-men"
  },
  "the-four-men": {
    "se": "hilaire-belloc/the-four-men"
  },
  "the-fur-country": {
    "se": "jules-verne/the-fur-country/nancy-bell"
  },
  "the-gadfly": {
    "se": "ethel-voynich/the-gadfly"
  },
  "the-gambler": {
    "se": "fyodor-dostoevsky/the-gambler/c-j-hogarth"
  },
  "the-genealogy-of-morals": {
    "se": "friedrich-nietzsche/the-genealogy-of-morals/horace-b-samuel"
  },
  "the-georgics": {
    "se": "virgil/the-georgics/john-dryden"
  },
  "the-getting-of-wisdom": {
    "se": "henry-handel-richardson/the-getting-of-wisdom"
  },
  "the-giant-raft": {
    "se": "jules-verne/the-giant-raft/w-j-gordon"
  },
  "the-gods-of-pegana": {
    "se": "lord-dunsany/the-gods-of-pegana"
  },
  "the-gold-bag": {
    "se": "carolyn-wells/the-gold-bag"
  },
  "the-gold-bat": {
    "se": "p-g-wodehouse/the-gold-bat"
  },
  "the-golden-ass": {
    "se": "apuleius/the-golden-ass/william-adlington"
  },
  "the-golden-triangle": {
    "se": "maurice-leblanc/the-golden-triangle/alexander-teixeira-de-mattos"
  },
  "the-good-companions": {
    "se": "j-b-priestley/the-good-companions"
  },
  "the-good-soldier": {
    "se": "ford-madox-ford/the-good-soldier"
  },
  "the-grand-babylon-hotel": {
    "se": "arnold-bennett/the-grand-babylon-hotel"
  },
  "the-great-airport-mystery": {
    "se": "franklin-w-dixon/the-great-airport-mystery"
  },
  "the-great-gatsby": {
    "se": "f-scott-fitzgerald/the-great-gatsby"
  },
  "the-great-illusion": {
    "se": "norman-angell/the-great-illusion"
  },
  "the-great-impersonation": {
    "se": "e-phillips-oppenheim/the-great-impersonation"
  },
  "the-great-roxhythe": {
    "se": "georgette-heyer/the-great-roxhythe"
  },
  "the-green-hat": {
    "se": "michael-arlen/the-green-hat"
  },
  "the-green-mummy": {
    "se": "fergus-hume/the-green-mummy"
  },
  "the-greene-murder-case": {
    "se": "s-s-van-dine/the-greene-murder-case"
  },
  "the-hairy-ape": {
    "se": "eugene-oneill/the-hairy-ape"
  },
  "the-hashish-eater": {
    "se": "fitz-hugh-ludlow/the-hashish-eater"
  },
  "the-haunted-bookshop": {
    "se": "christopher-morley/the-haunted-bookshop"
  },
  "the-haunted-hotel": {
    "se": "wilkie-collins/the-haunted-hotel"
  },
  "the-head-of-kays": {
    "se": "p-g-wodehouse/the-head-of-kays"
  },
  "the-hidden-staircase": {
    "se": "carolyn-keene/the-hidden-staircase"
  },
  "the-hill-of-dreams": {
    "se": "arthur-machen/the-hill-of-dreams"
  },
  "the-history-of-henry-esmond": {
    "se": "william-makepeace-thackeray/the-history-of-henry-esmond"
  },
  "the-history-of-mr-polly": {
    "se": "h-g-wells/the-history-of-mr-polly"
  },
  "the-history-of-rasselas-prince-of-abyssinia": {
    "se": "samuel-johnson/the-history-of-rasselas-prince-of-abyssinia"
  },
  "the-history-of-the-decline-and-fall-of-the-roman-empire": {
    "se": "edward-gibbon/the-history-of-the-decline-and-fall-of-the-roman-empire"
  },
  "the-hollow-needle": {
    "se": "maurice-leblanc/the-hollow-needle/alexander-teixeira-de-mattos"
  },
  "the-home-and-the-world": {
    "se": "rabindranath-tagore/the-home-and-the-world/surendranath-tagore"
  },
  "the-homemaker": {
    "se": "dorothy-canfield-fisher/the-homemaker"
  },
  "the-hoosier-schoolmaster": {
    "se": "edward-eggleston/the-hoosier-schoolmaster"
  },
  "the-house-at-pooh-corner": {
    "se": "a-a-milne/the-house-at-pooh-corner"
  },
  "the-house-by-the-river": {
    "se": "a-p-herbert/the-house-by-the-river"
  },
  "the-house-of-arden": {
    "se": "e-nesbit/the-house-of-arden"
  },
  "the-house-of-rimmon": {
    "se": "henry-van-dyke-jr/the-house-of-rimmon"
  },
  "the-house-of-the-arrow": {
    "se": "a-e-w-mason/the-house-of-the-arrow"
  },
  "the-house-of-the-dead": {
    "se": "fyodor-dostoevsky/the-house-of-the-dead/constance-garnett"
  },
  "the-house-of-the-seven-gables": {
    "se": "nathaniel-hawthorne/the-house-of-the-seven-gables"
  },
  "the-house-of-the-wolfings": {
    "se": "william-morris/the-house-of-the-wolfings"
  },
  "the-house-on-the-borderland": {
    "se": "william-hope-hodgson/the-house-on-the-borderland"
  },
  "the-house-on-the-cliff": {
    "se": "franklin-w-dixon/the-house-on-the-cliff"
  },
  "the-house-without-a-key": {
    "se": "earl-derr-biggers/the-house-without-a-key"
  },
  "the-house-without-windows": {
    "se": "barbara-newhall-follett/the-house-without-windows"
  },
  "the-humbugs-of-the-world": {
    "se": "p-t-barnum/the-humbugs-of-the-world"
  },
  "the-idiot": {
    "se": "fyodor-dostoevsky/the-idiot/eva-m-martin"
  },
  "the-iliad": {
    "se": "homer/the-iliad/william-cullen-bryant"
  },
  "the-imitation-of-christ": {
    "se": "thomas-a-kempis/the-imitation-of-christ/william-benham"
  },
  "the-incredulity-of-father-brown": {
    "se": "g-k-chesterton/the-incredulity-of-father-brown"
  },
  "the-indiscreet-jewels": {
    "se": "denis-diderot/the-indiscreet-jewels/r-freeman"
  },
  "the-inferno": {
    "se": "august-strindberg/the-inferno/claud-field"
  },
  "the-informer": {
    "se": "liam-oflaherty/the-informer"
  },
  "the-inheritors": {
    "se": "joseph-conrad_ford-madox-ford/the-inheritors"
  },
  "the-insidious-dr-fu-manchu": {
    "se": "sax-rohmer/the-insidious-dr-fu-manchu"
  },
  "the-inspector-general": {
    "se": "nikolai-gogol/the-inspector-general/thomas-seltzer"
  },
  "the-interesting-narrative-of-the-life-of-olaudah-equiano": {
    "se": "olaudah-equiano/the-interesting-narrative-of-the-life-of-olaudah-equiano"
  },
  "the-iron-heel": {
    "se": "jack-london/the-iron-heel"
  },
  "the-jade-god": {
    "se": "alan-sullivan/the-jade-god"
  },
  "the-jealousies-of-a-country-town": {
    "se": "honore-de-balzac/the-jealousies-of-a-country-town/ellen-marriage"
  },
  "the-jew-of-malta": {
    "se": "christopher-marlowe/the-jew-of-malta"
  },
  "the-jewels-of-aptor": {
    "se": "samuel-r-delany/the-jewels-of-aptor"
  },
  "the-journal-of-a-disappointed-man": {
    "se": "w-n-p-barbellion/the-journal-of-a-disappointed-man"
  },
  "the-jungle": {
    "se": "upton-sinclair/the-jungle"
  },
  "the-jungle-book": {
    "se": "rudyard-kipling/the-jungle-book"
  },
  "the-just-men-of-cordova": {
    "se": "edgar-wallace/the-just-men-of-cordova"
  },
  "the-kalevala": {
    "se": "elias-lonnrot/the-kalevala/john-martin-crawford"
  },
  "the-king-in-yellow": {
    "se": "robert-w-chambers/the-king-in-yellow"
  },
  "the-king-of-elflands-daughter": {
    "se": "lord-dunsany/the-king-of-elflands-daughter"
  },
  "the-kingdom-of-god-is-within-you": {
    "se": "leo-tolstoy/the-kingdom-of-god-is-within-you/leo-wiener"
  },
  "the-kural": {
    "se": "thiruvalluvar/the-kural/v-v-s-aiyar"
  },
  "the-ladies-lindores": {
    "se": "margaret-oliphant/the-ladies-lindores"
  },
  "the-lady-of-the-barge": {
    "se": "w-w-jacobs/the-lady-of-the-barge"
  },
  "the-land-of-little-rain": {
    "se": "mary-austin/the-land-of-little-rain"
  },
  "the-last-chronicle-of-barset": {
    "se": "anthony-trollope/the-last-chronicle-of-barset"
  },
  "the-last-man": {
    "se": "mary-shelley/the-last-man"
  },
  "the-last-post": {
    "se": "ford-madox-ford/the-last-post"
  },
  "the-laughing-cavalier": {
    "se": "baroness-orczy/the-laughing-cavalier"
  },
  "the-law-and-the-lady": {
    "se": "wilkie-collins/the-law-and-the-lady"
  },
  "the-law-of-the-four-just-men": {
    "se": "edgar-wallace/the-law-of-the-four-just-men"
  },
  "the-layton-court-mystery": {
    "se": "anthony-berkeley/the-layton-court-mystery"
  },
  "the-lazy-detective": {
    "se": "george-dilnot/the-lazy-detective"
  },
  "the-league-of-the-scarlet-pimpernel": {
    "se": "baroness-orczy/the-league-of-the-scarlet-pimpernel"
  },
  "the-leavenworth-case": {
    "se": "anna-katharine-green/the-leavenworth-case"
  },
  "the-lerouge-case": {
    "se": "emile-gaboriau/the-lerouge-case/vizetelly-and-company"
  },
  "the-libation-bearers": {
    "se": "aeschylus/the-libation-bearers/gilbert-murray"
  },
  "the-life-of-buffalo-bill": {
    "se": "william-f-cody/the-life-of-buffalo-bill"
  },
  "the-life-of-lazarillo-de-tormes": {
    "se": "anonymous/the-life-of-lazarillo-de-tormes/clements-markham"
  },
  "the-lily-of-the-valley": {
    "se": "honore-de-balzac/the-lily-of-the-valley/james-waring"
  },
  "the-line-of-love": {
    "se": "james-branch-cabell/the-line-of-love"
  },
  "the-little-demon": {
    "se": "fyodor-sologub/the-little-demon/john-cournos_richard-aldington"
  },
  "the-little-nugget": {
    "se": "p-g-wodehouse/the-little-nugget"
  },
  "the-little-white-bird": {
    "se": "j-m-barrie/the-little-white-bird"
  },
  "the-lives-and-opinions-of-eminent-philosophers": {
    "se": "diogenes-laertius/the-lives-and-opinions-of-eminent-philosophers/c-d-yonge"
  },
  "the-lives-of-the-caesars": {
    "se": "suetonius/the-lives-of-the-caesars/j-c-rolfe"
  },
  "the-lodger": {
    "se": "marie-belloc-lowndes/the-lodger"
  },
  "the-lone-wolf": {
    "se": "louis-joseph-vance/the-lone-wolf"
  },
  "the-lost-continent": {
    "se": "c-j-cutcliffe-hyne/the-lost-continent"
  },
  "the-lost-girl": {
    "se": "d-h-lawrence/the-lost-girl"
  },
  "the-lost-stradivarius": {
    "se": "john-meade-falkner/the-lost-stradivarius"
  },
  "the-lost-world": {
    "se": "arthur-conan-doyle/the-lost-world"
  },
  "the-luck-of-barry-lyndon": {
    "se": "william-makepeace-thackeray/the-luck-of-barry-lyndon"
  },
  "the-lusiads": {
    "se": "luis-de-camoes/the-lusiads/richard-f-burton"
  },
  "the-luzumiyat": {
    "se": "abu-al-ala-al-maarri/the-luzumiyat/ameen-rihani"
  },
  "the-madman": {
    "se": "kahlil-gibran/the-madman"
  },
  "the-magic-city": {
    "se": "e-nesbit/the-magic-city"
  },
  "the-magic-mountain": {
    "se": "thomas-mann/the-magic-mountain/h-t-lowe-porter"
  },
  "the-magician": {
    "se": "w-somerset-maugham/the-magician"
  },
  "the-maid-of-sker": {
    "se": "r-d-blackmore/the-maid-of-sker"
  },
  "the-maltese-falcon": {
    "se": "dashiell-hammett/the-maltese-falcon"
  },
  "the-man-from-the-clouds": {
    "se": "j-storer-clouston/the-man-from-the-clouds"
  },
  "the-man-in-lower-ten": {
    "se": "mary-roberts-rinehart/the-man-in-lower-ten"
  },
  "the-man-in-the-brown-suit": {
    "se": "agatha-christie/the-man-in-the-brown-suit"
  },
  "the-man-in-the-queue": {
    "se": "josephine-tey/the-man-in-the-queue"
  },
  "the-man-of-destiny": {
    "se": "george-bernard-shaw/the-man-of-destiny"
  },
  "the-man-who-knew": {
    "se": "edgar-wallace/the-man-who-knew"
  },
  "the-man-within": {
    "se": "graham-greene/the-man-within"
  },
  "the-maracot-deep": {
    "se": "arthur-conan-doyle/the-maracot-deep"
  },
  "the-mark-of-zorro": {
    "se": "johnston-mcculley/the-mark-of-zorro"
  },
  "the-marrow-of-tradition": {
    "se": "charles-w-chesnutt/the-marrow-of-tradition"
  },
  "the-masqueraders": {
    "se": "georgette-heyer/the-masqueraders"
  },
  "the-master-mind-of-mars": {
    "se": "edgar-rice-burroughs/the-master-mind-of-mars"
  },
  "the-master-of-ballantrae": {
    "se": "robert-louis-stevenson/the-master-of-ballantrae"
  },
  "the-mayor-of-casterbridge": {
    "se": "thomas-hardy/the-mayor-of-casterbridge"
  },
  "the-melody-of-death": {
    "se": "edgar-wallace/the-melody-of-death"
  },
  "the-mercy-of-allah": {
    "se": "hilaire-belloc/the-mercy-of-allah"
  },
  "the-merry-wives-of-windsor": {
    "se": "william-shakespeare/the-merry-wives-of-windsor"
  },
  "the-middle-five": {
    "se": "francis-la-flesche/the-middle-five"
  },
  "the-middle-of-things": {
    "se": "j-s-fletcher/the-middle-of-things"
  },
  "the-middle-temple-murder": {
    "se": "j-s-fletcher/the-middle-temple-murder"
  },
  "the-midnight-guest": {
    "se": "fred-m-white/the-midnight-guest"
  },
  "the-mind-of-mr-j-g-reeder": {
    "se": "edgar-wallace/the-mind-of-mr-j-g-reeder"
  },
  "the-mirror-of-the-sea": {
    "se": "joseph-conrad/the-mirror-of-the-sea"
  },
  "the-missing-chums": {
    "se": "franklin-w-dixon/the-missing-chums"
  },
  "the-monk": {
    "se": "m-g-lewis/the-monk"
  },
  "the-monster": {
    "se": "edgar-saltus/the-monster"
  },
  "the-moon-maid": {
    "se": "edgar-rice-burroughs/the-moon-maid"
  },
  "the-moon-pool": {
    "se": "a-merritt/the-moon-pool"
  },
  "the-moonstone": {
    "se": "wilkie-collins/the-moonstone"
  },
  "the-mother": {
    "se": "pearl-s-buck/the-mother"
  },
  "the-mucker": {
    "se": "edgar-rice-burroughs/the-mucker"
  },
  "the-mule-bone": {
    "se": "langston-hughes_zora-neale-hurston/the-mule-bone"
  },
  "the-mummy": {
    "se": "jane-c-loudon/the-mummy"
  },
  "the-murder-at-the-vicarage": {
    "se": "agatha-christie/the-murder-at-the-vicarage"
  },
  "the-murder-of-roger-ackroyd": {
    "se": "agatha-christie/the-murder-of-roger-ackroyd"
  },
  "the-murder-on-the-links": {
    "se": "agatha-christie/the-murder-on-the-links"
  },
  "the-murders-in-praed-street": {
    "se": "john-rhode/the-murders-in-praed-street"
  },
  "the-mysteries-of-udolpho": {
    "se": "ann-radcliffe/the-mysteries-of-udolpho"
  },
  "the-mystery-at-lilac-inn": {
    "se": "carolyn-keene/the-mystery-at-lilac-inn"
  },
  "the-mystery-of-31-new-inn": {
    "se": "r-austin-freeman/the-mystery-of-31-new-inn"
  },
  "the-mystery-of-a-hansom-cab": {
    "se": "fergus-hume/the-mystery-of-a-hansom-cab"
  },
  "the-mystery-of-cabin-island": {
    "se": "franklin-w-dixon/the-mystery-of-cabin-island"
  },
  "the-mystery-of-edwin-drood": {
    "se": "charles-dickens/the-mystery-of-edwin-drood"
  },
  "the-mystery-of-orcival": {
    "se": "emile-gaboriau/the-mystery-of-orcival/holt-williams"
  },
  "the-mystery-of-the-barranca": {
    "se": "herman-whitaker/the-mystery-of-the-barranca"
  },
  "the-mystery-of-the-blue-train": {
    "se": "agatha-christie/the-mystery-of-the-blue-train"
  },
  "the-mystery-of-the-yellow-room": {
    "se": "gaston-leroux/the-mystery-of-the-yellow-room/brentanos"
  },
  "the-napoleon-of-notting-hill": {
    "se": "g-k-chesterton/the-napoleon-of-notting-hill"
  },
  "the-narrative-of-arthur-gordon-pym-of-nantucket": {
    "se": "edgar-allan-poe/the-narrative-of-arthur-gordon-pym-of-nantucket"
  },
  "the-national-being": {
    "se": "george-william-russell/the-national-being"
  },
  "the-nature-of-a-crime": {
    "se": "joseph-conrad_ford-madox-ford/the-nature-of-a-crime"
  },
  "the-nebuly-coat": {
    "se": "john-meade-falkner/the-nebuly-coat"
  },
  "the-necklace-of-princess-fiorimonde": {
    "se": "mary-de-morgan/the-necklace-of-princess-fiorimonde"
  },
  "the-necromancers": {
    "se": "robert-hugh-benson/the-necromancers"
  },
  "the-new-freedom": {
    "se": "woodrow-wilson/the-new-freedom"
  },
  "the-new-state": {
    "se": "mary-parker-follett/the-new-state"
  },
  "the-nibelungenlied": {
    "se": "anonymous/the-nibelungenlied/alice-horton"
  },
  "the-nigger-of-the-narcissus": {
    "se": "joseph-conrad/the-nigger-of-the-narcissus"
  },
  "the-night-land": {
    "se": "william-hope-hodgson/the-night-land"
  },
  "the-octopus": {
    "se": "frank-norris/the-octopus"
  },
  "the-odyssey": {
    "se": "homer/the-odyssey/william-cullen-bryant"
  },
  "the-old-english-baron": {
    "se": "clara-reeve/the-old-english-baron"
  },
  "the-old-man-in-the-corner": {
    "se": "baroness-orczy/the-old-man-in-the-corner"
  },
  "the-old-wives-tale": {
    "se": "arnold-bennett/the-old-wives-tale"
  },
  "the-outlaw-of-torn": {
    "se": "edgar-rice-burroughs/the-outlaw-of-torn"
  },
  "the-overcoat": {
    "se": "nikolai-gogol/short-fiction/various-translators"
  },
  "the-painted-veil": {
    "se": "w-somerset-maugham/the-painted-veil"
  },
  "the-paradise-mystery": {
    "se": "j-s-fletcher/the-paradise-mystery"
  },
  "the-path-to-rome": {
    "se": "hilaire-belloc/the-path-to-rome"
  },
  "the-patient-in-room-18": {
    "se": "mignon-g-eberhart/the-patient-in-room-18"
  },
  "the-pearl": {
    "se": "anonymous/the-pearl/sophie-jewett"
  },
  "the-peasants": {
    "se": "wladyslaw-reymont/the-peasants/michael-henry-dziewicki"
  },
  "the-perennial-bachelor": {
    "se": "anne-parrish/the-perennial-bachelor"
  },
  "the-perfume-of-eros": {
    "se": "edgar-saltus/the-perfume-of-eros"
  },
  "the-perpetual-curate": {
    "se": "margaret-oliphant/the-perpetual-curate"
  },
  "the-phoenix-and-the-carpet": {
    "se": "e-nesbit/the-phoenix-and-the-carpet"
  },
  "the-pilgrim-kamanita": {
    "se": "karl-gjellerup/the-pilgrim-kamanita/john-e-logie"
  },
  "the-pilgrims-progress": {
    "se": "john-bunyan/the-pilgrims-progress"
  },
  "the-pit": {
    "se": "frank-norris/the-pit"
  },
  "the-pit-prop-syndicate": {
    "se": "freeman-wills-crofts/the-pit-prop-syndicate"
  },
  "the-place-called-dagon": {
    "se": "herbert-gorman/the-place-called-dagon"
  },
  "the-plastic-age": {
    "se": "percy-marks/the-plastic-age"
  },
  "the-playboy-of-the-western-world": {
    "se": "j-m-synge/the-playboy-of-the-western-world"
  },
  "the-poisoned-chocolates-case": {
    "se": "anthony-berkeley/the-poisoned-chocolates-case"
  },
  "the-ponson-case": {
    "se": "freeman-wills-crofts/the-ponson-case"
  },
  "the-portent": {
    "se": "george-macdonald/the-portent"
  },
  "the-pothunters": {
    "se": "p-g-wodehouse/the-pothunters"
  },
  "the-power-of-darkness": {
    "se": "leo-tolstoy/the-power-of-darkness/louise-maude_aylmer-maude"
  },
  "the-powerhouse": {
    "se": "john-buchan/the-powerhouse"
  },
  "the-practice-and-theory-of-bolshevism": {
    "se": "bertrand-russell/the-practice-and-theory-of-bolshevism"
  },
  "the-prime-minister": {
    "se": "anthony-trollope/the-prime-minister"
  },
  "the-prince": {
    "se": "niccolo-machiavelli/the-prince/w-k-marriott"
  },
  "the-princess-and-curdie": {
    "se": "george-macdonald/the-princess-and-curdie"
  },
  "the-prisoner-in-the-opal": {
    "se": "a-e-w-mason/the-prisoner-in-the-opal"
  },
  "the-private-memoirs-and-confessions-of-a-justified-sinner": {
    "se": "james-hogg/the-private-memoirs-and-confessions-of-a-justified-sinner"
  },
  "the-private-papers-of-henry-ryecroft": {
    "se": "george-gissing/the-private-papers-of-henry-ryecroft"
  },
  "the-problems-of-philosophy": {
    "se": "bertrand-russell/the-problems-of-philosophy"
  },
  "the-professors-house": {
    "se": "willa-cather/the-professors-house"
  },
  "the-prophet": {
    "se": "kahlil-gibran/the-prophet"
  },
  "the-protestant-ethic-and-the-spirit-of-capitalism": {
    "se": "max-weber/the-protestant-ethic-and-the-spirit-of-capitalism/talcott-parsons"
  },
  "the-public-and-its-problems": {
    "se": "john-dewey/the-public-and-its-problems"
  },
  "the-purple-cloud": {
    "se": "m-p-shiel/the-purple-cloud"
  },
  "the-purple-land": {
    "se": "w-h-hudson/the-purple-land"
  },
  "the-pursuit-of-god": {
    "se": "a-w-tozer/the-pursuit-of-god"
  },
  "the-quest-of-the-silver-fleece": {
    "se": "w-e-b-du-bois/the-quest-of-the-silver-fleece"
  },
  "the-rainbow": {
    "se": "d-h-lawrence/the-rainbow"
  },
  "the-rasp": {
    "se": "philip-macdonald/the-rasp"
  },
  "the-rector-and-the-doctors-family": {
    "se": "margaret-oliphant/the-rector-and-the-doctors-family"
  },
  "the-red-house-mystery": {
    "se": "a-a-milne/the-red-house-mystery"
  },
  "the-red-room-strindberg": {
    "se": "august-strindberg/the-red-room/ellie-schleussner"
  },
  "the-red-thumbmark": {
    "se": "r-austin-freeman/the-red-thumbmark"
  },
  "the-religion-of-nature-delineated": {
    "se": "william-wollaston/the-religion-of-nature-delineated"
  },
  "the-republic": {
    "only": [
      "republic.xhtml#republic-text"
    ],
    "se": "plato/dialogues/benjamin-jowett"
  },
  "the-rescue": {
    "se": "joseph-conrad/the-rescue"
  },
  "the-return": {
    "se": "walter-de-la-mare/the-return"
  },
  "the-return-of-the-native": {
    "se": "thomas-hardy/the-return-of-the-native"
  },
  "the-revolt-of-the-angels": {
    "se": "anatole-france/the-revolt-of-the-angels/emilie-jackson"
  },
  "the-revolution-in-tanners-lane": {
    "se": "mark-rutherford/the-revolution-in-tanners-lane"
  },
  "the-rights-of-man": {
    "se": "thomas-paine/the-rights-of-man"
  },
  "the-rise-of-silas-lapham": {
    "se": "william-dean-howells/the-rise-of-silas-lapham"
  },
  "the-road-to-oz": {
    "se": "l-frank-baum/the-road-to-oz"
  },
  "the-roman-hat-mystery": {
    "se": "ellery-queen/the-roman-hat-mystery"
  },
  "the-room-in-the-dragon-volant": {
    "se": "j-sheridan-le-fanu/the-room-in-the-dragon-volant"
  },
  "the-roots-of-the-mountains": {
    "se": "william-morris/the-roots-of-the-mountains"
  },
  "the-rough-riders": {
    "se": "theodore-roosevelt/the-rough-riders"
  },
  "the-rover": {
    "se": "joseph-conrad/the-rover"
  },
  "the-rubaiyat-of-omar-khayyam": {
    "se": "omar-khayyam/the-rubaiyat-of-omar-khayyam/edward-fitzgerald"
  },
  "the-scarlet-letter": {
    "se": "nathaniel-hawthorne/the-scarlet-letter"
  },
  "the-school-for-scandal": {
    "se": "richard-brinsley-sheridan/the-school-for-scandal"
  },
  "the-sea-hawk": {
    "se": "rafael-sabatini/the-sea-hawk"
  },
  "the-sea-mystery": {
    "se": "freeman-wills-crofts/the-sea-mystery"
  },
  "the-second-mrs-tanqueray": {
    "se": "arthur-w-pinero/the-second-mrs-tanqueray"
  },
  "the-secret-city": {
    "se": "hugh-walpole/the-secret-city"
  },
  "the-secret-garden": {
    "se": "frances-hodgson-burnett/the-secret-garden"
  },
  "the-secret-glory": {
    "se": "arthur-machen/the-secret-glory"
  },
  "the-secret-history": {
    "se": "procopius/the-secret-history/richard-atwater"
  },
  "the-secret-house": {
    "se": "edgar-wallace/the-secret-house"
  },
  "the-secret-of-chimneys": {
    "se": "agatha-christie/the-secret-of-chimneys"
  },
  "the-secret-of-father-brown": {
    "se": "g-k-chesterton/the-secret-of-father-brown"
  },
  "the-secret-of-sarek": {
    "se": "maurice-leblanc/the-secret-of-sarek/alexander-teixeira-de-mattos"
  },
  "the-secret-of-the-caves": {
    "se": "franklin-w-dixon/the-secret-of-the-caves"
  },
  "the-secret-of-the-old-clock": {
    "se": "carolyn-keene/the-secret-of-the-old-clock"
  },
  "the-secret-of-the-old-mill": {
    "se": "franklin-w-dixon/the-secret-of-the-old-mill"
  },
  "the-secret-tomb": {
    "se": "maurice-leblanc/the-secret-tomb/alexander-teixeira-de-mattos"
  },
  "the-servile-state": {
    "se": "hilaire-belloc/the-servile-state"
  },
  "the-seven-dials-mystery": {
    "se": "agatha-christie/the-seven-dials-mystery"
  },
  "the-shadow-line": {
    "se": "joseph-conrad/the-shadow-line"
  },
  "the-shaving-of-shagpat": {
    "se": "george-meredith/the-shaving-of-shagpat"
  },
  "the-shore-road-mystery": {
    "se": "franklin-w-dixon/the-shore-road-mystery"
  },
  "the-sketchbook-of-geoffrey-crayon-gent": {
    "se": "washington-irving/the-sketchbook-of-geoffrey-crayon-gent"
  },
  "the-skylark-of-space": {
    "se": "e-e-smith/the-skylark-of-space"
  },
  "the-slaves-of-paris": {
    "se": "emile-gaboriau/the-slaves-of-paris/charles-scribners-sons"
  },
  "the-slaves-of-the-padishah": {
    "se": "mor-jokai/the-slaves-of-the-padishah/robert-nisbet-bain"
  },
  "the-small-bachelor": {
    "se": "p-g-wodehouse/the-small-bachelor"
  },
  "the-small-house-at-allington": {
    "se": "anthony-trollope/the-small-house-at-allington"
  },
  "the-social-contract": {
    "se": "jean-jacques-rousseau/the-social-contract/g-d-h-cole"
  },
  "the-son-of-tarzan": {
    "se": "edgar-rice-burroughs/the-son-of-tarzan"
  },
  "the-son-of-the-wolf": {
    "se": "jack-london/the-son-of-the-wolf"
  },
  "the-song-of-the-lark": {
    "se": "willa-cather/the-song-of-the-lark"
  },
  "the-sound-and-the-fury": {
    "se": "william-faulkner/the-sound-and-the-fury"
  },
  "the-sowers": {
    "se": "henry-seton-merriman/the-sowers"
  },
  "the-special-correspondent": {
    "se": "jules-verne/the-special-correspondent/the-boys-own-paper"
  },
  "the-splendid-fairing": {
    "se": "constance-holme/the-splendid-fairing"
  },
  "the-splendid-spur": {
    "se": "arthur-quiller-couch/the-splendid-spur"
  },
  "the-sport-of-the-gods": {
    "se": "paul-laurence-dunbar/the-sport-of-the-gods"
  },
  "the-spy-in-black": {
    "se": "j-storer-clouston/the-spy-in-black"
  },
  "the-square-emerald": {
    "se": "edgar-wallace/the-square-emerald"
  },
  "the-stainless-steel-rat": {
    "se": "harry-harrison/the-stainless-steel-rat"
  },
  "the-starvel-hollow-tragedy": {
    "se": "freeman-wills-crofts/the-starvel-hollow-tragedy"
  },
  "the-storm-of-steel": {
    "se": "ernst-junger/the-storm-of-steel/basil-creighton"
  },
  "the-story-of-doctor-dolittle": {
    "se": "hugh-lofting/the-story-of-doctor-dolittle"
  },
  "the-story-of-gosta-berling": {
    "se": "selma-lagerlof/the-story-of-gosta-berling/pauline-bancroft-flach"
  },
  "the-story-of-ivy": {
    "se": "marie-belloc-lowndes/the-story-of-ivy"
  },
  "the-story-of-my-experiments-with-truth": {
    "se": "mahatma-gandhi/the-story-of-my-experiments-with-truth/mahadev-desai"
  },
  "the-story-of-my-life": {
    "se": "helen-keller/the-story-of-my-life"
  },
  "the-story-of-the-amulet": {
    "se": "e-nesbit/the-story-of-the-amulet"
  },
  "the-story-of-the-treasure-seekers": {
    "se": "e-nesbit/the-story-of-the-treasure-seekers"
  },
  "the-story-of-utopias": {
    "se": "lewis-mumford/the-story-of-utopias"
  },
  "the-subjection-of-women": {
    "se": "john-stuart-mill/the-subjection-of-women"
  },
  "the-sun-also-rises": {
    "se": "ernest-hemingway/the-sun-also-rises"
  },
  "the-sundering-flood": {
    "se": "william-morris/the-sundering-flood"
  },
  "the-surprising-adventures-of-baron-munchausen": {
    "se": "rudolph-erich-raspe/the-surprising-adventures-of-baron-munchausen"
  },
  "the-survivors": {
    "se": "tom-godwin/the-survivors"
  },
  "the-survivors-of-the-chancellor": {
    "se": "jules-verne/the-survivors-of-the-chancellor/ellen-e-frewer"
  },
  "the-swiss-family-robinson": {
    "se": "johann-david-wyss/the-swiss-family-robinson/mary-jane-godwin_william-godwin"
  },
  "the-sword-of-damocles": {
    "se": "anna-katharine-green/the-sword-of-damocles"
  },
  "the-talleyrand-maxim": {
    "se": "j-s-fletcher/the-talleyrand-maxim"
  },
  "the-taming-of-the-shrew": {
    "se": "william-shakespeare/the-taming-of-the-shrew"
  },
  "the-teeth-of-the-tiger": {
    "se": "maurice-leblanc/the-teeth-of-the-tiger/alexander-teixeira-de-mattos"
  },
  "the-tempest": {
    "se": "william-shakespeare/the-tempest"
  },
  "the-tenant-of-wildfell-hall": {
    "se": "anne-bronte/the-tenant-of-wildfell-hall"
  },
  "the-theory-of-moral-sentiments": {
    "se": "adam-smith/the-theory-of-moral-sentiments"
  },
  "the-theory-of-the-leisure-class": {
    "se": "thorstein-veblen/the-theory-of-the-leisure-class"
  },
  "the-third-round": {
    "se": "h-c-mcneile/the-third-round"
  },
  "the-three-hostages": {
    "se": "john-buchan/the-three-hostages"
  },
  "the-three-impostors": {
    "se": "arthur-machen/the-three-impostors"
  },
  "the-three-just-men": {
    "se": "edgar-wallace/the-three-just-men"
  },
  "the-three-taps": {
    "se": "ronald-a-knox/the-three-taps"
  },
  "the-time-machine": {
    "se": "h-g-wells/the-time-machine"
  },
  "the-time-traders": {
    "se": "andre-norton/the-time-traders"
  },
  "the-titan": {
    "se": "theodore-dreiser/the-titan"
  },
  "the-tour": {
    "se": "louis-couperus/the-tour/alexander-teixeira-de-mattos"
  },
  "the-tower-treasure": {
    "se": "franklin-w-dixon/the-tower-treasure"
  },
  "the-trachiniae": {
    "se": "sophocles/the-trachiniae/francis-storr"
  },
  "the-trail-of-the-serpent": {
    "se": "m-e-braddon/the-trail-of-the-serpent"
  },
  "the-transformation-of-philip-jettan": {
    "se": "georgette-heyer/the-transformation-of-philip-jettan"
  },
  "the-trap": {
    "se": "dorothy-m-richardson/the-trap"
  },
  "the-triumph-of-the-scarlet-pimpernel": {
    "se": "baroness-orczy/the-triumph-of-the-scarlet-pimpernel"
  },
  "the-truth-about-tristrem-varick": {
    "se": "edgar-saltus/the-truth-about-tristrem-varick"
  },
  "the-tunnel": {
    "se": "dorothy-m-richardson/the-tunnel"
  },
  "the-turmoil": {
    "se": "booth-tarkington/the-turmoil"
  },
  "the-two-gentlemen-of-verona": {
    "se": "william-shakespeare/the-two-gentlemen-of-verona"
  },
  "the-two-noble-kinsmen": {
    "se": "william-shakespeare_john-fletcher/the-two-noble-kinsmen"
  },
  "the-uncalled": {
    "se": "paul-laurence-dunbar/the-uncalled"
  },
  "the-unicorn-from-the-stars": {
    "se": "lady-gregory_w-b-yeats/the-unicorn-from-the-stars"
  },
  "the-unpleasantness-at-the-bellona-club": {
    "se": "dorothy-l-sayers/the-unpleasantness-at-the-bellona-club"
  },
  "the-vampire": {
    "se": "john-william-polidori/the-vampire"
  },
  "the-varieties-of-religious-experience": {
    "se": "william-james/the-varieties-of-religious-experience"
  },
  "the-venetians": {
    "se": "m-e-braddon/the-venetians"
  },
  "the-viaduct-murder": {
    "se": "ronald-a-knox/the-viaduct-murder"
  },
  "the-vicar-of-bullhampton": {
    "se": "anthony-trollope/the-vicar-of-bullhampton"
  },
  "the-village": {
    "se": "ivan-bunin/the-village/isabel-f-hapgood"
  },
  "the-virginian": {
    "se": "owen-wister/the-virginian"
  },
  "the-vortex": {
    "se": "noel-coward/the-vortex"
  },
  "the-voyage-of-the-beagle": {
    "se": "charles-darwin/the-voyage-of-the-beagle"
  },
  "the-voyage-out": {
    "se": "virginia-woolf/the-voyage-out"
  },
  "the-voyages-of-doctor-dolittle": {
    "se": "hugh-lofting/the-voyages-of-doctor-dolittle"
  },
  "the-vultures": {
    "se": "henry-seton-merriman/the-vultures"
  },
  "the-walls-of-jericho": {
    "se": "rudolph-fisher/the-walls-of-jericho"
  },
  "the-warden": {
    "se": "anthony-trollope/the-warden"
  },
  "the-water-babies": {
    "se": "charles-kingsley/the-water-babies"
  },
  "the-water-of-the-wondrous-isles": {
    "se": "william-morris/the-water-of-the-wondrous-isles"
  },
  "the-way-of-the-world": {
    "se": "william-congreve/the-way-of-the-world"
  },
  "the-way-to-god-and-how-to-find-it": {
    "se": "d-l-moody/the-way-to-god-and-how-to-find-it"
  },
  "the-way-we-live-now": {
    "se": "anthony-trollope/the-way-we-live-now"
  },
  "the-wealth-of-nations": {
    "se": "adam-smith/the-wealth-of-nations"
  },
  "the-well-at-the-worlds-end": {
    "se": "william-morris/the-well-at-the-worlds-end"
  },
  "the-well-of-loneliness": {
    "se": "radclyffe-hall/the-well-of-loneliness"
  },
  "the-well-of-the-saints": {
    "se": "j-m-synge/the-well-of-the-saints"
  },
  "the-wheels-of-chance": {
    "se": "h-g-wells/the-wheels-of-chance"
  },
  "the-white-company": {
    "se": "arthur-conan-doyle/the-white-company"
  },
  "the-white-feather": {
    "se": "p-g-wodehouse/the-white-feather"
  },
  "the-windfairies": {
    "se": "mary-de-morgan/the-windfairies"
  },
  "the-winters-tale": {
    "se": "william-shakespeare/the-winters-tale"
  },
  "the-wisdom-of-father-brown": {
    "se": "g-k-chesterton/the-wisdom-of-father-brown"
  },
  "the-wolf-leader": {
    "se": "alexandre-dumas/the-wolf-leader/alfred-allinson"
  },
  "the-wonderful-adventures-of-nils": {
    "se": "selma-lagerlof/the-wonderful-adventures-of-nils/velma-swanston-howard"
  },
  "the-wonderful-visit": {
    "se": "h-g-wells/the-wonderful-visit"
  },
  "the-wood-beyond-the-world": {
    "se": "william-morris/the-wood-beyond-the-world"
  },
  "the-woodlanders": {
    "se": "thomas-hardy/the-woodlanders"
  },
  "the-works-of-max-beerbohm": {
    "se": "max-beerbohm/the-works-of-max-beerbohm"
  },
  "the-world-below": {
    "se": "s-fowler-wright/the-world-below"
  },
  "the-world-set-free": {
    "se": "h-g-wells/the-world-set-free"
  },
  "the-worm-ouroboros": {
    "se": "e-r-eddison/the-worm-ouroboros"
  },
  "the-worst-journey-in-the-world": {
    "se": "apsley-cherry-garrard/the-worst-journey-in-the-world"
  },
  "the-wrong-letter": {
    "se": "walter-s-masterman/the-wrong-letter"
  },
  "the-wyvern-mystery": {
    "se": "j-sheridan-le-fanu/the-wyvern-mystery"
  },
  "the-young-visiters": {
    "se": "daisy-ashford/the-young-visiters"
  },
  "theodore-savage": {
    "se": "cicely-hamilton/theodore-savage"
  },
  "there-is-confusion": {
    "se": "jessie-redmon-fauset/there-is-confusion"
  },
  "these-old-shades": {
    "se": "georgette-heyer/these-old-shades"
  },
  "this-side-of-paradise": {
    "se": "f-scott-fitzgerald/this-side-of-paradise"
  },
  "those-barren-leaves": {
    "se": "aldous-huxley/those-barren-leaves"
  },
  "three-lives": {
    "se": "gertrude-stein/three-lives"
  },
  "three-men-in-boat": {
    "se": "jerome-k-jerome/three-men-in-a-boat"
  },
  "three-musketeers": {
    "se": "alexandre-dumas/the-three-musketeers/william-robson"
  },
  "three-sisters": {
    "se": "anton-chekhov/three-sisters/julius-west"
  },
  "through-the-brazilian-wilderness": {
    "se": "theodore-roosevelt/through-the-brazilian-wilderness"
  },
  "through-the-looking-glass": {
    "se": "lewis-carroll/through-the-looking-glass/john-tenniel"
  },
  "thus-spoke-zarathustra": {
    "se": "friedrich-nietzsche/thus-spake-zarathustra/thomas-common"
  },
  "thuvia-maid-of-mars": {
    "se": "edgar-rice-burroughs/thuvia-maid-of-mars"
  },
  "ticket-no-9672": {
    "se": "jules-verne/ticket-no-9672/laura-e-kendall"
  },
  "timon-of-athens": {
    "se": "william-shakespeare/timon-of-athens"
  },
  "titus-andronicus": {
    "se": "william-shakespeare/titus-andronicus"
  },
  "to-cuba-and-back": {
    "se": "richard-henry-dana-jr/to-cuba-and-back"
  },
  "to-the-lighthouse": {
    "se": "virginia-woolf/to-the-lighthouse"
  },
  "toilers-of-the-sea": {
    "se": "victor-hugo/toilers-of-the-sea/william-moy-thomas"
  },
  "tom-browns-school-days": {
    "se": "thomas-hughes/tom-browns-school-days"
  },
  "tom-jones": {
    "se": "henry-fielding/the-history-of-tom-jones-a-foundling"
  },
  "tom-sawyer": {
    "se": "mark-twain/the-adventures-of-tom-sawyer"
  },
  "tombstone": {
    "se": "walter-noble-burns/tombstone"
  },
  "tono-bungay": {
    "se": "h-g-wells/tono-bungay"
  },
  "topsy-turvy": {
    "se": "jules-verne/topsy-turvy/j-g-ogilvie"
  },
  "tracks-in-the-snow": {
    "se": "godfrey-r-benson/tracks-in-the-snow"
  },
  "trafalgar": {
    "se": "benito-perez-galdos/trafalgar/clara-bell"
  },
  "tragedy-at-ravensthorpe": {
    "se": "j-j-connington/tragedy-at-ravensthorpe"
  },
  "travel-essays": {
    "se": "robert-louis-stevenson/travel-essays"
  },
  "treasure-island": {
    "se": "robert-louis-stevenson/treasure-island"
  },
  "trents-last-case": {
    "se": "e-c-bentley/trents-last-case"
  },
  "trilby": {
    "se": "george-du-maurier/trilby"
  },
  "triplanetary": {
    "se": "e-e-smith/triplanetary"
  },
  "tristram-shandy": {
    "se": "laurence-sterne/the-life-and-opinions-of-tristram-shandy-gentleman"
  },
  "troilus-and-cressida": {
    "se": "william-shakespeare/troilus-and-cressida"
  },
  "turn-of-the-screw": {
    "se": "henry-james/the-turn-of-the-screw"
  },
  "tusculan-disputations": {
    "se": "cicero/tusculan-disputations/c-d-yonge"
  },
  "twelfth-night": {
    "se": "william-shakespeare/twelfth-night"
  },
  "twelve-years-a-slave": {
    "se": "solomon-northup/twelve-years-a-slave"
  },
  "twenty-years-after": {
    "se": "alexandre-dumas/twenty-years-after/estes-and-lauriat"
  },
  "twenty-years-at-hull-house": {
    "se": "jane-addams/twenty-years-at-hull-house"
  },
  "two-treatises-of-government": {
    "se": "john-locke/two-treatises-of-government"
  },
  "two-years-before-the-mast": {
    "se": "richard-henry-dana-jr/two-years-before-the-mast"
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
  "ukridge-stories": {
    "se": "p-g-wodehouse/ukridge-stories"
  },
  "uller-uprising": {
    "se": "h-beam-piper/uller-uprising"
  },
  "ulysses": {
    "se": "james-joyce/ulysses"
  },
  "uncle-silas": {
    "se": "j-sheridan-le-fanu/uncle-silas"
  },
  "uncle-toms-cabin": {
    "se": "harriet-beecher-stowe/uncle-toms-cabin"
  },
  "uncle-vanya": {
    "se": "anton-chekhov/uncle-vanya/constance-garnett"
  },
  "under-western-eyes": {
    "se": "joseph-conrad/under-western-eyes"
  },
  "understood-betsy": {
    "se": "dorothy-canfield-fisher/understood-betsy"
  },
  "uneasy-money": {
    "se": "p-g-wodehouse/uneasy-money"
  },
  "unnatural-death": {
    "se": "dorothy-l-sayers/unnatural-death"
  },
  "unspoken-sermons": {
    "se": "george-macdonald/unspoken-sermons"
  },
  "unto-this-last": {
    "se": "john-ruskin/unto-this-last"
  },
  "up-from-slavery": {
    "se": "booker-t-washington/up-from-slavery"
  },
  "ursule-mirouet": {
    "se": "honore-de-balzac/ursule-mirouet/clara-bell"
  },
  "valley-of-fear": {
    "se": "arthur-conan-doyle/the-valley-of-fear"
  },
  "vanity-fair": {
    "se": "william-makepeace-thackeray/vanity-fair"
  },
  "vathek": {
    "se": "william-beckford/vathek/samuel-henley"
  },
  "veiled-women": {
    "se": "marmaduke-pickthall/veiled-women"
  },
  "verses-on-various-occasions": {
    "se": "john-henry-newman/verses-on-various-occasions"
  },
  "vicomte-bragelonne": {
    "se": "alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co"
  },
  "victory": {
    "se": "joseph-conrad/victory"
  },
  "victory-odes": {
    "se": "pindar/victory-odes/arthur-s-way"
  },
  "vikram-and-the-vampire": {
    "se": "richard-f-burton/vikram-and-the-vampire"
  },
  "vile-bodies": {
    "se": "evelyn-waugh/vile-bodies"
  },
  "villette": {
    "se": "charlotte-bronte/villette"
  },
  "voodoo-planet": {
    "se": "andre-norton/voodoo-planet"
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
  "waverley": {
    "se": "walter-scott/waverley"
  },
  "way-of-all-flesh": {
    "se": "samuel-butler/the-way-of-all-flesh"
  },
  "we-lindbergh": {
    "se": "charles-a-lindbergh/we"
  },
  "we-zamyatin": {
    "se": "yevgeny-zamyatin/we/gregory-zilboorg"
  },
  "werther": {
    "se": "j-w-von-goethe/the-sorrows-of-young-werther/r-d-boylan"
  },
  "wet-magic": {
    "se": "e-nesbit/wet-magic"
  },
  "what-is-art": {
    "se": "leo-tolstoy/what-is-art/aylmer-maude"
  },
  "what-is-property": {
    "se": "pierre-joseph-proudhon/what-is-property/benjamin-tucker"
  },
  "what-is-to-be-done": {
    "se": "nikolay-chernyshevsky/what-is-to-be-done/nathan-haskell-dole_simon-s-skidelsky"
  },
  "whats-wrong-with-the-world": {
    "se": "g-k-chesterton/whats-wrong-with-the-world"
  },
  "when-charles-the-first-was-king": {
    "se": "j-s-fletcher/when-charles-the-first-was-king"
  },
  "when-god-laughs": {
    "se": "jack-london/when-god-laughs"
  },
  "when-the-world-shook": {
    "se": "h-rider-haggard/when-the-world-shook"
  },
  "where-angels-fear": {
    "se": "e-m-forster/where-angels-fear-to-tread"
  },
  "while-the-billy-boils": {
    "se": "henry-lawson/while-the-billy-boils"
  },
  "white-fang": {
    "se": "jack-london/white-fang"
  },
  "whose-body": {
    "se": "dorothy-l-sayers/whose-body"
  },
  "wieland": {
    "se": "charles-brockden-brown/wieland"
  },
  "wild-animals-i-have-known": {
    "se": "ernest-thompson-seton/wild-animals-i-have-known"
  },
  "william-an-englishman": {
    "se": "cicely-hamilton/william-an-englishman"
  },
  "wind-in-the-willows": {
    "se": "kenneth-grahame/the-wind-in-the-willows"
  },
  "winesburg-ohio": {
    "se": "sherwood-anderson/winesburg-ohio"
  },
  "wings-of-dove": {
    "se": "henry-james/the-wings-of-the-dove"
  },
  "winnie-the-pooh": {
    "se": "a-a-milne/winnie-the-pooh"
  },
  "wired-love": {
    "se": "ella-cheever-thayer/wired-love"
  },
  "with-edged-tools": {
    "se": "henry-seton-merriman/with-edged-tools"
  },
  "with-fire-and-sword": {
    "se": "henryk-sienkiewicz/with-fire-and-sword/jeremiah-curtin"
  },
  "with-the-empress-dowager-of-china": {
    "se": "katharine-a-carl/with-the-empress-dowager-of-china"
  },
  "within-and-without": {
    "se": "george-macdonald/within-and-without"
  },
  "wizard-of-oz": {
    "se": "l-frank-baum/the-wonderful-wizard-of-oz"
  },
  "wolf-solent": {
    "se": "john-cowper-powys/wolf-solent"
  },
  "woman-in-white": {
    "se": "wilkie-collins/the-woman-in-white"
  },
  "women": {
    "se": "zofia-nalkowska/women/michael-henry-dziewicki"
  },
  "women-and-economics": {
    "se": "charlotte-perkins-gilman/women-and-economics"
  },
  "women-in-love": {
    "se": "d-h-lawrence/women-in-love"
  },
  "wonderful-adventures-of-mrs-seacole-in-many-lands": {
    "se": "mary-seacole/wonderful-adventures-of-mrs-seacole-in-many-lands"
  },
  "worlds-end": {
    "se": "richard-jefferies/worlds-end"
  },
  "wuthering-heights": {
    "se": "emily-bronte/wuthering-heights"
  },
  "yama": {
    "se": "aleksandr-kuprin/yama/bernard-guilbert-guerney"
  },
  "yashka": {
    "se": "maria-bochkareva/yashka"
  },
  "years-of-grace": {
    "se": "margaret-ayer-barnes/years-of-grace"
  },
  "you-cant-win": {
    "se": "jack-black/you-cant-win"
  },
  "you-never-can-tell": {
    "se": "george-bernard-shaw/you-never-can-tell"
  },
  "zuleika-dobson": {
    "se": "max-beerbohm/zuleika-dobson"
  },
  "zuni-folktales": {
    "se": "frank-hamilton-cushing/zuni-folktales"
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
   texts. (Metamorphosis was one until 8 November 2026: Project Gutenberg
   marks David Wyllie's translation as copyrighted, so its files were
   deleted from the repository.) */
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

/* Books of theirs the library leaves out, and why. */
export const excluded = {
  "ludwig-wittgenstein/tractatus-logico-philosophicus/c-k-ogden": "Written in logical notation (∃, ∨, ⊃, ≡, ⊢) and truth tables, which a keyboard cannot type.",
  "hans-jakob-christoffel-von-grimmelshausen/the-adventurous-simplicissimus/alfred-thomas-scrope-goodrick": "Its repository is not at the name its address gives (github.com/standardebooks answers 404); to add when found.",
};
