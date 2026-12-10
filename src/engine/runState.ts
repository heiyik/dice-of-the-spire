import { generateShopConsumableOffers, createConsumableInstance } from './catalog/consumables';
import { EQUIPMENT_CATALOG, generateShopEquipmentOffers } from './catalog/equipment';
import { generateRandomEvent } from './catalog/events';
import { generateFaceRewardChoices } from './catalog/faces';
import { rollStageModifier } from './catalog/modifiers';
import { applyHeal, getMaxRerolls, startCombat } from './combat';
import {
  BASE_CONSUMABLE_SLOTS,
  BASE_RUN_REROLLS,
  BOSS_SKIP_EQUIP_GOLD,
  MAX_EQUIPMENT_SLOTS,
  MAX_STAGES,
  SAVE_STORAGE_KEY,
  SAVE_VERSION,
  STAGES_PER_ACT,
  STARTING_GOLD,
  STARTING_HP,
  createStartingDice,
} from './constants';
import {
  commitCustomization,
  createCustomizeDraft,
} from './customization';
import type {
  ActMap,
  ActMapNode,
  ConsumableItem,
  DieFace,
  EquipmentItem,
  RouteNodeType,
  RouteOption,
  RunState,
} from './types';

export function getActForStage(stage: number): 1 | 2 | 3 {
  if (stage <= STAGES_PER_ACT) return 1;
  if (stage <= STAGES_PER_ACT * 2) return 2;
  return 3;
}

export function getMaxConsumableSlots(equipment: EquipmentItem[]): number {
  let bonus = 0;
  for (const eq of equipment) {
    if (eq.effects.consumableSlotBonus) bonus += eq.effects.consumableSlotBonus;
  }
  return BASE_CONSUMABLE_SLOTS + bonus;
}

function pickNonConsecutiveColumns(pool: number[], count: number, rng: () => number): number[] {
  const picked: number[] = [];
  let remaining = [...pool];
  for (let i = 0; i < count && remaining.length > 0; i += 1) {
    const raw = Math.floor(rng() * remaining.length);
    const idx = Math.max(0, Math.min(remaining.length - 1, raw));
    const col = remaining[idx];
    picked.push(col);
    remaining = remaining.filter((c) => Math.abs(c - col) >= 2);
  }
  return picked.sort((a, b) => a - b);
}

function pickOptionFromPool<T>(pool: T[], rng: () => number): T {
  const raw = Math.floor(rng() * pool.length);
  const idx = Math.max(0, Math.min(pool.length - 1, raw));
  return pool[idx];
}

function generateMiddleColumnOptions(
  nextStage: number,
  col: number,
  includeShop: boolean,
  includeRest: boolean,
  allowElite: boolean,
  rng: () => number,
): ActMapNode[] {
  const picked: RouteNodeType[] = ['combat'];
  if (includeShop) picked.push('shop');
  if (includeRest) picked.push('rest');

  const fillPool: RouteNodeType[] = allowElite ? ['combat', 'elite', 'event'] : ['combat', 'event'];
  while (picked.length < 3) {
    const available = fillPool.filter(
      (candidate) =>
        !picked.includes(candidate) ||
        (candidate === 'combat' && picked.filter((p) => p === 'combat').length < 2),
    );
    const pool = available.length > 0 ? available : ['combat' as RouteNodeType];
    picked.push(pickOptionFromPool(pool, rng));
  }

  for (let i = picked.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked.map((type, laneIdx) => {
    const mod = type === 'elite' ? rollStageModifier('elite', rng) : null;
    return {
      id: `route_${nextStage}_${col}_${laneIdx}_${type}`,
      stage: nextStage,
      lane: laneIdx as 0 | 1 | 2,
      type,
      titleKey: `route.${type}.title`,
      descKey: `route.${type}.desc`,
      nextIds: [],
      stageModifierId: mod?.id,
    };
  });
}

export function generateActMap(
  act: 1 | 2 | 3,
  startStage: number,
  rng: () => number = Math.random,
): ActMap {
  const nodes: ActMapNode[] = [];
  const stageColumns: ActMapNode[][] = [];

  // Plan 1-2 Shops and 1-2 Rest Bases per 10-stage Act (non-consecutive)
  const shopCount = rng() < 0.5 ? 1 : 2;
  const restCount = rng() < 0.5 ? 1 : 2;

  const shopEligible = startStage === 1 ? [2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8];
  const shopCols = new Set(pickNonConsecutiveColumns(shopEligible, shopCount, rng));

  const lateRestPool = [6, 7, 8];
  const firstRest = pickOptionFromPool(lateRestPool, rng);
  const restCols = new Set<number>([firstRest]);
  if (restCount >= 2) {
    const earlyRestPool = (startStage === 1 ? [2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8]).filter(
      (c) => Math.abs(c - firstRest) >= 2,
    );
    if (earlyRestPool.length > 0) {
      restCols.add(pickOptionFromPool(earlyRestPool, rng));
    }
  }

  for (let col = 0; col < STAGES_PER_ACT; col += 1) {
    const stage = startStage + col;
    if (col === 0 && startStage === 1) {
      const startNode: ActMapNode = {
        id: `map_s1_start`,
        stage: 1,
        lane: 1,
        type: 'combat',
        titleKey: 'route.combat.title',
        descKey: 'route.combat.desc',
        nextIds: [],
      };
      stageColumns.push([startNode]);
      nodes.push(startNode);
    } else if (col === STAGES_PER_ACT - 1) {
      const bossMod = rollStageModifier('boss', rng);
      const bossNode: ActMapNode = {
        id: `route_boss_${stage}`,
        stage,
        lane: 1,
        type: 'boss',
        titleKey: 'route.boss.title',
        descKey: 'route.boss.desc',
        nextIds: [],
        stageModifierId: bossMod.id,
      };
      stageColumns.push([bossNode]);
      nodes.push(bossNode);
    } else {
      const allowElite = startStage === 1 ? col >= 2 : true;
      const colNodes = generateMiddleColumnOptions(
        stage,
        col,
        shopCols.has(col),
        restCols.has(col),
        allowElite,
        rng,
      );
      stageColumns.push(colNodes);
      nodes.push(...colNodes);
    }
  }

  for (let col = 0; col < STAGES_PER_ACT - 1; col += 1) {
    const nextIds = stageColumns[col + 1].map((n) => n.id);
    for (const n of stageColumns[col]) {
      n.nextIds = [...nextIds];
    }
  }

  return {
    act,
    startStage,
    nodes,
    visitedNodeIds: [],
    currentNodeId: null,
  };
}

export function createNewRun(seed = Date.now(), rng: () => number = Math.random): RunState {
  const actMap = generateActMap(1, 1, rng);
  const startNode = actMap.nodes.find((n) => n.stage === 1) ?? null;
  if (startNode) {
    actMap.visitedNodeIds = [startNode.id];
    actMap.currentNodeId = startNode.id;
  }

  const initialRun: RunState = {
    version: SAVE_VERSION,
    seed,
    phase: 'combat',
    stage: 1,
    act: 1,
    isEndless: false,
    maxHp: STARTING_HP,
    hp: STARTING_HP,
    shield: 0,
    gold: STARTING_GOLD,
    rerollsLeft: BASE_RUN_REROLLS,
    dice: createStartingDice(rng),
    equipment: [],
    consumables: [],
    scalingBonuses: {},
    combat: null,
    faceRewards: [],
    faceRewardPickCount: 1,
    faceRewardPickedIds: [],
    equipRewards: [],
    pendingBossEquipId: null,
    customizeDraft: null,
    routeOptions: [],
    actMap,
    shop: null,
    event: null,
    pendingNodeType: 'combat',
    stats: {
      stagesCleared: 0,
      enemiesDefeated: 0,
      handsPlayed: 0,
      highestSingleHandDamage: 0,
      facesCustomized: 0,
      goldSpent: 0,
    },
  };

  return startCombat(initialRun, 1, false, false, rng, null);
}

/**
 * Called by UI/engine once a combat ends in victory (all enemies HP === 0):
 * - Stage 30 first clear -> Victory screen
 * - Boss -> 3-choose-1 Equipment Reward
 * - Elite -> 4-choose-2 Face Reward
 * - Normal -> 3-choose-1 Face Reward
 */
export function advanceAfterCombatWin(run: RunState, rng: () => number = Math.random): RunState {
  if (!run.combat || !run.combat.enemies.every((e) => e.hp <= 0)) {
    return run;
  }

  if (run.stage === MAX_STAGES && !run.isEndless) {
    return {
      ...run,
      phase: 'victory',
      combat: null,
    };
  }

  if (run.combat.isBoss) {
    const ownedIds = run.equipment.map((e) => e.id);
    const equipRewards = generateShopEquipmentOffers(ownedIds, run.act, 'boss', 3, rng);
    if (equipRewards.length === 0) {
      const { nextAct, actMap, routes } = buildRouteStateForNextStage(run, rng);
      return {
        ...run,
        gold: run.gold + BOSS_SKIP_EQUIP_GOLD,
        phase: 'route_select',
        combat: null,
        equipRewards: [],
        pendingBossEquipId: null,
        routeOptions: routes,
        actMap,
        act: nextAct,
      };
    }
    return {
      ...run,
      phase: 'equip_reward',
      combat: null,
      equipRewards,
      pendingBossEquipId: null,
      faceRewards: [],
      faceRewardPickCount: 1,
      faceRewardPickedIds: [],
    };
  }

  if (run.combat.isElite) {
    const faceRewards = generateFaceRewardChoices(run.act, 'elite', rng, 4);
    return {
      ...run,
      phase: 'face_reward',
      combat: null,
      faceRewards,
      faceRewardPickCount: 2,
      faceRewardPickedIds: [],
    };
  }

  const faceRewards = generateFaceRewardChoices(run.act, 'normal', rng, 3);
  return {
    ...run,
    phase: 'face_reward',
    combat: null,
    faceRewards,
    faceRewardPickCount: 1,
    faceRewardPickedIds: [],
  };
}

export function enterEndlessMode(run: RunState, rng: () => number = Math.random): RunState {
  const ownedIds = run.equipment.map((e) => e.id);
  const equipRewards = generateShopEquipmentOffers(ownedIds, 3, 'boss', 3, rng);
  if (equipRewards.length === 0) {
    const { nextAct, actMap, routes } = buildRouteStateForNextStage(run, rng);
    return {
      ...run,
      isEndless: true,
      gold: run.gold + BOSS_SKIP_EQUIP_GOLD,
      phase: 'route_select',
      routeOptions: routes,
      actMap,
      act: nextAct,
    };
  }
  return {
    ...run,
    isEndless: true,
    phase: 'equip_reward',
    equipRewards,
    pendingBossEquipId: null,
  };
}

export function pickFaceReward(run: RunState, faceId: string): RunState {
  const chosen = run.faceRewards.find((f) => f.id === faceId);
  if (!chosen) return run;

  if (run.faceRewardPickCount <= 1) {
    const draft = createCustomizeDraft(run.dice, [chosen]);
    return {
      ...run,
      phase: 'customize',
      faceRewards: [],
      faceRewardPickCount: 1,
      faceRewardPickedIds: [],
      customizeDraft: draft,
    };
  }

  const already = run.faceRewardPickedIds.includes(faceId);
  const nextPicked = already
    ? run.faceRewardPickedIds.filter((id) => id !== faceId)
    : [...run.faceRewardPickedIds, faceId];

  if (nextPicked.length < run.faceRewardPickCount) {
    return {
      ...run,
      faceRewardPickedIds: nextPicked,
    };
  }

  const pickedFaces = nextPicked
    .map((id) => run.faceRewards.find((f) => f.id === id))
    .filter((f): f is DieFace => Boolean(f));

  const draft = createCustomizeDraft(run.dice, pickedFaces);
  return {
    ...run,
    phase: 'customize',
    faceRewards: [],
    faceRewardPickCount: 1,
    faceRewardPickedIds: [],
    customizeDraft: draft,
  };
}

export function selectPendingBossEquip(
  run: RunState,
  equipId: string,
  rng: () => number = Math.random,
): RunState {
  if (!run.equipRewards.some((e) => e.id === equipId)) return run;
  if (run.equipment.length < MAX_EQUIPMENT_SLOTS) {
    return claimBossEquipmentReward(run, equipId, null, rng);
  }
  return {
    ...run,
    pendingBossEquipId: equipId,
  };
}

export function cancelPendingBossEquip(run: RunState): RunState {
  return {
    ...run,
    pendingBossEquipId: null,
  };
}

export function claimBossEquipmentReward(
  run: RunState,
  equipId: string,
  replaceEquipId: string | null = null,
  rng: () => number = Math.random,
): RunState {
  const incoming = run.equipRewards.find((e) => e.id === equipId);
  if (!incoming) return run;
  if (run.equipment.some((e) => e.id === incoming.id)) return run;

  let nextEquipment = [...run.equipment];
  let nextMaxHp = run.maxHp;
  let nextHp = run.hp;
  let nextGold = run.gold;
  let nextConsumables = [...run.consumables];

  if (nextEquipment.length >= MAX_EQUIPMENT_SLOTS) {
    if (!replaceEquipId) return run;
    const removed = nextEquipment.find((e) => e.id === replaceEquipId);
    if (!removed) return run;
    nextEquipment = nextEquipment.filter((e) => e.id !== replaceEquipId);
    if (removed.effects.maxHpBonus) {
      nextMaxHp = Math.max(15, nextMaxHp - removed.effects.maxHpBonus);
      nextHp = Math.min(nextMaxHp, nextHp);
    }
  }

  nextEquipment.push(incoming);
  if (incoming.effects.maxHpBonus) {
    nextMaxHp = Math.max(15, nextMaxHp + incoming.effects.maxHpBonus);
    if (incoming.effects.maxHpBonus > 0) {
      nextHp = Math.min(nextMaxHp, nextHp + incoming.effects.maxHpBonus);
    } else {
      nextHp = Math.min(nextMaxHp, nextHp);
    }
  }

  let nextRerolls = run.rerollsLeft;
  if (incoming.effects.maxRerollBonus && incoming.effects.maxRerollBonus > 0) {
    nextRerolls += incoming.effects.maxRerollBonus;
  }

  const maxSlotsAfter = getMaxConsumableSlots(nextEquipment);
  while (nextConsumables.length > maxSlotsAfter) {
    const trimmed = nextConsumables.pop();
    if (trimmed) {
      nextGold += Math.floor(trimmed.price * 0.5);
    }
  }

  const { nextAct, actMap, routes } = buildRouteStateForNextStage(run, rng);
  return {
    ...run,
    maxHp: nextMaxHp,
    hp: nextHp,
    gold: nextGold,
    rerollsLeft: nextRerolls,
    equipment: nextEquipment,
    consumables: nextConsumables,
    equipRewards: [],
    pendingBossEquipId: null,
    phase: 'route_select',
    routeOptions: routes,
    actMap,
    act: nextAct,
  };
}

export function skipBossEquipmentForGold(run: RunState, rng: () => number = Math.random): RunState {
  const { nextAct, actMap, routes } = buildRouteStateForNextStage(run, rng);
  return {
    ...run,
    gold: run.gold + BOSS_SKIP_EQUIP_GOLD,
    equipRewards: [],
    pendingBossEquipId: null,
    phase: 'route_select',
    routeOptions: routes,
    actMap,
    act: nextAct,
  };
}

function buildRouteStateForNextStage(
  run: RunState,
  rng: () => number,
): { nextAct: 1 | 2 | 3; actMap: ActMap; routes: RouteOption[] } {
  const nextStage = run.stage + 1;
  const nextAct = getActForStage(nextStage);

  let actMap = run.actMap;
  if (!actMap || nextStage < actMap.startStage || nextStage > actMap.startStage + (STAGES_PER_ACT - 1)) {
    actMap = generateActMap(nextAct, nextStage, rng);
  }

  const stageNodes = actMap.nodes.filter((n) => n.stage === nextStage);
  const routes: RouteOption[] =
    stageNodes.length > 0
      ? stageNodes.map((n) => ({
          id: n.id,
          type: n.type,
          titleKey: n.titleKey,
          descKey: n.descKey,
          stageModifierId: n.stageModifierId,
        }))
      : generateRouteOptions(nextStage, rng);

  return { nextAct, actMap, routes };
}

export function finishCustomizationAndRollRoutes(
  run: RunState,
  rng: () => number = Math.random,
): RunState {
  if (!run.customizeDraft) return run;
  const committed = commitCustomization(run.customizeDraft);
  const { nextAct, actMap, routes } = buildRouteStateForNextStage(run, rng);

  return {
    ...run,
    dice: committed.dice,
    customizeDraft: null,
    phase: 'route_select',
    routeOptions: routes,
    actMap,
    stats: {
      ...run.stats,
      facesCustomized: run.stats.facesCustomized + committed.installedCount,
    },
    act: nextAct,
  };
}

export function generateRouteOptions(nextStage: number, rng: () => number = Math.random): RouteOption[] {
  // Stages 10, 20, 30 (and every 10th in endless) are Boss fights
  if (nextStage % STAGES_PER_ACT === 0) {
    const bossMod = rollStageModifier('boss', rng);
    return [
      {
        id: `route_boss_${nextStage}`,
        type: 'boss',
        titleKey: 'route.boss.title',
        descKey: 'route.boss.desc',
        stageModifierId: bossMod.id,
      },
    ];
  }

  const isPreBoss = nextStage % STAGES_PER_ACT === STAGES_PER_ACT - 1;
  const nonBossPool: RouteNodeType[] = ['combat', 'elite', 'shop', 'rest', 'event'];
  const picked: RouteNodeType[] = [];

  if (isPreBoss) {
    picked.push(rng() < 0.5 ? 'shop' : 'rest');
  } else {
    picked.push('combat');
  }

  while (picked.length < 3) {
    const available = nonBossPool.filter(
      (candidate) =>
        !picked.includes(candidate) ||
        (candidate === 'combat' && picked.filter((p) => p === 'combat').length < 2),
    );
    const pool = available.length > 0 ? available : nonBossPool;
    const rawIdx = Math.floor(rng() * pool.length);
    const idx = Math.max(0, Math.min(pool.length - 1, rawIdx));
    picked.push(pool[idx]);
  }

  for (let i = picked.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked.map((type, idx) => ({
    id: `route_${nextStage}_${idx}_${type}`,
    type,
    titleKey: `route.${type}.title`,
    descKey: `route.${type}.desc`,
    stageModifierId: type === 'elite' ? rollStageModifier('elite', rng).id : undefined,
  }));
}

export function selectRouteOption(
  run: RunState,
  routeId: string,
  rng: () => number = Math.random,
): RunState {
  const chosen = run.routeOptions.find((r) => r.id === routeId);
  if (!chosen) return run;

  const nextStage = run.stage + 1;
  const nextAct = getActForStage(nextStage);
  let nextActMap = run.actMap;
  if (nextActMap && nextActMap.nodes.some((n) => n.id === chosen.id)) {
    nextActMap = {
      ...nextActMap,
      currentNodeId: chosen.id,
      visitedNodeIds: nextActMap.visitedNodeIds.includes(chosen.id)
        ? nextActMap.visitedNodeIds
        : [...nextActMap.visitedNodeIds, chosen.id],
    };
  }

  const baseRun: RunState = {
    ...run,
    stage: nextStage,
    act: nextAct,
    actMap: nextActMap,
    routeOptions: [],
    pendingNodeType: chosen.type,
  };

  switch (chosen.type) {
    case 'combat':
      return startCombat(baseRun, nextStage, false, false, rng, null);
    case 'elite':
      return startCombat(baseRun, nextStage, true, false, rng, chosen.stageModifierId);
    case 'boss':
      return startCombat(baseRun, nextStage, false, true, rng, chosen.stageModifierId);
    case 'shop':
      return openShopState(baseRun, rng);
    case 'rest':
      return {
        ...baseRun,
        phase: 'rest',
        rerollsLeft: Math.max(baseRun.rerollsLeft, getMaxRerolls(baseRun.equipment)),
      };
    case 'event':
      return { ...baseRun, phase: 'event', event: generateRandomEvent(rng) };
  }
}

export function advanceAfterNonCombatNode(run: RunState, rng: () => number = Math.random): RunState {
  const { nextAct, actMap, routes } = buildRouteStateForNextStage(run, rng);
  return {
    ...run,
    phase: 'route_select',
    act: nextAct,
    actMap,
    shop: null,
    event: null,
    routeOptions: routes,
  };
}

// === SHOP ===
function openShopState(run: RunState, rng: () => number): RunState {
  const ownedIds = run.equipment.map((e) => e.id);
  const freeRerolls = run.equipment.reduce((acc, eq) => acc + (eq.effects.freeShopRerollPerShop ?? 0), 0);
  return {
    ...run,
    phase: 'shop',
    shop: {
      equipmentOffers: generateShopEquipmentOffers(ownedIds, run.act, 'shop', 3, rng),
      consumableOffers: generateShopConsumableOffers(run.act, 'shop', 3, rng),
      rerollCost: 15,
      freeRerollsRemaining: freeRerolls,
    },
  };
}

export function rerollShop(run: RunState, rng: () => number = Math.random): RunState {
  if (!run.shop) return run;
  const isFree = run.shop.freeRerollsRemaining > 0;
  const cost = isFree ? 0 : run.shop.rerollCost;
  if (run.gold < cost) return run;

  const ownedIds = run.equipment.map((e) => e.id);
  return {
    ...run,
    gold: run.gold - cost,
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + cost },
    shop: {
      equipmentOffers: generateShopEquipmentOffers(ownedIds, run.act, 'shop', 3, rng),
      consumableOffers: generateShopConsumableOffers(run.act, 'shop', 3, rng),
      rerollCost: isFree ? run.shop.rerollCost : run.shop.rerollCost + 10,
      freeRerollsRemaining: Math.max(0, run.shop.freeRerollsRemaining - 1),
    },
  };
}

export function buyShopEquipment(run: RunState, offerIndex: number): RunState {
  if (!run.shop) return run;
  const item = run.shop.equipmentOffers[offerIndex];
  if (!item) return run;
  if (run.equipment.length >= MAX_EQUIPMENT_SLOTS) return run;
  if (run.gold < item.price) return run;
  if (run.equipment.some((e) => e.id === item.id)) return run;

  const nextOffers = [...run.shop.equipmentOffers];
  nextOffers[offerIndex] = null;

  let nextMaxHp = run.maxHp;
  let nextHp = run.hp;
  if (item.effects.maxHpBonus) {
    nextMaxHp = Math.max(15, nextMaxHp + item.effects.maxHpBonus);
    if (item.effects.maxHpBonus > 0) {
      nextHp = Math.min(nextMaxHp, nextHp + item.effects.maxHpBonus);
    } else {
      nextHp = Math.min(nextMaxHp, nextHp);
    }
  }

  let nextRerolls = run.rerollsLeft;
  if (item.effects.maxRerollBonus && item.effects.maxRerollBonus > 0) {
    nextRerolls += item.effects.maxRerollBonus;
  }

  return {
    ...run,
    gold: run.gold - item.price,
    maxHp: nextMaxHp,
    hp: nextHp,
    rerollsLeft: nextRerolls,
    equipment: [...run.equipment, item],
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + item.price },
    shop: {
      ...run.shop,
      equipmentOffers: nextOffers,
    },
  };
}

export function buyShopConsumable(run: RunState, offerIndex: number): RunState {
  if (!run.shop) return run;
  const item = run.shop.consumableOffers[offerIndex];
  if (!item) return run;
  if (run.consumables.length >= getMaxConsumableSlots(run.equipment)) return run;
  if (run.gold < item.price) return run;

  const nextOffers = [...run.shop.consumableOffers];
  nextOffers[offerIndex] = null;

  return {
    ...run,
    gold: run.gold - item.price,
    consumables: [...run.consumables, item],
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + item.price },
    shop: {
      ...run.shop,
      consumableOffers: nextOffers,
    },
  };
}

export function canSellEquipment(run: RunState, equipmentId: string): boolean {
  const target = run.equipment.find((e) => e.id === equipmentId);
  if (!target) return false;
  const remaining = run.equipment.filter((e) => e.id !== equipmentId);
  return run.consumables.length <= getMaxConsumableSlots(remaining);
}

export function sellEquipment(run: RunState, equipmentId: string): RunState {
  const target = run.equipment.find((e) => e.id === equipmentId);
  if (!target || !canSellEquipment(run, equipmentId)) return run;

  const refund = Math.floor(target.price * 0.5);
  const nextEquipment = run.equipment.filter((e) => e.id !== equipmentId);
  let nextMaxHp = run.maxHp;
  if (target.effects.maxHpBonus) {
    nextMaxHp = Math.max(15, nextMaxHp - target.effects.maxHpBonus);
  }
  const nextHp = Math.min(nextMaxHp, run.hp);

  return {
    ...run,
    gold: run.gold + refund,
    maxHp: nextMaxHp,
    hp: nextHp,
    equipment: nextEquipment,
  };
}

export function sellConsumable(run: RunState, instanceId: string): RunState {
  const target = run.consumables.find((c) => c.instanceId === instanceId);
  if (!target) return run;
  const refund = Math.floor(target.price * 0.5);
  return {
    ...run,
    gold: run.gold + refund,
    consumables: run.consumables.filter((c) => c.instanceId !== instanceId),
  };
}

// === REST BASE ===
export type RestOptionId = 'light' | 'deep' | 'feast';

export function useRestOption(run: RunState, optionId: RestOptionId): RunState {
  const costs: Record<RestOptionId, number> = { light: 20, deep: 45, feast: 65 };
  const cost = costs[optionId];
  if (run.gold < cost) return run;

  let nextRun: RunState = {
    ...run,
    gold: run.gold - cost,
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + cost },
  };

  if (optionId === 'light') {
    nextRun = applyHeal(nextRun, Math.round(nextRun.maxHp * 0.3)).run;
  } else if (optionId === 'deep') {
    nextRun = applyHeal(nextRun, Math.round(nextRun.maxHp * 0.75)).run;
  } else {
    nextRun = { ...nextRun, maxHp: nextRun.maxHp + 12 };
    nextRun = applyHeal(nextRun, Math.round(nextRun.maxHp * 0.35)).run;
  }

  return nextRun;
}

// === EVENTS ===
export function resolveEventChoice(
  run: RunState,
  choiceId: string,
  rng: () => number = Math.random,
): RunState {
  if (!run.event) return run;
  const tpl = run.event.templateId;
  let nextRun = { ...run };
  let resolvedTextKey = 'event.common.left';
  let triggerCustomize = false;
  let rewardFaces: DieFace[] = [];

  if (choiceId === 'leave' || choiceId === 'decline') {
    return advanceAfterNonCombatNode(nextRun, rng);
  }

  if (tpl === 'ivory_shrine') {
    if (choiceId === 'pray') {
      nextRun = applyHeal(nextRun, Math.round(nextRun.maxHp * 0.25)).run;
      resolvedTextKey = 'event.ivory_shrine.pray_result';
    } else if (choiceId === 'offer_gold' && nextRun.gold >= 30) {
      nextRun.gold -= 30;
      nextRun.stats = { ...nextRun.stats, goldSpent: nextRun.stats.goldSpent + 30 };
      rewardFaces = generateFaceRewardChoices(nextRun.act, 'elite', rng).slice(0, 1);
      triggerCustomize = true;
    }
  } else if (tpl === 'alchemist_cauldron') {
    if (choiceId === 'drink') {
      nextRun.maxHp += 10;
      nextRun = applyHeal(nextRun, 15).run;
      resolvedTextKey = 'event.alchemist_cauldron.drink_result';
    } else if (choiceId === 'bottle') {
      if (nextRun.consumables.length < getMaxConsumableSlots(nextRun.equipment)) {
        const cons = generateShopConsumableOffers(nextRun.act, 'normal', 1, rng)[0];
        if (cons) nextRun.consumables = [...nextRun.consumables, cons];
        resolvedTextKey = 'event.alchemist_cauldron.bottle_result';
      } else {
        nextRun.gold += 25;
        resolvedTextKey = 'event.alchemist_cauldron.full_gold_result';
      }
    }
  } else if (tpl === 'wandering_engraver') {
    if (choiceId === 'commission' && nextRun.gold >= 35) {
      nextRun.gold -= 35;
      nextRun.stats = { ...nextRun.stats, goldSpent: nextRun.stats.goldSpent + 35 };
      rewardFaces = generateFaceRewardChoices(nextRun.act, 'normal', rng).slice(0, 1);
      triggerCustomize = true;
    } else if (choiceId === 'blood_carve') {
      nextRun.hp = Math.max(1, nextRun.hp - 8);
      rewardFaces = generateFaceRewardChoices(nextRun.act, 'elite', rng).slice(0, 1);
      triggerCustomize = true;
    }
  } else if (tpl === 'cursed_chest') {
    if (choiceId === 'open') {
      nextRun.hp = Math.max(1, nextRun.hp - 10);
      nextRun.gold += 55;
      if (nextRun.equipment.length < MAX_EQUIPMENT_SLOTS) {
        const owned = new Set(nextRun.equipment.map((e) => e.id));
        const pool = EQUIPMENT_CATALOG.filter((e) => !owned.has(e.id));
        if (pool.length > 0) {
          const picked = pool[Math.floor(rng() * pool.length)];
          nextRun.equipment = [...nextRun.equipment, picked];
          if (picked.effects.maxHpBonus) {
            nextRun.maxHp = Math.max(15, nextRun.maxHp + picked.effects.maxHpBonus);
            nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + Math.max(0, picked.effects.maxHpBonus));
          }
        }
      }
      resolvedTextKey = 'event.cursed_chest.open_result';
    }
  } else if (tpl === 'elemental_altar') {
    if (choiceId === 'attune' && nextRun.gold >= 25) {
      nextRun.gold -= 25;
      nextRun.stats = { ...nextRun.stats, goldSpent: nextRun.stats.goldSpent + 25 };
      if (nextRun.consumables.length < getMaxConsumableSlots(nextRun.equipment)) {
        nextRun.consumables = [...nextRun.consumables, createConsumableInstance('element_catalyst')];
      } else {
        nextRun.gold += 25;
      }
      resolvedTextKey = 'event.elemental_altar.attune_result';
    } else if (choiceId === 'absorb') {
      nextRun.hp = Math.max(1, nextRun.hp - 6);
      nextRun.gold += 35;
      resolvedTextKey = 'event.elemental_altar.absorb_result';
    }
  } else if (tpl === 'gambler_ghost') {
    if (choiceId === 'wager' && nextRun.gold >= 25) {
      nextRun.gold -= 25;
      if (rng() < 0.6) {
        nextRun.gold += 70;
        resolvedTextKey = 'event.gambler_ghost.win';
      } else {
        resolvedTextKey = 'event.gambler_ghost.lose';
      }
    }
  }

  if (triggerCustomize && rewardFaces.length > 0) {
    return {
      ...nextRun,
      event: null,
      phase: 'customize',
      customizeDraft: createCustomizeDraft(nextRun.dice, rewardFaces),
    };
  }

  return {
    ...nextRun,
    event: {
      ...nextRun.event!,
      resolvedTextKey,
    },
  };
}

// === SAVE / LOAD ===
export function saveRunToStorage(run: RunState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (run.phase === 'title' || run.phase === 'defeat') {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedRun(): RunState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RunState;
    if (!parsed || parsed.version !== SAVE_VERSION || !Array.isArray(parsed.dice) || parsed.dice.length !== 6) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSavedRun(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}
