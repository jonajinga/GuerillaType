/* Scratch only (the menus' contents board, December 10, 2026): each
   menu's contents in three densities. An item is [label, href, icon,
   accountsOnly, signedInOnly]. Never shipped as it stands. */
const P = "/practice/?mode=";
const it = {
  quote: ["Today's quote", "/practice/?mode=quote&quote=daily", "quote"], texts: ["Your texts", "/custom/", "file-plus"], dialogue: ["Dialogue", "/dialogue/", "message-square-quote"], dispatcher: ["911 dispatcher", "/dispatcher/", "radio"],
  dictation: ["Dictation", "/dictation/", "ear"], endurance: ["Endurance", "/endurance/", "hourglass"], numpad: ["Number pad", P + "numpad", "grid-3x3"], math: ["Mental math", P + "math", "calculator"], numbers: ["Numbers and dates", P + "numbers", "hash"],
  pi: ["Pi", P + "pi", "pi"], primes: ["Primes", P + "primes", "sigma"], count: ["Count up", P + "count", "list-ordered"], roman: ["Roman numerals", P + "roman", "landmark"], alphabet: ["The alphabet", P + "alphabet", "a-large-small"],
  capitals: ["Capitals", P + "capitals", "globe"], elements: ["Element symbols", P + "elements", "atom"], periodic: ["The periodic table", P + "periodic", "table-2"], spelling: ["Spelling bee", P + "spelling", "case-lower"], blank: ["Fill in the blank", P + "blank", "text-cursor-input"],
  chain: ["Word chain", P + "chain", "link"], ladder: ["Word ladder", P + "ladder", "chevrons-up"], morse: ["Morse code", P + "morse", "ellipsis"],
  ranked: ["Ranked runs", "/ranked/", "medal"], duels: ["Open duels", "/d/", "swords"], leagues: ["Weekly leagues", "/leagues/", "flag"], hour: ["Weekly hour", "/weekly-hour/", "clock"], boards: ["Leaderboards", "/leaderboards/", "trophy"],
  rating: ["Rating", "/rating/", "gauge"], improved: ["Most improved", "/most-improved/", "rocket"], gboards: ["Game boards", "/leaderboards/games/", "gamepad-2"], eboards: ["Endless boards", "/leaderboards/endless/", "infinity"], rival: ["Your rival", "/you/rival/", "crosshair"],
  today: ["Today", "/today/", "sun"], books: ["Books", "/library/", "book"], stories: ["Short stories", "/stories/", "book-open-text"], speeches: ["Speeches", "/speeches/", "mic"], plays: ["Plays", "/plays/", "scroll-text"], letters: ["Correspondence", "/correspondence/", "inbox"], myths: ["Myths", "/myths/", "castle"],
  quotes: ["Quotes", "/quotes/", "quote"], lines: ["First and last lines", "/first-lines/", "text-cursor"], idioms: ["Idioms", "/idioms/", "message-square"], proverbs: ["Proverbs", "/proverbs/", "scale"], parables: ["Fables and parables", "/parables/", "turtle"], selftalk: ["Self-talk", "/self-talk/", "heart"],
  poetry: ["Poetry", "/poetry/", "feather"], songs: ["Songs", "/songs/", "volume-2"], rhymes: ["Rhymes", "/rhymes/", "sparkles"], riddles: ["Riddles", "/riddles/", "circle-help"],
  wordlists: ["Word lists", "/wordlists/", "list-ordered"], dictionary: ["Dictionary", "/library/dictionary/", "book-open"], encyclopedia: ["1911 encyclopedia", "/library/encyclopedia/", "library"], wikipedia: ["Wikipedia", "/wikipedia/", "globe"], facts: ["Facts", "/facts/", "info"], recipes: ["Recipes", "/recipes/", "chef-hat"],
  shelves: ["Shelves", "/shelves/", "layers"], season: ["This season's book", "/site-book/", "book-open-check"],
  catch: ["Catch the Word", "/practice/game/", "arrow-down-to-line"], race: ["Typing Race", "/practice/race/", "car"], boss: ["Boss Battle", "/practice/boss/", "crown"], storm: ["Punctuation Storm", "/practice/storm/", "cloud-lightning"], stars: ["Star Shooter", "/practice/star-shooter/", "star"],
  golf: ["Typing Golf", "/practice/typing-golf/", "flag"], skyline: ["Skyline Guard", "/practice/skyline-guard/", "building-2"], ciphers: ["Ciphers", "/practice/ciphers/", "key-round"], compete: ["Compete", "/menu/compete/", "trophy", true],
  lessons: ["All lessons", "/lessons/", "list-ordered"], training: ["Training", "/lessons/?view=training", "dumbbell"], adaptive: ["Adaptive practice", P + "adaptive", "brain"], letters2: ["Letter practice", P + "letters", "type"],
  home: ["Home row", "/practice/?drill=home-row", "keyboard"], top: ["Top row", "/practice/?drill=top-row", "arrow-up"], bottom: ["Bottom row", "/practice/?drill=bottom-row", "arrow-down"], drills: ["All drills", "/drills/", "blocks"],
  sprint: ["Sprint", "/practice/?mode=time&duration=60&challenge=sp-60-60", "zap"], accuracy: ["Accuracy", "/practice/?mode=words&words=100&challenge=ac-100-97-20", "crosshair"], stamina: ["Stamina", "/practice/?mode=time&duration=300&challenge=nd-5-30", "hourglass"],
  distance: ["Distance", "/practice/?mode=words&words=50&challenge=ds-50-40", "milestone"], nofix: ["No fixing", "/practice/?mode=words&words=100&challenge=nf-100-95-30", "eraser"], challenges: ["All challenges", "/challenges/", "trophy"],
  post: ["Field Post", "/you/inbox/", "inbox", true, true], dispatches: ["Dispatches", "/you/messages/", "message-square"], assembly: ["The Assembly", "/board/", "landmark"],
  stats: ["Stats", "/stats/", "chart-column"], bests: ["Personal bests", "/stats/#mode-bests", "trophy"], achievements: ["Achievements", "/stats/#achievements-grid", "medal"], ranks: ["Ranks", "/ranks/", "chevrons-up"], shareProgress: ["Share my progress", "/you/progress-link/", "share-2"],
  friends: ["Friends", "/you/friends/", "users", true, true], discover: ["Discover", "/you/friends/discover/", "compass", true, true], together: ["Books together", "/you/books/", "book-open", true, true], publicPage: ["Your public page", "/you/page/", "eye", true, true],
  camps: ["Camps", "/camps/", "tent"], teams: ["Teams", "/teams/", "shield"], classes: ["Classes", "/classes/", "school"], families: ["Families", "/families/", "house"],
  pinned: ["Pinned", "/you/pinned/", "pin"], collections: ["Your collections", "/you/collections/", "layers"], highlights: ["Highlights and notes", "/highlights/", "highlighter"], picture: ["Your picture", "/you/picture/", "image"], workbench: ["Workbench", "/keyboard/", "keyboard"],
  depot: ["Supply Depot", "/you/depot/", "store"], cache: ["Your cache", "/you/cache/", "package"], quarters: ["Your quarters", "/you/quarters/", "house"], trading: ["Trading Post", "/you/trading-post/", "arrow-left-right", true],
};
const g = (label, ...keys) => ({ label, items: keys.map((k) => it[k]) });

/* Second pass (the owner, December 10, 2026): medium, ordered by expected
   use, quick choices, References, Compete prominent with the games last. */
const T = (n) => [String(n), `/practice/?mode=time&duration=${n}`], W = (n) => [String(n), `/practice/?mode=words&words=${n}`];
const RT = (n) => [String(n), `/practice/?ranked=time-${n}`], RW = (n) => [String(n), `/practice/?ranked=words-${n}`];
it.lb60 = ["60 seconds", "/leaderboards/?board=time-60", "trophy"]; it.lb15 = ["15 seconds", "/leaderboards/?board=time-15", "zap"]; it.lbDaily = ["Daily 50 words", "/leaderboards/?board=daily", "sun"]; it.lbAll = ["All leaderboards", "/leaderboards/", "list-ordered"];
it.missions = ["Missions", "/you/missions/", "target"]; it.allGames = ["All games", "/games/", "gamepad-2"];
const V2 = {
  practice: { title: "Start a test", href: "/", starter: [
      { label: "Time", unit: "seconds", chips: [T(15), T(30), T(60), T(120), ["Custom", "/practice/?mode=time"]] },
      { label: "Words", chips: [W(10), W(25), W(50), W(100), ["Custom", "/practice/?mode=words"]] },
      { label: "Quote", chips: [["Short", "/practice/?mode=quote&quote=short"], ["Medium", "/practice/?mode=quote&quote=medium"], ["Long", "/practice/?mode=quote&quote=long"], ["Today's", "/practice/?mode=quote&quote=daily"]] }],
    groups: [g("Ways to type", "texts", "endurance", "dictation", "dialogue"), g("Numbers", "numpad", "math", "numbers"), g("Quizzes", "spelling", "capitals", "chain", "blank")] },
  compete: { title: "Ranked runs", href: "/ranked/", starter: [
      { label: "Today", chips: [["Daily 50 words", "/practice/?ranked=daily"], ["Weekly challenge", "/practice/?ranked=weekly"]] },
      { label: "Time", unit: "seconds", chips: [RT(15), RT(30), RT(60), RT(120)] },
      { label: "Words", chips: [RW(10), RW(25), RW(50), RW(100)] }],
    groups: [g("Leaderboards", "lb60", "lb15", "lbDaily", "lbAll"), g("Head to head", "duels", "leagues", "hour", "rival"), g("Games", "missions", "catch", "race", "allGames")] },
  library: { lead: true, groups: [g("Long reads", "books", "stories", "speeches", "plays"), g("Short reads", "quotes", "poetry", "idioms", "parables"), g("References", "dictionary", "wordlists", "encyclopedia", "facts")] },
  play: { lead: true, groups: [g("Arcade", "catch", "stars", "skyline", "storm"), g("Race and puzzle", "race", "boss", "golf", "ciphers")] },
  learn: { lead: true, starter: [
      { label: "Drills", chips: [["Home", "/practice/?drill=home-row"], ["Top", "/practice/?drill=top-row"], ["Bottom", "/practice/?drill=bottom-row"], ["All", "/drills/"]] },
      { label: "Challenges", chips: [["Sprint", it.sprint[1]], ["Accuracy", it.accuracy[1]], ["Stamina", it.stamina[1]], ["All", "/challenges/"]] }],
    groups: [g("Lessons", "lessons", "training"), g("Weak spots", "adaptive", "letters2")] },
  you: { groups: [g("", "post", "dispatches"), g("Progress", "stats", "bests", "achievements"), g("People", "friends", "camps", "classes", "families"), g("Gear", "quarters", "depot", "cache", "trading")] },
};
const out = {
  practice: {
    lead: { label: "Start typing", href: "/", icon: "play", line: "Time, 30 seconds" },
    all: { label: "Every mode", href: "/modes/" },
    min: [g("", "quote", "texts", "dictation", "endurance")],
    med: [g("Texts", "quote", "texts", "dialogue", "dispatcher"), g("Skills", "dictation", "endurance", "numpad", "math"), g("Quizzes", "capitals", "spelling", "chain", "blank")],
    max: [g("Texts", "quote", "texts", "dialogue", "dispatcher"), g("Skills", "dictation", "endurance", "alphabet", "morse"), g("Numbers", "numpad", "math", "numbers", "pi", "primes", "count", "roman"), g("Quizzes", "capitals", "elements", "periodic", "spelling", "blank"), g("Word puzzles", "chain", "ladder")],
  },
  compete: {
    lead: { label: "Ranked runs", href: "/ranked/", icon: "medal", line: "" },
    all: { label: "All of Compete", href: "/menu/compete/" },
    min: [g("", "duels", "boards", "rival")],
    med: [g("Race", "duels", "leagues", "hour"), g("Standings", "boards", "rating", "improved"), g("Yours", "rival")],
    max: [g("Race", "duels", "leagues", "hour"), g("Standings", "boards", "rating", "improved", "gboards", "eboards"), g("Yours", "rival")],
  },
  library: {
    lead: { label: "Today's picks", href: "/today/", icon: "sun", line: "" },
    all: { label: "All of the Library", href: "/menu/library/" },
    min: [g("", "books", "stories", "quotes", "poetry")],
    med: [g("Long reads", "books", "stories", "speeches", "plays"), g("Short reads", "quotes", "poetry", "idioms", "parables"), g("Look up", "wordlists", "dictionary", "facts", "shelves")],
    max: [g("Long reads", "books", "stories", "speeches", "plays", "letters", "myths"), g("Short reads", "quotes", "lines", "idioms", "proverbs", "parables", "selftalk", "dialogue"), g("Verse", "poetry", "songs", "rhymes", "riddles"), g("Look up", "wordlists", "dictionary", "encyclopedia", "wikipedia", "facts", "recipes"), g("Browse", "shelves", "season")],
  },
  play: {
    lead: { label: "Missions", href: "/you/missions/", icon: "target", line: "" },
    all: { label: "All games", href: "/games/" },
    min: [g("", "catch", "race", "ciphers", "compete")],
    med: [g("Arcade", "catch", "stars", "skyline", "storm"), g("Race and puzzle", "race", "boss", "golf", "ciphers"), { label: "Against people", acc: true, items: [it.compete] }],
    max: [g("Arcade", "catch", "stars", "skyline", "storm"), g("Race and puzzle", "race", "boss", "golf", "ciphers"), { label: "Against people", acc: true, items: [it.duels, it.ranked, it.boards, it.compete] }],
  },
  learn: {
    lead: { label: "Start lessons", href: "/practice/?lesson=81", icon: "graduation-cap", line: "Lesson 1", next: true },
    all: { label: "All of Learn", href: "/menu/learn/" },
    min: [g("", "lessons", "adaptive", "drills", "challenges")],
    med: [g("Lessons", "lessons", "training"), g("Weak spots", "adaptive", "letters2"), g("Drills", "home", "top", "bottom", "drills"), g("Challenges", "sprint", "accuracy", "stamina", "challenges")],
    max: [g("Lessons", "lessons", "training"), g("Weak spots", "adaptive", "letters2"), g("Drills", "home", "top", "bottom", "drills"), g("Challenges", "sprint", "distance", "accuracy", "stamina", "nofix", "challenges")],
  },
  you: {
    min: [g("", "post", "stats", "quarters", "depot")],
    med: [g("", "post", "dispatches"), g("Progress", "stats", "bests", "achievements"), g("People", "friends", "camps", "classes", "families"), g("Gear", "depot", "cache", "quarters", "trading")],
    max: [g("News", "post", "dispatches", "assembly"), g("Progress", "stats", "bests", "achievements", "ranks", "shareProgress"), g("People", "friends", "discover", "together", "publicPage"), g("Together", "camps", "teams", "classes", "families"), g("Yours", "pinned", "collections", "highlights", "picture", "workbench"), g("Gear", "depot", "cache", "quarters", "trading")],
  },
};
for (const k of Object.keys(out)) { out[k].v2 = V2[k].groups; out[k].v2x = V2[k]; }
export default out;
