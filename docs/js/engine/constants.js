             
      
          
              
               
                      
                
            
            
                 

export const SAVE_STORAGE_KEY = 'dice_spire_save_v4';
export const SAVE_VERSION = 4;

export const STAGES_PER_ACT = 10;
export const MAX_STAGES = 30;
export const MAX_EQUIPMENT_SLOTS = 3;
export const BASE_CONSUMABLE_SLOTS = 2;
export const BASE_RUN_REROLLS = 2;
export const STARTING_HP = 70;
export const STARTING_GOLD = 60;
export const BOSS_SKIP_EQUIP_GOLD = 60;

export const ALL_SUITS              = ['ruby', 'sapphire', 'emerald', 'topaz'];
export const STARTER_SUITS              = ['ruby', 'sapphire', 'emerald'];
export const ALL_ELEMENTS                = ['fire', 'water', 'wood', 'light'];
export const ALL_RANKS              = [1, 2, 3, 4, 5, 6];

export const SUIT_TO_ELEMENT                                 = {
  ruby: 'fire',
  sapphire: 'water',
  emerald: 'wood',
  topaz: 'light',
};

export const ELEMENT_TO_SUIT                                 = {
  fire: 'ruby',
  water: 'sapphire',
  wood: 'emerald',
  light: 'topaz',
};

export const ELEMENT_COUNTERS                                    = {
  fire: 'wood',
  wood: 'water',
  water: 'fire',
  light: 'undead',
};

export const BASE_COUNTER_MULT = 1.25;
export const LIGHT_COUNTER_MULT = 1.4;
export const ELEMENT_COMBO_STEP = 0.1;

export const POKER_HANDS                                             = {
  high_card: {
    type: 'high_card',
    tierOrder: 1,
    baseDamage: 6,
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
    baseDamage: 9,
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
    baseDamage: 15,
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
    baseDamage: 15,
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
    baseDamage: 22,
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
    baseDamage: 26,
    isAoe: false,
    isPiercing: true,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
  four_of_a_kind: {
    type: 'four_of_a_kind',
    tierOrder: 8,
    baseDamage: 28,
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
    baseDamage: 34,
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
    baseDamage: 36,
    isAoe: false,
    isPiercing: false,
    hitCount: 1,
    shieldGain: 0,
    healGain: 0,
    vulnerableTurns: 0,
    stunApplied: false,
  },
};

export const POKER_HAND_ORDER                  = [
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

export const COMBO_STEP_BY_HAND                                = {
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

export function createStarterFace(dieIndex        , faceIndex        , suit           )          {
  const rank = (faceIndex + 1)             ;
  const isShieldRank = rank === 1;
  return {
    id: `starter_d${dieIndex}_f${faceIndex}`,
    templateId: `starter_${rank}_${suit}`,
    isStarter: true,
    isShieldPips: isShieldRank,
    tier: 0,
    nameKey: isShieldRank ? 'face.starter_shield.name' : 'face.starter.name',
    descKey: isShieldRank ? 'face.starter_shield.desc' : 'face.starter.desc',
    ranks: [rank],
    suits: [suit],
    rankKind: 'single',
    suitKind: 'single',
    effect: 'none',
  };
}

export function createStartingDice(rng               = Math.random)        {
  return Array.from({ length: 6 }, (_, dieIndex) => {
    const suits              = ['ruby', 'ruby', 'sapphire', 'sapphire', 'emerald', 'emerald'];
    for (let i = suits.length - 1; i > 0; i -= 1) {
      const raw = Math.floor(rng() * (i + 1));
      const j = Math.max(0, Math.min(i, raw));
      [suits[i], suits[j]] = [suits[j], suits[i]];
    }
    const faces = suits.map((suit, faceIndex) => createStarterFace(dieIndex, faceIndex, suit))     
              
              
              
              
              
              
     ;
    return {
      id: `die_${dieIndex}`,
      index: dieIndex,
      faces,
    };
  });
}

export function createVirtualDie(rank           )      {
  const suits                                                                     = [
    'ruby',
    'ruby',
    'sapphire',
    'sapphire',
    'emerald',
    'emerald',
  ];
  const faces = suits.map((suit, faceIndex) => ({
    id: `virtual_f${faceIndex}`,
    templateId: `virtual_${rank}_${suit}`,
    isStarter: true,
    isShieldPips: false,
    tier: 0         ,
    nameKey: 'face.virtual.name',
    descKey: 'face.virtual.desc',
    ranks: [rank],
    suits: [suit],
    rankKind: 'single'         ,
    suitKind: 'single'         ,
    effect: 'none'         ,
  }))                                                          ;

  return {
    id: 'die_virtual',
    index: 6,
    isVirtual: true,
    faces,
  };
}
