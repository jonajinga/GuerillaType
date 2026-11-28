/* Where each character's eye, mouth and cheek sit against the mark's,
   and the seed placeholder: lib/og/depot-art.js's ANCHORS and SEED, alone,
   for lib/og/outfit-core.js. Written by scripts/depot-art.mjs; do not edit
   by hand, scripts/check-depot.mjs fails if this drifts. */

export const SEED = "§";

export const ANCHORS = Object.freeze({"gorilla":{"eye":[0,0,1],"mouth":[0,0,1],"cheek":[0,0,1],"body":[0,0,1]},"female":{"eye":[0,0.5,1],"mouth":[-1.5,-2.5,0.92],"cheek":[-0.75,-1,1],"body":[0,0,1]},"female-tuft":{"eye":[0,0.5,1],"mouth":[-1.5,-2.5,0.92],"cheek":[-0.75,-1,1],"body":[0,0,1]},"orangutan":{"eye":[1,-3.2,1],"mouth":[1,4,0.92],"cheek":[1,0.4,1],"body":[0,0,1]},"orangutan-pads":{"eye":[1,-3.2,1],"mouth":[1,4,0.92],"cheek":[1,0.4,1],"body":[0,0,1]},"chimpanzee":{"eye":[-1.6,-0.4,1],"mouth":[2,7,0.95],"cheek":[0.2,3.3,1],"body":[0,0,1]}});
