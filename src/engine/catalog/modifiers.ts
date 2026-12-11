import type { StageModifier, StageModifierDifficulty, StageModifierId } from '../types';

export const STAGE_MODIFIERS: Record<StageModifierId, StageModifier> = {
  // === ELITE (Medium Difficulty) ===
  elite_blunt_blade: {
    id: 'elite_blunt_blade',
    difficulty: 'elite',
    nameKey: 'mod.elite_blunt_blade.name',
    descKey: 'mod.elite_blunt_blade.desc',
    baseDamageDelta: -2,
  },
  elite_iron_vanguard: {
    id: 'elite_iron_vanguard',
    difficulty: 'elite',
    nameKey: 'mod.elite_iron_vanguard.name',
    descKey: 'mod.elite_iron_vanguard.desc',
    enemyStartShieldByAct: [10, 15, 20],
  },
  elite_blood_reroll: {
    id: 'elite_blood_reroll',
    difficulty: 'elite',
    nameKey: 'mod.elite_blood_reroll.name',
    descKey: 'mod.elite_blood_reroll.desc',
    rerollSelfDamage: 3,
  },
  elite_weakening_mist: {
    id: 'elite_weakening_mist',
    difficulty: 'elite',
    nameKey: 'mod.elite_weakening_mist.name',
    descKey: 'mod.elite_weakening_mist.desc',
    startPlayerWeakTurns: 1,
  },
  elite_dull_color: {
    id: 'elite_dull_color',
    difficulty: 'elite',
    nameKey: 'mod.elite_dull_color.name',
    descKey: 'mod.elite_dull_color.desc',
    nonElementalMult: 0.8,
  },

  // === BOSS (High Difficulty) ===
  boss_four_dice_shackle: {
    id: 'boss_four_dice_shackle',
    difficulty: 'boss',
    nameKey: 'mod.boss_four_dice_shackle.name',
    descKey: 'mod.boss_four_dice_shackle.desc',
    maxPlayDice: 4,
  },
  boss_abyssal_pressure: {
    id: 'boss_abyssal_pressure',
    difficulty: 'boss',
    nameKey: 'mod.boss_abyssal_pressure.name',
    descKey: 'mod.boss_abyssal_pressure.desc',
    baseDamageDelta: -4,
  },
  boss_fate_lock: {
    id: 'boss_fate_lock',
    difficulty: 'boss',
    nameKey: 'mod.boss_fate_lock.name',
    descKey: 'mod.boss_fate_lock.desc',
    rerollDisabled: true,
    chargeDisabled: true,
  },
  boss_blood_toll: {
    id: 'boss_blood_toll',
    difficulty: 'boss',
    nameKey: 'mod.boss_blood_toll.name',
    descKey: 'mod.boss_blood_toll.desc',
    playHandSelfDamage: 3,
  },
  boss_shatter_aura: {
    id: 'boss_shatter_aura',
    difficulty: 'boss',
    nameKey: 'mod.boss_shatter_aura.name',
    descKey: 'mod.boss_shatter_aura.desc',
    shieldGainMult: 0.5,
  },
};

export const ELITE_MODIFIER_IDS: StageModifierId[] = [
  'elite_blunt_blade',
  'elite_iron_vanguard',
  'elite_blood_reroll',
  'elite_weakening_mist',
  'elite_dull_color',
];

export const BOSS_MODIFIER_IDS: StageModifierId[] = [
  'boss_four_dice_shackle',
  'boss_abyssal_pressure',
  'boss_fate_lock',
  'boss_blood_toll',
  'boss_shatter_aura',
];

export function getStageModifier(id: StageModifierId | null | undefined): StageModifier | null {
  if (!id) return null;
  return STAGE_MODIFIERS[id] ?? null;
}

export function rollStageModifier(
  difficulty: StageModifierDifficulty,
  rng: () => number = Math.random,
): StageModifier {
  const pool = difficulty === 'boss' ? BOSS_MODIFIER_IDS : ELITE_MODIFIER_IDS;
  const rawIdx = Math.floor(rng() * pool.length);
  const idx = Math.max(0, Math.min(pool.length - 1, rawIdx));
  return STAGE_MODIFIERS[pool[idx]];
}
