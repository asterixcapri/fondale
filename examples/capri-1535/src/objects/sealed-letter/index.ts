import { type NounDefinition, type ObjectDefinition } from "fondale";

import { gesture } from "../../motion";
import actionUrl from "./action.webp";
import inventoryUrl from "./inventory.png";

const passLetter = gesture(actionUrl, 22, 20);

export const sealedLetter = ({
  // Keep the sealed letter in front of the actors during Raffaele's handoff.
  initialScene: "harbour",
  initialGroundPoint: { x: 1048, y: 552 },
  initialAppearance: "sealed",
  appearances: {
    sealed: {
      ...passLetter,
      visualAnchor: { x: 64, y: 94 },
    },
  },
  inventoryAppearance: inventoryUrl,
  noun: ({
    labels: [{ text: "Lettera sigillata" }],
    preferredVerbs: [{ verb: "look-at" }],
    cases: [{
      verb: "look-at",
      response: { text: "La ceralacca è intatta. È destinata a Frate Elia." },
    }, {
      verb: "use",
      response: { text: "Non devo rompere il sigillo né perdere la lettera." },
    }],
  } satisfies NounDefinition),
} satisfies ObjectDefinition);
