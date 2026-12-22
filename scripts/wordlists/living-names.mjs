/* Names that Wikidata's queries (snapshots/proper-names.json) do not reach:
   the smaller places, peoples and persons that animals are named for, picked
   by hand from the words of the lists (December 22, 2026). living-case.mjs
   keeps their capitals. */
export const HAND_NAMES = `
  yumbo chaco
  crozet sokoke
  abd aberdare abes abo abrolhos abruzzi acarí aceramarca achilles achoque acmon acoupa adelie admiralty adonis
  adriatic aegean aeolian aesculapian aetherie afep afranius agaupani agdam agrakhan agror aguiguan agulhas
  ahanta ailao aires ajamaru ajana akagera akun akupa alachan alai alamos alaotra alashanian alaskan alberca
  albertine albo alborn alcathoe alcatrazes alchichica aldabra aleutian alexandrine algoa allancastria allapalli
  allegheny allis allpahuayo almaco almaden alor altagracia altai altamaha alvarez alvord amacuro amami amani
  amargosa amathites amatlán amazon amazonanian amazonian ambodimahabibo amboina ambon amboyna ambre ameline
  america amistad ampat ampoza amu amur anahuacan anaimalai anamala anamally anambra anatolian ancash andaman
  andasibe andean andhra andian andover andranovaho andrew androgeus andrés anfiodlul angayukaksurak angoni
  angonoka ankarana ankober ankodabe annamese annamit annamite annobon annobón anosy antafia antillean antillian
  antilopine antiodlula antioquian antipodean antipodes antsingy anzahamaru anzamala anzuetoi aorangi apache
  apalachee apalachicola apatani apeco apennine apo appalachia appalachian aprada apurímac aquitanian arab
  arabian aracá arafura araguaia arajara aralo aramia aran araripe arctic arfak aripuana aripuanã arno aroa
  arogos arthurs aru arunachal ascension ashambu ashaninka ashmore ashwamedha asháninka asiatic asir astarte
  atacama atacamen atahuallpa atalaye atayal atherton athi atitlán atlantis atlas atoyac atrato atuen austens
  austromendocino autlán auyan avalon awakopaka ayeyarwady ayun azerbaidzhan azov aztec azuero azulita azumi
  bactrian baer baglafecht bagobo bahama bahaman bahamas bahian bahoruco baikal bainskloof baise bala balao
  balboa baliem balikun balinese balingka balkan balkhan ballan balsas baltic baltimore baluchi baluchistan
  banahao bananal banda banggai bangka bangon bangweulu banka baoruco baptista baracoa barahona baram baran
  barapi barbary barberton barca barka barnett barolo barotse barreras barrington bartle barton barts barusan
  bassian batak batjan batu baturite baudo baudó bavarian bavi baw bawean baya be'er bearn beaverpond bedford
  belem bellinger bemaraha ben beni benito bennu beotian berber bering berriozabal berumput betanien betic
  betsileo biak bian bibundi bich bicol binh bini bismarck biwa blackburnian blacksburg blanco blandings
  blanquilla blas blauwgrijze bloubergstrand bluefields bob bocharic boddaerts boenjoe bogota bohemian bokhara
  bolaños bolivar bolson bombay bonaire bonda bongao bonin bonneville bonthain boraha boran bornean borroloola
  bosavi bosemani bouchia bougainville boullanger boyaca boyacá brac brad brahma brahminy brazos britain british
  broome bruijni brukkaros buchanans buchara bucharian buenos bueycito bugun buhi bukit bulgar bulleringa bulolo
  bundok bunglebungle bunya burgan burma burrunan burrup buru bururi busuanga butiaba cabo cabral cachar caddo
  caesar cahaba cahita caicos cainarachi cajas cajun calabarzon calabazas calayan caledonian callippe camas
  cameron campbell campo camron canara canarese candango caneca canterbury caparaó cape capixaba cappadocian
  caprivi caqueta caquetá caraballo carabaya carajás carauta cargados carib cariri carl carmen carnarvon carnatic
  carolina caroline carpathian carpentaria carpentarian carpenteria carrizal carrizo carvalho cascades caspian
  cassine castillon casuhatien catalina catamarca catamayo catanduañes catarina catemaco caucasian caura cayemite
  cayko cayman ceara celaque celebes cenderawasih cenepa centralian ceram ceres cerralvo cerro cesar ceylon
  ceylonese chabahar chabert chacambero chacoan chagos chala champoton chamí chan chaochiao chaotung chapa
  chapala charco charnali chatham chathams chattahoochee chefoo chel cheoah cherokee chesterfield chiala chiapa
  chiapan chibchan chibigui chickasaw chiew chignahuapan chiguanco chihuahuan chillagoe chiloe chimalapa chimango
  chimanimani chimba china chinanteca chinanteco chinchao chinhai chinook chiperone chiribiquete chiricahua
  chirinda chiriqui chiriquinan chirruh chirruping chisos chisumulu chitande chizumulu chobe choco chocoan
  choctawhatchee chocó choiseul chonburi chong choo chris christmas chubut chucantí chuxiong cienegas cikola
  cilician cinderella cipo ciscaucasian ciénegas clanwilliam clarence clarión claro clodius clyde clytie
  coachella coahuilan coalcoman coban cocha cochinchinese cochons cocle cocoi cocoloba cocos coen coeur cofan
  cofaqui coiban coimbra columbian columbretes comanche comoro conasauga concho condamine contantino cooloola
  cooper coosa copé cordilleran cordoba coronis correndera corsicaans corsican cortez corumba corzo coscoroba
  costa costello cotuero coyhaique cozumel cozumelan cradock crawford crimean cristobal crocker croix cronin
  croslet cruz cuanza cuatrocienegas cubitas cuchumatanes cuilanes cukra culion cumberland cundinamarca cunene
  cupeyal curacao curicen cusuco cutch cuzco cyrano d'entrecasteaux dabie dabieshan dadun dagh daghestan dagua
  dahlak dakota dalat dalhousie dall damar damara damippe dammathet dampier dampierland dana daniels danley dao
  daraina dargo darien darién dartford daurian davao dawson dayak deccan defua deignan delagoa delalande
  delalandes deogyu derafshi desecheo desertas dexing dhlinza dhofar diamantina diana dianas dianchi dibamid
  diederic diego diehls digul dimorphic dinagat dinaric dinira dion discoglosse diwata dixie dneper doiran
  domingo donaldson donoso dorantes dorcas dracula drakenstein drummond drusius dsinezumi duida dulit dulzura
  dumbara dumeril dungat durga dutch dyak dzhungarian dzungarian désirade eacham eastcoast easter echigo
  ecuadorean edgbaston ega eggvin einasleigh eiongate elada elburs eldorado elena eleutherodactyle elgon elisa
  elissa elizabeth elliot elmenteita elvira embi emei emigdio endeavour enggano epiros eriphyle ernst escambia
  escambray esmaeili esmarald espirito espiritu esteban etendeka etheridge etowah eungella euriphene eustis
  evorsk evrotas ewaso eyespottail eyipantla eylandt eyrean eyres ezo fahaka fairview falkland famatina farrur
  fassifern fatuhiva fazil fea felipe felou fernandina fernando fernández filfola finke fito fitzroy flinders
  floreana flores floresta fojia fonseca forbes forlon formosan fortescue frailes frances franceses francisco
  fraser freija frere frontino fuding fuegian fuerte gabela gabilan gaboon gabou gabriel gaiges galante galapagos
  galápagos gambaga gambia gangetic ganzu gaoligong garamba gargues garita gascoyne gautama gavarnie geata gebe
  geelvink genovesa george gerais german gerona gia gil gilolo giluwe gippsland gishu gizo gnaraloo goalpora gobi
  godavari goias goitered gola golfodulcean gollum gomantong gomera gonave gongshan gorean gorlap gorongosa
  gorongoza gotel gough gounda granada grijalva groote grosso guacamayo guachanche guadaloupe guahiba guaiquinima
  guaira guajira gualala guamuhaya guanabara guanahacabibes guantanamo guanyinshan guapore guaporé guaramacal
  guaraní guasin guayana guerreran guiana guianan guira gunnison gunthers gunung guramba guthega guttulate
  guyanan guyenne haacke habana hadramaut hakuba halloween hallowells halmahera hamelin hamersley hamiguitan
  hanang hanukkah hanuman harenna hastings hatinh hausa haussa haut hawai'i hawaiian hawequa hedinichthys helan
  henderson herbert herero hernández herradura herveo heteropsis hickanala hida himalaya himalayan hin
  hinchinbrook hindu hispanic hispaniolan hittitic hiva hkakabo hobomok hokitika hokkaido hokuriku hondo hong
  hongkong hopi horsfields horus hotte hova howe huachuca huallaga huanchaca huangniushi huanren huaxteca huayco
  hudsonian huet huila huka humaita humboldt huon huulien hydaspe hyrcanian iago iaraka ibague iberian ibicui
  ifola ignacio igorot ilavia ili ilin illyrian ilokano ilolo imeri imias imienpo inago inca incan incesu
  incomati indo indochinese indomalayan indus inirida inle inyanga inyangani inyo iolas ipanema irian irrawaddy
  isabel isalo isla islas issyk itatiaia itombwe ituri iwame ixtlan ixtlán iyo izak iznik izu jabiluka jacksons
  jacmel jacona jaintia jalapa jalapan jaliscan jamur janeiro japen japlan jasper jatibonico javan javanese
  jayakar jefferson jemez jeremie jersey jervis jinfo jingdong jipe joaquin jobi johnny jollyville jose josé juan
  juarez juil jujuy junaluska junin junín jurua juruá kabinda kabobo kabogo kachin kadavu kafue kai kakadu
  kakamega kakhyen kalimantan kalinago kalkadoon kalombo kalumburu kam kamchatka kamehameha kamohara kampalili
  kampira kanadi kanaka kanamari kanawha kanburi kapala kapitia kapuas kaputar karamoja karasburg karasu karimui
  karoo karroo karthala kashmir katanga katanglad katavi kauai kayan kazbeg kebar kei kelee kelung kender kennedy
  kentani kentish kerguelen kermadec kern khao khasi khlong khorat kiamichi kidako kidepo kiem kihansi kikuyu
  kilimanjaro kilombero kilwa kimberley kinabalu kinabatangan kinkelin kintampo kiowa kipengere kirghiz kirikuchi
  klamath kluchor klugs knox knysna koa kodagu kofiau kogelberg kohchang kokoda kolan kolombangara komodo kon
  kona konavle kondana kongana konoshiro koopmans kopet korat korean korhi kori kosciuszko kosempo koshun kosi
  kosogol kotschys krau kreffts krishna kroombit kruger kting kuankuoshui kuatun kuekenthal kuhrang kukuri kulal
  kulina kumaon kunapalari kungwe kunua kupe kurdish kurnbudj kurrichane kurumoi kuschakewitsch kutkai kutubu
  lacandon lacandona lacroix ladak lagranja laguaira lahontan lai lalehzar lancelin lankan lansdowne lapierre
  lapinig lariang laristan larut lauan lavasoa lavella laviana lawang lawrence leanira lebombo leeuwin lefo leka
  lemos lenggong leone lepe leprieurs lerma les lewis libo lichuan lifou likiang linduan linh linn livno liwale
  loango lobatse lohora loma lomami lombok lompobattang longdong loo lopez lorentz lorenzo lorestan loria lorrain
  los losera louisiade lourenço loyalty lualaba luapula lubang lucan lucia lucifer luding lufira luis lukolela
  lulworth lunda luong luye lyell lynn lyside léopoldville lāna'i maasai mabu machu mackenzie macquarie
  madagascan madeiran madras madrean madura maduran maendeleo magdalena magela magellanic maggie maghrebian
  magombera maguire mahabharat mahafaly mahomet maisi makal makandé makassar makwassie malabarian malaga malaya
  maldive maldonada malesian malheur malindi malposo maluti mamberamo mamberano mamfe mamoko mamore manaar manabi
  manado managua manamendra mananara manantial mandras manenguba manicore manicoré mannar manombo mantanani
  mantiqueira manu manus manusela manyas manzano mao maori maputaland maranjaab maravatío marañon marañón
  marcapata marco marcos mardon mareeba margareta maria mariana marianas marianne marias marico marie maritza
  marius marlborough marmaris marohita marojejy marovaza marquesan marquesas marsabit martaban martinez martir
  martín marungu masafuera masai mascarene mascota mashona masiliwa masira masoala matana matapalo matinan mato
  maud maule maués mawa mayan mazama mazans mazumbai mbanja mbipia mbu mbulu mcilwraith mcivor mcmahons mechuka
  mecula medellin mediterranean medje medog meekatharra megamouth meghamalai mekong mekot meliana melissa
  melodius melville mentawai mentawi meramec meratus merauke merida meridional mesoamerican mesopotamian
  miahuatlán mianzini michoacan midas mier miipuvuchi mije millville milne minahasa minahassa minas miraflores
  mirkwood misaki misamis mishana misima misiones misool misotshi missim mistratoan mitchell mittermeier mixtecan
  miyako mlanje moapa mocamedes modoc mohave mohol moila mojave mokohīnau molaccan molucca moluccan moneverde
  mongalla montagne montawa montezuma montiserrat montseny moorish morethia moreton mormon morne morondava
  morotai mossul mostar motagua moupin mpwapwa muenster mugura muisca muisk mukut mulanje multicoloured munchique
  munduruku munoa mura murchison murray murree murud muscovy mussau mweru mylitta mzab mánamo n'dolondolo nadu
  nagarkot nais nakhon namak namaqua namdapha namsang namuli nangur nankiang narayan narcondam naretha narina
  narino nariño natuna nauta navassa nazas ncheni nchingidi nchisi neamathla neblina nechisar neosho neotropic
  neretvan neriad neuse nganson ngoc ngome ngosi nguru niangara niangua nias niau nicobar nicéforo nilgiri
  nilgiris ningbing ningshaan ninh niobe nkhomo nkosi nkulengu nogales nokomis nolasco noonbah nopoli norin
  noronha norte northland notaburi nubian nubra nueces nueva nuku nullabor nullarbor nullum numfor nusatenggara
  nyanza nyassa nyika nyiro nyiru nēnē o'ahu o'opu oaxacan obbia ochoa ocmulgee ocoee ocola odaigahara oenpelli
  ogasawara ogilvie ohiya oita okaloosa okarito okavango okefenokee okhinoemacheilus okhotsk oktedi oku olkola
  olmec olmecan olympia olympic omei omilteme omoa onrust onslow ontong opalton opata ord ordos oreas oretanian
  orinocan orinoco orion oriximina orizaba oro orontes orsis osca otago otjikoto otton ouachita oubangui ousima
  outis ouvea ovambo owens oxapampa oxleyan ozark pacific pacuvius pagai paghman pahaska pahranagat pahrump paita
  pajapan palaeno palamedes palani palatka palenque palma palni paloma palomas pamplona pamvotis panamenian
  panamic panamint panchor pando pangani pangas paniai pantanal pantellerian papuan paracou paraguana paraguanan
  paraguaná paramillo parassi paria parras pascagoula pastaza patagonian patzcuaro paulo pavon pebas pecos pedder
  pedra pedro pegu peleng pelew pemba penan penjamo penningtons pere peres perico perija perijá perinet permet
  pernambuco perote persius pestel peten phan pharao pharaoh pharbaung philadelphia philip phillipine phillips
  phoebus phu phuong phuwua piaui picasso picchu pichincha pijol pikumche pilliga pima pimienta pinardel
  pinchinda pincoya pinzón pirmad pirre pisidian pital pitcairn podolsk polixenes polydamas polynesian ponape
  pondichéry pontian poona popa popondetta popovo portugese poso potomac potosi potrillo pou poweshiek pribilof
  principe prokletije provençal providencia pueblan puerto puget pungwe purus putumayo pyinyaung pyrenean pánuco
  pátzcuaro père qattara qilian quang quechuan quechulac queretaran quichua quinkan quintin quoc qweik rainfords
  ramsays rapa raphael raso ravensthorpe reeves remo rennell resowska reunion revillagigedo rhinocerus rhodos
  rica rican ricardo rico rikuzen rimitara rio riviersonderend roanoke roatan robert robertson roborovski
  rochford roma rondonia rongjiang rooiberg roraiman rosalinda rosendo roshan rosita ross rossel rote roti
  roviana ruaha ruanda ruatan rubeho rugege rukwa rumpi ruthvens ruvu ruwenzori rwenzori ryukyu río ríos rēkohu
  saban sabi sabine sabino sacha saci sado sagami sagua sahafary sahamalaza saharan sahyadris sakalava sakeji
  sakishima saldanha salgir salim salokko salta saluda salvador samagutin samana sambirano samburu sanaga sancti
  sandamara sandia sanghir sangihe sangkar sanje sanpel santa santander santee santeetlah santo sao sapa
  saphenophis saposhnikovi sara sarso sasardi sateré saudi sauro saõ scartomyzon scawfell schilluk scioto sechura
  sechuran sekayu sekukhune selayar selinda selva seminole semliki senkaku sentani sequatchie sequoia sequoyah
  serendib setekwa sevan sevenia seychelle seyhan shan shangri shannon shansei shansi shasta shaw shawnee shedao
  shenandoah sherwood sheva shevaroy shimofuri shinano shokihaze shortraker shoshone shuicheng shuipu shwetaung
  siau sibalom sibayi siberut sicilian sidamo sierran simalur simeon simeulue simien sinai sinaloan sincorá sind
  sindhudurg singalang singida sinharaja sioux sipora sirumalai siskiyou siwalik skadar smyrna snaggletooth
  soconusco socorro socotran sohachi sokolov solomon solomons sonoma sonoran sonoyta sooretama sossus soto
  sperchios sri srilanka sripada stempfferia stephen stephens stimsons strickland stymphalia subantarctic
  sudanian sudeten suklaphantah sulawesian sulu sumatran sumban sumbawa summan sunda sundas sungai supatá suphan
  surucua suwannee suweon swahili swannanoa swatow swiss swissguard szechuan szechwan são taal tabarestan tacaná
  tacarcuna tacazze tagula tahan tahitian tahoe taita takikawa talamancan talang talaud taliabu tallapoosa
  tallegalane talysch tamaulipan tambo tamil tamá tanahjampea tanala tanami tanamo tancitaran tanezumi tanimbar
  tapajos tapajós tapantí tapanuli tarabundí tarahumara tarai tarapaca tarascan tarbagan tarfaya tarim tasman
  tasmanian tatra taumaka taunay taurnako taurus taveta tawitawi taxiles tay tayrona tebera techirghiol tehachapi
  tehuantepec teita telefomin telimbela tellico temengor tenasserim tenerife tenggara tepalcatepec tepehuan terai
  ternate tezpi thammarat theano theona thessalian thomazeau thracian thuan thyolo tian tianshan tiawan tiburon
  tien timneh timorese tioman tippecanoe titiwangsan tocantins tocuyo togean togian tokara toli tolima toltec
  tolucan tombigbee tompot tomé tonala tondano tongbiguan tonkean topapu tora torgal torit torres torresian
  torricelli tortugas tosa toscana totonacan transcaspian transcaucasian transkei transvaal travancore trichonis
  tristan trocaz trungkhanh truong tsaratanan tsavo tsing tsomo tsushima tuamotu tuckasegee tucuche tucuman
  tucumán tugela tui tumbala tupana turkana turkestani turkestanian turks turner turquino turuchan tuscumbia
  tuskaloosa tutsi tuxtla tuxtlan tyrrhenian tzotzil tātahi tōhoku ucayali udzungwa uele uinta ukinga ulapes
  ulindi uluguru umar umatilla umboi umpqua unalaska unduavi ungava upemba uracoan urubamba usambara usisya
  uspallata usumacinta utcubamba uvira uzungwe valais valdina vallarta valparaiso valverde vanderyst vanikolo
  varzea vedda vegas veraguan verapaz verlorenvlei vesey videla vila vilcabamba villarica vincent vincente
  virunga visakhapatnam visayan visayas visored vistonis vitasta vitelline vogelkop von vulcan várzea waccamaw
  wagnerís waigeo waigeou wakatobi wakkerstroom wakolo walfords wallacean wallaceís walter wami wanam wanggao
  wangi wanieso waorani warioto warner warrego washita waterberg wayanad weddell welsh westralian wetar weyland
  whitsunday wiegmanns williams wondiwoi wrangel wuchang wuliangshan wynad xiaoheishan xingan xingu xizang
  yaeyama yahyaoui yamdena yaminawá yanesha yangtse yangtze yankari yapacana yapen yaqui yarkand yarkend yarkland
  yarra yarrows yarumal yassujian yasuni yatabe yateras yautepec yazoo yehl yelkouan yinnietharra yirrkala yliki
  yojoa yok yoknapatawpha yoma yonahlossee yonenga yosemite yucatan yucatecan yulungshan yuma yuna yungas ywangan
  zabulon zacapa zacapu zacatecan zacualtipán zagros zagrosian zaisan zambales zambezi zamboang zamboanga zamoran
  zanj zanzibar zapallaren zapata zapotec zaracay zarciadero zempoala zempoaltepec zempoaltépec ziama zilpa
  zirahuen zoige zombitse zululand árbol île ópata útila`.split(/\s+/).filter(Boolean);

/* And the names the plants are named for, kept from the animals' lists. */
export const PLANT_NAMES = `
  abbeville adams agardh aiken ainahou alakai alameda albertville alderson alexandra alexandrian alice allegany
  almanor animas anthony arabic arapaho armand arnold ashland asotin assiniboia assyrian athabasca avon awalua
  baffin ballona bartlett basotoland batesburg batoko bejar benghal bigelow biltmore bingen biscayne bithynian
  bodie bolinas bowie brooksville bruneau bryce burgersfort byron cacapon caley calistoga callery canelo capetown
  carey carite carmel carquinez castlegar catawba caughuawaga cedros chaco cherangani choctaw churchill cibola
  cimarron clackamas clair clark clarkton cobb cochise coega colusa comal conejo cooktown cory cossatot coville
  creole cresta cuero cuevas culberson cushenbury custer dahurian dalby davis davy debeque dehesa delmarva
  deptford deseret domingan donian donner doon dorado dubakella duchesne dudley dugway duke dunchi dunkeld eben
  edwards eleele ella ellesmereland elsinore essex eton evelyn fahkahatchee fairbanks farges fendler fischer
  forbestown fortuna franciscan franklin fraziers fredonia fulton gadsden galisteo gallo garfield gariep gaspé
  gasquet geno gila glenwood gloria gordo graskop grecian guayama guayanan guilarte guirado haleakala hana
  hanaupah hartz hattie henrieville hernando hinoki hoek hoskett howaiaulu hualapai hudson huron ibapah icelandic
  idria indianola ione irion jacobean jacumba jakutsk january jaynes jeffrey jepson john jolon jones jonesville
  joseph joshua july jurupa kaala kaanapali kachina kahana kahili kaibab kaiparowits kalalau kamiesberg
  kamtchatka kates kathul kaweah kenai kenilworth kennebunkport kilauea kipahulu kipapa kittitas klickitat kobuk
  kohala kokee kokrines kolekole koolau kula lagrimas laguna laramie lassicus laupahoehoe lawson leadville lebron
  leiberg leichardt lemhi leoncita ligurian limahuli lisbon livermore lompoc louise lucy luquillo lyall macartney
  madiera madonna makaha malapati malibu manac manchu mancos manzanilla mapulehu maricao marietta marysvale
  matamoros mattaponi mauna maximilian mecca mendocino merced merkus meyer miami michuacan mickey middleton miege
  millboro miller milo ming mingan moenkopi mogoll mogollon mohican molokai monongahela montara monte monterey
  montpelier morro mossel mucha muncy musapa muskingum mussentuchit nahanni nanking napa napali nash naturita
  navajo navasota nealley nikko nipomo nippon nissenan nuttall nutzotin nyasaland nye obispo ocala october
  oglethorpe ogotoruk ohlone ojai ojibway okeechobee okie olokele opaeula ophir orcutt orono osage osgood oswego
  otay owyhee oxus pagumpa paiute pajaro palmyra palo palolo palouse pamirian panaluu panguitch pariette payson
  peidmont peking penn pensacola piipiilau pinaleno pinchot pinoche pinos pintwater plumas podunk pohakea pratt
  prescott presidio pringle punta quincy quorn rainier rannoch raynolds rhodopean richardson rincon robbins
  roemer romero roosevelt roxburgh sabinal sally salton sangre sapello sartwell satsuki scheidecker schell
  schmitt schott scotch scots scranton searles sebastian seguin seneca september seringe sevier shea shirley
  shivwits sieva sitka soulard springdale springville suisun surattense surinam susan susanville tahquitz taiping
  takhoka tallul tatarian taylor tecate tecopa tejon tembien terlingua teton thompson tibey tifton toano toiyabe
  tolmie tonopah tonto toquima torrey townsend truckee tulare tunbridge tuolumne tushar tygh uintah uitenhage
  ulihi ute vasey vente venus virlet waha wahatoya wahiawa waialeale waianae waianaeuka waihee waikamoi waikane
  wailai waimea waioiani waioli waipio waldo wallangarra wallowa waltham warminster warnock wasatch watauga
  waterton wenatchee westwater willamette windham wingate winn wooton wright wyalong wylliespoort wyman xiao
  yakima yavapai yellowstone yolla yuba zion zuni`.split(/\s+/).filter(Boolean);
