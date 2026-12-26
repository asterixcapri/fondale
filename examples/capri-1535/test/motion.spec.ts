import { expect, test } from "vitest";
import { project } from "../src/game";
import { startExampleAt } from "./support";

test.each([
  ["harbour", "initialQuay", "gozzo"],
  ["coastalFortification", "atLookout", "arrivingBoat"],
  ["driftingBoat", "fromFortification", "mastAndCutRigging"],
])("the %s ambient layer advances without moving the player", (scene, entrance, scenery) => {
  const session = startExampleAt(scene, entrance);
  const subject = { kind: "scenery" as const, scenery };
  const first = session.animation(subject)!;
  const position = session.snapshot().characters.michele!.groundPoint;
  expect(first.loop).toBe(true);
  session.steps(20);
  expect(session.animation(subject)!.frameIndex).not.toBe(first.frameIndex);
  expect(session.snapshot().characters.michele!.groundPoint).toEqual(position);
});

test("the consumed flask and pulley use the same pouring animation", () => {
  const held = project.objects.oilFlask.appearances.inUse;
  const support = project.scenes.cloister.scenery.pulleySupport.appearances.default;
  expect(support.animations.action).toBe(held.animations.action);
  expect(support.animations.action.sheet.frames.length).toBeGreaterThan(1);
  expect(support.animations.action.timing.loop).toBe(false);
});
