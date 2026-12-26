import { type SequenceDefinition, type GameOperation } from "fondale";

import { boatRest } from "../scenes/coastal-fortification";

const outcome: readonly GameOperation[] = [
  { type: "set-variable", variable: "boatLanded", value: true },
  {
    type: "set-appearance",
    target: { kind: "scenery", scene: "coastalFortification", scenery: "arrivingBoat" },
    appearance: "landed",
  },
];

export const boatArrival = ({
  scene: "coastalFortification",
  skippable: true,
  skipOutcome: outcome,
  steps: [
    {
      type: "direction",
      directions: [
        {
          type: "animation",
          subject: { kind: "scenery", scenery: "arrivingBoat" },
          animation: "rocking",
        },
        {
          type: "motion",
          subject: { kind: "scenery", scenery: "arrivingBoat" },
          // One swell carries the boat stern-first past the headland.
          path: [
            { x: 405, y: 510 },
            { x: 350, y: 536 },
            { x: 298, y: 566 },
            { x: 252, y: 601 },
            boatRest,
          ],
          duration: 4.8,
        },
        {
          type: "camera",
          mode: "move",
          from: { x: 405, y: 435 },
          to: { x: boatRest.x, y: 562 },
          duration: 4.8,
        },
      ],
    },
    { type: "operations", operations: outcome },
  ],
} satisfies SequenceDefinition);
