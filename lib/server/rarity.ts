import type { Tier } from "../types";

const WEIGHTS: Record<Tier, number> = { 0: 16, 1: 6, 2: 2.5, 3: 1, 4: 0.3 };
const PRIOR_ANSWERS = 200;

export function liveTiers(
  estimates: Record<string, Tier>,
  counts: Record<string, number>,
): Record<string, Tier> {
  const names = Object.keys(estimates);
  const weight = (name: string) => WEIGHTS[estimates[name]!];
  const totalWeight = names.reduce((sum, name) => sum + weight(name), 0);
  const totalAnswers = names.reduce(
    (sum, name) => sum + (counts[name] ?? 0),
    0,
  );
  const cuts = ([0, 1, 2, 3] as const).map(
    (tier) =>
      Math.sqrt(WEIGHTS[tier] * WEIGHTS[(tier + 1) as Tier]) / totalWeight,
  );

  return Object.fromEntries(
    names.map((name) => {
      const expected = (PRIOR_ANSWERS * weight(name)) / totalWeight;
      const share =
        ((counts[name] ?? 0) + expected) / (totalAnswers + PRIOR_ANSWERS);
      return [name, cuts.filter((cut) => share < cut).length as Tier];
    }),
  );
}
