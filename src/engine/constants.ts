import type {
  Die,
  DieFace,
  ElementType,
  EnemyElement,
  PokerHandDefinition,
  PokerHandType,
  RankValue,
  SuitColor,
} from './types';

export const SAVE_STORAGE_KEY = 'dice_spire_save_v5';
export const SAVE_VERSION = 5;

export const STAGES_PER_ACT = 10;
export const MAX_STAGES = 30;
export const MAX_EQUIPMENT_SLOTS = 3;
export const BASE_CONSUMABLE_SLOTS = 2;
export const BASE_RUN_REROLLS = 2;
export const MAX_CHARGE_HOLD_DICE = 4;
export const CHARGE_DAMAGE_MULT = 1.5;
export const STARTING_HP = 70;
export const STARTING_GOLD = 60;
export const BOSS_SKIP_EQUIP_GOLD = 60;

export const ALL_SUITS: SuitColor[] = ['ruby', 'sapphire', 'emerald', 'topaz'];
export const STARTER_SUITS: SuitColor[] = ['ruby', 'sapphire', 'emerald'];
export const ALL_ELEMENTS: ElementType[] = ['fire', 'water', 'wood', 'light'];
export const ALL_RANKS: RankValue[] = [1, 2, 3, 4, 5, 6];

export const SUIT_TO_ELEMENT: Record<SuitColor, ElementType> = {
  ruby: 'fire',
  sapphire: 'water',
  emerald: 'wood',
  topaz: 'light',
};

export const ELEMENT_TO_SUIT: Record<ElementType, SuitColor> = {
  fire: 'ruby',
  water: 'sapphire',
  wood: 'emerald',
  light: 'topaz',
};

export const ELEMENT_COUNTERS: Record<ElementType, EnemyElement> = {
  fire: 'wood',
  wood: 'water',
  water: 'fire',
  light: 'undead',
};

export const BASE_COUNTER_MULT = 1.25;
export const LIGHT_COUNTER_MULT = 1.4;
export const ELEMENT_COMBO_STEP = 0.1;

export const HAND_LEVEL_DAMAGE_STEP: Record<PokerHandType, number> = {
  high_card: 2,
  one_pair: 3,
  two_pair: 5,
  three_of_a_kind: 6,
  flush: 7,
  straight: 10,
  full_house: 12,
  four_of_a_kind: 16,
  straight_flush: 22,
  five_of_a_kind: 26,
};

export function createInitialHandLevels(): Record<PokerHandType, number> {
  return {
    high_card: 1,
    one_pair: 1,
    two_pair: 1,
    three_of_a_kind: 1,
    flush: 1,
    straight: 1,
    full_house: 1,
    four_of_a_kind: 1,
    straight_flush: 1,
    five_of_a_kind: 1,
  };
}

export const POKER_HANDS: Record<PokerHandType, PokerHandDefinition> = {
  high_card: {
    type: 'high_card',
    tierOrder: 1,
    baseDamage: 4,
    isAoe: false,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  one_pair: {
    type: 'one_pair',
    tierOrder: 2,
    baseDamage: 7,
    isAoe: false,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  two_pair: {
    type: 'two_pair',
    tierOrder: 3,
    baseDamage: 12,
    isAoe: false,
    isPiercing: false,
    hitCount: 2,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  three_of_a_kind: {
    type: 'three_of_a_kind',
    tierOrder: 4,
    baseDamage: 16,
    isAoe: false,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 2,
    stunApplied: false,
  },
  flush: {
    type: 'flush',
    tierOrder: 5,
    baseDamage: 20,
    isAoe: true,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  straight: {
    type: 'straight',
    tierOrder: 6,
    baseDamage: 30,
    isAoe: false,
    isPiercing: true,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  full_house: {
    type: 'full_house',
    tierOrder: 7,
    baseDamage: 38,
    isAoe: false,
    isPiercing: false,
    hitCount: 2,
    isSplitAoeThenRandom: true,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  four_of_a_kind: {
    type: 'four_of_a_kind',
    tierOrder: 8,
    baseDamage: 50,
    isAoe: false,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: true,
  },
  straight_flush: {
    type: 'straight_flush',
    tierOrder: 9,
    baseDamage: 68,
    isAoe: true,
    isPiercing: true,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 2,
    stunApplied: false,
  },
  five_of_a_kind: {
    type: 'five_of_a_kind',
    tierOrder: 10,
    baseDamage: 84,
    isAoe: false,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
};

export const POKER_HAND_ORDER: PokerHandType[] = [
  'five_of_a_kind',
  'straight_flush',
  'four_of_a_kind',
  'full_house',
  'straight',
  'flush',
  'three_of_a_kind',
  'two_pair',
  'one_pair',
  'high_card',
];

export const COMBO_STEP_BY_HAND: Record<PokerHandType, number> = {
  high_card: 0.1,
  one_pair: 0.15,
  two_pair: 0.15,
  three_of_a_kind: 0.25,
  flush: 0.25,
  straight: 0.25,
  full_house: 0.25,
  four_of_a_kind: 0.4,
  straight_flush: 0.4,
  five_of_a_kind: 0.4,
};

export function createStarterFace(
  dieIndex: number,
  faceIndex: number,
  suit?: SuitColor,
): DieFace {
  const rank = (faceIndex + 1) as RankValue;
  const isShieldRank = rank === 1;
  const effectiveSuit: SuitColor | undefined = isShieldRank ? undefined : suit ?? 'ruby';
  return {
    id: `starter_d${dieIndex}_f${faceIndex}`,
    templateId: isShieldRank ? `starter_${rank}_shield` : `starter_${rank}_${effectiveSuit}`,
    isStarter: true,
    isShieldPips: isShieldRank,
    tier: 0,
    nameKey: isShieldRank ? 'face.starter_shield.name' : 'face.starter.name',
    descKey: isShieldRank ? 'face.starter_shield.desc' : 'face.starter.desc',
    ranks: [rank],
    suits: isShieldRank ? [] : [effectiveSuit!],
    rankKind: 'single',
    suitKind: isShieldRank ? 'none' : 'single',
    effect: 'none',
  };
}

export function createStartingDice(rng: () => number = Math.random): Die[] {
  // Exact global balance across 6 starter dice:
  // 6 rank-1 colorless silver shield faces + 10 ruby + 10 sapphire + 10 emerald (0 topaz)
  const dieBags: SuitColor[][] = [
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'emerald'],
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'emerald'],
    ['ruby', 'sapphire', 'sapphire', 'emerald', 'emerald'],
    ['ruby', 'sapphire', 'sapphire', 'emerald', 'emerald'],
    ['ruby', 'ruby', 'sapphire', 'emerald', 'emerald'],
    ['ruby', 'ruby', 'sapphire', 'emerald', 'emerald'],
  ];
  for (let i = dieBags.length - 1; i > 0; i -= 1) {
    const raw = Math.floor(rng() * (i + 1));
    const j = Math.max(0, Math.min(i, raw));
    [dieBags[i], dieBags[j]] = [dieBags[j], dieBags[i]];
  }

  return Array.from({ length: 6 }, (_, dieIndex) => {
    const bag = [...dieBags[dieIndex]];
    for (let i = bag.length - 1; i > 0; i -= 1) {
      const raw = Math.floor(rng() * (i + 1));
      const j = Math.max(0, Math.min(i, raw));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const faces = [
      createStarterFace(dieIndex, 0),
      ...bag.map((suit, idx) => createStarterFace(dieIndex, idx + 1, suit)),
    ] as [DieFace, DieFace, DieFace, DieFace, DieFace, DieFace];
    return {
      id: `die_${dieIndex}`,
      index: dieIndex,
      faces,
    };
  });
}

export function createVirtualDie(rank: RankValue, rng: () => number = Math.random): Die {
  const isShieldRank = rank === 1;
  const suits: SuitColor[] = ['ruby', 'ruby', 'sapphire', 'sapphire', 'emerald', 'emerald'];
  for (let i = suits.length - 1; i > 0; i -= 1) {
    const raw = Math.floor(rng() * (i + 1));
    const j = Math.max(0, Math.min(i, raw));
    [suits[i], suits[j]] = [suits[j], suits[i]];
  }
  const faces = suits.map((suit, faceIndex) => ({
    id: `virtual_f${faceIndex}`,
    templateId: isShieldRank ? `virtual_${rank}_shield` : `virtual_${rank}_${suit}`,
    isStarter: true,
    isShieldPips: isShieldRank,
    tier: 0 as const,
    nameKey: 'face.virtual.name',
    descKey: 'face.virtual.desc',
    ranks: [rank],
    suits: isShieldRank ? [] : [suit],
    rankKind: 'single' as const,
    suitKind: isShieldRank ? ('none' as const) : ('single' as const),
    effect: 'none' as const,
  })) as [DieFace, DieFace, DieFace, DieFace, DieFace, DieFace];

  return {
    id: 'die_virtual',
    index: 6,
    isVirtual: true,
    faces,
  };
}
