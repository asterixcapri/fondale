import { type NounDefinition, type ObjectDefinition } from "fondale";

import { motion, still } from "../../motion";
import inventoryUrl from "./inventory.png";
import actionUrl from "./action.webp";

const landing = motion(actionUrl, 128, 96, 7, 22, 24);
// Lift from rest into the existing landing motion without a jump at the handoff.
const settle = {
  sheet: { image: actionUrl, frames: [
    ...landing.sheet.frames.slice(1, 13).reverse(),
    ...landing.sheet.frames,
  ] },
  timing: { framesPerSecond: 34 },
};

/**
 * The sailor's parting Object. It lies clutched near his hand until the
 * encounter hands it to Michele and unties it in the same beat. What it held
 * is presented as a Detail View, so the Object never returns to the deck and
 * carries the one Appearance the Scene ever draws.
 */
export const oilskinBundle = ({
  initialScene: "driftingBoat",
  initialGroundPoint: { x: 950, y: 596 },
  initialAppearance: "wrapped",
  appearances: {
    wrapped: {
      animations: { idle: still(landing, 21), settle },
      roles: { default: "idle" },
      visualAnchor: { x: 64, y: 80 },
    },
  },
  inventoryAppearance: inventoryUrl,
  noun: ({
    labels: [
      { text: "Fagotto di tela cerata", when: { variable: "bundleOpened", equals: false } },
      { text: "Fagotto aperto" },
    ],
    preferredVerbs: [{ verb: "look-at" }],
    secondaryVerbs: [
      { verb: "open", when: { variable: "bundleOpened", equals: false } },
      { verb: "look-at" },
    ],
    cases: [
      {
        // Until the sailor gives it away the bundle is his, and the encounter
        // is the only thing that opens it.
        verb: "open",
        when: { variable: "bundleOpened", equals: false },
        response: { text: "Lo tiene stretto. Non è mio da aprire." },
      },
      {
        verb: "open",
        response: { text: "È già aperto: il sigillo e il frammento sono lì dentro." },
      },
      {
        verb: "look-at",
        when: { variable: "bundleOpened", equals: false },
        response: {
          text: "È legato con spago cerato. Il marinaio lo stringeva come un debito.",
        },
      },
      {
        verb: "look-at",
        response: {
          text: "Un sigillo spezzato e un frammento di registro: una nave che non è mai tornata.",
        },
      },
      {
        verb: "use",
        response: { text: "Non c'è altro da aprire né da usare." },
      },
      {
        verb: "give",
        response: { text: "Questo fagotto non si cede: appartiene alla storia di mio padre." },
      },
    ],
  } satisfies NounDefinition),
} satisfies ObjectDefinition);
