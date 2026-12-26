import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, frameAt, perspective, sheetOf } from "./catalog.mjs";

const frames = [24, 0, 12].map(x => ({ x, y: 6, width: 12, height: 15 }));
const sheet = { image: "tiles.png", frames };
const pose = { sheets: { right: sheet, left: { ...sheet, image: "left.png" } }, timing: { framesPerSecond: 4 } };
const animation = { sheet, timing: { framesPerSecond: 6, loop: true } };
const entity = {
  initialAppearance: "summer",
  appearances: {
    summer: { animations: { wave: pose }, roles: { default: "wave" } },
    winter: { animations: { blink: pose }, roles: { default: "blink" } },
  },
};

test("discover all appearances and facings without assuming names or strip order", () => {
  const { personaggi, oggetti } = catalog({characters: { guest: entity }});
  assert.deepEqual(oggetti, []);
  const [wave, blink] = personaggi[0].clips;
  assert.equal(wave.defaultRole, true);
  assert.equal(blink.defaultRole, false);
  assert.equal(sheetOf(wave, "left").image, "left.png");
  assert.equal(frameAt(wave, 0.25, "right").x, 0);
  assert.equal(frameAt(wave, 9, "right").x, 12);
});

test("use project timing, background dimensions and perspective", () => {
  const scene = { background: "hill.png", size: { width: 512, height: 256 },
    perspectiveScale: [{y: 50, scale: .5}, {y: 150, scale: 1}] };
  const { scenari } = catalog({ scenes: { hill: scene } });
  assert.equal(frameAt(scenari[0].clips[0], 0).width, 512);
  assert.equal(frameAt({ animation }, .5).x, 24);
  assert.equal(perspective(scene, 100), .75);
});

test("resolve the location of a placed appearance", async () => {
  const { placement } = await import("./catalog.mjs");
  const op = { type: "place-object", scene: "shore", object: "bell", appearance: "hung" };
  const game = { sequences: { install: { steps: [{ operations: [op] }] } } };
  assert.equal(placement(game, "bell", "hung"), op);
  assert.equal(placement(game, "bell", "packed"), undefined);
});
