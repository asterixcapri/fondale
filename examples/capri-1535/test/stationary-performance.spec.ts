import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { project } from "../src/game";

const { raffaele, brotherElia, woundedSailor } = project.characters;

for (const [directory, appearance, width, height] of [
  ["raffaele", raffaele.appearances.working, 96, 288],
  ["brother-elia", brotherElia.appearances.welcoming, 256, 256],
  ["wounded-sailor", woundedSailor.appearances.wounded, 166, 166],
] as const) {
  test(`${directory} shares one stationary view and switches sheets for speech`, () => {
    expect(appearance.roles).toEqual({ default: "idle", speaking: "speaking" });
    for (const [role, file, count] of [
      ["idle", "idle-loop.png", 32],
      ["speaking", "speaking.png", 24],
    ] as const) {
      const { sheets, timing } = appearance.animations[role];
      expect(timing).toEqual({ framesPerSecond: 8, loop: true });
      // Read the PNG header independently of the declared frame grid.
      const png = readFileSync(new URL(`../src/characters/${directory}/${file}`, import.meta.url));
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width * count, height]);
      for (const sheet of Object.values(sheets)) {
        expect(sheet.image).toContain(file);
        expect(sheet.frames).toHaveLength(count);
        expect(sheet.frames.at(-1)).toMatchObject({ x: (count - 1) * width, y: 0, width, height });
      }
    }
  });
}

test("the sailor stops speaking when unconscious and stays still in the finale", () => {
  for (const { roles, animations } of [
    woundedSailor.appearances.unconscious, woundedSailor.appearances.dead,
  ]) {
    expect(roles).toEqual({ default: "idle" });
    expect(animations.idle.sheets.left.frames).toHaveLength(1);
  }
});
