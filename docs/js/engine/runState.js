import { generateShopConsumableOffers, createConsumableInstance } from './catalog/consumables.js';
import { EQUIPMENT_CATALOG, generateShopEquipmentOffers, getEquipmentById } from './catalog/equipment.js';
import { generateRandomEvent } from './catalog/events.js';
import { generateFaceRewardChoices } from './catalog/faces.js';
import { applyHeal, getMaxRerolls, startCombat } from './combat.js';
import {
  BASE_CONSUMABLE_SLOTS,
  BASE_RUN_REROLLS,
  MAX_EQUIPMENT_SLOTS,
  MAX_STAGES,
  SAVE_STORAGE_KEY,
  SAVE_VERSION,
  STARTING_GOLD,
  STARTING_HP,
  createStartingDice,
} from './constants.js';
import {
  commitCustomization,
  createCustomizeDraft,
} from './customization.js';
             
         
             
                 
          
                
                
              
           
                 

export function getActForStage(stage        )            {
  if (stage <= 5) return 1;
  if (stage <= 10) return 2;
  return 3;
}

export function getMaxConsumableSlots(equipment                 )         {
  let bonus = 0;
  for (const eq of equipment) {
    if (eq.effects.consumableSlotBonus) bonus += eq.effects.consumableSlotBonus;
  }
  return BASE_CONSUMABLE_SLOTS + bonus;
}

export function generateActMap(
  act           ,
  startStage        ,
  rng               = Math.random,
)         {
  const nodes               = [];
  const stageColumns                 = [];

  for (let col = 0; col < 5; col += 1) {
    const stage = startStage + col;
    if (col === 0 && startStage === 1) {
      const startNode             = {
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
    } else if (col === 4) {
      const bossNode             = {
        id: `route_boss_${stage}`,
        stage,
        lane: 1,
        type: 'boss',
        titleKey: 'route.boss.title',
        descKey: 'route.boss.desc',
        nextIds: [],
      };
      stageColumns.push([bossNode]);
      nodes.push(bossNode);
    } else {
      const opts = generateRouteOptions(stage, rng);
      const colNodes               = opts.map((opt, laneIdx) => ({
        id: opt.id,
        stage,
        lane: laneIdx             ,
        type: opt.type,
        titleKey: opt.titleKey,
        descKey: opt.descKey,
        nextIds: [],
      }));
      stageColumns.push(colNodes);
      nodes.push(...colNodes);
    }
  }

  for (let col = 0; col < 4; col += 1) {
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

export function createNewRun(seed = Date.now(), rng               = Math.random)           {
  const actMap = generateActMap(1, 1, rng);
  const startNode = actMap.nodes.find((n) => n.stage === 1) ?? null;
  if (startNode) {
    actMap.visitedNodeIds = [startNode.id];
    actMap.currentNodeId = startNode.id;
  }

  const initialRun           = {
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
    dice: createStartingDice(),
    equipment: [],
    consumables: [],
    scalingBonuses: {},
    combat: null,
    faceRewards: [],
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

  return startCombat(initialRun, 1, false, false, rng);
}

/**
 * Called by UI/engine once a combat ends in victory (all enemies HP === 0)
 * to transition into Victory (Stage 15 first time) or 3-choose-1 Face Reward!
 */
export function advanceAfterCombatWin(run          , rng               = Math.random)           {
  if (!run.combat || !run.combat.enemies.every((e) => e.hp <= 0)) {
    return run;
  }

  // If Stage 15 Boss cleared and not yet endless -> Victory screen (player can then enter Endless!)
  if (run.stage === MAX_STAGES && !run.isEndless) {
    return {
      ...run,
      phase: 'victory',
      combat: null,
    };
  }

  const source = run.combat.isBoss ? 'boss' : run.combat.isElite ? 'elite' : 'normal';
  const faceRewards = generateFaceRewardChoices(run.act, source, rng);

  // Boss/Elite also drops a bonus consumable if space exists!
  let nextConsumables = [...run.consumables];
  if ((run.combat.isBoss || run.combat.isElite) && nextConsumables.length < getMaxConsumableSlots(run.equipment)) {
    const bonus = generateShopConsumableOffers(run.act, source, 1, rng)[0];
    if (bonus) nextConsumables.push(bonus);
  }

  return {
    ...run,
    phase: 'face_reward',
    combat: null,
    consumables: nextConsumables,
    faceRewards,
  };
}

export function enterEndlessMode(run          , rng               = Math.random)           {
  const source = 'boss';
  const faceRewards = generateFaceRewardChoices(3, source, rng);
  return {
    ...run,
    isEndless: true,
    phase: 'face_reward',
    faceRewards,
  };
}

export function pickFaceReward(run          , faceId        )           {
  const chosen = run.faceRewards.find((f) => f.id === faceId);
  if (!chosen) return run;

  const draft = createCustomizeDraft(run.dice, [chosen]);
  return {
    ...run,
    phase: 'customize',
    faceRewards: [],
    customizeDraft: draft,
  };
}

function buildRouteStateForNextStage(
  run          ,
  rng              ,
)                                                                {
  const nextStage = run.stage + 1;
  const nextAct = getActForStage(nextStage);

  let actMap = run.actMap;
  if (!actMap || nextStage < actMap.startStage || nextStage > actMap.startStage + 4) {
    actMap = generateActMap(nextAct, nextStage, rng);
  }

  const stageNodes = actMap.nodes.filter((n) => n.stage === nextStage);
  const routes                =
    stageNodes.length > 0
      ? stageNodes.map((n) => ({
          id: n.id,
          type: n.type,
          titleKey: n.titleKey,
          descKey: n.descKey,
        }))
      : generateRouteOptions(nextStage, rng);

  return { nextAct, actMap, routes };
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
  // Stages 5, 10, 15 (and every 5th in endless) are Boss fights
  if (nextStage % 5 === 0) {
    return [
      {
        id: `route_boss_${nextStage}`,
        type: 'boss',
        titleKey: 'route.boss.title',
        descKey: 'route.boss.desc',
      },
    ];
  }

  const makeRoute = (type               , idx        )              => ({
    id: `route_${nextStage}_${idx}_${type}`,
    type,
    titleKey: `route.${type}.title`,
    descKey: `route.${type}.desc`,
  });

  // Stages 4, 9, 14 (pre-boss) guarantee at least one Shop or Rest Base
  const isPreBoss = nextStage % 5 === 4;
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

  // Shuffle order
  for (let i = picked.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked.map((type, idx) => makeRoute(type, idx));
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
      return startCombat(baseRun, nextStage, false, false, rng);
    case 'elite':
      return startCombat(baseRun, nextStage, true, false, rng);
    case 'boss':
      return startCombat(baseRun, nextStage, false, true, rng);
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
function openShopState(run          , rng              )           {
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
  const costs                               = { light: 20, deep: 45, feast: 65 };
  const cost = costs[optionId];
  if (run.gold < cost) return run;

  let nextRun           = {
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
