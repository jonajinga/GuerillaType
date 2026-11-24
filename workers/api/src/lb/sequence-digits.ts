/* Written by scripts/build-digits.mjs: do not edit by hand. The digits
   of the endless runs after the point, the same files the run page
   loads (src/data/digits/), so a run is checked against what was shown. */
import pi_00 from "../../../../src/data/digits/pi-00.json";
import pi_01 from "../../../../src/data/digits/pi-01.json";
import pi_02 from "../../../../src/data/digits/pi-02.json";
import pi_03 from "../../../../src/data/digits/pi-03.json";
import pi_04 from "../../../../src/data/digits/pi-04.json";
import pi_05 from "../../../../src/data/digits/pi-05.json";
import pi_06 from "../../../../src/data/digits/pi-06.json";
import pi_07 from "../../../../src/data/digits/pi-07.json";
import pi_08 from "../../../../src/data/digits/pi-08.json";
import pi_09 from "../../../../src/data/digits/pi-09.json";
import e_00 from "../../../../src/data/digits/e-00.json";
import e_01 from "../../../../src/data/digits/e-01.json";
import e_02 from "../../../../src/data/digits/e-02.json";
import e_03 from "../../../../src/data/digits/e-03.json";
import e_04 from "../../../../src/data/digits/e-04.json";
import e_05 from "../../../../src/data/digits/e-05.json";
import e_06 from "../../../../src/data/digits/e-06.json";
import e_07 from "../../../../src/data/digits/e-07.json";
import e_08 from "../../../../src/data/digits/e-08.json";
import e_09 from "../../../../src/data/digits/e-09.json";
import phi_00 from "../../../../src/data/digits/phi-00.json";
import phi_01 from "../../../../src/data/digits/phi-01.json";
import phi_02 from "../../../../src/data/digits/phi-02.json";
import phi_03 from "../../../../src/data/digits/phi-03.json";
import phi_04 from "../../../../src/data/digits/phi-04.json";
import phi_05 from "../../../../src/data/digits/phi-05.json";
import phi_06 from "../../../../src/data/digits/phi-06.json";
import phi_07 from "../../../../src/data/digits/phi-07.json";
import phi_08 from "../../../../src/data/digits/phi-08.json";
import phi_09 from "../../../../src/data/digits/phi-09.json";
import sqrt2_00 from "../../../../src/data/digits/sqrt2-00.json";
import sqrt2_01 from "../../../../src/data/digits/sqrt2-01.json";
import sqrt2_02 from "../../../../src/data/digits/sqrt2-02.json";
import sqrt2_03 from "../../../../src/data/digits/sqrt2-03.json";
import sqrt2_04 from "../../../../src/data/digits/sqrt2-04.json";
import sqrt2_05 from "../../../../src/data/digits/sqrt2-05.json";
import sqrt2_06 from "../../../../src/data/digits/sqrt2-06.json";
import sqrt2_07 from "../../../../src/data/digits/sqrt2-07.json";
import sqrt2_08 from "../../../../src/data/digits/sqrt2-08.json";
import sqrt2_09 from "../../../../src/data/digits/sqrt2-09.json";

export const SEQUENCE_DIGITS: Record<string, string> = {
  pi: [pi_00, pi_01, pi_02, pi_03, pi_04, pi_05, pi_06, pi_07, pi_08, pi_09].map((c) => c.digits).join(""),
  e: [e_00, e_01, e_02, e_03, e_04, e_05, e_06, e_07, e_08, e_09].map((c) => c.digits).join(""),
  phi: [phi_00, phi_01, phi_02, phi_03, phi_04, phi_05, phi_06, phi_07, phi_08, phi_09].map((c) => c.digits).join(""),
  sqrt2: [sqrt2_00, sqrt2_01, sqrt2_02, sqrt2_03, sqrt2_04, sqrt2_05, sqrt2_06, sqrt2_07, sqrt2_08, sqrt2_09].map((c) => c.digits).join(""),
};
