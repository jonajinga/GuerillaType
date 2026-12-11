// The proposed map of the wiki: categories, their groups, their articles.
// `accounts: true` marks what only the build with accounts has.
// `from` names the section of today's guide the words come from; "new"
// means the guide has nothing to move there.
const g = (title, articles) => ({ title, articles: articles.map((a) => (typeof a === "string" ? { title: a } : a)) });
const on = (title) => ({ title, accounts: true });

export const CATEGORIES = [
  { title: "Start here", line: "The first ten minutes, and what the site is.", groups: [
    g("First steps", ["Quick start", "Take the tour", "Where to start", "Posture and the keyboard", "Accuracy before speed"]),
    g("About the site", ["Who it is for", "Why it exists", "Free", "Words the site uses"]),
  ] },
  { title: "Typing tests", line: "The test on the first page, from the first key to the results card.", groups: [
    g("Kinds of test", ["Tests and practice", "Time test", "Words test", "Quote test", "Zen", "Tape"]),
    g("Around a test", ["The test bar and Options", "Punctuation and numbers", "Word lists", "Pinned and recent setups", "Restart keys"]),
    g("After a test", ["The results card", "Personal bests", "Practice my mistakes", "Supply drops", "Sharing a run", "Link previews"]),
  ] },
  { title: "Rules and modifiers", line: "How strict a test is, and the twists you can add to it.", groups: [
    g("Rules", ["Rule levels", "Assists", "Difficulty and minimums", "Mistakes", "Runs that set no best"]),
    g("Modifiers", ["Modifiers", "Word modifiers", "View modifiers", "Motion modifiers", "Listening modifiers", "Layout modifiers"]),
  ] },
  { title: "More ways to practice", line: "Every mode beyond the plain test.", groups: [
    g("Guided", ["Adaptive practice", "Letter practice", "Dictation", "911 dispatcher", "Endurance", "Stamina training"]),
    g("Words and sayings", ["Dialogue", "Dictionary", "Proverbs", "Riddles", "Fill in the blank", "Morse code"]),
    g("Numbers", ["Numbers and dates", "Mental math", "Number pad"]),
    g("Quizzes", ["Capitals", "Element symbols", "Spelling bee", "Word chain", "Word ladder"]),
    g("Endless runs", ["Endless runs", "Endless rules", "Pi and the other constants", "Pi Day", on("Endless boards")]),
    g("Texts by kind", ["Correspondence", "Myths", "Recipes", "Encyclopedia mode", "Every mode"]),
  ] },
  { title: "Lessons, drills, and challenges", line: "The course, and the short work around it.", groups: [
    g("Lessons", ["Lessons", "Course stages", "Passing a lesson", "Training", "The hand guide", "Your own lessons"]),
    g("Drills", ["Drills", "Drills made from your typing", "Drills by language"]),
    g("Challenges", ["Challenges", "Challenge ladders", "Today's and this week's challenge", "The month and the year"]),
  ] },
  { title: "Games", line: "Eight games, and why they are here.", groups: [
    g("The games", ["Games", "Catch the Word", "Typing Race", "Boss Battle", "Punctuation Storm", "Star Shooter", "Typing Golf", "Skyline Guard", "Ciphers"]),
    g("Around the games", ["Why games", "Game bests", on("Game boards")]),
  ] },
  { title: "Library and reading", line: "Books and every other text to type or read.", groups: [
    g("Long texts", ["Books", "Short stories", "Speeches", "Plays", "Wikipedia", "The 1911 encyclopedia"]),
    g("Short texts", ["Quotes", "Idioms", "Parables", "Poems", "Songs", "Rhymes and tongue twisters", "Self-talk", "Facts", "First lines and last lines"]),
    g("Finding a text", ["Today's picks", "Shelves", "Authors and sources", "Similar books and recommendations", "How long a text takes", on("The site's book")]),
    g("Reading", ["The reader", "Zen reading", "Highlights and notes", "Read on the practice page", "Restart and skip in a long text"]),
    g("Your own", ["Your texts", "Files you can bring in", "Your word lists", "Tags, pins, and favorites", "Collections", "Completion and reset"]),
  ] },
  { title: "Progress and rewards", line: "What practice earns, and where it shows.", groups: [
    g("Levels and ranks", ["XP and levels", "Ranks", "Service", "The service book", "Streaks", "Daily goal"]),
    g("Missions", ["Missions", "Campaigns and operations", "The season mission", "The mission log"]),
    g("Coins and gear", ["GuerillaCoin", "The pay book", "Supply Depot", "Selling back", "Country flags", "Your cache", "Kits", "Gear you earn", on("Trading Post")]),
    g("Your picture", ["Your picture", "Characters and faces"]),
    g("Quarters", ["Your quarters", "Building the next step", "Arranging a room", "Kinds and styles", "Pets", "Art", "GuerillaTown"]),
    g("Keyboards", ["Keyboards you own", "The workbench", "Keyboard lights"]),
    g("Achievements", ["Achievements", "Achievement families", "Ribbons and medals", on("Achievements together"), on("Season honors")]),
  ] },
  { title: "Stats", line: "Every report on the Stats page, and how to read it.", groups: [
    g("The page", ["Stats", "Time ranges", "Printing your stats", on("Share my progress")]),
    g("Speed and accuracy", ["Speed trend", "Progress over time", "Accuracy", "Errors", "Keys you mix up"]),
    g("Keys", ["Keyboard heatmap", "Slowest keys", "Fingers", "Slowest letter pairs", "Missed words"]),
    g("Runs", ["Personal bests in Stats", "Run detail", "History", "Totals", "Daily activity"]),
    g("Reports", ["Habits", "By kind of typing", "By work", "Library report", "Lesson trends", "Training report", "Endurance report", "Games report", on("People like you")]),
  ] },
  { title: "Settings", line: "Every setting, group by group, each linked to its row.", groups: [
    g("Using Settings", ["Settings", "Find a setting", "Changed settings and Reset", "A link to any setting"]),
    g("The groups", [on("Account settings"), "Profile and data", "Typing test settings", "While you type", "Text and cursor", "After a run", "Look", "Reading settings", "Sound", "Keyboard settings", "Accessibility settings", "Privacy settings"]),
    g("Look and sound", ["Themes", "A theme of your own", "Background pictures", "Typing fonts", "Cursor styles", "Key sounds", "Background sound"]),
    g("Keyboard", ["Keyboard layouts", "Emulate a layout", "The on-screen keyboard", "A physical keyboard on a phone or tablet"]),
    g("The results card", ["Results card layout", "Auto-advance"]),
  ] },
  { title: "Compete and people", accounts: true, line: "Boards, duels, friends, and camps.", groups: [
    g("Your account", ["Accounts", "Signing in", "Passkeys", "Your codename", "Sync between devices", "Signing out and deleting an account"]),
    g("Your public page", ["Your public page", "What others can see", "Notifications", "The inbox"]),
    g("Boards", ["Leaderboards", "Ranked runs", "How ranking works", "Rating", "Weekly leagues", "Weekly hour", "Most improved", "Time typed and skill", "Everyone's totals", "Teams"]),
    g("Duels", ["Duels", "Open duels", "Handicap duels", "Best of three", "A run to beat"]),
    g("Friends", ["Friends", "Finding people", "Invite links", "What friends did", "Study partners and rivals", "Books together"]),
    g("Groups", ["Camps", "Camp races, brackets, and relays", "A shared boss", "Classes", "Families"]),
  ] },
  { title: "Your data and help", line: "Profiles, privacy, devices, and where to ask.", groups: [
    g("Your data", ["Profiles", "Backups", "What a profile holds", "Delete everything", "Privacy", "What is kept in this browser"]),
    g("Devices", ["Phones and tablets", "Offline and installing", "Fullscreen", "Accessibility", "Reduced motion", "High contrast"]),
    g("Finding things", ["Search", "The command line", "Keyboard shortcuts", "Reader keys"]),
    g("Help", ["Contact and suggestions", "The feedback board", on("Ask the guide"), on("Talk with the founder"), "Messages", "Troubleshooting", "Questions and answers"]),
    g("When something is wrong", ["The practice text is blurry", "Paste is blocked", "A run was flagged", "The heatmap shows the wrong keys", "My data disappeared", "The site will not load", "No room left in this browser"]),
  ] },
];
