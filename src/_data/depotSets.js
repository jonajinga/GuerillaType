/* How many things each kind holds, { head: 17, ... } (engine/depot.js, setsOf), for the guide. */
import { setsOf } from "../assets/js/engine/depot.js";

export default Object.fromEntries(setsOf({}).map((s) => [s.id, s.of]));
