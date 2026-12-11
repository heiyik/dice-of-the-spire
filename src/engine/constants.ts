import type {
  Die,
  DieFace,
  ElementType,
  EnemyElement,
  HeroClassId,
  PokerHandDefinition,
  PokerHandType,
  RankValue,
  SuitColor,
} from './types';

export const SAVE_STORAGE_KEY = 'dice_spire_save_v6';
export const SAVE_VERSION = 6;

export const STAGES_PER_ACT = 10;
export const MAX_STAGES = 30;
export const MAX_EQUIPMENT_SLOTS = 3;
export const BASE_CONSUMABLE_SLOTS = 2;
export const BASE_RUN_REROLLS = 0;
export const MAX_CHARGE_HOLD_DICE = 4;
export const CHARGE_DAMAGE_MULT = 1.75;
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

export interface HeroClassDefinition {
  id: HeroClassId;
  icon: string;
  nameKey: string;
  descKey: string;
  accentColor: string;
  previewFaces: Array<{ rank: RankValue; isShield?: boolean; suit?: SuitColor }>;
}

export const HERO_CLASSES: Record<HeroClassId, HeroClassDefinition> = {
  warrior: {
    id: 'warrior',
    icon: '🛡️',
    nameKey: 'class.warrior.name',
    descKey: 'class.warrior.desc',
    accentColor: '#d97757',
    previewFaces: [
      { rank: 1, suit: 'ruby' },
      { rank: 2, suit: 'sapphire' },
      { rank: 3, isShield: true },
      { rank: 4, suit: 'emerald' },
      { rank: 5, suit: 'ruby' },
      { rank: 6, suit: 'sapphire' },
    ],
  },
  wizard: {
    id: 'wizard',
    icon: '🔮',
    nameKey: 'class.wizard.name',
    descKey: 'class.wizard.desc',
    accentColor: '#3b82f6',
    previewFaces: [
      { rank: 1, isShield: true },
      { rank: 2, suit: 'ruby' },
      { rank: 3, suit: 'sapphire' },
      { rank: 4, suit: 'ruby' },
      { rank: 5, suit: 'sapphire' },
      { rank: 6, suit: 'ruby' },
    ],
  },
  rogue: {
    id: 'rogue',
    icon: '🗡️',
    nameKey: 'class.rogue.name',
    descKey: 'class.rogue.desc',
    accentColor: '#10b981',
    previewFaces: [
      { rank: 1, isShield: true },
      { rank: 2, suit: 'ruby' },
      { rank: 2, suit: 'emerald' },
      { rank: 4, suit: 'sapphire' },
      { rank: 4, suit: 'ruby' },
      { rank: 6, suit: 'emerald' },
    ],
  },
};

export const HERO_CLASS_LIST: HeroClassDefinition[] = [
  HERO_CLASSES.warrior,
  HERO_CLASSES.wizard,
  HERO_CLASSES.rogue,
];

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const raw = Math.floor(rng() * (i + 1));
    const j = Math.max(0, Math.min(i, raw));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function createStarterFace(
  dieIndex: number,
  faceIndex: number,
  suit?: SuitColor,
  options?: { rank?: RankValue; isShield?: boolean },
): DieFace {
  const rank = options?.rank ?? ((faceIndex + 1) as RankValue);
  const isShieldRank = options?.isShield ?? (rank === 1);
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

export function createStartingDice(
  heroClassOrRng: HeroClassId | (() => number) = 'warrior',
  maybeRng?: () => number,
): Die[] {
  const heroClass: HeroClassId =
    typeof heroClassOrRng === 'function' ? 'warrior' : heroClassOrRng;
  const rng: () => number =
    typeof heroClassOrRng === 'function' ? heroClassOrRng : maybeRng ?? Math.random;

  const triColorBags: SuitColor[][] = [
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'emerald'],
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'emerald'],
    ['ruby', 'sapphire', 'sapphire', 'emerald', 'emerald'],
    ['ruby', 'sapphire', 'sapphire', 'emerald', 'emerald'],
    ['ruby', 'ruby', 'sapphire', 'emerald', 'emerald'],
    ['ruby', 'ruby', 'sapphire', 'emerald', 'emerald'],
  ];
  const wizardBags: SuitColor[][] = [
    ['ruby', 'ruby', 'ruby', 'sapphire', 'sapphire'],
    ['ruby', 'ruby', 'ruby', 'sapphire', 'sapphire'],
    ['ruby', 'ruby', 'ruby', 'sapphire', 'sapphire'],
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'sapphire'],
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'sapphire'],
    ['ruby', 'ruby', 'sapphire', 'sapphire', 'sapphire'],
  ];

  const dieBags = shuffleInPlace(
    heroClass === 'wizard' ? wizardBags.map((b) => [...b]) : triColorBags.map((b) => [...b]),
    rng,
  );

  return Array.from({ length: 6 }, (_, dieIndex) => {
    const bag = shuffleInPlace([...dieBags[dieIndex]], rng);
    let faces: [DieFace, DieFace, DieFace, DieFace, DieFace, DieFace];
    if (heroClass === 'warrior') {
      // Ranks [1, 2, 3(shield), 4, 5, 6]
      faces = [
        createStarterFace(dieIndex, 0, bag[0], { rank: 1, isShield: false }),
        createStarterFace(dieIndex, 1, bag[1], { rank: 2, isShield: false }),
        createStarterFace(dieIndex, 2, undefined, { rank: 3, isShield: true }),
        createStarterFace(dieIndex, 3, bag[2], { rank: 4, isShield: false }),
        createStarterFace(dieIndex, 4, bag[3], { rank: 5, isShield: false }),
        createStarterFace(dieIndex, 5, bag[4], { rank: 6, isShield: false }),
      ];
    } else if (heroClass === 'rogue') {
      // Ranks [1(shield), 2, 2, 4, 4, 6]
      const rogueRanks: RankValue[] = [1, 2, 2, 4, 4, 6];
      faces = [
        createStarterFace(dieIndex, 0, undefined, { rank: rogueRanks[0], isShield: true }),
        createStarterFace(dieIndex, 1, bag[0], { rank: rogueRanks[1], isShield: false }),
        createStarterFace(dieIndex, 2, bag[1], { rank: rogueRanks[2], isShield: false }),
        createStarterFace(dieIndex, 3, bag[2], { rank: rogueRanks[3], isShield: false }),
        createStarterFace(dieIndex, 4, bag[3], { rank: rogueRanks[4], isShield: false }),
        createStarterFace(dieIndex, 5, bag[4], { rank: rogueRanks[5], isShield: false }),
      ];
    } else {
      // Wizard: ranks [1(shield), 2..6] with 15 ruby + 15 sapphire
      faces = [
        createStarterFace(dieIndex, 0, undefined, { rank: 1, isShield: true }),
        ...bag.map((suit, idx) =>
          createStarterFace(dieIndex, idx + 1, suit, {
            rank: (idx + 2) as RankValue,
            isShield: false,
          }),
        ),
      ] as [DieFace, DieFace, DieFace, DieFace, DieFace, DieFace];
    }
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
