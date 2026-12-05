/* The coats: a set of natural coats for each pet, each tested to read on both pages (pets-check.mjs). A coat sets
   the colors a pet is drawn with (lib.mjs); the pet's outline ring is ink on the light page and paper on the dark
   page, so the outer edge holds 3:1 on both. The rule is the gorilla's (scene/coats.mjs): a coat does not change
   with the page, only its keyline does. */
import { coat } from "./lib.mjs";

const C = coat;
export const COATS = {
  dog: [C("tan", "Tan", { fur: "#b98856", belly: "#e3d3b0" }), C("charcoal", "Charcoal", { fur: "#37352f", belly: "#4a4640", mark: "#a8702f" }),
    C("cream", "Cream", { fur: "#e3d3b0", belly: "#f4f1ea", nose: "#2b2a28" }), C("patched", "Patched", { fur: "#efe6d2", belly: "#f7f2e6", mark: "#85694f", nose: "#2b2a28" })],
  cat: [C("grey", "Grey tabby", { fur: "#868a8f", belly: "#c9ccd0", mark: "#5a5d61" }), C("ginger", "Ginger", { fur: "#c9772f", belly: "#ecc89a", mark: "#a8541c", nose: "#7a3a2a" }),
    C("tuxedo", "Tuxedo", { fur: "#2b2a28", belly: "#f4f1ea", mark: "#f4f1ea" }), C("cream", "Cream", { fur: "#e3d3b0", belly: "#f4f1ea", mark: "#c9b88a", nose: "#a8604a" })],
  panther: [C("black", "Black", { fur: "#2b2a28", belly: "#3a3836", mark: "#3f3d3a" }), C("tawny", "Tawny", { fur: "#c9a050", belly: "#ecdcb0", mark: "#4a3520" }),
    C("snow", "Snow", { fur: "#d4d2cc", belly: "#f4f1ea", mark: "#6e6d6a", nose: "#7a5a50" })],
  monkey: [C("brown", "Brown", { fur: "#85694f", belly: "#d8b891", mark: "#5e4a36" }), C("russet", "Russet", { fur: "#a8702f", belly: "#e3c9a0", mark: "#7a4e1c" }),
    C("grey", "Grey", { fur: "#868a8f", belly: "#d6c9b4", mark: "#5a5d61" })],
  pup: [C("charcoal", "Charcoal", { fur: "#2b2a28", belly: "#4a4846" }), C("brown", "Brown", { fur: "#6b5238", belly: "#8a7258" }), C("silver", "Silver", { fur: "#868a8f", belly: "#a9acb0" })],
  tortoise: [C("olive", "Olive", { fur: "#a39b74", wing: "#717a40", belly: "#c9c29a", mark: "#4f5a2a", nose: "#2b2a28" }), C("brown", "Brown", { fur: "#a89a7a", wing: "#85694f", belly: "#cdbf9e", mark: "#4d3a28", nose: "#2b2a28" }),
    C("golden", "Golden", { fur: "#c9b88a", wing: "#a8702f", belly: "#e3d3b0", mark: "#5a3a1a", nose: "#2b2a28" })],
  gecko: [C("leopard", "Leopard", { fur: "#d9b86a", belly: "#f1e4bd", mark: "#5a4630", nose: "#5a4630" }), C("green", "Green", { fur: "#6b8f4e", belly: "#b9cf8f", mark: "#3f5a2e" }),
    C("slate", "Slate", { fur: "#868a8f", belly: "#c9ccd0", mark: "#4d5155" })],
  fish: [C("gold", "Gold", { fur: "#d9762c", belly: "#f1c36a", wing: "#c24f1c", mark: "#b03a14" }), C("silver", "Silver", { fur: "#9fb3c0", belly: "#e3ebf0", wing: "#6f8fa8", mark: "#4f6a80" }),
    C("calico", "Calico", { fur: "#f1ead8", belly: "#fbf6ea", wing: "#d9762c", mark: "#2b2a28", nose: "#2b2a28" })],
  bat: [C("brown", "Brown", { fur: "#7a5a3c", belly: "#a98866", wing: "#5a4430", mark: "#3a2a1c" }), C("grey", "Grey", { fur: "#8a8a86", belly: "#bdbdb6", wing: "#5c5c58", mark: "#3a3a38" }),
    C("black", "Black", { fur: "#2b2a28", belly: "#4a4846", wing: "#3a3836", mark: "#6b5a50" })],
  parrot: [C("scarlet", "Scarlet", { fur: "#c8372d", belly: "#e9dfc6", wing: "#2f6fd0", mark: "#f0cd4a", nose: "#d9d1bc" }), C("green", "Green", { fur: "#4f9a4a", belly: "#9fcf6a", wing: "#2d6a9a", mark: "#f0cd4a", nose: "#d9d1bc" }),
    C("grey", "Grey", { fur: "#868a8f", belly: "#b8bbbf", wing: "#6a6e73", mark: "#c8372d", nose: "#2b2a28" })],
  owl: [C("barn", "Barn", { fur: "#c9a56a", belly: "#f1ead8", wing: "#a8702f", mark: "#6e4a1c", nose: "#8a5a1c" }), C("grey", "Grey", { fur: "#868a8f", belly: "#d8d4cc", wing: "#5e6166", mark: "#3f4144", nose: "#7a5a22" }),
    C("snowy", "Snowy", { fur: "#efe9dc", belly: "#fbf7ee", wing: "#cfc7b4", mark: "#5a4a3a", nose: "#2b2a28" })],
};
/* the five Standard pets, the first-pet choice, in the order of the plans (answer 3), and the others by how they come */
export const STANDARD = ["dog", "cat", "tortoise", "gecko", "fish"];
export const PET_NAMES = { dog: "Dog", cat: "Cat", tortoise: "Tortoise", gecko: "Gecko", fish: "Fish", monkey: "Monkey", bat: "Bat", parrot: "Parrot", owl: "Owl", panther: "Panther", pup: "Gorilla pup" };
export const HOW = { dog: "Standard", cat: "Standard", tortoise: "Standard", gecko: "Standard", fish: "Standard", monkey: "Bought", bat: "Bought", parrot: "Bought", owl: "Earned", panther: "Earned", pup: "Earned" };
export const PETS = Object.keys(PET_NAMES);
