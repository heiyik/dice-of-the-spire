import { CONSUMABLE_PRICE_BY_TIER, pickWeightedByTier,                   } from '../tier.js';
                                               

                                                                    

export const CONSUMABLE_CATALOG                       = [
  // === TIER 1 ===
  {
    id: 'hourglass',
    tier: 1,
    price: CONSUMABLE_PRICE_BY_TIER[1],
    nameKey: 'cons.hourglass.name',
    descKey: 'cons.hourglass.desc',
    targetMode: 'none',
  },
  {
    id: 'ruby_potion',
    tier: 1,
    price: CONSUMABLE_PRICE_BY_TIER[1],
    nameKey: 'cons.ruby_potion.name',
    descKey: 'cons.ruby_potion.desc',
    targetMode: 'none',
  },
  {
    id: 'bastion_scroll',
    tier: 1,
    price: CONSUMABLE_PRICE_BY_TIER[1],
    nameKey: 'cons.bastion_scroll.name',
    descKey: 'cons.bastion_scroll.desc',
    targetMode: 'none',
  },
  {
    id: 'shatter_hammer',
    tier: 1,
    price: CONSUMABLE_PRICE_BY_TIER[1],
    nameKey: 'cons.shatter_hammer.name',
    descKey: 'cons.shatter_hammer.desc',
    targetMode: 'enemy',
  },
  {
    id: 'element_infusion',
    tier: 1,
    price: CONSUMABLE_PRICE_BY_TIER[1],
    nameKey: 'cons.element_infusion.name',
    descKey: 'cons.element_infusion.desc',
    targetMode: 'choose_element',
  },

  // === TIER 2 ===
  {
    id: 'alchemist_chisel',
    tier: 2,
    price: CONSUMABLE_PRICE_BY_TIER[2],
    nameKey: 'cons.alchemist_chisel.name',
    descKey: 'cons.alchemist_chisel.desc',
    targetMode: 'die_rank',
  },
  {
    id: 'prismatic_dye',
    tier: 2,
    price: CONSUMABLE_PRICE_BY_TIER[2],
    nameKey: 'cons.prismatic_dye.name',
    descKey: 'cons.prismatic_dye.desc',
    targetMode: 'die_suit',
  },
  {
    id: 'arcane_bolt',
    tier: 2,
    price: CONSUMABLE_PRICE_BY_TIER[2],
    nameKey: 'cons.arcane_bolt.name',
    descKey: 'cons.arcane_bolt.desc',
    targetMode: 'enemy',
  },
  {
    id: 'shield_bash',
    tier: 2,
    price: CONSUMABLE_PRICE_BY_TIER[2],
    nameKey: 'cons.shield_bash.name',
    descKey: 'cons.shield_bash.desc',
    drawbackKey: 'cons.shield_bash.drawback',
    targetMode: 'enemy',
  },
  {
    id: 'element_catalyst',
    tier: 2,
    price: CONSUMABLE_PRICE_BY_TIER[2],
    nameKey: 'cons.element_catalyst.name',
    descKey: 'cons.element_catalyst.desc',
    targetMode: 'none',
  },

  // === TIER 3 ===
  {
    id: 'breaker_seal',
    tier: 3,
    price: CONSUMABLE_PRICE_BY_TIER[3],
    nameKey: 'cons.breaker_seal.name',
    descKey: 'cons.breaker_seal.desc',
    drawbackKey: 'cons.breaker_seal.drawback',
    targetMode: 'none',
  },
  {
    id: 'phantom_die',
    tier: 3,
    price: CONSUMABLE_PRICE_BY_TIER[3],
    nameKey: 'cons.phantom_die.name',
    descKey: 'cons.phantom_die.desc',
    drawbackKey: 'cons.phantom_die.drawback',
    targetMode: 'virtual_die_rank',
  },
  {
    id: 'fireflask',
    tier: 3,
    price: CONSUMABLE_PRICE_BY_TIER[3],
    nameKey: 'cons.fireflask.name',
    descKey: 'cons.fireflask.desc',
    drawbackKey: 'cons.fireflask.drawback',
    targetMode: 'none',
  },
  {
    id: 'element_overdrive',
    tier: 3,
    price: CONSUMABLE_PRICE_BY_TIER[3],
    nameKey: 'cons.element_overdrive.name',
    descKey: 'cons.element_overdrive.desc',
    drawbackKey: 'cons.element_overdrive.drawback',
    targetMode: 'none',
  },

  // === TIER 4 ===
  {
    id: 'blood_pact',
    tier: 4,
    price: CONSUMABLE_PRICE_BY_TIER[4],
    nameKey: 'cons.blood_pact.name',
    descKey: 'cons.blood_pact.desc',
    drawbackKey: 'cons.blood_pact.drawback',
    targetMode: 'none',
  },
];

let consCounter = 1;

export function createConsumableInstance(id        )                 {
  const tmpl = CONSUMABLE_CATALOG.find((c) => c.id === id);
  if (!tmpl) {
    throw new Error(`Unknown consumable: ${id}`);
  }
  consCounter += 1;
  return {
    ...tmpl,
    instanceId: `cons_${id}_${Date.now()}_${consCounter}`,
  };
}

export function generateShopConsumableOffers(
  act           ,
  source               = 'shop',
  count = 3,
  rng               = Math.random,
)                   {
  const templates = pickWeightedByTier(CONSUMABLE_CATALOG, act, source, count, rng);
  return templates.map((t) => {
    consCounter += 1;
    return {
      ...t,
      instanceId: `shop_${t.id}_${consCounter}_${Math.floor(rng() * 1e6)}`,
    };
  });
}
