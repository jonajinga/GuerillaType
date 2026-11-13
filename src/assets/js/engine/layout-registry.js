/* The keyboard-layout registry: what each physical key produces on each
   layout, unshifted and shifted.

   WHY THIS IS KEYED BY PHYSICAL KEY. Until M7b a layout here was four
   strings of characters, good enough to draw a picture. Two things
   need more than a picture:

     - layout emulation (engine/layout-emulation.js) receives a physical
       key -- KeyboardEvent.code, "KeyS" -- and must answer "what does
       Dvorak put there?". That is a lookup BY CODE;
     - finger attribution. A finger belongs to a key, not to a letter:
       on Dvorak "o" lives under the left ring finger (the KeyS cap).
       The old table looked fingers up by character in a QWERTY map, so
       every non-QWERTY layout reported the wrong finger for most keys.

   SHAPE OF AN ENTRY. Each layer is four strings, one per row, in
   physical order:

     row 0  Backquote Digit1 .. Digit0 Minus Equal            13 keys
     row 1  KeyQ .. KeyP BracketLeft BracketRight Backslash   13 keys
     row 2  KeyA .. KeyL Semicolon Quote                      11 keys
     row 3  KeyZ .. KeyM Comma Period Slash                   10 keys

   An ISO board has one more key, IntlBackslash, between left Shift and
   KeyZ; `intl: [base, shift]` carries it and marks the entry as ISO.
   On an ISO board the Backslash key sits at the end of row 2, beside a
   tall Enter, rather than at the end of row 1: the CODE is the same
   (browsers report "Backslash" for both), only the drawing moves, and
   engine/layouts.js does that move.

   DEAD KEYS. `dead` lists the characters that are dead keys on the
   layout (the acute on a Spanish board). The emulator composes them
   with the next letter; the drawings just print them.

   THIRD LAYER. AltGr combinations are not modelled. German "@" (AltGr+Q)
   or Polish "ą" (AltGr+A) are not in these tables, and emulation says
   so in Settings. It is a deliberate limit: the third layer differs
   between operating systems far more than the first two do.

   WHERE THE FACTS COME FROM. Key positions are facts about the layouts.
   They were written out by hand from public descriptions: the layout
   authors' own pages (Dvorak, Colemak, Colemak-DH, Workman, Norman,
   Engram, Graphite, Canary, Gallium, Sturdy, Semimak, Halmak), and the
   national standards as documented on Wikipedia and in the XKB
   documentation. No data file from another project was copied; see
   THIRD-PARTY-NOTICES.md for the rule.

   VERIFIED 2026-10-06, key by key, against two independent references:
   the xkeyboard-config 2.45 release (symbols files, MIT licence) and
   Microsoft's own layout tables (KBDxx, via kbdlayout.info) for every
   national layout and the Dvoraks, and the authors' pages for the
   alternative layouts. THIRD-PARTY-NOTICES.md lists the source per
   layout and scripts/check-layouts.mjs pins each corrected key. Where
   the two references disagree the comment on the entry says which one
   it follows and why. */

const US_SHIFT = {
  "`": "~", "1": "!", "2": "@", "3": "#", "4": "$", "5": "%", "6": "^",
  "7": "&", "8": "*", "9": "(", "0": ")", "-": "_", "=": "+",
  "[": "{", "]": "}", "\\": "|", ";": ":", "'": "\"", ",": "<",
  ".": ">", "/": "?",
};

/* Most alternative layouts move the caps around but keep the US
   pairing of each cap (";" still shifts to ":" wherever it went), so
   their shift layer is derived instead of typed out a second time. */
function usShift(rows) {
  return rows.map((r) => Array.from(r).map((c) => US_SHIFT[c] || c.toUpperCase()).join(""));
}

function def(id, name, family, base, shift, extra) {
  return { id, name, family, base, shift: shift || usShift(base), ...(extra || {}) };
}

/* The Arabic-script and Hebrew layouts wait for right-to-left typing
   (release 29, TODO.md section 00): until then they are written here but
   not offered, and their families are not listed. Empty the set to
   release them. */
export const HELD_LAYOUTS = new Set(["arabic", "persian", "urdu", "hebrew"]);
const HELD_FAMILIES = new Set(["Arabic script", "Hebrew"]);
export const LAYOUT_FAMILIES = [
  "QWERTY", "National", "Cyrillic", "Greek", "Arabic script", "Hebrew", "Dvorak", "Colemak", "Alternative", "Pad",
].filter((f) => !HELD_LAYOUTS.size || !HELD_FAMILIES.has(f));

export const ALL_REGISTRY = [
  // ---- QWERTY -------------------------------------------------------
  def("qwerty", "QWERTY (US)", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"]),
  def("qwerty-uk", "QWERTY (UK)", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]#", "asdfghjkl;'", "zxcvbnm,./"],
    ["¬!\"£$%^&*()_+", "QWERTYUIOP{}~", "ASDFGHJKL:@", "ZXCVBNM<>?"],
    { intl: ["\\", "|"] }),
  /* "Polish (programmers)" is US QWERTY in its first two layers; every
     Polish letter is on AltGr, which is outside these tables. On
     Windows Shift+` is also a dead tilde that spells Polish letters
     (~ then a is ą); it is NOT listed in `dead` because the emulator
     composes accents with Unicode, which would turn ~a into ã. */
  def("polish", "Polish (programmers)", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
    null, { note: "Polish letters are on AltGr" }),

  // ---- National -----------------------------------------------------
  /* Shift+² is the one key the two references disagree on: Windows
     (KBDFR) produces nothing there and xkb's fr(basic) produces "~".
     The registry needs a character on every cap, so it follows xkb; it
     used to say "³", which neither source has (that is the AFNOR
     layout, a different board). */
  def("azerty", "AZERTY (France)", "National",
    ["²&é\"'(-è_çà)=", "azertyuiop^$*", "qsdfghjklmù", "wxcvbn,;:!"],
    ["~1234567890°+", "AZERTYUIOP¨£µ", "QSDFGHJKLM%", "WXCVBN?./§"],
    { intl: ["<", ">"], dead: "^¨" }),
  def("qwertz", "QWERTZ (Germany)", "National",
    ["^1234567890ß´", "qwertzuiopü+#", "asdfghjklöä", "yxcvbnm,.-"],
    ["°!\"§$%&/()=?`", "QWERTZUIOPÜ*'", "ASDFGHJKLÖÄ", "YXCVBNM;:_"],
    { intl: ["<", ">"], dead: "^´`" }),
  def("spanish", "Spanish (Spain)", "National",
    ["º1234567890'¡", "qwertyuiop`+ç", "asdfghjklñ´", "zxcvbnm,.-"],
    ["ª!\"·$%&/()=?¿", "QWERTYUIOP^*Ç", "ASDFGHJKLÑ¨", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "`^´¨" }),
  def("italian", "Italian", "National",
    ["\\1234567890'ì", "qwertyuiopè+ù", "asdfghjklòà", "zxcvbnm,.-"],
    ["|!\"£$%&/()=?^", "QWERTYUIOPé*§", "ASDFGHJKLç°", "ZXCVBNM;:_"],
    { intl: ["<", ">"] }),
  /* ABNT2 has a 13th bottom-row key (IntlRo) carrying "/" and "?".
     It is not drawn, but emulation honours it on a board that has it. */
  def("abnt2", "Portuguese (Brazil ABNT2)", "National",
    ["'1234567890-=", "qwertyuiop´[]", "asdfghjklç~", "zxcvbnm,.;"],
    ["\"!@#$%¨&*()_+", "QWERTYUIOP`{}", "ASDFGHJKLÇ^", "ZXCVBNM<>:"],
    { intl: ["\\", "|"], dead: "´`~^¨", extra: { IntlRo: ["/", "?"] } }),
  def("nordic", "Nordic (Swedish / Finnish)", "National",
    ["§1234567890+´", "qwertyuiopå¨'", "asdfghjklöä", "zxcvbnm,.-"],
    ["½!\"#¤%&/()=?`", "QWERTYUIOPÅ^*", "ASDFGHJKLÖÄ", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "´`¨^" }),
  def("danish", "Danish", "National",
    ["½1234567890+´", "qwertyuiopå¨'", "asdfghjklæø", "zxcvbnm,.-"],
    ["§!\"#¤%&/()=?`", "QWERTYUIOPÅ^*", "ASDFGHJKLÆØ", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "´`¨^" }),
  def("norwegian", "Norwegian", "National",
    ["|1234567890+\\", "qwertyuiopå¨'", "asdfghjkløæ", "zxcvbnm,.-"],
    ["§!\"#¤%&/()=?`", "QWERTYUIOPÅ^*", "ASDFGHJKLØÆ", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "`¨^" }),
  /* The ring (°, Shift+;) is a dead key too: ° then u is ů, as on
     Windows and xkb alike. */
  def("czech", "Czech (QWERTZ)", "National",
    [";+ěščřžýáíé=´", "qwertzuiopú)¨", "asdfghjklů§", "yxcvbnm,.-"],
    ["°1234567890%ˇ", "QWERTZUIOP/('", "ASDFGHJKL\"!", "YXCVBNM?:_"],
    { intl: ["\\", "|"], dead: "´ˇ¨°" }),
  def("hungarian", "Hungarian (QWERTZ)", "National",
    ["0123456789öüó", "qwertzuiopőúű", "asdfghjkléá", "yxcvbnm,.-"],
    ["§'\"+!%/=()ÖÜÓ", "QWERTZUIOPŐÚŰ", "ASDFGHJKLÉÁ", "YXCVBNM?:_"],
    { intl: ["í", "Í"] }),
  /* Turkish is why the shift layer is written out rather than computed
     with toUpperCase(): the I key gives dotless "ı" and capital "I",
     and a separate key gives dotted "i" and capital "İ". */
  /* Shift+3 (^) is a dead key on Windows (KBDTUQ: ^ then a is â, which
     Turkish spelling uses) and a plain character on xkb. The registry
     follows Windows, the far more common host; ^ on its own is dead
     key then Space, as on every other dead key here. */
  def("turkish-q", "Turkish Q", "National",
    ["\"1234567890*-", "qwertyuıopğü,", "asdfghjklşi", "zxcvbnmöç."],
    ["é!'^+%&/()=?_", "QWERTYUIOPĞÜ;", "ASDFGHJKLŞİ", "ZXCVBNMÖÇ:"],
    { intl: ["<", ">"], dead: "^" }),

  // ---- Cyrillic -----------------------------------------------------
  /* Drawn as the 104-key board sold in Russia (backslash at the end of
     the top row). A 102-key board has one more key beside left Shift;
     Windows (KBDRU) puts "\" and "/" on it, so emulation honours it
     through `extra` without changing the drawing. xkb gives that key
     "/" and "|" instead; Windows is the commoner host. */
  def("russian", "Russian (ЙЦУКЕН)", "Cyrillic",
    ["ё1234567890-=", "йцукенгшщзхъ\\", "фывапролджэ", "ячсмитьбю."],
    ["Ё!\"№;%:?*()_+", "ЙЦУКЕНГШЩЗХЪ/", "ФЫВАПРОЛДЖЭ", "ЯЧСМИТЬБЮ,"],
    { extra: { IntlBackslash: ["\\", "/"] } }),
  /* Ukrainian: apostrophe on the top-left key and "ґ" beside "ї", so
     every letter of the alphabet is reachable without AltGr. That is
     xkb's default ua layout key for key, except Shift+' which follows
     Windows "Ukrainian (Enhanced)" (₴; xkb has the modifier letter ʼ).
     Windows Enhanced itself keeps "\" and "/" on the ґ key and puts ґ
     on the 102-key board's extra key, so that key is honoured through
     `extra` for anyone emulating on such a board. */
  def("ukrainian", "Ukrainian", "Cyrillic",
    ["'1234567890-=", "йцукенгшщзхїґ", "фівапролджє", "ячсмитьбю."],
    ["₴!\"№;%:?*()_+", "ЙЦУКЕНГШЩЗХЇҐ", "ФІВАПРОЛДЖЄ", "ЯЧСМИТЬБЮ,"],
    { extra: { IntlBackslash: ["ґ", "Ґ"] } }),

  // ---- Dvorak -------------------------------------------------------
  def("dvorak", "Dvorak", "Dvorak",
    ["`1234567890[]", "',.pyfgcrl/=\\", "aoeuidhtns-", ";qjkxbmwvz"]),
  /* One-handed Dvoraks: the letters crowd toward one side and the
     digits move out of the way. `hand` picks a one-hand finger map. */
  def("dvorak-l", "Dvorak left-hand", "Dvorak",
    ["`[]/pfmlj4321", ";qbyurso.65=\\", "-kcdtheaz87", "'xgvwni,09"],
    null, { hand: "left" }),
  def("dvorak-r", "Dvorak right-hand", "Dvorak",
    ["`1234jlmfp/[]", "56q.orsuyb;=\\", "78zaehtdck-", "90x,inwvg'"],
    null, { hand: "right" }),
  def("dvorak-prog", "Programmer Dvorak", "Dvorak",
    ["$&[{}(=*)+]!#", ";,.pyfgcrl/@\\", "aoeuidhtns-", "'qjkxbmwvz"],
    ["~%7531902468`", ":<>PYFGCRL?^|", "AOEUIDHTNS_", "\"QJKXBMWVZ"]),

  // ---- Colemak ------------------------------------------------------
  def("colemak", "Colemak", "Colemak",
    ["`1234567890-=", "qwfpgjluy;[]\\", "arstdhneio'", "zxcvbkm,./"]),
  /* The ANSI arrangement, which the authors call "Colemak-DH ANSI": Z
     moves to the old B position. On an ISO board the DH authors keep Z
     on the extra key beside left Shift and leave the B key alone; that
     variant is not registered, so the name says which one this is. */
  def("colemak-dh", "Colemak-DH (ANSI)", "Colemak",
    ["`1234567890-=", "qwfpbjluy;[]\\", "arstgmneio'", "xcdvzkh,./"]),

  // ---- Alternative --------------------------------------------------
  /* Workman's licence (github.com/workman-layout/Workman, LICENSE)
     needs no permission to implement the arrangement but asks for a
     credit to its creator with a link back, and reserves the name for
     the unmodified arrangement, which this is. `credit` carries the
     wording the author suggests; settings.njk prints it under the
     layout picker, the one page that presents the layouts. */
  def("workman", "Workman", "Alternative",
    ["`1234567890-=", "qdrwbjfup;[]\\", "ashtgyneoi'", "zxmcvkl,./"],
    null, { credit: { text: "The Workman Keyboard Layout created by OJ Bucao", url: "https://workmanlayout.org" } }),
  def("norman", "Norman", "Alternative",
    ["`1234567890-=", "qwdfkjurl;[]\\", "asetgynioh'", "zxcvbpm,./"]),
  def("halmak", "Halmak", "Alternative",
    ["`1234567890-=", "wlrbz;qudj[]\\", "shnt,.aeoi'", "fmvc/gpxky"]),
  /* Engram and Graphite re-pair their punctuation, so both layers are
     written out. */
  def("engram", "Engram", "Alternative",
    ["[1234567890]/", "byou'\"ldwvz#@", "ciea,.htsnq", "gxjk-?rmfp"],
    ["{|=~+<>^&%*}\\", "BYOU()LDWVZ$`", "CIEA;:HTSNQ", "GXJK_!RMFP"]),
  def("graphite", "Graphite", "Alternative",
    ["`1234567890[]", "bldwz'fouj;=\\", "nrtsgyhaei,", "qxmcvkp.-/"],
    ["~!@#$%^&*(){}", "BLDWZ_FOUJ:+|", "NRTSGYHAEI?", "QXMCVKP>\"<"]),
  def("canary", "Canary", "Alternative",
    ["`1234567890-=", "wlypkzxou;[]\\", "crstbfneia'", "jvdgqmh/,."]),
  /* Gallium "Rowstag", the author's arrangement for row-staggered
     boards (previously called Gallium v2): j f o u on the top row and
     y h a e i on the home row. The first registry had the original
     column-stagger arrangement (j y o u / p h a e i / k f) by mistake. */
  def("gallium", "Gallium", "Alternative",
    ["`1234567890-=", "bldcvjfou,[]\\", "nrtsgyhaei/", "xqmwzkp';."]),
  def("sturdy", "Sturdy", "Alternative",
    ["`1234567890-=", "vmlcpxfouj[]\\", "strdy.naei/", "zkqgwbh';,"]),
  def("semimak", "Semimak", "Alternative",
    ["`1234567890-=", "flhvzqwuoy[]\\", "srntkcdeai;", "x'bmjpg,./"]),

  /* ---- Added 2026-11-09 -------------------------------------------
     Read key by key from xkeyboard-config 2.41 (the xkb-data package,
     MIT licence) through libxkbcommon: the first two levels of each
     layout as compiled for a pc105 board, `xkb` naming the layout and
     variant. Dead keys come from the dead_* keysyms; the Arabic
     lam-alef keys, which xkb writes as presentation forms (U+FEFB and
     the like), are written as the two letters they type, as Windows
     types them. A layout drawn ANSI has no IntlBackslash entry: Arabic,
     Urdu, Lithuanian and Belarusian (like Russian, as sold), and where
     the extra key would repeat a character of its layer (US
     International, Esperanto, Persian, Hebrew, Carpalx).

     New fields:
       blank    keys that type nothing on the layout. Neo and Bone make
                the key beside Enter a modifier (Mod3, the third layer,
                not modelled here).
       deadMap  a dead key whose cap is a plain character: US
                International's ' and " are dead acute and diaeresis,
                and type themselves before a consonant or Space.
       twins    characters this layout puts on two keys on purpose
                (Serbian Cyrillic has ж beside Enter and on Z). */
  def("us-intl", "US International", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
    ["~!@#$%^&*()_+", "QWERTYUIOP{}|", "ASDFGHJKL:\"", "ZXCVBNM<>?"],
    { dead: "`~^'\"", deadMap: {"'": "´", "\"": "¨"}, xkb: "us:intl" }),
  def("canadian-fr", "Canadian French", "QWERTY",
    ["#1234567890-=", "qwertyuiop^¸<", "asdfghjkl;`", "zxcvbnm,.é"],
    ["|!\"/$%?&*()_+", "QWERTYUIOP^¨>", "ASDFGHJKL:`", "ZXCVBNM'.É"],
    { intl: ["«", "»"], dead: "^¸¨`", xkb: "ca" }),
  def("canadian-multi", "Canadian Multilingual", "QWERTY",
    ["/1234567890-=", "qwertyuiop^çà", "asdfghjkl;è", "zxcvbnm,.é"],
    ["\\!@#$%?&*()_+", "QWERTYUIOP¨ÇÀ", "ASDFGHJKL:È", "ZXCVBNM'\"É"],
    { intl: ["ù", "Ù"], dead: "^¨", xkb: "ca:multix" }),
  def("azerty-be", "AZERTY (Belgium)", "National",
    ["²&é\"'(§è!çà)-", "azertyuiop^$µ", "qsdfghjklmù", "wxcvbn,;:="],
    ["³1234567890°_", "AZERTYUIOP¨*£", "QSDFGHJKLM%", "WXCVBN?./+"],
    { intl: ["<", ">"], dead: "^¨", xkb: "be" }),
  def("azerty-afnor", "AZERTY (France, AFNOR)", "National",
    ["@àéèê()‘’«»'^", "azertyuiop-+*", "qsdfghjklm/", "wxcvbn.,:;"],
    ["#1234567890\"¨", "AZERTYUIOP–±½", "QSDFGHJKLM\\", "WXCVBN?!…="],
    { intl: ["<", ">"], dead: "^¨", xkb: "fr:afnor" }),
  def("qwertz-ch", "QWERTZ (Swiss German)", "National",
    ["§1234567890'^", "qwertzuiopü¨$", "asdfghjklöä", "yxcvbnm,.-"],
    ["°+\"*ç%&/()=?`", "QWERTZUIOPè!£", "ASDFGHJKLéà", "YXCVBNM;:_"],
    { intl: ["<", ">"], dead: "^`¨", xkb: "ch" }),
  def("qwertz-ch-fr", "QWERTZ (Swiss French)", "National",
    ["§1234567890'^", "qwertzuiopè¨$", "asdfghjkléà", "yxcvbnm,.-"],
    ["°+\"*ç%&/()=?`", "QWERTZUIOPü!£", "ASDFGHJKLöä", "YXCVBNM;:_"],
    { intl: ["<", ">"], dead: "^`¨", xkb: "ch:fr" }),
  def("portuguese", "Portuguese (Portugal)", "National",
    ["\\1234567890'«", "qwertyuiop+´~", "asdfghjklçº", "zxcvbnm,.-"],
    ["|!\"#$%&/()=?»", "QWERTYUIOP*`^", "ASDFGHJKLÇª", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "´`~^", xkb: "pt" }),
  def("spanish-latam", "Spanish (Latin America)", "National",
    ["|1234567890'¿", "qwertyuiop´+}", "asdfghjklñ{", "zxcvbnm,.-"],
    ["°!\"#$%&/()=?¡", "QWERTYUIOP¨*]", "ASDFGHJKLÑ[", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "´¨", xkb: "latam" }),
  def("icelandic", "Icelandic", "National",
    ["°1234567890ö-", "qwertyuiopð'+", "asdfghjklæ´", "zxcvbnm,.þ"],
    ["¨!\"#$%&/()=Ö_", "QWERTYUIOPÐ?*", "ASDFGHJKLÆ´", "ZXCVBNM;:Þ"],
    { intl: ["<", ">"], dead: "°¨´", xkb: "is" }),
  def("estonian", "Estonian", "National",
    ["ˇ1234567890+´", "qwertyuiopüõ'", "asdfghjklöä", "zxcvbnm,.-"],
    ["~!\"#¤%&/()=?`", "QWERTYUIOPÜÕ*", "ASDFGHJKLÖÄ", "ZXCVBNM;:_"],
    { intl: ["<", ">"], dead: "ˇ~´`", xkb: "ee" }),
  def("lithuanian", "Lithuanian", "National",
    ["`ąčęėįšųū„“-ž", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
    ["~ĄČĘĖĮŠŲŪ()_Ž", "QWERTYUIOP{}|", "ASDFGHJKL:\"", "ZXCVBNM<>?"],
    { xkb: "lt" }),
  def("slovak", "Slovak (QWERTZ)", "National",
    [";+ľščťžýáíé=´", "qwertzuiopúäň", "asdfghjklô§", "yxcvbnm,.-"],
    ["°1234567890%ˇ", "QWERTZUIOP/()", "ASDFGHJKL\"!", "YXCVBNM?:_"],
    { intl: ["\\", "|"], dead: "°´ˇ", xkb: "sk" }),
  def("croatian", "Croatian / Slovenian / Bosnian", "National",
    ["`1234567890'+", "qwertzuiopšđž", "asdfghjklčć", "yxcvbnm,.-"],
    ["~!\"#$%&/()=?*", "QWERTZUIOPŠĐŽ", "ASDFGHJKLČĆ", "YXCVBNM;:_"],
    { intl: ["<", ">"], xkb: "hr" }),
  def("romanian", "Romanian (standard)", "National",
    ["„1234567890-=", "qwertyuiopăîâ", "asdfghjklșț", "zxcvbnm,./"],
    ["”!@#$%^&*()_+", "QWERTYUIOPĂÎÂ", "ASDFGHJKLȘȚ", "ZXCVBNM;:?"],
    { intl: ["\\", "|"], xkb: "ro:std" }),
  def("turkish-f", "Turkish F", "National",
    ["+1234567890/-", "fgğıodrnhpqwx", "uieaütkmlyş", "jövcçzsb.,"],
    ["*!\"^$%&'()=?_", "FGĞIODRNHPQWX", "UİEAÜTKMLYŞ", "JÖVCÇZSB:;"],
    { intl: ["<", ">"], xkb: "tr:f" }),
  def("albanian", "Albanian", "National",
    ["\\1234567890-=", "qwertzuiopç@]", "asdfghjklë[", "yxcvbnm,./"],
    ["|!\"#$%^&*()_+", "QWERTZUIOPÇ'}", "ASDFGHJKLË{", "YXCVBNM;:?"],
    { intl: ["<", ">"], xkb: "al" }),
  def("esperanto", "Esperanto", "National",
    ["`1234567890-=", "ŝĝertŭuiopĵĥ\\", "asdfghjkl;'", "zĉcvbnm,./"],
    ["~!@#$%^&*()_+", "ŜĜERTŬUIOPĴĤ|", "ASDFGHJKL:\"", "ZĈCVBNM<>?"],
    { xkb: "epo" }),
  def("belarusian", "Belarusian", "Cyrillic",
    ["ё1234567890-=", "йцукенгшўзх'\\", "фывапролджэ", "ячсмітьбю."],
    ["Ё!\"№;%:?*()_+", "ЙЦУКЕНГШЎЗХ'/", "ФЫВАПРОЛДЖЭ", "ЯЧСМІТЬБЮ,"],
    { xkb: "by" }),
  def("bulgarian", "Bulgarian (BDS)", "Cyrillic",
    ["(1234567890-.", ",уеишщксдзц;„", "ьяаожгтнвмч", "юйъэфхпрлб"],
    [")!?+\"%=:/–№$€", "ыУЕИШЩКСДЗЦ§“", "ѝЯАОЖГТНВМЧ", "ЮЙЪЭФХПРЛБ"],
    { intl: ["ѝ", "Ѝ"], xkb: "bg" }),
  def("bulgarian-phonetic", "Bulgarian (phonetic)", "Cyrillic",
    ["ч1234567890-=", "явертъуиопшщю", "асдфгхйкл;'", "зьцжбнм,./"],
    ["Ч!@№$%€§*()–+", "ЯВЕРТЪУИОПШЩЮ", "АСДФГХЙКЛ:\"", "ЗѝЦЖБНМ„“?"],
    { intl: ["ѝ", "Ѝ"], xkb: "bg:phonetic" }),
  def("serbian", "Serbian (Cyrillic)", "Cyrillic",
    ["`1234567890'+", "љњертзуиопшђж", "асдфгхјклчћ", "жџцвбнм,.-"],
    ["~!\"#$%&/()=?*", "ЉЊЕРТЗУИОПШЂЖ", "АСДФГХЈКЛЧЋ", "ЖЏЦВБНМ;:_"],
    { intl: ["<", ">"], twins: "жЖ", xkb: "rs" }),
  def("macedonian", "Macedonian", "Cyrillic",
    ["`1234567890-=", "љњертѕуиопшѓж", "асдфгхјклчќ", "зџцвбнм,./"],
    ["~!„“$%^&*()_+", "ЉЊЕРТЅУИОПШЃЖ", "АСДФГХЈКЛЧЌ", "ЗЏЦВБНМ;:?"],
    { intl: ["<", ">"], dead: "`", xkb: "mk" }),
  def("greek", "Greek", "Greek",
    ["`1234567890-=", ";ςερτυθιοπ[]\\", "ασδφγηξκλ´'", "ζχψωβνμ,./"],
    ["~!@#$%^&*()_+", ":ΣΕΡΤΥΘΙΟΠ{}|", "ΑΣΔΦΓΗΞΚΛ¨\"", "ΖΧΨΩΒΝΜ<>?"],
    { intl: ["«", "»"], dead: "´¨", twins: "Σ", xkb: "gr" }),
  def("arabic", "Arabic", "Arabic script",
    ["ذ1234567890-=", "ضصثقفغعهخحجد\\", "شسيبلاتنمكط", ["ئ", "ء", "ؤ", "ر", "لا", "ى", "ة", "و", "ز", "ظ"]],
    ["ّ!@#$%^&*)(_+", ["َ", "ً", "ُ", "ٌ", "لإ", "إ", "`", "÷", "×", "؛", "<", ">", "|"], ["ِ", "ٍ", "]", "[", "لأ", "أ", "ـ", "،", "/", ":", "\""], ["~", "ْ", "}", "{", "لآ", "آ", "'", ",", ".", "؟"]],
    { xkb: "ara" }),
  def("persian", "Persian", "Arabic script",
    ["‍۱۲۳۴۵۶۷۸۹۰-=", "ضصثقفغعهخحجچ\\", "شسیبلاتنمکگ", "ظطزرذدپو./"],
    ["÷!٬٫﷼٪×،*)(ـ+", "ًٌٍَُِّْ][}{|", "ؤئيإأآة»«:؛", "كٓژٰ‌ٔء><؟"],
    { xkb: "ir" }),
  def("urdu", "Urdu (phonetic)", "Arabic script",
    ["ً1234567890-=", "قوعرتےءیہپ][\\", "اسدفگحجکل؛'", "زشچطبنم،۔/"],
    ["~!@#$%^&*)(_+", "ْؤٰڑٹَئِۃُ}{|", "آصڈّغھضخٔ:\"", "ذژثظ.ں٘<>؟"],
    { xkb: "pk" }),
  def("hebrew", "Hebrew", "Hebrew",
    [";1234567890-=", "/'קראטוןםפ][\\", "שדגכעיחלךף,", "זסבהנמצתץ."],
    ["~!@#$%^&*)(_+", "QWERTYUIOP}{|", "ASDFGHJKL:\"", "ZXCVBNM><?"],
    { xkb: "il" }),
  def("dvorak-uk", "Dvorak (UK)", "Dvorak",
    ["`1234567890[]", "',.pyfgcrl/=#", "aoeuidhtns-", ";qjkxbmwvz"],
    ["¬!\"£$%^&*(){}", "@<>PYFGCRL?+~", "AOEUIDHTNS_", ":QJKXBMWVZ"],
    { intl: ["\\", "|"], xkb: "gb:dvorak" }),
  def("dvorak-es", "Dvorak (Spanish)", "Dvorak",
    ["º1234567890'¡", ".,ñpyfgchl`+ç", "aoeuidrtns´", "-qjkxbmwvz"],
    ["ª!\"·$%&/()=?¿", ":;ÑPYFGCHL^*Ç", "AOEUIDRTNS¨", "_QJKXBMWVZ"],
    { intl: ["<", ">"], dead: "`^´¨", xkb: "es:dvorak" }),
  def("svorak", "Svorak (Swedish Dvorak)", "Dvorak",
    ["§1234567890+´", "å,.pyfgcrl'¨<", "aoeuidhtns-", "äqjkxbmwvz"],
    ["½!\"#¤%&/()=?`", "Å;:PYFGCRL*^>", "AOEUIDHTNS_", "ÄQJKXBMWVZ"],
    { intl: ["ö", "Ö"], dead: "´`¨^", xkb: "se:svdvorak" }),
  def("dvorak-no", "Dvorak (Norwegian)", "Dvorak",
    ["|1234567890+\\", "å,.pyfgcrl'¨<", "aoeuidhtns-", "æqjkxbmwvz"],
    ["§!\"#¤%&/()=?`", "Å;:PYFGCRL*^>", "AOEUIDHTNS_", "ÆQJKXBMWVZ"],
    { intl: ["ø", "Ø"], dead: "¨^", xkb: "no:dvorak" }),
  def("colemak-dh-iso", "Colemak-DH (ISO)", "Colemak",
    ["`1234567890-=", "qwfpbjluy;[]#", "arstgmneio'", "xcdv\\kh,./"],
    ["~!@#$%^&*()_+", "QWFPBJLUY:{}~", "ARSTGMNEIO\"", "XCDV|KH<>?"],
    { intl: ["z", "Z"], twins: "~", xkb: "us:colemak_dh_iso" }),
  def("bepo", "BÉPO", "Alternative",
    ["$\"«»()@+-/*=%", "bépoè^vdljzwç", "auie,ctsrnm", "àyx.k'qghf"],
    ["#1234567890°`", "BÉPOÈ!VDLJZWÇ", "AUIE;CTSRNM", "ÀYX:K?QGHF"],
    { intl: ["ê", "Ê"], dead: "^", credit: { text: "The bépo layout, by the bépo project", url: "https://bepo.fr" }, xkb: "fr:bepo" }),
  def("neo", "Neo 2", "Alternative",
    ["^1234567890-`", ["x", "v", "l", "c", "w", "k", "h", "g", "f", "q", "ß", "´", ""], "uiaeosnrtdy", "üöäpzbm,.j"],
    ["ˇ°§ℓ»«$€„“”—¸", ["X", "V", "L", "C", "W", "K", "H", "G", "F", "Q", "ẞ", "~", ""], "UIAEOSNRTDY", "ÜÖÄPZBM–•J"],
    { dead: "^ˇ`¸´~", blank: ["Backslash"], credit: { text: "Neo and Bone, by the Neo project", url: "https://neo-layout.org" }, xkb: "de:neo" }),
  def("bone", "Bone", "Alternative",
    ["^1234567890-`", ["j", "d", "u", "a", "x", "p", "h", "l", "m", "w", "ß", "´", ""], "ctieobnrsgq", "fvüäöyz,.k"],
    ["ˇ°§ℓ»«$€„“”—¸", ["J", "D", "U", "A", "X", "P", "H", "L", "M", "W", "ẞ", "~", ""], "CTIEOBNRSGQ", "FVÜÄÖYZ–•K"],
    { dead: "^ˇ`¸´~", blank: ["Backslash"], xkb: "de:bone" }),
  def("qgmlwy", "Carpalx QGMLWY", "Alternative",
    ["`1234567890-=", "qgmlwyfub;[]\\", "dstnriaeoh'", "zxcvjkp,./"],
    ["~!@#$%^&*()_+", "QGMLWYFUB:{}|", "DSTNRIAEOH\"", "ZXCVJKP<>?"],
    { xkb: "us:carpalx" }),
  def("qgmlwb", "Carpalx QGMLWB", "Alternative",
    ["`1234567890-=", "qgmlwbyuv;[]\\", "dstnriaeoh'", "zxcfjkp,./"],
    ["~!@#$%^&*()_+", "QGMLWBYUV:{}|", "DSTNRIAEOH\"", "ZXCFJKP<>?"],
    { xkb: "us:carpalx-full" }),

];

export const REGISTRY = ALL_REGISTRY.filter((l) => !HELD_LAYOUTS.has(l.id));
