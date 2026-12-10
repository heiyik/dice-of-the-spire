import type { Tier } from './types';

export type RewardSource = 'normal' | 'shop' | 'elite' | 'boss';

export const TIER_WEIGHTS_BY_ACT_AND_SOURCE: Record<1 | 2 | 3, Record<RewardSource, Record<Tier, number>>> = {
  1: {
    normal: { 1: 720, 2: 240, 3: 35, 4: 5 },
    shop: { 1: 720, 2: 240, 3: 35, 4: 5 },
    elite: { 1: 0, 2: 760, 3: 210, 4: 30 },
    boss: { 1: 0, 2: 640, 3: 300, 4: 60 },
  },
  2: {
    normal: { 1: 560, 2: 350, 3: 75, 4: 15 },
    shop: { 1: 560, 2: 350, 3: 75, 4: 15 },
    elite: { 1: 0, 2: 650, 3: 280, 4: 70 },
    boss: { 1: 0, 2: 520, 3: 360, 4: 120 },
  },
  3: {
    normal: { 1: 420, 2: 420, 3: 125, 4: 35 },
    shop: { 1: 420, 2: 420, 3: 125, 4: 35 },
    elite: { 1: 0, 2: 540, 3: 350, 4: 110 },
    boss: { 1: 0, 2: 400, 3: 420, 4: 180 },
  },
};

export const CONSUMABLE_PRICE_BY_TIER: Record<Tier, number> = {
  1: 20,
  2: 35,
  3: 55,
  4: 80,
};

export const EQUIPMENT_PRICE_BY_TIER: Record<Tier, number> = {
  1: 45,
  2: 75,
  3: 110,
  4: 150,
};

export function rollTier(act: 1 | 2 | 3, source: RewardSource, rng: () => number = Math.random): Tier {
  const weights = TIER_WEIGHTS_BY_ACT_AND_SOURCE[act][source];
  const total = weights[1] + weights[2] + weights[3] + weights[4];
  let roll = rng() * total;
  const tiers: Tier[] = [1, 2, 3, 4];
  let lastNonZero: Tier = 2;
  for (const tier of tiers) {
    const w = weights[tier];
    if (w <= 0) continue;
    lastNonZero = tier;
    if (roll < w) {
      return tier;
    }
    roll -= w;
  }
  return lastNonZero;
}

export function pickWeightedByTier<T extends { tier: Tier }>(
  pool: T[],
  act: 1 | 2 | 3,
  source: RewardSource,
  count: number,
  rng: () => number = Math.random,
): T[] {
  const available = [...pool];
  const chosen: T[] = [];
  let guard = 0;

  while (chosen.length < count && available.length > 0 && guard < 100) {
    guard += 1;
    const targetTier = rollTier(act, source, rng);
    let tierCandidates = available.filter((item) => item.tier === targetTier);
    if (tierCandidates.length === 0) {
      // Fall back to nearest available tier
      tierCandidates = available;
    }
    const idx = Math.floor(rng() * tierCandidates.length);
    const picked = tierCandidates[idx];
    chosen.push(picked);
    const removeIdx = available.indexOf(picked);
    if (removeIdx >= 0) {
      available.splice(removeIdx, 1);
    }
  }

  return chosen;
}
