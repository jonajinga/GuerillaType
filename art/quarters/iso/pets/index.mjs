/* Every pet, every pose, both views. getPose(id, name, view, o) returns { shapes, support }, and the coats are in coats.mjs.
   Poses: sleep (asleep, curled), sit (awake), walkA and walkB (the two walking frames), happy (being petted) and trick.
   View 0 faces the camera and view 1 faces away; the other two views are these two mirrored (mirror() in lib.mjs). */
import { pose as quadPose, QUAD, QUAD_IDS } from "./quad.mjs";
import { parrot, owl } from "./birds.mjs";
import { tortoise, gecko, fish, bat } from "./small.mjs";
export { QUAD };
export const POSES = ["sleep", "sit", "walkA", "walkB", "happy", "trick"];
export const POSE_NAMES = { sleep: "Asleep, curled", sit: "Awake, sitting", walkA: "Walking, frame 1", walkB: "Walking, frame 2", happy: "Happy, being petted", trick: "Trick" };
export const TRICKS = { dog: "Sit up", cat: "Roll over", panther: "Spin", monkey: "Wave a paw", pup: "Roll over", tortoise: "Stretch up", gecko: "Push-up", fish: "Swim a loop", bat: "Spread its wings", parrot: "Perch on a shoulder", owl: "Turn its head right round" };
const OTHERS = { parrot, owl, tortoise, gecko, fish, bat };
/* the tricks the quadrupeds do: the pup waves (the rig's wave), the monkey spins */
export function getPose(id, name, view = 0, o = {}) {
  if (QUAD[id]) return quadPose(id, name, view, o);
  const r = OTHERS[id](name, view, o);
  return { ...r, trick: TRICKS[id] };
}
export const SPECIES = [...QUAD_IDS, ...Object.keys(OTHERS)];
