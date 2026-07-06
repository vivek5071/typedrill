// Fisher-Yates shuffle. Interleaving needs the items mixed so consecutive
// questions test different concepts. rng is injectable for deterministic tests.
export function shuffleItems<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export type DrillResult = {
  conceptId: string;
  passed: boolean;
};

export function summarizeDrill(results: DrillResult[]): {
  correct: number;
  total: number;
  conceptsToRevisit: string[];
} {
  const missed = results.filter((result) => !result.passed);
  return {
    correct: results.length - missed.length,
    total: results.length,
    conceptsToRevisit: [...new Set(missed.map((result) => result.conceptId))],
  };
}
