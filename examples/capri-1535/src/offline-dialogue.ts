import type { DialogueProvider } from "fondale";

// The offline preview can select only from the candidates supplied by Fondale.
// Disclosure, cover stories and game operations remain under engine control.
const ignored = new Set([
  "come", "cosa", "dove", "della", "delle", "quale", "perché", "sono", "questo", "quella", "dello",
]);

function tokens(text: string) {
  return (text.toLowerCase().match(/[a-zàèìòù]{4,}/g) ?? []).filter(word => !ignored.has(word));
}

function match<T extends { proposition: string }>(question: string, choices: readonly T[]) {
  const words = new Set(tokens(question));
  return choices.map(item => ({
    item,
    score: tokens(item.proposition).filter(word => words.has(word)).length,
  })).filter(hit => hit.score > 0).sort((a, b) => b.score - a.score)[0]?.item;
}

export const offlineDialogue: DialogueProvider = {
  async interpret({ playerInput, candidates }) {
    const fact = match(playerInput, candidates);
    return fact ? { factId: fact.id } : { factId: null, reason: "no-relevant-fact" };
  },
  async verbalize({ strategy, fact, claim }) {
    if (strategy === "answer" && fact) return fact.proposition;
    if (strategy === "cover-story" && claim) return claim.proposition;
    return strategy === "clarify"
      ? "Di che parli? Prova a chiedermi qualcosa di più preciso."
      : "Meglio lasciar perdere, per ora.";
  },
  async reflect({ playerInput, facts, testimonies }) {
    const summary = match(playerInput, facts)?.proposition
      ?? facts.slice(-2).map(fact => fact.proposition).join(" ");
    const memory = testimonies.at(-1);
    return {
      summary: (summary || "Devo ancora capire cosa succede qui.")
        + (memory ? " Mi hanno detto che " + memory.claim.proposition : ""),
    };
  },
  async reset() {},
};
