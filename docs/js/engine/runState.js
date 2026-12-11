import { createConsumableInstance, generateShopConsumableOffers } from './catalog/consumables.js';
import { EQUIPMENT_CATALOG, generateShopEquipmentOffers } from './catalog/equipment.js';
import { generateRandomEvent } from './catalog/events.js';
import { generateFaceRewardChoices } from './catalog/faces.js';
import { rollStageModifier } from './catalog/modifiers.js';
import { applyHeal, startCombat } from './combat.js';
import {
  BASE_CONSUMABLE_SLOTS,
  BASE_RUN_REROLLS,
  BOSS_SKIP_EQUIP_GOLD,
  MAX_EQUIPMENT_SLOTS,
  MAX_STAGES,
  POKER_HAND_ORDER,
  SAVE_STORAGE_KEY,
  SAVE_VERSION,
  STAGES_PER_ACT,
  STARTING_GOLD,
  STARTING_HP,
  createInitialHandLevels,
  createStartingDice,
} from './constants.js';
import {
  commitCustomization,
  createCustomizeDraft,
} from './customization.js';
             
         
             
                 
          
                
              
                
                
              
           
                 

export const REST_HEAL50_COST = 25;
export const REST_GRIND_COST = 30;
export const REST_FORGE_COST = 35;

export function getSkillTomePrice(handType               )         {
  const highHands                  = [
    'straight',
    'full_house',
    'four_of_a_kind',
    'straight_flush',
    'five_of_a_kind',
  ];
  return highHands.includes(handType) ? 50 : 35;
}

export function getActForStage(stage        )            {
  if (stage <= STAGES_PER_ACT) return 1;
  if (stage <= STAGES_PER_ACT * 2) return 2;
  return 3;
}

export function getMaxConsumableSlots(equipment                 )         {
  let bonus = 0;
  for (const eq of equipment) {
    if (eq.effects.consumableSlotBonus) bonus += eq.effects.consumableSlotBonus;
  }
  return BASE_CONSUMABLE_SLOTS + bonus;
}

function pickNonConsecutiveColumns(pool          , count        , rng              )           {
  const picked           = [];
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

function pickOptionFromPool   (pool     , rng              )    {
  const raw = Math.floor(rng() * pool.length);
  const idx = Math.max(0, Math.min(pool.length - 1, raw));
  return pool[idx];
}

const LANE_SUBSETS_2_TO_4                      = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
  [0, 1, 2],
  [0, 1, 3],
  [0, 2, 3],
  [1, 2, 3],
  [0, 1, 2, 3],
];

function areLaneSetsMutuallyAdjacent(prevLanes          , nextLanes          )          {
  for (const u of prevLanes) {
    if (!nextLanes.some((v) => Math.abs(v - u) <= 1)) return false;
  }
  for (const v of nextLanes) {
    if (!prevLanes.some((u) => Math.abs(v - u) <= 1)) return false;
  }
  return true;
}

function pickCompatibleLanes(
  desiredCount        ,
  minCount        ,
  prevLanes                 ,
  rng              ,
)                    {
  const candidates = LANE_SUBSETS_2_TO_4.filter(
    (s) => s.length >= minCount && (!prevLanes || areLaneSetsMutuallyAdjacent(prevLanes, s)),
  );
  const exactCount = candidates.filter((s) => s.length === desiredCount);
  if (exactCount.length > 0) return pickOptionFromPool(exactCount, rng);
  if (candidates.length > 0) return pickOptionFromPool(candidates, rng);
  return [0, 1, 2];
}

function generateColumnNodes(
  nextStage        ,
  col        ,
  includeShop         ,
  includeRest         ,
  allowElite         ,
  prevLanes                 ,
  rng              ,
  forcedCount         ,
)               {
  const reqCount = (includeShop ? 1 : 0) + (includeRest ? 1 : 0);
  const minCount = Math.max(2, reqCount);
  const baseCount = forcedCount ?? (2 + Math.floor(rng() * 3));
  const desiredCount = Math.max(minCount, Math.min(4, baseCount));
  const lanes = pickCompatibleLanes(desiredCount, minCount, prevLanes, rng);
  const count = lanes.length;

  const picked                  = [];
  if (includeShop) picked.push('shop');
  if (includeRest) picked.push('rest');
  if (picked.length < count) picked.push('combat');

  const fillPool                  = allowElite ? ['combat', 'elite', 'event'] : ['combat', 'event'];
  while (picked.length < count) {
    const available = fillPool.filter(
      (candidate) =>
        !picked.includes(candidate) ||
        (candidate === 'combat' && picked.filter((p) => p === 'combat').length < 2),
    );
    const pool = available.length > 0 ? available : ['combat'                 ];
    picked.push(pickOptionFromPool(pool, rng));
  }

  for (let i = picked.length - 1; i > 0; i -= 1) {
    const raw = Math.floor(rng() * (i + 1));
    const j = Math.max(0, Math.min(i, raw));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked.map((type, idx) => {
    const lane = lanes[idx];
    return {
      id: `route_${nextStage}_${col}_${lane}_${type}`,
      stage: nextStage,
      lane,
      type,
      titleKey: `route.${type}.title`,
      descKey: `route.${type}.desc`,
      nextIds: [],
    };
  });
}

export function generateActMap(
  act           ,
  startStage        ,
  rng               = Math.random,
)         {
  const stageColumns                 = [];

  const shopCount = rng() < 0.5 ? 1 : 2;
  const restCount = rng() < 0.5 ? 1 : 2;

  const shopEligible = startStage === 1 ? [2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8];
  const shopCols = new Set(pickNonConsecutiveColumns(shopEligible, shopCount, rng));

  const lateRestPool = [6, 7, 8];
  const firstRest = pickOptionFromPool(lateRestPool, rng);
  const restCols = new Set        ([firstRest]);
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
      const startNode             = {
        id: 'map_s1_start',
        stage: 1,
        lane: 1,
        type: 'combat',
        titleKey: 'route.combat.title',
        descKey: 'route.combat.desc',
        nextIds: [],
      };
      stageColumns.push([startNode]);
    } else if (col === 0 && startStage > 1) {
      const entryNodes = generateColumnNodes(
        stage,
        0,
        false,
        false,
        true,
        null,
        rng,
        2 + Math.floor(rng() * 2),
      );
      stageColumns.push(entryNodes);
    } else if (col === STAGES_PER_ACT - 1) {
      const bossMod = rollStageModifier('boss', rng);
      const bossNode             = {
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
    } else {
      const allowElite = startStage === 1 ? col >= 2 : true;
      const prevLanes =
        startStage === 1 && col === 1 ? null : stageColumns[col - 1].map((n) => n.lane);
      const colNodes = generateColumnNodes(
        stage,
        col,
        shopCols.has(col),
        restCols.has(col),
        allowElite,
        prevLanes,
        rng,
      );
      stageColumns.push(colNodes);
    }
  }

  // Build Slay-the-Spire style non-crossing adjacent-lane DAG edges
  for (let col = 0; col < STAGES_PER_ACT - 1; col += 1) {
    const currCol = stageColumns[col];
    const nextCol = stageColumns[col + 1];

    if (col === 0 && startStage === 1) {
      currCol[0].nextIds = nextCol.map((n) => n.id);
      continue;
    }
    if (col === STAGES_PER_ACT - 2) {
      const bossId = nextCol[0].id;
      for (const u of currCol) {
        u.nextIds = [bossId];
      }
      continue;
    }

    const incomingCount = new Map                ();
    nextCol.forEach((v) => incomingCount.set(v.id, 0));

    // Precompute max adjacent index allowed for later parents so we don't cross/starve them
    const maxAdjForSuffix = new Array        (currCol.length).fill(nextCol.length - 1);
    for (let uIdx = currCol.length - 1; uIdx >= 0; uIdx -= 1) {
      const u = currCol[uIdx];
      let maxV = 0;
      for (let vIdx = 0; vIdx < nextCol.length; vIdx += 1) {
        if (Math.abs(nextCol[vIdx].lane - u.lane) <= 1) maxV = vIdx;
      }
      maxAdjForSuffix[uIdx] =
        uIdx === currCol.length - 1 ? maxV : Math.min(maxV, maxAdjForSuffix[uIdx + 1]);
    }

    let minNextIdx = 0;
    for (let uIdx = 0; uIdx < currCol.length; uIdx += 1) {
      const u = currCol[uIdx];
      const nextParentCap = uIdx + 1 < currCol.length ? maxAdjForSuffix[uIdx + 1] : nextCol.length - 1;
      const adjacent = nextCol
        .map((v, vIdx) => ({ v, vIdx, dist: Math.abs(v.lane - u.lane) }))
        .filter((c) => c.dist <= 1)
        .sort((a, b) => a.vIdx - b.vIdx);

      const nonCrossing = adjacent.filter((c) => c.vIdx >= minNextIdx && c.vIdx <= nextParentCap);
      const safeFloor = adjacent.filter((c) => c.vIdx >= minNextIdx);
      const validPool = nonCrossing.length > 0 ? nonCrossing : safeFloor.length > 0 ? safeFloor : [adjacent[0]];

      const wantTwo = validPool.length >= 2 && rng() < 0.55;
      const chosen = wantTwo ? validPool.slice(0, 2) : [validPool[0]];
      u.nextIds = chosen.map((c) => c.v.id);
      for (const c of chosen) {
        incomingCount.set(c.v.id, (incomingCount.get(c.v.id) ?? 0) + 1);
      }
      minNextIdx = Math.max(minNextIdx, chosen[chosen.length - 1].vIdx);
    }

    for (let vIdx = 0; vIdx < nextCol.length; vIdx += 1) {
      const v = nextCol[vIdx];
      if ((incomingCount.get(v.id) ?? 0) > 0) continue;
      // Only consider adjacent parents (|u.lane - v.lane| <= 1)
      const adjParents = currCol.filter((u) => Math.abs(u.lane - v.lane) <= 1);
      const bestParent = adjParents.sort(
        (a, b) => Math.abs(a.lane - v.lane) - Math.abs(b.lane - v.lane) || a.nextIds.length - b.nextIds.length,
      )[0];
      if (bestParent && !bestParent.nextIds.includes(v.id)) {
        bestParent.nextIds.push(v.id);
        incomingCount.set(v.id, 1);
      }
    }
  }

  const nodes = stageColumns.flat();
  return {
    act,
    startStage,
    nodes,
    visitedNodeIds: [],
    currentNodeId: null,
  };
}

export function createNewRun(
  seed = Date.now(),
  heroClassOrRng                               = 'warrior',
  maybeRng               ,
)           {
  const heroClass              =
    typeof heroClassOrRng === 'function' ? 'warrior' : heroClassOrRng;
  const rng               =
    typeof heroClassOrRng === 'function' ? heroClassOrRng : maybeRng ?? Math.random;

  const actMap = generateActMap(1, 1, rng);
  const startNode = actMap.nodes.find((n) => n.stage === 1) ?? null;
  if (startNode) {
    actMap.visitedNodeIds = [startNode.id];
    actMap.currentNodeId = startNode.id;
  }

  const initialRun           = {
    version: SAVE_VERSION,
    seed,
    heroClass,
    phase: 'combat',
    stage: 1,
    act: 1,
    isEndless: false,
    maxHp: STARTING_HP,
    hp: STARTING_HP,
    shield: 0,
    gold: STARTING_GOLD,
    rerollsLeft: BASE_RUN_REROLLS,
    dice: createStartingDice(heroClass, rng),
    equipment: [],
    consumables: [],
    scalingBonuses: {},
    handLevels: createInitialHandLevels(),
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
export function advanceAfterCombatWin(run          , rng               = Math.random)           {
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
      const { nextAct, actMap, routes, hp } = buildRouteStateForNextStage(run, rng);
      return {
        ...run,
        hp,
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

export function enterEndlessMode(run          , rng               = Math.random)           {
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

export function pickFaceReward(run          , faceId        )           {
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
    .filter((f)               => Boolean(f));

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
  run          ,
  equipId        ,
  rng               = Math.random,
)           {
  if (!run.equipRewards.some((e) => e.id === equipId)) return run;
  if (run.equipment.length < MAX_EQUIPMENT_SLOTS) {
    return claimBossEquipmentReward(run, equipId, null, rng);
  }
  return {
    ...run,
    pendingBossEquipId: equipId,
  };
}

export function cancelPendingBossEquip(run          )           {
  return {
    ...run,
    pendingBossEquipId: null,
  };
}

export function claimBossEquipmentReward(
  run          ,
  equipId        ,
  replaceEquipId                = null,
  rng               = Math.random,
)           {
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
  if (incoming.effects.minRerollsPerStage && incoming.effects.minRerollsPerStage > 0) {
    nextRerolls += incoming.effects.minRerollsPerStage;
  }

  const maxSlotsAfter = getMaxConsumableSlots(nextEquipment);
  while (nextConsumables.length > maxSlotsAfter) {
    const trimmed = nextConsumables.pop();
    if (trimmed) {
      nextGold += Math.floor(trimmed.price * 0.5);
    }
  }

  const preTransitionRun           = {
    ...run,
    maxHp: nextMaxHp,
    hp: nextHp,
    gold: nextGold,
    rerollsLeft: nextRerolls,
    equipment: nextEquipment,
    consumables: nextConsumables,
  };
  const { nextAct, actMap, routes, hp } = buildRouteStateForNextStage(preTransitionRun, rng);
  return {
    ...preTransitionRun,
    hp,
    equipRewards: [],
    pendingBossEquipId: null,
    phase: 'route_select',
    routeOptions: routes,
    actMap,
    act: nextAct,
  };
}

export function skipBossEquipmentForGold(run          , rng               = Math.random)           {
  const { nextAct, actMap, routes, hp } = buildRouteStateForNextStage(run, rng);
  return {
    ...run,
    hp,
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
  run          ,
  rng              ,
)                                                                            {
  const nextStage = run.stage + 1;
  const nextAct = getActForStage(nextStage);
  const transitionedHp =
    nextAct > run.act ? applyHeal(run, Math.round(run.maxHp * 0.5)).run.hp : run.hp;

  let actMap = run.actMap;
  if (!actMap || nextStage < actMap.startStage || nextStage > actMap.startStage + (STAGES_PER_ACT - 1)) {
    actMap = generateActMap(nextAct, nextStage, rng);
  }

  let candidateNodes               = [];
  if (actMap.currentNodeId) {
    const currNode = actMap.nodes.find((n) => n.id === actMap .currentNodeId);
    if (currNode && currNode.nextIds.length > 0) {
      const nextSet = new Set(currNode.nextIds);
      candidateNodes = actMap.nodes.filter((n) => nextSet.has(n.id));
    }
  }
  if (candidateNodes.length === 0) {
    candidateNodes = actMap.nodes.filter((n) => n.stage === nextStage);
  }

  const routes                =
    candidateNodes.length > 0
      ? candidateNodes.map((n) => ({
          id: n.id,
          type: n.type,
          titleKey: n.titleKey,
          descKey: n.descKey,
          stageModifierId: n.stageModifierId,
        }))
      : generateRouteOptions(nextStage, rng);

  return { nextAct, actMap, routes, hp: transitionedHp };
}

export function finishCustomizationAndRollRoutes(
  run          ,
  rng               = Math.random,
)           {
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

export function generateRouteOptions(nextStage        , rng               = Math.random)                {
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
  const nonBossPool                  = ['combat', 'elite', 'shop', 'rest', 'event'];
  const picked                  = [];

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
    stageModifierId: undefined,
  }));
}

export function selectRouteOption(
  run          ,
  routeId        ,
  rng               = Math.random,
)           {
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

  const baseRun           = {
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
      return startCombat(baseRun, nextStage, true, false, rng, null);
    case 'boss':
      return startCombat(baseRun, nextStage, false, true, rng, chosen.stageModifierId);
    case 'shop':
      return openShopState(baseRun, rng);
    case 'rest':
      return {
        ...baseRun,
        phase: 'rest',
      };
    case 'event':
      return { ...baseRun, phase: 'event', event: generateRandomEvent(rng) };
  }
}

export function advanceAfterNonCombatNode(run          , rng               = Math.random)           {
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
function generateShopTomeOffers(rng              )                  {
  const pool = [...POKER_HAND_ORDER];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const raw = Math.floor(rng() * (i + 1));
    const j = Math.max(0, Math.min(i, raw));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 2);
}

function openShopState(run          , rng              )           {
  const ownedIds = run.equipment.map((e) => e.id);
  const freeRerolls = run.equipment.reduce((acc, eq) => acc + (eq.effects.freeShopRerollPerShop ?? 0), 0);
  return {
    ...run,
    phase: 'shop',
    shop: {
      equipmentOffers: generateShopEquipmentOffers(ownedIds, run.act, 'shop', 3, rng),
      consumableOffers: generateShopConsumableOffers(run.act, 'shop', 3, rng),
      tomeOffers: generateShopTomeOffers(rng),
      rerollCost: 15,
      freeRerollsRemaining: freeRerolls,
    },
  };
}

export function rerollShop(run          , rng               = Math.random)           {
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
      tomeOffers: generateShopTomeOffers(rng),
      rerollCost: isFree ? run.shop.rerollCost : run.shop.rerollCost + 10,
      freeRerollsRemaining: Math.max(0, run.shop.freeRerollsRemaining - 1),
    },
  };
}

export function buyShopEquipment(run          , offerIndex        )           {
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
  if (item.effects.minRerollsPerStage && item.effects.minRerollsPerStage > 0) {
    nextRerolls += item.effects.minRerollsPerStage;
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

export function buyShopConsumable(run          , offerIndex        )           {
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

export function buyShopSkillTome(run          , offerIndex        )           {
  if (!run.shop) return run;
  const handType = run.shop.tomeOffers[offerIndex];
  if (!handType) return run;
  const price = getSkillTomePrice(handType);
  if (run.gold < price) return run;

  const nextTomes = [...run.shop.tomeOffers];
  nextTomes[offerIndex] = null;

  return {
    ...run,
    gold: run.gold - price,
    handLevels: {
      ...run.handLevels,
      [handType]: (run.handLevels[handType] ?? 1) + 1,
    },
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + price },
    shop: {
      ...run.shop,
      tomeOffers: nextTomes,
    },
  };
}

export function canSellEquipment(run          , equipmentId        )          {
  const target = run.equipment.find((e) => e.id === equipmentId);
  if (!target) return false;
  const remaining = run.equipment.filter((e) => e.id !== equipmentId);
  return run.consumables.length <= getMaxConsumableSlots(remaining);
}

export function sellEquipment(run          , equipmentId        )           {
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

export function sellConsumable(run          , instanceId        )           {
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
                                    

export function useRestOption(run          , optionId              )           {
  const cost = REST_HEAL50_COST;
  if (optionId !== 'heal50' || run.gold < cost) return run;

  let nextRun           = {
    ...run,
    gold: run.gold - cost,
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + cost },
  };
  nextRun = applyHeal(nextRun, Math.round(nextRun.maxHp * 0.5)).run;
  return nextRun;
}

export function upgradeSkillAtRest(run          , handType               )           {
  if (run.phase !== 'rest' || run.gold < REST_GRIND_COST) return run;
  return {
    ...run,
    gold: run.gold - REST_GRIND_COST,
    handLevels: {
      ...run.handLevels,
      [handType]: (run.handLevels[handType] ?? 1) + 1,
    },
    stats: { ...run.stats, goldSpent: run.stats.goldSpent + REST_GRIND_COST },
  };
}

export function forgeStarterFaceAtRest(
  run          ,
  dieIndex        ,
  faceIndex        ,
  target                                            ,
)           {
  if (run.phase !== 'rest' || run.gold < REST_FORGE_COST) return run;
  const die = run.dice[dieIndex];
  if (!die) return run;
  const face = die.faces[faceIndex];
  if (!face || !face.isStarter) return run;

  const rank = face.ranks[0];
  const updatedFace          =
    target === 'shield'
      ? {
          ...face,
          templateId: `starter_${rank}_shield`,
          isShieldPips: true,
          nameKey: 'face.starter_shield.name',
          descKey: 'face.starter_shield.desc',
          suits: [],
          suitKind: 'none',
        }
      : {
          ...face,
          templateId: `starter_${rank}_${target}`,
          isShieldPips: false,
          nameKey: 'face.starter.name',
          descKey: 'face.starter.desc',
          suits: [target],
          suitKind: 'single',
        };

  const nextFaces = die.faces.map((f, idx) => (idx === faceIndex ? updatedFace : f))                    ;
  const nextDice = run.dice.map((d, idx) => (idx === dieIndex ? { ...d, faces: nextFaces } : d));

  return {
    ...run,
    gold: run.gold - REST_FORGE_COST,
    dice: nextDice,
    stats: {
      ...run.stats,
      goldSpent: run.stats.goldSpent + REST_FORGE_COST,
      facesCustomized: run.stats.facesCustomized + 1,
    },
  };
}

// === EVENTS ===
export function resolveEventChoice(
  run          ,
  choiceId        ,
  rng               = Math.random,
)           {
  if (!run.event) return run;
  const tpl = run.event.templateId;
  let nextRun = { ...run };
  let resolvedTextKey = 'event.common.left';
  let triggerCustomize = false;
  let rewardFaces            = [];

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
      ...nextRun.event ,
      resolvedTextKey,
    },
  };
}

// === SAVE / LOAD ===
export function saveRunToStorage(run          )       {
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

export function loadSavedRun()                  {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw)            ;
    if (!parsed || parsed.version !== SAVE_VERSION || !Array.isArray(parsed.dice) || parsed.dice.length !== 6) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSavedRun()       {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}
