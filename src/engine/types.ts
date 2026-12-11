export type SuitColor = 'ruby' | 'sapphire' | 'emerald' | 'topaz';
export type ElementType = 'fire' | 'water' | 'wood' | 'light';
export type EnemyElement = 'fire' | 'water' | 'wood' | 'undead';
export type RankValue = 1 | 2 | 3 | 4 | 5 | 6;
export type Tier = 1 | 2 | 3 | 4;
export type HeroClassId = 'warrior' | 'wizard' | 'rogue';

export type StageModifierDifficulty = 'elite' | 'boss';
export type StageModifierId =
  | 'elite_blunt_blade'
  | 'elite_iron_vanguard'
  | 'elite_blood_reroll'
  | 'elite_weakening_mist'
  | 'elite_dull_color'
  | 'boss_four_dice_shackle'
  | 'boss_abyssal_pressure'
  | 'boss_fate_lock'
  | 'boss_blood_toll'
  | 'boss_shatter_aura';

export interface StageModifier {
  id: StageModifierId;
  difficulty: StageModifierDifficulty;
  nameKey: string;
  descKey: string;
  baseDamageDelta?: number;
  enemyStartShieldByAct?: [number, number, number];
  rerollSelfDamage?: number;
  startPlayerWeakTurns?: number;
  nonElementalMult?: number;
  maxPlayDice?: number;
  rerollDisabled?: boolean;
  chargeDisabled?: boolean;
  playHandSelfDamage?: number;
  shieldGainMult?: number;
}

export type PokerHandType =
  | 'high_card'
  | 'one_pair'
  | 'two_pair'
  | 'three_of_a_kind'
  | 'flush'
  | 'straight'
  | 'full_house'
  | 'four_of_a_kind'
  | 'straight_flush'
  | 'five_of_a_kind';

export type FaceEffectType =
  | 'none'
  | 'flat_damage'
  | 'mult_damage'
  | 'aoe'
  | 'abyss_aoe'
  | 'shield'
  | 'heal'
  | 'gold'
  | 'reroll_charge'
  | 'vulnerable'
  | 'element_resonance'
  | 'shield_thorns'
  | 'echo_spark';

export interface FaceDrawback {
  selfDamage?: number;
  flatDamagePenalty?: number;
  baseDamagePercentPenalty?: number;
  minBasePenalty?: number;
  blockHandShield?: boolean;
  shieldDelta?: number;
  nextTurnRerollDelta?: number;
  clearAllShield?: boolean;
}

export interface DieFace {
  id: string;
  templateId: string;
  isStarter: boolean;
  isShieldPips?: boolean;
  tier: Tier | 0;
  nameKey: string;
  descKey: string;
  drawbackKey?: string;
  ranks: RankValue[];
  suits: SuitColor[];
  rankKind: 'single' | 'dual' | 'odd' | 'even' | 'wild';
  suitKind: 'none' | 'single' | 'dual' | 'wild';
  effect: FaceEffectType;
  effectValue?: number;
  resonanceElement?: ElementType;
  drawback?: FaceDrawback;
  badgeText?: string;
}

export interface Die {
  id: string;
  index: number;
  faces: [DieFace, DieFace, DieFace, DieFace, DieFace, DieFace];
  isVirtual?: boolean;
}

export interface EquipmentEffects {
  maxHpBonus?: number;
  consumableSlotBonus?: number;
  startCombatShield?: number;
  startCombatSelfDamage?: number;
  turnStartSelfDamage?: number;
  turnEndSelfDamage?: number;
  maxRerollBonus?: number;
  minRerollsPerStage?: number;
  healMultiplierDelta?: number;
  winHeal?: number;
  finalDamageMult?: number;
  allHandMult?: number;
  handMults?: Partial<Record<PokerHandType, number>>;
  scalingHands?: Partial<Record<PokerHandType, number>>;
  shieldDamageRatio?: number;
  shieldGainDelta?: number;
  blockShieldOnHands?: PokerHandType[];
  forcedElements?: ElementType[];
  elementDamageMults?: Partial<Record<ElementType, number>>;
  counterMultiplierOverride?: number;
  elementalFlatDamage?: number;
  nonElementalFinalMult?: number;
  freeShopRerollPerShop?: number;
  elementalAllDamageMult?: number;
  shieldReflectRatio?: number;
  flatBaseDamageDelta?: number;
  extraMultiHitEchoRatio?: number;
  multiHitFlatBonus?: number;
  multiHitScalingBonus?: number;
  multiHitShieldGain?: number;
  elemComboStepOverride?: number;
  counterHeal?: number;
  startCombatAutoWeaknessInfuse?: boolean;
}

export interface EquipmentItem {
  id: string;
  tier: Tier;
  price: number;
  nameKey: string;
  descKey: string;
  drawbackKey?: string;
  effects: EquipmentEffects;
}

export type ConsumableTargetMode =
  | 'none'
  | 'enemy'
  | 'die_rank'
  | 'die_suit'
  | 'virtual_die_rank'
  | 'choose_element';

export interface ConsumableItem {
  id: string;
  instanceId: string;
  tier: Tier;
  price: number;
  nameKey: string;
  descKey: string;
  drawbackKey?: string;
  targetMode: ConsumableTargetMode;
}

export interface PokerHandDefinition {
  type: PokerHandType;
  tierOrder: number;
  baseDamage: number;
  isAoe: boolean;
  isPiercing: boolean;
  hitCount: number;
  isSplitAoeThenRandom?: boolean;
  shieldGain: number;
  healGain: number;
  vulnerableTurns: number;
  stunApplied: boolean;
}

export type EnemyIntentType =
  | 'attack'
  | 'multi_attack'
  | 'shield'
  | 'damage_reduction'
  | 'buff_attack'
  | 'summon_totem';

export interface EnemyIntent {
  type: EnemyIntentType;
  value: number;
  hits?: number;
  shieldValue?: number;
  damageReductionPct?: number;
}

export interface EnemyActionEvent {
  enemyId: string;
  intentType: EnemyIntentType;
  damageToPlayer: number;
  blockedByShield: number;
  hits: number;
  shieldGained: number;
  buffValue: number;
  damageReductionApplied?: boolean;
  summoned: boolean;
}

export interface EnemyState {
  id: string;
  templateId: string;
  nameKey: string;
  artworkId: string;
  element: EnemyElement;
  isBoss: boolean;
  maxHp: number;
  hp: number;
  shield: number;
  attackBonus: number;
  damageReductionTurns: number;
  damageReductionPct: number;
  vulnerableTurns: number;
  weakTurns: number;
  stunned: boolean;
  intent: EnemyIntent;
  intentPatternIndex: number;
}

export interface CombatDieRoll {
  dieIndex: number;
  rolledFaceIndex: number; // 0..5
  rollNonce: number;
  overrideRank?: RankValue;
  overrideSuit?: SuitColor;
  rerollChargeTriggered?: boolean;
}

export interface TargetDamagePreview {
  enemyId: string;
  rawDamage: number;
  effectiveDamage: number;
  isCountered: boolean;
  counterMult: number;
}

export interface HandEvaluation {
  handType: PokerHandType;
  handLevel: number;
  levelBonus: number;
  baseDamage: number;
  scalingBonus: number;
  baseAoePenalty: number;
  totalMult: number;
  chargeMult: number;
  comboStreakApplied: number;
  comboMult: number;
  elemComboStreakApplied: number;
  elemComboMult: number;
  elemComboElement: ElementType | null;
  flatFaceDamage: number;
  shieldDamageBonus: number;
  shieldThornsDamage: number;
  resonanceBonus: number;
  prismElementBonus: number;
  preElementDamage: number;
  isAoe: boolean;
  isPiercing: boolean;
  isSplitAoeThenRandom: boolean;
  hitCount: number;
  extraEchoHits: number;
  extraEchoRatio: number;
  multiHitFlatBonus: number;
  extraElemComboSteps: number;
  shieldGain: number;
  healGain: number;
  goldGain: number;
  vulnerableTurns: number;
  stunApplied: boolean;
  selfDamage: number;
  nextTurnRerollPenalty: number;
  clearAllShield: boolean;
  naturalElement: ElementType | null;
  attackElements: ElementType[];
  formingIndices: number[];
  targetPreviews: TargetDamagePreview[];
  totalEffectiveDamage: number;
}

export interface HandEvaluationResult {
  best: HandEvaluation;
  alternatives: HandEvaluation[];
}

export interface HitVfxEvent {
  enemyId: string;
  damage: number;
  isCountered: boolean;
  counterMult: number;
  isAoe?: boolean;
  isReflect?: boolean;
}

export interface LastPlayedSummary {
  eventId: number;
  handType: PokerHandType;
  totalDamage: number;
  attackElements: ElementType[];
  counteredEnemyIds: string[];
  isAoe: boolean;
  hitCount: number;
  shieldGain: number;
  healGain: number;
  selfDamage: number;
  targetEvents: {
    enemyId: string;
    damage: number;
    isCountered: boolean;
    counterMult: number;
  }[];
  hitEvents?: HitVfxEvent[];
}

export interface CombatState {
  stage: number;
  isElite: boolean;
  isBoss: boolean;
  stageModifierId: StageModifierId | null;
  turn: number;
  enemies: EnemyState[];
  rolls: CombatDieRoll[];
  virtualDie: Die | null;
  selectedDiceIndices: number[];
  lastPlayedIndices: number[];
  chargedNextHand: boolean;
  pendingChargeBuff: boolean;
  pendingHeldIndices: number[];
  lastComboHandType: PokerHandType | null;
  comboStreak: number;
  lastComboElements: ElementType[];
  elemComboStreak: number;
  playerWeakTurns: number;
  handPlayedThisTurn: boolean;
  activeTurnInfusedElements: ElementType[];
  nextHandDamageMult: number;
  nextElementalDamageMult: number;
  preferredHandOverride: PokerHandType | null;
  combatLog: CombatLogEntry[];
  goldEarnedInCombat: number;
  lastPlayedSummary?: LastPlayedSummary;
  lastEnemyDamageToPlayer?: number;
  lastEnemyActions?: EnemyActionEvent[];
}

export interface CombatLogEntry {
  id: string;
  key: string;
  params?: Record<string, string | number>;
}

export type RouteNodeType = 'combat' | 'elite' | 'shop' | 'rest' | 'event' | 'boss';

export interface RouteOption {
  id: string;
  type: RouteNodeType;
  titleKey: string;
  descKey: string;
  stageModifierId?: StageModifierId;
}

export interface ActMapNode {
  id: string;
  stage: number;
  lane: 0 | 1 | 2 | 3;
  type: RouteNodeType;
  titleKey: string;
  descKey: string;
  nextIds: string[];
  stageModifierId?: StageModifierId;
}

export interface ActMap {
  act: 1 | 2 | 3;
  startStage: number;
  nodes: ActMapNode[];
  visitedNodeIds: string[];
  currentNodeId: string | null;
}

export interface CustomizeDraft {
  entrySnapshot: Die[];
  entryTray: DieFace[];
  dice: Die[];
  tray: DieFace[];
  selectedDieIndex: number;
  selectedFaceIndex: number;
  selectedTrayFaceId: string | null;
  swapSource: { dieIndex: number; faceIndex: number } | null;
  lastErrorKey: string | null;
}

export interface ShopState {
  equipmentOffers: (EquipmentItem | null)[];
  consumableOffers: (ConsumableItem | null)[];
  tomeOffers: (PokerHandType | null)[];
  rerollCost: number;
  freeRerollsRemaining: number;
}

export interface EventChoice {
  id: string;
  labelKey: string;
  descKey: string;
  requiresGold?: number;
}

export interface EventState {
  templateId: string;
  titleKey: string;
  descKey: string;
  choices: EventChoice[];
  resolvedTextKey?: string;
}

export type GamePhase =
  | 'title'
  | 'combat'
  | 'face_reward'
  | 'equip_reward'
  | 'customize'
  | 'route_select'
  | 'shop'
  | 'rest'
  | 'event'
  | 'victory'
  | 'defeat';

export interface RunStats {
  stagesCleared: number;
  enemiesDefeated: number;
  handsPlayed: number;
  highestSingleHandDamage: number;
  facesCustomized: number;
  goldSpent: number;
}

export interface RunState {
  version: number;
  seed: number;
  heroClass: HeroClassId;
  phase: GamePhase;
  stage: number; // 1..30+
  act: 1 | 2 | 3;
  isEndless: boolean;
  maxHp: number;
  hp: number;
  shield: number;
  gold: number;
  rerollsLeft: number;
  dice: Die[];
  equipment: EquipmentItem[];
  consumables: ConsumableItem[];
  scalingBonuses: Partial<Record<PokerHandType, number>>;
  handLevels: Record<PokerHandType, number>;
  combat: CombatState | null;
  faceRewards: DieFace[];
  faceRewardPickCount: number;
  faceRewardPickedIds: string[];
  equipRewards: EquipmentItem[];
  pendingBossEquipId: string | null;
  customizeDraft: CustomizeDraft | null;
  routeOptions: RouteOption[];
  actMap: ActMap | null;
  shop: ShopState | null;
  event: EventState | null;
  pendingNodeType: RouteNodeType;
  stats: RunStats;
}
