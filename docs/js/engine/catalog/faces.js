import { ALL_ELEMENTS, ALL_RANKS, ALL_SUITS, ELEMENT_TO_SUIT } from '../constants.js';
import { pickWeightedByTier,                   } from '../tier.js';
                                                                                 

                               
                     
             
                  
                  
                       
                                                    
 

const DUAL_RANK_PAIRS                           = [
  [1, 4],
  [2, 5],
  [3, 6],
  [1, 6],
  [2, 4],
  [3, 5],
];

const DUAL_SUIT_PAIRS                           = [
  ['ruby', 'sapphire'],
  ['sapphire', 'emerald'],
  ['ruby', 'emerald'],
  ['ruby', 'topaz'],
  ['sapphire', 'topaz'],
  ['emerald', 'topaz'],
];

function pickRandom   (arr              , rng              )    {
  return arr[Math.floor(rng() * arr.length)];
}

export const FACE_TEMPLATES                 = [
  // === TIER 1 ===
  {
    templateId: 'dual_rank',
    tier: 1,
    nameKey: 'face.dual_rank.name',
    descKey: 'face.dual_rank.desc',
    build: (id, rng) => {
      const pair = pickRandom(DUAL_RANK_PAIRS, rng);
      const suit = pickRandom(ALL_SUITS, rng);
      return {
        id,
        templateId: 'dual_rank',
        isStarter: false,
        tier: 1,
        nameKey: 'face.dual_rank.name',
        descKey: 'face.dual_rank.desc',
        ranks: [...pair],
        suits: [suit],
        rankKind: 'dual',
        suitKind: 'single',
        effect: 'none',
        badgeText: `${pair[0]}/${pair[1]}`,
      };
    },
  },
  {
    templateId: 'dual_suit',
    tier: 1,
    nameKey: 'face.dual_suit.name',
    descKey: 'face.dual_suit.desc',
    build: (id, rng) => {
      const suits = pickRandom(DUAL_SUIT_PAIRS, rng);
      const rank = pickRandom(ALL_RANKS, rng);
      return {
        id,
        templateId: 'dual_suit',
        isStarter: false,
        tier: 1,
        nameKey: 'face.dual_suit.name',
        descKey: 'face.dual_suit.desc',
        ranks: [rank],
        suits: [...suits],
        rankKind: 'single',
        suitKind: 'dual',
        effect: 'none',
      };
    },
  },
  {
    templateId: 'sharp_edge',
    tier: 1,
    nameKey: 'face.sharp_edge.name',
    descKey: 'face.sharp_edge.desc',
    build: (id, rng) => ({
      id,
      templateId: 'sharp_edge',
      isStarter: false,
      tier: 1,
      nameKey: 'face.sharp_edge.name',
      descKey: 'face.sharp_edge.desc',
      ranks: [pickRandom([3, 4, 5, 6]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'flat_damage',
      effectValue: 4,
      badgeText: '+4⚔',
    }),
  },
  {
    templateId: 'bulwark',
    tier: 1,
    nameKey: 'face.bulwark.name',
    descKey: 'face.bulwark.desc',
    build: (id, rng) => {
      const rank = pickRandom([2, 3]         , rng);
      return {
        id,
        templateId: 'bulwark',
        isStarter: false,
        isShieldPips: true,
        tier: 1,
        nameKey: 'face.bulwark.name',
        descKey: 'face.bulwark.desc',
        ranks: [rank],
        suits: [],
        rankKind: 'single',
        suitKind: 'none',
        effect: 'none',
        badgeText: `+${rank}🛡`,
      };
    },
  },
  {
    templateId: 'greed_coin',
    tier: 1,
    nameKey: 'face.greed_coin.name',
    descKey: 'face.greed_coin.desc',
    build: (id, rng) => ({
      id,
      templateId: 'greed_coin',
      isStarter: false,
      tier: 1,
      nameKey: 'face.greed_coin.name',
      descKey: 'face.greed_coin.desc',
      ranks: [pickRandom([1, 2, 3, 4]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'gold',
      effectValue: 5,
      badgeText: '+5g',
    }),
  },

  // === TIER 2 ===
  {
    templateId: 'heavy_shield',
    tier: 2,
    nameKey: 'face.heavy_shield.name',
    descKey: 'face.heavy_shield.desc',
    build: (id, rng) => {
      const rank = pickRandom([4, 5]         , rng);
      return {
        id,
        templateId: 'heavy_shield',
        isStarter: false,
        isShieldPips: true,
        tier: 2,
        nameKey: 'face.heavy_shield.name',
        descKey: 'face.heavy_shield.desc',
        ranks: [rank],
        suits: [],
        rankKind: 'single',
        suitKind: 'none',
        effect: 'none',
        badgeText: `+${rank}🛡`,
      };
    },
  },
  {
    templateId: 'dual_shield',
    tier: 2,
    nameKey: 'face.dual_shield.name',
    descKey: 'face.dual_shield.desc',
    build: (id, rng) => {
      const pairs                           = [
        [2, 4],
        [3, 5],
        [2, 5],
        [3, 6],
      ];
      const pair = pickRandom(pairs, rng);
      return {
        id,
        templateId: 'dual_shield',
        isStarter: false,
        isShieldPips: true,
        tier: 2,
        nameKey: 'face.dual_shield.name',
        descKey: 'face.dual_shield.desc',
        ranks: [...pair],
        suits: [],
        rankKind: 'dual',
        suitKind: 'none',
        effect: 'none',
        badgeText: `+${pair[1]}🛡`,
      };
    },
  },
  {
    templateId: 'odd_spirit',
    tier: 2,
    nameKey: 'face.odd_spirit.name',
    descKey: 'face.odd_spirit.desc',
    build: (id, rng) => ({
      id,
      templateId: 'odd_spirit',
      isStarter: false,
      tier: 2,
      nameKey: 'face.odd_spirit.name',
      descKey: 'face.odd_spirit.desc',
      ranks: [1, 3, 5],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'odd',
      suitKind: 'single',
      effect: 'none',
      badgeText: '1·3·5',
    }),
  },
  {
    templateId: 'even_spirit',
    tier: 2,
    nameKey: 'face.even_spirit.name',
    descKey: 'face.even_spirit.desc',
    build: (id, rng) => ({
      id,
      templateId: 'even_spirit',
      isStarter: false,
      tier: 2,
      nameKey: 'face.even_spirit.name',
      descKey: 'face.even_spirit.desc',
      ranks: [2, 4, 6],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'even',
      suitKind: 'single',
      effect: 'none',
      badgeText: '2·4·6',
    }),
  },
  {
    templateId: 'armor_crack',
    tier: 2,
    nameKey: 'face.armor_crack.name',
    descKey: 'face.armor_crack.desc',
    build: (id, rng) => ({
      id,
      templateId: 'armor_crack',
      isStarter: false,
      tier: 2,
      nameKey: 'face.armor_crack.name',
      descKey: 'face.armor_crack.desc',
      ranks: [pickRandom([2, 3, 4, 5]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'vulnerable',
      effectValue: 2,
      badgeText: 'VUL2',
    }),
  },
  {
    templateId: 'element_resonance',
    tier: 2,
    nameKey: 'face.element_resonance.name',
    descKey: 'face.element_resonance.desc',
    build: (id, rng) => {
      const element              = pickRandom(ALL_ELEMENTS, rng);
      return {
        id,
        templateId: 'element_resonance',
        isStarter: false,
        tier: 2,
        nameKey: `face.element_resonance_${element}.name`,
        descKey: `face.element_resonance_${element}.desc`,
        ranks: [pickRandom([3, 4, 5, 6]         , rng)],
        suits: [ELEMENT_TO_SUIT[element]],
        rankKind: 'single',
        suitKind: 'single',
        effect: 'element_resonance',
        effectValue: 7,
        resonanceElement: element,
        badgeText: '+7✦',
      };
    },
  },
  {
    templateId: 'life_leech',
    tier: 2,
    nameKey: 'face.life_leech.name',
    descKey: 'face.life_leech.desc',
    drawbackKey: 'face.life_leech.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'life_leech',
      isStarter: false,
      tier: 2,
      nameKey: 'face.life_leech.name',
      descKey: 'face.life_leech.desc',
      drawbackKey: 'face.life_leech.drawback',
      ranks: [pickRandom([2, 3, 4, 5]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'heal',
      effectValue: 5,
      drawback: { flatDamagePenalty: 2 },
      badgeText: '+5♥',
    }),
  },
  {
    templateId: 'arcane_ember',
    tier: 2,
    nameKey: 'face.arcane_ember.name',
    descKey: 'face.arcane_ember.desc',
    drawbackKey: 'face.arcane_ember.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'arcane_ember',
      isStarter: false,
      tier: 2,
      nameKey: 'face.arcane_ember.name',
      descKey: 'face.arcane_ember.desc',
      drawbackKey: 'face.arcane_ember.drawback',
      ranks: [pickRandom([4, 5, 6]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'flat_damage',
      effectValue: 8,
      drawback: { selfDamage: 2 },
      badgeText: '+8⚔',
    }),
  },
  {
    templateId: 'swift_reroll',
    tier: 2,
    nameKey: 'face.swift_reroll.name',
    descKey: 'face.swift_reroll.desc',
    drawbackKey: 'face.swift_reroll.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'swift_reroll',
      isStarter: false,
      tier: 2,
      nameKey: 'face.swift_reroll.name',
      descKey: 'face.swift_reroll.desc',
      drawbackKey: 'face.swift_reroll.drawback',
      ranks: [pickRandom([1, 2, 3, 4]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'reroll_charge',
      effectValue: 1,
      drawback: { flatDamagePenalty: 3 },
      badgeText: '+1🎲',
    }),
  },
  {
    templateId: 'shield_thorns_face',
    tier: 2,
    nameKey: 'face.shield_thorns_face.name',
    descKey: 'face.shield_thorns_face.desc',
    build: (id) => ({
      id,
      templateId: 'shield_thorns_face',
      isStarter: false,
      isShieldPips: true,
      tier: 2,
      nameKey: 'face.shield_thorns_face.name',
      descKey: 'face.shield_thorns_face.desc',
      ranks: [3],
      suits: [],
      rankKind: 'single',
      suitKind: 'none',
      effect: 'shield_thorns',
      effectValue: 0.35,
      badgeText: '3🛡+刺',
    }),
  },
  {
    templateId: 'echo_spark_face',
    tier: 2,
    nameKey: 'face.echo_spark_face.name',
    descKey: 'face.echo_spark_face.desc',
    build: (id, rng) => ({
      id,
      templateId: 'echo_spark_face',
      isStarter: false,
      tier: 2,
      nameKey: 'face.echo_spark_face.name',
      descKey: 'face.echo_spark_face.desc',
      ranks: [pickRandom([2, 3, 4, 5]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'echo_spark',
      effectValue: 6,
      badgeText: '+6⚡',
    }),
  },

  // === TIER 3 ===
  {
    templateId: 'aoe_blast',
    tier: 3,
    nameKey: 'face.aoe_blast.name',
    descKey: 'face.aoe_blast.desc',
    drawbackKey: 'face.aoe_blast.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'aoe_blast',
      isStarter: false,
      tier: 3,
      nameKey: 'face.aoe_blast.name',
      descKey: 'face.aoe_blast.desc',
      drawbackKey: 'face.aoe_blast.drawback',
      ranks: [pickRandom([3, 4, 5, 6]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'aoe',
      effectValue: 4,
      drawback: { baseDamagePercentPenalty: 0.25, minBasePenalty: 4 },
      badgeText: 'AOE',
    }),
  },
  {
    templateId: 'wild_rank',
    tier: 3,
    nameKey: 'face.wild_rank.name',
    descKey: 'face.wild_rank.desc',
    drawbackKey: 'face.wild_rank.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'wild_rank',
      isStarter: false,
      tier: 3,
      nameKey: 'face.wild_rank.name',
      descKey: 'face.wild_rank.desc',
      drawbackKey: 'face.wild_rank.drawback',
      ranks: [...ALL_RANKS],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'wild',
      suitKind: 'single',
      effect: 'none',
      drawback: { selfDamage: 4 },
      badgeText: '★1-6',
    }),
  },
  {
    templateId: 'wild_suit',
    tier: 3,
    nameKey: 'face.wild_suit.name',
    descKey: 'face.wild_suit.desc',
    drawbackKey: 'face.wild_suit.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'wild_suit',
      isStarter: false,
      tier: 3,
      nameKey: 'face.wild_suit.name',
      descKey: 'face.wild_suit.desc',
      drawbackKey: 'face.wild_suit.drawback',
      ranks: [pickRandom(ALL_RANKS, rng)],
      suits: [...ALL_SUITS],
      rankKind: 'single',
      suitKind: 'wild',
      effect: 'none',
      drawback: { blockHandShield: true },
      badgeText: '🌈',
    }),
  },
  {
    templateId: 'twin_aspect',
    tier: 3,
    nameKey: 'face.twin_aspect.name',
    descKey: 'face.twin_aspect.desc',
    drawbackKey: 'face.twin_aspect.drawback',
    build: (id, rng) => {
      const pair = pickRandom(DUAL_RANK_PAIRS, rng);
      const suits = pickRandom(DUAL_SUIT_PAIRS, rng);
      return {
        id,
        templateId: 'twin_aspect',
        isStarter: false,
        tier: 3,
        nameKey: 'face.twin_aspect.name',
        descKey: 'face.twin_aspect.desc',
        drawbackKey: 'face.twin_aspect.drawback',
        ranks: [...pair],
        suits: [...suits],
        rankKind: 'dual',
        suitKind: 'dual',
        effect: 'none',
        drawback: { selfDamage: 2 },
        badgeText: `${pair[0]}/${pair[1]}`,
      };
    },
  },
  {
    templateId: 'berserk_gem',
    tier: 3,
    nameKey: 'face.berserk_gem.name',
    descKey: 'face.berserk_gem.desc',
    drawbackKey: 'face.berserk_gem.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'berserk_gem',
      isStarter: false,
      tier: 3,
      nameKey: 'face.berserk_gem.name',
      descKey: 'face.berserk_gem.desc',
      drawbackKey: 'face.berserk_gem.drawback',
      ranks: [pickRandom([4, 5, 6]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'mult_damage',
      effectValue: 1.35,
      drawback: { selfDamage: 3, shieldDelta: -3 },
      badgeText: '×1.35',
    }),
  },
  {
    templateId: 'aegis_shield',
    tier: 3,
    nameKey: 'face.aegis_shield.name',
    descKey: 'face.aegis_shield.desc',
    drawbackKey: 'face.aegis_shield.drawback',
    build: (id) => ({
      id,
      templateId: 'aegis_shield',
      isStarter: false,
      isShieldPips: true,
      tier: 3,
      nameKey: 'face.aegis_shield.name',
      descKey: 'face.aegis_shield.desc',
      drawbackKey: 'face.aegis_shield.drawback',
      ranks: [6],
      suits: [],
      rankKind: 'single',
      suitKind: 'none',
      effect: 'none',
      drawback: { flatDamagePenalty: 2 },
      badgeText: '+6🛡',
    }),
  },

  // === TIER 4 ===
  {
    templateId: 'astral_omni',
    tier: 4,
    nameKey: 'face.astral_omni.name',
    descKey: 'face.astral_omni.desc',
    drawbackKey: 'face.astral_omni.drawback',
    build: (id) => ({
      id,
      templateId: 'astral_omni',
      isStarter: false,
      tier: 4,
      nameKey: 'face.astral_omni.name',
      descKey: 'face.astral_omni.desc',
      drawbackKey: 'face.astral_omni.drawback',
      ranks: [...ALL_RANKS],
      suits: [...ALL_SUITS],
      rankKind: 'wild',
      suitKind: 'wild',
      effect: 'none',
      drawback: { selfDamage: 6, nextTurnRerollDelta: -1 },
      badgeText: '✦OMNI',
    }),
  },
  {
    templateId: 'abyssal_ruin',
    tier: 4,
    nameKey: 'face.abyssal_ruin.name',
    descKey: 'face.abyssal_ruin.desc',
    drawbackKey: 'face.abyssal_ruin.drawback',
    build: (id, rng) => ({
      id,
      templateId: 'abyssal_ruin',
      isStarter: false,
      tier: 4,
      nameKey: 'face.abyssal_ruin.name',
      descKey: 'face.abyssal_ruin.desc',
      drawbackKey: 'face.abyssal_ruin.drawback',
      ranks: [pickRandom([5, 6]         , rng)],
      suits: [pickRandom(ALL_SUITS, rng)],
      rankKind: 'single',
      suitKind: 'single',
      effect: 'abyss_aoe',
      effectValue: 1.4,
      drawback: { selfDamage: 8, clearAllShield: true },
      badgeText: 'AOE×1.4',
    }),
  },
];

let faceUidCounter = 100;

export function createFaceInstance(templateId        , rng               = Math.random)          {
  const tmpl = FACE_TEMPLATES.find((t) => t.templateId === templateId);
  if (!tmpl) {
    throw new Error(`Unknown face template: ${templateId}`);
  }
  faceUidCounter += 1;
  return tmpl.build(`func_face_${Date.now()}_${faceUidCounter}`, rng);
}

export function generateFaceRewardChoices(
  act           ,
  source              ,
  rng               = Math.random,
  count = 3,
)            {
  const templates = pickWeightedByTier(FACE_TEMPLATES, act, source, count, rng);
  return templates.map((tmpl) => {
    faceUidCounter += 1;
    return tmpl.build(`reward_face_${faceUidCounter}_${Math.floor(rng() * 1e6)}`, rng);
  });
}
