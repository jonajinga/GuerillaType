/* The word lists Typing Race draws its texts from, by language: the same files
   the pages fetch, so that a race's text can be drawn again from its ticket
   (games/word-pool.js, raceText). A language written right to left plays in
   English (games/words.js), and has none here. */
import { BLOCKED_BY_LANG } from "../../../../src/assets/js/engine/wordfilter-langs.js";
import { cleanWords } from "../../../../src/assets/js/games/word-pool.js";
import AZ_ from "../../../../src/data/words/az-1k.json";
import BE_ from "../../../../src/data/words/be-1k.json";
import BG_ from "../../../../src/data/words/bg-1k.json";
import BS_ from "../../../../src/data/words/bs-1k.json";
import CA_ from "../../../../src/data/words/ca-1k.json";
import CS_ from "../../../../src/data/words/cs-1k.json";
import DA_ from "../../../../src/data/words/da-1k.json";
import DE_ from "../../../../src/data/words/de-1k.json";
import EL_ from "../../../../src/data/words/el-1k.json";
import EN_ from "../../../../src/data/words/en-1k.json";
import EO_ from "../../../../src/data/words/eo-1k.json";
import ES_ from "../../../../src/data/words/es-1k.json";
import ET_ from "../../../../src/data/words/et-1k.json";
import EU_ from "../../../../src/data/words/eu-1k.json";
import FI_ from "../../../../src/data/words/fi-1k.json";
import FR_ from "../../../../src/data/words/fr-1k.json";
import GL_ from "../../../../src/data/words/gl-1k.json";
import HR_ from "../../../../src/data/words/hr-1k.json";
import HU_ from "../../../../src/data/words/hu-1k.json";
import ID_ from "../../../../src/data/words/id-1k.json";
import IS_ from "../../../../src/data/words/is-1k.json";
import IT_ from "../../../../src/data/words/it-1k.json";
import LA_ from "../../../../src/data/words/la-1k.json";
import LT_ from "../../../../src/data/words/lt-1k.json";
import LV_ from "../../../../src/data/words/lv-1k.json";
import MK_ from "../../../../src/data/words/mk-1k.json";
import MS_ from "../../../../src/data/words/ms-1k.json";
import NL_ from "../../../../src/data/words/nl-1k.json";
import NN_ from "../../../../src/data/words/nn-1k.json";
import NO_ from "../../../../src/data/words/no-1k.json";
import OC_ from "../../../../src/data/words/oc-1k.json";
import PL_ from "../../../../src/data/words/pl-1k.json";
import PT_ from "../../../../src/data/words/pt-1k.json";
import RO_ from "../../../../src/data/words/ro-1k.json";
import RU_ from "../../../../src/data/words/ru-1k.json";
import SK_ from "../../../../src/data/words/sk-1k.json";
import SL_ from "../../../../src/data/words/sl-1k.json";
import SQ_ from "../../../../src/data/words/sq-1k.json";
import SR_ from "../../../../src/data/words/sr-1k.json";
import SV_ from "../../../../src/data/words/sv-1k.json";
import SW_ from "../../../../src/data/words/sw-1k.json";
import TL_ from "../../../../src/data/words/tl-1k.json";
import TR_ from "../../../../src/data/words/tr-1k.json";
import UK_ from "../../../../src/data/words/uk-1k.json";
import VI_ from "../../../../src/data/words/vi-1k.json";

const LISTS: Record<string, unknown> = {
  az: AZ_,
  be: BE_,
  bg: BG_,
  bs: BS_,
  ca: CA_,
  cs: CS_,
  da: DA_,
  de: DE_,
  el: EL_,
  en: EN_,
  eo: EO_,
  es: ES_,
  et: ET_,
  eu: EU_,
  fi: FI_,
  fr: FR_,
  gl: GL_,
  hr: HR_,
  hu: HU_,
  id: ID_,
  is: IS_,
  it: IT_,
  la: LA_,
  lt: LT_,
  lv: LV_,
  mk: MK_,
  ms: MS_,
  nl: NL_,
  nn: NN_,
  no: NO_,
  oc: OC_,
  pl: PL_,
  pt: PT_,
  ro: RO_,
  ru: RU_,
  sk: SK_,
  sl: SL_,
  sq: SQ_,
  sr: SR_,
  sv: SV_,
  sw: SW_,
  tl: TL_,
  tr: TR_,
  uk: UK_,
  vi: VI_,
};
const clean = new Map<string, string[]>();
/* A language's clean words, made the first time a race in it is checked. */
export function raceWords(lang: string): string[] | null {
  if (!Object.prototype.hasOwnProperty.call(LISTS, lang)) return null;
  if (!clean.has(lang)) {
    const raw = LISTS[lang] as { words?: string[] } | string[];
    clean.set(lang, cleanWords(Array.isArray(raw) ? raw : raw.words ?? [], { lang, other: (BLOCKED_BY_LANG as Record<string, Set<string>>)[lang] ?? null }));
  }
  return clean.get(lang)!;
}
