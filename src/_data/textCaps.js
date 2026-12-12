/* What an account keeps of your texts, for the sentences that say so (the
   privacy page, the guide). The numbers are the constants the page and the
   account service both hold (sync/keep-marks.js, workers/api/src/sync/
   keep.ts), written with commas, so a sentence never types them a second
   time. */
import { TEXT_MAX_CHARS, ACCOUNT_TEXT_CHARS } from "../assets/js/sync/keep-marks.js";

const nf = new Intl.NumberFormat("en-US");
export default {
  text: nf.format(TEXT_MAX_CHARS),
  account: nf.format(ACCOUNT_TEXT_CHARS),
};
