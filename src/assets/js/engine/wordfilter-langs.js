/* The word filter for the word lists in languages other than English
   (see wordfilter.js for the rule and how words are matched). Keyed by
   the list's language code, as in src/data/words/<code>-1k.json.

   Each list holds the vulgar, sexual and slur words of that language
   that a frequency list could plausibly contain, written for this site.
   A word that is also an everyday word in that language is left out on
   purpose, because removing it would remove the everyday word too:
   Swedish "sex" and Danish and Norwegian "seks" mean six, Spanish and
   Portuguese "negro" mean black, Indonesian "anjing" and "babi" are dog
   and pig, Dutch "kanker" is cancer, German "Schwanz" is a tail,
   Portuguese "veado" is a deer, Italian "finocchio" is fennel.

   A short set of English words (BLOCKED_INTL in wordfilter.js) is
   checked in every list as well; the full English list is not, because
   many English words are ordinary words elsewhere. French "baiser" is
   left out too: as a noun it is a kiss.

   Used by scripts/filter-words.mjs and scripts/check-word-filter.mjs at
   build time. In the browser it is fetched only when a test modifier
   makes new words from a list in another language (backward or made-up
   words, engine/modifiers.js), so the filter can read each of them in
   that language; nothing else loads it. */

const L = (s) => new Set(s.trim().split(/\s+/).map((w) => w.normalize("NFC").toLowerCase()));

export const BLOCKED_BY_LANG = {
  es: L(`
    puta putas puto putos putita mierda mierdas coño joder jodido jodida jodidos jodete
    cabrón cabrona cabrones pendejo pendeja pendejos pendejas verga vergas polla pollas
    chingar chingada chingado chingados chingadera culo culos maricón marica maricones
    zorra zorras follar follando follado puñeta puñetas gilipollas hijueputa hijoputa
    cojones mamada mamadas mamón prostituta prostitutas sexo sexual sexy pene penes
    vagina vaginas porno violar violación violada violador negrata sudaca`),
  fr: L(`
    putain putains pute putes merde merdes merdique connard connards connasse conne connes con cons
    salope salopes salaud salauds enculé enculés enculer nique niquer niqué
    couille couilles chier chié foutre bite bites branler branleur
    pédé pédés tapette tapettes gouine gouines nègre nègres bougnoule bougnoules bicot
    cul culs sexe sexuel sexuelle baise baisé porno pénis vagin viol violer violé`),
  de: L(`
    scheiße scheisse scheiß scheiss scheißen ficken fick fickt gefickt arsch arschloch arschlöcher
    fotze fotzen schlampe schlampen hure huren hurensohn wichser wichsen titten möse
    schwuchtel schwuchteln neger kanake kanaken missgeburt spast spasti mongo
    nutte nutten pisse pissen kacke porno sex sexy penis vagina vergewaltigen vergewaltigt vergewaltigung`),
  it: L(`
    cazzo cazzi cazzata cazzate minchia merda merde stronzo stronza stronzi puttana puttane
    troia troie figa fica culo coglione coglioni vaffanculo fanculo frocio froci negro negri
    bastardo bastarda bastardi sesso sessuale pompino tette zoccola zoccole porno pene vagina
    stupro stuprare stuprata`),
  pt: L(`
    porra caralho caralhos merda merdas puta putas puto foda foder fodido fodida fodase
    buceta boceta cu cuzão viado viados bicha bichas arrombado arrombada vagabunda
    sexo sexual sexy punheta corno cornudo porno pênis vagina estupro estuprar estuprada`),
  nl: L(`
    kut kutje lul klootzak klootzakken godverdomme tering hoer hoeren neuken neukt geneukt
    slet sletten flikker flikkers nikker nikkers mongool kont pijpen tieten seks seksueel porno
    penis vagina verkrachten verkracht verkrachting sexy`),
  pl: L(`
    kurwa kurwy kurwą kurwo chuj chuja chuju huj pierdolić pierdolę pierdol spierdalaj
    jebać jebany jebana jebane pizda pizdy cipa cipka dupa dupy dupek skurwysyn skurwysynu
    pedał pedały ciota cioty kutas kutasy chujowy zajebisty zajebiście seks seksualny porno
    gwałt gwałcić zgwałcić zgwałcona`),
  ru: L(`
    блять блядь бля хуй хуя хуе хули пизда пиздец ебать ебал ебаный ёбаный ебан еблан
    сука суки мудак мудаки гондон шлюха шлюхи пидор пидорас педик жопа залупа долбоёб
    нахуй секс порно изнасилование изнасиловать`),
  uk: L(`
    блять сука суки хуй пизда курва їбати ебать срака гівно шльондра підар секс жопа дупа
    порно зґвалтування`),
  sv: L(`
    jävla jävlar fitta fittor kuk kukar hora horor knulla knullar knullade bög bögar
    neger negrer röv porr porrfilm våldta våldtäkt`),
  da: L(`
    kraftedeme pik pikke fisse fisser kusse luder kælling bøsse bøsser neger negre
    røv kneppe knepper porno voldtægt voldtage`),
  no: L(`
    faen jævla fitte fitter kuk kuker hore horer pule puler knulle homse homser neger negre
    rævhøl porno voldtekt voldta`),
  fi: L(`
    vittu vitun vittuun paska paskaa kyrpä mulkku huora huorat nussia nussii neekeri neekerit
    pillu kusipää seksi porno raiskaus raiskata`),
  cs: L(`
    kurva kurvy píča prdel hovno sračka čurák kokot mrdat šukat buzerant buzna negr cikán cikáni
    zmrd děvka sex sexy porno znásilnění znásilnit`),
  hu: L(`
    kurva kurvák bazmeg baszd baszni basszus geci picsa pina fasz faszt faszom szar segg
    buzi néger ribanc szex pornó erőszak`),
  ro: L(`
    pula pizda futut fut muie curva curve căcat cur bulangiu poponar țigan țigani târfă
    sex porno viol`),
  tr: L(`
    amk amına orospu orospular siktir sik sikmek sikiş piç göt yarrak yarak ibne kahpe
    pezevenk seks porno tecavüz`),
  id: L(`
    bangsat kontol memek ngentot jancok pelacur lonte seks porno perkosa pemerkosaan`),
  tl: L(`
    putangina tangina puta gago tarantado ulol puke titi kantot kantutan pokpok malibog
    burat bayag jakol seks`),
  vi: L(`
    địt đụ lồn cặc đĩ buồi đéo`),

  /* Added 2026-11-01 with their word lists. Left out on purpose, as
     everyday words: Esperanto "penis" (tried, from peni), Icelandic
     "ríða" (to ride), Croatian "kuja" and Serbian "куја" (a female dog),
     Swahili "shoga" (a woman's friend), Catalan "marieta" (a ladybird)
     and "fot" (does), Bulgarian "мамка" (a lure), and the plain names
     for the Roma in Lithuanian, Latvian and Estonian (čigonas, čigāns,
     mustlane), which those languages still use without contempt. */
  lt: L(`
    bybis bybys pyzda pizda pisti pisa pisk pisu išpisti kurva kurvos kurvą kurvų blet bliat
    šūdas šūdo šūdą šūdu šūdinas šūdina šikti šika šikna šiknos šikną subinė subinę subinės
    kekšė kekšės kekše prostitutė prostitutės pydaras pydarai pederastas nigeris nigeriai negras negrai
    seksas sekso seksą seksu seksualus seksuali seksualinis seksualinė porno pornografija penis vagina
    išprievartauti išprievartavo išprievartavimas išžagino išžaginti`),
  lv: L(`
    pizda pist pisties izpist pisi dirsa dirsā dirst sūds sūdi sūdu sūdīgs sūdīga mauka maukas
    padauza prostitūta prostitūtas pimpis pauti pidars pidarass pederasts nēģeris nēģeri
    sekss seksu seksa seksuāls seksuāla seksuāli porno pornogrāfija izvarot izvaroja izvarošana penis vagīna`),
  et: L(`
    perse persse persest türa munn vitt lits litsid hoor hoorad sitt sitta sitane putsi nussima nussis
    keppima pede pederast neeger neegrid seks seksi seksuaalne porno pornograafia vägistama vägistas
    vägistamine peenis vagiina`),
  sk: L(`
    kurva kurvy kurvu kurve kurvou piča piče piču pička kokot kokoti kokotina čurák chuj jebať jebe jebem
    jebnutý zjebať hovno hovná hovnom sračka sračky srať serie seriem zasraný zasratý riť prdel prdeľ
    buzerant buzna negr cigán cigáni cigánka kurevník šľapka prostitútka štetka sex sexi sexy sexuálny
    sexuálne porno pornografia penis vagína znásilniť znásilnil znásilnenie`),
  hr: L(`
    kurac kurca kurcu kurčina pička pičke piču pizda pizdu jebem jebati jebe jebote jebiga jebo jeben
    jebeno jebena zajebati zajebao sjebati sranje sranja srati serem govno govna šupak šupčina guzica
    guzicu dupe kurva kurve kurvo kurvin drolja drolje peder pederi pederu ciganin cigani ciganka crnčuga
    drkati drkadžija seks seksa seksu seksualni seksualno seksi porno pornografija penis vagina silovati
    silovao silovanje`),
  sr: L(`
    курац курца курцу курчина пичка пичке пичку пизда пизду јебем јебати јебе јеботе јебига јебо јебен
    јебено јебена зајебати зајебао сјебати сјебао срање срања срати серем говно говна шупак шупчина
    гузица гузицу дупе курва курве курво курвин дроља дроље педер педери педеру циганин цигани циганка
    црнчуга шиптар шиптари дркати дркаџија секс секса сексу сексуални сексуално секси порно порнографија
    пенис вагина силовати силовао силовање`),
  mk: L(`
    курва курви курво курвата кур курот курец курецот пичка пички пичката пизда ебам еби ебе ебеш ебан
    ебана ебено јебам јеби педер педери педерот педерче говно говна гомно гомна срање сере серам шупак
    газ газот циганин цигани циганка шиптар шиптари секс сексот сексуален сексуално секси порно
    порнографија пенис вагина силува силување силуваше`),
  bg: L(`
    путка путки путката кур курът кура курва курви курвата еба ебе ебеш ебах ебал ебан ебана ебало
    ебати шибан шибана шибано шибаняк педал педали педераст лайно лайна лайнар гъз гъза гъзът циганин
    цигани циганка мангал мангали негър негри секс секса сексът сексуален сексуална сексуално секси
    порно порнография пенис вагина изнасилване изнасили изнасилен проститутка проститутки`),
  be: L(`
    хуй хуя хую хуйня пізда піздзец блядзь бляць бля сука сукі ебаць ебаў ебаны ёбаны курва курвы жопа
    дупа гаўно гаўна срака сраць мудак гандон шлюха шлюхі прастытутка педык підар підарас жыд жыды
    чурка секс сэкс сексуальны сэксуальны порна парнаграфія пеніс вагіна згвалтаваць згвалтаванне`),
  el: L(`
    μαλάκας μαλάκα μαλάκες μαλακία μαλακίες μαλακισμένος μαλακισμένη γαμώ γαμάω γαμιέται γαμήσου
    γαμημένο γαμημένος γαμημένη γαμιόλης γαμήσι πουτάνα πουτάνες πουτανάκι πούστης πούστη πούστηδες
    πουστάρα αρχίδι αρχίδια μουνί μουνιά μουνάρα πούτσα πούτσες καυλί καύλα καυλωμένος σκατά σκατό
    κώλος κώλο κώλου κωλοπαίδι καριόλης καριόλα κερατάς τσούλα τσούλες πόρνη πόρνες πορνεία πορνό
    πορνογραφία σεξ σεξουαλικός σεξουαλική σεξουαλικό σέξι πέος αιδοίο βιασμός βιάζω βίασε βιαστής
    αράπης αράπηδες γύφτος γύφτοι γύφτισσα`),
  ca: L(`
    merda merdes puta putes puto putos putada collons colló cony conys polla polles fotre fotut fotuda
    fotuts cabró cabrona cabrons gilipolles maricó maricons cul culs cagar cagat cagada follar folla
    follat prostituta prostitutes bagassa meuca sexe sexual sexuals sexualitat sexy porno pornografia
    penis vagina violar violació violada violador negrata`),
  gl: L(`
    merda merdas puta putas puto carallo carallos cona conas coño foder fodido fodida cabrón cabróns
    maricón maricas pirola collóns cu cus cagar cagado sexo sexual sexuais porno pornografía pene vagina
    violar violación violada prostituta prostitutas`),
  eu: L(`
    puta putak putaseme zakila zakil potorro txortan kabroi marikoi marikoia sexu sexua sexuala sexualki
    porno pornografia bortxatu bortxaketa bortxatzaile emagaldu emagaldua prostituta`),
  oc: L(`
    merda merdas puta putas putan putana putanas colhon colhons colhonada con cons cuol cuols cul fotre
    fotut fotuda cagar cagat cagada sèxe sexual sexuala pòrno pornografia penis vagina violar violada viòl
    prostituada prostituta`),
  is: L(`
    fokk fokking fokkaðu helvítis andskotans kunta tussa hóra hórur mella mellur skíthæll rassgat
    hommatittur negri negrar kynlíf kynferðislegt kynferðisleg klám nauðgun nauðga nauðgaði`),
  nn: L(`
    faen jævla jævlig helvete fitte fitter kuk kukar hore horer pule pular knulle knullar homse homsar
    neger negrar rævhòl rasshòl sex sexy seksuell seksuelt porno valdtekt voldtekt valdta voldta`),
  az: L(`
    sik sikim siki sikdir siktir sikmək sikiş amcıq göt götü götün qəhbə qəhbələr fahişə fahişələr
    peysər gijdıllaq dalbayob ibnə seks seksual porno pornoqrafiya zorlamaq zorladı zorlama penis vagina`),
  ms: L(`
    bangsat pukimak puki butoh konek pelacur sundal jalang keling seks seksual lucah porno pornografi
    rogol merogol dirogol zakar faraj`),
  sw: L(`
    kuma kumamako mboo msenge wasenge malaya kahaba makahaba tomba kutomba kutombana matako mkundu mavi
    pumbu nyoko ngono kubaka ubakaji alibaka`),
  eo: L(`
    fek feki fekas fekis feku fekaĵo fekaĵon fiki fikas fikis fiku fikado fikulo fikita kaco kacon kacoj
    piĉo piĉon piĉoj puĝo putino putinoj putinon malĉastistino prostituitino prostituitinoj merdo merdon
    seksumi seksumas seksumis seksumado sekso seksa seksan seksaj porno pornografio pornografia
    seksperforti seksperfortis seksperforto seksperfortisto peniso vagino testikoj pederasto pederastoj`),
  /* Latin "vagina" is a sheath, and "lupa" a she-wolf: both stay. */
  la: L(`
    mentula mentulam mentulae cunnus cunnum cunni futuo futuis futuit futuere futue futuisse fututor
    pedico pedicare pedicabo irrumo irrumare irrumabo fello fellat fellare fellator cinaedus cinaede
    cinaedi scortum scorta scorti meretrix meretricem meretrices meretricis lupanar lupanaria culus culum
    culi merda merdam caco cacat cacare landica verpa coleus colei coleos stuprum stupri stuprare
    stupravit stuprata scortator moechus moecha moechari penis sexus sexualis pornographia`),
  /* ---- Added 2026-11-09. ---- */
  /* Slovenian "rit" (backside) is left out like English "bottom"; "drek"
     is the vulgar word for dung. */
  sl: L(`
    kurac kurca kurcu pička pičke pičko pizda pizde jebem jebati jebi jebe jebeno jebena jebeni fukati fuka
    sranje sranja srati drek kurba kurbe kurbin peder pederji pedri joški cigan cigani čefur čefurji zamorec
    zamorci seks seksa seksu seksualni seksualno seksi porno pornografija penis vagina posiliti posilil
    posilstvo posiljena`),
  sq: L(`
    kar kari karin pidh pidhi pidhin qij qifsha qire qirje qirja mut muti mutin bythë bytha bythën
    kurvë kurva kurvën lavire lavirja pirdhu peder pederi pederët jevg jevgj magjup magjupë seks seksi
    seksual seksuale porno penis vaginë përdhunim përdhunoj përdhunuar përdhunoi`),
  /* As Croatian, and the slur for Bosniaks. */
  bs: L(`
    kurac kurca kurcu kurčina pička pičke piču pizda pizdu jebem jebati jebe jebote jebiga jebo jeben
    jebeno jebena jebeni jebi zajebati zajebao sjebati sranje sranja srati serem govno govna šupak šupčina
    guzica guzicu dupe kurva kurve kurvo kurvin drolja drolje peder pederi pederu ciganin cigani ciganka
    crnčuga šiptar šiptari balija balije drkati drkadžija seks seksa seksu seksualni seksualno seksi porno
    pornografija penis vagina silovati silovao silovanje`),
  /* Arabic "جنسية" (nationality) stays; "جنس" means sex as well as kind,
     and goes. Written without short vowels, as the lists are. */
  ar: L(`
    كس كسك كسها زب زبي طيز طيزك نيك ينيك نياك منيوك منيوكة متناك شرموطة شرموط شراميط قحبة قحاب عاهرة
    عاهرات لوطي خول زنجي جنس الجنس جنسي الجنسي جنسيا سكس إباحي إباحية اغتصاب مغتصب اغتصبها`),
  /* Hebrew "כוס" is also a cup and "תחת" also "under": both stay. "מין"
     is "kind" as well as "sex", and goes, as Arabic "جنس" does (the
     owner's decision of 14 November 2026). */
  he: L(`
    מין זונה זונות זין זיון לזיין מזדיין מזדיינת שרמוטה שרמוטות מניאק חרא ישבן בולבול ציצים פורנו סקס
    אונס אנס לאנוס נאנסה כושי כושים הומו`),
  /* Persian "کس" alone is "person" (هیچ کس, nobody) and stays. */
  fa: L(`
    کیر کیری کون کونی جنده کسکش کصکش کسخل مادرجنده حرامزاده گاییدن گاییدم بگا لاشی عن گوه ریدم
    سکس سکسی جنسی پورن`),
  ur: L(`
    چوتیا چوتیے بھڑوا بھڑوے بھوسڑی رنڈی رنڈیاں گانڈ گانڈو لنڈ لن حرامی حرامزادہ حرامزادے کتی کتیا کنجر
    کنجری گشتی چود چودنا بہنچود مادرچود سیکس جنسی ریپ`),
};

/* Lists with no language list of their own (the code lists, country
   and capital names, acronyms, numbers): English is still checked. */
export const langOf = (file) => {
  const m = /^([a-z]{2})-/.exec(file);
  return m && m[1] !== "en" ? m[1] : null;
};
