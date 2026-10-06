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
   THIRD-PARTY-NOTICES.md for the rule. */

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

export const LAYOUT_FAMILIES = [
  "QWERTY", "National", "Cyrillic", "Dvorak", "Colemak", "Alternative", "Pad",
];

export const REGISTRY = [
  // ---- QWERTY -------------------------------------------------------
  def("qwerty", "QWERTY (US)", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"]),
  def("qwerty-uk", "QWERTY (UK)", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]#", "asdfghjkl;'", "zxcvbnm,./"],
    ["¬!\"£$%^&*()_+", "QWERTYUIOP{}~", "ASDFGHJKL:@", "ZXCVBNM<>?"],
    { intl: ["\\", "|"] }),
  /* "Polish (programmers)" is US QWERTY in its first two layers; every
     Polish letter is on AltGr, which is outside these tables. */
  def("polish", "Polish (programmers)", "QWERTY",
    ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
    null, { note: "Polish letters are on AltGr" }),

  // ---- National -----------------------------------------------------
  def("azerty", "AZERTY (France)", "National",
    ["²&é\"'(-è_çà)=", "azertyuiop^$*", "qsdfghjklmù", "wxcvbn,;:!"],
    ["³1234567890°+", "AZERTYUIOP¨£µ", "QSDFGHJKLM%", "WXCVBN?./§"],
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
  def("czech", "Czech (QWERTZ)", "National",
    [";+ěščřžýáíé=´", "qwertzuiopú)¨", "asdfghjklů§", "yxcvbnm,.-"],
    ["°1234567890%ˇ", "QWERTZUIOP/('", "ASDFGHJKL\"!", "YXCVBNM?:_"],
    { intl: ["\\", "|"], dead: "´ˇ¨" }),
  def("hungarian", "Hungarian (QWERTZ)", "National",
    ["0123456789öüó", "qwertzuiopőúű", "asdfghjkléá", "yxcvbnm,.-"],
    ["§'\"+!%/=()ÖÜÓ", "QWERTZUIOPŐÚŰ", "ASDFGHJKLÉÁ", "YXCVBNM?:_"],
    { intl: ["í", "Í"] }),
  /* Turkish is why the shift layer is written out rather than computed
     with toUpperCase(): the I key gives dotless "ı" and capital "I",
     and a separate key gives dotted "i" and capital "İ". */
  def("turkish-q", "Turkish Q", "National",
    ["\"1234567890*-", "qwertyuıopğü,", "asdfghjklşi", "zxcvbnmöç."],
    ["é!'^+%&/()=?_", "QWERTYUIOPĞÜ;", "ASDFGHJKLŞİ", "ZXCVBNMÖÇ:"],
    { intl: ["<", ">"] }),

  // ---- Cyrillic -----------------------------------------------------
  def("russian", "Russian (ЙЦУКЕН)", "Cyrillic",
    ["ё1234567890-=", "йцукенгшщзхъ\\", "фывапролджэ", "ячсмитьбю."],
    ["Ё!\"№;%:?*()_+", "ЙЦУКЕНГШЩЗХЪ/", "ФЫВАПРОЛДЖЭ", "ЯЧСМИТЬБЮ,"]),
  /* The enhanced Ukrainian arrangement: apostrophe on the top-left key
     and "ґ" beside "ї", so every letter of the alphabet is reachable
     without AltGr. */
  def("ukrainian", "Ukrainian", "Cyrillic",
    ["'1234567890-=", "йцукенгшщзхїґ", "фівапролджє", "ячсмитьбю."],
    ["₴!\"№;%:?*()_+", "ЙЦУКЕНГШЩЗХЇҐ", "ФІВАПРОЛДЖЄ", "ЯЧСМИТЬБЮ,"]),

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
  // The ANSI arrangement: Z moves to the old B position.
  def("colemak-dh", "Colemak-DH", "Colemak",
    ["`1234567890-=", "qwfpbjluy;[]\\", "arstgmneio'", "xcdvzkh,./"]),

  // ---- Alternative --------------------------------------------------
  def("workman", "Workman", "Alternative",
    ["`1234567890-=", "qdrwbjfup;[]\\", "ashtgyneoi'", "zxmcvkl,./"]),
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
  def("gallium", "Gallium", "Alternative",
    ["`1234567890-=", "bldcvjyou,[]\\", "nrtsgphaei/", "xqmwzkf';."]),
  def("sturdy", "Sturdy", "Alternative",
    ["`1234567890-=", "vmlcpxfouj[]\\", "strdy.naei/", "zkqgwbh';,"]),
  def("semimak", "Semimak", "Alternative",
    ["`1234567890-=", "flhvzqwuoy[]\\", "srntkcdeai;", "x'bmjpg,./"]),
];
