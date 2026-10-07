/* Keyboard layouts for templates (the Settings picker). Derived from the
   registry the engine and the drawings read, so the picker cannot list
   a layout the keyboard code does not know, or miss one it does. */
import { LAYOUT_LIST } from "../assets/js/engine/layouts.js";

export default LAYOUT_LIST.map((l) => ({ ...l, default: l.id === "qwerty" }));
