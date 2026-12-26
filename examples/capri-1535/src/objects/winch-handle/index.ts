import { type NounDefinition, type ObjectDefinition } from "fondale";

import { motion, still } from "../../motion";
import turnUrl from "./turn.webp";
import inventoryUrl from "./inventory.png";
import sceneUrl from "./scene.png";

const turn = motion(turnUrl, 284, 320, 5, 24, 16);
const blank = still(motion(turnUrl, 284, 320, 5, 25, 16), 24);
export const winchHandle = ({
  initialScene: "cloister",
  initialGroundPoint: { x: 1125, y: 520 },
  initialAppearance: "mounted",
  appearances: {
    // The well already paints the mounted handle until the mechanism releases it.
    mounted: {
      animations: { idle: blank },
      roles: { default: "idle" },
      visualAnchor: { x: 195, y: 72 },
    },
    loose: {
      animations: {
        idle: {
          sheet: { image: sceneUrl, frames: [{ x: 0, y: 0, width: 28, height: 30 }] },
          timing: { framesPerSecond: 1, loop: true },
        },
      },
      roles: { default: "idle" },
      visualAnchor: { x: 14, y: 30 },
    },
    installed: {
      animations: { idle: still(turn, 23), turn },
      roles: { default: "idle" },
      // Preserve the installed object's baseline, with the socket at (1765, 411).
      visualAnchor: { x: 72, y: 311 },
    },
  },
  inventoryAppearance: inventoryUrl,
  noun: ({
    labels: [
      { text: "Manovella liberata", when: { variable: "wellFreed", equals: true } },
      { text: "Manovella" },
    ],
    preferredVerbs: [{ verb: "pick-up" }],
    secondaryVerbs: [{ verb: "look-at" }],
    cases: [
      {
        verb: "pick-up",
        response: { text: "Prendo la manovella liberata dal pozzo. Ora può tornare all'argano." },
        operations: [{ type: "collect-target-object" }],
      },
      {
        verb: "look-at",
        response: { text: "La manovella che manca all'argano del porto." },
      },
    ],
  } satisfies NounDefinition),
} satisfies ObjectDefinition);
