import type { SequenceDefinition } from "fondale";

export const oilPulley = ({
  scene: "cloister",
  steps: [{
    type: "direction",
    directions: [{
      type: "animation",
      subject: { kind: "scenery", scenery: "pulleySupport" },
      animation: "action",
    }],
  }, {
    type: "line",
    character: "michele",
    text: "Verso l'olio sul supporto della carrucola, senza ancora muovere la corda.",
  }],
} satisfies SequenceDefinition);
