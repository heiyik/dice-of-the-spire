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
  // === ACT 1 (Tavern Cellar) — Normal Enemies: Fire / Water / Wood ONLY ===
  goblin_cutthroat: {
    templateId: 'goblin_cutthroat',
    nameKey: 'enemy.goblin_cutthroat.name',
    artworkId: 'goblin',
    element: 'wood',
    baseHp: 28,
    isBoss: false,
    intents: [
      { type: 'attack', value: 6 },
      { type: 'shield', value: 0, shieldValue: 7 },
      { type: 'multi_attack', value: 4, hits: 2 },
    ],
  },
  bone_archer: {
    templateId: 'bone_archer',
    nameKey: 'enemy.bone_archer.name',
    artworkId: 'skeleton',
    element: 'water',
    baseHp: 27,
    isBoss: false,
    intents: [
      { type: 'attack', value: 7 },
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
      { type: 'attack', value: 9 },
    ],
  },
  tavern_brute: {
    templateId: 'tavern_brute',
    nameKey: 'enemy.tavern_brute.name',
    artworkId: 'brute',
    element: 'fire',
    baseHp: 42,
    isBoss: false,
    intents: [
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 10 },
      { type: 'shield', value: 0, shieldValue: 9 },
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
  // Act 1 Elites & Boss (mixed elements including Undead)
  gilded_mimic: {
    templateId: 'gilded_mimic',
    nameKey: 'enemy.gilded_mimic.name',
    artworkId: 'mimic',
    element: 'water',
    baseHp: 58,
    isBoss: false,
    intents: [
      { type: 'shield', value: 0, shieldValue: 13 },
      { type: 'multi_attack', value: 5, hits: 2 },
      { type: 'attack', value: 14 },
    ],
  },
  crypt_knight: {
    templateId: 'crypt_knight',
    nameKey: 'enemy.crypt_knight.name',
    artworkId: 'skeleton',
    element: 'undead',
    baseHp: 62,
    isBoss: false,
    intents: [
      { type: 'attack', value: 11 },
      { type: 'shield', value: 0, shieldValue: 12 },
      { type: 'buff_attack', value: 3 },
      { type: 'multi_attack', value: 5, hits: 2 },
    ],
  },
  obsidian_croupier: {
    templateId: 'obsidian_croupier',
    nameKey: 'enemy.obsidian_croupier.name',
    artworkId: 'croupier',
    element: 'undead',
    baseHp: 118,
    isBoss: true,
    intents: [
      { type: 'multi_attack', value: 6, hits: 2 },
      { type: 'shield', value: 0, shieldValue: 16 },
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 16 },
    ],
  },

  // === ACT 2 (Alchemical Forge) — Normal Enemies: Fire / Water / Wood ONLY ===
  clockwork_sentinel: {
    templateId: 'clockwork_sentinel',
    nameKey: 'enemy.clockwork_sentinel.name',
    artworkId: 'sentinel',
    element: 'fire',
    baseHp: 56,
    isBoss: false,
    intents: [
      { type: 'shield', value: 0, shieldValue: 15 },
      { type: 'attack', value: 13 },
      { type: 'multi_attack', value: 7, hits: 2 },
    ],
  },
  plague_alchemist: {
    templateId: 'plague_alchemist',
    nameKey: 'enemy.plague_alchemist.name',
    artworkId: 'alchemist',
    element: 'wood',
    baseHp: 54,
    isBoss: false,
    intents: [
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
      { type: 'buff_attack', value: 3 },
      { type: 'attack', value: 15 },
    ],
  },
  gargoyle_frost: {
    templateId: 'gargoyle_frost',
    nameKey: 'enemy.gargoyle_frost.name',
    artworkId: 'gargoyle',
    element: 'water',
    baseHp: 40,
    isBoss: false,
    intents: [
      { type: 'shield', value: 0, shieldValue: 11 },
      { type: 'attack', value: 11 },
    ],
  },
  gargoyle_ember: {
    templateId: 'gargoyle_ember',
    nameKey: 'enemy.gargoyle_ember.name',
    artworkId: 'gargoyle_fire',
    element: 'fire',
    baseHp: 38,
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
    baseHp: 28,
    isBoss: false,
    intents: [
      { type: 'attack', value: 7 },
      { type: 'multi_attack', value: 4, hits: 2 },
    ],
  },
  // Act 2 Elites & Boss
  iron_juggernaut: {
    templateId: 'iron_juggernaut',
    nameKey: 'enemy.iron_juggernaut.name',
    artworkId: 'juggernaut',
    element: 'water',
    baseHp: 98,
    isBoss: false,
    intents: [
      { type: 'shield', value: 0, shieldValue: 22 },
      { type: 'attack', value: 18 },
      { type: 'buff_attack', value: 4 },
    ],
  },
  ashen_lich: {
    templateId: 'ashen_lich',
    nameKey: 'enemy.ashen_lich.name',
    artworkId: 'reaper',
    element: 'undead',
    baseHp: 98,
    isBoss: false,
    intents: [
      { type: 'attack', value: 16 },
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
      { type: 'buff_attack', value: 4 },
      { type: 'multi_attack', value: 8, hits: 2 },
    ],
  },
  polyhedral_automaton: {
    templateId: 'polyhedral_automaton',
    nameKey: 'enemy.polyhedral_automaton.name',
    artworkId: 'automaton',
    element: 'wood',
    baseHp: 230,
    isBoss: true,
    intents: [
      { type: 'shield', value: 0, shieldValue: 24 },
      { type: 'multi_attack', value: 8, hits: 2 },
      { type: 'buff_attack', value: 4 },
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
      { type: 'attack', value: 21 },
    ],
  },

  // === ACT 3 (Tower of Fate) — Normal Enemies: Fire / Water / Wood ONLY ===
  void_reaper: {
    templateId: 'void_reaper',
    nameKey: 'enemy.void_reaper.name',
    artworkId: 'reaper',
    element: 'fire',
    baseHp: 94,
    isBoss: false,
    intents: [
      { type: 'attack', value: 18 },
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
      { type: 'multi_attack', value: 9, hits: 2 },
    ],
  },
  hexer_tide: {
    templateId: 'hexer_tide',
    nameKey: 'enemy.hexer_tide.name',
    artworkId: 'hexer_water',
    element: 'water',
    baseHp: 58,
    isBoss: false,
    intents: [
      { type: 'shield', value: 0, shieldValue: 18 },
      { type: 'attack', value: 14 },
    ],
  },
  hexer_briar: {
    templateId: 'hexer_briar',
    nameKey: 'enemy.hexer_briar.name',
    artworkId: 'hexer_wood',
    element: 'wood',
    baseHp: 58,
    isBoss: false,
    intents: [
      { type: 'buff_attack', value: 4 },
      { type: 'attack', value: 14 },
    ],
  },
  shadow_stalker: {
    templateId: 'shadow_stalker',
    nameKey: 'enemy.shadow_stalker.name',
    artworkId: 'stalker',
    element: 'wood',
    baseHp: 44,
    isBoss: false,
    intents: [
      { type: 'attack', value: 10 },
      { type: 'multi_attack', value: 6, hits: 2 },
    ],
  },
  // Act 3 Elites & Boss
  crimson_warden: {
    templateId: 'crimson_warden',
    nameKey: 'enemy.crimson_warden.name',
    artworkId: 'warden',
    element: 'fire',
    baseHp: 150,
    isBoss: false,
    intents: [
      { type: 'shield', value: 0, shieldValue: 26 },
      { type: 'multi_attack', value: 10, hits: 2 },
      { type: 'attack', value: 24 },
    ],
  },
  void_harbinger: {
    templateId: 'void_harbinger',
    nameKey: 'enemy.void_harbinger.name',
    artworkId: 'stalker',
    element: 'undead',
    baseHp: 152,
    isBoss: false,
    intents: [
      { type: 'multi_attack', value: 9, hits: 2 },
      { type: 'shield', value: 0, shieldValue: 24 },
      { type: 'buff_attack', value: 5 },
      { type: 'attack', value: 23 },
    ],
  },
  octavia_boss: {
    templateId: 'octavia_boss',
    nameKey: 'enemy.octavia_boss.name',
    artworkId: 'octavia',
    element: 'undead',
    baseHp: 350,
    isBoss: true,
    intents: [
      { type: 'multi_attack', value: 9, hits: 3 },
      { type: 'shield', value: 0, shieldValue: 28 },
      { type: 'summon_totem', value: 0 },
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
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
      { type: 'shield', value: 0, shieldValue: 14 },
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
      { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 },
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
  const rawFirst = arch.intents[0];
  const firstIntent = {
    ...rawFirst,
    value: rawFirst.value > 0 ? Math.max(1, Math.round(rawFirst.value * (1 + (scale - 1) * 0.75))) : 0,
    shieldValue: rawFirst.shieldValue
      ? Math.round(rawFirst.shieldValue * (1 + (scale - 1) * 0.6))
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
    damageReductionTurns: 0,
    damageReductionPct: 0,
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
  const endlessExtra = Math.max(0, stage - 30);
  const endlessScale = Math.pow(1.18, endlessExtra);
  const act = stage <= 10 ? 1 : stage <= 20 ? 2 : 3;
  const posInAct = (Math.max(1, stage) - 1) % 10;

  if (isBoss) {
    if (act === 1) return [instantiateEnemy('obsidian_croupier', endlessScale)];
    if (act === 2) return [instantiateEnemy('polyhedral_automaton', endlessScale)];
    return [
      instantiateEnemy('octavia_boss', endlessScale),
      instantiateEnemy('fate_totem_fire', endlessScale),
    ];
  }

  if (isElite) {
    const eliteScale = (0.95 + posInAct * 0.015) * endlessScale;
    const rollUndead = rng() < 0.5;
    if (act === 1) {
      return [instantiateEnemy(rollUndead ? 'crypt_knight' : 'gilded_mimic', eliteScale)];
    }
    if (act === 2) {
      return [instantiateEnemy(rollUndead ? 'ashen_lich' : 'iron_juggernaut', eliteScale)];
    }
    return [instantiateEnemy(rollUndead ? 'void_harbinger' : 'crimson_warden', eliteScale)];
  }

  // Normal encounters — Fire/Water/Wood ONLY, scaled gently across each 10-stage act
  const normalScale = (stage === 1 ? 0.9 : 0.86 + posInAct * 0.032) * endlessScale;

  if (stage === 1) {
    return [instantiateEnemy(rng() < 0.5 ? 'goblin_cutthroat' : 'bone_archer', 0.9)];
  }

  if (act === 1) {
    const pools = [
      ['goblin_cutthroat', 'bone_archer'],
      ['tavern_brute'],
      ['blood_hound', 'blood_hound', 'blood_hound'],
      ['goblin_cutthroat', 'blood_hound'],
    ];
    const pack = pools[Math.floor(rng() * pools.length)];
    return pack.map((id) => instantiateEnemy(id, normalScale));
  }

  if (act === 2) {
    const pools = [
      ['clockwork_sentinel'],
      ['plague_alchemist', 'forge_wisp'],
      ['gargoyle_frost', 'gargoyle_ember'],
      ['forge_wisp', 'forge_wisp', 'forge_wisp'],
    ];
    const pack = pools[Math.floor(rng() * pools.length)];
    return pack.map((id) => instantiateEnemy(id, normalScale));
  }

  const pools3 = [
    ['void_reaper'],
    ['hexer_tide', 'hexer_briar'],
    ['shadow_stalker', 'shadow_stalker', 'shadow_stalker'],
    ['void_reaper', 'shadow_stalker'],
  ];
  const pack3 = pools3[Math.floor(rng() * pools3.length)];
  return pack3.map((id) => instantiateEnemy(id, normalScale));
}
