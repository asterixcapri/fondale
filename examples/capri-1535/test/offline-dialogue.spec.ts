import { expect, it } from "vitest";
import { offlineDialogue } from "../src/offline-dialogue";

const context = { turnId: "preview", signal: new AbortController().signal };
const request = {
  narrativeContext: "Capri",
  playerInput: "Dov'è la manovella?",
  speaker: "michele",
  listener: "raffaele",
};
const fact = { id: "handle", proposition: "La manovella è al pozzo." };

it("matches only the facts supplied for this conversation", async () => {
  expect(await offlineDialogue.interpret({ ...request, candidates: [fact] }, context))
    .toEqual({ factId: fact.id });
  expect(await offlineDialogue.interpret({ ...request, candidates: [] }, context))
    .toEqual({ factId: null, reason: "no-relevant-fact" });
});

it("respects the engine's disclosure strategy", async () => {
  const turn = { ...request, fact, profile: {} };
  expect(await offlineDialogue.verbalize({ ...turn, strategy: "answer" }, context))
    .toBe(fact.proposition);
  expect(await offlineDialogue.verbalize({ ...turn, strategy: "withhold" }, context))
    .not.toContain(fact.proposition);
});
