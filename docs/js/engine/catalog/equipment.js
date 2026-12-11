import { EQUIPMENT_PRICE_BY_TIER, pickWeightedByTier,                   } from '../tier.js';
                                              

export const EQUIPMENT_CATALOG                  = [
  // === TIER 1 ===
  {
    id: 'titan_belt',
    tier: 1,
    price: EQUIPMENT_PRICE_BY_TIER[1],
    nameKey: 'equip.titan_belt.name',
    descKey: 'equip.titan_belt.desc',
    effects: { maxHpBonus: 20 },
  },
  {
    id: 'traveler_satchel',
    tier: 1,
    price: EQUIPMENT_PRICE_BY_TIER[1],
    nameKey: 'equip.traveler_satchel.name',
    descKey: 'equip.traveler_satchel.desc',
    effects: { consumableSlotBonus: 1 },
  },
  {
    id: 'twin_signet',
    tier: 1,
    price: EQUIPMENT_PRICE_BY_TIER[1],
    nameKey: 'equip.twin_signet.name',
    descKey: 'equip.twin_signet.desc',
    effects: { handMults: { one_pair: 1.45, two_pair: 1.45 } },
  },
  {
    id: 'tidal_grimoire',
    tier: 1,
    price: EQUIPMENT_PRICE_BY_TIER[1],
    nameKey: 'equip.tidal_grimoire.name',
    descKey: 'equip.tidal_grimoire.desc',
    effects: { scalingHands: { flush: 2 } },
  },

  // === TIER 2 ===
  {
    id: 'immortal_cuirass',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.immortal_cuirass.name',
    descKey: 'equip.immortal_cuirass.desc',
    effects: { maxHpBonus: 15, startCombatShield: 6 },
  },
  {
    id: 'whetstone_of_flow',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.whetstone_of_flow.name',
    descKey: 'equip.whetstone_of_flow.desc',
    effects: { scalingHands: { straight: 3 } },
  },
  {
    id: 'paired_sigil',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.paired_sigil.name',
    descKey: 'equip.paired_sigil.desc',
    effects: { scalingHands: { one_pair: 2, two_pair: 2, full_house: 2 } },
  },
  {
    id: 'compass_of_flushes',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.compass_of_flushes.name',
    descKey: 'equip.compass_of_flushes.desc',
    effects: { handMults: { flush: 1.4, straight_flush: 1.4 } },
  },
  {
    id: 'lance_of_order',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.lance_of_order.name',
    descKey: 'equip.lance_of_order.desc',
    effects: { handMults: { straight: 1.35, straight_flush: 1.35 } },
  },
  {
    id: 'spiked_bulwark',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.spiked_bulwark.name',
    descKey: 'equip.spiked_bulwark.desc',
    effects: { shieldDamageRatio: 0.5 },
  },
  // 4 Elemental Rings (Force element onto every attack)
  {
    id: 'ring_fire',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.ring_fire.name',
    descKey: 'equip.ring_fire.desc',
    effects: { forcedElements: ['fire'] },
  },
  {
    id: 'ring_water',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.ring_water.name',
    descKey: 'equip.ring_water.desc',
    effects: { forcedElements: ['water'] },
  },
  {
    id: 'ring_wood',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.ring_wood.name',
    descKey: 'equip.ring_wood.desc',
    effects: { forcedElements: ['wood'] },
  },
  {
    id: 'ring_light',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.ring_light.name',
    descKey: 'equip.ring_light.desc',
    effects: { forcedElements: ['light'] },
  },
  // 4 Elemental Tomes (Boost specific element damage)
  {
    id: 'tome_fire',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.tome_fire.name',
    descKey: 'equip.tome_fire.desc',
    effects: { elementDamageMults: { fire: 1.3 } },
  },
  {
    id: 'tome_water',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.tome_water.name',
    descKey: 'equip.tome_water.desc',
    effects: { elementDamageMults: { water: 1.3 } },
  },
  {
    id: 'tome_wood',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.tome_wood.name',
    descKey: 'equip.tome_wood.desc',
    effects: { elementDamageMults: { wood: 1.3 } },
  },
  {
    id: 'tome_light',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.tome_light.name',
    descKey: 'equip.tome_light.desc',
    effects: { elementDamageMults: { light: 1.3 } },
  },

  // === TIER 3 ===
  {
    id: 'tempered_anvil',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.tempered_anvil.name',
    descKey: 'equip.tempered_anvil.desc',
    drawbackKey: 'equip.tempered_anvil.drawback',
    effects: {
      scalingHands: { three_of_a_kind: 4, four_of_a_kind: 4, five_of_a_kind: 4 },
      startCombatSelfDamage: 4,
    },
  },
  {
    id: 'chalice_of_renewal',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.chalice_of_renewal.name',
    descKey: 'equip.chalice_of_renewal.desc',
    drawbackKey: 'equip.chalice_of_renewal.drawback',
    effects: {
      healMultiplierDelta: 0.6,
      winHeal: 5,
      finalDamageMult: 0.9,
    },
  },
  {
    id: 'sovereign_scepter',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.sovereign_scepter.name',
    descKey: 'equip.sovereign_scepter.desc',
    drawbackKey: 'equip.sovereign_scepter.drawback',
    effects: {
      handMults: { three_of_a_kind: 1.5, full_house: 1.5, four_of_a_kind: 1.5, five_of_a_kind: 1.5 },
      blockShieldOnHands: ['high_card', 'one_pair'],
    },
  },
  {
    id: 'alchemist_bandolier',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.alchemist_bandolier.name',
    descKey: 'equip.alchemist_bandolier.desc',
    drawbackKey: 'equip.alchemist_bandolier.drawback',
    effects: {
      consumableSlotBonus: 2,
      freeShopRerollPerShop: 1,
      maxHpBonus: -12,
    },
  },
  {
    id: 'elemental_prism',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.elemental_prism.name',
    descKey: 'equip.elemental_prism.desc',
    drawbackKey: 'equip.elemental_prism.drawback',
    effects: {
      counterMultiplierOverride: 1.6,
      elementalFlatDamage: 4,
      nonElementalFinalMult: 0.8,
    },
  },
  {
    id: 'perpetual_hourglass',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.perpetual_hourglass.name',
    descKey: 'equip.perpetual_hourglass.desc',
    drawbackKey: 'equip.perpetual_hourglass.drawback',
    effects: {
      minRerollsPerStage: 1,
      maxHpBonus: -10,
    },
  },
  {
    id: 'fortress_mirror',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.fortress_mirror.name',
    descKey: 'equip.fortress_mirror.desc',
    effects: {
      shieldReflectRatio: 2,
    },
  },
  {
    id: 'iron_bastion_seal',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.iron_bastion_seal.name',
    descKey: 'equip.iron_bastion_seal.desc',
    drawbackKey: 'equip.iron_bastion_seal.drawback',
    effects: {
      startCombatShield: 4,
      shieldGainDelta: 1,
      flatBaseDamageDelta: -2,
    },
  },
  {
    id: 'echo_gauntlet',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.echo_gauntlet.name',
    descKey: 'equip.echo_gauntlet.desc',
    effects: {
      extraMultiHitEchoRatio: 0.6,
      multiHitFlatBonus: 3,
    },
  },
  {
    id: 'twin_tempo_charm',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.twin_tempo_charm.name',
    descKey: 'equip.twin_tempo_charm.desc',
    effects: {
      multiHitScalingBonus: 3,
      multiHitShieldGain: 4,
    },
  },
  {
    id: 'elemental_conduit',
    tier: 2,
    price: EQUIPMENT_PRICE_BY_TIER[2],
    nameKey: 'equip.elemental_conduit.name',
    descKey: 'equip.elemental_conduit.desc',
    effects: {
      elemComboStepOverride: 0.2,
      counterHeal: 2,
    },
  },
  {
    id: 'prismatic_catalyst_orb',
    tier: 3,
    price: EQUIPMENT_PRICE_BY_TIER[3],
    nameKey: 'equip.prismatic_catalyst_orb.name',
    descKey: 'equip.prismatic_catalyst_orb.desc',
    drawbackKey: 'equip.prismatic_catalyst_orb.drawback',
    effects: {
      elementalAllDamageMult: 1.25,
      startCombatAutoWeaknessInfuse: true,
      nonElementalFinalMult: 0.7,
    },
  },

  // === TIER 4 ===
  {
    id: 'gambler_pocketwatch',
    tier: 4,
    price: EQUIPMENT_PRICE_BY_TIER[4],
    nameKey: 'equip.gambler_pocketwatch.name',
    descKey: 'equip.gambler_pocketwatch.desc',
    drawbackKey: 'equip.gambler_pocketwatch.drawback',
    effects: {
      allHandMult: 1.45,
      minRerollsPerStage: 1,
      turnEndSelfDamage: 3,
      healMultiplierDelta: -0.25,
    },
  },
  {
    id: 'aegis_of_thorns',
    tier: 4,
    price: EQUIPMENT_PRICE_BY_TIER[4],
    nameKey: 'equip.aegis_of_thorns.name',
    descKey: 'equip.aegis_of_thorns.desc',
    drawbackKey: 'equip.aegis_of_thorns.drawback',
    effects: {
      shieldDamageRatio: 0.75,
      shieldGainDelta: 3,
      maxHpBonus: -12,
    },
  },
  {
    id: 'core_of_four_elements',
    tier: 4,
    price: EQUIPMENT_PRICE_BY_TIER[4],
    nameKey: 'equip.core_of_four_elements.name',
    descKey: 'equip.core_of_four_elements.desc',
    drawbackKey: 'equip.core_of_four_elements.drawback',
    effects: {
      forcedElements: ['fire', 'water', 'wood', 'light'],
      elementalAllDamageMult: 1.25,
      turnStartSelfDamage: 4,
      shieldGainDelta: -3,
    },
  },
];

export function getEquipmentById(id        )                {
  const found = EQUIPMENT_CATALOG.find((e) => e.id === id);
  if (!found) {
    throw new Error(`Unknown equipment: ${id}`);
  }
  return found;
}

export function generateShopEquipmentOffers(
  ownedIds          ,
  act           ,
  source               = 'shop',
  count = 3,
  rng               = Math.random,
)                  {
  const ownedSet = new Set(ownedIds);
  const available = EQUIPMENT_CATALOG.filter((item) => !ownedSet.has(item.id));
  return pickWeightedByTier(available, act, source, count, rng);
}
