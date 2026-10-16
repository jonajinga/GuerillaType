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
   build time only; nothing here is sent to the browser. */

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
};

/* Lists with no language list of their own (the code lists, country
   and capital names, acronyms, numbers): English is still checked. */
export const langOf = (file) => {
  const m = /^([a-z]{2})-/.exec(file);
  return m && m[1] !== "en" ? m[1] : null;
};
