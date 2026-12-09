import type { EnemyElement, EnemyIntent, EnemyState } from '../types';

export interface EnemyArchetype {
  templateId: string;
  nameKey: string;
  artworkId: string;
  element: EnemyElement;
  baseHp: number;
  isBoss: boolean;
  intents: EnemyIntent[];
}

export const ENEMY_ARCHETYPES: Record<string, EnemyArchetype> = {
  // === ACT 1 (Tavern Cellar) ===
  goblin_cutthroat: {
    templateId: 'goblin_cutthroat',
    nameKey: 'enemy.goblin_cutthroat.name',
    artworkId: 'goblin',
    element: 'wood',
    baseHp: 30,
    isBoss: false,
    intents: [
      { type: 'attack', value: 7 },
      { type: 'shield', value: 5, shieldValue: 6 },
      { type: 'multi_attack', value: 4, hits: 2 },
    ],
  },
  bone_archer: {
    templateId: 'bone_archer',
    nameKey: 'enemy.bone_archer.name',
    artworkId: 'skeleton',
    element: 'undead',
    baseHp: 28,
    isBoss: false,
    intents: [
      { type: 'attack', value: 8 },
      { type: 'debuff_weak', value: 6 },
      { type: 'attack', value: 10 },
    ],
  },
  tavern_brute: {
    templateId: 'tavern_brute',
    nameKey: 'enemy.tavern_brute.name',
    artworkId: 'brute',
    element: 'fire',
    baseHp: 44,
    isBoss: false,
    intents: [
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 11 },
      { type: 'shield', value: 7, shieldValue: 8 },
    ],
  },
  gilded_mimic: {
    templateId: 'gilded_mimic',
    nameKey: 'enemy.gilded_mimic.name',
    artworkId: 'mimic',
    element: 'water',
    baseHp: 58,
    isBoss: false,
    intents: [
      { type: 'shield', value: 6, shieldValue: 12 },
      { type: 'multi_attack', value: 5, hits: 2 },
      { type: 'attack', value: 14 },
    ],
  },
  blood_hound: {
    templateId: 'blood_hound',
    nameKey: 'enemy.blood_hound.name',
    artworkId: 'hound',
    element: 'fire',
    baseHp: 19,
    isBoss: false,
    intents: [
      { type: 'attack', value: 5 },
      { type: 'attack', value: 6 },
    ],
  },
  obsidian_croupier: {
    templateId: 'obsidian_croupier',
    nameKey: 'enemy.obsidian_croupier.name',
    artworkId: 'croupier',
    element: 'undead',
    baseHp: 112,
    isBoss: true,
    intents: [
      { type: 'multi_attack', value: 6, hits: 2 },
      { type: 'shield', value: 9, shieldValue: 14 },
      { type: 'debuff_weak', value: 10 },
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 16 },
    ],
  },

  // === ACT 2 (Alchemical Forge) ===
  clockwork_sentinel: {
    templateId: 'clockwork_sentinel',
    nameKey: 'enemy.clockwork_sentinel.name',
    artworkId: 'sentinel',
    element: 'fire',
    baseHp: 54,
    isBoss: false,
    intents: [
      { type: 'shield', value: 8, shieldValue: 14 },
      { type: 'attack', value: 13 },
      { type: 'multi_attack', value: 7, hits: 2 },
    ],
  },
  plague_alchemist: {
    templateId: 'plague_alchemist',
    nameKey: 'enemy.plague_alchemist.name',
    artworkId: 'alchemist',
    element: 'wood',
    baseHp: 52,
    isBoss: false,
    intents: [
      { type: 'debuff_weak', value: 10 },
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 15 },
    ],
  },
  gargoyle_frost: {
    templateId: 'gargoyle_frost',
    nameKey: 'enemy.gargoyle_frost.name',
    artworkId: 'gargoyle',
    element: 'water',
    baseHp: 38,
    isBoss: false,
    intents: [
      { type: 'shield', value: 6, shieldValue: 10 },
      { type: 'attack', value: 11 },
    ],
  },
  gargoyle_ember: {
    templateId: 'gargoyle_ember',
    nameKey: 'enemy.gargoyle_ember.name',
    artworkId: 'gargoyle_fire',
    element: 'fire',
    baseHp: 36,
    isBoss: false,
    intents: [
      { type: 'attack', value: 10 },
      { type: 'buff_attack', value: 3 },
    ],
  },
  forge_wisp: {
    templateId: 'forge_wisp',
    nameKey: 'enemy.forge_wisp.name',
    artworkId: 'wisp',
    element: 'fire',
    baseHp: 26,
    isBoss: false,
    intents: [
      { type: 'attack', value: 7 },
      { type: 'multi_attack', value: 4, hits: 2 },
    ],
  },
  iron_juggernaut: {
    templateId: 'iron_juggernaut',
    nameKey: 'enemy.iron_juggernaut.name',
    artworkId: 'juggernaut',
    element: 'water',
    baseHp: 96,
    isBoss: false,
    intents: [
      { type: 'shield', value: 10, shieldValue: 22 },
      { type: 'attack', value: 18 },
      { type: 'buff_attack', value: 4 },
    ],
  },
  polyhedral_automaton: {
    templateId: 'polyhedral_automaton',
    nameKey: 'enemy.polyhedral_automaton.name',
    artworkId: 'automaton',
    element: 'wood',
    baseHp: 185,
    isBoss: true,
    intents: [
      { type: 'shield', value: 12, shieldValue: 24 },
      { type: 'multi_attack', value: 8, hits: 2 },
      { type: 'buff_attack', value: 4 },
      { type: 'attack', value: 21 },
    ],
  },

  // === ACT 3 (Tower of Fate) ===
  void_reaper: {
    templateId: 'void_reaper',
    nameKey: 'enemy.void_reaper.name',
    artworkId: 'reaper',
    element: 'undead',
    baseHp: 92,
    isBoss: false,
    intents: [
      { type: 'attack', value: 18 },
      { type: 'debuff_weak', value: 13 },
      { type: 'multi_attack', value: 9, hits: 2 },
    ],
  },
  hexer_tide: {
    templateId: 'hexer_tide',
    nameKey: 'enemy.hexer_tide.name',
    artworkId: 'hexer_water',
    element: 'water',
    baseHp: 56,
    isBoss: false,
    intents: [
      { type: 'shield', value: 9, shieldValue: 16 },
      { type: 'debuff_weak', value: 11 },
    ],
  },
  hexer_briar: {
    templateId: 'hexer_briar',
    nameKey: 'enemy.hexer_briar.name',
    artworkId: 'hexer_wood',
    element: 'wood',
    baseHp: 56,
    isBoss: false,
    intents: [
      { type: 'buff_attack', value: 4 },
      { type: 'attack', value: 14 },
    ],
  },
  crimson_warden: {
    templateId: 'crimson_warden',
    nameKey: 'enemy.crimson_warden.name',
    artworkId: 'warden',
    element: 'fire',
    baseHp: 148,
    isBoss: false,
    intents: [
      { type: 'shield', value: 12, shieldValue: 24 },
      { type: 'multi_attack', value: 10, hits: 2 },
      { type: 'attack', value: 24 },
    ],
  },
  shadow_stalker: {
    templateId: 'shadow_stalker',
    nameKey: 'enemy.shadow_stalker.name',
    artworkId: 'stalker',
    element: 'undead',
    baseHp: 42,
    isBoss: false,
    intents: [
      { type: 'attack', value: 10 },
      { type: 'multi_attack', value: 6, hits: 2 },
    ],
  },
  octavia_boss: {
    templateId: 'octavia_boss',
    nameKey: 'enemy.octavia_boss.name',
    artworkId: 'octavia',
    element: 'undead',
    baseHp: 275,
    isBoss: true,
    intents: [
      { type: 'multi_attack', value: 9, hits: 3 },
      { type: 'shield', value: 15, shieldValue: 26 },
      { type: 'summon_totem', value: 12 },
      { type: 'debuff_weak', value: 18 },
      { type: 'attack', value: 26 },
    ],
  },
  fate_totem_fire: {
    templateId: 'fate_totem_fire',
    nameKey: 'enemy.fate_totem_fire.name',
    artworkId: 'totem',
    element: 'fire',
    baseHp: 38,
    isBoss: false,
    intents: [
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 10 },
    ],
  },
  fate_totem_water: {
    templateId: 'fate_totem_water',
    nameKey: 'enemy.fate_totem_water.name',
    artworkId: 'totem_water',
    element: 'water',
    baseHp: 38,
    isBoss: false,
    intents: [
      { type: 'shield', value: 7, shieldValue: 12 },
      { type: 'attack', value: 9 },
    ],
  },
  fate_totem_wood: {
    templateId: 'fate_totem_wood',
    nameKey: 'enemy.fate_totem_wood.name',
    artworkId: 'totem_wood',
    element: 'wood',
    baseHp: 38,
    isBoss: false,
    intents: [
      { type: 'debuff_weak', value: 8 },
      { type: 'attack', value: 9 },
    ],
  },
};

let enemyUid = 1;

export function instantiateEnemy(templateId: string, scale = 1): EnemyState {
  const arch = ENEMY_ARCHETYPES[templateId];
  if (!arch) {
    throw new Error(`Unknown enemy template: ${templateId}`);
  }
  enemyUid += 1;
  const maxHp = Math.max(10, Math.round(arch.baseHp * scale));
  const firstIntent = {
    ...arch.intents[0],
    value: Math.max(1, Math.round(arch.intents[0].value * (1 + (scale - 1) * 0.75))),
    shieldValue: arch.intents[0].shieldValue
      ? Math.round(arch.intents[0].shieldValue * (1 + (scale - 1) * 0.6))
      : undefined,
  };
  return {
    id: `enemy_${templateId}_${enemyUid}`,
    templateId: arch.templateId,
    nameKey: arch.nameKey,
    artworkId: arch.artworkId,
    element: arch.element,
    isBoss: arch.isBoss,
    maxHp,
    hp: maxHp,
    shield: 0,
    attackBonus: 0,
    vulnerableTurns: 0,
    weakTurns: 0,
    stunned: false,
    intent: firstIntent,
    intentPatternIndex: 0,
  };
}

export function generateEncounterEnemies(
  stage: number,
  isElite: boolean,
  isBoss: boolean,
  rng: () => number = Math.random,
): EnemyState[] {
  const endlessExtra = Math.max(0, stage - 15);
  const endlessScale = Math.pow(1.18, endlessExtra);
  const act = stage <= 5 ? 1 : stage <= 10 ? 2 : 3;

  if (isBoss) {
    if (act === 1) return [instantiateEnemy('obsidian_croupier', endlessScale)];
    if (act === 2) return [instantiateEnemy('polyhedral_automaton', endlessScale)];
    return [
      instantiateEnemy('octavia_boss', endlessScale),
      instantiateEnemy('fate_totem_fire', endlessScale),
    ];
  }

  if (isElite) {
    if (act === 1) return [instantiateEnemy('gilded_mimic', endlessScale)];
    if (act === 2) return [instantiateEnemy('iron_juggernaut', endlessScale)];
    return [instantiateEnemy('crimson_warden', endlessScale)];
  }

  // Normal encounters — include both single-target and multi-enemy packs so AOE matters!
  if (stage === 1) {
    return [instantiateEnemy(rng() < 0.5 ? 'goblin_cutthroat' : 'bone_archer', 0.92)];
  }

  if (act === 1) {
    const pools = [
      ['goblin_cutthroat', 'bone_archer'],
      ['tavern_brute'],
      ['blood_hound', 'blood_hound', 'blood_hound'],
      ['goblin_cutthroat', 'blood_hound'],
    ];
    const pack = pools[Math.floor(rng() * pools.length)];
    return pack.map((id) => instantiateEnemy(id, endlessScale));
  }

  if (act === 2) {
    const pools = [
      ['clockwork_sentinel'],
      ['plague_alchemist', 'forge_wisp'],
      ['gargoyle_frost', 'gargoyle_ember'],
      ['forge_wisp', 'forge_wisp', 'forge_wisp'],
    ];
    const pack = pools[Math.floor(rng() * pools.length)];
    return pack.map((id) => instantiateEnemy(id, endlessScale));
  }

  const pools3 = [
    ['void_reaper'],
    ['hexer_tide', 'hexer_briar'],
    ['shadow_stalker', 'shadow_stalker', 'shadow_stalker'],
    ['void_reaper', 'shadow_stalker'],
  ];
  const pack3 = pools3[Math.floor(rng() * pools3.length)];
  return pack3.map((id) => instantiateEnemy(id, endlessScale));
}
